// ───────── three more brushes, from the workshop (weapons/shop.js `shop.brushes`, pages/shop.js): none is stronger than the round one, each asks for another way to play.
//   hero.brush     'round', 'reed', 'broom' or 'torch': what he carries tonight. BRUSHES[id].blows are its blows, BRUSHES[id].third(b) what its third one does
// events: rowpulled { x, z, a, n }     halfring { x, z, r }     brand { x, z } a spark flies ahead     lineset { x, z, n: metres } it has met the line
//         lineblast { x, z } every blast along it     lineblown { n: metres, broken }     newbrush { id } the third blow of a new brush has done its work
// the reed: metres ahead, metres to each side, how long they fly, how long they lie dazed, how many at most; the heap: metres ahead of him, its radius, from how many on a gold circle says "draw round"
const PULL = { far: 14, wide: 2.3, sec: 0.6, daze: 2.6, most: 100, at: 3.1, r: 1.5, sign: 8 };
const HALF_RING = { r: 5.5, long: 1.4, near: 2.3, sec: 7, sweep: 9, most: 110 }; // the broom: its size, how much further it reaches ahead than to the sides, how near to its beginning he has to come, how long it waits for him (metres, seconds); from how far he sweeps them together, how many
// the spark: m/s, how far it flies, how near to the line it sets fire to it, metres of line it needs; the blasts: m/s along the line, metres between them, their size: the longer the line, the wider
const BRAND = { fast: 27, far: 17, reach: 1.4, least: 14, pace: 62, gap: 1.8, r: (len) => min(4.6, 2.2 + len / 30) };
const BRUSHES = {
  round: { name: 'Round brush', price: 0, text: 'Your master’s brush. The third strike knocks them all down.', does: 'Knocks them down', blows: BLOW },
  broom: {
    name: 'Broom',
    price: 80000,
    text: 'The third strike sweeps them together and draws half a ring.',
    does: 'Draws half a ring',
    blows: [
      { sec: 0.42, hit: 0.17, half: 1.25, r: 4.1, go: 5, push: 16, up: 3, dmg: 2.2 },
      { sec: 0.42, hit: 0.17, half: 1.25, r: 4.1, go: 5, push: 16, up: 3, dmg: 2.2 },
      { sec: 0.8, hit: 0.34, half: 1.55, r: 5.2, go: 0, push: 0, up: 0, dmg: 0.4 }, // it sweeps them together (halfRing), the ring does the rest
      BLOW[3],
    ],
    third: halfRing,
  },
  reed: {
    name: 'Long reed',
    price: 160000,
    text: 'Long and thin. The third strike pulls a whole row to you.',
    does: 'Pulls them to you',
    // lane: metres to each side of a straight stroke
    blows: [
      { sec: 0.27, hit: 0.08, half: 0.16, lane: 0.85, r: 7.2, go: 3, push: 8, up: 1.4, dmg: 1.5 },
      { sec: 0.27, hit: 0.08, half: 0.16, lane: 0.85, r: 7.2, go: 3, push: 8, up: 1.4, dmg: 1.5 },
      { sec: 0.5, hit: 0.18, half: 0.17, lane: PULL.wide, r: PULL.far, go: 0, push: 0, up: 0, dmg: 0.4 },
      BLOW[3],
    ],
    third: pullRow,
  },
  torch: {
    name: 'Fire brush',
    price: 300000,
    text: 'Stand still: the third strike lights your line, and it explodes.',
    does: 'Your line explodes',
    blows: BLOW.map((b, k) => (k < 2 ? { ...b, r: 2.9 } : b)),
    third: throwBrand,
  },
};
const blowsNow = () => (BRUSHES[hero.brush] || BRUSHES.round).blows;
let brands = [], // sparks in the air: { x, z, a, t, lights: whether it may light his line }
  halfAt = -99, // when half a ring was drawn last
  half = null, // the open half: its beginning (a point of the line), and since when
  heap = null; // the men whom the reed has thrown together: { x, z, t }
let trains = []; // lines that go off: { p, s0, up, down, last: [metre, metre], n, was: broken before }
on('reset', () => {
  brands = [];
  trains = [];
  halfAt = -99;
  half = null;
  heap = null;
  hero.brush = night.brush || (botOn ? 'round' : shop.brushes.hand);
});
const brushDid = () => emit('newbrush', { id: hero.brush });

// somebody flies through the air to (x, z), comes down after T seconds and stays lying there for a while
function throwTo(i, x, z, T, daze) {
  rouse(i);
  fm[i] = 0;
  const go = 1 / (1.17 * T + 0.076); // they bounce once and slide a little (giants/bodies.js)
  vx[i] = (x - px[i]) * go;
  vz[i] = (z - pz[i]) * go;
  vy[i] = 12 * T;
  py[i] = max(py[i], 0.03);
  low[i] = max(low[i], 1 + (T + daze) * RISING);
  stun(i, T + daze);
}
// the reed: whoever stands in the lane flies through the air to his feet and lies there in one heap, dazed. Shields come along: so one opens a wall from outside
function pullRow(b) {
  const h = hero,
    X = sin(b.a),
    Z = cos(b.a),
    row = [];
  near(h.x + (X * PULL.far) / 2, h.z + (Z * PULL.far) / 2, PULL.far / 2 + 2, (i) => {
    const x = px[i] - h.x,
      z = pz[i] - h.z,
      l = x * X + z * Z,
      s = x * Z - z * X;
    if (st[i] === 2 || dead[i] || KIND[ty[i]].size > 1.3 || l < 2 || l > b.r || abs(s) > PULL.wide) return;
    row.push([l, i]);
  });
  row.sort((p, q) => q[0] - p[0]);
  for (const [, i] of row.slice(0, PULL.most)) {
    const a = R() * TAU,
      d = PULL.r * sqrt(R());
    throwTo(i, h.x + X * PULL.at + sin(a) * d, h.z + Z * PULL.at + cos(a) * d, PULL.sec * rr(0.88, 1.12), PULL.daze);
  }
  if (row.length >= PULL.sign) heap = { x: h.x + X * PULL.at, z: h.z + Z * PULL.at, t: 0 };
  if (row.length > 9) slowly(0.5, 0.4); // to see them come
  for (let k = 0; k < 16; k++) {
    const l = rr(3, b.r),
      s = rr(-1, 1) * PULL.wide;
    part(h.x + X * l + Z * s, rr(0.4, 1.6), h.z + Z * l - X * s, -X * 16, 0.5, -Z * 16, 0.3, 0.12, 0, 0.5, 0, 2.6, 1.8, 0.8);
  }
  if (!row.length) return;
  weigh(row.length > 40 ? 2 : 1);
  emit('rowpulled', { x: h.x, z: h.z, a: b.a, n: row.length });
  if (row.length > 5) brushDid();
}

// the broom sweeps everybody in front of him together, where the half ring will lie; only shields stand fast
function sweepUp(b) {
  const h = hero,
    X = sin(b.a),
    Z = cos(b.a);
  let n = 0;
  near(h.x, h.z, HALF_RING.sweep, (i, x, z) => {
    const l = x * X + z * Z,
      s = x * Z - z * X;
    if (l < 0 || n >= HALF_RING.most || st[i] === 2 || dead[i] || KIND[ty[i]].size > 1.3 || bars(i)) return;
    n++;
    const ahead = 2.4 + l * 0.36,
      side = s * 0.45 + rr(-0.3, 0.3);
    throwTo(i, h.x + X * ahead + Z * side, h.z + Z * ahead - X * side, rr(0.36, 0.5), 2.2);
  });
  if (n > 9) weigh(n > 40 ? 2 : 1);
}
// half a circle of powder round them, from the side he steers to round to the other. He only has to run to its beginning
function halfRing(b) {
  sweepUp(b);
  const h = hero,
    p = line.pts;
  // one half waits for him: a new one only when he has left it behind
  if (half && clk - halfAt < 2.5 && hypot(half[0] - h.x, half[1] - h.z) < HALF_RING.r * 1.8) return;
  if (line.own || line.fire || line.dry > 0 || place.noPowder?.(h)) return;
  const [dx, dz] = botOn ? [0, 0] : hands.dir(),
    side = dx * cos(b.a) - dz * sin(b.a) < 0 ? -1 : 1,
    r = HALF_RING.r * (stepOf('brush') ? 1.12 : 1),
    n = Math.ceil((PI * r * (1 + HALF_RING.long)) / 2 / STEP);
  p.length = 0;
  let s = 0,
    x = 0,
    z = 0;
  const put = (X, Z) => {
    if (p.length) s += hypot(X - x, Z - z);
    p.push([(x = X), (z = Z), p.length ? 1 : 0, s, 1]); // the last 1: it closes only at its beginning (layLine in weapons/ring.js)
  };
  for (let k = 0; k <= n; k++) {
    const q = side * (PI / 2) * (1 - (2 * k) / n),
      u = cos(q) * r * HALF_RING.long, // ahead
      v = sin(q) * r; // to the side
    put(h.x + sin(b.a) * u + cos(b.a) * v, h.z + cos(b.a) * u - sin(b.a) * v);
  }
  // and from its end back to him
  const [ex, ez] = [x, z],
    m = Math.ceil(r / STEP);
  for (let k = 1; k < m; k++) put(lerp(ex, h.x, k / m), lerp(ez, h.z, k / m));
  for (let k = 0; k < p.length; k += 2) part(p[k][0], 0.3, p[k][1], rr(-1, 1), rr(1, 4), rr(-1, 1), rr(0.25, 0.5), 0.1, 0, 1, -6, 2.6, 1.6, 0.4);
  half = p[0];
  const [bx, bz] = half;
  halfAt = clk;
  emit('halfring', { x: bx, z: bz, r });
}
// its beginning burns until he comes: being near is enough
function waitHalf() {
  const p = line.pts,
    h = hero,
    t = clk - halfAt;
  if (p[0] !== half || t > HALF_RING.sec || !h.alive) {
    for (const q of p) q[4] = 0;
    return void (half = null);
  }
  const [x, z] = half;
  for (let k = 0; k < 3; k++)
    part(
      x + rr(-0.35, 0.35),
      rr(0.1, 0.6),
      z + rr(-0.35, 0.35),
      rr(-0.5, 0.5),
      rr(4, 9),
      rr(-0.5, 0.5),
      rr(0.35, 0.75),
      rr(0.3, 0.65),
      0,
      1,
      2,
      5,
      2.4,
      0.5,
    );
  if (every('halfend', 0.3, 1 / 60)) ring3(x, z, 1.7, 0.45, pigment('gold'), 1);
  if (hypot(x - h.x, z - h.z) > HALF_RING.near || p[p.length - 1][3] < 12) return;
  p.push([h.x, h.z, 1, p[p.length - 1][3] + hypot(h.x - p[p.length - 1][0], h.z - p[p.length - 1][1])]);
  half = null;
  for (const q of p) q[4] = 0;
  if (closeRing(0, x, z)) brushDid();
}

// the fire brush: a spark flies ahead. It lights his line only when he stands still: whoever strikes while he runs is still drawing it.
// The last metres of the line, those at his feet, do not take fire
const lineLen = () => (line.pts.length ? line.pts[line.pts.length - 1][3] - line.pts[0][3] : 0);
const canBurn = () => (!line.own || maker.id === 'twins') && !line.fire && lineLen() > BRAND.least;
function throwBrand(b) {
  // he stands and his line is near: the spark flies there, wherever he strikes. Otherwise straight ahead, over the line
  const lights = !hero.going && canBurn();
  let at = null,
    best = BRAND.far;
  if (lights)
    for (const q of line.pts.slice(0, -8)) {
      const d = hypot(q[0] - hero.x, q[1] - hero.z);
      if (d > 3 && d < best) [best, at] = [d, q];
    }
  const a = at ? atan2(at[0] - hero.x, at[1] - hero.z) : b.a;
  brands.push({ x: hero.x + sin(a), z: hero.z + cos(a), a, t: 0, lights });
  emit('brand', { x: hero.x, z: hero.z });
}
function flyBrand(o, dt) {
  o.t += dt;
  const X = sin(o.a),
    Z = cos(o.a);
  o.x += X * BRAND.fast * dt;
  o.z += Z * BRAND.fast * dt;
  for (let k = 0; k < 3; k++)
    part(o.x + rr(-0.15, 0.15), 0.8, o.z + rr(-0.15, 0.15), -X * 5, rr(0.5, 2), -Z * 5, rr(0.2, 0.4), rr(0.16, 0.34), 0, 1, -4, 3.2, 1.7, 0.4);
  const p = line.pts,
    end = p.length ? p[p.length - 1][3] : 0;
  if (o.lights && canBurn())
    for (let k = 0; k < p.length && end - p[k][3] > 3; k += 2)
      if ((p[k][0] - o.x) ** 2 + (p[k][1] - o.z) ** 2 < BRAND.reach ** 2) return (setOff(k), false);
  if (o.t * BRAND.fast < BRAND.far) return true;
  by('strike', () => fuse(0.02, o.x, o.z, 1.8, 40 * hot, 6, 'gold', 1));
  return false;
}
function setOff(k) {
  const p = line.pts,
    s = p[k][3],
    h = hero;
  // his sparks go into it as into a ring: each makes it wider
  const r = BRAND.r(lineLen()) * (1 + h.ember / 8);
  if (h.ember) {
    h.ember = 0;
    emit('ember', { n: 0 });
  }
  trains.push({ p, s, r, t: 0, last: [s, s], a: p[0][3], b: p[p.length - 1][3] - 2.5, was: kills, own: 0 });
  line.pts = [];
  weigh(1);
  emit('lineset', { x: p[k][0], z: p[k][1], n: p[p.length - 1][3] - p[0][3] });
}
function lineBlast(o, s) {
  const p = o.p;
  let k = 0;
  for (let l = 0, r = p.length - 1; l < r; k = l) p[(l + r) >> 1][3] < s ? (l = ((l + r) >> 1) + 1) : (r = (l + r) >> 1);
  const [x, z] = p[k],
    dmg = 14 * hpMul() * 4.2 * power() * 4,
    k0 = kills;
  by('ring', () => {
    byRing = 1; // shields give way to it as to a ring
    near(x, z, o.r, (i, dx, dz, d) => {
      if (st[i] === 2) return;
      d = max(d, 0.3);
      hurt(i, st[i] ? dmg : dmg * 3.4, (dx / d) * 8, (dz / d) * 8, 6);
    });
    byRing = false;
  });
  o.own += kills - k0;
  bang(x, z, o.r, 'gold');
  decal(x, z, 0.6 * o.r, 0.35, 0, 0);
  emit('lineblast', { x, z });
}
on('step', (dt) => {
  if (half) waitHalf();
  if (heap && ((heap.t += dt) > PULL.sec + PULL.daze || burns.length)) heap = null;
  brands = brands.filter((o) => flyBrand(o, dt));
  for (let q = trains.length; q--;) {
    const o = trains[q];
    o.t += dt;
    const w = BRAND.pace * o.t;
    while (o.last[0] - BRAND.gap > max(o.a, o.s - w)) lineBlast(o, (o.last[0] -= BRAND.gap));
    while (o.last[1] + BRAND.gap < min(o.b, o.s + w)) lineBlast(o, (o.last[1] += BRAND.gap));
    if (o.s - w > o.a || o.s + w < o.b) continue;
    trains.splice(q, 1);
    if (o.own > 30) {
      say('Your line explodes', `${fmt(o.own)} broken`);
      weigh(o.own > 150 ? 3 : 2);
      brushDid();
    }
    emit('lineblown', { n: o.b - o.a, broken: o.own });
  }
});
// how the brush in his hand looks (weapons/hero.js, soldiers/figure-paint.js): its number there, how much further out its point is than that of the round one (metres),
// how much larger the embers on it
const BRUSH_BODY = { round: [0, 0, 0], reed: [1, 0.86, -0.25], broom: [2, 0.34, 0.2], torch: [3, 0.05, 0.25] };
const brushBody = () => BRUSH_BODY[hero.brush] || BRUSH_BODY.round;
on('uniforms', () => {
  const [tool, far, big] = brushBody();
  pActS.use({ uTool: tool, uShaft: [far, big] });
  pAct.use({ uTool: tool, uShaft: [far, big] });
});
// they lie in one heap: now a ring. The circle goes when they get up again, or as soon as a ring burns
on(
  'lights',
  () => heap && heap.t > PULL.sec && ringSign(heap.x, heap.z, PULL.r + 1.5, min(1, (heap.t - PULL.sec) * 6, (PULL.sec + PULL.daze - heap.t) * 3)),
);
