// ───────── the clay Emperor of the Pit: a seated figure of 15 m, half dug out of the hill, held by ropes and scaffolds.
// How he breaks is in places/place-pit.js (`king`); here is only his picture. He is made of KING.parts pieces that fit together: each is the clay
// nearest to its point, so the cracks between them are where he will break.
// His own room: x to his left hand, y up from the ground, z to where he looks; the middle of his seat is at (0, 0).
const P_KING = 10,
  P_HEAD = 11, // skin, hair, crown: painted in the room of his head
  K_ROBE = 0.05,
  K_PLATE = 0.15,
  K_SKIN = 0.25,
  K_HAIR = 0.35,
  K_GILT = 0.45,
  K_RAW = 0.55,
  K_BOARD = 0.65,
  K_SEAM = 0.75;
const kingLean = (y) => 0.13 * max(0, y - 4); // he leans back a little
const lapel = (x, y) => {
  const t = 1.35 - (9.8 - y) * 0.78;
  return clamp((0.42 - min(abs(x - t), abs(x + t))) * 8, 0, 1);
};
// they lie flat on the knees, fingers over the edge
function kingHand(m, y, z) {
  let hand = clayBall(m, y, z, 2.6, 4.95, 4.35, 0.72, 0.36, 0.85);
  for (let k = 0; k < 4; k++) {
    const a = 2.02 + k * 0.38,
      e = k === 0 || k === 3 ? 0.16 : 0;
    hand = melt(hand, clayLimb(m, y, z, [a, 5, 4.9], [a - 0.04, 4.86, 5.45 - e], 0.18, 0.17), 0.05);
    hand = melt(hand, clayLimb(m, y, z, [a - 0.04, 4.86, 5.45 - e], [a - 0.04, 4.25 + e, 5.72 - e], 0.17, 0.14), 0.04);
  }
  return melt(hand, clayLimb(m, y, z, [2.05, 4.95, 4.2], [1.66, 4.7, 4.8], 0.2, 0.16), 0.1);
}
function kingClay(x, y, z) {
  const m = abs(x);
  let d = 9;
  z += kingLean(y);
  if (y < 6.8) {
    // the lap and the robe over the legs
    let robe = clayLimb(m, y, z, [1.45, 3.3, -0.6], [2.35, 3.35, 3.7], 1.65, 1.5);
    robe = melt(robe, clayLimb(m, y, z, [2.35, 3.0, 3.9], [2.3, 0.2, 4.1], 1.45, 1.75), 0.7);
    robe = melt(robe, clayBlock(m, y, z, 0, 2.3, 1.3, 1.9, 1.75, 2.6, 0.5), 0.9);
    // folds: hanging ones over the shins, deep ones between the knees
    const low = clamp((3.4 - y) / 1.4, 0, 1) * clamp((z - 1.5) / 1.5, 0, 1);
    robe += low * (0.2 * sin(x * 4.1 + 0.5 * sin(y * 1.1)) + 0.07 * sin(x * 9.4 + y * 0.8));
    const lap = clamp(1.4 - m / 1.7, 0, 1) * clamp((z - 0.6) / 1.4, 0, 1);
    robe += lap * 0.2 * sin((y - 0.32 * x * x + 0.45 * z) * 4.4);
    d = min(robe, clayBlock(x, y, z, 0, 3.55, 3.5, 0.72, 0.3, 1.9, 0.12) + 0.03 * sin(z * 6)); // the plate of honour that hangs from the belt
  }
  if (y > 3.2) {
    // the body: narrow at the belt, broad at the shoulders
    let body = clayLimb(m * 0.92, y, z * 1.18, [0, 4.6, -0.5], [0, 8.4, -0.55], 2.25, 2.35);
    body = melt(body, clayLimb(m, y, z, [0, 9.1, -0.6], [2.5, 8.75, -0.6], 1.15, 1.05), 0.9);
    body = melt(body, clayBall(m, y, z, 0.95, 8, 1.05, 1.15, 0.95, 0.85), 0.8);
    // the armour: rows of plates, each lies over the one below
    const chest = clamp((y - 5.9) / 0.2, 0, 1) * clamp((9 - y) / 0.3, 0, 1),
      row = y / 0.62,
      r = floor(row);
    body -= chest * 0.2 * (1 - (row - r));
    // the belt with a buckle
    body = melt(body, Math.hypot(Math.hypot(m * 0.94, z + 0.5) - 2.08, (y - 5.5) * 0.9) - 0.32, 0.1);
    body = min(body, clayBlock(x, y, z, 0, 5.5, 1.75, 0.62, 0.45, 0.28, 0.16));
    if (y > 6.9 && y < 9.9 && z > 0.3) body -= 0.16 * lapel(x, y); // two broad seams of the robe cross on his chest
    d = melt(d, body, 0.5);
  }
  if (m > 1.6 && y > 2.2) {
    // arms: out from the shoulder, down, and forward to the knees; wide sleeves hang from them
    let arm = clayLimb(m, y, z, [3.1, 8.5, -0.7], [3.95, 6, 0.3], 1.02, 1.15);
    arm = melt(arm, clayLimb(m, y, z, [3.95, 5.9, 0.3], [2.95, 5.05, 3.1], 1.12, 1.12), 0.5);
    arm = melt(arm, clayLimb(m, y, z, [4.1, 4.4, 0.4], [3.75, 3.5, 3.1], 0.8, 0.95), 1.2);
    const out = clamp((6.8 - y) / 1.2, 0, 1);
    arm += out * (0.17 * sin((y - z * 0.75) * 3.9 + m) + 0.05 * sin((y - z * 0.6) * 9.7));
    arm = carve(arm, clayBall(m, y, z, 2.95, 4.75, 4.3, 0.85, 0.8, 0.8), 0.12); // the opening of the sleeve
    // shoulder plates like the scales of a fish
    const s = y * 1.6 - 0.25 * m;
    arm = min(arm, clayBall(m, y, z, 3.35, 8.1, -0.65, 1.35, 1.8, 1.55) - 0.2 * (1 - (s - floor(s))));
    d = melt(d, arm, 0.12);
    if (z > 2.4 && y < 6.2 && y > 3.4) d = min(d, kingHand(m, y, z));
  }
  if (y > 7.8) {
    // neck and collar
    d = melt(d, clayLimb(m, y, z, [0, 9, -0.7], [0, 10.9, -0.6], 1.12, 1), 0.35);
    d = min(d, Math.hypot(Math.hypot(m, (z + 0.6) * 0.95) - 1.38, (y - 9.9 + 0.42 * (z + 0.6)) * 0.7) - 0.3);
  }
  return max(d, -y - 0.6);
}
// which part of him is here, for the brush
function kingPart(x, y, z) {
  const m = abs(x),
    q = z + kingLean(y);
  if (m > 1.4 && y > 3.8 && y < 5.5 && q > 3.2 && kingHand(m, y, q) < 0.09) return K_SKIN;
  if (y > 6.9 && y < 9.9 && q > 0.3 && m < 2 && lapel(x, y) > 0.5) return K_SEAM;
  if (y > 9.2 && y < 10.6 && Math.hypot(Math.hypot(m, (q + 0.6) * 0.95) - 1.38, (y - 9.9 + 0.42 * (q + 0.6)) * 0.7) < 0.36) return K_SEAM;
  if (m > 1.9 && y < 6.6 && y > 2.4 && abs(Math.hypot((m - 2.95) / 1.25, (y - 4.6) / 1.75, 0) - 1) < 0.2 && q > 2.9 && q < 4.3) return K_SEAM;
  if (m < 0.76 && y < 4.4 && y > 2.6 && q > 2 && abs(m - 0.62) < 0.2) return K_SEAM;
  if (y > 10.05 && m < 1.4) return K_SKIN;
  if (y > 5.05 && y < 5.95 && m < 2.6 && q > -1) return K_GILT;
  if (m > 2.35 ? y > 6.4 && y < 9.95 && Math.hypot((m - 3.35) / 1.62, (y - 8.1) / 2.05, (q + 0.65) / 1.8) < 1 : y > 6 && y < 9.6) return K_PLATE;
  return K_ROBE;
}
// the head, in its own room: 0 = the bottom of the neck, chin at 0.6, hair ends at 3.3
function headClay(x, y, z) {
  const m = abs(x);
  let d = clayBall(m, y, z, 0, 2.05, -0.05, 1.32, 1.6, 1.42);
  d = melt(d, clayBall(m, y, z, 0.22, 1.18, 0.42, 0.95, 0.82, 0.95), 0.5); // jaw
  d = melt(d, clayBall(m, y, z, 0.68, 1.5, 0.92, 0.42, 0.4, 0.4), 0.35); // cheeks
  d = melt(d, clayLimb(m, y, z, [0, 0.4, -0.2], [0, 1, -0.1], 0.98, 0.95), 0.3);
  // sockets, brows, eyes that are almost closed
  d = carve(d, clayBall(m, y, z, 0.53, 2.02, 1.42, 0.42, 0.24, 0.3), 0.3);
  d = melt(d, clayLimb(m, y, z, [0.2, 2.26, 1.34], [0.95, 2.52, 1.0], 0.12, 0.09), 0.12);
  d = melt(d, clayBall(m, y, z, 0.53, 1.99, 1.08, 0.36, 0.21, 0.24), 0.04);
  d = melt(d, clayLimb(m, y, z, [0.24, 2.05, 1.29], [0.86, 2.13, 1.1], 0.055, 0.05), 0.03);
  // nose
  d = melt(d, clayLimb(m, y, z, [0, 2.3, 1.32], [0, 1.62, 1.72], 0.13, 0.2), 0.16);
  d = melt(d, clayBall(m, y, z, 0.19, 1.56, 1.52, 0.17, 0.13, 0.2), 0.08);
  // mouth: a deep line between two full lips
  d = melt(d, clayBall(m, y, z, 0, 1.17, 1.32, 0.42, 0.11, 0.17), 0.1);
  d = melt(d, clayBall(m, y, z, 0, 0.98, 1.3, 0.34, 0.12, 0.17), 0.06);
  d = carve(d, clayLimb(m, y, z, [0, 1.075, 1.52], [0.42, 1.1, 1.28], 0.035, 0.03), 0.04);
  d = melt(d, clayBall(m, y, z, 0, 0.68, 1.12, 0.36, 0.26, 0.3), 0.2);
  // moustache and beard, like ropes
  d = min(d, clayLimb(m, y, z, [0.1, 1.34, 1.52], [0.72, 1.08, 1.3], 0.1, 0.075));
  d = min(d, clayLimb(m, y, z, [0.72, 1.08, 1.3], [0.98, 0.35, 1.22], 0.075, 0.03));
  d = min(d, clayLimb(m, y, z, [0, 0.62, 1.3], [0, -0.55, 1.5], 0.3, 0.06) + 0.035 * sin(x * 26));
  // ears with long lobes
  d = min(d, clayBall(m, y, z, 1.34, 1.85, 0, 0.17, 0.52, 0.3));
  // hair in strands, drawn up under the crown
  const hair = clayBall(m, y, z, 0, 2.3, -0.2, 1.46, 1.42, 1.5) + 0.03 * sin(atan2(x, z) * 30);
  if (y > 2.78 - 0.55 * clamp(-z, -0.3, 1)) d = min(d, hair);
  return Math.max(d, 0.35 - y - 0.4 * max(0, z - 0.6));
}
const headPart = (x, y, z) => {
  const m = abs(x);
  if (y < 1.45 && z > 1.12 && (y < 0.52 || (m > 0.08 && m < 1.1 && abs(lerp(1.36, 1.08, m / 0.72) - y) < 0.12) || (m > 0.66 && y < 1.1)))
    return K_HAIR;
  return y > 2.62 - 0.55 * clamp(-z, -0.3, 1) && hypot(x, y - 2.3, z + 0.2) > 1.34 && (z < 1.05 || y > 2.86) ? K_HAIR : K_SKIN;
};
// where he will break: the nearest point of KING.at, with a wandering seam. [which one, metres to the seam]
function kingShard(x, y, z) {
  const w = 0.55,
    a = x + w * bumps(y * 0.9, z * 0.9 + 3) + 0.16 * bumps(y * 3.1, z * 3),
    b = y + w * bumps(z * 0.9 + 7, x * 0.9) + 0.16 * bumps(z * 3.3, x * 3),
    c = z + w * bumps(x * 0.9, y * 0.9 + 11);
  let n = 0,
    d = 1e9,
    e = 1e9;
  KING.at.forEach((p, k) => {
    const q = Math.hypot(p[0] - a, p[1] - b, p[2] - c);
    if (q < d) ((e = d), (d = q), (n = k));
    else if (q < e) e = q;
  });
  return [n, (e - d) / 2];
}
const kingShow = { made: false, body: null, head: null, crown: null, shards: [], todo: 0 };
// how open the sky is over a point: folds and hollows are dark
const hollow = (f, x, y, z, a, b, c, r) => clamp(f(x + a * r, y + b * r, z + c * r) / r, 0, 1);
function kingModels() {
  if (kingShow.made) return;
  kingShow.made = true;
  chores.push(kingBody, kingHead, () => {
    kingShow.crown = kingCrown().done(1000);
    kingShow.rig = kingRig();
    kingShow.scaffold = kingScaffold();
  });
}
function kingBody() {
  const o = new Scenery(),
    of = [];
  sculpt(o, kingClay, [-5.4, -0.6, -4], [5.4, 11.2, 6.3], 0.17, (x, y, z, a, b, c) => {
    const [n, e] = kingShard(x, y, z);
    of.push(n);
    return [e, hollow(kingClay, x, y, z, a, b, c, 0.42), P_KING, kingPart(x, y, z)];
  });
  kingShow.clay = { v: o.o.v, i: o.o.i, of };
  kingShow.body = o.done(1000);
}
function kingHead() {
  const h = new Scenery();
  sculpt(h, headClay, [-1.75, -0.7, -1.95], [1.75, 4, 2.2], 0.072, (x, y, z, a, b, c) => [
    9,
    hollow(headClay, x, y, z, a, b, c, 0.2),
    P_HEAD,
    headPart(x, y, z),
  ]);
  kingShow.head = h.done(1000);
}
// the flat crown of an emperor: a cap with a pin through it, a board, nine strings of beads before the eyes and nine behind
function kingCrown() {
  const s = new Scenery(),
    p = (seed) => ((s.mat = P_HEAD), (s.seed = seed), s),
    put = (x, y, z, a, b, c, seed, ao = 1) => {
      const k = s.o.v.length;
      p(seed).box(x, y, z, a, b, c, 1);
      for (let q = k; q < s.o.v.length; q += 10) ((s.o.v[q + 6] = 9), (s.o.v[q + 7] = ao));
    };
  const round = (pr, n, seed, x = 0, y = 0, z = 0) => {
    const k = s.o.v.length;
    s.at(x, y, z, 0, () => p(seed).lathe(pr, n));
    for (let q = k; q < s.o.v.length; q += 10) ((s.o.v[q + 6] = 9), (s.o.v[q + 7] = 1));
  };
  round([[1.24, 3.05], [1.3, 3.2], [1.24, 3.32]], 22, K_GILT, 0, 0, -0.2); // prettier-ignore
  round([[1.12, 3.2], [1.02, 4.0], [0.96, 4.1], [0, 4.12]], 22, K_HAIR, 0, 0, -0.2); // prettier-ignore
  s.beam([-1.75, 3.62, -0.2], [1.75, 3.62, -0.2], 0.09, 0.09, 6);
  put(0, 4.2, 0.02, 1.2, 0.09, 2.15, K_HAIR);
  put(0, 4.32, 0.02, 1.12, 0.05, 2.06, K_BOARD);
  for (const g of [-1, 1]) {
    put(g * 1.2, 4.22, 0.02, 0.05, 0.13, 2.2, K_GILT);
    put(0, 4.22, 0.02 + g * 2.17, 1.25, 0.13, 0.05, K_GILT);
    for (let k = -4; k <= 4; k++) {
      const x = k * 0.27,
        n = g > 0 ? 6 : 7;
      put(x, 4.1 - n * 0.115, 0.02 + g * 2.12, 0.018, n * 0.115, 0.018, K_HAIR);
      for (let b = 0; b < n; b++) round([[0, -0.085], [0.075, -0.04], [0.075, 0.04], [0, 0.085]], 6, b % 3 === 2 ? K_GILT : K_SKIN, x, 3.98 - b * 0.21, 0.02 + g * 2.12); // prettier-ignore
    }
    // the long cords with a pearl at the ears
    put(g * 1.5, 2.95, 0.05, 0.03, 0.75, 0.03, K_ROBE);
    round([[0, -0.16], [0.14, -0.06], [0.14, 0.06], [0, 0.16]], 8, K_GILT, g * 1.5, 2.15, 0.05); // prettier-ignore
  }
  return s;
}
// One of his pieces: a part of his own skin, and the same again further in; between them the broken edge. So nothing jumps when he breaks.
// Made one after the other while the cracks run, so that nobody notices
function kingPiece(k) {
  if (!kingShow.clay) allChores();
  const s = new Scenery(),
    { v, i, of } = kingShow.clay,
    outer = new Map(),
    edges = new Map(),
    add = (a) => {
      if (outer.has(a)) return outer.get(a);
      const p = v.slice(a * 10, a * 10 + 10),
        n = s.o.v.length / 10,
        deep = 0.62 + 0.18 * bumps(p[0] * 2.1, p[1] * 2.1 + p[2]);
      p[6] = max(p[6], 0.3);
      s.o.v.push(...p);
      s.o.v.push(p[0] - p[3] * deep, p[1] - p[4] * deep, p[2] - p[5] * deep, -p[3], -p[4], -p[5], 0.3, 0.45, P_KING, K_RAW);
      outer.set(a, n);
      return n;
    };
  for (let t = 0; t < i.length; t += 3) {
    if (of[i[t]] !== k) continue;
    const q = [i[t], i[t + 1], i[t + 2]],
      n = q.map(add);
    s.o.i.push(n[0], n[1], n[2], n[0] + 1, n[2] + 1, n[1] + 1);
    for (let e = 0; e < 3; e++) {
      const a = q[e],
        b = q[(e + 1) % 3],
        back = b * 65536 + a;
      if (edges.has(back)) edges.delete(back);
      else edges.set(a * 65536 + b, [n[e], n[(e + 1) % 3]]);
    }
  }
  dry(s, P_KING, K_RAW);
  const at = (n) => s.o.v.slice(n * 10, n * 10 + 3);
  for (const [a, b] of edges.values()) {
    const n = s.o.v.length / 10;
    s.quad(at(b), at(a), at(a + 1), at(b + 1));
    for (let q = n; q < s.o.v.length / 10; q++) ((s.o.v[q * 10 + 6] = 0.3), (s.o.v[q * 10 + 7] = 0.8));
  }
  return s.done(1000);
}
// Where a part is drawn: turned by w about the level axis (ax, az) round its own middle c, which is at (x, y, z). lean, size: only the head has them
function kingPlaced(x, y, z, w, ax, az, c, lean = 0, size = 1) {
  const C = cos(w),
    S = sin(w),
    r = [C + ax * ax * (1 - C), az * S, ax * az * (1 - C), -az * S, C, ax * S, ax * az * (1 - C), -ax * S, C + az * az * (1 - C)], // columns
    cl = cos(-lean) * size,
    sl = sin(-lean) * size,
    q = [r[0] * size, r[1] * size, r[2] * size];
  for (let k = 0; k < 3; k++) q.push(r[3 + k] * cl + r[6 + k] * sl);
  for (let k = 0; k < 3; k++) q.push(r[6 + k] * cl - r[3 + k] * sl);
  const m = new Float32Array(16);
  for (let k = 0; k < 3; k++) {
    for (let j = 0; j < 3; j++) m[k * 4 + j] = q[k * 3 + j];
    m[12 + k] = [x, y, z][k] - q[k] * c[0] - q[3 + k] * c[1] - q[6 + k] * c[2];
  }
  m[15] = 1;
  return m;
}
const HEAD_AT = [0, 1.9, 0],
  CROWN_AT = [0, 4, 0];
function kingDraw(p, view) {
  const show = (model, m) => {
    if (!model) return; // not made yet: kingModels
    p.use({ uM: m });
    model.draw();
  };
  if (king.t < 0.15 && !king.hurt) show(kingShow.rig, STANDS);
  for (const r of king.rocks) show(pitShow.rock, placedAt({ x: r.x, y: r.y, z: r.z, tilt: r.w, roll: r.w * 0.7 }));
  {
    // the scaffold leans away from him and falls to the side
    const m = pitPlaced(
      { x: 6.55, z: KING.z + 0.2 },
      king.hurt ? { t: king.hurt, a: 1.45 } : king.t > 0.5 ? { t: clk - (king.t - 0.5) * 0.7, a: 1.45 } : null,
    );
    m[13] = KING.y;
    show(kingShow.scaffold, m);
  }
  p.use({
    uCrack: king.crack,
    uWoke: king.head?.still ? 0 : max(king.awake ? 1 : king.pull * king.pull, clamp(king.crack * 1.6 - 0.6, 0, 1)),
    uPaint: king.paint,
  });
  if (king.up) {
    if (!ballSeen(view, KING.x, 8, KING.z, 12)) return;
    const w = 0.3 * Math.pow(clamp(king.t / KING.tip, 0, 1), 2.4),
      [nx, ny, nz] = KING.neck,
      s = KING.size,
      l = king.nod,
      on = (y, z) => [KING.x, KING.y + y * cos(w) - z * sin(w), KING.z + z * cos(w) + y * sin(w)];
    show(kingShow.body, kingPlaced(...on(0, 0), w, 1, 0, [0, 0, 0]));
    show(kingShow.head, kingPlaced(...on(ny + 1.9 * s, nz), w, 1, 0, HEAD_AT, l, s));
    show(kingShow.crown, kingPlaced(...on(ny + (1.9 + 2.1 * cos(l)) * s, nz - 2.1 * sin(l) * s), w, 1, 0, CROWN_AT, l, s));
    return;
  }
  KING.at.forEach((c, k) => {
    const q = king.parts[k];
    if (q) show(kingShard3(k), kingPlaced(q.x, q.y, q.z, q.w, q.ax, q.az, c));
    else show(kingShard3(k), kingPlaced(KING.x + c[0], KING.y + c[1], KING.z + c[2], 0, 1, 0, c));
  });
  for (const [q, model, c] of [
    [king.head, kingShow.head, HEAD_AT],
    [king.crown, kingShow.crown, CROWN_AT],
  ])
    // prettier-ignore
    if (!q.gone) show(model, kingPlaced(q.x, q.y, q.z, q.w, q.ax, q.az, c, KING.lean, KING.size));
}
const kingShard3 = (k) => (kingShow.shards[k] ||= kingPiece(k));
// the light that comes out of his cracks, brighter until he breaks
on('lights', () => {
  if (place.id !== 'pit' || king.crack < 0.6 || king.head?.still) return;
  const k = (0.5 + min(1.5, king.crack) * (1 + 0.15 * sin(clk * 9))) * nightK;
  light(KING.x, KING.z + 4, 17, 7, 4.4 * k, 1.9 * k, 0.6 * k, 0.4);
});
on('drawSolid', () => {
  if (place.id === 'pit' && king.t > -9 && kingShow.todo < KING.at.length && tick % 6 === 0) kingShard3(kingShow.todo++);
});
// ───────── the great moments of my places: the camera draws back until one sees the hero and what happens, and comes back by itself.
//   lookAlso(x, y, z)   in every step as long as both shall be seen; y = how high it is
const alsoSee = { list: [], x: 0, z: 0, k: 0 }; // x, z: how far it moves the camera (restView in look/draw.js), k: 0 to 1, how much it does
const ALSO_FAR = 96; // metres: from further away one would not find the hero any more, and what is too far off then sends only its danger signs
const lookAlso = (x, y, z) => alsoSee.list.push([x, y, z]);
on('reset', () => (alsoSee.x = alsoSee.z = alsoSee.k = 0));
on(
  'step',
  (dt) => {
    const a = alsoSee;
    let x = 0,
      z = 0;
    const seen = a.list.length > 0 && hero.alive;
    if (seen) {
      // how far to the north, south, west and east of the hero the picture must reach; a high thing reaches further up.
      // The upper edge is where the bar of the fight ends, 0.41 of the distance to the north
      let [n, s, w, e] = [2, 13, 0, 0];
      for (const [X, Y, Z] of a.list) {
        inFrame(X - hero.x, Z - hero.z); // in the picture as it is turned now, alsoSee too
        const d = inFrame.z;
        n = max(n, -d + Y * 1.17 + 2);
        s = max(s, d + 6);
        w = max(w, 4 - inFrame.x);
        e = max(e, 4 + inFrame.x);
      }
      const wide = hasScreen ? W / H : 1.78,
        D = min(max((n + s) / 0.73, (w + e) / (0.6 * wide)), ALSO_FAR);
      z = -clamp(n - 0.41 * D, 0, 0.26 * D) + 0.035 * D; // he himself stays well above the lower edge
      x = clamp((e - w) / 2, -0.27 * D * wide, 0.27 * D * wide);
      camWish(D);
    }
    a.list.length = 0;
    const q = 1 - exp(-2.4 * dt);
    a.x += (x - a.x) * q;
    a.z += (z - a.z) * q;
    a.k += ((seen ? 1 : 0) - a.k) * q;
  },
  9,
);
on('step', () => {
  if (place.id !== 'pit' || king.t <= -king.wait || king.over) return;
  const h = king.head;
  if (!h || king.t < 3) lookAlso(KING.x, king.t < KING.tip ? 17 : 5, KING.z);
  if (h && !h.still) lookAlso(h.x, h.y + 2, h.z);
});
