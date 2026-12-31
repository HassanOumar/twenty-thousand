// ───────── weapons: everything that fires by itself. One row per weapon in WEAPON, one row per thing that lives for a while in TOY.
// Each has three steps (weapons/upgrades.js). `l` is the strength of the step: 1, 3 or 5; stepOf(key) says which step it is.
// Weapons clear the way and keep the hero alive; the ring is the star. Ranges fit the picture: about 40 by 25 metres at the start of a night.

// ── where to
// a thick place near x, z: [x, z, height]. The body of a giant is the thickest crowd of all, so weapons find it by themselves
function aim(x, z, r, tries = 14, least = 0) {
  let bs = 0,
    bx = 0,
    bz = 0,
    bc = 0;
  for (let k = tries; k--; ) {
    const a = R() * TAU,
      d = sqrt(least * least + R() * (r * r - least * least)),
      X = x + cos(a) * d,
      Z = z + sin(a) * d;
    if (abs(X) > HALF - 2 || abs(Z) > HALF - 2) continue;
    const c = ((Z + HALF) | 0) * GW + ((X + HALF) | 0),
      s = (min(awc[c], 9) + (awc[c + 1] + awc[c - 1]) * 0.5) * (1.15 - (d / r) * 0.6);
    if (s > bs) {
      bs = s;
      bx = X;
      bz = Z;
      bc = c;
    }
  }
  if (!bs) return null;
  const n = start[bc + 1] - start[bc],
    i = n > 0 ? order[start[bc] + ((R() * n) | 0)] : -1;
  return i >= 0 && i < nA && st[i] === 2 ? [px[i], pz[i], py[i] + 0.6] : [bx, bz, 0.8];
}
const dense = aim; // the older name, used by places and goals
function every(id, t, dt) {
  timers[id] = (timers[id] ?? 0.4) - dt;
  if (timers[id] > 0) return false;
  timers[id] = max(0, timers[id] + t);
  return true;
}
const clampCell = (x, z) => clamp((z + HALF) | 0, 0, GW - 1) * GW + clamp((x + HALF) | 0, 0, GW - 1);
const inside = (v) => clamp(v, 2 - HALF, HALF - 2);
const blocked = (x, z) => abs(x) > HALF - 2 || abs(z) > HALF - 2 || solid[clampCell(x, z)] === 1 || solid[clampCell(x, z)] === 2;

// ── things that live for a while: { kind, x, y, z, a (direction), t (age), life, l (level), … }. weapons/toys.js paints them
let toys = [];
function toy(kind, x, z, o) {
  if (toys.length > 60) return null;
  const q = { kind, by: cause, x, z, y: 0, a: 0, t: 0, life: 3, l: 1, hit: 0, spin: 0, ...o };
  toys.push(q);
  return q;
}
// calls f every `t` seconds in the life of a toy
function pulse(o, t, dt, f) {
  o.hit -= dt;
  if (o.hit <= 0) {
    o.hit += t;
    f();
  }
}
const TOY = {
  // 'Great brush', step two: a wave of fire that runs ahead of the third blow
  crest: {
    step(o, dt) {
      const dx = sin(o.a),
        dz = cos(o.a);
      o.x = inside(o.x + dx * 21 * dt);
      o.z = inside(o.z + dz * 21 * dt);
      pulse(o, 0.055, dt, () => {
        const w = o.w * (0.8 + o.t);
        cut(o.x - dz * w, o.z + dx * w, o.x + dz * w, o.z - dx * w, 0.75, 44 * hot, 9, 5);
        streak(o.x - dz * w, o.z + dx * w, o.x + dz * w, o.z - dx * w, 1.5, 'gold');
        for (let k = 0; k < 5; k++) {
          const q = rr(-w, w);
          part(o.x + dz * q, 0.5, o.z - dx * q, dx * 8, rr(2, 5), dz * 8, rr(0.3, 0.5), 0.13, 0, 1.5, 10, 9, 3.8, 0.6);
        }
      });
    },
  },
  // rolls straight on, bounces off walls, spits sparks to both sides
  wheel: {
    step(o, dt) {
      o.spin += dt * 16;
      o.y = 1.1;
      if (o.rail) {
        // races round a closed line (pair 'Carousel')
        const n = o.rail.length,
          at = (o.at = (o.at + (n / o.life) * dt) % n) | 0,
          [x, z] = o.rail[at],
          [X, Z] = o.rail[(at + 1) % n];
        o.a = atan2(X - x, Z - z);
        o.x = x;
        o.z = z;
        return pulse(o, 0.07, dt, () => zone(x, z, 1.1, 30 * hot, 6, 3));
      }
      const v = o.home ? 14 : 11.5;
      // step three: it rolls out, turns round and comes for the hero again and again. Whoever runs well leads it through the crowd
      if (o.home && o.t > 0.8) {
        const w = atan2(hero.x - o.x, hero.z - o.z) - o.a;
        o.a += clamp(atan2(sin(w), cos(w)), -3.4 * dt, 3.4 * dt);
      }
      let dx = sin(o.a),
        dz = cos(o.a);
      if (blocked(o.x + dx * 1.2, o.z)) dx = -dx;
      if (blocked(o.x, o.z + dz * 1.2)) dz = -dz;
      o.a = atan2(dx, dz);
      const x = o.x,
        z = o.z;
      o.x = inside(x + dx * v * dt);
      o.z = inside(z + dz * v * dt);
      pulse(o, 0.1, dt, () => {
        cut(x, z, o.x + dx * 1.1, o.z + dz * 1.1, 0.32 * loud, 40 * hot, 7, 4);
        stain(o.x, o.z, 0.8, 'gold', 0.35);
      });
    },
    end: (o) => o.rail || explode(o.x, o.z, 1.3 * blast(), 40 * hot, 6, 'gold', 1),
  },
  // rises, drifts to a thick place, drops
  lantern: {
    step(o, dt) {
      const up = o.life - 0.35;
      if (o.t < up) {
        o.y = min(o.top, o.y + dt * 5);
        if (!o.to || (o.look -= dt) <= 0) {
          o.look = 0.8;
          o.to = aim(hero.x, hero.z, 13, 12) || o.to || [o.x, o.z, 0.8];
          o.top = 6 + (o.to[2] > 2 ? o.to[2] : 0);
        }
        const dx = o.to[0] - o.x,
          dz = o.to[1] - o.z,
          d = hypot(dx, dz) + 0.01,
          s = min(6.5, d * 2.5) * dt;
        o.x += (dx / d) * s;
        o.z += (dz / d) * s;
        o.from = o.y;
      } else {
        const q = min(1, (o.t - up) / 0.35);
        o.y = lerp(o.from, o.to ? o.to[2] : 0.8, q * q);
      }
    },
    end: (o) => explode(o.x, o.z, 2.6 * blast() * (o.big || 1), 44 * hot, 12, 'gold', 0, max(0.8, o.y)),
  },
  // flies a lying eight above the hero
  kite: {
    step(o, dt) {
      const l = (o.l = L('kite')),
        w = 5.4 + 0.75 * l,
        p = (o.p = (o.p ?? o.nth * PI * 0.9) + dt * (1.55 + 0.05 * l)),
        x = o.x,
        z = o.z;
      if (!l) return (o.life = 0);
      o.x = inside(hero.x + sin(p) * w);
      o.z = inside(hero.z + sin(p * 2) * w * 0.55 - 0.5);
      o.y = 6.5 + sin(p * 3) * 0.5;
      o.a = atan2(o.x - x, o.z - z);
      o.t = 0; // never ends
      o.hit -= dt;
      if (o.hit <= 0 && zeal > 0) {
        o.hit = (0.5 - 0.045 * l) / keen();
        const X = o.x,
          Z = o.z;
        if (stepOf('kite') > 1 && (o.n = (o.n || 0) + 1) % 6 === 0) sendLantern(X, Z, 1.15, 0.9);
        else if (awc[clampCell(X, Z)] + awc[clampCell(X + 1, Z)] + awc[clampCell(X, Z + 1)]) shoot(X, Z, X, Z, 0.3, 0, { y0: o.y, r: (1.75 + 0.08 * l) * blast(), d: 42 * hot, f: 6, col: 'rose', gen: 1, small: 1 });
      }
    },
  },
  // jumps from crowd to crowd; where it lands it tears three stripes
  tiger: {
    step(o, dt) {
      const l = (o.l = L('tiger'));
      if (!l) return (o.life = 0);
      o.t = 0;
      if (o.fly === undefined) {
        o.wait = (o.wait ?? 0.3) - dt;
        if (o.wait > 0) return;
        const to = o.call?.shift() || (zeal > 0 && aim(hero.x, hero.z, 12, 12, 2));
        if (!to) return (o.wait = 0.3);
        Object.assign(o, { fly: 0, x0: o.x, z0: o.z, to, a: atan2(to[0] - o.x, to[1] - o.z), dur: 0.34 + hypot(to[0] - o.x, to[1] - o.z) * 0.018 });
      }
      o.fly += dt / o.dur;
      const q = min(1, o.fly);
      o.x = lerp(o.x0, o.to[0], q);
      o.z = lerp(o.z0, o.to[1], q);
      o.y = 4 * q * (1 - q) * 3.2 + (o.to[2] > 2 ? o.to[2] * q : 0);
      if (q < 1) return;
      o.fly = undefined;
      o.wait = 3.4 - 0.2 * l;
      const c = cos(o.a),
        s = sin(o.a),
        len = (3.3 + 0.2 * l) * loud;
      for (let k = -1; k <= 1; k++) {
        const x = o.x + c * k * 1.35 - s * len * 0.35,
          z = o.z - s * k * 1.35 - c * len * 0.35;
        cut(x, z, x + s * len, z + c * len, 0.85, 42 * hot, 5, 5, o.to[2]);
        streak(x, z, x + s * len, z + c * len, 0.5, 'gold');
      }
      snd.play?.('claw', { x: o.x, v: 0.6 });
      if (stepOf('tiger') > 1) {
        // the roar: whoever is near stands still with fear
        near(o.x, o.z, 5.5, (i) => stun(i, 1.6));
        for (const q of [3, 5.5]) ring3(o.x, o.z, q, 0.4, pigment('gold'), 0.5);
      }
      if (has('Burning tiger') && clk > (o.next || 0)) {
        o.next = clk + 2.6;
        makeRing(circle(o.x, o.z, 3.6, 16), { soft: true, mul: 0.7, dur: 0.3, pig: 'gold', by: 'tiger' });
      }
    },
  },
  // a thrown blade: out and back ('Jade blades'); or round and round in a whirlpool (pair 'Storm mill')
  disc: {
    step(o, dt) {
      if (o.mill) {
        const m = o.mill,
          q = o.t / o.life,
          a = m.a + o.t * 9,
          r = m.r * (1.12 - 0.8 * q * q);
        o.spin += dt * 20;
        o.y = 0.9;
        o.x = m.x + cos(a) * r;
        o.z = m.z + sin(a) * r;
        if (tick % 5 === 0) stain(o.x, o.z, 0.8, 'malachite', 0.4);
        return pulse(o, 0.05, dt, () => zone(o.x, o.z, 1.25, 30 * hot, 5, 3));
      }
      const q = o.t / o.life,
        s = sin(q * PI);
      o.spin += dt * 20;
      o.y = 0.9;
      const bx = q > 0.5 ? hero.x : o.x0,
        bz = q > 0.5 ? hero.z : o.z0;
      o.x = inside(lerp(bx, o.to[0], s));
      o.z = inside(lerp(bz, o.to[1], s));
      pulse(o, 0.06, dt, () => zone(o.x, o.z, 0.9, 22 * hot, 4, 2));
    },
  },
};
function stepToys(dt) {
  for (let k = toys.length; k--; ) {
    const o = toys[k],
      T = TOY[o.kind];
    cause = o.by;
    o.t += dt;
    if (o.t < o.life) T.step(o, dt);
    if (o.t >= o.life) {
      toys[k] = toys[toys.length - 1];
      toys.pop();
      T.end?.(o);
    }
  }
  cause = null;
}
// so many of a kind that stay with the hero
function keep(kind, n) {
  let have = 0;
  for (const o of toys) if (o.kind === kind) have++;
  for (; have < n; have++) toy(kind, hero.x + rr(-1, 1), hero.z + rr(-1, 1), { life: 1e9, nth: have });
}

// ── the weapons. wait: seconds between two shots at level l; fire(l, from): one shot; beat: starts on that beat of the music; step(l, hero, dt): all the time
const WEAPON = {
  rockets: { wait: () => 0.8, beat: 2, fire: (l, p) => volley(p.x, p.z, nOf('rockets'), 12.5, stepOf('rockets') > 2) },
  gong: {
    wait: () => 2.2,
    beat: 4,
    fire(l, p) {
      const s = stepOf('gong');
      if (s > 1) explode(p.x, p.z, (s > 2 ? 3.6 : 3) * loud, 44 * hot, 9, 'gold', 0);
      gongWave(p.x, p.z, 1);
    },
  },
  thunder: {
    wait: () => 0.8,
    fire(l, p) {
      const n = nOf('thunder');
      bolt(p.x, p.z, n, 36 * hot);
      if (stepOf('thunder') > 2)
        for (let k = 0; k < 2; k++) {
          const t = aim(p.x, p.z, 13, 10, 5);
          if (t) bolt(t[0], t[1], n, 36 * hot, 9);
        }
      if (!has('Ice storm') || !cold.length) return;
      const c = cold[(R() * cold.length) | 0];
      for (let k = 0; k < 3; k++) bolt(c.x + rr(-0.6, 0.6) * c.r, c.z + rr(-0.6, 0.6) * c.r, n, 40 * hot, 9);
    },
  },
  wheel: {
    wait: () => 3.4,
    beat: 4,
    fire(l, p) {
      const t = aim(p.x, p.z, 11, 10, 3),
        a = t ? atan2(t[0] - p.x, t[1] - p.z) : R() * TAU,
        n = nOf('wheel');
      for (let k = 0; k < n; k++) rollWheel(p.x, p.z, a + (k * TAU) / n, l, stepOf('wheel') > 2);
    },
  },
  kite: {
    step: () => keep('kite', nOf('kite')),
    // four bombs at once, there
    come(x, z) {
      for (const o of toys)
        if (o.kind === 'kite')
          for (let k = 0; k < 4; k++) by('kite', () => shoot(o.x, o.z, x + rr(-2.4, 2.4), z + rr(-2.4, 2.4), 0.35 + 0.08 * k, 0, { y0: o.y, r: 1.9 * blast(), d: 42 * hot, f: 6, col: 'rose', gen: 1, small: 1 }));
    },
  },
  tiger: {
    step: () => keep('tiger', nOf('tiger')),
    come(x, z) {
      for (const o of toys) if (o.kind === 'tiger') Object.assign(o, { call: [[x, z, 0.8]], wait: 0 });
    },
  },
  blades: { step: stepBlades },
  dragon: {
    step: stepDragons,
    come: (x, z) => dragons.forEach((d, q) => !d.own && Object.assign(d, { goal: [x + (q ? 2 : 0), z, 0.8], t: 1.2 })),
  },
};
let spun = 0; // how far the blades have turned
// ── Weapons answer the hands: every third blow that hits (not on one spot), every ring round ten or more and every dash right through a blow lets them loose.
// Rockets, gong, lightning and wheel fire only then (not more often than `wait`). Those that are always there come to the place
// and fight for three seconds (zeal 1 to 0); then they only wait beside him: whoever stands still has no weapons. Event: loose { x, z, n } (so many weapons)
let zeal = 0,
  mark = null;
const keen = () => (zeal > 0 ? 0.5 + 0.7 * zeal : 0); // who does not strike has no weapons
let nextUp = 0; // whose turn it is at a blow
function letLoose(x, z, much = 1) {
  const h = hero;
  if (!h.alive || state !== 'play' || vowed('bare')) return;
  let n = 0;
  zeal = max(zeal, much);
  mark = aim(x, z, 6, 24) || [x, z, 0.8]; // where most of them stand near the blow or the ring
  const mine = Object.keys(WEAPON).filter((k) => L(k) && WEAPON[k].fire),
    one = much < 1 && mine.length ? mine[nextUp++ % mine.length] : null; // a ring wakes them all, a blow only one of them, in turn
  for (const k in WEAPON) {
    const l = L(k),
      w = WEAPON[k];
    if (!l || (solo && solo.key !== k) || (one && k !== one)) continue;
    if (w.come) w.come(mark[0], mark[1]);
    if (!w.fire || timers[k] > 0) continue;
    timers[k] = w.wait(l) * (much < 1 ? 2 : 1);
    const p = maker.hand ? maker.hand(k) : h,
      go = () => h.alive && by(k, () => w.fire(l, p));
    w.beat ? onBeat(go, w.beat) : go();
    acts(k);
    n++;
  }
  if (n && much > ON_RUN.zeal) emit('loose', { x, z, n });
}
// Whoever runs has fireworks round him all the time: one weapon after the other goes off by itself, half as strong as after a blow, and those that are
// always there fight on. It ends the moment he stands still.
const ON_RUN = { zeal: 0.35, gap: 0.8, pace: 4.5, stay: 0.9 }; // …, seconds from one to the next, metres a second at least, seconds within four metres at most
function onTheRun(h, dt) {
  if (state !== 'play' || !h.going || hypot(h.vx, h.vz) < ON_RUN.pace || roots.t > ON_RUN.stay) return;
  zeal = max(zeal, ON_RUN.zeal);
  if (every('onrun', ON_RUN.gap, dt)) letLoose(h.x, h.z, ON_RUN.zeal);
}
on('struck', (s) => s.heavy && s.hits && s.shield === undefined && !planted() && letLoose(s.x + sin(s.a) * 4, s.z + cos(s.a) * 4, 0.55), 20); // a blow wakes them, only a ring or a dash right through a blow wakes them fully
on('ringblast', (b) => !b.soft && b.n >= FAULT.few && letLoose(b.cx, b.cz), 20);
on('through', () => letLoose(hero.x, hero.z), 20);
let solo = null; // { key, t }: a thing that was just chosen shows itself alone (weapons/debut.js); everything else holds its fire
function weapons(dt) {
  const h = hero;
  if (!h.alive) return;
  if (stepOf('dash')) by('dash', () => stepDash(h));
  if (vowed('bare') || ending.quiet) return stepToys(dt); // quiet: after the very last blow (story/ending-last.js)
  zeal = max(0, zeal - dt / 3);
  onTheRun(h, dt);
  spun += dt * (zeal > 0 ? 0.75 + 0.75 * zeal : 0.4);
  for (const k in WEAPON) {
    const l = L(k),
      w = WEAPON[k];
    if (!l) continue;
    cause = k;
    const still = solo && solo.key !== k;
    if (w.step && !(still && k === 'dragon')) w.step(l, h, dt);
    if (w.fire) timers[k] = max(0, (timers[k] || 0) - dt);
  }
  cause = null;
  if (!L('blades')) blades.length = 0;
  if (!L('dragon') && !maker.dragon && !roads.length) dragons.length = 0;
  stepRoads(dt);
  stepToys(dt);
}
// what a thing for the hero himself gives at once
function gainMe(k) {
  const s = stepOf(k);
  if (k === 'heart') {
    hero.max += 15;
    hero.hp = min(hero.max, hero.hp + 15);
    hero.again += nOf('heart') - (s > 1 ? nOf('heart', s - 1) : 0);
  }
  if (k === 'dash') hero.charges = dashes();
}
const dashes = () => 1 + (stepOf('dash') && nOf('dash')) + maker.dashes + shop.adds('dash');
// how hard weapons and the brush hit, from the workshop: 1 to 1.5. Never the ring
const sharp = () => (UP[cause]?.kind === 'weapon' || cause === 'strike' ? 1 + shop.adds('hit') : 1);
// stars: every rocket bursts once more, into five small ones
function volley(x, z, n, r = 12.5, stars = false) {
  for (let k = 0; k < n; k++) {
    let t = null;
    if (!k) {
      const i = mark ? -1 : closest(x, z, r);
      if (mark && hypot(mark[0] - x, mark[1] - z) < r * 1.6) t = mark;
      else if (i >= 0 && st[i] === 1) t = [px[i] + vx[i] * 0.4, pz[i] + vz[i] * 0.4, 0.8];
    }
    t ||= aim(x, z, r);
    if (!t) continue;
    const d = hypot(t[0] - x, t[1] - z);
    shoot(x, z, t[0], t[1], 0.26 + d * 0.016 + k * 0.045, 1.6 + d * 0.14, { r: 2 * blast(), d: 42 * hot, f: 9, col: 'gold', gen: 0, y1: t[2], stars });
  }
  if (n) snd.whistle(x);
}
const rollWheel = (x, z, a, l, home = false) => toy('wheel', x, z, { a, l, home, life: home ? 6 : 1 + 0.3 * (l >> 1) });
const sendLantern = (x, z, big = 1, life = 2) => toy('lantern', x, z, { big, life, y: 1.6, top: 6 });

// lightning. y: where it comes from
function bolt(x, z, n, dmg, y = 1.8) {
  let cx = x,
    cz = z,
    cy = y;
  const seen = new Set();
  for (let k = 0; k < n; k++) {
    let bi = -1,
      bd = 1e9;
    near(cx, cz, k ? 4.2 : 10, (i, dx, dz, d) => {
      if (!st[i] || seen.has(i)) return;
      const s = (k ? -d : d) + R() * 3;
      if (s < bd) {
        bd = s;
        bi = i;
      }
    });
    if (bi < 0) break;
    seen.add(bi);
    const Y = py[bi] + 1;
    // the light jumps from head to head, so that one sees it above the crowd
    // and it comes down from the sky
    if (!k) {
      zigzag(px[bi] + rr(-3, 3), 15, pz[bi] - 4, px[bi], Y, pz[bi], 1.7, 7, 1.4);
      ring3(px[bi], pz[bi], 2, 0.35, pigment('indigo'), 1);
    }
    zigzag(cx, cy, cz, px[bi], Y + 1.2, pz[bi], 1.5);
    cx = px[bi];
    cz = pz[bi];
    cy = Y + 1.2;
    zone(cx, cz, 0.75, dmg, 4, 4, Y);
  }
  stain(cx, cz, 1.1, 'indigo', 0.5);
  snd.zap(x);
}
// w: how thick, n: of how many pieces, jag: how far its corners stand out
function zigzag(ax, ay, az, bx, by, bz, w = 1, n = 4, jag = 0.5) {
  let x = ax,
    y = ay,
    z = az;
  const c = pigment('indigo');
  for (let k = 1; k <= n; k++) {
    const t = k / n,
      j = k < n ? jag : 0,
      X = lerp(ax, bx, t) + rr(-j, j),
      Y = lerp(ay, by, t) + rr(-j, j) + (k < n ? 0.3 : 0),
      Z = lerp(az, bz, t) + rr(-j, j);
    part(x, y, z, X - x, Y - y, Z - z, 0.34, 0.3 * w, 4, 0, 0, c[0] * 3, c[1] * 3, c[2] * 3);
    part(x, y, z, X - x, Y - y, Z - z, 0.26, 0.13 * w, 4, 0, 0, 5, 8, 13);
    x = X;
    y = Y;
    z = Z;
  }
}
// a short bright stroke on the ground, and the pigment that it leaves
// a golden stroke over the heads (look/strokes.js paints it), and its mark on the ground
function streak(x, z, x1, z1, w, pig) {
  const l = hypot(x1 - x, z1 - z);
  swipes.push({ x0: x, z0: z, x1, z1, t: 0, sd: R(), w: w * 0.5, y: 1.9 });
  for (let d = 0; d <= l; d += 1.6) stain(lerp(x, x1, d / l), lerp(z, z1, d / l), w * 1.5, pig, 0.45);
}
// he stands there helpless for so many seconds. In a formation he only loses his step
function stun(i, s) {
  if (st[i] !== 1 || ty[i] === 8) return;
  aw[i] = min(aw[i], 0.25); // not lower: below that he looks asleep
  if (fm[i]) return;
  mood[i] = STAND;
  daze[i] = max(daze[i], s);
}
const circle = (x, z, r, n = 24) => Array.from({ length: n }, (_, k) => [x + cos((k / n) * TAU) * r, z + sin((k / n) * TAU) * r]);
function gongWave(x, z, s) {
  const m = nOf('gong') * s * loud;
  rings.push({ by: cause, x, z, r: 0.6, max: m, v: 21, d: 2.6 * hot, mine: true, hit: 0 });
  ring3(x, z, m, 0.45, pigment('gold'), 0.5);
  snd.gong(0.35);
}
// they go out and come back like a breath. Step three: a second circle, further out, that turns the other way
function stepBlades(l, h, dt) {
  const n = nOf('blades'),
    s = stepOf('blades'),
    breath = (1 + 0.2 * sin(clk * 1.9)) * (1 + 0.25 * zeal);
  blades.length = n;
  for (let k = 0; k < n; k++) {
    const outer = s > 2 && k > 2,
      m = s > 2 ? (outer ? n - 3 : 3) : n,
      br = [2.5, 3.4, outer ? 5 : 2.5][s - 1] * breath * loud,
      a = spun * [3.6, 3.9, outer ? -2.6 : 4.4][s - 1] + (k * TAU) / m,
      x = h.x + cos(a) * br,
      z = h.z + sin(a) * br,
      b = blades[k] || (blades[k] = {});
    b.x = x;
    b.z = z;
    b.a = a;
    near(x, z, 0.92 + 0.05 * s, (i) => hurt(i, [150, 130, 100][s - 1] * keen() * hot * dt, cos(a) * 1.2 - sin(a) * 1.2, sin(a) * 1.2 + cos(a) * 1.2, 1.5));
  }
}
// step one: whoever is in the way burns. Two: the way itself goes on burning. Three: a blast where it ends
// 'War gong', step three: every dash strikes it, where one leaves and where one arrives
on('dash', () => {
  if (stepOf('gong') < 3 || vowed('bare')) return;
  const strike = () => hero.alive && by('gong', () => WEAPON.gong.fire(L('gong'), hero));
  strike();
  later(maker.dashT + 0.05, strike);
  acts('gong');
});
function stepDash(h) {
  const s = stepOf('dash');
  if (h.dash > 0) {
    if (!h.comet) {
      h.comet = [h.x, h.z];
      acts('dash');
    }
    cut(h.px, h.pz, h.x, h.z, 1.4, 30 * hot, 9, 6);
    stain(h.x, h.z, 1.3, 'indigo', 0.4);
  } else if (h.comet) {
    const [x, z] = h.comet,
      d = hypot(h.x - x, h.z - z) || 1,
      ex = ((h.z - z) / d) * 1.2,
      ez = (-(h.x - x) / d) * 1.2;
    if (s > 1 && d > 2) burnGround([[x + ex, z + ez], [h.x + ex, h.z + ez], [h.x - ex, h.z - ez], [x - ex, z - ez]], null, 3.5, 0.6);
    if (s > 2) explode(h.x, h.z, 4.6 * blast(), 44 * hot, 13, 'indigo', 0);
    h.comet = null;
  }
}
function stepDragons(l, h, dt) {
  const nd = nOf('dragon');
  const pack = dragons.filter((d) => !d.own); // the dancer's own dragon is his line (weapons/makers.js)
  if (pack.length !== nd) {
    while (pack.length < nd) pack.push({ x: h.x, z: h.z, a: R() * TAU, path: [], t: 0, goal: null, seg: 0 });
    dragons = [...pack.slice(0, nd), ...dragons.filter((d) => d.own)];
  }
  for (let q = 0; q < nd; q++) {
    const d = pack[q],
      seg = [12, 20, 20][stepOf('dragon') - 1],
      s = 13 + 0.6 * l;
    d.t -= dt;
    const gd = d.goal ? hypot(d.goal[0] - d.x, d.goal[1] - d.z) : 0;
    if (d.t <= 0 || gd < 1.5) {
      d.t = rr(0.6, 1.2);
      d.goal = aim(h.x, h.z, 11 + q * 2) || [h.x + cos(clk * 1.4 + q * 3) * 7, h.z + sin(clk * 1.4 + q * 3) * 7, 0.8];
    }
    let da = atan2(d.goal[1] - d.z, d.goal[0] - d.x) - d.a;
    da = atan2(sin(da), cos(da));
    d.a += clamp(da, -3.9 * dt, 3.9 * dt) + sin(clk * 7 + q) * 0.035;
    d.x = inside(d.x + cos(d.a) * s * dt);
    d.z = inside(d.z + sin(d.a) * s * dt);
    d.y = lerp(d.y || 1.6, max(1.5, d.goal[2] || 0), 1 - exp(-3 * dt));
    d.path.unshift([d.x, d.y + sin(clk * 3.4 + q) * 0.6, d.z, d.a]);
    if (d.path.length > seg * 3 + 2) d.path.length = seg * 3 + 2;
    d.seg = seg;
    for (let k = tick % 8; k < seg; k += 8) {
      const p = d.path[k * 3];
      if (p) zone(p[0], p[2], 1.1, (nd > 1 ? 0.6 : 1) * keen() * hot * (k ? 0.5 : 3.2), k ? 1.6 : 5, k ? 1.5 : 4, p[1]);
    }
    if (tick % 12 === 0) stain(d.x, d.z, 0.9, 'gold', 0.3);
    if (stepOf('dragon') > 1 && every('breath' + q, 1.5, dt)) d.breath = 0.55;
    if (d.breath > 0) breathe(d, dt);
  }
}
// a long tongue of fire out of the dragon's mouth
function breathe(d, dt) {
  d.breath -= dt;
  const c = cos(d.a),
    s = sin(d.a),
    v = pigment('vermilion'),
    g = pigment('gold');
  for (let k = 0; k < 3; k++) {
    const w = rr(-0.28, 0.28),
      p = k ? v : g;
    part(d.x + c, d.y, d.z + s, cos(d.a + w) * rr(11, 17), rr(-1.5, 0.5), sin(d.a + w) * rr(11, 17), rr(0.25, 0.42), rr(0.16, 0.3), 0, 0, 0, p[0] * 4, p[1] * 4, p[2] * 4);
  }
  if (tick % 6 === 0) cut(d.x + c, d.z + s, d.x + c * 6, d.z + s * 6, 1.2, 17 * hot, 4, 3, d.y);
  if (tick % 9 === 0) stain(d.x + c * 4, d.z + s * 4, 1.2, 'gold', 0.4);
}
// ── a dragon of fire that runs along a way and burns it: { p: [[x, z], …], at: metres so far } ('Dragon road', 'Endless knot')
let roads = [];
function dragonRoad(p, v = 30) {
  if (p.length < 4 || roads.length > 1) return;
  const long = [0];
  for (let k = 1; k < p.length; k++) long.push(long[k - 1] + hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
  const body = { own: true, x: p[0][0], z: p[0][1], a: 0, path: [], seg: 0 };
  dragons.push(body);
  roads.push({ p, long, body, at: 0, v, by: 'dragon', k: 0, done: 0 });
}
function stepRoads(dt) {
  for (let i = roads.length; i--; ) {
    const o = roads[i],
      end = o.long[o.long.length - 1],
      SEG = 22;
    cause = o.by;
    o.at += o.v * dt;
    const point = (m) => {
      let k = 1;
      while (k < o.long.length - 1 && o.long[k] < m) k++;
      const q = clamp((m - o.long[k - 1]) / (o.long[k] - o.long[k - 1] || 1), 0, 1),
        a = o.p[k - 1],
        b = o.p[k];
      return [lerp(a[0], b[0], q), 1.4 + 0.4 * sin(m * 0.7), lerp(a[1], b[1], q), atan2(b[1] - a[1], b[0] - a[0])];
    };
    // the head leaves a row of blasts: one every two metres and a half
    for (; o.done < min(o.at, end); o.done += 2.5) {
      const [x, , z] = point(o.done);
      zone(x, z, 2.3, 44 * hot, 8, 6);
      bang(x, z, 1.5, 'gold');
    }
    o.body.path.length = 0;
    let n = 0;
    for (let k = 0; k < SEG; k++) {
      const m = o.at - k * 0.62;
      if (m < 0) break;
      if (m > end) continue;
      o.body.path[n * 3] = point(m);
      n++;
    }
    o.body.seg = n;
    if (o.at - SEG * 0.62 < end) continue;
    roads.splice(i, 1);
    dragons = dragons.filter((d) => d !== o.body);
  }
  cause = null;
}
on('reset', () => {
  roads = [];
  solo = null;
  zeal = 0;
  mark = null;
}, -50);
function stepShots(dt) {
  const h0 = hero;
  for (let k = shots.length; k--; ) {
    const s = shots[k];
    cause = s.by;
    s.t += dt;
    const q = min(1, s.t / s.dur);
    s.x = lerp(s.sx, s.tx, q);
    s.z = lerp(s.sz, s.tz, q);
    s.y = lerp(s.y0, s.y1, q) + 4 * q * (1 - q) * s.h;
    if (!s.small || tick & 1) {
      const c = s.rgb || (s.rgb = pigment(s.col)),
        b = s.small ? 0.5 : 1;
      part(
        s.x,
        s.y,
        s.z,
        -((s.tx - s.sx) / s.dur) * 0.12,
        0,
        -((s.tz - s.sz) / s.dur) * 0.12,
        s.small ? 0.16 : 0.26,
        s.small ? 0.055 : 0.085,
        0,
        2,
        3,
        c[0] * 4 + b,
        c[1] * 4 + b * 0.7,
        c[2] * 4 + b * 0.3,
      );
    }
    if (q < 1) continue;
    shots[k] = shots[shots.length - 1];
    shots.pop();
    if (s.foe) {
      if (hypot(h0.x - s.tx, h0.z - s.tz) < s.r - INSIDE) heavy(9 + run * 0.045, s.tx, s.tz, 2, 'fire');
      else fireOnLine(s.tx, s.tz, s.r); // it lights the line: night/danger.js
      near(s.tx, s.tz, s.r, (i, x, z, l) => {
        if (st[i] === 2) return;
        vy[i] = rr(4, 8);
        vx[i] += (x / l) * 7;
        vz[i] += (z / l) * 7;
      });
      bang(s.tx, s.tz, s.r, 'vermilion'); // theirs: red
      puff(s.tx, 0.7, s.tz, 0, 1.4, 0, 2, 1.2, 0.3, 0.24, 0.2, 0.4);
      decal(s.tx, s.tz, 2.4, 0.1, 0.6, 1);
    } else {
      explode(s.tx, s.tz, s.r, s.d, s.f, s.col, s.gen, s.y1);
      if (s.stars)
        for (let q = 0; q < 5; q++) {
          const a = q * 1.257 + s.sx,
            d = rr(2.6, 3.6);
          shoot(s.tx, s.tz, s.tx + cos(a) * d, s.tz + sin(a) * d, 0.3, 2.2, { r: 1.05 * blast(), d: 42 * hot, f: 5, col: 'rose', gen: 1, small: 1 });
        }
    }
  }
  let n = 0;
  for (let k = fuses.length; k--; ) {
    const f = fuses[k];
    f.t -= dt;
    if (f.t <= 0 && n < 14) {
      n++;
      cause = f.by;
      fuses[k] = fuses[fuses.length - 1];
      fuses.pop();
      explode(f.x, f.z, f.r, f.d, f.f, f.col, f.gen);
    }
  }
  for (let k = rings.length; k--; ) {
    const g = rings[k],
      r0 = g.r;
    cause = g.by;
    g.r += g.v * dt;
    if (g.mine) {
      const q = 1 - (g.r / g.max) * 0.45;
      near(g.x, g.z, g.r, (i, dx, dz, d) => {
        if (d <= r0 - 0.1) return;
        // gives air to breathe right beside the hero; the others stay where they are, so that a ring can still be drawn round them
        const k = d < 2.6 ? 9 : 1.5;
        hurt(i, g.d * q, (dx / d) * k, (dz / d) * k, 5 * q);
        stun(i, 1.2 + 0.4 * stepOf('gong'));
      });
    } else {
      near(g.x, g.z, g.r, (i, dx, dz, d) => {
        if (d > r0 - 0.1 && py[i] <= 0 && st[i] !== 2) vy[i] = 5;
      });
      const d = hypot(hero.x - g.x, hero.z - g.z);
      if (abs(d - g.r) < 0.8 && !g.hit) {
        g.hit = 1;
        if (hero.dash <= 0) hitHero(g.d, 'giant');
      }
      if (tick % 2 === 0)
        for (let k = 0; k < 10; k++) {
          const a = R() * TAU;
          part(g.x + cos(a) * g.r, 0.5, g.z + sin(a) * g.r, cos(a) * 4, rr(2, 5), sin(a) * 4, 0.5, 0.1, 0, 1, 9, 5, 1.2, 0.3);
        }
    }
    if (g.r < g.max) continue;
    rings.splice(k, 1);
  }
  cause = null;
  drawBangs(dt);
}
on('reset', () => (toys = []), -50);
