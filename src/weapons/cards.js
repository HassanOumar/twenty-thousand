// ───────── the little reels on the cards: what an upgrade does, seen from above, in 2.4 seconds
//   drawCard(ctx, key, t, w, h, step)   key: an upgrade, or the name of a pair (weapons/pairfilms.js). step: 1 to 3; without it the next one. t in seconds. Transparent background; best about 3:2
// A film lives on a sheet of 150 × 100. It says how the hero walks, whether his line shows, which bangs come when; the soldiers do the rest by themselves.
const FILM_T = 2.4,
  TINT = { vermilion: '#d2432a', gold: '#d99a2b', indigo: '#4766b8', malachite: '#2f9e74', rose: '#d9607e' },
  INK = '#2a2018';
// the same small crowd on every card
const extras = (() => {
  const o = [];
  let s = 11;
  const r = () => ((s = (s * 16807) % 2147483647) % 1000) / 1000;
  for (let z = 0; z < 7; z++) for (let x = 0; x < 11; x++) o.push([8 + x * 13.4 + (z % 2) * 6 + r() * 5 - 2.5, 9 + z * 14 + r() * 5 - 2.5]);
  return o;
})();
const ringAt = (x, y, r, n = 26, from = 0) => Array.from({ length: n + 1 }, (_, k) => [x + cos(from + (k / n) * TAU) * r, y + sin(from + (k / n) * TAU) * r]);
const starAt = (x, y, r) => Array.from({ length: 11 }, (_, k) => [x + cos(-PI / 2 + (k / 10) * TAU) * (k % 2 ? r * 0.42 : r), y + sin(-PI / 2 + (k / 10) * TAU) * (k % 2 ? r * 0.42 : r)]);
// where one is after the part q (0 to 1) of a way
function onWay(p, q) {
  const s = clamp(q, 0, 1) * (p.length - 1),
    k = min(p.length - 2, s | 0);
  return [lerp(p[k][0], p[k + 1][0], s - k), lerp(p[k][1], p[k + 1][1], s - k)];
}
function inPoly(p, x, y) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
}
const scaled = (p, x, y, k, X = x, Y = y) => p.map((q) => [X + (q[0] - x) * k, Y + (q[1] - y) * k]);
class Film {
  constructor() {
    this.way = [[75, 52]]; // the hero's way
    this.t0 = 0; // from when to when he walks it
    this.t1 = 1.1;
    this.trail = false; // his line shows
    this.bangs = []; // [when, x, y, r, pigment]
    this.shapes = []; // [when, polygon, pigment]: a ring goes up
    this.shots = []; // [when, seconds, x, y, X, Y, height, pigment]
    this.move = null; // (p, t) → [dx, dy]: soldiers are pushed
    this.die = null; // (p) → when he breaks, by something else than a bang
    this.paint = null; // (g, t, hero) more to draw
    this.tint = null; // (p, t) → colour of a soldier
    this.down = null; // (p, t) → true: he lies on the ground
    this.lies = null; // (t) → true: the hero lies on the ground
  }
  hero(t) {
    if (this.at) return this.at(t);
    return this.way.length < 2 ? this.way[0] : onWay(this.way, (t - this.t0) / (this.t1 - this.t0));
  }
  bang(at, x, y, r = 12, pig = 'gold') {
    this.bangs.push([at, x, y, r, pig]);
  }
  shot(at, dur, x, y, X, Y, up = 18, pig = 'gold', r = 12) {
    this.shots.push([at, dur, x, y, X, Y, up, pig]);
    this.bang(at + dur, X, Y, r, pig);
  }
  // draws a closed way and lets it go up
  ring(p, at = 1.15, pig = 'gold') {
    this.way = p;
    this.t1 = at - 0.1;
    this.trail = true;
    this.shapes.push([at, p, pig]);
    return this;
  }
}
const mid = [75, 52],
  spots = [[112, 30], [38, 28], [118, 74], [34, 78], [76, 16], [132, 52]];
// One film per thing and step: HOW[key](f, n, step). n is the number of the table (weapons/upgrades.js), step 1 to 3. A higher step shows what is new in it.
const far = (p, x, y) => hypot(p[0] - x, p[1] - y);
// the first moment at which one of the moving places at(t) comes within r of p
const touched = (p, r, t0, t1, ...ways) => {
  for (let t = t0; t < t1; t += 0.04) for (const at of ways) if (far(p, ...at(t)) < r) return t;
  return 9;
};
const HOW = {
  rockets(f, n, s) {
    for (let k = 0; k < min(6, n); k++) {
      f.shot(0.15 + k * 0.14, 0.42, 75, 48, ...spots[k]);
      // each bursts into stars
      if (s > 2) for (let q = 0; q < 5; q++) f.shot(0.57 + k * 0.14, 0.24, ...spots[k], spots[k][0] + cos(q * 1.257 + k) * 17, spots[k][1] + sin(q * 1.257 + k) * 14, 6, 'rose', 6);
    }
  },
  blades(f, n, s) {
    // two in one circle, four in a wider one, or two circles against each other
    const rows = s > 2 ? [[3, 22, 5.2], [4, 42, -3.4]] : [[n, s > 1 ? 32 : 24, 5.2]],
      ways = rows.flatMap(([m, r, v]) => Array.from({ length: m }, (_, k) => (t) => [75 + cos(t * v + (k * TAU) / m) * r, 52 + sin(t * v + (k * TAU) / m) * r * 0.92]));
    f.die = (p) => touched(p, 7, 0.1, 2.1, ...ways);
    f.paint = (g, t) => {
      for (const [m, r, v] of rows)
        for (let k = 0; k < m; k++) {
          const w = t * v + (k * TAU) / m,
            back = v < 0 ? -1 : 1;
          stroke(g, [0, 0.12, 0.24, 0.36].map((q) => [75 + cos(w - q * back) * r, 52 + sin(w - q * back) * r * 0.92]), 5, TINT.malachite);
        }
    };
  },
  gong(f, n, s) {
    if (s > 2) {
      // three dashes, and at each the gong is struck
      const p = [[14, 78], [50, 34], [98, 74], [138, 30]],
        from = (k) => 0.3 + k * 0.55;
      f.at = (t) => {
        for (let k = p.length - 1; k--; ) if (t >= from(k)) return onWay([p[k], p[k + 1]], (t - from(k)) / 0.2);
        return p[0];
      };
      for (let k = 0; k < 3; k++) f.bang(from(k) + 0.22, ...p[k + 1], 22, 'gold');
      f.paint = (g, t) => {
        for (let k = 0; k < 3; k++) {
          const q = t - from(k);
          if (q > 0 && q < 0.5) stroke(g, [p[k], f.at(min(t, from(k) + 0.2))], 5, TINT.gold, 1 - q * 2);
          const r = 6 + 90 * (q - 0.22);
          if (r > 6 && r < 40) stroke(g, ringAt(...p[k + 1], r), 4, TINT.gold, 1 - (r / 40) ** 3);
        }
      };
      return;
    }
    const starts = [0.4],
      R1 = [30, 36][s - 1],
      hit = (p) => starts[0] + far(p, 75, 52) / 90;
    if (s > 1) f.bang(starts[0] + 0.02, 75, 52, 22, 'gold');
    f.move = (p, t) => (far(p, 75, 52) > R1 ? [0, 0] : [0, -9 * sin(clamp((t - hit(p)) * 4, 0, 1) * PI)]);
    f.down = (p, t) => t > hit(p) + 0.2 && far(p, 75, 52) <= R1;
    f.at = (t) => [75 + 52 * clamp((t - 1.3) / 0.9, 0, 1), 52];
    f.paint = (g, t) => {
      for (const [k, t0] of starts.entries()) {
        const r = 6 + 90 * (t - t0),
          m = R1 + 8 + 6 * k;
        if (t > t0 && r < m) stroke(g, ringAt(75, 52, r), 4, TINT.gold, 1 - (r / m) ** 3);
      }
    };
  },
  dragon(f, n, s) {
    const at = (k) => (t) => (k ? [75 - 52 * cos(t * 2.6), 50 + 34 * sin(t * 5.2)] : [75 + 52 * sin(t * 2.6 + 0.3), 50 + 34 * sin(t * 5.2 + 1.3)]),
      ways = Array.from({ length: n }, (_, k) => at(k)),
      dirOf = (w, t) => {
        const a = w(t - 0.04),
          b = w(t);
        return atan2(b[1] - a[1], b[0] - a[0]);
      },
      fire = (w) => (t) => {
        const a = dirOf(w, t),
          p = w(t);
        return [p[0] + cos(a) * 18, p[1] + sin(a) * 18];
      };
    f.die = (p) => touched(p, 8, 0.05, 2.2, ...ways, ...(s > 1 ? ways.map(fire) : []));
    f.paint = (g, t) => {
      for (const w of ways) {
        if (s > 1) {
          const a = dirOf(w, t),
            p = w(t);
          for (let q = 0; q < 6; q++) disc(g, p[0] + cos(a + sin(q * 9 + t * 30) * 0.3) * (8 + q * 4), p[1] + sin(a + sin(q * 9 + t * 30) * 0.3) * (8 + q * 4), 4.4 - q * 0.45, q % 2 ? TINT.gold : TINT.vermilion, 0.85);
        }
        stroke(g, Array.from({ length: s > 1 ? 22 : 12 }, (_, q) => w(max(-0.4, t - q * 0.035))), 7, TINT.vermilion);
        disc(g, ...w(t), 5.4, TINT.gold);
      }
    };
  },
  thunder(f, n, s) {
    const left = extras.filter((q) => far(q, 75, 52) > 14),
      arms = [];
    // step three: three strokes, each into another crowd
    for (let m = 0; m < (s > 2 ? 3 : 1); m++) {
      const p = [mid],
        turn = m * 2.1;
      for (let k = 0; k < min(n, s > 2 ? 4 : 9) && left.length; k++) {
        const w = turn + 0.6 + k * (s > 2 ? 0.35 : 0.8),
          r = s > 2 ? 20 + k * 13 : 34,
          X = 75 + cos(w) * r,
          Y = 52 + sin(w) * r * 0.85;
        left.sort((a, b) => far(a, X, Y) - far(b, X, Y));
        p.push(left.shift());
      }
      arms.push(p);
    }
    f.die = (q) => {
      for (const p of arms) if (p.includes(q)) return 0.6 + p.indexOf(q) * 0.07;
      return 9;
    };
    const bent = (l) => l.flatMap((a, i) => (i + 1 < l.length ? [a, [(a[0] + l[i + 1][0]) / 2 + 3, (a[1] + l[i + 1][1]) / 2 - 4]] : [a]));
    f.paint = (g, t) => {
      const q = (t - 0.6) / 0.07;
      if (q > 0 && t < 1.9) for (const p of arms) stroke(g, bent(p.slice(0, min(p.length, 2 + (q | 0)))), 3.4, TINT.indigo, clamp((1.9 - t) * 2, 0, 1));
    };
  },
  wheel(f, n, s) {
    if (s > 2) {
      // they roll out, turn round and run after him, wherever he goes
      f.way = [[62, 60], [40, 30], [84, 18], [126, 44], [108, 82], [64, 84]];
      f.t0 = 0.3;
      f.t1 = 2.2;
      const ways = Array.from({ length: n }, (_, k) => (t) => {
        const h = f.hero(max(0.3, t - 0.3 - k * 0.12)),
          r = 17 + 5 * k,
          a = t * 5 + k * 2.1;
        return [h[0] + cos(a) * r, h[1] + sin(a) * r * 0.8];
      });
      f.die = (p) => touched(p, 8.5, 0.3, 2.2, ...ways);
      f.paint = (g, t) => {
        for (const w of ways) {
          stroke(g, [0.24, 0.18, 0.12, 0.06, 0].map((q) => w(t - q)), 3, TINT.gold, 0.55);
          cartwheel(g, ...w(t), t * 14);
        }
      };
      return;
    }
    const ways = Array.from({ length: n }, (_, k) => (t) => [75 + cos((k * TAU) / n - 0.25) * 88 * ((t - 0.3) / 1.6), 52 + sin((k * TAU) / n - 0.25) * 66 * ((t - 0.3) / 1.6)]);
    f.die = (p) => touched(p, 8.5, 0.3, 2, ...ways);
    f.paint = (g, t) => {
      if (t > 0.3) for (const w of ways) cartwheel(g, ...w(t), t * 14);
    };
  },
  kite(f, n, s) {
    const ways = Array.from({ length: n }, (_, m) => (t) => [75 + 44 * sin(t * 2.62 + m * PI), 40 + 22 * sin(t * 5.24 + m)]),
      when = (k, m) => 0.2 + k * 0.32 + m * 0.1;
    for (const [m, w] of ways.entries())
      for (let k = 0; k < 6; k++) {
        const t = when(k, m),
          p = w(t);
        if (s > 1 && k % 3 === 1) f.bang(t + 0.45, p[0], p[1] + 14, 19, 'gold');
        else f.shot(t, 0.25, p[0], p[1] - 12, p[0], p[1] + 8, 0, 'rose', 10);
      }
    f.paint = (g, t, h) => {
      for (const [m, w] of ways.entries()) {
        const [x, y] = w(t);
        stroke(g, [h, [(h[0] + x) / 2, (h[1] + y) / 2 + 6], [x, y - 8]], 0.8, INK, 0.6);
        poly(g, [[x, y - 24], [x + 8, y - 14], [x, y - 2], [x - 8, y - 14]], TINT.rose);
        if (s < 2) continue;
        for (const k of [1, 4]) {
          const q = (t - when(k, m)) / 0.45,
            p = w(when(k, m));
          if (q > 0 && q < 1) paperLamp(g, p[0], p[1] - 10 + 24 * q * q);
        }
      }
    };
  },
  tiger(f, n, s) {
    const jumps = [[0.25, [30, 66], [62, 34]], [1.15, [62, 34], [112, 62]]];
    f.way = [[24, 84]];
    f.die = (p) => {
      for (const [t, , b] of jumps) if (abs(p[0] - b[0]) < 17 && abs(p[1] - b[1]) < 13) return t + 0.45;
      return 9;
    };
    // the roar: those near lie down with fear
    if (s > 1) f.down = (p, t) => jumps.some(([at, , b]) => t > at + 0.5 && t < at + 1.4 && far(p, ...b) < 34);
    f.paint = (g, t) => {
      for (const [at, , b] of jumps) {
        const q = (t - at) / 0.45;
        if (q >= 1 && q < 3) for (const k of [-1, 0, 1]) stroke(g, [[b[0] - 13, b[1] + k * 7 + 4], [b[0] + 13, b[1] + k * 7 - 4]], 3.4, TINT.gold, 1.5 - q / 2);
        if (s > 1 && q >= 1 && q < 2) stroke(g, ringAt(b[0], b[1], 34 * (q - 1) + 4), 3, TINT.gold, 2 - q);
      }
      const j = t < 1.15 ? jumps[0] : jumps[1],
        q = clamp((t - j[0]) / 0.45, 0, 1);
      beast(g, lerp(j[1][0], j[2][0], q), lerp(j[1][1], j[2][1], q) - sin(q * PI) * 22);
      if (n > 1) beast(g, lerp(120, 92, q), lerp(20, 78, q) - sin(q * PI) * 18);
    };
    if (n > 1) f.bang(0.7, 92, 78, 14, 'gold');
  },

  long(f, n, s) {
    // round two blocks, round four, round all of them in gold
    const w = [36, 52, 62][s - 1],
      h = [19, 32, 42][s - 1];
    f.ring(ringAt(75, 50, 1, 44, 2).map(([x, y]) => [75 + (x - 75) * w, 50 + (y - 50) * h]), 1.6);
    f.thick = s > 2;
  },
  burn(f, n, s) {
    if (s === 2) {
      const p = ringAt(75, 50, 24, 26, 2);
      f.ring(p, 0.95);
      f.move = (q, t) => (inPoly(scaled(p, 75, 50, 1.9), ...q) && !inPoly(p, ...q) ? [(75 - q[0]) * clamp(t - 1.2, 0, 1) * 0.55, (50 - q[1]) * clamp(t - 1.2, 0, 1) * 0.55] : [0, 0]);
      f.die = (q) => (inPoly(scaled(p, 75, 50, 1.6), ...q) && !inPoly(p, ...q) ? 1.95 : 9);
      f.paint = (g, t) => {
        if (t > 1.05) for (let k = 0; k < 13; k++) flame(g, 75 + cos(k * 2.4) * sqrt(k) * 5.6, 50 + sin(k * 2.4) * sqrt(k) * 5.6 + 3, t + k);
      };
      return;
    }
    f.way = [[10, 30], [45, 62], [85, 34], [140, 66]];
    f.t1 = 1.3;
    f.trail = true;
    const r = s > 2 ? 17 : 10;
    f.die = (p) => {
      for (let q = 0; q < 1; q += 0.02) if (far(p, ...onWay(f.way, q)) < r) return q * 1.3 + 0.45;
      return 9;
    };
    f.paint = (g, t) => {
      for (let q = 0; q < min(1, t / 1.3); q += s > 2 ? 0.035 : 0.06) flame(g, ...onWay(f.way, q), t + q * 9, s > 2 ? 2.1 : 1);
    };
  },
  echo(f, n, s) {
    // step three: he runs on into the next crowd, and the last one goes up around him
    const c = s > 2 ? [46, 50] : [75, 50],
      p = ringAt(...c, s > 2 ? 14 : 16, 26, 2);
    f.ring(p, 0.8);
    for (let k = 1; k < min(3, n); k++) f.shapes.push([0.8 + 0.32 * k, scaled(p, ...c, 1 + 0.5 * k), 'rose']);
    if (s < 3) return;
    f.at = (t) => (t < 0.7 ? onWay(p, t / 0.7) : [lerp(p[p.length - 1][0], 114, clamp((t - 0.8) / 0.7, 0, 1)), lerp(p[p.length - 1][1], 46, clamp((t - 0.8) / 0.7, 0, 1))]);
    f.shapes.push([1.8, ringAt(114, 46, 26, 26, 2), 'rose']);
  },
  fall(f, n, s) {
    const p = ringAt(34, 52, s > 2 ? 20 : 17, 26, 0),
      k = s > 2 ? 1 : 0.85,
      to = [[106, 30], [104, 78], [68, 24]].slice(0, n);
    f.ring(p, 0.9);
    for (const a of to) f.shapes.push([1.6, scaled(p, 34, 52, k, ...a), 'indigo']);
    f.paint = (g, t) => {
      const q = (t - 1) / 0.6;
      if (q > 0 && q < 1) for (const a of to) stroke(g, scaled(p, 34, 52, k, lerp(34, a[0], q), lerp(52, a[1], q) - 34 * sin(q * PI)), 3, TINT.indigo);
    };
  },
  pull(f, n, s) {
    const R1 = [42, 66, 74][s - 1],
      drawn = (t0, t) => clamp((t - t0) / 0.45, 0, 1) ** 1.5;
    f.ring(ringAt(75, 50, 19, 26, 2), 1.4);
    f.t1 = 0.85;
    if (s > 2) f.shapes.push([2.05, ringAt(75, 50, 25), 'indigo']);
    f.move = (p, t) => {
      const q = far(p, 75, 50) > R1 ? 0 : max(drawn(0.9, t), s > 2 ? drawn(1.55, t) : 0),
        a = q * 0.9, // round and in
        k = 1 - 0.72 * q,
        x = p[0] - 75,
        y = p[1] - 50;
      return [(x * cos(a) - y * sin(a)) * k - x, (x * sin(a) + y * cos(a)) * k - y];
    };
    f.paint = (g, t) => {
      for (const t0 of s > 2 ? [0.85, 1.5] : [0.85]) {
        if (t < t0 || t > t0 + 0.55) continue;
        for (let k = 0; k < 3; k++)
          stroke(
            g,
            Array.from({ length: 8 }, (_, q) => [75 + cos(k * 2.1 + t * 8 + q * 0.28) * (R1 - (q * R1) / 9), 50 + sin(k * 2.1 + t * 8 + q * 0.28) * (R1 - (q * R1) / 9) * 0.8]),
            3,
            TINT.indigo,
            0.75,
          );
      }
    };
  },
  spikes(f, n, s) {
    const p = starAt(75, 52, 25);
    f.ring(p, 1.25);
    f.t1 = 1.2;
    // step three: from the inner corners too
    const tip = (s > 2 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 2, 4, 6, 8]).map((k) => p[k]),
      len = 0.9 + 0.35 * s,
      end = (c) => {
        const l = far(c, 75, 52);
        return [c[0] + ((c[0] - 75) / l) * 25 * len, c[1] + ((c[1] - 52) / l) * 25 * len];
      };
    f.die = (q) => {
      for (const c of tip) {
        const l = far(c, 75, 52),
          x = (c[0] - 75) / l,
          y = (c[1] - 52) / l,
          a = (q[0] - 75) * x + (q[1] - 52) * y;
        if (a > l * 0.8 && a < l + 25 * len + 4 && abs((q[0] - 75) * y - (q[1] - 52) * x) < 6) return 1.3 + a * 0.003;
      }
      return 9;
    };
    if (s > 1) for (const c of tip) f.bang(1.45, ...end(c), 13);
    f.paint = (g, t) => {
      const q = clamp((t - 1.27) / 0.16, 0, 1);
      if (q > 0) for (const c of tip) stroke(g, [c, [lerp(c[0], end(c)[0], q), lerp(c[1], end(c)[1], q)]], 5, TINT.indigo, clamp(2.1 - t, 0, 1));
    };
  },
  eight(f, n) {
    const r = [18, 15, 12][n > 3 ? 2 : n - 2],
      all = Array.from({ length: n }, (_, k) => [75 + (k - (n - 1) / 2) * r * 2.05, 50 + (n > 2 ? (k % 2 ? 9 : -9) : 0)]),
      c = all.map(([x, y], k) => ringAt(x, y, r, 18, k % 2 ? -2.4 : 2.4));
    f.way = c.flat();
    f.t1 = 1.35;
    f.trail = true;
    c.forEach((p, k) => f.shapes.push([(1.35 * (k + 1)) / n, p, 'rose'], [1.95 - k * 0.09, scaled(p, ...all[k], 1.45), 'gold']));
  },
  frost(f, n, s) {
    const p = ringAt(48, 50, 17, 26, 0),
      ice = (q) => far(q, 48, 50) < 54;
    f.ring(p, 0.85);
    f.at = (t) => (t < 0.8 ? onWay(p, t / 0.8) : [lerp(65, 146, clamp((t - 1.2) / 0.9, 0, 1)), 50 + 16 * sin(clamp((t - 1.2) / 0.9, 0, 1) * 6)]);
    f.tint = (q, t) => (t > 1 && ice(q) ? TINT.indigo : null);
    // one: he runs through them. Two: rockets shatter them as well. Three: whoever breaks takes the next ones along
    if (s > 1) for (const [k, b] of [[24, 26], [30, 78], [70, 18]].entries()) f.shot(1.15 + k * 0.12, 0.3, 65, 48, ...b, 14, 'gold', s > 2 ? 24 : 15);
    f.die = (q) => (ice(q) ? touched(q, s > 2 ? 21 : 11, 1.2, 2.1, f.at) : 9);
    f.paint = (g, t) => t > 0.95 && stroke(g, ringAt(48, 50, min(54, (t - 0.95) * 200)), 2.4, TINT.indigo, 0.7);
  },

  // jade flies to the hero and heals; at step two a ring calls all of it; at step three it flies off again as blades
  magnet(f, n, s) {
    // he runs over jade (two: his ring calls it), strikes, and it flies off as blades
    const jade = Array.from({ length: s > 1 ? 16 : 9 }, (_, k) => (s > 1 ? [44 + cos(k * 2.4) * (26 + ((k * 7) % 30)), 52 + sin(k * 2.4) * (18 + ((k * 7) % 20))] : [22 + k * 5, 52 + 7 * sin(k * 2)])),
      blow = 1.05,
      ways = Array.from({ length: n }, (_, k) => {
        const a = (k - (n - 1) / 2) * 0.36;
        return (t) => {
          const q = sin(clamp((t - blow - k * 0.03) / 1, 0, 1) * PI) * 78;
          return [66 + cos(a) * q, 52 + sin(a) * q * 0.9];
        };
      });
    f.at = (t) => (s > 1 ? [66, 52] : [lerp(12, 66, clamp(t / 0.9, 0, 1)), 52]);
    f.die = (p) => (far(p, 66, 52) < 26 && p[0] > 66 ? blow + 0.05 : p[0] < 70 ? 9 : touched(p, 8, blow, 2.2, ...ways));
    f.paint = (g, t, h) => {
      for (const [k, [x, y]] of jade.entries()) {
        const q = s > 1 ? clamp((t - 0.2 - k * 0.02) * 2.2, 0, 1) ** 2 : x < h[0] + 4 ? 1 : 0;
        if (q < 1) gem(g, lerp(x, h[0], q), lerp(y, h[1], q));
      }
      myBlow(g, t - blow, h);
      if (t > blow && t < blow + 1) for (const w of ways) stroke(g, ringAt(...w(t), 6, 8, t * 20).slice(0, 5), 4, TINT.malachite);
      if (s > 2 && t > blow + 0.2) littleHeart(g, h[0], h[1] - 24, 0.36 * (1 + 0.16 * sin(t * 11)));
    };
  },
  brush(f, n, s) {
    // three blows, to the left, to the right, down; two: a wave runs ahead; three: with the embers all round him
    const all = s > 2,
      at = all ? [0.25, 0.55, 0.9, 1.4] : [0.35, 0.75, 1.2],
      r = [30, 33, 42, 46],
      half = [1.05, 1.05, 1.25, PI],
      go = (t) => [75 + 14 * clamp((t - 0.3) / 1, 0, 1) - (all ? 12 : 24), 52];
    f.at = go;
    const wave = (t) => (s === 2 && t > 1.25 ? 66 + (t - 1.25) * 130 : -99);
    f.die = (p) => {
      for (let k = 0; k < at.length; k++) {
        const h = go(at[k]),
          d = far(p, ...h),
          a = atan2(p[1] - h[1], p[0] - h[0]);
        if (d < r[k] * (k > 1 ? 1 : 0.8) && abs(a) < half[k]) return at[k] + 0.06;
      }
      return s === 2 && abs(p[1] - 52) < 26 && p[0] > 66 ? 1.25 + (p[0] - 66) / 130 : 9;
    };
    f.paint = (g, t, h) => {
      for (let k = 0; k < at.length; k++) {
        const q = (t - at[k] + 0.08) / 0.14;
        if (q < 0 || t > at[k] + 0.3) continue;
        const c = go(at[k]),
          way = k % 2 ? -1 : 1,
          n = 14,
          arc = Array.from({ length: n + 1 }, (_, i) => {
            const a = way * (-half[k] + 2 * half[k] * min(1, q) * (i / n));
            return [c[0] + cos(a) * r[k] * 0.86, c[1] + sin(a) * r[k] * 0.8];
          });
        stroke(g, arc, k > 1 ? 11 : 8, INK, clamp((at[k] + 0.3 - t) * 5, 0, 1));
        stroke(g, arc.map(([x, y]) => [x + 1.5, y - 1.5]), 3, TINT.gold, clamp((at[k] + 0.3 - t) * 5, 0, 1));
      }
      const x = wave(t);
      if (x > 0) stroke(g, [[x - 5, 26], [x + 3, 40], [x + 5, 52], [x + 3, 64], [x - 5, 78]], 6, TINT.gold);
    };
  },
  ember(f, n, s) {
    const lit = (t) => (s > 2 ? (t < 0.95 ? 3 : t < 1.35 ? 0 : min(3, 1 + (((t - 1.35) / 0.16) | 0))) : s > 1 ? (t < 0.7 ? 0 : t < 1.5 ? 1 : 2) : t < 0.95 ? 3 : t < 1.35 ? 0 : 1);
    if (s === 2) {
      const p = [[16, 72], [76, 34], [136, 70]];
      f.at = (t) => (t < 0.35 ? p[0] : t < 1.15 ? onWay([p[0], p[1]], (t - 0.35) / 0.25) : onWay([p[1], p[2]], (t - 1.15) / 0.25));
      f.move = (q, t) => {
        const h = f.hero(t),
          d = far(q, ...h);
        return d < 12 ? [0, (q[1] < h[1] ? -1 : 1) * (12 - d)] : [0, 0];
      };
    } else f.ring(ringAt(75, 50, s > 2 ? 30 : 20, 30, 2), 0.95);
    f.paint = (g, t, h) => {
      for (let k = 0; k < lit(t); k++) {
        const x = h[0] + cos(t * 4 + k * 2.1) * 10,
          y = h[1] - 6 + sin(t * 4 + k * 2.1) * 6;
        disc(g, x, y, 4.4, TINT.vermilion);
        disc(g, x, y, 2.2, TINT.gold);
      }
    };
  },
  feet(f, n, s) {
    if (s < 3) {
      if (s === 1) {
        // he runs, leaps, and comes down right among them
        const fly = (t) => clamp((t - 0.65) / 0.35, 0, 1);
        f.at = (t) => [t < 0.65 ? lerp(4, 40, t / 0.65) : lerp(40, 98, fly(t)), 54 - 30 * fly(t) * (1 - fly(t)) * 4 * 0.6];
        f.die = (p) => (far(p, 98, 54) < 29 ? 1.02 + far(p, 98, 54) * 0.004 : p[0] < 60 && abs(p[1] - 54) < 11 ? 0 : 9);
        f.paint = (g, t, h) => {
          if (t > 0.65 && t < 1) stroke(g, Array.from({ length: 8 }, (_, k) => f.at(max(0.65, t - k * 0.035))), 5, TINT.malachite, 0.8);
          if (t > 0.97) stroke(g, ringAt(98, 54, 10 + 26 * clamp((t - 0.97) * 5, 0, 1)), 6, TINT.gold, clamp(1.6 - t, 0, 1));
          myBlow(g, t - 1, h);
        };
        return;
      }
      // he runs right through the middle of them
      f.way = [[6, 52], [146, 50]];
      f.t0 = 0.2;
      f.t1 = 1.6;
      f.move = (q, t) => {
        const h = f.hero(t);
        const d = far(q, ...h);
        return d < 13 ? [0, (q[1] < h[1] ? -1 : 1) * (13 - d)] : [0, 0];
      };
      f.paint = (g, t) => stroke(g, Array.from({ length: 9 }, (_, k) => f.hero(max(0.2, t - k * 0.035))), 4.5, TINT.malachite, 0.7);
      return;
    }
    const p = ringAt(36, 54, 19, 26, 0),
      way = (t) => clamp((t - 1) / 1.1, 0, 1);
    f.ring(p, 0.95);
    f.at = (t) => (t < 0.9 ? onWay(p, t / 0.9) : [lerp(55, 146, way(t)), 54 - 20 * sin(way(t) * 6)]);
    f.die = (q) => touched(q, 10, 1, 2.1, f.at);
    f.paint = (g, t) => t > 1 && stroke(g, [0.2, 0.15, 0.1, 0.05, 0].map((k) => f.at(max(1, t - k))), 7, TINT.malachite, 0.6);
  },
  dash(f, n, s) {
    const p = s > 2 ? [[14, 76], [58, 26], [100, 72], [138, 30]] : [[14, 66], [74, 34], [138, 62]],
      from = (k) => 0.35 + k * 0.5, // when dash k begins
      at = (t) => {
        for (let k = p.length - 1; k--; ) if (t >= from(k)) return onWay([p[k], p[k + 1]], (t - from(k)) / 0.2);
        return p[0];
      };
    f.at = at;
    f.die = (q) => touched(q, 9, from(0), 2, at);
    if (s > 2) for (let k = 1; k < p.length; k++) f.bang(from(k - 1) + 0.22, ...p[k], 20, 'indigo');
    f.paint = (g, t) => {
      for (let k = 0; k + 1 < p.length; k++) {
        if (t < from(k)) continue;
        const two = [p[k], p[k + 1]],
          e = clamp((t - from(k)) / 0.2, 0, 1);
        stroke(g, [p[k], onWay(two, e)], 9, TINT.indigo, 1.1 - (t - from(k)));
        if (s > 1) for (let q = 0.08; q < e; q += 0.14) flame(g, ...onWay(two, q), t + q * 9, 1.5);
      }
    };
  },
  heart(f, n, s) {
    if (s === 2) {
      // what a ring breaks comes back as life
      const from = Array.from({ length: 9 }, (_, k) => [62 + cos(k * 2.4) * (6 + k), 52 + sin(k * 2.4) * (6 + k)]);
      f.ring(ringAt(62, 52, 20, 26, 0), 0.95);
      f.paint = (g, t, h) => {
        for (const [k, a] of from.entries()) {
          const q = clamp((t - 1.05 - k * 0.05) * 2, 0, 1);
          if (q > 0 && q < 1) disc(g, lerp(a[0], h[0], q), lerp(a[1], h[1], q) - 26 * sin(q * PI), 3.2, TINT.malachite);
        }
        if (t > 1.3) littleHeart(g, h[0], h[1] - 25, 0.58 * (1 + 0.16 * sin(t * 9)));
      };
      return;
    }
    // they are all over him, he falls; a green ring, and he stands again
    f.move = (p, t) => {
      const q = clamp(t / 0.8, 0, 1) * 0.55 * clamp((1.25 - t) * 20, 0, 1);
      return far(p, 75, 52) > 62 ? [0, 0] : [(75 - p[0]) * q, (52 - p[1]) * q];
    };
    f.lies = (t) => t > 0.75 && t < 1.25;
    f.shapes.push([1.25, ringAt(75, 52, s > 2 ? 40 : 24), 'malachite']);
    if (s > 2) f.shapes.push([1.45, ringAt(75, 52, 56), 'malachite']);
    f.paint = (g, t) => {
      if (t > 1.3) for (let k = 0; k < n; k++) littleHeart(g, 75 + (k - (n - 1) / 2) * 24, 26, 0.6 * (1 + 0.16 * sin(t * 9 + k)));
    };
  },
  // what is used up at once
  soup(f) {
    f.paint = (g, t, h) => {
      for (let k = 0; k < 3; k++) if (t > 0.3 + k * 0.3) littleHeart(g, h[0] + (k - 1) * 22, h[1] - 25 - 3 * sin(t * 5 + k), 0.6);
    };
  },
  salvo(f) {
    f.bang(0.5, 75, 52, 28, 'vermilion');
    f.bang(0.95, 75, 52, 50, 'gold');
  },
};
function littleHeart(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.translate(-25, -26);
  g.fillStyle = TINT.malachite;
  g.fill(HEART());
  g.restore();
}
let heartPath = null;
const HEART = () => (heartPath ||= new Path2D('M25 44C4 28 8 10 18 10c4 0 6 3 7 6 1-3 3-6 7-6 10 0 14 18-7 34z'));

// ── the brushes
function stroke(g, p, w, c, a = 1) {
  if (p.length < 2 || a <= 0) return;
  g.globalAlpha = min(1, a);
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(p[0][0], p[0][1]);
  for (let k = 1; k < p.length; k++) g.lineTo(p[k][0], p[k][1]);
  g.stroke();
  g.globalAlpha = 1;
}
function poly(g, p, c, a = 1) {
  g.globalAlpha = clamp(a, 0, 1);
  g.fillStyle = c;
  g.beginPath();
  p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
  g.closePath();
  g.fill();
  g.globalAlpha = 1;
}
function disc(g, x, y, r, c, a = 1) {
  if (r <= 0 || a <= 0) return;
  g.globalAlpha = min(1, a);
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.globalAlpha = 1;
}
const gem = (g, x, y) => poly(g, [[x, y - 4], [x + 2.8, y], [x, y + 4], [x - 2.8, y]], TINT.malachite);
const flame = (g, x, y, t, k = 1) => {
  const s = (1 + 0.3 * sin(t * 13)) * k;
  poly(g, [[x - 3 * k, y + 2], [x - 2 * k, y - 3 * s], [x + 0.5 * sin(t * 9), y - 9 * s], [x + 2 * k, y - 3 * s], [x + 3 * k, y + 2]], TINT.vermilion, 0.9);
};
function cartwheel(g, x, y, a) {
  for (let k = 0; k < 6; k++) {
    const b = a + k * 1.047;
    stroke(g, [[x + cos(b) * 5, y + sin(b) * 5], [x + cos(b + 0.5) * 11, y + sin(b + 0.5) * 11]], 2.4, TINT.vermilion);
  }
  stroke(g, ringAt(x, y, 5.5, 12), 3.2, TINT.gold);
}
function paperLamp(g, x, y) {
  disc(g, x, y, 5.4, TINT.vermilion);
  stroke(g, [[x - 3, y - 5.4], [x + 3, y - 5.4]], 1.8, INK);
  stroke(g, [[x - 3, y + 5.4], [x + 3, y + 5.4]], 1.8, INK);
}
function beast(g, x, y) {
  disc(g, x, y, 7, TINT.gold);
  disc(g, x + 8, y - 3, 5, TINT.gold);
  for (const k of [-3, 0.5, 4]) stroke(g, [[x + k, y - 6], [x + k - 1, y + 5]], 1.5, INK);
  stroke(g, [[x - 6, y], [x - 13, y - 6]], 2.2, INK);
  poly(g, [[x + 5, y - 6], [x + 6, y - 11], [x + 9, y - 7]], INK);
}

// ── showing a film
const reels = {};
function filmOf(key, n, step) {
  const id = key + n + '/' + step;
  if (reels[id]) return reels[id];
  const f = new Film();
  HOW[key](f, n, step);
  f.end = f.none
    ? []
    : extras.map((p) => {
        let e = f.die ? f.die(p) : 9;
        const at = (t) => (f.move ? [p[0] + f.move(p, t)[0], p[1] + f.move(p, t)[1]] : p);
        for (const [t, x, y, r] of f.bangs) if (t < e && hypot(at(t)[0] - x, at(t)[1] - y) < r) e = t;
        for (const [t, s] of f.shapes) if (t < e && inPoly(s, ...at(t))) e = t + 0.02;
        return e;
      });
  return (reels[id] = f);
}
// Weapons answer the hands: in the film of a weapon he strikes first, at this second, and then it fires
const CUE = { rockets: 0.17, gong: 0.4, thunder: 0.6, wheel: 0.3, kite: 0.3, tiger: 0.27 };
function myBlow(g, t, [x, y]) {
  const q = clamp((t + 0.14) / 0.14, 0, 1),
    a = clamp(1 - t * 3, 0, 1);
  if (!q || !a) return;
  const arc = Array.from({ length: 13 }, (_, k) => {
    const w = -1.9 + 2.5 * q * (k / 12);
    return [x + cos(w) * 27, y + sin(w) * 23];
  });
  stroke(g, arc, 8, INK, a);
  stroke(g, arc.map(([X, Y]) => [X + 1.5, Y - 1.5]), 2.6, TINT.gold, a);
}
function drawCard(g, key, t, w, h, step0) {
  if (!HOW[key]) return;
  t = (t % FILM_T) + 0;
  const step = UP[key] ? min(MOST, step0 || stepOf(key) + 1) : 1,
    n = UP[key] ? nOf(key, step) : 1,
    f = filmOf(key, n, step),
    s = min(w / 150, h / 100),
    here = f.hero(t);
  g.clearRect(0, 0, w, h);
  g.save();
  g.translate((w - 150 * s) / 2, (h - 100 * s) / 2);
  g.scale(s, s);
  // colour that has soaked in
  for (const [at, p, pig] of f.shapes) if (t > at) poly(g, p, TINT[pig], 0.34 * clamp((FILM_T - t) * 3, 0, 1));
  for (const [at, x, y, r, pig] of f.bangs) if (t > at) disc(g, x, y, r * 0.9, TINT[pig], 0.28 * clamp((FILM_T - t) * 3, 0, 1));
  // the line
  if (f.trail) {
    const gone = f.shapes.length ? f.shapes[f.shapes.length - 1][0] : 9,
      q = clamp((t - f.t0) / (f.t1 - f.t0), 0, 1),
      p = [];
    for (let k = 0; k <= 50; k++) if (k / 50 <= q) p.push(onWay(f.way, k / 50));
    p.push(onWay(f.way, q));
    // my line is gold, as on the field (docs/READING.md)
    if (t < gone) (stroke(g, p, f.thick ? 7 : 4.6, '#7a4a10'), stroke(g, p, f.thick ? 5 : 2.8, TINT.gold));
  }
  // the soldiers
  extras.forEach((p, i) => {
    const e = f.end[i];
    if (e === undefined || hypot(p[0] - f.way[0][0], p[1] - f.way[0][1]) < 9) return;
    const m = f.move ? f.move(p, min(t, e)) : [0, 0],
      x = p[0] + m[0],
      y = p[1] + m[1],
      a = min(1, t * 6, (FILM_T - t) * 6);
    if (t < e) {
      const col = f.tint?.(p, t) || INK;
      if (f.down?.(p, t)) {
        // lies there
        stroke(g, [[x - 2.4, y + 2.6], [x + 2.4, y + 2.6]], 3.4, col, a * 0.5);
        disc(g, x + 6, y + 2.6, 1.9, col, a * 0.5);
        return;
      }
      stroke(g, [[x, y - 1], [x, y + 3.4]], 3.6, col, a * 0.86);
      disc(g, x, y - 4, 2, col, a * 0.86);
    } else if (t < e + 0.4) for (let k = 0; k < 4; k++) disc(g, x + cos(k * 1.6 + i) * (t - e) * 26, y + sin(k * 1.6 + i) * (t - e) * 20 - 8 * (t - e), 1.7 * (1 - (t - e) / 0.4), INK, a);
  });
  // what flies, and what bangs
  for (const [at, dur, x, y, X, Y, up, pig] of f.shots) {
    const q = (t - at) / dur;
    if (q <= 0 || q >= 1) continue;
    const pos = (q) => [lerp(x, X, q), lerp(y, Y, q) - 4 * q * (1 - q) * up];
    stroke(g, [pos(max(0, q - 0.22)), pos(max(0, q - 0.1)), pos(q)], 3, TINT[pig]);
  }
  for (const [at, x, y, r, pig] of f.bangs) {
    const q = (t - at) / 0.3;
    if (q <= 0 || q >= 1) continue;
    for (let k = 0; k < 9; k++) {
      const b = k * 0.698 + x;
      stroke(g, [[x + cos(b) * r * q * 0.7, y + sin(b) * r * q * 0.7], [x + cos(b) * r * (0.35 + q * 0.85), y + sin(b) * r * (0.35 + q * 0.85)]], 2.8 * (1 - q), TINT[pig]);
    }
  }
  for (const [at, p, pig] of f.shapes) {
    const q = (t - at) / 0.35;
    if (q <= 0 || q >= 1) continue;
    const X = p.reduce((a, b) => a + b[0], 0) / p.length,
      Y = p.reduce((a, b) => a + b[1], 0) / p.length;
    poly(g, p, TINT[pig], 0.75 * (1 - q));
    stroke(g, scaled(p, X, Y, 1 + 0.25 * q), 4 * (1 - q), TINT[pig]);
  }
  f.paint?.(g, t, here);
  if (CUE[key] && !(key === 'gong' && step > 2)) myBlow(g, t - CUE[key], here);
  // the hero: the only red one, with his hat
  const [x, y] = here;
  if (f.lies?.(t)) {
    stroke(g, [[x - 5, y + 4], [x + 4, y + 4]], 6, TINT.vermilion);
    disc(g, x + 9, y + 4, 3.4, TINT.vermilion);
    g.restore();
    return;
  }
  disc(g, x, y + 1, 4.2, TINT.vermilion);
  poly(g, [[x - 6.4, y - 1.5], [x, y - 9], [x + 6.4, y - 1.5]], TINT.vermilion);
  stroke(g, [[x - 6.4, y - 1.5], [x + 6.4, y - 1.5]], 1.4, INK);
  g.restore();
}
