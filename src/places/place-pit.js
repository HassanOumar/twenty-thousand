// ───────── night 1: the Pit. Its boxes and pillars are in places/place.js; these are the things that lie between them, at the ends of the walls.
// They touch the side of a wall: a narrow gap between a wall and a thing would only catch people.
// [x, z, radius, height, kind, where it looks]; the picture of each kind is in places/scenery-pit.js
places.pit.finds = [
  [-15.8, -17.4, 1.3, 2, 'chariot', 0.3],
  [-20.3, -30.2, 0.75, 2.4, 'horse', 2.6],
  [-20.4, -32, 0.75, 2.4, 'horse', 2.95],
  [40.1, -18.8, 1.3, 2, 'chariot', 2.7],
  [40.9, -5, 0.75, 2.4, 'horse', 0.3],
  [45.1, -7.2, 0.75, 2.4, 'horse', 0.05],
  [20.5, 31.3, 0.9, 1.4, 'jars', 0],
  [-40.8, 31.5, 0.8, 1, 'wheel', 0],
  [15.9, -17.2, 0.9, 1.4, 'jars', 2],
  [-32, 4.2, 0.6, 6, 'pine', 0.6],
  [32, 8, 0.6, 6, 'pine', 2.6],
  [-7.6, 40.8, 0.75, 2.4, 'horse', 1.2],
];
places.pit.pillars.push(...places.pit.finds);
// the round ends of the walls; the hill of the statue has round corners too
const pitEnds = pitWalls.flatMap(([x, z, l, h, up]) =>
  [-1, 1].map((g) => (up ? [x, z + g * (l - WALL), WALL, h, 'end'] : [x + g * (l - WALL), z, WALL, h, 'end'])),
);
// Sleeping blocks of 15 by 15 on the fields of the host, the nearest to the start wake first. Fields with a wall stay empty.
places.pit.ranks = () => {
  const o = [],
    F = place.field,
    [sx, sz] = place.start,
    n = Math.ceil(HALF / F),
    e = HALF - 1.6;
  for (let iz = -n; iz < n; iz++)
    for (let ix = -n; ix < n; ix++) {
      const mx = (ix + 0.5) * F,
        mz = (iz + 0.5) * F,
        key = hypot(mx - sx, mz - sz) * 0.62 + R() * 20;
      if (pitWalls.some((w) => abs(w[0] - mx) < 3 && abs(w[1] - mz) < 3)) continue;
      for (let r = 0; r < 15; r++)
        for (let f = 0; f < 15; f++) {
          const x = mx + (f - 7) * 0.6,
            z = mz + (r - 7) * 0.61;
          if (abs(x) > e || abs(z) > e || hypot(x - sx, z - sz) < 13) continue;
          if (abs(x) < 8.7 && z < -46.4) continue;
          if (place.pillars.some((p) => hypot(x - p[0], z - p[1]) < p[2] + 0.75)) continue;
          o.push([x, z, key + r * 0.06 + hypot(x - sx, z - sz) * 0.25, (f === 0 || f === 14) && r % 7 === 3 ? 1 : 0]);
        }
    }
  return o.sort((a, b) => a[2] - b[2]);
};

// A giant's step knocks over what stands there (event 'trample'): it no longer blocks the way, and stands again in the next night.
const pitHome = places.pit.pillars.map((p) => [p[0], p[1]]),
  pitDown = pitHome.map(() => null); // null, or { t: when it fell, a: which way }
places.pit.pillars.push(...pitEnds); // behind the others: they have no model of their own and do not fall
on('trample', (b) => {
  if (place.id !== 'pit') return;
  let fell = false;
  pitHome.forEach(([x, z], k) => {
    const dx = x - b.x,
      dz = z - b.z;
    if (pitDown[k] || dx * dx + dz * dz > (b.r + 0.6) ** 2) return;
    pitDown[k] = { t: clk, a: atan2(dx, dz) };
    place.pillars[k][0] = 9999;
    fell = true;
    for (let q = 0; q < 10; q++) chip(x + rr(-1, 1), rr(0.5, 2.5), z + rr(-1, 1), rr(-3, 3) + dx, rr(2, 6), rr(-3, 3) + dz, rr(1, 2.2), R());
    snd.play?.('crumble', { x, v: 0.8 });
  });
  if (fell) walls();
});
onArrive(() => {
  const l = places.pit.pillars,
    changed = pitDown.some((d) => d) || king.block;
  if (king.block) l.splice(l.indexOf(king.block), 1);
  king.stand();
  if (!changed) return;
  pitDown.fill(null);
  pitHome.forEach((p, k) => (l[k][0] = p[0]));
  if (place.id === 'pit') walls();
});

// ───────── the great clay Emperor at the northern end. Shortly before the last giant comes, cracks run over him and his eyes open; he leans forward,
// breaks into pieces, and his head rolls through the army towards the hero. His picture is in places/scenery-statue.js.
const KING = {
  x: 0, // the middle of his seat
  y: 1,
  z: -54,
  neck: [0, 10.35, -1.05], // where the head begins, in his own room
  size: 1.28, // of the head
  lean: 0.24, // how far the head leans back
  ball: 2.05, // the head, when it rolls
  tip: 1.35, // seconds until he breaks
  // [x, y, z, how big]: every piece is the clay nearest to its point. The first five stay where they are.
  at: [
    [-2.6, 1.2, -1, 3.4],
    [2.7, 1.4, -0.8, 3.4],
    [-2.4, 0.9, 4, 2.9],
    [2.3, 1.1, 4.1, 2.9],
    [0, 1, 3.2, 2.8],
    [0, 3.6, 2.2, 2.9],
    [-2.6, 4.2, 4, 2.7],
    [2.7, 4.1, 3.9, 2.7],
    [0.3, 5.3, -0.6, 3.1],
    [-3.9, 5.5, 0.6, 2.8],
    [3.8, 5.7, 0.4, 2.8],
    [-1.4, 7.6, -0.6, 2.9],
    [1.5, 7.2, 0, 2.9],
    [-3.6, 8.5, -1, 2.9],
    [3.6, 8.7, -1, 2.9],
    [0.2, 9.9, -1.4, 2.7],
  ],
};
const king = {
  wait: 3, // seconds from the first crack until he leans; chosen so that he breaks on a bar line of the music
  t: -9, // seconds since he began to lean; from -king.wait on he cracks, below that he sleeps
  up: true,
  crack: 0,
  parts: [], // the pieces: { x, y, z (the middle), vx, vy, vz, w (turned by), vw, ax, az (about this level axis), still }
  head: null, // the same with { a, len, gone, roll }
  stand() {
    Object.assign(king, { t: -9, up: true, over: false, crack: 0, parts: [], head: null, crown: null, block: null });
    // what the orders of the Emperor did to him (places/orders-pit.js): pulled half out of the earth, awake, broken neck, painted
    Object.assign(king, { pull: 0, awake: false, hurt: 0, paint: 0, nod: KING.lean, throws: 0, rocks: [] });
  },
  // cracks now, breaks on the next bar line that is at least 4 seconds away
  begin() {
    if (place.id !== 'pit' || king.t > -9 || !king.up) return;
    king.wait = beatIn(4, 16) - KING.tip;
    king.t = -king.wait;
    emit('statue', { at: 'cracks', wait: king.wait + KING.tip });
  },
};
const kingGround = (x, z) => (abs(x) < 8 && z < -47 ? (z < -49.5 ? 1.2 : 0.8) : 0);
on('place', () => king.stand());
on('giantrise', (g) => g.S > 1.2 && king.begin());
on('trample', (b) => {
  if (place.id !== 'pit') return;
  if (king.up && hypot(b.x - KING.x, b.z - KING.z) < b.r + 8) {
    if (dir.main) king.begin();
    else king.crack = min(0.5, king.crack + 0.12); // an earlier giant only leaves cracks
  }
  const h = king.head;
  if (h?.still && !h.gone && hypot(b.x - h.x, b.z - h.z) < b.r + KING.ball) {
    h.gone = true;
    for (let q = 0; q < 40; q++) chip(h.x + rr(-1.5, 1.5), rr(0.3, 3), h.z + rr(-1.5, 1.5), rr(-6, 6), rr(2, 8), rr(-6, 6), rr(1.4, 3.4), R());
    puff(h.x, 1, h.z, 0, 1.5, 0, 6, 1.6, 0.5, 0.42, 0.33, 0.5);
    snd.play?.('crumble', { x: h.x, v: 1 });
    place.pillars.splice(place.pillars.indexOf(king.block), 1);
    king.block = null;
    walls();
  }
});
// how far the head can roll from (x, z) in the direction a before a wall stops it
function kingLane(x, z, a, len) {
  const c = sin(a),
    s = cos(a);
  for (let l = 0; l < len; l += 0.5) {
    const X = x + c * l,
      Z = z + s * l;
    if (max(abs(X), abs(Z)) > HALF - 3) return l;
    if (l > 2) for (const b of boxes) if (abs(X - b[0]) < b[2] + KING.ball && abs(Z - b[1]) < b[3] + KING.ball && b[1] > -40) return l;
  }
  return len;
}
function kingBreaks() {
  king.up = false;
  const w = 0.3,
    vw = 0.6, // how far he has leaned, how fast
    turned = (y, z) => [KING.y + y * cos(w) - z * sin(w), KING.z + z * cos(w) + y * sin(w)],
    fly = (x, y, z, more) => {
      const [Y, Z] = turned(y, z);
      const a = rr(-0.5, 0.5);
      return {
        x,
        y: Y,
        z: Z,
        vx: x * 0.35 + rr(-1, 1),
        vy: rr(-0.5, 1.5) - z * vw * 0.4,
        vz: y * vw * 0.8 + rr(-0.6, 1.4),
        w,
        vw: vw + rr(-0.2, 0.9),
        ax: cos(a),
        az: -sin(a),
        ...more,
      };
    };
  king.parts = KING.at.map(([x, y, z, r], k) => (k < 5 ? null : fly(x, y, z, { r: r * 0.42 })));
  const [nx, ny, nz] = KING.neck,
    h = fly(nx, ny + 1.9 * KING.size, nz, { r: KING.ball });
  king.crown = fly(nx, ny + (1.9 + 2.1 * cos(KING.lean)) * KING.size, nz - 2.1 * sin(KING.lean) * KING.size, {
    r: 0.6,
    vy: 5,
    vz: 9,
    vw: 3.4,
    vx: rr(-1, 1) < 0 ? -4 : 4,
  });
  // the head: straight to where the hero is now, and a little further
  h.a = atan2(hero.x - h.x, max(8, hero.z - h.z));
  const down = (h.vy = 1.5) / 11 + Math.sqrt((h.vy / 11) ** 2 + (2 * (h.y - KING.ball)) / 11);
  h.v = max(5.5, 7 / down);
  h.vx = sin(h.a) * h.v;
  h.vz = cos(h.a) * h.v;
  const X = h.x + h.vx * down,
    Z = h.z + h.vz * down;
  h.len = kingLane(X, Z, h.a, hypot(hero.x - X, hero.z - Z) + 6);
  h.wall = h.len < hypot(hero.x - X, hero.z - Z) + 5.9;
  h.gone = false;
  h.run = 0;
  // it comes to rest with its face to the sky
  h.ax = cos(h.a);
  h.az = -sin(h.a);
  const end = h.len / KING.ball + down * 2.6 + w;
  h.last = Math.round((end + 0.62) / TAU) * TAU - 0.62;
  h.vw = (h.last - h.len / KING.ball - w) / down;
  h.vy = 1.5;
  king.head = h;
  omen({ x: X, z: Z, a: h.a, len: h.len + 1.5, hw: KING.ball + 0.3, dur: down + min(1.6, h.len / 16) });
  // the strings of his crown tear: beads for whoever collects them
  for (let k = 0; k < 26; k++)
    gems.push({ x: h.x + rr(-1.5, 1.5), z: h.z + 2, y: h.y, v: max(1, need * 0.035), s: 0.9, g: 0, vx: rr(-7, 7), vz: rr(4, 22), t: 0 }); // prettier-ignore
  emit('statue', { at: 'breaks' });
}
function kingLands(p, hit) {
  const r = p.r + 0.6;
  zone(p.x, p.z, r + 1, 60, 9, 6);
  puff(p.x, 0.6, p.z, 0, 1.2, 0, 3 + r, 1.4, 0.5, 0.42, 0.33, 0.45);
  for (let q = 0; q < 7; q++) chip(p.x + rr(-r, r), rr(0.2, 1), p.z + rr(-r, r), rr(-4, 4), rr(2, 6), rr(-3, 5), rr(1.2, 2.6), R());
  if (hit) snd.boom(2 + r * 0.4, p.x);
  if (hypot(hero.x - p.x, hero.z - p.z) < r && hero.dash <= 0) hitHero(18, 'statue');
}
function stepKing(dt) {
  if (king.t <= -9 || (stage.on && king.up)) return; // he waits until a scene is over
  king.t += dt;
  if (king.t < 0) {
    king.crack = max(king.crack, 1 + king.t / king.wait);
    if (R() < dt * 14) {
      const x = rr(-4, 4),
        y = rr(3, 13);
      chip(x, y, KING.z + 3, rr(-1, 1), 0, rr(1, 4), rr(0.8, 2), R());
      puff(x, y - 1, KING.z + 3, 0, -1, 0.5, 1.4, 1.2, 0.5, 0.42, 0.33, 0.25);
    }
    return;
  }
  king.crack = 1;
  if (king.t < KING.tip) return;
  if (king.up) kingBreaks();
  let rests = true;
  for (const p of [...king.parts, king.crown]) {
    if (!p || p.still) continue;
    rests = false;
    p.vy -= 11 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    p.w += p.vw * dt;
    const g = kingGround(p.x, p.z) + p.r * 0.62;
    if (p.y > g) continue;
    p.y = g;
    if (p.vy < -3) {
      kingLands(p, p.vy < -8);
      p.vy *= -0.22;
      p.vx *= 0.5;
      p.vz *= 0.5;
      p.vw *= 0.45;
    } else {
      p.vy = 0;
      p.vx *= 1 - 4 * dt;
      p.vz *= 1 - 4 * dt;
      p.vw *= 1 - 5 * dt;
      if (hypot(p.vx, p.vz) < 0.15) p.still = true;
    }
  }
  const h = king.head;
  if (!h.still) {
    rests = false;
    if (!h.down) {
      h.vy -= 11 * dt;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.z += h.vz * dt;
      h.w += h.vw * dt;
      if (h.y <= KING.ball) {
        h.down = true;
        h.y = KING.ball;
        h.hop = 4.5;
        kingLands(h, true);
        snd.play?.('slam', { v: 1 });
        shake = min(1, shake + 0.2);
      }
    } else {
      const left = h.len - h.run,
        v = min(14.5, 1.2 + Math.sqrt(2 * (h.wall ? 60 : 8) * max(0, left))),
        go = min(left, v * dt),
        x = h.x,
        z = h.z;
      h.run += go;
      h.x += sin(h.a) * go;
      h.z += cos(h.a) * go;
      h.w = h.last - (h.len - h.run) / KING.ball;
      h.hop = (h.hop || 0) - 14 * dt;
      h.y = max(KING.ball, h.y + h.hop * dt);
      if (h.y === KING.ball && h.hop < -1) h.hop = h.hop < -2.5 ? -h.hop * 0.5 : 0;
      cut(x, z, h.x, h.z, KING.ball + 0.2, 400, 11, 7);
      if (tick % 5 === 0) {
        puff(h.x, 0.3, h.z, 0, 0.8, 0, 2.6, 1, 0.5, 0.42, 0.33, 0.35);
        emit('trample', { x: h.x, z: h.z, r: KING.ball * 0.8 });
        snd.play?.('grind', { v: 0.6 });
      }
      if (hypot(hero.x - h.x, hero.z - h.z) < KING.ball + 0.4 && hero.dash <= 0) hitHero(30, 'statue');
      if (left <= 0.02) {
        h.still = true;
        if (h.wall) kingLands(h, true);
      }
    }
  }
  if (rests && !king.over) {
    king.over = true;
    // what lies outside of his seat is in the way
    place.pillars.push((king.block = [h.x, h.z, KING.ball * 0.86, 3.6]));
    walls();
    emit('statue', { at: 'rests' });
  }
}
places.pit.step = stepKing;
places.pit.moment = () => king.begin();
places.pit.tall = (put) => {
  if (king.up) (put(KING.x, KING.z, 4.6, 2.5, 9.5), put(KING.x, KING.z - 1, 1.6, 2.2, 16));
  // the crowns of the old pines hang over towards the edge
  for (const [x, z] of places.pit.pillars.slice(8, 12)) if (x < 999) put(x + Math.sign(x) * 0.7, z - 0.5, 2.1, 1.6, 5.4, 0, 3.8);
};
