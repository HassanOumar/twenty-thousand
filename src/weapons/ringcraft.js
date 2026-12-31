// ───────── what upgrades make of a ring. Row by row: when a ring closes (`ring`), while its fuse runs (`fuse`), when it has gone up (`up`).
// Rings made by upgrades are `soft`: they do not set off further upgrades, otherwise one ring would never end.
//   beds: ground that goes on burning     cold: places where everybody stands still
let beds = [],
  cold = [],
  chain = []; // the last rings that were drawn side by side: { poly, cx, cz, R, t }

// ── tools for shapes
const signOf = (poly) => {
  let A = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) A += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1];
  return A < 0 ? -1 : 1;
};
// the same shape, k times as large, moved to a new middle
const reshape = (b, k, x = b.cx, z = b.cz) => b.poly.map((p) => [x + (p[0] - b.cx) * k, z + (p[1] - b.cz) * k]);
// the same outline, m metres further out everywhere
function widen(poly, m) {
  const s = signOf(poly),
    n = poly.length;
  return poly.map((p, i) => {
    const a = poly[(i + n - 2) % n],
      b = poly[(i + 2) % n],
      l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] + ((b[1] - a[1]) / l) * m * s, p[1] - ((b[0] - a[0]) / l) * m * s];
  });
}
// points on the outline, about `gap` metres apart: [x, z]
function dots(poly, gap) {
  const o = [];
  let left = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length],
      l = hypot(b[0] - a[0], b[1] - a[1]);
    let s = left;
    for (; s < l; s += gap) o.push([a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l]);
    left = s - l;
  }
  return o;
}
// the sharp corners that point outwards: [x, z, direction x, direction z, how sharp 0 to 1], sharpest first
function corners(poly) {
  const p = dots(poly, 0.8),
    n = p.length,
    s = signOf(poly),
    turn = [],
    o = [];
  if (n < 9) return o;
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 3) % n],
      b = p[i],
      c = p[(i + 3) % n],
      ax = b[0] - a[0],
      az = b[1] - a[1],
      bx = c[0] - b[0],
      bz = c[1] - b[1];
    turn.push(atan2(ax * bz - az * bx, ax * bx + az * bz) * s);
  }
  for (let i = 0; i < n; i++) {
    let top = turn[i] > 0.9;
    for (let k = -3; k <= 3 && top; k++) if (turn[(i + k + n) % n] > turn[i] || (k < 0 && turn[(i + k + n) % n] === turn[i])) top = false;
    if (!top) continue;
    const a = p[(i + n - 3) % n],
      c = p[(i + 3) % n],
      dx = p[i][0] - (a[0] + c[0]) / 2,
      dz = p[i][1] - (a[1] + c[1]) / 2,
      l = hypot(dx, dz) || 1;
    o.push([p[i][0], p[i][1], dx / l, dz / l, min(1, turn[i] / 2.4)]);
  }
  return o.sort((a, b) => b[4] - a[4]);
}
const nearShape = (a, b, r) => a.some((p, i) => i % 3 === 0 && b.some((q, k) => k % 3 === 0 && (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 < r * r));
const tone = (b) => (b.pig ||= anyPig());

// ── the upgrades. b is the ring (weapons/ring.js), l the level
const CRAFT = {
  // rings side by side: with the last one the whole row goes up again. The pair 'Endless knot': and a dragon runs round all of them
  eight: {
    ring(b, l) {
      const last = chain[chain.length - 1],
        most = nOf('eight');
      if (!last || clk - last.t > 10 + l || !nearShape(last.poly, b.poly, 5.5)) chain = [];
      chain.push({ poly: b.poly, cx: b.cx, cz: b.cz, R: b.R, t: clk });
      if (chain.length > most) chain.shift();
      const n = chain.length;
      if (n < 2) return;
      say(['', '', 'Two rings linked', 'Three rings linked', 'Four rings linked', 'Five rings linked'][n]);
      emit('knot', { n });
      // the newest first, then back through the chain, each a little wider than it was drawn
      chain.slice().reverse().forEach((c, k) => later(b.dur + 0.6 + 0.16 * k, () => makeRing(widen(c.poly, 2 + 0.3 * l), { soft: true, mul: 1, dur: 0.12, pig: 'gold', by: 'eight' })));
      if (has('Endless knot')) later(b.dur + 0.4, () => dragonRoad(chain.flatMap((c) => widen(dots(c.poly, 1.2), 3.5)), 46));
    },
  },
  // step two reaches far outside, three does it all once more
  pull: {
    ring(b) {
      b.dur += stepOf('pull') > 1 ? 0.45 : 0.24;
      b.pull = true;
      if (has('Carousel')) {
        const rail = dots(b.poly, 0.5);
        for (let k = 0; k < 3; k++) toy('wheel', b.cx, b.cz, { by: 'wheel', l: 1, life: 1.3, rail, at: ((k / 3) * rail.length) | 0 });
      }
      if (has('Storm mill')) for (let k = 0; k < 6; k++) toy('disc', b.cx, b.cz, { by: 'blades', life: b.dur + 0.9, mill: { x: b.cx, z: b.cz, r: b.r + (k % 2) * 2.5, a: k * 1.047 } });
    },
    up(b) {
      if (stepOf('pull') < 3) return;
      later(0.75, () => makeRing(widen(b.poly, 1.5), { soft: true, pull: true, mul: 1, dur: 0.8, pig: 'indigo', by: 'pull' }));
    },
    fuse(b, l) {
      const far = nOf('pull'),
        r = b.R + far,
        share = stepOf('pull') > 1 ? 0.75 : 0.25; // so many of those outside are caught by it
      near(b.cx, b.cz, r, (i, dx, dz, d) => {
        if (st[i] === 2 || d < b.r * 0.5 || (d > b.r && (sd[i] * 53) % 1 > share)) return;
        if (!st[i]) rouse(i);
        const v = 10 + l + (d > b.r ? far : 0);
        // round and in, like water
        vx[i] = lerp(vx[i], (-dx / d) * v - (dz / d) * 4, 0.3);
        vz[i] = lerp(vz[i], (-dz / d) * v + (dx / d) * 4, 0.3);
        if (py[i] <= 0 && d > b.r) vy[i] = 1.6;
      });
      // three arms of indigo that turn inwards
      const c = pigment('indigo'),
        q = b.t / b.dur;
      for (let k = 0; k < 3; k++) {
        const a = k * 2.094 + b.t * 7,
          R1 = (b.r + far) * (1.05 - 0.8 * q),
          x = b.cx + cos(a) * R1,
          z = b.cz + sin(a) * R1;
        part(x, 0.3, z, -cos(a) * 2 - sin(a) * 2.6, 0, -sin(a) * 2 + cos(a) * 2.6, 0.45, 0.4 + 0.05 * far, 4, 0, 0, c[0] * 5, c[1] * 5, c[2] * 5);
        if (tick % 3 === 0) stain(x, z, 0.9 + 0.1 * far, 'indigo', 0.4);
      }
    },
  },
  spikes: {
    up(b, l) {
      const step = stepOf('spikes'),
        c = corners(b.poly).slice(0, 4 + l);
      if (c.length > 3) emit('star', { n: c.length });
      const real = c.length;
      // step three: from the straight sides too
      if (step > 2) {
        const out = dots(b.poly, max(2.5, b.len / 14)),
          s = signOf(b.poly);
        for (let k = 0; k < out.length && c.length < 14; k++) {
          const p = out[k],
            q = out[(k + 1) % out.length],
            m = hypot(q[0] - p[0], q[1] - p[1]) || 1;
          if (c.every((o) => hypot(o[0] - p[0], o[1] - p[1]) > 2.2)) c.push([p[0], p[1], ((q[1] - p[1]) / m) * s, (-(q[0] - p[0]) / m) * s, 0.5]);
        }
      }
      for (const [k, [x, z, dx, dz, s]] of c.entries()) {
        const len = nOf('spikes') * (0.6 + 0.4 * s) * loud,
          X = inside(x + dx * len),
          Z = inside(z + dz * len);
        cut(x, z, X, Z, 1.05, 46 * hot, 7, 6);
        streak(x, z, X, Z, 1, 'indigo');
        if (step > 1) fuse(0.08, X, Z, 2 * blast(), 44 * hot, 8, 'gold', 1);
        else bang(X, Z, 1.3, 'gold');
        if (has('Star wheels') && k < real) by('wheel', () => rollWheel(X, Z, atan2(dx, dz), 1));
      }
    },
  },
  // every blast is wider; the last of four rolls on through the crowd
  echo: {
    up(b, l) {
      const n = nOf('echo') - 1;
      for (let k = 1; k <= n; k++)
        later(0.5 * k, () => {
          // the first blast has thrown those outside a few metres back: the next one must reach them there
          // step three: the last one goes up round the hero, wherever he is by now
          const last = k === 3 && hero.alive,
            [ex, ez] = last ? [hero.x, hero.z] : [b.cx, b.cz];
          // nobody left for it: it stays away
          let left = 0;
          near(ex, ez, last ? 9 : b.R * 1.6, (i) => (left += st[i] ? 1 : 0.2));
          if (left < 5 && b.debut === undefined) return;
          makeRing(last ? reshape(b, clamp(9 / b.R, 0.7, 1.6), hero.x, hero.z) : reshape(b, 1 + (0.26 + 0.015 * l) * k), { soft: true, mul: 0.8, dur: 0.14, pig: 'rose', by: 'echo' });
          if (has('Double gong')) by('gong', () => gongWave(b.cx, b.cz, 0.9 + 0.15 * k));
          if (has('Grand salute')) salute(b);
        });
      if (has('Double gong')) by('gong', () => gongWave(b.cx, b.cz, 0.9));
      if (has('Grand salute')) salute(b);
    },
  },
  fall: {
    up(b, l) {
      const step = stepOf('fall'),
        k = step > 2 ? min(1, 12 / b.R) : (0.45 + 0.08 * step) * min(1, 9 / b.R),
        T = 1.05;
      for (let q = 0; q < nOf('fall'); q++) {
        let to = null;
        for (let t = 0; t < 4 && !to; t++) {
          const a = aim(hero.x, hero.z, 13 + l, 16);
          if (a && hypot(a[0] - b.cx, a[1] - b.cz) > b.r * 0.9) to = a;
        }
        if (!to) continue;
        const poly = reshape(b, k, to[0], to[1]);
        // the shape flies as a whole and comes down the same way round
        const from = dots(b.poly, max(0.7, b.len / 70)),
          c = pigment('indigo'),
          g = 22;
        for (const [x, z] of from) {
          const X = to[0] + (x - b.cx) * k,
            Z = to[1] + (z - b.cz) * k;
          part(x, 0.8, z, (X - x) / T, (g * T) / 2, (Z - z) / T, T, 0.16, 0, 0, g, c[0] * 6 + 0.5, c[1] * 6 + 0.4, c[2] * 6 + 0.3);
        }
        later(T, () => {
          makeRing(poly, { soft: true, mul: 0.8, dur: 0.02, pig: 'indigo', by: 'fall' });
          if (has('Night sky')) by('kite', () => { for (let i = 0; i < 6; i++) sendLantern(to[0] + rr(-4, 4), to[1] + rr(-4, 4), 1.1, 1.2 + i * 0.15); });
        });
      }
    },
  },
  // from step two on the ground inside a ring goes on burning
  burn: {
    up(b) {
      if (stepOf('burn') > 1) burnGround(b.poly, b);
    },
  },
  frost: {
    up(b, l) {
      if (cold.length > 2) cold.shift();
      cold.push({ x: b.cx, z: b.cz, r: b.R + 4.5 + 0.8 * l, t: 0, life: nOf('frost') });
      stain(b.cx, b.cz, b.R + 2, 'indigo', 0.18);
      if (has('Ice storm')) for (let k = 0; k < 5; k++) later(0.5 + 0.12 * k, () => by('thunder', () => bolt(b.cx + cos(k * 1.257) * (b.R + 2), b.cz + sin(k * 1.257) * (b.R + 2), nOf('thunder'), 46 * hot, 9)));
    },
  },
  // the longer line itself does nothing here, but what goes with it does
  long: {
    up(b) {
      if (b.len > 64) acts('long');
      if (has('Dragon road')) {
        // round the ring, then back along what is left of the line
        const rest = line.pts.map((p) => [p[0], p[1]]).reverse(),
          way = widen(dots(b.poly, 1.2), 3);
        dragonRoad(rest.length > 8 && hypot(rest[0][0] - b.poly[0][0], rest[0][1] - b.poly[0][1]) < 6 ? [...way, ...rest] : way, 34);
      }
      if (has('Live wire')) wire(6);
    },
  },
};
// five rockets out of the middle of a ring ('Grand salute')
function salute(b) {
  by('rockets', () => {
    for (let k = 0; k < 5; k++) {
      const t = aim(hero.x, hero.z, 14, 8);
      if (t) shoot(b.cx, b.cz, t[0], t[1], 0.5 + 0.05 * k, 5, { r: 1.7 * blast(), d: 44 * hot, f: 9, col: 'gold', gen: 1, y1: t[2] });
    }
  });
}
// lightning that jumps off the line, at n places ('Live wire')
function wire(n) {
  const p = line.pts;
  if (p.length < 8) return;
  by('thunder', () => {
    for (let k = 0; k < n; k++) {
      const q = p[((k + R()) / n * p.length) | 0];
      bolt(q[0], q[1], 5, 40 * hot, 0.5);
    }
  });
}
// ground that goes on burning: any shape. sec: for how long, when it does not come from 'Burning line'
function burnGround(poly, b, sec, gap = 0.95) {
  if (beds.length > 3) beds.shift();
  if (!b) {
    const cx = poly.reduce((a, p) => a + p[0], 0) / poly.length,
      cz = poly.reduce((a, p) => a + p[1], 0) / poly.length;
    b = { poly, cx, cz, R: max(...poly.map((p) => hypot(p[0] - cx, p[1] - cz))) };
  }
  beds.push({ b, t: 0, life: sec || nOf('burn'), l: 3, hit: 0, by: cause, gap });
}
on(
  'ring',
  (b) => {
    if (b.soft) return;
    ringNow = b;
    tone(b);
    maker.ring?.(b);
    for (const k in CRAFT) if (L(k) && CRAFT[k].ring) by(k, () => CRAFT[k].ring(b, L(k)));
    ringNow = null;
  },
  -10,
);
on(
  'ringblast',
  (b) => {
    if (b.soft) return;
    if (state === 'dead') return;
    ringNow = b;
    by('maker', () => maker.up?.(b));
    for (const k in CRAFT) if (L(k) && CRAFT[k].up) by(k, () => CRAFT[k].up(b, L(k)));
    ringNow = null;
    // for the hero himself
    if (stepOf('feet') > 2) hero.quick = 3.5;
    if (stepOf('heart') > 1 && b.kills > 10) heal(b);
  },
  -10,
);
on(
  'reset',
  () => {
    beds = [];
    cold = [];
    chain = [];
    hero.again = shop.adds('again'); // from the workshop
    hero.quick = 0;
    lineUp();
  },
  -40,
);
// how long the line is now, how broad and how golden it is painted (look/ink.js), and whether it can be wiped away
function lineUp() {
  const s = stepOf('long');
  line.max = ((s ? nOf('long') : 64) + shop.adds('line')) * maker.reach;
  line.sure = s > 2;
  line.gold = max(s, hero.ember || 0) / 3; // embers make it glow, too
}
on('chose', (k) => k === 'long' && lineUp());
// 'Strong heart', step two: what a ring breaks comes back as life, in green drops
function heal(b) {
  const h = hero,
    q = min(12, 3 + b.kills * 0.05);
  by('heart', () => {
    acts('heart');
    for (let k = 0; k < 6; k++)
      later(0.1 * k, () => {
        h.hp = min(h.max, h.hp + q / 6);
        const a = k * 1.047;
        part(h.x + cos(a) * 3, 2.4, h.z + sin(a) * 3, -cos(a) * 6, -1, -sin(a) * 6, 0.45, 0.22, 0, 0, 0, 0.6, 3.2, 1.9);
      });
    ring3(h.x, h.z, 2.4, 0.5, pigment('malachite'), 0.6);
  });
}

on(
  'step',
  (dt) => {
    if (state !== 'play' && state !== 'title') return;
    if (hero.quick > 0) by('feet', () => runOver(dt));
    if (L('pull')) for (const b of burns) if (b.pull && b.up < 0) CRAFT.pull.fuse(b, L('pull'));
    stepBeds(dt);
    if (cold.length) by('frost', () => stepCold(dt));
    if (L('burn')) by('burn', () => burnLine(L('burn'), 0.3, stepOf('burn') > 2));
    if (has('Live wire') && tick % 80 === 0) wire(1);
  },
  -5,
);
function stepBeds(dt) {
  for (let k = beds.length; k--; ) {
    const o = beds[k],
      b = o.b;
    o.t += dt;
    cause = o.by;
    if (o.t > o.life) {
      beds.splice(k, 1);
      continue;
    }
    if ((o.hit -= dt) <= 0) {
      o.hit += 0.25;
      const d = (3 + 0.3 * o.l) * hot;
      near(b.cx, b.cz, b.R, (i) => {
        if (st[i] && inRing(b.poly, px[i], pz[i])) hurt(i, d, 0, 0, 0);
      });
    }
  }
  cause = null;
}
// 'Great leap', step three: after a ring whoever stands in the way flies
function runOver(dt) {
  const h = hero;
  h.quick -= dt;
  if (!h.alive) return;
  near(h.x, h.z, 1.5, (i, dx, dz, d) => {
    if (st[i] === 1) hurt(i, 44 * hot, (dx / d) * 7 + h.vx * 0.9, (dz / d) * 7 + h.vz * 0.9, 7);
  });
}
// a malachite stroke behind the feet: thin when he is fast, broad as long as he runs them over
function feetStroke() {
  const h = hero,
    s = stepOf('feet');
  if (!s || !h.alive || tick % 3 || h.dash > 0 || hypot(h.vx, h.vz) < 5) return;
  const c = pigment('malachite'),
    q = h.quick > 0;
  part(h.x - h.vx * 0.1, 0.35, h.z - h.vz * 0.1, h.vx * 0.12, 0, h.vz * 0.12, 0.4, q ? 0.9 : 0.35 + 0.15 * s, 4, 0, 0, c[0] * 6, c[1] * 6, c[2] * 6);
  stain(h.x, h.z, q ? 1 : 0.4 + 0.15 * s, 'malachite', 0.4); // jade footprints
}
on('step', feetStroke);
const shards = (x, z, dx, dz) => {
  for (let k = 0; k < 5; k++) part(x, rr(0.3, 1.4), z, dx * 6 + rr(-4, 4), rr(2, 7), dz * 6 + rr(-4, 4), rr(0.35, 0.65), rr(0.1, 0.2), 0, 1, 12, 1.6, 2.6, 4.2);
};
// is he frozen? From step two on whatever hits him shatters him (weapons/hits.js asks)
const icy = (i) => {
  if (st[i] !== 1) return false;
  for (const o of cold) if ((px[i] - o.x) ** 2 + (pz[i] - o.z) ** 2 < o.r * o.r) return true;
  return false;
};
function stepCold(dt) {
  for (let k = cold.length; k--; ) {
    const o = cold[k];
    o.t += dt;
    if (o.t > o.life) {
      cold.splice(k, 1);
      near(o.x, o.z, o.r, (i) => fl[i] > 2.5 && !icy(i) && (fl[i] = 1)); // they thaw
      continue;
    }
    near(o.x, o.z, o.r, (i) => {
      if (st[i] !== 1 || py[i] > 0) return;
      aw[i] = min(aw[i], 0.25); // not lower: below that they look asleep
      vx[i] = vz[i] = 0;
      if (KIND[ty[i]].size > 1.3) return;
      fl[i] = 3; // clear blue ice, soldiers/figure-paint.js
      low[i] = act[i] = 0;
      daze[i] = max(daze[i], 0.1);
    });
    // ice breaks at a touch: whoever runs into them shatters them
    if (hero.alive && hypot(hero.x - o.x, hero.z - o.z) < o.r + 2)
      near(hero.x, hero.z, 1.75, (i, dx, dz, d) => {
        if (!icy(i)) return;
        hurt(i, 60 * hot, (dx / d) * 9, (dz / d) * 9, 5);
        if (dead[i]) crack(px[i], pz[i], dx / d, dz / d, 0);
      });
  }
}
// one has shattered; from step three on he takes his neighbours along, over three rows at most
function crack(x, z, dx, dz, n) {
  shards(x, z, dx, dz);
  if (every('shatter', 0.03, 1 / 60)) emit('shatter', { x, z });
  if (n > (stepOf('frost') < 3 ? 0 : 3)) return; // his neighbours go with him; step three: over four rows
  later(0.07, () =>
    near(x, z, 1.35, (i, ex, ez, d) => {
      if (!icy(i)) return;
      hurt(i, 60 * hot, (ex / d) * 6, (ez / d) * 6, 4);
      if (dead[i]) crack(px[i], pz[i], ex / d, ez / d, n + 1);
    }),
  );
}
// whoever stands on the powder gets burnt. wall: step three, twice as broad and far hotter, with flames as high as a man
function burnLine(l, k, wall) {
  const p = line.pts,
    d = (2.4 + 1.2 * l) * hot * k * (wall ? 1.6 : 1),
    r = wall ? 1.4 : 0.75;
  // every third point, each of them five times a second
  for (let q = (tick % 12) * 3; q < p.length - 4; q += 36)
    near(p[q][0], p[q][1], r, (i) => st[i] === 1 && hurt(i, d, 0, 0, 0));
  if (!p.length || (tick & 1 && opt('few'))) return;
  const v = pigment('vermilion'),
    g = pigment('gold');
  for (let n = wall ? 7 : 2; n--; ) {
    const q = p[(R() * p.length) | 0],
      c = R() < 0.4 ? g : v,
      up = wall ? rr(2.5, 5) : rr(1, 2.2);
    part(q[0] + rr(-0.2, 0.2), 0.2, q[1] + rr(-0.2, 0.2), rr(-0.3, 0.3), up, rr(-0.3, 0.3), rr(0.35, 0.6), wall ? rr(0.2, 0.36) : rr(0.1, 0.18), 0, 0, -1, c[0] * 4, c[1] * 4, c[2] * 4);
  }
}
// 'Jade blades': what he has picked up flies off again at the third blow, a blade for every six of it. Step three: each heals him a little
let purse = 0;
on('reset', () => (purse = 0));
on('jade', ({ v }) => stepOf('magnet') && hero.alive && (purse = min(6 * nOf('magnet'), purse + (v || 1))));
on(
  'struck',
  (s) => {
    const n = min(nOf('magnet') || 0, floor(purse / 6));
    if (!stepOf('magnet') || !s.heavy || !s.hits || n < 1) return;
    purse -= 6 * n;
    acts('magnet');
    for (let k = 0; k < n; k++) {
      const a = s.a + (k - (n - 1) / 2) * 0.36;
      later(0.03 * k, () => by('magnet', () => toy('disc', hero.x, hero.z, { x0: hero.x, z0: hero.z, to: [inside(hero.x + sin(a) * 11), inside(hero.z + cos(a) * 11)], life: 1.1 })));
    }
    if (stepOf('magnet') > 2 && !planted()) hero.hp = min(hero.max, hero.hp + n * 0.6);
  },
  30,
);
// step two: a ring calls all of it
on('ringblast', (b) => {
  if (stepOf('magnet') < 2 || b.soft) return;
  for (const g of gems) if (!g.g && hypot(g.x - hero.x, g.z - hero.z) < 60) g.g = 0.01;
});
