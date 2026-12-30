// ───────── the field remembers: whoever breaks stays as shards of clay on the ground for the rest of the night, thicker where more of them fell.
// Not single bodies but one grid over the whole place, 256 × 256, how much clay lies where. The ground paints shards after it (look/shaders.js, makeWorld).
//   strewn(x, z)            how thick it lies there, 0 to 1
//   strew(x, z, n, wide)    n handfuls come down round there, under 0 they are taken away
const REMAINS = 256;
const remains = { d: new Uint8Array(REMAINS * REMAINS), low: REMAINS, high: -1, next: 0, t: null, seed: 1, crunch: 0 };
const remainsAt = (x, z) => {
  const k = REMAINS / (2 * HALF),
    c = floor((x + HALF) * k),
    r = floor((z + HALF) * k);
  return c < 0 || r < 0 || c >= REMAINS || r >= REMAINS ? -1 : r * REMAINS + c;
};
const strewn = (x, z) => {
  const c = remainsAt(x, z);
  return c < 0 ? 0 : min(1, remains.d[c] / 160);
};
// its own chance, so that no fight changes through it
const remainsDice = () => (remains.seed = (remains.seed * 48271) % 2147483647) / 2147483647;
function strew(x, z, n, wide = 1.5) {
  for (let k = 0; k < abs(n); k++) {
    const a = remainsDice() * TAU,
      r = wide * remainsDice(),
      c = remainsAt(x + cos(a) * r, z + sin(a) * r);
    if (c < 0) continue;
    remains.d[c] = clamp(remains.d[c] + (n < 0 ? -14 : 14), 0, 255);
    const row = floor(c / REMAINS);
    remains.low = min(remains.low, row);
    remains.high = max(remains.high, row);
  }
}
function sweepField() {
  remains.d.fill(0);
  Object.assign(remains, { low: 0, high: REMAINS - 1, next: 0, crunch: 0 });
}
onArrive(sweepField);
// The last wave of a won night breaks everybody: only a little of them stays, so that one still sees where the battle was.
on('kill', (i) => strew(px[i], pz[i], winT < 0 ? 4 * KIND[ty[i]].size : 1, 1.1));
// Blocks that march over it crush it, one hears that; blocks that charge throw it up before their front and plough it aside.
on('step', (dt) => {
  if (state !== 'play' || (remains.crunch -= dt) > 0) return;
  remains.crunch = 0.12;
  let loud = null;
  for (const f of drills) {
    if (f.gone || f.v < 0.8) continue;
    const thick = strewn(f.x, f.z),
      d = toHero(f);
    if (thick < 0.12 || d > viewR()) continue;
    const v = thick * min(1, f.n / 80) * (1 - d / (viewR() + 8));
    if (!loud || v > loud.v) loud = { x: f.x, v, r: min(1, f.v / 8) };
  }
  if (loud && !(remains.beat = !remains.beat)) snd.play?.('crunch', loud);
});
function remainsFly(x, z, ux, uz) {
  if (remainsDice() > strewn(x, z) * 1.6) return;
  const f = () => remainsDice() * 2 - 1;
  strew(x, z, -2, 0.7);
  strew(x + ux * 2.5 + f() * 2, z + uz * 2.5 + f() * 2, 2, 0.8);
  bust(x, 0.3, z, ux * 5 + f() * 2.5, 4 + f() * 2, uz * 5 + f() * 2.5, 0.8, remainsDice());
}
// The chip gets only the rows that have changed, four times a second.
on('uniforms', (C) => {
  const R = remains;
  if (!R.t) {
    R.t = tex(REMAINS, REMAINS, gl.R8, gl.LINEAR);
    R.low = 0;
    R.high = REMAINS - 1;
    R.next = 0;
  }
  bindT(12, R.t);
  if (R.high >= R.low && (clk >= R.next || clk < R.next - 1)) {
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, R.low, REMAINS, R.high - R.low + 1, gl.RED, gl.UNSIGNED_BYTE, R.d.subarray(R.low * REMAINS));
    R.low = REMAINS;
    R.high = -1;
    R.next = clk + 0.25;
  }
  C.uFell = 12;
});
on('chipback', () => (remains.t = null), -100);
// For the ground: dust of clay, and over it broken pieces in two sizes, each inside a cell of its own, so that no neighbour has to be asked.
// They lie in heaps with bare ground between them, never as a closed layer: the painted ground comes first. Broken clay in every light, in the colour of the
// soldiers of the place (style.shard), darker by night; what fire is near warms it (shardOn: look/shaders.js), a few edges catch the moon. Ink only at their
// edges. `hold`: water and wet stone keep nothing.
// `uShards` (style.shards of a place) below 1: no dust, only so many single shards, dark, and some of them glint.
// When the colours come back after the last night (uFlood, story/ending-last.js) they light up in the colour of the soldiers round them and go out behind the wave.
const REMAINS_PAINT = `float shardOn=0.;uniform sampler2D uFell;uniform vec3 uShard;uniform float uShards;uniform vec4 uFlood,uShape[12];uniform vec3 uDyes[5];
void remains(inout vec3 c,inout float ink,vec2 p,float g,float hold){float w=length(fwidth(p)),m=texture(uFell,gm(p)).r,lit=0.;if(m<.004)return;vec3 dye=vec3(0);
 if(uFlood.w>0.){vec2 d=p-uFlood.xy;float a=fract(atan(d.y,d.x)/6.28319+1.)*48.,i=floor(a);int s=int(i)%48,t=(s+1)%48;float R=length(d)/mix(uShape[s>>2][s&3],uShape[t>>2][t&3],a-i),e=uFlood.z-R;
  lit=smoothstep(0.,3.,e);hold*=1.-smoothstep(8.,26.,e);dye=uDyes[int(mod(floor(R/8.),5.))];if(hold<.01)return;}
 float n=texture(uDet,p/9.7+.13).r*.6+texture(uDet,p/3.1).r*.4,layer=smoothstep(.4,1.,uShards),few=mix(uShards,max(uShards,.5),lit);
 m=(1.-exp(-m*mix(3.2,5.,uNit)))*hold;m*=smoothstep(.62-.40*m,.80-.30*m,n+.12);
 vec3 clay=uShard*mix(vec3(1),vec3(.71,.64,.63),uNit);c=mix(c,clay*(.70+.4*g),.26*m*layer*smoothstep(.40,.62,n));
 for(int k=0;k<2;k++){float size=k==0?.30:.74;mat2 t=k==0?mat2(.82,.57,-.57,.82):mat2(.36,-.93,.93,.36);vec2 q=t*p/size+float(k)*7.3,i=floor(q),u=q-i-.5;
  vec4 h=fract(sin(vec4(dot(i,vec2(12.99,78.23)),dot(i,vec2(39.35,11.14)),dot(i,vec2(73.16,52.24)),dot(i,vec2(27.17,61.83)))+float(k)*7.)*43758.55);
  if(h.x>m*few*(k==0?.72:.46))continue;float a=h.y*6.283,s=sin(a),o=cos(a),r=.10+.17*h.z*h.z;u-=(h.wy-.5)*.30;float moon=dot(u,vec2(-.55,-.83));u=vec2(o*u.x-s*u.y,s*u.x+o*u.y);
  float e=max(max(u.x+.35*u.y,-u.x+(.5*h.w-.1)*u.y)-r,max(u.y*1.15-.25*u.x,-u.y*1.3+.1*u.x)-r*(.35+.65*h.w)),f=max(w/size,.012),on=smoothstep(f,-f,e),far=clamp(1.35-w*6./size*.3,0.,1.);
  vec3 one=clay*(.66+.62*h.z*h.w+.16*sign(u.x-.02)*step(.4,h.y))*mix(.42,1.,layer);one+=uLite*(.10+.55*step(.80,h.w))*uNit*layer*far*smoothstep(.05+f,.0,abs(e+.02))*smoothstep(.0,.05,moon);
  one+=uLite*(1.-layer)*step(.7,h.w)*pow(.5+.5*sin(uT*.8+h.y*50.),20.)*.7;one=mix(one,dye*1.35,lit);
  c=mix(c,one,on*mix(.6,.95,far));shardOn=max(shardOn,on*layer);ink=mix(ink,ink*.4,on)+.20*far*smoothstep(.035+f,.0,abs(e))*(1.-lit);}}`;
