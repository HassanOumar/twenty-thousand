// ───────── the look of the frozen Harbour (places/face-harbour.js): a winter print. The sea is one white and blue sheet with its waves frozen into it, cut into
// plates by thin cracks; where a plate has gone the water is as dark as ink. Snow on the roofs, on the ships and on the shoulders of the soldiers.
const iceMap = { t: null, data: new Uint8Array(192 * 192 * 4), was: '' };
// how open each plate is, written round its middle: the shader looks there
function paintIce() {
  const now = frost.open.map((p) => p.x.toFixed(0) + ',' + p.z.toFixed(0) + ':' + ((iceOpen(p) * 60) | 0)).join();
  if (now === iceMap.was && iceMap.t) return bindT(13, iceMap.t);
  iceMap.was = now;
  const d = iceMap.data;
  d.fill(0);
  for (const p of frost.open)
    for (let q = -1; q < 2; q++)
      for (let k = -1; k < 2; k++) d[clampCell(clamp(p.x + k, 1 - HALF, HALF - 1), clamp(p.z + q, 1 - HALF, HALF - 1)) * 4] = 255 * iceOpen(p);
  iceMap.t ||= tex(192, 192, gl.RGBA8, gl.LINEAR);
  bindT(13, iceMap.t);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 192, 192, gl.RGBA, gl.UNSIGNED_BYTE, d);
}
// it breaks in a quarter of a second and grows back from the edge in the last three
const iceOpen = (p) => clamp((p.full - p.open) * 4, 0, 1) * clamp(p.open / 3, 0, 1) ** 0.6;
const iceGround = `
 if(pier<.5&&p.y<34.){
  vec2 pw=p+(vec2(a.r,a.b)-.5)*.35,gi=floor(p/7.),mm=vec2(0);float d1=1e9,d2=1e9;
  for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 q=gi+vec2(i,j),m=(q+.5+.36*(2.*vec2(fract(q.x*.754877666+q.y*.569840291),fract(q.x*.381966011+q.y*.236067977+.5))-1.))*7.;float e=length(pw-m);if(e<d1){d2=d1;d1=e;mm=m;}else d2=min(d2,e);}
  float ed=(d2-d1)*.5,op=texture(uIceM,gm(mm)).r,id=fract(mm.x*.371+mm.y*.713),lim=34.-p.y;
  // the waves of the summer stand still in it: rows of claws, white in blue green
  float wy=p.y+.75*sin(p.x*.23+.8)+.45*sin(p.x*.51+2.),pr=wy/6.4,wn=floor(pr),e2=(1.-fract(pr))*6.4,cr=step(.5,claws(vec2(p.x*.62+wn*11.3,(e2-1.25)*.62),wn))*step(e2,2.6),n1=textureLod(uDet,p/43.+.2,2.).b*.7+b.r*.3;
  vec3 ic=mix(mix(vec3(.60,.80,.84),vec3(.13,.25,.40),uNit),mix(vec3(.80,.90,.91),vec3(.24,.38,.53),uNit),smoothstep(.36,.60,n1+(id-.5)*.22));
  float bd=abs(fract(e2*.62+.10*sin(p.x*.9+wn*2.))-.5);ic*=1.-.075*smoothstep(.36,.40,bd)*smoothstep(5.2,2.,e2);
  ic=mix(ic,mix(vec3(.93,.965,.96),vec3(.42,.55,.68),uNit),max(cr,step(e2,.3))*.75);
  // long scratches of the wind, and snow that lies in drifts
  float sc=smoothstep(.72,.76,texture(uDet,vec2(p.x*.030+p.y*.013,p.y*.21-p.x*.05)).r+.05*id);ic=mix(ic,mix(vec3(.96,.98,.98),vec3(.48,.60,.72),uNit),sc*.55);
  float sn=smoothstep(.50,.57,textureLod(uDet,p*vec2(.021,.034)+.6,1.).r*.8+a.b*.2+.10*smoothstep(4.,0.,lim));ic=mix(ic,mix(vec3(.965,.965,.95),vec3(.40,.49,.63),uNit),sn*.93);
  // the cracks: a dark line, a light rim beside it
  float ck=smoothstep(.085,.035,ed),rim=smoothstep(.34,.12,ed)*(1.-ck);ic=mix(ic,mix(vec3(.985,.99,.98),vec3(.55,.68,.80),uNit),rim*.55);ic=mix(ic,mix(vec3(.13,.34,.47),vec3(.02,.06,.14),uNit),ck*(.80-.35*sn));
  f.key=.35;f.hold=.6;f.ink=.38*shade;
  if(op>.02){ // the hole: water as dark as ink, broken ice at its edge
   float w=ed-(1.-op)*3.2-.16-(b.b-.5)*.35,on=smoothstep(-.03,.03,w),n2=texture(uDet,vec2(p.x*.07+uT*.02,p.y*.17-uT*.03)).b;
   vec3 wa=mix(mix(vec3(.050,.165,.300),vec3(.012,.035,.090),uNit),mix(vec3(.13,.33,.47),vec3(.05,.12,.22),uNit),smoothstep(.52,.58,n2));
   vec2 fl=p*.62+vec2(.05*sin(uT*.8+p.y),.05*cos(uT*.7+p.x)),fi=floor(fl);float fh=fract(sin(dot(fi,vec2(12.9,78.2)))*43758.5);vec2 fq=abs(fract(fl)-.5-(vec2(fh,fract(fh*37.))-.5)*.4);wa=mix(wa,mix(vec3(.88,.94,.95),vec3(.36,.48,.62),uNit),step(.50,fh)*step(fq.x+fq.y*1.3,.13+.17*fract(fh*7.)));
   wa=mix(wa,mix(vec3(.97,.985,.97),vec3(.55,.68,.80),uNit),smoothstep(.22,.12,w));
   ic=mix(ic,wa,on);f.ink=mix(f.ink+.9*smoothstep(-.14,-.02,w),0.,on);f.key=mix(f.key,.5,on);f.hold=mix(f.hold,0.,on);}
  // far out it ends in broken plates, and behind them lies the open sea
  float br=p.y+97.7-4.2*fract(id*7.3)-.9*(a.r+b.b-1.);if(br<.35){float on=smoothstep(.10,-.02,br);ic=mix(ic,mix(vec3(.97,.985,.97),vec3(.55,.68,.80),uNit),.8*smoothstep(.35,.1,br));ic=mix(ic,mix(vec3(.085,.215,.385),vec3(.045,.10,.215),uNit)*(.80-.22*step(.5,fract(p.y*.43+.35*sin(p.x*.6)))),on);f.ink=mix(f.ink,0.,on);f.key=mix(f.key,.5,on);f.hold=mix(f.hold,0.,on);}
  // the moon lies on it
  if(uNit>.02){vec3 r=normalize(vec3(p.x,0.,p.y)-uEye);r.y=-r.y;float mo=smoothstep(.975,.998,dot(r,normalize(vec3(.17,.80,-.52))));ic+=vec3(.20,.22,.20)*mo*uNit*(.4+.6*step(.5,n1+.1));}
  f.c=drained(ic,p);}`;
{
  const plain = places.harbour.style;
  FACES.harbour.style = {
    skies: [
      { s: 0, sun: [-0.8, 0.5, 0.42], paper: [0.92, 0.925, 0.91], ink: [0.06, 0.14, 0.27], lite: [0.95, 0.95, 0.94], tint: [0.66, 0.76, 0.9], line: [0.045, 0.07, 0.14], near: [1.02, 1, 0.97], away: [0.92, 0.97, 1.05], nit: 0, fire: 0.1, sh: 1 }, // prettier-ignore
      { s: 50, sun: [-0.88, 0.32, 0.32], paper: [0.95, 0.875, 0.81], tint: [0.7, 0.72, 0.88], near: [1.05, 0.99, 0.93], away: [0.9, 0.94, 1.06], nit: 0.05, fire: 0.18 }, // prettier-ignore
      { s: 80, sun: [-0.93, 0.22, 0.28], paper: [0.8, 0.66, 0.7], ink: [0.06, 0.08, 0.2], lite: [0.87, 0.75, 0.78], tint: [0.68, 0.66, 0.88], line: [0.05, 0.05, 0.13], near: [1.1, 0.97, 0.9], away: [0.82, 0.87, 1.08], nit: 0.3, fire: 0.34, sh: 0.5 }, // prettier-ignore
      { s: 98, paper: [0.42, 0.42, 0.6], ink: [0.04, 0.06, 0.16], lite: [0.64, 0.66, 0.78], line: [0.07, 0.08, 0.17], nit: 0.65, fire: 0.46, sh: 0 }, // prettier-ignore
      { s: 99, sun: [0.42, 0.72, -0.4], sh: 0 },
      { s: 122, paper: [0.13, 0.2, 0.34], ink: [0.02, 0.04, 0.1], lite: [0.5, 0.6, 0.72], tint: [0.55, 0.66, 0.82], line: [0.7, 0.78, 0.86], near: [1.03, 1, 0.95], away: [0.94, 0.98, 1.05], nit: 1, fire: 0.62, sh: 0.8 }, // prettier-ignore
    ],
    snowcap: 8,
    each(C) {
      plain.each(C);
      C.uSea = [-300, 0, 0, -300]; // no open water, and sand under the ice that nobody sees
      paintIce();
      C.uIceM = 13;
    },
    get glsl() {
      return plain.glsl + 'uniform sampler2D uIceM;';
    },
    ground: plain.ground + iceGround,
    // snow lies on whatever looks up
    wall: `${plain.wall}{float sn=smoothstep(.40,.74,N.y+(b.r-.5)*.5+(a.g-.5)*.2)*step(.7,P.y);f.c=mix(f.c,drained(mix(vec3(.955,.965,.965),vec3(.40,.50,.65),uNit),P.xz),sn*.94);f.ink*=1.-.85*sn;}`,
    thing: `${plain.thing}{float sn=smoothstep(.45,.8,N.y+(b.r-.5)*.5)*step(.5,P.y);c=mix(c,drained(mix(vec3(.955,.965,.965),vec3(.40,.50,.65),uNit),P.xz)*(.80+.25*lit),sn*.9);}`,
  };
}
