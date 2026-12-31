// ───────── kind 4, the archer: no armour, a tall bow, a quiver over the right shoulder, a scarf in the wind.
// `act`: he reaches over his shoulder (to .24), lays the arrow on the string (.50), draws it to his cheek (.90) and holds.
// He is built as he aims, but with the string not drawn yet: BOW is the middle of the grip, everything on the bow is placed from there.
const BOW = [-0.13, 1.18, 0.45];
// for what hangs on the body although it is gear: takes back what `tool` (soldiers/kit/kit.js) does to weapons when a wave runs through the army, and leans with him asleep
const ON_BODY = `if(uArmyWaves>0.){float k=min(waveNow.w,1.)*(1.-.5*sl),u=min(waveNow.x,1.);p.y-=.25*k+.24*u;p.z-=.2*k+.16*u;}if(sl>0.)rx(p,n,.13*sl,.62);`;
// a pointed end has triangles without any area; here they go
const noNeedles = (m) => {
  const at = (k) => m.v.slice(k * 8, k * 8 + 3).map((x) => x.toFixed(5)).join(); // prettier-ignore
  const keep = [];
  for (let k = 0; k < m.i.length; k += 3) {
    const c = m.i.slice(k, k + 3);
    if (new Set(c.map(at)).size === 3) keep.push(...c);
  }
  m.i = keep;
  return m;
};
kit[4] = {
  man: { plates: false, head: 'bare' },
  gear: (m, lo) => {
    const [X, Y, Z] = BOW,
      { bow, string, arrow, quiver, scarf } = kit[4].mat;
    // [how far along the limb, how far back, how thick]; the tips turn forward again
    const half = lo
      ? [[0.3, 0.02, 0.05], [0.66, 0.165, 0.036], [0.8, 0.11, 0]] // prettier-ignore
      : [[0.09, 0, 0.028], [0.26, 0.012, 0.05], [0.48, 0.078, 0.044], [0.68, 0.162, 0.024], [0.81, 0.1, 0.008]]; // prettier-ignore
    const at = (s) => half.map(([u, b, r]) => [X, Y + s * u, Z - b, r]);
    m.tube([...at(-1).reverse(), ...at(1)], lo ? 3 : 4, 9, bow, 0.6);
    m.tube([-0.66, 0, 0.66].map((u) => [X, Y + u, Z - 0.17, lo ? 0.009 : 0.006]), 3, 9, string); // prettier-ignore
    // the arrow, lying on the string
    m.tube(
      [
        [X, Y, Z - 0.17, 0.011],
        [X, Y, Z + 0.43, 0.011],
      ],
      3,
      9,
      arrow,
    ).tube(
      [
        [X, Y, Z + 0.42, 0.012],
        [X, Y, Z + 0.45, 0.034],
        [X, Y, Z + 0.55, 0],
      ],
      4,
      9,
      arrow,
      0.5,
    );
    if (!lo)
      m.tube(
        [
          [X, Y, Z - 0.16, 0.006],
          [X, Y, Z - 0.13, 0.034],
          [X, Y, Z - 0.05, 0.03],
          [X, Y, Z - 0.02, 0.004],
        ],
        4,
        9,
        arrow,
        0.4,
      );
    // the quiver: it lies on his back, its mouth behind the right shoulder; the strap runs across the chest
    m.tube(
      lo
        ? [[-0.08, 0.6, -0.22, 0.06], [0.23, 1.16, -0.25, 0.08]] // prettier-ignore
        : [[-0.1, 0.57, -0.215, 0], [-0.085, 0.6, -0.215, 0.055], [0.2, 1.11, -0.25, 0.072], [0.228, 1.16, -0.252, 0.088], [0.21, 1.13, -0.25, 0]], // prettier-ignore
      lo ? 4 : 6,
      0,
      quiver,
    );
    const ends = lo ? [[0.25, 1.2, -0.255, 0.05]] : [[0.205, 1.17, -0.285], [0.28, 1.15, -0.255], [0.215, 1.18, -0.215]]; // prettier-ignore
    ends.forEach(([x, y, z, r = 0.032], k) => {
      const l = 0.24 - 0.035 * (k % 3),
        dx = (x - 0.05) * 0.95,
        p = (t, r) => [x + dx * t, y + t, z + (z + 0.25) * 1.6 * t, r];
      m.tube(lo ? [p(0, r), p(0.1, r * 1.5), p(0.22, 0)] : [p(-0.06, 0.008), p(l * 0.3, 0.008), p(l * 0.42, r), p(l, r * 0.9), p(l + 0.03, 0)], lo ? 3 : 4, 0, MAT.blank, lo ? 1 : 0.42); // prettier-ignore
    });
    if (!lo)
      m.tube(
        [
          [0.14, 1.045, -0.02],
          [0.085, 0.985, 0.142],
          [-0.03, 0.88, 0.188],
          [-0.15, 0.76, 0.132],
          [-0.212, 0.7, 0],
          [-0.15, 0.76, -0.14],
          [0, 0.88, -0.19],
          [0.1, 0.99, -0.148],
          [0.14, 1.045, -0.02],
        ].map((q) => [...q, 0.011]),
        4,
        0,
        MAT.black,
        2.5,
      );
    // the two ends of his scarf
    const tail = (l) => m.tube(l, lo ? 3 : 4, 9, scarf, lo ? 0.3 : 0.12);
    if (lo) tail([[-0.03, 1.06, -0.09, 0.07], [-0.14, 0.97, -0.34, 0.09], [-0.2, 0.86, -0.66, 0]]); // prettier-ignore
    else {
      tail([[-0.01, 1.07, -0.1, 0.045], [-0.07, 1.04, -0.2, 0.075], [-0.14, 0.96, -0.38, 0.095], [-0.18, 0.88, -0.56, 0.1], [-0.2, 0.82, -0.74, 0.07]]); // prettier-ignore
      tail([[-0.05, 1.06, -0.1, 0.04], [-0.17, 1.0, -0.2, 0.07], [-0.25, 0.9, -0.34, 0.085], [-0.3, 0.8, -0.47, 0.06]]); // prettier-ignore
    }
    return noNeedles(m);
  },
  // the simplest shape, for the crowd in the distance
  tiny: (t) => {
    const m = t.man(MAT.hair),
      [X, Y, Z] = BOW,
      { bow, scarf } = kit[4].mat;
    t.stick(m, [X, Y - 0.78, Z - 0.16], [X, Y, Z], 0.045, 9, bow);
    t.stick(m, [X, Y, Z], [X, Y + 0.78, Z - 0.16], 0.045, 9, bow);
    return t.stick(m, [-0.03, 1.05, -0.08], [-0.18, 0.9, -0.55], 0.05, 9, scarf);
  },
  hands: [BOW, [0, 0, 0, 'smoothstep(.0,.13,act)']],
  // GLSL: where a point of it is now (p) and which way it faces (n). His hands go the same way
  move: `if(aM.y==63.){float t=clamp(-p.z-.09,0.,.7),q=T*3.1+s*20.+p.x*4.;p.y+=t*t*(1.3*w-.75)*(1.-.4*sl)+t*(.16*sin(q-t*8.)-.10*sl);p.x+=t*(.22*sin(q*.8-t*7.+1.)*(1.-.6*sl)-.10);n.x+=.9*cos(q*.8-t*7.+1.);p.z+=t*.22*(1.-w);if(lie>0.){p.z=mix(p.z,-.12,lie);p.x-=.5*t*lie;p.y+=.4*t*lie;}ry(p,n,twist);${ON_BODY}}
 else{float up=smoothstep(.05,.42,act),k=smoothstep(.54,.90,act),hang=1.-up,go=smoothstep(.27,.50,act);
  vec3 B=vec3(${BOW}),G=mix(vec3(-.38+.03*sin(ph)*w,.62+.12*kn+.02*sin(T*1.9+s*40.),.14-.10*sin(ph)*w),B,up)+vec3(-.07,.05,.04)*sin(3.14*up),
   N=B+vec3(.092,-.042,-.137),C=vec3(.155,1.085,.055+.004*sin(T*31.)*k), // on the string, at the cheek
   R=mix(vec3(.31,.60,.06),vec3(.255,1.215,-.235),smoothstep(.02,.22,act));R=mix(R,N,go)+vec3(.08,.20,.02)*sin(3.14*sqrt(go));R=mix(R,C,k);
  if(pt==4.)p=R;
  else if(aM.y==68.&&pt!=3.){vec3 d=(p-(B-vec3(0,0,.17)))*smoothstep(.22,.29,act);rx(d,n,1.5*(1.-smoothstep(.31,.50,act)),0.);rx(d,n,-.24*go,0.);ry(d,n,-.59*go);p=R+d;}
  else{vec3 d=p-B;float mid=aM.y==67.&&pt!=3.?step(abs(d.y),.3):0.;if(pt!=3.){float u=abs(d.y);d.z-=.29*k*u*u;d.y*=1.-.10*k*u;
    ry(d,n,1.2*hang);float a=.44*up,c=cos(a),e=sin(a);d.xy=vec2(c*d.x+e*d.y,c*d.y-e*d.x);n.xy=vec2(c*n.x+e*n.y,c*n.y-e*n.x);rx(d,n,1.12*hang*(1.-max(lie,.6*rise))-.25*up-bend*kn,0.);ry(d,n,-.59*up+.22*hang);}
   p=G+d+mid*(C-N)*k;} // the middle of the string follows the hand
  ry(p,n,twist);}`,
  // He turns his left shoulder forward while the bow comes up, so that the arrow flies straight ahead, and leans back a little against the string.
  // Who is thrown on his back lies on his quiver
  pose: `float u=smoothstep(.05,.42,act),k=smoothstep(.54,.90,act);twist+=.59*u;apart=max(apart,u);crouch+=.05*u-.09*lie;bend+=.08*u-.15*k;back+=.03*k;`,
  mat: { quiver: 61, scarf: 63, string: 67, arrow: 68, bow: 69 },
  paint: {
    61: `float l=dot(q.xy-vec2(-.085,.60),vec2(.482,.876));f.tint=vec3(.40,.27,.20);f.tk=.8;f.d=.55;f.up=.12;if(abs(l-.60)<.035||abs(l-.10)<.02){f.tint=vec3(.86,.70,.42);f.d=.10;}f.line=.7*max(pen(abs(l-.555),.007,px),pen(abs(l-.135),.007,px));`,
    63: `f.tint=vec3(.50,.58,.62);f.tk=.85;f.d=.12;f.up=.12;f.line=.45*smoothstep(.62,.75,dt.b);`,
    67: `f.d=.02;f.up=.2;`,
    68: `float z=q.z-.28;f.d=z>.585?.95:z<.17?.02:.5;f.up=.2;f.line=z>.03&&z<.15?.5*pen(abs(fract(z*24.)-.5)*.04,.006,px):0.;`,
    69: `float u=abs(q.y-1.18);f.tint=vec3(.95,.76,.44);f.tk=.85;f.d=.02+.70*smoothstep(.66,.74,u);f.up=.2;if(u<.10){f.tint=vec3(.34,.22,.17);f.d=.6;}f.line=.9*max(pen(abs(u-.115),.012,px),max(pen(abs(u-.33),.010,px),pen(abs(u-.365),.008,px)));`,
  },
};
