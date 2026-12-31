// ───────── can I dash? a brush ring round the hero's feet: it fills while the dash comes back, and flashes once when it is ready
let dashReady = 0, // counts down after a dash has come back
  dashNo = 0; // counts down after the key was pressed too early
let dashHad = 1;
// Every soldier he runs into takes some of the dash away: through a thin place he gets out, in a thick crowd he is stuck after half the way, and in the
// middle of them. So it matters where he goes through.
const PRESS = { free: 2, each: 0.55, most: 9 }; // so many cost nothing; what each further one takes; at most so many times as fast to its end
function intoCrowd(met, dt) {
  const h = hero,
    k = min(PRESS.most, max(0, met - PRESS.free) * PRESS.each) * (stepOf('dash') > 1 ? 0.5 : 1);
  if (!k) return;
  h.dash = max(0.001, h.dash - dt * k);
  h.held = (h.held || 0) + dt * k;
  if (h.held > maker.dashT * 0.45 && h.inv > h.dash + 0.08) h.inv = h.dash + 0.08; // stuck: they are at him at once
}
on('dash', () => (hero.held = 0));
const dashV = gl.createVertexArray();
const pDash = prog(
  `uniform mat4 uVP;uniform vec3 uHero;out vec2 c;void main(){c=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*2.3;gl_Position=uVP*vec4(uHero.x+c.x*1.25,.05,uHero.z+c.y*1.25,1);}`,
  `in vec2 c;uniform sampler2D uDet;uniform float uN,uC,uReady,uNo,uNit;uniform vec4 uSpear;out vec4 o;void main(){float r=length(c),an=fract(atan(c.x,-c.y)/6.28318+1.);float n=texture(uDet,vec2(an*.6,r*.35)).b,g=texture(uDet,c*.2).r;
 float gap=uN>1.?smoothstep(.0,.03,abs(fract(an*uN+.5)-.5)/uN*2.):1.;float w=.115,b=smoothstep(w,w*.55,abs(r-.92)+(g-.5)*.05)*gap;
 float full=step(an*uN,uC),whole=step(floor(an*uN)+1.,uC+.001);float dry=1.-smoothstep(.60,.74,n)*.55;
 vec3 gold=mix(vec3(.95,.62,.08),vec3(1.55,.98,.30),uNit),umber=vec3(.24,.13,.03),ink=mix(vec3(.12,.10,.11),vec3(.50,.54,.68),uNit);
 vec4 v=vec4(ink,1.)*b*.26*dry;v=mix(v,vec4(mix(gold,ink,.35),1.)*b*.62*dry,full*(1.-whole));v=mix(v,vec4(gold,1.)*b,whole);v=mix(v,vec4(umber,1.),whole*gap*smoothstep(.10,.12,abs(r-.92))*smoothstep(.175,.145,abs(r-.92))*.9);
 float R=.92+(1.-uReady)*.55,f=smoothstep(.10,.02,abs(r-R))*uReady;v=mix(v,vec4(mix(gold,vec3(1.,.86,.50),.5),1.),f*.9);
 float x=smoothstep(.16,.05,abs(r-.92))*uNo;v=mix(v,vec4(ink,1.),x*.85);
 // a spear will come from there: a red wedge outside of the ring, on that side, which grows until it comes
 float s=dot(c/(r+.001),uSpear.xy),W=.16+.36*uSpear.z,e=smoothstep(.55,.72,s+(g-.5)*.12)*step(.001,uSpear.z),d=abs(r-1.12-W)+(g-.5)*.05;v=mix(v,vec4(.09,.02,.03,1.),e*smoothstep(W+.09,W+.05,d));v=mix(v,vec4(mix(mix(vec3(.80,.05,.06),vec3(1.5,.16,.12),uNit),vec3(1.,.95,.86),uSpear.w),1.),e*smoothstep(W+.01,W-.03,d));
 // it has come: a pale spear head right up to him
 if(uSpear.w>0.){float a=dot(c,uSpear.xy),q=abs(dot(c,vec2(uSpear.y,-uSpear.x))),y=(a-.12)/1.95,t=y<.34?y*.62:.055,z=step(0.,y)*step(y,1.);v=mix(v,vec4(.09,.02,.03,1.),z*smoothstep(t+.10,t+.06,q)*uSpear.w);v=mix(v,vec4(1.,.96,.88,1.),z*smoothstep(t+.03,t,q)*uSpear.w);}o=v;}`,
);
on('step', (dt) => {
  dashReady = max(0, dashReady - dt * 3.2);
  dashNo = max(0, dashNo - dt * 4);
  if (hero.charges > dashHad && state === 'play') {
    dashReady = 1;
    snd.ready?.();
  }
  dashHad = hero.charges;
});
on('nodash', () => (dashNo = 1));
// They are all round him: a pale, dry stroke of the brush from his feet to where they are fewest (`hero.gapWay`, night/danger.js). It goes with him
const pWayOut = prog(
  `uniform mat4 uVP;uniform vec4 uAt;out vec2 c;void main(){c=vec2(float(gl_VertexID&1)*2.-1.,gl_VertexID>>1);float s=sin(uAt.z),k=cos(uAt.z);vec2 p=uAt.xy+vec2(k,-s)*c.x*1.5+vec2(s,k)*(1.5+c.y*7.);gl_Position=uVP*vec4(p.x,.05,p.y,1.);}`,
  `in vec2 c;uniform sampler2D uDet;uniform vec4 uAt;uniform float uNit;out vec4 o;void main(){float n=texture(uDet,vec2(c.x*.42,c.y*.16)).b,g=texture(uDet,c*vec2(.2,.5)).r,w=mix(.55,.95,c.y);
 float a=smoothstep(w,w-.22,abs(c.x)+(g-.5)*.25)*smoothstep(.0,.10,c.y)*smoothstep(1.,.45,c.y+(n-.5)*.7)*(1.-.55*smoothstep(.56,.72,n))*uAt.w;if(a<.01)discard;o=vec4(mix(vec3(1.,.97,.88),vec3(.95,.93,.84),uNit)*a*.8,a*.8);}`,
);
on(
  'drawClear',
  (C) => {
    if (!hero.alive || state === 'title' || artRoom) return;
    gl.disable(gl.DEPTH_TEST); // seen through the crowd
    pDash.use({ uVP: C.uVP, uHero: C.uHero, uDet: 3, uN: dashes(), uC: hero.charges + min(0.999, hero.cool / maker.rest), uReady: dashReady, uNo: dashNo, uNit: C.uNit });
    gl.bindVertexArray(dashV);
    const w = hero.spear;
    const hit = hero.stabbed && run - hero.stabbed.at < 0.16 && run >= hero.stabbed.at ? hero.stabbed : null;
    pDash.use({ uSpear: hit ? [sin(hit.a), cos(hit.a), 1, 1 - (run - hit.at) / 0.2] : w ? [sin(w.a), cos(w.a), min(1, w.t / STABBING.warn), 0] : [0, 0, 0, 0] });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const y = hero.gapWay;
    if (y) {
      pWayOut.use({ uVP: C.uVP, uAt: [C.uHero[0], C.uHero[2], y.a, min(1, y.t * 2, (1.8 - y.t) * 6)], uDet: 3, uNit: C.uNit });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.enable(gl.DEPTH_TEST);
  },
  -4,
);
