// ───────── how well a ring is drawn. The better, the further it reaches, the more jade it gives, and one short word says why:
//   three embers and 120 or more inside: the blast runs on twice, into the neighbours; further for every whole block inside. This is the great harvest.
//                              Without embers those outside only fall on their backs (weapons/weight.js)
//   a whole block inside       harder, more jade
//   a round shape              the fire reaches further all round
//   several in a row           without losing more than a scratch of health in between: each one is stronger than the one before
//   strike, dash, ring       a heavy blow that breaks somebody and a dash through soldiers or through a blow, both within the last six seconds: b.three
//   400 and more in one blow   a feast: all colours, half a second of slow motion, a wave through the whole army (`feast`)
// It is judged when the line closes, before the upgrades (weapons/ringcraft.js) change the shape. b.whole, b.round, b.row, b.words stay on the ring for everybody else.
const row = { n: 0, lost: 0, hp: 0 }; // rings in a row, health lost since the last one
const RUNON = { least: 120, far: 4.5, more: 4 }; // so many inside; metres of the first wave and of the second one beyond it
const ROW = { least: 40, scratch: 7, most: 8 }; // a ring counts from 40 broken; the row ends with the 8th health point lost
// small rings one after the other, nothing else in between: the crowd knows them by now, and from the fourth on each reaches less far. A dash
// through somebody, a larger ring or a few seconds without one, and the next is as strong as ever
const SAME = { small: 7.5, sec: 9, free: 3, less: 0.45, most: 1.8, n: 0, t: -99 };
on('reset', () => Object.assign(SAME, { n: 0, t: -99 }));
on('through', () => (SAME.n = 0));
let feast = null, // { x, z, r, t }: the wave of a great ring
  hush = { t: 0, k: 1 }; // slow motion: so many seconds on the clock of the player, so slow

// how many whole blocks are inside: sleeping ones and those that stand on the board. A leftover of less than 40 is no block
function blocksIn(b) {
  const all = new Map();
  near(b.cx, b.cz, b.R + 13, (i) => {
    const k = st[i] === 1 ? -fm[i] : st[i] ? 0 : squad[i];
    if (!k) return;
    let q = all.get(k);
    if (!q) all.set(k, (q = [0, 0]));
    q[0]++;
    if (inRing(b.poly, px[i], pz[i])) q[1]++;
  });
  let n = 0;
  for (const [a, i] of all.values()) if (i >= 40 && i > a * 0.85) n++;
  return n;
}
// 1 = a circle, 0.79 = a square. Measured on every second metre, so that a trembling hand costs nothing
function roundness(b) {
  const p = dots(b.poly, max(1, b.len / 24));
  let l = 0;
  for (let k = 0; k < p.length; k++) l += hypot(p[k][0] - p[(k + 1) % p.length][0], p[k][1] - p[(k + 1) % p.length][1]);
  return (4 * PI * b.area) / (l * l);
}
// what he did lately, for `three`: the second of his last heavy blow and of his last dash that went through something
const lately = { blow: -99, dash: -99, met: 0 };
on('struck', (s) => s.heavy && s.broken && (lately.blow = run));
on('through', () => (lately.dash = run));
on('step', () => {
  const h = hero;
  if (h.dash > 0) lately.met = max(lately.met, h.cont || 0);
  else if (lately.met) {
    if (lately.met > 2) lately.dash = run;
    lately.met = 0;
  }
});
on('reset', () => Object.assign(lately, { blow: -99, dash: -99, met: 0 }));
const grow = (b, m) => {
  b.poly = widen(b.poly, m);
  b.R += m * 1.2;
};
on(
  'ring',
  (b) => {
    if (b.soft || state === 'title') return;
    b.whole = blocksIn(b);
    b.round = b.area > 40 && roundness(b) > 0.87;
    b.row = min(ROW.most, row.n);
    SAME.n = b.R < SAME.small && run - SAME.t < SAME.sec ? SAME.n + 1 : 0;
    SAME.t = run;
    b.three = run - lately.blow < 6 && run - lately.dash < 6 && countIn(b.poly, b.cx, b.cz, b.R) >= FAULT.few;
    if (b.three) {
      lately.blow = lately.dash = -99;
      grow(b, 2.2);
      b.mul *= 1.25;
      emit('three', { b });
    }
    grow(b, 0.6 + (b.round ? 1 : 0) + 0.35 * b.row + shop.adds('wide')); // those who stand on the line itself are always caught
    if (SAME.n > SAME.free) grow(b, -min(SAME.most, SAME.less * (SAME.n - SAME.free)));
    b.mul *= 1 + 0.2 * b.whole + (b.round ? 0.15 : 0) + 0.08 * b.row;
  },
  -20,
);
// after everything that changes the shape
on(
  'ring',
  (b) => {
    if (b.soft) return;
    b.n = countIn(b.poly, b.cx, b.cz, b.R);
    b.great = b.n > 350;
  },
  30,
);
function slowly(sec, k) {
  hush.t = max(hush.t, sec);
  hush.k = k;
}
// ── one drawn ring and everything that comes out of it (second blasts, falling rings, linked rings, the blast that runs on) count as one.
// When all of it is over, `ringdone` { b, kills } tells the whole sum; until then it stands in b.sum
let ringNow = null; // the drawn ring in whose name things happen just now; later() carries it on, makeRing() keeps it as `from`
let goingOn = []; // drawn rings whose sum may still grow
function ofRing(b, f) {
  const was = ringNow;
  ringNow = b;
  f();
  ringNow = was;
}
on('ringblast', (b) => {
  if (state !== 'play') return;
  const o = b.soft ? b.from : b;
  if (!o) return;
  if (!b.soft) goingOn.push(b);
  o.sum = (o.sum || 0) + b.kills;
  o.quiet = 0;
}, -40);
on('step', (dt) => {
  for (let k = goingOn.length; k--; ) {
    const b = goingOn[k];
    if ((b.quiet += dt) < 1.8) continue;
    goingOn.splice(k, 1);
    emit('ringdone', { b, kills: b.sum });
  }
});
// the night ends in the middle of a ring: it counts all the same
on('end', () => {
  for (const b of goingOn) emit('ringdone', { b, kills: b.sum });
  goingOn = [];
}, -90);
on('reset', () => {
  goingOn = [];
  ringNow = null;
}, -60);

const COUNT = ['', 'A', 'Two', 'Three', 'Four', 'Five', 'Six'];
on(
  'ringblast',
  (b) => {
    if (b.soft || state !== 'play') return;
    if (b.kills >= ROW.least) {
      row.n++;
      row.lost = 0;
    }
    b.row = b.kills >= ROW.least ? row.n : 0;
    // what is said above the number, the best thing first (pages/words.js)
    const w = [];
    if (b.three && b.kills >= ROW.least) w.push('Strike, dash, ring!');
    if (b.whole) w.push((COUNT[b.whole] || b.whole) + (b.whole > 1 ? ' whole blocks' : ' whole block'));
    if (b.round && b.kills >= ROW.least) w.push('Very round');
    if (b.row > 1) w.push(b.row + ' in a row');
    b.words = w.length > 2 ? [w[0], w[2]] : w;
    if (b.row > 1) snd.play?.('row', { r: b.row, x: b.cx });
    // the blast runs on, across the lane and into the neighbours
    if (b.ember > 2 && b.n >= RUNON.least)
      ofRing(b, () => {
        const far = RUNON.far + 2 * min(3, b.whole);
        for (const [t, m] of [[0.22, far], [0.44, far + RUNON.more]])
          later(t, () => {
            // without a flood of its own (washed): the shape that was drawn stays on the paper
            const q = makeRing(widen(b.poly, m), { soft: true, mul: 1, dur: 0.1, pig: b.pig, by: 'whole', washed: true });
            if (q) for (const [x, z] of dots(q.poly, 2.2)) stain(x + rr(-0.6, 0.6), z + rr(-0.6, 0.6), rr(0.4, 1.1), b.pig || 'gold', 0.6);
          });
      });
    // more jade: a handful of large stones out of the middle
    const share = min(1, 0.15 * b.whole + (b.round ? 0.15 : 0) + (b.three ? 0.35 : 0) + 0.08 * max(0, b.row - 1)),
      n = share && b.kills >= ROW.least ? 4 + min(8, (share * 10) | 0) : 0;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + R(),
        v = rr(5, 9);
      if (gems.length < 430) gems.push({ x: b.cx, z: b.cz, y: 1.2, v: (b.kills * share) / n, s: 1.5, g: 0, vx: cos(a) * v, vz: sin(a) * v, t: 0 });
    }
    if (b.kills >= 400) startFeast(b);
  },
  -30,
);
on('step', () => {
  // the row lives as long as nobody gets at the hero
  const h = hero.hp;
  if (h < row.hp) row.lost += row.hp - h;
  row.hp = h;
  if (row.lost > ROW.scratch) row.n = row.lost = 0;
});
on('reset', () => {
  Object.assign(row, { n: 0, lost: 0, hp: hero.hp });
  feast = null;
  hush.t = 0;
});

// ── the feast
const FEAST = { slow: 0.5, v: 46, far: 130 }; // seconds of slow motion on the clock of the player, speed of the wave, how far it runs
function startFeast(b) {
  feast = { x: b.cx, z: b.cz, r: b.R, t: 0 };
  if (shownSlow(b)) slowly(FEAST.slow, SHOWN.pace);
  hero.inv = max(hero.inv, 0.5);
  snd.play?.('feast', { x: b.cx });
  emit('feast', { n: b.kills, b });
  // all five pigments fly out of the shape that was drawn and soak into the paper
  const n = clamp((b.len / 1.1) | 0, 20, 60);
  for (let k = 0; k < n; k++) {
    const [x, z] = along(b, (k / n) * b.len),
      l = hypot(x - b.cx, z - b.cz) || 1,
      dx = (x - b.cx) / l,
      dz = (z - b.cz) / l,
      pig = pigNames[k % 5],
      c = pigment(pig),
      f = rr(3, 9);
    for (let q = 0; q < 3; q++) part(x, 0.6, z, dx * (5 + 4 * q), 8 + 3 * q, dz * (5 + 4 * q), rr(0.9, 1.5), 0.15, 0, 1.4, 11, c[0] * 5 + 0.3, c[1] * 5 + 0.3, c[2] * 5 + 0.3);
    stain(x + dx * f, z + dz * f, rr(0.5, 1.7), pig, 0.75);
    stain(x + dx * f * 0.4, z + dz * f * 0.4, rr(0.8, 1.6), pig, 0.55);
  }
  for (let k = 0; k < 5; k++) later(0.09 * k, () => ring3(b.cx, b.cz, b.R + 7 + 5 * k, 0.9, pigment(pigNames[k]), 0.45));
}
// runs outward through everybody who stands: they hop, those near stagger
on(
  'step',
  (dt) => {
    if (hush.t > 0 && state === 'play') {
      hush.t -= dt / max(0.1, hush.k); // not `slow`: weapons/ring.js has just set it back to 1, and everything stayed slow two or three times too long
      slow = min(slow, hush.k);
    }
    const f = feast;
    if (!f) return;
    f.t += dt;
    const r0 = f.r,
      r1 = (f.r += FEAST.v * dt),
      a = r0 * r0,
      b = r1 * r1,
      k = 1 - f.t * 0.3;
    for (let i = 0; i < nA; i++) {
      const dx = px[i] - f.x,
        dz = pz[i] - f.z,
        d = dx * dx + dz * dz;
      if (d < a || d >= b || st[i] !== 1 || dead[i] || py[i] > 0.2) continue;
      vy[i] = max(vy[i], (3.2 + sd[i]) * k + 1.2);
      py[i] = max(py[i], 0.05);
      if (r1 < 34) stun(i, 0.9);
    }
    if (f.r > FEAST.far) feast = null;
  },
  10,
);
