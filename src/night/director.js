// ───────── the director: he leads a night like a piece of music (calm, swell, peak, breath) and listens to the player
// A night is data in night/nights.js: a list of [second, scene, options]. The seconds are not real ones: `dir.clock` runs faster when the
// player is bored and slower when he is badly hurt. How many come is multiplied by `dir.might`, how strong the player is.
const dir = {
  night: null, // the data of this night
  clock: 0, // seconds of the script
  mercy: 0, // after two losses in a row: see 'reset'
  at: 0, // next line of the script
  heat: 0, // 0 calm … 1 the player is in trouble
  bored: 0, // seconds without anything to do
  tempo: 1,
  might: 1,
  loose: 0, // free soldiers near the hero
  want: 0, // how many there should be
  main: false, // the last giant is up
  mainAt: 0,
  escort: 0,
  ease: 1, // a little easier after many defeats
  quick: 1, // vows: everybody faster, more of them, the script faster
  more: 1,
  haste: 1,
};
// how far one can see to the side from here, in metres (see camera() in look/draw.js)
const viewR = () => 14 + (state === 'title' ? 60 : lerp(32, 50, min(1, run / 300))) * 0.4;
// Every night begins like the first one: tougher soldiers and dearer touches come in during the first 90 seconds
const wakes = () => (night.kind === 'night' ? min(1, run / 90) : 1);
const hpMul = () => (yardOn ? YARD.strong : (1 + Math.pow(run / 60, 1.5) * 0.42) * lerp(1, dir.night?.tough || 1, wakes()) * dir.ease);

// does this night have such soldiers? (the endless night has all of them)
const comes = (t) => !t || !dir.night?.has || dir.night.has.includes(KIND[t].id);
on('reset', (title) => {
  const n = (faceOn && nights[night.id + '-' + faceOn.id]) || nights[night.id] || nights.pit; // the second face of a place has a night of its own
  Object.assign(dir, { night: n, clock: 0, at: 0, heat: 0, bored: 0, tempo: 1, might: 1, loose: 0, want: 0, main: false, mainAt: 0, escort: 0 });
  Object.assign(dir, { rate: 9, kills0: 0, stress: 0, boss: null, fallen: 0, lead: null, giantT: 0, lesson: null });
  // Whoever loses the same night again and again gets it a little easier each time from the second loss in a row on, all of it from the fourth on; a win ends it.
  // mercy 0 to 1: softer soldiers, smaller wounds, longer breaths, one danger fewer at a time, giants who are out of breath longer. Nobody tells him
  const lost = title || night.kind !== 'night' ? 0 : save.get('foes.lost.' + night.id, 0);
  dir.mercy = clamp((lost - 1) / 3, 0, 1);
  dir.ease = max(0.82, 1 - 0.03 * lost) - 0.1 * dir.mercy;
  dir.script = title || yardOn ? [] : scriptOf(n);
  wake.fill(1e9);
  // lantern bearers and guards stand among the sleepers only where the night has them
  if (!title) for (let i = 0; i < nA; i++) if (ty[i] && (!comes(ty[i]) || n.later?.includes(KIND[ty[i]].id))) setKind(i, 0);
  if (!title) n.open?.();
});
on('end', (won) => {
  if (night.kind === 'night') save.set('foes.lost.' + night.id, won ? 0 : save.get('foes.lost.' + night.id, 0) + 1);
});
// what a hit does to the heat
let lastHp = 100;
function feel(dt) {
  const h = hero,
    lost = max(0, lastHp - h.hp) / h.max;
  lastHp = h.hp;
  dir.heat = clamp(dir.heat + lost * 1.7 + (h.cont > 2 ? dt * 0.08 : 0) - dt * 0.055, 0, 1);
  const low = 1 - h.hp / h.max;
  dir.stress = max(dir.heat, low > 0.6 ? low : 0);
  dir.bored = dir.loose < dir.want * 0.35 && !omens.length && !drills.some((f) => toHero(f) < 24) ? dir.bored + dt : 0;
  // far more of them are up than there should be: first let him clear that
  const glut = clamp((dir.loose - dir.want * 1.5 - 40) / 160, 0, 1);
  dir.tempo = clamp(1.05 - dir.stress * 0.5 - glut * 0.5 + min(1, dir.bored / 5) * 1.6, 0.35, 2.6);
  // strong is who breaks much: about 9 a second in the first minute, 45 a second in the sixth
  if (tick % 60 === 0) {
    dir.rate = lerp(dir.rate ?? 9, kills - (dir.kills0 || 0), 0.06);
    dir.kills0 = kills;
    const usual = 9 + run * 0.1;
    // little: who has bought something in the workshop shall feel it
    dir.might = clamp(lerp(dir.might, 0.84 + 0.2 * clamp(dir.rate / usual, 0, 2) - dir.stress * 0.25, 0.1), 0.7, 1.2);
  }
}
const curve = (c, t) => {
  if (typeof c === 'function') return c(t);
  for (let k = 1; k < c.length; k++) if (t < c[k][0]) return lerp(c[k - 1][1], c[k][1], (t - c[k - 1][0]) / (c[k][0] - c[k - 1][0]));
  return c[c.length - 1][1];
};
function direct(dt) {
  if (state === 'title') return crowdOfTitle(dt);
  stepDrills(dt);
  if (state !== 'play' || winT >= 0) return;
  stepKinds(dt);
  if (yardOn) return yard.walk(dt);
  feel(dt);
  const n = dir.night;
  dir.clock += dt * dir.tempo * dir.haste;
  moreActs();
  while (dir.at < dir.script.length && dir.script[dir.at][0] <= dir.clock) {
    const [, what, o] = dir.script[dir.at++];
    scene(what, o || {});
  }
  if (dir.main && n.escort) {
    // the last giant is up: what comes with him repeats until he falls
    const e = n.escort;
    dir.mainAt += dt * dir.tempo;
    while (e.length && dir.mainAt > e[dir.escort % e.length][0] + floor(dir.escort / e.length) * n.round) {
      const [, what, o] = e[dir.escort++ % e.length];
      scene(what, o || {});
    }
  }
  if (tick % 12 === 0) loosen();
  stepHost(dt);
  stepFlags(dt);
  stepDanger(dt);
  stepOrders(dt);
  stepCaptain(dt);
  dir.giantT -= dt;
  leadOn(dt);
  n.rule?.(dt);
  for (const v of vowsNow) v.step?.(dt);
  stepGoals(dt);
}
// health that one soldier who touches the hero takes in a second
// Beside a giant he is the danger, not the crowd; and while his circle is golden or his heart is open nobody stabs at all
const besideGiant = () => (goldenNow() ? 0 : giants.some((g) => g.alive) ? 0.45 : 1);
const bite = () => min(1 + run * 0.0086, 3.4) * (dir.night?.bite || 1) * lerp(0.6, 1, wakes()) * (1 - 0.4 * dir.mercy) * (1 + KEEN.bite * (dir.keen || 0)) * besideGiant();
// Is this a good moment to stop and choose something? Not while a side of the field gets up and runs, not while a giant is announced or
// stands up, not while the hero is in the thick of it or a danger is marked where he stands.
const goodTime = () =>
  dir.wallT <= 0 &&
  dir.giantT <= 0 &&
  !place.great?.() && // its own great moment: avalanche, great wave, the lamps
  hero.cont < 4 &&
  !giants.some((g) => g.alive && g.mode === 'rise') &&
  !omens.some((o) => !o.soft && hypot(o.x - hero.x, o.z - hero.z) < (o.r || 0) + 3);
// Does a blow also wake those who sleep next to it? Only as long as there are not enough awake: the night has its waves, whatever is hit by chance.
const stirred = () => dir.loose < dir.want;
// keeps the number of free soldiers near the hero at what the night wants
function loosen() {
  let n = 0;
  const on1 = [],
    off = [];
  near(hero.x, hero.z, 26, (i, dx, dz, d) => {
    if (st[i] !== 1 || fm[i] || daze[i] > 0 || py[i] > 0.1) return;
    if (mood[i] === CHASE) {
      n++;
      if ((ty[i] === 0 || ty[i] === 2) && d > 2.5) on1.push([ty[i] === 2 ? d + 6 : d, i]);
    } else if (mood[i] === KEEP && ty[i] === 0) off.push([d, i]);
  });
  dir.loose = n;
  dir.want =
    curve(dir.night.flow, dir.clock) *
    dir.might *
    dir.more *
    (1 + 0.4 * (dir.keen || 0)) *
    (1 - dir.stress * 0.45) *
    (dir.main ? 0.9 : 1) *
    (arenaNow()?.great ? 0.3 : 1) * // on the stage of a great giant he is the danger, not the crowd
    (dir.wallT > 0 || dir.backT > 0 ? 0.5 : 1);
  // Only so many go for the hero at a time. Whoever is left over from a broken block waits a few metres off until it is his turn.
  let over = n - dir.want * 1.2 - 8;
  if (over > 0) {
    on1.sort((a, b) => b[0] - a[0]);
    on1.length = min(on1.length, Math.ceil(over));
    backToRanks(on1.map((q) => q[1]));
    return;
  }
  let lack = dir.want - n;
  if (lack < 6) return;
  off.sort((a, b) => a[0] - b[0]);
  for (const [, i] of off) {
    if (lack < 1) break;
    mood[i] = CHASE;
    lack--;
  }
  if (lack < 6) return;
  const k = Math.ceil(min(lack * 0.22, 26)),
    who = levy(k, viewR() * 0.8);
  for (const i of who) free(i);
}
// on the title page the whole army is up; who is broken comes back over the edge
function crowdOfTitle(dt) {
  let n = min(ARMY - nA, 600 * dt + R());
  while (n-- >= 1) {
    const s = (R() * 4) | 0,
      e = HALF - 1,
      q = rr(1 - e, e - 1),
      i = add(s < 2 ? (s ? e : -e) : q, s < 2 ? q : s === 2 ? e : -e, R() < 0.012 ? 1 : R() < 0.03 ? 2 : 0, true);
    if (i >= 0) py[i] = 5;
  }
}
// whole seconds until the last giant comes, as the script stands now (the endless night has none: 0)
const untilLast = () => {
  const l = dir.script?.find((l) => l[2]?.main);
  return l ? max(0, Math.ceil(l[0] - dir.clock)) : 0;
};
