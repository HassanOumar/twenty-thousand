// ───────── the hero wears what he has won: every place that is won gives its colour back to the world, and to him
//   pit: a seam of gold · river: green lining · town: a richer red, lanterns on the scarf · wall: plum blossom on sleeve and hat · harbour: blue waves at the hem
//   palace: the night with small stars inside the coat and at the end of the scarf
//   wearsIt('river')   true if he has won it: for everything that draws him on paper (map, scenes); the colours for that are in JOURNEY
//   He stays a clear red figure from afar: these are trims and linings, never whole parts of him.
const JOURNEY = { pit: '#d99a2b', river: '#2b8a6c', town: '#e8862a', wall: '#e58ba0', harbour: '#2f58a6', palace: '#12142c' };
const wears = new Float32Array(6); // how much of each one sees: a new one grows in within two seconds; for the shaders: uWon[0] = pit, river, town, uWon[1] = wall, harbour, palace
const wearsIt = (id) => (wearsIt.all ? wearsIt.all.includes(id) : save.get('best.' + id + '.won', 0) > 0); // wearsIt.all = ['pit']: to try it out
{
  let at = -1;
  const goal = [0, 0, 0, 0, 0, 0];
  on('uniforms', (C) => {
    if (drawT - at > 0.5 || at < 0 || drawT < at) {
      Object.keys(JOURNEY).forEach((id, k) => (goal[k] = wearsIt(id) ? 1 : 0));
      if (at < 0) wears.set(goal);
      at = drawT;
    }
    for (let k = 0; k < 6; k++) wears[k] += clamp(goal[k] - wears[k], -0.03, 0.008);
    C.uWon = wears;
  });
}
const NIGHT_CLOTH = `
// the night in a cloth: q in metres
vec3 nightCloth(vec2 q,float px,float nit){vec2 g=q*13.,i=floor(g);vec3 h=fract(sin(vec3(dot(i,vec2(12.99,78.23)),dot(i,vec2(39.35,11.14)),dot(i,vec2(73.16,52.24))))*43758.55);float r=length(fract(g)-.5-(h.yz-.5)*.5)/13.;
 return mix(mix(vec3(.05,.055,.15),vec3(.06,.08,.24),nit),mix(vec3(1.,.93,.72),vec3(1.7,1.55,1.15),nit),step(.42,h.x)*smoothstep(.008+.012*h.y+px*.5,.004,r));}`;
// for the fragment shader of the figures (soldiers/figure-paint.js): q = place on the figure as it was built, lit = light on the cloth, px = metres per point of the picture
const JOURNEY_PAINT = `uniform vec3 uWon[2];${NIGHT_CLOTH}
float petals(vec3 q,vec3 at,vec3 n,float r){vec3 d=q-at,u=normalize(cross(n,vec3(.2,.1,1.))),v=cross(n,u);vec2 p=vec2(dot(d,u),dot(d,v));return dot(d,n)<-.06?1.:length(p)-r*(.70+.30*abs(cos(atan(p.y,p.x)*2.5)));}
void journey(inout vec3 c,inout float key,vec3 q,float lit,float px,vec4 dt){
 vec3 gold=vec3(.97,.68,.15)*lit*1.05,green=mix(vec3(.10,.47,.34),vec3(.08,.50,.36),uNit)*lit,rose=mix(vec3(.96,.56,.66),vec3(.98,.60,.74),uNit)*lit;
 float an=atan(q.x,q.z),w=max(.011,px*.75),e=px*.6+.002,sx=sign(q.x);bool coat=vM==30.||vM==31.;
 if(coat)c=mix(c,vec3(.80,.075,.045)*lit*(.9+.2*dt.b),.55*uWon[0].z);
 if(coat&&q.y<.66){
  // the coat stands open in front: there one sees what it is lined with
  float ow=mix(.10,.62,smoothstep(.66,.27,q.y)),in1=smoothstep(ow+.04,ow-.04,abs(an)),lined=max(uWon[0].y,uWon[1].z);
  float crest=.385+.030*abs(sin(an*7.)),sea=smoothstep(crest+e,crest-e,q.y)*uWon[1].y*(1.-in1*lined);
  vec2 s=vec2(an*7./3.1416,(q.y-.26)/.052);s.x+=.5*mod(floor(s.y),2.);vec2 f=vec2(fract(s.x)-.5,fract(s.y));float ring=abs(length(f*vec2(1.5,.8))-.55);
  c=mix(c,mix(vec3(.13,.29,.62)*lit,vec3(.90,.93,.92)*lit,max(smoothstep(.16,.05,ring)*.75,smoothstep(w*1.3+e,w*1.3,abs(q.y-crest)))),sea);
  c=mix(c,mix(green,nightCloth(vec2(an*.36,q.y),px,uNit)*mix(1.,1.25,uNit),uWon[1].z*mix(1.,smoothstep(ow-.12,ow-.18,abs(an)),uWon[0].y)),in1*lined);
  float seam=smoothstep(w+e,w,min(abs(abs(an)-ow)*.36,min(abs(q.y-.285),uWon[1].y>.5?1.:abs(q.y-.350))));c=mix(c,gold,seam*uWon[0].x);}
 else if(vM==30.&&abs(q.x)>.20){ // the sleeves: a green cuff with a seam, plum blossom above it
  vec3 a=sx<0.?vec3(-.30,.82,.03):vec3(.32,.86,.08),b=sx<0.?vec3(-.32,.66,.14):vec3(.33,.86,.28),d=b-a;float t=dot(q-a,d)/dot(d,d);
  c=mix(c,green,smoothstep(.62,.66,t)*uWon[0].y);c=mix(c,gold,smoothstep(w+e,w,abs(t-.62)*.19)*uWon[0].x);
  float p=min(petals(q,a+vec3(sx*.05,.05,-.02),normalize(vec3(sx*.8,.8,.1)),.075),petals(q,a+vec3(-sx*.07,.10,.0),normalize(vec3(sx*.2,1.,-.1)),.05));
  c=mix(c,mix(rose,vec3(1.,.95,.88)*lit,smoothstep(-.035,-.06,p)),smoothstep(e,-e,p)*uWon[1].x);}
 else if(vM==31.)c=mix(c,gold,smoothstep(w+e,w,abs(q.y-1.075))*uWon[0].x);
 if((vM==32.||vM==35.)&&q.y>1.2&&length(q.xz)>.12){ // the hat: a gold thread in its band, a blossom tucked into it
  if(vM==35.&&q.y>1.36&&q.y<1.44)c=mix(c,gold,smoothstep(w*.55+e,w*.55,abs(length(q.xz+vec2(0.,.04))-.238))*uWon[0].x);
  vec2 f1=q.xz-vec2(.27,.03),f2=q.xz-vec2(.22,.22);float p=min(length(f1)-.115*(.66+.34*abs(cos(atan(f1.y,f1.x)*2.5))),length(f2)-.075*(.66+.34*abs(cos(atan(f2.y,f2.x)*2.5+.6))));
  c=mix(c,vec3(.45,.10,.18)*lit,smoothstep(w+e,-e,p)*uWon[1].x);c=mix(c,mix(rose,vec3(1.,.95,.86)*lit,smoothstep(-.05,-.08,p)),smoothstep(e,-e,p)*uWon[1].x);}}
`;
// the scarf: the same red as ever, and on it what he has won. c.x = 0 at the neck to 1 at the end, c.y from edge to edge
const pScarf = prog(
  `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aM;uniform mat4 uVP;out vec3 vP,vN;out vec2 c;void main(){vP=aP;vN=aN;c=vec2(float(gl_VertexID>>1)/10.,float(gl_VertexID&1)*2.-1.);gl_Position=uVP*vec4(aP,1);}`,
  `in vec3 vP,vN;in vec2 c;uniform sampler2D uDet;uniform float uNit;uniform vec3 uSun;uniform vec3 uWon[2];out vec4 o;${NIGHT_CLOTH}
void main(){vec3 N=normalize(vN);if(N.y<0.)N=-N;vec4 a=texture(uDet,vP.xz/7.+vP.y*.1);float px=fwidth(c.x)*1.9,lit=(.82+.36*a.b)*mix(1.,.72,1.-smoothstep(.3,.6,dot(N,uSun)*.5+.5)),L=lit*mix(1.,1.30,uNit),v=abs(c.y),e=fwidth(c.y);
 vec3 k=mix(vec3(.86,.15,.07),vec3(.80,.09,.055),uWon[0].z)*lit*mix(1.,1.12,uNit);
 float b=smoothstep(.62,.86,c.x+(a.r-.5)*.22)*uWon[1].z;
 // lanterns, one behind the other
 vec2 q=vec2(fract(c.x*4.2+.25)-.5,c.y);float r=length(q*vec2(2.9,1.55)),l=smoothstep(1.+e*1.5,1.,r)*step(.08,c.x)*step(c.x,.88)*uWon[0].z*(1.-b);
 k=mix(k,mix(vec3(.98,.63,.20)*L,vec3(1.75,.95,.30),uNit)*(1.-.30*smoothstep(.10,.02,abs(fract(q.y*2.2)-.5)))*(1.08-.35*r),l);
 k=mix(k,nightCloth(vec2(c.x*1.9,c.y*.16),px,uNit)*mix(1.,1.3,uNit),b);
 k=mix(k,vec3(.13,.29,.62)*L,smoothstep(.93,.95,c.x)*uWon[1].y*(1.-b));
 float m=.80-.30*smoothstep(.0,.4,e);k=mix(k,vec3(.10,.47,.34)*L,smoothstep(m-.30,m-.26,v)*step(v,m)*uWon[0].y*(1.-l)*.0);
 k=mix(k,vec3(.97,.68,.15)*L*1.05,smoothstep(m-e*.5,m+e*.5,v)*uWon[0].x);o=vec4(k,2.1);}`,
);
