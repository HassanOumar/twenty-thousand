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
      len: 5.4,
      say: [[0.5, 'My first ring looked like an egg.', TOLD]],
      cues: [
        [0.6, () => snd.play('powder', { v: 0.5, r: 2 })],
        [4.4, () => snd.play('powder', { v: 0.6 })],
      ],
      draw(P, s, t) {
        this.egg(P, s, t);
      },
    },
    {
      len: 6.4,
      say: [[0.6, 'He lit it all the same.|Then he said: again.', { ...TOLD, at: [0.2, 0.22] }]], // not where the child runs, nor where the egg opens
      cues: [
        [0.1, () => snd.play('whistle', { v: 0.5, r: 2 })],
        [1.1, () => (snd.play('boom', { v: 0.6, r: 5 }), emit('taletheme', { who: 'apprentice', len: 4 }))],
      ],
      draw(P, s, t) {
        this.egg(P, s + 5.4, t);
      },
    },
    {
      // the aim of the whole game: the way from me down to the Emperor (story/way.js). It is told here and not in the opening, where one wants to play
      len: 6.6,
      mood: 'descend',
      say: [[0.4, 'So I go down again.|Five places lie on the way to the Emperor’s hall and to my master.', { ...TOLD, at: [0.5, 0.935], size: 46 }]],
      cues: [
        [0.1, () => snd.play('brush', { v: 0.6, r: 2 })],
        [1.6, () => snd.play('powder', { v: 0.7 })],
      ],
      draw(P, s, t) {
        wayDown(P, t, { part: ramp(0, 1.4, s), line: 6 * ramp(1.6, 5.2, s), near: sm(0, 6.6, s) });
      },
    },
  ],
  egg(P, s, t) {
    const c = P.cam,
      up = sm(5.2, 6.4, s) * (1 - 0.35 * sm(8.6, 10.4, s)),
      X = 9.3,
      Y = -2.86;
    Object.assign(c, { x: 8.5 - 0.4 * up, y: -1.4 + 1.5 * up, z: 1.5 - 0.4 * up });
    P.night(0.9);
    P.paper();
    village(P, t, { lit: 1, people: 0 });
    const go = ramp(0.2, 3.6, s),
      burn = ramp(4.3, 5.2, s),
      again = ramp(8.8, 11.6, s),
      line = (part) => P.stroke(EGG, { w: 0.085, col: 'red', raw: true, part, dry: 0.25 }),
      e = eggAt(go < 1 ? go : again);
    P.push(X, Y);
    if (burn < 1) line(go);
    if (again > 0) line(again);
    if (burn > 0 && burn < 1) for (const u of [burn / 2, 1 - burn / 2]) cast.sizzle(P, eggAt(u)[0], eggAt(u)[1], 0.3, t);
    P.pop();
    // the child runs with a full sleeve; he stands and says nothing, then he bends down with the light
    const bend = hump(3.7, 4.2, 4.6, 5.3, s),
      home = sm(3.6, 4.2, s) * (1 - sm(8.3, 8.8, s)),
      kx = lerp(X + e[0] * 1.12, 7.35, home),
      ky = lerp(Y + e[1], -2.36, home),
      moves = (go > 0 && go < 1) || again > 0,
      h = cast.old(P, 6.55, -2.32, 1.95, { turn: 1, arm: 0.35 + 0.75 * bend + 0.9 * hump(7.6, 8.1, 9.0, 9.6, s), lean: 0.05 + 0.3 * bend, look: -0.25 * bend + 0.4 * hump(5.4, 6, 7.4, 8, s) }); // prettier-ignore
    if (bend > 0.1) cast.sizzle(P, h[1][0] + 0.06, h[1][1] - 0.05, 0.2 * bend, t);
    cast.kid(P, kx, ky, 0.98, {
      turn: home > 0.5 || Math.cos(((go < 1 ? go : again) - 0.3) * TAU) < 0 ? 1 : -1,
      walk: t * 12,
      step: moves ? 1 : 0,
      look: 0.6 * hump(5.3, 5.9, 7.6, 8.2, s) - 0.1,
      arm: moves ? 0.9 : 0.3,
      hatOn: 0,
      scarfOn: 0,
      t,
    });
    // an egg goes up, and an egg opens
    const u = s - 6.4;
    if (s > 5.2 && u < 0) cast.comet(P, X, Y, 8.6, 1.7, ramp(5.2, 6.4, s), { col: 'gold' });
    if (u > 0 && u < 2.6) {
      const r = 1.35 * (1 - exp(-u * 3.2)),
        k = 1 - sm(1.3, 2.6, u);
      P.lamps.push([8.6, 1.7, 5, 'gold', 0.7 * k]);
      for (let i = 0; i < 54; i++) {
        const [x, y] = [EGG[((i * 40) / 54) | 0][0], EGG[((i * 40) / 54) | 0][1] * 2.7],
          q = 0.8 + 0.1 * cast.rnd(i, 90),
          fall = 0.16 * u * u;
        P.spark(8.6 + x * r * q, 1.7 + y * r * q - fall, 8.6 + x * r, 1.7 + y * r - fall, 0.05, i % 3 ? 'gold' : 'vermilion', k);
      }
    }
  },
};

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
      cues: [[1.6, () => emit('taletheme', { who: 'emperor', len: 4 })]],
      draw(P, s, t) {
        this.well(P, s + 5.6, t);
      },
    },
  ],
  // the well stands where the crack will be
  well(P, s, t) {
    const c = P.cam,
      down = sm(5.2, 8.4, s);
    Object.assign(c, { x: lerp(2.2, 3.1, sm(0, 4, s)), y: lerp(-1.55, -4.1, down), z: lerp(1.55, 1.12, down) });
    P.night(0.95);
    P.paper();
    village(P, t, { lit: 1, people: 0 });
    P.fill(
      cast.keep('wellshaft', () => way('2.78 -2.6, 2.72 -5, 2.8 -7.4, 2.7 -10.6, 3.7 -10.6, 3.62 -7.4, 3.7 -5, 3.62 -2.6')),
      { ink: 3, key: 0.8, body: -1 },
    );
    for (let k = 0; k < 16; k++)
      for (const m of [-1, 1])
        P.stroke([[CRACK + m * 0.47, -2.9 - k * 0.42, 1], [CRACK + m * 0.62, -2.88 - k * 0.42, 0.6]], { w: 0.035, dry: 0.5, a: 0.8, seed: k }); // prettier-ignore
    const f = 0.8 + 0.12 * sin(t * 5.3) + 0.08 * sin(t * 8.9);
    P.glow(CRACK, -6.9, 1.9, 'gold', 0.85 * f);
    P.glow(CRACK, -6.9, 0.5, 'fire', 0.9 * f);
    P.glow(CRACK, -3.6, 1.1, 'gold', 0.22 * f);
    // the rim, and the two who look over it
    P.fill(way('2.5 -2.72, 2.54 -2.2, 3.86 -2.2, 3.9 -2.72'), { ink: 0.45, ink2: 0.9, key: 1, body: 0.6 });
    P.stroke(way('2.46 -2.18 1, 3.2 -2.15 1.1, 3.94 -2.18 1'), { w: 0.07, dry: 0.3 });
    const come = sm(2.2, 3.8, s);
    cast.kid(P, 4.35, -2.52, 1.02, { turn: -1, look: -0.42, lean: 0.2, arm: 1.35, arm2: 1.2, hatOn: 0, scarfOn: 0, t });
    cast.old(P, lerp(0.7, 1.95, come), -2.72, 1.95, {
      turn: 1,
      walk: t * 6,
      step: come > 0 && come < 1 ? 0.7 : 0,
      look: -0.4 * come,
      lean: 0.05 + 0.18 * come,
      arm: 0.6 * come + 0.2,
    });
    // what they were doing: rockets in a basket
    P.fill(way('5.35 -2.75, 5.25 -2.2, 6.15 -2.15, 6.05 -2.68'), { col: 'clay', ink: 0.4, key: 0.9 });
    for (let k = 0; k < 5; k++) {
      const x = 5.4 + k * 0.15;
      P.fill(stick(x, -2.2, x + (k - 2) * 0.05, -1.55 - 0.1 * (k & 1), 0.03), { col: 'clay', ink: 0.3, key: 0.7, body: 0 });
      P.fill(stick(x + (k - 2) * 0.03, -1.9, x + (k - 2) * 0.055, -1.45 - 0.1 * (k & 1), 0.1), {
        col: ['red', 'gold', 'malachite', 'red', 'indigo'][k],
        key: 0.95,
        ink: 0.05,
      });
    }
  },
};

tales['memory-lamps'] = {
  title: 'A hundred lamps',
  mood: 'dark',
  pics: [
    {
      len: 4.8,
      say: [[0.4, 'At night I looked down through the crack.', TOLD]],
      cues: [[0.3, () => emit('taletheme', { who: 'apprentice', len: 3 })]],
      draw(P, s, t) {
        this.look1(P, s, t);
      },
    },
    {
      len: 6.6,
      say: [[0.4, 'He had a hundred lamps down there,|and still he could not sleep.', TOLD]],
      cues: [[1.6, () => emit('taletheme', { who: 'emperor', len: 4 })]],
      draw(P, s, t) {
        this.look1(P, s + 4.8, t);
      },
    },
  ],
  look1(P, s, t) {
    const down = sm(3.6, 7.0, s),
      known = save.get('tale.seen.after-town', false); // then it is no longer a great shadow that lies awake, but a child
    Object.assign(P.cam, { x: lerp(2.5, 3.3, down), y: lerp(-1.6, known ? -18.7 : -15.4, down), z: lerp(1.5, known ? 1.1 : 1.0, down) });
    P.night(lerp(0.7, 1, down));
    P.grey(1 - down);
    P.paper(0.9 * down, 0.6 * down);
    if (down > 0.15) {
      darkHall(P, CRACK, -20.6, t, { top: 11.6, big: known ? 3.9 : 7.6, reach: 0.12 + 0.1 * sin(t * 0.9), pillars: 0, boyAt: known ? 0.3 : null });
      // rows of small flames, the far ones small and close together
      for (let j = 0; j < 4; j++)
        for (let i = -7; i < 8; i++) {
          const k = 0.45 + j * 0.24,
            x = CRACK + i * 1.35 * k + (j & 1) * 0.5;
          if (abs(x - CRACK - 0.9) < 2.2 && j < 2) continue; // they stand round him
          cast.flame(P, x, -18.6 - 0.62 * j * k - 0.6 * j, 1.5 * k, t + i * 1.7 + j, 0.8 + 0.2 * sin(t * 3 + i * 5 + j));
        }
    }
    if (down < 0.6) {
      village(P, t, { lit: 0, crack: 1, people: 0, back: () => 0 });
      P.glow(CRACK, -2.7, 1.7, 'gold', 0.4 * (1 - down));
      P.pure = true;
      cast.kid(P, 4.15, -2.5, 1.05, { turn: -1, sit: 1, look: -0.5, lean: 0.25, hatOn: 1.3, arm: 1.1, arm2: 0.9, wind: 0.4, t });
      P.pure = false;
    }
    earth(P);
  },
};

tales['memory-winter'] = {
  title: 'Winter work',
  mood: 'find',
  pics: [
    {
      len: 5.2,
      say: [[0.6, 'In winter nobody wants fireworks.|So my master made toys.', { ...TOLD, at: [0.5, 0.9] }]],
      cues: [[0.1, () => snd.play('brush', { v: 0.6, r: 1.5 })]],
      draw(P, s, t) {
        this.toys(P, s, t);
      },
    },
    {
      len: 6.8,
      say: [[0.4, 'Small clay soldiers, with a light behind their eyes.|He never told me who they were for.', { ...TOLD, at: [0.5, 0.9] }]],
      cues: [
        [0.4, () => snd.play('eye', { v: 0.5 })],
        [1.4, () => emit('taletheme', { who: 'master', len: 4 })],
      ],
      draw(P, s, t) {
        this.toys(P, s + 5.2, t);
      },
    },
  ],
  toys(P, s, t) {
    Object.assign(P.cam, { x: lerp(0.4, 1.3, sm(0, 10, s)), y: lerp(-0.6, -0.8, sm(4, 9, s)), z: lerp(1.3, 1.55, sm(0, 10, s)) });
    P.night(0.4);
    P.paper();
    // a round window, and snow in it
    P.fill(
      cast.keep('window', () => cast.E(3.4, 1.35, 0.95, 0.95, 26)),
      { ink: 2.4, key: 0.3, body: 0, a: ramp(0, 1, s) },
    );
    for (let k = 0; k < 14; k++) {
      const v = (t * 0.12 + cast.rnd(k, 81)) % 1,
        y = 0.86 - v * 1.72,
        x = (cast.rnd(k, 82) * 2 - 1) * sqrt(max(0, 0.8 - y * y));
      P.dot(3.4 + x, 1.35 + y, 0.028, 0.028, 'white', ramp(0.4, 1.2, s));
    }
    P.stroke(way('2.45 1.35 1, 4.35 1.35 1'), { w: 0.06, part: ramp(0.3, 1, s), dry: 0.3 });
    P.stroke(way('3.4 .4 1, 3.4 2.3 1'), { w: 0.06, part: ramp(0.3, 1, s), dry: 0.3 });
    workshop(P, t, { part: (a, b) => ramp(a, b, s * 0.8), eye: (k) => sm(5.4 + k * 0.3, 5.9 + k * 0.3, s) });
    P.pure = true;
    cast.kid(P, 5.25, -2.55, 1.75, { turn: -1, look: 0.12, hatOn: 0, scarfOn: 0, arm: 1.5 + 0.05 * sin(t * 1.3), arm2: 0.5, t });
    P.pure = false;
  },
};
