// ───────── round the Wall in the Snow: the mountains, the wall that climbs on over them, its beacons, and the night the mountain comes down
// (without pictures, so that it runs in tools/sim.mjs too; places/wall-mountains.js draws it)
// The wall leaves the field in the west, runs over the northern ridge and comes back in the east.
const wlOuter = curveOf(
    [
      [-110, 36],
      [-127, 24],
      [-138, -14],
      [-131, -58],
      [-133, -98],
      [-104, -126],
      [-70, -134],
      [-35, -125],
      [0, -136],
      [38, -127],
      [72, -138],
      [106, -125],
      [134, -98],
      [130, -56],
      [139, -22],
      [128, -6],
      [110, 2],
    ],
    3,
  ),
  // [x, z, radius, height]
  wlPeaks = [
    [-150, -176, 62, 60],
    [-92, -192, 56, 52],
    [-38, -186, 62, 76],
    [27, -198, 60, 60],
    [84, -184, 58, 70],
    [150, -170, 64, 62],
    [-188, -108, 52, 46],
    [188, -98, 52, 48],
    [-184, -28, 46, 34],
    [186, -18, 46, 36],
    [-170, 62, 44, 22],
    [172, 66, 44, 24],
  ],
  // the great towers of the wall in the field: [x, z, foot]
  wlGreats = [-86, -38, 1, 40, 84].map((x) => {
    const p = wlPath.reduce((a, b) => (abs(a[0] - x) < abs(b[0] - x) ? a : b));
    return [p[0], p[1], wlHeight(p[0], p[1]), atan2(p[2], p[3])];
  });
// how high the wall over the mountains stands at the point p of wlOuter
const wlRidge = (p) => {
  const l = wlOuter[wlOuter.length - 1][4],
    e = min(p[4], l - p[4]),
    k = clamp(e / 75, 0, 1);
  return (17 + 11 * clamp((30 - p[1]) / 110, 0, 1) + 4.5 * sin(p[4] * 0.052) + 2.5 * sin(p[4] * 0.13 + 1)) * k * k * (3 - 2 * k);
};
// the ground outside the field, every 4 m
const WLF = { x0: -232, z0: -240, nx: 117, nz: 91, d: null };
function wlFarGrid() {
  if (WLF.d) return WLF.d;
  const d = (WLF.d = new Float32Array(WLF.nx * WLF.nz)),
    S = (a, b, v) => {
      const k = clamp((v - a) / (b - a), 0, 1);
      return k * k * (3 - 2 * k);
    };
  for (let q = 0; q < WLF.nz; q++)
    for (let p = 0; p < WLF.nx; p++) {
      const x = WLF.x0 + p * 4,
        z = WLF.z0 + q * 4,
        out = max(abs(x) - 97, -97 - z);
      if (out <= 0) continue;
      let y = S(0, 34, out) * (9 + 6 * sin(x * 0.05 + 1) * cos(z * 0.043) + 3.5 * sin(x * 0.11 - z * 0.09)) * S(118, 60, z);
      for (const [a, b, r, h] of wlPeaks) {
        const w = atan2(z - b, x - a),
          e = hypot(x - a, z - b) / (r * (1 + 0.12 * sin(w * 5 + a) + 0.07 * sin(w * 11 + b)));
        if (e < 1) y = max(y, h * (1 - e) ** 1.15 * S(0, 20, out));
      }
      let e = 1e9,
        P = null;
      for (const o of wlOuter) {
        const l = (o[0] - x) ** 2 + (o[1] - z) ** 2;
        if (l < e) ((e = l), (P = o));
      }
      e = sqrt(e);
      const top = wlRidge(P);
      y = max(y, (top - max(0, e - 3) * 0.8) * S(0, 9, out));
      d[q * WLF.nx + p] = lerp(y, min(y, top), S(16, 5, e));
    }
  return d;
}
function wlFar(x, z) {
  const d = wlFarGrid(),
    a = clamp((x - WLF.x0) / 4, 0, WLF.nx - 1.001),
    b = clamp((z - WLF.z0) / 4, 0, WLF.nz - 1.001),
    p = floor(a),
    q = floor(b),
    o = q * WLF.nx + p;
  return lerp(lerp(d[o], d[o + 1], a - p), lerp(d[o + WLF.nx], d[o + WLF.nx + 1], a - p), b - q);
}
// ───── beacons. When a side of the field gets up, fire runs from tower to tower: from the one next to the hero to where they come from.
// The last one burns when they start to run.
const wlTops = (() => {
  const l = wlTowers.map(([x, z]) => ({ x, z, y: 6.1, s: 0.75, in: true }));
  for (const [x, z, y] of wlGreats) l.push({ x, z, y: y + 12.4, s: 1.15, in: true });
  let next = 18;
  for (const p of wlOuter)
    if (p[4] >= next && p[4] < wlOuter[wlOuter.length - 1][4] - 14) {
      next = p[4] + 36;
      l.push({ x: p[0], z: p[1], y: wlRidge(p) + 13.4, s: 1.7, a: atan2(p[2], p[3]) });
    }
  return l.map((f) => ({ ...f, v: 0, at: 0, till: 0 }));
})();
onArrive(() => wlTops.forEach((f) => (f.v = f.at = f.till = 0)));
on('horde', (e) => {
  if (!inPlace('wall')) return;
  const [a, b] = e.side,
    way = (f) => hypot(f.x - hero.x, f.z - hero.z);
  let l = wlTops.filter((f) => (f.x - hero.x) * -a + (f.z - hero.z) * -b > -12 && abs((f.x - hero.x) * b - (f.z - hero.z) * a) < 95);
  if (l.length < 4) l = [...wlTops];
  l.sort((p, q) => way(p) - way(q));
  while (l.length > 13) l.splice(1 + ((R() * (l.length - 2)) | 0), 1);
  l.forEach((f, k) => {
    f.at = run + 0.1 + (e.wait - 0.1) * (k / (l.length - 1));
    f.till = max(f.till, run + e.wait + 9);
    f.r = min(9, k + 1);
  });
});
function wlBeacons(dt) {
  for (const f of wlTops) {
    if (f.at && run >= f.at) {
      f.at = 0;
      f.on = true;
      snd.play('beacon', { x: clamp(f.x, hero.x - 30, hero.x + 30), r: f.r, v: 0.9 });
      emit('beacon', f);
    }
    if (f.on && run > f.till) f.on = false;
    f.v = clamp(f.v + (f.on ? dt * 2.2 : -dt / 5), 0, 1);
  }
}
// ───── the mountain comes down: everything north of the wall is swept away. One gets out through a gate.
const wlLINE = []; // z of the wall every 2 m
for (let x = -96; x <= 96; x += 2) wlLINE.push(wlPath.reduce((a, b) => (abs(a[0] - x) < abs(b[0] - x) ? a : b))[1]);
const wlFront = new Float32Array(wlLINE.length); // where the snow has come to
const wlFAST = 23; // m/s over the field
function wlGreat() {
  if (state !== 'play' || wl.fall) return;
  const look = opt('calm') ? 0 : 3.5,
    tot = beatIn(look + 8.2, 16);
  wl.fall = { T: 0, t: 0, look, tot, kills: 0, hit: false, z: -158, done: 0, sink: 0, marked: null };
  wlFront.fill(-158);
  emit('mountain', { wait: tot });
  snd.play('mountain', { x: hero.x, v: 1, wait: tot });
  if (look) {
    const x = clamp(hero.x * 0.5, -30, 30);
    cam.wide = 200;
    lookout(
      [
        [0.75, { x, y: 13, z: -78, D: 92, p: 0.17, yaw: 0 }],
        [2.7, { x: x + 3, y: 17, z: -84, D: 84, p: 0.15 }],
      ],
      look,
      () => (wl.fall && wl.fall.T < look ? wl.fall.T : null),
    );
  }
}
places.wall.moment = wlGreat;
places.wall.great = () => !!wl.fall && !wl.fall.done;
onArrive(() => {
  if (typeof wl === 'object') Object.assign(wl, { fall: null, bare: 0 });
});
// how far the snow has come at second T, without its bends
// (from behind the outer wall down to the foot of the mountains in 3.5 s, there it gathers until its hour has come)
const wlFallZ = (f, T) =>
  T < 3.5 ? -154 + 44 * (T / 3.5) ** 1.35 : T < f.tot ? -110 + (12 * (T - 3.5)) / (f.tot - 3.5) : -98 + (T - f.tot) * wlFAST;
function wlFall(dt) {
  const f = wl.fall;
  if (!f) return;
  f.T += dt / max(0.1, slow);
  f.t += dt;
  if (!f.marked && f.T >= f.look) {
    f.marked = [];
    say('The snow comes down', 'get behind the wall');
    for (let x = -84; x <= 84; x += 24) {
      const z = min(...wlLINE.slice((x + 96) / 2 - 5, (x + 96) / 2 + 6)) - 2;
      f.marked.push(omen({ x, z: -96, a: 0, len: z + 96, hw: 12, dur: f.tot - f.T + 4.8, flood: true }));
    }
  }
  if (!f.done && f.T > f.tot - 1.6 && hero.z < 24) {
    tipTo(0.34);
    camWish(54);
  }
  const z0 = f.z;
  f.z = wlFallZ(f, f.T);
  if (f.z < -99) return;
  const n = wlLINE.length;
  if (f.done) {
    f.sink += dt / 5;
    if (f.sink >= 1) wl.fall = null;
    return;
  }
  // through the gates it pours a little further
  for (let k = 0; k < n; k++) {
    const x = k * 2 - 96,
      g = wlGates.reduce((a, b) => (abs(a - x) < abs(b - x) ? a : b)) - x,
      stop = wlLINE[k] - 3 + (abs(g) < 6.5 ? 13 * (1 - (g / 6.5) ** 2) : 0);
    wlFront[k] = min(stop, f.z + 4 * sin(x * 0.07 + 1.3) + 2.4 * sin(x * 0.17 + f.T * 1.1) - 3);
  }
  floodEdge(f.marked, (x) => wlFront[clamp(((x + 97) / 2) | 0, 0, n - 1)]);
  // who stands there is gone
  for (let i = 0; i < nA; i++) {
    if (dead[i] || st[i] === 2 || pz[i] > 12) continue;
    if (pz[i] < wlFront[clamp(((px[i] + 97) / 2) | 0, 0, n - 1)]) {
      f.kills++;
      if (ty[i] > 3 || R() < 0.06) die(i, 0, 13, 6);
      else {
        dead[i] = 1;
        kills++;
        emit('kill', i);
      }
    }
  }
  // fresh deep snow: no footprints, no line
  const d = wl.map.d,
    a = max(0, floor(z0 - 9 + HALF)),
    b = min(GW - 1, floor(f.z + 6 + HALF));
  for (let q = a; q <= b; q++)
    for (let p = 0; p < GW; p++)
      if (q + 0.5 - HALF < wlFront[clamp(((p + 1) / 2) | 0, 0, n - 1)] + 1) {
        const o = (q * GW + p) * 4;
        d[o] = 255;
        d[o + 1] = 0;
      }
  if (tick % 3 === 0 && line.pts.length)
    for (let k = line.pts.length; k--;) {
      const p = line.pts[k];
      if (p && p[1] < wlFront[clamp(((p[0] + 97) / 2) | 0, 0, n - 1)]) cutLine(p[0], p[1], 1.5);
    }
  for (const s of wl.slabs) if (s.z < f.z) s.full = 0;
  // the hero: it carries off whoever stands in it
  const h = hero,
    c = wlFront[clamp(((h.x + 97) / 2) | 0, 0, n - 1)];
  if (h.z < c && h.z > c - 24) {
    // a dash into the front at the right moment goes right through (weapons/strike.js): then the snow does not take him along either
    if (!f.hit) f.hit = placeBlow(0.1, 1, 9, 'avalanche', 40) ? 'thrown' : 'through';
    if (f.hit === 'thrown') h.z = min(c + 0.4, h.z + wlFAST * dt);
  }
  for (let k = 0; k < 9; k++) {
    const j = (R() * n) | 0;
    if (abs(j * 2 - 96 - h.x) < 44 && abs(wlFront[j] - h.z) < 50)
      puff(j * 2 - 96, rr(1, 7), wlFront[j] + rr(-3, 1.5), rr(-3, 3), rr(1, 5), wlFAST * rr(0.3, 0.75), rr(2.4, 4.6), rr(0.9, 1.7), 0, 0, 0, 0.09);
  }
  if (f.z > 14) {
    f.done = 1;
    wl.bare = 1;
    emit('avalanche', { great: true, kills: f.kills });
    say(fmt(f.kills), 'under the snow');
  }
}
{
  const step = places.wall.step;
  places.wall.step = (dt) => {
    step(dt);
    wlBeacons(dt);
    wlFall(dt);
  };
}
// while the camera shows the mountain, time nearly stands still
on('step', () => inPlace('wall') && wl.fall && wl.fall.T < wl.fall.look && (slow = min(slow, 0.13)), 8);
