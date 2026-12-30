// ───────── how a figure moves and how it is painted: soldiers, giants, the Emperor, the hero, and the pieces they break into
// Four groups of numbers per figure:
//   iA  x, y, z, phase of the step
//   iB  lean (x, z; how far = angle), where he looks (x, z)
//   iC  hit flash, size, kind + own random number, awake (0 = bare clay, up to 0.25 ink rises from the feet, from there on full ink; 0.25 to 1 = how firmly he walks; above 1.5 = part of a giant: giants/giant-ink.js; he holds on with both arms and has no spear)
//   Wider ranges for the fight (docs/FIGHT.md): iC.x above 1 = bright cracks, 1 + k; iD.x 2 = shields locked, 3 = panic. The hero (kind 14): iD.x 2 + n + q = blow n at q of its way,
//   iD.y hurt + 2 x embers, iD.w 1 with the hat, 2 without, 3 = only the hat (look/fight.js fills them in)
//   iD  what he does (0 to 1: spear down and leaning forward, bow drawn, shield up …; 0 to -1: he kneels), slumped (dazed), lying (1 = on his back), pace (0 stands, 1 runs)
// Who has no iD gets 0, 0, 0, 1 and simply walks.
const SKIN = `${STAMP}
const bool HERO=true; // false in the programs for the crowd: whatever only the hero does is left out there (crowdOnly)
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aM;layout(location=3) in vec4 iA;layout(location=4) in vec4 iB;layout(location=5) in vec4 iC;layout(location=6) in vec4 iD;
uniform mat4 uVP;uniform float uAnim,uAtk,uUp;uniform vec3 uHero;uniform vec4 uFlood,uEyes;uniform vec2 uShaft;uniform float uTool;
void rx(inout vec3 p,inout vec3 n,float a,float v){float c=cos(a),s=sin(a);p.y-=v;p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z);p.y+=v;n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z);}
${WAVE_POSE}
void ry(inout vec3 p,inout vec3 n,float a){float c=cos(a),s=sin(a);p.xz=vec2(c*p.x+s*p.z,c*p.z-s*p.x);n.xz=vec2(c*n.x+s*n.z,c*n.z-s*n.x);}
vec3 skin(out vec3 n){vec3 p=aP;n=aN;float pt=floor(aM.x+.01),va=floor(fract(aM.x+.01)*10.),T=uHero.y,s=fract(iC.z),ty=floor(iC.z),hold=step(1.5,iC.w),aw=mix(max(iC.w,0.),.5,hold),wk=mix(clamp(iC.w*4.,0.,1.),1.,hold),sl=1.-wk,up=4.*wk*sl,w=aw*min(iD.w,1.)*uAnim,kn=0.,ph=iA.w,act=uAtk,air=0.,lock=0.,flee=0.,ac=iD.x,hurt=iD.y,bl=-1.,bq=0.,seat=ty==8.&&pt<9.5&&uAtk<.01?.72:0.;p.y-=seat;
 if(hold>.5&&(pt==6.||pt==9.))return vec3(iA.x,-9.,iA.z);
 if(uAnim>0.){
  if(HERO&&ty==14.&&uAtk<.01){ // the hero: with the hat, without it (hair, part 5 variant 7), or only the hat; embers make the brush burn higher
   float hat=floor(iD.w+.5)-1.,e=floor(iD.y*.5+.01);bool top=pt==5.&&aM.y!=33.&&va<6.5;hurt=iD.y-2.*e;if(va>6.5?hat!=1.:hat==1.?top:hat==2.&&!top)return vec3(iA.x,-9.,iA.z);
   if(pt==4.&&va>.5&&va<3.5){if(e<va-.5)return vec3(iA.x,-9.,iA.z);float f=max(0.,p.y-(va<1.5?1.47:1.36));p.x+=f*.30*sin(T*13.+va*2.1+f*9.);p.z-=f*1.1*aw;p.y+=f*(.10+.35*sin(T*17.+va*1.9));} // a burning ember on the bristles, one flame each
   if(pt==4.){vec3 x=vec3(0.,.72,.694);if(va>.5&&va<3.5)p+=x*uShaft.x+(p-vec3(.33,1.4,.88))*uShaft.y;else if((aM.y>=33.5||va>3.5)&&abs((va>3.5?va-3.:0.)-uTool)>.5)return vec3(iA.x,-9.,iA.z); // the brush he carries tonight (weapons/brushes.js); the embers sit on its point
    if(va==6.&&aM.y==37.){float f=max(0.,dot(p-vec3(.33,.87,.36),x)-.55);p.x+=f*.22*sin(T*15.+f*8.);p.z-=f*.5*aw;p.y+=f*(.12+.25*sin(T*19.+p.x*20.));}} // it burns
   if(pt==4.&&aM.y==37.&&(va<.5||va==6.)){vec3 q=va==6.?vec3(.33,1.35,.82):vec3(.33,1.36,.84);p=q+(p-q)*(1.+.26*e*(1.+.10*sin(T*21.)));}
   if(iD.x>=2.){bl=floor(iD.x)-2.;bq=fract(iD.x);ac=0.;}}
  else if(uAtk<.01){lock=step(1.5,iD.x)*step(iD.x,2.5);flee=step(2.5,iD.x);if(lock+flee>.5)ac=0.;}
  if(flee>.5&&(pt==6.||pt==9.))return vec3(iA.x,-9.,iA.z);
  // what only some of them wear
  if(va>.5&&uAtk<.01&&ty!=14.){bool on=va==6.?lock>.5:va<1.5?s<.62:va<2.5?s>=.62:va<3.5?fract(s*5.3)<.6:fract(s*9.1)<.45;if(!on)return vec3(iA.x,-9.,iA.z);}
  if(uAtk<.01){float d=length(uHero.xz-iA.xz);if(ty!=14.)kn=clamp(-iD.x,0.,1.);act=max(ac,d<3.2&&hold+lock+flee<.5&&ty<2.5&&ty!=1.?max(0.,sin(T*9.+iC.z*40.))*aw:0.);air=ty==14.?0.:clamp(iA.y*1.6-.05,0.,1.)*(1.-hold);
   // slim and stout, breathing, looking round
   float st=mix(.92,1.12,fract(s*17.3)),br=sin(T*1.9+s*40.)*aw;if(pt<.5||pt==8.||pt==3.||pt==4.)p.x*=st;if(pt==6.)p.x+=(st-1.)*.3;
   if(p.y>.7&&(pt<.5||pt==3.||pt==4.)){p.z*=1.+.02*br;p.y+=.008*br;}
   // asleep: the head hangs, the shoulders too, and one slow breath runs through the whole rank. Waking: he shakes the dust off, and the head comes up a little too far
   if(sl>.0&&ty!=14.){float sw=sin(T*1.15-iA.x*.21-iA.z*.33+s*.9)*sl;if(p.y>.62&&pt!=6.&&pt!=9.){rx(p,n,(.13+.022*sw)*sl,.62);p.y+=.022*sw;}if(pt==5.)rx(p,n,.62*sl*(1.-.85*clamp(uEyes.w,0.,1.))+.05*sw-.30*up,1.06);p.x+=up*.035*sin(T*52.+s*40.)*p.y;}
   if(pt==5.){float a=(1.-.7*w)*aw*(.75*sin(T*.43+s*50.)*sin(T*.71+s*90.))+(fract(s*23.)-.5)*.22;ry(p,n,a);rx(p,n,(fract(s*41.)-.5)*.16+.05*br*(1.-w)-.95*smoothstep(0.,5.,uUp-length(iA.xz-uFlood.xy)-s*4.),1.08);p.y+=.012*br;
    // all who sleep turn their heads to one point (places/lookout.js)
    if(uEyes.w>0.&&sl>.5){vec2 f=normalize(iB.zw+vec2(0,1e-4)),t=normalize(uEyes.xy-iA.xz+1e-3);ry(p,n,atan(t.x*f.y-t.y*f.x,dot(t,f))*smoothstep(0.,1.,uEyes.w*1.35-s*.35));}}
   // dazed: head and arms hang
   if(hurt>.01){float a=hurt;if(pt==5.)rx(p,n,.55*a,1.02);if(pt==3.||pt==4.)p.z+=.10*a*(1.-p.y);if(p.y>.62&&pt!=6.)rx(p,n,.42*a+.05*sin(T*2.6+s*30.)*a,.62);if(pt==6.&&ty!=11.)rx(p,n,.5*a,.2);}}
  if(HERO&&bl>=0.){ // a blow with the great brush: it grows, lies level and sweeps round him; the third comes down from above with both hands
   float k=smoothstep(0.,.15,bq)*(1.-smoothstep(.70,1.,bq)),sw=smoothstep(.06,bl<1.5?.46:.31,bq);
   bool legs=pt==1.||pt==2.;if(pt==4.&&(aM.y>=33.5||va>3.5)){vec3 g=vec3(.33,.86,.30);p=g+(p-g)*(1.+(uTool==1.?.30:uTool==2.?.50:.80)*k/(1.+.28*floor(iD.y*.5+.01)));}
   if(uTool==1.){ // the reed: a thrust like a line drawn with one breath; the third shoots out further and is pulled back with the whole body
    float back=bl<1.5?0.:smoothstep(.36,.62,bq),th=smoothstep(.03,.24,bq)-1.3*back,s1=bl<.5?-1.:1.;
    if(pt==4.){rx(p,n,.82*k,.95);p.z+=(-.45+1.25*th)*k;p.x-=.16*k;}if(pt==3.){rx(p,n,-.75*k,.98);p.z+=.25*th*k;}if(!legs){ry(p,n,s1*.60*k*(1.-th));rx(p,n,mix(.34,-.34,back)*k,.4);}}
   else if(uTool==2.){ // the broom: heavy, both hands, low over the ground, the whole body turns with it
    float t=mix(1.80,-1.80,smoothstep(.10,.62,bq))*(bl<.5||bl>1.5?-1.:1.)*k;if(pt==4.){rx(p,n,1.12*k,.95);ry(p,n,t);}else if(pt==3.){rx(p,n,-.8*k,.98);ry(p,n,t);}else if(!legs)ry(p,n,t*.7);if(!legs)rx(p,n,.40*k,.4);p.y-=.05*k;}
   else if(bl<1.5){float t=mix(1.45,-1.75,sw)*(bl<.5?-1.:1.)*k;if(pt==4.){rx(p,n,.72*k,.95);ry(p,n,t);}else if(pt!=1.&&pt!=2.)ry(p,n,t*.45);if(pt!=1.&&pt!=2.)rx(p,n,.24*k,.4);}
   else{float t=mix(-1.9,1.25,sw)*k;if(pt==4.||pt==3.)rx(p,n,t,.98);if(pt!=1.&&pt!=2.)rx(p,n,mix(-.30,.55,sw)*k,.4);p.y+=.60*sin(3.1416*min(bq/.31,1.));}}
  if(HERO&&ty==11.&&hold<.5&&(pt==3.||pt==4.||pt==6.)){ // the captain: the glaive goes back over his head, is held there, and comes down (act 1; up to 1.5 he lifts it again). Tired: it lies on the ground before him
   float k=smoothstep(.0,.3,iD.y),u2=smoothstep(0.,.42,ac),dn=smoothstep(.90,.985,ac),li=clamp((ac-1.)*2.,0.,1.),a=mix(mix(mix(.62,-1.25,u2)+.04*sin(T*33.)*u2*(1.-dn),1.62,dn),.62,li);a=mix(a,1.98,k);
   if(pt==6.){rx(p,n,a,.92);p.z+=.30*dn*(1.-li);}else rx(p,n,pt==3.?a-1.45:a-1.30,.99);}
  else if(pt==1.)rx(p,n,sin(ph)*.85*w+sin(T*19.+s*60.)*.8*air,.44);
  else if(pt==2.)rx(p,n,-sin(ph)*.85*w+sin(T*17.+s*80.)*.8*air,.44);
  else if(pt==3.)rx(p,n,hold+flee>.5?-2.7+.22*sin(ph)+flee*.5*sin(T*13.+s*30.):lock>.5?-1.15:-sin(ph)*.7*w-act*(ty==4.?.5:ty==1.?1.9:ty==7.||ty==3.||ty==5.||ty==6.||ty==9.?0.:1.1)-(ty==7.?(1.-act)*(.5+.4*sin(T*5.)):0.)-air*(2.2+.5*sin(T*21.+s*50.)),.99);
  else if(pt==4.)rx(p,n,hold+flee>.5?-2.4+.22*sin(ph+2.)+flee*.5*sin(T*12.+s*50.):lock>.5?-.95:ty==4.?-.35*act:(ty==3.||ty==5.||ty==6.||ty==9.||ty==10.?0.:ty==7.?-(1.-act)*(.5-.4*sin(T*5.)):-.32*w-act*1.0)-air*(1.9+.5*sin(T*18.+s*70.)),.99);
  else if(pt==6.&&ty==1.&&hold<.5){ // his lantern goes up, swells and swings: he is about to throw it
   vec3 q=vec3(.3,1.49,.72);if(aM.y>25.5&&aM.y<26.5)p=q+(p-q)*(1.+act*(.95+.08*sin(T*24.)));p.y+=.55*act;rx(p,n,w*(.30+.08*sin(ph))-.30*act+.10*act*sin(T*11.+s*30.),.8);}
  else if(pt==6.){float a=hold>.5?.12:w*(.42+.1*sin(ph))+act*.95+max(ac,0.)*.38+air*1.2+lock*.62;p.y+=act*.12;rx(p,n,a,.8);p.z+=act*.42;}
  else if(pt==8.){float k=clamp((.68-p.y)*2.6,0.,1.);p.z+=k*(sin(ph)*sign(p.x)*.05*w-.05*w)+k*k*.03*sin(ph*2.+p.x*9.)*w;p.xz*=1.+k*(.10*w+.25*air);}
  else if(pt==9.){
   if(ty==4.){p.y-=.30*(1.-act);p.z-=.10*(1.-act);} // the bow comes up
   else if(ty==3.){rx(p,n,-1.45*act,.95);p.y+=.42*act;p.z-=.30*act;} // the shield goes up over the head
   else if(ty==5.)ry(p,n,sin(T*8.+s*20.)*.75*act+.15*sin(ph)*w); // the broom
   else if(ty==6.){p.y+=.34*act;rx(p,n,sin(ph*1.+p.x)*.10*w-1.15*act*act+.10*act*sin(T*13.+p.x*2.),1.54);p.z+=.16*act;} // the buckets: up over his head, and they swing out
   else if(ty==8.)rx(p,n,-1.15*(1.-act)+.08*sin(ph)*w,1.05); // the lance: upright, and level when he charges
   else if(ty==10.){float k=clamp(-p.z*.55,0.,1.);p.x+=k*.26*sin(p.z*3.4+T*5.2+s*9.);p.y+=k*.07*sin(p.z*2.1+T*4.);}} // the flag
  else if(ty==4.&&pt==12.){if(act<.02&&aM.y>13.5)return vec3(iA.x,-9.,iA.z);p.y-=.30*(1.-act);p.z-=.10*(1.-act)+.02+.30*act;} // string and arrow
  if(ty==8.){float z0=p.z>0.?.46:-.58,paw=smoothstep(.01,.10,act)*smoothstep(.62,.46,act),st=max(0.,sin(T*8.5+s*20.)); // before he charges the horse lowers its head and scrapes the ground with one foot
   if(pt==11.&&p.x>0.&&p.z>0.){p.z-=z0;rx(p,n,-(.25+.95*st)*paw,.76);p.z+=z0;}if(pt==10.&&p.z>.4){rx(p,n,(.34+.10*st)*paw,.85);p.y-=.10*paw;}if(pt==11.||pt==13.){p.z-=z0;rx(p,n,(pt==11.?1.:-1.)*sin(ph)*.75*w,.76);p.z+=z0;}else if(pt==14.){p.x+=(1.-p.y)*.16*sin(T*2.3+s*9.);p.z-=.12*w*(1.-p.y);}
   else if(pt==10.&&p.z>.4)p.y+=.05*sin(ph*2.+.8)*w;p.y+=seat+.07*abs(cos(ph))*w;
   float up2=smoothstep(.46,.62,act)*smoothstep(1.,.86,act);p.z+=.55;rx(p,n,-.46*up2,0.);p.z-=.55;} // and rears before it runs
  else{
  // a heavy, slightly stumbling run
  p.x+=p.y*sin(ph)*.045*w;p.y+=abs(cos(ph))*.06*w;
  if(uAtk<.01&&ty<2.5&&ty!=1.&&ac>.01)rx(p,n,.30*ac,0.); // about to charge: all of them lean forward
  // kneeling: a deep bow, so that one sees his back, and the spear lies across his knees
  if(kn>.01){if(pt==6.){float a=(1.5+.10*sin(s*70.))*kn,x=p.x-.3,h=p.y-.3;p=vec3(.3+x*cos(a)+h*sin(a)-1.05*kn,mix(.3,.24,kn)+h*cos(a)-x*sin(a),p.z+.50*kn);ry(p,n,(.42+.5*(fract(s*37.)-.5))*kn);n.xy=vec2(n.x*cos(a)+n.y*sin(a),n.y*cos(a)-n.x*sin(a));}
   else if(pt<.5||pt==3.||pt==4.||pt==5.||pt==9.){if(pt==5.)rx(p,n,.30*kn,1.06);else if(pt==3.||pt==4.)rx(p,n,-.75*kn,.99);rx(p,n,1.02*kn,.58);p.y-=.28*kn;}
   else{p.y*=1.-.48*kn;p.xz*=1.+.20*kn*clamp(1.-p.y*2.,0.,1.);p.z-=.10*kn;}}}}
 if(HERO&&iD.z>.01&&ty==14.){float a=smoothstep(.5,1.,iD.z),k=smoothstep(0.,.42,iD.z)*(1.-smoothstep(.55,.95,iD.z)); // the hero, thrown down (1): on his side, propped up on one hand, the head hangs, the knees drawn up; he trembles.
  // Getting up (.5): on one knee, he pushes himself up on the brush
  if(k>0.){if(pt==1.||pt==2.)rx(p,n,(pt==1.?-1.20:1.15)*k,.44);else{if(pt==4.)rx(p,n,1.25*k,.98);if(pt==3.)rx(p,n,-.35*k,.98);if(pt==5.)rx(p,n,.35*k,1.05);rx(p,n,.42*k,.5);}p.y-=.25*k;}
  if(pt==3.)rx(p,n,.95*a,.98);if(pt==4.)rx(p,n,.55*a,.98);if(pt==1.||pt==2.)rx(p,n,(pt==1.?-.70:-.10)*a,.44);if(pt==5.)rx(p,n,.55*a+.04*sin(T*31.)*a,1.05);
  ry(p,n,-1.25*a);if(p.y>.55&&pt!=1.&&pt!=2.)rx(p,n,(.40+.02*sin(T*27.))*a,.55);rx(p,n,-1.32*a,.12);ry(p,n,1.25*a);p.y+=.10*a;}
 else if(iD.z>.01){float a=iD.z;rx(p,n,-1.45*a,0.);p.y+=.14*a;} // on his back, getting up
 if(uArmyWaves>0.&&uAnim>0.&&uAtk<.01&&ty<11.&&iA.y<.4&&hold+lock+flee<.5)wavePose(p,n,pt,s,sl);
 if(uStamp.x>0.&&uAnim>0.&&uAtk<.01&&ty!=14.){float k=stamped(iA.xz,uHero.xz);if(k<=0.)return vec3(iA.x,-9.,iA.z);p.y+=(1.-k)*(1.-k)*4.;p.y*=1.-.35*sin(k*3.1416);} // pressed onto the paper (look/theatre.js)
 if(sl>.5)p.y+=uEyes.z*(.75+.5*s);
 if(HERO&&ty==11.&&uAnim>0.&&uAtk<.01){float k=smoothstep(.0,.3,iD.y),u2=smoothstep(0.,.42,ac),dn=smoothstep(.90,.985,ac)*(1.-clamp((ac-1.)*2.,0.,1.));
  if(pt==1.||pt==2.||pt==8.){p.y*=1.-.55*k;p.xz*=1.+.22*k*clamp(1.-p.y*2.,0.,1.);}else{if(pt!=6.)rx(p,n,.50*k+.06*k*sin(T*5.5)-.20*u2*(1.-dn)+.40*dn,.42);if(pt==5.)rx(p,n,.45*k,1.0);p.y-=.36*k;}p*=1.28;} // half as tall again as a guard; tired he goes down on one knee and breathes hard
 p*=iC.y;vec2 u=normalize(iB.zw+vec2(0,1e-4));p.xz=vec2(p.x*u.y+p.z*u.x,-p.x*u.x+p.z*u.y);n.xz=vec2(n.x*u.y+n.z*u.x,-n.x*u.x+n.z*u.y);
 float l=length(iB.xy);if(l>.01){vec3 k=vec3(iB.y,0,-iB.x)/l;float h=iA.y>.05?.6*iC.y:0.;p.y-=h;float c=cos(l),q=sin(l);p=p*c+cross(k,p)*q+k*dot(k,p)*(1.-c);n=n*c+cross(k,n)*q+k*dot(k,n)*(1.-c);p.y+=h;}
 return p+iA.xyz;}`;
// strong colours: dragons, blades (kind 14)
const PAL = `vec3 pal(float m,float s){if(m<.5)return mix(vec3(.56,.235,.12),vec3(.68,.34,.18),s);if(m<1.5){float k=fract(s*7.3);vec3 c=mix(vec3(.42,.17,.095),vec3(.56,.26,.14),fract(s*3.1));if(k>.93)return vec3(.13,.30,.27);if(k>.86)return vec3(.46,.08,.055);if(k>.81)return vec3(.22,.14,.27);if(k>.76)return vec3(.56,.38,.15);return c;}
 if(m<2.5)return vec3(.3,.1,.04);if(m<3.5)return vec3(.74,.06,.025);if(m<4.5)return vec3(.60,.40,.15);if(m<5.5)return vec3(.16,.62,.42);if(m<6.5)return vec3(.66,.38,.10);if(m<7.5)return vec3(.13,.085,.07);if(m<8.5)return vec3(.045,.30,.34);if(m<9.5)return vec3(.42,.38,.33);return vec3(.9,.13,.04);}`;
// What is painted on a material: d = how much ink, tint and tk = a dull colour and how much of it, line = fine strokes, up = how far it stands out from the body.
// q = place on the figure as it was built (metres), px = how many metres one point of the picture is there.
const PAINT_FIGURE = `
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float pen(float d,float r,float px){return smoothstep(r+px*.8,r-px*.6,d)*clamp(1.6-px*18.,0.35,1.);}
struct Fig{float d,line,up,eye;vec3 tint;float tk;};
Fig figure(float m,vec3 q,float px,float s,float ty,vec4 dt){Fig f=Fig(.05,0.,0.,0.,vec3(1),0.);float k=fract(s*7.3),tr=k<.36?.08:k<.70?.34:.70,ta=k<.36?.82:k<.70?.10:.34,c=fract(s*13.7);
 vec3 dye=c<.3?vec3(.80,.60,.30):c<.55?vec3(.42,.56,.50):c<.78?vec3(.44,.50,.62):vec3(.52,.42,.36);
 if(ty==1.)tr=.10;if(ty==2.){tr=.55;ta=1.15;}if(ty==5.){tr=.03;ta=.03;}if(ty==6.||ty==9.)tr=.30;if(ty==7.||ty==10.){tr=.7;ta=.9;}
 if(m==1.||m==17.){f.d=tr;if(uRobes>0.){vec3 r=k<.36?uRobe[0]:k<.70?uRobe[1]:uRobe[2];f.tint=r;f.tk=uRobes;f.d=tr*mix(1.,.22,uRobes);}
  if(ty==1.){f.tint=vec3(.88,.66,.34);f.tk=.6;}else if(ty==6.){f.tint=vec3(.46,.60,.66);f.tk=.7;}
  if(m==17.){float a=atan(q.x,q.z),v=smoothstep(.35,.95,-cos(a*7.));f.line=v*smoothstep(.70,.36,q.y)*smoothstep(.75,.45,dt.b)*.75+.55*smoothstep(.335+px,.335-px,q.y)*step(px,.03);}
  else f.line=.25*smoothstep(.62,.75,dt.b);}
 else if(m==11.){f.d=ta;float r=q.y/.092,a=atan(q.x,q.z)*2.4+.5*floor(r),e=max(px/.092,.02),l=max(smoothstep(.16+e,.10,abs(fract(r)-.5)*-1.+.5),.7*smoothstep(.14+e,.08,.5-abs(fract(a)-.5)))*clamp(1.5-e*2.6,0.,1.);
  f.line=ta>.8?-.75*l:.62*l;f.up=.05;}
 else if(m==12.){float x=abs(q.x),fr=smoothstep(.02,.07,q.z);vec2 e=vec2(x,q.y);f.d=.02;f.tint=vec3(.93,.79,.66);f.tk=.55;f.up=.13;
  f.eye=pen(seg(e,vec2(.036,1.212),vec2(.070,1.221)),.013,px)*fr;f.line=max(1.5*f.eye,max(1.1*pen(seg(e,vec2(.022,1.246),vec2(.088,1.270)),.009,px),1.1*pen(seg(e,vec2(.006,1.152),vec2(.064,1.130)),.010,px)*step(.3,fract(s*9.1)))*fr);
  float h=smoothstep(-px,px,q.y-mix(1.300,1.13,smoothstep(.075,-.05,q.z)));f.d=mix(f.d,1.25*(.7+.6*dt.b),h);f.line*=1.-h;f.tk*=1.-h;}
 else if(m==13.){f.d=1.3*(.7+.6*dt.b);f.up=.13;}
 else if(m==14.){f.d=.04;f.up=.26;f.line=.8*pen(abs(q.x-.3),.004,px);}
 else if(m==15.){f.d=.75;f.up=.24;f.tint=vec3(.70,.52,.38);f.tk=.5;}
 else if(m==16.){f.d=.0;f.up=.3;f.line=.3*smoothstep(.6,.75,dt.b);}
 else if(m==18.){f.tint=dye;f.tk=.85;f.d=.10;f.up=.06;}
 else if(m==19.){f.d=.03+.18*smoothstep(.55,.7,dt.r);f.up=.12;f.line=.3*smoothstep(.62,.75,dt.b);}
 else if(m==20.){f.tint=vec3(.90,.74,.42);f.tk=.9;f.d=.05;f.up=.3;f.line=.7*smoothstep(.45,.62,texture(uDet,vec2(q.x*2.2,q.y*.12+q.z*.12)).b);}
 else if(m==21.){float x=abs(q.x),y=abs(q.y-.88);f.d=.95;f.up=.25;float b=max(smoothstep(.375,.39,x),smoothstep(.49,.505,y)),e=length(vec2(x,y));f.line=-.9*max(b,pen(abs(e-.27),.022,px)*.9)-.7*pen(seg(vec2(x,q.y),vec2(.14,1.12),vec2(.27,1.24)),.02,px);} // the shield: black lacquer, pale rim and ring
 else if(m==23.){f.d=.55+.35*smoothstep(1.95,1.55,q.y);f.tint=vec3(.62,.44,.30);f.tk=.8;f.up=.3;float r=abs(q.y-1.80);f.line=.7*pen(abs(r-.10),.012,px)+.5*pen(abs(sin(atan(q.x,q.z)*4.)*.07-(q.y-1.80)),.012,px);}
 else if(m==24.){f.d=1.;f.up=.2;}
 else if(m==25.){f.d=1.05;f.up=.4;vec2 c=vec2(q.z+.52,q.y-2.04);float r=length(c),a=atan(c.y,c.x)/6.2832+.5;f.line=-1.1*pen(abs(r-.25),mix(.055,.018,a),px)*smoothstep(.0,.06,a)*smoothstep(.75,.45,dt.b+a*.25);} // the flag: a ring drawn with one stroke
 else if(m==26.){f.tint=vec3(1.,.74,.34);f.tk=1.;f.d=.02;f.up=.5;f.line=.45*pen(abs(fract(q.y*22.)-.5)*.045,.006,px);}
 else if(m==27.){f.tint=vec3(.34,.56,.74);f.tk=.9;f.d=.1;f.up=.2;}
 else if(m==28.){f.tint=vec3(.52,.24,.19);f.tk=.85;f.d=.25;f.up=.2;float e=abs(abs(q.y-.67)-.20);f.line=-.6*pen(max(e,abs(fract(atan(q.x,q.z-.66)*5.)-.5)*.09),.018,px)+.5*pen(abs(abs(q.y-.67)-.15),.010,px);}
 else if(m==7.){f.d=1.4;}else if(m==0.){f.tint=vec3(.93,.79,.66);f.tk=.4;f.up=.1;}else if(m==9.)f.d=.22;
 else if(m==6.){f.tint=vec3(.80,.62,.30);f.tk=.65;f.d=.12;f.up=.08;}else if(m==5.||m==8.){f.tint=vec3(.22,.45,.42);f.tk=.6;f.d=.2;}else if(m==3.||m==10.){f.tint=vec3(.50,.20,.17);f.tk=.8;f.d=.12;f.up=.12;}
 return f;}`;
// the last scene (story/ending-last.js): the colours come back. uFlood: middle, how far they have come, how strong.
// uShape: how far the player's last ring reaches in 48 directions (about 1): the whole army becomes that shape, again and again, each larger than the one before
const COLOURS_BACK = `uniform vec4 uFlood,uShape[12];uniform vec3 uDyes[5];void flood(inout vec3 c,vec2 p,float s,float l){vec2 d=p-uFlood.xy;float a=fract(atan(d.y,d.x)/6.28319+1.)*48.,i=floor(a);int m=int(i)%48,n=(m+1)%48;float R=length(d)/mix(uShape[m>>2][m&3],uShape[n>>2][n&3],a-i),e=uFlood.z-R,k=smoothstep(0.,3.,e-fract(s*13.)*3.);if(k<=0.)return;
 vec3 q=uDyes[int(mod(floor(R/8.),5.))];q=mix(q,vec3(1.,.93,.78),.10+.14*fract(s*31.));c=mix(c,q*l+q*1.1*exp(-e*e*.02),k*uFlood.w);}`;
const actVS =
  SKIN +
  `uniform sampler2D uOcc,uDec,uDet,uLM,uLD;uniform float uFogV,uTT;uniform vec3 uFrom;out vec3 vP,vN,vO;
// the same for a whole figure, so it is read here and not for every point: the colour of the ground, firelight and where it comes from, mist, what is left out
// (packed: every number handed over costs time again for each small triangle)
flat out uvec4 vPk;flat out vec4 vI;uint pk(vec4 v){uvec4 u=uvec4(clamp(v,0.,1.)*255.+.5);return u.x|u.y<<8|u.z<<16|u.w<<24;}void main(){vec4 vSoak;vec3 vFire,vFrom,vNear;vec2 vAir;vec3 n,p=skin(n);vP=p;vN=n;vO=aP;if(iC.z>=8.&&iC.z<9.&&aM.x<9.5)vO.y-=.72;vI=iC;vI.y=aM.y${waveSend};if(iC.w<1.5)vI.w=clamp(iC.w*4.,0.,1.);float d=textureLod(uOcc,am(iA.xz),3.2).r;
 vSoak=textureLod(uDec,gm(iA.xz),1.5);
 {vec2 u=am(iA.xz),oo=max(abs(iA.xz-uWin.xy)-uWin.z,0.);vec3 l=textureLod(uLM,u,1.6).rgb*exp(-max(oo.x,oo.y)*.22);vFire=l/(1.+max(l.r,max(l.g,l.b))*.55);vec4 e=textureLod(uLD,u,1.6);vec2 q=e.xy/(e.z+1e-3);vFrom=vec3(q.x,clamp(length(q),0.,1.),q.y);}
 {float D=length(iA.xyz-uFrom)/uFogV,m=textureLod(uDet,iA.xz/61.+vec2(uTT*.0011,0.),0.).a,f=1.-exp(-pow(max(D-.80-.35*(m-.5),0.)*1.75,1.4));vec2 o=max(abs(iA.xz)-uHalf-1.,0.);vAir=vec2(clamp(max(f,1.-exp(-max(o.x,o.y)*.09)),0.,1.),textureLod(uDet,iA.xz/43.+.21,1.).r*.8+textureLod(uDet,iA.xz/17.,1.).a*.2);}
 vNear=vec3(smoothstep(15.,5.,length(uHero.xz-iA.xz)),iC.z>=14.?floor(iD.y*.5+.01)/3.:iD.x>1.5?0.:iD.x,1.-smoothstep(.20,.62,length(iA.xz-uHero.xz)/uFogV));
 vPk=uvec4(pk(vSoak),pk(vec4(vFire*.5,vAir.x)),pk(vec4(vFrom.x*.5+.5,vFrom.y,vFrom.z*.5+.5,vAir.y)),pk(vec4(d,vNear)));gl_Position=uVP*vec4(p,1);}`;
const actFS =
  'const bool HERO=true;' +
  LIT +
  PAL +
  GIANT_INK +
  COLOURS_BACK +
  WAVE_LIGHT +
  `uniform float uRobes,uDark,uSnow,uRest;uniform vec3 uRobe[3],uClay;uniform vec4 uEyes,uGild;in vec3 vP,vN,vO;flat in vec4 vI;flat in uvec4 vPk;vec4 vSoak;` +
  GIANT_OPEN +
  `vec3 vFire,vFrom,vNear;vec2 vAir;float vM,vA;uniform float uCrack,uGlow,uTool,uHid;uniform vec4 uMk[8];out vec4 o;` +
  PAINT_FIGURE +
  `// a captain: armour of bone and gold as nobody else has it, a black cloak, a red crest: light in the dark crowd
${JOURNEY_PAINT}void captain(inout vec3 c,inout float key,float l,vec3 N,float g,vec3 q){float lit=smoothstep(-.45,.85,N.y);if(vM==11.||vM==13.||vM==21.){c=mix(vec3(.96,.89,.73),vec3(1.12,1.00,.76),uNit)*(.46+.60*lit)*(.90+.20*g);c=mix(c,mix(vec3(.30,.16,.10),vec3(.22,.12,.14),uNit),clamp(abs(l),0.,1.)*.75);return;}
 if(vM==14.){float h=smoothstep(.25,.5,vNear.y);float e=smoothstep(-.03,.03,q.z-mix(.25,.56,clamp((q.y-1.92)/1.2,0.,1.)))*step(1.5,q.y);c=mix(mix(vec3(.24,.25,.30),vec3(.20,.24,.40),uNit)*(.8+.5*g),mix(mix(vec3(.90,.93,.94),vec3(.86,.98,1.22),uNit),mix(vec3(1.,.80,.42),vec3(2.3,1.7,.9),uNit),h),e);key+=.4;return;} // dark back, bright edge // the blade gathers light while he holds it up
 vec3 gold=mix(vec3(.93,.64,.16),vec3(1.35,.88,.30),uNit)*(.45+.75*smoothstep(-.1,.9,N.y));
 vec3 lack=mix(vec3(.085,.07,.085),vec3(.075,.065,.10),uNit)*(1.+2.2*smoothstep(.5,1.,N.y)+.8*g);bool trim=vM==18.||vM==20.||vM==15.;c=vM==12.?mix(c,vec3(.93,.80,.64),.6):trim?gold:vM==3.||vM==25.?mix(vec3(.78,.09,.06),vec3(1.05,.13,.09),uNit)*(.55+.55*lit)*(.70+.60*smoothstep(.40,.62,texture(uDet,vec2(atan(q.z+.08,q.y-1.36)*1.1,.3)).b)):mix(lack,gold,clamp(l,0.,1.)*.85);}
// the clay cracks: bright lines run over him before he breaks
// frozen (iC.x 3): he is cut from river ice. Flat faces like a crystal, deep blue where one looks into it, white where the light falls and where rime lies,
// a few cracks inside, and one slow gleam that wanders over all of them together
void iced(inout vec3 c,inout float key,vec3 N,vec3 V,vec3 q,float s){vec4 a=texture(uDet,q.xy*.42+q.z*.3+s*5.);vec3 M=normalize(floor(N*1.7+.5+(a.rgb-.5)*.9)+N*.35+1e-3);
 float l=dot(M,uSun)*.5+.5,r=1.-abs(dot(N,V)),up=smoothstep(.45,.85,N.y+(a.b-.5)*.5),in1=abs(fract(dot(q,vec3(1.9,1.3,-1.6))+a.r*.8+s*3.)-.5);
 vec3 deep=mix(vec3(.13,.33,.66),vec3(.05,.16,.50),uNit),mid=mix(vec3(.50,.76,.93),vec3(.24,.60,1.10),uNit),high=mix(vec3(.97,1.,1.02),vec3(.95,1.35,1.75),uNit);
 float tall=smoothstep(.10,1.10,q.y),head=smoothstep(.72,1.12,q.y); // deep blue at the feet, white only on heads and shoulders: so that everybody in the rank stays a figure of his own
 c=mix(deep,mid,smoothstep(.22,.66,l+(a.g-.5)*.25)*(.25+.75*tall))*(.62+.38*tall);c=mix(c,high,max(.75*smoothstep(.70,.88,l),max(.90*up,.45*r*r))*(.12+.88*head));
 c=mix(c,high,.50*smoothstep(.040,.012,in1)*(1.-up)*tall); // a crack inside catches the light
 c+=high*.55*pow(.5+.5*sin((vP.x*.8+vP.z)*.33-uT*1.5),30.)*(.35+.65*l);key=max(key,.9);}
void cracks(inout vec3 c,float k,vec3 q,float s,float px){vec4 a=texture(uDet,q.xy*.21+q.z*.17+s*7.);vec2 u=vec2(q.x+q.z*.7,q.y)*vec2(2.9,2.5)+(a.rg-.5)*2.6+s*9.;u.x+=.5*floor(u.y);vec2 g=abs(fract(u)-.5);
 float e=(.5-max(g.x,g.y))*.36,w=.012+.030*k+min(px*.45,.030),h=.4+.9*q.y; // broken plates, their joints glow; they spread from the feet up
 vec3 hot=mix(vec3(1.,.86,.52),vec3(2.3,1.45,.60),uNit);c=mix(c,mix(vec3(.10,.05,.04),c*.75,uNit),.35*k);c=mix(c,hot,smoothstep(w,w*.3,e)*smoothstep(h-.55,h-.15,k*1.9));}
vec3 lamp(vec3 N){vec3 L=normalize(vec3(vFrom.x,.5+.6*(1.-vFrom.y),vFrom.z));return vFire*mix(.6,clamp(dot(N,L)*.95+.15,0.,1.2),vFrom.y)*uFire;}
vec4 upk(uint u){return vec4(u&255u,u>>8&255u,u>>16&255u,u>>24)/255.;}
 void main(){vSoak=upk(vPk.x);{vec4 a=upk(vPk.y),b=upk(vPk.z),c=upk(vPk.w);vFire=a.rgb*2.;vAir=vec2(a.w,b.w);vFrom=vec3(b.x*2.-1.,b.y,b.z*2.-1.);vNear=c.yzw;vA=mix(1.-.8*c.x,1.,clamp(vO.y*.87,0.,1.));}${waveGot}
 vec3 N=normalize(vN),V=normalize(uEye-vP);float s=fract(vI.z),ty=floor(vI.z),aw=vI.w,part=giantPart(aw),shade=aw,px=max(fwidth(vO.y),fwidth(vO.x));vec4 dt=texture(uDet,vO.xy*uCrack*.8+vO.zz*.4+s*9.);if(part>0.)aw=giantAwake(shade);
 float nl=dot(N,uSun)*.5+.5,sh=mix(1.,shad1(vP,N),uShK);nl=mix(.35,nl,.35+.65*sh);float dark=1.-smoothstep(.40,.62,nl+(dt.r-.5)*.42),rim=1.-abs(dot(N,V));rim*=rim;
 vec3 b=uPap*(1.+(dt.b-.5)*.12*uGrain),c;b=mix(b,soaked(vSoak,b,dt.b),.4);b=mix(b,uLite*(.86+.28*dt.b),uNit*.9);float foc=vNear.z,key=mix(.46+.10*foc*fract(s*31.7),.34+.50*fract(s*31.7),aw);b*=mix(vec3(1),vec3(.93,.96,1.01),(1.-foc)*(1.-uNit));
 float rest=0.; // how far a sleeping rank steps back into the paper
 if(!HERO||vM<29.5){if(!HERO||ty!=14.){Fig f=figure(vM,vO,px,s,ty,dt);
  // who wakes fills with ink, from the feet up
  float ink=smoothstep(-.12,.10,aw*1.75-min(vO.y,1.45)*.95+(dt.r-.5)*.35-.05);
  // far from the hero there is only wash: pale ranks with grey feet, dark crowds without detail
  float hi=smoothstep(.45,.95,N.y)*sh,body=mix(f.d,.72+.30*fract(s*7.3),(1.-foc)*.5*ink);
  float d=body*mix(.07,1.,ink)*mix(1.,.72+.56*dt.b,uWash)+f.line*mix(mix(.08,.55,foc),mix(.45,1.,foc),ink)+dark*mix(mix(.10,.17,foc),.42,ink)+rim*mix(.10*foc,.20,ink)+(1.-vA)*mix(mix(.14,.42,foc*foc),.50,ink)-.16*hi*ink;d*=mix(1.,.62,uNit);
  // asleep he is bare clay: warm, never the grey of something switched off. Shade is only a deeper brown, there are cracks, the eyes are shut
  float cl=1.-ink,sw=sin(uT*1.15-vP.x*.21-vP.z*.33);if(cl>.01&&vM!=14.&&vM!=15.){vec3 q=uClay*mix(vec3(clamp(dot(uPap,vec3(.37)),.5,1.)),vec3(.60,.46,.44),uNit)*mix(vec3(1),vec3(1.34,.80,.62),4.*uNit*(1.-uNit))*(.84+.30*dt.b+.06*sw);q=mix(q,q*mix(vec3(.72,.63,.58),vec3(.60,.49,.45),uNit),dark*mix(.55,.85,foc));q=mix(q,q*1.18+vec3(.07,.062,.045)*(1.-.6*uNit),smoothstep(.50,.95,N.y)*(1.-.6*dark));b=mix(b,q,cl*mix(.70,.96,foc));d+=cl*(foc*.55*smoothstep(.45,.95,dt.g)-dark*.12-1.2*f.eye);d=max(d,0.);}key*=1.-.75*uNit*cl;
  d+=.55*4.*ink*cl; // the wet front of the ink
  // whole parts of the sleeping ranks are left out: only wash, a few strokes, blank paper (style.asleep above 1.5: they stay what they are)
  float lost=(1.-ink)*smoothstep(.34,.60,vAir.y+.32*(1.-foc*foc)-.19*foc);d*=1.-.72*lost;key*=1.-.45*lost;rest=cl*(.42*lost+.22*(1.-foc))*clamp(4.-2.*uRest,.15,1.);
  // at night they are dark shapes with a little moon on the shoulders
  b*=mix(1.,mix(uRest*mix(.44,1.,smoothstep(.15,.95,N.y)),1.,ink),uNit);b=mix(b,b*f.tint*1.12,f.tk*mix(.10,1.,ink));
  float cap=min(uSnow*smoothstep(.35,.75,N.y+(dt.r-.5)*.4)*mix(1.,.35,aw),mix(.95,.50,aw));d*=1.-cap;b=mix(b,mix(uPap*1.04,uLite*1.15,uNit),cap);
  c=inkOn(b,d);key+=f.up*mix(.35,1.,foc);if(ty>=5.&&ty<12.||ty==1.)key+=ty==11.?1.3:.75;
  if(vM==21.&&ty<.5)c=mix(mix(vec3(.17,.06,.075),vec3(.12,.05,.09),uNit)*(.75+.6*dt.b),mix(vec3(.93,.80,.56),vec3(.80,.62,.40),uNit),clamp(-f.line,0.,1.)); // locked shields: dark lacquer with a pale mark, not the red of danger
  if(uNit>.02){float moon=smoothstep(.08,.40,uNit)*mix(1.,.55,smoothstep(.85,1.,uNit)),top=max(hi,.9*smoothstep(1.02,1.18,vO.y)*smoothstep(.15,.55,N.y)*(.4+.6*sh));c=mix(c,uLite*(1.12+.25*dt.b),moon*top*ink*.62);} // the last light, then the moon, on heads and shoulders: a block stands out from the ground at one look
  if(abs(wave)>.02&&ty<11.&&part<=0.)waveLight(c,N,wave,vO.y,dt.b);
  if(HERO&&ty==11.&&vM!=26.)captain(c,key,f.line,N,dt.b,vO);
  if(uNit>.02||uDark>0.){vec3 l=lamp(N);c+=l*(.45+.55*b)*(1.-.45*clamp(d,0.,1.));float k=mix(1.,max(smoothstep(.02,.35,max(l.r,l.g)),.55*cl),uDark);c*=k;key*=max(k,aw*.85);} // in the dark who is awake keeps his edge
  // a light that everybody has: gold on the helmets, and eyes that look back
  if(uGild.w>0.&&ty<11.){vec3 l=lamp(N);float L=max(l.r,l.g),h=smoothstep(.98,1.14,vO.y)*uGild.w,g=.22+.95*pow(clamp(dot(N,normalize(vec3(vFrom.x*.8,1.1,vFrom.z*.8)+V*.6)),0.,1.),5.);c=mix(c,uGild.rgb*g*(.25+L),h*smoothstep(.03,.30,L)*(1.-.6*aw));
   c+=vec3(1.9,1.25,.55)*mix(2.6,1.,foc)*clamp(uEyes.w-1.,0.,1.)*(1.-aw)*smoothstep(.03,.07,vO.z)*smoothstep(max(.045,px*3.),.02,abs(vO.y-1.215));}
  c+=vec3(1.5,.62,.16)*f.eye*aw*max(vNear.x*uNit,uDark*.8);
  if(vM==26.)c=mix(c,mix(mix(vec3(.99,.74,.36),vec3(1.55,.80,.27)*(.80+.30*N.y),uNit),mix(vec3(.98,.33,.07),vec3(2.5,1.10,.36),uNit)*(.9+.2*rim),ty==11.?0.:smoothstep(.03,.75,vNear.y)),aw*(1.-.5*f.line)); // paper lanterns: a small light, and full of fire before he throws
  if(HERO&&vM==26.&&ty==11.)c=mix(mix(vec3(1.,.86,.56),vec3(2.7,1.75,.80),uNit),mix(vec3(.90,.26,.09),vec3(1.45,.33,.10),uNit),smoothstep(.12,.72,rim+.35*f.line)); // the captain's lantern always burns: bright in the middle, red paper at the edge
  if(HERO&&vM==29.){vec3 q=vO,g=mix(vec3(.08,.50,.25),vec3(.07,.85,.33),uNit),pale=mix(vec3(.97,.96,.88),vec3(.80,1.10,.86),uNit);float side=abs(q.x)>abs(q.z)?q.z:q.x,far=max(abs(q.x),abs(q.z)),li=(.62+.50*smoothstep(-.1,.9,N.y))*mix(1.,.72,dark)*(.86+.28*dt.b);
   if(q.y>1.765){c=mix(mix(vec3(.86,1.,.62),vec3(1.5,2.6,1.5),uNit),mix(vec3(.10,.72,.28),vec3(.12,1.70,.55),uNit),smoothstep(.10,.75,rim));key=2.1;} // the gourd burns green
   else if(q.y>1.06&&far<1.05&&(N.y>.12||q.y>1.17)){float hem=smoothstep(.90,.94,far);c=g*li*(.80+.35*smoothstep(-.2,.6,sin(q.y*34.+dt.r*5.)));c=mix(c,g*.30,.7*pen(abs(fract(side*5.)-.5)*.2,.014,px)*(1.-hem));c=mix(c,pale*li,hem);c+=g*mix(.10,.75,uNit)*smoothstep(.75,.10,far);key=1.9;} // malachite tiles, a hem of white paper
   else if(q.y>.285&&far<.46){float bar=pen(min(abs(side),abs(q.y-.74)),.018,px);c=mix(mix(pale*.95,vec3(.50,1.75,.80),uNit)*(1.-.30*abs(q.y-.74)),g*.25,bar);key=1.7;} // paper walls with the light behind
   else if(q.y>.285){c=mix(vec3(.10,.08,.09),vec3(.07,.10,.10),uNit)*(1.+.8*li);key=1.5;}
   else{c=mix(uPap*.92,uLite*.8,uNit)*li;c=mix(c,g*1.1,.35*smoothstep(.5,.9,N.y));key=1.6;}}
  if(vM==27.)c=mix(c,mix(vec3(.62,.84,.92),vec3(.66,.95,1.25),uNit),vNear.y*.8*(1.-.5*f.line)); // the water catches the light when the buckets go up
  if(vM==24.||vM==23.)c=mix(c,mix(vec3(.95,.36,.09),vec3(2.,.72,.22),uNit),vNear.y*(vM==24.?1.:.15+.60*vNear.y*(.75+.25*sin(uT*22.))));
  if(vM==2.){vec3 h=mix(vec3(.93,.42,.10),vec3(1.9,.95,.28),uNit);c=mix(vec3(.12,.10,.10),h,aw*uGlow);key=.1;}}
 else{vec3 a=sqrt(pal(vM,.5));c=a*mix(1.06,.62,dark*.85)*(.86+.28*dt.b);if(vM==2.)c=vec3(1.5,1.1,.5);c*=mix(1.,1.12,uNit);c+=lamp(N)*a*.35;c*=1.+.35*uNit;key=1.6;}}
 else{vec4 a=uMk[clamp(int(vM+.5)-30,0,7)];float l=0.,an=atan(vO.x,vO.z); // the one who plays: strong colours, a few sure strokes
  if(vM==32.)l=.55*pen(abs(fract(an*7.+dt.r*.6)-.5)*.10,.012,px)*smoothstep(.10,.40,length(vO.xz)+dt.b*.12)+.5*pen(abs(length(vO.xz)-.34),.008,px);
  else if(vM==30.)l=.75*smoothstep(.35,.95,-cos(an*7.))*smoothstep(.70,.40,vO.y)*smoothstep(.75,.45,dt.b)+.6*pen(seg(vO.xy,vec2(.10,1.04),vec2(-.06,.76)),.014,px)*step(0.,vO.z);
  else if(vM==33.)l=max(figure(12.,vO,px,.3,0.,dt).line,0.);else if(vM==34.)l=.6*pen(abs(fract(vO.y*14.+dt.r*.3)-.5)*.07,.008,px);
  float lit=mix(1.06,.60,dark*.9)*(.88+.24*dt.b);c=a.rgb*lit;journey(c,a.a,vO,lit,px,dt);c=mix(c,uInk,clamp(l,0.,1.)*.8);c+=lamp(N)*a.rgb*.3;c*=mix(1.,1.42,uNit);if(vM==37.)c=mix(vec3(.98,.56,.13),vec3(2.1,1.05,.30),uNit)*(.85+.25*sin(uT*17.+vO.y*9.))*(1.+.55*vNear.y);
  if(vM==38.){vec3 d=vO-vec3(.33,.87,.36);float t=(dot(d,vec3(0.,.72,.694))-.70)/.66,h=texture(uDet,vec2(vO.x*2.1+vO.y*1.7-vO.z*1.6,t*.22)).b;c=mix(vec3(.80,.60,.30),vec3(.36,.22,.12),smoothstep(.45,.62,h+.25*(t-.5)))*lit*mix(1.,1.35,uNit);c=mix(c,uInk*1.3,.5*smoothstep(.75,1.,t));} // twigs of the broom
  if(vM==37.){vec3 ax=normalize(vec3(0,.30,.26));float t=dot(vO-(uTool==3.?vec3(.33,1.10,.58):vec3(.33,1.25,.73)),ax)/.40,hair=texture(uDet,vec2(dot(vO,vec3(6.,-2.6,3.)),t*.35)).b,ink=smoothstep(.62,.30,t+(hair-.5)*.75+.75*vNear.y*vNear.y);c=mix(c*(.72+.55*hair),mix(uInk*.8,vec3(.12,.10,.16),uNit),ink*.92);
   float f=smoothstep(.10,1.25,t+(hair-.5)*1.2);c=mix(c,mix(mix(vec3(1.05,.80,.28),vec3(.95,.26,.04),f),mix(vec3(2.1,1.25,.40),vec3(1.7,.36,.06),f),uNit),(1.-ink)*smoothstep(.2,.35,vNear.y));
   if(uTool==3.){float w=textureLod(uDet,vec2(dot(vO,vec3(1.3,-.5,.6)),t*.16-uT*.55),1.).b,q=clamp(t*.62+(w-.47)*1.5,0.,1.);c=mix(mix(vec3(1.,.90,.52),vec3(2.5,1.9,.85),uNit),mix(vec3(1.,.55,.10),vec3(2.1,.85,.18),uNit),smoothstep(.05,.42,q));c=mix(c,mix(vec3(.80,.15,.03),vec3(1.4,.20,.05),uNit),smoothstep(.45,.90,q));c=mix(c,uInk,.85*smoothstep(.16,.02,t+(hair-.5)*.3));}} // the hairs of the brush: ink at the root, fire at the tip; the fire brush is flames all over
  key=a.a;}
 if(part>0.){giantInk(c,key,part,vM==2.?9.:shade,fract(s*31.7));giantOpen(vP,c,key);}
  if(uFlood.w>0.&&ty!=14.)flood(c,vP.xz,s,(.42+.95*smoothstep(.2,1.,N.y*.5+.5))*(1.-.35*dark)*(.85+.3*dt.b));
 if(vI.x>2.5)iced(c,key,N,V,vO,s);else if(vI.x>1.)cracks(c,vI.x-1.,vO,s,px);else c=mix(c,mix(uPap*1.05,vec3(1.15,.50,.19),uNit)*mix(mix(.72,.45,uNit),mix(1.04,1.10,uNit),smoothstep(-.2,.9,N.y))*(.75+.5*dt.b),vI.x*vI.x*.72);if(HERO&&uHid>0.){c=mix(c,mix(vec3(.80,.13,.07),vec3(1.30,.21,.10),uNit)*(.92+.16*dt.b),uHid);key=mix(key,1.6,uHid);}float f=ty==14.||HERO&&vM==29.?0.:mix(vAir.x*mix(1.,.62,aw),1.,rest);o=vec4(mix(c,uPap,f),key*(1.-f));}`;
const pAct = prog(actVS, actFS);
const crowdOnly = (src) => src.replace('bool HERO=true', 'bool HERO=false');
const pCrowd = prog(crowdOnly(actVS), crowdOnly(actFS)); // the soldiers near the hero, for pCorner the others: a third less to work out
const pActS = prog(SKIN + `void main(){vec3 n,p=skin(n);gl_Position=uVP*vec4(p,1);}`, `void main(){}`);
// broken pieces: they fly, bounce once and lie still, all on the graphics chip
const SHARD = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aM;layout(location=3) in vec4 iA;layout(location=4) in vec4 iB;uniform mat4 uVP;uniform float uTT,uLife,uTwo;out vec3 vP,vN,vO;flat out vec3 vM;
void main(){float t=uTT-iA.w;vM=vec3(aM.y,fract(iB.w),smoothstep(.8,3.,t+fract(iB.w*5.3)));vO=aP;if(t<0.||t>uLife){gl_Position=vec4(2,2,2,1);vP=vN=vec3(0);return;}if(aM.x>.5&&(aM.x<1.5)!=(fract(iB.w*3.7)<.62)&&uTwo>.5){gl_Position=vec4(2,2,2,1);vP=vN=vec3(0);return;}float sc=floor(iB.w)/16.*(1.-.40*vM.z),sd=fract(iB.w),re=.13*sc,g=31.,y0=max(iA.y,re);float th=(iB.y+sqrt(iB.y*iB.y+2.*g*(y0-re)))/g,tb=max(t-th,0.),vb=.3*(g*th-iB.y),t2=2.*vb/g;
 float y=t<th?y0+iB.y*t-.5*g*t*t:re+max(0.,vb*tb-.5*g*tb*tb);y-=smoothstep(uLife-3.,uLife,t)*.5*sc;vec2 q=iA.xz+iB.xz*(min(t,th)+.16*(1.-exp(-5.*tb)));q=clamp(q,.4-uHalf,uHalf-.4);
 float r=min(t,th+t2)*(4.+sd*10.)+sd*19.;vec3 k=normalize(vec3(sin(sd*61.),.35*cos(sd*37.),cos(sd*61.)));float c=cos(r),s=sin(r);vec3 p=aP*sc,n=aN;p=p*c+cross(k,p)*s+k*dot(k,p)*(1.-c);n=n*c+cross(k,n)*s+k*dot(k,n)*(1.-c);p+=vec3(q.x,y,q.y);vP=p;vN=n;gl_Position=uVP*vec4(p,1);}`;
const pShard = prog(
  SHARD,
  LIT +
    `in vec3 vP,vN,vO;flat in vec3 vM;out vec4 o;void main(){vec3 N=normalize(vN);float g,k=fract(vM.y*7.3);vec3 b=mix(paper(vP.xz,1.,g),uLite,uNit*.75);float dark=1.-smoothstep(.42,.6,dot(N,uSun)*.5+.5),tr=k<.36?.10:k<.70?.36:.8,ta=k<.36?.95:k<.70?.12:.4;
 float d=(vM.x==7.||vM.x==13.?1.1:vM.x==11.?ta:vM.x==1.||vM.x==17.?tr:.04)+dark*.34;if(vM.x==22.){b*=mix(vec3(.80,.60,.46),vec3(.86,.66,.52),k);d=.02+dark*.30;}else if(vM.x==11.)d*=mix(.45,1.,smoothstep(.25,.45,abs(fract(vO.y*9.)-.5)));if(vM.x==12.)d=mix(d,1.1,step(mix(1.300,1.13,smoothstep(.075,-.05,vO.z))-1.2,vO.y));vec3 c=inkOn(b,d)+fire(vP,N,1.)*b*.8;// what has come to rest dries up: the piece shrinks, loses its line and breaks into flecks, so that whatever it lies on shows again (paper, planks, tiles)
 if(texture(uDet,vO.xy*.9+vO.zz*.5+vM.y).r<vM.z*.62)discard;c=mix(c,mix(uPap,c,.55),vM.z*.5);float f=mist(vP);o=vec4(mix(c,uPap,f),(.20+.12*k)*(1.-f)*(1.-.92*vM.z));}`,
);
