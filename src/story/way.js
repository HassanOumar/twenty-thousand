// ───────── the whole way in one picture, as if the earth were cut open: on top the village and I, below it a tunnel with six places on it, at the bottom the Emperor in
// his hall with all the colours and my master. In every place stands who waits there; once it is won he is gone, and its colour is there instead.
// Seen in the first memory, after every won night (tales 'way-1' to 'way-5'), and small on the map (wayStill).
//   wayDown(P, t, { won: how many places are free, free: 0 to 1 how much the last of them is, line: how far my line reaches (0 on top, 1 the first place … 6 the hall),
//     at: where I am on it, spark: a spark runs ahead down to here and shows the places one after the other, part: how much is painted, near })
const WAYS = [
  // place, x and y of the middle of its floor, half its width, height, the colour that comes back there
  ['pit', -5.0, 0.95, 1.95, 1.62, 'gold'],
  ['river', 0.0, 0.6, 2.1, 1.6, 'malachite'],
  ['town', 5.0, 0.3, 1.95, 1.75, 'vermilion'],
  ['wall', 5.15, -2.3, 1.9, 1.7, 'rose'],
  ['harbour', -5.15, -2.3, 1.95, 1.62, 'indigo'],
  ['palace', 0.0, -3.5, 3.0, 2.95, 'ink'],
];
const WAY_TOP = 2.95; // the ground of the village
// the line of powder: from me down the stairs, through every place; one piece for each place
const WAY_LINE = [
  way('-7.55 2.98, -7.45 2.5, -7.4 1.8, -7.1 1.25, -6.4 1.0, -5.0 .98'),
  way('-5.0 .98, -3.9 .96, -2.9 .98, -2.4 .76, -1.4 .64, 0 .64'),
  way('0 .64, 1.3 .62, 2.3 .66, 2.8 .46, 3.7 .34, 5.0 .34'),
  way('5.0 .34, 6.6 .32, 7.5 .1, 7.6 -.85, 7.3 -1.9, 6.5 -2.24, 5.15 -2.26'),
  way('5.15 -2.26, 3.9 -2.24, 3.0 -1.75, 2.75 -.72, 1.5 -.26, -1.5 -.26, -2.75 -.72, -3.0 -1.75, -3.9 -2.24, -5.15 -2.26'),
  way('-5.15 -2.26, -6.6 -2.3, -7.1 -2.8, -6.3 -3.35, -4.4 -3.42, -2.7 -3.44, -1.7 -3.44'),
];
// so far along the last piece I go when a place is next: to its door
const WAY_DOOR = [0.82, 0.82, 0.82, 0.82, 0.93, 0.84];
const wayAlong = (l, u) => {
  const n = clamp(u, 0, 0.9999) * (l.length - 1),
    k = floor(n);
  return [lerp(l[k][0], l[k + 1][0], n - k), lerp(l[k][1], l[k + 1][1], n - k)];
};
// even steps, so that whoever walks on it does not hurry through the short pieces
const wayEven = (l) => {
  const d = [0];
  for (let k = 1; k < l.length; k++) d.push(d[k - 1] + hypot(l[k][0] - l[k - 1][0], l[k][1] - l[k - 1][1]));
  let k = 0;
  return Array.from({ length: 41 }, (_, i) => {
    const s = (i / 40) * d.at(-1);
    while (k < l.length - 2 && d[k + 1] < s) k++;
    return wayAlong([l[k], l[k + 1]], (s - d[k]) / (d[k + 1] - d[k] || 1));
  });
};
const wayLines = () => WAY_LINE.map((l, k) => cast.keep('wayline' + k, () => wayEven(stage.P.curve(l, false, 8))));
// where I am: 0 on top, 1 in the first place …
const wayPoint = (at) => {
  const k = clamp(floor(at), 0, 5);
  return at >= 6 ? wayLines()[5].at(-1) : wayAlong(wayLines()[k], at - k);
};
// a cave with a flat floor, its middle at x, its floor at y. `in1`: so much smaller, for what lies inside the rim
const cave = (w, h, seed, in1 = 0) =>
  cast.keep('cave' + seed + in1, () => {
    const l = [];
    for (let k = 0; k <= 40; k++) {
      const a = PI * (1 - k / 40),
        n = 1 + 0.03 * sin(k * 0.55 + seed * 2.3) + 0.02 * sin(k * 1.15 + seed);
      l.push([Math.sign(cos(a)) * abs(cos(a)) ** 0.66 * (w * n - in1), abs(sin(a)) ** 0.58 * (h * n - in1) + in1 * 0.25]);
    }
    for (let k = 1; k < 12; k++) l.push([w - in1 - (k / 12) * 2 * (w - in1), in1 * 0.25 - 0.06 - 0.03 * sin(k * 2 + seed)]);
    return l;
  });
// who waits there, looking to where I come from: into the first three places from the left, into the wall and the harbour from the right
const WAY_WHO = {
  walker: way('-.3 0, -.28 .42, -.2 .66, -.42 .5, -.62 .62, -.74 .5, -.5 .26, -.62 .8, -.36 1.02, -.13 1.06, -.15 1.3, .02 1.38, .17 1.28, .13 1.06, .38 1.0, .55 .66, .6 .22, .44 .2, .36 .56, .26 .66, .34 .4, .46 0, .2 0, .06 .42, -.06 0'),
  serpent: way('-1.02 .86 .55, -.86 1.0 .9, -.6 .9 1.05, -.5 .5 1.1, -.28 .2 1.1, .02 .34 1.05, .16 .74 1, .42 .82 .95, .62 .46 .85, .84 .26 .7, 1.12 .46 .5, 1.36 .4 .2'),
  jaw: way('-1.0 .98, -1.3 1.02, -1.52 .9, -1.36 .84, -1.5 .74, -1.2 .7, -.94 .76'),
  wave: way('-1.74 .1, -1.62 .6, -1.24 1.02, -.66 1.3, -.05 1.33, .42 1.14, .74 .8, .56 .84, .6 .58, .4 .74, .34 .46, .2 .7, .04 .5, -.1 .76, -.36 .7, -.52 .46, -.42 .24, 0 .14, 1.7 .08'),
};
const WAY_FOAM = [
  way('-1.5 .7 .5, -1.1 1.08 1, -.5 1.26 1, .05 1.24 1, .44 1.02 1, .66 .82 .5'),
  way('-1.45 .4 .4, -1.05 .78 1, -.55 1.02 1, -.1 1.0 .5'),
  way('-1.2 .28 .4, -.9 .52 1, -.6 .76 .4'),
];
const wayWho = (P, p, a, o = {}) => P.fill(p, { ink: 1.25, ink2: 0.7, key: 0.45, body: 0.2, a, soft: true, ...o });
const wayEyes = (P, l, a, t) => {
  for (const [x, y] of l) (P.dot(x, y, 0.035, 0.026, 'fire', a), P.glow(x, y, 0.2, 'fire', 0.4 * a * (0.85 + 0.15 * sin(t * 2 + x))));
};
// what is inside. a: painted so far, c: how much of the colour is back (then nobody waits there any more), lit: how much light falls into it
const WAY_IN = {
  pit(P, t, a, c) {
    if (c < 1) {
      P.push(0.5, 0.06, 0.02 * sin(t * 0.9), 1.02);
      wayWho(P, WAY_WHO.walker, a * (1 - c));
      wayEyes(P, [[-0.08, 1.2], [0.05, 1.21]], a * (1 - c), t); // prettier-ignore
      P.pop();
    }
    // rows of soldiers; afterwards only their lamps
    for (let j = 0; j < 2; j++)
      for (let i = -4; i < 5; i++) {
        const x = i * 0.36 + j * 0.16;
        if (c < 1) cast.speck(P, x, 0.2 - j * 0.16, 0.4 + j * 0.06, 0.8 - j * 0.15, 0, a * (1 - c));
      }
    if (c > 0)
      for (const [x, y, s] of [[-1.25, 0.95, 0.75], [-0.6, 1.18, 0.6], [0.2, 1.05, 0.85], [0.85, 1.2, 0.6], [1.35, 0.85, 0.7]]) // prettier-ignore
        cast.lantern(P, x, y, s * c, { col: 'gold', lit: 0.8 * c, k: c, sway: 0.06 * sin(t * 1.3 + x) });
    if (c > 0) for (let i = 0; i < 9; i++) P.fill(cast.keep('wayclod' + i, () => cast.E(-1.4 + i * 0.34, 0.05, 0.09 + 0.05 * cast.rnd(i, 7), 0.06, 5, i)), { ink: 0.7, key: 0.4, a: c }); // prettier-ignore
  },
  river(P, t, a, c) {
    if (c > 0) for (const [s, x0, x1, h] of [[4, -1.8, 0.3, 1.0], [7, -0.5, 1.8, 0.8]]) cast.hills(P, s, x0, x1, 0.3, h, { ink: 0.1, col: 'malachite', k: 0.9 * c, line: 0.03, part: c }); // prettier-ignore
    if (c < 1) {
      P.push(0.35, 0.02 + 0.03 * sin(t * 1.1), 0);
      P.pure = true;
      P.fill(cast.keep('wayserpent', () => thickLine(P.curve(WAY_WHO.serpent, false, 6), 0.27)), { ink: 1.25, ink2: 0.8, key: 0.45, body: 0.2, a: a * (1 - c) }); // prettier-ignore
      P.pure = false;
      wayWho(P, WAY_WHO.jaw, a * (1 - c));
      wayEyes(P, [[-1.16, 0.92]], a * (1 - c), t);
      P.pop();
    }
    for (let j = 0; j < 4; j++)
      P.stroke(
        cast.keep('waysilver' + j, () =>
          Array.from({ length: 11 }, (_, k) => [-1.9 + k * 0.38, 0.03 + j * 0.095 + 0.035 * sin(k * 1.4 + j * 2), 0.5 + 0.5 * sin(k + j)]),
        ),
        { w: 0.07, a: 0.85 * a, dry: 0.4, col: j % 2 ? 'white' : [0.55, 0.6, 0.66], seed: j, pure: true },
      );
    if (c > 0) for (let i = 0; i < 7; i++) P.stroke([[-1.6 + i * 0.5, 0.05, 1], [-1.62 + i * 0.5 + 0.05 * sin(t + i), 0.5 + 0.15 * (i & 1), 0.3]], { w: 0.045, col: 'malachite', part: c, seed: i, dry: 0.2 }); // prettier-ignore
  },
  town(P, t, a, c) {
    if (c < 1) {
      // the lion looks over the roofs
      P.push(0.25, 0.98 + 0.03 * sin(t * 1.4), 0.05 * sin(t * 0.8));
      wayWho(P, cast.keep('waymane', () => Array.from({ length: 30 }, (_, k) => { const f = (k / 30) * TAU, r = k & 1 ? 0.52 : 0.68; return [cos(f) * r, sin(f) * r * 0.86]; })), a * (1 - c)); // prettier-ignore
      wayWho(P, cast.keep('wayface', () => cast.E(-0.06, -0.05, 0.36, 0.3, 14)), a * (1 - c), { ink: 0.5, ink2: 0.8, key: 0.7 });
      wayEyes(P, [[-0.24, 0.05], [0.08, 0.06]], a * (1 - c), t); // prettier-ignore
      P.pop();
    }
    for (const [x, s, col, f] of [
      [-1.22, 0.66, 'indigo', 1],
      [1.22, 0.7, 'malachite', 1],
      [0.62, 0.52, 'vermilion', 1],
      [-0.42, 0.56, 'vermilion', 1],
    ])
      cast.house(P, x, 0.02, s, { col, k: 0.75 * c, floors: f, part: a, lit: c * 0.9, ink: 0.55 });
    if (c > 0)
      for (let k = 0; k < 5; k++) cast.lantern(P, -1.1 + k * 0.55, 1.06 - 0.16 * sin((k / 4) * PI), 0.72 * c, { col: 'red', lit: 0.8 * c, k: c, sway: 0.06 * sin(t * 1.3 + k) });
  },
  wall(P, t, a, c) {
    // the great wall with its tower; the wheel rolls on it
    if (c < 1) {
      P.push(-0.62 + 0.1 * sin(t * 0.5), 1.0, -0.22 * sin(t * 0.5), 0.46);
      const w = cast.keep('waywheel', () => Array.from({ length: 41 }, (_, k) => [cos((k / 40) * TAU), sin((k / 40) * TAU), 0.8 + 0.3 * cast.rnd(k, 3)]));
      P.fill(cast.keep('waywheelshape', () => thickLine(w, 0.3)), { ink: 1.2, key: 0.5, body: 0.2, a: a * (1 - c) });
      for (let k = 0; k < 3; k++) (P.push(0, 0, (k / 3) * PI), P.fill(way('-.92 -.07, -.92 .07, .92 .07, .92 -.07'), { ink: 1.2, key: 0.45, body: 0.2, a: a * (1 - c) }), P.pop()); // prettier-ignore
      P.pop();
    }
    P.fill(
      cast.keep('waywall', () =>
        way(
          '-1.62 0, -1.6 .54, -1.44 .54, -1.44 .44, -1.26 .44, -1.26 .54, -1.08 .54, -1.08 .44, -.9 .44, -.9 .54, -.72 .54, -.72 .44, -.54 .44, -.54 .54, -.36 .54, -.36 .44, -.18 .44, -.18 .54, .02 .54, .02 .98, .17 .98, .17 .88, .31 .88, .31 .98, .49 .98, .49 .88, .63 .88, .63 .98, .78 .98, .78 .5, 1.0 .44, 1.62 .3, 1.66 0',
        ),
      ),
      { ink: 0.6, ink2: 0.95, key: 0.55, body: 0.3, a },
    );
    P.fill(way('.28 0, .28 .26, .4 .36, .52 .26, .52 0'), { ink: 2.2, key: 0, body: 0, a });
    if (c > 0) cast.plum(P, -0.7, 0.02, 0.82, { open: c, k: c, part: c, sway: 0.05 * sin(t) });
    for (let k = 0; k < 20; k++) {
      const v = (t * 0.08 + cast.rnd(k, 41)) % 1;
      P.dot(-1.55 + cast.rnd(k, 42) * 3.1 + 0.08 * sin(t + k), 1.45 - v * 1.4, 0.026, 0.026, 'white', a * hump(0, 0.1, 0.85, 1, v));
    }
  },
  harbour(P, t, a, c) {
    if (c < 1) {
      P.push(0.16 * sin(t * 0.6), 0.04 * sin(t * 1.2));
      wayWho(P, WAY_WHO.wave, a * (1 - c), { ink: 1.15, ink2: 0.6 });
      for (const [k, l] of WAY_FOAM.entries()) P.stroke(l, { w: 0.05, col: 'white', a: 0.75 * a * (1 - c), seed: k, pure: true });
      P.pop();
    }
    if (c > 0)
      // paper boats on a quiet sea
      for (const [x, s] of [[-0.9, 0.5], [0.15, 0.8], [1.1, 0.55]]) { // prettier-ignore
        P.push(x, 0.3 + 0.03 * sin(t * 1.1 + x), 0.05 * sin(t * 0.9 + x), s);
        P.fill(way('-.6 .3, -.36 -.1, .36 -.1, .6 .3, .18 .16, 0 .52, -.18 .16'), { col: 'white', ink: 0.02, ink2: 0.16, key: 0.7, a: c });
        P.pop();
      }
    for (let j = 0; j < 3; j++)
      P.stroke(
        cast.keep('waysea' + j, () =>
          Array.from({ length: 15 }, (_, k) => [-1.8 + k * 0.257, 0.32 - j * 0.12 + (k & 1 ? 0.06 : -0.02), 0.6 + 0.4 * sin(k * 2 + j)]),
        ),
        { w: 0.09, a, dry: 0.3, col: 'indigo', k: c, seed: j },
      );
  },
  palace(P, t, a, c, near, left) {
    // his great shadow on the wall over a small lamp; what he has stolen lies there in heaps, and my master is with him
    if (a < 0.4) return;
    if (c > 0.5) {
      // all is won: no shadow any more, the night has stars again, and the two of them look up
      for (let k = 0; k < 34; k++) {
        const x = (cast.rnd(k, 41) - 0.5) * 4.6;
        P.dot(x, 0.95 + cast.rnd(k, 42) * (1.6 - 0.1 * x * x), 0.02 + 0.014 * cast.rnd(k, 43), undefined, 'white', a * (0.6 + 0.35 * sin(t * 1.3 + k)));
      }
      P.glow(0.2, 1.95, 1.0, 'gold', 0.35 * a);
      cast.bloom(P, 0.2, 1.95, 0.62, 0.55 + 0.02 * sin(t), { col: 'gold', col2: 'rose', n: 44, life: 3, seed: 4, w: 0.04, tail: 0.5, fall: 0.1 });
      P.pure = true;
      cast.old(P, -0.55, 0, 1.15, { turn: 1, hatOn: 0, look: 0.35, arm: 0.5, t });
      cast.boy(P, 0.35, 0, 0.72, { turn: -1, look: 0.35, t });
      P.pure = false;
      return;
    }
    const f = 1 + 0.012 * sin(t * 6);
    P.glow(0.1, 1.5, 2.5, [1, 0.5, 0.17], 0.36 * a * f);
    cast.shadow(P, 0.15, 0.02, 2.55 * f, { tremble: 0.35, reach: 0.12 + 0.05 * near, reach2: 0.1, a: 0.95 * a, t });
    P.pure = true;
    for (const [x, col, k] of [[-2.35, 'gold', 0], [-1.6, 'malachite', 1], [1.05, 'vermilion', 2], [1.85, 'rose', 3], [2.5, 'indigo', 4]]) { // prettier-ignore
      const q = left[k];
      if (q <= 0) continue;
      P.push(x, -0.02, 0, 0.42 + 0.34 * q, 0.3 + 0.5 * q);
      P.fill(cast.keep('wayheap' + k, () => Array.from({ length: 15 }, (_, i) => { const u = i / 14; return [u * 1.5 - 0.75, 0.62 * sin(PI * u) ** 1.4 * (0.92 + 0.16 * cast.rnd(i, k + 3))]; })), { col, ink: 0, ink2: 0.25, key: 0.7, body: 0, a: a * min(1, q * 2) }); // prettier-ignore
      P.pop();
      P.glow(x, 0.25, 0.8, col, 0.4 * a * q * (0.9 + 0.1 * sin(t * 1.6 + x)));
    }
    cast.old(P, -0.95, 0, 1.0, { turn: 1, hatOn: 0, look: 0.3 + 0.1 * sin(t * 0.7), arm: 0.25 });
    P.pure = false;
    cast.lamp(P, -0.42, 0.06, 0.55, t, 1);
  },
};
function wayDown(P, t, o = {}) {
  const { won = 0, line = 0, at = 0, part = 1, near = 0, free = 1, spark = 0 } = o,
    // how much of a place's colour is there; the place that has just been won gets it now
    colOf = (k) => (k < won - 1 ? 1 : k === won - 1 ? free : 0);
  Object.assign(P.cam, { x: 0, y: -0.3 - 0.1 * near, z: 0.925 + 0.045 * near });
  P.night(0.12);
  P.grey(1 - 0.12 * won);
  P.paper();
  // the land on top; what is new on the paper appears whole
  P.layer(0.9);
  faint(P, ramp(0, 0.2, part), () => {
    cast.hills(P, 4, -9, 5, WAY_TOP - 0.1, 1.5, { ink: 0.3, col: 'malachite', k: 0.6 * colOf(1) });
    cast.hills(P, 7, 0, 11, WAY_TOP - 0.1, 1.2, { ink: 0.26, col: 'malachite', k: 0.5 * colOf(1) });
  });
  P.layer(1);
  [
    [-3.2, 0.62, 'indigo', 1, 4],
    [-2.2, 0.72, 'vermilion', 2, 2],
    [-1.05, 0.6, 'indigo', 1, 4],
    [0.1, 0.75, 'vermilion', 2, 2],
    [1.25, 0.6, 'rose', 1, 3],
  ].forEach(([x, s, c, f, k], i) => faint(P, ramp(0.15 + 0.06 * i, 0.3 + 0.06 * i, part), () => cast.house(P, x, WAY_TOP - 0.08, s, { col: c, k: 0.75 * colOf(k), floors: f, lit: 0.9 * colOf(0) })));
  faint(P, ramp(0.4, 0.55, part), () => {
    cast.plum(P, 4.2, WAY_TOP - 0.1, 0.62, { open: colOf(3), k: colOf(3) });
    cast.pine(P, 6.6, WAY_TOP - 0.1, 1.0, { col: 'malachite', k: 0.8 * colOf(1), seed: 8 });
  });
  // the earth, cut open: layers of soil, each darker, with roots above and stones in them
  for (let j = 0; j < 5; j++)
    P.fill(
      cast.keep('wayearth' + j, () => [
        ...Array.from({ length: 61 }, (_, k) => [
          -13 + k * 0.434,
          j
            ? WAY_TOP - 0.35 - j * 1.35 + 0.28 * sin(k * 0.21 + j * 2.1) + 0.1 * sin(k * 0.63 + j * 5) + 0.03 * sin(k * 2.9)
            : WAY_TOP + 0.05 * sin(k * 1.3) + 0.04 * sin(k * 2.9),
        ]),
        [13, -22],
        [-13, -22],
      ]),
      { ink: [1.15, 1.45, 1.7, 1.95, 2.2][j], key: 0.12 + 0.03 * j, body: 0, a: ramp(0, 0.2, part) },
    );
  const soil = ramp(0.3, 0.7, part);
  for (let k = 0; k < 22; k++) {
    // roots hang into it
    const x = -8.5 + k * 0.8 + 0.4 * cast.rnd(k, 35),
      l = 0.15 + 0.4 * cast.rnd(k, 36);
    P.stroke([[x, WAY_TOP - 0.06, 1], [x + 0.1 * sin(k * 2), WAY_TOP - 0.1 - l * 0.6, 0.7], [x + 0.22 * sin(k * 3), WAY_TOP - 0.12 - l, 0.2]], { w: 0.035, a: 0.5 * soil, dry: 0.4, seed: k, col: 'pale', raw: true }); // prettier-ignore
  }
  for (let k = 0; k < 46; k++) {
    const x = -9 + cast.rnd(k, 31) * 18,
      y = WAY_TOP - 0.5 - cast.rnd(k, 32) * 7,
      r = 0.05 + 0.09 * cast.rnd(k, 33);
    if (k % 3) P.stroke([[x, y, 0.5], [x + 0.35, y + 0.03, 1], [x + 0.7, y - 0.03, 0.4]], { w: 0.03, a: 0.28 * soil, dry: 0.8, seed: k, col: 'pale', raw: true }); // prettier-ignore
    else P.fill(cast.keep('waystone' + k, () => cast.E(x, y, r * 1.5, r, 7, k)), { ink: 0.95, ink2: 1.5, key: 0.3, body: 0.3, a: soil });
  }
  // the tunnel that joins the places, with its steps: the way is there before I have gone it
  const L = wayLines(),
    dug = ramp(0.3, 0.85, part);
  L.forEach((l, k) => P.stroke(l, { w: 0.4, col: [0.33, 0.31, 0.29], raw: true, dry: 0.12, even: 0.25, seed: k + 20, part: ramp(k / 7, (k + 2) / 7, dug), pure: true }));
  L.forEach((l, k) => {
    for (let i = 1; i < 40; i++) {
      const [x, y] = l[i],
        [x1, y1] = l[i - 1],
        d = hypot(x - x1, y - y1) || 1;
      if (abs(y - y1) / d > 0.18 && dug > (k + i / 40) / 6) P.stroke([[x - 0.17, y - 0.03, 1], [x + 0.17, y - 0.03, 1]], { w: 0.035, col: 'pale', a: 0.5, dry: 0.3, seed: i }); // prettier-ignore
    }
  });
  WAYS.forEach(([id, x, y, w, h, col], k) => {
    const a = sm(0.35 + k * 0.08, 0.6 + k * 0.08, part),
      c = colOf(k),
      here = 1 - sm(0.3, 0.9, abs(at - k - 0.9)), // I stand there
      shown = max(here, sm(k + 0.55, k + 0.95, spark), c);
    if (a <= 0) return;
    P.push(x, y, 0, 0.8 + 0.2 * a);
    // a window into the place: bare paper, dim as long as nobody has brought light there. The Emperor's hall is dark
    P.fill(cave(w, h, k), id === 'palace' ? { ink: 1.0, key: 0.6, body: 0, a } : { ink: 0.9, key: 0.6, body: 0.4, a });
    P.fill(cave(w, h, k, 0.09), id === 'palace' ? { ink: 1.75, ink2: 1.35, key: 0.3, body: 0, a } : { ink: lerp(0.62, 0.02, shown), ink2: lerp(0.75, 0.24, shown), key: 0.5, body: 1, a, col, k: 0.2 * c }); // prettier-ignore
    WAY_IN[id](P, t, a, c, near, [0, 1, 2, 3, 4].map((j) => 1 - colOf(j)));
    P.pop();
    if (here > 0 || (spark > k + 0.6 && spark < k + 1.6)) P.lamps.push([x, y + 0.6, 2.6, 'fire', 0.4 * max(here, hump(k + 0.6, k + 0.95, k + 1.2, k + 1.6, spark))]);
  });
  // my line, and I
  for (let k = 0; k < 6; k++) {
    const u = clamp(max(line, spark) - k, 0, 1);
    if (u <= 0) break;
    P.pure = true;
    P.stroke(L[k], { w: 0.11, col: 'red', part: u, dry: 0.12, raw: true, even: 0.3, seed: k });
    P.pure = false;
    if (u < 1 && line < 6) {
      const e = wayAlong(L[k], u);
      cast.sizzle(P, e[0], e[1] + 0.05, 0.3, t);
    }
  }
  const me1 = wayPoint(at),
    ahead = wayPoint(min(6, at + 0.05));
  P.lamps.push([me1[0], me1[1] + 0.5, 1.8, 'fire', 0.6]);
  P.glow(me1[0], me1[1] + 0.5, 1.0, 'fire', 0.3);
  P.pure = true;
  cast.kid(P, me1[0], me1[1] - 0.02, 1.0, {
    won: won ? wonBy(won - 1, free) : undefined,
    turn: ahead[0] < me1[0] - 0.01 ? -1 : 1,
    hatOn: 1.2,
    look: at ? 0 : -0.35,
    walk: t * 9,
    step: o.walks ? 0.9 : 0,
    arm: 0.5,
    t,
    wind: 0.5,
  });
  P.pure = false;
}

// after a won night: a colour comes back up there, and I go on to the next place
const WAY_SAID = [
  'The Pit is behind me.|Next comes the Silver River.',
  'Two places are behind me.|Next comes the Paper Town.',
  'That is half of the way.|Next comes the Wall in the Snow.',
  'Only one place lies before his hall.|It is the Harbour.',
  'Only the night is still missing.|Below me waits the Emperor.',
];
WAY_SAID.forEach((text, k) => {
  tales['way-' + (k + 1)] = {
    title: 'The way down',
    mood: 'find',
    len: 8.4,
    say: [[0.7, 8.1, text, { ...TOLD, at: [0.5, 0.935], size: 46 }]],
    cues: [
      [0.8, () => snd.play('chime', { v: 0.6 })],
      [3.0, () => snd.play('steps', { v: 0.4 })],
    ],
    draw(P, t) {
      const go = sm(2.8, 6.4, t);
      wayDown(P, t, { won: k + 1, free: sm(0.6, 2.6, t), line: k + 1 + go * (WAY_DOOR[k + 1] + 0.02), at: k + 1 + go * WAY_DOOR[k + 1], walks: go > 0 && go < 1, near: sm(0, 8, t) });
    },
  };
});
// small, for the map: how things stand now
let wayPic = null;
const wayStill = (wide = 640) => {
  const won = PLACES.filter((id) => save.get('best.' + id + '.won', 0) > 0).length;
  if (wayPic?.won === won && wayPic.c.width === wide) return wayPic.c;
  const c = stage.still((P) => wayDown(P, 3, { won, line: won ? min(6, won + WAY_DOOR[min(5, won)] + 0.02) : 0, at: won ? min(5, won) + WAY_DOOR[min(5, won)] : 0 }), wide);
  if (c) wayPic = { won, c };
  return c;
};
