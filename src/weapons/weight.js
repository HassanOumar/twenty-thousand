// ───────── weight (docs/FIGHT.md, section 5): people are thrown and lie there. No shaking, no glare, and the picture never stands still.
//   weigh(k)                                 1 a blow that hits, 2 a heavy one, 3 a ring over 100 or the hero is hit: the camera leans in a little. 4 a giant
//                                            strikes the ground or falls: for a third of a second everything runs slower as well
//   shoveHero(x, z, metres, seconds, by, dmg)   a heavy blow against the hero: costs him dmg and throws him in the direction (x, z). Call it always, also while he
//                                            dashes: it asks by itself whether he went right through, cannot be hurt, or loses his hat. True if it hit him.
//                                            hero.thrown: seconds left in the air, hero.down: seconds left on the ground
//   knock(i, vx, vz, seconds)                one soldier; duck(i) he only ducks
// events: weigh { k } · thrown { x, z, metres, sec, by } · crack b, break b (a ring, weapons/ring.js)
const weight = { back: 0, lean: 0, want: 0, last: -99 };
const DOWN = 0.35, // seconds the hero lies on the ground
  RISING = 1.7, // `low` sinks by this much in a second: tools/army.c has the same number
  SLOWER = { sec: 0.32, pace: 0.45, apart: 3 }; // seconds on the clock of the player, how slow it begins, seconds of the night between two of them
on('reset', () => Object.assign(weight, { back: 0, want: 0, last: -99 }));
// A picture that stops looks like a computer that cannot follow, however short it is. So even a giant's fall only slows down, and flows on
function weigh(k) {
  if (state !== 'play' || k < 1) return;
  if (k > 3 && run - weight.last > SLOWER.apart) {
    weight.last = run;
    weight.back = SLOWER.sec;
  }
  if (k > 2) weight.want = max(weight.want, k > 3 ? 1 : 0.6);
  emit('weigh', { k });
}
on(
  'step',
  (dt) => {
    if (!(weight.back > 0) || state !== 'play') return;
    slow = min(slow, lerp(1, SLOWER.pace, weight.back / SLOWER.sec));
    weight.back -= dt / slow;
  },
  7,
);
// The camera comes a little closer and goes back softly. Called for every picture (look/draw.js)
function leanIn(dt) {
  weight.lean += (weight.want - weight.lean) * (1 - exp(-dt * 20));
  weight.want *= exp(-dt * 6);
  return 1 - 0.03 * weight.lean;
}

// A small fire, an early arrow: it costs him health and nothing else. He keeps his feet, his hat and his line, and it protects him from nothing.
// Not the spears and shields of the crowd, which push him, and not a block that runs: that takes him along, however little it hurts
const isSpark = (d, by) => d > 0 && d < HAT.least && String(by) !== 'charge' && !LIGHT.includes(String(by));
function shoveHero(x, z, metres, seconds = 0.3, by = '', dmg = 0) {
  const h = hero,
    l = hypot(x, z);
  if (!h.alive || winT >= 0 || state !== 'play' || l < 1e-6) return false;
  if (typeof rightThrough === 'function' && rightThrough(by)) return false; // weapons/strike.js: he dashed through the blow
  const small = (dmg > 0 && dmg < HAT.least) || LIGHT.includes(String(by));
  // what a light blow or his own brush has given him holds off light blows only (h.soft: how much of h.inv is of that kind)
  if (!small && h.inv <= (h.soft || 0) + 1e-6) h.inv = h.thrown = 0;
  if (h.inv > 0 || h.thrown > 0) return false;
  if (dmg) hitHero(typeof hatTakes === 'function' ? hatTakes(dmg, x / l, z / l, by) : dmg, by); // weapons/hat.js: the first one costs his hat
  if (!h.alive) return true;
  if (isSpark(dmg, by)) return (h.jolt = 1), true;
  h.inv = seconds + (by === 'block' ? 0.2 : DOWN + 0.4);
  h.soft = small ? h.inv : 0;
  Object.assign(h, { thrown: seconds, flight: { x: x / l, z: z / l, metres, seconds, by }, down: 0, dash: 0 });
  if (by !== 'block') tearLine(small ? 0.4 : 1); // a small spear bites off the old end, a real blow takes all of it
  weigh(3);
  emit('thrown', { x: h.x, z: h.z, metres, sec: seconds, by });
  return true;
}
// one step of the hero while he flies or lies. False: he is on his feet
function stepThrown(h, dt) {
  if (h.thrown > 0) {
    const f = h.flight,
      q = 1 - h.thrown / f.seconds,
      v = ((2 * f.metres) / f.seconds) * (1 - q); // fast at first: that is where the weight is
    h.vx = f.x * v;
    h.vz = f.z * v;
    h.high = 4 * min(1.5, 0.35 + f.metres * 0.13) * q * (1 - q);
    topple(h.x, h.z, 1.5, 0.5, Math.atan2(f.x, f.z), 1.3);
    if ((h.thrown -= dt) <= 0) {
      h.thrown = h.high = h.y = 0;
      // off a wall of shields he comes down on his feet and stumbles; a real blow lays him on the ground
      if (f.by === 'block') h.trip = max(h.trip || 0, 0.4);
      else h.down = DOWN;
      decal(h.x, h.z, 1.1, 0.3, 0, 0);
      for (let k = 0; k < 14; k++)
        part(h.x, 0.15, h.z, f.x * 3 + rr(-3, 3), rr(0.5, 2.2), f.z * 3 + rr(-3, 3), rr(0.3, 0.6), rr(0.2, 0.45), 1, 2.5, 2, 0.5, 0.42, 0.32, 0.5);
    }
    return true;
  }
  if (!(h.down > 0)) return false;
  h.down = max(0, h.down - dt);
  h.vx *= 1 - min(1, dt * 14);
  h.vz *= 1 - min(1, dt * 14);
  return true;
}

function knock(i, x, z, sec) {
  if (st[i] === 2 || ty[i] === 8 || dead[i]) return;
  const m = ty[i] === 2 ? 0.5 : 1; // guards stand firmly
  vx[i] += x * m;
  vz[i] += z * m;
  if (py[i] < 0.1) {
    vy[i] = max(vy[i], 2.6 * m);
    py[i] = max(py[i], 0.03);
  }
  low[i] = max(low[i], 1 + sec * m * RISING);
  if (!st[i]) {
    if (stirred()) wake[i] = min(wake[i], run + sec);
  } else stun(i, sec * m + 0.3);
}
// The hero goes through them. Running: they give way to both sides and close again slowly, so that a furrow stays behind him for a moment.
// Dashing: a plough, they are thrown to the left and to the right and lie there.
// Does the dash begin in the middle of a block? Then he may break out of it.
on('dash', () => {
  let n = 0;
  near(hero.x, hero.z, 1.5, (i) => wallMan(i) && n++);
  hero.within = n > 5;
});
function furrow(i, dx, dz, d, dash) {
  const h = hero,
    v = hypot(h.vx, h.vz);
  if (v < 1.5) return;
  const ux = h.vx / v,
    uz = h.vz / v,
    a = dx * uz - dz * ux, // to which side of his way
    side = abs(a) < 0.08 ? (sd[i] < 0.49 ? 1 : -1) : a > 0 ? 1 : -1;
  if (dash) {
    if (!h.within && wallMan(i)) return; // a block that stands is a wall: he bounces off (weapons/mistakes.js)
    if (!st[i]) rouse(i);
    if (low[i] > 0.5) return; // lies there already
    // the inner ones fly and lie for a while, so that the lane stays open behind him; those beside it are pushed off their feet
    const v = d < 1.5 ? 10 : 6;
    knock(i, side * uz * v + ux * 4, -side * ux * v + uz * 4, 0.7 + sd[i] * 0.3);
    vy[i] = max(vy[i], d < 1.5 ? 3.6 + sd[i] * 1.4 : 2);
    if (R() < 0.25) chip(px[i], 0.5, pz[i], side * uz * 5, rr(2, 4), -side * ux * 5, rr(0.5, 0.9), sd[i]);
  } else if (st[i] === 1 && low[i] < 0.3) {
    vx[i] += side * uz * 2.4;
    vz[i] -= side * ux * 2.4;
    aw[i] = min(aw[i], 0.55); // he needs a moment to find his step again
  }
}
function duck(i) {
  if (st[i] !== 1 || ty[i] || act[i] <= -0.5) return;
  act[i] = -0.5;
  if (!fm[i]) stun(i, 0.4);
}
function topple(x, z, r, sec, a, half = PI) {
  const cone = a !== undefined && half < PI,
    c = cos(half),
    ax = cone ? sin(a) : 0,
    az = cone ? cos(a) : 0;
  let n = 0;
  near(x, z, r, (i, dx, dz, d) => {
    if (st[i] === 2 || (cone && dx * ax + dz * az < c * d)) return;
    const v = (7 * (1 - (0.6 * d) / r)) / (d + 0.05);
    n++;
    knock(i, dx * v, dz * v, sec * (0.85 + sd[i] * 0.3));
  });
  return n;
}
// Everybody just outside a ring that broke is thrown on his back, those behind them duck
function ringWave(b) {
  const N = 48,
    bin = (x, z) => floor(((Math.atan2(x, z) + PI) / TAU) * N) % N,
    edge = new Float32Array(N).fill(b.r);
  for (const [x, z] of b.poly) {
    const k = bin(x - b.cx, z - b.cz);
    edge[k] = max(edge[k], hypot(x - b.cx, z - b.cz));
  }
  near(b.cx, b.cz, b.R + 8, (i, dx, dz, d) => {
    const out = d - edge[bin(dx, dz)];
    if (out < 0 || out > 8 || st[i] === 2) return;
    if (out > 4) return duck(i);
    const v = (7 - out) / d;
    knock(i, dx * v, dz * v, 0.6);
  });
}
// A block that charges makes the ground jump: dust and small stones before its front, those who stand beside its road hop, and loose soldiers in its way fly.
// (Who is hit by it: night/danger.js.)
on(
  'step',
  (dt) => {
    if (state !== 'play') return;
    for (const f of drills) {
      if (f.kind !== 'host' || f.gone || f.v < 3 || !((f.mode === 3 && f.mt > BRACE) || f.mode === 2)) continue;
      if (toHero(f) > viewR() + 6) continue;
      const run = f.mode === 3 ? [f.gx - f.x, f.gz - f.z] : [f.wx, f.wz],
        l = hypot(...run);
      if (l < 0.5) continue;
      const ux = run[0] / l,
        uz = run[1] / l,
        X = f.x + ux * 5.6,
        Z = f.z + uz * 5.6;
      near(X, Z, 7, (i, dx, dz) => {
        if (st[i] === 2 || fm[i] === f.id || dead[i] || low[i] > 0.3 || py[i] > 0.05) return;
        const ahead = dx * ux + dz * uz,
          side = dx * uz - dz * ux;
        if (!fm[i] && st[i] === 1 && abs(side) < 5 && ahead < 1.4 && ahead > -2) {
          const s = side < 0 ? -1 : 1;
          knock(i, s * uz * 6 + ux * 7, -s * ux * 6 + uz * 7, 0.6);
          vy[i] = max(vy[i], 3.6 + sd[i] * 1.6);
        } else if (abs(side) > 5 && R() < dt * 5) vy[i] = max(vy[i], 1.1 + sd[i]);
      });
      // one after the other along the front, thirty times a second: smoke, and now and then a clod that stays where it falls, and a torn spot
      f.quake = (f.quake || 0) + dt * 30;
      for (; f.quake > 1; f.quake--) {
        const w = rr(-4.8, 4.8),
          x = X + uz * w,
          z = Z - ux * w;
        puff(x, 0.4, z, ux * 1.5 + rr(-0.6, 0.6), rr(0.6, 1.5), uz * 1.5 + rr(-0.6, 0.6), rr(0.9, 1.7), rr(0.6, 1.1), 0.5, 0.44, 0.35, 0.9);
        if (R() < 0.45) chip(x, 0.2, z, ux * 4 + rr(-2, 2), rr(3, 6.5), uz * 4 + rr(-2, 2), rr(0.5, 1), R());
        if (R() < 0.3) decal(x, z, rr(0.6, 1.1), 0.25, 0, 0);
        remainsFly(x, z, ux, uz); // the broken who lie there (soldiers/remains.js)
      }
    }
  },
  -11,
);
