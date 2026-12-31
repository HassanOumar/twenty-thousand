// ───────── the Walker: a warrior of three thousand
// A night watchman on his round: a black pointed hat with a rim of gold and a plume, a cape of straw that stands off his shoulders, a skirt of straw,
// blue sleeves and trousers, two flags with the moon on his back and a lantern at his belt. Whoever sees him small, from behind or from the side, must know him.
// He walks with heavy steps (every step is announced where it lands), stamps a wave into the ground, sweeps an arm along a lane and throws
// a handful of soldiers. A ring round a foot breaks that leg: he goes down on one knee, close enough for every weapon, and gets up thinner.
// The third ring brings him down.
const WB = { FOOT: 0, SHIN: 2, THIGH: 4, TRUNK: 6, SKIRT: 7, HEAD: 8, KNOT: 9, ARM: 10, FORE: 12, FIST: 14, LOAD: 16, PLATE: 17, FLAG: 19, LAMP: 21 };
const WL = { shin: 5.3, thigh: 5.1, trunk: 6.6, arm: 4.8, fore: 4.7 };
// what is painted on him (giants/giant-ink.js). A soldier is a broad brush: nothing smaller than he is can be read.
// Straw: rows that hang over each other, dark where one slips under the next
const strawy = (u, v) => {
  const [e, f] = scaly(u, v, 0.3);
  return dyed(dyed(HUES.pale, HUES.straw, f * 1.6), HUES.thatch, max(e * 0.6, soft(0.55, 1, f)));
};
const walkerFace = (q) => {
  const x = abs(q.x),
    y = q.y;
  if (y > 2.7) return HUES.gold; // under the brim
  if (q.c < 0.05) return HUES.ink;
  let v = lick(hypot((x - 0.75) * 0.8, y - 1.75), 0.5, 0.08) ? HUES.soot : HUES.mask; // the eyes burn in dark sockets
  if (y < 1.05 - 0.3 * x) v = HUES.ink; // moustache and beard are one broad stroke
  return v;
};
const WALKERSKIN = {
  foot: (q) => dyed(HUES.pale, HUES.thatch, lick(sin(q.y * 2.6), 0.2, 0.2)), // sandals of straw
  shin: (q) => (q.t > 0.8 ? HUES.lack : dyed(HUES.paper, [0.55, 0.48, 0.42], lick(sin(q.y * 1.9 + q.a), 0.16, 0.12))), // gaiters, wound round
  thigh: (q) => dyed([0.14, 0.22, 0.47], HUES.indigo, lick(sin(q.a * 2 + q.y * 0.6), 0.3, 0.3)),
  trunk(q) {
    if (q.y < 2.3 && q.y > 1.3) return q.c > 0 && abs(q.x) < 0.85 ? HUES.pale : HUES.ink; // the belt and its buckle
    // on his chest a black shield with a golden moon. Behind it is his heart
    const d = q.c > 0 ? hypot(q.x, (q.y - 4.6) * 1.05) : 9;
    return d < 1.35 ? HUES.pale : d < 2.05 ? HUES.ink : strawy(q.a * 1.6, q.y * 0.62);
  },
  skirt: (q) => (q.t > 0.88 ? HUES.thatch : strawy(q.a * 1.75, 3.2 - q.y * 0.7)),
  plate: (q) => (q.t > 0.9 ? HUES.thatch : strawy(q.z * 0.62 + 20, 4 - q.y * 0.62)),
  // a black pointed hat with a broad rim of gold
  head: (q) => (q.y < 2.2 || q.t < 0.49 ? walkerFace(q) : q.t < 0.57 ? HUES.pale : HUES.lack),
  plume: (q) => dyed(HUES.red, HUES.ivory, soft(0.12, 0.3, q.t)),
  // a pole, and dark cloth with the full moon on it. Pale cloth would draw the eye away from his face and feet, and it is the sign of a block that fills its flag
  flag: (q) => (q.t < 0.47 ? HUES.bronze : lick(hypot(q.y - 7.7, q.c * 2.1), 1.15, 0.1) > 0.5 ? HUES.ivory : HUES.red),
  arm: (q) => (q.t < 0.38 ? strawy(q.a * 1.1, 3 - q.y * 0.7) : [0.17, 0.28, 0.56]),
  fore: (q) => (q.t < 0.42 ? [0.17, 0.28, 0.56] : q.t > 0.86 ? HUES.gold : HUES.lack),
  fist: (q) => dyed([0.9, 0.74, 0.58, 0.72], [0.55, 0.36, 0.27, 0.4], lick(sin(q.a * 2), 0.2, 0.15) * soft(0.45, 0.6, q.t)),
  // the lantern of the watch: warm paper between two black lids
  lamp: (q) => (q.t < 0.14 || q.t > 0.88 ? HUES.ink : dyed([1, 0.72, 0.26, 1], [0.62, 0.26, 0.06, 0.6], max(lick(sin(q.a * 4), 0.14, 0.08), lick(q.t - 0.5, 0.03, 0.02)))),
};
giantKinds.walker = {
  name: 'The Walker',
  count: 3200,
  hold: 3,
  fight: {
    glows: 'foot',
    drag(g, x, z) {
      g.x += x;
      g.z += z;
      for (const f of g.feet) ((f.x += x), (f.z += z), (f.tx += x), (f.tz += z));
    },
    // seconds until each blow lands. The last one is the slowest or the quickest of its string: one has to learn the rhythm
    strings: [
      {
        phase: 1,
        blows: [
          ['stamp', 1.25],
          ['stamp', 0.95],
          ['fist', 1.6],
        ],
      },
      {
        phase: 1,
        blows: [
          ['fist', 1.3],
          ['sweep', 1.35],
        ],
      },
      {
        phase: 1,
        blows: [
          ['sweep', 1.3],
          ['stamp', 1.0],
          ['stamp', 1.5],
        ],
      },
      {
        phase: 2,
        blows: [
          ['fist', 1.0],
          ['fist', 0.75],
          ['hammer', 1.7],
        ],
      },
      {
        phase: 2,
        blows: [
          ['throw', 2.2],
          ['stamp', 0.95],
          ['sweep', 1.4],
        ],
      },
      {
        phase: 2,
        blows: [
          ['leap', 1.7],
          ['fist', 0.8],
        ],
      },
      {
        phase: 3,
        blows: [
          ['leap', 1.5],
          ['leap', 1.2],
          ['hammer', 1.6],
        ],
      },
      {
        phase: 3,
        blows: [
          ['fist', 0.8],
          ['fist', 0.6],
          ['fist', 1.7],
        ],
      },
      {
        phase: 3,
        blows: [
          ['sweep', 1.0],
          ['sweep', 0.9],
          ['leap', 1.4],
        ],
      },
    ],
    scars: [[WB.FLAG], [WB.FLAG + 1], [WB.KNOT], [WB.PLATE], [WB.PLATE + 1]],
    chest: { bone: WB.TRUNK, up: 4.5, r: 1.75 },
    heart(g) {
      const o = (g.bone0 + WB.TRUNK) * 16,
        M = boneM,
        y = 4.5 * g.S,
        z = 1.1 * g.S;
      return [0, 1, 2].map((q) => M[o + q] + M[o + 6 + q] * y + M[o + 9 + q] * z);
    },
    core(g) {
      const [x, , z] = this.heart(g);
      return [x + sin(g.a) * 3.2 * g.S, z + cos(g.a) * 3.2 * g.S, 3.4];
    },
    blows: {
      // a foot, high up, and its shadow follows the hero
      stamp: {
        after: 0.35,
        aim(g, b) {
          walkerSide(g);
          const f = g.feet[g.arm];
          ((f.sx = f.x), (f.sz = f.z));
          Object.assign(b, { r: 4.6 * g.S, track: 4.5 + g.phase, goal: () => reachOf(g, 8.5) });
          [b.x, b.z] = b.goal();
        },
        land: (g, b) => thump(g, b.x, b.z, b.r, 1),
      },
      fist: {
        after: 0.4,
        aim(g, b) {
          walkerSide(g);
          Object.assign(b, { r: 3.9 * g.S, track: 5 + g.phase, goal: () => reachOf(g, 11) });
          [b.x, b.z] = b.goal();
        },
        land: (g, b) => thump(g, b.x, b.z, b.r, 0.8),
      },
      // both fists: the ground itself runs away from them in a wave
      hammer: {
        after: 0.7,
        aim(g, b) {
          walkerSide(g);
          Object.assign(b, { r: 5.6 * g.S, track: 4 + g.phase, goal: () => reachOf(g, 11) });
          [b.x, b.z] = b.goal();
        },
        land(g, b) {
          thump(g, b.x, b.z, b.r, 1.3);
          rings.push({ x: b.x, z: b.z, r: 4, max: 30 * g.S, v: 14, d: 20, mine: false, hit: 0 });
        },
      },
      // an arm across the ground, from the side
      sweep: {
        after: 0.55,
        aim(g, b) {
          walkerSide(g);
          const s = g.arm ? 1 : -1,
            S = g.S,
            f = clamp(hypot(hero.x - g.x, hero.z - g.z), 6 * S, 10 * S);
          g.reach = f / S;
          Object.assign(b, {
            x: g.x + sin(g.a) * f + cos(g.a) * 9.5 * s * S,
            z: g.z + cos(g.a) * f - sin(g.a) * 9.5 * s * S,
            a: g.a - (PI / 2) * s,
            len: 19 * S,
            hw: 2.6 * S,
          });
        },
        land(g) {
          snd.boom(4, g.x);
          for (const k of [0.25, 0.5, 0.75])
            emit('trample', {
              x: lerp(g.blow.x, g.blow.x + sin(g.blow.a) * g.blow.len, k),
              z: lerp(g.blow.z, g.blow.z + cos(g.blow.a) * g.blow.len, k),
              r: 2 * g.S,
            });
        },
      },
      // he takes a handful of them and throws it
      throw: {
        dmg: 20,
        metres: 2.5,
        after: 0.3,
        aim(g, b) {
          walkerSide(g);
          Object.assign(b, { r: 4.4 * g.S, track: 9, lock: 1 });
        },
        land: (g, b) => (pound(b.x, b.z, b.r, 0, 0.45), snd.boom(4, b.x)),
      },
      // he jumps: only his shadow is there, and it comes nearer
      leap: {
        after: 0.6,
        aim(g, b) {
          walkerSide(g);
          for (const f of g.feet) ((f.sx = f.x), (f.sz = f.z));
          Object.assign(b, { r: 7 * g.S, track: 6 + g.phase, lock: 0.55 });
          if (hero.z < g.z - 2) b.goal = () => [hero.x, max(hero.z - 8 * g.S, 8 - HALF)]; // over him, to the other side
        },
        land(g, b) {
          thump(g, b.x, b.z, b.r, 1.4);
          for (const f of g.feet) ((f.up = 0), (f.y = floorAt(f.x, f.z)));
          rings.push({ x: b.x, z: b.z, r: 6, max: 20 * g.S, v: 15, d: 16, mine: false, hit: 0 });
          g.p.v[0] -= 9;
        },
      },
    },
  },
  bones(S) {
    const sk = (l) => l.map((k) => [k[0], k[1] * S, k[2] * S, (k[3] || 0) * S]),
      b = [];
    for (const s of [0, 1]) {
      const leg = { up: -1, side: s, tilt: 0.25, part: s * 2 };
      b[WB.FOOT + s] = {
        ...leg,
        len: 4.4 * S,
        tilt: 0.6,
        tone: 1,
        paint: WALKERSKIN.foot,
        skin: sk([
          [0, 0.1, 0.1],
          [0.07, 0.7, 0.55],
          [0.35, 0.85, 0.7],
          [0.75, 1.15, 0.55],
          [0.95, 0.85, 0.35],
          [1, 0.1, 0.1],
        ]),
      };
      b[WB.SHIN + s] = {
        ...leg,
        len: WL.shin * S,
        tone: (t) => (t < 0.72 ? 0.9 : 0.2),
        paint: WALKERSKIN.shin,
        skin: sk([
          [0, 0.42, 0.45],
          [0.4, 0.6, 0.7, -0.15],
          [0.74, 0.55, 0.6, -0.05],
          [0.8, 1.05, 1.15, 0.15],
          [1, 0.65, 0.7],
        ]),
      };
      b[WB.THIGH + s] = {
        ...leg,
        len: WL.thigh * S,
        up: WB.SHIN + s,
        tone: 0.5,
        paint: WALKERSKIN.thigh,
        skin: sk([
          [0, 0.6, 0.65],
          [0.4, 0.75, 0.85],
          [0.85, 0.95, 1.0],
          [1, 0.8, 0.8],
        ]),
      };
    }
    b[WB.TRUNK] = {
      part: 1,
      len: WL.trunk * S,
      up: WB.THIGH,
      up2: WB.THIGH + 1,
      tilt: (t) => (t > 0.86 ? 1.2 : 0.3),
      // a light belt, dark armour with a light collar
      tone: (t) => (t < 0.2 ? 1 : t < 0.32 ? 0 : t > 0.88 ? 0 : 0.5),
      paint: WALKERSKIN.trunk,
      skin: sk([
        [0, 0.7, 0.6],
        [0.1, 1.3, 1.0],
        [0.24, 1.0, 0.8],
        [0.28, 1.4, 1.15],
        [0.34, 1.1, 0.85],
        [0.55, 2.1, 1.35, 0.3],
        [0.78, 2.8, 1.6, 0.25],
        [0.9, 2.2, 1.15, 0],
        [0.97, 1.0, 0.75],
        [1, 0.5, 0.45],
      ]),
    };
    b[WB.SKIRT] = {
      part: 1,
      len: 3 * S,
      up: WB.THIGH,
      up2: WB.THIGH + 1,
      at: 0.6,
      head: -1,
      tilt: 0.3,
      tone: (t) => (t > 0.86 ? 0 : 1),
      paint: WALKERSKIN.skirt,
      skin: sk([
        [0, 1.1, 0.9],
        [0.35, 1.6, 1.4],
        [0.8, 2.4, 2.2],
        [0.94, 2.8, 2.6],
        [1, 2.5, 2.3],
      ]),
    };
    b[WB.HEAD] = {
      part: 4,
      len: 4.6 * S,
      up: WB.TRUNK,
      up2: WB.TRUNK,
      at: 0.95,
      dense: 1.4,
      tilt: (t) => (t > 0.46 && t < 0.6 ? 1.2 : 0.35),
      // a light face with brows, a mouth and a beard under a dark pointed helmet with a light rim
      tone: (t, s, c) =>
        t > 0.6 || c < 0.15 || t < 0.14
          ? 1
          : t > 0.48
            ? 0
            : (t > 0.42 && abs(s) > 0.16) || (t < 0.24 && t > 0.19 && abs(s) < 0.45) || (t < 0.19 && abs(s) < 0.3)
              ? 1
              : -1,
      eyes: [
        [-0.7 * S, 1.66 * S, 1.8 * S],
        [0.7 * S, 1.66 * S, 1.8 * S],
      ],
      paint: WALKERSKIN.head,
      skin: sk([
        [0, 0.65, 0.65],
        // the chin stands out further than the brow: seen from above the face looks up from under the helmet
        [0.1, 0.95, 1.1, 0.6],
        [0.18, 1.35, 1.5, 0.75],
        [0.36, 1.5, 1.5, 0.4],
        [0.46, 1.4, 1.4, 0.1],
        [0.5, 2.6, 1.95, -0.95],
        [0.55, 2.4, 1.85, -0.75],
        [0.61, 1.4, 1.4, -0.1],
        [0.8, 0.95, 0.95],
        [0.94, 0.35, 0.35],
        [1, 0.2, 0.2],
      ]),
    };
    // the plume: up from the point of the helmet and to the back
    b[WB.KNOT] = {
      part: 5,
      len: 4.2 * S,
      up: WB.HEAD,
      up2: WB.HEAD,
      tilt: 0.3,
      tone: 0,
      paint: WALKERSKIN.plume,
      skin: sk([
        [0, 0.2, 0.2],
        [0.15, 0.28, 0.35],
        [0.5, 0.5, 1.0],
        [0.8, 0.55, 1.15],
        [0.95, 0.35, 0.7],
        [1, 0.1, 0.1],
      ]),
    };
    // plates that stand off the shoulders, broad to the front and to the back
    for (const s of [0, 1])
      b[WB.PLATE + s] = {
        part: 5,
        len: 3.8 * S,
        up: WB.TRUNK,
        up2: WB.TRUNK,
        at: 0.86,
        tilt: 0.25,
        tone: (t) => (t > 0.82 ? 0 : t > 0.5 && t < 0.58 ? 0 : 1),
        paint: WALKERSKIN.plate,
        skin: sk([
          [0, 0.3, 0.6],
          [0.3, 0.4, 1.5],
          [0.7, 0.4, 2.0],
          [0.92, 0.3, 2.2],
          [1, 0.15, 1.7],
        ]),
      };
    // two flags on the back: a thin pole, and the cloth flies to one side of it
    for (const s of [0, 1])
      b[WB.FLAG + s] = {
        part: 2 + s * 4,
        len: 10.5 * S,
        up: WB.TRUNK,
        up2: WB.TRUNK,
        at: 0.7,
        dense: 0.85,
        tilt: 0.1,
        tone: 0.3,
        paint: WALKERSKIN.flag,
        skin: sk([
          [0, 0.2, 0.2],
          [0.43, 0.16, 0.16],
          [0.46, 0.16, 1.7, -1.6],
          [0.7, 0.16, 2.1, -2.0],
          [0.96, 0.16, 2.3, -2.2],
          [1, 0.1, 1.9, -1.8],
        ]),
      };
    for (const s of [0, 1]) {
      b[WB.ARM + s] = {
        part: 3,
        len: WL.arm * S,
        up: WB.TRUNK,
        side: s,
        at: 0.82,
        head: -1,
        tilt: (t) => (t < 0.3 ? 0.9 : 0.25),
        tone: (t) => (t < 0.34 ? 1 : 0.5),
        paint: WALKERSKIN.arm,
        skin: sk([
          [0, 0.3, 0.3],
          [0.08, 1.15, 1.15],
          [0.22, 1.45, 1.45],
          [0.36, 1.2, 1.2],
          [0.42, 0.9, 0.9],
          [1, 0.75, 0.75],
        ]),
      };
      b[WB.FORE + s] = {
        part: 3,
        len: WL.fore * S,
        up: WB.ARM + s,
        side: s,
        head: -1,
        tilt: 0.25,
        tone: (t) => (t > 0.45 ? 1 : 0.5),
        paint: WALKERSKIN.fore,
        skin: sk([
          [0, 0.78, 0.78],
          [0.42, 0.9, 0.9],
          [0.5, 1.1, 1.1],
          [0.85, 0.95, 0.95],
          [1, 0.7, 0.65],
        ]),
      };
      b[WB.FIST + s] = {
        part: 3,
        len: 2.6 * S,
        up: WB.FORE + s,
        side: s,
        head: -1,
        tilt: 0.6,
        tone: 0,
        dense: 1.2,
        paint: WALKERSKIN.fist,
        skin: sk([
          [0, 0.5, 0.5],
          [0.25, 1.15, 0.95],
          [0.65, 1.3, 1.1],
          [0.9, 0.8, 0.7],
          [1, 0.1, 0.1],
        ]),
      };
    }
    b[WB.LOAD] = {
      len: 3 * S,
      up: -1,
      extra: 90,
      tilt: 1,
      skin: sk([
        [0, 0.1, 0.1],
        [0.25, 1.2, 1.2],
        [0.6, 1.4, 1.4],
        [0.9, 0.8, 0.8],
        [1, 0.1, 0.1],
      ]),
    };
    b[WB.LAMP] = {
      part: 7,
      len: 2.7 * S,
      up: WB.TRUNK,
      up2: WB.TRUNK,
      at: 0.3,
      head: -1,
      tilt: 0.12,
      dense: 1.7,
      tone: 0,
      paint: WALKERSKIN.lamp,
      skin: sk([
        [0, 0.3, 0.3],
        [0.12, 0.62, 0.62],
        [0.2, 0.95, 0.95],
        [0.5, 1.15, 1.15],
        [0.82, 0.95, 0.95],
        [0.9, 0.6, 0.6],
        [1, 0.25, 0.25],
      ]),
    };
    return b;
  },
  start(g) {
    const c = cos(g.a),
      s = sin(g.a);
    g.tall = 20.5;
    g.top = 22.8 * g.S; // with the plume
    g.feet = [-1, 1].map((k) => ({ x: g.x + c * 2.9 * k * g.S, z: g.z - s * 2.9 * k * g.S, y: 0, a: g.a, tip: 0, up: 0 }));
    // hips up, hips forward, lean, roll, twist, head down, head to the side, left hand (right, up, forward), right hand
    g.p = new Pose([8, 0, 0.1, 0, 0, 1.1, 0, -6, 5, 1, 6, 5, 1]);
    g.foot = 0;
    g.stepT = -1;
    g.cd = 1;
    g.turn = 0;
    g.broken = [0, 0];
    g.knee = -1;
    g.show = g.lead = 0;
    g.shown = []; // where the circles round his feet were in the last moments: { k: foot, x, z, t }
  },
  step(g, dt) {
    const S = g.S,
      p = g.p.to,
      dx = hero.x - g.x,
      dz = hero.z - g.z,
      d = hypot(dx, dz) + 0.01,
      go = (m) => ((g.mode = m), (g.mt = 0), (g.did = 0));
    let k = 34,
      c = 9;
    // which side is before the other: the one further away in the picture, else the nearer fist and foot hide the rest of him
    if (abs(sin(g.a)) > 0.3) g.lead = sin(g.a) > 0 ? 1 : 0;
    const fists = (a, b) => {
      const [l, r] = g.lead ? [b, a] : [a, b];
      p[7] = -l[0];
      p[8] = l[1];
      p[9] = l[2];
      p[10] = r[0];
      p[11] = r[1];
      p[12] = r[2];
    };
    const stand = () => {
      // like a fighter: knees bent, one fist before him, the other drawn back
      p[0] = 9;
      p[1] = 0;
      p[2] = 0.1;
      p[3] = p[4] = 0;
      p[5] = -0.35; // the face up to the one who looks: under the helmet it would be hidden from above
      p[6] = clamp(turnTo(0, atan2(dx, dz) - g.a, 9), -1.1, 1.1);
      fists([6, 10.5, 6.4], [8, 8, -3.6]);
    };
    if (g.mode === 'rise') {
      // it grows from the ground: feet, legs, body, arms, and last the head, which hangs down like that of a puppet
      p[0] = 9 + sin(g.t * 5) * 0.1;
      if (g.seated > g.max * 0.8 || g.t > 8) {
        go('stand');
        snd.gong(0.6);
      }
    } else if (g.mode === 'stand') {
      // up it goes: first the back, then the arms wide
      stand();
      p[0] = 9.6;
      p[2] = g.mt < 0.7 ? 0.3 : -0.12;
      p[5] = g.mt < 0.9 ? 1.1 : -0.5;
      if (g.mt > 1.2) {
        p[7] = -9;
        p[10] = 9;
        p[8] = p[11] = 18;
        p[9] = p[12] = 0;
      }
      k = 17;
      c = 6.6;
      if (g.mt > 3) go('walk');
    } else if (g.mode === 'walk') {
      stand();
      g.cd -= dt;
      // The one who looks never sees his back, or he would be a heap of flags: he turns no further than to his side
      const to = turnTo(0, atan2(dx, dz), 9), // where the hero is: 0 towards the one who looks
        face = clamp(to, -1.15, 1.15);
      g.a = turnTo(g.a, face, dt * 0.9);
      walkerWalk(g, dt);
      if (g.cd <= 0 && g.stepT < 0 && hero.alive && winT < 0) {
        // whoever runs away gets soldiers thrown after him
        if (d > 24 * S)
          g.string = {
            blows: [
              ['throw', 2.2],
              ['leap', 1.7],
            ].slice(...((g.far = !g.far) ? [0, g.phase] : [1])), // a second time he comes himself
          };
        if (d > 24 * S) blowNext(Object.assign(g, { beat: 0 }));
        else if (abs(to) > 1.7) {
          // the hero is behind him: he jumps over him and has him in front again
          g.string = {
            blows: [
              ['leap', 1.6],
              ['stamp', 1.0],
              ['fist', 1.45],
            ],
          };
          blowNext(Object.assign(g, { beat: 0 }));
        } else if (abs(turnTo(0, face - g.a, 9)) < 0.7) beginString(g);
      }
    } else if (g.blow) {
      stand();
      [k, c] = walkerBlow(g, dt, fists) || [k, c];
    } else if (g.mode === 'rest') {
      // out of breath: he stands with both feet still, the shoulders heave. Now is the time to draw a ring round one.
      stand();
      const b = sin(g.mt * 4.5);
      p[0] = 8.5 + b * 0.25;
      p[2] = 0.16 + b * 0.05;
      p[5] = -0.1;
      fists([7, 8.2 + b * 0.5, 5.6], [7.4, 7 + b * 0.5, -3.4]);
      k = 22;
      if (g.mt > (firstNight() ? 4.4 : 3.6) + 0.5 * g.weak) {
        go('walk');
        g.cd = wrath(g, 0.4, 1.1);
      }
    } else if (g.mode === 'kneel') {
      // One leg is gone: he drops on the knee and sits back on it, one hand on the ground far out, the other on the thigh. The back stays upright: his
      // chest with the lamp must be seen
      const s = g.knee ? 1 : -1,
        o = g.knee ? 10 : 7;
      p[0] = 4;
      p[1] = 0.3;
      p[2] = 0.1 + sin(g.mt * 3) * 0.05 - 0.35 * g.beaten; // every blow throws him back
      p[3] = s * 0.2;
      p[4] = 0;
      p[5] = -0.2 - 0.6 * g.beaten;
      p[o] = s * 8.5;
      p[o + 1] = 1.2;
      p[o + 2] = 2;
      p[17 - o] = -s * 6.4;
      p[18 - o] = 5;
      p[19 - o] = 1.5;
      const f = g.feet[g.knee];
      f.x += (g.x - sin(g.a) * 3.6 * S + cos(g.a) * 2 * s * S - f.x) * 0.12;
      f.z += (g.z - cos(g.a) * 3.6 * S - sin(g.a) * 2 * s * S - f.z) * 0.12;
      f.up *= 0.8;
      f.tip += (0.9 - f.tip) * 0.1;
      k = g.mt < 0.4 || g.beaten ? 90 : 30;
      if (g.mt > 0.45 && !g.did) {
        g.did = 1;
        pound(f.x, f.z, 4.4 * S, 0, 0.3);
        snd.boom(6, f.x);
        openHeart(g); // giants/fight.js; when it closes he goes to 'up'
      }
    } else if (g.mode === 'melt') {
      // he stops and looks up, the arms hang: something greater calls them (giants/fight.js)
      stand();
      p[0] = 8.4;
      p[2] = -0.3;
      p[4] = 0.05 * sin(g.mt * 45);
      p[5] = -1;
      fists([7, 5, 1], [7, 5, 1]);
      k = 26;
    } else if (g.mode === 'stagger') {
      // a plate of armour has taken it: he reels back, but stays on his feet
      stand();
      p[0] = 7.6;
      p[2] = g.mt < 0.5 ? -0.5 : 0.35;
      p[3] = 0.3 * sin(g.mt * 6);
      fists([9, 13, -2], [9, 12, -3]);
      k = 60;
      if (!g.did) {
        g.did = 1;
        const b = [WB.PLATE, WB.PLATE + 1, WB.SKIRT][g.plates];
        blowBone(g, b, 0.9, 12, 0.2);
        snd.boom(4, g.x);
      }
      if (g.mt > 1.3) {
        go('walk');
        g.cd = 0.5;
      }
    } else if (g.mode === 'up') {
      // the shields close, he gets up and throws off whoever still stands there
      stand();
      for (const f of g.feet) f.tip *= 0.85;
      if (g.mt < 0.45) p[0] = 5;
      else fists([12, 7, 3], [12, 7, 3]);
      k = 60;
      if (g.mt > 0.45 && !g.did) {
        g.did = 1;
        throwOff(g, 6 * S, 5);
      }
      if (g.mt > 1.1) {
        go('walk');
        g.cd = 0.3;
        g.stepT = -1;
      }
    } else if (g.mode === 'rage') {
      // The next phase: he folds up over the hole in his chest, then he throws his arms up, and everybody round him goes down
      stand();
      for (const f of g.feet) f.tip *= 0.85;
      if (g.mt < 0.9) {
        p[0] = 5;
        p[2] = 0.75;
        p[5] = 0.9;
        fists([2.2, 7, 3.2], [2.2, 7, 3.2]);
        k = 50;
      } else {
        p[0] = 10;
        p[2] = -0.3;
        p[5] = -0.8;
        fists([9.5, 18, -1], [9.5, 18, -1]);
        p[4] = 0.12 * sin(g.mt * 40);
        k = 110;
        c = 12;
      }
      if (g.mt > 1 && !g.did) {
        g.did = 1;
        throwOff(g, 15 * S, 8);
        snd.gong(0.5);
        snd.boom(9, g.x);
      }
      if (g.mt > 2.5) {
        go('walk');
        g.cd = 0.2;
        g.stepT = -1;
      }
    } else if (g.mode === 'fall') {
      // knees give way, the arms fly up
      p[0] = 7.4;
      p[2] = 0.1;
      p[7] = -6;
      p[10] = 6;
      p[8] = p[11] = 17;
      p[9] = p[12] = 1;
    }
    g.marks = [];
    // only when his string is over he can be caught: then he is out of breath
    if (g.mode === 'rest')
      g.feet.forEach((f, k) => {
        if (f.up >= 1) return;
        const x = f.x + sin(f.a) * S,
          z = f.z + cos(f.a) * S,
          q = g.shown.findLast((q) => q.k === k);
        g.marks.push([x, z, 2.6 * S + 0.6]);
        if (q && hypot(q.x - x, q.z - z) < 0.6) q.t = clk;
        else g.shown.push({ k, x, z, t: clk });
      });
    if (g.shown.length && clk - g.shown[0].t > 2.5) g.shown.shift();
    for (const f of g.feet) if (f.tip && g.mode === 'walk' && g.stepT < 0) f.tip *= 0.8;
    g.p.step(dt, k, c);
  },
  pose: walkerPose,
  // which feet are in the ring? Or the place before the open heart?
  caught(g, d) {
    if (g.heart > 0) return ringAtCore(g, d);
    if (g.mode !== 'rest' && !justLate(g)) return null;
    // Where the circle of the foot was a moment ago: who has drawn round it has hit, also if he just lifts it
    const easy = firstNight(),
      hit = g.feet.map((f, k) =>
        g.shown.some((q) => q.k === k && clk - q.t < 1 && ringCover(d.poly, q.x, q.z, 2.6 * g.S + 0.6) > (easy ? 0.35 : 0.5)),
      );
    return (hit[0] || hit[1]) && hit;
  },
  ringed(g, hit) {
    if (hit.core) return hitHeart(g, hit.core);
    if (g.heart > 0 || g.mode === 'kneel') return;
    const both = hit[0] && hit[1],
      k = both ? (g.broken[0] > g.broken[1] ? 1 : 0) : hit[0] ? 0 : 1;
    g.shown.length = 0;
    g.broken[k]++;
    blowBone(g, WB.FOOT + k, 0.75, 11);
    blowBone(g, WB.SHIN + k, 0.7, 11);
    blowBone(g, WB.THIGH + k, 0.35, 9);
    if (both) blowBone(g, WB.SHIN + 1 - k, 0.45, 10);
    g.stepT = -1;
    kneelGiant(g, k, both);
    snd.gong(0.8);
  },
};
// which arm and which leg: the ones on the hero's side
const walkerSide = (g) => (g.arm = (hero.x - g.x) * cos(g.a) - (hero.z - g.z) * sin(g.a) > 0 ? 1 : 0);
// the hero, or as near to him as the limb reaches (m times his size, and not nearer than `least`)
function reachOf(g, m, least = 0) {
  const x = hero.x - g.x,
    z = hero.z - g.z,
    l = hypot(x, z) + 0.01,
    q = clamp(l, least * g.S, m * g.S) / l;
  return [g.x + x * q, g.z + z * q];
}
// The limbs of a running blow. The lift takes most of the time and ends in a moment of stillness high up; the fall takes a sixth of a second.
// Returns how stiff the body moves: [k, c]
function walkerBlow(g, dt, fists) {
  const S = g.S,
    b = g.blow,
    p = g.p.to,
    t = g.mt,
    T = b.T,
    s = g.arm ? 1 : -1,
    o = g.arm ? 10 : 7, // the hand that strikes; the other one is 17 - o
    f = g.feet[g.arm],
    fall = clamp((t - T + 0.16) / 0.16, 0, 1),
    up = ease(t / (T * 0.62)),
    dx = b.x - g.x,
    dz = b.z - g.z,
    // where it goes, seen from him: to his right, to his front
    r = (dx * cos(g.a) - dz * sin(g.a)) / S,
    q = (dx * sin(g.a) + dz * cos(g.a)) / S;
  if (g.mode !== 'sweep' && !b.landed) g.a = turnTo(g.a, clamp(turnTo(0, atan2(dx, dz), 9), -1.4, 1.4), dt * 1.3);
  if (g.mode === 'stamp') {
    if (!fall) {
      f.up = up * 7 * S;
      f.x = lerp(f.sx, b.x, up * 0.8);
      f.z = lerp(f.sz, b.z, up * 0.8);
      f.tip = -0.4 * up;
      p[0] = 9;
      p[2] = -0.16;
      p[3] = -s * 0.24;
      fists([7, 11, 0], [7, 11, 0]);
      return;
    }
    if (!b.landed) {
      f.up = 7 * S * (1 - fall * fall);
      f.x = lerp(f.x, b.x, fall);
      f.z = lerp(f.z, b.z, fall);
      f.tip = 0;
    } else if (f.up) {
      f.up = 0;
      f.x = b.x;
      f.z = b.z;
      f.y = floorAt(f.x, f.z);
    }
    p[0] = 6.4;
    p[2] = 0.45;
    return [80, 13];
  }
  if (g.mode === 'fist' || g.mode === 'hammer') {
    const two = g.mode === 'hammer';
    if (!fall) {
      p[0] = 9.4;
      p[2] = -0.34 * up;
      p[4] = two ? 0 : s * 0.7 * up;
      p[5] = 0.1;
      p[o] = s * (two ? 1.4 : 4);
      p[o + 1] = 10 + 11 * up;
      p[o + 2] = -3 * up;
      p[17 - o] = -s * (two ? 1.4 : 5);
      p[18 - o] = two ? p[o + 1] : 8;
      p[19 - o] = two ? p[o + 2] : 5;
      return [46, 11];
    }
    p[0] = two ? 5 : 6;
    p[2] = two ? 1.05 : 0.9;
    p[4] = two ? 0 : -s * 0.35;
    p[o] = r + (two ? s * 1.2 : 0);
    p[o + 1] = 1.2;
    p[o + 2] = q;
    if (two) ((p[17 - o] = r - s * 1.2), (p[18 - o] = 1.2), (p[19 - o] = q));
    else ((p[17 - o] = -s * 6), (p[18 - o] = 7), (p[19 - o] = -4));
    return [420, 34];
  }
  if (g.mode === 'sweep') {
    const w = clamp((t - T + 0.24) / 0.48, 0, 1);
    p[0] = 5.6;
    p[2] = 1.05;
    p[4] = s * lerp(0.75, -0.95, w);
    p[5] = -0.2;
    p[o] = s * lerp(11, -9.5, w);
    p[o + 1] = t < T * 0.5 ? 7 : 1.3;
    p[o + 2] = g.reach;
    p[17 - o] = -s * 5;
    p[18 - o] = 6;
    p[19 - o] = -3;
    if (w > 0 && w < 1) {
      const [hx, hz] = walkerHand(g, g.arm),
        ex = -cos(g.a) * s,
        ez = sin(g.a) * s;
      near(hx, hz, 2.7 * S, (i) => {
        if (st[i] === 2) return;
        if (!st[i]) rouse(i);
        if (R() < 0.12) return die(i, ex * 14, ez * 14, 8);
        vx[i] = ex * rr(9, 22) + rr(-3, 3);
        vz[i] = ez * rr(9, 22) + rr(-3, 3);
        vy[i] = rr(4, 11);
      });
      puff(hx, 0.5, hz, ex * 5, 1.4, ez * 5, 1.7, 0.8, 0.5, 0.42, 0.34, 0.35);
    }
    return w > 0 ? [170, 21] : [40, 10];
  }
  if (g.mode === 'throw') {
    const away = T - 0.95; // then they leave his hand
    if (t < away - 0.55) {
      // reaches down and closes the hand round whoever stands there
      p[0] = 6;
      p[2] = 0.95;
      p[3] = s * 0.2;
      p[4] = -s * 0.3;
      p[o] = s * 5.5;
      p[o + 1] = 1.4;
      p[o + 2] = 5;
      if (t > away - 0.75 && !g.did) {
        g.did = 1;
        recruit(g, g.extra0, g.slot0 + g.slots, walkerHand(g, g.arm));
      }
      return [44, 11];
    }
    if (t < away) {
      p[0] = 8.5;
      p[2] = -0.3;
      p[4] = s * 0.7;
      p[o] = s * 6;
      p[o + 1] = 17.5;
      p[o + 2] = -4.5;
      p[17 - o] = -s * 4;
      p[18 - o] = 9;
      p[19 - o] = 6;
      return [60, 12];
    }
    p[0] = 7.4;
    p[2] = 0.7;
    p[4] = -s * 0.6;
    p[o] = s * 2;
    p[o + 1] = 12;
    p[o + 2] = 8.5;
    if (g.did < 2) {
      g.did = 2;
      for (let q = g.extra0; q < g.slot0 + g.slots; q++) {
        const i = sWho[q];
        if (i < 0 || i >= nA || st[i] !== 2 || gSlot[i] !== q) continue;
        const w = max(0.3, b.wait) + rr(-0.07, 0.07),
          a = R() * TAU,
          e = sqrt(R()) * 3.6 * S;
        letGo(i, (b.x + cos(a) * e - px[i]) / w, -py[i] / w + 12 * w, (b.z + sin(a) * e - pz[i]) / w, false);
      }
      snd.whistle(g.x);
    }
    return [130, 17];
  }
  if (g.mode === 'leap') {
    if (b.landed) {
      p[0] = 5;
      p[2] = 0.6;
      fists([8, 2, 4], [8, 2, 4]);
      return [90, 13];
    }
    const w = clamp((t - 0.45) / (T - 0.45), 0, 1),
      high = 13 * S * sin(PI * w ** 1.7);
    if (!w) {
      p[0] = 5;
      p[2] = 0.7;
      fists([7, 4, -5], [7, 4, -5]);
      return [90, 14];
    }
    g.feet.forEach((f, k) => {
      const e = (k ? 3 : -3) * S;
      f.x = lerp(f.sx, b.x + cos(g.a) * e, w * w * (3 - 2 * w));
      f.z = lerp(f.sz, b.z - sin(g.a) * e, w * w * (3 - 2 * w));
      f.up = high;
      f.tip = 0.3;
    });
    // the hips go with the feet at once, a spring would leave them behind
    p[0] = g.p.x[0] = lerp(6.5, 8, w) + high / S;
    p[2] = 0.25;
    fists([8, 15 + high / S, 0], [8, 15 + high / S, 0]);
    for (const e of [8, 11]) g.p.x[e] = p[e];
    return [60, 12];
  }
}
// Where he wants to stand: some ten metres from the hero, above the hero in the picture if there is room, never at the edge of the place.
function walkerStation(g) {
  const S = g.S,
    lim = HALF - 8 - 11 * S,
    r = 10.5 * S;
  let best = null,
    bw = 1e9;
  for (let k = -3; k <= 3; k++) {
    const a = k * 0.6,
      x = hero.x + sin(a) * r,
      z = hero.z - cos(a) * r,
      // at the upper edge he may go further out: there he does not hide the hero
      out = max(0, abs(x) - lim) + max(0, z - lim) + max(0, 13 - HALF - z),
      w = hypot(x - g.x, z - g.z) * 0.22 + abs(k) * 1.9 + out * 2;
    if (w < bw) ((bw = w), (best = [clamp(x, -lim, lim), clamp(z, 13 - HALF, lim)]));
  }
  return best;
}
// foot k goes to x, z; where it lands is shown beforehand
const walkerPace = (S) => 1.02 * sqrt(S); // how long a step takes
function walkerStep(g, k, x, z) {
  const S = g.S,
    f = g.feet[k];
  g.foot = k;
  f.sx = f.x;
  f.sz = f.z;
  f.sy = f.y;
  [f.tx, f.tz] = offPillars(x, z, 2 * S);
  f.ty = floorAt(f.tx, f.tz);
  f.ta = g.a + (k ? 0.24 : -0.24);
  g.stepT = 0;
  if (hypot(f.tx - hero.x, f.tz - hero.z) < 14) warnRing(f.tx + sin(g.a) * S, f.tz + cos(g.a) * S, 2.5 * S, walkerPace(S));
}
// feet: one swings, the other stands
function walkerWalk(g, dt) {
  const S = g.S,
    T = walkerPace(S);
  if (g.stepT < 0) {
    g.pause = (g.pause || 0) - dt;
    if (g.pause > 0) return;
    const [wx, wz] = walkerStation(g),
      dx = wx - g.x,
      dz = wz - g.z,
      way = hypot(dx, dz) + 0.01;
    if (way < 3 * S) {
      // there already: he puts his feet like a fighter, one before the other and wide apart
      const want = [0, 1].map((k) => {
          const q = (k ? 3 : -3) * S,
            f = (k === g.lead ? 3.2 : -3.2) * S;
          return [g.x + cos(g.a) * q + sin(g.a) * f, g.z - sin(g.a) * q + cos(g.a) * f];
        }),
        off = g.feet.map((f, k) => hypot(f.x - want[k][0], f.z - want[k][1])),
        k = off[0] > off[1] ? 0 : 1;
      if (off[k] < 2.4 * S) return;
      walkerStep(g, k, want[k][0], want[k][1]);
      return;
    }
    // the next step: the foot on the side where he wants to go, else the other one than before
    const across = (dx * cos(g.a) - dz * sin(g.a)) / way;
    g.foot = abs(across) > 0.75 && !g.sideStep ? (across > 0 ? 1 : 0) : 1 - g.foot;
    g.sideStep = !g.sideStep;
    const s = g.foot ? 1 : -1,
      l = min(5.2 * S, way * 0.8);
    walkerStep(g, g.foot, g.x + (dx / way) * l + cos(g.a) * 2.8 * s * S, g.z + (dz / way) * l - sin(g.a) * 2.8 * s * S);
  }
  g.stepT += dt;
  const f = g.feet[g.foot],
    q = min(1, g.stepT / T),
    e = ease(q / 0.86),
    s = g.foot ? 1 : -1,
    p = g.p.to;
  f.x = lerp(f.sx, f.tx, e);
  f.z = lerp(f.sz, f.tz, e);
  f.a = turnTo(f.a, f.ta, dt * 2);
  f.y = lerp(f.sy, f.ty, e);
  f.up = (q < 0.6 ? ease(q / 0.6) : 1 - ((q - 0.6) / 0.4) ** 2) * 2.7 * S;
  f.tip = 0.5 * sin(q * TAU) * (1 - q);
  // weight over the standing leg, shoulders against the hips, arms like pendulums
  const w = sin(q * PI);
  p[0] = 8.9 + w * 0.8;
  p[1] = 0.3;
  p[2] = 0.08 + 0.08 * w;
  p[3] = -s * 0.13 * w;
  p[4] = -s * 0.42 * (q * 2 - 1);
  p[9] = 1.2 - s * 5.6 * (q * 2 - 1);
  p[12] = 1.2 + s * 5.6 * (q * 2 - 1);
  p[8] = 7 + max(0, p[9] * 0.45);
  p[11] = 7 + max(0, p[12] * 0.45);
  p[7] = -7;
  p[10] = 7;
  if (q >= 1) {
    f.up = 0;
    f.tip = 0;
    g.stepT = -1;
    g.pause = 0.1;
    g.p.v[0] -= 5.5; // the whole weight comes down
    const x = f.x + sin(g.a) * S,
      z = f.z + cos(g.a) * S;
    pound(x, z, 2.5 * S, 16, 0.35);
    snd.boom(3, x);
  }
}
// where the fist is: x, z, y
function walkerHand(g, k) {
  const o = (g.bone0 + WB.FIST + k) * 16;
  return [boneM[o] + boneM[o + 6] * 1.3, boneM[o + 2] + boneM[o + 8] * 1.3, boneM[o + 1]];
}
function walkerPose(g, dt) {
  const S = g.S * g.sink,
    x = g.p.x,
    F = [sin(g.a), 0, cos(g.a)],
    Q = [cos(g.a), 0, -sin(g.a)], // to its right
    f0 = g.feet[0],
    f1 = g.feet[1];
  // the middle of the body follows the feet, over the standing leg
  const w = g.stepT >= 0 ? (g.foot ? 0.38 : 0.62) : g.mode === 'stamp' ? (g.arm ? 0.2 : 0.8) : 0.5,
    kx = 1 - exp(-5 * dt);
  g.x += (lerp(f0.x, f1.x, w) - g.x) * (dt ? kx : 1);
  g.z += (lerp(f0.z, f1.z, w) - g.z) * (dt ? kx : 1);
  // Seen from the side a man is a post. So he turns his chest half to the one who looks at the picture, as figures on a stage do: the camera
  // never turns. Not while he strikes, then his arms go where the ground says.
  const calm = g.mode === 'walk' || g.mode === 'rest' || g.mode === 'stand' || g.mode === 'kneel' || g.mode === 'stamp';
  g.show += ((calm ? 0.7 * Q[2] : 0) - g.show) * (dt ? 1 - exp(-4 * dt) : 1);
  const cs = cos(g.show),
    ss = sin(g.show),
    at = (r, u, f) => [g.x + Q[0] * r + F[0] * f, u, g.z + Q[2] * r + F[2] * f];
  const ank = g.feet.map((f) => [f.x, f.y + f.up + 0.95 * S, f.z]);
  let hy = x[0] * S;
  // never higher than the legs reach
  for (const a of ank) hy = min(hy, a[1] + sqrt(max(4, (10.2 * S) ** 2 - (a[0] - g.x) ** 2 - (a[2] - g.z) ** 2)));
  hy = max(hy, 2);
  const hip = at(0, hy, x[1] * S),
    cp = cos(x[2]),
    sp1 = sin(x[2]),
    T = norm([F[0] * sp1 + Q[0] * sin(x[3]), cp * cos(x[3]), F[2] * sp1 + Q[2] * sin(x[3])]),
    // shoulders turned against the hips
    tw = x[4] + g.show,
    ct = cos(tw),
    stw = sin(tw);
  let Z = [F[0] * ct + Q[0] * stw, 0, F[2] * ct + Q[2] * stw];
  Z = norm(vAdd(Z, T, -dot(Z, T)));
  const X = cross(T, Z);
  setBone(g, WB.TRUNK, vAdd(hip, T, -0.7 * S), vAdd(hip, T, (WL.trunk - 0.7) * S), Z);
  setBone(g, WB.SKIRT, vAdd(hip, T, 1.1 * S), vAdd(vAdd(hip, T, -1.6 * S), [0, -1, 0], 0.3 * S), F);
  // the lantern hangs at his belt and swings against his step
  const hook = vAdd(vAdd(vAdd(hip, T, 0.9 * S), X, -2.9 * S), Z, 0.9 * S),
    swing = x[3] * 1.6 + sin(g.t * 1.9) * 0.09;
  setBone(g, WB.LAMP, hook, vAdd(vAdd(hook, X, (-0.5 - swing) * S), [0, -1, 0], 2.7 * S), F);
  const neck = vAdd(vAdd(hip, T, (WL.trunk - 0.1) * S), Z, 0.4 * S),
    hf = norm([Z[0] * cos(x[6]) + X[0] * sin(x[6]), -x[5] * 0.6, Z[2] * cos(x[6]) + X[2] * sin(x[6])]),
    hu = norm(vAdd(vAdd([0, 0.9, 0], T, 0.5), hf, x[5] * 0.7)),
    crown = vAdd(neck, hu, 4.6 * S);
  setBone(g, WB.HEAD, neck, crown, hf);
  // the plume follows the head a little late, the flags sway
  const sway = sin(g.t * 2.1) * 0.08,
    back = norm(vAdd(vAdd(vAdd([0, 0, 0], hu, 0.75), hf, -0.75), X, sway * 2));
  setBone(g, WB.KNOT, vAdd(crown, hu, -0.2 * S), vAdd(crown, back, 4 * S), hf);
  // seen from the front they stand to both sides of the head, seen from the side both lean back
  const behind = -Z[0];
  for (const k of [0, 1]) {
    const s = k ? 1 : -1,
      a = s * lerp(0.62, 0.28, abs(behind)) + behind * 1.2 + sway,
      root = vAdd(vAdd(vAdd(hip, T, WL.trunk * 0.6 * S), Z, -1.1 * S), [1, 0, 0], s * 0.6 * S),
      dir = norm(vAdd(vAdd(vAdd([0, 0, 0], T, cos(a)), [1, 0, 0], sin(a)), Z, -0.2)),
      wind = 0.35 * sin(g.t * 1.7 + k * 2); // the cloth flies in the wind across the picture: so one sees all of it, whichever way he looks
    setBone(g, WB.FLAG + k, root, vAdd(root, dir, 10.3 * S), [-cos(wind), 0, -sin(wind)]);
  }
  for (const k of [0, 1]) {
    const s = k ? 1 : -1,
      f = g.feet[k],
      Ff = [sin(f.a), 0, cos(f.a)];
    // leg: from the ankle up to the hip, the knee to the front and a little out
    const h = vAdd(vAdd(hip, Q, s * 1.45 * S), [0, -0.4 * S, 0]),
      [kn, ho] = bend(ank[k], h, WL.shin * S, WL.thigh * S, [Ff[0] + Q[0] * s * 0.55, 0.1, Ff[2] + Q[2] * s * 0.55]);
    setBone(g, WB.SHIN + k, ank[k], kn, Ff);
    setBone(g, WB.THIGH + k, kn, vMix(ho, h, 0.7), Ff);
    const ct2 = cos(f.tip),
      st2 = sin(f.tip),
      heel = [ank[k][0] - Ff[0] * 1.1 * S, ank[k][1] - 0.28 * S + st2 * 0.9 * S, ank[k][2] - Ff[2] * 1.1 * S];
    setBone(
      g,
      WB.FOOT + k,
      heel,
      [heel[0] + Ff[0] * 4.2 * S * ct2, max(f.y + 0.35, heel[1] - st2 * 4.2 * S), heel[2] + Ff[2] * 4.2 * S * ct2],
      [0, 1, 0],
    );
    // arm
    const sh = vAdd(vAdd(hip, T, (WL.trunk - 2.05) * S), X, s * 3.35 * S),
      o = k ? 10 : 7,
      hand = at((x[o] * cs + x[o + 2] * ss) * S, max(0.9, x[o + 1] * S), (x[o + 2] * cs - x[o] * ss) * S),
      [el, wr] = bend(sh, hand, WL.arm * S, WL.fore * S, [X[0] * s * 0.8 - Z[0] * 0.7, -0.25, X[2] * s * 0.8 - Z[2] * 0.7]),
      dir = norm(vSub(wr, el));
    setBone(g, WB.ARM + k, sh, el, Z);
    // the plate over it stands off, more so when the arm goes up
    const root = vAdd(vAdd(sh, T, 0.7 * S), X, -0.9 * s * S),
      lift = clamp((hand[1] - sh[1]) / (9 * S), -0.1, 0.6);
    setBone(g, WB.PLATE + k, root, vAdd(vAdd(root, X, s * 3.7 * S), T, (-0.5 + 5 * lift) * S), Z);
    setBone(g, WB.FORE + k, el, wr, Z);
    setBone(g, WB.FIST + k, wr, vAdd(wr, norm(vAdd(dir, [0, -0.35, 0])), 2.5 * S), Z);
    if (k === (g.arm || 0)) {
      const c = vAdd(wr, dir, 1.4 * S);
      if (g.mode === 'throw' && c[1] < 3) c[1] = 0.2;
      setBone(g, WB.LOAD, c, vAdd(c, [0, 1, 0], 3 * S), Z);
    }
  }
}
