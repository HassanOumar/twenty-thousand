// ───────── side goals: things in the place that want to be ringed. One or two at a time.
//   newGoal('bell')   bell: calls thunder · lion: wakes and fights for you · kite: flies over you and drops crackers
//                     jar: its paint holds everybody fast for five seconds · shrine: heals
// They tell of themselves: coloured smoke rises from them, the dashed circle runs round them, and paper cranes fly from the hero to them.
let goals = [];
// where most of them stand, within r metres of the hero
function thickAt(r) {
  let b = null,
    bs = 3;
  for (let k = 0; k < 28; k++) {
    const a = R() * TAU,
      d = sqrt(R()) * r,
      x = within(hero.x + cos(a) * d, 2),
      z = within(hero.z + sin(a) * d, 2),
      c = clampCell(x, z),
      s = awc[c] * 2 + awc[c + 1] + awc[c - 1] + awc[c + GW] + awc[c - GW];
    if (s > bs) {
      bs = s;
      b = [x, z];
    }
  }
  return b;
}
const GOALS = {
  bell: {
    r: 3,
    smoke: 'indigo',
    act(q) {
      snd.gong(1.2);
      snd.play('bell', { x: q.x, v: 1, r: 3 });
      q.left = 14;
      q.next = 0.5;
      q.life = 8;
    },
    after(q, dt) {
      if ((q.next -= dt) > 0 || q.left <= 0) return;
      q.next = 0.34;
      q.left--;
      const s = thickAt(17);
      if (!s) return;
      const [x, z] = s;
      zigzag(x + rr(-2, 2), 17, z - 3, x, 0.3, z);
      zigzag(x + rr(-2, 2), 17, z - 3, x, 0.3, z);
      snd.zap(x);
      explode(x, z, 2.7, 34 * hpMul(), 9, [0.45, 0.75, 1], 3);
    },
  },
  lion: {
    r: 3.2,
    smoke: 'gold',
    act(q) {
      snd.play('lion', { x: q.x, v: 1, r: 3 });
      snd.gong(0.5);
      q.life = 32;
      q.a = 0;
      q.goalT = 0;
      dust(q.x, q.z, 20, 2);
      for (let k = 0; k < 14; k++) chip(q.x + rr(-1, 1), rr(0.5, 2), q.z + rr(-1, 1), rr(-5, 5), rr(3, 8), rr(-5, 5), rr(1, 2.4), R());
    },
    after(q, dt) {
      // runs where most of them stand, round the hero, and tramples them
      if ((q.goalT -= dt) <= 0 || hypot(q.gx - q.x, q.gz - q.z) < 1.6) {
        const s = thickAt(15) || [hero.x + cos(clk) * 4, hero.z + sin(clk) * 4];
        [q.gx, q.gz] = s;
        q.goalT = 1.6;
      }
      q.a = swing(q.a, atan2(q.gx - q.x, q.gz - q.z), 5 * dt);
      const v = 10.5;
      q.x = within(q.x + sin(q.a) * v * dt, 4);
      q.z = within(q.z + cos(q.a) * v * dt, 4);
      if (solid[clampCell(q.x + sin(q.a), q.z + cos(q.a))] === 1) q.a += 9 * dt;
      q.ph += v * dt * 1.1;
      if (tick % 5 === 0) {
        zone(q.x, q.z, 1.9, 13 * hpMul(), 9, 5);
        dust(q.x - sin(q.a), q.z - cos(q.a), 1);
      }
      if (q.life < 0.1)
        for (let k = 0; k < 20; k++) chip(q.x + rr(-1, 1), rr(0.5, 2), q.z + rr(-1, 1), rr(-3, 3), rr(2, 6), rr(-3, 3), rr(1, 2.6), R());
    },
  },
  kite: {
    r: 3,
    smoke: 'rose',
    act(q) {
      snd.play('kite', { x: q.x, v: 1 });
      snd.dash();
      q.life = 34;
      q.next = 0.6;
    },
    after(q, dt) {
      const a = clk * 1.1,
        X = hero.x + cos(a) * 4.5,
        Z = hero.z + sin(a) * 3.5,
        k = 1 - exp(-2.4 * dt);
      q.x += (X - q.x) * k;
      q.z += (Z - q.z) * k;
      q.y = lerp(q.y ?? 3, 6 + sin(clk * 2) * 0.5, k);
      q.a = -a;
      if ((q.next -= dt) > 0) return;
      q.next = 0.85;
      const s = dense(hero.x, hero.z, 10, 18);
      if (s) shoot(q.x, q.z, s[0], s[1], 0.5, 1.5, { r: 1.9, d: 26 * hpMul(), f: 8, col: [1, 0.35, 0.55], gen: 3 });
    },
  },
  jar: {
    r: 3,
    smoke: 'vermilion',
    act(q) {
      snd.play('jar', { x: q.x, v: 1, r: 3 });
      snd.boom(5, q.x);
      const names = ['malachite', 'gold', 'rose', 'indigo'];
      for (let k = 0; k < 40; k++) {
        const a = R() * TAU,
          d = sqrt(R()) * 14,
          c = PIG[names[k % 4]];
        stain(q.x + cos(a) * d, q.z + sin(a) * d, rr(1.2, 3), names[k % 4], 0.8);
        part(q.x, 1, q.z, cos(a) * d * 0.9, rr(6, 11), sin(a) * d * 0.9, rr(0.9, 1.3), rr(0.12, 0.22), 0, 0.3, 15, c[0], c[1], c[2]);
      }
      near(q.x, q.z, 14, (i) => {
        if (st[i] !== 1 || ty[i] === 8) return;
        fm[i] = 0;
        mood[i] = STAND;
        daze[i] = 5 + R();
      });
      q.life = 0.05;
    },
  },
  shrine: {
    r: 2.8,
    smoke: 'heal', // green is health
    act(q) {
      snd.play('shrine', { x: q.x, v: 1 });
      snd.level?.();
      hero.hp = min(hero.max, hero.hp + hero.max * (0.36 + 0.1 * dir.mercy));
      ring3(hero.x, hero.z, 5, 0.6, [0.4, 1, 0.7], 1.4);
      for (let k = 0; k < 30; k++)
        part(
          q.x,
          1.4,
          q.z,
          (hero.x - q.x) * rr(0.7, 1.2),
          rr(1, 4),
          (hero.z - q.z) * rr(0.7, 1.2),
          rr(0.6, 1),
          rr(0.08, 0.14),
          0,
          0.6,
          3,
          0.3,
          0.75,
          0.45,
        );
      q.life = 1.5;
    },
  },
};
on('reset', () => (goals = []));
// how much stands round a place, in a circle of 6 and one of 8.5 m: towers, hills, stones
function crowdedBy(x, z) {
  let n = 0;
  for (let q = 0; q < 24; q++)
    if (solid[clampCell(x + cos(q * 0.785) * (q < 8 ? 4.5 : q < 16 ? 6.5 : 8.5), z + sin(q * 0.785) * (q < 8 ? 4.5 : q < 16 ? 6.5 : 8.5))]) n++;
  return n;
}
// a free place where one can run round it, if possible with nothing else in the way
function goalSpot(r, near0 = 8, far0 = 17) {
  let b = null,
    ok = false,
    bs = 1e9;
  for (let k = 0; k < 90; k++) {
    const a = R() * TAU,
      d = rr(near0, far0),
      x = hero.x + cos(a) * d,
      z = hero.z + sin(a) * d * 0.8;
    if (abs(x) > HALF - r - 4 || abs(z) > HALF - r - 4) continue;
    let bad = 0;
    for (let q = 0; q < 16; q++) {
      const X = x + cos((q / 16) * TAU) * (q % 2 ? r + 1.6 : r * 0.6),
        Z = z + sin((q / 16) * TAU) * (q % 2 ? r + 1.6 : r * 0.6),
        c = clampCell(X, Z);
      bad += (solid[c] ? 50 : 0) + cnt[c];
    }
    for (const g of goals) if (hypot(g.x - x, g.z - z) < 9) bad += 60;
    const all = bad + crowdedBy(x, z) * 8;
    if (bad < 50 ? !ok || all < bs : !ok && all < bs) {
      ok ||= bad < 50;
      bs = all;
      b = [x, z];
    }
  }
  return ok ? b : null;
}
function newGoal(kind, x, z) {
  const K = GOALS[kind];
  if (!K || goals.filter((g) => !g.done).length > 1) return null;
  if (x === undefined) {
    const s = goalSpot(K.r);
    if (!s) return void setT('goal', 4, () => state === 'play' && newGoal(kind)); // no room just now
    [x, z] = s;
  }
  const q = { kind, x, z, r: K.r, t: 0, a: 0, ph: 0, done: false, life: 1, crane: 0.8 };
  // whoever sleeps there is pushed aside
  near(x, z, K.r + 0.9, (i, dx, dz, d) => {
    if (st[i] === 2) return;
    px[i] = x + (dx / d) * (K.r + 1.2 + R());
    pz[i] = z + (dz / d) * (K.r + 1.2 + R());
  });
  dust(x, z, 12, 2);
  goals.push(q);
  emit('goalnew', q);
  return q;
}
on('ring', (b) => {
  for (const q of goals) if (!q.done && inRing(b.poly, q.x, q.z)) q.rung = b;
});
on('ringblast', (b) => {
  for (const q of goals)
    if (q.rung === b && !q.done) {
      q.done = true;
      GOALS[q.kind].act(q);
      emit('goaldone', q);
    }
});
function stepGoals(dt) {
  for (let k = goals.length; k--;) {
    const q = goals[k],
      K = GOALS[q.kind];
    q.t += dt;
    if (q.done) {
      K.after?.(q, dt);
      if ((q.life -= dt) <= 0) goals.splice(k, 1);
      continue;
    }
    if (q.stay && q.t > q.stay) {
      dust(q.x, q.z, 14, 2);
      goals.splice(k, 1);
      continue;
    }
    // smoke, seen from far
    const c = PIG[K.smoke];
    if (tick % 7 === 0)
      dyePuff(
        q.x + rr(-0.2, 0.2),
        q.kind === 'shrine' ? 3.7 : 2.6,
        q.z + rr(-0.2, 0.2),
        0.5,
        3.2,
        rr(-0.2, 0.2),
        rr(0.5, 0.9),
        2.4,
        c,
        q.kind === 'shrine' ? 0.8 : 0.55,
      );
    if (q.kind === 'shrine' && !q.mark) q.mark = stain(q.x, q.z, 3, 'heal', 0.55) || 1; // a green pool on the ground, to be seen from above
    // cranes show the way when it is out of sight; during an order only its own mark points somewhere
    if ((q.crane -= dt) <= 0 && !orders.now) {
      q.crane = 1.5;
      cranes(q.x, q.z, c);
    }
  }
}

// ───────── what they look like
const GOAL_MESH = {
  bell(m) {
    m.box(-1.15, 1.5, 0, 0.12, 1.5, 0.16, 0, 7, 0.8)
      .box(1.15, 1.5, 0, 0.12, 1.5, 0.16, 0, 7, 0.8)
      .box(0, 2.95, 0, 1.6, 0.12, 0.2, 0, 7)
      .box(0, 3.15, 0, 1.75, 0.07, 0.34, 0, 7, 0.8);
    return m
      .lathe(
        [
          [0.72, 0.75],
          [0.7, 0.95],
          [0.56, 1.25],
          [0.5, 1.9],
          [0.36, 2.3],
          [0, 2.45],
        ],
        14,
        0,
        6,
      )
      .lathe(
        [
          [0.75, 0.72],
          [0.77, 0.8],
          [0.72, 0.88],
        ],
        14,
        0,
        7,
      )
      .box(0, 2.6, 0, 0.06, 0.3, 0.06, 0, 7);
  },
  lion(m) {
    m.lathe(
      [
        [0, 0.45],
        [0.5, 0.55],
        [0.62, 0.95],
        [0.45, 1.3],
        [0, 1.4],
      ],
      10,
      0,
      9,
      0,
      -0.35,
      0.95,
      1.7,
    );
    m.lathe(
      [
        [0, 0.75],
        [0.5, 0.85],
        [0.66, 1.25],
        [0.5, 1.65],
        [0, 1.8],
      ],
      10,
      0,
      9,
      0,
      0.75,
      1,
      0.8,
    ).lathe(
      [
        [0, 0.95],
        [0.3, 1.0],
        [0.36, 1.25],
        [0.25, 1.5],
        [0, 1.55],
      ],
      8,
      0,
      0,
      0,
      1.2,
      1,
      0.9,
    );
    m.box(-0.13, 1.3, 1.52, 0.05, 0.05, 0.04, 0, 7).box(0.13, 1.3, 1.52, 0.05, 0.05, 0.04, 0, 7).box(0, 1.05, 1.5, 0.17, 0.05, 0.06, 0, 7);
    for (const [x, z, p] of [
      [-0.36, 0.7, 1],
      [0.36, 0.7, 2],
      [-0.36, -0.95, 2],
      [0.36, -0.95, 1],
    ])
      m.box(x, 0.3, z, 0.17, 0.32, 0.22, p, 9);
    for (let k = 0; k < 7; k++)
      m.spike([cos(k * 0.52) * 0.5, 1.3 + sin(k * 0.52) * 0.42, 0.75], [cos(k * 0.52) * 0.95, 1.35 + sin(k * 0.52) * 0.8, 0.5], 0.15, 0, 9);
    return m.spike([0, 1.1, -1.3], [0, 1.9, -1.8], 0.14, 0, 9);
  },
  kite(m) {
    m.quad([0, 0, 1.3], [1.7, 0.25, -0.1], [0, 0, -0.9], [-1.7, 0.25, -0.1], 0).quad(
      [-1.7, 0.24, -0.1],
      [0, -0.01, -0.9],
      [1.7, 0.24, -0.1],
      [0, -0.01, 1.3],
      0,
    );
    return m
      .box(0, 0.05, 0.2, 0.04, 0.03, 1.1, 0, 7)
      .box(0, 0.12, -0.08, 1.6, 0.03, 0.04, 0, 7)
      .box(0, -0.05, -1.5, 0.05, 0.02, 0.7, 0, 3)
      .box(0.5, 0.12, 0.25, 0.16, 0.02, 0.16, 0, 7)
      .box(-0.5, 0.12, 0.25, 0.16, 0.02, 0.16, 0, 7);
  },
  stake: (m) =>
    m
      .box(0, 0.6, 0, 0.1, 0.65, 0.1, 0, 7)
      .lathe(
        [
          [0.3, 0],
          [0.26, 0.2],
          [0, 0.22],
        ],
        8,
        0,
        9,
      )
      .box(0, 2.2, 0, 0.025, 1.3, 0.025, 0, 7),
  jar: (m) =>
    m
      .lathe(
        [
          [0.4, 0],
          [0.62, 0.3],
          [0.86, 0.95],
          [0.78, 1.5],
          [0.42, 1.85],
          [0.46, 2.0],
          [0.5, 2.05],
          [0, 2.1],
        ],
        14,
        0,
        0,
      )
      .lathe(
        [
          [0.86, 0.85],
          [0.89, 0.95],
          [0.86, 1.05],
        ],
        14,
        0,
        3,
      )
      .lathe(
        [
          [0.52, 1.98],
          [0.5, 2.18],
          [0, 2.3],
        ],
        10,
        0,
        7,
      ),
  // paper walls under a roof of malachite with lifted corners, and on top a gourd, the healers' sign, that burns green. All of it is material 29: soldiers/figure-paint.js
  shrine(m) {
    m.box(0, 0.08, 0, 0.8, 0.08, 0.8, 0, 29).box(0, 0.22, 0, 0.64, 0.06, 0.64, 0, 29).box(0, 0.72, 0, 0.42, 0.44, 0.42, 0, 29);
    for (const x of [-0.52, 0.52]) for (const z of [-0.52, 0.52]) m.box(x, 0.72, z, 0.05, 0.46, 0.05, 0, 29);
    const eave = [
      [1.02, 1.08, 0.26],
      [0.97, 1.15, 0.25],
      [0.7, 1.29, 0.1],
      [0.42, 1.5, 0.03],
      [0.14, 1.78, 0],
    ];
    m.net(
      eave.map(([r, y, lift]) =>
        Array.from({ length: 25 }, (_, k) => {
          const t = ((k % 24) / 24) * TAU,
            e = max(abs(sin(t)), abs(cos(t))),
            corner = ((1 / e - 1) / 0.4142) ** 2;
          return [(sin(t) / e) * r, y + lift * corner, (cos(t) / e) * r];
        }),
      ),
      0,
      29,
      true,
    );
    return m.lathe(
      [
        [0.15, 1.76],
        [0.29, 1.9],
        [0.33, 2.04],
        [0.27, 2.2],
        [0.12, 2.33],
        [0.2, 2.44],
        [0.21, 2.54],
        [0.12, 2.66],
        [0, 2.72],
      ],
      12,
      0,
      29,
    );
  },
};
let goalGear = null;
on('lights', () => {
  if (!goals.length) return;
  if (!goalGear) {
    goalGear = {};
    for (const k in GOAL_MESH) {
      const inst = new Inst(4, 3);
      goalGear[k] = { inst, mesh: GOAL_MESH[k](new Mesh()).done(inst) };
    }
  }
  for (const k in goalGear) goalGear[k].inst.n = 0;
  const put = (k, x, y, z, a, s, ph, w) => {
    const g = goalGear[k].inst;
    if (g.n < 4) g.d.set([x, y, z, ph, 0, 0, sin(a), cos(a), 0, s, 0.3, w], g.n++ * 12);
  };
  for (const q of goals) {
    const up = min(1, q.t * 2.5),
      rise = (1 - up) * (1 - up);
    if (!q.done) ringSign(q.x, q.z, q.r + 0.5 + sin(clk * 3) * 0.08, up);
    if (q.kind === 'shrine' && !q.done) light(q.x, q.z, 10, 2.9, 0.22, 2.3 + 0.2 * sin(clk * 2), 0.7, 0.5); // whoever needs it finds it at once
    if (q.kind === 'kite') {
      if (!q.done) put('stake', q.x, -rise * 2, q.z, 0, 1, 0, 0);
      put('kite', q.x, q.done ? q.y : 3.4 + sin(clk * 1.7) * 0.25 - rise * 3, q.z, q.done ? q.a : sin(clk * 0.8) * 0.4, 1.15, 0, 0);
    } else if (q.kind === 'bell') put('bell', q.x, -rise * 3, q.z, q.done ? sin(q.t * 9) * 0.25 * min(1, q.life / 6) : 0, 1.1, 0, 0);
    else if (q.kind === 'jar' && q.done) continue;
    else
      put(
        q.kind,
        q.x,
        -rise * 2.5,
        q.z,
        q.a,
        q.kind === 'lion' ? 1.35 : q.kind === 'shrine' ? 1.35 : 1.15,
        q.ph * 2.2,
        q.kind === 'lion' && q.done ? 1 : 0,
      );
  }
  for (const k in goalGear) goalGear[k].inst.send();
});
on('drawSolid', () => {
  if (!goals.length || !goalGear) return;
  pAct.use({ uAnim: 1, uAtk: 0.02, uCrack: 0.6, uGlow: 0.4 });
  for (const k in goalGear) if (goalGear[k].inst.n) goalGear[k].mesh.draw(goalGear[k].inst.n);
});
