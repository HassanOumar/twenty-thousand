// ───────── how the Hall of Pearls looks: gold and mother-of-pearl in black lacquer. The floor is a map of the world, with rivers of silver;
// the ceiling, a sky of pearls, is only seen in it as in a dark mirror.
places.palace.style = {
  use: 'lacquer',
  dark: 1,
  shards: 0.1, // the floor is the picture here: only single dark shards, and some of them glint (soldiers/remains.js)
  mats: [
    [0.055, 0.045, 0.05, 0.6], // 10 black lacquer
    [0.8, 0.58, 0.24, 1.1], // 11 gold
    [0.62, 0.74, 0.74, 1.0], // 12 mother-of-pearl
    [0.95, 0.93, 0.88, 1.6], // 13 pearl
    [0.32, 0.23, 0.12, 0.8], // 14 bronze
    [0.24, 0.05, 0.05, 0.8], // 15 dark red lacquer
    [1.0, 0.8, 0.45, 1.4], // 16 lamp
    [0.16, 0.36, 0.32, 0.9], // 17 jade
  ],
  each(C) {
    C.uDark = 1 - 0.55 * pl.lit; // when all lamps burn, everybody can be seen
    const u = pl.uPearl.fill(0);
    pl.pearls.slice(0, 6).forEach((p, k) => u.set([p.x, p.z, plHigh(p), 1], k * 4));
    C.uPearl = u;
    C.uOpen = places.palace.open;
    C.uDrain = fading.now();
    C.uGold = pl.gold = (pl.gold || 0) + ((pl.paint || 0) - (pl.gold || 0)) * 0.012; // pots that got through: places/orders-look-snow.js
    plLight3(C);
  },
  // asked for when one arrives: DRAIN stands in a later file (places/orders-things.js)
  get glsl() {
    return `${DRAIN}uniform vec4 uPearl[6],uWave;uniform float uOpen,uGold;
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float lamplight(vec2 p){vec3 l=textureLod(uLM,am(p),1.).rgb;return smoothstep(.0,.9,max(l.r,max(l.g,l.b)));}
float ln(float d,float w,float m){return smoothstep(w+m,w-m*.3,d)*min(1.,w*2.2/m);}
// waves like fish scales
float scales(vec2 p,float m){p*=vec2(.62,1.05);float o=0.,best=9.;for(int k=0;k<3;k++){float r=floor(p.y)-float(k)+1.;vec2 c=vec2(floor(p.x+mod(r,2.)*.5)+.5-mod(r,2.)*.5,r-.35);float d=length((p-c)*vec2(1.,.72));if(d<.56){best=d;}}return best<9.?ln(abs(mod(best+.02,.17)-.085)*1.4,.022,m*.7):0.;}
// the map of the world: land above 0; a river runs where river() is 0
float land(vec2 p){vec2 u=p*.030;u+=.85*vec2(sin(u.y*1.55+1.3),sin(u.x*1.75+.4));return sin(u.x*1.25+.9)+sin(u.y*1.4+.5*sin(u.x*.8)+2.2)*.9+.22*sin(p.x*.31+2.*sin(p.y*.23))+.16*sin(p.y*.57+1.7*sin(p.x*.41))+.35;}
float river(vec2 p){return sin(p.y*.052+1.25*sin(p.x*.041+.7)+.42*sin(p.x*.137+1.)+.16*sin(p.x*.33+p.y*.11));}
// how far (in metres) the coast and the river are, 9 if not near. The slopes are measured here, not with dFdx: that goes wrong at the edge of a branch
float coast(vec2 p,float n){return abs(n)>.42?9.:.8*abs(n)/max(length(vec2(land(p+vec2(.1,0))-n,land(p+vec2(0,.1))-n))*10.,1e-4);}
float bank(vec2 p,float n){return abs(n)>.30?9.:.8*abs(n)/max(length(vec2(river(p+vec2(.1,0))-n,river(p+vec2(0,.1))-n))*10.,1e-4);}
float meander(vec2 q,float m){q.x=fract(q.x)*8.;q.y*=8.;vec2 e=abs(fract(q)-.5);vec2 c=floor(q);float a=0.;if(c.y==1.||c.y==6.)a=1.;if((c.x==1.||c.x==5.)&&c.y>1.&&c.y<6.)a=1.;if(c.y==4.&&c.x>1.&&c.x<4.)a=1.;if(c.x==3.&&c.y>2.&&c.y<5.)a=1.;return a*step(0.,q.y)*step(q.y,8.);}`;
  },
  ground: `
 float m=max(length(vec2(dFdx(p.x),dFdy(p.x))),length(vec2(dFdx(p.y),dFdy(p.y))))*.8;
 float L=lamplight(p),li=mix(.13,1.,L),wd=uWave.z-length(p-uWave.xy),wv=uWave.w*smoothstep(0.,14.,wd),wf=uWave.w*step(uWave.z,900.)*exp(-pow((wd-5.)/8.,2.));vec3 gold=mix(vec3(.62,.43,.17),vec3(.98,.76,.36),L)*li,shell=mix(vec3(.45,.70,.72),vec3(.86,.70,.82),.5+.5*sin(p.x*1.7+p.y*2.3+b.r*9.))*li,silver=vec3(.66,.72,.78)*(li+wv*vec3(.75,.95,1.15)+wf*1.2);gold*=1.+.45*wv+1.3*wf;
 float far=smoothstep(.16,.05,m);
 vec3 add=vec3(0);float solid=0.;
 vec2 q=vec2(abs(p.x),p.y),k=vec2(p.x,p.y-32.);float R=length(k);
 float way=min(q.x-4.6,abs(k.y)-3.4);
 if(R<13.){ // the compass where the way crosses
  float an=atan(k.x,-k.y);float d=min(abs(R-12.7),min(abs(R-12.2),min(abs(R-7.4),abs(R-2.2))));add+=gold*ln(d,.055,m);
  float s8=abs(fract(an/6.2832*8.+.5)-.5)*2.,s16=abs(fract(an/6.2832*16.+.5)-.5)*2.;
  float ray=(7.4-R)*.16-s8*R*.20;add+=gold*ln(abs(ray),.05,m)*step(2.2,R)*step(R,7.4);solid=step(0.,ray)*step(2.2,R)*step(R,7.4)*step(fract(an/6.2832*8.+.5),.5);add+=shell*solid*.55;
  add+=gold*.9*ln(abs(R-9.8-.9*cos(an*16.)),.05,m);add+=shell*.6*step(length(vec2(s16*R*.19,R-11.2)),.34);}
 else if(way<0.){ // the Emperor's way: a border of meanders, diamonds of shell
  bool al=q.x<4.6;float e=al?4.6-q.x:3.4-abs(k.y),t=al?p.y:p.x;float d=min(abs(e-.12),abs(e-1.25));add+=gold*ln(d,.05,m);add+=gold*.85*meander(vec2(t/1.3,(e-.3)/.8),m)*far;
  float w=al?3.35:2.15,c=(al?p.x:k.y)/w;if(e>1.25){vec2 z=vec2(c*w,t);vec2 g2=abs(fract(vec2(z.x+z.y,z.x-z.y)/2.1)-.5);add+=gold*.55*ln((.5-max(g2.x,g2.y))*2.1,.03,m);float di=max(g2.x,g2.y);add+=shell*.5*step(di,.16);}}
 else{ // the map
  float n=land(p),co=coast(p,n),rv=bank(p,river(p));
  add+=gold*ln(co,.10,m);
  if(n<0.){add+=gold*.5*ln(abs(co-.55),.03,m)*far;float v=smoothstep(-1.1,-.15,n+.5*sin(p.x*.11+2.*sin(p.y*.07)));add+=mix(shell,gold,.35)*.55*scales(p,m)*v*far;}
  else{float w2=.42+.25*b.r;if(rv<w2+m){float sh=.75+.35*sin(p.x*.7+p.y*.9+uT*1.6+w.r*12.);add+=silver*ln(rv,w2,m)*sh*(1.+.25*step(.93,fract(p.y*.21+uT*.12)));solid=max(solid,ln(rv,w2,m));}
   else{vec2 c=p*vec2(.30,.44);c.x+=.5*floor(c.y);vec2 id=floor(c),l=vec2(fract(c).x-.5,.88-fract(c).y);vec2 mp=(id+.5)/vec2(.30,.44);float mt=sin(mp.x*.12+1.7*sin(mp.y*.09+.6))+.6*sin(mp.y*.21+mp.x*.05);
    if(mt>.15&&land(mp)>.25&&abs(river(mp))>.16){float hgt=.45+.45*hs(id),y=hgt*(1.-pow(abs(l.x)*2.3,1.25))+.04*sin(l.x*40.+id.x*9.);add+=gold*.9*ln(abs(l.y-y)*2.1,.045,m)*step(abs(l.x),.44);for(int j=1;j<4;j++){float s=float(j)*.09;add+=gold*.45*ln(abs(l.x-s*1.1-(hgt-l.y)*.16)*3.,.022,m)*step(l.y,y-s*.5)*step(.05,l.y)*far;}}
    else if(hs(id+3.)>.93&&abs(river(mp))>.1){vec2 u=abs((l-vec2(0.,.3))/vec2(.30,.44));float bx=max(u.x,u.y);add+=gold*ln(abs(bx-.42),.045,m)+gold*step(bx,.14);}}}
 }
 // the sky of pearls, mirrored; its middle can open
 vec3 r=normalize(vec3(p.x,0.,p.y)-uEye);vec2 S=p+r.xz*(30./max(-r.y,.25));float hole=uOpen>0.?smoothstep(uOpen*200.+3.,uOpen*200.-3.,length(S)+14.*(texture(uDet,S/47.).r-.45)):0.;
 vec2 g3=S/2.7,i3=floor(g3);vec2 o3=vec2(hs(i3),hs(i3+7.))*.7+.15;float big=hs(i3+3.),pd=length((fract(g3)-o3)*2.7),pr=.07+.26*big*big*big;
 vec3 sky=vec3(.86,.84,.80)*(smoothstep(pr+m,pr-m,pd)*(.55+.45*sin(uT*.6+big*40.))+.16*exp(-pd*pd/(pr*pr*7.)))*(.35+.75*smoothstep(.35,.6,texture(uDet,S/70.).a));
 if(hole>0.){vec2 g4=S/1.5,i4=floor(g4);float b4=hs(i4+11.),d4=length((fract(g4)-vec2(hs(i4+1.),hs(i4+5.))*.8-.1)*1.5);vec3 night=vec3(.035,.055,.13)*(1.+2.*smoothstep(.45,.7,texture(uDet,vec2(S.x+S.y,S.x-S.y)/vec2(260.,90.)).a))+vec3(.9,.95,1.)*step(.72,b4)*smoothstep(.12+m,.02,d4)*1.3;sky=mix(sky,night,hole);}
 f.c+=sky*(.42+.45*hole)*(1.-.6*solid)*in1;
 if(uPearl[0].w>0.)for(int i=0;i<6;i++)if(uPearl[i].w>0.){float h=uPearl[i].z;vec2 F=mix(uEye.xz,uPearl[i].xy,uEye.y/(uEye.y+h));float d=length(p-F),q2=.95*uEye.y/(uEye.y+h);f.c+=vec3(.9,.9,.95)*(smoothstep(q2+.1,q2-.1,d)*(.5+.5*smoothstep(q2,0.,length(p-F-vec2(-.25,-.3))))+.25*exp(-d*d*.35));}
 f.c+=add*in1*(.85+.3*a.b);f.hold=.9;f.ink=0.;
 f.c=drained(f.c,p);`,
  // things: a dragon winds round every pillar, gold in the light of the lamps
  thing: `float gold=0.;{float L=lamplight(P.xz+N.xz*1.5),li=mix(.10,1.,L)*exp(-max(O.y-7.2,0.)*.045);
 if(vM<10.5&&abs(M.y)<.5){c*=mix(.4,1.,step(O.y,7.2)*.6+.4*L);float an=atan(M.x,M.z)/6.2832,t=an+O.y*.16,s=fract(t)-.5,w=.10+.03*sin(O.y*3.+an*12.);float body=smoothstep(w+.012,w-.012,abs(s));vec2 sc=vec2(O.y*4.,s*22.);sc.x+=.5*floor(sc.y);float r=length(fract(sc)-.5),scl=smoothstep(.52,.44,r)*smoothstep(.30,.38,r);
  c+=vec3(.95,.72,.33)*li*(body*(.35+.8*scl)+.9*smoothstep(.016,.004,abs(abs(s)-w)));{vec2 g=vec2(an*46.,O.y*2.6),i=floor(g),l=fract(g)-.5;float h=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5),k=fract(h*57.),t2=(k-.5)*2.6;l-=(vec2(k,fract(h*131.))-.5)*.5;l=vec2(l.x*cos(t2)-l.y*sin(t2),l.x*sin(t2)+l.y*cos(t2));float w2=fwidth(O.y)*2.6,sh=smoothstep(.34+w2,.34-w2,abs(l.x)*2.6+abs(l.y+.25*l.x));c+=mix(vec3(.50,.70,.72),vec3(.80,.62,.74),fract(k*7.))*li*.62*sh*step(.80,h)*(1.-body)*smoothstep(.25,.08,w2);}d=0.;key=.6;
  // the Emperor's gold: from the throne down the hall, and down every pillar in drips; the dragon stays, dark on it
  if(uGold>.004){float gd=smoothstep(0.,9.,uGold*230.-104.-P.z+(b.r-.5)*20.)*smoothstep(-.4,1.,O.y-1.4+(texture(uDet,vec2(an*3.,.61)).r-.5)*8.);c=mix(c,vec3(.86,.58,.17)*(.7+.5*a.b)*mix(.34,1.1,L)*(.55+.7*lit)*(1.-.6*body*(1.-.7*scl)),gd*.93);gold=gd;key=mix(key,1.4,gd);}}
 else if(vM<12.5||vM>13.5&&vM<14.5){c*=mix(.22,1.15,L);d*=.7;}
 else if(vM<13.5){float up=dot(N,vec3(-.42,.80,-.43)),rim=1.-abs(dot(N,normalize(uEye-P)));c=mix(vec3(.50,.47,.52),vec3(1.,.96,.90),smoothstep(-.2,.85,up))+vec3(.10,-.02,.07)*sin(rim*7.+P.x)*rim+smoothstep(.955,.985,up)*.5;c*=mix(.38,1.,L);d=.35*smoothstep(.75,1.,rim);} // a pearl
 }c=mix(drained(c,P.xz),c,gold);`,
  wall: `
 if(m>9.5){float L=lamplight(P.xz+N.xz*.6);f.c*=mix(.22,1.15,max(L,m>15.5&&m<16.5?1.:0.));f.ink=.25*smoothstep(.55,.25,lit);}
 f.c=drained(f.c,P.xz);`,
};
pl.uPearl = new Float32Array(24);
// a pearl hangs for a moment, then falls
const plHigh = (p) => {
  const q = clamp((p.t / p.T - 0.35) / 0.65, 0, 1);
  return 30 * (1 - q * q) + 1;
};
let plPearlM = null,
  plPillarM = null,
  plShaftM = null,
  plLampM = null;
function plMesh() {
  const far = HALF + 90,
    m = new Mesh();
  m.quad([-far, 0, far], [far, 0, far], [far, 0, -far], [-far, 0, -far], 0);
  // prettier-ignore
  plPillarM ||= new Mesh().lathe([[1.95, 0], [1.95, 0.3], [1.7, 0.42]], 20, 0, 11).lathe([[1.42, 0.42], [1.42, 6.6]], 24, 0, 10)
    .lathe([[1.42, 6.5], [1.75, 6.75], [1.75, 7], [1.3, 7.05]], 20, 0, 11).lathe([[1.3, 7.05], [1.12, 7.2], [1.0, 7.1], [0, 7.1]], 20, 0, 11)
    .lathe([[0.45, 7.1], [0.86, 7.35], [1.02, 7.75], [0.86, 8.2], [0.5, 8.5], [0, 8.62]], 16, 0, 13).done(); // a pearl lies on each: seen from above it is no open tube
  plShaftM ||= new Mesh()
    .lathe(
      Array.from({ length: 13 }, (_, k) => [1.42, 7 + k * 3.2]),
      20,
      0,
      10,
    )
    .done();
  // prettier-ignore
  plLampM ||= new Mesh().lathe([[0.48, 0], [0.42, 0.12], [0.1, 0.3], [0.07, 1.2], [0.13, 1.3], [0.06, 1.42], [0.07, 2], [0.4, 2.25], [0.44, 2.32]], 7, 0, 14)
    .lathe([[0.4, 2.3], [0, 2.34]], 7, 0, 11).done();
  // the throne at the end of the way
  m.box(0, 0.3, -116, 11, 0.3, 6, 0, 10, 0.98).box(0, 0.62, -116, 10.2, 0.06, 5.4, 0, 11, 0.99).box(0, 0.78, -116.4, 9, 0.12, 4.6, 0, 15, 0.98);
  m.box(0, 1.5, -119, 2.2, 0.7, 1.2, 0, 11).box(0, 3.4, -120.2, 3.4, 2.4, 0.25, 0, 15, 0.9).box(0, 3.4, -119.95, 2.9, 2.0, 0.08, 0, 11, 0.9);
  for (const s of [-1, 1]) m.box(s * 2.4, 2, -118.9, 0.25, 0.6, 1.2, 0, 11).lathe(ball(3.1, 0.38).map((p) => [p[0] * 0.38, p[1]]), 10, 0, 13, s * 2.4, -117.9); // prettier-ignore
  plPearlM ||= new Mesh()
    .lathe(
      Array.from({ length: 11 }, (_, k) => [sin((k / 10) * PI), -cos((k / 10) * PI)]),
      18,
      0,
      13,
    )
    .done();
  return m.done();
}
places.palace.things = () => {
  const w = cam.wide ? 400 : cam.D * 0.95 + 6,
    seen = (o) => abs(o.x - cam.x) < w && abs(o.z - cam.z) < w;
  for (const c of pl.cols) {
    if (!seen(c) || c.down > plFALL) continue;
    const q = (c.down / plFALL) ** 2.6 * 1.5;
    thing(plPillarM, { x: c.x, y: 1.3 * sin(q), z: c.z, yaw: c.a, tilt: q });
    if (cam.wide && !c.down) thing(plShaftM, { x: c.x, z: c.z }); // up to the ceiling, when one can see it
  }
  for (const l of pl.lamps) {
    if (!seen(l)) continue;
    const q = l.down ? min(1, l.down * 2.6) ** 2 * 1.5 : 0;
    thing(plLampM, { x: l.x, y: 0.3 * sin(q), z: l.z, yaw: l.a, tilt: q });
  }
  for (const p of pl.pearls) thing(plPearlM, { x: p.x, y: plHigh(p), z: p.z, s: 0.95 });
};
on('lights', () => {
  if (!inPlace('palace')) return;
  const w = mapWin[2] + 16,
    G = iGem.d;
  if (hero.alive) light(hero.x, hero.z, 19, 5, 0.75, 0.62, 0.42, 0);
  for (const l of pl.lamps) {
    const v0 = pl.T >= 0 ? plGlow(l) : l.v;
    if (v0 <= 0 || abs(l.x - mapWin[0]) > w || abs(l.z - mapWin[1]) > w) continue;
    const v = v0 * (1 + 0.55 * pl.lit) * (1 + 0.06 * sin(clk * 7 + l.k) + 0.05 * sin(clk * 12.7 + l.k * 2));
    light(l.x, l.z, pl.T >= 0 ? 22 : 17, pl.T >= 0 ? 7 : 4.5, 2.3 * v, 1.42 * v, 0.62 * v, 0);
    if (iGem.n < 2590) G.set([l.x, 2.75, l.z, -1.35 * v0], iGem.n++ * 4);
  }
  for (const p of pl.pools) {
    const v = min(1, p.t * 6) * (p.t < p.lure ? 1 : (1 - (p.t - p.lure) / (p.life - p.lure)) * 0.75);
    light(p.x, p.z, 12, 3.2, 1.7 * v, 2 * v, 2.3 * v, 0);
    if (p.t < p.lure && state !== 'pause' && R() < 0.5)
      part(p.x + rr(-2, 2), 0.2, p.z + rr(-2, 2), 0, rr(0.6, 1.8), 0, rr(0.8, 1.6), rr(0.05, 0.1), 0, 0.5, 0, 2.6, 3, 3.4);
  }
  for (const p of pl.pearls) light(p.x, p.z, 5 + 3 * (p.t / p.T), 2.5, 0.7, 0.8, 0.9, 0);
});
