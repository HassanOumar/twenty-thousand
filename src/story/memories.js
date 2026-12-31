// ───────── four memories, for whoever has not won yet: the tale goes on after the 1st, 2nd, 4th and 6th lost night (story/when.js), on the way back into the night.
// Each about twelve seconds; the first one also shows the whole way down. They ask the question the first won night answers: for whom did my master make the clay soldiers?
const MEMORY_AFTER = { 1: 'memory-egg', 2: 'memory-well', 4: 'memory-lamps', 6: 'memory-winter' };
// a ring as a child draws it
const EGG = Array.from({ length: 41 }, (_, k) => {
  const a = (k / 40) * TAU - 1.9;
  return [cos(a) * 1.55 + 0.04 * sin(a * 5), sin(a) * 0.4 * (1 - 0.32 * cos(a)) + 0.02 * sin(a * 4), 0.8 + 0.4 * sin(k * 1.9) ** 2];
});
const eggAt = (u) => EGG[clamp(Math.round(u * 40), 0, 40)];
tales['memory-egg'] = {
  title: 'My first ring',
  mood: 'feast',
  pics: [
    {
      len: 5.2,
      say: [[0.5, 'My first ring looked like an egg.', TOLD]],
      cues: [
        [0.3, () => snd.play('powder', { v: 0.5, r: 2 })],
        [1.6, () => snd.play('powder', { v: 0.4, r: 2 })],
      ],
      draw(P, s, t) {
        if (s < 3.1) this.draws(P, s, t);
        else this.fromAbove(P, s - 3.1, t);
      },
    },
    {
      len: 6.6,
      say: [[0.6, 'He lit it all the same.|Then he said: again.', TOLD]],
      cues: [
        [0.1, () => snd.play('whistle', { v: 0.5, r: 2 })],
        [1.0, () => (snd.play('boom', { v: 0.6, r: 5 }), emit('taletheme', { who: 'apprentice', len: 4 }))],
      ],
      draw(P, s, t) {
        if (s < 2.7) this.goesUp(P, s, t);
        else this.again(P, s - 2.7, t);
      },
    },
    {
      // the aim of the whole game: the way from me down to the Emperor (story/way.js). It is told here and not in the opening, where one wants to play
      len: 6.6,
      mood: 'descend',
      say: [[0.4, 'So I went down again.|Each place I won would set one colour free.', { ...TOLD, at: [0.5, 0.935], size: 46 }]],
      cues: [
        [0.1, () => snd.play('brush', { v: 0.6, r: 2 })],
        [1.6, () => snd.play('powder', { v: 0.7 })],
      ],
      draw(P, s, t) {
        wayDown(P, t, { part: ramp(0, 1.3, s), spark: 6 * ramp(1.4, 5.0, s), near: sm(0, 6.6, s) });
      },
    },
  ],
  // I run round with the brush, very sure of myself. He sees what it will be
  draws(P, s, t) {
    const X = 9.2,
      Y = -2.55,
      go = 0.1 + 0.9 * ramp(0.05, 2.7, s),
      e = eggAt(go),
      f = eggAt(min(1, go + 0.02)),
      done = sm(2.6, 2.9, s);
    Object.assign(P.cam, { x: lerp(8.6, 8.9, s / 3), y: -1.45, z: lerp(1.75, 1.95, s / 3) });
    P.night(NIGHT1);
    P.paper();
    village(P, t, { lit: 1, people: 0 });
    P.lamps.push([8.2, -1.2, 3.4, 'fire', 0.45]);
    const kx = X + e[0] * 1.0 - 0.3 * Math.sign(f[0] - e[0] || 1) * (1 - done),
      ky = Y + e[1] + 0.08,
      right = f[0] >= e[0] ? 1 : -1,
      o = { turn: right, walk: t * 13, step: 1 - done, lean: 0.2, mood: 'proud', gaze: [X + e[0], Y + e[1]], hatOn: 0, scarfOn: 0, t },
      kid = () => {
        const h = cast.kid(P, kx, ky, 1.0, { ...o, arm: armTo(cast.kid, kx, ky, 1.0, o, [X + e[0] - 0.1 * right, Y + e[1] + 0.4]), arm2: -0.8 });
        quill(P, X + e[0], Y + e[1] + 0.02, h[1][0], h[1][1], 0.8);
      },
      line = () => (P.push(X, Y), P.stroke(EGG, { w: 0.09, col: 'red', raw: true, part: go, dry: 0.25, seed: 2 }), P.pop());
    // he watches with his head on one side, more and more
    const old = () => cast.old(P, 6.75, -2.36, 1.95, { turn: 1, arm: 0.25, look: 0.1 * sm(1.0, 2.2, s), lean: 0.02, mood: ['calm', 'wonder', sm(0.9, 1.8, s)], gaze: [X + e[0], Y + 0.5], hatTilt: 0.16 * sm(1.2, 2.2, s), t });
    old();
    if (e[1] > 0) (kid(), line());
    else (line(), kid());
  },
  // from above there is no doubt: an egg
  fromAbove(P, s, t) {
    Object.assign(P.cam, { x: 0, y: 0.1, z: lerp(1.0, 1.07, s / 2.1) });
    P.night(NIGHT1);
    P.paper(0.15, 0.4);
    P.lamps.push([-2.4, -2.6, 8, 'fire', 0.5]);
    P.layer(1);
    P.fill(cast.keep('eggfloor', () => way('-30 -30, -30 30, 30 30, 30 -30')), { col: 'clay', k: 0.5, ink: 0.45, ink2: 0.7, key: 0, body: 0 });
    for (let k = 0; k < 46; k++) {
      // grass and pebbles
      const x = -8.5 + 17 * cast.rnd(k, 61),
        y = -4.6 + 9.4 * cast.rnd(k, 62);
      if (k % 3) P.stroke([[x, y, 1], [x + 0.08, y + 0.2, 0.3]], { w: 0.04, col: 'malachite', a: 0.7, seed: k, dry: 0.3 });
      else P.fill(cast.keep('eggstone' + k, () => cast.E(x, y, 0.09 + 0.08 * cast.rnd(k, 63), 0.07, 7, k)), { col: 'pale', ink: 0.35, ink2: 0.6, key: 0.5, soft: true });
    }
    P.stroke(cast.keep('eggabove', () => EGG.map(([x, y, w], k) => { const a = (k / 40) * TAU - 1.9; return [sin(a) * 2.05 * (1 - 0.16 * cos(a)) + 0.05 * sin(a * 6), 0.85 - cos(a) * 2.65 + 0.05 * sin(a * 5), w]; })), { w: 0.2, col: 'red', raw: true, dry: 0.25, seed: 2, even: 0.3 }); // prettier-ignore
    footing(P);
  },
  // an egg goes up, and an egg opens, with a yolk in it
  goesUp(P, s, t) {
    const up = sm(0, 0.9, s);
    Object.assign(P.cam, { x: 8.3, y: lerp(-1.1, 0.55, up), z: lerp(1.35, 1.0, up) });
    P.night(NIGHT1);
    P.paper();
    village(P, t, { lit: 1, look: 1, people: 0 });
    P.push(9.2, -2.55);
    P.stroke(EGG, { w: 0.12, ink: 3, raw: true, dry: 0.5, seed: 2 });
    P.stroke(EGG, { w: 0.05, col: 'fire', raw: true, dry: 0.4, pure: true, a: 0.9 - 0.2 * s, seed: 3 });
    P.pop();
    cast.old(P, 6.55, -2.36, 1.95, { turn: 1, arm: 0.35, look: 0.3, mood: s < 1.6 ? 'wonder' : 'joy', gaze: [8.6, 2.2], t });
    cast.kid(P, 7.35, -2.4, 1.0, { turn: 1, arm: 0.25, arm2: 0.15, mood: s < 1.2 ? 'wonder' : 'sad', gaze: s < 1.4 ? [8.6, 2.2] : [7.6, -3], hatOn: 0, scarfOn: 0, t });
    cast.comet(P, 9.2, -2.4, 8.8, 2.0, ramp(0, 1.0, s), { col: 'gold' });
    eggFire(P, 8.8, 2.0, 1.9, s - 1.0, t);
  },
  // near: he laughs until his hat shakes, I would like to be somewhere else. Then I have to laugh too
  again(P, s, t) {
    const give = sm(1.7, 2.4, s),
      laugh = 1 - sm(1.3, 1.9, s),
      shake = 0.06 * laugh * abs(sin(t * 9));
    Object.assign(P.cam, { x: lerp(-0.2, 0.1, s / 4), y: 0.05, z: lerp(1.0, 1.06, s / 4) });
    P.night(NIGHT1);
    P.paper();
    P.layer(0.5);
    cast.hills(P, 6, -12, 3, -3.4, 2.6, { ink: 0.42, col: 'malachite', k: 0.6 });
    cast.hills(P, 2, -2, 13, -3.6, 2.0, { ink: 0.38, col: 'malachite', k: 0.55 });
    P.layer(1);
    eggFire(P, 5.2, 2.7, 1.5, 0.95 + s * 0.55, t);
    const k = 0.75 - 0.35 * sm(0, 3, s),
      lit = [1, 'gold', k];
    P.lamps.push([5.5, 3.5, 8, 'gold', 0.6 * k]);
    cast.close(P, 'old', -2.4, 0.5 + shake, 2.6, { mood: laugh > 0.5 ? 'joy' : 'proud', gaze: laugh > 0.5 ? [2, 4] : [1.8, -1], look: 0.1 * laugh, hatOn: 1, hatTilt: 0.05 * laugh * sin(t * 9), tip: 0.3, lit, t });
    cast.close(P, 'kid', 2.0, -1.15 - 0.16 * (1 - give), 2.2, { turn: -1, mood: ['sad', 'joy', sm(2.5, 3.1, s)], gaze: give > 0.3 ? [-2.0, 1.0] : [1.0, -5], hatOn: 0, scarfOn: 0, lit: [1, 'gold', k], t });
    footing(P);
  },
};
// the firework of the first ring. age: seconds since it opened
function eggFire(P, x, y, r, age, t) {
  if (age < 0 || age > 4) return;
  const g = r * (1 - exp(-age * 3)),
    k = 1 - sm(2.2, 4, age),
    fall = 0.07 * age * age,
    shape = (a) => [sin(a) * 0.78 * (1 - 0.18 * cos(a)), cos(a)];
  P.lamps.push([x, y, 5.5, 'gold', 0.7 * k]);
  P.glow(x, y - 0.1 * r, r * 1.3, 'gold', 0.4 * k);
  for (let i = 0; i < 96; i++) {
    const [X, Y] = shape((i / 96) * TAU),
      q = 0.84 + 0.08 * cast.rnd(i, 90),
      on = k * (0.75 + 0.35 * cast.rnd(i + floor(age * 9), 91));
    P.spark(x + X * g * q, y + Y * g * q - fall, x + X * g, y + Y * g - fall, 0.055, i % 4 ? 'white' : 'gold', on);
  }
  for (let i = 0; i < 70; i++) {
    // the yolk
    const a = i * 2.4,
      d = 0.42 * sqrt((i + 0.5) / 70);
    P.spark(x + cos(a) * d * g * 0.8, y - 0.14 * g + sin(a) * d * g * 0.8 - fall, x + cos(a) * d * g, y - 0.14 * g + sin(a) * d * g - fall, 0.06, i % 3 ? 'gold' : 'fire', k * (0.8 + 0.3 * cast.rnd(i + floor(age * 9), 92)));
  }
}

tales['memory-well'] = {
  title: 'The light in the well',
  mood: 'dark',
  pics: [
    {
      len: 5.6,
      say: [[0.5, 'The evening before the feast|I saw a light in our well.', TOLD]],
      cues: [[1.4, () => snd.play('chime', { v: 0.35 })]],
      draw(P, s, t) {
        this.well(P, s, t);
      },
    },
    {
      len: 6.6,
      say: [[0.4, 'My master looked at it for a long time.|He said: someone down there cannot sleep.', TOLD]],
      cues: [
        [0.9, () => snd.play('drip', { v: 0.4 })],
        [1.6, () => emit('taletheme', { who: 'emperor', len: 4 })],
      ],
      draw(P, s, t) {
        if (s < 3.3) this.deep(P, s, t);
        else this.faces(P, s - 3.3, t);
      },
    },
  ],
  // the well stands where the crack will be. I hang over its rim and call him; he puts the basket down and comes
  well(P, s, t) {
    const call = hump(1.5, 1.9, 2.9, 3.3, s),
      come = sm(2.1, 3.9, s),
      f = 0.82 + 0.12 * sin(t * 1.9) + 0.06 * sin(t * 3.3);
    Object.assign(P.cam, { x: lerp(3.5, 3.05, sm(0, 5.6, s)), y: -1.35, z: lerp(1.9, 2.25, sm(0, 5.6, s)) });
    P.night(0.97);
    P.paper();
    stars(P, 40);
    village(P, t, { lit: 0.8, people: 0 });
    P.lamps.push([CRACK, -1.9, 2.6, 'gold', 0.95 * f]);
    P.glow(CRACK, -1.75, 1.5, 'gold', 0.34 * f);
    for (let k = 0; k < 9; k++) {
      // dust in the light
      const v = (t * 0.08 + cast.rnd(k, 65)) % 1;
      P.dot(CRACK + (cast.rnd(k, 66) - 0.5) * 0.9 * (1 + v), -2.0 + v * 1.7, 0.012, 0.012, 'gold', 0.9 * hump(0, 0.2, 0.6, 1, v), 0.5);
    }
    const kid = () =>
        cast.kid(P, 4.12, -2.5 + 0.05 * (1 - call), 1.02, {
          turn: -1,
          lean: 0.3 - 0.22 * call,
          arm: 1.35,
          arm2: lerp(1.25, 2.4 + 0.25 * sin(t * 8), call),
          mood: 'wonder',
          gaze: call > 0.4 ? [lerp(0.6, 2.0, come), -0.9] : [CRACK - 0.1, -3.6],
          hatOn: 0,
          scarfOn: 0,
          t,
        }),
      old = () =>
        cast.old(P, lerp(-0.1, 2.12, come), -2.68, 1.95, {
          turn: 1,
          walk: t * 6,
          step: come > 0 && come < 1 ? 0.75 : 0,
          lean: 0.05 + 0.2 * sm(3.6, 4.3, s),
          arm: 0.25 + 0.75 * sm(3.6, 4.3, s),
          mood: ['calm', 'sad', sm(3.9, 4.8, s)],
          gaze: s > 3.7 ? [CRACK, -3.6] : [4.1, -1.7],
          t,
        });
    // the wall behind, the two, the wall before them
    P.fill(cast.keep('wellback', () => way('2.52 -2.05, 2.7 -1.96, 3.2 -1.93, 3.7 -1.96, 3.88 -2.05, 3.7 -2.14, 3.2 -2.17, 2.7 -2.14')), { ink: 0.9, key: 0.8, soft: true, body: 0, tint: [[CRACK, -2.1, 0.8, 0.2, [1, 0.72, 0.3], 0.9 * f, 1, 'add']] }); // prettier-ignore
    old();
    kid();
    P.fill(cast.keep('wellwall', () => way('2.52 -2.06, 2.7 -2.15, 3.2 -2.18, 3.7 -2.15, 3.88 -2.06, 3.92 -2.75, 3.6 -2.9, 3.2 -2.93, 2.8 -2.9, 2.48 -2.75')), { ink: 0.5, ink2: 1.0, key: 1, body: 0.6 }); // prettier-ignore
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 6; k++) {
        const x = 2.56 + (k + 0.5 * (j & 1)) * 0.25,
          y = -2.3 - j * 0.2 - 0.09 * (1 - ((x - 3.2) / 0.7) ** 2);
        if (x < 3.86) P.stroke([[x, y, 1], [x + 0.2, y - 0.01, 1]], { w: 0.022, a: 0.6, dry: 0.4, seed: k + j * 7 });
      }
    P.stroke(way('2.5 -2.05 .8, 2.7 -2.14 1, 3.2 -2.17 1.1, 3.7 -2.14 1, 3.9 -2.05 .8'), { w: 0.07, dry: 0.2, col: 'gold', a: 0.9 });
    // what they were doing: rockets in a basket
    P.push(5.7, -2.62);
    for (let k = 0; k < 5; k++) {
      const x = -0.3 + k * 0.15;
      P.fill(cast.keep('rstick' + k, () => stick(x, 0.3, x + (k - 2) * 0.05, 1.05 + 0.1 * (k & 1), 0.03)), { col: 'clay', ink: 0.3, key: 0.7, body: 0 });
      P.fill(cast.keep('rocket' + k, () => stick(x + (k - 2) * 0.03, 0.65, x + (k - 2) * 0.055, 1.12 + 0.1 * (k & 1), 0.1)), { col: ['red', 'gold', 'malachite', 'red', 'indigo'][k], key: 0.95, ink: 0.05 });
    }
    P.fill(way('-.36 -.02, -.45 .5, .45 .52, .36 0'), { col: 'clay', ink: 0.3, ink2: 0.6, key: 0.9 });
    for (let k = 0; k < 3; k++) P.stroke([[-0.4 + k * 0.02, 0.38 - k * 0.14, 1], [0.4 - k * 0.02, 0.4 - k * 0.14, 1]], { w: 0.03, a: 0.6, dry: 0.4, seed: k });
    P.pop();
  },
  // looking down: rings of stone, black water with the stars in it. And far below the water a small light goes to and fro
  deep(P, s, t) {
    Object.assign(P.cam, { x: 0, y: 0, z: lerp(1.0, 1.22, sm(0, 3.4, s)) });
    P.night(1);
    P.paper(1.2, 1.4);
    P.layer(1);
    P.lamps.push([0.2, -0.2, 6, 'gold', 0.42]);
    for (let j = 0; j < 6; j++) {
      const r = [40, 7.2, 5.6, 4.4, 3.55, 2.95][j],
        cy = [0.5, 0.32, 0.2, 0.1, 0.04, 0][j];
      P.fill(cast.keep('wellring' + j, () => cast.E(0, cy, r, r * 0.86, 44)), { ink: [0.5, 0.75, 1.0, 1.3, 1.6, 1.9][j], key: 0.35 + 0.1 * (j & 1), body: 0.3 });
      for (let k = 0; j < 5 && k < 17; k++) {
        // joints between the stones
        const a = ((k + 0.5 * (j & 1)) / 17) * TAU,
          r2 = [7.2, 5.6, 4.4, 3.55, 2.95][j],
          c2 = [0.32, 0.2, 0.1, 0.04, 0][j];
        P.stroke([[cos(a) * r, cy + sin(a) * r * 0.86, 1], [cos(a + 0.02) * r2, c2 + sin(a + 0.02) * r2 * 0.86, 0.8]], { w: 0.05 - 0.005 * j, a: 0.55 - 0.07 * j, dry: 0.4, seed: k + j * 20 });
      }
    }
    // the water, and what is under it
    P.fill(cast.keep('wellwater', () => cast.E(0, 0, 2.7, 2.32, 44)), { col: [0.05, 0.07, 0.16], ink: 0.3, key: 0.7, body: 0 });
    const x = 0.75 * sin(t * 0.55 + 0.6),
      y = -0.35 + 0.12 * sin(t * 1.1),
      f = 0.85 + 0.15 * sin(t * 2.3);
    P.glow(x, y, 2.3, 'gold', 0.5 * f);
    P.glow(x, y, 0.75, 'fire', 0.85 * f);
    P.dot(x, y, 0.07, 0.085, [1.5, 1.15, 0.6], 1, 0.8);
    for (let k = 0; k < 22; k++) {
      const a = cast.rnd(k, 71) * TAU,
        d = sqrt(cast.rnd(k, 72)) * 2.4;
      P.dot(cos(a) * d + 0.03 * sin(t * 1.3 + k), sin(a) * d * 0.86, 0.022, 0.022, 'white', 0.55 + 0.35 * sin(t * 1.7 + k * 2));
    }
    // a drop falls, a ring goes over the water
    for (const [at, X, Y] of [[0.9, 0.5, -1.0], [2.5, -0.9, -0.5]]) { // prettier-ignore
      const u = s - at;
      if (u > 0 && u < 1.8)
        for (const d of [0, 0.35]) {
          const r = 0.75 * (u - d);
          if (r > 0.02) P.stroke(cast.keep('ripple', () => cast.E(0, 0, 1, 0.8, 26).concat([[1, 0]]).map((p) => [...p, 1])).map(([a, b, w]) => [X + a * r, Y + b * r, w]), { w: 0.03, col: 'white', raw: true, even: 0.2, a: 0.6 * (1 - u / 1.8), dry: 0.3, seed: 3 }); // prettier-ignore
        }
    }
  },
  // near, lit from below: he looks down, I look at him
  faces(P, s, t) {
    const f = 0.85 + 0.1 * sin(t * 1.9) + 0.05 * sin(t * 3.7);
    Object.assign(P.cam, { x: lerp(0.15, -0.25, sm(0, 3.3, s)), y: 0, z: lerp(1.02, 1.1, sm(0, 3.3, s)) });
    P.night(0.97);
    P.paper(0.1, 0);
    stars(P, 40, 0, 1.5, 1);
    P.layer(0.5);
    cast.hills(P, 5, -12, 4, -3.4, 2.3, { ink: 0.45, col: 'indigo', k: 0.4 });
    cast.hills(P, 8, -2, 13, -3.6, 1.8, { ink: 0.4, col: 'indigo', k: 0.35 });
    P.layer(1);
    P.lamps.push([0.2, -5.2, 7.5, 'gold', 0.95 * f]);
    P.glow(0.2, -4.8, 5, 'gold', 0.4 * f);
    const down = [0.2, -7];
    cast.close(P, 'old', -2.55, 0.45, 2.6, { mood: ['calm', 'sad', 0.55 + 0.25 * sm(1, 2.6, s)], gaze: down, look: 0.14, hatOn: 1, tip: 0.3, lean: 0.02, lit: [1, 'gold', 0.65 * f], t });
    cast.close(P, 'kid', 2.75, -1.05, 2.2, { turn: -1, mood: 'wonder', gaze: s < 1.1 ? down : [-2.0, 0.9], hatOn: 0, scarfOn: 0, lit: [-1, 'gold', 0.7 * f], t });
    for (let k = 0; k < 12; k++) {
      const v = (t * 0.07 + cast.rnd(k, 67)) % 1;
      P.dot(0.3 + (cast.rnd(k, 68) - 0.5) * 5, -4.4 + v * 6, 0.02, 0.02, 'gold', 0.9 * hump(0, 0.2, 0.6, 1, v), 0.5);
    }
    footing(P);
  },
};
// a quiet sky full of stars
function stars(P, n, x = P.cam.x * 0.3, y = 0.6, k = 0.3) {
  P.layer(k);
  for (let i = 0; i < n; i++) {
    const b = cast.rnd(i, 55);
    P.dot(x + (cast.rnd(i, 53) - 0.5) * 17, y + (cast.rnd(i, 54) - 0.3) * 7, 0.012 + 0.018 * b, undefined, 'white', 0.35 + 0.4 * b + 0.2 * sin(stage.t * (0.6 + b) + i));
  }
  P.layer(1);
}

tales['memory-lamps'] = {
  title: 'A hundred lamps',
  mood: 'dark',
  pics: [
    {
      len: 4.6,
      say: [[0.4, 'At night I looked down through the crack.', TOLD]],
      cues: [[0.3, () => emit('taletheme', { who: 'apprentice', len: 3 })]],
      draw(P, s, t) {
        this.edge(P, s, t);
      },
    },
    {
      len: 7.0,
      say: [[0.4, 'He had a hundred lamps down there,|and still he could not sleep.', TOLD]],
      cues: [
        [1.6, () => emit('taletheme', { who: 'emperor', len: 4 })],
        [2.6, () => snd.play('lampout', { v: 0.5 })],
      ],
      draw(P, s, t) {
        this.hall(P, s, t);
      },
    },
  ],
  // I kneel at the edge, my hat pushed back; warm light comes up out of the earth
  edge(P, s, t) {
    const lean = sm(1.4, 3.0, s),
      down = sm(3.7, 4.6, s),
      f = 0.88 + 0.08 * sin(t * 2.1) + 0.04 * sin(t * 5);
    Object.assign(P.cam, { x: lerp(4.2, 3.55, sm(0, 4.2, s)), y: lerp(-1.75, -2.0, lean) - 1.2 * down, z: lerp(1.9, 2.5, sm(0, 4.4, s)) + 1.2 * down });
    P.night(0.85);
    P.grey(1);
    P.paper();
    stars(P, 34);
    village(P, t, { lit: 0, crack: 1, light: 1, crackCols: ['gold', 'gold', 'gold', 'fire', 'fire'], people: 0, back: () => 0 });
    P.lamps.push([CRACK, -2.7, 2.8, 'gold', 0.95 * f]);
    P.pure = true;
    cast.kid(P, 4.3, -2.52, 1.15, { turn: -1, kneel: 1, lean: 0.12 + 0.3 * lean, mood: 'wonder', gaze: [CRACK, -4.2], hatOn: 1.2, hatTilt: -0.12, arm: 0.9 + 0.3 * lean, arm2: 0.7, wind: 0.35, t });
    P.pure = false;
    ashFall(P, t, 20);
  },
  // down there: rings of lamps, and he walks up and down between them. One lamp goes out; he is there at once
  hall(P, s, t) {
    const out = hump(2.6, 2.75, 4.7, 5.2, s), // the lamp is dark
      scare = hump(2.7, 3.0, 4.6, 5.3, s),
      to = 3.0 * sm(3.0, 4.4, s),
      walk = lerp(1.1 * sin(t * 0.7), to, sm(2.8, 3.4, s)),
      c = P.cam;
    Object.assign(c, { x: 0, y: 0, z: lerp(0.98, 1.1, sm(0, 7, s)) });
    P.night(1);
    P.paper(0.75, 0.2);
    P.layer(1);
    P.lamps.push([0, -1.4, 8, [1, 0.55, 0.2], 0.5 - 0.15 * out], [walk, -0.4, 3.4, 'fire', 0.3]);
    P.fill(cast.keep('lampfloor', () => way('-30 -30, -30 -.35, 30 -.35, 30 -30')), { ink: 0.75, ink2: 0.35, key: 0.25, body: 0 });
    // only his shadow on the wall. When a lamp goes out it shrinks back, then its hand comes over the lamp
    const come = sm(3.2, 4.5, s) * (1 - sm(5.0, 6.2, s));
    cast.shadow(P, walk * 0.75, -0.55, 4.5 * (1 - 0.12 * scare), { tremble: 0.2 + 0.8 * scare, reach: 0.12 + 0.5 * come, reach2: 0.12 + 0.2 * scare, lean: 0.05 * come, t });
    // the lamps stand in half circles, the near ones larger
    const list = cast.keep('hundredlamps', () => {
      const l = [];
      for (let j = 0; j < 5; j++) {
        const n = 13 + j * 4;
        for (let i = 0; i < n; i++) {
          const a = PI * (1 + (i + 0.5) / n),
            r = 2.6 + j * 1.55;
          l.push([cos(a) * r * 1.35, -0.55 + sin(a) * r * 0.42, 0.55 + 0.16 * j, l.length]);
        }
      }
      return l.sort((a, b) => b[1] - a[1]);
    });
    const [lx, ly] = [3.9, -1.15];
    for (const [x, y, q, k] of list) {
      const e = 0.82 + 0.18 * sin(t * 2.6 + k * 1.7) - 0.55 * scare * (hypot(x - lx, y - ly) < 1.3 ? 1 : 0.15);
      P.push(x, y, 0, q);
      P.fill(cast.keep('lampbowl', () => way('-.13 .06, .13 .06, .08 -.02, .05 -.09, -.05 -.09, -.08 -.02')), { ink: 0.9, col: 'clay', k: 0.7, key: 0.6, body: 0.2 });
      P.fill(cast.keep('lampflame', () => way('-.035 .06, -.045 .13, 0 .28, .045 .13, .035 .06')), { col: [1.25, 0.68, 0.2], soft: true, key: 0, body: 0, a: e > 0.3 ? 1 : 0.4 });
      P.pop();
      P.glow(x, y + 0.12 * q, 0.62 * q, 'fire', 0.3 * e);
    }
    // the one that goes out: a thread of smoke, and he lights it again
    P.push(lx, ly, 0, 1);
    P.fill(cast.keep('lampbowl', () => []), { ink: 0.9, col: 'clay', k: 0.7, key: 0.8, body: 0.2 });
    cast.flame(P, 0, 0.05, 1.15, t, 1 - out);
    if (out > 0.1)
      for (let k = 0; k < 3; k++) {
        const u = clamp((s - 2.75 - k * 0.35) / 1.6, 0, 1);
        if (u > 0 && u < 1) P.stroke([[0, 0.12 + u * 0.5, 0.5], [0.08 * sin(t * 2 + k), 0.4 + u * 0.8, 1], [0.14 * sin(t * 1.6 + k), 0.75 + u * 1.1, 0.3]], { w: 0.05, col: 'pale', a: 0.5 * (1 - u), dry: 0.4, seed: k });
      }
    P.pop();
    this.frame(P, t);
  },
  // the torn edge through which I look, dark, with roots; crumbs fall
  frame(P, t) {
    const c = P.cam;
    P.push(c.x, c.y, 0, 1 / c.z);
    const rim = (m) =>
      cast.keep('rim' + m, () =>
        Array.from({ length: 27 }, (_, k) => {
          const y = 5.4 - (k / 26) * 10.8;
          return [m * (7.2 * sqrt(max(0, 1 - (y / 5.5) ** 2)) ** 0.8 + 0.35 * sin(k * 1.9 + m) + 0.22 * sin(k * 4.3)), y, 0.6 + 0.6 * cast.rnd(k, 47)];
        }),
      );
    for (const m of [-1, 1]) {
      P.fill(
        cast.keep('peephole' + m, () => [[m * 30, 40], [-m * 0.4, 40], [-m * 0.4, 5.6], ...rim(m), [-m * 0.4, -5.6], [-m * 0.4, -40], [m * 30, -40]]),
        { col: [0.2, 0.15, 0.13], ink: 1.35, ink2: 1.6, key: 0, body: 0 },
      );
      P.stroke(rim(m).slice(1, -1), { w: 0.05, raw: true, dry: 0.4, seed: 5 + m });
    }
    for (let k = 0; k < 9; k++) {
      const x = -6 + k * 1.5 + 0.5 * cast.rnd(k, 45),
        y = 4.9 * sqrt(max(0, 1 - (x / 7.6) ** 2)) + 0.3,
        l = 0.7 + 1.1 * cast.rnd(k, 46),
        w = 0.08 * sin(t * 0.9 + k);
      P.stroke([[x, y, 1.3], [x + 0.15 + w * 0.4, y - l * 0.5, 0.9], [x - 0.05 + w, y - l, 0.25]], { w: 0.075, col: [0.36, 0.26, 0.19], a: 0.95, dry: 0.3, seed: k });
    }
    for (let k = 0; k < 4; k++) {
      const u = ((t + k * 1.3) % 4.1) / 1.7;
      if (u < 1) P.dot(-3.8 + k * 2.4, 4.0 - u * u * 6, 0.04, 0.035, [0.36, 0.26, 0.19], 1 - u);
    }
    P.pop();
  },
};

tales['memory-winter'] = {
  title: 'Winter work',
  mood: 'find',
  pics: [
    {
      len: 5.4,
      say: [[0.6, 'In winter nobody wants fireworks.|So my master made toys.', { ...TOLD, at: [0.5, 0.9] }]],
      cues: [[0.1, () => snd.play('brush', { v: 0.6, r: 1.5 })]],
      draw(P, s, t) {
        this.toys(P, s, t);
      },
    },
    {
      len: 7.2,
      say: [[0.4, 'Small clay soldiers, with a light behind their eyes.|He never told me who they were for.', { ...TOLD, at: [0.5, 0.9] }]],
      cues: [
        [1.0, () => snd.play('eye', { v: 0.5 })],
        [1.4, () => emit('taletheme', { who: 'master', len: 4 })],
      ],
      draw(P, s, t) {
        this.near(P, s, t);
      },
    },
  ],
  // he sits at the bench and paints; I blow on my cold hands, take the lamp to him, and one of them falls over
  toys(P, s, t) {
    const blow = hump(0.2, 0.5, 1.5, 1.9, s),
      lamp = sm(1.9, 2.5, s),
      push = sm(2.7, 2.95, s),
      down = sm(2.95, 3.25, s),
      up = sm(4.0, 4.7, s),
      Y = -1.72; // the top of the bench
    Object.assign(P.cam, { x: lerp(1.35, 0.45, sm(0, 3.4, s)), y: lerp(-0.75, -1.05, sm(0, 3.4, s)), z: lerp(1.25, 1.75, sm(0, 5.4, s)) });
    P.layer(1);
    P.night(0.35);
    P.paper();
    cast.workshop(P, { winter: 1, evening: 0.9, stove: 1, t });
    this.aboveBelow(P);
    P.lamps.push([lerp(2.6, 1.35, lamp), -0.9, 3.0, 'fire', 0.5]);
    const fallen = [0.5, Y];
    cast.old(P, -0.95, -2.85, 3.0, {
      turn: 1,
      hatOn: 0,
      arm: lerp(1.15 + 0.05 * sin(t * 2.6), 1.3, sm(3.6, 4.0, s) * (1 - sm(4.7, 5, s))),
      arm2: 0.95,
      hold: 'brush',
      mood: ['calm', 'proud', sm(3.5, 4.2, s)],
      gaze: s > 3.1 && s < 3.8 ? [2.2, -0.6] : [0.25, Y + 0.3],
      lean: 0.1,
      t,
    });
    // the stool on which I stand, to reach up to the bench
    for (const x of [-0.42, 0.42]) P.fill(cast.keep('stoolleg' + x, () => stick(2.1 + x, -2.5, 2.1 + x * 1.15, -3.02, 0.11)), { col: 'clay', k: 0.7, ink: 0.75, ink2: 1.0, key: 0.5 });
    P.fill(cast.keep('stoolseat', () => way('1.5 -2.42, 2.7 -2.42, 2.76 -2.56, 1.44 -2.56')), { col: 'clay', k: 0.85, ink: 0.4, ink2: 0.6, key: 0.55 });
    cast.kid(P, 2.25 - 0.3 * lamp, -2.45, 2.0, {
      turn: -1,
      hatOn: 0,
      scarfOn: 0,
      lean: 0.08 * lamp + 0.05 * blow,
      arm: lerp(lerp(0.5, 2.1, blow), 1.55, lamp),
      arm2: lerp(lerp(0.4, 2.0, blow), 1.0 + 0.5 * push * (1 - sm(3.3, 3.8, s)), lamp),
      hold: lamp > 0.3 ? 'lamp' : undefined,
      light: lamp,
      mood: s < 2.9 ? 'calm' : s < 4.2 ? 'afraid' : ['afraid', 'joy', sm(4.2, 4.9, s)],
      gaze: s > 2.9 && s < 4.4 ? fallen : s >= 4.4 ? [-0.9, 0.0] : [0, Y],
      t,
    });
    for (let k = 0; k < 3; k++) cast.steam(P, 1.5 - 0.1 * k, -0.9, blow * 0.8, t * 1.6 + k * 0.4, 0.42);
    // the bench stands before them
    P.push(0, Y + 1.12);
    P.fill(cast.keep('benchtop', () => way('-3.5 -1.1, 3.0 -1.12, 3.25 -1.36, -3.75 -1.34')), { col: 'clay', k: 0.9, ink: 0.28, ink2: 0.5, key: 1.1, tint: [[1.2, -1.15, 1.7, 0.35, 'fire', 0.3 * lamp, 1, 'add']] }); // prettier-ignore
    P.fill(cast.keep('benchfront', () => way('-3.7 -1.34, 3.2 -1.36, 3.15 -1.6, -3.65 -1.58')), { col: 'clay', k: 0.8, ink: 0.65, ink2: 0.9, key: 1.12 });
    for (const x of [-3.2, 2.75]) P.fill(cast.keep('benchleg' + x, () => [[x - 0.17, -1.58], [x + 0.17, -1.58], [x + 0.13, -3.0], [x - 0.13, -3.0]]), { col: 'clay', k: 0.7, ink: 0.8, ink2: 1.1, key: 1.0 }); // prettier-ignore
    P.stroke([[-3.7, -1.35, 0.8], [0, -1.33, 1], [3.2, -1.36, 0.8]], { w: 0.035, a: 0.7, dry: 0.4, seed: 3 }); // prettier-ignore
    P.pop();
    // bowls with colour, a lump of clay
    for (const [x, c] of [[-3.1, 'red'], [-2.75, 'indigo']]) { // prettier-ignore
      P.push(x, Y - 0.1);
      P.fill(cast.keep('dish', () => way('-.17 .12, .17 .12, .11 -.04, -.11 -.04')), { col: 'white', ink: 0.12, ink2: 0.3, key: 1.2 });
      P.fill(cast.keep('dishin', () => cast.E(0, 0.12, 0.15, 0.035, 14)), { col: c, ink: 0.05, key: 1.22, body: 0 });
      P.pop();
    }
    // the finished ones in a row: from the bare clay to the last stroke
    for (let k = 0; k < 4; k++) cast.clay(P, -2.25 + k * 0.36, Y - 0.1 - 0.02 * (k & 1), 0.72, { ink: 0.12, spear: false, eye: 0, key: 1.2 });
    cast.clay(P, 0.02, Y - 0.12, 0.78, { ink: 0.1, spear: false, eye: 0, key: 1.25, turn: 0.02 * sin(t * 2.6) });
    // this one my sleeve knocks over. He sets it up again and says nothing
    const lie = down - up;
    P.push(0.62, Y - 0.12 + 0.05 * lie);
    cast.clay(P, 0, 0, 0.74, { ink: 0.12, spear: false, eye: 0, key: 1.28, turn: -1.5 * lie + 0.06 * push * (1 - down) + 0.08 * hump(3.2, 3.27, 3.33, 3.45, s) });
    P.pop();
    P.soft(-5.2, -2.5, 6, 6, 'ink', 0.4);
  },
  // near: a light begins behind the eyes. Then he looks at the little soldier for a long time, and I look at him
  near(P, s, t) {
    P.night(0.6);
    P.paper();
    const f = 0.92 + 0.05 * sin(t * 2.1) + 0.03 * sin(t * 4.7);
    if (s < 2.9) {
      const e = sm(0.9, 1.7, s);
      Object.assign(P.cam, { x: 0.4, y: -0.35, z: lerp(1.0, 1.1, s / 2.9) });
      this.wall(P, t);
      P.lamps.push([1.3, -0.4, 5, 'fire', (0.35 + 0.35 * e) * f]);
      cast.close(P, 'kid', 3.55, 0.15, 3.1, { turn: -1, mood: ['calm', 'wonder', sm(1.0, 1.4, s)], gaze: [-0.2, 0.0], hatOn: 0, scarfOn: 0, lit: [-1, 'fire', 0.25 + 0.6 * e * f], t });
      this.bench(P);
      cast.clay(P, -0.9, -2.55, 3.75, { ink: 0.12, spear: false, eye: e * f, key: 1.1 });
      for (const q of [-0.13, 0.13]) (P.stroke([[-1.0 + q, 0.17, 0.5], [-0.9 + q, 0.205, 1], [-0.8 + q, 0.17, 0.5]], { w: 0.07, col: [1.8, 1.15, 0.45], pure: true, k: 1, raw: true, a: e * f, dry: 0 }), P.glow(-0.9 + q, 0.2, 0.3, 'fire', 0.45 * e * f));
      P.glow(-0.9, 0.2, 2.2, 'fire', 0.22 * e * f);
      footing(P);
      inkCut(P, s, 2.9);
      return;
    }
    const q = s - 2.9;
    Object.assign(P.cam, { x: lerp(0.1, -0.15, sm(0, 4.3, q)), y: 0, z: lerp(1.0, 1.1, sm(0, 4.3, q)) });
    this.wall(P, t);
    P.lamps.push([0.35, -1.3, 5, 'fire', 0.7 * f]);
    const at = [0.35, -1.0];
    cast.close(P, 'old', -2.3, 0.9, 2.75, { mood: ['proud', 'sad', 0.72 * sm(0.6, 2.2, q)], gaze: at, hatOn: 0, lit: [1, 'fire', 0.7 * f], t });
    cast.close(P, 'kid', 3.0, -0.75, 2.3, { turn: -1, mood: ['joy', 'wonder', sm(0.8, 1.5, q)], gaze: q < 1.3 ? at : [-2, 0.9], hatOn: 0, scarfOn: 0, lit: [-1, 'fire', 0.6 * f], t });
    this.bench(P);
    cast.clay(P, 0.35, -2.55, 1.9, { ink: 0.12, spear: false, eye: f, key: 1.1, turn: 0.015 * sin(t * 1.2) });
    footing(P);
    inkCut(P, s, 2.9);
  },
  // the bench between them, near
  bench(P) {
    P.fill(cast.keep('nearbench', () => way('-16 -2.35, 16 -2.35, 16 -2.95, -16 -2.95')), { col: 'clay', k: 0.9, ink: 0.3, ink2: 0.5, key: 1.05 });
    P.fill(cast.keep('nearbenchfront', () => way('-16 -2.95, 16 -2.95, 16 -30, -16 -30')), { col: 'clay', k: 0.8, ink: 0.75, ink2: 1.2, key: 1.07 });
  },
  // held upright one sees the dark roof over the beam, and more of the floor
  aboveBelow(P) {
    if (P.h < 6) return;
    P.fill(cast.keep('roofdark', () => way('-34 3.7, -34 45, 34 45, 34 3.7')), { col: 'clay', k: 0.5, ink: 1.35, ink2: 0.95, key: 0.3, body: 0 });
    P.fill(cast.keep('floordark', () => way('-34 -7.4, 34 -7.4, 34 -45, -34 -45')), { col: 'clay', k: 0.6, ink: 1.0, ink2: 1.6, key: 0, body: 0 });
  },
  // the wall far behind: the round window with the snow, soft
  wall(P, t) {
    P.layer(0.35);
    P.push(0.6, -1.0, 0, 1.5);
    cast.workshop(P, { winter: 1, evening: 0.9, stove: 1, table: false, t });
    this.aboveBelow(P);
    P.pop();
    P.layer(1);
    P.soft(P.cam.x, 0, 14, 9, 'ink', 0.42);
  },
};
