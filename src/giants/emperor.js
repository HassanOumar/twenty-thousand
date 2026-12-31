// ───────── the Emperor: he sits, and is still higher than the picture. Thirty metres of armour made of soldiers, and nobody inside.
// He does not leave his seat. His hands come down, sweep over the floor and clap together, the chains of his crown rain down, and later the
// whole mountain throws itself forward. After a string his last hand lies there for a moment: a ring round it, and he falls on his face. The great
// head lies on the floor before the hero, the mouth falls open, and in there burns the lamp (giants/fight.js). Every phase costs him a hand; with the
// empty sleeves he strikes on. At the end the armour opens to both sides, and the middle stays free (story/tale.js puts somebody there).
const EB = { BASE: 0, KNEE: 1, CHEST: 3, HEAD: 4, BEARD: 5, CROWN: 6, CHAIN: 7, ARM: 14, FORE: 16, PALM: 18, FING: 20 };
// what is painted on him (giants/giant-ink.js): black lacquer with edges of gold, a skirt of dark red, a face like a mask of ice
const lamella = (u, v) => {
  // armour: rows of plates, each with a thin light along its lower edge
  const [e, f] = scaly(u, v, 0.12);
  return dyed(dyed([0.12, 0.13, 0.22], HUES.lack, soft(0.1, 0.5, f)), HUES.bronze, soft(0.18, 0.05, f) * 0.8 * (1 - e * 0.3));
};
const clouds = (q, n, k, cloth) => dyed(cloth, HUES.gold, soft(0.62, 0.72, sin(q.y * k) * cos(q.a * n)));
const EMPERORSKIN = {
  base: (q) => (q.t < 0.14 ? HUES.gold : dyed(HUES.red, HUES.wine, lick(sin(q.a * 11), 0.35, 0.3))),
  knee: (q) => (q.t < 0.07 ? HUES.pale : clouds(q, 3, 1.05, dyed(HUES.red, HUES.wine, lick(sin(q.a * 7 + q.t), 0.3, 0.3)))),
  // One bold stroke of gold from shoulder to shoulder: a wave that begins thin and ends in a head with an eye and a horn. From above one
  // sees little of the chest but its upper part, so the stroke is drawn on what the camera sees: x to the side, y up in the picture (metres)
  chest(q) {
    if (q.c < 0) return HUES.lack;
    if (q.t < 0.1 || q.t > 0.975) return HUES.pale;
    const x = q.x,
      y = 9.1 * q.t - 0.76 * (q.z - 0.2),
      w = ((x + 5.6) / 10.2) * TAU,
      head = hypot(x - 6.5, y - 4.4),
      half = 0.42 + (0.62 * (x + 8.6)) / 15;
    if (q.t > 0.5) {
      if (head < 0.45) return [0.75, 0.9, 1, 1];
      if (head < 1.4 || hypot(x - 7.6, y - 3.5) < 0.85) return HUES.pale;
      if (x > 7 && x < 8.8 && abs(y - 5.3 - (x - 7) * 0.9) < 0.42) return HUES.pale; // the horn
      if (x > -8.6 && x < 6.5 && abs(y - 3.9 - 1.9 * cos(w)) < half * hypot(1, 1.17 * sin(w))) return HUES.pale;
    }
    return lamella(x * 0.62 + 20, q.y * 0.55);
  },
  head(q) {
    const x = abs(q.x),
      y = q.y;
    if (q.c < 0.22 || y > 8.7) return HUES.ink; // his hair
    if (hypot((x - 1.75) * 0.85, y - 6.05) < 1.02) return HUES.soot; // dark sockets, so that the eyes burn
    if (abs(y - 7.35 - (x - 0.4) * 0.34) < 0.42 && x > 0.4) return HUES.ink; // brows like roofs
    if (abs(y - 4.1 + x * 0.42) < 0.36 && x > 0.2 && x < 2.9) return HUES.ink; // a moustache
    if (x < 0.75 && y > 2.75 && y < 3.4) return HUES.red;
    return dyed([0.86, 0.9, 0.95, 0.92], HUES.pall, max(soft(2.6, 4, x) * 0.7, lick(x - 0.62, 0.16, 0.14) * soft(4.4, 4.8, y) * soft(6.4, 5.8, y) * 0.8)); // hollow cheeks, a narrow nose
  },
  beard: (q) => dyed(HUES.ink, [0.3, 0.32, 0.42], lick(sin(q.a * 3), 0.2, 0.2) * 0.6),
  crown: (q) => (q.t > 0.9 || q.t < 0.08 || abs(q.s) > 0.93 ? HUES.pale : HUES.lack),
  bead: (q) => ((q.t * 3) % 1 < 0.5 ? HUES.ivory : [0.35, 0.72, 0.75, 0.8]),
  arm: (q) => (q.t < 0.34 ? ((q.t * 8.8) % 1 > 0.62 ? HUES.pale : HUES.lack) : lamella(q.a * 1.4, 8 - q.y * 0.5)), // three great plates on the shoulder
  fore: (q) => (q.t > 0.8 ? HUES.pale : clouds(q, 2, 0.9, HUES.lack)), // a wide sleeve with a wide hem
  palm: (q) => dyed(HUES.bone, HUES.pall, max(soft(0.2, 0.05, q.t), lick(sin(q.x * 2.2), 0.2, 0.2) * soft(0.6, 0.9, q.t)) * 0.7),
  finger: (q) => (q.t > 0.58 ? dyed(HUES.gold, HUES.pale, soft(0.6, 0.9, q.t)) : dyed(HUES.bone, HUES.pall, soft(0.18, 0.04, q.t) * 0.8)),
};
const EL = { arm: 11.5, fore: 12, chest: 14.5 };
// What makes an emperor is painted on him: black armour with edges of gold, a dark red skirt below it, a golden dragon
// across the chest, a pale face behind strings of beads.
const FRONT = 4.4; // he is open behind; nobody ever sees that
giantKinds.emperor = {
  name: 'The Emperor',
  count: 6900,
  hold: 3,
  fight: {
    great: true,
    glows: (g) => (g.hx != null ? 'hand' : 'face'), // after a crash his face lies there
    opens: true, // the ending needs the free floor in the middle
    comes: (g, x, z) => g.hx == null || (abs(x - g.x) < 22 * g.S && z - g.z > 11 * g.S && z - g.z < 31 * g.S), // his hand gropes over the floor to the hero, as far as it reaches
    drag(g, x, z) {
      if (g.hx != null) ((g.hx += x), (g.hz += z));
    },
    strings: [
      {
        phase: 1,
        blows: [
          ['slam', 1.5],
          ['slam', 1.1],
          ['slam', 1.7],
        ],
      },
      {
        phase: 1,
        blows: [
          ['sweep', 1.6],
          ['slam', 1.15],
        ],
      },
      {
        phase: 1,
        blows: [
          ['chains', 1.7],
          ['clap', 1.5],
        ],
      },
      {
        phase: 1,
        blows: [
          ['slam', 1.3],
          ['sweep', 1.45],
        ],
      },
      {
        phase: 2,
        blows: [
          ['sweep', 1.25],
          ['sweep', 1.05],
          ['clap', 1.6],
        ],
      },
      {
        phase: 2,
        blows: [
          ['chains', 1.5],
          ['crash', 1.9],
        ],
      },
      {
        phase: 2,
        blows: [
          ['slam', 1],
          ['slam', 0.8],
          ['both', 1.8],
        ],
      },
      {
        phase: 3,
        blows: [
          ['both', 1.4],
          ['both', 1.15],
          ['sweep', 1.35],
        ],
      },
      {
        phase: 3,
        blows: [
          ['crash', 1.6],
          ['slam', 0.85],
          ['crash', 1.7],
        ],
      },
      {
        phase: 3,
        blows: [
          ['chains', 1.3],
          ['sweep', 1],
          ['sweep', 0.9],
          ['both', 1.6],
        ],
      },
    ],
    scars: [[EB.CHAIN], [EB.CHAIN + 6], [EB.CHAIN + 1], [EB.CHAIN + 5]],
    chest: { bone: EB.HEAD, up: 3.2, r: 1.9 },
    heart: (g) => onBone(g, EB.HEAD, 0, 3.2 * g.S, 4.6 * g.S),
    core(g) {
      const [x, z] = emperorChin(g);
      return [x, z + 3.5 * g.S, 4.4];
    },
    // the hand that lay there: the sleeve is empty
    worn(g) {
      const s = g.gone2[g.arm] ? 1 - g.arm : g.arm;
      g.gone2[s] = true;
      for (const b of [EB.PALM + s, ...[0, 1, 2, 3, 4].map((k) => EB.FING + s * 5 + k)]) {
        g.bones[b].cut = true;
        freeBone(g, b, 0.45, () => [rr(-13, 13), rr(5, 14), rr(-9, 13)]);
      }
      blowBone(g, EB.FORE + s, 0.25, 11);
    },
    blows: {
      slam: {
        after: 0.45,
        aim(g, b) {
          g.arm = hero.x > g.x ? 1 : 0;
          if (b.kind === g.last && R() < 0.4) g.arm = 1 - g.arm;
          g.last = b.kind;
          emperorAim(g, b, 5.6, g.arm ? [-6, 24] : [-24, 6], 6 + g.phase);
        },
        land: (g, b) => emperorHits(g, b, 1.1),
      },
      both: {
        after: 0.8,
        metres: 11,
        aim: (g, b) => emperorAim(g, b, 7, [-15, 15], 5 + g.phase),
        land(g, b) {
          emperorHits(g, b, 1.6);
          rings.push({ x: b.x, z: b.z, r: 5, max: 32 * g.S, v: 15, d: 20, mine: false, hit: 0 });
        },
      },
      clap: {
        after: 0.6,
        aim: (g, b) => emperorAim(g, b, 5, [-13, 13], 5 + g.phase),
        land(g, b) {
          g.arm = hero.x > g.x ? 1 : 0;
          emperorHits(g, b, 1.3);
        },
      },
      // the whole arm over the floor, from outside to the middle and beyond; it takes a moment until it is there, see `step`
      sweep: {
        metres: 10,
        aim(g, b) {
          g.arm = g.last === 'sweep' ? 1 - g.arm : hero.x > g.x ? 1 : 0;
          g.last = 'sweep';
          const o = g.arm ? 1 : -1;
          g.tf = clamp((hero.z - g.z) / g.S, 12, 27);
          Object.assign(b, { x: g.x + o * 25 * g.S, z: g.z + g.tf * g.S, a: (-PI / 2) * o, len: 41 * g.S, hw: 3.1 * g.S });
        },
        under: () => false,
        land: (g) => (snd.boom(5, g.x), snd.whistle(g.x)),
        done: (g, b) => g.mt > b.T + 0.9,
      },
      chains: {
        dmg: 20,
        metres: 2.5,
        after: 0.4,
        aim: (g, b) => Object.assign(b, { r: 3.2, track: 9, lock: 0.9 }),
        land: (g, b) => (pound(b.x, b.z, b.r, 0, 0.35), snd.boom(4, b.x)),
      },
      // the whole mountain leans forward, face first
      crash: {
        metres: 12,
        after: 0.8,
        aim(g, b) {
          Object.assign(b, { r: 7.5 * g.S, track: 4 + g.phase, goal: () => [g.x + clamp(hero.x - g.x, -10 * g.S, 10 * g.S), g.z + 21 * g.S] });
          [b.x, b.z] = b.goal();
          snd.gong(0.7);
        },
        land(g, b) {
          thump(g, b.x, b.z, b.r, 1.6);
          g.hx = null; // he lies there with his face, not with a hand
        },
      },
    },
  },
  acts: true,
  cold: true, // the cold light along his edge (giants/giant-ink.js)
  sits: true, // he does not come: one goes to him
  rears: true,
  shell: true,
  climb: 12,
  far: 90, // a little further than with most: his face stays below the scroll with the rings; more, and the hero could no longer judge where he stands
  loom: 0.08,
  at: () => (place.id === 'palace' ? [0, -116] : null),
  bones(S) {
    const sk = (l) => l.map((k) => [k[0], k[1] * S, k[2] * S, (k[3] || 0) * S]),
      b = [],
      // folds of heavy cloth: dark and light strokes that run down
      folds = (n, k) => (t, s, c) => (sin(atan2(s, c) * n + t * k) > 0.35 ? 0 : 0.75);
    b[EB.BASE] = {
      len: 8 * S,
      up: -1,
      part: 0,
      front: FRONT,
      head: 1,
      tilt: 0.2,
      tone: folds(11, 1),
      paint: EMPERORSKIN.base,
      skin: sk([
        [0, 11, 7.5],
        [0.4, 10, 7],
        [1, 8, 5.4],
      ]),
    };
    for (const s of [0, 1])
      b[EB.KNEE + s] = {
        len: 13 * S,
        up: -1,
        part: 3,
        front: FRONT,
        tilt: 0.2,
        tone: folds(7, 4),
        paint: EMPERORSKIN.knee,
        skin: sk([
          [0, 3.6, 3],
          [0.5, 4.2, 3.6],
          [0.85, 3.6, 3],
          [1, 0.6, 0.6],
        ]),
      };
    b[EB.CHEST] = {
      len: EL.chest * S,
      up: EB.BASE,
      part: 1,
      front: FRONT,
      tilt: 0.2,
      dense: 1.3,
      tone: (t, s, c) => (c < 0 ? 0.75 : t < 0.1 ? 0 : 0.5),
      paint: EMPERORSKIN.chest,
      skin: sk([
        [0, 8, 5.4],
        [0.12, 7.4, 5],
        [0.55, 9, 5.8, 0.4],
        [0.84, 9.8, 5.2],
        [0.96, 5.5, 3.8],
        [1, 2.4, 2.4],
      ]),
    };
    b[EB.HEAD] = {
      len: 10.5 * S,
      up: EB.CHEST,
      at: 0.96,
      part: 4,
      front: 5,
      dense: 1.35,
      tilt: 0.22,
      // a light face, brows like roofs, a moustache; black hair at the sides
      tone: (t, s, c) =>
        c < 0.25 || t > 0.8
          ? 1
          : abs(t - 0.66 - abs(s) * 0.12) < 0.028 && abs(s) > 0.12
            ? 1
            : abs(t - 0.36 + abs(s) * 0.16) < 0.026 && abs(s) > 0.05
              ? 1
              : abs(s) < 0.1 && t > 0.4 && t < 0.47
                ? 0.6
                : -1,
      eyes: [
        [-1.75 * S, 6.1 * S, 4.35 * S],
        [1.75 * S, 6.1 * S, 4.35 * S],
      ],
      paint: EMPERORSKIN.head,
      skin: sk([
        [0, 2.4, 2.4],
        [0.16, 3.1, 3.2, 0.2],
        [0.4, 4.3, 4.4, 0.2],
        [0.7, 4.4, 4.5],
        [0.92, 3.7, 3.7],
        [1, 2.6, 2.6],
      ]),
    };
    b[EB.BEARD] = {
      len: 7 * S,
      up: EB.HEAD,
      at: 0.2,
      part: 5,
      head: -1,
      tilt: 0.15,
      tone: 1,
      paint: EMPERORSKIN.beard,
      skin: sk([
        [0, 1.9, 0.9],
        [0.4, 1.5, 0.8],
        [1, 0.15, 0.15],
      ]),
    };
    // the crown: a long flat board, chains of soldiers hang from its front edge
    b[EB.CROWN] = {
      len: 15 * S,
      up: EB.HEAD,
      at: 0.95,
      part: 2,
      tilt: 0.1,
      tone: (t, s) => (t > 0.93 || t < 0.07 || abs(s) > 0.97 ? 0 : 1),
      paint: EMPERORSKIN.crown,
      skin: sk([
        [0, 5.6, 0.5],
        [0.5, 5.8, 0.6],
        [1, 6.2, 0.5],
      ]),
    };
    for (let k = 0; k < 7; k++)
      b[EB.CHAIN + k] = {
        len: 4.6 * S,
        up: EB.CROWN,
        part: k % 2 ? 0 : 5,
        head: -1,
        tilt: 0.1,
        dense: 3,
        tone: 0,
        paint: EMPERORSKIN.bead,
        skin: sk([
          [0, 0.13, 0.13],
          [0.85, 0.15, 0.15],
          [1, 0.3, 0.3],
        ]),
      };
    for (const s of [0, 1]) {
      const arm = { side: s, head: -1, part: 3, tilt: 0.2 };
      b[EB.ARM + s] = {
        ...arm,
        len: EL.arm * S,
        up: EB.CHEST,
        at: 0.86,
        front: 5,
        tone: (t) => (t < 0.3 ? (t % 0.1 < 0.05 ? 0 : 1) : 0.6), // plates on the shoulder
        paint: EMPERORSKIN.arm,
        skin: sk([
          [0, 2, 2],
          [0.12, 3.5, 3.4],
          [0.3, 3.3, 3.1],
          [0.36, 2.5, 2.4],
          [1, 2.4, 2.4],
        ]),
      };
      b[EB.FORE + s] = {
        ...arm,
        len: EL.fore * S,
        up: EB.ARM + s,
        part: 0,
        front: 5,
        tone: folds(6, 2),
        paint: EMPERORSKIN.fore,
        skin: sk([
          [0, 2.3, 2.3],
          [0.5, 2.9, 3.1],
          [0.93, 4.1, 4.6],
          [1, 3.2, 3.4],
        ]),
      };
      b[EB.PALM + s] = {
        ...arm,
        len: 5.4 * S,
        up: EB.FORE + s,
        part: 4,
        tone: 0,
        dense: 1.25,
        paint: EMPERORSKIN.palm,
        skin: sk([
          [0, 1.3, 0.9],
          [0.4, 2.6, 1.1],
          [0.9, 2.7, 0.9],
          [1, 2.3, 0.5],
        ]),
      };
      for (let k = 0; k < 5; k++)
        b[EB.FING + s * 5 + k] = {
          ...arm,
          len: [4, 4.6, 5, 4.7, 3.8][k] * S,
          up: EB.PALM + s,
          part: k % 2 ? 4 : 5,
          tone: (t) => (t > 0.88 ? 1 : 0),
          dense: 1.25,
          paint: EMPERORSKIN.finger,
          skin: sk([
            [0, 0.75, 0.7],
            [0.7, 0.68, 0.62],
            [1, 0.15, 0.15],
          ]),
        };
    }
    return b;
  },
  start(g) {
    g.a = 0; // he looks down the hall
    g.tall = 34;
    g.r = 13 * g.S;
    // lean, twist, head down, head to the side, then for each hand: to its right, up, forward, fingers up, closed
    g.p = new Pose([0, 0, 0.7, 0, -9, 8, 9, 0.1, 0.3, 9, 8, 9, 0.1, 0.3]);
    Object.assign(g, { cd: 1.5, n: 0, gone2: [false, false], arm: 0, swing: 0 });
  },
  step(g, dt) {
    const S = g.S,
      p = g.p.to,
      go = (m) => ((g.mode = m), (g.mt = 0), (g.did = 0)),
      // the hero as he sees them: r to his right hand side of the picture, f in front of him, in metres of size 1
      r = (hero.x - g.x) / S,
      f = (hero.z - g.z) / S,
      hand = (s, x, y, z, up, shut) => {
        const o = 4 + s * 5;
        ((p[o] = x), (p[o + 1] = y), (p[o + 2] = z), (p[o + 3] = up), (p[o + 4] = shut));
      },
      idle = () => {
        // he leans over his knees, the face lifted: so one sees it under the crown
        p[0] = 0.5 + 0.03 * sin(g.t * 1.3);
        p[1] = 0;
        p[2] = -0.22;
        p[3] = clamp(r * 0.03, -0.6, 0.6);
        for (const s of [0, 1]) hand(s, s ? 12 : -12, 8.6 + 0.3 * sin(g.t * 1.3 + s), 9.5, 0.05, 0.35);
      };
    let k = 26,
      c = 9;
    g.swing += dt;
    g.marks = [];
    if (g.mode === 'rise') {
      idle();
      p[2] = 0.75; // the head hangs down until everybody is in his place
      if (g.seated > g.max * 0.86 || g.t > 10) {
        go('rear');
        snd.gong(0.8);
      }
    } else if (g.mode === 'rear') {
      // lifts the head, the eyes light up, both hands open
      idle();
      p[2] = g.mt < 1 ? 0.7 : -0.1;
      if (g.mt > 1.4) for (const s of [0, 1]) hand(s, s ? 19 : -19, 21, 7, 1, 0);
      k = 12;
      c = 6;
      if (g.mt > 1.4 && !g.did) {
        g.did = 1;
        snd.boom(8, g.x);
        weigh(3);
      }
      if (g.mt > 3.6) go('sit');
    } else if (g.mode === 'sit') {
      idle();
      g.cd -= dt;
      if (g.cd <= 0 && hero.alive && winT < 0 && f < 64) {
        if (f > 38)
          blowNext(
            Object.assign(g, {
              beat: 0,
              string: {
                blows: [
                  ['chains', 1.6],
                  ['slam', 1.4],
                ],
              },
            }),
          );
        else beginString(g);
      }
    } else if (g.mode === 'slam' || g.mode === 'both') {
      // up over his head, a moment of stillness, and down
      idle();
      const b = g.blow,
        x = (b.x - g.x) / S,
        z = (b.z - g.z) / S,
        two = g.mode === 'both';
      p[0] = 0.4;
      if (!b.landed && b.wait > 0.2) {
        if (two) for (const s of [0, 1]) hand(s, x + (s ? 2.6 : -2.6), 23, z - 7, 0.9, 1);
        else hand(g.arm, x, 19 + 3 * ease(g.mt / b.T), z - 5, 0.9, 0);
        if (two) p[0] = 0.24;
        k = 40;
        c = 11;
      } else {
        p[0] = two ? 0.72 : 0.66;
        if (two) for (const s of [0, 1]) hand(s, x + (s ? 2.6 : -2.6), 1, z - 3, 0, 0.9);
        else hand(g.arm, x, 1, z - 3, 0, 0);
        k = 260;
        c = 27;
      }
    } else if (g.mode === 'sweep') {
      idle();
      const b = g.blow,
        s = g.arm,
        o = s ? 1 : -1,
        q = clamp((g.mt - b.T) / 0.55, 0, 1);
      p[0] = 0.4;
      if (!b.landed) hand(s, o * 24, g.mt < b.T * 0.5 ? 8 : 1.2, g.tf - 3, 0, 0.1);
      else {
        hand(s, o * lerp(25, -15, q), 1.2, g.tf - 3, 0, 0.1);
        p[1] = -o * 0.35 * q;
        k = 260;
        c = 28;
        const hx = g.x + g.p.x[4 + s * 5] * S,
          hz = g.z + g.tf * S;
        g.tr = -o * 15;
        g.hx = g.x - o * 15 * S;
        g.hz = hz;
        if (q < 1) {
          if (hypot(hero.x - hx, hero.z - hz) < 3.8 * S && underBlow(b)) blowMeets(g, b, hx + o * 4, hz);
          near(hx, hz, 3.6 * S, (i) => {
            if (st[i] === 2) return;
            if (!st[i]) rouse(i);
            if (R() < 0.12) return die(i, -o * 15, rr(-3, 3), 8);
            vx[i] = -o * rr(9, 22);
            vz[i] = rr(-4, 4);
            vy[i] = rr(4, 11);
          });
          puff(hx, 0.5, hz, -o * 5, 1.4, 0, 1.9, 0.8, 0.5, 0.42, 0.34, 0.35);
        } else if (b.through && b.last) kneelGiant(g, s, false);
      }
    } else if (g.mode === 'clap') {
      idle();
      const b = g.blow,
        x = (b.x - g.x) / S,
        z = (b.z - g.z) / S,
        shut = b.landed || b.wait < 0.16,
        w = shut ? 1.7 : 13 + 4 * ease(g.mt / b.T);
      p[0] = 0.4;
      for (const s of [0, 1]) hand(s, x + (s ? w : -w), 2.6, z - 3, 0.1, 0);
      if (shut) ((k = 330), (c = 31));
    } else if (g.mode === 'chains') {
      // he shakes the crown, and the chains rain down
      idle();
      const b = g.blow;
      p[2] = 0.45;
      p[3] = g.mt > 0.3 ? 0.35 * sin(g.mt * 11) : 0;
      k = 80;
      if (!g.did && b.wait < 1) {
        g.did = 1;
        const chains = [0, 1, 2, 3, 4, 5, 6].map((q) => EB.CHAIN + q),
          a = R() * TAU,
          at = (d, u) => [clamp(b.x + cos(u) * d, 2 - HALF, HALF - 2), clamp(b.z + sin(u) * d, 2 - HALF, HALF - 2)];
        hurl(
          g,
          chains,
          [0, 1, 2, 3, 4].map((q) => at(8, a + (q * TAU) / 5)),
          11,
          1.15,
          2.8,
          14,
        );
        snd.whistle(g.x);
      }
    } else if (g.mode === 'crash') {
      idle();
      const b = g.blow;
      g.low = (b.x - g.x) / S;
      if (!b.landed && b.wait > 0.42) {
        p[0] = 0.2;
        p[2] = 0.3;
        for (const s of [0, 1]) hand(s, s ? 19 : -19, 17, 3, 1, 0);
      } else {
        p[0] = 1.22;
        p[2] = -0.5;
        k = 60;
        c = 11;
      }
    } else if (g.mode === 'rest') {
      // The hand lies there, heavy; or after a crash the face. This is the moment for a ring
      idle();
      if (g.hx != null) {
        p[0] = 0.62;
        hand(g.arm, (g.hx - g.x) / S, 1, (g.hz - g.z) / S - 3, 0, 0.12 + 0.1 * sin(g.mt * 5));
        if (g.mt < 0.4) ((k = 200), (c = 24));
        g.marks = [[g.hx, g.hz - 0.5 * S, 3.8 * S]];
      } else {
        p[0] = 1.22 + 0.02 * sin(g.mt * 3);
        p[2] = -0.5;
        g.marks = [[...emperorChin(g), 4.4 * S]];
      }
      if (g.mt > 4.4 + 0.5 * g.weak) {
        go('sit');
        g.cd = wrath(g, 0.5, 1.1);
      }
    } else if (g.mode === 'kneel') {
      // he falls on his face: it lies on the floor before the hero and looks at him
      idle();
      if (!g.did) {
        g.did = 1;
        g.low = clamp(r, -9, 9);
      }
      p[0] = 1.22 + 0.02 * sin(g.mt * 3) - 0.08 * g.beaten;
      p[2] = -0.5 - 0.15 * g.beaten; // the face up, or one would see nothing but the crown
      p[3] = 0.25 * g.beaten;
      for (const s of [0, 1]) hand(s, g.low + (s ? 14 : -14), 1.5, 15, 0, 0.2);
      k = g.mt < 0.8 ? 60 : 30;
      c = 11;
      if (g.mt > 0.75 && g.did === 1) {
        g.did = 2;
        const [x, z] = emperorChin(g);
        thump(g, x, z, 6 * S, 1.2);
        openHeart(g);
      }
    } else if (g.mode === 'stagger' || g.mode === 'up' || g.mode === 'rage') {
      // pulls his arms back; angry he lifts them high over his head and shakes them
      idle();
      const angry = g.mode === 'rage';
      p[0] = 0.44; // not further back: his head would leave the picture
      p[2] = -0.3;
      if (angry || g.mode === 'stagger')
        for (const s of [0, 1]) if (angry || s === g.arm) hand(s, s ? 16 : -16, 20 + sin(g.mt * 15 + s) * 1.6, 6, 0.4, 0);
      k = 60;
      if (!g.did && g.mt > (angry ? 0.9 : 0.4)) {
        g.did = 1;
        if (g.mode === 'stagger') {
          for (const b of [EB.KNEE + g.arm, EB.CROWN]) blowBone(g, b, 0.45, 12);
          snd.boom(5, g.x);
        } else {
          // the air itself: nobody stays on his feet before the throne
          topple(hero.x, hero.z, 16, 1);
          if (f < 44) shoveHero(clamp(r * 0.04, -0.6, 0.6), 1, angry ? 9 : 5, 0.4, 'giant');
          ring3(g.x, g.z + 14 * S, 24 * S, 0.7, [1, 0.5, 0.2], 1.4);
          if (angry) snd.gong(0.5);
          snd.boom(angry ? 9 : 6, g.x);
        }
      }
      if (g.mt > (angry ? 2.4 : 1.3)) {
        go('sit');
        g.cd = 0.3;
      }
    } else if (g.mode === 'fall') {
      // straightens up, trembles, and the armour opens
      idle();
      const q = min(1, g.mt / 2);
      p[0] = 0.42 + 0.03 * sin(g.mt * 50) * q;
      p[1] = 0.05 * sin(g.mt * 43) * q;
      p[2] = -0.3;
      for (const s of [0, 1]) hand(s, s ? 21 : -21, 15, 4, 0.5, 0);
      k = 40;
      if (g.mt > 2.3 && !g.gone) {
        const z = g.z;
        burstBody(
          g,
          (i) => {
            const o = px[i] < g.x ? -1 : 1;
            // to both sides, like two doors; the middle stays free
            return [o * (rr(6, 15) + max(0, 9 - abs(px[i] - g.x))), rr(-1, 6) - py[i] * 0.1, (pz[i] - z) * 0.3 + rr(-2, 6)];
          },
          0.25,
        );
        ring3(g.x, g.z, 24 * S, 0.9, [1, 0.8, 0.5], 1.5);
        g.z += 17 * S; // the end of the night takes place on the free floor before the throne
      }
    }
    if (!['crash', 'rest', 'kneel'].includes(g.mode)) g.low = (g.low || 0) * (1 - min(1, 3 * dt));
    g.p.step(dt, k, c);
    // for the camera: how high he is, and how far the head hangs forward. The same during the whole fight, also when he bows, so that the
    // picture stays calm and his fall is seen whole
    g.top = SAFE[g.mode] ? 35 * S : 33 * S;
    g.topZ = SAFE[g.mode] ? 2 * S : 9 * S;
    if (SAFE[g.mode] || g.fall || !hero.alive) return;
    // nobody walks through his knees
    if (f < 9 && f > -6 && abs(r) < 15) hero.z = g.z + 9 * S;
  },
  pose: emperorPose,
  caught: (g, d) => caughtResting(g, d),
  ringed: (g, what) => ringedResting(g, what),
  fall(g) {
    g.fall = {};
    g.did = 0;
    if (!g.act?.more) emit('giantbreaks', g);
    snd.boom(6, g.x);
  },
  stepFall() {},
};
// The gate on the way to the throne (the cart of the orders, places/orders-things.js) stands where his hands fall: it breaks when he rises
on('giantrise', (g) => {
  if (g.kind !== 'emperor') return;
  for (const q of Object.values(place.orders || {}))
    for (const t of q.gates || []) {
      if (t.broken || hypot(t.x - g.x, t.z - g.z) > 34) continue;
      Object.assign(t, { broken: true, state: 'kept' }); // no cart sets out for it any more
      for (let k = 0; k < 40; k++) chip(t.x + rr(-3, 3), rr(0.3, 6), t.z + rr(-0.6, 0.6), rr(-6, 6), rr(2, 8), rr(-3, 9), rr(1, 2.6), R());
      snd.boom(5, t.x);
    }
});
// he sits in the black: a cold light falls on him from the hall. Whatever is warm there belongs to the hero
on('lights', () => {
  for (const g of giants) {
    if (g.kind !== 'emperor') continue;
    const q = min(1, g.t / 4) * (g.gone ? 0 : 1) * (0.95 + 0.05 * sin(clk * 11)),
      S = g.S;
    for (const o of [-1, 1]) {
      light(g.x + o * 13 * S, g.z + 15 * S, 27 * S, 9 * S, 1.35 * q, 1.65 * q, 2.1 * q, 0);
      light(g.x + o * 7 * S, g.z + 17 * S, 26 * S, 24 * S, 1.3 * q, 1.6 * q, 2.05 * q, 0);
    }
  }
});
// where the chin is when he bows: x, z on the floor
const emperorChin = (g) => {
  const o = (g.bone0 + EB.HEAD) * 16;
  return [boneM[o] + boneM[o + 9] * 3 * g.S, boneM[o + 2] + boneM[o + 11] * 3 * g.S];
};
// A place for his hands or fists: it follows the hero as far as they reach. r: how wide, side: from where to where (m to his right)
function emperorAim(g, b, r, side, track) {
  const S = g.S;
  Object.assign(b, { r: r * S, track, goal: () => [g.x + clamp((hero.x - g.x) / S, ...side) * S, g.z + clamp((hero.z - g.z) / S, 11, 30) * S] });
  [b.x, b.z] = b.goal();
}
function emperorHits(g, b, much) {
  thump(g, b.x, b.z, b.r, much);
  g.hx = b.x; // here the hand stays lying when the string is over
  g.hz = b.z;
}
function emperorPose(g) {
  const S = g.S,
    x = g.p.x,
    F = [0, 0, 1],
    Q = [1, 0, 0],
    y0 = floorAt(g.x, g.z),
    at = (r, u, f) => [g.x + r * S, y0 + u * S, g.z + f * S];
  setBone(g, EB.BASE, at(0, 0, 0), at(0, 8, 0), F);
  for (const s of [0, 1]) {
    const o = s ? 1 : -1;
    setBone(g, EB.KNEE + s, at(o * 1.5, 4.2, 5), at(o * 14, 2.6, 6.2), [0, 0.35, 1]);
  }
  // the chest leans forward from the hips; when he bows it also turns to the side where the hero is
  const lean = x[0],
    side = clamp((g.low || 0) / 22, -0.45, 0.45) * min(1, lean),
    T = norm([side, cos(lean), sin(lean)]),
    tw = x[1],
    hip = at(0, 7.2, 0);
  let Z = [sin(tw), 0, cos(tw)];
  Z = norm(vAdd(Z, T, -dot(Z, T)));
  if (lean > 1.45) Z = [0, -1, 0];
  const X = cross(T, Z);
  setBone(g, EB.CHEST, hip, vAdd(hip, T, EL.chest * S), Z);
  // the head keeps its face to the front and a little up, also when he bows
  const neck = vAdd(vAdd(hip, T, (EL.chest - 0.7) * S), Z, 0.6 * S),
    down = x[2] - 0.35,
    hf = norm([sin(x[3]) + side * 0.5, -sin(down), cos(down)]),
    hr = norm(cross([0, 1, 0], hf)),
    hu = cross(hf, hr);
  neck[1] = max(neck[1], y0 + 1.6 * S);
  const crown = vAdd(neck, hu, 10.5 * S);
  setBone(g, EB.HEAD, neck, crown, hf);
  const chin = vAdd(vAdd(neck, hu, 2.6 * S), hf, 3.4 * S),
    sw = 0.12 * sin(g.swing * 1.9),
    tip = [chin[0] + sw * 5 * S, max(y0 + 0.5, chin[1] - 6.4 * S), chin[2] + 1.4 * S + (chin[1] - 6.4 * S < y0 ? 4 * S : 0)];
  setBone(g, EB.BEARD, chin, tip, F);
  const back = vAdd(vAdd(crown, hf, -6.6 * S), hu, 1.3 * S),
    front = vAdd(vAdd(crown, hf, 8.4 * S), hu, 0.1 * S);
  setBone(g, EB.CROWN, back, front, hu);
  for (let k = 0; k < 7; k++) {
    const a = vAdd(vAdd(front, hr, (k - 3) * 1.92 * S), hf, -0.4 * S),
      m = 0.2 * sin(g.swing * 2.3 + k * 0.6) + (g.mode === 'chains' ? 0.6 * sin(g.mt * 11 - 0.6) : 0),
      e = vAdd([a[0], a[1] - 4.5 * S * cos(m), a[2]], hr, 4.5 * S * sin(m));
    if (e[1] < y0 + 0.4) e[1] = y0 + 0.4;
    setBone(g, EB.CHAIN + k, a, e, F);
  }
  for (const s of [0, 1]) {
    const o = s ? 1 : -1,
      q = 4 + s * 5,
      sh = vAdd(vAdd(hip, T, (EL.chest - 2.6) * S), X, o * 9.2 * S),
      wrist = at(x[q], max(0.9, x[q + 1]), x[q + 2]),
      [el, wr] = bend(sh, wrist, EL.arm * S, EL.fore * S, [o * 0.9, 0.35, -0.5]);
    setBone(g, EB.ARM + s, sh, el, F);
    setBone(g, EB.FORE + s, el, wr, vAdd(F, [0, 1, 0], 0.6));
    // the hand: flat along the floor (0) to upright with the palm to the front (1)
    const d = norm([wr[0] - el[0], 0, wr[2] - el[2] + 1e-3]),
      up = x[q + 3] * 1.45,
      dir = [d[0] * cos(up), sin(up), d[2] * cos(up)],
      n = [-d[0] * sin(up), cos(up), -d[2] * sin(up)], // its back
      w = cross(n, dir),
      palm = vAdd(wr, dir, 5.4 * S),
      shut = x[q + 4];
    setBone(g, EB.PALM + s, wr, palm, n);
    for (let k = 0; k < 5; k++) {
      const thumb = k === 0,
        // the thumb is on the inner side
        base = thumb ? vAdd(vAdd(wr, dir, 1.6 * S), w, o * 2.2 * S) : vAdd(vAdd(palm, dir, -0.5 * S), w, -o * (k - 2.5) * 1.45 * S),
        spread = thumb ? o * 0.75 : -o * (k - 2.5) * 0.11,
        cu = shut * (thumb ? 0.5 : 1),
        fd = norm(vAdd(vAdd(vAdd([0, 0, 0], dir, cos(cu)), n, -sin(cu)), w, spread)),
        e = vAdd(base, fd, g.bones[EB.FING + s * 5 + k].len);
      if (e[1] < y0 + 0.4) e[1] = y0 + 0.4;
      setBone(g, EB.FING + s * 5 + k, base, e, n);
    }
  }
}
