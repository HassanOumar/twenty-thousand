// ───────── how a giant is painted: one skin of colour over all who hold on to him, one form of light and shade, one bold line round the whole body
// A soldier in a body does not wear a colour of his own: every point of him takes it from the painted skin of the limb he sits on. So a belt is a belt and
// an eye an eye, however crooked they climb. A limb has `paint(q)`: q = where on it (t along it 0 to 1, a round it with 0 in front, s and c = sin and cos of a,
// x, y, z in metres at size 1), and gives [r, g, b, lift]; lift 0 = a dark fold, 0.5 = as the light falls, 1 = bright even in the shade (a face).
// Each skin is painted once in the life of the page (`paintSkins`), into two layers: colour, and which way it faces.
//   What the shaders read of a giant is one sheet of numbers, `giantData`: for each place its spot on the skin, for each bone how it is turned, for each giant his state.
//   A soldier sends 2 + 4 × (place + 32768 × what he does: 0 sits, 1 climbs, 2 flies or lies) + ink as iC.w (see `bodyInk`).
const bodyInk = (i) => {
  const m = gMode[i],
    s = gSlot[i];
  if (m === SEAT && s >= 0) return 2 + 4 * s + clamp(aw[i], -0.45, 1.3);
  if (m === CLIMB && s >= 0) return 2 + 4 * (s + 32768) + clamp(aw[i], 0, 1);
  // whoever has just lost his hold keeps the colour for a while: a giant bursts into gold and jade, not into grey
  if (m >= TUMBLE && gWas[i] >= 0) return 2 + 4 * (gWas[i] + 65536) + clamp(1 - (clk - gFell[i]) / 2.6, 0, 1);
  return clamp(aw[i], 0, 1);
};
// for the painters of skins: from colour a to b, and a soft step
const dyed = (a, b, k) => ((k = clamp(k, 0, 1)), [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3] ?? 0.5, b[3] ?? 0.5, k)]);
const soft = (a, b, x) => ((x = clamp((x - a) / (b - a), 0, 1)), x * x * (3 - 2 * x));
// the pigments. Red stays dark: the bright red is the hero's. A fourth number is the lift, see above
const HUES = {
  ink: [0.055, 0.05, 0.075],
  lack: [0.085, 0.075, 0.125], // black lacquer
  soot: [0.03, 0.025, 0.04, 0.15],
  indigo: [0.09, 0.14, 0.33],
  blue: [0.12, 0.29, 0.56],
  sky: [0.42, 0.66, 0.8],
  foam: [0.94, 0.95, 0.93, 0.72],
  paper: [0.92, 0.87, 0.74],
  mask: [0.95, 0.86, 0.72, 0.85], // a painted face: bright even in the shade
  bone: [0.76, 0.81, 0.89, 0.62], // the cold skin of the Emperor
  pall: [0.32, 0.36, 0.5, 0.4], // and its folds
  gold: [0.8, 0.54, 0.13],
  pale: [0.95, 0.77, 0.36, 0.62], // gold where the light lies
  bronze: [0.36, 0.23, 0.1],
  straw: [0.72, 0.53, 0.23],
  thatch: [0.46, 0.31, 0.12],
  red: [0.32, 0.035, 0.04],
  wine: [0.17, 0.02, 0.04],
  jade: [0.13, 0.42, 0.34],
  deep: [0.04, 0.17, 0.19],
  mint: [0.5, 0.76, 0.6],
  ivory: [0.96, 0.93, 0.84, 0.72],
  sea: [0.05, 0.1, 0.27],
  glass: [0.2, 0.56, 0.66, 0.6],
};
// a lick of the brush: 1 where |d| is less than w, soft at its edge
const lick = (d, w, edge = 0.1) => 1 - soft(w - edge, w + edge, abs(d));
// scales, tiles, straw: rows that lie over each other, the rounded ends towards smaller v; each is 1 wide and 1 long. [how near its dark edge, 0 at its end to 1 where it slips under the next]
function scaly(u, v, sharp = 0.5) {
  const row = floor(v),
    f = v - row,
    w = u + (row & 1) * 0.5,
    x = w - floor(w) - 0.5,
    y = sharp * (1 - sqrt(max(0, 1 - 4 * x * x)));
  return [lick(f - y, 0.1, 0.07), f > y ? (f - y) / 1.5 : (f + 1 - sharp * (1 - sqrt(max(0, 1 - 4 * (0.5 - abs(x)) ** 2)))) / 1.5];
}
const SKINW = 128, // round a limb
  SKINH = 64, // along it
  SKINS = 128, // so many can be painted; the way they face lies as many layers further on
  GDW = 1024, // the sheet of numbers: 512 places in a row, two dots each; then the bones, one dot each; then the giants
  GDB = Math.ceil(MAXS / 512),
  GDG = GDB + 1,
  giantData = new Float32Array(GDW * (GDG + 1) * 4),
  giantSkin = { bone: null, skin: null, of: {}, n: 0, made: [], fresh: [1e9, -1] }; // of[kind]: the layer of every bone; made: what waits for the chip; fresh: rows of places to be sent
const unpainted = () => [0.5, 0.4, 0.32];
// paints the skins of a kind, a few rows at a time (one step of the generator)
function* paintSkins(kind, bones, radii, S) {
  if (!hasScreen || giantSkin.of[kind]) return;
  const of = [],
    known = new Map();
  let n = 0;
  for (const b of bones) {
    const f = b.paint || unpainted;
    if (!known.has(f)) known.set(f, n++);
    of.push(known.get(f));
  }
  const first = giantSkin.n;
  if (first + n > SKINS) return;
  giantSkin.n += n;
  giantSkin.of[kind] = of.map((k) => k + first);
  const q = { t: 0, a: 0, s: 0, c: 0, x: 0, y: 0, z: 0 };
  for (const [f, layer] of known) {
    const k = of.indexOf(layer),
      b = bones[k],
      len = b.len / S,
      col = new Uint8Array(SKINW * SKINH * 4),
      way = new Uint8Array(SKINW * SKINH * 4);
    for (let j = 0; j < SKINH; j++) {
      if (j % 8 === 7) yield;
      const t = j / (SKINH - 1),
        e = min(BK - 1.001, t * (BK - 1)),
        o = (k * BK + (e | 0)) * 3,
        g = e % 1,
        R0 = [0, 1, 2].map((m) => lerp(radii[o + m], radii[o + 3 + m], g) / S),
        D = [0, 1, 2].map((m) => ((radii[o + 3 + m] - radii[o + m]) * (BK - 1)) / S / len);
      for (let i = 0; i < SKINW; i++) {
        const a = ((i + 0.5) / SKINW) * TAU,
          s = sin(a),
          c = cos(a),
          w = (j * SKINW + i) * 4;
        q.t = t;
        q.a = a > PI ? a - TAU : a;
        q.s = s;
        q.c = c;
        q.x = R0[0] * s;
        q.y = t * len;
        q.z = R0[2] + R0[1] * c;
        const v = f(q);
        col[w] = clamp(v[0], 0, 1) * 255;
        col[w + 1] = clamp(v[1], 0, 1) * 255;
        col[w + 2] = clamp(v[2], 0, 1) * 255;
        col[w + 3] = clamp(v[3] ?? 0.5, 0, 1) * 255;
        const T = norm([D[0] * s, 1, D[2] + D[1] * c]);
        let N = norm(cross(T, [R0[0] * c, 0, -R0[1] * s]));
        if (N[0] * s + N[2] * c + N[1] * (t - 0.5) * 0.5 < 0) N = [-N[0], -N[1], -N[2]];
        for (let m = 0; m < 3; m++) way[w + m] = (N[m] * 0.5 + 0.5) * 255;
        way[w + 3] = 255;
      }
    }
    giantSkin.made.push([layer + first, col, way]);
  }
}
// where a point of a limb (metres, in the axes of its bone) lies on its skin: [t, a]; out: which way he who stands there looks
function onSkin(radii, k, len, x, y, z, out) {
  const t = clamp(y / len, 0, 1),
    e = min(BK - 1.001, t * (BK - 1)),
    o = (k * BK + (e | 0)) * 3,
    g = e % 1,
    rx = max(0.05, lerp(radii[o], radii[o + 3], g)),
    rz = max(0.05, lerp(radii[o + 1], radii[o + 4], g)),
    X = x / rx,
    Z = (z - lerp(radii[o + 2], radii[o + 5], g)) / rz;
  // a thin blade (a flag, an ear) has only two sides: there the longer way decides, or its picture would creep round the edge
  if (rx < rz * 0.5) return [t, atan2(Math.sign(out[0] || 1) * sqrt(max(0.001, 1 - min(1, Z * Z))), clamp(Z, -1, 1))];
  if (rz < rx * 0.5) return [t, atan2(clamp(X, -1, 1), Math.sign(out[2] || 1) * sqrt(max(0.001, 1 - min(1, X * X))))];
  return [t, atan2(X, Z)];
}
// the same for a soldier: his middle, and how it changes towards his head and to his side. p, N, A: his place, where he looks, where his head is
function skinSpot(radii, k, len, p, N, A) {
  const side = cross(A, N),
    at = (v, q) => onSkin(radii, k, len, p[0] + v[0] * q, p[1] + v[1] * q, p[2] + v[2] * q, N),
    dif = (a, b) => atan2(sin(a - b), cos(a - b)),
    m = at(A, 0),
    [h, f, r, l] = [at(A, 0.6), at(A, -0.5), at(side, 0.25), at(side, -0.25)];
  return [m[0], m[1] / TAU, (h[0] - f[0]) / 1.1, dif(h[1], f[1]) / 1.1 / TAU, (r[0] - l[0]) / 0.5, dif(r[1], l[1]) / 0.5 / TAU];
}
// the places of a new giant go onto the sheet
function giantPlaces(g, all) {
  if (!hasScreen) return;
  const of = giantSkin.of[g.kind];
  all.forEach((a, j) => {
    const s = g.slot0 + j,
      o = s * 8,
      k = a.lay === 9 || !of ? -1 : of[a.k];
    if (a.spot) giantData.set(a.spot, o);
    giantData[o + 6] = g.bone0 + a.k + 512 * (a.thin ? 0 : min(a.lay, 3)) + 4096 * (g.bones[a.k].part || 0);
    giantData[o + 7] = k < 0 ? -1 - g.no : k + 256 * g.no;
  });
  const F = giantSkin.fresh;
  F[0] = min(F[0], floor(g.slot0 / 512));
  F[1] = max(F[1], floor((g.slot0 + all.length) / 512));
}
// how a bone is turned, as one dot (a quaternion): that is all the light needs to know of it
function boneTurn(b, o) {
  const m = boneM,
    q = b * 16 + 3, // the axes X, Y, Z
    [a, B, c, d, e, f, g, h, k] = [m[q], m[q + 1], m[q + 2], m[q + 3], m[q + 4], m[q + 5], m[q + 6], m[q + 7], m[q + 8]],
    half = (v) => 0.5 * sqrt(max(0, 1 + v));
  giantData[o] = half(a - e - k) * (f < h ? -1 : 1);
  giantData[o + 1] = half(e - a - k) * (g < c ? -1 : 1);
  giantData[o + 2] = half(k - a - e) * (B < d ? -1 : 1);
  giantData[o + 3] = half(a + e + k);
}
// How each of them is just now: how far the colour has run over him, how badly he is hurt, how far the light has broken through him
function giantState(g, o) {
  const d = giantData,
    ends = g.ends || g.fall,
    K = g.K.fight;
  // he builds himself out of clay; then, at the stroke of the gong, the colour runs over him from where he stands
  const speed = (g.toy ? 26 : 13) * g.S * sqrt(max(1, g.h / 17));
  if (g.mode === 'rise') g.tinted = 0;
  else if (g.melt) g.tinted = max(0, min(g.tinted, 30 * g.S) - (clk - (g.tintT ?? clk)) * 24 * g.S);
  else g.tinted = (g.tinted || 0) + (clk - (g.tintT ?? clk)) * speed * (0.6 + 0.05 * (g.tinted || 0));
  g.tintT = clk;
  const worn = g.phases > 1 ? (g.phase - 1) / (g.phases - 1) : 0,
    part = g.full ? 1 - clamp(g.life / g.full, 0, 1) : 0,
    hurt = ends ? 1 : clamp(worn * 0.75 + part * (g.phases > 1 ? 0.25 : 0.8), 0, 1);
  g.sore = (g.sore ?? 0) + (hurt - (g.sore ?? 0)) * 0.05;
  d[o] = g.tinted > 90 ? 1e4 : g.tinted;
  d[o + 1] = g.sore;
  d[o + 2] = !ends ? 0 : g.ends ? 0.01 + g.ends.t * 26 * g.S : 0.01 + g.mt * 9 * g.S;
  d[o + 3] = min(1, g.beaten || 0) * 0.9 + (g.K.cold ? 1 : 0); // below 1: how brightly a blow flashes on him; and 1 more for the cold light of the Emperor
  const heart = ends && K ? (g.ends ? [g.ends.x, g.ends.y, g.ends.z] : K.heart(g)) : g.K.from ? g.K.from(g) : [g.x, 0, g.z];
  d.set(heart, o + 4);
  d[o + 7] = g.seated / g.max;
}
on('uniforms', () => {
  if (!giants.length && !giantSkin.made.length) return;
  const T = gl.TEXTURE_2D_ARRAY,
    q = giantSkin;
  if (!q.bone) {
    q.bone = tex(GDW, GDG + 1, gl.RGBA32F, gl.NEAREST);
    q.skin = gl.createTexture();
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(T, q.skin);
    gl.texStorage3D(T, 1, gl.RGBA8, SKINW, SKINH, SKINS * 2);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(T, k, v); // prettier-ignore
    q.fresh = [0, GDB - 1];
  }
  gl.activeTexture(gl.TEXTURE15);
  gl.bindTexture(T, q.skin);
  for (const [layer, col, way] of q.made.splice(0)) {
    gl.texSubImage3D(T, 0, 0, 0, layer, SKINW, SKINH, 1, gl.RGBA, gl.UNSIGNED_BYTE, col);
    gl.texSubImage3D(T, 0, 0, 0, layer + SKINS, SKINW, SKINH, 1, gl.RGBA, gl.UNSIGNED_BYTE, way);
  }
  bindT(14, q.bone);
  const send = (y, n) => gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, GDW, n, gl.RGBA, gl.FLOAT, giantData, y * GDW * 4);
  if (q.fresh[1] >= q.fresh[0]) send(q.fresh[0], q.fresh[1] - q.fresh[0] + 1);
  q.fresh = [1e9, -1];
  for (let b = 0; b < boneTop; b++) boneTurn(b, (GDB * GDW + b) * 4);
  for (const g of giants) giantState(g, (GDG * GDW + g.no * 4) * 4);
  send(GDB, 2);
  gl.activeTexture(gl.TEXTURE0);
});
// for the figures. giantPart: 0 = no giant, else 1 + his place + what he does; takes the ink out of w. giantInk: his colour and his outline key.
// (a macro hands over the point he is painted at: GIANT_INK stands before the names that the figures give to it)
const GIANT_INK = `
#define giantInk(c,key,part,ink,own) giantPaint(c,key,part,ink,own,vP,N,vO,dt.b)
uniform highp sampler2D uGiantAt;uniform highp sampler2DArray uGiantSkin;
float giantPart(inout float w){if(w<1.5)return 0.;float p=floor((w-1.5)/4.);w-=2.+4.*p;return p+1.;}
float giantAwake(float ink){return mix(1.,mix(.36,1.,smoothstep(-.15,.8,ink)),1.-uNit);} // by day the lit side is only half painted
const vec3 CLAY=vec3(.60,.37,.23);vec4 giantRow(int x,int y){return texelFetch(uGiantAt,ivec2(x,y),0);}
// three tones, as a painter lays them: the fold, the form, the light on what faces up
vec3 giantTone(vec3 c,vec3 M,float g){float e=dot(M,normalize(vec3(uSun.x*.7,1.,.55)))*.5+.5+(g-.5)*.18,a=smoothstep(.36,.47,e),b=smoothstep(.72,.86,e);
 return mix(c*mix(vec3(.46,.42,.54),vec3(.94,.92,.90),a)+b*(c*.26+.03),c*mix(vec3(.34,.35,.56),vec3(.98,.90,.90),a)+b*(c*vec3(.78,.68,.46)+vec3(.045,.04,.05)),uNit);}
void giantPaint(inout vec3 c,inout float key,float part,float ink,float own,vec3 P,vec3 N,vec3 q,float g){
 int id=int(part-.5),s=id&32767,does=id>>15;vec4 w=giantRow((s&511)*2+1,s>>9);
 float no=w.w<0.?-1.-w.w:floor(w.w/256.),limb=floor(w.z/4096.),deep=floor((w.z-limb*4096.)/512.),L=dot(c,vec3(.35,.5,.15)),men=.72+.62*min(L,1.);
 key=does==2?.8+.5*own:3.9+limb*.4+(own-.5)*mix(.18,.08,uNit)+(does==1?.35:0.);if(ink>5.)return;
 if(w.w<0.||does==1){c=giantTone(CLAY,N,g)*men;return;} // who has no place in the picture yet: fired clay
 vec4 u=giantRow((s&511)*2,s>>9);vec2 k=u.xy+u.zw*(q.y-.6)+w.xy*q.x;float layer=w.w-256.*no;vec3 uv=vec3(k.y,(clamp(k.x,0.,1.)*63.+.5)/64.,layer);
 vec4 skin=textureLod(uGiantSkin,uv,0.);
 if(does==2){c=mix(c,giantTone(skin.rgb,N,g)*men,smoothstep(0.,.5,ink));return;} // he flies: his colour stays with him for a while
 vec4 how=giantRow(int(no)*4,${GDG});float cold=step(1.,how.w);bool calm=how.x>9e3&&how.z<=0.; // calm: he neither gets his colour just now nor breaks
 vec3 fire=mix(mix(vec3(.95,.36,.06),vec3(1.7,.62,.12),uNit),mix(vec3(.4,.7,.9),vec3(.7,1.35,1.9),uNit),cold),v; // embers; in the Emperor burns a cold light
 if(deep>.5)v=mix(skin.rgb*men*mix(vec3(.24),vec3(.17,.17,.25),uNit),fire*(.5+.7*g),how.y*smoothstep(.62,.9,own)); // who sits inside is dark; when he is hurt, one here and there glows, and one sees it through the holes
 else{
  vec3 n=textureLod(uGiantSkin,uv+vec3(0.,0.,${SKINS}.),0.).xyz*2.-1.;int b=int(w.z-limb*4096.-deep*512.);vec4 o=giantRow(b,${GDB});
  vec3 M=normalize(n+2.*cross(o.xyz,cross(o.xyz,n)+o.w*n)+N*.40);
  v=giantTone(skin.rgb,M,g);float lift=skin.a*2.-1.;v=lift>0.?mix(v,skin.rgb*mix(1.04,1.42,uNit),lift*.8):v*(1.+.62*lift);v*=men;
  v+=mix(vec3(.34,.42,.70),vec3(.42,.66,1.15),cold)*uNit*.62*smoothstep(.50,.92,1.-max(dot(M,normalize(uEye-P)),0.))*(.35+.65*smoothstep(-.3,.6,M.y)); // the cold light of the night along his edge
 }
 vec4 d=vec4(0.);if(how.y>.02||how.z>0.)d=textureLod(uDet,(vec2(k.y*2.,k.x)+layer*.37)*.5,2.);
 if(how.y>.02&&deep<.5){float z=.24*smoothstep(.13,.0,min(k.x,1.-k.x))+.5*(d.r-.5)-.17+.10*how.y,crack=smoothstep(.14,.40,d.g)*smoothstep(.15,.6,how.y);
  v=mix(v,vec3(.035,.02,.03),max(smoothstep(0.,.05,z),crack*.6)*min(.8,how.y*1.8)); // burnt round the joints and in the cracks,
  v+=fire*how.y*(.80+.20*sin(uT*2.1+own*5.+layer))*(smoothstep(.05,.13,z)*(.3+.7*g)*.85+crack*smoothstep(-.10,.04,z)*.45);} // and there it glows
 if(!calm){float R=length(P-giantRow(int(no)*4+1,${GDG}).xyz);
  if(how.x<9e3){float f=how.x-R+(g-.5)*4.;v=mix(giantTone(CLAY,N,g)*men*(deep<.5?1.:.5),v,smoothstep(0.,1.,f))+mix(vec3(.55,.36,.08),vec3(1.5,.92,.26),uNit)*smoothstep(-.8,.3,f)*smoothstep(2.2,.3,f);} // the colour runs over him, gold at its edge
  if(how.z>0.){float f=how.z-R+(g-.5)*2.,l=smoothstep(.10,.30,d.g);v=mix(v,v*.45,smoothstep(0.,5.,f));v+=mix(vec3(.9,.66,.3),vec3(2.4,1.7,.8),uNit)*(smoothstep(0.,1.5,f)*l+smoothstep(-1.5,0.,f)*smoothstep(2.5,0.,f)*.9);}} // he breaks: light runs out of his heart through every crack
 c=v+(how.w-cold)*vec3(.33,.18,.09);}`;
// The hole of the open heart (uLamp: giants/fight.js). p = the point on the body
const GIANT_OPEN = `uniform vec4 uLamp;void giantOpen(vec3 p,inout vec3 c,inout float key){
 if(uLamp.w>0.){float q=length(p-uLamp.xyz)/uLamp.w,on=min(uLamp.w*.7,1.);c*=mix(1.,.26+.9*exp(-max(q-1.,0.)*1.3),on);c=mix(c,vec3(.012,.008,.012),smoothstep(1.12,.95,q));c+=vec3(1.9,.95,.28)*smoothstep(.16,.05,abs(q-1.14))*on;}}`;
// For the last pass: at = where, p = one point of the picture, w = how thick. The line runs outside the body and follows its large form, not
// every spear and elbow: it is drawn where a small part of the surroundings is body. Gaps in the body and folds between limbs get shade, no line.
const GIANT_LINE = `uniform float uGiants;vec3 giantLine(vec3 q,vec2 at,vec2 p,float w){if(uGiants<.5)return q;float n=0.,hi=0.,lo=9.;
 // the wide ring first: where it meets no body there is none, and that is most of the picture
 for(int i=0;i<16;i++){if(i==8&&n<.5)return q;float a=float(i)*.7854+(i<8?.3927:0.),v=pic(at+vec2(cos(a),sin(a))*p*w*(i<8?3.4:1.6)).a;if(v>2.6){n+=1.;hi=max(hi,v);if(i>7)lo=min(lo,v);}}
 n/=16.;
 // a gap between soldiers is no edge: all round it, further out, there is body again
 float far=0.;if(n>.18&&n<.8)for(int i=0;i<8;i++){float a=float(i)*.7854+.2;far+=step(2.6,pic(at+vec2(cos(a),sin(a))*p*w*11.).a)*.125;}float me=smoothstep(2.3,2.9,pic(at).a),edge=smoothstep(.09,.20,n)*smoothstep(.70,.56,n)*(1.-me)*(1.-smoothstep(.7,.82,far)),hole=max(smoothstep(.56,.70,n),smoothstep(.7,.82,far)*smoothstep(.2,.4,n))*(1.-me),fold=smoothstep(.22,.34,hi-lo)*me*step(.8,n);
 vec3 l=mix(uLine*(1.-.6*smoothstep(.15,.4,uNit)),uLine/max(uLine.r,max(uLine.g,uLine.b)),smoothstep(.52,.62,uNit));l=mix(l,mix(l,vec3(.34,.42,.62),uNit),clamp(uGiants-1.,0.,1.));q=mix(q,q*.45,max(hole,fold*.75));return mix(q,l,edge*.96);}`;
// eyes that burn, seen from far away; a glow on the ground before the giant
on('lights', () => {
  for (const g of giants) {
    let x = 0,
      z = 0,
      n = 0;
    for (const s of g.eyes) {
      const i = sWho[s];
      if (i < 0 || i >= nA || st[i] !== 2 || gSlot[i] !== s || gMode[i] !== SEAT) continue;
      const o = sBone[s] * 16,
        q = s * 9,
        M = boneM,
        out = 0.3 * g.S,
        X = sLoc[q] + sLoc[q + 3] * out,
        Y = sLoc[q + 1] + sLoc[q + 4] * out,
        Z = sLoc[q + 2] + sLoc[q + 5] * out;
      // seen from behind or from the side of his head there is nothing to see of it
      const nx = M[o] * sLoc[q + 3] + M[o + 3] * sLoc[q + 4] + M[o + 6] * sLoc[q + 5],
        ny = M[o + 1] * sLoc[q + 3] + M[o + 4] * sLoc[q + 4] + M[o + 7] * sLoc[q + 5],
        nz = M[o + 2] * sLoc[q + 3] + M[o + 5] * sLoc[q + 4] + M[o + 8] * sLoc[q + 5],
        seen = clamp((-(nx * cam.f[0] + ny * cam.f[1] + nz * cam.f[2]) - 0.05) * 4, 0, 1);
      if (seen > 0.02 && iGem.n < iGem.max - 40) {
        const e = iGem.n++ * 4;
        iGem.d[e] = M[o] + M[o + 3] * X + M[o + 6] * Y + M[o + 9] * Z;
        iGem.d[e + 1] = M[o + 1] + M[o + 4] * X + M[o + 7] * Y + M[o + 10] * Z;
        iGem.d[e + 2] = M[o + 2] + M[o + 5] * X + M[o + 8] * Y + M[o + 11] * Z - iGem.d[e + 1] * M[o + 14];
        iGem.d[e + 3] = -1.75 * g.S * seen * (1 + 0.07 * sin(clk * 13 + s));
      }
      x += px[i];
      z += pz[i];
      n++;
    }
    // in the black hall a body would vanish: a lamp from below on either side (the Emperor has his own, giants/emperor.js)
    if (place.id === 'palace' && g.kind !== 'emperor' && !g.gone) {
      const q = min(1, g.t / 4),
        h = (g.top || g.h) * 0.45;
      for (const o of [-1, 1]) light(g.x + o * 9 * g.S, g.z + 10 * g.S, 24 * g.S, h, 2.6 * q, 1.6 * q, 0.65 * q, 0);
    }
    if (n) light(x / n + sin(g.a) * 3, z / n + cos(g.a) * 3, 15 * g.S, 5, 2.6, 1.0, 0.24, 0);
  }
});
// while one stands the moon (or the sun) hangs lower and the shade is deeper, so that he throws a long shadow. For day() in look/daylight.js
let giantShade = 0;
on('step', (dt) => (giantShade += ((giants.length ? 1 : 0) - giantShade) * (1 - exp(-0.8 * dt))));
function giantSun(sky) {
  const k = giantShade;
  if (k < 0.01) return;
  const [x, y, z] = sky.sun;
  sky.sun = [x, lerp(y, min(y, 0.4), k), z];
  sky.sh = lerp(sky.sh, max(sky.sh, 0.95), k * sky.nit);
  sky.tint = sky.tint.map((v) => lerp(v, v * lerp(0.92, 0.5, sky.nit), k));
}
