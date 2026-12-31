// ───────── the picture of the Pit: a great excavated tomb at the edge of a mountain land in mist, black ink on cream paper
// What blocks the way stands where places.pit says (places/place.js): each box is a broken wall of rammed earth, each pillar has its own thing.
const P_EARTH = 0,
  P_WOOD = 1,
  P_STONE = 2,
  P_BRONZE = 3,
  P_NEEDLE = 4,
  P_BARK = 5,
  P_CLAY = 6,
  P_GRASS = 7,
  P_ROCK = 8,
  P_ROPE = 9,
  P_LAMP = 12; // 10 and 11 are the statue
// smooth noise from -1 to 1, the same in every night
const bumps = (x, z = 0) => {
  const h = (i, j) => {
      const s = sin(i * 127.1 + j * 311.7) * 43758.5453;
      return (s - floor(s)) * 2 - 1;
    },
    i = floor(x),
    j = floor(z),
    u = x - i,
    v = z - j,
    e = u * u * (3 - 2 * u),
    f = v * v * (3 - 2 * v);
  return lerp(lerp(h(i, j), h(i + 1, j), e), lerp(h(i, j + 1), h(i + 1, j + 1), e), f);
};
// a height over a rectangle, h(x, z) in the room it is built in; u, v = place, so that the brush knows where it is
Scenery.prototype.field = function (x0, z0, x1, z1, step, h) {
  const nx = Math.ceil((x1 - x0) / step),
    nz = Math.ceil((z1 - z0) / step),
    rows = [];
  for (let j = 0; j <= nz; j++) {
    const o = [];
    for (let i = 0; i <= nx; i++) {
      const x = lerp(x0, x1, i / nx),
        z = lerp(z0, z1, j / nz),
        e = 0.12,
        gx = (h(x + e, z) - h(x - e, z)) / (2 * e),
        gz = (h(x, z + e) - h(x, z - e)) / (2 * e),
        l = hypot(gx, 1, gz);
      o.push(this.vert(x, h(x, z), z, -gx / l, 1 / l, -gz / l, x + z, h(x, z)));
    }
    rows.push(o);
  }
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) this.o.i.push(rows[j + 1][i], rows[j + 1][i + 1], rows[j][i + 1], rows[j + 1][i], rows[j][i + 1], rows[j][i]);
  return this;
};
const dry = (s, mat, seed = s.rnd()) => ((s.mat = mat), (s.seed = min(0.98, seed)), s);

// ───── things
function grassTuft(s, x, y, z, k = 1) {
  dry(s, P_GRASS);
  for (let n = 4 + ((s.rnd() * 4) | 0); n--;) {
    const a = s.rnd() * TAU,
      l = (0.35 + s.rnd() * 0.5) * k,
      w = 0.035 * k,
      ex = x + cos(a) * l * 0.55,
      ez = z + sin(a) * l * 0.55;
    s.tri([x - sin(a) * w, y - 0.05, z + cos(a) * w], [x + sin(a) * w, y - 0.05, z - cos(a) * w], [ex, y + l, ez]);
  }
}
// a wall of rammed earth: lies in layers, has broken off here and there, stones at its foot, grass and roots on it
function earthWall(s, b, n) {
  const [X, Z, w, d, h] = b,
    long = max(w, d),
    wide = min(w, d),
    along = d > w,
    // how high and how wide it still is, t metres from its middle
    left = (t) =>
      clamp(0.72 + 0.62 * bumps(t * 0.27 + n * 7, n) + 0.16 * bumps(t * 0.9, n * 3), 0.2, 1.12) *
      (0.3 + 0.7 * clamp((long + 0.4 - abs(t)) / 2.4, 0, 1)),
    half = (t) => wide * clamp(0.86 + 0.3 * bumps(t * 0.4 + n * 9, 2), 0.6, 1.08) + 0.35 * (1 - left(t)),
    mid = (t) => 0.22 * bumps(t * 0.22 + n * 4, 7),
    at = (x, z) => {
      const t = along ? z : x,
        q = (along ? x : z) - mid(t),
        g = max(abs(q) - half(t), abs(t) - long) + 0.2 * bumps(x * 1.3 + n * 5, z * 1.3) + 0.09 * bumps(x * 3.7, z * 3.7 + n),
        e = clamp((0.45 - g) / 0.75, 0, 1),
        f = e * 3,
        k = f - floor(f);
      if (e <= 0) return -0.15;
      return h * left(t) * ((floor(f) + pow4(k)) / 3) * (1 - 0.14 * (q / wide) ** 2) + 0.1 * bumps(x * 1.9, z * 1.9 + n) * e;
    };
  s.begin();
  s.at(X, 0, Z, 0, () => dry(s, P_EARTH, 0.1 + 0.07 * n).field(-w - 0.9, -d - 0.9, w + 0.9, d + 0.9, 0.28, at));
  // timbers of the old roof lie across it
  for (let t = -long + 1.2, on = n % 2; t < long - 1; t += 0.62) {
    if (s.rnd() < 0.12) on = !on;
    if (!on || left(t) < 0.45 || s.rnd() < 0.2) continue;
    const r = 0.12 + s.rnd() * 0.05,
      o = wide + 0.25 + s.rnd() * 0.4,
      y = h * left(t) + r * 0.5,
      j = (s.rnd() - 0.5) * 0.35,
      m = mid(t);
    const [p, q] = [[m - o, y - 0.05, t - j], [m + o * (s.rnd() < 0.2 ? 0.1 : 1), y - s.rnd() * 0.15, t + j]]; // prettier-ignore
    if (along) beamBetween(s, [X + p[0], p[1], Z + p[2]], [X + q[0], q[1], Z + q[2]], r);
    else beamBetween(s, [X + p[2], p[1], Z + p[0]], [X + q[2], q[1], Z + q[0]], r);
  }
  for (let k = 0; k < long * 3.4; k++) {
    const t = (s.rnd() * 2 - 1) * long,
      q = (s.rnd() * 2 - 1) * wide * 0.85,
      [x, z] = along ? [q, t] : [t, q];
    if (bumps(t * 0.35 + n, 4) > -0.05) grassTuft(s, X + x, at(x, z), Z + z, 0.6 + s.rnd() * 0.55);
  }
  // clods that have fallen off, most of them where the wall is low
  for (let k = 0; k < long * 2.2; k++) {
    const t = (s.rnd() * 2 - 1) * (long + 0.3);
    if (s.rnd() < left(t) * 0.8) continue;
    const g = (s.rnd() < 0.5 ? -1 : 1) * (wide * (0.4 + s.rnd() * 0.6) + 0.45);
    clod(s, X + (along ? g : t), Z + (along ? t : g), 0.14 + s.rnd() * 0.34, P_EARTH);
  }
  return at;
}
const pow4 = (q) => 1 - Math.pow(1 - q, 4);
function clod(s, x, z, r, mat = P_ROCK, y = 0) {
  const a = s.rnd() * 9;
  s.at(x, y, z, a, () => dry(s, mat).lathe([[r, -0.1], [r * 0.95, r * 0.45], [r * 0.5, r * 0.8], [0, r * 0.85]], 6, (t) => 1 + 0.25 * sin(t * 2 + a) + 0.12 * sin(t * 5 + a), 1.15, 0.85)); // prettier-ignore
}
function beamBetween(s, a, b, r = 0.11) {
  dry(s, P_WOOD).beam(a, b, r, r * 0.92, 6);
}
function ladder(s, a, b, w = 0.34) {
  const yaw = atan2(b[0] - a[0], b[2] - a[2]),
    ox = cos(yaw) * w,
    oz = -sin(yaw) * w,
    l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  for (const g of [-1, 1]) beamBetween(s, [a[0] + ox * g, a[1], a[2] + oz * g], [b[0] + ox * g, b[1], b[2] + oz * g], 0.055);
  for (let k = 0.35; k < l - 0.1; k += 0.42) {
    const p = [0, 1, 2].map((i) => lerp(a[i], b[i], k / l));
    beamBetween(s, [p[0] - ox * 1.15, p[1], p[2] - oz * 1.15], [p[0] + ox * 1.15, p[1], p[2] + oz * 1.15], 0.04);
  }
}
// poles, crossbeams, boards on top, a ladder
function scaffold(s, x, z, yaw, w, d, h, boards = 1) {
  s.begin();
  s.at(x, 0, z, yaw, () => {
    const j = () => (s.rnd() - 0.5) * 0.16;
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        beamBetween(s, [a * w + j(), -0.1, b * d + j()], [a * w * 0.92 + j(), h + 0.5 + s.rnd() * 0.7, b * d * 0.92 + j()], 0.1);
    for (const y of [h * 0.48, h])
      for (const a of [-1, 1]) {
        beamBetween(s, [-w - 0.35, y + j(), a * d * 0.95], [w + 0.35, y + j(), a * d * 0.95], 0.075);
        beamBetween(s, [a * w * 0.95, y - 0.1 + j(), -d - 0.35], [a * w * 0.95, y - 0.1 + j(), d + 0.35], 0.075);
      }
    beamBetween(s, [-w, 0.2, d], [w, h * 0.95, d], 0.06);
    if (boards)
      for (let k = 0; k < (2 * w) / 0.4; k++) {
        const q = -w + 0.2 + k * 0.4;
        if (s.rnd() < 0.14) continue; // one is missing
        s.at(q, h + 0.1, (s.rnd() - 0.5) * 0.3, (s.rnd() - 0.5) * 0.05, () => dry(s, P_WOOD).box(0, 0, 0, 0.17, 0.035, d + 0.3));
      }
    ladder(s, [w * 0.3, 0, d + 0.95], [w * 0.3, h + 0.5, d + 0.05]);
  });
}
function claytub(s, x, z, k = 1, tilt = 0) {
  s.at(x, tilt ? 0.3 * k : 0, z, s.rnd() * TAU, () => dry(s, P_CLAY).lathe([[0.26, -0.05], [0.44, 0.3], [0.5, 0.62], [0.36, 0.95], [0.24, 1.04], [0.31, 1.14], [0.22, 1.13], [0.18, 0.9], [0, 0.85]].map(([r, y]) => [r * k, y * k]), 12), tilt); // prettier-ignore
}
function wheel(s, x, y, z, yaw, tilt, r = 0.95) {
  s.at(x, y, z, yaw, () => {
    const n = 18;
    dry(s, P_WOOD, 0.5);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU,
        b = ((k + 1) / n) * TAU;
      s.beam([cos(a) * r, 0, sin(a) * r], [cos(b) * r, 0, sin(b) * r], 0.07, 0.07, 4);
    }
    for (let k = 0; k < 8; k++) dry(s, P_WOOD).beam([0, 0, 0], [cos((k / 8) * TAU) * r, 0, sin((k / 8) * TAU) * r], 0.035, 0.035, 4);
    dry(s, P_BRONZE, 0.7).lathe([[0.14, -0.14], [0.17, 0], [0.13, 0.16], [0, 0.18]], 8); // prettier-ignore
  }, tilt); // prettier-ignore
}
// a horse of bronze that stands up to its knees in the earth; yaw = where it looks
function horse(s, x, z, yaw, deep = 0.5, k = 1.15, tilt = 0) {
  s.begin();
  s.at(x, -deep, z, yaw, () => {
    const B = (sd) => dry(s, P_BRONZE, sd);
    // body, from tail to breast
    s.at(0, 1.25, 0, 0, () => s.at(0, 0, 0, 0, () => B(0.3).lathe([[0, -0.85], [0.26, -0.78], [0.36, -0.45], [0.33, 0], [0.37, 0.4], [0.27, 0.72], [0, 0.82]], 10, null, 1, 1.12), PI / 2)); // prettier-ignore
    for (const [a, b] of [[-0.2, 0.52], [0.2, 0.52], [-0.2, -0.5], [0.2, -0.5]]) B(0.42).beam([a, 1.1, b], [a * 1.05, 0, b * 1.04], 0.13, 0.075, 6); // prettier-ignore
    B(0.36).beam([0, 1.4, 0.6], [0, 2.1, 1.02], 0.26, 0.15, 8);
    B(0.5).beam([0, 2.12, 0.92], [0, 1.82, 1.5], 0.17, 0.09, 7);
    for (const g of [-1, 1]) B(0.6).beam([g * 0.08, 2.18, 0.92], [g * 0.11, 2.42, 0.9], 0.05, 0.01, 4);
    B(0.75).box(0, 1.98, 0.68, 0.045, 0.34, 0.1, 0.8); // the mane
    B(0.7).beam([0, 1.42, -0.78], [0, 0.75, -1.05], 0.09, 0.03, 5);
  }, tilt, 0, k); // prettier-ignore
}
function chariot(s, x, z, yaw, deep = 0.35, roll = 0.2) {
  s.begin();
  s.at(x, -deep, z, yaw, () => {
    dry(s, P_WOOD).box(0, 0.95, 0, 0.85, 0.06, 0.7);
    for (const [a, b, c, d] of [[-0.82, 0, 0.04, 0.68], [0.82, 0, 0.04, 0.68], [0, 0.66, 0.8, 0.04]]) dry(s, P_WOOD).box(a, 1.28, b, c, 0.32, d); // prettier-ignore
    beamBetween(s, [0, 0.85, 0.5], [0, 1.15, 3.1], 0.075);
    beamBetween(s, [-0.9, 1.18, 2.9], [0.9, 1.18, 2.9], 0.06);
    beamBetween(s, [-1.35, 0.85, 0], [1.35, 0.85, 0], 0.08);
    beamBetween(s, [-0.3, 0.9, -0.5], [-0.3, 3.1, -0.6], 0.05);
    // what is left of the umbrella
    s.at(-0.3, 3.1, -0.6, 0, () => dry(s, P_BRONZE, 0.2).lathe([[1.25, -0.28], [0.8, -0.08], [0, 0.12]], 14, (t) => 1 - 0.3 * max(0, sin(t * 1.5 + 1))), 0.15); // prettier-ignore
    wheel(s, 1.28, 0.85, 0, 0, 0);
  }, 0, roll); // prettier-ignore
  s.at(x, 0, z, yaw, () => {
    s.at(-1.28, 0.5, 0, 0, () => wheel(s, 0, 0, 0, 0, 0), 0, PI / 2 + roll);
    s.at(1.32, 0.42, 0.1, 0, () => wheel(s, 0, 0, 0, 0, 0), 0, PI / 2 - 0.15);
  });
}
// an old pine that leans: a bent trunk, flat fans of needles
function oldPine(s, x, y, z, yaw, k, lean = 0.5) {
  s.begin();
  s.at(x, y, z, yaw, () => {
    const pts = [[0, -0.4, 0]];
    let a = lean,
      px0 = 0,
      py0 = -0.4,
      pz0 = 0;
    const n = 7;
    for (let q = 1; q <= n; q++) {
      const l = 0.95 * k * (1 - q * 0.05);
      a += (s.rnd() - 0.45) * 0.55;
      px0 += sin(a) * l * 0.75;
      py0 += cos(a * 0.8) * l;
      pz0 += (s.rnd() - 0.5) * 0.7 * k;
      pts.push([px0, py0, pz0]);
      dry(s, P_BARK, 0.4).beam(pts[q - 1], pts[q], 0.3 * k * (1 - (q - 1) / (n + 1.5)), 0.3 * k * (1 - q / (n + 1.5)), 7);
    }
    // a fan of needles: u = angle, v = 0 in the middle to 1 at the rim; the brush leaves paper between the needles
    const fan = (p, r) =>
      s.at(p[0], p[1], p[2], s.rnd() * TAU, () => dry(s, P_NEEDLE).dome(r, (x, z) => 0.24 * r - 0.34 * (x * x + z * z) / r, 10, 2, null, (x, z) => hypot(x, z) / r), (s.rnd() - 0.5) * 0.4, (s.rnd() - 0.5) * 0.4); // prettier-ignore
    for (let q = 3; q <= n; q++)
      for (let b = 0; b < 2; b++) {
        const t = s.rnd() * TAU,
          l = (1.75 - q * 0.13) * k,
          e = [pts[q][0] + cos(t) * l, pts[q][1] + 0.2 * k, pts[q][2] + sin(t) * l];
        dry(s, P_BARK, 0.5).beam(pts[q], e, 0.09 * k, 0.04 * k, 4);
        fan(e, (1.05 + s.rnd() * 0.45) * k);
        if (b) fan([lerp(pts[q][0], e[0], 0.5) + 0.3 * k, e[1] + 0.35 * k, lerp(pts[q][2], e[2], 0.5)], (0.7 + s.rnd() * 0.3) * k);
      }
    fan([px0, py0 + 0.3 * k, pz0], 1.1 * k);
  });
}
function rope(s, a, b, sag = 0.8) {
  let p = a;
  dry(s, P_ROPE, 0.3);
  for (let k = 1; k <= 8; k++) {
    const t = k / 8,
      q = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)];
    s.beam(p, q, 0.035, 0.035, 4);
    p = q;
  }
}
// three legs, a round belly, two ears; the fire burns in it
function tripod(s, x, z) {
  s.begin();
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * TAU + 0.2;
    if (k % 4 !== 3)
      s.at(x + cos(a) * 1.05, 0.08, z + sin(a) * 1.05, -a, () => dry(s, P_STONE).box(0, 0.05, 0, 0.3, 0.16, 0.34, 0.9), 0, (s.rnd() - 0.5) * 0.12);
  }
  s.at(x, 0.15, z, s.rnd() * TAU, () => {
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU;
      dry(s, P_BRONZE, 0.3).beam([cos(a) * 0.72, 0, sin(a) * 0.72], [cos(a) * 0.55, 1.15, sin(a) * 0.55], 0.13, 0.17, 7);
    }
    dry(s, P_BRONZE, 0.55).lathe([[0, 0.85], [0.5, 0.92], [0.86, 1.3], [0.92, 1.8], [1.05, 1.95], [1.05, 2.05], [0.88, 2.05], [0.8, 1.7]], 16); // prettier-ignore
    dry(s, P_BRONZE, 0.8).lathe([[0.93, 1.42], [0.97, 1.5], [0.93, 1.58]], 16); // prettier-ignore
    for (const g of [-1, 1]) s.at(g * 0.95, 2, 0, 0, () => dry(s, P_BRONZE, 0.7).box(0, 0.3, 0.17, 0.05, 0.3, 0.05).box(0, 0.3, -0.17, 0.05, 0.3, 0.05).box(0, 0.6, 0, 0.05, 0.06, 0.22)); // prettier-ignore
  });
}
function brokenColumn(s, x, z, h, fallen = 0) {
  s.begin();
  const g = h > 3 ? -1 : 1; // which side of its top is higher
  s.at(x, 0, z, 0, () => {
    dry(s, P_STONE).box(0, 0.16, 0, 1.15, 0.24, 1.15, 0.95);
    dry(s, P_STONE).lathe([[0.95, 0.4], [0.82, 0.6], [0.78, h]], 12); // prettier-ignore
    s.at(0, h, 0, 0, () => dry(s, P_STONE).dome(0.78, (a, b) => 0.28 * bumps(a * 2 + h, b * 2) + a * 0.35 * g, 12, 3));
  });
  if (fallen)
    for (let k = 0; k < 2; k++)
      s.at(x + fallen * (2.3 + k * 2.2), 0.55, z + 1.4 + k * 0.5, 0.3 + k * 0.25, () => s.at(0, 0, 0, 0, () => dry(s, P_STONE).lathe([[0, -0.85], [0.72, -0.85], [0.74, 0.8], [0, 0.85]], 11), PI / 2, 0)); // prettier-ignore
}
function mountain(s, x, z, r, h, n) {
  s.begin();
  const w = (a) => 1 + 0.16 * sin(a * 3 + n) + 0.09 * sin(a * 7 + n * 3),
    f = (X, Z) => {
      const e = hypot(X, Z) / (r * w(atan2(X, Z)));
      return h * Math.pow(max(0, 1 - e), 0.85) * (1 + 0.16 * bumps(X * 0.5 + n, Z * 0.5)) - 10;
    };
  s.at(x, 0, z, 0, () => dry(s, P_ROCK, (n * 0.37) % 1).dome(r * 1.05, f, 34, 12, w));
}

// ───── the edge of the pit: slopes of earth that rise in steps, open here and there, and fall into the mist behind
const rimHeight = (x, z) => {
  const H = HALF,
    ax = abs(x),
    az = abs(z),
    out = max(ax, az) - H + max(0, hypot(max(0, ax - H + 9), max(0, az - H + 9)) - 9 - max(ax - H, az - H, -9)) * 0.9, // round corners
    t = az > ax ? x + (z > 0 ? 300 : 0) : z + (x > 0 ? 600 : 900),
    north = z < 0 && az >= ax,
    south = z > 0 && az >= ax;
  let h = (north ? 4.6 : south ? 2.6 : 3.8) * (0.82 + 0.4 * bumps(t * 0.07, 3)) + 0.35 * bumps(t * 0.35, 8);
  // where the land opens
  h *= 1 - 0.8 * clamp(1.6 - abs(t - (south ? 300 : -999)) / 6, 0, 1); // the ramp in the south
  h *= 1 - 0.72 * clamp(1.5 - abs(t - 594) / 7, 0, 1) - 0.72 * clamp(1.5 - abs(t - 912) / 7, 0, 1);
  const e = clamp((out + 1.3 + 0.7 * bumps(t * 0.24, 1)) / (3.4 + 1.1 * bumps(t * 0.11, 5)), 0, 1),
    f = e * 3,
    q = f - floor(f),
    up = e >= 1 ? 1 : (floor(f) + pow4(q)) / 3,
    fall = max(0, out - 5.2 - 2.4 * bumps(t * 0.09, 12)); // behind the edge the land falls into the mist
  return max(-12, h * up - (e <= 0 ? 0.2 : 0) - 0.55 * fall * fall + (e > 0 ? 0.14 * bumps(x * 0.8, z * 0.8) : 0));
};
function pitRim(s) {
  const n = 440,
    rows = [-2.6, -1.4, -0.9, -0.4, 0.1, 0.5, 0.9, 1.3, 1.8, 2.4, 3.2, 4.2, 5.4, 6.8, 8.4, 10.5, 13],
    // the way round the square, k from 0 to n
    way = (k) => {
      const q = ((k / n) * 4) % 4,
        e = (q % 1) * 2 - 1;
      return q < 1 ? [e, -1] : q < 2 ? [1, e] : q < 3 ? [-e, 1] : [-1, -e];
    };
  for (let a = 0; a < n; a += 20) {
    s.begin();
    dry(s, P_EARTH, 0.05);
    const ids = [];
    for (let k = a; k <= a + 20; k++) {
      const [ex, ez] = way(k),
        o = [];
      for (const r of rows) {
        const x = ex * (HALF + r),
          z = ez * (HALF + r),
          e = 0.15,
          gx = (rimHeight(x + e, z) - rimHeight(x - e, z)) / (2 * e),
          gz = (rimHeight(x, z + e) - rimHeight(x, z - e)) / (2 * e),
          l = hypot(gx, 1, gz),
          y = rimHeight(x, z);
        o.push(s.vert(x, y, z, -gx / l, 1 / l, -gz / l, x + z, y));
      }
      ids.push(o);
    }
    for (let k = 0; k < 20; k++)
      for (let r = 0; r + 1 < rows.length; r++) s.o.i.push(ids[k][r], ids[k + 1][r], ids[k + 1][r + 1], ids[k][r], ids[k + 1][r + 1], ids[k][r + 1]);
  }
  for (let k = 0; k < 620; k++) {
    const [ex, ez] = way(s.rnd() * n),
      r = HALF + 1.4 + s.rnd() * 4.5,
      x = ex * r,
      z = ez * r;
    if (k % 30 === 0) s.begin();
    if (bumps(x * 0.22, z * 0.22 + 5) > -0.1) grassTuft(s, x, rimHeight(x, z), z, 0.7 + s.rnd() * 0.7);
  }
}
// The hill he was buried in: they have dug him out from the front; his back and his right arm are still in the earth.
// kingEarth(x, z) = how high the earth is; steps are cut into it
const kingEarth = (x, z) => {
  const X = x - KING.x,
    Z = z - KING.z,
    wob = 0.5 * bumps(x * 0.35 + 4, z * 0.35),
    side = 8.3 - abs(X) + wob, // metres inside the outline
    front = Z - 6.9,
    e = clamp(min(side, -front + 0.3 * bumps(x * 0.5, 2)) / 1.5 + 0.25, 0, 1),
    f = e * 2,
    rim = (floor(f) + pow4(f - floor(f))) / 2;
  if (e <= 0) return -0.3;
  // how high the hill is where they have not dug: high behind him, low in front, higher at his right hand
  const hill = lerp(1.1, 9.2, smooth(-1.5, -8.5, Z)) * (0.92 + 0.2 * bumps(x * 0.2, 9)) + 2.6 * smooth(-3.6, -5.6, X) * smooth(4, 0.5, Z),
    dug = max(hypot(X / 4.9, (Z + 0.6) / 4.6), Z > 0 ? abs(X) / 4.7 : 0) + 0.07 * bumps(x * 0.8, z * 0.8 + 3),
    k = clamp((dug - 0.94) / 0.42, 0, 1) * 4,
    step = (floor(k) + pow4(k - floor(k))) / 4;
  return lerp(1.05, max(1.05, hill), step) * rim + 0.1 * bumps(x * 1.7, z * 1.7) * e;
};
function kingHill(s) {
  s.begin();
  dry(s, P_EARTH, 0.42).field(-9.6, -HALF - 3, 9.6, KING.z + 7.5, 0.3, kingEarth);
  // the old terrace of stone looks out in front
  s.begin();
  for (let k = 0; k < 9; k++)
    for (const [y, z] of [[0.02, 7.5], [0.36, 6.75], [0.72, 6]]) // prettier-ignore
      if (s.rnd() > 0.12) s.at(-6.1 + k * 1.52, y, KING.z + z, (s.rnd() - 0.5) * 0.06, () => dry(s, P_STONE).box(0, 0.18, 0, 0.74, 0.2, 0.5, 0.985), (s.rnd() - 0.5) * 0.05); // prettier-ignore
  for (let k = 0; k < 46; k++) {
    const x = rrs(s, 8.6),
      z = KING.z - 9.5 + s.rnd() * 16,
      y = kingEarth(x, z);
    if (hypot(x, z - KING.z) < 5 || y < 0.6) continue;
    if (s.rnd() < 0.7) grassTuft(s, x, y, z, 0.7 + s.rnd() * 0.6);
    else clod(s, x, z, 0.2 + s.rnd() * 0.3, P_EARTH, y - 0.1);
  }
  // what they left behind when they ran: jars, planks, a ladder
  s.begin();
  for (const [x, z, k] of [[-7.5, -51.6, 0.8], [7.6, -52, 0.9], [7.4, -50.7, 0.7]]) s.at(0, kingEarth(x, z), 0, 0, () => claytub(s, x, z, k)); // prettier-ignore
  beamBetween(s, [-7.4, kingEarth(-7.4, -51.5) + 0.1, -51.5], [-4.6, 1.1, -48.1], 0.14);
  beamBetween(s, [-7.1, kingEarth(-7.1, -51.1) + 0.1, -51.1], [-4.3, 1.1, -47.7], 0.14);
  ladder(s, [-6.6, 1, -49.9], [-6.2, kingEarth(-6.2, -53) + 0.5, -53]);
}
// Two bowls of fire at his feet, so that he is seen by night as well
const kingFires = [-6.3, 6.3].map((x) => [x, kingEarth(x, -47.9), -47.9]);
// What holds him: ropes to stakes, and a scaffold at his left side. When he moves, the ropes tear and the poles fall
function kingRig() {
  const s = new Scenery();
  for (const [a, b] of [
    [
      [-3.4, 9.4, -53.2],
      [-7.6, 3.4, -52],
    ],
    [
      [-3.2, 8.4, -52.4],
      [-6.4, 0.3, -44.6],
    ],
    [
      [3.2, 8.4, -52.4],
      [6.6, 0.3, -44.4],
    ],
    [
      [2.4, 9.8, -53.5],
      [7.8, 5.2, -58],
    ],
    [
      [-1.4, 10.4, -54],
      [-6.5, 8.6, -60],
    ],
  ]) {
    // prettier-ignore
    for (const p of [a, b]) p[2] += KING.z + 52.5;
    rope(s, a, b, 0.35);
    dry(s, P_WOOD).beam([b[0], b[1] - 0.5, b[2]], [b[0], b[1] + 0.35, b[2]], 0.1, 0.12, 5);
  }
  // twice round him
  for (const [y, w, d] of [
    [8.4, 4.95, 2.55],
    [10.6, 1.75, 1.7],
  ]) {
    // prettier-ignore
    const p = (k) => [sin((k / 20) * TAU) * w, y + 0.12 * sin((k / 20) * TAU * 3), KING.z - 0.5 - kingLean(y - 1) + cos((k / 20) * TAU) * d];
    dry(s, P_ROPE, 0.4);
    for (let k = 0; k < 20; k++) s.beam(p(k), p(k + 1), 0.07, 0.07, 4);
  }
  return s.done(1000);
}
function kingScaffold() {
  const s = new Scenery(),
    j = () => (s.rnd() - 0.5) * 0.2;
  // three floors; the boards hang a little
  for (const x of [-1.15, 1.15])
    for (const z of [-2.2, 0.2, 2.6])
      beamBetween(s, [x + j(), 0, z + j()], [x * 0.94 + j(), 9.4 + j() * 5 - (z > 2 ? 2.6 : 0), z * 0.95 + j()], 0.11);
  for (const y of [2.7, 5.4, 8.1]) {
    const front = y > 8 ? 0.5 : 2.9;
    for (const x of [-1.15, 1.15]) beamBetween(s, [x, y + j(), -2.6], [x, y + j(), front], 0.08);
    for (const z of [-2.2, 0.2, 2.6]) if (z < front) beamBetween(s, [-1.6, y - 0.1 + j(), z], [1.6, y - 0.1 + j(), z], 0.075);
    for (let q = -2.4; q < front; q += 0.42)
      if (s.rnd() > 0.13) s.at(0, y + 0.1, q, (s.rnd() - 0.5) * 0.06, () => dry(s, P_WOOD).box(0, 0, 0, 1.5 + j(), 0.035, 0.18));
  }
  beamBetween(s, [1.2, 0.2, -2.2], [1.2, 5.2, 2.6], 0.06);
  beamBetween(s, [1.2, 0.2, 2.6], [1.2, 5.2, -2.2], 0.06);
  ladder(s, [0.6, 0, 3.6], [0.6, 3.2, 2.7]);
  ladder(s, [-0.5, 2.7, 2.2], [-0.5, 5.9, 1.3]);
  ladder(s, [0.5, 5.4, 2.4], [0.5, 8.6, 0.4]);
  s.at(0.7, 5.5, -1.4, 0, () => claytub(s, 0, 0, 0.6));
  return s.done(1000);
}

// the lanterns of the potters: on a crooked pole at one end of every wall, so that the walls are seen by night as well
const pitLamps = pitWalls.map(([x, z, l, h, up], i) => {
  const ends = [i % 2 ? 1 : -1, i % 2 ? -1 : 1].map((g) => (up ? [x, z + g * (l + 0.3), 0, g] : [x + g * (l + 0.3), z, g, 0])),
    far = (e) => min(...places.pit.finds.map((f) => hypot(f[0] - e[0], f[1] - e[1])));
  return [...(far(ends[0]) > 2.6 || far(ends[0]) >= far(ends[1]) ? ends[0] : ends[1]), h + 1.1];
});
function potterLamp(s, [x, z, a, b, h]) {
  s.begin();
  const top = [x + a * 0.25 + b * 0.12, h, z + b * 0.25],
    out = [x + a * 1.15, h - 0.12, z + b * 1.15];
  dry(s, P_WOOD, 0.4)
    .beam([x, 0, z], top, 0.09, 0.07, 6)
    .beam([x - a * 0.2, h - 0.25, z - b * 0.2], out, 0.06, 0.05, 5);
  dry(s, P_ROPE, 0.4).beam(out, [out[0], h - 0.5, out[2]], 0.025, 0.025, 4);
  s.at(out[0], h - 1.25, out[2], 0, () => {
    dry(s, P_LAMP, 0.5).lathe([[0.12, 0.04], [0.33, 0.16], [0.4, 0.4], [0.33, 0.64], [0.12, 0.76]], 12); // prettier-ignore
    dry(s, P_WOOD, 0.7).lathe([[0, -0.03], [0.15, -0.02], [0.15, 0.06]], 8).lathe([[0.15, 0.74], [0.15, 0.84], [0, 0.86]], 8); // prettier-ignore
  });
}
on('lights', () => {
  if (place.id !== 'pit' || nightK < 0.06) return;
  for (const [x, z, a, b] of pitLamps)
    if (nearView(x, z, 50, 40)) {
      const v = nightK * (1 + 0.06 * sin(clk * 7 + x));
      light(x + a * 1.15, z + b * 1.15, 10, 3, 2.7 * v, 1.35 * v, 0.45 * v, 0.3);
    }
});

function pitScene() {
  const s = new Scenery(),
    H = HALF;
  pitRim(s);
  pitWalls.forEach(([x, z, l, h, up], i) => earthWall(s, up ? [x, z, WALL, l, h] : [x, z, l, WALL, h], i));
  for (const q of pitLamps) potterLamp(s, q);
  kingHill(s);
  fires = [];
  for (const [x, y, z] of kingFires) {
    s.at(x, y, z, 0, () => tripod(s, 0, 0));
    fires.push([x, y + 2.6, z, 1]);
  }
  // what a giant can knock over is a model of its own, made round its foot
  pitShow.stand?.forEach((q) => q.model.free());
  pitShow.stand = pitHome.map(([x, z], i) => {
    const o = new Scenery(),
      g = Math.sign(x),
      [, , , , kind, yaw] = place.pillars[i],
      flame = (y) => {
        const f = [x, y, z, 1];
        fires.push(f);
        return f;
      };
    let fire = null;
    for (let k = 0; k < i * 7; k++) o.rnd(); // everybody a little different
    if (i < 4) {
      tripod(o, 0, 0);
      fire = flame(2.6);
    } else if (i < 6) {
      brokenColumn(o, 0, 0, i === 4 ? 4.4 : 2.5, 0);
      if (i === 4) fire = flame(5);
      else for (let k = 0; k < 6; k++) clod(s, x + rrs(s, 1.4), z + 1 + s.rnd(), 0.25 + s.rnd() * 0.3);
    } else if (i < 8) {
      scaffold(o, 0, 0, 0.1 * g, 0.95, 0.95, 3.6);
      fire = flame(4.1);
    } else if (i < 12) oldPine(o, 0, 0, 0, g > 0 ? PI : 0, 1.05, -0.35);
    else if (kind === 'chariot') chariot(o, 0, 0, yaw, 0.3, x < 0 ? 0.22 : -0.26);
    else if (kind === 'horse') horse(o, 0, 0, yaw, 0.45 + o.rnd() * 0.4, 1.3, o.rnd() * 0.24 - 0.08);
    else if (kind === 'wheel') {
      wheel(o, 0, 0.3, 0, 0.4, 0.3, 1.05);
      claytub(o, 1, 0, 0.8, 1.35);
    } else if (kind === 'jars')
      for (const [a, b, k, q] of [[-0.4, -0.2, 1.1, 0], [0.55, 0.1, 0.85, 0], [0, 0.75, 0.75, 1.3]]) claytub(o, a, b, k, q); // prettier-ignore
    else if (kind === 'pine') oldPine(o, 0, 0, 0, yaw, 0.95, 0.45);
    if (i > 11) {
      s.begin();
      for (let k = 0; k < 5; k++) clod(s, x + rrs(s, 1.5), z + rrs(s, 1.5), 0.12 + s.rnd() * 0.2, P_EARTH);
      for (let k = 0; k < 4; k++) grassTuft(s, x + rrs(s, 1.4), 0, z + rrs(s, 1.4), 0.8);
    }
    return { model: o.done(1000), x, z, low: i > 11 && kind !== 'pine', fire, y: fire?.[1] };
  });
  scaffold(s, 18, -19.6, 0, 1.6, 2, 2.9);
  ladder(s, [20.1, 0, -31.2], [18.8, 1.9, -31.5]);
  oldPine(s, -18.5, 1.3, 29, 0.6, 0.75, 0.5);
  scaffold(s, -42.7, -18.4, PI, 1.6, 2.3, 3.2);
  scaffold(s, 43, -5.4, 0, 1.6, 2, 2.6, 0);
  ladder(s, [-44.8, 0, 30], [-43.2, 2.3, 30.2]);
  ladder(s, [44.5, 0, 32], [43, 2.4, 32]);
  s.begin();
  for (let k = 0; k < 6; k++)
    beamBetween(s, [3.6 + k * 0.1, 1.9 + (k % 2) * 0.25, 41.9 + k * 0.25], [9.2 + (k % 3) * 0.4, 1.7 + (k % 3) * 0.2, 42.2 + (k % 3) * 0.35], 0.15);
  // the ways up at the edge
  scaffold(s, -61.5, -8, PI / 2, 2.2, 1.6, 2.8);
  ladder(s, [60.5, 0, -30], [65, 4.4, -30]);
  ladder(s, [60.8, 0, 40], [65, 4, 40.4]);
  ladder(s, [-24, 0, -60.8], [-24.4, 4.8, -65.2]);
  scaffold(s, 24, -62, 0, 2.6, 1.4, 3.4);
  for (const [x, z, a, k, l] of [[-66, -58, 0.7, 1.35, 0.7], [-68, 24, 0, 1.2, 0.8], [67, 6, PI, 1.4, 0.8], [68, -52, PI, 1.25, 0.6], [66, 52, 2.6, 1.1, 0.7], [-36, -68, -1.2, 1.3, 0.6], [44, -69, -1.9, 1.4, 0.7], [12, -70, -1.5, 1.15, 0.4], [-67, 54, 0.5, 1.15, 0.6]]) oldPine(s, x, rimHeight(x, z), z, a, k, l); // prettier-ignore
  for (let k = 0; k < 60; k++) {
    const a = s.rnd() * TAU,
      r = H - 1 + s.rnd() * 3,
      x = clamp(cos(a) * 1.5, -1, 1) * r,
      z = clamp(sin(a) * 1.5, -1, 1) * r;
    clod(s, x, z, 0.3 + s.rnd() * 0.7, P_ROCK, max(0, rimHeight(x, z)));
  }
  // peaks that stand in the mist right behind the edge: one looks down on them
  for (let k = 0; k < 74; k++) {
    const q = (k / 74) * 4 + s.rnd() * 0.04,
      e = ((q % 1) * 2 - 1) * (H + 8),
      far = H + 9 + (k % 3) * 5.5 + s.rnd() * 4,
      [x, z] = q < 1 ? [e, -far] : q < 2 ? [far, e] : q < 3 ? [-e, far] : [-far, -e];
    if (z > H) continue; // nothing stands between the eye and the field
    mountain(s, x, z, 3.6 + s.rnd() * 3.4 + (k % 3), 13 + s.rnd() * 8 + (k % 3) * 2.5, k * 1.7);
  }
  // in the south only their tops look out of the mist, low, so that nothing stands between the eye and the field
  for (let k = 0; k < 24; k++) {
    const x = ((k + 0.5) / 24) * 2 * (H + 14) - H - 14 + rrs(s, 2.5),
      z = H + 11 + (k % 3) * 7 + s.rnd() * 3;
    mountain(s, x, z, 3 + s.rnd() * 3 + (k % 3), 13.4 + s.rnd() * 1.6 + (k % 3) * 0.7, k * 2.3);
  }
  // three of them have a hermit's house on top; its lamp burns all night
  for (const [x, z, r, h, k] of [[-H - 11, 12, 6.5, 19, 1.15], [H + 12, -22, 6, 20, 1.05], [17, H + 14, 5.5, 14.6, 1]]) hermitage(s, x, z, r, h, k); // prettier-ignore
  // the potters have put new heads on the walls to dry, in rows; one always looks the other way
  [3, 6, 9, 12, 15, 18].forEach((n, j) => {
    const w = pitWalls[n];
    if (w) headsToDry(s, w, j);
  });
  return s.done();
}
function hermitage(s, x, z, r, h, k) {
  mountain(s, x, z, r, h, x);
  s.begin();
  s.at(x, h - 11.6, z, 0.3, () => {
    dry(s, P_STONE, 0.4).box(0, 0.2, 0, 1.5 * k, 0.5, 1.3 * k, 0.9);
    dry(s, P_WOOD, 0.5).box(0, 1.2 * k, 0, 1.05 * k, 0.75 * k, 0.85 * k);
    dry(s, P_LAMP, 0.4).box(0, 1.15 * k, 0.86 * k, 0.42 * k, 0.42 * k, 0.04);
    dry(s, P_BARK, 0.6);
    hipRoof(s, 1.1 * k, 0.9 * k, 1.9 * k, 0.9 * k, 0.7 * k, 0.4 * k);
  });
  oldPine(s, x + 1.7 * k, h - 12.6, z + 0.6, 0, 0.7 * k, 0.6);
}
function headsToDry(s, [x, z, l, h, up], j) {
  const n = 5,
    along = (t) => (up ? [x, z + t] : [x + t, z]),
    at = (s.rnd() - 0.5) * max(0, l - 4);
  s.begin();
  for (let k = 0; k < n; k++) {
    const [X, Z] = along(at + (k - 2) * 1.05);
    s.at(X, h + 0.02, Z, k === (j * 2 + 1) % n ? PI * 0.8 : rrs(s, 0.2), () => {
      dry(s, P_CLAY, 0.2 + 0.1 * k).lathe([[0.2, -0.3], [0.19, 0.12], [0.31, 0.28], [0.35, 0.52], [0.28, 0.78], [0, 0.88]], 10, null, 0.92, 1); // prettier-ignore
      dry(s, P_CLAY, 0.7).beam([0.06, 0.8, -0.08], [0.1, 1.08, -0.12], 0.13, 0.1, 7);
      dry(s, P_CLAY, 0.4).beam([0, 0.46, 0.3], [0, 0.4, 0.42], 0.06, 0.05, 5);
    });
  }
}
const rrs = (s, r) => (s.rnd() * 2 - 1) * r;

const pitVert = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aU;uniform mat4 uVP,uM;out vec3 vP,vN,vL;out vec2 vS;flat out vec2 vM;void main(){vec4 p=uM*vec4(aP,1);vP=p.xyz;vL=aP;vN=mat3(uM)*aN;vS=aU.xy;vM=aU.zw;gl_Position=uVP*p;}`;
const pitFrag =
  DRAIN +
  `in vec3 vP,vN,vL;in vec2 vS;flat in vec2 vM;out vec4 o;uniform float uCrack,uWoke,uPaint;
void main(){vec3 P=vP,N=normalize(vN);int m=int(vM.x+.5);float s=fract(vM.y),ink=0.,key=.5;vec4 a=texture(uDet,vec2(P.x+P.y*.5,P.z+P.y*.3)/6.),b=texture(uDet,P.xz/29.+.3);
 float sh=mix(1.,shad(P,N),uShK),lit=dot(N,uSun)*.5+.5,g;vec3 base=mix(uPap,uLite,uNit*.6)*(1.+(a.b-.5)*.10),c=base;float dark=1.-lit;
 if(m==0){ // rammed earth: layers drawn with a dry brush, the top is bare paper with a few points
  float up=smoothstep(.45,.75,N.y),ly=P.y*2.3+(b.r-.5)*2.6+(a.r-.5)*.5,ln=abs(fract(ly)-.5),w=fwidth(ly);
  float la=(1.-smoothstep(.05+w,.16+w,ln))*smoothstep(.40,.56,texture(uDet,vec2(vS.x*.05,floor(ly)*.31+s)).r+(a.b-.5)*.3);
  float cut=texture(uDet,vec2(vS.x*.22+s,P.y*.05)).b;
  ink=(1.-up)*(.10+dark*.62+la*.62+smoothstep(.54,.68,cut)*.42+.40*exp(-max(P.y,0.)*1.5))+up*(.04+smoothstep(.62,.80,a.b)*.12+smoothstep(.46,.66,b.r+(a.r-.5)*.3)*.16);
  c=mix(c,c*vec3(1.02,.95,.84),.75*(1.-up*.5)*smoothstep(.0,.9,P.y));key=.46*smoothstep(.02,.22,P.y)*mix(1.,.86,up);}
 else if(m==1){float gr=texture(uDet,vec2(vS.y*.045+s*7.,vS.x*.8+s*3.)).b;ink=.10+dark*.75+smoothstep(.52,.66,gr+dark*.12)*.55+.14*step(.6,fract(s*13.));c*=vec3(1.0,.955,.87);key=.75+.42*s;}
 else if(m==2){ink=.08+dark*.75+smoothstep(.56,.74,a.b)*.22+smoothstep(.55,.9,a.g)*.35;c*=vec3(.95,.97,.98);key=.62+.24*s;}
 else if(m==3){float p=smoothstep(.46,.60,a.r+(a.b-.5)*.5);ink=.36+dark*1.05+(1.-p)*.18;c=mix(c,c*vec3(.55,.74,.66),.55+.35*p);ink-=.30*smoothstep(.80,.95,lit);key=1.12+.36*s;}
 else if(m==5){float gr=texture(uDet,vec2(vS.x*.9+s,vS.y*.16)).b;ink=.55+dark*.7+smoothstep(.5,.62,gr)*.5;key=1.5;}
 else if(m==6){ink=.05+dark*.62+smoothstep(.6,.75,a.b)*.12+.35*smoothstep(.06,.0,abs(vS.y-.62));c*=vec3(1.0,.93,.83);key=.9+.4*s;}
 else if(m==7){ink=.75+.5*s;key=.33;}
 else if(m==8){ // rock: strokes like cuts of an axe, dark tops, feet in the mist
  float st=texture(uDet,vec2(vS.x*1.5+s*5.,P.y*.055+s)).b,s2=texture(uDet,vec2(vS.x*.5+s,P.y*.03)).r;ink=.06+dark*.55+smoothstep(.50,.66,st+dark*.25)*.62+smoothstep(.52,.68,s2)*.35;if(max(abs(P.x),abs(P.z))>uHalf+4.)ink*=smoothstep(-4.5,4.,P.y);key=.55+.3*s;}
 else if(m==9){ink=.8;key=1.3;}
 else if(m==4){float n=vS.x*6.2+s*40.,id=fract(sin(floor(n)*91.7+s*311.)*4375.5),w=.030+.020*id+fwidth(vS.y)*.6,d=abs(fract(n)-.5)*vS.y;
  // a fan with painted needles and a spiky edge. (Needles cut out one by one are as thin as a point of the picture, and each got its own outline: a cloud of specks)
  if(vS.y>.62+.38*(.3+.7*id)*(1.-abs(fract(n)-.5)*2.))discard;float nd=max(smoothstep(w*2.,w*.7,d),smoothstep(.22,.08,vS.y));ink=mix(.16,.62+.45*id,nd)+dark*.25-.25*smoothstep(.55,.75,a.b)*lit;c=mix(c,c*vec3(.56,.70,.55),.75);key=.09;}
 else if(m==12){float rb=smoothstep(.12,.30,abs(fract(vL.y*5.5)-.5));ink=(1.-rb)*.35*(1.-.6*uNit)+dark*.25*(1.-uNit);c=mix(base*vec3(1.02,.86,.62),vec3(1.55,.92,.38)*(.86+.2*a.b),uNit);key=2.3;}
 else if(m>=10){vec4 k=texture(uDet,vL.xy*.21+vL.z*.13),k2=texture(uDet,vL.zy*.055+vL.x*.031);
  float pt=floor(s*10.),deep=1.-vS.y,seam=vS.x+(k.r-.5)*.22,wd=.015+.10*uCrack*uCrack;
  float cr=(1.-smoothstep(wd,wd+.05+fwidth(vS.x),seam))*smoothstep(.02,.35,uCrack+.22*step(.6,k2.b));
  float old=(1.-smoothstep(.012,.035,abs(k2.r-.5)))*smoothstep(.5,.62,k.b);
  ink=.03+smoothstep(.35,1.,dark)*.62+deep*deep*1.25+deep*.18+smoothstep(.55,.8,k2.a)*.10;key=1.5;
  c*=vec3(1.,.92,.82);
  vec3 L=vL;float ax=abs(L.x),lz=L.z+.13*max(0.,L.y-4.),dryb=.55+.9*smoothstep(.35,.6,k.b);
  if(pt<1.){float ph=0.;if(m==10){if(ax>2.55&&L.y>2.6&&L.y<6.8&&lz<4.6)ph=(L.y-lz*.75)*3.9+ax;else if(L.y<3.3)ph=L.x*4.1+.5*sin(L.y*1.1);else if(ax<1.9&&L.y<4.6)ph=(L.y-.32*L.x*L.x+.45*lz)*4.4;}
   float sf=sin(ph),fold=smoothstep(.72,.97,sf+(k.r-.5)*.25)*step(.001,abs(ph));
   ink+=.10+.10*smoothstep(.5,.7,k.b)+fold*.75*dryb;c=mix(c*vec3(.95,.91,.89),c*vec3(.80,.55,.48),.55*smoothstep(.50,.60,k2.r*.6+k.a*.4));key=1.35;}
  else if(pt<2.){float rw,cl;if(ax>2.35&&m==10){rw=L.y*1.6-.25*ax;cl=lz/.62;}else{rw=L.y/.62;cl=L.x/.5;}
   cl+=.5*mod(floor(rw),2.);float fr=fract(rw),fc=abs(fract(cl)-.5),aa=fwidth(rw)*1.2,ac=fwidth(cl)*1.2;
   float ln=max(smoothstep(.90-aa,.97,fr),smoothstep(.44-ac,.49,fc)),knot=1.-smoothstep(.05,.09+aa*.5,length(vec2((fc-.25)*.8,fr-.62)));
   float id=fract(sin(floor(rw)*7.3+floor(cl)*3.1)*437.5);
   c*=mix(vec3(.74,.80,.74),vec3(.86,.78,.70),id);c=mix(c,vec3(.86,.60,.16)*(.75+.4*id)*(uPap.r+.12),.85*clamp(uPaint,0.,1.)*smoothstep(.2,.45,k.b+.25));ink+=.38+.30*id*id+ln*.85*dryb+knot*.5-.16*(1.-fr);key=1.85;}
  else if(pt<3.){c*=vec3(1.02,.99,.95);ink*=.85;key=1.62;}
  else if(pt<4.){ink+=.95-.35*lit;key=2.05;}
  else if(pt<5.){c=mix(c,vec3(.72,.55,.26)*(uPap.r+.1)*(1.+.5*clamp(uPaint,0.,1.)),.55+.4*clamp(uPaint,0.,1.));ink+=.12;key=1.98;}
  else if(pt<6.){c*=vec3(.80,.62,.48);ink+=.28+.25*k.b;key=1.2;}
  else if(pt<7.){vec2 q=abs(vec2(L.x/1.12,(L.z-.02)/2.06));float e=max((1.-q.x)*1.12,(1.-q.y)*2.06),w=min((1.-q.x)*1.12,(1.-q.y)*2.06);
   float st=smoothstep(.10,.06,abs(w-.22)),dots=0.;vec2 sp[7]=vec2[7](vec2(.1,1.3),vec2(-.25,.95),vec2(.05,.5),vec2(.3,.1),vec2(-.15,-.35),vec2(-.45,-.8),vec2(.2,-1.15));
   for(int i=0;i<7;i++){dots=max(dots,1.-smoothstep(.08,.11,distance(L.xz,sp[i])));if(i<6){vec2 u=sp[i+1]-sp[i],v=L.xz-sp[i];dots=max(dots,.7*(1.-smoothstep(.012,.035,length(v-u*clamp(dot(v,u)/dot(u,u),0.,1.)))));}}
   ink+=.62+.22*k.b;ink-=max(st*.35,dots*.6)*dryb*.8;key=2.1;}
  else{float bd=smoothstep(.2,.45,abs(fract((L.y+L.x*.6+lz*.4)*1.7)-.5));ink+=.55+.18*bd;c*=vec3(.86,.80,.74);key=1.55;}
  if(m==11){float front=smoothstep(.6,.9,L.z);
   if(pt==2.){float ey=2.055+.10*(ax-.53)-.5*(ax-.53)*(ax-.53);
    float line=(1.-smoothstep(.018,.045,abs(L.y-ey)))*step(.2,ax)*step(ax,.92)*front;
    float brow=(1.-smoothstep(.03,.075,abs(L.y-2.36-.36*(ax-.2)+.18*(ax-.2)*(ax-.2))+.05*(k.b-.4)))*step(.2,ax)*(1.-smoothstep(.9,1.08,ax))*front;
    float slit=(1.-smoothstep(.02,.07,abs(L.y-ey+.05)))*(1.-smoothstep(.24,.33,abs(ax-.53)))*front;
    float lip=(1.-smoothstep(.10,.16,abs(L.y-1.075)))*(1.-smoothstep(.34,.44,ax))*smoothstep(1.25,1.32,L.z);
    ink+=line*1.2+brow*1.0+lip*.22;c=mix(c,c*vec3(1.,.72,.62),lip*.5);
    c+=vec3(1.3,.62,.16)*slit*uWoke;ink*=1.-slit*uWoke;}
   old*=.8;}
  ink+=cr*(1.3-.9*uWoke)+old*.45;c=mix(c,vec3(1.,.55,.18),cr*uWoke*.75*uNit);
  ink+=.5*smoothstep(1.6,.0,vP.y)*(.4+.6*k.b);}
 if(m<10)c=drained(c,P.xz);c=inkOn(c,ink+(1.-sh)*(m==12?.26-.26*uNit:.26));c+=fire(P,N,1.)*(m==12?0.:.35+.4*b.r);
 float f=mist(P),far=max(abs(P.x),abs(P.z))-uHalf;if(far>1.){f*=exp(-max(P.y-1.,0.)*.09)*.6;f=max(f,smoothstep(.5,-4.5,P.y+(b.r-.5)*4.)*smoothstep(2.,5.,far));f=max(f,smoothstep(8.,30.,far)*.7);}
 o=vec4(mix(c,uPap*(1.+(a.b-.5)*.09*uGrain),clamp(f,0.,1.)),key*(1.-clamp(f*1.15,0.,1.)));}`;
const pitShow = { scene: null, p: null };
places.pit.mesh = () => {
  pitShow.p ||= prog(pitVert, LIT + pitFrag);
  pitShow.s ||= prog(pitVert, `void main(){}`);
  pitShow.scene?.free();
  pitShow.scene = pitScene();
  if (!pitShow.rock) {
    const s = new Scenery();
    clod(s, 0, 0, 1.15, P_ROCK, 0);
    pitShow.rock = s.done(1000);
  }
  kingModels();
  const m = new Mesh(),
    a = HALF + 1.5;
  m.quad([-a, 0, a], [a, 0, a], [a, 0, -a], [-a, 0, -a], 0);
  return m.done();
};
// stands at (x, z), or has fallen over its foot in the direction a
const STANDS = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
function pitPlaced(q, d) {
  const m = STANDS.slice();
  m[12] = q.x;
  m[14] = q.z;
  if (!d) return m;
  const t = (clk - d.t) / 0.75,
    w = (q.low ? 0.75 : 1.42) * (t < 1 ? t * t : 1 - 0.07 * abs(sin((t - 1) * 7)) * exp((1 - t) * 3)),
    c = cos(w),
    s = sin(w),
    x = sin(d.a),
    z = cos(d.a);
  // turned about the level axis (z, 0, -x), so that its top goes to (x, z)
  m.set([c + z * z * (1 - c), -x * s, -x * z * (1 - c), 0, x * s, c, z * s, 0, -x * z * (1 - c), -z * s, c + x * x * (1 - c), 0]);
  if (q.fire) {
    q.fire[0] = q.x + x * q.y * s;
    q.fire[1] = max(0.7, q.y * c);
    q.fire[2] = q.z + z * q.y * s;
  }
  return m;
}
function pitDraw(p, m) {
  p.use({ uM: STANDS });
  pitShow.scene.draw(m);
  kingDraw(p, m);
  pitShow.stand.forEach((q, k) => {
    if (!ballSeen(m, q.x, 2, q.z, 8)) return;
    if (!pitDown[k] && q.fire && q.fire[1] !== q.y) [q.fire[0], q.fire[1], q.fire[2]] = [q.x, q.y, q.z];
    p.use({ uM: pitPlaced(q, pitDown[k]) });
    q.model.draw();
  });
}
on('drawShadow', (SM) => {
  if (place.id !== 'pit') return;
  pitShow.s.use({ uVP: SM });
  pitDraw(pitShow.s, SM);
});
on('drawSolid', (C) => {
  if (place.id !== 'pit') return;
  pitShow.p.use(C);
  gl.disable(gl.CULL_FACE);
  pitDraw(pitShow.p, C.uVP);
  gl.enable(gl.CULL_FACE);
});
// The ground: bare paper with a few strokes. Of the paving only some stones are left; in the middle lies the great sundial, worn away:
// pale, in pieces and without a hand, for a clear circle on the ground always means something (docs/READING.md)
places.pit.style = {
  use: 'ink',
  glsl: DRAIN,
  each: (C) => (C.uDrain = fading.now()),
  ground: `
 vec2 e=p-vec2(0,4);float R=length(e),an=atan(e.x,e.y);
 float left=smoothstep(.50,.62,w.r*.55+b.r*.45+(a.r-.5)*.22+(R<14.?.02:-.03));
 // stones that are still there
 float lane=smoothstep(3.6,3.3,abs(p.x))*step(p.y,60.)+smoothstep(13.6,13.3,R);lane=min(lane,1.);
 vec2 s=R<13.4?vec2(R*.62,an*floor(R*.62+1.)*.955):p*vec2(.72,.5);s.y+=floor(s.x)*.5;vec2 q=abs(fract(s)-.5);float id=fract(sin(dot(floor(s),vec2(12.9,78.2)))*43758.5);
 float jn=smoothstep(.45,.49,max(q.x,q.y)+(a.r-.5)*.035),is=lane*step(.42,left*.75+id*.42);
 f.ink+=is*(jn*.50*smoothstep(.34,.58,w.r+a.b*.4-.12)+.11*step(.70,id)*(.5+.9*a.r));
 // the sundial: two rings and the marks of the hours
 float hr=an*12./6.2832,mk=abs(fract(hr+.5)-.5)*6.2832/12.*R,dryb=smoothstep(.34,.52,a.b+(w.b-.5)*.5);
 float rg=max(1.-smoothstep(.07,.13,abs(R-11.4+(a.r-.5)*.18)),1.-smoothstep(.03,.08,abs(R-10.7+(a.r-.5)*.15)));
 float mr=(1.-smoothstep(.09,.15,mk+(a.r-.5)*.06))*step(8.9,R)*step(R,10.6);f.ink+=(rg*.7+mr*.6)*dryb*.40*smoothstep(.44,.56,w.r*.5+b.b*.5+.10*sin(an*3.+1.));
 // earth: clouds of thin ink, ruts of wheels, cracks
 f.ink+=smoothstep(.48,.72,b.a*.6+w.r*.4+(a.r-.5)*.2)*.17*(1.-is*.6);
 float rut=min(abs(abs(p.x-1.5*sin(p.y*.09))-1.05),abs(abs(p.x+27.-3.*sin(p.y*.05))-1.05));f.ink+=(1.-is)*(1.-smoothstep(.04,.17,rut+(a.r-.5)*.12))*smoothstep(.46,.60,b.b*.5+w.b*.5)*.45;
 f.ink+=smoothstep(.55,.9,a.g)*smoothstep(.50,.64,w.a)*.6;
 f.ink+=smoothstep(.70,.78,a.b)*smoothstep(.50,.62,b.r)*.35;
 f.c*=mix(vec3(1),vec3(.975,.94,.87),smoothstep(.42,.66,b.r*.5+w.a*.5)*(1.-is));
 // by night the moon lies on the earth in broad washes with a wet edge, and what is ink by day is drawn in pale lines
 if(uNit>.02){float mo=b.a*.55+w.r*.45+(a.r-.5)*.12,m1=smoothstep(.445,.468,mo),m2=smoothstep(.535,.55,mo),edge=smoothstep(.026,.0,abs(mo-.456));
  float drag=smoothstep(.56,.66,texture(uDet,vec2(p.x*.018+.3,p.y*.21)).b+(b.b-.5)*.3)*m1;
  float pale=is*jn*.55*smoothstep(.30,.55,w.r+a.b*.4-.12)+(1.-is)*(1.-smoothstep(.04,.17,rut+(a.r-.5)*.12))*smoothstep(.46,.60,b.b*.5+w.b*.5)*.5+(rg*.7+mr*.6)*dryb*.16;
  f.ink=max(0.,f.ink-pale*uNit*1.1);
  f.c=mix(f.c,f.c*(mix(vec3(.72,.76,.86),vec3(1.34,1.42,1.40),m1)+vec3(.26,.30,.28)*m2+vec3(.26)*drag-vec3(.16)*edge)+uLite*(.12*pale+.085*is*step(.55,id)*(.35+.65*id)*(.6+.8*a.r)),uNit);
  f.c=mix(f.c,mix(uPap,uLite,.5)*1.05,clamp(pale*1.35,0.,1.)*uNit*.60);}
 f.c=drained(f.c,p);`,
};
