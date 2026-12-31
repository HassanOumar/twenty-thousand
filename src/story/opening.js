// ───────── the opening, told in seven pictures (the third in three steps) and not more than 55 seconds: who my master was, what he taught me, who took him and all colours, and what
// stands in the way. Five places lie on the way to the hall: that comes with the memory after the first lost night (story/memories.js).
// One long scroll: the village left, the hill with the master at x = 9, a crack in the ground at x = 3.2. Deep below it lies the cave with the made world.
const CRACK = 3.2;
const SOIL = Array.from({ length: 81 }, (_, k) => [20 - k * 0.425, -10.2 + 0.42 * sin(k * 0.5) + 0.3 * sin(k * 1.13 + 1) + 0.12 * sin(k * 2.3)]);
// the village and the hill above the ground
const VILLAGE = [
  // x, y, size, roof, floors
  [-7.4, -1.75, 1.5, 'indigo', 1],
  [-5.6, -1.55, 1.9, 'malachite', 2],
  [-3.6, -1.85, 1.6, 'vermilion', 1],
  [-1.7, -1.6, 2.1, 'indigo', 2],
  [0.6, -1.85, 1.7, 'rose', 1],
  [-4.5, -2.55, 1.7, 'gold', 1],
  [-0.7, -2.6, 1.8, 'malachite', 1],
];
const GROUND = [
  [-14, -2.3],
  [-9, -2.45],
  [-5, -2.75],
  [-1, -2.85],
  [2, -2.7],
  [3.2, -2.62],
  [5, -2.4],
  [7, -2.12],
  [9, -2.05],
  [11.4, -2.2],
  [14, -2.8],
  [20, -3.4],
];
// all that f paints, thin: so whole things come one after the other, never a roof without its walls. a: 0 to 1
function faint(P, a, f) {
  if (a <= 0) return;
  if (a >= 1) return f();
  const { fill, stroke, glow, dot } = P,
    thin = (g) => (p, o = {}) => g(p, { ...o, a: (o.a ?? 1) * a, a2: (o.a2 ?? o.a ?? 1) * a, key: (o.key ?? 0.5) * a });
  Object.assign(P, { fill: thin(fill), stroke: thin(stroke), glow: (x, y, r, c, k = 1) => glow(x, y, r, c, k * a), dot: (x, y, rx, ry, c, k = 1, g) => dot(x, y, rx, ry, c, k * a, g) });
  f();
  Object.assign(P, { fill, stroke, glow, dot });
}
// a crack in the ground: dark, narrow at the bottom, a soft light in it
const TORN = way('-.5 .05, -.27 -.07, -.34 -.17, -.13 -.29, -.22 -.41, -.01 -.55, -.1 -.67, .07 -.8, .04 -1, .16 -.79, .05 -.66, .18 -.53, .02 -.4, .17 -.27, .06 -.16, .3 -.06, .5 .04');
function plainCrack(P, x, y, w, h, light, cols) {
  P.push(x, y, 0, w, h);
  P.fill(TORN, { ink: 2.4, key: 0.6, body: 0, pure: true, tint: cols.map((c, k) => [0, -0.16 - 0.15 * k, 0.34, 0.17, c, 0.62 * light, 1, 'add']) });
  P.pop();
  P.glow(x, y - 0.1, w * 1.1, cols[0], 0.22 * light);
}
// back(colour, x): how much of a colour is there at x (0 to 1); without it everything has its colours
function village(P, t, o = {}) {
  const { part = 1, lit = 0, crack = 0, people = 1, look = 0, back = () => 1, bare = 0 } = o, // bare: the plum tree has lost its flowers
    comes = (a, f) => faint(P, ramp(a, a + 0.14, part), f);
  comes(0, () => {
    P.layer(0.3);
    cast.hills(P, 4, -9, 6, -1.2, 3.6, { ink: 0.22, line: 0.035, lineA: 0.55, col: 'indigo', k: 0.35 * back('indigo', -2) });
    cast.hills(P, 9, 0, 14, -1.4, 2.8, { ink: 0.2, line: 0.03, lineA: 0.5, col: 'indigo', k: 0.3 * back('indigo', 7) });
  });
  comes(0.08, () => {
    P.layer(0.55);
    cast.hills(P, 6, -12, 3, -1.7, 2.5, { ink: 0.42, col: 'malachite', k: 0.6 * back('malachite', -5) });
    cast.hills(P, 2, 1, 15, -2, 2.1, { ink: 0.38, col: 'malachite', k: 0.55 * back('malachite', 9) });
  });
  P.layer(1);
  comes(0, () => {
    // the back row of houses stands on a bank
    const bank = cast.keep('bank', () => P.curve(way('-14 -2.2, -9 -2.1, -7.4 -2.04, -5.6 -1.86, -3.6 -2.1, -1.7 -1.9, .6 -2.12, 1.6 -2.36, 2.5 -2.9'), false, 4));
    P.fill(cast.keep('bankfill', () => [...bank, [2.5, -4], [-14, -4]]), { col: 'clay', k: 0.35 * back('clay', 0), ink: 0.1, ink2: 0.5, key: 0, body: 0 });
    P.stroke(bank, { w: 0.05, raw: true, dry: 0.6, even: 0.4, seed: 8 });
    P.fill(
      cast.keep('groundfill', () => [...P.curve(GROUND, false, 6), ...SOIL]),
      { col: 'clay', k: 0.35 * back('clay', 0), ink: 0.12, ink2: 1.1, key: 0, body: 0 },
    );
    // held upright one sees far below: there the earth goes on
    if (P.h > 6) P.fill(cast.keep('groundbelow', () => way('-34 -9.2, 34 -9.2, 34 -50, -34 -50')), { col: 'clay', k: 0.35 * back('clay', 0), ink: 1.05, ink2: 1.5, key: 0, body: 0 });
    P.stroke(
      cast.keep('groundline', () => P.curve(GROUND, false, 6).map((q, k) => [q[0], q[1], 0.6 + 0.5 * cast.rnd(k >> 2, 7)])),
      { w: 0.09, raw: true, dry: 0.55, even: 0.5 },
    );
  });
  comes(0.16, () => {
    for (const [x, y, s, seed] of [
      [-8.7, -2.2, 1.7, 2],
      [2.0, -2.5, 1.5, 5],
      [12.6, -2.3, 2.2, 8],
    ])
      cast.pine(P, x, y, s, { col: 'malachite', k: 0.8 * back('malachite', x), seed, sway: 0.02 * sin(t + seed) });
    // the plum tree near the hill; it only flowers where there is rose
    cast.plum(P, 4.75, -2.6, 1.15, { open: bare ? 0 : back('rose', 4.75), k: back('rose', 4.75), sway: 0.05 * sin(t) });
  });
  VILLAGE.forEach(([x, y, s, col, floors], k) =>
    comes(0.24 + k * 0.07, () => cast.house(P, x, y - 0.35, s, { col, k: 0.75 * back(col, x), floors, lit: o.back ? lit * back('gold', x) : lit, turn: k % 2 ? 1 : -1 })),
  );
  // lanterns on strings from roof to roof
  comes(0.8, () =>
    [
      [-6.6, 0.35, -2.9, 0.1],
      [-2.7, 0.2, 1.4, -0.1],
    ].forEach(([x0, y0, x1, y1], j) => {
      const mid = [(x0 + x1) / 2, (y0 + y1) / 2 - 0.45];
      P.stroke(
        cast.keep('string' + j, () => [[x0, y0], mid, [x1, y1]]),
        { w: 0.02, dry: 0.1 },
      );
      for (let k = 1; k < 5; k++) {
        const u = k / 5,
          X = lerp(lerp(x0, mid[0], u), lerp(mid[0], x1, u), u),
          Y = lerp(lerp(y0, mid[1], u), lerp(mid[1], y1, u), u),
          col = k % 2 ? 'red' : 'gold',
          b = back(col, X);
        cast.lantern(P, X, Y - 0.2, 0.8, { lit: lit * b, k: b, sway: 0.08 * sin(t * 1.4 + k + j), col });
      }
    }),
  );
  // people, small. They look up when there is something to see
  if (people > 0.05) comes(0.86, () => cast.crowd(P, -6.9, 2.1, (x) => -3.02 + 0.03 * (x + 7), 0.68, { n: 14, look: max(0, look), cheer: o.cheer || 0, seed: 4, t }));
  if (crack > 0) plainCrack(P, CRACK, -2.62, 1.3 * crack, 3.4 * crack, o.light ?? 0, o.crackCols || ['fire']);
}
// what lies under the village: layers of earth, roots, stones
const LAYERS = [-3.5, -4.7, -6.0, -7.4, -8.7];
function earth(P) {
  LAYERS.forEach((y, j) =>
    P.stroke(
      cast.keep('layer' + j, () =>
        Array.from({ length: 49 }, (_, k) => {
          const x = -13 + k * 0.7;
          return [x, y + 0.3 * sin(k * 0.34 + j * 2) + 0.12 * sin(k * 0.9 + j), 0.5 + 0.7 * cast.rnd(k >> 1, j + 31)];
        }),
      ),
      { w: 0.05, a: 0.45, raw: true, dry: 0.7, even: 0.4, seed: j },
    ),
  );
  for (let k = 0; k < 16; k++) {
    // roots of the pines and of the plum tree
    const x = [-8.7, 2.0, 4.75, 12.6][k % 4] + (cast.rnd(k, 15) - 0.5) * 0.7,
      s = cast.rnd(k, 16) - 0.5,
      l = 0.6 + 1.5 * cast.rnd(k, 17);
    if (abs(x + s * 2 * l - CRACK) < 0.7) continue;
    P.stroke(
      cast.keep('root' + k, () => [[x, -2.7, 1.4], [x + s * 0.8 * l, -2.9 - 0.3 * l, 1.1], [x + s * 1.3 * l, -3.0 - 0.7 * l, 0.7], [x + s * 2.2 * l, -3.1 - l, 0.25]]), // prettier-ignore
      { w: 0.09, a: 0.75, dry: 0.4, seed: k },
    );
  }
  for (let k = 0; k < 40; k++) {
    const x = -8 + cast.rnd(k, 11) * 22,
      y = -3.5 - cast.rnd(k, 12) * 6,
      s = 0.08 + 0.26 * cast.rnd(k, 13) ** 2;
    if (abs(x - CRACK) < 0.9) continue;
    P.fill(
      cast.keep('stone' + k, () => Array.from({ length: 11 }, (_, i) => [x + cos(i * 0.571) * s * (1.25 + 0.5 * cast.rnd(i, k)), y + sin(i * 0.571) * s * (0.75 + 0.3 * cast.rnd(i, k + 9))])),
      { ink: 0.45, ink2: 1.05, key: 0.4, col: 'pale', body: 0.4, soft: true },
    );
  }
}
// ── how he came to be under the ground
const STAIR = (x) => -2.05 - (9 - x) * 0.5;
// one of his guards, dark against the light; step: where he is in his stride
function guardMan(P, x, y, h, step, o = {}) {
  const q = { ink: 1.35, key: 0.7, body: 0.5, ...o.q };
  P.push(x, y, 0, h * (o.turn || -1), h);
  for (const a of [0, PI]) P.stroke([[0.02, 0.44, 1], [0.1 * sin(step + a), 0.2, 0.9], [0.2 * sin(step + a - 0.3), 0.05 * max(0, cos(step + a)), 0.8]], { w: 0.12, col: [0.12, 0.09, 0.1], dry: 0.05, even: 0.1, seed: 2 }); // prettier-ignore
  P.fill(way('-.2 .28, -.15 .6, -.13 .8, .12 .8, .16 .6, .19 .28'), q);
  P.fill(cast.keep('guardhead', () => cast.E(0.01, 0.88, 0.075, 0.085, 10)), { ...q, col: [0.6, 0.42, 0.32], ink: 0.35 });
  P.fill(way('-.12 .89, -.09 .98, 0 1.05, .09 .98, .12 .89'), q);
  P.stroke(way('0 1.03 1, -.05 1.13 1, -.16 1.12 .4'), { w: 0.05, col: 'vermilion', k: 0.7, dry: 0.2, seed: 3 });
  if (o.spear) {
    P.stroke(way('.2 .1 1, .24 1.36 1'), { w: 0.035, col: [0.15, 0.1, 0.09], dry: 0.05, even: 0.1, seed: 1 });
    P.fill(way('.2 1.34, .245 1.52, .28 1.34'), q);
  }
  P.pop();
}
// the closed chair in which they carried him: curtains drawn, on its roof his crown with the strings of pearls. Nobody sees who sits in it
function closedChair(P, x, y, h, a = 0, o = {}) {
  P.push(x, y, a, h);
  if (o.poles !== 0) P.stroke(way('-1.15 .62 1, 1.15 .62 1'), { w: 0.06, col: [0.3, 0.17, 0.1], dry: 0.05, even: 0.1, seed: 4 });
  P.fill(way('-.42 .2, -.45 .98, .45 .98, .42 .2'), { col: 'indigo', k: 0.55, ink: 0.55, ink2: 0.95, key: 0.8, body: 0.6 });
  for (let k = -3; k < 4; k++) P.stroke([[k * 0.115, 0.95, 0.6], [k * 0.105 + 0.02, 0.6, 1], [k * 0.112, 0.24, 0.5]], { w: 0.022, a: 0.7, dry: 0.4, seed: k + 6 }); // prettier-ignore
  P.fill(way('-.68 .94, -.4 1.1, -.12 1.26, .12 1.26, .4 1.1, .68 .94'), { col: 'clay', k: 0.7, ink: 0.55, ink2: 0.9, key: 0.95, body: 0.6 });
  P.fill(way('-.28 1.36, -.28 1.42, .28 1.42, .28 1.36'), { col: 'gold', k: 0.9, ink: 0.1, key: 1.05, body: 0.4 });
  P.fill(way('-.07 1.22, -.09 1.37, .09 1.37, .07 1.22'), { col: 'gold', k: 0.9, ink: 0.25, key: 1, body: 0.4 });
  for (const X of [-0.25, -0.17, 0.17, 0.25]) P.stroke([[X, 1.36, 1], [X, 1.24, 1]], { w: 0.022, col: 'gold', dry: 0.6, even: 0.4, seed: X * 40 }); // prettier-ignore
  P.pop();
}
// a hill of his world, seen a little from the side: a painted board, its bare edge, and the wood that holds it
function sideHill(P, x, y, s, p, seed, o = {}) {
  const big = p === BOARD_A,
    wide = big ? 2.6 : 2.1,
    high = big ? 3.0 : 1.75,
    wood = { col: [0.62, 0.43, 0.27], ink: 0.25, ink2: 0.6, key: 0.42, body: 0.5 };
  P.push(x, y, 0, s * (o.turn || 1), s);
  P.fill(cast.keep('foothill' + big, () => stick(-0.6, -0.06, wide + 1.25, -0.06, 0.15)), wood);
  P.fill(cast.keep('longstrut' + big, () => stick(0.2, high * 0.93, wide + 1.1, -0.05, 0.13)), wood);
  P.fill(cast.keep('shortstrut' + big, () => stick(0.9, high * 0.42, wide + 0.55, -0.05, 0.11)), wood);
  P.fill(cast.keep('crossstrut' + big, () => stick(wide * 0.55, high * 0.2, wide + 0.45, high * 0.27, 0.09)), wood);
  P.push(0, 0, 0, 0.88, 1);
  P.fill(cast.keep('bareedge' + big, () => p.map(([a, b]) => [a + 0.17, b + 0.02])), { col: [0.75, 0.55, 0.35], ink: 0.1, ink2: 0.4, key: 0.5, body: 0.5 });
  P.fill(p, { col: 'indigo', k: 0.42, ink: 0.3, ink2: 0.75, key: 0.56, body: 0.7 });
  for (let j = 0; j < 5; j++) {
    const X = -1.45 + j * 0.55 + 0.1 * cast.rnd(j, seed),
      top = (big ? 2.55 : 1.45) - abs(X + 0.15) * 1.05;
    P.stroke([[X, top, 0.4], [X + 0.12, top * 0.68, 1], [X - 0.06, top * 0.4, 0.8], [X + 0.1, top * 0.18, 0.2]], { w: 0.1, a: 0.55, dry: 0.75, seed: j + seed }); // prettier-ignore
  }
  if (o.snow) P.fill(cast.keep('snowcap', () => way('-1.5 1.8, -.9 2.5, -.2 3.05, .45 2.85, 1.05 2.05, 1.25 1.75, .85 1.95, .6 1.6, .25 2.05, -.1 1.55, -.45 2.0, -.8 1.6, -1.1 1.95')), { col: 'white', k: 0.9, ink: 0.1, ink2: 0.3, key: 0.66, body: 0.6 }); // prettier-ignore
  P.pop();
  P.pop();
}
// the roof of the cave, from the left wall over to the right one
const CAVE = Array.from({ length: 41 }, (_, k) => {
  const a = PI * (1 - k / 40);
  return [8.0 * cos(a) + 0.16 * sin(k * 2.3), -3.0 + 7.1 * sin(a) ** 0.55 + 0.2 * sin(k * 1.1) + 0.13 * sin(k * 2.9)];
});
// a small soldier at work: his arm goes up and down with a hammer
function hammers(P, x, y, h, turn, t, beat) {
  const u = (t * 1.1 + beat) % 1,
    a = u < 0.7 ? 1.25 * sm(0, 0.6, u) : 1.25 * (1 - ramp(0.7, 0.8, u));
  cast.clay(P, x, y, h, { spear: false, ink: 0.4, eye: 0.7, lift: turn > 0 ? 0.35 + 0.35 * a : 0, lift2: turn > 0 ? 0 : 0.35 + 0.35 * a });
  P.push(x + turn * 0.33 * h, y + (0.45 + 0.16 * a) * h, turn * (0.15 + a * 0.75), h * turn, h);
  P.stroke(way('-.08 0 1, .34 0 1'), { w: 0.055, col: [0.7, 0.5, 0.32], dry: 0.05, even: 0.1, seed: 2 });
  P.fill(way('.26 -.13, .26 .13, .42 .13, .42 -.13'), { col: 'pale', k: 0.6, ink: 0.35, key: 0.95, body: 0.5 });
  P.pop();
}
const RING = [9.35, -2.46, 1.75, 0.33];
// flowers of fire in the sky, and their light on everything: [when, x, y, size, colour, second colour, from the ground: no comet]
function skyFires(P, t, list) {
  for (const [s, x, y, r, col, col2, still] of list) {
    if (t > s && t < s + 1.6 && P.lamps.length < 6) P.lamps.push([x, y, r * 2.6, col, 0.75 * (1 - (t - s) / 1.6) ** 2]);
    if (!still) cast.comet(P, x * 0.6 + 3, -2.4, x, y, ramp(s - 0.7, s, t), { col });
    flower(P, x, y, r, t - s, col, col2, x + s);
  }
}
// what is said stands always in the same place, light on dark
const TOLD = { at: [0.5, 0.885], size: 50, dark: true, halo: '#0c0a10' };
// ash that falls in a world without colours
function ashFall(P, t, n) {
  const c = P.cam;
  for (let k = 0; k < n; k++) {
    const v = (t * (0.045 + 0.04 * cast.rnd(k, 91)) + cast.rnd(k, 92)) % 1,
      x = c.x + ((cast.rnd(k, 93) * 2 - 1 + 0.12 * sin(t * 0.7 + k)) * P.w * 1.05 - v * 1.4),
      r = (0.02 + 0.035 * cast.rnd(k, 94)) / c.z;
    P.dot(x, c.y + P.h * 1.05 - v * 2.1 * P.h, r, r * 0.7, k % 3 ? [0.55, 0.54, 0.52] : 'white', 0.75);
  }
}
const windOver = (P, t, k0) => {
  for (let k = 0; k0 > 0 && k < 6; k++) {
    const x = 3 + ((t * 1.9 + k * 2.3) % 11);
    P.stroke(
      [
        [x, -1.2 + k * 0.32, 0.4],
        [x + 0.9, -1.15 + k * 0.32, 1],
        [x + 1.9, -1.24 + k * 0.32, 0.3],
      ],
      { w: 0.022, a: 0.3 * k0, dry: 0.7, seed: k },
    );
  }
};
// people seen near end at the lower edge of a broad picture. Held upright one would see where they end: there a dry dark brush lies over it
function footing(P, ink = 2.4) {
  if (P.h < 6) return;
  P.layer(1);
  P.push(P.cam.x, P.cam.y, 0, 1 / P.cam.z);
  P.fill(
    cast.keep('footing', () => [...Array.from({ length: 121 }, (_, k) => [-12 + k * 0.2, -4.66 - 0.5 * cast.rnd(floor(k / 6), 31) - (k & 1 ? 0.5 * cast.rnd(k, 32) ** 2 : 0)]), [12, -50], [-12, -50]]),
    { ink, key: 0, body: 0 },
  );
  P.pop();
}
// a great flower of fire: a shell of long tails, a heart in it, and at the end a glitter that falls. age: seconds since it opened
function flower(P, x, y, r, age, col = 'gold', col2 = 'vermilion', seed = 1) {
  if (age < 0 || age > 4) return;
  cast.bloom(P, x, y, r, age, { col, col2, n: 130, life: 3.4, seed, w: 0.05, tail: 0.6, fall: 0.55 });
  cast.bloom(P, x, y, r * 0.52, age - 0.08, { col: col2, col2: col, n: 60, life: 2.8, seed: seed + 3, w: 0.045, tail: 0.42, fall: 0.5 });
  const e = age - 0.9;
  if (e > 0)
    for (let k = 0; k < 70; k++) {
      const a = cast.rnd(k, seed) * TAU,
        d = r * (0.55 + 0.6 * cast.rnd(k, seed + 1)),
        on = sin(age * (5 + 5 * cast.rnd(k, 4)) + k) * hump(0, 0.5, 1.6, 3, e);
      if (on > 0.1) P.dot(x + cos(a) * d, y + sin(a) * d - 0.25 * e * e, 0.022, 0.022, k % 3 ? 'gold' : 'white', on, 0.6);
    }
}
// the angle at which an arm of `who` (cast.kid, cast.old) has to be held so that the hand is at x, y: tried out on a painter that paints nothing
const AIR = (() => {
  let M = [1, 0, 0, 1, 0, 0];
  const pile = [],
    no = () => {};
  return {
    lamps: [],
    flood: [],
    cam: { x: 0, y: 0, z: 1 },
    w: 8,
    h: 4.5,
    nit: 0,
    layer: no, fill: no, stroke: no, dot: no, glow: no, spark: no, wash: no, soft: no, // prettier-ignore
    near: () => 0,
    size: () => sqrt(abs(M[0] * M[3] - M[1] * M[2])),
    curve: (...a) => stage.P.curve(...a),
    push(x, y, turn = 0, sx = 1, sy = sx) {
      pile.push(M);
      const c = cos(turn),
        s = sin(turn),
        [a, b, d, e, X, Y] = M;
      M = [(a * c + d * s) * sx, (b * c + e * s) * sx, (d * c - a * s) * sy, (e * c - b * s) * sy, a * x + d * y + X, b * x + e * y + Y];
    },
    pop: () => (M = pile.pop()),
    at: (x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]],
  };
})();
function armTo(who, x, y, h, o, to, far) {
  const d = (a) => {
    const q = who(AIR, x, y, h, { ...o, [far ? 'arm2' : 'arm']: a })[far ? 0 : 1];
    return hypot(q[0] - to[0], q[1] - to[1]);
  };
  let b = 0,
    s = 0.4;
  for (let a = -0.8, l = 1e9; a < 3; a += s) if (d(a) < l) ((l = d(a)), (b = a));
  for (; s > 0.02; s /= 2) b = d(b - s / 2) < d(b + s / 2) ? b - s / 4 : b + s / 4;
  return b;
}
// a writing brush, its tip on x, y, held at hx, hy
function quill(P, x, y, hx, hy, s, col = 'red') {
  const l = hypot(hx - x, hy - y) || 1,
    a = atan2(hx - x, hy - y);
  P.push(x, y, -a, s);
  P.fill(way('-.016 .1, -.02 .62, .02 .62, .016 .1'), { col: [0.5, 0.33, 0.18], ink: 0.1, key: 0.95, body: 0 });
  P.fill(way('0 0, -.034 .07, -.026 .13, .026 .13, .034 .07'), { col, ink: 0.1, soft: true, key: 0.95, body: 0 });
  P.pop();
  return l;
}
const boomAt = (list, r) => list.map(([s], k) => [s, () => snd.play('boom', { v: 0.6, r: r + (k % 4) })]);
const FEAST_T = [
    [1.3, -1.4, 2.5, 2.3, 'gold', 'vermilion'],
    [2.0, 1.9, 3.0, 1.8, 'malachite', 'gold'],
    [2.7, 5.2, 2.3, 2.5, 'rose', 'gold'],
    [3.4, 0.6, 2.9, 1.9, 'indigo', 'white'],
    [3.9, 8.6, 3.0, 1.9, 'vermilion', 'gold'],
  ],
  LESSON = [
    [5.55, 8.6, 2.7, 3.4, 'gold', 'vermilion', 1],
    [6.9, 3.2, 2.6, 1.8, 'malachite', 'gold'],
    [7.6, 11.2, 2.7, 1.7, 'rose', 'gold'],
  ],
  FIVE1 = ['gold', 'vermilion', 'rose', 'malachite', 'indigo'],
  NIGHT1 = 0.92;
tales.opening = {
  title: 'The last red',
  mood: 'feast',
  start() {
    this.who = null;
  },
  left() {
    // the eyes that were opened for the picture close again
    if (this.eyes) for (const i of this.eyes) if (!st[i]) aw[i] = 0;
    this.eyes = null;
  },
  pics: [
    {
      // the feast: the village, and the master on the hill who makes it
      len: 4.6,
      say: [[0.5, 'My master made fireworks for our village.', TOLD]],
      cues: [
        [0.1, () => snd.play('brush', { v: 0.7, r: 2 })],
        [0.3, () => emit('taletheme', { who: 'master', len: 5 })],
        [0.6, () => snd.play('whistle', { v: 0.6, r: 2 })],
        ...boomAt(FEAST_T, 3),
      ],
      draw(P, s, t) {
        const u = sm(0.3, 4.4, s);
        Object.assign(P.cam, { x: lerp(-3.4, 3.7, u), y: lerp(-0.75, -0.2, u), z: lerp(1.2, 1.04, u) });
        P.night(NIGHT1 * sm(0.6, 1.6, s));
        P.paper();
        village(P, t, { part: ramp(0, 1.7, s), lit: sm(0.8, 1.6, s), look: sm(1.0, 1.5, s), cheer: sm(1.6, 2.4, s) });
        const a = sm(0.7, 1.2, s);
        if (a > 0) {
          // he holds up the stick with the spark, the child jumps for joy
          const hop = abs(sin(t * 4.6)) * 0.13,
            h = cast.old(P, 8.4, -2.2, 1.95, { turn: -1, arm: 2.2 + 0.1 * sin(t * 2), arm2: 0.2, look: 0.3, mood: 'proud' });
          cast.sizzle(P, h[1][0] - 0.06, h[1][1] + 0.16, 0.34, t);
          cast.kid(P, 7.35, -2.2 + hop, 0.98, { turn: -1, look: 0.5, arm: 2.5 + 0.3 * sin(t * 5), arm2: 2.2 + 0.3 * sin(t * 5 + 1), hatOn: 0, scarfOn: 0, mood: 'joy', t });
        }
        skyFires(P, s, FEAST_T);
      },
    },
    {
      // the lesson: he stands beside me while I draw a ring of powder; I close it alone, it burns, it goes up. The last look is for the two who look up
      len: 8.4,
      say: [
        [0.3, 'I was his apprentice. He taught me one thing:', TOLD],
        [3.7, 'Draw a ring of gunpowder. Close it. Then look up.', TOLD],
      ],
      cues: [
        [0.4, () => snd.play('powder', { v: 0.5, r: 3 })],
        [2.6, () => snd.play('powder', { v: 0.5, r: 3 })],
        [4.3, () => snd.play('powder', { v: 0.8 })],
        [4.95, () => snd.play('whistle', { v: 0.6, r: 2 })],
        ...boomAt(LESSON, 5),
      ],
      draw(P, s, t) {
        if (s < 6.9) return this.lesson(P, s, t);
        // near: the light of the flower on two faces
        const c = LESSON.map((q) => [q[4], hump(q[0], q[0] + 0.15, q[0] + 0.4, q[0] + 1.5, s)]).reduce((a, b) => (b[1] > a[1] ? b : a)),
          k = 0.35 + 0.65 * c[1];
        Object.assign(P.cam, { x: 0.25 * sm(6.9, 8.4, s), y: 0.1 * sm(6.9, 8.4, s), z: 1.02 + 0.05 * sm(6.9, 8.4, s) });
        P.night(NIGHT1);
        P.paper();
        P.lamps.push([5.5, 5.5, 9, c[0], 0.75 * k]);
        P.layer(0.5);
        cast.hills(P, 6, -12, 3, -3.4, 2.6, { ink: 0.42, col: 'malachite', k: 0.6 });
        cast.hills(P, 2, -2, 13, -3.6, 2.0, { ink: 0.38, col: 'malachite', k: 0.55 });
        P.layer(1);
        const lit = [1, c[0], 0.9 * k];
        cast.close(P, 'old', -2.2, 0.45 + 0.04 * sin(t * 1.1), 2.6, { mood: 'proud', gaze: s < 7.5 ? [3, 5] : [1.7, -0.9], hatOn: 1, tip: 0.3, lit, t });
        cast.close(P, 'kid', 1.9, -1.15 + 0.05 * sin(t * 1.4), 2.2, { mood: 'wonder', gaze: [7, 7], hatOn: 0, lit, t });
        for (let i = 0; i < 26; i++) {
          // it rains gold behind them
          const v = (s * 0.28 + cast.rnd(i, 51)) % 1,
            x = -7.5 + 15 * cast.rnd(i, 52);
          P.spark(x, 5 - v * 7 + 0.35, x + 0.02, 5 - v * 7, 0.03, i % 3 ? 'gold' : c[0], 0.7 * hump(0, 0.1, 0.5, 1, v));
        }
        footing(P);
      },
    },
    {
      // why there is a world under the ground, in three steps. First: his guards carry him down and shut the door
      len: 5.35,
      mood: 'dark',
      say: [[0.4, 'There was a war. The Emperor was hidden|deep under our village, and never came back.', TOLD]],
      cues: [
        [0.1, () => snd.play('boom', { v: 0.28, r: 3 })],
        [1.3, () => snd.play('boom', { v: 0.2, r: 4 })],
        [4.75, () => snd.play('stamp', { v: 0.8 })],
      ],
      draw(P, s, t) {
        if (s < 2.75) this.carried(P, s, t);
        else this.shutIn(P, s - 2.75, t);
      },
    },
    {
      // he has the world built again
      len: 4.45,
      say: [[0.3, 'He missed the world.|So he had one built down there.', TOLD]],
      cues: [
        [0.25, () => emit('taletheme', { who: 'emperor', len: 4 })],
        [1.95, () => snd.play('wood', { v: 0.5 })],
        [2.85, () => snd.play('wood', { v: 0.4 })],
      ],
      draw(P, s, t) {
        this.madeWorld(P, s, t);
      },
    },
    {
      // but it stays dark there
      len: 4.4,
      say: [[0.1, 'But it was always dark,|and he was afraid of the dark.', TOLD]],
      cues: [[1.1, () => snd.play('lampout', { v: 0.35 })]],
      draw(P, s, t) {
        this.madeWorld(P, s + 4.45, t);
      },
    },
    {
      // the world loses its colours into one crack. He puts his hat over me; the great shadow falls over him, and when it is gone only the hat stands there
      len: 9.4,
      mood: 'drain',
      say: [
        [0.2, 'One night he stole every colour from our world|to light his own.', TOLD],
        [4.6, 'My master hid me under his hat.|Then the Emperor took him too.', TOLD],
      ],
      cues: [
        [0.7, () => snd.play('drip', { v: 0.6 })],
        [1.8, () => snd.play('drip', { v: 0.5 })],
        [2.9, () => snd.play('drip', { v: 0.45 })],
        [4.1, () => emit('taletheme', { who: 'emperor', len: 4 })], // his phrase lasts 5.2 s and ends with the picture
        [5.7, () => snd.play('hat', { v: 0.7 })],
      ],
      draw(P, s, t) {
        if (s < 3.95) this.drain(P, s, t);
        else this.taken(P, s - 3.95, t);
      },
    },
    {
      // the grey world; a hat on the ground lifts, and below it there is red. Then one sees how alone it is
      len: 5.4,
      mood: 'alone',
      say: [[0.5, 'Under the hat my red was safe.|It was the last colour in the world.', TOLD]],
      cues: [[0.9, () => (snd.play('hat', { v: 0.6 }), emit('taletheme', { who: 'apprentice', len: 4 }))]],
      draw(P, s, t) {
        if (s < 3.05) this.hatLifts(P, s, t);
        else this.alone(P, s - 3.05, t);
      },
    },
    {
      // down the stairs with one spark. Below stand rows without end
      len: 7.8,
      mood: 'descend',
      say: [[0.4, 'I went down to bring him and the colours back.|Twenty thousand clay soldiers were in the way.', TOLD]],
      cues: [
        [0.2, () => snd.play('steps', { v: 0.5 })],
        [3.0, () => snd.play('eye', { v: 0.6 })],
        [3.6, () => snd.play('powder', { v: 0.6, r: 3 })],
        [5.7, () => snd.play('powder', { v: 0.8 })],
        [6.35, () => snd.play('boom', { v: 0.7, r: 5 })],
      ],
      draw(P, s, t) {
        this.descend(P, s * 1.487, t);
      },
    },
    {
      // the light grows until there is only light, and in it the real field: one of them wakes
      len: 3.9,
      wakes: true,
      cues: [[1.1, () => snd.play('eye', { v: 0.9 })]],
      draw(P, s, t) {
        this.descend(P, 11.6 + s, t);
        const h = this.hand,
          c = P.cam,
          open = sm(0, 1.1, s);
        P.world(1);
        P.hole((h[0] - c.x) / P.w / 2 + 0.5, (h[1] - c.y) / P.h / 2 + 0.5, open * 2.7, 0.35);
        P.lead((q) => this.eye(q, 34.7 + s));
      },
    },
  ],
  // I kneel and draw, he stands beside me; then I run round, he lights it, and we both step back
  lesson(P, s, t) {
    const [rx, ry, ra, rb] = RING,
      go = 0.03 + 0.25 * sm(-0.6, 2.7, s) + 0.72 * sm(2.6, 4.15, s), // slowly together, quickly alone
      alone = sm(2.5, 2.8, s),
      burn = ramp(4.35, 5.0, s),
      home = sm(4.05, 4.5, s),
      up = sm(4.9, 6.0, s),
      c = P.cam,
      l = cast.keep('lessonring', () => {
        const a = Array.from({ length: 241 }, (_, k) => [rx + cos((k / 240) * TAU - 1.9) * ra, ry + sin((k / 240) * TAU - 1.9) * rb]),
          d = [0];
        for (let k = 1; k < 241; k++) d.push(d[k - 1] + hypot(a[k][0] - a[k - 1][0], a[k][1] - a[k - 1][1]));
        return Array.from({ length: 101 }, (_, i) => [...a[max(0, d.findIndex((v) => v >= (i / 100) * d[240] - 1e-6))], 0.75 + 0.5 * cast.rnd(i, 3)]);
      }),
      ringAt = (v) => l[clamp(Math.round(v * 100), 0, 100)],
      e = wayAlong(l, go),
      back1 = (e[1] - ry) / rb, // 1 on the far side of the ring
      wide = sm(2.4, 3.3, s);
    c.x = lerp(lerp(e[0] - 0.25, 9.1, wide), 8.5, up);
    c.y = lerp(lerp(-1.62, -1.4, wide), 0.75, up);
    c.z = lerp(lerp(2.7, 1.75, wide), 1.0, up);
    P.night(NIGHT1);
    P.paper();
    village(P, t, { lit: 1, look: up });
    if (s < 1.2) skyFires(P, s + 4.6, FEAST_T);
    P.lamps.push([e[0] - 0.4, e[1] + 0.9, 2.6, 'fire', 0.5 * (1 - up)]);
    const far = back1 > 0.12 && alone > 0.5 && home < 0.5,
      line = () => {
        if (s < 5.0) P.stroke(l, { w: 0.085, col: 'red', raw: true, even: 0.3, part: min(1, go), dry: 0.25, seed: 2 });
        else {
          // burnt into the ground, still glowing: from here it went up
          P.stroke(l, { w: 0.12, ink: 3, raw: true, dry: 0.5, seed: 2 });
          P.stroke(l, { w: 0.05, col: 'fire', raw: true, dry: 0.4, pure: true, a: 1 - 0.6 * sm(5.2, 8, s), seed: 3 });
          for (let k = 0; k < 10; k++) P.glow(l[k * 10][0], l[k * 10][1], 0.5, 'fire', 0.45 * (1 - 0.7 * sm(5.2, 8, s)));
        }
        if (burn > 0 && burn < 1)
          for (const v of [burn / 2, 1 - burn / 2]) {
            const q = ringAt(v);
            cast.sizzle(P, q[0], q[1], 0.32, t);
            P.lamps.push([q[0], q[1] + 0.3, 2.4, 'fire', 0.7]);
          }
      };
    // where both are. He stays, I run; then I hide beside him
    const kx = lerp(lerp(e[0] - 0.42, e[0] + (back1 > 0 ? 0.36 : -0.36), alone), 7.28, home),
      ky = lerp(lerp(ry - 0.06, e[1] + 0.07, alone), -2.36, home),
      ox = lerp(lerp(e[0] - 1.25, 8.1, alone), 6.7, sm(2.8, 3.8, s)),
      kid = () => {
        const run = s > 2.5 && home < 1,
          o = {
            turn: home > 0.5 || back1 < 0 || alone < 0.5 ? 1 : -1,
            walk: t * (run ? 15 : 5),
            step: run ? 1 : 0.15,
            crouch: 0.55 * (1 - alone),
            lean: 0.22 * (1 - alone) + 0.1 * (1 - home),
            look: -0.3 * (1 - alone) + 0.5 * up,
            mood: alone < 0.5 ? 'calm' : up > 0.5 ? 'wonder' : 'joy',
            gaze: home < 0.5 ? e : up > 0.3 ? [8.6, 3] : [rx, ry],
            hatOn: 0,
            scarfOn: 0,
            t,
          },
          tip = [e[0] - 0.13, e[1] + 0.36];
        const arm = home > 0.3 ? 0.3 + 2.0 * sm(5.6, 6.0, s) : armTo(cast.kid, kx, ky, 0.98, o, tip),
          h = cast.kid(P, kx, ky, 0.98, { ...o, arm, arm2: home > 0.3 ? 0.2 : alone < 0.5 ? 0.6 : -0.7 });
        if (home < 0.3) quill(P, e[0], e[1] + 0.01, h[1][0], h[1][1], 0.8);
        return h;
      },
      old = () => {
        const near1 = 1 - sm(2.45, 2.85, s),
          bend = hump(4.0, 4.25, 4.45, 4.8, s),
          o = {
            turn: 1,
            walk: t * 6,
            step: hump(2.8, 3.0, 3.5, 3.8, s) * 0.8,
            lean: 0.04 + 0.3 * bend,
            crouch: 0.3 * bend,
            look: 0.4 * up,
            mood: near1 > 0.5 ? 'calm' : 'proud',
            gaze: up > 0.4 ? [8.6, 3] : home > 0.6 ? [rx, ry] : [kx, ky + 0.8],
            arm2: 0.2,
            t,
          },
          h = cast.old(P, ox, -2.36, 1.95, { ...o, arm: lerp(0.2, 1.0, bend) });
        if (bend > 0.1) cast.sizzle(P, h[1][0] + 0.06, h[1][1] - 0.05, 0.22 * bend, t);
        return h;
      };
    if (far) (kid(), line(), old());
    else (old(), kid(), line());
    // powder trickles from the brush
    if (go < 0.99)
      for (let k = 0; k < 7; k++)
        P.dot(e[0] + (cast.rnd(k + floor(t * 18), 1) - 0.5) * 0.09, e[1] + ((t * 2.2 + k / 7) % 1) * 0.1, 0.011, 0.015, 'red', 0.9);
    // it goes up: first the ring itself, then the flower
    if (s > 4.98 && s < 5.6) {
      const u = ramp(4.98, 5.6, s),
        q = 1 - (1 - u) ** 2;
      for (let k = 0; k < 60; k++) {
        const a = (k / 60) * TAU,
          x0 = rx + cos(a) * ra,
          y0 = ry + sin(a) * rb,
          X = lerp(x0, LESSON[0][1] + cos(a) * 0.25, q),
          Y = lerp(y0, LESSON[0][2], q);
        P.spark(lerp(x0, X, 0.82), lerp(y0, Y, 0.82) - 0.1, X, Y, 0.035, k % 2 ? 'gold' : 'vermilion', 1);
      }
      P.lamps.push([lerp(rx, LESSON[0][1], q), lerp(ry, LESSON[0][2], q), 3, 'gold', 0.9]);
    }
    skyFires(P, s, LESSON);
  },
  // the village: from its edges towards the crack it loses its colours, and what is left of them shines out of it
  drain(P, s, t) {
    const u = sm(0.1, 3.8, s),
      pale = sm(0.4, 3.6, s),
      near = sm(2.9, 4.2, s), // then we go up to the two of them
      left = 15 * (1 - sm(0.3, 3.3, s)),
      full = hump(0.5, 1.6, 2.8, 3.8, s);
    Object.assign(P.cam, { x: lerp(lerp(-2.6, 2.7, u), 7.3, near), y: lerp(lerp(-0.7, -0.55, u), -1.35, near), z: lerp(1.14, 1.04, u) + 1.5 * near });
    P.night(NIGHT1 - 0.55 * pale);
    P.grey(0.85 * pale);
    P.paper();
    P.hue = 1 - sm(0.1, 0.9, s);
    if (left > 0.1) P.flood.push([CRACK, -2.4, left, 1]);
    village(P, t, { lit: 1 - sm(0.4, 2.4, s), crack: sm(0.0, 0.7, s), light: 0.85 * full, crackCols: FIVE1 });
    P.pure = true;
    for (let j = 0; j < 5; j++) P.glow(CRACK + (j - 2) * 0.3, -2.3 + 0.1 * (j & 1), 1.3, FIVE1[j], 0.24 * full);
    for (let k = 0; k < 9; k++) {
      // a few sparks go down into it
      const v = (t * 0.45 + k / 9) % 1,
        X = CRACK + (cast.rnd(k, 33) - 0.5) * 3.2 * (1 - v);
      P.spark(X, -0.9 - 1.9 * v * v, X, -1.05 - 1.9 * v * v, 0.025, FIVE1[k % 5], full * hump(0, 0.2, 0.8, 1, v));
    }
    // the two of them still have their colours
    cast.old(P, 7.5, -2.3, 1.95, { turn: -1, arm: 0.25, arm2: 0.15, mood: 'afraid', gaze: [CRACK, -2.6], t });
    cast.kid(P, 8.15 - 0.12 * sm(1.5, 2.3, s), -2.32, 0.98, { turn: -1, hatOn: 0, scarfOn: 0, mood: 'afraid', gaze: [CRACK, -2.6], arm: 0.3, arm2: 0.2, t });
    P.pure = false;
  },
  // a grey day of the war, fires behind the hills: they carry him down into the earth
  carried(P, s, t) {
    const u = s / 2.75,
      X = lerp(7.6, 3.6, u);
    Object.assign(P.cam, { x: lerp(5.0, 3.1, sm(0, 1, u)), y: lerp(-0.9, -3.7, sm(0, 1, u)), z: lerp(0.96, 1.15, u) });
    P.night(0);
    P.grey(0.82);
    P.paper(0.12, 0.3);
    P.layer(0.3);
    for (const [x, w, h] of [[-3.4, 1.1, 5.6], [0.9, 0.8, 4.8], [4.4, 1.3, 6.4]]) { // prettier-ignore
      P.glow(x, 0.2, 2.2, [1, 0.42, 0.1], 0.55 + 0.06 * sin(t * 1.7 + x));
      for (let k = 0; k < 7; k++) {
        const v = (k + ((t * 0.35 + x * x) % 1)) / 7;
        P.soft(x + 1.6 * v * v + 0.15 * sin(k * 2 + x), 0.2 + v * h, w * (0.4 + 0.9 * v), 0.75, [0.2, 0.17, 0.18], 0.8 * sm(0, 0.15, v) * (1 - v));
      }
    }
    village(P, t, { lit: 0, people: 0 });
    earth(P);
    // the stairs are cut into the earth, one light goes before them
    P.fill(
      cast.keep('stairway', () => {
        const l = [[9, -2.05], [8, -2.08], [7, -2.12], [5.35, -2.36], [-0.9, STAIR(-0.9) + 1.7], [-9, STAIR(-0.9) + 1.75], [-9, STAIR(-0.9)]]; // prettier-ignore
        for (let x = -0.9; x < 8.9; x += 0.45) l.push([x, STAIR(x) - 0.05], [x + 0.45, STAIR(x) - 0.05]);
        return l;
      }),
      { col: [0.62, 0.42, 0.24], k: 0.9, ink: 0.12, ink2: 0.55, key: 0.6, body: 0.4 },
    );
    P.stroke(cast.keep('stairline', () => Array.from({ length: 45 }, (_, k) => [-0.9 + (k >> 1) * 0.45, STAIR(-0.9 + ((k + 1) >> 1) * 0.45) - 0.05, 1])), { w: 0.05, raw: true, dry: 0.3, even: 0.4, seed: 4 }); // prettier-ignore
    const goes = (d) => [X + d, min(-2.08, STAIR(X + d)) + 0.05];
    P.glow(X - 2.1, STAIR(X - 2.1) + 1.2, 2.0, 'fire', 0.5);
    for (const [d, k, spear] of [[2.9, 5, 1], [1.95, 4, 1], [1.05, 1, 0], [-1.05, 2, 0], [-1.85, 3, 1]]) guardMan(P, ...goes(d), 1.12, t * 8 + k * 1.9, { spear }); // prettier-ignore
    closedChair(P, X, STAIR(X) + 0.24 + 0.03 * sin(t * 8), 1.0, 0.36);
    cast.sizzle(P, X - 2.15, STAIR(X - 2.15) + 1.15, 0.3, t);
    footing(P, 1.3);
  },
  // from inside: two leaves of stone close behind him, and the last strip of daylight goes out. s: 0 to 2.6
  shutIn(P, s, t) {
    const open = 1 - sm(0.35, 2.0, s) ** 1.3,
      w = 1.75 * open;
    Object.assign(P.cam, { x: 0, y: -0.45, z: 1.02 + 0.03 * s });
    P.night(1);
    P.paper(0.8, 1.1);
    P.lamps.push([0, 0.2, 5.5, [1, 0.93, 0.78], 0.9 * open]);
    P.fill(cast.keep('stonewall', () => way('-34 -2.2, -34 34, 34 34, 34 -2.2')), { ink: 0.7, ink2: 0.95, key: 0.1, body: 0.4 });
    for (let k = 0; k < 40; k++) {
      const x = (cast.rnd(k, 61) - 0.5) * 17,
        y = -1.7 + floor(cast.rnd(k, 62) * 9) * 0.8;
      if (abs(x) > 2.3 || y > 3) P.stroke([[x, y, 1], [x + 1.1, y + 0.02, 1]], { w: 0.03, a: 0.25, dry: 0.8, seed: k }); // prettier-ignore
    }
    if (w > 0.01) {
      P.fill([[-w, -2.2], [-w, 2.75], [w, 2.75], [w, -2.2]], { col: [1, 0.95, 0.82], ink: 0, key: 0.2, body: 0.3, pure: true }); // prettier-ignore
      P.glow(0, 0.2, 3.4, [1, 0.9, 0.7], 0.14 * open);
    }
    P.fill(cast.keep('doorfloor', () => way('-34 -2.2, 34 -2.2, 34 -34, -34 -34')), { ink: 0.9, ink2: 1.3, key: 0.25, body: 0.3 });
    // the light on the floor becomes a line, and then nothing
    if (w > 0.01) P.fill([[-w, -2.2], [w, -2.2], [w * 2.8, -9], [-w * 2.8, -9]], { col: [1, 0.9, 0.7], k: 1, ink: 0, a: 0.8, a2: 0, key: 0.3, body: 0.3, pure: true }); // prettier-ignore
    for (const q of [-1, 1]) {
      const near = q * w,
        far = q * (w + 1.95);
      P.fill([[near, -2.25], [near, 2.85], [far, 2.85], [far, -2.25]], { col: 'pale', k: 0.45, ink: 0.55, ink2: 0.85, key: 0.5, body: 0.7 }); // prettier-ignore
      P.stroke([[near, -2.2, 1], [near, 2.8, 1]], { w: 0.07, col: 'gold', dry: 0.3, even: 0.3, seed: 3 }); // prettier-ignore
      for (let k = 0; k < 8; k++) P.dot(near + q * (0.42 + 1.1 * (k & 1)), -1.75 + (k >> 1) * 1.3, 0.1, 0.1, [0.62, 0.5, 0.3]);
      // half a ring on each leaf
      P.stroke(cast.keep('halfring' + q, () => Array.from({ length: 15 }, (_, k) => [q * 0.85 * sin((k / 14) * PI), 0.4 + 0.85 * cos((k / 14) * PI), 1])).map(([x, y]) => [x + near, y, 1]), { w: 0.1, col: 'gold', a: 0.9, raw: true, dry: 0.3, even: 0.3, seed: 5 }); // prettier-ignore
    }
    for (const q of [-1, 1]) P.fill([[q * 3.7, -2.35], [q * 3.7, 3.3], [q * 4.5, 3.3], [q * 4.5, -2.35]], { ink: 0.75, ink2: 1, key: 0.6, body: 0.5 }); // prettier-ignore
    P.fill(way('-4.9 2.8, -4.9 3.6, 4.9 3.6, 4.9 2.8'), { ink: 0.7, ink2: 1, key: 0.65, body: 0.5 });
    closedChair(P, 0.05, -3.2, 1.25);
    P.soft(0.1, -3.0, 1.2, 0.18, 'ink', 0.8);
    // now it is dark
    const shut = sm(1.9, 2.25, s);
    if (shut > 0) P.fill(way('-34 -34, -34 34, 34 34, 34 -34'), { ink: 2.2, key: 0, body: 0, a: 0.82 * shut });
  },
  // boards, ropes and paper in one great cave, and his shadow over all of it. s: 0 to 8.85
  madeWorld(P, s, t) {
    const back = sm(0.3, 3.2, s),
      fear = sm(5.0, 6.6, s),
      burn = sm(0, 0.5, s) * (1 - 0.72 * fear),
      f = 1 + 0.012 * sin(t * 6.1) + 0.01 * sin(t * 9.7),
      pull = 0.12 * sin(t * 1.3);
    Object.assign(P.cam, { x: lerp(-2.1, 0, back), y: lerp(0.5, -0.42, back), z: lerp(1.3, 0.93, back) + 0.03 * sm(3.5, 8.8, s) });
    P.night(1);
    P.paper(0.35, 0.6);
    P.lamps.push([0.3, -1.6, 10, [1, 0.55, 0.2], 0.95 * burn * f], [0.3, -2.7, 3.2, 'fire', 0.6 * burn * f], [-3.6, 1.6, 2.6, [0.8, 0.85, 1], 0.4 * burn]);
    P.fill(cast.keep('cavewall', () => way('-9 -3, -9 5, 9 5, 9 -3')), { col: 'indigo', k: 0.25, ink: 0.55, ink2: 0.3, key: 0.05, body: 0.3 });
    // his shadow comes over it while we go back
    cast.shadow(P, lerp(3.4, 0.7, sm(1.0, 3.2, s)), -2.55, 5.95 * f * (1 - 0.13 * fear), { tremble: 0.2 + 0.8 * fear, reach: 0.1, reach2: 0.1, lean: 0.015 * sin(t * 1.3) + 0.04 * fear, t }); // prettier-ignore
    // the moon hangs on a rope that runs over two wheels, down to those who hold it
    const my = 1.75 + pull,
      rope = { w: 0.035, col: [0.78, 0.6, 0.36], dry: 0.2, even: 0.2, raw: true };
    P.stroke([[-3.6, my + 0.55, 1], [-3.6, 3.3, 1]], { ...rope, seed: 1 }); // prettier-ignore
    P.stroke([[-3.6, 3.38, 1], [-6.35, 2.45, 1]], { ...rope, seed: 2 }); // prettier-ignore
    P.stroke([[-6.5, 2.4, 1], [-6.75, -1.55, 1]], { ...rope, seed: 3 }); // prettier-ignore
    P.push(-3.6, my, 0.05 * sin(t * 0.8));
    P.fill(cast.keep('ropemoon', () => cast.E(0, 0, 0.6, 0.6, 28)), { col: [0.93, 0.88, 0.7], k: 0.85, ink: 0, ink2: 0.2, key: 0.6, body: 0.7 });
    P.stroke(way('-.25 .2 .5, -.05 .3 1, .2 .22 .5'), { w: 0.05, col: 'white', a: 0.4, dry: 0.6, seed: 1 });
    P.pop();
    P.glow(-3.6, my, 1.5, [0.8, 0.82, 0.9], 0.16 * burn);
    // hills with their wood behind them, a town of paper between them
    sideHill(P, 4.75, -2.3, 0.98, BOARD_A, 4, { turn: 1, snow: 1 });
    sideHill(P, -5.3, -2.2, 0.8, BOARD_B, 2);
    [[-1.0, -2.15, 0.72], [2.25, -2.2, 0.76], [0.6, -2.1, 0.82], [1.5, -2.5, 0.84], [-0.25, -2.5, 0.8]].forEach(([x, y, z], k) => cast.house(P, x, y, z, { col: 'white', k: 0.35, ink: 0.35, turn: k & 1 ? 1 : -1 })); // prettier-ignore
    // the floor: planks, and a river of cloth that runs into a sea of paper
    P.fill(cast.keep('worldfloor', () => way('-9 -2.45, 9 -2.45, 9 -9, -9 -9')), { col: 'clay', k: 0.4, ink: 0.75, ink2: 1.3, key: 0.3, body: 0.5 });
    for (let k = -8; k < 9; k++) P.stroke([[k * 1.0, -2.5, 0.7], [k * 1.55, -5.6, 1]], { w: 0.03, a: 0.35, dry: 0.6, seed: k + 20 }); // prettier-ignore
    P.fill(cast.keep('clothriver', () => P.curve(way('-2.9 -2.5, -2.0 -2.75, -.9 -2.8, .6 -2.95, 2.0 -3.0, 3.4 -3.05, 3.4 -3.4, 1.8 -3.35, .2 -3.3, -1.4 -3.1, -2.6 -2.95, -3.5 -2.5'), true, 5)), { col: [0.62, 0.68, 0.76], ink: 0.1, ink2: 0.45, key: 0.6, body: 0.5 }); // prettier-ignore
    sideHill(P, -3.7, -2.5, 0.9, BOARD_A, 7);
    P.push(5.3, 0);
    for (const q of [-1, 1]) P.stroke([[q * 2.0, -3.7, 1], [q * 2.0, -2.45, 1]], { w: 0.13, col: [0.62, 0.43, 0.27], dry: 0.1, even: 0.1, seed: 3 }); // prettier-ignore
    seaRow(P, -2.85, 1.95, 0.5, -0.22 * t, { ...SEAS[0], ink: 0.35, key: 0.75 });
    seaRow(P, -3.2, 1.95, 0.55, 0.26 * t, { ...SEAS[1], ink: 0.3, key: 0.85 });
    P.pop();
    // snow falls out of a box on ropes
    for (const q of [-1, 1]) P.stroke([[5.05 + q * 0.45, 1.75, 1], [5.05 + q * 0.3, 3.2, 1]], { ...rope, seed: q + 5 }); // prettier-ignore
    P.push(5.05, 1.55, 0.07 * sin(t * 3));
    P.fill(way('-.55 -.12, -.6 .22, .6 .22, .55 -.12'), { col: [0.62, 0.43, 0.27], ink: 0.25, ink2: 0.55, key: 0.7, body: 0.5 });
    P.pop();
    for (let k = 0; k < 26; k++) {
      const v = (t * 0.3 + cast.rnd(k, 71)) % 1;
      P.dot(4.55 + 0.95 * cast.rnd(k, 72) + 0.12 * sin(t + k), 1.5 - v * 2.2, 0.032, 0.032, 'white', 0.9 * (1 - v) * (0.3 + 0.7 * burn));
    }
    // small soldiers build it: two at the rope, two with hammers, one who turns the sea
    const heave = 0.09 * sin(t * 1.3);
    cast.clay(P, -6.95, -2.75, 1.05, { spear: false, ink: 0.4, eye: 0.7, lift: 0.75 + heave, lift2: 0.1, tilt: 0.1, turn: 0.08 + heave * 0.4 });
    cast.clay(P, -6.3, -3.0, 1.05, { spear: false, ink: 0.4, eye: 0.7, lift: 0.1, lift2: 0.8 + heave, tilt: -0.1, turn: 0.12 + heave * 0.4 });
    hammers(P, -1.75, -3.0, 0.95, -1, t, 0);
    hammers(P, 2.95, -2.65, 0.85, 1, t, 0.45);
    const a = -t * 1.6;
    P.stroke([[7.2, -3.0, 1], [7.4, -3.0, 1], [7.4 + 0.2 * cos(a), -3.0 + 0.2 * sin(a), 1]], { w: 0.07, col: 'gold', raw: true, dry: 0.1, even: 0.1, seed: 1 }); // prettier-ignore
    cast.clay(P, 7.75, -3.35, 1.05, { spear: false, ink: 0.4, eye: 0.7, lift: 0.05, lift2: 0.35 + 0.1 * sin(a), turn: 0.05 * sin(a) });
    cast.lamp(P, 0.3, -3.25, 1.5, t, burn);
    // rock all round: this is no sky
    P.fill(cast.keep('caverock', () => [[-60, -3.2], ...P.curve(CAVE, false, 3), [60, -3.2], [60, 60], [-60, 60]]), { ink: 1.25, ink2: 1.05, key: 0.9, body: 0.25 }); // prettier-ignore
    for (const q of [-1, 1]) P.fill(cast.keep('caveside' + q, () => [[q * 7.95, -2.9], [q * 60, -2.9], [q * 60, -60], [q * 8.6, -60], [q * 8.3, -5]]), { ink: 1.15, ink2: 1.5, key: 0.9, body: 0.2 }); // prettier-ignore
    P.stroke(cast.keep('caveline', () => P.curve(CAVE, false, 3).map(([x, y], k) => [x, y, 0.6 + 0.6 * cast.rnd(k >> 1, 8)])), { w: 0.07, raw: true, dry: 0.5, even: 0.4, seed: 2 });
    for (let k = 0; k < 15; k++) {
      const i = 6 + ((k * 2) % 29),
        [x, y] = CAVE[i],
        l = (0.35 + 0.8 * cast.rnd(k, 91)) * (abs(x - 0.7) < 1.8 ? 0.5 : 1), // his crown stays free
        b = (cast.rnd(k, 92) - 0.5) * 0.8 + 0.03 * sin(t * 0.7 + k);
      P.stroke([[x, y + 0.4, 1.3], [x + b * 0.3, y - l * 0.4, 0.9], [x + b, y - l, 0.3]], { w: 0.08, col: [0.5, 0.36, 0.24], dry: 0.35, seed: k }); // prettier-ignore
    }
    // beams with the wheels for the ropes
    for (const [x, y] of [[-3.6, 3.42], [-6.45, 2.5], [5.05, 3.2]]) { // prettier-ignore
      P.fill(cast.keep('wheel' + x, () => cast.E(x, y, 0.2, 0.2, 14)), { col: [0.62, 0.43, 0.27], ink: 0.3, key: 1, body: 0.5 });
      P.dot(x, y, 0.05, 0.05, 'gold', 0.9);
    }
    // the lamp burns low, the dark comes nearer from all sides
    if (fear > 0.02) P.soft(0.5, -0.4, lerp(17, 9.6, fear), lerp(13, 5.6, fear), 'ink', 0.9 * fear, { soft: -0.75 });
    if (fear > 0.02 && P.h > 6) for (const q of [-1, 1]) P.fill([[-30, -0.4 + q * lerp(13, 5.6, fear)], [30, -0.4 + q * lerp(13, 5.6, fear)], [30, q * 40], [-30, q * 40]], { ink: 2.2, flat: true, body: 0, a: 0.9 * fear }); // prettier-ignore
    footing(P, 1.3);
  },
  // he puts his hat over me until nothing is seen of me. s: 0 to 5.45
  taken(P, s, t) {
    const down = sm(1.3, 2.0, s), // his hat is on my head already; now it goes over me to the ground
      comes = sm(2.2, 3.2, s),
      goes = sm(3.7, 4.7, s),
      [ox, kx, Y, h] = [-0.85, 1.5, -2.75, 4.3],
      X = lerp(-14, ox - 0.1, comes) - 14 * goes; // where the shadow is
    Object.assign(P.cam, { x: lerp(0.1, 0.5, sm(2, 5.4, s)), y: -0.35, z: 1 + 0.05 * s });
    P.night(0.2);
    P.grey(0.95);
    P.hue = 0;
    P.paper(0.05, 0.25);
    this.greyHills(P, t);
    ashFall(P, t, 30);
    P.pure = true;
    if (X < ox - 1.2 && goes <= 0) {
      // his blue runs out of him, too: only what is under the hat stays red
      P.pure = false;
      P.hue = 1 - sm(0.7, 2.6, s);
      cast.old(P, ox, Y, h, { turn: 1, hatOn: 0, arm: 0.15, arm2: lerp(1.0, 0.15, sm(1.6, 2.3, s)), lean: 0.05 + 0.1 * hump(0.9, 1.5, 2.0, 2.5, s), mood: 'sad', gaze: [kx, -1.4], t });
      P.hue = 0;
      P.pure = true;
    }
    if (down < 1) cast.kid(P, kx, Y - 0.05, 2.15 * (1 - 0.6 * down), { turn: -1, hatOn: 0, scarfOn: 0, crouch: down, arm: 0.15, arm2: 0.1, mood: 'afraid', gaze: [ox, 0.9], t });
    if (comes > 0 && goes < 1) cast.shadow(P, X, Y - 0.5, 6.3, { reach: 0.1, reach2: 0.1, t });
    cast.hat(P, kx, Y + 1.84 - 1.74 * down, lerp(2.7, 3.4, down), 0, { tip: 1 });
    P.pure = false;
    footing(P, 1.3);
  },
  greyHills(P, t) {
    P.layer(0.4);
    cast.hills(P, 4, -12, 4, -2.6, 4.2, { ink: 0.26, line: 0.035, lineA: 0.5 });
    cast.hills(P, 9, -2, 13, -2.8, 3.2, { ink: 0.24, line: 0.03, lineA: 0.45 });
    P.layer(0.7);
    P.fill(cast.keep('greyground', () => [...Array.from({ length: 31 }, (_, k) => [-18 + k * 1.2, -2.5 + 0.25 * sin(k * 0.7) + 0.08 * sin(k * 2.3)]), [18, -30], [-18, -30]]), { ink: 0.3, ink2: 0.6, key: 0.2, body: 0.2 }); // prettier-ignore
    P.layer(1);
  },
  // the hat lies in the grey world. It lifts a little, two eyes look left and right; then I stand up. s: 0 to 3.05
  hatLifts(P, s, t) {
    const peep = sm(0.75, 1.15, s),
      rise = sm(1.95, 2.8, s),
      y = lerp(lerp(-3.05, -1.95, peep), 0.1, rise) + 0.03 * hump(0.4, 0.5, 0.6, 0.75, s) * sin(t * 40);
    Object.assign(P.cam, { x: 0.3 - 0.25 * sm(0, 3, s), y: -0.35 + 0.45 * rise, z: 1.12 - 0.08 * rise });
    P.night(0.1);
    P.grey(1);
    P.hue = 0;
    P.paper();
    this.greyHills(P, t);
    // the plum tree, without its flowers
    cast.plum(P, -5.3, -2.7, 3.3, { open: 0, sway: 0.04 * sin(t) });
    ashFall(P, t, 40);
    P.pure = true;
    P.push(0.4, 0);
    cast.close(P, 'kid', 0, y, 2.3, {
      mood: rise > 0.4 ? 'sad' : 'afraid',
      gaze: s < 1.35 ? [-7, -2.4] : s < 1.8 ? [7, -2.2] : [-6, 0.4],
      hatOn: 1.05,
      tip: lerp(0.9, 0.12, max(0.55 * peep, rise)),
      t,
      wind: 0.6,
    });
    P.pop();
    P.pure = false;
    // the ground before me, white with ash
    P.fill(cast.keep('ashground', () => [...Array.from({ length: 41 }, (_, k) => [-16 + k * 0.8, -2.35 + 0.16 * sin(k * 0.55 + 1) + 0.05 * sin(k * 2.1)]), [16, -30], [-16, -30]]), { ink: 0.1, ink2: 0.55, key: 0.75, body: 0.5 }); // prettier-ignore
    for (let k = 0; k < 14; k++) {
      const x = -9 + k * 1.35;
      P.stroke([[x, -2.75 - 0.35 * (k % 4), 0.4], [x + 0.6, -2.72 - 0.35 * (k % 4), 1], [x + 1.3, -2.77 - 0.35 * (k % 4), 0.3]], { w: 0.04, a: 0.35, dry: 0.7, seed: k });
    }
    windOver(P, t, 0.8);
  },
  // far: a small red point in a world without colours. s: 0 to 2.35
  alone(P, s, t) {
    // beginning with me, the camera goes back and back, until I am a red dot
    const go = sm(1.0, 3.4, s),
      far = sm(0.05, 1.75, s);
    Object.assign(P.cam, { x: lerp(7.5, 3.4, far), y: lerp(-1.75, -0.3, far), z: 0.88 * 3.6 ** (1 - far) });
    P.night(0.1);
    P.grey(1);
    P.paper(0, 0.05);
    P.hue = 0;
    village(P, t, { lit: 0, crack: 1, people: 0.75, bare: 1 });
    P.pure = true;
    cast.kid(P, 7.6 - 1.5 * go, -2.34, 1.02, { turn: -1, mood: 'sad', gaze: [CRACK, -2.7], hatOn: 1.3, walk: s * 7.5, step: 0.7 * sm(1.0, 1.3, s), arm: 0.15, wind: 0.9, t });
    P.pure = false;
    ashFall(P, t, 60);
    windOver(P, t, 1);
  },
  descend(P, s, t) {
    const c = P.cam,
      u = ramp(0.2, 4.6, s),
      x = lerp(-3.6, 3.66, u),
      y = lerp(2.4, -2.48, u),
      n = floor((x + 3.6) / 0.58);
    c.x = lerp(-0.6, 5.0, sm(0.2, 5.8, s));
    c.y = lerp(0.7, -1.3, sm(0.2, 5.0, s));
    c.z = lerp(0.86, 1.22, sm(0.3, 4.6, s)) - 0.12 * sm(4.8, 7.4, s);
    P.night(1);
    P.paper(1.3, 1.0);
    const flash1 = sm(11.2, 12.0, s),
      // the ring: round five of them, who wake when the light comes. They stand on the ground on which I stand. [middle, half width, half depth]
      [rx, ry, ra, rb] = [6.9, -2.62, 2.75, 0.2],
      go = ramp(5.0, 7.6, s),
      burn = ramp(8.2, 9.15, s),
      gone = s - 9.15,
      kx = x,
      ky = -2.6,
      on = sm(4.6, 5.0, s),
      sx = kx + 0.75,
      sy = lerp(y, ky, on) + 1.15 + 0.35 * flash1;
    if (gone > 0 && gone < 1.8) P.lamps.push([rx, ry + 1, 6, 'gold', 1.1 * (1 - gone / 1.8) ** 2]);
    P.lamps.push([sx, sy, 2.9 + 7 * flash1, 'fire', 1 + 1.3 * flash1]);
    P.lamps.push([sx, sy, 7, 'fire', 0.22]);
    // the walls of the shaft: pillars far and near, between them galleries, and on every one of them they stand in rows
    const seen = 0.12 + 0.88 * sm(1.6, 5.0, s);
    for (const [k, X0, w, ink] of [[0.24, 1.5, 0.3, 1.9], [0.24, 4.9, 0.3, 1.9], [0.24, -2.2, 0.3, 1.9], [0.36, -1.9, 0.5, 1.7], [0.36, 3.2, 0.5, 1.7], [0.36, 7.6, 0.5, 1.7]]) { // prettier-ignore
      P.layer(k);
      P.fill(cast.keep('shaft' + X0, () => [[X0 - w, -45], [X0 - w * 0.86, 40], [X0 + w * 0.86, 40], [X0 + w, -45]]), { ink, ink2: 2.4, key: 0.16, body: 0 }); // prettier-ignore
    }
    for (const [k, foot, h, d] of [[0.24, 2.55, 0.32, 0.26], [0.28, 1.4, 0.42, 0.34], [0.36, 0.2, 0.58, 0.46]]) { // prettier-ignore
      P.layer(k);
      P.stroke([[-9, foot, 1], [0, foot + 0.02, 1], [12, foot, 1]], { w: 0.025, dry: 0.5, a: 0.5 * seen, seed: k * 50 }); // prettier-ignore
      // at last all of them have seen the light
      for (let i = -14; i < 26; i++) cast.speck(P, i * d + 0.4, foot, h, 1.0, sm(9.9 + 0.06 * abs(i - 6), 10.3 + 0.06 * abs(i - 6), s), min(1, seen));
    }
    P.layer(1);
    // a pale light falls down from where I came
    P.glow(-3.5, 4.4, 4.2, [0.6, 0.62, 0.66], 0.45 * (1 - sm(3, 5, s)));
    // the stairs
    for (let i = -9; i < 13; i++) {
      const X = -3.3 + i * 0.58,
        Y = 2.4 - i * 0.39 - 0.02;
      P.fill(
        [
          [X - 0.3, Y],
          [X + 0.3, Y],
          [X + 0.3, Y - 45],
          [X - 0.3, Y - 45],
        ],
        { ink: 0.75, ink2: 2, key: 0.2 + (i & 1) * 0.12, body: 0.4 },
      );
      P.stroke(
        [
          [X - 0.3, Y, 1],
          [X + 0.3, Y, 1],
        ],
        { w: 0.04, dry: 0.3, a: 0.8, seed: i },
      );
    }
    // the floor of the pit
    P.fill(cast.keep('pitfloor', () => way('3.4 -2.4, 34 -2.4, 34 -45, 3.4 -45')), { ink: 0.75, ink2: 2, key: 0.3, body: 0.4 });
    P.stroke([[3.4, -2.41, 0.6], [6, -2.39, 1], [13, -2.41, 0.8]], { w: 0.04, dry: 0.6, a: 0.6 * seen, seed: 6 }); // prettier-ignore
    // it lies on the ground: from my feet it runs round them on both sides, closes, and burns the same way
    const half1 = (q) => cast.keep('ringhalf' + q, () => Array.from({ length: 33 }, (_, k) => [rx - cos((k / 32) * PI) * ra, ry + q * sin((k / 32) * PI) * rb, 0.85 + 0.3 * cast.rnd(k, 3)])),
      ringSide = (q) => {
        const l = half1(q);
        if (go > 0 && gone < 0) P.stroke(l, { w: 0.09, col: 'red', raw: true, pure: true, part: go, dry: 0.2, seed: 3 });
        if (burn > 0 && gone < 0) cast.sizzle(P, ...l[Math.round(burn * 32)].slice(0, 2), 0.32, t);
      };
    const five = () =>
      [-1.8, -0.9, 0, 0.9, 1.8].forEach((dx, k) => {
        const X = rx + dx,
          Y = ry;
        if (gone < 0)
          return void cast.clay(P, X, Y, 1.7, { ink: 0.75, key: 0.75, a: min(1, seen * 1.2), eye: sm(4.4 + k * 0.14, 4.8 + k * 0.14, s), spear: false });
        // in pieces one recognises
        for (let j = 0; j < 9; j++) {
          const kind = ['head', 'chest', 'arm', 'boot', 'shard', 'shard', 'hand', 'shard', 'boot'][j],
            up = cast.rnd(j, k + 60),
            vx = (cast.rnd(j, k + 40) - 0.5) * 4.6,
            vy = 1.4 + 3.2 * cast.rnd(j, k + 50),
            fall = (vy + sqrt(vy * vy + 14 * 1.6 * up)) / 7, // so long until it lies
            g = min(gone, fall),
            z = Y - 0.14 - 0.4 * cast.rnd(j, k + 70);
          P.push(X + vx * g, max(z, z + 1.6 * up + vy * g - 3.5 * g * g), j * 1.3 + g * (5 - (j % 9)), j % 2 ? 0.46 : -0.46, 0.46);
          cast.piece(P, kind, 0.35, kind === 'head' ? 0.8 * (1 - 0.7 * sm(0.6, 2, gone)) : 0, j + k);
          P.pop();
        }
      });
    ringSide(1);
    five();
    ringSide(-1);
    const stepY = 2.4 - min(12, n) * 0.39,
      h = cast.kid(P, kx, lerp(max(y, stepY - 0.39) + 0.02, ky, on), 1.5, {
        turn: 1,
        walk: t * 7.5,
        step: u > 0 && u < 1 ? 0.8 : 0,
        arm: lerp(1.75, 2.5, max(flash1, 0.6 * sm(9.0, 9.4, s))),
        arm2: 0.2,
        hatOn: 1,
        t,
        wind: 0.2,
        look: 0.15,
      });
    P.stroke(
      [
        [h[1][0] - 0.02, h[1][1] - 0.1, 1],
        [h[1][0] + 0.04, h[1][1] + 0.3, 0.8],
      ],
      { w: 0.035, col: [0.4, 0.26, 0.14] },
    );
    cast.sizzle(P, h[1][0] + 0.04, h[1][1] + 0.34, 0.26 + 0.5 * flash1, t);
    this.hand = [h[1][0], h[1][1] + 0.3];
    if (gone > 0 && gone < 1.6) {
      P.glow(rx, ry + 0.7, 3.4, 'fire', 0.9 * (1 - gone / 1.6) ** 2);
      for (let k = 0; k < 40; k++) {
        const a = (k / 40) * TAU,
          e = 1 - exp(-gone * 3),
          X = rx + cos(a) * ra * (1 + 0.5 * e),
          Y = ry + sin(a) * rb + (2.4 + 0.8 * cast.rnd(k, 9)) * e - gone * gone;
        P.spark(X, Y - 0.25, X, Y, 0.035, k % 2 ? 'gold' : 'vermilion', 1 - gone / 1.6);
      }
    }
    footing(P);
    const open = sm(11.6, 13.0, s);
    if (open > 0) P.glow(this.hand[0], this.hand[1], 1 + 9 * open, 'fire', 0.7 * open);
  },
  // the camera stands before one sleeping soldier; his eyes open; then it rises to where one fights from
  eye(q, t) {
    if (this.who === null) {
      let b = -1,
        bd = 1e9;
      for (let i = 0; i < nA; i++) {
        if (st[i] || ty[i] > 0 || fm[i]) continue;
        // in the first row, looking towards the hero
        const dx = hero.x - px[i],
          dz = hero.z - pz[i],
          d = hypot(dx, dz);
        if (d > 5 && d < 60) {
          let s = d + 4 * cast.rnd(i, 1) + (rad[i] > 0.35 ? 50 : 0) - (30 * (ux[i] * dx + uz[i] * dz)) / d;
          if (s >= bd) continue;
          for (const f of [1.5, 2.6, 3.8]) near(px[i] + ux[i] * f, pz[i] + uz[i] * f, 0.95, (j) => j !== i && (s += 40)); // nobody may stand between him and us
          if (s < bd) {
            bd = s;
            b = i;
          }
        }
      }
      this.who = b < 0 ? 0 : b;
      this.eyes = [];
      near(px[this.who], pz[this.who], 13, (i) => !st[i] && this.eyes.push(i));
    }
    const i = this.who,
      a = sm(36.2, 38.5, t),
      e = a * a * (3 - 2 * a),
      yaw = atan2(ux[i], uz[i]) + 0.12;
    q.x = lerp(px[i], hero.x, e);
    q.z = lerp(pz[i], hero.z - 1.1, e);
    q.y = lerp(0.78, 0, e);
    q.D = lerp(2.35, 32, e);
    q.p = lerp(0.1, 0.98, e);
    q.yaw = lerp(yaw, 0, e);
    q.ux = q.uz = 0;
    const open = sm(35.7, 36.2, t),
      shut = 1 - sm(37.6, 38.4, t);
    // while the scene goes away `left` has already closed them
    for (const j of this.eyes || []) {
      const d = hypot(px[j] - px[i], pz[j] - pz[i]);
      aw[j] = 0.25 * shut * (j === i ? open : cast.rnd(j, 3) < 0.6 ? sm(36.5 + d * 0.09, 36.8 + d * 0.09, t) : 0); // at 0.25 he is fully awake
    }
  },
};
