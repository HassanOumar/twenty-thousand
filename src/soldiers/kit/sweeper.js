// ───────── kind 5, the sweeper: a broom of long twigs, tied twice round a stick, as wide as he is tall
// the bundle: middle and half width, half depth of each ring, from the stick down to the ground
const TWIGS = [
  [0.03, 0.61, 0.54, 0.035, 0.035],
  [0.005, 0.5, 0.615, 0.075, 0.055],
  [-0.01, 0.42, 0.69, 0.085, 0.055],
  [-0.02, 0.27, 0.84, 0.28, 0.07],
  [-0.03, 0.1, 1.06, 0.53, 0.05],
  [-0.03, 0.03, 1.28, 0.7, 0.02],
];
// a cloth wound round the head: over the brow in front, down to the neck behind, where it is knotted
const headCloth = (m, mat, lo) => {
  const sg = lo ? 4 : 9;
  m.net(
    [[1.215, 0.153, 0.16, 0.06], [1.3, 0.15, 0.157, 0.035], [1.385, 0.095, 0.1, 0.01], [1.415, 0, 0, 0]].filter((_, k) => !lo || k !== 1).map(([y, a, b, up]) => // prettier-ignore
      Array.from({ length: sg + 1 }, (_, k) => {
        const t = ((k % sg) / sg) * TAU;
        return [sin(t) * a, y + up * cos(t), cos(t) * b - 0.008];
      }),
    ),
    5,
    mat,
    true,
  );
  if (lo) return;
  m.loft([[1.19, 0, 0, 0, -0.17], [1.215, 0.045, 0.035, 0, -0.18], [1.245, 0, 0, 0, -0.17]], 5, 5, mat); // prettier-ignore
  for (const s of [-1, 1]) m.tube([[s * 0.01, 1.22, -0.175, 0.02], [s * 0.05, 1.13, -0.235, 0.034], [s * 0.075, 1.02, -0.235, 0.03]], 4, 5, mat, 0.35); // prettier-ignore
};
kit[5] = {
  man: { plates: false, head: 'own' },
  gear: (m, lo) => {
    const M = MAT,
      n = lo ? 6 : 12,
      // a flat ring round the bundle; the last one is ragged: long and short twigs
      ring = ([x, y, z, w, d], j, l) =>
        Array.from({ length: n + 1 }, (_, k) => {
          const t = ((k % n) / n) * TAU,
            end = j === l.length - 1 ? [0, -0.17, -0.03, -0.12][(k % n) % 4] : 0;
          return [x + sin(t) * w * (1 + end * 0.5), y + cos(t) * d * 0.8 + 0.012, z + cos(t) * d * 0.5 + end];
        });
    m.tube(lo ? [[0.15, 1.12, 0.236, 0.024], [0, 0.5, 0.6, 0.024]] : [[0.152, 1.132, 0.229, 0], [0.15, 1.12, 0.236, 0.022], [0.085, 0.85, 0.395, 0.024], [0, 0.48, 0.615, 0.026]], lo ? 3 : 5, 9, M.wood); // prettier-ignore
    m.net((lo ? TWIGS.filter((_, k) => k % 2) : TWIGS).map(ring), 9, M.twigs, true);
    headCloth(m, M.towel, lo);
    if (lo) return m;
    for (const [k, r] of [[0.45, 0.012], [1.75, 0.014]]) { // the two cords // prettier-ignore
      const j = floor(k),
        q = TWIGS[j].map((v, i) => lerp(v, TWIGS[j + 1][i], k - j)),
        at = (w, up) => Array.from({ length: 9 }, (_, i) => ((i % 8) / 8) * TAU).map((t) => [q[0] + sin(t) * (q[3] + w), q[1] + cos(t) * (q[4] + w) * 0.8 + up * 0.8 + 0.012, q[2] + cos(t) * (q[4] + w) * 0.5 - up * 0.7]);
      m.net([at(0, r * 2), at(r, r), at(r, -r), at(0, -r * 2)], 9, M.twine, true);
    }
    // an apron
    m.net([[0.36, 0.175, 0.302], [0.5, 0.15, 0.255], [0.69, 0.1, 0.18]].map(([y, w, z]) => [-1, -0.4, 0.4, 1].map((u) => [u * w, y, z - u * u * 0.055])), 8, M.apron); // prettier-ignore
    return m;
  },
  // the simplest shape, for the crowd in the distance
  tiny: (t) => {
    const m = t.stick(t.man(MAT.cloth), [0.15, 1.12, 0.236], [0, 0.5, 0.6], 0.024, 9, MAT.wood),
      a = [-0.7, 0.02, 1.2],
      b = [0.66, 0.02, 1.2],
      c = [0.09, 0.52, 0.64],
      d = [-0.09, 0.52, 0.64];
    return m.net([[a, b], [d, c]], 9, MAT.twigs).net([[b, a], [c, d]], 9, MAT.twigs); // prettier-ignore
  },
  hands: [[0.071, 0.79, 0.43], [0.121, 1.0, 0.306]],
  // f one stroke after the other: he pulls through and waits a little at each end. The stick turns more than he does; the twigs stay behind it.
  // The broom always stands on the ground, whatever he does above it; prop: he leans on it
  move: `float e=max(act,0.),x=T*7.6+s*20.,f=sin(x+.45*sin(2.*x)),k=clamp((.55-p.y)*2.2,0.,1.)*step(.5,p.z),prop=max(kn,rise);
 if(aM.y==56.||aM.y==57.){float v=cos(x+.45*sin(2.*x))*e;p.x-=k*k*(.30*v+.05*sin(T*.9+s*30.)*(1.-e));p.y+=.05*k*k*abs(v)*max(0.,1.-abs(p.x));}
 ry(p,n,.84*f*e+.05*sin(T*.9+s*30.)*(1.-e));
 p.z-=.2;rx(p,n,-.30*w*(1.-e)*(1.+.12*sin(ph*2.))-.30*air,1.12);p.z+=.2;
 if(prop+lie>0.){p.z-=1.28;rx(p,n,-.42*prop-.74*lie,.03);p.z+=1.28+.45*prop-.11*lie;p.x+=.12*prop+.34*lie;p.y=max(p.y+.02,.02+.04*step(0.,n.y));
  if(pt==3.)p=mix(mix(p,vec3(-.17,.38,.24),prop),vec3(-.52,.06,-.15),lie);}
 p=unhip(p);n.yz=vec2(hc*n.y+hs*n.z,hc*n.z-hs*n.y);`,
  // he stoops over it; the hips lead the stroke, the weight goes from one leg to the other
  pose: `float e=max(act,0.),x=T*7.6+s*20.,f=sin(x+.45*sin(2.*x));twist=.4*twist+.58*f*e;bend+=.09+.08*e;crouch+=.055*e;sway-=.05*f*e;apart=max(apart,.6*e);`,
  mat: { straw: 20, twigs: 56, twine: 57, apron: 58 },
  paint: {
    20: `f.tint=vec3(.90,.74,.42);f.tk=.9;f.d=.05;f.up=.3;f.line=.7*smoothstep(.45,.62,texture(uDet,vec2(q.x*2.2,q.y*.12+q.z*.12)).b);`,
    56: `float l=max(.12,q.z-.42),h=texture(uDet,vec2(q.x/l*.9,l*.07)).b;f.tint=mix(vec3(.80,.60,.32),vec3(.94,.78,.46),smoothstep(.4,.6,h));f.tk=.9;f.d=.10+.16*smoothstep(.55,.0,l-.1);f.up=.3;f.line=.55*smoothstep(.52,.64,h)+.5*pen(abs(fract(q.x/l*7.+h)-.5)*l*.14,.005,px);`,
    57: `f.tint=vec3(.30,.40,.40);f.tk=.6;f.d=.8;f.up=.15;`,
    58: `f.tint=vec3(.46,.56,.58);f.tk=.75;f.d=.18;f.up=.08;f.line=.4*smoothstep(.6,.75,dt.b)+.6*pen(abs(q.y-.40),.006,px);`,
  },
};
