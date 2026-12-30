// ───────── what one can see of a soldier's state from above, besides his pose (soldiers/figure-paint.js): the flag of a block and the dust of clay
//   The flag fills with crimson from the bottom; full = they charge. It is the clearest thing in the picture after the hero, so it is taller than the
//   crowd, always turned to the viewer, and drawn larger the farther the camera is. Values come from `drills` (soldiers/host.js): bearer, flag, point, phase.
//   fellFlag({ x, z, a, flag, ring })   it falls over; with `ring` it burns. A fallen one is dead at one look: a grey rag on the ground, without ring and red
const FLAG_BEND = `layout(location=0) in vec4 iA;layout(location=1) in vec4 iB;layout(location=2) in vec4 iC;uniform mat4 uVP;uniform vec3 uX,uY;uniform float uTT;
// iA = x, y, z, where it leans to; iB = how far it leans (rad), filled, size, own number; iC = burnt, wind, how far it is lowered, dead (0 to 1; then wind 1 = it burns). Points 0 to 5 = the pole, from 6 on the cloth, 10 by 8 fields.
// Only the pole leans. The cloth hangs from its top and always shows its face, else it would be a thin line just when it matters
vec3 flag(out vec2 c){int k=gl_VertexID;vec2 q=vec2(ivec2(0x32>>(k%6)&1,0x2c>>(k%6)&1));float S=iB.z,a=iB.x,top=1.2+3.9*S*(1.-.45*iC.z);vec3 X=normalize(vec3(uX.x,0.,uX.z)),pole=vec3(sin(iA.w)*sin(a),cos(a),cos(iA.w)*sin(a));
 if(k<6){c=q;return iA.xyz+X*(q.x-.5)*.11*S+pole*q.y*top;}
 int f=(k-6)/6;c=(vec2(f%10,f/10)+q)/vec2(10.,8.);float hang=1.-c.y,sw=sin(uTT*2.1+iB.w*40.+hang*2.6)*.16*hang+iC.y*hang*hang*.5;
 vec3 p=iA.xyz+pole*(top-.15*S)+(X*((c.x-.5)*1.55+sw)-normalize(uY*1.6+vec3(0,1,0))*2.6*hang*mix(1.,.8,iC.z))*S+cross(uX,uY)*(.10*sin(uTT*2.9+c.x*4.+hang*3.+iB.w*9.)*hang+.12)*S;p.y=max(p.y,iA.y+.25);
 if(iC.w>0.){vec3 P=vec3(sin(iA.w),0.,cos(iA.w)),Q=vec3(P.z,0.,-P.x);float u=c.x-.5,k1=iB.w*17.; // trodden into the ground, in folds
  vec3 g=iA.xyz+P*(top*.98-hang*1.55*S+.16*S*sin(u*9.+k1))+Q*(u*1.30+.22*sin(hang*7.+k1)+.10*sin(hang*15.-k1))*S;g.y=iA.y+.10+.13*S*(1.+sin(u*11.+hang*5.+k1)*cos(hang*9.-u*4.));p=mix(p,g,iC.w*iC.w);}return p;}
`;
const pFlag = prog(
  FLAG_BEND +
    `out vec3 vP;out vec2 c;flat out vec4 v;flat out float pole;flat out vec2 rag;void main(){rag=iC.wy;v=vec4(iB.y,iC.x,iB.w,iB.z);pole=gl_VertexID<6?1.:0.;vP=flag(c);gl_Position=uVP*vec4(vP,1);}`,
  LIT +
    `in vec3 vP;in vec2 c;flat in vec4 v;flat in float pole;flat in vec2 rag;out vec4 o;
void main(){vec3 col;float key=2.1;
 if(pole>.5){col=mix(uInk*1.3,vec3(.46,.32,.18),.35+.4*c.x);col=mix(col,vec3(.95,.72,.30),step(.965,c.y)*(1.-rag.x));col*=mix(1.,1.5,uNit);if(rag.x>.9&&v.y*1.25+(texture(uDet,c*vec2(.1,1.3)).r-.5)*.5>.62)discard;}
 else{vec2 m=vec2((c.x-.5)*1.55,c.y*2.6);vec4 n=texture(uDet,m*.16+v.z*3.),h=texture(uDet,vec2(m.x*.11,m.y*.65)+v.z);
  // two tails, torn edges, and when it burns the fire eats it from below
  float tail=.16*(1.-abs(abs(c.x-.5)*4.-1.));if(c.y<.02+tail+.03*h.b||abs(c.x-.5)>.485+.02*(n.r-.5))discard;
  float burnt=v.y*1.25-c.y*.25*(1.-rag.x)+(n.r-.5)*.5;if(burnt>.62)discard;
  // a ring in ink, drawn with one stroke, and a border
  float edge=max(smoothstep(.41,.455,abs(c.x-.5)),smoothstep(.945,.965,c.y)),r=length(m-vec2(0.,1.72)),a=atan(m.y-1.72,m.x)/6.2832+.5;
  float ring=smoothstep(.12,.07,abs(r-.40)+(h.r-.5)*.07)*smoothstep(.02,.07,a)*smoothstep(1.,.93,a+.35*max(h.b-.55,0.));
  float g=c.y-.06-v.x*1.02+(n.r-.45)*.07+.012*sin(c.x*19.+uT*2.),fill=v.x<.01?0.:smoothstep(.012,-.012,g),front=smoothstep(.07,.0,abs(g+.03))*fill,full=smoothstep(.96,1.,v.x);
  vec3 cloth=mix(vec3(.93,.87,.74),vec3(.60,.66,.80),uNit)*(.88+.24*n.b),red=mix(vec3(.56,.03,.09),vec3(.70,.055,.13),uNit)*(.84+.32*h.b)*(1.+full*.12*sin(uT*7.));
  col=mix(cloth,red,fill*.96)*(1.-.28*front);col=mix(col,mix(mix(uInk,vec3(.10,.09,.12),uNit),vec3(.97,.86,.62)*mix(1.,1.25,uNit),fill),max(ring*.92,edge*mix(.75,.55,fill)));
  if(rag.x>0.){float fold=.5+.5*sin((c.x-.5)*11.+(1.-c.y)*5.+v.z*17.)*cos((1.-c.y)*9.-(c.x-.5)*4.);vec3 grey=mix(uPap*vec3(.60,.58,.57),vec3(.20,.22,.31),uNit)*(.62+.42*fold+.22*(n.b-.5));grey=mix(grey,grey*.45,smoothstep(.52,.68,h.r));col=mix(col,grey,smoothstep(.15,.75,rag.x));key=mix(key,.95,rag.x);}
  col=mix(col,vec3(1.9,.8,.2),smoothstep(.46,.60,burnt)*step(.001,v.y)*max(1.-rag.x,rag.y));col*=.90+.2*c.y;}
 o=vec4(mix(col,uPap,mist(vP)*.35),key);}`,
);
const pFlagS = prog(FLAG_BEND + `void main(){vec2 c;vec3 p=flag(c);if(iC.x>.3)p.y=-9.;gl_Position=uVP*vec4(p,1);}`, `void main(){}`);
const iFlag = new Inst(64, 3),
  vFlag = iFlag.va(),
  FLAG_POINTS = 6 + 80 * 6;
let fallenFlags = [],
  flagT = 0;
const fellFlag = (o) => {
  if (fallenFlags.length > 20) fallenFlags.shift();
  fallenFlags.push({ a: 0, flag: 0.5, ...o, t: 0, sd: R() });
};
on('flagfall', (e) => fellFlag({ x: e.x, z: e.z, a: e.a ?? e.point ?? R() * TAU, flag: e.flag ?? 0.5, ring: e.ring }));
on('reset', () => (fallenFlags = []));
// it leans a little where they are going, and goes down with the spears
const FLAG_LEAN = { stamp: 0.42, run: 0.55, march: 0.2, kneel: 0.12 };
function flagLean(f, dt) {
  f.leanNow ??= 0;
  return (f.leanNow += ((FLAG_LEAN[f.phase] ?? 0.06) - f.leanNow) * min(1, dt * 7));
}
// a white flag always means a block that lives: when hardly anybody is left round it, and it does not fill, it falls
function lonely(f, i) {
  if (f.furled || (tick + f.id) % 20) return f.furled;
  let n = 0;
  near(px[i], pz[i], 7, (j) => fm[j] === f.id && n++); // his own people, not the sleeping ones beside him
  if (n >= 9 || f.flag > 0 || f.fill > 0) return false;
  fellFlag({ x: px[i], z: pz[i], a: f.point ?? R() * TAU, flag: 0 });
  return (f.furled = true);
}
function musterFlags(dt) {
  iFlag.n = 0;
  const size = clamp(cam.D / 44, 0.8, 2);
  const put = (x, y, z, a, lean, fill, sd, burnt = 0, wind = 0, low = 0, rag = 0) => {
    if (iFlag.n < iFlag.max) iFlag.d.set([x, y, z, a, lean, fill, size, sd, burnt, wind, low, rag], iFlag.n++ * 12);
  };
  for (const f of drills) {
    const i = f.bearer;
    if (!(i >= 0) || dead[i] || lonely(f, i)) continue;
    put(
      px[i],
      py[i],
      pz[i],
      f.point ?? f.look ?? 0,
      flagLean(f, dt),
      clamp(f.flag || 0, 0, 1),
      (f.id * 0.377) % 1,
      0,
      f.phase === 'run' ? 0.8 : 0,
      (f.lowNow = lerp(f.lowNow ?? 0, f.phase === 'kneel' ? 1 : 0, min(1, dt * 5))),
    );
  }
  for (let k = fallenFlags.length; k--; ) {
    const f = fallenFlags[k],
      life = f.ring ? 1.9 : 8;
    f.t += dt;
    if (f.t > life) {
      fallenFlags.splice(k, 1);
      continue;
    }
    // it falls faster and faster, and springs up once
    const q = min(1, f.t / 0.55),
      lean = 1.42 * q * q - (f.t > 0.55 ? 0.16 * max(0, sin((f.t - 0.55) * 9)) * Math.exp(-(f.t - 0.55) * 5) : 0),
      burnt = f.ring ? clamp((f.t - 0.35) / 1.4, 0, 1) : clamp((f.t - 6.4) / 1.6, 0, 1);
    put(f.x, 0.05, f.z, f.a, lean, f.flag, f.sd, burnt, f.ring ? 1 : 0, 0, min(1, f.t / 0.5));
    if (f.ring && f.t > 0.3 && f.t < 1.6 && R() < dt * 26) {
      const l = rr(1, 4) * size;
      part(f.x + sin(f.a) * l, 0.4, f.z + cos(f.a) * l, rr(-0.4, 0.4), rr(1.5, 3), rr(-0.4, 0.4), 0.5, rr(0.5, 0.9), 6, 0.4, -1, 2.4, 1, 0.3);
    }
  }
}
on('lights', () => {
  const dt = clamp(clk - flagT, 0, 0.1);
  flagT = clk;
  musterFlags(dt);
  iFlag.send();
});
on('drawShadow', (SM) => {
  if (!iFlag.n) return;
  pFlagS.use({ uVP: SM, uX: cam.v.x, uY: cam.v.y, uTT: clk });
  gl.bindVertexArray(vFlag);
  gl.drawArraysInstanced(gl.TRIANGLES, 0, FLAG_POINTS, iFlag.n);
});
on('drawSolid', (C) => {
  if (!iFlag.n) return;
  const cull = gl.isEnabled(gl.CULL_FACE);
  gl.disable(gl.CULL_FACE);
  pFlag.use({ ...C, uX: cam.v.x, uY: cam.v.y, uTT: clk });
  gl.bindVertexArray(vFlag);
  gl.drawArraysInstanced(gl.TRIANGLES, 0, FLAG_POINTS, iFlag.n);
  if (cull) gl.enable(gl.CULL_FACE);
});

// ── the dust of clay: it trickles from those who sleep, and springs off who wakes. Only near the hero, and never much
let dustN = 0;
function clayDust(x, z, n, v) {
  for (let k = 0; k < n; k++)
    part(
      x + rr(-0.25, 0.25),
      rr(0.9, 1.5),
      z + rr(-0.25, 0.25),
      rr(-v, v),
      rr(0, v),
      rr(-v, v),
      rr(0.5, 0.9),
      rr(0.1, 0.24),
      2,
      1.6,
      3.5,
      0.86,
      0.6,
      0.44,
    );
}
on('step', () => {
  dustN = 0;
  if (tick % 5) return;
  const a = R() * TAU,
    r = rr(4, 22);
  near(hero.x + sin(a) * r, hero.z + cos(a) * r, 1.1, (i) => {
    if (dustN || st[i] || aw[i] > 0.02) return;
    dustN = 1;
    clayDust(px[i], pz[i], 2, 0.15);
  });
});
on('woke', (i) => {
  if (dustN > 16 || hypot(px[i] - hero.x, pz[i] - hero.z) > 34) return;
  dustN++;
  clayDust(px[i], pz[i], 4, 1.5);
});
