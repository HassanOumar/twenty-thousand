// ───────── how the Harbour looks: a wood print in few flat colours, a dark key line, waves with claws
// foam as it is cut in wood: hooks like claws, drops before them. p.x along the edge, p.y how far beyond it (m)
const CLAWS = `float claw(vec2 p,float w,float n){float o=0.,c=floor(p.x/w);for(int k=-1;k<2;k++){float i=c+float(k),h=fract(sin(i*41.7+n)*4375.5),s=w*(.55+.35*h);vec2 l=p-vec2((i+.5+.3*(h-.5))*w,s*.28);if(h<.45)l.x=-l.x;o=max(o,step(length(l),s*.62)*step(s*.50,length(l-vec2(s*.27,s*.24))));}return o;}
float claws(vec2 p,float t){p.x+=.25*sin(t*.7+p.x*.3);float b=step(p.y,.12+.10*sin(p.x*2.1+t)+.07*sin(p.x*5.3-t*1.4));vec2 g=p*vec2(1.5,1.7),i=floor(g);float h=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);return max(max(b,claw(p,1.5,0.)),max(claw(p+vec2(.4,-.04),.8,7.),step(length(fract(g)-.5),.08+.6*(h-.8))*step(.8,h)*step(p.y,1.8)*step(.55,p.y)));}`;
places.harbour.style = {
  use: 'wood',
  shard: [0.36, 0.45, 0.56], // the clay of his sailors is grey blue
  mats: [
    [0.92, 0.85, 0.71, 0.5], // 10 plaster
    [0.16, 0.27, 0.4, 0.95], // 11 roof tiles
    [0.6, 0.43, 0.27, 0.75], // 12 wood
    [0.93, 0.83, 0.62, 1.0], // 13 sail
    [0.33, 0.22, 0.17, 0.85], // 14 hull
    [0.33, 0.11, 0.1, 1.15], // 15 the great gate
    [0.95, 0.94, 0.88, 1.25], // 16 foam, ropes
    [0.98, 0.72, 0.36, 1.35], // 17 lanterns
  ],
  each(C) {
    C.uSea = [hb.z, hb.v, hb.L, hb.mark || hb.z];
    C.uRain = weather.rain;
    C.uDrain = fading.now();
    C.uGold = hb.paint || 0; // pots that got through: places/orders-look-snow.js
    C.uNearP = hbNear();
    C['uPier'] = hbFlat(hbPiers);
    C['uNet'] = hbFlat(hbNets);
  },
  // asked for when one arrives: DRAIN stands in a later file (places/orders-things.js)
  get glsl() {
    return `${DRAIN}${CLAWS}uniform float uRain,uGold;uniform highp sampler2D uNearP;uniform vec4 uSea,uPier[8],uNet[8];
float shoreAt(float x){return uSea.x+1.9*sin(x*.07+.6)+1.1*sin(x*.19+uT*.31)+.45*sin(x*.55-uT*.9);}
// thin rows of waves: curved strokes that swell and end
vec2 strokes(vec2 p,float n){p.y+=.9*sin(p.x*.42+uT*.5+n*3.)+.35*sin(p.x*1.13-uT*.8);float r=floor(p.y/1.15),v=fract(p.y/1.15)-.5;float h=fract(sin(r*127.1)*43758.5),x=p.x*.13+h*9.+uT*.05*(h-.5);float l=fract(x);float w=.20*smoothstep(.0,.25,l)*smoothstep(.85,.5,l);return vec2(smoothstep(w,w-.09,abs(v))*step(.02,w),step(.5,fract(r*.37)));}
// one row of painted waves, drawn as from the side: they rise slowly and break to the right. x: how high its line stands at p.x, y: how near the tip that breaks
vec2 swell(vec2 p,float n){float u=(p.x-.034*p.y*abs(p.y))/24.+fract(n*.618)*7.,i=floor(u),h=fract(sin(i*41.7+n*17.3)*4375.5),big=step(.40,h);u-=i;float k=u<.72?u/.72:(1.-u)/.28;k=u<.72?k*k*(1.6-.6*k):k*k*(3.-2.*k);
 return vec2(1.3+.3*sin(p.x*.43+n*2.)+mix(1.5,5.6+4.2*h,big)*k*(.90+.10*sin(uT*.6+i*2.+n)),big*k);}
// what the sea has left behind: a star, a shell, weed. c: colour, returns the ink; one thing in every second field of 7.5 m
float flotsam(vec2 p,inout vec3 c){vec2 z=floor(p/7.5);float h=fract(sin(dot(z,vec2(12.9,78.2)))*43758.5),g=fract(h*37.),a=h*40.;if(h<.42)return 0.;vec2 l=p-(z+.5+.3*vec2(sin(h*91.),cos(h*57.)))*7.5;if(dot(l,l)>1.7)return 0.;l=mat2(cos(a),sin(a),-sin(a),cos(a))*l;
 float r=length(l),A=atan(l.y,l.x);vec3 k;float d,o=0.;
 if(g<.36){float s=pow(abs(cos(A*2.5)),2.5);d=r-.20-.62*s;k=vec3(.87,.60,.42);o=.7*step(s,.985)*0.+.8*step(.93,s)*step(.35,fract(r*7.))*step(r,.66);}
 else if(g<.72){float y=l.y+.42;r=length(vec2(l.x,y));A=atan(l.x,y);d=max(r-.95-.035*cos(A*24.),(abs(A)-.80)*r);d=min(d,length(vec2(l.x*.8,y-.05))-.17);k=vec3(.97,.93,.84);o=.6*step(.36,abs(fract(A*3.8)-.5))*step(.2,r)+.35*step(.42,abs(fract(r*4.)-.5));}
 else{d=9.;for(int i=-1;i<2;i++){float y=l.y+.1*float(i*i),w=l.x-float(i)*.10*(1.+2.*(y+1.))-.11*sin(y*5.+float(i)*2.);d=min(d,max(abs(w)-.085*smoothstep(1.05,.2,abs(y))-.02*sin(y*22.),abs(y)-1.));}k=vec3(.22,.34,.30);}
 float in1=smoothstep(.03,-.03,d);c=mix(c,k*mix(vec3(1.),vec3(.42,.47,.60),uNit),in1);return max(o*in1,smoothstep(.075,.03,abs(d)));}`;
  },
  ground: `
 float s=shoreAt(p.x),d=s-p.y;f.hold=1.;
 vec3 sand=mix(uPap,uPap*vec3(.98,.88,.70),.75);
 if(p.y>38.){ // the quay: large flat stones
  vec2 k=p*vec2(.42,.62);k.x+=floor(k.y)*.5;vec2 e=abs(fract(k)-.5);float id=fract(sin(dot(floor(k),vec2(12.9,78.2)))*43758.5);f.c=uPap*mix(vec3(.80,.83,.84),vec3(.90,.90,.87),id);if(uNit>.02)f.c*=mix(vec3(1.),vec3(1.12,1.08,1.02)*(.80+.50*id*id)*(1.+.55*smoothstep(.47,.50,b.a*.5+w.r*.5)),uNit); // the moon on wet stones, each a little different
  f.ink+=.44*smoothstep(.455,.475,max(e.x,e.y))*smoothstep(.36,.56,a.b*.6+w.a*.4)+.05*step(.8,id);f.c*=1.-.07*step(.62,texture(uDet,p*vec2(.019,.31)+id).b);f.key=0.;
  // the master's mark on one stone
  f.ink+=.8*smoothstep(.045,.02,abs(length(p-vec2(8.4,45.3))-.26));}
 else if(p.y>34.){float q=(p.y-34.)/1.;f.c=uPap*vec3(.74,.78,.80)*(1.-.10*fract(q));f.ink+=.75*smoothstep(.86,.90,fract(q));}
 else{ // sand, darker where the sea has just been
  float wet=smoothstep(uSea.w+3.,uSea.w-9.,p.y);f.c=mix(sand,uPap*vec3(.66,.67,.62),wet*.75);
  if(uNit>.02){ // by night: a pale beach, and where it is wet the moon runs over it in broken strokes
   f.c=mix(f.c,vec3(.255,.275,.335)*(1.-.35*wet)*(.92+.16*a.b),uNit*.8);vec3 r=normalize(vec3(p.x,0.,p.y)-uEye);vec2 mo=normalize(vec2(.17,-.52));float al=abs(dot(vec2(-mo.y,mo.x),normalize(p-uEye.xz))+.03*sin(p.y*.7)),br=step(.36+.5*smoothstep(.0,.20,al),texture(uDet,vec2(p.x*.045,p.y*.42)).r*.75+.25*w.b);
   f.c=mix(f.c,vec3(.80,.83,.80),br*smoothstep(.26,.03,al)*(.25+.75*wet)*uNit*.62);f.c+=vec3(.05,.07,.10)*uNit*wet*smoothstep(.3,.8,w.a);}
  // where high tides have stopped: long flat bows, one over the other, each with a thin line of what the sea has left there
  float ty=(p.y+2.6*sin(p.x*.061+.6)+1.5*sin(p.x*.153+2.*sin(p.y*.05))+(w.a-.5)*3.)/7.5,tf=1.-fract(ty),th=fract(sin(floor(ty)*57.3)*437.5);f.c*=1.-(.10+.06*th)*exp(-tf*3.2)*(1.-.6*uNit);f.ink+=(.30+.25*th)*smoothstep(.030,.004,abs(tf-.012))*smoothstep(.44,.60,a.b*.6+b.g*.4);f.ink+=.30*step(tf,.10)*step(.86,a.g)*step(.5,w.b);
  float rp=abs(fract(p.y*.55+.5*sin(p.x*.21+w.r*5.)+b.a*3.)-.5);float rk=smoothstep(.44,.52,w.a*.7+b.r*.3)*(1.-.7*wet);
  f.ink+=(.05+.13*wet+.24*rk)*smoothstep(.13,.07-.05*rk,rp)*smoothstep(.42,.62-.12*rk,w.a+a.r*.2);
  // the grain of the block the sand was printed from, and what lies high and dry is a shade lighter, with a cut edge
  f.c*=1.+(.10*smoothstep(.49,.497,b.b*.4+w.r*.6)-.075*smoothstep(.56,.60,texture(uDet,vec2(p.x*.021,p.y*.62)).b))*(1.-wet);f.ink+=.22*step(.80,a.b)*step(.52,w.r);
  f.ink+=.8*flotsam(p,f.c);}
 float some=texture(uNearP,gm(p)).r;if(some>.01)for(int i=0;i<${hbNets.length};i++){vec2 l=p-uNet[i].xy;float r=length(l);if(r<uNet[i].z){vec2 q=mat2(.7,.7,-.7,.7)*l*1.9;vec2 e=abs(fract(q+.25*sin(q.yx*1.3))-.5);float n=smoothstep(.42,.47,max(e.x,e.y));f.ink+=.9*max(n,smoothstep(uNet[i].z-.22,uNet[i].z-.1,r))*smoothstep(uNet[i].z,uNet[i].z-.1,r);}}
 float pier=0.,shade=0.,edge=93.-abs(p.x);vec4 R;if(some>.01)for(int i=0;i<${hbPiers.length};i++){vec2 l=abs(p-uPier[i].xy)-uPier[i].zw;float in2=max(l.x,l.y);edge=min(edge,in2);if(in2<0.){if(pier<.5)R=uPier[i];pier=1.;}vec2 m=abs(p-uPier[i].xy-vec2(.9,1.))-uPier[i].zw;shade=max(shade,step(max(m.x,m.y),0.));}
 if(pier<.5&&d>0.){
  // A sea that somebody has built, as in a theatre: lengths of painted cloth lie over wooden rollers, sewn together with white thread. The cloth runs over
  // the rollers towards the land, so the painted waves come in; beside the piers it ends in a hem, and there one sees the rollers turn in the dark
  float t=clamp(d/26.,0.,1.),rz=p.y/4.8,v=fract(rz),up=.5+.5*cos(v*6.2832+.35*sin(p.x*.13+floor(rz+.5)*2.+uT*.7)),far1=smoothstep(.0,.6,t+(b.r-.5)*.10);
  vec3 pale=vec3(.60,.76,.78),deep=vec3(.075,.20,.37),mid=vec3(.17,.39,.57),foam=vec3(.965,.95,.885);
  // the painted waves: each row covers the foot of the one behind it. h: height over the foot of the row, e: how deep under its line
  float wy=(p.y-uT*.62)/7.4,wn=floor(wy)+1.,h=(2.-fract(wy))*7.4,sl;vec2 sw1=swell(vec2(p.x,h),wn);for(int i=0;i<2&&sw1.x<h;i++){wn-=1.;h-=7.4;sw1=swell(vec2(p.x,h),wn);}
  vec2 sw2=swell(vec2(p.x+.5,h),wn);sl=(sw2.x-sw1.x)*2.;float e=(sw1.x-h)/sqrt(1.+sl*sl),tip=sw1.y,al=p.x+(sl<0.?-h:h*.5);
  // flat planes: dark under the crest, lighter below, bands that follow the line, and the grain of the block
  float gr=texture(uDet,vec2(p.x*.016+wn*.3,p.y*.34)).b,bd=abs(fract(e*.60+.05*sin(p.x*.8))-.5);vec3 cw=mix(deep,mid,smoothstep(-.05,.05,e-3.3-1.2*tip));
  cw=mix(cw,pale,.92*smoothstep(.375,.405,bd)*step(e,6.4)*step(.9,e)*step(1.-e/6.4,.30+.70*step(.02,tip)+gr*.2));cw*=1.-.13*smoothstep(.50,.57,gr)+.06*smoothstep(.44,.38,gr);
  cw=mix(cw*mix(vec3(1.),vec3(.74,.82,.92),far1),mix(pale,cw,.45),smoothstep(.30,.0,t));
  float rw=.24+.95*tip*tip,cr=max(step(e,rw),tip>.30?step(.5,claws(vec2(al*.52+wn*11.3,(e-rw)*.52),wn)):0.);cw=mix(cw,foam,cr);cw=mix(cw,deep*.55,step(e,.13));
  // the cloth itself: a little light where a roller lifts it, creases across, seams
  float sw=8.6,sx=p.x/sw+.21,si=floor(sx+.5),sd=(sx-si)*sw,cs=texture(uDet,vec2(p.x*.47+si*.3,p.y*.045+.2)).b;
  cw*=(.90+.13*up)*(.97+.06*fract(sin(si*91.7)*437.5));cw*=1.+(smoothstep(.50,.62,cs)-.35)*.09*smoothstep(.95,.3,up);
  float th=smoothstep(.055,.02,abs(abs(sd)-.26))*step(.42,fract(p.y*1.55));cw=mix(cw,foam,th*.30);float sk=smoothstep(.06,.02,abs(sd));
  f.c=mix(cw,cw*mix(vec3(.55,.62,.8),vec3(1.),.35),uNit);f.c*=1.-.22*sk;
  if(uRain>0.){vec2 g=p*.8,id=floor(g);float h=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5),k=fract(uT*1.1+h),l=length(fract(g)-.5-.25*sin(vec2(h*40.,h*90.)));f.c=mix(f.c,vec3(.78,.86,.88),uRain*.6*(1.-k)*smoothstep(.035,.0,abs(l-k*.33)));}
  // the shallow foam: scallops with small claws, three rows that come and go
  float cl=.55*abs(sin(p.x*1.35+1.8*sin(p.x*.31)+uT*.5))+.28*abs(sin(p.x*3.7-uT*1.1));float f2=step(abs(d-3.1-1.1*sin(uT*.8)-cl*.8),.20+.16*sin(p.x*.8));
  float fo=max(step(d,.5),f2*step(.2,w.r));float hem=1.30+.14*sin(p.y*2.3+p.x)+.07*sin(p.y*6.1);f.c=mix(f.c,mix(vec3(.95,.94,.88),vec3(.66,.76,.84),uNit*.8),fo);f.key=mix(.22,.42,fo);f.hold=0.;f.ink=.38*shade*(1.-fo);
  if(edge<hem){float q=abs(v-.5)-.5,y=q*4.8,w2=.56;vec3 dk=vec3(.05,.075,.115);f.c=dk;
   if(abs(y)<w2){float k=sqrt(1.-y*y/w2/w2),sp=fract(edge*1.6+((v<.5?v:v-1.)*4.8)*.9-uT*.35);f.c=mix(vec3(.30,.20,.12),vec3(.74,.54,.33),k)*(.82+.18*step(.5,sp));f.ink=.5*smoothstep(.10,.03,abs(sp-.5));}
   f.c*=mix(vec3(1.),vec3(.50,.56,.72),uNit);f.c=mix(f.c,mix(foam,vec3(.62,.70,.80),uNit),smoothstep(.13,.10,abs(edge-hem+.10)));f.key=.35;fo=1.;}
  // the moon lies in the water
  if(uNit>.02){vec3 r=normalize(vec3(p.x,0.,p.y)-uEye);r.y=-r.y;r.x+=.035*sin(p.y*2.6+uT*1.7)+.018*sin(p.y*6.1-uT*2.3);float mo=smoothstep(.9958,.9964,dot(r,normalize(vec3(.17,.80,-.52))));mo*=smoothstep(.40,.47,texture(uDet,vec2(p.x*.038+uT*.004,p.y*.46-uT*.012)).r*.8+.2*w.b);f.c=mix(f.c,vec3(.98,.95,.80),mo*uNit*(1.-fo)*.8);f.key=mix(f.key,.75,mo*step(.5,uNit));}}
 else if(pier<.5&&d>-2.4&&p.y<34.&&claws(vec2(p.x,-d*1.25),uT)>.5){f.c=mix(vec3(.95,.94,.88),vec3(.66,.76,.84),uNit*.8);f.key=.42;f.hold=0.;f.ink=0.;}
 else if(pier>.5){bool al=R.z<R.w;vec2 q=al?p:p.yx;float n=q.y*1.7,id=fract(sin(floor(n)*91.7+R.x)*437.5);f.c=mix(vec3(.66,.49,.32),vec3(.78,.61,.42),id)*mix(vec3(1),vec3(.52,.56,.70),uNit);float gr=texture(uDet,vec2(q.x*.05+id,q.y*.6)).b;f.c*=.93+.14*gr;
  f.ink=.75*smoothstep(.455,.48,abs(fract(n)-.5));vec2 l=R.zw-abs(p-R.xy);f.ink+=.5*step(min(l.x,l.y),.22);f.key=.55;f.hold=.8;
  // a small hand of ink, on the head of a pier
  vec2 h=p-vec2(-15.2,-37.6);if(abs(h.x)<.5&&abs(h.y)<.5){float e=length(h*vec2(1.,.92))-.135;for(int i=0;i<5;i++){vec2 A=i<4?vec2(-.09+.06*float(i),-.09):vec2(.10,.02),B=i<4?vec2(-.15+.095*float(i),-.29+.03*abs(float(i)-1.5)):vec2(.25,-.09),q=h-A,v=B-A;e=min(e,length(q-v*clamp(dot(q,v)/dot(v,v),0.,1.))-.034);}f.ink+=1.1*smoothstep(.012,-.012,e);}}
 f.c=drained(f.c,p);`,
  // the sails take the colour that came through the gate
  thing: `float gold=0.;if(vM>12.5&&vM<13.5&&uGold>.01){float gd=smoothstep(.0,.35,uGold*1.25-.45+(a.b-.5)*.5+(b.r-.5)*.7);c=mix(c,vec3(.95,.63,.15)*(.82+.36*a.r),gd*.92);gold=gd;}
 // ships: tiles on the cabins, boards along the deck, planks round the hull, and the grain in them
 if(vM>10.5&&vM<11.2){float k=(abs(M.x)>abs(M.z)?O.z:O.x)*1.9,cc=fract(k)-.5,rl=sqrt(max(0.,1.-cc*cc*4.)),sd=smoothstep(.36,.66,lit); // the same tiles as on the houses
  c*=vec3(2.55,1.62,1.10)*mix(.62,1.12,sd)*(.68+.42*rl)*(.93+.14*fract(sin(floor(k)*12.9+floor(O.y*2.7)*78.2)*437.5));d=.75*smoothstep(.40,.47,abs(cc))+.55*step(.86,fract(O.y*2.7+.10*rl))*(1.-.5*sd);}
 else if(vM>11.5&&vM<12.5&&M.y>.5){float q=O.x*2.4,h=fract(sin(floor(q)*91.7)*437.5),y=O.z*.35+h*3.;c*=.86+.26*h;d+=.55*smoothstep(.42,.48,abs(fract(q)-.5))+.45*smoothstep(.47,.49,abs(fract(y)-.5))+.22*smoothstep(.58,.72,texture(uDet,vec2(O.x*1.1+h,O.z*.07)).b);}
 else if(vM>12.5&&vM<13.5){ // a sail: lengths of cloth sewn together, rain stains, a few patches; on the main sail of the great ships the ring of the army
  vec2 T=normalize(vec2(-M.z,M.x)+1e-4);T*=sign(T.x);float z0=O.z-O.x*T.y/max(T.x,.2),u=dot(O.xz-vec2(0.,z0),T),q=u*.8,h=fract(sin(dot(floor(vec2(q,O.y*.7)),vec2(12.9,78.2)))*437.5);vec2 e=abs(fract(vec2(q,O.y*.7))-.5);d+=.30*smoothstep(.465,.49,e.x)+.22*smoothstep(.55,.72,texture(uDet,vec2(u*.35,O.y*.035)).b);
  if(h>.90){c*=mix(vec3(.86,.80,.72),vec3(.80,.86,.92),step(.95,h));d+=.5*smoothstep(.40,.43,max(e.x,e.y))*step(max(e.x,e.y),.46);}
  vec2 r=vec2(u+.9,O.y-15.);float an=atan(r.x,r.y)/6.2832+.5,w=.50*(.55+.45*sin(an*3.1))*(1.-.7*smoothstep(.55,.75,texture(uDet,vec2(an*1.3,length(r)*.35)).b));if(O.y>9.&&abs(z0+1.)<2.)c=mix(c,vec3(.62,.15,.10)*mix(1.,.5,uNit),.85*smoothstep(w,w-.10,abs(length(r)-3.2))*step(.07,an));}
 else if(vM>13.5&&vM<14.5&&abs(M.y)<.7){float q=O.y*2.1+.05*O.z*O.z*.06;d+=.5*smoothstep(.41,.48,abs(fract(q)-.5))+.2*smoothstep(.58,.72,texture(uDet,vec2(O.z*.08,O.y*1.2)).b);}
 c=mix(drained(c,P.xz),c,gold);`,
  wall: `
 if(m<11.5&&m>10.5){ // rows of round grey tiles, light on one side of the roof and dark on the other; round ends at the eaves
  float k=(abs(N.x)>abs(N.z)?P.z:P.x)*1.9,cc=fract(k)-.5,rl=sqrt(max(0.,1.-cc*cc*4.)),rw=fract(P.y*2.7+.10*rl),sd=smoothstep(.36,.66,lit);
  f.c*=vec3(2.55,1.62,1.10)*mix(.62,1.12,sd)*(.68+.42*rl)*(.93+.14*fract(sin(floor(k)*12.9+floor(P.y*2.7)*78.2)*437.5));f.ink=.75*smoothstep(.40,.47,abs(cc))+.55*step(.86,rw)*(1.-.5*sd);
  if(P.y<3.62&&N.y>.1)f.c=mix(f.c,f.c*1.16,step(length(vec2(cc,(P.y-3.42)*2.2)),.36));if(N.y>.93)f.ink*=.4;f.key=.95+.12*N.x;}
 else if(m<10.5&&m>9.5){f.ink+=.95*step(P.y,1.25)*step(.12,abs(fract((abs(N.x)>.5?P.z:P.x)*1.1)-.5))*step(abs(N.y),.5);}
 else if(m>11.5&&m<12.5){float e=abs(fract((abs(N.y)>.5?P.x:P.y)*2.2)-.5);f.ink+=.4*smoothstep(.42,.47,e);}
 else if(m>13.5&&m<14.5&&N.y>.5){float q=P.z*2.7,e=abs(fract(q)-.5),h=fract(sin(floor(q)*91.7)*437.5);f.c*=1.30+.35*h;f.ink+=.6*smoothstep(.42,.47,e)+.35*smoothstep(.60,.75,texture(uDet,vec2(P.x*.10+h,P.z*1.3)).b);} // the lid of a crate: boards
 f.c=drained(f.c,P.xz);`,
};
// where a pier or a net is close: only there the ground looks for them (saves half of its cost). Made once
let hbNearM = null;
function hbNear() {
  if (!hbNearM) {
    hbNearM = groundMap(9);
    hbNearM.size();
    const d = hbNearM.d,
      close = (l, x, z, r) => l.some((p) => (r ? hypot(x - p[0], z - p[1]) < p[2] + 2.5 : abs(x - p[0]) < p[2] + 3.5 && abs(z - p[1]) < p[3] + 3.5));
    for (let r = 0; r < GW; r++)
      for (let c = 0; c < GW; c++)
        d[(r * GW + c) * 4] = close(hbPiers, c + 0.5 - HALF, r + 0.5 - HALF) || close(hbNets, c + 0.5 - HALF, r + 0.5 - HALF, true) ? 255 : 0;
  }
  hbNearM.send(true);
  return 9;
}
const hbFlat = (l) => {
  const o = new Float32Array(32);
  l.forEach((p, k) => o.set(p.slice(0, 4), k * 4));
  return o;
};
// a hull: L and W half its length and width, H its height; bow at -z; stern: how far it rises there
function hullOn(m, L, W, H, mat, deck, stern = 1.15) {
  const wide = (u) => W * (1 - abs(2 * u - 1) ** (u < 0.5 ? 2.2 : 3.6)) ** 0.62,
    rim = (u) => H * (0.62 + 0.75 * abs(2 * u - 1) ** 2.6 * (u > 0.5 ? stern : 1)),
    zz = (u) => (u * 2 - 1) * L;
  for (const s of [-1, 1])
    sheetOf(m, 16, 3, (u, v) => [s * wide(u) * lerp(1, 0.72, v * v), lerp(rim(u), -0.3, v), zz(u) * lerp(1, 0.9, v)], mat, [s, 0.3, 0]);
  sheetOf(m, 14, 2, (u, v) => [(v * 2 - 1) * wide(lerp(0.03, 0.97, u)) * 0.96, rim(lerp(0.03, 0.97, u)) - H * 0.28, zz(lerp(0.03, 0.97, u))], deck);
  return m;
}
let hbShipM = null,
  hbBoatM = null;
const hbPosts = hbPiers.slice(0, 4).flatMap((p) => [-24, -8, 8, 24].flatMap((z) => [-1, 1].map((s) => [p[0] + s * (p[2] - 0.25), p[1] + z, s])));
const hbPierThing = [
  (m, x, z) => {
    for (const [r, y] of [[0.66, 0.02], [0.6, 0.15], [0.52, 0.28]]) m.lathe([[r - 0.2, y], [r - 0.1, y + 0.13], [r, y + 0.07], [r, y]], 11, 0, y > 0.1 && y < 0.2 ? 13 : 12, x, z); // prettier-ignore
  },
  (m, x, z, s, q) => {
    m.lathe([[0.45, 0], [0.7, 0.38], [0.6, 0.38], [0.56, 0.24], [0, 0.24]], 10, 0, 14, x, z); // prettier-ignore
    for (let k = 0; k < 5; k++) {
      const a = q(-0.6, 0.6),
        o = (k - 2) * 0.19;
      m.spike([x + o - a * 0.3, 0.36, z - 0.34], [x + o + a * 0.3, 0.42, z + 0.42], 0.13, 0.02, k % 2 ? 11 : 16);
    }
  },
  (m, x, z, s, q) => {
    for (let k = 0; k < 4; k++) m.box(x + q(-0.06, 0.06), 0.07 + k * 0.1, z, 0.42 - k * 0.05, 0.05, 0.75 - k * 0.09, 0, 14);
    for (let k = -1; k < 2; k++) m.lathe([[0, 0.38], [0.11, 0.46], [0.11, 0.54], [0, 0.62]], 6, 0, 13, x + k * 0.12, z + k * 0.42); // prettier-ignore
  },
  (m, x, z, s) => {
    for (const o of [0, 0.22])
      m.box(x + s * o, 0.08 + o * 0.2, z, 0.045, 0.045, 1.5, 0, 12).box(x + s * o, 0.08 + o * 0.2, z - 1.75, 0.13, 0.03, 0.42, 0, 13);
  },
];
// a gull: it looks out to sea
const hbGull = (m, x, y, z, a) =>
  putAt(m, x, y, z, a, (m) =>
    m
      .spike([0, 0.26, 0.42], [0, 0.34, -0.34], 0.07, 0.17, 16)
      .spike([0, 0.36, -0.26], [0, 0.6, -0.36], 0.12, 0.1, 16)
      .spike([0, 0.58, -0.42], [0, 0.55, -0.68], 0.045, 0.01, 17)
      .spike([-0.13, 0.36, -0.12], [-0.05, 0.3, 0.62], 0.08, 0.02, 11)
      .spike([0.13, 0.36, -0.12], [0.05, 0.3, 0.62], 0.08, 0.02, 11),
  );
const hbStore = (m, x, z, w, d, up) => {
  m.box(x, 1.62 + up / 2, z, w, 1.62 + up / 2, d, 0, 10);
  putAt(m, x, 0, z, 0, (m) => roofOn(m, w + 0.9, d + 0.9, 2.3, 3.2 + up, 11, 0.35));
};
function hbMesh() {
  const far = HALF + 90,
    m = new Mesh(),
    m2 = new Mesh(),
    q = scatter(5);
  m.quad([-far, 0, far], [far, 0, far], [far, 0, -HALF - 1], [-far, 0, -HALF - 1], 0); // north of that: places/harbour-sea.js
  for (const [x, z, w, d] of hbHouses) {
    m.box(x, 1.62, z, w, 1.62, d, 0, 10); // its top stays below the roof
    putAt(m, x, 0, z, 0, (m) => roofOn(m, w + 0.9, d + 0.9, 2.3, 3.2, 11, 0.35).box(0, 5.55, 0, w - d + 0.4, 0.16, 0.24, 0, 11));
  }
  for (const [x, z, w, d, h] of hbCrates)
    putAt(
      m,
      x,
      0,
      z,
      0,
      (m) =>
        m
          .box(0, h / 2, 0, w, h / 2, d, 0, 12)
          .box(0, h, 0, w + 0.06, 0.07, d + 0.06, 0, 14)
          .box(0, h * 0.5, 0, w + 0.05, 0.07, d + 0.05, 0, 14)
          .box(0, h * 0.5 + 0.06, 0, 0.055, h * 0.5 + 0.07, d + 0.11, 0, 16)
          .box(0, h * 0.5 + 0.06, 0, w + 0.11, h * 0.5 + 0.07, 0.055, 0, 16)
          .box(0, h + 0.17, 0, 0.13, 0.06, 0.13, 0.7, 16), // tied up with rope
    );
  // the great gate
  putAt(m, hbGate[0], 0, hbGate[1], 0, (m) => {
    for (const s of [-1, 1]) m.lathe([[0.75, -0.5], [0.62, 1], [0.5, 8.4]], 10, 0, 15, s * 4.6, 0).box(s * 4.6, 0.4, 0, 0.95, 0.5, 0.95, 0, 11); // prettier-ignore
    m.box(0, 6.5, 0, 5.5, 0.28, 0.24, 0, 15).box(0, 7.4, 0, 0.35, 0.7, 0.16, 0, 15);
    sheetOf(m, 12, 1, (u, v) => [(u * 2 - 1) * 7, 8.5 + 0.9 * abs(u * 2 - 1) ** 2.6, (v * 2 - 1) * 0.75], 11);
    for (const s of [-1, 1])
      sheetOf(m, 12, 1, (u, v) => [(u * 2 - 1) * 7, 8.5 + 0.9 * abs(u * 2 - 1) ** 2.6 - v * 0.75, s * 0.75 * (1 - v * 0.2)], 15, [0, 0, s]);
  });
  // posts with lanterns along the piers
  for (const [x, z] of hbPosts) m2.box(x, 1, z, 0.11, 1.1, 0.11, 0, 14).lathe([[0.02, 2.55], [0.24, 2.4], [0.28, 2.15], [0.22, 1.9], [0.02, 1.85]], 7, 0, 17, x, z); // prettier-ignore
  for (const p of hbPiers)
    for (let z = -p[3] + 1; z < p[3]; z += 4.4) for (const s of [-1, 1]) m2.lathe([[0.2, -0.3], [0.19, 0.55], [0, 0.6]], 6, 0, 14, p[0] + s * (p[2] + 0.05), p[1] + z); // prettier-ignore
  // what lies about on a pier, close to its edge and low enough to step over: coils of rope, baskets of fish, folded nets, oars; gulls on the outer posts
  for (const [k, p] of hbPiers.slice(0, 4).entries())
    [-29, -19, -13, -2, 3, 14, 19, 29].forEach((z, j) => {
      const s = (j + k) % 2 ? 1 : -1,
        X = p[0] + s * (p[2] - 0.72),
        Z = p[1] + z;
      if (abs(z) > p[3] - 2) return;
      hbPierThing[(j * 3 + k) % 4](m2, X, Z, s, q);
    });
  for (const [k, p] of hbPiers.slice(4).entries())
    for (const s of [-1, 1]) {
      hbPierThing[(k + (s > 0 ? 1 : 3)) % 4](m2, p[0] + s * 7.6, p[1] - 1.5, s, q);
      hbGull(m2, p[0] + s * (p[2] + 0.05), 0.6, p[1] - (s < 0 ? 1.6 : -2.8), q(0, 6));
    }
  // where the field ends the town goes on: storehouses, paler and paler
  for (let x = -90; x <= 90; x += 20) hbStore(m, x + q(-3, 3), HALF + 9 + q(0, 3), 7.4, 3.6, q(0, 1.4));
  for (const s of [-1, 1]) for (const z of [47, 60, 74, 88]) hbStore(m, s * (HALF + 8 + q(0, 3)), z, 4, 4.9, q(0, 1.2));
  hbShipM ||= (() => {
    const s = hullOn(new Mesh(), 6.6, 2.5, 2.1, 14, 12);
    s.box(0, 2.1, 4.3, 1.45, 0.75, 1.35, 0, 10);
    putAt(s, 0, 0, 4.3, PI / 2, (m) => roofOn(m, 1.9, 1.8, 0.8, 2.8, 11, 0.25));
    s.box(0, 4.6, -0.6, 0.13, 3.6, 0.13, 0, 14).box(0, 2.6, -4.2, 0.1, 1.6, 0.1, 0, 14);
    // sails with battens
    for (const [z, w, h, y] of [
      [-0.55, 2.5, 5.2, 2.6],
      [-4.15, 1.6, 2.9, 1.9],
    ])
      putAt(s, 0, 0, z, 0.55, (m) => {
        for (let k = 0; k < 5; k++) {
          const a = y + (h * k) / 5,
            b = y + (h * (k + 1)) / 5,
            wa = w * (1 - 0.05 * k),
            wb = w * (1 - 0.05 * (k + 1));
          for (const s of [-1, 1])
            face(
              m,
              [-wa, a, s * 0.05 + 0.18 * (k % 2)],
              [wa * 0.8, a, s * 0.05 + 0.18 * (k % 2)],
              [wb * 0.8, b, s * 0.05 + 0.18 * ((k + 1) % 2)],
              [-wb, b, s * 0.05 + 0.18 * ((k + 1) % 2)],
              [0, 0.1, s],
              13,
            );
          m.box(-w * 0.1, b, 0.1, w * 0.94, 0.05, 0.09, 0, 14);
        }
      });
    s.box(1.2, 2.0, 1.4, 0.5, 0.45, 0.5, 0, 12).box(-1.1, 2, 1.9, 0.45, 0.4, 0.6, 0, 12);
    return s.done();
  })();
  hbBoatM ||= hullOn(new Mesh(), 2.7, 0.95, 0.85, 14, 12)
    .box(0, 0.62, 0.5, 0.75, 0.05, 0.16, 0, 12)
    .box(0, 0.62, -0.7, 0.7, 0.05, 0.16, 0, 12)
    .box(0.5, 0.72, 0, 0.04, 0.04, 1.9, 0, 12)
    .done();
  return together([m.done(), m2.done()]);
}
places.harbour.things = () => {
  const clk0 = iceOn() ? 0 : clk; // in the ice they stand still
  for (const s of hb.ships) {
    if (s.mode === 'away') continue;
    const wet = clamp((hbShore(s.x) - s.z - 2) / 10, 0, 1),
      k = s.k * 2.1;
    let x = s.x,
      z = s.z,
      y = 0.12 * wet * sin(clk0 * 1.5 + k) + 0.1 * wet,
      roll = wet * 0.055 * sin(clk0 * 1.15 + k) + (1 - wet) * 0.13 * -s.side,
      tilt = wet * 0.035 * sin(clk0 * 0.9 + k * 2),
      yaw = 0,
      dim = 1;
    if (s.mode === 'sails' || s.mode === 'leaves') {
      const e = s.d * s.d;
      z = s.z - e * 95;
      x = s.x + sin(e * 2.4) * -s.side * 9;
      yaw = sin(e * 3) * 0.18 * s.side + PI;
    } else if (s.mode === 'sinks') {
      y -= s.t * s.t * 0.5;
      tilt -= s.t * 0.2;
      roll += s.t * 0.16 * -s.side;
      dim = max(0.35, 1 - s.t * 0.4);
    } else yaw = PI;
    thing(hbShipM, { x, y, z, yaw, roll, tilt }, s.black ? dim * 0.22 : dim);
  }
  hbBoats.forEach(([x, z, a], k) => {
    const wet = clamp((hbShore(x) - z) / 6, 0, 1);
    thing(hbBoatM, {
      x,
      z,
      yaw: a,
      y: wet * (0.1 + 0.12 * sin(clk0 * 1.9 + k)),
      roll: wet * 0.13 * sin(clk0 * 1.4 + k * 2) + (1 - wet) * 0.22 * (k % 2 ? 1 : -1),
      tilt: wet * 0.08 * sin(clk0 * 1.1 + k),
    });
  });
};
on('lights', () => {
  if (!inPlace('harbour')) return;
  hb.mark = hb.mark === undefined || hb.z > hb.mark ? hb.z : hb.mark + (hb.z - hb.mark) * 0.004;
  if (nightK > 0.2) for (const [x, z] of hbPosts) if (nearView(x, z, 48, 36)) light(x, z, 7.5, 2.4, 2.4 * nightK, 1.25 * nightK, 0.4 * nightK, 0);
  for (const s of hb.ships) if (s.mode === 'moored' && hypot(s.x - hero.x, s.z - hero.z) < 24) drawRound(s.x, s.z, 7.6);
});
// the front of the returning sea: a crest with claws
let hbCrest = null;
on(
  'drawSolid',
  (C) => {
    if (!inPlace('harbour') || hb.v < 0.4) return;
    hbCrest ||= {
      p: prog(
        `uniform mat4 uVP;uniform vec4 uSea;uniform float uT,uCx,uHi;out vec2 q;out vec3 vP;out float vS;
float shoreAt(float x){return uSea.x+1.9*sin(x*.07+.6)+1.1*sin(x*.19+uT*.31)+.45*sin(x*.55-uT*.9);}
void main(){int id=gl_VertexID/6,k=gl_VertexID%6;ivec2 c=ivec2(id%360,id/360)+ivec2(k==1||k==2||k==4?1:0,k==2||k==4||k==5?1:0);float x=uCx+(float(c.x)-180.)*.25,t=float(c.y)/12.;
 float n=sin(x*.9+uT*1.3)*.5+sin(x*.37-uT*.7)*.5,h=uHi*(1.+.28*n+.16*sin(x*2.3+uT*2.));float a=t*4.3;
 // from the back of the wave over its top into the curled lip
 float z=mix(-6.,-.2,smoothstep(0.,.42,t)),y=h*1.7*smoothstep(0.,.45,t);if(t>.42){float b=(t-.42)/.58*3.6;z=-.2+sin(b)*1.15*h*.8;y=h*(1.7-.85*(1.-cos(b))*.62);}
 q=vec2(x,t);vS=n;vP=vec3(x,y-.05,shoreAt(x)+z+.6);gl_Position=uVP*vec4(vP,1);}`,
        LIT +
          CLAWS +
          `in vec2 q;in vec3 vP;in float vS;out vec4 o;void main(){float x=q.x,t=q.y;vec3 deep=mix(vec3(.10,.25,.43),vec3(.05,.11,.24),uNit),pale=mix(vec3(.50,.67,.71),vec3(.20,.32,.46),uNit),foam=mix(vec3(.96,.95,.89),vec3(.76,.84,.90),uNit*.8);
 // stripes follow the wave, claws hang from the lip
 float st=step(.5,fract(t*7.+.35*sin(x*.8+uT)));vec3 c=mix(deep,pale,st*step(.12,t)*.85);float key=1.1+.12*st;
 // seen from above the lip ends at t = .7: the claws are in front of that
 if(t>.49&&claws(vec2(x,(t-.50)*5.4),uT)<.5)discard;
 if(t>.445+.014*sin(x*1.9+uT)+.008*sin(x*5.3)){c=foam;key=1.45;}
 if(t<.05)discard;float f=mist(vP);o=vec4(mix(c+fire(vP,vec3(0,.8,.6),0.)*c*.6,uPap,f),key*(1.-f));}`,
      ),
    };
    gl.disable(gl.CULL_FACE);
    hbCrest.p.use({ ...C, uCx: Math.round(cam.x * 4) / 4, uHi: clamp(hb.v / 4.5, 0.25, 1.15) });
    gl.bindVertexArray(vNone);
    gl.drawArrays(gl.TRIANGLES, 0, 360 * 12 * 6);
    gl.enable(gl.CULL_FACE);
    pWorld.use(C);
  },
  2,
);
