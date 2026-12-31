// ───────── round the Wall in the Snow, painted: mountains as strokes on empty paper, the wall on their ridge, fire on its towers, and the snow that comes down
// a gate tower: stone foot, a hall of red wood, two roofs one above the other
function wlGateTower(m) {
  m.box(0, 3.3, 0, 2.9, 3.5, 2.75, 0, 1, 0.9, 0.9);
  m.box(0, 6.95, 0, 2.85, 0.16, 2.7, 0, 2);
  for (const x of [-1, 0, 1]) for (const z of [-1, 1]) m.box(x * 2.0, 8.0, z * 1.9, 0.17, 1.0, 0.17, 0, 15);
  m.box(0, 8.0, 0, 1.7, 1.0, 1.55, 0, 12);
  roofOn(m, 3.6, 3.3, 1.5, 8.9, 11, 0.7);
  m.box(0, 10.5, 0, 1.25, 0.6, 1.1, 0, 15);
  roofOn(m, 2.4, 2.1, 1.7, 10.9, 11, 0.6);
  m.box(0, 12.65, 0, 0.6, 0.1, 0.12, 0, 11);
  // a long red banner on each side: here one gets through
  for (const s of [-1, 1]) m.box(0, 4.1, s * 2.78, 0.62, 2.0, 0.05, 0, 15, 1, 0.94);
}
// a great tower with battlements and a basket for the fire; h: height, w: half its width, deep: how far its foot goes down
function wlBigTower(m, h, w, deep = 2) {
  m.box(0, (h - deep) / 2, 0, w, (h + deep) / 2, w, 0, 1, 0.84, 0.84);
  m.box(0, h + 0.2, 0, w * 0.98, 0.3, w * 0.98, 0, 1).box(0, h + 0.52, 0, w * 0.9, 0.05, w * 0.9, 0, 2);
  const n = max(2, Math.round(w / 1.1));
  for (let k = -n; k <= n; k++)
    for (const s of [-1, 1]) {
      const a = (k / n) * w * 0.86,
        b = s * w * 0.87,
        c = (w / n) * 0.3;
      m.box(a, h + 1.0, b, c, 0.52, 0.22, 0, 1).box(b, h + 1.0, a, 0.22, 0.52, c, 0, 1);
    }
  for (const y of [0.45, 0.72]) for (const s of [-1, 1]) m.box(0, h * y, s * w * 0.95, 0.24, 0.5, w * 0.1, 0, 14).box(s * w * 0.95, h * y, 0, w * 0.1, 0.5, 0.24, 0, 14); // prettier-ignore
  const r = w * 0.33;
  m.lathe([[r * 0.3, h + 0.5], [r * 0.4, h + 1.4], [r, h + 2.0], [r * 0.92, h + 2.05], [r * 0.3, h + 1.8]], 9, 0, 12); // prettier-ignore
}
const wlPic = {};
function wlFarMesh() {
  const d = wlFarGrid(),
    m = new Mesh(),
    w = new Mesh(),
    id = new Int32Array(d.length).fill(-1),
    at = (p, q) => d[clamp(q, 0, WLF.nz - 1) * WLF.nx + clamp(p, 0, WLF.nx - 1)];
  const point = (p, q) => {
    const o = q * WLF.nx + p;
    if (id[o] < 0) {
      id[o] = m.v.length / 8;
      m.v.push(WLF.x0 + p * 4, at(p, q) - 0.05, WLF.z0 + q * 4, ...norm([at(p - 1, q) - at(p + 1, q), 8, at(p, q - 1) - at(p, q + 1)]), 0, 10);
    }
    return id[o];
  };
  for (let q = 0; q + 1 < WLF.nz; q++)
    for (let p = 0; p + 1 < WLF.nx; p++) {
      if (max(at(p, q), at(p + 1, q), at(p, q + 1), at(p + 1, q + 1)) < 0.05) continue;
      const a = point(p, q),
        b = point(p + 1, q),
        c = point(p, q + 1),
        e = point(p + 1, q + 1);
      m.i.push(a, c, e, a, e, b);
    }
  for (let i = 0; i + 1 < wlOuter.length; i++) {
    const A = wlOuter[i],
      B = wlOuter[i + 1],
      ya = wlRidge(A),
      yb = wlRidge(B),
      c = (P, s, k, y) => [P[0] + P[3] * s * k, y, P[1] - P[2] * s * k];
    for (const s of [-1, 1]) {
      face(w, c(A, s, 3.3, ya - 4), c(B, s, 3.3, yb - 4), c(B, s, 2.7, yb + 6.5), c(A, s, 2.7, ya + 6.5), [A[3] * s, 0.2, -A[2] * s], 1);
      for (const k of [0.25, 0.75])
        putAt(w, lerp(A[0], B[0], k) + A[3] * s * 2.6, lerp(ya, yb, k) + 6.5, lerp(A[1], B[1], k) - A[2] * s * 2.6, atan2(A[2], A[3]), (m) =>
          m.box(0, 0.3, 0, 0.22, 0.45, 0.76, 0, 1).box(0, 1.05, 0, 0.26, 0.4, 0.42, 0, 1),
        );
    }
    face(w, c(A, -1, 2.7, ya + 6.5), c(B, -1, 2.7, yb + 6.5), c(B, 1, 2.7, yb + 6.5), c(A, 1, 2.7, ya + 6.5), [0, 1, 0], 2);
  }
  for (const f of wlTops) if (!f.in) putAt(w, f.x, f.y - 13.4, f.z, f.a, (m) => wlBigTower(m, 11.3, 4.4, 6));
  return [m.done(), w.done()];
}
const wlFlames = new Float32Array(32 * 4);
function wlPrograms() {
  wlPic.p = prog(
    `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aM;uniform mat4 uVP;out vec3 vP,vN;flat out float vM;void main(){vP=aP;vN=aN;vM=aM.y;gl_Position=uVP*vec4(aP,1);}`,
    LIT +
      WL_SNOW +
      `uniform vec4 uBe[32];uniform float uBare;uniform vec4 uAv;in vec3 vP,vN;flat in float vM;out vec4 o;
void main(){vec3 P=vP,N=normalize(vN);float g,lit=dot(N,uSun)*.5+.5,ink=0.,key=.34,D=length(P-uEye),near=smoothstep(230.,110.,D),rim=0.;vec4 a=texture(uDet,vec2(P.x+P.y*.5,P.z)/9.),b=texture(uDet,P.xz/61.+.3);vec3 c=sheet(P.xz,g);
 if(vM>9.5&&vM<10.5){ // strokes run down where it is steep; what lies flat is empty paper
  float sl=1.-N.y,hi=smoothstep(3.,40.,P.y),st=texture(uDet,vec2(P.x*.041+P.z*.027,P.y*.010+b.r*.08)).b,s2=texture(uDet,vec2(P.x*.013-P.z*.017,P.y*.006)).r,s3=texture(uDet,vec2(P.x*.16+P.z*.11,P.y*.035)).b;
  float steep=smoothstep(.13,.42,sl+(a.r-.5)*.10*near);
  ink=steep*(.16+.95*smoothstep(.47,.66,st+(.55-lit)*.55)*smoothstep(.30,.62,s2+hi*.12)+.40*near*smoothstep(.56,.70,s3)*(1.-lit));
  // after the snow has come down the northern slopes are black rock
  ink+=uBare*smoothstep(-96.,-120.,P.z)*smoothstep(.05,.24,sl)*(.35+.65*smoothstep(.40,.62,st+.12*a.r));
  // the mountains are cloth over a frame: seams, and stitches on both sides of them
  float su=(P.x+.35*P.z)/19.,sw=max(fwidth(su)*19.,.05),se=abs(fract(su+.03*sin(P.z*.05))-.5)*19.;ink+=smoothstep(2.,6.,P.y)*(.55*smoothstep(.16+sw,.03,se)+.35*step(.5,fract((P.y+P.z)*.45))*smoothstep(.16+sw,.03,abs(se-.75)));
  // small trees in the folds: fewer towards the field, a lighter side where snow lies on them
  vec2 q=P.xz/vec2(2.1,2.6),i=floor(q);float h=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);vec2 l=fract(q)-.5-(vec2(h,fract(h*37.))-.5)*.5;float gr=smoothstep(.40,.62,texture(uDet,P.xz/83.).r+.10*(1.-hi));
  float wd=(l.y+.42)*.42*(.72+.28*fract(l.y*5.+.3));vec2 tc=(i+.5)*vec2(2.1,2.6);float te=max(abs(tc.x)-97.,-97.-tc.y);ink+=step(.45+.35*smoothstep(26.,6.,te),h)*step(5.+7.*fract(h*91.),te)*gr*smoothstep(wd+.03,wd-.03,abs(l.x))*step(-.42,l.y)*step(l.y,.34)*smoothstep(27.,14.,P.y)*(1.-uBare*.8)*near*(l.x+.03*sin(l.y*40.)<0.?.62:1.);
  float e=max(abs(P.x)-97.,-97.-P.z);rim=smoothstep(46.,2.,e+(b.r-.5)*26.)*smoothstep(9.,2.,P.y);if(rim>.01){vec3 bl;snowLight(P.xz,texture(uDet,P.xz/7.),texture(uDet,P.xz/53.+.3),rim,1.-.72*uNit,c,ink,bl);}
  if(rim>.05)c=mix(c,c*uTint,(1.-shad1(P,N))*uShK*.85*rim); // the shadows of the field do not end at its border
  c*=mix(vec3(1.),mix(vec3(.60,.70,.96),vec3(1.75,1.66,1.48),smoothstep(.60,.95,lit)),uNit*(1.-rim));}
 else{vec2 T=normalize(vec2(-N.z,N.x)+1e-4);float u=dot(P.xz,T),v=P.y*.95,r=floor(v);vec2 e=abs(fract(vec2(u*.62+.5*mod(r,2.),v))-.5);float far=smoothstep(150.,50.,D),jn=smoothstep(.42,.49,max(e.x,e.y));
  if(N.y>.5){ink=.10+.1*a.r;key=.62;}
  else{ink=.26+.50*(1.-lit)+.34*jn*far*(.5+a.b)+.25*smoothstep(.55,.7,b.a);key=.80;ink*=1.-.55*smoothstep(.55,.75,a.b);}
  if(vM>13.5){ink=1.6;key=1.;}if(vM>11.5&&vM<12.5)ink=1.1;
  c*=mix(1.,.75+.4*lit,uNit);}
 c=inkOn(c,ink*mix(1.,.75,uNit));
 vec3 w=vec3(0);for(int i=17;i<32;i++){vec4 B=uBe[i];if(B.w<=0.)continue;vec3 d=B.xyz-P;float q=dot(d,d);w+=vec3(1.5,.58,.15)*B.w*(.35+.65*max(dot(N,d)/sqrt(q),0.))/(1.+q*.012);}
 c+=w*(.25+.75*b.b)*mix(.35,1.,uNit);
 // air: valleys full of mist, far peaks pale
 float n=texture(uDet,P.xz/140.+vec2(uT*.0016,0.)).a,f=.92*smoothstep(8.5,.5,P.y+(n-.5)*9.);f=max(f,.62*smoothstep(-128.,-235.,P.z+(n-.5)*30.)*smoothstep(75.,20.,P.y));f=max(f,1.-exp(-pow(D/330.,2.)));if(vM<9.5||vM>10.5)f*=.35;f=clamp(f,0.,1.);
 // at their feet the snow of the field goes on, without a border
 f*=1.-rim;
 // the ridges keep a fine line, however far away they are
 o=vec4(mix(c,uPap,f),key*(1.-smoothstep(.80,1.,smoothstep(8.5,.5,P.y+(n-.5)*9.))));}`,
  );
  // flames (0) and their smoke (1), upright sheets that face the eye
  wlPic.f = prog(
    `uniform mat4 uVP;uniform vec4 uBe[32],uS[8];uniform vec3 uX;uniform float uK,uT;out vec2 q;flat out vec2 k;void main(){int i=gl_InstanceID;vec4 B=uBe[i];float s=uS[i>>2][i&3]*(.5+.5*B.w);q=vec2(gl_VertexID&1,gl_VertexID>>1);k=vec2(float(i),B.w);
 vec2 z=uK<.5?vec2(2.6,5.4):vec2(5.5,21.);vec3 P=B.xyz+uX*(q.x*2.-1.)*z.x*s+vec3(0,(q.y*z.y-(uK<.5?.9:-1.))*s,0);if(uK>.5)P.x+=q.y*q.y*6.*s;gl_Position=B.w>.01?uVP*vec4(P,1):vec4(2,2,2,1);}`,
    `uniform sampler2D uDet;uniform float uK,uT,uNit;uniform vec3 uInk,uPap;in vec2 q;flat in vec2 k;out vec4 o;void main(){float x=q.x*2.-1.,y=q.y;
 if(uK<.5){float yy=(y-.16)/.84,n=texture(uDet,vec2(x*.10+k.x*.37,yy*.16-uT*.33)).r,n2=texture(uDet,vec2(x*.22+k.x*.71,yy*.30-uT*.55)).b,w=(1.-yy)*(.34+.62*smoothstep(-.1,.25,yy))*(.35+1.35*n)*smoothstep(-.19,.05,yy),e=abs(x+(n2-.5)*.7*yy);
  float b=smoothstep(w,w-.05,e)*step(-.18,yy),in2=smoothstep(w*.68,w*.68-.05,e+max(0.,yy-.45)*.5),in3=smoothstep(w*.36,w*.36-.05,e+max(0.,yy-.22)*.7);
  vec3 c=mix(vec3(.85,.19,.06),vec3(1.9,.42,.10),uNit);c=mix(c,mix(vec3(.96,.52,.10),vec3(2.3,1.05,.22),uNit),in2);c=mix(c,mix(vec3(1.,.86,.42),vec3(2.6,2.0,.95),uNit),in3);
  float gl=exp(-dot(vec2(x,yy*1.6-.5),vec2(x,yy*1.6-.5))*3.2)*(.9+.1*sin(uT*13.+k.x));vec3 hal=vec3(1.,.42,.12)*gl*mix(.16,.55,uNit)*smoothstep(1.,.6,abs(x))*smoothstep(0.,.1,y)*smoothstep(1.,.85,y);o=vec4(c*b+hal*(1.-b),b)*k.y;}
 else{float n=texture(uDet,vec2(x*.12+k.x*.3,y*.30-uT*.045)).r,m=texture(uDet,vec2(x*.3+k.x*.3,y*.8-uT*.09)).b,w=.18+.62*y;float a=smoothstep(.0,.22,n+.4*m-.42-.22*smoothstep(w*.4,w,abs(x))-.12*y)*smoothstep(w,w*.6,abs(x))*smoothstep(0.,.06,y)*smoothstep(1.,.55,y);a*=mix(.62,.35,uNit)*k.y;vec3 c=mix(mix(uInk,uPap,.12),uPap*.55,uNit*.6);c+=vec3(1.,.4,.1)*exp(-y*9.)*uNit;o=vec4(c*a,a);}}`,
  );
  // the snow that comes down: its shape is worked out here, its billows are painted
  wlPic.s = prog(
    `layout(location=0) in vec3 aP;layout(location=1) in vec2 aN;uniform mat4 uVP;out vec3 vP;out vec2 q;void main(){vP=aP;q=aN;gl_Position=uVP*vec4(aP,1);}`,
    LIT +
      `uniform float uRun,uSink;in vec3 vP;in vec2 q;out vec4 o;
void main(){float x=q.x,b=q.y;vec2 u=vec2(x*.03,(b*.7-vP.y*1.1+uRun)*.03);float n=texture(uDet,u).r*.6+texture(uDet,u*2.3+.3).b*.4;
 // the calm body behind the puffs: two flat tones; at its end it thins out over the ground
 if(b<1.5||n>(1.-uSink)*smoothstep(100.,45.,b)*1.5+.02)discard;
 vec3 c=mix(uPap*vec3(.93,.95,.98),vec3(.50,.58,.73),uNit*.76);c=mix(c,c*vec3(.88,.91,.95),smoothstep(.50,.54,n+.10*sin(x*.2+b*.3)));
 float f=1.-exp(-pow(length(vP-uEye)/330.,2.));o=vec4(mix(c,uPap,f*.6),1.05*(1.-f)*smoothstep(80.,20.,b));}`,
  );
}
// the clouds of the snow: round puffs with a scalloped edge, as the old prints draw them
function wlPuffProgram() {
  wlPic.q = prog(
    `layout(location=0) in vec4 iA;uniform mat4 uVP;uniform vec3 uX,uY;out vec2 q;out vec3 vP;flat out float k,R;void main(){R=iA.w;q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;k=fract(sin(float(gl_InstanceID)*12.9898)*43758.5453);vP=iA.xyz+(uX*q.x+uY*q.y)*iA.w;gl_Position=uVP*vec4(vP,1);}`,
    `uniform vec3 uPap,uInk,uEye;uniform float uNit;in vec2 q;in vec3 vP;flat in float k,R;out vec4 o;
void main(){float a=atan(q.y,q.x),r=length(q),n=floor(5.+4.*k),e=.86+.13*abs(sin(a*n*.5+k*40.));if(r>e)discard;
 // light from above on the left; below a flat tone with a scalloped edge, and one or two curls of ink
 vec2 m=q-vec2(-.18,.26);float s=length(m)+.05*sin(a*n+k*9.),tone=smoothstep(.74,.78,s),deep=smoothstep(1.02,1.06,s);
 float c1=abs(length(q-vec2(.18,-.2))-.42),curl=smoothstep(.030,.012,c1)*step(.15,sin(a+k*6.+2.))*step(.35,k);
 vec3 c=mix(uPap*1.06,vec3(.62,.70,.84),uNit*.72);c=mix(c,mix(uPap*vec3(.80,.83,.88),vec3(.40,.48,.64),uNit*.8),tone);c=mix(c,mix(uPap*vec3(.62,.66,.73),vec3(.25,.31,.46),uNit*.85),deep);c=mix(c,uInk,curl*mix(.55,.35,uNit));
 // the brush line round it, bolder below on the right
 float w=(.10+.22*smoothstep(-.6,.9,dot(q,vec2(.45,-.75))))/R+fwidth(r)*.8;c=mix(c,mix(uInk,vec3(.12,.16,.28),uNit),smoothstep(e-w,e-w*.6,r)*.9);
 float f=1.-exp(-pow(length(vP-uEye)/330.,2.));o=vec4(mix(c,uPap,f*.6),(.86+.42*fract(k*7.))*(1.-f));}`,
  );
  wlPic.qi = new Inst(700, 1);
  wlPic.qv = wlPic.qi.va();
}
const wlPUFF = Array.from({ length: 700 }, (_, k) => [12.9, 78.2, 39.4, 3.7].map((n) => abs(sin((k + 1) * n) * 43758.5) % 1));
places.wall.mountains = () => wlPic.m;
function wlUniforms(C) {
  wlTops.forEach((f, k) => k < 32 && wlFlames.set([f.x, f.y, f.z, f.v], k * 4));
  return { ...C, uBe: wlFlames, uS: (wlPic.sizes ||= new Float32Array(32).map((_, k) => wlTops[k]?.s || 1)), uBare: wl.bare || 0, uX: cam.v.x };
}
// where its front is at x
function wlSnowZ(x) {
  const f = wl.fall,
    T = f.T,
    inField = f.z > -99;
  if (inField && abs(x) <= 96) return wlFront[clamp(floor((x + 97) / 2), 0, wlFront.length - 1)];
  const z = wlFallZ(f, T) + 4 * sin(x * 0.07 + 1.3) + 2.4 * sin(x * 0.17 + T * 1.1) - 3 + 7 * sin(x * 0.031 + 2) * clamp((-100 - f.z) / 20, 0, 1);
  return inField ? min(z, -20 + abs(x) * 0.1) : z;
}
// first it rises behind the wall over the mountains like a cloud, then it pours over it
const wlTall = (f) => (f.T < f.tot ? 8 + 26 * clamp(f.T / 1.4, 0, 1) * clamp((-104 - f.z) / 38, 0, 1) : 11) * (1 - f.sink);
// it rolls: every puff begins small at the front, grows, is left behind and sinks
function wlPuffs(C) {
  if (!wlPic.q) wlPuffProgram();
  const f = wl.fall,
    I = wlPic.qi,
    wide = cam.wide ? 260 : 150,
    far = f.z < -99,
    tall = wlTall(f),
    d = I.d;
  I.n = 0;
  for (const [h, u, v, s] of wlPUFF) {
    const a = h * wide,
      x = a + floor((cam.x - a) / wide + 0.5) * wide,
      t = (u + f.T * (0.3 + 0.25 * v)) % 1, // 0 at the front, 1 left behind
      high = sin(PI * min(1, 0.1 + t * 0.95)) * (0.55 + 0.45 * v),
      r = (2.2 + (far ? 8.5 : 5.5) * t ** 0.7 * (0.5 + 0.5 * s)) * min(1, (1 - t) * 5) * (1 - f.sink) * smoothSide(x);
    if (r < 0.3) continue;
    const z = wlSnowZ(x) - (far ? 30 : 34) * t + 0.8;
    d.set([x, wlFar(x, z) + tall * high * 0.9 + r * 0.35, z, r], I.n++ * 4);
  }
  if (!I.n) return;
  I.send();
  wlPic.q.use({ ...C, uX: cam.v.x, uY: cam.v.y });
  gl.bindVertexArray(wlPic.qv);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, I.n);
}
// the shape of the snow: along x every 4 m, from its front back
const wlBACK = [0, 0.7, 2.2, 4.4, 7.2, 11, 16, 23, 32, 44, 60, 80, 104],
  wlHIGH = [0, 0.5, 0.85, 1, 0.98, 0.86, 0.7, 0.55, 0.42, 0.3, 0.2, 0.1, 0];
function wlSnowShape() {
  const f = wl.fall,
    nx = 97,
    ny = wlBACK.length,
    T = f.T;
  wlPic.buf ||= new Float32Array(nx * ny * 5);
  const d = wlPic.buf,
    tall = wlTall(f) * 0.34;
  let o = 0;
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const x = i * 4 - 192,
        lump = 1 + 0.32 * sin(x * 0.21 + T * 1.7) * sin(x * 0.083 - T) + 0.2 * sin(x * 0.47 - T * 2.3 + j * 0.6);
      let z = wlSnowZ(x);
      z -= wlBACK[j] * (1 + 0.1 * sin(x * 0.13 + j));
      const y = wlFar(x, z) + tall * wlHIGH[j] * lump * smoothSide(x);
      d[o++] = x;
      d[o++] = y - (j ? 0 : 0.4);
      d[o++] = z;
      d[o++] = x;
      d[o++] = wlBACK[j];
    }
  if (!wlPic.va) {
    wlPic.va = gl.createVertexArray();
    wlPic.vb = gl.createBuffer();
    gl.bindVertexArray(wlPic.va);
    gl.bindBuffer(gl.ARRAY_BUFFER, wlPic.vb);
    gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    const l = [];
    for (let j = 0; j + 1 < ny; j++)
      for (let i = 0; i + 1 < nx; i++) {
        const a = j * nx + i;
        l.push(a, a + 1, a + nx + 1, a, a + nx + 1, a + nx);
      }
    wlPic.n = l.length;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(l), gl.STATIC_DRAW);
  } else {
    gl.bindVertexArray(wlPic.va);
    gl.bindBuffer(gl.ARRAY_BUFFER, wlPic.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, d);
  }
}
const smoothSide = (x) => clamp((190 - abs(x)) / 40, 0, 1);
on(
  'drawSolid',
  (C) => {
    if (!inPlace('wall')) return;
    // the avalanche is painted once in the first picture, onto no point at all: its programs are ready when it comes
    const first = !wlPic.p,
      was = wl.fall;
    if (first) {
      wlPrograms();
      wl.fall = { T: 1, t: 0, tot: 10, sink: 0, z: -158 };
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, 0, 0);
    }
    wlPic.m ||= wlFarMesh();
    const U = wlUniforms(C);
    // seen from the middle of the field nothing of it is in the picture
    if (cam.wide || cam.p < 0.9 || max(abs(cam.x) + 34, -cam.z + 26) + 14 * abs(sin(cam.yaw)) > 92) {
      wlPic.p.use(U);
      wlPic.m.forEach((m) => m.draw());
    }
    if (wl.fall) {
      wlSnowShape();
      gl.disable(gl.CULL_FACE);
      wlPic.s.use({ ...C, uRun: wl.fall.T * -9, uSink: wl.fall.sink });
      gl.bindVertexArray(wlPic.va);
      gl.drawElements(gl.TRIANGLES, wlPic.n, gl.UNSIGNED_SHORT, 0);
      wlPuffs(C);
      gl.enable(gl.CULL_FACE);
    }
    if (first) {
      gl.disable(gl.SCISSOR_TEST);
      wl.fall = was;
    }
    pWorld.use(C);
  },
  4,
);
on('drawClear', (C) => {
  if (!inPlace('wall') || !wlPic.f || !wlTops.some((f) => f.v > 0.01)) return;
  const U = wlUniforms(C);
  gl.bindVertexArray(vNone);
  for (const k of [1, 0]) {
    wlPic.f.use({ ...U, uK: k, uDet: 3, uT: clk });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, min(32, wlTops.length));
  }
});
on('lights', () => {
  if (!inPlace('wall')) return;
  for (const f of wlTops)
    if (f.in && f.v > 0.01) {
      const v = f.v * (1 + 0.14 * sin(clk * 11 + f.x) + 0.08 * sin(clk * 17.3 + f.z));
      light(f.x, f.z, 11 + 4 * f.s, 7, 4.6 * v, 1.9 * v, 0.55 * v, 0);
    }
});
