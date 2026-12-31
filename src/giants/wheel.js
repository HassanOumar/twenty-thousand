// ───────── the Wheel: a hoop of soldiers, eighteen metres high, that rolls over everything, also over its own army
// It comes together lying on the ground, stands up like a coin and hunts. A lane shows where it will charge; one charge follows the other. It
// throws itself on its side, on top of the hero, and later it jumps and comes down on him. Then it stands on one spot and wobbles: a ring round
// its foot, and it lies there flat, the hub springs open and shows the lamp: one runs in between the spokes (giants/fight.js). Every phase breaks spokes.
const WHN = 20, // pieces of the rim
  WHR = 8.6; // radius to the middle of the rim
// what is painted on it (giants/giant-ink.js): red lacquer and gold, and a pale hoop of iron outside, so that one sees the whole ring when it lies
const WHEELSKIN = {
  rim: (gold) => (q) => (q.c > 0.72 ? HUES.ivory : q.c < -0.72 ? HUES.wine : gold ? dyed(HUES.pale, HUES.gold, abs(q.c)) : HUES.red),
  spoke: (q) => (q.t < 0.2 || q.t > 0.84 ? HUES.red : HUES.pale),
  hub: (q) => (abs(q.t - 0.5) < 0.16 ? HUES.gold : q.t < 0.08 || q.t > 0.92 ? HUES.pale : HUES.lack),
};
const QB = { SPOKE: WHN, HUB: WHN + 5 };
// The nearest tower, pillar or statue in the lane from the wheel in the direction s, c: { p, at = how far it gets } or null
function towerInLane(g, s, c, len) {
  let best = null;
  for (const p of pillars) {
    const x = p[0] - g.x,
      z = p[1] - g.z,
      at = x * s + z * c - p[2] - 1.5 * g.S;
    if (at < 7 || at > (best ? best.at : len) || abs(x * c - z * s) > p[2] + 1.2 * g.S || !(p[3] > 1.5) || p[0] > 899) continue;
    best = { p, at };
  }
  return best;
}
// The tower, pillar or statue the hero hides at, behind it or beside it (up to 5 m), if the wheel has a way to it
function towerBy(g) {
  let best = null,
    least = 5;
  for (const p of pillars) {
    const d = hypot(p[0] - hero.x, p[1] - hero.z) - p[2],
      w = hypot(p[0] - g.x, p[1] - g.z) + 0.01;
    if (d > least || !(p[3] > 1.5) || towerInLane(g, (p[0] - g.x) / w, (p[1] - g.z) / w, w)?.p !== p) continue;
    least = d;
    best = p;
  }
  return best;
}
// It runs against something that stands fast: a knock one hears and sees, stones fall from it, and it is out of breath at once
function wheelCrash(g, p) {
  const S = g.S,
    top1 = min(p[3] || 4, 9);
  g.v = -7 * S;
  g.beat = 99;
  weigh(4);
  ring3(p[0], p[1], 7 * S, 0.5, [1, 0.75, 0.35], 1.4);
  for (let k = 0; k < 26; k++) {
    const a = R() * TAU,
      q = rr(2, 8);
    bust(p[0] + sin(a) * p[2], rr(1, top1), p[1] + cos(a) * p[2], sin(a) * q, rr(1, 8), cos(a) * q, rr(0.7, 1.9), R());
  }
  for (let k = 0; k < 10; k++)
    puff(p[0] + rr(-2, 2), rr(0.5, top1), p[1] + rr(-2, 2), rr(-3, 3), 0.8, rr(-3, 3), rr(2, 4), rr(0.8, 1.5), 0.5, 0.44, 0.36, 0.45);
  for (let e = 0; e < 5; e++) blowBone(g, ((R() * WHN) | 0) % WHN, 0.25, 9);
  pound(g.x, g.z, 4 * S, 0, 0.3);
  topple(p[0], p[1], 9 * S, 1);
  emit('crash', { g, x: p[0], z: p[1] });
}
giantKinds.wheel = {
  name: 'The Wheel',
  count: 2800,
  hold: 3,
  fight: {
    glows: 'wheel',
    comes: () => true, // far away from him it still rolls to where he is
    drag(g, x, z) {
      g.v = 0;
      g.x += x;
      g.z += z;
      g.roll += (x * sin(g.a) + z * cos(g.a)) / (WHR * g.S);
    },
    strings: [
      {
        phase: 1,
        blows: [
          ['charge', 1.2],
          ['charge', 0.9],
        ],
      },
      {
        phase: 1,
        blows: [
          ['charge', 1.15],
          ['slam', 1.6],
        ],
      },
      {
        phase: 1,
        blows: [
          ['slam', 1.5],
          ['charge', 0.95],
        ],
      },
      {
        phase: 2,
        blows: [
          ['jump', 1.5],
          ['charge', 0.75],
        ],
      },
      {
        phase: 2,
        blows: [
          ['charge', 0.85],
          ['charge', 0.65],
          ['jump', 1.6],
        ],
      },
      {
        phase: 2,
        blows: [
          ['jump', 1.35],
          ['slam', 1.3],
        ],
      },
      {
        phase: 3,
        blows: [
          ['jump', 1.25],
          ['jump', 1.05],
          ['slam', 1.4],
        ],
      },
      {
        phase: 3,
        blows: [
          ['charge', 0.7],
          ['charge', 0.6],
          ['charge', 0.5],
          ['slam', 1.5],
        ],
      },
    ],
    scars: [[QB.SPOKE], [QB.SPOKE + 4]],
    chest: { bone: QB.HUB, up: 2, r: 4 },
    heart(g) {
      const [x, y, z] = wheelMiddle(g);
      return [x, y + 2.4 * g.S, z];
    },
    core(g) {
      const [x, , z] = wheelMiddle(g);
      return [x, z, 4.4];
    },
    worn(g) {
      const k = QB.SPOKE + g.phase;
      if (g.phase < 3) g.bones[k].cut = true; // something must still hold the hub
      if (g.phase < 3) freeBone(g, k, 0.4, () => [rr(-7, 7), rr(4, 11), rr(-7, 7)]);
      for (let e = 0; e < 5; e++) blowBone(g, (g.phase * 7 + e) % WHN, 0.5, 10);
    },
    blows: {
      charge: {
        aim(g, b) {
          const by = towerBy(g), // a tower beside him draws it: the lane runs into it, and one sees that
            [tx, tz] = by || [hero.x, hero.z],
            a = atan2(tx - g.x, tz - g.z),
            s = sin(a),
            c = cos(a),
            lim = HALF - 5,
            far = min(50, hypot(tx - g.x, tz - g.z) + 9); // not far beyond him: he must get there while it is out of breath
          let l = 6;
          while (l < far && abs(g.x + s * (l + 1)) < lim && abs(g.z + c * (l + 1)) < lim) l++;
          // a tower, a pillar or a statue in its lane: there it runs aground, and that is the end of its string. Whoever stands behind one lures it there
          const stop = towerInLane(g, s, c, l + 4);
          if (stop) {
            l = stop.at;
            b.crash = stop.p;
            b.last = true;
          }
          Object.assign(b, { x: g.x, z: g.z, a, len: l + 2, hw: 2.4 * g.S, way: l });
        },
        // it takes a moment until it is there: whoever stands in the way is hit then, see `step`
        under: () => false,
        land: (g) => (snd.whistle(g.x), snd.boom(5, g.x)),
        done: (g, b) => b.over && g.mt > b.over + 0.25,
      },
      slam: {
        after: 1.1,
        aim(g, b) {
          // the foot stays where it is: it falls to that side where the hero is
          const x = hero.x - g.x,
            z = hero.z - g.z,
            l = hypot(x, z) + 0.01,
            to = atan2(x, z);
          g.tip = abs(turnTo(0, to - PI / 2 - g.a, 9)) < PI / 2 ? 1 : -1; // to its right, or to its left
          b.a2 = to - (PI / 2) * g.tip;
          Object.assign(b, { x: g.x + (x / l) * WHR * g.S, z: g.z + (z / l) * WHR * g.S, r: 9.2 * g.S });
        },
        land: (g, b) => thump(g, b.x, b.z, b.r * 0.8, 1.4),
      },
      jump: {
        after: 0.95, // a breath of air: whoever dashed out of here must be able to run out of the next one
        aim(g, b) {
          Object.assign(b, { r: 5.6 * g.S, track: 6 + g.phase, lock: 0.5 });
        },
        land(g, b) {
          thump(g, b.x, b.z, b.r, 1.2);
          rings.push({ x: b.x, z: b.z, r: 4, max: 20 * g.S, v: 15, d: 16, mine: false, hit: 0 });
        },
      },
    },
  },
  direct: true,
  rush: 1.2,
  far: 90,
  bones(S) {
    const b = [],
      rims = [WHEELSKIN.rim(true), WHEELSKIN.rim(false)],
      sk = (l) => l.map((k) => [k[0], k[1] * S, k[2] * S]);
    // four dark and four light pieces, so that one sees it turn
    for (let k = 0; k < WHN; k++)
      b[k] = {
        len: ((TAU * WHR) / WHN) * 1.04 * S,
        up: -1,
        part: floor(k / 5) % 2,
        tilt: 0.35,
        dense: 1.1,
        tone: k % 5 < 2 ? 1 : (t, s, c) => (c > 0.4 ? 0.5 : 0),
        paint: rims[k % 5 < 2 ? 0 : 1],
        skin: sk([
          [0, 1.25, 0.7],
          [0.5, 1.35, 0.78],
          [1, 1.25, 0.7],
        ]),
      };
    for (let k = 0; k < 5; k++)
      b[QB.SPOKE + k] = {
        len: (WHR - 2.1) * S,
        up: -1,
        part: 3,
        tilt: 0.2,
        tone: k % 2 ? 1 : 0,
        paint: WHEELSKIN.spoke,
        skin: sk([
          [0, 0.6, 0.6],
          [0.5, 0.38, 0.38],
          [1, 0.65, 0.5],
        ]),
      };
    b[QB.HUB] = {
      len: 4 * S,
      up: -1,
      part: 5,
      dense: 1.3,
      tilt: 0.7,
      tone: 1,
      paint: WHEELSKIN.hub,
      eyes: [
        [0, 0.1 * S, 0.3 * S],
        [0, 3.9 * S, 0.3 * S],
      ],
      skin: sk([
        [0, 0.4, 0.4],
        [0.12, 1.1, 1.1],
        [0.5, 1.5, 1.5],
        [0.88, 1.1, 1.1],
        [1, 0.4, 0.4],
      ]),
    };
    return b;
  },
  start(g) {
    g.tall = 19;
    g.r = 9.4 * g.S;
    // lying: 0 upright, ±1.57 flat; roll: how far it has turned; v: speed
    Object.assign(g, { lie: PI / 2, lieV: 0, roll: 0, v: 0, y: 0, cd: 1.5, side: 1, k: 0, show: 0 });
  },
  step(g, dt) {
    const S = g.S,
      go = (m) => ((g.mode = m), (g.mt = 0), (g.did = 0)),
      dx = hero.x - g.x,
      dz = hero.z - g.z,
      d = hypot(dx, dz) + 0.01,
      to = atan2(dx, dz);
    // tired it leans over to the side where the hero is, and falls there: its hub lies twelve metres from its foot, and on the far side nobody reached it in time
    if (g.mode === 'rest' && g.mt <= dt * 1.5) g.side = dx * cos(g.a) - dz * sin(g.a) < 0 ? -1 : 1;
    if (g.mode === 'kneel' && g.mt <= dt * 1.5) Object.assign(g, { tip: Math.sign(g.lie) || 1, lieV: 0 });
    if ((g.mode === 'up' || g.mode === 'rage') && g.mt <= dt * 1.5) g.lie0 = g.lie; // from here it gets up
    let v = 0,
      lie = 0,
      grip = 3; // how fast it changes its speed
    if (g.mode === 'rise') {
      lie = PI / 2;
      g.roll += dt * 0.35;
      if (g.seated > g.max * 0.82 || g.t > 7.5) {
        go('rear');
        snd.gong(0.6);
      }
    } else if (g.mode === 'rear') {
      lie = (PI / 2) * (1 - ease(g.mt / 1.5));
      g.a = turnTo(g.a, to + 0.5, dt);
      if (g.mt > 2.3) go('hunt');
    } else if (g.mode === 'hunt') {
      // in a curve past the hero, leaning into the turn like a hoop
      g.cd -= dt;
      const want = to + (d < 12 ? 0.9 * g.side : 0.25 * g.side),
        a0 = g.a;
      g.a = turnTo(g.a, want, dt * 1.25);
      v = 9.5 * S;
      lie = clamp(((g.a - a0) / dt) * 0.28, -0.38, 0.38);
      if (g.cd <= 0 && hero.alive && winT < 0) {
        if (clk - (g.lured ?? -99) > 15 && towerBy(g)) {
          // whoever hides at a tower: that it cannot leave alone, but every 15 seconds at most
          g.lured = clk;
          blowNext(Object.assign(g, { beat: 0, string: { blows: [['charge', 1.3]] } }));
        } else if (d > 15 * S)
          blowNext(
            Object.assign(g, {
              beat: 0,
              string: {
                blows: [
                  ['charge', 1.2],
                  [g.phase > 1 ? 'jump' : 'charge', 1.2],
                ],
              },
            }),
          );
        else if (d > 5) beginString(g);
      }
    } else if (g.mode === 'charge') {
      const b = g.blow,
        s = sin(b.a),
        c = cos(b.a);
      if (!b.landed) {
        // rolls back a little and trembles
        g.a = turnTo(g.a, b.a, dt * 9);
        v = g.mt < 0.3 ? 0 : -2.5 * S;
        grip = 7;
        lie = 0.08 * sin(g.mt * 24);
      } else if (!b.over) {
        g.a = b.a;
        v = 33 * S;
        grip = 7;
        if (hypot(dx, dz) < 2.8 * S && underBlow(b)) blowMeets(g, b, g.x - s * 2, g.z - c * 2);
        if (tick % 3 === 0) {
          puff(g.x - s * 2, 0.4, g.z - c * 2, -s * 5, 1.6, -c * 5, 1.8, 0.9, 0.5, 0.42, 0.34, 0.4);
          cutLine(g.x, g.z, 2.2 * S);
          if (tick % 6 === 0) emit('trample', { x: g.x, z: g.z, r: 2.5 * S });
          decal(g.x, g.z, 1.7 * S, 0.3, 0.15, 0);
        }
        if ((g.x - b.x) * s + (g.z - b.z) * c > b.way || g.mt > b.T + 3 || (b.through && b.last)) {
          b.over = g.mt;
          if (b.crash) wheelCrash(g, b.crash);
          else ring3(g.x, g.z, 5 * S, 0.4, [1, 0.35, 0.1], 1);
          if (b.through && b.last) kneelGiant(g, 0, false);
        }
      } else grip = 9;
    } else if (g.mode === 'jump') {
      const b = g.blow,
        T0 = b.T * 0.35,
        q = clamp((g.mt - T0) / (b.T - T0), 0, 1);
      grip = 9;
      if (!q) {
        // presses itself flat and lets go
        g.a = turnTo(g.a, atan2(b.x - g.x, b.z - g.z), dt * 9);
        Object.assign(g, { sx: g.x, sz: g.z });
        lie = 0.1 * sin(g.mt * 30);
      } else if (!b.landed) {
        g.a = turnTo(g.a, atan2(b.x - g.sx, b.z - g.sz), dt * 6);
        g.x = lerp(g.sx, b.x, q);
        g.z = lerp(g.sz, b.z, q);
        g.y = floorAt(g.x, g.z) + 4 * q * (1 - q) * 15 * S;
        g.roll += dt * 5;
      }
    } else if (g.mode === 'rest') {
      // out of breath: it stands on one spot and wobbles like a coin
      grip = 5;
      lie = 0.3 * sin(g.mt * 3.1) * min(1, g.mt);
      g.a += dt * 0.5;
      if (g.mt > (firstNight() ? 5 : 4.4) + 0.5 * g.weak) {
        go('hunt');
        g.cd = wrath(g, 0.5, 1.2);
        g.side = -g.side;
      }
    } else if (g.mode === 'stagger') {
      grip = 6;
      lie = 0.7 * sin(g.mt * 6) * max(0, 1 - g.mt);
      if (!g.did) {
        g.did = 1;
        for (let e = 0; e < 5; e++) blowBone(g, (g.plates * 5 + e) % WHN, 0.7, 12);
        snd.boom(4, g.x);
      }
      if (g.mt > 1.3) {
        go('hunt');
        g.cd = 0.4;
      }
    } else if (g.mode === 'rage') {
      // it springs up and turns on the spot, so fast that everybody near it flies away
      grip = 9;
      lie = g.lie0 * (1 - ease(g.mt / 0.7));
      if (g.mt > 0.6) g.a += dt * 13;
      if (g.mt > 0.9 && !g.did) {
        g.did = 1;
        throwOff(g, 15 * S, 8);
        snd.gong(0.5);
        snd.boom(9, g.x);
      }
      if (g.mt > 2) {
        go('hunt');
        g.cd = 0.3;
      }
    } else if (g.mode === 'slam' && !g.blow?.landed) {
      // stands sideways to him, leans away, longer and longer, and comes over
      const b = g.blow,
        q = clamp((g.mt - b.T + 0.3) / 0.3, 0, 1);
      grip = 7;
      g.a = turnTo(g.a, b.a2, dt * 6);
      lie = q ? g.tip * (PI / 2) * q * q : -0.32 * g.tip * ease(g.mt / b.T);
      if (q) g.lie = lie;
    } else if (g.mode === 'slam') {
      grip = 9;
      const b = g.blow,
        q = clamp((g.mt - b.T - 0.3) / 0.7, 0, 1);
      if (!b.fell && g.mt > b.T + 0.25) {
        // It lies flat and has hit nobody: its own mistake, and it is out of breath at once. The hub is open for a moment without a ring only if he dashed
        // right through; in the last fight; and as a gift the very first time, so that one learns what there is to be had here
        b.fell = true;
        const gift = !b.met && !isGreat(g) && !g.toy && !save.get('giants.hub', 0);
        if (gift) save.set('giants.hub', 1);
        if (b.through || gift || (g.toy && !b.met)) return kneelGiant(g, 0, false, 2.8);
        if (!b.met) {
          g.beat = 99;
          return blowNext(g);
        }
      }
      g.lie = lie = g.tip * (PI / 2) * (1 - ease(q));
    } else if (g.mode === 'kneel' || g.mode === 'fall') {
      grip = g.mode === 'fall' ? 1.2 : 6;
      if (g.mode === 'fall') {
        // rolls in an ever narrower circle and lies down
        v = 11 * S * max(0, 1 - g.mt / 1.7);
        g.a += dt * (1.4 + g.mt * 2.6) * Math.sign(g.tip);
      }
      g.lieV += (sin(g.lie) * 2.6 + Math.sign(g.tip) * 0.35) * dt * 4;
      g.lie += g.lieV * dt;
      if (abs(g.lie) >= PI / 2) {
        g.lie = (PI / 2) * Math.sign(g.lie);
        if (abs(g.lieV) > 1.2) {
          pound(g.x + cos(g.a) * g.tip * 7 * S, g.z - sin(g.a) * g.tip * 7 * S, 7.5 * S, 0, 0.35);
          snd.boom(g.did ? 4 : 8, g.x);
          weigh(g.did ? 1 : 3);
        }
        g.did ||= 1;
        g.lieV *= -0.3;
      }
      if (g.mode === 'fall' && g.did && !g.gone) {
        const [cx, , cz] = wheelMiddle(g);
        burstBody(g, (i) => [(px[i] - cx) * 1.3 + rr(-3, 3), rr(4, 11), (pz[i] - cz) * 1.3 + rr(-3, 3)]);
      }
      if (g.mode === 'kneel' && g.did === 1 && abs(g.lieV) < 1.2 && !(g.heart > 0)) {
        g.did = 2;
        openHeart(g);
      }
    } else if (g.mode === 'up') {
      lie = g.lie0 * (1 - ease(g.mt / 1.1));
      if (g.mt > 0.5 && !g.did) {
        g.did = 1;
        throwOff(g, 9 * S, 5);
      }
      if (g.mt > 1.2) {
        go('hunt');
        g.cd = 0.3;
      }
    }
    if (g.mode !== 'kneel' && g.mode !== 'fall') {
      // Rolling towards the one who looks or away from him it would be an upright post: then it leans over and shows its spokes
      const tired = g.mode === 'rest',
        over = tired ? 0.95 * g.side : 0.6 * (Math.sign(lie) || g.side); // tired it leans further: a wheel, not a log
      g.show += ((SAFE[g.mode] || g.mode === 'slam' ? 0 : over * cos(g.a) ** 2) - g.show) * (1 - exp(-3 * dt));
      g.lie += (lie + g.show * (1 - min(1, abs(lie))) - g.lie) * (1 - exp(-9 * dt));
    }
    g.v += (v - g.v) * (1 - exp(-grip * dt));
    const lim = HALF - 5,
      x = g.x + sin(g.a) * g.v * dt,
      z = g.z + cos(g.a) * g.v * dt;
    if (g.mode === 'hunt' && (abs(x) > lim || abs(z) > lim)) g.a = turnTo(g.a, atan2(-x, -z), dt * 4);
    g.x = clamp(x, -lim, lim);
    g.z = clamp(z, -lim, lim);
    if (g.mode !== 'jump' || g.blow?.landed) g.y += (floorAt(g.x, g.z) - g.y) * (1 - exp(-12 * dt));
    g.roll += (g.v * dt) / (WHR * S);
    g.marks = g.mode === 'rest' ? [[g.x, g.z, 3.2 * S]] : [];
    if (SAFE[g.mode] || g.fall) return;
    // over whoever stands in the way
    if (abs(g.v) > 3) {
      const f = min(1, abs(g.v) / 20),
        s = sin(g.a),
        c = cos(g.a);
      near(g.x + s * 1.5, g.z + c * 1.5, 2.3 * S, (i, ex, ez, e) => {
        if (st[i] === 2) return;
        if (!st[i]) rouse(i);
        if (R() < 0.35 * f) return die(i, s * 12 * f, c * 12 * f, 6);
        const q = (ex * c - ez * s > 0 ? 1 : -1) * rr(4, 11) * f;
        vx[i] = c * q + s * 7 * f;
        vz[i] = -s * q + c * 7 * f;
        vy[i] = rr(3, 9) * f;
      });
    }
    if (g.mode === 'hunt' || g.mode === 'rest') touchHero(g.x, g.z, 1.9 * S);
  },
  pose(g) {
    const S = g.S,
      r = WHR * S,
      [cx, cy, cz, U, F, Q] = wheelMiddle(g),
      at = (a, l) => {
        const c = cos(a) * l,
          s = sin(a) * l;
        return [cx + U[0] * c + F[0] * s, cy + U[1] * c + F[1] * s, cz + U[2] * c + F[2] * s];
      };
    for (let k = 0; k < WHN; k++) {
      const a = (k / WHN) * TAU + g.roll,
        b = a + TAU / WHN,
        m = (a + b) / 2;
      setBone(g, k, at(a, r), at(b, r), [U[0] * cos(m) + F[0] * sin(m), U[1] * cos(m) + F[1] * sin(m), U[2] * cos(m) + F[2] * sin(m)]);
    }
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU + g.roll;
      setBone(g, QB.SPOKE + k, at(a, 1.4 * S), at(a, r - 0.7 * S), Q);
    }
    const c = [cx, cy, cz];
    setBone(
      g,
      QB.HUB,
      vAdd(c, Q, -2 * S),
      vAdd(c, Q, 2 * S),
      at(g.roll, 1).map((v, i) => v - c[i]),
    );
  },
  caught: (g, d) => caughtResting(g, d),
  ringed: (g, what) => ringedResting(g, what),
  fall(g) {
    g.fall = {};
    g.tip ||= 1;
    g.did = 0;
  },
  stepFall() {}, // `step` does it
};
// the middle of the wheel and its three directions: up inside the wheel, forward, along the axle
function wheelMiddle(g) {
  const c = cos(g.lie),
    s = sin(g.lie),
    F = [sin(g.a), 0, cos(g.a)],
    Q0 = [cos(g.a), 0, -sin(g.a)],
    U = [Q0[0] * s, c, Q0[2] * s],
    Q = [Q0[0] * c, -s, Q0[2] * c],
    // it stands on the edge of its rim, and lies on its side
    h = (WHR + 0.7) * g.S * c + 1.5 * g.S * abs(s),
    // while it is being built it lies round its middle; when it tips over the foot stays where it is
    o = g.mode === 'rise' || g.mode === 'rear' ? 0 : WHR * g.S;
  return [g.x + Q0[0] * s * o, g.y + h, g.z + Q0[2] * s * o, U, F, Q];
}
