// ───────── the clay soldiers and their gear: soft shapes, two of each (near: S, far: L). What is fine on them is painted in soldiers/figure-paint.js.
// A vertex knows its part (which way it moves, see `skin`) and its material (how it is painted). A part with a fraction is worn only by some:
//   .1 topknot, .2 cap, .3 shoulder plates, .4 beard.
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
Mesh.prototype.here = function () {
  return { v: this.v.length / 8, i: this.i.length };
};

// the man under the gear. o: lo (far away), stout (wider), arms: 'spear' | 'hang' | 'up' | 'front', head: 'mixed' | 'cap' | 'cloth' | 'bare'
function clayMan(o = {}) {
  const { lo = false, arms = 'spear', head = 'mixed', plates = true, legs = true } = o,
    b = o.stout || 1,
    m = new Mesh(),
    M = MAT;
  if (legs) {
    const at = m.here();
    if (lo)
      m.tube(
        [
          [-0.1, 0.45, 0, 0.09],
          [-0.1, 0.02, 0.03, 0.065],
        ],
        4,
        1,
        M.black,
      );
    else
      m.tube(
        [
          [-0.095, 0.48, 0, 0.08],
          [-0.105, 0.24, 0.01, 0.092],
          [-0.1, 0.1, 0, 0.055],
        ],
        5,
        1,
        M.robe,
      ).tube(
        [
          [-0.1, 0.07, -0.07, 0.03],
          [-0.1, 0.055, 0, 0.062],
          [-0.1, 0.045, 0.1, 0.055],
          [-0.1, 0.05, 0.15, 0.02],
        ],
        5,
        1,
        M.black,
        0.8,
      );
    m.mirror(at);
  }
  if (lo)
    m.loft(
      [
        [0.3, 0.3 * b, 0.26 * b],
        [0.68, 0.175 * b, 0.15 * b],
      ],
      7,
      8,
      M.skirt,
    ).loft(
      [
        [0.56, 0.23 * b, 0.19 * b],
        [0.88, 0.215 * b, 0.17 * b],
        [1.08, 0.08, 0.08],
      ],
      7,
      0,
      plates ? M.plates : M.robe,
    );
  else {
    m.loft(
      [
        [0.28, 0.305 * b, 0.27 * b],
        [0.44, 0.255 * b, 0.225 * b],
        [0.69, 0.175 * b, 0.15 * b],
      ],
      14,
      8,
      M.skirt,
      { folds: 7, deep: 0.03 },
    );
    m.loft(
      [
        [0.55, 0.232 * b, 0.195 * b],
        [0.7, 0.192 * b, 0.162 * b],
        [0.88, 0.22 * b, 0.175 * b],
        [1, 0.19 * b, 0.145],
        [1.07, 0.08, 0.08],
      ],
      10,
      0,
      plates ? M.plates : M.robe,
    );
    m.loft(
      [
        [0.665, 0.203 * b, 0.173 * b],
        [0.7, 0.21 * b, 0.18 * b],
        [0.735, 0.2 * b, 0.17 * b],
      ],
      10,
      0,
      M.sash,
    );
    m.tube(
      [
        [0.03, 0.7, 0.17 * b, 0.03],
        [0.05, 0.56, 0.2 * b, 0.028],
        [0.06, 0.44, 0.235 * b, 0.034],
      ],
      4,
      8,
      M.sash,
      0.4,
    ); // the end of the sash
    m.loft(
      [
        [1, 0.125, 0.115],
        [1.055, 0.142, 0.132],
        [1.1, 0.085, 0.085],
      ],
      8,
      0,
      M.sash,
    ); // the cloth round the neck
  }
  // arms: from the shoulder over the elbow to the wide cuff, and a hand
  const arm = (pt, s, el, cu) => {
    if (lo)
      return m.tube(
        [
          [s * 0.2 * b, 1, 0, 0.075],
          [s * cu[0], cu[1], cu[2], 0.075],
        ],
        4,
        pt,
        M.robe,
      );
    m.tube(
      [
        [s * 0.17 * b, 1.01, 0, 0.066],
        [s * el[0], el[1], el[2], 0.078],
        [s * cu[0], cu[1], cu[2], 0.09],
      ],
      6,
      pt,
      M.robe,
    );
    const d = norm([cu[0] - el[0], cu[1] - el[1], cu[2] - el[2]]),
      at = (k, r) => [s * (cu[0] + d[0] * k), cu[1] + d[1] * k, cu[2] + d[2] * k, r];
    m.tube([at(-0.04, 0.03), at(0.03, 0.045), at(0.075, 0.035), at(0.1, 0)], 5, pt, M.blank);
    if (plates)
      m.loft(
        [
          [0.8, 0.105, 0.115, s * 0.24 * b],
          [0.93, 0.108, 0.12, s * 0.23 * b],
          [1.045, 0.05, 0.08, s * 0.17 * b],
        ],
        5,
        pt + 0.3,
        M.plates,
        { arc: s < 0 ? [-PI - 0.35, 0.35] : [-0.35, PI + 0.35] },
      );
  };
  const hang = [
      [0.29, 0.8, 0.02],
      [0.275, 0.64, 0.12],
    ],
    grip = [
      [0.31, 0.83, 0.03],
      [0.3, 0.8, 0.17],
    ],
    up = [
      [0.33, 1.12, 0.03],
      [0.24, 1.36, 0.04],
    ],
    front = [
      [0.28, 0.86, 0.1],
      [0.17, 0.84, 0.27],
    ];
  arm(3, -1, ...(arms === 'up' ? up : arms === 'front' ? front : hang));
  arm(4, 1, ...(arms === 'up' ? up : arms === 'front' ? front : arms === 'hang' ? hang : grip));
  // head
  if (lo)
    m.loft(
      [
        [1.07, 0.09, 0.09],
        [1.2, 0.142, 0.148],
        [1.31, 0.12, 0.125],
        [1.39, 0, 0],
      ],
      6,
      5,
      M.face,
    );
  else {
    m.loft(
      [
        [1.06, 0.07, 0.07, 0, 0.005],
        [1.1, 0.112, 0.118, 0, 0.012],
        [1.18, 0.14, 0.146, 0, 0.004],
        [1.28, 0.136, 0.144],
        [1.355, 0.09, 0.098, 0, -0.005],
        [1.39, 0, 0, 0, -0.01],
      ],
      9,
      5,
      M.face,
    );
    m.tube(
      [
        [0, 1.235, 0.138, 0.006],
        [0, 1.185, 0.158, 0.021],
        [0, 1.172, 0.14, 0.012],
      ],
      4,
      5,
      M.face,
    ); // nose
    m.tube(
      [
        [0, 1.115, 0.115, 0.05],
        [0, 1.06, 0.14, 0.032],
        [0, 1, 0.142, 0],
      ],
      5,
      5.4,
      M.hair,
      0.6,
    );
  }
  const k = lo ? 5 : 7,
    only = (p) => (head === 'mixed' ? p : 5);
  if (head === 'mixed' || head === 'bare') {
    m.loft(
      lo
        ? [
            [1.33, 0.05, 0.05, 0.035, -0.035],
            [1.42, 0.07, 0.07, 0.04, -0.04],
            [1.52, 0, 0, 0.04, -0.04],
          ]
        : [
            [1.33, 0.045, 0.045, 0.03, -0.03],
            [1.375, 0.05, 0.05, 0.035, -0.035],
            [1.43, 0.072, 0.07, 0.04, -0.04],
            [1.49, 0.05, 0.05, 0.045, -0.04],
            [1.52, 0, 0, 0.045, -0.04],
          ],
      k,
      only(5.1),
      M.hair,
    );
    if (!lo)
      m.loft(
        [
          [1.355, 0.05, 0.05, 0.034, -0.034],
          [1.372, 0.062, 0.062, 0.034, -0.034],
          [1.39, 0.05, 0.05, 0.034, -0.034],
        ],
        6,
        only(5.1),
        M.sash,
      );
  }
  if (head === 'mixed' || head === 'cap') {
    m.loft(
      lo
        ? [
            [1.19, 0.165, 0.175, 0, -0.012],
            [1.36, 0.115, 0.125, 0, -0.01],
            [1.49, 0, 0],
          ]
        : [
            [1.17, 0.172, 0.18, 0, -0.014],
            [1.25, 0.155, 0.166, 0, -0.012],
            [1.36, 0.112, 0.12, 0, -0.01],
            [1.43, 0.05, 0.052],
            [1.5, 0.02, 0.02],
            [1.54, 0, 0],
          ],
      k + 1,
      only(5.2),
      M.plates,
    );
    if (!lo)
      m.loft(
        [
          [1.04, 0.16, 0.17, 0, -0.03],
          [1.19, 0.155, 0.165, 0, -0.02],
        ],
        6,
        only(5.2),
        M.robe,
        { arc: [PI * 0.45, PI * 1.55] },
      ); // the flap over the neck
  }
  if (head === 'cloth')
    m.loft(
      [
        [1.19, 0.158, 0.165, 0, -0.008],
        [1.29, 0.158, 0.165, 0, -0.01],
        [1.4, 0.09, 0.1, 0, -0.02],
        [1.43, 0, 0, 0, -0.02],
      ],
      k + 1,
      5,
      M.cloth,
    );
  return m;
}
const spearOf = (m, lo, x = 0.3, z = 0.22, long = 1.8) =>
  lo
    ? m
        .tube(
          [
            [x, 0.1, z, 0.022],
            [x, long, z, 0.02],
          ],
          3,
          6,
          MAT.wood,
        )
        .loft(
          [
            [long - 0.06, 0.055, 0.03, x, z],
            [long + 0.26, 0, 0, x, z],
          ],
          4,
          6,
          MAT.blade,
        )
    : m
        .tube(
          [
            [x, 0.06, z, 0.02],
            [x, long, z, 0.018],
          ],
          4,
          6,
          MAT.wood,
        )
        .loft(
          [
            [long - 0.04, 0.02, 0.02, x, z],
            [long + 0.05, 0.058, 0.02, x, z],
            [long + 0.14, 0.04, 0.016, x, z],
            [long + 0.3, 0, 0, x, z],
          ],
          4,
          6,
          MAT.blade,
        )
        .loft(
          [
            [long - 0.2, 0.055, 0.055, x, z],
            [long - 0.13, 0.05, 0.05, x, z],
            [long - 0.05, 0.015, 0.015, x, z],
          ],
          6,
          6,
          MAT.red,
        );
const CAPTAIN_LAMP = [-0.3, 2.35, -0.34]; // where his lantern hangs, before he is made taller
const soldier = (inst, lo = false) => spearOf(clayMan({ lo }), lo).done(inst); // the show uses it too
Object.assign(MAT, { shield: 21, jar: 23, fuse: 24, flag: 25, lantern: 26, water: 27, drum: 28 });
// the shield that a plain soldier holds in front of him when the ranks lock (iD.x = 2); part 9, variant 6 = shown only then
const lockShield = (m, lo) => {
  const X = lo ? [-0.47, 0, 0.47] : [-0.47, -0.24, 0, 0.24, 0.47],
    rows = (k, xs) => (lo ? [0.12, 1.32] : [0.12, 0.5, 0.95, 1.32]).map((y) => xs.map((x) => [x, y, 0.5 - x * x * 0.4 - k]));
  return m.net(rows(0, X), 9.6, MAT.shield).net(rows(0.05, [...X].reverse()), 9.6, MAT.wood);
};
const mS = lockShield(spearOf(clayMan({}), false)).done(iArmy),
  mL = lockShield(spearOf(clayMan({ lo: true }), true), true).done(iArmy);
const figures = [{ near: mS, far: mL }]; // by kind (`ty`); a kind without its own looks like a spearman

// ───────── the kinds (the table KIND in soldiers/kinds.js). From above one tells them apart by what they carry; `iD.x` (0 to 1) moves it, see part 9 in `skin`.
const kindGear = {
  // 1 the lantern bearer: a big paper lantern on a slanting pole
  1: {
    man: { plates: false, head: 'bare' },
    gear: (m) =>
      m
        .tube(
          [
            [0.3, 0.45, 0, 0.02],
            [0.3, 1.2, 0.35, 0.018],
            [0.3, 1.78, 0.62, 0.014],
            [0.3, 1.8, 0.72, 0.012],
          ],
          4,
          6,
          MAT.wood,
        )
        .loft(
          [
            [1.32, 0.07, 0.07, 0.3, 0.72],
            [1.36, 0.16, 0.16, 0.3, 0.72],
            [1.48, 0.215, 0.215, 0.3, 0.72],
            [1.6, 0.16, 0.16, 0.3, 0.72],
            [1.65, 0.07, 0.07, 0.3, 0.72],
          ],
          9,
          6,
          MAT.lantern,
        )
        .loft(
          [
            [1.63, 0.09, 0.09, 0.3, 0.72],
            [1.68, 0.09, 0.09, 0.3, 0.72],
            [1.7, 0, 0, 0.3, 0.72],
          ],
          6,
          6,
          MAT.black,
        ),
  },
  // 2 the guard: broad, a crest on the helmet, a halberd with a wide moon blade
  2: {
    man: { stout: 1.22, head: 'cap' },
    gear: (m) => {
      const back = [
          [0.24, 1.42],
          [0.36, 1.58],
          [0.36, 1.7],
          [0.24, 1.84],
        ],
        edge = [
          [0.24, 1.42],
          [0.52, 1.48],
          [0.58, 1.72],
          [0.36, 2],
        ],
        side = (x) =>
          back.map((b, k) => [
            [x, b[1], b[0]],
            [x, edge[k][1], edge[k][0]],
          ]);
      return m
        .tube(
          [
            [0.36, 0.05, 0.22, 0.026],
            [0.36, 1.86, 0.22, 0.022],
          ],
          5,
          6,
          MAT.wood,
        )
        .net(side(0.375), 6, MAT.blade)
        .net(
          side(0.345).map((r) => r.reverse()),
          6,
          MAT.blade,
        )
        .loft(
          [
            [1.5, 0.03, 0.1, 0, -0.04],
            [1.62, 0.045, 0.17, 0, -0.08],
            [1.74, 0, 0.05, 0, -0.18],
          ],
          6,
          5,
          MAT.hair,
        );
    },
  },
  // 3 the shield bearer: a shield like a door, that goes up over the head in the block
  3: {
    man: { arms: 'front', head: 'cap', stout: 1.08 },
    gear: (m) => {
      const X = [-0.42, -0.21, 0, 0.21, 0.42],
        rows = (k, xs) =>
          [0.34, 0.7, 1.05, 1.42].map((y, j) =>
            xs.map((x) => {
              const q = x * (j % 3 ? 1 : 0.93);
              return [q, y, 0.44 - q * q * 0.32 - k];
            }),
          );
      return m
        .net(rows(0, X), 9, MAT.shield)
        .net(rows(0.05, [...X].reverse()), 9, MAT.wood)
        .loft(
          [
            [0.8, 0, 0, 0, 0.42],
            [0.8, 0.1, 0.06, 0, 0.44],
            [0.89, 0.12, 0.1, 0, 0.45],
            [0.98, 0.1, 0.06, 0, 0.44],
            [0.98, 0, 0, 0, 0.42],
          ],
          8,
          9,
          MAT.ochre,
        );
    },
  },
  // 4 the archer: a great bow, tilted so that it is seen from above, a quiver with pale feathers
  4: {
    man: { arms: 'front', plates: false, head: 'bare' },
    gear: (m) => {
      const bow = Array.from({ length: 9 }, (_, k) => {
        const a = (k - 4) / 4;
        return [a * 0.72, 1 + a * 0.42, 0.62 - a * a * 0.34 + (abs(a) > 0.9 ? 0.05 : 0), 0.034 - abs(a) * 0.016];
      });
      m.tube(bow, 4, 9, MAT.straw);
      for (const e of [bow[0], bow[8]]) {
        const o = m.v.length;
        m.tube(
          [
            [e[0], e[1], e[2], 0.007],
            [0, 1, 0.27, 0.007],
          ],
          3,
          9,
          MAT.blank,
        );
        for (let k = o + 4 * 8; k < m.v.length; k += 8) m.v[k + 6] = 12; // this end of the string is drawn back
      }
      return m
        .tube(
          [
            [0, 1, 0.25, 0.012],
            [0, 1, 0.95, 0.012],
          ],
          3,
          12,
          MAT.wood,
        )
        .loft(
          [
            [0.98, 0, 0, 0, 0.98],
            [1, 0.03, 0.06, 0, 0.98],
            [1.02, 0, 0, 0, 0.98],
          ],
          4,
          12,
          MAT.blade,
        )
        .tube(
          [
            [0.12, 0.62, -0.2, 0.07],
            [-0.12, 1.12, -0.24, 0.085],
          ],
          6,
          0,
          MAT.black,
        )
        .tube(
          [
            [-0.11, 1.1, -0.24, 0.06],
            [-0.18, 1.27, -0.25, 0.1],
            [-0.19, 1.3, -0.25, 0],
          ],
          6,
          0,
          MAT.blank,
        );
    },
  },
  // 5 the sweeper: a broom as wide as he is tall
  5: {
    man: { arms: 'front', plates: false, head: 'cloth' },
    gear: (m) =>
      m
        .tube(
          [
            [0.16, 1.28, 0.02, 0.024],
            [0, 0.4, 0.84, 0.024],
          ],
          5,
          9,
          MAT.wood,
        )
        .net(
          [
            [
              [-0.78, 0.02, 1.12],
              [0, 0.03, 1.28],
              [0.78, 0.02, 1.12],
            ],
            [
              [-0.5, 0.24, 0.98],
              [0, 0.3, 1],
              [0.5, 0.24, 0.98],
            ],
            [
              [-0.16, 0.48, 0.78],
              [0, 0.52, 0.76],
              [0.16, 0.48, 0.78],
            ],
          ],
          9,
          MAT.straw,
        )
        .net(
          [
            [
              [0.78, 0.01, 1.04],
              [0, 0.01, 1.1],
              [-0.78, 0.01, 1.04],
            ],
            [
              [0.16, 0.44, 0.7],
              [0, 0.44, 0.68],
              [-0.16, 0.44, 0.7],
            ],
          ],
          9,
          MAT.straw,
        )
        .loft(
          [
            [0.43, 0.17, 0.05, 0, 0.8],
            [0.5, 0.17, 0.05, 0, 0.76],
          ],
          6,
          9,
          MAT.black,
        ),
  },
  // 6 the water carrier: two buckets on a pole across the shoulders
  6: {
    man: { arms: 'up', plates: false, head: 'bare' },
    gear: (m) => {
      m.tube(
        [
          [-1, 1.1, 0.02, 0.022],
          [-0.5, 1.2, 0.02, 0.03],
          [0, 1.22, 0.02, 0.034],
          [0.5, 1.2, 0.02, 0.03],
          [1, 1.1, 0.02, 0.022],
        ],
        5,
        9,
        MAT.straw,
      );
      for (const s of [-1, 1])
        m.tube(
          [
            [s * 0.95, 1.1, 0.02, 0.008],
            [s * 0.95, 0.72, 0.02, 0.008],
          ],
          3,
          9,
          MAT.black,
        )
          .loft(
            [
              [0.34, 0.2, 0.2, s * 0.95, 0.02],
              [0.72, 0.28, 0.28, s * 0.95, 0.02],
              [0.72, 0.24, 0.24, s * 0.95, 0.02],
            ],
            9,
            9,
            MAT.wood,
          )
          .loft(
            [
              [0.66, 0.255, 0.255, s * 0.95, 0.02],
              [0.67, 0, 0, s * 0.95, 0.02],
            ],
            9,
            9,
            MAT.water,
          );
      return m;
    },
  },
  // 7 the drummer: a drum as big as himself in front of the belly
  7: {
    man: { arms: 'front', stout: 1.15, plates: false, head: 'cap' },
    gear: (m) => {
      m.loft(
        [
          [0.4, 0.3, 0.3, 0, 0.66],
          [0.52, 0.44, 0.44, 0, 0.66],
          [0.68, 0.485, 0.485, 0, 0.66],
          [0.84, 0.44, 0.44, 0, 0.66],
          [0.93, 0.4, 0.4, 0, 0.66],
        ],
        14,
        0,
        MAT.drum,
      ).loft(
        [
          [0.93, 0.405, 0.405, 0, 0.66],
          [0.945, 0.36, 0.36, 0, 0.66],
          [0.95, 0, 0, 0, 0.66],
        ],
        14,
        0,
        MAT.cloth,
      );
      for (const s of [-1, 1])
        m.tube(
          [
            [s * 0.17, 0.86, 0.3, 0.02],
            [s * 0.12, 1.02, 0.66, 0.018],
            [s * 0.12, 1.02, 0.7, 0.04],
            [s * 0.12, 1.02, 0.76, 0],
          ],
          5,
          s < 0 ? 3 : 4,
          MAT.wood,
        );
      return m;
    },
  },
  // 9 the jar carrier: a round jar over the head, with a fuse
  9: {
    man: { arms: 'up', plates: false, head: 'bare' },
    gear: (m) =>
      m
        .loft(
          [
            [1.5, 0.16, 0.16],
            [1.56, 0.3, 0.3],
            [1.74, 0.43, 0.43],
            [1.92, 0.4, 0.4],
            [2.06, 0.22, 0.22],
            [2.1, 0.15, 0.15],
            [2.16, 0.19, 0.19],
            [2.17, 0.14, 0.14],
            [2.15, 0, 0],
          ],
          13,
          0,
          MAT.jar,
        )
        .tube(
          [
            [0.02, 2.12, 0, 0.03],
            [0.05, 2.28, 0.02, 0.026],
            [0.02, 2.38, 0.05, 0.045],
            [0.02, 2.44, 0.05, 0],
          ],
          5,
          0,
          MAT.fuse,
        ),
  },
  // 10 the standard bearer: a flag that is seen over the crowd
  10: {
    man: { stout: 1.05, head: 'cap' },
    gear: (m) => {
      m.tube(
        [
          [0.3, 0.05, 0.1, 0.03],
          [0.3, 2.62, 0.1, 0.024],
        ],
        5,
        9,
        MAT.wood,
      ).loft(
        [
          [2.6, 0.02, 0.02, 0.3, 0.1],
          [2.68, 0.06, 0.06, 0.3, 0.1],
          [2.82, 0, 0, 0.3, 0.1],
        ],
        5,
        9,
        MAT.ochre,
      );
      const rows = (r) =>
        [1.62, 1.9, 2.2, 2.52].map((y) => {
          const l = [0, -0.25, -0.5, -0.75, -1, -1.25].map((z) => [0.3, y - z * z * 0.06, 0.08 + z]);
          return r ? l.reverse() : l;
        });
      return m.net(rows(true), 9, MAT.flag).net(rows(false), 9, MAT.flag);
    },
  },
};
// 8 the rider: lance and white horse. The man is built as usual and then lifted into the saddle.
function riderMesh(lo) {
  const m = clayMan({ lo, legs: false, head: 'cap' }),
    H = MAT.horse,
    sg = lo ? 6 : 9;
  for (const s of [-1, 1])
    m.tube(
      [
        [s * 0.12, 0.42, 0.04, 0.1],
        [s * 0.27, 0.2, 0.14, 0.085],
        [s * 0.29, -0.12, 0.08, 0.06],
        [s * 0.29, -0.16, 0.22, 0.045],
      ],
      5,
      0,
      MAT.black,
    );
  m.tube(
    [
      [0.36, 0.86, -0.7, 0.02],
      [0.36, 0.86, 1.35, 0.024],
    ],
    5,
    9,
    MAT.wood,
  ).tube(
    [
      [0.36, 0.86, 1.33, 0.05],
      [0.36, 0.86, 1.42, 0.06],
      [0.36, 0.86, 1.72, 0],
    ],
    5,
    9,
    MAT.blade,
  );
  for (let k = 0; k < m.v.length; k += 8) m.v[k + 1] += 0.72;
  m.tube(
    [
      [0, 0.8, -0.78, 0],
      [0, 0.82, -0.74, 0.16],
      [0, 0.82, -0.52, 0.27],
      [0, 0.78, 0, 0.25],
      [0, 0.8, 0.4, 0.26],
      [0, 0.88, 0.62, 0.2],
    ],
    sg,
    10,
    H,
  )
    .tube(
      [
        [0, 0.82, 0.45, 0.24],
        [0, 1.08, 0.68, 0.17],
        [0, 1.36, 0.82, 0.125],
        [0, 1.5, 0.84, 0.1],
      ],
      sg - 1,
      10,
      H,
    )
    .tube(
      [
        [0, 1.52, 0.72, 0.06],
        [0, 1.47, 0.86, 0.125],
        [0, 1.33, 1.06, 0.085],
        [0, 1.24, 1.18, 0.075],
        [0, 1.2, 1.24, 0],
      ],
      sg - 1,
      10,
      H,
    )
    .tube(
      [
        [0, 1.62, 0.78, 0.03],
        [0, 1.52, 0.66, 0.055],
        [0, 1.28, 0.58, 0.06],
        [0, 1.04, 0.4, 0.03],
      ],
      4,
      10,
      MAT.hair,
    ) // mane
    .tube(
      [
        [0, 0.92, -0.72, 0.03],
        [0, 0.86, -0.95, 0.075],
        [0, 0.5, -1.06, 0.065],
        [0, 0.26, -1.04, 0],
      ],
      5,
      14,
      MAT.hair,
    )
    .loft(
      [
        [0.62, 0.275, 0.3, 0, -0.02],
        [0.9, 0.27, 0.3, 0, -0.02],
        [1.06, 0.13, 0.28, 0, -0.02],
        [1.08, 0, 0, 0, -0.02],
      ],
      10,
      10,
      MAT.sash,
    );
  for (const s of [-1, 1])
    m.tube(
      [
        [s * 0.06, 1.55, 0.78, 0.035],
        [s * 0.075, 1.68, 0.78, 0],
      ],
      4,
      10,
      H,
    );
  for (const [x, z, p] of [
    [-0.13, 0.46, 11],
    [0.13, -0.58, 11],
    [0.13, 0.46, 13],
    [-0.13, -0.58, 13],
  ])
    m.tube(
      [
        [x, 0.78, z, 0.115],
        [x, 0.44, z + 0.02, 0.058],
        [x, 0.12, z, 0.042],
      ],
      5,
      p,
      H,
    ).tube(
      [
        [x, 0.12, z, 0.045],
        [x, 0, z + 0.03, 0.07],
      ],
      5,
      p,
      MAT.black,
    );
  return m.done(iArmy);
}
for (const t in kindGear) {
  const k = kindGear[t],
    make = (lo) => k.gear(clayMan({ ...k.man, lo })).done(iArmy);
  figures[t] = { near: make(false), far: make(true) };
}
figures[8] = { near: riderMesh(false), far: riderMesh(true) };
// 11 the captain: broad, armour of bone, a red crest, a black cloak, a glaive longer than he is tall, and on a pole on his back the lantern by which everybody
// finds him, his own men too. Painted by `captain` in soldiers/figure-paint.js, where he is also made taller
function captainMesh(lo) {
  const m = clayMan({ lo, stout: 1.3, head: 'cap' }),
    n = lo ? 6 : 10;
  for (const s of [-1, 1])
    m.loft(
      [
        [0.8, 0.19, 0.23, s * 0.39, 0],
        [0.84, 0.2, 0.24, s * 0.39, 0],
      ],
      n,
      0,
      MAT.sash,
    )
      .loft(
        [
          [0.84, 0.19, 0.22, s * 0.39, 0],
          [1, 0.17, 0.19, s * 0.32, 0],
          [1.12, 0.06, 0.09, s * 0.23, 0],
        ],
        n,
        0,
        MAT.plates,
      )
      .spike([s * 0.1, 1.42, 0.06], [s * 0.4, 1.72, 0.02], 0.05, 5, MAT.sash); // horns of the helmet
  // the crest: a fan from front to back
  const fan = [-1.35, -0.85, -0.35, 0.15, 0.6].map((a) => [Math.sin(a), Math.cos(a)]);
  for (const x of [0.05, -0.05]) {
    const rows = fan.map(([z, y]) => [
      [x, 1.36 + y * 0.12, z * 0.14],
      [x * 1.6, 1.42 + y * 0.62, z * 0.72 - 0.08],
    ]);
    m.net(x > 0 ? rows : rows.map((r) => r.slice().reverse()), 5, MAT.red);
  }
  // the cloak
  const cloak = (k, xs) => [
    xs.map((x) => [x * 0.55, 1.06, -0.2 - k]),
    xs.map((x) => [x * 0.8, 0.62, -0.36 + x * x * 0.2 - k]),
    xs.map((x) => [x, 0.1, -0.62 + x * x * 0.3 - k]),
  ];
  const X = lo ? [-0.46, 0, 0.46] : [-0.46, -0.23, 0, 0.23, 0.46];
  m.net(cloak(0, X), 8, MAT.black).net(cloak(0.03, [...X].reverse()), 8, MAT.black);
  m.net([cloak(-0.01, [...X].reverse())[2], cloak(-0.01, [...X].reverse())[2].map(([x, y, z]) => [x * 0.98, y + 0.09, z + 0.02])], 8, MAT.sash);
  // the lantern: a pole up his back, a short arm to the side, round red paper under it
  const [lx, ly, lz] = CAPTAIN_LAMP;
  m.tube(
    [
      [0, 0.72, -0.27, 0.028],
      [0, ly + 0.42, lz, 0.022],
      [lx * 0.55, ly + 0.5, lz, 0.02],
      [lx, ly + 0.36, lz, 0.012],
    ],
    5,
    0,
    MAT.black,
  )
    .loft(
      [-1, -0.72, -0.25, 0.25, 0.72, 1].map((y) => [ly + y * 0.3, 0.27 * Math.sqrt(1.04 - y * y), 0.27 * Math.sqrt(1.04 - y * y), lx, lz]),
      n,
      0,
      MAT.lantern,
    )
    .tube(
      [
        [lx, ly - 0.3, lz, 0.03],
        [lx, ly - 0.55, lz, 0.004],
      ],
      4,
      0,
      MAT.red,
    );
  // the glaive
  m.tube(
    [
      [0.38, -0.05, 0.24, 0.036],
      [0.38, 2.0, 0.24, 0.034],
    ],
    5,
    6,
    MAT.black,
  )
    .loft(
      [
        [1.86, 0.075, 0.075, 0.38, 0.24],
        [1.96, 0.085, 0.085, 0.38, 0.24],
      ],
      6,
      6,
      MAT.sash,
    )
    .spike([0.38, 1.86, 0.2], [0.38, 1.5, 0.08], 0.075, 5, MAT.red);
  const blade = (x) =>
    [
      [1.94, 0.17, 0.31],
      [2.04, 0.1, 0.44],
      [2.2, 0.14, 0.62],
      [2.5, 0.2, 0.75],
      [2.82, 0.32, 0.78],
      [3.16, 0.6, 0.68],
    ].map(([y, a, b]) => [
      [x, y, a],
      [x, y + 0.03, b],
    ]);
  m.net(blade(0.41), 6, MAT.blade).net(
    blade(0.35).map((r) => r.reverse()),
    6,
    MAT.blade,
  );
  return m.done(iArmy);
}
figures[11] = { near: captainMesh(false), far: captainMesh(true) };
