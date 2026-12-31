// ───────── every place lies in one great cave. The world above was copied down here: behind the scenery stands the rock, the sky is cloth on ropes, sun and moon are lamps.
// One model for each place, made when it is first seen. Nothing of it stands in the field, and in the middle of the field nothing of it is drawn.
//   out: how far behind the border the rock stands [north, west and east, south]    sky: from where to where the cloth hangs (m)    tall: how high everything is (1)
//   deep: how far the rock goes down    open: the north is painted by the place itself    lamps: [x of the sun, x of the moon, how far in front of the rock, how large (1)]
//   ground(x, z): how high it is there    pillars: [x, z, r], the foot is 1.9 r wide and must not reach into the field
//   scaffolds, winches, weights (they hang), heaps (paper snow, a sack and a sieve): [x, z, yaw]
const GROTTO = {
  pit: {
    out: [34, 30, 26],
    sky: [2, 36],
    deep: 12,
    lamps: [-46, 40, 9],
    ground: (x, z) => max(-9, rimHeight(x, z) - 0.2),
    pillars: [[-113, -62, 7], [-44, -118, 8], [70, -118, 7.5], [114, -58, 7.5], [113, 42, 6.5], [-114, 56, 7]], // prettier-ignore
    scaffolds: [[32, -114, 0.1], [-111, -8, 1.4], [111, 6, 1.7]], // prettier-ignore
    winches: [[100, -38, -1.4], [-100, 26, 1.5], [46, -100.5, 0.1]], // prettier-ignore
    weights: [[-101.5, -34], [101.5, 66], [-60, -102]], // prettier-ignore
  },
  town: {
    out: [44, 32, 18],
    sky: [4, 38],
    lamps: [-52, 46, 9],
    pillars: [[-108, -46, 5.5], [-30, -112, 6], [62, -112, 5.5], [109, -30, 6], [108, 52, 5.5], [-109, 44, 6]], // prettier-ignore
    scaffolds: [[14, -124, 0], [-124, 0, 1.5], [124, 14, 1.6]], // prettier-ignore
    winches: [[101, 12, -1.5], [-101, -10, 1.5], [22, -101, 0]], // prettier-ignore
    weights: [[-101, 66], [101, -62], [-66, -101]], // prettier-ignore
    heaps: [[101.4, 34, 0.4], [-101.4, 26, 2]], // prettier-ignore
  },
  river: {
    out: [27, 32, 18],
    sky: [3, 36],
    lamps: [-52, 26, 7],
    pillars: [[-76, -110, 6.5], [4, -111, 7], [90, -110, 6.5], [-108, 32, 5.8], [108, -56, 5.8], [108, 38, 5.8]], // prettier-ignore
    scaffolds: [[24, -116, 0], [-117, 8, 1.4], [117, -12, 1.7]], // prettier-ignore
    winches: [[-101, 62, 1.5], [101, -34, -1.5], [70, -101, 0]], // prettier-ignore
    weights: [[-101, -52], [101.5, 18], [-12, -101]], // prettier-ignore
  },
  wall: {
    out: [150, 150, 120],
    sky: [18, 70],
    tall: 2,
    snowy: true,
    lamps: [-60, 62, 20, 1.7],
    ground: (x, z) => wlFar(x, z) - 0.3,
    pillars: [[-111, -26, 7], [112, 4, 7.5], [-52, -117, 8], [44, -118, 8], [113, -74, 7], [-112, 66, 7]], // prettier-ignore
    scaffolds: [[8, -113, 0], [-108, 14, 1.4], [109, 40, 1.6]], // prettier-ignore
    winches: [[101, 26, -1.5], [-101, 40, 1.5], [70, -101, 0]], // prettier-ignore
    weights: [[-102, -6], [102, -40], [-16, -102]], // prettier-ignore
    heaps: [[100.5, 58, 0.4], [-100.5, 0, 2.4], [22, -100.5, 1], [-60, 100, 0.2], [48, 100, 5]], // prettier-ignore
  },
  harbour: {
    out: [104, 30, 22],
    open: true,
    lamps: [-100, 66, 14, 1.5],
    pillars: [[-110, 14, 7], [111, 26, 7], [-113, -52, 8], [113, -44, 8], [-62, -158, 9], [106, -152, 9]], // prettier-ignore
    scaffolds: [[-116, 36, 1.4], [117, 6, 1.7]], // prettier-ignore
    winches: [[101, 12, -1.5], [-101, 34, 1.5]], // prettier-ignore
    weights: [[-101.5, 2], [101.5, 38]], // prettier-ignore
  },
  // the hall is built into the rock: only the lamps of the throne reach it
  palace: {
    out: [12, 13, 9],
    tall: 0.8,
    glow: [0, 15, -133, 5],
    pillars: [[-34, -143, 6], [36, -143, 6], [-143, -52, 6], [143, -20, 6], [-143, 44, 6], [143, 66, 6]], // prettier-ignore
  },
};
const grotto = { made: new Map(), now: null, p: null, lamp: null };
const G_ROCK = 0,
  G_CLOTH = 1,
  G_WOOD = 2,
  G_ROPE = 3,
  G_SNOW = 4,
  G_PILLAR = 5,
  G_SACK = 6,
  G_LAMP = 7;
function grottoOf(id) {
  const g = GROTTO[id],
    s = new Scenery(),
    q = s.rnd,
    H = places[id].half,
    tall = g.tall || 1,
    [n, w, so] = g.out.map((o) => H + o),
    as = (m, seed = q()) => ((s.mat = m), (s.seed = seed), s),
    ground = g.ground || (() => 0),
    top = 60 * tall,
    rope = (x, y0, z, y1 = top) => as(G_ROPE).beam([x, y0, z], [x, y1, z], 0.1 * tall, 0.1 * tall, 4);
  // the way round, seen from inside from left to right: west side to the north, north side, east side to the south, south side
  const walls = [
      [
        [-w, so],
        [-w, -n],
      ],
      [
        [-w, -n],
        [w, -n],
      ],
      [
        [w, -n],
        [w, so],
      ],
      [[w, so], [-w, so]], // prettier-ignore
    ],
    // the rock leans over the higher it goes and closes to a ceiling: [height, how far inwards]
    rows = [[-(g.deep || 1), -1], [0, 1], [3, 0], [8, -0.5], [15, 0.5], [24, 1], [35, 3], [46, 9], [54, 20], [60, 40]].map(([y, i]) => [y > 0 ? y * tall : y, i]), // prettier-ignore
    rough = (u, v) => 1.7 * sin(u * 0.31 + v * 0.05) + 1.2 * sin(u * 0.73 + v * 0.11 + 2) + 0.9 * sin(v * 0.35 + u * 0.17);
  rows.push([64 * tall, min(n, w) * 0.72], [66 * tall, min(n, w) - 1]);
  walls.forEach(([a, b], side) => {
    if (g.open && side === 1) return;
    const l = hypot(b[0] - a[0], b[1] - a[1]),
      cols = Math.ceil(l / 5),
      P = (k, j) => {
        const u = (l * k) / cols,
          [y, inw] = rows[clamp(j, 0, rows.length - 1)],
          x = lerp(a[0], b[0], k / cols),
          z = lerp(a[1], b[1], k / cols),
          i = inw + (inw < 40 ? rough(u + side * 90, y) * min(1, k / 3, (cols - k) / 3) : 0);
        return [x * (1 - i / w), y + (inw > 15 ? 2.5 * sin(u * 0.2 + j) : 0), z * (1 - i / n)];
      };
    for (let c = 0; c < cols; c += 6) {
      s.begin();
      as(G_ROCK);
      const e = min(cols, c + 6),
        ids = [];
      for (let k = c; k <= e; k++)
        ids.push(
          rows.map((_, j) => {
            const [p, r, t, d, v] = [P(k, j), P(k + 1, j), P(k, j + 1), P(k - 1, j), P(k, j - 1)],
              no = cross([r[0] - d[0], r[1] - d[1], r[2] - d[2]], [t[0] - v[0], t[1] - v[1], t[2] - v[2]]);
            return s.vert(...p, ...no, (l * k) / cols + side * 90, p[1]);
          }),
        );
      for (let k = 0; k < e - c; k++)
        for (let j = 0; j + 1 < rows.length; j++)
          s.o.i.push(ids[k][j], ids[k + 1][j], ids[k + 1][j + 1], ids[k][j], ids[k + 1][j + 1], ids[k][j + 1]);
    }
    if (!g.sky || side === 3) return;
    // the painted sky: one cloth beside the other, each on a spar that hangs from the rock; a few are missing, one has come down at one end
    const [y0, y1] = g.sky,
      wide = 25 * tall,
      bays = Math.round((l - 24) / wide),
      size = (l - 24) / bays,
      ux = (b[0] - a[0]) / l,
      uz = (b[1] - a[1]) / l,
      at = (u, y, i) => [a[0] + ux * u - uz * i, y, a[1] + uz * u + ux * i]; // i: how far in front of the rock
    for (let k = 0; k < bays; k++) {
      const u0 = 12 + k * size + 0.6,
        u1 = u0 + size - 1.2,
        fallen = (k * 5 + side) % 11 === 4,
        up = (u) => y1 - (fallen ? ((u - u0) / (u1 - u0)) * (y1 - y0) * 0.55 : 0);
      s.begin();
      // posts with struts carry it
      as(G_WOOD).beam(at(u0 - 0.6, -(g.deep || 2), 5.4), at(u0 - 0.6, y1 + 1.5, 5.4), 0.34 * tall, 0.28 * tall, 5);
      s.beam(at(u0 - 0.6, -(g.deep || 2), 5.4 + 7 * tall), at(u0 - 0.6, y1 * 0.45, 5.4), 0.24 * tall, 0.2 * tall, 4);
      if ((k * 7 + side * 3) % 5 === 1) {
        // bare rock, and across it a loose rope
        as(G_ROPE).beam(at(u0, y1 * 0.95, 4), at(u1, y1 * 0.7, 4), 0.1 * tall, 0.1 * tall, 4);
        continue;
      }
      as(G_WOOD).beam(at(u0, up(u0) + 0.5, 5), at(u1, up(u1) + 0.5, 5), 0.3 * tall, 0.3 * tall, 5);
      for (const u of [u0 + 2, u1 - 2]) as(G_ROPE).beam(at(u, up(u), 5), at(u, top, 5), 0.1 * tall, 0.1 * tall, 4);
      const C = 12,
        seed = q(),
        low = (u) => y0 - 0.9 * sin(((u - u0) / (u1 - u0)) * PI) + 0.35 * sin(u * 0.9);
      as(G_CLOTH, seed);
      const id = [];
      for (let c = 0; c <= C; c++) {
        const u = lerp(u0, u1, c / C),
          no = norm([-uz + ux * 0.5 * cos(c * 2.1), 0.05, ux + uz * 0.5 * cos(c * 2.1)]);
        id.push([0, 0.5, 1].map((t) => s.vert(...at(u, lerp(low(u), up(u), t), 5 + 0.5 * sin(c * 2.1) * (1.2 - t)), ...no, u - u0, lerp(y0, y1, t))));
      }
      for (let c = 0; c < C; c++)
        for (let j = 0; j < 2; j++) s.o.i.push(id[c][j], id[c + 1][j], id[c + 1][j + 1], id[c][j], id[c + 1][j + 1], id[c][j + 1]);
    }
  });
  for (const [x, z, r] of g.pillars || []) {
    s.begin();
    const y = ground(x, z),
      a = q() * 9;
    s.at(x, 0, z, 0, () =>
      as(G_PILLAR).lathe(
        // on a steep slope without a wide foot, that would stick out of it like a bowl, and down to the field: after the great avalanche the slope lies lower
        [[g.snowy ? 1.12 : 1.9, min(y - 17, -4)], [g.snowy ? 1.1 : 1.62, y], [g.snowy ? 1.07 : 1.25, y + 1.6], [1.04, y + 5], [0.94, y + 12], [0.92, y + 24], [1.05, top * 0.62], [1.4, top * 0.82], [2.4, top + 3]].map(([k, h]) => [k * r, h]), // prettier-ignore
        17,
        (t) => 1 + 0.1 * sin(t * 3 + a) + 0.07 * sin(t * 7 + a * 2),
      ),
    );
    // on a steep slope a foot looks cut off: snow lies heaped against it all round
    if (g.snowy)
      s.at(0, 0, 0, 0, () => {
        as(G_SNOW);
        const ids = [];
        for (let k = 0; k <= 24; k++)
          ids.push(
            [0, 0.25, 0.55, 1].map((t) => {
              const w = (k / 24) * TAU,
                d = r * lerp(0.9, 2.1 + 0.25 * sin(w * 3 + a), t),
                X = x + sin(w) * d,
                Z = z + cos(w) * d;
              return s.vert(X, ground(X, Z) - 0.1 + r * (0.6 + 0.15 * sin(w * 2 + a)) * (1 - t) ** 1.7, Z, ...norm([sin(w), 1.1, cos(w)]), w * r, d);
            }),
          );
        for (let k = 0; k < 24; k++) for (let j = 0; j < 3; j++) s.o.i.push(ids[k][j], ids[k][j + 1], ids[k + 1][j + 1], ids[k][j], ids[k + 1][j + 1], ids[k + 1][j]);
      });
    // stones at its foot
    for (let k = 0; k < (g.snowy ? 0 : 5); k++) {
      const t = q() * TAU,
        d = r * (1.55 + q() * 0.5),
        c = 0.6 + q() * 1.1;
      if (max(abs(x + sin(t) * d), abs(z + cos(t) * d)) < H + 3) continue; // never in the field
      s.at(x + sin(t) * d, y + c * 0.2, z + cos(t) * d, q() * 6, () => as(G_ROCK).box(0, 0, 0, c, c * 0.8, c * 0.8, 0.55));
    }
  }
  for (const [x, z, a] of g.scaffolds || []) {
    s.begin();
    s.at(x, ground(x, z), z, a, () => {
      as(G_WOOD);
      const h = 12.5;
      for (const i of [-1, 1]) for (const k of [-1, 1]) s.beam([i * 2.4, -1, k * 1.6], [i * 2.1, h, k * 1.4], 0.2, 0.16, 5);
      for (const y of [4.6, 9.2]) s.box(0, y, 0, 2.9, 0.14, 1.9);
      for (const k of [-1, 1]) for (const y of [0, 4.6]) for (const g of [-1, 1]) s.beam([g * 2.3, y, k * 1.6], [-g * 2.2, y + 4.6, k * 1.5], 0.1, 0.1, 4); // prettier-ignore
      for (const i of [-0.4, 0.4]) s.beam([i + 0.9, 0, 2.6], [i + 0.9, 9.6, 1.75], 0.08, 0.08, 4);
      for (let y = 0.7; y < 9.4; y += 0.8) s.box(0.9, y, 2.6 - (y / 9.6) * 0.85, 0.42, 0.05, 0.05);
    });
  }
  // a drum on two stands, a rope goes from it up into the dark
  for (const [x, z, a] of g.winches || []) {
    s.begin();
    const y = ground(x, z);
    s.at(x, y, z, a, () => {
      as(G_WOOD).box(0, 0.16, 0, 2.1, 0.16, 1.3);
      for (const i of [-1, 1]) for (const k of [-1, 1]) s.beam([i * 1.6, 0.2, k * 1.1], [i * 1.6, 2.1, 0], 0.16, 0.14, 5);
      s.beam([-2.1, 1.75, 0], [2.3, 1.75, 0], 0.16, 0.16, 6)
        .beam([2.3, 1.75, 0], [2.3, 2.75, 0.4], 0.09, 0.09, 4)
        .beam([2.3, 2.75, 0.4], [3, 2.75, 0.4], 0.09, 0.09, 4);
      as(G_ROPE).beam([-1.25, 1.75, 0], [1.25, 1.75, 0], 0.66, 0.66, 10);
    });
    rope(x, y + 2.3, z);
  }
  // a stone on a rope: it holds something up that hangs elsewhere
  for (const [x, z] of g.weights || []) {
    s.begin();
    const y = ground(x, z) + 3.4;
    s.at(x, y, z, q(), () => {
      as(G_SACK).box(0, 0, 0, 1.15, 1.25, 1.15, 0.86);
      as(G_ROPE).box(0, 0, 0, 1.22, 0.14, 1.22).box(0, 1.5, 0, 0.3, 0.3, 0.3);
    });
    rope(x, y + 1.3, z);
  }
  for (const [x, z, a] of g.heaps || []) {
    s.begin();
    s.at(x, ground(x, z), z, a, () => {
      as(G_SNOW).dome(2.5, (X, Z) => 1.6 * max(0, 1 - hypot(X, Z) / 2.5) ** 0.8, 14, 4);
      s.at(2.7, 0, 0.6, 0.4, () => as(G_SACK).lathe([[0.2, 0], [0.95, 0.25], [1.05, 0.9], [0.8, 1.6], [0.3, 1.95], [0.5, 2.35], [0, 2.3]], 9), 0.1, 0.18); // prettier-ignore
      s.at(-2.1, 0.9, 1.2, 0.3, () => as(G_WOOD).lathe([[1.15, 0], [1.2, 0.42], [1.05, 0.42], [1.0, 0.08], [0, 0.08]], 14), 0.9, 0.2); // prettier-ignore
    });
  }
  return s.done(48);
}
// The lamps that are sun and moon: a round lantern of paper as high as a house. Its middle is at 0
function grottoLamp() {
  const s = new Scenery(),
    n = 12;
  s.mat = G_LAMP;
  s.lathe(Array.from({ length: n + 1 }, (_, k) => [5 * sin((k / n) * PI) + 0.01, -4.7 * cos((k / n) * PI)]), 20); // prettier-ignore
  s.mat = G_WOOD;
  s.at(0, 4.7, 0, 0, () => s.lathe([[1.5, -0.4], [1.5, 0.3], [0, 0.35]], 10)).at(0, -4.9, 0, 0, () => s.lathe([[0, -0.3], [1.3, -0.25], [1.3, 0.3]], 10)); // prettier-ignore
  s.mat = G_ROPE;
  s.beam([0, 5, 0], [0, 130, 0], 0.16, 0.16, 4);
  return s.done(999);
}
function grottoProgram() {
  return prog(
    `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aU;uniform mat4 uVP;uniform vec4 uShift;out vec3 vP,vN;out vec2 vU;flat out vec2 vM;void main(){vP=aP*uShift.w+uShift.xyz;vN=aN;vU=aU.xy;vM=aU.zw;gl_Position=uVP*vec4(vP,1);}`,
    LIT +
      `uniform vec4 uHang[2];uniform vec3 uLine,uGlowC,uPil[6];uniform float uTall,uCut;in vec3 vP,vN;in vec2 vU;flat in vec2 vM;out vec4 o;
void main(){vec3 P=vP,N=normalize(vN),c;float m=vM.x,D=length(P-uEye),lit=dot(N,uSun)*.5+.5,ink=0.,key=.3,h=P.y/uTall;vec4 a=texture(uDet,vU/8.),b=texture(uDet,vU/47.+vM.y);
 // the ceiling between a high eye and the field would hide it; a pillar next to the eye goes as a whole, not only its foot
 if(P.y>10.&&D+14.*(b.r-.5)<uCut)discard;
 if(m>4.5&&m<5.5){float n=1e3,e=0.;for(int i=0;i<6;i++){float q=distance(P.xz,uPil[i].xy)-uPil[i].z;if(q<n){n=q;e=distance(uEye.xz,uPil[i].xy);}}if(e+8.*(a.r-.5)<27.)discard;}
 vec3 lamps=vec3(0);for(int i=0;i<2;i++){vec3 d=uHang[i].xyz-P;lamps+=(i==0?vec3(1.,.66,.30):vec3(.62,.66,.62))*uHang[i].w*exp(-dot(d,d)/(260.*uTall*uTall));}
 if(m<.5||m>4.5&&m<5.5){ // rock: strokes run down it, and it is lost in the dark above
  float st=texture(uDet,vec2(vU.x*.060,vU.y*.016+b.r*.12)).b,s2=texture(uDet,vec2(vU.x*.021,vU.y*.010+.4)).r,up=smoothstep(12.,46.,h);
  c=mix(uPap*vec3(.78,.70,.64),uPap*1.15+uLite*.07,uNit);float s=smoothstep(.47,.62,st+(.5-lit)*.2);
  ink=mix(.10+.45*(1.-lit)+.55*s+.35*smoothstep(.52,.66,s2),.10+.6*(1.-lit)+.45*s,uNit)*(1.-.55*max(N.y,0.));
  // roots hang out of the ceiling
  float rt=texture(uDet,vec2(P.x*.11+P.z*.07,h*.02)).b;ink+=up*1.5;c+=uNit*uLine*.05*s*(1.-up);
  if(h>34.)ink*=1.-.6*smoothstep(.60,.66,rt)*smoothstep(34.,44.,h);
  key=m<.5?.26:.62;c+=lamps*(uTall<.9?.26:.10)*(.4+b.r)+step(uTall,.9)*uLite*.07*(.5+s);}
 else if(m<1.5){ // the painted sky: strips of cloth sewn together, folds, clouds from a broad brush
  float v=vU.y/uTall,sd=abs(fract(vU.x/(5.*uTall))-.5)*5.,w=max(fwidth(vU.x),.03);
  c=mix(uPap*vec3(1.05,1.04,1.02),uPap*mix(vec3(1.),uTint,.55),smoothstep(6.,34.,v));c=mix(c,uPap*1.55+uLite*.05,uNit*(1.-.55*smoothstep(8.,36.,v)));
  float cl=smoothstep(.53,.545,texture(uDet,vec2(vU.x*.010+vM.y*3.,v*.034+vM.y)).a+.10*a.r-.05);c=mix(c,mix(vec3(1.04)*max(uPap,vec3(.75)),uPap*2.1+.02,uNit),cl*.45);
  float fo=sin(vU.x*1.25+vM.y*9.+.5*sin(v*.17));c*=1.+.05*fo;
  ink=.42*smoothstep(.10+w,.02,sd)+.22*step(.5,fract(v*.9))*smoothstep(.10+w,.02,abs(sd-.32))+.10*smoothstep(.5,.9,-fo)+.9*smoothstep(27.,38.,v)+.12*a.r;
  if(uNit>.1){vec2 q=vec2(vU.x,v)/3.1,i=floor(q);float r=fract(sin(dot(i+vM.y*40.,vec2(12.9,78.2)))*43758.5);c=mix(c,uLine,uNit*step(.80,r)*smoothstep(.13,.09,length(fract(q)-.5)));}
  c+=lamps*mix(vec3(.10,.05,-.02),vec3(.34),uNit);key=.42;}
 else if(m<2.5){c=mix(vec3(.60,.45,.32),vec3(.27,.21,.19),uNit)*(.75+.5*a.r);ink=.08+.45*(1.-lit)+.3*smoothstep(.5,.65,texture(uDet,vU*vec2(.5,.08)).b);ink+=1.1*smoothstep(14.,44.,h);key=.85;}
 else if(m<3.5){c=mix(vec3(.62,.50,.34),vec3(.36,.30,.24),uNit);ink=.1+.5*(1.-lit)+.45*step(.5,fract(vU.y*1.1+vU.x*.5))+1.2*smoothstep(14.,48.,h);key=.72;}
 else if(m<4.5){c=mix(vec3(.96,.95,.92),vec3(.46,.52,.64),uNit);vec2 q=P.xz*3.1,i=floor(q);float r=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);if(uTall>1.9)c=uPap*mix(1.06,1.15,uNit);ink=.05+.4*(1.-lit)*(uTall>1.9?.55:1.)+(uTall>1.9?.0:.35)*step(.72,r)*step(max(abs(fract(q.x+r)-.5),abs(fract(q.y)-.5)),.32);key=.66;}
 else if(m<6.5){c=mix(vec3(.70,.60,.46),vec3(.34,.31,.32),uNit);ink=.1+.6*(1.-lit)+.25*a.r;key=.95;}
 else{ // a lantern as large as a house: ribs, and the light inside
  float on=max(uGlowC.r,uGlowC.g),rib=smoothstep(.86,.98,abs(fract(vU.y/1.15)-.5)*2.);c=mix(uPap*.62,uGlowC*(.80+.32*max(dot(N,normalize(uEye-P)),0.)),clamp(on*2.,0.,1.));ink=.42*rib+.06*a.r;key=1.25;}
 if(m>1.5&&m<6.5)c=mix(c,c*uPap*1.05,.35*(1.-uNit));
 c=inkOn(c,ink);if(m<6.5)c+=fire(P,N,0.)*.4;
 float f=(m<6.5?.42:.12)*(1.-exp(-pow(D/(230.*uTall),2.)))*smoothstep(50.,10.,h);
 o=vec4(mix(c,uPap*mix(.92,1.,uNit),f),key*(1.-f));}`,
  );
}
// does the picture reach the border?
const grottoNear = (a) => cam.wide || cam.p < 0.9 || max(abs(cam.x) + cam.D * 0.75, abs(cam.z) + cam.D * 0.62) > HALF + a;
on(
  'drawSolid',
  (C) => {
    const g = GROTTO[place.id];
    if (!g || (inPlace('palace') && cam.wide) || !grottoNear(0)) return;
    if (!grotto.made.has(place.id)) grotto.made.set(place.id, grottoOf(place.id));
    grotto.p ||= grottoProgram();
    grotto.lamp ||= grottoLamp();
    const nit = C.uNit,
      line = style.skies[nit > 0.5 ? style.skies.length - 1 : 0].line,
      tall = g.tall || 1,
      l = g.lamps,
      z = l ? l[2] - HALF - g.out[0] : 0,
      sun = l ? 1 - smooth(0.42, 0.52, nit) : 0,
      moon = l ? smooth(0.62, 0.9, nit) : 0,
      // the sun is let down on its rope and goes out; then it is pulled up, and the moon comes down lit
      sunY = (lerp(17, 9, clamp(nit * 2, 0, 1)) + 50 * smooth(0.55, 0.95, nit)) * tall * (l?.[3] || 1),
      moonY = lerp(62, 18, smooth(0.55, 0.95, nit)) * tall * (l?.[3] || 1);
    // how far from the eye the ceiling begins to be drawn: only for an eye as high as the ceiling
    const cut = 0.95 * cam.D * smooth(20 * tall, 32 * tall, eye[1]);
    const hang = new Float32Array([...(g.glow || [l ? l[0] : 0, sunY, z, sun]), l ? l[1] : 0, moonY, z, moon]);
    grotto.p.use({ ...C, uHang: hang, uLine: line, uTall: tall, uCut: cut, uPil: (g.at ||= new Float32Array(g.pillars.flat())), uShift: [0, 0, 0, 1], uGlowC: [0, 0, 0] });
    grotto.made.get(place.id).draw(VP);
    if (l && (cam.wide || cam.p < 0.9)) {
      const s = l[3] || 1;
      if (nit < 0.95) (grotto.p.use({ uShift: [l[0], sunY, z, s], uGlowC: [1.22 * sun, 0.86 * sun, 0.44 * sun] }), grotto.lamp.draw());
      if (nit > 0.55) (grotto.p.use({ uShift: [l[1], moonY, z, s], uGlowC: [1.02 * moon, 0.97 * moon, 0.8 * moon] }), grotto.lamp.draw());
    }
    pWorld.use(C);
  },
  5,
);
// Whoever looks from low down sees as far as the rock, not into white mist
on('uniforms', (C) => {
  if (inPlace('harbour') || inPlace('palace') || !GROTTO[place.id]) return;
  const k = clamp((0.86 - cam.p) / 0.3, 0, 1);
  if (k) for (const n of ['uFogD', 'uFogV']) C[n] = lerp(C[n], max(C[n], 96), k);
});
// ───── the shadow of the rock on the ground behind the border, and the sun that goes out like a lamp: its circle draws together round the hero, flickers twice, and it is dark
let grottoDim = null;
let grottoDusk = 1e9; // the second in which it goes out, 1e9: never
on('place', () => {
  const e = style.skies;
  grottoDusk = 1e9;
  for (let k = 1; k < e.length && e[0].nit < 0.4; k++)
    if (e[k - 1].nit < 0.5 && e[k].nit >= 0.5) grottoDusk = lerp(e[k - 1].s, e[k].s, (0.5 - e[k - 1].nit) / (e[k].nit - e[k - 1].nit));
});
on(
  'drawClear',
  (C) => {
    const g = GROTTO[place.id];
    if (!g || (inPlace('palace') && cam.wide)) return;
    const t = yardOn || winT >= 0 ? 99 : run - grottoDusk,
      going = t > -8 && t < 5,
      near = grottoNear(0);
    if (!going && !near) return;
    grottoDim ||= prog(
      `uniform mat4 uVP;uniform vec4 uBox;out vec3 P;void main(){if(uBox.w<0.){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;P=vec3(q,0);gl_Position=gl_VertexID<3?vec4(q,0.,1.):vec4(2);return;}
int s=gl_VertexID/6,k=gl_VertexID%6;vec2 c=k==0||k==3?vec2(0):k==1?vec2(1,0):k==5?vec2(0,1):vec2(1);float i=uHalf+1.;vec2 A=s==0?mix(vec2(-uBox.y,-uBox.x),vec2(uBox.y,-i),c):s==1?mix(vec2(-uBox.y,i),vec2(uBox.y,uBox.z+70.),c):s==2?mix(vec2(-uBox.y,-i),vec2(-i,i),c):mix(vec2(i,-i),vec2(uBox.y,i),c);P=vec3(A.x,.06,A.y);gl_Position=uVP*vec4(P,1);}`,
      `uniform vec4 uBox,uRing;uniform vec3 uX,uY,uFw,uEye,uInk;uniform vec2 uTan;uniform sampler2D uDet;in vec3 P;out vec4 o;void main(){float a;if(uBox.w<0.){vec3 r=normalize(uFw+uX*P.x*uTan.x+uY*P.y*uTan.y);vec2 g=uEye.xz+r.xz*(uEye.y/max(-r.y,.02));float d=length(g-uRing.xy)+(texture(uDet,g/19.).r-.5)*7.;a=uRing.w+(.50-uRing.w)*smoothstep(uRing.z-3.,uRing.z+9.,d)*step(.001,uBox.x)*uBox.x;}
 else{vec2 q=abs(P.xz)-uHalf;float n=(texture(uDet,P.xz/29.).r-.5)*9.,d=max(q.x,q.y)+n,l=min(min(uBox.y-abs(P.x),P.z>0.?uBox.z-P.z:uBox.x+P.z),40.);a=uBox.w*(.30*smoothstep(3.,12.,d)+.62*smoothstep(26.,4.,l+n*.6)*smoothstep(1.,8.,d));}
 o=vec4(uInk*a,a);}`,
    );
    const T = Math.tan(0.31),
      all = { uVP: VP, uInk: C.uInk, uDet: 3, uEye: eye, uX: cam.v.x, uY: cam.v.y, uFw: cam.f, uTan: [(T * W) / H, T] };
    gl.bindVertexArray(vNone);
    if (near) {
      grottoDim.use({ ...all, uBox: [HALF + g.out[0], HALF + g.out[1], HALF + g.out[2], lerp(0.72, 0.66, C.uNit)], uRing: [0, 0, 0, 0] });
      const first = g.open ? 6 : 0; // the place paints its north itself
      gl.drawArrays(gl.TRIANGLES, first, 24 - first);
    }
    if (going) {
      const blink = (a, b) => (opt('calm') ? 0 : smooth(a, a + 0.07, t) * (1 - smooth(b, b + 0.12, t))),
        out = smooth(-0.1, 0.1, t) * (1 - smooth(0.6, 5, t)),
        dark = max(0.2 * blink(-1.9, -1.72), 0.27 * blink(-0.85, -0.62), 0.42 * out);
      grottoDim.use({
        ...all,
        uBox: [smooth(-8, -1, t) * (1 - smooth(0.6, 5, t)), 0, 0, -1],
        uRing: [hero.x, hero.z, lerp(80, 13, smooth(-8, 0, t)), dark],
      });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  },
  -20,
);
