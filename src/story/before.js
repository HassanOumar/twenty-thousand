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
// held upright there is picture far below the middle band: from y on everything sinks into one colour instead of ending at an edge
function goesDown(P, y, o) {
  if (P.cam.y - P.h > y) return;
  for (const [a, b, k] of [[y, y - 1.2, 0], [y - 1.2, -45, 1]]) P.fill([[-45, a], [45, a], [45, b], [-45, b]], { ...o, a: k, a2: 1, key: 0, body: -1 }); // prettier-ignore
}
// all of it lies in one huge cave: the rock over everything, its lower edge at y, with the roots of our fields hanging through
function stoneRoof(P, id, y, t, o = {}) {
  const { col = [0.3, 0.22, 0.2], ink = 0.68, a = 1, roots = 13, key = 0.5 } = o,
    low = cast.keep('roof' + id, () =>
      Array.from({ length: 73 }, (_, k) => {
        const tooth = max(0, cast.rnd(k >> 2, id.length + 41) - 0.55) * [0.4, 1, 0.75, 0.2][k & 3];
        return [-18 + k * 0.5, 0.16 * sin(k * 0.55) + 0.1 * sin(k * 1.7) - 1.5 * tooth];
      }),
    );
  P.push(0, y);
  P.fill(cast.keep('rock' + id, () => [...low, [18, 60], [-18, 60]]), { col, ink, key, body: 0.6, a, pure: true });
  for (let k = 0; k < 16; k++) {
    // layers and cracks in the stone
    const x = -11 + 22 * cast.rnd(k, 42),
      h = 0.35 + 1.5 * cast.rnd(k, 43);
    P.stroke([[x, h, 0.3], [x + 0.6, h + 0.14, 1], [x + 1.4 + cast.rnd(k, 44), h + 0.05, 0.3]], { w: 0.07, a: 0.35 * a, dry: 0.75, seed: k }); // prettier-ignore
  }
  for (let k = 0; k < roots; k++) {
    const e = low[Math.round((0.16 + (0.68 * (k + cast.rnd(k, 45))) / roots) * 72)],
      l = 0.35 + 1.0 * cast.rnd(k, 46) ** 1.5,
      b = 0.05 * sin(t * 0.7 + k * 1.9) + 0.35 * (cast.rnd(k, 47) - 0.5);
    P.stroke([[e[0], e[1] + 0.2, 1.3], [e[0] + 0.4 * b, e[1] - 0.45 * l, 0.9], [e[0] + b, e[1] - 0.8 * l, 0.5], [e[0] + 2.2 * b, e[1] - 1.15 * l, 0.15]], { w: 0.075, col: [0.4, 0.28, 0.18], a: 0.9 * a, dry: 0.25, seed: k, pure: true }); // prettier-ignore
  }
  P.pop();
}
// a moon of paper with a lamp in it, on a rope
function moonOnRope(P, x, y, r, t, col, up = 9) {
  const b = 0.04 * sin(t * 0.7);
  P.stroke([[x, y + up, 1], [x + b * 0.4, y + r, 1]], { w: 0.035, col: [0.3, 0.24, 0.2], dry: 0.2, seed: 8, pure: true });
  P.push(x + b, y, b, r);
  P.fill(cast.keep('ropemoon', () => cast.E(0, 0, 1, 1, 30)), { col, ink: 0, ink2: 0.12, key: 0.6, body: 0.2, pure: true });
  for (const k of [-0.5, 0, 0.5]) P.stroke([[k * 0.5, 0.97, 0.4], [k * 1.25, 0, 1], [k * 0.5, -0.97, 0.4]], { w: 0.035, col: [0.45, 0.38, 0.3], a: 0.55, dry: 0.4, seed: k + 3, pure: true }); // prettier-ignore
  P.fill(way('-.24 .95, -.2 1.12, .2 1.12, .24 .95'), { col: [0.3, 0.22, 0.17], key: 0.3, body: 0, pure: true });
  P.pop();
}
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
  // the head of the long one, as it stands on the bow of a dragon boat: carved, painted, with a round eye
  DRAGON = {
    skull: way('-1.1 -.3, -1.15 .3, -.75 .62, -.3 .72, .1 .95, .42 .74, .7 .5, 1.05 .5, 1.35 .66, 1.56 .5, 1.6 .24, 1.42 .1, 1.05 .1, .7 .02, .3 .06, 0 -.12, -.4 -.34'),
    jaw: way('-.95 -.1, -.3 -.16, .1 -.2, .55 -.22, 1.05 -.16, 1.36 -.02, 1.3 -.26, .95 -.46, .35 -.58, -.35 -.62, -.9 -.5'),
    horn: way('-.28 .74 1.2, -.62 1.02 1, -1.02 1.12 .8, -1.5 1.42 .3'),
    twig: way('-.78 1.08 .8, -1.02 1.38 .6, -1.08 1.62 .2'),
    brow: way('-.12 .66 .5, .2 .84 1.2, .52 .64 .9, .72 .42 .3'),
    lip: way('.02 -.06 .4, .45 .04 .9, .95 .06 1, 1.36 .06 .9, 1.52 .22 .4'),
    nose: way('1.18 .42 .5, 1.3 .52 1, 1.43 .44 .9, 1.36 .32 .4'),
    cheek: way('-.7 -.3 .4, -.42 -.02 1, -.5 .32 .8, -.8 .5 .3'),
    tuft: way('-.42 -.2, -.75 .1, -1.25 .12, -1.95 .34, -1.45 -.06, -1.75 -.22, -1.2 -.2, -1.3 -.5, -.9 -.34'),
  },
  SCALE_EDGE = way('-.66 .06 .4, -.32 .82 1, .2 .96 .8, .7 .62 .3'),
  PLATE_S = way('-.62 -.78, -.75 .1, -.35 .92, .25 1.02, .78 .62, .5 0, .42 -.62, -.1 -.98');
const REED = way('-.09 0, -.07 .45, .03 .8, .2 1, .1 .75, .04 .4, .07 0');
// rings on the water, seen from the side: they grow and are gone
function ripple(P, x, y, r, a, seed = 1) {
  if (a <= 0.01) return;
  P.push(x, y, 0, r, r * 0.16);
  P.stroke(
    cast.keep('ripple', () => cast.E(0, 0, 1, 1, 28).concat([[1, 0]])),
    { w: 0.05 / max(0.3, r * 0.6), col: 'white', a, raw: true, even: 0.9, dry: 0.45, seed },
  );
  P.pop();
}
// the long one swims to the left; its nose is at x. One sees no end of it
function longOne(P, x, t) {
  const Y = (s) => -3.3 + 0.5 * sin(s * 0.42 + t * 1.1) * min(1, 0.25 + s * 0.12),
    x0 = P.cam.x - P.w - 2,
    x1 = P.cam.x + P.w + 2,
    green = [0.2, 0.46, 0.4],
    blue = [0.16, 0.36, 0.5];
  for (let k = 60; k--;) {
    const s = 1.6 + k * 0.66;
    if (x + s < x0 || x + s > x1) continue;
    const y = Y(s),
      r = 1.4 * min(1, 0.66 + s * 0.07),
      a = (Y(s + 0.3) - Y(s - 0.3)) / 0.6;
    // rowers sit on its back, the light behind their eyes just under the water; their oars beat all at once
    if (k % 2) {
      const beat = 0.5 * sin(t * 2.4 - k * 0.12);
      P.stroke(
        [
          [x + s + 0.1, y + r * 0.8, 0.7],
          [x + s + 0.55 + beat * 0.6, y - 0.3, 1],
          [x + s + 0.9 + beat, y - r - 0.65, 1.7],
        ],
        { w: 0.075, a: 0.75, dry: 0.35, raw: true, seed: k },
      );
      cast.speck(P, x + s, y + r * 0.55, 1.5, 0.8, 1);
    }
    P.push(x + s, y, a, r);
    P.fill(PLATE_S, { col: k % 2 ? green : blue, k: 0.95, ink: 0.15, ink2: 1.7, key: 0.35 + (k % 2) * 0.22, soft: true, body: 0.5 });
    P.stroke(SCALE_EDGE, { w: 0.07, a: 0.8, dry: 0.45, seed: k });
    P.pop();
    if (k % 3 === 0) P.glow(x + s, y - 0.1, 0.9, 'fire', 0.16);
  }
  P.push(x + 1.75, Y(0.3) + 0.08, 0.07 * sin(t * 1.1), -1.6, 1.6);
  for (let k = 0; k < 3; k++) {
    P.push(0, 0.34 * k - 0.2, 0.1 * sin(t * 1.7 + k) + 0.18 * (1 - k));
    P.fill(DRAGON.tuft, { col: k & 1 ? 'gold' : [0.24, 0.58, 0.48], k: 0.9, ink: 0.25, ink2: 0.9, key: 0.45 + k * 0.1, soft: true });
    P.pop();
  }
  const open = 0.1 + 0.05 * sin(t * 1.3);
  P.push(-0.7, -0.2, -open);
  P.push(0.7, 0.2);
  P.fill(DRAGON.jaw, { col: green, k: 0.95, ink: 0.5, ink2: 1.5, key: 0.7, soft: true });
  P.pop();
  P.pop();
  P.glow(0.75, -0.06, 0.95, 'fire', 0.75); // a lamp burns in its mouth
  P.fill(DRAGON.skull, { col: green, k: 0.95, ink: 0.08, ink2: 1.0, key: 0.95, soft: true });
  for (const X of [0.5, 0.72, 0.94, 1.16, 1.36]) P.fill([[X - 0.075, 0.07], [X, -0.13], [X + 0.075, 0.08]], { col: 'white', key: 1.1, body: 0 }); // prettier-ignore
  P.stroke(DRAGON.horn, { w: 0.17, col: 'gold', dry: 0.15, seed: 1 });
  P.stroke(DRAGON.twig, { w: 0.11, col: 'gold', dry: 0.15, seed: 2 });
  P.stroke(DRAGON.cheek, { w: 0.07, dry: 0.3, seed: 3 });
  P.stroke(DRAGON.lip, { w: 0.07, col: 'gold', dry: 0.15, seed: 4 });
  P.stroke(DRAGON.nose, { w: 0.06, dry: 0.2, seed: 5 });
  // the round eye that is painted on every boat, so that it finds its way
  P.dot(0.3, 0.46, 0.215, 0.2, 'white', 1);
  P.dot(0.33, 0.45, 0.135, 0.135, [1.4, 0.7, 0.2]);
  P.dot(0.35, 0.44, 0.06, 0.085, 'ink');
  P.glow(0.33, 0.45, 1.1, 'fire', 0.7);
  P.stroke(DRAGON.brow, { w: 0.15, dry: 0.1, seed: 6 });
  for (const s of [0, 1]) {
    const l = [];
    for (let k = 0; k <= 8; k++) l.push([1.42 - k * 0.36 + 0.25 * sin(k * 0.6), 0.3 - s * 0.25 + 0.16 * sin(t * 2 - k * 0.8 + s) - k * k * 0.012, 1 - k * 0.1]);
    P.stroke(l, { w: 0.05, col: 'gold', dry: 0.15, seed: 7 + s });
  }
  P.pop();
}
tales['before-river'] = {
  title: 'A river of silver',
  mood: 'place',
  len: 8.2 + OPENING,
  say: [[0.4, 3.0, 'A river of silver,|deep under the ground.', { at: [0.27, 0.19], dark: true }]],
  cues: [
    [0.4, () => emit('taletheme', { who: 'apprentice', len: 2.5 })],
    [1.7, () => snd.play('drip', { v: 0.7 })],
    [3.1, () => emit('taletheme', { who: 'emperor', len: 4 })],
    [3.4, () => snd.play('eye', { v: 0.6 })],
  ],
  draw(P, t) {
    const c = P.cam,
      bx = lerp(-1.6, 1.9, sm(-2, 9, t)),
      hx = 10.4 - (t - 2.9) * 4.1, // the nose of the long one
      under = sm(4.6, 5.8, t), // it is right below, and everything on the water is lifted
      wake = hump(1.5, 2.6, 7.5, 9.5, t),
      by = 0.03 * sin(t * 1.5) + 0.07 * wake * sin(t * 3.1) + 0.3 * under,
      tilt = 0.03 * sin(t * 1.2) + 0.1 * hump(1.6, 2.6, 3.2, 4.4, t) * sin(t * 3.1) - 0.09 * hump(4.4, 5.2, 5.6, 7, t),
      wide = sm(2.3, 4.7, t);
    c.z = lerp(2.35, 1, wide);
    c.x = lerp(bx + 0.35, 0.3, wide);
    c.y = lerp(0.62, -1.75, wide);
    P.night(0.94);
    P.paper(0.25, 1);
    const L = [bx + 1.42, by + 0.98];
    P.lamps.push([...L, 2.5, 'fire', 0.8], [hx + 1.6, -3.0, 3.6, 'fire', 0.5 * sm(2.4, 3.4, t)]);
    // whole hills, from the water to the water, and all of them end below the rock
    for (const [x0, x1, h, col] of [[-6.4, -0.6, 0.95, 'indigo'], [-1.8, 4.6, 1.05, 'indigo'], [5.2, 11, 0.9, 'indigo'], [-11, -4.2, 0.7, 'malachite'], [2.6, 7.6, 0.6, 'malachite']]) { // prettier-ignore
      const l = cast.keep('hill' + x0, () => Array.from({ length: 33 }, (_, k) => [lerp(x0, x1, k / 32), 0.6 + h * sin((k / 32) * PI) ** 1.7, 1]));
      P.fill(l, { col, k: 0.5, ink: 0.35, ink2: 0.6, key: 0, body: 0.2 });
      P.stroke(l, { w: 0.03, a: 0.6, raw: true, dry: 0.5, even: 0.6, seed: 4 });
    }
    stoneRoof(P, 'river', 2.4, t, { col: [0.24, 0.22, 0.24], roots: 6 });
    // the river: a sheet of silver, cut open in front like a cake
    const edge = Array.from({ length: 41 }, (_, k) => {
      const X = c.x - 10 + k * 0.5;
      return [X, -0.62 + 0.035 * sin(X * 1.9 + t * 1.5) + 0.03 * sin(X * 3.7 - t * 2.1) + 0.2 * under * exp(-(((X - bx) / 3) ** 2)), 1];
    });
    P.fill([...edge, [c.x + 10, -10], [c.x - 10, -10]], { col: [0.1, 0.2, 0.27], k: 0.9, ink: 0.3, ink2: 2.2, key: 0, body: -1 });
    // silver dust sinks through the deep, and is pushed aside by what comes
    for (let k = 0; k < 70; k++) {
      const X = c.x + (((cast.rnd(k, 75) * 20 - t * (0.15 + 0.5 * wake)) % 20) + 20) % 20 - 10,
        Y = -0.9 - 5.6 * ((cast.rnd(k, 76) + t * 0.012) % 1);
      P.dot(X, Y, 0.02, 0.014, [0.7, 0.82, 0.86], 0.25 + 0.45 * abs(sin(t * 0.9 + k * 1.7)));
    }
    if (hx < 12) longOne(P, hx, t);
    P.fill([[c.x - 10, 0.62], [c.x + 10, 0.62], ...[...edge].reverse()], { col: [0.62, 0.68, 0.74], k: 0.95, ink: 0.95, ink2: 0.2, key: 0.2, body: 0.5 }); // prettier-ignore
    glitter(P, c.x, 0.5, 15, 0.95, t, [0.95, 0.97, 1], 0.8, 46);
    P.stroke(edge, { w: 0.055, col: 'white', a: 0.9, raw: true, dry: 0.3, even: 0.6, seed: 4 });
    // the light of the lantern lies on the silver
    glitter(P, L[0], 0.02, 0.9, 0.62, t * 1.6, 'fire', 0.95, 18);
    // first only a ring that comes from far away
    for (let k = 0; k < 4; k++) {
      const u = (t - 1.1 - k * 0.42) / 2.6;
      if (u > 0 && u < 1) ripple(P, bx + 3.4 - u * 0.5, -0.05, 0.4 + u * 4.2, 0.85 * (1 - u) ** 1.2, k);
    }
    // the child sits low in the boat
    const warn = sm(1.7, 2.3, t);
    P.push(bx, by, tilt);
    P.stroke(way('.62 .1 1.2, .95 .75 1, 1.2 1.3 .8, 1.42 1.34 .5'), { w: 0.06, col: [0.5, 0.34, 0.18], dry: 0.2, seed: 2 });
    P.pop();
    const A = P.push(bx, by, tilt).at(-0.05, -0.06);
    P.pop();
    cast.kid(P, ...A.slice(0, 2), 1.5, {
      won: wonBy(1),
      crouch: 1,
      t,
      wind: 0.25,
      lean: tilt * -0.6,
      look: lerp(-0.1, -0.42, warn) + 0.25 * sm(6.4, 7.4, t),
      mood: warn > 0.5 ? 'afraid' : 'calm',
      gaze: warn > 0.5 ? [lerp(bx + 3, max(-9, hx + 2), sm(2.6, 3.6, t)), -2.6] : [bx + 1.9, -0.2],
    });
    P.push(bx, by, tilt);
    P.fill(HULL, { ink: 0.9, ink2: 1.5, key: 0.95, col: 'clay', k: 0.7, soft: true });
    P.stroke(way('-1.0 .33 .6, -.75 .15 1, 0 .1 1, .75 .16 1, 1.1 .4 .6'), { w: 0.04, col: 'gold', dry: 0.3, seed: 3 });
    P.pop();
    const l = P.push(bx, by, tilt).at(1.42, 1.34);
    P.pop();
    cast.lantern(P, l[0], l[1] - 0.24, 0.8, { col: 'fire', lit: 0.8, sway: 0.05 * sin(t * 1.6) + 0.42 * hump(1.6, 2.5, 3.4, 6, t) * sin(t * 4.2) });
    P.glow(l[0], l[1] - 0.24, 1.0, 'fire', 0.25);
    // reeds in the dark, close to us
    P.layer(1.7);
    for (let k = 0; k < 15; k++) {
      const h = 2.2 + 2.2 * cast.rnd(k, 72);
      P.push((k < 9 ? -10.6 : 9.6) + cast.rnd(k, 71) * 3.4, -4.7, 0.03 * sin(t * 0.8 + k) + 0.3 * (cast.rnd(k, 73) - 0.5) + 0.07 * under * sin(t * 2.6 + k * 0.3), 1, h);
      P.fill(REED, { ink: 2.4, key: 0, body: -1 });
      P.pop();
    }
    P.layer(1);
    goesDown(P, -8.4, { col: [0.1, 0.2, 0.27], k: 0.9, ink: 2.1 });
    openInto(P, t, 8.2, l[0], l[1] - 0.24, { yaw: -0.5 });
  },
};
// ── 3: a town of paper stands up on a sheet, house after house
// a small stage with real depth: x to the right, y up, z away from us; eye = { x, y: how high, z, h: where the horizon lies }
const FAR0 = 7,
  seenBy = (e) => (x, y, z) => {
    const k = FAR0 / max(0.6, FAR0 + z - e.z);
    return [(x - e.x) * k, e.h + (y - e.y) * k, k];
  };
// a house of paper. lit: a lamp burns behind its windows
function paperHouse(P, eye, q, lit) {
  const { x, z, w, d, h, y: Y = 0 } = q,
    at = seenBy(eye),
    L = x - w / 2,
    R = x + w / 2,
    ridge = Y + h + w * 0.34,
    wall = (p, o) => P.fill(p, { col: 'white', k: 0.72, key: 0.45, body: 0.7, ...o }),
    roof = q.col ? { col: q.col, k: 0.55 } : {},
    hole = (x0, x1, y0, y1) => P.fill([at(x0, Y + y0, z), at(x0, Y + y1, z), at(x1, Y + y1, z), at(x1, Y + y0, z)], { col: [1.15, 0.72, 0.26], k: lit, ink: 2.0 * (1 - lit), key: 0.75, body: -1 }); // prettier-ignore
  if (!Y) P.fill([at(L - 0.25, 0, z - 0.12), at(R + 0.5, 0, z - 0.12), at(R + 0.75, 0, z + d + 0.3), at(L, 0, z + d + 0.3)], { ink: 1.6, key: 0, a: 0.5, body: -1 }); // prettier-ignore
  const X = eye.x > x ? R : L;
  wall([at(X, Y, z), at(X, Y, z + d), at(X, Y + h, z + d), at(X, Y + h + w * 0.3, z + d / 2), at(X, Y + h, z)], { ink: 0.84, ink2: 1.1 });
  wall([at(L, Y, z), at(L, Y + h, z), at(R, Y + h, z), at(R, Y, z)], { ink: 0.33, ink2: 0.52, key: 0.6 });
  if (!q.gate) {
    for (const f of [-0.31, 0.31]) hole(x + (f - 0.13) * w, x + (f + 0.13) * w, h * 0.36, h * 0.78);
    if (!Y) hole(x - 0.1 * w, x + 0.1 * w, 0, h * 0.7);
    const p = at(x, Y + h * 0.55, z);
    if (lit > 0.05) P.glow(p[0], p[1], 1.2 * p[2] * w, 'gold', 0.4 * lit);
  }
  // the roof: two wings on one ridge
  const len = d * 0.5 + 0.34 * w;
  for (const s of [1, -1]) {
    const e = z + d / 2 + len * 0.81 * s,
      f = ridge - len * 0.46,
      side = (m) => [at(x + m * w * 0.36, ridge, z + d / 2), at(x + m * w * 0.5, lerp(ridge, f, 0.62), lerp(z + d / 2, e, 0.62)), at(x + m * w * 0.74, f + 0.09 * w, e), at(x + m * w * 0.34, f, e)]; // prettier-ignore
    wall([...side(1), ...side(-1).reverse()], { ink: s > 0 ? 1.35 : 0.36, ink2: s > 0 ? 1.35 : 0.67, key: s > 0 ? 0.5 : 0.85, ...roof });
  }
}
// paper stands up whole, a little small at first, from the point p on the ground
function grows(P, p, u, f) {
  if (u <= 0) return;
  P.push(p[0], p[1], 0, lerp(0.6, 1, foldUp(u)));
  P.push(-p[0], -p[1]);
  f();
  P.pop();
  P.pop();
}
// slowly off the ground, past the top, and back
const foldUp = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : sm(0, 0.72, u) * 1.09 - 0.09 * sm(0.72, 1, u));
// our village, as the opening shows it: the same houses in the same order, the pine, the plum tree, the hill. x of the opening → x on the sheet
const onSheet = (x) => (x - 0.8) * 0.92,
  HOMES = VILLAGE.map(([x, , s, col, floors], i) => ({ x: onSheet(x), z: i < 5 ? 2.7 : 0.9, w: s * 0.9, d: 1.1, h: s * 0.62, col, floors, i, t0: 1.0 + 0.25 * i })).sort((a, b) => b.z - a.z),
  HILLX = 6.7,
  // two who stand on the hill, cut from paper: one high in all
  BIGHAT = [way('-.1 .7, -.2 .3, -.27 0, .27 0, .2 .3, .1 .7'), way('-.1 .74, -.07 .64, 0 .6, .07 .64, .1 .74, .07 .84, -.07 .84'), way('-.36 .78, 0 1.02, .36 .78, .16 .81, -.16 .81')],
  SMALL = [way('.02 .48, .3 .92, .4 .86, .16 .36'), way('-.15 .58, -.28 0, .28 0, .15 .58'), way('-.06 .88, 0 1.07, .06 .88'), way('-.21 .73, -.15 .59, 0 .53, .15 .59, .21 .73, .15 .87, 0 .93, -.15 .87')];
tales['before-town'] = {
  title: 'Cut from paper',
  mood: 'place',
  len: 7.7 + OPENING,
  say: [
    [0.5, 2.6, 'A town, cut from paper.', { at: [0.5, 0.1], dark: true }],
    [3.5, 5.6, 'It looked like our village.', { at: [0.5, 0.1], dark: true }],
  ],
  cues: [
    [0.3, () => emit('taletheme', { who: 'apprentice', len: 2.5 })],
    [0.2, () => snd.play('brush', { v: 0.45, r: 1.4 })],
    ...HOMES.map((q) => [q.t0 + 0.05, () => snd.play('paperfold', { v: 0.8 - 0.04 * q.i })]),
    [2.95, () => snd.play('paperfold', { v: 0.9 })],
    [3.75, () => snd.play('paperfold', { v: 1 })],
    [3.9, () => emit('taletheme', { who: 'master', len: 2.5 })],
    [5.65, () => snd.play('paperfold', { v: 0.8 })],
    [6.5, () => snd.play('eye', { v: 0.8 })],
  ].sort((a, b) => a[0] - b[0]),
  draw(P, t) {
    // the eye begins high above the sheet and comes down until it stands where the opening saw the village from; then it goes near the two on the hill
    const low = sm(0.9, 3.5, t),
      near = sm(4.5, 6.2, t),
      eye = { x: lerp(-0.4, 0.5, sm(0, 4, t)) + 1.6 * near, y: lerp(7.6, 1.9, low), z: lerp(-0.6, 0.7, sm(0.4, 3.5, t)), h: lerp(4.6, 0.1, low) },
      at = seenBy(eye),
      go = sm(-0.6, 5.2, t),
      K = at(lerp(-6.6, 4.75, go), 0, lerp(-1.1, 0.7, go)),
      kh = 1.35 * K[2],
      c = P.cam;
    c.z = lerp(1, 1.42, near);
    c.x = lerp(0, 2.35, near);
    c.y = lerp(0, 0.05, near);
    P.night(1);
    P.paper(1.5, 2.1);
    const spark = [K[0] + 0.3 * kh, K[1] + 1.06 * kh],
      top = at(HILLX, 1, 2.2);
    P.lamps.push([K[0] + 0.4, K[1] + 0.5, 3.4, 'fire', 0.85], [at(-2, 1, 2)[0], at(0, 1, 2)[1], 6.5, [1, 0.7, 0.34], 0.55 * sm(1, 3.5, t) * (1 - 0.8 * sm(6.0, 6.6, t))], [top[0], top[1] + 0.8, 3, 'gold', 0.5 * sm(3.6, 4.6, t)]);
    // over the sheet no sky, only stone; and somebody has hung up a moon
    const roofY = lerp(9.5, 2.95, low) - 0.7 * near;
    moonOnRope(P, -5.3, roofY - 1.15, 0.46, t, [0.95, 0.84, 0.6]);
    P.glow(-5.3, roofY - 1.15, 1.3, 'gold', 0.3);
    stoneRoof(P, 'town', roofY, t, { col: [0.36, 0.25, 0.19], roots: 9 });
    // the sheet, and what lies under it: nothing
    P.fill([at(-13, 0, -3), at(-13, 0, 18), at(13, 0, 18), at(13, 0, -3)], { col: 'white', k: 0.7, ink: 0.62, key: 0.35, body: 0.6 });
    P.stroke([[...at(-13, 0, -3).slice(0, 2), 1], [...at(13, 0, -3).slice(0, 2), 1]], { w: 0.07, dry: 0.2, even: 0.4, seed: 2 }); // prettier-ignore
    // behind the village a great gate stands up, which we never had; and somebody opens his eyes in it
    const open = sm(6.5, 6.8, t) * (1 - hump(7.0, 7.09, 7.13, 7.25, t)),
      GX = 2.6,
      GZ = 8.6,
      GATE = { x: GX, z: GZ, w: 5.6, d: 1.6, h: 2.8, gate: true };
    grows(P, at(GX, 0, GZ), ramp(5.6, 6.2, t), () => {
      const p = at(GX, 0, GZ);
      paperHouse(P, eye, GATE, 0);
      paperHouse(P, eye, { ...GATE, y: 3.7, w: 4.0, h: 2.0, z: GZ + 0.3, d: 1.2 }, 0);
      P.fill([[-1.05, 0], [-1.05, 1.7], [-0.6, 2.3], [0.6, 2.3], [1.05, 1.7], [1.05, 0]].map(([x, y]) => at(GX + x, y, GZ)), { ink: 2.6, key: 0.7, body: -1 }); // prettier-ignore
      for (const s of [-1, 1]) {
        const e = at(GX + s * 1.0, 4.8, GZ + 0.3);
        P.dot(e[0], e[1], 0.64 * p[2], 0.6 * p[2], [0.03, 0.02, 0.03]);
        if (open < 0.02) continue;
        P.dot(e[0], e[1], 0.54 * p[2], 0.5 * p[2] * open, [1.5, 0.62, 0.14]);
        P.dot(lerp(e[0], K[0], 0.05), e[1] - 0.06 * p[2], 0.15 * p[2], 0.4 * p[2] * open, [0.05, 0.02, 0.02]);
        P.glow(e[0], e[1], 1.8 * p[2] + 0.3, 'fire', 0.7 * open);
      }
    });
    // the hill, and on it two we know
    const up = (x) => 1.25 * max(0, cos(((x - HILLX) / 2.9) * PI * 0.5)),
      stands = (x, y, z, s, u, f) => {
        const p = at(x, y, z);
        grows(P, p, u, () => {
          P.push(p[0], p[1], 0, s * p[2]);
          f();
          P.pop();
        });
      },
      cutOut = (l) => l.forEach((p, k) => P.fill(p, { col: 'white', k: 0.8, ink: 0.4 * (1 - k / (l.length - 1)), key: 0.9, body: 0.7 }));
    grows(P, at(HILLX, 0, 2.3), ramp(3.0, 3.5, t), () => {
      P.fill(Array.from({ length: 17 }, (_, k) => at(HILLX - 2.9 + k * 0.3625, up(HILLX - 2.9 + k * 0.3625), 2.3)), { col: 'malachite', k: 0.4, ink: 0.22, key: 0.55, body: 0.7 }); // prettier-ignore
    });
    stands(onSheet(2.0), 0, 2.6, 1.35, ramp(2.6, 3.0, t), () => cast.pine(P, 0, 0, 1, { col: 'white', k: 0.6, seed: 5 }));
    stands(3.35, 0, 2.2, 1.15, ramp(2.8, 3.2, t), () => cast.plum(P, 0, 0, 1, { open: 1, k: 0.5 }));
    stands(HILLX - 0.35, up(HILLX - 0.35), 2.2, 2.25, ramp(3.6, 4.0, t), () => cutOut(BIGHAT));
    stands(HILLX + 0.7, up(HILLX + 0.7), 2.1, 1.3, ramp(3.9, 4.3, t), () => cutOut(SMALL));
    // the houses. When the gate looks, one window after the other goes dark
    for (const q of HOMES) {
      const lit = 1 - 0.94 * sm(6.1 + 0.07 * q.i, 6.35 + 0.07 * q.i, t);
      grows(P, at(q.x, 0, q.z), ramp(q.t0, q.t0 + 0.4, t), () => {
        paperHouse(P, eye, q, lit);
        if (q.floors > 1) paperHouse(P, eye, { ...q, y: q.h + q.w * 0.22, w: q.w * 0.7, h: q.h * 0.8, d: q.d * 0.7, z: q.z + 0.16 }, lit); // prettier-ignore
      });
    }
    // I hold my spark up to a face of paper that has my hair
    const sees = sm(6.6, 6.9, t);
    cast.kid(P, K[0], K[1], kh, {
      won: wonBy(2),
      walk: t * 7.5,
      step: 0.75 * (1 - sm(4.7, 5.2, t)),
      gaze: sees > 0.5 ? at(GX, 4.6, GZ).slice(0, 2) : t > 3.4 ? at(HILLX + 0.6, 2.3, 2.1).slice(0, 2) : at(lerp(-6.6, 4.75, go) + 1.5, 2.2, 1).slice(0, 2),
      mood: sees > 0.5 ? 'afraid' : 'wonder',
      hold: 'spark',
      t,
      wind: 0.2,
    });
    openInto(P, t, 7.7, spark[0], spark[1], { yaw: 0.7 });
  },
};

// ── 4: one stroke of a great brush is a wall, and the snow on it is old
const WALLTOP = way('-15 -.6, -11.5 -1.5, -8 -.75, -5 -.35, -2 -1.1, .8 -1.75, 3.4 -1.1, 5.6 .1, 7.4 .75, 10.5 1.3, 14.5 1.1'),
  // it goes on over hill after hill: how near, its line, how thick the wall, how many teeth, where the towers stand
  RANGE = [
    { d: 0.8, l: way('6.5 -.1, 7.4 .4, 8.5 .95, 10.2 1.3, 12 .5, 15 1.4, 18 .8'), w: 0.44, n: 26, towers: [0.4, 0.86] },
    { d: 0.62, l: way('-15 1.2, -12 2.1, -8.6 1.1, -5.6 .35, -2.6 1.2, -.4 1.05, 2.4 -.1, 4.2 -.8'), w: 0.27, n: 40, towers: [0.2, 0.8] },
    { d: 0.45, l: way('-11 -.2, -7.5 .7, -4.5 .5, -1.8 1.3, .6 1.0, 3.2 2.3, 5.4 2.0, 8 3.1, 11 2.3, 15 2.9'), w: 0.17, n: 48, towers: [0.4, 0.62, 0.8] },
  ];
function snow(P, t, k = 1, wind = 1) {
  for (let i = 0; i < 130 * k; i++) {
    const d = 0.5 + cast.rnd(i, 51),
      w = P.w * 1.1,
      h = P.h * 1.1,
      r = (0.026 * d) / max(1, P.cam.z) ** 0.6,
      X = ((cast.rnd(i, 52) * 2 * w - t * (0.9 + d * 0.8) * wind + 0.3 * sin(t + i)) % (2 * w)) - w,
      Y = ((cast.rnd(i, 53) * 2 * h - t * (0.5 + d * 0.6)) % (2 * h)) - h;
    P.dot(P.cam.x + (X < -w ? X + 2 * w : X), P.cam.y + (Y < -h ? Y + 2 * h : Y), r, r, 'white', 0.85);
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
// the soft line through the points l, cut into n equal steps
const evenSteps = (P, id, l, n) =>
  cast.keep('even' + id, () => {
    const p = P.curve(l, false, 10),
      at = [0];
    for (let k = 1; k < p.length; k++) at.push(at[k - 1] + hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
    let i = 1;
    return Array.from({ length: n + 1 }, (_, k) => {
      const d = (at[p.length - 1] * k) / n;
      while (i < p.length - 1 && at[i] < d) i++;
      const u = (d - at[i - 1]) / (at[i] - at[i - 1]);
      return [lerp(p[i - 1][0], p[i][0], u), lerp(p[i - 1][1], p[i][1], u)];
    });
  });
// a wall along the line `top`: one wet stroke, then its teeth, then the snow on them
function wallOn(P, id, top, w, n, part, white, o = {}) {
  // o.gone: from this x on something has rolled the teeth flat
  if (part <= 0) return;
  P.stroke(
    cast.keep('wall' + id, () => top.map((q) => [q[0], q[1] - w * 0.42, 1])),
    { w, raw: true, col: [0.2, 0.22, 0.28], dry: 0.42, even: 0.25, part, seed: 11 + w * 10, pure: true },
  );
  const l = top.length - 1;
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n;
    if (u > part * 1.02 - 0.02) break;
    const i = min(l - 1, floor(u * l)),
      a = top[i],
      b = top[i + 1],
      s = w * 0.28 * sm(0.02, 0.05, part * 1.02 - u);
    if (a[0] > (o.gone ?? 99)) break;
    P.push(lerp(a[0], b[0], u * l - i), lerp(a[1], b[1], u * l - i), atan2(b[1] - a[1], b[0] - a[0]), s);
    P.fill(TOOTH, { col: [0.24, 0.26, 0.32], ink: 0.1, key: 0, body: 0, pure: true });
    if (white > 0) P.fill(TOOTHSNOW, { col: 'white', key: o.key ?? 0, body: 0, soft: true, a: white });
    P.pop();
  }
  if (white > 0)
    P.stroke(
      cast.keep('wallsnow' + id, () => top.map((q, k) => [q[0], q[1] + w * 0.03, 0.75 + 0.6 * cast.rnd(k >> 2, 3)])),
      { w: w * 0.24, col: 'white', raw: true, dry: 0.16, even: 0.4, part: white * part, seed: 7 },
    );
}
const TOOTH = way('-.5 -.2, -.5 1, .5 1, .5 -.2'),
  TOOTHSNOW = way('-.62 .85, -.45 1.35, 0 1.45, .5 1.3, .64 .85, 0 .95');
// a watchtower on it: dark, square, a lid of snow, nobody at home
function watchtower(P, x, y, s, white = 1, turn = 0) {
  P.push(x, y, turn, s);
  P.fill(way('-.42 -.16, -.36 .95, .36 .95, .42 -.16'), { col: [0.24, 0.26, 0.32], ink: 0.05, ink2: 0.35, key: 0.3, body: 0.2, pure: true });
  for (const X of [-0.17, 0.17]) P.fill([[X - 0.06, 0.45], [X - 0.06, 0.65], [X + 0.06, 0.65], [X + 0.06, 0.45]], { ink: 2, key: 0, body: 0 }); // prettier-ignore
  P.fill(way('-.62 .88, -.36 1.02, -.24 1.26, .24 1.26, .36 1.02, .62 .88'), { col: [0.18, 0.2, 0.26], ink: 0.1, key: 0.4, body: 0.2, pure: true });
  P.fill(way('-.64 .92, -.34 1.12, -.22 1.36, 0 1.41, .22 1.36, .34 1.12, .64 .92, .3 1.02, 0 1.08, -.3 1.02'), { col: 'white', key: 0.5, body: 0, soft: true, a: white });
  P.pop();
}
// what the snow falls from: where it hangs, how far below the rock, how big
const SIEVES = [[-5.6, 1.0, 0.9], [-0.4, 0.75, 1], [4.2, 1.15, 0.85], [8.3, 0.8, 1]]; // prettier-ignore
const SPIKE = way('-.1 .96, .02 1.2, .1 .96');
// the great wheel: iron, nails as long as a man, soldiers all round its rim, and in the middle an eye that does not turn with it
function greatWheel(P, x, y, R, turn, eye, to) {
  const IRON = [0.1, 0.1, 0.14];
  P.push(x, y, turn, R);
  for (let k = 0; k < 16; k++) {
    P.push(0, 0, (k / 16) * TAU);
    P.fill(SPIKE, { col: IRON, ink: 0.3, key: 0, body: 0, pure: true });
    P.pop();
  }
  for (let k = 0; k < 6; k++) P.stroke([[0, 0, 1.3], [0.9 * cos((k / 6) * TAU), 0.9 * sin((k / 6) * TAU), 0.9]], { w: 0.17, dry: 0.25, col: IRON, seed: k, pure: true }); // prettier-ignore
  P.stroke(cast.keep('hoop', () => cast.E(0, 0, 0.88, 0.88, 40).concat([[0.88, 0]])), { w: 0.32, raw: true, even: 0.3, dry: 0.2, col: IRON, seed: 4, pure: true }); // prettier-ignore
  for (const q of [0.74, 1.02]) P.stroke(cast.keep('hoop' + q, () => cast.E(0, 0, q, q, 40).concat([[q, 0]])), { w: 0.025, raw: true, dry: 0.4, col: [0.62, 0.42, 0.16], seed: 5, pure: true }); // prettier-ignore
  for (let k = 0; k < 20; k++) for (const d of [-0.028, 0.028]) P.dot(cos((k / 20) * TAU + d) * 0.88, sin((k / 20) * TAU + d) * 0.88, 0.02, 0.02, [1.5, 0.62, 0.14]); // prettier-ignore
  P.pop();
  P.glow(x, y, 1.4 * R, 'fire', 0.28 * eye);
  P.push(x, y, 0, R);
  P.dot(0, 0, 0.36, 0.36, IRON);
  P.dot(0, 0, 0.29, 0.27 * eye, [1.6, 0.6, 0.12]);
  P.dot(0.09 * to[0], 0.09 * to[1], 0.07, 0.2 * eye, [0.05, 0.02, 0.02]);
  P.pop();
  P.glow(x, y, 0.5 * R, 'fire', 0.4 * eye);
}
tales['before-wall'] = {
  title: 'Old snow',
  mood: 'place',
  len: 7.7 + OPENING,
  say: [
    [0.3, 2.3, 'It snowed, deep under the ground.', { at: [0.5, 0.09], dark: true }],
    [2.8, 5.4, 'My master’s sleeve.|He had come this way.', { at: [0.3, 0.15], get dark() { return phone.up; } }],
  ],
  cues: [
    [0.1, () => snd.play('brush', { v: 0.8, r: 2.4 })],
    [0.5, () => emit('taletheme', { who: 'apprentice', len: 2.5 })],
    [1.5, () => snd.play('brush', { v: 0.45, r: 1.2 })],
    ...[1.5, 2.0, 2.5].map((s) => [s, () => snd.play('steps', { v: 0.5 })]),
    [2.9, () => emit('taletheme', { who: 'master', len: 2.5 })],
    [5.3, () => snd.play('eye', { v: 0.8 })],
    [5.5, () => emit('taletheme', { who: 'emperor', len: 3 })],
    [6.45, () => snd.play('stamp', { v: 1 })],
    [6.6, () => snd.play('wood', { v: 0.8 })],
  ],
  draw(P, t) {
    const c = P.cam,
      part = sm(0, 1.9, t) * 0.92 + 0.08 * ramp(0, 2, t),
      top = evenSteps(P, 'near', WALLTOP, 120),
      tip = top[Math.round(part * (top.length - 1))],
      kx = lerp(-7.7, -1.8, sm(0.9, 3.1, t)) - 0.8 * sm(6.2, 7.4, t),
      ky = heightOf(top, kx),
      spear = [-0.95, heightOf(top, -0.95)], // somebody has stuck it into the snow
      wx = lerp(13.4, 1.6, ramp(5.0, 9.2, t)),
      wy = heightOf(top, wx),
      near = hump(2.0, 3.1, 4.7, 5.8, t); // first the brush, then the child, then how small it is
    c.z = lerp(lerp(1.35, 0.8, sm(4, 5.8, t)), 2.7, near);
    c.x = lerp(lerp(lerp(-7.5, -2.5, sm(0, 2, t)), 2.3, sm(4.3, 5.8, t)), kx + 0.75, near);
    c.y = lerp(lerp(-0.4, 0.75, sm(4.2, 5.8, t)), ky + 0.8, near);
    P.night(0.3);
    P.grey(0.55);
    P.paper(0.12, 0.02);
    // a moon without warmth
    P.layer(0.3);
    moonOnRope(P, 1.9, 1.9, 0.42, t, [0.9, 0.89, 0.86]);
    // hill after hill, and over every one the same wall
    [...RANGE].reverse().forEach(({ d, l, w, n, towers }, j) => {
      const ridge = evenSteps(P, d, l, 72),
        end = ridge[ridge.length - 1];
      P.layer(d);
      P.fill(
        cast.keep('slope' + d, () => [...ridge, [end[0], -5], [l[0][0], -5]]),
        { col: 'white', k: 0.6 + 0.12 * j, ink: 0.16 + 0.03 * j, ink2: 0.02, a: 1, a2: 0.4, key: 0, body: 0.5 },
      );
      // bare rock where the wind has taken the snow
      for (let k = 0; k < 15; k++) {
        const e = ridge[Math.round((0.04 + 0.92 * cast.rnd(k, 57 + j)) * (ridge.length - 1))],
          s = (0.5 + cast.rnd(k, 58)) * (0.5 + d);
        P.stroke([[e[0] + 0.1, e[1] - 0.5 * w - 0.2 * s, 0.4], [e[0] - 0.3 * s, e[1] - 0.9 * s, 1], [e[0] - 0.35 * s, e[1] - 1.5 * s, 0.3]], { w: 0.16 * s, col: [0.45, 0.47, 0.53], a: 0.34, dry: 0.85, seed: k, pure: true }); // prettier-ignore
      }
      wallOn(P, d, ridge, w, n, 1, 1);
      for (const u of towers) {
        const e = ridge[Math.round(u * (ridge.length - 1))];
        watchtower(P, e[0], e[1], w * 2.6);
      }
      // mist lies between the hills
      P.wash(j * 3 - 3, -1.5 + 0.2 * j, 9, 1.0, [0.9, 0.9, 0.92], 0.4, { seed: j + 2 });
    });
    // no sky: rock, and from it hang sieves on ropes, and out of them it snows
    P.layer(0.5);
    const roofY = 2.45 + 0.75 * sm(4.4, 5.8, t) + 1.3 * near;
    SIEVES.forEach(([x, l, s], j) => {
      const y = roofY - l,
        rock = 0.1 * sin(t * 2.1 + j * 2);
      for (const e of [-1, 1]) P.stroke([[x + 0.2 * e, roofY + 0.4, 1], [x + 0.6 * e * s, y + 0.1 + rock * e * 0.6, 1]], { w: 0.03, col: [0.26, 0.21, 0.18], dry: 0.2, seed: j, pure: true }); // prettier-ignore
      P.push(x, y, rock, s);
      P.fill(way('-.5 .06, -.28 .26, .02 .34, .3 .24, .5 .06'), { col: 'white', ink: 0, ink2: 0.15, key: 0.2, soft: true, body: 0.3 });
      P.fill(way('-.66 .14, -.56 -.1, .56 -.1, .66 .14'), { col: [0.5, 0.36, 0.22], ink: 0.1, ink2: 0.4, key: 0.6, body: 0.3, pure: true });
      for (let k = -4; k < 5; k++) P.stroke([[k * 0.13 - 0.05, -0.1, 0.8], [k * 0.13 + 0.05, 0.12, 0.8]], { w: 0.025, a: 0.5, dry: 0.3, seed: k + 5 });
      P.pop();
      for (let k = 0; k < 34; k++) {
        const u = (cast.rnd(k, 48 + j) + t * (0.16 + 0.08 * cast.rnd(k, 49))) % 1;
        P.dot(x + (cast.rnd(k, 50) - 0.5) * s * (1 + 1.4 * u) - 1.1 * u * u + 0.05 * sin(t * 2 + k), y - 0.12 * s - 4.4 * u, 0.034, 0.034, 'white', 0.9 * (1 - u * u));
      }
    });
    stoneRoof(P, 'wall', roofY, t, { col: [0.23, 0.22, 0.26], ink: 0.46, roots: 11 });
    P.layer(1);
    // the slope below the wall
    P.fill(
      cast.keep('drift', () => [...P.curve(way('-16 -2.6, -11 -3.2, -6 -2.1, -1.5 -3.1, 2.5 -3.3, 6 -1.7, 9 -1.2, 17 -.9'), false, 6), [17, -9], [-16, -9]]),
      { col: 'white', k: 0.75, ink: 0.04, ink2: 0.55, key: 0, body: 0.5 },
    );
    goesDown(P, -7.6, { col: 'white', k: 0.75, ink: 0.46 });
    // it comes over the hill, twice as high as the towers, and rolls towards me
    if (t > 5) {
      const dx = kx - wx,
        dy = ky + 0.8 - wy - 2.1;
      greatWheel(P, wx, wy + 2.1, 2.1, -(wx - 13.4) / 2.1, sm(5.2, 5.6, t), [dx / hypot(dx, dy), dy / hypot(dx, dy)]);
    }
    // the tower stood in its way: it falls over, whole, behind the wall
    const falls = max(0, t - 6.4);
    if (falls < 0.62) watchtower(P, 7.3 - 0.6 * falls, heightOf(top, 7.3) + 0.2 - 2.6 * falls * falls, 2.1, 1, 1.95 * min(1, falls * falls * 2.7));
    wallOn(P, 'near', top, 1.7, 62, part, sm(1.2, 2.9, t), { key: 0.35, gone: t > 5 ? wx - 0.5 : 99 });
    // its stones, hardly to be seen
    for (let k = 0; k < 60; k++) {
      const X = -14.5 + k * 0.36;
      if (X > tip[0] - 0.8) break;
      const y = heightOf(top, X) - 0.3 - 0.95 * cast.rnd(k, 56);
      P.stroke([[X - 0.16, y, 0.7], [X + 0.18, y + 0.01, 1]], { w: 0.03, col: [0.55, 0.57, 0.62], a: 0.5, dry: 0.6, seed: k }); // prettier-ignore
    }
    // old snow hangs in the air where it has rolled
    if (t > 5.2) P.wash(wx + 1.4, wy + 0.3, 4.2, 1.5, [0.86, 0.87, 0.9], 0.75, { seed: 3 });
    // the wet end of the stroke, as long as the brush is on the paper. Nobody sees who holds it
    if (part < 1) {
      const i = Math.round(part * (top.length - 1)),
        gone = 1 - ramp(0.92, 1, part),
        b = top[max(0, i - 6)],
        dx = tip[0] - b[0],
        dy = tip[1] - b[1];
      // every hair of it ends somewhere else
      if (i > 6)
        for (let k = 0; k < 13; k++) {
          const y = -0.72 + (k / 12 - 0.5) * 1.6,
            on = 0.25 + 0.5 * cast.rnd(k, 59) * sin((k / 12) * PI) + 0.12 * sin(t * 9 + k);
          P.stroke([[b[0] + 0.9 * cast.rnd(k, 60), b[1] + y, 0.4], [tip[0], tip[1] + y, 1.1], [tip[0] + dx * on, tip[1] + dy * on + y * 0.96, 0.7]], { w: 0.25, col: [0.16, 0.175, 0.23], dry: 0.4, a: gone, seed: k, pure: true }); // prettier-ignore
        }
      for (let k = 0; k < 8; k++) P.dot(tip[0] + 0.3 + 0.9 * cast.rnd(k, i >> 3), tip[1] - 1.6 + 1.9 * cast.rnd(k + 9, i >> 3), 0.03 + 0.04 * cast.rnd(k, 5), 0.03, [0.12, 0.12, 0.16], 0.8); // prettier-ignore
    }
    // the child comes out from behind the tower, and there are its steps
    if (t > 1.3) {
      for (let X = -7.2; X < min(kx, -1.8) - 0.12; X += 0.27) P.dot(X, heightOf(top, X) + 0.05, 0.055, 0.02, [0.42, 0.44, 0.5], 0.9);
      const walk = 1 - sm(2.7, 3.1, t) + 0.8 * hump(6.2, 6.5, 7.1, 7.4, t),
        far = sm(5.3, 5.8, t), // now it hears the wheel
        flap = (u) => 0.055 * sin(t * 5.5 - u * 5) * u;
      P.lamps.push([kx + 0.1, ky + 0.75, 1.5, 'fire', 0.35]);
      // a spear, and on it the only blue in the snow
      P.push(spear[0], spear[1] + 0.02, -0.06);
      P.stroke(way('0 -.1 1, 0 .6 1, 0 1.2 1'), { w: 0.06, col: [0.3, 0.2, 0.15], dry: 0.05, seed: 3, pure: true });
      P.fill(way('-.09 1.24, 0 1.6, .09 1.24, 0 1.14'), { col: [0.36, 0.39, 0.46], key: 0.3, body: 0, pure: true });
      P.stroke([0, 0.25, 0.5, 0.75, 1].map((u) => [-u * 0.5, 1.0 - 0.14 * u + flap(u) - 0.16 * u * u, 1 - 0.25 * u]), { w: 0.17, col: [0.12, 0.3, 0.78], dry: 0.12, even: 0.2, seed: 6, pure: true });
      P.pop();
      cast.kid(P, kx, ky + 0.02, 1.25, {
        won: wonBy(3),
        walk: t * 9,
        step: 0.8 * walk,
        lean: 0.1 * walk * (1 - far) - 0.05 * far,
        arm: 0.3,
        arm2: 0.2,
        mood: far > 0.5 ? 'afraid' : ['wonder', 'joy', 0.7 * sm(3.4, 4.2, t)],
        gaze: far > 0.5 ? [wx, wy + 2.1] : [spear[0], ky + 0.95],
        t,
        wind: 0.9,
      });
    }
    grows(P, [-7.7, heightOf(top, -7.7)], ramp(0.45, 0.85, t), () => watchtower(P, -7.7, heightOf(top, -7.7) + 0.1, 2.0, sm(1.4, 2.6, t)));
    snow(P, t, 1.2 * sm(0.8, 2, t), 1 + 0.8 * sm(4, 6, t));
    openInto(P, t, 7.7, kx, ky + 0.7, { yaw: 0.6 });
  },
};
// ── 5: the sea of a theatre
const SAIL = way('-.15 .1, -.55 .5, -.5 1.15, -.1 1.5, .1 1.5, .45 1.1, .4 .5, .1 .1');
// one row of the sea: a long wooden screw with paper waves on it. It turns, and the waves seem to run. half: how long to each side
function seaRow(P, y, half, s, turn, o) {
  const crest = [],
    n = Math.round((half * 2) / 0.09),
    wave = (u) => {
      // steep in front, long behind, with a curl on top: as the wood cutters draw it
      const q = u - floor(u);
      return s * (0.62 * q ** 1.7 * (1 - sm(0.78, 1, q)) + 0.04);
    };
  for (let k = 0; k <= n; k++) {
    const X = -half + (k * 2 * half) / n;
    crest.push([X, y + wave(X / (1.5 * s) - turn), 1]);
  }
  P.fill([...crest, [half, y - 0.75 * s], [-half, y - 0.75 * s]], { col: o.col, k: o.k ?? 0.9, ink: o.ink, ink2: o.ink + 0.7, key: o.key, body: 0.5 });
  const m = Math.ceil((half * 2) / (1.5 * s)) + 1;
  for (let k = -1; k <= m; k++) {
    const X = -half + (k + (((turn + half / (1.5 * s)) % 1) + 1) % 1) * 1.5 * s;
    // the curl of the crest, cut from white paper
    const c = X + 0.8 * 1.5 * s;
    if (abs(c) < half - 0.3 * s) {
      P.push(c, y + 0.4 * s, 0, s);
      P.fill(CURL, { col: 'white', k: 0.9, ink: 0.12, ink2: 0.4, key: o.key + 0.25, soft: true, body: 0.4 });
      P.pop();
    }
  }
  P.stroke(crest, { w: 0.055 * s, col: 'white', a: 0.8, raw: true, dry: 0.3, even: 0.6, seed: 3 });
}
const CURL = way('-.62 -.22, -.3 .02, -.06 .2, .2 .24, .4 .12, .42 -.06, .3 -.14, .2 -.06, .26 .04, .14 .08, .02 .0, .0 -.14, -.14 -.12, -.2 -.22, -.36 -.16'),
  CURTAIN = way('-1.7 5.6, -1.25 3, -.55 1, .45 -.6, .15 -1, .75 -2.6, .6 -5.6'),
  CLOUD = way('-1.3 0, -1.15 .22, -.8 .2, -.6 .48, -.15 .42, .1 .62, .5 .5, .62 .24, 1 .26, 1.25 0');
// a heavy red curtain, drawn aside
function drape(P, side, x, t) {
  P.push(x * side, 0, 0, side, 1);
  P.fill(
    cast.keep('drape', () => P.curve(CURTAIN, false, 6).concat(way('7 -5.6, 7 5.6'))),
    { col: [0.55, 0.1, 0.07], ink: 0.35, ink2: 0.9, key: 0.9, body: 0.5 },
  );
  // higher and lower than the middle band it simply hangs on
  if (phone.up) for (const [X, a, b, ink] of [[-1.7, 5.3, 30, 0.35], [0.6, -5.3, -30, 0.9]]) P.fill([[X, a], [X, b], [7, b], [7, a]], { col: [0.55, 0.1, 0.07], ink, key: 0.9, body: 0.5 }); // prettier-ignore
  for (let k = 0; k < 9; k++) {
    const b = 0.05 * sin(t * 0.7 + k);
    P.stroke([[-1.1 + k * 0.72, 5.4, 1], [-0.2 + k * 0.6 + b, 1.6, 0.9], [0.72 + k * 0.24, -0.7, 0.4]], { w: k % 2 ? 0.22 : 0.07, col: k % 2 ? [0.3, 0.05, 0.05] : 'gold', a: k % 2 ? 0.55 : 0.3, dry: 0.4, seed: k }); // prettier-ignore
    P.stroke([[0.7 + k * 0.24, -1.0, 0.4], [0.95 + k * 0.4 + b, -2.8, 0.9], [0.8 + k * 0.62, -5.4, 1]], { w: k % 2 ? 0.2 : 0.06, col: k % 2 ? [0.3, 0.05, 0.05] : 'gold', a: k % 2 ? 0.55 : 0.3, dry: 0.4, seed: k + 9 }); // prettier-ignore
  }
  P.stroke(way('.3 -.98 1, 1.2 -.72 1, 2.6 -.55 1'), { w: 0.2, col: 'gold', dry: 0.1 });
  P.stroke(way('.5 -.95 1, .42 -1.5 .8, .5 -1.85 1.6'), { w: 0.12, col: 'gold', dry: 0.35 });
  P.pop();
}
const SEAS = [
  // height, how long to each side, size of its waves, how fast, colours
  { y: 0.35, half: 5.3, s: 0.78, v: 0.34, col: [0.13, 0.22, 0.42], ink: 0.55, key: 0.25 },
  { y: -0.35, half: 5.6, s: 1.0, v: -0.3, col: [0.12, 0.27, 0.5], ink: 0.3, key: 0.4 },
  { y: -1.25, half: 5.9, s: 1.25, v: 0.26, col: [0.14, 0.33, 0.58], ink: 0.1, key: 0.55 },
];
tales['before-harbour'] = {
  title: 'A sea to order',
  mood: 'place',
  len: 9.0 + OPENING,
  say: [
    [0.6, 3.0, 'The Emperor|had never seen the sea.', { at: [0.29, 0.17], dark: true }],
    [4.9, 7.0, 'So he had one made for him.', { at: [0.5, 0.1], dark: true }],
  ],
  cues: [
    [0.5, () => emit('taletheme', { who: 'emperor', len: 5 })],
    [3.4, () => snd.play('wood', { v: 0.5 })],
    [7.2, () => snd.play('eye', { v: 0.7 })],
  ],
  draw(P, t) {
    const c = P.cam,
      out = sm(2.7, 5.0, t), // it looked like the sea; then one sees what it is
      on = sm(6.8, 9, t),
      lit = 1 - 0.5 * on;
    c.x = lerp(lerp(0.9, 0, out), 0.2, on);
    c.y = lerp(0.55, -0.75, out);
    c.z = lerp(2.15 - 0.08 * min(t, 3), 0.8, out) + 0.09 * on;
    P.night(0.92);
    P.paper(0.05, 0.5);
    P.lamps.push([2.4, 2.4, 3.4, 'gold', 0.4 * lit], [-6.6, -3.3, 3.0, 'fire', 0.6 * out], [6.6, -3.3, 3.0, 'fire', 0.6 * out], [-1.6, -4.0, 2.8, 'fire', 0.7 * out]);
    // the back cloth: a painted night, too short
    P.layer(0.9);
    P.fill(cast.keep('cloth', () => way('-14 -2, -14 4.75, -3.6 4.6, 0 4.78, 3.8 4.6, 14 4.75, 14 -2')), { col: [0.1, 0.15, 0.32], k: 0.85, ink: 0.55, ink2: 0.1, key: 0.3, body: 0.6 }); // prettier-ignore
    for (let k = 0; k < 16; k++) {
      const X = -6.6 + 13.4 * cast.rnd(k, 81),
        Y = 1.7 + 2.6 * cast.rnd(k, 82);
      P.dot(X, Y, 0.045, 0.045, 'gold', 0.55 + 0.35 * sin(t * 0.8 + k * 2));
    }
    for (const [i, X, Y, s] of [[0, -4.2, 2.7, 1.15], [1, 0.2, 2.75, 0.7]]) { // prettier-ignore
      const x = X + 0.35 * sin(t * 0.25 + i * 2);
      P.stroke([[x - 0.5 * s, Y + 0.3, 1], [x - 0.5 * s, 6, 1]], { w: 0.018, a: 0.6 * out, dry: 0.2, seed: i });
      P.stroke([[x + 0.5 * s, Y + 0.3, 1], [x + 0.5 * s, 6, 1]], { w: 0.018, a: 0.6 * out, dry: 0.2, seed: i + 5 });
      P.push(x, Y, 0.03 * sin(t * 0.6 + i), s);
      P.fill(CLOUD, { col: 'white', k: 0.35, ink: 0.35, ink2: 0.1, key: 0.55, soft: true, body: 0.6 });
      P.pop();
    }
    // the moon hangs on a string, and the one who holds it lets it sink a little
    const my = 2.35 + 0.06 * sin(t * 0.9) - 0.5 * on;
    P.stroke([[2.4, 6, 1], [2.4, my + 0.75, 1]], { w: 0.024, a: 0.85 * out, dry: 0.2, seed: 1 }); // prettier-ignore
    P.push(2.4, my, 0.05 * sin(t * 0.7));
    P.fill(cast.keep('moon', () => cast.E(0, 0, 0.78, 0.78, 30)), { col: 'gold', k: 0.7, ink: 0, ink2: 0.16, key: 0.8 }); // prettier-ignore
    P.stroke(way('-.35 .3 .5, -.1 .42 1, .25 .3 .5'), { w: 0.05, col: 'white', a: 0.4, dry: 0.6 });
    P.stroke(way('-.3 -.2 .4, 0 -.32 1, .3 -.18 .4'), { w: 0.045, col: [0.6, 0.4, 0.12], a: 0.6, dry: 0.4 }); // somebody painted a smile on it
    P.pop();
    P.glow(2.4, my, 2.0, 'gold', 0.3 * lit);
    if (out > 0) stoneRoof(P, 'harbour', 4.4, t, { col: [0.27, 0.21, 0.22], roots: 10 }); // all the strings end in stone
    P.layer(1);
    // what comes up behind the last row was not ordered by anybody
    if (on > 0) {
      const b = foldUp(on);
      P.push(-1.6, -3.4 + 3.3 * b, 0.05 * sin(t * 1.3), 3.9);
      P.fill(cast.keep('wave', () => way('-1.7 -.9, -1.25 .05, -.7 .66, 0 .98, .62 .88, .98 .56, 1.02 .34, .84 .42, .7 .3, .52 .4, .4 .2, .3 -.02, .42 -.35, .9 -.9')), { col: [0.06, 0.11, 0.24], k: 0.9, ink: 0.9, ink2: 1.5, key: 0.35, soft: true }); // prettier-ignore
      const e = sm(7.3, 7.8, t);
      for (const s of [0.1, 0.42]) {
        P.dot(s, 0.6, 0.085, 0.05 * e, [1.4, 0.7, 0.2]);
        P.glow(s, 0.6, 0.42, 'fire', 0.8 * e);
      }
      P.pop();
    }
    SEAS.forEach((q, j) => {
      const heave = 0.05 * sin(t * 1.3 + j * 2) * (1 + 2 * on),
        turn = q.v * (t + 1.5 * on * on);
      // wood behind the paper, and who turns it
      for (const s of [-1, 1]) {
        P.fill([[s * q.half, q.y - 0.36], [s * q.half, q.y - 0.12], [s * (q.half + 0.75), q.y - 0.12], [s * (q.half + 0.75), q.y - 0.36]], { col: 'clay', ink: 0.35, ink2: 1.0, key: 0.8, body: 0.4 }); // prettier-ignore
      }
      seaRow(P, q.y + heave, q.half, q.s, turn, q);
      if (j) return;
      // a small ship on a stick rides behind the second row
      const X = 2.2 * sin(t * 0.36 - 1.1),
        Y = 0.42 + 0.09 * sin(t * 1.5);
      P.push(X, Y, 0.13 * sin(t * 1.25), 0.66);
      P.fill(cast.keep('shipstick', () => stick(0, -2.6, 0, 0, 0.09)), { col: 'clay', ink: 0.4, key: 0.5, body: 0 }); // prettier-ignore
      P.stroke(way('0 0 1, 0 1.65 .7'), { w: 0.06, col: [0.45, 0.28, 0.16], dry: 0.1 });
      P.fill(SAIL, { col: 'white', ink: 0.05, ink2: 0.3, key: 0.9, soft: true });
      for (const y of [0.45, 0.8, 1.15]) P.stroke([[-0.5 + 0.1 * y, y, 0.6], [0, y + 0.05, 1], [0.42, y, 0.6]], { w: 0.035, col: [0.5, 0.36, 0.2], dry: 0.3, seed: y * 9 }); // prettier-ignore
      P.fill(HULL, { ink: 0.5, key: 0.95, col: 'clay', soft: true });
      P.pop();
    });
    // the stage: boards, posts, and two clay soldiers who have watched over it for a hundred years
    if (out > 0) {
      P.fill(cast.keep('boards', () => way('-14 -2.15, 14 -2.15, 14 -2.6, -14 -2.6')), { col: 'clay', k: 0.7, ink: 0.4, ink2: 0.9, key: 0.75, body: 0.5 }); // prettier-ignore
      for (let k = 0; k < 15; k++) P.dot(-6.6 + k * 0.95, -2.38, 0.05, 0.05, 'gold', 0.8);
      P.fill(cast.keep('under', () => way('-14 -2.6, 14 -2.6, 14 -9, -14 -9')), { col: [0.16, 0.1, 0.1], k: 0.7, ink: 1.0, ink2: 1.9, key: 0.3, body: 0.2 }); // prettier-ignore
      goesDown(P, -7.7, { col: [0.16, 0.1, 0.1], k: 0.7, ink: 1.85 });
      for (const s of [-1, 1]) {
        P.fill([[s * 6.42 - 0.13, -2.2], [s * 6.42 - 0.13, 1.1], [s * 6.42 + 0.13, 1.1], [s * 6.42 + 0.13, -2.2]], { col: 'clay', k: 0.9, ink: 0.5, ink2: 1.0, key: 0.9, body: 0.4 }); // prettier-ignore
        cast.clay(P, s * 7.45, -2.2, 1.55, { spear: false, ink: 0.35, eye: 0.75 });
      }
    }
    drape(P, -1, 9.0 - 0.9 * out, t);
    drape(P, 1, 9.0 - 0.9 * out, t);
    // in front one single chair, much too high for whoever sat there. Now only I look at his sea
    const kx = -2.5,
      ky = -7.3;
    if (out > 0) {
      P.push(1.15, ky, 0, 1.75);
      CHAIR.forEach(([p, o]) => P.fill(p, { col: [0.42, 0.2, 0.13], key: 0.95, body: 0.3, ...o }));
      P.fill(way('-.55 1.02, -.5 1.2, .5 1.2, .55 1.02'), { col: 'gold', k: 0.8, ink: 0.15, ink2: 0.5, key: 1.1, soft: true, body: 0.4 });
      P.stroke(way('-.3 2.1 .5, 0 2.28 1, .3 2.1 .5'), { w: 0.07, col: 'gold', dry: 0.3 });
      P.pop();
    }
    const kh = 3.7,
      s = [kx + 0.3 * kh, ky + 1.06 * kh];
    if (out > 0.02) {
      cast.kid(P, kx, ky, kh, {
        won: wonBy(4),
        back: true,
        t,
        wind: 0.12,
        look: 0.04 * sin(t * 0.9),
        lean: -0.05 * on,
        mood: on > 0.4 ? 'afraid' : 'sad',
        hold: 'spark',
      });
    }
    openInto(P, t, 9.0, ...s, { yaw: -0.6 });
  },
};
// a chair for an Emperor, seen from behind
const CHAIR = [
  [way('-.62 0, -.62 1.1, -.48 1.1, -.48 0'), { ink: 0.7 }],
  [way('.48 0, .48 1.1, .62 1.1, .62 0'), { ink: 0.7 }],
  [way('-.7 .92, -.7 1.08, .7 1.08, .7 .92'), { ink: 0.4 }],
  [way('-.5 1.0, -.56 2.1, -.7 2.32, -.42 2.3, 0 2.48, .42 2.3, .7 2.32, .56 2.1, .5 1.0'), { ink: 0.45, ink2: 0.9 }],
  [way('-.34 1.25, -.38 1.98, .38 1.98, .34 1.25'), { ink: 1.1, key: 0.8 }],
];

// ── 6, the doubt: so many broken, and they had only run to the light
const FIVE = ['gold', 'vermilion', 'malachite', 'rose', 'indigo'],
  // what lies there: mostly what one does not recognise, some faces, hardly a hand
  RUINS = ['head', 'shard', 'chest', 'shard', 'bowl', 'shard', 'head', 'shard', 'boot', 'shard', 'chest', 'shard', 'hand'];
// one row of broken soldiers, half sunk in the dust: n pieces of size s along y. eyes: how much fire is left in them; lit: [x, how far] of the light; free: [x, how far] where nothing lies
function ruins(P, y, n, s, o = {}) {
  const { ink = 0.6, eyes = 0, lit = [0, 4], free = [0, 0] } = o,
    heap = (x) => y + 0.13 * s * (sin(x * 0.8 + n) + 0.5 * sin(x * 2.1));
  for (let k = 0; k < n; k++) {
    const kind = RUINS[(k * 5 + n) % RUINS.length],
      x = ((k + 0.35 * cast.rnd(k, n)) / n - 0.5) * 24,
      d = min(1, abs(x - lit[0]) / lit[1]),
      z = s * (kind === 'shard' ? 0.62 + 0.3 * cast.rnd(k, n + 1) : kind === 'hand' ? 0.5 : 0.85);
    if (abs(x - free[0]) < free[1]) continue;
    P.push(x, heap(x) + 0.22 * z + 0.2 * s * cast.rnd(k, n + 2), (cast.rnd(k, n + 3) - 0.5) * 1.6, z);
    cast.piece(P, kind, ink * lerp(0.35, 1, d), kind === 'head' ? eyes : 0, k);
    P.pop();
  }
  // the dust they lie in: it covers their feet
  P.fill(cast.keep('dust' + y, () => [...Array.from({ length: 121 }, (_, k) => [-24 + 0.4 * k, heap(0.4 * k - 24)]), [24, y - 14], [-24, y - 14]]), { col: [0.24, 0.15, 0.12], k: 0.8, ink: 0.9 * ink, ink2: 0.9 * ink + 1.2, key: 0.15, body: 0.4 }); // prettier-ignore
}
// what every broken one becomes: where it lies, when it begins to shine, how it rises. Those near us are the large ones
const BROKEN_LIGHTS = Array.from({ length: 190 }, (_, k) => {
  const d = cast.rnd(k, 91) ** 1.5; // 0 far away at the gate, 1 near
  return {
    x: (cast.rnd(k, 92) - 0.5) * lerp(13, 21, d),
    y: -2.05 - 3.4 * d,
    s: 0.45 + 0.85 * d,
    at: cast.rnd(k, 93) * 2.6 + 0.5 * d,
    v: 0.75 + 0.6 * cast.rnd(k, 94),
    col: FIVE[floor(cast.rnd(k, 95) * 5)],
  };
}).sort((a, b) => a.s - b.s);
const GATELEAF = { w: 4.3, foot: -2.05, top: 26 };
// one of the lights at r seconds after it left the ground
function goesUp(P, q, r, t) {
  const y = q.y + q.v * (0.28 * r * r + 0.15 * r),
    x = q.x + 0.16 * sin(r * 1.7 + q.at * 9) * min(1, r),
    f = 0.8 + 0.2 * sin(t * 3.1 + q.at * 20),
    l = min(0.9, 0.35 * r) * q.s;
  P.spark(x - 0.03 * sin(r * 1.7), y - l, x, y, 0.045 * q.s, q.col, 0.9);
  P.dot(x, y, 0.045 * q.s, 0.045 * q.s, 'white', f);
  P.glow(x, y, 0.62 * q.s, q.col, 0.55 * f);
}
tales['before-palace'] = {
  title: 'What breaks',
  mood: 'doubt',
  len: 19.2 + OPENING,
  say: [
    [0.9, 3.7, 'I had broken so many soldiers.', { at: [0.5, 0.14], dark: true }],
    [5.2, 8.4, 'They had only|run to my light.', { at: [0.73, 0.17], dark: true }],
    [13.0, 15.0, 'Even broken things can shine.', { at: [0.5, 0.14], dark: true }],
    [15.3, 17.4, 'My master was behind this gate.', { at: [0.5, 0.14], dark: true }],
  ],
  cues: [
    [8.3, () => snd.play('lampout', { v: 0.6 })],
    [10.5, () => snd.play('chime', { v: 0.5 })],
    [11.6, () => emit('taletheme', { who: 'master', len: 5 })],
    [12.4, () => snd.play('hat', { v: 0.5 })],
    [15.4, () => emit('taletheme', { who: 'apprentice', len: 2.5 })],
    [17.3, () => snd.play('stamp', { v: 0.5 })],
  ].sort((a, b) => a[0] - b[0]),
  draw(P, t) {
    P.night(1);
    // three pictures: the field of the broken, his face, the lights. Between them it is dark for a moment
    if (t < 4.5) this.field(P, t);
    else if (t < 12.4) this.near(P, t);
    else this.lights(P, t);
    const dark = max(hump(4.1, 4.5, 4.5, 5.0, t), hump(12.1, 12.4, 12.4, 12.8, t), 1 - sm(0, 0.8, t));
    if (dark > 0) {
      P.layer(1);
      const { x, y } = P.cam;
      P.fill([[x - 30, y - 20], [x - 30, y + 20], [x + 30, y + 20], [x + 30, y - 20]], { ink: 3, key: 0, a: dark, body: -1 }); // prettier-ignore
    }
    openInto(P, t, 19.2, 0, 0.4, { yaw: 0, D: 11 });
  },
  // I sit among them, small, without my hat
  field(P, t) {
    const c = P.cam;
    c.x = lerp(-0.5, 0.35, sm(0, 5, t));
    c.y = lerp(-0.4, -1.0, sm(0, 5, t));
    c.z = lerp(1.05, 1.42, sm(0, 5, t));
    P.paper(1.9, 1.4);
    const f = 0.9 + 0.1 * sin(t * 5.3) * sin(t * 2.1);
    P.lamps.push([0.55, -1.75, 2.6, 'fire', 0.95 * f], [0.55, -1.75, 6.5, 'fire', 0.28]);
    P.layer(0.64);
    ruins(P, -1.0, 34, 0.85, { ink: 0.95, eyes: 0.95 * (1 - sm(1, 4, t)) });
    P.layer(1);
    ruins(P, -1.9, 27, 1.05, { ink: 0.8, eyes: 0.95 * (1 - sm(0.5, 3.4, t)) });
    P.soft(0.3, -3.05, 2.6, 0.4, 'ink', 0.8);
    // I kneel before one of them
    cast.kid(P, 0, -3.05, 1.9, { won: wonBy(5), kneel: 1, hatOn: 0, mood: 'sad', gaze: [1.0, -2.9], arm: 0.3, arm2: 0.3, wind: 0.02, t: t * 0.6 });
    cast.hat(P, -1.75, -3.02, 1.75, 0.1, { tip: 0.7 });
    P.push(1.15, -2.8, 0.35, -0.34, 0.34);
    this.clayHead(P, f, 0, t);
    P.pop();
    P.glow(1.15, -2.8, 0.9, 'fire', 0.35 * f);
    ruins(P, -4.3, 21, 1.35, { ink: 1.0, lit: [0, 7] });
    goesDown(P, -6.4, { ink: 2.7 });
  },
  // the head of one of them, with its knot of hair. shut: how far its eyes are closed
  clayHead(P, ember, shut, t) {
    P.fill(cast.keep('knot1', () => cast.E(0.24, 1.14, 0.34, 0.35, 16)), { col: [0.42, 0.29, 0.23], ink: 0.15, ink2: 0.45, key: 0.6, soft: true });
    cast.visage(P, 'clay', { yaw: 0.4, gx: 0.5, gy: 0.45, mood: 'sad', eye: ember, blink: shut, t });
    P.fill(CLAYHAIR, { col: [0.42, 0.29, 0.23], ink: 0.12, ink2: 0.35, key: 0.8, soft: true, body: 0.4 });
  },
  // near: the last ember goes out in front of me. Then it is dark, for as long as one breathes in and out. Then something shines
  near(P, t) {
    const c = P.cam,
      ember = (1 - sm(5.6, 8.4, t)) * (0.88 + 0.12 * sin(t * 6.1) * sin(t * 2.3)) + 0.5 * hump(7.5, 7.7, 7.75, 8.3, t),
      shine = sm(10.4, 12.0, t),
      up = sm(10.9, 12.2, t);
    c.x = lerp(-0.15, 0.25, sm(4.4, 9, t));
    c.y = lerp(-0.1, -0.45, sm(4.4, 9, t)) + 0.35 * up;
    c.z = lerp(1.0, 1.13, sm(4.4, 9.5, t)) - 0.08 * up;
    P.paper(2.0, 1.7);
    const H = [2.5, -2.95];
    P.lamps.push([H[0] - 0.4, H[1] + 0.3, 4.4, 'fire', 0.85 * ember], [H[0], H[1] + 0.8 + up, 6, 'gold', 0.75 * shine]);
    P.layer(0.7);
    ruins(P, -1.9, 17, 1.7, { ink: 1.1, lit: [H[0], 5], free: [-3.6, 2.6] });
    P.layer(1);
    cast.close(P, 'kid', -2.1, 0.62, 3.3, {
      hatOn: 0,
      won: wonBy(5),
      mood: ['sad', 'wonder', shine],
      gaze: [lerp(H[0], 2.6, up), lerp(H[1] + 0.2, 3.2, up)],
      lit: [1, shine > 0.02 ? 'gold' : 'fire', max(0.95 * ember, 0.9 * shine, 0.12)],
      blink: hump(8.6, 9.0, 9.9, 10.5, t),
      tear: ramp(7.0, 10.4, t),
      lean: -0.05,
      wind: 0.05,
      t,
    });
    // the rose of the last win but one blooms on the coat, as it does from afar
    for (const [x, y, r] of [[-3.05, -2.2, 0.17], [-2.55, -3.3, 0.2], [-1.35, -3.75, 0.15], [-3.4, -3.9, 0.14]]) { // prettier-ignore
      for (let k = 0; k < 5; k++) P.dot(x + sin(k * 1.257 + x) * r, y + cos(k * 1.257 + x) * r, r * 0.74, r * 0.74, 'rose', 0.95);
      P.dot(x, y, r * 0.42, r * 0.42, [0.98, 0.86, 0.55]);
    }
    // it lies among the others and looks at me until the end
    ruins(P, -4.05, 15, 1.9, { ink: 0.9, lit: [H[0], 4], free: [-0.2, 4] });
    P.push(H[0], H[1], 0.3, -1.2, 1.2);
    this.clayHead(P, ember, 0.75 * sm(8.0, 8.7, t) * (1 - shine), t);
    if (ember > 0.03) P.glow(0.2, 0, 1.6, 'fire', 0.3 * ember);
    // the cracks begin to shine from within, and he goes up in lights
    if (shine > 0) {
      for (const [k, l] of CRACKED.entries()) P.stroke(l, { w: 0.075, col: [1.5, 1.15, 0.5], part: sm(10.4 + k * 0.12, 11.1 + k * 0.12, t), dry: 0.05, seed: k, pure: true });
      P.glow(0, 0, 2.4, 'gold', 0.55 * shine);
    }
    P.pop();
    for (let k = 0; k < 46; k++) {
      const r = t - 10.9 - 1.3 * cast.rnd(k, 97);
      if (r < 0) continue;
      const a = cast.rnd(k, 98) * TAU,
        q = { x: H[0] + 1.05 * cos(a) * sqrt(cast.rnd(k, 99)), y: H[1] + 1.05 * sin(a) * sqrt(cast.rnd(k, 99)), s: 1.2 + cast.rnd(k, 96), v: 1.2, at: cast.rnd(k, 95), col: FIVE[k % 5] };
      goesUp(P, q, r, t);
    }
    ruins(P, -4.85, 19, 1.5, { ink: 1.0, lit: [H[0], 4], free: [3.2, 2.2] }); // before the hem of my coat
    goesDown(P, -5.2, { ink: 2.6 });
  },
  // all of them rise; their light climbs up a gate whose end one does not see
  lights(P, t) {
    const c = P.cam,
      back = sm(12.4, 17.2, t),
      from = 12.5,
      lit = sm(12.6, 16.4, t),
      stand = sm(14.6, 15.6, t),
      gate = sm(17.3, 19.7, t);
    c.x = 0;
    c.y = lerp(-1.7, 0.85, back);
    c.z = lerp(1.75, 0.8, back) + 0.1 * sm(17.4, 20, t);
    P.paper(2.0, 1.6);
    const high = lerp(-2, 8, sm(13.6, 18.4, t)); // so far the light has climbed
    P.lamps.push([0, high - 2.0, 7, [1, 0.72, 0.4], 0.5 * lit], [0, 1.4, 8, 'fire', 0.9 * gate], [0, -2.6, 4, 'gold', 0.35 * lit]);
    // what lies behind it: only light
    if (gate > 0) {
      const w = 2.3 * gate;
      P.fill([[-w, GATELEAF.foot], [-w, GATELEAF.top], [w, GATELEAF.top], [w, GATELEAF.foot]], { col: [0.82, 0.34, 0.11], key: 0, body: -1 });
      P.soft(0, 0.6, w * 0.95, 6.5, [1.2, 0.7, 0.28], 0.95, { how: 'over', pure: true });
      P.soft(0, 0.2, w * 0.6, 3.4, [1.4, 1.05, 0.6], 0.8, { how: 'over', pure: true });
      // in there they stand, row behind row, and wait
      for (let k = 0; k < 15; k++) cast.speck(P, (k - 7) * 0.36, GATELEAF.foot, 0.5 + 0.06 * (k % 3), 1.6, 0, abs((k - 7) * 0.36) < w - 0.1 ? 0.8 : 0);
      P.glow(0, 1.2, 3 + 5 * gate, 'fire', 0.75 * gate);
    }
    for (const s of [-1, 1]) {
      // the wall and its pillar
      P.push(s * GATELEAF.w, 0, 0, s, 1);
      P.fill([[0, GATELEAF.foot], [0, GATELEAF.top], [12, GATELEAF.top], [12, GATELEAF.foot]], { col: [0.1, 0.06, 0.06], k: 0.8, ink: 1.3, key: 0.25, body: 0.3 });
      P.fill([[-0.1, GATELEAF.foot], [-0.1, GATELEAF.top], [0.95, GATELEAF.top], [0.95, GATELEAF.foot]], { col: [0.36, 0.1, 0.06], k: 0.8, ink: 0.75, key: 0.55 * lit, body: 0.6 });
      for (let y = GATELEAF.foot + 0.6; y < min(high + 1, GATELEAF.top); y += 1.5) P.stroke([[-0.1, y, 1], [0.95, y, 1]], { w: 0.09, col: 'gold', a: 0.75 * sm(0, 2, high + 1 - y), dry: 0.3, seed: y | 0 }); // prettier-ignore
      P.pop();
      // the leaf
      P.push(s * 2.3 * gate, 0, 0, s, 1);
      P.fill([[0, GATELEAF.foot], [0, GATELEAF.top], [GATELEAF.w, GATELEAF.top], [GATELEAF.w, GATELEAF.foot]], { col: [0.13, 0.1, 0.16], k: 0.85, ink: 0.95, key: 0.42 * lit, body: 0.8 });
      if (gate > 0) P.fill([[0, GATELEAF.foot], [0, GATELEAF.top], [0.16, GATELEAF.top], [0.16, GATELEAF.foot]], { col: [1.2, 0.7, 0.3], key: 0, a: 0.8 * gate, body: -1 });
      for (let j = 0; j < 5; j++) // above them it is dark: one does not see how high the gate is, and the words stand there
        for (let i = 0; i < 5; i++) {
          const Y = -1.35 + j * 1.05,
            a = lit * sm(-0.4, 1.4, high - Y);
          if (a <= 0.02) continue;
          P.dot(0.5 + i * 0.78, Y, 0.13, 0.13, [0.52, 0.33, 0.1], a);
          P.dot(0.47 + i * 0.78, Y + 0.035, 0.07, 0.07, 'gold', a);
        }
      // a beast holds the ring one would knock with; he is as high above me as a roof
      const a = lit * sm(-0.2, 1.4, high - 1.2);
      if (a > 0) {
        P.push(1.05, 1.55);
        P.stroke(cast.keep('knocker', () => cast.E(0, -0.62, 0.5, 0.56, 26, 1.2).concat([[0.5 * cos(1.2), -0.62 + 0.56 * sin(1.2)]])), { w: 0.14, col: 'gold', a, raw: true, even: 0.2, dry: 0.15, seed: 2 }); // prettier-ignore
        P.fill(BEAST, { col: [0.72, 0.48, 0.15], ink: 0.1, ink2: 0.5, a, key: 0, soft: true, body: 0.5 });
        for (const e of [-0.15, 0.15]) P.dot(e, 0.06, 0.06, 0.045, [0.08, 0.04, 0.03], a);
        P.stroke(way('-.32 -.3 .6, -.12 -.17 1, .12 -.17 1, .32 -.3 .6'), { w: 0.11, col: [0.2, 0.1, 0.05], a, dry: 0.1 });
        for (const q of [-1, 1]) P.stroke([[q * 0.36, 0.26, 0.6], [q * 0.08, 0.13, 1.2]], { w: 0.08, col: [0.2, 0.1, 0.05], a, dry: 0.1 }); // prettier-ignore
        P.pop();
      }
      P.pop();
    }
    P.fill([[-24, GATELEAF.foot], [24, GATELEAF.foot], [24, -9], [-24, -9]], { col: [0.16, 0.12, 0.13], k: 0.6, ink: 1.35, ink2: 1.9, key: 0.3, body: 0.25 });
    // what is left of them on the ground, less and less
    const left = 1 - sm(13.4, 16.4, t);
    if (left > 0.02) {
      ruins(P, -2.4, 31, 0.95, { ink: lerp(1.2, 0.7, lit) });
      ruins(P, -4.4, 22, 1.4, { ink: lerp(1.3, 0.8, lit) });
      if (left < 1) P.fill([[-24, GATELEAF.foot], [24, GATELEAF.foot], [24, -9], [-24, -9]], { col: [0.16, 0.12, 0.13], k: 0.6, ink: 1.35, ink2: 1.9, key: 0, a: 1 - left, body: -1 });
    }
    goesDown(P, -7.2, { col: [0.16, 0.12, 0.13], k: 0.6, ink: 1.85 });
    // the light falls out through the gap, over the floor and over me, and my shadow is long
    if (gate > 0) {
      const w = 2.3 * gate;
      P.fill([[-w, GATELEAF.foot], [w, GATELEAF.foot], [w * 2.6 + 0.4, -7], [-w * 2.6 - 0.4, -7]], { col: [1.15, 0.6, 0.24], key: 0, a: 0.85 * gate, a2: 0.15, body: -1 });
      P.fill([[-0.2, -3.0], [0.2, -3.0], [0.62, -7], [-0.62, -7]], { ink: 2.4, key: 0, a: 0.75 * gate, a2: 0.1, body: -1 });
    }
    let done = false;
    for (const q of BROKEN_LIGHTS) {
      if (!done && q.y < -3.1) ((done = true), this.riser(P, t, stand, gate));
      const r = t - from - q.at,
        s = sm(-0.5, 0.4, r);
      if (r > 7 || s <= 0) continue;
      if (r < 0.4) P.glow(q.x, q.y, 0.7 * q.s, q.col, 0.6 * s); // first it only glows where it lies
      if (r > 0) goesUp(P, q, r, t);
    }
    if (!done) this.riser(P, t, stand, gate);
  },
  // the child gets up; in the dark it has put on its hat
  riser(P, t, stand, gate) {
    cast.kid(P, 0, -3.05, 1.5, {
      won: wonBy(5),
      back: stand > 0.5,
      kneel: 1 - stand,
      mood: 'wonder',
      gaze: stand > 0.5 ? undefined : [0.4, 6],
      arm: 0.3,
      arm2: 0.3,
      wind: 0.1 + 0.4 * gate,
      t,
    });
  },
};
const CLAYHAIR = way('-.98 .1, -.9 .55, -.55 .92, 0 1.05, .55 .92, .9 .55, .97 .12, .8 .42, .45 .62, .05 .68, -.4 .62, -.78 .4'),
  CRACKED = ['-.1 1 .4, .1 .62 1, -.12 .34 .8, .16 .02 1, .02 -.3 .6', '.16 .02 1, .5 .1 .8, .72 -.06 .4', '-.12 .34 .8, -.5 .26 1, -.86 .36 .4', '.02 -.3 .6, .22 -.62 1, .1 -.95 .4', '-.5 .26 .6, -.62 -.1 1, -.4 -.42 .7, -.5 -.8 .3'].map(way),
  BEAST = way('-.5 .1, -.62 .5, -.34 .38, -.18 .6, 0 .46, .18 .6, .34 .38, .62 .5, .5 .1, .42 -.3, .16 -.5, -.16 -.5, -.42 -.3');
