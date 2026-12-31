// ───────── the look of the Hall in full colour (places/face-palace.js): the map on the floor is painted. A blue sea with waves that run, green land with
// blossom and autumn in it, rivers of quicksilver, the Emperor's way in violet; the moon lies on it like on water. Red pillars, sleepers of pale porcelain.
const hueRun = new Float32Array(24); // up to six fronts: place, how wide, how much
{
  const plain = places.palace.style,
    HOOK = ' f.c+=sky*(.42+.45*hole)*(1.-.6*solid)*in1;';
  if (!plain.ground.includes(HOOK)) console.warn('places/face-palace-look.js: the floor of the hall has changed');
  FACES.palace.style = {
    skies: [
      { s: 0, sun: [0.42, 0.72, -0.4], paper: [0.055, 0.075, 0.16], ink: [0.03, 0.03, 0.085], lite: [1, 0.94, 0.84], tint: [0.62, 0.66, 0.86], line: [1, 0.86, 0.52], nit: 1, fire: 0.5, sh: 0.8 }, // prettier-ignore
      { s: 200, paper: [0.07, 0.07, 0.17], lite: [1, 0.92, 0.82], fire: 0.6 },
    ],
    robes: [
      [0.2, 0.58, 1.35],
      [0.12, 1.02, 0.6],
      [1.35, 0.9, 0.22],
    ],
    // who sleeps is pale porcelain, who wakes fills with colour
    clay: [0.98, 1.1, 1.26],
    asleep: 1.92,
    mats: [[0.42, 0.06, 0.05, 0.7], ...plain.mats.slice(1)],
    each(C) {
      plain.each(C);
      C.uDark = 0.12;
      crowdLook.gild.set([1.15, 0.84, 0.32, 0.8]);
      crowdLook.eyes[3] = 0;
      hueRun.fill(0);
      hue.runs
        .filter((r) => r.on && r.x !== undefined)
        .slice(-6)
        .forEach((r, k) => hueRun.set([r.x, r.z, r.w * 0.9, 1], k * 4));
      C.uHueRun = hueRun;
      C.uMoon = [hue.moon.x, hue.moon.z, hue.moon.r];
    },
    get glsl() {
      return plain.glsl.replace('MAP false', 'MAP true') + 'uniform vec4 uHueRun[6];uniform vec3 uMoon;';
    },
    ground: plain.ground.replace(
      HOOK,
      `
 {float n=land(p),ri=river(p),co=coast(p,n),ow=smoothstep(-.06,.06,way)*smoothstep(12.95,13.05,R),nn=textureLod(uDet,p/37.,1.).b*.65+b.r*.35;
  vec2 gr=vec2(river(p+vec2(.1,0))-ri,river(p+vec2(0,.1))-ri)*10.;float sl=max(length(gr),1e-3),rd=.85*abs(ri)/sl;
  // the sea: deep blue to turquoise, waves that run, foam at the coast
  vec3 se=mix(vec3(.018,.085,.27),vec3(.03,.36,.47),smoothstep(-1.7,-.05,n+(nn-.5)*1.3));
  se=mix(se,vec3(.42,.78,.82),.62*scales(p+vec2(uT*.45,.12*sin(uT*.6)),m)*smoothstep(-1.7,-.2,n+(b.b-.5)*.8)*far);
  se=mix(se,vec3(.80,.94,.90),smoothstep(.75,.30,co+.18*sin(uT*1.1+p.x*.6+p.y*.4))*(n<0.?1.:0.)*.8);
  // the land: washes of green, blossom and autumn that run into each other
  vec3 la=mix(vec3(.035,.25,.21),vec3(.19,.42,.17),smoothstep(.40,.60,nn));
  la=mix(la,vec3(.62,.25,.38),smoothstep(.55,.64,textureLod(uDet,p/61.+.31,1.).r*.8+a.b*.2)*.85);
  la=mix(la,vec3(.62,.43,.12),smoothstep(.56,.65,textureLod(uDet,p/71.+.67,1.).g*.8+a.r*.2)*.8);
  la*=.86+.32*a.b;
  vec3 k3=mix(mix(vec3(.115,.045,.19),vec3(.17,.07,.25),nn),n<0.?se:la,ow)*(.70+.42*L);
  // quicksilver
  float hw=.95+.30*sin(p.x*.21+p.y*.17)+(b.r-.5)*.5,up=0.;
  for(int k=0;k<6;k++){vec4 S=uHueRun[k];if(S.w<=0.)continue;float e=length(p-S.xy);up=max(up,smoothstep(9.,1.,e));hw=max(hw,mix(.9,S.z,smoothstep(9.,2.,e)));}
  float on=smoothstep(hw+.10+m,hw-.10-m,rd)*smoothstep(-.03,.05,n);
  if(rd<hw+1.&&n>-.05){vec2 dr=vec2(-gr.y,gr.x)/sl;float h1=fract(uT*.42),h2=fract(h1+.5);
   float fl=mix(texture(uDet,(p-dr*h1*3.6)*vec2(.15)).r,texture(uDet,(p-dr*h2*3.6)*vec2(.15)+.37).r,abs(h1*2.-1.));
   vec3 wa=mix(vec3(.26,.44,.62),vec3(.60,.76,.86),smoothstep(.42,.50,fl));wa=mix(wa,vec3(.97,1.,1.),max(smoothstep(.53,.58,fl),up*.75));
   k3*=1.-.45*smoothstep(hw+.55,hw,rd)*(1.-on);k3=mix(k3,wa,on);solid=max(solid,on);add*=1.-on;}
  // the moon
  float md=length(p-uMoon.xy)-uMoon.z+(b.r-.5)*.35;
  if(md<9.){vec2 q=(p-uMoon.xy)/uMoon.z;float cr=smoothstep(.54,.60,textureLod(uDet,q*.11+.21,1.).b)*.55;
   vec3 mc=mix(vec3(1.02,.99,.86),vec3(.80,.83,.84),cr)*(1.-.22*smoothstep(-1.3,-.1,md));mc=mix(mc,vec3(.62,.60,.52),smoothstep(.14,.04,abs(md+.55)));float mo=smoothstep(.12,-.12,md);
   k3+=vec3(.42,.44,.36)*exp(-max(md,0.)*.55)*(1.-mo);k3=mix(k3,mc,mo*.96);add*=1.-.75*mo;solid=max(solid,mo);}
  f.c=mix(f.c,k3,in1*.97);}
${HOOK}`,
    ),
  };
}
on('lights', () => {
  if (!hueOn()) return;
  const m = hue.moon;
  light(m.x, m.z, m.r + 7, 5, 1.5, 1.55, 1.35, 0);
  for (const r of hue.runs) if (r.on && r.x !== undefined) light(r.x, r.z, 12, 3, 1.4, 1.7, 2, 0);
});
