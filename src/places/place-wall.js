// ───────── The Wall in the Snow (night 4)
// The snow covers the gunpowder: the line fades from its old end, much faster in a gust of wind, which is announced by drawn strokes.
// Fire melts the snow down to dark ground, and there the line holds. Watchtowers shoot at marked ground until somebody draws a ring round
// them; then they burn and keep the ground round them bare. A great ring near a hill shakes its snow loose: an avalanche.
const wlPath = curveOf(
    [
      [-110, 36],
      [-80, 24],
      [-57, 3],
      [-34, -9],
      [-12, -5],
      [8, -4],
      [28, -12],
      [48, -7],
      [64, 10],
      [82, 15],
      [110, 2],
    ],
    1.5,
  ),
  wlGates = [-61, -17.5, 20, 58], // where one gets through the wall
  wlGateHalf = 6,
  // [x, z, radius, height]; the wall climbs over the first four
  wlHills = [
    [-38, -8, 10, 5],
    [40, -10, 10.5, 5.5],
    [-86, 26, 11, 5],
    [84, 14, 10, 4.6],
    [-13, -36, 9.5, 4.4],
    [31, -45, 13, 6],
    [-52, -50, 14, 6.4],
    [68, -38, 10, 4.6],
    [-66, 40, 10, 4.8],
    [-26, 38, 9.5, 4.4],
    [13, 51, 12.5, 6],
    [47, 36, 9, 4.2],
    [76, 60, 13, 6.2],
    [-50, 74, 13, 6],
    [2, -76, 14, 6.4],
    [-85, -80, 12, 5.6],
    [82, -80, 13, 6],
    [26, 84, 11, 5],
    [-84, -8, 9, 4],
  ],
  // the watchtowers
  wlTowers = [
    [15, -20],
    [-27, 14],
    [35, 16],
    [-34, -29],
    [-3, 34],
    [52, -26],
    [-72, -26],
    [-57, 24],
    [66, 32],
    [-12, -58],
    [40, 62],
    [-20, 62],
  ],
  // where snow lies loose: [hill, direction, how far it comes down]
  wlSlabs = [
    [4, 0.35, 30],
    [5, -0.5, 34],
    [6, 0.75, 36],
    [9, 1.35, 32],
    [10, PI - 0.55, 36],
    [11, PI + 0.5, 32],
    [7, -1.1, 30],
    [13, 2.2, 34],
    [12, PI + 0.95, 36],
    [8, 2.5, 30],
  ];
// two people once walked here (places/wall-look.js draws their tracks)
const wlWalk = (z) => 14 + 6.5 * cos((z + 8) * 0.075);
// how high the snow lies here (nobody walks on the hills)
const wlHeight = (x, z) => {
  let y = 0;
  for (const h of wlHills) {
    const d = hypot(x - h[0], z - h[1]) / h[2];
    if (d < 1) y = max(y, h[3] * (1 - d * d) ** 1.4);
  }
  return y;
};
// a frozen stream from the northern mountains through the second gate to the south: where it is at z, every 12 m from z = -102 (the shader reads the same numbers)
const wlICE = new Float32Array([-21, -23, -24, -29, -30, -29, -25, -18, -16, -13, -12, -12, -9, -7, -9, -11, -14, -16, -16, -16]);
const wlIce = (z) => {
  const t = clamp((z + 102) / 12, 0, 17.99),
    i = floor(t),
    q = t - i;
  return lerp(wlICE[i], wlICE[i + 1], q * q * (3 - 2 * q));
};
// Pieces of older walls climb over the hills in the field: [hill, direction of the wall, 0 a tower with two roofs on top, 1 a tower for a fire].
// They run across the way the loose snow takes (wlSlabs), and end broken off on its slope
const wlSpurs = [
  [4, 0.35, 0], [5, -0.5, 1], [6, 0.75, 0], [7, -1.1, 1], [8, 2.5, 0], [9, 1.35, 1], [10, PI - 0.55, 0], [11, PI + 0.5, 1],
  [12, PI + 0.95, 0], [13, 2.2, 1], [14, 0.3, 0], [15, 0.9, 1], [16, -0.7, 0], [17, 0.2, 1], [18, 1.2, 1],
].map(([h, a, roof]) => {
  const [x, z, r] = wlHills[h],
    l = [];
  // they end inside the hill's own pillar (0.8 r): no corner in which one could be caught
  for (let k = -7; k <= 7; k++) l.push([x + (cos(a) * k * r * 0.8) / 7, z - (sin(a) * k * r * 0.8) / 7, cos(a), -sin(a)]);
  return { x, z, r, y: wlHills[h][3], a, roof, l };
}); // prettier-ignore
const wlPlums = [[-7, 17], [11, 14.5], [-22, 25.5], [27, 30.5], [-36, 53], [51, 21], [-49, 8], [24.5, -31], [-42, -34], [-17, -71], [57, -56], [-66, -66], [31, 68], [-3, 79], [69, 44]], // prettier-ignore
  wlLamps = [[7, 3.5], [-6.5, 27], [23, 5], [-9.5, 3], [28, 45], [-23.5, -20], [12, -30], [-25, -47], [-20.5, 49], [50, 5], [-54, 2], [44, 49], [-40, 62], [13, -62], [62, -20]]; // prettier-ignore
const wlThrough = (x) => wlGates.some((g) => abs(x - g) < wlGateHalf);

places.wall = {
  name: 'The Wall in the Snow',
  half: 96,
  army: 20000,
  start: [0, 8],
  boxes: [],
  pillars: [
    ...wlPath.filter((p) => abs(p[0]) < 97 && !wlThrough(p[0])).map((p) => [p[0], p[1], 2.6, 5.2]),
    [1, wlPath.reduce((a, b) => (abs(a[0] - 1) < abs(b[0] - 1) ? a : b))[1], 3.9, 9],
    ...wlHills.map((h) => [h[0], h[1], h[2] * 0.8, h[3]]),
    ...wlTowers.map((t) => [t[0], t[1], 1.7, 6]),
    ...wlPlums.map((p) => [p[0], p[1], 0.55, 3]),
    ...wlLamps.map((p) => [p[0], p[1], 0.5, 2]),
  ],
  doors: [
    [-92, -40], [-92, 8], [-92, 60], [92, -56], [92, -10], [92, 40],
    [-60, -92], [-25, -92], [40, -92], [-20, 92], [58, 92], [-80, 92],
  ], // prettier-ignore
  // wide empty snow; the blocks stand along the wall and in the valleys
  ranks: () =>
    sleepers(
      (x, z) => {
        const w = wlPath.reduce((b, p) => min(b, hypot(p[0] - x, p[1] - z)), 1e9),
          n = sin(x * 0.083 + 1.3) * cos(z * 0.071 - 0.4) + sin((x + z) * 0.049);
        return hypot(x, z - 8) < 17 ? 0 : w < 15 ? (w > 6 && n > -0.9 ? 1 : 0) : n > 0.12 ? 1 : 0;
      },
      (x, z) => (z > -11 || abs(x - wlWalk(z)) > 1.7) && abs(x - wlIce(z)) > 3.4,
    ), // nobody stands on the two tracks or on the ice
  mesh: () => wlMesh(),
};
// the wall with its towers, the old walls on the hills and the watchtowers, as places/wall-look.js builds them
places.wall.tall = (put) => {
  wlPath.forEach((p, k) => {
    if (abs(p[0]) > HALF || wlThrough(p[0])) return;
    const a = atan2(p[2], p[3]),
      y = max(0, wlHeight(p[0], p[1]) - 0.35);
    put(p[0], p[1], 2.4, 0.9, y + 5.7, a);
    // a gate tower at each end of a run
    const end = [k - 1, k + 1].some((q) => wlPath[q] && wlThrough(wlPath[q][0]));
    if (end) (put(p[0], p[1], 3.5, 3.2, y + 9, a), put(p[0], p[1], 2.3, 2, y + 11, a));
  });
  for (const [x, z, y, a] of wlGreats) put(x, z, 3.3, 3.3, y + 10.3, a);
  for (const [x, z] of wlTowers) put(x, z, 1.7, 1.7, 5.9);
  for (const s of wlSpurs) {
    for (const p of s.l) put(p[0], p[1], 1.3, s.r * 0.07, wlHeight(p[0], p[1]) + 2.6, atan2(p[2], p[3]));
    put(s.x, s.z, 2, 2, s.y + (s.roof ? 5.4 : 5), s.a + PI / 2);
  }
};

const wl = {
  map: groundMap(9), // snow left on the ground, footprints, their direction (2)
  wind: 0, // 0 calm to 1 gust
  windT: 0,
  windA: 0, // where it blows to
  told: 0,
  gust: 0,
  towers: [],
  slabs: [],
  slides: [],
  volleyT: 0,
};
onArrive(() => {
  if (!inPlace('wall')) return;
  const d = wl.map;
  d.size();
  for (let c = 0; c < CC * 4; c += 4) {
    d.d[c] = 255;
    d.d[c + 2] = d.d[c + 3] = 128;
  }
  Object.assign(wl, {
    wind: 0,
    windT: 0,
    windA: R() < 0.5 ? 0.2 : PI - 0.2,
    gust: 0,
    blowing: 0,
    slides: [],
    volleyT: 0,
    marks: 0,
    dirty: 1,
    fade: 0,
  });
  wl.towers = wlTowers.map(([x, z], k) => ({ x, z, k, on: true, cd: rr(2, 5), rest: 0, seen: 0, burn: 0 }));
  wl.slabs = wlSlabs.map(([h, a, len], k) => {
    const H = wlHills[h];
    return {
      k,
      a,
      len,
      w: H[2] * 0.62,
      x: H[0] + sin(a) * H[2] * 0.55,
      z: H[1] + cos(a) * H[2] * 0.55,
      hx: H[0],
      hz: H[1],
      r: H[2],
      y: H[3],
      full: 1,
      shake: 0,
    };
  });
});
// takes snow away round a point (v 0 to 255, softer towards the edge)
function wlMelt(x, z, r, v) {
  const d = wl.map.d;
  for (let q = max(0, floor(z - r + HALF)); q <= min(GW - 1, z + r + HALF); q++)
    for (let p = max(0, floor(x - r + HALF)); p <= min(GW - 1, x + r + HALF); p++) {
      const k = 1 - hypot(p + 0.5 - HALF - x, q + 0.5 - HALF - z) / r;
      if (k <= 0) continue;
      const o = (q * GW + p) * 4;
      d[o] = max(0, d[o] - v * min(1, k * 2.2));
      d[o + 1] = max(0, d[o + 1] - v);
    }
}
const wlSnowAt = (x, z) => wl.map.d[clampCell(x, z) * 4];
// ───── the snow falls, the line fades
function wlLine(dt) {
  const p = line.pts;
  if (line.hang || p.length < 3) return;
  const bare = wlSnowAt(p[0][0], p[0][1]) < 120;
  wl.fade += dt * (bare ? 0.3 + wl.wind * 1.2 : 1.5 + wl.wind * 10);
  while (p.length > 2 && wl.fade > 0) {
    const l = min(2, max(0.05, p[1][3] - p[0][3]));
    if (l > wl.fade) break;
    wl.fade -= l;
    p.shift();
  }
  p[0][2] = 0;
  if (p.length <= 2) wl.fade = 0;
}
function wlWind(dt) {
  if (wl.fall) dt = 0; // the mountain has the word
  wl.windT += dt;
  // 24 s calm, 2.4 s of strokes that announce it, 4.5 s gust
  const T = wl.windT % 34,
    n = floor(wl.windT / 34);
  if (T > 24 && wl.gust <= n) {
    wl.gust = n + 1;
    wl.windA = (R() < 0.5 ? 0 : PI) + rr(-0.35, 0.35);
    if (state === 'play') {
      if (n < 2 && !orders.now) say('The wind is rising', 'snow covers your line faster'); // one thing at a time: the order stands at the same place
      snd.play('wind', { x: hero.x, v: 0.8 });
    }
  }
  wl.sign = clamp((T - 24) / 1.2, 0, 1) * clamp((33 - T) / 2, 0, 1); // the drawn strokes
  wl.wind = clamp((T - 26.4) / 0.8, 0, 1) * clamp((31.4 - T) / 1.2, 0, 1);
  Object.assign(weather, { snow: 1, sign: wl.sign, wind: wl.wind, a: wl.windA });
}
// Snow grows again and footprints are made, a slice of the place and of the army in each step
function wlGround(dt) {
  const d = wl.map.d,
    n = 64,
    grow = wl.wind > 0.3 ? 9 : 4,
    old = tick % (n * 5) < n,
    thaws = dawnOn(); // at sunrise it melts (places/face-wall.js)
  for (let c = (tick % n) * 4; c < CC * 4; c += n * 4) {
    if (thaws) d[c] += clamp(thaw.goal(c >> 2) - d[c], -20, 5);
    else if (d[c] < 255) d[c] = min(255, d[c] + grow);
    if (old && d[c + 1]) d[c + 1]--;
  }
  for (let i = tick % 12; i < nA; i += 12) {
    if (st[i] !== 1 || py[i] > 0.1) continue;
    const a = vx[i],
      b = vz[i],
      v = a * a + b * b;
    if (v < 0.5) continue;
    if (v > 22 && R() < 0.22) snowSpray(px[i], pz[i], a, b); // who runs throws it up
    const o = clampCell(px[i], pz[i]) * 4,
      k = 1 / sqrt(v);
    d[o + 1] = min(255, d[o + 1] + 26);
    d[o + 2] += (128 + a * k * 126 - d[o + 2]) * 0.4;
    d[o + 3] += (128 + b * k * 126 - d[o + 3]) * 0.4;
  }
}
function snowSpray(x, z, a, b, k = 1) {
  if (!nearView(x, z, cam.D, cam.D * 0.8) || wlSnowAt(x, z) < 90) return;
  puff(x, 0.25, z, a * 0.25 + rr(-0.8, 0.8), rr(0.8, 2), b * 0.25 + rr(-0.8, 0.8), rr(0.6, 1.2) * k, rr(0.4, 0.8), 0.95, 0.96, 1, 0.5);
}
// ───── the watchtowers
// at most two marks of all towers together, and none where he would have no place left to run to (wayOut: night/omens.js)
function wlShoot(t, x, z, wait, tries = 0) {
  if (!tries) wl.marks++;
  x = clamp(x, 2 - HALF, HALF - 2);
  z = clamp(z, 2 - HALF, HALF - 2);
  setT('arrows', wait, () => {
    const T = 1.35,
      r = 2.7;
    if (!t.on || tries > 3) return void wl.marks--;
    if (typeof wayOut === 'function' && !wayOut({ x, z, r, dur: T }))
      return wlShoot(t, hero.x + hero.vx * 0.4, hero.z + hero.vz * 0.4, 0.6, tries + 1);
    t.fire = 1;
    snd.whistle(t.x);
    // the arrows are in the air: drawn by wlArrows
    wl.arrows.push({ x: t.x, z: t.z, X: x, Z: z, r, t: 0, T });
    warnRing(x, z, r, T, () => {
      wl.marks = max(0, wl.marks - 1);
      snd.boom(1.4, x);
      if (hypot(hero.x - x, hero.z - z) < r - INSIDE) placeBlow(hero.x - x + 0.01, hero.z - z, 2, 'tower', 20);
      const hit = [];
      near(x, z, r, (i) => st[i] !== 2 && hit.length < 40 && hit.push(i));
      for (const i of hit) hurt(i, 14 * hpMul(), rr(-1, 1), rr(-1, 1), 1);
    });
  });
}
const wlQUIET = 60; // seconds before the first tower shoots
function wlTower(dt) {
  const h = hero,
    far = wl.lit ? 36 : 25; // all beacons burn (places/wall-order.js): they see further and shoot sooner
  wl.volleyT -= dt;
  for (const t of wl.towers) {
    t.fire = max(0, (t.fire || 0) - dt * 1.5);
    if (!t.on) {
      t.rest -= dt;
      t.burn = max(0, t.burn - dt / 90);
      if (tick % 20 === t.k) wlMelt(t.x, t.z, 9, 30);
      if (t.rest <= 0) {
        t.on = true;
        t.cd = 4;
      }
      continue;
    }
    const d = hypot(h.x - t.x, h.z - t.z);
    t.seen = clamp(t.seen + (d < far ? dt : -dt), 0, 3);
    if (d > far || t.seen < 1.2 || state !== 'play') continue;
    if ((t.cd -= dt) > 0 || wl.volleyT > 0 || run < wlQUIET || wl.marks > 1) continue;
    t.cd = rr(4.6, 6) * lerp(1, 0.7, min(1, run / 300));
    wl.volleyT = wl.lit ? 1 : 1.5;
    const lead = rr(0.2, 0.9),
      n = min(run < 110 ? 1 : 2, 2 - wl.marks);
    for (let k = 0; k < n; k++) wlShoot(t, h.x + h.vx * (lead + k * 0.42), h.z + h.vz * (lead + k * 0.42), k * 0.28);
  }
}
// ───── the loose snow
function wlSlide(s) {
  s.full = 0;
  s.shake = 1.25;
  const x = s.hx + sin(s.a) * s.r * 0.8,
    z = s.hz + cos(s.a) * s.r * 0.8;
  snd.play('avalanche', { x, v: 1 });
  warnLane(x, z, s.a, s.len, s.w, 1.25, () => {
    wl.slides.push({ x, z, a: s.a, len: s.len, w: s.w, s: 0, kills: 0, hit: false, id: s.k });
    snd.boom(7, x);
  });
}
function wlSnowslides(dt) {
  for (const s of wl.slabs) {
    // first the snow at the crest smokes, then it goes
    if (s.shake > 0 && abs(s.x - cam.x) < cam.D * 1.6 && abs(s.z - cam.z) < cam.D * 1.4)
      for (let k = 0; k < 3; k++) {
        const q = rr(-0.8, 0.8) * s.w,
          e = rr(0.15, 0.8) * s.r,
          x = s.hx + sin(s.a) * e + cos(s.a) * q,
          z = s.hz + cos(s.a) * e - sin(s.a) * q;
        puff(
          x,
          wlHeight(x, z) + 0.5,
          z,
          sin(s.a) * 3 + rr(-1, 1),
          rr(0.6, 2.2),
          cos(s.a) * 3 + rr(-1, 1),
          rr(0.8, 1.9),
          rr(0.5, 1),
          0.94,
          0.96,
          1,
          0.5,
        );
      }
    s.shake = max(0, s.shake - dt);
    if (s.shake <= 0 && s.full < 1 && !dawnOn()) s.full = min(1, s.full + dt / 70);
  }
  for (let k = wl.slides.length; k--;) {
    const a = wl.slides[k],
      v = lerp(19, 7, a.s / a.len),
      sx = sin(a.a),
      cx = cos(a.a),
      k0 = kills;
    a.s += v * dt;
    // its front is as wide as the lane and 3 m deep
    for (let q = -a.w + 1.5; q <= a.w - 1.4; q += 2.6) {
      const x = a.x + sx * a.s + cx * q,
        z = a.z + cx * a.s - sx * q;
      near(x, z, 1.9, (i) => {
        if (st[i] !== 2) hurt(i, 14 * hpMul() * 5, sx * 12, cx * 12, 7);
        else hurt(i, 14, sx * 3, cx * 3, 0);
      });
      wlLay(x, z);
      if (tick % 2 === 0)
        puff(x + rr(-1, 1), 1.2, z + rr(-1, 1), sx * v * 0.5, rr(1, 3), cx * v * 0.5, rr(1.4, 2.6), rr(0.7, 1.3), 0.94, 0.96, 1, 0.42);
    }
    const dx = hero.x - a.x,
      dz = hero.z - a.z,
      f = dx * sx + dz * cx,
      e = abs(dx * cx - dz * sx);
    // on its lane, from its front on: beyond the end of the red and behind it one is safe
    if (e < a.w - INSIDE && f - a.s < 2.2 && f - a.s > -0.8 && f < a.len - INSIDE) {
      if (!a.hit) a.hit = placeBlow(sx, cx, 6, 'avalanche', 30) ? 'thrown' : 'through';
      if (a.hit === 'thrown') {
        hero.x += sx * v * dt * 0.8;
        hero.z += cx * v * dt * 0.8;
      }
    }
    a.kills += kills - k0;
    if (a.s > a.len) {
      wl.slides.splice(k, 1);
      emit('avalanche', a);
      if (a.kills > 40 && state === 'play') {
        // the first time he is told that it was he
        say(fmt(a.kills) + ' under the snow', save.get('seen.slide', 0) ? undefined : 'your ring shook it off the hill');
        save.set('seen.slide', 1);
      }
    }
  }
}
// fresh deep snow: no footprints, no line
function wlLay(x, z) {
  const d = wl.map.d;
  for (let q = -1; q < 2; q++)
    for (let p = -1; p < 2; p++) {
      const o = clampCell(x + p, z + q) * 4;
      d[o] = dawnOn() ? 20 : 255;
      d[o + 1] = 0;
    }
  cutLine(x, z, 1.8);
}
on('ringblast', (b) => {
  if (!inPlace('wall')) return;
  // the ring melts the snow in its own shape
  const m = b.poly.mask;
  if (m)
    for (let z = floor(m.z0); z <= m.z1; z++)
      for (let x = floor(m.x0); x <= m.x1; x++) if (inRing(b.poly, x + 0.5, z + 0.5)) wlMelt(x + 0.5, z + 0.5, 1.6, 200);
  for (const t of wl.towers)
    if (t.on && inRing(b.poly, t.x, t.z)) {
      t.on = false;
      t.rest = 100;
      t.burn = 1;
      wlMelt(t.x, t.z, 10, 255);
      explode(t.x, t.z, 5.5, 40 * power(), 12, COL[1], 3);
      for (let k = 0; k < 14; k++) gems.push({ x: t.x, z: t.z, y: 1, v: max(1, need * 0.05), s: 1, g: 0, vx: rr(-8, 8), vz: rr(-8, 8), t: 0 });
      hero.hp = min(hero.max, hero.hp + 12);
      emit('rung', { id: 'tower', left: wl.towers.filter((t) => t.on).length });
      if (state === 'play') say('The tower burns', 'no snow near its fire');
    }
  if (!b.soft && b.area > 55) for (const s of wl.slabs) if (s.full >= 1 && hypot(s.x - b.cx, s.z - b.cz) < 15 + b.r + s.r * 0.5) wlSlide(s);
});
// every explosion takes some snow with it
on('blast', (b) => inPlace('wall') && wlMelt(b.x, b.z, b.r * 1.1, 110));
places.wall.step = (dt) => {
  if (dawnOn()) Object.assign(weather, { snow: max(0, 0.6 - run / 70), sign: 0, wind: 0 });
  else wlWind(dt);
  if (state === 'play' || state === 'title') wlLine(dt);
  wlGround(dt);
  if (winT < 0) wlTower(dt);
  wlSnowslides(dt);
  for (let k = wl.arrows.length; k--;) if ((wl.arrows[k].t += dt) > wl.arrows[k].T) wl.arrows.splice(k, 1);
};
wl.arrows = [];
