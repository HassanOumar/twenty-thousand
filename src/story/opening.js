// ───────── the opening, told in seven pictures and not more than 50 seconds: who my master was, what he taught me, who took him and all colours, and what
// stands in the way. Five places lie on the way to the hall: that comes with the memory after the first lost night (story/memories.js).
// One long scroll: the village left, the hill with the master at x = 9, a crack in the ground at x = 3.2, and deep below it the hall of the Emperor.
const CRACK = 3.2;
// colour that runs: a wet streak along a way of points, u is where its head is, `long` how much of the way it covers
function runs(P, way, col, u, long = 0.3, w = 0.12) {
  if (u <= 0 || u >= 1 + long) return;
  const l = P.curve(way, false, 8),
    n = l.length - 1,
    a = floor(max(0, u - long) * n),
    b = Math.ceil(min(1, u) * n);
  if (b - a < 2) return;
  const p = l.slice(a, b + 1).map((q, k, s) => [q[0], q[1], (0.35 + 0.65 * min(1, k / 5)) * min(1, 0.4 + (s.length - k) * 0.3)]);
  P.stroke(p, { w, col, pure: true, dry: 0.08, raw: true, even: 0.35, seed: way.length + n });
}
const SHADOW_ARM = way('-.05 .05, .06 .03, .1 -.2, .13 -.42, .05 -.4, .035 -.5, -.03 -.5, -.04 -.38, -.12 -.4, -.08 -.18'),
  SOIL = Array.from({ length: 41 }, (_, k) => [20 - k * 0.85, -10.3 + 0.5 * sin(k * 1.7) + 0.35 * sin(k * 3.1)]),
  FINGER = way('-.016 .02, .016 .02, .014 -.08, .002 -.17, -.012 -.08');
// the hall under the ground: the shadow on the wall, and far below it who throws it. x, y: the middle of the floor
function darkHall(P, x, y, t, o = {}) {
  const { lamp = 1, reach = 0, light = null, pillars = 1, big = 7.4, boyAt = null, lampAt = null, fear = 0 } = o,
    f = (1 + 0.012 * sin(t * 6.1) + 0.01 * sin(t * 9.7)) * (1 - 0.2 * fear),
    lx = x + (lampAt ?? -2.6);
  P.lamps.push(
    [lx + 1.6, y + 3.5, 11 * (0.45 + 0.55 * lamp), [1, 0.5, 0.17], (boyAt === null ? 0.95 : 0.6) * lamp * f],
    [lx - (boyAt === null ? 0 : 0.8), y + 0.5, boyAt === null ? 4 : 2.2, 'fire', (boyAt === null ? 0.7 : 0.45) * lamp * f],
  );
  if (light) P.lamps.push([x + 1.4, y + 9.5, 3.4, light, 0.5]);
  // the wall and its stones
  P.fill(
    cast.keep('hallwall' + x, () => way(`${x - 14} ${y}, ${x - 14} ${y + (o.top || 17)}, ${x + 14} ${y + (o.top || 17)}, ${x + 14} ${y}`)),
    { ink: 0.35, key: 0.1, body: 0.25 },
  );
  for (let k = 0; k < 26; k++) {
    const X = x - 10 + cast.rnd(k, 4) * 20,
      Y = y + 0.8 + floor(cast.rnd(k, 5) * 9);
    P.stroke(
      [
        [X, Y, 1],
        [X + 1.1, Y + 0.02, 1],
      ],
      { w: 0.03, a: 0.22, dry: 0.8, seed: k },
    );
  }
  // the shadow, stretched tall: whoever stands before the lamp becomes a grown emperor
  P.push(x + 0.9, y - 0.05, 0, 0.98, 1.3);
  cast.shadow(3, () => {
    P.push(0, 0, 0, big * f);
    const lean = 0.02 * sin(t * 1.3) + fear * (0.05 + 0.012 * sin(t * 19)); // he trembles, and turns away from the dark
    for (const [s, up] of [
      [-1, 0.28 + 0.55 * reach + 0.75 * fear],
      [1, 0.34 + 2.05 * reach + 0.5 * fear],
    ]) {
      P.push(s * 0.1, 0.5, 0, s, 1);
      P.push(0, 0, up - lean * s);
      P.fill(SHADOW_ARM, { ink: 3, key: 0, soft: true, body: -1 });
      // long fingers, they spread as he reaches
      for (let k = 0; k < 4; k++) {
        P.push(0.03 - k * 0.02, -0.46, (1.5 - k) * (0.1 + 0.13 * reach), 1, 0.85 + 0.25 * (k % 2));
        P.fill(FINGER, { ink: 3, key: 0, soft: true, body: -1 });
        P.pop();
      }
      P.pop();
      P.pop();
    }
    P.pop();
    cast.boy(P, 0, 0, big * f, { arm: null, tilt: 0.05, lean, sway: sin(t * 1.7), look: 0.3 * reach });
  });
  P.pop();
  // the floor
  P.fill(
    cast.keep('hallfloor' + x, () => [
      [x - 14, y + 0.02],
      [x + 14, y + 0.02],
      [x + 14, y - 4],
      [x - 14, y - 4],
    ]),
    { ink: 0.35, ink2: 1.2, key: 0.2, body: 0 },
  );
  P.stroke(
    [
      [x - 9, y, 1],
      [x, y + 0.03, 1],
      [x + 9, y, 1],
    ],
    { w: 0.05, dry: 0.5 },
  );
  if (lampAt !== null) cast.lamp(P, lx, y - 0.1, 1.9, t, lamp); // the only one
  if (boyAt !== null) {
    const h = cast.boy(P, lx + 0.75, y - 0.45, 1.25, {
      turn: -1,
      arm: 0.6 + 0.9 * reach,
      arm2: 0.5,
      tilt: 0.16,
      look: boyAt,
      sway: 0.4 * sin(t * 1.7),
    });
    cast.lamp(P, lx - 0.05, y - 0.32, 0.9, t, lamp);
    return h;
  }
  if (pillars)
    for (const s of [-1, 1]) {
      P.layer(1.25);
      P.fill(
        cast.keep('hallpillar' + s + x, () => [
          [x * 1.25 + s * 9 - 0.8, y * 1.25 - 6],
          [x * 1.25 + s * 9 - 0.7, y * 1.25 + 16],
          [x * 1.25 + s * 9 + 0.7, y * 1.25 + 16],
          [x * 1.25 + s * 9 + 0.8, y * 1.25 - 6],
        ]),
        { ink: 1.7, key: 0.3, body: -1 },
      );
      P.layer(1);
    }
}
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
// back(colour, x): how much of a colour is there at x (0 to 1); without it everything has its colours
function village(P, t, o = {}) {
  const { part = 1, lit = 0, crack = 0, people = 1, look = 0, back = () => 1 } = o,
    pt = (a, b) => ramp(a, b, part);
  P.layer(0.3);
  cast.hills(P, 4, -9, 6, -1.2, 3.6, { ink: 0.22, part: pt(0, 0.4), line: 0.035, lineA: 0.55, col: 'indigo', k: 0.35 * back('indigo', -2) });
  cast.hills(P, 9, 0, 14, -1.4, 2.8, { ink: 0.2, part: pt(0.05, 0.45), line: 0.03, lineA: 0.5, col: 'indigo', k: 0.3 * back('indigo', 7) });
  P.layer(0.55);
  cast.hills(P, 6, -12, 3, -1.7, 2.5, { ink: 0.42, part: pt(0.1, 0.5), col: 'malachite', k: 0.6 * back('malachite', -5) });
  cast.hills(P, 2, 1, 15, -2, 2.1, { ink: 0.38, part: pt(0.15, 0.55), col: 'malachite', k: 0.55 * back('malachite', 9) });
  P.layer(1);
  P.fill(
    cast.keep('groundfill', () => [...P.curve(GROUND, false, 6), ...SOIL]),
    { col: 'clay', k: 0.35 * back('clay', 0), ink: 0.12, ink2: 1.1, key: 0, part: pt(0.1, 0.5), body: 0 },
  );
  P.stroke(
    cast.keep('groundline', () => P.curve(GROUND, false, 6).map((q, k) => [q[0], q[1], 0.6 + 0.5 * cast.rnd(k >> 2, 7)])),
    { w: 0.09, raw: true, dry: 0.55, part: pt(0, 0.6), even: 0.5 },
  );
  for (const [x, y, s, seed, a] of [
    [-8.7, -2.2, 1.7, 2, 0.3],
    [2.0, -2.5, 1.5, 5, 0.4],
    [12.6, -2.3, 2.2, 8, 0.5],
  ])
    cast.pine(P, x, y, s, { part: pt(a, a + 0.4), col: 'malachite', k: 0.8 * back('malachite', x), seed, sway: 0.02 * sin(t + seed) });
  // the plum tree near the hill; it only flowers where there is rose
  cast.plum(P, 4.75, -2.6, 1.15, { part: pt(0.4, 0.9), open: back('rose', 4.75) * pt(0.6, 1), k: back('rose', 4.75), sway: 0.05 * sin(t) });
  VILLAGE.forEach(([x, y, s, col, floors], k) =>
    cast.house(P, x, y - 0.35, s, {
      col,
      k: 0.75 * back(col, x),
      floors,
      part: pt(0.22 + k * 0.05, 0.55 + k * 0.05),
      lit: o.back ? lit * back('gold', x) : lit,
      turn: k % 2 ? 1 : -1,
    }),
  );
  // lanterns on strings from roof to roof
  [
    [-6.6, 0.35, -2.9, 0.1],
    [-2.7, 0.2, 1.4, -0.1],
  ].forEach(([x0, y0, x1, y1], j) => {
    const mid = [(x0 + x1) / 2, (y0 + y1) / 2 - 0.45],
      q = pt(0.6 + j * 0.1, 0.8 + j * 0.1);
    P.stroke(
      cast.keep('string' + j, () => [[x0, y0], mid, [x1, y1]]),
      { w: 0.02, dry: 0.1, part: q },
    );
    for (let k = 1; k < 5; k++) {
      const u = k / 5,
        X = lerp(lerp(x0, mid[0], u), lerp(mid[0], x1, u), u),
        Y = lerp(lerp(y0, mid[1], u), lerp(mid[1], y1, u), u),
        col = k % 2 ? 'red' : 'gold',
        b = back(col, X);
      if (q > u) cast.lantern(P, X, Y - 0.2, 0.8, { lit: lit * b, k: b, sway: 0.08 * sin(t * 1.4 + k + j), col });
    }
  });
  // people, small: a robe and a head. They look up when there is something to see
  if (people)
    for (let k = 0; k < 13; k++) {
      const x = -6.8 + k * 0.68 + cast.rnd(k, 2) * 0.4,
        h = 0.52 + 0.14 * cast.rnd(k, 3),
        q = pt(0.55 + k * 0.02, 0.75 + k * 0.02) * people;
      if (q <= 0) continue;
      P.push(x, -3.02 + 0.12 * cast.rnd(k, 6), 0, h);
      P.fill(FOLK, { col: ['indigo', 'rose', 'malachite', 'clay', 'gold'][k % 5], ink: 0.2, ink2: 0.5, key: 0.75, part: q, a: people });
      P.fill(FOLK_HEAD, { col: 'skin', key: 0.95, part: q, a: people });
      P.push(0, 0.8, 0.5 * look);
      P.fill(FOLK_HAIR, { ink: 1.4, key: 0.8, part: q, a: people });
      P.pop();
      P.pop();
    }
  // the crack: a black tear that goes down and down
  if (crack > 0) {
    const w = 0.42 * crack;
    P.fill(
      [
        [CRACK - w, -2.6],
        [CRACK - w * 0.4, -3.3],
        [CRACK - w * 1.1, -4.2],
        [CRACK - w * 0.7, -6],
        [CRACK - w * 1.6, -9.6],
        [CRACK + w * 1.6, -9.6],
        [CRACK + w * 0.6, -6.4],
        [CRACK + w * 1.2, -4.6],
        [CRACK + w * 0.5, -3.5],
        [CRACK + w * 1.2, -2.58],
      ],
      { ink: 3, key: 0.8, body: -1 },
    );
  }
}
const FOLK = [
    [-0.2, 0],
    [-0.12, 0.7],
    [0.12, 0.7],
    [0.2, 0],
  ],
  FOLK_HEAD = cast.E(0, 0.84, 0.14, 0.15, 10),
  FOLK_HAIR = cast.E(-0.04, 0.09, 0.13, 0.1, 8);
// what lies between the village and the hall: earth, roots, stones, and here and there a clay face
function earth(P) {
  for (let k = 0; k < 46; k++) {
    const x = -6 + cast.rnd(k, 11) * 18,
      y = -3.7 - cast.rnd(k, 12) * 5.6,
      s = 0.1 + 0.25 * cast.rnd(k, 13);
    if (abs(x - CRACK) < 0.9) continue;
    if (k % 3)
      P.stroke(
        [
          [x, y, 0.6],
          [x + s * 5, y + 0.1 * (cast.rnd(k, 14) - 0.5), 1],
          [x + s * 9, y - 0.05, 0.4],
        ],
        { w: 0.05, a: 0.5, dry: 0.8, seed: k },
      );
    else
      P.fill(
        cast.keep('stone' + k, () => cast.E(x, y, s, s * 0.6, 7, k)),
        { ink: 0.5, ink2: 1, key: 0.4, col: 'pale', body: 0.4 },
      );
  }
  for (const [x, y, a, s] of [
    [0.6, -7.4, 0.5, 1.3],
    [6.1, -8.1, -0.7, 1.5],
    [-1.6, -8.9, 0.15, 1.6],
    [5.0, -5.9, 1.2, 1.1],
  ])
    cast.clay(P, x, y - 0.9 * s, s, { turn: a, spear: false, ink: 0.7 });
}

const RING = [9.35, -2.32, 1.75, 0.34];
// flowers of fire in the sky, and their light on everything: [when, x, y, size, colour, second colour, from the ground: no comet]
function skyFires(P, t, list) {
  for (const [s, x, y, r, col, col2, still] of list) {
    if (t > s && t < s + 1.6 && P.lamps.length < 6) P.lamps.push([x, y, r * 2.6, col, 0.75 * (1 - (t - s) / 1.6) ** 2]);
    if (!still) cast.comet(P, x * 0.6 + 3, -2.4, x, y, ramp(s - 0.7, s, t), { col });
    cast.bloom(P, x, y, r, t - s, { col, col2, n: 78, life: 2.5, seed: x + s, w: 0.042, tail: 0.34 });
  }
}
// what is said stands always in the same place, light on dark
const TOLD = { at: [0.5, 0.885], size: 50, dark: true, halo: '#0c0a10' };
// the two on the hill when the colours run out. q: seconds, from 21 (all is well) over 23.7 (he is taken) and 27.7 (the hat lifts) to 31.6 (away)
function hillTwo(P, q, t) {
  const hatT = sm(27.5, 28.7, q),
    under = sm(21.8, 22.8, q), // the hat comes down over the child
    melt = sm(23.7, 25.5, q),
    mx = 6.75,
    kx = 7.6,
    off = q > 21.55,
    kidUp = sm(27.7, 28.9, q),
    hx = off ? lerp(mx + 0.55, kx, under) : 0,
    hy = lerp(-0.55, -2.18, under);
  if (melt < 1) {
    const reachOut = hump(21.1, 21.75, 22.9, 23.6, q);
    if (melt > 0)
      // he runs away like wet ink, the feet first
      for (let k = 0; k < 7; k++) {
        const x0 = mx + (k - 3) * 0.13,
          way = cast.keep('melt' + k, () => [
            [x0, -0.7 - 0.12 * abs(k - 3)],
            [x0 + 0.03, -1.6],
            [x0 - 0.15, -2.33],
            [5.2, -2.47 - 0.03 * k],
            [CRACK + 0.3, -2.62],
            [CRACK, -3.6],
            [CRACK, -7],
          ]);
        runs(P, way, k % 3 ? [0.22, 0.24, 0.32] : 'indigo', (q - 23.7 - k * 0.06) / 1.9, 0.5, 0.16);
      }
    if (melt < 0.75)
      (P.push(mx, -2.32, 0, 1, 1 - 0.55 * melt),
        cast.old(P, 0, 0, 1.95, {
          turn: q > 23.05 ? -1 : 1, // he sees it coming
          arm: 0.35 + 1.0 * reachOut,
          arm2: 0.2,
          hatOn: off ? 0 : 1,
          lean: 0.06 + 0.16 * reachOut,
          look: -0.18 * reachOut,
        }),
        P.pop());
  }
  P.pure = true; // the child stays red
  if (!off || under < 1)
    cast.kid(P, kx, -2.36 - 0.05 * under, 0.98 * lerp(1, 0.62, under), { turn: -1, hatOn: 0, scarfOn: 0, look: 0.25, arm: 0.35, t });
  P.pure = false;
  if (off && hatT <= 0) {
    P.pure = true; // the hat keeps its colour as well
    const shiver = 0.03 * hump(26.2, 26.5, 27.3, 27.5, q) * sin(t * 34);
    P.push(hx, hy + (1 - under) * 0.5 * sin(PI * under), -0.35 * (1 - under) + shiver, 1.5);
    cast.hat(P, 0, 0, 1, 0);
    P.pop();
    P.pure = false;
  }
  if (hatT > 0) {
    const walk = sm(30.0, 31.6, q);
    P.pure = true;
    cast.kid(P, kx - 2.2 * walk, -2.36, 1.02 * lerp(0.62, 1, kidUp), {
      turn: -1,
      hatOn: 1.36,
      hatTilt: -0.12 * (1 - kidUp) + 0.05 * sin(t * 1.3),
      look: 0.28 * hump(28.9, 29.6, 30.4, 30.9, q),
      arm: lerp(2.7, 0.3, sm(28.9, 29.7, q)),
      arm2: lerp(2.7, 0.1, sm(28.9, 29.7, q)),
      walk: t * 9,
      step: walk > 0 && walk < 1 ? 0.9 : 0,
      scarfOn: kidUp,
      wind: 0.7,
      t,
    });
    P.pure = false;
  }
}
// a shadow of a hand rises out of the crack and reaches for my master. k: how far
function handOut(P, k, t) {
  if (k <= 0) return;
  cast.shadow(4, () => {
    P.push(CRACK - 0.1, -2.75, PI / 2 + 0.72 - 0.16 * k + 0.02 * sin(t * 2.3), 4.6, 5.5 * k);
    P.fill(SHADOW_ARM, { ink: 3, key: 0, soft: true, body: -1 });
    for (let j = 0; j < 4; j++) {
      P.push(0.03 - j * 0.025, -0.46, (1.5 - j) * 0.2 * k, 1.1, 0.95 + 0.25 * (j % 2));
      P.fill(FINGER, { ink: 3, key: 0, soft: true, body: -1 });
      P.pop();
    }
    P.pop();
  });
}
// all colours run over the ground into the crack. from: the second at which the first one starts
function colourRuns(P, t, from) {
  VILLAGE.forEach(([x, y, s, col, floors], k) => {
    const top = y - 0.35 + s * 0.8 * (floors > 1 ? 1.4 : 1);
    for (let j = 0; j < 3; j++) {
      const x0 = x + (j - 1) * 0.42 * s,
        way = cast.keep('way' + k + j, () => [
          [x0, top],
          [x0 + 0.06, y - 0.1],
          [x0 + 0.2, -2.75 - 0.12 * j],
          [lerp(x0, CRACK, 0.5), -2.86 - 0.1 * j],
          [CRACK - 0.25, -2.72],
          [CRACK - 0.05, -3.4],
          [CRACK, -7],
        ]);
      runs(P, way, col === 'indigo' && j === 1 ? 'gold' : col, (t - from - (x + 8) * 0.24 - j * 0.16) / 3.0, 0.34, 0.12);
    }
  });
  for (let k = 0; k < 12; k++) {
    // hills and sky lose theirs too: drops from above
    const x = -7 + k * 1.75,
      way = cast.keep('drop' + k, () => [
        [x, 0.9 + cast.rnd(k, 3)],
        [x + 0.05, -1],
        [x + (CRACK - x) * 0.12, -2.5],
        [lerp(x, CRACK, 0.6), -2.78],
        [CRACK + (x > CRACK ? 0.2 : -0.2), -2.75],
        [CRACK, -7],
      ]);
    runs(P, way, ['malachite', 'indigo', 'rose', 'gold'][k % 4], (t - from - 0.4 - abs(x + 7) * 0.26) / 3.0, 0.3, 0.1);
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
const boomAt = (list, r) => list.map(([s], k) => [s, () => snd.play('boom', { v: 0.6, r: r + (k % 4) })]);
const FEAST_T = [
    [1.8, 2.6, 3.3, 2.5, 'gold', 'vermilion'],
    [2.4, -3.4, 2.9, 1.7, 'malachite', 'gold'],
    [2.9, 6.3, 3.1, 1.9, 'rose', 'gold'],
    [3.5, -0.4, 3.8, 1.7, 'indigo', 'white'],
    [4.1, 4.2, 2.6, 1.8, 'vermilion', 'gold'],
  ],
  LESSON = [
    [5.7, 7.6, 3.0, 2.8, 'gold', 'vermilion', 1],
    [6.4, 3.2, 2.6, 1.8, 'malachite', 'gold'],
    [6.9, 11.2, 2.7, 1.7, 'rose', 'gold'],
    [7.4, 6.0, 3.6, 1.8, 'indigo', 'white'],
  ],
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
      len: 4.8,
      say: [[0.5, 'My master made fireworks for our village.', TOLD]],
      cues: [
        [0.1, () => snd.play('brush', { v: 0.7, r: 2 })],
        [0.3, () => emit('taletheme', { who: 'master', len: 5 })],
        [1.1, () => snd.play('whistle', { v: 0.6, r: 2 })],
        ...boomAt(FEAST_T, 3),
      ],
      draw(P, s, t) {
        const c = P.cam,
          u = sm(0.2, 3.4, s);
        Object.assign(c, { x: lerp(-3, 1.9, u), y: lerp(-0.7, -0.05, u), z: lerp(1.14, 0.95, u) });
        P.night(NIGHT1 * sm(0.7, 1.9, s));
        P.paper();
        village(P, t, { part: ramp(0.05, 1.9, s), lit: sm(1.0, 2.0, s), look: sm(1.6, 2.3, s) });
        const a = sm(0.9, 1.5, s);
        if (a > 0) {
          const h = cast.old(P, 8.3, -2.2, 1.95, { turn: 1, arm: 1.5 + 0.12 * sin(t * 2), arm2: 0.2, look: 0.4 });
          cast.sizzle(P, h[1][0] + 0.12, h[1][1] + 0.1, 0.34, t);
          cast.kid(P, 7.35, -2.2, 0.98, { turn: 1, look: 0.62, arm: 1.9 + 0.3 * sin(t * 5), hatOn: 0, scarfOn: 0, t });
        }
        skyFires(P, s, FEAST_T);
      },
    },
    {
      // the lesson: a ring of powder, closed; it goes up
      len: 8.0,
      say: [[0.4, 'I was his apprentice. He taught me one thing:|Draw a ring of gunpowder. Close it. Then look up.', TOLD]],
      cues: [
        [0.8, () => snd.play('powder', { v: 0.5, r: 3 })],
        [4.2, () => snd.play('powder', { v: 0.8 })],
        [5.0, () => snd.play('whistle', { v: 0.6, r: 2 })],
        ...boomAt(LESSON, 5),
      ],
      draw(P, sec, t) {
        const s = sec * 1.3,
          c = P.cam,
          near1 = sm(0, 1.7, s),
          up = sm(6.5, 7.9, s);
        c.x = lerp(1.9, 8.5, near1) - 1.0 * up;
        c.y = lerp(-0.05, -1.45, near1) + 1.75 * up;
        c.z = lerp(0.95, 1.5, near1) - 0.5 * up;
        P.night(NIGHT1);
        P.paper();
        village(P, t, { lit: 1, look: up });
        const go = ramp(0.7, 5.3, s),
          burn = ramp(5.5, 6.4, s),
          aM = go * TAU - 1.9,
          [rx, ry, ra, rb] = RING,
          seen = sm(-0.2, 0.5, s),
          done = sm(5.3, 5.9, s),
          place = (a) => [rx + cos(a) * (ra + 0.42), ry + 0.02 + sin(a) * (rb + 0.12)],
          far = sin(aM) > 0.1,
          chin = hump(5.9, 6.5, 8.4, 9.2, s);
        let [mx, my] = place(aM),
          [kx, ky] = place(aM - 0.62);
        // then both step back to the left
        mx = lerp(mx, 6.65, done);
        my = lerp(my, -2.32, done);
        kx = lerp(kx, 7.75, done);
        ky = lerp(ky, -2.36, done);
        const walking = go > 0 && go < 1 ? 1 : done > 0 && done < 1 ? 0.7 : 0,
          turnM = done > 0 ? 1 : sin(aM) > 0 ? -1 : 1;
        const powder = () => {
            if (s < 6.5) return cast.ring(P, rx, ry, ra, rb, min(1, go), burn, t);
            // burnt into the ground, still glowing: from here it went up
            const l = cast.keep('burnt', () =>
              Array.from({ length: 41 }, (_, k) => [rx + cos((k / 40) * TAU) * ra, ry + sin((k / 40) * TAU) * rb, 0.8 + 0.4 * cast.rnd(k, 3)]),
            );
            P.stroke(l, { w: 0.12, ink: 3, raw: true, dry: 0.5 });
            P.stroke(l, { w: 0.05, col: 'fire', raw: true, dry: 0.4, pure: true, a: 1 - 0.7 * sm(7, 10.5, s) });
            for (let k = 0; k < 8; k++) P.glow(l[k * 5][0], l[k * 5][1], 0.5, 'fire', 0.5 * (1 - 0.7 * sm(7, 10.5, s)));
          },
          both = () => {
            if (seen <= 0) return;
            const kid = () =>
              cast.kid(P, kx, ky, 0.98, {
                turn: done > 0.5 ? -1 : sin(aM - 0.62) > 0 ? -1 : 1,
                walk: t * 9,
                step: walking,
                look: done > 0.5 ? 0.1 + 0.62 * sm(6.4, 7.0, s) : 0,
                arm: done > 0.5 ? 0.3 : 1.5,
                hatOn: 0,
                scarfOn: 0,
                t,
              });
            if (far) kid();
            cast.old(P, mx, my, 1.95, {
              turn: turnM,
              walk: t * 6,
              step: walking * 0.8,
              arm: done > 0.5 ? lerp(0.3, 1.22, chin) : 0.75,
              arm2: done > 0.5 ? 0.15 : -0.5,
              look: 0.45 * sm(7.0, 7.8, s),
              lean: 0.06 + 0.1 * chin,
            });
            if (!far) kid();
          };
        if (far && done < 0.5) both();
        powder();
        if (!(far && done < 0.5)) both();
        // powder trickles from his sleeve
        if (go > 0.01 && go < 1) {
          const e = [rx + cos(aM) * ra, ry + sin(aM) * rb];
          for (let k = 0; k < 6; k++)
            P.dot(e[0] + (cast.rnd(k + floor(t * 18), 1) - 0.5) * 0.1, e[1] + ((t * 2.2 + k / 6) % 1) * 0.55, 0.014, 0.022, 'red', 0.9);
        }
        // it goes up: first the ring itself, then the flower
        if (s > 6.42 && s < 7.45) {
          const u = ramp(6.42, 7.42, s),
            e = 1 - (1 - u) ** 2;
          for (let k = 0; k < 44; k++) {
            const a = (k / 44) * TAU,
              x0 = rx + cos(a) * ra,
              y0 = ry + sin(a) * rb,
              X = lerp(x0, LESSON[0][1] + cos(a) * 0.25, e),
              Y = lerp(y0, LESSON[0][2], e);
            P.spark(lerp(x0, X, 0.86), lerp(y0, Y, 0.86) - 0.1, X, Y, 0.03, k % 2 ? 'gold' : 'vermilion', 1);
          }
          P.lamps.push([lerp(rx, LESSON[0][1], e), lerp(ry, LESSON[0][2], e), 3, 'gold', 0.9]);
        }
        if (sec < 2) skyFires(P, sec + 4.8, FEAST_T); // what still falls from the picture before
        skyFires(P, sec, LESSON);
      },
    },
    {
      // one way down through the soil, into the hall: a shadow with a crown, and only one lamp
      len: 6.8,
      mood: 'dark',
      say: [[1.2, 'Deep under our village lived an Emperor.|He was afraid of the dark.', TOLD]],
      cues: [[1.4, () => emit('taletheme', { who: 'emperor', len: 4 })]],
      draw(P, sec, t) {
        const s = sec * 1.35,
          c = P.cam,
          down = sm(0, 2.9, s),
          reach = sm(6.8, 8.6, s);
        c.x = lerp(7.5, 2.6, sm(0, 1.8, s));
        c.y = lerp(0.3, -16.1, down) + 0.3 * reach;
        c.z = lerp(1, 0.86, down) + 0.04 * sm(2, 9, s);
        P.night(NIGHT1 + (1 - NIGHT1) * down);
        P.paper(0.9 * down, 0.6 * down);
        if (down > 0.15)
          darkHall(P, CRACK, -20.6, t, { top: 11.6, lamp: 1 - 0.62 * sm(3.2, 5.6, s), lampAt: -6.4, fear: hump(3.4, 5.0, 5.9, 7.0, s), reach, big: 6.9, light: s > 5.6 ? 'gold' : null }); // prettier-ignore
        if (down < 0.6) village(P, t, { lit: 1, look: 1 });
        else
          P.fill(
            cast.keep('groundfill', () => []),
            { col: 'clay', k: 0.35, ink: 0.12, ink2: 1.1, key: 0, body: 0 },
          );
        earth(P);
        // light from above, where they are happy: it falls through a crack in the roof
        const shaft = sm(5.6, 6.8, s);
        for (let j = 0; shaft > 0 && j < 5; j++) {
          const col = ['gold', 'vermilion', 'rose', 'malachite', 'indigo'][j],
            x = CRACK + 1.4;
          P.glow(x + (j - 2) * 0.24, -11.2 - 0.18 * j, 1.9, col, 0.26 * shaft * (0.8 + 0.2 * sin(t * 2 + j * 2)));
          for (let q = 0; q < 5; q++) {
            const v = (t * 0.32 + q / 5 + j * 0.13) % 1,
              X = x + (j - 2) * 0.2 * (1 + v);
            P.spark(X, -10.2 - v * 3.2, X, -10.5 - v * 3.2, 0.018, col, shaft * (1 - v));
          }
        }
      },
    },
    {
      // the colours run off roofs, hills and sky, down one crack; then his hat over the child, a shadow comes for him, and he is gone
      len: 9.4,
      mood: 'drain',
      say: [
        [0.3, 'One night he stole every colour in the world|to light his hall.', TOLD],
        [4.7, 'My master hid me under his hat.|Then the Emperor took him too.', TOLD],
      ],
      cues: [
        [0.9, () => snd.play('drip', { v: 0.6 })],
        [2.0, () => snd.play('drip', { v: 0.5 })],
        [3.1, () => snd.play('drip', { v: 0.45 })],
        [4.1, () => emit('taletheme', { who: 'emperor', len: 4 })], // his phrase lasts 5.2 s and ends with the picture
        [4.7, () => snd.play('hat', { v: 0.7 })],
      ],
      draw(P, s, t) {
        if (s >= 3.9) {
          // the clock of the two waits while the hand comes
          const h = (s - 3.9) * 1.7,
            q = h < 3 ? 20.9 + h * 0.75 : h < 5 ? 23.15 + (h - 3) * 0.2 : 23.55 + (h - 5) * 0.75;
          this.hill(P, t, q, sm(0, 1.5, h), 0.35 - 0.35 * sm(6.8, 9.2, h), lerp(6, 13.5, sm(0, 3.4, h)), sm(2.9, 4.8, h) - sm(5.2, 7.2, h));
          return colourRuns(P, s * 1.6, 0.4);
        }
        const u = sm(0.1, 2.8, s),
          pale = sm(0.6, 3.9, s);
        Object.assign(P.cam, { x: lerp(-2.2, 1.9, u), y: -0.65, z: lerp(1.12, 1.0, u) });
        P.night(NIGHT1 - 0.5 * pale);
        P.grey(0.75 * pale);
        P.paper();
        const front = lerp(-13, 6, sm(0.3, 3.9, s));
        for (let k = 0; k < 6; k++) P.flood.push([front - 5 - k * 5, -1 + (k % 2) * 2, 6.2, 0]);
        village(P, t, { lit: 1 - sm(0.5, 2.7, s), crack: sm(0.0, 0.7, s), people: 1 - 0.8 * sm(2.6, 3.9, s) });
        colourRuns(P, s * 1.6, 0.4);
        hillTwo(P, 20.9, t);
      },
    },
    {
      // the grey world; a hat on the ground lifts, and below it there is red
      len: 5.6,
      mood: 'alone',
      say: [[0.5, 'Under the hat my red was safe.|It is the last colour in the world.', TOLD]],
      cues: [[1.1, () => (snd.play('hat', { v: 0.6 }), emit('taletheme', { who: 'apprentice', len: 4 }))]],
      draw(P, sec, t) {
        const s = sec * 1.42;
        this.hill(P, t, s < 3.6 ? 26.2 + s : s < 5.9 ? 29.8 : 29.8 + (s - 5.9) * 0.8, 1, sm(1.0, 3.6, s) - 0.55 * sm(5.9, 7.9, s));
      },
    },
    {
      // down the stairs with one spark. Below stand rows without end
      len: 8.0,
      mood: 'descend',
      say: [[0.4, 'I go down to bring him and the colours back.|Twenty thousand clay soldiers are in the way.', TOLD]],
      cues: [
        [0.2, () => snd.play('steps', { v: 0.5 })],
        [3.0, () => snd.play('eye', { v: 0.6 })],
        [3.6, () => snd.play('powder', { v: 0.6, r: 3 })],
        [5.7, () => snd.play('powder', { v: 0.8 })],
        [6.35, () => snd.play('boom', { v: 0.7, r: 5 })],
      ],
      draw(P, s, t) {
        this.descend(P, s * 1.45, t);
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
  // the hill after the colours are gone. q: the clock of hillTwo, near1: 0 the village, 1 the hill; close: how much nearer still; front: so far to the right colour is gone
  hill(P, t, q, near1, close, front = 13.5, hand = 0) {
    const c = P.cam;
    c.x = lerp(1.9, 6.75, near1);
    c.y = lerp(-0.65, -1.45, near1);
    c.z = lerp(1.0, 1.35, near1) + 0.42 * near1 * close;
    P.night(lerp(NIGHT1 - 0.5, 0.1, near1));
    P.grey(lerp(0.75, 1, near1));
    P.paper();
    for (let k = 0; k < 6; k++) P.flood.push([front - 5 - k * 5, -1 + (k % 2) * 2, 6.2, 0]);
    village(P, t, { lit: 0, crack: 1, people: q < 25 ? 0.2 : 0 });
    handOut(P, hand, t);
    hillTwo(P, q, t);
    windOver(P, t, sm(25.2, 26, q));
  },
  descend(P, s, t) {
    const c = P.cam,
      u = ramp(0.2, 4.6, s),
      x = lerp(-3.6, 3.66, u),
      y = lerp(2.4, -2.48, u),
      n = floor((x + 3.6) / 0.58);
    c.x = lerp(-1.6, 4.4, sm(0.2, 5.6, s));
    c.y = lerp(1.3, -1.3, sm(0.2, 5.0, s));
    c.z = 1.22 - 0.12 * sm(2.4, 6.4, s);
    P.night(1);
    P.paper(1.3, 1.0);
    const flash1 = sm(11.2, 12.0, s),
      // the ring: round five of them, who wake when the light comes. [middle, half width, half depth]
      [rx, ry, ra, rb] = [6.6, -2.95, 2.35, 0.5],
      go = ramp(5.0, 8.0, s),
      burn = ramp(8.2, 9.15, s),
      gone = s - 9.15,
      aK = PI + go * TAU,
      back = sm(8.0, 8.7, s),
      on = sm(4.6, 5.0, s),
      kx = lerp(lerp(x, rx + cos(aK) * (ra + 0.3), on), 3.7, back),
      ky = lerp(ry + 0.06 + sin(aK) * (rb + 0.12), -2.75, back),
      sx = kx + 0.75,
      sy = lerp(y, ky, on) + 1.15 + 0.35 * flash1;
    if (gone > 0 && gone < 1.8) P.lamps.push([rx, ry + 1, 6, 'gold', 1.1 * (1 - gone / 1.8) ** 2]);
    P.lamps.push([sx, sy, 2.9 + 7 * flash1, 'fire', 1 + 1.3 * flash1]);
    // rows, near and far; they come out of the dark as the light reaches them
    const seen = 0.12 + 0.88 * sm(2.0, 5.4, s);
    for (const [k, h, foot, ink, d] of [
      [0.42, 0.9, -0.9, 1.0, 0.62],
      [0.6, 1.35, -1.75, 0.85, 0.9],
      [0.8, 1.95, -3.1, 0.7, 1.25],
    ]) {
      P.layer(k);
      for (let i = -9; i < 18; i++) {
        const X = i * d + 2.6;
        if (k > 0.7 && X > 1.2 && X < 8.2) continue; // room for the ring
        // at last all of them have seen the light
        cast.speck(P, X, foot, h, ink, sm(9.9 + 0.1 * abs(i - 4), 10.3 + 0.1 * abs(i - 4), s), min(1, seen * 1.2));
      }
    }
    P.layer(1);
    // the stairs
    for (let i = -6; i < 13; i++) {
      const X = -3.3 + i * 0.58,
        Y = 2.4 - i * 0.39 - 0.02;
      P.fill(
        [
          [X - 0.3, Y],
          [X + 0.3, Y],
          [X + 0.3, Y - 13],
          [X - 0.3, Y - 13],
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
    const l = cast.keep('ringline', () =>
        Array.from({ length: 49 }, (_, k) => [rx + cos(PI + (k / 48) * TAU) * ra, ry + sin(PI + (k / 48) * TAU) * rb, 0.85 + 0.3 * cast.rnd(k, 3)]),
      ),
      ringAt = (v) => l[clamp(Math.round(v * 48), 0, 48)];
    if (go > 0 && gone < 0) P.stroke(l, { w: 0.1, col: 'red', raw: true, pure: true, part: go, dry: 0.2 });
    if (burn > 0 && gone < 0) for (const v of [burn / 2, 1 - burn / 2]) cast.sizzle(P, ringAt(v)[0], ringAt(v)[1], 0.36, t);
    const five = () =>
      [
        [0, 0.24],
        [-1.25, 0.1],
        [1.25, 0.1],
        [-0.62, -0.18],
        [0.62, -0.18],
      ].forEach(([dx, dy], k) => {
        const X = rx + dx,
          Y = ry + dy;
        if (gone < 0)
          return void cast.clay(P, X, Y, 1.85, {
            ink: 0.75,
            key: 0.75,
            a: min(1, seen * 1.2),
            eye: sm(4.4 + k * 0.14, 4.8 + k * 0.14, s),
            spear: k > 0,
          });
        // in pieces
        for (let j = 0; j < 13; j++) {
          const vx = (cast.rnd(j, k + 40) - 0.5) * 4.4,
            vy = 1.6 + 3.4 * cast.rnd(j, k + 50),
            g = min(gone, (vy + sqrt(vy * vy + 14 * cast.rnd(j, k + 60))) / 7);
          P.push(X + vx * g, max(Y - 0.1, Y + 1.7 * cast.rnd(j, k + 60) + vy * g - 3.5 * g * g), j + g * (4 - (j % 9)), 0.55);
          P.fill(SHARDS[(j * 7 + k) % SHARDS.length].p, { ink: 0.6, ink2: 0.9, key: 0.8, col: 'pale', k: 0.4, body: 0.5 });
          P.pop();
        }
      });
    // whoever is farther away is painted first
    if (sin(aK) <= 0 || back > 0) five();
    const stepY = 2.4 - min(12, n) * 0.39,
      h = cast.kid(P, kx, on > 0 ? lerp(-2.46, ky, on) : max(y, stepY - 0.39) + 0.02, 1.5, {
        turn: go > 0 && go < 1 ? (sin(aK) <= 0 ? 1 : -1) : back > 0 && back < 1 ? -1 : 1,
        walk: t * (go > 0 && go < 1 ? 11 : 7.5),
        step: (u > 0 && u < 1) || (go > 0 && go < 1) || (back > 0 && back < 1) ? 0.8 : 0,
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
    if (!(sin(aK) <= 0 || back > 0)) five();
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
