// ───────── kind 3, the shield bearer: a shield like a door with a beast's face on it. He looks over its rim; in the block it lies as a roof on his helmet and his hands
// How far up it is: `l` lies on top, `o` a little too high before it settles, `g` he goes down for it (and gives way again when it lands)
const SHIELD_LIFT = `float l=smoothstep(.10,.82,act),o=smoothstep(.55,.80,act)*smoothstep(1.,.82,act),g=smoothstep(.01,.10,act)*smoothstep(.34,.12,act);`;
kit[3] = {
  man: { head: 'cap', stout: 1.08 },
  gear(m, lo) {
    if (!lo) shoulders(m, 1.08);
    const X = lo ? [-1, 0, 1] : [-1, -0.62, 0, 0.62, 1],
      V = lo ? [0, 0.5, 1] : [0, 0.12, 0.5, 0.86, 1],
      // narrower below, the upper edge an arch, bent round him
      at = (x, v, k) => ((x *= 0.42 - 0.07 * (1 - v) * (1 - v)), [x, 0.12 + v * 1.03 + x * x * (0.55 - 1.05 * v), 0.45 - x * x * 0.42 - 0.12 * (v - 0.5) ** 2 - k]),
      side = (k, xs) => V.map((v) => xs.map((x) => at(x, v, k))),
      back = [...X].reverse(),
      round = [...X.map((x) => [x, 0]), ...V.slice(1).map((v) => [1, v]), ...back.slice(1).map((x) => [x, 1]), ...[...V].reverse().slice(1).map((v) => [-1, v])]; // prettier-ignore
    m.net(side(0, X), 9, MAT.beast)
      .net(side(0.055, back), 9, MAT.boards)
      .net([round.map(([x, v]) => at(x, v, 0.055)), round.map(([x, v]) => at(x, v, 0))], 9, MAT.rim);
    if (lo) return m;
    // the boss is the beast's nose
    const nose = m.here();
    m.loft([[0, 0.115, 0.115], [0.03, 0.11, 0.11], [0.08, 0.06, 0.06], [0.1, 0, 0]], 8, 9, MAT.ochre); // prettier-ignore
    moved(m, nose, ([x, y, z]) => [x, 0.62 - z, 0.44 + y]);
    // behind it: two bars from edge to edge, and from one to the other the two straps his hands run through
    for (const y of [0.34, 0.92]) m.box(0, y, 0.352, 0.33, 0.026, 0.014, 9, MAT.wood);
    for (const s of [-1, 1]) m.tube([[s * 0.2, 0.33, 0.35, 0.02], [s * 0.2, 0.5, 0.315, 0.022], [s * 0.2, 0.76, 0.315, 0.022], [s * 0.2, 0.93, 0.35, 0.02]], 4, 9, MAT.sash); // prettier-ignore
    return without(m);
  },
  // the simplest shape, for the crowd in the distance
  tiny: (t) => {
    const row = (y, k) => [-0.41, 0, 0.41].map((x) => [x, y, 0.44 - x * x * 0.4 - k]),
      m = t.man(MAT.plates, 1.08);
    return m.net([row(0.13, 0), row(1.1, 0)], 9, MAT.beast).net([row(0.13, 0.05).reverse(), row(1.1, 0.05).reverse()], 9, MAT.boards);
  },
  hands: [[-0.2, 0.76, 0.31], [0.2, 0.76, 0.31]], // prettier-ignore
  // GLSL: where a point of it is now (p) and which way it faces (n). His hands go the same way
  move: `// up over the head: the hands slide to its middle, all roofs of a block come to lie at one height, each a little under the one before it
 ${SHIELD_LIFT}if(pt==12.){${roofs('.12+.45*l', '.12+.45*l')}return;}if(pt!=9.)p.y-=.14*l;rx(p,n,-(1.36+.05*sin(s*60.))*l-.10*o+.10*g+.03*sin(ph)*w*(1.-l),.72);
 p.y+=(1.648/iC.y-1.095+.05*o+.008*sin(T*1.9+s*40.))*l-.8*(crouch-.045)*(1.-l);p.z+=-.09*l+.05*g;
 if(max(max(lie,rise),air)<.5){${STAYS}}`,
  // GLSL: the body with it: the taller he is the deeper he stands under the roof, so that it lies on every helmet
  pose: `${SHIELD_LIFT}crouch+=.03+.07*g+l*max(1.49-1.648/iC.y,0.)-.04*o;bend+=.10*g+.05*(1.-l)*(1.-lie);twist*=.35;sway*=.4;apart=.8;`,
  mat: { beast: 42, boards: 43, rim: 44 },
  paint: {
    42: `vec2 e=vec2(abs(q.x),q.y);f.d=.95;f.up=.25;float w=(dt.r-.5)*.03,x=clamp(e.x/.36,0.,1.),lid=e.y-.795-.42*(e.x-.08),eye=length((e-vec2(.17,.795))*vec2(.92,1.1)),ball=smoothstep(.088+px,.088-px,eye)*smoothstep(px,-px,lid+.02);
 float l=pen(abs(lid-.035-.25*x*x*x),mix(.040,.006,x)+w,px)*step(.035,e.x)*step(e.x,.36)+pen(length(vec2(e.x,max(abs(e.y-1.0)-.07,0.))),.024*smoothstep(.90,1.06,e.y)+.002,px); // the brows like flames, a drop on the forehead
 l=max(l,pen(seg(e,vec2(.15,.575),vec2(.35,.70)),mix(.026,.004,smoothstep(.15,.35,e.x))+w*.6,px)); // cheeks
 l=max(l,pen(abs(e.y-.455+1.5*e.x*e.x),mix(.026,.010,x)+w*.6,px)*step(e.x,.30)); // the lip hangs down at both ends, under it four fangs and the jaw
 l=max(l,smoothstep(px,-px,abs(e.x-.125)-.034*smoothstep(.27,.44,e.y))*step(.27,e.y)*step(e.y,.44));l=max(l,smoothstep(px,-px,abs(e.x-.225)-.020*smoothstep(.27,.39,e.y))*step(.27,e.y)*step(e.y,.385));l=max(l,pen(abs(e.y-.215-.4*e.x*e.x),.012,px)*step(e.x,.19));
 l=max(l,ball*(1.-pen(length(e-vec2(.150,.775)),.030,px)));
 float v=(1.15-q.y)/1.03,rim=max(smoothstep(.042,.030,.42-.07*v*v-e.x),max(smoothstep(.042,.030,1.15-.5*e.x*e.x-q.y),smoothstep(.042,.030,q.y-.12-.55*e.x*e.x)));
 f.line=-.95*max(l,rim*clamp(1.3-px*6.,.5,1.));f.tint=vec3(.95,.68,.28);f.tk=.85*smoothstep(.10,.085,eye);`, // the face of a beast, pale on black lacquer, its eyes yellow
    43: `f.d=.50;f.up=.12;f.line=.6*pen(abs(fract(q.x*6.+.5)-.5)/6.,.008,px)+.25*smoothstep(.55,.7,dt.b);f.tint=vec3(.72,.56,.42);f.tk=.6;`, // its back: boards
    44: `f.d=.06;f.up=.3;f.tint=vec3(.90,.82,.66);f.tk=.6;`, // the rim: raw hide
  },
};
