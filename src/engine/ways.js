// ───────── ways round what stands there: the hero glides along it, and an arrow points where one can really run
// Whoever holds a key straight against a wall stands still, and does not know why. So after a tenth of a second he follows the wall by himself, on the side
// that is shorter, until the way he wants is free. If there is no way within 45 m he stays where he is.
const gliding = { on: false, held: 0, side: 1, turn: 0, ix: 0, iz: 0, since: 9 };
let glideNear = null; // the obstacles round him, for as long as he glides
// a step as he really makes it: the walls push him back out (againstWalls, engine/step.js). Null if he hardly gets ahead that way
function glideTry(x, z, dx, dz, s) {
  let X = x + dx * s,
    Z = z + dz * s;
  for (const b of glideNear.boxes) {
    const p = X - b[0],
      q = Z - b[1],
      w = b[2] + 0.6 - abs(p),
      d = b[3] + 0.6 - abs(q);
    if (w <= 0 || d <= 0) continue;
    if (w < d) X += p < 0 ? -w : w;
    else Z += q < 0 ? -d : d;
  }
  for (const b of glideNear.pillars) {
    const p = X - b[0],
      q = Z - b[1],
      l = hypot(p, q) + 0.001,
      r = b[2] + 0.6;
    if (l < r) ((X = b[0] + (p / l) * r), (Z = b[1] + (q / l) * r));
  }
  if (abs(X) > HALF - 1.5 || abs(Z) > HALF - 1.5) return null;
  return (X - x) * dx + (Z - z) * dz > s * 0.85 ? [X, Z] : null;
}
// one step of length s with a hand on the wall: `turn` is how far he has turned away from the way he wants. Null if there is no room at all
function glideWay(x, z, ix, iz, side, turn, s) {
  for (let k = 0, a = max(0, turn - 1.2); k < 16; k++, a += 0.2) {
    const c = cos(a),
      q = sin(a) * side,
      dx = ix * c - iz * q,
      dz = iz * c + ix * q,
      to = glideTry(x, z, dx, dz, s);
    if (to) return { x: to[0], z: to[1], dx, dz, turn: a };
  }
  return null;
}
// how many metres until he is past it on this side. The first two in steps as short as his own: a long one would jump over the corner he stands at
function glideLong(h, ix, iz, side) {
  let x = h.x,
    z = h.z,
    turn = 0;
  for (let m = 0; m < 45;) {
    const s = m < 2 ? 0.13 : 0.5,
      w = glideWay(x, z, ix, iz, side, turn, s);
    if (!w) break;
    ({ x, z, turn } = w);
    m += s;
    if (turn === 0 && (x - h.x) * ix + (z - h.z) * iz > 1.2) return m;
  }
  return 1e9;
}
// after he has moved and been kept out of the walls (engine/step.js): h.px, h.pz is where he was
function glide(h, ix, iz, dt) {
  const g = gliding,
    l = hypot(ix, iz),
    v = hypot(h.vx, h.vz);
  g.since += dt;
  if (l < 0.3 || v < 1 || h.dash > 0 || h.thrown > 0 || h.down > 0) return void ((g.on = false), (g.held = 0));
  ix /= l;
  iz /= l;
  if (g.on && ix * g.ix + iz * g.iz < 0.8) ((g.on = false), (g.held = 0)); // he wants something else
  if (!g.on) {
    const gone = (h.x - h.px) * ix + (h.z - h.pz) * iz,
      free = (h.vx * ix + h.vz * iz) * dt;
    g.held = free > 0.01 && gone < free * 0.25 ? g.held + dt : 0;
    if (g.held < 0.1) return;
    const close = (b) => abs(b[0] - h.x) < 48 && abs(b[1] - h.z) < 48;
    glideNear = { boxes: boxes.filter(close), pillars: pillars.filter(close) };
    // the shorter side; if he has just come along here, only if it is much shorter than the one he took, or he would run to and fro
    const was = g.since < 1 ? 1.5 : 1,
      a = glideLong(h, ix, iz, g.side),
      b = glideLong(h, ix, iz, -g.side);
    if (min(a, b) > 1e8) return void (g.held = -0.5); // no way: asked again in half a second
    if (b * was < a) g.side = -g.side;
    Object.assign(g, { on: true, turn: 0, ix, iz });
  }
  const w = glideWay(h.px, h.pz, ix, iz, g.side, g.turn, v * dt);
  g.since = 0;
  if (!w) return void ((g.on = false), (g.held = 0));
  g.turn = w.turn;
  if (w.turn === 0) return void ((g.on = false), (g.held = 0)); // the way is free
  h.x = w.x;
  h.z = w.z;
  h.ux += (w.dx - h.ux) * 0.3; // he looks where he runs
  h.uz += (w.dz - h.uz) * 0.3;
}

// Where he has to run first to get to (x, z): the farthest point of the way, `far` metres at most, with nothing between it and him; or (x, z) itself.
// The army knows the way to him from everywhere (D: how long, fx fz: where to, soldiers/army.js); this walks it backwards from the goal
const cellOf = (x, z) => clamp((z + HALF) | 0, 1, GW - 2) * GW + clamp((x + HALF) | 0, 1, GW - 2);
function nothingBetween(x, z) {
  const dx = x - hero.x,
    dz = z - hero.z,
    n = Math.ceil(hypot(dx, dz) * 2);
  for (let k = 2; k < n; k++) if (solid[cellOf(hero.x + (dx * k) / n, hero.z + (dz * k) / n)]) return false;
  return true;
}
function wayTo(x, z, far = 16) {
  let c = cellOf(x, z);
  if (D[c] > 9e4) {
    // the goal itself stands in something: the best place beside it, on the nearest ring that has one
    const gx = x,
      gz = z;
    let best = 9e4;
    for (let r = 3; r < 16 && best >= 9e4; r += 3)
      for (let a = 0; a < 16; a++) {
        const X = gx + sin((a * TAU) / 16) * r,
          Z = gz + cos((a * TAU) / 16) * r,
          q = cellOf(X, Z);
        if (D[q] < best) [best, c, x, z] = [D[q], q, X, Z];
      }
    if (best >= 9e4) return [x, z];
  }
  if (nothingBetween(x, z)) return [x, z];
  for (let n = 0; n < 500 && D[c] > 3; n++) {
    x += fx[c] * 0.8;
    z += fz[c] * 0.8;
    c = cellOf(x, z);
    if (D[c] > 9e4 || (D[c] < far && nothingBetween(x, z))) break;
  }
  return [x, z];
}
