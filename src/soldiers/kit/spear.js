// ───────── kind 0, the spearman. In the locked ranks he holds a shield too (part 9, variant 6: shown only then)
kit[0] = {
  gear: (m, lo) => lockShield(spearOf(m, lo), lo),
  // the simplest shape, for the crowd in the distance
  tiny: (t) => {
    // with the shield of the locked ranks (part 9, variant 6, shown only then)
    const row = (y, k) => [-0.47, 0.47].map((x) => [x, y, 0.42 - k]);
    return t.spear(t.man(), 1.6).net([row(0.03, 0), row(1.3, 0)], 9.6, MAT.wall);
  },
  mat: { wall: 70 },
  paint: {
    70: `vec2 e=vec2(abs(q.x),q.y);float up1=1.33-q.x*q.x*.35;f.d=.95;f.up=.25;float b=max(max(smoothstep(.432,.442,e.x),smoothstep(up1-.05,up1-.04,q.y)),smoothstep(.085,.075,q.y)),r=length(vec2(e.x,q.y-.78));
     f.line=-.9*max(b,pen(abs(r-.285),.026,px))-.7*pen(r,.055,px);`, // the shield of the locked ranks: dark lacquer, a thin pale rim, a ring round the boss
  },
  hands: [[0.3, 1.37, 0.22, 'duo'], [0.3, 0.95, 0.22]],
};
