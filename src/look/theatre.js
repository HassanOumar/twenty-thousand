// ───────── two short moments, painted by the last pass over the picture that is there anyway. Neither ever holds up the player.
// A night begins: empty paper with the hero alone on it; a brush paints the place in broad strokes, colour runs into it, the army is stamped into it rank by rank.
// The night runs already below it; whoever starts to walk makes the brush hurry.
// The hero falls: all colour leaves the picture, only the ink drawing stays, and the red runs out into the paper as a flower.
const THEATRE = `uniform vec4 uOpening,uFallen;uniform vec3 uPen;
vec3 theatre(vec3 q,vec2 g,vec4 n,vec4 n2){if(uOpening.x<=0.&&uFallen.x<=0.)return q;
 float L=dot(q,vec3(.3,.55,.15)),P=dot(uPap,vec3(.3,.55,.15)),I=dot(uPen,vec3(.3,.55,.15));
 vec3 sheet=uPap*(1.+(n.b-.5)*.14+(n2.b-.5)*.08),mono=mix(sheet,uPen,smoothstep(.04,1.,(L-P)/(I-P+1e-4))*.86);
 if(uOpening.x>0.){vec2 d=g-uOpening.yz;float t=uOpening.x,keep=smoothstep(3.4,1.5,length((g-uHero.xz+vec2(0,uOpening.w))*vec2(1.,1./(1.+.35*uOpening.w)))+(n.r-.5)*1.6);
  // broad strokes over the ground, from far to near, to and fro
  vec2 s=vec2(d.x+d.y*.16,d.y-d.x*.05+(n2.r-.5)*5.);float row=floor(s.y/12.)+4.,way=mod(row,2.)*2.-1.,hair=texture(uDet,vec2(s.x*.006+row*.37,s.y*.21)).r;
  float ink=smoothstep(0.,9.,(t-.08-max(row,0.)*.12)*220.-62.-s.x*way+(hair-.5)*46.);
  // colour runs into it from where the hero stands
  float r=length(d)+(n2.r-.5)*20.+(n.r-.5)*7.,R=max(t-.75,0.)*30.+max(t-1.2,0.)*60.,wet=smoothstep(0.,4.,R-r),rim=exp(-(R-r-1.5)*(R-r-1.5)*.12)*step(.001,R);
  vec3 c=mix(mono,q,wet)*(1.-.22*rim*(1.-uNit));return mix(mix(sheet,c,ink),q,keep);}
 vec2 d=g-uFallen.yz;float t=uFallen.x,l=length(d),out1=smoothstep(0.,7.,t*t*95.+t*16.-l+(n2.r-.5)*16.+(n.r-.5)*6.);q=mix(q,mix(sheet,mono,.80),out1);
 // the flower: five petals, blooms where the water stood, a dark rim, drops around it. Beside it the straw hat.
 float a=atan(d.y,d.x),grow=1.-exp(-t*1.25);vec2 dir=vec2(cos(a),sin(a));vec4 wet=texture(uDet,g*.045+uFallen.w),spot=texture(uDet,g*.16+uFallen.w*.7);
 float lobe=texture(uDet,dir*.13+uFallen.w).r,vein=texture(uDet,vec2(a*1.9,l*.05+uFallen.w)).b;
 float R=grow*(2.5+2.3*pow(abs(cos(a*2.5+uFallen.w)),.7)+4.2*(lobe-.45)),e=R-l+(wet.r-.5)*2.6*grow+(n.b-.5)*1.5+(vein-.5)*1.6*smoothstep(.5,2.5,l);
 float body=smoothstep(0.,.22,e),rim=body*exp(-e*e*7.),drops=smoothstep(.72,.76,spot.r)*smoothstep(R+4.5,R+1.,l)*smoothstep(.15,.5,t)*(1.-body);
 float pool=clamp(.30+1.5*(wet.b-.45)+.9*(spot.b-.45)+.5*(n.b-.5)+.75*exp(-l*l*.28)+.8*rim,0.,1.),ink=clamp((L-P)/(I-P+1e-4),0.,1.);
 vec3 red=mix(vec3(.95,.44,.27),vec3(.75,.10,.05),smoothstep(.12,.95,pool))*mix(1.-.5*ink,1.12,uNit);q=mix(q,red,max(body*(.72+.27*pool),drops*.85)*smoothstep(0.,.2,t));
 vec2 H=d-vec2(cos(uFallen.w),.55*sin(uFallen.w)+.5)*2.3;float h=length(H),on=smoothstep(.35,.5,t),size=.78+1.4*(1.-smoothstep(.35,.62,t)),k=h/size;
 q*=1.-.45*on*smoothstep(1.5,.7,length(H-vec2(.18,.16))/size)*(1.-uNit*.5);
 vec3 straw=vec3(.90,.73,.42)*(.80+.24*smoothstep(-.6,.6,-(H.x+H.y)/size)+.12*sin(k*26.)*smoothstep(1.,.3,k))*(.92+.12*sin(atan(H.y,H.x)*34.));straw=mix(straw,vec3(.13,.09,.07),max(smoothstep(.90,.97,k),smoothstep(.05,.0,abs(k-.40))*.7));
 return mix(q,straw,on*smoothstep(1.03,.99,k));}`;
// for the figures: uStamp.x = time since the first stamp (0: everybody is there), y = half the size of the place. A block of soldiers comes down row by row.
const STAMP = `uniform vec2 uStamp;float stamped(vec2 p,vec2 h){vec2 b=(p+uStamp.y-2.)/vec2(10.4,10.6),c=(floor(b)+.5)*vec2(10.4,10.6)-uStamp.y+2.;
 float late=max(length(c-h)-12.,0.)*.026+fract(sin(dot(floor(b),vec2(12.99,78.23)))*43758.5)*.16+fract(b.y)*.20;return clamp((uStamp.x-late)/.13,0.,1.);}`;

const theatre = (() => {
  const LEN = 2.7, // seconds until the last block of the army stands
    STAMPS = 0.8; // the first one
  const open = new Float32Array(4),
    fell = new Float32Array(4),
    stamp = new Float32Array(2);
  let t = -1, // of the beginning; -1: none
    f = -1, // of the fall
    way = 1, // how fast the flower opens; below 0 it closes again, because he stands up ('Strong heart')
    was = 0,
    pen = [0, 0, 0],
    beat = 0;
  const me = {
    stamp, // for the shadows (look/draw.js)
    start() {
      t = 0;
      beat = 0;
      open.set([0, hero.x, hero.z, 0]);
    },
    fall() {
      f = 0;
      way = 1;
      hurtFx = 0; // red is only the flower now
      fell.set([0, hero.x, hero.z, R() * 6]);
    },
    stop() {
      t = f = -1;
    },
    get on() {
      return t >= 0;
    },
  };
  on('reset', me.stop);
  // after the scenes of the tale (story/when.js): they come out of their own hole in the paper
  on('begin', () => hasScreen && !stage.said && !stage.on && me.start(), 50);
  on('fall', () => hasScreen && !botOn && me.fall());
  on('lastbeat', () => {
    if (!hasScreen || botOn) return;
    me.fall();
    way = 1.35;
  });
  on('again', () => f >= 0 && (way = -4));
  function go(dt) {
    if (t >= 0) {
      t += dt * (t > 0.2 && (hypot(hero.vx, hero.vz) > 1 || hero.dash > 0) ? 2.4 : 1);
      if (beat < 5 && t > STAMPS + beat * 0.3) snd.play('stamp', { x: hero.x, v: 0.5 - beat++ * 0.06, r: 2 });
      if (t > LEN + 0.6) t = -1;
    }
    if (f >= 0) {
      f += dt * way;
      if (way < 0) f = f > 0.02 ? min(f, 0.9) : -1;
    }
  }
  on('uniforms', (C) => {
    go(clamp(drawT - was, 0, 0.1));
    was = drawT;
    open[3] = 1.05 / Math.tan(cam.p); // how far behind their feet the hero reaches on the sheet
    open[0] = t < 0 || t > LEN ? 0 : max(t, 1e-3);
    fell[0] = max(f, 0);
    stamp[0] = t < 0 ? 0 : max(t - STAMPS, 1e-3);
    stamp[1] = HALF;
    if (open[0] || fell[0]) {
      // what the ink drawing is done with: the lines of the place, or its ink where the lines are pale (cut paper)
      const S = day(),
        l = (c) => c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15;
      pen = abs(l(S.line) - l(S.paper)) > 0.3 ? S.line : S.ink;
    }
    pPost.use({ uOpening: open, uFallen: fell, uPen: pen });
    C.uStamp = stamp;
  });
  return me;
})();
