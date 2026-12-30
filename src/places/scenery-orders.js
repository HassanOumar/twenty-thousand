// ───────── how the things of the orders look (places/orders-things.js): drum towers, the cart with the pot of colour, the gate. The same in every place,
// in the light and the ink of the place; a place can build a part itself: look(s, part), s = new Scenery(). Parts are listed in `orderPart`.
const O_WOOD = 1,
  O_STONE = 2,
  O_BRONZE = 3,
  O_CLAY = 6,
  O_ROPE = 9,
  O_RED = 20,
  O_GOLD = 21,
  O_SKIN = 22,
  O_CLOTH = 23,
  O_DARK = 24,
  O_COLOUR = 25,
  O_SNOW = 26; // the wall in the snow: places/orders-look-snow.js
const orderShow = { models: new Map() };
// What closes a gate: dark from the front (his men come out of it), and from behind a shut door of planks with a beam across it. w: half its width
function gateBack(s, w) {
  const n = 9,
    a = w / n;
  dry(s, O_DARK, 0.5).box(0, 2.3, -0.9, w, 2.4, 0.1);
  for (let k = 0; k < n; k++) dry(s, O_WOOD).box((2 * k + 1 - n) * a, 2.3, -1.06, a * 0.93, 2.36 - 0.05 * s.rnd(), 0.05);
  for (const y of [0.75, 3.85]) dry(s, O_BRONZE, 0.5).box(0, y, -1.13, w * 0.98, 0.13, 0.03);
  for (let k = 0; k < n; k++) for (const y of [0.75, 3.85]) dry(s, O_GOLD, 0.4).box((2 * k + 1 - n) * a, y, -1.17, 0.06, 0.06, 0.03);
  dry(s, O_RED, 0.4).box(0, 2.3, -1.24, w * 0.9, 0.17, 0.1);
  for (const g of [-1, 1]) dry(s, O_BRONZE, 0.6).box(g * w * 0.55, 2.3, -1.26, 0.13, 0.32, 0.14);
}
const orderPart = {
  // four legs that lean inwards, a platform, a small roof with bent corners, a ladder
  tower(s) {
    const h = 5.6;
    for (const x of [-1, 1]) for (const z of [-1, 1]) dry(s, O_RED, 0.5).beam([x * 1.35, 0, z * 1.35], [x * 1.12, h, z * 1.12], 0.16, 0.13, 7); // prettier-ignore
    for (const y of [1.1, 1.75])
      for (const [a, b] of [[[-1.3, -1.3], [1.3, -1.3]], [[1.3, -1.3], [1.3, 1.3]], [[-1.3, 1.3], [-1.3, -1.3]], [[1.3, 1.3], [-1.3, 1.3]]]) beamBetween(s, [a[0], y, a[1]], [b[0], y, b[1]], 0.08); // prettier-ignore
    for (let k = -3; k <= 3; k++) dry(s, O_WOOD).box(k * 0.42, 1.86, 0, 0.19, 0.06, 1.5);
    beamBetween(s, [-1.15, 0.1, -1.25], [1.15, 1.7, -1.25], 0.06);
    beamBetween(s, [1.15, 0.1, -1.25], [-1.15, 1.7, -1.25], 0.06);
    // the roof: four planes, higher at the corners
    const e = (x, z) => [x * 2.05, h + 0.28, z * 2.05],
      top = [0, h + 1.5, 0],
      m = (x, z) => [x * 1.75, h - 0.02, z * 1.75];
    for (const [a, b] of [
      [
        [-1, 1],
        [1, 1],
      ],
      [
        [1, 1],
        [1, -1],
      ],
      [
        [1, -1],
        [-1, -1],
      ],
      [
        [-1, -1],
        [-1, 1],
      ],
    ]) {
      // prettier-ignore
      const c = m((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      dry(s, O_WOOD, 0.7)
        .tri(e(...a), c, top)
        .tri(c, e(...b), top);
      dry(s, O_GOLD, 0.4)
        .beam(e(...a), c, 0.06, 0.06, 5)
        .beam(c, e(...b), 0.06, 0.06, 5)
        .beam(e(...a), top, 0.07, 0.05, 5);
    }
    dry(s, O_GOLD, 0.8).lathe([[0, h + 1.35], [0.2, h + 1.5], [0.12, h + 1.7], [0.2, h + 1.85], [0, h + 2.15]], 10); // prettier-ignore
    beamBetween(s, [-1.2, DRUM.high, 0], [-1.0, DRUM.high, 0], 0.12);
  },
  // the drum lies on its side: its skin looks along z
  drum(s) {
    const r = DRUM.big;
    s.at(0, 0, 0, 0, () => {
      dry(s, O_RED, 0.6).lathe([[r * 0.86, -0.72], [r * 0.99, -0.4], [r * 1.03, 0], [r * 0.99, 0.4], [r * 0.86, 0.72]], 24); // prettier-ignore
      for (const g of [-1, 1]) {
        dry(s, O_GOLD, 0.7).lathe([[r * 0.88, g * 0.62 - 0.07], [r * 0.95, g * 0.62], [r * 0.88, g * 0.62 + 0.07]], 24); // prettier-ignore
        for (let k = 0; k < 16; k++) s.at(sin((k / 16) * TAU) * r * 0.97, g * 0.5, cos((k / 16) * TAU) * r * 0.97, 0, () => dry(s, O_GOLD, 0.2).box(0, 0, 0, 0.06, 0.06, 0.06)); // prettier-ignore
      }
      dry(s, O_RED, 0.5).lathe([[r * 0.5, 0.765], [r * 0.42, 0.8], [r * 0.3, 0.8], [r * 0.24, 0.775]], 24); // prettier-ignore
      dry(s, O_SKIN, 0.3).lathe([[r * 0.86, 0.72], [r * 0.6, 0.76], [0, 0.78]], 24).lathe([[0, -0.78], [r * 0.6, -0.76], [r * 0.86, -0.72]], 24); // prettier-ignore
    }, PI / 2); // prettier-ignore
  },
  // a beater: hangs from the roof and swings against the skin; the room's middle is where it hangs
  stick(s) {
    dry(s, O_ROPE, 0.3).beam([0, 0, 0], [0, -1.35, 0], 0.05, 0.05, 5);
    s.at(0, -1.7, 0, 0, () => dry(s, O_WOOD, 0.4).beam([0, 0, 1.15], [0, 0, 0], 0.13, 0.15, 8));
    s.at(0, -1.7, 0, 0, () => s.at(0, 0, 0, 0, () => dry(s, O_CLOTH, 0.5).lathe([[0, -0.42], [0.27, -0.3], [0.31, 0], [0.24, 0.16], [0, 0.2]], 10), PI / 2)); // prettier-ignore
  },
  // the drum was not silenced: two long banners and two fires at the front
  kept(s) {
    for (const g of [-1, 1]) {
      dry(s, O_WOOD, 0.5).beam([g * 1.75, 0, 1.6], [g * 1.75, 7.4, 1.6], 0.07, 0.05, 6);
      for (let k = 0; k < 8; k++) {
        const w = (q) => 0.16 * sin(q * 1.1 + g),
          y = 7.1 - k * 0.55;
        dry(s, O_CLOTH, 0.6).quad([g * 1.75 - 0.5, y - 0.55, 1.68 + w(k + 1)], [g * 1.75 + 0.5, y - 0.55, 1.68 + w(k + 1)], [g * 1.75 + 0.5, y, 1.68 + w(k)], [g * 1.75 - 0.5, y, 1.68 + w(k)]); // prettier-ignore
      }
      dry(s, O_GOLD, 0.5).box(g * 1.75, 7.2, 1.62, 0.62, 0.07, 0.07);
    }
  },
  // what is left of a tower
  wreck(s) {
    for (const [x, z, h, a, b] of [
      [-1.35, -1.35, 1.7, 0.1, -0.2],
      [1.35, -1.35, 0.9, -0.3, 0.1],
      [-1.35, 1.35, 0.7, 0.2, 0.3],
      [1.35, 1.35, 1.3, 0.3, 0.1],
    ])
      // prettier-ignore
      dry(s, O_RED, 0.5).beam([x, 0, z], [x + a, h, z + b], 0.16, 0.12, 7);
    for (let k = 0; k < 9; k++) s.at(rrs(s, 2), 0.1 + s.rnd() * 0.25, rrs(s, 2), s.rnd() * TAU, () => dry(s, O_WOOD).box(0, 0, 0, 0.18, 0.05, 1.2), rrs(s, 0.2)); // prettier-ignore
    for (let k = 0; k < 3; k++)
      s.at(rrs(s, 2.2), 0.2, rrs(s, 2.2), s.rnd() * TAU, () => dry(s, O_RED, 0.5).beam([0, 0, -1.6], [0, 0.2, 1.6], 0.14, 0.12, 7));
    s.at(0.9, 0.35, 1.2, 0.6, () =>
      dry(s, O_WOOD, 0.7).tri([-1.6, 0, 1], [1.6, 0.1, 1], [0, 0.9, -0.9]).tri([1.6, 0.1, 1], [1.2, 0, -1.4], [0, 0.9, -0.9]),
    );
  },
  // the cart looks along +z: a flat waggon, on it the pot, held by four posts with a rope
  cart(s) {
    dry(s, O_WOOD, 0.4).box(0, 1.02, 0, 1.0, 0.09, 1.7);
    for (const x of [-1, 1]) dry(s, O_RED, 0.5).box(x * 0.98, 1.22, 0, 0.06, 0.16, 1.75);
    for (const x of [-0.92, 0.92]) for (const z of [-1.5, 1.5]) dry(s, O_GOLD, 0.5).beam([x, 1.1, z], [x, 2.1, z], 0.06, 0.05, 6); // prettier-ignore
    for (const x of [-0.45, 0.45]) beamBetween(s, [x, 1, 1.6], [x, 1.2, 4.7], 0.07);
    beamBetween(s, [-1.1, 1.25, 4.4], [1.1, 1.25, 4.4], 0.07);
    for (const z of [-1, 1]) beamBetween(s, [-1.2, 0.8, z], [1.2, 0.8, z], 0.08);
    dry(s, O_CLAY, 0.4).lathe([[0.55, 1.1], [1.0, 1.5], [1.18, 2.05], [1.0, 2.55], [0.8, 2.72], [0.9, 2.9], [0.92, 3.0], [0.76, 3.0]], 20); // prettier-ignore
    dry(s, O_GOLD, 0.5).lathe(
      [
        [1.12, 1.92],
        [1.21, 2.02],
        [1.18, 2.12],
      ],
      20,
    );
    dry(s, O_COLOUR, 0.5).lathe([[0.78, 2.92], [0.4, 2.97], [0, 2.99]], 20); // prettier-ignore
    for (let k = 0; k < 7; k++) {
      const a = k * 0.9 + 0.3;
      dry(s, O_COLOUR, 0.5).beam([sin(a) * 0.9, 2.95, cos(a) * 0.9], [sin(a) * 1.2, 2.5 - (k % 3) * 0.35, cos(a) * 1.2], 0.09, 0.06, 5);
    }
  },
  wheel(s) {
    s.at(0, 0, 0, 0, () => wheel(s, 0, 0, 0, 0, 0, 0.8), 0, PI / 2);
  },
  horse: (s) => horse(s, 0, 0, 0, 0, 1.12),
  // what is left of a cart: the waggon on its side, the pot in pieces
  scrap(s) {
    s.at(0, 0.7, 0, 0.3, () => {
      dry(s, O_WOOD, 0.4).box(0, 0, 0, 1.0, 0.09, 1.7);
      wheel(s, 0.4, 0.35, 1, 0, 0.1, 0.8);
      wheel(s, 0.3, 0.35, -1, 0, -0.1, 0.8);
    }, 0, 1.15); // prettier-ignore
    for (let k = 0; k < 7; k++) {
      const a = s.rnd() * TAU,
        r = 1 + s.rnd() * 2;
      s.at(sin(a) * r, 0.1, cos(a) * r, s.rnd() * TAU, () => dry(s, O_CLAY, 0.4).lathe([[0.6, 0], [0.7, 0.3], [0.5, 0.55]], 5, (t) => (t < 2.2 ? 1 : 0.02)), 0.5); // prettier-ignore
    }
    dry(s, O_COLOUR, 0.5).lathe([[2.4, 0.03], [1.5, 0.07], [0, 0.09]], 18, (t) => 1 + 0.25 * sin(t * 3) + 0.14 * sin(t * 7 + 1)); // prettier-ignore
  },
  // two posts, a heavy beam, a roof; behind it is dark. It looks along +z
  gate(s) {
    for (const g of [-1, 1]) {
      dry(s, O_STONE, 0.4).box(g * 2.75, 0.3, 0, 0.6, 0.4, 0.6, 0.85);
      dry(s, O_RED, 0.5).beam([g * 2.75, 0.4, 0], [g * 2.75, 5.4, 0], 0.34, 0.3, 10);
      s.at(g * 2.75, 0.7, 0, 0, () => dry(s, O_GOLD, 0.5).lathe([[0.36, 0], [0.42, 0.1], [0.36, 0.2]], 10)); // prettier-ignore
    }
    dry(s, O_RED, 0.55).box(0, 4.7, 0, 3.5, 0.26, 0.26);
    dry(s, O_RED, 0.55).box(0, 5.5, 0, 3.9, 0.22, 0.3);
    dry(s, O_GOLD, 0.5).box(0, 5.1, 0.12, 0.8, 0.34, 0.14);
    gateBack(s, 2.6);
    for (const g of [-1, 1]) dry(s, O_WOOD, 0.7).quad([-4.4, 5.55, g * 1.5], [4.4, 5.55, g * 1.5], [3.4, 6.9, 0], [-3.4, 6.9, 0]);
    dry(s, O_GOLD, 0.6).beam([-3.7, 6.95, 0], [3.7, 6.95, 0], 0.13, 0.13, 7);
  },
  // a winch: an upright drum of wood with four long bars; the upper part turns
  winchfoot(s) {
    for (let k = 0; k < 4; k++) s.at(0, 0, 0, (k / 4) * TAU + PI / 4, () => dry(s, O_WOOD, 0.4).beam([0, 0.55, 0.2], [0, 0.05, 1.3], 0.13, 0.13, 6));
    dry(s, O_STONE, 0.5).lathe([[1.0, 0], [0.95, 0.22], [0, 0.24]], 12); // prettier-ignore
  },
  winch(s) {
    dry(s, O_RED, 0.5).lathe([[0.42, 0.25], [0.5, 0.4], [0.36, 0.6], [0.34, 1.15], [0.5, 1.35], [0.46, 1.5], [0, 1.55]], 12); // prettier-ignore
    for (let k = 0; k < 7; k++) dry(s, O_ROPE, 0.4).lathe([[0.36, 0.6 + k * 0.08], [0.43, 0.64 + k * 0.08], [0.36, 0.68 + k * 0.08]], 12); // prettier-ignore
    for (let k = 0; k < 4; k++) s.at(0, 1.42, 0, (k / 4) * TAU, () => dry(s, O_WOOD, 0.6).beam([0, 0, 0.3], [0, 0.02, 2.1], 0.08, 0.07, 6));
    dry(s, O_GOLD, 0.5).lathe([[0.2, 1.52], [0.22, 1.7], [0, 1.85]], 10); // prettier-ignore
  },
  rope0: (s) => rope(s, [-12.2, 1, -43.4], [-3.2, 9.4, -52.7], 0.5),
  rope1: (s) => rope(s, [0, 1, -43.4], [0, 6.6, -50.6], 0.25),
  rope2: (s) => rope(s, [12.2, 1, -43.4], [3.2, 9.4, -52.7], 0.5),
  // a great lantern: a foot of stone, four posts, six sides of paper with a gold rib at every corner, a small roof
  lampfoot(s) {
    dry(s, O_STONE, 0.4).lathe([[1.25, 0], [1.2, 0.3], [0.95, 0.42], [0, 0.45]], 6); // prettier-ignore
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      dry(s, O_GOLD, 0.5).beam([sin(a) * 0.72, 0.4, cos(a) * 0.72], [sin(a) * 1.12, 1.2, cos(a) * 1.12], 0.07, 0.07, 5);
      dry(s, O_GOLD, 0.6).beam([sin(a) * 1.12, 1.2, cos(a) * 1.12], [sin(a) * 1.22, 3.6, cos(a) * 1.22], 0.075, 0.075, 5);
      dry(s, O_CLOTH, 0.6).beam([sin(a) * 1.85, 3.75, cos(a) * 1.85], [sin(a) * 1.85, 2.7, cos(a) * 1.85], 0.05, 0.11, 5);
    }
    for (const y of [1.2, 2.4, 3.6]) dry(s, O_GOLD, 0.4).lathe([[1.14 + (y - 1.2) * 0.042, y - 0.05], [1.2 + (y - 1.2) * 0.042, y], [1.14 + (y - 1.2) * 0.042, y + 0.05]], 6); // prettier-ignore
    dry(s, O_RED, 0.7).lathe([[1.9, 3.72], [1.35, 3.95], [0.8, 4.35], [0.3, 4.6], [0, 4.62]], 6); // prettier-ignore
    dry(s, O_GOLD, 0.7).lathe([[0.16, 4.55], [0.3, 4.75], [0.14, 4.95], [0, 5.3]], 8); // prettier-ignore
  },
  lamppaper(s) {
    dry(s, O_COLOUR, 0.5).lathe([[1.05, 1.22], [1.15, 3.58]], 6); // prettier-ignore
  },
  lampscrap(s) {
    dry(s, O_STONE, 0.4).lathe([[1.25, 0], [1.2, 0.3], [0.95, 0.42], [0, 0.45]], 6); // prettier-ignore
    s.at(1.1, 0.5, 0.9, 0.5, () => dry(s, O_RED, 0.7).lathe([[1.9, 0], [1.35, 0.23], [0.8, 0.63], [0.3, 0.88], [0, 0.9]], 6), 0.5); // prettier-ignore
    for (let k = 0; k < 6; k++)
      s.at(rrs(s, 2), 0.12, rrs(s, 2), s.rnd() * TAU, () => dry(s, O_GOLD, 0.6).beam([0, 0, -1.1], [0, 0.2, 1.1], 0.07, 0.07, 5));
  },
  // one half of the door, hinged at x = 0, 2.4 wide
  leaf(s) {
    for (let k = 0; k < 5; k++) dry(s, O_WOOD).box(0.24 + k * 0.48, 2.25, 0, 0.225, 2.2, 0.08);
    for (const y of [0.9, 3.5]) dry(s, O_BRONZE, 0.5).box(1.2, y, 0.1, 1.2, 0.12, 0.04);
    for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) dry(s, O_GOLD, 0.4).box(0.36 + k * 0.48, 1.4 + j * 0.55, 0.12, 0.05, 0.05, 0.05); // prettier-ignore
  },
};
const orderModel = (q, part) => {
  const id = place.id + ':' + part;
  if (orderShow.models.has(id)) return orderShow.models.get(id);
  const s = new Scenery();
  if (q.look?.(s, part) === undefined || !s.objects.length) if (!s.o.i.length && !s.objects.length) orderPart[part](s);
  const m = s.done(1000);
  orderShow.models.set(id, m);
  return m;
};
const orderFrag = `in vec3 vP,vN;in vec2 vS;flat in vec2 vM;out vec4 o;uniform vec3 uPot;uniform float uHit,uSheets;
void main(){vec3 P=vP,N=normalize(vN);if(!gl_FrontFacing)N=-N;int m=int(vM.x+.5);float s=vM.y;vec4 a=texture(uDet,vec2(vS.x+vS.y*.4,vS.y+s*3.)/3.1),b=texture(uDet,P.xz/29.+s);
 float sh=mix(1.,shad(P,N),uShK),lit=dot(N,uSun)*.5+.5,dark=1.-lit,ink=.05+dark*.62,key=1.7+.3*s,glow=0.;vec3 c=vec3(.52,.38,.26);
 float gr=texture(uDet,vec2(vS.y*.045+s*7.,vS.x*.8+s*3.)).b;
 if(m==1){ink+=smoothstep(.50,.66,gr+dark*.12)*.45;c*=.85+.35*fract(s*13.);}
 if(m==1&&uSheets>.5){ // in the town of paper what is wood elsewhere is cut from red sheets: rows of tiles
  float row=vS.y/.62;vec2 f=(fract(vec2(vS.x/.86+.5*mod(floor(row),2.),row))-vec2(.5,0.))*vec2(.86,.62);c=mix(vec3(.46,.06,.08),vec3(.95,.76,.56),smoothstep(.05,.02,abs(length(f)-.40)));ink=dark*.4;key=2.2;} else if(m==2){c=vec3(.62,.60,.55);ink+=smoothstep(.56,.74,a.b)*.2;}
 else if(m==3){c=vec3(.36,.45,.38);ink+=.2;}
 else if(m==6){c=vec3(.74,.50,.35);ink+=smoothstep(.6,.75,a.b)*.15;}
 else if(m==9){c=vec3(.6,.5,.36);ink+=.2;}
 else if(m==20){c=vec3(.74,.17,.10);ink+=smoothstep(.55,.72,a.b)*.22;key=2.3;}
 else if(m==21){c=vec3(.90,.65,.20);ink+=smoothstep(.6,.8,a.b)*.15;key=2.6;}
 else if(m==22){c=vec3(.93,.84,.66);ink=dark*.25+smoothstep(.55,.75,a.r)*.10;c=mix(c,vec3(.80,.16,.09),.0);glow=uHit*.35;key=2.9;}
 else if(m==23){c=vec3(.80,.13,.09);ink+=.18*sin(vS.y*9.)*0.+smoothstep(.55,.72,a.b)*.12;key=2.2;}
 else if(m==24){c=vec3(.03);ink=1.5;key=.4;}
 else if(m==25){c=uPot;ink=dark*.15;glow=.55;key=3.2;}
 else if(m==26){c=vec3(.95,.955,.955);ink=dark*.30+smoothstep(.6,.75,a.b)*.06;key=1.2;}
 c=mix(c,c*uPap/max(max(uPap.r,uPap.g),uPap.b)*1.02,.55);c=mix(c,c*mix(uLite,vec3(1),.35)*.95,uNit*.8);
 if(m!=25)c=drained(c,P.xz);
 c=inkOn(c,ink+(1.-sh)*.25);c+=fire(P,N,0.)*(.3+.6*c);c=mix(c,m==25?uPot*1.25:c*1.6+.12,glow);
 float f=mist(P);o=vec4(mix(c,uPap,f),key*(1.-f));}`;
const ordersWanted = () => ending.sink < 1 && ordersHere().some((q) => q.kind); // at the end of the last night they sink into the floor (story/ending-last.js)
function orderDraw(p, view, solid) {
  const show = (q, part, at) => {
    p.use({ uM: placedAt(ending.sink ? { ...at, y: (at.y || 0) - 9 * ending.sink ** 2 } : at) });
    orderModel(q, part).draw();
  };
  for (const q of ordersHere()) {
    if (q.kind === 'drum')
      for (const w of q.towers) {
        const far = w.drum && hypot(w.drum.x - w.x, w.drum.z - w.z) > 12;
        if (!far && !ballSeen(view, w.x, 3.5, w.z, 7)) continue;
        if (solid) p.use({ uHit: w.hit || 0 });
        const j = w.body.wob * 0.07 * sin(clk * 38),
          at = { x: w.x, z: w.z, yaw: w.yaw, roll: j, tilt: j * 0.6 };
        if (w.state === 'broken') {
          show(q, 'wreck', { x: w.x, z: w.z, yaw: w.yaw });
          const d = w.drum;
          if (d) show(q, 'drum', { x: d.x, y: d.y, z: d.z, yaw: d.a + PI / 2, roll: d.turn });
          continue;
        }
        show(q, 'tower', at);
        const s = 1 + 0.05 * (w.hit || 0);
        show(q, 'drum', { ...at, x: w.x + 0.45 * sin(w.yaw), y: DRUM.high, z: w.z + 0.45 * cos(w.yaw), s });
        // two beaters, one before and one behind, swing in turn; they hang still while nobody has ordered anything
        const go = w.state === 'beats' || w.state === 'kept',
          c = cos(w.yaw),
          e = sin(w.yaw);
        for (const g of [-1, 1]) {
          const hit = go && g > 0 === !!w.side ? w.hit : 0,
            back = go ? 0.75 * (1 - hit) : 0.35,
            z = g * 1.5 + 0.45;
          show(q, 'stick', { x: w.x + e * z, y: 5.2, z: w.z + c * z, yaw: w.yaw + (g > 0 ? 0 : PI), tilt: -back });
        }
        if (w.state === 'kept') show(q, 'kept', at);
      }
    if (q.kind === 'winch')
      for (const w of q.winches) {
        if (!ballSeen(view, w.x, 4, w.z - 4, 9)) continue;
        const j = w.body.wob * 0.1 * sin(clk * 38);
        show(q, 'winchfoot', { x: w.x, z: w.z });
        if (w.up) {
          show(q, 'winch', { x: w.x, z: w.z, yaw: w.turn, roll: j });
          if (q.ropes) show(q, 'rope' + q.winches.indexOf(w), {});
        } else {
          const k = min(1, w.t / 0.5);
          show(q, 'winch', { x: w.x + 1.1 * k, y: 0.35 * k, z: w.z + 0.6 * k, yaw: w.turn, roll: -1.45 * k * k });
        }
      }
    if (q.kind === 'lamp')
      for (const w of q.lamps) {
        if (!ballSeen(view, w.x, 2.5, w.z, 4)) continue;
        const at = { x: w.x, z: w.z, roll: w.body.wob * 0.09 * sin(clk * 38) };
        if (!w.up) {
          show(q, 'lampscrap', at);
          continue;
        }
        // the paper is dark red until the flame has climbed up in it
        const k = w.warm * (0.92 + 0.08 * sin(clk * 9 + w.x));
        show(q, 'lampfoot', at);
        if (solid) p.use({ uPot: [lerp(0.42, 2, k), lerp(0.09, 1.02, k), lerp(0.08, 0.34, k)], uHit: 0 });
        show(q, 'lamppaper', at);
      }
    if (q.kind === 'cart') {
      if (solid) p.use({ uPot: PIG[q.pig], uHit: 0 });
      for (const g of q.gates) {
        if (g.broken || !ballSeen(view, g.x, 3, g.z, 8)) continue;
        show(q, 'gate', { x: g.x, z: g.z, yaw: g.yaw });
        for (const k of [-1, 1]) {
          const X = -k * 2.42;
          show(q, 'leaf', { x: g.x + X * cos(g.yaw), z: g.z - X * sin(g.yaw), yaw: g.yaw + (k > 0 ? 0 : PI) - k * g.open * 1.75 });
        }
      }
      const c = q.cart;
      if (!c.on || !ballSeen(view, c.x, 2, c.z, 7)) continue;
      if (c.state === 'broken') {
        show(q, 'scrap', { x: c.x, z: c.z, yaw: c.yaw });
        continue;
      }
      const j = c.body.wob * 0.08 * sin(clk * 38),
        si = sin(c.yaw),
        co = cos(c.yaw),
        to = (x, z) => ({ x: c.x + x * co + z * si, z: c.z - x * si + z * co, yaw: c.yaw });
      show(q, 'cart', { x: c.x, y: 0.05 * abs(sin(c.s * 2.1)), z: c.z, yaw: c.yaw, roll: j + 0.03 * sin(c.s * 1.7) });
      for (const x of [-1.22, 1.22]) for (const z of [-1, 1]) show(q, 'wheel', { ...to(x, z), y: 0.8, tilt: c.wheel });
      for (const x of [-0.75, 0.75]) show(q, 'horse', { ...to(x, 3.6), y: 0.12 * abs(sin(c.s * 2.6 + x)), tilt: 0.05 * sin(c.s * 2.6 + x) });
    }
  }
}
on('drawShadow', (SM) => {
  if (!ordersWanted()) return;
  orderShow.s ||= prog(pitVert, `void main(){}`);
  orderShow.s.use({ uVP: SM });
  orderDraw(orderShow.s, SM, false);
});
on('drawSolid', (C) => {
  if (!ordersWanted()) return;
  orderShow.p ||= prog(pitVert, LIT + DRAIN + orderFrag);
  orderShow.p.use({ ...C, uSheets: place.id === 'town' ? 1 : 0 });
  gl.disable(gl.CULL_FACE);
  orderDraw(orderShow.p, C.uVP, true);
  gl.enable(gl.CULL_FACE);
});
on('lights', () => {
  if (ending.quiet) return;
  for (const q of ordersHere()) {
    if (q.kind === 'drum')
      for (const w of q.towers) {
        if (w.state === 'beats') light(w.x, w.z, 11, 4, 2.2 + 2.6 * w.hit, 0.8 + 0.7 * w.hit, 0.2, 0.4);
        if (w.state === 'kept') {
          light(w.x, w.z, 13, 4, 3.6 + w.hit, 0.7, 0.15, 0.4);
          if (state !== 'pause' && R() < 0.4) for (const g of [-1, 1]) part(w.x + g * 1.75, 7.4, w.z + 1.6, rr(-0.2, 0.2), rr(1.2, 2.6), rr(-0.2, 0.2), rr(0.3, 0.7), rr(0.3, 0.6), 0, 0.5, 2, 5, 1.6, 0.3, 0.6); // prettier-ignore
        }
      }
    if (q.kind === 'lamp') for (const w of q.lamps) if (w.up && w.warm > 0.02) light(w.x, w.z, 8 + 17 * w.warm, 4, 8 * w.warm, 3.7 * w.warm, 1 * w.warm, 0.3); // prettier-ignore
    if (q.kind === 'cart' && q.cart.on && q.cart.state === 'rolls') {
      const p = PIG[q.pig];
      light(q.cart.x, q.cart.z, 9, 3, 3 * p[0], 3 * p[1], 3 * p[2], 0.4);
    }
  }
});
