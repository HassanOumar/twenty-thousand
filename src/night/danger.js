// ───────── danger (docs/FIGHT.md, section 2): heavy blows that throw the hero, and pressure that rises as long as nothing happens to him
//   heavy(d, x, z, metres, by)      a blow from (x, z): d health, thrown so many metres (shoveHero, weapons/weight.js)
//   blowSoon({ x, z, by, dur, … })  a blow with its red sign: hits when the sign is full. Sends `blow` once, for the gap in the music
//   dir.press                       0 calm … 1: 40 seconds without a scratch
const HEAVY = { charge: [30, 6], wedge: [28, 6], jaws: [28, 4], captain: [18, 3.5], captain3: [32, 7], volley: [45, 5], rider: [26, 6], guard: [14, 3], shield: [10, 2.5], spears: [16, 5] };
const ONE_BLOW = 0.38;
// the later in the night, the harder they strike: the hero has more health by then, too
// The first minute is for learning the hand: a mistake throws him over, but costs less; until 1:50 it rises to the full price
const PRICE = { first: 0.6, from: 45, sec: 160, all: 1.15 };
const harder = () => PRICE.all * (night.kind === 'night' ? clamp(PRICE.first + (run - PRICE.from) / PRICE.sec, PRICE.first, 1) : 1) * (1 + min(run, 420) / 600) * (dir.night?.bite || 1) * (1 - 0.42 * dir.mercy) * (1 + KEEN.bite * (dir.keen || 0));
function heavy(d, x, z, metres, by) {
  const h = hero;
  d = min(d * harder(), hero.max * (vowed('brittle') ? 0.66 : ONE_BLOW + 0.06 * (dir.keen || 0))); // no single blow takes more than that: nobody dies of two
  const small = d < HAT.least || LIGHT.includes(String(by)), // they protect him from their like, never from a real blow
    spark = isSpark(d, by);
  if (run - (spark ? dir.sparkAt : small ? dir.thrownAt : dir.struckAt) < 2.3 + 1.5 * dir.mercy - 0.4 * (dir.keen || 0)) return false; // nobody is hit twice before he can do something about it
  const charge = String(by) === 'charge';
  // the first real danger of the first night: this one block costs the full price (scene `firstBlow`)
  if (charge && dir.firstBlow && h.hp > 60) d = max(d, 24);
  if (charge && run - dir.swingAt < 0.4) return false; // hardly ever: see armyFirst
  if (charge && run - dir.chargedAt < 4) return false; // whoever was run over is not run over again before he is really up
  if (!h.alive || winT >= 0 || state !== 'play') return false;
  const dx = h.x - x,
    dz = h.z - z,
    l = hypot(dx, dz) || 1;
  if (typeof shoveHero === 'function') {
    if (!shoveHero(dx / l, dz / l, metres, 0.3, by, d)) return false; // it asks for a direction, for the hat and whether he dashed right through
  } else {
    if (h.inv > 0 || h.dash > 0) return false;
    hitHero(d, by);
    h.inv = max(h.inv, 0.45);
  }
  if (spark) return (dir.sparkAt = run), true;
  dir.thrownAt = run;
  if (!small) dir.struckAt = run;
  if (charge) Object.assign(dir, { chargedAt: run, firstBlow: 0 });
  emit('heavy', { x, z, d, by });
  return true;
}
// Who struck: `through { by }` gives it back, so that he can stumble. As a word it is only the kind of blow
const struckBy = (what, name) => ({ what, toString: () => name });
// ── a giant and a side that runs never strike at the same moment: one danger at a time, each of them whole.
// While he swings, from his sign to 0.8 s after it has landed, no block begins to run; and he does not lift his arm while one is on its way to the hero.
on('reset', () => Object.assign(dir, { swingAt: -9, armAt: -9, firstBlow: 0 }));
on('step', () => giants.some((g) => g.alive && g.blow) && (dir.swingAt = run), 5);
const swinging = () => run - dir.swingAt < 0.4 || run - dir.armAt < 0.3; // a blow is over 0.45 s after it has landed at the earliest
const comesAt = (f, x, z) => {
  const l = hypot(x, z) + 0.01,
    dx = hero.x - f.x,
    dz = hero.z - f.z;
  return dx * x + dz * z > -6 * l && abs(dx * z - dz * x) < 12 * l;
};
const running = () =>
  dir.wallT > 0 ||
  drills.some((f) => f.kind === 'wedge' && !f.gone && (f.mode === 1 || f.mode === 2)) ||
  drills.some((f) => f.kind === 'host' && !f.gone && toHero(f) < 40 && ((f.mode === 3 && comesAt(f, f.gx - f.x, f.gz - f.z)) || (f.mode === 2 && comesAt(f, f.wx, f.wz))));
// asked by the giant before each of his strings (giants/fight.js). He waits nine seconds at the most
function armyFirst(g) {
  if (!running() || (g.waits ||= run) < run - 9) return ((g.waits = 0), false);
  dir.armAt = run; // and nobody new begins to run meanwhile
  return true;
}
// Everything that is thrown, cut or trampled goes through here, so that the hero can always see it coming and go right through it
function blowSoon(o) {
  const dx = hero.x - o.x,
    dz = hero.z - o.z;
  emit('blow', { wait: o.dur, x: o.x, z: o.z, by: o.by });
  return omen({ blow: 1, a: atan2(dx, dz), ...o });
}
on('reset', () => Object.assign(hero, { owe: 0, jolt: 0, stabs: 0, stabAt: -9, spear: null, stabbed: null, gapWay: null, stabbedAt: [] }));
on('reset', () => Object.assign(dir, { press: 0, stabTold: 0, quietT: 0, hpWas: 0, pityT: -99, grip: 0, idleT: 0, throws: [], fireAt: 0, fellAt: -9, ranAt: -9, clankAt: 0, thrownAt: -9, struckAt: -9, chargedAt: -9, sparkAt: -9, backAt: 0, edgeT: 0, needT: 0, helpAt: 40, aloneT: 0 }));
// ── what a mistake costs (docs/FIGHT.md, 2b)
// Whoever only runs has them close in behind him: every 12 seconds without a blow or a ring they come one row nearer. A flag that was let fill: the same.
// A ring that breaks a good part of a block drives them back again.
const closeIn = (by) => (dir.grip = clamp(dir.grip + by, 0, 3));
on('flagfull', () => closeIn(0.7));
on('struck', (s) => s.hits && (dir.idleT = 0));
on('ringblast', (b) => {
  if (b.soft || b.n < 8) return;
  dir.idleT = 0;
  closeIn(-min(1.4, b.kills / 60));
});
// They learn. The third ring in a row on the same spot, and every further one there, brings a rain of arrows on it: one ring is no place to live in.
// Seen two seconds before, as wide as his ring; whoever goes on to the next spot has nothing to fear. Not in the first minute, not round a giant, a captain or an order
const HAUNT = { from: 60, sec: 24, near: 7.5, wide: 13, dur: 2.2, hit: 34 };
const haunt = { x: 0, z: 0, n: 0, t: -99 };
on('reset', () => Object.assign(haunt, { n: 0, t: -99 }));
on('ringblast', (b) => {
  if (b.soft || state !== 'play') return;
  const same = run - haunt.t < HAUNT.sec && hypot(b.cx - haunt.x, b.cz - haunt.z) < (SAME.n > SAME.free ? HAUNT.wide : HAUNT.near); // turning on and on in small rings is one spot, too
  haunt.n = same ? haunt.n + 1 : 1;
  haunt.t = run;
  // it wanders with him only a little: small steps in one direction are leaving, too
  haunt.x = same ? lerp(haunt.x, b.cx, 0.3) : b.cx;
  haunt.z = same ? lerp(haunt.z, b.cz, 0.3) : b.cz;
  if (haunt.n < 3 || run < HAUNT.from || still() || dir.captain || omens.some((o) => o.spot)) return;
  const o = orders.now;
  if (o && hypot(o.x - b.cx, o.z - b.cz) < (o.r || 2) + 9) return;
  if (giants.some((g) => g.alive && hypot(g.x - b.cx, g.z - b.cz) < b.R + 14)) return;
  const red = { x: haunt.x, z: haunt.z, r: clamp(sqrt(b.area / PI) + 2.4, 5, 8), dur: HAUNT.dur, by: 'archer', spot: 1 };
  if (!wayOut(red)) return;
  blowSoon({
    ...red,
    f(q) {
      if (inRed(q)) heavy(HAUNT.hit, q.x, q.z, 5, 'archer');
      arrowsFall(q, 60);
    },
  });
  emit('learned', { x: red.x, z: red.z, n: haunt.n });
  snd.whistle(red.x);
  if (save.get('foes.spot', 0) >= 3) return;
  save.set('foes.spot', save.get('foes.spot', 0) + 1);
  say('They know this place', 'Draw your next ring somewhere else.');
});
// Whoever stays on one spot, fighting or not, is found by the archers: a red circle on the spot, arrows, and the next one.
// Four metres of his own way and it is over; being thrown is not walking. From then on nothing eases his fall either: `rooted()` is asked by gentle() and by the pity below.
// Never while his place at a giant is golden, nor before he has looked round: 6 s, and in the very first lesson of all until he has drawn a ring, 40 s at most
const ROOTS = { sec: 4, far: 4, gap: 2.7, dur: 1.5, r: 3.6, hit: 36 };
const roots = { x: 0, z: 0, t: 0, next: 0 };
on('reset', () => Object.assign(roots, { x: 0, z: 0, t: 0, next: 0 }));
const rooted = () => roots.t > ROOTS.sec,
  planted = () => roots.t > ROOTS.sec / 2; // two seconds on one spot: his blows wake no weapons there (weapons/weapons.js)
function stepRoots(h, dt) {
  if (h.thrown > 0 || h.down > 0) return void ((roots.x = h.x), (roots.z = h.z), (roots.t += dt));
  if (!h.going && !(h.dash > 0)) Object.assign(roots, { x: h.x, z: h.z }); // nobody steers him: what his blows carry him is no walking
  if (hypot(h.x - roots.x, h.z - roots.z) > ROOTS.far) return void Object.assign(roots, { x: h.x, z: h.z, t: 0, next: 0 });
  if (goldenNow() || still() || run < (rookie() && !save.get('best.pit.kills', 0) && !NEW.rings ? 40 : 6)) return void (roots.t = min(roots.t, ROOTS.sec - 1));
  roots.t += dt;
  if (!rooted() || run < roots.next) return;
  roots.next = run + ROOTS.gap;
  roots.found = (roots.found || 0) + 1;
  stuck.missed('spot');
  if (stuck.wants('spot')) stuck.told('spot'), say('Keep moving!');
  blowSoon({
    x: h.x,
    z: h.z,
    r: ROOTS.r,
    dur: ROOTS.dur,
    by: 'archer',
    spot: 1,
    f(q) {
      if (inRed(q)) heavy(ROOTS.hit / harder(), q.x + rr(-1, 1), q.z + rr(-1, 1), 1.2, 'archer'); // the full price from the first minute on
      arrowsFall(q, 40);
    },
  });
}
// Thrown three times within six seconds
on('thrown', ({ by }) => {
  if (String(by) === 'block') return;
  dir.throws = [...dir.throws.filter((t) => run - t < 6), run];
  if (dir.throws.length < 3) return;
  dir.throws = [];
  emit('beaten', { n: 3, by });
});
// Do locked shields or shield bearers stand here? A dash or a blow bounces off them
function shieldsAt(x, z, r = 1.2) {
  let yes = false;
  near(x, z, r, (i) => {
    if (st[i] === 1 && !(daze[i] > 0) && (ty[i] === 3 || drillAt[fm[i]]?.lock)) yes = true;
  });
  return yes;
}
// Whoever wades through soldiers or stands at the edge of a block is stabbed, one spear after the other, and the more there are, the faster.
// Each of them can be seen: he thrusts, red cuts come from him, the bar at the hero's feet jumps. Event: stab { x, z, n } (n: the how manieth in a row)
// The ring at his feet turns red on the side it will come from, `STABBING.warn` seconds before (weapons/dash.js): whoever gets out of there or dashes is not hit.
const STAB = 5; // health at least: stabs are few, each comes from a man one sees, and each costs so much that it is noticed
const STABBING = { warn: 0.3, gap: 0.42, most: 15, many: 3, sec: 3 }; // seconds of warning, from one to the next; in the thick of them each one costs up to `most`: whoever is caught has about three seconds
function stabs(h, dt) {
  h.jolt = max(0, (h.jolt || 0) - dt * 5);
  if (!h.cont || h.inv > 0 || h.dash > 0) return void ((h.spear = null), (h.owe = max(0, (h.owe || 0) - dt * 0.3)));
  h.owe = min(STABBING.most, (h.owe || 0) + min(h.cont, 9) * dt * bite());
  if (h.owe < STAB || run - (h.stabAt ?? -9) < (STABBING.gap - STABBING.warn) * (rookie() ? 2.5 : 1)) return;
  const can = (i) => st[i] === 1 && !dead[i] && !(daze[i] > 0) && low[i] <= 0.5,
    w = h.spear;
  let b = -1,
    n = 0;
  if (!w) {
    near(h.x, h.z, 1.9, (i) => can(i) && R() * ++n < 1 && (b = i));
    if (b >= 0) h.spear = { a: atan2(px[b] - h.x, pz[b] - h.z), t: 0 };
    return; // or nobody is there whom one could see
  }
  if ((w.t += dt) < STABBING.warn * (rookie() ? 1.4 : 1)) return; // whoever is new sees it a little longer
  h.spear = null;
  // whoever stands there now, on that side
  near(h.x, h.z, 2.2, (i, dx, dz, d) => can(i) && dx * sin(w.a) + dz * cos(w.a) > d * 0.5 && R() * ++n < 1 && (b = i));
  if (b < 0) return; // he has got out of it
  const cost = h.owe;
  h.owe = 0;
  h.stabs = run - (h.stabAt ?? -9) < 2.5 ? h.stabs + 1 : 0;
  h.stabAt = run;
  h.jolt = min(2, 1 + 0.25 * h.stabs);
  const last = (h.stabbedAt ||= []);
  last.push(run);
  while (last.length && !(run - last[0] <= STABBING.sec && run >= last[0])) last.shift();
  // the third within three seconds: he may not notice where his health goes. A heart beats, and a pale way shows where they are fewest (weapons/dash.js)
  if (last.length >= STABBING.many) {
    last.length = 0;
    h.gapWay = { a: thinSide(h), t: 1.8 };
    if (snd.on) for (const q of [0, 0.18, 0.75, 0.93]) snd.hit('heart', { t: snd.now() + 0.004 + q, v: q % 0.75 ? 0.9 : 1.3, bus: 'front', imp: 16 });
    if (!dir.stabTold && !orders.now) {
      dir.stabTold = 1;
      say('They are all round you', 'Dash out, or strike your way out.');
    }
  }
  const l = hypot(h.x - px[b], h.z - pz[b]) + 0.01,
    x = (h.x - px[b]) / l,
    z = (h.z - pz[b]) / l;
  if (!ty[b]) {
    act[b] = 1;
    vx[b] += x * 4;
    vz[b] += z * 4;
  }
  for (let q = 0; q < 6; q++) part(h.x - x * 1.3, 1.1, h.z - z * 1.3, x * (6 + 2.5 * q), 0, z * (6 + 2.5 * q), 0.2, 0.12, 0, 0, 0, 6, 0.6, 0.25, 0.5);
  h.stabbed = { a: atan2(-x, -z), at: run }; // drawn by weapons/dash.js
  hitHero(cost);
  emit('stab', { x: h.x - x, z: h.z - z, n: h.stabs });
}
// in which direction do the fewest stand, and no wall? An angle
function thinSide(h) {
  const much = new Float32Array(16);
  near(h.x, h.z, 8, (i, dx, dz, d) => {
    if (dead[i]) return;
    const k = Math.round(atan2(dx, dz) / (TAU / 16)) & 15;
    much[k] += (wallMan(i) ? 2 : 1) / (1 + d * 0.25);
  });
  let best = 0,
    least = 1e9;
  for (let k = 0; k < 16; k++) {
    const a = (k * TAU) / 16;
    let m = much[k] + 0.6 * (much[(k + 1) & 15] + much[(k + 15) & 15]);
    for (const r of [2, 4, 6]) if (solid[clampCell(h.x + sin(a) * r, h.z + cos(a) * r)]) m += 40;
    if (m < least) ((least = m), (best = a));
  }
  return best;
}
on('step', (dt) => hero.gapWay && (hero.gapWay.t -= dt) <= 0 && (hero.gapWay = null));
// Whoever walks into a wall of shields is stopped by it: sparks, a clang, one step back. It costs nothing; only who gets hemmed in by them pays
function stepClank(h) {
  if (run < dir.clankAt || h.dash > 0 || h.thrown > 0 || h.inv > 0 || !h.alive) return;
  const v = hypot(h.vx, h.vz);
  if (v < 3) return;
  const x = h.vx / v,
    z = h.vz / v;
  let n = 0,
    behind = 0;
  near(h.x, h.z, 1.35, (i, dx, dz, d) => {
    if (st[i] !== 1 || daze[i] > 0 || low[i] > 0.5) return;
    const f = drillAt[fm[i]];
    if (ty[i] !== 3 && !f?.lock && f?.kind !== 'tortoise') return;
    if (dx * x + dz * z > d * 0.4) n++;
    else behind++;
  });
  if (!n || behind > 2 || !shoveHero(-x, -z, 1.2, 0.14, 'block')) return;
  dir.clankAt = run + 0.9;
  spark(h.x + x * 0.7, 1.2, h.z + z * 0.7, 12, 6, PIG.gold, 1);
  emit('clank', { x: h.x + x, z: h.z + z, a: atan2(x, z) });
}
// Is he in a block that runs at the hero just now?
const charging = (i) => {
  const f = drillAt[fm[i]];
  return !!f && ((f.mode === 3 && f.mt > BRACE) || (f.mode === 2 && f.v > 3) || (f.kind === 'wedge' && f.flag >= 1));
};
// A shield that was struck strikes back: a short red sign, then a push
on('struck', (s) => {
  const b = s.shield ?? -1; // the one it bounced off (weapons/strike.js)
  if (b < 0 || run < (dir.backAt || 0) || !wayOut({ x: px[b], z: pz[b], a: atan2(hero.x - px[b], hero.z - pz[b]), len: 4.2, hw: 0.8, dur: 0.6 })) return;
  dir.backAt = run + 1.2;
  const id = who[b];
  blowSoon({
    x: px[b],
    z: pz[b],
    len: 4.2,
    hw: 0.8,
    dur: 0.6,
    by: 'shield',
    f(o) {
      const i = at[id];
      if (i >= 0 && !dead[i] && inRed(o)) heavy(HEAVY.shield[0], o.x, o.z, HEAVY.shield[1], struckBy(i, 'shield'));
    },
  });
});
// Fire on the line runs along it to the hero (lightLine: weapons/mistakes.js)
function fireOnLine(x, z, r) {
  if (!line.pts.length || run < (dir.fireAt || 0)) return;
  for (const p of line.pts) if ((p[0] - x) ** 2 + (p[1] - z) ** 2 < r * r) return void (lightLine(p[0], p[1]) && (dir.fireAt = run + lerp(14, 8, dir.press)));
}
// ── the danger comes in waves one can feel: 25 to 35 seconds that press harder and harder, then 8 to 10 in which one breathes and picks up.
//   dir.surge   { up, t, sec }      dir.push   0 at the beginning of a wave … 1 at its end      event surge { up, sec }
// An order that runs is never cut off by a breath, and a giant has his own rhythm.
// ── the opposite of the silent easing: whoever plays well is pressed harder within the night, and nobody tells him.
//   dir.keen   0 … 1: climbs in about 20 s while he has more than half of his health and has lost little in the last 12 s;
//              a part of it is gone with every heavy blow and with the hat. Denser and heavier: blocks from three sides, more hunters, up to
//              60% more health for a blow and for the crowd; no red sign is shorter
// Not in the first 40 s, not while an army holds its breath, and less for whoever is being eased (dir.mercy). In the Pit before it is won once only from 70 s on.
const KEEN = { from: 40, first: 70, up: 20, health: 0.55, scratch: 24, back: 12, keeps: 0.85, bite: 0.6 };
on('reset', () => Object.assign(dir, { keen: 0, skill: 0, cuts: [] }));
const lessKeen = () => (dir.skill *= KEEN.keeps);
on('heavy', lessKeen);
on('hat', (e) => !e.on && lessKeen());
function stepKeen(lost, dt) {
  if (lost > 0) dir.cuts.push([run, lost]);
  while (dir.cuts.length && run - dir.cuts[0][0] > KEEN.back) dir.cuts.shift();
  const h = hero.hp / hero.max;
  if (night.kind !== 'night' || run < (rookie() ? KEEN.first : KEEN.from)) return void (dir.keen = 0);
  if (h > KEEN.health && dir.cuts.reduce((s, c) => s + c[1], 0) < KEEN.scratch) dir.skill = min(1, dir.skill + dt / KEEN.up);
  else if (h < 0.5) dir.skill = max(0, dir.skill - dt / 30);
  dir.keen = dir.backT > 0 || still() ? 0 : dir.skill * (1 - dir.mercy);
}
on('reset', () => Object.assign(dir, { surge: { up: true, t: 0, sec: 32 }, push: 0 }));
function stepSurge(dt) {
  const w = dir.surge,
    busy = orders.now || dir.wallT > 0 || dir.captain?.open > 0;
  w.t += dt;
  dir.push = w.up ? clamp(w.t / w.sec, 0, 1) : 0;
  if (dir.main || giants.some((g) => g.alive)) return void (w.t = min(w.t, w.sec * 0.6));
  if (w.t < w.sec || (w.up && busy && w.t < w.sec + 14)) return;
  Object.assign(w, { up: !w.up, t: 0 });
  w.sec = w.up ? 25 + R() * 10 - 5 * dir.mercy : 5 + 3 * dir.mercy;
  if (!w.up && run < 60) w.sec = 5; // the first one is short: he has not done much yet
  if (!w.up) SCENE.breath({ sec: w.sec });
  emit('surge', { up: w.up, sec: w.sec });
}
// The end of a giant: everything else holds its breath, from the moment his heart burns for the last time until 5 seconds after his fall.
// No order, no flag, no new block, no captain, no card
const still = () => run - dir.fellAt < TRIUMPH.hush || (typeof partedNow === 'function' ? partedNow() : giants.some((g) => g.alive && g.heart > 0 && g.hold === 1 && g.life < 3));
on('giantfall', () => (dir.fellAt = run));
function stepDanger(dt) {
  stepSurge(dt);
  const h = hero;
  stepClank(h);
  stepRoots(h, dt);
  // how long nothing has touched him
  if (h.hp < (dir.hpWas ?? h.hp) - 0.4 * dt) dir.quietT = max(0, dir.quietT - dt * 6);
  else dir.quietT += dt;
  if (h.hp < (dir.hpWas ?? h.hp) - 8) dir.quietT = 0;
  stepKeen((dir.hpWas ?? h.hp) - h.hp, dt);
  dir.hpWas = h.hp;
  if ((dir.idleT += dt) > 12) {
    dir.idleT = 0;
    if (!dir.main && dir.backT <= 0) closeIn(0.7);
  }
  const low = h.hp / h.max,
    to = clamp((dir.quietT - 8) / 32, 0, 1) * clamp((low - 0.25) * 3, 0, 1);
  dir.press += clamp(to - dir.press, -dt * 0.4, dt * 0.05);
  // close to death: they let him breathe once, for a few seconds
  if (h.hp < 25 && h.hp > 0 && !dir.main && !rooted() && run - (dir.pityT ?? -99) > 45) {
    dir.pityT = run;
    stepBack(6, 6);
  }
  // a block that runs throws over whoever stands in its way, once in each run
  for (const f of drills) {
    if (f.kind !== 'host' || f.gone || !((f.mode === 3 && f.mt > BRACE) || (f.mode === 2 && f.v > 3))) {
      f.threw = 0;
      continue;
    }
    if (f.threw || abs(h.x - f.x) > 5 || abs(h.z - f.z) > 5) continue;
    // only on the red that is painted for it. A block that makes room, or was pushed off its lane, has none: it pushes and no more
    if (!omens.some((o) => (f.mode === 3 ? o === f.road : o.wall === f.lane && abs(sin(o.a) - f.wx) + abs(cos(o.a) - f.wz) < 0.1) && inRed(o))) continue;
    const [d, m] = HEAVY.charge;
    if (heavy(d, f.x, f.z, m, struckBy(f, 'charge'))) f.threw = 1;
  }
  // the arrowhead: whoever is in its body while it runs
  for (const f of drills)
    if (f.kind !== 'wedge' || f.mode !== 2) f.threw = f.kind === 'wedge' ? 0 : f.threw;
    else if (!f.threw && hypot(h.x - f.x, h.z - f.z) < min(3.6, f.r * 0.7) && heavy(HEAVY.wedge[0], f.x, f.z, HEAVY.wedge[1], struckBy(f, 'charge'))) f.threw = 1;
  stepAnswer(dt);
  stepInside(dt);
  stepNeed(dt);
  if (hero.hat) stepThief();
  stepArena(dt);
}
// two lines clap together: whoever stands between them
on('clap', (f) => {
  const x = hero.x - f.x,
    z = hero.z - f.z,
    a = f.a + PI / 2;
  if (abs(x * sin(a) + z * cos(a)) > f.len + 0.5 || abs(x * sin(f.a) + z * cos(f.a)) > 1.7 - INSIDE) return;
  heavy(HEAVY.jaws[0], hero.x - sin(f.a) * 2, hero.z - cos(f.a) * 2, HEAVY.jaws[1], struckBy(f, 'charge'));
});
// ── the army does more than run straight at him, and more often against whoever plays well (dir.keen): an arrowhead, two lines that clap together, a
// column round him; where the night has them also archers and riders. One after the other, never beside a side that runs or in a breath; on the stage
// of the last giant only the arrowhead, and he waits for it (armyFirst).
const ANSWER = { from: 60, slow: 24, fast: 7, last: '' };
on('reset', () => (dir.answerT = 4));
function stepAnswer(dt) {
  if (night.kind !== 'night' || run < ANSWER.from) return;
  if (!dir.surge.up || dir.backT > 0 || dir.wallT > 0 || dir.giantT > 0 || still() || (!dir.main && giants.some((g) => g.alive)) || giants.some((g) => g.alive && (g.mode === 'rise' || (g.blow && !g.blow.landed) || giantOpen(g))) || dir.captain?.duel) return void (dir.answerT = max(dir.answerT, 2.5));
  if ((dir.answerT -= dt) > 0) return;
  const can = [['wedge', { n: 66 }], ['wedge', { n: 45, two: 1 }], ['jaws', { w: 22 }], ['stream', { n: 170 }]];
  if (dir.main) can.length = 1;
  if (comes(4)) can.push(['archers', { n: 12, bar: true }]);
  if (comes(8)) can.push(['riders', { n: 2 }]);
  const from = can.filter(([k]) => dir.main || k !== ANSWER.last),
    [what, o] = from[(R() * from.length) | 0];
  if (rookie() && !dir.main && !mayCome(what)) return void (dir.answerT = 2);
  ANSWER.last = what;
  dir.answerT = lerp(ANSWER.slow, ANSWER.fast, dir.keen) * (dir.main ? 2 : 1);
  scene(what, o);
  if (o.two) setT('answer', 1.4, () => state === 'play' && scene(what, o)); // and a second one from another side
  emit('answer', { what });
}
// Little health: there is one thing worth running to, a shrine with green smoke that one sees from afar, in a lane between the blocks. A ring round it
// gives nearly half of the health back. And nobody runs alone through empty land then: after three seconds some are behind him
function stepNeed(dt) {
  const h = hero;
  const young = rookie() && !NEW.had.shrine; // the first time his health is low he learns where it comes back
  dir.needT = h.hp < h.max * (young ? 0.45 : 0.4 + 0.12 * dir.mercy) ? dir.needT + dt : 0;
  if (dir.needT <= 0 || tick % 15) return;
  if (dir.needT > (young ? 0.2 : 1.5) && run > (young ? 12 : dir.helpAt) && !goals.some((q) => q.kind === 'shrine' && !q.done)) {
    const p = young ? laneNear(7, 14) || laneNear(10, 20) : laneNear(10, 20),
      q = p && newGoal('shrine', p[0], p[1]);
    if (q) {
      q.stay = young ? 45 : 26;
      isNew('shrine');
      dir.helpAt = run + 75 - 30 * dir.mercy;
    }
  }
  let n = 0;
  near(h.x, h.z, 9, (i) => st[i] === 1 && n++);
  dir.aloneT = n < 5 && dir.backT <= 0 && !arenaNow() ? dir.aloneT + 0.25 : 0;
  if (dir.aloneT < 3) return;
  dir.aloneT = -4;
  levy(18, 13).forEach(free);
}
// a place next to a standing block, where one can just run round something; on the stage of a giant if there is one
function laneNear(from, to) {
  const A = arenaNow(),
    list = hosts();
  let b = null,
    bs = 1e9;
  for (let k = 0; k < 110; k++) {
    const a = R() * TAU,
      d = rr(from, to),
      x = hero.x + sin(a) * d,
      z = hero.z + cos(a) * d;
    if (abs(x) > HALF - 7 || abs(z) > HALF - 7 || (A && hypot(x - A.x, z - A.z) > A.r - 4)) continue;
    let bad = (A ? 0 : 30) + (inView(x, z) ? 0 : 14); // he shall see it
    for (const f of list) {
      const l = hypot(f.gx - x, f.gz - z);
      if (l < 8.4) bad += 60;
      else if (l < 12) bad -= bad > 20 ? 20 : 0; // one stands beside it: that is the price
    }
    for (let q = 0; q < 8; q++) if (solid[clampCell(x + cos((q / 8) * TAU) * 3.6, z + sin((q / 8) * TAU) * 3.6)]) bad += 40;
    if (bad >= 40) continue;
    bad += crowdedBy(x, z) * 8; // and no tower that grows into it
    if (bad < bs) {
      bs = bad;
      b = [x, z];
    }
  }
  return b;
}
// The inside of a block is the worst place on the field: they get up, lower their spears at him, and throw him out.
// Whoever cuts himself a hole in time has nobody near enough to stab. While he strikes the spears in his back count (weapons/mistakes.js), not these
function stepInside(dt) {
  const h = hero,
    f = drills.find((f) => f.kind === 'host' && f.mode === 1 && !f.gone && f.n > 40 && toHero(f) < 4.8),
    round = () => {
      let n = 0;
      near(h.x, h.z, 1.9, (i) => fm[i] === f.id && st[i] === 1 && !dead[i] && !(daze[i] > 0) && n++);
      return n;
    };
  dir.inT = f && !(h.thrown > 0) && !h.blow && !(h.hemmed > 0) && round() > 7 ? (dir.inT || 0) + dt : min(dir.inT || 0, 0) + dt * 0.5;
  if (!(f && dir.inT > 0.4)) return;
  dir.inT = -1;
  blowSoon({
    x: h.x,
    z: h.z,
    r: 2.2,
    dur: 0.65,
    by: 'spears',
    f(o) {
      if (!f.gone && inRed(o) && round() > 5) heavy(HEAVY.spears[0], f.x, f.z, HEAVY.spears[1], struckBy(f, 'spears'));
    },
  });
}
// He dashed right through a charge: the block stops where it is and stands open
on('through', ({ by: b }) => {
  const f = b?.what;
  if (f?.kind === 'wedge' || f?.kind === 'jaws') return void dissolve(f, 3); // these fall apart
  if (f?.kind !== 'host') return;
  f.v = 0;
  f.gx = f.x;
  f.gz = f.z;
  f.lock = 0;
  if (f.no === undefined) findField(f, f.x, f.z);
  go(f, 1);
  for (let i = 0; i < nA; i++) if (fm[i] === f.id) daze[i] = max(daze[i], 1.6 + sd[i] * 0.5);
});
// The stage of a giant is not empty: again and again a block marches in and kneels near the hero, harmless and ready to be reaped, for embers, jade
// and a little health. So there is a choice: his next opening or this ring.
function feedArena(s, dt) {
  const inside = drills.filter((f) => f.fed && !f.gone);
  if (inside.length > (s.great ? 0 : 1) || (dir.feedT = (dir.feedT || 0) - dt) > 0) return;
  const g = giants.find((g) => g.alive && g.arena);
  let b = null,
    bs = 40;
  for (const f of hosts())
    if (f.mode === 1 && !f.fed && f.n > 90 && toHero(f) < bs) {
      bs = toHero(f);
      b = f;
    }
  // a place on the stage: not on him, not on the hero, not where the other one kneels
  let x = 0,
    z = 0,
    q = -1;
  for (let k = 0; b && k < 14; k++) {
    const a = R() * TAU,
      r = s.great ? s.r * rr(0.6, 0.8) : R() * max(3, s.r - 8), // on a great stage at the side, so that one sees his feet and signs
      X = within(s.x + sin(a) * r, 6),
      Z = within(s.z + cos(a) * r, 6),
      free = min(hypot(X - hero.x, Z - hero.z) - 7, (hypot(X - g.x, Z - g.z) - 9) * 0.7, ...inside.map((f) => hypot(X - f.gx, Z - f.gz) - 10));
    if (!solid[clampCell(X, Z)] && free > q) ((q = free), (x = X), (z = Z));
  }
  dir.feedT = q < 0 ? 2 : 9;
  if (q < 0) return;
  leaveField(b);
  dropFlag(b);
  Object.assign(b, { fed: 1, lock: 0, haste: 1, gx: x, gz: z });
}
// Round the stage of a giant they stand shield to shield, and whoever runs into them is pushed back in
function stepArena(dt) {
  const s = arenaNow();
  if (!s) {
    for (const f of drills) f.fed = 0; // he has fallen: they find a field again
    return;
  }
  if (tick % 15 === 0)
    for (const f of drills) if (f.kind === 'host') f.lock = !f.fed && f.mode === 1 && abs(hypot(f.x - s.x, f.z - s.z) - s.r - 6) < 7 ? 1 : 0;
  feedArena(s, dt);
  dir.edgeT = (dir.edgeT || 0) - dt;
  const h = hero,
    dx = h.x - s.x,
    dz = h.z - s.z,
    d = hypot(dx, dz) + 0.01;
  if (d < s.r || dir.edgeT > 0 || !drills.some((f) => f.lock && hypot(f.x - h.x, f.z - h.z) < 6.6)) return;
  dir.edgeT = 1;
  heavy(4, h.x + dx / d, h.z + dz / d, 3, 'shields');
}
// The hat lies on the field (weapons/hat.js): after six seconds a plain soldier runs to it, picks it up and carries it to the captain, or out of the picture
const hatDue = 6;
function stepThief() {
  const q = hero.hat;
  if (!(q.by >= 0)) {
    if (q.t < hatDue || tick % 6 || orders.now || still() || !mayCome('thief')) return; // one thing to run after at a time
    let b = -1,
      bs = 12;
    near(q.x, q.z, 12, (i, dx, dz, d) => {
      if (st[i] === 1 && !ty[i] && !fm[i] && !(daze[i] > 0) && !(scared[i] > 0) && d < bs) {
        bs = d;
        b = i;
      }
    });
    if (b < 0) {
      // nobody loose near by: one steps out of a block
      if (!(q.sent > run - 4)) levy(1, 8).forEach(free, (q.sent = run));
      return;
    }
    if (bs < 1.1) return void hatThief(b);
    mood[b] = RUN;
    tx[b] = q.x;
    tz[b] = q.z;
    return;
  }
  const i = q.by,
    c = dir.captain;
  if (q.worn) return; // the captain wears it until he falls: he strikes harder (night/captain.js)
  if (c && hypot(c.x - px[i], c.z - pz[i]) < 1.8) {
    mood[i] = CHASE;
    Object.assign(q, { by: c.i, who: c.id, worn: true });
    return void emit('hat', { on: false, at: 'worn', by: c.i, x: c.x, z: c.z });
  }
  if (dead[i] || st[i] !== 1) return;
  mood[i] = RUN;
  hp[i] = max(hp[i], life(0));
  const dx = c ? c.x - px[i] : px[i] - hero.x,
    dz = c ? c.z - pz[i] : pz[i] - hero.z,
    d = hypot(dx, dz) + 0.01,
    // without a captain he stops at the edge of the picture and looks back: nobody has to chase him over the whole field
    near0 = !c && d > 17 ? 0 : 7;
  tx[i] = within(px[i] + (dx / d) * near0, 4);
  tz[i] = within(pz[i] + (dz / d) * near0, 4);
}
