// ───────── places. A place is data; setPlace() makes it real. See docs/DESIGN.md, "A place".
const places = {};
// Everything in the Pit stands on the board of the host (soldiers/host.js): fields of 12.2 m with lanes between them. A field has either a block of
// soldiers or a piece of a wall in it, never both, so that one can always get round and draw a ring round a block.
// The walls: [x, z, half its length, height, 1 if it runs north to south]. Their ends are round, and a dash jumps over them (`jump`).
const pitWalls = [
    [-18.3, -30.3, 3.8, 2.2, 1],
    [-18.6, -18.2, 3.3, 1.9, 1],
    [18.3, -30.8, 3.2, 1.8, 1],
    [18, -18.4, 3.9, 2.3, 1],
    [-42.7, -18.6, 3.7, 2.5, 1],
    [-42.4, -6, 3.1, 2.1, 1],
    [42.7, -18, 3.4, 2.2, 1],
    [43, -6.2, 3.9, 2.5, 1],
    [-18.5, 30.7, 3.9, 2.3, 1],
    [18.4, 30.4, 3.5, 2, 1],
    [-42.8, 30.5, 3.4, 2.2, 1],
    [42.6, 30.7, 3.8, 2.5, 1],
    [-30.6, 6.2, 3.8, 2.1, 0],
    [30.4, 6, 3.7, 2.1, 0],
    [-6.4, 42.8, 3.6, 2, 0],
    [6.6, 42.6, 3.2, 2.2, 0],
  ],
  WALL = 1.3; // half as thick
places.pit = {
  name: 'The Pit',
  half: 64,
  army: 17360,
  field: 12.2, // his sleeping blocks stand on the same fields as the host
  jump: 2.6, // a dash goes over everything that is not higher than this
  boxes: [
    ...pitWalls.map(([x, z, l, h, up]) => (up ? [x, z, WALL, l - WALL, h] : [x, z, l - WALL, WALL, h])),
    [0, -55.6, 8, 8.6, 3], // the hill with the great statue
  ],
  pillars: [
    [-9.3, -15.2],
    [9.3, -15.2],
    [-9.3, 15.3],
    [9.3, 15.3],
    [-30.5, -44],
    [30.5, -44],
    [-31, 54],
    [31, 54],
    [-54.9, 17],
    [54.9, 17],
    [-54.9, -41.5],
    [54.9, -41.5],
  ].map((p) => [p[0], p[1], 1.15, 5]),
  start: [0, 4],
};
// boxes: [x, z, half width, half depth, height]   pillars: [x, z, radius, height]
let place = null,
  boxes = [],
  pillars = [],
  ranks = [];
// For every cell: `solid` 0 free, 1 wall, 2 edge of the place, 3 and more: soldiers find a way round it, but nothing holds them back
// (water: a place sets it itself, see "A place"). `nearOb` and `nearOb2` are the obstacles next to the cell, the closest first, -1 for none:
// a number below PILLAR is a box, else PILLAR + the pillar.
const PILLAR = 2048,
  solid = inMemory(Uint8Array, 'solid', MAXC),
  nearOb = inMemory(Int16Array, 'nearOb', MAXC),
  nearOb2 = inMemory(Int16Array, 'nearOb2', MAXC),
  obst = inMemory(Float32Array, 'obst', PILLAR * 8);
// What a place sets up for itself: at the start of every round, and when the endless night travels to it (travel() in night/nights.js).
// f(title) runs when the soldiers of the place already stand. Each f looks itself whether it is its place.
function onArrive(f) {
  on('reset', f);
  on('travelled', () => f(false));
}
function setPlace(id) {
  if (place === places[id]) return;
  place = places[id];
  place.id = id;
  HALF = place.half || 64;
  GW = HALF * 2;
  CC = GW * GW;
  ARMY = min(place.army || 20000, MAXA - 600, CC * 2.4);
  walls();
  ranks = (place.ranks || makeRanks)();
  emit('place', place);
}
// Reads the boxes and pillars of the place again. Call it after a change to them (a gate opens, a house burns down).
// walls(x, z, r) reads only the cells up to r metres from there, some 0.1 ms instead of 10: for this the lists must have kept their order, so do not
// take anything out of them, put it far away (x = 900).
let gap = new Float32Array(0),
  gap2 = gap;
// How high things stand, four numbers for every square metre, for the camera (look/turn.js): only what is wide and high enough to hide the hero.
// A place says so in `tall(put)`: put(x, z, half width, half depth, height, yaw, from); `from` is where a roof begins under which one can walk.
// What it draws counts, not what one runs against.
const TALL = 2, // cells in a metre
  tall = new Float32Array(MAXC * TALL * TALL),
  tallFrom = new Float32Array(MAXC * TALL * TALL);
let tallTop = 0; // no thing of this place is higher
function tallMap(x0, z0, x1, z1) {
  const n = GW * TALL,
    [p0, q0, p1, q1] = [x0, z0, x1, z1].map((v) => v * TALL);
  for (let q = q0; q < q1; q++) tall.fill(0, q * n + p0, q * n + p1);
  const put = (x, z, w, d, h, yaw = 0, from = 0) => {
    tallTop = max(tallTop, h);
    const c = cos(yaw),
      s = sin(yaw),
      a = abs(w * c) + abs(d * s),
      b = abs(w * s) + abs(d * c),
      at = (v) => floor((v + HALF) * TALL);
    for (let q = max(q0, at(z - b)); q <= min(q1 - 1, at(z + b)); q++)
      for (let p = max(p0, at(x - a)); p <= min(p1 - 1, at(x + a)); p++) {
        const X = (p + 0.5) / TALL - HALF - x,
          Z = (q + 0.5) / TALL - HALF - z;
        if (abs(X * c - Z * s) > w || abs(X * s + Z * c) > d) continue;
        const o = q * n + p;
        tallFrom[o] = tall[o] ? min(tallFrom[o], from) : from;
        tall[o] = max(tall[o], h);
      }
  };
  // the drum towers, and the gates of the carts with their broad roofs (places/scenery-orders.js)
  for (const p of place.pillars) if (p[4] === 'drum') put(p[0], p[1], 1.9, 1.9, 6.2);
  for (const g of place.orders?.cart?.gates || []) put(g.x, g.z, 4, 1.6, 6.5, g.yaw, 5);
  place.tall?.(put);
}
function walls(wx = 0, wz = 0, wr = 1e4) {
  const all = wr > 999,
    p0 = max(0, floor(wx - wr + HALF)),
    p1 = min(GW, floor(wx + wr + HALF) + 1),
    q0 = max(0, floor(wz - wr + HALF)),
    q1 = min(GW, floor(wz + wr + HALF) + 1);
  boxes = place.boxes;
  pillars = place.pillars;
  if (army && all) army.size(HALF, 1);
  if (gap.length !== CC) {
    gap = new Float32Array(CC);
    gap2 = new Float32Array(CC);
  }
  for (let q = q0; q < q1; q++) {
    const a = q * GW + p0,
      b = q * GW + p1;
    solid.fill(0, a, b);
    nearOb.fill(-1, a, b);
    nearOb2.fill(-1, a, b);
    gap.fill(9, a, b);
    gap2.fill(9, a, b);
  }
  for (let k = 0; k < GW; k++) solid[k] = solid[k * GW] = solid[k * GW + GW - 1] = solid[CC - GW + k] = 2;
  const put = (n, x, z, w, h, wall, far) => {
    for (let q = max(q0, floor(z - h - 2 + HALF)); q < min(q1, z + h + 2 + HALF); q++)
      for (let p = max(p0, floor(x - w - 2 + HALF)); p < min(p1, x + w + 2 + HALF); p++) {
        const c = q * GW + p,
          d = far(p - HALF + 0.5, q - HALF + 0.5);
        if (d < wall) solid[c] = 1;
        if (d >= 1.9) continue;
        if (d < gap[c]) {
          nearOb2[c] = nearOb[c];
          gap2[c] = gap[c];
          nearOb[c] = n;
          gap[c] = d;
        } else if (d < gap2[c]) {
          nearOb2[c] = n;
          gap2[c] = d;
        }
      }
  };
  boxes.forEach((b, i) => {
    obst.set([b[0], b[1], b[2], b[3]], i * 4);
    put(i, b[0], b[1], b[2], b[3], 0.25, (x, z) => hypot(max(0, abs(x - b[0]) - b[2]), max(0, abs(z - b[1]) - b[3])));
  });
  pillars.forEach((b, i) => {
    obst.set([b[0], b[1], b[2], 0], (PILLAR + i) * 4);
    put(PILLAR + i, b[0], b[1], b[2], b[2], 0.15, (x, z) => hypot(x - b[0], z - b[1]) - b[2]);
  });
  if (place.ground) place.ground(all ? null : [p0, q0, p1, q1]);
  if (all) tallTop = 0;
  tallMap(p0, q0, p1, q1);
}
on('step', (dt) => place.step && place.step(dt));
