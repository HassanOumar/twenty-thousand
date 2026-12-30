// ───────── the Festival in the Paper Town. Rows of crackers lie through the streets, and some houses are full of fireworks.
//   Rows    A ring that touches a row lights it there, a blast close to it too. The spark runs both ways along it and jumps to the next row at the crossing: one
//           ring can set off a whole street. Whoever stands beside a burning row breaks; the hero gets burnt there too, the red shows where. After a while
//           somebody has laid a new one.
//   Houses  A house with rockets on its roof goes up when a row that passes it burns, or when it catches fire: it shoots them at the thickest crowds
//           around. If a giant is near, all of them fly at the giant, and it falls to its knee.
//   fest.rows      [{ x0, z0, x1, z1, c, e: its direction, len, st: 0 lies there, 1 burns, 2 burnt, t, lo, hi: burnt between these metres, next }]
//   fest.touch(x, z, r)     [the nearest row that still lies there, metres along it], or null
// events: crackers { at: 'lit' | 'jumps' | 'done', x, z, rows, kills } · fireworks { at: 'soon' | 'up', x, z, h, g }
const FEST = {
  speed: 15, // of the spark, metres in a second
  jump: 7.5, // metres to the next row
  half: 1.9, // metres to each side of a row in which everybody breaks
  again: 38, // seconds until a new row lies there
  touch: 1.5,
  near: 5, // so close to a house a row has to pass to light it
  wait: 1.1, // from the first smoke on the roof to the first rocket
  rockets: 9,
  reach: 34,
  giant: 34,
  every: 26, // seconds until the same giant falls for it once more
};
const festOn = () => faceOn?.id === 'festival' && place.id === 'town',
  fest = {
    rows: [],
    chain: null, // { rows, kills, x, z } while something burns
    salvos: [], // { h, t, n, g }
    touch(x, z, r = FEST.touch) {
      let b = null,
        d0 = r;
      for (const w of fest.rows) {
        if (w.st) continue;
        const s = clamp((x - w.x0) * w.c + (z - w.z0) * w.e, 0, w.len),
          d = hypot(x - w.x0 - w.c * s, z - w.z0 - w.e * s);
        if (d < d0) ((d0 = d), (b = [w, s]));
      }
      return b;
    },
  };
// the rows lie beside the houses, so that the middle of a street stays free to run in; the same every night
(() => {
  const at = [-78, -53.7, -28.7, 0, 28.7, 53.7, 78],
    wide = [3, 3.2, 3.2, 7, 3.2, 3.2, 3];
  let s = 4711;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const up of [true, false])
    for (let k = 0; k < 7; k++) {
      const side = k < 3 ? 1 : k > 3 ? -1 : up ? 1 : -1, // towards the middle of the town
        o = at[k] + side * (wide[k] - 1.5);
      for (let q = 0; q < 6; q++) {
        const mid = min(abs(at[q]), abs(at[q + 1])) < 1,
          near1 = max(abs(at[k]), abs(at[q]), abs(at[q + 1]));
        if (rnd() > (near1 < 60 ? 0.74 : 0.5) && !(k === 3 && near1 < 30)) continue; // four of them begin at the place in the middle, where he stands
        const a = at[q] + (at[q] === 0 ? (k === 3 ? 14 : 5.5) : 2.6),
          b = at[q + 1] - (at[q + 1] === 0 ? (k === 3 ? 14 : 5.5) : 2.6);
        if (b - a < 6 || (mid && k === 3 && b - a < 9)) continue;
        fest.rows.push(up ? { x0: o, z0: a, x1: o, z1: b, c: 0, e: 1, len: b - a } : { x0: a, z0: o, x1: b, z1: o, c: 1, e: 0, len: b - a });
      }
    }
  fest.rows.forEach((w, k) => Object.assign(w, { id: k, st: 0, t: 99, lo: 0, hi: 0, next: [[], []], houses: [] }));
  const end = (w, q) => (q ? [w.x1, w.z1] : [w.x0, w.z0]);
  for (const w of fest.rows)
    for (const q of [0, 1])
      for (const v of fest.rows)
        if (v !== w)
          for (const p of [0, 1]) {
            const [a, b] = end(w, q),
              [c, d] = end(v, p);
            if (hypot(a - c, b - d) < FEST.jump) w.next[q].push([v, p ? v.len : 0]);
          }
  // houses full of fireworks: beside a row, far enough from each other
  for (const h of town.houses) {
    if (h.kind !== 'house' || min(h.w, h.d) < 2) continue;
    const w = fest.rows.find((w) => houseGap(h, clamp(h.x, w.x0, w.x1), clamp(h.z, w.z0, w.z1)) < FEST.near);
    if (!w || town.houses.some((g) => g.rockets && hypot(g.x - h.x, g.z - h.z) < 21)) continue;
    h.rockets = true;
  }
  for (const w of fest.rows)
    for (const h of town.houses) if (h.rockets && houseGap(h, clamp(h.x, w.x0, w.x1), clamp(h.z, w.z0, w.z1)) < FEST.near) w.houses.push(h);
})();
onArrive(() => {
  for (const w of fest.rows) Object.assign(w, { st: 0, t: 99, lo: 0, hi: 0 });
  Object.assign(fest, { chain: null, salvos: [], calm: 0 });
});

function lightRow(w, s, jumps) {
  if (w.st || !festOn() || state !== 'play') return false;
  Object.assign(w, { st: 1, t: 0, lo: s, hi: s, done: new Set() });
  const x = w.x0 + w.c * s,
    z = w.z0 + w.e * s;
  if (!fest.chain) fest.chain = { rows: 0, kills: 0, X: 0, Z: 0, n: 0 };
  fest.chain.rows++;
  omen({ x: w.x0, z: w.z0, a: atan2(w.c, w.e), len: w.len, hw: FEST.half * 0.8, dur: max(s, w.len - s) / FEST.speed + 0.15 });
  emit('crackers', { at: jumps ? 'jumps' : 'lit', x, z, rows: fest.chain.rows, kills: 0 });
  return true;
}
function stepRows(dt) {
  let burning = false;
  for (const w of fest.rows) {
    w.t += dt;
    if (w.st === 2 && w.t > FEST.again && hypot(w.x0 + (w.c * w.len) / 2 - hero.x, w.z0 + (w.e * w.len) / 2 - hero.z) > 7)
      Object.assign(w, { st: 0, t: 0 });
    if (w.st !== 1) continue;
    burning = true;
    const k0 = kills,
      was = [w.lo, w.hi];
    w.lo = max(0, w.lo - dt * FEST.speed);
    w.hi = min(w.len, w.hi + dt * FEST.speed);
    [w.lo, w.hi].forEach((s, q) => {
      if (s === was[q]) return;
      const x = w.x0 + w.c * s,
        z = w.z0 + w.e * s,
        X = w.x0 + w.c * was[q],
        Z = w.z0 + w.e * was[q];
      by('crackers', () => cut(X, Z, x + 0.001, z + 0.001, FEST.half, 1e9, 6, 7));
      for (let n = 0; n < 3; n++)
        part(
          x + rr(-0.5, 0.5),
          rr(0.1, 0.6),
          z + rr(-0.5, 0.5),
          rr(-7, 7),
          rr(2, 8),
          rr(-7, 7),
          rr(0.2, 0.5),
          rr(0.05, 0.12),
          0,
          1.6,
          -9,
          7,
          4.6,
          1.5,
        );
      if (tick % 3 === 0) puff(x, 0.5, z, rr(-0.5, 0.5), rr(0.8, 1.8), rr(-0.5, 0.5), rr(1.2, 2.2), rr(0.8, 1.4), 0.9, 0.86, 0.84, 0.32);
      if (tick % 2 === 0) chip(x, 0.3, z, rr(-4, 4), rr(2, 6), rr(-4, 4), rr(0.3, 0.7), R());
      if (hypot(hero.x - x, hero.z - z) < FEST.half && !w.done.has('hero')) {
        w.done.add('hero');
        if (hero.dash <= 0) heavy(12, x, z, 2.5, 'cracker');
      }
      for (const h of w.houses)
        if (!w.done.has(h) && h.st === WHOLE && houseGap(h, x, z) < FEST.near) {
          w.done.add(h);
          town.ignite(h, x, z, true);
        }
    });
    if (fest.chain) {
      const n = kills - k0;
      fest.chain.kills += n;
      const s = R() < 0.5 ? w.lo : w.hi;
      fest.chain.X += (w.x0 + w.c * s) * n;
      fest.chain.Z += (w.z0 + w.e * s) * n;
      fest.chain.n += n;
    }
    for (const [q, end] of [
      [0, w.lo <= 0],
      [1, w.hi >= w.len],
    ])
      if (end && !w.done.has(q)) {
        w.done.add(q);
        for (const [v, s] of w.next[q]) lightRow(v, s, true);
      }
    if (w.lo <= 0 && w.hi >= w.len) Object.assign(w, { st: 2, t: 0 });
  }
  const f = fest.chain;
  if (!f || burning) return;
  fest.chain = null;
  if (f.n > 4) ringHit(f.X / f.n, f.Z / f.n, f.kills);
  if (f.kills > 100) weigh(f.kills > 400 ? 4 : 3);
  hero.hp = min(hero.max, hero.hp + min(8, f.kills * 0.02)); // as after a ring
  if (f.rows > 4) say('The whole street', `${f.kills} broken by one ring`);
  emit('crackers', { at: 'done', x: f.n ? f.X / f.n : hero.x, z: f.n ? f.Z / f.n : hero.z, rows: f.rows, kills: f.kills });
}

// a house full of rockets
on('housefire', (h) => {
  if (!festOn() || !h.rockets || state !== 'play') return;
  const g = giants.find(
    (g) => g.alive && !g.fall && g.mode !== 'rise' && hypot(g.x - h.x, g.z - h.z) < FEST.giant && run - (g.shotAt ?? -99) > FEST.every,
  );
  if (g) g.shotAt = run;
  fest.salvos.push({ h, t: 0, n: 0, g });
  emit('fireworks', { at: 'soon', x: h.x, z: h.z, h, g, wait: FEST.wait });
});
function stepRockets(dt) {
  for (let k = fest.salvos.length; k--;) {
    const q = fest.salvos[k],
      { h, g } = q;
    q.t += dt;
    if (q.t < FEST.wait) {
      if (tick % 4 === 0) puff(h.x + rr(-1, 1), h.h + 0.6, h.z + rr(-1, 1), 0, 2, 0, 1.4, 1, 0.9, 0.86, 0.84, 0.4);
      continue;
    }
    while (q.n < FEST.rockets && q.t > FEST.wait + q.n * 0.09) {
      if (!q.n) emit('fireworks', { at: 'up', x: h.x, z: h.z, h, g });
      const a = (q.n / FEST.rockets) * TAU + h.sd * 9,
        far = rr(9, FEST.reach - 6),
        X = h.x + cos(a) * far,
        Z = h.z + sin(a) * far,
        t = g ? [g.x + rr(-2, 2), g.z + rr(-2, 2)] : dense(X, Z, 9, 12) || [X, Z];
      shoot(h.x, h.z, clamp(t[0], 2 - HALF, HALF - 2), clamp(t[1], 2 - HALF, HALF - 2), g ? 1.1 + q.n * 0.03 : rr(1.2, 1.9), rr(13, 19), {
        r: 3.6 * blast(),
        d: 75 * power() * hpMul(),
        f: 12,
        col: COL[q.n % COL.length],
        gen: 1,
      });
      q.n++;
      fest.calm = run + 2.1;
    }
    if (q.n < FEST.rockets || q.t < FEST.wait + FEST.rockets * 0.09 + 0.9) continue;
    fest.salvos.splice(k, 1);
    if (g && g.alive && !g.fall && !(g.heart > 0) && !SAFE[g.mode] && !['kneel', 'up', 'rage', 'rise', 'stagger'].includes(g.mode)) {
      weigh(4);
      say('Fireworks!', 'the giant is on its knee');
      kneelGiant(g, 0, false);
    }
  }
}
function stepFest(dt) {
  if (!festOn()) return;
  stepRows(dt);
  stepRockets(dt);
}
// a ring that lights a row is no empty one, however few stand in it
const ringRows = (b) => {
  const l = new Map();
  for (const p of b.poly) {
    const t = fest.touch(p[0], p[1]);
    if (t && !l.has(t[0])) l.set(t[0], t[1]);
  }
  return l;
};
on('ring', (b) => !b.soft && festOn() && ringRows(b).size && (b.wet = 60), -90);
on('break', (b) => {
  if (!b.soft && festOn()) for (const [w, s] of ringRows(b)) lightRow(w, s);
});
on('blast', (b) => {
  if (!festOn() || !b || (b.r || 0) < 2 || run < fest.calm) return; // the rockets themselves light nothing: it would never end
  const t = fest.touch(b.x, b.z, b.r * 0.6);
  if (t) lightRow(t[0], t[1]);
});

nights['town-festival'] = {
  ...nights.town,
  name: 'The Festival',
  line: 'Rows of crackers lie in the streets. Light them with a ring.',
  over: 'The last rocket is up. It is quiet, and it smells of gunpowder.',
  tough: 1.24,
  rule: stepFest,
};
FACES.town = { id: 'festival', name: 'The Festival', line: 'Crackers lie in the streets. One ring can light them all.' };
MEET.unshift([
  'crackers',
  () => {
    const t = festOn() && run > 2 && fest.touch(hero.x, hero.z, 9);
    return t && { x: t[0].x0 + t[0].c * t[1], z: t[0].z0 + t[0].e * t[1], r: 2 };
  },
]);
