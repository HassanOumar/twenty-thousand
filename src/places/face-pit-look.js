// ───────── the look of the Pit in the rain (places/face-pit.js): a grey evening, wet earth, water in the hollows, and the lightning.
// Water is paper that was left empty: always lighter than the earth, with an edge of ink by day and a pale one by night. Drops draw rings in it. What the next
// bolt will run through is hatched in red like every danger; sparks run through it as veins, gold from the hero's own ring, white blue from the sky.
const puddles = { t: null, data: new Uint8Array(RN * RN * 4), at: -1 };
function paintPuddles() {
  const { deep, glow: hot, redAt } = storm,
    o = puddles.data;
  for (let c = 0, k = 0; c < deep.length; c++, k += 4) {
    o[k] = clamp(128 + deep[c] * 80, 0, 255);
    o[k + 1] = hot[c] > 2 ? 0 : hot[c] * 255;
    o[k + 2] = redAt[c] * 255;
    o[k + 3] = hot[c] > 2 ? (hot[c] - 2) * 255 : 0;
  }
  puddles.t ||= tex(RN, RN, gl.RGBA8, gl.LINEAR);
  bindT(9, puddles.t);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, RN, RN, gl.RGBA, gl.UNSIGNED_BYTE, o);
}
const RAINFALL = `uniform sampler2D uWet;uniform float uRedK;
float rnd1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float sm(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(rnd1(i),rnd1(i+vec2(1,0)),f.x),mix(rnd1(i+vec2(0,1)),rnd1(i+1.),f.x),f.y);}
// rings of the drops, two sizes one over the other
float drops(vec2 p){float s=0.;for(int n=0;n<2;n++){vec2 g=p*(n==0?.72:1.25)+float(n)*3.7,i=floor(g);float d=rnd1(i+float(n)*17.),t=fract(uT*(.75+.5*d)+d*9.);vec2 f=g-i-.5-(vec2(rnd1(i+3.+floor(uT*(.75+.5*d)+d*9.)),rnd1(i+8.))-.5)*.4;
 float l=length(f),px=length(fwidth(p))*.9;s=max(s,smoothstep(.030+px,.0,abs(l-t*.44))*(1.-t)*step(.3,d));}return s;}
`;
const pitRainGround = `
 vec4 wt=texture(uWet,(p+64.)/128.);float dp=(wt.r-.502)*3.2+(a.r-.5)*.10+(b.g-.5)*.10,wat=smoothstep(-.012,.022,dp),shore=smoothstep(.20,.0,abs(dp))*(1.-wat);
 // the earth drinks: darker towards the water, and streaks where it runs
 f.c*=mix(vec3(1),mix(vec3(.80,.80,.82),vec3(.74,.78,.86),uNit),.45+.55*smoothstep(-.55,-.02,dp));f.ink+=shore*.30*(1.-.6*uNit);
 if(wat>0.){float ripple=drops(p),deepK=smoothstep(.0,.75,dp),wave=sm(p*vec2(.55,1.5)+vec2(uT*.10,uT*.05))-.5;
  vec3 sky=mix(mix(uPap,vec3(.86,.90,.90),.72)*1.05,vec3(.33,.44,.56),uNit),dark=mix(vec3(.40,.45,.49),vec3(.085,.135,.205),uNit);
  // it holds the sky in long strokes, darker where it is deep
  float br=smoothstep(.40,.62,texture(uDet,vec2(p.x*.045+.2,p.y*.19)+wave*.03).b*.6+w.r*.4+wave*.25);vec3 c=mix(dark,sky,clamp(.74-.40*deepK+.42*(br-.4),0.,1.));
  c=mix(c,sky*1.12+.04,ripple*.85);c=mix(c,mix(uInk,vec3(.72,.80,.84),uNit),smoothstep(.085,.045,abs(dp-.055)+(a.b-.5)*.05)*mix(.62,.55,uNit));
  vec3 P=vec3(p.x+wave*.8,0.,p.y-1.2);c+=fire(P,vec3(0,1,0),1.)*.55;
  if(wt.g+wt.a>.004){float vein=0.;for(int n=0;n<2;n++){vec2 q=p*(n==0?.55:1.3)+vec2(0.,float(n)*4.);vein=max(vein,smoothstep(.10,.0,abs(sm(q+vec2(sm(q*1.7+2.),sm(q*1.7+9.)))-.5))*(n==0?1.:.6));}
  c=mix(c,c*vec3(.9,.62,.4),wt.g*.4)+vec3(3.1,1.55,.36)*wt.g*(.12+vein);c+=vec3(1.5,2.1,2.9)*wt.a*(.12+vein);}
  // the next bolt will run through here
  float red=wt.b*uRedK;if(red>0.){float ht=smoothstep(.62,.80,abs(fract((p.x+p.y)*.42+(a.r-.5)*.10)-.5)*2.);c=mix(c,mix(vec3(.80,.10,.07),vec3(.95,.16,.10),uNit),red*(.22+.55*ht));c=mix(c,vec3(.86,.08,.06),red*smoothstep(.13,.06,abs(dp-.07)));}
  f.c=mix(f.c,c,wat);f.ink*=1.-wat;f.hold=mix(f.hold,.45,wat);}`;
{
  const plain = places.pit.style;
  FACES.pit.style = {
    glsl: DRAIN + RAINFALL,
    ground: plain.ground.replace('f.c=drained(f.c,p);', pitRainGround + '\n f.c=drained(f.c,p);'),
    clay: [0.6, 0.43, 0.34], // wet
    each(C) {
      C.uDrain = fading.now();
      if (rainOn() && abs(drawT - puddles.at) > 0.03) {
        paintPuddles();
        puddles.at = drawT;
      }
      puddles.t ||= tex(RN, RN, gl.RGBA8, gl.LINEAR);
      bindT(9, puddles.t);
      C.uWet = 9;
      C.uRedK = storm.bolt ? clamp(storm.bolt.o.t / 0.5, 0, 1) * (0.72 + 0.28 * sin(clk * 9)) : 0;
    },
    skies: [
      // clouds hang low: no hard shadow, everything between grey and violet. Then the night, blue and cold
      { s: 0, sun: [-0.62, 0.74, 0.26], paper: [0.7, 0.665, 0.61], ink: [0.075, 0.075, 0.085], lite: [0.74, 0.7, 0.64], tint: [0.7, 0.72, 0.8], line: [0.05, 0.045, 0.055], near: [1.02, 1, 0.97], away: [0.94, 0.97, 1.04], nit: 0.06, fire: 0.24, sh: 0.42 }, // prettier-ignore
      { s: 55, paper: [0.6, 0.575, 0.56], lite: [0.66, 0.62, 0.6], tint: [0.66, 0.68, 0.8], near: [1.04, 1, 0.94], away: [0.9, 0.95, 1.06], nit: 0.16, fire: 0.32 }, // prettier-ignore
      { s: 88, paper: [0.46, 0.43, 0.46], ink: [0.06, 0.05, 0.085], lite: [0.6, 0.55, 0.57], line: [0.06, 0.035, 0.07], near: [1.08, 0.98, 0.86], away: [0.8, 0.88, 1.08], nit: 0.36, fire: 0.42, sh: 0.3 }, // prettier-ignore
      { s: 104, sun: [0.42, 0.72, -0.4], paper: [0.3, 0.3, 0.37], ink: [0.045, 0.042, 0.08], lite: [0.5, 0.5, 0.57], line: [0.12, 0.09, 0.11], nit: 0.68, fire: 0.52, sh: 0.25 }, // prettier-ignore
      { s: 118, paper: [0.15, 0.175, 0.255], ink: [0.028, 0.034, 0.066], lite: [0.41, 0.46, 0.55], tint: [0.58, 0.63, 0.76], line: [0.66, 0.58, 0.42], near: [1.04, 1.02, 1], away: [0.9, 0.95, 1.05], nit: 0.93, fire: 0.6 }, // prettier-ignore
      { s: 132, paper: [0.105, 0.132, 0.205], ink: [0.022, 0.029, 0.06], lite: [0.37, 0.43, 0.53], line: [0.8, 0.68, 0.42], nit: 1, fire: 0.62, sh: 0.4 }, // prettier-ignore
    ],
    morning: plain.morning,
  };
}

// ── lightning: a stroke of the brush from the clouds to the ground, with three branches. Before it, a thin thread that trembles over the red circle
const boltShow = { p: null, v: null, l: [] };
on('bolt', (b) => {
  if (b.at !== 'strikes') return;
  boltShow.l.push({ x: b.x, y: max(0, b.y - 2), z: b.z, t: 0, sd: R() * 90 });
  if (boltShow.l.length > 3) boltShow.l.shift();
});
on('reset', () => (boltShow.l = []));
on('step', (dt) => {
  if (boltShow.l.length) for (const b of boltShow.l) b.t += dt;
  while (boltShow.l[0]?.t > 0.55) boltShow.l.shift();
});
on('lights', () => {
  for (const b of boltShow.l) {
    const k = max(0, 1 - b.t / 0.42);
    light(b.x, b.z, 30, 9, 3.4 * k, 4.3 * k, 6 * k, 0.4);
  }
});
const BOLT_PAINT = [
  `uniform mat4 uVP;uniform vec3 uEye,uAt;uniform vec4 uHow;out vec2 q;flat out float br;float h(float n){return fract(sin(n*12.9898+uHow.x)*43758.5453)*2.-1.;}
// uHow = number of this bolt, half width, 0 the thread to 1 the bolt, how much of it is left. Instance 0 is the stem, 1 to 4 branches
vec3 stem(float k){float t=k/26.,w=mix(.25,1.,uHow.z);vec3 o=vec3(h(floor(k/4.)+3.)*1.6+h(k+.5)*.75,0.,h(floor(k/4.)+40.)*.8+h(k+60.)*.4)*min(1.,t*5.)*w;return vec3(uAt.x+1.6*t,uAt.y+30.*t,uAt.z-5.*t)+o*(1.+t);}
void main(){int k=gl_VertexID>>1;br=float(gl_InstanceID);float n=float(k),s=float(gl_VertexID&1)*2.-1.,w=uHow.y;vec3 a,b;
 if(gl_InstanceID==0){a=stem(n);b=stem(n+1.);w*=(.62+.5*n/26.)*(.62+.6*abs(h(n+7.)));}
 else{float r=4.+5.*br+h(br*7.),e=n/26.;vec3 o=stem(r),d=vec3(h(br*3.)>0.?1.:-1.,-.55-.3*h(br*5.),h(br*11.)*.5)*(5.+3.*h(br*13.));
  a=o+d*e+vec3(h(floor(n/3.)+br*9.)*.7,h(n+br*31.)*.3,0.)*min(1.,e*6.);b=o+d*(e+.04)+vec3(h(floor((n+1.)/3.)+br*9.)*.7,h(n+1.+br*31.)*.3,0.)*min(1.,e*6.);w*=.55*(1.-e);}
 q=vec2(s,n/26.);vec3 X=normalize(cross(b-a+vec3(1e-4),uEye-a));gl_Position=uVP*vec4(a+X*s*w,1);}`,
  `uniform vec4 uHow;uniform vec3 uInk;uniform float uNit;in vec2 q;flat in float br;out vec4 o;void main(){float d=abs(q.x),core=smoothstep(.42,.22,d),a=smoothstep(1.,.8,d)*uHow.w;
 // light in the middle, by day held by a stroke of ink on both sides
 vec3 c=mix(mix(uInk,vec3(.32,.46,.86),uNit),vec3(1.6,1.75,1.9),core);a*=mix(1.,max(core,.55*(1.-d)),uNit);if(uHow.z<.5)a*=smoothstep(1.,.35,q.y);o=vec4(c*a,a*mix(1.,.5,uNit*(1.-core)));}`,
];
boltShow.make = FACES.pit.ready = () => (boltShow.p ||= prog(...BOLT_PAINT));
on('drawClear', (C) => {
  if (!rainOn()) return;
  const soon = storm.bolt && storm.bolt.o.t > 0.25 ? storm.bolt : null;
  if (boltShow.v && !soon && !boltShow.l.length) return;
  const first = !boltShow.v; // drawn once at the beginning, so that nothing has to be built in the middle of the fight
  boltShow.make();
  boltShow.v ||= gl.createVertexArray();
  gl.bindVertexArray(boltShow.v);
  const u = { uVP: C.uVP, uEye: C.uEye, uInk: C.uInk, uNit: C.uNit };
  if (soon) {
    const k = soon.o.t / soon.o.dur;
    boltShow.p.use({
      ...u,
      uAt: [soon.x, max(0.2, soon.y - 2), soon.z],
      uHow: [floor(clk * 14) * 3.7, 0.05 + 0.05 * k, 0, (0.25 + 0.6 * k) * (0.6 + 0.4 * sin(clk * 40))],
    });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 52, 1);
  }
  for (const b of first ? [{ x: hero.x, z: hero.z, sd: 1, t: 9 }] : boltShow.l) {
    // it stands, goes pale, comes once more, thinner
    const k = b.t < 0.14 ? 1 : b.t < 0.2 ? 0.35 : max(0, 0.85 - (b.t - 0.2) / 0.4);
    boltShow.p.use({ ...u, uAt: [b.x, 0.1, b.z], uHow: [b.sd + (b.t > 0.2 ? 5 : 0), b.t < 0.14 ? 0.42 : 0.26, 1, k] });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 52, 5);
  }
});
