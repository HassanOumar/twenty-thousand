// ───────── night 2: the Silver River. Here are the rules of the place; its picture is in places/scenery-river.js
//   silver.at(x, z)     metres from the bank: more than 0 in the silver, less than 0 on land (a bridge does not count here)
//   silver.on(x, z)     true where one sinks in: silver without a bridge
//   silver.flow(x, z)   writes the current into silver.v = [vx, vz] (metres a second)
//   silver.streams      [{ pts: [[x, z], …] every 2 m from the spring to the mouth, w: half the width, v: speed }], for everything that swims
//   silver.bridges      [{ x, z, ux, uz: along the deck, l: half its length, w: half its width, up: 1 whole, 0 broken }], breakBridge(b)
//   silver.surge(k, s)  a wave of silver runs down stream k, from point s on
// Others may emit('splash', { x, z, r }) for ripples.
const silver = (() => {
  // a soft curve through the corners, one point about every 2 m
  const curve = (c) => {
    const o = [];
    for (let i = 0; i + 1 < c.length; i++) {
      const [a, b, d, e] = [c[max(0, i - 1)], c[i], c[i + 1], c[min(c.length - 1, i + 2)]],
        n = Math.ceil(hypot(d[0] - b[0], d[1] - b[1]) / 2);
      for (let k = 0; k < n; k++) {
        const t = k / n,
          f = (p, q, r, s) => 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t);
        o.push([f(a[0], b[0], d[0], e[0]), f(a[1], b[1], d[1], e[1])]);
      }
    }
    return o.concat([c[c.length - 1]]);
  };
  const s = (w, v, c) => ({ pts: curve(c), w, v });
  return {
    N: 0,
    v: [0, 0],
    streams: [
      s(5.4, 2.1, [[-30, -106], [-27, -88], [-42, -68], [-54, -48], [-42, -27], [-22, -9], [-18, 12], [-33, 31], [-54, 45], [-59, 66], [-45, 84], [-42, 106]]), // prettier-ignore
      s(5.2, 2.1, [[48, -106], [52, -86], [38, -66], [32, -46], [36, -28], [25, -12], [18, 7], [27, 26], [48, 38], [61, 55], [54, 78], [60, 106]]), // prettier-ignore
      s(3.9, 1.7, [
        [-34, -19],
        [-14, -17],
        [4, -13.5],
        [25, -13],
      ]),
      s(3.7, 1.5, [
        [-106, -26],
        [-86, -15],
        [-74, 4],
        [-60, 20],
        [-45, 37],
      ]),
      s(3.7, 1.5, [
        [106, -34],
        [86, -22],
        [72, -6],
        [64, 14],
        [50, 38],
      ]),
    ],
    // where bridges cross: stream, a place near it, half the width of the deck
    spans: [[0, -33, -78, 2.6], [0, -50, -38, 2.4], [0, -19, 3, 3], [0, -57, 54, 2.6], [0, -52, 76, 2.6], [1, 46, -77, 2.6], [1, 33, -38, 2.4], [1, 19, 4, 3], [1, 40, 33, 2.6], [1, 58, 66, 2.6], [2, -3, -15, 3], [3, -80, -7, 2.4], [3, -55, 26, 2.4], [4, 79, -14, 2.4], [4, 60, 22, 2.4]], // prettier-ignore
    bridges: [],
    wet: new Uint8Array(0), // for every cell: 0 land, 1 silver, 2 silver below a whole bridge
    wetCells: [],
    bankCells: [],
  };
})();

// The map of the silver: how deep, and where it flows, every half metre. Made once.
function digRiver(half) {
  const N = (silver.N = half * 4),
    deep = (silver.deep = new Float32Array(N * N).fill(-14)),
    fx = (silver.fx = new Float32Array(N * N)),
    fz = (silver.fz = new Float32Array(N * N)),
    sum = new Float32Array(N * N),
    one = new Float32Array(N * N),
    at = new Float32Array(N * N * 2),
    best = new Float32Array(N * N).fill(-99),
    // for the picture: metres along its stream, place across it (-1 to 1 from bank to bank), how surely it belongs to this stream (0 where two meet)
    way = (silver.way = new Float32Array(N * N * 4));
  silver.half = half;
  silver.streams.forEach((r, n) => {
    one.fill(-14);
    const reach = r.w + 13;
    for (let k = 0; k + 1 < r.pts.length; k++) {
      const [ax, az] = r.pts[k],
        [bx, bz] = r.pts[k + 1],
        dx = bx - ax,
        dz = bz - az,
        l2 = dx * dx + dz * dz,
        l = sqrt(l2),
        w = r.w * (1 + 0.14 * sin(k * 0.21 + n * 2) + 0.08 * sin(k * 0.53 + n));
      for (let j = max(0, floor((min(az, bz) - reach + half) * 2)); j < min(N, (max(az, bz) + reach + half) * 2); j++)
        for (let i = max(0, floor((min(ax, bx) - reach + half) * 2)); i < min(N, (max(ax, bx) + reach + half) * 2); i++) {
          const x = (i + 0.5) / 2 - half,
            z = (j + 0.5) / 2 - half,
            t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1),
            d = w - hypot(x - ax - dx * t, z - az - dz * t),
            c = j * N + i;
          if (d > one[c]) {
            one[c] = d;
            at[c * 2] = k * 2 + t * l + n * 40;
            at[c * 2 + 1] = (dx * (z - az) - dz * (x - ax)) / l / w;
          }
          if (d > -4) {
            const q = exp(d * 0.9);
            fx[c] += (dx / l) * r.v * q;
            fz[c] += (dz / l) * r.v * q;
            sum[c] += q;
          }
        }
    }
    for (let c = 0; c < N * N; c++) {
      way[c * 4 + 2] = min(way[c * 4 + 2] || 1, abs(one[c] - best[c]) / 2.4 + 0.001);
      if (one[c] > best[c]) {
        best[c] = one[c];
        way[c * 4] = at[c * 2];
        way[c * 4 + 1] = at[c * 2 + 1];
      }
      const h = max(5 - abs(deep[c] - one[c]), 0) / 5; // where two streams meet, the banks are round
      deep[c] = max(deep[c], one[c]) + h * h * 1.25 * (one[c] > -14 ? 1 : 0);
    }
  });
  for (let c = 0; c < N * N; c++) {
    const q = 1 / (sum[c] || 1),
      e = clamp(0.35 + deep[c] * 0.22, 0.3, 1.15); // slow at the bank, fast in the middle
    fx[c] *= q * e;
    fz[c] *= q * e;
  }
  silver.bridges = silver.spans.map(([n, X, Z, w]) => {
    const p = silver.streams[n].pts;
    let b = 1;
    for (let k = 1; k + 1 < p.length; k++) if (hypot(p[k][0] - X, p[k][1] - Z) < hypot(p[b][0] - X, p[b][1] - Z)) b = k;
    const [x, z] = p[b],
      l = hypot(p[b + 1][0] - p[b - 1][0], p[b + 1][1] - p[b - 1][1]),
      ux = -(p[b + 1][1] - p[b - 1][1]) / l,
      uz = (p[b + 1][0] - p[b - 1][0]) / l;
    let a = 0,
      e = 0;
    while (silver.at(x + ux * a, z + uz * a) > -2.2 && a < 14) a += 0.25;
    while (silver.at(x - ux * e, z - uz * e) > -2.2 && e < 14) e += 0.25;
    return { stream: n, at: b, x: x + (ux * (a - e)) / 2, z: z + (uz * (a - e)) / 2, ux, uz, l: (a + e) / 2, w, up: 1, t: 0 };
  });
}
// The dams far up both rivers break once in the night (night/nights.js calls breakDam): first the rivers fall, because something holds them;
// then a wave runs down, and behind it they stand DAM.up metres over their banks until they fall back.
const DAM = { warn: 6, low: -1.7, up: 4.4, speed: 17, stay: 5, fall: 9, dams: [0, 1] };
const deluge = {
  t: -1,
  wait: DAM.warn, // seconds until they break
  front: 0,
  low: 0,
  up: 0,
  warn: 0,
  gone: false,
  hit: 0,
};
// how much wider the rivers are at z now, on each side
silver.high = 0; // so much wider for the rest of the night, once a dam has been opened (places/orders-river.js)
silver.rise = (z) => {
  const t = clamp((z - deluge.front + 7) / 7, 0, 1);
  return lerp(deluge.up, deluge.low, t * t * (3 - 2 * t));
};
silver.at = (x, z) => {
  const N = silver.N,
    u = clamp((x + silver.half) * 2 - 0.5, 0, N - 1.01),
    v = clamp((z + silver.half) * 2 - 0.5, 0, N - 1.01),
    i = u | 0,
    j = v | 0,
    c = j * N + i,
    d = silver.deep;
  return lerp(lerp(d[c], d[c + 1], u - i), lerp(d[c + N], d[c + N + 1], u - i), v - j) + silver.high + (deluge.t < 0 ? 0 : silver.rise(z));
};
silver.flow = (x, z) => {
  const N = silver.N,
    c = clamp(((z + silver.half) * 2) | 0, 0, N - 1) * N + clamp(((x + silver.half) * 2) | 0, 0, N - 1);
  silver.v[0] = silver.fx[c];
  silver.v[1] = silver.fz[c];
  return silver.v;
};
const onDeck = (b, x, z, more = 0) => {
  const dx = x - b.x,
    dz = z - b.z;
  return abs(dx * b.ux + dz * b.uz) < b.l + more && abs(dz * b.ux - dx * b.uz) < b.w + more;
};
silver.on = (x, z) => {
  if (silver.at(x, z) <= 0.1) return false;
  for (const b of silver.bridges) if (b.up && onDeck(b, x, z)) return false;
  return true;
};

// writes the silver into the cells; soldiers look for a way round it (solid 3), but can be pushed in
function floodCells() {
  const wet = (silver.wet = silver.wet.length === CC ? silver.wet.fill(0) : new Uint8Array(CC));
  silver.wetCells = [];
  silver.bankCells = [];
  for (let z = 0; z < GW; z++)
    for (let x = 0; x < GW; x++) {
      const c = z * GW + x,
        X = x - HALF + 0.5,
        Z = z - HALF + 0.5,
        d = silver.at(X, Z);
      if (d > 0.2) {
        wet[c] = 1;
        for (const b of silver.bridges) if (b.up && onDeck(b, X, Z, 0.2)) wet[c] = 2;
        silver.wetCells.push(c);
      } else if (d > -2.2) silver.bankCells.push(c);
      if (solid[c] !== 1 && solid[c] !== 2) solid[c] = wet[c] === 1 ? 3 : 0;
    }
}
function breakBridge(b, seconds = 24) {
  if (!b.up) return;
  b.up = 0;
  b.t = seconds;
  floodCells();
  for (let k = -5; k <= 5; k++) {
    const x = b.x + (b.ux * b.l * k) / 5.5,
      z = b.z + (b.uz * b.l * k) / 5.5;
    if (silver.at(x, z) > 0) emit('splash', { x, z, r: 2.2 });
    for (let q = 0; q < 5; q++) chip(x + rr(-1, 1), 0.4, z + rr(-1, 1), rr(-4, 4), rr(3, 9), rr(-4, 4), rr(2, 3.4), R());
  }
  snd.play?.('bridge', { x: b.x, v: 1 });
  emit('bridge', b);
}

// ranks that stand along the water and follow its curves, then blocks on the open land
function riverRanks() {
  const o = [],
    [sx, sz] = place.start,
    w3 = GW * 3,
    taken = new Uint8Array(w3 * w3), // thirds of a metre
    put = (x, z, key, guard) => {
      if (abs(x) > HALF - 2 || abs(z) > HALF - 2 || hypot(x - sx, z - sz) < 9 || solid[clampCell(x, z)] || silver.at(x, z) > -1.6) return;
      for (const p of pillars) if (hypot(x - p[0], z - p[1]) < p[2] + 0.7) return;
      for (const b of silver.bridges) if (onDeck(b, x, z, 1.6)) return;
      const i = floor((x + HALF) * 3),
        j = floor((z + HALF) * 3);
      for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) if (taken[(j + q) * w3 + i + r]) return;
      taken[j * w3 + i] = 1;
      o.push([x, z, key + hypot(x - sx, z - sz) * 0.9, guard]);
    };
  silver.streams.forEach((s, n) => {
    for (const side of [-1, 1])
      for (let row = 0; row < 13; row++) {
        const off = side * (s.w * 1.1 + 2.4 + row * 0.72);
        let run = 0;
        for (let k = 1; k + 1 < s.pts.length; k++) {
          const a = s.pts[k],
            b = s.pts[k + 1],
            l = hypot(b[0] - a[0], b[1] - a[1]),
            tx = (b[0] - a[0]) / l,
            tz = (b[1] - a[1]) / l;
          for (let q = 0; q < l; q += 0.66) {
            run += 0.66;
            const file = floor(run / 11);
            // now and then a file is missing, so that one can walk through
            if (run % 11 > 9 || (file * 7 + n * 3 + (side > 0 ? 1 : 0)) % 5 === 0) continue;
            put(a[0] + tx * q - tz * off, a[1] + tz * q + tx * off, ((file * 37 + n * 11) % 9) + row * 0.3, row === 6 && run % 11 < 0.7 ? 1 : 0);
          }
        }
      }
  });
  for (let bz = 4 - HALF; bz < HALF - 12; bz += 11.6)
    for (let bx = 4 - HALF; bx < HALF - 10; bx += 11.4) {
      const key = R() * 22 + 6;
      if (R() < 0.2) continue;
      for (let r = 0; r < 14; r++) for (let f = 0; f < 14; f++) put(bx + f * 0.66, bz + r * 0.7, key + r * 0.06, f % 13 === 0 && r === 6 ? 1 : 0);
    }
  o.sort((a, b) => a[2] - b[2]);
  return o;
}

places.river = {
  name: 'The Silver River',
  half: 96,
  army: 26000,
  start: [0, 8],
  boxes: [],
  // the pavilions (places/scenery-river.js): x, z, radius of the roof, turned, size. One can walk through them, but no giant rests under one (giants/fight.js)
  roofs: [
    [11, -42, 2.7, 0.3, 1.15],
    [-72, 14, 2.8, -0.4, 1.2],
    [70, 40, 2.8, 0.5, 1.2],
    [-10, 84, 2.8, 0.1, 1.2],
  ],
  // steep hills; the third number is the radius on the ground
  pillars: [[-8, -34, 4.6, 7], [10, -30, 3.2, 5], [16, -56, 5.5, 8], [-22, -52, 5, 8], [-14, -78, 6.5, 9], [18, -84, 7, 9], [-3, -92, 5, 7], [-66, -66, 7.5, 9], [-80, -46, 6, 8], [-52, -88, 7, 9], [-86, -82, 9, 11], [-70, -26, 4.4, 6], [-88, 18, 6.5, 8], [-42, 6, 4.2, 6], [-76, 34, 5.4, 7], [-84, 60, 7, 9], [-74, 84, 6, 7], [-30, 52, 4.8, 6], [-24, 74, 5.4, 6], [66, -62, 6.6, 9], [82, -52, 7.5, 9], [74, -86, 8.5, 11], [56, -14, 4.6, 7], [88, 6, 7, 9], [42, 10, 4.2, 6], [84, 34, 6, 8], [80, 62, 7, 8], [36, 60, 4.6, 6], [28, 82, 5.6, 6], [82, 86, 6, 7], [2, 46, 3.6, 5], [6, 88, 4.4, 5]], // prettier-ignore
  ranks: riverRanks,
  ground() {
    if (!silver.N) digRiver(HALF);
    floodCells();
  },
  noPowder: (who) => (who === hero ? heroWet > 0 : silver.on(who.x, who.z)),
};

// Four iron oxen lie on the banks: long ago they were put there to keep the river quiet. A ring round one wakes it: a wave of silver
// runs down its river and takes along everybody who wades in it. [stream, how far down it (0 to 1), which bank]
silver.oxen = [[0, 0.56, -1], [1, 0.36, 1], [0, 0.4, 1], [1, 0.76, 1]].map(([n, f, side]) => {
  const p = silver.streams[n].pts,
    k = floor(p.length * f),
    dx = p[k + 1][0] - p[k][0],
    dz = p[k + 1][1] - p[k][1],
    l = hypot(dx, dz),
    off = side * (silver.streams[n].w * 1.1 + 6.4); // dry ground on every side to run round it
  return { x: p[k][0] - (dz / l) * off, z: p[k][1] + (dx / l) * off, yaw: atan2((dz / l) * side, (-dx / l) * side), stream: n, from: max(0, k - 22), t: 99 };
}); // prettier-ignore
places.river.pillars.push(...silver.oxen.map((o) => [o.x, o.z, 1.5, 1.6, 'ox']));
on('ringblast', (b) => {
  if (place.id !== 'river') return;
  silver.oxen.forEach((o) => {
    if (o.t < 40 || !inRing(b.poly, o.x, o.z)) return;
    o.t = 0;
    silver.surge(o.stream, o.from);
    say('The river rises', 'the wave takes everybody in the water');
    emit('rung', { id: 'ox', left: silver.oxen.filter((q) => q.t > 40).length });
  });
});

// ───────── what drifts on the silver, and what the silver does to the hero and the soldiers
let drifting = [], // { kind: 'jar' | 'boat', x, z, vx, vz, a: turned, t }. Boats lie at the bank: the bridges are flat on the water, only a jar can duck under them
  driftT = 0,
  heroWet = 0, // seconds the hero has been in the silver
  skimmed = 0, // metres of this dash over the silver
  skipAt = 0,
  surges = [];
const drift = (kind, x, z) => drifting.push({ kind, x, z, vx: 0, vz: 0, a: R() * TAU, t: R() * 9, sd: R() });
// a boat at the bank beside the point k of a stream, on its side g, the bow upstream or down so that the post stands on the bank
function moor(s, k, g) {
  const [x0, z0] = s.pts[k],
    dx = s.pts[k + 1][0] - s.pts[k - 1][0],
    dz = s.pts[k + 1][1] - s.pts[k - 1][1],
    l = hypot(dx, dz),
    nx = (g * dz) / l,
    nz = (-g * dx) / l;
  let r = 0;
  while (r < s.w + 4 && silver.at(x0 + nx * r, z0 + nz * r) > 1.35) r += 0.1;
  const x = x0 + nx * r,
    z = z0 + nz * r;
  if (max(abs(x), abs(z)) > HALF - 5 || silver.bridges.some((b) => onDeck(b, x, z, 4.5)) || silver.dams.some((d) => hypot(d.x - x, d.z - z) < 14)) return;
  drifting.push({ kind: 'boat', x, z, vx: 0, vz: 0, a: atan2(-nz, nx), t: 0, sd: R() });
}
onArrive(() => {
  drifting = [];
  surges = [];
  heroWet = skimmed = driftT = 0;
  Object.assign(deluge, { t: -1, low: 0, up: 0, warn: 0, gone: false });
  hero.y = 0;
  if (place.id !== 'river') return;
  for (const b of silver.bridges) Object.assign(b, { up: 1, t: 0 });
  for (const o of silver.oxen) o.t = 99;
  floodCells();
  silver.streams.forEach((s, n) => {
    for (let k = 6 + n * 3; k < s.pts.length; k += 17) drift('jar', s.pts[k][0] + rr(-1.5, 1.5), s.pts[k][1] + rr(-1.5, 1.5));
    for (let k = 9 + n * 5; k < s.pts.length - 4; k += 26) moor(s, k, k % 2 ? 1 : -1);
  });
});

// the dams: where they stand, and which way the river runs there
silver.dams = DAM.dams.map((n) => {
  const p = silver.streams[n].pts;
  let k = 0;
  while (p[k][1] < -57) k++;
  const dx = p[k + 1][0] - p[k][0],
    dz = p[k + 1][1] - p[k][1],
    l = hypot(dx, dz);
  return { n, k, x: p[k][0], z: p[k][1], tx: dx / l, tz: dz / l, w: silver.streams[n].w + 1.5 };
});
function breakDam() {
  if (place.id !== 'river' || deluge.t >= 0 || deluge.gone) return;
  Object.assign(deluge, { t: 0, wait: beatIn(DAM.warn, 16), front: -57, low: 0, up: 0, warn: 0, hit: (ringNo = (ringNo + 1) & 0xffff || 1) });
  say('The river falls', 'soon the dam will break');
  emit('dam', { at: 'holds', wait: deluge.wait });
}
function stepFlood(dt) {
  const f = deluge;
  if (f.t < 0) return;
  const was = f.t;
  f.t += dt;
  const run = f.t - deluge.wait,
    all = (HALF + 57 + 8) / DAM.speed;
  if (run < 0) {
    f.low = DAM.low * min(1, f.t / 3.5);
    f.warn = clamp(f.t / deluge.wait, 0, 1);
    f.front = -57;
    if (run > -2.5)
      for (const d of silver.dams) if (R() < dt * 9) chip(d.x + rr(-5, 5), rr(1, 3), d.z + 1, rr(-1, 1), rr(1, 3), rr(2, 5), rr(1, 2), R());
  } else {
    if (was < deluge.wait) {
      f.gone = true;
      say('The dam breaks', 'get away from the river');
      for (const d of silver.dams)
        for (let q = 0; q < 24; q++) {
          const o = rr(-d.w, d.w);
          chip(d.x - d.tz * o, rr(0.4, 2.6), d.z + d.tx * o, d.tx * rr(4, 13) + rr(-3, 3), rr(3, 10), d.tz * rr(4, 13), rr(1.4, 2.8), R());
        }
      emit('dam', { at: 'breaks' });
    }
    f.front = -57 + run * DAM.speed;
    f.up = DAM.up * min(1, run * 3) * clamp((all + DAM.stay + DAM.fall - run) / DAM.fall, 0, 1);
    f.low = run > all ? 0 : DAM.low;
    f.warn = max(0, 1 - max(0, run - all) * 2);
    if (run < all) floodFront(f, dt);
    if (run > all + DAM.stay + DAM.fall) {
      Object.assign(f, { t: -1, up: 0, low: 0, warn: 0 });
      floodCells();
    }
  }
  if (run < 2.4 && run > -1.2) for (const d of silver.dams) if (abs(d.x - hero.x) < 70) lookAlso(d.x, 3, d.z);
  if (tick % 15 === 0 && f.t >= 0) floodCells();
}
// the front of the wave: whoever stands there goes with it
function floodFront(f, dt) {
  const z1 = clamp(floor(f.front + HALF), 0, GW - 1),
    z0 = max(0, z1 - 3);
  for (let z = z0; z <= z1; z++)
    for (let x = 0; x < GW; x++) {
      const X = x - HALF + 0.5,
        Z = z - HALF + 0.5;
      if (silver.at(X, Z) < 0.2 && (z !== z1 || silver.at(X, Z - 5) < 0.2)) continue;
      const c = z * GW + x;
      for (let k = start[c], e = start[c + 1]; k < e; k++) {
        const i = order[k];
        if (ringMark[i] === f.hit || st[i] === 2) continue;
        ringMark[i] = f.hit;
        fm[i] = 0;
        const [fx, fz] = silver.flow(X, Z);
        hurt(i, 1e9, fx * 3 + rr(-2, 2), 8 + fz * 2, rr(5, 10));
      }
      if (R() < dt * 5) emit('splash', { x: X, z: Z, r: rr(1, 2.4) });
      if (R() < dt * 4) part(X, 0.5, Z, rr(-2, 2), rr(3, 8), rr(5, 13), rr(0.5, 0.9), rr(0.12, 0.26), 0, 1.5, 12, 1.05, 1.45, 1.9);
    }
  for (const b of silver.bridges) if (b.up && abs(b.z - f.front) < 2 && b.stream < 3) breakBridge(b, 26);
  if (abs(hero.z - f.front) < 2.5 && silver.at(hero.x, hero.z) > 0 && hero.dash <= 0) {
    hitHero(26, 'flood');
    hero.vz = 16;
  }
  for (const d of drifting) if (abs(d.z - f.front) < 3) d.vz = 15;
}

silver.surge = (n, from = 0) => {
  surges.push({ s: silver.streams[n], n, k: from, id: (ringNo = (ringNo + 1) & 0xffff || 1) });
  snd.play?.('surge', { x: silver.streams[n].pts[from][0], v: 1 });
};
function stepSurges(dt) {
  for (const o of silver.oxen) o.t += dt;
  for (let q = surges.length; q--;) {
    const w = surges[q],
      p = w.s.pts;
    w.k += dt * 8;
    const k = w.k | 0;
    if (k + 1 >= p.length) {
      surges.splice(q, 1);
      continue;
    }
    const [x, z] = p[k],
      l = hypot(p[k + 1][0] - x, p[k + 1][1] - z) || 1,
      tx = (p[k + 1][0] - x) / l,
      tz = (p[k + 1][1] - z) / l,
      r = w.s.w + 3.2;
    near(x, z, r, (i) => {
      if (st[i] === 2) return;
      vx[i] = tx * 11 + rr(-2, 2);
      vz[i] = tz * 11 + rr(-2, 2);
      if (ringMark[i] === w.id) return;
      ringMark[i] = w.id;
      hurt(i, 16 * hpMul() * power(), tx * 6, tz * 6, 6);
    });
    for (const b of silver.bridges) if (b.stream === w.n && b.up && abs(b.at - k) < 2) breakBridge(b);
    if (hero.dash <= 0 && silver.at(hero.x, hero.z) > -2 && hypot(hero.x - x, hero.z - z) < r) {
      hero.x += tx * 13 * dt;
      hero.z += tz * 13 * dt;
    }
    if (tick % 3 === 0) {
      emit('splash', { x, z, r: 3.4 });
      for (let e = 0; e < 8; e++) {
        const o = rr(-r, r) * 0.8;
        part(x - tz * o, 0.3, z + tx * o, tx * 9 + rr(-2, 2), rr(3, 7), tz * 9 + rr(-2, 2), rr(0.4, 0.8), rr(0.1, 0.2), 0, 1.5, 12, 1.05, 1.45, 1.9);
      }
    }
  }
}

// The powder that a dash has laid over the silver floats: it drifts away with the current, and after a while it dissolves.
// (the fifth value of a point belongs to the brushes: only its beginning closes)
function floatLine(dt) {
  const p = line.pts;
  for (let k = max(0, p.length - 4); k < p.length; k++) if (p[k].afloat === undefined && silver.on(p[k][0], p[k][1])) p[k].afloat = clk;
  if (line.hang) return;
  for (let k = p.length; k--;) {
    const q = p[k];
    if (q.afloat === undefined) continue;
    if (clk - q.afloat > 6) {
      if (k + 1 < p.length) p[k + 1][2] = 0;
      p.splice(k, 1);
    } else if (silver.on(q[0], q[1])) {
      const f = silver.flow(q[0], q[1]);
      q[0] += f[0] * dt * 0.7;
      q[1] += f[1] * dt * 0.7;
    }
  }
}
function stepDrifting(dt) {
  if ((driftT -= dt) <= 0) {
    driftT = rr(2.5, 4.5);
    if (drifting.length < 26) {
      const s = silver.streams[[0, 1, 0, 1, 3, 4][(R() * 6) | 0]].pts[6];
      drift('jar', s[0] + rr(-2, 2), s[1] + rr(-2, 2));
    }
  }
  const m = 1 - exp(-1.6 * dt);
  for (let k = drifting.length; k--;) {
    const d = drifting[k];
    if (d.kind === 'boat') continue;
    const f = silver.flow(d.x, d.z),
      e = silver.at(d.x, d.z);
    d.t += dt;
    d.vx += (f[0] * 1.25 - d.vx) * m;
    d.vz += (f[1] * 1.25 - d.vz) * m;
    if (e < 1.5) {
      // away from the bank
      d.vx += (silver.at(d.x + 0.7, d.z) - silver.at(d.x - 0.7, d.z)) * (1.5 - e) * dt * 3;
      d.vz += (silver.at(d.x, d.z + 0.7) - silver.at(d.x, d.z - 0.7)) * (1.5 - e) * dt * 3;
    }
    d.x += d.vx * dt;
    d.z += d.vz * dt;
    // under a bridge it ducks
    const below = silver.bridges.some((b) => b.up && onDeck(b, d.x, d.z, 0.8));
    d.y = (d.y || 0) + ((below ? -1.5 : 0) - (d.y || 0)) * min(1, dt * 2.5);
    d.a += dt * 0.4 * (d.sd - 0.5);
    if (abs(d.x) > HALF - 1.5 || abs(d.z) > HALF - 1.5) drifting.splice(k, 1);
  }
}
on(
  'step',
  (dt) => {
    if (place.id !== 'river') return;
    heroOnSilver(dt);
    armyInSilver(dt);
    stepSurges(dt);
    stepFlood(dt);
    floatLine(dt);
    stepDrifting(dt);
    // broken bridges come back
    for (const b of silver.bridges)
      if (!b.up && (b.t -= dt) <= 0) {
        b.up = 1;
        floodCells();
      }
  },
  -5, // before the line is laid
);

function heroOnSilver(dt) {
  const h = hero;
  if (!h.alive || state === 'title') {
    h.y = 0;
    return;
  }
  const wet = silver.on(h.x, h.z);
  if (wet && h.dash > 0) {
    // like a flat stone: the dash goes on until he reaches land
    if (!skimmed) skipAt = 0;
    skimmed += hypot(h.x - h.px, h.z - h.pz);
    if (skimmed < 26 && h.dash < 0.05) {
      h.dash = 0.05;
      h.inv = max(h.inv, 0.25);
    }
    h.y = abs(sin((skimmed / 3.4) * PI)) * 0.8;
    if (skimmed >= skipAt) {
      skipAt += 3.4;
      emit('splash', { x: h.x, z: h.z, r: 1.7 });
      snd.play?.('skip', { x: h.x, v: 0.7 });
    }
    heroWet = 0;
    return;
  }
  if (h.dash <= 0) skimmed = 0;
  if (!wet) {
    if (heroWet > 0) {
      // out of the silver: the line begins anew
      const l = line.pts[line.pts.length - 1];
      if (l) line.pts.push([h.x, h.z, 0, l[3] + hypot(h.x - l[0], h.z - l[1])]);
      emit('splash', { x: h.x, z: h.z, r: 0.8 });
    }
    heroWet = 0;
    h.y += (0 - h.y) * min(1, dt * 14);
    return;
  }
  // he wades: half as fast, the current pulls at him, and no powder holds
  if (!heroWet) {
    emit('splash', { x: h.x, z: h.z, r: 1.4 });
    if (!events.wet && line.pts.length > 9 && state === 'play') {
      events.wet = 1;
      say('Your line does not hold on silver', 'dash across it');
    }
  }
  heroWet += dt;
  const f = silver.flow(h.x, h.z);
  h.x += (f[0] * 0.8 - h.vx * 0.5) * dt;
  h.z += (f[1] * 0.8 - h.vz * 0.5) * dt;
  h.y += (-0.75 - h.y) * min(1, dt * 9);
  if (tick % 16 === 0 && hypot(h.vx, h.vz) > 2) emit('splash', { x: h.x, z: h.z, r: 0.6 });
}
function armyInSilver(dt) {
  const { wet, wetCells, bankCells } = silver,
    hx = hero.x,
    hz = hero.z;
  for (let q = 0; q < wetCells.length; q++) {
    const c = wetCells[q];
    if (wet[c] !== 1) continue;
    for (let k = start[c], e = start[c + 1]; k < e; k++) {
      const i = order[k];
      if (st[i] === 2 || py[i] > 0.02 || vy[i] > 0) continue;
      if (py[i] === 0 && R() < 0.3) emit('splash', { x: px[i], z: pz[i], r: 0.5 });
      py[i] = max(-0.85, py[i] - dt * 3);
      const x = hx - px[i],
        z = hz - pz[i],
        l = sqrt(x * x + z * z) + 0.01,
        f = silver.flow(px[i], pz[i]),
        s = st[i] ? sp[i] * 0.3 : 0;
      vx[i] = f[0] + (x / l) * s;
      vz[i] = f[1] + (z / l) * s;
    }
  }
  // on the bank: who is wet gets out; who has a long way round jumps in
  for (let q = tick & 7; q < bankCells.length; q += 8) {
    const c = bankCells[q];
    for (let k = start[c], e = start[c + 1]; k < e; k++) {
      const i = order[k];
      if (st[i] !== 1) continue;
      if (py[i] < 0) {
        py[i] = 0;
        continue;
      }
      if (mood[i] !== CHASE || py[i] > 0) continue;
      const x = hx - px[i],
        z = hz - pz[i],
        l = sqrt(x * x + z * z) + 0.01;
      if (D[c] - l < 14 || R() > 0.05 || silver.at(px[i] + (x / l) * 2.4, pz[i] + (z / l) * 2.4) < 0.3) continue;
      vx[i] = (x / l) * 5;
      vz[i] = (z / l) * 5;
      vy[i] = 4.5;
    }
  }
  if (tick % 2 === 0)
    for (const g of gems)
      if (!g.g && silver.on(g.x, g.z)) {
        const f = silver.flow(g.x, g.z);
        g.x += f[0] * dt * 2;
        g.z += f[1] * dt * 2;
      }
}
// a jar full of powder goes up when fire reaches it
function jarUp(d) {
  const k = drifting.indexOf(d);
  if (k < 0) return;
  drifting.splice(k, 1);
  emit('splash', { x: d.x, z: d.z, r: 5 });
  explode(d.x, d.z, 4.6 * blast(), 34 * power() * hpMul(), 13, COL[(d.sd * 5) | 0], 1);
  for (const b of silver.bridges) if (onDeck(b, d.x, d.z, 2.5)) breakBridge(b);
}
on('blast', (b) => {
  if (place.id !== 'river') return;
  for (const d of drifting)
    if (d.kind === 'jar' && !d.lit && hypot(d.x - b.x, d.z - b.z) < b.r + 0.4) {
      d.lit = 1;
      setT('jar', 0.12, () => jarUp(d));
    }
  if (silver.at(b.x, b.z) > -b.r * 0.4) emit('splash', { x: b.x, z: b.z, r: b.r });
});
on('ringblast', (b) => {
  if (place.id !== 'river') return;
  for (const d of drifting.slice()) if (d.kind === 'jar' && inRing(b.poly, d.x, d.z)) jarUp(d);
  for (const g of silver.bridges)
    for (let k = -2; k <= 2; k++) if (g.up && inRing(b.poly, g.x + g.ux * g.l * k * 0.34, g.z + g.uz * g.l * k * 0.34)) breakBridge(g);
});
places.river.moment = () => breakDam();
