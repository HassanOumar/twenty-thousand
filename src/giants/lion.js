// ───────── the Lion: the lion of the new year's dance, fourteen metres long, with a head like a house and a mane of soldiers
// It dances round the hero in hops and strikes in strings: it crouches, wiggles and pounces (its shadow runs after the hero), it stands up and
// brings both paws down, it shakes soldiers out of its mane like hail, and later it roars so that everybody near it is thrown over. Then it
// lies on its belly and pants: a ring round its front paws, and it stumbles, its mouth falls open, and in there burns the lamp (giants/fight.js).
// Every phase costs it a third of its mane.
// what is painted on it (giants/giant-ink.js): gold fur, a mane that burns from red to gold, and a great white mask
const LIONSKIN = {
  // gold and not red: a red body would be lost in the red streets of the town. Curls on the back, a red hem, a pale fringe
  body(q) {
    if (q.c < -0.45) return HUES.ivory;
    if (q.c < -0.12) return HUES.red;
    const [e, f] = scaly((q.a / TAU) * 7, q.t * 2, 0.7);
    return dyed(dyed(HUES.pale, HUES.gold, f * 1.7), [0.5, 0.2, 0.05], max(e * 0.7, soft(0.62, 1, f) * 0.6));
  },
  head(q) {
    const x = abs(q.x),
      y = q.y;
    if (q.c < 0.05) return HUES.red;
    if (hypot(q.x, y - 5.75) < 0.72) return [0.8, 0.9, 0.95, 0.95]; // the mirror on its forehead
    if (hypot(x - 1.75, y - 3.9) < 1.35) return HUES.soot; // dark sockets, so that the eyes burn
    if (hypot(x - 1.85, y - 4.1) < 1.95 && y > 3.9) return HUES.pale; // brows like clouds
    if (y > 4.7) return HUES.red;
    if (y < 0.6) return HUES.ivory; // teeth,
    if (y < 1.35) return HUES.red; // the lip
    if (x < 1.15 && y > 1.7 && y < 3) return hypot(x - 0.6, y - 1.95) < 0.36 ? HUES.soot : HUES.pale; // and a broad golden nose
    return hypot(x - 2.75, y - 2) < 0.75 ? [0.62, 0.16, 0.08, 0.6] : HUES.mask;
  },
  // a red mouth, white teeth, a beard of gold
  jaw: (q) => (q.t > 0.84 ? HUES.gold : q.c > 0 && abs(q.s) < 0.75 && q.t < 0.68 ? (q.t < 0.25 ? HUES.soot : HUES.red) : HUES.ivory),
  horn: (q) => dyed(HUES.gold, HUES.ivory, soft(0.5, 0.95, q.t)),
  ear: (q) => (q.t > 0.72 || abs(q.s) > 0.8 || q.c < 0 ? HUES.ivory : HUES.red),
  mane: (q) => dyed(dyed([0.42, 0.05, 0.03], HUES.gold, soft(0.12, 0.5, q.t)), HUES.pale, soft(0.6, 0.95, q.t)),
  thigh: (q) => dyed(HUES.pale, HUES.gold, soft(1, -0.6, q.c)),
  shin: (q) => (q.t > 0.3 && q.t < 0.62 ? HUES.red : HUES.gold),
  paw: (q) => (q.t > 0.72 ? dyed(HUES.ivory, HUES.soot, lick(sin(q.a * 2), 0.25, 0.15)) : HUES.ivory),
  tail: () => HUES.gold,
  tuft: (q) => dyed([0.42, 0.05, 0.03], HUES.ivory, soft(0.05, 0.25, q.t)),
};
const LB = { BODY: 0, HEAD: 4, JAW: 5, HORN: 6, EAR: 7, MANE: 9, UP: 18, LOW: 22, PAW: 26, TAIL: 30 };
const LMANE = 9,
  LL = { up: 3.4, low: 3.2 };
giantKinds.lion = {
  name: 'The Lion',
  count: 3200,
  hold: 3,
  fight: {
    glows: 'head',
    strings: [
      {
        phase: 1,
        blows: [
          ['pounce', 1.6],
          ['pounce', 1.15],
        ],
      },
      {
        phase: 1,
        blows: [
          ['paw', 1.2],
          ['paw', 0.8],
          ['pounce', 1.55],
        ],
      },
      {
        phase: 1,
        blows: [
          ['hail', 1.7],
          ['pounce', 1.25],
        ],
      },
      {
        phase: 2,
        blows: [
          ['pounce', 1.25],
          ['roar', 1.5],
        ],
      },
      {
        phase: 2,
        blows: [
          ['paw', 0.9],
          ['paw', 0.65],
          ['roar', 1.6],
        ],
      },
      {
        phase: 2,
        blows: [
          ['hail', 1.5],
          ['paw', 0.9],
          ['pounce', 1.4],
        ],
      },
      {
        phase: 3,
        blows: [
          ['pounce', 1.1],
          ['pounce', 0.9],
          ['pounce', 1.5],
        ],
      },
      {
        phase: 3,
        blows: [
          ['roar', 1.2],
          ['pounce', 0.95],
          ['paw', 0.7],
        ],
      },
    ],
    scars: [[LB.TAIL, LB.TAIL + 1], [LB.EAR], [LB.EAR + 1], [LB.HORN]],
    chest: { bone: LB.HEAD, up: 1.5, r: 1.7 },
    heart: (g) => onBone(g, LB.HEAD, 0, 1.5 * g.S, 2.1 * g.S),
    core(g) {
      const [x, , z] = this.heart(g);
      return [x + sin(g.a) * 2.6 * g.S, z + cos(g.a) * 2.6 * g.S, 3.8];
    },
    worn(g) {
      const s = sin(g.a),
        c = cos(g.a);
      for (let k = g.loss; k < LMANE; k += 3) {
        g.bones[LB.MANE + k].cut = true;
        freeBone(g, LB.MANE + k, 0.4, () => [rr(-10, 10) - s * 4, rr(5, 13), rr(-10, 10) - c * 4]);
      }
      g.loss++;
    },
    blows: {
      pounce: {
        after: 0.4,
        aim(g, b) {
          Object.assign(b, { r: 5.2 * g.S, track: 6 + g.phase });
        },
        land(g, b) {
          thump(g, b.x, b.z, b.r);
          g.p.v[0] -= 16;
        },
      },
      paw: {
        after: 0.3,
        aim(g, b) {
          Object.assign(b, { r: 4 * g.S, track: 5 + g.phase, goal: () => reachOf(g, 10) });
          [b.x, b.z] = b.goal();
        },
        land: (g, b) => thump(g, b.x, b.z, b.r, 0.7),
      },
      // out of the mane: one place follows the hero, three more round it
      hail: {
        dmg: 20,
        metres: 2.5,
        after: 0.5,
        aim(g, b) {
          Object.assign(b, { r: 3.4 * g.S, track: 9, lock: 0.85 });
        },
        land: (g, b) => (pound(b.x, b.z, b.r, 0, 0.35), snd.boom(4, b.x)),
      },
      // everybody round it
      roar: {
        metres: 11,
        after: 0.6,
        aim(g, b) {
          Object.assign(b, { x: g.x, z: g.z, r: 11 * g.S });
        },
        land(g, b) {
          thump(g, b.x, b.z, b.r * 0.6, 1.3);
          topple(b.x, b.z, b.r, 1.2);
          for (const k of [0.6, 1, 1.4]) ring3(b.x, b.z, b.r * k, 0.35 + 0.2 * k, [1, 0.5, 0.2], 1.2);
          snd.gong(0.6);
        },
      },
    },
  },
  direct: true,
  rush: 1.2,
  far: 80,
  bones(S) {
    const b = [],
      sk = (l) => l.map((k) => [k[0], k[1] * S, k[2] * S, (k[3] || 0) * S]);
    // the cloth over the two dancers: dark red, a line of gold along the back and stripes across it, a pale fringe at the hem
    for (let k = 0; k < 4; k++)
      b[k] = {
        len: 3.4 * S,
        up: -1,
        part: 1,
        tilt: 0.35,
        head: -1,
        tone: 0.4,
        paint: LIONSKIN.body,
        skin: sk([
          [0, 1.75 + 0.15 * (k > 0), 1.4],
          [0.5, 2.0 + 0.1 * (k > 1), 1.6],
          [1, 1.85 + 0.1 * (k > 1), 1.45],
        ]),
      };
    // a head like a house: a third of the whole animal
    b[LB.HEAD] = {
      len: 7 * S,
      up: -1,
      part: 4,
      dense: 1.4,
      tilt: 0.3,
      tone: (t, s, c) => (c < 0.05 ? 0.6 : -1),
      paint: LIONSKIN.head,
      eyes: [
        [-1.7 * S, 3.9 * S, 3.0 * S],
        [1.7 * S, 3.9 * S, 3.0 * S],
      ],
      skin: sk([
        [0, 2.4, 1.8, 0.7],
        [0.1, 3.4, 2.9, 0.9],
        [0.3, 3.9, 3.4, 0.7],
        [0.46, 3.6, 3.0, 0.2],
        [0.72, 3.5, 2.7],
        [0.9, 2.4, 1.8],
        [1, 0.3, 0.3],
      ]),
    };
    b[LB.JAW] = {
      len: 4.2 * S,
      up: -1,
      part: 5,
      tilt: 0.3,
      tone: 0.4,
      paint: LIONSKIN.jaw,
      skin: sk([
        [0, 2.5, 0.5],
        [0.5, 2.7, 0.6],
        [0.8, 1.9, 0.5],
        [1, 0.2, 0.2],
      ]),
    };
    b[LB.HORN] = {
      len: 3 * S,
      up: -1,
      part: 5,
      tilt: 0.3,
      tone: 0,
      paint: LIONSKIN.horn,
      dense: 1.4,
      skin: sk([
        [0, 0.8, 0.8],
        [0.6, 0.5, 0.5],
        [1, 0.1, 0.1],
      ]),
    };
    for (const s of [0, 1])
      b[LB.EAR + s] = {
        len: 3.6 * S,
        up: -1,
        part: 5,
        tilt: 0.3,
        tone: 0.3,
        paint: LIONSKIN.ear,
        dense: 1.3,
        skin: sk([
          [0, 0.55, 0.35],
          [0.45, 1.4, 0.45],
          [0.8, 0.8, 0.35],
          [1, 0.1, 0.1],
        ]),
      };
    // the mane: rays that stand off, with air between their tips
    for (let k = 0; k < LMANE; k++)
      b[LB.MANE + k] = {
        len: 4.8 * S,
        up: -1,
        part: 2 + (k % 2),
        tilt: 0.3,
        tone: 0.2,
        paint: LIONSKIN.mane,
        skin: sk([
          [0, 1.15, 0.9],
          [0.35, 1.0, 0.8],
          [0.8, 0.4, 0.35],
          [1, 0.1, 0.1],
        ]),
      };
    for (let k = 0; k < 4; k++) {
      const part = k % 2 ? 0 : 3;
      b[LB.UP + k] = {
        len: LL.up * S,
        up: -1,
        part,
        head: -1,
        tone: 0.4,
        paint: LIONSKIN.thigh,
        skin: sk([
          [0, 1.2, 1.2],
          [0.6, 1.0, 1.0],
          [1, 0.8, 0.8],
        ]),
      };
      b[LB.LOW + k] = {
        len: LL.low * S,
        up: -1,
        part,
        head: -1,
        tone: 0.3,
        paint: LIONSKIN.shin,
        skin: sk([
          [0, 0.95, 0.95],
          [0.5, 1.15, 1.15],
          [1, 0.8, 0.8],
        ]),
      };
      b[LB.PAW + k] = {
        len: 2.3 * S,
        up: -1,
        part,
        tilt: 0.8,
        tone: 0,
        paint: LIONSKIN.paw,
        skin: sk([
          [0, 0.7, 0.5],
          [0.6, 1.25, 0.75],
          [1, 0.5, 0.3],
        ]),
      };
    }
    // a thin tail that stands up, with a tuft
    for (const k of [0, 1])
      b[LB.TAIL + k] = {
        len: (k ? 3.8 : 4.6) * S,
        up: -1,
        part: k ? 3 : 0,
        tilt: k ? 0.7 : 0.3,
        tone: 0.3,
        paint: k ? LIONSKIN.tuft : LIONSKIN.tail,
        skin: sk(
          k
            ? [
                [0, 0.4, 0.4],
                [0.4, 1.6, 1.6],
                [0.75, 1.0, 1.0],
                [1, 0.1, 0.1],
              ]
            : [
                [0, 0.5, 0.5],
                [1, 0.35, 0.35],
              ],
        ),
      };
    return b;
  },
  start(g) {
    g.tall = 12;
    g.top = 16.5 * g.S; // also when it stands on its hind legs
    g.r = 8 * g.S;
    // height in front, height behind, roll, head down, head to the side, head tilted, jaw, mane, how far the back end swings out
    g.p = new Pose([3, 3, 0, 0.6, 0, 0, 0, 0.55, 0]);
    Object.assign(g, { v: 0, side: 0, y: 0, cd: 2, n: 0, dir: 1, hop: 0, loss: 0, out: 0, paws: 0 });
    g.feet = [0, 1, 2, 3].map((k) => {
      const [x, z] = lionHome(g, k);
      return { x, z, up: 0, t: -1 };
    });
  },
  step(g, dt) {
    const S = g.S,
      p = g.p.to,
      go = (m) => ((g.mode = m), (g.mt = 0), (g.did = 0)),
      dx = hero.x - g.x,
      dz = hero.z - g.z,
      d = hypot(dx, dz) + 0.01,
      to = atan2(dx, dz),
      lim = HALF - 9;
    // From the front one would see a head and nothing else: then the body swings out to the side where there is room (the camera never turns)
    const room = abs(g.x) > HALF - 24 ? -Math.sign(g.x) : (g.roomTo ||= dx > 0 ? -1 : 1);
    g.out += (room * Math.sign(cos(g.a)) * 2.4 * cos(g.a) ** 2 - g.out) * min(1, dt * 1.5);
    g.paws = 0; // how far the front paws are lifted: it stands on its hind legs
    let v = 0, // forward
      w = 0, // to its right
      k = 40,
      c = 8;
    const still = () => {
      p[0] = 6;
      p[1] = 5.2;
      p[2] = 0;
      p[3] = 0;
      p[4] = clamp(turnTo(0, to - g.a, 9), -0.9, 0.9);
      p[5] = 0;
      p[6] = 0.1;
      p[7] = 1;
      p[8] = g.out;
    };
    if (g.mode === 'rise') {
      p[0] = p[1] = 3 + 0.2 * sin(g.t * 4);
      if (g.seated > g.max * 0.8 || g.t > 7.5) {
        go('rear');
        snd.gong(0.6);
      }
    } else if (g.mode === 'rear') {
      // up on its legs, a long look, then the mane opens and it roars
      still();
      g.a = turnTo(g.a, to, dt);
      p[5] = g.mt < 1 ? 0.45 : g.mt < 1.6 ? -0.45 : 0;
      if (g.mt > 1.6) {
        p[0] = 10.5;
        p[1] = 4.2;
        g.paws = 1;
        p[3] = -0.1;
        p[6] = 1;
        p[7] = 1.35 + 0.12 * sin(g.mt * 40);
      }
      if (g.mt > 2.9) go('dance');
    } else if (g.mode === 'dance') {
      // three hops to one side, three to the other, the head nods against them
      still();
      g.cd -= dt;
      g.hop += dt / 0.62;
      const q = g.hop % 1,
        hop = q < 0.62 ? sin((q / 0.62) * PI) : 0;
      if (g.hop > 3) {
        g.hop = 0;
        g.dir = -g.dir;
      }
      g.a = turnTo(g.a, to, dt * 2.4);
      w = q < 0.62 ? 13 * S * g.dir : 0;
      v = d > 19 ? 8 * S : d < 12 ? -6 * S : 0;
      g.y = hop * 1.7 * S;
      p[0] = 6 + hop * 0.6;
      p[1] = 5.2 + (1 - hop) * 0.5;
      p[2] = -g.dir * 0.16 * hop;
      p[5] = g.dir * (floor(g.hop) % 2 ? 0.45 : -0.45);
      p[6] = q > 0.55 ? 0.95 : 0.05; // the mouth snaps on every beat
      p[8] = g.out + g.dir * 0.4;
      if (q < 0.62) g.up4 = 1;
      if (g.cd <= 0 && q > 0.75 && hero.alive && winT < 0) {
        if (d > 30) blowNext(Object.assign(g, { beat: 0, string: { blows: [['pounce', 1.6]] } }));
        else beginString(g);
      }
    } else if (g.mode === 'pounce') {
      // the back end up and wiggling, like a cat; then it flies, and the paws land where its shadow is
      still();
      const b = g.blow,
        T0 = b.T - min(0.62, b.T * 0.55),
        q = clamp((g.mt - T0) / (b.T - T0), 0, 1);
      if (!q) {
        g.a = turnTo(g.a, atan2(b.x - g.x, b.z - g.z), dt * 7);
        p[0] = 3.2;
        p[1] = 6.6;
        p[8] = g.out + 0.9 * sin(g.mt * 17);
        p[3] = 0.1;
        p[7] = 0.75;
        Object.assign(g, { sx: g.x, sz: g.z });
      } else if (!b.landed) {
        // the middle of the body lands a little behind the place where the paws land
        const l = max(0.1, hypot(b.x - g.sx, b.z - g.sz)),
          e = (l - 2.5 * S) / l;
        if (!g.did) ((g.did = 1), snd.whistle(g.x));
        g.a = turnTo(g.a, atan2(b.x - g.sx, b.z - g.sz), dt * 9);
        g.x = lerp(g.sx, g.sx + (b.x - g.sx) * e, q);
        g.z = lerp(g.sz, g.sz + (b.z - g.sz) * e, q);
        g.y = 4 * q * (1 - q) * 8 * S;
        g.up4 = 2;
        p[0] = q < 0.45 ? 8 : 4.4;
        p[1] = q < 0.45 ? 4 : 6.6;
        p[3] = q < 0.45 ? -0.3 : 0.3;
        p[6] = 1;
        p[7] = 1.3;
        k = 120;
        c = 14;
      } else p[0] = 4;
    } else if (g.mode === 'paw') {
      // up on the hind legs, a moment of stillness, then both paws come down
      still();
      const b = g.blow,
        down = g.mt > b.T - 0.15;
      if (!b.landed) g.a = turnTo(g.a, atan2(b.x - g.x, b.z - g.z), dt * 4);
      if (!down && hypot(b.x - g.x, b.z - g.z) > 6.5 * S) v = 13 * S;
      g.paws = down ? 0 : 1;
      p[0] = down ? 3 : 10.6;
      p[1] = down ? 6 : 4.2;
      p[3] = down ? 0.55 : -0.25;
      p[6] = 1;
      p[7] = 1.25;
      k = down ? 260 : 60;
      c = down ? 24 : 12;
    } else if (g.mode === 'hail') {
      // stands up in front and shakes the head
      still();
      const b = g.blow;
      g.a = turnTo(g.a, to, dt * 2);
      p[0] = 9.6;
      p[1] = 4.4;
      g.paws = 1;
      p[6] = 0.7;
      if (g.mt > 0.3) {
        p[5] = 0.75 * sin(g.mt * 22);
        p[4] = 0.4 * sin(g.mt * 22 + 1);
        p[7] = 1.4;
        k = 260;
        c = 16;
      }
      if (!g.did && b.wait < 0.95) {
        g.did = 1;
        const a = R() * TAU,
          at = (u) => [clamp(b.x + cos(u) * 7.5, 2 - HALF, HALF - 2), clamp(b.z + sin(u) * 7.5, 2 - HALF, HALF - 2)];
        hurl(
          g,
          [0, 1, 2, 3, 4, 5, 6, 7, 8].map((e) => LB.MANE + e),
          [at(a), at(a + 2.1), at(a + 4.2)],
          16,
          1.1,
          2.7 * S,
          13,
        );
        snd.whistle(g.x);
      }
    } else if (g.mode === 'roar') {
      // it breathes in, low down and small; then the mane stands out like a sun
      still();
      const b = g.blow,
        out = g.mt > b.T - 0.12;
      p[0] = out ? 10.6 : 3.6;
      p[1] = 4.6;
      g.paws = out ? 1 : 0;
      p[3] = out ? -0.4 : 0.45;
      p[6] = out ? 1 : 0;
      p[7] = out ? 1.7 + 0.12 * sin(g.mt * 40) : 0.3;
      k = out ? 200 : 30;
      c = out ? 20 : 9;
    } else if (g.mode === 'rest') {
      // flat on its belly, the tongue out
      still();
      const b = sin(g.mt * 6);
      p[0] = 2.9 + b * 0.18;
      p[1] = 3 + b * 0.18;
      p[3] = 0.12;
      p[6] = 0.75 + 0.2 * b;
      p[7] = 0.85;
      // as long as one needs to run round his circle: about 8 m a second
      if (g.mt > 3.4 + 1.2 * g.S + (firstNight() ? 0.4 : 0) + 0.5 * g.weak) {
        go('dance');
        g.cd = wrath(g, 0.6, 1.3);
        g.hop = 0;
      }
    } else if (g.mode === 'kneel') {
      // it stumbles over its own front paws: nose on the ground, the back end high up. Then the chin lies there and the mouth falls wide open
      still();
      const down = g.mt < 0.9;
      p[0] = down ? 2 : 2.4;
      p[1] = down ? 7.6 : 5.4;
      p[3] = (down ? 0.7 : -0.05) - 0.25 * g.beaten;
      p[4] *= 0.4;
      p[5] = 0.12 * sin(g.mt * 5) + 0.3 * g.beaten;
      p[6] = 1.25;
      p[7] = 1;
      k = 70;
      if (g.mt > 0.25 && !g.did) {
        g.did = 1;
        const [x, z] = lionAt(g, 0, 6.5);
        pound(x, z, 4 * S, 0, 0.3);
        for (const e of [0, 1]) blowBone(g, LB.PAW + e, 0.6, 10);
        snd.boom(6, x);
      }
      if (g.mt > 0.8 && g.did === 1) {
        g.did = 2;
        openHeart(g);
      }
    } else if (g.mode === 'stagger') {
      still();
      p[0] = 8;
      p[2] = 0.35 * sin(g.mt * 8);
      p[5] = 0.6 * sin(g.mt * 9);
      v = -7 * S;
      if (!g.did) {
        g.did = 1;
        for (const b of [LB.HEAD, LB.HORN]) blowBone(g, b, 0.5, 12);
        snd.boom(4, g.x);
      }
      if (g.mt > 1.2) {
        go('dance');
        g.cd = 0.4;
      }
    } else if (g.mode === 'up') {
      still();
      p[5] = 0.6 * sin(g.mt * 12);
      if (g.mt > 0.35 && !g.did) {
        g.did = 1;
        throwOff(g, 9 * S, 5);
      }
      if (g.mt > 1) {
        go('dance');
        g.cd = 0.3;
      }
    } else if (g.mode === 'rage') {
      // it snaps the mouth shut and turns its head away; then it stands up on its hind legs and the rest of the mane flies open
      still();
      const out = g.mt > 0.9;
      p[0] = out ? 11 : 3;
      p[1] = 4.4;
      g.paws = out ? 1 : 0;
      p[3] = out ? -0.4 : 0.7;
      p[5] = out ? 0.2 * sin(g.mt * 30) : 0;
      p[6] = out ? 1.1 : 0;
      p[7] = out ? 1.7 : 0.3;
      k = out ? 110 : 40;
      if (g.mt > 1 && !g.did) {
        g.did = 1;
        throwOff(g, 15 * S, 8);
        snd.gong(0.5);
        snd.boom(9, g.x);
      }
      if (g.mt > 2.3) {
        go('dance');
        g.cd = 0.2;
      }
    } else if (g.mode === 'fall') {
      // up on its hind legs once more, then the cloth comes down
      still();
      p[0] = g.mt < 1.1 ? 11 : 1.4;
      p[1] = g.mt < 1.1 ? 4 : 1.4;
      p[3] = -0.5;
      p[5] = 0.5 * sin(g.mt * 13);
      p[6] = 1;
      p[7] = 1.5;
      k = g.mt < 1.1 ? 30 : 160;
      if (g.mt > 1.5 && !g.gone) {
        const [x, z] = lionAt(g, 0, 3);
        pound(x, z, 7 * S, 0, 0.3);
        burstBody(g, (i) => [(px[i] - g.x) * rr(0.6, 1.5) + rr(-3, 3), rr(3, 10), (pz[i] - g.z) * rr(0.6, 1.5) + rr(-3, 3)]);
      }
    }
    const flies = g.mode === 'pounce' && g.up4 === 2;
    if (!flies) {
      if (g.mode !== 'dance') g.y *= exp(-12 * dt);
      const q = 1 - exp(-9 * dt);
      g.v += (v - g.v) * q;
      g.side += (w - g.side) * q;
      const s = sin(g.a),
        o = cos(g.a);
      g.x = clamp(g.x + (s * g.v + o * g.side) * dt, -lim, lim);
      g.z = clamp(g.z + (o * g.v - s * g.side) * dt, -lim, lim);
    }
    lionFeet(g, dt);
    g.p.step(dt, k, c);
    const [fx, fz] = lionAt(g, 0, 6.3);
    g.marks = g.mode === 'rest' ? [[fx, fz, 4.2 * S]] : [];
    if (SAFE[g.mode] || g.fall || flies || g.mode === 'kneel') return;
    touchHero(fx, fz, 2.6 * S);
    touchHero(g.x, g.z, 2.6 * S);
  },
  pose: lionPose,
  caught: (g, d) => caughtResting(g, d),
  ringed: (g, what) => ringedResting(g, what),
  fall(g) {
    g.fall = {};
    g.did = 0;
  },
  stepFall() {},
};
// r metres to its right, f metres to the front
const lionAt = (g, r, f) => [g.x + (cos(g.a) * r + sin(g.a) * f) * g.S, g.z + (cos(g.a) * f - sin(g.a) * r) * g.S];
const lionHome = (g, k) => lionAt(g, (k & 1 ? 2.1 : -2.1) + (k < 2 ? 0 : (g.p?.x[8] || 0) * 1.15), k < 2 ? 4.6 + (g.mode === 'rest' ? 2 : 0) : -4.8);
// Feet stand until the body has moved too far away, then they step after it, two by two across.
function lionFeet(g, dt) {
  const S = g.S,
    air = g.up4;
  g.up4 = 0;
  for (let k = 0; k < 4; k++) {
    const f = g.feet[k],
      [x, z] = lionHome(g, k);
    if (air) {
      // in the air they hang below the body; in a leap the front ones reach forward, the hind ones back
      const [ax, az] = air === 2 ? lionAt(g, k & 1 ? 1.8 : -1.8, k < 2 ? 7.5 : -7.5) : [x, z],
        q = 1 - exp(-16 * dt);
      f.x += (ax - f.x) * q;
      f.z += (az - f.z) * q;
      f.up += ((air === 2 ? max(0, g.y - 0.5) : g.y * 0.9) - f.up) * q;
      f.t = -1;
      continue;
    }
    if (g.paws && k < 2) {
      // paws in the air, treading
      const [ax, az] = lionAt(g, k ? 2.4 : -2.4, 6.6),
        q = 1 - exp(-9 * dt);
      f.x += (ax - f.x) * q;
      f.z += (az - f.z) * q;
      f.up += ((5.2 + 1.3 * sin(g.mt * 9 + k * PI)) * S - f.up) * q;
      f.t = -1;
      continue;
    }
    if (f.t < 0) {
      f.up *= exp(-25 * dt);
      const far = hypot(x - f.x, z - f.z),
        other = g.feet[k < 2 ? 3 - k - (k ? 0 : 0) : 3 - k];
      if (far > 1.5 * S && (other.t >= 0 || g.feet.every((q) => q.t < 0) || far > 4 * S)) Object.assign(f, { t: 0, sx: f.x, sz: f.z });
    } else {
      f.t += dt / 0.24;
      const e = ease(f.t);
      f.x = lerp(f.sx, x, e);
      f.z = lerp(f.sz, z, e);
      f.up = sin(min(1, f.t) * PI) * 1.4 * S;
      if (f.t >= 1) {
        f.t = -1;
        f.up = 0;
        if (tick % 2) puff(f.x, 0.3, f.z, 0, 1, 0, 1.2, 0.6, 0.5, 0.42, 0.34, 0.3);
      }
    }
  }
}
function lionPose(g) {
  const S = g.S * g.sink,
    x = g.p.x,
    F = [sin(g.a), 0, cos(g.a)],
    Q = [cos(g.a), 0, -sin(g.a)],
    // along the body: 0 the shoulders, back to -10; the back end swings out
    at = (r, u, f) => {
      const b = f < 0 ? x[8] * f * f * 0.05 : 0;
      return [g.x + (Q[0] * (r + b) + F[0] * f) * S, max(0.5, u * S) + g.y, g.z + (Q[2] * (r + b) + F[2] * f) * S];
    },
    H = (f) => lerp(x[1], x[0], clamp((f + 5.5) / 10, 0, 1)) + 1.1,
    spine = [-6.2, -2.8, 0.2, 3.2, 5.8].map((f, k) => at(0, H(f) + (k === 2 ? 0.35 : 0) + 0.25 * sin(g.t * 5 - k), f)),
    up = [Q[0] * sin(x[2]), cos(x[2]), Q[2] * sin(x[2])];
  for (let k = 0; k < 4; k++) setBone(g, LB.BODY + k, spine[k], spine[k + 1], up);
  // the head: looks to the front and a little up, so that one sees the face from above
  const cy = cos(x[4]),
    sy = sin(x[4]),
    fw = [F[0] * cy + Q[0] * sy, 0, F[2] * cy + Q[2] * sy],
    rt = [fw[2], 0, -fw[0]],
    n = 0.72 - x[3],
    hf = norm([fw[0] * cos(n), sin(n), fw[2] * cos(n)]),
    u0 = cross(hf, rt),
    ct = cos(x[5]),
    st1 = sin(x[5]),
    hu = [u0[0] * ct + rt[0] * st1, u0[1] * ct + rt[1] * st1, u0[2] * ct + rt[2] * st1],
    hr = cross(hu, hf),
    mid = vAdd(vAdd(spine[4], F, 2.4 * S), [0, 1, 0], 1.9 * S);
  mid[1] = max(mid[1], 3.4 * S);
  const chin = vAdd(mid, hu, -3.1 * S),
    P = (r, u, f) => vAdd(vAdd(vAdd(mid, hr, r * S), hu, u * S), hf, f * S);
  setBone(g, LB.HEAD, chin, vAdd(chin, hu, 7 * S), hf);
  // the mouth opens wide
  const j = 0.3 + x[6] * 0.95 + 0.08 * sin(g.t * 5),
    hinge = P(0, -2.7, 0.3);
  setBone(g, LB.JAW, hinge, vAdd(hinge, norm(vAdd(vAdd([0, 0, 0], hf, cos(j)), hu, -sin(j))), 4.2 * S), hu);
  setBone(g, LB.HORN, P(0, 2.9, 1.2), P(0, 5.5, 2.5), hf);
  for (const s of [0, 1]) setBone(g, LB.EAR + s, P(s ? 2.5 : -2.5, 2.5, 0.6), P(s ? 5.2 : -5.2, 4.7 + 0.5 * sin(g.t * 7 + s), 1.2), hf);
  for (let k = 0; k < LMANE; k++) {
    // round the face from below left to below right
    const a = (k / (LMANE - 1) - 0.5) * 4.5 + 0.06 * sin(g.t * 6 + k * 2),
      o = 4.4 * x[7],
      s = sin(a),
      c = cos(a),
      e = P(s * 2.9, 0.3 + c * 2.7, -1.2),
      t = P(s * (2.9 + o), 0.3 + c * (2.7 + o), -2.2);
    if (t[1] < 0.4) t[1] = 0.4;
    setBone(g, LB.MANE + k, e, t, hf);
  }
  for (let k = 0; k < 4; k++) {
    const f = g.feet[k],
      s = k & 1 ? 1 : -1,
      hip = at(s * 1.7, H(k < 2 ? 4.4 : -5) - 0.9, k < 2 ? 4.4 : -5),
      fy = floorAt(f.x, f.z),
      foot = [f.x, fy + f.up + 0.7 * S, f.z],
      // elbows point back, knees to the front, both a little out
      o = k < 2 ? -0.6 : 0.8,
      [kn, an] = bend(hip, foot, LL.up * S, LL.low * S, [F[0] * o + Q[0] * s * 0.7, 0.2, F[2] * o + Q[2] * s * 0.7]);
    setBone(g, LB.UP + k, hip, kn, F);
    setBone(g, LB.LOW + k, kn, an, F);
    setBone(g, LB.PAW + k, vAdd(an, F, -0.5 * S), vAdd([an[0], max(fy + 0.35, an[1] - 0.3 * S), an[2]], F, 1.8 * S), [0, 1, 0]);
  }
  const wag = sin(g.t * 5) * 0.5,
    tb = vAdd(spine[0], F, 0.3 * S),
    t1 = [tb[0] + (-F[0] * 0.55 + Q[0] * wag * 0.6) * 4 * S, tb[1] + 3.6 * S, tb[2] + (-F[2] * 0.55 + Q[2] * wag * 0.6) * 4 * S];
  setBone(g, LB.TAIL, tb, t1, F);
  setBone(g, LB.TAIL + 1, t1, [t1[0] + (Q[0] * wag * 1.2 + F[0] * 0.3) * 3 * S, t1[1] + 3.2 * S, t1[2] + (Q[2] * wag * 1.2 + F[2] * 0.3) * 3 * S], F);
}
