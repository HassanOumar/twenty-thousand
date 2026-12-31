// ───────── drawing
const cv = $('#c'),
  gl = keeping(cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })); // look/chip.js
if (!gl || !gl.getExtension('EXT_color_buffer_float')) {
  $('#err').style.display = 'flex';
  $('#err').textContent = 'This game needs a browser with WebGL 2.';
  throw new Error('no webgl2');
}
// Every shader knows the size of the place. uHalf: half its width. uWin: the part of the ground that the light and shade maps cover
// (middle x, middle z, half its width; the whole place if it is small, else a window that follows the camera).
// uFlat, uEdge, uWash, uDry, uLineW, uRim, uGrain, uSheet: the painting technique of the place (look/style.js).
// am(p): where a point of the ground is in the light and shade maps. gm(p): where it is in maps of the whole place (decals).
const V = `#version 300 es
precision highp float;precision highp int;uniform float uHalf;uniform vec3 uWin;uniform float uFlat,uEdge,uWash,uDry,uLineW,uRim,uGrain;uniform int uSheet;
vec2 am(vec2 p){return (p-uWin.xy)/(2.*uWin.z)+.5;}vec2 gm(vec2 p){return p/(2.*uHalf)+.5;}
`;
const mapWin = [0, 0, 64];
// The technique of the place (look/style.js sets it). Every shader that names one of these gets it by itself (see `prog`).
const styleU = {
  uFlat: 0,
  uEdge: 0,
  uWash: 1,
  uDry: 1,
  uLineW: 1,
  uRim: 1,
  uGrain: 1,
  uSheet: 0,
  uDark: 0,
  uSnow: 0,
  uShards: 1,
  uRest: 0.92,
  uClay: new Float32Array([0.765, 0.555, 0.42]),
  uShard: new Float32Array([0.63, 0.38, 0.27]), // soldiers/remains.js
  uRobes: 0,
  uRobe: new Float32Array(9),
};
const LIT = `uniform sampler2D uLM,uLD,uOcc,uDet,uDec,uEmb;uniform highp sampler2DShadow uSh;uniform mat4 uSM;uniform vec3 uSun,uPap,uInk,uLite,uTint,uEye;uniform float uT,uFogD,uNit,uFire,uShK;uniform vec3 uHero;
float shad(vec3 P,vec3 N){P.xz+=(texture(uDet,P.xz*vec2(.23,.31)).rb-.5)*.5;vec3 q=(uSM*vec4(P+N*.08+uSun*.04,1.)).xyz*.5+.5;if(any(lessThan(q,vec3(0)))||any(greaterThan(q,vec3(1))))return 1.;float t=1./2048.;
 return (texture(uSh,q)*2.+texture(uSh,q+vec3(t*1.5,t*.6,0))+texture(uSh,q+vec3(-t*.6,t*1.5,0))+texture(uSh,q+vec3(-t*1.5,-t*.6,0))+texture(uSh,q+vec3(t*.6,-t*1.5,0)))/6.;}
float shad1(vec3 P,vec3 N){vec3 q=(uSM*vec4(P+N*.08+uSun*.04,1.)).xyz*.5+.5;if(any(lessThan(q,vec3(0)))||any(greaterThan(q,vec3(1))))return 1.;return texture(uSh,q);}
// the bare sheet. g = grain, 0 to 1. Kinds: 0 paper with fibres, 1 silk, 2 smooth cut paper, 3 wood print, 4 black lacquer with gold dust
vec3 sheet(vec2 p,out float g){vec4 a=texture(uDet,p/7.),b=texture(uDet,p/53.+.3);g=a.b*.65+a.r*.35;
 if(uSheet==1){vec2 q=p*5.5;float wv=.5+.25*(sin(q.x*6.283)+sin(q.y*6.283))*(1.-smoothstep(.12,.45,max(fwidth(q.x),fwidth(q.y))));g=mix(g,wv,.25);return uPap*(1.+((wv-.5)*.05+(a.b-.5)*.05)*uGrain+(b.a-.5)*.15);}
 if(uSheet==2)return uPap*(1.+(a.b-.5)*.09*uGrain+(b.a-.5)*.04);
 if(uSheet==3){float r=texture(uDet,vec2(p.x/31.,p.y/3.1)+b.a*.05).b*.6+texture(uDet,vec2(p.x/90.,p.y/9.)).r*.4;g=mix(g,r,.7);return uPap*(1.+(r-.5)*.17*uGrain+(b.a-.5)*.07);}
 if(uSheet==4){float s=smoothstep(.74,.80,texture(uDet,p/2.3).b)*smoothstep(.45,.7,b.r+(a.b-.5)*.3);return uPap*(1.+(b.a-.5)*.5)+uLite*s*.55*uGrain;}
 return uPap*(1.+(a.b-.5)*.09*uGrain+(b.a-.5)*.13);}
// the colour that has soaked into it: a wash that settles in the grain, or flat shapes with a cut edge
vec3 soaked(vec4 s,vec3 c,float g){float k=clamp(s.a*(.30+1.42*g),0.,1.),w=max(fwidth(s.a),.02);vec3 q=s.rgb/max(s.a,.02);float soot=uEdge*step(max(q.r,q.b),.30);k=mix(k,smoothstep(.42-w,.42+w,s.a),uEdge);q=mix(q,c*mix(vec3(1.),uTint*uTint,.42),soot*(1.-uNit));k*=1.-.66*soot*uNit;q*=1.-.20*smoothstep(.55,1.,k)*uWash*(1.-uEdge);
 return mix(mix(c,mix(c*q,q,uEdge*.8),k*.95),mix(c,q*(.5+.55*g),k*.75),uNit);}
vec3 soak(vec2 p,float lod,vec3 c,float g){return soaked(textureLod(uDec,gm(p),lod),c,g);}
vec3 paper(vec2 p,float lod,out float g){vec3 c=sheet(p,g);return soak(p,lod,c,g);}
// a wash of ink; flat techniques know only three tones of it
vec3 inkOn(vec3 b,float d){float k=1.-exp(-max(d,0.)*2.4);if(uFlat>0.){float q=k*3.+.5,s=floor(q),w=max(fwidth(q),1e-4);k=mix(k,(s-1.+clamp((q-s)/w,0.,1.))/3.,uFlat);}return mix(b,uInk,clamp(k,0.,1.));}
// firelight, as thin gold paint
vec3 fire(vec3 P,vec3 N,float lod){vec2 u=am(P.xz),oo=max(abs(P.xz-uWin.xy)-uWin.z,0.);vec3 l=textureLod(uLM,u,lod).rgb*exp(-max(oo.x,oo.y)*.22);l/=1.+max(l.r,max(l.g,l.b))*.55;vec4 e=textureLod(uLD,u,lod);vec2 d=e.xy/(e.z+1e-3);
 float k=clamp(length(d),0.,1.);vec3 L=normalize(vec3(d.x,.5+.6*(1.-k),d.y));return l*mix(.6,clamp(dot(N,L)*.95+.15,0.,1.2),k)*uFire;}
// air between near and far: banks of mist that lie still on the sheet, and blank paper beyond the edge of the place
float mist(vec3 P){float d=length(P-uEye)/uFogD,m=texture(uDet,P.xz/61.+vec2(uT*.0011,0.)).a,f=1.-exp(-pow(max(d-.80-.35*(m-.5),0.)*1.75,1.4));vec2 o=max(abs(P.xz)-uHalf-1.,0.);return clamp(max(f,1.-exp(-max(o.x,o.y)*.09)),0.,1.);}
// how much the painter cares for this place: 1 round the hero, 0 far from him
float care(vec2 p){return 1.-smoothstep(.20,.62,length(p-uHero.xz)/uFogD);}`;
// The browser builds programs side by side, as long as nobody asks for one: each question waits for the answer. So `prog` only gives the order, and the
// questions come later, in `settle` or when one is used for the first time. One after the other they take three times as long.
// They still share the cores of the processor. So those that the title does not need are ordered only when it stands (`later`).
const building = [];
const canAsk = gl.getExtension('KHR_parallel_shader_compile'); // then `done()` tells without waiting
// In each picture one program that is there is asked for its places, and two of the later ones are ordered; a large one only when nothing else is being built,
// or the picture stands still for seconds. True when none is left.
function settle() {
  frameNo++;
  const k = building.findIndex((b) => b.done());
  if (k >= 0) building.splice(k, 1)[0].ready();
  const now = building.filter((b) => b.ordered() && !b.done());
  for (const b of building.filter((q) => !q.ordered()).sort((a, b) => a.turn - b.turn).slice(0, 2)) {
    if (now.length && (b.large || now.some((q) => q.large))) break;
    b.order();
    now.push(b);
  }
  return !building.length;
}
// A picture of the battle waits for no program (`live`, set by `draw`): what it is for stays away until it is there. What is painted once and kept does wait.
let live = false,
  frameNo = 0, // counts them
  unseen = false, // the program in use is not there yet
  missing = null; // while a picture is rehearsed: the programs that are not there
if (hasScreen)
  for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'blitFramebuffer']) {
    const paint = gl[name].bind(gl);
    gl[name] = (...a) => {
      if (!missing && (!unseen || name === 'blitFramebuffer')) paint(...a);
    };
  }
// Goes through f, a picture, without painting: so every program that it uses is ordered. Returns those that are not there yet.
function rehearse(f) {
  missing = new Set();
  safely(f);
  const list = [...missing];
  missing = null;
  unseen = false;
  return list;
}
// done(): it can be used without waiting; ready(): from now on it can, and this may wait.
// more.until: another program that paints the same until this one is there. more.later: see above; 2, 3 …: after all others, in this order.
function prog(vs, fs, { until = null, later = prog.later } = {}) {
  let p = null,
    parts = null,
    u = null, // name -> [place, type]
    missed = -1, // the picture in which it was not there. It is not used in the rest of it either: half of what it has to know was told to nobody
    shared;
  const order = () => {
    if (p) return;
    p = gl.createProgram();
    parts = [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ].map(([t, s]) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, V + s);
      gl.compileShader(o);
      gl.attachShader(p, o);
      return [o, s];
    });
    gl.linkProgram(p);
  };
  const ready = () => {
    if (u) return;
    order();
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      for (const [o, s] of parts) if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) + s.slice(0, 200));
      throw new Error(gl.getProgramInfoLog(p));
    }
    for (const [o] of parts) gl.deleteShader(o); // the program keeps what it needs of them
    u = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const a = gl.getActiveUniform(p, i);
      u[a.name.replace('[0]', '')] = [gl.getUniformLocation(p, a.name), a.type];
    }
    shared = Object.keys(styleU).filter((k) => u[k]);
  };
  const set = ([at, type], x) => {
    if (type === gl.FLOAT) gl.uniform1f(at, x);
    else if (type === gl.FLOAT_VEC2) gl.uniform2fv(at, x);
    else if (type === gl.FLOAT_VEC3) gl.uniform3fv(at, x);
    else if (type === gl.FLOAT_VEC4) gl.uniform4fv(at, x);
    else if (type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(at, false, x);
    else gl.uniform1i(at, x);
  };
  const o = {
    order,
    ready,
    large: vs.length + fs.length > 3e4,
    turn: +later, // the lowest number comes first
    ordered: () => !!p,
    hurry: () => (o.turn = 0), // the next of the later ones
    get p() {
      order();
      return p;
    },
    done: () => !!u || (!!p && (!canAsk || gl.getProgramParameter(p, canAsk.COMPLETION_STATUS_KHR))),
    use(v) {
      if (!u) {
        if ((live || missing) && ((live && missed === frameNo) || !o.done())) {
          missed = frameNo;
          if (!until || !later) order(); // who has somebody to stand in waits for his turn in `settle`
          if (until) return until.use(v);
          if (missing) missing.add(o);
          unseen = true;
          return;
        }
        ready();
      }
      unseen = false;
      gl.useProgram(p);
      for (const k of shared) set(u[k], styleU[k]);
      if (u.uHalf) gl.uniform1f(u.uHalf[0], HALF);
      if (u.uWin) gl.uniform3fv(u.uWin[0], mapWin);
      for (const k in v) if (u[k]) set(u[k], v[k]);
    },
  };
  building.push(o);
  if (!later) order();
  return o;
}
prog.later = false;
const QUAD = `out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const NOI = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p,float q){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h2(mod(i,q)),h2(mod(i+vec2(1,0),q)),f.x),mix(h2(mod(i+vec2(0,1),q)),h2(mod(i+vec2(1),q)),f.x),f.y);}`;
const pDet = prog(
  QUAD,
  NOI +
    `in vec2 uv;out vec4 o;float fb(vec2 p,float q){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*vn(p,q);p*=2.;q*=2.;a*=.52;}return s;}
 float cr(vec2 p,float q){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=mod(i+g,q);vec2 r=g+vec2(h2(c),h2(c+7.7))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
 void main(){float a=fb(uv*8.,8.),w=fb(uv*16.+3.,16.);float c=cr(uv*9.+w*.35-.17,9.),c2=cr(uv*31.,31.);float peb=smoothstep(.5,.05,c2)*0.+smoothstep(.0,.35,c2);o=vec4(a*.75+peb*.18*fb(uv*24.,24.)+.05,1.-smoothstep(.0,.07,c),fb(uv*64.,64.),fb(uv*3.,3.));}`,
);
const pOcc = prog(
  `layout(location=3) in vec4 iA;layout(location=5) in vec4 iC;out float vh;void main(){vh=1.-clamp(iA.y*.5,0.,1.);gl_Position=vec4((iA.xz-uWin.xy)/uWin.z,0,1);gl_PointSize=332.8/uWin.z*iC.y;}`,
  `in float vh;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;if(dot(d,d)>.25)discard;o=vec4(vh);}`,
);
const pOccS = prog(`layout(location=0) in vec3 aP;void main(){gl_Position=vec4((aP.xz-uWin.xy)/uWin.z,0,1);}`, `out vec4 o;void main(){o=vec4(1);}`);
// what fire leaves on the paper, and the leaf in its cracks
const SCORCH = 'vec3(.20,.155,.13)',
  LEAF = 'vec3(.88,.62,.20)';
const pDecal = prog(
  `layout(location=0) in vec4 iA;layout(location=1) in vec4 iB;out vec2 c;out vec4 v;flat out float k;void main(){c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;v=iB;k=iA.w;float a=iB.w*6.28;vec2 r=mat2(cos(a),sin(a),-sin(a),cos(a))*c;gl_Position=vec4((iA.xy+r*iA.z)/uHalf,0,1);}`,
  `in vec2 c;in vec4 v;flat in float k;uniform sampler2D uDet;layout(location=0) out vec4 o;layout(location=1) out vec4 e;void main(){float r=length(c);vec4 t=texture(uDet,c*.22+v.w*7.);
 // k above 2: a burnt mark. Rays of soot that end in nothing, crumbs, a little gold leaf: no edge that could mean something
 if(k>1.5){vec2 n=c/(r+1e-3);float ray=texture(uDet,n*.30+v.w*5.+r*.02).b,lob=texture(uDet,n*.10+v.w*3.).r,f=smoothstep(.30+.75*lob+.5*(ray-.45),.05,r+(t.r-.45)*.55);float gr=texture(uDet,c*.9+v.w*3.).b;float m=f*f*smoothstep(.42,.56,t.r*.30+ray*.62+gr*.12+(1.-r)*.20-.08)*(k-2.)*.66;m=mix(m,smoothstep(.12,.16,m)*.7,uEdge);
  float g=smoothstep(.69,.73,texture(uDet,c*.55+v.w*11.).b)*smoothstep(.7,.3,r)*step(.02,m)*.8;if(m+g<.006)discard;o=vec4(${SCORCH}*m,m);o=o*(1.-g)+vec4(${LEAF}*g,g);e=vec4(0);}
 else if(k>0.){vec2 n=c/(r+1e-3);float lob=texture(uDet,n*.11+v.w*5.).r,sp=texture(uDet,n*.42+v.w*3.).b;float R=.50+.75*(lob-.45)+.30*(t.r-.5)+.30*pow(max(sp-.45,0.)*2.2,2.);R=min(R,.93);
  float in1=smoothstep(R,R-.07,r),rim=smoothstep(R-.20,R-.03,r);float m=in1*(.50+.45*rim+.5*(t.r-.45));
  for(int i=0;i<6;i++){float f=float(i),q=fract(sin(v.w*91.+f*17.3)*437.5),w=fract(q*13.7);vec2 p=vec2(cos(q*6.28+f),sin(q*6.28+f))*(.62+.34*w);m=max(m,smoothstep(.055*(1.2-w)+.012,.02*(1.2-w),length(c-p))*.85);}
  m=mix(m,smoothstep(R+.02,R-.02,r),uEdge);m=clamp(m,0.,1.)*mix(k,1.,uEdge);if(m<.004)discard;o=vec4(v.rgb*(1.-.22*rim*in1*(1.-uEdge))*m,m);e=vec4(0);}
 else{float m=smoothstep(1.,.15,r+(t.r-.45)*1.5)*(.6+.8*t.r);if(m<.01)discard;float d=clamp(v.x*.42*m,0.,1.),s=clamp(v.y*.42*m*m,0.,1.);float a=d+s*(1.-d);o=vec4(vec3(.56,.51,.47)*d*(1.-s)+vec3(.13,.11,.12)*s,a);e=vec4(v.z*m*m,0,0,0);}}`,
);
const pFade = prog(QUAD, `uniform vec4 uC;out vec4 o;void main(){o=uC;}`);
const pLight = prog(
  `layout(location=0) in vec4 iA;layout(location=1) in vec4 iB;out vec2 p;flat out vec4 a,b;void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;p=iA.xy+c*iA.z;a=iA;b=iB;gl_Position=vec4((p-uWin.xy)/uWin.z,0,1);}`,
  `in vec2 p;flat in vec4 a,b;uniform sampler2D uOcc;layout(location=0) out vec4 o;layout(location=1) out vec4 e;void main(){vec2 L=a.xy-p;float d=length(L)+1e-3,q=d/a.z;if(q>1.)discard;L/=d;float t=1.,w=(1.-q*q);w*=w/(1.+9.*q*q);
 if(a.w<0.){w=smoothstep(1.,.96,q)*(.35+.65*smoothstep(.8,1.,q));}
 else if(b.w>0.){float m=min(d,1.35*d/a.w),j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));float s=0.;const int N=12;for(int i=0;i<N;i++){float x=.3+max(m-.3,.05)*(float(i)+j)/float(N);s+=textureLod(uOcc,am(p+L*x),0.).r*(1.-.6*x/(m+.01));}t=exp(-s*b.w*min(1.,m*.5));}
 vec3 c=b.rgb*w;o=vec4(c*t,1);float l=dot(c,vec3(.33));e=vec4(L*l,l,1);}`,
);
// What a place paints itself (look/style.js): f.c colour under the ink, f.ink how much ink goes over it (0 none, 0.4 grey, 1.5 black),
// f.key which outline group it belongs to, f.hold how much pigment soaks in (0 to 1). a, b, w: grain of the size of 7, 53 and 23 m.
const PAINT = `struct Paint{vec3 c;float ink,key,hold;};`;
const worlds = new Map();
let pWorld = null;
function worldProg({ glsl = '', ground = '', wall = '' }) {
  const k = [glsl, ground, wall].join('|');
  if (!worlds.has(k)) worlds.set(k, makeWorld(glsl, ground, wall));
  return worlds.get(k);
}
const makeWorld = (glsl, ground, wall) =>
  prog(
    `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aM;uniform mat4 uVP;out vec3 vP,vN;out float vU;flat out float vM;void main(){vP=aP;vN=aN;vM=aM.y;vU=aM.x;gl_Position=uVP*vec4(aP,1);}`,
    LIT +
      PAINT +
      REMAINS_PAINT +
      `uniform vec4 uMat[8];in float vU; // on a roof: metres along the eaves (places/place-tools.js)
${glsl}
void ground(vec2 p,float in1,vec4 a,vec4 b,vec4 w,float g,inout Paint f){${ground}
}
void wall(vec3 P,vec3 N,float m,vec2 q,vec4 a,vec4 b,vec4 w,float lit,inout Paint f){${wall}
}
in vec3 vP,vN;flat in float vM;out vec4 o;void main(){vec3 N=normalize(vN),P=vP,an=abs(N);vec2 q=an.y>.5?P.xz:an.x>an.z?P.zy:P.xy;vec4 a=texture(uDet,q/7.),b=texture(uDet,q/53.+.3),w=texture(uDet,q/23.+.7);float g,sh=mix(1.,shad(P,N),uShK),key=0.,d=0.;vec3 c;vec2 u=am(P.xz);
 Paint f;if(vM<.5){float in1=1.-smoothstep(uHalf-1.5,uHalf+.5,max(abs(P.x),abs(P.z))+(b.r-.5)*3.);
  f=Paint(sheet(P.xz,g),0.,0.,1.);ground(P.xz,in1,a,b,w,g,f);key=f.key;d=f.ink;c=mix(f.c,soak(P.xz,0.,f.c,g),f.hold);remains(c,d,P.xz,g,f.hold*in1); // soldiers/remains.js
  float oc=textureLod(uOcc,u,2.6).r;d+=oc*.26*in1;d*=in1;c=inkOn(c,d);
  float out1=1.-smoothstep(uHalf+2.,uHalf+34.,max(abs(P.x),abs(P.z))+(b.r-.5)*24.);c=mix(c,c*uTint,(1.-sh)*.85*smoothstep(-.1,.25,1.-sh+(a.r-.5)*.5)*out1); // shadows fall over the border and are lost far behind it
  float e=texture(uEmb,gm(P.xz)).r;c+=mix(vec3(.10,-.10,-.16),vec3(1.7,.62,.12),uNit)*pow(e,2.)*(a.g*.9+smoothstep(.5,.75,a.b)*.6)*(.8+.2*sin(uT*3.+P.x*2.+P.z));c+=fire(P,vec3(0,1,0),0.)*(.35+.5*g+.5*shardOn)*in1;}
 else if(vM<2.5||vM>3.5&&vM<4.5){float g2;c=mix(uPap,uLite,uNit*.6)*(1.+(a.b-.5)*.1);float lit=dot(N,uSun)*.5+.5;if(an.y>.5){d=.05+smoothstep(.5,.75,w.a)*.16+smoothstep(.55,.9,a.g)*.3;key=.62;}
  else{float st=texture(uDet,vec2(q.x*.23,q.y*.028+b.r*.1)).b,s2=texture(uDet,vec2(q.x*.09+.4,q.y*.02)).r;d=.16+.55*(1.-lit)+smoothstep(.50,.66,st+(.5-lit)*.25)*.65+smoothstep(.55,.70,s2)*.35+.45*exp(-P.y*1.1);key=.45+.12*N.x+.07*N.z;}
  f=Paint(c,d,key,0.);wall(P,N,vM,q,a,b,w,lit,f);c=f.c;d=f.ink;key=f.key;d+=(1.-sh)*.30;c=inkOn(c,d);if(vM>1.5&&vM<2.5)c=mix(c,c*vec3(.93,.96,1.),.6);c+=fire(P,N,0.)*(.35+.4*b.r);}
 else if(vM>9.5){vec4 m=uMat[clamp(int(vM+.5)-10,0,7)];float lit=dot(N,uSun)*.5+.5;c=m.rgb*(1.+((a.b-.5)*.16+(b.r-.5)*.14)*uWash);c=mix(c,c*mix(uLite,vec3(1),.35)*1.1,uNit*.75);
  f=Paint(c,.34*smoothstep(.62,.30,lit),m.a,0.);wall(P,N,vM,q,a,b,w,lit,f);key=f.key;c=inkOn(f.c,f.ink+(1.-sh)*.30)+fire(P,N,0.)*(.35+.4*b.r);}
 else if(vM<3.5){c=vec3(.88,.62,.18)*(.8+.4*a.r)*mix(1.,.7,1.-sh)+fire(P,N,0.)*.4;key=1.4;}else{if(dot(N,uEye-P)<0.)N=-N;c=vec3(.86,.15,.07)*(.82+.36*a.b)*mix(1.,.72,1.-smoothstep(.3,.6,dot(N,uSun)*.5+.5));key=2.1;}
 float fo=vM<.5?mist(P)*.999:mist(P);o=vec4(mix(c,uPap*(1.+(a.b-.5)*.09*uGrain),fo),key*(1.-fo));}`,
  );
const pWorldS = prog(`layout(location=0) in vec3 aP;uniform mat4 uVP;void main(){gl_Position=uVP*vec4(aP,1);}`, `void main(){}`);
const pPart = prog(
  `layout(location=0) in vec4 iA;layout(location=1) in vec4 iB;layout(location=2) in vec4 iC;layout(location=3) in vec4 iD;uniform mat4 uVP;uniform vec3 uX,uY,uPap,uInk;uniform float uTT,uAsp,uNit;out vec2 c;flat out vec4 col;flat out vec2 ty;out float q;
void main(){float t=uTT-iA.w,L=iB.w;c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;ty=vec2(iD.x,iD.w);col=vec4(iC.rgb,1);q=t/L;if(t<0.||t>L){gl_Position=vec4(2,2,2,1);return;}float k=max(iD.y,.02),e=exp(-k*t);vec3 v=iB.xyz,p=iA.xyz+v*(1.-e)/k;float T=iD.x;
 if(T==3.||T==5.||T==7.){float r=iC.w*(T==5.?1.:T==7.?1.-.75*pow(1.-q,5.):1.-pow(1.-q,2.6));p.xz+=c*r;gl_Position=uVP*vec4(p,1);return;}
 if(T==4.){vec4 a=uVP*vec4(iA.xyz,1),b=uVP*vec4(iA.xyz+v,1);vec2 d=normalize((b.xy/b.w-a.xy/a.w)*vec2(uAsp,1)+1e-6),n=vec2(-d.y,d.x)/vec2(uAsp,1);gl_Position=c.y<0.?a:b;gl_Position.xy+=n*c.x*iC.w*1.9*(1.-q*.7);return;}
 p.y-=iD.z*(t/k-(1.-e)/(k*k));p.y=max(p.y,.08);
 if(T==0.){vec3 w=v*e;w.y-=iD.z*(1.-e)/k;float low=step(p.y,.1);w*=1.-.85*low;vec3 o=p-w*min(t,.085);vec4 a=uVP*vec4(p,1),b=uVP*vec4(o,1);vec2 s=(a.xy/a.w-b.xy/b.w)*vec2(uAsp,1);vec2 d=length(s)>1e-5?normalize(s):vec2(1,0),n=vec2(-d.y,d.x);float z=iC.w*1.6*(1.-q*.5)*(1.-low);gl_Position=c.y<0.?b:a;gl_Position.xy+=(n*c.x+d*c.y)*z/vec2(uAsp,1);return;}
 float z=iC.w*(T==1.||T==8.?.45+1.1*sqrt(q):T==6.?1.-.7*q:1.+.5*q);if(T==1.||T==8.){if(T==1.)col=vec4(mix(uPap,uInk,.42+.3*iD.w),1);float a=iD.w*20.+t*.5*(iD.w-.3);c=c;p+=(uX*(c.x*cos(a)-c.y*sin(a))+uY*(c.x*sin(a)+c.y*cos(a)))*z;}else p+=(uX*c.x+uY*c.y)*z;gl_Position=uVP*vec4(p,1);gl_Position.z-=.045*gl_Position.w*(T==1.?.35:1.);}`,
  `in vec2 c;flat in vec4 col;flat in vec2 ty;in float q;uniform sampler2D uDet;uniform float uNit;out vec4 o;
// fire by day is wet pigment, by night it is light
vec3 dy(vec3 c){float m=max(c.r,max(c.g,c.b));c/=max(m,1e-3);float s=1.-min(c.r,min(c.g,c.b));c=mix(vec3(.94,.62,.16),c,smoothstep(.2,.55,s));return c*vec3(.88,.80,.78)+vec3(.0,.02,.02);}
void put(vec3 h,float a,float n){o=mix(vec4(dy(h)*a,a),vec4(h*n,n*.45*step(.001,n)),uNit);}
void main(){float T=ty.x,r=length(c);if(T==0.){float a=max(0.,1.-abs(c.x)/mix(.22,1.,smoothstep(-1.,.75,c.y)))*max(0.,1.-max(0.,abs(c.y)-.4)*1.6);float d=smoothstep(.12,.42,a)*(1.-smoothstep(.7,1.,q));a*=a;put(col.rgb,d*.95,a*(1.-q)*.55);}
 // smoke: ink let into water. It curls, is darkest at its front, and inside only a veil is left
 else if(T==1.||T==8.){const vec3 veil=vec3(.80,.86,.74);vec2 u=c+(texture(uDet,c*.10+ty.y*5.+q*.03).ra-.46)*(.7+.9*q);float n=texture(uDet,u*.19+ty.y*3.).r,f=smoothstep(.98,.40,length(u)*.95+(n-.45)*1.5+.12*q)*smoothstep(1.,.78,r),e=f*(1.-f)*4.;float a=(f*mix(.75,.30,q)+e*.55)*(1.-q)*min(1.,q*9.)*ty.y;if(T==8.){a=min(a*1.1,.8);vec3 k=mix(mix(col.rgb,veil,(.12+.40*q)*(1.-.7*uNit)),col.rgb*.75,e*.8);o=vec4(mix(k,k*1.35+.03,uNit)*a,a);}else{float y=smoothstep(.30,.52,f+(texture(uDet,c*.42+ty.y*9.).b-.5)*.55)*smoothstep(1.,.86,r)*(1.-q)*min(1.,q*9.)*ty.y;a=mix(y*(.42+.50*e),a,uNit);o=vec4(col.rgb*a,a)*.60;}}
 else if(T==2.){float n=texture(uDet,c*.2+ty.y*3.).r;float a=smoothstep(.62,.40,r+(n-.45)*.7)*(1.-q);float g=max(exp(-r*r*5.)-.0067,0.)*(1.-q);put(col.rgb,a*.5,g*(1.-q)*.8);}
 else if(T==3.){float an=atan(c.y,c.x)/6.2832+.5,A=fract(an+ty.y);float n=texture(uDet,vec2(A*.55,r*1.9+ty.y)).b,e=texture(uDet,c*.31+ty.y).r;float w=mix(.17,.05,A);float a=smoothstep(1.-w*1.7,1.-w,r+(e-.5)*.05)*smoothstep(1.,.965,r)*smoothstep(.0,.05,A)*smoothstep(1.,.93,A);a*=1.-smoothstep(.62-.35*A-.25*q,.75-.35*A-.25*q,n);a*=1.-q*q;put(col.rgb,a*.9,a*.5);}
 else if(T==4.){float a=1.-abs(c.x);float k=(1.-q)*(1.-q);o=mix(vec4(vec3(.12,.18,.40)*smoothstep(.2,.6,a)*k,smoothstep(.2,.6,a)*k),vec4(mix(col.rgb,vec3(9),a*a*a)*a*k*.7,0),uNit);}
 else if(T==5.){if(r>1.)discard;float n=texture(uDet,c*.27+ty.y).r;float a=.85*smoothstep(.90,.96,r+(n-.5)*.05)+.16+.34*step(r,q)*(.7+.6*n)+.4*smoothstep(q-.05,q,r)*step(r,q);a=min(a,.92);vec3 v=mix(dy(col.rgb),vec3(1.25,.40,.14),uNit*.8);o=vec4(v*a,a);}
 // the splash of a blast: a crown of wet pigment thrown out from the middle. It thins from the middle outwards and leaves its stain behind
 else if(T==7.){vec2 n=c/(r+1e-3);float lob=texture(uDet,n*.13+ty.y*5.).r,sp=texture(uDet,n*.55+ty.y*3.).b,R=.40+.62*(lob-.42)+.95*pow(max(sp-.42,0.)*2.1,1.6);R=min(R,.96);float t=texture(uDet,c*.24+ty.y*7.).r,in1=smoothstep(R,R-.035,r),rim=smoothstep(R-.16,R-.02,r),open=smoothstep(q*1.25-.30,q*1.25+.05,r/max(R,.1)+(t-.45)*.7);
  float a=in1*open*(.62+.38*rim)*(1.-smoothstep(.75,1.,q));vec3 v=dy(col.rgb)*(1.06-.34*rim-.25*(t-.45));v=mix(v,vec3(1),.55*smoothstep(.62,.70,texture(uDet,c*.5+ty.y).r)*rim*(1.-q));vec3 h=col.rgb;float g=in1*open*rim*(1.-q);o=mix(vec4(v*a,a)*.92,vec4(mix(h,vec3(1.6,1.1,.45),.4)*g*.55,g*.3),uNit);}
 // flames: tongues that lick upwards, yellow at the root, dry at the tip
 else{float n=texture(uDet,vec2(c.x*.34+ty.y*4.,c.y*.11+ty.y*2.)).b;vec2 p=c*vec2(1.7,.95)+vec2(.30*sin(c.y*3.2+ty.y*20.)*(c.y*.5+.5),.18);r=length(p);float a=smoothstep(.80,.48,r+(n-.45)*(.5+.8*max(c.y,0.)))*(1.-q),g=max(exp(-r*r*3.2)-.04,0.)*(1.-q);
  vec3 d=mix(vec3(.99,.82,.36),vec3(.88,.36,.10),smoothstep(.05,.60,r*.8+q*.45)),h=mix(col.rgb,vec3(3.,1.7,.5),max(0.,.6-q*2.));o=mix(vec4(d,1.)*a*.85,vec4(h*g*.8,g*.8*.45),uNit);}}`,
);
// jade: small translucent stones with one light on them, and a little wash of their own colour below
const pGem = prog(
  `layout(location=0) in vec4 a;uniform mat4 uVP;uniform float uPx,uT;flat out float k;void main(){k=a.w<0.?-1.:fract(sin(dot(floor(a.xz*8.),vec2(12.99,78.2)))*437.5);gl_Position=uVP*vec4(a.xyz+vec3(0,.10*sin(uT*3.+k*20.),0),1);gl_PointSize=clamp(abs(a.w)*1.75*uPx/gl_Position.w,5.,110.);}`,
  // a size below zero is a fire: the eyes of the giants, the lamps of the palace
  `flat in float k;uniform float uNit;out vec4 o;void main(){vec2 c=gl_PointCoord*2.-1.;if(k<0.){float r=length(c),h=smoothstep(.40,.26,r),v=max(0.,1.-r);v*=v;o=vec4(mix(vec3(1.5,.50,.08)*v,vec3(1.7,1.25,.55),h),max(h,v*.45));return;}float an=k*6.28,s=sin(an),q=cos(an);vec2 p=c-vec2(0.,-.16);p=vec2(q*p.x-s*p.y,s*p.x+q*p.y)*vec2(1.,1.3+.35*k);p+=.05*sin(p.yx*vec2(7.,6.)+k*30.);
 float d=pow(pow(abs(p.x),2.3)+pow(abs(p.y),2.3),.435),b=smoothstep(.50,.44,d),e=smoothstep(.26,.47,d);vec2 l=c-vec2(0.,-.16);float side=l.x*.6+l.y*.8;
 // two touches of the brush: a pale wet body, a dark edge that is left open towards the light, and a spot of bare paper
 vec3 j=mix(vec3(.13,.42,.35),vec3(.50,.76,.62),smoothstep(-.28,.40,side+.10*sin(p.x*9.+k*20.)));j=mix(j,vec3(.05,.21,.19),e*mix(.92,.25,smoothstep(-.1,.42,-side)));j=mix(j,vec3(.90,.95,.86),.85*smoothstep(.10,.055,length((l-vec2(-.12,-.15))*vec2(.8,1.5))));j*=mix(.92,1.35,uNit);
 float w=smoothstep(.95,.1,length((c-vec2(.10,.36))*vec2(1.05,1.75)))*mix(.18,.34,uNit);vec4 v=vec4(mix(vec3(.24,.60,.47),vec3(.10,.52,.38),uNit)*w,w*mix(1.,.5,uNit));o=mix(v,vec4(j,1.),b);}`,
);
// a chain of ever smaller pictures and back, for glow. The battle does without it; the sky show (story/sky.js) uses it with buf.b
const pDown = prog(
  QUAD,
  `in vec2 uv;uniform sampler2D uS;uniform vec2 uP;uniform float uF;out vec4 o;void main(){vec3 s=vec3(0);float w=0.;for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;vec3 c=min(texture(uS,uv+d*uP).rgb,vec3(30));float k=1.;if(uF>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(1.05,1.9,l);k=1./(1.+l*.25);}s+=c*k;w+=k;}o=vec4(s/w,1);}`,
);
const pUp = prog(
  QUAD,
  `in vec2 uv;uniform sampler2D uS;uniform vec2 uP;uniform float uK;out vec4 o;void main(){vec3 s=texture(uS,uv).rgb*4.;for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;s+=texture(uS,uv+d*uP).rgb;}for(int i=0;i<2;i++){float g=float(i)*2.-1.;s+=2.*texture(uS,uv+vec2(g,0)*uP).rgb+2.*texture(uS,uv+vec2(0,g)*uP).rgb;}o=vec4(s/16.*uK,1);}`,
);
// The outline of everything is drawn here with a brush; the alpha of the picture says what belongs together.
// Outer lines (against the ground) have pressure: wet and heavy on the side of the shadow, thin and broken towards the light.
// Inner lines (figure against figure) are fine, only near the hero, and pale where both sides are dark, as a painter leaves a gap between two dark shapes.
const pPost = prog(
  QUAD,
  `in vec2 uv;uniform sampler2D uS,uDet;uniform float uT,uHurt,uWhite,uNit,uAsp,uPx,uCamD,uCold,uThru,uLow,uFall;uniform vec2 uRes,uSunS;uniform vec3 uLine,uEye,uFw,uX,uY,uPap,uHero,uNear,uAway;out vec4 o;
uniform vec2 uPart; // the part of the buffer that holds the picture
vec4 pic(vec2 u){return texture(uS,clamp(u,vec2(0),1.-.5/uRes)*uPart);}
${GIANT_LINE}
${THEATRE}
float lum(vec3 c){return dot(c,vec3(.3,.55,.15));}
void main(){vec2 nd=uv*2.-1.;vec3 r=uFw+uX*nd.x*uAsp*.3204+uY*nd.y*.3204;float far=uEye.y/max(-r.y,.05);vec2 g=uEye.xz+r.xz*far;
 vec4 n=texture(uDet,g/3.1),n2=texture(uDet,g/11.);vec2 p=1./uRes;float near=clamp(uCamD/far,.5,1.7)*clamp(40./uCamD,.72,1.25),care=1.-smoothstep(.22,.72,length(g-uHero.xz)/uCamD);
 vec4 sl=textureLod(uDet,g/9.3,1.5);vec2 at=uv+(sl.rb-vec2(.47,.5))*p*4.2*uPx*uDry*near;float w=max(.85*uPx*uLineW*near,.55),W=w*2.7;
 vec4 c=pic(at),a=pic(at+vec2(p.x*w,0)),b=pic(at-vec2(p.x*w,0)),d=pic(at+vec2(0,p.y*w)),e=pic(at-vec2(0,p.y*w));
 float A=pic(at+vec2(p.x*W,0)).a,B=pic(at-vec2(p.x*W,0)).a,D=pic(at+vec2(0,p.y*W)).a,E=pic(at-vec2(0,p.y*W)).a;
 vec2 G=vec2(A-B,D-E)+.5*vec2(a.a-b.a,d.a-e.a);float shade=dot(G/(length(G)+1e-3),uSunS)*.5+.5;
 float heavy=mix(.45,smoothstep(.40,.95,shade+(n2.r-.5)*.7),min(uDry,1.)),lo=min(min(a.a,b.a),min(d.a,e.a)),LO=min(lo,min(min(A,B),min(D,E)));
 float k=max(max(abs(a.a-b.a),abs(d.a-e.a)),max(abs(c.a-.5*(a.a+b.a)),abs(c.a-.5*(d.a+e.a)))*1.4),K=max(abs(A-B),abs(D-E)),outer=1.-smoothstep(.05,.22,lo),OUT=1.-smoothstep(.05,.22,LO);
 float broken=mix(1.,smoothstep(.66,.44,n.b+.10*(n2.b-.5)),min(uDry,1.)),thin=smoothstep(.10,.34,k)*mix(.25+.75*broken,1.,heavy),wide=smoothstep(.16,.50,K)*heavy*smoothstep(.70,.5,n.b*uDry+.5*(1.-uDry));
 // by night the line is gold leaf: worn through in places, and it catches the light where the eye passes over it (it moves only when the view moves)
 float leaf=texture(uDet,g/6.7+uEye.xz*.013).r,glint=smoothstep(.50,.72,leaf);vec3 lineC=uLine*mix(1.,(.62+.30*n.b)+.85*glint,uNit);
 vec3 av=(a.rgb+b.rgb+d.rgb+e.rgb)*.25,q=c.rgb+(c.rgb-av)*.40;float L=lum(av),inner=smoothstep(.06,.30,k)*mix(.16,.60,care)*mix(1.,.62,uNit)*(.55+.45*broken);
 vec3 pale=mix(uPap*.80,uLine*.62,uNit),fine=mix(pale,lineC,smoothstep(.20,.42,L));
 q=mix(q,fine,inner*(1.-outer)*.94);q=mix(q,lineC,max(thin*outer,wide*OUT)*mix(.94,.80,uNit));q=giantLine(q,at,p,uPx*(1.0+.5*n2.r));q*=1.+(n.b-.5)*.10*uGrain;q=max(q,0.);
 q*=mix(uAway,uNear,smoothstep(-.85,.85,dot((uv-.5)*vec2(uAsp,1.),normalize(uSunS+vec2(1e-4)))+(n2.a-.5)*.4));
 float hot=uThru+uLow+uCold>0.?smoothstep(.60,.80,(q.r-q.b)/max(max(q.r,q.g),.05))*smoothstep(.22,.42,q.r):0.; // what is red or gold keeps its colour whatever happens to the picture: danger, and what is mine
 if(uThru>0.){q=mix(q,vec3(lum(q))*mix(vec3(1.03,1.,.94),vec3(.86,.94,1.12),uNit),uThru*(1.-hot)*.9);}
 if(uCold>0.){float cd=uCold*smoothstep(.22,.62,length((uv-.5)*vec2(1.1,1.))+(n2.r-.5)*.12);q=mix(q,vec3(lum(q))*vec3(.84,.93,1.08),cd*.80);}
 if(uFall>0.)q*=mix(vec3(1.),mix(vec3(.40,.36,.42),vec3(.34,.33,.42),uNit),uFall*smoothstep(3.,10.,length(g-uHero.xz)+(n2.r-.5)*2.5)); // he is thrown: everything round him steps back
 q=mix(q,vec3(1.,.93,.72),uWhite*uWhite*.8);
 q=theatre(q,g,n,n2);
 // the sheet is not painted up to its edge: the wash runs out in dry strokes
 vec2 v=abs(uv-.5)*2.;float rim=max(v.x,v.y)+dot(v,v)*.10+(n2.r-.5)*.10,edge=smoothstep(1.085,1.13,max(v.x*1.012,v.y)+.10*n.b+.09*texture(uDet,vec2(g.x/19.,g.y/3.)).b);
 q*=mix(vec3(1),mix(vec3(.90,.84,.74),vec3(.60,.60,.68),uNit),smoothstep(.80,1.22,rim)*uRim);q=mix(q,uPap*(1.+(n.b-.5)*.12)*mix(1.02,.75,uNit),edge*uRim*.9);
 float h=smoothstep(1.12-.42*uHurt,1.25,rim+(n.r-.5)*.25)*min(1.,uHurt*1.6);q=mix(q,mix(vec3(.13,.09,.09),vec3(.02,.02,.04),uNit),h*.72); // a blow: ink splashes in from the edge. Never red, red on the ground means get out
 if(uLow>0.){float lo=uLow*smoothstep(.34,1.18,rim*.92+(n.r-.5)*.34);q=mix(q,vec3(lum(q))*mix(vec3(.80,.79,.80),vec3(.62,.66,.78),uNit),lo*.92*(1.-.85*hot));q*=1.-.50*lo*lo*(1.-.7*hot);} // little health: the colour drains away from the edges, in the beat of his heart
 float m=max(q.r,max(q.g,q.b));q=m>.8?q*((.8+.2*(1.-exp(-(m-.8)*2.2)))/m)+vec3(.10)*smoothstep(1.2,3.,m):q;q+=(fract(sin(dot(uv+fract(uT),vec2(12.9898,78.233)))*43758.5453)-.5)*.012;o=vec4(q,1);}`,
);
