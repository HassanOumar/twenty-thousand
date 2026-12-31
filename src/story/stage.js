// ───────── the stage of the tale: a painted scroll that comes alive. Everything is brush strokes, washes and cut figures, made new for every picture.
//   stage.play('name', next)    plays a scene of `tales` (93-*, 94-*); next() is called once at its end, also when it is skipped. Returns { then(f) }
//   stage.on                    a scene is running          stage.skip()    leave it at once (stage.leave(): and those that would follow)         stage.said    the scene before this night has told what there is to tell
// A scene: tales.name = { title, len, mood, say: [[from, to, 'one short sentence', { at: [x, y] }]], cues: [[second, f]], draw(P, t, dt) { … } }
// A scene of several pictures: `pics` instead of len, say, cues and draw: [{ len, say: [[from, 'a sentence']], cues: [[second, f]], mood, draw(P, s, t) }], all seconds
//   counted from the beginning of the picture. A key or a click goes to the next picture, holding it leaves the scene. A sentence without an end stays to the end of its picture.
//   a picture with `wakes` (only the last one) goes over into the night that has just begun; told from a page the scene ends before it
//   stage.still(draw, wide, name)   paints one picture and gives it back as a canvas (only while a page covers the battle)
// Lengths on the scroll: the picture is 16 wide and 9 high (at zoom 1), the middle is 0, 0, y goes up. Times are seconds; at 92 beats a minute a bar is 2.61 s.
//   P.night(k)    paper from day (0) to deep night (1)      P.grey(k)   the paper loses its warmth       P.cam   { x, y, z } where we look; z = zoom
//   P.layer(k)    how near the next things are: 1 on the paper, 0.3 far away, 1.6 in front (they pass faster when the camera glides)
//   P.push(x, y, turn, sx, sy) … P.pop()   things that belong together
//   P.fill(points, o)     a flat shape   { ink, ink2: ink at its foot, col, k: how strong, a, a2: covering at its foot, key: outline group (0 none), part: how much has flowed in, body, line, soft }
//   P.stroke(points, o)   a brush stroke, points [x, y, w]   { w, col, k, a, part: how much is painted, dry, seed }
//     flat: painted onto what is there already, without an outline of its own     tint: [[x, y, rx, ry, col, k, soft, how], …]  soft patches that end with the shape:
//     how = 'mul' (shade, a blush), 'over' (thick colour), 'add' (light); soft 0 to 1, below 0 everything outside of the patch is painted
//     feather: the edge fades out over this length (for a flat shape)
//   P.wash(x, y, rx, ry, col, k, o)   a wet patch of colour      P.glow(x, y, r, col, k)   light      P.spark(x0, y0, x1, y1, w, col, k)   a streak of fire
//   P.soft(x, y, rx, ry, col, k, { how, soft })   the same soft patch without a shape: mist, smoke, a shadow on the ground
//   P.sees(x, y, r)                   is it in the picture at all
//   P.near()                          how large a length of 1 is in the picture just now (the picture is 9 high): who is large gets finer strokes
//   P.flood = [[x, y, r, v], …]       inside the circle there is v colour (0 to 1), P.hue is the rest: so colour runs out of a picture and comes back
//   P.lamps = [[x, y, r, col, k], …]  light on paper and figures
//   P.world(k), P.hole(x, y, r, soft) the real battlefield under the paper, seen through a hole that opens like wet ink; P.lead(f) moves its camera
const tales = {};
const sm = (a, b, t) => {
    const k = clamp((t - a) / (b - a), 0, 1);
    return k * k * (3 - 2 * k);
  },
  ramp = (a, b, t) => clamp((t - a) / (b - a), 0, 1),
  // up between a and b, down between c and d
  hump = (a, b, c, d, t) => sm(a, b, t) * (1 - sm(c, d, t));

const stage = (() => {
  const TINT = {
    vermilion: [0.87, 0.2, 0.09],
    gold: [0.94, 0.68, 0.2],
    malachite: [0.14, 0.56, 0.4],
    rose: [0.88, 0.36, 0.5],
    indigo: [0.15, 0.31, 0.62],
    straw: [0.86, 0.68, 0.36],
    red: [0.86, 0.13, 0.05],
    ink: [0.09, 0.08, 0.09],
    clay: [0.66, 0.42, 0.3],
    leaf: [0.45, 0.62, 0.3],
    white: [1, 0.97, 0.9],
    fire: [1, 0.55, 0.16],
    skin: [0.93, 0.76, 0.6],
    pale: [0.8, 0.75, 0.66],
  };
  const rgb = (c) => (typeof c === 'string' ? TINT[c] || TINT.ink : c);

  // ── the brush, on the graphics chip. Every corner: place (2), place on the paper (2) | u, v, ink, cover | colour (3), how strong | kind, part, option, seed
  const FL = 16,
    MAXV = 90000,
    MAXI = 240000;
  const pPage = prog(
    `layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;layout(location=3) in vec4 d;out vec4 A,B,C,D;out vec2 N;void main(){A=a;B=b;C=c;D=d;N=a.xy;gl_Position=vec4(a.xy,0,1);}`,
    LIT +
      `in vec4 A,B,C,D;in vec2 N;uniform vec4 uCam,uFl[8],uLa[6];uniform vec3 uLc[6],uLine2;uniform float uHue,uMul;uniform int uFn,uLn;out vec4 o;
 float only(vec2 s,float k);float hueAt(vec2 s){float h=uHue,n=texture(uDet,s*.09).r-.5,m=texture(uDet,s*.31+.4).b-.5;for(int i=0;i<uFn;i++){vec4 f=uFl[i];float d=length(s-f.xy)+n*1.9+m*.7;h=mix(h,f.w,1.-smoothstep(f.z-.35,f.z+.15,d));}return h;}
 float only(vec2 s,float k){return k>1.5?k-2.:hueAt(s)*k;} // colour that does not run away is sent with 2 more
 vec3 lamp(vec2 s){vec3 l=vec3(0);for(int i=0;i<uLn;i++){vec4 f=uLa[i];vec2 d=s-f.xy;float r=length(d)/f.z;l+=uLc[i]*f.w*(exp(-r*r*2.6)*.75+exp(-r*r*14.)*.5);}return l/(1.+.38*max(l.r,max(l.g,l.b)));}
 // light lies on the paper as fine dust: its grain is equally fine however near the camera is
 float dust(vec2 s){float l=log2(max(4.5/uCam.w,.05)),f=exp2(floor(l));return mix(texture(uDet,s*.62*f).b,texture(uDet,s*1.24*f).b,l-floor(l));}
 void main(){float kind=D.x,part=D.y,opt=D.z,u=B.x,v=B.y,ink=B.z,al=B.w,g;vec2 q=A.zw,s=uCam.xy+N*uCam.zw;vec4 n=texture(uDet,q*.31),w=texture(uDet,q*.047+.3);vec3 c;
 if(kind<.5){c=sheet(q*2.6,g);c=inkOn(c,ink);c+=lamp(s)*(.36+.36*dust(s)+.08*g);o=vec4(c,1);return;}
 if(kind<1.5){ // a flat shape: paper of its own, a wash of ink, a pigment
  if(part<1.)al*=smoothstep(0.,.10,part*1.32-u*.8-n.r*.42);
  if(al<.004)discard;
  float h=only(s,C.a),ca=C.a>1.5?C.a-2.:C.a;vec3 b=mix(sheet(q*2.6+3.,g),uLite*(.86+.28*n.b),uNit*max(opt,0.));vec3 p=C.rgb*(.88+.24*n.b);
  b=mix(b,mix(b*p*1.12,p,clamp(uEdge*.5+uNit*.75+.25,0.,1.)),h);
  float lum=dot(C.rgb,vec3(.3,.6,.1)),d=ink*mix(1.,.55+.8*w.r+.35*(n.r-.5),uWash)+(ca-h)*(1.-lum)*.42;
  c=inkOn(b,d)+(opt<0.?vec3(0):lamp(s)*(.10+.22*dust(s)+.5*b)*(1.-.35*clamp(d,0.,1.)));o=vec4(c*al,al);return;}
 if(kind<2.5){ // a stroke
  float S=D.w,r=abs(v);vec4 m=texture(uDet,vec2(S*.046,v*.085+floor(S*.01)*.37)),e=texture(uDet,q*.29);
  al*=smoothstep(1.,.74,r+(e.r-.5)*.75);float f=opt*(.3+.7*u);al*=1.-smoothstep(.70-.46*f,.80-.34*f,m.b)*min(1.,f*2.2);
  al*=smoothstep(0.,.03,part*1.06-u-m.b*.05);if(al<.01)discard;
  float h=only(s,C.a),ca=C.a>1.5?C.a-2.:C.a;c=mix(uLine2,C.rgb*(.86+.28*m.b),h);c=mix(c,mix(uPap,uLine2,.62),(ca-h)*.55);c+=lamp(s)*.22;o=vec4(c*al,al);return;}
 if(kind<3.5){float r=length(vec2(u,v));float k=max(exp(-r*r*4.)-.0183,0.)*al*(.76+.48*dust(s));o=vec4(C.rgb*k,0);return;}
 if(kind<4.5){ // a streak of fire: by day wet pigment, at night light
  float x=1.-abs(v),y=u;float k=smoothstep(.0,.55,x)*smoothstep(0.,.12,y)*(.25+.75*y);k*=al;float hot=pow(max(x,0.),3.)*y;
  vec3 day=C.rgb*(.92-.1*n.b);o=mix(vec4(day*min(k*1.5,1.),min(k*1.5,1.)),vec4((C.rgb*1.25+hot*.5)*k,k*.35),uNit);return;}
 if(kind<5.5){ // a wet patch
  vec2 t=vec2(u,v);float r=length(t);vec2 a=t/(r+1e-3);float S=D.w,lob=texture(uDet,a*.11+S*5.).r,sp=texture(uDet,a*.42+S*3.).b;vec4 tt=texture(uDet,t*.22+S*7.);
  float R=(.56+.75*(lob-.45)+.30*(tt.r-.5)+.30*pow(max(sp-.45,0.)*2.2,2.))*min(1.,part*1.15);R=min(R,.95);float in1=smoothstep(R,R-opt,r),rim=smoothstep(R-.22,R-.03,r);
  float m=in1*(.55+.45*rim+.5*(tt.r-.45))*al*hueAt(s);m=clamp(m,0.,1.);if(m<.004)discard;
  if(uMul>.5)o=vec4(mix(vec3(1),C.rgb*1.06,m*.9),1);else{m*=.72;o=vec4(C.rgb*(.62+.4*tt.b)*m,m);}return;}
 if(kind<6.5){float k=(1.-v)*(1.-v)*(.6+.8*n.r)*al;o=vec4(mix(uInk,C.rgb,C.a)*k,k);return;} // ink that has gathered along an edge
 if(kind<7.5){o=vec4(C.rgb*al,al*C.a);return;}
 // a soft patch: a breath of colour, shade or light whose edge is only grain
 float r=length(vec2(u,v))+(n.b-.5)*.16+(w.r-.5)*.14,m=opt<0.?smoothstep(1.+opt,1.,r):1.-smoothstep(1.-opt,1.,r);m*=al*(.80+.40*dust(s))*min(1.,part);if(m<.003)discard;m=min(m,1.);
 vec3 y=D.w>1.5?uInk:mix(vec3(dot(C.rgb,vec3(.3,.6,.1))),C.rgb,only(s,C.a));o=uMul>.5?vec4(mix(vec3(1),y,m),1):D.w>.5&&D.w<1.5?vec4(y*m,0):vec4(y*m,m);}`,
  );
  const vb = gl.createBuffer(),
    ib = gl.createBuffer(),
    va = gl.createVertexArray(),
    V1 = new Float32Array(MAXV * FL),
    I1 = new Uint32Array(MAXI);
  gl.bindVertexArray(va);
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, 4, gl.DYNAMIC_DRAW);
  for (let k = 0; k < 4; k++) {
    gl.enableVertexAttribArray(k);
    gl.vertexAttribPointer(k, 4, gl.FLOAT, false, FL * 4, k * 16);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bindVertexArray(null);
  // the last pass: outlines with the brush, the grain of the sheet, and the hole to the battlefield
  const pPagePost = prog(
    QUAD,
    `in vec2 uv;uniform sampler2D uS,uB,uDet;uniform float uT,uNit,uPx,uAsp,uAl;uniform vec2 uRes;uniform vec3 uLine,uInk;uniform vec4 uCam,uHole;out vec4 o;void main(){vec2 nd=uv*2.-1.,g=(uCam.xy+nd*uCam.zw)*2.6;
 vec4 n=texture(uDet,g/3.1),n2=texture(uDet,g/11.);vec2 p=1./uRes;vec2 at=uv+(n.rb-vec2(.47,.5))*p*3.2*uPx*uDry;float w=mix(1.25,.55+1.5*smoothstep(.3,.7,n2.r),min(uDry,1.))*uPx*uLineW*1.15;
 vec4 c=texture(uS,at),a=texture(uS,at+vec2(p.x*w,0)),b=texture(uS,at-vec2(p.x*w,0)),d=texture(uS,at+vec2(0,p.y*w)),e=texture(uS,at-vec2(0,p.y*w));
 float k=max(max(abs(a.a-b.a),abs(d.a-e.a)),max(abs(c.a-.5*(a.a+b.a)),abs(c.a-.5*(d.a+e.a)))*1.4);k=smoothstep(.07,.34,k)*mix(1.,.62+.38*smoothstep(.72,.45,n.b),min(uDry,1.));
 vec3 av=(a.rgb+b.rgb+d.rgb+e.rgb)*.25,q=c.rgb+(c.rgb-av)*.45;q=mix(q,uLine,k*.92);q*=1.+(n.b-.5)*.10*uGrain;q=max(q,0.);q+=texture(uB,uv).rgb*.10;
 vec2 v=abs(uv-.5)*2.;float rim=max(v.x,v.y)+dot(v,v)*.10+(n2.r-.5)*.10;q*=mix(vec3(1),mix(vec3(.80,.70,.55),vec3(.55,.55,.62),uNit),smoothstep(.86,1.22,rim)*uRim);
 float m=max(q.r,max(q.g,q.b));q=m>.8?q*((.8+.2*(1.-exp(-(m-.8)*2.2)))/m)+vec3(.10)*smoothstep(1.2,3.,m):q;q+=(fract(sin(dot(uv+fract(uT),vec2(12.9898,78.233)))*43758.5453)-.5)*.012;
 float al=uAl;if(uHole.z>-9.){float r=length((uv-uHole.xy)*vec2(uAsp,1))+(n2.r-.47)*.42+(n.r-.47)*.12;float h=smoothstep(uHole.z-uHole.w,uHole.z,r);q=mix(q,q*mix(uInk,vec3(1),.35),4.*h*(1.-h)*.55*step(.001,uHole.z));al*=h;}
 o=vec4(q*al,al);}`,
  );

  // ── points
  const smoothed = new WeakMap();
  // a soft curve through points; closed: a shape
  function curve(p, closed, step = 0) {
    let o = smoothed.get(p);
    if (o) return o;
    o = [];
    const n = p.length,
      m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const a = p[closed ? (i + n - 1) % n : max(0, i - 1)],
        b = p[i],
        c = p[(i + 1) % n],
        d = p[closed ? (i + 2) % n : min(n - 1, i + 2)],
        q = step || clamp(Math.ceil(hypot(c[0] - b[0], c[1] - b[1]) * 5), 3, 9);
      for (let k = 0; k < q; k++) {
        const t = k / q,
          t2 = t * t,
          t3 = t2 * t,
          e = [];
        for (let j = 0; j < b.length; j++)
          e.push(0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3));
        if (e.length > 2) e[2] = max(0.02, e[2]);
        o.push(e);
      }
    }
    if (!closed) o.push([...p[n - 1]]);
    smoothed.set(p, o);
    return o;
  }
  // a closed outline into triangles (ears are cut off one by one)
  const cutUp = new WeakMap();
  function triangles(p) {
    let o = cutUp.get(p);
    if (o) return o;
    o = [];
    const n = p.length,
      l = [];
    let A = 0;
    for (let i = 0, j = n - 1; i < n; j = i++) A += p[j][0] * p[i][1] - p[i][0] * p[j][1];
    for (let i = 0; i < n; i++) l.push(A > 0 ? i : n - 1 - i);
    const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    let misses = 0,
      k = 0;
    while (l.length > 3) {
      const m = l.length,
        ia = l[(k + m - 1) % m],
        ib1 = l[k % m],
        ic = l[(k + 1) % m],
        a = p[ia],
        b = p[ib1],
        c = p[ic];
      let ok = area(a, b, c) > 1e-9;
      if (ok)
        for (const q of l) {
          if (q === ia || q === ib1 || q === ic) continue;
          const e = p[q];
          if (area(a, b, e) > 0 && area(b, c, e) > 0 && area(c, a, e) > 0) {
            ok = false;
            break;
          }
        }
      if (ok || misses > m) {
        if (ok) o.push(ia, ib1, ic);
        l.splice(k % m, 1);
        misses = 0;
      } else {
        k++;
        misses++;
      }
      k %= l.length;
    }
    if (l.length === 3) o.push(l[0], l[1], l[2]);
    cutUp.set(p, o);
    return o;
  }

  // ── the painter: what a scene draws with
  const WHITE = [1, 1, 1],
    CORNERS = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ],
    mood = { nit: 0, grey: 0 };
  let nv = 0,
    ni = 0,
    list = [], // [how it is laid on, outline group, first index]
    M = [1, 0, 0, 1, 0, 0],
    pile = [],
    depth = 1,
    zs = 1, // size of the present layer on the screen
    asp = 16 / 9,
    hw = 8,
    hh = 4.5,
    strokeNo = 0,
    worldK = 0,
    hole = null;
  let zoom = 1;
  const P = {
    cam: {
      x: 0,
      y: 0,
      get z() {
        return zoom;
      },
      // the size of the present layer goes with it at once, not only in the next picture
      set z(v) {
        zoom = v;
        P.layer(depth);
      },
    },
    flood: [],
    lamps: [],
    hue: 1,
    pure: false, // while true, colours stay whatever P.flood and P.hue say
    get asp() {
      return asp;
    },
    // half of what is seen
    get w() {
      return hw / P.cam.z;
    },
    get h() {
      return hh / P.cam.z;
    },
    get nit() {
      return mood.nit;
    },
    night(k) {
      mood.nit = k;
    },
    grey(k) {
      mood.grey = k;
    },
    layer(k) {
      depth = k;
      const far = 1 / k - 1 + 1 / P.cam.z;
      zs = far > 0.04 ? 1 / k / far : 0;
      return P;
    },
    push(x, y, turn = 0, sx = 1, sy = sx) {
      pile.push(M);
      const c = cos(turn),
        s = sin(turn),
        [a, b, d, e, X, Y] = M;
      M = [(a * c + d * s) * sx, (b * c + e * s) * sx, (d * c - a * s) * sy, (e * c - b * s) * sy, a * x + d * y + X, b * x + e * y + Y];
      return P;
    },
    pop() {
      M = pile.pop();
      return P;
    },
    // a place in the present group, on the paper
    at: (x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]],
    size: () => sqrt(abs(M[0] * M[3] - M[1] * M[2])),
    near: () => P.size() * zs,
    // is a thing at x, y in the picture, when it reaches r far? Who paints hundreds of things leaves out the others
    sees(x, y, r = 0) {
      const X = M[0] * x + M[2] * y + M[4],
        Y = M[1] * x + M[3] * y + M[5],
        q = r * P.size() * zs;
      return abs((X - P.cam.x * depth) * zs) < hw + q && abs((Y - P.cam.y * depth) * zs) < hh + q;
    },
    // how many corners this picture has so far (MAXV at most)
    get corners() {
      return nv;
    },
    paper(ink = 0, foot = ink) {
      lay('over', 0);
      const o = nv;
      for (const [x, y] of CORNERS)
        corner(x, y, P.cam.x + (x * hw) / P.cam.z, P.cam.y + (y * hh) / P.cam.z, 0, 0, y > 0 ? ink : foot, 1, WHITE, 0, 0, 1, 0, 0);
      quad(o);
    },
    fill(p, o = {}) {
      const { ink = 0, ink2 = ink, a = 1, a2 = a, col = 'ink', k = col === 'ink' ? 0 : 1, key = 0.5, part = 1, body = 0.9, soft = false, dir } = o;
      if (!zs || part <= 0 || (a <= 0 && a2 <= 0)) return;
      const q = soft ? curve(p, true) : p,
        t = triangles(q),
        c = rgb(col);
      if (nv + q.length > MAXV - 9 || ni + t.length > MAXI - 9) return;
      let x0 = 1e9,
        x1 = -1e9,
        y0 = 1e9,
        y1 = -1e9;
      for (const e of q) {
        x0 = min(x0, e[0]);
        x1 = max(x1, e[0]);
        y0 = min(y0, e[1]);
        y1 = max(y1, e[1]);
      }
      if (o.flat) lay('ink', 0);
      else lay('over', key * (part < 1 ? sm(0.7, 1, part) : 1));
      const n0 = nv,
        iw = 1 / (x1 - x0 || 1),
        ih = 1 / (y1 - y0 || 1);
      for (const e of q) {
        const f = (y1 - e[1]) * ih,
          u = dir === 'down' ? f : dir === 'up' ? 1 - f : dir === 'left' ? (x1 - e[0]) * iw : (e[0] - x0) * iw;
        put(e[0], e[1], u, 0, lerp(ink, ink2, f), lerp(a, a2, f), c, (P.pure || o.pure) && k ? k + 2 : k, 1, part, body, 0);
      }
      for (let i = 0; i < t.length; i++) I1[ni++] = n0 + t[i];
      if (o.tint) for (const e of o.tint) patch(q, t, e, a, part, o.pure);
      if (o.feather) feather(q, o.feather, a, c, k);
      if (o.rim) rim(q, o.rim, (o.rimA ?? 0.5) * a * sm(0.5, 1, part));
      if (o.line) {
        const l = q.concat([q[0]]);
        P.stroke(l, { w: o.line, dry: o.dry ?? 0.35, part: o.linePart ?? part, a: o.lineA ?? 1, seed: o.seed, raw: true, col: o.lineCol, even: 0.5 });
      }
    },
    // points [x, y] or [x, y, how wide (1 = w)]
    stroke(p, o = {}) {
      const { w = 0.06, col = 'ink', k = col === 'ink' ? 0 : 1, a = 1, part = 1, dry = 0.4, raw = false, even = 0 } = o;
      if (!zs || part <= 0 || a <= 0) return;
      const q = raw || p.length < 3 ? p : curve(p, false),
        n = q.length,
        c = rgb(col),
        z = P.size(),
        seed = o.seed ?? strokeNo++,
        kk = (P.pure || o.pure) && k ? k + 2 : k;
      if (n < 2 || nv + n * 2 > MAXV - 9 || ni + n * 6 > MAXI - 9) return;
      let L = 0;
      for (let i = 1; i < n; i++) L += hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
      lay('ink', 0);
      let s = 0;
      const n0 = nv;
      for (let i = 0; i < n; i++) {
        const e = q[i],
          b = q[max(0, i - 1)],
          f = q[min(n - 1, i + 1)];
        let dx = f[0] - b[0],
          dy = f[1] - b[1];
        const l = hypot(dx, dy) || 1;
        dx /= l;
        dy /= l;
        if (i) s += hypot(e[0] - b[0], e[1] - b[1]);
        const u = s / (L || 1),
          // the brush touches, swells, and leaves
          shape = even
            ? 1 - even * 0.5 * abs(sin(u * 9 + seed))
            : min(1, 0.35 + u * 7) * (0.62 + 0.38 * sin(PI * min(1, u * 1.15))) * min(1, 0.18 + (1 - u) * 5),
          r = (w / 2) * (e[2] ?? 1) * shape,
          S = (s * z) / max(0.05, w * z * 0.6) + (seed % 97) * 100;
        put(e[0] - dy * r, e[1] + dx * r, u, -1, 0, a, c, kk, 2, part, dry, S);
        put(e[0] + dy * r, e[1] - dx * r, u, 1, 0, a, c, kk, 2, part, dry, S);
        if (i) strip(n0 + i * 2);
      }
    },
    wash(x, y, rx, ry, col, k = 0.8, o = {}) {
      if (!zs || k <= 0 || (o.part ?? 1) <= 0 || nv > MAXV - 9) return;
      const n0 = nv,
        c = rgb(col);
      lay(mood.nit > 0.5 ? 'ink' : 'mul', 0);
      for (const [u, v] of CORNERS)
        put(x + u * rx, y + v * ry, u, v, 0, k, c, 1, 5, o.part ?? 1, o.edge ?? 0.12, (abs(o.seed ?? x * 1.7 + y * 3.1) % 7) + 7);
      quad(n0);
    },
    soft(x, y, rx, ry, col = 'ink', k = 0.5, o = {}) {
      if (!zs || k <= 0.003) return;
      patch(
        CORNERS.map(([u, v]) => [x + u * rx, y + v * ry]),
        [0, 1, 2, 0, 2, 3],
        [x, y, rx, ry, col, k, o.soft ?? 1, o.how || 'over'],
        1,
        1,
        o.pure,
      );
    },
    glow(x, y, r, col = 'fire', k = 1) {
      if (!zs || k <= 0.003 || nv > MAXV - 9) return;
      const n0 = nv,
        c = rgb(col);
      lay('add', 0);
      for (const [u, v] of CORNERS) put(x + u * r, y + v * r, u, v, 0, k, c, 1, 3, 1, 0, 0);
      quad(n0);
    },
    spark(x0, y0, x1, y1, w, col = 'fire', k = 1) {
      if (!zs || k <= 0.01 || nv > MAXV - 99) return;
      const dx = x1 - x0,
        dy = y1 - y0,
        l = hypot(dx, dy) || 1e-4,
        nx = (-dy / l) * w,
        ny = (dx / l) * w,
        n0 = nv,
        c = rgb(col);
      lay('ink', 0);
      put(x0 - nx * 0.3, y0 - ny * 0.3, 0, -1, 0, k, c, 1, 4, 1, 0, 0);
      put(x1 - nx, y1 - ny, 1, -1, 0, k, c, 1, 4, 1, 0, 0);
      put(x1 + nx, y1 + ny, 1, 1, 0, k, c, 1, 4, 1, 0, 0);
      put(x0 + nx * 0.3, y0 + ny * 0.3, 0, 1, 0, k, c, 1, 4, 1, 0, 0);
      quad(n0);
    },
    // plain colour without paper: eyes, small lights. glow > 0 shines
    dot(x, y, rx, ry = rx, col = 'ink', a = 1, glow = 0) {
      if (!zs || a <= 0 || nv > MAXV - 99) return;
      lay('ink', 0);
      const n0 = nv,
        c = rgb(col).map((v) => v * (1 + glow)),
        m = 14;
      put(x, y, 0, 0, 0, a, c, 1, 7, 1, 0, 0);
      for (let i = 0; i < m; i++) put(x + cos((i / m) * TAU) * rx, y + sin((i / m) * TAU) * ry, 0, 0, 0, a, c, 1, 7, 1, 0, 0);
      for (let i = 0; i < m; i++) {
        I1[ni++] = n0;
        I1[ni++] = n0 + 1 + i;
        I1[ni++] = n0 + 1 + ((i + 1) % m);
      }
    },
    world(k) {
      worldK = k;
    },
    hole(x, y, r, soft = 0.5) {
      hole = [x, y, r, soft];
    },
    lead(f) {
      camLead = f;
    },
    curve,
  };
  function lay(mode, key) {
    const l = list[list.length - 1];
    if (!l || l[0] !== mode || l[1] !== key) list.push([mode, key, ni]);
  }
  function corner(X, Y, qx, qy, u, v, ink, a, c, k, kind, part, opt, seed) {
    const o = nv++ * FL;
    V1[o] = X;
    V1[o + 1] = Y;
    V1[o + 2] = qx;
    V1[o + 3] = qy;
    V1[o + 4] = u;
    V1[o + 5] = v;
    V1[o + 6] = ink;
    V1[o + 7] = a;
    V1[o + 8] = c[0];
    V1[o + 9] = c[1];
    V1[o + 10] = c[2];
    V1[o + 11] = k;
    V1[o + 12] = kind;
    V1[o + 13] = part;
    V1[o + 14] = opt;
    V1[o + 15] = seed;
  }
  function put(x, y, u, v, ink, a, c, k, kind, part, opt, seed) {
    const X = M[0] * x + M[2] * y + M[4],
      Y = M[1] * x + M[3] * y + M[5];
    corner(((X - P.cam.x * depth) * zs) / hw, ((Y - P.cam.y * depth) * zs) / hh, X, Y, u, v, ink, a, c, k, kind, part, opt, seed);
  }
  function quad(o) {
    for (const k of [0, 1, 2, 0, 2, 3]) I1[ni++] = o + k;
  }
  function strip(o) {
    for (const k of [-2, -1, 0, -1, 1, 0]) I1[ni++] = o + k;
  }
  // a soft patch, seen only inside the outline q with the triangles t
  function patch(q, t, [x, y, rx, ry, col = 'ink', k = 0.5, soft = 0.9, how = 'mul'], a, part, pure) {
    if (k <= 0.003 || nv + q.length > MAXV - 9 || ni + t.length > MAXI - 9) return;
    lay(how === 'mul' ? 'mul' : 'ink', 0);
    const n0 = nv,
      c = rgb(col),
      h = P.pure || pure || col === 'ink' ? 3 : 1;
    for (const e of q) put(e[0], e[1], (e[0] - x) / rx, (e[1] - y) / ry, 0, k * a, c, h, 8, part, soft, how === 'add' ? 1 : how === 'over' && col === 'ink' ? 2 : 0);
    for (let i = 0; i < t.length; i++) I1[ni++] = n0 + t[i];
  }
  // the edge of a shape fades out over w, as a shadow does or something in mist
  function feather(q, w, a, c, k) {
    const n = q.length;
    if (nv + n * 2 > MAXV - 9 || ni + n * 6 > MAXI - 9) return;
    let A = 0;
    for (let i = 0, j = n - 1; i < n; j = i++) A += q[j][0] * q[i][1] - q[i][0] * q[j][1];
    const sg = A > 0 ? 1 : -1,
      own = c === TINT.ink ? 2 : 0, // the ink of the place
      n0 = nv;
    lay('ink', 0);
    for (let i = 0; i <= n; i++) {
      const b = q[(i + n - 1) % n],
        e = q[i % n],
        f = q[(i + 1) % n],
        dx = f[0] - b[0],
        dy = f[1] - b[1],
        l = hypot(dx, dy) || 1;
      put(e[0], e[1], 0, 0, 0, a, c, k + 2, 8, 1, 1, own);
      put(e[0] + (dy / l) * w * sg, e[1] - (dx / l) * w * sg, 0, 1, 0, a, c, k + 2, 8, 1, 1, own);
      if (i) strip(n0 + i * 2);
    }
  }
  // ink that gathers inside the edge of a shape
  function rim(q, w, a) {
    let A = 0;
    const n = q.length;
    if (nv + n * 2 > MAXV - 9) return;
    for (let i = 0, j = n - 1; i < n; j = i++) A += q[j][0] * q[i][1] - q[i][0] * q[j][1];
    const sg = A > 0 ? 1 : -1;
    lay('ink', 0);
    const n0 = nv;
    for (let i = 0; i <= n; i++) {
      const b = q[(i + n - 1) % n],
        e = q[i % n],
        f = q[(i + 1) % n];
      const dx = f[0] - b[0],
        dy = f[1] - b[1],
        l = hypot(dx, dy) || 1;
      put(e[0], e[1], 0, 0, 0, a, TINT.ink, 0, 6, 1, 0, 0);
      put(e[0] - (dy / l) * w * sg, e[1] + (dx / l) * w * sg, 0, 1, 0, a, TINT.ink, 0, 6, 1, 0, 0);
      if (i) strip(n0 + i * 2);
    }
  }

  // ── the colours of paper and ink now
  function lookNow() {
    const s = style.skies,
      o = mixSky(s[0], s[s.length - 1], mood.nit);
    o.nit = mood.nit;
    if (mood.grey)
      for (const k of ['paper', 'lite']) {
        const l = o[k][0] * 0.3 + o[k][1] * 0.6 + o[k][2] * 0.1;
        o[k] = o[k].map((v) => lerp(v, l * 0.93, mood.grey * 0.85));
      }
    return o;
  }

  // ── one picture of the page
  const flD = new Float32Array(32),
    laD = new Float32Array(24),
    lcD = new Float32Array(18);
  function paintPage(alpha) {
    size();
    asp = W / H;
    hh = max(4.5, 8 / asp);
    hw = hh * asp;
    nv = ni = 0;
    list = [];
    M = [1, 0, 0, 1, 0, 0];
    pile = [];
    strokeNo = 1;
    P.flood = [];
    P.lamps = [];
    P.hue = 1;
    P.pure = false;
    P.layer(1);
    now.draw(P, T, DT);
    const S = lookNow(),
      cm = [P.cam.x, P.cam.y, hw / P.cam.z, hh / P.cam.z],
      over = worldK > 0 || leaving >= 0 || coming >= 0; // the battle is seen below the page
    if (worldK > 0 && leaving < 0) {
      battle(DT, 1);
      if (hole && hole[2] > 2.6) return;
      size(); // the battle may be painted smaller than the screen (look/buffers.js), the page never is
    }
    if (alpha <= 0.004) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, buf.m);
    gl.viewport(0, 0, W, H);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.depthMask(true);
    gl.clearColor(...S.paper, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.depthMask(false);
    bindT(3, tDet);
    gl.bindVertexArray(va);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, V1.subarray(0, nv * FL), gl.DYNAMIC_DRAW);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I1.subarray(0, ni), gl.DYNAMIC_DRAW);
    P.flood.slice(0, 8).forEach((f, i) => flD.set(f, i * 4));
    P.lamps.slice(0, 6).forEach((f, i) => {
      laD.set([f[0], f[1], f[2], f[4] ?? 1], i * 4);
      lcD.set(rgb(f[3] || 'fire'), i * 3);
    });
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.FUNC_ADD);
    pPage.use({
      uDet: 3,
      uPap: S.paper,
      uInk: S.ink,
      uLite: S.lite,
      uLine2: S.line,
      uNit: S.nit,
      uCam: cm,
      uHue: P.hue,
      uFl: flD,
      uFn: min(8, P.flood.length),
      uLa: laD,
      uLc: lcD,
      uLn: min(6, P.lamps.length),
      uMul: 0,
      uT: T,
    });
    for (let i = 0; i < list.length; i++) {
      const [mode, key, from] = list[i],
        to = i + 1 < list.length ? list[i + 1][2] : ni;
      if (to <= from) continue;
      if (mode === 'over') {
        gl.blendColor(0, 0, 0, key);
        gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.CONSTANT_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      } else if (mode === 'mul') {
        gl.blendFuncSeparate(gl.DST_COLOR, gl.ZERO, gl.ZERO, gl.ONE);
        pPage.use({ uMul: 1 });
      } else if (mode === 'add') gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
      else gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
      gl.drawElements(gl.TRIANGLES, to - from, gl.UNSIGNED_INT, from * 4);
      if (mode === 'mul') pPage.use({ uMul: 0 });
    }
    gl.bindVertexArray(null);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, buf.m);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, buf.r);
    gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    // glow of bright things, as in the battle
    let s = buf.t,
      sw = W,
      sh = H;
    buf.b.forEach((b, k) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.f);
      gl.viewport(0, 0, b.w, b.h);
      bindT(6, s);
      pDown.use({ uS: 6, uP: [0.5 / sw, 0.5 / sh], uF: k ? 0 : 1 });
      full();
      s = b.t;
      sw = b.w;
      sh = b.h;
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let k = buf.b.length - 1; k > 0; k--) {
      const a = buf.b[k],
        b = buf.b[k - 1];
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.f);
      gl.viewport(0, 0, b.w, b.h);
      bindT(6, a.t);
      pUp.use({ uS: 6, uP: [1 / a.w, 1 / a.h], uK: 0.95 });
      full();
    }
    if (over) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    else gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    bindT(6, buf.t);
    bindT(7, buf.b[0].t);
    pPagePost.use({
      uS: 6,
      uB: 7,
      uDet: 3,
      uT: T % 10,
      uNit: S.nit,
      uLine: S.line,
      uInk: S.ink,
      uRes: [W, H],
      uPx: max(0.7, H / 1080),
      uAsp: asp,
      uCam: cm,
      uAl: over ? alpha : 1,
      uHole: hole && worldK > 0 && leaving < 0 ? hole : [0, 0, -99, 1],
    });
    full();
    gl.disable(gl.BLEND);
  }
  // the real battlefield, without the page
  function battle(dt, al) {
    curtain = null;
    draw(dt, al);
    curtain = paint;
    drawT -= dt;
  }

  // ── the words, written with the brush
  let box = null,
    wordOn = -1;
  function words1() {
    let k = -1;
    if (leaving < 0) (now.say || []).forEach((s, i) => T >= s[0] && T < s[1] && (k = i));
    if (k === wordOn) return;
    wordOn = k;
    wipeWords();
    if (k < 0) return;
    const [, , text, o] = now.say[k];
    write(typeof text === 'function' ? text() : text, o);
  }
  // `slip`: on a torn strip of paper, so that it can be read on any ground and in any light
  function write(text, o = {}) {
    const e = document.createElement('div'),
      dark = !o.slip && (o.dark ?? mood.nit > 0.45),
      at = o.at || [0.5, 0.86],
      lines = text.split('|');
    let s = Math.round((o.size || 46) * wordSize()),
      wait = 0;
    // held upright the picture is a band in the middle: words in ink on a light thing in it stay there, all others have the whole width above or below it
    const within = phone.up && o.dark === false && at[1] > 0.3 && at[1] < 0.8,
      wide = innerWidth * (within ? 0.46 : 1) - (o.slip ? 60 : 30);
    if (within) s = Math.round(s * 0.74);
    if (phone.up) lines.splice(0, 9, ...lines.flatMap((l) => paper.fold(l, s, wide)));
    if (phone.up) s = Math.round(s * min(1, wide / max(...lines.map((l) => brush.width(l, s)))));
    e.innerHTML = lines
      .map((l) => {
        const h = paper.word(l, s, {
          time: 300 + l.length * 26,
          wait,
          col: dark ? '#ecd7a4' : '#1d1714',
          seed: l.length,
          dry: o.slip ? 0.2 : 0.34,
          halo: o.slip ? null : o.halo,
        });
        wait += 300 + l.length * 26;
        return `<div style="margin-bottom:${Math.round(s * 0.2)}px">${h}</div>`;
      })
      .join('');
    e.style.cssText = `left:${at[0] * 100}%;top:${at[1] * 100}%`;
    box.appendChild(e);
    if (o.slip) {
      e.className = 'slip';
      paper.under(e, { seed: text.length, tear: 5, shadow: 0.35 });
    }
    paper.wordsIn(e);
    if (phone.up) {
      const h = e.offsetHeight / 2,
        y = within ? 0.5 + ((at[1] - 0.5) * 4.5) / hh : at[1];
      e.style.left = within ? at[0] * 100 + '%' : '50%';
      e.style.top = clamp(innerHeight * y, h + 56, innerHeight - h - max(64, footRoom())) + 'px';
    }
    return e;
  }
  // ── a strip in the middle of the night lies where he is not: never over him, nor over red ground near him. With a giant about the camera
  // shows him low in the picture, so there the strip is smaller and lies on the fuse from the start. It moves only when it has to
  const LOWSIZE = 30;
  // how much it would hide if it lay round x, y with `m` air about it
  function inTheWay(x, y, w, h, m) {
    const over = (X, Y) => abs(X - x) < w / 2 + m && abs(Y - y) < h / 2 + m,
      [hx, foot] = onScreen(hero.x, 0, hero.z),
      [side] = onScreen(hero.x + 1.8, 0, hero.z),
      head = onScreen(hero.x, 3.4, hero.z)[1];
    let bad = 0;
    if (abs(hx - x) < w / 2 + m + abs(side - hx) && y + h / 2 + m > head && y - h / 2 - m < foot) bad += 50;
    // his hat on the ground, with the gold ring round it: the strip speaks of it
    if (hero.hat && hero.hat.by < 0) {
      const [X, Y] = onScreen(hero.hat.x, 0, hero.hat.z),
        r = abs(onScreen(hero.hat.x + 1.7, 0, hero.hat.z)[0] - X);
      if (abs(X - x) < w / 2 + r && abs(Y - y) < h / 2 + r) bad += 20;
    }
    for (const o of omens) {
      if (o.soft || !(o.r || o.len) || !inOmen(o, hero.x, hero.z, 5)) continue;
      if (o.r) {
        const [cx] = onScreen(o.x, 0, o.z),
          rx = abs(onScreen(o.x + o.r, 0, o.z)[0] - cx) + m,
          top = onScreen(o.x, 0, o.z - o.r)[1],
          low = onScreen(o.x, 0, o.z + o.r)[1],
          cy = (top + low) / 2,
          ry = abs(low - top) / 2 + m;
        // 11 in its middle, 1 at its edge
        const d = ((clamp(cx, x - w / 2, x + w / 2) - cx) / rx) ** 2 + ((clamp(cy, y - h / 2, y + h / 2) - cy) / ry) ** 2;
        if (d < 1) bad += 11 - 10 * d;
        continue;
      }
      const c = sin(o.a),
        s = cos(o.a);
      let n = 0;
      for (let k = 0; k < 60; k++) {
        const f = (floor(k / 5) / 11) * o.len,
          b = ((k % 5) / 2 - 1) * o.hw;
        if (over(...onScreen(o.x + c * f + s * b, 0, o.z + s * f - c * b))) n++;
      }
      bad += min(10, n);
    }
    if (!el.help.classList.contains('hide')) {
      const r = (el.help.querySelector('.hint') || el.help).getBoundingClientRect();
      if (r.width && abs((r.left + r.right) / 2 - x) < (r.width + w) / 2 && abs((r.top + r.bottom) / 2 - y) < (r.height + h) / 2) bad += 50;
    }
    return bad;
  }
  function keepClear(e, o) {
    const at = o.at || [0.5, 0.86],
      small = min(1, LOWSIZE / (o.size || 46));
    let here = null,
      still = 0; // since when it lies here
    const look = () => {
      if (now || state !== 'play' || performance.now() - still < 700) return;
      const w = e.offsetWidth,
        h = e.offsetHeight,
        fuse = el.fuse.getBoundingClientRect(),
        gap = 24 * wordSize(),
        l = fuse.left + (w * small) / 2,
        thumb = $('#tdash')?.getBoundingClientRect(), // on a phone the button for the dash lies there
        r = (thumb?.width ? thumb.left : innerWidth) - gap - (w * small) / 2,
        low = fuse.top - 0.7 * gap - (h * small) / 2,
        big = at[1] > 0.7 && giants.some((g) => g.alive),
        foot = innerHeight - footRoom() - h / 2,
        spots = phone.up ? [foot, innerHeight * 0.7, innerHeight * 0.26].map((y) => [innerWidth / 2, y, 1]) : [
          ...(big ? [] : [[at[0] * innerWidth, at[1] * innerHeight, 1]]),
          // the corner away from him first
          ...(onScreen(hero.x, 0, hero.z)[0] > innerWidth * 0.55 ? [l, r] : [r, l]).map((x) => [x, low, small]),
          [(l + r) / 2, low, small],
          [r, innerHeight * 0.7, small],
          [gap + (w * small) / 2, innerHeight * 0.7, small],
        ],
        bad = (p, m) => inTheWay(p[0], p[1], w * p[2], h * p[2], m);
      const down = here && big && here[2] === 1 && small < 1, // a giant came while it lay in the middle
        hides = here && !down ? bad(here, 0) : 99;
      if (hides < 2) return;
      let best = null,
        least = 1e9;
      for (const p of spots) {
        const n = bad(p, 0.6 * gap);
        if (n < least) ((least = n), (best = p));
        if (n < 2) break; // it hides nothing here, or only the rim of a red circle
      }
      if (here && (least > hides - 2 || abs(best[0] - here[0]) + abs(best[1] - here[1]) < 2)) return;
      if (here) ((e.style.transition = 'opacity .45s, left .3s, top .3s, transform .3s'), (still = performance.now()));
      here = best;
      e.style.left = best[0] + 'px';
      e.style.top = best[1] + 'px';
      e.style.transform = `translate(-50%,-50%) scale(${best[2]})`;
    };
    look();
    const watch = setInterval(() => (e.isConnected && e.style.opacity !== '0' ? look() : clearInterval(watch)), 150);
  }
  function wipeWords() {
    for (const e of box.children)
      if (!e.dataset.old) {
        e.dataset.old = 1;
        e.style.opacity = 0;
        setTimeout(() => e.remove(), 500);
      }
  }
  if (hasScreen) {
    const css = document.createElement('style');
    css.textContent = `#tale{position:fixed;inset:0;pointer-events:none;z-index:6;overflow:hidden}
#tale>div{position:absolute;transform:translate(-50%,-50%);text-align:center;transition:opacity .45s;white-space:nowrap}
#tale>.slip{padding:calc(7*var(--u)) calc(24*var(--u)) calc(3*var(--u))}
body.tale #hud,body.tale #air,body.tale #words,body.tale #touch,body.tale #title{opacity:0!important;transition:opacity .3s}`;
    document.head.appendChild(css);
    box = document.createElement('div');
    box.id = 'tale';
    document.body.appendChild(box);
    // the phone was turned: the sentence is written once more, for the new width
    addEventListener('resize', () => now && phone.small && (wordOn = -1));
  }

  // ── playing a scene
  let now = null,
    name = '',
    T = 0,
    DT = 0,
    cue = 0,
    done = null,
    leaving = -1, // seconds since the player wanted to go on
    coming = -1, // seconds since the page began to flow in over the battle
    startAt = 0,
    lastT = 0,
    held = -1, // for tests: the clock stands at this second
    rush = null, // on the way to the next picture: { from, to, t }
    press1 = 0, // a key is held down
    long1 = 0; // so long already (ms), counted in pictures: a machine that stutters does not hold it
  const HOLD = 700; // so long (thousandths of a second) one holds a key to leave a scene of several pictures
  // pictures one after the other become one scene with one clock
  function bind(d) {
    if (!d.pics || d.marks) return d;
    let at = 0;
    d.marks = [];
    d.say = [];
    d.cues = [];
    d.pics.forEach((p, i) => {
      d.marks.push(at);
      for (const [from, text, o] of p.say || []) d.say.push([at + from, at + p.len - 0.35, text, o]);
      for (const [s, f] of p.cues || []) d.cues.push([at + s, f]);
      if (i && p.mood) {
        let len = p.len;
        for (let k = i + 1; d.pics[k] && !d.pics[k].mood; k++) len += d.pics[k].len;
        d.cues.push([at, () => emit('tale', { name, mood: p.mood, len }), true]);
      }
      at += p.len;
    });
    d.cues.sort((a, b) => a[0] - b[0]);
    d.len = at;
    d.first = d.pics.findIndex((p, i) => i && p.mood);
    d.first = d.first < 0 ? at : d.marks[d.first]; // how long the first piece of music lasts
    d.draw = function (P, t, dt) {
      const i = this.marks.findLastIndex((m) => t >= m);
      this.pics[i].draw.call(this, P, t - this.marks[i], t, dt);
    };
    return d;
  }
  // a scene has the paper and the inks of the place it belongs to, also when it is shown again from somewhere else.
  // `home` in a scene names the place; before-town belongs to the town, everything else to the plain paper of the pit
  let worn = false,
    noted = null; // the line that `note` has written last
  function wear(id) {
    const d = tales[id],
      home = id && !d?.live ? (d?.home ?? /^(?:before|after)-(.+)/.exec(id)?.[1] ?? 'pit') : place?.id;
    if (!places[home] || (home === place?.id && !worn)) return;
    worn = home !== place?.id;
    // only the colours: the ground below keeps its own shader and what that needs, or the river would look for water that is not there
    const { glsl, ground, wall, each } = style;
    setStyle(worn ? { ...places[home].style, glsl, ground, wall, each } : places[home].style);
  }
  const LEAVE = 0.28,
    COME = 2.2; // so long a won battlefield goes over into the painted page: first it is only looked at, then the paper flows in over it
  const api = {
    said: false,
    auto: !(typeof navigator !== 'undefined' && navigator.webdriver), // hidden test browsers start without scenes; stage.auto = true brings them back
    P,
    get on() {
      return !!now;
    },
    // its last picture is fading out: nothing can be skipped any more
    get leaving() {
      return !!now && leaving >= 0;
    },
    // it runs while the night goes on: keys belong to the hero
    get soft() {
      return !!now?.soft;
    },
    get name() {
      return name;
    },
    get t() {
      return T;
    },
    // several pictures: 0 to 1, how long the key is held down already; -1 for a scene that any key ends
    get paged() {
      return now?.pics ? (press1 ? clamp(long1 / HOLD, 0, 1) : 0) : -1;
    },
    // the next picture; after the last one the scene is over
    next() {
      if (!now?.pics) return api.skip();
      if (rush || leaving >= 0) return;
      const to = now.marks.find((m) => m > T + 0.01);
      if (to === undefined) return api.skip();
      rush = { from: T, to, t: 0 };
    },
    // from other hands (gamepad): held down since now, or let go
    press(down) {
      if (down && now?.pics) api.next();
      press1 = down && now?.pics ? performance.now() : 0;
    },
    still(draw1, wide = 640, id = 'opening') {
      if (!hasScreen || now) return null;
      wear(id);
      const c = document.createElement('canvas');
      now = { draw: draw1 };
      Object.assign(P.cam, { x: 0, y: 0, z: 1 });
      mood.nit = mood.grey = worldK = 0;
      hole = null;
      safe(() => paintPage(1));
      now = null;
      wear('');
      const high = phone.up ? (fullW * 9) / 16 : fullH; // held upright: the band in the middle
      c.width = wide;
      c.height = Math.round((wide * high) / fullW);
      c.getContext('2d').drawImage(cv, 0, (fullH - high) / 2, fullW, high, 0, 0, c.width, c.height);
      return c;
    },
    // gently: the page flows in over the battle instead of standing there at once
    play(id, next, gently) {
      const d = { then: (f) => ((done = f), d) };
      if (!tales[id] || !hasScreen) {
        setTimeout(() => (next || done)?.(), 0);
        return d;
      }
      if (now) end(true);
      now = bind(tales[id]);
      // a last picture that `wakes` goes over into the night that has just begun; told from a page there is no such night, and the scene ends before it
      if (now.pics?.at(-1).wakes && !(state === 'play' && run < 1))
        now = Object.assign(Object.create(now), { len: now.marks.at(-1), marks: now.marks.slice(0, -1) });
      name = id;
      rush = null;
      T = 0;
      cue = 0;
      leaving = held = wordOn = -1;
      coming = gently ? 0 : -1;
      done = next || null;
      startAt = performance.now();
      Object.assign(P.cam, { x: 0, y: 0, z: 1 });
      mood.nit = mood.grey = worldK = 0;
      hole = null;
      wear(id);
      now.start?.(P);
      save.set('tale.seen.' + id, true);
      document.body.classList.add('tale');
      curtain = paint;
      emit('tale', { name: id, mood: now.mood, len: now.first || now.len });
      return d;
    },
    // one line outside of a scene, over whatever is there, for so many seconds. Never two things to read: gives back false and shows nothing while
    // something is explained or chosen (but for `sure`); and whoever explains or offers something takes the line away (noteOff)
    note(text, sec, o) {
      if (!hasScreen || (!o.sure && (pending || meeting.on || tellTop.on || orderSign.on || saying()))) return false;
      wipeWords();
      const e = write(text, o);
      noted = e;
      if (o.slip && !o.sure) keepClear(e, o);
      setTimeout(() => {
        e.style.opacity = 0;
        setTimeout(() => e.remove(), 500);
      }, sec * 1000);
      return true;
    },
    // the hero says something just now: nothing else is to be read
    get noting() {
      return !!noted?.isConnected;
    },
    noteOff() {
      const e = noted;
      noted = null;
      if (!e?.isConnected) return;
      e.style.transition = 'opacity 0.2s';
      e.style.opacity = 0;
      setTimeout(() => e.remove(), 220);
    },
    // at once: a quarter of a second, and the player is where he wanted to be
    skip() {
      if (!now || leaving >= 0) return;
      if (now.soft || coming >= 0) return end();
      leaving = 0;
      now.left?.();
      camLead = null;
      giantLean.x = giantLean.z = 0;
      Object.assign(cam, { D: 40, p: 0.98, yaw: 0, y: 0, x: hero.x, z: hero.z, ux: 0, uz: 0 });
    },
    // whoever holds the key, or presses Escape, has seen enough: `quit` stays true for whoever wanted to show another scene after this one (story/story.js)
    quit: false,
    leave() {
      api.quit = true;
      api.skip();
    },
    bound: (id) => bind(tales[id]),
    // for tests: show second t and stay there (t < 0: go on)
    hold(t) {
      held = t;
    },
  };
  function end(quiet) {
    const f = done,
      n = name;
    if (leaving < 0) now.left?.();
    if (!now.soft) {
      camLead = null;
      cam.y = stop = 0;
      slow = 1;
    }
    now = done = curtain = hole = null;
    coming = -1;
    name = '';
    wear('');
    worldK = 0;
    document.body.classList.remove('tale');
    wipeWords();
    emit('taleend', { name: n });
    if (!quiet) f?.();
  }
  function paint(dt, al) {
    if (!now) return false;
    // played from a page while the game rests: the scene has its own clock
    const t1 = performance.now();
    if (state === 'pause') dt = pages.at ? 0 : clamp((t1 - lastT) / 1000, 0, 0.05);
    lastT = t1;
    if (coming >= 0) {
      coming += dt || 1 / 60;
      battle(dt, al);
      paintPage(sm(0.25, 1, coming / COME));
      if (coming >= COME) coming = -1;
      return true;
    }
    // a scene keeps to the music as long as that runs at about its usual pace
    DT = dt * (music.bpm > 80 && music.bpm < 104 ? music.bpm / 92 : 1);
    if (held >= 0) {
      T = held;
      DT = 1 / 60;
    } else if (rush) {
      rush.t += dt || 1 / 60;
      T = lerp(rush.from, rush.to, sm(0, 0.34, rush.t));
      if (rush.t >= 0.34) rush = null;
    } else T += DT * (now.pace ? now.pace(T) : now.pics || now.live || !now.say?.some((q) => T > q[0] + 0.9 && T < q[1]) ? 1 : 0.62); // slower while there is something to read
    if (!press1) long1 = 0;
    else if ((long1 += min(1000 / 20, (dt || 1 / 60) * 1000)) > HOLD) {
      press1 = long1 = 0;
      api.leave();
    }
    if (!now.live) {
      stop = 0.5; // the world stands still, the music goes on
      if (dt) stepBeat(dt);
    }
    if (T >= now.len || leaving > LEAVE) {
      end();
      return curtain ? curtain(dt, al) : false; // what comes next begins in this same picture; the battlefield must not flash up between
    }
    while (now.cues && cue < now.cues.length && now.cues[cue][0] <= T) {
      if (leaving < 0 && (!rush || now.cues[cue][2])) now.cues[cue][1](); // in a hurry only the music changes
      cue++;
    }
    if (leaving >= 0) {
      leaving += dt || 1 / 60;
      battle(dt, al);
      paintPage(max(0, 1 - leaving / LEAVE) ** 2);
    } else paintPage(1);
    words1();
    return true;
  }
  // any key, click or touch goes on. While a scene runs nobody else hears them
  if (hasScreen) {
    const hear = (e) => {
      // `soft`: a short look at something while the night goes on. The player keeps walking; only a new key that is not for walking ends it
      if (now?.soft && (e.type !== 'keydown' || ['up', 'down', 'left', 'right', 'dash'].some((a) => hands.keysOf(a).includes(e.code)))) return;
      if (!now || e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(F\d+|KeyM)$/.test(e.code || '')) return;
      e.stopImmediatePropagation();
      if (e.cancelable) e.preventDefault();
      if (performance.now() - startAt < 450) return;
      if (e.code === 'Escape') return api.leave();
      if (coming >= 0) return; // the hands are still fighting
      if (e.type === 'pointerdown' && e.pointerType === 'touch') return; // the finger is heard as touchstart
      if (now.pics) return api.press(true);
      press1 = performance.now(); // still held when the next scene runs: leave them all
      api.skip();
    };
    for (const n of ['keyup', 'pointerup', 'touchend', 'touchcancel', 'blur']) addEventListener(n, () => (press1 = 0), { capture: true });
    for (const n of ['keydown', 'pointerdown', 'touchstart']) addEventListener(n, hear, { capture: true, passive: false });
  }
  on('reset', () => now && end(true));
  return api;
})();
