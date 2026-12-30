// ───────── the Pit in the rain. Two things are different, and they belong together:
//   Water   The rain fills the hollows of the ground. What is one sheet for the eye is one sheet for the sparks: a drawn ring that touches water sends them
//           through all of it, as far as the brush was full. Afterwards the hollow has boiled dry and fills again in some twenty seconds.
//           But the rain also washes the line away from its old end: it is a sixth shorter.
//   Bolts   Every 11 to 19 seconds lightning strikes what is tallest near the hero: a giant, a drum tower, a flag, a captain. Whoever carries a full brush is
//           the tallest himself: the red circle goes with him until shortly before. So he can carry the lightning to where he wants it.
//           It runs through the water as well, and there it hurts him. A giant whose foot stands in water falls to his knee.
//   storm.wet(x, z)            does water stand here?       storm.red(x, z)   will the next bolt run through here?
//   chainFrom(cells, far)      all water that hangs together with these cells, up to `far` metres on, the nearest first
//   sparks(cells, far, own)    sends sparks through it
// events: bolt { at: 'comes', x, z, wait, who } · bolt { at: 'strikes', x, z, y, who } · waterrun { own, x, z, cells } · waterdone { own, x, z, kills }
const RAIN = {
  line: 0.85, // round a block of the host it is just long enough
  first: 15,
  every: [19, 12], // at the beginning, and after five minutes
  sign: 2.4, // seconds between the red and the bolt
  lock: 0.8, // so long before it the circle stands still
  r: 4,
  near: 25, // metres round the hero in which it looks for the tallest
  speed: 26, // of the sparks, metres in a second
  far: [15, 22, 30, 42], // how far they run, by the embers on the brush
  share: [
    [0, 0.12],
    [60, 0.17],
    [180, 0.23],
    [330, 0.3],
  ], // prettier-ignore  how much of the ground is under water
  full: 9, // the rain fills a dry hollow again: after so many seconds two thirds of it
};
const RN = 128, // cells of a metre, the same as those of the army
  storm = {
    low: null, // how high the ground lies there, 0 to 1
    sorted: null,
    dry: new Float32Array(RN * RN), // boiled away
    deep: new Float32Array(RN * RN), // 0 none, about 1 a deep hollow
    redAt: new Uint8Array(RN * RN), // the next bolt runs through here
    best: new Float32Array(RN * RN),
    glow: new Float32Array(RN * RN), // sparks are here just now: 1, then less. Above 2: lightning
    level: 0,
    runs: [],
    bolt: null,
    next: 0,
    rain: 0,
    wet(x, z) {
      const X = clamp(x + 63.5, 0, RN - 1.001),
        Z = clamp(z + 63.5, 0, RN - 1.001),
        p = X | 0,
        q = Z | 0,
        u = X - p,
        v = Z - q,
        d = storm.deep,
        c = q * RN + p;
      return rainOn() && lerp(lerp(d[c], d[c + 1], u), lerp(d[c + RN], d[c + RN + 1], u), v) > 0.02;
    },
    red: (x, z) => rainOn() && storm.redAt[clampCell(x, z)] > 0 && storm.wet(x, z),
  };
const rainOn = () => faceOn?.id === 'rain' && place.id === 'pit';

// ── where the ground lies low: soft hollows, the trodden lanes between the fields of the host, never round the start or at the foot of the walls
function pitHollows() {
  const low = new Float32Array(RN * RN),
    dice = (x, z) => {
      const s = sin(x * 127.1 + z * 311.7) * 43758.5453;
      return s - floor(s);
    },
    soft = (x, z) => {
      const X = floor(x),
        Z = floor(z),
        u = smooth01(x - X),
        v = smooth01(z - Z);
      return lerp(lerp(dice(X, Z), dice(X + 1, Z), u), lerp(dice(X, Z + 1), dice(X + 1, Z + 1), u), v);
    },
    F = places.pit.field;
  for (let q = 0; q < RN; q++)
    for (let p = 0; p < RN; p++) {
      const x = p - 63.5,
        z = q - 63.5,
        lane = min(abs(x - Math.round(x / F) * F), abs(z - Math.round(z / F) * F));
      let h = 0.6 * soft(x / 10 + 40, z / 10 + 40) + 0.27 * soft(x / 4.3 + 90, z / 4.3 + 20) + 0.13 * soft(x / 2 + 7, z / 2 + 70);
      h -= 0.15 * smooth01((2.8 - lane) / 2.2) * (0.25 + 0.75 * soft(x / 15 + 11, z / 15 + 60));
      h += 0.6 * smooth01((8.5 - hypot(x, z - 4)) / 4) + 0.7 * smooth01((max(abs(x), abs(z)) - 59) / 3);
      for (const b of places.pit.boxes) h += 0.35 * smooth01((1.8 - hypot(max(0, abs(x - b[0]) - b[2]), max(0, abs(z - b[1]) - b[3]))) / 1.8);
      low[q * RN + p] = h;
    }
  storm.low = low;
  storm.sorted = Float32Array.from(low).sort();
}
const smooth01 = (t) => ((t = clamp(t, 0, 1)), t * t * (3 - 2 * t));
function fillHollows() {
  const { low, dry, deep, sorted } = storm;
  storm.level = sorted[(curve(RAIN.share, run) * sorted.length) | 0];
  for (let c = 0; c < low.length; c++) deep[c] = (storm.level - low[c] - dry[c]) * 9;
}
onArrive(() => {
  Object.assign(storm, { runs: [], bolt: null, next: RAIN.first, rain: 0 });
  if (!rainOn()) return;
  if (!storm.low) pitHollows();
  storm.dry.fill(0);
  storm.glow.fill(0);
  storm.redAt.fill(0);
  fillHollows();
});

// ── all water that hangs together
function chainFrom(from, far) {
  const { deep, best } = storm,
    list = [],
    rows = [[]]; // by half metres
  best.fill(1e9);
  for (const c of from)
    if (deep[c] > 0) {
      best[c] = 0;
      rows[0].push(c);
    }
  for (let r = 0; r < rows.length; r++)
    for (const c of rows[r] || []) {
      const d = best[c];
      if ((d * 2) | 0 ? ((d * 2) | 0) !== r : r) continue; // a shorter way was found meanwhile
      if (d > far) return list;
      if (c !== list[list.length - 1]) list.push(c);
      const p = c % RN,
        q = (c / RN) | 0;
      for (let b = max(0, q - 1); b <= min(RN - 1, q + 1); b++)
        for (let a = max(0, p - 1); a <= min(RN - 1, p + 1); a++) {
          const e = b * RN + a,
            n = d + (a !== p && b !== q ? 1.41 : 1);
          if (!(deep[e] > 0) || n >= best[e] - 0.01) continue;
          best[e] = n;
          (rows[(n * 2) | 0] ||= []).push(e);
        }
    }
  return list;
}
function wetCells(x, z, r, ok = () => true) {
  const l = [];
  for (let q = max(0, floor(z - r + 64)); q <= min(RN - 1, floor(z + r + 64)); q++)
    for (let p = max(0, floor(x - r + 64)); p <= min(RN - 1, floor(x + r + 64)); p++) {
      const X = p - 63.5,
        Z = q - 63.5;
      if (storm.deep[q * RN + p] > 0 && hypot(X - x, Z - z) < r && ok(X, Z)) l.push(q * RN + p);
    }
  return l;
}
// everybody who stands on this cell
function onCell(c, f) {
  for (let q = start[c], e = start[c + 1]; q < e; q++) {
    const i = order[q];
    if (i < nA && !dead[i] && cell[i] === c && st[i] !== 2) f(i);
  }
}
function sparks(from, far, own, ember = 0) {
  const list = chainFrom(from, far);
  if (list.length < 5) return null;
  const c = list[0],
    r = {
      own,
      ember,
      list,
      way: Float32Array.from(list, (c) => storm.best[c]),
      k: 0,
      t: 0,
      kills: 0,
      x: (c % RN) - 63.5,
      z: ((c / RN) | 0) - 63.5,
      X: 0,
      Z: 0,
      n: 0,
    };
  storm.runs.push(r);
  emit('waterrun', { own, x: r.x, z: r.z, cells: list.length });
  return r;
}
function stepSparks(dt) {
  for (let k = storm.runs.length; k--;) {
    const r = storm.runs[k],
      k0 = kills,
      a = r.k,
      dmg = 14 * hpMul() * 4.2 * power();
    r.t += dt;
    while (r.k < r.list.length && r.way[r.k] <= r.t * RAIN.speed) r.k++;
    cause = r.own ? 'ring' : 'storm';
    byRing = 1 + r.ember;
    for (let n = a; n < r.k; n++) {
      const c = r.list[n],
        x = (c % RN) - 63.5,
        z = ((c / RN) | 0) - 63.5;
      storm.glow[c] = r.own ? 1 : 3;
      storm.dry[c] = max(storm.dry[c], storm.level - storm.low[c] + 0.015 + 0.03 * R());
      onCell(c, (i) => {
        r.X += px[i];
        r.Z += pz[i];
        r.n++;
        hurt(i, st[i] === 1 ? dmg * (r.ember > 2 ? 1e5 : 4) : dmg * 14, rr(-2, 2), rr(-2, 2), 6);
      });
      if (n % 5 === 0) {
        const p = r.own ? [6, 3, 0.7] : [3.4, 4.4, 6];
        part(x + rr(-0.5, 0.5), 0.3, z + rr(-0.5, 0.5), rr(-1, 1), rr(3, 8), rr(-1, 1), rr(0.2, 0.5), rr(0.05, 0.1), 0, 1.5, -9, ...p);
      }
      if (n % 11 === 0) puff(x, 0.3, z, rr(-0.3, 0.3), rr(1, 2), rr(-0.3, 0.3), rr(1.4, 2.6), rr(0.8, 1.6), 0.86, 0.88, 0.9, 0.3);
    }
    byRing = false;
    cause = null;
    r.kills += kills - k0;
    // lightning in the water: get out, or be in the air when it comes past
    if (!r.own && !r.hero && r.k > a && storm.glow[clampCell(hero.x, hero.z)] > 2.9) {
      r.hero = true;
      if (hero.dash <= 0) heavy(16, r.x, r.z, 3, 'bolt');
    }
    if (r.k < r.list.length) continue;
    storm.runs.splice(k, 1);
    if (r.n && r.kills > 4 && typeof ringHit === 'function') ringHit(r.X / r.n, r.Z / r.n, r.kills);
    if (r.own && hero.alive) hero.hp = min(hero.max, hero.hp + min(6, r.kills * 0.02)); // as after a ring
    if (r.kills > 100) weigh(r.kills > 400 ? 4 : 3);
    emit('waterdone', { own: r.own, x: r.x, z: r.z, kills: r.kills });
  }
}
// a drawn ring at the water. `b.wet`: how many stand in it, so that a small ring there is no empty one (weapons/mistakes.js)
const ringWater = (b) => wetCells(b.cx, b.cz, b.R + 1.2, (x, z) => inRing(b.poly, x, z) || b.poly.some((p) => (p[0] - x) ** 2 + (p[1] - z) ** 2 < 1));
on(
  'ring',
  (b) => {
    if (b.soft || state !== 'play' || !rainOn()) return;
    b.wet = 0;
    for (const c of chainFrom(ringWater(b), RAIN.far[hero.ember || 0])) b.wet += max(0, start[c + 1] - start[c]);
  },
  -90,
);
on('break', (b) => {
  if (!b.soft && state === 'play' && rainOn()) sparks(ringWater(b), RAIN.far[b.ember || 0], true, b.ember || 0);
});

// ── lightning
// what is tallest near the hero: { who, x, z, y, at() }
function tallest() {
  const h = hero,
    far = (x, z) => hypot(x - h.x, z - h.z),
    me = { who: 'hero', y: 2, at: () => [h.x, h.z] };
  if (h.ember > 2) return me;
  const l = [];
  for (const g of giants) if (g.alive && !g.fall && g.mode !== 'rise') l.push({ who: 'giant', y: 11 * g.S, at: () => [g.x, g.z] });
  if (king.up && far(KING.x, KING.z) < 17) l.push({ who: 'statue', y: 14, at: () => [KING.x, KING.z + 4] });
  for (const w of places.pit.orders.drum.towers) if (w.state !== 'broken') l.push({ who: 'tower', y: 7, at: () => [w.x, w.z] });
  if (dir.captain) l.push({ who: 'captain', y: 5, at: () => (dir.captain ? [dir.captain.x, dir.captain.z] : null) });
  for (const f of hosts()) if (f.n > 30) l.push({ who: 'flag', y: 4.6, at: () => (f.gone ? null : [f.x, f.z]) });
  let b = null;
  for (const q of l) {
    const [x, z] = q.at();
    if (far(x, z) > RAIN.near || (b && (q.y < b.y || (q.y === b.y && far(x, z) > b.d)))) continue;
    b = q;
    b.d = far(x, z);
  }
  return b || me;
}
function callBolt() {
  const q = tallest(),
    [x, z] = q.at(),
    o = blowSoon({ x, z, r: RAIN.r, dur: RAIN.sign, by: 'bolt', f: boltStrikes });
  storm.bolt = { ...q, x, z, o };
  emit('bolt', { at: 'comes', x, z, wait: RAIN.sign, who: q.who });
}
function stepBolt() {
  const b = storm.bolt;
  if (!b) return;
  const left = b.o.dur - b.o.t;
  if (b.o.off) return void (storm.bolt = null);
  if (left > RAIN.lock) {
    const p = b.at();
    if (p) [b.x, b.z] = [b.o.x, b.o.z] = [lerp(b.x, p[0], 0.3), lerp(b.z, p[1], 0.3)];
  }
  // the water it will run through is red as well
  if (tick % 6 === 0) {
    storm.redAt.fill(0);
    for (const c of chainFrom(wetCells(b.x, b.z, RAIN.r), RAIN.far[3])) storm.redAt[c] = 1;
  }
}
function boltStrikes(o) {
  const b = storm.bolt || { who: 'hero', y: 2 },
    { x, z } = o;
  storm.bolt = null;
  storm.redAt.fill(0);
  if (state !== 'play') return;
  emit('bolt', { at: 'strikes', x, z, y: b.y, who: b.who });
  const water = wetCells(x, z, RAIN.r);
  by('storm', () => zone(x, z, RAIN.r + 0.5, 90 * hpMul() * power(), 12, 8));
  if (hypot(hero.x - x, hero.z - z) < RAIN.r - INSIDE) heavy(28, x, z, 6, 'bolt');
  for (const g of giants) if (g.alive && !g.fall && hypot(g.x - x, g.z - z) < RAIN.r + 2 * g.S) boltGiant(g);
  if (dir.captain && hypot(dir.captain.x - x, dir.captain.z - z) < RAIN.r) (openHim(3), cutHim(2));
  if (hypot(x - KING.x, z - KING.z) < 9 && king.up && king.t <= -9) {
    king.crack = min(0.6, king.crack + 0.2);
    if (king.awake) ((king.awake = false), (king.hurt = clk)); // it has gone through his neck
  }
  emit('trample', { x, z, r: 1.6 }); // towers, pines and horses fall
  if (water.length) sparks(water, RAIN.far[3], false);
  topple(x, z, RAIN.r * 2, 0.8);
  decal(x, z, 2.6, 0.7, 0, 0);
  for (let k = 0; k < 30; k++) part(x, 0.4, z, rr(-9, 9), rr(3, 11), rr(-9, 9), rr(0.3, 0.7), rr(0.06, 0.13), 0, 1.4, -14, 4, 4.6, 6);
  for (let k = 0; k < 5; k++) puff(x + rr(-1.5, 1.5), 0.5, z + rr(-1.5, 1.5), 0, 1.6, 0, 4, 1.8, 0.8, 0.82, 0.86, 0.4);
  weigh(3);
}
function boltGiant(g) {
  if (g.heart > 0 || SAFE[g.mode] || ['kneel', 'up', 'rage', 'rise', 'stagger'].includes(g.mode)) return;
  const wet = wetCells(g.x, g.z, 3 * g.S).length > 4;
  emit('giantbolt', { g, wet });
  if (wet) return kneelGiant(g, 0, false);
  const cut = g.blow && !g.blow.landed ? omens.indexOf(g.blow.sign) : -1;
  if (cut >= 0) omens.splice(cut, 1);
  g.blow = null;
  g.marks = [];
  goTo(g, 'stagger');
}

// ── every step of this night
function stepStorm(dt) {
  if (!rainOn()) return;
  storm.rain = min(1, storm.rain + dt / 5);
  weather.rain = storm.rain * lerp(1.1, 1.8, min(1, run / 200));
  line.max = min(line.max, lineFull() * RAIN.line);
  for (let c = 0; c < storm.glow.length; c++)
    if (storm.glow[c] > 0) storm.glow[c] = storm.glow[c] < 0.02 ? 0 : storm.glow[c] - dt * (storm.glow[c] > 2 ? 2.6 : 2);
  if (tick % 6 === 0) {
    const q = exp((-6 * dt) / RAIN.full);
    for (let c = 0; c < storm.dry.length; c++) storm.dry[c] *= q;
    fillHollows();
  }
  stepBolt();
  stepSparks(dt);
  if (storm.bolt || run < storm.next || still() || stage.on || dir.giantT > 0 || giants.some((g) => g.mode === 'rise' || g.heart > 0)) return;
  storm.next = run + lerp(...RAIN.every, min(1, run / 300)) * rr(0.8, 1.15);
  callBolt();
}
nights['pit-rain'] = {
  ...nights.pit,
  name: 'The Pit in the rain',
  line: 'The blast of your ring runs through water.',
  over: 'The rain stops. The water shines like gold.',
  bite: 1,
  tough: 1.12,
  has: ['sweeper', 'archer', 'guard'],
  later: ['guard'],
  rule: stepStorm,
  script: nights.pit.script
    .filter(([, what]) => what !== 'lesson')
    .map(([t, what, o]) => (what === 'lanterns' ? [t, t < 200 ? 'archers' : 'guards', { n: t < 200 ? 12 : 4 }] : [t, what, o])),
  escort: [
    [12, 'sweepers', { n: 3 }],
    [22, 'archers', { n: 12 }],
    [32, 'sweepers', { n: 4 }],
  ],
};
FACES.pit = { id: 'rain', name: 'The Pit in the rain', line: 'The blast of your ring runs through water. Lightning hits what is tallest.' };
// the first time: what water does, as soon as there is a crowd in it; what lightning does, while its circle is red
MEET.unshift(
  ['bolt', () => storm.bolt && storm.bolt.o.t < 0.9 && nearest([{ x: storm.bolt.x, z: storm.bolt.z, r: RAIN.r }])],
  [
    'pool',
    () => {
      if (!rainOn() || run < 3) return null;
      const l = wetCells(hero.x, hero.z, 14);
      if (chainFrom(l, 9).reduce((n, c) => n + start[c + 1] - start[c], 0) < 40) return null;
      return nearest(
        l.filter((c) => start[c + 1] > start[c]).map((c) => ({ x: (c % RN) - 63.5, z: ((c / RN) | 0) - 63.5 })),
        4,
      );
    },
  ],
);
