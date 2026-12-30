// ───────── the Emperor's order that only the Hall of Pearls has: the lights are put out
// Three keepers in white, each with a long pole, set out in three directions; each puts out three lamps. Whoever breaks all three has stopped it, and the
// lamps burn again. If one of them gets through, those lamps stay dark, and for the rest of the night the lamps go out wherever the hero comes.
const plKEEP = { men: 3, lamps: 3, out: 1.3, slow: 2.6, fast: 4.6, hp: 2 };
const plKeepers = { men: [], all: 0, dark: [], x: 0, z: 0 }; // x, z: where the last one fell
function plKeeperWays() {
  const far = (l) => hypot(l.x - hero.x, l.z - hero.z),
    left = pl.lamps.filter((l) => l.on && !l.down && far(l) > 9 && far(l) < 62),
    each = left.length < plKEEP.men * plKEEP.lamps ? plKEEP.lamps - 1 : plKEEP.lamps, // early in the night only a few burn
    ways = [];
  for (let k = 0; k < plKEEP.men; k++) {
    // the first lamp of each lies as far as possible from those of the others, and all lie about as far from the hero
    const w = (l) => abs(far(l) - 26) - 1.2 * min(40, ...ways.map(([a]) => hypot(a.x - l.x, a.z - l.z)));
    const way = [];
    left.sort((a, b) => w(a) - w(b));
    while (way.length < each && left.length) {
      const l = left.shift();
      way.push(l);
      left.sort((a, b) => hypot(a.x - l.x, a.z - l.z) - hypot(b.x - l.x, b.z - l.z));
    }
    if (way.length < each) return [];
    ways.push(way);
  }
  return ways;
}
const plKeeperOrder = {
  sec: 26,
  name: 'Put out the lights',
  line: 'Break the three lamp keepers.',
  can: () =>
    typeof hittable === 'function' && pl.stage > 0 && !pl.queue.length && pl.T < 0 && !pl.dark && !plKeepers.men.length && plKeeperWays().length > 0,
  start(o) {
    const ways = plKeeperWays();
    plKeepers.dark = [];
    plKeepers.all = ways.length;
    plKeepers.men = ways.map((way) => {
      const l = way[0],
        d = hypot(l.x - hero.x, l.z - hero.z) || 1,
        long = way.reduce((s, q, k) => (k ? s + hypot(q.x - way[k - 1].x, q.z - way[k - 1].z) : 7), 0),
        v = clamp(long / (this.sec - 4 - plKEEP.out * way.length), plKEEP.slow, plKEEP.fast), // through a little before the time is over
        m = orderMan(l.x + ((l.x - hero.x) / d) * 7, l.z + ((l.z - hero.z) / d) * 7, v, plKEEP.hp);
      return Object.assign(m, { way, leg: 0, wait: plKEEP.out });
    });
    this.point(o);
    snd.play('keepers', { x: o.x, v: 1 });
  },
  // the arrow shows the nearest one
  point(o) {
    let d = 1e9;
    for (const m of plKeepers.men) {
      const e = hypot(m.x - hero.x, m.z - hero.z);
      if (e < d) ((d = e), Object.assign(o, { x: m.x, z: m.z, r: 3 }));
    }
    o.have = plKeepers.men.length;
    o.need = plKeepers.all;
  },
  tick(o, dt) {
    const men = plKeepers.men;
    let done = 0;
    for (let k = men.length; k--;) {
      const m = men[k],
        l = m.way[m.leg];
      if (m.hp <= 0) {
        dust(m.x, m.z, 8);
        m.gone = true;
        Object.assign(plKeepers, { x: m.x, z: m.z });
        men.splice(k, 1);
      } else if (!l) done++;
      else if (!l.on)
        m.leg++; // somebody has spilt it already
      else {
        const d = hypot(l.x - m.x, l.z - m.z) || 1;
        if (!orderManTo(m, l.x + ((m.x - l.x) / d) * 1.5, l.z + ((m.z - l.z) / d) * 1.5, dt)) continue;
        m.yaw = atan2(l.x - m.x, l.z - m.z);
        if ((m.wait -= dt) > 0) continue;
        m.wait = plKEEP.out;
        m.leg++;
        l.on = false;
        l.out = 0;
        plKeepers.dark.push(l);
        for (let q = 0; q < 6; q++)
          puff(l.x, 2.6 + 0.3 * q, l.z, rr(-0.4, 0.4), rr(0.8, 1.8), rr(-0.4, 0.4), rr(0.4, 0.8), rr(0.7, 1.2), 0.5, 0.48, 0.45, 0.5);
        snd.play('lamp', { x: l.x, v: 0.5, r: 9 });
      }
    }
    if (!men.length) o.stopped = true;
    else if (done === men.length) o.carried = true;
    this.point(o);
  },
  end(o, stopped) {
    for (const m of plKeepers.men) m.gone = true;
    plKeepers.men = [];
    if (!stopped) pl.dark = true;
    else {
      plKeepers.dark.forEach((l, k) => (l.out = 0.2 + 0.18 * k));
      orderThanks(plKeepers.x, plKeepers.z);
    }
    plKeepers.dark = [];
  },
};
places.palace.orders = { ...places.palace.orders, pearls: plKeeperOrder };
onArrive(() => {
  for (const m of plKeepers.men) m.gone = true;
  Object.assign(plKeepers, { men: [], dark: [], all: 0 });
  pl.dark = false;
});
// the lights flee from him; behind him they come back
on('step', () => {
  if (!pl.dark || !inPlace('palace') || pl.T >= 0 || tick % 12 || state !== 'play') return;
  for (const l of pl.lamps)
    if (l.on && !l.down && hypot(l.x - hero.x, l.z - hero.z) < 15) {
      l.on = false;
      l.out = 7;
    }
});
// the keeper: tall, white, with a pole and a bronze cap at its end
let plKeeperM = null;
function plKeeperMesh() {
  const m = new Mesh();
  m.lathe([[0.62, 0.1], [0.44, 0.8], [0.27, 1.5], [0.36, 1.95], [0.1, 2.2]], 10, 0, 13); // prettier-ignore
  m.lathe([[0.02, 2.1], [0.18, 2.2], [0.2, 2.4], [0.02, 2.62]], 8, 0, 12); // prettier-ignore
  m.lathe([[0.24, 2.46], [0.2, 2.95], [0.02, 3]], 8, 0, 10); // prettier-ignore
  m.box(0.46, 2.4, 0.4, 0.045, 1.75, 0.045, 0, 14);
  m.lathe([[0.3, 3.95], [0.22, 4.2], [0.03, 4.34]], 8, 0, 11, 0.46, 0.4); // prettier-ignore
  return m.done();
}
{
  const things = places.palace.things;
  places.palace.things = (shadow) => {
    things(shadow);
    if (!plKeepers.men.length) return;
    plKeeperM ||= plKeeperMesh();
    for (const m of plKeepers.men) drawOrderMan(plKeeperM, m, 13);
  };
}
// a pale light goes with them, so that one finds them in the dark
on('lights', () => {
  if (inPlace('palace')) for (const m of plKeepers.men) light(m.x, m.z, 7, 4, 1.5, 1.7, 1.9, 0);
});
