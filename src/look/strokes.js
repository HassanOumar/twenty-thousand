// ───────── movement as brush strokes, and the great wash of a ring
//   flying and charging soldiers: short dry strokes, made on the graphics chip from the numbers of the army itself
//   the jade blades: each pulls an arc behind it       the dash: one broad stroke of gold
//   the ring: its shape is painted once into a small map of distances; from that its colour floods the paper and dries to scorched ink with veins of gold
const DRY = `float dryness(float along,float across,float seed,float wet){vec4 n=texture(uDet,vec2(along*.16+seed*7.3,across*.17+seed*3.1));return smoothstep(1.,.78,abs(across)+(n.r-.5)*.55)*(1.-smoothstep(wet*.52+.22,wet*.52+.36,n.b));}`;
const pMove = prog(
  `layout(location=0) in vec4 iA;layout(location=1) in vec4 iB;layout(location=2) in vec4 iC;layout(location=3) in vec4 iD;uniform mat4 uVP;uniform float uAsp;out vec2 c;flat out vec3 k;
void main(){c=vec2(float(gl_VertexID&1)*2.-1.,gl_VertexID>>1);gl_Position=vec4(2,2,2,1);float l=length(iB.xy),s=fract(iC.z);if(iC.w>1.5||iC.w<.6||l<.1)return;vec2 d=iB.xy/l;vec3 e=iA.xyz;float len,w;
 if(iA.y>.3){if(l<.3)return;len=1.1+l*1.5;w=.30*iC.y;e.y+=.75;e.xz-=d*.25;k=vec3(s,len,.72);}
 else{if(fract(s*13.7)>.42||iD.w<.7||iD.z>.05)return;len=.7+l*4.;w=.075;float q=fract(s*29.3)-.5;e.xz+=vec2(-d.y,d.x)*q*.9-d*.3;e.y=.2+.9*fract(s*53.1);k=vec3(s,len,.60);}
 vec4 a=uVP*vec4(e-vec3(d.x,iA.y>.3?.10:0.,d.y)*len,1),b=uVP*vec4(e,1);vec2 t=normalize((b.xy/b.w-a.xy/a.w)*vec2(uAsp,1)+1e-6);gl_Position=c.y<.5?a:b;gl_Position.xy+=vec2(-t.y,t.x)/vec2(uAsp,1)*c.x*w*uVP[1][1]*1.25*mix(.45,1.,c.y);}`,
  `in vec2 c;flat in vec3 k;uniform sampler2D uDet;uniform vec3 uInk,uLine;uniform float uNit;out vec4 o;${DRY}
void main(){float a=dryness(c.y*k.y,c.x,k.x,c.y*c.y)*smoothstep(0.,.25,c.y)*k.z;if(a<.02)discard;a*=mix(1.,.5,uNit);o=vec4(mix(uInk*1.4,uLine,uNit)*a,a);}`,
);
// arcs round a middle: iA = x, z, radius, angle of the front end; iB = how far back (rad), half width, strength, own number (below zero: gold instead of jade)
const pArc = prog(
  `layout(location=0) in vec4 iA;layout(location=1) in vec4 iB;uniform mat4 uVP;out vec2 c;flat out vec3 k;void main(){float t=float(gl_VertexID>>1)/24.;c=vec2(float(gl_VertexID&1)*2.-1.,1.-t);float a=iA.w-iB.x*t,r=iA.z+c.x*iB.y*mix(.12,1.,smoothstep(0.,.22,t))*mix(1.05,.55,t);k=vec3(iB.w,iB.x*iA.z,iB.z);gl_Position=uVP*vec4(iA.x+cos(a)*r,1.9,iA.y+sin(a)*r,1);}`,
  `in vec2 c;flat in vec3 k;uniform sampler2D uDet;uniform float uNit;out vec4 o;${DRY}
void main(){float a=dryness(c.y*k.y,c.x,k.x,c.y)*smoothstep(0.,.4,c.y)*k.z;if(a<.02)discard;vec3 q=mix(mix(vec3(.10,.45,.37),vec3(.05,.24,.22),smoothstep(.2,.9,c.x)),vec3(.35,1.05,.80),uNit*.7);if(k.x<0.)q=mix(mix(vec3(.80,.47,.05),vec3(.52,.25,.03),smoothstep(.2,.9,c.x)),vec3(1.5,.95,.28),uNit*.7);o=vec4(q*a,a);}`,
);
// one straight stroke on the ground: iA = from x, z, to x, z; iB = half width, age 0 to 1, own number, height
const pSwipe = prog(
  `layout(location=0) in vec4 iA;layout(location=1) in vec4 iB;uniform mat4 uVP;out vec2 c;flat out vec3 k;void main(){c=vec2(float(gl_VertexID&1)*2.-1.,gl_VertexID>>1);vec2 d=iA.zw-iA.xy;float l=length(d)+1e-3;d/=l;k=vec3(iB.z,l,iB.y);vec2 p=mix(iA.xy,iA.zw,c.y)+vec2(-d.y,d.x)*c.x*iB.x*mix(.55,1.,c.y);gl_Position=uVP*vec4(p.x,iB.w,p.y,1);}`,
  `in vec2 c;flat in vec3 k;uniform sampler2D uDet;uniform float uNit;out vec4 o;${DRY}
void main(){float a=dryness(c.y*k.y,c.x,k.x,c.y*(1.-k.z*.9))*(1.-k.z)*.9*smoothstep(0.,.12,c.y);if(a<.02)discard;o=vec4(mix(vec3(.95,.62,.08),vec3(1.5,.90,.26),uNit)*a,a);}`,
);
const iArc = new Inst(48, 2),
  iSwipe = new Inst(24, 2),
  vMove = iArmy.va(),
  vArc = iArc.va(),
  vSwipe = iSwipe.va();
let swipes = [],
  dashing = null;

// ── the wash of a ring
const pDist = prog(
  QUAD,
  `in vec2 uv;uniform vec2 uP[96];uniform vec4 uBox;out vec4 o;void main(){vec2 p=uBox.xy+(uv*2.-1.)*uBox.z;float m=1e9,s=-1.;for(int i=0,j=95;i<96;j=i++){vec2 a=uP[i],b=uP[j],e=b-a,w=p-a,q=w-e*clamp(dot(w,e)/max(dot(e,e),1e-6),0.,1.);m=min(m,dot(q,q));if((a.y>p.y)!=(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)s=-s;}o=vec4(clamp(s*sqrt(m)/uBox.w*.5+.5,0.,1.));}`,
);
const WASH = `uniform sampler2D uDist,uDet;uniform vec4 uBox;uniform vec3 uC1,uC2;uniform float uG,uSd;
vec4 wash(vec2 p,out float lead){float d=(texture(uDist,(p-uBox.xy)/uBox.z*.5+.5).r-.5)*2.*uBox.w;vec4 a=texture(uDet,p/5.3+uSd),b=texture(uDet,p/19.+uSd*3.);float soft=1.-uEdge;
 float e=d+((a.r-.5)*1.0+(b.r-.5)*1.7+.55*smoothstep(.55,.8,a.b))*soft+.12,in1=smoothstep(0.,mix(.05,.20,soft),e),rim=in1*smoothstep(.70,.02,e);
 float front=uG*(uBox.w*1.2+1.4),q=d+(a.r-.5)*1.6+(b.r-.5)*2.,w=1.-smoothstep(front-.5,front+.15,q);lead=in1*w*smoothstep(front-1.5,front-.25,q)*smoothstep(1.,.75,uG);
 float two=smoothstep(.36,.62,b.r+(a.r-.5)*.45+.12*sin(d*.9+uSd*20.)),vein=smoothstep(.030,.0,abs(b.g-.5+(a.r-.5)*.08));
 float m=in1*w*mix(1.,.44+1.25*(b.r-.42)+.50*rim+.42*(a.b-.5)+.26*vein+.30*lead,soft);m=clamp(m,0.,.95);vec3 c=mix(uC1,uC2,two*.8)*(1.-.24*rim-.10*vein);return vec4(c*m,m);}`;
const pStamp = prog(
  `uniform vec4 uBox;out vec2 p;void main(){p=uBox.xy+(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*uBox.z;gl_Position=vec4(p/uHalf,0,1);}`,
  `in vec2 p;layout(location=0) out vec4 o;layout(location=1) out vec4 e;${WASH}
void main(){float D=(texture(uDist,(p-uBox.xy)/uBox.z*.5+.5).r-.5)*2.*uBox.w;vec4 a=texture(uDet,p/4.1+uSd),b=texture(uDet,p/17.+uSd*3.),h=texture(uDet,p/43.+uSd*2.);
 // a few broad pulls of a dry brush, all away from the middle: dark and torn where the powder lay, only a veil inside, and bare ground between them
 vec2 q=p-uBox.xy;float R=length(q);q/=R+1e-3;float ray=texture(uDet,q*.17+uSd*5.+R*.0035).b,wide=texture(uDet,q*.055+uSd*2.).r;
 float d=D+(b.r-.5)*3.4+(ray-.5)*3.2,band=smoothstep(-1.1,.9,d)*(1.-smoothstep(.9,2.4+uBox.w*.20,d))*smoothstep(.45,.57,ray*.50+wide*.30+a.r*.12+b.b*.14),veil=smoothstep(.2,4.,d)*smoothstep(.42,.58,h.r*.45+b.r*.25+ray*.20+b.b*.12);
 float vein=smoothstep(.022,.006,abs(b.r-.5+(a.r-.5)*.06))*band*smoothstep(.46,.60,h.b),m=clamp(band*.50+veil*.15,0.,.55)*mix(1.,1.25,uEdge);
 o=vec4(${SCORCH}*m,m);float g=vein*.7;o=o*(1.-g)+vec4(${LEAF}*g,g);e=vec4(0);}`,
);
const pFlood = prog(
  `uniform vec4 uBox;uniform mat4 uVP;out vec2 p;void main(){p=uBox.xy+(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*uBox.z;gl_Position=uVP*vec4(p.x,.045,p.y,1);}`,
  `in vec2 p;uniform float uNit,uAl;out vec4 o;${WASH}void main(){float l;vec4 v=wash(p,l);v.rgb*=mix(1.,.62,uNit);v.rgb+=vec3(1.7,.95,.30)*l*uNit;o=v*uAl;}`,
);
const FLOOD = 0.55; // seconds until the colour has reached the middle
let washes = []; // { box, c1, c2, sd, t, stamped, slot }
const washMaps = [0, 1, 2, 3].map(() => {
  const t = tex(160, 160, gl.R8, gl.LINEAR);
  return { t, f: fbo(t), free: true };
});
function paintRing(b) {
  let slot = washMaps.find((m) => m.free);
  if (!slot) {
    const old = washes.shift(); // the oldest one is dry by now
    if (!old.stamped) stampWash(old);
    slot = old.slot;
  }
  slot.free = false;
  const half = b.R + 3,
    P = new Float32Array(192);
  for (let k = 0; k < 96; k++) P.set(along(b, (k / 96) * b.len), k * 2);
  const box = [b.cx, b.cz, half, clamp(b.r, 3, 24)],
    c1 = onGround(b.pig || pigNames[b.id % 5]),
    c2 = b.pig ? c1.map((v, k) => clamp(v * 0.8 + [0.16, 0.08, 0.02][k], 0, 1)) : onGround(pigNames[(b.id + 2) % 5]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, slot.f);
  gl.viewport(0, 0, 160, 160);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  pDist.use({ uP: P, uBox: box });
  full();
  washes.push({ box, c1, c2, sd: R(), t: 0, stamped: false, slot });
  // and it splashes over the line
  for (let k = 0, n = clamp(b.len * 0.4, 6, 34); k < n; k++) {
    const [x, z] = along(b, R() * b.len),
      l = hypot(x - b.cx, z - b.cz) || 1,
      f = rr(0.5, 1.4 + b.R * 0.22);
    stain(x + ((x - b.cx) / l) * f, z + ((z - b.cz) / l) * f, rr(0.18, 0.75), k % 3 ? c1 : c2, 0.8);
  }
}
const washU = (w, g) => ({ uDist: 7, uDet: 3, uBox: w.box, uC1: w.c1, uC2: w.c2, uG: g, uSd: w.sd });
function stampWash(w) {
  w.stamped = true;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fDec);
  gl.viewport(0, 0, 2048, 2048);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  bindT(3, tDet);
  bindT(7, w.slot.t);
  pStamp.use(washU(w, 1));
  gl.bindVertexArray(vNone);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  bindT(5, tDec);
  gl.generateMipmap(gl.TEXTURE_2D);
}
let washAt = 0;
on('lights', () => {
  for (const b of burns)
    if (b.up >= 0 && !b.washed) {
      b.washed = true;
      paintRing(b);
    }
  const dt = clamp(clk - washAt, 0, 0.1);
  washAt = clk;
  for (let k = washes.length; k--;) {
    const w = washes[k];
    w.t += dt;
    if (!w.stamped && w.t >= FLOOD) stampWash(w);
    if (w.t > FLOOD + 0.35) {
      w.slot.free = true;
      washes.splice(k, 1);
    }
  }
});
function noStrokes() {
  washes = [];
  swipes = [];
  dashing = null;
  for (const m of washMaps) m.free = true;
}
on('reset', noStrokes);
on('chipback', noStrokes);
on('step', (dt) => {
  const h = hero;
  if (h.dash > 0 && h.alive) {
    if (!dashing) swipes.push((dashing = { x0: h.x, z0: h.z, x1: h.x, z1: h.z, t: 0, sd: R() }));
    dashing.x1 = h.x;
    dashing.z1 = h.z;
  } else dashing = null;
  for (let k = swipes.length; k--;) if (swipes[k] !== dashing && (swipes[k].t += dt * 2.4) > 1) swipes.splice(k, 1);
});
on(
  'drawClear',
  (C) => {
    gl.bindVertexArray(vNone);
    for (const w of washes) {
      bindT(7, w.slot.t);
      pFlood.use({ ...washU(w, min(1, w.t / FLOOD)), uVP: C.uVP, uNit: C.uNit, uAl: w.stamped ? clamp(1 - (w.t - FLOOD) / 0.35, 0, 1) : 1 });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  },
  -20,
);
on(
  'drawClear',
  (C) => {
    if (iArmy.n) {
      pMove.use({ uVP: C.uVP, uAsp: W / H, uDet: 3, uInk: C.uInk, uLine: style.skies[style.skies.length - 1].line, uNit: C.uNit });
      gl.bindVertexArray(vMove);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, iArmy.n);
    }
    iArc.n = iSwipe.n = 0;
    for (const b of blades)
      if (b.x !== undefined && iArc.n < iArc.max) {
        const r = hypot(b.x - hero.x, b.z - hero.z);
        iArc.d.set([b.x - cos(b.a) * r, b.z - sin(b.a) * r, r, b.a, min(1.5, (TAU / blades.length) * 0.8), 0.45, 0.9, iArc.n * 0.37], iArc.n++ * 8);
      }
    // the wave of a gong: four strokes that run outwards over the heads
    for (const o of rings)
      if (o.by === 'gong') for (let k = 0; k < 4 && iArc.n < iArc.max; k++) iArc.d.set([o.x, o.z, o.r, k * 1.571 + o.x + o.r * 0.12, 1.5, 0.75, 1.1 - 0.75 * (o.r / o.max) ** 3, -1 - k * 0.37], iArc.n++ * 8);
    for (const o of sweeps) {
      const q = o.t / o.d;
      for (let k = 0; k < 3 && iArc.n < iArc.max; k++) iArc.d.set([o.x, o.z, lerp(o.r0, o.r1, sqrt(q)), k * 2.094 + q * 5, 1.5, 0.42, 1 - q ** 3, (o.gold ? -1 : 1) * (1 + k * 0.37)], iArc.n++ * 8);
    }
    for (const s of swipes.slice(-iSwipe.max)) iSwipe.d.set([s.x0, s.z0, s.x1, s.z1, s.w || 0.62, s.t, s.sd, s.y || 0.5], iSwipe.n++ * 8);
    if (iArc.n) {
      iArc.send();
      pArc.use({ uVP: C.uVP, uDet: 3, uNit: C.uNit });
      gl.bindVertexArray(vArc);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 50, iArc.n);
    }
    if (iSwipe.n) {
      iSwipe.send();
      pSwipe.use({ uVP: C.uVP, uDet: 3, uNit: C.uNit });
      gl.bindVertexArray(vSwipe);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, iSwipe.n);
    }
  },
  -3,
);
// a quiet spot of paper behind the hero, just before he is drawn over everything: in the crowd he stands out by it. Beside a giant or a house there is none, it would
// look like a hole in them (`besideTall`). Nor when something hides him: then he is a red shape on it and nothing else
const pSpot = prog(
  `uniform mat4 uVP;uniform vec3 uAt,uX,uY;uniform float uR;out vec2 c;void main(){c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;gl_Position=uVP*vec4(uAt+(uX*c.x+uY*c.y)*uR,1);}`,
  `in vec2 c;uniform sampler2D uDet;uniform vec3 uPap;uniform float uNit,uK;out vec4 o;void main(){float n=texture(uDet,c*.18+.37).r,a=uK*smoothstep(1.,.30,length(c)+(n-.5)*.35)*mix(.42,.58,uNit);o=vec4(uPap*mix(1.03,.55,uNit)*a,a);}`,
);
const nextToTall = { k: 0, t: -1 };
function besideTall() {
  if (nextToTall.t === clk) return nextToTall.k;
  let yes = giants.some((g) => g.alive && hypot(g.x - hero.x, g.z - hero.z) < g.r + 9);
  for (let k = 0; k < 16 && !yes; k++) {
    const a = (k * TAU) / 8,
      r = k > 7 ? 5 : 2.5,
      p = floor((hero.x + sin(a) * r + HALF) * TALL),
      q = floor((hero.z + cos(a) * r + HALF) * TALL),
      n = GW * TALL;
    yes = p >= 0 && q >= 0 && p < n && q < n && tall[q * n + p] > 2.2;
  }
  nextToTall.k = clamp(nextToTall.k + (yes ? 1 : -1) * clamp(clk - nextToTall.t, 0, 0.1) * 5, 0, 1);
  nextToTall.t = clk;
  return nextToTall.k;
}
function quietSpot(C, x, y, z) {
  pSpot.use({ uVP: C.uVP, uAt: [x, y, z], uX: cam.v.x, uY: cam.v.y, uR: 0.052 * cam.D, uDet: 3, uPap: C.uPap, uNit: C.uNit, uK: 1 - max(turn.hid, besideTall()) });
  gl.bindVertexArray(vNone);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

prog.later = true; // what the files after this one paint with is not needed for the title: engine/clock.js orders it when the title stands
