// ───────── the look of the Wall at sunrise (places/face-wall.js): the four lights of the plain night, backwards, and at the end more gold than there was before.
// Where the snow has gone young grass stands; the stream is open water with strokes that run, foam at its banks and the sun in it.
const dawnFlow = new Float32Array(16); // up to four floods: how far they have come, half their width, metres of their tail, how much of them is there
const dawnWater = `
 {float gs=smoothstep(.30,.85,bare)*smoothstep(.10,.55,uThaw.z+(b.a-.5)*.5),tu=texture(uDet,p*vec2(.21,.085)).r;
  // warm wet earth, then grass: a wash of young green that spreads, short strokes in it, thick where many stand together; and small white flowers
  float gz=gs*smoothstep(.42,.54,b.b*.7+textureLod(uDet,p/83.,1.).r*.3+(uThaw.z-.6)*.12);
  f.c=mix(f.c,mix(vec3(.80,.62,.40),vec3(.15,.13,.17),uNit)*(.84+.32*a.b),gs*.5);
  f.c=mix(f.c,mix(mix(vec3(.70,.74,.34),vec3(.50,.64,.29),smoothstep(.45,.62,b.b)),vec3(.13,.19,.17),uNit)*(.88+.3*a.b),gz*.72);
  f.c=mix(f.c,mix(vec3(.30,.47,.20),vec3(.07,.13,.12),uNit)*(.86+.4*a.b),max(gz,gs*.35)*smoothstep(.47,.60,tu+(b.g-.5)*.3)*.8);
  vec2 q=p*1.35,i=floor(q);float h=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);vec2 l=fract(q)-.5-(vec2(h,fract(h*37.))-.5)*.6;
  f.c=mix(f.c,mix(vec3(1.,.96,.93),vec3(.50,.55,.62),uNit),gs*step(.86,h)*smoothstep(.11,.07,length(l)));
  // the open stream, and what comes down it
  float ix=iceAt(p.y),is=iceAt(p.y+1.)-ix,open=smoothstep(uThaw.w+2.,uThaw.w-2.,abs(p.y-uThaw.x)+(a.r-.5)*6.),hw=uThaw.y,up=0.;
  for(int k=0;k<4;k++){vec4 S=uFlow[k];if(S.w<=0.)continue;float bk=S.x-p.y,in2=smoothstep(-.3,1.6,bk)*smoothstep(S.z,S.z*.35,bk)*S.w;hw=max(hw,mix(uThaw.y,S.y,in2));up=max(up,in2);}
  float di=abs(p.x-ix)/sqrt(1.+is*is)-hw-.5*sin(p.y*.31)-(b.r-.5)*1.4-(a.r-.5)*.3;
  if(hw>6.)di+=min(1.,(hw-6.)/5.)*(1.1*sin(p.y*.47+sign(p.x-ix)*1.7)+.8*sin(p.y*1.13+2.)+.9+(textureLod(uDet,p/19.,1.).r-.5)*2.4);
  if(open>.01&&di<2.2&&in1>.01){vec2 g=vec2((p.x-ix)/max(1.,hw*.4),p.y);
   float on=smoothstep(.07,-.07,di)*open,n1=texture(uDet,vec2(g.x*.085,g.y*.020-uT*(.10+.10*up))).r,n2=texture(uDet,vec2(g.x*.19+.3,g.y*.046-uT*(.19+.16*up))).b,n3=texture(uDet,vec2(g.x*.34,g.y*.085-uT*.33)).a;
   vec3 wa=mix(mix(vec3(.15,.40,.50),vec3(.030,.085,.165),uNit),mix(vec3(.38,.66,.69),vec3(.10,.22,.33),uNit),smoothstep(.44,.52,n1));
   wa=mix(wa,mix(vec3(.62,.82,.80),vec3(.17,.31,.42),uNit),smoothstep(.53,.57,n1)*.7);
   float fo=max(smoothstep(.635,.69,n2+up*.09),smoothstep(-1.1-up,-.10,di+(n3-.5)*2.2));
   wa=mix(wa,mix(vec3(.985,.985,.96),vec3(.56,.67,.77),uNit),fo*(.75+.25*up));
   // the sun lies in it
   wa+=mix(vec3(.55,.30,.08),vec3(.35,.12,.05),uNit)*uSunrise*smoothstep(.56,.64,n3)*(1.-fo);
   f.c=mix(f.c,drained(wa,p),on);f.ink=f.ink*(1.-on)+.75*smoothstep(.13,.03,abs(di))*smoothstep(.25,.5,a.g)*open;f.c*=1.-.22*open*smoothstep(1.3,.0,di)*(1.-on);
   f.hold=mix(f.hold,.5,on);}
 }`;
{
  const plain = places.wall.style,
    night = plain.skies[7];
  FACES.wall.style = {
    skies: [
      { ...night, s: 0, sun: [0.42, 0.72, -0.4], fire: 0.62, sh: 0.8 },
      { s: 40, sun: [0.42, 0.72, -0.4], paper: [0.2, 0.235, 0.36], ink: [0.035, 0.045, 0.095], lite: [0.52, 0.57, 0.7], line: [0.76, 0.8, 0.9], nit: 0.95, fire: 0.6, sh: 0.7 }, // prettier-ignore
      { s: 66, paper: [0.34, 0.33, 0.5], ink: [0.05, 0.05, 0.12], lite: [0.62, 0.62, 0.76], line: [0.6, 0.6, 0.72], near: [1.06, 0.99, 0.96], away: [0.88, 0.93, 1.06], nit: 0.78, fire: 0.52, sh: 0.3 }, // prettier-ignore
      { s: 82, paper: [0.56, 0.47, 0.6], ink: [0.06, 0.05, 0.13], lite: [0.74, 0.66, 0.76], line: [0.1, 0.07, 0.16], near: [1.12, 0.97, 0.9], away: [0.82, 0.88, 1.08], nit: 0.52, fire: 0.45, sh: 0 }, // prettier-ignore
      { s: 83, sun: [0.95, 0.17, -0.26], sh: 0 },
      { s: 104, paper: [0.83, 0.64, 0.62], ink: [0.11, 0.07, 0.14], lite: [0.96, 0.78, 0.7], tint: [0.76, 0.66, 0.86], line: [0.13, 0.07, 0.14], near: [1.13, 0.96, 0.85], away: [0.82, 0.86, 1.08], nit: 0.24, fire: 0.36, sh: 0.7 }, // prettier-ignore
      { s: 140, sun: [0.93, 0.24, -0.28], paper: [0.955, 0.775, 0.62], lite: [1, 0.87, 0.72], tint: [0.76, 0.7, 0.86], near: [1.12, 0.98, 0.85], away: [0.86, 0.88, 1.06], nit: 0.08, fire: 0.24, sh: 1 }, // prettier-ignore
      { s: 200, sun: [0.86, 0.36, -0.34], paper: [0.975, 0.86, 0.69], ink: [0.12, 0.1, 0.13], lite: [1, 0.92, 0.79], tint: [0.74, 0.75, 0.88], line: [0.13, 0.1, 0.14], near: [1.08, 1, 0.9], away: [0.9, 0.93, 1.04], nit: 0.02, fire: 0.15 }, // prettier-ignore
      { s: 330, sun: [0.76, 0.52, -0.38], paper: [0.972, 0.925, 0.82], lite: [0.98, 0.95, 0.88], tint: [0.7, 0.79, 0.93], near: [1.05, 1.01, 0.94], away: [0.93, 0.97, 1.04], nit: 0, fire: 0.1, sh: 1 }, // prettier-ignore
    ],
    snowcap: 3,
    each(C) {
      plain.each(C);
      const f = thaw.runs.filter((r) => r.on).slice(-4);
      dawnFlow.fill(0);
      f.forEach((r, k) => dawnFlow.set([min(r.z, r.to), r.w, r.great ? 60 : 26, clamp((r.z - r.from) / 6, 0, 1)], k * 4));
      C.uFlow = dawnFlow;
      C.uThaw = [thaw.from, thaw.half, thaw.melt, thaw.broken ? max(0, run - thaw.broken) * 45 : -9];
      C.uSunrise = smooth01((run - 80) / 50);
    },
    get glsl() {
      return plain.glsl + 'uniform vec4 uThaw,uFlow[4];uniform float uSunrise;';
    },
    ground: plain.ground + dawnWater,
    // no avalanche: water and floating ice
    thing: `if(vM>12.5&&vM<13.5){c=mix(vec3(.70,.88,.90),vec3(.30,.44,.60),uNit)*(.74+.40*lit+.16*(a.r-.5));d=.45*smoothstep(.46,.25,lit);}c=drained(c,P.xz);`,
  };
}
// blocks of ice ride on the front of every flood
{
  const plain = places.wall.things;
  places.wall.things = (shadow) => {
    plain(shadow);
    if (!dawnOn()) return;
    for (const r of thaw.runs) {
      if (!r.on || abs(r.z - cam.z) > 60) continue;
      for (let q = -r.w + 1, k = 0; q <= r.w - 0.9; q += 2.1, k++) {
        const z = r.z - 0.6 - 1.6 * (0.5 + 0.5 * sin(k * 2.7)) - 0.5 * abs(q) * 0.3,
          a = streamAngle(z);
        thing(wlLumps, {
          x: wlIce(z) + cos(a) * q,
          y: 0.15 + 0.22 * sin(clk * 9 + k),
          z: z - sin(a) * q,
          yaw: a,
          tilt: clk * 5 + k,
          s: 0.75 + 0.45 * abs(sin(k * 5.1)),
        });
      }
    }
  };
}
