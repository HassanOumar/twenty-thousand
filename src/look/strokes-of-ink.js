// ───────── each brush leaves its own stroke in the air (the round one: look/fight.js; what they do: weapons/brushes.js)
//   reed: one long thin line, written with a single breath, thick where the point is pressed down; the third shoots out, bends into a hook and comes back
//   broom: a broad dry sweep of many split hairs with paper between them, and dust          torch: the stroke itself burns, and embers fall out of it
const pReedLine = prog(
  `uniform mat4 uVP;uniform vec3 uAt;uniform vec4 uB,uR;out vec2 c;
// uB = direction, which blow, how far it has come, how dry; uR = how long, how far pulled back, how thick, how far beside the line (a hair of ink that flies along)
vec2 way(float u){float s=uB.y<.5?-1.:1.;vec2 q;if(uB.y<1.5)q=vec2(.8+uR.x*u,s*(.62*sin(u*3.1416)-.75*exp(-u*13.)));
 else{float k=min(u/.80,1.),a=max(0.,u-.80)/.20*4.0;q=vec2(.8+uR.x*k,.42*sin(k*6.2832)*(1.-.4*k))+vec2(sin(a),cos(a)-1.)*.85*(1.-.10*a);q.x=mix(q.x,1.3+q.x*.10,uR.y*uR.y);}return q;}
void main(){float u=float(gl_VertexID>>1)/60.,s=float(gl_VertexID&1)*2.-1.;c=vec2(u,s);vec3 f=vec3(sin(uB.x),0.,cos(uB.x)),x=vec3(f.z,0.,-f.x);vec2 q=way(u),d=way(u+.012)-way(u-.012);d/=length(d)+1e-4;
 float w=.055+.17*exp(-pow((u-.055)/.045,2.))+(uB.y<1.5?.15*exp(-pow((u-.60)/.20,2.)):.05*exp(-pow((u-.45)/.2,2.))+.17*exp(-pow((u-.80)/.07,2.)));w*=smoothstep(1.,.80,u)*smoothstep(-.02,.03,u)*uR.z;
 q+=vec2(-d.y,d.x)*(s*w+uR.w);gl_Position=uVP*vec4(uAt+f*q.x+x*q.y+vec3(0.,1.15-.45*u,0.),1);}`,
  `in vec2 c;uniform sampler2D uDet;uniform vec4 uB,uR;uniform float uNit;out vec4 o;void main(){float u=c.x,h=texture(uDet,vec2(u*.8+uB.x,c.y*.16+.3)).b,n=texture(uDet,vec2(u*2.1,c.y*.3)+uB.x).r,head=uB.z*1.08;
 float a=smoothstep(1.,.72,abs(c.y)+(h-.45)*.5)*smoothstep(head,head-.02,u)*smoothstep(uB.w*1.3-.15,uB.w*1.3+.05,h*.6+u*.45+.12);
 vec3 ink=mix(vec3(.05,.04,.05),mix(vec3(.30,.36,.62),vec3(.74,.86,1.20),smoothstep(.40,.60,n)),uNit),gold=mix(vec3(1.,.66,.12),vec3(1.75,1.08,.32),uNit);
 float g=smoothstep(.42,.12,abs(c.y+.25*sin(u*7.)))*smoothstep(.40,.50,h+.12);vec3 q=mix(ink,gold,g*.9);q=mix(q,gold*1.15,smoothstep(head-.10,head,u)*(1.-uB.w)*.8);if(uR.w!=0.)a*=.55;o=vec4(q*a,a)*.96;}`,
);
const pBroomSweep = prog(
  `uniform mat4 uVP;uniform vec3 uAt;uniform vec4 uB,uR;out vec2 c;void main(){float u=float(gl_VertexID>>1)/60.,v=float(gl_VertexID&1);c=vec2(u,v);float a=uB.x+(.5-u)*uR.z*(uB.y<.5||uB.y>1.5?-1.:1.),r=mix(uR.x,uR.y*(1.-.05*u),v);gl_Position=uVP*vec4(uAt+vec3(sin(a)*r,.22+.25*v,cos(a)*r),1);}`,
  `in vec2 c;uniform sampler2D uDet;uniform vec4 uB,uR;uniform float uNit;out vec4 o;void main(){float u=c.x,head=uB.z*1.10,k=c.y*(uR.y-uR.x)*8.5+(texture(uDet,vec2(u*.35+uR.w,c.y*.07)).r-.5)*4.2*u+(texture(uDet,vec2(u*.13-uR.w,c.y*.21)).b-.5)*3.4,id=floor(k),tuft=texture(uDet,vec2(uR.w*3.,c.y*.42)).r;vec3 h=fract(sin(vec3(id*12.99,id*78.23,id*39.35)+uR.w*91.)*43758.55);
 float lag=.16*h.x,n=texture(uDet,vec2(u*.9+h.y*3.,id*.137+uR.w)).b,wet=1.-smoothstep(.10,1.05,u+.35*h.z-.1),x=abs(fract(k)-.5)*2.;
 float w=mix(.10,.98,wet)*(.45+.55*h.y)*smoothstep(.34,.56,tuft+.30*wet),a=smoothstep(w+.16,w-.06,x+(n-.5)*.3)*smoothstep(head-lag,head-lag-.03,u)*smoothstep(.0,.05+.10*h.z,u)*step(u,1.-.22*h.x);
 a*=smoothstep(.30+.9*uB.w,.42+.9*uB.w,n*.75+.35*wet+.12);vec3 ink=mix(mix(vec3(.10,.075,.07),vec3(.30,.21,.15),h.z),mix(vec3(.46,.50,.68),vec3(.88,.93,1.08),h.z),uNit),straw=mix(vec3(.90,.62,.20),vec3(1.55,1.,.36),uNit);
 o=vec4(mix(ink,straw,step(.80,h.y))*a,a)*.92;}`,
);
const pTorchFire = prog(
  `uniform mat4 uVP;uniform vec3 uAt;uniform vec4 uB,uR;out vec2 c;void main(){float u=float(gl_VertexID>>1)/60.,v=float(gl_VertexID&1);c=vec2(u,v);vec3 p;
 if(uB.y<1.5){float a=uB.x+(.5-u)*uR.z*(uB.y<.5?-1.:1.),r=uR.y*mix(.42,1.42,v);p=uAt+vec3(sin(a)*r,1.1-.5*u+.55*v,cos(a)*r);}
 else{float a=mix(-.30,1.55,u),r=mix(uR.y*.62,uR.y,smoothstep(.2,.9,u));vec3 f=vec3(sin(uB.x),0.,cos(uB.x)),x=vec3(f.z,0.,-f.x);p=uAt+f*sin(a)*r+vec3(0,max(.12,.2+cos(a)*r*.72),0)+x*(v-.5)*2.7;}
 gl_Position=uVP*vec4(p,1);}`,
  `in vec2 c;uniform sampler2D uDet;uniform vec4 uB,uR;uniform float uNit,uTT;out vec4 o;void main(){float u=c.x,head=uB.z*1.12,up=uB.y<1.5?c.y:abs(c.y-.5)*2.,n=textureLod(uDet,vec2(u*.42+uR.w-uTT*.06,up*.075-uTT*.30),2.).b,m=textureLod(uDet,vec2(u*.95+uR.w,up*.16-uTT*.62),2.).r;
 float full=smoothstep(0.,.22,u)*smoothstep(head+.02,head-.10,u)*(uB.y<1.5?1.:smoothstep(1.,.74,u+.16*up*up+(n-.5)*.35))*(1.-uB.w*uB.w),H=(.10+1.05*smoothstep(.34,.66,n*.62+m*.42))*full*(.55+.45*u),root=uB.y<1.5?.16*(1.-full)+.05:-1.,d=min(H-up,(up-root)*1.6),a=smoothstep(0.,.06,d)*smoothstep(.02,.14,full);
 float t=clamp((H-up)/max(H,.2)-.2*uB.w,0.,1.);vec3 q=mix(mix(vec3(.80,.17,.03),vec3(1.5,.24,.05),uNit),mix(vec3(1.,.56,.10),vec3(2.1,.90,.20),uNit),smoothstep(.10,.38,t));q=mix(q,mix(vec3(1.,.86,.44),vec3(2.5,1.9,.85),uNit),smoothstep(.45,.85,t));
 q=mix(mix(vec3(.17,.06,.04),vec3(.40,.07,.04),uNit),q,smoothstep(.015,.075,d)); // a dark rim, so that it stands out from bright paper too
 float coal=smoothstep(.13,.05,abs(up-root-.07)+(m-.5)*.10)*full*step(uB.y,1.5);q=mix(q,mix(vec3(.08,.06,.07),vec3(.16,.10,.14),uNit),coal*.9);a=max(a,coal*(1.-uB.w));o=vec4(q*a,a);}`,
);
// one stroke s (look/fight.js) with everything that belongs to it; C: the values of this picture
const TOOL_STROKE = (() => {
  const go = (p, C, s, uB, uR) => {
    p.use({ uVP: C.uVP, uAt: [s.x, 0, s.z], uB, uR, uDet: 3, uNit: C.uNit, uTT: clk });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 122);
  };
  return {
    reed(C, s, sweep, dry) {
      const third = s.n === 2,
        out = 1 - (1 - min(1, s.t / (third ? 0.2 : 0.13))) ** 2,
        back = third ? clamp((s.t - 0.24) / PULL.sec, 0, 1) : 0,
        old = third ? clamp((s.t - 0.42) / 0.34, 0, 1) : clamp((s.t - 0.2) / 0.3, 0, 1),
        far = (s.r || 7.2) - 0.8;
      for (const side of third ? [-0.85, 0.85, 0] : [0.5, 0])
        go(pReedLine, C, s, [s.a, s.n, out, old], [far * (side ? 0.8 : 1), back, side ? 0.4 : 1.55, side]);
      return true;
    },
    broom(C, s) {
      const third = s.n === 2,
        way = clamp((s.t - 0.05) / ((s.hit || 0.17) * 1.7), 0, 1);
      go(
        pBroomSweep,
        C,
        s,
        [s.a, s.n, way * way * (3 - 2 * way), clamp((s.t - (s.hit || 0.17) * 1.8) / 0.34, 0, 1)],
        [1.15, (s.r || 4.1) * (third ? 1.04 : 1), 2 * (s.half || 1.25), s.sd],
      );
      return true;
    },
    torch(C, s, sweep, dry) {
      if (s.t > 0.62) return true;
      go(
        pTorchFire,
        C,
        s,
        [s.a, s.n, s.n === 2 ? sweep * sweep : sweep, clamp((s.t - s.hit * 1.2) / 0.36, 0, 1)],
        [0, s.r || 3, 2 * (s.half || FIGHT_STROKE.half), s.sd],
      );
      return true;
    },
  };
})();
// what flies off them: dust from the broom, sparks and a little light from the fire brush
on('strike', (s) => {
  const wide = s.half || 1;
  if (hero.brush === 'broom')
    for (let k = 0; k < (s.heavy ? 22 : 13); k++) {
      const q = rr(-1, 1),
        a = s.a + q * wide,
        r = rr(1.4, s.r || 4);
      later(0.06 + 0.16 * (s.n === 2 ? 1 - q : 1 + q) * 0.5, () =>
        puff(
          s.x + sin(a) * r,
          0.2,
          s.z + cos(a) * r,
          sin(a) * rr(2, 5),
          rr(0.3, 1),
          cos(a) * rr(2, 5),
          rr(0.6, 1.3),
          rr(0.5, 1),
          0.62,
          0.52,
          0.4,
          0.5,
        ),
      );
    }
  if (hero.brush === 'torch')
    for (let k = 0; k < (s.heavy ? 20 : 12); k++) {
      const a = s.a + rr(-1, 1) * wide,
        r = rr(1, s.r || 3);
      later(rr(0.02, 0.14), () =>
        part(
          s.x + sin(a) * r,
          rr(0.7, 1.4),
          s.z + cos(a) * r,
          sin(a) * rr(1, 5),
          rr(1.5, 4),
          cos(a) * rr(1, 5),
          rr(0.4, 0.9),
          rr(0.07, 0.13),
          0,
          1.2,
          5,
          3,
          1.3,
          0.25,
        ),
      );
    }
});
on('lights', () => {
  if (hero.brush === 'torch' && hero.alive) {
    const t = brushTip(),
      b = fight.blow ? 1.6 : 1;
    light(t.x, t.z, 3.4 * b, 1.8, 1.5 * b, 0.62 * b, 0.13, 0.4);
  }
  for (const o of brands) light(o.x, o.z, 6, 1.6, 3, 1.3, 0.25, 0.5);
});
// the spark of the fire brush on its way: a ball of fire with a halo
on('drawClear', (C) => {
  if (!brands.length) return;
  gl.bindVertexArray(vNone);
  for (const o of brands) {
    pEmber.use({
      uVP: C.uVP,
      uAt: [o.x, 0.9, o.z],
      uX: cam.v.x,
      uY: cam.v.y,
      uS: 1.7 + 0.15 * sin(clk * 31),
      uKind: [0, clk * 0.5],
      uDet: 3,
      uNit: C.uNit,
    });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    pLineFire.use({ uVP: C.uVP, uAt: [o.x, 0.45, o.z], uX: cam.v.x, uS: [0.55, 1.35], uDet: 3, uNit: C.uNit, uTT: clk });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
});
