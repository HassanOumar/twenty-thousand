// ───────── who and what the tale is painted with: cut figures with joints, houses, hills, trees, fire. All stand on y = 0, look to the right (turn: -1 to the left).
// cast.kid(P, x, y, height, { walk, look, arm, arm2, hatOn, lean, won: wonBy(2), … })   arm: 0 hangs, 1.57 points forward, 3 up.   look > 0: the head goes back, he looks up.
// kid, old and boy also know:   mood: 'calm' | 'joy' | 'sad' | 'afraid' | 'wonder' | 'proud' | 'tired', or ['sad', 'joy', 0.3] on the way between two: face and posture
//   gaze: [x, y]   a point of the scene: head and eyes turn there, also back over the shoulder
//   hold: 'spark' | 'lamp' | 'brush' | 'shard' | 'boat' | 'hat' | 'paper'   in the front hand, `light` 0 to 1: how it burns
//   sit (0 to 1; hang: 1: on an edge, the legs hang down), kneel, crouch (0 to 1)      back: true   seen from behind      blink, tear (0 to 1)      t: seconds, for breath, cloth and blinking
//   They stand with their feet on y and are h high, whatever they do. All of them blink and breathe by themselves; who is more than 3.5 high in the picture gets folds, fingers and brows.
// Near people, hands and what they hold: story/near.js. Rubble, the crack, the workshop, the great shadow, villagers: story/settings.js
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
  const nightly = (P) => 1 - 0.55 * P.nit; // by night all lines are gold: folds and grain then stay in the background
  const F = (P, p, o) => P.fill(p, dark ? { ink: dark, key: 0, soft: o.soft, a: 1, body: -1 } : o),
    S = (P, p, o) => (dark && !o.shadow ? 0 : P.stroke(p, dark ? { ...o, col: 'ink', k: 0 } : o));
  // shadow(ink, f): all that f paints is one shadow. shadow(P, x, y, h, o): the great shadow on the wall (story/settings.js)
  const shadow = (k, f, ...more) => {
    if (typeof k !== 'number') return cast.wallShadow(k, f, ...more);
    const was = dark;
    dark = k;
    f();
    dark = was;
  };

  // ── the straw hat. The brim is at 0, 0. o.tip: 1 one looks onto it, 0 at its rim, −1 from below into it
  const hat = (P, x, y, s = 1, turn = 0, o = {}) => cast.hat3(P, x, y, s, turn, o.tip ?? 1, o);
  // A hat that is worn: `behind` first, then the head, then this. Seen from below only its inside lies behind the head; the near half of the straw always crosses the brow
  const worn = (P, x, y, s, turn, tip, behind) => {
    const u = min(0, tip);
    if (behind ? u < 0 && !dark : 1) hat(P, x, y + s * (0.074 * u + 0.022 * min(1, -u / 0.8)), s, turn, { tip, part: u < 0 && !dark ? (behind ? 'behind' : 'front') : undefined });
  };

  // ── how a body stands, sits, kneels or crouches: outlines with the same number of points, so that one goes over into the other.
  // The first and the last point are at the neck, 4 to 6 the hem, 2 and 8 the waist
  const POSES = {
    kid: {
      stand: way('-.05 .6, -.122 .55, -.146 .39, -.225 .15, -.205 .088, 0 .072, .205 .088, .225 .15, .142 .39, .114 .55, .05 .6'),
      sit: way('-.05 .42, -.127 .37, -.167 .24, -.2 .08, -.18 -.005, .02 -.012, .25 .0, .3 .075, .177 .19, .117 .36, .05 .42'),
      kneel: way('-.05 .38, -.127 .335, -.172 .22, -.265 .08, -.25 -.004, 0 -.012, .25 -.004, .275 .07, .177 .185, .117 .33, .05 .38'),
      crouch: way('-.05 .4, -.137 .355, -.187 .25, -.23 .13, -.18 .062, 0 .05, .19 .066, .25 .16, .187 .265, .12 .355, .05 .4'),
      down: { sit: 0.18, kneel: 0.22, crouch: 0.2 },
    },
    old: {
      stand: way('-.04 .775, -.122 .725, -.152 .56, -.172 .24, -.21 .03, 0 .012, .19 .03, .152 .24, .118 .5, .1 .7, .04 .772'),
      sit: way('-.04 .555, -.13 .5, -.165 .34, -.19 .14, -.17 .0, .02 -.01, .25 .0, .285 .14, .165 .27, .1 .48, .04 .552'),
      kneel: way('-.04 .495, -.13 .44, -.17 .29, -.25 .09, -.24 -.004, 0 -.01, .22 -.004, .245 .08, .16 .24, .1 .42, .04 .492'),
      crouch: way('-.04 .555, -.14 .5, -.185 .34, -.22 .15, -.18 .03, 0 .012, .18 .03, .235 .18, .17 .33, .1 .48, .04 .552'),
      down: { sit: 0.22, kneel: 0.28, crouch: 0.22 },
    },
    boy: {
      stand: way('-.06 .59, -.152 .54, -.175 .36, -.27 .05, -.345 .0, 0 -.004, .255 .0, .245 .05, .155 .36, .135 .54, .06 .59'),
      sit: way('-.06 .43, -.155 .38, -.185 .24, -.26 .06, -.33 .0, 0 -.008, .27 .0, .31 .08, .18 .2, .135 .37, .06 .43'),
      kneel: way('-.06 .4, -.155 .35, -.19 .22, -.27 .06, -.35 .0, 0 -.008, .24 .0, .27 .07, .18 .19, .135 .34, .06 .4'),
      crouch: way('-.06 .41, -.16 .36, -.2 .24, -.27 .08, -.33 .0, 0 -.004, .24 .0, .27 .1, .2 .24, .14 .35, .06 .41'),
      down: { sit: 0.16, kneel: 0.19, crouch: 0.18 },
    },
  };
  // [outline, how much lower the shoulders are]. q: how far the hem swings
  function posture(who, q, o) {
    const p = POSES[who],
      n = (v) => Math.round(clamp(+v || 0, 0, 1) * 12) / 12,
      sit = n(o.sit),
      kneel = n(o.kneel) * (1 - sit),
      crouch = n(o.crouch) * (1 - sit) * (1 - kneel),
      w = Math.round(clamp(q, -1, 1) * 8) / 8;
    return keep(['pose', who, w, sit, kneel, crouch].join(), () => [
      p.stand.map((a, i) =>
        a.map((v, j) => {
          const low = i > 2 && i < 8 ? (i === 3 || i === 7 ? 0.7 : 1) * (j ? 0 : 1) : 0;
          return v + sit * (p.sit[i][j] - v) + kneel * (p.kneel[i][j] - v) + crouch * (p.crouch[i][j] - v) - w * 0.045 * low * (1 - max(sit, kneel)) + (j && i > 3 && i < 7 ? 0.012 * w * (i - 5) : 0);
        }),
      ),
      p.down.sit * sit + p.down.kneel * kneel + p.down.crouch * crouch,
    ]);
  }

  // ── the apprentice
  const BOOT = way('-.044 .25, .044 .25, .046 .075, .1 .05, .105 .0, -.05 .0, -.05 .08'),
    HAND = E(0, 0, 0.036, 0.038, 9);
  // What he has won he wears (as in the night: look/journey.js). won = how much of each: pit, river, town, wall, harbour, palace; NEW is the plain red coat
  const NEW = [0, 0, 0, 0, 0, 0],
    NIGHTBLUE = [0.07, 0.085, 0.22];
  function blossom(P, x, y, r, k) {
    for (let i = 0; i < 5; i++)
      F(P, E(x + sin(i * 1.257) * r, y + cos(i * 1.257) * r, r * 0.72, r * 0.72, 8), { col: 'rose', key: 0.9, a: k, body: 0 });
    F(P, E(x, y, r * 0.5, r * 0.5, 7), { col: 'white', key: 1, a: k, body: 0 });
  }
  // on the coat, whose hem swings by q: waves at the hem, the lining where it stands open, a seam of gold
  function trims(P, robe, w) {
    const [gold, green, , , sea, night] = w,
      l = robe[4][0],
      r = robe[6][0],
      low = robe[5][1] - 0.072,
      hem = (u, y) => [lerp(l, r, u) * (1 - (y - 0.08) * 0.55), low + y + 0.028 * (2 * u - 1) ** 2],
      waist = robe[2][1] - 0.04,
      neck = robe[10][1] - 0.015;
    if (sea) {
      const crest = Array.from({ length: 19 }, (_, k) => hem(k / 18, 0.15 + 0.014 * abs(sin(k * 1.05))));
      F(P, [...crest, hem(1, 0.088), hem(0.5, 0.082), hem(0, 0.088)], { col: 'indigo', ink: 0, key: 0.5, a: sea, body: 0.3 });
      S(P, crest.map((p) => [...p, 1]), { w: 0.014, col: 'white', part: sea, dry: 0.1 }); // prettier-ignore
    }
    if (green || night) {
      const open = [[0.052, waist], [0.02, low + 0.083], hem(0.86, 0.086)]; // prettier-ignore
      if (green) F(P, open, { col: 'malachite', ink: 0.05, ink2: 0.25, key: 0.6, a: green, body: 0.3 });
      if (night) {
        F(P, open, { col: NIGHTBLUE, key: 0.6, a: night, body: 0 });
        for (const [x, y] of [[0.05, 0.25], [0.07, 0.15], [0.105, 0.11], [0.045, 0.13], [0.066, 0.2]]) F(P, E(x, low + y * (waist - low) * 2.6, 0.006, 0.006, 5), { col: 'white', key: 1, a: night, body: 0 }); // prettier-ignore
      }
    }
    if (gold) {
      const line = (p, w1) => S(P, p, { w: w1, col: 'gold', part: gold, dry: 0.15 });
      line([[...hem(0, 0.09), 1], [...hem(0.5, 0.086), 1], [...hem(1, 0.09), 1]], 0.02); // prettier-ignore
      line([[0.055, neck, 0.7], [0.052, waist, 1], [0.02, low + 0.09, 1]], 0.014); // prettier-ignore
      if (green || night) line([[0.052, waist, 1], [...hem(0.86, 0.09), 1]], 0.014); // prettier-ignore
    }
  }
  // an arm with its wide sleeve; says where the hand is. The cloth hangs down from the arm wherever it points
  const sleeves = (a) =>
    keep('sleeve' + Math.round(a * 14), () => {
      const down = [-sin(a), -cos(a)], // where down is, seen along the arm (its hand is at 0, −0.3)
        fall = 0.115 * abs(down[0]),
        s = down[0] < 0 ? -1 : 1,
        edge = (q) => (q === s ? 0.06 + fall : 0.058);
      return [
        [-0.05, 0.022],
        [0.05, 0.022],
        [0.055 + (s > 0 ? fall * 0.25 : 0), -0.12],
        [edge(1), -0.25 - (s > 0 ? 0 : 0.012)],
        [edge(1) * 0.86, -0.285],
        [0, -0.292],
        [-edge(-1) * 0.86, -0.285],
        [-edge(-1), -0.25 - (s < 0 ? 0 : 0.012)],
        [-0.055 - (s < 0 ? fall * 0.25 : 0), -0.12],
      ];
    });
  function sleeve(P, x, y, a, col, o = {}) {
    const big = o.big || 0;
    P.push(x, y, a, o.s || 1);
    P.push(0, -0.295);
    if (big > 0.3 && !dark && !o.fist) palm(P, o.skin, big);
    else F(P, HAND, { col: o.skin || 'skin', key: 0.74 });
    P.pop();
    const shape = sleeves(a);
    F(P, shape, { col, ink: o.ink ?? 0.05, ink2: (o.ink ?? 0.05) + 0.15, soft: true, key: o.key ?? 0.62, tint: big > 0 && !dark ? [[0, -0.3, 0.13, 0.06, [0.42, 0.28, 0.36], 0.8 * big, 1]] : undefined }); // prettier-ignore
    if (big > 0.2) {
      const q = shape[3][0] > -shape[7][0] ? 1 : -1;
      S(P, [[q * 0.02, -0.03, 0.3], [q * 0.045, -0.13, 1], [q * 0.075, -0.24, 0.4]], { w: 0.011, a: 0.5 * big * nightly(P), dry: 0.5, seed: 3 }); // prettier-ignore
      S(P, [[-q * 0.02, -0.08, 0.3], [q * 0.005, -0.17, 1], [q * 0.02, -0.25, 0.3]], { w: 0.009, a: 0.4 * big * nightly(P), dry: 0.5, seed: 4 }); // prettier-ignore
    }
    const [gold, green, , plum] = o.won || NEW,
      l = shape[7][0],
      r = shape[3][0];
    if (green) S(P, [[l, -0.258, 1], [0.01, -0.266, 1], [r, -0.264, 1]], { w: 0.036, col: 'malachite', part: green, dry: 0.1 }); // prettier-ignore
    if (gold) S(P, [[l, -0.232, 1], [0.01, -0.24, 1], [r, -0.236, 1]], { w: 0.013, col: 'gold', part: gold, dry: 0.1 }); // prettier-ignore
    if (plum && o.near) blossom(P, 0.004, -0.13, 0.026, plum);
    const h = P.at(0, -0.31);
    P.pop();
    return h;
  }
  // a hand with a thumb and fingers, the arm above it
  const PALM = way('-.03 .03, -.036 -.02, -.03 -.062, -.008 -.074, .018 -.07, .032 -.045, .034 .0, .03 .03'),
    THUMB = way('.022 .02, .05 -.004, .055 -.034, .042 -.04, .026 -.016');
  function palm(P, skin, big) {
    F(P, THUMB, { col: skin || 'skin', key: 0.7, soft: true, ink: 0.04 });
    F(P, PALM, { col: skin || 'skin', key: 0.78, soft: true, ink: 0, ink2: 0.05 });
    for (const x of [-0.016, 0, 0.015]) P.stroke([[x, -0.034, 0.5], [x * 1.1, -0.066, 1]], { w: 0.006, col: [0.6, 0.34, 0.25], k: 1, pure: true, a: 0.7 * big, dry: 0.1 }); // prettier-ignore
  }
  // the fist that holds a thing
  function grip(P, x, y, skin, big) {
    P.push(x, y);
    F(P, E(0, 0, 0.042, 0.04, 10), { col: skin || 'skin', key: 0.98, soft: true });
    if (big > 0.3) for (const v of [-0.014, 0.002, 0.018]) P.stroke([[-0.012, v, 0.5], [0.034, v - 0.004, 1]], { w: 0.006, col: [0.6, 0.34, 0.25], k: 1, pure: true, a: 0.7 * big, dry: 0.1 }); // prettier-ignore
    P.pop();
  }
  // what he holds in the hand at x, y (inside of the figure)
  const HOLDS = { spark: [0, 0.1, 0.5], lamp: [0.02, 0.035, 0.24], brush: [0, 0.02, 0.36], shard: [0.05, 0.06, 0.24], boat: [0.05, 0.065, 0.24], hat: [0.09, 0.02, 0.62], paper: [0.09, 0.06, 0.36] };
  function carry(P, what, x, y, t, o) {
    const [dx, dy, s] = HOLDS[what] || HOLDS.shard;
    cast.thing(P, what, x + dx, y + dy, s, t, { light: o.light ?? 1, flip: o.flip ?? -1, tip: 0.6, turn: what === 'spark' ? -0.12 : what === 'brush' ? -0.5 : 0 });
  }
  // where head and eyes turn. scale: half the height of the head in the figure
  function turned(P, o, m, scale) {
    P.push(0, 0, 0, scale);
    const g = o.gazeAt && cast.turnTo(P, o.gazeAt);
    P.pop();
    if (!g) return { yaw: o.yaw ?? 0.5, gx: 0.3, gy: m.head > 0.05 ? 0.3 : m.head < -0.05 ? -0.5 : clamp((o.look || 0) * 0.8, -0.6, 0.6), up: (o.look || 0) + m.head };
    return { yaw: g[0], gx: g[2], gy: g[3], up: (o.look || 0) + g[1] * 0.42 + m.head * 0.6 };
  }
  // how fine he is painted: 0 far away, 1 from 3.5 high in the picture
  const fineAt = (P) => (dark ? 0 : sm(2.1, 3.5, P.near()));
  // the red scarf that flies behind
  function scarf(P, x, y, t, l = 1, wind = 0.3, col = 'red', won = NEW) {
    const p = [];
    for (let k = 0; k <= 6; k++) {
      const u = k / 6;
      // little wind: it hangs and stirs; much: it flies and ripples
      p.push([x - u * 0.5 * l * (0.6 + wind) + sin(t * 1.3 - u * 2) * 0.012 * u, y - u * 0.34 * l * (1 - wind) + sin(t * (2 + 2.4 * wind) - u * 5) * (0.028 + 0.05 * wind) * u * l, 0.7 + 0.5 * sin(u * PI)]);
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
  const KID_SKIN = [0.95, 0.78, 0.62];
  function kid(P, x, y, h, o = {}) {
    const {
        turn = 1,
        walk = 0,
        step = 0,
        hatOn = 1,
        hatTilt = 0,
        t = stage.t,
        wind = 0.3,
        eye = 1,
        col = 'red',
        sit = 0,
        scarfOn = 1,
        won = NEW,
        hold,
        back = false,
      } = o,
      m = cast.moodOf(o.mood),
      s = sin(walk),
      swing = clamp(s * step * 0.8 + (o.sway || 0) + 0.12 * wind * sin(t * 1.9), -1, 1),
      breath = sin(t * 1.7),
      // the body is lowest when the legs are wide apart, and rises over the standing foot
      b = step * (0.022 - 0.04 * s * s) + 0.0035 * breath,
      [robe, down] = posture('kid', swing, o),
      up = (m.up || 0) * 0.012,
      two = /shard|boat|paper|hat|lamp/.test(hold || ''), // carried in both hands
      swingArm = 0.5 * s * step,
      arm = (o.arm ?? (hold ? (hold === 'spark' ? 1.75 : 1.25) : 0.2 + m.a1 + swingArm)) + (o.arm === undefined && !hold ? 0.02 * breath : 0),
      arm2 = o.arm2 ?? (two ? 1.1 : -0.15 + m.a2 - swingArm),
      gazeAt = o.gaze && P.at(...o.gaze);
    P.push(x, y, 0, h * turn, h);
    const fine = fineAt(P);
    P.push(0, b, -(o.lean || 0) - m.lean - 0.05 * step);
    const top = -down + up; // how much the shoulders have come down
    if (scarfOn && !back) scarf(P, -0.06, 0.588 + top, t, 1, wind + 0.25 * step, col, won);
    const hand = [sleeve(P, 0.055, 0.558 + top, arm2, col, { ink: 0.35, key: 0.56, won, big: fine })];
    legs(P, walk, step, o, fine);
    // the coat
    F(P, robe, { col, ink: 0, ink2: 0.28, soft: true, key: 0.66, rim: 0.05, rimA: 0.2, tint: dark || fine <= 0 ? undefined : [[0.02, 0.575 + top, 0.18, 0.11, [0.5, 0.3, 0.38], 0.75 * fine, 1], [-0.2, robe[3][1], 0.2, 0.32, [0.6, 0.42, 0.48], 0.5 * fine, 1]] }); // prettier-ignore
    if (won !== NEW && !back) trims(P, robe, won);
    const waist = robe[2][1] - 0.01;
    S(P, [[robe[2][0] * 0.96, waist, 1], [0, waist - 0.024, 1], [robe[8][0] * 0.96, waist, 1]], { w: 0.036, dry: 0.15, col: [0.35, 0.05, 0.03], even: 0.2 }); // prettier-ignore
    if (fine > 0) coatFolds(P, robe, fine, back, won[0] ? 0 : fine, swing);
    // the head, and the hat on it
    P.push(0.008, 0.585 + top);
    const g = turned(P, { ...o, gazeAt }, m, 0.152);
    P.push(0, 0, g.up, 1);
    const tip = clamp(1 - max(0, g.up) * 2.6, -1, 1);
    if (hatOn && !back) hatOf(tip, true);
    P.push(0, 0.142, 0, 0.152);
    cast.visage(P, 'kid', { m, yaw: g.yaw, gx: g.gx, gy: g.gy, t, blink: eye === 2 ? 1 : o.blink, under: hatOn > 0, shade: hatOn ? 0.5 * fine : 0, tear: o.tear, back, lit: o.lit && [o.lit[0] * turn, o.lit[1], o.lit[2]], skin: KID_SKIN }); // prettier-ignore
    P.pop();
    if (hatOn) hatOf(back ? max(0.6, tip) : tip);
    P.pop();
    P.pop();
    // the scarf goes once round the neck
    if (scarfOn) {
      P.push(0, top);
      F(P, NECK, { col, ink: 0.05, ink2: 0.25, soft: true, key: 0.8 });
      if (back) scarf(P, 0.03, 0.57, t, 0.8, wind * 0.4, col, won);
      P.pop();
    }
    function hatOf(tip, behind) {
      const late = step ? 0.035 * sin(walk * 2 - 1.1) * step : 0;
      worn(P, -0.005, 0.238 - (hatOn - 1) * 0.12, hatOn, hatTilt + 0.03 + late, tip, behind);
      if (won[3] && !behind) blossom(P, 0.13, 0.276, 0.034, won[3]);
    }
    if (hold) carry(P, hold, sin(arm) * 0.3, 0.548 + top - cos(arm) * 0.3, t, o);
    hand.push(sleeve(P, 0, 0.548 + top, arm, col, { ink: 0.03, key: 0.72 + 0.24 * fine, won, near: true, big: fine, fist: !!hold }));
    if (hold) grip(P, sin(arm) * 0.305, 0.548 + top - cos(arm) * 0.305, KID_SKIN, fine);
    P.pop();
    P.pop();
    return hand; // where the hands are: the far one, the near one
  }
  const NECK = way('-.088 .0, -.095 -.03, -.05 -.062, .01 -.07, .07 -.058, .1 -.028, .09 .004, .03 -.018, -.04 -.016').map(([x, y]) => [x * 1.12, y + 0.605]);
  // both legs with their boots: walking they swing and are lifted, sitting they lie in front or hang down
  function legs(P, walk, step, o, fine) {
    const sit = clamp(+o.sit || 0, 0, 1);
    if (clamp(+o.kneel || 0, 0, 1) > 0.5) return; // he sits on them
    for (const [q, e] of [[0.062, 0], [-0.062, PI]]) {
      const w = sin(walk + e),
        lift = max(0, cos(walk + e)) * 0.05 * step;
      if (sit > 0.5 && !o.hang) {
        P.push(0.17 + q * 0.7, 0.055 + q * 0.2, 1.3, 0.8);
        P.push(0, -0.24);
      } else {
        P.push(sit > 0.5 ? 0.2 + q * 0.7 : q, (sit > 0.5 ? 0.0 : 0.24) + lift, w * 0.55 * step);
        P.push(0, -0.24, -0.35 * max(0, -w) * step);
      }
      F(P, BOOT, { ink: 1.25, key: 0.4 + (e ? 0.12 : 0), body: 0.2, soft: fine > 0.3 });
      P.pop();
      P.pop();
    }
  }
  // where cloth bends: a collar crossed over the breast, folds from the sash to the hem
  function coatFolds(P, robe, fine, back, collar, swing) {
    const [w, wy] = [robe[2][0], robe[2][1] - 0.03],
      hy = robe[5][1],
      ny = robe[10][1],
      f = (p, w1, a) => S(P, p, { w: w1, a: a * fine * nightly(P), dry: 0.5, seed: 6 });
    if (!back && collar) {
      S(P, [[-0.06, ny - 0.02, 1], [0.01, (ny + wy) / 2, 1], [0.075, wy + 0.01, 0.8]], { w: 0.02, col: [0.97, 0.93, 0.84], k: 1, a: collar, dry: 0.12, even: 0.1 }); // prettier-ignore
      S(P, [[0.07, ny - 0.02, 0.9], [0.03, (ny + wy) / 2 + 0.03, 1]], { w: 0.02, col: [0.97, 0.93, 0.84], k: 1, a: collar, dry: 0.12, even: 0.1 }); // prettier-ignore
    }
    f([[0.055, wy, 0.4], [0.04 - swing * 0.01, (wy + hy) / 2, 1], [0.025 - swing * 0.04, hy + 0.012, 0.4]], 0.012, 0.7); // prettier-ignore
    f([[w * 0.5, wy - 0.005, 0.3], [robe[3][0] * 0.5 - swing * 0.02, lerp(hy, wy, 0.4), 1], [robe[4][0] * 0.55 - swing * 0.03, hy + 0.03, 0.3]], 0.011, 0.55); // prettier-ignore
    f([[-w * 0.6, wy, 0.3], [robe[7][0] * 0.62, lerp(hy, wy, 0.42), 1], [robe[6][0] * 0.68 - swing * 0.03, hy + 0.025, 0.3]], 0.011, 0.55); // prettier-ignore
    f([[w * 0.82, wy + 0.13, 0.3], [w * 0.55, wy + 0.06, 1], [w * 0.2, wy + 0.03, 0.3]], 0.009, 0.45);
  }

  // ── the master: tall, thin, a white beard, sleeves full of powder
  const OLD_SKIN = [0.89, 0.71, 0.55],
    markAt = (y) => keep('oldmark' + y.toFixed(2), () => Array.from({ length: 17 }, (_, k) => [0.036 + 0.042 * cos((k / 16) * TAU), y + 0.042 * sin((k / 16) * TAU), 1]));
  function old(P, x, y, h, o = {}) {
    const { turn = 1, walk = 0, step = 0, hatOn = 1, hatTilt = 0, col = 'indigo', beard = 0, t = stage.t, hold, back = false, wind = 0.1 } = o,
      m = cast.moodOf(o.mood),
      s = sin(walk),
      breath = sin(t * 1.35 + 1),
      swing = clamp(s * step * 0.8 + 0.08 * sin(t * 1.4), -1, 1),
      [robe, down] = posture('old', swing, o),
      two = /shard|boat|paper|hat|lamp/.test(hold || ''),
      arm = o.arm ?? (hold ? (hold === 'spark' ? 1.7 : 1.2) : 0.25 + m.a1 * 0.7 + 0.35 * s * step),
      arm2 = o.arm2 ?? (two ? 1.05 : 0.1 + m.a2 * 0.5 - 0.35 * s * step),
      top = -down + (m.up || 0) * 0.008,
      gazeAt = o.gaze && P.at(...o.gaze);
    P.push(x, y, 0, h * turn, h);
    const fine = fineAt(P);
    P.push(0, step * (0.012 - 0.022 * s * s) + 0.0025 * breath, -(o.lean ?? 0.05) - m.lean * 0.7);
    const hand = [sleeve(P, 0.045, 0.705 + top, arm2, col, { ink: 0.55, key: 0.55, s: 0.96, skin: OLD_SKIN, big: fine })];
    if (!(o.kneel > 0.5))
      for (const e of [0, PI]) {
        const w = sin(walk + e);
        P.push((e ? -0.055 : 0.055) + (o.sit > 0.5 ? 0.17 : 0), 0.1 + max(0, cos(walk + e)) * 0.03 * step, w * 0.5 * step);
        P.push(0, -0.1, 0, 0.78);
        F(P, BOOT, { ink: 1.3, key: 0.4, body: 0.2, soft: fine > 0.3 });
        P.pop();
        P.pop();
      }
    F(P, robe, { col, ink: 0.06, ink2: 0.42, soft: true, key: 0.6, rim: 0.045, rimA: 0.26, tint: dark || fine <= 0 ? undefined : [[0.05, 0.72 + top, 0.16, 0.13, [0.45, 0.42, 0.55], 0.7 * fine, 1], [-0.2, robe[3][1] + 0.1, 0.17, 0.4, [0.55, 0.52, 0.66], 0.55 * fine, 1]] }); // prettier-ignore
    const waist = robe[2][1] - 0.085;
    S(P, [[robe[2][0] * 1.0, waist, 1], [0, waist - 0.022, 1], [robe[8][0] * 1.02, waist + 0.01, 1]], { w: 0.034, col: 'gold', dry: 0.25, even: 0.15 }); // prettier-ignore
    // his mark, the ring: in the clay of the soldiers it is found again
    if (!back) S(P, markAt(waist + 0.135), { w: 0.016, col: 'gold', dry: 0.1, even: 0.2 });
    // the wide dark border of the coat, open over the skirt
    const hy = robe[5][1],
      edge = [[0.055, 0.755 + top, 0.8], [0.078, waist + 0.14, 1], [0.05, waist - 0.02, 1], [0.03 - swing * 0.03, hy + 0.012, 0.9]]; // prettier-ignore
    if (!back) S(P, edge, { w: fine > 0 ? 0.03 : 0.014, dry: 0.3, a: 0.75, col: [0.07, 0.11, 0.25], k: 1, seed: 6 });
    if (fine > 0)
      for (const [p, w, a] of [
        [[[-0.06, waist - 0.02, 0.3], [-0.085 - swing * 0.02, (waist + hy) / 2, 1], [-0.115 - swing * 0.04, hy + 0.03, 0.4]], 0.012, 0.6], // prettier-ignore
        [[[-0.015, waist - 0.03, 0.3], [-0.03 - swing * 0.02, (waist + hy) / 2 - 0.05, 1], [-0.04 - swing * 0.04, hy + 0.02, 0.4]], 0.01, 0.5], // prettier-ignore
        [[[0.085, waist, 0.3], [0.105, (waist + hy) / 2, 1], [0.125 - swing * 0.03, hy + 0.03, 0.4]], 0.01, 0.5], // prettier-ignore
        [[[-0.12, 0.7 + top, 0.3], [-0.1, 0.6 + top, 1], [-0.11, waist + 0.03, 0.3]], 0.01, 0.5], // prettier-ignore
      ])
        S(P, p, { w, a: a * fine * nightly(P), dry: 0.5, seed: 8 });
    // the head hangs a little forward
    P.push(0.03, 0.745 + top);
    const g = turned(P, { ...o, gazeAt }, m, 0.09);
    P.push(0, 0, g.up);
    const tip = clamp(1 - max(0, g.up) * 2.6, -1, 1),
      hatOf = (behind) => worn(P, -0.004, 0.152, 0.62 * hatOn, hatTilt + 0.02, back ? max(0.6, tip) : tip, behind);
    if (hatOn && !back) hatOf(true);
    P.push(0, 0.088, 0, 0.09);
    cast.visage(P, 'old', { m, yaw: g.yaw * 0.92, gx: g.gx, gy: g.gy, t, blink: o.eye === 2 ? 1 : o.blink, under: hatOn > 0, shade: hatOn ? 0.4 * fine : 0, beard: beard - g.up * 0.5 + 0.35 * s * step, wind, tear: o.tear, back, lit: o.lit && [o.lit[0] * turn, o.lit[1], o.lit[2]] }); // prettier-ignore
    P.pop();
    if (hatOn) hatOf();
    P.pop();
    P.pop();
    if (hold) carry(P, hold, -0.012 + sin(arm) * 0.3, 0.69 + top - cos(arm) * 0.3, t, o);
    hand.push(sleeve(P, -0.012, 0.69 + top, arm, col, { ink: 0.12, key: 0.7 + 0.24 * fine, s: 1, skin: OLD_SKIN, big: fine, fist: !!hold }));
    if (hold) grip(P, -0.012 + sin(arm) * 0.305, 0.69 + top - cos(arm) * 0.305, OLD_SKIN, fine);
    P.pop();
    P.pop();
    return hand;
  }

  // ── the Emperor: a small boy in a robe that is too long, under a crown that is too large
  const BOARD = [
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
    PEARLS = keep('pearls', () => {
      const o = [];
      for (let k = 0; k < 6; k++) for (let j = 0; j < 5; j++) o.push([k < 3 ? 0.19 + k * 0.055 : -0.3 + (k - 3) * 0.055, 0.27 - j * 0.04, j]);
      return o;
    });
  const LINING = way('-.3 .302, .315 .302, .16 .262, -.155 .27'),
    CREST = way('-.05 .225, -.058 .262, -.02 .272, 0 .298, .02 .272, .058 .262, .05 .225, 0 .213');
  function crown(P, o = {}) {
    const fine = dark ? 0 : sm(0.45, 1, P.near() * 0.3);
    if (fine > 0) F(P, LINING, { col: 'red', ink: 0.35, ink2: 0.6, key: 0.8, body: 0.2 }); // under the board
    F(P, BAND, { ink: 1.1, key: 0.95, body: 0.2 });
    F(P, BOARD, { ink: 1.35, key: 1.05, body: 0.2 });
    S(P, BOARD_LINE, { w: 0.026, col: 'gold', dry: 0.1 });
    if (fine > 0) {
      F(P, CREST, { col: 'gold', ink: 0.05, ink2: 0.25, key: 1.1, a: fine, body: 0.2 });
      P.dot(0, 0.247, 0.013, 0.013, 'red', fine);
      S(P, way('-.15 .205 .7, 0 .184 1, .15 .205 .7'), { w: 0.012, col: 'gold', a: fine, dry: 0.15 });
    }
    // strings of pearls before the eyes and at the back; they swing a little late
    const sway = o.sway || 0;
    if (!dark)
      for (let k = 0; k < 30; k += 5) {
        const [x, y] = PEARLS[k];
        P.stroke([[x, y + 0.03, 1], [x + sway * 0.05, y - 0.08, 1], [x + sway * 0.12, y - 0.16, 1]], { w: 0.0045, col: [0.55, 0.4, 0.2], k: 1, dry: 0, even: 0.1, a: 0.8, seed: 1 }); // prettier-ignore
      }
    for (const [x, y, j] of PEARLS) {
      const X = x + sway * 0.03 * j;
      if (dark) {
        for (let q = 0; q < 3; q++) P.dot(X, y - q * 0.0133, 0.008, 0.0085);
        P.dot(X, y, 0.013, 0.013);
      } else {
        P.dot(X, y, 0.0125, 0.0125, j % 2 ? 'gold' : 'white', 1);
        if (fine > 0.5) P.dot(X - 0.003, y + 0.004, 0.004, 0.004, [1, 1, 0.97], fine * 0.9);
      }
    }
  }
  const BOY_SKIN = [0.97, 0.83, 0.69];
  function boy(P, x, y, h, o = {}) {
    const { turn = 1, crownOn = 1, tilt = 0.12, eye = 1, col = 'gold', walk = 0, step = 0, t = stage.t, hold, back = false } = o,
      m = cast.moodOf(o.mood),
      s = sin(walk),
      breath = sin(t * 1.9 + 2),
      [robe, down] = posture('boy', clamp(s * step * 0.6 + 0.06 * sin(t * 1.6), -1, 1), o),
      top = -down + (m.up || 0) * 0.014,
      two = /shard|boat|paper|hat/.test(hold || ''),
      arm = o.arm === null ? null : (o.arm ?? (hold ? 1.2 : 0.3 + m.a1)),
      arm2 = o.arm2 ?? (two ? 1.05 : 0.15 + m.a2),
      gazeAt = o.gaze && P.at(...o.gaze);
    P.push(x, y, 0, h * turn, h);
    const fine = fineAt(P);
    P.push(0, abs(s) * 0.02 * step + 0.0035 * breath, -(o.lean || 0) - m.lean + s * 0.04 * step);
    const hand = arm === null ? [] : [sleeve(P, 0.05, 0.53 + top, arm2, col, { ink: 0.45, key: 0.55, skin: BOY_SKIN, big: fine })];
    F(P, robe, { col, ink: 0.04, ink2: 0.4, soft: true, key: 0.62, rim: 0.05, rimA: 0.22, tint: dark || fine <= 0 ? undefined : [[0.02, 0.56 + top, 0.19, 0.12, [0.62, 0.42, 0.36], 0.75 * fine, 1], [-0.22, robe[3][1], 0.2, 0.36, [0.7, 0.52, 0.45], 0.55 * fine, 1]] }); // prettier-ignore
    const waist = robe[2][1] - 0.02;
    S(P, [[robe[2][0] * 0.97, waist, 1], [0, waist - 0.022, 1], [robe[8][0] * 0.97, waist, 1]], { w: 0.05, dry: 0.12, col: [0.12, 0.09, 0.1], k: 1, even: 0.15 }); // prettier-ignore
    if (fine > 0 && !dark) {
      coatFolds(P, robe, fine, back, fine, s * step);
      // clouds are woven into the hem, which drags behind him
      for (const [u, q] of [[0.2, 1], [0.42, 0.9], [0.64, 1], [0.84, 0.85]]) {
        const X = lerp(robe[4][0] * 0.8, robe[6][0], u),
          Y = robe[5][1] + 0.05;
        S(P, [[X - 0.04 * q, Y, 0.6], [X - 0.02, Y + 0.022 * q, 1], [X + 0.008, Y + 0.004, 1], [X + 0.03 * q, Y + 0.018, 0.8], [X + 0.05 * q, Y, 0.5]], { w: 0.01, col: [0.6, 0.2, 0.1], k: 1, a: 0.6 * fine, dry: 0.3, seed: 3 }); // prettier-ignore
      }
    }
    P.push(0, 0.56 + top);
    const g = turned(P, { ...o, gazeAt }, m, 0.158);
    P.push(0, 0, g.up * (crownOn ? 0.8 : 1));
    P.push(0, 0.15, 0, 0.158);
    cast.visage(P, 'boy', { m, yaw: g.yaw, gx: g.gx, gy: g.gy, t, blink: eye === 2 ? 1 : o.blink, shade: crownOn || o.hatOn ? 0.45 * fine : 0, tear: o.tear, back, lit: o.lit && [o.lit[0] * turn, o.lit[1], o.lit[2]] }); // prettier-ignore
    P.pop();
    if (o.hatOn) hat(P, -0.01, 0.245, 1.05 * o.hatOn, 0.05 + (o.hatTilt || 0));
    else if (crownOn) {
      P.push(0, 0.02, -tilt);
      crown(P, { ...o, sway: o.sway ?? 0.35 * sin(t * 1.8) + 0.5 * s * step });
      P.pop();
    }
    P.pop();
    P.pop();
    if (hold && arm !== null) carry(P, hold, sin(arm) * 0.3, 0.52 + top - cos(arm) * 0.3, t, o);
    if (arm !== null) hand.push(sleeve(P, 0, 0.52 + top, arm, col, { ink: 0.1, key: 0.72 + 0.24 * fine, skin: BOY_SKIN, big: fine, fist: !!hold }));
    if (hold && arm !== null) grip(P, sin(arm) * 0.305, 0.52 + top - cos(arm) * 0.305, BOY_SKIN, fine);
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
    const { breath = sin(stage.t * 1.2) } = o;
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
    if (!dark) {
      for (const e of NAP.eyes) P.fill(way1(e, 0.018, true), INKED);
      P.soft(0.055, 0.215, 0.035, 0.042, [1, 0.55, 0.49], 0.7, { how: 'mul' });
      P.soft(0.06, 0.045, 0.035, 0.038, [1, 0.55, 0.49], 0.6, { how: 'mul' });
      if (P.near() > 1.6) {
        P.stroke(way('.074 .148 .5, .083 .138 1, .076 .127 .4'), { w: 0.009, col: [0.66, 0.37, 0.28], k: 1, pure: true, dry: 0.1 });
        P.stroke(way('.093 .163 .4, .1 .138 1, .092 .113 .4'), { w: 0.009, col: [0.55, 0.25, 0.2], k: 1, pure: true, dry: 0.1 });
      }
    }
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

  // ── a clay soldier, as he stands on the real field. Near he knows mood, gaze and t as well
  const CLAY = {
      leg: way('-.1 .2, -.02 .2, -.02 0, -.11 0'),
      robe: way('-.13 .44, -.2 .16, 0 .145, .2 .16, .13 .44'),
      body: way('-.12 .4, -.165 .55, -.13 .68, 0 .71, .13 .68, .165 .55, .12 .4'),
      arm: way('-.04 .03, .04 .03, .055 -.2, .03 -.27, -.03 -.27, -.055 -.2'),
      head: E(0, 0.8, 0.105, 0.112, 14),
      knot: E(0, 0.935, 0.034, 0.042, 8),
      brow: way('.014 .848 .7, .048 .85 1.1, .083 .832 .5'),
      eye: way('.02 .797 .7, .045 .804 1.2, .072 .794 .6'),
      beard: way('-.058 .742 .4, -.024 .756 1, 0 .75 .7, .024 .756 1, .058 .742 .4'),
      spear: way('.227 0, .227 1.05, .253 1.05, .253 0'),
      tip: way('.208 1.04, .24 1.22, .272 1.04, .24 1'),
    },
    PLATE = way('-.021 -.027, -.021 .027, .021 .027, .021 -.027'),
    PLATES = [0, 1, 2].flatMap((r) => [-2, -1, 0, 1, 2].map((k) => [k * (0.053 + 0.002 * r), 0.455 + r * 0.073])),
    EMBER = [1.35, 0.62, 0.16];
  // his head alone, the middle of the face at 0, 0.8
  function face(P, o = {}) {
    const { eye = 0, a = 1, part = 1, key = 0.4, ink = 0 } = o,
      q = { a, part, dir: 'up', body: 0.75 };
    if (part >= 1 && !dark && a >= 1 && P.near() > 1.7) {
      // near: the face of story/near.js, tired and kind
      P.push(0, 0.8, 0, 0.108, 0.112);
      cast.clayHead(P, { eye, mood: o.mood || 'tired', gazeAt: o.gazeAt, t: o.t });
      P.pop();
      return;
    }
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
      q = { a, part, dir: 'up', body: 0.75 },
      gazeAt = o.gaze && P.at(...o.gaze);
    P.push(x, y, turn, h * sx, h);
    if (spear) {
      F(P, CLAY.spear, { ...q, col: [0.45, 0.29, 0.17], ink: 0.15, key: key + 0.1 });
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
    const fine = part >= 1 && !dark ? sm(2.4, 3.6, P.near()) : 0;
    if (fine > 0) {
      // straps over the shoulders, a belt, folds in the skirt; the ring of the master on the lowest plate
      const l = (p, w, col, a = 0.8) => P.stroke(p, { w, col, k: 1, a: a * fine, dry: 0.3, pure: true, seed: 5 });
      for (const s of [-1, 1]) {
        l([[s * 0.055, 0.7, 0.8], [s * 0.075, 0.655, 1], [s * 0.08, 0.61, 0.9]], 0.026, [0.45, 0.2, 0.14]); // prettier-ignore
        l([[s * 0.07, 0.4, 0.4], [s * 0.1, 0.28, 1], [s * 0.12, 0.17, 0.4]], 0.01, [0.13, 0.09, 0.09], 0.6); // prettier-ignore
        l([[s * 0.155, 0.64, 0.4], [s * 0.2, 0.55, 1], [s * 0.2, 0.44, 0.4]], 0.01, [0.13, 0.09, 0.09], 0.5); // prettier-ignore
      }
      l([[-0.13, 0.425, 1], [0, 0.415, 1], [0.13, 0.425, 1]], 0.026, [0.42, 0.24, 0.16], 1); // prettier-ignore
      l([[-0.095, 0.7, 0.8], [0, 0.685, 1.1], [0.095, 0.7, 0.8]], 0.045, [0.5, 0.36, 0.29], 1); // prettier-ignore
      P.stroke(keep('claymark', () => E(0, 0.306, 0.026, 0.026, 13).map((q) => [...q, 1])), { w: 0.009, col: 'gold', a: fine, dry: 0.1, even: 0.2, raw: true });
    }
    P.push(0, 0.7, tilt);
    P.push(0, -0.7);
    face(P, { eye, a, part, key, ink: ink * 0.2, mood: o.mood, gazeAt, t: o.t });
    P.pop();
    P.pop();
    P.pop();
  }
  const PIP = E(0, 0, 0.014, 0.014, 7);
  // far away a soldier is one dark shape from the feet to the knot of his hair
  const FAR = way('-.1 0, -.1 .15, -.2 .17, -.16 .38, -.225 .4, -.2 .61, -.13 .685, -.05 .7, -.105 .76, -.105 .84, -.045 .9, -.03 .965, .03 .965, .045 .9, .105 .84, .105 .76, .05 .7, .13 .685, .2 .61, .225 .4, .16 .38, .2 .17, .1 .15, .1 0');
  function speck(P, x, y, h, ink = 0.6, eye = 0, a = 1) {
    P.push(x, y, 0, h);
    F(P, FAR, { ink, a, key: 0.3, body: 0.6 });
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
        const l = P.curve(top, false, 4),
          // folds of the ground: short dry strokes that run down from the ridge, steeper where it is steep
          folds = Array.from({ length: 15 }, (_, j) => {
            const i = floor(l.length * (0.1 + 0.8 * ((j + rnd(j, seed + 1)) / 15))),
              [X, Y] = l[i],
              fall = (l[min(l.length - 1, i + 3)][1] - l[max(0, i - 3)][1]) / (l[min(l.length - 1, i + 3)][0] - l[max(0, i - 3)][0] || 1),
              d = (Y - foot) * (0.2 + 0.34 * rnd(j, seed + 2)),
              side = clamp(-fall * 0.9, -0.8, 0.8) + (rnd(j, seed + 3) - 0.5) * 0.3,
              Y0 = Y - (Y - foot) * (0.05 + 0.2 * rnd(j, seed + 4));
            return [[X + side * d * 0.1, Y0, 0.3], [X + side * d * 0.45, Y0 - d * 0.45, 1], [X + side * d * 0.7, Y0 - d, 0.2]]; // prettier-ignore
          });
        return { folds, top: l.map((q, k) => [q[0], q[1], 0.55 + 0.5 * rnd(k >> 2, seed)]), all: [...l, [x1, foot - 0.01], [x0, foot - 0.01]] };
      });
    const large = dark || o.folds === 0 ? 0 : sm(1.5, 3.2, P.near() * high) * min(1, (x1 - x0) / 3);
    P.fill(p.all, { ink: o.ink ?? 0.4, ink2: 0, a: 1, a2: 0, col: o.col, k: o.k ?? (o.col ? 0.8 : 0), key: 0, part: o.part ?? 1, body: 0 });
    if (o.line !== 0) P.stroke(p.top, { w: o.line ?? 0.05, raw: true, dry: 0.6, part: (o.part ?? 1) * 1.05, a: o.lineA ?? 0.9, even: 0.7, seed });
    if (large > 0 && (o.part ?? 1) > 0.7)
      for (const l of p.folds) P.stroke(l, { w: 0.05 + 0.02 * high, a: large * (o.lineA ?? 0.9) * lerp(0.3, 0.13, P.nit), dry: 0.85, seed: l[0][0] * 7 });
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
  const BEAMS = [way('-.445 0 1, -.45 .56 1'), way('.445 0 1, .45 .56 1'), way('-.45 .125 .7, .45 .13 .7'), way('-.13 0 .8, -.13 .55 .8'), way('.13 0 .8, .13 .55 .8')],
    LATTICE = [way('-.03 -.11 1, -.03 .11 1'), way('.03 -.11 1, .03 .11 1'), way('-.09 .035 1, .09 .035 1'), way('-.09 -.04 1, .09 -.04 1')],
    MORETILES = [-0.52, -0.37, -0.225, -0.075, 0.075, 0.225, 0.37, 0.52].map((x) => [[x * 0.6, 0.9, 0.5], [x * 0.93, 0.7, 1], [x * 1.19, 0.57, 0.5]]), // prettier-ignore
    ROWS = [[0.85, 0.34], [0.765, 0.385], [0.675, 0.47]].map(([y, w]) => [-1, -0.5, 0, 0.5, 1].map((q) => [q * w, y - 0.012 * (1 - q * q), 0.8])), // prettier-ignore
    HIPS = [way('-.42 .995 .4, -.335 .945 1, 0 .938 1, .335 .945 1, .42 .995 .4'), way('-.31 .94 .8, -.425 .72 1, -.6 .6 1, -.71 .575 .5'), way('.31 .94 .8, .425 .72 1, .6 .6 1, .71 .575 .5')],
    EAVES = way('-.66 .55 .5, -.4 .557 1, 0 .535 1, .4 .557 1, .66 .55 .5');
  function house(P, x, y, s, o = {}) {
    const { part = 1, col = 'ink', lit = 0, wall = 'white', floors = 1, ink = 0.5, k = 0.75 } = o,
      q = { part, dir: 'up' };
    P.push(x, y, 0, s * (o.turn || 1), s);
    const large = dark || part < 1 ? 0 : sm(1.7, 3, P.near()); // near one sees beams, lattice and tiles
    for (let f = floors; f--;) {
      P.push(0, f * 0.62, 0, 1 - f * 0.16);
      F(P, WALL, { ...q, col: wall, k: 0.7, ink: 0.18, ink2: 0.05, key: 0.35, tint: large > 0 ? [[0, 0.62, 0.75, 0.3, [0.5, 0.44, 0.5], 0.85 * large, 1], [-0.2, -0.05, 0.6, 0.2, [0.66, 0.6, 0.56], 0.6 * large, 1]] : undefined }); // prettier-ignore
      if (large > 0)
        for (const b of BEAMS) P.stroke(b, { w: 0.034, col: [0.42, 0.25, 0.17], k: 0.8, a: large, dry: 0.25, even: 0.15, seed: 4 });
      for (const w of [-0.26, 0, 0.26]) {
        P.push(w, 0.29);
        F(P, WIN, { ...q, ink: 0.75 * (1 - lit), col: 'gold', k: lit, key: 0.45, body: 0 });
        if (large > 0) for (const l of LATTICE) P.stroke(l, { w: 0.012, col: [0.32, 0.18, 0.12], k: 0.9, a: 0.85 * large, dry: 0.1, even: 0.1, seed: 2 });
        if (lit > 0.05 && !dark) P.glow(0, 0, 0.42, 'gold', 0.34 * lit);
        P.pop();
      }
      F(P, ROOF, { ...q, col, k: col === 'ink' ? 0 : k, ink: ink * 1.25, ink2: ink * 0.7, key: 0.55, tint: large > 0 ? [[-0.45, 0.6, 0.55, 0.3, [0.5, 0.48, 0.58], 0.6 * large, 1], [0.2, 0.86, 0.4, 0.16, [1, 0.92, 0.75], 0.12 * large, 1, 'add']] : undefined }); // prettier-ignore
      for (const l of TILES) S(P, l, { w: 0.02, dry: 0.6, a: 0.65, part });
      if (large > 0) {
        for (const l of MORETILES) S(P, l, { w: 0.013, dry: 0.65, a: 0.5 * large });
        for (const l of ROWS) S(P, l, { w: 0.012, dry: 0.7, a: 0.45 * large });
        S(P, EAVES, { w: 0.03, dry: 0.3, a: 0.7 * large });
        for (const l of HIPS) S(P, l, { w: 0.042, dry: 0.25, a: large });
      }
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
  const ROOTS = [way('.02 .14 1.2, -.02 .04 1.1, -.12 -.015 .4'), way('.02 .14 1.2, .05 .04 1.1, .15 -.01 .4'), way('.02 .12 1.2, .02 .04 1, .03 -.02 .6')], // where a stem grips the ground
    BARK = [way('-.03 .08 .4, .0 .2 1, .03 .3 .3'), way('.03 .16 .4, .06 .3 1, .03 .42 .3'), way('-.01 .42 .4, -.02 .54 1, -.05 .62 .3'), way('-.03 .74 .4, .0 .84 1, .03 .92 .3')],
    BOUGHS = [way('.03 .4 1, .14 .5 .8, .24 .56 .4'), way('-.02 .58 1, -.2 .68 .8, -.36 .73 .4'), way('-.01 .74 1, .14 .8 .8, .3 .83 .4')];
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
    const large = dark || part < 1 ? 0 : sm(1.6, 3, P.near());
    if (large > 0) {
      // the crooked bark, and the boughs that carry the needles
      for (const b of BARK) S(P, b, { w: 0.014, a: 0.55 * large, dry: 0.5, seed: 3 });
      for (const b of ROOTS) S(P, b, { w: 0.075, a: large, dry: 0.4, seed: 7 });
      for (const b of BOUGHS) S(P, b, { w: 0.034, a: large, dry: 0.4, seed: 5 });
    }
    c.forEach((q, j) => {
      const [a, b, w, h] = CLOUDS[j];
      F(P, q, { ink: 0.75, ink2: 0.25, col, k: col ? k : 0, soft: true, key: 0.42 + j * 0.02, part: ramp(0.35 + j * 0.1, 0.8 + j * 0.06, part), tint: large > 0 ? [[a - w * 0.3, b - h * 0.5, w * 0.8, h * 0.9, [0.45, 0.48, 0.55], 0.6 * large, 1], [a + w * 0.35, b + h * 0.5, w * 0.5, h * 0.7, [1, 0.95, 0.7], 0.13 * large, 1, 'add']] : undefined }); // prettier-ignore
      // needles stand up from every cushion in small fans
      if (large > 0)
        for (let i = 0; i < 16; i++) {
          const e = 0.6 + (i / 15) * 6.3,
            q0 = q[floor(e)],
            q1 = q[(floor(e) + 1) % 15],
            X = lerp(q0[0], q1[0], e % 1),
            Y = lerp(q0[1], q1[1], e % 1) - 0.006,
            l = 0.035 + 0.025 * rnd(i, j + 4),
            u = (X - a) / w;
          for (const v of [-0.6, -0.2, 0.2, 0.6]) S(P, [[X, Y - 0.015, 1], [X + sin(u * 0.8 + v) * l, Y + cos(u * 0.8 + v) * l, 0.6]], { w: 0.008, a: 0.6 * large * nightly(P), dry: 0.15, even: 0.1, seed: i }); // prettier-ignore
        }
    });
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
    STEM = [way('-.05 .05 .4, .0 .2 1, .03 .3 .3'), way('.0 .32 .4, -.05 .46 1, -.06 .6 .3'), way('-.03 .66 .4, .0 .8 1, .02 .9 .3')],
    TWIGS = [way('-.28 .82 1, -.36 1.0 .7, -.34 1.14 .3'), way('.52 .85 1, .62 1.04 .7, .7 1.12 .3'), way('-.16 1.15 1, -.1 1.32 .7, -.14 1.46 .3'), way('.22 1.42 1, .3 1.54 .7, .3 1.68 .3'), way('-.6 .86 1, -.78 .84 .7, -.92 .88 .3')],
    PETAL = E(0, 0.034, 0.024, 0.032, 8);
  function plum(P, x, y, s, o = {}) {
    const { part = 1, open = 0, col = 'rose', sway = 0, k: K = 1 } = o;
    P.push(x, y, 0, s);
    PLUM.forEach((b, j) => S(P, b, { w: 0.11, dry: 0.45, part: ramp(j * 0.07, 0.5 + j * 0.07, part), seed: j + 3 }));
    for (const b of ROOTS) S(P, b, { w: 0.09, dry: 0.4, part: ramp(0, 0.3, part), seed: 7 });
    const large = dark ? 0 : sm(1.8, 3.4, P.near());
    if (large > 0 && part >= 1) {
      // lichen and cracks on the old stem, thin new twigs
      for (const b of STEM) P.stroke(b, { w: 0.018, col: [0.55, 0.5, 0.45], k: 1, a: 0.55 * large, dry: 0.75, seed: 6 });
      for (const b of TWIGS) S(P, b, { w: 0.016, a: large, dry: 0.2, seed: 2 });
    }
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
        if (large > 0.3 && q > 0.7) {
          // the heart of the flower: a blush and five fine threads
          P.soft(0, 0, 0.034, 0.034, [0.8, 0.2, 0.32], 0.5 * large, { how: 'mul' });
          for (let i = 0; i < 5; i++) {
            const a = (i / 5) * TAU + 0.6;
            P.stroke([[0, 0, 0.6], [cos(a) * 0.034, sin(a) * 0.034, 1]], { w: 0.005, col: [1, 0.86, 0.5], k: 1, a: large, dry: 0, seed: 1 }); // prettier-ignore
          }
        }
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
    EMBER,
    kit: { F, S, isDark: () => dark > 0, nightly }, // for story/near.js and story/settings.js
  };
})();
