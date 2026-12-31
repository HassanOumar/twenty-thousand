// ───────── what the orders of the Emperor need in a place (docs/FIGHT.md, 3): drum towers, the cart with the pot of colour and its gate.
// night/orders.js calls start, tick and end; how the things look is in places/scenery-orders.js. For any place:
//   placeOrders('x', { drum: drumOrder({ at: [[x, z, yaw], …] }), cart: cartOrder({ ways: [[[x, z], …, gate], …] }), own: { sec, can, start, tick, end, name, line } })
//   more for each: look(s, part) builds a part in your own way, after(o, stopped) = what your place changes for the rest of the night
// hittable({ x, z, r, n, hit(left, by), on() })   can be struck, dashed through or ringed; `n` blows bring it down. on() = can it be hit now?
const hitThings = [];
function hittable(o) {
  o.left = o.n ||= 1;
  o.wob = 0;
  o.dashed = 0;
  hitThings.push(o);
  return o;
}
// by: 'strike', 'dash', 'ring'
function blowAt(o, k, by) {
  if (o.left <= 0 || (o.on && !o.on())) return false;
  o.left = max(0, o.left - k);
  o.wob = 1;
  for (let q = 0; q < 9; q++) chip(o.x + rr(-0.6, 0.6), rr(1, 2.6), o.z + rr(-0.6, 0.6), rr(-4, 4), rr(2, 6), rr(-4, 4), rr(0.8, 1.8), R());
  puff(o.x, 1.4, o.z, 0, 1, 0, 2.6, 0.7, 0.62, 0.5, 0.36, 0.4);
  o.hit(o.left, by);
  emit('thinghit', { x: o.x, z: o.z, left: o.left, by });
  return true;
}
function strikeThings(s) {
  let any = false;
  for (const o of hitThings) if (s.inside(o.x, o.z, o.r)) any = blowAt(o, 1, 'strike') || any;
  return any;
}
// the blow aims at them too
strikeThings.at = (h, reach, look) => {
  for (const o of hitThings) {
    const d = hypot(o.x - h.x, o.z - h.z);
    if (d < reach + o.r && o.left > 0 && (!o.on || o.on())) look(o.x - h.x, o.z - h.z, max(0.3, d));
  }
};
struck.push(strikeThings);
on('ringblast', (b) => {
  if (state !== 'play') return;
  for (const o of hitThings) if (inRing(b.poly, o.x, o.z)) blowAt(o, b.ember > 2 ? 3 : 2, 'ring');
});
on('step', (dt) => {
  for (const o of hitThings) {
    o.wob = max(0, o.wob - dt * 2.2);
    if (hero.dash <= 0) o.dashed = 0;
    else if (!o.dashed && hypot(o.x - hero.x, o.z - hero.z) < o.r + 0.9) {
      o.dashed = 1;
      blowAt(o, 1, 'dash');
    }
  }
});
// the orders of the place where we are, as a list
const ordersHere = () => (place?.orders ? Object.values(place.orders) : []);
// their walls: added once, a broken thing no longer blocks the way
const orderWall = (w, up) => {
  w.pillar[0] = up ? w.x : 9999;
  walls(w.x, w.z, w.pillar[2] + 3);
};

// ───── the drum tower. It stands there from the start; when the order comes it is beaten, faster and faster, and the ranks round it fill with ink.
const DRUM = { see: 26, foot: 1.35, high: 3.4, big: 1.35 }; // how far one hears it, half the foot, how high the drum hangs, the radius of the drum
function drumOrder({ at, look, after, sec = 26 }) {
  const towers = at.map(([x, z, yaw = 0]) => ({ x, z, yaw, pillar: [x, z, DRUM.foot, 6.5, 'drum'], state: 'still' }));
  for (const w of towers)
    w.body = hittable({
      x: w.x,
      z: w.z,
      r: DRUM.foot,
      n: 3,
      on: () => w.here && (w.state === 'beats' || w.state === 'kept'),
      hit(left) {
        if (w.order) w.order.hits = left;
        if (!left) breaks(w);
      },
    });
  // they darken with ink, and with every beat they jump a little higher: one sees that the drum wakes them
  const stir = (w, k, hop = 0) =>
    near(w.x, w.z, DRUM.see, (i, dx, dz, d) => {
      if (st[i] || dead[i]) return;
      const close = clamp(1.6 - (d / DRUM.see) * 0.9, 0, 1);
      aw[i] = k * close;
      if (hop && !vy[i]) vy[i] = hop * close * (0.7 + 0.5 * R());
    });
  // do blocks still sleep beside it?
  const sleepy = (w) => squads.some((s) => s.n > 40 && hypot(s.x - w.x, s.z - w.z) < DRUM.see);
  const beat = (w, k) => {
    w.hit = 1;
    w.side = !w.side;
    beats.push({ x: w.x, z: w.z, r: DRUM.see, t: 0, life: 0.9 });
    emit('drumbeat', { x: w.x, z: w.z, k });
  };
  function breaks(w) {
    const o = w.order;
    w.state = 'broken';
    w.t = 0;
    w.order = null;
    orderWall(w, false);
    stir(w, 0);
    // the drum falls and rolls away from whoever struck it, through the ranks
    const a = atan2(w.x - hero.x, w.z - hero.z) + rr(-0.25, 0.25);
    w.drum = { x: w.x, y: DRUM.high, z: w.z, a, v: 9, vy: 2.5, turn: 0, run: 0 };
    for (let q = 0; q < 46; q++) chip(w.x + rr(-1.3, 1.3), rr(0.5, 5), w.z + rr(-1.3, 1.3), rr(-6, 6), rr(2, 9), rr(-6, 6), rr(1, 2.8), R());
    for (let q = 0; q < 7; q++) puff(w.x + rr(-1.5, 1.5), rr(0.4, 3), w.z + rr(-1.5, 1.5), rr(-1, 1), 1, rr(-1, 1), 4, 1.5, 0.5, 0.42, 0.33, 0.45);
    zone(w.x, w.z, 4.5, 400, 9, 6);
    snd.boom(4, w.x);
    if (o) o.stopped = true;
    else for (let k = 0; k < 14; k++) gems.push({ x: w.x + rr(-1, 1), z: w.z + rr(-1, 1), y: 2, v: max(1, need * 0.03), s: 0.9, g: 0, vx: rr(-6, 6), vz: rr(-6, 6), t: 0 }); // prettier-ignore
    emit('drumbreaks', { x: w.x, z: w.z });
  }
  const far = (w) => hypot(w.x - hero.x, w.z - hero.z);
  return {
    kind: 'drum',
    sec,
    towers,
    look,
    crush: breaks,
    // not while another tower stands right beside him: he would strike the wrong one
    // In the first nights only a near one, with somebody beside it whom it can wake
    can: () => towers.some((w) => w.state === 'still' && (orders.easy ? far(w) < 42 && sleepy(w) : far(w) < 60)) && !towers.some((w) => w.state === 'still' && far(w) < 13),
    start(o) {
      const l = towers.filter((w) => w.state === 'still');
      if (!l.length) return false;
      const off = (w) => abs(far(w) - (orders.easy ? 17 : 24)) + (sleepy(w) ? 0 : 20);
      l.sort((a, b) => off(a) - off(b));
      const w = l[0];
      Object.assign(w, { state: 'beats', order: o, next: beatIn(0.3, 4), t: 0 });
      w.body.left = w.body.n;
      Object.assign(o, { x: w.x, z: w.z, r: 4, tower: w, sec: o.sec || sec });
    },
    tick(o, dt) {
      const w = o.tower;
      if (w.state !== 'beats') return;
      w.t += dt;
      const k = clamp(w.t / (o.sec || sec), 0, 1);
      if ((w.next -= dt) > 0) return;
      w.next = beatIn(lerp(1.1, 0.28, k * k), k < 0.7 ? 4 : 2); // on the beat of the music (sound/beat.js)
      beat(w, k);
      stir(w, 0.05 + 0.19 * k, 1.6 + 2.6 * k);
    },
    end(o, stopped) {
      const w = o.tower;
      w.order = null;
      if (!stopped && w.state === 'beats') {
        w.state = 'kept';
        w.body.left = 2;
        w.next = 3;
        w.raise = 25;
      }
      after?.(o, stopped);
    },
    // for the rest of the night: a drum that was not silenced goes on
    step(dt) {
      for (const w of towers) {
        w.hit = max(0, (w.hit || 0) - dt * 5);
        if (w.state === 'broken') {
          w.t += dt;
          rollDrum(w.drum, dt);
        }
        if (w.state !== 'kept' || state !== 'play') continue;
        if ((w.next -= dt) <= 0) {
          w.next = beatIn(2.4, 8);
          beat(w, 0.5);
        }
        if ((w.raise -= dt) <= 0) {
          w.raise = 25;
          raise(1, far(w));
        }
      }
    },
    arrive(here) {
      for (const w of towers) {
        Object.assign(w, { state: 'still', order: null, drum: null, t: 0, hit: 0, here });
        w.body.left = w.body.n;
        w.pillar[0] = w.x;
      }
    },
    pillars: towers.map((w) => w.pillar),
  };
}
function rollDrum(d, dt) {
  if (!d || d.v <= 0) return;
  d.vy -= 16 * dt;
  d.y += d.vy * dt;
  const x = d.x,
    z = d.z;
  d.x += sin(d.a) * d.v * dt;
  d.z += cos(d.a) * d.v * dt;
  d.turn += (d.v * dt) / DRUM.big;
  if (d.y < DRUM.big) {
    d.y = DRUM.big;
    if (d.vy < -4) {
      puff(d.x, 0.3, d.z, 0, 1, 0, 4, 1.2, 0.5, 0.42, 0.33, 0.5);
      snd.boom(3, d.x);
    }
    d.vy = d.vy < -2.5 ? -d.vy * 0.45 : 0;
    d.v = max(0, d.v - 2.6 * dt);
    d.run += d.v * dt;
    cut(x, z, d.x, d.z, DRUM.big, 400, 10, 6);
  }
  if (max(abs(d.x), abs(d.z)) > HALF - 2.5) d.v = 0;
  for (const b of boxes) if (abs(d.x - b[0]) < b[2] + 1 && abs(d.z - b[1]) < b[3] + 1) d.v = 0;
}

// ───── the colour is gone: a grey wave runs from the gate over the whole place. After half a minute some of the colour comes back, less with every pot.
// For the painters: C.uDrain = fading.now() (x, z, how far the wave is, how much is gone), and in the shader DRAIN: c = drained(c, where it stands)
const fading = {
  x: 0,
  z: 0,
  r: 0,
  k: 0,
  rest: 0,
  hold: 0,
  now: () => (fading.k > 0 ? [fading.x, fading.z, fading.r, fading.k] : [0, 0, 0, 0]),
};
const DRAIN = `uniform vec4 uDrain;vec3 drained(vec3 c,vec2 p){if(uDrain.w<=0.)return c;float e=uDrain.z-length(p-uDrain.xy)+1.6*sin(p.x*.7+p.y*.31)+1.1*sin(p.y*.83-p.x*.27);if(e<-1.)return c;
 float l=dot(c,vec3(.30,.56,.14));c=mix(c,vec3(l)*mix(vec3(1.),vec3(.95,.99,1.06),.8),uDrain.w*smoothstep(-1.,.6,e));return c*(1.-.45*smoothstep(3.2,.0,abs(e))*step(uDrain.z,230.));}
`;
function fade(x, z) {
  Object.assign(fading, { x, z, r: 0, k: 1, hold: 30, rest: min(0.75, fading.rest + 0.35) });
  emit('colourgone', { x, z });
}
on('step', (dt) => {
  const f = fading;
  if (!f.k) return;
  f.r = min(400, f.r + dt * 42);
  if ((f.hold -= dt) < 0) f.k = max(f.rest, f.k - dt / 8);
});
onArrive(() => Object.assign(fading, { k: 0, rest: 0, hold: 0, r: 0 }));

// ───── the cart: a great pot of colour on wheels goes along one of the ways to its gate. The last point of a way is the gate.
const CART = { speed: 2.3, r: 1.5 }; // slow enough that whoever finishes his ring first still sees it
function cartOrder({ ways, look, after, pig = 'gold', sec, bars = false }) {
  const gates = ways.map((w) => {
      const [x, z] = w[w.length - 1],
        [a, b] = w[w.length - 2];
      return { x, z, yaw: atan2(a - x, b - z), open: 0, want: 0, state: 'shut' };
    }),
    // bars: the gate stands across a street, and once a pot has gone through nobody else does
    stops = bars ? gates.flatMap((g) => [-1.9, 0, 1.9].map((q) => ({ gate: g, x: g.x + q * cos(g.yaw), z: g.z - q * sin(g.yaw) }))) : [],
    c = { on: false, x: 0, z: 0, yaw: 0, s: 0, wheel: 0 },
    long = (w) => w.reduce((s, p, k) => (k ? s + hypot(p[0] - w[k - 1][0], p[1] - w[k - 1][1]) : 0), 0),
    along = (w, s) => {
      for (let k = 1; k < w.length; k++) {
        const [x, z] = w[k - 1],
          dx = w[k][0] - x,
          dz = w[k][1] - z,
          l = hypot(dx, dz);
        if (s <= l || k === w.length - 1) return [x + (dx * s) / l, z + (dz * s) / l, atan2(dx, dz)];
        s -= l;
      }
    };
  c.body = hittable({
    x: 0,
    z: 0,
    r: CART.r,
    n: 3,
    on: () => c.on && c.state === 'rolls',
    hit(left) {
      if (c.order) c.order.hits = left;
      splash(c.x, c.z, 0.5);
      c.held = 0.5; // it stands still for a moment
      if (!left) breaks();
    },
  });
  // Where it joins its way: outside the picture, but near enough to be reached (some 23 to 34 m from the hero), and with time enough to stop it.
  // A gate that has swallowed a pot stays shut. Null if there is nothing within 55 m
  function setsOut() {
    let best = null,
      least = 1e9;
    ways.forEach((w, k) => {
      if (gates[k].state === 'kept') return;
      const l = long(w);
      for (let s = 0; s <= max(0, l - 38); s += 3) {
        const [x, z] = along(w, s),
          d = hypot(x - hero.x, z - hero.z),
          bad = max(0, 23 - d) * 3 + max(0, d - 34) * 2 + abs(l - s - 56) * 0.3;
        if (d < 55 && bad < least) [least, best] = [bad, { k, s }];
      }
    });
    return best;
  }
  // colour flies out of the pot and stays on the ground
  function splash(x, z, k) {
    const p = PIG[pig];
    for (let q = 0; q < 40 * k; q++) part(x, 1.8, z, rr(-7, 7) * k, rr(3, 9), rr(-7, 7) * k, rr(0.6, 1.2), rr(0.1, 0.3), 0, 0.4, -14, ...p, 1);
    stain(x + rr(-1, 1), z + rr(-1, 1), 2 + 5 * k, pig, 0.9, true);
  }
  function breaks() {
    c.state = 'broken';
    c.t = 0;
    splash(c.x, c.z, 1);
    for (let k = 0; k < 6; k++) stain(c.x + rr(-6, 6), c.z + rr(-6, 6), rr(1.5, 4), pig, 0.9, true);
    for (let q = 0; q < 40; q++) chip(c.x + rr(-1.3, 1.3), rr(0.5, 2.5), c.z + rr(-1.3, 1.3), rr(-7, 7), rr(3, 9), rr(-7, 7), rr(1, 2.6), R());
    zone(c.x, c.z, 6, 400, 10, 6);
    snd.boom(4, c.x);
    if (c.order) c.order.stopped = true;
    emit('cartbreaks', { x: c.x, z: c.z });
  }
  const self = {
    kind: 'cart',
    sec: sec || long(ways[0]) / CART.speed + 1,
    gates,
    cart: c,
    ways,
    look,
    pig,
    can: () => (!c.on || c.state !== 'rolls') && !!setsOut(),
    start(o) {
      const at = setsOut();
      if (!at) return false;
      Object.assign(c, { on: true, state: 'rolls', way: ways[at.k], gate: gates[at.k], s: at.s, t: 0, order: o, held: 0 });
      c.body.left = c.body.n;
      [c.x, c.z, c.yaw] = along(c.way, c.s);
      c.gate.want = 1;
      Object.assign(o, { x: c.x, z: c.z, r: 3, sec: (long(c.way) - c.s) / CART.speed + 1.5, to: [c.gate.x, c.gate.z] });
    },
    tick(o, dt) {
      if (c.state !== 'rolls') return;
      c.t += dt;
      c.held = max(0, c.held - dt);
      const v = c.held > 0 ? 0 : CART.speed;
      c.s += v * dt;
      c.wheel += (v * dt) / 0.8;
      const [x, z, yaw] = along(c.way, c.s);
      c.x = c.body.x = o.x = x;
      c.z = c.body.z = o.z = z;
      c.yaw += clamp(((yaw - c.yaw + PI * 5) % TAU) - PI, -2 * dt, 2 * dt);
      if (v && R() < dt * 9) puff(x + rr(-1, 1), 0.2, z + rr(-1, 1), 0, 0.5, 0, 1, 0.8, 0.5, 0.42, 0.33, 0.3);
      if (R() < dt * 7) part(x, 2.4, z, rr(-1, 1), rr(1, 3), rr(-1, 1), rr(0.4, 0.9), rr(0.06, 0.14), 0, 0.4, -8, ...PIG[pig], 1);
      if (c.s >= long(c.way) - 0.1) o.carried = true;
    },
    end(o, stopped) {
      c.order = null;
      c.gate.want = 0;
      if (!stopped) {
        if (c.state === 'rolls') c.on = false;
        c.gate.state = 'kept';
        for (const w of stops) if (w.gate === c.gate && hypot(w.x - hero.x, w.z - hero.z) > 2) orderWall(w, true);
        snd.boom(2.5, c.gate.x);
        fade(c.gate.x, c.gate.z);
      }
      after?.(o, stopped);
    },
    step(dt) {
      for (const g of gates) g.open += clamp(g.want - g.open, -1.2 * dt, 0.7 * dt);
      if (c.state === 'broken') c.t += dt;
    },
    arrive() {
      Object.assign(c, { on: false, state: 'none', order: null });
      for (const g of gates) Object.assign(g, { open: 0, want: 0, state: 'shut', broken: false });
      for (const w of stops) w.pillar[0] = 9999;
    },
    pillars: stops.map((w) => (w.pillar = [9999, w.z, 1.1, 5, 'gate'])),
  };
  return self;
}

// ───── placeOrders('pit', { drum, cart, … }): the orders that can be given there; their walls go into the place. Everything stands again when a night begins
function placeOrders(id, l) {
  places[id].orders = l;
  for (const q of Object.values(l)) if (q.pillars) places[id].pillars.push(...q.pillars);
}
onArrive(() => {
  let moved = false;
  for (const p of Object.values(places))
    for (const q of Object.values(p.orders || {})) {
      if (p === place && q.pillars?.some((w) => w[0] > 9000)) moved = true;
      q.arrive?.(p === place);
    }
  if (moved) walls();
});
on('step', (dt) => {
  for (const q of ordersHere()) q.step?.(dt);
});
// a giant's step breaks a tower too
on('trample', (b) => {
  for (const q of ordersHere())
    for (const w of q.towers || [])
      if (w.state !== 'broken' && hypot(w.x - b.x, w.z - b.z) < b.r + 1) {
        w.body.left = 0;
        q.crush(w);
      }
});
