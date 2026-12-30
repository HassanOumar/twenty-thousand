// ───────── The Hall of Pearls (night 6)
// The hall is dark. One sees only what the own fire lights, until the lamps are lit, row by row, in three steps; the last one shows everybody.
// Pearls fall from the ceiling in announced places, burst and leave light. Light draws the soldiers: they come, stand round it and look.
// So a pearl is a danger first and then the best place for a ring. A ring round a lamp spills its burning oil.
const plPillars = [-1, 1].flatMap((s) => [-72, -40, -8, 24, 56, 88, 116].map((z) => [s * 15.4, z])),
  plLamps = [],
  plWay = 4.6; // half the width of the Emperor's way
for (let k = 0; k < 12; k++)
  for (let j = 0; j < 12; j++) {
    const x = -126 + 10.4 * (2 * k + 1) - 0.72,
      z = -126 + 10.6 * (2 * j + 1) - 0.72;
    if (abs(x) > 14 || z > -110) plLamps.push([x, z]);
  }
for (const x of [-14, -9.5, 9.5, 14]) plLamps.push([x, -102]); // two rows before the throne; the middle stays free
// what stands in the way: pillars and lamps that nobody has knocked over
function plStanding(cols = plPillars, lamps = plLamps) {
  return [...cols.map((p) => [p[0], p[1], 1.75, 7]), ...lamps.map((p) => [p[0], p[1], 0.5, 2.4])];
}
// the rivers on the floor, as land() and river() in places/palace-look.js paint them: how far away the middle of one is (m), 9 if not near
function plRiver(x, z) {
  const r = (x, z) => sin(z * 0.052 + 1.25 * sin(x * 0.041 + 0.7) + 0.42 * sin(x * 0.137 + 1) + 0.16 * sin(x * 0.33 + z * 0.11)),
    n = r(x, z);
  if (abs(n) > 0.2) return 9;
  const u = x * 0.03 + 0.85 * sin(z * 0.0465 + 1.3),
    v = z * 0.03 + 0.85 * sin(x * 0.0525 + 0.4),
    land =
      sin(u * 1.25 + 0.9) +
      sin(v * 1.4 + 0.5 * sin(u * 0.8) + 2.2) * 0.9 +
      0.22 * sin(x * 0.31 + 2 * sin(z * 0.23)) +
      0.16 * sin(z * 0.57 + 1.7 * sin(x * 0.41)) +
      0.35;
  return land < 0 ? 9 : abs(n) / max(10 * hypot(r(x + 0.1, z) - n, r(x, z + 0.1) - n), 1e-4);
}
places.palace = {
  name: 'The Hall of Pearls',
  half: 128,
  army: 100000,
  start: [0, 32],
  open: 0, // 0 to 1: the ceiling opens from the middle and shows the night sky
  boxes: [
    [0, -116, 11, 6, 0.9],
    [0, -119, 5, 2.6, 2.4],
  ],
  pillars: plStanding(),
  doors: [[0, 125], [-124, 32], [124, 32], [-60, 125], [60, 125], [-124, -60], [124, -60], [-60, -125], [60, -125]], // prettier-ignore
  ranks: () =>
    sleepers(
      () => 1,
      (x, z) => abs(x) > plWay && abs(z - 32) > 3.4 && !(abs(x) < 20 && z < -96) && plRiver(x, z) > 1.15, // free ground before the throne
      13,
    ),
  mesh: () => plMesh(),
};
places.palace.tall = (put) => {
  put(0, -119, 4.5, 2.6, 5);
  for (const p of places.palace.pillars) if (p[2] === 1.75) put(p[0], p[1], 1.7, 1.7, 7.4);
};
const pl = { cols: [], fell: 0, lit: 0, stage: 0, lamps: [], pearls: [], pools: [], next: 9, show: 0, queue: [], known: 0, T: -1, all: 0 };
onArrive((title) => {
  if (!inPlace('palace')) return;
  pl.lamps = plLamps.map(([x, z], k) => ({ x, z, k, on: false, v: 0, out: 0, down: 0, a: 0 }));
  pl.cols = plPillars.map(([x, z]) => ({ x, z, down: 0, a: 0 }));
  pl.fell = 0;
  if (places.palace.pillars.some((p) => p[0] > 899)) {
    places.palace.pillars = [...plStanding(), ...places.palace.pillars.slice(plPillars.length + plLamps.length)]; // behind them: drum towers (places/orders-carts.js)
    walls();
  }
  Object.assign(pl, { lit: 0, stage: 0, pearls: [], pools: [], next: 9, show: 0, queue: [], known: 0 });
  places.palace.open = 0;
  if (title) for (const l of pl.lamps) l.on = true;
});
// ───── the lamps
// step 1 and 2: those round the hero, one after the other; step 3, the whole hall, is in places/palace-show.js
function plReveal() {
  if (state !== 'play' || pl.stage > 2 || pl.queue.length || pl.T >= 0) return;
  if (pl.stage === 2) return plGreat();
  const n = ++pl.stage,
    h = hero;
  const dark = pl.lamps.filter((l) => !l.on && !l.down && l.out <= 0 && hypot(l.x - h.x, l.z - h.z) < [0, 34, 62][n]);
  dark.sort((a, b) => hypot(a.x - h.x, a.z - h.z) - hypot(b.x - h.x, b.z - h.z));
  const by = n * 2;
  for (let k = 0; k < dark.length; k += by) pl.queue.push(dark.slice(k, k + by));
  pl.show = n === 1 ? 0 : 0.01;
  pl.wait = 0;
  emit('lamps', { stage: n });
}
on('scene', (what) => {
  if (inPlace('palace') && what === 'breath' && pl.stage === 1) plReveal();
});
function plLight(l) {
  l.on = true;
  l.v = 0.01;
  for (let k = 0; k < 5; k++) part(l.x, 2.6, l.z, rr(-1, 1), rr(1.5, 4), rr(-1, 1), rr(0.4, 0.9), rr(0.5, 1), 6, 0.6, -1, 4, 1.7, 0.4);
}
function plLamp(dt) {
  const real = dt / max(0.1, slow);
  for (const l of pl.lamps) {
    if (l.on) l.v = min(1, l.v + real * 1.6);
    else {
      l.v = max(0, l.v - dt * 3);
      if (l.out > 0 && (l.out -= dt) <= 0 && pl.stage) plLight(l);
    }
  }
  pl.lit += ((pl.stage === 3 ? (pl.dark ? 0.2 : 0.45) : 0) - pl.lit) * min(1, real * 0.45);
  if (!pl.stage && run > 21) plReveal();
  if (pl.stage === 1 && run > 110) plReveal(); // without a script
  if (pl.stage === 2 && run > 235) plReveal();
  if (pl.queue.length && (pl.wait -= real) <= 0) {
    const row = pl.queue.shift();
    row.forEach(plLight);
    pl.wait = 0.17;
    snd.play('lamp', { x: row[0].x, v: 0.7, r: pl.stage });
    if (!pl.queue.length) pl.known = pl.stage;
  }
  if (pl.show > 0) {
    // the camera goes up and comes back
    pl.show += real;
    if (pl.show < 3.2) camWish(82);
    else pl.show = 0;
  }
}
// ───── the pearls
function plDrop() {
  // the end belongs to him alone, and so do the moment he is out of breath and the whole first part of the last fight
  if (partedNow() || goldenNow() || (playthings.on && !playthings.n) || winT >= 0) return;
  const h = hero,
    a = R() * TAU,
    near1 = run > 60 && R() < 0.35,
    d = near1 ? rr(0, 2.5) : rr(7, 13),
    x = clamp(h.x + (near1 ? h.vx * 0.9 : 0) + cos(a) * d, 5 - HALF, HALF - 5),
    z = clamp(h.z + (near1 ? h.vz * 0.9 : 0) + sin(a) * d * 0.75, 5 - HALF, HALF - 5);
  if (solid[clampCell(x, z)]) return;
  const p = { x, z, t: 0, T: 2, r: 3.1 };
  pl.pearls.push(p);
  snd.play('pearl', { x, v: 0.5 });
  warnRing(x, z, p.r, p.T, () => plBurst(p));
}
function plBurst(p) {
  const { x, z } = p;
  if (hypot(hero.x - x, hero.z - z) < p.r - INSIDE) placeBlow(hero.x - x + 0.01, hero.z - z, 2, 'pearl', 20);
  explode(x, z, p.r, 30 * power(), 10, [0.75, 0.9, 1], 3);
  for (let k = 0; k < 60; k++) {
    const a = R() * TAU,
      v = rr(3, 13);
    part(x, 0.8, z, cos(a) * v, rr(2, 9), sin(a) * v, rr(0.6, 1.5), rr(0.07, 0.14), 0, 1.6, 12, 3.4, 3.8, 4.2);
  }
  pl.pools.push({ x, z, t: 0, life: 34, lure: 7.5 });
  if (pl.pools.length > 12) pl.pools.shift();
  emit('pearl', { x, z });
}
function plPearls(dt) {
  if (state === 'play' && pl.show <= 0 && (pl.next -= dt) <= 0) {
    pl.next = lerp(8, 4.2, min(1, run / 300)) * rr(0.75, 1.25);
    plDrop();
    if (run > 180 && R() < 0.4) setT('pearl', 0.5, plDrop);
  }
  for (let k = pl.pearls.length; k--;) if ((pl.pearls[k].t += dt) > pl.pearls[k].T) pl.pearls.splice(k, 1);
  for (let k = pl.pools.length; k--;) {
    const p = pl.pools[k];
    p.t += dt;
    if (p.t > p.life) pl.pools.splice(k, 1);
    else if (p.t < p.lure && tick % 8 === k % 8) plLure(p);
  }
  // the light has faded: they remember why they are here
  for (let i = tick % 16; i < nA; i += 16)
    if (plTill[i] && (clk > plTill[i] || st[i] !== 1 || clk < plTill[i] - 20)) {
      plTill[i] = 0;
      if (st[i] === 1) {
        mood[i] = CHASE;
        if (typeof free === 'function') free(i);
      }
    }
}
// free soldiers of the plain kinds come to the light and stand round it
function plLure(p) {
  near(p.x, p.z, 13, (i, dx, dz, d) => {
    if (st[i] !== 1 || plTill[i] || mood[i] !== CHASE || ty[i] > 2 || (typeof fm !== 'undefined' && fm[i])) return;
    const r = 1.6 + sd[i] * 3.6;
    plTill[i] = clk + p.lure - p.t + sd[i];
    mood[i] = HOLD;
    tx[i] = p.x + (dx / d) * r;
    tz[i] = p.z + (dz / d) * r;
  });
}
// burning oil runs over the floor
function plSpill(l) {
  l.on = false;
  explode(l.x, l.z, 4.5, 26 * power(), 9, COL[1], 3);
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * TAU;
    fuse(0.15 + (k % 3) * 0.13, l.x + cos(a) * (3 + (k % 3) * 1.7), l.z + sin(a) * (3 + (k % 3) * 1.7), 2.1, 16 * power(), 6, COL[k % 2], 2);
  }
}
on('ringblast', (b) => {
  if (!inPlace('palace')) return;
  let n = 0;
  for (const l of pl.lamps)
    if (l.on && n < 2 && inRing(b.poly, l.x, l.z)) {
      n++;
      l.out = 50;
      plSpill(l);
      emit('rung', { id: 'lamp' });
    }
});
// ───── a giant's step (giants/bodies.js): pillars fall away from it, over whoever stands there; lamps spill their oil
const plFALL = 1.1;
on('trample', ({ x, z, r }) => {
  if (!inPlace('palace')) return;
  for (const c of pl.cols) if (!c.down && hypot(c.x - x, c.z - z) < r + 1.4) plTopple(c, atan2(c.x - x, c.z - z));
  for (const l of pl.lamps)
    if (!l.down && hypot(l.x - x, l.z - z) < r) {
      l.down = 0.01;
      l.a = atan2(l.x - x, l.z - z);
      if (l.on) plSpill(l);
      l.out = 0;
      pl.fell = max(pl.fell, 0.6);
    }
});
function plTopple(c, a) {
  c.down = 0.01;
  c.a = a;
  warnLane(c.x, c.z, a, 7.6, 1.9, plFALL, () => {
    const sx = sin(a),
      cx = cos(a);
    for (let s = 1; s < 8; s += 1.7) {
      const x = c.x + sx * s,
        z = c.z + cx * s;
      near(x, z, 2, (i) => hurt(i, 60 * hpMul(), sx * 4, cx * 4, 5));
      for (let k = 0; k < 5; k++) bust(x + rr(-1, 1), rr(0.4, 1.6), z + rr(-1, 1), rr(-5, 5), rr(2, 7), rr(-5, 5), rr(1.2, 2.4), R());
      puff(x, 0.8, z, 0, 1.5, 0, 1.6, 1.1, 0.35, 0.28, 0.2, 0.4);
    }
    const dx = hero.x - c.x,
      dz = hero.z - c.z,
      f = dx * sx + dz * cx;
    if (f > 0.3 && f < 7.6 - INSIDE && abs(dx * cx - dz * sx) < 1.9 - INSIDE) placeBlow(sx, cx, 6, 'pillar', 30);
    snd.boom(6, c.x);
    pl.fell = max(pl.fell, 0.1);
  });
}
function plFallen(dt) {
  for (const c of pl.cols) if (c.down) c.down += dt;
  for (const l of pl.lamps) if (l.down) l.down = min(9, l.down + dt);
  // the way is free again
  if (pl.fell > 0 && (pl.fell -= dt) <= 0) {
    pl.fell = 0;
    [...pl.cols, ...pl.lamps].forEach((q, k) => {
      const p = place.pillars[k];
      if (!q.down || p[0] > 899) return;
      p[0] = 900;
      walls(q.x, q.z, 5);
    });
  }
}
places.palace.step = (dt) => {
  plLamp(dt);
  if (pl.T >= 0) plShow(dt);
  else plPearls(dt);
  plFallen(dt);
};
