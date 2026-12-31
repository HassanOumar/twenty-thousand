// ───────── how the Wall in the Snow looks: empty paper, a little ink
// The snow and the light on it: the wind has drawn long soft waves into it; it is warm where it lies high, a pale blue in the wide hollows; drifts lie across,
// each with a sharp crest and a blue back. The field and the feet of the mountains round it (places/wall-mountains.js) are one snow. on: how much, a, b: noises
const WL_SNOW = `// by night: how the moon lies on a slope. Silver on what looks up and to it, deep blue on what turns away
vec3 moonOn(float lit){return mix(vec3(.10,.145,.29),mix(vec3(.225,.295,.46),vec3(.50,.59,.74),smoothstep(.80,.97,lit)),smoothstep(.50,.78,lit));}
void snowLight(vec2 p,vec4 a,vec4 b,float on,float day,inout vec3 c,inout float ink,out vec3 blue){float dr=texture(uDet,vec2(p.x*.016+b.a*.12,p.y*.055+b.r*.10)).r;ink+=on*(.075*smoothstep(.50,.60,dr)*smoothstep(.74,.60,dr)+.05*smoothstep(.52,.72,b.a));
 float hol=textureLod(uDet,p/71.+.17,2.5).r*.7+textureLod(uDet,p/29.,2.).b*.3+(a.r-.5)*.02;blue=mix(vec3(.80,.875,.985),vec3(.80,.87,1.03),uNit);
 c*=mix(vec3(1.),mix(vec3(1.015,1.,.97),blue,smoothstep(.44,.60,hol)*.85),day*on);
 // by night the moon lies on what is high, in broad soft waves; the hollows go deep blue
 c*=mix(vec3(1.),mix(vec3(1.56,1.52,1.38),vec3(.66,.76,.98),smoothstep(.44,.56,textureLod(uDet,vec2(p.x/97.+p.y/260.,p.y/52.)+.6,2.).r*.75+hol*.25)),uNit*on);
 float dn=p.y*.105+p.x*.035+1.3*sin(p.x*.041+.6)+(textureLod(uDet,p/47.,2.5).b-.5)*2.2,ds=fract(dn),dm=smoothstep(.45,.58,textureLod(uDet,p/89.+.4,3.).b+.12*sin(floor(dn)*2.4))*on;
 c*=mix(vec3(1.),blue*vec3(.93,.96,1.),day*dm*smoothstep(.0,.02,ds)*smoothstep(.55,.0,ds+(a.b-.5)*.06));ink+=dm*.20*smoothstep(.030,.0,abs(ds-.015))*smoothstep(.35,.6,a.g);c+=vec3(.13,.15,.17)*uNit*dm*smoothstep(.90,.985,ds)*smoothstep(.30,.55,a.g);}`;
places.wall.style = {
  use: 'snow',
  // by day the light is warm and the shadows blue; at dusk rose, then violet; the night is that of the technique
  skies: [
    { s: 0, sun: [-0.8, 0.5, 0.42], paper: [0.965, 0.955, 0.935], ink: [0.1, 0.13, 0.21], lite: [0.95, 0.95, 0.95], tint: [0.69, 0.78, 0.945], line: [0.11, 0.12, 0.19], near: [1.03, 1, 0.95], away: [0.93, 0.97, 1.05], nit: 0, fire: 0.1, sh: 1 }, // prettier-ignore
    { s: 45, sun: [-0.88, 0.32, 0.32], paper: [0.97, 0.93, 0.89], tint: [0.7, 0.74, 0.94], near: [1.04, 0.99, 0.92], away: [0.91, 0.95, 1.06], nit: 0.03, fire: 0.16 }, // prettier-ignore
    { s: 72, sun: [-0.94, 0.2, 0.26], paper: [0.955, 0.86, 0.83], ink: [0.12, 0.1, 0.2], lite: [0.95, 0.85, 0.83], tint: [0.74, 0.69, 0.9], line: [0.12, 0.09, 0.18], near: [1.06, 0.98, 0.92], away: [0.88, 0.88, 1.05], nit: 0.07, fire: 0.24 }, // prettier-ignore
    { s: 90, sun: [-0.96, 0.15, 0.24], paper: [0.775, 0.675, 0.755], ink: [0.09, 0.08, 0.18], lite: [0.85, 0.74, 0.79], tint: [0.7, 0.67, 0.9], near: [1.1, 0.97, 0.9], away: [0.82, 0.86, 1.07], nit: 0.28, fire: 0.36, sh: 0.7 }, // prettier-ignore
    { s: 98, paper: [0.54, 0.5, 0.63], ink: [0.06, 0.06, 0.14], lite: [0.7, 0.67, 0.76], line: [0.09, 0.08, 0.16], near: [1.12, 0.98, 0.92], away: [0.82, 0.9, 1.07], nit: 0.56, fire: 0.45, sh: 0 }, // prettier-ignore
    { s: 99, sun: [0.42, 0.72, -0.4], sh: 0 },
    { s: 106, paper: [0.33, 0.36, 0.48], ink: [0.05, 0.06, 0.11], lite: [0.6, 0.65, 0.74], line: [0.6, 0.64, 0.72], near: [1.06, 1, 0.95], away: [0.9, 0.96, 1.05], nit: 0.8, fire: 0.5, sh: 0.4 }, // prettier-ignore
    { s: 122, paper: [0.17, 0.215, 0.32], ink: [0.03, 0.042, 0.085], lite: [0.5, 0.57, 0.68], tint: [0.47, 0.55, 0.79], line: [0.78, 0.84, 0.92], near: [1.03, 1, 0.95], away: [0.95, 0.98, 1.04], nit: 1, fire: 0.62, sh: 0.8 }, // prettier-ignore
  ],
  mats: [
    [0.95, 0.955, 0.955, 0.5], // 10 snow on hills and roofs
    [0.2, 0.21, 0.25, 0.95], // 11 roof tiles
    [0.27, 0.25, 0.25, 0.8], // 12 wood
    [0.95, 0.955, 0.955, 0.8], // 13 loose snow
    [0.12, 0.12, 0.15, 1.3], // 14 arrows, iron
    [0.7, 0.13, 0.08, 1.2], // 15 red wood, banners
    [0.9, 0.4, 0.46, 1.1], // 16 plum blossom
    [1.0, 0.76, 0.4, 1.4], // 17 light in a lantern
  ],
  snowcap: 9, // snow on heads and shoulders of the soldiers, as much as there is room for (uSnow, soldiers/figure-paint.js)
  each(C) {
    if (wl.dirty || draw.f % 6 === 0) wl.map.send();
    wl.dirty = 0;
    C.uSnowMap = 9;
    C.uDrain = fading.now();
    C.uIce = wlICE;
    C.uGold = wl.gold = (wl.gold || 0) + ((wl.paint || 0) - (wl.gold || 0)) * 0.012; // pots that got through: places/orders-look-snow.js
  },
  // asked for when one arrives: DRAIN stands in a later file (places/orders-things.js)
  get glsl() {
    return `${DRAIN}${WL_SNOW}uniform highp sampler2D uSnowMap;uniform float uGold;uniform vec4 uIce[5];
float iceAt(float z){float t=clamp((z+102.)/12.,0.,17.99);int i=int(t),j=i+1;t=fract(t);t*=t*(3.-2.*t);return mix(uIce[i>>2][i&3],uIce[j>>2][j&3],t);}`;
  },
  ground: `
 vec4 M=texture(uSnowMap,gm(p));float bare=smoothstep(.60,.36,M.r+(a.r-.5)*.55+(a.b-.5)*.22)*in1;
 float day=1.-.72*uNit;vec3 blue;snowLight(p,a,b,1.-bare,day,f.c,f.ink,blue);
 // where many have walked the snow is trodden: a blue furrow
 float tr=smoothstep(.10,.85,M.g+(a.r-.5)*.15)*(1.-bare);f.c*=mix(vec3(1.),blue*vec3(.90,.92,.95),tr*.7);
 // the frozen stream: green ice under blown snow, cracks, a blue edge under the bank
 float ix=iceAt(p.y),is=iceAt(p.y+1.)-ix,di=abs(p.x-ix)/sqrt(1.+is*is)-2.2-.45*sin(p.y*.31)-(b.r-.5)*1.2-(a.r-.5)*.25;if(di<2.&&in1>.01){
  float on=smoothstep(.06,-.06,di);vec2 g=vec2(p.x-ix,p.y);vec3 ice=mix(mix(vec3(.70,.82,.83),vec3(.47,.67,.73),smoothstep(-.2,-2.2,di)),mix(vec3(.20,.33,.44),vec3(.11,.21,.32),smoothstep(-.2,-2.2,di)),uNit);
  // cracks: long bent lines and short ones between them
  float c1=abs(fract(g.x*.16+.5+.23*sin(g.y*.21)+.10*sin(g.y*.63+1.)+(b.b-.5)*.5)-.5),c2=abs(fract(g.y*.11+.35*sin(g.x*.8+floor(g.y*.11)*3.)+(a.b-.5)*.10)-.5),cr=max(smoothstep(.022,.006,c1),smoothstep(.014,.004,c2)*step(.45,w.r+.1));
  float bl=smoothstep(.50,.56,textureLod(uDet,vec2(g.x*.045,g.y*.017)+.3,1.).b+(a.b-.5)*.10);ice=mix(ice,f.c,bl*.85);f.c=mix(f.c,ice,on);f.ink=f.ink*(1.-on*.8);f.c=mix(f.c,mix(vec3(.97,1.,.99),vec3(.50,.66,.76),uNit),on*(1.-bl)*cr*.75);
  f.c*=mix(vec3(1.),blue*vec3(.86,.90,.95),smoothstep(1.2,.05,di)*(1.-on)*.9);f.ink+=.6*smoothstep(.10,.02,abs(di))*smoothstep(.3,.5,a.g);bare*=1.-on;}
 // bare ground: wet earth
 // brown earth with stones and old grass, never a dark hole
 f.c=mix(f.c,mix(vec3(.66,.50,.34),vec3(.205,.195,.225),uNit)*(.80+.45*a.b),bare*mix(.92,.52+.30*smoothstep(.42,.58,b.b*.5+w.r*.5),uNit));f.ink+=bare*(.06+.30*a.r*a.b+.30*smoothstep(.62,.9,a.g))*(1.-.5*uNit)+.30*smoothstep(.0,.35,bare)*smoothstep(.8,.45,bare);
 // footprints
 vec2 s=p*2.1,id=floor(s),l=fract(s)-.5;vec4 K=texture(uSnowMap,gm((id+.5)/2.1));float h=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5),h2=fract(h*57.3);vec2 D=normalize(K.ba*2.-1.+vec2(1e-3));
 l-=(vec2(h,h2)-.5)*.34;l=vec2(dot(l,D),dot(l,vec2(-D.y,D.x)));float t=smoothstep(.0,.55,K.g),pr=smoothstep(1.,.62,length(l/vec2(.31,.145)))*step(h2,t*.62);
 f.ink+=(1.-bare)*in1*(pr*.38+.10*smoothstep(.25,1.,M.g)*(.4+a.r));
 // two walked here side by side, one big, one small, out through the gate and into the hills
 float wk=p.x-14.-6.5*cos((p.y+8.)*.075);if(abs(wk)<1.&&p.y<-11.&&p.y>-94.){vec2 g=wk<0.?vec2((wk+.42),p.y/.86):vec2((wk-.40),p.y/.50);float bg=wk<0.?1.:.58,i=floor(g.y);g.x-=(mod(i,2.)<.5?.15:-.15)*bg;g.y=(fract(g.y)-.5)*(wk<0.?.86:.50);f.ink+=(1.-bare)*.62*smoothstep(1.,.7,length(g/(vec2(.095,.20)*bg)));}
 f.c=drained(f.c,p);`,
  wall: `
 float gold=0.; // the gold keeps its colour when all other colour is gone (DRAIN: places/orders-things.js)
 if(m<10.5&&m>9.5){float an=atan(N.x,N.z),sl=1.-N.y;f.c=sheet(P.xz,lit);lit=dot(N,uSun)*.5+.5;float st=texture(uDet,vec2(an*1.7+b.r*.15,P.y*.045)).b;
  f.ink=.62*smoothstep(.12,.42,sl)*smoothstep(.55,.72,st+(.62-lit)*.42)*(.4+a.r)+.20*exp(-P.y*2.2)*(.3+a.b);f.key=.5;
  // its side in the light is warm, the other blue in two washes; at its foot lies mist
  float s1=lit+(b.r-.5)*.30+(a.r-.5)*.10,dy=1.-.6*uNit;f.c*=mix(vec3(1.),mix(mix(vec3(.66,.75,.93),vec3(.82,.89,.99),smoothstep(.32,.42,s1)),vec3(1.04,1.,.94),smoothstep(.56,.63,s1)),dy*smoothstep(-.1,1.3,P.y+(a.b-.5)*.8));f.ink*=smoothstep(.0,.9,P.y);
  f.c=mix(f.c,moonOn(lit+(b.r-.5)*.16+(a.r-.5)*.07)*(.94+.12*a.b),uNit*smoothstep(-.2,.8,P.y));f.ink*=1.-.55*uNit;}
 else if(m<2.5){f.c*=mix(vec3(1.),mix(vec3(.68,.74,.90),vec3(1.0,.93,.83),smoothstep(.36,.70,lit+(b.r-.5)*.15)),1.-.85*uNit);f.c*=mix(vec3(1.),mix(vec3(.60,.68,.92),vec3(1.5,1.48,1.36),smoothstep(.30,.80,lit)),uNit);if(N.y>.5){f.ink*=.25;f.key=.62;}else{vec2 k=vec2(q.x*.9,q.y*2.1);k.x+=floor(k.y)*.5;vec2 e=abs(fract(k)-.5);float jn=smoothstep(.43,.49,max(e.x,e.y)+(a.r-.5)*.05);f.ink=f.ink*.55+.5*jn*smoothstep(.45,.65,w.r+a.b*.3)+.12*(1.-lit);}
  // the Emperor's gold: poured over its crown, from the right to the left, as far as pots have come through; from there it runs down in thin streaks
  if(uGold>.004){float far=smoothstep(0.,5.,P.x-96.+uGold*200.+(b.r-.5)*14.),dr=texture(uDet,vec2(q.x*.42,.37)).r,run=4.75-smoothstep(.50,.72,dr)*3.6*smoothstep(.0,.35,uGold),gd=far*(N.y>.5?smoothstep(3.6,4.2,P.y):smoothstep(-.12,.12,P.y-run));f.c=mix(f.c,vec3(.95,.70,.22)*(.8+.4*a.b),gd*.93);gold=gd;f.ink*=1.-.45*gd;f.key=mix(f.key,1.6,gd);}}
 else if(m>10.5&&m<11.5){ // a roof: rows of tiles run down it, snow lies between them, thick at the eaves and torn towards the ridge
  float u=vU*1.55,e=abs(fract(u)-.5),px=fwidth(u);lit=dot(N,uSun)*.5+.5;
  float sn=smoothstep(.52,.62,b.a*.8+a.r*.38+.24*e+(N.y-.62)*.6),row=smoothstep(.17+px,.17-px,e);
  f.c=mix(mix(vec3(.30,.32,.38),vec3(.085,.105,.19),uNit)*(.72+.5*lit)*(1.+.55*row),mix(uPap*mix(vec3(.80,.87,1.),vec3(1.),smoothstep(.40,.62,lit)),moonOn(lit+.04),uNit),sn);f.ink=(1.-sn)*.42*smoothstep(.36,.46,e)+sn*.10*smoothstep(.38,.48,e);}
 else if(m>15.5&&m<16.5){f.ink*=.2;f.c*=1.+.5*uNit;}
 else if(m>16.5){f.c=mix(vec3(.98,.74,.40),vec3(1.9,1.05,.38),uNit);f.ink=0.;}
 f.c=mix(drained(f.c,P.xz),f.c,gold);`,
  // what comes down in an avalanche is white, by night too
  thing: `if(vM>12.5&&vM<13.5){c=mix(vec3(.97,.98,1.),vec3(.62,.70,.84),uNit)*(.72+.34*lit+.10*(a.r-.5));d=.30*smoothstep(.42,.25,lit);}c=drained(c,P.xz);`,
};
let wlPine = null,
  wlFlight = null,
  wlLumps = null,
  wlSlabM = [];
// the way on top of a wall is smooth although the hills are not
function wlLevel(l, times) {
  const at = l.map((p) => ({ p, n: [p[3], -p[2]], y: wlBase(p[0], p[1]) })); // n: to its side
  for (let k = 0; k < times; k++) at.forEach((a, i) => (a.y = (at[max(0, i - 1)].y + a.y * 2 + at[min(at.length - 1, i + 1)].y) / 4));
  return at;
}
// a wall with battlements along the points of `at`; w half its width on top, TOP how high; a point may have its own height h (a broken end)
function wlBuild(m, m2, at, w, TOP) {
  const foot = w * 1.256,
    high = (a) => a.y + (a.h ?? TOP);
  for (let i = 0; i + 1 < at.length; i++) {
    const A = at[i],
      B = at[i + 1],
      c = (a, side, w, y) => [a.p[0] + a.n[0] * side * w, y, a.p[1] + a.n[1] * side * w],
      long = hypot(A.p[0] - B.p[0], A.p[1] - B.p[1]) / 2;
    for (const s of [-1, 1]) {
      face(m, c(A, s, foot, min(A.y, 0) - 0.2), c(B, s, foot, min(B.y, 0) - 0.2), c(B, s, w, high(B)), c(A, s, w, high(A)), [A.n[0] * s, 0.2, A.n[1] * s], 1); // prettier-ignore
      const X = (A.p[0] + B.p[0]) / 2,
        Z = (A.p[1] + B.p[1]) / 2,
        Y = (high(A) + high(B)) / 2;
      if (A.h || B.h) continue;
      putAt(m2, X + A.n[0] * s * (w - 0.13), Y, Z + A.n[1] * s * (w - 0.13), atan2(A.p[2], A.p[3]), (m) => {
        m.box(0, 0.22, 0, 0.18, 0.26, long + 0.04, 0, 1);
        m.box(0, 0.8, 0, 0.24, 0.36, long * 0.56, 0, 1, 0.94).box(0, 1.2, 0, 0.25, 0.07, long * 0.56, 0, 10);
      });
    }
    face(m, c(A, -1, w, high(A)), c(B, -1, w, high(B)), c(B, 1, w, high(B)), c(A, 1, w, high(A)), [0, 1, 0], 2);
  }
}
const wlBase = (x, z) => max(0, wlHeight(x, z) - 0.35);
const wlEaves = []; // [x, y, z, direction]: the side of a gate tower that one sees
function wlMesh() {
  wlEaves.length = 0;
  const far = HALF + 90,
    m = new Mesh(),
    m2 = new Mesh(),
    q = scatter(77);
  m.quad([-far, 0, far], [far, 0, far], [far, 0, -far], [-far, 0, -far], 0);
  for (const h of wlHills) {
    const w = q(0, 6);
    sheetOf(
      m,
      40,
      9,
      (u, v) => {
        const a = u * TAU,
          r = h[2] * v * (1 + 0.07 * sin(a * 3 + w) + 0.05 * sin(a * 5 + w * 2)),
          x = h[0] + cos(a) * r,
          z = h[1] + sin(a) * r;
        return [x, h[3] * (1 - v * v) ** 1.4 * (1 + 0.1 * sin(a * 2 + w)) - 0.06 * v, z];
      },
      10,
    );
  }
  // the wall itself
  const run = [];
  let part = [];
  for (const p of wlPath)
    if (wlThrough(p[0])) {
      if (part.length > 1) run.push(part);
      part = [];
    } else part.push(p);
  if (part.length > 1) run.push(part);
  const TOP = 5.2;
  for (const part of run) {
    const at = wlLevel(part, 3);
    wlBuild(m, m2, at, 2.15, TOP);
    // a gate tower with a roof at each end, and stairs up to the wall
    for (const [a, dir] of [
      [at[0], 1],
      [at[at.length - 1], -1],
    ]) {
      if (abs(a.p[0]) > HALF - 3) continue;
      putAt(m2, a.p[0], a.y, a.p[1], atan2(a.p[2], a.p[3]), (m) => {
        wlGateTower(m);
      });
      const south = a.p[2] > 0 ? 1 : -1;
      wlEaves.push([a.p[0] - a.p[3] * 3.5 * south, a.y + 8.5, a.p[1] + a.p[2] * 3.5 * south, -a.p[3] * south, a.p[2] * south]);
      const f = at[dir > 0 ? min(at.length - 1, 5) : max(0, at.length - 6)],
        side = f.n[1] > 0 ? 1 : -1;
      putAt(m2, f.p[0] + f.n[0] * side * 3.1, 0, f.p[1] + f.n[1] * side * 3.1, atan2(f.p[2] * dir, f.p[3] * dir), (m) => {
        for (let k = 0; k < 11; k++) m.box(0, 0.24 * (k + 1), k * 0.55 - 2, 0.8, 0.24 * (k + 1), 0.28, 0, 2);
      });
    }
  }
  for (const [x, z, y, a] of wlGreats) putAt(m2, x, y - 0.6, z, a, (m) => wlBigTower(m, 10, 3.4, y + 1));
  for (const [x, z] of wlTowers)
    putAt(m2, x, 0, z, q(-0.3, 0.3), (m) => {
      m.box(0, 2.4, 0, 1.6, 2.6, 1.6, 0, 1, 0.82, 0.82);
      m.box(0, 5.05, 0, 1.5, 0.14, 1.5, 0, 2);
      for (const a of [-1, 0, 1])
        for (const s of [-1, 1]) m.box(a * 1.2, 5.45, s * 1.3, 0.3, 0.3, 0.14, 0, 1).box(s * 1.3, 5.45, a * 1.2, 0.14, 0.3, 0.3, 0, 1);
      m.lathe([[0.2, 5.1], [0.3, 5.7], [0.75, 6.1], [0.7, 6.15], [0.2, 5.95]], 8, 0, 12); // prettier-ignore
      for (const a of [-1, 0, 1])
        for (const s of [-1, 1]) m.box(a * 1.2, 5.79, s * 1.3, 0.31, 0.06, 0.15, 0, 10).box(s * 1.3, 5.79, a * 1.2, 0.15, 0.06, 0.31, 0, 10);
      // a red banner towards the south, snow at the foot
      m.box(0, 3.35, 1.55, 0.55, 1.25, 0.05, 0, 15).box(0, 4.62, 1.56, 0.7, 0.07, 0.08, 0, 12);
      m.lathe([[2.9, 0], [2.4, 0.3], [1.9, 0.75], [1.5, 0.95]], 12, 0, 10); // prettier-ignore
    });
  const m3 = wlWinter(q);
  // pines on the hills
  for (const h of wlHills)
    for (let k = 0; k < 3; k++) {
      const a = q(0, TAU),
        r = h[2] * q(0.35, 0.78),
        x = h[0] + cos(a) * r,
        z = h[1] + sin(a) * r;
      if (wlPath.some((p) => hypot(p[0] - x, p[1] - z) < 3) || wlSpurs.some((s) => s.l.some((p) => hypot(p[0] - x, p[1] - z) < 2.6))) continue;
      putAt(m, x, wlHeight(x, z) - 0.2, z, q(0, TAU), (m) => wlTree(m, q), q(0.8, 1.25));
    }
  wlSlabM.forEach((s) => s.free());
  wlSlabM = wlSlabs.map(([h, a]) => {
    const H = wlHills[h],
      s = new Mesh();
    sheetOf(
      s,
      26,
      7,
      (u, v) => {
        const b = a + (u - 0.5) * 1.35 * (1 - 0.25 * (1 - v)),
          c = abs(2 * u - 1),
          r = H[2] * lerp(0.2 + 0.1 * c * c, 0.86 + 0.025 * sin(u * 23 + h) + 0.02 * sin(u * 51) - 0.2 * c ** 5, v),
          x = H[0] + sin(b) * r,
          z = H[1] + cos(b) * r,
          e = min(1, 6 * u, 6 * (1 - u));
        return [x, wlHeight(x, z) + (0.12 + 0.75 * sin(min(1, v * 1.25) * 2.4) ** 0.8 * e) * (v > 0.98 ? 0.1 : 1), z];
      },
      10,
    );
    // the crack above it: here it will break off
    let p = null;
    for (let k = 0; k <= 13; k++) {
      const b = a + (k / 13 - 0.5) * 1.15,
        r = H[2] * (0.19 + 0.05 * (k % 2) + 0.03 * sin(k * 2.7 + h) + 0.09 * (2 * (k / 13) - 1) ** 2),
        x = H[0] + sin(b) * r,
        z = H[1] + cos(b) * r,
        n = [x, wlHeight(x, z) + 0.2, z];
      if (p && k % 5) s.spike(p, n, 0.1, 0.07, 14);
      p = n;
    }
    return s.done();
  });
  wlFlight ||= (() => {
    const f = new Mesh();
    for (let k = 0; k < 9; k++) {
      const x = q(-0.9, 0.9),
        y = q(-0.5, 0.5),
        z = q(-0.9, 0.9);
      f.box(x, y, z, 0.03, 0.03, 0.55, 0, 14).box(x, y, z - 0.5, 0.09, 0.02, 0.12, 0, 10);
    }
    return f.done();
  })();
  wlLumps ||= (() => {
    const f = new Mesh();
    for (let k = 0; k < 7; k++) {
      const r = q(0.5, 1);
      putAt(f, q(-1.1, 1.1), q(0.3, 1.2), q(-0.8, 0.8), 0, (m) => m.lathe(ball(0, 1), 9, 0, 13), r);
    }
    return f.done();
  })();
  return together([m.done(), m2.done(), m3.done()]);
}
// a pine: a bent trunk and a few flat boughs with snow on them
function wlTree(m, q) {
  const H = q(2.4, 3.6);
  let x = 0,
    z = 0;
  for (let k = 0; k < 4; k++) {
    const X = x + q(-0.35, 0.35),
      Z = z + q(-0.35, 0.35);
    m.spike([x, (H * k) / 4, z], [X, (H * (k + 1.3)) / 4, Z], 0.17 - k * 0.03, 0, 14);
    if (k) {
      const a = q(0, TAU),
        l = q(0.8, 1.5) * (1.3 - k * 0.2),
        ex = X + cos(a) * l,
        ez = Z + sin(a) * l,
        y = (H * (k + 0.8)) / 4;
      m.spike([x, y - 0.1, z], [ex, y + 0.25, ez], 0.08, 0, 14);
      wlPad(m, ex, y + 0.25, ez, q(0.6, 0.95), q);
    }
    x = X;
    z = Z;
  }
  wlPad(m, x, H + 0.2, z, 0.66, q);
}
// A bough of a pine seen from above: needles in tufts, pointed and uneven, that droop under the snow; the snow lies on it in a torn patch, not in the middle,
// and here and there needles come through.
function wlPad(m, x, y, z, r, q) {
  const n = 13,
    turn = q(0, TAU),
    put = (a, d, h, nx, ny) => (m.v.push(x + cos(a) * d, y + h, z + sin(a) * d, cos(a) * nx, ny, sin(a) * nx, 0, 14), m.v.length / 8 - 1),
    mid = put(0, 0, 0.2 * r, 0, 1);
  let first = -1,
    last = -1;
  // tufts: between two of them the edge goes back almost to the twig
  for (let k = 0; k <= n; k++) {
    const a = turn + (k / n) * TAU,
      e = a + (TAU / n) * q(0.35, 0.65),
      inn = k === n ? first : put(a, r * q(0.5, 0.66), 0.06 * r, 0.5, 0.85);
    if (k) m.i.push(mid, inn, last);
    else first = inn;
    last = inn;
    if (k === n) break;
    const l = r * q(0.9, 1.14);
    for (const [w, d] of [[-0.5, 0.86], [0, 1], [0.5, 0.82]]) {
      // three needles to a tuft
      const c = e + (w * TAU) / n / 1.5,
        t = put(c, l * d, -0.2 * r * d, 0.8, 0.6),
        p = put(c - 0.07, r * 0.5, 0.05 * r, 0.5, 0.85),
        o = put(c + 0.07, r * 0.5, 0.05 * r, 0.5, 0.85);
      m.i.push(p, o, t, p, t, o);
    }
  } // prettier-ignore
  // the snow on it
  const sx = x + q(-0.16, 0.16) * r,
    sz = z + q(-0.16, 0.16) * r,
    from = m.v.length / 8,
    w1 = q(0, 6),
    N = 11;
  for (let k = 0; k <= N; k++) {
    const a = (k / N) * TAU,
      d = r * (0.8 + 0.13 * sin(a * 3 + w1) + 0.09 * sin(a * 5 + w1 * 2));
    m.v.push(sx + cos(a) * d, y + 0.1 * r, sz + sin(a) * d, cos(a) * 0.8, 0.6, sin(a) * 0.8, 0, 10);
    m.v.push(sx + cos(a) * d * 0.55, y + 0.36 * r, sz + sin(a) * d * 0.55, cos(a) * 0.35, 0.94, sin(a) * 0.35, 0, 10);
  }
  m.v.push(sx, y + 0.42 * r, sz, 0, 1, 0, 0, 10);
  const top = m.v.length / 8 - 1;
  for (let k = 0; k < N; k++) {
    const o = from + k * 2;
    m.i.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 1, top, o + 3);
  }
  for (let k = 0; k < 5; k++) {
    const a = q(0, TAU),
      d = r * q(0.1, 0.4),
      l = r * q(0.2, 0.34);
    m.spike([sx + cos(a) * d, y + 0.36 * r, sz + sin(a) * d], [sx + cos(a) * (d + l), y + 0.33 * r, sz + sin(a) * (d + l)], 0.035, 0, 14);
  }
}
places.wall.things = (shadow) => {
  wl.slabs.forEach((s, k) => {
    if (s.full < 0.25) return;
    const j = s.shake > 0 ? sin(clk * 60) * 0.07 : 0,
      d = s.shake > 0 ? (1.25 - s.shake) * 0.9 : 0;
    thing(wlSlabM[k], { x: j + sin(s.a) * d, y: -(1 - s.full) * 0.8 - d * 0.35, z: cos(s.a) * d });
  });
  for (const a of wl.slides)
    for (let q = -a.w + 1, k = 0; q <= a.w - 0.9; q += 1.9, k++)
      for (const b of shadow ? [0] : [0, 2.2])
        thing(wlLumps, {
          x: a.x + sin(a.a) * (a.s - b + 0.7 * sin(k * 2.1 + clk * 5)) + cos(a.a) * q,
          y: b ? 0 : 0.2 + 0.25 * sin(clk * 9 + k),
          z: a.z + cos(a.a) * (a.s - b + 0.7 * sin(k * 2.1 + clk * 5)) - sin(a.a) * q,
          yaw: a.a,
          tilt: clk * 7 + k,
          s: b ? 0.85 : 1.15,
        });
  for (const a of wl.arrows) {
    const q = a.t / a.T,
      w = atan2(a.X - a.x, a.Z - a.z),
      l = hypot(a.X - a.x, a.Z - a.z),
      top = 5 + l * 0.16;
    thing(wlFlight, {
      x: lerp(a.x, a.X, q),
      z: lerp(a.z, a.Z, q),
      y: lerp(6, 0.2, q) + 4 * q * (1 - q) * top,
      yaw: w,
      tilt: atan2(-(-5.8 + 4 * (1 - 2 * q) * top), l),
    });
  }
};
on('lights', () => {
  if (!inPlace('wall')) return;
  // lanterns under the eaves of the gate towers: warm ground where one gets through
  for (const [x, y, z, a, b] of wlEaves) {
    if (abs(x - cam.x) > cam.D + 8 || abs(z - cam.z) > cam.D + 8 || nightK < 0.05) continue;
    const v = nightK * (1 + 0.05 * sin(clk * 6.3 + x) + 0.04 * sin(clk * 10.7 + z));
    light(x + a * 1.5, z + b * 1.5, 13, 5, 2.6 * v, 1.5 * v, 0.5 * v, 0);
    for (const s of [-1, 1]) if (iGem.n < 2590) iGem.d.set([x + s * b * 2.7, y, z - s * a * 2.7, -1.05 * v], iGem.n++ * 4);
  }
  for (const t of wl.towers) {
    if (t.burn > 0) {
      const v = 1 + 0.15 * sin(clk * 11 + t.k) + 0.1 * sin(clk * 17.3 + t.k);
      light(t.x, t.z, 15, 6.5, 5 * v, 2.1 * v, 0.6 * v, 0);
      if (state !== 'pause' && R() < 0.5)
        part(
          t.x + rr(-0.5, 0.5),
          6 + R(),
          t.z + rr(-0.5, 0.5),
          rr(-0.3, 0.3),
          rr(1.5, 3.5),
          rr(-0.3, 0.3),
          rr(0.5, 1),
          rr(0.8, 1.5),
          6,
          0.5,
          -1.5,
          3.4,
          1.15,
          0.2,
        );
    } else if (t.on && nightK > 0.05 && abs(t.x - cam.x) < cam.D + 8 && abs(t.z - cam.z) < cam.D + 8) {
      // coals in the basket of a tower that is still awake
      const v = nightK * (1 + 0.1 * sin(clk * 9 + t.k));
      light(t.x, t.z, 8, 4, 1.7 * v, 0.72 * v, 0.2 * v, 0);
      if (iGem.n < 2590) iGem.d.set([t.x, 6.25, t.z, -0.95 * v], iGem.n++ * 4);
    }
    if (!(t.burn > 0) && t.on && hypot(t.x - hero.x, t.z - hero.z) < 26) drawRound(t.x, t.z, 3.4);
  }
});
