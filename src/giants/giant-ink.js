// ───────── how a giant is painted: one bold line round the whole body, a lit and a dark side, burning eyes
// A soldier who sits in a body sends 2 + 4 × (part + 8 × dye) + ink as iC.w (see `bodyInk`). part = which limb he belongs to (field `part` of
// a bone, 0 to 7), dye = the colour of the robes that stand there (field `dye`):
// where two limbs of one giant lie on each other there is a finer line. The shaders of the figures and the last pass call what stands here.
const bodyInk = (i) => {
  const m = gMode[i],
    s = gSlot[i];
  if (m !== SEAT && m !== CLIMB) return clamp(aw[i], 0, 1);
  return 2 + (s < 0 ? 0 : 4 * (bonePart[sBone[s]] + (m === SEAT ? 8 * sDye[s] : 0))) + clamp(aw[i], -0.45, 1.3);
};
// the robes a body can be made of. Red stays dark: the bright red is the hero's
const DYE = { PAPER: 1, GOLD: 2, BLACK: 3, RED: 4, SKIN: 5, JADE: 6, BLUE: 7 };
const DYES = [
  [0.9, 0.84, 0.7],
  [0.66, 0.46, 0.15],
  [0.055, 0.048, 0.06],
  [0.26, 0.035, 0.04],
  [0.8, 0.7, 0.6],
  [0.2, 0.48, 0.4],
  [0.15, 0.22, 0.46],
];
// for the figures. giantPart: 0 = no giant, else 1 + limb + 8 × dye; takes the ink out of w. giantInk: his colour and his outline key
const GIANT_INK = `float giantPart(inout float w){if(w<1.5)return 0.;float p=floor((w-1.5)/4.);w-=2.+4.*p;return p+1.;}
float giantAwake(float ink){return mix(1.,mix(.36,1.,smoothstep(-.15,.8,ink)),1.-uNit);} // by day the lit side is only half painted
const vec3 DYES[7]=vec3[7](${DYES.map((d) => `vec3(${d.map((v) => v.toFixed(3))})`)});
void giantInk(inout vec3 c,inout float key,float part,float ink,float own){int dye=int(part-.5)/8;part-=float(dye*8);key=3.9+part*.4+(own-.5)*mix(.18,.08,uNit);if(ink>5.)return;if(dye>0)c=DYES[dye-1]*(.6+.95*dot(c,vec3(.35,.5,.15)));float lit=smoothstep(.95,-.25,ink);
 vec3 warm=dye>0?c*vec3(1.75,1.62,1.36)+vec3(.09,.075,.05):c*vec3(2.2,1.75,1.15)+vec3(.20,.135,.06),cold=c*vec3(1.25,1.12,1.25)+vec3(.070,.055,.072);c=mix(c,mix(cold,warm,lit),smoothstep(.25,.8,uNit));c=mix(c,c*mix(vec3(.85,.83,.88),vec3(1.22,1.17,1.07),lit),1.-uNit);}`;
// The hole of the open heart (uLamp: giants/fight.js). p = the point on the body
const GIANT_OPEN = `uniform vec4 uLamp;void giantOpen(vec3 p,inout vec3 c,inout float key){
 if(uLamp.w>0.){float q=length(p-uLamp.xyz)/uLamp.w,on=min(uLamp.w*.7,1.);c*=mix(1.,.26+.9*exp(-max(q-1.,0.)*1.3),on);c=mix(c,vec3(.012,.008,.012),smoothstep(1.12,.95,q));c+=vec3(1.9,.95,.28)*smoothstep(.16,.05,abs(q-1.14))*on;}}`;
// For the last pass: at = where, p = one point of the picture, w = how thick. The line runs outside the body and follows its large form, not
// every spear and elbow: it is drawn where a small part of the surroundings is body. Gaps in the body and folds between limbs get shade, no line.
const GIANT_LINE = `uniform float uGiants;vec3 giantLine(vec3 q,vec2 at,vec2 p,float w){if(uGiants<.5)return q;float n=0.,hi=0.,lo=9.;
 for(int i=0;i<16;i++){float a=float(i)*.7854+(i<8?0.:.3927),v=pic(at+vec2(cos(a),sin(a))*p*w*(i<8?1.6:3.4)).a;if(v>2.6){n+=1.;hi=max(hi,v);if(i<8)lo=min(lo,v);}}
 if(n<.5)return q;n/=16.;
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
      if (iGem.n < iGem.max - 40) {
        const e = iGem.n++ * 4;
        iGem.d[e] = M[o] + M[o + 3] * X + M[o + 6] * Y + M[o + 9] * Z;
        iGem.d[e + 1] = M[o + 1] + M[o + 4] * X + M[o + 7] * Y + M[o + 10] * Z;
        iGem.d[e + 2] = M[o + 2] + M[o + 5] * X + M[o + 8] * Y + M[o + 11] * Z - iGem.d[e + 1] * M[o + 14];
        iGem.d[e + 3] = -1.75 * g.S * (1 + 0.07 * sin(clk * 13 + s));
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
