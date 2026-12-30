// ───────── the Hall in full colour: what the ending has left behind. The floor glows, the soldiers wear what was taken from the world, the sky is open.
//   Rivers  The silver on the floor flows. A drawn ring that touches a river runs along it, both ways, 14 to 36 m by the embers on the brush.
//   Rise    Every 36 to 22 seconds the river near the hero rises, red before: whoever stands on it is carried away.
//   Moon    It wanders over the floor. The free soldiers follow it and look up. A giant that comes under it falls to its knee.
//   Great   All rivers round the hero rise at once; then the moon stands still, twice as large, for as long as a breath.
//   hue.moon { x, z, r }       silverNear(x, z, reach)  the nearest point of a river, or null       silverWay(x, z, side, metres)  its course from there
// events: silver { at: 'soon' | 'runs' | 'done', own, x, z, kills, wait, great }
const HUE = {
  far: [14, 20, 28, 36],
  own: 3,
  speed: 24,
  first: 34,
  every: [36, 22],
  sign: 2.8,
  wide: 4,
  reach: 17,
  long: 30,
  moon: 6.5,
  full: 13,
  drift: 2.7,
  again: 26,
};
const hueOn = () => faceOn?.id === 'colour' && place.id === 'palace',
  hue = { moon: { x: 0, z: 0, r: 0, tx: 0, tz: 0, t: 0 }, runs: [], next: 0, great: null, full: 0, told: 0 };
// the rivers of the floor, as river() and land() in places/palace-look.js paint them
const silverRun = (x, z) => sin(z * 0.052 + 1.25 * sin(x * 0.041 + 0.7) + 0.42 * sin(x * 0.137 + 1) + 0.16 * sin(x * 0.33 + z * 0.11)),
  silverLand = (x, z) => {
    const u = x * 0.03 + 0.85 * sin(z * 0.0465 + 1.3),
      v = z * 0.03 + 0.85 * sin(x * 0.0525 + 0.4);
    return (
      sin(u * 1.25 + 0.9) +
      sin(v * 1.4 + 0.5 * sin(u * 0.8) + 2.2) * 0.9 +
      0.22 * sin(x * 0.31 + 2 * sin(z * 0.23)) +
      0.16 * sin(z * 0.57 + 1.7 * sin(x * 0.41)) +
      0.35
    );
  },
  silverHere = (x, z) => abs(x) < HALF - 3 && abs(z) < HALF - 3 && !(abs(x) < 13 && z < -108) && silverLand(x, z) > 0;
function silverSlope(x, z) {
  const f = silverRun(x, z),
    a = (silverRun(x + 0.1, z) - f) * 10,
    b = (silverRun(x, z + 0.1) - f) * 10;
  return [f, a, b, a * a + b * b + 1e-6];
}
// to the middle of the river, at most 2 m at a time
function silverMid(x, z, n = 8) {
  for (; n--;) {
    const [f, a, b, q] = silverSlope(x, z),
      k = f / q,
      l = max(1, (abs(k) * sqrt(q)) / 2);
    x -= (a * k) / l;
    z -= (b * k) / l;
  }
  return abs(silverRun(x, z)) < 0.02 ? [x, z] : null;
}
function silverNear(x, z, reach) {
  let best = null,
    far = reach;
  for (let k = 0; k < 13; k++) {
    const r = k ? reach * (k < 7 ? 0.4 : 0.8) : 0,
      p = silverMid(x + r * sin(k * 1.047), z + r * cos(k * 1.047)),
      d = p ? hypot(p[0] - x, p[1] - z) : 99;
    if (d < far && silverHere(...p)) ((far = d), (best = p));
  }
  return best;
}
function silverWay(x, z, side, metres) {
  const l = [[x, z]];
  for (let s = 0; s < metres; s++) {
    const [, a, b, q] = silverSlope(x, z),
      k = side / sqrt(q),
      p = silverMid(x - b * k, z + a * k, 2);
    if (!p || !silverHere(...p) || hypot(p[0] - x, p[1] - z) > 2.5) break;
    [x, z] = p;
    l.push(p);
  }
  return l;
}
onArrive(() => {
  Object.assign(hue, { runs: [], next: HUE.first, great: null, full: 0, told: 0 });
  Object.assign(hue.moon, { x: 17, z: 12, r: HUE.moon, tx: 14, tz: 30, t: 9 });
  if (!hueOn()) return;
  // every lamp burns from the first moment on; nothing has to be revealed any more
  Object.assign(pl, { stage: 3, known: 3, lit: 0.45 });
  for (const l of pl.lamps) ((l.on = true), (l.v = 1));
  places.palace.open = 1;
});
// it runs along `pts`; own: a ring sends it
function silverSend(o) {
  const r = { s: 0, t: 0, wait: 0, w: HUE.wide, own: false, ember: 0, kills: 0, n: 0, hit: false, on: false, great: false, marks: [], ...o };
  if (!r.own)
    for (let k = 0; k < r.pts.length - 1; k += 6) {
      const [x, z] = r.pts[k],
        e = min(r.pts.length - 1, k + 6),
        [X, Z] = r.pts[e];
      r.marks.push(
        omen({ x, z, a: atan2(X - x, Z - z), len: hypot(X - x, Z - z) + 0.4, hw: r.w, dur: r.wait + e / HUE.speed, flood: true, till: e }),
      );
    }
  hue.runs.push(r);
  if (r.wait) emit('silver', { at: 'soon', own: r.own, x: r.pts[0][0], z: r.pts[0][1], wait: r.wait, great: r.great, kills: 0 });
  return r;
}
function stepSilver(dt) {
  for (let k = hue.runs.length; k--;) {
    const r = hue.runs[k],
      k0 = kills,
      dmg = 14 * hpMul() * 4.2 * power();
    r.t += dt;
    if (r.t < r.wait) continue;
    if (!r.on) {
      r.on = true;
      emit('silver', { at: 'runs', own: r.own, x: r.pts[0][0], z: r.pts[0][1], wait: 0, great: r.great, kills: 0 });
    }
    const from = floor(r.s);
    r.s = min(r.pts.length - 1, r.s + HUE.speed * dt);
    if (r.own) ((cause = 'ring'), (byRing = 1 + r.ember));
    for (let q = from; q <= floor(r.s); q++) {
      if (r.done === q) continue;
      r.done = q;
      const [x, z] = r.pts[q],
        [X, Z] = r.pts[max(0, q - 1)],
        dx = (x - X) * 9,
        dz = (z - Z) * 9;
      near(x, z, r.w, (i) => {
        if (st[i] === 2) return;
        r.n++;
        if (r.own) hurt(i, st[i] === 1 ? dmg * (r.ember > 2 ? 1e5 : 4) : dmg * 14, dx + rr(-2, 2), dz + rr(-2, 2), 6);
        else hurt(i, 14 * hpMul() * 5, dx, dz, 5);
      });
      for (let n = 0; n < 4; n++)
        part(
          x + rr(-2, 2),
          0.4,
          z + rr(-2, 2),
          rr(-2, 2) + dx * 0.3,
          rr(4, 10),
          rr(-2, 2) + dz * 0.3,
          rr(0.5, 1),
          rr(0.08, 0.17),
          0,
          1.3,
          -14,
          2.2,
          2.5,
          2.8,
        );
      if (q % 2) puff(x + rr(-1, 1), 0.7, z + rr(-1, 1), dx * 0.4, rr(1.5, 3.5), dz * 0.4, rr(0.8, 1.4), rr(0.5, 0.9), 0.8, 0.88, 0.95, 0.34);
      if (!r.own && !r.hit && hypot(hero.x - x, hero.z - z) < r.w - INSIDE) r.hit = placeBlow(dx, dz, 6, 'flood', r.great ? 36 : 30) ? 'thrown' : 'through';
    }
    if (r.own) ((cause = null), (byRing = false));
    r.kills += kills - k0;
    const [x, z] = r.pts[floor(r.s)];
    r.x = x;
    r.z = z;
    for (const o of r.marks) if (o.till <= r.s) o.dur = min(o.dur, o.t);
    if (r.s < r.pts.length - 1) continue;
    hue.runs.splice(k, 1);
    const g = r.ring;
    if (g) {
      g.kills += r.kills;
      if (--g.n) continue;
      if (g.kills > 4 && typeof ringHit === 'function') ringHit(g.x, g.z - 3, g.kills);
      if (hero.alive) hero.hp = min(hero.max, hero.hp + min(6, g.kills * 0.02)); // as after a ring
    }
    const sum = g ? g.kills : r.kills;
    if (sum > 100) weigh(sum > 400 ? 4 : 3);
    emit('silver', { at: 'done', own: r.own, x, z, wait: 0, great: r.great, kills: sum });
    if (r.great && !hue.runs.some((q) => q.great)) {
      hue.great = null;
      hue.full = 24;
      say('Full moon', 'all of them look up');
    }
  }
}
// where a drawn ring touches a river
function ringSilver(b) {
  let best = null,
    d = 1.7;
  for (const p of b.poly) {
    const q = silverMid(p[0], p[1], 4);
    if (q && silverHere(...q) && hypot(q[0] - p[0], q[1] - p[1]) < d) ((d = hypot(q[0] - p[0], q[1] - p[1])), (best = q));
  }
  return best;
}
const silverBoth = (p, metres) => [-1, 1].map((s) => silverWay(p[0], p[1], s, metres));
on(
  'ring',
  (b) => {
    if (b.soft || state !== 'play' || !hueOn()) return;
    const p = ringSilver(b);
    if (!p) return;
    b.wet = 0;
    for (const l of silverBoth(p, HUE.far[hero.ember || 0]))
      for (let k = 0; k < l.length; k += 3) near(...l[k], HUE.own, (i) => st[i] !== 2 && b.wet++);
    b.wet = (b.wet / 2) | 0;
  },
  -90,
);
on('break', (b) => {
  if (b.soft || state !== 'play' || !hueOn()) return;
  const p = ringSilver(b);
  if (!p) return;
  const l = silverBoth(p, HUE.far[b.ember || 0]).filter((q) => q.length > 2),
    ring = { n: l.length, kills: 0, x: p[0], z: p[1] };
  for (const pts of l) silverSend({ pts, own: true, w: HUE.own, ember: b.ember || 0, ring });
  if (l.length && hue.told++ < 2) say('The ring runs along the river', 'both ways');
});
// the great moment: every river round the hero rises, then the moon is full
function hueGreat() {
  if (state !== 'play' || hue.great) return;
  const wait = beatIn(4.6, 16),
    ways = [];
  for (let z = -48; z <= 48; z += 16)
    for (let x = -56; x <= 56; x += 16) {
      const p = silverMid(hero.x + x, hero.z + z);
      if (!p || !silverHere(...p) || hypot(p[0] - hero.x, p[1] - hero.z) > 66 || ways.some((w) => w.some((q) => hypot(q[0] - p[0], q[1] - p[1]) < 9)))
        continue;
      const [a, b] = silverBoth(p, 26),
        w = [...a.reverse(), ...b.slice(1)];
      if (w.length > 12 && ways.length < 7) ways.push(w);
    }
  hue.next = run + wait + 20;
  if (!ways.length) return void (hue.full = 24);
  hue.great = { wait };
  say('All rivers rise', 'stand between them');
  snd.play('tide', { x: hero.x, v: 1 });
  for (const pts of ways) silverSend({ pts, wait, great: true, w: 4.6 });
}
{
  const { moment, great } = places.palace;
  places.palace.moment = (o) => (hueOn() ? hueGreat(o) : moment(o));
  places.palace.great = () => (hueOn() ? !!hue.great : great());
}
function stepMoon(dt) {
  const m = hue.moon;
  hue.full = max(0, hue.full - dt);
  m.r += ((hue.full > 0 ? HUE.full : HUE.moon) - m.r) * min(1, dt * 1.4);
  m.t -= dt;
  const dx = m.tx - m.x,
    dz = m.tz - m.z,
    d = hypot(dx, dz);
  if (d < 1.5 || m.t < 0) {
    // it always wanders past the hero, never far from him
    const a = rr(0, TAU),
      l = rr(8, 17);
    m.tx = clamp(hero.x + sin(a) * l, 14 - HALF, HALF - 14);
    m.tz = clamp(hero.z + cos(a) * l * 0.8, 14 - HALF, HALF - 14);
    m.t = 14;
  } else if (hue.full <= 0) {
    const v = min(d, HUE.drift * (d > 40 ? 5 : d > 24 ? 2 : 1) * dt);
    m.x += (dx / d) * v;
    m.z += (dz / d) * v;
  }
  // the free ones follow it and look up
  if (tick % 10 === 0)
    near(m.x, m.z, m.r + 2, (i, ex, ez, e) => {
      if (st[i] !== 1 || plTill[i] || mood[i] !== CHASE || ty[i] > 2 || (typeof fm !== 'undefined' && fm[i])) return;
      const r = 0.8 + sd[i] * (m.r - 1.4);
      plTill[i] = clk + 1.6 + sd[i];
      mood[i] = HOLD;
      tx[i] = m.x + (ex / (e || 1)) * r;
      tz[i] = m.z + (ez / (e || 1)) * r;
    });
  for (const g of giants)
    if (g.alive && !g.fall && g.kind !== 'emperor' && !playthings.on && !(g.heart > 0) && !SAFE[g.mode])
      if (!['kneel', 'up', 'rage', 'rise', 'stagger'].includes(g.mode) && run - (g.moonAt ?? -99) > HUE.again && hypot(g.x - m.x, g.z - m.z) < m.r) {
        g.moonAt = run;
        say('The giant looks up', 'strike its heart');
        weigh(4);
        kneelGiant(g, 0, false);
      }
}
function stepHue(dt) {
  if (!hueOn() || winT >= 0) return;
  stepMoon(dt);
  stepSilver(dt);
  if (run < hue.next || hue.great || state !== 'play' || hue.runs.some((r) => !r.own)) return;
  if (still() || stage.on || dir.giantT > 0 || partedNow() || goldenNow() || giants.some((g) => g.mode === 'rise')) return;
  const p = silverNear(hero.x + hero.vx * 0.6, hero.z + hero.vz * 0.6, HUE.reach);
  if (!p) return void (hue.next = run + 2);
  hue.next = run + lerp(...HUE.every, min(1, run / 300)) * rr(0.85, 1.15);
  const [a, b] = silverBoth(p, HUE.long),
    pts = [...a.reverse(), ...b.slice(1)];
  if (pts.length < 8) return;
  if (rr(0, 1) < 0.5) pts.reverse();
  if (hue.told < 9) ((hue.told += 9), say('The river rises', 'get off the silver'));
  silverSend({ pts, wait: HUE.sign });
}
nights['palace-colour'] = {
  ...nights.palace,
  name: 'The Hall in full colour',
  line: 'All the colours are home. They dance once more.',
  over: 'Nobody is afraid of the dark any more.',
  tough: 1.62,
  bite: 1.25,
  rule: stepHue,
};
FACES.palace = { id: 'colour', name: 'The Hall in full colour', line: 'Your ring runs along the silver rivers. The moon draws them all.' };
MEET.unshift(
  ['swell', () => hueOn() && nearest(omens.filter((o) => o.flood && o.t < 0.9))],
  ['moon', () => hueOn() && run > 6 && { x: hue.moon.x, z: hue.moon.z, r: hue.moon.r }],
  [
    'silver',
    () => {
      if (!hueOn() || run < 3 || tick % 30) return null;
      const p = silverNear(hero.x, hero.z, 9);
      return p && { x: p[0], z: p[1], r: 3 };
    },
  ],
);
