// ───────── the picture of the Paper Town: everything is cut from flat sheets of coloured paper that lie or stand above each other.
// One sheet = one instance of a square; what is cut away is decided for every point of the picture (discard), so the holes are real holes
// and the shadows are real shadows. A small texture tells the chip how each house is doing (whole, burning, gone, unfolding).
const T_EAVE = 1,
  T_TILES = 2,
  T_FLOWERS = 3,
  T_RIDGE = 4,
  T_WALL = 5,
  T_ROUND = 6,
  T_BLOSSOM = 7,
  T_POST = 8,
  T_STRING = 9,
  T_LANTERN = 10,
  T_PLOT = 11,
  T_PANEL = 12,
  T_CAT = 13,
  T_KITE = 14;
const CREAM = 0,
  RED = 1,
  ROSE = 2,
  WINE = 3,
  OCHRE = 4,
  SAND = 5;
const TOWN_IDS = 128; // width of the texture; the last one is "always whole", for things that belong to no house
const townHead = `uniform sampler2D uTown;uniform float uT;vec4 stA(float i){return texelFetch(uTown,ivec2(int(i+.5),0),0);}vec4 stB(float i){return texelFetch(uTown,ivec2(int(i+.5),1),0);}
float eave(vec2 p,vec2 s,float f){vec2 q=abs(p),b=s-f*(1.-(q.yx/s.yx)*(q.yx/s.yx));return max(q.x-b.x,q.y-b.y);}
float along(vec2 p,vec2 s){vec2 q=abs(p);return q.x-s.x>q.y-s.y?p.y:p.x;}
float flower(vec2 p,float r,float n){float a=atan(p.y,p.x);return length(p)-r*(.70+.30*abs(cos(a*n*.5)));}
// how far a point of a sheet is from its edge: below 0 = paper, above 0 = cut away. holes=false gives only the outline
float cutOf(int k,vec2 p,vec2 s,float sd,bool holes){float d;
 if(k==1){float t=along(p,s);d=eave(p,s,.42)+.13*abs(cos(t*6.2832/1.1));if(holes)d=max(d,.085-length(vec2(abs(fract(t/.55)-.5)*.55,d+.36)));return d;}
 if(k==2){d=eave(p,s,.24);if(holes&&d<-.3){vec2 q=s.x>s.y?p.xy:p.yx;q.y=abs(q.y);vec2 c=q/vec2(.86,.62);c.x+=.5*mod(floor(c.y),2.);vec2 f=(fract(c)-vec2(.5,.0))*vec2(.86,.62);d=max(d,.055-abs(length(f)-.40)-.3*step(f.y,.10));}return d;}
 if(k==3){d=eave(p,s,.16);if(holes){float w=.045-abs(d+.24);vec2 q=s.x>s.y?p:p.yx;float n=max(1.,floor(max(s.x,s.y)/1.5));float st=2.*max(s.x,s.y)/n;vec2 f=vec2((fract(q.x/st+.5*mod(n+1.,2.)+.5)-.5)*st,q.y);float r=min(min(s.x,s.y)*.55,.62);
   float h=max(-flower(f,r,5.),(r*.30-length(f)));h=max(h,.05-abs(abs(f.x)-st*.5)-step(r,abs(f.y)));d=max(d,max(w,h));}return d;}
 if(k==4){vec2 q=s.x>s.y?p:p.yx,z=s.x>s.y?s:s.yx;float e=abs(q.x)/z.x;d=max(abs(q.x)-z.x,abs(q.y)-z.y*(.55+.45*smoothstep(.80,1.,e)));if(holes)d=max(d,.10-abs(fract(q.x/.9)-.5)*.9-abs(q.y));return d;}
 if(k==6){float n=6.;d=flower(p,s.x,n);if(holes){float a=atan(p.y,p.x),r=length(p);float pa=abs(fract(a*n/6.2832+.5)-.5)*6.2832/n*r;d=max(d,max(.045-abs(d+.20),-(pa-.16*s.x*smoothstep(.25,.55,r/s.x)*smoothstep(.80,.60,r/s.x))));}return d;}
 if(k==7){float a=atan(p.y,p.x)+sd*6.,r=length(p),n=7.+floor(sd*4.);d=r-s.x*(.74+.16*abs(cos(a*n*.5))+.10*cos(a*3.+sd*20.));if(holes){float pa=abs(fract(a*n/6.2832)-.5)*6.2832/n*r;d=max(d,.06*s.x*smoothstep(.2,.6,r/s.x)-pa-step(s.x*.7,r));}return d;}
 if(k==10){vec2 q=vec2(p.x,p.y-.08);d=max(length(q*vec2(1.,1.22))-.40,abs(q.y)-.30);d=min(d,max(abs(q.x)-.17,abs(q.y)-.37));d=min(d,max(abs(p.x)-.035-.05*step(p.y,-.42)*abs(sin(p.x*60.)),abs(p.y+.36)-.26));return d;}
 if(k==12){d=max(abs(p.x)-s.x,abs(p.y)-s.y);if(holes){vec2 f=vec2((fract(p.x*.55)-.5)/.55,p.y);d=max(d,max(.045-abs(abs(p.y)-s.y+.14),max(-flower(f,.36,4.),.11-length(f))));}return d;}
 if(k==13){vec2 q=p/s.x;d=min(length((q-vec2(0.,-.46))*vec2(1.,.74))-.40,length(q-vec2(-.05,.27))-.29);vec2 e=vec2(abs(q.x+.05)-.18,q.y-.44);d=min(d,max(abs(e.x)*1.8+e.y-.24,-e.y-.1));d=min(d,max(abs(length(q-vec2(.52,-.52))-.27)-.06,min(.46-q.x,-q.y-.62)));return max(d,-q.y-.92)*s.x;}
 if(k==14){vec2 q=p/s.x;float a=atan(q.x,q.y),r=length(q);d=r-(.12+.84*pow(abs(sin(2.*a)),.7)*(q.y>0.?1.:.72)-.05*abs(cos(a*14.)));d=min(d,max(abs(q.x)-.06,abs(q.y)-.55));if(holes)d=max(d,.11-length(vec2(abs(q.x)-.44,q.y-.42)));return d*s.x;}
 return max(abs(p.x)-s.x,abs(p.y)-s.y);}
`;
const townVert =
  townHead +
  `layout(location=0) in vec3 iO;layout(location=1) in vec3 iU;layout(location=2) in vec3 iV;layout(location=3) in vec4 iI;layout(location=4) in vec4 iS;uniform mat4 uVP;
out vec3 vP,vN;out vec2 vQ;flat out vec2 vZ;flat out vec4 vI,vA,vB,vS;flat out vec2 vCut;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vI=iI;vS=iS;vA=stA(iI.y);vB=stB(iI.y);vZ=vec2(length(iU),length(iV));vQ=c*vZ;vCut=vec2(-1);
 vec3 P=iO+iU*c.x+iV*c.y;vN=normalize(cross(iU,iV));int k=int(iI.x+.5);float g=vA.z;bool off=false;
 if(k==9||k==10){vec4 b=stA(iS.w);g=min(g,b.z);vec2 q=vec2(vA.x>1.5?1.:vA.x>.5?clamp((vA.y-2.)/2.4,0.,1.):0.,b.x>1.5?1.:b.x>.5?clamp((b.y-2.)/2.4,0.,1.):0.);vCut=q;off=q.x+q.y>=1.||(k==10&&(iS.z<q.x||1.-iS.z<q.y));if(k==10)P.x+=(1.-c.y)*.09*sin(uT*1.3+iI.w*40.);}
 else if(k!=11){off=vA.x>1.5;P.xz=mix(iS.zw,P.xz,mix(.55,1.,min(g,1.)));}
 if(k!=11)P.y*=max(g,.02);if(k==14)P+=vec3(1.1*sin(uT*.6+iI.w*30.),.5*sin(uT*.9+iI.w*50.),.4*cos(uT*.6+iI.w*30.))*c.y*.5+vec3(.9*sin(uT*.5+iI.w*30.),0.,0.);
 vP=P;gl_Position=off?vec4(3,3,3,1):uVP*vec4(P,1);}`;
const townIn = `in vec3 vP,vN;in vec2 vQ;flat in vec2 vZ;flat in vec4 vI,vA,vB,vS;flat in vec2 vCut;`;
// how far the fire still is from this point; below 0 it is burnt
const townBurn = `float burnAt(vec3 P,float n){return vA.x>.5&&vA.x<1.5?length(P.xz-vB.xy)-vA.w+(n-.5)*2.4:9.;}`;
const townShadow =
  townHead + townIn + townBurn + `void main(){int k=int(vI.x+.5);if(k==11||k==9)discard;if(cutOf(k,vQ,vZ,vI.w,k<8)>0.||burnAt(vP,.5)<0.)discard;}`;
const townFrag =
  LIT +
  DRAIN +
  townHead.replace('uniform float uT;', '') +
  townIn +
  townBurn +
  `out vec4 o;uniform float uPale,uBright;const float uFar=${places.town.half.toFixed(1)};const vec3 COL[6]=vec3[6](vec3(1.02,1.02,1.02),vec3(.49,.078,.09),vec3(.93,.70,.68),vec3(.32,.045,.078),vec3(.87,.70,.44),vec3(.99,.88,.79));
void main(){int k=int(vI.x+.5);if(k!=11&&k!=9&&cutOf(k,vQ,vZ,vI.w,k<8||k>=12)>0.)discard; // first what is cut away: it costs least
 vec3 P=vP,N=normalize(vN);if(dot(N,uEye-P)<0.)N=-N;vec4 a=texture(uDet,P.xz/5.+P.y*.13),b=texture(uDet,P.xz/23.);float key=1.3,glow=0.,d;vec3 base=mix(uPap,uLite,uNit*.55),alb=COL[int(vI.z+.5)];
 float bn=burnAt(P,a.r*.6+b.r*.4);if(bn<0.&&k!=11)discard;
 float sh=mix(1.,smoothstep(.30,.62,shad1(P,N)),uShK);
 if(k==11){ // the ground a house stands on: its low step, the heat round a burning house, ash, and the dotted line where it unfolds again
  vec2 s=vS.xy,q=abs(vQ)-s;float gap=length(max(q,0.))+min(max(q.x,q.y),0.);key=0.;float st=vA.x,t=vA.y;vec3 c;float g;c=sheet(P.xz,g);
  if(st<.5){if(gap>.5+.08*cos(along(vQ,s)*9.))discard;c*=vec3(.93,.80,.76);if(vB.w>.6)c*=mix(vec3(1),vec3(.45,.33,.3),smoothstep(.3,.7,a.r+vB.w*.1));}
  else if(st<1.5){float front=length(P.xz-vB.xy)-vA.w;
   if(gap<0.){if(bn>=0.)discard;c=mix(uInk,vec3(.05,.035,.03),.6)*(1.+a.b);glow=smoothstep(.62,.72,a.r+.12*sin(uT*3.+b.r*30.))*.9;}
   else{float tg=.55+.45*a.r+.18*sin(uT*5.+P.x*2.1+P.z*1.3),in_=step(gap,vB.z)*step(front,1.6);float rim=smoothstep(.13,.09,abs(gap-2.5))*step(.38,fract((vQ.x+vQ.y)*.62-uT*.35));
    if(in_>.5){c=mix(vec3(.62,.10,.02),vec3(1.25,.46,.06),step(gap,vB.z*tg));c=mix(c,vec3(1.5,.95,.30),step(gap,vB.z*(tg-.45)));if(gap>vB.z-.10)c=vec3(1.45,.80,.22);}else if(rim>.5)c=mix(vec3(.70,.05,.06),vec3(.94,.14,.11),uNit);else discard;}}
  else if(st<2.5){float e=gap+(a.r-.5)*1.5;if(e>.25)discard;float old=clamp(t/50.,0.,1.);c=mix(c*vec3(.30,.25,.24),c*vec3(.72,.66,.63),old);c=mix(c,c*.6,step(.56,a.b));glow=(1.-smoothstep(0.,9.,t))*smoothstep(.60,.70,a.r+.1*sin(uT*2.+b.b*40.))*.8;}
  else{float da=step(.42,fract((vQ.x-vQ.y)*.55+uT*.5))*smoothstep(.13,.08,abs(gap));if(gap>.1)discard;c=mix(c*vec3(.98,.90,.86),mix(uInk,vec3(.62,.74,.94),uNit),da*.8);}
  c=soak(P.xz,0.,c,g);c*=mix(vec3(.66,.56,.58),vec3(1),sh);c+=fire(P,N,1.)*.5+glow*vec3(1.2,.36,.06);float f=mist(P);o=vec4(mix(c,uPap,f),0.);return;}
 if(k==9){ // a cord with small flags of paper
  float t=vQ.x/vZ.x*.5+.5;if(t<vCut.x||1.-t<vCut.y)discard;float y=-vS.z*4.*t*(1.-t),dy=(vQ.y-vZ.y)-y,w=fract(vQ.x*1.5);bool cord=abs(dy)<.035+fwidth(vQ.y)*.5,flag=dy<0.&&dy>-.34*(1.-abs(w-.5)*2.);if(!cord&&!flag)discard;
  alb=flag&&!cord?COL[int(mod(floor(vQ.x*1.5)+vI.w*9.,3.)+.5)]:COL[3];float e=min(vCut.x>0.?t-vCut.x:1.,vCut.y>0.?1.-t-vCut.y:1.)*vZ.x*2.;if(e<.35)glow=1.6;key=1.6;}
 
 float side=N.y>.5?1.:.80+.14*step(.5,abs(N.z)),low=1.;
 if(k<5){low=eave(vQ,vS.xy,.2)<0.&&vS.x>0.?1.:0.;glow+=low*uNit*.62;} // under the next sheet: at night the light of the house shines through its holes
 if(k==5&&vS.x<0.){float r=vQ.y/.34,u=vQ.x/.95+.5*mod(floor(r),2.);alb*=mix(.62,1.,step(.10,fract(r))*step(.05,fract(u)))*(.9+.25*fract(sin(floor(u)*12.9+floor(r)*78.2)*43.7));} // the wall of the town, in bricks
 else if(k==5){ // a wall: posts, a sill and windows with a lattice; the paper of the windows is lit in the evening
  vec2 s=vZ;float n=max(1.,floor(s.x*2./2.1)),w=2.*s.x/n,u=(fract((vQ.x+s.x)/w)-.5)*w,v=vQ.y;bool door=abs(floor((vQ.x+s.x)/w)-floor(n*.5))<.5;float fr=max(abs(u)-w*.5+.17,abs(v)-s.y+.16);
  float la=min(abs(fract(u/.34)-.5)*.34,abs(fract(v/.34+.5)-.5)*.34);bool win=fr<0.&&(door?abs(u)>.05:la>.045);alb=win?COL[0]*vec3(.98,.90,.80):alb;if(win)glow+=uNit*(1.15+.25*sin(vI.w*50.+floor((vQ.x+s.x)/w)*7.))+.10;
  // behind some windows somebody sits: head and shoulders on the lit paper
  float who=fract(sin(vI.w*91.7+floor((vQ.x+s.x)/w)*37.3)*437.5);if(win&&!door&&who>.62){vec2 m=vec2(u-(who-.81)*1.4,v);float f=min(min(length(m-vec2(0.,.12))-.19,length(m-vec2(.03,.33))-.075),length((m-vec2(0.,-.62))*vec2(1.,.72))-.38);if(f<0.){glow*=1.-.80*uNit;alb*=1.-.55*uNit;}}}
 if(k==13){key=2.2;vec2 e=vec2(abs(vQ.x/vZ.x+.05)-.12,(vQ.y/vZ.x-.29)*1.5);if(length(e)<.065){alb=vec3(1.,.72,.25);glow=.25+1.6*uNit;}} // its eyes shine at night
 if(k==10){float ri=abs(fract(vQ.x*5.5+.5)-.5);bool cap=abs(vQ.y-.08)>.29;alb=cap?COL[4]:vec3(.80,.17,.10);if(!cap&&ri<.06)alb*=.72;if(!cap)glow=.35+uNit*1.25;key=1.7;side=1.;}
 if(glow<.3||k!=10)alb=mix(alb,vec3(.94,.90,.84)*(.62+.40*dot(alb,vec3(.3,.5,.2))),uPale*smoothstep(-.35,.35,uPale*1.4-1.+a.a*.8+b.r*.5)); // the red is gone
 glow*=1.+.9*uBright*uNit;
 float gone=smoothstep(1.,30.,max(abs(P.x),abs(P.z))-uFar);glow*=1.-.72*sqrt(gone);alb*=1.-.35*gone*uNit;
 vec3 c=base*alb*(1.+(a.b-.5)*.10+(b.a-.5)*.08)*side;
 c*=mix(mix(vec3(.60,.48,.50),vec3(.66,.60,.70),uNit),vec3(1),sh);
 if(k==1||k==2||k==3){d=eave(vQ,vZ,k==1?.42:k==2?.24:.16);if(d>-.07)c*=1.10;} // the cut edge catches the light
 if(vI.y<126.5&&vA.x>.5){c*=mix(vec3(.16,.10,.09),vec3(1),smoothstep(.35,1.5,bn+(a.b-.5)));if(bn<.20)c=vec3(1.7,1.25,.55);else if(bn<.46)c=vec3(1.35,.42,.06);}
 c=drained(c,P.xz);glow*=1.-.55*uDrain.w*step(length(P.xz-uDrain.xy),uDrain.z);
 c+=glow*vec3(.98,.44,.12)+fire(P,N,1.)*.55;key+=.04*vI.z;
 float f=max(mist(P)*exp(-max(P.y-1.,0.)*.06),gone*.8);o=vec4(mix(c,uPap,clamp(f,0.,1.)),key*(1.-clamp(f*1.1,0.,1.)));}`;

// ───── the sheets
// o = middle, u and v = half sides, kind, colour, house, a number of chance, s = four more numbers
function townSheets() {
  const l = [],
    add = (o, u, v, kind, col, id, sd, s = [0, 0, 0, 0]) => l.push({ y: o[1], d: [...o, ...u, ...v, kind, id, col, sd, ...s] }),
    flat = (x, y, z, w, d, kind, col, id, sd, next = [0, 0], cx = x, cz = z) => add([x, y, z], [w, 0, 0], [0, 0, -d], kind, col, id, sd, [next[0], next[1], cx, cz]), // prettier-ignore
    wall = (x, z, w, d, y0, y1, col, id, sd, cx = x, cz = z, n = 0) => {
      const m = (y0 + y1) / 2,
        h = (y1 - y0) / 2;
      add([x, m, z + d], [w, 0, 0], [0, h, 0], T_WALL, col, id, sd, [n, n, cx, cz]);
      add([x + w, m, z], [0, 0, -d], [0, h, 0], T_WALL, col, id, sd, [n, n, cx, cz]);
      add([x - w, m, z], [0, 0, d], [0, h, 0], T_WALL, col, id, sd, [n, n, cx, cz]);
    },
    // a roof of four or five sheets, each smaller than the one below
    roof = (x, y, z, w, d, c, id, sd, cx, cz, steep = 1) => {
      const along = w > d,
        L = max(w, d),
        S = min(w, d),
        of = (a, b) => (along ? [a, b] : [b, a]),
        rows = [[of(L + 0.75, S + 0.75), T_EAVE], [of(L + 0.25, S + 0.25), T_TILES], [of(L - 0.7, S * 0.66), T_TILES], [of(L - 1.35, S * 0.4), T_FLOWERS], [of(L - 1.1, 0.27), T_RIDGE]]; // prettier-ignore
      rows.forEach(([s, kind], k) => flat(x, y + k * (0.34 + 0.05 * S) * steep, z, s[0], s[1], kind, c[k], id, sd, rows[k + 1]?.[0], cx, cz));
    };
  const schemes = [
    [CREAM, RED, ROSE, WINE, CREAM],
    [RED, CREAM, RED, CREAM, WINE],
    [ROSE, WINE, SAND, RED, CREAM],
    [SAND, RED, CREAM, RED, OCHRE],
    [WINE, ROSE, WINE, SAND, RED],
  ];
  // the town goes on behind its wall, row after row, until it is lost in the mist
  const far1 = TOWN_IDS - 1,
    edge = places.town.half,
    beyond = [];
  {
    let q = 7;
    const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647,
      put = (x, z, w, d, h, kind) => beyond.push({ id: far1, x, z, w, d, h, kind, sd: rnd(), beyond: true });
    for (const [out, h] of [
      [9, 3],
      [21, 4.2],
      [33, 5.4],
    ])
      // prettier-ignore
      for (let t = -edge - out + 4; t < edge + out; t += 16) {
        const at = t + rnd() * 3,
          w = 5.2 + rnd() * 1.6;
        if (rnd() < 0.22) put(at, -edge - out, 4, 4, 8.5, 'tower');
        else put(at, -edge - out, w, 4 + rnd(), h, rnd() < 0.4 ? 'hall' : 'house');
        if (out < 30)
          for (const g of [-1, 1])
            if (at > -edge - 4 && at < edge + 14) put(g * (edge + out + 1), at, 4.2 + rnd(), w, h, rnd() < 0.3 ? 'hall' : 'house');
        if (out < 10) put(at, edge + out + 1, w, 4, 2.6, 'house');
      }
    // the wall of the town, with a roof on it and a small tower at every corner
    for (const g of [-1, 1]) for (const k of [-1, 1]) put(g * (edge + 1.4), k * (edge + 1.4), 3.4, 3.4, 0, 'tower');
    for (let t = -edge; t < edge; t += 12) {
      const m = t + 6;
      for (const [x, z, w, d] of [
        [m, -edge - 1.4, 6, 0.45],
        [m, edge + 1.4, 6, 0.45],
        [-edge - 1.4, m, 0.45, 6],
        [edge + 1.4, m, 0.45, 6],
      ]) {
        wall(x, z, w, d, 0, 1.9, RED, far1, 0.3, x, z, -1);
        flat(x, 1.9, z, w + 0.35, d + 0.55, T_EAVE, OCHRE, far1, 0.3, [w, d]);
        flat(x, 2.2, z, w + 0.1, d + 0.1, T_RIDGE, WINE, far1, 0.3);
      }
    }
  }
  for (const h of [...town.houses, ...beyond]) {
    const c = schemes[(h.sd * 4.999) | 0],
      y = h.h * 0.6;
    if (h.kind === 'pavilion') {
      for (const a of [-1, 1]) for (const b of [-1, 1]) add([h.x + a * 1.7, 1, h.z + b * 1.7], [0.13, 0, 0], [0, 1.05, 0], T_POST, RED, h.id, h.sd, [0, 0, h.x, h.z]); // prettier-ignore
      flat(h.x, 0.16, h.z, 2.9, 2.9, T_BLOSSOM, SAND, h.id, 0);
      [[3.4, 2.1, OCHRE], [2.8, 2.5, RED], [2, 2.95, CREAM], [1.2, 3.4, RED], [0.5, 3.8, OCHRE]].forEach(([r, q, k]) => flat(h.x, q, h.z, r, r, T_ROUND, k, h.id, h.sd)); // prettier-ignore
    } else if (h.kind === 'tower') {
      let q = 0;
      [1, 0.76, 0.54].forEach((k, n) => {
        const w = h.w * k * 0.9,
          d = h.d * k * 0.9,
          t = q + (n ? 1.15 : 2);
        wall(h.x, h.z, w, d, q, t, n % 2 ? WINE : RED, h.id, h.sd, h.x, h.z);
        flat(h.x, t, h.z, w + 1, d + 1, T_EAVE, OCHRE, h.id, h.sd, [w + 0.5, d + 0.5], h.x, h.z);
        flat(h.x, t + 0.34, h.z, w + 0.5, d + 0.5, T_TILES, n % 2 ? WINE : RED, h.id, h.sd, [w * 0.8, d * 0.8], h.x, h.z);
        q = t + 0.6;
      });
      [[1.3, 0.1, CREAM], [0.9, 0.5, RED], [0.42, 0.95, OCHRE]].forEach(([r, y, k]) => flat(h.x, q + y, h.z, r, r, T_ROUND, k, h.id, h.sd)); // prettier-ignore
    } else {
      wall(h.x, h.z, h.w - 0.25, h.d - 0.25, 0, y, c[1] === CREAM ? WINE : RED, h.id, h.sd, h.x, h.z);
      roof(h.x, y, h.z, h.w, h.d, h.kind === 'hall' ? [OCHRE, RED, OCHRE, WINE, CREAM] : c, h.id, h.sd, h.x, h.z, h.kind === 'hall' ? 1.15 : 1);
    }
    // a cat of paper on every sixth roof, and it looks down into the street
    if (!h.beyond && h.kind !== 'pavilion' && h.kind !== 'tower' && h.id % 6 === 2) {
      const long = h.w > h.d,
        at = (max(h.w, h.d) - 2) * (long && h.sd < 0.5 ? -0.7 : 0.7), // where the ridge ends, on the side one sees
        up = y + 4 * (0.34 + 0.05 * min(h.w, h.d)) * (h.kind === 'hall' ? 1.15 : 1);
      add([h.x + (long ? at : 0), up + 1.05, h.z + (long ? 0.1 : at)], [1.25, 0, 0], [0, 1.08, -0.62], T_CAT, c[3] === CREAM || c[3] === SAND ? WINE : CREAM, h.id, h.sd, [0, 0, h.x, h.z]); // prettier-ignore
    }
    if (!h.beyond) flat(h.x, 0.035, h.z, h.w + 2.9, h.d + 2.9, T_PLOT, CREAM, h.id, h.sd, [h.w, h.d]);
  }
  const free = TOWN_IDS - 1;
  // kites over the houses behind the wall: butterflies of two sheets, on a string
  for (const [x, z, k, c, i] of [
    [-34, -edge + 2.5, 2.7, OCHRE, RED],
    [41, -edge + 3, 2.3, ROSE, WINE],
    [edge + 3, -31, 2.4, OCHRE, WINE],
    [-edge - 3, 22, 2.6, ROSE, RED],
    [edge + 2, 47, 2.1, SAND, RED],
  ]) {
    // prettier-ignore
    const sd = abs(x * 0.137 + z * 0.071) % 1;
    add([x, 7.4, z], [k, 0, 0], [0, 0.5 * k, -0.86 * k], T_KITE, c, free, sd, [0, 0, x, z]);
    add([x, 7.52, z + 0.05], [k * 0.66, 0, 0], [0, 0.33 * k, -0.57 * k], T_KITE, i, free, sd, [0, 0, x, z]);
    add([x + 1.5, 4.6, z - 1.2], [0.04, 0, 0], [-1.5, 2.8, 1.1], T_POST, WINE, free, sd, [0, 0, x, z]);
  }
  town.trees.forEach(([x, z, k], n) => {
    const sd = (n * 0.37) % 1,
      c = n % 3 ? [ROSE, CREAM, RED] : [RED, ROSE, CREAM];
    add([x, k, z], [0.1, 0, 0], [0, k, 0], T_POST, WINE, free, sd, [0, 0, x, z]);
    [[1.9, 1.75], [1.4, 2.2], [0.8, 2.6]].forEach(([r, y], q) => flat(x + 0.15 * q * k, y * k, z, r * k, r * k, T_BLOSSOM, c[q], free, (sd + q * 0.29) % 1, [0, 0], x, z)); // prettier-ignore
  });
  // cords with flags and lanterns over the streets
  const lantern = (x, y, z, k, a, b, u, sd) => add([x, y, z], [0.62 * k, 0, 0], [0, 0.55 * k, -0.36 * k], T_LANTERN, RED, a, sd, [0, 0, u, b]);
  for (const s of town.strings) {
    const y = min(s.a.h, s.b.h) * 0.6 + 0.85,
      u = [(s.bx - s.ax) / 2, 0, (s.bz - s.az) / 2],
      sag = 0.7;
    add([(s.ax + s.bx) / 2, y - 0.6, (s.az + s.bz) / 2], u, abs(u[2]) > abs(u[0]) ? [0.55, 0.6, 0] : [0, 0.6, 0], T_STRING, RED, s.a.id, s.sd, [
      0,
      0,
      sag,
      s.b.id,
    ]);
    for (let k = 1; k < s.n; k++) {
      const t = k / s.n;
      lantern(lerp(s.ax, s.bx, t), y - sag * 4 * t * (1 - t) - 0.55, lerp(s.az, s.bz, t), 1.15, s.a.id, s.b.id, t, (s.sd + k * 0.31) % 1);
    }
  }
  // poles with a crown of lanterns: a ring round one lets them fly
  town.poles.forEach((p, n) => {
    add([p.x, 2.6, p.z], [0.14, 0, 0], [0, 2.6, 0], T_POST, WINE, 100 + n, 0, [0, 0, p.x, p.z]);
    [[1.7, 4.3, OCHRE], [1.2, 4.75, RED], [0.6, 5.2, OCHRE]].forEach(([r, y, c]) => flat(p.x, y, p.z, r, r, T_ROUND, c, 100 + n, 0)); // prettier-ignore
    for (let k = 0; k < 8; k++)
      lantern(p.x + sin(k * 0.785) * 1.6, 3.6 - (k % 2) * 0.5, p.z + cos(k * 0.785) * 1.5, 1.15, 110 + n, 110 + n, 0.5, k * 0.13);
  });
  // gates of honour over the four wide streets
  for (const [x, z, t] of town.gates) {
    const q = (a, b) => (t ? [b, 0, a] : [a, 0, b]);
    for (const g of [-1, 1]) {
      const [ox, , oz] = q(6.2 * g, 0);
      add([x + ox, 2.4, z + oz], [0.34, 0, 0], [0, 2.4, 0], T_POST, RED, free, 0, [0, 0, x, z]);
      flat(x + ox, 0.2, z + oz, 0.75, 0.75, T_POST, SAND, free, 0, [0, 0], x, z);
    }
    add([x, 4.1, z], q(6.7, 0), [0, 0.62, 0], T_PANEL, WINE, free, 0, [0, 0, x, z]);
    const f = (y, a, b, k, c, n) => add([x, y, z], q(a, 0), t ? [b, 0, 0] : [0, 0, -b], k, c, free, 0, [n[0], n[1], x, z]);
    f(4.9, 7.6, 1.5, T_EAVE, OCHRE, [7.1, 1.05]);
    f(5.25, 7.1, 1.05, T_TILES, RED, [6.4, 0.6]);
    f(5.6, 6.4, 0.6, T_FLOWERS, CREAM, [6.6, 0.25]);
    f(5.95, 6.6, 0.25, T_RIDGE, WINE, [0, 0]);
  }
  // what lies on top first: it hides the rest. Last what stands outside the wall: that casts no shadow
  const out = (q) => (max(abs(q.d[0]), abs(q.d[2])) > places.town.half + 0.5 ? 1 : 0);
  l.sort((a, b) => out(a) - out(b) || b.y - a.y);
  townPic.near = l.filter((q) => !out(q)).length;
  return new Float32Array(l.flatMap((q) => q.d));
}
const townPic = { p: null, s: null, va: null, n: 0, near: 0, tex: null, d: new Float32Array(TOWN_IDS * 8), at: -1 };
function townPrepare() {
  const T = townPic;
  if (T.p) return;
  T.p = prog(townVert, townFrag);
  T.s = prog(townVert, townShadow);
  const v = townSheets();
  T.n = v.length / 17;
  T.va = gl.createVertexArray();
  gl.bindVertexArray(T.va);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
  [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 4, 36], [4, 4, 52]].forEach(([k, n, o]) => {
    gl.enableVertexAttribArray(k);
    gl.vertexAttribPointer(k, n, gl.FLOAT, false, 68, o);
    gl.vertexAttribDivisor(k, 1);
  }); // prettier-ignore
  gl.bindVertexArray(null);
  T.tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE9);
  gl.bindTexture(gl.TEXTURE_2D, T.tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, TOWN_IDS, 2, 0, gl.RGBA, gl.FLOAT, null);
  for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST);
  gl.activeTexture(gl.TEXTURE0);
}
// how a page of a pop-up book opens: a little too far, then back
const popUp = (t) => (t <= 0 ? 0 : t > 1.1 ? 1 : 1 - exp(-6 * t) * cos(9 * t));
function townState() {
  const d = townPic.d,
    row = TOWN_IDS * 4,
    set = (k, a, b, c, e) => {
      d[k * 4] = a;
      d[k * 4 + 1] = b;
      d[k * 4 + 2] = c;
      d[k * 4 + 3] = e;
    };
  for (const h of town.houses) {
    set(h.id, h.st, max(h.t, 0), h.st === WHOLE ? popUp(h.t) : h.st === BURNS ? 1 : 0, h.st === BURNS ? (h.t / h.eat) * (h.far + 2.6) - 1.2 : 0);
    d.set([h.bx, h.bz, fireReach(h), h.hot], row + h.id * 4);
  }
  town.poles.forEach((p, k) => {
    set(100 + k, 0, 0, 1, 0);
    set(110 + k, p.t < 30 ? 2 : 0, 0, p.t < 30 ? 0 : min(1, (p.t - 30) * 2), 0); // its lanterns: they hang there again after half a minute
  });
  set(TOWN_IDS - 1, 0, 0, 1, 0);
  gl.activeTexture(gl.TEXTURE9);
  gl.bindTexture(gl.TEXTURE_2D, townPic.tex);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TOWN_IDS, 2, gl.RGBA, gl.FLOAT, d);
  gl.activeTexture(gl.TEXTURE0);
}
function townDraw(p, u, n = townPic.n) {
  p.use(u);
  gl.disable(gl.CULL_FACE);
  gl.bindVertexArray(townPic.va);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  gl.enable(gl.CULL_FACE);
}
places.town.mesh = () => {
  townPrepare();
  const m = new Mesh(),
    a = HALF + 34;
  m.quad([-a, 0, a], [a, 0, a], [a, 0, -a], [-a, 0, -a], 0);
  return m.done();
};
on('drawShadow', (SM) => {
  if (place.id !== 'town') return;
  townState();
  townDraw(townPic.s, { uVP: SM, uTown: 9, uT: clk }, townPic.near);
});
on('drawSolid', (C) => {
  if (place.id !== 'town') return;
  townState();
  townDraw(townPic.p, { ...C, uTown: 9, uT: clk, uPale: town.pale, uBright: town.bright });
});
on('lights', () => {
  if (place.id !== 'town') return;
  for (const h of town.houses)
    if (h.st === BURNS) light(h.x, h.z, 9 + h.w, 3, 3.2, 1.2, 0.25, 0.5);
    else if (h.st === WHOLE && h.t > 0 && nightK > 0.1 && nearView(h.x, h.z, 40, 32)) light(h.x, h.z + h.d + 0.8, 5.5, 1.4, 1.1 * nightK, 0.5 * nightK, 0.16 * nightK, 0.3); // prettier-ignore
});
// sparks run along the edge where the fire eats the paper
on('step', () => {
  if (place.id !== 'town' || tick % 3) return;
  for (const h of town.houses) {
    if (h.st !== BURNS || !nearView(h.x, h.z, 45, 35)) continue;
    const f = (h.t / h.eat) * (h.far + 2.6) - 1.2,
      a = R() * TAU,
      x = h.bx + cos(a) * f,
      z = h.bz + sin(a) * f;
    if (houseGap(h, x, z) < 0.3) part(x, h.h * (0.7 + R() * 0.5), z, rr(-1, 1), rr(2, 5), rr(-1, 1), rr(0.6, 1.3), rr(0.07, 0.15), 0, -0.6, 4, 1.8, 0.4, 0.5); // prettier-ignore
  }
});
// The ground: the streets are the lower sheet, the blocks lie on it as a second one; a great flower is cut into the middle of the square.
places.town.style = {
  // red and cream by day, gold with long violet shadows when the sun goes down, wine red by night; the sleepers are then cut from a lighter paper than the ground
  skies: [
    techniques.cut.skies[0],
    { s: 45, sun: [-0.88, 0.38, 0.32], paper: [0.96, 0.87, 0.74], ink: [0.27, 0.035, 0.05], near: [1.05, 0.99, 0.9], away: [0.95, 0.97, 1.04], nit: 0.03, fire: 0.14 }, // prettier-ignore
    { s: 74, sun: [-0.95, 0.24, 0.26], paper: [0.97, 0.77, 0.56], ink: [0.24, 0.03, 0.08], lite: [0.96, 0.8, 0.64], tint: [0.7, 0.5, 0.66], line: [0.98, 0.9, 0.74], near: [1.1, 1, 0.84], away: [0.86, 0.86, 1.08], nit: 0.1, fire: 0.2 }, // prettier-ignore
    { s: 90, sun: [-0.97, 0.17, 0.22], paper: [0.84, 0.54, 0.42], ink: [0.17, 0.02, 0.07], lite: [0.84, 0.6, 0.5], tint: [0.62, 0.42, 0.62], line: [0.96, 0.76, 0.5], near: [1.18, 0.99, 0.82], away: [0.76, 0.79, 1.1], nit: 0.32, fire: 0.34, sh: 0.8 }, // prettier-ignore
    { s: 98, paper: [0.52, 0.24, 0.25], ink: [0.1, 0.012, 0.04], lite: [0.68, 0.42, 0.36], line: [0.92, 0.64, 0.36], near: [1.16, 0.98, 0.84], away: [0.8, 0.82, 1.08], nit: 0.56, fire: 0.44, sh: 0 }, // prettier-ignore
    { s: 99, sun: [0.42, 0.72, -0.4], sh: 0 },
    { s: 108, paper: [0.32, 0.085, 0.115], ink: [0.06, 0.01, 0.03], lite: [0.76, 0.46, 0.36], line: [0.9, 0.6, 0.29], near: [1.08, 1, 0.94], away: [0.9, 0.93, 1.06], nit: 0.82, fire: 0.54, sh: 0.6 }, // prettier-ignore
    { s: 124, paper: [0.21, 0.04, 0.068], ink: [0.035, 0.006, 0.016], lite: [0.88, 0.54, 0.4], tint: [0.55, 0.5, 0.62], line: [0.95, 0.66, 0.3], near: [1.05, 1.02, 1], away: [0.92, 0.95, 1.05], nit: 1, fire: 0.62, sh: 0.8 }, // prettier-ignore
  ],
  asleep: 1.3,
  use: 'cut',
  each: (C) => (C.uDrain = fading.now()),
  glsl:
    DRAIN +
    `float blockIn(vec2 p){vec2 q=abs(p);vec2 v=max(max(9.75-abs(q-16.25),9.75-abs(q-41.25)),max(9.5-abs(q-66.),6.5-abs(q-87.)));return min(min(v.x,v.y),length(p)-12.6);}
float petal(vec2 p,float n,float r0,float r1,float w){float R=length(p),a=atan(p.x,p.y),x=clamp((R-r0)/(r1-r0),0.,1.),pa=abs(fract(a*n/6.2832)-.5)*6.2832/n*R;return R<r0||R>r1?1.:pa-w*sin(3.1416*pow(x,.75));}`,
  ground: `
 float e=.10*abs(cos((p.x+p.y)*2.6)),bk=blockIn(p)-e,bs=blockIn(p+uSun.xz/max(uSun.y,.3)*.26)-e;
 // by night the lamps shine through from below: the upper sheet is the lighter one, its cut edge and the flowers glow a little
 if(bk>0.){f.c*=mix(vec3(1.02,.945,.90),vec3(1.38,1.62,1.36)*(.90+.20*b.b),uNit);if(bk>.30&&bk<.38)f.c*=mix(vec3(.93,.76,.73),vec3(1.35,2.1,1.5),uNit);}
 else{if(bs>0.)f.c*=mix(vec3(.84,.74,.73),vec3(1),uNit*.5);
  float R=length(p);vec2 q=abs(p.x)<abs(p.y)?p:p.yx;
  if(R<12.2){float k=min(min(petal(p,12.,6.2,11.,.95),petal(p,8.,2.2,5.6,.62)),min(abs(R-11.6)-.13,length(p)-1.1));k=min(k,abs(R-5.9)-.07);float inn=petal(p,12.,7.2,10.2,.42);if(inn<0.)k=1.;if(k<0.)f.c*=mix(vec3(1),mix(vec3(.95,.87,.79),vec3(1.60,2.5,1.75),uNit),smoothstep(.40,.46,w.r*.55+b.b*.45));} // pale and worn, no clear circle
  else if(abs(q.x)<6.){vec2 s=vec2(q.x,(fract(q.y/9.)-.5)*9.);float k=petal(s,6.,.35,1.7,.34);k=min(k,abs(abs(q.x)-4.9)-.05);if(k<0.)f.c*=mix(vec3(.97,.90,.84),vec3(1.45,2.1,1.55),uNit);}}
 f.c=drained(f.c,p);`,
};
