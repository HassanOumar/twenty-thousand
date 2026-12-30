// ───────── things that move or stand somewhere else than their mesh was made (ships, loose snow, pearls, arrows): flat colours of the place (style.mats)
const thingProgs = {};
let pThing = null,
  pThingS = null,
  thingPass = null;
// moved, turned about the upright axis, leaning (tilt forward, roll to the side), sx and sy stretch
function placedAt({ x = 0, y = 0, z = 0, yaw = 0, s = 1, sx = s, sy = s, tilt = 0, roll = 0 }) {
  const a = cos(yaw),
    b = sin(yaw),
    c = cos(tilt),
    d = sin(tilt),
    e = cos(roll),
    f = sin(roll),
    t = (p, q, r, k) => [(p * a + r * b) * k, q * k, (r * a - p * b) * k, 0];
  return new Float32Array([...t(e, f * c, f * d, sx), ...t(-f, e * c, e * d, sy), ...t(0, -d, c, s), x, y, z, 1]);
}
const AS_MADE = placedAt({});
// thing(mesh, { x, y, z, yaw, … }, dim): use it inside place.things()
const thing = (mesh, at, dim = 1) => {
  thingPass.use({ uM: at ? placedAt(at) : AS_MADE, uDim: dim });
  mesh.draw();
};
on('drawSolid', (C) => {
  if (!place.things) return;
  // a place may paint its things itself: style.thing, code that may change c (colour), d (ink), key; O and M are place and normal as the mesh was made
  const own = style.thing || '';
  pThing = thingProgs[own] ||= prog(
    `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aM;uniform mat4 uVP,uM;out vec3 vP,vN,vO,vNo;flat out float vM;
void main(){vec4 p=uM*vec4(aP,1);vNo=aN;vP=p.xyz;vN=mat3(uM)*aN;vO=aP;vM=aM.y;gl_Position=uVP*p;}`,
    LIT +
      (own ? style.glsl : '') +
      `uniform vec4 uMat[8];uniform float uDim;in vec3 vP,vN,vO,vNo;flat in float vM;out vec4 o;void main(){vec3 N=normalize(vN),P=vP;vec4 a=texture(uDet,vO.xz/7.+vO.y*.11),b=texture(uDet,vO.xz/53.+vO.y*.07);
 float sh=mix(1.,shad(P,N),uShK),lit=dot(N,uSun)*.5+.5;vec4 m=uMat[clamp(int(vM+.5)-10,0,7)];vec3 c=mix(m.rgb,uPap*1.03,step(.94,m.b))*(1.+((a.b-.5)*.16+(b.r-.5)*.14)*uWash);c=mix(c,c*mix(uLite,vec3(1),.35)*1.1,uNit*.75);
 float d=(1.-smoothstep(.36,.62,lit*mix(.6,1.,sh)+(a.r-.5)*.2*uWash))*(m.r>.9?.12:.34),key=m.a;vec3 O=vO,M=vNo;${own}
 c=inkOn(c,d)+fire(P,N,0.)*(.3+.6*c);float fo=mist(P);o=vec4(mix(c*uDim,uPap,fo),(key+.05*N.x+.04*N.z)*(1.-fo));}`,
  );
  thingPass = pThing;
  pThing.use(C);
  place.things(false);
});
on('drawShadow', (SM) => {
  if (!place.things) return;
  pThingS ||= prog(`layout(location=0) in vec3 aP;uniform mat4 uVP,uM;void main(){gl_Position=uVP*uM*vec4(aP,1);}`, `void main(){}`);
  thingPass = pThingS;
  pThingS.use({ uVP: SM });
  place.things(true);
});
