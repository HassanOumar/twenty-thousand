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
      MAT.blade, // the point catches the light, also from afar
    );
  const t = { man, stick, spear };
  for (const k in kit) {
    if (!kit[k].tiny) continue;
    const m = kit[k].tiny(t),
      p = (k) => m.v.slice(k * 8, k * 8 + 3).join(),
      keep = [];
    // the pointed ends give triangles without any area: leave them out
    for (let k = 0; k < m.i.length; k += 3) {
      const [a, b, c] = m.i.slice(k, k + 3);
      if (p(a) !== p(b) && p(b) !== p(c) && p(a) !== p(c)) keep.push(a, b, c);
    }
    m.i = keep;
    figures[k].tiny = m.done(iArmy);
  }
}
// Their paint: the same as that of all the others (soldiers/figure-paint.js), but worked out once for every corner instead of once for every point. All but the
// soldiers round the hero get it: a small triangle covers only a few points, and the graphics chip would paint at least four for each: that made the crowd five times as expensive.
const byCorner = (own, until, later) => {
  const known = new Set(),
    once = (src) =>
      src.replace(/uniform ((?:highp )?\w+) ([^;]+);/g, (_, type, names) => {
        const l = names.split(',').filter((n) => !known.has(n) && known.add(n));
        return l.length ? `uniform ${type} ${l};` : '';
      }),
    place = once(own(crowdOnly(actVS)))
      .replace(/(flat )?\bout (\w+) ([\w,]+);/g, '$2 $3;')
      .replace('void main()', 'void cornerPlace()'),
    // the window in a giant is cut point by point, see below
    paint = once(own(actFS).replace('const bool HERO=true;', '').replace(GIANT_OPEN, '').replace('giantOpen(vP,c,key);', ''))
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
    { until, later }, // the browser needs several seconds for it the first time. Until then another one paints the same, only dearer
  );
};
const pSpearFar = byCorner(spearmen, pSpear, 4),
  pCorner = byCorner((src) => src, pCrowd, 7);
