// ───────── what the makers let loose, as you see it: wheels, fountains, lanterns, the kite, the tiger, flying blades,
// the flames of burning ground, the ice of frozen ground, the second twin. Paper and bamboo in flat pigments with an ink outline.
// It only reads: toys (weapons/weapons.js), beds and cold (weapons/ringcraft.js), twin (weapons/makers.js)
// Colours in the last number of a vertex: 0 paper, 1 vermilion, 2 gold, 3 malachite, 4 rose, 5 indigo, 6 ink, 7 pale ice, 8 flame
const pToy = prog(
  `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aM;layout(location=3) in vec4 iA;layout(location=4) in vec4 iB;uniform mat4 uVP;uniform float uT;out vec3 vP,vN;flat out float vM;
vec2 turn(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
/* iA: place and size. iB: direction, rolling forward, leaning to the side, waving */
void main(){vec3 p=aP,n=aN;p.x+=sin(uT*9.+p.z*2.6+p.y*3.+iA.x)*iB.w*abs(p.z+p.y)*.16;p.yz=turn(p.yz,-iB.y);n.yz=turn(n.yz,-iB.y);p.xy=turn(p.xy,iB.z);n.xy=turn(n.xy,iB.z);p*=iA.w;
 vec2 u=vec2(sin(iB.x),cos(iB.x));p.xz=vec2(p.x*u.y+p.z*u.x,-p.x*u.x+p.z*u.y);n.xz=vec2(n.x*u.y+n.z*u.x,-n.x*u.x+n.z*u.y);vP=p+iA.xyz;vN=n;vM=aM.y;gl_Position=uVP*vec4(vP,1);}`,
  LIT +
    `in vec3 vP,vN;flat in float vM;uniform vec3 uP1,uP2,uP3,uP4,uP5;out vec4 o;void main(){vec3 N=dot(vN,vN)<1e-4?vec3(0,1,0):normalize(vN);if(!gl_FrontFacing)N=-N;float g;vec3 b=mix(paper(vP.xz,1.5,g),uLite,uNit*.7);float dark=1.-smoothstep(.42,.6,dot(N,uSun)*.5+.5),lit=0.;
 vec3 c=vM<.5?b:vM<1.5?uP1:vM<2.5?uP2:vM<3.5?uP3:vM<4.5?uP4:vM<5.5?uP5:vM<6.5?uInk*1.2:vM<7.5?mix(uP5,b,.55):mix(uP1,uP2,.35);if(vM>7.5)lit=1.;
 c*=mix(1.,.72,dark*(1.-lit));c*=1.+uNit*(vM<6.5?.25:lit*1.1);c+=fire(vP,N,1.6)*c*.4;float f=mist(vP);o=vec4(mix(c,uPap,f),1.9*(1.-f));}`,
);
const pToyS = prog(
  `layout(location=0) in vec3 aP;layout(location=3) in vec4 iA;layout(location=4) in vec4 iB;uniform mat4 uVP;vec2 turn(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
void main(){vec3 p=aP;p.yz=turn(p.yz,-iB.y);p.xy=turn(p.xy,iB.z);p*=iA.w;vec2 u=vec2(sin(iB.x),cos(iB.x));p.xz=vec2(p.x*u.y+p.z*u.x,-p.x*u.x+p.z*u.y);gl_Position=uVP*vec4(p+iA.xyz,1);}`,
  `void main(){}`,
);
const paint = {}; // name → { inst, mesh }
function toyShape(name, count, build) {
  const inst = new Inst(count, 2),
    m = new Mesh();
  build(m);
  paint[name] = { inst, mesh: m.done(inst) };
}
// a bar from a to b, as wide as w
const bar = (m, a, b, w, c, w1 = w) => {
  const d = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]),
    s = norm(cross(abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], d)),
    q = (p, k, w) => [p[0] + s[0] * k * w, p[1] + s[1] * k * w, p[2] + s[2] * k * w];
  return m.quad(q(a, -1, w), q(a, 1, w), q(b, 1, w1), q(b, -1, w1), c);
};
// a fire wheel: a gold tyre, six bent vanes of flame that trail behind
toyShape('wheel', 16, (m) => {
  const n = 18,
    P = (a, r, x) => [x, sin(a) * r, cos(a) * r];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU,
      b = ((k + 1) / n) * TAU;
    for (const x of [-0.2, 0.2]) m.quad(P(a, 0.5, x), P(b, 0.5, x), P(b, 0.78, x), P(a, 0.78, x), 2);
    m.quad(P(a, 0.78, -0.2), P(b, 0.78, -0.2), P(b, 0.78, 0.2), P(a, 0.78, 0.2), 2);
    m.quad(P(a, 0.5, 0.2), P(b, 0.5, 0.2), P(b, 0.5, -0.2), P(a, 0.5, -0.2), 6);
  }
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * PI;
    m.quad(P(a - 0.16, 0.52, 0), P(a + 0.16, 0.52, 0), P(a + PI - 0.16, 0.52, 0), P(a + PI + 0.16, 0.52, 0), 6);
  }
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU;
    m.quad(P(a - 0.26, 0.76, -0.16), P(a + 0.26, 0.76, -0.16), P(a + 0.62, 1.22, 0), P(a + 0.5, 1.12, 0), 8);
    m.quad(P(a - 0.26, 0.76, 0.16), P(a + 0.26, 0.76, 0.16), P(a + 0.62, 1.22, 0), P(a + 0.5, 1.12, 0), 8);
  }
});
// a paper cone on a foot, bands of vermilion and gold
toyShape('fountain', 12, (m) => {
  m.lathe([[0.62, 0], [0.62, 0.1], [0.5, 0.14]], 10, 0, 6)
    .lathe([[0.5, 0.12], [0.37, 0.55]], 10, 0, 1)
    .lathe([[0.37, 0.55], [0.3, 0.8]], 10, 0, 2)
    .lathe([[0.3, 0.8], [0.19, 1.2]], 10, 0, 1)
    .lathe([[0.19, 1.2], [0.23, 1.3], [0, 1.24]], 10, 0, 6);
});
// a round paper lantern with ribs and a tassel
toyShape('lantern', 24, (m) => {
  m.lathe([[0.3, -0.62], [0.72, -0.4], [0.88, 0], [0.72, 0.4], [0.3, 0.62]], 12, 0, 1)
    .lathe([[0.33, -0.76], [0.33, -0.6], [0, -0.6]], 8, 0, 6)
    .lathe([[0.33, 0.58], [0.33, 0.76], [0, 0.8]], 8, 0, 6)
    .lathe([[0.9, -0.07], [0.93, 0], [0.9, 0.07]], 12, 0, 2)
    .lathe([[0.05, -0.76], [0.16, -1.25], [0, -1.3]], 6, 0, 2);
});
// a kite: a big rose diamond with ink bones and an eye, a long tail with bows. It lies almost flat, so that one sees it from above
toyShape('kite', 3, (m) => {
  const Y = (z) => 0.12 * z;
  m.quad([0, Y(1.5), 1.5], [1.15, 0, 0.35], [0, Y(-1.3), -1.3], [-1.15, 0, 0.35], 4);
  m.quad([0, Y(0.95) + 0.04, 0.95], [0.42, 0.05, 0.4], [0, 0.05, -0.15], [-0.42, 0.05, 0.4], 0);
  m.quad([0, Y(0.65) + 0.08, 0.65], [0.17, 0.09, 0.4], [0, 0.09, 0.15], [-0.17, 0.09, 0.4], 6);
  bar(m, [0, Y(1.5) + 0.02, 1.5], [0, Y(-1.3) + 0.02, -1.3], 0.045, 6);
  bar(m, [-1.15, 0.03, 0.35], [1.15, 0.03, 0.35], 0.045, 6);
  bar(m, [0, Y(-1.3), -1.3], [0, -0.35, -4.2], 0.05, 6);
  for (let k = 0; k < 4; k++) {
    const z = -1.9 - k * 0.65,
      y = -0.16 - k * 0.055;
    // (the first three corners must differ: they give the direction of the surface)
    m.quad([-0.36, y, z + 0.17], [0, y + 0.03, z], [-0.36, y, z - 0.17], [-0.36, y, z - 0.17], k % 2 ? 2 : 4);
    m.quad([0.36, y, z + 0.17], [0, y + 0.03, z], [0.36, y, z - 0.17], [0.36, y, z - 0.17], k % 2 ? 2 : 4);
  }
});
// the tiger: a gold paper body with ink stripes, stretched as in a jump
toyShape('tiger', 4, (m) => {
  // seen from above: a big round head with ears, a waist, four legs thrown out, a long tail
  m.lathe([[0.1, 0.45], [0.4, 0.6], [0.46, 0.8], [0.3, 1.05], [0, 1.1]], 9, 0, 2, 0, 0.45, 1, 1.25)
    .lathe([[0.1, 0.45], [0.36, 0.6], [0.4, 0.78], [0.26, 1], [0, 1.04]], 9, 0, 2, 0, -0.5, 1, 1.35)
    .lathe([[0.2, 0.6], [0.58, 0.85], [0.6, 1.1], [0.4, 1.4], [0, 1.5]], 10, 0, 2, 0, 1.3, 1, 0.92)
    .lathe([[0, 0.68], [0.3, 0.76], [0.28, 0.98], [0, 1.04]], 8, 0, 0, 0, 1.82, 1, 0.7);
  for (const s of [-1, 1]) {
    m.lathe([[0.17, 1.2], [0.2, 1.42], [0, 1.62]], 6, 0, 6, s * 0.46, 1.05)
      .lathe([[0.09, 1.2], [0.1, 1.3], [0, 1.36]], 5, 0, 6, s * 0.22, 1.68)
      .spike([s * 0.25, 0.75, 0.75], [s * 1.0, 0.2, 1.6], 0.21, 0, 2)
      .spike([s * 0.25, 0.75, -0.75], [s * 0.95, 0.2, -1.6], 0.23, 0, 2)
      .spike([s * 0.6, 0.55, 1.1], [s * 1.02, 0.2, 1.62], 0.15, 0, 0)
      .spike([s * 0.58, 0.55, -1.1], [s * 0.97, 0.2, -1.62], 0.15, 0, 0);
  }
  // stripes across the back, and the three on the brow
  for (const z of [-0.95, -0.6, -0.25, 0.1, 0.45, 0.8]) m.box(0, 1.03, z, 0.34, 0.07, 0.055, 0, 6, 0.75);
  for (const z of [1.2, 1.36, 1.52]) m.box(0, 1.46 - (z - 1.2) * 0.45, z, 0.24 - (z - 1.2) * 0.35, 0.04, 0.035, 0, 6);
  m.spike([0, 0.95, -1.0], [0.2, 1.35, -1.75], 0.13, 0, 2).spike([0.16, 1.28, -1.6], [0.75, 1.7, -2.35], 0.11, 0, 6);
});
toyShape('disc', 16, (m) => m.lathe([[0.34, 0], [0.42, 0.07], [0.8, 0], [0.42, -0.07], [0.34, 0]], 9, 0, 3));
toyShape('knot', 66, (m) => m.lathe([[0, -1], [1, 0], [0, 1]], 5, 0, 6));
// one flame, and a splinter of ice
toyShape('flame', 260, (m) => m.lathe([[0.02, 0], [0.24, 0.22], [0.2, 0.55], [0.09, 0.95], [0, 1.35]], 5, 0, 8));
toyShape('ice', 200, (m) => m.spike([0, 0, 0], [0.12, 1.05, 0], 0.2, 0, 7).spike([0.1, 0, 0.1], [0.5, 0.62, 0.25], 0.14, 0, 7).spike([-0.1, 0, 0], [-0.42, 0.5, -0.2], 0.13, 0, 7));

const put2 = (name, x, y, z, s, a = 0, roll = 0, lean = 0, wave = 0) => {
  const i = paint[name].inst;
  if (i.n < i.max) i.d.set([x, y, z, s, a, roll, lean, wave], i.n++ * 8);
};
// places inside a shape, always the same for the same shape: [x, z, size]
function sown(o, poly, cx, cz, far, gap) {
  if (o.sown) return o.sown;
  const l = [];
  for (let k = 0; k < 500 && l.length < 70; k++) {
    const r = sqrt(k + 0.5) * gap,
      a = k * 2.4;
    if (r > far) break;
    const x = cx + cos(a) * r,
      z = cz + sin(a) * r;
    if (!poly || inRing(poly, x, z)) l.push([x, z, 0.75 + 0.5 * R()]);
  }
  return (o.sown = l);
}
let sprayT = 0;
on('drawShadow', (SM) => {
  // it comes first in a picture: count and place everything here (drawSolid only paints)
  for (const k in paint) paint[k].inst.n = 0;
  const fallen = (o) => min(1, o.t * 5);
  for (const o of toys) {
    if (o.kind === 'wheel') put2('wheel', o.x, 1.5, o.z, 1.45, o.a, o.spin, 0.42);
    else if (o.kind === 'fountain') put2('fountain', o.x, 0, o.z, 1.15 * fallen(o));
    else if (o.kind === 'lantern') put2('lantern', o.x, o.y + 0.6, o.z, 0.95 * fallen(o) * (o.big || 1), clk * 0.7, sin(clk * 2 + o.x) * 0.12, 0, 0);
    else if (o.kind === 'kite') {
      put2('kite', o.x, o.y, o.z, 1.25, o.a, 0.1, sin(clk * 2.4) * 0.22, 1);
      // the string to the hand, as a row of small knots
      for (let k = 1; k < 22; k++) {
        const q = k / 22;
        put2('knot', lerp(hero.x, o.x, q), lerp(1.3, o.y, q) - sin(q * PI) * 0.7, lerp(hero.z, o.z, q), 0.075);
      }
    }
    else if (o.kind === 'tiger') put2('tiger', o.x, o.y, o.z, 1.3, o.a, o.fly === undefined ? 0 : (o.fly - 0.5) * 1.1);
    else if (o.kind === 'disc') put2('disc', o.x, o.y, o.z, 1.1, o.spin);
  }
  for (const o of beds) {
    const k = min(1, o.t * 4, (o.life - o.t) * 2);
    for (const [x, z, s] of sown(o, o.b.poly, o.b.cx, o.b.cz, o.b.R, o.gap || 0.95)) put2('flame', x, 0, z, s * k * (0.85 + 0.25 * sin(clk * 13 + x * 5)), x, 0, 0, 1);
  }
  // a few crystals on the ground, only at the edge: the frozen themselves are the picture
  for (const o of cold) {
    const k = min(1, o.t * 6, (o.life - o.t) * 4);
    for (const [x, z, s] of sown(o, null, o.x, o.z, o.r, 1.25)) if (hypot(x - o.x, z - o.z) > o.r - 0.9) put2('ice', x, 0, z, s * k * 0.7, x * 7);
  }
  pToyS.use({ uVP: SM });
  for (const k in paint) {
    const { inst, mesh } = paint[k];
    inst.send();
    if (k !== 'flame') mesh.draw(inst.n);
  }
});
on('drawSolid', (C) => {
  gl.disable(gl.CULL_FACE);
  pToy.use({ ...C, uP1: PIG.vermilion, uP2: PIG.gold, uP3: PIG.malachite, uP4: PIG.rose, uP5: PIG.indigo });
  for (const k in paint) paint[k].mesh.draw(paint[k].inst.n);
  gl.enable(gl.CULL_FACE);
  sprays();
});
// sparks, by the clock of the game so that they stand still in a pause
function sprays() {
  if (clk < sprayT) sprayT = clk;
  const go = clk - sprayT > 0.033;
  if (go) sprayT = clk;
  for (const o of toys) {
    if (o.kind === 'fountain') {
      light(o.x, o.z, o.r * 2.4, 2, 3, 1.4, 0.4, 0.5);
      if (!go || o.life - o.t < 0.35) continue;
      for (let k = opt('few') ? 2 : 5; k--; ) {
        const a = R() * TAU,
          v = o.r * rr(0.85, 1.15),
          c = pigment(k % 3 ? 'gold' : 'vermilion');
        // up and out like water: it lands at the edge of what burns
        part(o.x, 1.4, o.z, cos(a) * v, 8.6, sin(a) * v, 0.98, 0.1, 0, 0, 19, c[0] * 4, c[1] * 4, c[2] * 4);
      }
    } else if (o.kind === 'wheel') {
      light(o.x, o.z, 5, 1.5, 3, 1.3, 0.3, 0.5);
      if (!go) continue;
      const c = pigment('gold');
      for (let k = 2; k--; ) part(o.x, 0.5, o.z, -sin(o.a) * rr(2, 6) + rr(-2, 2), rr(1, 4), -cos(o.a) * rr(2, 6) + rr(-2, 2), 0.35, 0.09, 0, 1, 9, c[0] * 4, c[1] * 4, c[2] * 4);
    } else if (o.kind === 'lantern') light(o.x, o.z, 5, o.y, 2.6, 0.8, 0.25, 0.4);
  }
  for (const o of beds) if (opt('few') ? 0 : 1) light(o.b.cx, o.b.cz, o.b.R * 1.6, 1.5, 3, 1, 0.25, 0.5);
}
