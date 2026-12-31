// ───────── scenes: what a line of a night's script can call.   scene('sweepers', { n: 3 })
// Where they come from: out of the sleeping blocks just outside the picture; if nobody sleeps there any more, over the edge of the place.
function free(i) {
  if (!st[i]) {
    st[i] = 1;
    hp[i] = max(hp[i], life(ty[i]));
  }
  squad[i] = 0;
  fm[i] = 0;
  mood[i] = KIND[ty[i]].mood || CHASE;
  [tx[i], tz[i]] = KIND[ty[i]].keep || [0, 0];
}
// n soldiers from about `want` metres away
function levy(n, want = viewR() + 3, block = false) {
  const out = stepOut(n);
  if (out) return out;
  const p = n > 0 ? pickSquad(want, block ? n : min(n, 12), want + 16) : null;
  if (p) {
    const who = p.who.sort((a, b) => hypot(px[a] - hero.x, pz[a] - hero.z) - hypot(px[b] - hero.x, pz[b] - hero.z)).slice(0, n);
    p.s.n -= who.length;
    if (who.length === n || !block) return who;
  }
  return arrive(n);
}
// new ones climb over the edge (a place can name its own `doors`: [x, z] where they come in)
function arrive(n) {
  let b = null,
    bs = 1e9;
  const far = viewR() * 0.95,
    doors =
      place.doors ||
      Array.from({ length: 14 }, () => {
        const s = (R() * 4) | 0,
          e = HALF - 1.5,
          q = rr(5 - e, e - 5);
        return s < 2 ? [s ? e : -e, q] : [q, s === 2 ? e : -e];
      });
  for (const d of doors) {
    const l = hypot(d[0] - hero.x, d[1] - hero.z),
      q = (l < far ? 60 + far - l : l) + R() * 6;
    if (q < bs) {
      bs = q;
      b = d;
    }
  }
  const o = [],
    w = Math.ceil(sqrt(n)),
    edge = !place.doors;
  for (let k = 0; k < n; k++) {
    const r = floor(k / w),
      f = (k % w) - (w - 1) / 2,
      ix = abs(b[0]) > abs(b[1]) ? -Math.sign(b[0]) : 0,
      iz = ix ? 0 : -Math.sign(b[1]),
      i = add(within(b[0] + (ix ? ix * r * 0.7 : f * 0.75), 1), within(b[1] + (iz ? iz * r * 0.7 : f * 0.75), 1), 0, true);
    if (i < 0) break;
    if (edge) {
      py[i] = 5 + r * 0.25;
      vx[i] = ix * 2;
      vz[i] = iz * 2;
    }
    o.push(i);
  }
  return o;
}
const many = (n) => max(1, Math.round(n * dir.might * sqrt(dir.more)));
const asKind = (who, t) => (who.forEach((i) => setKind(i, t)), who);
// a few of one kind, one by one
const some = (t, n, o) => asKind(levy(many(o.n || n)), t).forEach(free);

const SCENE = {
  // the first thing a player sees: a block that sleeps in the open, with the sign "draw round this". Over a hundred: the first ring of a life must feel huge
  lesson(o) {
    // here the way round them is free of sleepers; on a phone held upright they stand above him, where he sees them
    const up = hasScreen && phone.up,
      x = o.x ?? hero.x + (up ? 2.2 : 7.5),
      z = o.z ?? hero.z - (up ? 8.2 : 3.2);
    for (const p of rows(10, 11)) add(x + p[0], z + p[1], 0, false);
    dir.lesson = { x, z, r: 5.5 };
  },
  loose: (o) => levy(many(o.n || 40)).forEach(free),
  march(o) {
    if (vowed('iron') && (dir.ironK = !dir.ironK)) return SCENE.shields({ w: min(8, o.w || 7), h: min(7, o.h || 5), times: o.times });
    for (let k = 0; k < (o.times || 1); k++) {
      const w = o.w || 8,
        h = o.h || 6,
        who = levy(w * h, viewR() + (o.near || 0) + k * 6, true);
      const f = muster('march', who, rows(w, h), { hold: o.hold || 5 });
      if (f && o.standard && who.length > 6) bearer(f, who);
      if (f && o.guards) for (let q = 0; q < o.guards; q++) setKind(who[q], 2);
      if (f && o.jars) for (let q = 0; q < o.jars; q++) setKind(who[((who.length * (q + 0.5)) / o.jars) | 0], 9);
    }
  },
  // one of the sleeping blocks as it stands
  company(o) {
    for (let k = 0; k < (o.times || 1); k++) {
      const p = pickSquad(viewR() * 0.8 + k * 5, 60, 60);
      if (!p) return SCENE.march({ ...o, times: 1, w: 11, h: 10 });
      wakePart(p, o.n || 84 + run * 0.4, o);
    }
  },
  shields(o) {
    for (let k = 0; k < (o.times || 1); k++) {
      const w = o.w || 6,
        h = o.h || 5,
        who = asKind(levy(w * h, viewR() + 2 + k * 6, true), 3);
      const f = muster('tortoise', who, rows(w, h, 0.84, 0.84));
      if (f && o.inside) setKind(who[(who.length / 2) | 0], kindNo[o.inside]);
    }
  },
  wedge(o) {
    const n = many(o.n || 78),
      who = levy(n, undefined, true);
    muster('wedge', who, arrow(who.length));
  },
  sweepers: (o) => some(5, 3, o),
  water: (o) => some(6, 2, o),
  lanterns: (o) => some(1, 5, o),
  guards: (o) => some(2, 5, o),
  jars: (o) => some(9, 5, o),
  drummer: (o) => some(7, 1, o),
  standard: (o) => some(10, 1, o),
  riders(o) {
    some(8, 1, o);
  },
  archers(o) {
    for (let k = 0; k < (o.times || 1); k++) {
      const n = many(o.n || 14),
        who = asKind(levy(n, viewR() + k * 4), 4);
      muster('archers', who, rows(Math.ceil(who.length / 2), 2, 0.95, 1.1), { bar: o.bar });
    }
  },
  noose(o) {
    const n = many(o.n || 190),
      R = 15.5,
      who = [];
    near(hero.x, hero.z, 34, (i, dx, dz, d) => {
      if (d > 9 && ty[i] === 0 && (!fm[i] || drillAt[fm[i]]?.kind === 'host') && st[i] < 2) who.push(i);
    });
    // everybody takes the place that lies in his own direction
    who.sort((a, b) => abs(hypot(px[a] - hero.x, pz[a] - hero.z) - R) - abs(hypot(px[b] - hero.x, pz[b] - hero.z) - R));
    who.length = min(who.length, n);
    if (who.length < 60) return SCENE.company(o);
    who.forEach(pullOut);
    stepBack(12, 8);
    const f = muster('noose', who, null, { R, r: R });
    if (!f) return;
    const at = (i) => (atan2(px[i] - f.x, pz[i] - f.z) - f.gate - 0.42 + TAU * 3) % TAU;
    who.sort((a, b) => at(a) - at(b));
    who.forEach((i, k) => {
      ox[i] = k / who.length;
      oz[i] = (k % 2) * 0.85;
    });
  },
  jaws(o) {
    const w = min(30, many(o.w || 24)),
      h = 3,
      half = (w * 0.74) / 2,
      a = levy(w * h, viewR(), true),
      b = levy(w * h, viewR(), true),
      s = rows(w, h, 0.74, 0.8);
    const f = muster('jaws', [...a, ...b], null, { a: R() < 0.5 ? 0 : PI / 2, len: half, r: half });
    if (!f) return;
    a.forEach((i, k) => ((ox[i] = s[k % s.length][0]), (oz[i] = 0.9 + s[k % s.length][1])));
    b.forEach((i, k) => ((ox[i] = s[k % s.length][0]), (oz[i] = -0.9 + s[k % s.length][1] - 0.001)));
    // the far ends must know on which side they are
    a.forEach((i) => (oz[i] = max(0.05, oz[i])));
    b.forEach((i) => (oz[i] = min(-0.05, oz[i])));
  },
  mill(o) {
    const len = o.len || 14,
      s = [];
    for (let arm = 0; arm < 4; arm++)
      for (let k = 2; k < len; k++)
        for (const q of [-0.4, 0.4]) {
          const d = k * 0.8;
          s.push(arm % 2 ? [arm === 1 ? d : -d, q] : [q, arm ? -d : d]);
        }
    const who = levy(s.length, viewR(), true);
    const f = muster('mill', who, null, { r: len * 0.5 });
    if (!f) return;
    who.forEach((i, k) => ((ox[i] = s[k][0]), (oz[i] = s[k][1])));
    const c = levy(1);
    if (c.length) {
      setKind(c[0], 10);
      free(c[0]);
      putIn(c[0], f, 0, 0);
    }
  },
  spiral(o) {
    const n = o.n || 420,
      who = [];
    for (let k = 0; k < 4 && who.length < n; k++) who.push(...levy(min(140, n - who.length), viewR() + k * 4, true));
    const f = muster('spiral', who, null, { x: hero.x, z: hero.z, spin: R() < 0.5 ? 1 : -1, r: 14 });
    if (!f) return;
    who.forEach((i, k) => ((ox[i] = 16 + floor(k / 3) * 0.8), (oz[i] = (k % 3) * 0.62)));
  },
  stream(o) {
    const n = many(o.n || 200),
      who = levy(n, viewR() + 4),
      a = R() * TAU,
      p = o.path || [
        [within(hero.x + cos(a) * 40), within(hero.z + sin(a) * 40)],
        [within(hero.x + cos(a + 1.2) * 14), within(hero.z + sin(a + 1.2) * 14)],
        [within(hero.x + cos(a + 2.6) * 11), within(hero.z + sin(a + 2.6) * 11)],
        [within(hero.x + cos(a + 4) * 9), within(hero.z + sin(a + 4) * 9)],
      ];
    if (!who.length) return;
    muster('stream', who, null, { path: p, r: 3 });
    who.forEach((i, k) => ((ox[i] = ((k % 5) - 2) * 0.72), (oz[i] = -floor(k / 5) * 0.8)));
  },
  gate(o) {
    const w = 12,
      h = 8,
      who = levy(w * h, viewR() + 1, true),
      f = muster('gate', who, rows(w, h));
    if (!f) return;
    for (let k = 0; k < many(o.n || 1); k++) {
      const c = levy(1);
      if (!c.length) return;
      setKind(c[0], 8);
      free(c[0]);
      putIn(c[0], f, 0, -f.r - 2 - k * 2.4);
    }
  },
  // the blocks give way, it gets quiet, then it is built. One that has its own seat waits until the hero stands before it (leadOn).
  giant(o) {
    const seat = giantKinds[o.kind || dir.night.giant]?.at?.();
    if (seat && !o.there && hypot(seat[0] - hero.x, seat[1] - hero.z) > 44)
      return void (dir.lead = { x: seat[0], z: seat[1], o, t: 0, crane: 0, push: 20 });
    const wait = beatIn(3, 16);
    stepBack(wait + 4.5, o.main ? 10 : 8);
    dir.giantT = wait + 5;
    emit('giantsoon', { wait, main: !!o.main, kind: o.kind || dir.night.giant, size: giantSize(o) }); // kind, size: his places are laid out meanwhile
    setT('giant', wait, () => state === 'play' && callGiant(o));
  },
  goal: (o) => newGoal(o.kind),
  say: (o) => say(o.a, o.b),
  wall(o) {
    const side = theWall(o);
    if (o.both) setT('both', 1.8, () => state === 'play' && theWall({ ...o, n: o.both, not: side }));
  },
  // n sleeping blocks near the hero get up and come with their flag; some among them can be guards or carry jars
  raise(o) {
    if (vowed('iron') && (dir.ironK = !dir.ironK)) return SCENE.shields({ w: 7, h: 6 });
    raise(o.n || 1, clearing() + 4, (who) => {
      for (const [k, n] of [
        ['guard', o.guards],
        ['jar', o.jars],
      ])
        for (let q = 0; q < (n || 0); q++) setKind(who[((who.length * (q + 0.5)) / n) | 0], kindNo[k]);
    });
  },
  // the next block that runs him over costs the full price
  firstBlow: () => (dir.firstBlow = 1),
  // no charge, no rider and no new flag for so many seconds
  hush: (o) => (dir.hush = o.sec || 8),
  // the one great moment that belongs to this place alone (places/place-*.js)
  moment: (o) => place.moment?.(o),
  // the blocks go back and leave a stage, for a giant or for a moment of quiet
  back: (o) => stepBack(o.sec || 7, o.by || 6),
  // the drums draw breath: no flag fills and no block comes nearer. Whoever hunts him goes on hunting
  breath: (o) => stepBack(min(o.sec || 5, 5), 0),
};
// Figures of the drill ground are rare: the first of a night is one, after it only every second or third. Instead of the others a crowd runs (night/flags.js)
const PARADE = { wedge: 2, jaws: 2, noose: 2, mill: 3, spiral: 3 };
on('reset', () => (dir.paraded = {}));
function scene(what, o = {}) {
  if (typeof what === 'function') return what(o);
  if (PARADE[what] && state === 'play' && !dir.main) {
    const n = (dir.paraded[what] = (dir.paraded[what] ?? -1) + 1);
    if (n % PARADE[what] && rush()) return;
  }
  if (!SCENE[what]) return console.warn('no such scene: ' + what);
  if (laterOn(what)) {
    // night/meet.js. A side that would come just before the giant stays away
    if (what === 'wall' && !NEW.had.giant && dir.clock > 82) return;
    return void setT('later', 4, () => state === 'play' && scene(what, o));
  }
  emit('scene', what);
  SCENE[what](o);
}
function putIn(i, f, x, z) {
  fm[i] = f.id;
  mood[i] = STAND;
  ox[i] = x;
  oz[i] = z;
}
// one of the block becomes its standard bearer and stands in front
function bearer(f, who) {
  let b = who[0];
  for (const i of who) if (oz[i] * 9 - abs(ox[i]) > oz[b] * 9 - abs(ox[b])) b = i;
  setKind(b, 10);
  oz[b] += 1.4;
  f.walk = 1.25;
  f.hold = 9;
}
// the ranks of a sleeping block that stand nearest to the hero get up, about n soldiers; the others sleep on
function wakePart(p, n, o) {
  const { s, who } = p;
  if (who.length > n * 1.25) {
    const alongX = abs(hero.x - s.x) > abs(hero.z - s.z),
      side = alongX ? Math.sign(hero.x - s.x) : Math.sign(hero.z - s.z);
    who.sort((a, b) => side * (alongX ? px[b] - px[a] : pz[b] - pz[a]));
    who.length = Math.round(n);
  }
  s.n -= who.length;
  return wakeBlock(who, o);
}
// a sleeping block stands up as it is and comes, in rank and file
function wakeBlock(who, o = {}) {
  if (!who.length) return null;
  let x = 0,
    z = 0;
  for (const i of who) {
    x += px[i] / who.length;
    z += pz[i] / who.length;
  }
  const f = muster('march', who, null, { x, z, a: 0, r: 5.6 * sqrt(who.length / 196) + 0.6, w: 0.8, hold: o.hold || 4 });
  if (!f) return null;
  for (const i of who) {
    ox[i] = px[i] - x;
    oz[i] = pz[i] - z;
    aw[i] = 0;
  }
  dust(x, z, 14);
  snd.gong(0.25);
  if (o.standard) bearer(f, who);
  return f;
}

// ───────── giants: callGiant() below picks the place and the size, wakeGiant() in giants/bodies.js builds one. An unknown kind becomes a Walker
// cranes of light fly from the hero to where he should go
function cranes(x, z, c) {
  const dx = x - hero.x,
    dz = z - hero.z,
    d = hypot(dx, dz);
  if (d < 11) return;
  for (let j = -2; j < 3; j++) {
    const v = 13 - abs(j) * 0.8,
      o = j * 0.35;
    part(
      hero.x + (dx * 2 - dz * o) / d,
      2.4,
      hero.z + (dz * 2 + dx * o) / d,
      (dx / d) * v,
      0.4,
      (dz / d) * v,
      min(1.1, d / v),
      0.13,
      0,
      0.1,
      0,
      ...c,
    );
  }
}
// The Emperor does not come, one goes to him: the blocks make way, cranes show where, and whoever takes his time is driven on by walls from behind.
// The Emperor sits and never comes. Whoever has gone far away from him while he waits there (or did not follow his light in the last fight) is shown the
// way after 5 seconds by a mark (pages/order.js) and told after 10, again and again until he goes
function seatLead() {
  return dir.farT > 5 && dir.boss ? { x: dir.boss.x, z: dir.boss.z + 17, t: 99 } : null;
}
function stepSeat(dt) {
  const g = dir.boss,
    far = g?.alive && g.K.sits && g.mode === 'sit' && hero.alive && hypot(g.x - hero.x, g.z - hero.z) > 60;
  dir.farT = far ? (dir.farT || 0) + dt : 0;
  if (!far) return void (dir.farWord = 10);
  if (dir.farT < dir.farWord) return;
  dir.farWord = dir.farT + 22;
  say('The Emperor waits', 'go to the throne');
}
function leadOn(dt) {
  stepSeat(dt);
  const l = dir.lead;
  if (!l) return;
  if (!l.t) stepBack(8, 5);
  // said again until he goes; the mark (pages/order.js) shows where, and no order calls him elsewhere
  if ((l.word = (l.word || 0) - dt) <= 0) {
    l.word = 22;
    say('The Emperor waits', 'go to the throne');
  }
  l.t += dt;
  if ((l.crane -= dt) <= 0) {
    l.crane = 1.1;
    cranes(l.x, l.z, PIG.gold);
  }
  if ((l.push -= dt) <= 0) {
    l.push = 24;
    theWall({ n: 1500, to: toSide(l.x, l.z) });
  }
  if (hypot(l.x - hero.x, l.z - hero.z) > 40) return;
  dir.lead = null;
  SCENE.giant({ ...l.o, there: true });
}
const giantSize = (o) => o.size || (o.main ? 1.4 : 0.9);
function callGiant(o) {
  const n = dir.night,
    kind = o.kind || n.giant,
    // in the upper half of the picture, where one sees it being built; at the upper edge of the place beside the hero
    up = hero.z > 26 - HALF,
    side = R() < 0.5 ? -1 : 1,
    d = o.main ? 16 : 13.5,
    old = !o.twin && !vowed('twins') && giants.find((g) => g.alive && !g.melt),
    x = clamp(hero.x + side * (up ? rr(0, 7) : d + 3) * (abs(hero.x + side * 20) < HALF ? 1 : -1), 12 - HALF, HALF - 12),
    z = clamp(hero.z - (up ? d : 0), 12 - HALF, HALF - 12);
  if (old) {
    // never two at once: the new one is built out of the one who still stands (giants/fight.js)
    if (o.main) dir.main = true;
    return meltGiant(old, () => callGiant({ ...o, at: [old.x, old.z] }));
  }
  if (o.main) {
    dir.main = true;
    dir.mainAt = 0;
    dir.escort = 0;
    events.boss = run;
  }
  if (vowed('twins') && !o.twin) setT('twin', 1.5, () => state === 'play' && callGiant({ ...o, main: false, size: 0.7, twin: true }));
  const g = wakeGiant(giantKinds[kind] ? kind : 'walker', ...(o.at || [x, z]), giantSize(o));
  if (g && o.main) dir.boss = g;
}
// the night is won when the last giant falls; in the endless night a great giant opens the way to the next place
on('giantfall', (g) => {
  if (state !== 'play' || winT >= 0) return;
  if (dir.main && g === dir.boss) win(g);
  // every second giant that falls in the endless night: the ground gives way, another place
  else if (dir.night?.endless && ++dir.fallen % 2 === 0) setT('way', 5, () => state === 'play' && wayOn());
});

// ───────── the dashed circle "draw round this": round the first block, and round shields and drummers until the player has understood it
on('lights', () => {
  if (state !== 'play' || !hero.alive) return;
  const l = dir.lesson;
  if (l) {
    const s = min(1, run * 1.5);
    ringSign(l.x, l.z, l.r + 0.25 * sin(clk * 3), s);
  }
  if (save.get('foes.rung.shield', 0) < 4) for (const f of drills) if (f.kind === 'tortoise' && toHero(f) < 15) ringSign(f.x, f.z, f.r + 1.2);
  if (save.get('foes.rung.drummer', 0) < 4 && kindN[7])
    for (let i = 0; i < nA; i++) if (ty[i] === 7 && st[i] === 1 && hypot(px[i] - hero.x, pz[i] - hero.z) < 15) ringSign(px[i], pz[i], 2.2);
});
on('ringblast', (b) => {
  if (b.soft || state !== 'play') return;
  if (b.kills > 5) dir.lesson = null;
  for (const f of drills) if (f.kind === 'tortoise' && inRing(b.poly, f.x, f.z)) save.add('foes.rung.shield');
});
on('step', () => {
  if (dir.lesson && run > 45) dir.lesson = null;
});
