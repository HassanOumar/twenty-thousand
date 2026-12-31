// ───────── the Hand of the Emperor: six thousand soldiers reach out of the ground
// It slides about under the ground and strikes in strings: it slams down flat, flicks a row of soldiers down a lane, closes round the place
// where the hero stands and hurls what it has caught, and later it hammers with the fist. Then it hangs there tired: a ring round the wrist, where
// it comes out of the ground, and it falls over on its back. The lamp lies in the open palm (giants/fight.js). Every phase breaks two fingers off.
const HB = { FORE: 0, CUFF: 1, PALM: 2, FING: 3, THUMB: 15, LOAD: 18 }; // four fingers with three bones each, the thumb has three
// what is painted on it (giants/giant-ink.js): cold pale skin with dark folds, sheaths of gold on the nails, and over the back of the hand a plate of the Emperor's armour
const HANDSKIN = {
  arm: () => HUES.bone,
  sleeve(q) {
    if (q.t > 0.82) return HUES.pale;
    const cloud = sin(q.t * 9) * cos(q.a * 3);
    return cloud > 0.62 ? HUES.gold : HUES.lack;
  },
  palm(q) {
    if (q.c > 0) return dyed(HUES.bone, HUES.pall, max(lick(q.y - 3.2 - 0.25 * q.x, 0.22, 0.14), lick(q.y - 5 + 0.18 * q.x, 0.2, 0.14)));
    const d = hypot(q.x, (q.y - 3.4) * 0.95);
    return d < 0.95 ? HUES.pale : d < 2.2 ? HUES.lack : d < 2.75 ? HUES.gold : dyed(HUES.bone, HUES.pall, soft(3, 4.6, abs(q.x)) * 0.6);
  },
  finger: (q) => dyed(HUES.bone, HUES.pall, max(soft(0.2, 0.04, q.t), soft(0.86, 0.98, q.t)) * 0.9),
  ring: (q) => (q.t > 0.3 && q.t < 0.68 ? HUES.pale : HANDSKIN.finger(q)),
  nail: (q) => (q.t > 0.36 ? dyed(HUES.gold, HUES.pale, soft(0.4, 0.8, q.t)) : HUES.bone),
};
const HF = [
    // sideways on the knuckles, lengths of the three bones, how thick
    [-4.0, 4.3, 3.2, 2.7, 0.95],
    [-1.35, 4.8, 3.6, 3.0, 1.0],
    [1.35, 4.5, 3.4, 2.8, 0.95],
    [3.9, 3.5, 2.6, 2.3, 0.8],
  ],
  HP = 7.4, // the palm
  HA = 8; // the arm
giantKinds.hand = {
  name: "The Emperor's Hand",
  count: 6000,
  hold: 3,
  cold: true,
  fight: {
    glows: 'hand',
    strings: [
      {
        phase: 1,
        blows: [
          ['slam', 1.6],
          ['flick', 1.4],
        ],
      },
      {
        phase: 1,
        blows: [
          ['flick', 1.35],
          ['flick', 1.05],
        ],
      },
      {
        phase: 1,
        blows: [
          ['grab', 1.6],
          ['rain', 1.9],
        ],
      },
      {
        phase: 2,
        blows: [
          ['fist', 1.05],
          ['fist', 0.8],
          ['slam', 1.6],
        ],
      },
      {
        phase: 2,
        blows: [
          ['grab', 1.3],
          ['rain', 1.7],
          ['fist', 0.9],
        ],
      },
      {
        phase: 2,
        blows: [
          ['slam', 1.25],
          ['flick', 1],
        ],
      },
      {
        phase: 3,
        blows: [
          ['fist', 0.85],
          ['fist', 0.65],
          ['fist', 1.5],
        ],
      },
      {
        phase: 3,
        blows: [
          ['flick', 0.9],
          ['grab', 1.2],
          ['slam', 1.5],
        ],
      },
    ],
    scars: [[HB.CUFF]],
    chest: { bone: HB.PALM, up: HP * 0.55, r: 2.4 },
    heart: (g) => onBone(g, HB.PALM, 0, HP * 0.55 * g.S, 1.7 * g.S),
    core(g) {
      const [x, , z] = this.heart(g);
      return [x, z + 3.5 * g.S, 4.2]; // on the side of the one who looks
    },
    worn(g) {
      // fingers break off: the little one and the next, then two more
      for (let n = 0; n < 2 && g.fingers > 0; n++) {
        g.fingers--;
        for (let j = 0; j < 3; j++) {
          const b = HB.FING + g.fingers * 3 + j,
            o = (g.bone0 + b) * 16;
          g.bones[b].cut = true;
          freeBone(g, b, 0.35, (i) => [(px[i] - boneM[o]) * 2 + rr(-6, 6), rr(3, 10), (pz[i] - boneM[o + 2]) * 2 + rr(-6, 6)]);
        }
      }
    },
    blows: {
      slam: {
        after: 0.7,
        aim: (g, b) => handAim(g, b, 5.8, 15, 5 + g.phase),
        land(g, b) {
          thump(g, b.x, b.z, b.r, 1.3);
          rings.push({ x: b.x, z: b.z, r: 5, max: 20 * g.S, v: 14, d: 16, mine: false, hit: 0 });
        },
      },
      fist: {
        after: 0.35,
        aim: (g, b) => handAim(g, b, 4.2, 14, 5 + g.phase),
        land: (g, b) => thump(g, b.x, b.z, b.r, 0.9),
      },
      grab: {
        metres: 12,
        after: 0.4,
        aim: (g, b) => handAim(g, b, 4.4, 17, 7),
        land(g, b) {
          thump(g, b.x, b.z, b.r, 0.5);
          recruit(g, g.extra0, g.slot0 + g.slots, [b.x, b.z]);
        },
      },
      // what it has caught flies
      rain: {
        dmg: 20,
        metres: 2.5,
        after: 0.3,
        aim: (g, b) => Object.assign(b, { r: 4 * g.S, track: 9, lock: 0.9 }),
        land: (g, b) => (pound(b.x, b.z, b.r, 0, 0.35), snd.boom(4, b.x)),
      },
      // the blow runs down the lane, see `step`
      flick: {
        aim(g, b) {
          const a = atan2(hero.x - g.x, hero.z - g.z);
          Object.assign(b, { x: g.x + sin(a) * 6 * g.S, z: g.z + cos(a) * 6 * g.S, a, len: 30 * g.S, hw: 2.6 * g.S, run: 0 });
        },
        under: () => false,
        land: (g) => (snd.boom(5, g.x), snd.whistle(g.x)),
        done: (g, b) => b.run >= b.len,
      },
    },
  },
  rears: true,
  rush: 1.25,
  climb: 9.5,
  far: 82,
  bones(S) {
    const b = [],
      sk = (l) => l.map((k) => [k[0], k[1] * S, k[2] * S, (k[3] || 0) * S]);
    b[HB.FORE] = {
      part: 3,
      len: HA * S,
      up: -1,
      tilt: 0.25,
      tone: 0.5,
      paint: HANDSKIN.arm,
      skin: sk([
        [0, 2.6, 2.3],
        [0.5, 2.2, 1.8],
        [0.85, 1.75, 1.35],
        [1, 1.9, 1.4],
      ]),
    };
    // the sleeve: black with a light hem
    b[HB.CUFF] = {
      part: 4,
      len: 5.2 * S,
      up: HB.FORE,
      at: 0.55,
      head: -1,
      tilt: 0.3,
      tone: (t) => (t > 0.84 ? 0 : 1),
      paint: HANDSKIN.sleeve,
      skin: sk([
        [0, 2.4, 2.0],
        [0.35, 3.0, 2.7],
        [0.85, 4.3, 4.0],
        [0.92, 4.5, 4.2],
        [1, 4.2, 3.9],
      ]),
    };
    b[HB.PALM] = {
      part: 0,
      len: HP * S,
      up: HB.FORE,
      tilt: 0.25,
      dense: 1.15,
      tone: (t, s, c) => (c > 0 ? 0 : 0.5),
      paint: HANDSKIN.palm,
      skin: sk([
        [0, 1.8, 1.3],
        [0.2, 2.9, 1.5, 0.1],
        [0.6, 4.4, 1.35, 0.05],
        [0.92, 4.9, 1.1],
        [1, 4.6, 0.6],
      ]),
    };
    HF.forEach((f, q) => {
      for (let j = 0; j < 3; j++) {
        const r = f[4] * (1 - j * 0.12);
        b[HB.FING + q * 3 + j] = {
          part: 1 + (q % 2),
          len: f[1 + j] * S,
          up: j ? HB.FING + q * 3 + j - 1 : HB.PALM,
          tilt: j === 2 ? (t) => (t > 0.8 ? 0.9 : 0.25) : 0.25,
          // light nails, dark joints
          tone: (t, s, c) => (j === 2 && t > 0.55 && c < 0 ? 0 : t > 0.86 || (t < 0.12 && j) ? 1 : c > 0.2 ? 0 : 0.5),
          paint: j === 2 ? HANDSKIN.nail : q === 1 && !j ? HANDSKIN.ring : HANDSKIN.finger,
          dense: 1.1,
          skin: sk(
            j === 2
              ? [
                  [0, r, r],
                  [0.6, r * 0.92, r * 0.9],
                  [0.9, r * 0.6, r * 0.55],
                  [1, 0.1, 0.1],
                ]
              : [
                  [0, r * 1.05, r * 1.05],
                  [0.5, r * 0.9, r * 0.9],
                  [1, r * 1.08, r * 1.05],
                ],
          ),
        };
      }
    });
    [
      [4.2, 1.45],
      [3.4, 1.05],
      [2.8, 0.9],
    ].forEach(([l, r], j) => {
      b[HB.THUMB + j] = {
        part: 3,
        len: l * S,
        up: j ? HB.THUMB + j - 1 : HB.PALM,
        at: j ? 1 : 0.3,
        tilt: 0.25,
        tone: (t, s, c) => (j === 2 && t > 0.5 && c < 0 ? 0 : c > 0.2 ? 0 : 0.5),
        paint: j === 2 ? HANDSKIN.nail : HANDSKIN.finger,
        skin: sk(
          j === 2
            ? [
                [0, r, r],
                [0.6, r * 0.95, r * 0.9],
                [1, 0.1, 0.1],
              ]
            : [
                [0, r, r],
                [1, r * 0.85, r * 0.85],
              ],
        ),
      };
    });
    b[HB.LOAD] = {
      len: 3.4 * S,
      up: -1,
      extra: 150,
      tilt: 1,
      skin: sk([
        [0, 0.1, 0.1],
        [0.25, 1.5, 1.5],
        [0.6, 1.7, 1.7],
        [0.9, 1, 1],
        [1, 0.1, 0.1],
      ]),
    };
    return b;
  },
  start(g) {
    // wrist: right, up, forward; pitch (0 fingers up, 1.57 forward with the palm down), roll, yaw; how far each finger is bent (0 to 1.6); thumb; spread
    g.p = new Pose([0, 4, 0, 0.25, 0, 0, 1.5, 1.5, 1.5, 1.5, 1.2, 0]);
    g.tall = 27;
    g.r = 5;
    g.cd = 1.5;
    g.vx = g.vz = 0;
    g.fingers = 4;
  },
  step(g, dt) {
    const S = g.S,
      p = g.p.to,
      dx = hero.x - g.x,
      dz = hero.z - g.z,
      d = hypot(dx, dz) + 0.01,
      go = (m) => ((g.mode = m), (g.mt = 0), (g.did = 0));
    let k = 40,
      c = 10,
      want = null, // where the arm slides to
      v = 5.5 * S;
    const bent = (a, b2 = a, c2 = a, d2 = a, t = a) => {
      p[6] = a;
      p[7] = b2;
      p[8] = c2;
      p[9] = d2;
      p[10] = t;
    };
    const idle = () => {
      // hovers palm down and drums with its fingers
      p[0] = sin(g.t * 0.9) * 1.2;
      p[1] = 7.6 + sin(g.t * 1.7) * 0.4;
      p[2] = 1.5;
      p[3] = 1.38;
      p[4] = sin(g.t * 0.8) * 0.12;
      p[5] = 0;
      p[11] = 1;
      const w = (q) => 0.2 + 0.42 * max(0, sin(g.t * 5 - q * 0.8));
      bent(w(0), w(1), w(2), w(3), 0.25);
    };
    if (g.mode !== 'fall') g.a = turnTo(g.a, atan2(dx, dz), dt * (g.mode === 'glide' ? 1.6 : 0));
    if (g.mode === 'rise') {
      // a fist that pushes itself up
      p[1] = 4 + 4 * (g.seated / g.max);
      if (g.seated > g.max * 0.75 || g.t > 9) {
        go('open');
        snd.gong(0.55);
      }
    } else if (g.mode === 'open') {
      // the fingers open, one after the other
      idle();
      p[1] = 9.5;
      p[2] = -2;
      p[3] = -0.42;
      p[11] = 1.3;
      const o = (q) => (g.mt > 0.5 + q * 0.3 ? 0.03 : 1.5);
      bent(o(3), o(2), o(1), o(0), o(4));
      k = 50;
      if (g.mt > 3) go('glide');
    } else if (g.mode === 'glide') {
      idle();
      g.cd -= dt;
      // keeps about eleven metres away
      if (d > 13 * S || d < 9 * S) want = [hero.x - (dx / d) * 11 * S, hero.z - (dz / d) * 11 * S];
      if (g.cd <= 0 && hero.alive && winT < 0) {
        if (d > 22 * S) blowNext(Object.assign(g, { beat: 0, string: { blows: [['flick', 1.4]] } }));
        else beginString(g);
      }
    } else if (g.mode === 'slam' || g.mode === 'fist') {
      const b = g.blow,
        fist = g.mode === 'fist',
        far = hypot(b.x - g.x, b.z - g.z) / S;
      if (!b.landed) g.a = turnTo(g.a, atan2(b.x - g.x, b.z - g.z), dt * 5);
      if (!b.landed && b.wait > 0.22) {
        idle();
        p[1] = 9 + 4.5 * ease(g.mt / (b.T * 0.6));
        p[2] = -3.5 + far * 0.1;
        p[3] = -0.45;
        p[11] = fist ? 0.4 : 1.4;
        bent(fist ? 1.5 : 0);
      } else {
        // flat on the ground, with everything it has
        p[0] = 0;
        p[1] = fist ? 3 : 1.7;
        p[2] = far - (fist ? 5 : 6.5);
        p[3] = 1.52;
        p[4] = 0;
        p[11] = fist ? 0.4 : 1.3;
        bent(fist ? 1.5 : 0.02);
        k = 230;
        c = 24;
      }
    } else if (g.mode === 'grab') {
      const b = g.blow,
        far = clamp(hypot(b.x - g.x, b.z - g.z) / S, 4, 17);
      if (!b.landed) g.a = turnTo(g.a, atan2(b.x - g.x, b.z - g.z), dt * 4);
      p[0] = 0;
      p[4] = 0;
      p[2] = far - 1;
      p[3] = 2.75;
      if (!b.landed && b.wait > 0.2) {
        p[1] = 16;
        p[11] = 1.3;
        bent(0.38);
      } else {
        p[1] = 11.5;
        p[11] = 0.8;
        bent(b.landed ? 0.95 : 0.35);
        k = 210;
        c = 23;
      }
    } else if (g.mode === 'rain') {
      const b = g.blow;
      p[0] = 0;
      if (b.wait > 0.95) {
        // up with it, and back
        p[1] = 15;
        p[2] = -4;
        p[3] = 0.2;
        bent(1.15);
        k = 45;
      } else {
        p[1] = 13;
        p[2] = 6;
        p[3] = 1.2;
        bent(0.1);
        k = 150;
        c = 19;
        if (!g.did && b.wait < 0.85) {
          g.did = 1;
          for (let q = g.extra0; q < g.slot0 + g.slots; q++) {
            const i = sWho[q];
            if (i < 0 || i >= nA || st[i] !== 2 || gSlot[i] !== q) continue;
            const T = max(0.3, b.wait) + rr(-0.07, 0.07),
              a = R() * TAU,
              e = sqrt(R()) * 3.4 * S;
            letGo(i, (b.x + cos(a) * e - px[i]) / T, -py[i] / T + 12 * T, (b.z + sin(a) * e - pz[i]) / T, false);
          }
          snd.whistle(g.x);
        }
      }
    } else if (g.mode === 'flick') {
      const b = g.blow;
      p[0] = 0;
      p[1] = 4.2;
      p[2] = 0.5;
      p[3] = 1.15;
      p[4] = 0;
      p[11] = 0.3;
      if (!b.landed) {
        // the thumb holds the finger back; it trembles
        g.a = turnTo(g.a, b.a, dt * 8);
        bent(0.5, 1.45 + sin(g.mt * 60) * 0.03 * g.mt, 1.2, 1.3, 1.3);
      } else {
        bent(0.4, -0.12, 0.8, 0.9, 0.3);
        k = 420;
        c = 30;
        // the blow runs down the lane and takes everybody along
        b.run += 48 * dt;
        const s = sin(b.a),
          co = cos(b.a),
          x = b.x + s * b.run,
          z = b.z + co * b.run;
        near(x, z, 2.8 * S, (i) => {
          if (st[i] === 2) return;
          if (!st[i]) rouse(i);
          if (R() < 0.3) return die(i, s * 14, co * 14, 7);
          vx[i] = s * rr(16, 30) + rr(-3, 3);
          vz[i] = co * rr(16, 30) + rr(-3, 3);
          vy[i] = rr(4, 9);
        });
        puff(x, 0.6, z, s * 6, 1, co * 6, 1.8, 0.7, 0.5, 0.42, 0.34, 0.4);
        if (hypot(hero.x - x, hero.z - z) < 2.8 * S && underBlow(b)) blowMeets(g, b, x - s * 3, z - co * 3);
        if (b.run >= b.len && b.through && b.last) kneelGiant(g, 0, false);
      }
    } else if (g.mode === 'rest') {
      // tired: the hand hangs over the wrist, the arm stands still
      p[0] = sin(g.mt * 2) * 0.4;
      p[1] = 8;
      p[2] = 1.5;
      p[3] = 1.9 + sin(g.mt * 3) * 0.08;
      p[4] = 0;
      p[11] = 0.25;
      bent(0.5, 0.55, 0.6, 0.65, 0.5);
      k = 26;
      // as long as one needs to run round his circle: about 8 m a second
      if (g.mt > 3.2 + 1.2 * g.S + (firstNight() ? 0.4 : 0) + 0.5 * g.weak) {
        go('glide');
        g.cd = wrath(g, 0.5, 1.2);
      }
    } else if (g.mode === 'kneel') {
      // it falls over on its back: the palm is open to the sky
      p[0] = 0;
      p[1] = 2.2;
      p[2] = 5;
      p[3] = 1.5;
      p[4] = PI;
      p[11] = 1.2;
      bent(0.35 + 0.08 * sin(g.mt * 5) + 0.5 * g.beaten);
      k = g.mt < 0.5 ? 100 : 40;
      if (g.mt > 0.6 && !g.did) {
        g.did = 1;
        pound(g.x + sin(g.a) * 9 * S, g.z + cos(g.a) * 9 * S, 5 * S, 0, 0.3);
        snd.boom(6, g.x);
        openHeart(g);
      }
    } else if (g.mode === 'stagger' || g.mode === 'up' || g.mode === 'rage') {
      // it rears up and spreads what fingers it still has
      const angry = g.mode === 'rage';
      idle();
      p[1] = angry && g.mt > 0.8 ? 14 : 9;
      p[2] = -2;
      p[3] = -0.3;
      p[11] = 1.5;
      bent(angry && g.mt < 0.8 ? 1.5 : 0.02);
      k = 80;
      if (!g.did && g.mt > (angry ? 0.9 : 0.35)) {
        g.did = 1;
        if (g.mode === 'stagger') {
          blowBone(g, HB.CUFF, 0.8, 12);
          snd.boom(4, g.x);
        } else throwOff(g, (angry ? 16 : 9) * S, angry ? 8 : 5);
        if (angry) snd.gong(0.5);
      }
      if (g.mt > (angry ? 2.2 : 1.2)) {
        go('glide');
        g.cd = 0.3;
      }
    } else if (g.mode === 'fall') {
      p[1] = 11;
      p[3] = -0.1;
      p[11] = 1;
      bent(0.1 + 0.3 * abs(sin(g.mt * 9)));
    }
    // sliding under the ground pushes up a bow wave
    let sx = 0,
      sz = 0;
    if (want) {
      const x = want[0] - g.x,
        z = want[1] - g.z,
        l = hypot(x, z) + 0.01,
        q = min(v, l * 2);
      sx = (x / l) * q;
      sz = (z / l) * q;
    }
    const q = 1 - exp(-3 * dt),
      lim = HALF - 8;
    g.vx += (sx - g.vx) * q;
    g.vz += (sz - g.vz) * q;
    g.x = clamp(g.x + g.vx * dt, -lim, lim);
    g.z = clamp(g.z + g.vz * dt, -lim, lim);
    const sp2 = hypot(g.vx, g.vz);
    near(g.x, g.z, 3.6 * S, (i, ex, ez, e) => {
      if (st[i] === 2) return;
      if (!st[i]) rouse(i);
      const f = (3.6 * S - e) * 4;
      vx[i] += (ex / e) * f;
      vz[i] += (ez / e) * f;
      if (sp2 > 2 && py[i] <= 0 && R() < 0.1) vy[i] = rr(3, 7);
    });
    if (sp2 > 2 && tick % 5 === 0) puff(g.x + g.vx * 0.4 + rr(-2, 2), 0.3, g.z + g.vz * 0.4 + rr(-2, 2), 0, 1, 0, 1.7, 0.9, 0.5, 0.42, 0.34, 0.3);
    if (g.mode !== 'rise') touchHero(g.x, g.z, 3.1 * S);
    g.marks = g.mode === 'rest' ? [[g.x, g.z, 4 * S]] : [];
    g.p.step(dt, k, c);
  },
  pose: handPose,
  caught: (g, d) => caughtResting(g, d),
  ringed: (g, what) => ringedResting(g, what),
};
// a place for the hand: it follows the hero as far as it reaches
function handAim(g, b, r, far, track) {
  Object.assign(b, { r: r * g.S, track, goal: () => reachOf(g, far, 8) });
  [b.x, b.z] = b.goal();
}
function handPose(g) {
  const S = g.S * lerp(g.sink, 1, 0.5),
    x = g.p.x,
    F = [sin(g.a), 0, cos(g.a)],
    Q = [cos(g.a), 0, -sin(g.a)],
    B = [g.x, 0, g.z],
    W0 = vAdd(vAdd(vAdd(B, Q, x[0] * S), F, x[2] * S), [0, 1, 0], max(1.3, x[1]) * S),
    c = cos(x[3]),
    s = sin(x[3]);
  // the arm stretches as far as it must; its foot stays in the ground
  const root = vAdd(vAdd(B, F, clamp(x[2] * 0.25, -1.5, 3) * S), [0, 1, 0], -0.6 * S);
  setBone(g, HB.FORE, root, W0, F);
  const AD = norm(vSub(W0, root));
  setBone(g, HB.CUFF, vAdd(root, AD, min(6.2 * S, vLen(vSub(W0, root)) * 0.8)), vAdd(root, [0, 1, 0], 0.4 * S), F);
  // the frame of the hand: along the fingers, out of the palm, sideways
  let D = [F[0] * s, c, F[2] * s],
    N = [F[0] * c, -s, F[2] * c],
    L = cross(D, N);
  if (x[4]) {
    const cr = cos(x[4]),
      sr = sin(x[4]),
      n2 = vAdd([N[0] * cr, N[1] * cr, N[2] * cr], L, sr);
    L = vAdd([L[0] * cr, L[1] * cr, L[2] * cr], N, -sr);
    N = n2;
  }
  setBone(g, HB.PALM, W0, vAdd(W0, D, HP * S), N);
  const chain = (b0, p, lens, d0, n0, curl, share) => {
    let a = 0;
    for (let j = 0; j < 3; j++) {
      a += curl * share[j];
      const ca = cos(a),
        sa = sin(a),
        dir = [d0[0] * ca + n0[0] * sa, d0[1] * ca + n0[1] * sa, d0[2] * ca + n0[2] * sa],
        nn = [n0[0] * ca - d0[0] * sa, n0[1] * ca - d0[1] * sa, n0[2] * ca - d0[2] * sa];
      let q = vAdd(p, dir, lens[j] * S);
      if (q[1] < 0.8 * S) q = [q[0], 0.8 * S, q[2]];
      setBone(g, b0 + j, p, q, nn);
      p = q;
    }
  };
  HF.forEach((f, q) => {
    const sp = f[0] * x[11] * 0.075,
      d0 = norm(vAdd(D, L, sp));
    chain(HB.FING + q * 3, vAdd(vAdd(W0, D, (HP - 0.4 - abs(f[0]) * 0.14) * S), L, f[0] * S), [f[1], f[2], f[3]], d0, N, x[6 + q], [0.85, 1.05, 0.7]);
  });
  // the thumb stands off to the side and closes across the palm
  const td = norm(vAdd(vAdd(D, L, -0.85), N, 0.35)),
    tn = norm(vAdd(vAdd(N, L, 0.9), td, -dot(vAdd(N, L, 0.9), td)));
  chain(HB.THUMB, vAdd(vAdd(W0, D, 1.5 * S), L, -2.6 * S), [4.2, 3.4, 2.8], td, tn, x[10], [0.45, 0.7, 0.6]);
  const hold = vAdd(vAdd(W0, D, (HP + 1) * S), N, 2 * S);
  if (g.mode === 'grab' && g.did === 1) hold[1] = min(hold[1], 1);
  setBone(g, HB.LOAD, hold, vAdd(hold, [0, 1, 0], 3.4 * S), F);
}
