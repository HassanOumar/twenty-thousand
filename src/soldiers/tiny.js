// ───────── the simplest shape of a soldier, about 30 triangles, for the crowd in the distance (`see` in tools/army.c decides who gets it).
// It keeps the outline, the tone and the one thing that tells the kind apart. Same parts and materials as in soldiers/figures.js, so it moves and is painted like the others.
// Kinds that are always few (rider, drummer, jar, standard) keep their `far` shape.
{
  const man = (head = MAT.face, wide = 1) =>
    new Mesh()
      .loft(
        [
          [0.06, 0.3 * wide, 0.27 * wide],
          [0.68, 0.19 * wide, 0.16 * wide],
        ],
        4,
        8,
        MAT.skirt,
      )
      .loft(
        [
          [0.6, 0.23 * wide, 0.19 * wide],
          [1.12, 0.13 * wide, 0.12 * wide],
        ],
        4,
        0,
        wide > 1.04 || head === MAT.face ? MAT.plates : MAT.robe,
      )
      .loft(
        [
          [1.08, 0.17, 0.17],
          [1.45, 0, 0],
        ],
        4,
        5,
        head,
      );
  const stick = (m, a, b, r, pt, mat) =>
    m.tube(
      [
        [...a, r],
        [...b, r * 0.8],
      ],
      3,
      pt,
      mat,
    );
  const spear = (m, top) =>
    stick(m, [0.3, 0.3, 0.2], [0.3, top, 0.22], 0.025, 6, MAT.wood).loft(
      [
        [top - 0.05, 0.06, 0.06, 0.3, 0.22],
        [top + 0.24, 0, 0, 0.3, 0.22],
      ],
      3,
      6,
      MAT.red,
    );
  const tiny = {
    0: () => {
      // with the shield of the locked ranks (part 9, variant 6, shown only then)
      const row = (y, k) => [-0.47, 0.47].map((x) => [x, y, 0.42 - k]);
      return spear(man(), 1.6).net([row(0.12, 0), row(1.32, 0)], 9.6, MAT.shield);
    },
    1: () =>
      stick(man(MAT.hair), [0.3, 0.9, 0.2], [0.3, 1.78, 0.7], 0.02, 6, MAT.wood).loft(
        [
          [1.3, 0.05, 0.05, 0.3, 0.72],
          [1.48, 0.22, 0.22, 0.3, 0.72],
          [1.68, 0.05, 0.05, 0.3, 0.72],
        ],
        4,
        6,
        MAT.lantern,
      ),
    2: () =>
      stick(man(MAT.plates, 1.22), [0.36, 0.3, 0.22], [0.36, 1.86, 0.22], 0.026, 6, MAT.wood).loft(
        [
          [1.42, 0.03, 0.1, 0.36, 0.36],
          [1.7, 0.03, 0.18, 0.36, 0.42],
          [1.98, 0, 0, 0.36, 0.34],
        ],
        4,
        6,
        MAT.blade,
      ),
    3: () => {
      const row = (y, k) => [-0.42, 0, 0.42].map((x) => [x, y, 0.44 - x * x * 0.32 - k]),
        m = man(MAT.plates, 1.08);
      return m.net([row(0.34, 0), row(1.42, 0)], 9, MAT.shield).net([row(0.34, 0.05).reverse(), row(1.42, 0.05).reverse()], 9, MAT.wood);
    },
    4: () => {
      const m = man(MAT.hair);
      stick(m, [-0.7, 0.62, 0.3], [0, 1, 0.62], 0.03, 9, MAT.straw);
      return stick(m, [0, 1, 0.62], [0.7, 1.4, 0.3], 0.03, 9, MAT.straw);
    },
    5: () => {
      const m = stick(man(MAT.cloth), [0.16, 1.28, 0.02], [0, 0.4, 0.84], 0.024, 9, MAT.wood),
        a = [-0.78, 0.02, 1.12],
        b = [0.78, 0.02, 1.12],
        c = [0.16, 0.5, 0.77],
        d = [-0.16, 0.5, 0.77];
      return m
        .net(
          [
            [a, b],
            [d, c],
          ],
          9,
          MAT.straw,
        )
        .net(
          [
            [b, a],
            [c, d],
          ],
          9,
          MAT.straw,
        );
    },
    6: () => {
      const m = stick(man(MAT.hair), [-1, 1.12, 0.02], [1, 1.12, 0.02], 0.03, 9, MAT.straw);
      for (const s of [-1, 1])
        m.loft(
          [
            [0.34, 0.2, 0.2, s * 0.95, 0.02],
            [0.72, 0.27, 0.27, s * 0.95, 0.02],
          ],
          4,
          9,
          MAT.wood,
        ).loft(
          [
            [0.7, 0.26, 0.26, s * 0.95, 0.02],
            [0.71, 0, 0, s * 0.95, 0.02],
          ],
          4,
          9,
          MAT.water,
        );
      return m;
    },
  };
  for (const t in tiny) {
    const m = tiny[t](),
      p = (k) => m.v.slice(k * 8, k * 8 + 3).join(),
      keep = [];
    // the pointed ends give triangles without any area: leave them out
    for (let k = 0; k < m.i.length; k += 3) {
      const [a, b, c] = m.i.slice(k, k + 3);
      if (p(a) !== p(b) && p(b) !== p(c) && p(a) !== p(c)) keep.push(a, b, c);
    }
    m.i = keep;
    if (figures[t]) figures[t].tiny = m.done(iArmy);
  }
}
// Their paint: the same as that of all the others (soldiers/figure-paint.js), but worked out once for every corner instead of once for every point. All but the
// soldiers round the hero get it: a small triangle covers only a few points, and the graphics chip would paint at least four for each: that made the crowd five times as expensive.
const pCorner = (() => {
  const known = new Set(),
    once = (src) =>
      src.replace(/uniform ((?:highp )?\w+) ([^;]+);/g, (_, type, names) => {
        const l = names.split(',').filter((n) => !known.has(n) && known.add(n));
        return l.length ? `uniform ${type} ${l};` : '';
      }),
    place = once(crowdOnly(actVS))
      .replace(/(flat )?\bout (\w+) ([\w,]+);/g, '$2 $3;')
      .replace('void main()', 'void cornerPlace()'),
    // the window in a giant is cut point by point, see below
    paint = once(actFS.replace('const bool HERO=true;', '').replace(GIANT_OPEN, '').replace('giantOpen(vP,c,key);', ''))
      .replace(/(flat )?\bin (\w+) ([\w,]+);/g, '')
      .replace('out vec4 o;', 'vec4 o;')
      .replace('void main()', 'void cornerPaint()')
      .replace(/\bfwidth\(/g, 'cornerWidth(');
  return prog(
    `${place}
float cornerWidth(float x){return .08;}
${paint}
out vec4 vC;out vec3 vW;void main(){cornerPlace();cornerPaint();vC=o;vW=vP;}`,
    `${GIANT_OPEN}in vec4 vC;in vec3 vW;out vec4 o;void main(){o=vC;if(o.a>2.6)giantOpen(vW,o.rgb,o.a);}`,
    { until: pCrowd, later: true }, // The browser needs 3 to 4 s for it the first time, twice as long as for any other. pCrowd paints the same, only dearer
  );
})();
