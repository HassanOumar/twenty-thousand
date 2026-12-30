// ───────── the orders of the Silver River: four drum towers, a cart with green, and "Open the dam"
// Two wheels stand at every dam. If nobody breaks them, the dam is wound open: the rivers stand SLUICE metres wider for the rest of the night, and the paths
// along them are gone. A pot of green that gets through takes the colour out of the hills and meadows (silver.pale).
const SLUICE = 2;
silver.pale = 0;
for (const d of silver.dams) {
  d.open = 0;
  d.wheels = [-1, 1].map((g) => {
    const X = g * (d.w + 2.7),
      Z = 2.2,
      x = d.x + X * d.tz + Z * d.tx,
      z = d.z - X * d.tx + Z * d.tz;
    return { x, z, pillar: [x, z, 0.95, 1.8, 'winch'], turn: 0, up: true, t: 0, dam: d };
  });
}
const openDam = {
  kind: 'winch',
  name: 'Open the dam',
  line: 'Break the two wheels at the dam.',
  good: 'The dam stays shut.',
  late: 'The river floods the land.',
  sec: 34,
  winches: silver.dams.flatMap((d) => d.wheels),
  on: null,
  dam: null,
  can: () =>
    !silver.high && deluge.t < 0 && !deluge.gone && silver.dams.some((d) => d.wheels.every((w) => w.up) && hypot(d.x - hero.x, d.z - hero.z) < 55),
  start(o) {
    const far = (d) => hypot(d.x - hero.x, d.z - hero.z),
      d = silver.dams.filter((d) => d.wheels.every((w) => w.up)).sort((a, b) => far(a) - far(b))[0];
    openDam.on = o;
    openDam.dam = d;
    openDam.t = 0;
    for (const w of d.wheels) w.body.left = 1;
    const near1 = d.wheels.reduce((a, b) => (far(a) < far(b) ? a : b));
    Object.assign(o, { x: near1.x, z: near1.z, r: 3, sec: 24 + far(near1) / 6 });
  },
  tick(o, dt) {
    const d = openDam.dam,
      l = d.wheels.filter((w) => w.up);
    if (!l.length) return;
    openDam.t += dt;
    d.open = 0.4 * clamp(openDam.t / (o.sec || openDam.sec), 0, 1);
    for (const w of l) w.turn += dt * 1.3;
    const far = (w) => hypot(w.x - hero.x, w.z - hero.z),
      w = l.reduce((a, b) => (far(b) < far(a) ? b : a));
    o.x = w.x;
    o.z = w.z;
    if (R() < dt * (2 + 20 * d.open)) emit('splash', { x: d.x + d.tx * 3 + rr(-4, 4) * d.tz, z: d.z + d.tz * 3 - rr(-4, 4) * d.tx, r: rr(0.8, 1.8) });
  },
  end(o, stopped) {
    openDam.on = null;
    if (stopped) {
      snd.boom(3, o.x);
    } else {
      silver.high = 0.01;
      snd.boom(5, o.x);
    }
    emit('sluice', { at: stopped ? 'stays' : 'opens', x: openDam.dam.x, z: openDam.dam.z });
  },
  step(dt) {
    for (const w of openDam.winches) if (!w.up) w.t += dt;
    if (place.id !== 'river') return;
    for (const d of silver.dams) {
      const to = silver.high && d === openDam.dam ? 1 : openDam.on && d === openDam.dam ? d.open : 0;
      d.open += (to - d.open) * (1 - exp(-1.5 * dt));
    }
    if (silver.high > 0 && silver.high < SLUICE) {
      silver.high = min(SLUICE, silver.high + dt * 0.4);
      if (tick % 15 === 0 || silver.high === SLUICE) floodCells();
    }
    if (silver.wants > silver.pale) silver.pale = min(silver.wants, silver.pale + dt * 0.25);
  },
  arrive() {
    const was = silver.high;
    openDam.on = null;
    Object.assign(silver, { high: 0, pale: 0, wants: 0 });
    for (const d of silver.dams) d.open = 0;
    for (const w of openDam.winches) {
      Object.assign(w, { up: true, t: 0, turn: 0 });
      w.body.left = 1;
      w.pillar[0] = w.x;
    }
    if (was && place.id === 'river') floodCells();
  },
  pillars: silver.dams.flatMap((d) => d.wheels.map((w) => w.pillar)),
};
for (const w of openDam.winches)
  w.body = hittable({
    x: w.x,
    z: w.z,
    r: 1.1,
    n: 1,
    on: () => openDam.on && openDam.dam === w.dam && w.up,
    hit() {
      w.up = false;
      w.t = 0;
      orderWall(w, false);
      for (let q = 0; q < 26; q++) chip(w.x + rr(-1, 1), rr(0.4, 2), w.z + rr(-1, 1), rr(-6, 6), rr(3, 9), rr(-6, 6), rr(1, 2.4), R());
      zone(w.x, w.z, 4, 300, 9, 6);
      snd.boom(3, w.x);
      const o = openDam.on;
      if (w.dam.wheels.some((q) => q.up)) o.more = 'The other wheel, across the river.';
      else o.stopped = true;
    },
  });
placeOrders('river', {
  drum: drumOrder({
    at: [
      [-2, 27],
      [34, 20],
      [-51, 2],
      [4, -46],
    ],
  }),
  // the green goes into the painted mountains
  cart: cartOrder({
    pig: 'malachite',
    ways: [
      [[1, 14], [-2.6, -8], [-3.2, -22], [1.5, -28], [3, -40], [16, -44], [16, -50]], // prettier-ignore
      [[11, 22], [12, 40], [10, 59], [2, 59], [2, 51]], // prettier-ignore
      [[22, 72], [22, 38], [-14, 36]], // prettier-ignore
      [[49, -54], [47, -2], [56, 6], [56, 20]], // prettier-ignore
      [[-62, -44], [-58, -4], [-50, 20]], // prettier-ignore
      [[-34, -40], [-34, -66], [10, -66]], // prettier-ignore
    ],
    after: (o, stopped) => stopped || (silver.wants = min(1, (silver.wants || 0) + 0.6)),
  }),
  opendam: openDam,
});
