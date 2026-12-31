// ───────── the picture of the Silver River: blue and green mineral paint with gold lines
// The silver is painted by the ground of the place (material 0). It reads two maps of the whole place:
//   uRiv (unit 9)  metres from the bank, current x, current z, height of the hills (for their reflections)
//   uRip (unit 10) ripples: height now, height before, who stood there. A small wave machine, so that steps, blasts and bodies make real rings
const RIP = 1024;
const riverPic = { map: null, rip: null, splashes: new Float32Array(400 * 4), n: 0, spans: new Float32Array(16) };
on('splash', (s) => {
  if (riverPic.n >= 400) return;
  const o = riverPic.n++ * 4;
  riverPic.splashes[o] = s.x;
  riverPic.splashes[o + 1] = s.z;
  riverPic.splashes[o + 2] = max(0.35, s.r);
  riverPic.splashes[o + 3] = min(1.3, 0.35 + s.r * 0.3);
});
onArrive(() => (riverPic.n = 0));

const riseNow = () => [deluge.front, deluge.low + silver.high, deluge.up + silver.high, deluge.warn];
function riverMaps() {
  if (riverPic.map) return;
  const N = silver.N,
    d = new Float32Array(N * N * 4);
  for (let c = 0; c < N * N; c++) {
    const x = ((c % N) + 0.5) / 2 - HALF,
      z = (floor(c / N) + 0.5) / 2 - HALF;
    let h = 0;
    for (const p of place.pillars) if (p[4] === 'hill') h = max(h, hillHeight(p, x, z));
    d[c * 4] = silver.deep[c];
    d[c * 4 + 1] = silver.fx[c];
    d[c * 4 + 2] = silver.fz[c];
    d[c * 4 + 3] = h;
  }
  const t = (riverPic.map = tex(N, N, gl.RGBA16F, gl.LINEAR));
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, N, gl.RGBA, gl.FLOAT, d);
  // where on its stream every place lies: tens of metres along it, across it, how surely, how lively (bridges, dams)
  const y = new Float32Array(N * N * 4);
  for (let c = 0; c < N * N; c++) {
    const x = ((c % N) + 0.5) / 2 - HALF,
      z = (floor(c / N) + 0.5) / 2 - HALF;
    let l = 0;
    for (const b of silver.bridges) l = max(l, 1 - hypot(b.x - x, b.z - z) / 13);
    for (const b of silver.dams) l = max(l, 1.2 - hypot(b.x + b.tx * 6 - x, b.z + b.tz * 6 - z) / 16);
    y.set([silver.way[c * 4] / 10, silver.way[c * 4 + 1], min(1, silver.way[c * 4 + 2]), l], c * 4);
  }
  riverPic.way = tex(N, N, gl.RGBA16F, gl.LINEAR);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, N, gl.RGBA, gl.FLOAT, y);
  const two = [0, 1].map(() => tex(RIP, RIP, gl.RGBA16F, gl.LINEAR));
  riverPic.rip = two.map((t) => ({ t, f: fbo(t) }));
  for (const r of riverPic.rip) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, r.f);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  riverPic.wave = prog(
    QUAD,
    `in vec2 uv;uniform sampler2D uRip,uRiv,uOcc;uniform vec4 uRise;out vec4 o;void main(){vec4 c=texture(uRip,uv);float t=1./${RIP}.;
 float s=texture(uRip,uv+vec2(t,0)).r+texture(uRip,uv-vec2(t,0)).r+texture(uRip,uv+vec2(0,t)).r+texture(uRip,uv-vec2(0,t)).r;
 vec2 p=(uv-.5)*2.*uHalf,m=am(p);float in1=smoothstep(-.6,.5,texture(uRiv,uv).r+mix(uRise.z,uRise.y,smoothstep(uRise.x-7.,uRise.x,p.y))),e=1.-smoothstep(.40,.48,max(abs(m.x-.5),abs(m.y-.5)));
 float who=textureLod(uOcc,m,.5).r*e;float h=(s*.5-c.g)*.972+clamp(who-c.b,-.3,.3)*.22;h=mix(h,c.r,.10);o=vec4(clamp(h,-2.,2.)*in1,c.r*in1,who,1);}`,
  );
  riverPic.drop = prog(
    `layout(location=0) in vec4 a;out vec2 c;flat out float k;void main(){c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;k=a.w;gl_Position=vec4((a.xy+c*a.z)/uHalf,0,1);}`,
    `in vec2 c;flat in float k;out vec4 o;void main(){float r=dot(c,c);if(r>1.)discard;o=vec4((1.-3.5*r+2.5*r*r)*k*.8,0,0,0);}`,
  );
  riverPic.inst = new Inst(400, 1);
  riverPic.va = riverPic.inst.va();
}
// one step of the waves, only where the camera looks. Best before the picture is begun: to leave a half painted picture costs 3 ms
function riverWaves() {
  riverPic.done = true;
  bindT(9, riverPic.map);
  const [a, b] = riverPic.rip,
    px1 = RIP / (2 * HALF),
    w = mapWin[2],
    x0 = clamp(floor((mapWin[0] - w + HALF) * px1), 0, RIP - 8),
    y0 = clamp(floor((mapWin[1] - w * 0.75 + HALF) * px1), 0, RIP - 8);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.viewport(0, 0, RIP, RIP);
  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(x0, y0, w * 2 * px1, w * 1.5 * px1);
  if (riverPic.n) {
    riverPic.inst.d.set(riverPic.splashes.subarray(0, riverPic.n * 4));
    riverPic.inst.n = riverPic.n;
    riverPic.inst.send();
    gl.bindFramebuffer(gl.FRAMEBUFFER, a.f);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    riverPic.drop.use({});
    gl.bindVertexArray(riverPic.va);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, riverPic.n);
    gl.disable(gl.BLEND);
    riverPic.n = 0;
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, b.f);
  bindT(10, a.t);
  riverPic.wave.use({ uRip: 10, uRiv: 9, uOcc: 2, uRise: riseNow() });
  full();
  gl.disable(gl.SCISSOR_TEST);
  riverPic.rip.reverse();
  gl.bindFramebuffer(gl.FRAMEBUFFER, buf.m);
  gl.viewport(0, 0, W, H);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
}
// lumps without edges
const smoothGlsl = `float hs(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float sm(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
`;
const riverGlsl =
  DRAIN +
  `uniform sampler2D uRiv,uRip,uWay;uniform float uPale,uDeluge;uniform vec4 uRise,uSpan[4]; // uSpan: the nearest bridges that stand: x, z, half their length along x and z; where the wave is, how far the rivers stand over their banks before and behind it, warning
vec4 rv(vec2 p){return texture(uRiv,p/(2.*uHalf)+.5);}
float rise(float z){return mix(uRise.z,uRise.y,smoothstep(uRise.x-7.,uRise.x,z));}
float bk(vec2 p){return rv(p).x+(texture(uDet,p/9.).r-.5)*1.1+rise(p.y);}
vec3 hillC(float h,float n){return mix(mix(vec3(.62,.47,.28),vec3(.16,.50,.40),smoothstep(.6,2.6,h+n)),vec3(.07,.27,.52),smoothstep(3.,5.4,h+n*2.));}
// Smooth noise that travels with the current: two copies take turns, so that it never tears. z = size of its lumps in metres
${smoothGlsl}float lull(vec2 q,vec2 u,float z){float t=uT*.16,t1=fract(t),t2=fract(t+.5);return mix(sm((q-u*(t1-.5)*6.)/z),sm((q-u*(t2-.5)*6.)/z+17.3),abs(1.-2.*t1))-.5;}
// Quicksilver, q = place on its surface, s = metres from the bank. A dark, clear, heavy body with long soft streaks that travel down the stream.
// Over it a few thin lines: each keeps its place across the stream, swells and runs out along it; so none can close or cross another.
vec3 silverC(vec2 q,float s,vec4 b){vec4 r=rv(q),k=texture(uWay,q/(2.*uHalf)+.5);vec2 u=r.yz;float N1=lull(q,u,7.5),N2=lull(q+3.7,u,2.9);
 float A=k.x*10.,L=k.y,own=smoothstep(.12,.7,k.z),live=clamp(k.w,0.,1.),run=uT*1.5;
 float e=1./${RIP}.;vec2 z=q/(2.*uHalf)+.5;float h=texture(uRip,z).r;vec2 g=vec2(texture(uRip,z+vec2(e,0)).r-texture(uRip,z-vec2(e,0)).r,texture(uRip,z+vec2(0,e)).r-texture(uRip,z-vec2(0,e)).r);
 float px=length(fwidth(q))*.71+1e-4,silk=mix(N1,sm(vec2((A-run)*.085,L*2.6+N1*.9))-.5,own),fine=mix(N2,sm(vec2((A-run*1.2)*.21+9.,L*6.5+N1*1.6))-.5,own);
 // it does not wet the bank: its edge is round like the edge of a drop
 float rim=smoothstep(1.3,.0,s),body=clamp(.40+silk*1.15+fine*.42-(g.y*2.2+g.x*1.2)*.9+rim*.25,0.,1.),glow=body*body*body;
 vec3 deep=mix(vec3(.095,.275,.365),vec3(.010,.034,.060),uNit),mid=mix(vec3(.455,.655,.655),vec3(.070,.165,.215),uNit),sky=mix(mix(uPap,vec3(.90,.97,.95),.7)+.03,vec3(.60,.76,.82),uNit);float day=1.-uNit;
 // by day it is painted in azurite, malachite where it is shallow
 vec3 c=mix(deep,mid,mix(.24+.74*body,body*body*.85,uNit));c=mix(c,vec3(.50,.655,.505),smoothstep(3.2,.5,s+N2*1.6)*.62*day);
 // silver light runs along it
 float sheen=smoothstep(.52,.86,sm(vec2((A-run*1.6)*.050+4.,L*1.5+N1*.5+3.)))*own;c=mix(c,mix(mid,sky,.55),sheen*(.18+.5*body)*.62);
 float ln=0.,hot=0.;for(int i=0;i<2;i++){float n=i==0?mix(2.3,3.4,live):mix(3.7,5.6,live),y=L*n+(i==0?0.:.37)+.10*sin(A*.13+float(i)*2.)+N1*.22,id=floor(y),j=hs(vec2(id,float(i)*5.+3.)),
  z2=(A-run*(.9+.5*j))/(i==0?17.:7.5)+j*43.,on=smoothstep((i==0?mix(.60,.44,live):mix(.70,.56,live))-.20*day,.95-.12*day,sm(vec2(z2,id*3.7))),wd=on*(i==0?.046:.030)*(1.+.7*day),d=abs(y-id-.5-(j-.5)*.5)*4.8/n;
  float l1=(1.-smoothstep(wd,wd+px*1.25,d))*smoothstep(.0,.16,on)*own;ln=max(ln,l1*(i==0?.62:.42));hot=max(hot,l1*smoothstep(.35,.9,on));}
 // by the bank the water repeats its line, twice, in ink; it is broken and wanders
 {float w1=s-1.25-N2*.8,w2=s-2.15-N1*1.5;float e1=(1.-smoothstep(.035,.035+px*1.3,abs(w1)))*smoothstep(-.06,.10,N1+N2*.6)+(1.-smoothstep(.026,.026+px*1.3,abs(w2)))*smoothstep(.0,.16,N2-N1*.5)*.7;c=mix(c,mix(vec3(.05,.19,.27),sky,uNit),e1*mix(.62,.30,uNit)*own);}
 ln*=smoothstep(.35,1.1,s);c=mix(c,mix(mix(mid,sky,.72),sky*1.06,sheen),ln*(.75+.5*sheen));
 // what stands on the far bank hangs in the mirror, pulled out by the swell
 float sway=(body-.5)*.9+N2*1.5+g.x*5.,hit=0.,hh=0.;for(int i=1;i<6&&hit<.5;i++){float d=float(i)*1.05;float a=rv(q+vec2(sway*(.15+d*.13),-d)).w;if(a>d*1.35){hit=1.;hh=d*1.35;}}
 c=mix(c,hillC(hh,N2)*mix(vec3(.66,.72,.74),vec3(.24,.34,.46),uNit),hit*(.70-.3*ln));
 // and the bridges: the planks from below, the rail as a line, torn by the swell
 for(int i=0;i<4;i++){vec4 B=uSpan[i];vec2 m=q+vec2(sway*.55,-1.7)-B.xy;float l=dot(B.zw,B.zw);if(dot(m,m)>l+7.||l==0.)continue;l=sqrt(l);vec2 e=B.zw/l;float x=dot(m,e),y=abs(dot(m,vec2(-e.y,e.x)))-2.4;if(y<.0&&abs(x)<l){float pl=step(.42,abs(fract(x*1.1)-.5));vec3 wd=mix(vec3(.36,.29,.20),vec3(.10,.09,.07),uNit)*(1.-.35*pl);wd=mix(wd,mix(vec3(.62,.50,.30),vec3(.30,.22,.10),uNit),step(-.24,y));c=mix(c,wd,.78*(1.-.35*ln)*smoothstep(-.02,-.10,y)*(.75+.5*body));}}
 float so=textureLod(uOcc,am(q+vec2(sway*.25,-.75)),1.).r;c=mix(c,deep*.45,smoothstep(.2,.65,so)*.75);
 // the bank throws its shade on it; right at the edge a thin bright rim, broken here and there
 c=mix(c,deep*.5,smoothstep(.55,.0,s)*.85);c=mix(c,sky,(1.-smoothstep(.022,.022+px*1.3,abs(s-.60-N2*.12)))*.55*smoothstep(-.02,.14,N1+N2*.5));
 // ripples: a bright crest and a dark hollow behind it
 // where the flood stirs it all up there is no crest to draw any more: it lies lighter, torn into streaks that run along
 float cr=smoothstep(.05,.13,h),tr=smoothstep(.045,.12,-h),big=max(smoothstep(-7.,-1.,uRise.x-q.y)*uDeluge,smoothstep(.2,.35,abs(h))),torn=big>0.?smoothstep(.60,.80,sm(vec2((A-run*1.8)*.26+2.,L*13.+N1*2.)))*own:0.;cr*=mix(1.,torn,big);tr*=1.-.6*big;c=mix(c,mix(mid,sky,.22),big*.4*(.5+body));
 c=mix(c,mix(sky,vec3(1.05,.95,.68),uNit),cr*.7);c=mix(c,deep*.6,tr*.7);
 // mist lies over it in long flat banks and goes slowly down the valley, thicker by morning
 {float mi=smoothstep(.0,.13,textureLod(uDet,vec2((A-uT*.45)*.0075+.3,L*.16+N1*.05),2.).r-.50+N1*.12)*smoothstep(-.4,1.2,s)*own;c=mix(c,mix(vec3(.93,.92,.82),vec3(.16,.27,.33),uNit),mi*mix(.52,.34,uNit)*(1.-.6*ln));}
 // fire and lanterns: long, soft tongues of light towards the eye
 vec3 P=vec3(q.x+sway*.55,0.,q.y-1.4);c+=(fire(P,vec3(0,1,0),2.)*.7+fire(P-vec3(0,0,2.2),vec3(0,1,0),3.)*.6)*(.35+1.3*glow+.8*ln);return c;}
// painted waves like the scales of a fish: the sea on which the stage stands
float fishScale(vec2 p,float m){p*=vec2(.62,1.05);for(int k=-1;k<3;k++){float r=floor(p.y)-float(k)+1.;vec2 c=vec2(floor(p.x+mod(r,2.)*.5)+.5-mod(r,2.)*.5,r-.35);float d=length((p-c)*vec2(1.,.72));if(d<.56)return 1.-smoothstep(.022,.022+m,abs(mod(d+.02,.17)-.085));}return 0.;}
`;
const riverGround = `
 float s0=bk(p);
 if(s0<0.){ // land: silk with washes of green, earth where it falls to the silver, points of moss
  float far=-s0,was=far+rise(p.y),gr=smoothstep(.44,.60,w.r*.6+b.r*.4+(a.r-.5)*.25);
  f.c=mix(f.c,f.c*vec3(.60,.86,.70),gr*.62*(1.-.85*uPale));f.c=mix(f.c,f.c*vec3(.80,.66,.46),smoothstep(2.6,.2,far+(a.r-.5)*2.)*.8);
  f.ink+=smoothstep(.62,.76,a.b+(a.r-.5)*.4)*gr*.22;
  // meadows and bare earth lie side by side; a trodden path keeps its distance from the river
  vec4 m2=texture(uDet,p/41.+.13);float mead=smoothstep(.42,.60,m2.r*.7+w.b*.3),blade=texture(uDet,vec2(p.x*.62+p.y*.12,p.y*.17)/1.3).b;
  f.c=mix(f.c,mix(vec3(.46,.62,.38),vec3(.040,.275,.215),uNit),mead*mix(.34,.60,uNit)*(1.-.85*uPale));f.ink+=smoothstep(.60,.72,blade)*mead*.20;f.c+=smoothstep(.66,.76,blade)*mead*uNit*vec3(.05,.16,.11);
  // the moon on the grass: broad pools of it, and deep blue between them
  if(uNit>.02){float mo=b.a*.5+m2.b*.35+w.r*.15+(a.r-.5)*.10,m1=smoothstep(.470,.492,mo);f.c*=mix(vec3(1.),mix(vec3(.70,.80,.96),vec3(1.40,1.34,1.20),m1)+vec3(.24)*smoothstep(.555,.572,mo),uNit);}
  float pa=abs(far-6.4-(w.r-.5)*3.4-(b.r-.5)*2.4),path=(1.-smoothstep(.55,1.05,pa+(a.r-.5)*.5))*step(far,12.);f.c=mix(f.c,mix(uPap*vec3(1.03,.97,.84)+.02,vec3(.170,.290,.315),uNit),path*.74);f.ink*=1.-.8*path;
  f.ink+=path*smoothstep(.62,.70,texture(uDet,p/1.9).b)*.30+(1.-smoothstep(.04,.16,abs(pa-.95+(a.b-.5)*.3)))*.16;
  // wet earth at the silver: darker, and it holds the light of the lanterns
  float wet=smoothstep(1.9,.35,far+(a.r-.5)*.8);f.c*=1.-.30*wet;f.c+=fire(vec3(p.x,0.,p.y),vec3(0.,1.,0.),1.)*wet*(.25+.6*smoothstep(.45,.62,a.r));
  float ln=abs(far-.42-(a.r-.5)*.3);f.c=mix(f.c,mix(vec3(.62,.42,.12),vec3(.95,.72,.34),uNit),(1.-smoothstep(.05,.13,ln))*smoothstep(.35,.5,b.b+.1)*.9);
  // the bed of the river when it has fallen; and the red edge up to which the wave will come
  float bed=smoothstep(.15,-.25,was);f.c=mix(f.c,mix(vec3(.30,.31,.29),vec3(.05,.10,.13),uNit),bed*.85);f.ink+=bed*(.25+.5*smoothstep(.5,.62,a.b));
  if(uRise.w>0.&&p.y>uRise.x){float ed=was-${DAM.up.toFixed(1)}*min(1.,uRise.w*1.3),in2=1.-smoothstep(-.1,.1,ed+(a.r-.5)*.5);vec3 red=mix(vec3(.80,.13,.07),vec3(1.2,.24,.10),uNit);f.c=mix(f.c,red,(1.-bed)*in2*(.20+.16*smoothstep(.45,.6,a.b))+(1.-smoothstep(.10,.24,abs(ed+(a.r-.5)*.5)))*.85*step(.02,uRise.w));}
 }else{vec3 V=normalize(vec3(p.x,0.,p.y)-uEye);vec2 q=p+V.xz/-V.y*.55;float s=bk(q);f.hold=0.;
  if(s<.0){float st=texture(uDet,vec2(q.x*.35+q.y*.2,.3)).b;f.c=mix(vec3(.42,.33,.20),vec3(.14,.40,.34),smoothstep(-.1,-.5,s))*mix(1.,.45,uNit);f.ink=.25+.6*smoothstep(.45,.6,st);f.key=.3;}
  else{f.c=silverC(q,s,b);f.key=.62;}
 }
 float out2=p.y-uHalf-2.4;if(out2>0.){float g=fishScale(p*.34,.04);f.c=mix(mix(vec3(.13,.42,.50),vec3(.02,.10,.16),uNit),mix(vec3(.93,.80,.52),vec3(.60,.46,.24),uNit),g*.62);f.key=0.;f.ink=.5*smoothstep(.35,.0,out2);f.hold=0.;}
 f.c=drained(f.c,p);`;
places.river.style = {
  use: 'mineral',
  // by day it is drawn in ink, not in gold: the army stands dark on the silk. At dusk the light is warm and low, and the gold lines come with the lanterns
  skies: [
    { s: 0, sun: [-0.8, 0.62, 0.42], paper: [0.85, 0.77, 0.58], ink: [0.05, 0.13, 0.2], lite: [0.8, 0.78, 0.62], tint: [0.6, 0.7, 0.7], line: [0.07, 0.13, 0.17], near: [1.03, 1, 0.94], away: [0.95, 0.99, 1.03], nit: 0, fire: 0.1, sh: 1 }, // prettier-ignore
    { s: 45, sun: [-0.88, 0.38, 0.32], paper: [0.87, 0.745, 0.52], tint: [0.6, 0.63, 0.72], near: [1.05, 0.98, 0.88], away: [0.93, 0.98, 1.04], nit: 0.03, fire: 0.15 }, // prettier-ignore
    { s: 74, sun: [-0.95, 0.2, 0.24], paper: [0.93, 0.735, 0.54], ink: [0.08, 0.08, 0.17], lite: [0.94, 0.77, 0.58], tint: [0.55, 0.5, 0.68], line: [0.09, 0.08, 0.15], near: [1.11, 0.99, 0.82], away: [0.83, 0.88, 1.06], nit: 0.08, fire: 0.24 }, // prettier-ignore
    { s: 91, sun: [-0.97, 0.15, 0.22], paper: [0.78, 0.55, 0.49], ink: [0.06, 0.06, 0.15], lite: [0.8, 0.63, 0.55], tint: [0.52, 0.47, 0.7], line: [0.08, 0.07, 0.14], near: [1.2, 0.98, 0.78], away: [0.67, 0.77, 1.07], nit: 0.28, fire: 0.38, sh: 0.8 }, // prettier-ignore
    { s: 98, paper: [0.5, 0.4, 0.43], ink: [0.045, 0.05, 0.13], lite: [0.66, 0.57, 0.58], tint: [0.56, 0.55, 0.74], line: [0.08, 0.06, 0.13], near: [1.28, 0.97, 0.79], away: [0.68, 0.82, 1.08], nit: 0.5, fire: 0.46, sh: 0 }, // prettier-ignore
    { s: 99, sun: [0.42, 0.72, -0.4], sh: 0 },
    { s: 105, paper: [0.27, 0.31, 0.39], ink: [0.03, 0.05, 0.12], lite: [0.5, 0.54, 0.58], line: [0.16, 0.13, 0.15], near: [1.22, 0.98, 0.86], away: [0.75, 0.88, 1.09], nit: 0.68, fire: 0.52, sh: 0.6 }, // prettier-ignore
    { s: 112, paper: [0.13, 0.23, 0.31], ink: [0.02, 0.05, 0.1], lite: [0.38, 0.51, 0.54], tint: [0.5, 0.6, 0.72], line: [0.68, 0.53, 0.27], near: [1.1, 1, 0.95], away: [0.88, 0.95, 1.06], nit: 0.88, fire: 0.6 }, // prettier-ignore
    { s: 124, paper: [0.055, 0.16, 0.225], ink: [0.012, 0.045, 0.078], lite: [0.27, 0.46, 0.49], tint: [0.5, 0.62, 0.72], line: [0.86, 0.68, 0.34], near: [1.06, 1.03, 1], away: [0.9, 0.96, 1.05], nit: 1, fire: 0.64, sh: 0.8 }, // prettier-ignore
  ],
  glsl: riverGlsl,
  ground: riverGround,
  each(C) {
    bindT(9, riverPic.map);
    if (!riverPic.done) riverWaves();
    riverPic.done = false;
    bindT(10, riverPic.rip[0].t);
    C.uRiv = 9;
    bindT(11, riverPic.way);
    C.uRip = 10;
    C.uWay = 11;
    C.uPale = silver.pale;
    C.uDrain = fading.now();
    C.uRise = riseNow();
    riverPic.spans.fill(0);
    const far = (b) => hypot(b.x - cam.x, b.z - cam.z); // the four that can be in the picture
    [...silver.bridges]
      .filter((b) => b.up)
      .sort((a, b) => far(a) - far(b))
      .slice(0, 4)
      .forEach((b, k) => riverPic.spans.set([b.x, b.z, b.ux * b.l, b.uz * b.l], k * 4));
    C['uSpan'] = riverPic.spans;
    C.uDeluge = deluge.t < deluge.wait ? 0 : min(1, deluge.up / DAM.up);
  },
};

// ───────── hills (places/scenery-river-boards.js), bridges, trees, boats
// how high a painted hill stands over this spot, for its picture in the silver
function hillHeight(p, x, z) {
  const q = hills.find((q) => q.p === p);
  if (!q || q.down || hypot(x - q.x, z - q.z) > q.r * 1.6) return 0;
  const X = (x - q.x) * cos(q.yaw) - (z - q.z) * sin(q.yaw),
    Z = (x - q.x) * sin(q.yaw) + (z - q.z) * cos(q.yaw);
  let h = 0;
  for (const b of q.boards) {
    const k = ((X - b.x) / b.w + 0.5) * (b.tops.length - 1);
    if (abs(Z - b.z) < 0.8 && k >= 0 && k <= b.tops.length - 1) h = max(h, b.tops[Math.round(k)]);
  }
  return h;
}
// materials of this picture
const R_WOOD = 1,
  R_STONE = 2,
  R_LEAF = 3,
  R_TRUNK = 4,
  R_ROOF = 5,
  R_WALL = 6,
  R_JAR = 7,
  R_GOLD = 8,
  R_CLOTH = 9,
  R_FALL = 10, // silver that falls: u across, v down
  R_REED = 11,
  R_BIRD = 12,
  R_LOTUS = 13; // u: how far from the middle, v: 0 leaf, 1 flower
const riverInk = (s, mat, seed, f) => {
  s.mat = mat;
  if (seed !== null) s.seed = seed;
  f?.(s);
  return s;
};
function pine(s, x, y, z, k) {
  const q = s.rnd;
  s.begin();
  s.at(x, y, z, q() * TAU, () => {
    const lean = (q() - 0.5) * 0.5,
      h = 2.6 * k;
    riverInk(s, R_TRUNK, q()).beam([0, -0.2, 0], [lean * h, h, 0], 0.13 * k, 0.05 * k, 5);
    for (let j = 0; j < 4; j++) {
      const t = 0.45 + j * 0.18,
        r = (1.15 - j * 0.19) * k,
        a = q() * TAU,
        d = (j === 3 ? 0 : 0.55) * k;
      riverInk(s, R_LEAF, (j + q()) / 4.2);
      s.at(
        lean * h * t + cos(a) * d,
        h * t,
        sin(a) * d,
        0,
        () =>
        s.lathe([[r * 0.7, -0.12 * k], [r, 0.02], [r * 0.7, 0.2 * k], [0, 0.32 * k]], 16, (b) => 1 + 0.13 * sin(b * 4 + a * 7) + 0.07 * sin(b * 9 + a * 3), 1, 0.8), // prettier-ignore
      );
    }
  });
}
// four sides that lean in, eaves that swing up at the corners
function hipRoof(s, a, c, y, h, over, ridge = 0) {
  const A = a + over,
    B = c + over,
    n = 6,
    up = 0.28 * over + 0.12,
    lift = (t) => up * Math.pow(abs(t), 3);
  const rowsX = (z, sgn) => {
    for (let k = 0; k < n; k++) {
      const t0 = (k / n) * 2 - 1,
        t1 = ((k + 1) / n) * 2 - 1,
        P = (t, v) => [lerp(t * A, t * ridge, v), y + lift(t) * (1 - v) + h * Math.pow(v, 1.35), lerp(z, 0, v)];
      for (const [v0, v1] of [
        [0, 0.5],
        [0.5, 1],
      ]) {
        // prettier-ignore
        const q = [P(t0, v0), P(t1, v0), P(t1, v1), P(t0, v1)];
        sgn > 0 ? s.quad(q[0], q[1], q[2], q[3], t0 * A, v0 * B) : s.quad(q[1], q[0], q[3], q[2], t0 * A, v0 * B);
      }
    }
  };
  rowsX(B, 1);
  rowsX(-B, -1);
  for (const g of [-1, 1])
    for (let k = 0; k < n; k++) {
      const t0 = (k / n) * 2 - 1,
        t1 = ((k + 1) / n) * 2 - 1,
        P = (t, v) => [g * lerp(A, ridge, v), y + lift(t) * (1 - v) + h * Math.pow(v, 1.35), lerp(t * B, 0, v)];
      for (const [v0, v1] of [
        [0, 0.5],
        [0.5, 1],
      ]) {
        // prettier-ignore
        const q = [P(t0, v0), P(t1, v0), P(t1, v1), P(t0, v1)];
        g < 0 ? s.quad(q[0], q[1], q[2], q[3], t0 * B, v0 * A) : s.quad(q[1], q[0], q[3], q[2], t0 * B, v0 * A);
      }
    }
}
function riverPavilion(s, x, y, z, yaw, k = 1) {
  s.begin();
  s.at(x, y, z, yaw, () => {
    riverInk(s, R_STONE, 0.2).box(0, 0.12, 0, 1.9 * k, 0.16, 1.9 * k, 0.94);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) riverInk(s, R_TRUNK, 0.5).beam([a * 1.4 * k, 0.2, b * 1.4 * k], [a * 1.4 * k, 2.2 * k, b * 1.4 * k], 0.11 * k); // prettier-ignore
    riverInk(s, R_ROOF, 0.7, () => hipRoof(s, 1.5 * k, 1.5 * k, 2.15 * k, 1.5 * k, 0.8 * k));
    riverInk(s, R_GOLD, 0.9).lathe([[0.02, 3.5 * k], [0.16 * k, 3.75 * k], [0, 4.2 * k]], 7); // prettier-ignore
  });
}
function bridgeMesh(b) {
  const s = new Scenery(),
    l = b.l + 0.5,
    n = Math.round(l * 2.2);
  s.at(0, 0, 0, atan2(b.ux, b.uz), () => {
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      riverInk(s, R_WOOD, t).box((s.rnd() - 0.5) * 0.12, 0, (t * 2 - 1) * l, b.w * (0.98 + s.rnd() * 0.05), 0.055 + s.rnd() * 0.02, (l / n) * 0.9);
    }
    const m = max(3, Math.round(l / 1.7));
    for (const g of [-1, 1])
      for (let k = 0; k <= m; k++) {
        const t = k / m,
          z = (t * 2 - 1) * l;
        riverInk(s, R_STONE, t * 0.98 + 0.01).box(g * (b.w + 0.02), 0.36, z, 0.1, 0.42, 0.1);
        riverInk(s, R_GOLD, t * 0.98 + 0.01);
        s.at(g * (b.w + 0.02), 0.78, z, 0, () => s.lathe([[0.13, 0], [0.14, 0.1], [0, 0.22]], 6)); // prettier-ignore
        if (k < m) riverInk(s, R_WOOD, (k + 0.5) / m).box(g * (b.w + 0.02), 0.6, z + l / m, 0.045, 0.05, l / m - 0.1);
      }
  });
  return s.done(999);
}
// an iron ox that lies on a round stone and looks at the river; a golden line runs round the stone
function ironOx(s, o) {
  s.begin();
  s.at(o.x, 0, o.z, o.yaw, () => {
    riverInk(s, R_STONE, 0.3).lathe([[2.1, -0.1], [2.1, 0.22], [1.95, 0.34], [0, 0.36]], 20); // prettier-ignore
    riverInk(s, R_GOLD, 0.5).lathe([[2.75, 0.02], [2.75, 0.06], [2.5, 0.07], [2.5, 0.02]], 28); // prettier-ignore
    const iron = (sd) => riverInk(s, R_STONE, sd);
    s.at(0, 1.02, -0.1, 0, () => iron(0.4).lathe([[0, -1.25], [0.5, -1.12], [0.72, -0.5], [0.66, 0.2], [0.74, 0.7], [0.45, 1.12], [0, 1.2]], 12, null, 1, 0.92), PI / 2); // prettier-ignore
    for (const g of [-1, 1]) {
      iron(0.55).beam([g * 0.62, 0.5, 0.75], [g * 0.5, 0.45, 1.55], 0.2, 0.15, 7);
      iron(0.55).beam([g * 0.66, 0.52, -0.75], [g * 0.72, 0.45, 0.05], 0.27, 0.16, 7);
      riverInk(s, R_GOLD, 0.6).beam([g * 0.22, 1.95, 1.3], [g * 0.62, 2.2, 1.42], 0.1, 0.07, 6);
      riverInk(s, R_GOLD, 0.6).beam([g * 0.62, 2.2, 1.42], [g * 0.5, 2.62, 1.5], 0.07, 0.015, 6);
    }
    iron(0.45).beam([0, 1.3, 0.75], [0, 1.72, 1.35], 0.42, 0.33, 9);
    iron(0.5).beam([0, 1.78, 1.2], [0, 1.45, 2], 0.34, 0.2, 9);
    riverInk(s, R_GOLD, 0.4).beam([0, 1.36, 0.92], [0, 1.44, 1.03], 0.47, 0.47, 12);
  }, 0, 0, 1.12); // prettier-ignore
}
// A dam: two towers of stone, a wall of tree trunks between them, silver that runs over it. Behind it the river stands high
function damParts(d) {
  const s = new Scenery(),
    t = new Scenery(),
    w = d.w,
    h = 2.7;
  for (const g of [-1, 1]) {
    s.begin();
    riverInk(s, R_STONE, 0.2 + 0.1 * g).box(g * (w + 0.9), 1.4, 0, 1.15, 1.5, 1.7, 0.86);
    riverInk(s, R_STONE, 0.5 + 0.1 * g).box(g * (w + 0.9), 3.1, 0, 1.1, 0.2, 1.6, 1);
    riverInk(s, R_GOLD, 0.4).box(g * (w + 0.9), 3.36, 0, 0.94, 0.08, 1.4, 1);
    riverInk(s, R_ROOF, 0.6, () => s.at(g * (w + 0.9), 0, 0, 0, () => hipRoof(s, 0.75, 1.1, 4.7, 0.9, 0.5, 0.3)));
    for (const [a, b] of [[-0.6, -0.9], [0.6, -0.9], [-0.6, 0.9], [0.6, 0.9]]) riverInk(s, R_TRUNK, 0.5).beam([g * (w + 0.9) + a, 3.4, b], [g * (w + 0.9) + a, 4.8, b], 0.09); // prettier-ignore
  }
  // trunks stand side by side and lean against the river; now and then one is missing
  const n = Math.round(w / 0.21);
  for (let k = 0; k <= n; k++) {
    const x = lerp(-w, w, k / n);
    t.begin();
    riverInk(t, R_WOOD, (k + 0.5) / (n + 2)).beam([x, -0.4, 0.75], [x + (t.rnd() - 0.5) * 0.12, h * (0.86 + 0.16 * t.rnd()), -0.1], 0.21, 0.19, 6);
  }
  for (const y of [0.9, 2]) riverInk(t, R_TRUNK, 0.5).beam([-w - 0.2, y, 0.95 - y * 0.3], [w + 0.2, y, 0.95 - y * 0.3], 0.13, 0.13, 6);
  // the silver that runs over it in broad tongues
  const f = new Scenery();
  for (const [a, b] of [
    [-0.78, -0.42],
    [-0.24, 0.3],
    [0.46, 0.84],
  ]) {
    // prettier-ignore
    f.begin();
    const rows = [[h + 0.02, -1.6], [h + 0.2, -0.5], [h + 0.12, 0.25], [h * 0.8, 0.85], [h * 0.4, 1.2], [0, 1.45], [0, 2.6]]; // prettier-ignore
    riverInk(f, R_FALL, a * 0.4 + 0.5);
    const id = rows.map(([y, z], j) => {
      const o = [],
        q = rows[min(j + 1, rows.length - 1)],
        r = rows[max(0, j - 1)],
        l = hypot(q[0] - r[0], q[1] - r[1]);
      for (let k = 0; k <= 5; k++) {
        const e = (k / 5) * 2 - 1,
          x = lerp(a, b, k / 5) * w * (1 + (j > 4 ? 0.08 : 0));
        o.push(f.vert(x, y - 0.12 * e * e, z, e * 0.35, (q[1] - r[1]) / l, (r[0] - q[0]) / l, x, j * 0.8));
      }
      return o;
    });
    for (let j = 0; j + 1 < id.length; j++)
      for (let k = 0; k < 5; k++) f.o.i.push(id[j + 1][k], id[j + 1][k + 1], id[j][k + 1], id[j + 1][k], id[j][k + 1], id[j][k]);
  }
  return { towers: s.done(999), trunks: t.done(999), falls: f.done(999) };
}
// the wave that comes down when they break: 1 m wide, stretched by uAni.w; it leans over its foot
function floodWave() {
  const s = new Scenery(),
    rows = [[-9, 0], [-6.5, 0.5], [-4, 1.35], [-2, 2.3], [-0.6, 2.95], [0.5, 3.1], [1.25, 2.7], [1.35, 2.1], [0.75, 1.5], [0.5, 0.9], [0.9, 0.3], [1.9, 0]], // prettier-ignore
    n = 44;
  riverInk(s, R_FALL, 0.5);
  const id = rows.map(([z, y], j) => {
    const q = rows[min(j + 1, rows.length - 1)],
      r = rows[max(0, j - 1)],
      l = hypot(q[0] - r[0], q[1] - r[1]),
      o = [];
    for (let k = 0; k <= n; k++) {
      const x = (k / n) * 2 - 1,
        high = Math.pow(max(0, 1 - x * x), 0.35) * (0.9 + 0.1 * sin(x * 5.3) + 0.06 * sin(x * 11 + 1));
      o.push(s.vert(x, y * high, z - 3.2 * x * x + 0.7 * sin(x * 6.1), x * 0.4, (q[0] - r[0]) / l, (r[1] - q[1]) / l, x * 9, -j * 0.9));
    }
    return o;
  });
  for (let j = 0; j + 1 < id.length; j++)
    for (let k = 0; k < n; k++) s.o.i.push(id[j][k], id[j + 1][k], id[j + 1][k + 1], id[j][k], id[j + 1][k + 1], id[j][k + 1]);
  return s.done(999);
}
const rr2 = (q, a, b) => a + (b - a) * q();
function riverScene() {
  const s = new Scenery(),
    q = s.rnd,
    H = HALF;
  // pines beside the painted hills: these are real
  for (const h of hills) {
    const n = 2 + ((q() * h.r * 0.5) | 0);
    for (let k = 0; k < n; k++) {
      const a = q() * TAU,
        d = h.r * (1.15 + 0.35 * q()),
        x = h.x + cos(a) * d * 1.1,
        z = h.z + sin(a) * d * 0.9;
      if (silver.at(x, z) < -1 && max(abs(x), abs(z)) < H - 1 && sin(a) < 0.55) pine(s, x, 0, z, 0.8 + q() * 0.7);
    }
  }
  for (const [x, z, , yaw, k] of places.river.roofs) riverPavilion(s, x, 0, z, yaw, k);
  for (const o of silver.oxen) ironOx(s, o);
  // stones along the banks and in the shallow silver, in groups of three to six
  for (const r of silver.streams)
    for (let k = 4; k + 3 < r.pts.length; k += 5 + ((q() * 6) | 0)) {
      const g = q() < 0.5 ? -1 : 1,
        [x0, z0] = r.pts[k],
        [x1, z1] = r.pts[k + 1],
        l = hypot(x1 - x0, z1 - z0),
        off = g * (r.w + rr2(q, -0.8, 1.6));
      const X = x0 - ((z1 - z0) / l) * off,
        Z = z0 + ((x1 - x0) / l) * off;
      if (max(abs(X), abs(Z)) > H - 1 || silver.bridges.some((b) => hypot(b.x - X, b.z - Z) < b.l + 1)) continue;
      s.begin();
      for (let j = 0, n = 3 + ((q() * 4) | 0); j < n; j++) {
        const m = (0.75 - j * 0.09) * (0.6 + 0.8 * q()),
          a = q() * 9;
        s.at(X + (q() - 0.5) * 2.6, -0.12 * m, Z + (q() - 0.5) * 2.2, a, () => riverInk(s, R_STONE, q()).lathe([[m, 0], [m * 0.96, 0.3 * m], [m * 0.6, 0.62 * m], [0, 0.72 * m]], 8, (t) => 1 + 0.16 * sin(t * 2 + a) + 0.1 * sin(t * 3 + a * 2), 1.15, 0.85)); // prettier-ignore
      }
    }
  reeds(s);
  lotus(s);
  // where the rivers come into the place they fall over a step of rock
  for (const n of [0, 1, 3, 4]) {
    const p = silver.streams[n].pts,
      w = silver.streams[n].w;
    let k = 0;
    while (max(abs(p[k][0]), abs(p[k][1])) > H + 1.5) k++;
    const [x, z] = p[k],
      yaw = atan2(p[k + 1][0] - x, p[k + 1][1] - z);
    s.begin();
    s.at(x, 0, z, yaw, () => {
      riverInk(s, R_FALL, 0.3);
      const rows = [[6.4, -7], [6.5, -2.4], [6.2, -1.2], [4.6, -0.5], [2.2, -0.1], [0, 0.2], [0, 1.4]], // prettier-ignore
        id = rows.map(([y, d], j) => {
          const a = rows[min(j + 1, 6)],
            b = rows[max(0, j - 1)],
            l = hypot(a[0] - b[0], a[1] - b[1]),
            o = [];
          for (let i = 0; i <= 8; i++) o.push(s.vert(((i / 4 - 1) * w * (0.9 + 0.03 * j)), y, d + 0.25 * sin(i * 2.3), 0, (a[1] - b[1]) / l, (b[0] - a[0]) / l, (i / 4 - 1) * w, (6.5 - y) * 1.1 + d * 0.3)); // prettier-ignore
          return o;
        });
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 8; i++) s.o.i.push(id[j + 1][i], id[j + 1][i + 1], id[j][i + 1], id[j + 1][i], id[j][i + 1], id[j][i]);
    });
  }
  return s.done();
}
const riverVert = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aU;uniform mat4 uVP;uniform vec4 uAt,uAni;uniform float uT;out vec3 vP,vN;out vec2 vS;flat out vec2 vM;
void main(){vec3 p=aP,n=aN;float k=fract(sin(aU.w*917.3)*437.5);
 // a bridge falls plank by plank, and comes back from both banks. uAni.x = seconds since it broke (0 whole), uAni.y = 0 to 1 back again
 if(uAni.x>0.){float t=max(0.,uAni.x-k*.35);p.y+=t*1.5-t*t*7.;p.xz+=(vec2(k,fract(k*7.))-.5)*t*3.;float b=clamp((uAni.y*1.25-(1.-abs(aU.w*2.-1.)))*5.,0.,1.);p=mix(p,aP+vec3(0,sin(b*3.14)*.8,0),b);if(b<=0.&&p.y<-.4)p.y=-9.;}
 if(uAni.w>0.)p.x*=uAni.w;
 if(aU.z>10.5&&aU.z<11.5)p.x+=(sin(uT*1.7+aP.x*.35+aP.z*.2)*.16+.10)*max(p.y,0.)*max(p.y,0.)*.6;
 p.y+=uAni.z;p.xz=vec2(p.x*uAt.w+p.z*uAt.z,-p.x*uAt.z+p.z*uAt.w);n.xz=vec2(n.x*uAt.w+n.z*uAt.z,-n.x*uAt.z+n.z*uAt.w);p.xz+=uAt.xy;vP=p;vN=n;vS=aU.xy;vM=aU.zw;gl_Position=uVP*vec4(p,1);}`;
const riverFrag = `${smoothGlsl}in vec3 vP,vN;in vec2 vS;flat in vec2 vM;out vec4 o;
void main(){vec3 P=vP,N=normalize(vN);int m=int(vM.x+.5);float s=fract(vM.y),g,sh=mix(1.,shad(P,N),uShK),lit=dot(N,uSun)*.5+.5,ink=0.,key=.5;vec4 a=texture(uDet,vec2(P.x+P.y*.6,P.z)/6.),b=texture(uDet,P.xz/27.+.3);vec3 c;
 if(m==1){float gr=texture(uDet,vec2(vS.x*.05+s*5.,vS.y*.55+s*3.)).b;c=mix(vec3(.62,.44,.24),vec3(.74,.56,.34),fract(s*37.3));ink=smoothstep(.5,.7,gr)*.35+(1.-lit)*.4;key=.70+.16*step(.5,fract(s*23.));}
 else if(m==2){c=vec3(.74,.74,.66);ink=(1.-lit)*.6+smoothstep(.6,.7,a.b)*.2;key=1.1;}
 else if(m==3){// a pad of needles, painted like the hills: blue below, malachite where the light falls, the needles as strokes from its middle outwards, a rim of gold
  float fan=abs(fract(atan(N.x,N.z)*3.4+s*5.+(a.r-.5)*.9)-.5)*2.,up=N.y+(a.b-.5)*.35,d=smoothstep(.25,.85,up*.7+lit*.35);c=mix(vec3(.05,.22,.36),mix(vec3(.08,.42,.34),vec3(.20,.56,.34),s),d);
  c=mix(c,vec3(.60,.72,.36),smoothstep(.62,.80,fan*.5+up*.45)*step(.35,up)*.75);c=mix(c,vec3(.80,.64,.30),smoothstep(.22,.06,abs(N.y-.16))*.65);ink=(1.-lit)*.25+.75*smoothstep(.30,.05,fan)*smoothstep(1.02,.80,N.y);key=.62+.6*s;}
 else if(m==4){c=vec3(.30,.20,.13);ink=.3;key=.9;}
 else if(m==5){float t=abs(fract(vS.x*2.6)-.5);c=mix(vec3(.07,.32,.55),vec3(.10,.44,.60),a.b);ink=smoothstep(.36,.46,t)*.7+(1.-lit)*.5;if(vS.y<.16)c=vec3(.86,.66,.26);key=1.25;}
 else if(m==6){c=uPap*1.05;ink=(1.-lit)*.4;key=.8;}
 else if(m==7){float y=vS.y;c=mix(vec3(.08,.26,.42),vec3(.13,.46,.46),smoothstep(.2,.7,y));if(abs(y-.55)<.09||y>.92)c=vec3(.95,.72,.25);ink=(1.-lit)*.5;key=1.7;}
 else if(m==8){c=vec3(.93,.70,.26)*(.8+.4*lit);key=1.4;}
 else if(m==10){ // silver that falls: smooth cords, bright where they bend over the edge
  float n1=sm(vec2(vS.x*.55+s*9.,vS.y*.22-uT*1.1)),n2=sm(vec2(vS.x*2.1+s*5.,vS.y*.16-uT*1.5)),bd=clamp(n1*.5+n2*.75-.1,0.,1.),y=vS.x*1.9+s*7.+.18*sin(vS.y*.8+s*9.),id=floor(y),j=hs(vec2(id,s*31.)),
   on=smoothstep(.34,.85,sm(vec2(vS.y*.20-uT*(1.2+.5*j)+j*37.,id*3.1))),w1=length(vec2(dFdx(y),dFdy(y))),ln=(1.-smoothstep(.13*on,.13*on+w1*1.3,abs(y-id-.5-(j-.5)*.4)))*smoothstep(0.,.15,on)*.85;
  float wave=step(abs(s-.5),.01),lip=mix(smoothstep(.70,.93,N.y)*(1.-smoothstep(.96,1.,N.y))*smoothstep(.35,.6,n2),1.-smoothstep(.02+.16*n2,.10+.22*n2,abs(vS.y+4.3+(n1-.5)*.7)),wave);
  vec3 deep=mix(vec3(.155,.205,.245),vec3(.010,.032,.055),uNit),mid=mix(vec3(.46,.53,.55),vec3(.09,.18,.23),uNit),sky=mix(mix(uPap,vec3(.90,.95,.97),.7)+.04,vec3(.62,.76,.80),uNit);
  c=mix(deep,mid,bd*.75+.25*lit*smoothstep(-.1,.8,N.y));c=mix(c,sky,max(ln,lip));ink=0.;key=.95+.2*step(.5,lip);}
 else if(m==11){c=mix(vec3(.16,.34,.24),vec3(.52,.56,.28),smoothstep(.2,1.,vS.y));if(s>.7&&vS.y>.8)c=vec3(.42,.24,.13);ink=.12+(1.-vS.y)*.4;key=.42;}
 else if(m==12){c=s<.5?uPap*1.12:s<.8?vec3(.10,.11,.13):vec3(.72,.42,.16);ink=(1.-lit)*.18*step(s,.5);key=1.75;}
 else if(m==13){if(vS.y<.5){float an=abs(fract(s*7.+atan(N.x,N.z)*2.)-.5);c=mix(vec3(.10,.42,.36),vec3(.30,.60,.40),vS.x*.8+.3*a.b);c=mix(c,vec3(.86,.68,.32),step(.86,vS.x));ink=.45*smoothstep(.10,.03,an);key=.6+.3*s;}else{c=mix(vec3(.97,.90,.82),vec3(.90,.52,.52),smoothstep(.35,1.,vS.x));ink=(1.-lit)*.2;key=1.5+.3*s;}}
 else {c=mix(vec3(.93,.90,.80),uPap,.2);ink=(1.-lit)*.35+smoothstep(.44,.49,abs(fract(vS.y*1.6)-.5))*.35;key=1.3;}
 c=mix(c,c*mix(uLite,vec3(1),.35)*1.15,uNit*.8);c=inkOn(c,ink+(1.-sh)*.26);c+=fire(P,N,1.)*(.35+.4*b.r);
 float f=mist(P);if(max(abs(P.x),abs(P.z))>uHalf)f*=exp(-max(P.y-1.,0.)*.16);
 o=vec4(mix(c,uPap,f),key*(1.-f));}`;
const riverShow = { scene: null, bridges: [], jar: null, boat: null, dams: [], wave: null };
places.river.mesh = () => {
  riverMaps();
  if (!riverPic.p) {
    riverPic.p = prog(riverVert, LIT + riverFrag);
    riverPic.shadow = prog(riverVert, `void main(){}`);
    const j = new Scenery();
    riverInk(j, R_JAR, 0.3).lathe([[0.28, -0.3], [0.5, 0], [0.62, 0.45], [0.5, 0.8], [0.28, 0.95], [0.34, 1.05], [0, 1.06]], 12); // prettier-ignore
    riverInk(j, R_CLOTH, 0.6).lathe([[0.36, 1.04], [0.2, 1.22], [0, 1.26]], 8); // prettier-ignore
    riverShow.jar = j.done(999);
    // a river boat, 6 m long: the water stands at 0, the boards one walks on lie well above it
    const b = new Scenery(),
      L = 3,
      rib = (z) => 1.02 * sqrt(max(0, 1 - (z / L) ** 2)) + 0.05,
      rim = (z) => 0.5 + 0.5 * (z / L) ** 4,
      low = (z) => -0.22 + 0.42 * (z / L) ** 4,
      board = (z) => max(0.24, low(z) + 0.05);
    for (let k = 0; k < 12; k++) {
      const z0 = -L + k * (L / 6),
        z1 = z0 + L / 6;
      for (const g of [-1, 1]) {
        const side = (y, w, from, to, seed) => {
          riverInk(b, R_WOOD, seed);
          const q = [[g * rib(z0) * w[0], from(z0), z0], [g * rib(z1) * w[0], from(z1), z1], [g * rib(z1) * w[1], to(z1), z1], [g * rib(z0) * w[1], to(z0), z0]]; // prettier-ignore
          g * y < 0 ? b.quad(...q) : b.quad(q[1], q[0], q[3], q[2]);
        };
        const mid = (z) => (low(z) + rim(z)) / 2;
        side(1, [0.62, 0.9], low, mid, 0.2 + k * 0.03); // two rows of planks outside
        side(1, [0.9, 1], mid, rim, 0.55 + k * 0.03);
        side(-1, [0.8, 0.94], board, rim, 0.35 + k * 0.02); // and the inside
        riverInk(b, R_TRUNK, 0.3);
        b.beam([g * rib(z0) * 0.98, rim(z0) + 0.02, z0], [g * rib(z1) * 0.98, rim(z1) + 0.02, z1], 0.055, 0.055, 5); // the rail
      }
      riverInk(b, R_WOOD, 0.1 + ((k * 7) % 5) * 0.12);
      b.quad([-rib(z0) * 0.86, board(z0), z0], [-rib(z1) * 0.86, board(z1), z1], [rib(z1) * 0.86, board(z1), z1], [rib(z0) * 0.86, board(z0), z0]);
    }
    riverInk(b, R_WOOD, 0.8).box(0, 0.44, 1.75, 0.8, 0.035, 0.16); // a bench
    // a woven roof over the middle, on its hoops
    for (let k = 0; k < 8; k++) {
      const P = (t, z) => [cos(PI * (1 - t)) * 0.98, 0.5 + sin(PI * t) * 0.95, z];
      riverInk(b, R_CLOTH, 0.8);
      b.quad(P(k / 8, 0.95), P((k + 1) / 8, 0.95), P((k + 1) / 8, -1.25), P(k / 8, -1.25), 0, k * 0.4);
      riverInk(b, R_TRUNK, 0.5);
      for (const z of [0.95, -0.15, -1.25]) b.beam(P(k / 8, z), P((k + 1) / 8, z), 0.045, 0.045, 5);
    }
    // the oar at the stern, a bent pole at the bow with the lamp on a cord
    riverInk(b, R_TRUNK, 0.4).beam([0.1, 0.62, -2.1], [0.75, 1.25, -1.35], 0.045).beam([0.1, 0.62, -2.1], [-0.5, 0.05, -3.3], 0.045); // prettier-ignore
    riverInk(b, R_TRUNK, 0.6).beam([0, 0.6, 2.55], [0, 1.95, 2.5], 0.05).beam([0, 1.95, 2.5], [0, 2.05, 1.95], 0.035).beam([0, 2.05, 1.95], [0, 1.78, 1.95], 0.012); // prettier-ignore
    riverInk(b, R_GOLD, 0.4, () => b.at(0, 1.3, 1.95, 0, () => b.lathe([[0.05, 0], [0.18, 0.12], [0.18, 0.34], [0.05, 0.46], [0, 0.5]], 8))); // prettier-ignore
    // the rope to a post on the bank, which is always on this side
    riverInk(b, R_TRUNK, 0.7).beam([2.15, -0.5, 1.5], [2.12, 0.85, 1.5], 0.1, 0.085, 7);
    for (let k = 0; k < 5; k++) {
      const R1 = (t) => [lerp(0.25, 2.1, t), lerp(0.82, 0.68, t) - 0.35 * sin(PI * t), lerp(2.72, 1.5, t)];
      riverInk(b, R_CLOTH, 0.3).beam(R1(k / 5), R1((k + 1) / 5), 0.028, 0.028, 4);
    }
    riverShow.boat = b.done(999);
  }
  if (!riverShow.wave) {
    riverShow.wave = floodWave();
    riverShow.dams = silver.dams.map(damParts);
  }
  buildBoards();
  riverShow.scene?.free();
  riverShow.bridges.forEach((b) => b.free());
  riverShow.scene = riverScene();
  riverShow.bridges = silver.bridges.map(bridgeMesh);
  const m = new Mesh(),
    a = HALF + 34;
  m.quad([-a, 0, a], [a, 0, a], [a, 0, -a], [-a, 0, -a], 0);
  return m.done();
};
function drawRiver(p, vp) {
  const still = [0, 0, 0, 1],
    none = [0, 0, 0, 0];
  p.use({ uAt: still, uAni: none });
  riverShow.scene.draw(vp);
  drawCranes(vp);
  silver.bridges.forEach((b, k) => {
    if (!ballSeen(vp, b.x, 0, b.z, b.l + 2)) return;
    p.use({ uAt: [b.x, b.z, 0, 1], uAni: [b.up ? 0 : max(0.01, clk - b.broke), clamp(1 - b.t / 2.5, 0, 1), 0, 0] });
    riverShow.bridges[k].draw();
  });
  silver.dams.forEach((d, k) => {
    if (!ballSeen(vp, d.x, 2, d.z, 12)) return;
    const uAt = [d.x, d.z, d.tx, d.tz],
      m = riverShow.dams[k];
    p.use({ uAt, uAni: none });
    m.towers.draw();
    p.use({ uAt, uAni: [0, 0, -1.1 * d.open, 0] });
    if (!deluge.gone && deluge.t < 2) m.falls.draw();
    p.use({ uAt, uAni: [deluge.gone ? max(0.01, clk - deluge.broke) : 0, 0, -1.5 * d.open, 0] });
    if (!deluge.gone || clk - deluge.broke < 4) m.trunks.draw();
  });
  // the wave, on both rivers
  if (deluge.t > deluge.wait && deluge.front < HALF + 10)
    for (const d of silver.dams) {
      const q = silver.streams[d.n].pts;
      let k = 1;
      while (k + 2 < q.length && q[k][1] < deluge.front) k++;
      const l = hypot(q[k + 1][0] - q[k - 1][0], q[k + 1][1] - q[k - 1][1]);
      if (!ballSeen(vp, q[k][0], 1, q[k][1], 14)) continue;
      const wide = silver.streams[d.n].w + DAM.up * 0.9;
      p.use({
        uAt: [q[k][0], deluge.front, (q[k + 1][0] - q[k - 1][0]) / l, (q[k + 1][1] - q[k - 1][1]) / l],
        uAni: [0, 0, 0.1 * sin(clk * 9), wide],
      });
      riverShow.wave.draw();
    }
  for (const d of drifting) {
    if (!ballSeen(vp, d.x, 0, d.z, 4)) continue;
    p.use({ uAt: [d.x, d.z, sin(d.a), cos(d.a)], uAni: [0, 0, d.kind === 'jar' ? (d.y || 0) - 0.18 + 0.06 * sin(clk * 1.7 + d.sd * 9) : 0.035 * sin(clk * 1.3 + d.sd * 9), 0] });
    (d.kind === 'jar' ? riverShow.jar : riverShow.boat).draw();
  }
}
on('bridge', (b) => (b.broke = clk));
on('dam', (d) => d.at === 'breaks' && (deluge.broke = clk));
on('drawShadow', (SM) => {
  if (place.id !== 'river') return;
  riverPic.shadow.use({ uVP: SM });
  drawRiver(riverPic.shadow, SM);
});
on('drawShadow', () => place.id === 'river' && riverWaves(), 99); // last: it leaves the shadow map
on('drawSolid', (C) => {
  if (place.id !== 'river') return;
  riverPic.p.use(C);
  gl.disable(gl.CULL_FACE);
  drawRiver(riverPic.p, C.uVP);
  gl.enable(gl.CULL_FACE);
});
on('lights', () => {
  if (place.id === 'river') for (const d of drifting) if (d.kind === 'boat') light(d.x + sin(d.a) * 2, d.z + cos(d.a) * 2, 6, 1.6, 1.9, 0.9, 0.25, 0.3);
});
