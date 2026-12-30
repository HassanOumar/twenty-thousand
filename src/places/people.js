// ───────── people who carry out an order of the Emperor: a runner with a torch, porters, keepers of the lamps (19-*-order.js)
// They are not part of the army. hittable() is in places/orders-things.js: strike, dash and ring all count.
// The same few objects are used again and again, because hittable() keeps what it is given.
const orderPeople = [];
function orderMan(x, z, v, hp) {
  let m = orderPeople.find((q) => q.gone);
  if (!m) {
    m = {
      r: 1.1,
      n: hp,
      on: () => !m.gone && m.hp > 0,
      // so many blows he can still take
      hit(left) {
        m.hp = left;
        m.hurt = 1;
        m.hold = 0.35; // he stumbles
        spark(m.x, 2.4, m.z, 8, 6, PIG.gold);
      },
    };
    orderPeople.push(m);
    hittable(m);
  }
  // v: metres per second, ph: metres he has run
  return Object.assign(m, { x, z, y: 0, v, hp, n: hp, left: hp, yaw: 0, ph: 0, go: false, hurt: 0, hold: 0, gone: false });
}
// one step towards (x, z); true when he is there
function orderManTo(m, x, z, dt) {
  const d = hypot(x - m.x, z - m.z);
  m.hurt = max(0, m.hurt - dt * 4);
  m.go = false;
  if (m.hold > 0) {
    m.hold -= dt;
    return false;
  }
  if (d < 0.25) return true;
  const s = min(d, m.v * dt);
  m.yaw = atan2(x - m.x, z - m.z);
  m.x += ((x - m.x) / d) * s;
  m.z += ((z - m.z) / d) * s;
  m.ph += s;
  m.go = true;
  return false;
}
// what stopping such an order gives: a great ring where it was stopped (greatRing: night/orders.js)
const orderThanks = (x, z) => typeof greatRing === 'function' && greatRing(x, z);
// inside place.things(): the mesh is his body from the hips up, the legs are the same for all. mat: what the legs are painted with
const orderLegs = {};
function drawOrderMan(mesh, m, mat, s = 1.25) {
  const leg = (orderLegs[mat] ||= new Mesh().box(0, -0.42, 0, 0.13, 0.42, 0.14, 0, mat).box(0, -0.8, 0.1, 0.14, 0.08, 0.24, 0, mat).done()),
    w = m.ph * 2.1,
    a = cos(m.yaw),
    b = sin(m.yaw);
  thing(mesh, { x: m.x, y: m.y + (m.go ? 0.12 * abs(sin(w)) : 0), z: m.z, yaw: m.yaw, s, tilt: (m.go ? 0.16 : 0) + 0.5 * m.hurt });
  for (const q of [-1, 1])
    thing(leg, { x: m.x + a * q * 0.24, y: m.y + 0.87 * s, z: m.z - b * q * 0.24, yaw: m.yaw, s, tilt: m.go ? 0.8 * sin(w + (q > 0 ? PI : 0)) : 0 });
}
