// ───────── the harbour beyond its piers: the open sea to the horizon, a white mountain, the moon; great junks in the deep water,
// flags, ropes and nets in the wind, and the one great wave (places/harbour-moment.js moves it)
const hbMOON = [0.17, 0.8, -0.52]; // as in the water (places/harbour-look.js)
const hbJunks = [
  // [x, z, yaw, size]: never where one can walk
  [-44, -70, 0.35, 1],
  [6, -79, -0.5, 1.15],
  [45, -72, 0.2, 0.95],
  [88, -66, -0.4, 1.05],
  [-88, -63, 0.55, 1.1],
];
const hbSea = {};
// a sail with battens: w half its width at the foot, h its height, y where it begins
function hbSail2(m, w, h, y, n = 7) {
  for (let k = 0; k < n; k++) {
    const a = y + (h * k) / n,
      b = y + (h * (k + 1)) / n,
      u = (q) => w * (1 - 0.32 * (q / n) ** 2.2),
      f = (q) => 0.35 * (q % 2);
    for (const s of [-1, 1])
      face(m, [-u(k), a, s * 0.06 + f(k)], [u(k) * 0.72, a, s * 0.06 + f(k)], [u(k + 1) * 0.72, b, s * 0.06 + f(k + 1)], [-u(k + 1), b, s * 0.06 + f(k + 1)], [0, 0.1, s], 13); // prettier-ignore
    m.box(-w * 0.13, b, 0.2, u(k + 1) * 0.87, 0.09, 0.14, 0, 14);
  }
}
function hbJunkMesh() {
  const s = hullOn(new Mesh(), 17, 5.4, 5.2, 14, 12, 0.3);
  // the high stern with its cabin and a gallery
  s.box(0, 6.2, 12.2, 3.9, 1.7, 3.2, 0, 10, 0.96).box(0, 8.05, 12.4, 4.3, 0.14, 3.7, 0, 12);
  s.box(0, 9.3, 12.6, 2.7, 1.2, 2.1, 0, 10, 0.96);
  putAt(s, 0, 0, 12.6, PI / 2, (m) => roofOn(m, 3.4, 3.3, 1.7, 10.5, 11, 0.6));
  for (let k = -4; k <= 4; k++) s.box(k * 1.02, 8.6, 16, 0.07, 0.5, 0.07, 0, 14).box(4.2, 8.6, 12.4 + k * 0.85, 0.07, 0.5, 0.07, 0, 14).box(-4.2, 8.6, 12.4 + k * 0.85, 0.07, 0.5, 0.07, 0, 14); // prettier-ignore
  s.box(0, 9.1, 16, 4.2, 0.07, 0.08, 0, 14);
  // masts, sails, pennants
  for (const [z, w, h, y, lean] of [
    [-1, 6.4, 17, 6.5, 0.5],
    [-11.5, 4.2, 11, 6, 0.75],
    [8.2, 3.4, 8.5, 9, 0.4],
  ]) {
    s.box(0, (y + h) / 2 + 1.4, z, 0.26, (y + h) / 2 + 1, 0.26, 0, 14, 0.6, 0.6);
    putAt(s, 0, 0, z, lean, (m) => hbSail2(m, w, h, y));
    s.box(0.9, y + h + 2.6, z, 1.0, 0.24, 0.04, 0, 15);
  }
  // lanterns: at the stern, along the rail, at the mast head
  const lamp = (x, y, z, r) => s.lathe([[r * 0.1, y + r * 1.4], [r, y + r * 0.8], [r * 1.1, y], [r * 0.85, y - r * 0.8], [r * 0.1, y - r]], 8, 0, 17, x, z); // prettier-ignore
  for (const x of [-3.6, 0, 3.6]) lamp(x, 7.4, 16.6, 0.52);
  for (let k = -3; k <= 3; k++) for (const q of [-1, 1]) lamp(q * (5.1 - 0.13 * k * k), 5.3, k * 3.1 - 1, 0.3);
  lamp(0, 24.8, -1, 0.42);
  // a painted eye at the bow
  for (const q of [-1, 1]) s.box(q * 3.05, 4.2, -13.6, 0.08, 0.42, 0.62, 0, 16).box(q * 3.12, 4.2, -13.6, 0.08, 0.2, 0.26, 0, 14);
  return s.done();
}
// cloth: position; how far it is from what holds it (it flutters), which cloth (0 flag red, 1 flag blue, 2 net, 3 rope, 4 paper strip); u, v on it
function hbClothMesh() {
  const v = [],
    ix = [],
    q = scatter(31);
  const quad = (P, kind, W, U) => {
    const o = v.length / 7;
    P.forEach((p, k) => v.push(...p, W[k], kind, ...U[k]));
    ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
  };
  // sagging ropes with paper strips from post to post along the piers
  const rope = (A, B, sag, n = 9) => {
    const at = (t) => [lerp(A[0], B[0], t), lerp(A[1], B[1], t) - sag * 4 * t * (1 - t), lerp(A[2], B[2], t)];
    for (let k = 0; k < n; k++) {
      const a = at(k / n),
        b = at((k + 1) / n),
        w = (t) => 0.5 * sin(t * PI);
      quad([a, b, [b[0], b[1] + 0.09, b[2]], [a[0], a[1] + 0.09, a[2]]], 3, [w(k / n), w((k + 1) / n), w((k + 1) / n), w(k / n)], [[0, 0], [1, 0], [1, 1], [0, 1]]); // prettier-ignore
      if (k) {
        const d = norm([b[0] - a[0], 0, b[2] - a[2]]);
        quad([[a[0], a[1], a[2]], [a[0] + d[0] * 0.3, a[1], a[2] + d[2] * 0.3], [a[0] + d[0] * 0.3, a[1] - 0.85, a[2] + d[2] * 0.3], [a[0], a[1] - 0.85, a[2]]], 4, [0.5, 0.5, 1.5, 1.5], [[0, 0], [1, 0], [1, 1], [0, 1]]); // prettier-ignore
      }
    }
  };
  for (const p of hbPiers.slice(0, 4))
    for (const s of [-1, 1]) {
      const x = p[0] + s * (p[2] - 0.25);
      for (const z of [-24, -8, 8]) rope([x, 2.3, p[1] + z], [x, 2.3, p[1] + z + 16], 0.55);
    }
  // tall flags at the heads of the piers and along the quay
  const flags = [];
  for (const p of hbPiers.slice(0, 4)) for (const s of [-1, 1]) flags.push([p[0] + s * 8.4, p[1] - p[3] - 1, 8.2, s < 0 ? 0 : 1]);
  for (let k = -3; k <= 3; k++) flags.push([k * 27 + 9, 36.6, 6.6, k & 1]);
  for (const [x, z, h, c] of flags) {
    quad([[x - 0.07, 0, z], [x + 0.07, 0, z], [x + 0.05, h + 0.4, z], [x - 0.05, h + 0.4, z]], 5, [0, 0, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]); // prettier-ignore
    const n = 7,
      l = h * 0.62;
    for (let k = 0; k < n; k++) {
      const a = h - (l * k) / n,
        b = h - (l * (k + 1)) / n;
      quad([[x + 0.05, a, z], [x + 1.35, a, z], [x + 1.35, b, z], [x + 0.05, b, z]], c, [0.12, 0.45 + 0.09 * k, 0.54 + 0.09 * k, 0.12], [[0, k / n], [1, k / n], [1, (k + 1) / n], [0, (k + 1) / n]]); // prettier-ignore
    }
  }
  // nets hung up to dry on the quay
  for (const [x, z, w] of [
    [-62, 41, 6],
    [-30, 42.5, 5],
    [20, 41, 6],
    [66, 42, 5],
  ])
    // prettier-ignore
    for (let k = 0; k < 8; k++) {
      const t = (k / 8) * 2 - 1,
        u = ((k + 1) / 8) * 2 - 1,
        y = (t) => 2.9 - 0.55 * (1 - ((t * 2 + 2) % 1 - 0.5) ** 2 * 4);
      if (k % 4 === 0) quad([[x + t * w - 0.07, 0, z], [x + t * w + 0.07, 0, z], [x + t * w + 0.07, 3.1, z], [x + t * w - 0.07, 3.1, z]], 5, [0, 0, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]); // prettier-ignore
      quad([[x + t * w, y(t), z], [x + u * w, y(u), z], [x + u * w, 0.35, z + 0.3 * q(0, 1)], [x + t * w, 0.35, z + 0.3]], 2, [0.05, 0.05, 0.7, 0.7], [[t * w, 0], [u * w, 0], [u * w, 2.6], [t * w, 2.6]]); // prettier-ignore
    }
  const va = gl.createVertexArray();
  gl.bindVertexArray(va);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  [[3, 0], [2, 12], [2, 20]].forEach(([n, o], k) => (gl.enableVertexAttribArray(k), gl.vertexAttribPointer(k, n, gl.FLOAT, false, 28, o))); // prettier-ignore
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { va, n: ix.length };
}
function hbSeaPrograms() {
  const G = places.harbour.style.glsl;
  // everything behind the field: sea, horizon, sky. Colours lie in bands that run into each other, as on a print
  hbSea.sky = prog(
    `out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(q,.99999,1.);}`,
    LIT +
      G +
      `uniform vec3 uX,uY,uFw;uniform vec2 uTan;uniform vec3 uMoon;in vec2 q;out vec4 o;
void main(){vec3 r=normalize(uFw+uX*q.x*uTan.x+uY*q.y*uTan.y),c;float key=.15;vec3 deep=mix(vec3(.085,.215,.385),vec3(.045,.10,.215),uNit),pale=mix(vec3(.52,.68,.70),vec3(.20,.33,.46),uNit);
 vec4 g=texture(uDet,vec2(q.x*uTan.x*1.4,q.y*2.6));
 if(r.y<-.0015){float t=-uEye.y/r.y;vec2 P=uEye.xz+r.xz*t;float d=max(-97.-P.y,0.),w=fwidth(P.y);
  c=mix(deep,mix(deep,pale,.45),smoothstep(60.,420.,t));vec2 st=strokes(P,0.);float s=st.x*smoothstep(.9,.35,w);vec2 s2=strokes(P/3.4,2.);s=max(s,s2.x*smoothstep(3.4,1.2,w)*smoothstep(.3,.8,w));vec2 s3=strokes(P/11.,5.);s=max(s,s3.x*smoothstep(2.,5.,w)*smoothstep(14.,7.,w));
  c=mix(c,mix(deep*.72,mix(vec3(.80,.88,.86),vec3(.42,.55,.66),uNit),step(.5,fract(floor(P.y/1.15)*.37))),s*.6);
  if(uNit>.02){vec2 m=normalize(uMoon.xz),l=normalize(P-uEye.xz);float a=dot(vec2(-m.y,m.x),l);float gl=smoothstep(.075,.0,abs(a+.02*sin(P.y*.9+uT)))*step(.42,fract(P.y/mix(1.6,9.,smoothstep(80.,400.,t))+.3*sin(P.x*.35+uT*.6)));c=mix(c,vec3(1.,.95,.78),gl*uNit*.8);}
  float side=1.-exp(-max(abs(P.x)-97.,0.)*.09);c=mix(c,uPap,side*smoothstep(-150.,-100.,P.y)*.9);c=mix(c,uPap,.55*smoothstep(500.,2400.,t));}
 else{float h=r.y;vec3 top=mix(vec3(.16,.33,.50),vec3(.035,.075,.18),uNit),low=mix(uPap,mix(uPap,vec3(.45,.42,.44),.5),uNit);
  c=mix(low,uPap,.3);c=mix(c,mix(uPap,top,.55),smoothstep(.05,.16,h+(g.r-.5)*.03));c=mix(c,top,smoothstep(.16,.34,h+(g.r-.5)*.04));c*=1.+(g.b-.5)*.08;
  // the mountain, far away behind the sea, its top white
  float x=atan(r.x,-r.z)+.13,a=abs(x),H=.118-.03*smoothstep(0.,.03,a)-a*.44+.035*a*a*8.;H=min(H,.108+.004*sin(x*220.));if(h<H){float sn=.066+.018*abs(fract(x*21.)-.5)*2.+.012*sin(x*140.);vec3 b=mix(vec3(.20,.36,.50),vec3(.07,.13,.25),uNit);c=mix(mix(b,uPap,.28*smoothstep(.05,.0,h)),mix(vec3(.96,.95,.89),vec3(.62,.70,.80),uNit),step(sn,h));key=.5;}
  // long clouds, cut out of paper
  float y=h-.045-.012*sin(x*5.),cl=smoothstep(.0105,.0095,abs(y-.004)-.006*sin(x*13.+1.)*smoothstep(.0,.5,sin(x*3.1+uT*.004)));c=mix(c,mix(uPap,vec3(.95,.92,.84),.5)*mix(1.,.62,uNit),cl*.8);
  float mo=dot(r,normalize(uMoon));if(uNit>.02){c=mix(c,vec3(1.02,.97,.80),smoothstep(.99905,.9992,mo)*uNit);c+=vec3(.16,.16,.13)*uNit*smoothstep(.985,1.,mo);}}
 // all this is painted on cloth that hangs from the rock behind the real water: seams, folds, the dark above
 if(r.z<-.02){float k=(-204.-uEye.z)/r.z;vec2 Q=uEye.xy+r.xy*k;float w=fwidth(Q.x),on1=smoothstep(-.5,.5,Q.y),sd=abs(fract(Q.x/9.)-.5)*9.,top=55.-2.6*abs(sin(Q.x*.12));
  c*=1.-on1*(.34*smoothstep(.22+w,.05,sd)+.16*step(.5,fract(Q.y*.4))*smoothstep(.22+w,.05,abs(sd-.8))-.045*sin(Q.x*1.1+.5*sin(Q.y*.1)));
  float st=texture(uDet,vec2(Q.x*.03,Q.y*.008)).b;c=mix(c,mix(uPap*mix(.42,.8,uNit),uInk,clamp(.35+.5*smoothstep(.48,.62,st)+(Q.y-60.)*.02,0.,1.)),smoothstep(top-.2,top+.2,Q.y));
  c=mix(c,mix(vec3(.30,.21,.15),vec3(.13,.10,.12),uNit),max(smoothstep(.6,.4,abs(Q.y-56.)),step(56.,Q.y)*smoothstep(.2+w*.5,.1,abs(fract(Q.x/27.)-.5)*27.)));}
 o=vec4(c,key);}`,
  );
  hbSea.cloth = prog(
    `layout(location=0) in vec3 aP;layout(location=1) in vec2 aW;layout(location=2) in vec2 aU;uniform mat4 uVP;uniform float uT;uniform vec2 uGust;out vec3 vP;out vec3 q;flat out float k;
void main(){vec3 p=aP;float a=uT*(aW.y>1.5?2.1:4.6)-p.x*.7-p.y*1.35-p.z*.23,w=aW.x*uGust.x;p.z+=w*(.34*sin(a)+.16*sin(a*2.3+1.));p.x+=w*(uGust.y*.55+.12*sin(a*1.3));p.y+=w*.10*sin(a*1.7);if(aW.y<1.5)p.y+=aW.x*.25*uGust.x;vP=p;q=vec3(aU,cos(a)*w);k=aW.y;gl_Position=uVP*vec4(p,1);}`,
    LIT +
      `in vec3 vP;in vec3 q;flat in float k;out vec4 o;void main(){vec4 a=texture(uDet,vP.xy/5.+vP.z);vec3 c;float key=1.3,ink=0.;
 if(k<1.5){vec3 d=k<.5?vec3(.80,.23,.14):vec3(.10,.27,.50);c=d;vec2 u=q.xy;float e=min(min(u.x,1.-u.x)*1.3,min(u.y,1.-u.y)*4.);if(e<.11)c=vec3(.94,.88,.74);
  // the sign of the sea: three arcs
  vec2 z=vec2((u.x-.5)*1.3,(u.y-.42)*4.);float r=length(z*vec2(1.,1.));for(int i=0;i<3;i++)if(abs(r-.18-.13*float(i))<.035&&z.y<.05)c=vec3(.94,.88,.74);c*=1.+.32*q.z;}
 else if(k<2.5){vec2 g=mat2(.7,.7,-.7,.7)*q.xy*3.1;vec2 e=abs(fract(g)-.5);if(max(e.x,e.y)<.40&&q.y>.12)discard;c=vec3(.38,.27,.17);key=.9;}
 else if(k<3.5){c=vec3(.93,.90,.80);key=1.1;}else if(k<4.5){c=vec3(.95,.93,.86)*(1.+.3*q.z);key=1.2;}else{c=vec3(.33,.22,.17);}
 c*=mix(vec3(1),vec3(.50,.56,.72),uNit);c+=fire(vP,vec3(0,0,1),1.)*c*.9;float f=mist(vP);o=vec4(mix(c,uPap,f),key*(1.-f));}`,
  );
  // the great wave. x across, t along its section: 0 to .3 its back, .3 to .72 its hollow front down to the foot, .72 to 1 the lip that falls over
  hbSea.wave = prog(
    `uniform mat4 uVP;uniform float uT;uniform vec4 uWv;uniform float uBr;out vec4 q;out vec3 vP;
void main(){int id=gl_VertexID/6,k=gl_VertexID%6;ivec2 c=ivec2(id%300,id/300)+ivec2(k==1||k==2||k==4?1:0,k==2||k==4||k==5?1:0);float x=(float(c.x)-150.)*1.3,t=float(c.y)/30.,X=x+uWv.x*0.;
 float side=exp(-pow((X-uWv.x)/34.,2.)),hh=uWv.z*(.50+.50*side+.10*sin(X*.11+1.)+.07*sin(X*.23-uT*.6))*smoothstep(195.,150.,abs(x)),cu=clamp(.45+.65*side+.25*sin(X*.09+2.),0.,1.1);
 float z,y;if(t<.3){float u=t/.3;z=mix(-3.4,0.,u);y=u*u*(3.-2.*u);y=mix(y,u*u,.4);}
 else if(t<.71){float u=min(1.,(t-.3)/.4);y=1.-u;z=.62*u*u*u-.40*sin(min(1.,u*1.05)*3.1416)*cu;y=mix(y,pow(1.-u,1.35),.7);}
 else{float u=(t-.73333)/.26667,b=u*(1.4+1.2*cu);z=.33*sin(b)*(.6+.6*cu);y=1.-.17*(1.-cos(b))*(.5+.7*cu)+.045*sin(b*1.6);}
 z+=.16*sin(X*.13+uT*.4)*(1.-side);y+=.018*sin(X*1.1+uT*2.)*step(.72,t);q=vec4(X,t,hh,side);vP=vec3(X,y*hh-.15,uWv.y+z*hh);gl_Position=uVP*vec4(vP,1);}`,
    LIT +
      CLAWS +
      `uniform float uBr;in vec4 q;in vec3 vP;out vec4 o;void main(){float x=q.x,t=q.y,h=q.z;if(t>.7005&&t<.7328)discard; // between its foot and its crest there is nothing
 vec3 deep=mix(vec3(.055,.165,.335),vec3(.03,.085,.20),uNit),mid=mix(vec3(.13,.33,.52),vec3(.075,.19,.36),uNit),pale=mix(vec3(.66,.79,.79),vec3(.36,.52,.63),uNit),foam=mix(vec3(.97,.955,.89),vec3(.82,.88,.91),uNit*.8);vec3 c;float key;vec4 n=texture(uDet,vec2(x*.03,t*1.3));
 if(t<.3){float u=t/.3;float s=abs(fract(x*.10+u*1.6+.3*n.r)-.5);c=mix(deep,mid,step(.27,s));c=mix(c,foam,step(.90+.06*sin(x*.7),u));key=.9;}
 else if(t<.71){float u=(t-.3)/.4; // bands run up its hollow, light and dark
  float s=x*.17+.9*u*u+.35*sin(u*3.+x*.05)+.25*n.r,w=fwidth(s),b=abs(fract(s)-.5),i=floor(s);c=mix(deep,pale,smoothstep(.20-w,.20+w,b-.10*u+.06*sin(i*2.4))*step(.16,u+.1*sin(i*3.)));c=mix(c,mid,smoothstep(.40-w,.40+w,b));float w2=fwidth(b);c=mix(c,deep*.55,smoothstep(.03+w2,.01,abs(b-.10*u+.06*sin(i*2.4)-.20))*.8);
  // foam at its foot
  float e=(1.-u)*h*1.15;if(claws(vec2(x,e)/1.5,uT)>.5&&u>.6){c=foam;}key=1.1+.1*step(.2,b);}
 else{float u=(t-.73333)/.26667,s=max(h/15.,.2),y=(u-.62)*h*.60;if(u>.62&&claws(vec2(x,y)/(s*1.9),uT)<.5&&claws(vec2(x+3.7,y)/(s*1.1),uT+2.)<.5)discard;
  // over the crest the bands run on; its rim is foam, scalloped above, claws below
  float sc=.30+.10*abs(sin(x*.42/s+uT*.3))+.05*sin(x*1.3);float q2=x*.17-.35*u+.25*n.r,b=abs(fract(q2)-.5);c=mix(deep,pale,step(.22,b));c=mix(c,mid,step(.40,b));key=1.2;
  if(u>sc){c=foam;key=1.55;float l=abs(fract(x*.33/s+.5*n.r)-.5);c=mix(c,mix(pale,mid,.35),smoothstep(.06,.03,l)*step(u,.60)*step(sc+.04,u));}else if(u>sc-.035)c=deep*.5;
  if(u<.05)c=foam;}
 // when it breaks everything turns to foam
 float br=texture(uDet,vec2(x*.05,t*1.1+uT*.2)).b*.6+n.b*.4;c=mix(c,foam,step(1.-uBr*1.15,br));if(br<uBr*1.5-.95)discard;
 c+=fire(vP,vec3(0,.6,.8),0.)*c*.5;float D=length(vP-uEye),f=.75*(1.-exp(-pow(D/330.,2.)));vec3 air=mix(uPap,mix(vec3(.52,.68,.70),vec3(.20,.33,.46),uNit),.6);o=vec4(mix(c,air,f),key*(1.-f*.8));}`,
  );
}
on('uniforms', (C) => {
  // the lower the eye, the further one sees
  const k = inPlace('harbour') ? clamp((0.86 - cam.p) / 0.3, 0, 1) : 0;
  if (!k) return;
  C.uFogD = lerp(C.uFogD, 260, k);
  C.uFogV = lerp(C.uFogV, 220, k);
});
on(
  'drawSolid',
  (C) => {
    if (!inPlace('harbour')) return;
    if (!hbSea.sky) hbSeaPrograms();
    hbSea.c ||= hbClothMesh();
    const g = hb.great,
      t = Math.tan(0.31);
    gl.disable(gl.CULL_FACE);
    hbSea.cloth.use({ ...C, uGust: [0.55 + 0.35 * sin(clk * 0.37) + 0.3 * sin(clk * 0.93 + 1) + (weather.rain || 0) * 0.6 + (g ? 0.8 : 0), 1] });
    gl.bindVertexArray(hbSea.c.va);
    gl.drawElements(gl.TRIANGLES, hbSea.c.n, gl.UNSIGNED_SHORT, 0);
    if (g && g.tall > 0.3) {
      hbSea.wave.use({ ...C, uWv: [g.x, g.z, g.tall * (g.hit || g.R > 0 ? min(1, 0.55 + g.R * 0.12) : 1), 0], uBr: clamp(g.over / 2, 0, 1) });
      gl.bindVertexArray(vNone);
      gl.drawArrays(gl.TRIANGLES, 0, 300 * 30 * 6);
    }
    // only where the picture is still empty
    if (cam.wide || cam.p < 0.9 || cam.z < -34 + 30 * abs(sin(cam.yaw))) {
      hbSea.sky.use({ ...C, uX: cam.v.x, uY: cam.v.y, uFw: cam.f, uTan: [(t * W) / H, t], uMoon: hbMOON });
      gl.bindVertexArray(vNone);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.enable(gl.CULL_FACE);
    pWorld.use(C);
  },
  4,
);
// Waves cut out of boards stand in the deep water, one row behind the other, and slide to and fro against each other; when the tide goes they sink
function hbCrestMesh() {
  const m = new Mesh(),
    W = 5.4,
    n = 14,
    top = 2.5,
    h = (t) => 0.55 + (top - 0.55) * (t < 0.68 ? (t / 0.68) ** 1.6 : max(0, 1 - (t - 0.68) / 0.32) ** 0.8), // rises slowly, falls steeply
    at = (q, t, y, k = 0) => [(q - 1.5 + t) * W + 1.5 * (max(0, y) / top) ** 2.2, y, k - 0.8 * max(0, y)], // it bends forward and leans back, so that the camera sees its face
    N = [0, 0.75, 0.66];
  for (let q = 0; q < 3; q++) {
    for (let k = 0; k < n; k++) {
      const [a, b] = [k / n, (k + 1) / n],
        band = (u, w, mat) => face(m, at(q, a, h(a) * u), at(q, b, h(b) * u), at(q, b, h(b) * w), at(q, a, h(a) * w), N, mat);
      face(m, at(q, a, -0.9), at(q, b, -0.9), at(q, b, h(b) * 0.3), at(q, a, h(a) * 0.3), N, 11.3);
      band(0.3, 0.36, 16);
      band(0.36, 0.5, 11.3);
      band(0.5, 0.55, 16);
      band(0.55, 0.7, 11.3);
      band(0.7, 1, 16);
    }
    // claws of foam where it breaks
    for (let k = 0; k < 6; k++) {
      const t = 0.66 + k * 0.055,
        [x, y, z] = at(q, t, h(t) * 0.97, 0.05);
      m.spike([x - 0.12, y - 0.05, z], [x + 0.5 - k * 0.03, y - 0.28 - k * 0.05, z + 0.42], 0.17, 0.02, 16);
    }
    // the post behind it
    m.spike(at(q, 0.55, -0.6, -0.5), at(q, 0.55, 1.5, -0.12), 0.09, 0.07, 12);
  }
  // the bar they are nailed to
  m.box(0, 0.05, 0.08, W * 1.55, 0.1, 0.07, 0, 12);
  return m.done();
}
const hbCrests = [];
[-79, -41, -1, 39, 78].forEach((x, k) =>
  [-4, -15, -47, -58, -69].forEach((z, j) => hbCrests.push([x + (j % 2 ? 2.4 : -2.4), z + (k % 2) * 2, j + k])),
);
{
  const things = places.harbour.things;
  places.harbour.things = (shadow) => {
    things(shadow);
    if (shadow) return;
    const clk0 = iceOn() ? 0 : clk; // in the ice they stand still
    hbSea.junk ||= hbJunkMesh();
    hbSea.crest ||= hbCrestMesh();
    for (const [x, z, k] of hbCrests) {
      const deep = hb.z - z; // as much water in front of it
      if (iceOn() && z > -44) continue;
      if (deep < 2.5 || (!cam.wide && !nearView(x, z, cam.D + 9, cam.D + 9))) continue;
      thing(hbSea.crest, {
        x: x + 1.5 * sin(clk0 * 0.55 + k * PI) * (k % 2 ? 1 : 0.8),
        z,
        y: -1.7 + 1.55 * min(1, (deep - 2.5) / 5) + 0.12 * sin(clk0 * 1.1 + k),
        roll: 0.02 * sin(clk0 * 0.8 + k),
      });
    }
    const g = hb.great;
    hbJunks.forEach(([x, z, yaw, s], k) => {
      if (!cam.wide && cam.p > 0.9 && !nearView(x, z, cam.D + 26, cam.D + 30)) return;
      // the great wave lifts them
      const w = g ? (z - g.z) / max(1, g.tall) : 9,
        up = g && w > -3.4 && w < 1 ? g.tall * 0.62 * sin(clamp((w + 3.4) / 4.4, 0, 1) * PI) : 0;
      thing(hbSea.junk, {
        x,
        z,
        y: -1.1 + 0.22 * sin(clk0 * 0.8 + k * 2) + up,
        yaw,
        s,
        roll: 0.03 * sin(clk0 * 0.7 + k) + (up ? 0.1 * sin(w) : 0),
        tilt: 0.022 * sin(clk0 * 0.55 + k * 3) + (up ? 0.2 * cos(clamp((w + 3.4) / 4.4, 0, 1) * PI) : 0),
      });
    });
  };
}
on('lights', () => {
  if (!inPlace('harbour') || nightK < 0.2) return;
  for (const [x, z, , s] of hbJunks)
    if (abs(x - cam.x) < 60 && abs(z - cam.z) < 60) light(x, z + 12, 17 * s, 6, 2.6 * nightK, 1.3 * nightK, 0.4 * nightK, 0);
});
