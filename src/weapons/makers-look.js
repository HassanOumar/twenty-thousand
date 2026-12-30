// ───────── how the other four makers look. Same coat and red as the apprentice, but another outline from above:
// the drummer a round drum, the flyer two paper wings, the twins two buns and no hat, the dancer a dragon's head on top.
// heroMesh, heroColours, heroes: weapons/hero.js
{
  // hair instead of the hat
  const hair = (m, M) =>
    m.loft(
      [
        [1.2, 0.162, 0.165, 0, -0.02],
        [1.31, 0.165, 0.168, 0, -0.03],
        [1.4, 0.11, 0.11, 0, -0.035],
        [1.44, 0, 0, 0, -0.04],
      ],
      11,
      5,
      M.dark,
    );
  heroes.drummer = {
    mesh: heroMesh({
      hat: 'none',
      keg: false,
      brush: false,
      more(m, M) {
        hair(m, M);
        // a band round the forehead, its ends fly behind
        m.loft([[1.235, 0.172, 0.176, 0, -0.012], [1.29, 0.174, 0.178, 0, -0.016]], 12, 5, M.straw)
          .tube([[0.03, 1.27, -0.18, 0.035], [0.1, 1.2, -0.36, 0.04], [0.06, 1.12, -0.5, 0.01]], 4, 5, M.straw)
          .tube([[-0.03, 1.27, -0.18, 0.035], [-0.12, 1.22, -0.33, 0.04], [-0.14, 1.12, -0.45, 0.01]], 4, 5, M.straw);
        // the drum hangs in front of the belly, its skin looks up: a pale disc with a red middle
        const D = (y, r) => [y, r, r, 0, 0.42];
        m.loft([D(0.52, 0), D(0.52, 0.26), D(0.6, 0.335), D(0.7, 0.345), D(0.8, 0.3)], 16, 0, M.wood)
          .loft([D(0.78, 0.315), D(0.83, 0.315), D(0.84, 0.27)], 16, 0, M.dark)
          .loft([D(0.835, 0.285), D(0.845, 0.12)], 16, 0, M.straw)
          .loft([D(0.846, 0.125), D(0.85, 0)], 12, 0, M.robe);
        // a stick in each hand
        for (const [pt, s] of [[3, -1], [4, 1]])
          m.tube([[s * 0.33, 0.78, 0.2, 0.024], [s * 0.2, 1.05, 0.5, 0.026]], 5, pt, M.wood).tube([[s * 0.2, 1.04, 0.49, 0.05], [s * 0.18, 1.1, 0.55, 0.055], [s * 0.17, 1.13, 0.58, 0]], 6, pt, M.straw);
      },
    }),
    colours: heroColours(),
  };
  heroes.flyer = {
    mesh: heroMesh({
      hat: 'none',
      keg: false,
      more(m, M) {
        hair(m, M);
        // round glasses pushed up, a long feather
        m.tube([[-0.07, 1.4, 0.1, 0.045], [-0.07, 1.41, 0.14, 0.05]], 7, 5, M.straw)
          .tube([[0.07, 1.4, 0.1, 0.045], [0.07, 1.41, 0.14, 0.05]], 7, 5, M.straw)
          .tube([[0.08, 1.36, -0.1, 0.02], [0.14, 1.62, -0.3, 0.05], [0.16, 1.66, -0.52, 0]], 5, 5, M.robe);
        // the wings: paper over bamboo, almost flat, wider than the arms
        for (const s of [-1, 1]) {
          const a = [s * 0.1, 1.02, -0.12],
            b = [s * 0.62, 1.14, 0.1],
            c = [s * 1.18, 1.05, -0.3],
            d = [s * 0.72, 0.96, -0.52],
            e = [s * 0.14, 0.88, -0.62];
          const both = (p, q, r, t, col) => m.quad(p, q, r, t, col).quad(t, r, q, p, col);
          both(a, b, d, e, M.straw);
          both(b, c, d, d, M.hem);
          for (const [p, q] of [[a, b], [b, c], [a, c], [a, d], [a, e]]) m.tube([[...p, 0.026], [...q, 0.014]], 4, 0, M.dark);
        }
        // a tail of cloth
        m.tube([[0, 0.8, -0.3, 0.03], [0.06, 0.62, -0.62, 0.05], [-0.04, 0.5, -0.9, 0.02]], 5, 0, M.hem);
      },
    }),
    colours: heroColours({ straw: [0.97, 0.88, 0.66, 2.0] }),
  };
  heroes.twins = {
    mesh: heroMesh({
      hat: 'none',
      more(m, M) {
        hair(m, M);
        // two buns with ribbons
        for (const s of [-1, 1])
          m.tube([[s * 0.13, 1.36, -0.03, 0.07], [s * 0.2, 1.45, -0.04, 0.115], [s * 0.24, 1.53, -0.04, 0.05]], 8, 5, M.dark)
            .tube([[s * 0.14, 1.375, -0.03, 0.095], [s * 0.16, 1.4, -0.03, 0.098]], 8, 5, M.straw)
            .tube([[s * 0.2, 1.38, -0.1, 0.03], [s * 0.34, 1.26, -0.26, 0.045], [s * 0.36, 1.12, -0.3, 0.01]], 4, 5, M.straw);
      },
    }),
    colours: heroColours({ straw: [0.98, 0.82, 0.3, 2.0] }),
  };
  heroes.dancer = {
    mesh: heroMesh({
      hat: 'none',
      keg: false,
      brush: false,
      more(m, M) {
        // the head of a dragon worn like a hood: a long gold snout, horns, a mane that streams behind
        m.loft([[1.2, 0.25, 0.27, 0, 0.02], [1.34, 0.27, 0.3, 0, 0.02], [1.47, 0.2, 0.24, 0, 0.0], [1.54, 0, 0, 0, -0.02]], 11, 5, M.robe)
          .tube([[0, 1.36, 0.16, 0.2], [0, 1.33, 0.42, 0.15], [0, 1.33, 0.58, 0.13], [0, 1.33, 0.64, 0]], 9, 5, M.straw)
          .tube([[0, 1.2, 0.24, 0.13], [0, 1.16, 0.48, 0.09], [0, 1.17, 0.55, 0]], 7, 5, M.hem);
        for (const s of [-1, 1]) {
          m.spike([s * 0.13, 1.45, -0.02], [s * 0.36, 1.78, -0.32], 0.05, 5, M.straw)
            .spike([s * 0.2, 1.4, -0.08], [s * 0.52, 1.46, -0.26], 0.06, 5, M.straw)
            .tube([[s * 0.13, 1.47, 0.17, 0.02], [s * 0.14, 1.5, 0.2, 0.06], [s * 0.145, 1.52, 0.23, 0.02]], 7, 5, M.ember)
            .spike([s * 0.08, 1.35, 0.55], [s * 0.42, 1.42, 0.62], 0.02, 5, M.straw);
          for (let k = 0; k < 3; k++) m.spike([s * (0.05 + k * 0.08), 1.44 - k * 0.07, -0.14], [s * (0.1 + k * 0.17), 1.32 - k * 0.12, -0.62 + k * 0.06], 0.075, 5, k % 2 ? M.ember : M.straw);
        }
        // sticks that carry the body of the dragon
        for (const [pt, s] of [[3, -1], [4, 1]]) m.tube([[s * 0.33, 0.55, 0.1, 0.024], [s * 0.35, 1.32, 0.3, 0.024]], 5, pt, M.wood);
      },
    }),
    colours: heroColours({ straw: [0.96, 0.72, 0.2, 2.1] }),
  };
}
