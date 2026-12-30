// ───────── the look of the Festival (places/face-town.js): a warm evening, then a plum-blue night in which gold and red paper glows. The crackers are cut from paper
// like everything here: little red tubes to both sides of a cord. Rockets stand on the roofs, and flowers of sparks open over the streets.
const festShow = { p: null, sh: null, v: null, inst: null, blooms: [], next: 0 };
const festVert = `layout(location=0) in vec3 iO;layout(location=1) in vec3 iU;layout(location=2) in vec3 iV;layout(location=3) in vec4 iI;layout(location=4) in vec4 iS;uniform mat4 uVP;uniform float uLift;
out vec3 vP;out vec2 vQ;flat out vec2 vZ;flat out vec4 vI,vS;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vI=iI;vS=iS;vZ=vec2(length(iU),length(iV));vQ=c*vZ;vP=iO+iU*c.x+iV*c.y;if(iI.x<.5)vP+=vec3(uLift*.5,-uLift*1.2,uLift*.5);gl_Position=uVP*vec4(vP,1);}`;
// kind 0: a row, along x of the sheet; iS = burnt from, to (metres from its beginning), 1 burns 2 burnt, seconds since then.   1: a rocket on a roof; iS.x = colour
const festCut = `float row(vec2 q,float len,out float tip,out float cord){float u=q.x/.34,k=floor(u),s=sign(q.y),j=fract(sin(k*12.9+s*4.7)*437.5);vec2 f=vec2((fract(u)-.5)*.34,abs(q.y));f.x-=(f.y-.1)*.36;
 tip=step(.52,f.y);cord=step(abs(q.y),.055);float d=max(abs(f.x)-.105,max(.06-f.y,f.y-.58-.08*j));if(cord>.5)d=-1.;return abs(q.x)>len?1.:d;}
float rocket(vec2 q,vec2 z,out float part){float y=q.y/z.y;part=0.;float w=.5;if(y<-.30){part=2.;return abs(q.x)-z.x*.10;}if(y<.45){part=0.;return abs(q.x)-z.x*w;}part=1.;return abs(q.x)-z.x*(w+.32)*(1.-(y-.45)/.55);}`;
const festFrag =
  LIT +
  DRAIN +
  festCut +
  `in vec3 vP;in vec2 vQ;flat in vec2 vZ;flat in vec4 vI,vS;out vec4 o;uniform float uLift;
void main(){vec3 P=vP,N=vec3(0,1,0),c;vec4 a=texture(uDet,P.xz/4.+P.y*.2);float key=1.2,glow=0.;
 if(vI.x<.5){float tip,cord,s=vQ.x+vZ.x;bool gone=vS.z>.5&&s>vS.x&&s<vS.y;float d=row(vQ,vZ.x,tip,cord);
  if(uLift>0.){if(d>0.||gone)discard;o=vec4(uInk*.3*.42,.42);return;}
  if(gone){ // torn paper and soot
   vec2 g=vec2(s,vQ.y)/.36,i=floor(g),f=fract(g)-.5;float h=fract(sin(dot(i,vec2(12.9,78.2))+vI.y)*43758.5);f=mat2(cos(h*9.),-sin(h*9.),sin(h*9.),cos(h*9.))*f;bool scrap=h>.62&&abs(f.x)<.30&&abs(f.y)<.15;
   float so=smoothstep(.72,.15,abs(vQ.y)+(a.r-.5)*1.1)*.62;if(!scrap&&so<.03)discard;o=scrap?vec4(mix(vec3(.62,.09,.07),vec3(.86,.60,.24),step(.9,h))*mix(1.,.45,uNit),1.):vec4(uInk*.6*so,so);return;}
  if(d>0.)discard;if(vS.z<.5&&s>vS.w*22.)discard;
  c=mix(vec3(.80,.10,.075),vec3(.98,.70,.22),max(tip,cord));c*=.86+.28*step(.5,fract(floor((vQ.x)/.34)*.5));
  float hot=vS.z>.5?min(abs(s-vS.x),abs(s-vS.y)):9.;glow=smoothstep(1.6,.0,hot)*2.4+uNit*(.34+.50*max(tip,cord));key=1.5;}
 else{if(uLift>0.)discard;float pt,d=rocket(vQ,vZ,pt);if(d>0.)discard;int k=int(vS.x+.5);vec3 col=k==0?vec3(.80,.12,.08):k==1?vec3(.10,.32,.52):k==2?vec3(.95,.66,.20):vec3(.16,.44,.36);
  c=pt>1.5?vec3(.42,.27,.16):pt>.5?mix(col.bgr,vec3(.98,.74,.26),.7):mix(col,vec3(.97,.92,.82),step(.62,fract(vQ.y*1.7+vQ.x*.9)));c*=vQ.x>vZ.x*.12?.78:1.;glow=uNit*.5;key=1.7;}
 c*=mix(vec3(1),uPap*1.2,.35)*mix(1.,.86,uNit);c+=c*glow*vec3(1.6,.9,.5)+c*fire(P,N,1.)*1.2;c=drained(c,P.xz);float f=mist(P);o=vec4(mix(c,uPap,f),1.);}`;
const festNear = (x, z, r) => nearView(x, z, cam.D * 0.62 + r, cam.D * 0.45 + r);
function festSheets() {
  const I = festShow.inst,
    put = (o, u, v, i, s) => {
      if (I.n < I.max) I.d.set([...o, ...u, ...v, ...i, ...s], I.n++ * 17);
    };
  I.n = 0;
  for (const w of fest.rows) {
    const x = (w.x0 + w.x1) / 2,
      z = (w.z0 + w.z1) / 2;
    if (!festNear(x, z, w.len / 2)) continue;
    const h = w.len / 2;
    put([x, 0.3, z], [w.c * h, 0, w.e * h], [-w.e * 0.75, 0, w.c * 0.75], [0, w.id, 0, 0], [w.lo, w.hi, w.st, w.t]);
  }
  for (const h of town.houses) {
    if (!h.rockets || h.st !== WHOLE || !festNear(h.x, h.z, 3)) continue;
    const up = fest.salvos.find((q) => q.h === h)?.n || 0;
    for (let k = up; k < 5; k++) {
      const a = [0, -0.34, 0.34, -0.17, 0.17][k],
        b = k < 3 ? 0 : 0.5;
      put(
        [h.x + a * 3.4, h.h + 2.1 - abs(a) * 0.7, h.z + b],
        [0.5 * cos(a * 0.6), -0.5 * sin(a * 0.6), 0],
        [2.1 * sin(a * 0.6), 2.1 * cos(a * 0.6), -0.6],
        [1, k, 0, 0],
        [(k + h.id) % 4, 0, 0, 0],
      );
    }
  }
}
on(
  'drawClear',
  (C) => {
    if (!festOn()) return;
    if (!festShow.v) {
      FACES.town.ready();
      festShow.v = gl.createVertexArray();
      festShow.buf = gl.createBuffer();
      festShow.inst = { n: 0, max: 160, d: new Float32Array(160 * 17) };
      gl.bindVertexArray(festShow.v);
      gl.bindBuffer(gl.ARRAY_BUFFER, festShow.buf);
      gl.bufferData(gl.ARRAY_BUFFER, festShow.inst.d.byteLength, gl.DYNAMIC_DRAW);
      [3, 3, 3, 4, 4].reduce((at, n, k) => {
        gl.enableVertexAttribArray(k);
        gl.vertexAttribPointer(k, n, gl.FLOAT, false, 68, at);
        gl.vertexAttribDivisor(k, 1);
        return at + n * 4;
      }, 0);
    }
    festSheets();
    const I = festShow.inst;
    if (!I.n) return;
    gl.bindVertexArray(festShow.v);
    gl.bindBuffer(gl.ARRAY_BUFFER, festShow.buf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, I.d, 0, I.n * 17);
    festShow.p.use({ ...C, uLift: 0.22 });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, I.n);
    festShow.p.use({ uLift: 0 });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, I.n);
  },
  -14,
);

// ── flowers of sparks in the sky: they open, hang, and sink. Their light falls on the streets
const BLOOM = [
  [7, 3.4, 0.9],
  [6.4, 1.2, 0.7],
  [1.2, 3.2, 6],
  [1.6, 5, 2.4],
  [5.6, 4.6, 3.6],
]; // prettier-ignore
function skyBloom(x, y, z, k, big = 1) {
  const [r, g, b] = BLOOM[k % BLOOM.length],
    n = big > 0.8 ? 72 : 30;
  for (let q = 0; q < n; q++) {
    const u = 1 - (2 * (q + 0.5)) / n,
      a = q * 2.39996,
      f = (q % 3 ? 17 : 9) * big * rr(0.94, 1.04), // two shells, one in the other
      w = sqrt(1 - u * u) * f,
      c = q % 3 ? 1 : 0.45;
    part(
      x,
      y,
      z,
      cos(a) * w,
      u * f * 0.7 + 1.5,
      sin(a) * w,
      rr(2, 3),
      rr(0.19, 0.3) * (0.6 + 0.4 * big),
      0,
      2.2,
      -1.9,
      lerp(7, r, c),
      lerp(5, g, c),
      lerp(3, b, c),
    );
  }
  if (festShow.blooms.length < 7) festShow.blooms.push({ x, y, z, t: 0, c: [r, g, b], big });
}
on('fireworks', (d) => {
  if (d.at === 'up')
    for (let k = 0; k < 4; k++)
      later(0.55 + k * 0.33, () => festOn() && skyBloom(d.x + rr(-10, 10), rr(7, 10), d.z + rr(-7, 7), k + ((d.x * 7) & 3)));
});
on('step', (dt) => {
  for (const b of festShow.blooms) b.t += dt;
  while (festShow.blooms[0]?.t > 1.6) festShow.blooms.shift();
  if (!festOn() || run < festShow.next || state !== 'play') return;
  // now and then one far off: somebody is celebrating
  festShow.next = run + rr(4, 9);
  const a = rr(PI * 1.1, PI * 1.9);
  skyBloom(hero.x + cos(a) * rr(20, 30), rr(8, 12), hero.z + sin(a) * rr(20, 28), (R() * 5) | 0, 0.6);
});
on('reset', () => ((festShow.blooms = []), (festShow.next = 6)));
on('lights', () => {
  if (!festOn()) return;
  for (const b of festShow.blooms) {
    const k = max(0, 1 - b.t / 1.6) * min(1, b.t * 10) * b.big * 0.42;
    light(b.x, b.z, 26 * b.big, 9, b.c[0] * k, b.c[1] * k, b.c[2] * k, 0.3);
  }
  for (const w of fest.rows)
    if (w.st === 1) for (const s of [w.lo, w.hi]) if (s > 0 && s < w.len) light(w.x0 + w.c * s, w.z0 + w.e * s, 11, 2, 5, 2.6, 0.8, 0.5);
});
{
  const plain = places.town.style,
    night = {
      108: { paper: [0.2, 0.105, 0.2], ink: [0.05, 0.016, 0.055], lite: [0.6, 0.38, 0.4], line: [0.94, 0.68, 0.34] },
      124: { paper: [0.115, 0.068, 0.165], ink: [0.03, 0.012, 0.045], lite: [0.6, 0.38, 0.42], tint: [0.55, 0.52, 0.7], line: [0.98, 0.72, 0.34] },
    };
  FACES.town.ready = () => (festShow.p ||= prog(festVert, festFrag));
  FACES.town.style = { skies: plain.skies.map((s) => (night[s.s] ? { ...s, ...night[s.s] } : s)) };
}
