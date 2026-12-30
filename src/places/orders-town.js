// ───────── the orders of the Paper Town: four drum towers, a cart with red, and "Light every lantern"
// Three great lanterns stand round the square. While the order runs a flame climbs up in one after the other; whatever still stands when the time is over
// burns for the rest of the night: the town is bright (town.bright) and every LAMPS.every seconds soldiers unfold out of the houses next to it.
// A pot of red that gets through its gate takes the red out of the town (town.pale), and the gate stays shut: that street is closed.
const LAMPS = { sec: 30, every: 15, blows: 2, near: 50 };
town.bright = town.pale = town.wants = 0;
const greatLamps = [[0, -17], [-16.5, 10], [16.5, 10]].map(([x, z]) => ({ x, z, pillar: [x, z, 1.15, 4.6, 'lamp'], up: true, warm: 0, lit: false, t: 0, next: 0 })); // prettier-ignore
const lightAll = {
  kind: 'lamp',
  name: 'Light every lantern',
  line: 'Break the three great lanterns.',
  good: 'The town stays dark.',
  late: 'The lanterns burn. Soldiers come out of the houses.',
  sec: LAMPS.sec,
  lamps: greatLamps,
  on: null,
  can: () => greatLamps.every((w) => w.up && !w.lit) && hypot(hero.x, hero.z) < LAMPS.near,
  start(o) {
    lightAll.on = o;
    lightAll.t = 0;
    // the one that is farthest from the hero is lit first
    lightAll.row = [...greatLamps].sort((a, b) => hypot(b.x - hero.x, b.z - hero.z) - hypot(a.x - hero.x, a.z - hero.z));
    for (const w of greatLamps) w.body.left = LAMPS.blows;
    const w = lightAll.row[2];
    Object.assign(o, { x: w.x, z: w.z, r: 3, sec: LAMPS.sec });
  },
  tick(o, dt) {
    lightAll.t += dt;
    const part1 = (o.sec || LAMPS.sec) / 3;
    lightAll.row.forEach((w, k) => {
      if (!w.up) return;
      w.warm = clamp(lightAll.t / part1 - k, 0, 1);
      if (w.warm < 1 || w.lit) return;
      w.lit = true;
      w.next = 2;
      emit('lamplit', { x: w.x, z: w.z });
      snd.play?.('lanterns', { x: w.x, v: 0.7 });
    });
    const far = (w) => hypot(w.x - hero.x, w.z - hero.z),
      l = greatLamps.filter((w) => w.up);
    if (!l.length) return;
    const w = l.reduce((a, b) => (far(b) < far(a) ? b : a));
    o.x = w.x;
    o.z = w.z;
  },
  end(o, stopped) {
    lightAll.on = null;
    for (const w of greatLamps) if (w.up && !stopped) ((w.lit = true), (w.warm = 1), (w.next = min(w.next || 3, 3)));
    town.brightTo = stopped ? 0 : greatLamps.filter((w) => w.up).length / 3;
    if (!stopped) snd.boom(4, o.x);
  },
  step(dt) {
    if (place.id !== 'town') return;
    town.bright += ((town.brightTo || 0) - town.bright) * (1 - exp(-0.8 * dt));
    town.pale += clamp(town.wants - town.pale, 0, dt * 0.25);
    for (const w of greatLamps) {
      if (!w.up) w.t += dt;
      else if (w.lit && state === 'play' && (w.next -= dt) <= 0) {
        w.next = LAMPS.every;
        if (hypot(w.x - hero.x, w.z - hero.z) < 70) unfoldAt(w);
      }
    }
  },
  arrive() {
    lightAll.on = null;
    Object.assign(town, { bright: 0, brightTo: 0, pale: 0, wants: 0 });
    for (const w of greatLamps) {
      Object.assign(w, { up: true, warm: 0, lit: false, t: 0, next: 0 });
      w.body.left = LAMPS.blows;
      w.pillar[0] = w.x;
    }
  },
  pillars: greatLamps.map((w) => w.pillar),
};
for (const w of greatLamps)
  w.body = hittable({
    x: w.x,
    z: w.z,
    r: 1.2,
    n: LAMPS.blows,
    on: () => place.id === 'town' && w.up && (lightAll.on || w.lit),
    hit(left) {
      if (left) return;
      w.up = false;
      w.t = 0;
      orderWall(w, false);
      for (let q = 0; q < 34; q++) chip(w.x + rr(-1, 1), rr(1, 4.4), w.z + rr(-1, 1), rr(-6, 6), rr(3, 9), rr(-6, 6), rr(1, 2.4), R());
      // its fire falls on whoever stands round it
      if (w.warm > 0.3) for (let q = 0; q < 9; q++) fuse(0.1 + q * 0.05, w.x + rr(-5, 5), w.z + rr(-5, 5), 2, 40, 6, q % 2 ? 'gold' : 'vermilion', 1);
      zone(w.x, w.z, 4.5, 300, 9, 6);
      snd.boom(3, w.x);
      const n = greatLamps.filter((q) => q.up).length;
      if (!lightAll.on) town.brightTo = n / 3;
      else if (n) lightAll.on.more = n > 1 ? 'Two more lanterns' : 'One more lantern';
      else lightAll.on.stopped = true;
    },
  });
// soldiers of folded paper come out of the nearest house that still stands
function unfoldAt(w) {
  let best = null,
    bd = 26;
  for (const h of town.houses) {
    const d = houseGap(h, w.x, w.z) + 0.35 * houseGap(h, hero.x, hero.z);
    if (h.st === WHOLE && h.t > 0 && d < bd) ((bd = d), (best = h));
  }
  if (!best) return;
  const h = best,
    a0 = atan2(hero.x - h.x, hero.z - h.z);
  for (let k = 0; k < 14; k++) {
    const a = a0 + (k / 13 - 0.5) * 2.2,
      q = min((h.w + 1.2) / max(0.01, abs(sin(a))), (h.d + 1.2) / max(0.01, abs(cos(a)))),
      x = h.x + sin(a) * q,
      z = h.z + cos(a) * q;
    if (solid[clampCell(x, z)]) continue;
    const i = add(x, z, 0, true);
    if (i < 0) break;
    vy[i] = rr(4, 7);
    vx[i] = sin(a) * 5;
    vz[i] = cos(a) * 5;
  }
  puff(h.x, h.h + 0.5, h.z, 0, 1, 0, 6, 1, 0.9, 0.5, 0.4, 0.35);
  snd.play?.('unfold', { x: h.x, v: 0.7 });
  emit('unfolds', { x: h.x, z: h.z });
}
placeOrders('town', {
  drum: drumOrder({
    at: [
      [11.5, -12.5],
      [-28.7, -41],
      [41, 28.7],
      [-41, 53.7],
    ],
  }),
  // from the wide streets through a gate into a narrow one. What gets through is gone from the roofs, and the gate stays shut
  cart: cartOrder({
    pig: 'vermilion',
    bars: true,
    ways: [
      [[2, -4], [2, 28.7], [17, 28.7]], // prettier-ignore
      [[22, 2], [-28.7, 2], [-28.7, -14]], // prettier-ignore
      [[54, 54], [53, 7], [45, 2], [41, 2]], // prettier-ignore
      [[-54, -29], [-58, 4], [-54, 19], [-53, 26], [-47, 28.7], [-41, 28.7]], // prettier-ignore
      [[29, -66], [15, -56], [4, -51], [-9, -30], [-16, -29]], // prettier-ignore
      [[29, 72], [28, 75], [25, 77], [4, 73], [-10, 58], [-16, 54]], // prettier-ignore
      [[-72, -28], [-59, -34], [-55, -44], [-52, -53], [-41, -54]], // prettier-ignore
    ],
    after: (o, stopped) => stopped || (town.wants = min(1, town.wants + 0.55)),
  }),
  lanterns: lightAll,
});
