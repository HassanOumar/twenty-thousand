// ───────── bodies: giants that the army builds out of itself
// A giant is a skeleton of bones. Every bone has a skin, and on (and under) the skin there are places. A place is held by one real soldier
// of the army: he runs to the feet, climbs up along the bones, holds on, is blown off, falls, climbs back. Nothing else is ever drawn.
//   wakeGiant(kind, x, z, size)   the army comes together at x, z and builds it. Returns the giant { kind, name, hp, max, alive, x, z, r, … }
//   giantKinds.name = { … }       one file per giant, 47-*.js; see "A giant" in docs/DESIGN.md
//   aimGiant(x, z, r)             a soldier in the skin of a giant near x, z, as a target for weapons (or -1)
const giantKinds = {};
let giants = [];
const giantNo = []; // the same by number, for the hot loop

// what a soldier of a giant is doing (column gMode, only when st = 2)
const COME = 0, // runs to the feet
  CLIMB = 1,
  SEAT = 2, // holds his place
  TUMBLE = 3, // flies through the air
  LIE = 4; // on the ground, gets up in a moment
const gSlot = col(new Int32Array(MAXA)), // his place, -1: none any more
  gMode = col(new Uint8Array(MAXA)),
  gTime = col(new Float32Array(MAXA)),
  leanX = col(F('leanX')), // where his head leans to; the length is the angle in radians
  leanZ = col(F('leanZ')),
  gSize = col(F('gSize')), // drawn size, 0 to 1
  gWas = col(new Int32Array(MAXA)), // the place he has just lost, -1: none, and when that was: he keeps its colour for a while (giants/giant-ink.js)
  gFell = col(new Float32Array(MAXA));

// bones of all giants: origin, three axes, how fat, how long
// (the 14th number of a bone, `loom`: how far everything leans away from the eye for every metre of height. The eye looks down steeply and
// would see little more than heads and shoulders; leaning, the whole figure is seen, and nobody can tell it from a taller one.)
const MAXB = 512,
  BK = 33, // skin samples along a bone
  boneM = new Float32Array(MAXB * 16),
  boneR = new Float32Array(MAXB * BK * 3),
  boneN = new Int32Array(MAXB), // soldiers on it now
  bonePart = new Uint8Array(MAXB); // which limb: giants/giant-ink.js draws a line between two of them
// places of all giants
const MAXS = 26000,
  sBone = new Uint16Array(MAXS),
  sGiant = new Uint8Array(MAXS),
  sLayer = new Uint8Array(MAXS), // 0 skin, 1 and 2 below it, 9 not part of the body (what a hand holds)
  sSide = new Uint8Array(MAXS), // climbs up by the first or the second way
  sLoc = new Float32Array(MAXS * 9), // place, outward, along
  sPhi = new Float32Array(MAXS),
  sWay = new Float32Array(MAXS), // metres to climb
  sTone = new Float32Array(MAXS), // 0 light to 1 black: the robe that belongs here; -1: light even in the shade (a face); 9: an eye, a soldier with a lantern
  sEmpty = new Float32Array(MAXS), // since when nobody is there
  sShut = new Uint8Array(MAXS), // 1: nobody climbs there now (the open heart, giants/fight.js)
  sWho = new Int32Array(MAXS);
let slotTop = 0,
  boneTop = 0;

// ── small vector tools for the skeletons
const vAdd = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  vLen = (a) => hypot(a[0], a[1], a[2]),
  vMix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ease = (t) => ((t = clamp(t, 0, 1)), t * t * (3 - 2 * t));
const turnTo = (a, b, m) => {
  const d = atan2(sin(b - a), cos(b - a));
  return a + clamp(d, -m, m);
};
// puts bone b between two points; `front` is where its front side looks
function setBone(g, b, p, q, front) {
  const o = (g.bone0 + b) * 16,
    m = boneM;
  let yx = q[0] - p[0],
    yy = q[1] - p[1],
    yz = q[2] - p[2];
  const l = hypot(yx, yy, yz) || 1e-4;
  yx /= l;
  yy /= l;
  yz /= l;
  let xx = yy * front[2] - yz * front[1],
    xy = yz * front[0] - yx * front[2],
    xz = yx * front[1] - yy * front[0];
  const k = hypot(xx, xy, xz);
  if (k < 1e-3) {
    xx = 1;
    xy = xz = 0;
  } else {
    xx /= k;
    xy /= k;
    xz /= k;
  }
  m[o] = p[0];
  m[o + 1] = p[1];
  m[o + 2] = p[2];
  m[o + 3] = xx;
  m[o + 4] = xy;
  m[o + 5] = xz;
  m[o + 6] = yx;
  m[o + 7] = yy;
  m[o + 8] = yz;
  m[o + 9] = xy * yz - xz * yy;
  m[o + 10] = xz * yx - xx * yz;
  m[o + 11] = xx * yy - xy * yx;
  m[o + 13] = l / g.bones[b].len;
}
// two bones of length l1, l2 from a towards t, bent towards `hint`: returns [middle joint, end]
function bend(a, t, l1, l2, hint) {
  let d = vSub(t, a),
    l = vLen(d) || 0.01;
  const u = [d[0] / l, d[1] / l, d[2] / l];
  l = clamp(l, abs(l1 - l2) + 0.05, (l1 + l2) * 0.998);
  const c = (l1 * l1 + l * l - l2 * l2) / (2 * l1 * l),
    s = sqrt(max(0, 1 - c * c)),
    hu = dot(hint, u),
    h = norm([hint[0] - u[0] * hu, hint[1] - u[1] * hu, hint[2] - u[2] * hu]);
  return [
    [a[0] + (u[0] * c + h[0] * s) * l1, a[1] + (u[1] * c + h[1] * s) * l1, a[2] + (u[2] * c + h[2] * s) * l1],
    [a[0] + u[0] * l, a[1] + u[1] * l, a[2] + u[2] * l],
  ];
}
// turns the whole skeleton about a point on the ground: dir (x, z) is where the top goes
function tipBody(g, x, z, dx, dz, ang) {
  const c = cos(ang),
    s = sin(ang),
    kx = dz,
    kz = -dx,
    m = boneM;
  const rot = (o, ox, oz) => {
    const X = m[o] - ox,
      Y = m[o + 1],
      Z = m[o + 2] - oz,
      d = (kx * X + kz * Z) * (1 - c);
    m[o] = X * c - kz * Y * s + kx * d + ox;
    m[o + 1] = Y * c + (kz * X - kx * Z) * s;
    m[o + 2] = Z * c + kx * Y * s + kz * d + oz;
  };
  for (let b = 0; b < g.bones.length; b++) {
    const o = (g.bone0 + b) * 16;
    rot(o, x, z);
    rot(o + 3, 0, 0);
    rot(o + 6, 0, 0);
    rot(o + 9, 0, 0);
  }
}

// ── the places. A bone: { len, skin: [[t, half width, half depth, shift to the front], …], up, at, up2, way, tilt, head, dense, loose }
//   up: the bone from which one climbs onto it (-1: from the ground), at: how far up on that bone, up2: the other way (right leg)
//   part: 0 to 7, limbs that shall stand out from each other get different ones
//   tone: 0 light, 0.5 grey, 1 black, -1 a face, a number or f(t, sin, cos): soldiers with such a robe take these places
//   paint: what is painted on its skin, f(q), see giants/giant-ink.js
//   eyes: [[x, y, z], …] places for soldiers with a lantern
//   front: so much of the way round (radians, the middle in front) has a skin at all; for what is never seen from behind
//   tilt: how far soldiers stand off the skin (0 lies flat, 1.5 stands on it), head: 1 heads towards the end of the bone, -1 to its start
// Seven thousand places take a while to lay out: a generator that stops every hundred places, so that it can be done while the giant is only
// announced (`giantsoon`). What it has made is put into the lists by `layBody`.
function* layOut(p) {
  const { bones, count, K } = p,
    boneR = (p.skins = new Float32Array(bones.length * BK * 3)),
    all = (p.all = []);
  let area = 0;
  bones.forEach((b, k) => {
    const o = k * BK * 3,
      cum = [0];
    let q = 0;
    for (let j = 0; j < BK; j++) {
      const t = j / (BK - 1);
      while (q < b.skin.length - 2 && b.skin[q + 1][0] < t) q++;
      const A = b.skin[q],
        B = b.skin[q + 1],
        f = clamp((t - A[0]) / (B[0] - A[0] || 1), 0, 1),
        // round between the given points, sharp at the ends
        e = f * f * (3 - 2 * f) * 0.5 + f * 0.5;
      boneR[o + j * 3] = lerp(A[1], B[1], e);
      boneR[o + j * 3 + 1] = lerp(A[2], B[2], e);
      boneR[o + j * 3 + 2] = lerp(A[3] || 0, B[3] || 0, e);
      if (j) {
        const i = o + j * 3,
          a = boneR[i],
          c = boneR[i + 1],
          a0 = boneR[i - 3],
          c0 = boneR[i - 2],
          ds = hypot(b.len / (BK - 1), (abs(a - a0) + abs(c - c0)) / 2);
        cum.push(cum[j - 1] + PI * (sqrt((a * a + c * c) / 2) + sqrt((a0 * a0 + c0 * c0) / 2)) * ds);
      }
    }
    b.cum = cum;
    b.area = (cum[BK - 1] * (b.dense || 1) * (b.front || TAU)) / TAU;
    b.off = [0, 0];
    if (!b.extra) area += b.area;
  });
  // how far one climbs until the bone begins
  const way = (k, s) => {
    const b = bones[k],
      u = s && b.up2 !== undefined ? b.up2 : b.up;
    return u === undefined || u < 0 ? 0 : way(u, s) + bones[u].len * (b.at ?? 1);
  };
  bones.forEach((b, k) => (b.off = [way(k, 0), way(k, 1)]));
  // a shell has almost nobody inside
  const [L0, L1] = K.shell ? [0.92, 0.08] : [0.6, 0.27],
    L2 = L0 + L1;
  for (let k = 0; k < bones.length; k++) {
    const b = bones[k],
      n = b.extra || Math.round((count * b.area) / area);
    for (let j = 0; j < n; j++) {
      if (all.length % 100 === 99) yield;
      const lay = b.extra ? 9 : j < n * L0 ? 0 : j < n * L2 ? 1 : 2,
        nl = b.extra ? n : lay === 0 ? n * L0 : lay === 1 ? n * L1 : n * (1 - L2),
        jl = lay === 9 || !lay ? j : lay === 1 ? j - n * L0 : j - n * L2,
        want = clamp((jl + 0.5) / nl, 0, 1) * b.cum[BK - 1];
      let q = 1;
      while (q < BK - 1 && b.cum[q] < want) q++;
      const t = (q - 1 + (want - b.cum[q - 1]) / (b.cum[q] - b.cum[q - 1] || 1)) / (BK - 1),
        phi = b.front ? (((j * 0.618034 + lay * 0.37) % 1) - 0.5) * b.front + rr(-0.06, 0.06) : j * 2.39996 + lay * 1.1 + rr(-0.12, 0.12),
        o = k * BK * 3 + (q - 1) * 3,
        f = t * (BK - 1) - (q - 1),
        rx = lerp(boneR[o], boneR[o + 3], f),
        rz = lerp(boneR[o + 1], boneR[o + 4], f),
        oz = lerp(boneR[o + 2], boneR[o + 5], f),
        S = sin(phi),
        C = cos(phi),
        st1 = (BK - 1) / b.len;
      // along the bone, round the bone, and out of it
      const T = norm([(boneR[o + 3] - boneR[o]) * st1 * S, 1, (boneR[o + 5] - boneR[o + 2] + (boneR[o + 4] - boneR[o + 1]) * C) * st1]);
      let N = norm(cross(T, [rx * C, 0, -rz * S]));
      if (N[0] * S + N[2] * C + N[1] * (t - 0.5) * 0.5 < 0) N = [-N[0], -N[1], -N[2]];
      const deep = lay === 9 ? 0.15 : 0.12 + (lay === 1 ? 0.5 : lay === 2 ? 1 : 0),
        dx = min(deep, rx * 0.7),
        dz = min(deep, rz * 0.7),
        tl = (typeof b.tilt === 'function' ? b.tilt(t, S, C) : (b.tilt ?? 0.5)) + rr(-0.15, 0.15),
        hd = b.head || 1;
      const A = norm([
        T[0] * hd * cos(tl) + N[0] * sin(tl) + rr(-0.09, 0.09),
        T[1] * hd * cos(tl) + N[1] * sin(tl),
        T[2] * hd * cos(tl) + N[2] * sin(tl) + rr(-0.09, 0.09),
      ]);
      const side = b.side ?? (b.up2 !== undefined ? (S * (b.flip || 1) < 0 ? 0 : 1) : 0);
      all.push({
        k,
        lay,
        side,
        phi,
        p: [rx * S - N[0] * dx, t * b.len - N[1] * min(deep, b.len * 0.3), oz + rz * C - N[2] * dz],
        N,
        A,
        way: b.off[side] + t * b.len,
        spot: null,
        tone: lay === 1 || lay === 2 ? 1 : typeof b.tone === 'function' ? b.tone(t, S, C) : (b.tone ?? 0.5),
      });
      const last = all[all.length - 1];
      if (hasScreen && lay !== 9) ((last.thin = min(rx, rz) < 0.8 * p.size), (last.spot = skinSpot(boneR, k, b.len, last.p, N, A)));
    }
    for (const e of b.eyes || []) all.push({ k, lay: 0, side: 0, phi: 0, p: e, N: [0, 0, 1], A: [0, 1, 0], way: b.off[0] + e[1], spot: skinSpot(boneR, k, b.len, e, [0, 0, 1], [0, 1, 0]), tone: 9 });
  }
  yield* paintSkins(p.kind, bones, boneR, p.size);
  // from the ground up; those who are only held in a hand come last
  const order = new Float64Array(all.length);
  all.forEach((a, j) => (order[j] = Math.round(((a.lay === 9 ? 1e4 : 0) + max(0, a.way)) * 1000) * 16384 + j));
  p.all = Array.from(order.sort(), (v) => all[v % 16384]);
}
// the giant that is announced: what is ready of him already
let ahead = null;
// `round`: somebody walks round him, so he has a back too (`front` of a bone)
function planGiant(kind, size, round) {
  size = clamp(size, 0.7, 1.5);
  const K = giantKinds[kind],
    p = { kind, size, K, bones: K.bones(size), count: Math.round(min(6900, (K.count || 3000) * Math.pow(size, 1.5))) };
  if (round && p.bones.some((b) => b.front)) {
    for (const b of p.bones) b.front = 0;
    p.count = Math.round(p.count * 1.6);
  }
  p.work = layOut(p);
  return p;
}
on('giantsoon', (o) => (ahead = giantKinds[o.kind] ? planGiant(o.kind, o.size) : null));
on('step', () => ahead && ahead.work.next());
on('reset', () => (ahead = null));
function layBody(g, plan) {
  const { bones, all } = plan;
  boneR.set(plan.skins, g.bone0 * BK * 3);
  g.slot0 = slotTop;
  g.slots = all.length;
  g.cap = bones.map(() => 0);
  g.eyes = [];
  bones.forEach((b, k) => (bonePart[g.bone0 + k] = b.part || 0));
  for (const a of all) {
    const s = slotTop++,
      o = s * 9;
    sBone[s] = g.bone0 + a.k;
    sGiant[s] = g.no;
    sLayer[s] = a.lay;
    sSide[s] = a.side;
    sPhi[s] = a.phi;
    sWay[s] = a.way;
    sTone[s] = a.tone;
    sEmpty[s] = 0;
    sWho[s] = -1;
    if (a.tone === 9) g.eyes.push(s);
    sLoc.set(a.p, o);
    sLoc.set(a.N, o + 3);
    sLoc.set(a.A, o + 6);
    g.cap[a.k]++;
  }
  giantPlaces(g, all);
  g.extra0 = g.slot0 + all.findIndex((a) => a.lay === 9);
  if (g.extra0 < g.slot0) g.extra0 = slotTop;
}

// ── the first night helps: a ring that lies badly still counts, and whoever does not hit for long gets a better chance
const firstNight = () => night.id === 'pit' && night.kind === 'night' && !night.vows.length && !night.face;
// how much of a circle on the ground lies inside a ring, 0 to 1
function ringCover(poly, x, z, r) {
  let n = 0;
  for (let k = 0; k < 40; k++) {
    const q = r * sqrt((k + 0.5) / 40);
    if (inRing(poly, x + cos(k * 2.39996) * q, z + sin(k * 2.39996) * q)) n++;
  }
  return n / 40;
}

// did this ring go round what is marked, or was marked a moment ago? (more than half of the circle; in the first night a third)
const ringedMark = (g, d) => {
  const need = firstNight() ? 0.35 : 0.5;
  return g.marks.some((m) => ringCover(d.poly, ...m) > need) || (clk - g.lateT < 1 && g.late.some((m) => ringCover(d.poly, ...m) > need));
};

// ── waking one
// size: 0.7 (14 metres for the Walker) to 1.5. A big one has a thinner skin, not as many more soldiers as it is bigger.
// o.exact: just there; o.thin: only this share of its places is taken, it is full of holes
// o.shown: nobody is called and nobody hears of it (giants/shown.js fills the places)
function wakeGiant(kind, x, z, size = 1, o = {}) {
  size = clamp(size, 0.7, 1.5);
  const plan = !o.shown && ahead?.kind === kind && ahead.size === size ? ahead : planGiant(kind, size, o.shown),
    { K, bones, count } = plan;
  if (!giants.length) slotTop = boneTop = 0;
  if (slotTop + count + 400 > MAXS || boneTop + bones.length > MAXB || giants.length > 7) return null;
  let no = 0;
  while (giants.some((g) => g.no === no)) no++;
  if (!o.shown) [x, z] = K.at?.(size) || (o.exact ? [x, z] : openSpot(x, z, 6 * size)); // `at`: some have their own place
  const g = {
    kind,
    name: K.name,
    K,
    no,
    S: size,
    bones,
    bone0: boneTop,
    x,
    z,
    a: 0,
    r: 6 * size,
    t: 0,
    mode: 'rise',
    mt: 0,
    alive: true,
    hold: 0, // how many good rings it still stands
    // three; the great ones at the end of a night five, in the first night four (`acts`: the kind has its own story)
    hold0: K.hold + (size > 1.2 && !K.acts ? (firstNight() ? 1 : 2) : 0),
    toy: !!o.toy, // one of the Emperor's (giants/toys.js)
    thin: o.thin || 1,
    max: Math.round(count * (o.thin || 1)),
    hp: count,
    pop: 0,
    seated: 0,
    lost: 0,
    toll: 60, // soldiers that weapons may knock out of it just now
    wear: 0, // 0 to 1: what weapons have done to it, all in all 15 % of its life
    marks: [], // [x, z, r]: what a ring must go round, as it stands now
    late: [], // the same as it stood last, and when that was
    lateT: -9,
    fall: null,
    loom: (K.loom ?? 0.2) / max(1, size),
    sink: 1, // how fat it is overall: grows thinner when many are gone
  };
  g.hold = g.hold0;
  g.a = atan2(hero.x - g.x, hero.z - g.z);
  boneTop += bones.length;
  for (let b = 0; b < bones.length; b++) {
    boneM[(g.bone0 + b) * 16 + 12] = 0.7;
    boneM[(g.bone0 + b) * 16 + 14] = g.loom;
  }
  if (plan === ahead) ahead = null;
  while (!plan.work.next().done);
  layBody(g, plan);
  giants.push(g);
  giantNo[no] = g;
  K.start?.(g);
  g.h = (g.tall || 17) * size; // how high it will be
  K.pose(g, 0);
  if (o.shown) return g;
  recruit(g, g.slot0, g.extra0, 0);
  emit('giantrise', g);
  return g;
}
// Where it comes together: near the wished place, on open ground, away from pillars and walls, and in the upper half of the picture, so that
// one sees it from the front and it does not stand between the hero and the eye.
function openSpot(x, z, r) {
  // a great one needs the open middle
  const lim = HALF - r - (r > 7 ? 15 : 5),
    want = clamp(hypot(x - hero.x, z - hero.z), r + 9, r + 15);
  let best = [clamp(x, -lim, lim), clamp(z, -lim, lim)],
    bw = 1e9;
  for (let k = 0; k < 90; k++) {
    const a = (k * 2.39996) % TAU,
      d = want + (k % 5) * 3 - 2,
      X = hero.x + sin(a) * d,
      Z = hero.z + cos(a) * d;
    if (abs(X) > lim || abs(Z) > lim) continue;
    let w = hypot(X - x, Z - z) * 0.05 + (1 + cos(a)) * 3 + max(0, abs(sin(a)) - 0.7) * 4 + (hypot(X, Z) / HALF) ** 2 * (r > 7 ? 9 : 4);
    for (const p of pillars) w += max(0, 1 - (hypot(X - p[0], Z - p[1]) - p[2]) / (r + 3)) * 9;
    for (const b of boxes) w += max(0, 1 - hypot(max(0, abs(X - b[0]) - b[2]), max(0, abs(Z - b[1]) - b[3])) / (r + 1)) * 6;
    // nothing high in front of it
    for (const p of pillars) if (p[3] > 3 && Z < p[1] && p[1] - Z < 16 && abs(p[0] - X) < r * 0.8) w += 4;
    if (w < bw) ((bw = w), (best = [X, Z]));
  }
  return best;
}
// a heavy foot does not land on a pillar, where pillars do not fall over (event 'trample'): [x, z] beside it
function offPillars(x, z, r) {
  if (place.id === 'pit' || place.id === 'palace') return [x, z];
  for (const p of pillars) {
    const dx = x - p[0],
      dz = z - p[1],
      d = hypot(dx, dz) + 0.01,
      m = p[2] + r;
    if (d < m) ((x = p[0] + (dx / d) * m), (z = p[1] + (dz / d) * m));
  }
  return [x, z];
}
// the nearest free soldiers take the places from slot a to b (the nearest take the lowest). Missing ones come over the edge.
// For a handful (`hurry`: from where he grabs) at once; the whole body in portions, one per step: with a hundred thousand it would be a jolt.
let rankOf = null; // how far each soldier is, used only here
function recruit(g, a, b, hurry) {
  if (!hurry) return void (g.call = gather(g, a, b));
  const [x, z] = hurry,
    c = [];
  near(x, z, 9, (i, dx, dz, d) => st[i] !== 2 && !dead[i] && !ty[i] && py[i] <= 1.5 && c.push([d, i]));
  c.sort((p, q) => p[0] - q[0]);
  const n = min(c.length, b - a);
  for (let k = 0; k < n; k++) join(c[k][1], a + k, 0);
  g.pop += n;
}
function* gather(g, a, b) {
  const n = b - a,
    x = g.x,
    z = g.z,
    // how far one must look (it would take too long to sort them all)
    many = new Uint32Array(320),
    away = (rankOf ||= new Float32Array(MAXA));
  for (let i = 0; i < nA; i++) {
    let d = 1e9;
    if (st[i] !== 2 && !dead[i] && !ty[i] && py[i] <= 1.5) {
      const dx = px[i] - x,
        dz = pz[i] - z;
      // not everybody goes: the field round the giant gets thin, not empty
      d = sqrt(dx * dx + dz * dz) + ((sd[i] * 913) % 1) * 9 + ((sd[i] * 7.3) % 1 > 0.72 ? 60 : 0);
      if (d < 200) many[d | 0]++;
    }
    away[i] = d;
    if (i % 20000 === 19999) yield;
  }
  let reach = 0;
  for (let q = 0; q < n && reach < 200;) q += many[reach++];
  // Distance and number in one value: sorts ten times faster than a list of pairs. The number is the soldier's own (`who`): his place in the
  // list may change until he is called
  let c = new Float64Array(n + 4000),
    m = 0;
  const all = min(nA, MAXA);
  for (let i = 0; i < all; i++) {
    const d = away[i];
    if (d >= reach) continue;
    if (m === c.length) {
      const more = new Float64Array(m * 2);
      more.set(c);
      c = more;
    }
    c[m++] = Math.floor(d * 500) * 262144 + who[i];
  }
  c = c.subarray(0, m).sort();
  yield;
  // light robes for the light places, dark ones for the dark: three queues, the nearest first
  const rows = [[], [], []],
    from = [0, 0, 0];
  for (const q of c) if (at[q % 262144] < nA) rows[robe(sd[at[q % 262144]])].push(q);
  const next = (want) => {
    for (;;) {
      let r = want;
      if (from[r] >= rows[r].length)
        r = from[1] < rows[1].length ? 1 : from[2 - want] < rows[2 - want].length ? 2 - want : want === 1 && from[0] < rows[0].length ? 0 : 2;
      if (from[r] >= rows[r].length) return -1;
      const q = rows[r][from[r]++],
        i = at[q % 262144];
      if (i < nA && st[i] !== 2 && !dead[i]) return q;
    }
  };
  for (let k = 0; k < n; k++) {
    if (k % 1000 === 999) yield;
    if (g.thin < 1 && R() > g.thin) continue;
    const t = sTone[a + k],
      q = next(t > 0.72 ? 2 : t > 0.36 ? 1 : 0);
    if (q >= 0) join(at[q % 262144], a + k, 0.15 + (q / 262144 / 500) * 0.014 + R() * 0.35);
    else {
      // not enough on the field: the rest comes over the edge
      if (nA >= MAXA - 50) break;
      const v = rr(-HALF + 2, HALF - 2),
        s = (R() * 4) | 0,
        e = HALF - 1.2,
        i = add(s < 2 ? (s ? e : -e) : v, s < 2 ? v : s === 2 ? e : -e, 0, true);
      if (i < 0) break;
      join(i, a + k, R() * 0.6);
    }
    g.pop++;
  }
}
// which robe a soldier wears: 0 light, 1 grey, 2 black (the drawing makes it from the same number, look/shaders.js)
const robe = (s) => {
  const k = (s * 7.3) % 1;
  return k < 0.42 ? 0 : k < 0.78 ? 1 : 2;
};
function join(i, s, wait) {
  if (sTone[s] === 9) ty[i] = 1; // he lights a lantern: an eye
  st[i] = 2;
  gSlot[i] = s;
  gMode[i] = COME;
  gTime[i] = -wait;
  gSize[i] = 1;
  leanX[i] = leanZ[i] = 0;
  hp[i] = 14 * hpMul();
  py[i] = max(0, py[i]);
  vy[i] = 0;
  sWho[s] = i;
}
// He lets go and flies. back: he will climb up again.
function letGo(i, x, y, z, back) {
  gWas[i] = gSlot[i];
  gFell[i] = clk;
  if (!back) {
    if (gSlot[i] >= 0 && sWho[gSlot[i]] === i) sWho[gSlot[i]] = -1;
    gSlot[i] = -1;
  }
  gMode[i] = TUMBLE;
  gTime[i] = 0;
  vx[i] = x;
  vy[i] = y;
  vz[i] = z;
  if (leanX[i] * leanX[i] + leanZ[i] * leanZ[i] < 0.01) {
    const l = hypot(x, z) + 0.01;
    leanX[i] = (x / l) * 0.15;
    leanZ[i] = (z / l) * 0.15;
  }
}

// ── being hit. hitY, hitR: how high above the ground the bang is, and how far it reaches up and down (weapons/hits.js sets them)
let hitY = 0.8,
  hitR = 1.7;
function giantHurt(i, dmg, kx, kz, up) {
  const m = gMode[i],
    s = gSlot[i],
    g = s >= 0 ? giantNo[sGiant[s]] : null;
  if (m >= TUMBLE || !g || dmg > 1e6) {
    fl[i] = 1;
    hp[i] -= dmg;
    vx[i] += kx * 0.5;
    vz[i] += kz * 0.5;
    if (hp[i] <= 0) {
      if (s >= 0) sWho[s] = -1;
      die(i, kx, kz, up);
    }
    return;
  }
  // a ring breaks a limb (`ringed` of the kind); while it builds itself nothing can harm it
  if (byRing || SAFE[g.mode] || abs(py[i] + 0.6 - hitY) > hitR) return;
  fl[i] = 0.7;
  hp[i] -= dmg * (sLayer[s] === 0 ? 0.62 : sLayer[s] === 9 ? 1 : 0.34);
  if (hp[i] > 0) return;
  hp[i] = 6 * hpMul();
  // Weapons knock soldiers out, not more than so many a second. Most climb back, for the dead others come from the field.
  if (g.toll < 1) return;
  g.toll--;
  g.wear = min(1, g.wear + 1.6 / g.max);
  g.hitN = (g.hitN || 0) + 1;
  g.hitX = px[i];
  g.hitY = py[i];
  g.hitZ = pz[i];
  if (R() < 0.3) {
    sWho[s] = -1;
    die(i, kx, kz, up);
  } else {
    const o = sBone[s] * 16,
      l = hypot(px[i] - boneM[o], pz[i] - boneM[o + 2]) + 0.1;
    letGo(
      i,
      kx * 0.6 + ((px[i] - boneM[o]) / l) * 5 + rr(-2, 2),
      max(2, up * 0.6) + rr(0, 3),
      kz * 0.6 + ((pz[i] - boneM[o + 2]) / l) * 5 + rr(-2, 2),
      true,
    );
  }
}
const SAFE = { rise: 1, stand: 1, open: 1, rear: 1, melt: 1 }; // modes in which it shows itself
// a soldier in the skin of a giant near x, z: something to shoot at
function aimGiant(x, z, r) {
  for (const g of giants)
    if (g.alive && !SAFE[g.mode] && hypot(g.x - x, g.z - z) < r + g.r)
      for (let k = 0; k < 24; k++) {
        const s = g.slot0 + ((R() * (g.extra0 - g.slot0)) | 0),
          i = sWho[s];
        if (i >= 0 && i < nA && !sLayer[s] && gMode[i] === SEAT && hypot(px[i] - x, pz[i] - z) < r) return i;
      }
  return -1;
}
// knocks a share of the soldiers off a bone
function blowBone(g, b, share, force, kill = 0.4) {
  const o = (g.bone0 + b) * 16;
  let n = 0;
  for (let i = 0; i < nA; i++)
    if (st[i] === 2 && gSlot[i] >= 0 && sBone[gSlot[i]] === g.bone0 + b && gMode[i] === SEAT && !dead[i] && R() < share) {
      const dx = px[i] - boneM[o],
        dz = pz[i] - boneM[o + 2],
        l = hypot(dx, dz) + 0.1,
        q = force * rr(0.5, 1.2);
      n++;
      if (R() < kill) {
        sWho[gSlot[i]] = -1;
        die(i, (dx / l) * q, (dz / l) * q, q * 0.7);
      } else letGo(i, (dx / l) * q, rr(0.4, 1.1) * force, (dz / l) * q, false);
    }
  g.lost += n;
  return n;
}
// something heavy hits the ground: soldiers fly, the hero is hurt if he stands there and does not dash
function pound(x, z, r, dmg, kill = 0.25) {
  cutLine(x, z, r * 0.9);
  emit('trample', { x, z, r }); // for the places: what stands here breaks or falls over
  if (dmg && hypot(hero.x - x, hero.z - z) < r && hero.dash <= 0) hitHero(dmg, 'giant');
  near(x, z, r * 1.25, (i, dx, dz, d) => {
    if (st[i] === 2) return;
    if (!st[i]) rouse(i);
    const q = 1.3 - d / (r * 1.25);
    if (d < r * 0.8 && R() < kill) return die(i, (dx / d) * 8, (dz / d) * 8, 6);
    vy[i] = max(vy[i], rr(4, 8) * q);
    vx[i] += (dx / d) * 9 * q;
    vz[i] += (dz / d) * 9 * q;
  });
  const n = 6 + ((r * 2) | 0);
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU + R() * 0.4;
    puff(x + cos(a) * r * 0.6, 0.4, z + sin(a) * r * 0.6, cos(a) * r * 1.1, 0.7, sin(a) * r * 1.1, r * 0.3, rr(0.6, 1.1), 0.5, 0.42, 0.34, 0.4);
  }
  decal(x, z, r * 0.8, 0.35, 0.2, 0);
}
// a warning on the ground (night/omens.js draws it; without that file a simple ring)
function warnRing(x, z, r, dur, f) {
  if (typeof omen === 'function') return omen({ x, z, r, dur, f });
  part(x, 1.45, z, 0, 0, 0, dur, r, 5, 0, 0, 4, 0.55, 0.1);
  if (f) setT('omen', dur, () => f());
}
function warnLane(x, z, a, len, hw, dur, f) {
  if (typeof omen === 'function') return omen({ x, z, a, len, hw, dur, f });
  for (let k = hw; k < len; k += hw * 1.6) part(x + sin(a) * k, 1.45, z + cos(a) * k, 0, 0, 0, dur, hw, 5, 0, 0, 4, 0.55, 0.1);
  if (f) setT('omen', dur, () => f());
}
// how high the ground is (tops of walls)
const floorAt = (x, z) => {
  const c = clampCell(x, z);
  if (solid[c] !== 1) return 0;
  const o = nearOb[c];
  return o >= 0 && o < PILLAR ? boxes[o][4] : 0;
};

// Half built it already throws men at him: nobody stands and waits until it is ready
function throwsEarly(g) {
  if (g.mode !== 'rise' || g.shown || g.toy || !hero.alive || state !== 'play' || winT >= 0) return;
  const n = floor((g.t - HUSH + 0.6) / 1.5);
  if (n < 0 || n <= (g.threw ?? -1)) return;
  g.threw = n;
  const all = g.bones.map((_, k) => k),
    a = R() * TAU,
    at = (x, z) => [clamp(x, 3 - HALF, HALF - 3), clamp(z, 3 - HALF, HALF - 3)],
    l = [at(hero.x + hero.vx * 0.5, hero.z + hero.vz * 0.5)];
  if (n && !firstNight()) l.push(at(hero.x + sin(a) * 8, hero.z + cos(a) * 8));
  hurl(g, all, l, 14, 1.15, 3.2, 12);
  snd.whistle?.(g.x);
}

// ── every step
let sunX = 0,
  sunY = 1,
  sunZ = 0;
function stepBodies(dt) {
  if (!giants.length && !bodyLoose) {
    if (giantLean.x || giantLean.z || giantTilt) frameBody(null, dt);
    return;
  }
  if (tick % 60 === 0) [sunX, sunY, sunZ] = day().sun;
  watchBodies(dt);
  for (const g of giants) {
    if (g.gone) continue; // sent away in this very step (giants/toys.js)
    g.t += dt;
    g.mt += g.toy && (g.mode === 'stand' || g.mode === 'rear') ? dt * 2.2 : dt; // the Emperor's toys show themselves only for a moment
    g.toll = min(g.max * 0.05, g.toll + g.max * dt * 0.018);
    if (g.call && g.call.next().done) g.call = null;
    throwsEarly(g);
    stepFight(g, dt);
    if (!g.ends) g.K.step(g, dt);
    if (g.marks.length) {
      g.late = g.marks.map((m) => m.slice());
      g.lateT = clk;
    }
    g.K.pose(g, dt);
    if (g.shock > 0) {
      // staggers away from the hero and back
      g.shock -= dt;
      tipBody(g, g.x, g.z, ...[g.x - hero.x, g.z - hero.z].map((v) => v / (toHero(g) + 0.01)), 0.17 * sin(clamp(g.shock / 0.55, 0, 1) * PI));
    }
    if (g.ends) stepEnd(g, dt);
    else if (g.fall) (g.K.stepFall || stepFall)(g, dt);
    for (let b = 0; b < g.bones.length; b++) boneN[g.bone0 + b] = 0;
  }
  bodySoldiers(dt);
  for (let k = giants.length; k--;) {
    const g = giants[k];
    // bones with few soldiers get thin, so that the skin stays closed
    let seated = 0,
      pop = 0;
    // he breathes, all of him: slowly, and deep and fast when he is out of breath
    const pant = g.mode === 'rest' || g.mode === 'kneel';
    g.lung = (g.lung || 0) + dt * (pant ? 3.6 : 1.7);
    const air = 1 + (pant ? 0.05 : 0.025) * sin(g.lung);
    for (let b = 0; b < g.bones.length; b++) {
      const n = boneN[g.bone0 + b],
        f = lerp(0.6, 1, sqrt(min(1, n / (g.cap[b] || 1)))) * (g.bones[b].fat ?? 1) * air,
        o = (g.bone0 + b) * 16 + 12;
      boneM[o] += (f - boneM[o]) * (1 - exp(-3 * dt));
      if (!g.bones[b].extra) seated += n;
    }
    for (let s = g.slot0; s < g.extra0; s++) if (sWho[s] >= 0) pop++;
    g.seated = seated;
    g.pop = pop;
    g.sink += (lerp(0.8, 1, clamp(pop / g.max, 0, 1)) - g.sink) * (1 - exp(-1.5 * dt));
    if (g.alive && !g.fall) {
      healBody(g, dt);
      feedBody(g);
      g.hp = g.phases
        ? Math.ceil(g.max * clamp(g.life / g.full, 0, 1))
        : Math.ceil(g.max * ((0.85 * max(0, g.hold)) / g.hold0 + 0.15 * (1 - g.wear)));
      // weapons only thin him out: the last blow is the hero's
      if (g.phases) pop < g.max * 0.15 && lastBit(g);
      else if (!SAFE[g.mode] && (g.hold <= 0 || pop < g.max * 0.15)) fellGiant(g);
    }
    if (g.hitN) {
      emit('gianthit', g);
      g.hitN = 0;
    }
    if (g.gone) {
      giants.splice(k, 1);
      giantNo[g.no] = null;
    }
  }
}
let bodyLoose = 0; // soldiers in the air or on the ground after a fall

// ── the moment that belongs to it: while a giant builds itself the weapons are silent, nobody touches the hero, everybody else steps
// back and looks up, and the picture is wide enough for the whole body.
const HUSH = 3.6; // seconds
const giantLean = { x: 0, z: 0 }; // how far the camera looks away from the hero towards the giant
function watchBodies(dt) {
  let now = null,
    near1 = null;
  for (const g of giants) {
    if (g.mode === 'rise' && g.t < HUSH) now = g;
    if (!near1 || SAFE[g.mode] || (!SAFE[near1.mode] && toHero(g) < toHero(near1))) near1 = g;
  }
  frameBody(near1, dt);
  if (!now || state !== 'play') return;
  hero.inv = max(hero.inv, 0.12);
  for (const k in timers) timers[k] = max(timers[k], 0.25);
  for (const f of drills) {
    // formations wait
    if (f.seen !== now) Object.assign(f, { seen: now, sx: f.x, sz: f.z });
    f.x = f.sx;
    f.z = f.sz;
    f.t -= dt;
    f.mt -= dt;
  }
  const out = now.r + 9 * now.S;
  for (let i = 0; i < nA; i++) {
    if (st[i] !== 1 || dead[i] || py[i] > 0.3) continue;
    const x = now.x - px[i],
      z = now.z - pz[i],
      d = sqrt(x * x + z * z) + 0.01;
    if (d > 60) continue;
    ux[i] += (x / d - ux[i]) * 0.12;
    uz[i] += (z / d - uz[i]) * 0.12;
    if (fm[i] || ty[i]) continue;
    mood[i] = STAND;
    daze[i] = max(daze[i], 0.15 + sd[i] * 0.5);
    const hx = px[i] - hero.x,
      hz = pz[i] - hero.z,
      h = sqrt(hx * hx + hz * hz) + 0.01;
    let mx = 0,
      mz = 0;
    if (d < out) ((mx -= (x / d) * 2.6), (mz -= (z / d) * 2.6));
    if (h < 6) ((mx += (hx / h) * 2.6), (mz += (hz / h) * 2.6));
    px[i] = clamp(px[i] + mx * dt, 1 - HALF, HALF - 1);
    pz[i] = clamp(pz[i] + mz * dt, 1 - HALF, HALF - 1);
    if (mx || mz) ph[i] += dt * 8;
  }
}
// The camera keeps the whole giant and the hero in the picture: it steps back, tilts a little, and looks past the hero towards the giant, so
// that the hero stands in the lower part of the picture and the giant in the upper one.
let giantD = 60; // the last distance it asked for
let giantSee = 0; // how long it still watches after a fall
let giantTilt = 0; // how much flatter the camera looks (look/draw.js)
// Where a body really ends in the picture, whatever pose it is in: the highest of every fortieth soldier, seen from the camera's angle.
// It rises quickly and sinks slowly, so that the camera does not nod along with every gesture.
function peakOf(g, s, c, dt) {
  let m = -99,
    y = 0;
  const sy = sin(cam.yaw),
    cy = cos(cam.yaw);
  for (let q = g.slot0 + (tick % 40); q < g.slot0 + g.slots; q += 40) {
    const i = sWho[q];
    if (i < 0 || gMode[i] !== SEAT || st[i] !== 2) continue;
    const v = (py[i] + 1.2) * c - ((px[i] - g.x) * sy + (pz[i] - g.z) * cy) * s;
    if (v > m) ((m = v), (y = py[i] + 1.2));
  }
  const h = g.top || g.h,
    guess = h * c - ((g.topZ || 0) - h * g.loom) * s;
  const p = (g.peak ||= { v: guess, y: h });
  // while it builds itself nobody can tell yet: the guess of its file holds
  if (SAFE[g.mode] && guess > m) ((m = guess), (y = h));
  if (m < -90) return p;
  const k = 1 - exp(-(m > p.v ? 5 : 0.35) * dt);
  p.v += (m - p.v) * k;
  p.y += (y - p.y) * k;
  return p;
}
// Everything here is reckoned in the picture as it is turned now (x to the right, z down), giantLean too
const giantWide = { D: 0, t: 0, at: -9 }; // the widest picture of the last seconds
function frameBody(g, dt) {
  let x = 0,
    z = 0,
    tilt = 0;
  // `rears`: a kind that stands up once more before it breaks (Emperor, Hand). So long it is still kept in the picture
  const rears = g?.fall && g.K.rears && g.mt < 1.6;
  if (g?.fall) giantSee = 2.2;
  else giantSee -= dt;
  if (hero.alive && ((g?.fall && !rears) || (!g && giantSee > 0))) {
    // he falls: the camera stays as it is and watches, also for a moment afterwards, when everybody tumbles and gets up
    x = giantLean.x;
    z = giantLean.z;
    tilt = giantTilt;
    camWish(giantD * (partedNow() ? 1.16 : 1)); // a little further back, to see it all
  } else if (g && hero.alive && winT < 0) {
    inFrame(g.x - hero.x, g.z - hero.z);
    const show = SAFE[g.mode],
      { x: dx, z: dz } = inFrame,
      d = hypot(dx, dz) + 0.01;
    if (d < 48) {
      tilt = opt('calm') ? 0 : 0.12;
      const s = sin(0.98 - tilt - camTip), // a scene may tip the camera further (places/lookout.js)
        c = cos(0.98 - tilt - camTip),
        t = Math.tan(0.31),
        w = t * (typeof W === 'number' ? W / H : 1.78),
        seen = peakOf(g, s, c, dt),
        // one who sits is far away himself: while the hero runs round his hand only the hand counts
        hand = g.K.sits && g.mode === 'rest' && g.marks.find((m) => hypot(m[0] - hero.x, m[1] - hero.z) < 14);
      if (hand) inFrame(hand[0] - hero.x, hand[1] - hero.z);
      const pts = hand
          ? [[inFrame.x, 7, inFrame.z]]
          : [
              [dx, seen.y, dz + (seen.y * c - seen.v) / s], // the top of the head
              [dx - g.r, 0, dz],
              [dx + g.r, 0, dz],
              [dx, 0, dz + g.r * 0.6],
            ],
        lid = phone.low ? 0.68 : 0.8, // on a low screen the name of the giant covers more of the picture
        far = (hand ? 72 : show ? 92 : (g.K.far || 80) * (phone.low ? 1.12 : 1)) * max(1, 0.35 + g.S * 0.65) + clamp(d - 24, 0, 22) * 0.8,
        // where a point is in the picture: -1 lower edge, 1 upper edge. The scroll with the rings covers all above 0.88
        up = (y, b, D, Z) => (y * c - (b - Z) * s) / (t * (D - y * s - (b - Z) * c));
      // wide once, wide for a while: a camera that follows every step of his in and out makes one dizzy
      giantWide.t = clk - giantWide.at > 1 ? 0 : giantWide.t - dt;
      giantWide.at = clk;
      if (giantWide.t <= 0) giantWide.D = max(0, giantWide.D - 3 * dt);
      let D = max(hand ? 70 : show ? 58 : 50, min(giantWide.D, far)),
        fits = false;
      for (; D < far; D += 2) {
        // the hero as low in the picture as he and the feet of the giant allow; to the side somewhat towards the giant
        const side = 0.66 * w * D, // he himself never leaves the picture, however narrow it is
          X = clamp(dx * min(0.7, (D * 0.22) / d), -side, side),
          Z = max(-D * 0.19, dz + g.r * 0.6 - D * 0.27),
          n = (y, b) => D - y * s - (b - Z) * c;
        fits = pts.every(([a, y, b]) => n(y, b) > 1 && abs(a - X) < 0.93 * w * n(y, b) && abs(up(y, b, D, Z)) < (y ? lid : 0.95));
        x = X;
        z = Z;
        if (fits) break;
      }
      // too far away for both: the head is more important than the feet, but the hero keeps room below him, for whoever hunts him from there
      if (!fits) for (let k = 0; k < 30 && up(pts[0][1], pts[0][2], far, z) > lid + 0.03 && up(0, 0, far, z) > (g.K.sits ? -0.66 : -0.56); k++) z -= 1;
      if (D >= giantWide.D) ((giantWide.D = D), (giantWide.t = 5));
      // the usual camera stops before the edge of the place; here it must go on, or the giant would be cut off
      stayInside(hero.x, hero.z);
      inFrame(hero.x - stayInside.x, hero.z - stayInside.z);
      x += inFrame.x;
      z += inFrame.z + cam.D * 0.035;
      camWish((giantD = D));
    }
  }
  const q = 1 - exp(-1.6 * dt);
  giantLean.x += (x - giantLean.x) * q;
  giantLean.z += (z - giantLean.z) * q;
  giantTilt += (tilt - giantTilt) * q;
}
// soldiers of the field take the places of the dead: a giant lives on the army
function feedBody(g) {
  if (g.mode === 'rise' || g.shown || tick % 6) return;
  const want = g.max * (0.6 + (0.4 * g.hold) / g.hold0),
    lack = min(9, want - g.pop);
  const free = (i) => st[i] !== 2 && !dead[i] && !ty[i] && !fm[i] && py[i] < 0.5 && hypot(px[i] - g.x, pz[i] - g.z) < 60,
    empty = (s) => sWho[s] < 0 && !sShut[s] && !g.bones[sBone[s] - g.bone0].cut,
    find = (n, pick, ok) => {
      for (let k = 0; k < n; k++) {
        const q = pick();
        if (ok(q)) return q;
      }
      return -1;
    };
  for (let n = 0; n < lack; n++) {
    const s = find(60, () => g.slot0 + ((R() * (g.extra0 - g.slot0)) | 0), empty),
      i = find(30, () => (R() * nA) | 0, free);
    if (s < 0 || i < 0) return;
    join(i, s, 0);
  }
}
// soldiers from deeper inside move out into the holes; now and then one slips and climbs back
function healBody(g, dt) {
  if (g.mode === 'rise' || g.shown) return;
  const n = g.extra0 - g.slot0;
  for (let k = 0; k < 14; k++) {
    const s = g.slot0 + ((R() * n) | 0);
    if (sWho[s] >= 0 || sLayer[s] || sShut[s] || clk - sEmpty[s] < 0.9 || g.bones[sBone[s] - g.bone0].cut) continue;
    // of a few, the one who sits deepest, from the bone that has most
    let best = -1,
      bs = 0.2;
    for (let q = 0; q < 10; q++) {
      const t = q < 5 ? clamp(s + ((rr(-1, 1) * 260) | 0), g.slot0, g.extra0 - 1) : g.slot0 + ((R() * n) | 0),
        i = sWho[t];
      if (i < 0 || gMode[i] !== SEAT || i >= nA || gSlot[i] !== t) continue;
      const w =
        sLayer[t] + boneN[sBone[t]] / g.cap[sBone[t] - g.bone0] - boneN[sBone[s]] / g.cap[sBone[s] - g.bone0] - (sBone[t] === sBone[s] ? 0 : 0.35);
      if (w > bs) {
        bs = w;
        best = t;
      }
    }
    if (best < 0) continue;
    const i = sWho[best];
    sWho[best] = -1;
    sEmpty[best] = clk;
    sWho[s] = i;
    gSlot[i] = s;
    gTime[i] = 0;
  }
  if (R() < dt * 5) {
    const i = sWho[g.slot0 + ((R() * n) | 0)];
    if (i >= 0 && i < nA && gMode[i] === SEAT && py[i] > 3) letGo(i, rr(-3, 3) + vx[i], 2, rr(-3, 3) + vz[i], true);
  }
}

function bodySoldiers(dt) {
  const M = boneM,
    kO = 1 - exp(-14 * dt),
    lim = HALF - 0.8,
    top = giants.length ? slotTop : 0,
    quiet = giants.some((g) => g.shown),
    inv = 1 / dt;
  let loose = 0;
  for (let s = 0; s < top; s++) if (sWho[s] >= 0) sWho[s] = -2; // marks who is still there
  for (let i = 0; i < nA; i++) {
    if (st[i] !== 2) continue;
    const s = gSlot[i],
      mode = gMode[i];
    if (dead[i]) continue;
    if (s >= 0) sWho[s] = i;
    if (mode === SEAT) {
      const b = sBone[s],
        o = b * 16,
        q = s * 9,
        fat = M[o + 12];
      boneN[b]++;
      if (sLayer[s] && (i + tick) & 1) continue; // who sits inside is not seen
      let X = sLoc[q] * fat,
        Y = sLoc[q + 1] * M[o + 13],
        Z = sLoc[q + 2] * fat;
      if (!quiet && !sLayer[s] && s % 61 === 0 && sTone[s] >= 0 && sTone[s] < 9) {
        // a few never sit still: they crawl to and fro over the others
        X += sLoc[q + 3] * 0.35;
        Y += 1.7 * sin(clk * 0.8 + s) - 0.6;
        Z += sLoc[q + 5] * 0.35;
      }
      let x = M[o] + M[o + 3] * X + M[o + 6] * Y + M[o + 9] * Z,
        y = M[o + 1] + M[o + 4] * X + M[o + 7] * Y + M[o + 10] * Z - 0.6,
        z = M[o + 2] + M[o + 5] * X + M[o + 8] * Y + M[o + 11] * Z - y * M[o + 14];
      if (y < 0) y = 0;
      gSize[i] += (1 - gSize[i]) * 0.3;
      let k = 0.3 + sd[i] * 0.35;
      if (gTime[i] < 0.6) {
        gTime[i] += dt;
        k *= 0.12 + gTime[i] * 1.45;
      }
      const ox = (x - px[i]) * k,
        oy = (y - py[i]) * k,
        oz = (z - pz[i]) * k;
      px[i] += ox;
      py[i] += oy;
      pz[i] += oz;
      vx[i] = ox * inv;
      vy[i] = oy * inv;
      vz[i] = oz * inv;
      ph[i] += dt * (2 + sd[i] * 5);
      if ((i + tick) & 1) {
        const nx = sLoc[q + 3],
          ny = sLoc[q + 4],
          nz = sLoc[q + 5],
          ax = sLoc[q + 6],
          ay = sLoc[q + 7],
          az = sLoc[q + 8];
        turnSoldier(
          i,
          M[o + 3] * nx + M[o + 6] * ny + M[o + 9] * nz,
          M[o + 4] * nx + M[o + 7] * ny + M[o + 10] * nz,
          M[o + 5] * nx + M[o + 8] * ny + M[o + 11] * nz,
          M[o + 3] * ax + M[o + 6] * ay + M[o + 9] * az,
          M[o + 4] * ax + M[o + 7] * ay + M[o + 10] * az,
          M[o + 5] * ax + M[o + 8] * ay + M[o + 11] * az,
          0.45,
        );
        // the body is painted with the soldiers: the side away from the sun is drawn with more ink
        const lit =
          (M[o + 3] * nx + M[o + 6] * ny + M[o + 9] * nz) * sunX +
          (M[o + 4] * nx + M[o + 7] * ny + M[o + 10] * nz) * sunY +
          (M[o + 5] * nx + M[o + 8] * ny + M[o + 11] * nz) * sunZ;
        // … and dark places (hair, belt) take more, light ones (the face) less
        const tone = sTone[s];
        aw[i] += ((sLayer[s] ? 1.2 : tone < 0 ? -0.4 : clamp((0.6 - lit) * 2 - 0.4, -0.4, 1.2) + (tone > 8 ? 0 : (tone - 0.5) * 0.7)) - aw[i]) * 0.2;
      }
    } else if (mode === COME) comeStep(i, s, dt, kO);
    else if (mode === CLIMB) climbStep(i, s, dt);
    else {
      loose++;
      flyStep(i, s, mode, dt, lim);
    }
  }
  for (let s = 0; s < top; s++)
    if (sWho[s] === -2) {
      sWho[s] = -1;
      sEmpty[s] = clk;
    }
  bodyLoose = loose;
}
// looks along n, head towards a (both of length 1), as the drawing wants it: a turn about the vertical and a lean
function turnSoldier(i, nx, ny, nz, ax, ay, az, k) {
  const w = ny / max(1 + ay, 0.05);
  ux[i] += (nx - ax * w - ux[i]) * k;
  uz[i] += (nz - az * w - uz[i]) * k;
  const s = sqrt(ax * ax + az * az),
    f = s > 0.02 ? Math.acos(ay < -1 ? -1 : ay > 1 ? 1 : ay) / s : 1;
  leanX[i] += (ax * f - leanX[i]) * k;
  leanZ[i] += (az * f - leanZ[i]) * k;
}
// running to the giant: in curved streams like the arms of a whirl, over the heads of the others and over walls
function comeStep(i, s, dt, kO) {
  gTime[i] += dt;
  if (aw[i] < 1) aw[i] = min(1, aw[i] + dt * 3);
  const b = sBone[s],
    g = giantNo[sGiant[s]];
  if (!g) return freeSoldier(i);
  const B = g.bones[b - g.bone0],
    direct = g.K.direct || B.extra;
  let gx, gz;
  if (direct) {
    const o = b * 16,
      q = s * 9;
    gx = boneM[o] + boneM[o + 3] * sLoc[q] + boneM[o + 6] * sLoc[q + 1] + boneM[o + 9] * sLoc[q + 2];
    gz = boneM[o + 2] + boneM[o + 5] * sLoc[q] + boneM[o + 8] * sLoc[q + 1] + boneM[o + 11] * sLoc[q + 2];
  } else {
    let r = b;
    for (;;) {
      const u = g.bones[r - g.bone0],
        n = sSide[s] && u.up2 !== undefined ? u.up2 : u.up;
      if (n === undefined || n < 0) break;
      r = g.bone0 + n;
    }
    gx = boneM[r * 16] + sin(sPhi[s]) * 1.2;
    gz = boneM[r * 16 + 2] + cos(sPhi[s]) * 1.2;
  }
  const x = gx - px[i],
    z = gz - pz[i],
    d = sqrt(x * x + z * z) + 0.01;
  if (gTime[i] < 0) {
    // he has heard the call: turns round and trembles
    ux[i] += (x / d - ux[i]) * kO * 0.6;
    uz[i] += (z / d - uz[i]) * kO * 0.6;
    leanX[i] = sin(clk * 40 + sd[i] * 90) * 0.05;
    return;
  }
  if (d < (direct ? 1.8 : 1)) {
    gMode[i] = direct ? SEAT : CLIMB;
    gTime[i] = 0;
    return;
  }
  const v = (g.K.rush || 1) * (g.quick || 1) * (7.5 + min(9, d * 0.32)) * (0.85 + sd[i] * 0.35);
  if ((i + tick) % 3 === 0) {
    const whirl = d > 6 ? sin(5 * atan2(z, x) + Math.log(d) * 4.4 + g.no) * min(0.85, d * 0.05) + 0.22 : 0,
      wx = (x / d) * v - (z / d) * v * whirl,
      wz = (z / d) * v + (x / d) * v * whirl;
    vx[i] += (wx - vx[i]) * 0.4;
    vz[i] += (wz - vz[i]) * 0.4;
  }
  px[i] = clamp(px[i] + vx[i] * dt, -HALF + 0.8, HALF - 0.8);
  pz[i] = clamp(pz[i] + vz[i] * dt, -HALF + 0.8, HALF - 0.8);
  const c = clampCell(px[i], pz[i]),
    ground = solid[c] === 1 ? floorAt(px[i], pz[i]) : cnt[c] > 2 ? 0.75 : 0;
  ph[i] += v * dt * 2.6;
  py[i] += (ground + abs(sin(ph[i] * 0.5)) * 0.3 - py[i]) * 0.25;
  vy[i] = 0;
  ux[i] += (vx[i] / v - ux[i]) * 0.3;
  uz[i] += (vz[i] / v - uz[i]) * 0.3;
  leanX[i] += ((vx[i] / v) * 0.4 - leanX[i]) * 0.2;
  leanZ[i] += ((vz[i] / v) * 0.4 - leanZ[i]) * 0.2;
}
// up along the bones, hand over hand, with the face to the body
function climbStep(i, s, dt) {
  const g = giantNo[sGiant[s]];
  if (!g) return letGo(i, 0, 0, 0, false);
  const side = sSide[s],
    end = sWay[s];
  let t = (gTime[i] += dt * (g.K.climb || 8.5) * (g.quick || 1) * max(1, g.S) * (0.75 + sd[i] * 0.6)),
    k = sBone[s] - g.bone0;
  if (t >= end) {
    gMode[i] = SEAT;
    gTime[i] = 0;
    return;
  }
  while (t < g.bones[k].off[side]) k = side && g.bones[k].up2 !== undefined ? g.bones[k].up2 : g.bones[k].up;
  const B = g.bones[k],
    o = (g.bone0 + k) * 16,
    y = clamp((t - B.off[side]) / B.len, 0, 1),
    f = y * (BK - 1),
    j = min(BK - 2, f | 0),
    r = (g.bone0 + k) * BK * 3 + j * 3,
    M = boneM,
    fat = max(0.8, M[o + 12]),
    phi = sPhi[s] + sin(t * 0.7 + sd[i] * 50) * 0.35,
    S = sin(phi),
    C = cos(phi),
    X = (lerp(boneR[r], boneR[r + 3], f - j) * fat + 0.3) * S,
    Z = (lerp(boneR[r + 1], boneR[r + 4], f - j) * fat + 0.3) * C + lerp(boneR[r + 2], boneR[r + 5], f - j) * fat,
    Y = y * B.len * M[o + 13],
    q = min(0.4, 0.05 + gTime[i] * 0.1),
    ox = (M[o] + M[o + 3] * X + M[o + 6] * Y + M[o + 9] * Z - px[i]) * q,
    h = max(0, M[o + 1] + M[o + 4] * X + M[o + 7] * Y + M[o + 10] * Z - 0.6),
    oy = (h - py[i]) * q,
    oz = (M[o + 2] + M[o + 5] * X + M[o + 8] * Y + M[o + 11] * Z - h * M[o + 14] - pz[i]) * q;
  px[i] += ox;
  py[i] += oy;
  pz[i] += oz;
  vx[i] = ox / dt;
  vy[i] = oy / dt;
  vz[i] = oz / dt;
  ph[i] += dt * 15;
  gSize[i] = 1;
  if ((i + tick) & 1) {
    const nx = -(M[o + 3] * S + M[o + 9] * C),
      ny = -(M[o + 4] * S + M[o + 10] * C),
      nz = -(M[o + 5] * S + M[o + 11] * C);
    turnSoldier(i, nx, ny, nz, M[o + 6], M[o + 7], M[o + 8], 0.4);
  }
}
// through the air, head over heels; down on the ground; up again
function flyStep(i, s, mode, dt, lim) {
  gSize[i] = min(1, gSize[i] + dt * 3);
  let m = sqrt(leanX[i] * leanX[i] + leanZ[i] * leanZ[i]) + 1e-4;
  const cx = leanX[i] / m,
    cz = leanZ[i] / m;
  if (mode === TUMBLE) {
    vy[i] -= 24 * dt;
    px[i] = clamp(px[i] + vx[i] * dt, -lim, lim);
    pz[i] = clamp(pz[i] + vz[i] * dt, -lim, lim);
    py[i] += vy[i] * dt;
    m += dt * (4 + sd[i] * 9);
    if (py[i] <= 0) {
      py[i] = 0;
      const hard = -vy[i];
      if (hard > 13 && R() < 0.3 + (hard - 13) * 0.03) {
        if (s >= 0) sWho[s] = -1;
        die(i, vx[i] * 0.6, vz[i] * 0.6, 4);
        return;
      }
      if (hard > 5) {
        vy[i] = hard * 0.28;
        vx[i] *= 0.62;
        vz[i] *= 0.62;
        if (hard > 9 && R() < 0.1) puff(px[i], 0.3, pz[i], 0, 0.8, 0, 0.8, 0.6, 0.5, 0.42, 0.34, 0.25);
      } else {
        gMode[i] = LIE;
        gTime[i] = rr(0.25, 1.1);
        m %= TAU;
      }
    }
  } else {
    gTime[i] -= dt;
    if (triumph.lie > 0) gTime[i] = max(gTime[i], 0.05 + 0.9 * sd[i]); // whoever it was built of lies still for a moment (giants/triumph.js)
    vx[i] *= 0.88;
    vz[i] *= 0.88;
    px[i] += vx[i] * dt;
    pz[i] += vz[i] * dt;
    const down = m < PI ? PI / 2 : PI * 1.5,
      up = m < PI ? 0 : TAU;
    if (gTime[i] > 0) m += (down - m) * 0.25;
    else m += (up - m) * 0.12;
    const o = nearOb[clampCell(px[i], pz[i])];
    if (o >= 0) push(i, o);
    if (gTime[i] < -0.3) {
      const g = s >= 0 ? giantNo[sGiant[s]] : null;
      if (g && g.alive && !g.fall) {
        gMode[i] = COME;
        gTime[i] = 0;
        leanX[i] = leanZ[i] = 0;
      } else freeSoldier(i);
      return;
    }
  }
  leanX[i] = cx * m;
  leanZ[i] = cz * m;
}
function freeSoldier(i) {
  if (gSlot[i] >= 0 && sWho[gSlot[i]] === i) sWho[gSlot[i]] = -1;
  gSlot[i] = -1;
  st[i] = 1;
  aw[i] = 1;
  vx[i] = vz[i] = vy[i] = 0;
  py[i] = 0;
  leanX[i] = leanZ[i] = 0;
}

// ── the end: it loses its hold and topples. As the body meets the ground it bursts into the soldiers it was made of.
function fellGiant(g, dir) {
  if (g.fall) return;
  g.alive = false;
  g.hp = 0;
  g.mode = 'fall';
  g.mt = 0;
  g.soft = 2;
  if (g.K.fall) return g.K.fall(g);
  // away from the hero, or where it was already leaning
  const a = dir ?? g.a + (R() < 0.5 ? 0.5 : -0.5),
    tall = (g.tall || 17) * g.S;
  g.fall = { dx: sin(a), dz: cos(a), x: g.x - sin(a) * 1.5, z: g.z - cos(a) * 1.5, ang: 0, w: 0.05, tall, down: 0 };
  // how long will it take? it starts slowly, like a tree
  let t = 0;
  for (let q = 0, w = g.fall.w; q < 1.38; t += 0.02) q += (w += tipAcc(q, tall) * 0.02) * 0.02;
  warnLane(g.x, g.z, a, tall + 1, 4.6 * g.S, t);
  snd.gong(0.5);
}
const tipAcc = (ang, tall) => (sin(ang) + 0.05) * (29 / tall);
function stepFall(g, dt) {
  const f = g.fall;
  f.w += tipAcc(f.ang, f.tall) * dt;
  f.ang = min(PI / 2, f.ang + f.w * dt);
  tipBody(g, f.x, f.z, f.dx, f.dz, f.ang);
  const down = f.ang > 1.38;
  if (down && !f.down) {
    f.down = 0.0001;
    // the lane where it lands
    const a = atan2(f.dx, f.dz),
      hxz = (hero.x - f.x) * f.dx + (hero.z - f.z) * f.dz,
      off = abs((hero.x - f.x) * f.dz - (hero.z - f.z) * f.dx);
    if (hxz > -1 && hxz < f.tall + 1 && off < 4.4 * g.S) strikeHero(34, f.x + f.dx * hxz, f.z + f.dz * hxz, 6);
    for (let k = 2; k < f.tall; k += 2.4) {
      const x = f.x + f.dx * k,
        z = f.z + f.dz * k;
      pound(x, z, 3.6 * g.S, 0, 0.3);
      topple(x, z, 7 * g.S, 1.2);
    }
    weigh(4);
    snd.boom(9, g.x);
    snd.gong(0.45);
    emit('giantfall', g);
    // reward: jade out of the breaking body
    for (let k = 0; k < 18; k++) {
      const q = R() * f.tall;
      gems.push({ x: f.x + f.dx * q, z: f.z + f.dz * q, y: 1, v: max(2, need * 0.09), s: 2, g: 0, vx: rr(-8, 8), vz: rr(-8, 8), t: 0 });
    }
  }
  // whoever touches the ground lets go; soon after the blow everybody does
  if (f.down) f.down += dt;
  let left = 0;
  for (let i = 0; i < nA; i++) {
    if (st[i] !== 2 || dead[i]) continue;
    const s = gSlot[i];
    if (s < 0 || sGiant[s] !== g.no) continue;
    const m = gMode[i];
    if (m === COME) {
      freeSoldier(i);
      continue;
    }
    if (m >= TUMBLE) {
      sWho[s] = -1;
      gSlot[i] = -1;
      continue;
    }
    left++;
    const low = py[i] < 0.35 && f.ang > 0.5;
    if (low || (f.down && R() < 0.05 + f.down * 0.9)) {
      const ox = (px[i] - f.x) * f.dz - (pz[i] - f.z) * f.dx, // to which side of the lane
        side = ox * 0.9 + rr(-3, 3),
        hard = f.w * hypot(px[i] - f.x, pz[i] - f.z);
      g.lost++;
      if (R() < min(0.45, hard * 0.02)) {
        sWho[s] = -1;
        die(i, vx[i] * 0.4 + f.dz * side * 1.5, vz[i] * 0.4 - f.dx * side * 1.5, 6);
      } else
        letGo(
          i,
          vx[i] * 0.45 + f.dz * side * 1.4 + f.dx * rr(0, 5),
          rr(3, 8) + hard * 0.18,
          vz[i] * 0.45 - f.dx * side * 1.4 + f.dz * rr(0, 5),
          false,
        );
    }
  }
  if (f.down && !left) g.gone = true;
}

// lets everybody go who sits on a bone. push(i): [vx, vy, vz]
function freeBone(g, b, kill, push) {
  for (let i = 0; i < nA; i++) {
    const s = gSlot[i];
    if (st[i] !== 2 || s < 0 || dead[i] || sBone[s] !== g.bone0 + b) continue;
    if (gMode[i] >= TUMBLE) {
      sWho[s] = -1;
      gSlot[i] = -1;
      continue;
    }
    const v = push(i);
    g.lost++;
    if (R() < kill) {
      sWho[s] = -1;
      die(i, v[0], v[2], v[1]);
    } else letGo(i, v[0], v[1], v[2], false);
  }
}
// The body touches the hero: it pushes him aside, and that costs nothing. Only a blow that was shown in red takes health. The dash goes through.
function touchHero(x, z, r) {
  const dx = hero.x - x,
    dz = hero.z - z,
    d = hypot(dx, dz) + 0.01;
  if (d > r || hero.dash > 0 || !hero.alive) return false;
  const q = min((r - d) * 0.5, 0.35);
  hero.x += (dx / d) * q;
  hero.z += (dz / d) * q;
  return true;
}

// the end of one that does not topple: everybody lets go. push(i): [vx, vy, vz]; kill: how many of them stay broken
function burstBody(g, push, kill = 0.35) {
  if (g.gone) return;
  g.gone = true;
  if (!g.act?.more) emit('giantfall', g); // the Emperor's toys are no giants of their own (giants/toys.js)
  snd.boom(9, g.x);
  snd.gong(0.45);
  weigh(4);
  let n = 0;
  for (let i = 0; i < nA; i++) {
    const s = gSlot[i];
    if (st[i] !== 2 || s < 0 || dead[i] || sGiant[s] !== g.no) continue;
    if (gMode[i] === COME) {
      freeSoldier(i);
      continue;
    }
    const v = push(i);
    if (gems.length < 430 && n++ % 160 === 0) gems.push({ x: px[i], z: pz[i], y: 1, v: max(2, need * 0.09), s: 2, g: 0, vx: v[0], vz: v[2], t: 0 });
    if (gMode[i] !== TUMBLE && R() < kill) {
      sWho[s] = -1;
      die(i, v[0], v[2], v[1]);
    } else letGo(i, v[0], v[1], v[2], false);
  }
}
// throws soldiers from some of its bones at places [[x, z], …]: every place gets a red ring, `each` soldiers and a blow. They climb back later.
function hurl(g, bones, places, each, T, r, dmg) {
  const who = [];
  for (let s = g.slot0; s < g.extra0; s++) {
    const i = sWho[s];
    if (i >= 0 && i < nA && gMode[i] === SEAT && bones.includes(sBone[s] - g.bone0)) who.push(i);
  }
  for (const [x, z] of places) {
    warnRing(x, z, r, T, () => {
      pound(x, z, r, dmg, 0.35);
      snd.boom(3.5, x);
    });
    for (let k = 0; k < each && who.length; k++) {
      const i = who.splice((R() * who.length) | 0, 1)[0],
        a = R() * TAU,
        q = sqrt(R()) * r * 0.8,
        t = T + rr(-0.08, 0.05);
      letGo(i, (x + cos(a) * q - px[i]) / t, -py[i] / t + 12 * t, (z + sin(a) * q - pz[i]) / t, true);
    }
  }
}
// how long it waits before the next attack: the fewer rings are left, the shorter
const wrath = (g, a, b) => rr(a, b) * (0.55 + (0.45 * g.hold) / g.hold0) * (g.phases > 2 && g.phase > 1 ? 0.85 : 1); // a great one from his second heart on
// ── a ring closed: whoever has a foot inside loses his hold
on('ring', (d) => {
  if (!d || !d.poly) return;
  if (d.soft && (!d.from || d.by === 'debut' || d.by === 'again')) return; // only what his hand drew, and what follows from it: no weapon, no show of a new card
  for (const g of giants) {
    if (!g.alive || g.mode === 'rise' || clk < (g.rung || 0)) continue;
    // what the player saw inside counts, the blow comes when the fire has run round
    const what = g.K.caught(g, d);
    if (!what) {
      if (g.phases) tooLate(g, d);
      continue;
    }
    g.rung = clk + (d.dur || 0) + 1; // two rings at once count as one
    if (g.phases && !what.core) shockGiant(g);
    setT('giant', (d.dur || 0) + 0.06, () => g.alive && g.K.ringed(g, what, d));
  }
});
// What to do about it stands on the ground: a bold running circle round every foot that can be ringed now. In front of it as many small
// circles as rings are still needed.
on('lights', () => {
  if (typeof sign !== 'function') return;
  for (const g of giants) {
    // the ring just closed (shockGiant): his circle draws itself together, twice
    if (g.shut) {
      const [x, z, r, t] = g.shut;
      g.shut[3] += 1 / 60;
      for (const d of [0, 0.18]) {
        const q = clamp((t - d) / 0.42, 0, 1),
          R1 = r * (1.15 - q);
        if (t > d && q < 1) (sign(x, z, R1, R1, 0, 1, 1, 4), sign(x, z, R1 + 0.5, R1 + 0.5, 0, 1, 1, 4));
      }
      if (t > 0.65) g.shut = null;
    }
    if (!g.alive || !g.marks.length || (g.room && !g.sighed)) continue;
    const near1 = g.marks.reduce((a, b) => (hypot(a[0] - hero.x, a[1] - hero.z) < hypot(b[0] - hero.x, b[1] - hero.z) ? a : b)),
      beat = 0.5 + 0.5 * sin(clk * 5);
    for (const m of g.marks) {
      const [x, z, r] = m;
      if (hypot(x - hero.x, z - hero.z) > 45) continue;
      sign(x, z, r + 0.25 * beat, r + 0.25 * beat, 0, m === near1 ? 0.75 + 0.25 * beat : 0.45, 1, 4);
      if (m !== near1) continue;
      // his circle is not like the others on the ground: a second line round it, and his heart burns in the middle (giants/giant-heart.js)
      if (g.phases) sign(x, z, r + 0.75 + 0.25 * beat, r + 0.75 + 0.25 * beat, 0, 0.5 + 0.3 * beat, 1, 4);
      if (!g.phases)
        for (let k = 0; k < g.hold; k++) {
          const a = (k - (g.hold - 1) / 2) * 0.36;
          sign(x + sin(a) * (r + 1.7 * g.S), z + cos(a) * (r + 1.7 * g.S), 0.62 * g.S, 0.62 * g.S, 0, 1, 1, 7);
        }
    }
  }
});
on('step', stepBodies, -5);
on('reset', () => {
  giants = [];
  giantNo.length = 0;
  slotTop = boneTop = 0;
  bodyLoose = 0;
  giantLean.x = giantLean.z = giantTilt = giantSee = 0; // else the camera of the next night starts beside the hero
});

// A pose is a list of numbers that swing towards where they should be, like something heavy on a spring.
class Pose {
  constructor(v) {
    this.x = v.slice();
    this.v = v.map(() => 0);
    this.to = v.slice();
  }
  step(dt, k = 60, c = 13) {
    for (let j = 0; j < this.x.length; j++) {
      this.v[j] += ((this.to[j] - this.x[j]) * k - this.v[j] * c) * dt;
      this.x[j] += this.v[j] * dt;
    }
  }
}
