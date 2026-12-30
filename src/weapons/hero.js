// ───────── who plays: a maker is a mesh plus eight colours. Small and quick, a straw hat, a keg of powder on the back that the line runs out of, a burning brush in the hand.
//   heroes[id] = { mesh, colours }   id = maker.id; who has none looks like the apprentice
//   colours: [r, g, b, how far the outline stands out] for the materials 30 to 37, see HM. Vermilion belongs to them alone.
//   Poses come from iD (look/draw.js): x arms up (ring closed, night won), y hurt, w runs; dashing is a deep lean.
const HM = { robe: 30, hem: 31, straw: 32, skin: 33, wood: 34, dark: 35, trousers: 36, ember: 37 };
const heroColours = (o = {}) => {
  const c = {
    robe: [0.88, 0.15, 0.06, 1.7],
    hem: [0.62, 0.07, 0.05, 1.7],
    straw: [0.93, 0.75, 0.4, 2.1],
    skin: [0.95, 0.78, 0.62, 1.9],
    wood: [0.52, 0.31, 0.17, 1.35],
    dark: [0.13, 0.1, 0.11, 1.35],
    trousers: [0.2, 0.19, 0.24, 1.6],
    ember: [1.0, 0.55, 0.12, 2.2],
    ...o,
  };
  return new Float32Array(Object.keys(HM).flatMap((k) => c[k]));
};
// o.inst: another list of places than the hero's; o.hat: 'straw' | 'none'; o.keg: false without; o.brush: false without; o.more(m): what else belongs to this maker
function heroMesh(o = {}) {
  const m = new Mesh(),
    M = HM,
    at = m.here();
  m.tube(
    [
      [-0.1, 0.5, 0, 0.1],
      [-0.115, 0.26, 0.01, 0.115],
      [-0.11, 0.11, 0, 0.06],
    ],
    7,
    1,
    M.trousers,
  )
    .tube(
      [
        [-0.11, 0.07, -0.09, 0.03],
        [-0.11, 0.055, 0, 0.066],
        [-0.11, 0.045, 0.12, 0.058],
        [-0.11, 0.05, 0.18, 0.02],
      ],
      6,
      1,
      M.dark,
      0.8,
    )
    .mirror(at);
  // the coat: short, wide, open folds
  m.loft(
    [
      [0.27, 0.4, 0.37],
      [0.3, 0.405, 0.375],
      [0.35, 0.385, 0.355],
    ],
    21,
    8,
    M.hem,
    { folds: 7, deep: 0.03 },
  )
    .loft(
      [
        [0.33, 0.388, 0.358],
        [0.5, 0.3, 0.27],
        [0.7, 0.195, 0.17],
      ],
      21,
      8,
      M.robe,
      { folds: 7, deep: 0.035 },
    )
    .loft(
      [
        [0.66, 0.2, 0.175],
        [0.82, 0.225, 0.185],
        [0.98, 0.2, 0.155],
        [1.07, 0.09, 0.09],
      ],
      12,
      0,
      M.robe,
    )
    .loft(
      [
        [0.655, 0.212, 0.186],
        [0.7, 0.222, 0.194],
        [0.745, 0.21, 0.182],
      ],
      12,
      0,
      M.dark,
    )
    .loft(
      [
        [0.99, 0.13, 0.125],
        [1.05, 0.16, 0.15],
        [1.12, 0.1, 0.1],
      ],
      10,
      0,
      M.hem,
    );
  for (const [pt, s, el, cu] of [
    [3, -1, [0.3, 0.82, 0.03], [0.32, 0.66, 0.14]],
    [4, 1, [0.32, 0.86, 0.08], [0.33, 0.86, 0.28]],
  ]) {
    m.tube(
      [
        [s * 0.16, 1.02, 0, 0.07],
        [s * el[0], el[1], el[2], 0.095],
        [s * cu[0], cu[1], cu[2], 0.13],
      ],
      8,
      pt,
      M.robe,
    ).tube(
      [
        [s * cu[0], cu[1], cu[2] - 0.02, 0.04],
        [s * cu[0], cu[1] - 0.01, cu[2] + 0.07, 0.055],
        [s * cu[0], cu[1], cu[2] + 0.13, 0],
      ],
      6,
      pt,
      M.skin,
    );
  }
  m.loft(
    [
      [1.05, 0.07, 0.07],
      [1.1, 0.118, 0.122, 0, 0.012],
      [1.19, 0.15, 0.155, 0, 0.004],
      [1.29, 0.145, 0.15],
      [1.38, 0.09, 0.09],
      [1.42, 0, 0],
    ],
    11,
    5,
    M.skin,
  );
  if (o.hat !== 'none')
    // straw, a little too big, worn back; its edge hangs unevenly
    m.loft(
      [
        [1.235, 0.47, 0.46, 0, -0.03],
        [1.262, 0.475, 0.465, 0, -0.03],
        [1.33, 0.33, 0.325, 0, -0.03],
        [1.43, 0.17, 0.17, 0, -0.045],
        [1.53, 0.055, 0.055, 0, -0.06],
        [1.56, 0, 0, 0, -0.06],
      ],
      18,
      5,
      M.straw,
      { folds: 3, deep: 0.02 },
    ).loft(
      [
        [1.375, 0.27, 0.265, 0, -0.037],
        [1.4, 0.24, 0.238, 0, -0.04],
        [1.425, 0.2, 0.198, 0, -0.045],
      ],
      18,
      5,
      M.dark,
    );
  // the hair, seen only without the hat (part 5, variant 7): a knot that has come loose, strands in the wind
  m.loft(
    [
      [1.24, 0.165, 0.165, 0, -0.03],
      [1.33, 0.16, 0.165, 0, -0.03],
      [1.42, 0.1, 0.105, 0, -0.03],
      [1.45, 0, 0, 0, -0.03],
    ],
    11,
    5.7,
    M.dark,
  ).loft(
    [
      [1.42, 0.05, 0.05, 0, -0.08],
      [1.49, 0.085, 0.085, 0, -0.09],
      [1.56, 0.05, 0.05, 0, -0.09],
      [1.58, 0, 0, 0, -0.09],
    ],
    8,
    5.7,
    M.dark,
  );
  for (const [x, y, z] of [
    [-0.16, 1.1, -0.42],
    [0.05, 1.02, -0.5],
    [0.22, 1.16, -0.36],
  ])
    m.tube(
      [
        [x * 0.5, 1.34, -0.14, 0.045],
        [x * 0.9, 1.26, -0.28, 0.035],
        [x, y, z, 0.006],
      ],
      5,
      5.7,
      M.dark,
    );
  if (o.keg !== false) {
    // the keg lies across the back
    const ring = (x, r, w, mat) =>
      m.tube(
        [
          [x - w, 0.8, -0.33, r],
          [x + w, 0.8, -0.33, r],
        ],
        10,
        0,
        mat,
      );
    m.tube(
      [
        [-0.23, 0.8, -0.33, 0],
        [-0.23, 0.8, -0.33, 0.135],
        [-0.12, 0.8, -0.33, 0.17],
        [0, 0.8, -0.33, 0.18],
        [0.12, 0.8, -0.33, 0.17],
        [0.23, 0.8, -0.33, 0.135],
        [0.23, 0.8, -0.33, 0],
      ],
      10,
      0,
      M.wood,
    );
    ring(-0.14, 0.178, 0.022, M.dark);
    ring(0.14, 0.178, 0.022, M.dark);
    m.tube(
      [
        [0.05, 0.66, -0.42, 0.045],
        [0.06, 0.5, -0.5, 0.04],
        [0.04, 0.32, -0.54, 0.02],
      ],
      5,
      0,
      M.dark,
    ); // where the powder runs out
  }
  if (o.brush !== false)
    m.tube(
      [
        [0.33, 0.62, 0.12, 0.022],
        [0.33, 0.87, 0.36, 0.026],
        [0.33, 1.2, 0.68, 0.028],
      ],
      6,
      4,
      M.wood,
    )
      .tube(
        [
          [0.33, 1.18, 0.66, 0.045],
          [0.33, 1.26, 0.74, 0.055],
        ],
        7,
        4,
        M.dark,
      )
      .tube(
        [
          [0.33, 1.25, 0.73, 0.052],
          [0.33, 1.33, 0.81, 0.085],
          [0.33, 1.44, 0.91, 0.05],
          [0.33, 1.53, 0.97, 0],
        ],
        8,
        4,
        M.ember,
      );
  if (o.brush !== false)
    // the embers of the fight: three burning sparks on the bristles, each with its flame (part 4, variants 1 to 3; shown one after the other)
    [
      [0.33, 1.47, 0.93],
      [0.26, 1.36, 0.83],
      [0.4, 1.36, 0.85],
    ].forEach(([x, y, z], k) =>
      m.tube(
        [
          [x, y - 0.06, z - 0.01, 0.03],
          [x, y + 0.02, z, 0.09],
          [x + 0.012, y + 0.11, z - 0.01, 0.082],
          [x - 0.015, y + 0.21, z - 0.03, 0.045],
          [x + 0.01, y + 0.32, z - 0.05, 0],
        ],
        6,
        4.1 + k / 10,
        M.ember,
      ),
    );
  // the brushes from the workshop (weapons/brushes.js): part 4, variants 4 to 6; one sees the one he carries (uTool)
  const along = (l, x = 0, y = 0) => [0.33 + x, 0.87 + 0.72 * l + 0.694 * y, 0.36 + 0.694 * l - 0.72 * y],
    rod = (pt, mat, sg, ...p) =>
      m.tube(
        p.map(([l, r, x, y]) => [...along(l, x, y), r]),
        sg,
        pt,
        mat,
      );
  // the long reed: a bamboo pole with knots, a red tassel, and a point as fine as a needle
  rod(4.4, M.straw, 5, [-0.6, 0.02], [0.4, 0.021], [1.32, 0.015]);
  for (const l of [-0.32, 0.06, 0.44, 0.82, 1.12]) rod(4.4, M.dark, 5, [l - 0.014, 0.027], [l + 0.014, 0.027]);
  rod(4.4, M.robe, 5, [1.26, 0.03], [1.22, 0.055, 0.03, -0.06], [1.12, 0.05, 0.07, -0.16], [0.98, 0.01, 0.06, -0.27]);
  rod(4.4, M.dark, 7, [1.29, 0.03], [1.4, 0.062], [1.55, 0.045], [1.78, 0.012], [1.86, 0]);
  // the broom: a rough stick, twigs bound with black cord, that spread out and end each on its own
  rod(4.5, M.wood, 6, [-0.62, 0.03], [0.1, 0.032], [0.62, 0.036]);
  rod(4.5, M.dark, 8, [0.54, 0.05], [0.6, 0.095], [0.72, 0.105], [0.78, 0.085]);
  for (let k = 0; k < 13; k++) {
    const t = k * 2.4,
      r = k ? 0.1 + 0.15 * Math.sqrt(k / 12) : 0,
      [x, y] = [cos(t) * r * 1.25, sin(t) * r * 0.8];
    rod(
      4.5,
      38,
      4,
      [0.7, 0.045, x * 0.25, y * 0.25],
      [0.98, 0.062, x * 0.7, y * 0.7],
      [1.24 - r * 0.35, 0.05, x * 1.1, y * 1.1],
      [1.36 - r * 0.45 + 0.05 * (k % 3), 0, x * 1.3, y * 1.3],
    );
  }
  // the fire brush: short and stout, an iron collar with claws, and bristles that are all flame
  rod(4.6, M.wood, 6, [-0.5, 0.034], [0.36, 0.04]);
  rod(4.6, M.dark, 8, [0.3, 0.05], [0.36, 0.1], [0.44, 0.125], [0.47, 0.1]);
  for (let k = 0; k < 4; k++)
    rod(
      4.6,
      M.dark,
      4,
      [0.4, 0.022, cos(k * 1.571) * 0.1, sin(k * 1.571) * 0.1],
      [0.58, 0.02, cos(k * 1.571) * 0.165, sin(k * 1.571) * 0.165],
      [0.7, 0, cos(k * 1.571) * 0.13, sin(k * 1.571) * 0.13],
    );
  rod(4.6, M.ember, 9, [0.42, 0.07], [0.56, 0.135], [0.74, 0.14], [0.94, 0.09], [1.18, 0]);
  for (let k = 0; k < 3; k++)
    rod(
      4.6,
      M.ember,
      6,
      [0.5, 0.05, cos(k * 2.1) * 0.08, sin(k * 2.1) * 0.08],
      [0.72, 0.075, cos(k * 2.1) * 0.13, sin(k * 2.1) * 0.13],
      [0.98, 0, cos(k * 2.1) * 0.15, sin(k * 2.1) * 0.15],
    );
  o.more?.(m, M);
  return m.done(o.inst || iHero);
}
const heroes = { apprentice: { mesh: heroMesh(), colours: heroColours() } };
const heroLook = () => heroes[maker.id] || heroes.apprentice;
// what the body says: arms up after a ring, for good after a won night; bent when hit
const heroPose = { up: 0, hurt: 0, blow: null, down: 0 }; // blow, down: look/fight.js
on('ringblast', (b) => b.soft || (heroPose.up = 1));
on('reset', () => (heroPose.up = heroPose.hurt = 0));
on('step', (dt) => {
  heroPose.up = winT >= 0 ? min(1, heroPose.up + dt * 3) : max(0, heroPose.up - dt * 1.7);
  heroPose.hurt = max(0, heroPose.hurt - dt * 2.2, hero.fl > 0.6 ? 0.8 : 0);
});
