// ───────── the things of the orders in the manner of the Wall in the Snow (for drumOrder and cartOrder: places/orders-carts.js).
// The parts are those of places/scenery-orders.js, with what the place does to them; O_SNOW is painted there too.
const wlSnowy = (s) => dry(s, O_SNOW, 0.3);
// snow on a sloping plane a, b (eaves) and c (ridge): a torn patch that has begun to slide
function wlRoofSnow(s, a, b, c, up = 0.09) {
  const at = (u, v) => [0, 1, 2].map((k) => lerp(lerp(a[k], b[k], u), c[k], v) + (k === 1 ? up : 0)),
    n = 6;
  wlSnowy(s);
  for (let k = 0; k < n; k++) {
    const [u, w] = [k / n, (k + 1) / n],
      low = (q) => 0.1 + 0.13 * (1 + sin(q * 9 + a[0] * 3 + a[2])) + (q === 0 || q === 1 ? 0.12 : 0),
      p = [at(u, low(u)), at(w, low(w)), at(w, 0.94), at(u, 0.94)];
    s.quad(...p);
    // its thick edge
    const down = (q) => [q[0], q[1] - 0.16, q[2]];
    s.quad(down(p[0]), down(p[1]), p[1], p[0]);
  }
}
const wlDrift = (s, r, h) => wlSnowy(s).lathe([[r, 0], [r * 0.86, h * 0.45], [r * 0.66, h], [r * 0.5, h * 1.05]], 14, (t) => 1 + 0.12 * sin(t * 3 + 1) + 0.07 * sin(t * 7)); // prettier-ignore
const wlSmall = (s) => dry(s, O_WOOD).tri([0, 0, 0], [0.01, 0, 0], [0, 0.01, 0]); // a part that this place does not have
const wlRunner = (s, x) => {
  const p = [[x, 0.34, -2.3], [x, 0.1, -1.9], [x, 0.08, 1.7], [x, 0.3, 2.25], [x, 0.8, 2.55], [x, 1.2, 2.4]]; // prettier-ignore
  for (let k = 1; k < p.length; k++) dry(s, O_RED, 0.5).beam(p[k - 1], p[k], 0.1, 0.1, 6);
  for (const z of [-1.3, 0, 1.3]) dry(s, O_WOOD, 0.4).beam([x, 0.1, z], [x * 0.86, 1, z], 0.08, 0.08, 6);
};
const wlOrderPart = {
  tower(s) {
    dry(s, O_STONE, 0.4).box(0, 0.55, 0, 1.75, 0.55, 1.75, 0.92).box(0, 1.2, 0, 1.5, 0.12, 1.5);
    wlDrift(s, 2.7, 0.55);
    orderPart.tower(s);
    // the same eaves and ridge as there
    const h = 5.6,
      top = [0, h + 1.5, 0],
      c = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; // prettier-ignore
    c.forEach((a, k) => {
      const b = c[(k + 1) % 4],
        mid = [((a[0] + b[0]) / 2) * 1.75, h - 0.02, ((a[1] + b[1]) / 2) * 1.75],
        e = (q) => [q[0] * 2.05, h + 0.28, q[1] * 2.05];
      if (k !== 2) wlRoofSnow(s, e(a), mid, top);
      if (k !== 3) wlRoofSnow(s, mid, e(b), top);
      // icicles
      for (let j = 0; j < 5; j++) {
        const t = (j + 0.5) / 5,
          p = t < 0.5 ? e(a).map((v, i) => lerp(v, mid[i], t * 2)) : mid.map((v, i) => lerp(v, e(b)[i], t * 2 - 1));
        wlSnowy(s).beam(p, [p[0], p[1] - 0.25 - 0.3 * s.rnd(), p[2]], 0.05, 0.005, 4);
      }
    });
  },
  wreck(s) {
    dry(s, O_STONE, 0.4).box(0, 0.55, 0, 1.75, 0.55, 1.75, 0.92);
    wlDrift(s, 2.9, 0.6);
    s.at(0, 0.9, 0, 0.3, () => orderPart.wreck(s));
  },
  // a sledge
  cart(s) {
    orderPart.cart(s);
    for (const x of [-1.1, 1.1]) wlRunner(s, x);
    for (const x of [-1, 1])
      wlSnowy(s)
        .box(x * 0.72, 1.15, -1.2, 0.24, 0.07, 0.45)
        .box(x * 0.76, 1.15, 1.25, 0.2, 0.06, 0.38);
  },
  wheel: wlSmall,
  scrap(s) {
    s.at(0, 0.75, 0, 0.3, () => {
      dry(s, O_WOOD, 0.4).box(0, 0, 0, 1.0, 0.09, 1.7);
      s.at(0, -1, 0, 0, () => [-1.1, 1.1].forEach((x) => wlRunner(s, x)));
    }, 0, 1.15); // prettier-ignore
    for (let k = 0; k < 7; k++) {
      const a = s.rnd() * TAU,
        r = 1 + s.rnd() * 2;
      s.at(sin(a) * r, 0.1, cos(a) * r, s.rnd() * TAU, () => dry(s, O_CLAY, 0.4).lathe([[0.6, 0], [0.7, 0.3], [0.5, 0.55]], 5, (t) => (t < 2.2 ? 1 : 0.02)), 0.5); // prettier-ignore
    }
    dry(s, O_COLOUR, 0.5).lathe([[2.8, 0.03], [1.7, 0.07], [0, 0.09]], 18, (t) => 1 + 0.25 * sin(t * 3) + 0.14 * sin(t * 7 + 1)); // prettier-ignore
  },
  // a piece of wall with a passage
  gate(s) {
    for (const g of [-1, 1]) {
      s.at(g * 3.35, 0, 0, 0, () => {
        // courses of stone, never joint on joint
        for (let k = 0; k < 10; k++) {
          const q = 1 - k * 0.011,
            j = (k % 2 ? 0.28 : -0.3) + 0.1 * (s.rnd() - 0.5);
          for (const [a, b] of [[-1, j], [j, 1]]) dry(s, O_STONE).box(((a + b) / 2) * q, 0.3 + k * 0.6, 0, ((b - a) / 2) * q - 0.025, 0.275, (1.25 - 0.05 * s.rnd()) * q); // prettier-ignore
        }
        dry(s, O_DARK, 0.4).box(0, 3, 0, 0.9, 2.95, 1.1, 0.9);
        for (const x of [-0.62, 0.62]) for (const z of [-0.85, 0.85]) dry(s, O_STONE, 0.4).box(x, 6.3, z, 0.28, 0.34, 0.28);
        wlSnowy(s).box(0, 6.05, 0, 0.92, 0.09, 1.12);
        for (const x of [-0.62, 0.62]) for (const z of [-0.85, 0.85]) wlSnowy(s).box(x, 6.7, z, 0.29, 0.07, 0.29);
      });
      s.at(g * 3.6, 0, 0.6, 0, () => wlDrift(s, 2, 0.6));
    }
    for (let k = 0; k < 7; k++) dry(s, O_STONE).box((k - 3) * 0.72, 5.15, 0, 0.335, 0.55, 1 - 0.04 * s.rnd());
    dry(s, O_RED, 0.55).box(0, 4.6, 0.85, 2.5, 0.16, 0.2);
    dry(s, O_GOLD, 0.5).box(0, 5.2, 1.02, 0.7, 0.32, 0.08);
    wlSnowy(s).box(0, 5.78, 0, 2.6, 0.1, 1.02);
    gateBack(s, 2.5);
  },
};
// (functions, not constants: places/orders-carts.js names them before this file has run)
function wlOrderLook(s, part) {
  if (!wlOrderPart[part]) return undefined;
  wlOrderPart[part](s);
  return true;
}
// A pot that gets through the gate is painted on the Great Wall: a third of it turns to gold, for the rest of the night (uGold in places/wall-look.js)
function wlPaint(o, stopped) {
  if (!stopped) wl.paint = min(1, (wl.paint || 0) + 0.36);
}
onArrive(() => typeof wl === 'object' && Object.assign(wl, { paint: 0, gold: 0 }));

// ───────── the Harbour: the drum hangs between four spars under an old sail, a barrow full of nets and barrels, a gate under a turned boat
const hbOrderPart = {
  tower(s) {
    const top = (x, z) => [x * 1.15, x * z > 0 ? 6.9 : 6.2, z * 1.15];
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      dry(s, O_WOOD, 0.35).beam([x * 1.5, 0, z * 1.5], top(x, z), 0.17, 0.1, 7);
      dry(s, O_ROPE, 0.4).lathe([[0.22, 0], [0.27, 0.12], [0.22, 0.24]], 8, null, 1, 1); // prettier-ignore
      for (let k = 0; k < 4; k++) s.at(x * 1.2, 5.3 + k * 0.1, z * 1.2, 0, () => dry(s, O_ROPE, 0.4).lathe([[0.13, -0.05], [0.19, 0], [0.13, 0.05]], 7)); // prettier-ignore
    } // prettier-ignore
    beamBetween(s, [-1.35, 4.9, 0], [1.35, 4.9, 0], 0.13);
    for (const x of [-1, 1]) beamBetween(s, [x * 1.3, 4.9, -1.3], [x * 1.3, 4.9, 1.3], 0.1);
    for (const x of [-1, 1]) dry(s, O_ROPE, 0.4).beam([x * 0.6, 4.9, 0.2], [x * 0.75, 4.2, 0.3], 0.05, 0.05, 5);
    // the sail: hangs through in the middle, its corners tied to the spars; battens
    const n = 8,
      at = (u, v) => {
        const [x, z] = [u * 2 - 1, v * 2 - 1],
          edge = lerp(lerp(6.2 + 0.7, 6.2, v), lerp(6.2, 6.2 + 0.7, v), u);
        return [x * (1.95 - 0.25 * (1 - z * z)), edge - 0.75 * (1 - x * x) * (1 - 0.5 * z * z) - 0.3 * (1 - z * z) + 0.05 * sin(x * 7 + z * 4), z * (1.95 - 0.25 * (1 - x * x))]; // prettier-ignore
      };
    for (let a = 0; a < n; a++)
      for (let b = 0; b < n; b++) dry(s, a % 4 === 3 ? O_CLOTH : O_SKIN, 0.5).quad(at(a / n, (b + 1) / n), at((a + 1) / n, (b + 1) / n), at((a + 1) / n, b / n), at(a / n, b / n)); // prettier-ignore
    // a lantern at every high corner, barrels and a coil at the foot
    for (const g of [-1, 1]) s.at(g * 1.75, 5.7, g * 1.75, 0, () => dry(s, O_GOLD, 0.6).lathe([[0.06, 0.42], [0.26, 0.28], [0.3, 0], [0.24, -0.26], [0.06, -0.34]], 9)); // prettier-ignore
    s.at(1.9, 0, -1.2, 0.4, () => hbBarrel(s));
    s.at(-1.7, 0, -1.9, 1.4, () => hbBarrel(s));
    for (let k = 0; k < 3; k++) s.at(-2.1, 0.1 + k * 0.16, 1.1, 0, () => dry(s, O_ROPE, 0.4).lathe([[0.3, -0.08], [0.52 - k * 0.05, 0], [0.3, 0.08]], 12)); // prettier-ignore
  },
  wreck(s) {
    for (const [x, z, a, b] of [[-1.5, -1.5, 0.3, 0.5], [1.5, -1.5, -0.2, -0.4], [-1.5, 1.5, 0.1, 0.2], [1.5, 1.5, 0.5, -0.1]]) dry(s, O_WOOD, 0.35).beam([x, 0, z], [x + a, 1.1 + a, z + b], 0.17, 0.12, 7); // prettier-ignore
    for (let k = 0; k < 4; k++)
      s.at(rrs(s, 1.8), 0.25, rrs(s, 1.8), s.rnd() * TAU, () => dry(s, O_WOOD, 0.35).beam([0, 0, -2.4], [0, 0.3, 2.4], 0.14, 0.1, 7));
    // the sail lies over it
    const at = (u, v) => [(u * 2 - 1) * 2 + 0.4, 0.35 + 0.5 * sin(u * 5 + 1) * sin(v * 4 + 0.5) ** 2 + 0.2 * u, (v * 2 - 1) * 1.7];
    for (let a = 0; a < 7; a++) for (let b = 0; b < 6; b++) if ((a * 5 + b * 3) % 11) dry(s, a % 4 === 3 ? O_CLOTH : O_SKIN, 0.5).quad(at(a / 7, (b + 1) / 6), at((a + 1) / 7, (b + 1) / 6), at((a + 1) / 7, b / 6), at(a / 7, b / 6)); // prettier-ignore
  },
  cart(s) {
    orderPart.cart(s);
    s.at(0.62, 1.1, -1.25, 0, () => hbBarrel(s, 0.62));
    s.at(-0.6, 1.1, -1.3, 0.8, () => hbBarrel(s, 0.55));
    for (let k = 0; k < 9; k++) s.at(sin(k * 0.7) * 1.02, 1.35 - (k % 2) * 0.12, cos(k * 0.7) * 1.2 + 0.1, k, () => dry(s, O_ROPE, 0.4).lathe([[0.1, -0.12], [0.2, 0], [0.1, 0.12]], 7)); // prettier-ignore
  },
  gate(s) {
    for (const g of [-1, 1]) {
      for (const z of [-0.7, 0.7]) dry(s, O_WOOD, 0.35).beam([g * 2.95, 0, z], [g * 2.8, 5.3, z * 0.8], 0.27, 0.22, 9);
      for (const y of [0.9, 2.2, 3.5]) for (let k = 0; k < 3; k++) s.at(g * 2.9, y + k * 0.14, 0, 0, () => dry(s, O_ROPE, 0.4).lathe([[0.42, -0.07], [0.5, 0], [0.42, 0.07]], 10, null, 1, 2.1)); // prettier-ignore
    }
    dry(s, O_RED, 0.5).box(0, 5.2, 0, 3.6, 0.18, 0.3);
    // the boat, keel up
    const N = 14,
      half = (u) => 1.45 * (1 - (u * 2 - 1) ** 4),
      p = (u, q) => [(u * 2 - 1) * 4.7, 5.35 + 1.55 * Math.sqrt(max(0, 1 - q * q)) * (0.55 + 0.45 * (1 - (u * 2 - 1) ** 2)) - 0.55 * (u * 2 - 1) ** 2, q * half(u)]; // prettier-ignore
    for (let k = 0; k < N; k++)
      for (let j = 0; j < 8; j++) {
        const [a, b, c, d] = [k / N, (k + 1) / N, j / 4 - 1, (j + 1) / 4 - 1];
        dry(s, j % 3 ? O_WOOD : O_RED, 0.2 + j * 0.07).quad(p(a, d), p(b, d), p(b, c), p(a, c));
      }
    for (let k = 0; k < N; k++) dry(s, O_GOLD, 0.6).beam(p(k / N, 0).map((v, i) => v + (i === 1 ? 0.05 : 0)), p((k + 1) / N, 0).map((v, i) => v + (i === 1 ? 0.05 : 0)), 0.1, 0.1, 5); // prettier-ignore
    gateBack(s, 2.6);
  },
};
function hbBarrel(s, r = 0.5) {
  dry(s, O_WOOD, 0.6).lathe([[0, 0], [r * 0.8, 0], [r, r * 0.9], [r * 0.8, r * 1.8], [r * 0.7, r * 1.72], [0, r * 1.72]], 10); // prettier-ignore
  for (const y of [0.45, 1.35]) dry(s, O_DARK, 0.3).lathe([[r * 0.9, r * y - 0.05], [r * 0.99, r * y], [r * 0.9, r * y + 0.05]], 10); // prettier-ignore
}
function hbOrderLook(s, part) {
  if (!hbOrderPart[part]) return undefined;
  hbOrderPart[part](s);
  return true;
}
// a pot that gets through colours his sails: the ships that come after it have gold on them (uGold in places/harbour-look.js)
function hbPaint(o, stopped) {
  if (!stopped) hb.paint = min(1, (hb.paint || 0) + 0.5);
}
onArrive(() => typeof hb === 'object' && (hb.paint = 0));

// ───────── the Hall of Pearls: black lacquer, gold and pearls; the drum under two roofs, the pot on a litter with a canopy, a round gate
const plPearl = (s, x, y, z, r) => s.at(x, y, z, 0, () => dry(s, O_SNOW, 0.6).lathe([[0, -r], [r * 0.7, -r * 0.7], [r, 0], [r * 0.7, r * 0.7], [0, r]], 9)); // prettier-ignore
const plRoof = (s, y, r, h) => {
  // six sides whose eaves turn up at the corners
  for (let k = 0; k < 6; k++) {
    const e = (q, d, up) => [sin((q / 6) * TAU) * d, y + up, cos((q / 6) * TAU) * d],
      a = e(k, r, 0.34),
      b = e(k + 1, r, 0.34),
      m = e(k + 0.5, r * 0.84, 0),
      t = [0, y + h, 0],
      am = e(k, r * 0.5, h * 0.52),
      bm = e(k + 1, r * 0.5, h * 0.52);
    dry(s, O_DARK, 0.4).tri(a, m, am).tri(m, b, bm).tri(am, m, bm).tri(am, bm, t);
    dry(s, O_GOLD, 0.6).beam(a, m, 0.06, 0.06, 5).beam(m, b, 0.06, 0.06, 5).beam(a, am, 0.07, 0.06, 5).beam(am, t, 0.06, 0.05, 5);
    plPearl(s, a[0], a[1] - 0.3, a[2], 0.13);
  }
};
const plOrderPart = {
  tower(s) {
    dry(s, O_DARK, 0.4).lathe([[2.1, 0], [2.1, 0.22], [1.8, 0.26], [1.8, 0.5], [0, 0.52]], 6); // prettier-ignore
    dry(s, O_GOLD, 0.6).lathe([[2.08, 0.16], [2.16, 0.22], [2.08, 0.28]], 6).lathe([[1.78, 0.44], [1.86, 0.5], [1.78, 0.56]], 6); // prettier-ignore
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        dry(s, O_RED, 0.5).beam([x * 1.3, 0.4, z * 1.3], [x * 1.2, 5.3, z * 1.2], 0.16, 0.14, 9);
        for (const y of [0.75, 2.6, 4.9]) s.at(x * 1.25, y, z * 1.25, 0, () => dry(s, O_GOLD, 0.6).lathe([[0.15, -0.12], [0.22, 0], [0.15, 0.12]], 9)); // prettier-ignore
      }
    beamBetween(s, [-1.2, 4.95, 0], [1.2, 4.95, 0], 0.12);
    for (const g of [-1, 1]) dry(s, O_GOLD, 0.6).beam([g * 1.2, 5.1, -1.3], [g * 1.2, 5.1, 1.3], 0.09, 0.09, 5).beam([-1.3, 5.1, g * 1.2], [1.3, 5.1, g * 1.2], 0.09, 0.09, 5); // prettier-ignore
    plRoof(s, 5.3, 2.4, 1.2);
    dry(s, O_RED, 0.5).lathe([[0.85, 6.1], [0.8, 6.75]], 6); // prettier-ignore
    plRoof(s, 6.7, 1.55, 1.1);
    dry(s, O_GOLD, 0.8).lathe([[0, 7.65], [0.2, 7.75], [0.1, 7.95], [0.16, 8.05]], 9); // prettier-ignore
    plPearl(s, 0, 8.25, 0, 0.3);
  },
  wreck(s) {
    dry(s, O_DARK, 0.4).lathe([[2.1, 0], [2.1, 0.22], [1.8, 0.26], [1.8, 0.5], [0, 0.52]], 6); // prettier-ignore
    dry(s, O_GOLD, 0.6).lathe([[2.08, 0.16], [2.16, 0.22], [2.08, 0.28]], 6); // prettier-ignore
    for (const [x, z, h] of [[-1.3, -1.3, 1.9], [1.3, -1.3, 1.1], [-1.3, 1.3, 0.9], [1.3, 1.3, 1.5]]) dry(s, O_RED, 0.5).beam([x, 0.4, z], [x * 1.1, 0.4 + h, z * 0.95], 0.16, 0.12, 8); // prettier-ignore
    s.at(1.5, 0.75, 0.9, 0.5, () => plRoof(s, 0, 1.9, 1), 0.75);
    for (let k = 0; k < 8; k++) plPearl(s, rrs(s, 2.8), 0.14, rrs(s, 2.8), 0.14);
  },
  // over the pot a canopy with pearls
  cart(s) {
    orderPart.cart(s);
    for (const x of [-0.92, 0.92]) for (const z of [-1.5, 1.5]) dry(s, O_GOLD, 0.5).beam([x, 2, z], [x, 3.7, z], 0.05, 0.05, 6); // prettier-ignore
    for (const g of [-1, 1]) {
      dry(s, O_GOLD, 0.6)
        .beam([g * 0.95, 3.7, -1.55], [g * 0.95, 3.7, 1.55], 0.07, 0.07, 5)
        .beam([-0.95, 3.7, g * 1.55], [0.95, 3.7, g * 1.55], 0.07, 0.07, 5);
      for (let k = 0; k < 5; k++) plPearl(s, g * 1, 3.5, -1.4 + k * 0.7, 0.1);
      dry(s, O_RED, 0.5)
        .beam([g * 0.95, 3.72, -1.5], [g * 0.2, 4.15, -1.1], 0.05, 0.05, 5)
        .beam([g * 0.95, 3.72, 1.5], [g * 0.2, 4.15, 1.1], 0.05, 0.05, 5);
    }
  },
  // a round gate in a black wall
  gate(s) {
    const N = 26,
      c = 2.55,
      r = 2.62;
    for (let k = 0; k < N; k++) {
      const [a, b] = [(k / N) * TAU, ((k + 1) / N) * TAU],
        at = (t, d, z) => [sin(t) * d, max(0, c + cos(t) * d), z],
        far = (t) => 3.55 / max(abs(sin(t)), abs(cos(t)) * 1.02);
      for (const z of [-0.45, 0.45]) dry(s, O_DARK, 0.4).quad(at(a, r, z), at(b, r, z), at(b, far(b), z), at(a, far(a), z));
      dry(s, O_DARK, 0.4).quad(at(a, far(a), -0.45), at(b, far(b), -0.45), at(b, far(b), 0.45), at(a, far(a), 0.45));
      if (c + cos(a) * r > 0 || c + cos(b) * r > 0) dry(s, O_GOLD, 0.6).beam(at(a, r, 0.5), at(b, r, 0.5), 0.17, 0.17, 6);
      if (k % 2 && c + cos(a) * 3.1 > 0.3) plPearl(s, ...at(a, 3.12, 0.55), 0.15);
    }
    dry(s, O_GOLD, 0.6).box(0, 6.2, 0, 3.9, 0.12, 0.7);
    for (const g of [-1, 1]) dry(s, O_DARK, 0.7).quad([-4.3, 6.2, g * 1.2], [4.3, 6.2, g * 1.2], [3.3, 7.2, 0], [-3.3, 7.2, 0]);
    dry(s, O_GOLD, 0.6).beam([-3.6, 7.25, 0], [3.6, 7.25, 0], 0.12, 0.12, 7);
    plPearl(s, 0, 7.6, 0, 0.36);
    gateBack(s, 2.5);
  },
};
function plOrderLook(s, part) {
  if (!plOrderPart[part]) return undefined;
  plOrderPart[part](s);
  return true;
}
// a pot that reaches the gate is poured over his pillars: they turn to gold, beginning at the throne (uGold in places/palace-look.js)
function plPaint(o, stopped) {
  if (!stopped) pl.paint = min(1, (pl.paint || 0) + 0.5);
}
onArrive(() => typeof pl === 'object' && Object.assign(pl, { paint: 0, gold: 0 }));
