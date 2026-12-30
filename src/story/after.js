// ───────── after a night that was won: what the apprentice finds, and the colour that comes back. The colour goes up into the sky, where the sky show begins.
const BACK = ['gold', 'malachite', 'vermilion', 'rose', 'indigo']; // in this order, one for every night
// up through the crack, over the land, into the sky. n: which colour; those before it are there already
function comesBack(P, t, t0, n, nightly) {
  const u = t - t0,
    col = BACK[n],
    c = P.cam,
    back = (a, x) => {
      const i = BACK.indexOf(a === 'red' ? 'vermilion' : a);
      if (i < 0) return (n + sm(1, 3, u)) / 5; // skin and earth
      return i < n ? 1 : i > n ? 0 : sm(0, 0.8, u - 0.85 - abs(x - CRACK) * 0.17);
    };
  c.x = lerp(1.7, -0.7, sm(0, 3.6, u));
  c.y = lerp(-1.5, 1.5, sm(0.2, 4.4, u));
  c.z = lerp(1.25, 1.02, sm(0, 3, u));
  P.night(nightly);
  P.grey(1 - (n + sm(1, 3, u)) / 5);
  P.paper();
  village(P, t, { back, lit: 1, crack: 1, people: min(1, (n + sm(1.6, 2.6, u)) / 2.5), look: sm(2.4, 3.2, u) });
  // it runs back the way it went
  for (let k = 0; k < 11; k++) {
    const x = -7.2 + k * 1.25 + (k > 7 ? 1.5 : 0),
      w = cast.keep('backway' + k, () => [
        [CRACK, -7],
        [CRACK + 0.04 * (k - 5), -3.4],
        [CRACK + (x > CRACK ? 0.3 : -0.3), -2.68],
        [lerp(CRACK, x, 0.5), -2.76 - 0.03 * k],
        [x, -2.6],
        [x + 0.05, -1.4],
        [x, k > 7 ? -1.7 : 0.3 + 0.5 * cast.rnd(k, 71)],
      ]);
    runs(P, w, col, (u - 0.15 - k * 0.045) / 1.7, 0.4, 0.13);
  }
  P.glow(CRACK, -2.7, 2.4, col, 0.7 * hump(0.1, 0.7, 1.4, 2.6, u));
  for (let k = 0; k < 5; k++) {
    const x = -5.6 + k * 2.3;
    cast.comet(P, x, -0.4, x * 0.8 + 0.3, 5.4 + cast.rnd(k, 72), ramp(2.3 + k * 0.16, 3.9 + k * 0.16, u), { col });
  }
  if (nightly > 0.6) P.lamps.push([CRACK, -2.4, 4, col, 0.8 * hump(0.1, 0.8, 1.6, 3, u)]);
}
const BACKLEN = 5.2;
// and is named
const backSay = (t0, name, dark) => [t0 + 0.7, t0 + BACKLEN - 0.2, name + ' came back to the world.', { at: [0.5, 0.17], dark }];
const backCue = (t0) => [t0, () => (emit('taletheme', { who: 'master', len: 4 }), snd.play('chime', { v: 0.6 }))];
// paper that grows out of a point until it is the whole page
function pageFrom(P, x, y, k) {
  if (k <= 0) return;
  P.push(x, y, 0.4 * k, 0.01 + (k * k * 15) / P.cam.z);
  P.fill(
    cast.keep('pagedisc', () =>
      Array.from({ length: 30 }, (_, i) => [
        cos((i / 30) * TAU) * (0.94 + 0.12 * cast.rnd(i, 73)),
        sin((i / 30) * TAU) * (0.94 + 0.12 * cast.rnd(i, 74)),
      ]),
    ),
    {
      ink: 0,
      key: 0,
      soft: true,
      body: 0,
    },
  );
  P.pop();
}
const pileOf = (P, n = 95) =>
  SHARDS.forEach((q, k) => {
    if (k >= n) return;
    P.push(q.x, q.y, q.turn);
    P.fill(q.p, { ink: 0.75, ink2: 1.1, key: 0.5 + (k % 3) * 0.12, col: 'pale', k: 0.4, body: 0.5 });
    P.pop();
  });

// the workshop in winter: he paints faces on small clay soldiers. part(a, b): how much of a thing is painted, eye(k): how bright the eyes of number k are
function workshop(P, t, { part: q, eye, hat = true }) {
  P.lamps.push([1.5, 0.2, 4.2, 'fire', 0.5]);
  P.stroke(way('-7 -2.6 1, 0 -2.55 1, 7 -2.6 1'), { w: 0.07, part: q(0, 0.7), dry: 0.6 });
  P.fill(way('-.6 -1.25, -.6 -1.08, 4.3 -1.08, 4.3 -1.25'), { col: 'clay', ink: 0.5, key: 0.8, part: q(0.1, 0.8) });
  for (const x of [-0.3, 4])
    P.fill(
      cast.keep('leg' + x, () => stick(x, -2.6, x, -1.25, 0.14)),
      { col: 'clay', ink: 0.7, key: 0.7, part: q(0.3, 0.8), dir: 'up' },
    );
  // his hat hangs on the wall
  P.push(-2.9, 0.95, -0.25, 1.15);
  if (hat) cast.hat(P, 0, 0, 1, 0);
  P.pop();
  const h = cast.old(P, -1.25, -2.55, 2.75, { hatOn: 0, arm: 1.78 + 0.03 * sin(t * 5), arm2: 1.1, lean: 0.1, look: -0.1 });
  // small ones on the table. He paints the last face
  for (let k = 0; k < 5; k++) {
    const on = q(0.35 + k * 0.14, 0.75 + k * 0.14);
    if (on > 0)
      cast.clay(P, 0.35 + k * 0.82, -1.08, 1.35, {
        part: on,
        spear: k > 0,
        ink: 0.3,
        eye: k ? eye(k) : 0,
        key: 0.85,
      });
  }
  P.fill(
    thickLine(
      [
        [h[1][0] - 0.12, h[1][1] - 0.08, 1],
        [0.27, 0.0, 0.6],
      ],
      0.045,
    ),
    { ink: 1.3, key: 1, body: 0 },
  );
  cast.lamp(P, 4.05, -0.97, 0.7, t, 1);
}

// ── 1: the mark
const SHARD_T = way('-.5 -.32, -.56 .06, -.38 .36, -.02 .42, .2 .3, .46 .34, .5 -.02, .34 -.2, .3 -.4, -.1 -.36');
tales['after-pit'] = {
  title: 'The mark',
  mood: 'find',
  len: 9.4 + BACKLEN,
  say: [
    [2.5, 5.2, 'This is my master’s mark!', { at: [0.5, 0.13], dark: true }],
    [6.4, 9.2, 'He had made the clay soldiers.', { at: [0.5, 0.13], dark: false }],
    backSay(9.4, 'Gold', true),
  ],
  cues: [
    [2.6, () => emit('taletheme', { who: 'master', len: 5 })],
    [2.0, () => snd.play('eye', { v: 0.5 })],
    [6.1, () => snd.play('brush', { v: 0.6, r: 1.5 })],
    backCue(9.4),
  ].sort((a, b) => a[0] - b[0]),
  draw(P, t) {
    if (t >= 9.4) return comesBack(P, t, 9.4, 0, 0.92);
    const c = P.cam;
    if (t < 6.05) {
      // on the ground among the broken: one piece is turned over
      const near = sm(0.7, 2.2, t),
        turn = sm(1.5, 2.3, t),
        X = 0.25,
        Y = -1.42,
        grow = sm(5.2, 6.05, t);
      c.x = lerp(-0.2, X, near);
      c.y = lerp(-1.0, Y + 0.12, near);
      c.z = lerp(1.35, 4.6, near) + 0.25 * sm(2.2, 5.2, t);
      P.night(1 - 0.75 * grow);
      P.paper(1.6, 1.2);
      P.lamps.push([1.15, -1.0, 3.1, 'fire', 1.1], [X, Y, 1.0, 'gold', 0.4 * sm(2.6, 3.6, t)]);
      P.fill(
        cast.keep('doubtfloor', () => way('-14 -1.6, 14 -1.6, 14 -7, -14 -7')),
        { ink: 1.4, ink2: 2, key: 0.1, body: 0 },
      );
      pileOf(P);
      cast.kid(P, -0.55, -2.35, 1.7, { won: wonBy(0, sm(3.2, 5.4, t)), sit: 1, look: -0.35, arm: 1.2, arm2: 1.05, wind: 0.05, t: t * 0.5 });
      P.fill(stick(1.1, -2.4, 1.2, -1.15, 0.045), { col: [0.4, 0.26, 0.14], key: 0.4, body: 0 });
      cast.sizzle(P, 1.2, -1.12, 0.2, t);
      const s = cos(PI * turn);
      P.push(X, Y, 0.15 - 0.2 * near, 0.62 * (abs(s) < 0.06 ? 0.06 : s), 0.62);
      P.fill(SHARD_T, {
        ink: s > 0 ? 0.55 : 0.1,
        ink2: s > 0 ? 0.8 : 0.4,
        key: 0.95,
        col: 'pale',
        k: 0.6,
        soft: true,
        body: 0.9,
        rim: 0.05,
        rimA: 0.4,
      });
      if (s > 0)
        for (let k = 0; k < 9; k++) {
          P.push(-0.26 + (k % 3) * 0.24, -0.18 + floor(k / 3) * 0.2, 0, 3.6);
          P.fill(way('-.021 -.02, -.021 .02, .021 .02, .021 -.02'), { col: 'pale', key: 1.05, body: 0.3 });
          P.pop();
        }
      else {
        // pressed into the clay with a thumb: a small ring, not quite closed at the top
        P.stroke(
          cast.keep('mark', () =>
            Array.from({ length: 25 }, (_, k) => [cos((k / 24) * TAU * 0.97 + 1.75) * 0.17, sin((k / 24) * TAU * 0.97 + 1.75) * 0.17, 1]),
          ),
          {
            w: 0.05,
            raw: true,
            even: 0.3,
            dry: 0.15,
            col: 'gold',
            k: 1,
            seed: 3,
          },
        );
        P.glow(0, 0, 0.55, 'gold', 0.3 * sm(2.6, 3.8, t));
      }
      P.pop();
      pageFrom(P, X, Y, grow);
      return;
    }
    // what the paper remembers
    c.x = lerp(-0.1, 0.7, sm(6, 9.4, t));
    c.y = -0.55;
    c.z = lerp(1.5, 1.75, sm(6, 9.4, t));
    P.night(0.25);
    P.paper();
    workshop(P, t, { part: (a, b) => ramp(a, b, t - 6.05), eye: (k) => sm(7.4 + k * 0.22, 7.8 + k * 0.22, t), hat: t > 6.6 });
  },
};

// ── 2: the hills were painted
const BOARD_A = way('-2.6 0, -2.35 .7, -1.7 1.55, -.9 2.5, -.2 3.05, .45 2.85, 1.05 2.05, 1.7 1.2, 2.3 .6, 2.6 0'),
  BOARD_B = way('-2.1 0, -1.6 .8, -.9 1.5, -.3 1.8, .4 1.55, 1.1 .95, 1.7 .4, 2.1 0'),
  HANDPRINT = [-0.75, -0.28, 0.02, 0.3, 1.05].map((a, k) => [a, [0.15, 0.175, 0.185, 0.17, 0.13][k]]);
function handprint(P, x, y, s, o = {}) {
  P.push(x, y, 0.12, s);
  const f = { ink: 1.7, key: 0, body: 0, soft: true, ...o };
  P.fill(
    cast.keep('palm', () => cast.E(0, 0, 0.085, 0.09, 10)),
    f,
  );
  for (const [a, l] of HANDPRINT) {
    P.push(0, 0, -a);
    P.fill(
      cast.keep('finger' + l, () => cast.E(0, l, 0.024, 0.062, 8)),
      f,
    );
    P.pop();
  }
  P.pop();
}
// what a small child draws: a ball of rays, somebody big, somebody small
function scribble(P, x, y, s, o = {}) {
  P.push(x, y, 0, s);
  const l = (p, k) =>
    P.fill(
      cast.keep('scr' + k, () => thickLine(p, 0.03)),
      { ink: 1.6, key: 0, body: 0.5, ...o },
    );
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * TAU;
    l(
      [
        [cos(a) * 0.1, 0.85 + sin(a) * 0.1, 1],
        [cos(a + 0.06) * 0.33, 0.85 + sin(a + 0.06) * 0.33, 0.7],
      ],
      k,
    );
  }
  for (const [X, h] of [
    [-0.28, 0.52],
    [0.2, 0.32],
  ]) {
    P.push(X, 0, 0, h);
    l(way('-.16 0 1, 0 .5 1, .17 .02 1'), 'a');
    l(way('0 .5 1, .01 .95 1'), 'b');
    l(way('-.3 .7 1, 0 .8 1, .3 .74 1'), 'c');
    P.fill(
      cast.keep('scrhead', () => cast.E(0, 1.13, 0.18, 0.17, 10)),
      { ink: 1.6, key: 0, body: 0.5, ...o },
    );
    P.pop();
  }
  P.pop();
}
const thickLine = (p, w) => {
  const o = [[], []];
  p.forEach((q, i) => {
    const a = p[max(0, i - 1)],
      b = p[min(p.length - 1, i + 1)],
      l = hypot(b[0] - a[0], b[1] - a[1]) || 1,
      r = (w / 2) * (q[2] ?? 1);
    o[0].push([q[0] - ((b[1] - a[1]) / l) * r, q[1] + ((b[0] - a[0]) / l) * r]);
    o[1].unshift([q[0] + ((b[1] - a[1]) / l) * r, q[1] - ((b[0] - a[0]) / l) * r]);
  });
  return [...o[0], ...o[1]];
};
tales['after-river'] = {
  title: 'Painted hills',
  mood: 'find',
  len: 10.4 + BACKLEN,
  say: [
    [2.6, 5.4, 'The hills down here are only painted.', { at: [0.5, 0.11], dark: true }],
    [6.4, 9.9, 'A child had been playing here.', { at: [0.5, 0.11], dark: true }],
    backSay(10.4, 'Green', false),
  ],
  cues: [[2.4, () => snd.play('paperfold', { v: 0.8 })], [6.6, () => emit('taletheme', { who: 'emperor', len: 4 })], backCue(10.4)],
  draw(P, t) {
    if (t >= 10.4) return comesBack(P, t, 10.4, 1, 0.22);
    const c = P.cam,
      turn = sm(2.3, 4.0, t),
      near = sm(5.2, 7.0, t),
      kx = lerp(-6.2, 0.55, sm(-0.8, 2.9, t)),
      s = cos(PI * turn),
      sx = abs(s) < 0.045 ? 0.045 : s;
    c.x = lerp(lerp(-1.4, 0.3, sm(0, 3.6, t)), -0.35, near);
    c.y = lerp(0.1, -0.95, near);
    c.z = lerp(1.06, 2.35, near) + 0.08 * sm(7, 10, t);
    P.night(0.97);
    P.paper(0.7, 1);
    P.layer(0.5);
    cast.hills(P, 15, -13, -1, -0.8, 2.5, { ink: 0.6, line: 0.04, lineA: 0.5 });
    P.layer(1);
    P.fill(
      cast.keep('stagefloor', () => way('-14 -2.2, 14 -2.2, 14 -7, -14 -7')),
      { ink: 0.9, ink2: 1.8, key: 0.2, col: 'clay', k: 0.4, body: 0.5 },
    );
    for (let k = 0; k < 9; k++)
      P.stroke(
        [
          [-13 + k * 3, -2.2, 1],
          [-15.5 + k * 3.7, -5.2, 1],
        ],
        { w: 0.025, a: 0.35, dry: 0.7, seed: k },
      );
    const kid = () =>
      sparkBearer(P, kx, t < 2.9 ? -2.26 : -2.45, 1.75, t, {
        won: wonBy(1, sm(7.0, 9.0, t)),
        walk: t * 8.5,
        step: t < 2.8 ? 0.8 : 0,
        look: 0.2 * near,
        arm: lerp(1.75, 2.05, near),
        turn: t > 3.6 ? -1 : 1,
      });
    P.lamps.push([kx + (t > 3.6 ? -0.5 : 0.5), -0.8, 4, 'fire', 1.05]);
    if (t < 2.9) kid(); // he goes behind them
    for (const [X, p, id] of [
      [-5.2, BOARD_B, 'b'],
      [4.9, BOARD_B, 'c'],
      [-0.4, BOARD_A, 'a'],
    ]) {
      const front = s > 0;
      if (!front) {
        // struts that hold it up from behind
        P.fill(
          cast.keep('strut' + X, () => stick(X + 1.5, -2.75, X + 0.35, id === 'a' ? 0.1 : -0.9, 0.12)),
          { col: 'clay', ink: 0.75, key: 0.75, body: 0.5 },
        );
      }
      P.push(X, -2.3, 0, sx, 1);
      P.fill(p, {
        col: front ? 'pale' : 'clay',
        k: front ? 0.25 : 0.75,
        ink: front ? 0.75 : 0.45,
        ink2: front ? 0.12 : 0.6,
        key: 0.55,
        soft: true,
        body: 0.6,
        rim: 0.06,
        rimA: 0.35,
      });
      if (front)
        for (let k = 0; k < 4; k++)
          P.stroke(
            [
              [-1.5 + k * 0.5, 0.6 + k * 0.35, 0.5],
              [-0.9 + k * 0.5, 1.05 + k * 0.3, 1],
              [-0.45 + k * 0.5, 0.75 + k * 0.3, 0.4],
            ],
            { w: 0.05, a: 0.5, dry: 0.7, seed: k },
          );
      else {
        // boards, two cross-bars, nails
        for (let k = -3; k < 4; k++)
          P.stroke(
            [
              [k * 0.52 + 0.2, 0.03, 1],
              [k * 0.52 + 0.2, max(0.2, (id === 'a' ? 2.5 : 1.35) - abs(k) * 0.72), 1],
            ],
            { w: 0.022, a: 0.6, dry: 0.5, seed: k + 5 },
          );
        for (const y of id === 'a' ? [0.42, 1.75] : [0.4]) {
          const w = id === 'a' ? (y > 1 ? 1.15 : 2.1) : 1.5;
          P.fill(
            cast.keep('bar' + id + y, () => [
              [-w, y - 0.09],
              [-w, y + 0.09],
              [w, y + 0.09],
              [w, y - 0.09],
            ]),
            { col: 'clay', ink: 0.7, key: 0.8, body: 0.5 },
          );
          for (let k = -2; k < 3; k++) P.dot((k * w) / 2.4, y, 0.028, 0.028, [0.75, 0.72, 0.66]);
        }
        if (id === 'a') {
          // seen from behind, right is left
          P.push(0.25, 1.12, 0, -1, 1);
          handprint(P, 0.1, 0.02, 1.15, { key: 0.55 });
          P.pop();
          P.push(0, 0, 0, -1, 1);
          scribble(P, -0.95, 0.62, 0.62, { key: 0.55 });
          P.pop();
        }
      }
      P.pop();
    }
    if (t >= 2.9) kid();
  },
};

// ── 3, the turn: whose shadow it is
tales['after-town'] = {
  title: 'Whose shadow',
  mood: 'turn',
  len: 20.6 + BACKLEN,
  say: [
    [7.3, 10.2, 'The Emperor was a child.', { at: [0.5, 0.14], dark: true }],
    [11.9, 15.9, 'One night he had seen our fireworks,|and he was not afraid.', { at: [0.27, 0.2], dark: true }],
    [16.5, 20.2, 'So he stole all the colours.|But he was still afraid.', { at: [0.27, 0.2], dark: true }],
    backSay(20.6, 'Red', true),
  ],
  cues: [[0.5, () => emit('taletheme', { who: 'emperor', len: 5 })], [11.4, () => emit('taletheme', { who: 'master', len: 5 })], backCue(20.6)],
  draw(P, t) {
    if (t >= 20.6) return comesBack(P, t, 20.6, 2, 0.92);
    if (t < 3.5) this.window(P, t);
    else if (t < 10.9) this.shadow(P, t);
    else this.once(P, t);
  },
  // the last lit window of the empty town
  window(P, t) {
    const c = P.cam,
      k = sm(1.1, 3.5, t) ** 1.6,
      to = sm(0.2, 1.7, t), // first look at the window, then go up to it: on the way there is nothing to see but roof
      f = 1 + 0.03 * sin(t * 6.1) + 0.02 * sin(t * 9.7);
    c.x = lerp(-0.9, 0.6, to);
    c.y = lerp(-0.2, 1.86, to);
    c.z = lerp(1, 12, k);
    P.night(1);
    P.paper(1, 0.8);
    P.lamps.push([0.6, 1.8, 3.6, [1, 0.6, 0.25], 0.7 * f]);
    ROWS.slice(0, 2).forEach(([d, foot, size, n], j) => {
      P.layer(d);
      for (let i = 0; i < n; i++)
        cast.house(P, (i - (n - 1) / 2) * size * 1.12 + (j % 2) * 0.4, foot - 0.4, size * (0.85 + 0.3 * cast.rnd(i, j + 40)), {
          col: 'white',
          k: 0.35,
          ink: 0.7,
          lit: 0,
        });
    });
    P.layer(1);
    P.fill(
      cast.keep('streetfloor', () => way('-14 -2.6, 14 -2.6, 14 -7, -14 -7')),
      { ink: 0.7, ink2: 1.8, key: 0.2, body: 0.3 },
    );
    cast.house(P, 0.6, -2.6, 4.3, { col: 'white', k: 0.4, ink: 0.6, floors: 2, lit: 0 });
    // the window, and who stands in it
    P.push(0.6, 1.85, 0, 0.6);
    P.fill(way('-.5 -.5, -.5 .5, .5 .5, .5 -.5'), { col: [1.0, 0.66, 0.28], ink: 0, key: 1.2, body: 0.1 });
    P.glow(0, 0, 1.6, 'fire', 0.4 * f);
    cast.shadow(3, () => cast.boy(P, 0.04, -0.5, 0.92 * f, { arm: null, tilt: 0.05, sway: sin(t * 1.7) }));
    P.pop();
    P.push(-3.1, -3.35);
    cast.kid(P, 0, 0, 1.75, { won: wonBy(2), look: 0.5, arm: 0.2, t, wind: 0.15 });
    P.pop();
  },
  // down along the shadow to the feet that throw it
  shadow(P, t) {
    const c = P.cam,
      down = sm(4.0, 6.6, t),
      near = sm(5.4, 7.6, t);
    c.x = lerp(0.9, -2.0, near) - 0.5 * down * (1 - near);
    c.y = lerp(5.9, 0.35, down) - 0.1 * near;
    c.z = lerp(1.25, 1.0, sm(3.5, 5, t)) + 1.9 * near;
    P.night(1);
    P.paper(0.7, 0.5);
    darkHall(P, 0, 0, t, { boyAt: 0.42 * sm(7.8, 8.8, t), big: 7.0, lamp: 1, pillars: 0 });
  },
  // a high window, a stool, and far away what the master was doing that night
  once(P, t) {
    const c = P.cam,
      u = t - 10.9,
      near = sm(1.4, 5.5, u);
    c.x = lerp(0.2, 0.9, near);
    c.y = lerp(-0.1, 0.25, near);
    c.z = lerp(1, 1.42, near);
    P.night(0.97);
    P.paper(0.05, 0);
    const F = [
        [0.5, 2.75, 1.35, 0.75, 'gold', 'vermilion'],
        [1.5, 1.75, 0.8, 0.5, 'malachite', 'gold'],
        [2.4, 3.3, 0.9, 0.62, 'rose', 'gold'],
        [3.3, 2.3, 1.5, 0.95, 'vermilion', 'gold'],
        [4.5, 3.0, 1.2, 0.8, 'gold', 'white'],
        [5.4, 1.9, 1.1, 0.6, 'indigo', 'white'],
      ],
      now = F.filter((f) => u > f[0]).pop(),
      light = now ? (1 - min(1, (u - now[0]) / 1.8)) ** 1.5 : 0;
    // hills far away, and above them flowers of fire, quite silent
    P.layer(0.7);
    cast.hills(P, 5, -3, 9, -1.4, 1.5, { ink: 0.6, line: 0.03, lineA: 0.5, col: 'indigo', k: 0.4 });
    P.layer(1);
    for (const [s, x, y, r, a, b] of F) {
      cast.comet(P, x, -0.5, x, y, ramp(s - 0.6, s, u), { col: a, w: 0.025 });
      cast.bloom(P, x, y, r, u - s, { col: a, col2: b, n: 38, life: 2.0, seed: x, w: 0.022, tail: 0.3, fall: 0.25 });
    }
    // the wall round the window
    const W = { ink: 1.5, ink2: 1.7, key: 0.5, col: 'indigo', k: 0.25, body: 0.2 };
    if (now) P.lamps.push([1.1, 0.3, 3.4, now[4], 1.1 * light]);
    P.lamps.push([1.4, 0.4, 3, 'indigo', 0.35]);
    P.fill(way('-14 -7, -14 7, .95 7, .95 -7'), W);
    P.fill(way('4.2 -7, 4.2 7, 14 7, 14 -7'), W);
    P.fill(way('.95 2.6, .95 7, 4.2 7, 4.2 2.6'), W);
    P.fill(way('.95 -7, .95 -.75, 4.2 -.75, 4.2 -7'), W);
    for (const p of ['.95 -.75 1, .95 2.6 1', '4.2 -.75 1, 4.2 2.6 1', '.8 2.6 1, 4.35 2.6 1', '.65 -.78 1, 4.5 -.78 1'])
      P.stroke(way(p), { w: 0.12, dry: 0.25, a: 0.9 });
    P.stroke(way('2.57 -.75 1, 2.57 2.6 1'), { w: 0.05, dry: 0.3, a: 0.8 });
    P.fill(way('-14 -7, -14 -3.1, 14 -3.1, 14 -7'), { ink: 1.9, ink2: 2.4, key: 0.6, body: 0 });
    // the stool, the boy on the tips of his feet, the crown on the floor
    P.fill(way('-.35 -2.2, -.35 -2.05, .85 -2.05, .85 -2.2'), { col: 'clay', ink: 0.8, key: 0.9 });
    for (const x of [-0.2, 0.7])
      P.fill(
        cast.keep('stool' + x, () => stick(x, -3.2, x, -2.2, 0.09)),
        { col: 'clay', ink: 1, key: 0.8 },
      );
    cast.boy(P, 0.28, -2.06 + 0.05 * sm(0.4, 0.8, u), 2.1, { crownOn: 0, look: 0.12 + 0.1 * sm(0.4, 1, u), arm: 1.75, arm2: 1.6, lean: 0.08 });
    P.push(-1.9, -3.5, -0.3, 2.1);
    cast.crown(P, { sway: 0 });
    P.pop();
    if (now) P.glow(1.0, -0.7, 1.7, now[4], 0.28 * light);
  },
};

// ── 4: two tracks in the snow
const FIELD_T = way('-18 -1.2, -12 -1.55, -6 -1.3, 0 -1.65, 6 -1.4, 12 -1.6, 18 -1.2, 24 -1.4');
tales['after-wall'] = {
  title: 'Two tracks',
  mood: 'find',
  len: 11.9 + BACKLEN,
  say: [
    [0.9, 3.7, 'Nobody had dragged my master away.', { at: [0.5, 0.15], dark: false }],
    [4.3, 7.2, 'He went with the boy,', { at: [0.5, 0.15], dark: false }],
    [8.0, 11.5, 'so that he would not be alone.', { at: [0.5, 0.17], dark: false }],
    backSay(11.9, 'Rose', false),
  ],
  cues: [
    [0.6, () => snd.play('steps', { v: 0.4 })],
    [4.2, () => emit('taletheme', { who: 'master', len: 5 })],
    [8.4, () => emit('taletheme', { who: 'emperor', len: 5 })],
    backCue(11.9),
  ],
  draw(P, t) {
    if (t >= 11.9) return comesBack(P, t, 11.9, 3, 0.2);
    const c = P.cam,
      f = cast.keep('field', () => P.curve(FIELD_T, false, 8)),
      walk = max(0, t - 4.0),
      mx = 6.2 + walk * 0.55; // where they are now
    c.x = lerp(-7, 6.9, sm(0.2, 6.2, t)) + 0.5 * max(0, t - 6.2);
    c.y = lerp(-1.6, -0.75, sm(2.6, 6.0, t));
    c.z = lerp(1.75, 1.45, sm(2, 6, t)) - 0.3 * sm(8, 11.9, t);
    P.night(0.3);
    P.grey(0.55);
    P.paper(0.12, 0);
    P.layer(0.4);
    cast.hills(P, 23, -9, 12, -0.9, 2.4, { ink: 0.3, line: 0.03, lineA: 0.6 });
    P.layer(1);
    P.fill(
      cast.keep('fieldfill', () => [...f, [24, -8], [-18, -8]]),
      { col: 'white', k: 0.9, ink: 0.03, ink2: 0.6, key: 0.4, body: 0.4 },
    );
    // one big, one small, side by side; in the middle of the way the small ones stop: he was carried a while
    for (let k = 0; k < 60; k++) {
      const x = -10.5 + k * 0.44;
      if (x > mx - 0.15) break;
      const y = heightOf(f, x) - 0.62;
      P.push(x, y + (k % 2) * 0.12, 0.05);
      P.fill(FOOT, { col: [0.42, 0.44, 0.52], ink: 0.25, key: 0.15, body: 0.4, soft: true });
      P.pop();
      const carried = x > -1.6 && x < 1.4;
      if (!carried)
        for (const d of [0, 0.22]) {
          P.push(x + d, y - 0.42 + ((k + (d ? 1 : 0)) % 2) * 0.075, 0.05, 0.52);
          P.fill(FOOT, { col: [0.42, 0.44, 0.52], ink: 0.25, key: 0.15, body: 0.4, soft: true });
          P.pop();
        }
    }
    // the apprentice reads them
    if (t < 6) {
      const x = lerp(-8.2, -3.2, sm(0, 5.5, t));
      cast.kid(P, x, heightOf(f, x) - 0.35, 1.5, { won: wonBy(3, sm(0.9, 2.3, t)), walk: t * 8, step: 0.7, look: -0.25, t, wind: 0.8, lean: 0.06 });
    }
    // and so it was
    const y = heightOf(f, mx) - 0.6,
      st1 = t < 10.6 ? 0.55 : 0.55 * (1 - sm(10.6, 11, t));
    P.lamps.push([mx + 1.3, y + 0.6, 2.6, 'fire', 0.75]);
    const b = cast.boy(P, mx + 0.78, y - 0.02, 1.25, {
      walk: walk * 6.5,
      step: st1,
      arm: 1.15,
      arm2: -2.0,
      tilt: 0.14,
      look: 0.05 + 0.3 * sm(9, 9.8, t),
      sway: sin(t * 3),
    });
    cast.old(P, mx, y, 2.15, { hatOn: 0, walk: walk * 4.6, step: st1, arm: 0.42, arm2: 0.3, look: -0.12 * sm(9.2, 10, t), lean: 0.08 });
    cast.lamp(P, b[1][0] + 0.04, b[1][1] + 0.08, 0.62, t, 1);
    snow(P, t, 0.7, 0.5);
  },
};
const FOOT = way('-.13 -.035, -.12 .04, 0 .03, .1 .05, .15 0, .1 -.05, 0 -.03');

// ── 5: a hundred paper boats
const BOAT = way('-.52 .2, -.3 -.1, .3 -.1, .52 .2, .17 .1, 0 .46, -.17 .1');
tales['after-harbour'] = {
  title: 'Paper boats',
  mood: 'find',
  len: 11.6 + BACKLEN,
  say: [
    [5.2, 7.9, 'My master wrote:|Bring your red.', { at: [0.53, 0.63], dark: false, size: 54 }],
    [8.3, 11.3, 'There is no sky here.', { at: [0.53, 0.64], dark: false, size: 54 }],
    backSay(11.6, 'Blue', false),
  ],
  cues: [
    [3.4, () => snd.play('paperfold', { v: 0.8 })],
    [4.1, () => snd.play('paperfold', { v: 0.6 })],
    [5.0, () => emit('taletheme', { who: 'master', len: 5 })],
    backCue(11.6),
  ],
  draw(P, t) {
    if (t >= 11.6) return comesBack(P, t, 11.6, 4, 0.12);
    const c = P.cam,
      open = sm(3.3, 4.8, t);
    c.x = lerp(1.6, -0.6, sm(0, 3.0, t)) + 1.0 * open;
    c.y = lerp(0.2, -0.5, sm(0, 3.4, t));
    c.z = lerp(1, 1.4, sm(1.6, 3.6, t));
    P.night(0.97);
    P.paper(0.5, 1);
    P.lamps.push([-2.6, -0.4, 3.4, 'fire', 0.9 - 0.4 * open]);
    P.fill(
      cast.keep('night-water', () => way('-16 .4, 16 .4, 16 -8, -16 -8')),
      { ink: 1.0, ink2: 2.0, key: 0.1, col: [0.3, 0.34, 0.42], body: 0.4 },
    );
    glitter(P, c.x, 0.3, 14, 4, t, [0.7, 0.74, 0.85], 0.35, 36);
    // far ones first; all come here
    for (let k = 0; k < 64; k++) {
      const d = k / 63,
        y = 0.25 - d * d * 3.6,
        s = 0.22 + 0.62 * d * d,
        x = -1.2 + (1 - 0.25 * d) * (((cast.rnd(k, 81) * 13 + 40 - t * (0.12 + 0.35 * d)) % 13) - 2.2);
      if (x < -1.6 + d * 0.6 || (d > 0.85 && x < 0.4)) continue;
      P.push(x, y + 0.03 * sin(t * 1.4 + k), 0.07 * sin(t * 1.1 + k * 2), s * (k % 3 ? 1 : -1), s);
      P.fill(BOAT, { col: 'white', k: 0.85, ink: 0.05, ink2: 0.35, key: 0.5 + (k % 4) * 0.12, body: 0.2 });
      P.pop();
    }
    P.fill(way('-14 -1.5, -2.05 -1.5, -2.05 -1.85, -14 -1.85'), { col: 'clay', ink: 0.7, key: 0.95 });
    for (const x of [-2.5, -4.4])
      P.fill(
        cast.keep('pole' + x, () => stick(x, -7, x, -1.2, 0.2)),
        { col: 'clay', ink: 1, key: 0.9 },
      );
    cast.kid(P, -3.0, -1.32, 1.8, {
      won: wonBy(4, sm(8.4, 10.6, t)),
      sit: 1,
      look: -0.2 - 0.1 * sm(2, 3, t),
      arm: 1.2,
      arm2: 1.0,
      t: t * 0.6,
      wind: 0.1,
    });
    P.fill(stick(-4.0, -1.5, -3.95, -0.3, 0.05), { col: [0.4, 0.26, 0.14], key: 0.4, body: 0 });
    cast.sizzle(P, -3.95, -0.27, 0.22, t);
    // the one he takes out of the water: it opens, fold by fold, and is a letter
    const up = sm(1.9, 3.3, t),
      X = lerp(-1.6, 0.75, open),
      Y = lerp(lerp(-1.75, -0.8, up), -0.5, open),
      s = lerp(0.6, 0.8, up);
    if (open <= 0) {
      P.push(X, Y, 0.06 * sin(t * 1.1), s);
      P.fill(BOAT, { col: 'white', k: 0.95, ink: 0, ink2: 0.25, key: 1.2, body: 0.2 });
      P.pop();
    } else {
      const a = sm(3.3, 4.0, t),
        b = sm(3.9, 4.8, t),
        w = lerp(0.42, 2.75, a),
        h = lerp(0.3, 1.75, b);
      P.lamps.push([X, Y, 4, [1, 0.9, 0.7], 0.5 * b]);
      P.push(X, Y, 0.35 * (1 - b) - 0.02);
      P.fill(
        [
          [-w, -h],
          [-w, h],
          [w, h * 1.02],
          [w * 1.01, -h],
        ],
        { col: 'white', k: 0.95, ink: 0.0, ink2: 0.06, key: 1.3, body: 0.2 },
      );
      for (const [p, q] of [
        [
          [0, -h, 1],
          [0, h, 1],
        ],
        [
          [-w, 0, 1],
          [w, 0, 1],
        ],
        [
          [-w, -h, 1],
          [0, h * 0.35, 1],
        ],
        [
          [w, -h, 1],
          [0, h * 0.35, 1],
        ],
      ])
        P.fill(thickLine([p, q], 0.018), { ink: 0.35, key: 1.3, body: 0, a: 0.55 });
      // a small child drew it: rays round a point, somebody big, somebody small
      if (b > 0.6) scribble(P, 0.05, 0.12, 1.15 * sm(0.6, 1, b), { key: 1.3 });
      P.pop();
    }
  },
};
