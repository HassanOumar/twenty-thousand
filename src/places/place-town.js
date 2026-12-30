// ───────── night 3: the Paper Town. Here are the rules of the place; its picture is in places/scenery-town.js
//   town.houses   [{ x, z, w, d: half its size, h: height, kind, st, t, … }]   st: WHOLE, BURNS, GONE, RETURNS; t = seconds since then
//   town.ignite(house, x, z)   sets it on fire at the corner nearest to (x, z); true if it caught
//   town.heat(x, z)            the burning house whose fire reaches this place, or null
//   town.streets  [{ x0, z0, x1, z1, w: half its width }]: long straight ways, for riders
//   events: 'housefire' and 'housefall' (the house)
// The rules: a ring that touches a house sets it on fire, many blasts next to it do so too. Fire eats a house in 9 seconds. It passes
// on to houses that stand close, and along the strings of lanterns that hang over the streets. Everything within `reach` of a burning
// wall burns too. What has burnt is open ground, until the paper unfolds again.
const WHOLE = 0,
  BURNS = 1,
  GONE = 2,
  RETURNS = 3;
const FIRE = { eat: 9, warn: 1.3, reach: 2.5, most: 16, back: 55 };
const town = (() => {
  // the same town every night: its own numbers of chance
  let s = 20250;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647,
    houses = [],
    trees = [],
    strings = [],
    poles = [],
    house = (x0, z0, x1, z1, h, kind = 'house') => {
      const o = { id: houses.length, x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: (x1 - x0) / 2, d: (z1 - z0) / 2, h, kind, sd: rnd(), next: [], st: WHOLE, t: 99, hot: 0, bx: 0, bz: 0 }; // prettier-ignore
      houses.push(o);
      return o;
    };
  // blocks between the streets. x and z have the same rhythm; the way through the middle is the widest
  const bands = [[-93, -81], [-75, -57], [-50.5, -32], [-25.5, -7], [7, 25.5], [32, 50.5], [57, 75], [81, 93]]; // prettier-ignore
  const plan = ['h2vh1hgh', '2y1vTyh2', 'hgy12hv1', '1T2ccyg2', '2hyccv1h', 'g12h1y2v', 'vyTg2h1y', '2h1v1hg2'];
  bands.forEach(([z0, z1], r) =>
    bands.forEach(([x0, x1], c) => {
      const k = plan[r][c],
        W = x1 - x0,
        E = z1 - z0,
        sx = c < 4 ? 1 : -1,
        sz = r < 4 ? 1 : -1; // towards the middle
      if (k === 'h' || k === '1') {
        const a = rnd() * 2,
          b = rnd() * 3;
        if (min(W, E) > 15) house(x0 + a, z0 + 1 + b, x1 - 1, z1 - 2.5 - rnd() * 2, 3 + rnd() * 0.8, 'hall');
        else house(x0 + 1, z0 + 1, x1 - 1, z1 - 1, 2.8);
      } else if (k === '2') {
        // two houses next to each other, a narrow way between them
        const m = x0 + W * (0.42 + rnd() * 0.16);
        house(x0, z0 + rnd() * 2, m - 1.4, z1 - 1 - rnd() * 3, 2.6 + rnd());
        house(m + 1.4, z0 + rnd() * 2, x1, z1 - 1 - rnd() * 3, 2.6 + rnd());
      } else if (k === 'v') {
        const m = z0 + E * (0.42 + rnd() * 0.16);
        house(x0 + rnd() * 2, z0, x1 - rnd() * 2, m - 1.5, 2.6 + rnd());
        house(x0 + rnd() * 3, m + 1.5, x1 - rnd() * 2, z1, 2.6 + rnd());
      } else if (k === 'y') {
        // a court with a gate in the south; soldiers sleep in it
        house(x0, z0, x1, z0 + 4.4, 3.2, 'hall');
        house(x0, z0 + 5.6, x0 + 4, z1 - 1, 2.4);
        house(x1 - 4, z0 + 5.6, x1, z1 - 1, 2.4);
        trees.push([x0 + W / 2 + 2.4, z0 + 8, 1]);
      } else if (k === 'T') {
        house(x0 + W / 2 - 4.2, z0 + E / 2 - 4.6, x0 + W / 2 + 4.2, z0 + E / 2 + 3.8, 8.5, 'tower');
        for (const q of [-1, 1]) trees.push([x0 + W / 2 + q * 7, z0 + E / 2 - q * 4, 1.2]);
      } else if (k === 'g') {
        house(x0 + W / 2 - 2.6, z0 + E / 2 - 2.6, x0 + W / 2 + 2.6, z0 + E / 2 + 2.6, 3, 'pavilion');
        for (let q = 0; q < 6; q++) {
          const a = q * 1.05 + rnd() * 0.5;
          trees.push([x0 + W / 2 + cos(a) * W * 0.38, z0 + E / 2 + sin(a) * E * 0.38, 0.8 + rnd() * 0.6]);
        }
      } else if (k === 'c') {
        // the corners of the great square: two houses that leave the middle open
        const ox = sx > 0 ? x0 : x1,
          oz = sz > 0 ? z0 : z1,
          box = (a, b, e, f, h, q) =>
            house(min(ox + sx * a, ox + sx * e), min(oz + sz * b, oz + sz * f), max(ox + sx * a, ox + sx * e), max(oz + sz * b, oz + sz * f), h, q);
        box(0, 0, 10.5, 5.6, 3, 'hall');
        box(0, 7.6, 5.4, 16, 2.7);
      }
    }),
  );
  // who stands close passes the fire on
  const gap = (a, b) => hypot(max(0, abs(a.x - b.x) - a.w - b.w), max(0, abs(a.z - b.z) - a.d - b.d));
  for (const a of houses) for (const b of houses) if (a !== b && gap(a, b) < 3.3) a.next.push([b, 0.3]);
  // strings of lanterns over the streets
  for (const a of houses)
    for (const b of houses) {
      if (a.id >= b.id || a.kind === 'pavilion' || b.kind === 'pavilion') continue;
      const g = gap(a, b);
      if (g < 5 || g > 9.5) continue;
      const alongX = abs(a.x - b.x) - a.w - b.w > 4,
        lo = alongX ? max(a.z - a.d, b.z - b.d) : max(a.x - a.w, b.x - b.w),
        hi = alongX ? min(a.z + a.d, b.z + b.d) : min(a.x + a.w, b.x + b.w);
      if (hi - lo < 4 || rnd() < 0.45) continue;
      const m = lerp(lo + 1.2, hi - 1.2, rnd()),
        q = alongX
          ? { ax: a.x + a.w * Math.sign(b.x - a.x), az: m, bx: b.x + b.w * Math.sign(a.x - b.x), bz: m }
          : { ax: m, az: a.z + a.d * Math.sign(b.z - a.z), bx: m, bz: b.z + b.d * Math.sign(a.z - b.z) };
      strings.push({ ...q, a, b, n: Math.round(g / 1.5), sd: rnd() });
      a.next.push([b, 0.4]);
      b.next.push([a, 0.4]);
    }
  for (const [x, z] of [[-28.7, -29], [28.7, -28], [-28.7, 28.5], [28.7, 28.5], [-53.7, 0], [53.7, 0], [0, -53.7], [0, 53.7], [-78, -54], [78, 54]]) poles.push({ x, z, t: 99 }); // prettier-ignore
  const streets = [];
  for (const [c, w] of [
    [-78, 3],
    [-53.7, 3.2],
    [-28.7, 3.2],
    [0, 7],
    [28.7, 3.2],
    [53.7, 3.2],
    [78, 3],
  ])
    // prettier-ignore
    streets.push({ x0: c, z0: -92, x1: c, z1: 92, w }, { x0: -92, z0: c, x1: 92, z1: c, w });
  // gates of honour over the wide streets: [x, z, 1 = stands along z]
  const gates = [[0, -41, 0], [0, 41, 0], [-41, 0, 1], [41, 0, 1]]; // prettier-ignore
  return { houses, trees, strings, poles, streets, gates, dirty: false, burning: 0 };
})();
// how far a place is from the walls of a house, 0 inside
const houseGap = (h, x, z) => hypot(max(0, abs(x - h.x) - h.w), max(0, abs(z - h.z) - h.d));

town.ignite = (h, x, z, sure) => {
  if (h.st !== WHOLE || (town.burning >= FIRE.most && !sure)) return false;
  h.st = BURNS;
  h.t = 0;
  h.hot = 0;
  h.bx = clamp(x, h.x - h.w, h.x + h.w);
  h.bz = clamp(z, h.z - h.d, h.z + h.d);
  h.far = 0; // the way the fire has to go
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) h.far = max(h.far, hypot(h.x + a * h.w - h.bx, h.z + b * h.d - h.bz)); // prettier-ignore
  h.eat = FIRE.eat * (0.75 + h.far * 0.022);
  town.burning++;
  snd.play?.('paperfire', { x: h.x, v: 0.8 });
  emit('housefire', h);
  return true;
};
// how far the fire of a house reaches beyond its walls just now: 0 while it only begins (then the ground warns), up to FIRE.reach
const fireReach = (h) => (h.st === BURNS && h.t > FIRE.warn ? FIRE.reach * min(1, (h.t - FIRE.warn) / 1.2) : 0);
town.heat = (x, z) => {
  for (const h of town.houses) {
    const r = fireReach(h);
    // only the part that already burns is hot
    if (r && houseGap(h, x, z) < r && hypot(x - h.bx, z - h.bz) < (h.t / h.eat) * h.far + 3) return h;
  }
  return null;
};
function fallHouse(h) {
  h.st = GONE;
  h.t = 0;
  town.burning--;
  town.dirty = true;
  for (let k = 0; k < 5; k++) decal(h.x + rr(-0.7, 0.7) * h.w, h.z + rr(-0.7, 0.7) * h.d, rr(2, 4), 0, 0.7, 1);
  for (let k = 0; k < 30; k++)
    part(h.x + rr(-h.w, h.w), rr(0.3, 2), h.z + rr(-h.d, h.d), rr(-3, 3), rr(3, 8), rr(-3, 3), rr(0.8, 1.8), rr(0.08, 0.16), 0, 1.6, 4, 7, 2.4, 0.5);
  snd.play?.('paperfall', { x: h.x, v: 0.9 });
  emit('housefall', h);
}

places.town = {
  name: 'The Paper Town',
  half: 96,
  army: 26000,
  start: [0, 0],
  style: { use: 'cut' },
  boxes: town.houses.map((h) => [h.x, h.z, h.w, h.d, h.h]),
  pillars: [
    ...town.poles.map((p) => [p.x, p.z, 0.8, 5]),
    ...town.trees.map((t) => [t[0], t[1], 0.35, 3]),
    ...town.gates.flatMap(([x, z, t]) => [-6.2, 6.2].map((q) => [x + (t ? 0 : q), z + (t ? q : 0), 0.5, 5])),
  ],
  ranks: townRanks,
};
// the paper houses as places/scenery-town.js folds them: walls, roofs of several sheets, each smaller than the one below
places.town.tall = (put) => {
  for (const [x, z, t] of town.gates) put(x, z, 7, 1.3, 5.4, t * (PI / 2), 3.6);
  town.houses.forEach((h, k) => {
    const [x, z] = places.town.boxes[k]; // far outside when it has burnt
    if (x > HALF) return;
    if (h.kind === 'pavilion') return put(x, z, 2.6, 2.6, 3.2, 0, 2);
    if (h.kind === 'tower') return [1, 0.76, 0.54].forEach((q, n) => put(x, z, h.w * q * 0.9 + 0.7, h.d * q * 0.9 + 0.7, 2.3 + n * 1.75));
    const y = h.h * 0.6,
      up = (0.34 + 0.05 * min(h.w, h.d)) * (h.kind === 'hall' ? 1.15 : 1),
      w = h.w > h.d ? 1 : 0.66,
      d = h.w > h.d ? 0.66 : 1;
    put(x, z, h.w + 0.6, h.d + 0.6, y);
    [[0.2, 1, 1], [-0.8, w, d], [-1.4, w * w, d * d]].forEach(([e, a, b], n) => put(x, z, h.w * a + e * (a === 1), h.d * b + e * (b === 1), y + up * (n + 1))); // prettier-ignore
  });
};
// soldiers sleep in ranks along the streets, in the courts and in what is left of the blocks
function townRanks() {
  const o = [],
    e = HALF - 2;
  for (let q = 0; q < 2.9 * e; q++) {
    const z = -e + q * 0.69;
    if (z > e) break;
    for (let p = 0; p < 3 * e; p++) {
      const x = -e + p * 0.66;
      if (x > e) break;
      const r = hypot(x, z);
      if (r < 12 || solid[clampCell(x, z)] || nearOb[clampCell(x, z)] >= 0) continue;
      // columns of 22 rows, a gap between them
      const a = floor((z + e) / 15.2),
        b = floor((x + e) / 13.1);
      if ((z + e) % 15.2 > 13.4 || (x + e) % 13.1 > 11.7 || (a * 5 + b * 3) % 7 === 0) continue;
      o.push([
        x,
        z,
        r * 0.85 + ((a * 13 + b * 29) % 11) * 1.6 + R() * 1.5,
        (x + e) % 13.1 < 0.66 && (z + e) % 15.2 > 7 && (z + e) % 15.2 < 7.7 ? 1 : 0,
      ]);
    }
  }
  o.sort((a, b) => a[2] - b[2]);
  return o;
}

onArrive(() => {
  if (place.id !== 'town') return;
  let gone = false;
  for (const h of town.houses) {
    gone ||= h.st === GONE || h.st === RETURNS;
    Object.assign(h, { st: WHOLE, t: -hypot(h.x, h.z) * 0.02, hot: 0 }); // the town unfolds from the middle outwards
  }
  for (const p of town.poles) p.t = 99;
  town.burning = 0;
  if (gone) raiseWalls();
});
function raiseWalls() {
  town.dirty = false;
  town.houses.forEach((h, k) => (place.boxes[k][0] = h.st === GONE || h.st === RETURNS ? 9999 : h.x)); // what has burnt stands nowhere
  walls();
}
on(
  'step',
  (dt) => {
    if (place.id !== 'town') return;
    const slowly = tick % 10 === 0;
    for (const h of town.houses) {
      h.t += dt;
      if (h.st === WHOLE) h.hot = max(0, h.hot - dt * 0.3);
      else if (h.st === BURNS) stepFire(h, dt, slowly);
      else if (h.st === GONE) {
        // it unfolds again when nobody important stands there
        if (h.t > FIRE.back + h.sd * 30 && houseGap(h, hero.x, hero.z) > 5 && !giantNear(h)) {
          h.st = RETURNS;
          h.t = 0;
        }
      } else {
        // the ground shows where it will stand, and everybody walks away from it
        if (slowly)
          near(h.x, h.z, hypot(h.w, h.d) + 1, (i, dx, dz) => {
            if (houseGap(h, px[i], pz[i]) > 0.6 || st[i] === 2) return;
            const side = h.w - abs(dx) < h.d - abs(dz);
            vx[i] += side ? Math.sign(dx) * 3 : 0;
            vz[i] += side ? 0 : Math.sign(dz) * 3;
            if (!st[i]) rouse(i);
          });
        if (h.t > 2.6) {
          h.st = WHOLE;
          h.t = 0;
          town.dirty = true;
          near(h.x, h.z, hypot(h.w, h.d), (i, dx, dz, d) => {
            if (houseGap(h, px[i], pz[i]) > 0 || st[i] === 2) return;
            vy[i] = rr(6, 9);
            vx[i] += (dx / d) * 8;
            vz[i] += (dz / d) * 8;
          });
          snd.play?.('unfold', { x: h.x, v: 0.6 });
        }
      }
    }
    for (const p of town.poles) p.t += dt;
    if (town.dirty) raiseWalls();
  },
  -5,
);
const giantNear = (h) => typeof giants !== 'undefined' && giants.some((g) => g.alive && houseGap(h, g.x, g.z) < (g.r || 4) + 2);
// he stands in the fire of a house: he burns for everybody to see, and two houses burn him no more than one
const burnt = { at: -99, long: 0, said: -99 };
on('reset', () => Object.assign(burnt, { at: -99, long: 0, said: -99 }));
function inFire(dt) {
  if (burnt.at === run) return;
  burnt.long = run - burnt.at < 0.5 ? burnt.long + dt : 0;
  burnt.at = run;
  hitHero(dt * 14, 'burning');
  for (let q = 0; q < 2; q++)
    part(hero.x + rr(-0.6, 0.6), rr(0.3, 1.7), hero.z + rr(-0.5, 0.5), rr(-1, 1), rr(3, 6), rr(-1, 1), rr(0.3, 0.6), rr(0.14, 0.28), 0, 1.5, 3, 7, 2.4, 0.5);
  if (burnt.long < 0.3 || run - burnt.said < 25) return;
  burnt.said = run;
  say('You are burning', 'get off the orange ground');
}
function stepFire(h, dt, slowly) {
  const reach = fireReach(h),
    front = (h.t / h.eat) * h.far + 1.5;
  if (hero.alive && reach && houseGap(h, hero.x, hero.z) < reach - 0.25 && hypot(hero.x - h.bx, hero.z - h.bz) < front + 1.5) inFire(dt);
  if (slowly) {
    if (reach) {
      const dmg = 6.5 * hpMul();
      near(h.x, h.z, hypot(h.w, h.d) + reach, (i, dx, dz, d) => {
        if (st[i] === 2 || py[i] > 1.5 || houseGap(h, px[i], pz[i]) > reach || hypot(px[i] - h.bx, pz[i] - h.bz) > front + 1.5) return;
        hurt(i, dmg, (dx / d) * 1.5, (dz / d) * 1.5, 0.5);
      });
    }
    // it passes on
    if (h.t > 3.6) for (const [b, p] of h.next) if (b.st === WHOLE && R() < p / 6) town.ignite(b, h.x, h.z);
  }
  if (h.t >= h.eat) fallHouse(h);
}
// what sets a house on fire: many blasts next to it, or one ring that touches it
on('blast', (b) => {
  if (place.id !== 'town') return;
  for (const h of town.houses)
    if (h.st === WHOLE && houseGap(h, b.x, b.z) < b.r * 0.8) {
      h.hot += b.r * 0.32;
      if (h.hot > 4) town.ignite(h, b.x, b.z);
    }
});
on('ringblast', (b) => {
  if (place.id !== 'town') return;
  for (const h of town.houses) {
    if (h.st !== WHOLE || hypot(h.x - b.cx, h.z - b.cz) > b.R + h.w + h.d) continue;
    let best = 1.1,
      q = null;
    for (const p of b.poly) {
      const g = houseGap(h, p[0], p[1]);
      if (g < best) {
        best = g;
        q = p;
      }
    }
    if (q) town.ignite(h, q[0], q[1]);
  }
  for (const p of town.poles) if (p.t > 30 && inRing(b.poly, p.x, p.z)) freeLanterns(p);
});
// a giant steps on a house: it is pressed flat
on('trample', (b) => {
  if (place.id !== 'town') return;
  for (const h of town.houses)
    if (h.st < GONE && houseGap(h, b.x, b.z) < b.r * 0.45) {
      if (h.st === WHOLE) town.burning++; // fallHouse takes one off
      fallHouse(h);
    }
});
// a ring round a lantern pole: its lanterns fly up and come down as fire on the crowd
function freeLanterns(p) {
  p.t = 0;
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * TAU + rr(-0.2, 0.2),
      t = dense(p.x + cos(a) * 11, p.z + sin(a) * 11, 6, 8) || [p.x + cos(a) * 12, p.z + sin(a) * 12];
    shoot(p.x, p.z, t[0], t[1], rr(1.4, 2.4), rr(9, 14), { r: 3 * blast(), d: 40 * power() * hpMul(), f: 10, col: COL[k % 2], gen: 1 });
  }
  snd.play?.('lanterns', { x: p.x, v: 1 });
}

// ───────── once in the night a whole street burns down like a fuse: a spark runs along it, and to its left and right the houses go up.
// First the street shows red. What stands in it is gone afterwards, and where the houses were is open ground.
const FUSE = { warn: 3.4, speed: 9.5, before: 62, after: 42 };
const blaze = { t: -1, s: 0, len: 0 }; // the spark is at (x + c s, z + e s)
function lightFuse() {
  if (place.id !== 'town' || blaze.t >= 0) return;
  // the nearest street that he is not standing in; the spark comes from the side where there is more of it
  let best = null,
    bd = 1e9;
  for (const s of town.streets) {
    const up = s.x0 === s.x1,
      d = up ? abs(hero.x - s.x0) : abs(hero.z - s.z0),
      q = abs(d - 12) + (s.w > 5 ? 9 : 0) + (up ? 0 : 5);
    if (q < bd) ((bd = q), (best = s));
  }
  const up = best.x0 === best.x1,
    at = up ? hero.z : hero.x,
    dir = at > 0 ? 1 : -1, // from the far side towards him and on
    a0 = clamp(at - dir * FUSE.before, -88, 88),
    a1 = clamp(at + dir * FUSE.after, -88, 88);
  Object.assign(blaze, {
    t: 0,
    s: 0,
    len: abs(a1 - a0),
    w: best.w,
    x: up ? best.x0 : a0,
    z: up ? a0 : best.z0,
    c: up ? 0 : dir,
    e: up ? dir : 0,
    done: new Set(),
  });
  omen({ x: blaze.x, z: blaze.z, a: atan2(blaze.c, blaze.e), len: blaze.len, hw: blaze.w, dur: FUSE.warn });
  say('The street will burn', 'get out of it');
  emit('fuse', { at: 'laid', wait: FUSE.warn });
}
places.town.moment = lightFuse;
onArrive(() => (blaze.t = -1));
on('place', () => (blaze.t = -1));
on('step', (dt) => {
  if (blaze.t < 0 || place.id !== 'town') return;
  const f = blaze,
    was = f.t;
  f.t += dt;
  const run = f.t - FUSE.warn;
  if (run < 0) {
    if (run > -1.6) lookAlso(f.x, 3, f.z);
    return;
  }
  if (was < FUSE.warn) {
    emit('fuse', { at: 'lit', wait: f.len / FUSE.speed });
  }
  const s0 = f.s;
  f.s = min(f.len, run * FUSE.speed);
  const x = f.x + f.c * f.s,
    z = f.z + f.e * f.s;
  if (run < 3.2 || hypot(x - hero.x, z - hero.z) < 26) lookAlso(clamp(x, hero.x - 60, hero.x + 60), 3, clamp(z, hero.z - 60, hero.z + 60));
  // the spark, and the wall of fire behind it
  for (let q = 0; q < 3; q++)
    part(x + rr(-0.4, 0.4), rr(0.2, 1), z + rr(-0.4, 0.4), rr(-6, 6), rr(3, 9), rr(-6, 6), rr(0.3, 0.7), rr(0.08, 0.16), 0, 1.6, 8, 9, 5, 1.4);
  if (floor(s0 / 2.4) !== floor(f.s / 2.4)) {
    const o = rr(-0.5, 0.5) * f.w,
      n = floor(f.s / 2.4);
    if (n % 3 === 0) explode(x + f.e * o, z + f.c * o, f.w * 0.8 + 0.4, 60 * hpMul() * power(), 12, COL[(n / 3) % 2], 2);
    decal(x, z, f.w * rr(0.7, 1), 0, 0.8, 1);
    for (let q = 0; q < 9; q++)
      part(
        x + rr(-1, 1) * f.w,
        rr(0.2, 0.8),
        z + rr(-1, 1) * f.w,
        rr(-1, 1),
        rr(1.5, 4),
        rr(-1, 1),
        rr(0.7, 1.6),
        rr(0.25, 0.5),
        2,
        1.2,
        -2,
        7,
        2.4,
        0.5,
      );
    cut(f.x + f.c * s0, f.z + f.e * s0, x, z, f.w + 0.6, 1e9, 6, 8);
    if (abs((hero.x - x) * f.e + (hero.z - z) * f.c) < f.w && abs((hero.x - x) * f.c + (hero.z - z) * f.e) < 3 && hero.dash <= 0) hitHero(24, 'fire');
  }
  for (const h of town.houses) {
    if (f.done.has(h.id) || houseGap(h, x, z) > f.w + 2.4) continue;
    f.done.add(h.id);
    if (!town.ignite(h, x, z, true)) continue;
    h.eat *= 0.62; // it goes up fast
    for (let q = 0; q < 14; q++)
      part(h.bx + rr(-2, 2), rr(0.5, h.h), h.bz + rr(-2, 2), rr(-3, 3), rr(4, 9), rr(-3, 3), rr(0.6, 1.3), rr(0.1, 0.2), 0, 1.5, 3, 7, 2.4, 0.5);
  }
  for (const p of town.poles) if (p.t > 30 && hypot(p.x - x, p.z - z) < f.w + 2) freeLanterns(p);
  if (f.s >= f.len) {
    f.t = -1;
    explode(x, z, 9, 90 * hpMul() * power(), 16, COL[1], 0);
    emit('fuse', { at: 'out' });
  }
});
