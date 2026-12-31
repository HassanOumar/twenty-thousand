// ───────── signs on the ground: what will be hit, what is wet, what wants to be ringed
//   omen({ x, z, r, dur, f })               a round place that is hit after `dur` seconds: red and hatched, it fills from the edge to the middle, then f(omen)
//   omen({ x, z, a, len, hw, dur, f })      a lane from (x, z) in the direction a, `hw` metres to each side
//   omen({ …, soft: true })                 a round place: water, only dangerous for the line.  A lane: arrows in ink, a block will run here
//   ringSign(x, z, r)                       this frame: a running dashed circle in gold, which always means "draw round this"
//   puddle(x, z, r, life)                   wet ground: the line does not hold there
let omens = [],
  wet = [],
  beats = []; // the drummer's rings
const inOmen = (o, x, z, more = 0) => {
  const dx = x - o.x,
    dz = z - o.z;
  if (o.r) return dx * dx + dz * dz < (o.r + more) ** 2;
  const c = sin(o.a),
    s = cos(o.a),
    f = dx * c + dz * s;
  return f > -more && f < o.len + more && abs(dx * s - dz * c) < o.hw + more;
};
// What is not red is safe: a blow only hits whoever stands at least 0.3 m inside the painted edge, never somebody beside it. Whatever runs along a lane asks this too
const INSIDE = 0.3;
const inRed = (o) => inOmen(o, hero.x, hero.z, -INSIDE);
const redUnder = () => omens.some((o) => !o.soft && inRed(o));
function omen(o) {
  o.t = 0;
  o.sd = R();
  omens.push(o);
  emit('omen', o);
  return o;
}
// A danger always leaves one way open. False: if `o` were placed as well, the hero could not run to any place that nothing hits. Whoever places one asks first
function wayOut(o) {
  const list = omens.filter((q) => !q.soft && !q.circle && !q.flood && (q.r || q.len));
  if (!list.length) return true;
  list.push({ t: 0, ...o });
  const h = hero;
  let left = 9;
  for (const q of list) if (inOmen(q, h.x, h.z, 0.4)) left = min(left, max(0.1, q.dur - q.t));
  for (const d of [0, 2.5, 5, 7.5]) {
    if (d > left * 7.5) break;
    for (let k = 0; k < (d ? 12 : 1); k++) {
      const x = h.x + sin((k * PI) / 6) * d,
        z = h.z + cos((k * PI) / 6) * d,
        c = clampCell(x, z);
      if (abs(x) < HALF - 1.5 && abs(z) < HALF - 1.5 && !solid[c] && awc[c] < 4 && !list.some((q) => inOmen(q, x, z, 0.4))) return true;
    }
  }
  return false;
}
function puddle(x, z, r, life = 11) {
  if (wet.length > 9) wet.shift();
  wet.push({ x, z, r, life, t: 0, sd: R() });
  douse(x, z, r);
}
// the line goes out in water, and one sees it: a little steam rises wherever it lay
function douse(x, z, r) {
  if (!line.hang && !line.sure)
    for (const p of line.pts)
      if ((p[0] - x) ** 2 + (p[1] - z) ** 2 < r * r)
        for (let k = 0; k < 2; k++)
          puff(p[0], 0.2, p[1], rr(-0.4, 0.4), rr(1, 2.4), rr(-0.4, 0.4), rr(0.22, 0.45), rr(0.5, 1), 0.93, 0.95, 0.97, 0.6);
  cutLine(x, z, r);
}
const isWet = (x, z) => {
  for (const w of wet) if ((w.x - x) ** 2 + (w.z - z) ** 2 < w.r * w.r) return true;
  return false;
};
on('reset', () => {
  omens = [];
  wet = [];
  beats = [];
});
on('win', () => (omens = []));
on('step', (dt) => {
  if (winT >= 0) omens = omens.filter((o) => o.soft); // the night is won: nothing threatens any more, whatever was still on its way
  for (let k = omens.length; k--; ) {
    const o = omens[k];
    o.t += dt;
    if (o.t < o.dur) continue;
    // `until`: the red stays full as long as somebody still runs along it
    if (o.until && o.t < o.dur + 7 && o.until()) {
      if (!o.full && !o.off) o.f?.(o);
      o.full = 1;
      continue;
    }
    omens.splice(k, 1);
    if (!o.off && !o.full) o.f?.(o);
  }
  for (let k = wet.length; k--; ) {
    const w = wet[k];
    w.t += dt;
    if (w.t > w.life) wet.splice(k, 1);
    else if (tick % 4 === 0 && w.t < w.life - 1.2 && (hero.x - w.x) ** 2 + (hero.z - w.z) ** 2 < (w.r + 5) ** 2)
      douse(w.x, w.z, w.r * min(1, w.t * 4));
  }
  for (let k = beats.length; k--; ) if ((beats[k].t += dt) > beats[k].life) beats.splice(k, 1);
});

// ───────── drawing them: flat on the ground, once behind the soldiers and once faintly through them, so that a crowd never hides a danger
let signs = null;
// where the hero stands in the picture, in points: x and y of his feet, his height, half his width
function manOnScreen(m) {
  const at = (y) => {
      const w = m[3] * hero.x + m[7] * y + m[11] * hero.z + m[15];
      return [0, 1].map((k) => (((m[k] * hero.x + m[k + 4] * y + m[k + 8] * hero.z + m[k + 12]) / w) * 0.5 + 0.5) * (k ? H : W));
    },
    a = at(0),
    b = at(1.7);
  return [a[0], a[1], max(b[1] - a[1], 1), hypot(b[0] - a[0], b[1] - a[1]) * 0.55];
}
const signList = [];
// `over`: 1 for a round red place that lies on a red lane; it gets a dark ground and a dark edge, or red on red would hide it
function sign(x, z, hx, hz, a, q, al, kind, sd = 0, over = 0) {
  if (signList.length < 90) signList.push([x, z, hx, hz, sin(a), cos(a), q, al, kind, sd, over, 0]);
}
const onLane = (o) =>
  omens.some((l) => {
    if (l.r || l.soft) return false;
    const s = sin(l.a),
      c = cos(l.a),
      along = (o.x - l.x) * s + (o.z - l.z) * c;
    return along > -o.r && along < l.len + o.r && abs((o.x - l.x) * c - (o.z - l.z) * s) < l.hw + o.r;
  });
const ringSign = (x, z, r, al = 1) => sign(x, z, r, r, 0, 0, al, 4);
function makeSigns() {
  const inst = new Inst(96, 3);
  return {
    inst,
    va: inst.va(),
    p: prog(
      `layout(location=0) in vec4 iA;layout(location=1) in vec4 iB;layout(location=2) in vec4 iC;uniform mat4 uVP;out vec2 c,w;flat out vec4 a,b,k;
void main(){c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;a=iA;b=iB;k=iC;vec2 l=c*(iA.zw+.35);c=l/iA.zw;vec2 p=iA.xy+vec2(iB.y,-iB.x)*l.x+iB.xy*l.y;w=p;gl_Position=uVP*vec4(p.x,.06,p.y,1);}`,
      // one colour, one meaning (docs/READING.md): gold = mine, draw here; red = get out, it fills from the edge to the middle; ink arrows = they run here
      `in vec2 c,w;flat in vec4 a,b,k;uniform sampler2D uDet;uniform float uT,uDim,uNit,uFill;uniform vec3 uInk;uniform vec4 uMan;uniform vec3 uBy;out vec4 o;
vec4 over(vec4 u,vec3 c,float a){a=clamp(a,0.,1.);return u*(1.-a)+vec4(c*a,a);}
void main(){vec2 m=c*a.zw;float n=texture(uDet,m*.07+k.y*7.).r,r=length(c),R=a.z,q=b.z,t=k.x;vec4 v=vec4(0);
 vec3 red=mix(vec3(.70,.05,.06),vec3(.94,.14,.11),uNit),dark=vec3(.11,.03,.04),bone=mix(vec3(.98,.94,.86),vec3(1.,.84,.72),uNit),gold=mix(vec3(.95,.62,.08),vec3(1.55,.98,.30),uNit),umber=mix(vec3(.24,.13,.03),vec3(.22,.11,.03),uNit);
 if(t<1.5){ // a danger, painted on the ground. d = metres in from its edge, f = how far in from the edge to the middle (0 to 1), h = hatching: also without its colour it is a barred place
  // A lane is one pull of a broad brush from where they stand to where they arrive: streaks along it, dry at the beginning, dark and wet at the end. A round place: the brush went round it
  bool lane=t>.5;float y=c.y*.5+.5,al,ac,slow;if(lane){al=m.y;ac=m.x;slow=texture(uDet,vec2(m.y*.030+k.y*3.,k.y*5.+.21*step(0.,m.x))).r-.5;}else{al=atan(c.y,c.x)*R;ac=r*R;slow=texture(uDet,vec2(cos(al/R),sin(al/R))*.17+k.y*3.).r-.5;}
  float hair=texture(uDet,vec2(ac*.62+k.y*3.,al*.045+k.y)).b,dx=(1.-abs(c.x))*a.z+.12+slow*.70+(n-.5)*.14,L=2.*a.w,to=(1.-y)*L-.7*pow(min(abs(c.x),1.),4.)+.25+(hair-.5)*.7,body=1.;
  if(lane)body=smoothstep(.10,.55,y*L/min(3.4,L*.45)+(hair-.5)*1.5)*smoothstep(.0,.16,to); // it begins in dry streaks, and ends where the brush was pressed down
  float d=lane?dx:(1.-r)*R+slow*.45+(n-.5)*.14,f=(lane?1.-abs(c.x):1.-r)+(n-.5)*.07;if(d<-.30||body<.01)discard;
  if(t>1.1){if(max(abs(c.x),abs(c.y))>1.)discard;d=to=1.;body=1.;f=y+(n-.5)*.05;} // a flood: many lanes side by side are one field, and it fills the way the flood comes
  float s=lane?fract((m.y+abs(m.x)*.9)*.40-uT*.9):fract((m.x+m.y)*.52),h=smoothstep(.0,.10,s+(hair-.5)*.10)*smoothstep(.50,.38,s+(hair-.5)*.16),in1=smoothstep(.0,.10,d)*body,full=smoothstep(q+.012,q-.012,f),last=smoothstep(.86,.97,q);
  float cloud=.66+.68*texture(uDet,m*.19+k.y*5.).b,end=lane?smoothstep(.35,1.,y):0.,pool=lane?smoothstep(1.5,.2,to+(cloud-1.)*1.2):0.,wet=lane?mix(.30,1.,smoothstep(.0,.55,y)):.72,gap=smoothstep(.56,.70,hair+.10-.16*wet-.20*full),dry=1.-.75*smoothstep(.56,.70,hair+(n-.5)*.2);
  bool on=!lane&&k.z>.5;if(on)v=over(v,dark,.78*smoothstep(-.10,.0,d));
  vec3 deep=mix(red,dark,.55);v=over(v,bone,.40*body*smoothstep(-.30,-.18,d)*smoothstep(.02,-.08,d)*mix(.4,1.2,uNit)*dry);
  v=over(v,mix(red,deep,min(.75*h+.45*end+.5*pool,1.)),in1*(.38+.22*h+.22*end+.30*pool)*cloud*(1.-.80*gap)*uFill); // the middle is barred from the start: it must never look like a safe hole
  v=over(v,mix(red,deep,min(.85*h+.40*end+.5*pool,1.)),in1*full*.80*min(cloud,1.12)*(1.-.62*gap)*uFill);
  v=over(v,mix(red,bone,.25+.6*last),in1*smoothstep(.032,.010,abs(f-q))*step(.01,q)*.85*dry);
  float rand=.16+.20*texture(uDet,vec2(al*.06+k.y*2.,.37)).r;v=over(v,mix(red,deep,.30),body*smoothstep(.02,.10,d)*smoothstep(rand+.34,rand,d+(hair-.5)*.30)*.92*(1.-.45*gap)); // the pigment gathers at the edge
  v=over(v,mix(deep,dark,mix(.75,.35,uNit)),body*smoothstep(-.12,-.02,d)*smoothstep(rand*.75,rand*.25,d+(hair-.5)*.14)*mix(dry,1.,.35)*(lane?.25+.75*wet:1.));
  if(uMan.w>0.)v=over(v,bone,body*smoothstep(-.30,-.24,d)*smoothstep(.0,-.07,d)); // seen through a red roof only its pale edge tells it from the roof
  if(on){v=over(v,bone,.9*smoothstep(-.30,-.25,d)*smoothstep(-.11,-.16,d));v=over(v,dark,smoothstep(-.15,-.09,d)*smoothstep(.24,.12,d));}}
 else if(t<2.5){ // wet ground: water with a shore, rings that run outwards, light on it
  float lob=texture(uDet,c/(r+.001)*.10+k.y*5.).r,d=1.-r+(lob-.52)*.42+(n-.5)*.10;if(d<.0)discard;float w=0.;
  for(int i=0;i<3;i++){float g=float(i),e=fract(uT*.45+g*.37+k.y);vec2 z=vec2(cos(k.y*40.+g*2.4+floor(uT*.45+g*.37+k.y)),sin(k.y*70.+g*4.1))*R*.42;float l=length(m-z);w+=smoothstep(.13,.03,abs(l-e*1.9))*(1.-e);w+=.6*smoothstep(.10,.03,abs(l-e*1.2))*(1.-e);}
  vec3 deep=mix(vec3(.17,.36,.47),vec3(.05,.13,.27),uNit),thin=mix(vec3(.42,.60,.66),vec3(.13,.27,.44),uNit),foam=mix(vec3(.96,.98,.97),vec3(.62,.78,.95),uNit);
  float sky=smoothstep(.56,.66,texture(uDet,vec2(m.x*.05+uT*.006,m.y*.21)+k.y).r);
  v=over(v,mix(thin,deep,smoothstep(.05,.55,d)),.86*smoothstep(.0,.03,d));v=over(v,foam,.38*sky*smoothstep(.1,.3,d)+min(w,1.)*.75);v=over(v,foam,.8*smoothstep(.075,.05,d+(n-.5)*.05)*smoothstep(.0,.02,d));}
 else if(t<3.5){ // the drum one hears: a breath of dust, no sign
  float A=atan(c.y,c.x)/6.2832;float d=abs(r-q*.98)*R;v=over(v,uInk,smoothstep(.16,.03,d)*(1.-q)*.34*smoothstep(.45,.62,texture(uDet,vec2(A*3.,k.y)).b+(n-.5)*.4));}
 else if(t<4.5||t>6.5&&t<7.5){ // gold: draw round this. Round a giant's foot a spark runs the way the hero shall run; small circles = so many rings are still needed
  bool small=t>6.5;float A=atan(c.y,c.x)/6.2832,d=abs(small?r-.72:1.-r)*R+(n-.5)*.05,N=max(floor(R*1.9),5.),s=fract(A*N+uT*.35),g=fract(A-uT*.45),spark=q>.01&&!small?pow(g,5.):0.,w=small?.13:.12+.05*q+.26*spark;
  float on=small?1.:max(smoothstep(.0,.05,s)*smoothstep(.68,.63,s),spark);
  v=over(v,umber,on*smoothstep(w+.13,w+.07,d)*.85);v=over(v,mix(gold,mix(vec3(1.,.84,.42),vec3(2.1,1.6,.8),uNit),spark),on*smoothstep(w,w-.05,d));
  if(!small&&q>.01)v=over(v,gold,.10*q*step(r,1.)*r*r*(1.-v.a));}
 else if(t<5.5){float d=1.-r+(n-.5)*.4;if(d<.02)discard;v=over(v,gold,smoothstep(.02,.2,d)*.55*q);}
 else if(t<6.5){ // they will run here: broad arrows of ink, each two dry strokes that meet in the tip. In moonlight at night
  float y=c.y*.5+.5,x=abs(c.x),L=max(a.w*2./3.4,1.),ar=fract(y*L+x*a.z/3.4*.85-uT*.55),th=mix(.17,.07,x),hair=texture(uDet,vec2(m.x*.07+k.y,(m.y+x*a.z)*.55)).b;
  float e=smoothstep(th,th*.65,abs(ar-.5)+(n-.5)*.04)*(1.-.75*smoothstep(.74-.30*x,.84-.30*x,hair))*smoothstep(.98,.90,x)*smoothstep(0.,.06,y)*smoothstep(1.,.93,y);float e2=smoothstep(th*1.5,th*.9,abs(ar-.5))*smoothstep(1.,.92,x)*smoothstep(0.,.05,y)*smoothstep(1.,.94,y);v=over(v,vec3(.03,.04,.09),e2*.45*uNit);
  v=over(v,mix(mix(uInk,vec3(dot(uInk,vec3(.33))),.5)*.8,vec3(.72,.83,1.),uNit),e*mix(.85,.95,uNit));}
 else if(t>8.5){ // the long shadow of a captain, thrown by his own lantern: legs, wide shoulders, the crest
  float y=c.y*.5+.5,x=abs(m.x)*(1.+.25*(n-.5)),w=y<.60?mix(.42,.62,smoothstep(.0,.55,y)):.0,b=smoothstep(w+.10+.3*y,w-.12-.2*y,x);vec2 h=vec2(x*1.1,(y-.72)*a.w*1.1);b=max(b*smoothstep(.70,.56,y),max(smoothstep(.55,.20,length(h)),smoothstep(.30,.0,abs(x-.10)*2.2)*smoothstep(1.,.80,y)*step(.7,y)));
  v=vec4(0.,0.,0.,b*mix(.34,.62,uNit)*mix(1.,.25,y)*step(.99,uFill));}
 else{ // a wave that runs over the ground and hurts
  float d=(r-.90)*R,e=smoothstep(.62,.54,abs(d)),s=fract(atan(c.y,c.x)/6.2832*floor(R*3.)+.5);v=over(v,bone,smoothstep(.80,.74,abs(d))*.8);v=over(v,mix(red,dark,.62*smoothstep(.05,.10,s)*smoothstep(.45,.40,s)),e);v=over(v,dark,smoothstep(.50,.56,abs(d))*e);}
 o=v*b.w*mix(uDim,uBy.z,smoothstep(9.,4.5,length(w-uBy.xy)));if(uMan.w>0.){vec2 z=gl_FragCoord.xy-uMan.xy;z.y-=clamp(z.y,0.,uMan.z);o*=smoothstep(uMan.w*.75,uMan.w*1.25,length(z));}if(o.a<.004)discard;}` /* never over the hero */,
    ),
  };
}
on('drawClear', (C) => {
  const c = dir.captain;
  if (c && inView(c.x, c.z)) sign(c.x + sin(c.look) * 3.1, c.z + cos(c.look) * 3.1, 1.5, 3.1, c.look, 0, 1, 9); // first, so that it lies under every sign
  for (const o of omens) {
    const q = min(1, o.t / o.dur),
      pale = o.flood && o.wall === undefined; // a side of the army that runs (theWall) strikes hardest of all: its lanes are as red as a giant's
    if (o.r && !o.soft) continue; // the round ones come last, on top of every lane
    if (o.r) sign(o.x, o.z, o.r, o.r, 0, q, 0.75 * q, 2, o.sd);
    else
      sign(
        o.x + sin(o.a) * o.len * 0.5,
        o.z + cos(o.a) * o.len * 0.5,
        o.hw,
        o.len / 2,
        o.a,
        q,
        o.soft ? min(1, q * 4, (1 - q) * 5) : pale ? 0.34 : 1, // flood: a whole part of the field (avalanche, great wave): paler, and lane beside lane without a line between
        o.soft ? 6 : pale ? 1.2 : 1,
        o.sd,
      );
  }
  for (const w of wet) sign(w.x, w.z, w.r, w.r, 0, 0, min(1, w.t * 5, (w.life - w.t) * 0.8), 2, w.sd);
  for (const o of omens) {
    if (!o.r || o.soft) continue;
    const q = min(1, o.t / o.dur);
    sign(o.x, o.z, o.r, o.r, 0, q, o.flood ? 0.28 + 0.5 * clamp(q * 6 - 5, 0, 1) : 1, 0, o.sd, !o.flood && onLane(o) ? 1 : 0);
  }
  for (const b of beats) sign(b.x, b.z, b.r, b.r, 0, b.t / b.life, 1, 3);
  for (const g of rings) if (!g.mine) sign(g.x, g.z, g.r / 0.9, g.r / 0.9, 0, 0, clamp((g.max - g.r) / 4, 0, 1), 8); // a giant's stamp runs over the ground
  if (!signList.length) return;
  signs ||= makeSigns();
  signs.inst.n = signList.length;
  signList.forEach((s, k) => signs.inst.d.set(s, k * 12));
  signList.length = 0;
  signs.inst.send();
  signs.p.use({ uVP: C.uVP, uDet: 3, uT: clk, uDim: 1, uBy: [0, 0, 1], uFill: 1, uMan: [0, 0, 0, 0], uNit: C.uNit, uInk: C.uInk });
  gl.bindVertexArray(signs.va);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, signs.inst.n);
  gl.disable(gl.DEPTH_TEST);
  gl.colorMask(true, true, true, false); // the outlines stay as they are
  // through the figures only the edge and what moves, hardly any of the red area: it lies on the ground, under them. Under a giant nobody would see it: there it is stronger near the hero, and
  // faint further off, so that one still sees who strikes
  signs.p.use({ uDim: giants.length ? 0.4 : 0.55, uBy: [hero.x, hero.z, giants.length ? 0.85 : 0.55], uFill: giants.length ? 0.6 : 0.16, uMan: manOnScreen(C.uVP) });
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, signs.inst.n);
  gl.colorMask(true, true, true, true);
  gl.enable(gl.DEPTH_TEST);
});
