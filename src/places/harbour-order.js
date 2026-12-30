// ───────── the Emperor's order that only the Harbour has: the black ship is loaded and sails
// One of the ships at the piers is black. Porters run down the pier with black chests, one after the other. Whoever breaks enough of them, or sinks the
// ship with a ring, has stopped it. If it is full it sails with the next high water, and for the rest of the night more ships come and land more soldiers.
const hbLOAD = { men: 10, need: 7, every: 2.7, speed: 6.2, hp: 1 };
const hbBlack = { ship: null, men: [], sent: 0, aboard: 0, next: 0 };
const hbPierOf = (s) => hbPiers.slice(0, 4).reduce((a, b) => (abs(a[0] - s.x) < abs(b[0] - s.x) ? a : b))[0];
function hbBlackShip() {
  const far = (s) => hypot(s.x - hero.x, s.z - hero.z);
  return hb.ships.filter((s) => s.mode === 'moored' && far(s) > 13 && far(s) < 85).sort((a, b) => abs(far(a) - 28) - abs(far(b) - 28))[0];
}
const hbBlackOrder = {
  sec: 30,
  name: 'Load the black ship',
  line: 'Break the carriers, or sink the ship.',
  can: () => typeof hittable === 'function' && !iceOn() && !hb.black && !hb.great && !hbBlack.ship && !!hbBlackShip(),
  start(o) {
    const s = hbBlackShip();
    s.black = true;
    s.load = 0;
    Object.assign(hbBlack, { ship: s, men: [], sent: 0, aboard: 0, next: 0 });
    Object.assign(o, { x: s.x, z: s.z, r: 7 });
    snd.play('load', { x: s.x, v: 1 });
  },
  tick(o, dt) {
    const b = hbBlack,
      s = b.ship;
    if (!s) return;
    if (s.mode !== 'moored') {
      o.stopped = true;
      return;
    }
    const pier = hbPierOf(s);
    if (b.sent < hbLOAD.men && (b.next -= dt) <= 0) {
      b.next = hbLOAD.every;
      const m = orderMan(pier + (b.sent % 2 ? 1 : -1), hbQuay + 4, hbLOAD.speed, hbLOAD.hp);
      m.at = s.z + rr(-3.5, 3.5);
      b.sent++;
      b.men.push(m);
    }
    for (let k = b.men.length; k--;) {
      const m = b.men[k];
      if (m.hp <= 0) {
        dust(m.x, m.z, 6);
        m.gone = true;
        b.men.splice(k, 1);
      } else if (abs(m.z - m.at) > 0.3 ? orderManTo(m, m.x, m.at, dt) && false : orderManTo(m, s.x + s.side * 2.7, m.at, dt)) {
        // over the side with it
        m.gone = true;
        b.aboard++;
        b.men.splice(k, 1);
        snd.boom(0.8, s.x);
        dust(m.x, m.z, 4);
      }
    }
    o.have = b.aboard;
    o.need = hbLOAD.need;
    if (b.aboard >= hbLOAD.need) o.carried = true;
    else if (b.aboard + b.men.length + hbLOAD.men - b.sent < hbLOAD.need) o.stopped = true;
  },
  end(o, stopped) {
    const b = hbBlack,
      s = b.ship;
    for (const m of b.men) m.gone = true;
    Object.assign(b, { ship: null, men: [] });
    if (!s) return;
    if (stopped) {
      if (s.mode === 'moored') hbSink(s);
      orderThanks(s.x + s.side * 4, s.z);
      return;
    }
    // it waits for the water; who still sinks it before it is out has undone everything
    s.leave = true;
    hb.black = true;
  },
};
places.harbour.orders = { ...places.harbour.orders, ship: hbBlackOrder };
onArrive(() => {
  for (const m of hbBlack.men) m.gone = true;
  Object.assign(hbBlack, { ship: null, men: [], sent: 0, aboard: 0, next: 0 });
  hb.black = false;
});
// the porter: bent under a black chest with golden bands
let hbPorterM = null;
function hbPorterMesh() {
  const m = new Mesh();
  m.lathe([[0.46, 0.5], [0.36, 0.95], [0.28, 1.3], [0.34, 1.62], [0.1, 1.85]], 9, 0, 13); // prettier-ignore
  m.lathe([[0.02, 1.74], [0.19, 1.82], [0.21, 2], [0.02, 2.2]], 8, 0, 12, 0, 0.16); // prettier-ignore
  m.box(0, 2.35, -0.16, 0.78, 0.36, 0.44, 0, 14);
  for (const q of [-0.5, 0.5]) m.box(q, 2.35, -0.16, 0.06, 0.385, 0.465, 0, 17);
  return m.done();
}
{
  const things = places.harbour.things;
  places.harbour.things = (shadow) => {
    things(shadow);
    if (!hbBlack.men.length) return;
    hbPorterM ||= hbPorterMesh();
    for (const m of hbBlack.men) drawOrderMan(hbPorterM, m, 14);
  };
}
// two red lanterns hang at its side: one sees from afar which one it is
on('lights', () => {
  if (!inPlace('harbour')) return;
  for (const s of hb.ships) if (s.black && s.mode !== 'away') light(s.x + s.side * 1.6, s.z, 10, 4, 3.4 + 0.3 * sin(clk * 3), 0.7, 0.25, 0);
});
