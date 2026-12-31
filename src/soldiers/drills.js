// ───────── the army as an army: blocks in step, wedges, a noose, jaws, a mill, a spiral, streams, ranks that open for a rider
// A drill is one formation: an anchor (x, z, looking along a) that moves, and soldiers who hold their own place (ox, oz) round it.
//   muster('march', who, rows(12, 10), { … })   who = list of soldiers        dissolve(f, 3)   they stand dazed for 3 s, then everybody for himself
// For the crowd (soldiers/army.js) they are in the mood STAND: they do nothing by themselves, stepDrills() sets their speed.
const fm = col(new Uint8Array(MAXA)), // his drill, 0 = none
  ox = col(F()), // his place in it: to the right
  oz = col(F()), // and to the front
  daze = col(F('daze')), // seconds that he still stands there helpless
  squad = col(new Uint16Array(MAXA)); // the sleeping block he belongs to
const drillAt = new Array(256).fill(null);
let drills = [],
  squads = []; // sleeping blocks: { id, x, z, n }
const fresh = (i) => {
  fm[i] = squad[i] = km[i] = act[i] = 0;
  daze[i] = ox[i] = oz[i] = kx[i] = kz[i] = 0;
  kt[i] = sd[i] * 1.5;
};
on('reset', () => {
  drills = [];
  drillAt.fill(null);
  findSquads();
});
// whatever sleeps in the same field of about ten metres is one block. In the pit that is exactly a block of 14 by 14.
function findSquads() {
  const m = new Map(),
    F = place.field; // some places have their blocks on the fields of the host
  for (let i = 0; i < nA; i++) {
    if (st[i]) continue;
    const key = F ? floor(pz[i] / F + 50) * 200 + floor(px[i] / F + 50) : floor((pz[i] + HALF - 2) / 10.6) * 200 + floor((px[i] + HALF - 2) / 10.4);
    let s = m.get(key);
    if (!s) {
      if (m.size >= 1000) continue;
      m.set(key, (s = { id: m.size + 1, x: 0, z: 0, n: 0 }));
    }
    s.x += px[i];
    s.z += pz[i];
    s.n++;
    squad[i] = s.id;
  }
  squads = [...m.values()];
  for (const s of squads) {
    s.x /= s.n;
    s.z /= s.n;
  }
}
const sleepersOf = (s) => {
  const o = [];
  for (let i = 0; i < nA; i++) if (squad[i] === s.id && !st[i] && !dead[i]) o.push(i);
  return o;
};
// the sleeping block that fits best: about `want` metres from the hero, at least `n` soldiers
function pickSquad(want, n = 40, far = 200) {
  let b = null,
    bs = 1e9;
  for (const s of squads) {
    if (s.n < n || place.flooded?.(s.x, s.z)) continue;
    const d = hypot(s.x - hero.x, s.z - hero.z);
    if (d > far) continue;
    // rather from where he is running to than from behind him
    const q = abs(d - want) + R() * 7 - ((s.x - hero.x) * hero.vx + (s.z - hero.z) * hero.vz) / (d + 0.1);
    if (q < bs) {
      bs = q;
      b = s;
    }
  }
  if (!b) return null;
  const who = sleepersOf(b);
  b.n = who.length;
  return who.length >= n ? { s: b, who } : pickSquad(want, n, far);
}

// ───────── places in a formation: [to the right, to the front], front rank first
const rows = (w, h, gx = 0.72, gz = 0.78) => {
  const o = [];
  for (let r = 0; r < h; r++) for (let f = 0; f < w; f++) o.push([(f - (w - 1) / 2) * gx, ((h - 1) / 2 - r) * gz]);
  return o;
};
const arrow = (n) => {
  const o = [];
  for (let r = 0; o.length < n; r++) for (let f = 0; f <= r && o.length < n; f++) o.push([(f - r / 2) * 0.8, -r * 0.74]);
  const m = o.reduce((a, p) => a + p[1], 0) / o.length;
  return o.map((p) => [p[0], p[1] - m]);
};
const swing = (a, b, by) => {
  const d = atan2(sin(b - a), cos(b - a));
  return a + clamp(d, -by, by);
};
function muster(kind, who, slots, o = {}) {
  let id = 1;
  while (id < 256 && drillAt[id]) id++;
  if (id > 255 || !who.length) return null;
  let x = 0,
    z = 0,
    r = 0;
  for (const i of who) {
    x += px[i];
    z += pz[i];
  }
  x /= who.length;
  z /= who.length;
  const f = {
    id,
    kind,
    x,
    z,
    a: atan2(hero.x - x, hero.z - z),
    t: 0,
    mode: 0,
    mt: 0,
    n: who.length,
    n0: who.length,
    m: 0,
    ph: 0,
    close: 0,
    v: 0,
    walk: 1,
    w: 0.7,
    ...o,
  };
  DRILL[kind].make?.(f);
  if (slots) {
    // who stands in front goes to the front, who stands on the right to the right: nobody has to cross the others
    const c = cos(f.a),
      s = sin(f.a),
      side = new Map(),
      front = new Map();
    for (const i of who) {
      side.set(i, (px[i] - f.x) * c - (pz[i] - f.z) * s);
      front.set(i, (px[i] - f.x) * s + (pz[i] - f.z) * c);
    }
    who.sort((a, b) => front.get(b) - front.get(a));
    for (let k = 0; k < who.length;) {
      let e = k + 1;
      while (e < who.length && e < slots.length && abs(slots[e][1] - slots[k][1]) < 0.01) e++;
      const part = who.slice(k, e).sort((a, b) => side.get(a) - side.get(b));
      for (let q = 0; q < part.length; q++) who[k + q] = part[q];
      k = e;
    }
    for (const p of slots) r = max(r, hypot(p[0], p[1]));
  }
  who.forEach((i, k) => {
    if (!st[i]) {
      st[i] = 1;
      hp[i] = max(hp[i], life(ty[i]));
    }
    squad[i] = 0;
    daze[i] = 0;
    fm[i] = id;
    mood[i] = STAND;
    if (slots) {
      const p = slots[k % slots.length];
      ox[i] = p[0];
      oz[i] = p[1];
    }
  });
  f.r = o.r || r;
  drillAt[id] = f;
  drills.push(f);
  emit('drill', f);
  return f;
}
function dissolve(f, dazed = 0) {
  if (f.gone) return;
  f.gone = 1;
  f.dazed = dazed;
  emit('dissolve', f);
}

// ───────── how the anchors move
// walks towards (gx, gz): in the open straight there, otherwise round the walls to the hero
function advance(f, gx, gz, v, dt, step = true) {
  let dx = gx - f.x,
    dz = gz - f.z;
  const d = hypot(dx, dz) + 0.001,
    c = clampCell(f.x, f.z);
  if (gx === hero.x && gz === hero.z && D[c] < 1e4 && D[c] - d > 2.2) {
    dx = fx[c];
    dz = fz[c];
  }
  f.a = swing(f.a, atan2(dx, dz), f.w * dt);
  // left, right, left, right: the whole block goes in one push per step
  const k = step ? 0.45 + 1.1 * max(0, sin((clk * TAU) / 0.62 + f.id)) : 1;
  f.v += (v * k - f.v) * min(1, dt * 9);
  f.x = clamp(f.x + sin(f.a) * f.v * dt, 4 - HALF, HALF - 4);
  f.z = clamp(f.z + cos(f.a) * f.v * dt, 4 - HALF, HALF - 4);
  f.ph += v * dt * 2.9;
  return d;
}
const toHero = (f) => hypot(hero.x - f.x, hero.z - f.z);
const go = (f, m) => {
  f.mode = m;
  f.mt = 0;
};
const DRILL = {
  // the ring of the order "Close the circle": it stands where it stands (night/orders.js)
  circle: { step: (f) => (f.a = 0) },
  // a block marches at the hero, presses for a few seconds, then breaks its ranks
  march: {
    step(f, dt) {
      const d = toHero(f),
        near0 = f.r * 0.75 + 1.5;
      advance(f, hero.x, hero.z, (d > 24 ? 4 : d < near0 + 3 ? 2.3 : 1.85) * f.walk, dt, false); // no step in time: only shields march in step
      if (d < near0) f.close += dt;
      if (f.close > (f.hold || 5) || f.n < f.n0 * 0.4) dissolve(f);
    },
  },
  // shield to shield: no weapon gets in, only a ring
  tortoise: {
    make: (f) => (f.w = 0.55),
    step(f, dt) {
      const d = toHero(f);
      advance(f, hero.x, hero.z, (d > 24 ? 5 : 1.75) * f.walk, dt);
      if (f.n < f.n0 * 0.55 || (d < f.r && (f.close += dt) > 14)) dissolve(f, 1.5);
    },
  },
  // an arrowhead: stands and stamps, then runs straight through
  wedge: {
    make: (f) => ((f.w = 1.6), (f.top = 9)),
    step(f, dt) {
      const d = toHero(f);
      if (f.mode === 0) {
        if (advance(f, hero.x, hero.z, d > 22 ? 5 : 3, dt) < 17 && f.t > 1.5) go(f, 1);
      } else if (f.mode === 1) {
        f.a = swing(f.a, atan2(hero.x - f.x, hero.z - f.z), (f.mt < 0.5 ? 1.8 : 0) * dt);
        f.v = 0;
        f.ph += dt * 14;
        if (f.mt >= 0.5 && !f.told) {
          f.told = 1;
          omen({ x: f.x, z: f.z, a: f.a, len: 27, hw: min(3.4, f.r * 0.62), dur: 1.05 + d / 7 }); // full when it reaches the hero
        }
        if (f.mt > 1.55) go(f, 2);
      } else if (f.mode === 2) {
        f.v += (7.6 - f.v) * min(1, dt * 5);
        f.x = clamp(f.x + sin(f.a) * f.v * dt, 3 - HALF, HALF - 3);
        f.z = clamp(f.z + cos(f.a) * f.v * dt, 3 - HALF, HALF - 3);
        f.ph += dt * 20;
        if (f.mt > 3.4) go(f, 3);
      } else if (f.mt > 2.6) {
        f.told = 0;
        go(f, 0);
        f.t = 0;
        if (++f.close > 2) dissolve(f);
      } else f.v = 0;
      if (f.n < f.n0 * 0.4) dissolve(f);
    },
  },
  // a circle of soldiers closes round the hero. There is a gate in it; who gets out sees it fall in on itself: a full pot for a ring
  noose: {
    make(f) {
      f.R ??= 17;
      f.min = 4.2;
      f.gate = R() * TAU;
      f.x = hero.x;
      f.z = hero.z;
    },
    step(f, dt) {
      const d = toHero(f);
      f.ph += dt * 9;
      if (f.mode === 0) {
        if (f.mt > 4) go(f, 1);
      } else if (f.mode === 1) {
        f.R = max(f.min, f.R - dt * 1.25);
        f.gate += dt * 0.12;
        f.x += clamp(hero.x - f.x, -1, 1) * 0.8 * dt;
        f.z += clamp(hero.z - f.z, -1, 1) * 0.8 * dt;
        if (d > f.R + 1.5 || f.R <= f.min) go(f, 2);
      } else {
        f.R = max(1.5, f.R - dt * 6);
        if (f.mt > 2) dissolve(f, d > 5 ? 3.5 : 0.6);
      }
      if (f.n < f.n0 * 0.35) dissolve(f);
    },
  },
  // two long lines, one on each side, clap together
  jaws: {
    make(f) {
      f.gap ??= 13;
      f.top = 9;
      f.x = hero.x;
      f.z = hero.z;
    },
    step(f, dt) {
      f.ph += dt * (f.mode ? 12 : 8);
      if (f.mode === 0) {
        if (f.mt > 3.2 && !f.told) {
          f.told = 1;
          omen({ x: f.x - sin(f.a + PI / 2) * f.len, z: f.z - cos(f.a + PI / 2) * f.len, a: f.a + PI / 2, len: f.len * 2, hw: 1.7, dur: 2.5 });
        }
        if (f.mt > 3.9) go(f, 1);
      } else if (f.mode === 1) {
        f.gap = max(0, f.gap - dt * 7.2);
        if (f.gap <= 0) {
          go(f, 2);
          emit('clap', f);
        }
      } else if (f.mt > 0.4) dissolve(f, 3.2);
    },
  },
  // four arms turn round a standard bearer
  mill: {
    make: (f) => (f.spin = (R() < 0.5 ? -1 : 1) * 0.3),
    step(f, dt) {
      const d = toHero(f);
      f.a += f.spin * min(1, f.t * 0.25) * dt;
      f.ph += dt * 9;
      if (d > 3) {
        f.x += ((hero.x - f.x) / d) * (d > 24 ? 4 : 1.1) * dt;
        f.z += ((hero.z - f.z) / d) * (d > 24 ? 4 : 1.1) * dt;
      }
      if (f.n < f.n0 * 0.35 || f.t > 40) dissolve(f);
    },
  },
  // a long thread of soldiers winds round a place and draws itself in
  spiral: {
    make(f) {
      f.turn = 0;
      f.tight = 1;
      f.wide ??= 0.72;
      f.top = 7;
    },
    step(f, dt) {
      f.turn += dt * 0.2 * min(1, f.t * 0.1);
      if (f.t > 9) f.tight = max(0.62, f.tight - dt * 0.012);
      f.ph += dt * 9;
      if (f.t > (f.last || 38) || f.n < f.n0 * 0.3) dissolve(f, 0.5);
    },
  },
  // a column that runs along a path (list of [x, z]) and at its end becomes a crowd
  stream: {
    make(f) {
      f.at = 0;
      f.cum = [0];
      for (let k = 1; k < f.path.length; k++) f.cum.push(f.cum[k - 1] + hypot(f.path[k][0] - f.path[k - 1][0], f.path[k][1] - f.path[k - 1][1]));
      f.long = f.cum[f.cum.length - 1];
      f.free = 1;
    },
    step(f, dt) {
      f.at += dt * (f.speed || 4.4);
      f.ph += dt * 12;
      if (f.n < 6) dissolve(f);
    },
  },
  // two ranks of archers: they stop outside, turn, and shoot at marked ground
  archers: {
    make(f) {
      f.w = 1.5;
      f.free = 1;
    },
    step(f, dt) {
      const d = toHero(f),
        a = atan2(hero.x - f.x, hero.z - f.z);
      if (f.mode === 0) {
        if (d > 15) advance(f, hero.x, hero.z, d > 24 ? 5.4 : 3.4, dt);
        else if (d < 9) {
          f.a = swing(f.a, a, f.w * dt);
          f.x = clamp(f.x - sin(a) * 2.8 * dt, 4 - HALF, HALF - 4);
          f.z = clamp(f.z - cos(a) * 2.8 * dt, 4 - HALF, HALF - 4);
          f.ph += dt * 9;
        } else f.a = swing(f.a, a, f.w * dt);
        if (d < 17 && f.mt > (f.wait || 1.6)) go(f, 1);
      } else if (f.mode === 1) {
        f.v = 0;
        f.a = swing(f.a, a, f.w * 0.5 * dt);
        if (!f.told) {
          f.told = 1;
          volleyAt(f);
        }
        if (f.mt > 1.6) {
          f.told = 0;
          f.wait = rr(2, 3) * (1 - 0.35 * dir.keen);
          go(f, 0);
        }
      }
      if (f.n < 5) dissolve(f);
    },
  },
  // a block that opens its ranks and lets a rider through
  gate: {
    make(f) {
      f.open = 0;
      f.w = 0.9;
    },
    step(f, dt) {
      const d = toHero(f);
      f.open = clamp(f.open + (f.mode === 1 || f.mode === 2 ? dt : -dt) * 2.4, 0, 1.5);
      if (f.mode === 0) {
        advance(f, hero.x, hero.z, d > 24 ? 5 : 2.2, dt);
        if (d < 15 && f.riders) {
          // the ranks open, and the lane out of the gap is shown at once
          go(f, 1);
          f.lane = min(d + 12, 28);
          omen({ x: f.x, z: f.z, a: f.a, len: f.lane, hw: 1.7, dur: 0.9 + (d + f.r + 2) / 22 });
        }
        if (d < f.r) f.close += dt;
      } else if (f.mode === 1) {
        f.v = 0;
        if (f.mt > 0.9) {
          f.go = 1; // the rider reads this
          go(f, 2);
        }
      } else if (f.mt > 3) {
        f.go = 0;
        go(f, 0);
      }
      if (f.close > 5 || f.n < f.n0 * 0.4) dissolve(f);
    },
  },
  // only stands and stamps, as a drill of its own (parades, a show, a guard round something)
  stand: {
    step(f, dt) {
      f.ph += dt * (f.beat || 0);
      if (f.turnBy) f.a += f.turnBy * dt;
      if (f.wakeAt && toHero(f) < f.wakeAt) dissolve(f, 0.3);
      if (f.n < f.n0 * 0.5) dissolve(f);
    },
  },
};
function onPath(f, s, o) {
  const c = f.cum,
    p = f.path;
  let k = 1;
  while (k < c.length - 1 && c[k] < s) k++;
  const q = (s - c[k - 1]) / (c[k] - c[k - 1] || 1);
  o.x = lerp(p[k - 1][0], p[k][0], q);
  o.z = lerp(p[k - 1][1], p[k][1], q);
  o.a = atan2(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]);
}
const spot = { x: 0, z: 0, a: 0 };
// ── a crowd of the host is no block: every man has a pace of his own. When it moves it pulls out into a stream, the quick ones in front, the slow ones up to
// TAIL metres behind, and narrower than it stood, so that it stays on its red road; when it stands it closes up again.
//   f.flow   0 to 1, how much of a stream it is      f.dx, f.dz   where it runs to
const TAIL = 9.5,
  // 64 kinds of men: how far one lags behind (few of them far), how he shifts from one foot to the other just now
  LAG = Array.from({ length: 64 }, (_, k) => Math.pow((k + 0.5) / 64, 2)),
  swayX = new Float32Array(64),
  swayZ = new Float32Array(64),
  // read twice with two different numbers of a man: how far off his place he stands (-1 to 1), and where he looks
  ASKEW = Float32Array.from({ length: 64 }, (_, k) => (((k * 37 + 11) % 64) + 0.5) / 32 - 1),
  // the others keep their figure, but not to the inch: so many metres off his place each man may stand
  RAGGED = { march: 0.8, wedge: 0.8, stream: 0.45, noose: 0.6, jaws: 0.4, mill: 0.35, spiral: 0.35, gate: 0.3, archers: 0.3 };
function stepFlow(f, dt) {
  const x = f.x - (f.wasX ?? f.x),
    z = f.z - (f.wasZ ?? f.z),
    v = hypot(x, z) / dt,
    to = f.lock ? 0 : clamp((v - 0.6) / 8, 0, 1);
  f.wasX = f.x;
  f.wasZ = f.z;
  f.flow = (f.flow || 0) + (to - (f.flow || 0)) * (1 - exp(-(to > (f.flow || 0) ? 3 : 1.3) * dt));
  if (v < 1 || v > 40) return;
  const k = f.flow < 0.06 ? 1 : 1 - exp(-6 * dt),
    X = lerp(f.dx || 0, x / (v * dt), k),
    Z = lerp(f.dz || 0, z / (v * dt), k),
    l = hypot(X, Z) || 1;
  f.dx = X / l;
  f.dz = Z / l;
}
function stepDrills(dt) {
  for (let k = 0; k < 64; k++) {
    swayX[k] = sin(clk * (0.5 + ((k * 7) % 13) * 0.09) + k * 2.4) * 0.24;
    swayZ[k] = sin(clk * (0.45 + ((k * 5) % 11) * 0.1) + k * 4.1) * 0.24;
  }
  for (const f of drills) {
    f.t += dt;
    f.mt += dt;
    if (f.late > 0) f.late = max(0, f.late - dt); // somebody still runs to his place in it
    f.m = 0;
    if (hero.alive || !f.gone) DRILL[f.kind].step(f, dt);
    if (f.kind === 'host') stepFlow(f, dt);
    f.c = cos(f.a);
    f.s = sin(f.a);
    f.rag = RAGGED[f.kind] || 0;
  }
  // blocks keep out of each other's way
  for (let a = 0; a < drills.length; a++)
    for (let b = a + 1; b < drills.length; b++) {
      const f = drills[a],
        g = drills[b];
      if (
        f.free ||
        g.free ||
        f.kind === 'noose' ||
        g.kind === 'noose' ||
        f.kind === 'spiral' ||
        g.kind === 'spiral' ||
        f.kind === 'jaws' ||
        g.kind === 'jaws'
      )
        continue;
      const h1 = f.kind === 'host',
        h2 = g.kind === 'host';
      if (h1 && h2) continue; // they have the board
      const dx = g.x - f.x,
        dz = g.z - f.z,
        d = hypot(dx, dz) + 0.01,
        q = (f.r + g.r) * 0.82;
      if (d < q) {
        const k = ((q - d) / d) * min(1, dt * 1.5);
        if (!h1) {
          f.x -= dx * k;
          f.z -= dz * k;
        }
        if (!h2) {
          g.x += dx * k;
          g.z += dz * k;
        }
      }
    }
  const turn = 1 - exp(-9 * dt),
    pull = 1 - exp(-16 * dt);
  for (let i = nextDrilled(-1); i < nA; i = nextDrilled(i)) {
    if (daze[i] > 0) {
      daze[i] -= dt;
      const a = sin(clk * 3 + sd[i] * 40) * 0.06,
        u = ux[i];
      ux[i] = u + uz[i] * a;
      uz[i] -= u * a;
      if (daze[i] <= 0) mood[i] = CHASE;
      continue;
    }
    const q = fm[i];
    if (!q) {
      if (act[i] && !ty[i] && !(scared[i] > 0)) act[i] = abs(act[i]) < 0.05 ? 0 : act[i] - Math.sign(act[i]) * dt * 4;
      continue;
    }
    const f = drillAt[q];
    if (!f || f.gone || st[i] !== 1) {
      fm[i] = 0;
      if (st[i] !== 1) continue;
      mood[i] = CHASE;
      if (f && f.dazed) {
        mood[i] = STAND;
        daze[i] = f.dazed * (0.7 + sd[i] * 0.6);
      }
      continue;
    }
    f.m++;
    if (py[i] > 0.05 || low[i] > 0.3) continue; // in the air or on his back
    let x,
      z,
      a = f.a,
      X = ox[i],
      Z = oz[i],
      own = 0, // how far his legs are from the step of the others
      pace = 6;
    const me = (sd[i] * 4096) | 0,
      no = me >> 6, // which of the 64 kinds he is
      no2 = me & 63;
    if (f.rag) {
      X += ASKEW[no] * (f.kind === 'noose' ? 0.06 : f.rag); // there X is an angle
      Z += ASKEW[no2] * f.rag;
      own = sd[i] * TAU;
    }
    switch (f.kind) {
      case 'host':
        if (f.flow > 0.02) {
          const w = f.flow,
            along = X * f.dx + Z * f.dz - (i === f.bearer ? 0 : LAG[no] * TAIL * w), // the flag is in front
            side = (X * f.dz - Z * f.dx) * (1 - 0.3 * w) + swayX[no] * 3 * w;
          x = f.x + along * f.dx + side * f.dz;
          z = f.z + along * f.dz - side * f.dx;
        } else {
          x = f.x + X;
          z = f.z + Z;
        }
        if (f.lock) a = f.look;
        else {
          if (f.phase !== 'kneel') {
            x += swayX[no];
            z += swayZ[no];
          }
          a = f.look + ASKEW[no2] * 0.45 + swayZ[no];
          own = sd[i] * TAU * (f.phase === 'stamp' || f.phase === 'wall' ? 0.12 : 1); // only when they stamp they stamp together
          pace = 4.2 + 1.8 * ASKEW[no2];
        }
        if (!ty[i]) {
          // spears down, on one knee, or upright
          const to = f.phase === 'stamp' || f.phase === 'run' ? 1 : f.phase === 'kneel' ? -1 : 0;
          if (f.lock)
            act[i] = 2; // shields edge to edge
          else if (act[i] > 1) act[i] = 0;
          else act[i] += clamp(to - act[i], -dt * 2.5, dt * 4);
        }
        break;
      case 'noose': {
        const t = f.gate + 0.42 + X * (TAU - 0.84);
        x = f.x + sin(t) * (f.R + Z);
        z = f.z + cos(t) * (f.R + Z);
        a = t + PI;
        break;
      }
      case 'circle':
        x = f.x + X;
        z = f.z + Z;
        a = atan2(-X, -Z);
        break;
      case 'jaws': {
        const y = Z + (Z < 0 ? -f.gap : f.gap);
        x = f.x + X * f.c + y * f.s;
        z = f.z - X * f.s + y * f.c;
        a = Z < 0 ? f.a : f.a + PI;
        break;
      }
      case 'spiral': {
        // X = metres along the thread, Z = which of its three ranks. Between two turns there is a lane of about three metres
        const w0 = sqrt((2 * X) / f.wide),
          q = f.wide * w0 * f.tight + Z,
          w = w0 * f.spin + f.turn * f.spin;
        x = f.x + sin(w) * q;
        z = f.z + cos(w) * q;
        a = w + (PI / 2) * f.spin;
        break;
      }
      case 'stream': {
        const s = f.at + Z;
        if (s < 0) {
          x = f.path[0][0] + X;
          z = f.path[0][1];
        } else if (s > f.long) {
          fm[i] = 0;
          mood[i] = CHASE;
          continue;
        } else {
          onPath(f, s, spot);
          a = spot.a;
          x = spot.x + X * cos(a);
          z = spot.z - X * sin(a);
        }
        break;
      }
      case 'gate': {
        const y = X + (X < 0 ? -f.open : f.open);
        x = f.x + y * f.c + Z * f.s;
        z = f.z - y * f.s + Z * f.c;
        break;
      }
      default:
        x = f.x + X * f.c + Z * f.s;
        z = f.z - X * f.s + Z * f.c;
        if (f.kind === 'mill')
          a = f.a + (abs(X) > abs(Z) ? (X > 0 ? PI : 0) : Z > 0 ? PI / 2 : -PI / 2) * (f.spin > 0 ? 1 : 1) + (f.spin < 0 ? PI : 0);
    }
    const dx = x - px[i],
      dz = z - pz[i],
      d = dx * dx + dz * dz;
    // who has lost his block (a wall, a blast) fights alone
    if (d > 81 && !f.late && f.t > (f.kind === 'spiral' || f.kind === 'mill' || f.kind === 'noose' ? 13 : 6) && f.kind !== 'stream') {
      fm[i] = 0;
      mood[i] = CHASE;
      continue;
    }
    const l = sqrt(d) + 0.001,
      top = (f.top || 6) * max(0, aw[i]) * (fence[cell[i]] ? 0.5 : 1),
      v = min(top * (0.94 + 0.2 * (1 - LAG[no])), l * pace) / l;
    vx[i] += (dx * v - vx[i]) * pull;
    vz[i] += (dz * v - vz[i]) * pull;
    if (l < 1.6) {
      // in his place: he looks where the block looks and steps when the block steps
      ux[i] += (sin(a) - ux[i]) * turn;
      uz[i] += (cos(a) - uz[i]) * turn;
      ph[i] = f.ph + own;
    }
  }
  for (let k = drills.length; k--;) {
    const f = drills[k];
    f.n = f.m;
    if (f.gone > 1 || (!f.m && f.t > 0.1)) {
      drillAt[f.id] = null;
      drills.splice(k, 1);
    } else if (f.gone) f.gone++;
  }
}
