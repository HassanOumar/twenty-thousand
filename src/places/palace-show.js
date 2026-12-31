// ───────── the great moment of the Hall of Pearls: one sees all of them
// The lamps go out. Then the light runs from the hero to the end of the hall, from lamp to lamp; the camera rises with it and looks along the
// ranks. Rivers of silver and the pearls of the ceiling begin to glow. Silence, and in it every head turns. Then all of them stamp, once.
// Times in real seconds. From the second time on it is shorter.
const plTIMES = [
    { light: 1.3, hush: 5.5, turn: 6.9, stamp: 8.6, home: 9.9, end: 11.6 },
    { light: 0.7, hush: 3.6, turn: 4.3, stamp: 5.2, home: 6, end: 7.4 },
  ],
  plSLOW = 0.12; // how fast time runs meanwhile
let plAt = plTIMES[0]; // the times of this show
// the second of the show for this picture: steps are rare while time is slow
const plNow = () => (pl.T < 0 ? null : pl.T + clamp(acc, 0, 1 / 60) / max(plSLOW, slow));
// how far the light has come at second T
function plReach(T) {
  const q = clamp((T - plAt.light) / (plAt.hush - plAt.light - 0.2), 0, 1);
  return pl.far * (0.35 * q + 0.65 * q * q);
}
function plGreat() {
  if (state !== 'play' || pl.T >= 0 || pl.stage > 2) return;
  const h = hero;
  plAt = plTIMES[save.get('hall.seen', 0) ? 1 : 0];
  save.set('hall.seen', 1);
  pl.stage = 3;
  pl.T = 0;
  pl.row = 0;
  pl.said = '';
  pl.queue.length = pl.pearls.length = 0;
  pl.show = 0;
  pl.fromX = h.x;
  pl.fromZ = h.z;
  for (const l of pl.lamps) {
    l.d = hypot(l.x - h.x, l.z - h.z);
    l.was = l.v;
  }
  pl.far = max(...pl.lamps.map((l) => l.d)) + 14;
  emit('lamps', { stage: 3 });
  // along the hall, to where most of it is
  const yaw = h.z > -25 ? 0 : h.x > 0 ? PI / 2 : -PI / 2,
    ahead = (m) => ({ x: h.x - sin(yaw) * m, z: h.z - cos(yaw) * m });
  cam.wide = 400;
  lookout(
    [
      [plAt.light, { ...ahead(18), y: 0, D: 50, p: 0.13, yaw }],
      [plAt.hush, { ...ahead(26), y: 0, D: 78, p: 0.2 }],
      [plAt.home, { ...ahead(30), D: 86, p: 0.215 }],
    ],
    plAt.end,
    plNow,
  );
}
places.palace.moment = plGreat;
places.palace.great = () => pl.T >= 0;
function plTell(what) {
  pl.said = what;
  emit('reveal', { at: what });
}
function plShow(dt) {
  const T = (pl.T += dt / max(0.1, slow)),
    a = plAt,
    h = hero;
  h.inv = max(h.inv, 0.5);
  h.cont = 0;
  if (!pl.said) {
    plTell('dark');
    snd.play('lampsout', { x: h.x, v: 1 });
  }
  if (T > a.light && pl.said === 'dark') plTell('light');
  if (T > a.light) {
    const R = plReach(T);
    for (const l of pl.lamps)
      if (l.d < R && !l.down) {
        l.on = true;
        l.v = 1;
        l.out = 0;
      }
    const row = floor(R / 21);
    if (row > pl.row && T < a.hush) {
      pl.row = row;
      snd.play('lamp', { x: h.x, v: 0.8, r: 3 });
    }
  }
  if (T > a.hush && pl.said === 'light') plTell('silence');
  if (T > a.stamp && pl.said === 'silence') {
    plTell('stamp');
    snd.play('stamp', { v: 1 });
    if (state === 'play') say(fmt(nA), 'and all of them look at you');
    // dust jumps from the floor between the ranks
    for (let k = 0; k < 150; k++) {
      const x = h.x + rr(-1, 1) * 46,
        z = h.z + rr(-1, 1) * 46;
      puff(x, 0.2, z, rr(-0.6, 0.6), rr(0.8, 2.2), rr(-0.6, 0.6), rr(1, 2.4), rr(0.8, 1.6), 0.4, 0.28, 0.15, 0.3);
    }
  }
  if (T > a.end) {
    pl.T = -1;
    pl.known = 3;
    for (const l of pl.lamps) if (l.on) l.v = 1;
    plTell('over');
  }
}
// time nearly stands still; after the rings have set its speed (weapons/ring.js)
on(
  'step',
  () => {
    if (pl.T >= 0 && inPlace('palace') && state === 'play') slow = min(slow, pl.T < plAt.home ? plSLOW : 0.4);
  },
  8,
);
onArrive(() => {
  if (pl.T >= 0) emit('reveal', { at: 'over' }); // cut short: the music must come back
  pl.T = -1;
});
// how bright a lamp is during the show
function plGlow(l) {
  const T = plNow(),
    R = plReach(T);
  if (T < plAt.light) return l.was * (1 - smooth(0, 0.45, T - (l.k % 5) * 0.05));
  if (l.down) return 0;
  const d = R - l.d,
    flare = 0.9 * Math.exp(-(((d - 9) / 9) ** 2)) + 0.7 * plThud(T);
  return smooth(0, 9, d) * (1 + flare);
}
const smooth = (a, b, x) => {
  const q = clamp((x - a) / (b - a), 0, 1);
  return q * q * (3 - 2 * q);
};
// the blow of the stamp, 1 and quickly gone
const plThud = (T) => (T < plAt.stamp ? 0 : Math.exp(-(T - plAt.stamp) * 3.2));
// ───── what the shaders need, once per picture
function plLight3(C) {
  const T = plNow(),
    e = crowdLook.eyes,
    g = crowdLook.gild;
  let R = pl.stage === 3 ? 999 : 0,
    air = 0;
  if (T !== null) {
    const a = plAt,
      up = clamp((T - a.stamp + 0.34) / 0.34, 0, 1);
    R = T < a.light ? 0 : plReach(T);
    air = smooth(0, 1, R / pl.far) * (1 - smooth(a.home, a.end, T)); // the hall fills with light
    e.set([hero.x, hero.z, T < a.stamp ? 0.42 * sin(up * PI * 0.62) : 0, smooth(a.turn, a.turn + 0.55, T) + smooth(a.turn + 0.3, a.turn + 0.9, T)]);
    g.set([1.05, 0.72, 0.28, smooth(0, 0.3, R / pl.far)]);
    if (T > a.home) e[3] = 2 - 0.75 * smooth(a.home, a.end, T);
    // haze: brown gold, far away
    const D = lerp(cam.D * 1.12, 118, clamp(cam.wide ? 1 : 0, 0, 1) * smooth(0.3, a.light, T) * (1 - smooth(a.home, a.end, T)));
    C.uFogD = D;
    C.uFogV = D;
    C.uPap = [0.052 + 0.15 * air, 0.042 + 0.095 * air, 0.045 + 0.035 * air];
  } else if (pl.stage === 3 && state !== 'title') {
    // from now on they follow him with their eyes
    e.set([hero.x, hero.z, 0, 1.25]);
    g.set([0.95, 0.66, 0.26, 0.55]);
  }
  pl.air = air;
  throneShadow = cam.wide && T !== null ? 16 : 0;
  C.uWave = [pl.fromX || 0, pl.fromZ || 0, R, T === null ? 0.6 : 1];
}
// ───── what is above the ranks: the ceiling, seen from below. A plane 44 m up; far away everything is haze
let plSkyP = null;
on(
  'drawSolid',
  (C) => {
    if (!inPlace('palace') || !cam.wide || cam.p > 0.6) return;
    plSkyP ||= prog(
      `out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(q,.99999,1.);}`,
      LIT +
        `uniform vec3 uX,uY,uFw;uniform vec2 uTan;uniform vec4 uWave;in vec2 q;out vec4 o;
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 r=normalize(uFw+uX*q.x*uTan.x+uY*q.y*uTan.y),c=uPap;float up=(44.-uEye.y);
 if(r.y>.002){float t=up/r.y;vec2 P=uEye.xz+r.xz*t;float m=t*uTan.y/540./max(r.y,.05)*.5,wd=uWave.z-length(P-uWave.xy),wv=smoothstep(0.,26.,wd),wf=step(uWave.z,900.)*exp(-pow((wd-8.)/12.,2.)),fo=1.-exp(-pow(t/260.,1.7));
  vec3 a=vec3(.030,.024,.026);
  // beams of gold every ten metres
  vec2 e=abs(fract(P/10.4+.5)-.5)*10.4;float bm=min(e.x,e.y);a+=vec3(.55,.38,.15)*(.10+.5*wv+wf)*smoothstep(.34+m,.34-m*.3,bm)*min(1.,.4/m);
  c=mix(a,uPap,fo);}
 o=vec4(c,0.);}`,
    );
    const t = Math.tan(0.31);
    plSkyP.use({ ...C, uX: cam.v.x, uY: cam.v.y, uFw: cam.f, uTan: [(t * W) / H, t] });
    gl.depthMask(false);
    gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(vNone);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.CULL_FACE);
    gl.depthMask(true);
    pWorld.use(C);
  },
  3,
);
// pearls hang below the ceiling, near and far; light hangs in the haze: three veils, each lies over what is farther away
let plHangP = null,
  plVeilP = null;
on('drawClear', (C) => {
  if (!inPlace('palace') || !cam.wide || cam.p > 0.6) return;
  plHangP ||= prog(
    `uniform mat4 uVP;uniform vec3 uX,uY,uEye;uniform vec4 uWave;uniform float uT;out vec2 q;flat out vec4 k;float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){int id=gl_InstanceID;float i=float(id),a=h1(i+.3),b=h1(i+5.1),e=h1(i+9.7);vec3 P=vec3((float(id%44)+.15+.7*a)*8.2-180.,mix(20.,41.,sqrt(h1(i+2.9))),(float(id/44)+.15+.7*b)*8.2-180.);
 float R=.16+.62*e*e*e,wd=uWave.z-length(P.xz-uWave.xy),wv=smoothstep(0.,30.,wd),wf=step(uWave.z,900.)*exp(-pow((wd-10.)/14.,2.)),t=length(P-uEye);
 q=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.);float g=2.6;k=vec4(a,(.06+.94*wv+1.1*wf)*(.72+.28*sin(uT*2.+i*3.)),exp(-pow(t/250.,2.)),g);gl_Position=uVP*vec4(P+(uX*q.x+uY*q.y)*R*g,1);}`,
    `in vec2 q;flat in vec4 k;out vec4 o;void main(){float r=length(q)*k.w,b=smoothstep(1.06,.94,r);vec3 pc=mix(vec3(.93,.91,.87),mix(vec3(.60,.86,.88),vec3(.96,.74,.88),k.x),.38);vec2 p=q*k.w;
 vec3 c=pc*b*(.30+.55*smoothstep(1.1,-.3,length(p-vec2(.1,-.35)))+.9*smoothstep(.34,.12,length(p-vec2(-.32,.38))));c+=pc*.20*exp(-r*r*.7)*(1.-b);o=vec4(c*k.y*k.z,b*k.z);}`,
  );
  plHangP.use({ uVP: VP, uX: cam.v.x, uY: cam.v.y, uEye: eye, uWave: C.uWave, uT: clk });
  gl.bindVertexArray(vNone);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 44 * 44);
  plVeilP ||= prog(
    `uniform float uZ;out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(q,uZ,1.);}`,
    `uniform vec3 uX,uY,uFw,uC;uniform vec2 uTan;in vec2 q;out vec4 o;void main(){vec3 r=normalize(uFw+uX*q.x*uTan.x+uY*q.y*uTan.y);o=vec4(uC*(exp(-pow(r.y/(r.y<0.?.07:.11),2.))+.25*exp(-abs(r.y)*7.)),0.);}`,
  );
  const t = Math.tan(0.31),
    him = THRONE.reduce((d, p, n) => d + (p - eye[n]) * cam.f[n], 0) - 9; // no veil hangs through him who sits there: the half behind it would fade, the other half not
  for (const [most, v] of [
    [85, 0.1],
    [125, 0.15],
    [175, 0.22],
  ]) {
    const far = min(most, him);
    // how deep a point `far` metres in front of the eye lies
    const w = [0, 1, 2].map((n) => eye[n] + cam.f[n] * far),
      z = VP[2] * w[0] + VP[6] * w[1] + VP[10] * w[2] + VP[14],
      h = VP[3] * w[0] + VP[7] * w[1] + VP[11] * w[2] + VP[15],
      l = v * (pl.air || 0) * smooth(far * 0.6, far + 30, plNow() === null ? 0 : plReach(plNow()));
    if (l < 0.003) continue;
    plVeilP.use({ uZ: z / h, uX: cam.v.x, uY: cam.v.y, uFw: cam.f, uTan: [(t * W) / H, t], uC: [1.0 * l, 0.62 * l, 0.25 * l] });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
});
