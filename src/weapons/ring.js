// ───────── the line and the ring: the hero trails gunpowder; when the line crosses itself, the closed part burns round and everything inside goes up
const line = { pts: [], max: 64, hang: false }; // pts: [x, z, joined to the one before?, metres from the start]
let burns = [],
  bestRing = 0,
  ringNo = 0;
const ringMark = col(new Uint16Array(MAXA)); // the last ring that has hit this soldier
const STEP = 0.4;

on('reset', () => {
  line.pts = [];
  burns = [];
  bestRing = 0;
  lift = 0;
});

// every corner of a shape → a fast test: is this place inside? (rows of 0.4 m)
function mask(poly) {
  let x0 = 1e9,
    x1 = -1e9,
    z0 = 1e9,
    z1 = -1e9;
  for (const p of poly) {
    x0 = min(x0, p[0]);
    x1 = max(x1, p[0]);
    z0 = min(z0, p[1]);
    z1 = max(z1, p[1]);
  }
  const q = 0.4,
    w = Math.ceil((x1 - x0) / q) + 1,
    h = Math.ceil((z1 - z0) / q) + 1,
    m = new Uint8Array(w * h);
  for (let r = 0; r < h; r++) {
    const z = z0 + (r + 0.5) * q,
      hit = [];
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i],
        b = poly[j];
      if (a[1] > z !== b[1] > z) hit.push(a[0] + ((z - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
    }
    hit.sort((a, b) => a - b);
    for (let k = 0; k + 1 < hit.length; k += 2)
      m.fill(1, r * w + max(0, Math.round((hit[k] - x0) / q)), r * w + min(w, Math.round((hit[k + 1] - x0) / q)));
  }
  return { x0, x1, z0, z1, has: (x, z) => x > x0 && x < x1 && z > z0 && z < z1 && m[floor((z - z0) / q) * w + floor((x - x0) / q)] === 1 };
}
const inRing = (poly, x, z) => (poly.mask ||= mask(poly)).has(x, z);

// all of it goes: a heavy blow has hit the hero
// A heavy blow tears the line: from him outwards it falls to grey ash that drifts away, in 0.6 seconds. Event: linetorn { x, z, n: metres }
// Part: only so much of it, from its old end
function tearLine(part1 = 1) {
  if (line.hang || line.sure) return;
  const p = line.pts,
    n = Math.ceil(p.length * part1),
    leap = max(1, Math.ceil(n / 170)),
    a = R() * TAU, // the way the ash drifts
    X = cos(a) * 1.6,
    Z = sin(a) * 1.6;
  for (let k = 0; k < n; k += leap) {
    const [x, z] = p[k],
      wait = 0.6 * (1 - k / n);
    part(x, 0.12, z, 0, 0, 0, 0.05 + wait, 0.13, 0, 0, 0, 2.2, 1.3, 0.4); // so long it still glows there
    later(wait, () => {
      part(x, 0.2, z, rr(-1, 1) + X, rr(1, 2.6), rr(-1, 1) + Z, rr(0.25, 0.5), 0.09, 0, 2, 3, 2.6, 0.9, 0.25);
      puff(x, 0.25, z, X + rr(-0.5, 0.5), rr(0.5, 1.3), Z + rr(-0.5, 0.5), rr(0.3, 0.6), rr(0.7, 1.3), 0.34, 0.32, 0.31, 0.5);
      decal(x + rr(-0.2, 0.2), z + rr(-0.2, 0.2), 0.35, 0.2, 0, 0);
    });
  }
  if (n > 8) emit('linetorn', { x: hero.x, z: hero.z, n: p[n - 1][3] - p[0][3] || n * 0.3 });
  line.pts = p.slice(n);
}
// something heavy came down on it: a puff of powder, sparks and a short crack, so that one sees why the next ring does not close
let burstAt = -9;
function lineBursts(x, z, r, n) {
  for (let k = 0; k < min(26, 6 + 2 * n); k++) {
    const a = R() * TAU;
    part(
      x + sin(a) * r,
      0.3,
      z + cos(a) * r,
      sin(a) * rr(2, 7),
      rr(2, 6),
      cos(a) * rr(2, 7),
      rr(0.35, 0.7),
      rr(0.08, 0.16),
      0,
      2,
      -9,
      2.6,
      1.5,
      0.35,
    );
  }
  for (let k = 0; k < 5; k++)
    puff(x + rr(-r, r) * 0.7, 0.4, z + rr(-r, r) * 0.7, rr(-1, 1), rr(0.6, 1.4), rr(-1, 1), rr(1.6, 2.8), rr(0.7, 1.1), 0.85, 0.62, 0.25, 0.5);
  if (clk - burstAt < 0.25) return;
  burstAt = clk;
  emit('linebursts', { x, z });
}
function cutLine(x, z, r) {
  if (line.hang || line.sure) return 0; // it hangs in the air: nobody can wipe it away
  let n = 0;
  const p = line.pts;
  for (let k = p.length; k--;)
    if ((p[k][0] - x) ** 2 + (p[k][1] - z) ** 2 < r * r) {
      if (k + 1 < p.length) p[k + 1][2] = 0;
      p.splice(k, 1);
      n++;
    }
  if (n > 1) lineBursts(x, z, r, n);
  return n;
}
// the nearest gunpowder to a place, for those who want to wipe it away
function lineNear(x, z, r) {
  let b = r * r,
    q = null;
  for (let k = 0; k < line.pts.length - 6; k += 3) {
    const p = line.pts[k],
      d = (p[0] - x) ** 2 + (p[1] - z) ** 2;
    if (d < b) {
      b = d;
      q = p;
    }
  }
  return q;
}

function layLine() {
  const h = hero,
    p = line.pts;
  if (!h.alive || line.own) return; // line.own: the twins lay it themselves (weapons/makers.js)
  if (line.dry > 0) return; // the brush is dry (weapons/mistakes.js)
  if (place.noPowder?.(h)) return; // the ground does not hold it (silver)
  const l = p[p.length - 1];
  if (!l) {
    p.push([h.x, h.z, 0, 0]);
    return;
  }
  const dx = h.x - l[0],
    dz = h.z - l[1],
    d = hypot(dx, dz);
  if (d < STEP) return;
  if (d > 6) {
    p.push([h.x, h.z, 0, l[3] + d]);
    return;
  }
  // touching the own line is enough to close a ring; a little reach forward makes it close when the player feels that it should
  const rx = h.x + (dx / d) * 0.45,
    rz = h.z + (dz / d) * 0.45;
  for (let k = 0; k < p.length && l[3] - p[k][3] > 7; k++)
    if (!p[k][4] && (p[k][0] - rx) ** 2 + (p[k][1] - rz) ** 2 < 0.72 && closeRing(k, p[k][0], p[k][1])) break;
  const e = p[p.length - 1];
  p.push([h.x, h.z, 1, e[3] + hypot(h.x - e[0], h.z - e[1])]);
  while (p.length > 2 && p[p.length - 1][3] - p[0][3] > line.max) p.shift();
  if (p.length) p[0][2] = 0;
}

function closeRing(k, x, z) {
  const p = line.pts;
  for (let i = k + 2; i < p.length; i++) if (!p[i][2] && hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) > 1.6) return false; // the line is cut
  const poly = [[x, z]];
  for (let i = k + 1; i < p.length; i++) poly.push([p[i][0], p[i][1]]);
  if (!makeRing(poly)) return false;
  p.length = k + 1;
  p.push([x, z, 1, p[k][3] + hypot(x - p[k][0], z - p[k][1])]);
  return true;
}
// Any closed shape becomes a burning ring. `extra` is laid over it: mul (damage), dur (seconds of the fuse), soft (a second ring made by an upgrade: no slow motion, no record, no words).
function makeRing(poly, extra) {
  let A = 0,
    cx = 0,
    cz = 0,
    len = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[j],
      b = poly[i],
      c = a[0] * b[1] - b[0] * a[1];
    A += c;
    cx += (a[0] + b[0]) * c;
    cz += (a[1] + b[1]) * c;
    len += hypot(b[0] - a[0], b[1] - a[1]);
  }
  const area = abs(A / 2);
  if (area < 6) return null;
  cx /= 3 * A;
  cz /= 3 * A;
  let R0 = 0;
  for (const q of poly) R0 = max(R0, hypot(q[0] - cx, q[1] - cz));
  const n = countIn(poly, cx, cz, R0),
    b = {
      id: (ringNo = (ringNo + 1) & 0xffff || 1),
      poly,
      area,
      cx,
      cz,
      r: sqrt(area / PI),
      R: R0,
      len,
      n,
      t: 0,
      dur: clamp(0.16 + len * 0.0036, 0.2, 0.42),
      up: -1,
      kills: 0,
      mul: 1,
      great: n > 350,
      cause: cause || 'ring', // in whose name it breaks
      from: ringNow, // the drawn ring that this one belongs to
      ...extra,
    };
  burns.push(b);
  emit('ring', b);
  return b;
}
function countIn(poly, cx, cz, r) {
  let n = 0;
  near(cx, cz, r, (i) => {
    if (inRing(poly, px[i], pz[i])) n++;
  });
  return n;
}
// a point on the outline, s metres from where it closed
function along(b, s) {
  const p = b.poly;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      c = p[(i + 1) % p.length],
      l = hypot(c[0] - a[0], c[1] - a[1]);
    if (s <= l) return [lerp(a[0], c[0], s / (l || 1)), lerp(a[1], c[1], s / (l || 1))];
    s -= l;
  }
  return p[0];
}

let lift = 0; // 0 to 1: the camera rises to show a great ring
// A great ring may be looked at in slow motion, but only now and then: every few seconds it feels like a computer that cannot follow
const SHOWN = { every: 25, pace: 0.55, at: -99, b: null };
on('reset', () => Object.assign(SHOWN, { at: -99, b: null }));
function shownSlow(b) {
  if (SHOWN.b !== b && run - SHOWN.at > SHOWN.every) Object.assign(SHOWN, { at: run, b });
  return SHOWN.b === b;
}
// a ring that has burnt round: everybody in it cracks, the picture holds, then they break from the edge to the middle
const CRACKS = 0.12,
  FALL = 0.25;
const holdOf = (n) => (n > 400 ? 4 : n > 100 ? 3 : n > 25 ? 2 : n > 4 ? 1 : 0); // see weigh()
function stepRings(dt) {
  let want = 0;
  for (let k = burns.length; k--;) {
    const b = burns[k];
    cause = b.cause;
    b.t += dt;
    if (b.up < 0) {
      // the fire runs round both ways
      const s = min(1, b.t / b.dur) * b.len * 0.5;
      for (const q of [s, b.len - s]) {
        const [x, z] = along(b, q);
        for (let j = 0; j < 3; j++) part(x, 0.4, z, rr(-2, 2), rr(1, 5), rr(-2, 2), rr(0.2, 0.5), rr(0.06, 0.11), 0, 1.5, 9, 7, 3, 0.7);
        if (tick % 2) glowPuff(x, 0.6, z, 1.3, [1, 0.5, 0.12], 0.16);
      }
      if (b.t >= b.dur) {
        b.up = 0;
        emit('crack', b);
      }
    } else if (b.up < CRACKS) {
      b.up += dt;
      const k1 = 1 + min(1, b.up / CRACKS);
      near(b.cx, b.cz, b.R, (i) => {
        if (st[i] === 2 || !inRing(b.poly, px[i], pz[i])) return;
        fl[i] = k1; // above 1: cracks (soldiers/figure-paint.js)
        vx[i] = vz[i] = 0;
      });
      if (b.up >= CRACKS) {
        if (!b.soft) weigh(holdOf(b.n));
        emit('break', b);
        ringUp(b);
      }
    } else {
      b.up += dt;
      const w = b.R * (1 - (b.up - CRACKS) / FALL),
        k0 = kills,
        // what stands inside a drawn ring breaks, all of it; blasts that follow it only hit hard
        dmg = 14 * hpMul() * 4.2 * power() * b.mul,
        all = b.soft ? 1 : b.ember > 2 ? 1e5 : 4;
      byRing = 1 + (b.ember || 0); // shields and drums only give way to a ring (soldiers/kinds.js)
      near(b.cx, b.cz, b.R, (i, dx, dz, d) => {
        if (d < w || ringMark[i] === b.id || !inRing(b.poly, px[i], pz[i])) return;
        ringMark[i] = b.id;
        hurt(i, st[i] === 1 ? dmg * all : st[i] ? dmg : dmg * 3.4 * all, (dx / d) * 5, (dz / d) * 5, 5);
      });
      byRing = false;
      b.kills += kills - k0;
      if (b.up >= CRACKS + FALL + 0.02) {
        burns.splice(k, 1);
        near(b.cx, b.cz, b.R + 1.5, (i) => fl[i] > 1 && (fl[i] = 1)); // who slipped out of it is whole again
        if (!b.soft && b.kills > 8) ringWave(b);
        if (state === 'play' && hero.alive && hero.hp < hero.max / 2) hero.hp += min(5, b.kills * 0.02); // a little, and only for whoever needs it: health stays worth something
        emit('ringblast', b);
        if (b.kills > bestRing && !b.soft) {
          bestRing = b.kills;
        }
        continue;
      }
    }
    if (b.great && !b.soft) {
      want = min(1, b.n / 1500 + 0.35);
      shownSlow(b);
    }
  }
  cause = null;
  lift += (want - lift) * (1 - exp(-dt * (want > lift ? 9 : 2.2)));
  if (state === 'play') slow = lift > 0.02 && run - SHOWN.at < 2.5 ? lerp(1, SHOWN.pace, clamp(lift, 0, 1)) : 1;
}
function ringUp(b) {
  // b.pig: the pigment of this ring by its name; without one they take turns
  const c = PIG[b.pig] || COL[b.id % 5],
    c2 = PIG[b.pig] ? c : COL[(b.id + 2) % 5],
    n = clamp((b.len * 3) | 0, 40, 300);
  // the drawn shape itself rises and opens, and a second, smaller one inside it
  for (const [f, q, up, cc] of [
    [1, 1, 13, c],
    [0.55, 0.6, 17, c2],
  ])
    for (let k = 0; k < n * q; k++) {
      const [x, z] = along(b, (((k + rr(0, 2.5)) / (n * q)) % 1) * b.len), // uneven, or it looks like a dotted line
        X = lerp(b.cx, x, f),
        Z = lerp(b.cz, z, f),
        g = (0.55 + 0.25 * f) * rr(0.72, 1.18);
      part(
        X,
        0.6,
        Z,
        (X - b.cx) * g + rr(-0.4, 0.4),
        up + rr(-4, 1.5),
        (Z - b.cz) * g + rr(-0.4, 0.4),
        rr(0.7, 1.4),
        rr(0.06, 0.15),
        0,
        1.7,
        11,
        cc[0] * 7 + 0.6,
        cc[1] * 7 + 0.5,
        cc[2] * 7 + 0.4,
      );
    }
  for (let k = 0, m = clamp((b.area * 0.5) | 0, 6, 90), t = 0; k < m && t < m * 6; t++) {
    const x = rr(b.poly.mask?.x0 ?? b.cx - b.R, b.poly.mask?.x1 ?? b.cx + b.R),
      z = rr(b.poly.mask?.z0 ?? b.cz - b.R, b.poly.mask?.z1 ?? b.cz + b.R);
    if (!inRing(b.poly, x, z)) continue;
    k++;
    if (k < 40) puff(x, 0.8, z, 0, 2, 0, rr(1.4, 2.4), rr(0.8, 1.4), 0.3, 0.25, 0.22, 0.22);
  }
  flash(b.cx, b.cz, min(b.R * 2 + 6, 40), c, 5, 0.5);
  snd.boom(min(9, 2 + b.r * 0.6), b.cx);
  if (b.great && !b.soft) snd.gong(0.6);
  near(b.cx, b.cz, b.R, (i) => {
    if (st[i] !== 2 && inRing(b.poly, px[i], pz[i])) {
      vy[i] = max(vy[i], rr(3, 6));
      py[i] = max(py[i], 0.05);
    }
  });
  // those outside are thrown back: closing a ring gives room to breathe
  near(b.cx, b.cz, b.R + 5, (i, dx, dz, d) => {
    if (st[i] !== 1 || inRing(b.poly, px[i], pz[i])) return;
    const q = b.soft ? 4 : 9;
    vx[i] += (dx / d) * q;
    vz[i] += (dz / d) * q;
    if (py[i] <= 0) vy[i] = max(vy[i], 3.5);
  });
  gemRush = 1.2; // what a ring breaks comes to the hero by itself
}
let gemRush = 0;
on('step', (dt) => {
  if (state !== 'play' && state !== 'title') return;
  if (gemRush > 0) {
    gemRush -= dt;
    for (const g of gems) if (!g.g && g.t > 0.3 && hypot(g.x - hero.x, g.z - hero.z) < 24) g.g = 0.01;
  }
  layLine();
  if (tick % 4 === 0) {
    fence.fill(0);
    if (!line.hang) for (const p of line.pts) fence[clampCell(p[0], p[1])] = 1;
    for (const b of burns) if (b.up < 0) for (const p of b.poly) fence[clampCell(p[0], p[1])] = 1;
  }
  stepRings(dt);
});
