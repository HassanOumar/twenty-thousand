// ───────── sculpting in clay for the places: a body is described by a function f(x, y, z) = metres to its surface (below 0 inside), and
// `sculpt` lays a skin over it. Good for everything that is neither box nor lathe: folds, faces, hands.
//   sculpt(s, f, [x0, y0, z0], [x1, y1, z1], step, paint)   into the Scenery s; paint(x, y, z, nx, ny, nz) gives the four numbers for the brush
// Only the cells near the surface are looked at: a body of 10 m with steps of 17 cm has 40,000 triangles.

// how things are melted together: k = metres of the seam
const melt = (a, b, k) => {
    const h = max(0, k - abs(a - b)) / k;
    return min(a, b) - h * h * k * 0.25;
  },
  carve = (a, b, k) => -melt(-a, b, k), // a without b
  clayBall = (x, y, z, a, b, c, p, q, r) => {
    x = (x - a) / p;
    y = (y - b) / q;
    z = (z - c) / r;
    const l = Math.sqrt(x * x + y * y + z * z);
    return (l - 1) * min(p, q, r) * (l > 1 ? 1.15 : 1);
  },
  // a limb from a to b, r thick at the one end and s at the other
  clayLimb = (x, y, z, a, b, r, s) => {
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2],
      px = x - a[0],
      py = y - a[1],
      pz = z - a[2],
      t = clamp((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz), 0, 1),
      dx = px - ux * t,
      dy = py - uy * t,
      dz = pz - uz * t;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - lerp(r, s, t);
  },
  clayBlock = (x, y, z, a, b, c, p, q, r, round) => {
    const dx = abs(x - a) - p + round,
      dy = abs(y - b) - q + round,
      dz = abs(z - c) - r + round,
      ox = max(dx, 0),
      oy = max(dy, 0),
      oz = max(dz, 0);
    return Math.sqrt(ox * ox + oy * oy + oz * oz) + min(0, max(dx, dy, dz)) - round;
  };

function sculpt(s, f, lo, hi, step, paint) {
  const B = 4, // blocks of 4 × 4 × 4 cells
    n = [0, 1, 2].map((k) => Math.ceil((hi[k] - lo[k]) / step / B) * B + 1),
    [nx, ny, nz] = n,
    far = B * step * 0.9 + 0.3, // a block whose middle is further away than this has no surface
    val = new Float32Array(nx * ny * nz).fill(9),
    id = (i, j, k) => (k * ny + j) * nx + i,
    skin = new Map(),
    blocks = [];
  for (let k = 0; k < nz - 1; k += B)
    for (let j = 0; j < ny - 1; j += B)
      for (let i = 0; i < nx - 1; i += B) {
        const d = f(lo[0] + (i + B / 2) * step, lo[1] + (j + B / 2) * step, lo[2] + (k + B / 2) * step);
        if (abs(d) > far) {
          if (d < 0)
            for (let c = 0; c <= B; c++)
              for (let b = 0; b <= B; b++) for (let a = 0; a <= B; a++) if (val[id(i + a, j + b, k + c)] === 9) val[id(i + a, j + b, k + c)] = -9;
          continue;
        }
        blocks.push([i, j, k]);
      }
  for (const [i, j, k] of blocks)
    for (let c = 0; c <= B; c++)
      for (let b = 0; b <= B; b++)
        for (let a = 0; a <= B; a++) {
          const q = id(i + a, j + b, k + c);
          if (abs(val[q]) === 9) val[q] = f(lo[0] + (i + a) * step, lo[1] + (j + b) * step, lo[2] + (k + c) * step);
        }
  // one point in every cell that the surface goes through, in the middle of its crossings
  const point = (i, j, k) => {
    const c = id(i, j, k);
    if (skin.has(c)) return skin.get(c);
    let m = 0,
      x = 0,
      y = 0,
      z = 0;
    for (let e = 0; e < 12; e++) {
      const u = e >> 2,
        p = e & 1,
        q = (e >> 1) & 1,
        a = u === 0 ? [0, p, q] : u === 1 ? [p, 0, q] : [p, q, 0],
        b = [a[0] + (u === 0 ? 1 : 0), a[1] + (u === 1 ? 1 : 0), a[2] + (u === 2 ? 1 : 0)],
        v = val[id(i + a[0], j + a[1], k + a[2])],
        w = val[id(i + b[0], j + b[1], k + b[2])];
      if (v < 0 === w < 0) continue;
      const t = v / (v - w);
      x += lerp(a[0], b[0], t);
      y += lerp(a[1], b[1], t);
      z += lerp(a[2], b[2], t);
      m++;
    }
    if (!m) ((m = 1), (x = y = z = 0.5));
    // the slope between the eight corners is the normal
    const at = (a, b, e) => val[id(i + a, j + b, k + e)];
    let gx = 0,
      gy = 0,
      gz = 0;
    for (let a = 0; a < 2; a++)
      for (let b = 0; b < 2; b++) {
        gx += at(1, a, b) - at(0, a, b);
        gy += at(a, 1, b) - at(a, 0, b);
        gz += at(a, b, 1) - at(a, b, 0);
      }
    const X = lo[0] + (i + x / m) * step,
      Y = lo[1] + (j + y / m) * step,
      Z = lo[2] + (k + z / m) * step,
      g = norm([gx, gy, gz]),
      o = paint(X, Y, Z, ...g);
    s.mat = o[2];
    s.seed = o[3];
    const v = s.vert(X, Y, Z, ...g, o[0], o[1]);
    skin.set(c, v);
    return v;
  };
  const out = s.o.i;
  for (const [bi, bj, bk] of blocks)
    for (let k = bk; k < bk + B; k++)
      for (let j = bj; j < bj + B; j++)
        for (let i = bi; i < bi + B; i++) {
          const v = val[id(i, j, k)] < 0;
          if (j && k && v !== val[id(i + 1, j, k)] < 0) {
            const q = [point(i, j - 1, k - 1), point(i, j, k - 1), point(i, j, k), point(i, j - 1, k)];
            if (v) out.push(q[0], q[1], q[2], q[0], q[2], q[3]);
            else out.push(q[0], q[2], q[1], q[0], q[3], q[2]);
          }
          if (i && k && v !== val[id(i, j + 1, k)] < 0) {
            const q = [point(i - 1, j, k - 1), point(i - 1, j, k), point(i, j, k), point(i, j, k - 1)];
            if (v) out.push(q[0], q[1], q[2], q[0], q[2], q[3]);
            else out.push(q[0], q[2], q[1], q[0], q[3], q[2]);
          }
          if (i && j && v !== val[id(i, j, k + 1)] < 0) {
            const q = [point(i - 1, j - 1, k), point(i, j - 1, k), point(i, j, k), point(i - 1, j, k)];
            if (v) out.push(q[0], q[1], q[2], q[0], q[2], q[3]);
            else out.push(q[0], q[2], q[1], q[0], q[3], q[2]);
          }
        }
  return s;
}
