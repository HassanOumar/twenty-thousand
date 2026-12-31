// ───────── the clay soldiers and their gear: soft shapes, two of each (near: S, far: L). What is fine on them is painted in soldiers/figure-paint.js.
// A vertex knows its part (which way it moves, see `skin`) and its material (how it is painted). A part with a fraction is worn only by some:
//   .1 hair in a knot, .2 helmet, .3 shoulder plates, .4 beard, .5 a cloth round the head.
// Parts: 0 body, 1 2 legs, 3 4 arms (4 holds the weapon), 5 head, 6 weapon, 8 skirt of the robe, 9 what the kind carries
const MAT = {
  blank: 0,
  robe: 1,
  glow: 2,
  red: 3,
  ochre: 6,
  black: 7,
  plates: 11,
  face: 12,
  hair: 13,
  blade: 14,
  wood: 15,
  cloth: 16,
  skirt: 17,
  sash: 18,
  horse: 19,
  straw: 20,
};

// puts a net of points into the mesh; rows go round the shape, `closed` joins the last column to the first. Normals come from the neighbours.
Mesh.prototype.net = function (rows, pt, m, closed) {
  const o = this.v.length / 8,
    n = rows[0].length,
    J = rows.length;
  const flat = (k, j) => rows[clamp(j, 0, J - 1)][closed ? (k + n - 1) % (n - 1) : clamp(k, 0, n - 1)];
  const c = [0, 1, 2].map((q) => rows.flat().reduce((a, p) => a + p[q], 0) / (n * J));
  for (let j = 0; j < J; j++)
    for (let k = 0; k < n; k++) {
      const p = rows[j][k],
        a = flat(k + 1, j),
        b = flat(k - 1, j),
        d = flat(k, j + 1),
        e = flat(k, j - 1);
      let q = cross([a[0] - b[0], a[1] - b[1], a[2] - b[2]], [d[0] - e[0], d[1] - e[1], d[2] - e[2]]);
      if (hypot(...q) < 1e-7) q = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; // a tip
      this.v.push(...p, ...norm(q), pt, m);
    }
  for (let j = 0; j < J - 1; j++)
    for (let k = 0; k < n - 1; k++) {
      const a = o + j * n + k;
      this.i.push(a, a + 1, a + n + 1, a, a + n + 1, a + n);
    }
  return this;
};
// a body of rings from below to above, each [y, half width, half depth, x, z]. o.folds: folds of cloth, o.deep: their depth at the lowest ring, o.arc: only from angle to angle (0 = front)
Mesh.prototype.loft = function (rings, sg, pt, m, { folds = 0, deep = 0, arc = null } = {}) {
  const top = rings[rings.length - 1][0],
    low = rings[0][0];
  const rows = rings.map(([y, a, b, x = 0, z = 0]) =>
    Array.from({ length: sg + 1 }, (_, k) => {
      const t = arc ? lerp(arc[0], arc[1], k / sg) : ((k % sg) / sg) * TAU,
        f = 1 + (folds ? (deep * cos(t * folds) * (top - y)) / (top - low || 1) / a : 0);
      return [x + sin(t) * a * f, y, z + cos(t) * b * f];
    }),
  );
  return this.net(rows, pt, m, !arc);
};
// a sleeve, a leg, a rope: [x, y, z, radius] from point to point
Mesh.prototype.tube = function (path, sg, pt, m, squash = 1) {
  const rows = path.map(([x, y, z, r], k) => {
    const a = path[max(0, k - 1)],
      b = path[min(path.length - 1, k + 1)],
      d = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]),
      u = norm(cross(abs(d[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], d)),
      v = cross(d, u);
    return Array.from({ length: sg + 1 }, (_, q) => {
      const t = ((q % sg) / sg) * TAU;
      return [0, 1, 2].map((i) => [x, y, z][i] + (u[i] * cos(t) + v[i] * sin(t) * squash) * r);
    });
  });
  return this.net(rows, pt, m, true);
};
// the same shape on the other side; parts 1 and 3 become 2 and 4
Mesh.prototype.mirror = function (from) {
  const n = this.v.length / 8,
    i0 = this.i.length;
  for (let k = from.v; k < n; k++) {
    const q = this.v.slice(k * 8, k * 8 + 8),
      p = floor(q[6] + 0.01);
    q[0] *= -1;
    q[3] *= -1;
    if (p === 1 || p === 3) q[6] += 1;
    this.v.push(...q);
  }
  const d = n - from.v;
  for (let k = from.i; k < i0; k += 3) this.i.push(this.i[k] + d, this.i[k + 2] + d, this.i[k + 1] + d);
  return this;
};
// what was added since `from`, turned inside out: the lining of a skirt
Mesh.prototype.inside = function (from) {
  for (let k = from.v * 8; k < this.v.length; k += 8) for (let q = 3; q < 6; q++) this.v[k + q] *= -1;
  for (let k = from.i; k < this.i.length; k += 3) [this.i[k + 1], this.i[k + 2]] = [this.i[k + 2], this.i[k + 1]];
  return this;
};
// tips a hat: its rim is higher in front than behind, its top (at `top`) stays where it is
Mesh.prototype.tipped = function (from, k, low, top) {
  for (let q = from.v * 8; q < this.v.length; q += 8) this.v[q + 1] += this.v[q + 2] * k * clamp((top - this.v[q + 1]) / (top - low), 0, 1);
  return this;
};
Mesh.prototype.here = function () {
  return { v: this.v.length / 8, i: this.i.length };
};

// the man under the gear. o: lo (far away), stout (wider), head: 'mixed' | 'cap' | 'cloth' | 'bare'
// Joints: hip 0.53, knee 0.29, ankle 0.065; shoulder 1.0; the head turns at 1.06 (`leg`, `arm` in soldiers/figure-paint.js)
function clayMan(o = {}) {
  const { lo = false, head = 'mixed', plates = true, legs = true } = o,
    b = o.stout || 1,
    m = new Mesh(),
    M = MAT,
    coat = plates ? M.plates : M.robe;
  if (legs) {
    const at = m.here(),
      leg = (l) => l.map(([y, r]) => [-0.1, y, 0, r]);
    if (lo) m.tube(leg([[0.53, 0.08], [0.27, 0.085], [0.06, 0.055]]), 4, 1, M.black).tube([[-0.1, 0.05, -0.05, 0.05], [-0.1, 0.035, 0.15, 0.04]], 3, 1, M.black); // prettier-ignore
    else
      m.tube(leg([[0.53, 0.085], [0.34, 0.1], [0.24, 0.082], [0.175, 0.056]]), 6, 1, M.robe) // wide trousers, tied under the knee
        .tube(leg([[0.19, 0.058], [0.06, 0.05]]), 5, 1, M.black)
        .tube([[-0.1, 0.06, -0.075, 0.032], [-0.1, 0.062, 0, 0.062], [-0.1, 0.048, 0.1, 0.056], [-0.1, 0.075, 0.175, 0.012]], 5, 1, M.black, 0.8); // prettier-ignore
    m.mirror(at);
  }
  const ring = (l) => l.map(([y, w, d, z = 0]) => [y, w * b, d * b, 0, z]);
  if (lo)
    m.loft(ring([[0.35, 0.29, 0.26], [0.69, 0.18, 0.155]]), 7, 8, M.skirt) // prettier-ignore
      .loft(ring([[0.6, 0.205, 0.175], [0.9, 0.228, 0.178], [1.09, 0.08, 0.08]]), 6, 0, coat); // prettier-ignore
  else {
    m.loft(ring([[0.35, 0.29, 0.26], [0.49, 0.24, 0.21], [0.69, 0.165, 0.14]]), 12, 8, M.skirt, { folds: 6, deep: 0.032 }); // prettier-ignore
    const at = m.here();
    m.loft(ring([[0.35, 0.288, 0.258], [0.5, 0.2, 0.17]]), 12, 8, M.black, { folds: 6, deep: 0.032 }).inside(at); // prettier-ignore
    if (plates) m.loft(ring([[0.49, 0.25, 0.22], [0.5, 0.28, 0.248], [0.69, 0.178, 0.152]]), 10, 8, M.plates); // the apron of plates // prettier-ignore
    m.loft(ring([[0.63, 0.18, 0.152], [0.75, 0.18, 0.158, 0.004], [0.88, 0.224, 0.18, 0.012], [0.97, 0.214, 0.158, 0.004]]).concat([[1.045, 0.135, 0.115], [1.08, 0.075, 0.08]]), 9, 0, coat); // prettier-ignore
    m.loft(ring([[0.668, 0.187, 0.161], [0.7, 0.2, 0.174], [0.735, 0.189, 0.165]]), 9, 0, M.sash); // prettier-ignore
    m.loft([[0.66, 0, 0, 0.03, 0.185 * b], [0.7, 0.045, 0.034, 0.03, 0.182 * b], [0.74, 0, 0, 0.03, 0.18 * b]], 4, 0, M.sash); // its knot // prettier-ignore
    m.tube([[0.04, 0.69, 0.185 * b, 0.026], [0.06, 0.57, 0.25 * b, 0.028], [0.07, 0.43, 0.292 * b, 0.036]], 4, 8, M.sash, 0.4); // and its end // prettier-ignore
    m.loft([[1, 0.135, 0.122], [1.055, 0.148, 0.138], [1.1, 0.085, 0.088]], 6, 0, M.sash); // the cloth round the neck // prettier-ignore
  }
  // arms: they hang straight down here and get their elbow and their place in `arm` (soldiers/figure-paint.js): HAND to the elbow, FORE to the middle of the hand
  const arm = (pt, s) => {
    const x = s * 0.17 * b,
      down = (l) => l.map(([y, r, dx = 0, z = 0]) => [x + dx, y, z, r]),
      elbow = 1 - HAND,
      hand = elbow - FORE;
    if (lo) return m.tube(down([[1.03, 0.07], [elbow, 0.078], [hand - 0.02, 0.07]]), 4, pt, M.robe); // prettier-ignore
    m.tube(down([[1.045, 0.05], [0.95, 0.078], [elbow, 0.074], [hand + 0.09, 0.092], [hand + 0.1, 0.03]]), 5, pt, M.robe); // a wide sleeve, closed round the wrist // prettier-ignore
    m.tube(down([[hand + 0.1, 0.036], [hand + 0.022, 0.056], [hand - 0.03, 0.05], [hand - 0.05, 0]]), 5, pt, M.blank); // the fist // prettier-ignore
    m.tube(down([[hand + 0.055, 0.02, -s * 0.03, 0.035], [hand - 0.012, 0.017, -s * 0.012, 0.06]]), 3, pt, M.blank); // the thumb across it // prettier-ignore
    if (plates)
      m.loft([[0.8, 0, 0, x + s * 0.01], [0.77, 0.12, 0.13, x + s * 0.012], [0.95, 0.106, 0.116, x + s * 0.006], [1.055, 0, 0, x - s * 0.02]], 6, pt + 0.3, M.plates); // prettier-ignore
  };
  arm(3, -1);
  arm(4, 1);
  // the head: a broad jaw, cheekbones, a nose
  if (lo) m.loft([[1.06, 0.09, 0.09], [1.18, 0.142, 0.15], [1.31, 0.122, 0.128], [1.39, 0, 0]], 5, 5, M.face); // prettier-ignore
  else
    m.loft([[1.05, 0.07, 0.07, 0, 0], [1.088, 0.1, 0.112, 0, 0.018], [1.165, 0.137, 0.146, 0, 0.006], [1.275, 0.137, 0.146], [1.355, 0.09, 0.1, 0, -0.005], [1.39, 0, 0, 0, -0.01]], 9, 5, M.face) // prettier-ignore
      .tube([[0, 1.245, 0.138, 0.008], [0, 1.18, 0.164, 0.024], [0, 1.166, 0.138, 0.012]], 3, 5, M.face) // prettier-ignore
      .tube([[0, 1.14, 0.108, 0.05], [0, 1.085, 0.14, 0.056], [0, 0.96, 0.165, 0]], 5, 5.4, M.hair, 0.62); // prettier-ignore
  const only = (p) => (head === 'mixed' ? p : 5);
  if (head === 'mixed' || head === 'bare') {
    m.loft(lo ? [[1.33, 0.05, 0.05, 0.035, -0.035], [1.43, 0.075, 0.075, 0.04, -0.04], [1.53, 0, 0, 0.04, -0.04]] : [[1.34, 0.05, 0.05, 0.032, -0.032], [1.41, 0.076, 0.074, 0.04, -0.04], [1.48, 0.058, 0.058, 0.046, -0.04], [1.52, 0, 0, 0.046, -0.04]], lo ? 4 : 6, only(5.1), M.hair); // prettier-ignore
    if (!lo) {
      m.loft([[1.345, 0.052, 0.052, 0.033, -0.033], [1.368, 0.068, 0.068, 0.034, -0.034], [1.39, 0.052, 0.052, 0.036, -0.036]], 5, only(5.1), M.sash); // the band round the knot // prettier-ignore
      for (const s of [-1, 1]) m.loft([[1.15, 0.012, 0.018, s * 0.136, -0.005], [1.215, 0.024, 0.034, s * 0.146, -0.012], [1.235, 0, 0, s * 0.146, -0.014]], 4, only(5.1), M.blank); // ears // prettier-ignore
    }
  }
  if (head === 'mixed' || head === 'cap') {
    const at = m.here();
    if (lo) m.loft([[1.2, 0.2, 0.21, 0, -0.01], [1.25, 0.156, 0.166, 0, -0.01], [1.48, 0, 0]], 5, only(5.2), M.plates).tipped(at, 0.36, 1.2, 1.4); // prettier-ignore
    else {
      m.loft([[1.1, 0.158, 0.166, 0, -0.022], [1.215, 0.152, 0.16, 0, -0.012]], 5, only(5.2), M.robe, { arc: [PI * 0.42, PI * 1.58] }); // the flap over the neck // prettier-ignore
      m.loft([[1.192, 0.158, 0.168, 0, -0.01], [1.197, 0.212, 0.224, 0, -0.01], [1.224, 0.168, 0.178, 0, -0.01]], 8, only(5.2), M.black) // the brim // prettier-ignore
        .loft([[1.215, 0.168, 0.178, 0, -0.01], [1.31, 0.148, 0.156, 0, -0.01], [1.4, 0.086, 0.09, 0, -0.005], [1.45, 0.02, 0.02]], 8, only(5.2), M.plates) // prettier-ignore
        .loft([[1.44, 0.02, 0.02], [1.482, 0.042, 0.042], [1.535, 0, 0]], 4, only(5.2), M.sash) // the knot on top // prettier-ignore
        .tipped(at, 0.36, 1.2, 1.4);
    }
  }
  if (head === 'cloth' || (head === 'mixed' && !lo)) {
    const at = m.here();
    m.loft([[1.195, 0.156, 0.164, 0, -0.008], [1.29, 0.166, 0.172, 0, -0.014], [1.385, 0.105, 0.12, 0.01, -0.035], [1.415, 0, 0, 0.01, -0.04]], 6, only(5.5), head === 'cloth' ? M.cloth : M.sash).tipped(at, 0.32, 1.2, 1.4); // prettier-ignore
    if (!lo) m.tube([[0.02, 1.2, -0.15, 0.03], [0.05, 1.13, -0.215, 0.034], [0.07, 1.0, -0.2, 0.026]], 3, only(5.5), M.sash); // its loose end // prettier-ignore
  }
  return m;
}
const spearOf = (m, lo, x = 0.3, z = 0.22, long = 1.8) =>
  lo
    ? m.tube([[x, 0.03, z, 0.022], [x, long, z, 0.02]], 3, 6, MAT.wood).loft([[long - 0.06, 0.055, 0.03, x, z], [long + 0.26, 0, 0, x, z]], 4, 6, MAT.blade) // prettier-ignore
    : m
        .tube([[x, 0.02, z, 0.021], [x, long, z, 0.018]], 4, 6, MAT.wood) // prettier-ignore
        .loft([[long - 0.04, 0.02, 0.02, x, z], [long + 0.07, 0.062, 0.02, x, z], [long + 0.16, 0.04, 0.015, x, z], [long + 0.32, 0, 0, x, z]], 4, 6, MAT.blade) // prettier-ignore
        .loft([[long - 0.23, 0.03, 0.03, x, z], [long - 0.17, 0.056, 0.056, x, z], [long - 0.04, 0.018, 0.018, x, z]], 5, 6, MAT.red); // prettier-ignore
const CAPTAIN_LAMP = [-0.3, 2.35, -0.34]; // where his lantern hangs, before he is made taller
const soldier = (inst, lo = false) => spearOf(clayMan({ lo }), lo).done(inst); // the show uses it too
Object.assign(MAT, ...Object.values(kit).map((k) => k.mat)); // what only one kind has (soldiers/kit)
// the shield that a plain soldier holds in front of him when the ranks lock (iD.x = 2); part 9, variant 6 = shown only then
const lockShield = (m, lo) => {
  const X = lo ? [-0.47, 0, 0.47] : [-0.47, -0.24, 0, 0.24, 0.47],
    rows = (k, xs) => (lo ? [0.03, 1.33] : [0.03, 0.7, 1.33]).map((y) => xs.map((x) => [x, y > 1 ? y - x * x * 0.35 : y, 0.5 - x * x * 0.4 - k]));
  return m.net(rows(0, X), 9.6, MAT.wall).net(rows(0.05, [...X].reverse()), 9.6, MAT.wood);
};
const figures = []; // by kind (`ty`); a kind without its own looks like a spearman

// the kinds of soldiers (src/soldiers/kit): a man, and what he carries
for (const t in kit) {
  const k = kit[t],
    make = (lo) => (k.mesh ? k.mesh(lo) : k.gear(clayMan({ ...k.man, lo }), lo));
  figures[t] = { near: make(false).done(iArmy), far: make(true).done(iArmy) };
}
