// Players made of code, to find out how hard a night is.   node tools/bots.mjs [who] [night] [rounds] [first seed] [--html=file] [--sec=600] [--vows=a,b] [--kind=endless] [--face=rain] [--long] [--code=anything, run inside the game first]
//   who: newcomer (the first time in his life), beginner (slow, clumsy, draws a ring now and then), good (looks ahead, dodges, draws well), ringer (thinks of nothing but rings), all
//   --shop=3,3,2 has bought so many steps in the workshop (ring, weapon, me)
//        person: like somebody who plays for the first time. Everything reaches the hands 0.35 s late, half of the dangers are not noticed,
//        every fourth ring does not close, choices are made at random.   --as=delay:0.25,blind:0.3,slip:0.15 makes the same person better
// Prints per round: how it ended and when, soldiers broken, rings, times of the choices, giants, and what took the health away.
import path from 'node:path';
import { load, rest } from './sim.mjs';

// Runs inside the game. The bot only uses the keys, so it can do what a person can do: eight directions and the dash.
export const brain = `(() => {
  const S = {
    // the very first time: away from the thickest crowd, a blow when three are near, a ring every 8 to 10 s, everything 0.6 s late; what red means he learns in the first minute
    newcomer: { every: 15, see: 0.5, noise: 2.6, rest: 5.6, dash: 0.08, dodge: 0.8, pick: 'any', delay: 0.6, blind: 0.5, learns: 60, slip: 0.3, hit: 0.6, time: 0, jobs: 0.5, near: 2, flee: 6 },
    beginner: { every: 17, see: 0.6, noise: 3, rest: 5.5, dash: 0.06, dodge: 0.6, pick: 'any', hit: 0.5, time: 0, jobs: 0.5 },
    person: { every: 14, see: 0.6, noise: 2.2, rest: 3.5, dash: 0.3, dodge: 1, pick: 'any', delay: 0.35, blind: 0.5, slip: 0.25, hit: 0.75, time: 0.3, off: 0.22, jobs: 0.75 },
    good: { every: 8, see: 1, noise: 1, rest: 1.8, dash: 0.6, dodge: 1, pick: 'good', hit: 1, time: 0.75, off: 0.09, jobs: 1 },
    ringer: { every: 6, see: 1, noise: 0.5, rest: 0.4, dash: 0.7, dodge: 1, pick: 'good' },
  }[WHO];
  Object.assign(S, AS);
  let dice = 9001 + R() * 1e6;
  const luck = () => (dice = (dice * 16807) % 2147483647) / 2147483647, // his own, so that he does not change the game's
    late = [], // what the hands will do, and when
    notices = (o) => !S.blind || (o.noticed ??= run > (S.learns || 0) && luck() >= S.blind);
  // older builds do not have everything yet
  const omensNow = () => (typeof omens === 'object' ? omens : []),
    wetAt = (x, z) => typeof isWet === 'function' && isWet(x, z),
    viewYaw = () => (typeof turn === 'object' ? turn.yaw || 0 : 0); // the keys steer in the picture, which may have turned (look/turn.js)
  // hit: how often the hand strikes when somebody is in reach; time: of so many heavy blows he tries to dash right through one, off: by so many seconds he is
  // too early or late; jobs: of so many orders of the Emperor he does something about it
  const log = { ups: [], rings: [], by: {}, giant: 0, giantDown: 0, low: 1, cut: 0, goals: 0, inRings: 0, sizes: [] },
    b = { plan: null, rest: 2, dir: 0 },
    old = hitHero;
  hitHero = (d, by) => {
    const h = hero.hp;
    old(d, by);
    const l = h - hero.hp;
    if (l > 0) {
      const k = by || (d > 3 ? 'blow' : 'crowd');
      if (k === 'crowd') {
        // who was it?
        const c = {};
        let n = 0;
        near(hero.x, hero.z, 1.1, (i) => {
          if (st[i] === 2) return;
          const f = typeof fm === 'object' && drillAt[fm[i]],
            w = !st[i] ? 'asleep' : f ? f.kind + (f.kind === 'host' ? f.mode : '') : ty[i] ? KIND?.[ty[i]].id : ['chaser', 'marcher', 'holder', 'charger', 'keeper', 'fleer', 'runner', 'stander'][mood[i]] || 'crowd';
          c[w] = (c[w] || 0) + 1;
          n++;
        });
        for (const w in c) log.by[w] = (log.by[w] || 0) + (l * c[w]) / n;
        return;
      }
      log.by[k] = (log.by[k] || 0) + l;
    }
  };
  on('chose', () => log.ups.push(+run.toFixed(0)));
  on('ringblast', (r) => {
    log.inRings += r.kills;
    if (!r.soft && r.n > 4) log.rings.push(r.kills);
    if (!r.soft && (r.ember || 0) > 2) (log.full ||= []).push(r.kills);
    if (r.kills > 25) log.sizes.push([+run.toFixed(0), Math.round(r.area), r.n, r.kills]);
  });
  on('giantrise', () => (log.giant ||= +run.toFixed(0)));
  on('giantfall', () => (log.giantDown ||= +run.toFixed(0)));
  on('swept', () => log.cut++);
  on('goaldone', () => log.goals++);
  on('goalnew', () => (log.shrines = (log.shrines || 0) + 1));
  on('ring', () => b.plan && (b.plan.got = 1));
  Object.assign(log, { hits: 0, through: 0, heavy: 0, orders: [0, 0], captains: 0, hats: [0, 0, 0] });
  on('strike', () => log.hits++);
  on('through', () => log.through++);
  on('thrown', () => log.heavy++);
  on('order', (o) => o.done && log.orders[o.done > 0 ? 0 : 1]++);
  on('captain', (c) => c.at === 'falls' && log.captains++);
  on('heart', (q) => q.at === 'opens' && (log.hearts = (log.hearts || 0) + 1));
  on('hat', (q) => log.hats[{ off: 0, taken: 1, back: 2 }[q.at]]++);
  // what calls him away from drawing: the thing of an order, a captain near by, the hat, the open heart of a giant
  function job() {
    const h = hero,
      o = typeof orders === 'object' ? orders.now : null;
    const heart = big().find((g) => g.heart > 0 && g.core);
    if (heart) return { x: heart.core[0], z: heart.core[1], r: 1.5, now: 1, rush: 22 }; // everybody runs there, whatever stands in the way
    if (o && (o.job ??= luck() < S.jobs)) {
      if (o.id === 'circle') {
        const a = o.thin ?? 0;
        return { x: o.x + sin(a) * (o.r + 5), z: o.z + cos(a) * (o.r + 5), r: 1, now: 1 };
      }
      return { x: o.x, z: o.z, r: (o.r || 1.5) + 1.6, now: hypot(o.x - h.x, o.z - h.z) < 9 };
    }
    // little health and green smoke: that first, and a ring round it
    const s = h.hp < h.max * 0.45 && goals.find((q) => q.kind === 'shrine' && !q.done);
    if (s) return { x: s.x, z: s.z, r: s.r + 1.5 };
    // the Emperor sits on his throne and waits until one comes: the gold arrow shows the way, and everybody follows it
    if (dir.lead) return { x: dir.lead.x, z: dir.lead.z + 24, r: 8 };
    const b = dir.boss;
    if (b?.alive && b.K.sits && hypot(b.x - h.x, b.z - h.z) > 34) return { x: b.x, z: b.z + 22, r: 6 };
    const c = typeof dir === 'object' && dir.captain;
    if (c && c.open > 0) return { x: c.x, z: c.z, r: 1.8, now: 1 };
    if (h.hat && h.hat.t > 1 && hypot(h.hat.x - h.x, h.hat.z - h.z) < (h.hat.by >= 0 ? 16 : 9)) return { x: h.hat.x, z: h.hat.z, r: 0.5 };
    if (c && hypot(c.x - h.x, c.z - h.z) < 7) return { x: c.x, z: c.z, r: 3.4 };
    return null;
  }
  // the hand on the brush, and the dash at the last moment
  function fight() {
    const h = hero;
    if (typeof strike !== 'function') return;
    for (const o of omensNow()) {
      if (!o.blow || !notices(o)) continue;
      o.dashAt ??= luck() < S.time ? o.dur - 0.13 + (luck() + luck() - 1) * 2 * S.off : 99;
      if (o.t >= o.dashAt && inOmen(o, h.x, h.z, 0.4)) {
        o.dashAt = 99;
        const a = atan2(h.x - o.x, h.z - o.z) + 1.2 - viewYaw();
        keys.KeyD = sin(a) > 0.4 ? 1 : 0;
        keys.KeyA = sin(a) < -0.4 ? 1 : 0;
        keys.KeyS = cos(a) > 0.4 ? 1 : 0;
        keys.KeyW = cos(a) < -0.4 ? 1 : 0;
        dash();
      }
    }
    // the blow of a giant: the same, his last one brings him to his knee
    const gb = big().find((g) => g.blow && !g.blow.landed)?.blow;
    if (gb && typeof underBlow === 'function') {
      gb.dashAt ??= luck() < S.time ? 0.13 + (luck() + luck() - 1) * 2 * S.off : -1;
      if (gb.wait <= gb.dashAt && underBlow(gb)) {
        gb.dashAt = -1;
        dash();
      }
    }
    // the Wheel is on its way: the blow is where it is, not where the sign was
    const w = rolling();
    if (w && w.blow.dashAt !== -1 && hypot(h.x - w.x, h.z - w.z) < 33 * w.S * (0.13 + max(0, S.off - 0.1)) + 2.8 * w.S) {
      w.blow.dashAt = -1;
      if (luck() < S.time && inLaneOf(w, h.x, h.z)) dash();
    }
    // fire on the line: a blow lets go of it, if he sees it and is not about to close the ring
    const fire = typeof line === 'object' && line.fire;
    if (fire) {
      fire.see ??= luck() < S.hit ? (S.delay || 0.15) + luck() * 0.5 : 99;
      if (fire.t > fire.see && !(b.plan && b.plan.run > TAU * 0.7)) strike();
    }
    if (tick % 4) return;
    let n = 0;
    near(h.x, h.z, 3, (i) => (st[i] === 1 ? (n += 1) : 0));
    const j = b.job,
      c = typeof dir === 'object' && dir.captain,
      at = j && hypot(j.x - h.x, j.z - h.z) < (j.rush ? 5.5 : j.r + 1.2), // a heart is as wide as a cart
      him = c && hypot(c.x - h.x, c.z - h.z) < 3.8;
    // while he draws he only strikes himself free
    if ((at || (him && (c.open > 0 || novice)) || n > (b.plan ? 4 : S.near || 1)) && luck() < S.hit) strike();
  }
  const wonders = () => (typeof goals === 'object' ? goals.filter((q) => !q.done) : []),
    big = () => giants.filter((g) => g.alive !== false),
    novice = WHO === 'beginner' || WHO === 'person' || WHO === 'newcomer';
  const rolling = () => big().find((g) => g.mode === 'charge' && g.blow?.landed && !g.blow.over && g.blow.way),
    inLaneOf = (g, x, z) => {
      const s = sin(g.blow.a),
        c = cos(g.blow.a),
        on = (x - g.x) * s + (z - g.z) * c;
      return on > 0 && on < 24 && abs((x - g.x) * c - (z - g.z) * s) < 3.4 * g.S;
    };
  const dens = (x, z, r) => {
    let n = 0;
    near(x, z, r, (i) => {
      if (st[i] !== 2) n += st[i] ? 1 : 0.5;
    });
    return n;
  };
  const inRain = () => typeof rainOn === 'function' && rainOn();
  const danger = (x, z) => {
    let s = 0;
    for (const o of omensNow()) if (!o.soft && inOmen(o, x, z, 0.7) && notices(o)) s += 14 * (0.4 + o.t / o.dur) * S.dodge;
    const W = rolling();
    if (W && notices(W.blow) && inLaneOf(W, x, z)) s += 20 * S.dodge;
    for (const g of rings) if (!g.mine && notices(g) && abs(hypot(x - g.x, z - g.z) - g.r) < 1.6) s += 14;
    const A = big().find((g) => g.arena)?.arena; // the shields round a giant
    if (A && hypot(x - A.x, z - A.z) > A.r - 1.2) s += 16;
    if (inRain() && storm.red(x, z)) s += 12 * S.dodge; // the next lightning runs through this water
    for (const g of glow) if (g.flat && notices(g) && hypot(x - g.x, z - g.z) < g.R + 0.6) s += 12 * S.dodge;
    return s;
  };
  // the gold arrow shows him the shrine
  const healer = () => (typeof shrineLead === 'function' && shrineLead()) || null;
  // is there something worth a ring?
  function plan() {
    const H = healer();
    if (H && hypot(H.x - hero.x, H.z - hero.z) < 9 && luck() < 0.7) {
      const r = 3.6;
      return { ...H, r, at: () => r, dir: luck() < 0.5 ? 1 : -1, a: atan2(hero.z - H.z, hero.x - H.x), run: 0, t: 0 };
    }
    let best = null,
      bs = novice ? 14 : 18;
    for (let k = 0; k < 34 * S.see; k++) {
      let r = rr(2.6, min(8.5, (line.max * 0.86) / TAU));
      const e = HALF - r - 1.5;
      let a = R() * TAU,
        d = rr(2, 13),
        x = hero.x + cos(a) * d,
        z = hero.z + sin(a) * d;
      const special = [...wonders(), ...big()].filter((q) => hypot(q.x - hero.x, q.z - hero.z) < 13);
      if (special.length && k % 3 === 0) ({ x, z } = special[k % special.length]);
      if (abs(x) > e || abs(z) > e) continue;
      const A = big().find((g) => g.arena)?.arena;
      if (A && hypot(x - A.x, z - A.z) > A.r - r - 0.5) continue;
      // a block of the host: round it, in the lanes
      let sq = 0;
      const m = big().flatMap((g) => g.marks || []).filter((q) => hypot(q[0] - hero.x, q[1] - hero.z) < 17);
      let mark = 0;
      if (m.length && k % 2) {
        [x, z] = m[k % m.length];
        r = min(max(m[k % m.length][2] + 1.6, 3), (line.max * 0.86) / TAU);
        mark = novice ? 30 : 90;
      } else if (typeof FIELD === 'number' && k % 2 === 0) {
        const f = drills[(R() * drills.length) | 0];
        if (f?.kind !== 'host' || f.mode !== 1 || toHero(f) > 19 || hypot(f.gx - f.x, f.gz - f.z) > 1) continue;
        ({ x, z } = f);
        r = 6.1;
        sq = 1;
      }
      const at = (q) => r * (sq ? min(1 / max(abs(cos(q)), abs(sin(q))), 1.24) : 1);
      let n = dens(x, z, r * 0.92),
        cost = 0,
        bad = 0;
      n += mark;
      if (mark) cost -= 12;
      for (const q of wonders()) if (hypot(q.x - x, q.z - z) < r * 0.75) n += novice ? 12 : 45;
      for (let q = 0; q < 12; q++) {
        const X = x + cos((q / 12) * TAU) * at((q / 12) * TAU),
          Z = z + sin((q / 12) * TAU) * at((q / 12) * TAU),
          c = clampCell(X, Z);
        if (solid[c]) bad = 1;
        cost += awc[c] + cnt[c] * 0.4 + (wetAt(X, Z) ? 12 : 0);
      }
      if (bad) continue;
      // water at its edge carries the sparks to everybody who stands in it
      if (inRain() && !novice) {
        const from = wetCells(x, z, r + 0.5, (X, Z) => hypot(X - x, Z - z) > r * 0.4);
        if (from.length) for (const c of chainFrom(from, RAIN.far[hero.ember || 0])) n += 0.4 * (start[c + 1] - start[c]);
      }
      // a row of crackers at its edge takes the street along
      if (!novice && typeof festOn === 'function' && festOn()) {
        const t = fest.touch(x, z, r + 1);
        if (t && abs(hypot(t[0].x0 + t[0].c * t[1] - x, t[0].z0 + t[0].e * t[1] - z) - r) < r) n += 40;
      }
      const s = n - cost * 1.5 - abs(hypot(hero.x - x, hero.z - z) - r) * 2 - r * 1.2;
      if (s > bs) {
        bs = s;
        best = { x, z, r, at, mark, dir: R() < 0.5 ? 1 : -1, a: atan2(hero.z - z, hero.x - x), run: 0, t: 0 };
      }
    }
    return best;
  }
  function think() {
    // a giant is out of breath and his circle lights up: he drops what he is drawing and goes there at once, as anybody does who hears the bell
    for (const g of big()) {
      if (g.mode !== 'rest') g.botSaw = 0;
      else if (!g.botSaw && g.marks?.length && g.mt > (S.delay || 0.15)) {
        g.botSaw = 1;
        if (luck() < S.jobs) {
          b.plan = null;
          b.rest = 0;
        }
      }
    }
    const h = hero,
      G = big().find((g) => g.marks?.length && !(g.heart > 0)),
      j = (b.job = job());
    // the first circle is drawn for him on the ground: most people do what it says
    const L = novice && !b.plan && !b.taught && run > 2.5 && typeof dir === 'object' && dir.lesson;
    if (L) {
      b.taught = 1;
      const r = L.r + 0.5;
      if (luck() < 0.85) b.plan = { x: L.x, z: L.z, r, at: () => r, dir: luck() < 0.5 ? 1 : -1, a: atan2(h.z - L.z, h.x - L.x), run: 0, t: 0 };
    }
    let p = j?.now ? (b.plan = null) : b.plan;
    // a giant is out of breath: round his foot, at once
    b.openT = G ? (b.openT || 0) + S.every / 60 : 0;
    if (G && !j?.now && b.openT > (S.delay || 0.1) + 0.2 && !p?.mark) {
      const m = G.marks.slice().sort((a, c) => hypot(a[0] - h.x, a[1] - h.z) - hypot(c[0] - h.x, c[1] - h.z))[0],
        r = min(max(m[2] + (novice ? 1.2 : 0.5), 2.6), (line.max * 0.86) / TAU);
      p = b.plan = { x: m[0], z: m[1], r, at: () => r, mark: 1, dir: luck() < 0.5 ? 1 : -1, a: atan2(h.z - m[1], h.x - m[0]), run: 0, t: 0 };
    }
    let gx = 0,
      gz = 0,
      w = 0;
    if (p) {
      p.t += S.every / 60;
      if (p.mark) {
        // the foot moves: stay round it
        const m = big().flatMap((g) => g.marks || []).sort((a, b) => hypot(a[0] - p.x, a[1] - p.z) - hypot(b[0] - p.x, b[1] - p.z))[0];
        if (m && hypot(m[0] - p.x, m[1] - p.z) < 5) [p.x, p.z] = m;
      }
      const a = atan2(h.z - p.z, h.x - p.x),
        l = hypot(h.x - p.x, h.z - p.z);
      let da = (a - p.a) * p.dir;
      da = atan2(sin(da), cos(da));
      if (l < p.r * 1.6) p.run += da;
      p.a = a;
      const aim = a + p.dir * (l > p.r * 1.35 ? 0.2 : min(0.75, 2.6 / p.r));
      let X = p.x + cos(aim) * p.at(aim),
        Z = p.z + sin(aim) * p.at(aim);
      // on the path: from here on the line counts. Nearly round: straight to where it began
      const end = line.pts[line.pts.length - 1];
      if (p.from === undefined && end && abs(l - p.at(a)) < 1.5) {
        p.from = end[3];
        p.run = 0;
      }
      if (S.slip && p.slip === undefined) p.slip = luck() < S.slip;
      if (p.slip && p.run > TAU * 0.8) log.slips = (log.slips || 0) + (p.t = 99) / 99;
      if (p.run > TAU * (novice ? 0.85 : 0.74)) {
        const f = line.pts.find((v) => v[3] >= p.from + 0.5);
        if (f) [X, Z] = f;
      }
      const q = hypot(X - h.x, Z - h.z) || 1;
      gx = (X - h.x) / q;
      gz = (Z - h.z) / q;
      w = 9;
      log.plans = (log.plans || 0) + (p.t < S.every / 59 ? 1 : 0);
      if (p.run > TAU * 1.25 || p.t > 11 || p.got) {
        if (p.got) log.done = (log.done || 0) + 1;
        b.plan = null;
        b.rest = S.rest * rr(0.6, 1.4);
      }
    } else if (!j?.now && (b.rest -= S.every / 60) <= 0 && h.hp > h.max * 0.25) {
      b.plan = plan();
      if (!b.plan) b.rest = 0.7;
    }
    // where the crowd is thickest: away from there
    let thick = null,
      most = 6;
    if (S.flee && !p && !j)
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4,
          n = dens(h.x + cos(a) * 6, h.z + sin(a) * 6, 3.2);
        if (n > most) {
          most = n;
          thick = a;
        }
      }
    let bs = -1e9,
      ba = 0,
      bk = 0;
    const hx = (keys.KeyD || 0) - (keys.KeyA || 0),
      hz = (keys.KeyS || 0) - (keys.KeyW || 0);
    for (let k = 0; k < 8; k++) {
      // where the eight directions of the keys lead on the ground: the picture may have turned, and what he holds already goes on as it was
      const q = (k * PI) / 4,
        a = q - (Math.round(cos(q)) === hx && Math.round(sin(q)) === hz ? 0 : viewYaw()),
        c = cos(a),
        s0 = sin(a);
      // (awc counts those who sit in a giant, too: round his golden circle and to his heart nobody is afraid of them)
      let s = cos(a - b.dir) * 1.2 + (c * gx + s0 * gz) * w + rr(-S.noise, S.noise);
      for (const d of novice ? [1.5, 3.5] : [1.2, 2.4, 4, 7, 11]) {
        const x = h.x + c * d,
          z = h.z + s0 * d;
        if (abs(x) > HALF - 2.5 || abs(z) > HALF - 2.5) {
          s -= 40 / d;
          continue;
        }
        const q = clampCell(x, z);
        if (solid[q]) s -= 26 / d;
        s -= ((awc[q] + awc[q + 1] + awc[q - 1] + awc[q + GW] + awc[q - GW]) * (p?.mark || j?.rush ? 0.05 : p ? 1.6 : 3.4)) / d;
        if (d < 5) s -= danger(x, z);
      }
      if (thick !== null) s -= cos(a - thick) * S.flee;
      if (!p) {
        let n = 0;
        for (let g = 0; g < gems.length && n < 30; g += 5) {
          const x = gems[g].x - h.x,
            z = gems[g].z - h.z,
            l = hypot(x, z);
          if (l < 13 && l > 1) {
            n++;
            s += ((x * c + z * s0) / l / (2 + l)) * 5;
          }
        }
        s -= hypot(h.x + c * 6, h.z + s0 * 6) * 0.05;
        if (j) {
          const x = j.x - h.x,
            z = j.z - h.z,
            l = hypot(x, z) + 0.01;
          if (l > j.r) s += ((x * c + z * s0) / l) * (j.rush || 7);
        }
        for (const q of wonders()) {
          const x = q.x - h.x,
            z = q.z - h.z,
            l = hypot(x, z);
          if (l > (healer() ? 5 : 9)) s += ((x * c + z * s0) / l) * (healer() ? 6 : novice ? 1 : 3);
        }
      }
      for (const g of big()) {
        const x = g.x - h.x,
          z = g.z - h.z,
          l = hypot(x, z);
        if (l < 6 && !p && !j?.rush) s -= ((x * c + z * s0) / l) * 8;
        // he keeps near him: from far away nobody gets round a foot in time
        else if (l > 10 && l < 40 && !p && !j) s += ((x * c + z * s0) / l) * (novice ? 2 : 4);
      }
      if (s > bs) {
        bs = s;
        ba = a;
        bk = q;
      }
    }
    b.dir = ba;
    const c = Math.round(cos(bk)),
      s = Math.round(sin(bk));
    late.push([run + (S.delay || 0), c, s, (h.cont > 3 || danger(h.x, h.z) > 9) && R() < S.dash]);
  }
  function press() {
    while (late.length && late[0][0] <= run + 1e-6) {
      const [, c, s, jump] = late.shift();
      keys.KeyD = c > 0 ? 1 : 0;
      keys.KeyA = c < 0 ? 1 : 0;
      keys.KeyS = s > 0 ? 1 : 0;
      keys.KeyW = s < 0 ? 1 : 0;
      if (jump) dash();
    }
  }
  // one step of his eyes and hands, without the step of the game
  function act() {
    if (typeof waits === 'function' && waits() && !pending) askChoice(); // an upgrade waits until one asks for it
    if (pending) {
      const can = [0, 1, 2].filter((q) => opts[q]);
      let i = can[floor(R() * can.length)];
      // the good one goes for pairs, then for master steps, and takes health when it is low
      if (S.pick === 'good') i = can.map((q) => { const c = cardOf(opts[q]); return [q, (c.pair?.now ? 9 : 0) + (c.goes ? 2 : 0) + c.step + (q === 2 && hero.hp < hero.max * 0.5 ? 3 : 0) - (q === 2 ? 1 : 0) + R() * 0.5]; }).sort((a, b) => b[1] - a[1])[0][0];
      optAt = -1e9;
      choose(i);
      pending = false;
    }
    if (tick % S.every === 0) think();
    press();
    fight();
  }
  return {
    log,
    act,
    go(sec) {
      const end = run + sec;
      let guard = 0;
      while (run < end && state === 'play' && guard++ < sec * 120) {
        act();
        step(1 / 60);
        log.low = min(log.low, hero.hp / hero.max);
      }
      const d = typeof dir === 'object' ? dir : { loose: 0, want: 0, clock: run, might: 1, main: events.boss };
      return JSON.stringify({ state, run: +run.toFixed(0), kills, level, hp: +hero.hp.toFixed(0), max: hero.max, nA, loose: d.loose, awake: d.awake || 0, mass: Math.round(d.mass || 0), want: +d.want.toFixed(0), main: d.main, clock: +d.clock.toFixed(0), might: +d.might.toFixed(2), drills: typeof drills === 'object' ? drills.length : 0 });
    },
  };
})()`;
export function round({
  who = 'good',
  night = 'pit',
  seed = 1,
  html,
  sec = 600,
  vows = [],
  kind = 'night',
  every = 60,
  watch,
  code = '',
  as = {},
  shop,
  lost = 0, // so often in a row he has lost this night (the silent easing)
  face = '',
}) {
  const g = load({ seed, html }),
    out = [];
  if (shop)
    g.ev(`save.set('shop.ring', ${shop[0]}); save.set('shop.weapon', ${shop[1]}); save.set('shop.me', ${shop[2]}); save.set('sum.nights', 3); 0`);
  if (lost) g.ev(`save.set('foes.lost.${night}', ${lost}); 0`);
  g.ev(`night.id = '${night}'; night.kind = '${kind}'; night.vows = ${JSON.stringify(vows)}; night.face = '${face}'; begin()`);
  if (code) g.ev(code);
  g.box.BOT = g.ev(brain.replaceAll('WHO', `'${who}'`).replace('AS)', JSON.stringify(as) + ')'));
  let s;
  for (let t = 0; t < sec; t += every) {
    s = JSON.parse(g.box.BOT.go(every));
    out.push([s.run, s.kills, s.level, s.hp, s.loose, s.want, s.awake, s.mass]);
    watch?.(g, s);
    if (s.state !== 'play') break;
  }
  return { ...s, minutes: out, ...g.box.BOT.log, g };
}
const clockOf = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
if (/bots\w*\.mjs$/.test(process.argv[1] || '')) {
  const words = process.argv.slice(2),
    a = words.filter((x) => !x.startsWith('--')),
    o = Object.fromEntries(words.filter((x) => x.startsWith('--')).map((x) => x.slice(2).split(/=(.*)/s))),
    who = (a[0] || 'all') === 'all' ? ['beginner', 'good', 'ringer'] : a[0].split(',');
  for (const w of who)
    for (let k = 0; k < (+a[2] || 2); k++) {
      if (k || w !== who[0]) await rest();
      const t = Date.now(),
        seed = (+a[3] || 1) + k,
        r = round({
          who: w,
          night: a[1] || 'pit',
          seed: seed * 17,
          html: o.html && path.resolve(o.html),
          sec: +o.sec || 600,
          vows: o.vows ? o.vows.split(',') : [],
          kind: o.kind || 'night',
          every: +o.every || 60,
          code: o.code,
          face: o.face,
          shop: o.shop?.split(',').map(Number),
          as: Object.fromEntries(
            (o.as || '')
              .split(',')
              .filter(Boolean)
              .map((q) => [q.split(':')[0], +q.split(':')[1]]),
          ),
        }),
        big = r.rings.slice().sort((x, y) => y - x);
      console.log(
        `${w} ${seed}: ${r.state === 'play' ? 'still playing' : r.state} at ${clockOf(r.run)}${r.main ? ' (last giant up)' : ''}, broken ${r.kills} (${Math.round((r.inRings / (r.kills || 1)) * 100)}% in rings), level ${r.level}, health ${r.hp}/${r.max} (lowest ${Math.round(r.low * 100)}%), rings ${r.rings.length} (middle ${big[big.length >> 1] ?? 0}, best ${big[0] ?? 0}), wiped ${r.cut}, plans ${r.plans} done ${r.done}, goals ${r.goals} of ${r.shrines || 0}, giant ${r.giant || '-'} down ${r.giantDown || '-'}, might ${r.might}, broken every ${r.minutes[0]?.[0] || 0} s ${r.minutes.map((m) => m[1]).join(' ')}, health ${r.minutes.map((m) => m[3]).join(' ')}, clock ${r.clock}`,
      );
      console.log(
        `   strikes ${r.hits}, thrown ${r.heavy}, right through ${r.through}, orders stopped ${r.orders[0]} carried out ${r.orders[1]}, captains ${r.captains}, hearts opened ${r.hearts || 0}, rings with a full brush ${(r.full || []).join(' ') || 'none'}, hat off ${r.hats[0]} taken ${r.hats[1]} back ${r.hats[2]}`,
      );
      console.log(
        `   lost health: ${Object.entries(r.by)
          .map(([k, v]) => k + ' ' + Math.round(v))
          .join(', ')};  choices at ${r.ups.join(' ')};  took ${((Date.now() - t) / 1000).toFixed(0)} s`,
      );
      if (r.g.box.BOTW) console.log('   ' + r.g.box.BOTW.join(' '));
      if ('long' in o)
        console.log(
          '   [time, broken, level, health, free soldiers near, wanted, awake in the picture, wanted] ' +
            JSON.stringify(r.minutes) +
            '\n   rings [time, m2, inside, broken] ' +
            JSON.stringify(r.sizes),
        );
    }
}
