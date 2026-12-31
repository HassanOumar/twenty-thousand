// ───────── the Serpent: fifty metres of soldiers that swim through the crowd
// Its head runs ahead and the body follows on the same way, up and down, like a train. It leaps in an arc and comes down head first, it
// darts along the ground with its mouth open, and it lays itself round the hero and pulls tight: only a dash gets out. Then it lies there out
// of breath: a ring round its head, and the scales of its neck spring open over the lamp (giants/fight.js). Every phase costs it a piece of its tail.
const SN = 26, // segments
  SL = 1.9, // length of one
  SD = 0.35; // distance of the points of its way
// what is painted on it (giants/giant-ink.js): a body of jade in great scales, a comb of gold, a pale belly
const SERPENTSKIN = {
  body(q) {
    if (q.c > 0 && abs(q.s) < 0.32) return dyed(HUES.pale, HUES.gold, abs(q.s) * 3);
    if (q.c < -0.3) return dyed(HUES.ivory, [0.6, 0.66, 0.55], lick(((q.t * 2) % 1) - 0.5, 0.14, 0.12)); // plates across the belly
    const [e, f] = scaly((q.a / TAU) * 8, q.t * 2, 0.6),
      v = dyed(HUES.jade, HUES.deep, soft(0.35, -0.3, q.c) * 0.7); // darker towards the belly
    return dyed(dyed(v, HUES.mint, soft(0.5, 0.15, f) * 0.45 * soft(-0.2, 0.5, q.c)), HUES.deep, max(e * 0.8, soft(0.6, 1, f) * 0.7));
  },
  head(q) {
    const x = abs(q.x);
    if (q.c < -0.05) return HUES.ivory;
    if (q.t < 0.16) return HUES.gold; // a collar where the mane begins
    if (hypot((x - 1.25) * 0.9, q.y - 2.3) < 0.75) return HUES.soot;
    if (abs(q.y - 1.35 - x * 0.1) < 0.42 && x > 0.45) return HUES.pale; // brows of gold, behind the eyes: it looks forward
    if (q.t > 0.84) return hypot(x - 0.6, q.y - 5) < 0.3 ? HUES.soot : HUES.pale; // the nose
    if (x < 0.4) return HUES.gold;
    return q.c < 0.3 ? HUES.mint : HUES.jade;
  },
  jaw: (q) => (q.c > 0 && abs(q.s) < 0.62 && q.t < 0.88 ? HUES.red : HUES.ivory), // a red mouth between white teeth
  horn: (q) => dyed(HUES.gold, HUES.ivory, soft(0.45, 0.9, q.t)),
  mane: (q) => dyed(HUES.ivory, HUES.mint, lick(sin(q.x * 4 + q.y), 0.25, 0.3) * 0.8),
  fin: (q) => dyed(HUES.gold, HUES.ivory, soft(0.5, 0.9, q.t)),
};
const SB = { HEAD: SN, JAW: SN + 1, HORN: SN + 2, BEARD: SN + 4, FIN: SN + 6 };
giantKinds.serpent = {
  name: 'The Serpent',
  count: 3000,
  hold: 3,
  fight: {
    glows: 'head',
    still: (g) => g.head.v < 0.6,
    drag: (g, x, z) => serpentMove(g, g.head.x + x, g.head.y, g.head.z + z),
    strings: [
      {
        phase: 1,
        blows: [
          ['leap', 1.9],
          ['dart', 1.15],
        ],
      },
      {
        phase: 1,
        blows: [
          ['dart', 1.2],
          ['dart', 0.9],
          ['leap', 1.8],
        ],
      },
      {
        phase: 1,
        blows: [
          ['leap', 1.7],
          ['coil', 3.3],
        ],
      },
      {
        phase: 2,
        blows: [
          ['dart', 0.95],
          ['dart', 0.7],
          ['dart', 1.35],
        ],
      },
      {
        phase: 2,
        blows: [
          ['leap', 1.5],
          ['leap', 1.25],
          ['dart', 0.9],
        ],
      },
      {
        phase: 2,
        blows: [
          ['coil', 2.9],
          ['leap', 1.4],
        ],
      },
      {
        phase: 3,
        blows: [
          ['leap', 1.3],
          ['leap', 1.1],
          ['leap', 1.6],
        ],
      },
      {
        phase: 3,
        blows: [
          ['dart', 0.7],
          ['dart', 0.6],
          ['coil', 2.7],
        ],
      },
    ],
    scars: [[SB.BEARD], [SB.BEARD + 1], [SB.HORN], [SB.HORN + 1]],
    chest: { bone: 2, up: 0.95, r: 1.5 },
    heart: (g) => onBone(g, 2, 0, 0.95 * g.S, 1.35 * g.S),
    core(g) {
      const [x, , z] = this.heart(g);
      return [x, z + 2.6 * g.S, 3.8]; // on the side of the one who looks
    },
    worn(g) {
      // a piece of the tail falls off
      const from = max(9, g.n - 7);
      for (let k = from; k < g.n; k++) {
        g.bones[k].cut = true;
        freeBone(g, k, 0.4, () => [rr(-7, 7), rr(4, 11), rr(-7, 7)]);
      }
      freeBone(g, SB.FIN, 0.4, () => [rr(-7, 7), rr(4, 11), rr(-7, 7)]);
      g.bones[SB.FIN].cut = true;
      g.n = from;
    },
    blows: {
      leap: {
        after: 0.45,
        aim(g, b) {
          Object.assign(b, { r: 4.6 * g.S, track: 6 + g.phase });
          snd.whistle(g.head.x);
        },
        land: (g, b) => thump(g, b.x, b.z, b.r),
      },
      // along the ground, straight at him
      dart: {
        after: 0.3,
        metres: 8,
        aim(g, b) {
          const h = g.head;
          Object.assign(b, { x: h.x, z: h.z, a: atan2(hero.x - h.x, hero.z - h.z), hw: 2.3 * g.S });
          b.len = 6;
          while (b.len < 20 * g.S && abs(h.x + sin(b.a) * (b.len + 2)) < HALF - 3 && abs(h.z + cos(b.a) * (b.len + 2)) < HALF - 3) b.len++;
        },
        land(g, b) {
          for (let l = 3; l < b.len; l += 5) pound(b.x + sin(b.a) * l, b.z + cos(b.a) * l, 2.4 * g.S, 0, 0.3);
          snd.boom(6, b.x);
          weigh(2);
        },
      },
      // a ring round the place where he is now; when it is full it pulls tight
      coil: {
        after: 1.3,
        aim(g, b) {
          const r = (g.n * SL * g.S) / TAU + 0.4;
          Object.assign(b, { x: clamp(hero.x, 12 - HALF, HALF - 12), z: clamp(hero.z, 12 - HALF, HALF - 12), r });
        },
        land: (g, b) => (snd.boom(8, b.x), weigh(3), topple(b.x, b.z, b.r, 1)),
      },
    },
  },
  direct: true,
  rush: 1.15,
  bones(S) {
    const b = [],
      sk = (l) => l.map((k) => [k[0], k[1] * S, k[2] * S, (k[3] || 0) * S]),
      // thick behind the head, a thin neck, a long tail
      R0 = (u) => (u < 0.08 ? 1.15 + u * 3 : u < 0.4 ? 1.4 + sin((u - 0.08) * 9.8) * 0.28 : lerp(1.4, 0.28, ((u - 0.4) / 0.6) ** 1.25)) * S;
    for (let k = 0; k < SN; k++) {
      const a = R0((k + 1) / SN),
        c = R0(k / SN);
      b[k] = {
        part: floor(k / 4) % 2,
        len: SL * S,
        up: -1,
        dense: 0.9 + 0.5 * (k / SN),
        // along the back stands a comb, the belly is light, the back has bands
        tilt: (t, s, q) => (q > 0 && abs(s) < 0.3 ? 1.35 : 0.3),
        tone: (t, s, q) => (q < -0.25 ? 0 : q > 0 && abs(s) < 0.3 ? 1 : k % 3 === 0 ? 1 : 0.5),
        paint: SERPENTSKIN.body,
        skin: [
          [0, a, a],
          [1, c, c],
        ],
      };
    }
    b[SB.HEAD] = {
      part: 3,
      len: 5.6 * S,
      up: -1,
      dense: 1.5,
      tilt: 0.3,
      tone: (t, s, q) => (q > 0.35 ? (t < 0.45 ? 1 : 0.5) : 0),
      paint: SERPENTSKIN.head,
      eyes: [
        [-1.25 * S, 2.3 * S, 1.35 * S],
        [1.25 * S, 2.3 * S, 1.35 * S],
      ],
      skin: sk([
        [0, 1.2, 1.2],
        [0.2, 2.1, 1.65, 0.25],
        [0.42, 1.95, 1.4, 0.3],
        [0.6, 1.25, 0.85, 0.1],
        [0.86, 1.45, 0.85, 0.2],
        [0.96, 0.9, 0.5, 0.15],
        [1, 0.1, 0.1],
      ]),
    };
    b[SB.JAW] = {
      part: 4,
      len: 4.6 * S,
      up: -1,
      dense: 1.2,
      tilt: 0.3,
      tone: 0,
      paint: SERPENTSKIN.jaw,
      skin: sk([
        [0, 1.0, 0.45],
        [0.4, 1.1, 0.45],
        [0.85, 0.95, 0.35],
        [1, 0.1, 0.1],
      ]),
    };
    for (const s of [0, 1]) {
      b[SB.HORN + s] = {
        part: 5,
        len: 5.6 * S,
        up: -1,
        dense: 2,
        tilt: 0.12,
        tone: 0,
        paint: SERPENTSKIN.horn,
        skin: sk([
          [0, 0.55, 0.55],
          [0.5, 0.4, 0.4],
          [1, 0.06, 0.06],
        ]),
      };
      b[SB.BEARD + s] = {
        part: 2,
        len: 4.2 * S,
        up: -1,
        dense: 1.6,
        paint: SERPENTSKIN.mane,
        tilt: 0.7,
        tone: 1,
        skin: sk([
          [0, 0.6, 0.35],
          [0.5, 0.95, 0.35],
          [1, 0.1, 0.1],
        ]),
      };
    }
    b[SB.FIN] = {
      paint: SERPENTSKIN.fin,
      len: 3.2 * S,
      up: -1,
      dense: 1.5,
      tilt: 0.5,
      tone: 1,
      skin: sk([
        [0, 0.25, 0.25],
        [0.5, 0.2, 1.1],
        [1, 0.1, 0.4],
      ]),
    };
    return b;
  },
  start(g) {
    g.n = SN; // segments left
    g.way = [];
    // coiled up: from the outside in, the head in the middle
    const len = SN * SL * g.S + 2,
      a0 = R() * TAU;
    let r = 2.6 * g.S,
      a = a0;
    for (let s = 0; s < len; s += SD) {
      g.way.push([g.x + cos(a) * r, 1.35 * g.S, g.z + sin(a) * r]);
      a += SD / r;
      r += (SD / r) * 0.62 * g.S;
    }
    const p = g.way[0],
      q = g.way[3];
    g.head = { x: p[0], y: p[1], z: p[2], a: atan2(p[0] - q[0], p[2] - q[2]), p: 0, v: 0 }; // head: place, heading, pitch, speed
    g.jaw = 0.1;
    g.cd = 2.5;
    g.r = 9;
    g.tall = 11;
    g.side = R() < 0.5 ? 1 : -1;
  },
  step(g, dt) {
    const S = g.S,
      h = g.head,
      go = (m) => ((g.mode = m), (g.mt = 0), (g.did = 0)),
      dx = hero.x - h.x,
      dz = hero.z - h.z,
      d = hypot(dx, dz) + 0.01;
    let ta = h.a,
      tp = 0, // wanted pitch
      v = 0,
      jaw = 0.12;
    if (g.mode === 'rise') {
      if (g.seated > g.max * 0.8 || g.t > 7.5) {
        go('rear');
        snd.gong(0.6);
      }
    } else if (g.mode === 'rear') {
      // the head goes up out of the coil, looks round and comes down on the hero's side
      v = 7.5 * S;
      tp = g.mt < 1.1 ? 1.35 : g.mt < 1.7 ? 0 : -0.75;
      if (g.mt > 0.9) ta = atan2(dx, dz);
      jaw = g.mt > 0.8 ? 0.75 : 0.1;
      if (g.mt > 1 && !g.did) {
        g.did = 1;
        snd.boom(5, h.x);
      }
      if (g.mt > 1.6 && h.y < 1.8 * S) go('hunt');
      if (g.mt > 4) go('hunt');
    } else if (g.mode === 'hunt') {
      // swims in long curves past the hero
      g.cd -= dt;
      const w = 7.5 + 3 * sin(g.t * 0.7);
      ta = atan2(dx + (dz / d) * w * g.side, dz - (dx / d) * w * g.side) + sin(g.t * 2.3) * 0.75;
      v = (d > 24 ? 12.5 : 8.6) * S;
      tp = clamp((1.3 * S + sin(g.t * 2.1) * 0.9 * S - h.y) * 0.5, -0.7, 0.7);
      if (g.cd <= 0 && hero.alive && winT < 0) {
        if (d > 32) blowNext(Object.assign(g, { beat: 0, string: { blows: [['leap', 1.8]] } }));
        else if (d > 5) beginString(g);
      }
    } else if (g.mode === 'leap') {
      const b = g.blow,
        T0 = b.T * 0.42;
      jaw = 0.8;
      if (g.mt < T0) {
        // draws itself up
        ta = atan2(b.x - h.x, b.z - h.z);
        v = 6 * S;
        tp = 1;
        Object.assign(g, { sx: h.x, sy: h.y, sz: h.z });
      } else {
        const q = min(1, (g.mt - T0) / (b.T - T0));
        if (!b.landed) serpentMove(g, lerp(g.sx, b.x, q), lerp(g.sy, 0.4, q) + 4 * q * (1 - q) * 9.5 * S, lerp(g.sz, b.z, q));
        return serpentAfter(g, dt, b.landed ? 0 : jaw);
      }
    } else if (g.mode === 'dart') {
      const b = g.blow,
        q = clamp((g.mt - b.T + 0.2) / 0.2, 0, 1);
      jaw = 1;
      if (!q) {
        // the neck goes back and up like a bow, the mouth opens
        ta = b.a;
        v = 2.2 * S;
        tp = h.y < 4.5 * S ? 1.2 : 0;
        Object.assign(g, { sx: h.x, sy: h.y, sz: h.z });
      } else {
        const l = b.len - 1.5;
        h.a = b.a;
        h.p *= 0.6;
        serpentMove(g, lerp(g.sx, b.x + sin(b.a) * l, q), lerp(g.sy, 1.3 * S, min(1, q * 2)), lerp(g.sz, b.z + cos(b.a) * l, q));
        return serpentAfter(g, dt, q < 1 ? 1 : 0.1);
      }
    } else if (g.mode === 'coil') {
      // a ring round the hero, faster and faster; then it pulls tight
      const b = g.blow,
        a = atan2(h.x - b.x, h.z - b.z),
        off = hypot(h.x - b.x, h.z - b.z) - b.r;
      if (!b.landed) {
        ta = a + (PI / 2) * g.side - clamp(off * 0.25, -1.1, 1.1) * -g.side;
        v = (48 / b.T) * S;
        tp = clamp((1.4 * S - h.y) * 0.4, -0.6, 0.6);
      } else {
        const k = 1 - dt * 0.55;
        for (const w of g.way) {
          w[0] = b.x + (w[0] - b.x) * k;
          w[2] = b.z + (w[2] - b.z) * k;
        }
        h.x = g.way[0][0];
        h.z = g.way[0][2];
        v = 3 * S;
        ta = a + (PI / 2) * g.side;
      }
    } else if (g.mode === 'rest') {
      // out of breath: the head lies on the ground, the mouth open
      v = 0; // it stays where its circle is lit: creeping on, it once took the circle under a roof
      tp = clamp((1 * S - h.y) * 0.6, -0.8, 0.3);
      jaw = 0.5 + sin(g.mt * 8) * 0.2;
      slacken(g, dt);
      if (g.mt > (firstNight() ? 4.4 : 3.6) + 0.5 * g.weak) {
        go('hunt');
        g.side *= -1;
        g.cd = wrath(g, 0.5, 1.2);
      }
    } else if (g.mode === 'kneel') {
      // it writhes, then the neck arches up out of the ground and lies open
      jaw = 0.9;
      if (!g.did && g.mt < 0.4) for (const w of g.way) w[0] += sin(clk * 30 + w[2]) * 0.06;
      for (let k = 2; k < 28; k++) {
        const w = g.way[k],
          y = (1.1 + 1.7 * sin(((k - 2) / 26) * PI)) * S;
        w[1] += (y - w[1]) * min(1, dt * 7);
      }
      h.y += (0.9 * S - h.y) * min(1, dt * 6);
      h.p *= 0.9;
      if (g.mt > 0.45 && !g.did) {
        g.did = 1;
        snd.boom(6, h.x);
        openHeart(g);
      }
      return serpentAfter(g, dt, jaw);
    } else if (g.mode === 'stagger' || g.mode === 'up') {
      // away from him, the head high
      if (!g.did) {
        g.did = 1;
        if (g.mode === 'stagger') for (const k of [0, 1, 2]) blowBone(g, k, 0.7, 12);
        else throwOff(g, 7 * S, 5);
      }
      v = 13 * S;
      ta = atan2(-dx, -dz);
      tp = clamp((2.5 * S - h.y) * 0.5, -0.7, 0.9);
      jaw = 0.9;
      if (g.mt > 1.2) {
        go('hunt');
        g.cd = 0.4;
      }
    } else if (g.mode === 'rage') {
      // the head goes straight up, higher than ever, and screams
      v = g.mt < 1.3 ? 8 * S : 1;
      tp = g.mt < 1.3 ? 1.4 : 0;
      ta = g.mt < 0.6 ? h.a : atan2(dx, dz);
      jaw = 1;
      if (g.mt > 1 && !g.did) {
        g.did = 1;
        throwOff(g, 15 * S, 8);
        snd.gong(0.5);
        snd.boom(9, h.x);
      }
      if (g.mt > 2.3) {
        go('hunt');
        g.cd = 0.3;
      }
    }
    // keep inside
    const lim = HALF - 6;
    if (abs(h.x) > lim || abs(h.z) > lim) ta = atan2(-h.x, -h.z);
    const turn = (g.mode === 'coil' ? 4 : g.mode === 'up' || g.mode === 'stagger' ? 3.5 : g.mode === 'leap' ? 3 : 1.7) * dt;
    h.a = turnTo(h.a, ta, turn);
    h.p += (tp - h.p) * (1 - exp(-5 * dt));
    h.v += (v - h.v) * (1 - exp(-5 * dt));
    const m = h.v * dt,
      c = cos(h.p);
    serpentMove(
      g,
      clamp(h.x + sin(h.a) * c * m, -HALF + 3, HALF - 3),
      max(0.9 * S, h.y + sin(h.p) * m),
      clamp(h.z + cos(h.a) * c * m, -HALF + 3, HALF - 3),
    );
    // what is up in the air comes down by and by
    for (const w of g.way) if (w[1] > 1.2 * S) w[1] -= dt * (g.mode === 'rear' || g.mode === 'rage' ? 0.4 : 2.2);
    serpentAfter(g, dt, jaw);
  },
  pose: serpentPose,
  caught: (g, d) => caughtResting(g, d),
  ringed: (g, what) => ringedResting(g, what),
  // it comes apart from the head to the tail
  fall(g) {
    g.fall = { t: 0, k: -1 };
  },
  stepFall(g, dt) {
    const f = g.fall;
    f.t += dt;
    const want = min(g.n, floor(f.t / 0.055));
    while (f.k < want) {
      const kk = f.k++,
        list = kk < 0 ? [SB.HEAD, SB.JAW, SB.HORN, SB.HORN + 1, SB.BEARD, SB.BEARD + 1] : [kk, ...(kk === g.n - 1 ? [SB.FIN] : [])];
      for (const b of list) {
        const o = (g.bone0 + b) * 16;
        freeBone(g, b, 0.35, (i) => [(px[i] - boneM[o]) * 3 + rr(-4, 4), rr(3, 9), (pz[i] - boneM[o + 2]) * 3 + rr(-4, 4)]);
        if (kk % 3 === 0) {
          pound(boneM[o], boneM[o + 2], 3, 0, 0.15);
          gems.push({ x: boneM[o], z: boneM[o + 2], y: 1, v: max(2, need * 0.16), s: 2, g: 0, vx: rr(-5, 5), vz: rr(-5, 5), t: 0 });
        }
      }
      if (kk < 0) {
        weigh(3);
        snd.boom(8, g.x);
      }
    }
    if (f.k >= g.n && !g.gone) {
      g.gone = true;
      emit('giantfall', g);
      snd.gong(0.45);
      for (let i = 0; i < nA; i++)
        if (st[i] === 2 && gSlot[i] >= 0 && sGiant[gSlot[i]] === g.no) gMode[i] === COME ? freeSoldier(i) : letGo(i, 0, 1, 0, false);
    }
  },
};
// Out of breath it lies in soft bends: every sharp corner gives way, and a slow wave runs through it
function slacken(g, dt) {
  const w = g.way,
    N = 7,
    q = min(1, dt * 2.6),
    e = min(1, g.mt * 1.5) * dt * 1.7 * g.S;
  for (let k = N; k < w.length - N; k++) {
    const a = w[k - N],
      b = w[k + N],
      l = hypot(b[0] - a[0], b[2] - a[2]) + 0.01,
      s = sin(k * 0.13 - g.mt * 1.6) * min(1, (k - N) / 14) * e;
    w[k][0] += ((a[0] + b[0]) / 2 - w[k][0]) * q + ((b[2] - a[2]) / l) * s;
    w[k][2] += ((a[2] + b[2]) / 2 - w[k][2]) * q - ((b[0] - a[0]) / l) * s;
  }
  // and stays as long as it is
  for (let k = 1; k < w.length; k++) {
    const a = w[k - 1],
      b = w[k],
      f = SD / (hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) + 1e-4);
    for (let n = 0; n < 3; n++) b[n] = a[n] + (b[n] - a[n]) * f;
  }
}
function serpentMove(g, x, y, z) {
  const h = g.head,
    m = hypot(x - h.x, y - h.y, z - h.z);
  if (m > 1e-4) h.p = lerp(h.p, Math.asin(clamp((y - h.y) / m, -1, 1)), g.mode === 'leap' ? 0.35 : 0);
  if (g.mode === 'leap' && hypot(x - h.x, z - h.z) > 1e-4) h.a = atan2(x - h.x, z - h.z);
  h.x = x;
  h.y = y;
  h.z = z;
  // the way behind the head: a point every SD metres
  for (;;) {
    const p = g.way[0],
      l = hypot(x - p[0], y - p[1], z - p[2]);
    if (l < SD) break;
    const q = SD / l;
    g.way.unshift([p[0] + (x - p[0]) * q, p[1] + (y - p[1]) * q, p[2] + (z - p[2]) * q]);
    g.way.pop();
  }
}
// what the body does to those it meets
function serpentAfter(g, dt, jaw) {
  const S = g.S,
    h = g.head;
  g.jaw += (jaw - g.jaw) * (1 - exp(-9 * dt));
  g.x = h.x;
  g.z = h.z;
  g.marks = g.mode === 'rest' ? [[h.x, h.z, 3 * S]] : [];
  if (g.mode === 'rise' || g.mode === 'kneel') return;
  if (h.y < 3 * S) {
    touchHero(h.x, h.z, 1.9 * S);
    near(h.x + sin(h.a) * 1.5, h.z + cos(h.a) * 1.5, 2.4 * S, (i, dx, dz, d) => {
      if (st[i] === 2) return;
      if (!st[i]) rouse(i);
      vx[i] += (dx / d) * 2.4;
      vz[i] += (dz / d) * 2.4;
      if (py[i] <= 0 && R() < 0.2) vy[i] = rr(2, 6);
    });
  }
  // the bow wave: a few segments a step
  for (let k = tick % 4; k < g.n; k += 4) {
    const o = (g.bone0 + k) * 16,
      x = boneM[o],
      z = boneM[o + 2];
    if (boneM[o + 1] > 2.6 * S) continue;
    near(x, z, 1.9 * S, (i, dx, dz, d) => {
      if (st[i] !== 1) return;
      vx[i] += (dx / d) * 3;
      vz[i] += (dz / d) * 3;
    });
  }
  if (g.mode === 'rest') return; // its coils must not hold whoever stands between them
  for (let k = 1; k < g.n; k++) {
    const o = (g.bone0 + k) * 16;
    if (boneM[o + 1] < 2.6 * S && touchHero(boneM[o] + boneM[o + 6], boneM[o + 2] + boneM[o + 8], 1.5 * S)) break;
  }
}
function serpentPose(g) {
  const S = g.S,
    h = g.head,
    w = g.way;
  // joint k lies k segments behind the neck
  const at = (s) => {
    const q = clamp(s / SD, 0, w.length - 1.01),
      i = q | 0,
      f = q - i,
      a = w[i],
      b = w[i + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  };
  const lead = hypot(h.x - w[0][0], h.y - w[0][1], h.z - w[0][2]),
    c = cos(h.p),
    F = [sin(h.a) * c, sin(h.p), cos(h.a) * c];
  let up = [0, 1, 0],
    front = [h.x, h.y, h.z];
  const wob = (k) => sin(g.t * 5 - k * 0.55) * 0.35 * S; // muscles that run down the body
  for (let k = 0; k < SN; k++) {
    const back = k < g.n ? at((k + 1) * SL * S - lead) : front,
      y = norm(vSub(front, back));
    if (k < g.n) {
      up = norm(vAdd(vAdd(up, y, -dot(up, y)), [0, 1, 0], 0.12));
      const B = back.slice();
      if (B[1] < 2.2 * S) B[1] = max(0.5 * S, B[1] + wob(k + 1));
      setBone(g, k, B, front, up);
      front = B;
    }
  }
  setBone(g, SB.FIN, front, vAdd(front, norm(vAdd(vSub(front, at((g.n - 1) * SL * S - lead)), [0, 1.2, 0])), 3.2 * S), [0, 1, 0]);
  const n0 = [h.x, h.y, h.z],
    U = norm(vAdd([0, 1, 0], F, -F[1])),
    X = cross(F, U), // to its left or right, both sides are alike
    nose = vAdd(n0, F, 5.3 * S);
  setBone(g, SB.HEAD, vAdd(n0, F, -0.3 * S), nose, U);
  const jd = norm(vAdd(F, U, -0.15 - g.jaw));
  setBone(g, SB.JAW, vAdd(vAdd(n0, F, 0.6 * S), U, -0.95 * S), vAdd(vAdd(vAdd(n0, F, 0.6 * S), U, -0.95 * S), jd, 4.6 * S), U);
  for (const s of [0, 1]) {
    const q = s ? 1 : -1,
      root = vAdd(vAdd(vAdd(n0, F, 1.1 * S), U, 1.6 * S), X, q * 0.95 * S);
    setBone(g, SB.HORN + s, root, vAdd(root, norm(vAdd(vAdd(vAdd([0, 0, 0], F, -1), U, 0.75), X, q * 0.75)), 5.6 * S), U);
    const br = vAdd(vAdd(vAdd(n0, F, 0.4 * S), U, -0.3 * S), X, q * 1.7 * S);
    setBone(g, SB.BEARD + s, br, vAdd(br, norm(vAdd(vAdd(vAdd([0, 0, 0], F, -1), X, q * (1.1 + 0.25 * sin(g.t * 7 + s))), U, 0.25)), 4.2 * S), U);
  }
}
