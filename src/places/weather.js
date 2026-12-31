// ───────── weather in drawn lines: snowflakes, strokes of wind, rain. A place sets the numbers of `weather`; every flake moves on the graphics chip.
const weather = { snow: 0, sign: 0, wind: 0, rain: 0, a: 0, x: 0, z: 0, t: 0 }; // snow, sign (a gust is coming), wind, rain: 0 to 1; a: where the wind blows
on('reset', () => Object.assign(weather, { snow: 0, sign: 0, wind: 0, rain: 0, a: 0 }));
on('step', (dt) => {
  const w = weather,
    v = 0.7 + w.wind * 15;
  w.t += dt;
  w.x += cos(w.a) * v * dt;
  w.z += sin(w.a) * v * dt;
});
let pFlake = null,
  pGust = null,
  pRain = null,
  wxNone = null;
const WX = `uniform mat4 uVP;uniform vec4 uBox;uniform vec4 uGo;uniform float uN;out vec2 q;flat out vec3 r;float h1(float n){return fract(sin(n*12.9898)*43758.5453);}`;
on('drawClear', (C) => {
  const w = weather;
  if (w.snow + w.sign + w.wind + w.rain < 0.01) return;
  wxNone ||= gl.createVertexArray();
  gl.bindVertexArray(wxNone);
  upView(cam.D * 0.1);
  const B = cam.D * 0.88, // the whole picture, however the view is turned
    u = {
      uVP: VP,
      uBox: [upView.x, upView.z, B, cam.D / 50],
      uGo: [w.x, w.z, w.t % 4000, w.a],
      uInk: C.uInk,
      uPap: C.uPap,
      uLite: C.uLite,
      uNit: C.uNit,
      uEye: eye,
    };
  if (w.snow > 0.01) {
    pFlake ||= prog(
      WX +
        `uniform vec3 uEye;uniform float uNear;void main(){float i=float(gl_InstanceID)+uNear*5000.;r=vec3(h1(i+.1),h1(i+7.3),h1(i+3.7));float y=fract(r.z*7.-uGo.z*(1.+.9*r.y)/13.)*13.;
 vec2 p=r.xy*2.*uBox.z+uGo.xy*(.7+.6*r.z)+.6*vec2(sin(uGo.z*.9+i),cos(uGo.z*.7+i*1.7));p=uBox.xy+mod(p-uBox.xy,2.*uBox.z)-uBox.z;
 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float s=(.05+.085*r.x*r.x)*uBox.w*(1.+2.2*uNear);vec3 P=vec3(p.x,y,p.y),f=normalize(uEye-P),X=normalize(cross(vec3(0,1,0),f)),Y=cross(f,X);r.z=smoothstep(0.,1.2,y)*smoothstep(13.,11.,y);if(uNear>.5){P.y=y=8.+y*uBox.w;r.z*=.62;}gl_Position=uVP*vec4(P+(X*q.x+Y*q.y)*s,1);}`,
      `uniform vec3 uInk,uLite;uniform float uNit,uNear;in vec2 q;flat in vec3 r;out vec4 o;void main(){float d=length(q)+.07*(1.-uNear)*sin(atan(q.y,q.x)*5.+r.x*40.);float a=smoothstep(1.,.82-.72*uNear,d)*r.z*(.65+.35*r.y)*(1.-.35*uNear);vec3 c=mix(vec3(1.),uLite*1.25,uNit);c=mix(c,mix(uInk,c,.45),smoothstep(.55,.85,d)*.35*(1.-uNear));o=vec4(c*a,a*.9);}`,
    );
    pFlake.use({ ...u, uNear: 0 });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, (1640 * w.snow * (1 + w.wind)) | 0);
    // a few large ones fall close to the eye
    pFlake.use({ uNear: 1 });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, (134 * w.snow * (1 + w.wind)) | 0);
  }
  const g = max(w.sign * 0.8, w.wind);
  if (g > 0.01) {
    // long strokes with a curl at the head, as the wind is drawn; each lives a little more than a second and starts elsewhere
    pGust ||= prog(
      WX +
        `out float e;void main(){float i=float(gl_InstanceID),k=uGo.z*(.62+.2*h1(i+5.))+h1(i+2.),n=floor(k),l=fract(k);r=vec3(h1(i+n*3.1),h1(i*1.7+n*5.3+9.),h1(i+n));q.x=float(gl_VertexID>>1)/39.;q.y=float(gl_VertexID&1)*2.-1.;
 float t=q.x,L=(10.+9.*r.z)*sqrt(uBox.w),R=(.55+.5*r.x)*sqrt(uBox.w),m=.76,a;vec2 p,d;if(t<m){float z=t/m;p=vec2((z-1.)*L,sin(z*5.+r.x*6.)*.45*(1.-z));d=vec2(1.,cos(z*5.+r.x*6.)*.45*5.*(1.-z)/L);}
 else{a=(t-m)/(1.-m)*5.2;float w=R*(1.-.13*a);float s=r.y<.5?1.:-1.;p=vec2(sin(a)*w,s*(R-cos(a)*w));d=vec2(cos(a),s*sin(a));}
 d=normalize(d);e=smoothstep(l*1.75-.75,l*1.75-.35,t)*smoothstep(l*1.75+.02,l*1.75-.06,t);p+=vec2(-d.y,d.x)*q.y*(.05+.075*sin(3.14*min(1.,t*1.1)))*uBox.w*e;float c=cos(uGo.w),s=sin(uGo.w);vec2 o=r.xy*2.*uBox.z;o=uBox.xy+mod(o-uBox.xy,2.*uBox.z)-uBox.z;
 p=vec2(p.x*c-p.y*s,p.x*s+p.y*c)+o;gl_Position=uVP*vec4(p.x,2.2+2.*r.z,p.y,1);}`,
      `uniform vec3 uInk,uLite;uniform float uNit,uN;in vec2 q;in float e;out vec4 o;void main(){float a=e*uN*.75;o=vec4(mix(uInk,uLite,uNit)*a,a);}`,
    );
    pGust.use({ ...u, uN: g });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 80, (15 + 33 * g) | 0);
  }
  if (w.rain > 0.01) {
    // straight thin lines in two directions, as in a wood print
    pRain ||= prog(
      WX +
        `uniform vec3 uEye;void main(){float i=float(gl_InstanceID);r=vec3(h1(i+.1),h1(i+7.3),h1(i+3.7));float k=uGo.z*(1.7+.5*r.z)+r.x*9.,n=floor(k),y=(1.-fract(k))*20.-3.;vec2 p=vec2(h1(i+n*1.7),h1(i*2.3+n))*2.*uBox.z;p=uBox.xy+mod(p-uBox.xy,2.*uBox.z)-uBox.z;
 q=vec2(gl_VertexID&1,gl_VertexID>>1);vec3 d=normalize(vec3(r.y<.7?.30:.44,-1.,.10)),P=vec3(p.x,0.,p.y)-d*(y+q.y*(2.4+3.4*r.z));P.y=max(P.y,.02);vec3 X=normalize(cross(d,uEye-P));P+=X*(q.x*2.-1.)*.013*uBox.w*(1.+r.x*.5);gl_Position=uVP*vec4(P,1);}`,
      `uniform vec3 uInk,uLite;uniform float uNit,uN;in vec2 q;flat in vec3 r;out vec4 o;void main(){float a=(.30+.22*r.z)*uN;o=vec4(mix(uInk*1.2,uLite*.9,.25+.6*uNit)*a,a*.6);}`,
    );
    pRain.use({ ...u, uN: w.rain });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, (930 * w.rain) | 0);
  }
});
