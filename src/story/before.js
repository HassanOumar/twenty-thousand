// ───────── before a night: how each place was found. Short; every one ends in the real place.
// The page opens at (x, y) of the paper: behind it lies the real place, the hero near by; then the camera rises to where one fights from.
function openInto(P, t, t0, x, y, o = {}) {
  if (t < t0) return;
  P.world(1);
  P.hole((x - P.cam.x) / P.w / 2 + 0.5, (y - P.cam.y) / P.h / 2 + 0.5, sm(t0, t0 + 1.4, t) * 2.7, 0.35);
  P.lead((q) => {
    const e = sm(t0 + 1.1, t0 + 3, t);
    q.x = hero.x;
    q.z = lerp(hero.z, hero.z - 1.1, e);
    q.y = lerp(0.35, 0, e);
    q.D = lerp(o.D || 8.5, 32, e);
    q.p = lerp(0.2, 0.98, e);
    q.yaw = lerp(o.yaw ?? 0.6, 0, e);
    q.ux = q.uz = 0;
  });
}
const OPENING = 3.1; // seconds
// light on dark water: short strokes that never lie still
function glitter(P, x, y, w, h, t, col = 'white', a = 0.6, n = 14) {
  for (let k = 0; k < n; k++) {
    const v = cast.rnd(k, 31),
      s = 0.5 + 0.5 * sin(t * (1.3 + cast.rnd(k, 32) * 1.6) + k * 2.4),
      X = x + (cast.rnd(k, 33) - 0.5) * w * (1 - v * 0.35) + 0.12 * sin(t * 0.9 + k),
      l = (0.12 + 0.5 * cast.rnd(k, 34)) * (0.5 + s) * min(1, w);
    P.stroke(
      [
        [X - l, y - v * h, 0.4],
        [X, y - v * h + 0.012, 1],
        [X + l, y - v * h, 0.4],
      ],
      { w: 0.035, col, a: a * s, dry: 0.5, raw: true, seed: k },
    );
  }
}
// a straight stick as a shape
const stick = (x0, y0, x1, y1, w) => [
  [x0 - w / 2, y0],
  [x1 - w / 2, y1],
  [x1 + w / 2, y1],
  [x0 + w / 2, y0],
];
// the apprentice with the lit stick. Says where the spark is
function sparkBearer(P, x, y, h, t, o = {}) {
  const a = cast.kid(P, x, y, h, { arm: 1.75, arm2: 0.2, t, wind: 0.2, ...o }),
    s = o.turn || 1,
    X = a[1][0] + 0.05 * h * s,
    Y = a[1][1] + 0.26 * h;
  P.fill(stick(a[1][0], a[1][1] - 0.06 * h, X, Y, 0.022 * h), { col: [0.4, 0.26, 0.14], key: 0.3, body: 0 });
  cast.sizzle(P, X, Y, 0.17 * h * (o.big || 1), t);
  return [X, Y];
}

// ── 2: a boat on silver, and something as long as the river passes below
const HULL = way('-1.05 .34, -.8 .02, -.5 -.13, .5 -.13, .8 .02, 1.15 .42, .8 .16, -.75 .14'),
  DRAGON = way(
    '-.75 -.36, -.7 .3, -.35 .46, -.1 .62, 0 .42, .3 .34, .5 .4, .62 .24, .92 .22, 1.08 .1, .98 -.02, .55 -.03, .96 -.13, .86 -.27, .3 -.36, -.1 -.46',
  ),
  HORN = way('-.1 .5 1, -.5 .72 .9, -.72 1.02 .4'),
  MANE = [0, 1, 2, 3].map((k) => [
    [-0.35 - k * 0.08, 0.35 - k * 0.2, 1],
    [-0.8 - k * 0.05, 0.4 - k * 0.22, 0.8],
    [-1.15, 0.6 - k * 0.3, 0.2],
  ]),
  WHISKER = way('.95 .1 1, 1.35 .22 .7, 1.6 .02 .5, 1.95 .1 .1'),
  PLATE_S = way('-.9 -.75, -.95 .2, -.3 1, .55 .85, .8 0, .5 -.8, -.2 -1');
tales['before-river'] = {
  title: 'A river of silver',
  mood: 'place',
  len: 7.6 + OPENING,
  say: [[0.9, 5.6, 'A river of silver,|deep under the ground.', { at: [0.27, 0.2], dark: true }]],
  cues: [
    [0.4, () => emit('taletheme', { who: 'apprentice', len: 2.5 })],
    [3.2, () => emit('taletheme', { who: 'emperor', len: 4 })],
  ],
  draw(P, t) {
    const c = P.cam,
      bx = lerp(-4.4, 3.2, sm(-1.5, 8.6, t)),
      hx = 12.5 - (t - 1.7) * 3.3, // the head of the long one
      lift = 0.16 * exp(-(((hx + 2.5 - bx) / 2.6) ** 2)),
      by = 0.05 * sin(t * 1.6) + lift;
    c.x = lerp(-2.4, 1.0, sm(0, 8, t));
    c.y = lerp(0.9, -0.75, sm(1.4, 4.2, t));
    c.z = lerp(1.3, 1, sm(0, 4, t));
    P.night(0.94);
    P.paper(0.2, 1);
    P.lamps.push([bx + 1.0, 1.5, 4.4, 'fire', 0.95], [hx + 0.4, -2.6, 2.4, 'fire', 0.5]);
    P.layer(0.35);
    cast.hills(P, 12, -9, 8, 0.1, 3.3, { ink: 0.5, line: 0.03, lineA: 0.45, col: 'indigo', k: 0.3 });
    P.layer(0.6);
    cast.hills(P, 15, -13, -1, 0.05, 2.5, { rough: 1.1, ink: 0.7, line: 0.04, lineA: 0.7 });
    cast.hills(P, 17, 1.5, 14, 0.05, 2.2, { rough: 1.0, ink: 0.75, line: 0.04, lineA: 0.7 });
    P.layer(1);
    // the water, cut open like a cake
    P.fill(
      cast.keep('water', () => way('-16 0, 16 0, 16 -9, -16 -9')),
      { col: [0.42, 0.46, 0.52], ink: 0.75, ink2: 2.4, key: 0.1, body: 0.5 },
    );
    glitter(P, c.x, -0.05, 15, 0.7, t, [0.85, 0.88, 0.95], 0.55, 40);
    glitter(P, bx + 1.0, -0.1, 0.8, 1.5, t * 1.6, 'fire', 0.9, 16);
    // the long one: plates, heads that ride on it, oars. A boat once
    P.push(hx, 0);
    const Y = (s) => -2.75 + 0.42 * sin(s * 0.62 + t * 1.5) * min(1, 0.3 + s * 0.2),
      N = 44;
    for (let k = N; k--;) {
      const s = 0.55 + k * 0.4,
        r = 0.62 * min(1, 0.75 + s * 0.12) * (1 - (k / N) ** 2.4),
        y = Y(s),
        a = (Y(s + 0.2) - Y(s - 0.2)) / 0.4;
      if (k % 3 === 1 && r > 0.2)
        P.stroke(
          [
            [s, y, 0.8],
            [s + 0.5 + 0.25 * sin(t * 2.2 + k * 0.4), y - r - 0.75, 1],
          ],
          { w: 0.05, a: 0.65, dry: 0.4, seed: k },
        );
      if (k % 3 === 0 && r > 0.25) cast.speck(P, s, y + r * 0.45, 1.3 * r + 0.3, 0.9, 0.6);
      P.push(s, y, a, r);
      P.fill(PLATE_S, { ink: 0.3 + 0.25 * (k % 2), ink2: 1.5, key: 0.35 + (k % 2) * 0.2, soft: true, col: [0.42, 0.5, 0.56], k: 0.9 });
      P.pop();
    }
    P.push(0.1, Y(0), 0.06 * sin(t * 1.5), -1.15, 1.15);
    for (const m of MANE) P.stroke(m, { w: 0.09, a: 0.9, dry: 0.4, seed: 3 });
    P.fill(DRAGON, { ink: 0.2, ink2: 1.1, key: 0.9, soft: true, col: [0.42, 0.5, 0.56], k: 0.9 });
    P.stroke(HORN, { w: 0.1, dry: 0.2, seed: 1 });
    P.stroke(WHISKER, { w: 0.035, dry: 0.2, seed: 2 });
    P.dot(0.22, 0.17, 0.09, 0.055, [1.4, 0.7, 0.2]);
    P.glow(0.22, 0.17, 0.8, 'fire', 0.8);
    P.pop();
    P.pop();
    // the boat
    const s = sparkBearer(P, bx + 0.35, by, 1.55, t, { won: wonBy(1), look: -0.35 * sm(3.4, 4.4, t) });
    P.push(bx, by, 0.05 * sin(t * 1.3) + 0.12 * lift * sin(t * 5));
    P.fill(HULL, { ink: 0.9, ink2: 1.5, key: 0.95, col: 'clay', k: 0.7, soft: true });
    P.pop();
    P.stroke(
      [
        [bx - 1.5, 0.02, 0.4],
        [bx, -0.02 + by * 0.3, 1],
        [bx + 1.7, 0.03, 0.4],
      ],
      { w: 0.06, col: 'white', a: 0.8, dry: 0.4, seed: 9 },
    );
    openInto(P, t, 7.6, s[0], s[1], { yaw: -0.5 });
  },
};

// ── 3: a town folds itself up out of a flat sheet
const ROWS = [
  // depth, foot, size, how many, first second
  [0.5, 0.25, 1.5, 9, 2.6],
  [0.72, -0.75, 1.9, 8, 1.9],
  [1, -2.1, 2.5, 6, 1.2],
];
tales['before-town'] = {
  title: 'Cut from paper',
  mood: 'place',
  len: 7.2 + OPENING,
  say: [[1.0, 5.6, 'A town, cut from paper.', { at: [0.5, 0.13], dark: true }]],
  cues: [
    [0.4, () => emit('taletheme', { who: 'apprentice', len: 2.5 })],
    ...[1.2, 1.7, 2.2, 2.7, 3.3].map((s) => [s, () => snd.play('paperfold', { v: 0.7 })]),
    [5.6, () => snd.play('eye', { v: 0.7 })],
  ],
  draw(P, t) {
    const c = P.cam,
      x = lerp(-6.2, -3.1, sm(0, 4.5, t));
    c.x = lerp(-1.6, 0.4, sm(0, 6.5, t));
    c.y = lerp(-0.9, 0, sm(0.6, 4, t));
    c.z = lerp(1.25, 1, sm(0.6, 5, t));
    P.night(1);
    P.paper(1.8);
    P.lamps.push([x + 0.8, -1.5, 4.2, 'fire', 0.9], [1.5, 0.4, 9, [1, 0.72, 0.35], 0.42 * sm(2, 5, t)]);
    // the sheet it is cut from
    P.fill(
      cast.keep('sheet', () => way('-9.5 -4.6, -6.2 .15, 8 .15, 11.5 -4.6')),
      { col: 'white', k: 0.7, ink: 0.3, key: 0.3 },
    );
    // two eyes at the end of the street
    const e = sm(5.2, 5.7, t);
    if (e > 0) {
      P.layer(0.4);
      for (const s of [-0.42, 0.42]) {
        P.dot(0.62 + s, 1.95, 0.2, 0.12 * e, [1.4, 0.7, 0.2]);
        P.glow(0.62 + s, 1.95, 1.1, 'fire', 0.6 * e);
      }
    }
    ROWS.forEach(([d, foot, size, n, t0], j) => {
      P.layer(d);
      for (let i = 0; i < n; i++) {
        const X = (i - (n - 1) / 2) * size * 1.12 + (j % 2) * 0.4,
          s = size * (0.85 + 0.3 * cast.rnd(i, j + 40)),
          at = t0 + 0.13 * abs(i - n / 2) + 0.25 * cast.rnd(i, j + 41),
          u = clamp((t - at) / 0.7, 0, 1),
          up = u ? 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2 : 0; // a little too far, then back
        if (d === 1 && (i === 0 || i === 2)) continue; // the street stays open
        // where it will stand: cut lines in the sheet
        if (u < 1)
          P.stroke(
            [-0.46, 0.46, 0.7, 0, -0.7, -0.46].map((q, k) => [X + q * s, foot - [0, 0, 0.3, 0.45, 0.3, 0][k] * s, 1]),
            { w: 0.025, raw: true, a: 0.8 * (1 - u) * sm(at - 1.2, at - 0.5, t), dry: 0.75, seed: i },
          );
        if (up <= 0) continue;
        P.push(X, foot, 0, 1, max(0.02, up));
        cast.house(P, 0, 0, s, {
          col: 'white',
          k: 0.55,
          ink: 0.32,
          floors: cast.rnd(i, j + 42) > 0.6 ? 2 : 1,
          lit: sm(at + 0.6, at + 1.4, t) * (cast.rnd(i, j + 43) > 0.25 ? 0.9 : 0.1),
        });
        P.pop();
      }
    });
    P.layer(1);
    const s = sparkBearer(P, x, -3.35, 1.7, t, { won: wonBy(2), walk: t * 8, step: t < 4.4 ? 0.8 : 0, look: 0.35 * sm(2, 3, t) });
    openInto(P, t, 7.2, s[0], s[1], { yaw: 0.7 });
  },
};

// ── 4: a wall is drawn, and the snow on it is old
const WALLTOP = way('-15 .9, -11 -.3, -7.5 .55, -5 1.05, -2 .1, 1 -.75, 4 -.1, 7 1.1, 9.5 1.7, 13 .9, 17 2'),
  TOOTH = way('-.16 -.05, -.16 .3, .16 .3, .16 -.05'),
  TOOTHSNOW = way('-.2 .27, -.12 .38, .1 .39, .2 .27');
function snow(P, t, k = 1, wind = 1) {
  for (let i = 0; i < 130 * k; i++) {
    const d = 0.5 + cast.rnd(i, 51),
      w = P.w * 1.1,
      h = P.h * 1.1,
      X = ((cast.rnd(i, 52) * 2 * w - t * (0.9 + d * 0.8) * wind + 0.3 * sin(t + i)) % (2 * w)) - w,
      Y = ((cast.rnd(i, 53) * 2 * h - t * (0.5 + d * 0.6)) % (2 * h)) - h;
    P.dot(P.cam.x + (X < -w ? X + 2 * w : X), P.cam.y + (Y < -h ? Y + 2 * h : Y), 0.026 * d, 0.026 * d, 'white', 0.85);
  }
}
// how high a line of points is at x
function heightOf(l, x) {
  let i = 1;
  while (i < l.length - 1 && l[i][0] < x) i++;
  const a = l[i - 1],
    b = l[i];
  return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]), 0, 1));
}
tales['before-wall'] = {
  title: 'Old snow',
  mood: 'place',
  len: 7.0 + OPENING,
  say: [[1.4, 5.8, 'Snow that never melted.', { at: [0.56, 0.13], dark: true }]],
  cues: [
    [0.1, () => snd.play('brush', { v: 0.8, r: 2.4 })],
    [0.5, () => emit('taletheme', { who: 'apprentice', len: 2.5 })],
  ],
  draw(P, t) {
    const c = P.cam,
      part = ramp(0, 2.8, t),
      top = cast.keep('walltop', () => P.curve(WALLTOP, false, 10)),
      yAt = (x) => heightOf(top, x),
      kx = lerp(-7.4, 0.6, sm(1.2, 8.4, t));
    c.x = lerp(-3.2, 1.2, sm(0, 7, t));
    c.y = lerp(0.1, 0.35, sm(0, 6, t));
    c.z = 1 + 0.12 * sm(3, 7, t);
    P.night(0.62);
    P.grey(0.4);
    P.paper();
    P.layer(0.35);
    cast.hills(P, 21, -8, 7, -0.9, 3.9, { ink: 0.3, line: 0.035, lineA: 0.6, part: ramp(0, 1.8, t), rough: 3.1 });
    // a hoop as high as a house rolls along the far ridge
    const u = (t - 3.4) / 3.6;
    if (u > 0 && u < 1) {
      const X = lerp(6, -5, u);
      P.push(X, 1.75 + 0.35 * sin(X * 0.9), u * 14, 0.55);
      P.stroke(
        cast.keep('hoop', () => cast.E(0, 0, 1, 1, 30).concat([[1, 0]])),
        { w: 0.16, raw: true, even: 0.3, dry: 0.4, a: 0.9, seed: 4 },
      );
      for (let k = 0; k < 6; k++)
        P.stroke(
          [
            [0, 0, 1],
            [cos((k / 6) * TAU), sin((k / 6) * TAU), 1],
          ],
          { w: 0.07, a: 0.8, dry: 0.4, seed: k },
        );
      P.pop();
    }
    P.layer(0.6);
    cast.hills(P, 23, -12, 4, -1.2, 2.6, { ink: 0.35, part: ramp(0.2, 2.2, t), col: 'white', k: 0.5 });
    cast.hills(P, 26, 0, 14, -1.3, 2.9, { ink: 0.35, part: ramp(0.4, 2.4, t), col: 'white', k: 0.5 });
    P.layer(1);
    // the wall: stones, teeth, snow on top
    P.fill(
      cast.keep('wallbody', () => [...top, ...[...top].reverse().map((q) => [q[0], q[1] - 3.6])]),
      { ink: 0.35, ink2: 1.2, key: 0.4, part, col: 'pale', k: 0.5, body: 0.8 },
    );
    for (let k = 0; k < 52; k++) {
      const X = -14 + k * 0.6;
      if ((X + 15) / 32 > part) break;
      P.push(X, yAt(X), atan2(yAt(X + 0.2) - yAt(X - 0.2), 0.4));
      if (k % 2) {
        P.fill(TOOTH, { ink: 0.6, ink2: 0.85, key: 0.4, col: 'pale', k: 0.5 });
        P.fill(TOOTHSNOW, { col: 'white', key: 0.75, body: 0.1, soft: true });
      }
      for (let j = 1; j < 5; j++)
        P.stroke(
          [
            [(j % 2) * 0.3 - 0.25, -j * 0.34, 0.8],
            [(j % 2) * 0.3 + 0.24, -j * 0.34, 1],
          ],
          { w: 0.022, a: 0.4, dry: 0.7, seed: k + j },
        );
      P.pop();
    }
    for (const [X, s] of [
      [-5, 1.5],
      [7.4, 1.9],
    ])
      cast.house(P, X, yAt(X) - 0.1, s, { part: sm(1, 2.4, t) * ((X + 15) / 32 < part ? 1 : 0), col: 'white', k: 0.8, floors: 2, ink: 0.4 });
    // the walk on top, deep in snow, and the hill of snow below
    P.stroke(
      cast.keep('wallsnow', () => top.map((q, k) => [q[0], q[1] + 0.02, 0.8 + 0.4 * cast.rnd(k >> 2, 3)])),
      { w: 0.16, col: 'white', raw: true, dry: 0.12, even: 0.4, part },
    );
    P.fill(
      cast.keep('drift', () => [...P.curve(way('-16 -1.5, -11 -1.9, -6 -1.35, -1 -2, 4 -1.9, 9 -1, 17 -.9'), false, 6), [17, -8], [-16, -8]]),
      { col: 'white', k: 0.9, ink: 0.02, ink2: 0.6, key: 0.6, part, body: 0.5 },
    );
    // steps in the snow, and who made them
    for (let X = -7.6; X < kx - 0.2; X += 0.32) P.dot(X, yAt(X) + 0.03, 0.05, 0.022, [0.35, 0.36, 0.42], 0.9);
    const s =
      t > 1 ? sparkBearer(P, kx, yAt(kx) + 0.02, 1.35, t, { won: wonBy(3), walk: t * 8.5, step: 0.8, lean: 0.12, wind: 0.95, arm: 1.5 }) : [kx, 0];
    if (t > 1) P.lamps.push([s[0], s[1], 2.4, 'fire', 0.7]);
    snow(P, t, sm(0.8, 2, t));
    openInto(P, t, 7.0, s[0], s[1], { yaw: 0.6 });
  },
};

// ── 5: the sea of a theatre
const CREST = way('0 0, .3 .18, .62 .5, 1.02 .66, 1.3 .52, 1.32 .32, 1.16 .22, 1.05 .34, 1 .18, 1.12 .04'),
  SAIL = way('-.15 .1, -.55 .5, -.5 1.15, -.1 1.5, .1 1.5, .45 1.1, .4 .5, .1 .1');
function seaRow(P, y, s, shift, o) {
  const n = 12,
    p = cast.keep(['sea', y, s].join(), () => {
      const l = [];
      for (let k = -n; k < n; k++) for (const [a, b] of CREST) l.push([(k * 1.4 + a) * s, b * s]);
      const q = P.curve(l, false, 3);
      return { top: q, all: [...q, [n * 1.4 * s, -6], [-n * 1.4 * s, -6]] };
    });
  P.push(shift, o.y);
  P.fill(p.all, { ink: o.ink, ink2: o.ink + 0.5, key: o.key, col: o.col, k: o.k ?? 0, body: 0.7 });
  P.stroke(p.top, { w: 0.05 * s, col: 'white', a: 0.85, raw: true, dry: 0.35, even: 0.6, seed: y });
  P.pop();
}
// a heavy red curtain, drawn aside
function drape(P, side, x) {
  P.push(x * side, 0, 0, side, 1);
  P.fill(
    cast.keep('drape', () => P.curve(way('-1.5 5.6, -1.1 3, -.5 1, .5 -.6, .2 -1, .75 -2.6, .6 -5.6'), false, 6).concat(way('5 -5.6, 5 5.6'))),
    { col: 'red', ink: 0.25, ink2: 0.6, key: 0.9, body: 0.5 },
  );
  for (let k = 0; k < 6; k++)
    P.stroke(
      [
        [-0.9 + k * 0.75, 5.4, 1],
        [-0.1 + k * 0.6, 1.6, 0.8],
        [0.75 + k * 0.25, -0.7, 0.5],
      ],
      { w: 0.05, a: 0.55, dry: 0.5, seed: k + side },
    );
  P.stroke(way('.35 -.95 1, 1.2 -.7 1, 2.4 -.55 1'), { w: 0.17, col: 'gold', dry: 0.1 });
  P.pop();
}
tales['before-harbour'] = {
  title: 'A sea to order',
  mood: 'place',
  len: 8.4 + OPENING,
  say: [
    [0.7, 3.5, 'The Emperor had never seen the sea.', { at: [0.27, 0.16], dark: true }],
    [4.4, 8.0, 'So he had one made for him.', { at: [0.42, 0.16], dark: true }],
  ],
  cues: [[0.5, () => emit('taletheme', { who: 'emperor', len: 5 })]],
  draw(P, t) {
    const c = P.cam,
      out = sm(3.0, 5.4, t);
    c.x = lerp(1.2, 0, out);
    c.y = lerp(0.55, -0.15, out);
    c.z = lerp(1.75, 0.86, out);
    P.night(0.92);
    P.paper(0.1, 0.4);
    P.lamps.push([2.6, 3.0, 3.6, 'gold', 0.4], [-3.9, -2.9, 3.2, 'fire', 0.7 * out], [3.9, -2.9, 3.2, 'fire', 0.6 * out]);
    // a paper moon on a string
    P.layer(0.8);
    P.stroke(way('2.3 7 1, 2.3 3 1'), { w: 0.02, a: 0.8 * out, dry: 0.2 });
    P.push(2.3, 2.25 + 0.05 * sin(t));
    P.fill(
      cast.keep('moon', () => cast.E(0, 0, 0.75, 0.75, 26)),
      { col: 'gold', k: 0.55, ink: 0, ink2: 0.12, key: 0.8 },
    );
    P.glow(0, 0, 2.2, 'gold', 0.35);
    P.pop();
    P.layer(1);
    // what comes up behind the last row
    const w = sm(6.0, 8.4, t);
    if (w > 0) {
      P.push(-0.4, -2.6 + 2.9 * w, 0, 3.4);
      P.fill(
        cast.keep('wave', () => way('-1.6 -1, -1.1 .1, -.55 .72, .15 .98, .72 .82, .95 .45, .74 .52, .5 .42, .42 .12, .62 -.3, 1.1 -1')),
        { ink: 1.1, ink2: 1.5, key: 0.35, soft: true },
      );
      for (const s of [-0.02, 0.24]) {
        P.dot(s, 0.55, 0.055, 0.032 * sm(7.2, 7.7, t), [1.4, 0.7, 0.2]);
        P.glow(s, 0.55, 0.35, 'fire', 0.7 * sm(7.2, 7.7, t));
      }
      P.pop();
    }
    [
      [0.1, 0.8, 0.75, 0.3],
      [-0.5, 0.95, 0.9, 0.45],
      [-1.15, 1.15, 1.05, 0.6],
    ].forEach(([y, s, ink, key], j) => {
      seaRow(P, y, s, 0.55 * sin(t * 0.95 + j * 2.1) * (j % 2 ? -1 : 1), { y: y + 0.06 * sin(t * 1.4 + j * 2), ink, key });
      if (j === 1) {
        // a small ship on a stick
        P.push(2.3 * sin(t * 0.32 - 0.9), 0.18 + 0.07 * sin(t * 1.4), 0.09 * sin(t * 1.2), 0.62);
        P.fill(
          cast.keep('shipstick', () => stick(0, -2, 0, 0, 0.07)),
          { ink: 0.8, key: 0.5, body: 0 },
        );
        P.fill(HULL, { ink: 0.6, key: 0.85, col: 'clay', soft: true });
        P.fill(SAIL, { col: 'white', ink: 0.05, ink2: 0.25, key: 0.9, soft: true });
        P.pop();
      }
    });
    // the box of the theatre: boards, rollers, and who turns them
    P.fill(
      cast.keep('boards', () => way('-12 -1.35, 12 -1.35, 12 -8, -12 -8')),
      { col: 'clay', k: 0.6, ink: 0.75, ink2: 1.7, key: 0.75, body: 0.5 },
    );
    P.stroke(way('-12 -1.35 1, 12 -1.35 1'), { w: 0.1, col: 'gold', dry: 0.25, a: 0.9 });
    for (let j = 0; j < 3; j++) {
      const y = -1.95 - j * 0.62;
      P.fill(
        cast.keep('roll' + j, () => [
          [-3.3, y - 0.17],
          [-3.3, y + 0.17],
          [3.3, y + 0.17],
          [3.3, y - 0.17],
        ]),
        { col: 'pale', ink: 0.35, ink2: 0.8, key: 1, body: 0.4 },
      );
      for (let k = 0; k < 15; k++) {
        const X = -3.3 + ((k * 0.44 + t * 0.35 * (j % 2 ? -1 : 1) + 13.2) % 6.6);
        P.stroke(
          [
            [X - 0.09, y - 0.16, 1],
            [X + 0.09, y + 0.16, 1],
          ],
          { w: 0.03, a: 0.7, dry: 0.3, seed: k },
        );
      }
    }
    for (const s of [-1, 1]) {
      const a = t * 2.4 * s,
        X = s * 3.62,
        Y = -2.57,
        lift = 0.52 + 0.07 * sin(a);
      cast.clay(P, s * 4.55, -4.1, 1.9, { spear: false, ink: 0.5, eye: 0.7, lift, tilt: 0.05 * sin(a) });
      P.stroke(
        [
          [s * 3.3, Y, 1],
          [X, Y, 1],
          [X + 0.3 * cos(a), Y + 0.3 * sin(a), 1],
          [X + 0.3 * cos(a) + s * 0.3, Y + 0.3 * sin(a), 1],
        ],
        { w: 0.07, raw: true, dry: 0.1, even: 0.1 },
      );
    }
    drape(P, -1, 6.9 - 0.5 * out);
    drape(P, 1, 6.9 - 0.5 * out);
    // the only one who watches
    const q = sparkBearer(P, 0.2, -5.1, 1.9, t, { won: wonBy(4), turn: -1, look: 0.3, big: 0.8 });
    openInto(P, t, 8.4, q[0], max(q[1], -4.4), { yaw: -0.6 });
  },
};

// ── 6, the doubt: so many broken, and they had only run to the light
const FIVE = ['gold', 'vermilion', 'malachite', 'rose', 'indigo'],
  SHARDS = Array.from({ length: 95 }, (_, k) => {
    const d = cast.rnd(k, 62),
      s = 0.12 + 0.2 * cast.rnd(k, 63) + 0.16 * d;
    const x = (cast.rnd(k, 61) - 0.5) * 17,
      y = -1.55 - d * d * 2.7;
    return {
      x: abs(x) < 1.6 && y < -2.1 && y > -3.5 ? x + 2.6 * Math.sign(x) : x, // somebody sits in the middle
      y,
      p: cast.E(0, 0, s * 1.3, s * 0.8, 4 + (k % 3), k * 1.7),
      turn: cast.rnd(k, 64) * TAU,
      at: cast.rnd(k, 65),
      col: FIVE[k % 5],
    };
  }).sort((a, b) => b.y - a.y);
tales['before-palace'] = {
  title: 'What breaks',
  mood: 'doubt',
  len: 18.6 + OPENING,
  say: [
    [1.0, 4.2, 'I had broken so many soldiers.', { at: [0.5, 0.16], dark: true }],
    [5.0, 9.2, 'They had only run to my light.', { at: [0.5, 0.16], dark: true }],
    [12.4, 16.4, 'What breaks can shine.', { at: [0.5, 0.16], dark: true }],
  ],
  cues: [
    [6.9, () => snd.play('lampout', { v: 0.6 })],
    [10.6, () => snd.play('chime', { v: 0.5 })],
    [11.6, () => emit('taletheme', { who: 'master', len: 5 })],
    [15.4, () => snd.play('hat', { v: 0.7 })],
  ],
  draw(P, t) {
    const c = P.cam,
      ember = 1 - sm(6.2, 8.4, t),
      dawn = sm(10.4, 14.5, t),
      stand = sm(14.8, 15.9, t),
      gate = sm(16.6, 18.8, t),
      back = sm(9.6, 15.5, t);
    c.x = lerp(0.35, 0, back);
    c.y = lerp(-1.35, 0.35, back);
    c.z = lerp(2.0 - 0.15 * sm(0, 6, t), 1, back);
    P.night(1);
    P.paper(1.7, 1.2);
    // the last gate, far behind
    P.layer(0.8);
    if (gate > 0) P.glow(0, 1.4, 3 + 5 * gate, 'fire', 0.8 * gate);
    if (dawn > 0)
      for (const s of [-1, 1]) {
        P.push(s * 2.1 * gate, 0, 0, s, 1);
        P.fill(
          cast.keep('leaf', () => way('0 -1.6, 0 5.6, 3.1 5.6, 3.1 -1.6')),
          { col: 'indigo', k: 0.35, ink: 1.6, key: 0.5 * dawn, a: dawn, body: -1 },
        );
        for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) P.dot(0.5 + i * 0.7, -0.9 + j * 0.95, 0.075, 0.075, 'gold', 0.75 * dawn);
        P.pop();
      }
    P.layer(1);
    P.lamps.push([0.6, -1.5, 1.5, 'fire', 1.0 * ember + 0.1], [0, 1.6, 8, 'gold', 0.55 * dawn], [0, 1.4, 7, 'fire', 0.9 * gate]);
    P.fill(
      cast.keep('doubtfloor', () => way('-14 -1.6, 14 -1.6, 14 -7, -14 -7')),
      { ink: 1.0, ink2: 1.9, key: 0.1, body: 0.2 },
    );
    let drawn = false;
    SHARDS.forEach((q, k) => {
      if (!drawn && q.y < -2.4) {
        this.kid(P, t, stand, ember);
        drawn = true;
      }
      const at = 10.4 + q.at * 3.4 + abs(q.x) * 0.12,
        s = sm(0, 0.9, t - at), // begins to shine
        r = max(0, t - at - 1), // and rises
        y = q.y + 0.55 * r * r * (0.5 + 0.5 * q.at);
      if (r <= 0) {
        P.push(q.x, q.y, q.turn);
        P.fill(q.p, {
          ink: 0.75 * (1 - s),
          ink2: 1.1 * (1 - s),
          key: 0.5 + (k % 3) * 0.12,
          col: s > 0 ? q.col : 'pale',
          k: 0.4 + 0.6 * s,
          body: 0.5,
        });
        P.pop();
        P.glow(q.x, q.y, 0.7, q.col, 0.6 * s);
      } else {
        const X = q.x + 0.12 * sin(r * 2 + k),
          f = 0.75 + 0.25 * sin(t * 4 + k * 2);
        P.spark(X, y - 0.12 - (y - q.y) * 0.1, X, y, 0.045, q.col, 1);
        P.dot(X, y, 0.045, 0.045, 'white', f);
        P.glow(X, y, 0.55, q.col, 0.55 * f);
      }
    });
    openInto(P, t, 18.6, 0, 1.2, { yaw: 0, D: 11 });
  },
  kid(P, t, stand, ember) {
    const wears = t > 15.5,
      h = cast.kid(P, 0, -2.45, 1.75, {
        won: wonBy(5),
        sit: stand < 0.5 ? 1 : 0,
        hatOn: wears ? 1 : 0,
        look: lerp(-0.42, 0.35, sm(10.8, 12.6, t)) - 0.2 * stand,
        arm: lerp(1.05, wears ? 0.3 + 2.4 * (1 - sm(15.6, 16.2, t)) : 1.05, stand),
        arm2: lerp(0.95, 0.2, stand),
        eye: t > 8 && t < 10.6 ? 2 : 1,
        wind: 0.05,
        t: t * 0.5,
      });
    // a head of clay in the hands. The fire behind its eyes goes out
    if (stand < 0.5) {
      P.push(h[1][0] + 0.1, h[1][1] + 0.1, -0.25, 1.75);
      P.push(0, -0.79);
      cast.face(P, { eye: ember * (0.85 + 0.15 * sin(t * 6)), key: 0.45, ink: 0.15 });
      P.pop();
      P.pop();
    }
    // the hat lies there until it is needed
    if (wears) return;
    const up = sm(14.9, 15.5, t);
    P.push(lerp(1.75, 0.05, up), lerp(-2.35, -0.75, up), lerp(0.12, 0, up), 1.75);
    cast.hat(P, 0, 0.06, 1, 0);
    P.pop();
  },
};
