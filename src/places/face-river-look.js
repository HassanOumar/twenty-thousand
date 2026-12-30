// ───────── the look of the River in the fog (places/face-river.js): banks of mist as in the old green and blue mountain pictures, pale cloud with an edge of ink
// by day and of gold by night. It lies in two sheets over the ground, the highest at two metres: soldiers sink in it, flags, hills, lamps and giants
// stand out of it. By night the moon lies on it: it is paler than everything it hides, so that the army stands in it as grey shapes, and lamps are soft
// balls of light. Thin banks drift through the clear part too. The red signs and the own line are drawn after it and are never hidden.
const mist3 = { p: null, v: null, t: null, n: 96, data: new Uint8Array(96 * 96 * 4), top: [1, 2.15], lamp: null, at: -9 };
// r: how clear it is there, by lamps and holes (the hero's own light moves smoothly, it is added in the shader); g: warm light of the lamps; b: the ball
// of light round each of them, small and weak while it is dark
function paintFog() {
  const { n, data } = mist3,
    size = (2 * HALF) / n,
    spots = [];
  for (const l of fog.lamps) if (l.on > 0.01) spots.push([l.x, l.z, FOG.lamp * l.on, l.on]);
  for (const h of fog.holes) spots.push([h.x, h.z, h.r * holeOpen(h), 0.25 * holeOpen(h)]);
  data.fill(0);
  for (const [x, z, r, warm] of spots) {
    const R1 = r + 9,
      a = max(0, floor((x - R1 + HALF) / size)),
      b = min(n - 1, floor((x + R1 + HALF) / size)),
      c = max(0, floor((z - R1 + HALF) / size)),
      d = min(n - 1, floor((z + R1 + HALF) / size));
    for (let q = c; q <= d; q++)
      for (let p = a; p <= b; p++) {
        const far = hypot((p + 0.5) * size - HALF - x, (q + 0.5) * size - HALF - z),
          k = (q * n + p) * 4;
        data[k] = max(data[k], 255 * (1 - smooth01((far - r + 3) / 6)));
        data[k + 1] = max(data[k + 1], 255 * warm * clamp(1 - far / (r + 9), 0, 1));
      }
  }
  for (const l of fog.lamps) {
    const R1 = lerp(3.4, 9, l.on),
      top = l.dark > 0 ? 0 : lerp(90, 255, l.on),
      a = floor((l.x + HALF) / size),
      c = floor((l.z + HALF) / size),
      w = floor(R1 / size) + 2;
    for (let q = max(0, c - w); q <= min(n - 1, c + w); q++)
      for (let p = max(0, a - w); p <= min(n - 1, a + w); p++) {
        const k = (q * n + p) * 4 + 2,
          far = hypot((p + 0.5) * size - HALF - l.x, (q + 0.5) * size - HALF - l.z);
        data[k] = max(data[k], top * max(0, 1 - far / R1));
      }
  }
  mist3.t ||= tex(n, n, gl.RGBA8, gl.LINEAR);
  bindT(13, mist3.t);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, n, n, gl.RGBA, gl.UNSIGNED_BYTE, data);
}
on(
  'drawClear',
  (C) => {
    if (!fogOn()) return;
    if (abs(drawT - mist3.at) > 0.045) {
      paintFog(); // twenty times a second is enough for something so soft
      mist3.at = drawT;
    }
    mist3.make();
    mist3.v ||= gl.createVertexArray();
    gl.bindVertexArray(mist3.v);
    bindT(13, mist3.t);
    mist3.p.use({
      uVP: C.uVP,
      uTop: mist3.top,
      uWide: HALF + 70,
      uDet: 3,
      uFogM: 13,
      uPap: C.uPap,
      uInk: C.uInk,
      uLn: day().line,
      uMe: [hero.x, hero.z, fog.see, fog.thick],
      uT: clk % 4000,
      uNit: C.uNit,
      uHalfM: HALF,
    });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 2);
  },
  -12,
);

const FOG_PAINT = [
  `uniform mat4 uVP;uniform vec2 uTop;uniform float uWide;out vec3 P;flat out float L;void main(){int k=gl_InstanceID;L=float(k)+1.;vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;P=vec3(q.x*uWide,uTop[k],q.y*uWide);gl_Position=uVP*vec4(P,1);}`,
  `uniform sampler2D uDet,uFogM;uniform vec3 uPap,uInk,uLn;uniform vec4 uMe;uniform float uT,uNit,uHalfM;in vec3 P;flat in float L;out vec4 o;
void main(){vec2 p=P.xz,w=vec2(uT*.55,uT*.12);vec4 m=texture(uFogM,p/(2.*uHalfM)+.5);
 float n=texture(uDet,(p*vec2(.45,1.5)+w)/50.+L*.31).a,n2=texture(uDet,(p*vec2(.55,1.8)+w*1.7)/17.+L*.17).a,v=(n-.36)*1.6+(n2-.36)*.8;
 float me=length((p-uMe.xy)*vec2(1.,1.12)),own=1.-smoothstep(uMe.z-3.,uMe.z+3.,me+v*4.5);
 // thin banks drift on through the light, only close to him it is always clear
 float bank=L>1.5?smoothstep(.37,.52,n+(n2-.36)*.5)*smoothstep(5.,11.,me)*uMe.w:0.,d=uMe.w*(1.-max(own,m.r)),h=d+v*.42*smoothstep(0.,.35,d)*smoothstep(1.3,.6,d);
 float a=smoothstep(.20,.46,h),px=fwidth(h)+.004;
 // cloud in three flat tones, one over the other as with a broad brush, each with a thin edge; lightest where it ends, and here and there so thin
 // that one guesses who stands below
 float q=n*.62+n2*.38+(L-1.)*.012,qx=fwidth(q)+.002,t1=smoothstep(.350-qx,.350+qx,q),t2=smoothstep(.405-qx,.405+qx,q),rim=1.-smoothstep(.0,.30,h-.36);
 vec3 day=mix(mix(vec3(.58,.70,.71),vec3(.74,.81,.78),t1),vec3(.90,.92,.86),t2),nig=mix(mix(vec3(.180,.265,.310),vec3(.330,.425,.460),t1),vec3(.560,.640,.650),t2);
 day=mix(day,vec3(.98,.97,.91),rim*.7);nig=mix(nig,vec3(.56,.64,.65),rim*.5);
 vec3 c=mix(day*mix(vec3(1),uPap*1.15,.4),nig,uNit);c*=.90+.05*L;
 float cut=L>1.5?max(1.-smoothstep(qx,qx*2.6,abs(q-.350)),1.-smoothstep(qx,qx*2.6,abs(q-.405))):0.;c=mix(c,mix(vec3(.36,.52,.53),vec3(.60,.68,.68),uNit),cut*.20);
 c+=mix(vec3(.30,.16,.02),vec3(1.15,.56,.17),uNit)*min(m.g*m.g,.32)*1.5;
 // the edge of the cloud: one line, only on the highest sheet
 float e=L>1.5?(1.-smoothstep(px*.6,px*1.6,abs(h-.36)))*smoothstep(.25,.6,uMe.w):0.;c=mix(c,uLn,e*.75);
 a*=mix(.60,1.,smoothstep(.245,.315,q));
 // whoever stands not far behind the edge is seen as a grey shape; further away nobody
 float shape=max(1.-smoothstep(uMe.z+2.,uMe.z+13.,me+v*3.),smoothstep(.04,.40,m.g));
 a=max(max(a*.80*mix(1.,.60,shape),bank*.34),e*.6);o=vec4(c*a,a);
 if(L>1.5){float b=m.b*m.b;o.rgb+=mix(vec3(.32,.17,.04),vec3(.80,.42,.14),uNit)*(b*.55+b*b*.7)*uMe.w;}}`,
];
mist3.make = () => (mist3.p ||= prog(...FOG_PAINT));

// ── the lamps: a foot, a post, a small house for the light with a roof that swings up at the corners
function stoneLamp() {
  const s = new Scenery();
  s.begin();
  riverInk(s, R_STONE, 0.3).lathe([[0.72, 0], [0.72, 0.18], [0.5, 0.26], [0.26, 0.42], [0.2, 0.7], [0.19, 1.7], [0.28, 1.9], [0.62, 2.08], [0.62, 2.2], [0, 2.2]], 8); // prettier-ignore
  riverInk(s, R_CLOTH, 0.7).box(0, 2.55, 0, 0.3, 0.34, 0.3);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) riverInk(s, R_TRUNK, 0.5).beam([a * 0.38, 2.2, b * 0.38], [a * 0.38, 2.95, b * 0.38], 0.06); // prettier-ignore
  riverInk(s, R_ROOF, 0.6, () => hipRoof(s, 0.42, 0.42, 2.9, 0.55, 0.42));
  riverInk(s, R_GOLD, 0.6).lathe([[0.02, 3.4], [0.13, 3.52], [0.13, 3.62], [0, 3.8]], 7); // prettier-ignore
  return s.done(999);
}
function drawLamps(p, vp) {
  mist3.lamp ||= stoneLamp();
  for (const l of fog.lamps) {
    if (!ballSeen(vp, l.x, 1.8, l.z, 2.4)) continue;
    const w = 0.05 * l.body.wob * sin(clk * 40);
    p.use({ uAt: [l.x + w, l.z, 0, 1], uAni: [0, 0, 0, 0] });
    mist3.lamp.draw();
  }
}
on('drawShadow', (SM) => {
  if (!fogOn()) return;
  riverPic.shadow.use({ uVP: SM });
  drawLamps(riverPic.shadow, SM);
});
on('drawSolid', (C) => {
  if (!fogOn()) return;
  riverPic.p.use(C);
  gl.disable(gl.CULL_FACE);
  drawLamps(riverPic.p, C.uVP);
  gl.enable(gl.CULL_FACE);
});
on('lights', () => {
  if (!fogOn()) return;
  light(hero.x, hero.z, 10 + 2 * (hero.ember || 0), 2.4, 0.9, 0.55, 0.24, 0.2); // his own light
  for (const l of fog.lamps) if (l.on > 0) light(l.x, l.z, 20 * l.on, 3.4, 4.2 * l.on, 2.4 * l.on, 0.85 * l.on, 0.35);
});
on('step', () => {
  if (!fogOn() || tick % 4) return;
  for (const l of fog.lamps) {
    if (max(abs(l.x - hero.x), abs(l.z - hero.z)) > 46) continue;
    if (l.on > 0.1) glowPuff(l.x, 2.55, l.z, 0.95 * l.on + 0.1 * sin(clk * 9 + l.z), [1, 0.66, 0.24], 0.16);
    else if (l.dark <= 0) glowPuff(l.x, 2.6, l.z, 0.36 + 0.1 * sin(clk * 3 + l.x), [1, 0.5, 0.15], 0.2); // a spark is still in it
  }
});
{
  const plain = places.river.style;
  FACES.river.ready = mist3.make;
  FACES.river.style = { skies: plain.skies.map((s) => (s.sh === undefined && s.s ? s : { ...s, sh: (s.sh ?? 1) * 0.45 })) };
}
