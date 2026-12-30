// ───────── the orders of the Pit: four drum towers, a cart with gold for the great statue, and "Pull me up"
// Three winches at his feet pull him out of the earth, one blow each. If they are left alone he opens his eyes and throws rocks until the last
// giant comes; if all three are broken his head falls on his chest, and it stays there.
const winches = [-12.2, 0, 12.2].map((x) => ({ x, z: -43.4, pillar: [x, -43.4, 0.95, 1.8, 'winch'], turn: 0, up: true, t: 0 }));
const wakeMe = {
  kind: 'winch',
  name: 'Pull me up',
  line: 'They wake the fallen statue. Break its three rope wheels.',
  good: 'The statue sleeps again.',
  late: 'The statue is awake. It throws rocks.',
  sec: 30,
  ropes: true, // from the winches to his shoulders
  winches,
  on: null,
  can: () => save.get('sum.nights', 0) > 1 && hero.hp > hero.max / 2 && king.up && king.t <= -9 && !king.awake && !king.hurt && hero.z < 34,
  start(o) {
    wakeMe.on = o;
    for (const w of winches) w.body.left = 1;
    Object.assign(o, { x: 0, z: -43.4, r: 3, sec: wakeMe.sec });
    wakeMe.t = 0;
  },
  tick(o, dt) {
    const l = winches.filter((w) => w.up);
    if (!l.length) return;
    wakeMe.t += dt;
    king.pull = clamp(wakeMe.t / (o.sec || wakeMe.sec), 0, 1);
    for (const w of l) w.turn += dt * 1.1;
    // the arrow shows the nearest one that still turns
    const far = (w) => hypot(w.x - hero.x, w.z - hero.z),
      w = l.reduce((a, b) => (far(b) < far(a) ? b : a));
    o.x = w.x;
    o.z = w.z;
    if (R() < dt * (3 + 12 * king.pull)) {
      const x = rr(-5, 5);
      chip(x, rr(1, 9), KING.z + 4, rr(-1, 1), 1, rr(1, 4), rr(0.7, 1.8), R());
      puff(x, rr(0.8, 5), KING.z + 5, 0, -0.5, 1, 2.2, 1.4, 0.5, 0.42, 0.33, 0.35);
    }
    king.crack = max(king.crack, 0.3 * king.pull);
  },
  end(o, stopped) {
    wakeMe.on = null;
    if (stopped) {
      king.pull = 0;
      king.hurt = clk;
      king.crack = max(king.crack, 0.5);
      for (let q = 0; q < 60; q++) chip(rr(-3, 3), rr(8, 14), KING.z + 2, rr(-3, 3), rr(-1, 3), rr(1, 8), rr(1, 3), R());
      for (let q = 0; q < 6; q++) puff(rr(-4, 4), rr(3, 12), KING.z + 3, 0, -1, 1, 5, 1.8, 0.5, 0.42, 0.33, 0.45);
      snd.boom(4, 0);
      emit('statue', { at: 'sleeps' });
    } else {
      king.pull = 1;
      king.awake = true;
      king.throws = 6;
      emit('statue', { at: 'wakes' });
    }
  },
  step(dt) {
    for (const w of winches) if (!w.up) w.t += dt;
    // his head: up when he is pulled, on his chest when his neck is broken
    const nod = king.hurt ? 0.95 : lerp(KING.lean, -0.12, king.awake ? 1 : king.pull);
    king.nod += (nod - king.nod) * (1 - exp(-(king.hurt ? 6 : 2) * dt));
    if (king.awake && king.up && king.t <= -9 && state === 'play' && !stage.on && (king.throws -= dt) <= 0) {
      king.throws = 18;
      throwRock();
    }
    for (const r of king.rocks) {
      r.t += dt;
      const k = r.t / r.dur;
      r.x = lerp(r.x0, r.x1, k);
      r.z = lerp(KING.z + 3, r.z1, k);
      r.y = lerp(11, 0.6, k) + 4 * r.top * k * (1 - k);
      r.w += dt * 5;
      if (tick % 3 === 0) puff(r.x, r.y, r.z, 0, 0, 0, 1.6, 0.6, 0.5, 0.42, 0.33, 0.35);
      if (k >= 1) landRock(r);
    }
    king.rocks = king.rocks.filter((r) => r.t < r.dur);
  },
  arrive(here) {
    wakeMe.on = null;
    for (const w of winches) {
      Object.assign(w, { up: true, t: 0, turn: 0 });
      w.body.left = 1;
      w.pillar[0] = w.x;
    }
  },
  pillars: winches.map((w) => w.pillar),
};
for (const w of winches)
  w.body = hittable({
    x: w.x,
    z: w.z,
    r: 1.1,
    n: 1,
    on: () => wakeMe.on && w.up,
    hit() {
      w.up = false;
      w.t = 0;
      orderWall(w, false);
      for (let q = 0; q < 26; q++) chip(w.x + rr(-1, 1), rr(0.4, 2), w.z + rr(-1, 1), rr(-6, 6), rr(3, 9), rr(-6, 6), rr(1, 2.4), R());
      zone(w.x, w.z, 4, 300, 9, 6);
      snd.boom(3, w.x);
      const n = winches.filter((q) => q.up).length;
      if (wakeMe.on) wakeMe.on.more = n > 1 ? 'Two more rope wheels' : 'One more rope wheel';
      if (!n && wakeMe.on) wakeMe.on.stopped = true;
    },
  });
function throwRock() {
  const x1 = clamp(hero.x + hero.vx * 0.9, 3 - HALF, HALF - 3),
    z1 = clamp(hero.z + hero.vz * 0.9, 9 - HALF, HALF - 3),
    far = hypot(x1, z1 - KING.z),
    dur = 1.5 + far / 60;
  king.rocks.push({ x0: hero.x < 0 ? -4 : 4, x1, z1, x: 0, y: 11, z: KING.z, t: 0, dur, w: 0, top: 6 + far * 0.12 });
  omen({ x: x1, z: z1, r: 3.6, dur });
  emit('statue', { at: 'throws', wait: dur });
}
function landRock(r) {
  zone(r.x1, r.z1, 4.2, 300, 11, 7);
  for (let q = 0; q < 24; q++) chip(r.x1 + rr(-1, 1), rr(0.3, 1.5), r.z1 + rr(-1, 1), rr(-7, 7), rr(3, 9), rr(-7, 7), rr(1, 2.8), R());
  puff(r.x1, 0.5, r.z1, 0, 1.2, 0, 6, 1.5, 0.5, 0.42, 0.33, 0.5);
  snd.boom(3.5, r.x1);
  if (hypot(hero.x - r.x1, hero.z - r.z1) > 3.6 - INSIDE || hero.dash > 0) return;
  shoveHero(hero.x - r.x1, hero.z - r.z1 + 0.01, 5, 0.35, 'rock', 22);
}
placeOrders('pit', {
  drum: drumOrder({
    // each at the southern edge of a sleeping block
    at: [
      [-18.3, 9.2],
      [18.3, 21.4],
      [30.5, -15.2],
      [-30.5, -27.4],
    ],
  }),
  // from the statue's workshop through the lanes to the gate in the rim. What gets through is painted on him.
  cart: cartOrder({
    pig: 'gold',
    ways: [
      [[-12.2, -30], [-12.2, 12.2], [-61.6, 12.2]], // prettier-ignore
      [[12.2, 36.6], [12.2, -12.2], [61.6, -12.2]], // prettier-ignore
    ],
    after: (o, stopped) => stopped || king.paint++,
  }),
  wakeme: wakeMe,
});
