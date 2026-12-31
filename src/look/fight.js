// ───────── how the fight looks (docs/FIGHT.md): the blow with the great brush, embers, the lost hat, the hero on the ground
//   It only reads: `strike {x, z, a, n (1 to 3), heavy, dur, hit}` when a blow begins, `struck {n, hits, heavy}` when it lands, hero.ember, hero.hat {x, y, z, a, by},
//   hero.thrown, hero.down. Soldiers' cracks, locked shields and panic come from `fl` and `act`, see soldiers/figure-paint.js.
const fight = { weak: 0, fall: null, dark: 0, down: false, thru: 0, cold: 0, low: 0, blow: null, strokes: [], hatAt: null };
const FIGHT_STROKE = { reach: 3.2, heavy: 4.4, half: 0.96, halfHeavy: 1.257, stays: 0.2 };
on('strike', (s) => {
  const dur = s.dur || (s.heavy ? 0.46 : 0.23),
    hit = s.hit || (s.heavy ? 0.17 : 0.07);
  fight.blow = { n: s.heavy ? 2 : (s.n + 1) % 2, t: 0, dur };
  fight.strokes.push({
    x: s.x,
    z: s.z,
    a: s.a,
    n: fight.blow.n,
    t: 0,
    hit,
    sd: R(),
    ember: hero.ember || 0,
    r: s.r,
    half: s.half,
    brush: hero.brush,
  });
  if (fight.strokes.length > 4) fight.strokes.shift();
});
let sparkT = -99;
on('ember', (o) => o.n >= 3 && (sparkT = clk));
on('struck', (s) => {
  const last = fight.strokes[fight.strokes.length - 1];
  if (last?.n === 2 && s.x !== undefined) last.at = [s.x, 0, s.z]; // the rays start where the blow lands: he has made a step meanwhile
  if (!s.hits || !fight.strokes.length) return;
  const o = fight.strokes[fight.strokes.length - 1],
    r = o.n === 2 ? 3 : 2.2,
    x = o.x + sin(o.a) * r,
    z = o.z + cos(o.a) * r;
  spark(x, 1.1, z, s.heavy ? 16 : 7, s.heavy ? 9 : 6, PIG.gold);
  for (let k = 0; k < (s.heavy ? 7 : 3); k++)
    puff(x + rr(-1, 1), 0.4, z + rr(-1, 1), sin(o.a) * rr(1, 5), rr(0.5, 1.5), cos(o.a) * rr(1, 5), rr(0.6, 1.2), rr(0.4, 0.8), 0.62, 0.5, 0.38, 0.4);
});
// his dash bounces off a standing block: ink flies back at him from where he hit, pale and without gold
on('bounce', (s) =>
  fight.strokes.push({ x: s.x + sin(s.a) * 1.3, z: s.z + cos(s.a) * 1.3, a: s.a + PI, n: 3, t: 0, hit: 0, sd: R(), ember: -1, r: 3, half: 1.35 }),
);
on('reset', () => {
  fight.blow = null;
  fight.strokes.length = 0;
  fight.cold = fight.weak = fight.low = fight.thru = fight.dark = 0;
  fight.fall = null;
  fight.fell = -9;
});
// right through a blow: for half a second the world is only paper and ink, gold and the hero keep their colour
on('through', () => {
  fight.thru = 1;
  spark(hero.x, 1.2, hero.z, 14, 8, PIG.gold);
});
// He is thrown: his red cloth draws the arc in the air, dust marks the line on the ground, and for 0.4 seconds everything round him steps back into the dark
on('thrown', (t) => {
  if (t.by === 'block') return;
  // thrown again and again it would flicker
  fight.fall = { t: 0, sec: t.sec, x: t.x, z: t.z, path: [], dust: 0, soon: run - (fight.fell ?? -9) < 2.5 };
  fight.fell = run;
});
function heroFalls(dt) {
  const f = fight.fall;
  fight.dark += clamp((f && f.t < 0.36 ? (f.soon ? 0.2 : 0.6) : 0) - fight.dark, -dt * 4, dt * 14);
  if (!f) return;
  f.t += dt;
  if (hero.thrown > 0 && dt > 0) f.path.push([hero.x, 0.95 + (hero.y || 0), hero.z]);
  if (f.path.length > 60) f.path.shift();
  const way = hypot(hero.x - f.x, hero.z - f.z);
  if (hero.thrown > 0)
    for (; f.dust < way; f.dust += 0.45) {
      const q = f.dust / way,
        x = lerp(f.x, hero.x, q),
        z = lerp(f.z, hero.z, q),
        c = [0.66, 0.56, 0.44];
      puff(x + rr(-0.2, 0.2), 0.15, z + rr(-0.2, 0.2), rr(-0.9, 0.9), rr(0.3, 0.9), rr(-0.9, 0.9), rr(0.5, 0.9), rr(0.7, 1.2), ...c, 0.5);
      decal(x, z, rr(0.35, 0.6), 0.22, 0, 0);
    }
  if (f.t > f.sec + 0.75 || !hero.alive) fight.fall = null;
}
// where the bristles are while he does not strike
function brushTip() {
  const s = iHero.d[9],
    far = brushBody()[1],
    z = (0.92 + 0.69 * far) * s,
    x = 0.33 * s;
  return { x: iHero.d[0] + x * hero.uz + z * hero.ux, y: (1.42 + 0.72 * far) * s + (hero.y || 0), z: iHero.d[2] + z * hero.uz - x * hero.ux };
}
// two soft beats and a rest, a little faster than once a second
const heartBeat = (t) => {
  const p = (t * 1.15) % 1;
  return exp(-((p - 0.12) ** 2) * 160) + 0.7 * exp(-((p - 0.36) ** 2) * 160);
};
const hatOff = () => !!(hero.hat && hero.alive);
// the four numbers iD of the hero, once per picture (look/draw.js)
function fightPose() {
  const b = fight.blow;
  return [b ? 2 + b.n + min(0.99, b.t / (b.dur + 0.1)) : heroPose.up, min(1, heroPose.hurt) + 2 * (hero.ember || 0), fight.low, hatOff() ? 2 : 1];
}
function fightLook(dt) {
  const f = fight,
    // on the ground (1), then up on one knee with the brush as a stick (0.5), then on his feet
    lies = hero.thrown > 0 || hero.down > 0.12 ? 1 : hero.down > 0 ? 0.5 : 0;
  heroFalls(dt);
  if (f.blow && (f.blow.t += dt) > f.blow.dur + 0.1) f.blow = null;
  for (const s of f.strokes) s.t += dt;
  f.strokes = f.strokes.filter((s) => s.t < s.hit * 2 + FIGHT_STROKE.stays + 0.2);
  f.thru = max(0, f.thru - dt * 1.7);
  f.low += clamp(lies - f.low, -dt * (f.low > 0.5 ? 5 : hypot(hero.vx, hero.vz) > 3 ? 4 : 2), dt * 14);
  const weak = hero.alive && state === 'play' ? clamp((0.34 - hero.hp / hero.max) / 0.14, 0, 1) : 0;
  f.weak += clamp(weak - f.weak, -dt * 1.5, dt * 2.5);
  f.cold += clamp((hatOff() ? 1 : 0) - f.cold, -dt * 2.5, dt * 1.6);
  f.hatAt = null;
  if (hatOff()) {
    const h = hero.hat,
      by = h.by >= 0 && !dead[h.by] ? h.by : -1;
    f.hatAt =
      by >= 0
        ? { x: px[by], z: pz[by], y: 2.15 + 0.12 * sin(clk * 11), a: clk * 0.8, held: 1 }
        : { x: h.x, z: h.z, y: max(h.y || 0, 0.12), a: (h.y || 0) > 0.3 ? clk * 13 : h.a || 0, held: 0 };
    light(f.hatAt.x, f.hatAt.z, 5, 1.6, 1.3, 0.8, 0.2, 0.5);
  }
  if (line.fire?.x !== undefined) light(line.fire.x, line.fire.z, 6, 2, 2.2, 0.7, 0.15, 0.5);
  const c = dir.captain;
  if (c) light(c.x, c.z, 10, 3.4, 2.5, 1.45, 0.5, 0.5); // the lantern on a captain's back: one finds him from the other end of the picture
  const e = hero.ember || 0;
  if (e && hero.alive) {
    const t = brushTip();
    light(t.x, t.z, 3 + e, 1.8, 0.8 * e, 0.34 * e, 0.07 * e, 0.4);
    if (R() < dt * e * 7)
      part(
        t.x + rr(-0.2, 0.2),
        t.y + 0.2,
        t.z + rr(-0.2, 0.2),
        rr(-0.6, 0.6) - hero.vx * 0.1,
        rr(1.6, 3),
        rr(-0.6, 0.6) - hero.vz * 0.1,
        rr(0.5, 0.9),
        0.0016 * cam.D,
        0,
        1.2,
        -1,
        8,
        2.6,
        0.3,
      );
  }
  // he hits the ground: dust to all sides, and he slides a little further in it
  const down = hero.alive && hero.down > 0 && !(hero.thrown > 0);
  if (down && !f.down)
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * TAU;
      puff(
        hero.x + cos(a) * 0.7,
        0.25,
        hero.z + sin(a) * 0.7,
        cos(a) * rr(3, 6) + hero.vx * 0.4,
        rr(0.4, 1.2),
        sin(a) * rr(3, 6) + hero.vz * 0.4,
        rr(0.8, 1.5),
        rr(0.6, 1.1),
        0.6,
        0.5,
        0.4,
        0.45,
      );
    }
  f.down = down;
}
// the hat as one more figure behind the hero (and his twin): only its hat is drawn
function lostHat(d, n) {
  const h = fight.hatAt;
  if (!h) return false;
  const s = d[9] * 1.25;
  d.set([h.x, h.y - 1.235 * s, h.z, 0, 0, 0, sin(h.a), cos(h.a), 0, s, 14.3, 0, 0, 0, 0, 3], n * 16);
  return true;
}
// Where the captain's lantern is in this picture: the same way as in `skin` (soldiers/figure-paint.js), from the numbers of his figure
function captainLamp() {
  if (!(groupN[33] + groupN[34] + groupN[35])) return null;
  const o = groupAt[33] * 16,
    d = iArmy.d,
    sm = (a, b, x) => ((x = clamp((x - a) / (b - a), 0, 1)), x * x * (3 - 2 * x)),
    act = d[o + 12],
    tired = sm(0, 0.3, d[o + 13]),
    down = sm(0.9, 0.985, act) * (1 - clamp((act - 1) * 2, 0, 1)),
    t = 0.5 * tired + 0.42 * d[o + 13] - 0.2 * sm(0, 0.42, act) * (1 - down) + 0.4 * down,
    s = 1.28 * d[o + 9];
  let [x, y, z] = CAPTAIN_LAMP;
  [y, z] = [0.42 + cos(t) * (y - 0.42) - sin(t) * z, sin(t) * (y - 0.42) + cos(t) * z];
  const l = hypot(d[o + 6], d[o + 7]) || 1,
    X = d[o + 6] / l,
    Z = d[o + 7] / l;
  y = (y - 0.36 * tired) * s;
  return [d[o] + (x * Z + z * X) * s + d[o + 4] * y, d[o + 1] + y, d[o + 2] + (z * Z - x * X) * s + d[o + 5] * y];
}
// a captain stands in front of the crowd and above his own red sign: who fights the hero is never hidden. Painted once more, just before the hero
function drawCaptain() {
  const n = groupN[33] + groupN[34] + groupN[35]; // kind 11, all three grades of detail lie side by side
  if (n) figures[11].near.draw(n, groupAt[33]);
}
// the stroke that stays in the air: wet ink with gold in it, painted by a hundred hairs (at night, when the paper is dark, the ink is moon silver). Blows 1 and 2 lie flat round him, the third comes down over his head and fans out on the ground
const pFightStroke = prog(
  `uniform mat4 uVP;uniform vec3 uAt;uniform vec4 uB,uR;out vec2 c;out float vW;
// uB = direction, number of the blow (3 = the fan that the third one splashes over the ground), age 0 to 1 of the sweep, how far it has dried; uR = inner, outer edge, angle, seed
void main(){c=vec2(float(gl_VertexID>>1)/40.,float(gl_VertexID&1));float u=c.x,w=smoothstep(0.,.35,u)*smoothstep(1.08,.72,u);vW=w;vec3 p;
 if(uB.y<1.5){float s=uB.y<.5?-1.:1.,a=uB.x+(.5-u)*uR.z*s,r=mix(mix(uR.y*.80,uR.x,w),uR.y*(.93+.07*w),c.y);p=uAt+vec3(sin(a)*r,1.15-.55*u+.35*c.y*(uB.y<.5?1.:-.6),cos(a)*r);}
 else if(uB.y>2.5){float a=uB.x+(.5-u)*uR.z,r=mix(.9,uR.y,c.y*uB.z);p=uAt+vec3(sin(a)*r,.12,cos(a)*r);vW=1.;}
 else{float a=mix(-.30,1.55,u),r=mix(uR.y*.62,uR.y,smoothstep(.2,.9,u));vec3 f=vec3(sin(uB.x),0.,cos(uB.x)),x=vec3(f.z,0.,-f.x);p=uAt+f*sin(a)*r+vec3(0,max(.12,.2+cos(a)*r*.72),0)+x*(c.y-.5)*2.*smoothstep(-.05,.95,u);}
 gl_Position=uVP*vec4(p,1);}`,
  `in vec2 c;in float vW;uniform sampler2D uDet;uniform vec4 uB,uR;uniform float uNit,uEm;out vec4 o;
void main(){float u=c.x,v=c.y,head=uB.z*1.12;
 if(uB.y>2.5){ // rays of ink on the ground, long and short, with drops at their ends
  float k=u*uR.z*13.5+uR.w*50.,id=floor(k),r1=fract(sin(id*12.99)*43758.5),r2=fract(sin(id*78.2)*24634.6);vec4 n=texture(uDet,vec2(u*2.6,v*.22)+uR.w*3.);
  float len=.42+.58*r1,x=abs(fract(k)-.5)*2.+(n.r-.5)*.5,body=smoothstep(mix(1.12,.30,v/len),mix(.86,.10,v/len),x)*step(v,len),root=smoothstep(.40+.12*n.b,.22,v),drop=smoothstep(.20,.10,length(vec2(x*.45,(v-len-.06-.1*r2)*3.2)));
  float a=max(max(body,root),drop*step(.35,r2))*smoothstep(uB.w*1.15-.2,uB.w*1.15,n.b*.55+.45*r2)*smoothstep(0.,.03,min(u,1.-u))*smoothstep(0.,.10,v);
  vec3 col=mix(mix(vec3(.055,.045,.055),mix(vec3(.12,.13,.24),vec3(.62,.74,1.06),step(.33,r1)),uNit),mix(vec3(1.,.62,.10),vec3(1.8,1.1,.32),uNit),max(step(.66,r2)*smoothstep(.15,.40,v),smoothstep(.62,.68,n.b)*.8));if(uEm<-.5)col=mix(mix(vec3(.10,.08,.09),vec3(.16,.17,.26),uNit),mix(vec3(.98,.94,.84),vec3(1.1,1.15,1.35),uNit),step(.6,r2));o=vec4(col*a,a)*.94;return;}
vec4 h=texture(uDet,vec2(u*.30+uR.w,v*1.1+uR.w*3.)),n=texture(uDet,vec2(u*.9,v*.5)+uR.w*5.);
 float edge=min(v,1.-v)*2.+(h.b-.5)*.55,dry=uB.w*1.25+max(0.,head-u-.55)*.5; // hairs run dry from the tail to the head
 float a=smoothstep(.02,.16,edge)*smoothstep(head,head-.03,u+(n.r-.5)*.06)*smoothstep(dry-.12,dry+.06,h.b*.75+u*.35+.12)*smoothstep(0.,.10,vW);
 vec3 ink=mix(vec3(.055,.045,.055),mix(vec3(.07,.08,.18),vec3(.66,.78,1.12),max(smoothstep(.34,.05,edge),smoothstep(.47,.54,n.b*.6+h.r*.4))*.9),uNit),gold=mix(vec3(1.,.66,.12),vec3(1.7,1.05,.30),uNit),hot=mix(vec3(1.05,.42,.10),vec3(2.1,.9,.25),uNit);
 float g=smoothstep(.56,.64,h.b*.8+.34*(v-.42)+.03*uEm+.05*uNit),front=smoothstep(head-.16,head,u)*(1.-uB.w);
 vec3 col=mix(ink,gold,g*.95);col=mix(col,hot,front*(.35+.2*uEm));col+=vec3(.35)*smoothstep(.62,.70,n.a)*(1.-g)*(1.-uB.w); // wet shine
 a*=.94;o=vec4(col*a,a);}`,
);
// the flame that runs along the powder line to the hero (weapons/mistakes.js: line.fire): tongues with a dark rim, red, for it hurts
const pLineFire = prog(
  `uniform mat4 uVP;uniform vec3 uAt,uX;uniform vec2 uS;out vec2 c;void main(){c=vec2(float(gl_VertexID&1)*2.-1.,float(gl_VertexID>>1));gl_Position=uVP*vec4(uAt+vec3(uX.x,0.,uX.z)*c.x*uS.x+vec3(0,1,0)*(c.y*1.12-.12)*uS.y,1);}`,
  `in vec2 c;uniform sampler2D uDet;uniform float uNit,uTT;out vec4 o;void main(){float y=c.y,n=texture(uDet,vec2(c.x*.11+uTT*.13,y*.16-uTT*.62)).b,m=texture(uDet,vec2(c.x*.3-uTT*.1,y*.3-uTT*1.1)).r;
 float x=abs(c.x+(n-.5)*1.1*y),w=.74*sqrt(clamp(y*5.,0.,1.))*pow(1.-y,.75)*(.75+.7*m),d=w-x,a=smoothstep(.0,.05,d);
 vec3 q=mix(mix(vec3(.93,.16,.04),vec3(1.7,.30,.06),uNit),mix(vec3(1.,.70,.16),vec3(2.2,1.35,.45),uNit),smoothstep(.06,.26,d-.22*y));q=mix(mix(vec3(.20,.04,.02),vec3(.45,.07,.03),uNit),q,smoothstep(.02,.10,d));o=vec4(q*a,a);}`,
);
// the red cloth behind the hero who is thrown: one pull of the brush along his way through the air (uP: the points of the way, w = how much of it is still there)
const pCloth = prog(
  `uniform mat4 uVP;uniform vec4 uP[16];uniform float uTT;out vec2 c;void main(){int k=gl_VertexID>>1;float u=float(k)/15.,s=float(gl_VertexID&1)*2.-1.;c=vec2(u,s);vec3 p=uP[k].xyz,d=uP[min(k+1,15)].xyz-uP[max(k-1,0)].xyz;
 vec2 e=normalize(vec2(d.z,-d.x)+1e-4);float w=(.16+.46*sin(3.14*pow(u,.7)))*smoothstep(0.,.25,uP[k].w);p.xz+=e*(s*w+.16*(1.-u)*sin(u*11.-uTT*26.));p.y+=.10*sin(u*9.-uTT*22.)*(1.-u);gl_Position=uVP*vec4(p,1);}`,
  `in vec2 c;uniform sampler2D uDet;uniform float uNit;out vec4 o;void main(){float h=texture(uDet,vec2(c.x*.35,c.y*.33+.2)).b,f=texture(uDet,vec2(c.x*.8,.4)).r,e=1.-abs(c.y);
 float a=smoothstep(.0,.16,e+(h-.5)*.5)*smoothstep(-.35,.10,c.x-(1.-h)*.45);vec3 q=mix(mix(vec3(.86,.10,.05),vec3(1.25,.17,.09),uNit),mix(vec3(.45,.03,.03),vec3(.55,.05,.07),uNit),smoothstep(.45,.62,f+.18*c.y));q=mix(q*.35,q,smoothstep(.08,.26,e+(h-.5)*.3));o=vec4(q*a,a);}`,
);
// the glow round a brush with embers; and a broken gold ring round the hat, for what is gold is mine
const pEmber = prog(
  `uniform mat4 uVP;uniform vec3 uAt,uX,uY;uniform float uS;uniform vec2 uKind;out vec2 c;void main(){c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 p=uKind.x<.5?uAt+(uX*c.x+uY*c.y)*uS:uAt+vec3(c.x,0.,c.y)*uS;gl_Position=uVP*vec4(p,1);}`,
  `in vec2 c;uniform sampler2D uDet;uniform vec2 uKind;uniform float uNit;out vec4 o;void main(){float r=length(c),n=texture(uDet,c*.12+uKind.y).b;
 if(uKind.x<.5){float h=smoothstep(1.,.0,r+(n-.5)*.25);o=vec4(vec3(1.,.42,.07)*h*h*mix(.55,1.1,uNit),h*h*.35*(1.-uNit));}
 else if(uKind.x>1.5){float q=r*(1.+.2*sin(atan(c.y,c.x)*5.+uKind.y*24.))+(n-.5)*.1,k=smoothstep(.8,.74,q),b=smoothstep(.6,.54,q),h=smoothstep(.4,.2,q);o=vec4(mix(vec3(.1,.07,.05),mix(vec3(.93,.36,.06),vec3(1.,.83,.3),h),b)*k,k);}
 else{float an=atan(c.y,c.x)/6.2832+uKind.y,gap=smoothstep(.0,.06,abs(fract(an*5.)-.5)-.10),w=smoothstep(.11,.05,abs(r-.82)+(n-.5)*.08)*gap;vec3 gold=mix(vec3(.95,.62,.08),vec3(1.6,1.,.3),uNit);o=vec4(gold,1.)*w*.95+vec4(gold*.5,.12)*smoothstep(.85,.1,r)*.35;}}`,
);
on(
  'drawClear',
  (C) => {
    const f = fight;
    gl.bindVertexArray(vNone);
    if (f.strokes.length) {
      gl.disable(gl.DEPTH_TEST);
      for (const s of f.strokes) {
        const heavy = s.n === 2,
          sweep = min(1, s.t / (s.hit * (heavy ? 1 : 2))),
          dry = clamp((s.t - s.hit * (heavy ? 1 : 2) - FIGHT_STROKE.stays * 0.6) / 0.28, 0, 1),
          uR = [
            1,
            s.r || (heavy ? FIGHT_STROKE.heavy : FIGHT_STROKE.reach),
            2 * (s.half || (heavy ? FIGHT_STROKE.halfHeavy : FIGHT_STROKE.half)),
            s.sd,
          ],
          paint = (n, age, dry) => {
            pFightStroke.use({
              uVP: C.uVP,
              uAt: (n === 3 && s.at) || [s.x, 0, s.z],
              uB: [s.a, n, age, dry],
              uR,
              uDet: 3,
              uNit: C.uNit,
              uEm: s.ember,
            });
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 82);
          };
        if (s.n < 3 && TOOL_STROKE[s.brush]?.(C, s, sweep, dry) !== undefined) continue; // the other brushes leave other strokes: look/strokes-of-ink.js
        if (s.n === 3) {
          paint(3, 1 - (1 - min(1, s.t / 0.09)) ** 2, clamp((s.t - 0.1) / 0.22, 0, 1));
          continue;
        }
        if (heavy && s.t > s.hit) paint(3, 1 - (1 - min(1, (s.t - s.hit) / 0.12)) ** 2, clamp((s.t - s.hit - 0.16) / 0.3, 0, 1));
        paint(s.n, heavy ? sweep * sweep : sweep, dry);
      }
      gl.enable(gl.DEPTH_TEST);
    }
    const e = hero.ember || 0,
      k = iHero.d[9];
    if (!hero.alive || state === 'title') return;
    gl.disable(gl.DEPTH_TEST);
    if (e && !f.blow && !(f.low > 0.3)) {
      const t = brushTip();
      pEmber.use({
        uVP: C.uVP,
        uAt: [t.x, t.y, t.z],
        uX: cam.v.x,
        uY: cam.v.y,
        uS: (0.3 + 0.16 * e) * k * (1 + 0.06 * sin(clk * 17)),
        uKind: [0, clk * 0.4],
        uDet: 3,
        uNit: C.uNit,
      });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    // the third spark has come: for two seconds all three fly round him, large, then they go to the brush
    if (e >= 3 && clk - sparkT < 2.2) {
      const q = clamp((clk - sparkT) / 0.25, 0, 1) * clamp((2.2 - clk + sparkT) / 0.4, 0, 1);
      for (let n = 0; n < 3; n++) {
        const a = clk * 2.6 + (n * TAU) / 3;
        pEmber.use({ uVP: C.uVP, uAt: [hero.x + sin(a) * 2.3 * q, 1.5, hero.z + cos(a) * 2.3 * q], uX: cam.v.x, uY: cam.v.y, uS: 0.62 * q, uKind: [2, clk * 0.4 + n], uDet: 3, uNit: C.uNit }); // kind 2: a spark with a line of ink round it
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    }
    if (f.fall?.path.length > 1) {
      const p = f.fall.path,
        gone = clamp((f.fall.t - f.fall.sec) / 0.6, 0, 1) * 1.2, // it comes down after him, the oldest end first
        P = [];
      for (let k = 0; k < 16; k++) {
        const q = (k / 15) * (p.length - 1),
          a = p[q | 0],
          b = p[min(p.length - 1, (q | 0) + 1)],
          t = q % 1;
        P.push(lerp(a[0], b[0], t), max(0.1, lerp(a[1], b[1], t) - 1.1 * gone), lerp(a[2], b[2], t), clamp((k / 15 - gone) * 4 + 1, 0, 1));
      }
      pCloth.use({ uVP: C.uVP, uP: new Float32Array(P), uDet: 3, uNit: C.uNit, uTT: clk });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 32);
    }
    if (dir.captain && inView(dir.captain.x, dir.captain.z)) {
      const at = captainLamp();
      if (at) {
        pEmber.use({
          uVP: C.uVP,
          uAt: at,
          uX: cam.v.x,
          uY: cam.v.y,
          uS: 1.9 + 0.06 * sin(clk * 9) + 0.05 * sin(clk * 23),
          uKind: [0, clk * 0.2],
          uDet: 3,
          uNit: C.uNit,
        });
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    }
    if (line.fire?.x !== undefined) {
      const q = line.fire;
      pLineFire.use({ uVP: C.uVP, uAt: [q.x, 0, q.z], uX: cam.v.x, uS: [1.2, 3.3 + 0.25 * sin(clk * 23)], uDet: 3, uNit: C.uNit, uTT: clk });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (f.hatAt) {
      const h = f.hatAt;
      pEmber.use({
        uVP: C.uVP,
        uAt: [h.x, h.held ? h.y - 0.3 : 0.08, h.z],
        uX: cam.v.x,
        uY: cam.v.y,
        uS: (h.held ? 1.7 : 2.1) + 0.16 * sin(clk * 5),
        uKind: [1, clk * 0.06],
        uDet: 3,
        uNit: C.uNit,
      });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.enable(gl.DEPTH_TEST);
  },
  -2,
);
