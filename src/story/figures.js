// ───────── who and what the tale is painted with: cut figures with joints, houses, hills, trees, fire. All stand on y = 0, look to the right (turn: -1 to the left).
// cast.kid(P, x, y, height, { walk, look, arm, arm2, hatOn, lean, won: wonBy(2), … })   arm: 0 hangs, 1.57 points forward, 3 up.   look > 0: the head goes back, he looks up.
// points in few words: 'x y, x y wide, …'
const way = (s) => s.split(',').map((q) => q.trim().split(' ').map(Number));
// what he wears after n won places, and k (0 to 1) of the next one
const wonBy = (n, k = 0) => Array.from({ length: 6 }, (_, i) => (i < n ? 1 : i === n ? k : 0));
const cast = (() => {
  const E = (cx, cy, rx, ry, n = 16, from = 0) =>
    Array.from({ length: n }, (_, k) => [cx + cos(from + (k / n) * TAU) * rx, cy + sin(from + (k / n) * TAU) * ry]);
  // a random number that is always the same for the same place
  const rnd = (k, s = 1) => {
    const v = sin(k * 127.1 + s * 311.7) * 43758.5453;
    return v - floor(v);
  };
  const kept = new Map(),
    keep = (id, f) => {
      if (!kept.has(id)) kept.set(id, f());
      return kept.get(id);
    };

  // `dark`: everything is painted as one shadow of this much ink
  let dark = 0;
  const F = (P, p, o) => P.fill(p, dark ? { ink: dark, key: 0, soft: o.soft, a: 1, body: -1 } : o),
    S = (P, p, o) => (dark && !o.shadow ? 0 : P.stroke(p, dark ? { ...o, col: 'ink', k: 0 } : o));
  const shadow = (k, f) => {
    dark = k;
    f();
    dark = 0;
  };

  // ── the straw hat. The brim is at 0, 0
  const HAT = [
      [-0.38, -0.01],
      [-0.2, 0.09],
      [-0.04, 0.235],
      [0, 0.25],
      [0.04, 0.235],
      [0.2, 0.09],
      [0.38, -0.01],
      [0.2, -0.05],
      [0, -0.065],
      [-0.2, -0.05],
    ],
    BRIM = [
      [-0.38, -0.012],
      [-0.2, -0.052],
      [0, -0.066],
      [0.2, -0.052],
      [0.38, -0.012],
    ],
    RAYS = [-0.3, -0.19, -0.08, 0.05, 0.17, 0.29].map((x) => [
      [x * 0.1, 0.23, 0.6],
      [x * 0.55, 0.1 + 0.02 * (1 - abs(x)), 1],
      [x, -0.045 + abs(x) * 0.08, 0.5],
    ]);
  function hat(P, x, y, s = 1, turn = 0, o = {}) {
    P.push(x, y, turn, s);
    F(P, HAT, { col: 'straw', ink: 0.02, ink2: 0.3, key: 0.9, k: o.k ?? 1 });
    for (const r of RAYS) S(P, r, { w: 0.014, col: [0.5, 0.36, 0.16], a: 0.7, dry: 0.7 });
    S(P, BRIM, { w: 0.035, col: 'red', k: o.red ?? 1, dry: 0.1 });
    P.pop();
  }

  // ── the apprentice
  const ROBE = (q) => [
      [-0.05, 0.66],
      [-0.12, 0.6],
      [-0.14, 0.42],
      [-0.22 - q * 0.04, 0.14],
      [-0.2 - q * 0.05, 0.09],
      [0, 0.075],
      [0.2 - q * 0.03, 0.09],
      [0.22 - q * 0.03, 0.14],
      [0.13, 0.42],
      [0.11, 0.6],
      [0.05, 0.66],
    ],
    LEG = [
      [-0.045, 0.24],
      [0.045, 0.24],
      [0.05, 0.03],
      [0.09, 0.0],
      [-0.04, 0.0],
    ],
    SLEEVE = [
      [-0.045, 0.02],
      [0.045, 0.02],
      [0.075, -0.25],
      [0.06, -0.29],
      [-0.055, -0.28],
      [-0.065, -0.24],
    ],
    sways = (f) => Array.from({ length: 17 }, (_, k) => f((k - 8) / 8)),
    robes = sways(ROBE),
    robeAt = (l, q) => l[clamp(Math.round(q * 8 + 8), 0, 16)],
    HAND = E(0, 0, 0.034, 0.036, 9),
    HEAD = E(0, 0.1, 0.115, 0.125, 14),
    EYE = [
      [0.062, 0.1, 1],
      [0.064, 0.085, 1.1],
      [0.063, 0.068, 0.8],
    ],
    SHUT = [
      [0.04, 0.082, 0.6],
      [0.062, 0.073, 1],
      [0.086, 0.082, 0.5],
    ],
    SASH = [
      [-0.135, 0.41],
      [0, 0.385],
      [0.13, 0.41],
    ],
    HAIR = [
      [-0.12, 0.09],
      [-0.1, 0.2],
      [0, 0.24],
      [0.09, 0.2],
      [0.105, 0.14],
      [0.02, 0.175],
      [-0.06, 0.12],
      [-0.08, 0.03],
    ];
  // What he has won he wears (as in the night: look/journey.js). won = how much of each: pit, river, town, wall, harbour, palace; NEW is the plain red coat
  const NEW = [0, 0, 0, 0, 0, 0],
    NIGHTBLUE = [0.07, 0.085, 0.22];
  function blossom(P, x, y, r, k) {
    for (let i = 0; i < 5; i++)
      F(P, E(x + sin(i * 1.257) * r, y + cos(i * 1.257) * r, r * 0.72, r * 0.72, 8), { col: 'rose', key: 0.9, a: k, body: 0 });
    F(P, E(x, y, r * 0.5, r * 0.5, 7), { col: 'white', key: 1, a: k, body: 0 });
  }
  // on the coat, whose hem swings by q: waves at the hem, the lining where it stands open, a seam of gold
  function trims(P, q, w) {
    const [gold, green, , , sea, night] = w,
      l = -0.205 - q * 0.05,
      r = 0.205 - q * 0.03,
      hem = (u, y) => [lerp(l, r, u) * (1 - (y - 0.08) * 0.55), y + 0.028 * (2 * u - 1) ** 2];
    if (sea) {
      const crest = Array.from({ length: 19 }, (_, k) => hem(k / 18, 0.15 + 0.014 * abs(sin(k * 1.05))));
      F(P, [...crest, hem(1, 0.088), hem(0.5, 0.082), hem(0, 0.088)], { col: 'indigo', ink: 0, key: 0.5, a: sea, body: 0.3 });
      S(P, crest.map((p) => [...p, 1]), { w: 0.014, col: 'white', part: sea, dry: 0.1 }); // prettier-ignore
    }
    if (green || night) {
      const open = [[0.052, 0.375], [0.02, 0.083], hem(0.86, 0.086)]; // prettier-ignore
      if (green) F(P, open, { col: 'malachite', ink: 0.05, ink2: 0.25, key: 0.6, a: green, body: 0.3 });
      if (night) {
        F(P, open, { col: NIGHTBLUE, key: 0.6, a: night, body: 0 });
        for (const [x, y] of [[0.05, 0.25], [0.07, 0.15], [0.105, 0.11], [0.045, 0.13], [0.066, 0.2]]) F(P, E(x, y, 0.006, 0.006, 5), { col: 'white', key: 1, a: night, body: 0 }); // prettier-ignore
      }
    }
    if (gold) {
      const line = (p, w1) => S(P, p, { w: w1, col: 'gold', part: gold, dry: 0.15 });
      line([[...hem(0, 0.09), 1], [...hem(0.5, 0.086), 1], [...hem(1, 0.09), 1]], 0.02); // prettier-ignore
      line([[0.055, 0.63, 0.7], [0.052, 0.375, 1], [0.02, 0.09, 1]], 0.014); // prettier-ignore
      if (green || night) line([[0.052, 0.375, 1], [...hem(0.86, 0.09), 1]], 0.014); // prettier-ignore
    }
  }
  // an arm with its wide sleeve; says where the hand is
  function sleeve(P, x, y, a, col, o = {}) {
    P.push(x, y, a, o.s || 1);
    P.push(0, -0.29);
    F(P, HAND, { col: 'skin', key: 0.7 });
    P.pop();
    F(P, SLEEVE, { col, ink: o.ink ?? 0.05, ink2: (o.ink ?? 0.05) + 0.15, soft: true, key: o.key ?? 0.62 });
    const [gold, green, , plum] = o.won || NEW;
    if (green) S(P, [[-0.058, -0.258, 1], [0.01, -0.266, 1], [0.068, -0.264, 1]], { w: 0.036, col: 'malachite', part: green, dry: 0.1 }); // prettier-ignore
    if (gold) S(P, [[-0.06, -0.232, 1], [0.01, -0.24, 1], [0.071, -0.236, 1]], { w: 0.013, col: 'gold', part: gold, dry: 0.1 }); // prettier-ignore
    if (plum && o.near) blossom(P, 0.004, -0.13, 0.026, plum);
    const h = P.at(0, -0.31);
    P.pop();
    return h;
  }
  // the red scarf that flies behind
  function scarf(P, x, y, t, l = 1, wind = 0.3, col = 'red', won = NEW) {
    const p = [];
    for (let k = 0; k <= 6; k++) {
      const u = k / 6;
      p.push([x - u * 0.5 * l * (0.6 + wind), y - u * 0.34 * l * (1 - wind) + sin(t * 3.2 - u * 5) * 0.05 * u * l, 0.7 + 0.5 * sin(u * PI)]);
    }
    const [gold, , lamps, , sea, night] = won,
      on1 = (u) => [lerp(p[u | 0][0], p[min(6, (u | 0) + 1)][0], u % 1), lerp(p[u | 0][1], p[min(6, (u | 0) + 1)][1], u % 1)];
    if (gold) S(P, p, { w: 0.1, col: 'gold', dry: 0.12, seed: 5, part: gold });
    S(P, p, { w: 0.075, col, dry: 0.12, seed: 5 });
    if (lamps)
      for (const u of night ? [1, 2.1, 3.2] : [1, 2.2, 3.4, 4.6])
        F(P, E(...on1(u), 0.026, 0.031, 9), { col: 'fire', ink: 0, key: 0.9, a: lamps, body: 0 });
    if (night) {
      S(P, p.slice(4), { w: 0.078, col: NIGHTBLUE, dry: 0.1, seed: 5, part: night });
      for (const u of [4.3, 4.8, 5.2, 5.7]) F(P, E(...on1(u), 0.007, 0.007, 5), { col: 'white', key: 1, a: night, body: 0 });
    } else if (sea) S(P, p.slice(5), { w: 0.08, col: 'indigo', dry: 0.1, seed: 5, part: sea });
  }
  function kid(P, x, y, h, o = {}) {
    const {
        turn = 1,
        walk = 0,
        step = 0,
        look = 0,
        lean = 0,
        arm = 0.2,
        arm2 = -0.15,
        hatOn = 1,
        hatTilt = 0,
        t = 0,
        wind = 0.3,
        eye = 1,
        col = 'red',
      } = o,
      { sit = 0, scarfOn = 1, won = NEW } = o,
      swing = clamp(sin(walk) * step * 0.8 + (o.sway || 0), -1, 1),
      b = abs(sin(walk)) * 0.02 * step;
    P.push(x, y, 0, h * turn, h);
    P.push(0, b - sit * 0.16, -lean);
    if (scarfOn) scarf(P, -0.04, 0.63, t, 1, wind, col, won);
    const hand = [sleeve(P, 0.05, 0.6, arm2, col, { ink: 0.35, key: 0.56, won })];
    for (const [q, e] of [
      [0.06, 0],
      [-0.06, PI],
    ]) {
      P.push(q, 0.24, sin(walk + e) * 0.55 * step + (sit ? 1.35 : 0));
      P.push(0, -0.24);
      F(P, LEG, { ink: 1.3, key: 0.4, body: 0.2 });
      P.pop();
      P.pop();
    }
    F(P, robeAt(robes, swing), {
      col,
      ink: 0,
      ink2: 0.28,
      soft: true,
      key: 0.66,
      rim: 0.05,
      rimA: 0.22,
    });
    if (won !== NEW) trims(P, swing, won);
    S(P, SASH, { w: 0.032, dry: 0.3, col: [0.35, 0.05, 0.03] });
    // the head, and the hat on it
    P.push(0.005, 0.645, look);
    F(P, HEAD, { col: 'skin', ink: 0, ink2: 0.12, key: 0.8, soft: true });
    if (eye && !dark) P.fill(way1(eye === 2 ? SHUT : EYE, eye === 2 ? 0.018 : 0.034, eye !== 2), INKED);
    if (hatOn) {
      hat(P, -0.005, 0.175 - (hatOn - 1) * 0.12, hatOn, hatTilt + 0.03);
      if (won[3]) blossom(P, 0.13, 0.215, 0.034, won[3]);
    } else F(P, HAIR, { col: [0.2, 0.15, 0.14], ink: 0.55, soft: true, key: 0.8, body: 0.3 });
    P.pop();
    hand.push(sleeve(P, 0, 0.59, arm, col, { ink: 0.03, key: 0.72, won, near: true }));
    P.pop();
    P.pop();
    return hand; // where the hands are: the far one, the near one
  }

  // ── the master: tall, thin, a white beard, sleeves full of powder
  const oldRobes = sways((q) => [
      [-0.045, 0.765],
      [-0.1, 0.72],
      [-0.115, 0.5],
      [-0.15 - q * 0.02, 0.2],
      [-0.185 - q * 0.04, 0.03],
      [0, 0.012],
      [0.17 - q * 0.03, 0.03],
      [0.14 - q * 0.02, 0.2],
      [0.095, 0.5],
      [0.09, 0.71],
      [0.045, 0.765],
    ]),
    OLD_HEAD = E(0, 0.075, 0.07, 0.082, 14),
    BEARD = [
      [-0.03, 0.06],
      [0.066, 0.075],
      [0.082, 0.03],
      [0.09, -0.07],
      [0.062, -0.2],
      [0.03, -0.09],
      [-0.012, 0],
    ],
    OLD_EYE = [
      [0.026, 0.093, 0.6],
      [0.043, 0.087, 1],
      [0.06, 0.09, 0.5],
    ],
    BROW = [
      [0.012, 0.116, 0.7],
      [0.05, 0.122, 1.2],
      [0.085, 0.098, 0.4],
    ],
    BUN = E(-0.045, 0.168, 0.028, 0.03, 9),
    BACKHAIR = [
      [-0.07, 0.06],
      [-0.072, 0.13],
      [-0.03, 0.168],
      [0.005, 0.155],
      [-0.035, 0.11],
      [-0.045, 0.03],
    ],
    OLD_MARK = Array.from({ length: 13 }, (_, k) => [0.03 + 0.042 * cos((k / 12) * TAU), 0.6 + 0.042 * sin((k / 12) * TAU), 1]),
    OLD_SASH = [
      [-0.112, 0.475],
      [0, 0.455],
      [0.094, 0.475],
    ],
    FOLD = [
      [0.01, 0.44, 0.7],
      [0.02, 0.26, 1],
      [0.05, 0.05, 0.4],
    ];
  function old(P, x, y, h, o = {}) {
    const { turn = 1, walk = 0, step = 0, look = 0, lean = 0.05, arm = 0.25, arm2 = 0.1, hatOn = 1, hatTilt = 0, col = 'indigo', beard = 0 } = o;
    P.push(x, y, 0, h * turn, h);
    P.push(0, abs(sin(walk)) * 0.012 * step, -lean);
    const hand = [sleeve(P, 0.035, 0.7, arm2, col, { ink: 0.55, key: 0.55, s: 0.92 })];
    for (const e of [0, PI]) {
      P.push(e ? -0.05 : 0.05, 0.1, sin(walk + e) * 0.5 * step);
      P.push(0, -0.1, 0, 0.75);
      F(P, LEG, { ink: 1.3, key: 0.4, body: 0.2 });
      P.pop();
      P.pop();
    }
    F(P, robeAt(oldRobes, sin(walk) * step), { col, ink: 0.08, ink2: 0.42, soft: true, key: 0.6, rim: 0.045, rimA: 0.3 });
    S(P, OLD_SASH, { w: 0.03, col: 'gold', dry: 0.3 });
    S(P, OLD_MARK, { w: 0.017, col: 'gold', dry: 0.1 }); // his mark, the ring: in the clay of the soldiers it is found again
    S(P, FOLD, { w: 0.012, dry: 0.7, a: 0.6 });
    P.push(0.012, 0.75, look);
    F(P, BACKHAIR, { col: 'white', ink: 0.12, soft: true, key: 0.7 });
    F(P, OLD_HEAD, { col: 'skin', ink: 0.02, ink2: 0.14, key: 0.8, soft: true });
    P.push(0.03, 0.05, beard);
    P.push(-0.03, -0.05);
    F(P, BEARD, { col: 'white', ink: 0, ink2: 0.12, soft: true, key: 0.95 });
    P.pop();
    P.pop();
    if (!dark) P.fill(way1(OLD_EYE, 0.015), INKED);
    S(P, BROW, { w: 0.02, col: 'white', dry: 0.1 });
    if (hatOn) hat(P, 0, 0.135, 0.6 * hatOn, hatTilt + 0.02);
    else F(P, BUN, { col: 'white', ink: 0.15, key: 0.7 });
    P.pop();
    hand.push(sleeve(P, -0.012, 0.69, arm, col, { ink: 0.12, key: 0.7, s: 0.98 }));
    P.pop();
    P.pop();
    return hand;
  }

  // ── the Emperor: a small boy in a robe that is too long, under a crown that is too large
  const BOY_ROBE = [
      [-0.06, 0.6],
      [-0.15, 0.55],
      [-0.17, 0.36],
      [-0.27, 0.04],
      [-0.34, 0],
      [0.25, 0],
      [0.24, 0.05],
      [0.15, 0.36],
      [0.13, 0.55],
      [0.06, 0.6],
    ],
    BOY_HEAD = E(0, 0.15, 0.155, 0.158, 16),
    BOARD = [
      [-0.32, 0.3],
      [-0.3, 0.345],
      [0.3, 0.345],
      [0.33, 0.3],
    ],
    BAND = [
      [-0.155, 0.2],
      [-0.15, 0.31],
      [0.15, 0.31],
      [0.155, 0.2],
      [0, 0.175],
    ],
    BOARD_LINE = [
      [-0.31, 0.318],
      [0, 0.32],
      [0.32, 0.318],
    ],
    BOY_SASH = [
      [-0.165, 0.34],
      [0, 0.32],
      [0.145, 0.34],
    ],
    BOY_EYE = [
      [0.085, 0.165, 1],
      [0.088, 0.14, 1.1],
      [0.086, 0.115, 0.8],
    ],
    BOY_SHUT = [
      [0.055, 0.135, 0.6],
      [0.085, 0.124, 1],
      [0.115, 0.135, 0.5],
    ],
    BOY_HAIR = [
      [-0.16, 0.12],
      [-0.14, 0.27],
      [0, 0.335],
      [0.12, 0.28],
      [0.15, 0.2],
      [0.03, 0.245],
      [-0.08, 0.17],
      [-0.11, 0.04],
    ],
    PEARLS = keep('pearls', () => {
      const o = [];
      for (let k = 0; k < 6; k++) for (let j = 0; j < 5; j++) o.push([k < 3 ? 0.19 + k * 0.055 : -0.3 + (k - 3) * 0.055, 0.27 - j * 0.04, j]);
      return o;
    });
  function crown(P, o = {}) {
    F(P, BAND, { ink: 1.1, key: 0.95, body: 0.2 });
    F(P, BOARD, { ink: 1.35, key: 1.05, body: 0.2 });
    S(P, BOARD_LINE, { w: 0.026, col: 'gold', dry: 0.1 });
    // strings of pearls before the eyes and at the back
    for (const [x, y, j] of PEARLS) {
      const X = x + (o.sway || 0) * 0.03 * j;
      if (dark) {
        for (let q = 0; q < 3; q++) P.dot(X, y - q * 0.0133, 0.008, 0.0085);
        P.dot(X, y, 0.013, 0.013);
      } else P.dot(X, y, 0.0125, 0.0125, j % 2 ? 'gold' : 'white', 1);
    }
  }
  function boy(P, x, y, h, o = {}) {
    const { turn = 1, look = 0, lean = 0, arm = 0.3, arm2 = 0.15, crownOn = 1, tilt = 0.12, eye = 1, col = 'gold', walk = 0, step = 0 } = o;
    P.push(x, y, 0, h * turn, h);
    P.push(0, abs(sin(walk)) * 0.02 * step, -lean + sin(walk) * 0.04 * step);
    const hand = arm === null ? [] : [sleeve(P, 0.05, 0.53, arm2, col, { ink: 0.45, key: 0.55 })];
    F(P, BOY_ROBE, { col, ink: 0.06, ink2: 0.4, soft: true, key: 0.62, rim: 0.05, rimA: 0.25 });
    S(P, BOY_SASH, { w: 0.045, dry: 0.2 });
    P.push(0, 0.56, look);
    F(P, BOY_HEAD, { col: 'skin', ink: 0, ink2: 0.12, key: 0.82, soft: true });
    if (!crownOn) F(P, BOY_HAIR, { col: [0.2, 0.15, 0.14], ink: 0.55, soft: true, key: 0.82, body: 0.3 });
    if (eye && !dark) P.fill(way1(eye === 2 ? BOY_SHUT : BOY_EYE, eye === 2 ? 0.022 : 0.045, eye !== 2), INKED);
    if (o.hatOn) hat(P, -0.01, 0.22, 1.05 * o.hatOn, 0.05 + (o.hatTilt || 0));
    else if (crownOn) {
      P.push(0, 0.02, -tilt);
      crown(P, o);
      P.pop();
    }
    P.pop();
    if (arm !== null) hand.push(sleeve(P, 0, 0.52, arm, col, { ink: 0.1, key: 0.72 }));
    P.pop();
    P.pop();
    return hand;
  }
  // the boy asleep on his side, curled up, his face to us, his cheek on his hand, bare feet; the straw hat is his roof. x, y: under his shoulder; h: as tall as he would stand
  const NAP_ROBE = [0.9, 0.47, 0.13],
    NAP = {
      back: way('-.02 .02, -.06 .18, .02 .33, .16 .385, .34 .345, .5 .36, .66 .41, .8 .35, .87 .2, .86 .05, .7 0, .3 -.01'),
      leg: way('.74 .33, .56 .3, .36 .2, .27 .1, .33 .02, .55 .005, .9 .01, .93 .075, .87 .12, .6 .13, .72 .18, .82 .25'),
      hem: way('.9 .012 .8, .932 .07 1, .885 .122 .8'),
      sash: way('.355 .345 .7, .395 .27 1, .39 .19 .8'),
      fold: way('.62 .285 .6, .5 .235 1, .4 .165 .5'),
      arm: way('.08 .3, .17 .2, .1 .06, -.02 .03, -.06 .1, .0 .17'),
      hair: way('-.17 .02, -.18 .16, -.1 .3, .04 .33, .1 .27, .0 .25, -.085 .17, -.1 .05'),
      eyes: [
        way('0 .21 .5, .022 .196 .9, .029 .177 1, .022 .158 .9, 0 .144 .5'),
        way('-.006 .108 .5, .016 .094 .9, .023 .075 1, .016 .056 .9, -.006 .042 .5'),
      ],
    };
  function napping(P, x, y, h, o = {}) {
    const { breath = 0 } = o;
    P.push(x, y, 0, h, h);
    // feet first, they lie behind the hem
    for (const [a, b] of [[0.985, 0.085], [0.99, 0.03]]) F(P, E(a, b, 0.062, 0.03, 10), { col: 'skin', ink: 0.02, key: 0.72, soft: true }); // prettier-ignore
    P.push(0, 0, 0, 1, 1 + 0.03 * breath);
    F(P, NAP.back, { col: NAP_ROBE, ink: 0.04, ink2: 0.34, soft: true, key: 0.6, rim: 0.05, rimA: 0.25 });
    S(P, NAP.sash, { w: 0.05, dry: 0.2 });
    P.pop();
    F(P, NAP.leg, { col: NAP_ROBE, ink: 0.0, ink2: 0.22, soft: true, key: 0.68 });
    S(P, NAP.fold, { w: 0.014, a: 0.5, dry: 0.4 });
    S(P, NAP.hem, { w: 0.03, col: 'malachite', dry: 0.1 });
    // the head, a little towards us
    P.push(-0.13, 0.03, 0.12);
    F(P, E(0, 0.15, 0.135, 0.15, 16), { col: 'skin', ink: 0, ink2: 0.1, key: 0.85, soft: true });
    F(P, NAP.hair, { col: [0.2, 0.15, 0.14], ink: 0.55, soft: true, key: 0.86, body: 0.3 });
    if (!dark) for (const e of NAP.eyes) P.fill(way1(e, 0.022, true), INKED);
    P.pop();
    F(P, NAP.arm, { col: NAP_ROBE, ink: 0.02, ink2: 0.2, soft: true, key: 0.78 });
    F(P, E(-0.075, 0.055, 0.042, 0.036, 10), { col: 'skin', key: 0.9, soft: true });
    hat(P, -0.27, 0.27 + 0.012 * breath, 0.92, 0.72);
    P.pop();
  }
  // the little oil lamp in his hand, or on the ground
  const LAMP = [
      [-0.13, 0.06],
      [0.16, 0.07],
      [0.1, 0],
      [0.03, -0.03],
      [0.05, -0.08],
      [-0.05, -0.08],
      [-0.03, -0.03],
      [-0.08, 0],
    ],
    FLAME = [
      [-0.035, 0.02],
      [-0.045, 0.07],
      [0, 0.2],
      [0.045, 0.07],
      [0.035, 0.02],
    ],
    FLAME2 = [
      [-0.016, 0.03],
      [-0.02, 0.06],
      [0, 0.12],
      [0.02, 0.06],
      [0.016, 0.03],
    ];
  function flame(P, x, y, s, t, k = 1) {
    if (k <= 0.02) return;
    const f = 1 + 0.06 * sin(t * 7.3) + 0.04 * sin(t * 11.9);
    P.glow(x, y + 0.1 * s, 0.95 * s * f * sqrt(k), 'fire', 0.5 * k);
    P.push(x, y, 0.05 * sin(t * 5.1), s, s * f * (0.4 + 0.6 * k));
    P.fill(FLAME, { col: [1.25, 0.62, 0.16], soft: true, key: 0, body: 0 });
    P.fill(FLAME2, { col: [1.5, 1.2, 0.6], soft: true, key: 0, body: 0 });
    P.pop();
  }
  function lamp(P, x, y, s, t = 0, k = 1) {
    P.push(x, y, 0, s);
    F(P, LAMP, { ink: 0.9, key: 0.9, soft: true, col: 'clay' });
    if (!dark) flame(P, 0, 0.05, 1, t, k);
    P.pop();
  }

  // ── a clay soldier, as he stands on the real field
  const CLAY = {
      leg: way('-.1 .2, -.02 .2, -.02 0, -.11 0'),
      robe: way('-.13 .44, -.2 .16, 0 .145, .2 .16, .13 .44'),
      body: way('-.12 .4, -.165 .55, -.13 .68, 0 .71, .13 .68, .165 .55, .12 .4'),
      arm: way('-.04 .03, .04 .03, .055 -.2, .03 -.27, -.03 -.27, -.055 -.2'),
      head: E(0, 0.8, 0.105, 0.112, 14),
      knot: E(0, 0.935, 0.034, 0.042, 8),
      brow: way('.018 .822 .7, .05 .838 1.1, .08 .852 .6'),
      eye: way('.022 .797 .8, .045 .803 1.1, .07 .8 .7'),
      beard: way('-.055 .735 .5, -.02 .757 1, 0 .752 .8, .02 .757 1, .055 .735 .5'),
      spear: way('.24 .02 1, .24 1.05 .9'),
      tip: way('.215 1.04, .24 1.22, .265 1.04, .24 1'),
    },
    PLATE = way('-.021 -.027, -.021 .027, .021 .027, .021 -.027'),
    PLATES = [0, 1, 2].flatMap((r) => [-2, -1, 0, 1, 2].map((k) => [k * (0.053 + 0.002 * r), 0.455 + r * 0.073])),
    EMBER = [1.35, 0.62, 0.16];
  // his head alone, the middle of the face at 0, 0.8
  function face(P, o = {}) {
    const { eye = 0, a = 1, part = 1, key = 0.4, ink = 0 } = o,
      q = { a, part, dir: 'up', body: 0.75 };
    F(P, CLAY.knot, { ...q, ink: 0.55 + ink, key });
    F(P, CLAY.head, { ...q, ink, ink2: ink + 0.22, key: key + 0.2, col: 'pale', k: 0.35 });
    if (dark || part < 1) return;
    const lit = eye > 0.02 ? EMBER.map((v, i) => lerp(0.1, v, eye) * (i ? 1 : 1)) : 'ink';
    for (const s of [-1, 1]) {
      P.push(0, 0, 0, s, 1);
      P.fill(way1(CLAY.brow, 0.02), { ink: 1.7, key: 0, a, body: 0 });
      P.fill(way1(CLAY.eye, 0.02), lit === 'ink' ? { ink: 1.7, key: 0, a, body: 0 } : { col: lit, key: 0, a, body: 0, pure: true });
      P.pop();
    }
    P.fill(way1(CLAY.beard, 0.02), { ink: 1.7, key: 0, a, body: 0 });
    if (eye > 0.05) P.glow(0, 0.8, 0.32, 'fire', 0.4 * eye * a);
  }
  // a line of some width as a shape: its ink stays ink at night, when strokes turn to gold
  const INKED = { ink: 1.9, key: 0, body: 0 };
  const way1 = (l, w, upright) => {
    const [x, y] = upright ? [w / 2, 0] : [0, w / 2];
    let q = thick.get(l);
    if (!q)
      thick.set(l, (q = [...l.map((p) => [p[0] + x * p[2], p[1] + y * p[2]]), ...[...l].reverse().map((p) => [p[0] - x * p[2], p[1] - y * p[2]])]));
    return q;
  };
  const thick = new Map();
  function clay(P, x, y, h, o = {}) {
    const { ink = 0.4, eye = 0, turn = 0, spear = true, a = 1, part = 1, key = 0.4, sx = 1, lift = 0, tilt = 0 } = o,
      q = { a, part, dir: 'up', body: 0.75 };
    P.push(x, y, turn, h * sx, h);
    if (spear) {
      S(P, CLAY.spear, { w: 0.022, dry: 0.1, a, part, shadow: true });
      F(P, CLAY.tip, { ...q, col: 'pale', ink: 0.1, key: key + 0.1 });
    }
    for (const s of [1, -1]) {
      P.push(0, 0, 0, s, 1);
      F(P, CLAY.leg, { ...q, ink: 1.3, key });
      P.pop();
    }
    F(P, CLAY.robe, { ...q, ink: ink * 0.9, ink2: ink * 1.4, key });
    for (const s of [-1, 1]) {
      P.push(s * 0.17, 0.62, s * (0.1 + (s > 0 ? lift : (o.lift2 ?? lift)) * 2.6));
      F(P, CLAY.arm, { ...q, ink: ink * 1.1, key: key + 0.06, soft: true });
      P.pop();
    }
    F(P, CLAY.body, { ...q, ink: ink + 0.45, ink2: ink + 0.75, key: key + 0.12, soft: true });
    if (part >= 1)
      for (const [X, Y] of PLATES) {
        P.push(X, Y);
        F(P, PLATE, { col: 'pale', k: 0.5, ink: ink * 0.7, key: key + 0.12, a, body: 0.4 });
        P.pop();
      }
    P.push(0, 0.7, tilt);
    P.push(0, -0.7);
    face(P, { eye, a, part, key, ink: ink * 0.2 });
    P.pop();
    P.pop();
    P.pop();
  }
  const PIP = E(0, 0, 0.014, 0.014, 7);
  // far away a soldier is three strokes
  const FAR1 = [
      [-0.16, 0],
      [-0.12, 0.45],
      [-0.15, 0.62],
      [0, 0.7],
      [0.15, 0.62],
      [0.12, 0.45],
      [0.16, 0],
    ],
    FAR2 = E(0, 0.775, 0.09, 0.1, 8);
  function speck(P, x, y, h, ink = 0.6, eye = 0, a = 1) {
    P.push(x, y, 0, h);
    F(P, FAR1, { ink, a, key: 0.3, body: 0.6 });
    F(P, FAR2, { ink: 0.02, a, key: 0.5, body: 0.6 });
    if (eye > 0) P.dot(0, 0.775, 0.05, 0.022, EMBER, a * eye);
    P.pop();
  }

  // ── hills whose feet are lost in mist
  function hills(P, seed, x0, x1, foot, high, o = {}) {
    const n = o.n || 26,
      p = keep(['h', seed, x0, x1, foot, high, n].join(), () => {
        const top = [];
        for (let k = 0; k <= n; k++) {
          const t = k / n,
            e = Math.pow(max(0, sin(PI * t)), o.sharp || 0.8);
          let v = 0;
          for (let j = 1; j < 5; j++) v += sin(t * (3.1 * j + seed) * (o.rough || 2.2) + seed * j * 7.7) / j;
          top.push([lerp(x0, x1, t), foot + high * e * (0.62 + 0.28 * v)]);
        }
        const l = P.curve(top, false, 4);
        return { top: l.map((q, k) => [q[0], q[1], 0.55 + 0.5 * rnd(k >> 2, seed)]), all: [...l, [x1, foot - 0.01], [x0, foot - 0.01]] };
      });
    P.fill(p.all, { ink: o.ink ?? 0.4, ink2: 0, a: 1, a2: 0, col: o.col, k: o.k ?? (o.col ? 0.8 : 0), key: 0, part: o.part ?? 1, body: 0 });
    if (o.line !== 0) P.stroke(p.top, { w: o.line ?? 0.05, raw: true, dry: 0.6, part: (o.part ?? 1) * 1.05, a: o.lineA ?? 0.9, even: 0.7, seed });
  }

  // ── a house with a roof that turns up at its ends. Windows shine with `lit`
  const ROOF = [
      [-0.68, 0.55],
      [-0.6, 0.6],
      [-0.42, 0.72],
      [-0.3, 0.95],
      [0.3, 0.95],
      [0.42, 0.72],
      [0.6, 0.6],
      [0.68, 0.55],
      [0.5, 0.545],
      [0, 0.52],
      [-0.5, 0.545],
    ],
    WALL = [
      [-0.46, 0],
      [-0.46, 0.58],
      [0.46, 0.58],
      [0.46, 0],
    ],
    RIDGE = [
      [-0.36, 0.955, 0.6],
      [0, 0.945, 1],
      [0.36, 0.955, 0.6],
    ],
    TILES = [-0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45].map((x) => [
      [x * 0.62, 0.92, 0.7],
      [x * 0.95, 0.7, 1],
      [x * 1.2, 0.56, 0.6],
    ]),
    WIN = [
      [-0.09, -0.11],
      [-0.09, 0.11],
      [0.09, 0.11],
      [0.09, -0.11],
    ];
  function house(P, x, y, s, o = {}) {
    const { part = 1, col = 'ink', lit = 0, wall = 'white', floors = 1, ink = 0.5, k = 0.75 } = o,
      q = { part, dir: 'up' };
    P.push(x, y, 0, s * (o.turn || 1), s);
    for (let f = floors; f--;) {
      P.push(0, f * 0.62, 0, 1 - f * 0.16);
      F(P, WALL, { ...q, col: wall, k: 0.7, ink: 0.18, ink2: 0.05, key: 0.35 });
      for (const w of [-0.26, 0, 0.26]) {
        P.push(w, 0.29);
        F(P, WIN, { ...q, ink: 0.75 * (1 - lit), col: 'gold', k: lit, key: 0.45, body: 0 });
        if (lit > 0.05 && !dark) P.glow(0, 0, 0.42, 'gold', 0.34 * lit);
        P.pop();
      }
      F(P, ROOF, { ...q, col, k: col === 'ink' ? 0 : k, ink: ink * 1.25, ink2: ink * 0.7, key: 0.55 });
      for (const l of TILES) S(P, l, { w: 0.02, dry: 0.6, a: 0.65, part });
      S(P, RIDGE, { w: 0.07, dry: 0.2, part });
      P.pop();
    }
    P.pop();
  }
  // a paper lantern on a string
  const LAN = E(0, 0, 0.13, 0.15, 14),
    LSTRING = [
      [0, 0.3],
      [0, 0.14],
    ],
    LTAIL = [
      [0, -0.16],
      [0.01, -0.3],
    ],
    RIBS = [-0.045, 0.045].map((b) => [
      [b, 0.14, 0.6],
      [b * 1.7, 0, 1],
      [b, -0.14, 0.6],
    ]);
  function lantern(P, x, y, s, o = {}) {
    const { col = 'red', lit = 0, sway = 0, k = 1 } = o;
    P.push(x, y, sway, s);
    S(P, LSTRING, { w: 0.014, dry: 0 });
    F(P, LAN, { col, k, ink: 0, ink2: 0.18, key: 1.3 });
    for (const b of RIBS) S(P, b, { w: 0.012, col: [0.4, 0.05, 0.03], k, a: 0.7 });
    P.dot(0, 0.15, 0.06, 0.02);
    P.dot(0, -0.15, 0.06, 0.02);
    S(P, LTAIL, { w: 0.03, col: 'gold', k, dry: 0.6 });
    if (lit) P.glow(0, 0, 0.55, col === 'red' ? 'vermilion' : col, 0.5 * lit);
    P.pop();
  }

  // ── trees
  const TRUNK = [
      [0, 0, 1.3],
      [0.05, 0.35, 1],
      [-0.04, 0.7, 0.8],
      [0.06, 1.05, 0.5],
    ],
    CLOUDS = [
      [-0.05, 1.08, 0.34, 0.13],
      [0.3, 0.86, 0.36, 0.12],
      [-0.34, 0.78, 0.38, 0.12],
      [0.12, 0.6, 0.3, 0.09],
    ];
  function pine(P, x, y, s, o = {}) {
    const { part = 1, col, k = 0.8, seed = 1, sway = 0 } = o;
    P.push(x, y, sway, s);
    S(P, TRUNK, { w: 0.09, dry: 0.5, part: part * 2, seed });
    const c = keep('pine' + seed, () =>
      CLOUDS.map(([a, b, w, h], j) =>
        Array.from({ length: 15 }, (_, i) => {
          const f = (i / 15) * TAU,
            r = 0.86 + 0.3 * rnd(i, seed + j);
          return [a + cos(f) * w * r, b + sin(f) * h * r * (sin(f) < 0 ? 0.5 : 1)];
        }),
      ),
    );
    c.forEach((q, j) =>
      F(P, q, { ink: 0.75, ink2: 0.25, col, k: col ? k : 0, soft: true, key: 0.42 + j * 0.02, part: ramp(0.35 + j * 0.1, 0.8 + j * 0.06, part) }),
    );
    P.pop();
  }
  // the plum tree: branches grow, flowers open one after the other. Every branch is x, y, thick, x, y, thick …
  const PLUM = [
      '0 0 1.5 .06 .3 1.25 -.05 .62 1 .04 .95 .8',
      '-.02 .6 .9 -.28 .82 .75 -.6 .86 .55 -.92 1.05 .25',
      '.03 .42 .9 .3 .58 .7 .52 .85 .55 .86 .95 .25',
      '.04 .93 .8 .2 1.18 .6 .22 1.42 .45 .42 1.66 .2',
      '.03 .9 .7 -.16 1.15 .55 -.4 1.3 .4 -.52 1.55 .2',
      '.44 .75 .5 .6 .66 .4 .82 .7 .2',
      '-.5 .86 .5 -.66 1.05 .35 -.66 1.24 .18',
      '.2 1.2 .5 .42 1.25 .35 .62 1.38 .16',
    ].map((b) => {
      const v = b.split(' ').map(Number);
      return v.filter((_, k) => k % 3 === 0).map((_, k) => [v[k * 3], v[k * 3 + 1], v[k * 3 + 2]]);
    }),
    BUDS = PLUM.flatMap((b, j) =>
      j
        ? Array.from({ length: 7 }, (_, i) => {
            const u = 0.3 + (0.7 * (i + rnd(i, j))) / 7,
              q = min(b.length - 2, floor(u * (b.length - 1))),
              f = u * (b.length - 1) - q;
            return [
              lerp(b[q][0], b[q + 1][0], f) + (rnd(i, j + 9) - 0.5) * 0.08,
              lerp(b[q][1], b[q + 1][1], f) + (rnd(i, j + 5) - 0.4) * 0.08,
              0.75 + 0.5 * rnd(i, j + 3),
              rnd(i * 3 + j, 4),
            ];
          })
        : [],
    ),
    PETAL = E(0, 0.034, 0.024, 0.032, 8);
  function plum(P, x, y, s, o = {}) {
    const { part = 1, open = 0, col = 'rose', sway = 0, k: K = 1 } = o;
    P.push(x, y, 0, s);
    PLUM.forEach((b, j) => S(P, b, { w: 0.11, dry: 0.45, part: ramp(j * 0.07, 0.5 + j * 0.07, part), seed: j + 3 }));
    if (open > 0)
      for (const [bx, by, r, at] of BUDS) {
        const q = sm(at * 0.75, at * 0.75 + 0.25, open);
        if (q <= 0) continue;
        P.push(bx, by, at * 6 + sway, r * (0.3 + 0.7 * q));
        for (let k = 0; k < 5; k++) {
          P.push(0, 0, (k / 5) * TAU, q);
          P.fill(PETAL, { col, k: K, ink: 0, key: 0.95 + (k % 2) * 0.12, body: 0 });
          P.pop();
        }
        P.fill(PIP, { col: 'gold', key: 0, body: 0 });
        P.pop();
      }
    P.pop();
  }

  // ── fire
  // a flower of fire. age: seconds since it opened. `shape(u)` gives [x, y] of its outline instead of a ball
  function bloom(P, x, y, r, age, o = {}) {
    const { col = 'gold', col2 = col, n = 46, life = 2.2, seed = 1, fall = 0.5, tail = 0.3, w = 0.035, shape } = o;
    if (age < 0 || age > life) return;
    const q = age / life,
      dim = (1 - q) ** 1.4,
      go = (t) => 1 - exp(-t * 2.6);
    if (age < 0.5) P.glow(x, y, r * 1.6, col, 0.8 * (1 - age / 0.5));
    for (let k = 0; k < n; k++) {
      let X, Y;
      if (shape) [X, Y] = shape(k / n);
      else {
        const a = (k / n) * TAU * (k % 3 ? 1 : 1.02) + rnd(k, seed) * 0.3,
          m = (k % 3 ? 1 : 0.62) * (0.86 + 0.2 * rnd(k, seed + 2));
        X = cos(a) * m;
        Y = sin(a) * m;
      }
      const t0 = max(0, age - tail * (0.7 + 0.6 * rnd(k, 8))),
        a = go(age),
        b = go(t0);
      P.spark(
        x + X * r * b,
        y + Y * r * b - fall * t0 * t0 * 0.35,
        x + X * r * a,
        y + Y * r * a - fall * age * age * 0.35,
        w * (0.6 + 0.4 * dim),
        q > 0.45 + 0.3 * rnd(k, 5) ? col2 : col,
        dim * (0.75 + 0.4 * rnd(k + floor(age * 9), 3)),
      );
    }
  }
  // a rocket on its way: from (x0, y0) to (x1, y1), u 0 to 1
  function comet(P, x0, y0, x1, y1, u, o = {}) {
    if (u <= 0 || u >= 1) return;
    const e = 1 - (1 - u) ** 2,
      b = max(0, e - (o.tail || 0.22)),
      wob = (k) => sin(k * 14 + x0) * 0.05,
      at1 = (k) => [lerp(x0, x1, k) + wob(k), lerp(y0, y1, k)];
    P.spark(...at1(b), ...at1(e), o.w || 0.05, o.col || 'gold', 1);
    P.glow(...at1(e), 0.35, o.col || 'gold', 0.7);
    for (let k = 0; k < 7; k++) {
      const [X, Y] = at1(max(0, e - 0.03 - k * 0.035)),
        s = rnd(k + floor(u * 40), 2) - 0.5;
      P.spark(X + s * 0.18, Y - 0.05, X + s * 0.1, Y + 0.06, 0.015, 'gold', 0.8 * (1 - k / 7));
    }
  }
  // the ring of powder on the ground, seen from the side. part: how much is laid; burn 0 to 1: the fire runs round both ways. Says where its end is
  function ring(P, x, y, rx, ry, part, burn = 0, t = 0) {
    const A0 = -1.9,
      p = keep(['r', rx, ry].join(), () =>
        Array.from({ length: 41 }, (_, k) => [cos((k / 40) * TAU + A0) * rx, sin((k / 40) * TAU + A0) * ry, 0.85 + 0.3 * rnd(k, 3)]),
      );
    P.push(x, y);
    if (burn < 1) P.stroke(p, { w: 0.085, col: 'red', raw: true, even: 0.3, part, dry: 0.25 });
    if (burn > 0 && burn < 1)
      for (const s of [burn * 0.5, 1 - burn * 0.5]) {
        const X = cos(s * TAU + A0) * rx,
          Y = sin(s * TAU + A0) * ry;
        sizzle(P, X, Y, 0.3, t);
      }
    P.pop();
    return [x + cos(part * TAU + A0) * rx, y + sin(part * TAU + A0) * ry];
  }
  // sparks round a point: a lit stick, a fuse
  function sizzle(P, x, y, s, t, k = 1) {
    P.glow(x, y, s * 2.4, 'fire', 0.8 * k);
    for (let i = 0; i < 12; i++) {
      const q = floor(t * 20 + i * 0.37),
        f = rnd(i, q) * TAU,
        l = s * (0.3 + 0.8 * rnd(i + 7, q));
      P.spark(x + cos(f) * l * 0.15, y + sin(f) * l * 0.15, x + cos(f) * l, y + sin(f) * l, s * 0.05, i % 3 ? 'gold' : 'white', k);
    }
  }
  return {
    kid,
    old,
    boy,
    napping,
    clay,
    face,
    speck,
    hat,
    lamp,
    flame,
    hills,
    house,
    lantern,
    pine,
    plum,
    bloom,
    comet,
    ring,
    sizzle,
    crown,
    shadow,
    rnd,
    E,
    keep,
  };
})();
