// ───────── kind 11, the captain: broad, armour of bone, horns and a red crest, a black cloak with a golden ring, a glaive longer than he is tall, and on a pole on his back
// the lantern by which everybody finds him, his own men too. Painted by `captain` in soldiers/figure-paint.js (black and gold is what he has as his own material: `line` = gold),
// where he is also made taller. Part 12 are the cloak and the plates on his shoulders: they move only here.
// What he does: `b` the glaive is over his shoulder, `c` he draws it back a little more, `d` it has come down, `k` he is tired, on one knee; `r` nothing of it: the blade points at the hero
const CAPTAIN_DOES = `float dn=smoothstep(.90,.985,ac),b=smoothstep(.03,.40,ac)*(1.-dn),c=smoothstep(.70,.89,ac)*(1.-dn),d=dn*(1.-smoothstep(1.,1.5,ac)),k=smoothstep(.0,.3,iD.y),g=smoothstep(0.,.06,ac)*smoothstep(.2,.06,ac);b*=1.-k;c*=1.-k;d*=1.-k;float r=(1.-b-d)*(1.-k),h=(.035+.05*g+.03*b+.03*c+.13*d+.02*w)*(1.-k);`;
kit[11] = {
  stout: 1.3,
  mesh(lo) {
    const m = without(clayMan({ lo, stout: 1.3, head: 'cap' }), 3.3, 4.3, 8),
      n = lo ? 4 : 6;
    for (const s of [-1, 1]) {
      // two roofs of bone over the shoulder, each with a golden hem (part 12: `roofs`)
      const roof = (y, x, a, h) => {
          const hem = [[y, a, a * 1.16, s * x], [y + 0.035, a * 1.01, a * 1.17, s * x]]; // prettier-ignore
          m.loft([[y + h * 0.7, 0, 0, s * (x - 0.05)], hem[0]], n, 12, MAT.black).loft(hem, n, 12, MAT.sash).loft([hem[1], [y + h * 0.6, a * 0.8, a * 0.92, s * (x - 0.03)], [y + h, a * 0.3, a * 0.4, s * (x - 0.1)], [y + h + 0.01, 0, 0, s * (x - 0.1)]], n, 12, MAT.plates); // prettier-ignore
        };
      roof(0.79, 0.37, 0.185, 0.24);
      if (!lo) roof(0.93, 0.31, 0.155, 0.2);
      // the horns: they grow out of the helmet over his brows
      const horn = [[1.33, 0.12, 0.034], [1.4, 0.19, 0.036], [1.52, 0.225, 0.028], [1.68, 0.2, 0]]; // prettier-ignore
      mane(m, (lo ? [horn[0], horn[2], horn[3]] : horn).map(([y, z, a]) => [y, z, a, a]), lo ? 3 : 5, 5, MAT.sash, s * 0.085, s * 0.62);
    }
    // the crest: a comb of red hair along the middle of the helmet, short over the brow, long and falling back behind; under it a golden rail
    const comb = [[0.62, 0.42], [0.25, 0.56], [-0.2, 0.62], [-0.65, 0.66], [-1.15, 0.68], [-1.65, 0.6]].filter((_, k) => !lo || k % 2 === 0 || k === 5); // prettier-ignore
    for (const s of [-1, 1]) {
      const rows = comb.map(([a, r]) => [[0.045, 0.13], [0.06, r * 0.72], [0, r]].map(([x, l]) => [s * x, 1.3 + cos(a) * l * 1.05, sin(a) * l - 0.02])); // prettier-ignore
      m.net(s < 0 ? rows : rows.map((q) => q.reverse()), 5, MAT.red);
    }
    if (!lo) mane(m, [0.75, 0.3, -0.3, -0.9, -1.5].map((a) => [1.3 + cos(a) * 0.17, sin(a) * 0.175 - 0.015, 0.056, 0.03]).reverse(), 4, 5, MAT.sash); // prettier-ignore
    // skirt, and over it plates of bone, one on each hip and one in front
    m.loft([[0.3, 0.38, 0.345], [0.48, 0.32, 0.28], [0.7, 0.24, 0.2]], lo ? 6 : 10, 8, MAT.tasset, lo ? {} : { folds: 5, deep: 0.035 }); // prettier-ignore
    if (!lo) {
      const at = m.here();
      m.loft([[0.3, 0.375, 0.34], [0.5, 0.2, 0.17]], 10, 8, MAT.black, { folds: 5, deep: 0.035 }).inside(at); // prettier-ignore
      for (const [a, wide, low] of [[0, 0.3, 0.37], [1.35, 0.42, 0.39], [-1.35, 0.42, 0.39]]) // prettier-ignore
        m.loft([[low, 0.4, 0.37], [0.72, 0.265, 0.23]], 3, 8, MAT.plates, { arc: [a - wide, a + wide] }); // prettier-ignore
    }
    // the cloak hangs from both shoulders, bent round him, in three folds; the edge at the bottom is closed
    const X = lo ? [-1, 0, 1] : [-1, -0.72, -0.36, 0, 0.36, 0.72, 1],
      Y = lo ? [1.05, 0.6, 0.08] : [1.07, 0.98, 0.7, 0.36, 0.05],
      cloak = (k, xs) => Y.map((y) => xs.map((x) => { const t = 1.07 - y, a = 0.24 + 0.26 * t; return [x * a, y - (t < 0.1 ? x * x * 0.03 : 0), -0.2 - 0.27 * t + x * x * (0.13 + 0.1 * t) - (t < 0.1 ? 0 : 0.03) - k - (lo ? 0 : 0.055 * t * cos(x * 8.7))]; })), // prettier-ignore
      out = cloak(0.025, [...X].reverse()),
      inn = cloak(0, X);
    m.net(out, 12, MAT.cloak).net(inn, 12, MAT.cloak).net([inn[Y.length - 1].slice().reverse(), out[Y.length - 1]], 12, MAT.cloak); // prettier-ignore
    if (!lo) m.tube([[-0.27, 1.02, -0.05, 0], [-0.23, 1.055, -0.12, 0.042], [0, 1.09, -0.2, 0.05], [0.23, 1.055, -0.12, 0.042], [0.27, 1.02, -0.05, 0]], 4, 12, MAT.cloak); // prettier-ignore
    // the lantern: a pole up his back, a short arm to the side, a cord, round red paper between two black lids
    const [lx, ly, lz] = CAPTAIN_LAMP;
    m.tube([[0, 0.66, -0.27, 0.028], [0, ly + 0.42, lz, 0.022], [lx * 0.55, ly + 0.5, lz, 0.02], [lx, ly + 0.4, lz, 0.012]], lo ? 3 : 5, 9, MAT.black); // prettier-ignore
    if (!lo) m.tube([[lx, ly + 0.42, lz, 0.008], [lx, ly + 0.28, lz, 0.008]], 3, 9, MAT.black);
    m.loft((lo ? [-1, -0.4, 0.4, 1] : [-0.96, -0.72, -0.25, 0.25, 0.72, 0.96]).map((y) => [ly + y * 0.29, 0.28 * Math.sqrt(1.04 - y * y), 0.28 * Math.sqrt(1.04 - y * y), lx, lz]), lo ? 5 : 8, 9, MAT.lantern); // prettier-ignore
    if (!lo)
      for (const s of [-1, 1]) m.loft([[-0.03, 0, 0], [-0.03, 0.115, 0.115], [0.03, 0.1, 0.1], [0.03, 0, 0]].map(([y, a, b]) => [ly + s * 0.285 + y, a, b, lx, lz]), 6, 9, MAT.black); // prettier-ignore
    m.loft([[ly - 0.62, 0.05, 0.05, lx, lz], [ly - 0.34, 0.022, 0.022, lx, lz]], 4, 9, MAT.red);
    // the glaive, built upright at x .38, z .24; `move` puts it into his hands. The blade comes out of a golden collar: a straight back with a hook, a belly like a wave
    m.tube([[0.38, -0.08, 0.24, 0.01], [0.38, -0.02, 0.24, 0.045], [0.38, 0.06, 0.24, 0.036], [0.38, 1.9, 0.24, 0.032]], lo ? 3 : 5, 6, MAT.black); // prettier-ignore
    if (!lo) m.loft([[1.8, 0.03, 0.03, 0.38, 0.24], [1.84, 0.07, 0.07, 0.38, 0.24], [1.93, 0.055, 0.075, 0.38, 0.25], [2, 0.03, 0.12, 0.38, 0.27]], 6, 6, MAT.sash); // prettier-ignore
    m.loft([[1.52, 0.06, 0.06, 0.38, 0.24], [1.68, 0.05, 0.05, 0.38, 0.24], [1.82, 0.02, 0.02, 0.38, 0.24]], lo ? 3 : 5, 6, MAT.red); // prettier-ignore
    const blade = [[1.94, 0.19, 0.31], [2.04, 0.15, 0.42], [2.2, 0.17, 0.6], [2.32, 0.11, 0.7], [2.46, 0.21, 0.77], [2.74, 0.29, 0.82], [2.98, 0.42, 0.78], [3.22, 0.64, 0.64]].filter((_, k) => !lo || k % 3 === 0 || k === 7); // prettier-ignore
    for (const s of [-1, 1]) {
      const l = blade.map(([y, a, b]) => [[0.38, y, a], [0.38 + s * 0.03 * min(1, (3.22 - y) * 3), y, lerp(a, b, 0.35)], [0.38, y + 0.02, b]]); // prettier-ignore
      m.net(s > 0 ? l : l.map((q) => q.reverse()), 6, MAT.blade);
    }
    return without(m);
  },
  hands: [[0.38, 0.6, 0.24], [0.38, 1, 0.24]], // prettier-ignore
  move: `${CAPTAIN_DOES}
 if(pt!=12.&&pt!=9.){ // the glaive: before him, over the right shoulder, down; tired he plants it in the ground and hangs on it with both hands
  float y=1.-.10*b-.12*d-.32*k;if(pt==3.)p.y=y-.34+.14*k;else if(pt==4.)p.y=y;
  vec3 o=vec3(.17,.93+.015*sin(T*1.7),.46)*r+vec3(.29,1.33+.05*c,.02-.05*c)*b+vec3(.15,.80,.47)*d+unhip(vec3(.15,.74,.62))*k+vec3(0.,-.05,.02)*g;
  float a=(.86+.22*w+.03*sin(T*1.7+1.)-.12*g-bend)*r+(-.86-.24*c+.012*sin(T*37.)*c)*b+1.45*d-(bend+.03)*k,t=.62*r+.30*b+.66*d+.02*k;
  ${poleTo('.38', '.24', 'o', 'y', 'a', 't')}rx(p,n,-.20*b+.40*d,.42);ry(p,n,twist);}
 else if(pt==12.&&aM.y!=8.){${roofs('.30+.15*b+.2*d+.2*k', '.25+.45*b+.1*c+.2*d+.2*k')}return;}
 else if(pt==12.){ // the cloak: as far as the hips it lies on his back, from there it hangs, heavy and always a little late; what is too long lies on the ground
  float l=clamp((1.07-p.y)/1.02,0.,1.),e=p.x*3.,u=max(p.y,.58),f=u-p.y,q=l*(.030+.055*w+.02*d)*sin(T*(2.2+5.*w)-l*5.+e+s*9.);p.y=u;
  capLean(p,n);ry(p,n,twist*(1.-.6*l));${HIP}p.y-=f;p.z-=l*(.40*w+.10*g+.26*d+.10*b)+l*.05*w*sin(ph*2.-l*3.)-q;p.x+=l*(.03*sin(T*1.6-l*3.+s*7.)+.06*w*sin(ph-l*2.)+.05*e*(w+d));p.y+=l*(.16*w+.06*d);n.y+=q*2.;
  float over=max(.04-p.y,0.);p.y+=over;p.z-=over*.9+.24*k*sin(3.14*l);${STAYS}}
 else{ // the lantern: the pole leans with his back, the paper hangs from its cord and swings behind him. Its light is painted where captainLamp in look/fight.js says
  bool bag=p.y<2.68&&(aM.y!=7.||p.x<-.16);float lean=.50*k+.06*k*sin(T*5.5)-.20*b+.40*d,m=smoothstep(.9,1.9,p.y);vec3 v=p-vec3(-.3,2.35,-.34),z=vec3(0),low=p;if(bag)p=vec3(-.3,2.35,-.34);
  rx(low,z,lean,.42);ry(low,z,.3*twist);rx(p,z,lean+.42*hurt,.42);p.y-=.36*k+.7*(crouch-.05)*(1.-k);
  if(bag){float a=-.05*sin(T*1.9)-.16*w*(1.+.8*sin(ph*2.-1.))+.25*d-.12*b,f=.07*sin(T*1.5+1.)+.14*w*sin(ph-.8);v.y-=.40;rx(v,n,a,0.);v.xy=vec2(v.x*cos(f)-v.y*sin(f),v.y*cos(f)+v.x*sin(f));v.y+=.40;p+=v;}
  ${STAYS}p=mix(low,p,m);}`,
  // GLSL: the body with it: he stands with the right shoulder in front, turns away, throws himself behind the blow; tired he is on one knee
  pose: `${CAPTAIN_DOES}rise=max(rise,k);crouch+=h-.15*k;bend+=-.06*b+.08*d-.25*k;twist=twist*.5*r-.50*r+.34*b+.12*c-.78*d;back-=.05*d-.04*b;apart=max(.7*b,d);`,
  // GLSL: tired he still lifts his head
  stance: `float k=smoothstep(.0,.3,iD.y);if(pt==5.&&k>0.){rx(p,n,-.45*k,1.);p.z-=.288*k;rx(p,n,-.95*k,.947);p.z+=.288*k;}`,
  mat: { cloak: 8, tasset: 9 }, // under 30: from there on the full paint takes a number for the hero's
  paint: {
    8: `if(ty!=11.){f.tint=vec3(.22,.45,.42);f.tk=.6;f.d=.2;}else{float e=length(vec2(q.x,(q.y-.56)*.95)),a=atan(q.x,q.y-.56)/6.2832+.5;f.line=max(max(smoothstep(.115,.105,q.y),step(1.,q.y)),pen(abs(e-.175),mix(.032,.010,a),px)*smoothstep(.0,.05,a));}`, // a ring drawn with one stroke, a golden hem and collar
    9: `f.d=.22;if(ty==11.)f.line=max(smoothstep(.345,.335,q.y),.35*smoothstep(.60,.75,dt.b));`,
  },
};
