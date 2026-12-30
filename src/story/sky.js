// ───────── the night sky over the lake: mountains, water, the crowd at the shore, and the shapes that go up.
// It is painted like the rest (ink washes on indigo paper, thin gold), but here fire may glow.
//   sky.open(placeId)   prepares the scene (paints the mountains)      sky.shell({ … })   sends one shape up
//   sky.draw(dt, mask)  one picture; mask 0 to 1: how much of the battle it already covers (from the top)
// Lengths are metres: we stand 9 m above a lake, the fire is 260 m away.
const FAR = 260, // how far away the shells open
  STARMAX = 60000,
  SEG = 9; // pieces of a trail
const sky = (() => {
  // colours of fire, in the order of COL: vermilion, gold, malachite, rose, indigo
  const FIRE = [
    [1.5, 0.3, 0.09],
    [1.5, 0.86, 0.24],
    [0.2, 1.25, 0.66],
    [1.5, 0.32, 0.62],
    [0.3, 0.62, 1.6],
  ];
  const GOLD = [1.5, 0.92, 0.34],
    EMBER = [1.3, 0.46, 0.1];
  // Every place has its own sky: kind = what stands on the horizon and what the water is; low and high = the air there and above; pale and deep = the hills;
  // mist, bank = the haze over the water and the shore; line = the thin lines; stars = how many; seed = where the hills stand
  const LOOKS = {
    pit: { kind: 0, seed: 3 },
    river: {
      kind: 1,
      seed: 11,
      low: [0.2, 0.335, 0.4],
      high: [0.022, 0.066, 0.118],
      pale: [0.1, 0.3, 0.29],
      deep: [0.008, 0.045, 0.085],
      mist: [0.26, 0.39, 0.43],
      bank: [0.12, 0.19, 0.2],
    },
    town: {
      kind: 2,
      seed: 23,
      low: [0.4, 0.19, 0.2],
      high: [0.085, 0.026, 0.07],
      pale: [0.21, 0.085, 0.105],
      deep: [0.052, 0.013, 0.028],
      mist: [0.36, 0.17, 0.18],
      bank: [0.23, 0.115, 0.13],
      line: [0.95, 0.6, 0.34],
      stars: 0.5,
    },
    wall: {
      kind: 3,
      seed: 37,
      low: [0.3, 0.34, 0.42],
      high: [0.036, 0.047, 0.086],
      pale: [0.5, 0.56, 0.66],
      deep: [0.045, 0.058, 0.09],
      mist: [0.36, 0.41, 0.5],
      bank: [0.33, 0.38, 0.47],
      line: [0.05, 0.055, 0.075],
      stars: 0.35,
    },
    harbour: {
      kind: 4,
      seed: 41,
      low: [0.44, 0.54, 0.53],
      high: [0.004, 0.042, 0.15],
      pale: [0.075, 0.165, 0.27],
      deep: [0.006, 0.022, 0.06],
      mist: [0.4, 0.5, 0.5],
      bank: [0.17, 0.19, 0.2],
      line: [0.86, 0.8, 0.62],
      stars: 0.7,
    },
    palace: {
      kind: 5,
      seed: 59,
      low: [0.135, 0.1, 0.135],
      high: [0.017, 0.014, 0.034],
      pale: [0.085, 0.062, 0.075],
      deep: [0.012, 0.009, 0.014],
      mist: [0.15, 0.115, 0.13],
      bank: [0.07, 0.058, 0.07],
      line: [1, 0.72, 0.3],
      stars: 1.7,
    },
  };
  for (const l of Object.values(LOOKS)) {
    const o = { low: [0.225, 0.262, 0.445], high: [0.03, 0.046, 0.128], pale: [0.17, 0.215, 0.375], deep: [0.014, 0.02, 0.052] };
    Object.assign(l, { ...o, mist: [0.225, 0.268, 0.45], bank: [0.12, 0.146, 0.262], line: [0.8, 0.62, 0.32], stars: 1, ...l });
  }
  let air = LOOKS.pit;

  // ── the mountains, painted once: r how much ink, g how much firelight it catches, b gold line, a what covers the sky
  // One program for each kind of place, ordered when a night begins there: all six in one took the browser six seconds at the first visit.
  const mounts = [],
    mount = (kind) => (mounts[kind] ||= prog(QUAD, `const int K=${kind};` + MOUNT)),
    MOUNT =
      NOI +
      `in vec2 uv;out vec4 o;uniform float uSeed;uniform sampler2D uTree;
  float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p,4096.);p=p*2.03+17.;a*=.5;}return s;}
  // the outline of one row of mountains: tall round stones, some near each other, some alone
  float row(float x,float w,float h,float s){float c=floor(x/w),m=0.;for(float i=-2.;i<3.;i++){float k=c+i,a=h2(vec2(k,s)),b=h2(vec2(k+31.,s*1.7)),e=h2(vec2(k+77.,s+3.));float q=abs(x/w-k-.5-(a-.5)*.9)/(.55+.75*b);float t=h*(.30+.95*e*e)*(1.-pow(min(q,1.),1.7+1.6*a));m=max(m,t);}return m;}
  // o: r ink, g firelight, b gold line, a covers. A light in a window is written as much b and g without any r.
  void lay(vec4 c,float a){o=mix(o,vec4(c.rgb,1.),clamp(a,0.,1.));}
  float box(vec2 p,vec2 c,vec2 h){vec2 q=abs(p-c)-h;return max(q.x,q.y);}
  const float PX=.0011;
  float in_(float d){return smoothstep(PX,-PX,d);}
  float edge(float d){return smoothstep(PX*2.2,PX*.6,abs(d));}
  // one roof with swung eaves over the point c, half as wide as w, h high. Less than 0: inside
  float roof(vec2 p,vec2 c,float w,float h){vec2 q=p-c;float x=abs(q.x),t=clamp(q.y/h,0.,1.),half_=w*(1.-.80*pow(t,.55));float foot=h*.42*pow(max(x/w-.25,0.),2.4)*1.9;return max(max(x-half_,q.y-h),foot-q.y);}
  // rows of houses: s = own number, w = width of one lot, h = how high, lights = how many windows are lit
  void houses(vec2 p,float s,float w,float h,float ink,float lights,float clear){for(float i=-1.;i<2.;i++){float k=floor(p.x/w)+i,a=h2(vec2(k,s)),b=h2(vec2(k+9.,s+2.)),e=h2(vec2(k+33.,s+5.));float cx=(k+.5+(a-.5)*.35)*w;if(b<.10||abs(cx)<clear)continue;
    float hw=w*(.34+.16*b),floors=e>.86?4.:e>.5?2.:1.,fh=h*(.62+.3*a),y=0.;
    for(float f=0.;f<floors;f++){float W=hw*(1.-.17*f),hh=fh*(f<1.?1.:.62);vec2 q=p-vec2(cx,y);float wl=box(p,vec2(cx,y+hh*.5),vec2(W*.80,hh*.5));
      lay(vec4(ink*.92,.35,0.,1.),in_(wl));
      // paper windows between posts, with their lattice
      float n=floor(W/.0135),u=(q.x/(W*.72)*.5+.5)*n,id=floor(u);vec2 z=vec2(fract(u)-.5,(q.y-hh*.44)/(hh*.52));if(u>0.&&u<n&&abs(z.y)<.5&&abs(z.x)<.40){float lit=step(h2(vec2(id+k*7.,s+f*3.)),lights);
        float bars=max(smoothstep(.055,.035,abs(z.x)),smoothstep(.07,.045,abs(abs(z.y)-.17)));float g=(.62+.38*h2(vec2(id,k+f)))*(1.-.62*bars)*(1.-.35*abs(z.y));lay(vec4(0.,g,g,1.),lit);lay(vec4(ink*1.15,.2,0.,1.),(1.-lit)*.7);}
      float r=roof(p,vec2(cx,y+hh*.96),W*1.36,hh*(f>=floors-1.?.72:.46));float tiles=.5+.5*sin((q.x)*900.);lay(vec4(ink*(.95+.25*tiles),.75,0.,1.),in_(r));lay(vec4(ink,.8,1.,1.),edge(r)*.75*step(hh*.9,q.y));
      y+=hh*1.28;}}}
  // a chain of small lamps between two points
  void lamps(vec2 p,vec2 a,vec2 b,float sag,float n){float u=(p.x-a.x)/(b.x-a.x);if(u<-.02||u>1.02)return;float y=mix(a.y,b.y,u)-sag*4.*u*(1.-u);lay(vec4(.55,.2,.3,1.),smoothstep(PX*1.3,0.,abs(p.y-y))*.7*step(0.,u)*step(u,1.));
    float i=clamp(floor(u*n+.5),1.,n-1.)/n;vec2 c=vec2(mix(a.x,b.x,i),mix(a.y,b.y,i)-sag*4.*i*(1.-i)-.0065);vec2 d=(p-c)/vec2(.0052,.0062);float r=dot(d,d);lay(vec4(0.,1.,1.,1.),smoothstep(1.2,.7,r));}
  // a junk: c = where the middle of its hull lies on the water, s = its size, face = 1 or -1
  void ship(vec2 p,vec2 c,float s,float face,float ink){vec2 q=(p-c)/s;q.x*=face;if(abs(q.x)>1.3||q.y>1.9||q.y<-.05)return;float px=PX/s;
    for(float i=0.;i<3.;i++){float mx=i<1.?-.52:i<2.?.06:.60,mh=i<1.?1.02:i<2.?1.50:1.14,sw=i<1.?.25:i<2.?.36:.27;
      float mast=max(abs(q.x-mx)-.012,max(q.y-mh,-q.y));lay(vec4(ink,.4,0.,1.),smoothstep(px,-px,mast));
      // a sail of mats between ribs, swung to one side
      float y0=.34,y1=mh*.95,t=(q.y-y0)/(y1-y0);if(t>-.02&&t<1.02){float l=mx-sw*(.38-.05*t),r=mx+sw*(1.06-.50*t*t);r+=.03*sin(t*3.1);float d=max(max(l-q.x,q.x-r),max(-t,t-1.)*(y1-y0));
        float rib=smoothstep(.10,.05,abs(fract(t*7.)-.5)*2.-0.);lay(vec4(ink*(.50+.18*fract(t*7.)),.95,0.,1.),smoothstep(px,-px,d));lay(vec4(ink*.6,.9,1.,1.),smoothstep(px,-px,d)*smoothstep(.16,.04,min(fract(t*7.),1.-fract(t*7.)))*.55);lay(vec4(ink,.9,1.,1.),smoothstep(px*2.4,px*.6,abs(d))*.6);}}
    float hull=max(q.y-(.17+.20*pow(abs(q.x+.08),2.2)+(q.x<-.55?.09:0.)),abs(q.x)-(.62+.62*q.y+.05));lay(vec4(ink*1.05,.4,0.,1.),smoothstep(px,-px,hull)*step(-.02,q.y));lay(vec4(ink,.8,1.,1.),smoothstep(px*2.4,px*.6,abs(hull))*.55*step(.05,q.y));
    for(float i=0.;i<2.;i++){vec2 d=(q-vec2(i<1.?-.80:.84,i<1.?.60:.40))/vec2(.042,.052);lay(vec4(0.,1.,1.,1.),smoothstep(1.25,.7,dot(d,d)));}}
  // the great wall over a ridge, with towers and their fires
  float ridge(float x){return .055+.040*sin(x*2.3+1.1)+.022*sin(x*5.7+.4)+.05*smoothstep(.25,1.1,abs(x));}
  void bigWall(vec2 p){float y=ridge(p.x),d=p.y-y,h=.017;float merl=step(.5,fract(p.x*120.))*.0032;lay(vec4(.80,.3,0.,1.),in_(max(d-h-merl,-d-.004)));lay(vec4(.05,.9,0.,1.),smoothstep(PX*1.6,0.,abs(d-h-merl-.0007))*.9);
    float w=.29,k=floor(p.x/w+.5),cx=(k+.22*(h2(vec2(k,5.))-.5))*w,cy=ridge(cx);float t=box(p,vec2(cx,cy+.018),vec2(.0125,.024));lay(vec4(.86,.35,0.,1.),in_(t));float cr=box(p,vec2(cx,cy+.0435),vec2(.0155,.0025));lay(vec4(.05,.9,0.,1.),in_(cr));
    lay(vec4(0.,.9,.9,1.),in_(box(p,vec2(cx,cy+.024),vec2(.0022,.0042))));if(h2(vec2(k,8.))>.35){vec2 q=(p-vec2(cx,cy+.049))/vec2(.0062,.016);q.x+=.35*sin(q.y*4.+k)*q.y;float f=1.-abs(q.x)/max(1.-q.y,.02);lay(vec4(0.,1.,1.,1.),step(0.,q.y)*step(q.y,1.)*smoothstep(.0,.35,f));}}
  void main(){vec2 p=vec2((uv.x*2.-1.)*1.35,uv.y*.5);o=vec4(0,0,0,0);
   int rows=K==0?5:K==1?5:K==2?2:K==3?4:K==4?2:0;
   for(int i=0;i<rows;i++){float f=float(i),s=uSeed+f*13.7,near=f/4.;
    float w=mix(.26,.15,near)*(i==4?2.2:1.),hh=mix(.27,.12,near),x=p.x+f*.37;if(K==1){w*=1.7;hh*=.80;}if(K==2){hh*=.62;near=.12*f;}if(K==3){w*=1.25;hh*=1.18;near*=.7;}if(K==4){w*=1.6;hh*=.30;near=.1;}
    float side=smoothstep(.12,.95,abs(p.x+.06));             // the middle stays low: there the fire opens
    float h=row(x,w,hh*mix(.42,1.25,side),s)+hh*.10*(fb(vec2(x*7.,s))-.4)+.012*near;
    if(K==3){float z=0.,q=1.;for(float j=0.;j<4.;j++){z+=(1.-abs(2.*vn(vec2(x*7.*q+s*3.,s+j),4096.)-1.))/q;q*=2.;}h=h*.55+hh*mix(.35,1.05,side)*(z*.52-.28);}
    if(K==4&&i==0){float c=abs(p.x+.52);h=max(h,.205*pow(max(1.-c/.36,0.),1.55)*(1.-.0)-.0);h=min(h,.172+.004*sin(p.x*300.));}
    float rough=(fb(vec2(x*46.,s+p.y*20.))-.5)*.020*(K==1?.5:1.)+(vn(vec2(x*210.,s),4096.)-.5)*.006*(1.-near*.4);
    float top=h+rough,d=top-p.y;                             // how deep below the outline
    float in1=smoothstep(-.0012,.0012,d);
    // mist rises from the foot of every row
    float mist=smoothstep(.0,.13-.05*near,p.y-.012-.05*fb(vec2(p.x*3.+s,p.y*9.))+(near>.9?.09:0.));
    // folds of the stone run down from the top
    float e=.004,sl=(row(x+e,w,hh,s)-row(x-e,w,hh,s))/(2.*e);
    float fold=fb(vec2(x*34.+p.y*sl*4.+f*9.,p.y*9.+s)),fine=fb(vec2(x*120.+p.y*sl*14.,p.y*22.+s));
    float ink=(.50+.42*exp(-d*22.)+.34*smoothstep(.42,.80,fold)*(.4+.6*fine))*mix(.55,1.,near);
    float lit=clamp(.45+sl*.10*sign(-p.x)+.5*exp(-d*26.),0.,1.)*(.45+.8*smoothstep(.62,.35,fold));
    if(K==4&&i==0&&abs(p.x+.52)<.34){ink=.62+.5*smoothstep(.0,.16,d)+.10*(fine-.5);}
    if(K==1){ink=(.18+.95*smoothstep(.0,.11,d)+.25*smoothstep(.45,.75,fold))*mix(.75,1.,near);}   // green tops, blue feet: mineral paint
    if(K==3){ink=(.10+.85*smoothstep(.44,.60,fold+.25*(fine-.5))*smoothstep(.0,.03,d)+.35*smoothstep(.03,.2,d))*mix(.8,1.,near);lit=.9;}   // snow, and rock where it is steep
    if(K==4&&i==0&&abs(p.x+.52)<.30){float cap=smoothstep(.115+.018*sin(p.x*170.)+.010*sin(p.x*71.),.135,p.y);ink=mix(ink,-.25,cap);}
    // trees on the ridges: small dabs
    float tr=smoothstep(.55,.75,vn(vec2(x*150.,p.y*170.+s),4096.))*exp(-d*60.)*step(0.,d);ink+=tr*(K==3?.75:.5);
    float line=(smoothstep(.0042,.0012,abs(d-.0012))+.55*smoothstep(.565,.60,fold)*smoothstep(.635,.60,fold)*exp(-d*14.))*smoothstep(.30,.62,fb(vec2(x*19.,p.y*30.+s*3.)));if(K==3)line*=.45;
    float a=in1*mist;
    o.r=mix(o.r,ink,a);o.g=mix(o.g,lit*mix(.7,1.,near),a);o.b=mix(o.b,line*mix(.30,1.,near),a);o.a=max(o.a*(1.-a),0.)+a;
    if(i<rows-1)o.rgb*=1.-.25*in1*(1.-mist);
   }
   if(K==2){float side=smoothstep(.10,.80,abs(p.x));houses(p+vec2(.13,.0),uSeed,.115,.034,.95,.35,0.);houses(p,uSeed+4.,.17,mix(.040,.066,side),1.15,.55,0.);houses(p,uSeed+8.,.27,.105,1.45,.62,.55);
    lamps(p,vec2(-1.02,.215),vec2(-.40,.105),.030,13.);lamps(p,vec2(.44,.110),vec2(1.06,.225),.032,13.);lamps(p,vec2(-.40,.105),vec2(-.06,.050),.012,8.);lamps(p,vec2(.08,.050),vec2(.44,.110),.013,8.);}
   if(K==3){bigWall(p);vec2 q=(p-vec2(-.68,-.002))/.25;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture(uTree,q);lay(vec4(t.rgb/max(t.a,.01)*vec3(1.6,1.,1.),1.),t.a);}}
   if(K==4){lay(vec4(.75,.4,.7,1.),smoothstep(.0035,.0,p.y)*.6);ship(p,vec2(.30,0.),.040,1.,.75);ship(p,vec2(-.22,0.),.034,-1.,.70);ship(p,vec2(.52,0.),.075,-1.,.95);ship(p,vec2(-.66,0.),.115,1.,1.25);ship(p,vec2(.93,0.),.185,-1.,1.5);ship(p,vec2(-1.14,0.),.215,1.,1.6);ship(p,vec2(-.02,0.),.020,1.,.6);}
   if(K==5){ // the far end of the hall: terraces, and the roofs of the palace behind them
    houses(p*vec2(1.,1.)-vec2(0.,.030),uSeed,.21,.050,.85,.0,0.);float c=abs(p.x);
    for(float i=0.;i<4.;i++){float w=1.4-.0*i,y=.034-.0095*i;float d=max(p.y-y,-p.y+y-.0095);lay(vec4(1.1,.5,0.,1.),in_(d));lay(vec4(1.,.7,1.,1.),smoothstep(PX*1.7,PX*.4,abs(p.y-y))*.9);}
    float stair=c-(.050+.55*max(.034-p.y,0.));if(p.y<.034){lay(vec4(.9,.8,0.,1.),in_(stair));lay(vec4(.9,.8,1.,1.),in_(stair)*step(.55,fract(p.y*330.))*.7);}
    lay(vec4(1.2,.5,0.,1.),in_(box(p,vec2(0.,.066),vec2(.030,.032))));float t=roof(p,vec2(0.,.094),.072,.034);lay(vec4(1.2,.8,0.,1.),in_(t));lay(vec4(1.2,.8,1.,1.),edge(t));lay(vec4(0.,.8,.8,1.),in_(box(p,vec2(0.,.058),vec2(.010,.018))));}
   o.r=clamp(o.r*.62,0.,1.);}`;

  // ── the stars of a shell. a: where it flies to (in sizes of the shell) and its own number; b: 0 gunpowder of the line, 1 a soldier; delay; length of the tail; brightness
  const FLY = `uniform mat4 uVP;uniform vec3 uC;uniform float uAge,uSize,uDrag,uFall,uLife,uTail,uW,uAsp,uWind,uSpin;
  vec3 fly(vec3 q,float t){float e=exp(-uDrag*t),g=1.25;vec3 p=q*uSize*(1.-e);p.y-=uFall*(t/g-(1.-exp(-g*t))/(g*g));p.x+=uWind*t*t*.35;return uC+p;}`;
  const pStar = prog(
    `layout(location=0) in vec4 a;layout(location=1) in vec4 b;out vec3 v;flat out vec4 col;flat out float sd;` +
      FLY +
      `uniform vec3 c0,c1,c2;uniform float uTurn,uDim,uPop;
  void main(){float sd1=fract(a.w*57.31),sd2=fract(a.w*193.7),age=uAge-b.y,life=uLife*(b.x<.5?.86+.2*sd1:.62+.55*sd1);sd=a.w;v=vec3(0);col=vec4(0);
   if(uPop>0.){float tp=uLife*(.42+.55*fract(a.w*(311.+uPop*77.))),u=(uAge-tp)/.13;if(u<0.||u>1.||b.x<.5){gl_Position=vec4(2,2,2,1);return;}
    vec3 p=fly(a.xyz,tp)+(vec3(fract(a.w*711.*uPop),fract(a.w*937.*uPop),.5)-.5)*uSize*.13;vec4 q=uVP*vec4(p,1);vec2 c=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;if(gl_VertexID>3)c=vec2(1);v=vec3(c,0.);col=vec4(vec3(1.7,1.25,.75)*(1.-u)*1.5*uDim,1.);gl_Position=q;gl_Position.xy+=c*uW*1.25/vec2(uAsp,1)*q.w;return;}
   if(age<=0.||age>life){gl_Position=vec4(2,2,2,1);return;}
   float side=float(gl_VertexID&1)*2.-1.,k=float(gl_VertexID>>1),n=float(${SEG}),f=clamp((k-1.)/(n-2.),0.,1.),q=age/life;
   float tl=uTail*b.z*(b.x<.5?.75:1.),t=max(age-tl*f,0.);
   vec4 p=uVP*vec4(fly(a.xyz,t),1),p2=uVP*vec4(fly(a.xyz,t+.03),1),hd=uVP*vec4(fly(a.xyz,age),1),tt=uVP*vec4(fly(a.xyz,max(age-tl,0.)),1);
   vec2 as=vec2(uAsp,1),d=(p2.xy/p2.w-p.xy/p.w)*as,D=(hd.xy/hd.w-tt.xy/tt.w)*as;float l=length(d);d=l>1e-6?d/l:vec2(0,1);
   float w=uW*(b.x<.5?1.05:.62+.5*sd2)*(1.-.45*q),L=length(D)/w;if(k<.5)p.xy+=d*w/as*p.w;if(k>n-1.5)p.xy-=d*w/as*p.w;
   float th=w*(1.-.55*f);p.xy+=vec2(-d.y,d.x)*side*th/as*p.w;gl_Position=p;
   v=vec3(side,k<.5?-1.:k>n-1.5?L+1.:f*L,L);
   // colours: white-hot for a moment, its own colour, then the second one, sweeping through the shape; embers at the end
   float turn=smoothstep(-.09,.09,q-uTurn-.16*(a.x*.6+a.y*.4));vec3 c=mix(mix(c0,c1,turn),c2,b.x<.5?1.:0.);c=mix(c,vec3(1.3,.42,.09),smoothstep(.70,.98,q)*.75);c=mix(vec3(1.7,1.4,.95),c,smoothstep(.0,.10,q));
   float tw=mix(1.,.45+1.1*step(.45,fract(sin(floor(uAge*21.)+a.w*991.)*437.5)),smoothstep(.55,.8,q));
   col=vec4(c*b.w*uDim*tw*(1.-smoothstep(.72,1.,q)),1.);}`,
    `in vec3 v;flat in vec4 col;flat in float sd;uniform sampler2D uDet;out vec4 o;void main(){float s=max(max(-v.y,v.y-v.z),0.),r=length(vec2(v.x,s));if(r>1.)discard;float f=clamp(v.y/max(v.z,1.),0.,1.);
   float n=texture(uDet,vec2(v.x*.05+sd*9.,v.y*.013+sd*5.)).r;float body=smoothstep(1.,.35,r),core=exp(-dot(vec2(v.x,max(abs(v.y)-.4,0.)),vec2(v.x,max(abs(v.y)-.4,0.)))*2.6);
   float tail=pow(1.-f,1.7)*mix(1.,smoothstep(.30,.56,n+.22*(1.-f)),smoothstep(.0,.35,f));o=vec4(col.rgb*(body*tail*.85+core*1.25),1.);}`,
  );
  // ── the comet that carries a shell up, with the sparks that fall out of it
  const pTail = prog(
    `uniform mat4 uVP;uniform vec3 uA,uC,uCol;uniform float uAge,uRise,uN,uAsp,uW,uSeed;out vec2 c;flat out vec3 col;
  float hh(float x){return fract(sin(x*127.1+uSeed*31.7)*43758.55);}
  vec3 way(float u){float k=1.-pow(1.-u,2.3);return vec3(mix(uA.x,uC.x,u)+sin(u*19.+uSeed*9.)*.7*(1.-u)*u*4.,mix(uA.y,uC.y,k),mix(uA.z,uC.z,u));}
  void main(){float i=float(gl_InstanceID),r1=hh(i),r2=hh(i+.37),r3=hh(i+.71);c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;col=vec3(0);
   bool head=gl_InstanceID==0;float te=head?min(uAge,uRise):pow((i+r1)/uN,.8)*uRise,age=uAge-te,life=.42+1.35*r2*r2;if(age<0.||(head?uAge>uRise+.04:age>life)){gl_Position=vec4(2,2,2,1);return;}
   float u=te/uRise;vec3 p=way(u);if(!head){p.x+=(r1-.5)*3.2*age;p.y+=(r3*3.-4.)*age-4.5*age*age;}
   vec4 q=uVP*vec4(p,1),q2=uVP*vec4(way(min(u+.02,1.)),1);float k=head?1.6:(.42+.85*r3)*(1.-.8*age/life);
   vec2 d=normalize((q2.xy/q2.w-q.xy/q.w)*vec2(uAsp,1)+1e-6),m=head?c*uW*k:(vec2(-d.y,d.x)*c.x*.62+d*c.y*2.2)*uW*k;gl_Position=q;gl_Position.xy+=m/vec2(uAsp,1)*q.w;
   col=head?uCol*1.6+.5:mix(vec3(1.5,.8,.28),vec3(1.1,.33,.07),age/life)*(1.-age/life)*(.55+.6*r1)*mix(.5,1.,u);}`,
    `in vec2 c;flat in vec3 col;out vec4 o;void main(){float r=length(c);if(r>1.)discard;o=vec4(col*smoothstep(1.,.2,r),1);}`,
  );
  // ── smoke, lit from inside by every shell that burns
  const LIGHTS = `uniform vec4 uLp[6];uniform vec3 uLc[6];`;
  const pSmoke = prog(
    `layout(location=0) in vec4 a;layout(location=1) in vec4 b;uniform mat4 uVP;uniform vec3 uX,uY;uniform float uNow,uWind;out vec2 c;out vec3 P;flat out vec2 k;
  void main(){float t=uNow-a.w,q=t/b.w;c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;P=vec3(0);k=vec2(0);if(q<0.||q>1.){gl_Position=vec4(2,2,2,1);return;}
   float r=b.y*(.55+1.05*sqrt(q));P=a.xyz+vec3(uWind*t*(1.2+b.z),-.7*t+.5*sin(b.z*40.)*t,0.)+(uX*c.x+uY*c.y)*r;k=vec2(b.z,smoothstep(0.,.05,q)*(1.-smoothstep(.25,1.,q)));gl_Position=uVP*vec4(P,1);}`,
    LIGHTS +
      `in vec2 c;in vec3 P;flat in vec2 k;uniform sampler2D uDet;out vec4 o;void main(){float r=length(c);float n=texture(uDet,c*.12+k.x*7.).r,n2=texture(uDet,c*.31+k.x*3.).b;float d=smoothstep(1.,.25,r+(n-.42)*1.5+(n2-.5)*.35)*k.y*.34;if(d<.003)discard;
   vec3 l=vec3(.030,.038,.075);for(int i=0;i<6;i++){vec2 q=(P.xy-uLp[i].xy)/uLp[i].z;l+=uLc[i]*.60/(1.+dot(q,q)*3.);}o=vec4(l*d,d);}`,
  );
  // ── everything together: sky, mountains, fire, and the lake that mirrors it
  const pScene = prog(
    QUAD,
    LIGHTS +
      `in vec2 uv;uniform sampler2D uS,uB,uB2,uSm,uM,uDet;uniform vec3 uFw,uX,uY;uniform float uAsp,uT,uTan,uKind,uStars;uniform vec3 uLow,uHigh,uPale,uDeep,uMist,uThin;out vec4 o;
  vec2 onScreen(vec2 w){vec3 r=vec3(w,-1.);float f=dot(r,uFw);return vec2(dot(r,uX)/(f*uTan*uAsp),dot(r,uY)/(f*uTan))*.5+.5;}
  vec3 backdrop(vec2 w){float e=max(w.y,0.);vec4 g=texture(uDet,w*vec2(1.7,2.3)+.1),g2=texture(uDet,w*vec2(.23,.61)+.37),g3=texture(uDet,vec2(w.x*.35+uT*.0012,w.y*2.1+.2));
   vec3 c=mix(uLow,uHigh,smoothstep(-.10,.60,e+(g2.r-.45)*.26));c*=.95+.50*(g2.a-.5)+.20*(g.b-.5);
   // two or three long clouds, drawn with a flat wet brush
   float cl=smoothstep(.50,.78,g3.r+.25*g2.a)*smoothstep(.10,.22,e)*smoothstep(.72,.34,e);c=mix(c,c*1.32+vec3(.012,.016,.028),cl*.55);
   // stars: specks of gold leaf
   vec2 q=w*46.,id=floor(q);float h=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5);vec2 sp=fract(q)-.5-(vec2(fract(h*17.3),fract(h*91.7))-.5)*.7;float st=step(1.-.07*uStars,h)*smoothstep(.10*(.5+.6*fract(h*53.)),.02,length(sp))*smoothstep(.12,.4,e);c+=vec3(.85,.68,.38)*st*(.45+.25*sin(uT*1.3+h*90.));
   vec3 hz=vec3(0),ml=vec3(0);for(int i=0;i<6;i++){vec2 d=w-uLp[i].xy/${FAR.toFixed(1)};float r=uLp[i].z/${FAR.toFixed(1)},k=dot(d,d)/(r*r);hz+=uLc[i]*(.095*exp(-k*.55)+.030/(1.+k*.35));ml+=uLc[i]*.36/(1.+k*.30);}
   hz*=.75+.5*g2.r+cl*.7;c+=hz;
   if(w.y<.5){vec4 m=texture(uM,vec2(w.x/2.7+.5,w.y*2.));vec3 k=mix(uPale,uDeep,m.r)*(.92+.3*(g.b-.5));if(uKind<.5)k=mix(k,k*vec3(.62,1.16,1.02),.7*(1.-m.r)*smoothstep(0.,.10,w.y));
    float lamp=smoothstep(.10,.0,m.r)*smoothstep(.25,.75,m.b);if(uKind==4.)k=mix(k,vec3(.50,.56,.66),smoothstep(.06,.0,m.r)*(1.-lamp)*smoothstep(.09,.12,w.y));
    k+=ml*m.g*(.62-.36*m.r)*vec3(.92,.95,1.);k=mix(k,uThin*(.55+.9*dot(ml,vec3(.33)))+ml*.35,clamp(m.b,0.,1.)*.62);k=mix(k,uKind==3.&&m.g<.5?(vec3(.98,.36,.50)+ml*.5)*m.b:vec3(1.02,.60,.22)*m.b*(.85+.25*g.r),lamp);c=mix(c,k,min(m.a,1.));}
   // mist on the water's edge
   float mi=smoothstep(.105*(.55+.9*g2.r),.0,e)*(uKind==2.||uKind==5.?.22:uKind==4.?.36:.66);c=mix(c,uMist+ml*.30,mi);return c;}
  // the palace: the pillars of the great hall still stand, the roof is gone. rgb colour, a covers
  vec4 hall(vec2 w){vec4 o=vec4(0);for(int i=4;i>=0;i--){float f=float(i),Z=62.+f*f*9.+f*24.,sd=sign(w.x),k=f+sd*7.,h1=fract(sin(k*91.7)*437.5),x=(abs(w.x)-54./Z)*Z/3.1,foot=-9./Z,top=(34.+17.*h1+(i==0?16.:0.))/Z;if(abs(x)>1.7)continue;
    float y=w.y,m=1.;if(y<foot){y=2.*foot-y;m=.42*smoothstep(.0,.14,foot*2.2-w.y+.14);}float Y=(y-foot)*Z;vec4 n=texture(uDet,vec2(x*.09+k,y*Z*.021));float br=top+(n.r-.5)*3.4/Z+x*1.1/Z*(h1-.5);
    float wide=Y<2.6?1.42-.10*step(1.3,Y):1.;float in1=smoothstep(wide,wide-.05,abs(x))*smoothstep(br,br-.004,y);if(in1<=0.)continue;
    float rd=sqrt(max(1.-x*x/(wide*wide),0.)),band=step(.0,sin(Y*.9+1.))*step(.86,fract(Y*.085+.3))+smoothstep(.35,.0,abs(Y-2.6));
    vec3 l=vec3(0);for(int j=0;j<6;j++)l+=uLc[j]*clamp(.35+.75*sign(uLp[j].x-w.x*Z)*x*(1.-.6*rd),0.,1.)*.20*min(uLp[j].z/60.,1.4);
    vec3 c=mix(vec3(.018,.012,.016),vec3(.085,.040,.042),rd*.7+.5*(n.b-.5))+l*(.6+.5*n.g);c=mix(c,vec3(.62,.42,.15)*(.35+.65*rd)+l*.8,clamp(band,0.,1.)*.75);c=mix(c,vec3(.60,.42,.17),smoothstep(.010,.0,abs(y-br+.004))*.45);
    c=mix(c,uMist,.09*f);o=mix(o,vec4(c,1.),in1*m);}return o;}
  void main(){vec2 nd=uv*2.-1.;vec3 r=uFw+uX*nd.x*uTan*uAsp+uY*nd.y*uTan;vec2 w=r.xy/max(-r.z,.05);vec3 c;int K=int(uKind+.5);
   vec4 H=K==5?hall(w):vec4(0);
   if(w.y>=0.){vec4 s=texture(uSm,uv);c=backdrop(w)*(1.-s.a*.75)+s.rgb;c+=texture(uS,uv).rgb+texture(uB,uv).rgb*.10+texture(uB2,uv).rgb*.085;}
   else{vec2 P=vec2(r.x,-r.z)/(-r.y)*9.;float D=P.y,cl=K==1?.62:K==2?.42:K==3?.30:K==4?1.45:K==5?.10:1.,row=log(D);
    vec4 n=texture(uDet,vec2(P.x*.010,P.y*.052-uT*.010)),n2=texture(uDet,vec2(P.x*.031+.4,P.y*.170+uT*.022));if(K==3||K==5){n=texture(uDet,P*vec2(.010,.022));n2=texture(uDet,P*vec2(.031,.060));}float near=smoothstep(300.,24.,D);
    float am=(.030+.120*near)*cl,dy=((n.r-.47)*1.6+(n2.r-.47)*1.1)*am,dx=((n.b-.5)*.9+(n2.b-.5)*.8)*am*.55;
    // broken into strokes: between two of them the picture jumps a little
    float st=smoothstep(.46,.50,n2.b*.55+n.r*.5);vec2 m=vec2(w.x+dx+(st-.5)*.012*cl,-w.y*2.35+dy+(st-.5)*.05*cl*near);m.y=abs(m.y);
    vec2 q=onScreen(m);vec4 s=texture(uSm,q);c=backdrop(m)*(1.-s.a*.75)+s.rgb;
    vec3 f=vec3(0);for(int i=0;i<5;i++){float k=float(i)-2.;vec2 z=onScreen(vec2(m.x,max(m.y+k*(.018+.035*near)*(K==5?.30:1.),.0)));f+=texture(uS,z).rgb*.17+texture(uB,z).rgb*.045;}
    f+=texture(uB2,q).rgb*.11;vec3 fire=f;
    if(K==3){                                                 // the river is frozen: snow lies on it, between the drifts the ice is bare
     vec4 dr=texture(uDet,P*vec2(.0042,.0085)+.3);float sn=smoothstep(.43,.50,dr.r*.62+n.r*.28+n2.g*.10),cr=smoothstep(.016,.004,abs(n.b-.5))*smoothstep(300.,60.,D)*(1.-sn);c=mix(c*.72+vec3(.030,.040,.060),vec3(.30,.35,.44)*(.80+.40*n2.r)*(.78+.4*n.g),sn*.88);c*=1.-.5*cr;c+=fire*mix(.75,.30,sn);
     c=mix(c,uMist,exp(w.y*30.)*.5);
    }else if(K==5){                                           // a floor of polished stone, laid in squares
     vec2 g=vec2(P.x/11.,P.y/11.),a=abs(fract(g)-.5),fw=fwidth(g)*1.1+.006;float ln=max(smoothstep(.5-fw.x-.012,.5-fw.x*.3,a.x)*step(fw.x,.35),smoothstep(.5-fw.y-.012,.5-fw.y*.3,a.y)*step(fw.y,.35)),ch=fract(sin(dot(floor(g),vec2(12.99,78.2)))*437.5);
     c=c*(.55+.10*ch)+fire*(.72+.12*ch)+uMist*.10;c=mix(c,c*.35,ln*.8);c+=vec3(.55,.38,.15)*ln*.10;c*=.88+.3*(n2.g-.3);c=mix(c,uMist*.95,exp(w.y*40.)*.30);
    }else{
     c+=fire;c=c*mix(vec3(.80,.84,.90),vec3(.52,.60,.72),near*.85);
     // ripples: ink in the valleys, a thin light line on some crests
     c*=1.-.30*smoothstep(.52,.68,n2.r)*near;c+=(c*.55+uMist*.13)*smoothstep(.62,.70,n.b*.6+n2.g*.1+n2.r*.35)*.55;
     if(K==1){                                                // silver: the river is drawn with long thin lines that run beside each other
      float u=row*13.+.55*sin(w.x*5.+row*3.)+(n.r-.5)*1.1,id=floor(u);float wave=.30*sin(w.x*(34.+9.*fract(id*.37))+id*2.4+uT*(.30+.12*fract(id*.61)))*(.55+.45*sin(w.x*3.1+id));float l=smoothstep(.115,.045,abs(fract(u)-.5-wave))*smoothstep(.30,.52,n2.r*.6+n.g*.55);
      c=mix(c,c*.70+vec3(.155,.225,.245),.75);c+=(vec3(.40,.46,.46)+fire*.8)*l*(.45+.55*near);}
     if(K==2){                                                // a canal at night: the windows draw long lights on it, and small lamps float by
      vec3 l=vec3(0);for(int i=0;i<6;i++){float k=(float(i)+.5)/6.;vec4 a=texture(uM,vec2((w.x+dx*.7)/2.7+.5,(k*.20+.012)*2.));l+=vec3(1.,.55,.20)*smoothstep(.10,.0,a.r)*a.b*exp(-pow((-w.y*1.7-k*.20)/(.07+.05*k),2.));}c+=l*.20*(.55+.9*st);
      for(int j=0;j<2;j++){vec2 g=vec2(w.x*exp(5.2-row)*2.1+float(j)*.5+uT*.012,row*6.5+float(j)*.5),id=floor(g);float a=fract(sin(dot(id,vec2(127.1,311.7))+float(j)*7.)*43758.5);if(a<.74||D>240.)continue;vec2 z=fract(g)-.5;z.x-=(fract(a*37.)-.5)*.5;float up=z.y*10.,wx=z.x*13.;
       float body=smoothstep(1.,.72,max(abs(wx),abs(up-1.)));c=mix(c,vec3(1.15,.66,.27)*(.72+.28*sin(uT*2.+a*60.)*.4+.2*(1.-abs(wx))),body);c=mix(c,vec3(.10,.03,.03),smoothstep(.35,.1,abs(up+.15))*step(abs(wx),1.25));c+=vec3(.9,.45,.15)*exp(-wx*wx*.9)*exp(up*.42)*step(up,0.)*.32*(.5+st);c+=vec3(.8,.4,.14)*exp(-(wx*wx+up*up)*.10)*.07;}}
     if(K==4){                                                // the open sea: rows of waves with torn white crests
      float u=row*7.5+.35*sin(w.x*4.+row*5.)+(n.r-.5)*.9-uT*.05,id=floor(u),v=fract(u);float cr=.5+.26*abs(sin(w.x*(11.+5.*fract(id*.37))+id*1.7+uT*.35))+(n2.b-.5)*.22;float foam=smoothstep(.13,.03,abs(v-cr-.05))*smoothstep(.40,.58,n2.g*.6+n.r*.5),under=smoothstep(cr,cr-.42,v);
      c*=1.-.34*smoothstep(cr,cr+.02,v)*smoothstep(cr+.5,cr,v)*near;c=mix(c,vec3(.56,.60,.57)+fire*.6,foam*(.12+.80*near));c+=vec3(.020,.045,.075)*under;
      // a hundred boats of folded paper, one for every night
      for(int j=0;j<2;j++){vec2 g=vec2(w.x*exp(5.2-row)*1.25+float(j)*.5+uT*.005,row*3.3+float(j)*.5),id=floor(g);float a=fract(sin(dot(id,vec2(127.1,311.7))+float(j)*7.)*43758.5);if(a<.52||D>270.)continue;vec2 z=fract(g)-.5;z.x-=(fract(a*37.)-.5)*.5;z.y+=.012*sin(uT*1.1+a*50.);z.x+=z.y*.10*sin(uT*.8+a*70.);
       float up=z.y*11.,wx=z.x*11.,hull=step(0.,up)*step(up,.85)*step(abs(wx),.62+.55*up),sail=step(.70,up)*step(up,2.3)*step(abs(wx),(2.3-up)*.48);vec3 pa=vec3(.88,.86,.78)*(wx>0.?.62:.86);c=mix(c,pa,max(hull,sail));c=mix(c,pa*.55,step(abs(up-.80),.07)*max(hull,sail));
       c+=vec3(.30,.31,.29)*exp(-wx*wx*1.1)*exp(up*.55)*step(up,0.)*(.35+.65*st);}}
     c=mix(c,uMist*.92,exp(w.y*34.)*.40);}}
   c=mix(c,H.rgb,H.a);
   if(K==3){                                                  // snow falls, slowly, in three depths
    for(int i=0;i<3;i++){float f=float(i),z=13.+f*11.;vec2 g=nd*vec2(uAsp,1.)*z*.5+vec2(uT*(.5+.2*f)+.5*sin(uT*.3+f)+uFw.x*30.,uT*(1.5-.25*f)-uFw.y*z*-1.);vec2 id=floor(g);float a=fract(sin(dot(id,vec2(41.3,289.1))+f*19.)*43758.5);vec2 p=fract(g)-.5-(vec2(fract(a*17.),fract(a*61.))-.5)*.7;c+=(vec3(.42,.46,.54)+uLc[0]*.25)*smoothstep(.085+.03*f,.02,length(p))*step(.55,a)*(.55-.13*f);}}
   o=vec4(c,0.);}`,
  );
  // ── the crowd at the shore: seen from behind, black, with an edge of coloured light
  const pCrowd = prog(
    `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aM;layout(location=3) in vec4 iA;layout(location=4) in vec4 iB;uniform mat4 uVP;uniform float uT,uLook,uHero;out vec3 vP,vN;flat out vec3 vM;out float vH;
  void main(){if(uHero>0.&&fract(aM.x+.01)>.05){gl_Position=vec4(2.);return;}vec3 p=aP,n=aN;float pt=aM.x,s=iB.y,lk=clamp(uLook*1.6-s*.6,0.,1.);lk=lk*lk*(3.-2.*lk);vH=p.y;
   if(p.y>1.02&&pt!=6.&&pt!=1.&&pt!=2.||pt==5.){float a=-(.52+.16*s)*lk,c=cos(a),q=sin(a);p.y-=1.06;p.yz=vec2(c*p.y-q*p.z,q*p.y+c*p.z);p.y+=1.06;n.yz=vec2(c*n.y-q*n.z,q*n.y+c*n.z);}
   {float a=-.07*lk+.018*sin(uT*.8+s*40.),c=cos(a),q=sin(a);p.yz=vec2(c*p.y-q*p.z,q*p.y+c*p.z);}
   p*=iB.x;float c=cos(iA.w),q=sin(iA.w);p.xz=vec2(c*p.x+q*p.z,-q*p.x+c*p.z);n.xz=vec2(c*n.x+q*n.z,-q*n.x+c*n.z);vP=p+iA.xyz;vN=n;vM=vec3(aM.y,s,pt);gl_Position=uVP*vec4(vP,1);}`,
    LIGHTS +
      PAL +
      `in vec3 vP,vN;flat in vec3 vM;in float vH;uniform vec3 uEye;uniform float uHero;uniform vec4 uMk[8];out vec4 o;void main(){vec3 N=normalize(vN),V=normalize(uEye-vP),l=vec3(0);float rim=pow(max(1.-abs(dot(N,V)),0.),1.6);
   for(int i=0;i<6;i++){vec3 L=vec3(uLp[i].xy,-${FAR.toFixed(1)})-vP;float d=length(L);L/=d;float f=uLp[i].z/60.;l+=uLc[i]*(max(dot(N,L)+.25,0.)*(.30+1.1*rim)+rim*.25)*min(f,1.6);}
   vec3 b=mix(vec3(.014,.018,.040),vec3(.040,.047,.085),fract(vM.y*7.3));if(vM.x==7.)b*=.55;b+=vec3(.05,.065,.12)*max(N.y,0.)*.7;float key=.35+.55*fract(vM.y*31.7);
   if(uHero>0.){vec3 a=vM.x>29.5?uMk[clamp(int(vM.x+.5)-30,0,7)].rgb:vM.x==10.?vec3(.84,.15,.07):sqrt(pal(vM.x,.5));b=a*(.42+.30*max(N.y,0.));l*=.55*a;key=2.;}
   o=vec4(b+l*.42,key);}`,
  );
  const pBank = prog(
    `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aM;uniform mat4 uVP;out vec3 vP;void main(){vP=aP;gl_Position=uVP*vec4(aP,1);}`,
    LIGHTS +
      `in vec3 vP;uniform sampler2D uDet;uniform vec3 uBank;out vec4 o;void main(){vec4 a=texture(uDet,vP.xz*.09),b=texture(uDet,vP.xz*.013);vec3 l=vec3(0);for(int i=0;i<6;i++)l+=uLc[i]*min(uLp[i].z/60.,1.6)*.05;vec3 c=uBank*(.62+.35*a.b+.9*(b.r-.3))+l*1.5*(.35+.6*a.b);c*=mix(1.,.55,smoothstep(-30.,-20.,vP.z));o=vec4(c,.12);}`,
  );
  // ── the last pass: brush outlines, grain of the paper, the dark edge, and how the picture comes in over the battle
  const pSkyPost = prog(
    QUAD,
    `in vec2 uv;uniform sampler2D uS,uDet;uniform vec2 uRes;uniform vec3 uFw,uX,uY,uLine;uniform float uAsp,uTan,uPx,uMask,uFade,uT;out vec4 o;void main(){vec2 nd=uv*2.-1.;vec3 r=uFw+uX*nd.x*uTan*uAsp+uY*nd.y*uTan;vec2 w=r.xy/max(-r.z,.05);
   vec4 n=texture(uDet,w*3.1),n2=texture(uDet,w*.7);vec2 p=1./uRes,at=uv+(n.rb-vec2(.47,.5))*p*2.6*uPx;float wd=(.6+1.1*smoothstep(.3,.7,n2.r))*uPx;
   vec4 c=texture(uS,at),a=texture(uS,at+vec2(p.x*wd,0)),b=texture(uS,at-vec2(p.x*wd,0)),d=texture(uS,at+vec2(0,p.y*wd)),e=texture(uS,at-vec2(0,p.y*wd));
   float k=smoothstep(.07,.34,max(abs(a.a-b.a),abs(d.a-e.a)))*(.62+.38*smoothstep(.72,.45,n.b));k*=mix(1.,.30,smoothstep(.05,.2,min(min(a.a,b.a),min(d.a,e.a))));
   vec3 q=c.rgb;q=mix(q,uLine,k*.85);q*=1.+(n.b-.5)*.13+(n2.b-.5)*.06;
   vec2 v=abs(uv-.5)*2.;float rim=max(v.x,v.y)+dot(v,v)*.10+(n2.r-.5)*.10;q*=mix(vec3(1),vec3(.50,.50,.58),smoothstep(.84,1.24,rim));
   float m=max(q.r,max(q.g,q.b));q=m>.72?q*((.72+.28*(1.-exp(-(m-.72)*1.5)))/m)+vec3(.16,.14,.10)*smoothstep(1.3,4.,m):q;q+=(fract(sin(dot(uv+fract(uT),vec2(12.9898,78.233)))*43758.5453)-.5)*.012;
   float al=uMask>=1.?1.:smoothstep(-.13,.13,uv.y-(1.13-1.26*uMask)+(texture(uDet,w*vec2(.9,1.3)).a-.5)*.55+(n.b-.5)*.10);o=vec4(q*uFade,al);}`,
  );

  const iStar = new Inst(STARMAX, 2),
    iPuff = new Inst(900, 2),
    iFolk = new Inst(2600, 2),
    vPuff = iPuff.va(),
    mFolk = soldier(iFolk),
    vStar = gl.createVertexArray();
  on('chipback', () => (place0 = null));
  const tMount = tex(3072, 512, gl.RGBA8, gl.LINEAR, true),
    fMount = fbo(tMount);
  let tSmoke = null,
    fSmoke = null,
    smW = 0,
    smH = 0;
  let shells = [],
    now = 0,
    puffAt = 0,
    starAt = 0,
    bank = null,
    place0 = '';
  const eye = [0, 9, 0],
    cam = { pitch: 0.17, fov: 0.98, x: 0, look: 0, dark: 0 };
  let VPs, view;

  // The plum tree that flowers in the snow: the colour that comes back after the wall. Written like the picture of the mountains: red how much ink, green how much
  // firelight it catches, blue without red a light of its own (a lamp, or with little green: a flower).
  function plumTree() {
    const c = document.createElement('canvas'),
      N = (c.width = c.height = 512),
      g = c.getContext('2d'),
      r = brush.rng(7),
      ends = [];
    g.lineCap = g.lineJoin = 'round';
    // every branch goes on crookedly and becomes thinner; twigs leave it on both sides
    (function branch(x, y, a, w, left, side) {
      for (let k = 0; k < left; k++) {
        const l = 13 + r() * 14,
          x1 = x + sin(a) * l,
          y1 = y - cos(a) * l;
        g.strokeStyle = r() < 0.5 ? '#f04000' : '#ff5a00';
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x1, y1);
        g.stroke();
        x = x1;
        y = y1;
        a += (r() - 0.5) * 1.05 - (a - side * 0.75) * 0.12;
        w = max(1.6, w * 0.88);
        if (w < 9) ends.push([x, y]);
        if (k > 1 && r() < 0.42 && w > 2.2)
          branch(x, y, a + (r() < 0.5 ? -1 : 1) * (0.6 + r() * 0.5), w * 0.62, Math.ceil((left - k) * 0.72), r() < 0.5 ? -1 : 1);
      }
    })(N * 0.52, N - 2, -0.35, 21, 15, 0.5);
    for (const [x, y] of ends)
      for (let k = 0; k < 2; k++) {
        if (r() < 0.38) continue;
        const X = x + (r() - 0.5) * 16,
          Y = y + (r() - 0.5) * 16,
          R = 3.4 + r() * 4,
          a = r() * TAU;
        g.fillStyle = `rgb(0,${20 + r() * 30},${165 + r() * 90})`;
        for (let j = 0; j < 5; j++) {
          g.beginPath();
          g.arc(X + cos(a + j * 1.257) * R * 0.62, Y + sin(a + j * 1.257) * R * 0.62, R * 0.55, 0, TAU);
          g.fill();
        }
      }
    const t = tex(N, N, gl.RGBA8, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    return t;
  }
  function open(id) {
    shells = [];
    now = 0;
    puffAt = starAt = 0;
    cam.look = 0;
    iPuff.d.fill(-9999);
    iPuff.n = iPuff.max;
    iPuff.send();
    air = LOOKS[id] || LOOKS.pit;
    if (place0 !== id) {
      place0 = id;
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fMount);
      gl.viewport(0, 0, 3072, 512);
      const tree = air.kind === 3 ? plumTree() : null;
      bindT(7, tree);
      mount(air.kind).use({ uSeed: air.seed, uTree: 7 });
      full();
      bindT(7, null);
      if (tree) gl.deleteTexture(tree);
      bindT(6, tMount);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    if (!bank) {
      // a bay: the shore comes forward on both sides
      const m = new Mesh();
      for (let k = -14; k < 14; k++) {
        const a = k * 6,
          b = a + 6;
        m.quad([a, 0.02, 0], [b, 0.02, 0], [b, 0.02, -shore(b)], [a, 0.02, -shore(a)], 0);
      }
      bank = m.done();
    }
    folk();
  }
  const shore = (x) => 37 + 0.022 * x * x + 2.4 * sin(x * 0.13 + 1) + 1.1 * sin(x * 0.37);
  function folk() {
    const d = iFolk.d;
    let n = 0;
    for (let row = 0; row < 22 && n < iFolk.max; row++)
      for (let k = -50; k <= 50 && n < iFolk.max; k++) {
        const x = (k + (row & 1) * 0.5) * 1.22 + rr(-0.16, 0.16),
          z = -(shore(x) - 1.6 - row * 1.55 + rr(-0.16, 0.16));
        if (z > -21 || abs(x) > -z * 0.98 + 3) continue;
        if (hypot(x, z + shore(0) - 2.2) < 2.6) continue; // room for the hero
        if (R() < 0.05) continue;
        d.set([x, 0, z, PI + rr(-0.16, 0.16), rr(0.92, 1.08), R(), 0, 0], n++ * 8);
      }
    iFolk.n = n;
    iFolk.send();
  }

  // ── one shape goes up. o: { shape, x, y, size (metres), burst (seconds from now), rise, style: { … } }
  // style: { c0, c1, c2, turn, life, tail, fall, drag, crackle, w, bright }
  function shell(o) {
    const s = o.shape,
      f = 1 / (s.r || 1),
      D = iStar.d;
    const put = (x, z, kind, tail, bright, depth) => {
      if (starAt >= STARMAX) return;
      const q = starAt++ * 8;
      D[q] = x * f;
      D[q + 1] = -z * f;
      D[q + 2] = depth;
      D[q + 3] = R();
      D[q + 4] = kind;
      D[q + 5] = 0;
      D[q + 6] = tail;
      D[q + 7] = bright;
    };
    // the line itself: its gunpowder makes the outline
    const nl = clamp(Math.round((o.size * 7) / 1.5), 70, 620);
    // the buffer goes round: the stars of the first ones are cold by now
    if (starAt + nl + min(s.k, o.most || 5000) >= STARMAX) starAt = 0;
    const first = starAt;
    for (const p of evenly(s.poly, nl, s.open))
      put(p[0] + rr(-0.006, 0.006) * s.r, p[1] + rr(-0.006, 0.006) * s.r, 0, rr(0.7, 1.15), rr(0.8, 1.2), rr(-0.03, 0.03));
    // and one star for every soldier, from where he stood
    const all = min(s.k, o.most || 5000),
      dots = s.dots && s.dots.length > 1 ? s.dots : fill(s, all),
      nd = dots.length >> 1;
    if (nd && !s.open)
      for (let k = 0; k < all; k++) {
        const i = nd > all ? floor((k / all) * nd) : k % nd,
          j = k < nd ? 0.004 : 0.03;
        put(dots[i * 2] + rr(-j, j) * s.r, dots[i * 2 + 1] + rr(-j, j) * s.r, 1, rr(0.45, 1.1), rr(0.45, 1.05), rr(-0.22, 0.22));
      }
    const n = starAt - first;
    gl.bindBuffer(gl.ARRAY_BUFFER, iStar.b);
    gl.bufferSubData(gl.ARRAY_BUFFER, first * 32, D, first * 8, n * 8);
    const h = {
      first,
      n,
      lines: nl,
      C: [o.x, o.y, -FAR],
      A: [o.from ?? o.x * 0.7, 0, -FAR],
      size: o.size,
      rise: o.rise,
      at: now + o.burst,
      seed: R() * 10,
      done: false,
      k: s.k,
      ...o.style,
    };
    shells.push(h);
    return h;
  }
  // soldiers in ranks inside an outline that is only known from the save
  function fill(s, n) {
    const m = mask(s.poly),
      a = (m.x1 - m.x0) * (m.z1 - m.z0) * 0.6,
      q = sqrt(a / max(n, 1)) * 0.92,
      o = [];
    // mask() works in steps of 0.4 m: too coarse for shapes of size 1, so test against a larger copy
    const big = mask(s.poly.map((p) => [p[0] * 60, p[1] * 60]));
    for (let z = m.z0; z < m.z1; z += q) for (let x = m.x0; x < m.x1; x += q) if (big.has(x * 60, z * 60)) o.push(x, z);
    return o;
  }

  function look3(asp) {
    const c = cos(cam.pitch),
      e = sin(cam.pitch),
      x = cam.x * 0.02,
      f = norm([x, e, -c]),
      v = look([cam.x, eye[1], 0], [cam.x + f[0], eye[1] + f[1], f[2]], [0, 1, 0]);
    view = { f, x: v.x, y: v.y, tan: Math.tan(cam.fov / 2) };
    VPs = mul(persp(cam.fov, asp, 4, 900), v);
  }

  const lp = new Float32Array(24),
    lc = new Float32Array(18);
  let main = [0, 0, 0];
  function lights() {
    const l = [];
    for (const s of shells) {
      const t = now - s.at;
      if (t < 0) {
        const u = clamp((t + s.rise + s.gap) / s.rise, 0, 1);
        if (t > -s.rise - s.gap && u < 1) l.push([lerp(s.A[0], s.C[0], u), s.C[1] * (1 - (1 - u) ** 2.3), 14, GOLD, 0.1]);
        continue;
      }
      if (t > s.life * 1.1) continue;
      const q = t / s.life,
        a = min(1, 0.3 + s.k / 1400),
        k = (1.5 * exp(-t * 4.5) + 1.15 * (1 - exp(-t * 6)) * max(0, 1 - q) ** 1.4) * (0.4 + 0.75 * a) * s.bright,
        m = clamp((q - s.turn) * 4 + 0.5, 0, 1),
        c = [0, 1, 2].map((i) => lerp(lerp(s.c0[i], s.c1[i], m), s.c2[i], 0.3));
      l.push([s.C[0], s.C[1] - s.fall * t * t * 0.05, s.size * 1.05 + 12, c, k]);
    }
    l.sort((a, b) => b[4] - a[4]);
    lp.fill(1);
    lc.fill(0);
    main = [0, 0, 0];
    l.forEach((q, i) => {
      if (i < 6) {
        lp.set([q[0], q[1], q[2], 0], i * 4);
        lc.set(
          q[3].map((v) => v * q[4]),
          i * 3,
        );
      }
      for (let j = 0; j < 3; j++) main[j] += q[3][j] * q[4];
    });
  }
  function smoke(s) {
    const n = clamp(Math.round(5 + s.size * 0.32), 6, 34);
    const D = iPuff.d;
    for (let k = 0; k < n; k++) {
      const i = (s.first + s.lines + floor(R() * max(1, s.n - s.lines))) * 8,
        j = R() < 0.35 || s.n <= s.lines ? (s.first + floor(R() * s.lines)) * 8 : i,
        f = 0.9,
        o = (puffAt++ % iPuff.max) * 8;
      D[o] = s.C[0] + iStar.d[j] * s.size * f;
      D[o + 1] = s.C[1] + iStar.d[j + 1] * s.size * f - 2;
      D[o + 2] = -FAR + rr(-3, 3);
      D[o + 3] = s.at + 0.15 + R() * 0.5;
      D[o + 4] = 0;
      D[o + 5] = 7 + s.size * rr(0.16, 0.34);
      D[o + 6] = R();
      D[o + 7] = rr(6, 11);
    }
    iPuff.n = iPuff.max;
    iPuff.send();
  }

  const wind = 1.1;
  function drawFire(asp) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const w = 0.0052;
    let any = false;
    for (const s of shells) {
      const t = now - s.at;
      if (t > s.life * 1.3) continue;
      const u = now - (s.at - s.gap - s.rise);
      if (u > 0 && u < s.rise + 1.4) {
        const N = 90 + s.size * 2;
        pTail.use({ uVP: VPs, uA: s.A, uC: s.C, uCol: s.c0, uAge: u, uRise: s.rise, uN: N, uAsp: asp, uW: w * (0.75 + s.size / 130), uSeed: s.seed });
        gl.bindVertexArray(vNone);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
      }
      if (t <= 0) continue;
      if (!s.smoked) {
        s.smoked = true;
        smoke(s);
      }
      gl.bindVertexArray(vStar);
      gl.bindBuffer(gl.ARRAY_BUFFER, iStar.b);
      for (let k = 0; k < 2; k++) {
        gl.enableVertexAttribArray(k);
        gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, s.first * 32 + k * 16);
        gl.vertexAttribDivisor(k, 1);
      }
      // thousands of stars start from one point: until they have spread, each is dimmer, so that nothing glares
      const crowd = clamp(700 / s.n, 0.16, 1),
        dim = s.bright * lerp(crowd, 1, clamp(t * 1.9, 0, 1)) * lerp(1, 0.8, clamp(s.n / 4000, 0, 1));
      const U = {
        uVP: VPs,
        uC: s.C,
        uAge: t,
        uSize: s.size,
        uDrag: s.drag,
        uFall: s.fall,
        uLife: s.life,
        uTail: s.tail * min(1, 0.35 + t),
        uW: w * s.w,
        uAsp: asp,
        uWind: wind,
        c0: s.c0,
        c1: s.c1,
        c2: s.c2,
        uTurn: s.turn,
        uDim: dim,
        uPop: 0,
        uDet: 3,
      };
      pStar.use(U);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, SEG * 2, s.n);
      if (s.crackle && t > s.life * 0.38)
        for (let k = 1; k <= s.crackle; k++) {
          pStar.use({ uPop: k });
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, SEG * 2, s.n);
        }
      any = true;
    }
    return any;
  }

  // the only red among them, in the first row, with a scarf in the wind
  function apprentice() {
    const x = 0,
      z = 2.6 - shore(0),
      s = 1.75;
    iHero.d.set([x, 0, z, PI, s, 0.2, 0, 0, 0, 0, 0, 0]);
    iHero.n = 1;
    iHero.send();
    pCrowd.use({ uHero: 1, uMk: heroLook().colours });
    heroLook().mesh.draw(1);
    let a = [x, 1.18 * s, z + 0.12];
    for (let k = 0; k < SC; k++) {
      const q = k / (SC - 1),
        b = [a[0] + 0.24, a[1] + 0.05 * sin(now * 3.1 - k * 0.8) - 0.012, a[2] + 0.05 * sin(now * 2.3 - k * 0.6)],
        w = 0.17 * (1 - 0.5 * q);
      scD.set([a[0], a[1] + w, a[2], 0, 0.6, 0.8, 0, 10, a[0], a[1] - w, a[2], 0, 0.6, 0.8, 0, 10], k * 16);
      a = b;
    }
    gl.bindVertexArray(scV);
    gl.bindBuffer(gl.ARRAY_BUFFER, scB);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, scD);
    gl.vertexAttrib4f(3, 0, 0, 0, 0);
    gl.vertexAttrib4f(4, 1, 0.2, 0, 0);
    pCrowd.use({ uLook: 0 });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, SC * 2);
  }

  // once per place, at the start of a round: mountains painted, every program used one time, so that nothing halts later
  // The browser is asked early for the program of the mountains (`order`) and it is used when it is there, at the latest a few seconds into the night:
  // asked for and used at once it would halt the start.
  const DONE = 0x91b1, // COMPLETION_STATUS_KHR
    order = (id) => hasScreen && mount((LOOKS[id] || LOOKS.pit).kind);
  let wanted = null;
  function prepare(id) {
    const waits = wanted;
    wanted = id;
    if (!waits && hasScreen) whenDone();
  }
  function whenDone() {
    const id = wanted;
    if (place0 === id || nightShow.on) return (wanted = null);
    if (!opening.at) return void setTimeout(() => safely(whenDone), 300); // the title comes first (engine/clock.js)
    if (gl.getProgramParameter(order(id).p, DONE) === false) return setTimeout(() => safely(whenDone), 200);
    wanted = null;
    open(id);
    // one small shell that has already burst: comet, stars and smoke are painted once, too
    shell({
      shape: { poly: circle(0, 0, 1, 12), k: 40, r: 1 },
      x: 0,
      y: 60,
      size: 10,
      rise: 1,
      burst: -0.5,
      style: { c0: GOLD, c1: GOLD, c2: GOLD, turn: 0.4, life: 1, tail: 0.5, fall: 4, drag: 2, gap: 0.2, w: 1, bright: 1, crackle: 1 },
    });
    draw(0, 0);
    open(id);
  }
  // one picture. mask < 1: laid over the picture of the battle that is already there; bare: only that part of it is painted, but not laid over anything
  function draw(dt, mask = 1, fade = 1, bare = false) {
    now += dt;
    size();
    const asp = W / H;
    look3(asp);
    lights();
    if (!tSmoke || smW !== W >> 2 || smH !== H >> 2) {
      if (tSmoke) {
        gl.deleteTexture(tSmoke);
        gl.deleteFramebuffer(fSmoke);
      }
      smW = W >> 2;
      smH = H >> 2;
      tSmoke = tex(smW, smH, gl.RGBA16F, gl.LINEAR);
      fSmoke = fbo(tSmoke);
    }
    bindT(3, tDet);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.clearColor(0, 0, 0, 0);
    // fire
    gl.bindFramebuffer(gl.FRAMEBUFFER, buf.r);
    gl.viewport(0, 0, W, H);
    gl.clear(gl.COLOR_BUFFER_BIT);
    drawFire(asp);
    // smoke
    gl.bindFramebuffer(gl.FRAMEBUFFER, fSmoke);
    gl.viewport(0, 0, smW, smH);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const L = { uLp: lp, uLc: lc };
    pSmoke.use({ ...L, uVP: VPs, uX: view.x, uY: view.y, uNow: now, uWind: wind, uDet: 3 });
    gl.bindVertexArray(vPuff);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, iPuff.max);
    gl.disable(gl.BLEND);
    glowOf(buf.t);
    // sky, mountains and lake
    gl.bindFramebuffer(gl.FRAMEBUFFER, buf.m);
    gl.viewport(0, 0, W, H);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    // while it comes in from the top, nothing is painted where the battle is still seen (pSkyPost: the edge is torn by 0.46 at most)
    if (mask < 1) {
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, floor(clamp(1.13 - 1.26 * mask - 0.48, 0, 1) * H), W, H);
    }
    bindT(6, buf.t);
    bindT(7, buf.b[0].t);
    bindT(4, null);
    bindT(5, tMount);
    bindT(2, tSmoke);
    bindT(1, buf.b[min(3, buf.b.length - 1)].t);
    const C = { ...L, uFw: view.f, uX: view.x, uY: view.y, uAsp: asp, uTan: view.tan, uT: now, uDet: 3 };
    pScene.use({
      ...C,
      uS: 6,
      uB: 7,
      uB2: 1,
      uSm: 2,
      uM: 5,
      uKind: air.kind,
      uStars: air.stars,
      uLow: air.low,
      uHigh: air.high,
      uPale: air.pale,
      uDeep: air.deep,
      uMist: air.mist,
      uThin: air.line,
    });
    full();
    // the shore and those who stand there
    gl.enable(gl.DEPTH_TEST);
    pBank.use({ ...L, uVP: VPs, uDet: 3, uBank: air.bank });
    bank.draw();
    gl.enable(gl.CULL_FACE);
    pCrowd.use({ ...L, uVP: VPs, uT: now, uLook: cam.look, uHero: 0, uEye: [cam.x, eye[1], 0] });
    mFolk.draw(iFolk.n);
    gl.disable(gl.CULL_FACE);
    apprentice();
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, buf.m);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, buf.r);
    gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    if (mask < 1 && !bare) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }
    bindT(6, buf.t);
    pSkyPost.use({
      ...C,
      uS: 6,
      uRes: [W, H],
      uPx: max(0.7, H / 1080),
      uMask: bare ? 1 : mask,
      uFade: fade,
      uLine: [0.03 + main[0] * 0.3, 0.035 + main[1] * 0.3, 0.06 + main[2] * 0.3].map((v) => min(v, 0.9)),
    });
    full();
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.BLEND);
    for (const u of [1, 2, 5]) bindT(u, null);
    shells = shells.filter((s) => now - s.at < s.life * 1.3);
  }
  // soft light round bright things: smaller and smaller copies, added up again
  function glowOf(t) {
    let sw = W,
      sh = H;
    buf.b.forEach((b, k) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.f);
      gl.viewport(0, 0, b.w, b.h);
      bindT(6, t);
      pDown.use({ uS: 6, uP: [0.5 / sw, 0.5 / sh], uF: 0 });
      full();
      t = b.t;
      sw = b.w;
      sh = b.h;
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let k = buf.b.length - 1; k > 0; k--) {
      const a = buf.b[k],
        b = buf.b[k - 1];
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.f);
      gl.viewport(0, 0, b.w, b.h);
      bindT(6, a.t);
      pUp.use({ uS: 6, uP: [1 / a.w, 1 / a.h], uK: 0.8 });
      full();
    }
    gl.disable(gl.BLEND);
  }
  return {
    FIRE,
    GOLD,
    EMBER,
    cam,
    open,
    order,
    prepare,
    shell,
    draw,
    get now() {
      return now;
    },
    get shells() {
      return shells;
    },
  };
})();
on('begin', () => sky.prepare(place.id));
on('chosenight', (n) => sky.order(n.id));
setTimeout(() => sky.order(night.id), 500); // most likely the next night goes there
