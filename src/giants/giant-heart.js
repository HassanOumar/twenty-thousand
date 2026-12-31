// ───────── the open heart of a giant (when it opens and what a blow costs it: giants/fight.js)
// (where every program finds the skins of the giants: giants/giant-ink.js)
Object.assign(styleU, { uGiantAt: 14, uGiantSkin: 15 });
// A burning heart, larger than the hero, painted over everything. It jumps at every blow and gets a crack for each
const pHeart = prog(
  `uniform mat4 uVP;uniform vec4 uAt;uniform vec2 uK;out vec2 c;void main(){c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec4 q=uVP*vec4(uAt.xyz,1.);q.xy+=c*uAt.w*uK;gl_Position=q;}`,
  `in vec2 c;uniform sampler2D uDet;uniform float uT,uHit,uGone,uLeft,uSeed,uWhite;out vec4 o;
float in2(vec2 v){return dot(v,v);}
float heart(vec2 p){p.x=abs(p.x);if(p.y+p.x>1.)return sqrt(in2(p-vec2(.25,.75)))-.35355;return sqrt(min(in2(p-vec2(0.,1.)),in2(p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y);}
void main(){vec2 p=c*.86+vec2(0.,.52);float n=texture(uDet,p*.35+uSeed).r-.5,d=heart(p)+n*.07;
 // flames stand on it: tongues that run upwards and tear off
 float f=texture(uDet,vec2(p.x*.55+uSeed,p.y*.28-uT*.42)).b,g=texture(uDet,vec2(p.x*1.3,p.y*.6-uT*.8)).r,rise=smoothstep(-.1,1.3,p.y),fl=d-(.05+.34*rise)*smoothstep(.38,.74,f*.7+g*.4);
 if(fl>.0&&d>.075)discard;
 if(d>.075){float h=smoothstep(.0,-.16,fl);o=vec4(mix(vec3(1.05,.20,.04),vec3(1.7,1.0,.32),h),1.6);return;}
 // its body: dark red with brush marks at the edge, glowing towards the middle
 float hair=texture(uDet,vec2(p.x*.9+p.y*.5,p.y*.16)+uSeed).b,in1=smoothstep(0.,-.30,d+(hair-.5)*.16);
 vec3 v=mix(vec3(.34,.015,.03),vec3(1.25,.13,.05),in1);v=mix(v,vec3(1.8,.62,.16),smoothstep(-.17,-.36,d)*(.45+.55*uHit+.25*uLeft));
 v+=vec3(1.,.55,.35)*smoothstep(.13,.05,length((p-vec2(-.26,.86))*vec2(1.,1.7)))*.8;
 v=mix(v,mix(vec3(.95,.62,.34),vec3(2.4,2.2,1.8),in1),uWhite); // one blow is missing: it burns white
 // cracks: they spread from the middle, light comes out of them
 vec2 q=p-vec2(.03,.58);float a=atan(q.y,q.x)/6.2832,r=length(q),e=texture(uDet,vec2(r*.8,a*2.)+uSeed).r-.5,far=uGone*.75+.02,ray=9.,w=abs(fract(a*ray+e*1.5+r*.6)-.5)/ray*6.28*max(r,.05),on=step(fract(floor(a*ray+e*1.5+r*.6)*.618+uSeed),uGone*1.1)*smoothstep(far,far*.8,r)*step(.001,uGone);
 v=mix(v,vec3(.05,.0,.01),on*smoothstep(.055,.035,w));v=mix(v,mix(vec3(2.2,1.5,.6),vec3(.9,.12,.04),uWhite),on*smoothstep(.030,.012,w));
 v=mix(v,vec3(2.2,1.9,1.4),uHit*.55*smoothstep(.0,-.12,d));
 v=mix(v,vec3(.03,.01,.02),smoothstep(-.045,-.02,d));v=mix(v,vec3(1.6,.95,.28),smoothstep(.022,.040,d));
 o=vec4(v,1.6);}`,
);
// His golden circle once more, thick and over his own body: whoever lies on it hides it (`fight.over`). It leaves out the hero, who runs along it
const pOver = prog(
  `uniform mat4 uVP;uniform vec4 uAt;uniform vec3 uHero;out vec2 c;out vec2 vH;void main(){c=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*(uAt.w+1.6);vec3 p=vec3(uAt.x+c.x,uAt.y,uAt.z+c.y);vH=p.xz-uHero.xz;gl_Position=uVP*vec4(p,1.);}`,
  `in vec2 c;in vec2 vH;uniform sampler2D uDet;uniform vec4 uAt;uniform float uT;out vec4 o;
void main(){vec2 h=vec2(vH.x,vH.y-clamp(vH.y,-1.9,.3));if(dot(h,h)<1.1)discard;
 float r=length(c),a=atan(c.y,c.x)/6.2832,n=texture(uDet,vec2(a*3.,r*.12)).r-.5,hair=texture(uDet,vec2(a*2.+uT*.05,r*.9)).b,d=abs(r-uAt.w+n*.25)-.42;
 if(d>.2)discard;
 float run=smoothstep(.35,.0,abs(fract(a*2.-uT*.45)-.5));
 vec3 v=mix(vec3(1.05,.62,.12),vec3(2.1,1.45,.45),run)*(.82+.36*hair);
 v=mix(v,vec3(.05,.03,.02),smoothstep(-.02,.05,d));
 o=vec4(v,1.6);}`,
);
function paintOver(C, x, z, r) {
  gl.bindVertexArray(null);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  pOver.use({ uVP: C.uVP, uAt: [x, floorAt(x, z) + 0.25, z, r], uHero: [hero.x, 0, hero.z], uDet: 3, uT: clk });
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.enable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
}
function paintHeart(C, x, y, z, size, o) {
  const px = 1 / Math.tan(0.31);
  gl.bindVertexArray(null);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  pHeart.use({
    uVP: C.uVP,
    uAt: [x, y, z, size],
    uK: [(px * H) / W, px],
    uDet: 3,
    uT: clk,
    uHit: 0,
    uGone: 0,
    uLeft: 0,
    uWhite: 0,
    uSeed: 0.3,
    ...o,
  });
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.enable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
}
on(
  'drawClear',
  (C) => {
    for (const g of giants) {
      // he is out of breath: a small heart burns in his circle. So nobody takes a shrine or a tower for his foot
      if (g.phases && g.alive && !(g.heart > 0) && g.marks.length && (g.sighed || !g.room)) {
        const m = g.marks.reduce((a, b) => (hypot(a[0] - hero.x, a[1] - hero.z) < hypot(b[0] - hero.x, b[1] - hero.z) ? a : b)),
          beat = max(0, sin(clk * 5)) ** 3;
        if (g.K.fight.over) paintOver(C, m[0], m[1], m[2] * clamp(g.mt * 5, 0.2, 1));
        paintHeart(C, m[0], 0.5, m[1], (0.95 + 0.12 * beat) * clamp(g.mt * 4, 0, 1), { uLeft: beat, uGone: 1 - clamp(g.life / g.full, 0, 1) });
      }
      if (!(g.heart > 0) || !g.core) continue;
      const [x, y, z] = g.K.fight.heart(g),
        beat = max(0, sin(clk * (g.white ? 4.5 : g.heart < 1.5 ? 13 : 7))) ** 3,
        open = g.white ? 1 : min(1, (g.long - g.heart) * 5),
        calls = g.white ? clamp((g.waited || 0) - WHITEWAIT.words, 0, 1) : 0, // nobody strikes: it beats larger
        size = (3 * g.S + 0.6) * (g.white ? 1.15 + calls * (0.2 + 0.25 * beat) : 1) * open * (1 + 0.1 * beat + 0.32 * g.beaten);
      paintHeart(C, x, y, z - y * boneM[(g.bone0 + heartBone(g)) * 16 + 14], size, {
        uHit: g.beaten,
        uGone: 1 - clamp(g.life / g.full, 0, 1),
        uLeft: beat,
        uWhite: g.white ? 0.75 + 0.25 * beat : 0,
        uSeed: (g.no * 0.37 + g.phase * 0.21) % 1,
      });
    }
  },
  20,
);

// Whoever does not know what the white heart wants reads it there: after three seconds without a blow
const heartWords = (() => {
  if (!hasScreen) return null;
  const p = document.createElement('p');
  p.className = 'meetwords deep now off';
  let on1 = false,
    hand = '';
  return (g) => {
    const want = !!g && state === 'play' && !pages.at && !pending;
    if (want && !p.isConnected) el.shout.before(p); // the page is there only after this file has run
    if (want && (!on1 || hand !== hands.last)) {
      hand = hands.last;
      const key = { touch: 'Put a finger on the right side', mouse: 'A short click' }[hand] || hands.sign('strike');
      p.innerHTML = `<span>Strike the heart &nbsp;${key}</span>`;
      p.style.fontSize = max(17, 34 * wordSize()) + 'px';
      paper.under(p, { seed: 5, tear: 6, shadow: 0.35 });
    }
    if (want !== on1) p.classList.toggle('off', !(on1 = want));
    if (!want) return;
    const [x, y, z] = g.K.fight.heart(g),
      [X, Y] = onScreen(x, y, z),
      up = abs(onScreen(x + 4.4 * g.S + 0.9, y, z)[0] - X), // over the flames, however near the camera is
      seen = X > 0 && X < innerWidth && Y > 0 && Y < innerHeight; // out of the picture the mark speaks alone
    p.style.visibility = seen ? '' : 'hidden';
    p.style.transform = `translate(${clamp(X - p.offsetWidth / 2, 14, innerWidth - p.offsetWidth - 14).toFixed(0)}px,${clamp(Y - up - p.offsetHeight, 90 * wordSize(), innerHeight * 0.8).toFixed(0)}px)`;
  };
})();
if (heartWords) on('uniforms', () => heartWords(giants.find((g) => g.white && g.alive && g.waited > WHITEWAIT.words)));
