// ───────── The Harbour (night 5)
// The sea comes and goes in a steady rhythm of 64 seconds. At low water the sand is wide and full of soldiers; three small waves announce the
// return, then the sea washes the line away, carries the soldiers along and leaves only piers, ships and the quay. Whom it takes it plants in the
// sand again, in rank and file, for the next low water. Ships come in with the high water and unload; they can be sunk with a ring.
const hbLow = -40, // where the water ends at low and at high tide (z)
  hbHigh = 34,
  hbQuay = 38,
  // [middle x, middle z, half width, half depth]: always dry
  hbPiers = [
    [-62, 5, 3, 34],
    [-20, 2, 3, 37],
    [18, 6, 3, 33],
    [60, 2, 3, 37],
    [-62, -31, 9, 2.6],
    [-20, -37, 9, 2.6],
    [18, -29, 9, 2.6],
    [60, -37, 9, 2.6],
  ],
  // where ships lie: [x, z, side of the pier]
  hbBerths = [
    [11.8, -10, 1],
    [-13.8, -19, -1],
    [53.8, -12, 1],
    [-55.8, -13, -1],
    [24.2, 4, -1],
    [-68.2, 2, 1],
    [66.2, 4, -1],
    [-26.2, 6, 1],
  ],
  hbShip = [2.3, 6.6], // half its width and length
  hbBoats = [
    [-6.5, 3, 0.5],
    [4, -14, -0.9],
    [38, 10, 1.2],
    [44, -20, 0.2],
    [-42, 14, -0.6],
    [-37, -22, 1.8],
    [81, -6, 0.8],
    [-84, -14, -0.4],
    [-80, 20, 1.3],
  ],
  hbNets = [
    [-9, 17, 3.6],
    [31, -8, 4.6],
    [-38, 0, 4.8],
    [2, -32, 4.4],
    [46, 22, 4],
    [-76, 4, 4.6],
    [80, 14, 4.4],
    [-50, 26, 3.6],
  ],
  hbGate = [-1, -25], // the great gate stands in the sea
  hbHouses = [
    [-80, 69, 9.5, 4.4],
    [-52, 71, 8, 4.8],
    [-24, 69, 9.5, 4.4],
    [8, 71, 9, 4.8],
    [39, 69, 8.5, 4.4],
    [70, 70, 9.5, 4.6],
    [-66, 88, 8.5, 4.2],
    [-38, 89, 8, 4.2],
    [-8, 88, 9, 4.2],
    [24, 89, 8, 4.2],
    [55, 88, 9, 4.2],
    [84, 88, 6, 4.2],
  ],
  hbCrates = [
    [-9, 46, 1.1, 1.1, 1.7], [-6.7, 46.6, 0.9, 0.9, 1.3], [-8.2, 48.4, 1, 0.8, 1.2],
    [29, 48, 1.2, 1.2, 1.8], [31.6, 47.2, 1, 1, 1.4],
    [-43, 45, 1.2, 1, 1.7], [-40.6, 46, 0.9, 1.1, 1.3],
    [50, 51, 1.2, 1.2, 1.8], [52.6, 52, 1, 0.9, 1.3], [50.4, 53.6, 1.1, 0.9, 1.4],
    [-73, 50, 1.2, 1.2, 1.8], [-70.6, 49, 0.9, 1, 1.3], [84, 47, 1.2, 1.2, 1.8], [12, 53, 1.1, 1.1, 1.6],
  ]; // prettier-ignore

places.harbour = {
  name: 'The Harbour',
  half: 96,
  army: 20000,
  start: [0, 15],
  boxes: [...hbHouses.map((b) => [...b, 3.4]), ...hbCrates, ...hbBerths.map(() => [900, 900, ...hbShip, 3])],
  pillars: [
    ...hbBoats.flatMap(([x, z, a]) => [-0.95, 0.95].map((q) => [x + sin(a) * q, z + cos(a) * q, 1.05, 1.2])),
    [hbGate[0] - 4.6, hbGate[1], 0.75, 9],
    [hbGate[0] + 4.6, hbGate[1], 0.75, 9],
  ],
  doors: [],
  ranks: () => {
    const r = sleepers(
      (x, z) => (z > 40 ? (sin(x * 0.13) + cos(z * 0.21 + x * 0.05) > 0.1 ? 1 : 0) : 1),
      (x, z) =>
        abs(x) < 94 &&
        (z < 27 ? z > hbLow + 5 : z > 42) &&
        !hbPiers.some((p) => abs(x - p[0]) < p[2] + 0.6 && abs(z - p[1]) < p[3] + 0.6) &&
        !hbBerths.some((b) => abs(x - b[0]) < 3.4 && abs(z - b[1]) < 7.6),
      11,
    );
    hb.slots = r.filter((p) => p[1] < 30);
    r.forEach((p, k) => (p[4] = k));
    return r;
  },
  ground(part) {
    // walls() has just been read again: remember the dry state, then put the water back
    if (part) {
      const [p0, q0, p1, q1] = part;
      for (let q = q0; q < q1; q++)
        for (let p = p0; p < p1; p++) {
          const c = q * GW + p;
          hb.base[c] = solid[c];
          if (q < hb.row[p] && !hb.deck[c] && !solid[c]) solid[c] = 3;
        }
      return;
    }
    hb.base.set(solid.subarray(0, CC));
    for (let z = 0; z < GW; z++)
      for (let x = 0; x < GW; x++) {
        const X = x + 0.5 - HALF,
          Z = z + 0.5 - HALF;
        hb.deck[z * GW + x] = hbPiers.some((p) => abs(X - p[0]) <= p[2] && abs(Z - p[1]) <= p[3]) ? 1 : 0;
      }
    hb.row.fill(0);
    hbWater();
  },
  mesh: () => hbMesh(),
};
places.harbour.tall = (put) => {
  for (const [x, z, w, d] of hbHouses) {
    for (let k = 0; k < 5; k++) put(x, z, w + 0.9 - k, d + 0.9 - k, 3.3 + k * 0.46);
    put(x, z, w - d + 0.4, 0.5, 5.6);
  }
  put(hbGate[0], hbGate[1], 6.8, 0.8, 9, 0, 7.6);
  // moored ships: the hull, the cabin at the stern, two sails
  for (const [x, z] of places.harbour.boxes.slice(hbHouses.length + hbCrates.length)) {
    if (x > HALF) continue;
    put(x, z, 2.2, 6, 2);
    put(x, z - 4.3, 1.8, 1.9, 3.3);
    put(x + 0.2, z + 0.55, 2.1, 0.35, 7.4, 0.55);
    put(x + 0.1, z + 4.15, 1.4, 0.35, 4.5, 0.55);
  }
};
const hb = {
  t: 0,
  L: 1, // 0 low, 1 high tide
  z: hbHigh, // where the water ends now, without its small waves
  v: 0, // its speed in metres per second, positive when it rises
  row: new Int16Array(256), // for each metre of x: the first dry row
  deck: new Uint8Array(192 * 192),
  base: new Uint8Array(192 * 192),
  slots: [],
  free: [],
  ships: [],
  hold: 0,
  tides: 0,
};
const hbPERIOD = 64;
// the height of the sea at second T of its round
function hbLevel(T) {
  const s = (a, b) => {
    const q = clamp((T - a) / (b - a), 0, 1);
    return q * q * (3 - 2 * q);
  };
  const lap = (a, h) => h * max(0, sin(clamp((T - a) / 2, 0, 1) * PI));
  return 1 - s(0, 11) + lap(31, 0.07) + lap(33.4, 0.11) + lap(35.8, 0.16) + s(38, 50);
}
const hbShore = (x) => hb.z + 1.9 * sin(x * 0.07 + 0.6) + 1.1 * sin(x * 0.19 + clk * 0.31) + 0.45 * sin(x * 0.55 - clk * 0.9);
const hbOnDeck = (x, z) => hb.deck[clampCell(x, z)] === 1;
const hbWet = (x, z) => (iceOn() ? frost.wet(x, z) : z < hbShore(x) && !hbOnDeck(x, z)); // iceOn: its second face, places/face-harbour.js

const hbDEEP = -3.4; // so deep that no spear is seen
onArrive(() => {
  if (!inPlace('harbour')) return;
  Object.assign(hb, { t: 3.8, mark: undefined, hold: 0, tides: 0, free: [], state: '', told: 0, splash: 0 });
  hb.L = hbLevel(hb.t);
  hb.z = lerp(hbLow, hbHigh, hb.L);
  hb.ships = hbBerths.map((b, k) => ({ k, x: b[0], z: b[1], side: b[2], mode: 'away', t: 0, a: 0, d: 0, load: 0, seen: 0 }));
  for (const s of hb.ships) hbBox(s)[0] = 900;
  // two ships lie on the sand from the start
  for (const k of [0, 1]) hbMoor(hb.ships[k], 3);
  hbDoors();
  walls();
  hbIn.fill(0);
  const n = min(ARMY, ranks.length);
  for (let i = 0; i < n; i++) {
    if (ranks[i][1] >= 30) continue;
    if (hbWet(px[i], pz[i])) py[i] = st[i] ? -0.5 : hbDEEP;
  }
  hb.slots.forEach((s, k) => (hbIn[s[4]] = s[4] < n ? k + 1 : 0));
});
function hbDoors() {
  place.doors = [[-94, 78], [94, 78], [-52, 94], [8, 80], [40, 94], [-94, 48], [94, 48]]; // prettier-ignore
  for (const s of hb.ships) if (s.mode === 'moored') place.doors.push([s.x + s.side * 4.4, s.z]);
}
// ───── the sea
// writes the water into `solid`: soldiers look for a way round it
function hbWater() {
  if (iceOn()) return iceWater(true);
  for (let x = 1; x < GW - 1; x++) {
    const n = clamp(floor(hbShore(x + 0.5 - HALF) + HALF), 1, GW - 2),
      o = hb.row[x];
    if (n === o) continue;
    for (let r = min(n, o); r < max(n, o); r++) {
      const c = r * GW + x;
      if (hb.deck[c]) continue;
      if (hb.base[c] === 0) solid[c] = r < n ? 3 : 0;
    }
    hb.row[x] = n;
  }
}
function hbTide(dt) {
  if (hb.great) return hbWaveTide(dt); // places/harbour-moment.js
  // a ring round the great gate holds the sea back for a while
  if (hb.hold > 0 && hb.t % hbPERIOD > 30 && hb.t % hbPERIOD < 38) hb.hold -= dt;
  else hb.t += dt;
  const T = hb.t % hbPERIOD,
    z0 = hb.z;
  hb.L = hbLevel(T);
  hb.z = lerp(hbLow, hbHigh, hb.L);
  hb.v = (hb.z - z0) / dt;
  const now = T < 11 ? 'falls' : T < 31 ? 'low' : T < 38 ? 'calls' : T < 50 ? 'rises' : 'high';
  if (now !== hb.state) {
    hb.state = now;
    emit('tide', { state: now });
    if (now === 'calls') {
      // the first two times it also says what to do: only the piers and the sand above the water are dry (hbWet, hbHero)
      const t = sayT;
      if (hb.told < 2) say('The sea is coming back', 'the water hurts, get on a pier');
      if (sayT !== t) hb.told++; // while an order runs nothing is said, and that does not count
      snd.play('tide', { x: hero.x, v: 1 });
    }
    if (now === 'rises') hb.tides++;
    if (now === 'high') {
      hbFree();
      hbSail();
    }
    if (now === 'falls' && typeof findSquads === 'function') hb.count = 1;
    if (now === 'low' && hb.count && typeof findSquads === 'function') findSquads();
  }
  hbWater();
}
// which places in the sand are empty: those near the hero are filled first, block by block
function hbFree() {
  const taken = new Uint8Array(hb.slots.length + 1);
  for (let i = 0; i < nA; i++) if (!st[i] && hbIn[i]) taken[hbIn[i]] = 1;
  const blocks = [];
  hb.slots.forEach((p, k) => {
    if (taken[k + 1]) return;
    const b = floor((p[0] + HALF - 2) / 10.4) + floor((p[1] + HALF - 2) / 10.6) * 40;
    (blocks[b] ||= { far: abs(p[0] - hero.x) + abs(p[1] - 8) * 0.7 + R() * 14, l: [] }).l.push(k);
  });
  hb.free = blocks
    .filter((b) => b)
    .sort((a, b) => b.far - a.far) // the nearest last: pop() takes it
    .flatMap((b) => b.l.reverse());
  hb.fresh = min(2600, ARMY - nA);
}
// a soldier is planted in the sand again, deep under water where nobody sees it
function hbPlant(i) {
  const k = hb.free.pop();
  if (k === undefined) return false;
  const p = hb.slots[k];
  px[i] = p[0];
  pz[i] = p[1];
  py[i] = hbDEEP;
  vx[i] = vy[i] = vz[i] = 0;
  ux[i] = 0;
  uz[i] = 1;
  st[i] = 0;
  aw[i] = 0;
  fl[i] = 0;
  mood[i] = CHASE;
  hbWetT[i] = 0;
  hbIn[i] = k + 1;
  wake[i] = typeof findSquads === 'function' ? 1e9 : run + rr(22, 50);
  return true;
}
function hbSwim(dt) {
  const N = 3,
    d = dt * N,
    high = hb.L > 0.8,
    flow = hb.v > 0.5 ? 5.4 : hb.v < -0.5 ? -1.6 : 0.5,
    front = new Float32Array(GW);
  for (let x = 0; x < GW; x++) front[x] = hbShore(x + 0.5 - HALF);
  const top = hb.z + 4;
  for (let i = tick % N; i < nA; i += N) {
    const s = st[i];
    if (s === 2) continue;
    const z = pz[i],
      y = py[i];
    if (z > top) {
      if (y < 0) py[i] = min(0, y + 3 * d);
      continue;
    }
    const c = clampCell(px[i], z),
      deep = hb.deck[c] ? 0 : front[c % GW] - z;
    if (!s) {
      if (deep > 0.4) {
        if (y > hbDEEP) py[i] = max(hbDEEP, y - 3.4 * d);
      } else if (y < 0) py[i] = min(0, y + 2.6 * d);
      continue;
    }
    if (deep <= 0) {
      if (y < 0) py[i] = min(0, y + 4 * d);
      hbWetT[i] = 0;
      continue;
    }
    if (y > 0.3) continue; // still in the air
    if (deep > 0.8 && typeof fm !== 'undefined' && fm[i]) {
      fm[i] = 0; // no formation holds in the water
      mood[i] = CHASE;
    }
    py[i] = max(-0.95, -deep * 0.16) + (deep > 3 ? 0.12 * sin(clk * 3 + sd[i] * 40) : 0);
    pz[i] += flow * min(1, deep * 0.35) * d;
    if (deep > 3) {
      hbWetT[i] += d;
      if (hbWetT[i] > 3.2 + sd[i] * 2 && (high || deep > 12)) {
        if (!hb.free.length && high && !hb.full) {
          hbFree();
          hb.full = !hb.free.length;
        }
        if (hbPlant(i)) hb.took = (hb.took || 0) + 1;
      }
    }
  }
  // the sea brings new ones too
  if (high && hb.fresh > 0 && state === 'play')
    for (let k = 0; k < 12 && hb.fresh > 0; k++) {
      hb.fresh--;
      const i = add(0, 0, R() < 0.012 ? 1 : R() < 0.03 ? 2 : 0, false);
      if (i < 0 || !hbPlant(i)) {
        if (i >= 0) dead[i] = 1; // no room
        hb.fresh = 0;
      }
    }
  if (!high) hb.full = false;
}
function hbHero(dt) {
  const h = hero;
  // the line does not hold on water, except where the Wave lies out of breath: there the sea is still (giants/wave.js)
  if (!line.hang) {
    const p = line.pts;
    for (let k = p.length; k--;)
      if (hbWet(p[k][0], p[k][1] + 0.3) && !stillSea(p[k][0], p[k][1])) {
        if (k + 1 < p.length) p[k + 1][2] = 0;
        p.splice(k, 1);
      }
  }
  h.wade = 0;
  if (!h.alive || !hbWet(h.x, h.z)) return;
  const deep = hbShore(h.x) - h.z;
  h.wade = deep;
  if (h.dash > 0 || stillSea(h.x, h.z)) return; // under the resting Wave nothing pulls at him (giants/wave.js)
  const k = min(1, deep * 0.4);
  h.x -= h.vx * dt * 0.42 * k;
  h.z -= h.vz * dt * 0.42 * k;
  h.z += (hb.v > 0.5 ? 4.4 : hb.L > 0.5 ? 2.2 : -0.6) * k * dt;
  if (deep > 5) hitHero(4.5 * dt, 'sea');
  if (tick % 6 === 0) puff(h.x + rr(-0.5, 0.5), 0.3, h.z + 0.4, 0, 1.4, 0, 0.7, 0.6, 1, 1, 1, 0.3);
}
// what floats: jade drifts ashore with the rising water, broken clay goes under
function hbDrift(dt) {
  if (hb.v > 0.5 || hb.L > 0.9) for (const g of gems) if (!g.g && hbWet(g.x, g.z + 0.6)) g.z += (hb.v > 0.5 ? hb.v * 0.96 : 0.4) * dt;
  if (tick % 45 || hb.L < 0.05 || !iBust.d) return;
  for (const [f, life] of [
    [iBust, 24],
    [iChip, 17],
  ]) {
    let n = 0;
    const d = f.d;
    for (let o = 0; o < d.length; o += 8) {
      const age = clk - d[o + 3];
      if (age < 1.2 || age > life - 3) continue;
      const way = min(age, (d[o + 5] + sqrt(max(0, d[o + 5] ** 2 + 44 * d[o + 1]))) / 22) + 0.15;
      if (!hbWet(d[o] + d[o + 4] * way, d[o + 2] + d[o + 6] * way + 0.5)) continue;
      d[o + 3] = clk - life + 2.2; // the last seconds of its life: it sinks
      n++;
    }
    if (n) {
      gl.bindBuffer(gl.ARRAY_BUFFER, f.b);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, d);
    }
  }
}
// ───── ships
const hbBox = (s) => place.boxes[hbHouses.length + hbCrates.length + s.k];
function hbMoor(s, load) {
  s.mode = 'moored';
  s.t = 0;
  s.d = 0;
  s.load = load;
  s.next = 2 + s.k * 0.7;
  const b = hbBox(s);
  b[0] = s.x;
  b[1] = s.z;
  // nobody stays inside the hull
  near(s.x, s.z, 8, (i) => {
    if (st[i] && abs(px[i] - s.x) < 2.6 && abs(pz[i] - s.z) < 7) px[i] = s.x + s.side * 3;
  });
}
function hbSail() {
  const n = min(hb.black ? 7 : 4, 1 + hb.tides + (hb.black ? 3 : 0)); // the black ship is out (places/harbour-order.js): it calls the others
  let k = 0;
  const l = hb.ships.filter((s) => s.mode === 'away').sort((a, b) => abs(a.x - hero.x) - abs(b.x - hero.x));
  for (const s of l) if (k++ < n) Object.assign(s, { mode: 'sails', t: 0, d: 1 });
  for (const s of hb.ships) if (s.mode === 'moored') s.load = max(s.load, 2);
}
function hbShips(dt) {
  for (const s of hb.ships) {
    s.t += dt;
    if (s.mode === 'sails') {
      s.d = max(0, 1 - s.t / 8.5);
      if (s.t >= 8.5) {
        hbMoor(s, 4 + min(3, hb.tides) + (hb.black ? 2 : 0));
        walls(s.x, s.z, 11);
        hbDoors();
        snd.boom(2, s.x);
        hbSpray(s);
      }
    } else if (s.mode === 'moored') {
      if (s.leave && hb.L > 0.75) {
        Object.assign(s, { mode: 'leaves', t: 0, leave: false });
        hbBox(s)[0] = 900;
        hbDoors();
        walls(s.x, s.z, 11);
        hbSpray(s);
      } else if (s.load > 0 && !s.black && state === 'play' && (s.next -= dt) <= 0) {
        s.next = 5.5;
        s.load--;
        // soldiers jump down to the pier
        const n = min(18 + hb.tides * 4, ARMY + 300 - nA);
        for (let k = 0; k < n; k++) {
          const i = add(s.x + s.side * 2.7, s.z + rr(-5, 5), R() < 0.06 ? 2 : 0, true);
          if (i < 0) break;
          py[i] = 2.4;
          vy[i] = rr(2, 5);
          vx[i] = s.side * rr(3, 7);
        }
      }
    } else if (s.mode === 'leaves') {
      s.d = min(1, s.t / 9);
      if (s.d === 1) Object.assign(s, { mode: 'away', t: 0, black: false });
    } else if (s.mode === 'sinks' && s.t > 3.4) {
      s.mode = 'away';
      s.t = 0;
      s.black = false;
    }
  }
}
function hbSink(s) {
  if (s.leave) hb.black = s.leave = false; // it had not left yet
  s.mode = 'sinks';
  s.t = 0;
  hbBox(s)[0] = 900;
  hbDoors();
  setT('hull', 0.05, () => walls(s.x, s.z, 11));
  for (let k = 0; k < 7; k++) fuse(k * 0.11, s.x + rr(-1, 1), s.z + (k - 3) * 2, 3.4 * blast(), 26 * power(), 10, COL[k % 2], 2);
  for (let k = 0; k < 26; k++) gems.push({ x: s.x, z: s.z, y: 1, v: max(1, need * 0.045), s: 1, g: 0, vx: rr(-9, 9), vz: rr(-9, 9), t: 0 });
  hero.hp = min(hero.max, hero.hp + 10);
  emit('rung', { id: 'ship', left: hb.ships.filter((s) => s.mode === 'moored').length });
  if (state === 'play') say('The ship sinks');
}
const hbSpray = (s) => {
  for (let k = 0; k < 14; k++) puff(s.x + rr(-3, 3), 0.4, s.z + rr(-7, 7), rr(-1, 1), 1.5, rr(-1, 1), rr(0.8, 1.6), 0.9, 1, 1, 1, 0.3);
};
on('ringblast', (b) => {
  if (!inPlace('harbour')) return;
  for (const s of hb.ships) if (s.mode === 'moored' && inRing(b.poly, s.x, s.z)) hbSink(s);
  if (!b.soft && hb.hold <= 0 && inRing(b.poly, hbGate[0], hbGate[1])) {
    hb.hold = 14;
    emit('rung', { id: 'gate' });
    snd.gong(0.7);
    if (state === 'play') say('The gate stops the sea', 'for a short time');
  }
});
// nets slow the soldiers down like gunpowder does (weapons/ring.js clears `fence` in the same steps)
on(
  'step',
  () => {
    if (!inPlace('harbour') || tick % 4) return;
    for (const [x, z, r] of hbNets)
      if (!hbWet(x, z))
        for (let q = floor(-r); q <= r; q++) for (let p = floor(-r); p <= r; p++) if (p * p + q * q < r * r) fence[clampCell(x + p, z + q)] = 1;
  },
  5,
);
places.harbour.flooded = (x, z, r = 4.6) => hbWet(x, z - r); // no block of the host stands or forms where the sea is (soldiers/host.js)
places.harbour.step = (dt) => {
  if (iceOn()) return iceStep(dt);
  if (winT < 0) hbTide(dt);
  hbSwim(dt);
  hbHero(dt);
  hbDrift(dt);
  // two showers in the night; between them the moon
  const wet = (a, b) => clamp((run - a) / 6, 0, 1) * clamp((b - run) / 8, 0, 1);
  weather.rain = max(wet(112, 178), wet(256, 306));
  hbShips(dt);
};
// the test player walks up the beach, or onto a pier, before the sea is there
places.harbour.steer = () => {
  if (iceOn()) return null;
  const h = hero,
    edge = hbShore(h.x) + (hb.state === 'calls' || hb.v > 0.3 ? 9 : 1.5);
  if (h.z > edge || hbOnDeck(h.x, h.z) || h.z > 34) return null;
  // the nearest pier that is closer than the dry sand
  let to = null;
  for (const p of hbPiers) {
    const d = abs(h.x - p[0]);
    if (abs(h.z - p[1]) < p[3] && d < 14 && (to === null || d < abs(to))) to = p[0] - h.x;
  }
  return to !== null && hb.v > 0.3 ? [Math.sign(to), 0.25] : [0, 1];
};
