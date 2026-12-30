// ───────── the whole way in one picture, as if the earth were cut open: on top the grey village and I, below it six places, at the bottom the Emperor in his
// hall with all the colours. Seen in the opening, after every won night (tales 'way-1' to 'way-5'), and small on the map (wayStill).
//   wayDown(P, t, { won: how many places are free, line: how far my line reaches (0 on top, 1 the first place … 6 the hall), at: where I am on it, part: how much is painted, near })
const WAYS = [
  // place, x and y of the middle of its floor, half its width, height, the colour that comes back there
  ['pit', -4.7, 0.55, 1.75, 1.5, 'gold'],
  ['river', 0.0, 0.3, 1.95, 1.5, 'malachite'],
  ['town', 4.8, 0.5, 1.8, 1.6, 'vermilion'],
  ['wall', 5.0, -1.95, 1.8, 1.55, 'rose'],
  ['harbour', -5.0, -1.95, 1.8, 1.5, 'indigo'],
  ['palace', 0.0, -3.35, 2.9, 2.55, 'ink'],
];
const WAY_TOP = 2.95; // the ground of the village
// the line of powder: from me down the stairs, through every place; one piece for each place
const WAY_LINE = [
  way('-6.9 2.98, -6.75 2.4, -6.5 1.7, -6.1 .95, -5.4 .62, -4.7 .6'),
  way('-4.7 .6, -3.6 .6, -2.9 .52, -2.2 .4, -1.2 .35, 0 .35'),
  way('0 .35, 1.2 .35, 2.4 .42, 3.2 .52, 4.0 .55, 4.8 .55'),
  way('4.8 .55, 6.0 .5, 7.1 .1, 7.4 -.8, 6.9 -1.7, 5.0 -1.9'),
  way('5.0 -1.9, 3.7 -1.95, 3.0 -.95, 0 -.42, -3.0 -.95, -3.7 -1.9, -5.0 -1.9'),
  way('-5.0 -1.9, -6.2 -2.1, -6.3 -3.0, -4.6 -3.3, -2.6 -3.3, -1.1 -3.3'),
];
const wayAlong = (l, u) => {
  const n = clamp(u, 0, 0.9999) * (l.length - 1),
    k = floor(n);
  return [lerp(l[k][0], l[k + 1][0], n - k), lerp(l[k][1], l[k + 1][1], n - k)];
};
const wayLines = () => WAY_LINE.map((l, k) => cast.keep('wayline' + k, () => stage.P.curve(l, false, 8)));
// where I am: 0 on top, 1 in the first place …
const wayPoint = (at) => {
  const k = clamp(floor(at), 0, 5);
  return at >= 6 ? wayLines()[5].at(-1) : wayAlong(wayLines()[k], at - k);
};
// a cave with a flat floor, its middle at x, its floor at y
const cave = (x, y, w, h, seed) =>
  cast.keep('cave' + seed, () => {
    const l = [];
    for (let k = 0; k <= 26; k++) {
      const a = PI * (1 - k / 26),
        n = 1 + 0.07 * sin(k * 1.7 + seed * 2.3) + 0.05 * sin(k * 3.1 + seed);
      l.push([x + Math.sign(cos(a)) * abs(cos(a)) ** 0.72 * w * n, y + abs(sin(a)) ** 0.62 * h * n]);
    }
    for (let k = 1; k < 8; k++) l.push([x + w - (k / 8) * 2 * w, y - 0.09 - 0.05 * sin(k * 2 + seed)]);
    return l;
  });
const WAY_IN = {
  pit(P, t, a) {
    for (let j = 0; j < 3; j++)
      for (let i = -4 + (j & 1); i < 5; i++) cast.speck(P, i * 0.33 + j * 0.05, 0.42 - j * 0.2, 0.5 + j * 0.08, 0.75 - j * 0.12, 0, a);
  },
  river(P, t, a, col) {
    for (let j = 0; j < 4; j++)
      P.stroke(
        cast.keep('waysilver' + j, () =>
          Array.from({ length: 9 }, (_, k) => [-1.7 + k * 0.42, 0.08 + j * 0.13 + 0.05 * sin(k * 1.4 + j * 2), 0.5 + 0.5 * sin(k + j)]),
        ),
        { w: 0.07, a: 0.8 * a, dry: 0.4, col: j % 2 ? 'white' : 'indigo', k: 0.5 * col, seed: j },
      );
    // something as long as the river
    const back = cast.keep('wayserpent', () =>
      P.curve(way('-1.35 .2 .3, -1.05 .62 1, -.7 .3 1, -.4 .2 1, -.05 .72 1, .35 .3 1, .6 .28 1, .85 .75 1, 1.1 .95 .9'), false, 6),
    );
    P.stroke(back, { w: 0.2, a, dry: 0.15, seed: 3 });
    P.fill(way('1.0 .85, 1.1 1.12, 1.3 1.1, 1.62 .98, 1.55 .88, 1.25 .82'), { ink: 1.3, key: 0.4, body: 0, a });
    P.dot(1.26, 1.0, 0.035, 0.035, 'gold', a);
  },
  town(P, t, a, col) {
    for (const [x, s, c, f] of [
      [-1.0, 0.62, 'indigo', 1],
      [0.05, 0.72, 'vermilion', 2],
      [1.05, 0.6, 'malachite', 1],
    ])
      cast.house(P, x, 0.02, s, { col: c, k: 0.75 * col, floors: f, part: a, lit: col * 0.8, ink: 0.55 });
  },
  wall(P, t, a) {
    P.fill(
      way(
        '-1.5 0, -1.45 .62, -1.2 .62, -1.2 .5, -.95 .5, -.95 .62, -.7 .62, -.7 .5, -.42 .5, -.42 1.05, -.2 1.05, -.2 .92, 0 .92, 0 1.05, .22 1.05, .22 .92, .42 .92, .42 1.05, .6 1.05, .6 .5, .85 .5, .85 .62, 1.1 .62, 1.1 .5, 1.5 .5, 1.5 0',
      ),
      {
        ink: 0.75,
        ink2: 0.95,
        key: 0.4,
        body: 0.3,
        a,
      },
    );
    P.fill(way('-.02 0, -.02 .3, .1 .4, .22 .3, .22 0'), { ink: 2.2, key: 0, body: 0, a });
    for (let k = 0; k < 16; k++) {
      const v = (t * 0.09 + cast.rnd(k, 41)) % 1;
      P.dot(-1.4 + cast.rnd(k, 42) * 2.8 + 0.08 * sin(t + k), 1.35 - v * 1.3, 0.024, 0.024, 'white', a * hump(0, 0.1, 0.8, 1, v));
    }
  },
  harbour(P, t, a, col) {
    P.push(0.25, 0.3 + 0.03 * sin(t * 1.1), 0.03 * sin(t * 0.9));
    P.fill(way('-.75 .22, -.5 -.08, .5 -.08, .8 .3, .45 .2, -.45 .16'), { ink: 1.1, key: 0.4, body: 0.2, a });
    P.fill(way('-.05 .25, -.4 .5, -.35 .98, .12 1.08, .3 .6'), { ink: 0.3, key: 0.5, col: 'vermilion', k: 0.5 * col, a });
    P.pop();
    for (let j = 0; j < 3; j++)
      P.stroke(
        cast.keep('waysea' + j, () =>
          Array.from({ length: 13 }, (_, k) => [-1.6 + k * 0.27, 0.34 - j * 0.13 + (k & 1 ? 0.07 : -0.02), 0.6 + 0.4 * sin(k * 2 + j)]),
        ),
        { w: 0.08, a, dry: 0.3, col: 'indigo', k: col, seed: j },
      );
  },
  palace(P, t, a, col, near) {
    // his shadow on the wall, a lamp; every colour he has stolen lies about him, and my master is there
    for (const [x, c, r] of [
      [-2.0, 'gold', 1.3],
      [-1.0, 'vermilion', 1.2],
      [0.9, 'rose', 1.2],
      [1.7, 'malachite', 1.25],
      [2.35, 'indigo', 1.3],
    ])
      P.glow(x, 0.35 + 0.06 * sin(t + x), r * (1 - 0.45 * col), c, 0.75 * a * (1 - 0.7 * col));
    if (a > 0.5) {
      P.lamps.push([0, -2.5, 2.6, 'fire', 0.7]);
      P.push(0.15, 0.02, 0, 1, 1.12);
      cast.shadow(3, () =>
        cast.boy(P, 0, 0, 2.05 * (1 + 0.01 * sin(t * 6)), {
          arm: null,
          tilt: 0.05,
          lean: 0.02 * sin(t * 1.3),
          sway: sin(t * 1.7),
          look: 0.12 * near,
        }),
      );
      P.pop();
      P.pure = true;
      cast.old(P, 1.95, 0, 0.92, { turn: -1, hatOn: 0, look: 0.25, arm: 0.2 });
      P.pure = false;
    }
  },
};
function wayDown(P, t, o = {}) {
  const { won = 0, line = 0, at = 0, part = 1, near = 0, free = 1 } = o,
    // how much of a place's colour is there; the place that has just been won gets it now
    colOf = (k) => (k < won - 1 ? 1 : k === won - 1 ? free : 0);
  Object.assign(P.cam, { x: 0, y: -0.28 - 0.12 * near, z: 0.93 + 0.05 * near });
  P.night(0.12);
  P.grey(1 - 0.12 * won);
  P.paper();
  // the land on top
  P.layer(0.9);
  cast.hills(P, 4, -9, 5, WAY_TOP - 0.1, 1.5, { ink: 0.3, part: ramp(0, 0.5, part), col: 'malachite', k: 0.6 * colOf(1) });
  cast.hills(P, 7, 0, 11, WAY_TOP - 0.1, 1.2, { ink: 0.26, part: ramp(0.05, 0.5, part), col: 'malachite', k: 0.5 * colOf(1) });
  P.layer(1);
  for (const [x, s, c, f, k] of [
    [-3.2, 0.62, 'indigo', 1, 4],
    [-2.2, 0.72, 'vermilion', 2, 2],
    [-1.05, 0.6, 'indigo', 1, 4],
    [0.1, 0.75, 'vermilion', 2, 2],
    [1.25, 0.6, 'rose', 1, 3],
  ])
    cast.house(P, x, WAY_TOP - 0.08, s, { col: c, k: 0.75 * colOf(k), floors: f, part: ramp(0.1, 0.6, part), lit: 0.9 * colOf(0) });
  cast.plum(P, 4.2, WAY_TOP - 0.1, 0.62, { part: ramp(0.3, 0.7, part), open: colOf(3), k: colOf(3) });
  cast.pine(P, 6.6, WAY_TOP - 0.1, 1.0, { part: ramp(0.3, 0.7, part), col: 'malachite', k: 0.8 * colOf(1), seed: 8 });
  // the earth, cut open
  P.fill(
    cast.keep('wayearth', () => [
      ...Array.from({ length: 41 }, (_, k) => [-11 + k * 0.55, WAY_TOP + 0.05 * sin(k * 1.3) + 0.04 * sin(k * 2.9)]),
      [11, -7],
      [-11, -7],
    ]),
    { ink: 1.75, ink2: 2.3, key: 0.15, body: 0, part: ramp(0, 0.45, part) },
  );
  for (let k = 0; k < 60; k++) {
    const x = -9 + cast.rnd(k, 31) * 18,
      y = WAY_TOP - 0.35 - cast.rnd(k, 32) * 7;
    P.stroke([[x, y, 0.5], [x + 0.35, y + 0.03, 1], [x + 0.7, y - 0.03, 0.4]], { w: 0.03, a: 0.35 * ramp(0.3, 0.7, part), dry: 0.8, seed: k, col: 'pale', raw: true }); // prettier-ignore
  }
  WAYS.forEach(([id, x, y, w, h, col], k) => {
    const a = sm(0.35 + k * 0.08, 0.6 + k * 0.08, part),
      c = colOf(k);
    if (a <= 0) return;
    P.push(x, y, 0, 0.8 + 0.2 * a);
    // a window into the place; the Emperor's hall is dark, the others are bare paper until their colour is back
    P.fill(
      cave(0, 0, w, h, k),
      id === 'palace' ? { ink: 2.2, key: 0.6, body: 0, a } : { ink: 0.1, ink2: 0.42, key: 0.6, body: 1, a, col, k: 0.55 * c },
    );
    WAY_IN[id](P, t, a, c, near);
    P.pop();
  });
  // my line, and I
  const L = wayLines();
  for (let k = 0; k < 6; k++) {
    const u = clamp(line - k, 0, 1);
    if (u <= 0) break;
    P.pure = true;
    P.stroke(L[k], { w: 0.085, col: 'red', part: u, dry: 0.12, raw: true, seed: k });
    P.pure = false;
    if (u < 1 && line < 6) {
      const e = wayAlong(L[k], u);
      cast.sizzle(P, e[0], e[1] + 0.05, 0.3, t);
      P.lamps.push([e[0], e[1], 1.6, 'fire', 0.7]);
    }
  }
  const me1 = wayPoint(at),
    ahead = wayPoint(min(6, at + 0.05));
  P.lamps.push([me1[0], me1[1] + 0.5, 1.5, 'fire', 0.45]);
  P.pure = true;
  cast.kid(P, me1[0], me1[1] - 0.02, 0.86, {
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
  'The Pit is behind me, and gold is back.|Next comes the Silver River.',
  'Now green is back too.|Next comes the Paper Town.',
  'Red is back. That is half of the way.|Next comes the Wall in the Snow.',
  'Rose is back.|Next comes the Harbour.',
  'Blue is back. Only the night is missing.|Below me is the Emperor.',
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
      wayDown(P, t, { won: k + 1, free: sm(0.6, 2.6, t), line: k + 1 + go, at: k + 1 + go * 0.93, walks: go > 0 && go < 1, near: sm(0, 8, t) });
    },
  };
});
// small, for the map: how things stand now
let wayPic = null;
const wayStill = (wide = 640) => {
  const won = PLACES.filter((id) => save.get('best.' + id + '.won', 0) > 0).length;
  if (wayPic?.won === won && wayPic.c.width === wide) return wayPic.c;
  const c = stage.still((P) => wayDown(P, 3, { won, line: min(6, won + 0.94), at: min(5.9, won + (won ? 0.94 : 0)) }), wide);
  if (c) wayPic = { won, c };
  return c;
};
