// ───────── the Emperor's order that only the Wall has: the beacons are lit
// A runner with a torch goes from watchtower to watchtower. Every fire he lights gets up those who sleep round it. Whoever catches him has stopped it, and
// the fires go out. If he comes through, every beacon on the wall and in the mountains burns for the rest of the night, and the towers see further.
// (the shape { can, start, tick, end } is that of all orders; night/orders.js calls it)
const wlRUN = { fires: 5, light: 1.5, slow: 5.2, fast: 7.4, wake: 19, men: 130, hp: 3 };
const wlChain = { on: false, man: null, way: [], leg: 0, wait: 0 };

// the towers he will run to: those that still stand on the hero's side of the wall, the first one not too near, then always the nearest
function wlChainWay() {
  const north = (x, z) => z < wlLINE[clamp(floor((x + 96) / 2), 0, wlLINE.length - 1)],
    side = north(hero.x, hero.z),
    left = wl.towers.filter((t) => t.on && north(t.x, t.z) === side),
    from = (t) => abs(hypot(t.x - hero.x, t.z - hero.z) - 34),
    way = [];
  left.sort((a, b) => from(a) - from(b));
  while (left.length && way.length < wlRUN.fires) {
    const t = left.shift();
    way.push(t);
    left.sort((a, b) => hypot(a.x - t.x, a.z - t.z) - hypot(b.x - t.x, b.z - t.z));
  }
  return way;
}
// where he stands to light the tower t, coming from (x, z)
const wlFoot = (t, x, z) => {
  const d = hypot(x - t.x, z - t.z) || 1;
  return [t.x + ((x - t.x) / d) * 2.6, t.z + ((z - t.z) / d) * 2.6];
};

const wlBeaconOrder = {
  sec: 30,
  name: 'Light the beacons',
  line: 'Break the runner with the torch.',
  can: () => typeof hittable === 'function' && !wl.lit && !wl.fall && !wlChain.on && wlChainWay().length > 2,
  start(o) {
    const way = wlChainWay(),
      t = way[0],
      [x, z] = wlFoot(t, 2 * t.x - hero.x, 2 * t.z - hero.z); // behind the tower, seen from the hero
    let l = 0;
    for (let k = 1; k < way.length; k++) l += hypot(way[k].x - way[k - 1].x, way[k].z - way[k - 1].z) - 2.6;
    // so fast that he is through a little before the time is over
    const man = orderMan(x, z, clamp(l / max(4, this.sec - 2.5 - way.length * wlRUN.light), wlRUN.slow, wlRUN.fast), wlRUN.hp);
    Object.assign(wlChain, { on: true, man, way, leg: 0, wait: wlRUN.light });
    Object.assign(o, { x, z, r: 3 });
    snd.play('torch', { x, v: 1 });
  },
  tick(o, dt) {
    const c = wlChain,
      m = c.man;
    if (!m) return;
    if (m.hp <= 0) {
      o.stopped = true;
      return;
    }
    const t = c.way[c.leg];
    if (!t) {
      o.carried = true;
      return;
    }
    if (!t.on && hypot(t.x - m.x, t.z - m.z) < 6)
      c.leg++; // burnt down before he came: nothing to light here
    else if (orderManTo(m, ...wlFoot(t, m.x, m.z), dt)) {
      m.yaw = atan2(t.x - m.x, t.z - m.z);
      if ((c.wait -= dt) <= 0) {
        wlFire(t, c.leg++);
        c.wait = wlRUN.light;
      }
    }
    m.y = wlHeight(m.x, m.z);
    o.x = m.x;
    o.z = m.z;
  },
  end(o, stopped) {
    const c = wlChain,
      m = c.man;
    c.on = false;
    c.man = null;
    if (m) m.gone = true;
    if (stopped) {
      // the torch falls into the snow, and the fires die one after the other, the last one first
      if (m) {
        wlMelt(m.x, m.z, 5, 220);
        dust(m.x, m.z, 10);
        spark(m.x, 1, m.z, 24, 9, PIG.gold);
        orderThanks(m.x, m.z);
      }
      c.way.forEach((t, k) => (wlTops[t.k].till = run + 0.35 * max(0, c.leg - k)));
      return;
    }
    // now all of them: from where he stood over the whole wall and into the mountains
    wl.lit = true;
    const x = m ? m.x : hero.x,
      z = m ? m.z : hero.z;
    [...wlTops]
      .sort((a, b) => hypot(a.x - x, a.z - z) - hypot(b.x - x, b.z - z))
      .forEach((f, k) => {
        if (f.in && wl.towers.some((t) => !t.on && t.x === f.x && t.z === f.z)) return;
        f.till = 1e9;
        if (!f.on) {
          f.at = run + 0.1 + k * 0.11;
          f.r = min(9, k + 1);
        }
      });
  },
};
places.wall.orders = { ...places.wall.orders, beacons: wlBeaconOrder };
onArrive(() => {
  if (wlChain.man) wlChain.man.gone = true;
  Object.assign(wlChain, { on: false, man: null, way: [], leg: 0, wait: 0 });
  wl.lit = false;
});
// a tower burns: the beacon on it, and all who sleep round it get up
function wlFire(t, k) {
  const f = wlTops[t.k],
    who = [];
  f.at = run;
  f.till = 1e9;
  f.r = k + 1;
  near(t.x, t.z, wlRUN.wake, (i) => !st[i] && !dead[i] && who.push(i));
  who.sort((a, b) => hypot(px[a] - t.x, pz[a] - t.z) - hypot(px[b] - t.x, pz[b] - t.z));
  who.length = min(who.length, wlRUN.men);
  if (who.length > 24 && wakeBlock(who, { hold: 2 })) return;
  for (const i of who) rouse(i);
}
// who burns a tower down puts out its beacon as well
on('rung', (e) => {
  if (e.id !== 'tower' || !inPlace('wall')) return;
  for (const t of wl.towers) if (!t.on) wlTops[t.k].till = min(wlTops[t.k].till, run);
});

// ───── how he looks: a tall man in black (red belongs to the hero) with a long torch and a pennant, so that one sees him over the heads of the others
let wlRunnerM = null;
function wlRunnerMesh() {
  const m = new Mesh();
  m.lathe([[0.52, 0.5], [0.4, 0.95], [0.27, 1.35], [0.36, 1.75], [0.12, 2]], 9, 0, 14); // prettier-ignore
  m.lathe([[0.02, 1.92], [0.2, 2], [0.23, 2.18], [0.15, 2.36], [0.02, 2.42]], 8, 0, 10); // prettier-ignore
  m.lathe([[0.46, 2.28], [0.3, 2.38], [0.02, 2.66]], 9, 0, 15); // prettier-ignore
  m.box(0.52, 2.35, 0.32, 0.055, 1.35, 0.055, 0, 12);
  m.lathe([[0.05, 3.55], [0.2, 3.7], [0.24, 3.95], [0.05, 4]], 7, 0, 14, 0.52, 0.32); // prettier-ignore
  m.box(-0.3, 2.9, -0.3, 0.035, 1.5, 0.035, 0, 12);
  m.box(-0.3, 3.9, -1, 0.03, 0.42, 0.7, 0, 15);
  return m.done();
}
{
  const things = places.wall.things;
  places.wall.things = (shadow) => {
    things(shadow);
    if (wlChain.man) drawOrderMan((wlRunnerM ||= wlRunnerMesh()), wlChain.man, 14);
  };
}
on('lights', () => {
  const m = wlChain.man;
  if (!m || !inPlace('wall')) return;
  const v = 1 + 0.16 * sin(clk * 13) + 0.1 * sin(clk * 21.7),
    x = m.x + (cos(m.yaw) * 0.52 + sin(m.yaw) * 0.32) * 1.25,
    z = m.z + (-sin(m.yaw) * 0.52 + cos(m.yaw) * 0.32) * 1.25;
  light(x, z, 9, 4.5, 5 * v, 2 * v, 0.55 * v, 0);
  if (state !== 'pause') part(x, m.y + 5.1, z, rr(-0.3, 0.3), rr(1, 2.6), rr(-0.3, 0.3), rr(0.3, 0.6), rr(0.6, 1.1), 6, 0.5, -1.5, 3.4, 1.35, 0.3, 1);
});
