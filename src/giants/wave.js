// ───────── the Wave: a wall of soldiers more than thirty metres wide that rolls over the field
// Red stripes show where it will run; between them are the gaps where one stands safe. When it has run out it turns round and comes back. It
// throws foam, and later its water shoots up out of the ground under the hero. Then it lies there flat and tired: a ring round the piece next to
// him, and that piece stands up alone with the lamp in it (giants/fight.js). Every phase tears a hole into it, and the hole stays.
// what is painted on it (giants/giant-ink.js): X = metres to the side of its middle, h = how high on the water. Dark at the bottom, green like glass where the
// light falls through it, foam where it breaks. The lines of foam run ACROSS all columns, or it would be a striped carpet; two of them roll up: its eyes
const SEAEYE = [5.4, 7.2];
const seaPaint = (X, h, c) => {
  const a = abs(X) - SEAEYE[0],
    b = h - SEAEYE[1],
    r = hypot(a, b);
  let v = dyed(dyed(HUES.sea, HUES.blue, soft(0, 5.5, h)), HUES.glass, soft(5, 12.5, h));
  const swell = h - 1.1 * sin(X * 0.42) - 0.5 * sin(X * 0.9 + 1);
  // lines of foam, thick and thin and broken, closer together towards the top
  for (const [at, w] of [[1.6, 0.32], [4.2, 0.4], [6.6, 0.3], [8.7, 0.42], [10.4, 0.34]]) {
    if (c > 0 && (at === 6.6 || at === 8.7)) continue; // room for its eyes
    v = dyed(v, HUES.foam, lick(swell - at, w * (0.75 + 0.7 * sin(X * 0.62 + at * 2)), 0.16) * 0.9);
  }
  if (c > 0 && r < 2.7) {
    const turn = r - 0.42 * (atan2(b, a) + PI); // a curl that winds inwards
    v = dyed(HUES.sea, HUES.foam, max(lick((((turn / 1.32) % 1) + 1) % 1 - 0.5, 0.24, 0.1), lick(r, 0.4, 0.1)));
  }
  return v;
};
const SEA = 11, // columns, each has three bones: the back, the face, the lip that curls over
  SEAW = 3.1; // metres from one to the next
giantKinds.wave = {
  name: 'The Wave',
  count: 3600,
  hold: 3,
  fight: {
    glows: 'crest',
    strings: [
      {
        phase: 1,
        blows: [
          ['roll', 1.8],
          ['roll', 1.6],
        ],
      },
      {
        phase: 1,
        blows: [
          ['foam', 1.7],
          ['roll', 1.7],
        ],
      },
      {
        phase: 1,
        blows: [
          ['roll', 1.7],
          ['foam', 1.4],
          ['foam', 1.1],
        ],
      },
      {
        phase: 2,
        blows: [
          ['spout', 1.3],
          ['spout', 1],
          ['roll', 1.7],
        ],
      },
      {
        phase: 2,
        blows: [
          ['roll', 1.5],
          ['spout', 1],
          ['roll', 1.5],
        ],
      },
      {
        phase: 3,
        blows: [
          ['spout', 1],
          ['spout', 0.8],
          ['spout', 0.65],
          ['roll', 1.5],
        ],
      },
      {
        phase: 3,
        blows: [
          ['roll', 1.4],
          ['roll', 1.25],
          ['roll', 1.5],
        ],
      },
    ],
    scars: [[2], [32]],
    chest: (g) => ({ bone: g.hc * 3 + 1, up: 2, r: 3 }),
    heart: (g) => onBone(g, g.hc * 3 + 1, 0, 2 * g.S, 1.2 * g.S),
    core: (g) => [...seaFoot(g, g.hc, 4.5), 4],
    wades: true, // water is where it is at home
    hearts: 3, // the great one needs longer for each: with four it lived nearly three minutes
    comes: () => true,
    over: true, // it lies on its own circle: that is painted over it (giants/giant-heart.js)
    worn(g) {
      for (const k of [g.hc, g.hc + (g.hc < SEA / 2 ? 1 : -1)])
        for (let q = 0; q < 3; q++) {
          if (g.bones[k * 3 + q].cut) continue;
          g.bones[k * 3 + q].cut = true;
          freeBone(g, k * 3 + q, 0.4, () => [rr(-7, 7), rr(5, 12), rr(-7, 7)]);
        }
    },
    blows: {
      roll: {
        aim(g, b) {
          // it does not turn its back: the same water runs the other way
          const to = atan2(hero.x - g.x, hero.z - g.z);
          if (abs(turnTo(0, to - g.a, 9)) > PI / 2) {
            g.a = turnTo(g.a + PI, 0, 0);
            g.flip = -g.flip;
          }
          if (abs(turnTo(0, to - g.a, 9)) < 0.3) g.a = to;
          Object.assign(b, { own: true, x: g.x, z: g.z });
          seaLanes(g, b);
        },
        under: () => false, // it takes a moment until it is there, see `step`
        land: (g) => snd.boom(7, g.x),
        done: (g, b) => b.over && g.mt > b.over + 0.7,
      },
      foam: {
        dmg: 20,
        metres: 2.5,
        after: 0.3,
        aim: (g, b) => Object.assign(b, { r: 3.6 * g.S, track: 9, lock: 0.85 }),
        land: (g, b) => (pound(b.x, b.z, b.r, 0, 0.35), snd.boom(4, b.x)),
      },
      // out of the ground under him
      spout: {
        after: 0.25,
        aim: (g, b) => Object.assign(b, { r: 4.2 * g.S, track: 6.5 + g.phase }),
        land(g, b) {
          thump(g, b.x, b.z, b.r, 0.8);
          near(b.x, b.z, b.r, (i) => st[i] === 1 && (vy[i] = rr(12, 22)));
          for (let k = 0; k < 14; k++)
            puff(b.x + rr(-2, 2), rr(0, 2), b.z + rr(-2, 2), rr(-2, 2), rr(8, 20), rr(-2, 2), rr(1.2, 2.4), 0.8, 0.6, 0.66, 0.72, 0.5);
        },
      },
    },
  },
  direct: true,
  rush: 1.2,
  far: 92,
  // the great one rises out of the breaking sea, on the beach above the hero
  at: (size) => (place.id === 'harbour' && size > 1.2 ? [clamp(hero.x, -26, 26), clamp(hero.z - 20, 0, 12)] : null),
  bones(S) {
    const b = [],
      sk = (l) => l.map((k) => [k[0], k[1] * S, k[2] * S]),
      w = (SEAW / 2) * 1.12;
    for (let k = 0; k < SEA; k++) {
      const X = (k - (SEA - 1) / 2) * SEAW;
      const part = 0; // one sheet of water, only the foam stands out from it
      b[k * 3] = {
        len: 6 * S,
        up: -1,
        part,
        tilt: 0.3,
        tone: (t, s, c) => (abs(s) > 0.8 ? 1 : 0.5),
        paint: (q) => seaPaint(X + q.x, q.y, -1),
        skin: sk([
          [0, w, 0.5],
          [0.5, w, 1.4],
          [1, w, 1.6],
        ]),
      };
      b[k * 3 + 1] = {
        len: 6 * S,
        up: -1,
        part,
        tilt: 0.25,
        // long strokes run up the face
        tone: (t, s) => (sin(s * 7 + k) > 0.2 ? 1 : 0.5),
        paint: (q) => seaPaint(X + q.x, 6 + q.y, q.c),
        skin: sk([
          [0, w, 1.6],
          [0.6, w, 1.25],
          [1, w, 1],
        ]),
      };
      // foam
      b[k * 3 + 2] = {
        len: 4 * S,
        up: -1,
        part: part + 1,
        tilt: 0.8,
        tone: (t, s) => (t > 0.3 || abs(s) < 0.45 ? -1 : 0),
        // the lip: glass that breaks into claws of foam
        paint: (q) => dyed(HUES.glass, HUES.foam, soft(0.12, 0.3, q.t + 0.1 * sin((X + q.x) * 1.7))),
        dense: 1.3,
        skin: sk([
          [0, w, 1],
          [0.5, w * 0.95, 0.8],
          [0.8, w * 0.55, 0.45],
          [1, 0.15, 0.1],
        ]),
      };
    }
    return b;
  },
  start(g) {
    g.tall = 10;
    g.r = 13 * g.S;
    g.high = new Float32Array(SEA).fill(1.6); // how high every column stands now
    g.want = new Float32Array(SEA).fill(1.6);
    g.gaps = [];
    g.crest = (SEA - 1) / 2; // the column where it is highest
    g.v = 0;
    g.cd = 0;
    g.curl = 0;
    g.flip = 1; // -1: it runs the other way, column 0 stands on its other side
    g.hc = SEA >> 1; // the piece with the lamp
  },
  step(g, dt) {
    const S = g.S,
      go = (m) => ((g.mode = m), (g.mt = 0), (g.did = 0)),
      dx = hero.x - g.x,
      dz = hero.z - g.z,
      d = hypot(dx, dz) + 0.01,
      to = atan2(dx, dz),
      lim = HALF - 7;
    let v = 0,
      curl = 0.2,
      swell = 1.6; // height where there is no gap
    if (g.mode === 'rise') {
      if (g.seated > g.max * 0.8 || g.t > 7.5) {
        go('rear');
        snd.gong(0.6);
      }
    } else if (g.mode === 'rear') {
      // it rises for the first time, higher than ever, and looks down on the hero
      g.a = turnTo(g.a, to, dt);
      swell = 11;
      curl = 0.1 + 0.4 * sin(g.mt * 2);
      if (g.mt > 2.8) go('drift');
    } else if (g.mode === 'drift') {
      // a low swell that wanders to its next place, some twenty metres from the hero
      swell = 2.8;
      const n = floor(g.side ?? 0),
        // It goes round the hero until it stands above him in the picture: from there it rolls towards the one who looks, and he sees its face.
        // From below or across it would be a heap. Too near the upper edge it comes from the side
        b = to + PI,
        best = hero.z - 17 < -lim ? (Math.sign(sin(b)) * PI) / 2 : PI + clamp(turnTo(0, b - PI, 9), -0.5, 0.5),
        a = b + clamp(turnTo(0, best - b, 9), -0.8, 0.8),
        x = clamp(hero.x + sin(a) * 21, -lim, lim),
        z = clamp(hero.z + cos(a) * 21, -lim, lim),
        q = hypot(x - g.x, z - g.z);
      g.side = n;
      g.a = turnTo(g.a, q > 5 ? atan2(x - g.x, z - g.z) : to, dt * 1.5);
      v = q > 5 ? (weary(g) ? 20 : 17) * S : 0;
      g.cd -= dt;
      if (g.cd <= 0 && ((q < 5 && abs(turnTo(0, best - b, 9)) < 0.3 && abs(turnTo(0, to - g.a, 9)) < 0.12) || g.mt > (weary(g) ? 3 : 5.5))) {
        if (hero.alive && winT < 0) beginString(g);
      }
    } else if (g.mode === 'roll') {
      const b = g.blow;
      if (!b.landed) {
        swell = 9.5;
        curl = 0.05 + g.mt * 0.3; // the claws still stand up: one sees the face of the wave
      } else if (!b.over) {
        swell = 9.5 - (g.mt - b.T) * 0.6;
        curl = 1 + 0.15 * sin(g.mt * 9);
        v = 16 * S;
        // whoever went right through its last roll has broken it: it collapses there and not thirty metres on
        if (hypot(g.x - b.x, g.z - b.z) > g.way || g.mt > b.T + 4 || (b.through && b.last)) {
          b.over = g.mt;
          snd.boom(6, g.x);
          // the lip comes down along the whole front
          for (let k = 0; k < SEA; k += 2) if (g.high[k] > 3) pound(...seaFoot(g, k, 5), 3 * S, 0, 0.2);
          if (b.through && b.last) kneelGiant(g, 0, false);
        }
        if (tick % 3 === 0) {
          const k = (R() * SEA) | 0;
          if (g.high[k] > 3) {
            const [x, z] = seaFoot(g, k, 5);
            puff(x, 0.5, z, sin(g.a) * 6, 2, cos(g.a) * 6, 2, 0.9, 0.55, 0.47, 0.4, 0.4);
            cutLine(x, z, 2);
            if (tick % 6 === 0) emit('trample', { x, z, r: 3 * S });
          }
        }
      } else swell = 2;
    } else if (g.mode === 'foam') {
      // rears up on the spot and throws its crest
      const b = g.blow;
      swell = b.wait > 0.9 ? 10 : 7;
      curl = b.wait > 0.9 ? -0.2 : 1.3;
      g.a = turnTo(g.a, to, dt * 0.7);
      if (!g.did && b.wait < 0.9) {
        g.did = 1;
        const a = R() * TAU,
          at = (u) => [clamp(b.x + cos(u) * 8, 2 - HALF, HALF - 2), clamp(b.z + sin(u) * 8, 2 - HALF, HALF - 2)],
          lips = [];
        for (let k = 0; k < SEA; k++) lips.push(k * 3 + 2);
        hurl(g, lips, [at(a), at(a + 2.1), at(a + 4.2)], 16, 1.05, 2.8 * S, 13);
        snd.whistle(g.x);
      }
    } else if (g.mode === 'spout') {
      swell = 2.2 + sin(g.mt * 14);
      curl = -0.2;
      const b = g.blow;
      if (!b.landed && tick % 4 === 0) puff(b.x + rr(-2, 2), 0.3, b.z + rr(-2, 2), 0, 1.5, 0, 1.4, 0.8, 0.6, 0.66, 0.72, 0.4);
    } else if (g.mode === 'rest') {
      swell = 1.3 + 0.25 * sin(g.mt * 4);
      curl = -0.3;
      if (g.mt > (firstNight() ? 5 : 4.4) + 0.5 * g.weak) go('drift');
    } else if (g.mode === 'kneel') {
      // everything runs flat, one piece stands up alone
      swell = 0.9;
      curl = 0;
      if (!g.did) {
        g.did = 1;
        if (g.bones[g.hc * 3].cut || hypot(...seaFoot(g, g.hc, 0).map((q, k) => q - (k ? hero.z : hero.x))) > 13) g.hc = seaNearest(g);
        for (const k of [g.hc * 3 + 1, g.hc * 3 + 2]) blowBone(g, k, 0.15, 9);
      }
      if (g.mt > 0.6 && g.did === 1) {
        g.did = 2;
        snd.boom(6, g.x);
        openHeart(g);
      }
    } else if (g.mode === 'stagger' || g.mode === 'up') {
      swell = 1 + 0.5 * abs(sin(g.mt * 6));
      curl = -0.4;
      if (!g.did) {
        g.did = 1;
        if (g.mode === 'stagger') for (let k = 0; k < SEA; k += 3) blowBone(g, k * 3 + 1, 0.5, 11);
        else {
          const [x, z] = seaFoot(g, g.hc, 2);
          topple(x, z, 8, 0.8);
          if (hypot(hero.x - x, hero.z - z) < 8) shoveHero(sin(g.a), cos(g.a), 6, 0.4, 'giant');
        }
      }
      if (g.mt > 1) go('drift');
    } else if (g.mode === 'rage') {
      // the hole it has torn: the rest rises like a wall, higher than ever
      swell = g.mt < 0.7 ? 0.8 : 13;
      curl = g.mt < 1.1 ? 0 : 1;
      if (g.mt > 1.1 && !g.did) {
        g.did = 1;
        throwOff(g, 16 * S, 9);
        snd.gong(0.5);
        snd.boom(9, g.x);
      }
      if (g.mt > 2.2) go('drift');
    } else if (g.mode === 'fall') {
      // it rears up once more and then runs out in all directions
      swell = g.mt < 1.1 ? 12 : 0.8;
      curl = g.mt < 1.1 ? 0.2 : 1.4;
      if (g.mt > 1.35 && !g.gone) {
        const s = sin(g.a),
          c = cos(g.a);
        for (let k = 0; k < SEA; k += 2) pound(...seaFoot(g, k, 3), 4 * S, 0, 0.25);
        burstBody(g, () => [s * rr(4, 17) + c * rr(-5, 5), rr(2, 9), c * rr(4, 17) - s * rr(-5, 5)]);
      }
    }
    g.v += (v - g.v) * (1 - exp(-4 * dt));
    g.x = clamp(g.x + sin(g.a) * g.v * dt, -lim, lim);
    g.z = clamp(g.z + cos(g.a) * g.v * dt, -lim, lim);
    g.curl += (curl - g.curl) * (1 - exp(-5 * dt));
    g.crest += ((g.to ?? g.crest) + 0.6 * sin(g.t * 0.5) - g.crest) * (1 - exp(-3 * dt));
    for (let k = 0; k < SEA; k++) {
      const gap = g.mode === 'roll' && !g.blow?.over && g.gaps.includes(k),
        lone = g.mode === 'kneel' && k === g.hc && g.mt > 0.3,
        w =
          (lone
            ? 7.5 + 0.4 * sin(g.t * 6) - 2 * g.beaten
            : gap
              ? 0.7
              : swell * (0.6 + 0.07 * sin(g.t * 2.6 - k * 0.9) + 0.8 * Math.exp(-(((k - g.crest) / 2.1) ** 2)))) *
          S *
          (g.bones[k * 3].cut ? 0.2 : 1);
      g.high[k] +=
        (w - g.high[k]) * (1 - exp(-(g.mode === 'rest' || g.mode === 'fall' || g.mode === 'kneel' ? 7 : g.mode === 'roll' ? 4.6 : 3.4) * dt));
    }
    g.marks = [];
    if (SAFE[g.mode] || g.fall) return;
    // the piece nearest to the hero is offered
    if (g.mode === 'rest') {
      // it stays the same one while he is near, or the circle would run away from whoever runs round it
      if (!g.sighed && !g.room && (g.mt <= dt * 1.5 || hypot(...seaFoot(g, g.hc, 0).map((q, k) => q - (k ? hero.z : hero.x))) > 13))
        g.hc = seaNearest(g);
      g.marks = [[...seaFoot(g, g.hc, 0), 3.6 * S]];
    }
    // what it meets
    const s = sin(g.a),
      c = cos(g.a),
      side = dx * c - dz * s,
      ahead = dx * s + dz * c,
      k = Math.round((g.flip * side) / (SEAW * S) + (SEA - 1) / 2);
    const front = k >= 0 && k < SEA ? seaFront(g, side, k, g.high[k], g.curl) : -99;
    if (!seaFree(g, side, k) && ahead > -5 * S + seaLag(side, S) && ahead < front - SEAIN && hero.dash <= 0 && hero.alive) {
      if (g.mode === 'roll' && g.blow?.landed && !g.blow.over && g.high[k] > 3) {
        blowMeets(g, g.blow, hero.x - s * 3, hero.z - c * 3);
        if (g.blow.through) return;
        // it carries him along
        hero.x = clamp(hero.x + s * g.v * dt * 0.9, 1.5 - HALF, HALF - 1.5);
        hero.z = clamp(hero.z + c * g.v * dt * 0.9, 1.5 - HALF, HALF - 1.5);
      } else if (g.high[k] > 1.6 * S && g.mode !== 'roll' && g.mode !== 'rest' && g.mode !== 'kneel')
        touchHero(hero.x - s * 0.5 * Math.sign(ahead), hero.z - c * 0.5 * Math.sign(ahead), 1.2);
    }
    if (g.v > 3)
      for (let q = tick % 3; q < SEA; q += 3) {
        if (g.high[q] < 1.5) continue;
        near(...seaFoot(g, q, 3), 2.2 * S, (i) => {
          if (st[i] === 2) return;
          if (!st[i]) rouse(i);
          if (g.mode === 'roll' && R() < 0.04) return die(i, s * 10, c * 10, 6);
          vx[i] = s * (g.v + rr(0, 6)) + rr(-2, 2);
          vz[i] = c * (g.v + rr(0, 6)) + rr(-2, 2);
          if (py[i] <= 0 && R() < 0.4) vy[i] = rr(3, 7);
        });
      }
  },
  pose(g) {
    const S = g.S,
      F = [sin(g.a), 0, cos(g.a)],
      Q = [cos(g.a), 0, -sin(g.a)];
    for (let k = 0; k < SEA; k++) {
      // the wall is not straight: the ends lag behind, and it breathes
      const u = (k - (SEA - 1) / 2) * g.flip,
        lag = -(u * u) * 0.09 * S + 0.6 * S * sin(g.t * 1.7 + k),
        H = g.high[k],
        low = clamp(1 - H / (6 * S), 0, 1),
        // next to a gap it leans towards the higher side, a slope of water and not a tower
        lean = clamp(((g.high[min(SEA - 1, k + 1)] - g.high[max(0, k - 1)]) / (9 * S)) * g.flip, -0.75, 0.75) * SEAW * min(1, H / (6 * S)),
        at = (f, y, e = 0) => [g.x + Q[0] * (u * SEAW + e * lean) * S + F[0] * (f * S + lag), y, g.z + Q[2] * (u * SEAW + e * lean) * S + F[2] * (f * S + lag)],
        // where one can stand safe the water draws back behind the line, or it would lie there like a tongue
        open = g.mode === 'roll' && g.gaps.includes(k) ? low * 5 : 0,
        foot = at(-6.5, 0.2),
        mid = at(-2.2 - low * 0.8 - open * 0.55, max(0.5 * S, H * 0.5), 0.35),
        top = at(0.7 + low * 1.8 + 0.7 * g.curl - open, max(0.5 * S, H), 1),
        a = -0.5 + g.curl * 1.25; // where the lip points: up and forward … down
      setBone(g, k * 3, foot, mid, F);
      setBone(g, k * 3 + 1, mid, top, F);
      const l = (1 - low) * (2.6 + 2.4 * (k % 2)) + 2 * low, // the lip ends in claws of foam
        lip = at(0.7 + low * 1.8 + 0.7 * g.curl - open + cos(a) * l, max(0.3 * S, H - sin(a) * l * S), 1.25);
      setBone(g, k * 3 + 2, top, lip, [F[0] * sin(a), cos(a), F[2] * sin(a)]);
    }
  },
  caught: (g, d) => caughtResting(g, d),
  ringed: (g, what) => ringedResting(g, what),
  fall(g) {
    g.fall = {};
  },
  stepFall() {},
};
const SEAIN = 0.3; // so far (m) the foam must have come over him before it hits
// its ends lag behind its middle: so many metres, `side` metres from the middle
const seaLag = (side, S) => -((side / (SEAW * S)) ** 2) * 0.09 * S;
// Where it lies out of breath the sea is still, that water is its own body. Otherwise whoever it has caught does not get out against the current
// (hbHero in places/place-harbour.js)
const stillSea = (x, z) =>
  giants.some((g) => {
    if (!g.K.fight?.wades || !['rest', 'kneel', 'up'].includes(g.mode)) return false;
    const s = sin(g.a),
      c = cos(g.a);
    return abs((x - g.x) * c - (z - g.z) * s) < (SEA / 2) * SEAW * g.S + 3 && abs((x - g.x) * s + (z - g.z) * c) < 9 * g.S;
  });
// Is there room for the hero, `side` metres from its middle? In a gap, in a hole, beside its end; and he may stand with half his body in the red
function seaFree(g, side, k) {
  const S = g.S,
    none = (q) => q < 0 || q >= SEA || g.bones[q * 3].cut || (g.mode === 'roll' && g.gaps.includes(q)),
    off = (g.flip * side) / (SEAW * S) + (SEA - 1) / 2 - k; // -0.5 to 0.5: where in the column
  return none(k) || (none(k + Math.sign(off)) && (0.5 - abs(off)) * SEAW * S < 0.5);
}
// How far before its middle (m) the end of the foam is in column k, as one sees it: the lip hangs high in the air, so on the screen it covers a place further
// back, and it has reached the hero only when it covers him. At the latest when the wall itself is there. `H`: how high the column stands
function seaFront(g, side, k, H, curl) {
  const S = g.S,
    low = clamp(1 - H / (6 * S), 0, 1),
    a = -0.5 + curl * 1.25, // all as in `pose`
    l = (1 - low) * (2.6 + 2.4 * (k % 2)) + 2 * low,
    lag = seaLag(side, S),
    f = (0.7 + low * 1.8 + 0.7 * curl + cos(a) * l) * S + lag,
    y = max(0.3 * S, H - sin(a) * l * S),
    s = sin(g.a),
    c = cos(g.a),
    [ex, ey, ez] = eye || [hero.x, 60, hero.z + 45],
    to = (g.x + c * side + s * f - ex) * s + (g.z - s * side + c * f - ez) * c;
  return max(f + min(0, (to * (y - 1)) / max(9, ey - y)), lag - 2.2 * S);
}
// the piece next to the hero that is still whole
function seaNearest(g) {
  let b = SEA >> 1,
    bd = 1e9;
  for (let k = 1; k < SEA - 1; k++) {
    const [x, z] = seaFoot(g, k, 0),
      q = hypot(hero.x - x, hero.z - z);
    if (!g.bones[k * 3].cut && q < bd) ((bd = q), (b = k));
  }
  return b;
}
// where it will run, and the two gaps in it: never both far away from the hero
function seaLanes(g, b) {
  const S = g.S,
    lim = HALF - 5,
    c = clamp(seaNearest(g), 3, SEA - 4),
    near1 = clamp(c + [-2, -1, 1, 2][(R() * 4) | 0], 1, SEA - 2);
  g.gaps = [near1, (near1 + 4 + ((R() * 3) | 0)) % SEA];
  // One crest, over the longest piece without a gap: with a gap in the middle of it the wave would look like a bird with two wings
  for (let k = 0, from = 0, long = 0; k <= SEA; k++)
    if (k === SEA || g.gaps.includes(k)) {
      if (k - from > long) ((long = k - from), (g.to = (from + k - 1) / 2));
      from = k + 1;
    }
  const far = clamp((hero.x - g.x) * sin(g.a) + (hero.z - g.z) * cos(g.a) + 9, 14, 42); // not far beyond him: he must get there while it is out of breath
  g.way = 14;
  while (g.way < far && abs(g.x + sin(g.a) * (g.way + 1)) < lim && abs(g.z + cos(g.a) * (g.way + 1)) < lim) g.way++;
  for (let k = 0; k < SEA; k++) {
    if (g.gaps.includes(k) || g.bones[k * 3].cut) continue;
    const [x, z] = seaFoot(g, k, 2);
    warnLane(x, z, g.a, g.way + 1, (SEAW / 2) * 0.96 * S, b.T);
  }
  snd.whistle(g.x);
}
// where column k stands: [x, z], f metres further to the front
function seaFoot(g, k, f) {
  const u = (k - (SEA - 1) / 2) * SEAW * g.S * g.flip,
    s = sin(g.a),
    c = cos(g.a),
    q = (f - 1.5) * g.S;
  return [g.x + c * u + s * q, g.z - s * u + c * q];
}
