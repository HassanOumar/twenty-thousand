// ───────── after a night that was won: what the apprentice finds, and the colour that comes back. The colour goes up into the sky, where the sky show begins.
const BACK = ['gold', 'malachite', 'vermilion', 'rose', 'indigo']; // in this order, one for every night
const BACKLEN = 5.4;
// what a lost colour leaves behind: how much grey
const LOST = { gold: 0.1, malachite: 0.2, leaf: 0.12, vermilion: 0.22, red: 0.22, rose: 0.16, indigo: 0.28 },
  COMES = { gold: 0, malachite: 1, leaf: 1, vermilion: 2, red: 2, rose: 3, indigo: 4 };
// how a shape is painted while colour number n runs in: those before it are there, those after it are still grey, and n itself is where P.flood has come to
const dyes = (n) => (col, o = {}) => {
  const i = COMES[col] ?? -1,
    k = o.k ?? 1,
    ink = o.ink ?? 0.05;
  if (i < 0) return { ...o, col, k: k * (0.3 + 0.14 * n), pure: true }; // skin and earth
  if (i <= n) return { ...o, col, k, pure: i < n };
  return { ...o, col: 'ink', k: 0, ink: ink + LOST[col] * k, ink2: (o.ink2 ?? ink) + LOST[col] * k };
};
// the whole picture as one sheet: the ground of a dark room, or a veil that lifts
const overAll = (P, o) => {
  P.layer(1); // the size of the picture is counted from here
  const { x, y } = P.cam,
    w = P.w * 1.04,
    h = P.h * 1.04;
  P.fill(
    [
      [x - w, y - h],
      [x - w, y + h],
      [x + w, y + h],
      [x + w, y - h],
    ],
    { key: 0, body: 0.9, ...o },
  );
};
// a phone held upright sees far below the picture: there it sinks into ink. On a wide screen this lies under the edge
function sinks(P, ink = 1.9, col) {
  const { x, y, z } = P.cam,
    at = y - 4.55 / z;
  P.layer(1);
  const o = { ink, col: col || 'ink', k: col ? 1 : 0, pure: true, key: 0, body: -1 };
  P.fill([[x - 12 / z, at], [x + 12 / z, at], [x + 12 / z, at - 2.6 / z], [x - 12 / z, at - 2.6 / z]], { ...o, a: 0, a2: 1 }); // prettier-ignore
  P.fill([[x - 12 / z, at - 2.6 / z], [x + 12 / z, at - 2.6 / z], [x + 12 / z, at - 16 / z], [x - 12 / z, at - 16 / z]], o); // prettier-ignore
}
// from one picture to the next: a wash runs down over it, and runs off again
function inkCut(P, t, at, { ink = 3 } = {}) {
  if (t <= at - 0.32 || t >= at + 0.45) return;
  const k = t < at ? ramp(at - 0.32, at, t) * 1.8 : (1 - ramp(at, at + 0.45, t)) * 1.8,
    first = clamp(k, 0, 1),
    last = clamp(k - 0.8, 0, 1);
  overAll(P, { ink, body: -1, a: t < at ? first : last, a2: t < at ? last : first });
}
// a line of some width as a shape: it stays dark at night, when strokes turn to gold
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
const penned = (P, id, points, w, o = {}) =>
  P.fill(
    cast.keep(id, () => thickLine(P.curve(way(points), false, 5), w)),
    { ink: 1.7, key: 0, body: 0, ...o },
  );

// ── the people of the village, near enough for a face. x, y: where he stands (or sits), h: as tall as he stands
//   who: 'granny' | 'mother' | 'father' | 'girl' | 'boy'     dye: see above     look > 0: looks up     arm, arm2 as in cast.kid     joy 0 to 1     blink
const FOLK_OF = {
  granny: { head: 1.08, hair: [0.75, 0.73, 0.7], bun: 1, lean: 0.1, robe: 'indigo', sash: 'gold' },
  mother: { head: 1, hair: [0.16, 0.12, 0.12], bun: 1, lean: 0.02, robe: 'rose', sash: 'malachite' },
  father: { head: 1, hair: [0.16, 0.12, 0.12], bun: 3, lean: 0.02, robe: 'malachite', sash: 'indigo' },
  girl: { head: 1.55, hair: [0.16, 0.12, 0.12], bun: 2, lean: 0, robe: 'vermilion', sash: 'gold' },
  boy: { head: 1.55, hair: [0.16, 0.12, 0.12], bun: 0, lean: 0, robe: 'malachite', sash: 'gold' },
};
const FOLK_ROBE = way('-.05 .8, -.12 .76, -.13 .5, -.17 .1, -.19 .01, 0 -.01, .19 .01, .17 .1, .115 .5, .105 .75, .05 .8'),
  FOLK_SLEEVE = way('-.04 .02, .04 .02, .075 -.27, .06 -.32, -.045 -.31, -.06 -.26'),
  FOLK_FACE = way('-.075 .0, -.082 .1, -.05 .175, .02 .185, .075 .15, .083 .08, .092 .052, .076 .03, .062 -.012, .01 -.035, -.045 -.025'),
  FOLK_CAP = way('-.088 .02, -.098 .12, -.055 .2, .025 .212, .085 .165, .06 .15, .0 .158, -.03 .11, -.04 .04, -.06 -.01');
const FOLK_SEAT = way('-.05 .8, -.12 .76, -.13 .5, -.17 .32, -.155 .19, 0 .16, .15 .19, .14 .32, .115 .5, .105 .75, .05 .8');
function folk(P, who, x, y, h, dye, o = {}) {
  const w = FOLK_OF[who],
    { turn = 1, look = 0, arm = 0.2, arm2 = 0.1, joy = 0, blink = 0, walk = 0, step = 0, robe = w.robe, sash = w.sash } = o,
    lean = (o.lean ?? 0) + w.lean,
    one = (X, Y, a, far) => {
      P.push(X, Y, a);
      P.push(0, -0.33);
      P.fill(cast.keep('folkhand', () => cast.E(0, 0, 0.03, 0.036, 9)), dye('skin', { ink: 0.04, key: 0.72, body: 0.5 })); // prettier-ignore
      P.pop();
      P.fill(FOLK_SLEEVE, dye(robe, { ink: far ? 0.4 : 0.06, ink2: far ? 0.5 : 0.24, soft: true, key: far ? 0.5 : 0.72, body: 0.6 }));
      P.pop();
    };
  P.push(x, y, 0, h * turn, h);
  P.push(0, abs(sin(walk)) * 0.03 * step, -lean);
  one(0.05, 0.73, arm2, true);
  if (step)
    for (const e of [0, PI]) {
      P.push(e ? -0.05 : 0.05, 0.16, sin(walk + e) * 0.75 * step);
      P.fill(way('-.03 .02, .035 .02, .03 -.17, .07 -.2, -.03 -.2'), dye('skin', { ink: 0.5, key: 0.45, body: 0.3 }));
      P.pop();
    }
  P.push(0, step ? 0.1 : 0, 0, 1, step ? 0.88 : 1);
  P.fill(o.sits ? FOLK_SEAT : FOLK_ROBE, dye(robe, { ink: 0.04, ink2: 0.34, soft: true, key: 0.62, rim: 0.03, rimA: 0.3, body: 0.6 }));
  P.pop();
  P.stroke(way('-.125 .5, 0 .482, .115 .5'), { w: 0.045, dry: 0.15, ...dye(sash, { ink: 0 }), a: 0.95 });
  P.fill(way('-.03 .81, .055 .81, .09 .66, .05 .6'), dye('white', { ink: 0.04, key: 0.68, body: 0.5 }));
  P.push(0.008, 0.815, look, w.head);
  if (w.bun === 1) P.fill(cast.keep('folkbun', () => cast.E(-0.085, 0.165, 0.045, 0.043, 10)), { col: w.hair, k: 0.9, pure: true, ink: 0.3, key: 0.7, body: 0.2 }); // prettier-ignore
  P.fill(FOLK_FACE, dye('skin', { ink: 0.01, ink2: 0.1, soft: true, key: 0.82, body: 0.6 }));
  if (joy > 0) P.wash(0.03, 0.035, 0.04, 0.035, [0.9, 0.42, 0.34], 0.5 * joy, { seed: 2 });
  P.fill(FOLK_CAP, { col: w.hair, k: 0.9, pure: true, ink: who === 'granny' ? 0.05 : 0.5, soft: true, key: 0.86, body: 0.2 });
  if (w.bun === 3) P.fill(cast.keep('folkknot', () => cast.E(-0.02, 0.225, 0.034, 0.036, 9)), { col: w.hair, k: 0.9, pure: true, ink: 0.4, key: 0.86, body: 0.2 }); // prettier-ignore
  if (w.bun === 2)
    for (const s of [-0.075, 0.045])
      P.fill(cast.keep('folkbuns' + s, () => cast.E(s, 0.215, 0.034, 0.034, 9)), { col: w.hair, k: 0.9, pure: true, ink: 0.5, key: 0.86, body: 0.2 }); // prettier-ignore
  // the face: a small eye, a thin brow, a mouth that begins to smile; few marks, like everybody in the tale
  const brown = { col: [0.42, 0.22, 0.17], k: 1, pure: true, ink: 0 },
    black = { ...brown, col: [0.1, 0.07, 0.07] };
  if (blink || joy > 0.85) penned(P, 'folkshut', '.03 .084 .6, .046 .094 1, .062 .084 .6', 0.0085, black);
  else P.dot(0.048, 0.088, 0.0095, 0.0135, [0.1, 0.07, 0.07]);
  penned(P, 'folkbrow', '.03 .126 .5, .048 .133 1, .066 .126 .5', 0.0065, { ...black, a: 0.7 });
  if (joy > 0.3) penned(P, 'folksmile', '.044 .025 .5, .058 .016 1, .074 .025 .5', 0.0075, brown);
  else penned(P, 'folkmouth', '.054 .019 .7, .072 .021 .7', 0.0075, brown);
  P.pop();
  one(-0.01, 0.725, arm, false);
  P.pop();
  P.pop();
}

// ── one colour comes back: up through the crack, over the land, into the sky. Every one of them is seen from another place, with somebody who lives there;
// the village lies behind, a little more coloured every time. u: seconds since it began
const village2 = (P, t, u, n, x, y, s, o = {}) => {
  P.push(x, y, 0, s);
  P.pure = true; // here only `back` says what has colour
  village(P, t, {
    back: (a, X) => {
      const i = BACK.indexOf(a === 'red' ? 'vermilion' : a);
      if (i < 0) return (n + sm(1, 3, u)) / 5; // skin and earth
      return i < n ? 1 : i > n ? 0 : sm(0, 0.8, u - (o.from ?? 0.85) - abs(X - CRACK) * 0.17);
    },
    lit: 1,
    crack: 1,
    people: o.people ?? 0,
    look: o.look ?? 0,
  });
  P.pure = false;
  P.layer(1);
  P.pop();
};
// and up: from these places on the ground
const rocketGoesUp = (P, u, col, from, at = 3.0) =>
  from.forEach(([x, y], k) => cast.comet(P, x, y, x * 0.8 + 0.3, 5.6 + cast.rnd(k, 72), ramp(at + k * 0.15, at + 1.7 + k * 0.15, u), { col }));
const wellsUp = (P, u, x, y, r, col) => P.glow(x, y, r, col, 0.75 * hump(0.05, 0.6, 1.5, 2.8, u));

const comesBack = [
  // gold: a table in the dark, and the lamp on it begins to burn
  (P, t, u) => {
    const c = P.cam,
      dye = dyes(0),
      up = sm(3.2, 5.4, u),
      on = sm(1.3, 1.9, u), // the lamp
      f = on * (1 + 0.03 * sin(t * 7.3) + 0.02 * sin(t * 11.9));
    c.x = lerp(1.5, 0.4, up) - 0.25 * sm(0, 2.6, u);
    c.y = lerp(-0.95, 2.0, up);
    c.z = lerp(1.42, 1.02, sm(0.2, 4.6, u));
    P.night(0.92);
    P.grey(1 - 0.2 * on);
    P.paper();
    P.hue = 0;
    P.flood.push([3.2, -0.6, 7.5 * sm(1.35, 2.6, u), 1]);
    P.lamps.push([3.35, -0.55, 3.8, [1, 0.72, 0.32], 0.6 * f], [3.35, -1.3, 1.4, 'gold', 0.25 * f]);
    village2(P, t, u, 0, -3.5, -0.5, 0.66, { from: 1.7 });
    P.fill(
      cast.keep('goldstreet', () => way('-14 -2.75, -5 -2.55, -1 -2.7, 1 -3.0, 14 -3.0, 14 -9, -14 -9')),
      { ink: 0.95, ink2: 1.7, key: 0.2, body: 0.4 },
    );
    // the house next to us, its window wide open. Inside four people sit round a table
    P.fill(
      cast.keep('goldwall', () => way('.55 -4.4, .55 2.35, 8.6 2.35, 8.6 -4.4')),
      { col: 'pale', k: 0.25, pure: true, ink: 0.62, ink2: 0.85, key: 0.45, body: 0.6 },
    );
    P.fill(
      cast.keep('goldroom', () => way('1.15 -2.35, 1.15 1.3, 5.75 1.3, 5.75 -2.35')),
      { col: [1, 0.74, 0.4], k: 0.55 * on, pure: true, ink: lerp(1.5, 0.12, on), ink2: lerp(1.7, 0.34, on), key: 0.3, body: 0.6 },
    );
    // a scroll and a shelf on the wall of the room
    P.fill(way('1.75 -.55, 1.75 .95, 2.35 .95, 2.35 -.55'), { col: 'white', k: 0.4, ink: lerp(1.0, 0.12, on), key: 0.4, body: 0.6 });
    P.stroke(way('1.95 -.2 1, 2.1 .3 1.4, 2.0 .75 .6'), { w: 0.07, a: 0.7, dry: 0.5, col: [0.2, 0.15, 0.12], seed: 4 });
    P.fill(way('4.35 .42, 4.35 .5, 5.5 .5, 5.5 .42'), { col: 'clay', k: 0.7, pure: true, ink: lerp(1.2, 0.5, on), key: 0.45, body: 0.4 });
    for (const [x, s] of [[4.55, 0.13], [4.88, 0.17], [5.25, 0.12]]) P.fill(cast.keep('jar' + x, () => cast.E(x, 0.5 + s, s, s, 10)), { ...dye('indigo', { ink: 0.3 }), key: 0.55 }); // prettier-ignore
    const joy = sm(1.8, 2.5, u),
      hop = abs(sin(max(0, u - 2.0) * 6.5)) * 0.1 * hump(2.0, 2.2, 3.9, 4.5, u);
    folk(P, 'father', 4.35, -3.0, 2.85, dye, { turn: -1, look: lerp(-0.3, 0.02, joy), arm: 0.4, arm2: 0.2, joy, lean: 0.05 });
    folk(P, 'granny', 2.0, -3.1, 2.55, dye, { look: lerp(-0.42, 0.1, joy), arm: 0.4, arm2: 0.2, joy, lean: 0.06 });
    // the table, bowls, and the lamp that had gone out
    P.fill(way('1.55 -1.9, 1.75 -1.72, 4.95 -1.72, 5.15 -1.9'), { col: 'clay', k: 0.8, pure: true, ink: lerp(1.1, 0.25, on), key: 0.9, body: 0.4 });
    P.fill(way('1.55 -1.9, 1.55 -2.0, 5.15 -2.0, 5.15 -1.9'), { col: 'clay', k: 0.8, pure: true, ink: lerp(1.5, 0.75, on), key: 0.85, body: 0.4 });
    for (const x of [2.45, 4.15]) {
      P.fill(cast.keep('bowl' + x, () => way(`${x - 0.17} -1.62, ${x - 0.1} -1.79, ${x + 0.1} -1.79, ${x + 0.17} -1.62`)), { col: 'white', k: 0.5, ink: lerp(0.7, 0.1, on), key: 1.0, body: 0.5 }); // prettier-ignore
    }
    P.fill(way('3.14 -1.8, 3.2 -1.55, 3.28 -1.5, 3.42 -1.5, 3.5 -1.55, 3.56 -1.8'), { col: 'clay', k: 0.7, pure: true, ink: 0.7, key: 1.05, body: 0.4 });
    cast.flame(P, 3.35, -1.5, 1.5, t, on);
    P.glow(3.35, -1.2, 2.2, 'gold', 0.28 * f);
    // the smallest one stands on his toes at the sill, and jumps
    folk(P, 'girl', 5.0, -2.95 + hop, 1.75, dye, {
      turn: -1,
      look: 0.2 * joy,
      joy,
    });
    // the wall below the window, its frame, the roof over us
    P.fill(way('.55 -4.6, .55 -2.35, 8.6 -2.35, 8.6 -4.6'), { col: 'pale', k: 0.25, pure: true, ink: lerp(0.75, 0.5, on), ink2: 1.2, key: 0.46, body: 0.6 });
    for (const p of ['1.02 -2.5, 1.02 1.45, 1.2 1.45, 1.2 -2.5', '5.7 -2.5, 5.7 1.45, 5.88 1.45, 5.88 -2.5', '.85 1.28, .85 1.46, 6.05 1.46, 6.05 1.28', '.8 -2.5, .8 -2.3, 6.1 -2.3, 6.1 -2.5'])
      P.fill(cast.keep('frame' + p, () => way(p)), { col: 'clay', k: 0.8, pure: true, ink: 0.7, key: 0.8, body: 0.4 }); // prettier-ignore
    P.fill(
      cast.keep('goldroof', () => P.curve(way('-.75 1.75, .3 2.05, 1.4 2.85, 2.2 4.1, 9.4 4.1, 9.4 1.98, 5 1.86, 1.6 1.72'), true, 6)),
      { ink: 0.95, ink2: 0.75, key: 0.7, ...{ body: 0.3 } },
    );
    for (let k = 0; k < 11; k++)
      P.stroke(
        cast.keep('goldtile' + k, () => [
          [2.25 + k * 0.62, 4.0, 0.6],
          [1.75 + k * 0.68, 2.9, 1],
          [0.6 + k * 0.78, 1.95, 0.9],
        ]),
        { w: 0.05, a: 0.55, dry: 0.5, seed: k },
      );
    wellsUp(P, u, -1.4, -2.2, 1.9, 'gold');
    rocketGoesUp(P, u, 'gold', [[-6.3, -1], [-4.6, 0], [-2.8, 0.2], [0.2, -1.5], [3.4, 1.8]]); // prettier-ignore
  },
  // green: the hills, and a child that runs through the grass, faster than the colour
  (P, t, u) => {
    const c = P.cam,
      dye = dyes(1),
      up = sm(3.0, 5.3, u),
      kx = lerp(-4.9, 3.0, sm(0.1, 4.6, u) * 0.55 + 0.45 * ramp(0, 4.6, u)),
      land = cast.keep('greenland', () => P.curve(way('-16 -2.6, -9 -2.5, -5 -2.35, -1 -1.95, 3 -1.55, 6 -1.1, 9 -.9, 16 -.6'), false, 8)),
      g = (x) => heightOf(land, x);
    c.x = lerp(-0.9, 0.5, sm(0, 4, u));
    c.y = lerp(-0.85, 1.55, up);
    c.z = lerp(1.35, 1.02, sm(0.3, 4.8, u));
    P.night(0.2);
    P.grey(0.8 - 0.25 * sm(1, 3, u));
    P.paper();
    P.hue = 0;
    P.flood.push([4.4, -0.55, 15 * sm(0.3, 3.1, u), 1]);
    village2(P, t, u, 1, 2.8, 0.75, 0.5, { people: 1, look: sm(2, 3, u), from: 0.4 });
    // hill before hill, the last ones pale
    for (const [seed, x0, x1, y, h, k, ink] of [
      [31, -11, 2.6, -0.6, 2.0, 0.55, 0.32],
      [37, -14, 1.2, -1.5, 1.8, 0.75, 0.42],
      [41, 4.6, 15, -1.0, 1.9, 0.75, 0.36],
    ])
      cast.hills(P, seed, x0, x1, y, h, { ink, col: 'malachite', k, line: 0.035, lineA: 0.6 });
    // the slope the village stands on
    P.fill(
      cast.keep('greenslope', () => [...stage.P.curve(way('-16 .5, -9 .05, -5 -.05, -2.6 -.5, -.4 -.92, 2.4 -1.1, 6 -1.3'), false, 6), [6, -5], [-16, -5]]),
      { ...dye('malachite', { k: 0.6, ink: 0.04, ink2: 0.35 }), key: 0.3, body: 0.6, rim: 0.12, rimA: 0.2 },
    );
    // a pond, reeds round it
    P.fill(
      cast.keep('greenland1', () => [...land, [16, -8], [-16, -8]]),
      { ...dye('leaf', { k: 0.85, ink: 0.06, ink2: 0.5 }), key: 0.35, body: 0.6, rim: 0.12, rimA: 0.25 },
    );
    P.fill(
      cast.keep('pond', () => P.curve(way('-10 -3.6, -6.4 -3.32, -3.4 -3.45, -2.2 -3.85, -3.6 -4.5, -10 -4.9'), true, 6)),
      { col: 'white', k: 0.5, ink: 0.1, ink2: 0.4, key: 0.5, body: 0.6 },
    );
    glitter(P, -5, -3.6, 5, 0.7, t, 'white', 0.8, 9);
    // grass: it bends where the child runs, and stands up again
    const blades = (y0, y1, n, h, seed, w) => {
      for (let k = 0; k < n; k++) {
        const x = -9 + ((k + cast.rnd(k, seed)) / n) * 19,
          d = cast.rnd(k, seed + 1),
          y = g(x) - lerp(y0, y1, d),
          near = exp(-(((x - kx + 0.5) / 0.75) ** 2)),
          l = h * (0.6 + 0.6 * cast.rnd(k, seed + 2)),
          b = 0.14 + 0.1 * sin(t * 1.7 + x * 0.9) - 0.75 * near * (y1 < 1.2 ? 1 : 0.4);
        P.stroke(
          [
            [x, y, 1],
            [x + b * l * 0.45, y + l * 0.6, 0.9],
            [x + b * l * 1.3, y + l * (1 - 0.35 * near), 0.2],
          ],
          { w, raw: true, dry: 0.25, seed: k, ...dye(k % 3 ? 'malachite' : 'leaf', { k: 0.95 }), a: 0.9 },
        );
      }
    };
    blades(0.0, 0.5, 130, 0.62, 21, 0.05);
    const y = g(kx) - 0.75,
      wk = t * 11;
    folk(P, 'girl', kx, y, 1.6, dye, {
      robe: 'gold',
      sash: 'malachite',
      walk: wk,
      step: 1,
      lean: 0.2,
      look: 0.18 + 0.25 * sm(2.6, 3.4, u),
      arm: 0.6 * sin(wk),
      arm2: -0.6 * sin(wk),
      joy: 0.7,
    });
    blades(0.75, 1.35, 95, 0.85, 25, 0.065);
    // reeds in front of everything
    P.layer(1.35);
    for (let k = 0; k < 26; k++) {
      const x = -11.4 + k * 0.23 + 0.12 * cast.rnd(k, 91) + (k > 15 ? 13.2 : 0),
        l = 2.6 + 1.7 * cast.rnd(k, 92),
        b = 0.25 + 0.12 * sin(t * 1.3 + k * 0.4);
      P.stroke([[x, -6.6, 1], [x + b * 0.5, -6.6 + l * 0.6, 0.9], [x + b * 1.4, -6.6 + l, 0.3]], { w: 0.085, raw: true, dry: 0.2, seed: k, ...dye('malachite') }); // prettier-ignore
      if (k % 3 === 0) P.stroke([[x + b * 0.9, -6.6 + l * 0.8, 1], [x + b * 1.15, -6.6 + l * 0.93, 1]], { w: 0.19, col: [0.42, 0.28, 0.18], k: 0.45, pure: true, dry: 0.1, seed: k }); // prettier-ignore
    }
    P.layer(1);
    wellsUp(P, u, 4.4, -0.6, 1.8, 'malachite');
    rocketGoesUp(P, u, 'malachite', [[-6.4, 0], [-3.6, -0.6], [-1, -0.6], [2.6, 0.2], [6.6, 0.4]]); // prettier-ignore
  },
  // red: lanterns light one another, and under them the lion of the new year gets up and dances
  (P, t, u) => {
    const c = P.cam,
      dye = dyes(2),
      up = sm(3.2, 5.4, u),
      wake = sm(1.0, 1.7, u);
    c.x = lerp(0.9, 0.1, sm(0, 3.6, u));
    c.y = lerp(-0.75, 1.7, up);
    c.z = lerp(1.32, 1.02, sm(0.4, 5, u));
    P.night(0.92);
    P.grey(0.6 - 0.2 * wake);
    P.paper();
    village2(P, t, u, 2, 1.7, 0.05, 0.76, { from: 1.2 });
    P.hue = 0;
    P.flood.push([5.2, -2.4, 13 * sm(0.5, 2.7, u), 1]);
    P.lamps.push([-3.4, 0.9, 3.4, 'vermilion', 0.55 * sm(1.9, 2.5, u)], [3.2, 0.9, 3.4, 'vermilion', 0.55 * sm(1.4, 2.0, u)], [0, -1.6, 3.6, [1, 0.6, 0.3], 0.35 + 0.3 * wake]);
    P.fill(
      cast.keep('redsquare', () => way('-14 -2.35, -6 -2.2, 2 -2.35, 14 -2.15, 14 -9, -14 -9')),
      { ink: 0.75, ink2: 1.6, key: 0.2, body: 0.5, col: 'clay', k: 0.35, pure: true },
    );
    // who stands round
    [
      ['mother', -6.3, 1.75, 1],
      ['father', -5.1, 1.85, 1],
      ['granny', 4.75, 1.65, -1],
      ['girl', 3.85, 1.15, -1],
      ['father', 6.0, 1.9, -1],
      ['mother', 7.1, 1.75, -1],
    ].forEach(([who, x, h, turn], k) => {
      const j = sm(1.3 + k * 0.1, 1.9 + k * 0.1, u);
      folk(P, who, x, -3.0, h, dye, { turn, joy: j, look: 0.12 * j, arm: k % 3 ? 0.15 : lerp(0.15, 2.5 + 0.12 * sin(t * 5 + k), j), robe: ['indigo', 'gold', 'indigo', 'gold', 'malachite', 'rose'][k] }); // prettier-ignore
    });
    // the drum
    const beat = max(0, sin(t * 8.6)) ** 3 * wake;
    folk(P, 'father', -3.85, -3.35, 2.05, dye, { joy: wake, arm: 0.7 + 0.5 * beat, robe: 'gold' });
    P.push(-2.75, -2.95);
    P.fill(cast.keep('drum', () => P.curve(way('-.5 .42, -.62 0, -.45 -.5, .45 -.5, .62 0, .5 .42'), true, 5)), dye('vermilion', { ink: 0.15, ink2: 0.6, key: 0.8, body: 0.4 })); // prettier-ignore
    P.fill(cast.keep('drumskin', () => cast.E(0, 0.42, 0.52, 0.15, 18)), { col: 'pale', k: 0.5, pure: true, ink: 0.05, key: 0.95, body: 0.6 });
    for (let k = -3; k < 4; k++) P.dot(k * 0.15, 0.24 + 0.012 * k * k, 0.03, 0.03, 'gold');
    P.pop();
    newYearLion(P, lerp(0.3, 1.1, sm(1.2, 3.8, u)), -3.55, 1.12, t, dye, { wake, hop: hump(1.7, 1.9, 4.2, 4.8, u) });
    // two strings of lanterns from roof to roof. Each lights the next one
    for (const [j, x0, y0, x1, y1, sag, n, s, from] of [
      [0, 8.8, 1.75, -8.8, 2.05, 1.35, 9, 1.35, 0.9],
      [1, 9.5, 3.75, -9.5, 3.95, 1.0, 13, 1.0, 1.3],
    ]) {
      const at = (v) => [lerp(x0, x1, v), lerp(y0, y1, v) - sag * 4 * v * (1 - v)];
      P.stroke(cast.keep('redstring' + j, () => Array.from({ length: 21 }, (_, k) => [...at(k / 20), 1])), { w: 0.03, raw: true, dry: 0.1, even: 0.3, a: 0.8 }); // prettier-ignore
      for (let k = 0; k < n; k++) {
        const v = (k + 0.5) / n,
          [X, Y] = at(v),
          on = sm(from + v * 1.5, from + 0.25 + v * 1.5, u);
        P.pure = true;
        cast.lantern(P, X, Y - 0.32 * s, s * (1 + 0.16 * hump(0, 0.12, 0.2, 0.5, u - from - v * 1.5)), { col: 'red', k: 0.06 + 0.94 * on, lit: on, sway: 0.07 * sin(t * 1.6 + k * 1.1) }); // prettier-ignore
        P.pure = false;
      }
    }
    wellsUp(P, u, 4.13, -1.9, 2, 'vermilion');
    rocketGoesUp(P, u, 'vermilion', [[-6.4, 0.6], [-3.6, 0.2], [0.6, -0.6], [3.6, 0.2], [6.6, 0.6]], 3.15); // prettier-ignore
  },
  // rose: one tree, and an old woman who has sat under it all winter
  (P, t, u) => {
    const c = P.cam,
      dye = dyes(3),
      up = sm(3.6, 5.4, u),
      open = sm(0.9, 3.3, u),
      joy = sm(2.5, 3.2, u);
    c.x = lerp(1.5, 0.9, sm(0, 4, u));
    c.y = lerp(-0.75, 1.35, up);
    c.z = lerp(1.5, 1.05, sm(0.5, 5.2, u));
    P.night(0.18);
    P.grey(0.5 - 0.2 * sm(1, 3, u));
    P.paper();
    P.hue = 1;
    village2(P, t, u, 3, -4.6, 0.55, 0.5, { people: 1, look: sm(2, 3, u), from: 0.6 });
    P.fill(
      cast.keep('roseridge', () => [...stage.P.curve(way('-2.75 -1.3, -1.9 -.5, -.6 .25, 1.2 .85, 3.4 .82, 6.5 .5, 16 .9'), false, 7), [16, -5], [-2.2, -5]]),
      { col: 'white', k: 0.8, pure: true, ink: 0.08, ink2: 0.3, key: 0.3, body: 0.6, rim: 0.1, rimA: 0.2 },
    );
    P.fill(
      cast.keep('roseland', () => [...stage.P.curve(way('-16 -.75, -9 -.85, -5 -.95, -2 -1.45, 1 -2.05, 4 -2.25, 8 -1.9, 16 -1.7'), false, 8), [16, -9], [-16, -9]]),
      { col: 'white', k: 0.8, pure: true, ink: 0.04, ink2: 0.5, key: 0.35, body: 0.6, rim: 0.1, rimA: 0.2 },
    );
    // old snow, first grass in it
    for (let k = 0; k < 34; k++) {
      const x = -6 + cast.rnd(k, 101) * 15,
        y = -2.6 - cast.rnd(k, 102) * 2.0;
      P.stroke([[x, y, 1], [x + 0.05, y + 0.12, 0.8], [x + 0.14 + 0.03 * sin(t + k), y + 0.22, 0.3]], { w: 0.04, raw: true, ...dye('malachite'), a: 0.8, seed: k }); // prettier-ignore
    }
    // the tree: first the colour climbs, then it opens, flower after flower
    nearPlum(P, 4.4, -3.5, 1.32, open, t);
    // her bench, and her cup
    P.push(-1.0, 0);
    P.fill(way('-1.5 -2.72, -1.4 -2.56, 1.65 -2.56, 1.55 -2.72'), { col: 'clay', k: 0.8, pure: true, ink: 0.35, key: 0.7, body: 0.5 });
    for (const x of [-1.2, 1.25]) P.fill(cast.keep('benchleg' + x, () => stick(x, -3.55, x, -2.7, 0.15)), { col: 'clay', k: 0.8, pure: true, ink: 0.75, key: 0.66, body: 0.4 }); // prettier-ignore
    P.push(1.2, -2.66);
    P.fill(cast.keep('hercup', () => way('-.14 .36, -.1 .1, .1 .1, .14 .36')), dye('gold', { ink: 0.15, key: 0.95, body: 0.5 }));
    for (let k = 0; k < 2; k++) P.stroke([[0, 0.42, 0.5], [0.05 * sin(t * 1.6 + k), 0.62, 1], [-0.04 * sin(t * 1.3 + k), 0.86, 0.3]], { w: 0.03, a: 0.3, dry: 0.6, seed: k }); // prettier-ignore
    P.pop();
    // she sits: the robe over her knees, two shoes in the snow
    P.push(-0.35, -3.0);
    const skirt = dye('malachite', { ink: 0.04, ink2: 0.36, key: 0.66, body: 0.6, rim: 0.05, rimA: 0.3, soft: true });
    for (const [X, q] of [[0.52, 0.5], [0.86, 0.35]]) P.fill(way(`${X - 0.16} -.36, ${X + 0.04} -.34, ${X + 0.3} -.48, ${X + 0.3} -.57, ${X - 0.16} -.57`), { ink: 1.1 * q + 0.5, key: 0.6, body: 0.3, soft: true }); // prettier-ignore
    folk(P, 'granny', 0, 0, 2.35, dye, {
      robe: 'malachite',
      sits: true,
      look: lerp(-0.34, 0.34, sm(1.5, 2.5, u)),
      arm: 0.75,
      arm2: 0.65,
      joy,
      blink: 1,
      lean: 0.05,
    });
    P.fill(way('-.4 .5, -.34 .8, .1 .92, .74 .86, .98 .7, 1.02 .4, .98 -.36, .7 -.42, .38 -.38, .42 .1, .36 .4, 0 .42'), skirt);
    for (const l of ['.0 .76 .4, .45 .72 1, .78 .62 .5', '.82 .6 .5, .84 .2 1, .8 -.3 .6', '.62 .5 .4, .62 .1 1, .58 -.3 .5']) P.stroke(way(l), { w: 0.035, a: 0.45, dry: 0.4, seed: l.length }); // prettier-ignore
    P.stroke(way('.38 -.33 .8, .7 -.37 1, .97 -.31 .8'), { w: 0.06, dry: 0.15, ...dye('gold', { ink: 0 }) });
    P.pop();
    P.pop();
    wellsUp(P, u, -3, -0.75, 1.4, 'rose');
    // petals
    const petal = cast.keep('petal1', () => P.curve(way('0 -.09, .07 0, .045 .08, 0 .055, -.045 .08, -.07 0'), true, 3));
    for (let k = 0; k < 44; k++) {
      const at = 1.7 + cast.rnd(k, 111) * 3.2,
        v = (u - at) / 3.2;
      if (v <= 0 || v > 1) continue;
      P.push(0.4 + cast.rnd(k, 112) * 6.6 - v * 1.9 + 0.25 * sin(t * 1.8 + k), 2.1 - v * 5.4 + cast.rnd(k, 113), t * 1.5 + k, 0.75 + 0.5 * cast.rnd(k, 114), 0.75 * cos(t * 2 + k) + 0.05);
      P.fill(petal, { col: 'rose', pure: true, k: 0.9, ink: 0, key: 0.95, body: 0.3 });
      P.pop();
    }
    rocketGoesUp(P, u, 'rose', [[-5.8, 0.4], [-3.4, 0.4], [0.2, 0.6], [3.4, 1.2], [6.2, 0.8]], 3.3); // prettier-ignore
  },
  // blue: water, cloth on a line, roofs, and at last the evening sky
  (P, t, u) => {
    const c = P.cam,
      dye = dyes(4),
      up = sm(3.4, 5.5, u),
      dusk = sm(2.2, 4.8, u);
    c.x = lerp(-1.2, 0.2, sm(0, 4.4, u));
    c.y = lerp(-0.8, 1.6, up);
    c.z = lerp(1.38, 1.02, sm(0.4, 5.0, u));
    P.night(lerp(0.1, 0.8, dusk));
    P.grey(0.25 * (1 - dusk));
    P.paper(0.12 * dusk);
    P.hue = 0;
    P.flood.push([3.8, -1.9, 16 * sm(0.3, 3.2, u), 1]);
    P.fill(way('-18 -1.5, -18 20, 18 20, 18 -1.5'), { col: 'indigo', k: 1, pure: true, a: 0.8 * sm(1.3, 3.6, u) * (1 - 0.4 * dusk), key: 0, body: 0 });
    village2(P, t, u, 4, 1.4, 0.1, 0.74, { people: 1, look: sm(2.4, 3.4, u), from: 0.7 });
    // the canal, down from the crack to us
    P.fill(
      cast.keep('blueland', () => way('-14 -2.1, -4 -2.05, 3 -1.95, 14 -1.7, 14 -9, -14 -9')),
      { col: 'clay', k: 0.45, pure: true, ink: 0.2, ink2: 0.8, key: 0.2, body: 0.6 },
    );
    P.fill(
      cast.keep('canal', () => P.curve(way('3.66 -1.93, 3.98 -1.93, 4.45 -2.3, 5.6 -2.65, 6.2 -3.2, 6.0 -3.9, 6.6 -5, 8.5 -6.5, 1.6 -6.5, 2.8 -4.9, 3.7 -4.0, 4.1 -3.35, 3.95 -2.75, 3.62 -2.3'), true, 6)),
      dye('indigo', { k: 0.8, ink: 0.06, ink2: 0.2, key: 0.4, body: 0.7, rim: 0.12, rimA: 0.35 }),
    );
    glitter(P, 4.9, -2.8, 1.9, 1.8, t, 'white', 0.8, 16);
    // a boat comes down on it
    const bu = ramp(0, 5.4, u),
      bx = lerp(4.75, 4.95, bu),
      by = lerp(-2.6, -3.7, bu),
      bs = lerp(0.5, 0.92, bu);
    P.push(bx, by, 0.03 * sin(t * 1.7), bs);
    folk(P, 'father', 0.7, 0.02, 1.5, dye, { turn: -1, robe: 'gold', look: 0.2 * sm(2, 3, u), joy: sm(2, 3, u) });
    P.fill(HULL, { ink: 0.6, ink2: 1.1, key: 0.9, col: 'clay', k: 0.7, pure: true, soft: true });
    P.pop();
    // the drying place on the roof next to us
    P.fill(
      cast.keep('deck', () => way('-14 -3.35, 1.2 -3.35, 1.0 -3.6, -14 -3.6')),
      { col: 'clay', k: 0.8, pure: true, ink: 0.35, key: 0.7, body: 0.5 },
    );
    P.fill(
      cast.keep('deckroof', () => way('-14 -3.6, 1.0 -3.6, 1.7 -4.6, 2.9 -5.6, -14 -5.6')),
      dye('indigo', { k: 0.75, ink: 0.5, ink2: 0.75, key: 0.6, body: 0.5 }),
    );
    for (let k = 0; k < 17; k++) P.stroke([[-9.5 + k * 0.66, -3.68, 0.7], [-9.6 + k * 0.72, -4.4, 1], [-9.8 + k * 0.8, -5.6, 1]], { w: 0.05, a: 0.5, dry: 0.5, seed: k }); // prettier-ignore
    for (const x of [-7.6, 0.35]) P.fill(cast.keep('dryer' + x, () => stick(x, -3.4, x + 0.05, 0.35, 0.13)), { col: 'clay', k: 0.8, pure: true, ink: 0.45, key: 0.75, body: 0.5 }); // prettier-ignore
    const line = (x) => 0.2 - 0.3 * (1 - ((x + 3.6) / 4) ** 2),
      peep = sm(2.3, 2.9, u);
    // somebody small hides behind the second cloth
    folk(P, 'girl', -2.35 + 0.5 * peep, -3.36 + 0.09 * abs(sin(t * 7)) * peep, 1.5, dye, { joy: 1, look: 0.25 * peep, robe: 'gold', arm: 0.3 });
    [-6.75, -4.75, -2.95].forEach((x0, k) => {
      const w = [1.6, 1.45, 1.6][k],
        n = 9,
        wind = 0.1 + 0.2 * sm(0.6, 2, u) + (k === 2 ? 0.75 * peep : 0),
        up1 = [],
        down = [];
      for (let i = 0; i <= n; i++) {
        const v = i / n,
          x = x0 + v * w;
        up1.push([x, line(x)]);
        down.unshift([x + wind * (0.8 + 0.35 * sin(t * 2.4 + v * 3 + k)), line(x) - 2.35 + 0.12 * sin(t * 2.4 + v * 5 + k) + 0.9 * wind * wind]);
      }
      P.fill([...up1, [up1[n][0] + wind * 0.45, line(x0 + w) - 1.2], ...down, [x0 + wind * 0.45, line(x0) - 1.2]], dye('indigo', { k: [0.95, 0.7, 0.9][k], ink: 0.02, ink2: 0.16, key: 0.85, body: 0.5, rim: 0.08, rimA: 0.2 })); // prettier-ignore
      for (let i = 1; i < 5; i++) {
        const x = x0 + (i / 5) * w;
        P.stroke([[x, line(x) - 0.12, 0.5], [x + wind * 0.4 + 0.05 * sin(t * 2.4 + i), line(x) - 1.2, 1], [x + wind * 0.95, line(x) - 2.1, 0.4]], { w: 0.035, a: 0.35, dry: 0.5, seed: i + k * 7 }); // prettier-ignore
      }
    });
    P.stroke(cast.keep('dryline', () => Array.from({ length: 13 }, (_, k) => [-7.6 + (k / 12) * 8, line(-7.6 + (k / 12) * 8), 1])), { w: 0.035, raw: true, dry: 0.1, even: 0.2 }); // prettier-ignore
    folk(P, 'mother', -0.55, -3.4, 2.35, dye, { turn: -1, look: lerp(0.05, 0.3, sm(1.8, 2.8, u)), arm: lerp(2.35, 0.3, sm(1.8, 2.6, u)), joy: sm(2.2, 2.9, u), robe: 'rose' });
    wellsUp(P, u, 3.8, -1.9, 2, 'indigo');
    rocketGoesUp(P, u, 'indigo', [[-6.2, 0.4], [-3.4, 0.2], [0.8, 0], [3.8, -0.6], [6.8, 0.2]], 3.3); // prettier-ignore
  },
];
// a plum tree one stands under: boughs that branch four times, and buds on all that is thin
const PLUMTREE = (() => {
  const wood = [],
    buds = [],
    grow = (x, y, a, l, w, deep, id) => {
      const p = [[x, y, 1]];
      for (let k = 1; k < 5; k++) {
        const b = a + (cast.rnd(id * 5 + k, 151) - 0.5) * 0.9;
        p.push([p[k - 1][0] + (cos(b) * l) / 4, p[k - 1][1] + (sin(b) * l) / 4, 1 - k * 0.13]);
      }
      wood.push([p, w, deep]);
      if (deep > 1) for (let k = 0; k < 5 + deep; k++) {
        const q = p[1 + ((k + id) % 4)];
        buds.push([q[0] + (cast.rnd(k, id) - 0.5) * 0.24, q[1] + (cast.rnd(k, id + 40) - 0.4) * 0.22, 0.065 + 0.055 * cast.rnd(k, id + 80), cast.rnd(k + id * 3, 5)]);
      }
      if (deep < 4) for (const [k, s] of [[2, 1], [3, -1], [4, 1]]) if (deep < 3 || k > 2) grow(p[k][0], p[k][1], clamp(a + s * (id % 2 ? 1 : -1) * (0.35 + 0.5 * cast.rnd(id + k, 152)), 0.05, 3.1), l * (0.5 + 0.2 * cast.rnd(id + k, 153)), w * 0.52, deep + 1, id * 3 + k); // prettier-ignore
    };
  wood.push([way('0 -.5 1.2, .04 -.25 1.15, 0 .3 1.05, .12 .8 .95, -.02 1.3 .85, .05 1.75 .6'), 0.62, 0]);
  for (const p of ['-.1 -.1 1, -.25 -.42 .9, -.6 -.6 .6, -1.05 -.66 .1', '.12 -.1 1, .3 -.42 .9, .62 -.58 .6, 1.0 -.62 .1', '0 -.2 1.2, .02 -.5 1, .16 -.78 .1']) wood.push([way(p), 0.36, 0]);
  grow(0.0, 1.15, 2.2, 2.2, 0.32, 1, 1);
  grow(0.05, 1.35, 0.55, 2.2, 0.32, 1, 2);
  grow(0.03, 1.65, 1.7, 1.9, 0.3, 1, 4);
  return { wood, buds };
})();
const FLOWER = Array.from({ length: 25 }, (_, k) => {
  const a = (k / 25) * TAU,
    r = 0.62 + 0.38 * abs(cos(a * 2.5));
  return [cos(a) * r, sin(a) * r];
});
function nearPlum(P, x, y, s, open, t) {
  P.push(x, y, 0, s);
  PLUMTREE.wood.forEach(([p, w, deep], k) => P.stroke(p, { w, dry: deep ? 0.35 : 0.5, seed: k + 3, col: [0.2, 0.15, 0.17], k: 1, pure: true }));
  for (const [bx, by, r, at] of PLUMTREE.buds) {
    const q = sm(at * 0.75, at * 0.75 + 0.25, open);
    if (q <= 0) continue;
    P.push(bx + 0.012 * sin(t * 1.3 + bx * 3), by, at * 6, r * (0.35 + 0.75 * q));
    P.fill(FLOWER, { col: at > 0.72 ? [0.98, 0.74, 0.8] : at < 0.2 ? [0.8, 0.24, 0.42] : 'rose', k: 0.95, pure: true, ink: 0, key: 0.62, body: 0.3 });
    if (r > 0.085) P.dot(0, 0, 0.2, 0.2, 'gold', 0.9 * q);
    P.pop();
  }
  P.pop();
}
// the lion of the new year: a head of paper, a cloth, two dancers under it. wake: 0 it lies there, 1 it stands; hop: how high it jumps
function newYearLion(P, x, y, s, t, dye, { wake = 1, hop = 0 }) {
  const q = t * 4.3,
    b = hop * abs(sin(q)) * 0.34,
    b2 = hop * abs(sin(q - 0.7)) * 0.3,
    tall = wake < 1 ? 0.32 + 0.78 * wake - 0.1 * wake * wake : 1;
  P.push(x, y, 0, s, s * tall);
  for (const [X, e, h] of [[0.55, 0, b], [0.2, 2.6, b], [-1.25, 1.2, b2], [-1.6, 3.9, b2]]) {
    P.push(X, 0.75 + h, 0.35 * hop * sin(q * 2 + e));
    P.fill(cast.keep('lionleg', () => way('-.15 .1, .16 .1, .13 -.55, .27 -.75, -.12 -.75, -.13 -.5')), dye('gold', { ink: 0.12, ink2: 0.6, key: 0.62, body: 0.5 })); // prettier-ignore
    P.stroke(way('-.15 -.32 1, 0 -.36 1, .15 -.32 1'), { w: 0.12, dry: 0.5, ...dye('vermilion') });
    P.pop();
  }
  // the cloth
  const cloth = P.curve([[0.6, 1.75 + b], [0.05, 1.85 + b], [-0.6, 1.5 + (b + b2) / 2], [-1.25, 1.75 + b2], [-1.8, 1.45 + b2], [-2.1, 0.8 + b2], [-1.5, 0.62 + b2], [-0.6, 0.5 + (b + b2) / 2], [0.25, 0.62 + b], [0.75, 0.9 + b]], true, 4); // prettier-ignore
  P.fill(cloth, dye('vermilion', { ink: 0.02, ink2: 0.3, key: 0.8, body: 0.5, rim: 0.12, rimA: 0.3 }));
  for (let k = 0; k < 13; k++) {
    const v = k / 12,
      X = lerp(-2.0, 0.4, v),
      Y = lerp(0.74 + b2, 0.62 + b, v) - 0.1 * sin(PI * v);
    P.stroke([[X, Y + 0.05, 1], [X - 0.06 + 0.05 * sin(q + k), Y - 0.24, 0.5]], { w: 0.19, dry: 0.15, seed: k, ...dye(k % 2 ? 'gold' : 'white', { pure: true }) }); // prettier-ignore
  }
  for (const [X, Y, r] of [[-0.2, 1.4 + b * 0.8, 0.13], [-0.75, 1.15 + (b + b2) / 2, 0.12], [-1.3, 1.35 + b2, 0.13]])
    P.fill(cast.keep('liondot' + X, () => cast.E(0, 0, r, r, 10)).map((p) => [p[0] + X, p[1] + Y]), dye('gold', { ink: 0, key: 0.95, body: 0.3 })); // prettier-ignore
  P.stroke([[-2.05, 1.0 + b2, 1], [-2.45, 1.35 + b2 + 0.15 * sin(q * 2), 0.9], [-2.4, 1.75 + b2, 0.4]], { w: 0.2, dry: 0.5, seed: 4, ...dye('gold') }); // prettier-ignore
  // the head: it shakes, its mouth claps
  P.push(0.95, 1.4 + b * 1.25, 0.16 * hop * sin(q * 2 + 0.6) - 0.25 * (1 - wake), 1.12);
  for (let k = 0; k < 17; k++) {
    const a = 1.2 + k * 0.24;
    P.stroke([[cos(a) * 0.4, sin(a) * 0.45, 1], [cos(a + 0.1) * 0.75, sin(a + 0.1) * 0.78, 1], [cos(a) * (0.98 + 0.06 * sin(q * 2 + k)), sin(a) * 1.0, 0.5]], { w: 0.27, dry: 0.12, seed: k, ...dye(k % 2 ? 'gold' : 'white', { pure: true }) }); // prettier-ignore
  }
  const bite = 0.12 + 0.3 * max(0, sin(q * 2)) * hop;
  P.push(0.1, -0.22, -bite);
  P.fill(cast.keep('lionjaw', () => P.curve(way('-.3 .08, .62 .08, .82 .0, .7 -.24, .2 -.38, -.25 -.24'), true, 4)), dye('vermilion', { ink: 0.2, ink2: 0.45, key: 0.9, body: 0.5 })); // prettier-ignore
  P.fill(way('0 .06, .68 .06, .6 -.06, .1 -.08'), { col: 'white', k: 0.8, pure: true, ink: 0, key: 1.1, body: 0.4 });
  P.pop();
  P.fill(cast.keep('lionhead', () => P.curve(way('-.45 -.3, -.58 .15, -.42 .62, 0 .84, .42 .74, .62 .42, .8 .32, .92 .14, .86 -.06, .5 -.12, 0 -.2'), true, 5)), dye('vermilion', { ink: 0.02, ink2: 0.16, key: 0.98, body: 0.5, rim: 0.08, rimA: 0.3 })); // prettier-ignore
  P.fill(way('.0 -.17, .82 -.07, .8 .02, .0 -.06'), { col: 'white', k: 0.8, pure: true, ink: 0, key: 1.15, body: 0.4 });
  P.stroke(way('.6 .36 .6, .74 .47 1, .88 .34 .8'), { w: 0.1, dry: 0.2, ...dye('gold') });
  // the eye: he paints it last, then the lion lives
  P.fill(cast.keep('lioneye', () => cast.E(0.24, 0.32, 0.19, 0.2, 16)), { col: 'white', k: 0.9, pure: true, ink: 0, key: 1.2, body: 0.5 });
  if (wake > 0.5) P.fill(cast.keep('lionpupil', () => cast.E(0.29, 0.31, 0.09, 0.1, 12)), { ink: 2, key: 0, body: 0 });
  P.stroke(way('-.02 .5 .5, .2 .66 1.2, .5 .56 .6'), { w: 0.13, dry: 0.2, ...dye('gold') });
  P.fill(cast.keep('lionhorn', () => way('-.12 .74, .02 1.12, .14 .74')), dye('gold', { ink: 0.05, key: 1.1, body: 0.4 }));
  P.fill(cast.keep('lionear', () => P.curve(way('-.42 .5, -.72 .74, -.78 .46, -.5 .28'), true, 4)), dye('vermilion', { ink: 0.2, key: 1.1, body: 0.4 }));
  P.pop();
  P.pop();
}

// and is named
const backSay = (t0, name, dark, at = [0.5, 0.13], till = BACKLEN - 0.2) => [t0 + 0.8, t0 + till, name + ' came back to the world.', { at, dark }];
const backCue = (t0) => [t0, () => (emit('taletheme', { who: 'master', len: 4 }), snd.play('chime', { v: 0.6 }))];
// smoke that rises from a point and thins out
const smokes = (P, x, y, h, t, a = 0.35, seed = 1) => {
  for (let k = 0; k < 2; k++)
    P.stroke(
      Array.from({ length: 7 }, (_, i) => [x + (0.05 + i * 0.035) * sin(t * 0.9 + i * 0.9 + k * 2 + seed), y + (i / 6) * h * (1 - 0.25 * k), 0.5 + i * 0.22]),
      { w: 0.05, a: a * (1 - 0.4 * k), dry: 0.85, seed: seed + k, col: [0.75, 0.72, 0.7] },
    );
};
// dust or snow that hangs in the light: n points round x, y
const motes = (P, x, y, w, h, t, n, col, a = 0.7) => {
  for (let k = 0; k < n; k++) {
    const v = (cast.rnd(k, 121) + t * (0.02 + 0.03 * cast.rnd(k, 122))) % 1;
    P.dot(x + (cast.rnd(k, 123) - 0.5) * w + 0.25 * sin(t * 0.5 + k), y + (v - 0.5) * h, 0.018, 0.018, col, a * sin(PI * v) * (0.5 + 0.5 * sin(t * 1.3 + k)));
  }
};

// the master at his table: he paints faces on small clay soldiers. eye(k): how bright the eyes of number k are
function workshop(P, t, eye) {
  P.lamps.push([1.5, 0.2, 4.2, 'fire', 0.5]);
  P.fill(way('-.6 -1.25, -.6 -1.08, 4.3 -1.08, 4.3 -1.25'), { col: 'clay', ink: 0.5, key: 0.8 });
  for (const x of [-0.3, 4]) P.fill(cast.keep('leg' + x, () => stick(x, -2.6, x, -1.25, 0.14)), { col: 'clay', ink: 0.7, key: 0.7 }); // prettier-ignore
  const h = cast.old(P, -0.95, -2.55, 2.75, { hatOn: 0, arm: 1.78 + 0.03 * sin(t * 5), arm2: 0.1, lean: 0.1, look: -0.1, mood: 'calm', gaze: [0.35, 0.1] });
  for (let k = 0; k < 5; k++) cast.clay(P, 0.35 + k * 0.82, -1.08, 1.35, { spear: false, ink: 0.3, eye: k ? eye(k) : 0, key: 0.85 });
  P.fill(thickLine([[h[1][0] - 0.05, h[1][1] - 0.04, 1], [0.27, 0.0, 0.6]], 0.045), { ink: 1.3, key: 1, body: 0 }); // prettier-ignore
  cast.lamp(P, 4.05, -0.97, 0.7, t, 1);
}

// ── 1: the mark
const PIT_BACK = 10.6;
tales['after-pit'] = {
  title: 'The mark',
  mood: 'find',
  len: PIT_BACK + BACKLEN,
  say: [
    [4.7, 7.3, 'This is my master’s mark!', { at: [0.19, 0.13], dark: true }],
    [8.1, 10.5, 'He had made them all,|winter after winter.', { get at() { return phone.up ? [0.5, 0.82] : [0.6, 0.77]; }, get dark() { return phone.up; } }],
    backSay(PIT_BACK, 'Gold', true, [0.23, 0.12]),
  ],
  cues: [
    [2.5, () => snd.play('eye', { v: 0.4 })],
    [4.4, () => emit('taletheme', { who: 'master', len: 5 })],
    [8.0, () => snd.play('brush', { v: 0.6, r: 1.5 })],
    backCue(PIT_BACK),
  ],
  draw(P, t) {
    if (t >= PIT_BACK) comesBack[0](P, t, t - PIT_BACK);
    else if (t < 3.2) this.among(P, t);
    else if (t < 6.1) this.turned(P, t);
    else if (t < 7.75) this.knows(P, t);
    else this.made(P, t);
    sinks(P);
    inkCut(P, t, 3.2);
    inkCut(P, t, 7.75);
    inkCut(P, t, PIT_BACK, { ink: 1.6 });
  },
  // it is quiet. Among the broken the last embers go out
  among(P, t) {
    const c = P.cam,
      near = sm(0.4, 3.2, t),
      f = 1 + 0.04 * sin(t * 7) + 0.03 * sin(t * 11.3),
      take = sm(1.7, 2.6, t);
    c.x = lerp(0.6, 0.1, near);
    c.y = lerp(-0.7, -1.15, near);
    c.z = lerp(1.18, 1.6, near);
    P.night(1);
    overAll(P, { ink: 0.75, ink2: 1.25 });
    P.lamps.push([1.3, -1.0, 4.4, [1, 0.6, 0.26], 0.85 * f], [1.3, -1.2, 1.3, 'fire', 0.6 * f]);
    // far behind stand those who never woke
    P.layer(0.5);
    for (let k = 0; k < 17; k++) cast.speck(P, -9 + k * 1.15 + 0.4 * cast.rnd(k, 3), -1.05 + 0.1 * cast.rnd(k, 4), 1.45 + 0.2 * cast.rnd(k, 5), 0.95, 0, 0.4);
    P.layer(1);
    P.fill(
      cast.keep('pitfloor', () => P.curve(way('-16 -1.5, -8 -1.35, -2 -1.55, 4 -1.4, 10 -1.5, 16 -1.3'), false, 6).concat(way('16 -9, -16 -9'))),
      { ink: 0.8, ink2: 1.5, key: 0.15, body: 0.7, col: 'clay', k: 0.3 },
    );
    cast.rubble(P, -9, 9, -1.95, { n: 30, seed: 3, lit: [1.3, -1.2, 5, 0.6], eyes: 0.6 * (1 - sm(0.3, 2.6, t)), t });
    cast.thing(P, 'shard', 1.0, -2.72, 0.55, t, { flip: 1, turn: 0.2 });
    cast.kid(P, -0.3, -2.75, 2.35, {
      won: wonBy(0),
      kneel: 1,
      crouch: 0.5,
      look: lerp(-0.2, -0.42, take),
      lean: lerp(0.08, 0.2, take),
      arm: lerp(0.4, 0.8, take),
      arm2: 0.2,
      wind: 0.05,
      mood: 'tired',
      gaze: [0.8, -2.7],
      t: t * 0.5,
    });
    P.fill(stick(1.42, -2.7, 1.36, -1.2, 0.05), { col: [0.4, 0.26, 0.14], key: 0.4, body: 0 });
    cast.sizzle(P, 1.36, -1.15, 0.2, t);
    smokes(P, 1.4, -0.9, 2.6, t, 0.3);
    cast.rubble(P, -9, 9, -3.6, { n: 15, seed: 8, lit: [1.3, -1.2, 5, 0.5], eyes: 0, t });
  },
  // near: a piece of armour turns over in the light
  turned(P, t) {
    const c = P.cam,
      k = sm(3.75, 4.65, t),
      shine = sm(4.6, 5.7, t),
      f = 1 + 0.04 * sin(t * 7) + 0.03 * sin(t * 11.3);
    c.x = 0;
    c.y = -0.1;
    c.z = lerp(1.0, 1.16, sm(3.2, 6.1, t));
    P.night(1);
    overAll(P, { ink: 0.95, ink2: 1.3 });
    // the light goes over it from one side to the other
    P.lamps.push([lerp(4.0, 1.2, shine), 1.2, 5.2, [1, 0.62, 0.28], 0.75 * f], [0, -0.3, 2.2, 'gold', 0.5 * shine]);
    P.soft(0, -0.9, 6, 2.6, [0.5, 0.3, 0.18], 0.45, { how: 'add', pure: true }); // the ground in the light
    motes(P, 0, 1, 12, 7, t, 26, 'gold', 0.6);
    P.soft(0.1, -0.95, 2.1, 1.1, 'ink', 0.8, { how: 'over' });
    cast.thing(P, 'shard', 0, -0.4 + 0.8 * sin(PI * k), 3.6, t, { flip: cos(PI * k), turn: 1.5, light: shine });
    // one ray runs round the ring
    const a = 1.8 + shine * TAU;
    if (shine > 0 && shine < 1) P.glow(cos(a) * 0.65, -0.4 + sin(a) * 0.65, 0.6, 'gold', 0.9);
  },
  // he understands
  knows(P, t) {
    const c = P.cam,
      up = sm(6.6, 7.3, t);
    c.x = lerp(0.25, 0, sm(6.1, 7.7, t));
    c.y = 0.1;
    c.z = lerp(1.0, 1.1, sm(6.1, 7.7, t));
    P.night(1);
    overAll(P, { ink: 0.95, ink2: 1.25 });
    P.lamps.push([1.4, -2.6, 5.2, [1, 0.66, 0.28], 0.8]);
    motes(P, 1, 0.5, 12, 7, t, 22, 'gold', 0.6);
    cast.close(P, 'kid', -0.4, 0.1, 3.2, {
      won: wonBy(0),
      mood: ['calm', 'wonder', sm(6.15, 6.75, t)],
      gaze: [lerp(1.6, 4.4, up), lerp(-3.6, 1.3, up)],
      lit: [1, 'gold', 0.8],
      blink: hump(6.3, 6.38, 6.42, 6.52, t),
      t,
    });
    P.glow(1.5, -3.2, 3, 'gold', 0.35);
  },
  // and sees him as he was: at his table, in winter
  made(P, t) {
    const c = P.cam,
      s = t - 7.75,
      near = sm(0, 2.85, s);
    c.x = lerp(0.5, 0.75, near);
    c.y = lerp(-0.35, -0.55, near);
    c.z = lerp(1.55, 2.05, near);
    P.night(0.62);
    P.layer(1);
    cast.workshop(P, { winter: 1, evening: 1, t });
    P.lamps.push([4.0, -0.7, 3.6, 'fire', 0.5]);
    workshop(P, t, (k) => sm(0.5 + (4 - k) * 0.35, 0.8 + (4 - k) * 0.35, s));
  },
};

// ── 2: the hills were painted
const board = (p) => stage.P.curve(way(p), false, 6),
  BOARD_A = board('-2.6 0, -2.35 .7, -1.7 1.55, -.9 2.5, -.2 3.05, .45 2.85, 1.05 2.05, 1.7 1.2, 2.3 .6, 2.6 0'),
  BOARD_B = board('-2.1 0, -1.6 .8, -.9 1.5, -.3 1.8, .4 1.55, 1.1 .95, 1.7 .4, 2.1 0'),
  // a finger each: which way, how far from the palm, how long
  HANDPRINT = [[-0.62, 0.155, 0.085], [-0.21, 0.19, 0.105], [0.13, 0.195, 0.107], [0.47, 0.175, 0.095], [1.25, 0.135, 0.08]]; // prettier-ignore
// a child's hand in ink: one plain shape
function handprint(P, x, y, s) {
  const ink = { col: [0.07, 0.08, 0.13], k: 1, pure: true, ink: 0, key: 0, body: 0, soft: true, flat: true };
  P.push(x, y, 0.12, s);
  P.fill(cast.keep('printpalm', () => cast.E(0, -0.005, 0.105, 0.11, 20)), ink); // prettier-ignore
  for (const [a, l, r] of HANDPRINT) {
    P.push(0, 0, -a);
    P.fill(cast.keep('printfinger' + a, () => cast.E(0, l, 0.034, r, 14)), ink); // prettier-ignore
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
// a hill of the stage from its good side: washes of blue and green, folds of ink, a line of gold; a stick holds it
function paintedHill(P, x, y, s, k, p, o = {}) {
  P.push(x, y, o.turn || 0, s);
  const wide = p === BOARD_A ? 2.6 : 2.1,
    high = p === BOARD_A ? 1.9 : 1.05;
  // what holds it up: a stick on each side, a foot, and the bare edge of the wood
  for (const q of [-1, 1]) P.fill(cast.keep(['hillstrut', p === BOARD_A, q].join(), () => stick(q * (wide + 0.35), -0.3, q * wide * 0.42, high, 0.13)), { col: [0.72, 0.52, 0.34], ink: 0.25, key: 0.45, body: 0.5 }); // prettier-ignore
  P.fill(cast.keep('hilledge' + (p === BOARD_A), () => p.map(([a, b]) => [a * 1.03 + 0.05, b + 0.05]).concat([[wide + 0.1, -0.12], [-wide + 0.02, -0.12]])), { col: [0.78, 0.58, 0.38], ink: 0.05, ink2: 0.3, key: 0.55, body: 0.5 }); // prettier-ignore
  P.fill(p, { col: 'malachite', k: 0.8, ink: 0.0, ink2: 0.45, key: 0.62, body: 0.7, rim: 0.1, rimA: 0.35 });
  P.fill(p, { col: 'indigo', k: 0.75, a: 0.75, a2: 0, ink: 0.05, key: 0.62, body: 0.7 });
  for (let j = 0; j < 5; j++) {
    const X = -1.45 + j * 0.55 + 0.1 * cast.rnd(j, k),
      top = (p === BOARD_A ? 2.55 : 1.45) - abs(X + 0.15) * 1.05;
    P.stroke([[X, top, 0.4], [X + 0.12, top * 0.68, 1], [X - 0.06, top * 0.4, 0.8], [X + 0.1, top * 0.18, 0.2]], { w: 0.11, a: 0.5, dry: 0.75, seed: j + k, col: [0.05, 0.16, 0.2], k: 1 }); // prettier-ignore
  }
  P.pop();
}
const RIVER_BACK = 11.2;
tales['after-river'] = {
  title: 'Painted hills',
  mood: 'find',
  len: RIVER_BACK + BACKLEN,
  say: [
    [3.4, 6.1, 'The hills down here were only painted.', { at: [0.5, 0.1], dark: true }],
    [8.7, 11.0, 'A child had been playing here.', { at: [0.22, 0.1], dark: true }],
    backSay(RIVER_BACK, 'Green', false, [0.26, 0.11]),
  ],
  cues: [
    [2.2, () => snd.play('paperfold', { v: 0.7 })],
    [2.6, () => snd.play('paperfold', { v: 0.5 })],
    [8.0, () => (snd.play('eye', { v: 0.6 }), emit('taletheme', { who: 'emperor', len: 4 }))],
    backCue(RIVER_BACK),
  ],
  draw(P, t) {
    if (t >= RIVER_BACK) comesBack[1](P, t, t - RIVER_BACK);
    else if (t < 6.3) this.front(P, t);
    else if (t < 8.0) this.behind(P, t);
    else this.hand(P, t);
    sinks(P, t < RIVER_BACK ? 1.8 : 0.75, t < RIVER_BACK ? 'ink' : 'malachite');
    inkCut(P, t, 6.3);
    inkCut(P, t, RIVER_BACK, { ink: 1.2 });
  },
  // a mild night among green hills. He leans on one, and it gives way: it is a board. We go back until we see the whole stage
  front(P, t) {
    const c = P.cam,
      back = sm(2.3, 5.4, t),
      nudge = 0.035 * hump(2.15, 2.3, 2.3, 2.75, t) * sin(t * 22) + 0.03 * sm(2.1, 2.3, t),
      kx = lerp(-3.6, -1.35, sm(-0.8, 1.6, t));
    c.x = lerp(-0.6, 0.1, back);
    c.y = lerp(-0.75, 0.05, back);
    c.z = lerp(1.95, 1.0, back);
    P.night(0.95);
    overAll(P, { col: 'indigo', k: 0.4, ink: 0.9, ink2: 0.45 });
    P.lamps.push([kx + 0.6, -0.9, 3.4, 'fire', 0.7], [3.1, 2.1, 3.6, [0.9, 0.85, 0.6], 0.35]);
    // the moon hangs on a string
    P.fill(way('3.08 7, 3.12 7, 3.12 2.8, 3.08 2.8'), { col: 'straw', ink: 0.1, key: 0.4, body: 0.3 });
    P.push(3.1, 2.1, 0.05 * sin(t * 0.8));
    P.fill(cast.keep('rivermoon', () => cast.E(0, 0, 0.8, 0.8, 28)), { col: [0.96, 0.9, 0.7], k: 0.9, ink: 0, ink2: 0.1, key: 0.5, body: 0.6 });
    P.glow(0, 0, 2, 'gold', 0.25);
    P.pop();
    P.layer(0.75);
    paintedHill(P, -5.6, -1.9, 1.3, 1, BOARD_B);
    paintedHill(P, 5.4, -1.9, 1.25, 2, BOARD_B);
    P.layer(1);
    // planks of a floor, a strip of silver cloth for the river
    P.fill(cast.keep('stageplanks', () => way('-16 -2.0, 16 -2.0, 16 -9, -16 -9')), { col: 'clay', k: 0.5, ink: 0.75, ink2: 1.2, key: 0.3, body: 0.6 });
    for (let k = -9; k < 10; k++) P.stroke([[k * 0.95, -2.0, 0.7], [k * 1.55, -5.4, 1]], { w: 0.03, a: 0.45, dry: 0.6, seed: k + 20 }); // prettier-ignore
    paintedHill(P, -4.2, -2.3, 1.0, 3, BOARD_B);
    paintedHill(P, 4.0, -2.3, 1.05, 4, BOARD_B);
    paintedHill(P, 0.6, -2.45, 1.12, 5, BOARD_A, { turn: -nudge });
    P.fill(cast.keep('silvercloth', () => P.curve(way('-16 -3.1, -8 -2.95, -3 -3.15, 2 -2.95, 7 -3.15, 16 -3.0, 16 -3.5, 7 -3.65, 2 -3.45, -3 -3.65, -8 -3.45, -16 -3.6'), true, 5)), { col: [0.62, 0.68, 0.76], ink: 0.1, ink2: 0.5, key: 0.7, body: 0.5 }); // prettier-ignore
    glitter(P, 0, -3.15, 14, 0.35, t, 'white', 0.7, 24);
    // the reeds are cut from paper, too
    for (let k = 0; k < 15; k++) {
      const x = -3.3 + k * 0.17 + (k > 7 ? 4.9 : 0),
        l = 0.9 + 0.7 * cast.rnd(k, 55),
        b = 0.12 + 0.04 * sin(t * 1.4 + k);
      P.fill([[x - 0.035, -2.75], [x + b * l - 0.01, -2.75 + l], [x + 0.05, -2.75]], { col: k % 2 ? 'malachite' : 'leaf', k: 0.85, ink: 0.15, key: 0.8, body: 0.5 }); // prettier-ignore
    }
    sparkBearer(P, kx, -2.6, 2.05, t, {
      won: wonBy(1),
      walk: t * 8,
      step: t < 1.6 ? 0.75 : 0,
      arm2: 0.1,
      arm: lerp(1.75, 2.3, sm(1.6, 2.1, t)),
      look: 0.2 * sm(2.4, 3.2, t),
      lean: -0.1 * hump(2.2, 2.5, 3.0, 3.6, t),
      mood: t < 2.3 ? 'tired' : 'wonder',
      gaze: t < 2.3 ? [0.6, -0.8] : [3.1, 2.1],
    });
    // the edge of the stage: ropes, a frame, sandbags
    P.layer(1.2);
    P.fill(way('-12 4.3, -12 6, 12 6, 12 4.3'), { col: 'clay', k: 0.5, ink: 0.8, key: 0.95, body: 0.4 });
    for (const s of [-1, 1]) {
      P.fill(cast.keep('stageframe' + s, () => stick(s * 8.7, -8, s * 8.7, 8, 1.0)), { col: 'clay', k: 0.5, ink: 0.9, key: 0.9, body: 0.4 });
      P.stroke([[s * 7.3, 7, 1], [s * 7.25, 1.1, 1]], { w: 0.07, dry: 0.2, seed: 2 }); // prettier-ignore
      P.push(s * 7.25, 0.6, 0.04 * sin(t * 0.7 + s));
      P.fill(cast.keep('sandbag', () => P.curve(way('-.1 .55, -.32 .2, -.34 -.4, 0 -.6, .34 -.4, .32 .2, .1 .55'), true, 4)), { col: 'pale', k: 0.4, ink: 1.0, key: 1, body: 0.4 });
      P.pop();
    }
    P.layer(1);
  },
  // the other side: boards, nails, sticks, and somebody's playing things
  behind(P, t) {
    const c = P.cam,
      s = t - 6.3,
      kx = lerp(5.6, 2.3, sm(0, 1.3, s));
    c.x = lerp(0.9, 0.1, sm(0, 1.7, s));
    c.y = -0.6;
    c.z = lerp(1.15, 1.35, sm(0, 1.7, s));
    P.night(1);
    overAll(P, { col: 'indigo', k: 0.25, ink: 0.85, ink2: 1.0 });
    P.lamps.push([kx - 0.8, -0.4, 5.4, [1, 0.6, 0.27], 0.85]);
    P.fill(cast.keep('stageplanks', () => way('-16 -2.0, 16 -2.0, 16 -9, -16 -9')), { col: 'clay', k: 0.5, ink: 0.8, ink2: 1.3, key: 0.3, body: 0.6 });
    for (const [x, y, z, p] of [[-5.6, -2.2, 1.3, BOARD_B], [5.6, -2.2, 1.35, BOARD_B], [-0.4, -2.4, 1.45, BOARD_A]]) this.back(P, x, y, z, p); // prettier-ignore
    // a small stool, a bowl of ink, a hoop
    P.fill(way('-3.35 -2.75, -3.3 -2.6, -2.1 -2.6, -2.05 -2.75'), { col: 'clay', ink: 0.35, key: 0.9, body: 0.5 });
    for (const x of [-3.15, -2.3]) P.fill(cast.keep('smallstool' + x, () => stick(x, -3.35, x, -2.75, 0.12)), { col: 'clay', ink: 0.7, key: 0.85, body: 0.5 });
    P.fill(way('-2.95 -2.32, -2.85 -2.6, -2.5 -2.6, -2.4 -2.32'), { col: 'indigo', k: 0.4, ink: 0.6, key: 1, body: 0.4 });
    P.fill(cast.keep('smallbrush', () => stick(-2.62, -2.4, -2.25, -1.75, 0.05)), { col: 'straw', ink: 0.2, key: 1, body: 0.4 });
    sparkBearer(P, kx, -3.05, 2.35, t, { won: wonBy(1), turn: -1, walk: t * 8, step: s < 1.25 ? 0.75 : 0, arm: 1.95, look: 0.1, mood: 'wonder', gaze: [-1.3, -0.6] });
  },
  back(P, x, y, z, p) {
    const a = p === BOARD_A;
    P.fill(
      cast.keep('strut' + x, () => stick(x + 2.0, y - 0.75, x + 0.5, y + (a ? 3.0 : 1.6), 0.15)),
      { col: 'clay', ink: 0.8, key: 0.5, body: 0.5 },
    );
    P.push(x, y, 0, z);
    P.fill(p, { col: 'clay', k: 0.7, ink: 0.3, ink2: 0.6, key: 0.6, body: 0.6, rim: 0.06, rimA: 0.4 });
    for (let k = -3; k < 4; k++) P.stroke([[k * 0.52 + 0.2, 0.03, 1], [k * 0.52 + 0.2, max(0.2, (a ? 2.5 : 1.35) - abs(k) * 0.72), 1]], { w: 0.025, a: 0.6, dry: 0.5, seed: k + 5 }); // prettier-ignore
    for (const Y of a ? [0.36, 1.85] : [0.4]) {
      const w = a ? (Y > 1 ? 1.1 : 2.1) : 1.5;
      P.fill([[-w, Y - 0.09], [-w, Y + 0.09], [w, Y + 0.09], [w, Y - 0.09]], { col: 'clay', ink: 0.65, key: 0.75, body: 0.5 }); // prettier-ignore
      for (let k = -2; k < 3; k++) P.dot((k * w) / 2.4, Y, 0.028, 0.028, [0.75, 0.72, 0.66]);
    }
    if (a) {
      handprint(P, -0.75, 0.75, 1.1);
      P.push(0.5, 0.62, 0, 0.62);
      scribble(P, 0, 0, 1, { key: 0.6 });
      P.pop();
    }
    P.pop();
  },
  // near: how small that hand was
  hand(P, t) {
    const c = P.cam,
      s = t - 8.0,
      f = 1 + 0.04 * sin(t * 7) + 0.03 * sin(t * 11.3);
    c.x = lerp(-0.15, 0.15, sm(0, 3.2, s));
    c.y = 0;
    c.z = lerp(1.0, 1.1, sm(0, 3.2, s));
    P.night(1);
    overAll(P, { col: [0.62, 0.43, 0.3], k: 1, ink: 0.3, ink2: 0.5 });
    const lx = lerp(1.6, -0.9, sm(0.1, 1.3, s));
    P.lamps.push([lx, -1.2, 5.2, [1, 0.62, 0.28], 0.75 * f]);
    for (let k = 0; k < 7; k++) {
      const x = -8.2 + k * 2.6;
      P.stroke([[x, 6, 1], [x + 0.05, 0, 1], [x - 0.03, -6, 1]], { w: 0.06, a: 0.8, dry: 0.35, seed: k + 3 }); // prettier-ignore
      for (let j = 0; j < 5; j++) P.stroke([[x + 0.4 + j * 0.42, 5.5, 0.3], [x + 0.5 + j * 0.42 + 0.12 * sin(j * 3 + k), 0.5, 1], [x + 0.4 + j * 0.42, -5.5, 0.3]], { w: 0.03, a: 0.2, dry: 0.8, seed: k * 5 + j }); // prettier-ignore
    }
    P.fill(way('-9 -3.75, -9 -2.85, 9 -2.85, 9 -3.75'), { col: 'clay', k: 0.8, ink: 0.6, ink2: 0.9, key: 0.7, body: 0.5 });
    for (const x of [-6.2, -2.4, 1.4, 5.2]) P.fill(cast.keep('nail' + x, () => cast.E(x, -3.3, 0.13, 0.13, 10)), { col: [0.7, 0.68, 0.62], ink: 0.2, key: 0.9, body: 0.3 });
    handprint(P, -3.4, -0.9, 5);
    cast.close(P, 'kid', 3.25, -0.35, 3.0, {
      won: wonBy(1),
      turn: -1,
      mood: ['wonder', 'sad', sm(1.5, 2.6, s)],
      gaze: [-4.0, -1.4],
      lit: [-1, 'fire', 0.7],
      blink: hump(1.3, 1.38, 1.42, 1.52, s),
      t,
    });
  },
};

// ── 3, the turn: whose shadow it is
const TOWN_BACK = 22.4,
  // what was in the sky that night: [second, x, y, how large, colours]
  THATNIGHT = [
    [0.6, 1.6, 2.35, 1.0, 'gold', 'vermilion'],
    [1.5, 2.9, 2.9, 0.75, 'malachite', 'gold'],
    [2.3, 2.2, 1.9, 0.85, 'rose', 'gold'],
    [3.1, 3.2, 2.2, 1.2, 'vermilion', 'gold'],
    [4.1, 1.9, 2.8, 1.0, 'gold', 'white'],
    [5.0, 2.8, 2.4, 1.25, 'indigo', 'white'],
    [6.0, 2.2, 2.6, 1.1, 'gold', 'vermilion'],
  ],
  skyFlash = (u) => {
    const f = THATNIGHT.filter((q) => u > q[0]).pop();
    return f ? [f[4], (1 - min(1, (u - f[0]) / 1.7)) ** 1.5] : ['gold', 0];
  };
tales['after-town'] = {
  title: 'Whose shadow',
  mood: 'turn',
  len: TOWN_BACK + BACKLEN,
  say: [
    [6.7, 9.0, 'The Emperor was a child.', { at: [0.3, 0.16], dark: true }],
    [11.9, 17.9, 'Before the war he once saw our fireworks.|That night he was not afraid.', { get at() { return phone.up ? [0.5, 0.2] : [0.29, 0.12]; }, dark: true }], // prettier-ignore
    [18.9, 22.2, 'So he stole all the colours.|But he was still afraid.', { at: [0.5, 0.15], dark: true }],
    [TOWN_BACK + 2.0, TOWN_BACK + BACKLEN - 0.2, 'Now the whole world had red again.', { at: [0.5, 0.105], dark: true }], // when the lanterns have risen past the words
  ],
  cues: [
    [0.5, () => emit('taletheme', { who: 'emperor', len: 5 })],
    [11.6, () => emit('taletheme', { who: 'master', len: 5 })],
    [18.6, () => emit('taletheme', { who: 'emperor', len: 4 })],
    backCue(TOWN_BACK),
  ],
  draw(P, t) {
    if (t >= TOWN_BACK) comesBack[2](P, t, t - TOWN_BACK);
    else if (t < 3.5) this.window(P, t);
    else if (t < 9.1) this.shadow(P, t);
    else if (t < 11.3) this.boy(P, t);
    else if (t < 14.9) this.palace(P, t);
    else if (t < 18.4) this.pane(P, t);
    else this.hoard(P, t);
    if (t > 3.5) sinks(P);
    for (const s of [11.3, 18.4, TOWN_BACK]) inkCut(P, t, s, { ink: 2.6 });
  },
  // the last lit window of the empty town
  window(P, t) {
    const c = P.cam,
      k = sm(1.3, 3.5, t) ** 1.6,
      to = sm(0.3, 1.9, t), // first look at the window, then go up to it: on the way there is nothing to see but roof
      f = 1 + 0.03 * sin(t * 6.1) + 0.02 * sin(t * 9.7);
    c.x = lerp(-0.9, 0.6, to);
    c.y = lerp(-0.3, 1.86, to);
    c.z = lerp(1, 8.4, k);
    P.night(1);
    overAll(P, { ink: 1.25, ink2: 0.9 });
    P.lamps.push([0.6, 1.8, 3.4, [1, 0.6, 0.25], 0.6 * f]);
    // the streets behind: how far away, where the houses stand, how large, how many
    [
      [0.5, 0.25, 1.5, 9],
      [0.72, -0.75, 1.9, 8],
    ].forEach(([d, foot, size, n], j) => {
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
    P.glow(0, 0, 1.6, 'fire', 0.35 * f);
    cast.shadow(P, 0.02, -0.5, 0.93 * f, { tremble: 0.2, reach: 0.05, t });
    for (const x of [-0.17, 0.17]) P.fill(cast.keep('muntin' + x, () => stick(x, -0.5, x, 0.5, 0.025)), { ink: 1.6, key: 0, body: 0 });
    P.fill(way('-.5 -.02, -.5 .01, .5 .01, .5 -.02'), { ink: 1.6, key: 0, body: 0 });
    P.pop();
    cast.kid(P, -3.1, -3.45, 1.9, { won: wonBy(2), arm: 0.2, t, wind: 0.15, mood: 'afraid', gaze: [0.6, 1.8] });
  },
  // down along the shadow to the feet of him who throws it
  shadow(P, t) {
    const c = P.cam,
      s = t - 3.5,
      down = sm(0.6, 3.1, s),
      near = sm(2.5, 5.6, s),
      f = 1 + 0.02 * sin(t * 6.1) + 0.016 * sin(t * 9.7),
      bx = -2.3;
    c.x = lerp(0.8, -0.9, near) - 0.3 * down * (1 - near);
    c.y = lerp(5.6, -0.1, down);
    c.z = lerp(1.35, 1.0, sm(0, 1.4, s)) + 0.45 * near;
    P.night(1);
    overAll(P, { col: [0.5, 0.2, 0.12], k: 0.75, ink: 0.45, ink2: 0.7 });
    P.lamps.push([bx + 0.4, 1.6, 9, [1, 0.45, 0.16], 0.55 * f], [bx - 0.6, -2.2, 2.6, 'fire', 0.7 * f]);
    // big old stones
    for (let k = 0; k < 46; k++) {
      const X = -9 + cast.rnd(k, 4) * 19,
        Y = -1.9 + floor(cast.rnd(k, 5) * 13) * 0.85;
      P.stroke([[X, Y, 1], [X + 1.3, Y + 0.02, 1]], { w: 0.035, a: 0.3, dry: 0.8, seed: k, col: [0.12, 0.05, 0.05], k: 1 }); // prettier-ignore
      if (k % 2) P.stroke([[X + 1.3, Y, 1], [X + 1.3, Y - 0.85, 1]], { w: 0.03, a: 0.25, dry: 0.8, seed: k, col: [0.12, 0.05, 0.05], k: 1 }); // prettier-ignore
    }
    cast.shadow(P, 1.2, -2.35, 9.4 * f, { tremble: 0.35 + 0.5 * near, t, reach: 0.12 });
    P.fill(cast.keep('townfloor', () => way('-16 -2.35, 16 -2.35, 16 -9, -16 -9')), { col: [0.42, 0.18, 0.12], k: 0.6, ink: 0.75, ink2: 1.5, key: 0.2, body: 0.5 });
    P.soft(0.6, -2.75, 3.6, 0.55, 'ink', 0.75, { how: 'over' });
    const h = cast.boy(P, bx, -3.05, 1.55, { turn: -1, arm: 0.95, arm2: 0.7, tilt: 0.16 + 0.03 * sin(t * 1.3), sway: 0.4 * sin(t * 1.7), mood: 'afraid', gaze: [-6, -1.6], t });
    cast.lamp(P, h[1][0] - 0.02, h[1][1] + 0.1, 0.72, t, 1);
  },
  // near. The crown slips over his eyes, he pushes it up again and looks at us
  boy(P, t) {
    const c = P.cam,
      s = t - 9.1,
      slip = hump(0.35, 0.6, 1.0, 1.4, s);
    c.x = 0.1;
    c.y = 0;
    c.z = lerp(1.0, 1.08, sm(0, 2.2, s));
    P.night(1);
    overAll(P, { col: [0.5, 0.2, 0.12], k: 0.7, ink: 0.62 });
    P.lamps.push([-2.4, -3.0, 5.4, [1, 0.56, 0.22], 0.75 * (1 + 0.03 * sin(t * 7))]);
    for (const [x, w] of [[7.4, 6.2], [8.6, 6.6]]) P.soft(x + 0.06 * sin(t * 2.3), 0, w, 11, 'ink', 0.85, { how: 'over', soft: 0.5 }); // the edge of his great shadow
    cast.close(P, 'boy', -0.2, -0.75 - 0.05 * slip, 3.5, {
      turn: -1,
      mood: 'afraid',
      gaze: lerp(0, 1, sm(1.2, 1.7, s)) > 0.5 ? [0, 0.2] : [-4, -2.6],
      lit: [-1, 'fire', 0.8],
      tilt: 0.1 + 0.26 * slip,
      blink: max(slip > 0.8 ? 1 : 0, hump(1.75, 1.82, 1.86, 1.95, s)),
      sway: 1.4 * slip * sin(t * 5),
      t,
    });
  },
  // his memory: a great dark house, one high window, and far away what my master was doing that night
  palace(P, t) {
    const c = P.cam,
      u = t - 11.3,
      [col, light] = skyFlash(u),
      near = sm(0.5, 3.7, u);
    c.x = lerp(-0.5, 0.7, near);
    c.y = lerp(0, 0.1, near);
    c.z = lerp(1, 1.25, near);
    P.night(1);
    overAll(P, { col: [0.2, 0.22, 0.4], k: 0.9, ink: 0.35, ink2: 0.6 });
    P.lamps.push([2.4, 2.0, 6, 'indigo', 0.6], [1.2, 0.4, 6, col, 0.6 * light], [0.6, -3.4, 3, col, 0.6 * light]);
    // the wall: beams, and boards between them
    for (let k = -4; k < 5; k++) P.stroke([[k * 2.1 + 0.6, 5, 1], [k * 2.1 + 0.6, -2.4, 1]], { w: 0.3, a: 0.5, dry: 0.3, seed: k + 9, col: [0.1, 0.1, 0.2], k: 1 }); // prettier-ignore
    // the sky in the window
    P.fill(way('.9 .55, .9 3.75, 3.9 3.75, 3.9 .55'), { col: 'indigo', k: 0.85, ink: 0.55, ink2: 0.15, key: 0.4, body: 0.5 });
    P.fill(cast.keep('farhills', () => P.curve(way('.9 1.1, 1.5 1.35, 2.1 1.1, 2.7 1.5, 3.4 1.15, 3.9 1.3'), false, 5).concat(way('3.9 .55, .9 .55'))), { ink: 1.1, key: 0.45, body: 0.2 });
    for (let k = 0; k < 9; k++) P.dot(1.1 + cast.rnd(k, 131) * 2.6, 1.9 + cast.rnd(k, 132) * 1.7, 0.02, 0.02, 'white', 0.5 + 0.3 * sin(t * 2 + k));
    for (const [s, x, y, r, a, b] of THATNIGHT) {
      cast.comet(P, x, 1.2, x, y, ramp(s - 0.6, s, u), { col: a, w: 0.02 });
      cast.bloom(P, x, y, r * 0.72, u - s, { col: a, col2: b, n: 34, life: 1.9, seed: x, w: 0.02, tail: 0.3, fall: 0.2 });
    }
    const W = { col: [0.42, 0.25, 0.2], k: 0.9, ink: 0.35, ink2: 0.6, key: 0.8, body: 0.5 };
    for (const p of ['.65 .3, .65 4.0, .92 4.0, .92 .3', '3.88 .3, 3.88 4.0, 4.15 4.0, 4.15 .3', '.45 3.72, .45 4.0, 4.35 4.0, 4.35 3.72', '.35 .28, .35 .58, 4.45 .58, 4.45 .28', '2.33 .5, 2.33 3.8, 2.47 3.8, 2.47 .5', '.8 2.1, .8 2.2, 4.0 2.2, 4.0 2.1'])
      P.fill(cast.keep('win' + p, () => way(p)), W); // prettier-ignore
    // the floor, and on it the window once more, made of light
    P.fill(cast.keep('darkfloor', () => way('-16 -2.45, 16 -2.45, 16 -9, -16 -9')), { col: [0.2, 0.2, 0.36], k: 0.9, ink: 0.6, ink2: 1.1, key: 0.3, body: 0.5 });
    P.fill(way('.5 -2.6, 3.4 -2.6, 2.4 -4.4, -1.4 -4.4'), { col: light > 0.05 ? col : 'indigo', k: 0.75, a: 0.18 + 0.6 * light, ink: 0.3, key: 0, body: 0.5 });
    // a bed as large as a ship, and nobody in it
    P.push(-5.1, -2.9);
    P.fill(way('-2.4 -.6, -2.4 .55, 1.9 .55, 1.9 -.6'), { col: 'indigo', k: 0.7, ink: 0.55, ink2: 0.9, key: 0.5, body: 0.5 });
    P.fill(cast.keep('bedcover', () => P.curve(way('-2.4 .5, -2.3 .95, -1.2 1.0, 0 .85, 1.2 1.0, 1.9 .7, 1.95 .35, .2 .3, -2.4 .35'), true, 5)), { col: 'gold', k: 0.55, ink: 0.4, ink2: 0.6, key: 0.6, body: 0.5 });
    for (const x of [-2.4, 1.9]) P.fill(cast.keep('bedpost' + x, () => stick(x, -0.9, x, 4.6, 0.2)), { col: [0.42, 0.25, 0.2], k: 0.9, ink: 0.6, key: 0.7, body: 0.5 });
    P.fill(cast.keep('bedroof', () => P.curve(way('-2.8 4.4, -2.6 4.9, 2.1 4.9, 2.3 4.4, 1.7 4.05, 1.0 4.3, .3 4.0, -.4 4.3, -1.1 4.0, -1.8 4.3, -2.4 4.05'), true, 4)), { col: 'indigo', k: 0.7, ink: 0.5, key: 0.75, body: 0.5 }); // prettier-ignore
    P.pop();
    // cushions, one on the other, and he on the tips of his feet
    [1.15, 1.08, 1.0, 0.98, 0.9, 0.86, 0.78, 0.72].forEach((w, k) => {
      P.fill(cast.keep('cushion' + k, () => cast.E(2.3 + 0.09 * sin(k * 2.3), -2.85 + k * 0.33, w, 0.23, 18)), { col: ['vermilion', 'indigo', 'gold', 'malachite', 'rose'][k % 5], k: 0.7, ink: 0.35, ink2: 0.7, key: 0.7 + (k % 2) * 0.12, body: 0.5 }); // prettier-ignore
    });
    P.push(-0.9, -3.35, -0.3, 1.5);
    cast.crown(P, { sway: 0 });
    P.pop();
    cast.boy(P, 2.27, -0.4 + 0.06 * sm(0.5, 0.9, u), 1.95, { back: true, crownOn: 0, arm: 0.5, arm2: 0.45, lean: 0.03, mood: 'wonder', gaze: [2.6, 2.6], t });
    P.glow(2.3, 0.6, 1.6, col, 0.25 * light);
  },
  // from outside, through the pane: his face, and the light of it in his eyes
  pane(P, t) {
    const c = P.cam,
      u = t - 14.9,
      [col, light] = skyFlash(u + 0.15),
      joy = sm(1.0, 2.4, u);
    c.x = lerp(0.35, 0, sm(0, 3.4, u));
    c.y = 0;
    c.z = lerp(1.0, 1.12, sm(0, 3.4, u));
    P.night(1);
    overAll(P, { col: 'indigo', k: 0.35, ink: 1.15, ink2: 1.3 });
    P.lamps.push([2.2, 2.4, 6.5, col, 0.55 * light + 0.05], [0, 0, 7, 'indigo', 0.25]);
    cast.close(P, 'boy', -0.9, -0.35, 4.6, {
      crownOn: 0,
      mood: ['wonder', 'joy', joy * 0.26],
      gaze: [3.0, 2.6],
      lit: [1, col, 0.25 + 0.75 * light],
      blink: hump(0.95, 1.02, 1.06, 1.14, u),
      t,
    });
    // in his eyes it opens once more
    if (light > 0.05)
      for (const [x, y] of [[lerp(-0.72, -0.56, joy * 0.6), lerp(-0.36, -0.42, joy)], [lerp(0.68, 0.84, joy * 0.6), lerp(-0.14, -0.1, joy)]]) {
        const r = 0.06 + 0.13 * (1 - light);
        for (let k = 0; k < 9; k++) P.spark(x + cos(k * 0.7) * r * 0.45, y + sin(k * 0.7) * r * 0.5, x + cos(k * 0.7) * r, y + sin(k * 0.7) * r * 1.1, 0.016, [1, 0.86, 0.6], 0.4 + light); // prettier-ignore
        P.glow(x, y, 0.3, 'gold', 0.3 * light);
      }
    // the fireworks once more, small and mirrored in the pane
    for (const [s, x, y, r, a, b] of THATNIGHT) cast.bloom(P, x * 2.1 - 0.6, y * 1.5 - 1.6, r * 1.5, u + 0.15 - s, { col: a, col2: b, n: 30, life: 1.7, seed: x + 3, w: 0.016, tail: 0.25, fall: 0.3 }); // prettier-ignore
    // the wood of the window
    const W = { col: [0.42, 0.25, 0.2], k: 0.9, ink: 0.5, ink2: 0.75, key: 0.9, body: 0.4 };
    P.fill(cast.keep('mullion', () => stick(1.75, -7, 1.75, 7, 0.34)), W);
    P.fill(way('-10 3.35, -10 5.5, 10 5.5, 10 3.35'), W);
    for (const x of [-7.3, 7.3]) P.fill(cast.keep('panepost' + x, () => stick(x, -7, x, 7, 0.9)), W);
    P.stroke(way('1.62 -6 1, 1.62 3.2 1'), { w: 0.05, col, k: 1, a: 0.3 + 0.6 * light, dry: 0.4 });
    P.stroke(way('-7 3.3 1, 7 3.3 1'), { w: 0.05, col, k: 1, a: 0.3 + 0.6 * light, dry: 0.4 });
  },
  // and what he did: all the colours of the world round one small lamp, and round them the dark, as large as before
  hoard(P, t) {
    const c = P.cam,
      s = t - 18.4,
      away = sm(1.2, 4.0, s),
      f = 1 + 0.05 * sin(t * 6.1) + 0.04 * sin(t * 9.7);
    c.x = 0;
    c.y = lerp(-1.75, -0.35, away);
    c.z = lerp(2.0, 0.92, away);
    P.night(1);
    overAll(P, { ink: 1.5, ink2: 1.35 });
    P.lamps.push([0, -2.4, 2.9, 'fire', 0.75 * f * (1 - 0.25 * away)]);
    P.soft(0, -3.1, 6, 1.5, [0.5, 0.28, 0.16], 0.35, { how: 'add', pure: true });
    // each is a soft light on the ground round him
    [['indigo', -3.3, -2.6], ['rose', -1.7, -2.1], ['malachite', 1.8, -2.1], ['vermilion', 3.4, -2.6], ['gold', 0, -3.5]].forEach(([col, x, y], k) => {
      const on = f * sm(0.1 * k, 0.8 + 0.1 * k, s);
      P.soft(x, y, 1.9, 0.75, col, 0.8 * on, { how: 'over', soft: 0.6, pure: true });
      P.glow(x, y + 0.1, 1.5, col, 0.5 * on);
    });
    cast.boy(P, 0.05, -3.0, 1.7, { sit: 1, mood: 'afraid', arm: 0.9, arm2: 0.2, tilt: 0.12 + 0.02 * sin(t * 9), gaze: [lerp(1.4, -5, sm(1.6, 2.0, s) * (1 - sm(3.0, 3.3, s))), -1.6], t });
    cast.lamp(P, 0.95, -3.05, 0.95, t, 1);
  },
};

// ── 4: two tracks in the snow
const FOOT = way('-.13 -.035, -.12 .04, 0 .03, .1 .05, .15 0, .1 -.05, 0 -.03'),
  SNOWBLUE = [0.47, 0.51, 0.63],
  WALL_BACK = 12.8;
// two tracks that run away from us, from x0, y0 up to x1, y1 on the edge of the hill: the big one, and to its left the small one with twice as many steps
function tracksAway(P, x0, y0, x1, y1, bend, n, o = {}) {
  const at = (k) => {
      const q = 0.84 ** k;
      return [lerp(x1, x0, q) + bend * sin(PI * (1 - q)), lerp(y1, y0, q), 1.12 * q * (o.s || 1), q];
    },
    print = (x, y, a, z, side) => {
      P.push(x, y, a, z * side * 0.92, z * 0.66);
      P.fill(cast.keep('sole', () => way('-.1 -.42, -.13 -.2, -.12 0, -.17 .2, -.16 .42, -.04 .54, .1 .5, .18 .32, .16 .08, .09 -.12, .11 -.32, .03 -.46')), { col: SNOWBLUE, ink: 0.1, ink2: 0, key: 0.08, body: 0.4, soft: true }); // prettier-ignore
      P.pop();
    };
  for (let k = n; k >= 0; k--) {
    const [x, y, z] = at(k),
      [xn, yn] = at(k + 0.5),
      a = (atan2(yn - y, xn - x) - PI / 2) * 0.75;
    print(x + (k % 2 ? 0.02 : 0.42) * z, y, a, z, k % 2 ? -1 : 1);
    // for a while there is only the big one: he carried him
    if (k >= 7 && k <= 10) continue;
    for (const d of [0, 0.5]) {
      const [X, Y, Z] = at(k + d);
      print(X - (d ? 0.72 : 0.98) * Z, Y, a, Z * 0.5, d ? 1 : -1);
    }
  }
  return at;
}
tales['after-wall'] = {
  title: 'Two tracks',
  mood: 'find',
  len: WALL_BACK + BACKLEN,
  say: [
    [2.4, 4.9, 'Nobody had dragged my master away.', { at: [0.56, 0.11], dark: false }],
    [5.5, 7.7, 'He went with the boy,', { at: [0.5, 0.11], dark: false }],
    [8.3, 10.6, 'so the boy would not be alone.', { at: [0.5, 0.11], dark: false }],
    backSay(WALL_BACK, 'Pink', false, [0.3, 0.13]),
  ],
  cues: [
    [0.6, () => snd.play('steps', { v: 0.3 })],
    [5.2, () => emit('taletheme', { who: 'master', len: 5 })],
    [8.4, () => emit('taletheme', { who: 'emperor', len: 5 })],
    backCue(WALL_BACK),
  ],
  draw(P, t) {
    if (t >= WALL_BACK) return comesBack[3](P, t, t - WALL_BACK), sinks(P, 0.45), inkCut(P, t, WALL_BACK, { ink: 0 });
    P.night(0.34);
    P.grey(0.5);
    if (t < 5.1) this.tracks(P, t);
    else if (t < 8.0) this.walk(P, t);
    else this.away(P, t);
    sinks(P, 0.55);
    for (const s of [5.1, 8.0, WALL_BACK]) inkCut(P, t, s, { ink: 0 });
  },
  field(P, y, ink = 0.03) {
    P.fill(
      cast.keep('snowfield' + y, () => [...P.curve([[-16, y + 0.1], [-8, y - 0.12], [-2, y + 0.06], [4, y - 0.05], [10, y + 0.12], [16, y]], false, 6), [16, -9], [-16, -9]]), // prettier-ignore
      { col: 'white', k: 0.9, ink, ink2: 0.42, key: 0.4, body: 0.6 },
    );
  },
  // over the snow run two tracks, a big one and a small one next to it. The apprentice kneels down to them
  tracks(P, t) {
    const c = P.cam,
      up = sm(0.6, 4.6, t);
    c.x = lerp(-0.5, 0.35, up);
    c.y = lerp(-1.5, -0.1, up);
    c.z = lerp(1.5, 1.05, up);
    P.paper(0.14, 0);
    P.layer(0.4);
    cast.hills(P, 23, -10, 12, -0.2, 2.2, { ink: 0.3, line: 0.03, lineA: 0.6 });
    P.layer(1);
    this.field(P, 0.25);
    const at = tracksAway(P, 0.35, -5.3, 3.2, 0.2, 0.8, 21, { s: 1.45 });
    // a soft shade in the snow, the light of my stick
    P.lamps.push([-2.3, -1.6, 3.4, 'fire', 0.5]);
    const [sx, sy, sz] = at(2);
    cast.kid(P, -2.75, -4.1, 3.9, {
      won: wonBy(3),
      kneel: sm(0.2, 1.2, t),
      crouch: 0.4,
      lean: 0.12,
      arm: lerp(0.7, 1.05, sm(0.8, 1.8, t)),
      arm2: 0.5,
      mood: ['calm', 'wonder', sm(2.0, 2.8, t)],
      gaze: t < 2.6 ? [sx - sz, sy] : [3.4, 0.4],
      wind: 0.5,
      t,
    });
    snow(P, t, 0.8, 0.5);
  },
  // and so it was
  walk(P, t) {
    const c = P.cam,
      s = t - 5.1,
      x = -0.9 + s * 0.42;
    c.x = lerp(-0.4, 0.55, sm(0, 2.9, s));
    c.y = lerp(-0.35, -0.2, sm(0, 2.9, s));
    c.z = lerp(1.16, 1.26, sm(0, 2.9, s));
    P.paper(0.2, 0);
    P.layer(0.4);
    cast.hills(P, 23, -9, 12, -1.0, 2.6, { ink: 0.3, line: 0.03, lineA: 0.6 });
    P.layer(1);
    P.lamps.push([x + 2.3, -1.1, 3.4, 'fire', 0.75]);
    this.field(P, -1.35);
    for (let k = 0; k < 16; k++) {
      const X = x - 0.5 - k * 0.62;
      for (const [z, d, y] of [[1.5, 0, -3.05], [0.75, 0.9, -3.45], [0.75, 1.2, -3.38]]) {
        P.push(X + d, y + (k % 2) * 0.14 * z, 0.05, z);
        P.fill(FOOT, { col: [0.36, 0.4, 0.52], ink: 0.2, key: 0.12, body: 0.4, soft: true });
        P.pop();
      }
    }
    const b = cast.boy(P, x + 1.62, -3.2, 2.25, { walk: s * 6.4, step: 0.5, arm: 1.2, arm2: -1.95, tilt: 0.14, sway: sin(t * 3), mood: ['afraid', 'calm', sm(0.8, 2.2, s)], gaze: [x, 0.8], t }); // prettier-ignore
    cast.old(P, x, -3.15, 3.75, { hatOn: 0, walk: s * 4.6, step: 0.5, arm: 0.75, arm2: 0.2, lean: 0.06, mood: 'calm', gaze: [x + 1.6, -1.6], t });
    cast.lamp(P, b[1][0] + 0.06, b[1][1] + 0.12, 1.05, t, 1);
    snow(P, t, 0.9, 0.7);
  },
  // they go over the hill, long ago: nobody stood there and looked after them
  away(P, t) {
    const c = P.cam,
      s = t - 8.0,
      v = sm(-0.4, 4.6, s),
      x = lerp(1.55, 2.25, v),
      y = lerp(-1.05, -0.35, v) - 0.75 * sm(3.8, 4.7, s),
      z = lerp(1.0, 0.72, v);
    c.x = lerp(0.9, 1.3, sm(0, 4.6, s));
    c.y = -0.55;
    c.z = lerp(1.18, 1.26, sm(0, 4.6, s));
    P.paper(0.2, 0);
    P.layer(0.4);
    cast.hills(P, 23, -9, 12, -0.6, 2.6, { ink: 0.3, line: 0.03, lineA: 0.6 });
    P.layer(1);
    P.lamps.push([x - 0.8, y + 0.6, 2.8, 'fire', 0.7]);
    P.glow(x - 0.8, y + 0.5, 2.0, 'fire', 0.25);
    const b = cast.boy(P, x - 0.68 * z, y, 1.15 * z, { back: true, turn: -1, walk: s * 6.4, step: 0.5, arm: 1.2, arm2: -2.1, tilt: 0.1, t });
    cast.old(P, x, y, 1.95 * z, { back: true, turn: -1, hatOn: 0, walk: s * 4.6, step: 0.5, arm: 0.5, arm2: 0.1, t });
    cast.lamp(P, b[1][0] - 0.03, b[1][1] + 0.05, 0.55 * z, t, 1);
    // the hill behind whose edge they go down
    P.fill(
      cast.keep('snowcrest', () => [...P.curve(way('-16 -1.5, -8 -1.6, -3 -1.45, 0 -1.2, 2.2 -.62, 4.2 -.36, 7 -.6, 16 -1.3'), false, 6), [16, -9], [-16, -9]]),
      { col: 'white', k: 0.9, ink: 0.03, ink2: 0.45, key: 0.4, body: 0.6 },
    );
    tracksAway(P, -0.6, -5.2, 2.0, -0.72, 0.4, 14, { s: 1.3 });
    snow(P, t, 0.9, 0.5);
  },
};

// ── 5: a hundred paper boats
const BOAT = way('-3.6 1.4, -2.1 -.7, 2.1 -.7, 3.6 1.4, 1.2 .7, 0 3.2, -1.2 .7'),
  HARBOUR_BACK = 13.0;
tales['after-harbour'] = {
  title: 'Paper boats',
  mood: 'find',
  len: HARBOUR_BACK + BACKLEN,
  say: [
    [2.4, 4.8, 'A hundred letters, all for me.', { at: [0.5, 0.11], dark: true }],
    // held upright they stand below the paper, on the dark ground
    [6.4, 11.3, 'My master wrote: there is no sky here.|Come with your red and make one.', { at: [0.5, 0.8], size: 50, get dark() { return phone.up; } }], // prettier-ignore
    backSay(HARBOUR_BACK, 'Blue', false, [0.5, 0.11], 3.9), // before the sky is dark
  ],
  cues: [
    [4.6, () => snd.play('paperfold', { v: 0.8 })],
    [5.6, () => snd.play('brush', { v: 0.4, r: 1.5 })],
    [6.7, () => (snd.play('brush', { v: 0.4, r: 1.3 }), emit('taletheme', { who: 'master', len: 5 }))],
    backCue(HARBOUR_BACK),
  ],
  draw(P, t) {
    if (t >= HARBOUR_BACK) comesBack[4](P, t, t - HARBOUR_BACK);
    else if (t < 3.4) this.water(P, t);
    else if (t < 11.5) this.letter(P, t);
    else this.reads(P, t);
    if (t < 3.4 || t > 11.5) sinks(P, t < HARBOUR_BACK ? 1.9 : 1.1);
    for (const s of [3.4, 11.5]) inkCut(P, t, s);
    inkCut(P, t, HARBOUR_BACK, { ink: 0.4 });
  },
  boats(P, t, n, x0) {
    // far ones first; all come here
    for (let k = 0; k < n; k++) {
      const d = k / (n - 1),
        y = 0.25 - d * d * 4.2,
        s = 0.2 + 0.85 * d * d,
        x = x0 + (1 - 0.2 * d) * (((cast.rnd(k, 81) * 16 + 48 - t * (0.1 + 0.3 * d)) % 16) - 2.6);
      if (x < x0 + d * 0.6 || (d > 0.82 && x < x0 + 1.9)) continue;
      const Y = y + 0.03 * sin(t * 1.4 + k);
      P.stroke([[x - 0.5 * s, y - 0.13 * s, 0.4], [x, y - 0.17 * s, 1], [x + 0.6 * s, y - 0.13 * s, 0.4]], { w: 0.05 * s + 0.01, col: 'white', a: 0.35, dry: 0.4, seed: k }); // prettier-ignore
      cast.thing(P, 'boat', x, Y, s * (k % 3 ? 1.05 : 0.9), t, { turn: 0.07 * sin(t * 1.1 + k * 2) });
    }
  },
  // still water, and what has come over it night after night
  water(P, t) {
    const c = P.cam;
    c.x = lerp(1.9, -0.2, sm(0, 3.4, t));
    c.y = lerp(0.15, -0.75, sm(0, 3.4, t));
    c.z = lerp(1.0, 1.3, sm(0.6, 3.4, t));
    P.night(1);
    overAll(P, { col: 'indigo', k: 0.3, ink: 1.25, ink2: 0.95 });
    P.lamps.push([-2.7, -0.6, 4.2, [1, 0.62, 0.28], 0.8]);
    P.fill(cast.keep('night-water', () => way('-16 .4, 16 .4, 16 -9, -16 -9')), { col: [0.2, 0.27, 0.4], k: 0.8, ink: 0.75, ink2: 1.2, key: 0.1, body: 0.6 });
    glitter(P, c.x, 0.3, 14, 4.5, t, [0.7, 0.74, 0.85], 0.4, 40);
    glitter(P, -2.0, -2.2, 1.6, 2.2, t * 1.4, 'fire', 0.8, 16);
    this.boats(P, t, 100, -1.4);
    // the end of the pier
    P.fill(way('-14 -1.75, -1.75 -1.75, -1.75 -2.12, -14 -2.12'), { col: 'clay', k: 0.8, ink: 0.55, ink2: 0.8, key: 0.95, body: 0.5 });
    for (let k = 0; k < 8; k++) P.stroke([[-2.4 - k * 0.8, -1.74, 1], [-2.4 - k * 0.8, -2.1, 1]], { w: 0.03, a: 0.6, dry: 0.4, seed: k }); // prettier-ignore
    for (const x of [-2.2, -5.0]) P.fill(cast.keep('pole' + x, () => stick(x, -9, x, -1.35, 0.26)), { col: 'clay', k: 0.7, ink: 0.85, key: 0.9, body: 0.4 });
    cast.kid(P, -2.95, -1.75, 2.35, { won: wonBy(4), kneel: 1, lean: 0.2 * sm(1.4, 2.8, t), arm: lerp(0.8, 1.15, sm(1.6, 2.8, t)), arm2: 0.6, mood: ['tired', 'wonder', sm(0.8, 1.6, t)], gaze: [0.5, -2.2], t: t * 0.6, wind: 0.1 });
    P.fill(stick(-4.35, -1.75, -4.28, -0.3, 0.05), { col: [0.4, 0.26, 0.14], key: 0.4, body: 0 });
    cast.sizzle(P, -4.28, -0.26, 0.2, t);
    smokes(P, -4.25, 0, 2.6, t, 0.25);
    // one lies right before him
    cast.thing(P, 'boat', -0.95, -2.35 + 0.03 * sin(t * 1.3), 1.0, t, { turn: 0.05 * sin(t * 1.1) });
  },
  // near: one of them opens by itself. He drew what he did with the boy, night after night
  letter(P, t) {
    const c = P.cam,
      s = t - 3.4,
      flat = sm(1.2, 1.5, s), // first it lies down, then it opens
      open = sm(1.5, 2.1, s),
      paper = { col: [0.98, 0.94, 0.85], k: 1, pure: true, ink: 0, ink2: 0.05, key: 1.3, body: 0.7 };
    c.x = c.y = 0;
    c.z = lerp(1.0, 1.06, sm(0, 8.1, s));
    P.night(lerp(1, 0.3, open));
    P.hue = 0; // he had no colour left: what he drew is ink
    overAll(P, { col: [0.07, 0.1, 0.17], k: 1, pure: true, ink: 0.1 });
    P.lamps.push([-3.4, 1.6, 6, [1, 0.68, 0.36], 0.4]);
    glitter(P, 0, 0, 15, 8, t, [0.6, 0.66, 0.8], 0.35, 30);
    if (flat < 1) {
      P.push(0, -0.6 + 0.08 * sin(t * 1.4), 0.03 * sin(t * 0.7), 1, 1 - flat);
      P.fill(BOAT, paper);
      P.stroke(way('-3.6 1.4 .5, -1.2 .7 1, 0 .1 1, 1.2 .7 1, 3.6 1.4 .5'), { w: 0.06, col: [0.45, 0.42, 0.4], k: 1, dry: 0.2 });
      P.stroke(way('-3.4 -.8 .4, 0 -.9 1, 3.7 -.8 .4'), { w: 0.08, col: 'white', a: 0.4, dry: 0.4 });
      P.pop();
    } else {
      const w = lerp(3.6, 6.9, open),
        h = lerp(0.04, 3.9, open);
      P.fill([[-w, -h], [-w, h], [w, h], [w, -h]], paper); // prettier-ignore
    }
    for (const [from, x, y, what] of [[2.2, -3.5, 0.75, 'hoop'], [3.3, 3.35, 0.25, 'plea']]) {
      const on = sm(from, from + 0.5, s);
      if (on <= 0) continue;
      P.push(x, y, 0, 0.82);
      this[what](P, t);
      if (on < 1) P.fill(way('-4 -2.5, -4 3.2, 4 3.2, 4 -2.5'), { ...paper, a: 1 - on });
      P.pop();
    }
  },
  hoop(P, t) {
    const roll = 0.35 * sin(t * 0.9);
    P.stroke(way('-3.6 -2.0 .6, -1 -1.9 1, 2 -2.05 1, 3.6 -1.95 .5'), { w: 0.09, dry: 0.5, col: [0.1, 0.09, 0.1], k: 1 });
    P.push(1.75 + roll, -1.0, -t * 0.9);
    P.stroke(cast.keep('letterhoop', () => cast.E(0, 0, 0.92, 0.92, 30).concat([[0.92, 0]])), { w: 0.13, raw: true, even: 0.3, dry: 0.3, col: [0.1, 0.09, 0.1], k: 1, seed: 4 });
    P.pop();
    cast.boy(P, 0.05 + roll, -1.95, 1.85, { walk: 1.1 + roll, step: 1, arm: 1.2, arm2: -0.5, lean: 0.2, tilt: 0.2, mood: 'joy' });
    cast.old(P, -2.35, -1.95, 3.2, { hatOn: 0, arm: 0.1, arm2: 0.1, lean: -0.03, mood: 'joy', gaze: [1, -0.5] });
  },
  plea(P, t) {
    // a vault of stone all round them. The rocket has flown against it and falls down in sparks
    const line = { col: [0.1, 0.09, 0.1], k: 1 },
      arch = (a, r) => [cos(a) * (3.05 + r * 0.95), 0.05 + sin(a) * (1.72 + r * 1.0)],
      ring = (r) => Array.from({ length: 25 }, (_, k) => arch((k / 24) * PI, r));
    P.fill(cast.keep('lettervault', () => [[-3.98, -1.35], [-3.98, 2.76], [3.98, 2.76], [3.98, -1.35], [3.05, -1.35], ...ring(0), [-3.05, -1.35]]), { ink: 0.5, key: 0, body: 0, a: 0.95 }); // prettier-ignore
    const joint = { w: 0.055, raw: true, col: [0.98, 0.94, 0.85], k: 1, pure: true, a: 0.85, dry: 0.3, even: 0.5 };
    P.stroke(cast.keep('vaultcourse', () => ring(0.5).map((e) => [...e, 1])), joint);
    for (let k = 0; k < 13; k++) {
      const a = ((k + 0.5) / 13) * PI,
        a2 = (k / 13) * PI;
      P.stroke([[...arch(a, 0), 1], [...arch(a, 0.5), 1]], joint);
      if (k) P.stroke([[...arch(a2, 0.5), 1], [...arch(a2, 1.25), 1]], joint);
    }
    for (const s of [-1, 1]) for (const y of [-0.4, -0.88]) P.stroke([[s * 3.07, y, 1], [s * 3.96, y, 1]], joint);
    cast.old(P, -1.75, -1.28, 2.45, { hatOn: 0, arm: 0.6, arm2: 0.3, mood: 'sad', gaze: [1.4, 3] });
    cast.boy(P, -0.45, -1.28, 1.6, { arm: 2.5, arm2: 0.4, tilt: -0.1, mood: 'sad', gaze: [1.4, 3] });
    P.stroke(cast.keep('letterring', () => Array.from({ length: 33 }, (_, k) => [1.55 + cos((k / 32) * TAU + 1.8) * 0.8, -1.12 + sin((k / 32) * TAU + 1.8) * 0.2, 1])), { ...line, w: 0.08, raw: true, even: 0.4, dry: 0.4, seed: 6 }); // prettier-ignore
    P.stroke(way('1.55 -.95 .4, 1.5 0 .8, 1.52 1.38 1'), { ...line, w: 0.07, dry: 0.5, seed: 8 });
    for (let k = 0; k < 9; k++) {
      const a = PI + ((k + 0.5) / 9) * PI,
        l = 0.6 + 0.3 * abs(cos(a));
      P.stroke([[1.52 + cos(a) * 0.14, 1.4 + sin(a) * 0.05, 1], [1.52 + cos(a) * l * 0.7, 1.38 + sin(a) * l * 0.35, 0.9], [1.52 + cos(a) * l * 1.05, 1.3 + sin(a) * l * 0.95, 0.4]], { ...line, w: 0.055, dry: 0.3, seed: k }); // prettier-ignore
    }
  },
  // he wipes his face, and knows what he has to do
  reads(P, t) {
    const c = P.cam,
      s = t - 11.5,
      up = sm(0.5, 1.1, s);
    c.x = 0.1;
    c.y = lerp(0, 0.12, up);
    c.z = lerp(1.0, 1.08, sm(0, 1.6, s));
    P.night(1);
    overAll(P, { col: [0.2, 0.27, 0.4], k: 0.7, ink: 1.0, ink2: 1.15 });
    P.lamps.push([-3.4, 1.4, 6, [1, 0.62, 0.28], 0.55]);
    P.layer(0.7);
    glitter(P, 0, 0.8, 16, 4, t, [0.6, 0.66, 0.8], 0.4, 26);
    this.boats(P, t, 26, -7);
    P.layer(1);
    cast.close(P, 'kid', -0.2, -0.4, 3.7, {
      won: wonBy(4, sm(0.6, 1.5, s)),
      mood: ['sad', 'proud', up],
      gaze: [lerp(0.8, 4.4, up), lerp(-3.6, 2.4, up)],
      tear: ramp(-0.5, 1.5, s),
      lit: [-1, 'fire', 0.6],
      blink: hump(0.5, 0.58, 0.66, 0.78, s),
      t,
    });
  },
};
