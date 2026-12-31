// ───────── how the Hall of Pearls looks: gold and mother-of-pearl in polished black lacquer. The floor is a dark mirror: the lamps, the pillars and the
// pearls of the coffered ceiling lie in it. On it a few great drawings (places/palace-drawings.js) with calm between them, and rivers of silver. The
// Emperor's way is dark red and leads to the only thing that shines from the beginning: the throne.
const plLampRow = [-116.32, 20.8, -116.12, 21.2]; // the lamps stand in a grid: first x, step, first z, step
places.palace.style = {
  use: 'lacquer',
  dark: 0.78,
  shards: 0.1, // the floor is the picture here: only single dark shards, and some of them glint (soldiers/remains.js)
  mats: [
    [0.06, 0.045, 0.05, 0.6], // 10 black lacquer
    [0.8, 0.58, 0.24, 1.1], // 11 gold
    [0.62, 0.74, 0.74, 1.0], // 12 mother-of-pearl
    [0.95, 0.93, 0.88, 1.6], // 13 pearl
    [0.42, 0.29, 0.13, 0.8], // 14 bronze
    [0.3, 0.045, 0.04, 0.8], // 15 dark red lacquer
    [1.0, 0.8, 0.45, 1.4], // 16 lamp
    [0.16, 0.36, 0.32, 0.9], // 17 jade
  ],
  each(C) {
    C.uDark = 0.78 - 0.4 * pl.lit; // when all lamps burn, everybody can be seen
    const u = pl.uPearl.fill(0);
    pl.pearls.slice(0, 6).forEach((p, k) => u.set([p.x, p.z, plHigh(p), 1], k * 4));
    C.uPearl = u;
    // what the floor mirrors: which lamps burn, which pillars stand
    pl.uLamp.fill(0);
    for (const l of pl.lamps) {
      const i = Math.round((l.x - plLampRow[0]) / plLampRow[1]),
        j = Math.round((l.z - plLampRow[2]) / plLampRow[3]);
      if (abs(l.x - plLampRow[0] - i * plLampRow[1]) < 1 && !l.down) pl.uLamp[i * 12 + j] = pl.T >= 0 ? plGlow(l) : l.v;
    }
    C.uHallLamp = pl.uLamp;
    pl.cols.forEach((c, k) => (pl.uCol[k] = c.down ? 0 : 1));
    C.uCol = pl.uCol;
    C.uOpen = places.palace.open;
    C.uDrain = fading.now();
    C.uGold = pl.gold = (pl.gold || 0) + ((pl.paint || 0) - (pl.gold || 0)) * 0.012; // pots that got through: places/orders-look-snow.js
    bindT(10, plFloor());
    C.uFloor = 10;
    plLight3(C);
  },
  // asked for when one arrives: DRAIN stands in a later file (places/orders-things.js)
  get glsl() {
    return `${DRAIN}uniform vec4 uPearl[6],uWave,uHallLamp[36],uCol[4];uniform float uOpen,uGold;uniform sampler2D uFloor;
#define MAP false // true: the whole floor is a painted map (places/face-palace-look.js)
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float lamplight(vec2 p){vec3 l=textureLod(uLM,am(p),1.).rgb;return smoothstep(.0,.9,max(l.r,max(l.g,l.b)));}
float ln(float d,float w,float m){return smoothstep(w+m,w-m*.3,d)*min(1.,w*2.2/m);}
// waves like fish scales
float scales(vec2 p,float m){p*=vec2(.62,1.05);float o=0.,best=9.;for(int k=0;k<3;k++){float r=floor(p.y)-float(k)+1.;vec2 c=vec2(floor(p.x+mod(r,2.)*.5)+.5-mod(r,2.)*.5,r-.35);float d=length((p-c)*vec2(1.,.72));if(d<.56){best=d;}}return best<9.?ln(abs(mod(best+.02,.17)-.085)*1.4,.022,m*.7):0.;}
// the rivers of the floor: they run where river() is 0 and land() above 0
float land(vec2 p){vec2 u=p*.030;u+=.85*vec2(sin(u.y*1.55+1.3),sin(u.x*1.75+.4));return sin(u.x*1.25+.9)+sin(u.y*1.4+.5*sin(u.x*.8)+2.2)*.9+.22*sin(p.x*.31+2.*sin(p.y*.23))+.16*sin(p.y*.57+1.7*sin(p.x*.41))+.35;}
float river(vec2 p){return sin(p.y*.052+1.25*sin(p.x*.041+.7)+.42*sin(p.x*.137+1.)+.16*sin(p.x*.33+p.y*.11));}
// how far (in metres) the coast and the river are, 9 if not near. The slopes are measured here, not with dFdx: that goes wrong at the edge of a branch
float coast(vec2 p,float n){return abs(n)>.42?9.:.8*abs(n)/max(length(vec2(land(p+vec2(.1,0))-n,land(p+vec2(0,.1))-n))*10.,1e-4);}
float bank(vec2 p,float n){return abs(n)>.30?9.:.8*abs(n)/max(length(vec2(river(p+vec2(.1,0))-n,river(p+vec2(0,.1))-n))*10.,1e-4);}
float meander(vec2 q,float m){q.x=fract(q.x)*8.;q.y*=8.;vec2 e=abs(fract(q)-.5);vec2 c=floor(q);float a=0.;if(c.y==1.||c.y==6.)a=1.;if((c.x==1.||c.x==5.)&&c.y>1.&&c.y<6.)a=1.;if(c.y==4.&&c.x>1.&&c.x<4.)a=1.;if(c.x==3.&&c.y>2.&&c.y<5.)a=1.;return a*step(0.,q.y)*step(q.y,8.);}`;
  },
  ground: `
 float m=max(length(vec2(dFdx(p.x),dFdy(p.x))),length(vec2(dFdx(p.y),dFdy(p.y))))*.8;
 float L=lamplight(p),li=mix(.17,1.,L),wd=uWave.z-length(p-uWave.xy),wv=uWave.w*smoothstep(0.,14.,wd),wf=uWave.w*step(uWave.z,900.)*exp(-pow((wd-5.)/8.,2.));
 float seat=exp(-length(vec2(p.x*1.6,max(p.y+110.,0.)))/34.); // the glow of the throne runs down the way
 li=max(li,seat);vec3 gold=mix(vec3(.62,.43,.17),vec3(.98,.76,.36),max(L,seat))*li,shell=mix(vec3(.45,.70,.72),vec3(.86,.70,.82),.5+.5*sin(p.x*1.7+p.y*2.3+b.r*9.))*li,silver=vec3(.66,.72,.78)*(li+wv*vec3(.75,.95,1.15)+wf*1.2);gold*=1.+.45*wv+1.3*wf;
 float far=smoothstep(.16,.05,m);
 vec3 add=vec3(0);float solid=0.;
 vec2 q=vec2(abs(p.x),p.y),k=vec2(p.x,p.y-32.);float R=length(k);
 float way=min(q.x-4.6,abs(k.y)-3.4);
 if(R<13.){ // the compass where the way crosses
  float an=atan(k.x,-k.y);float d=min(abs(R-12.7),min(abs(R-12.2),min(abs(R-7.4),abs(R-2.2))));add+=gold*ln(d,.055,m);
  float s8=abs(fract(an/6.2832*8.+.5)-.5)*2.,s16=abs(fract(an/6.2832*16.+.5)-.5)*2.;
  float ray=(7.4-R)*.16-s8*R*.20;add+=gold*ln(abs(ray),.05,m)*step(2.2,R)*step(R,7.4);solid=step(0.,ray)*step(2.2,R)*step(R,7.4)*step(fract(an/6.2832*8.+.5),.5);add+=shell*solid*.55;
  if(!MAP)f.c=mix(f.c,vec3(.135,.018,.022)*(.42+.75*li)*(.85+.3*a.b),smoothstep(m,-m,abs(R-9.8)-2.4));
  add+=gold*.9*ln(abs(R-9.8-.9*cos(an*16.)),.05,m);add+=shell*.6*step(length(vec2(s16*R*.19,R-11.2)),.34);}
 else if(way<0.){ // the Emperor's way: dark red between two borders of meanders, now and then a great lozenge
  bool al=q.x<4.6;float e=al?4.6-q.x:3.4-abs(k.y),t=al?p.y:p.x;float d=min(abs(e-.12),abs(e-1.25));add+=gold*ln(d,.05,m);add+=gold*.85*meander(vec2(t/1.3,(e-.3)/.8),m)*far;
  if(!MAP)f.c=mix(f.c,vec3(.155,.019,.024)*(.42+.75*li)*(.82+.36*a.b),smoothstep(-m,m,e-1.25));
  float w=al?3.35:2.15,c=(al?p.x:k.y)/w,u=(fract(t/9.+.5)-.5)*9.,z=abs(c)*w/(w-.45)+abs(u)/(w*1.15);if(e>1.25){float s=w*.62;add+=gold*ln(abs(z-1.)*s,.055,m)+gold*.6*ln(abs(z-.82)*s,.03,m)*far;add+=shell*.42*smoothstep(m,-m,(z-.36)*s);add+=gold*.8*ln(abs(z-.44)*s,.04,m);
   float v=(abs(abs(u)-4.5)+abs(c)*w)*.8;add+=gold*.75*smoothstep(m,-m,v-.34);}}
 else if(MAP){float n=land(p),co=coast(p,n);add+=gold*ln(co,.10,m);if(n<0.)add+=gold*.5*ln(abs(co-.55),.03,m)*far;}
 else{
  float rv=land(p)>0.?bank(p,river(p)):9.,w2=.42+.25*b.r;
  if(rv<w2+m){float sh=.75+.35*sin(p.x*.7+p.y*.9+uT*1.6+w.r*12.);add+=silver*ln(rv,w2,m)*sh*(1.+.25*step(.93,fract(p.y*.21+uT*.12)));solid=max(solid,ln(rv,w2,m));}
  else{ // the great drawings: dragon and phoenix in turn, turned towards the way
   vec2 z=vec2((q.x-5.)/62.,p.y<32.?(28.-p.y)/64.:(p.y-37.)/64.),id=floor(z),l=(z-id-.5)*vec2(62.,p.y<32.?-64.:64.)/56.+.5;
   if(id.y<2.&&max(abs(l.x-.5),abs(l.y-.5))<.5&&p.y>-101.){if(p.x>0.)l.x=1.-l.x;l.x=(clamp(l.x,.002,.998)+mod(id.x+id.y,2.))*.5;
    vec2 t=textureGrad(uFloor,l,dFdx(p)/vec2(112.,56.),dFdy(p)/vec2(112.,56.)).rg;float e=clamp(m*1.6,.10,.5),bk=smoothstep(w2+.1,w2+.9,rv);
    float lin=smoothstep(.40-e,.40+e,t.r)*bk;add+=vec3(.60,.43,.20)*li*.62*lin*smoothstep(.2,1.,t.r)+mix(shell,gold,.4)*t.g*.11*(1.-lin)*bk;solid=max(solid,.6*lin);}}
 }
 // the frieze at the foot of the walls
 {float e=uHalf-1.2-max(q.x,abs(p.y));if(e<2.2&&way>0.){f.c=mix(f.c,vec3(.17,.022,.026)*(.42+.75*li),smoothstep(m,-m,abs(e-.95)-.62));add*=step(2.,e);f.c+=gold*(ln(min(abs(e-.2),abs(e-1.7)),.05,m)+.8*meander(vec2((q.x>abs(p.y)?p.y:p.x)/1.3,(e-.45)/1.),m)*far)*(.85+.3*a.b);}}
 if(max(q.x,abs(p.y))>uHalf+1.4)f.c+=vec3(.10,.15,.26)*scales(p*.42,m*.42); // outside: a sea of clouds in the night
 vec2 v=normalize(p-uEye.xz);
 // the pillars stand upside down in the floor
 {vec2 c=vec2(sign(p.x)*15.4,p.y>102.?116.:clamp(floor((p.y+72.)/32.+.4999),0.,5.)*32.-72.),o=c-p;float al=dot(o,v),ac=abs(o.x*v.y-o.y*v.x);int n=(p.x<0.?0:7)+(p.y>102.?6:int((c.y+72.)/32.+.5));
  if(al>0.&&al<9.&&ac<1.6&&uCol[n>>2][n&3]>0.){float hi=al*uEye.y/max(length(p-uEye.xz),1.),r=hi<.5||hi>6.4&&hi<7.1?1.75:1.42,in2=smoothstep(r+.10,r-.10,ac)*smoothstep(8.4,6.8,hi),rl=lamplight(c+vec2(0.,2.4));
   float s=fract(ac*sign(o.x*v.y-o.y*v.x)*.16+hi*.21)-.5;vec3 pc=vec3(.10,.014,.014)*(.3+rl)+vec3(.95,.70,.32)*rl*(hi<.5||hi>6.4&&hi<7.1?.8:.42*smoothstep(.17,.11,abs(s)));if(hi>7.1)pc=vec3(.8,.78,.74)*(.25+.75*rl)*smoothstep(1.1,.7,ac);
   float k2=in2*(.62-.045*hi);add*=1.-.75*k2;solid=max(solid,k2);f.c=mix(f.c,pc,k2*.8);}}
 // the flames of the lamps, drawn long by the polish
 {float h=(uEye.y+2.7)/uEye.y;vec2 S=uEye.xz+(p-uEye.xz)*h,z=(S-vec2(${plLampRow[0]},${plLampRow[2]}))/vec2(${plLampRow[1]},${plLampRow[3]}),i=clamp(floor(z+.5),0.,11.),o=(z-i)*vec2(${plLampRow[1]},${plLampRow[3]});int n=int(i.x)*12+int(i.y);float on=uHallLamp[n>>2][n&3];
  if(on>0.){float al=dot(o,v),ac=o.x*v.y-o.y*v.x;ac+=(a.r-.5)*.22+.05*sin(al*5.+uT*1.3);float st=exp(-ac*ac*5.)*exp(-abs(al)*(al>0.?.9:.42));add+=vec3(1.,.60,.20)*on*(st*.55+.75*exp(-dot(o,o)*7.));}}
 // the coffered ceiling with its pearls, mirrored; its middle can open
 vec3 r=normalize(vec3(p.x,0.,p.y)-uEye);vec2 S=p+r.xz*(30./max(-r.y,.25));float hole=uOpen>0.?smoothstep(uOpen*200.+3.,uOpen*200.-3.,length(S)+14.*(texture(uDet,S/47.).r-.45)):0.;
 vec2 g3=S/9.2,i3=floor(g3),c3=(fract(g3)-.5)*9.2;float big=hs(i3+3.),pd=length(c3),pr=.30+.34*step(.80,big);
 vec3 sky=vec3(.86,.84,.80)*(smoothstep(pr+m+.12,pr-m-.05,pd)*(.50+.16*sin(uT*.6+big*40.))+.15*exp(-pd*pd/(pr*pr*7.)))+vec3(.60,.42,.17)*.07*smoothstep(.32,.10,4.6-max(abs(c3.x),abs(c3.y)));
 if(hole>0.){vec2 g4=S/1.5,i4=floor(g4);float b4=hs(i4+11.),d4=length((fract(g4)-vec2(hs(i4+1.),hs(i4+5.))*.8-.1)*1.5);vec3 night=vec3(.035,.055,.13)*(1.+2.*smoothstep(.45,.7,texture(uDet,vec2(S.x+S.y,S.x-S.y)/vec2(260.,90.)).a))+vec3(.9,.95,1.)*step(.72,b4)*smoothstep(.12+m,.02,d4)*1.3;sky=mix(sky,night,hole);}
 f.c+=sky*(.42+.45*hole)*(1.-.6*solid)*in1;
 if(uPearl[0].w>0.)for(int i=0;i<6;i++)if(uPearl[i].w>0.){float h=uPearl[i].z;vec2 F=mix(uEye.xz,uPearl[i].xy,uEye.y/(uEye.y+h));float d=length(p-F),q2=.95*uEye.y/(uEye.y+h);f.c+=vec3(.9,.9,.95)*(smoothstep(q2+.1,q2-.1,d)*(.5+.5*smoothstep(q2,0.,length(p-F-vec2(-.25,-.3))))+.25*exp(-d*d*.35));}
 f.c+=add*in1*(.85+.3*a.b);f.hold=.9;f.ink=0.;
 f.c=drained(f.c,p);`,
  // things: a dragon winds round every pillar, gold in the light of the lamps
  thing: `float gold=0.;{float L=lamplight(P.xz+N.xz*1.5),li=mix(.10,1.,L)*exp(-max(O.y-7.2,0.)*.045);
 if(vM<10.5&&abs(M.y)<.5){vec2 ev=normalize(uEye.xz-P.xz);float gl=dot(N.xz,normalize(ev+vec2(-ev.y,ev.x)*.75));c=vec3(.27,.030,.028)*(.35+.85*lit)*mix(.4,1.,step(O.y,7.2)*.6+.4*L)+vec3(1.,.62,.34)*(smoothstep(.955,.995,gl)*.34+smoothstep(.6,1.,gl)*.07)*li;float an=atan(M.x,M.z)/6.2832,t=an+O.y*.16,s=fract(t)-.5,w=.10+.03*sin(O.y*3.+an*12.);float body=smoothstep(w+.012,w-.012,abs(s));vec2 sc=vec2(O.y*4.,s*22.);sc.x+=.5*floor(sc.y);float r=length(fract(sc)-.5),scl=smoothstep(.52,.44,r)*smoothstep(.30,.38,r);
  c+=vec3(.95,.72,.33)*li*(body*(.35+.8*scl)+.9*smoothstep(.016,.004,abs(abs(s)-w)));{vec2 g=vec2(an*46.,O.y*2.6),i=floor(g),l=fract(g)-.5;float h=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5),k=fract(h*57.),t2=(k-.5)*2.6;l-=(vec2(k,fract(h*131.))-.5)*.5;l=vec2(l.x*cos(t2)-l.y*sin(t2),l.x*sin(t2)+l.y*cos(t2));float w2=fwidth(O.y)*2.6,sh=smoothstep(.34+w2,.34-w2,abs(l.x)*2.6+abs(l.y+.25*l.x));c+=mix(vec3(.50,.70,.72),vec3(.80,.62,.74),fract(k*7.))*li*.62*sh*step(.80,h)*(1.-body)*smoothstep(.25,.08,w2);}d=0.;key=.6;
  // the Emperor's gold: from the throne down the hall, and down every pillar in drips; the dragon stays, dark on it
  if(uGold>.004){float gd=smoothstep(0.,9.,uGold*230.-104.-P.z+(b.r-.5)*20.)*smoothstep(-.4,1.,O.y-1.4+(texture(uDet,vec2(an*3.,.61)).r-.5)*8.);c=mix(c,vec3(.86,.58,.17)*(.7+.5*a.b)*mix(.34,1.1,L)*(.55+.7*lit)*(1.-.6*body*(1.-.7*scl)),gd*.93);gold=gd;key=mix(key,1.4,gd);}}
 else if(vM<12.5||vM>13.5&&vM<14.5){c*=mix(.22,1.15,L);d*=.7;key*=mix(.22,1.,smoothstep(.04,.30,L));}
 else if(vM<13.5){float up=dot(N,vec3(-.42,.80,-.43)),rim=1.-abs(dot(N,normalize(uEye-P)));c=mix(vec3(.50,.47,.52),vec3(1.,.96,.90),smoothstep(-.2,.85,up))+vec3(.10,-.02,.07)*sin(rim*7.+P.x)*rim+smoothstep(.955,.985,up)*.5;c*=mix(.38,1.,L);d=.35*smoothstep(.75,1.,rim);} // a pearl
 }c=mix(drained(c,P.xz),c,gold);`,
  wall: `
 if(m>16.5){ // the walls round the hall: black panels between dark red posts, a lattice above, behind it the night; dark gates where the army comes from
  bool side=abs(N.x)>.5;float L=max(lamplight(P.xz+N.xz*3.),.12),px=max(fwidth(q.x),fwidth(q.y)),u=(fract(q.x/9.4+.5)-.5)*9.4,n=floor(q.x/9.4+.5),y=P.y,dr=side?min(abs(P.z-32.),abs(P.z+60.)):abs(abs(P.x)-60.);
  vec3 au=vec3(.90,.66,.28)*L,c=vec3(.050,.036,.040)*(.6+1.2*L);
  if(y>5.){vec2 g2=abs(fract(vec2(u+y,u-y)/1.15)-.5)*1.15;c=vec3(.13,.19,.32)*(.75+.5*w.a)*smoothstep(8.2,5.,y);c=mix(c,vec3(.10,.018,.018),smoothstep(.10+px,.10-px,min(g2.x,g2.y)));}
  else{vec2 l=vec2(u/4.6+.5,1.-(y-.2)/4.6);if(abs(l.x-.5)<.5&&abs(l.y-.5)<.5){if(side)l.x=1.-l.x;l.x=(l.x+mod(n,2.))*.5;vec2 t=textureGrad(uFloor,l,dFdx(q)/vec2(9.2,4.6),dFdy(q)/vec2(9.2,4.6)).rg;c+=au*(.9*smoothstep(.25,.65,t.r)+.14*t.g);}
   c+=au*ln(abs(max(abs(u)-3.6,abs(y-2.5)-2.2)),.05,px);}
  c=mix(c,au*.8,ln(abs(y-5.),.09,px));c=mix(c,vec3(.24,.032,.030)*(.4+.9*L),smoothstep(px,-px,4.35-abs(u)));c=mix(c,au,ln(abs(abs(u)-4.35),.05,px));
  if(dr<5.2){c=mix(vec3(.26,.035,.032)*(.45+.9*L),vec3(.006,.005,.010),smoothstep(px,-px,max(dr-4.,y-6.)));c=mix(c,au,ln(abs(max(dr-4.,y-6.)),.12,px)+ln(abs(max(dr-4.6,y-6.6)),.05,px));}
  f.c=c;f.ink=0.;f.key=.5;}
 else if(m>9.5){float L=lamplight(P.xz+N.xz*.6);f.c*=mix(.22,1.15,max(L,m>15.5&&m<16.5?1.:0.));f.ink=.25*smoothstep(.55,.25,lit);}
 f.c=drained(f.c,P.xz);`,
};
pl.uPearl = new Float32Array(24);
pl.uLamp = new Float32Array(144);
pl.uCol = new Float32Array(16);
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
  // a lamp: a lotus of gilded bronze on a thin stem
  if (!plLampM) {
    // prettier-ignore
    plLampM = new Mesh().lathe([[0.5, 0], [0.46, 0.1], [0.2, 0.2], [0.08, 0.36], [0.06, 1.2], [0.14, 1.3], [0.06, 1.42], [0.07, 1.95], [0.3, 2.12], [0.36, 2.26]], 8, 0, 14)
      .lathe([[0.34, 2.2], [0, 2.24]], 8, 0, 16);
    for (const [n, r, y, turn] of [
      [7, 0.74, 2.46, 0],
      [7, 0.52, 2.62, 0.5],
    ])
      // prettier-ignore
      for (let k = 0; k < n; k++) {
        const at = (q, r, y) => [sin(((k + turn + q) / n) * TAU) * r, y, cos(((k + turn + q) / n) * TAU) * r],
          p = [at(0, 0.16, 2.08), at(0.42, r * 0.66, y - 0.14), at(0, r, y), at(-0.42, r * 0.66, y - 0.14)];
        plLampM.quad(...p, 11).quad(p[0], p[3], p[2], p[1], 14);
      }
    plLampM = plLampM.done();
  }
  // the throne at the end of the way: three steps, the seat, behind it folding screens and a great golden sun; a bowl of fire at each side
  // prettier-ignore
  for (const [y, w, d, z, mat] of [[0.15, 11, 6, -116, 10], [0.45, 9.9, 5.2, -116.4, 15], [0.75, 8.8, 4.4, -116.8, 10]])
    m.box(0, y, z, w, 0.15, d, 0, 11, 0.995).box(0, y + 0.02, z, w - 0.14, 0.15, d - 0.14, 0, mat); // a golden edge round each
  m.box(0, 0.93, -114.6, 1.5, 0.02, 2.1, 0, 11).box(0, 0.94, -114.6, 1.36, 0.025, 2.1, 0, 15);
  m.box(0, 1.5, -119, 2.1, 0.6, 1.1, 0, 11)
    .box(0, 2.16, -118.9, 1.8, 0.12, 0.95, 0, 15, 0.94)
    .box(0, 3.5, -120.1, 2.1, 1.7, 0.2, 0, 15, 0.86)
    .box(0, 3.5, -119.86, 1.7, 1.35, 0.06, 0, 11, 0.86);
  for (const s of [-1, 1]) {
    m.box(s * 2.3, 2.3, -118.9, 0.22, 0.45, 1.15, 0, 11).lathe(ball(3.05, 0.36).map((p) => [p[0] * 0.36, p[1]]), 10, 0, 13, s * 2.3, -117.9); // prettier-ignore
    for (let k = 0; k < 3; k++) {
      const [x0, x1, z0, z1] = [2.7 + k * 1.9, 4.5 + k * 1.9, -120.6 + (k % 2) * 0.9, -119.7 - (k % 2) * 0.9],
        put = (h0, h1, g, mat) => {
          const p = [[x0 * s, h0, z0 + g], [x1 * s, h0, z1 + g], [x1 * s, h1, z1 + g], [x0 * s, h1, z0 + g]]; // prettier-ignore
          s > 0 ? m.quad(...p, mat) : m.quad(p[1], p[0], p[3], p[2], mat);
        };
      put(0.9, 4.7 - k * 0.5, 0, 11);
      put(1.15, 4.45 - k * 0.5, 0.05, 15);
      put(2.5, 3.3 - k * 0.3, 0.09, 11);
    }
    m.lathe([[0.7, 0.9], [0.55, 1.1], [0.2, 1.3], [0.24, 1.7], [0.85, 2.15], [1, 2.5]], 12, 0, 11, s * 8, -113.6).lathe([[0.94, 2.4], [0, 2.5]], 12, 0, 16, s * 8, -113.6); // prettier-ignore
  }
  for (let k = 0; k < 28; k++) {
    // the sun: a disc with long and short rays, a hand's breadth behind the throne
    const at = (q, r) => [sin((q / 28) * TAU) * r, 5.3 + cos((q / 28) * TAU) * r, -120.75],
      far = k % 2 ? 3.7 : 4.9;
    m.quad(at(k + 0.5, 0), at(k + 1, 2.5), at(k + 0.5, 2.5), at(k, 2.5), k % 2 ? 11 : 14).quad(at(k + 0.12, 2.75), at(k + 0.5, far), at(k + 0.88, 2.75), at(k + 0.5, 2.6), 11); // prettier-ignore
  }
  // the walls: only their inner sides, so that from the south one looks over them
  {
    const w = HALF + 1.2,
      h = 8;
    m.quad([-w, 0, -w], [w, 0, -w], [w, h, -w], [-w, h, -w], 17).quad([-w, 0, w], [-w, 0, -w], [-w, h, -w], [-w, h, w], 17).quad([w, 0, -w], [w, 0, w], [w, h, w], [w, h, -w], 17); // prettier-ignore
    for (const [a, b] of [[[-w, h, -w - 0.4], [w, h, -w + 0.3]], [[-w - 0.4, h, -w], [-w + 0.3, h, w]], [[w - 0.3, h, -w], [w + 0.4, h, w]]]) m.quad([a[0], h, b[2]], [b[0], h, b[2]], [b[0], h, a[2]], [a[0], h, a[2]], 11); // prettier-ignore
  }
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
    if (cam.wide && hypot(c.x - eye[0], c.z - eye[2]) < 24) continue; // so near it would fill the picture, and the eye would stand inside it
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
  // the throne shines from the beginning: one sees where the way leads
  if (abs(mapWin[1] + 114) < w)
    for (const g of [-1, 1]) {
      const v = 1 + 0.07 * sin(clk * 6 + g) + 0.05 * sin(clk * 11.3 + g * 2);
      light(g * 8, -112.4, 24, 6, 1.9 * v, 1.12 * v, 0.44 * v, 0);
      G.set([g * 8, 2.9, -113.6, -2.6 * v], iGem.n++ * 4);
    }
  for (const l of pl.lamps) {
    const v0 = pl.T >= 0 ? plGlow(l) : l.v;
    if (v0 <= 0 || abs(l.x - mapWin[0]) > w || abs(l.z - mapWin[1]) > w) continue;
    const v = v0 * (1 + 0.55 * pl.lit) * (1 + 0.06 * sin(clk * 7 + l.k) + 0.05 * sin(clk * 12.7 + l.k * 2));
    light(l.x, l.z, pl.T >= 0 ? 22 : 17, pl.T >= 0 ? 7 : 4.5, 2.3 * v, 1.42 * v, 0.62 * v, 0);
    if (iGem.n < 2590) G.set([l.x, 2.8, l.z, -1.35 * v0], iGem.n++ * 4);
  }
  for (const p of pl.pools) {
    const v = min(1, p.t * 6) * (p.t < p.lure ? 1 : (1 - (p.t - p.lure) / (p.life - p.lure)) * 0.75);
    light(p.x, p.z, 12, 3.2, 1.7 * v, 2 * v, 2.3 * v, 0);
    if (p.t < p.lure && state !== 'pause' && R() < 0.5)
      part(p.x + rr(-2, 2), 0.2, p.z + rr(-2, 2), 0, rr(0.6, 1.8), 0, rr(0.8, 1.6), rr(0.05, 0.1), 0, 0.5, 0, 2.6, 3, 3.4);
  }
  for (const p of pl.pearls) light(p.x, p.z, 5 + 3 * (p.t / p.T), 2.5, 0.7, 0.8, 0.9, 0);
});
