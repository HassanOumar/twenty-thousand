// ───────── the painted hills of the Silver River (rules: places/painted-hills.js): boards painted like an old scroll in blue and green, sawn out along
// their crests, with struts, ropes, sandbags and lanterns. Behind the edge of the place stand rows of them, paler from row to row, like a stage.
const B_PAINT = 0, // u = height of the board, v = metres below the edge
  B_EDGE = 1,
  B_PLANK = 2,
  B_ROPE = 3,
  B_SACK = 4,
  B_TREE = 5,
  B_ROOF = 6,
  B_WALL = 7,
  B_LAMP = 8,
  B_GOLD = 9;
const boardInk = (s, mat, seed) => ((s.mat = mat), seed !== undefined && (s.seed = seed), s);
// a flat shape, seen from +z: a fan round its first point
function cutOut(s, pts, z = 0) {
  const id = pts.map(([x, y]) => s.vert(x, y, z, 0, 0, 1, x, y));
  for (let k = 1; k + 1 < id.length; k++) s.o.i.push(id[0], id[k], id[k + 1]);
}
// one board, its foot at 0. more: 0 only the board, 1 with everything that holds it; lean = how far back
function boardParts(s, b, { more = 1, lean = 0.2, tree = 2, tower = false } = {}) {
  const n = b.tops.length - 1,
    { w, h, tops } = b,
    X = (k) => (k / n - 0.5) * w,
    T = 0.16,
    top = (x) => {
      const f = clamp((x / w + 0.5) * n, 0, n - 0.001),
        k = f | 0;
      return lerp(tops[k], tops[k + 1], f - k);
    },
    rnd = s.rnd;
  s.begin();
  s.at(0, 0, 0, 0, () => {
    // front, sawn edge, back
    boardInk(s, B_PAINT, b.sd);
    const lo = [],
      hi = [];
    for (let k = 0; k <= n; k++) {
      lo.push(s.vert(X(k), 0, T, 0, 0, 1, h, tops[k]));
      hi.push(s.vert(X(k), tops[k], T, 0, 0, 1, h, 0));
    }
    for (let k = 0; k < n; k++) s.o.i.push(lo[k], lo[k + 1], hi[k + 1], lo[k], hi[k + 1], hi[k]);
    for (let k = 0; k < n; k++) {
      boardInk(s, B_EDGE, b.sd).quad([X(k), tops[k], T], [X(k + 1), tops[k + 1], T], [X(k + 1), tops[k + 1], -T], [X(k), tops[k], -T], X(k));
      if (more) boardInk(s, B_PLANK, b.sd).quad([X(k + 1), 0, -T], [X(k), 0, -T], [X(k), tops[k], -T], [X(k + 1), tops[k + 1], -T], -X(k));
    }
    // trees and a temple, sawn out too and nailed in front of it
    for (let j = 0; j < tree; j++) {
      const x = w * (((j + 0.35 + 0.4 * rnd()) / tree) * 0.76 - 0.38),
        k = 0.8 + 0.5 * rnd(),
        y = top(x) - 0.5 * k;
      s.at(x, y, T + 0.1, 0, () => {
        boardInk(s, B_EDGE, 0.2);
        cutOut(s, [[-0.09 * k, -0.3], [0.09 * k, -0.3], [0.2 * k, 1.5 * k], [0.08 * k, 1.5 * k]]); // prettier-ignore
        for (const [a, c, r] of [[-0.35, 1.05, 0.62], [0.55, 1.35, 0.72], [0.1, 1.85, 0.66]]) { // prettier-ignore
          boardInk(s, B_TREE, rnd());
          const o = [[a * k, c * k]];
          for (let q = 0; q <= 14; q++) {
            const t = (q / 14) * TAU,
              d = r * k * (1 + 0.09 * sin(q * 2.6));
            o.push([a * k + cos(t) * d, c * k + sin(t) * d * (sin(t) > 0 ? 0.5 : 0.2)]);
          }
          cutOut(s, o, 0.03 * a + 0.03);
        }
      });
    }
    if (tower) {
      const x = X(tops.indexOf(max(...tops)));
      s.at(x, top(x) - 0.35, T + 0.08, 0, () => {
        for (let k = 0; k < 3; k++) {
          const y = k * 1.05,
            a = 0.85 - k * 0.17,
            e = a + 0.55;
          boardInk(s, B_WALL, 0.4);
          cutOut(s, [[-a, y - 0.3], [a, y - 0.3], [a, y + 0.62], [-a, y + 0.62]], k * 0.02); // prettier-ignore
          boardInk(s, B_ROOF, 0.3 + k * 0.1);
          cutOut(s, [[0, y + 0.55], [-e * 0.6, y + 0.6], [-e, y + 0.78], [-a * 0.7, y + 1.1], [a * 0.7, y + 1.1], [e, y + 0.78], [e * 0.6, y + 0.6]], 0.05 + k * 0.02); // prettier-ignore
        }
        boardInk(s, B_GOLD, 0.5);
        cutOut(s, [[-0.1, 3.1], [0.1, 3.1], [0.05, 3.9], [-0.05, 3.9]], 0.1); // prettier-ignore
      }, 0, 0, 1.45);
    }
    if (!more) return;
    // a beam along the foot, two posts beside it that show that it is a board
    boardInk(s, B_EDGE, 0.5).box(0, 0.16, T + 0.14, w * 0.5 + 0.3, 0.16, 0.12);
    for (const g of [-1, 1]) {
      const x = g * (w * 0.5 + 0.12),
        y = max(2, h * 0.42);
      boardInk(s, B_EDGE, 0.3).box(x, y / 2, 0, 0.13, y / 2, 0.13);
      boardInk(s, B_GOLD, 0.3).box(x, y + 0.08, 0, 0.19, 0.09, 0.19);
      boardInk(s, B_EDGE, 0.7).box(x - g * 0.55, y * 0.8, -T - 0.08, 0.75, 0.1, 0.07);
    }
  }, -lean); // prettier-ignore
  if (!more) return;
  for (const g of [-1, 1]) {
    const x = g * (w * 0.5 + 0.12),
      y = max(2, h * 0.42);
    // struts behind, ropes to pegs in front, sandbags on the feet
    boardInk(s, B_EDGE, 0.6).beam([g * w * 0.28, h * 0.6 * cos(lean), -h * 0.6 * sin(lean) - 0.2], [g * w * 0.28, 0, -h * 0.62], 0.12, 0.12, 5);
    boardInk(s, B_ROPE, 0.4).beam([x, y * cos(lean), -y * sin(lean)], [x + g * 1.1, 0.12, 2.1], 0.045, 0.045, 5);
    boardInk(s, B_EDGE, 0.8).beam([x + g * 1.1, -0.1, 2.1], [x + g * 1.2, 0.5, 2.25], 0.09, 0.06, 5);
    for (let k = 0; k < 2; k++) s.at(g * w * (0.24 + 0.14 * k), 0.24, 0.62 + 0.1 * k, k, () => boardInk(s, B_SACK, rnd()).lathe([[0, -0.24], [0.46, -0.18], [0.52, 0], [0.36, 0.17], [0, 0.22]], 9, null, 1.25, 0.8)); // prettier-ignore
  }
}
const boardLean = (k) => [0.26, 0.2, 0.14][k];
// where lanterns hang: on the posts of the front board
const hillLamps = (q) => {
  const b = q.boards[2],
    y = max(2, b.h * 0.42);
  return [-1, 1].map((g) => [...hillAt(q, b.x + g * (b.w * 0.5 + 0.12), b.z + 0.35 - y * sin(boardLean(2))), y * cos(boardLean(2)) - 0.75]);
};
const boardVert = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aU;uniform mat4 uVP;uniform vec4 uAt;uniform vec3 uTurn;uniform float uT;out vec3 vP,vN,vL;out vec2 vS;flat out vec2 vM;
void main(){vec3 p=aP,n=aN;float w=(sin(uT*.8+uAt.x+aP.x*.03)+.6*sin(uT*1.37+uAt.y))*.006*uTurn.z,c=cos(uTurn.x+w),s=sin(uTurn.x+w);
 p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);p.y+=uTurn.y;
 p.xz=vec2(p.x*uAt.w+p.z*uAt.z,-p.x*uAt.z+p.z*uAt.w)+uAt.xy;n.xz=vec2(n.x*uAt.w+n.z*uAt.z,-n.x*uAt.z+n.z*uAt.w);vP=p;vN=n;vL=aP;vS=aU.xy;vM=aU.zw;gl_Position=uVP*vec4(p,1);}`;
const boardFrag =
  DRAIN +
  `in vec3 vP,vN,vL;in vec2 vS;flat in vec2 vM;out vec4 o;uniform float uPale;
void main(){vec3 P=vP,N=normalize(vN);if(!gl_FrontFacing)N=-N;int m=int(vM.x+.5);float s=vM.y;
 vec4 a=texture(uDet,vL.xy/5.3+s),b=texture(uDet,P.xz/29.+s);float sh=mix(1.,shad(P,N),uShK),lit=dot(N,uSun)*.5+.5,ink=.04+(1.-lit)*.25,key=.9+.5*s,glow=0.;vec3 c;
 if(m==0){
  float H=vS.x,y=vS.y>0.?max(0.,vL.y/.97):vL.y,x=vL.x,ed=vS.y,gap=y,lay=0.;
  // crests, one painted before the other; the nearest one covers what is behind it
  for(int i=1;i<4;i++){float f=float(i),u=x*(.21+.07*f)/(.6+H*.05)+s*19.+f*5.3,q=abs(sin(u+.7*sin(u*1.7+s*6.)));float cr=H*(.80-.215*f)*(.42+.72*pow(q,.55))*(.92+.16*sin(u*3.1));
   if(y<cr){ed=min(cr-y,vS.y);lay=f;gap=y;}else gap=min(gap,y-cr);}
  float w=fwidth(vL.x)+fwidth(vL.y),L=1.25+H*.10,k=(ed+(a.r-.5)*.9)/L,turn=step(.55,fract(s*7.3+lay*.41));
  vec3 azur=mix(vec3(.055,.27,.60),vec3(.09,.38,.68),a.b),mala=mix(vec3(.10,.50,.40),vec3(.20,.62,.44),a.b),silk=vec3(.80,.68,.44);
  c=mix(mix(azur,mala,turn),mala,smoothstep(.20,.85,k));c=mix(c,mix(silk,mala,.18),smoothstep(.75,1.9,k));c*=.93+.18*b.b;
  // folds of the rock, dots of moss, the crest in ink and gold
  float fold=texture(uDet,vec2(x*.23+lay*.37+s,ed*.035+lay*.2)).b,f2=texture(uDet,vec2(x*.62+lay*.21,ed*.06+s)).r;
  ink=smoothstep(.52,.66,fold)*.42*(1.-smoothstep(1.2,2.2,k))+smoothstep(.56,.70,f2)*.20*(1.-smoothstep(.6,1.4,k))+(1.-lit)*.12;
  float dt=smoothstep(.60,.68,texture(uDet,vec2(x,ed*2.)/2.1+s).b)*smoothstep(.1,.25,ed)*(1.-smoothstep(.55,.95,ed));ink+=dt*.55;
  // mist lies in every valley between two crests, in long scallops
  float cl=gap-.35*H*.12*(1.+.8*sin(x*.9+lay*2.+s*9.)+.4*sin(x*2.3+s*4.)),mi=(1.-smoothstep(-.15,.28*H*.4,cl))*.86;c=mix(c,mix(uPap,vec3(.97,.94,.84),.45*(1.-uNit)),mi);ink*=1.-.8*mi;
  float rimI=1.-smoothstep(.06,.06+w*1.5,ed),gold=(1.-smoothstep(.05,.05+w*1.5,abs(ed-.24)))*smoothstep(.30,.5,a.b+.12);
  c=mix(c,mix(uPap,vec3(.90,.86,.76),.4)*(.80+.22*smoothstep(.0,1.2,k)),uPale*mix(1.,.8,a.r)); // the colour is gone: only the drawing is left
  c=inkOn(c,ink);c=mix(c,mix(vec3(.88,.66,.24),vec3(1.15,.86,.40),uNit),gold*.95);c=mix(c,uInk,rimI*.85);ink=0.;key=1.15+.5*s;}
 else if(m==1){float gr=texture(uDet,vec2(vL.x*.11+s,vL.z*.9+vL.y*.07)).b;c=mix(vec3(.80,.62,.38),vec3(.68,.48,.27),smoothstep(.45,.62,gr));ink=(1.-lit)*.35;key=2.2;}
 else if(m==2){float q=vL.x/.62+s,gr=texture(uDet,vec2(vL.x*.7,vL.y*.05+floor(q)*.37)).b;c=vec3(.56,.40,.24)*(.86+.3*fract(sin(floor(q)*7.7)*43.));ink=smoothstep(.5,.66,gr)*.3+(1.-smoothstep(.03,.08,abs(fract(q)-.5)))*.0+smoothstep(.46,.49,abs(fract(q)-.5))*.7;key=.7;}
 else if(m==3){c=vec3(.74,.62,.42);ink=.2;key=2.;}
 else if(m==4){c=vec3(.70,.58,.40);ink=(1.-lit)*.5+smoothstep(.55,.7,a.b)*.15;key=1.9;}
 else if(m==5){float q=smoothstep(.40,.60,a.b+(vS.y-1.2)*.12);c=mix(mix(vec3(.04,.25,.22),vec3(.13,.47,.35),q),vec3(.42,.42,.38),uPale*.8);ink=.05;key=1.6+.2*s;}
 else if(m==6){c=vec3(.10,.40,.62);ink=smoothstep(.36,.46,abs(fract(vS.x*3.2)-.5))*.5;key=2.5;}
 else if(m==7){c=mix(vec3(.80,.17,.10),vec3(.95,.90,.78),step(abs(fract(vS.x*1.25+.5)-.5),.22));ink=.05;key=2.4;}
 else if(m==8){c=mix(vec3(.90,.22,.10),vec3(1.,.70,.30),smoothstep(-.1,.8,N.z*.5+.3));glow=.35+.65*uNit;ink=smoothstep(.40,.48,abs(fract(vS.y*6.)-.5))*.12;key=3.;}
 else {c=vec3(.92,.68,.24)*(.8+.4*lit);key=2.6;}
 c=mix(c,c*mix(uLite,vec3(1),.42)*1.12,uNit*.8);if(m!=8)c=drained(c,P.xz);c=inkOn(c,ink+(1.-sh)*.24);c+=fire(P,N,1.)*(.40+1.1*c);c=mix(c,c*1.5+.1,glow);
 float f=mist(P);if(max(abs(P.x),abs(P.z))>uHalf)f*=mix(1.,.80,smoothstep(1.,9.,P.y));o=vec4(mix(c,uPap,f),key*(1.-f));}`;
const boardShow = { hills: null, edge: null, lamp: null, p: null, s: null };
// the rows behind the edge of the place, and at the sides the wings of a stage, one behind the other. In the south a low rail with lanterns
function stageEdge() {
  const s = new Scenery(),
    q = s.rnd,
    H = HALF,
    free = (x, z, w) => {
      for (const r of silver.streams) for (const p of r.pts) if (abs(p[1] - z) < 7 && abs(p[0] - x) < w * 0.5 + r.w + 0.6 && max(abs(p[0]), abs(p[1])) > H - 3) return false; // prettier-ignore
      return true;
    },
    put = (x, z, w, h, o) => {
      const sd = q();
      s.at(x, 0, z, 0, () => boardParts(s, { w, h, sd, tops: boardTops(w, h, sd * 5 + 0.2, 26) }, o));
    };
  for (const [d, h, w, gap] of [
    [3, 7.5, 13, 0.86],
    [9, 12.5, 17, 0.8],
    [16, 18, 22, 0.74],
  ])
    // prettier-ignore
    for (let x = -H - 24 - d * 0.6; x < H + 26; x += w * gap) {
      const X = x + (q() - 0.5) * 2;
      if (d > 5 || free(X, -H - 1, w)) put(X, -H - d, w * (0.92 + 0.2 * q()), h * (0.8 + 0.4 * q()), { more: d < 5 ? 1 : 0, lean: 0.12, tree: d < 12 ? 2 : 0, tower: d < 12 && q() < 0.3 });
    }
  for (const g of [-1, 1])
    for (let z = -H + 7; z < H + 4; z += 9.5)
      for (const [d, h, w] of [
        [2, 6.5, 12],
        [12, 10, 17],
      ]) {
        // prettier-ignore
        const X = g * (H + d + w * 0.5),
          Z = z + d * 0.35 + (q() - 0.5) * 2;
        if (GROTTO.river.pillars.some(([x, z, r]) => abs(z - Z) < r * 1.7 && x * g > 0)) continue; // a pillar of the cave stands there
        if (silver.streams.every((r) => r.pts.every((p) => abs(p[1] - Z) > r.w + 1.5 || abs(p[0]) < H - 4 || p[0] * g < 0))) put(X, Z, w * (0.9 + 0.2 * q()), h * (0.8 + 0.4 * q()), { more: d < 5 ? 1 : 0, lean: 0.12, tree: d < 5 ? 2 : 1, tower: d < 5 && q() < 0.2 }); // prettier-ignore
      }
  for (let x = -H; x <= H; x += 6) {
    if (!free(x + 3, H + 2, 6)) continue;
    s.begin();
    boardInk(s, B_EDGE, q()).box(x + 3, 0.45, H + 1.6, 2.95, 0.4, 0.14);
    boardInk(s, B_EDGE, 0.5).box(x, 0.6, H + 1.6, 0.2, 0.62, 0.2);
    s.at(x, 1.2, H + 1.6, 0, () => stageLamp(s, 0.8));
  }
  return s.done(26);
}
function stageLamp(s, k = 1) {
  boardInk(s, B_LAMP, 0.5).lathe([[0.1 * k, 0.05 * k], [0.3 * k, 0.16 * k], [0.36 * k, 0.4 * k], [0.3 * k, 0.64 * k], [0.1 * k, 0.75 * k]], 12); // prettier-ignore
  boardInk(s, B_GOLD, 0.4).lathe([[0.13 * k, -0.02 * k], [0.13 * k, 0.06 * k]], 8).lathe([[0.13 * k, 0.74 * k], [0.13 * k, 0.84 * k], [0, 0.86 * k]], 8); // prettier-ignore
}
function buildBoards() {
  if (boardShow.hills) return;
  boardShow.hills = hills.map((q, n) =>
    q.boards.map((b, k) => {
      const s = new Scenery();
      for (let j = 0; j < n * 3 + k; j++) s.rnd();
      boardParts(s, b, { lean: boardLean(k), tree: k ? 2 : 1, tower: k === 1 && n % 3 === 0 });
      return s.done(999);
    }),
  );
  boardShow.edge = stageEdge();
  const l = new Scenery();
  stageLamp(l);
  boardShow.lamp = l.done(999);
  boardShow.p = prog(boardVert, LIT + boardFrag);
  boardShow.s = prog(boardVert, `void main(){}`);
}
function drawBoards(p, view) {
  p.use({ uAt: [0, 0, 0, 1], uTurn: [0, 0, 0] });
  boardShow.edge.draw(view);
  hills.forEach((q, n) => {
    if (!ballSeen(view, q.x, 4, q.z, q.r + 9)) return;
    const c = cos(q.yaw),
      s = sin(q.yaw),
      shake = q.body.wob * 0.035 * sin(clk * 31);
    q.boards.forEach((b, k) => {
      const [x, z] = hillAt(q, b.x, b.z),
        t = hillTurn(q, k),
        l = boardLean(k),
        turn = q.down > 0 ? -t * (PI / 2 - l - 0.02) : t * (PI / 2 + l - 0.02);
      p.use({ uAt: [x, z, s, c], uTurn: [turn + shake, t * (0.2 + 0.12 * (q.down > 0 ? k : 2 - k)), 1 - t] });
      boardShow.hills[n][k].draw();
    });
    if (!q.down)
      for (const [x, z, y] of hillLamps(q)) {
        p.use({ uAt: [x, z, 0, 1], uTurn: [0.05 * sin(clk * 1.3 + x), y, 0] });
        boardShow.lamp.draw();
      }
  });
  for (const b of silver.bridges)
    if (b.up && ballSeen(view, b.x, 1, b.z, b.l + 2))
      for (const [x, z] of bridgeLamps(b)) {
        p.use({ uAt: [x, z, 0, 1], uTurn: [0.04 * sin(clk * 1.1 + x), 0.95, 0] });
        boardShow.lamp.draw();
      }
}
const bridgeLamps = (b) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([g, e]) => [b.x + b.ux * g * (b.l + 0.5) - b.uz * e * (b.w + 0.02), b.z + b.uz * g * (b.l + 0.5) + b.ux * e * (b.w + 0.02)]); // prettier-ignore
on('drawShadow', (SM) => {
  if (place.id !== 'river' || !boardShow.s) return;
  boardShow.s.use({ uVP: SM });
  drawBoards(boardShow.s, SM);
});
on('drawSolid', (C) => {
  if (place.id !== 'river' || !boardShow.p) return;
  boardShow.p.use({ ...C, uPale: silver.pale });
  gl.disable(gl.CULL_FACE);
  drawBoards(boardShow.p, C.uVP);
  gl.enable(gl.CULL_FACE);
});
on('lights', () => {
  if (place.id !== 'river') return;
  for (const b of silver.bridges) if (b.up && nearView(b.x, b.z, 50, 44)) for (const [x, z] of bridgeLamps(b)) light(x, z, 9, 2, 3.2, 1.5, 0.42, 0.3);
  for (const q of hills) {
    if (q.down || !nearView(q.x, q.z, 46, 40)) continue;
    // one lamp behind the front board, so that the one behind it glows; two on the posts
    const [x, z] = hillAt(q, 0, q.r * 0.42);
    light(x, z, q.r * 1.9, 2.5, 3.6, 1.9, 0.6, 0.3);
    for (const l of hillLamps(q)) light(l[0], l[1], 8, 2, 3.2, 1.5, 0.42, 0.3);
  }
});
