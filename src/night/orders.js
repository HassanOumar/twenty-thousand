// ───────── the Emperor's orders (docs/FIGHT.md, section 3): every 60 to 80 seconds something begins that the player can stop, or let happen
// Somebody's first night has none. From the second one on they come one kind after the other, alone, in a calm moment (`YOUNG`)
//   orders.now      the running one or null: { id, x, z, r, t (seconds left), sec, done: 0 runs, 1 stopped, -1 carried out, name, line, at, kind, wait }
//   orders.easy     one of the first nights of a life
//   orders.kept     how many were carried out tonight (the last giant wears a plate for each), orders.stopped: how many the player has stopped
//   event order     with that object, when it is given and once more when it is over
//   giveOrder(id)   'wake' (a drum), 'colours' (a cart), 'circle', or the place's own one
// A place offers its things in `places.<id>.orders = { drum, cart, <own> }`, each { sec, can(), start(o), tick(o, dt), end(o, stopped), name, line }:
// start() fills o.x, o.z, o.r; the thing sets o.stopped, or o.carried if it is through before the time is over; end() changes the place.
const orders = { now: null, kept: 0, stopped: 0, next: 0, bag: [], thing: null, guards: [], easy: false, given: 0 };
const PARTOF = { wake: 'drum', colours: 'cart' };
const thingOf = (id) => place.orders?.[PARTOF[id] || id] || ANYPLACE[id];
// what a place that has nothing of its own offers
const ANYPLACE = {
  wake: {
    sec: 26,
    start(o) {
      const p = pickSquad(30, 90, 46), // so far away that one has to set out at once
        s = p ? p.s : { x: hero.x + rr(-20, 20), z: hero.z - 20 },
        d = hypot(hero.x - s.x, hero.z - s.z) || 1;
      let x = s.x + ((hero.x - s.x) / d) * 7.6,
        z = s.z + ((hero.z - s.z) / d) * 7.6;
      for (let k = 0; k < 12 && solid[clampCell(x, z)]; k++) [x, z] = [within(x + rr(-3, 3)), within(z + rr(-3, 3))];
      Object.assign(o, { x, z, r: 2.2, hits: 3, beat: 0 });
      clearRound(x, z, 3);
      dust(x, z, 16, 2);
    },
    tick(o, dt) {
      const left = o.t / o.sec;
      o.bang = max(0, (o.bang || 0) - dt * 5);
      if ((o.beat -= dt) > 0) return;
      o.beat = beatIn(lerp(0.3, 1.1, left), left > 0.35 ? 4 : 2); // on the beat of the music
      o.bang = 1;
      // the ranks beside it stir with every beat
      near(o.x, o.z, 15, (i) => {
        if (!st[i] && R() < 0.35) vy[i] = max(vy[i], 1.1 + R() * 0.8 * (1 - left));
      });
    },
    hit(o) {
      dust(o.x, o.z, 8, 2);
      snd.gong(0.5);
      o.bang = 1.4;
      if (--o.hits <= 0) o.stopped = true;
    },
    end(o, stopped) {
      if (!stopped) return;
      for (let k = 0; k < 24; k++) chip(o.x + rr(-1, 1), rr(0.5, 2.5), o.z + rr(-1, 1), rr(-7, 7), rr(3, 9), rr(-7, 7), rr(1, 2.2), R());
    },
  },
  // a cart with a pot of colour crosses the field to the edge of the place; its guards walk with it
  colours: {
    sec: 24,
    start(o) {
      const alongX = R() < 0.5,
        d = R() < 0.5 ? 1 : -1,
        off = 13, // so far beside the hero it passes
        side = (v) => within(v + (abs(v + off) < HALF - 8 ? off : -off), 6),
        from = (v) => within(v - d * 20, 6),
        to = (v) => within(v + d * 26, 2.5);
      Object.assign(o, alongX ? { x: from(hero.x), z: side(hero.z) } : { x: side(hero.x), z: from(hero.z) }, { r: 1.6, hits: 3 });
      o.gx = alongX ? to(hero.x) : o.x;
      o.gz = alongX ? o.z : to(hero.z);
      clearRound(o.x, o.z, 3);
      dust(o.x, o.z, 16, 2);
    },
    tick(o, dt) {
      o.bang = max(0, (o.bang || 0) - dt * 5);
      const dx = o.gx - o.x,
        dz = o.gz - o.z,
        l = hypot(dx, dz);
      if (l < 1) return void (o.carried = true);
      const v = l / max(o.t, 0.5) + 0.05;
      o.vx = (dx / l) * v;
      o.vz = (dz / l) * v;
      o.x += o.vx * dt;
      o.z += o.vz * dt;
      o.a = atan2(dx, dz);
      o.roll = (o.roll || 0) + v * dt;
      near(o.x, o.z, 1.7, (i, ax, az, e) => {
        vx[i] += (ax / (e + 0.1)) * 3;
        vz[i] += (az / (e + 0.1)) * 3;
      });
    },
    hit(o) {
      dust(o.x, o.z, 8, 2);
      snd.shatter(o.x);
      o.bang = 1.4;
      if (--o.hits <= 0) o.stopped = true;
    },
    end(o, stopped) {
      if (stopped) explode(o.x, o.z, 6, 60 * hpMul(), 13, 'vermilion', 4);
    },
  },
  // The army closes a red circle round the hero: two ranks, and one place where hardly anybody stands. Out of it, or the ranks broken: stopped. Else a volley.
  circle: {
    sec: 10,
    can: () => dir.awake > 260 && !drills.some((f) => f.kind === 'noose' || f.kind === 'spiral' || f.kind === 'jaws' || f.kind === 'mill'),
    start(o) {
      const r = 11.5,
        list = [],
        slots = [],
        thin = R() * TAU;
      o.r = r;
      o.x = clamp(hero.x, r + 3 - HALF, HALF - r - 3);
      o.z = clamp(hero.z, r + 3 - HALF, HALF - r - 3);
      near(o.x, o.z, 36, (i, dx, dz, d) => {
        if (d > 6 && ty[i] === 0 && st[i] < 2 && (!fm[i] || drillAt[fm[i]]?.kind === 'host')) list.push([abs(d - r), i]);
      });
      for (const [q, step] of [
        [0, 0.72],
        [0.8, 0.78],
      ]) {
        const n = floor((TAU * (r + q)) / step);
        for (let k = 0; k < n; k++) {
          const t = (k / n) * TAU;
          if (cos(t - thin) > 0.93 && (q || k % 3)) continue; // the thin place: one man every two metres
          slots.push([sin(t) * (r + q), cos(t) * (r + q), t]);
        }
      }
      if (list.length < slots.length * 0.8) return false;
      list.sort((a, b) => a[0] - b[0]);
      list.length = min(list.length, slots.length);
      const men = list.map((p) => p[1]),
        turn = (i) => (atan2(px[i] - o.x, pz[i] - o.z) + TAU) % TAU;
      men.forEach(pullOut);
      stepBack(o.sec, 9);
      men.sort((a, b) => turn(a) - turn(b));
      slots.sort((a, b) => a[2] - b[2]);
      const f = muster('circle', men, null, { x: o.x, z: o.z, a: 0, r, top: 10, late: 1, free: 1 });
      if (!f) return false;
      men.forEach((i, k) => {
        const p = slots[floor((k * slots.length) / men.length)];
        ox[i] = p[0];
        oz[i] = p[1];
      });
      o.f = f;
      o.thin = thin;
      o.sign = omen({ x: o.x, z: o.z, r, dur: o.sec, circle: 1, flood: true, f() {} }); // pale, because it is large
      emit('blow', { wait: o.sec, x: o.x, z: o.z, by: 'volley' });
    },
    tick(o, dt) {
      // while they are still running to their places it goes with him: nobody simply walks out of it
      if (o.t > o.sec - 3) {
        const m = o.r + 3 - HALF,
          k = min(1, dt * 3);
        for (const q of [o, o.sign, o.f]) {
          q.x += (clamp(hero.x, m, -m) - q.x) * k;
          q.z += (clamp(hero.z, m, -m) - q.z) * k;
        }
        return;
      }
      if (hypot(hero.x - o.x, hero.z - o.z) > o.r + 1.2) o.stopped = true;
      if (o.f.n && o.f.n < o.f.n0 * 0.45) o.stopped = true;
    },
    end(o, stopped) {
      omens = omens.filter((q) => !q.circle);
      if (stopped) return dissolve(o.f, 2.5);
      // the sky goes dark with arrows, and they do not look whom they hit
      for (let k = 0; k < 90; k++) {
        const a = R() * TAU,
          d = sqrt(R()) * o.r,
          x = o.x + cos(a) * d,
          z = o.z + sin(a) * d;
        part(x, 3 + R() * 2, z, 0, -14, 0, 0.3, 0.05, 4, 0, 0, 0.1, 0.08, 0.08);
        if (k % 5 === 0) dust(x, z, 1, 0.8);
      }
      snd.boom(4, o.x);
      if (hypot(hero.x - o.x, hero.z - o.z) < o.r - INSIDE) heavy(HEAVY.volley[0], o.x, o.z, HEAVY.volley[1], 'volley');
      dissolve(o.f);
    },
  },
};
function clearRound(x, z, r) {
  near(x, z, r, (i, dx, dz, d) => {
    if (st[i] === 2) return;
    px[i] = x + (dx / (d || 1)) * (r + 0.3 + R());
    pz[i] = z + (dz / (d || 1)) * (r + 0.3 + R());
  });
}
// what every order gives or costs, whichever place it is in
const OUTCOME = {
  wake(o, stopped) {
    if (stopped) greatRing(o.x, o.z);
    else fromThere(o);
  },
  colours(o, stopped) {
    if (stopped) xp += max(0, priceNow() - xp); // a choice, for nothing
  },
};
// The drum has woken them: the sleepers round it get up, one block after the other. With hardly anybody left there, that whole side of the field gets up and
// storms at him instead. The blocks that are awake beside it have their flags half full already
function fromThere(o) {
  const [x, z] = toSide(o.x, o.z),
    beside = squads.filter((s) => s.n > 40 && hypot(s.x - o.x, s.z - o.z) < 26).sort((a, b) => hypot(a.x - o.x, a.z - o.z) - hypot(b.x - o.x, b.z - o.z));
  if (beside.length > 1)
    beside.slice(0, 4).forEach((s, k) =>
      setT('woken' + k, 0.15 + 0.4 * k, () => {
        if (state !== 'play') return;
        const who = sleepersOf(s);
        s.n = 0;
        for (const i of who) vy[i] = 3 + R();
        if (who.length > 20) hostOf(who);
      }),
    );
  else theWall({ n: 900, to: [-x, -z] });
  hosts()
    .filter((f) => f.mode === 1 && !f.fill && !f.wave && f.n > 50)
    .sort((a, b) => hypot(a.x - o.x, a.z - o.z) - hypot(b.x - o.x, b.z - o.z))
    .slice(0, 2)
    .forEach((f, k) => {
      Object.assign(f, { fill: 5 + k * 1.6, flag: 0.4 });
      emit('flagup', f);
    });
}
function greatRing(x, z, r = 9.5) {
  if (typeof hero.ember === 'number') hero.ember = 3;
  makeRing(
    Array.from({ length: 40 }, (_, k) => [x + cos((k / 40) * TAU) * r, z + sin((k / 40) * TAU) * r]),
    { mul: 3, great: true, soft: 1 },
  );
}
function giveOrder(id) {
  const T = thingOf(id);
  if (!T || orders.now || (T.can && !T.can())) return null;
  const o = { id, kind: id, at: 'given', x: hero.x, z: hero.z, r: 2, sec: T.sec || 26, t: 0, done: 0, name: T.name, line: T.line };
  if (T.start(o) === false) return null;
  o.t = o.wait = o.sec;
  orders.now = o;
  orders.given++;
  orders.thing = T;
  if (id !== 'circle') guardIt(o);
  setT('order2', 4 + R() * 4, () => state === 'play' && second(o));
  emit('order', o);
  return o;
}
// ── his guards: a row of heavy ones keeps itself between the hero and the thing, and one after the other lunges at him
function guardIt(o) {
  orders.guards = [];
  orders.lungeT = 1;
  const n = orders.easy ? 4 : min(13, 6 + floor(run / 50)),
    a = atan2(hero.x - o.x, hero.z - o.z);
  for (let k = 0; k < n; k++) {
    // two rows: the first shoulder to shoulder, the second in its gaps
    const row = k % 3 === 2 ? 1 : 0,
      off = ((k - (n - 1) / 2) * 0.72) / (o.r + 3),
      far = o.r + (row ? 2 : 3.2),
      i = add(within(o.x + sin(a + off) * far), within(o.z + cos(a + off) * far), 0, true);
    if (i < 0) return;
    // where shield bearers come, every second one is one
    setKind(i, comes(3) && k % 2 ? 3 : 2);
    mood[i] = STAND;
    orders.guards.push({ id: who[i], off, far });
  }
}
function stepGuards(o, dt) {
  const at0 = atan2(hero.x - o.x, hero.z - o.z);
  orders.lungeT -= dt;
  for (const g of orders.guards) {
    const i = at[g.id];
    if (!(i >= 0) || dead[i] || fm[i] || daze[i] > 0 || low[i] > 0 || mood[i] !== STAND) continue;
    const hx = hero.x - px[i],
      hz = hero.z - pz[i],
      d = hypot(hx, hz) + 0.01;
    ux[i] = hx / d;
    uz[i] = hz / d;
    if (g.t > 0) {
      g.t -= dt;
      continue;
    }
    if (d < 4.6 && orders.lungeT <= 0 && wayOut({ x: px[i], z: pz[i], a: atan2(hx, hz), len: 5, hw: 0.8, dur: 0.7 })) {
      orders.lungeT = lerp(2, 1.2, dir.press);
      g.t = 1.1;
      blowSoon({
        x: px[i],
        z: pz[i],
        len: 5,
        hw: 0.8,
        dur: 0.7,
        by: 'guard',
        f(q) {
          const k = at[g.id];
          if (!(k >= 0) || dead[k] || daze[k] > 0 || low[k] > 0) return;
          vx[k] += sin(q.a) * 14;
          vz[k] += cos(q.a) * 14;
          if (inRed(q)) heavy(HEAVY.guard[0], q.x, q.z, HEAVY.guard[1], struckBy(k, 'guard'));
        },
      });
      continue;
    }
    const a = at0 + g.off,
      dx = o.x + sin(a) * g.far - px[i],
      dz = o.z + cos(a) * g.far - pz[i],
      l = hypot(dx, dz) + 0.01,
      v = min(4.2, l * 5);
    vx[i] += ((dx / l) * v - vx[i]) * min(1, dt * 10);
    vz[i] += ((dz / l) * v - vz[i]) * min(1, dt * 10);
  }
}
// From the middle of a later night on something else comes at the same time, so that one has to choose. Nobody who also wants to be found: there is only one mark
function second(o) {
  if (orders.easy || run < 150 || orders.now !== o || dir.backT > 0 || dir.mercy >= 0.5) return;
  if (comes(8) && R() < 0.5) return SCENE.riders({ n: 1 });
  const f = nextFlag(hosts());
  if (!f) return;
  f.fill = 6;
  f.flag = 0.001;
  emit('flagup', f);
}
function endOrder(o, stopped) {
  o.done = stopped ? 1 : -1;
  o.at = stopped ? 'stopped' : 'done';
  orders.now = null;
  orders[stopped ? 'stopped' : 'kept']++;
  orders.next = run + (lerp(40, 28, dir.press) + R() * 8) * (1 - 0.35 * dir.keen);
  orders.thing.end?.(o, stopped);
  OUTCOME[o.id]?.(o, stopped);
  // the guards have nothing to guard any more
  for (const { id } of orders.guards) {
    const i = at[id];
    if (i >= 0 && !dead[i] && !fm[i] && mood[i] === STAND) mood[i] = CHASE;
  }
  orders.guards = [];
  emit('order', o);
}
// a blow against the thing: by the brush (`strike`), by a dash, by a ring
const hitOrder = () => orders.now && !orders.now.done && orders.thing.hit?.(orders.now);
on('ringblast', (b) => {
  const o = orders.now;
  if (o && !b.soft && orders.thing.hit && inRing(b.poly, o.x, o.z)) for (let k = 0; k < (b.ember ? 3 : 2); k++) if (!o.stopped) hitOrder();
});
{
  // the plain things take blows by themselves; those of the places look after it on their own
  const plain = () => (orders.now && orders.thing === ANYPLACE[orders.now.id] && orders.thing.hit ? orders.now : null),
    f = (s) => {
      const o = plain();
      if (!o || !s.inside(o.x, o.z, o.r)) return false;
      hitOrder();
      return true;
    };
  f.at = (h, reach, look) => {
    const o = plain(),
      d = o && hypot(o.x - h.x, o.z - h.z);
    if (o && d < reach + o.r) look(o.x - h.x, o.z - h.z, max(d - o.r, 0.3));
  };
  struck.push(f);
}
on('dash', () => (orders.dashed = 1));
on('reset', () => Object.assign(orders, { now: null, thing: null, guards: [], kept: 0, stopped: 0, bag: [], next: 48, given: 0 }));
on('travelled', () => Object.assign(orders, { now: null, thing: null, guards: [], next: run + 30 }));
// the first nights of a life, by their number: so many orders at most. After them there are more, and every place has its own as well
const YOUNG = { 0: 0, 1: 0, 2: 2, 3: 3, 4: 3 },
  LEARN = ['wake', 'colours', 'circle']; // the kinds in the order in which he meets them
// nothing else wants something from him: no giant, no captain, no choice that waits, no side that runs, nothing red under him, nothing that he has to find
// (the horde never leaves him alone: whoever has waited long enough for his first order gets it all the same)
const quiet = () => !giants.some((g) => g.alive) && !dir.captain && !due() && !onRed() && !shrineLead() && !hero.hat && (calmNow() || (!orders.given && run > 58));
function stepOrders(dt) {
  const o = orders.now;
  if (o) {
    o.t = max(0, o.t - dt);
    o.wait = o.t;
    orders.thing.tick?.(o, dt);
    stepGuards(o, dt);
    if (hero.dash > 0 && orders.dashed && hypot(o.x - hero.x, o.z - hero.z) < o.r + 1) {
      orders.dashed = 0;
      hitOrder();
    }
    if (o.stopped || o.carried || o.t <= 0) endOrder(o, !!o.stopped);
    return;
  }
  const most = botOn ? undefined : YOUNG[save.get('sum.nights', 0)]; // this night is counted already
  orders.easy = most !== undefined;
  if (orders.easy && (orders.given >= most || hero.hp < hero.max / 2 || !quiet())) return;
  if (tick % 30 || run < orders.next || hero.hat?.by >= 0 || dir.backT > 0 || dir.main || dir.lead || arenaNow() || inBlows() || still() || !mayCome('order')) return;
  if (!orders.bag.length) {
    const own = Object.keys(place.orders || {}).filter((k) => k !== 'drum' && k !== 'cart'),
      met = (k) => save.get('told.order-' + k, 0),
      fresh = LEARN.filter((k) => !met(k));
    orders.bag = (orders.easy ? LEARN.filter(met) : [...LEARN, ...own]).filter(thingOf).sort(() => R() - 0.5);
    // One new kind in a night, and it comes first. If there is no good place for it, the next one may come 15 s later
    if (orders.easy && !orders.given) orders.bag = fresh.filter((k, i) => run > 45 + 15 * i).concat(orders.bag);
  }
  if (!orders.easy) return void (giveOrder(orders.bag.shift()) || (orders.next = run + 4));
  // calm moments are rare: everything that is possible is tried at once
  const given = orders.bag.some((k) => giveOrder(k));
  orders.bag = [];
  if (!given) orders.next = run + 1;
}

// ── what the plain ones look like: a drum on four legs, a cart with a pot of colour. The places build better ones
let orderGear = null;
const ORDER_MESH = {
  wake(m) {
    for (const [x, z] of [
      [-1.1, -1.1],
      [1.1, -1.1],
      [-1.1, 1.1],
      [1.1, 1.1],
    ])
      m.box(x, 0.9, z, 0.12, 0.9, 0.12, 0, 7, 0.8);
    const barrel = [
        [0, 1.7],
        [1.25, 1.7],
        [1.6, 2.4],
        [1.25, 3.1],
        [0, 3.1],
      ],
      skin = [
        [1.3, 3.0],
        [1.34, 3.16],
        [0, 3.18],
      ];
    return m.lathe(barrel, 16, 0, 3).lathe(skin, 16, 0, 0);
  },
  colours(m) {
    m.box(0, 0.75, 0, 0.85, 0.09, 1.3, 0, 7);
    for (const x of [-0.95, 0.95]) for (const z of [-0.7, 0.7]) m.box(x, 0.5, z, 0.07, 0.5, 0.5, 0, 7).box(x, 0.5, z, 0.08, 0.3, 0.3, 0, 9);
    const pot = [
      [0.5, 0.84],
      [0.85, 1.4],
      [0.8, 2],
      [0.5, 2.3],
      [0.6, 2.42],
      [0, 2.3],
    ];
    return m.lathe(pot, 14, 0, 3);
  },
};
const plainOrder = () => orders.now && orders.thing === ANYPLACE[orders.now.id] && ORDER_MESH[orders.now.id] && orders.now;
on('lights', () => {
  const o = plainOrder();
  if (!o) return;
  if (!orderGear) {
    orderGear = {};
    for (const k in ORDER_MESH) {
      const inst = new Inst(1, 3);
      orderGear[k] = { inst, mesh: ORDER_MESH[k](new Mesh()).done(inst) };
    }
  }
  const g = orderGear[o.id].inst;
  g.d.set([o.x, 0, o.z, 0, 0, 0, sin(o.a || 0), cos(o.a || 0), 0, 1 + 0.07 * (o.bang || 0), 0.3, 0], 0);
  g.n = 1;
  g.send();
  ringSign(o.x, o.z, o.r + 1.4, 1);
});
on('drawSolid', () => {
  const o = plainOrder();
  if (!o || !orderGear) return;
  pAct.use({ uAnim: 0, uAtk: 0.02, uCrack: 0.3, uGlow: 0.4 });
  orderGear[o.id].mesh.draw(1);
});
