// ───────── the view turns by itself, so that nothing large stands between the camera and the hero (camera() in look/draw.js uses it)
//   turn.yaw, turn.up    how far the view is turned and lifted now (radians)     turn.want, turn.wantUp   where it is going
//   turn.hid             0 to 1: how much of him is hidden in spite of it; then he is painted as a flat red shape (look/draw.js)
//   turned(x, z)         a way in the picture (x to the right, z down) as a way on the ground, in turned.x and turned.z
//   inFrame(x, z)        the other way round, in inFrame.x and inFrame.z       upView(m)  the ground m metres above the middle of the picture
//   nearView(x, z, a, b) is this place within a metres to the side and b metres up or down from the middle of the picture?
// Ten times a second it looks along the way he will probably take in the next second and a half: how long would something hide him (`tall`, places/place.js)?
// Only when that is long enough does it look for the smallest turn that shows him, and keeps it until it hides him too, or until he has been free for a while.
const TURN = {
  lift: 0.36, // 21 degrees steeper: from there one looks over most roofs. It is what helps most, and it changes no direction
  most: 0.55, // 32 degrees to the side: only when that shows clearly more. Farther round shows hardly more
  giant: 0.33, // a giant shows himself to the usual view
  step: 0.11, // between two sides that it tries
  ahead: 0.25, // seconds between two points of his way
  round: 0.5, // what a point near him counts, against one on his way
  long: 1.5, // so many points have to be hidden before it does anything
  gain: 1.2, // and so many fewer must be hidden afterwards, and besides that comes the price:
  yawPrice: 3.5, // for a turn, points for a radian
  upPrice: 0.3, // for the lift
  home: 5, // so many seconds he has to be free before the view goes home
  back: 6, // so long it does not turn to the other side
  fast: 0.5, // 29 degrees a second at most
  soft: 0.8, // radians a second for a second: how gently it begins and ends
  slow: 0.25, // the most while he draws the end of a ring or dashes, and on the way home
  fastUp: 0.35, // the most for the lift
};
const turn = {
  yaw: 0,
  v: 0,
  up: 0,
  upV: 0,
  want: 0,
  wantUp: 0,
  hid: 0,
  free: 0,
  side: 0,
  sideT: 9,
  hidFor: 0,
  bend: 0,
  last: 0,
  closing: false,
  home: true,
};
const POINTS = 7, // points of his way, the first is where he is; after them come the points round him
  ROUND = 16,
  wayX = new Float32Array(POINTS + ROUND),
  wayZ = new Float32Array(POINTS + ROUND),
  wayN = new Float32Array(POINTS + ROUND).fill(1); // how much each counts

function turned(x, z, yaw = cam.yaw) {
  const c = cos(yaw),
    s = sin(yaw);
  turned.x = x * c + z * s;
  turned.z = z * c - x * s;
}
function inFrame(x, z, yaw = cam.yaw) {
  const c = cos(yaw),
    s = sin(yaw);
  inFrame.x = x * c - z * s;
  inFrame.z = x * s + z * c;
}
function upView(m) {
  upView.x = cam.x - sin(cam.yaw) * m;
  upView.z = cam.z - cos(cam.yaw) * m;
}
function nearView(x, z, a, b) {
  inFrame(x - cam.x, z - cam.z);
  return abs(inFrame.x) < a && abs(inFrame.z) < b;
}

// Does something stand before the point (x, y, z) for an eye in the direction dx, dz (length 1) that lies `rise` metres higher for every metre?
function covered(x, y, z, dx, dz, rise) {
  const n = GW * TALL;
  for (let r = 0.5; ; r += 0.4) {
    const h = y + r * rise;
    if (h >= tallTop) return false;
    const p = floor((x + dx * r + HALF) * TALL),
      q = floor((z + dz * r + HALF) * TALL);
    if (p < 0 || q < 0 || p >= n || q >= n) return false;
    const o = q * n + p;
    if (tall[o] > h && tallFrom[o] < h) return true;
  }
}
// His way in the next second and a half: on in the bend that he runs just now, until a wall stops him
function wayAhead() {
  const h = hero,
    v = hypot(h.vx, h.vz);
  let x = h.x,
    z = h.z,
    a = atan2(h.vx, h.vz);
  for (let k = 0; k < POINTS; k++) {
    wayX[k] = x;
    wayZ[k] = z;
    if (v < 1) continue;
    a += clamp(turn.bend, -1.6, 1.6) * TURN.ahead;
    const X = x + sin(a) * v * TURN.ahead,
      Z = z + cos(a) * v * TURN.ahead;
    if (abs(X) < HALF - 1 && abs(Z) < HALF - 1 && solid[clampCell(X, Z)] !== 1) ((x = X), (z = Z));
  }
  // nobody knows what he will do next: the ground round him counts a little, more where he is going
  const f = atan2(h.vx, h.vz);
  for (let k = 0; k < ROUND; k++) {
    const b = (k * TAU) / 8 + (k > 7 ? PI / 8 : 0),
      r = k > 7 ? 9 : 5,
      o = POINTS + k;
    wayX[o] = h.x + sin(b) * r;
    wayZ[o] = h.z + cos(b) * r;
    wayN[o] =
      abs(wayX[o]) < HALF - 1 && abs(wayZ[o]) < HALF - 1 && !solid[clampCell(wayX[o], wayZ[o])]
        ? TURN.round * (v < 1 ? 0.5 : 0.65 + 0.35 * cos(b - f))
        : 0;
  }
}
// So many points of his way are hidden in this view; his feet count a little too. near: how close to being hidden is bad enough already (metres)
function hiddenIn(yaw, up, near = 0) {
  const p = min(1.35, 0.98 - giantTilt - camTip + up),
    // from him to the eye. The middle of the picture goes along with him, so this holds for his whole way
    ex = cam.x - hero.x + cam.D * cos(p) * sin(yaw),
    ez = cam.z - hero.z + cam.D * cos(p) * cos(yaw),
    l = hypot(ex, ez),
    dx = ex / l,
    dz = ez / l,
    rise = (cam.D * sin(p) - 0.6) / l;
  let n = 0;
  for (let k = 0; k < POINTS + ROUND; k++) {
    if (!wayN[k]) continue;
    if (covered(wayX[k] + dx * near, 1.4, wayZ[k] + dz * near, dx, dz, rise)) n += wayN[k];
    else if (k < POINTS && !near && covered(wayX[k], 0.3, wayZ[k], dx, dz, rise)) n += 0.2;
  }
  return n;
}
// is he about to run over his own line?
function endOfRing() {
  const p = line.pts,
    n = p.length;
  for (let k = 0; k < n && p[n - 1][3] - p[k][3] > 9; k += 4) if (hypot(p[k][0] - hero.x, p[k][1] - hero.z) < 5) return true;
  return false;
}
// May it turn at all just now? Not in scenes, on the way to a page, or when the night is over
const mayTurn = () =>
  state === 'play' &&
  hero.alive &&
  winT < 0 &&
  !stage.on &&
  !entrance.on &&
  !ending.quiet &&
  (!camLead || camLead === lookToGiant || camLead === lookToAlso);

on('reset', () =>
  Object.assign(turn, { yaw: 0, v: 0, up: 0, upV: 0, want: 0, wantUp: 0, hid: 0, free: 0, side: 0, sideT: 9, hidFor: 0, bend: 0, home: true }),
);
on(
  'step',
  (dt) => {
    const t = turn,
      h = hero;
    // how his way bends, in radians a second
    const a = atan2(h.vx, h.vz);
    if (hypot(h.vx, h.vz) > 1.5) t.bend += ((((a - t.last + PI * 5) % TAU) - PI) / dt - t.bend) * 0.06;
    else t.bend *= 0.9;
    t.last = a;
    t.sideT += dt;
    if (!mayTurn()) {
      if (h.alive) ((t.want = t.wantUp = 0), (t.home = true));
      return;
    }
    t.hidFor = t.hid > 0.5 ? t.hidFor + dt : 0;
    if (tick % 6) return;
    t.closing = endOfRing();
    wayAhead();
    const now = hiddenIn(t.want, t.wantUp);
    if (now >= TURN.long || (t.hidFor > 0.35 && now >= 2)) {
      t.free = 0;
      findView(now);
    } else if (t.want || t.wantUp) {
      // home when he would be seen from there too, and not only just
      t.free = hiddenIn(0, 0) < 1 && hiddenIn(0, 0, 1.6) < 1 ? t.free + dt * 6 : 0;
      if (t.free > TURN.home) Object.assign(t, { want: 0, wantUp: 0, free: 0, home: true });
    }
  },
  97,
);
function findView(now) {
  const t = turn,
    most = opt('calm') ? 0 : giants.some((g) => g.alive && toHero(g) < 48) ? TURN.giant : TURN.most,
    n = floor(most / TURN.step + 1e-6),
    price = (yaw, up) => abs(yaw - t.yaw) * TURN.yawPrice + abs(yaw) * 0.4 + (up ? TURN.upPrice : 0);
  let best = now - TURN.gain + price(t.want, t.wantUp), // what a new view must be better than
    yaw = null,
    up = 0;
  for (let k = -n; k <= n; k++)
    // once it is lifted it stays so until it goes home
    for (let u = t.wantUp ? 1 : 0; u < 2; u++) {
      const y = k * TURN.step,
        l = u * TURN.lift,
        back = (y - t.yaw) * t.side < -0.05 && t.sideT < TURN.back ? 3 : 0,
        p = price(y, l) + back;
      if (p < best) {
        const q = p + hiddenIn(y, l) + 0.35 * hiddenIn(y, l, 0.8);
        if (q < best) ((best = q), (yaw = y), (up = l));
      }
    }
  if (yaw === null) return;
  if (abs(yaw - t.yaw) > 0.05) Object.assign(t, { side: Math.sign(yaw - t.yaw), sideT: 0 });
  Object.assign(t, { want: yaw, wantUp: up, home: false });
}
// One spring that never swings over, held back at its start and in its speed
function eased(x, v, to, w, fast, dt) {
  for (let left = dt; left > 1e-5; left -= 1 / 60) {
    const q = min(left, 1 / 60);
    v = clamp(v + clamp(w * w * (to - x) - 2 * w * v, -TURN.soft, TURN.soft) * q, -fast, fast);
    x += v * q;
  }
  eased.x = x;
  eased.v = v;
}
// called by camera() for every picture
function turnView(dt) {
  const t = turn,
    busy = t.home || t.closing || hero.dash > 0 || opt('calm'),
    w = t.home ? 1.2 : 2;
  eased(t.yaw, t.v, t.want, w, busy ? max(TURN.slow, abs(t.v) - TURN.soft * dt) : TURN.fast, dt);
  t.yaw = eased.x;
  t.v = eased.v;
  if (t.home && abs(t.yaw) < 2e-4 && abs(t.v) < 1e-3) t.yaw = t.v = 0;
  eased(t.up, t.upV, t.wantUp, w, TURN.fastUp, dt);
  t.up = eased.x;
  t.upV = eased.v;
}
// is he hidden in the picture as it is now? x, z: where he is drawn
function whoIsHidden(x, z, dt) {
  const l = hypot(eye[0] - x, eye[2] - z),
    dx = (eye[0] - x) / l,
    dz = (eye[2] - z) / l,
    rise = eye[1] / l,
    now = hero.alive ? (covered(x, 1.1, z, dx, dz, rise) ? 0.5 : 0) + (covered(x, 1.8, z, dx, dz, rise) ? 0.5 : 0) : 0;
  turn.hid += (now - turn.hid) * (1 - exp(-10 * dt));
}
