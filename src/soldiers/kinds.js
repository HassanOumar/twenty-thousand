// ───────── the kinds of soldiers. `ty` is the row number in this table.
//   rad size in the crowd, sp walking speed, life × the usual, size on the picture, jade he leaves
//   arm / armIn: how much of a weapon's blow gets through when alone / in his formation.   ring: the same for a ring
const KIND = [
  { id: 'spear', name: 'Spearmen', rad: 0.31, sp: 3.35, life: 1, size: 1, jade: 1, arm: 1, armIn: 1, ring: 1 },
  {
    id: 'lantern',
    name: 'Lantern bearers',
    rad: 0.31,
    sp: 3.6,
    mood: KEEP,
    keep: [6, 11],
    life: 1.4,
    size: 1,
    jade: 1,
    arm: 1,
    armIn: 1,
    ring: 1,
    hint: 'they throw fire at the marked places',
  },
  { id: 'guard', name: 'Guards', rad: 0.47, sp: 2.6, life: 8, size: 1.55, jade: 8, arm: 1, armIn: 1, ring: 2.2 },
  {
    id: 'shield',
    name: 'The shield block',
    rad: 0.42,
    sp: 2.4,
    life: 3,
    size: 1.22,
    jade: 3,
    arm: 0.45,
    armIn: 0.03,
    ring: 1.6,
    hint: 'no rocket gets through. Draw round it',
  },
  { id: 'archer', name: 'Archers', rad: 0.31, sp: 3.5, life: 1, size: 1.02, jade: 2, arm: 1, armIn: 1, ring: 1, hint: 'keep off the marked ground' },
  {
    id: 'sweeper',
    name: 'Sweepers',
    rad: 0.33,
    sp: 5.6,
    mood: KEEP,
    keep: [7, 13],
    life: 1.6,
    size: 1.12,
    jade: 5,
    arm: 1,
    armIn: 1,
    ring: 1,
    hint: 'they wipe your line away',
  },
  {
    id: 'water',
    name: 'Water carriers',
    rad: 0.36,
    sp: 4,
    mood: KEEP,
    keep: [6, 9.5],
    life: 3,
    size: 1.15,
    jade: 5,
    arm: 1,
    armIn: 1,
    ring: 1.5,
    hint: 'your line does not hold on wet ground',
  },
  {
    id: 'drummer',
    name: 'A drummer',
    rad: 0.47,
    sp: 2.7,
    mood: KEEP,
    keep: [7, 10.5],
    life: 6,
    size: 1.6,
    jade: 20,
    arm: 0.12,
    armIn: 0.12,
    ring: 6,
    hint: 'he makes them fast. Draw round him',
  },
  {
    id: 'rider',
    name: 'Riders',
    rad: 0.49,
    sp: 5.2,
    mood: KEEP,
    keep: [11, 16.5],
    life: 7,
    size: 1.3,
    jade: 14,
    arm: 0.4,
    armIn: 0.4,
    ring: 4,
    hint: 'they cut through your line',
  },
  {
    id: 'jar',
    name: 'Jar carriers',
    rad: 0.4,
    sp: 3.1,
    life: 2,
    size: 1.18,
    jade: 3,
    arm: 1,
    armIn: 1,
    ring: 2,
    hint: 'let them burst among their own',
  },
  {
    id: 'standard',
    name: 'A standard bearer',
    rad: 0.42,
    sp: 3,
    life: 6,
    size: 1.4,
    jade: 15,
    arm: 0.3,
    armIn: 0.3,
    ring: 4,
    hint: 'the ranks stand by him. Without him they fall apart',
  },
  {
    // he does not fall by damage: night/captain.js counts what brings him down
    id: 'captain',
    name: 'A captain',
    rad: 0.5,
    sp: 3.6,
    life: 60,
    size: 1.5,
    jade: 40,
    arm: 0,
    armIn: 0,
    ring: 0,
    hint: 'go right through his third blow, then strike',
  },
];
const kindNo = Object.fromEntries(KIND.map((k, i) => [k.id, i]));
// everybody has his own usual speed. One spearman in twelve is a runner: nearly as fast as the hero, so nobody can only run away from them
const RUNNER = 0.9,
  paceOf = (i) => KIND[ty[i]].sp * (0.85 + sd[i] * 0.3) * (!ty[i] && sd[i] > RUNNER ? 1.65 : 1) * dir.quick;
const within = (v, m = 3) => clamp(v, m - HALF, HALF - m);
const life = (t) => 14 * KIND[t].life * hpMul();
let byRing = false; // while a ring breaks what is inside it: 1 and its embers, so 4 = nothing holds
const armour = (i) => {
  if (byRing && behindShields(i)) return 0.02; // the shields are locked: only the outer ranks give way (night/captain.js)
  if (yardOn && ty[i] === 11) return +(!!byRing || cause === 'strike'); // the captain in the master's yard stands open
  const k = KIND[ty[i]];
  if (byRing) return byRing > 3 ? 1 : k.ring;
  // in the ranks of the host they cover each other: it takes a ring to break a block
  return fm[i] ? k.armIn * (drillAt[fm[i]]?.kind === 'host' ? 0.65 : 1) : k.arm;
};
const swell = col(new Float32Array(MAXA)); // 0 to 1: how far the thing he is about to throw or ride has filled. Nobody throws or charges before it is 1
const act = col(F('act')), // 0 at rest … 1 the full pose (bow drawn, shield up, drum struck): for the drawing
  kt = col(F()), // the clock of what he is doing
  km = col(new Uint8Array(MAXA)), // what he is doing
  kx = col(F()),
  kz = col(F()); // and where
const setKind = (i, t) => {
  ty[i] = t;
  kindsNew++;
  rad[i] = KIND[t].rad;
  sp[i] = paceOf(i);
  hp[i] = life(t);
  km[i] = swell[i] = 0;
  kt[i] = R() * 1.5;
  if (!fm[i]) {
    mood[i] = KIND[t].mood || CHASE;
    [tx[i], tz[i]] = KIND[t].keep || [0, 0];
  }
};
// who must not be hidden in the crowd: how many of each kind are awake (counted in stepKinds)
const kindN = new Uint16Array(KIND.length);
let kindC = new Uint16Array(KIND.length);
// the first time in a night that a kind comes near (what it does is said by the first meeting, night/meet.js and pages/who.js)
function meet(t) {
  if (events['met' + t] || state !== 'play') return;
  events['met' + t] = 1;
  save.add('foes.seen.' + KIND[t].id); // the badge "Old faces" counts these
  emit('newkind', { ty: t, id: KIND[t].id });
}
const inView = (x, z) => nearView(x, z, cam.D * 0.52, cam.D * 0.33);

function dust(x, z, n, up = 1.4) {
  for (let k = 0; k < n; k++)
    puff(x + rr(-0.3, 0.3), 0.3, z + rr(-0.3, 0.3), rr(-1, 1), up, rr(-1, 1), rr(0.35, 0.7), rr(0.5, 0.9), 0.75, 0.68, 0.56, 0.4);
}
function splash(x, z, n, y = 0.6) {
  for (let k = 0; k < n; k++) part(x, y, z, rr(-3, 3), rr(1.5, 5), rr(-3, 3), rr(0.35, 0.6), rr(0.06, 0.1), 0, 1.2, 12, 0.35, 0.8, 1.1);
}
// n arrows come down on the marked ground of o; they don't look whom they hit
function arrowsFall(o, n) {
  snd.boom(1.6, o.x);
  for (let k = 0; k < n; k++) {
    let X, Z;
    if (o.r) {
      const a = R() * TAU,
        d = sqrt(R()) * o.r;
      X = o.x + cos(a) * d;
      Z = o.z + sin(a) * d;
    } else {
      const s = R() * o.len,
        w = rr(-1, 1) * o.hw;
      X = o.x + sin(o.a) * s + cos(o.a) * w;
      Z = o.z + cos(o.a) * s - sin(o.a) * w;
    }
    part(X, 2.2, Z, 0, -2.2, 0, 0.16, 0.05, 4, 0, 0, 0.1, 0.08, 0.08);
    if (k % 4 === 0) dust(X, Z, 1, 0.8);
  }
  const hits = [];
  near(o.x, o.z, o.r || o.len + 2, (i) => {
    if (ty[i] !== 4 && inOmen(o, px[i], pz[i]) && hits.length < 40) hits.push(i);
  });
  for (const i of hits) hurt(i, 14 * hpMul(), rr(-1, 1), rr(-1, 1), 1);
}
// arrows on marked ground: a round place at first, later a long bar across the hero's way
function volleyAt(f) {
  const h = hero,
    T = 1.5,
    lead = lerp(rr(0, 0.75), 1.15, dir.press), // the calmer the hero has it, the better they aim ahead
    x = within(h.x + h.vx * lead),
    z = within(h.z + h.vz * lead),
    bar = f.bar && R() < 0.5;
  const o = bar ? { x: x - h.uz * 7, z: z + h.ux * 7, a: atan2(h.uz, -h.ux), len: 14, hw: 1.5, dur: T } : { x, z, r: 3.1, dur: T };
  o.from = [f.x, f.z];
  o.f = (o) => {
    if (inRed(o)) heavy(20, o.from[0], o.from[1], 2, 'archer');
    arrowsFall(o, min(26, f.n * 2));
  };
  omen(o);
  snd.whistle(f.x);
}
function jarBang(x, z, quick) {
  const r = 3.9;
  omen({
    x,
    z,
    r,
    dur: quick ? 0.7 : 0.95,
    f() {
      explode(x, z, r, 45 * hpMul(), 12, [1, 0.4, 0.1], 3);
      if (hypot(hero.x - x, hero.z - z) < r - INSIDE) heavy(20, x, z, 2, 'jar');
    },
  });
}
// who breaks may leave something behind
function lastWord(i) {
  const t = ty[i],
    x = px[i],
    z = pz[i];
  if (t === 6) {
    splash(x, z, 14);
    if (!byRing) puddle(x, z, 2.3, 9);
  } else if (t === 9) {
    if (km[i] !== 2) jarBang(x, z, true);
  } else if (t === 7) {
    snd.gong(0.4);
    if (byRing && state === 'play') save.add('foes.rung.drummer');
  } else if (t === 10 && fm[i] && drillAt[fm[i]]) {
    dissolve(drillAt[fm[i]], 3);
  }
}

// what his body does just now, 0 to 1; the models read it. For everybody who throws or charges: how far it has filled (`swell`)
function pose(i, t, dt) {
  let a = 0,
    k = 9;
  if (t === 11) return; // the captain moves by himself (night/captain.js)
  if (swell[i]) return void (act[i] = swell[i]);
  if (t === 3) a = fm[i] ? 1 : 0;
  else if (t === 4) {
    const f = drillAt[fm[i]];
    if (f && f.mode === 1) return void (act[i] = min(1, f.mt / 1.5));
    k = 14;
  } else if (t === 5) a = km[i] === 1 ? 1 : 0;
  else if (t === 6) a = kt[i] > 3.9 ? 1 : 0;
  else if (t === 7) return void (act[i] = kt[i] > 0.7 ? min(1, (kt[i] - 0.7) * 2) : clamp(1 - kt[i] / 0.14, 0, 1)); // the sticks come down just before the beat, then rise slowly
  act[i] += (a - act[i]) * min(1, dt * k);
}
let fireN = 0,
  ridersOut = 0, // so many aim or charge just now
  ridersC = 0;
function stepKinds(dt) {
  const h = hero,
    live = h.alive && state !== 'title' && winT < 0;
  kindC.fill(0);
  ridersOut = ridersC;
  ridersC = 0;
  fireN = max(0, fireN - dt * lerp(0.9, 2.6, min(1, run / 300)));
  for (let i = nextOfKind(-1); i < nA; i = nextOfKind(i)) {
    const t = ty[i];
    if (!t || st[i] !== 1 || dead[i]) continue;
    kindC[t]++;
    pose(i, t, dt);
    if (t === 2 || t === 3 || t === 4 || t === 11 || !live) continue;
    const X = px[i],
      Z = pz[i],
      dx = h.x - X,
      dz = h.z - Z,
      d = sqrt(dx * dx + dz * dz) + 0.001;
    if (t > 4 && !events['met' + t] && d < 13) meet(t);
    if (daze[i] > 0 || py[i] > 0.4) {
      swell[i] = 0;
      continue;
    }
    kt[i] -= dt;
    switch (t) {
      case 1: // fire from a lantern, seldom enough to be seen: his lantern glows up first
        if (kt[i] <= 0 && !swell[i]) {
          kt[i] = rr(2.5, 5);
          if (d < 15 && d > 3 && fireN < 1 && run > 20) {
            fireN += 1;
            swell[i] = 0.01;
          }
        } else if (swell[i] && fills(i, dt, 1.2, d < 18)) {
          // never more than two at a time: one where he is, one ahead of him, so that turning round helps
          const there = omens.filter((o) => o.fire);
          const T = 1.35,
            far = there.length ? 1.1 : 0.1,
            x = within(h.x + h.vx * far),
            z = within(h.z + h.vz * far);
          if (there.length > (giants.some((g) => g.alive) ? 0 : 1) || there.some((o) => o.t < 0.6) || !wayOut({ x, z, r: 2.1, dur: T })) kt[i] = 1 + R();
          else {
            shoot(X, Z, x, z, T, 5, { foe: 1, r: 2.1, col: [1, 0.2, 0.04] });
            omen({ x, z, r: 2.1, dur: T, fire: 1 });
          }
        }
        break;
      case 5:
        sweeper(i, X, Z, d, dt);
        break;
      case 6: {
        if (!swell[i] && (kt[i] > 0 || d > 11)) break;
        if (!fills(i, dt, 1, d < 14)) break;
        // throws his two buckets where the hero is going to be
        kt[i] = rr(4.5, 6);
        const x = within(h.x + h.vx * 0.55),
          z = within(h.z + h.vz * 0.55);
        ux[i] = dx / d;
        uz[i] = dz / d;
        for (let k = 0; k < 16; k++)
          part(
            X,
            1.3,
            Z,
            ((x - X) / 0.9) * rr(0.85, 1.05),
            rr(7, 10),
            ((z - Z) / 0.9) * rr(0.85, 1.05),
            0.95,
            rr(0.07, 0.12),
            0,
            0.1,
            19,
            0.3,
            0.75,
            1.1,
          );
        omen({
          x,
          z,
          r: 2.9,
          dur: 0.95,
          soft: 1,
          f(o) {
            puddle(o.x, o.z, o.r, 10);
            splash(o.x, o.z, 12, 0.2);
          },
        });
        break;
      }
      case 7: {
        // stays behind his soldiers and drives them
        if (kt[i] <= 0) {
          kt[i] = 1.2;
          beats.push({ x: X, z: Z, r: 11, t: 0, life: 0.9 });
          if (d < 22) snd.gong(0.1);
          near(X, Z, 11, (j) => {
            if (ty[j] < 3 && !fm[j] && st[j] === 1) {
              sp[j] = paceOf(j) * 1.5;
              km[j] = 9; // under the drum
            }
          });
        }
        break;
      }
      case 8:
        rider(i, X, Z, dx, dz, d, dt);
        break;
      case 9:
        if (km[i] === 2) {
          mood[i] = STAND;
          if (kt[i] <= 0) hurt(i, 1e6, 0, 0, 4);
        } else if (d < 2.7) {
          km[i] = 2;
          kt[i] = 0.95;
          jarBang(X, Z);
        }
        swell[i] = km[i] === 2 ? 1 - max(0, kt[i]) / 0.95 : 0;
        break;
      case 10:
        // alone among many: he calls them into ranks
        if (!fm[i] && kt[i] <= 0) {
          kt[i] = 3;
          if (d < 24) rally(i);
        }
        break;
    }
  }
  // without a new beat its power is gone after two seconds
  if (tick % 60 === 0)
    for (let i = 0; i < nA; i++)
      if (km[i] && ty[i] < 3) {
        if (--km[i] < 7) {
          km[i] = 0;
          sp[i] = paceOf(i);
        }
      }
  kindN.set(kindC);
}
// what he is about to do fills up; true in the moment when it is full. If he can't do it any more it sinks again
function fills(i, dt, sec, can) {
  swell[i] = clamp(swell[i] + (can ? dt / sec : -dt * 2), 0, 1);
  if (swell[i] < 1) return false;
  swell[i] = 0;
  return true;
}
// 0 waits at a distance, 3 runs to the gunpowder, 1 sweeps: slowly at first, then faster and faster along the line
function sweeper(i, X, Z, d, dt) {
  if (km[i] === 1) {
    const a = sin(clk * 16 + sd[i] * 9) * 0.25,
      u = ux[i];
    ux[i] = u * cos(a) + uz[i] * sin(a);
    uz[i] = uz[i] * cos(a) - u * sin(a);
    if (tick % 5 === 0) dust(X + ux[i] * 0.8, Z + uz[i] * 0.8, 1);
    if (kt[i] > 0) return;
    if (cutLine(kx[i], kz[i], 1.15)) {
      dust(kx[i], kz[i], 5, 2);
      emit('swept', { x: kx[i], z: kz[i] });
      // one gap is enough to spoil a ring. He looks for the next one after a pause, and after five his broom is worn out
      if (++oz[i] >= 5) {
        setKind(i, 0);
        return free(i);
      }
      kt[i] = 1.1;
    }
    km[i] = 0;
  }
  if ((i + tick) % 8 === 0 && kt[i] <= 0) {
    const q = lineNear(X, Z, 30);
    if (q) {
      km[i] = 3;
      kx[i] = q[0];
      kz[i] = q[1];
      mood[i] = HOLD;
      tx[i] = q[0];
      tz[i] = q[1];
    } else if (km[i] || mood[i] !== KEEP) {
      km[i] = 0;
      mood[i] = KEEP;
      [tx[i], tz[i]] = KIND[5].keep;
    }
  }
  if (km[i] === 3) {
    const l = hypot(kx[i] - X, kz[i] - Z);
    if (tick % 7 === 0 && l > 2) dust(X, Z, 1, 0.7);
    if (l < 1) {
      km[i] = 1;
      kt[i] = 0.8;
      mood[i] = STAND;
    }
  }
}
// the long street in which both the rider and the hero are, if the place has streets: he charges along it from end to end
const streetOf = (X, Z) =>
  night.id === 'town' &&
  town?.streets?.find((s) => {
    const off = (x, z) => (s.x0 === s.x1 ? abs(x - s.x0) : abs(z - s.z0));
    return off(X, Z) < s.w && off(hero.x, hero.z) < s.w;
  });
// 0 trots to a good distance, 4 his horse paws the ground, 1 aims (the lane is shown), 2 charges, 3 is out of breath: now he can be ringed
const PAW = 0.9;
function rider(i, X, Z, dx, dz, d, dt) {
  const f = fm[i] && drillAt[fm[i]];
  if (f) {
    if (f.kind !== 'gate') return;
    f.riders = 1;
    if (!f.go) return;
    // straight through the gap, along the lane that the gate has shown
    fm[i] = 0;
    km[i] = 2;
    kt[i] = (f.lane + f.r + 2) / 21;
    kx[i] = f.a;
    ux[i] = sin(f.a);
    uz[i] = cos(f.a);
    ox[i] = 0;
    mood[i] = STAND;
    snd.dash();
  }
  const m = km[i];
  swell[i] = m === 4 ? (0.45 * (PAW - max(0, kt[i]))) / PAW : m === 1 ? 1 - (0.55 * max(0, kt[i])) / 1.15 : m === 2 ? 1 : 0;
  if (m === 0) {
    if (
      kt[i] <= 0 &&
      d > 8.5 &&
      d < 18.5 &&
      !solid[clampCell((X + hero.x) / 2, (Z + hero.z) / 2)] &&
      ridersOut < 1 + (run > 240) &&
      !(dir.hush > 0)
    ) {
      ridersOut++;
      km[i] = 4;
      kt[i] = PAW;
      mood[i] = STAND;
    }
  } else if (m === 4) {
    ridersC++;
    ux[i] += (dx / d - ux[i]) * min(1, dt * 6);
    uz[i] += (dz / d - uz[i]) * min(1, dt * 6);
    if (tick % 9 === 0) puff(X, 0.1, Z, -ux[i] * 1.5, 0.6, -uz[i] * 1.5, 0.4, 0.5, 0.45, 0.4, 0.36, 0.3);
    if (dir.hush > 0 || d > 24) {
      km[i] = 0;
      kt[i] = 1;
      mood[i] = KEEP;
    } else if (kt[i] <= 0) {
      km[i] = 1;
      kt[i] = 1.15;
      kx[i] = atan2(dx + hero.vx * 0.5, dz + hero.vz * 0.5);
      kz[i] = min(d + 12, 28);
      const s = streetOf(X, Z);
      if (s) {
        kx[i] = s.x0 === s.x1 ? (dz > 0 ? 0 : PI) : dx > 0 ? PI / 2 : -PI / 2;
        kz[i] = min(d + 22, 42);
      }
      // he waits until the hero has somewhere to go
      if (!wayOut({ x: X, z: Z, a: kx[i], len: kz[i], hw: 1.15, dur: 1.15 + d / 22 })) return void ((km[i] = 0), (kt[i] = 0.6));
      mood[i] = STAND;
      const id = who[i],
        rides = () => at[id] >= 0 && !dead[at[id]] && (km[at[id]] === 1 || km[at[id]] === 2);
      omen({ x: X, z: Z, a: kx[i], len: kz[i], hw: 1.15, dur: 1.15 + d / 22, until: rides }); // full when he comes past the hero, and red until he has gone by
      snd.whistle(X);
    }
  } else if (m === 1) {
    ridersC++;
    ux[i] = sin(kx[i]);
    uz[i] = cos(kx[i]);
    if (tick % 6 === 0) dust(X, Z, 1);
    if (kt[i] <= 0) {
      km[i] = 2;
      kt[i] = kz[i] / 21;
      ox[i] = 0;
      snd.dash();
    }
  } else if (m === 2) {
    ridersC++;
    vx[i] = sin(kx[i]) * 22.5; // the crowd takes a little of it away in every step
    vz[i] = cos(kx[i]) * 22.5;
    cutLine(X, Z, 1);
    if (tick % 2 === 0) dust(X, Z, 1, 1);
    near(X, Z, 1.5, (j, x, z, l) => {
      if (j === i || ty[j] === 8 || !st[j]) return;
      // his own side jumps out of the way
      const s = x * uz[i] - z * ux[i] > 0 ? 1 : -1;
      vx[j] += uz[i] * s * 5;
      vz[j] -= ux[i] * s * 5;
      if (py[j] <= 0) vy[j] = 2.5;
    });
    if (!ox[i] && d < 1.45 && redUnder()) {
      ox[i] = 1;
      heavy(HEAVY.rider[0], X - ux[i], Z - uz[i], HEAVY.rider[1], struckBy(i, 'rider'));
    }
    if (kt[i] <= 0 || abs(X) > HALF - 3 || abs(Z) > HALF - 3 || solid[clampCell(X + ux[i], Z + uz[i])]) {
      km[i] = 3;
      kt[i] = 3.2;
    }
  } else {
    if (tick % 20 === 0) puff(X + ux[i], 1.5, Z + uz[i], ux[i], 1, uz[i], 0.5, 0.8, 0.9, 0.86, 0.78, 0.4);
    if (kt[i] <= 0) {
      km[i] = 0;
      kt[i] = rr(1, 2.5);
      mood[i] = KEEP;
      [tx[i], tz[i]] = KIND[8].keep;
    }
  }
}
// a standard bearer makes ranks out of a crowd, but only of those who are not at the hero's heels: they hunt on
const HEELS = 14; // metres
function rally(i) {
  const who = [];
  near(px[i], pz[i], 8, (j) => {
    if (j !== i && st[j] === 1 && ty[j] === 0 && !fm[j] && daze[j] <= 0 && hypot(px[j] - hero.x, pz[j] - hero.z) > HEELS) who.push(j);
  });
  if (who.length < 30) return;
  who.length = min(who.length, 120);
  const w = Math.ceil(sqrt(who.length));
  const f = muster('march', who, rows(w, Math.ceil(who.length / w)), { hold: 5, x: px[i], z: pz[i] });
  if (!f) return;
  fm[i] = f.id;
  mood[i] = STAND;
  ox[i] = 0;
  oz[i] = f.r * 0.72 + 1;
  dust(px[i], pz[i], 6);
}
