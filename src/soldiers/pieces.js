// ───────── jade blades, and the pieces that clay soldiers break into
// a jade blade: a thin crescent that flies with its curve in front
const mB = (() => {
  const m = new Mesh(),
    at = (t, k, y) => {
      const a = t * 1.9,
        r = 0.72 - 0.27 * k * Math.pow(1 - t * t, 0.75);
      return [sin(a) * r, y * (1 - t * t), cos(a) * r];
    },
    T = Array.from({ length: 15 }, (_, k) => k / 7 - 1),
    rows = [0, 0.45, 1].map((k) => T.map((t) => at(t, k, k === 0.45 ? 0.07 : 0)));
  m.net(rows, 0, 5).net(
    rows.map((r) => [...r].reverse()),
    0,
    5,
  );
  return m.done(iBlade);
})();
// Broken pottery: curved pieces with thickness, painted outside, bare clay (22) inside and where they broke.
// `rows` is the outer face, `into` the middle that the thickness goes towards
Mesh.prototype.sherd = function (rows, th, pt, m, into = [0, 0, 0]) {
  const inner = rows.map((r) =>
      r.map((p) => {
        const d = norm([into[0] - p[0], 0, into[2] - p[2]]);
        return [p[0] + d[0] * th, p[1], p[2] + d[2] * th];
      }),
    ),
    J = rows.length - 1,
    N = rows[0].length - 1;
  this.net(rows, pt, m).net(
    inner.map((r) => [...r].reverse()),
    pt,
    22,
  );
  const edge = (a, b) => this.net([a, b], pt, 22);
  edge(inner[0], rows[0]);
  edge(rows[J], inner[J]);
  edge(
    rows.map((r) => r[0]),
    inner.map((r) => r[0]),
  );
  edge(
    inner.map((r) => r[N]),
    rows.map((r) => r[N]),
  );
  return this;
};
// two kinds in one mesh (part 1 and 2, see SHARD): a piece of the armoured body, or the head with its topknot
const mBust = new Mesh()
  .sherd(
    [-0.3, -0.08, 0.14, 0.31].map((y, j) =>
      [-1.35, -0.7, 0, 0.75, 1.4].map((a, k) => [
        sin(a) * 0.25,
        y + [0.04, -0.06, 0.05, -0.05, 0.03][(k + j) % 5] * (j % 3 ? 0.3 : 1),
        cos(a) * 0.21,
      ]),
    ),
    0.055,
    1,
    11,
  )
  .loft(
    [
      [-0.2, 0.085, 0.085],
      [-0.13, 0.13, 0.135],
      [-0.02, 0.15, 0.155],
      [0.1, 0.135, 0.14],
      [0.17, 0.08, 0.08],
      [0.2, 0, 0],
    ],
    8,
    2,
    12,
  )
  .loft(
    [
      [-0.2, 0, 0],
      [-0.2, 0.085, 0.085],
    ],
    8,
    2,
    22,
  )
  .loft(
    [
      [0.13, 0.05, 0.05, 0.03, -0.03],
      [0.24, 0.07, 0.07, 0.035, -0.035],
      [0.3, 0, 0, 0.035, -0.035],
    ],
    6,
    2,
    13,
  )
  .done(iBust);
const mChip = new Mesh()
  .sherd(
    [
      [
        [-0.15, -0.09, 0.05],
        [0.02, -0.12, 0.09],
        [0.16, -0.06, 0.03],
      ],
      [
        [-0.07, 0.1, 0.06],
        [0.02, 0.13, 0.085],
        [0.09, 0.09, 0.05],
      ],
    ],
    0.05,
    1,
    1,
    [0, 0, -0.2],
  )
  .done(iChip);
