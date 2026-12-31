// ───────── the fight with a giant (docs/FIGHT.md, section 4), the same for every kind
// He strikes in strings of two or three blows, each with its own time, never the same string twice. After the last one he is out of breath and
// his feet get circles: a ring round one, or a dash right through his last blow, and he falls on his knee. The shields over his chest spring
// open and the lamp in it burns for five seconds. Only blows against this heart count. When a phase is used up he rises, angrier, with new blows.
//
// A kind takes part with `fight` = {
//   strings: [{ phase, blows: [[kind, seconds until it lands], …] }, …]
//   blows: { kind: { aim(g, b), dmg, metres, after, land(g, b) } }   aim sets the place: b.x, b.z, b.r, or a lane b.a, b.len, b.hw; b.track: follows the hero (m/s) until b.lock seconds before it lands
//   further for a blow: b.own = it draws its own sign; under(g, b): is the hero hit (instead of the circle or lane); done(g, b): it is over (instead of `after`)
//   worn(g): what he loses for good at the end of a phase; scars: [[bones], …]: what breaks off for good at every opening, also at one that brought little
//   heart(g): [x, y, z] of the lamp, core(g): [x, z, r] where one strikes it, chest: { bone, up, r } the shields that spring open
// } and the modes `rest` (out of breath, sets g.marks), `kneel`, `stagger` (a plate has taken it), `up` (rises when the heart closes), `rage` (a new
// phase), and one for every kind of blow.
// For everybody: g.phase, g.phases, g.heart (seconds, 0 closed), g.core, g.plates, g.arena { x, z, r }, g.hp / g.max = strength of this phase.
// Events: blow { wait, x, z, r, by, last } (one object, its place moves while the blow follows the hero), heart { at: opens, struck, closes },
// phase { g, phase }, plate { g, left }
const HEARTFOR = 5, // seconds it stays open
  LOCK = 0.45; // so long before it lands a blow stops following the hero
const isGreat = (g) => g.S > 1.2 || !!g.K.fight.great;
const lastHeart = (g) => g.phase === g.phases && !g.act?.more; // nothing comes after this one
on(
  'giantrise',
  (g) => {
    const F = g.K.fight;
    if (!F) return;
    const great = isGreat(g),
      told = typeof orders === 'object' ? orders : {}; // the Emperor's orders of this night (night/orders.js)
    Object.assign(g, {
      phases: F.phases ?? (great ? (g.toy ? 3 : F.hearts || (g.K.sits ? 3 : 4)) : 2), // a great one has four hearts; the Emperor and the Wave (`hearts`) three
      phase: 1,
      // What the heart stands in one phase: a blow counts 1, a heavy one 2, so an opening brings some six; and in a night there is one about every
      // 28 seconds. First giant about a minute, great one two to two and a half (docs/FIGHT.md)
      full: great ? 7 : firstNight() ? 5 : 7,
      heart: 0,
      core: null,
      plates: great ? min(2, told.kept | 0) : 0, // carried out: his armour
      // a great one: a second longer in any case, there is further to run round him
      weak: (great ? 2 + min(2, told.stopped | 0) : 0) + 2.5 * dir.mercy, // stopped: he needs longer to get his breath
      arena: { x: (g.x + hero.x) / 2, z: (g.z + hero.z) / 2, r: great ? 16 + 8 * g.S : 14 + 7 * g.S, great },
      string: null,
      pace: [0, 0, hero.x, hero.z],
      scars: 0,
      beat: 0,
      blow: null,
    });
    g.life = g.full;
    g.weak0 = g.weak;
    g.hold = g.hold0 = g.phases;
    if (typeof struck !== 'undefined' && !struck.includes(heartTakes)) struck.push(heartTakes);
  },
  -20,
);

// ── strings and blows
const goTo = (g, m) => ((g.mode = m), (g.mt = 0), (g.did = 0));
function beginString(g) {
  if (armyFirst(g)) return; // a block or a whole side is running at the hero: that one first (night/danger.js)
  if (g.only) {
    // one of the Emperor's toys (giants/toys.js): the one string everybody knows
    g.string = g.only;
    g.beat = 0;
    return blowNext(g);
  }
  const all = g.K.fight.strings.filter((s) => s.phase <= g.phase && s !== g.string),
    fresh = all.filter((s) => s.phase === g.phase),
    from = fresh.length && (g.fresh || R() < 0.7) ? fresh : all;
  g.fresh = false;
  g.string = from[(R() * from.length) | 0];
  g.more = dir.keen > 0.35 && !weary(g) && !playthings.on; // whoever plays well (night/danger.js) meets one blow more: the first of the string once again
  g.beat = 0;
  blowNext(g);
}
// After a hundred seconds he is weary: his strings are shorter and slower, so he is out of breath more often and his heart stands less. Nobody has to fight for ever
const weary = (g) => g.t > 100 - 50 * dir.mercy;
const HASTE = [1, 1, 0.88, 0.8, 0.8], // with every phase he is faster
  AHEAD = [0, 0.1, 0.2, 0.3, 0.3], // and strikes where the hero will be in so many seconds
  CUNNING = 0.75; // one blow in three (from the second heart on every second) goes where he is running to: whoever only keeps running is hit
function blowNext(g) {
  const s = g.string.blows,
    l = weary(g) ? s.slice(-2) : g.more ? [...s, s[0]] : s;
  g.blow = null;
  if (g.beat >= l.length || !hero.alive) {
    g.grace = 5;
    g.gift = g.easy || (firstNight() && !isGreat(g) && g.phase < 2) ? 1.5 : 0; // the first giant of a life: a little longer, one has to learn it
    g.sighed = g.room = null;
    g.looked = 0;
    g.weak = playthings.on ? g.weak0 : max(0, g.weak0 - 1.6 * dir.keen); // and a shorter breath, but always long enough to run round the circle once
    return goTo(g, 'rest');
  }
  const [kind, T] = l[g.beat++],
    B = g.K.fight.blows[kind],
    b = {
      B,
      kind,
      T: T * (firstNight() && !isGreat(g) ? 1.12 : 1) * (weary(g) ? 1.12 : 1 - 0.08 * dir.keen) * HASTE[g.phase] * (g.toy && g.act.more ? 0.9 : 1),
      x: hero.x,
      z: hero.z,
      r: 4,
      by: g,
      last: g.beat === l.length,
      ahead: R() < (g.phase > 1 ? 0.5 : 0.33) ? CUNNING : AHEAD[g.phase],
    };
  b.off = g.wild && R() < 0.5 ? [rr(-g.wild, g.wild), rr(-g.wild, g.wild)] : [0, 0]; // he strikes about in the dark
  goTo(g, kind);
  g.blow = b;
  B.aim(g, b);
  b.wait = b.T;
  if (!b.own) b.sign = b.hw ? warnLane(b.x, b.z, b.a, b.len, b.hw, b.T) : warnRing(b.x, b.z, b.r, b.T);
  emit('blow', b);
}
// is the hero where it lands?
function underBlow(b) {
  const x = hero.x - b.x,
    z = hero.z - b.z;
  if (!b.hw) return x * x + z * z < (b.r - INSIDE) ** 2; // what is not red is safe (night/omens.js)
  const s = sin(b.a),
    c = cos(b.a),
    along = x * s + z * c;
  return along > INSIDE && along < b.len - INSIDE && abs(x * c - z * s) < b.hw - INSIDE;
}
// Every step while a blow runs. True in the step in which it lands
function blowStep(g, dt) {
  const b = g.blow;
  if (!b) return false;
  if (b.landed) {
    if (b.B.done ? b.B.done(g, b) : g.mt > b.T + (b.B.after ?? 0.45)) blowNext(g);
    return false;
  }
  b.wait = b.T - g.mt;
  if (b.track && b.wait > (b.lock ?? LOCK)) {
    // its shadow runs after him, slower than he can run, and stands still for the last moment
    const [tx, tz] = b.goal ? b.goal() : [hero.x, hero.z],
      x = tx + b.off[0] + g.pace[0] * b.ahead - b.x,
      z = tz + b.off[1] + g.pace[1] * b.ahead - b.z,
      q = min(1, ((b.track + 1.5 * min(2, g.phase - 1) + (b.ahead === CUNNING ? 3 : 0)) * dt) / (hypot(x, z) + 0.01));
    b.x += x * q;
    b.z += z * q;
    if (b.sign) ((b.sign.x = b.x), (b.sign.z = b.z));
  }
  if (b.wait > 0) return false;
  b.landed = true;
  blowLands(g, b);
  return true;
}
function blowLands(g, b) {
  if (hero.alive && (b.B.under ? b.B.under(g, b) : underBlow(b))) blowMeets(g, b, b.hw ? g.x : b.x, b.hw ? g.z : b.z);
  crushOwn(b);
  b.B.land?.(g, b);
  if (b.through && b.last && g.alive && g.mode !== 'kneel') kneelGiant(g, g.arm || 0, false);
}
// He does not look where he strikes: his own men under the blow break. Whoever leads him into the crowd has the way cleared
function crushOwn(b) {
  const o = b.sign;
  if (!o) return;
  near(o.x, o.z, (o.r || 0) + (o.len || 0) + 1, (i, dx, dz, d) => {
    if (st[i] === 1 && !ty[i] && inOmen(o, px[i], pz[i], 0)) hurt(i, 1e4, (dx / d) * 9, (dz / d) * 9, 5 + 4 * R());
  });
}
// It reaches the hero, coming from x, z: once in every blow. A dash at the very last moment goes right through (weapons/strike.js, which also gives
// the embers). Blows that take their time to arrive (the Wheel, the Wave) call this themselves
function blowMeets(g, b, x, z) {
  if (b.met) return;
  b.met = true;
  b.through = rightThrough(g);
  if (!b.through) strikeHero(b.B.dmg ?? 40, x, z, b.B.metres ?? 9);
}
// a heavy blow from x, z: it costs health and throws the hero away from there (night/danger.js)
function strikeHero(d, x, z, metres) {
  return heavy(d, x, z, metres, 'giant');
}

// ── the opening
// A ring round his foot (both: he stays down longer) or right through his last blow. A plate of armour takes it instead, once
// sec: only so long, for a mistake of his own (the Wheel falls flat and misses)
function kneelGiant(g, foot, both, sec) {
  if (SAFE[g.mode] || g.fall) return; // he still builds himself: there is no heart yet
  const cut = g.blow && !g.blow.landed ? omens.indexOf(g.blow.sign) : -1;
  if (cut >= 0) omens.splice(cut, 1); // the blow he no longer strikes takes its sign with it
  g.blow = null;
  g.marks = [];
  if (g.plates > 0) {
    g.plates--;
    goTo(g, 'stagger');
    emit('plate', { g, left: g.plates });
    return;
  }
  g.knee = foot;
  g.long = sec || HEARTFOR + (both ? 1.2 : 0) + (firstNight() ? 1 : 0) + 1.5 * dir.mercy;
  goTo(g, 'kneel');
}
// He is down: the shields over the lamp spring away, and nobody climbs back there while it burns
function openHeart(g) {
  const c = g.K.fight.chest,
    { bone, up, r } = typeof c === 'function' ? c(g) : c,
    S = g.S,
    s1 = sin(g.a),
    c1 = cos(g.a);
  g.heart = g.long;
  for (let s = g.slot0; s < g.extra0; s++) {
    const q = s * 9;
    if (sBone[s] !== g.bone0 + bone || sLoc[q + 2] < 0 || hypot(sLoc[q], sLoc[q + 1] - up * S) > r * S) continue;
    sShut[s] = 1;
    const i = sWho[s];
    if (i < 0 || i >= nA || gMode[i] !== SEAT) continue;
    const f = rr(5, 10),
      w = Math.sign(sLoc[q]) * rr(3, 8);
    letGo(i, s1 * f + c1 * w, rr(1, 6), c1 * f - s1 * w, false);
  }
  const [x, , z] = g.K.fight.heart(g);
  emit('heart', { at: 'opens', g, x, z, sec: g.heart });
  if (g.life <= 1 && lastHeart(g)) burnWhite(g);
}
const heartBone = (g) => (typeof g.K.fight.chest === 'function' ? g.K.fight.chest(g) : g.K.fight.chest).bone;
// a point on a bone: x to its right, y along it, z to its front (m)
function onBone(g, k, x, y, z) {
  const o = (g.bone0 + k) * 16;
  return [0, 1, 2].map((q) => boneM[o + q] + boneM[o + 3 + q] * x + boneM[o + 6 + q] * y + boneM[o + 9 + q] * z);
}
// ── a drawn ring, for the kinds without special wishes: round the open heart, or round one of his circles when he is out of breath
// (a ring can close in the very step in which the heart opens, before g.core is there)
const ringAtCore = (g, d) => (ringCover(d.poly, ...(g.core || g.K.fight.core(g))) > 0.35 ? { core: d.ember >= 3 ? 3 : 1.5 } : null);
function caughtResting(g, d) {
  if (g.heart > 0) return ringAtCore(g, d);
  return g.mode === 'rest' || justLate(g) ? ringedMark(g, d) || null : null;
}
// Whoever closes it a moment too late has done the right thing: under a second it still counts, later he staggers and one reads why nothing happened
const justLate = (g) => clk - g.lateT < 0.8 && !(g.heart > 0) && !SAFE[g.mode] && !['kneel', 'up', 'rage', 'stagger'].includes(g.mode);
function tooLate(g, d) {
  if (g.heart > 0 || SAFE[g.mode] || g.ends || ['kneel', 'up', 'rage', 'stagger', 'rest'].includes(g.mode)) return;
  if (clk - g.lateT > 3 || !g.late.some((m) => ringCover(d.poly, ...m) > 0.4)) return;
  g.lateT = -9;
  setT('late', (d.dur || 0) + 0.05, () => {
    if (!g.alive || g.heart > 0 || g.mode === 'kneel') return;
    const cut = g.blow && !g.blow.landed ? omens.indexOf(g.blow.sign) : -1;
    if (cut >= 0) omens.splice(cut, 1);
    g.blow = null;
    g.marks = [];
    goTo(g, 'stagger');
    say('Too late', 'Close the ring while the circle is gold.');
  });
}
function ringedResting(g, what) {
  if (what.core) return hitHeart(g, what.core);
  if (g.heart > 0 || g.mode === 'kneel') return;
  snd.gong(0.8);
  kneelGiant(g, 0, false);
}
// He throws off whoever stands at his feet. No blow: it costs nothing, but one lies on one's back
function throwOff(g, r, metres) {
  const x = hero.x - g.x,
    z = hero.z - g.z;
  ring3(g.x, g.z, r, 0.5, [1, 0.5, 0.2], 1.2);
  topple(g.x, g.z, r, 0.8);
  if (hypot(x, z) < r) shoveHero(x, z, metres, 0.4, 'giant');
}
// the ground where a blow has landed
function thump(g, x, z, r, much = 1) {
  pound(x, z, r, 0, 0.4);
  ring3(x, z, r * 1.4, 0.45, [1, 0.35, 0.1], 1.2);
  snd.boom(6 + 3 * much, x);
  if (hypot(hero.x - x, hero.z - z) < r + 14) weigh(3);
  topple(x, z, r * 1.5, 0.7 + 0.3 * much);
}
function closeHeart(g) {
  if (!g.heart) return;
  // every opening leaves something for good: a flag breaks, a horn, a spoke. So the fight has an end also for one who strikes badly
  const s = g.K.fight.scars?.[g.scars++];
  for (const b of s || []) {
    if (g.bones[b].cut) continue;
    g.bones[b].cut = true;
    freeBone(g, b, 0.3, () => [rr(-9, 9), rr(4, 12), rr(-9, 9)]);
  }
  g.heart = 0;
  g.core = null;
  sShut.fill(0, g.slot0, g.extra0);
  emit('heart', { at: 'closes', g });
}
// n: 1 a blow, 2 a heavy one, 3 a ring with a full brush
function hitHeart(g, n) {
  if (!(g.heart > 0)) return false;
  const [x, y, z] = g.K.fight.heart(g);
  g.life -= n * (1 + dir.mercy); // after many losses in a row: night/director.js
  g.beaten = 1;
  zigzag(hero.x, 1.4, hero.z, x, y, z);
  for (let k = 0; k < 5 + 4 * n; k++)
    bust(x + rr(-0.6, 0.6), y + rr(-0.6, 0.6), z + rr(-0.6, 0.6), rr(-7, 7), rr(1, 8), rr(-7, 7), rr(0.6, 1.4), R());
  blowBone(g, heartBone(g), 0.012 * n, 8, 0.5);
  emit('heart', { at: 'struck', g, left: max(0, g.life / g.full) });
  if (g.life <= 0) endPhase(g);
  else if (g.life <= 1 && lastHeart(g) && !g.white) burnWhite(g);
  return true;
}
function endPhase(g) {
  closeHeart(g);
  g.hold--;
  if (g.hold <= 0) return partWith(g); // stepBodies fells him
  g.K.fight.worn?.(g);
  g.phase++;
  if (isGreat(g)) g.full = weary(g) ? 5 : 8;
  g.fresh = true; // the first string now is one nobody has seen yet
  g.life = g.full;
  goTo(g, 'rage');
  emit('phase', { g, phase: g.phase });
}
// ── the end. The last blow is one of the hero's own hand, and until he falls nothing else happens.
// When only one blow is missing the heart burns white and stays open (`g.white`): time, the giant himself or the weapons can bring him that far, never
// further. From then until four seconds after the blow partedNow() is true: no order, no card, no paper, nobody strikes, no weapon works.
const parting = { t: 0 };
const partedNow = () => parting.t > 0 || giants.some((g) => g.fall);
// a choice or a paper would be in the way now: he strikes, is out of breath, or his heart is open
const goldenNow = () => giants.some((g) => g.alive && !g.goesOn && (g.heart > 0 || g.mode === 'rest')); // his heart or his circle: nothing else falls on the hero now
const inBlows = () => partedNow() || giants.some((g) => !g.goesOn && (g.heart > 0 || g.blow || g.mode === 'rest' || g.mode === 'kneel'));
// the weapons have knocked nearly everybody out of him: he sinks to his knee by himself
function lastBit(g) {
  if (g.heart > 0 || g.fall || SAFE[g.mode] || g.mode === 'kneel') return;
  if (lastHeart(g)) g.life = min(g.life, 1);
  g.plates = 0;
  kneelGiant(g, g.arm || 0, false);
}
function holdBreath(sec) {
  parting.t = max(parting.t, sec);
  hero.inv = max(hero.inv, 0.2);
  dir.hush = max(dir.hush, sec);
  for (const k in timers) timers[k] = max(timers[k], 0.25);
}
const WHITEWAIT = { words: 3, arrow: 8, on: 20 }; // seconds without the last blow: words at the heart; a mark points to it; the army moves again, the heart stays open
// where a heart is open and the hero is not: he looks elsewhere, or does not know what the white one wants (for the mark, pages/order.js)
function heartLead() {
  const g = giants.find((q) => q.alive && q.core && q.heart > 0 && (!q.white || q.waited > WHITEWAIT.arrow));
  return g && hypot(g.core[0] - hero.x, g.core[1] - hero.z) > (g.white ? 4 : 11) ? { x: g.core[0], z: g.core[1], t: 99 } : null;
}
function burnWhite(g) {
  g.white = true;
  g.long = g.heart = 1e6; // it waits for the hero as long as he likes: the music is silent until he strikes (sound/fight.js)
  for (let k = omens.length; k--;) if (!omens[k].soft && !omens[k].flood) omens.splice(k, 1);
  for (let k = rings.length; k--;) if (!rings[k].mine) rings.splice(k, 1);
  stepBack(8, 7);
  emit('heart', { at: 'white', g, x: g.core?.[0] ?? g.x, z: g.core?.[1] ?? g.z });
}
// From the heart outwards they let go: first a moment of silence, then thousands of pieces over the whole stage, away from the hero
const CRUMBLE = { still: 0.45, wide: 17, sec: 4 }; // seconds of silence; how fast it runs through his body (m/s at size 1); so long everything belongs to it
function partWith(g) {
  const [x, y, z] = g.K.fight.heart(g),
    a = atan2(g.x - hero.x, g.z - hero.z);
  g.alive = false;
  g.hp = 0;
  g.blow = null;
  g.marks = [];
  g.soft = 2;
  if (g.act?.more) toyTell('breaks');
  weigh(4);
  holdBreath(CRUMBLE.sec);
  stepBack(6, 8);
  for (let k = 0; k < 26; k++) bust(x, y, z, rr(-9, 9), rr(1, 11), rr(-9, 9), rr(0.8, 2), R());
  if (g.K.fight.opens) return fellGiant(g); // his armour opens like two doors: the kind does it itself
  g.fall = {};
  g.ends = { t: 0, x, y, z, a, X: g.x, Z: g.z, ang: 0, w: 0, r: 0, down: false };
  goTo(g, 'fall');
}
function stepEnd(g, dt) {
  const e = g.ends;
  e.t += dt;
  if (e.t < CRUMBLE.still) return;
  const S = g.S,
    sa = sin(e.a),
    ca = cos(e.a);
  if (!e.r) {
    if (!g.act?.more) emit('giantbreaks', g);
    ring3(e.x, e.z, 12 * S, 0.7, [1, 0.55, 0.2], 1.4);
  }
  e.r += CRUMBLE.wide * S * dt * (0.4 + e.t);
  e.ang = min(1.1, e.ang + (e.w += 1.5 * dt) * dt); // what is still whole leans away from the hero
  tipBody(g, e.X, e.Z, sa, ca, e.ang);
  let left = 0;
  for (let s = g.slot0; s < g.slot0 + g.slots; s++) {
    const i = sWho[s];
    if (i < 0 || i >= nA || gSlot[i] !== s || st[i] !== 2) continue;
    if (gMode[i] === COME) {
      freeSoldier(i);
      continue;
    }
    if (gMode[i] >= TUMBLE) {
      sWho[s] = -1;
      gSlot[i] = -1;
      continue;
    }
    const x = px[i] - e.x,
      y = py[i] - e.y,
      z = pz[i] - e.z,
      d = hypot(x, y, z) + 0.1;
    if (d > e.r) {
      left++;
      continue;
    }
    const v = rr(3, 11),
      far = rr(2, 9);
    letGo(i, (x / d) * v + sa * far, max(0, (y / d) * v * 0.6) + rr(2, 8), (z / d) * v + ca * far, false);
  }
  if (!e.down && (left < g.max * 0.12 || e.t > 2.4)) {
    // the ground answers
    e.down = true;
    const X = e.X + sa * 6 * S,
      Z = e.Z + ca * 6 * S;
    weigh(4);
    pound(X, Z, 7 * S, 0, 0.5);
    topple(X, Z, 26 * S, 1.8);
    ring3(X, Z, 26 * S, 1.1, [1, 0.5, 0.2], 1.6);
    for (let k = 0; k < 24; k++)
      puff(X + rr(-9, 9) * S, 0.4, Z + rr(-9, 9) * S, rr(-3, 3), rr(0.5, 2), rr(-3, 3), rr(3, 6), rr(1.2, 2.4), 0.5, 0.42, 0.33, 0.4);
    for (let k = 0; k < (isGreat(g) ? 40 : 18); k++)
      gems.push({ x: X + rr(-8, 8) * S, z: Z + rr(-8, 8) * S, y: 1, v: max(2, need * 0.09), s: 2, g: 0, vx: rr(-8, 8), vz: rr(-8, 8), t: 0 });
    if (!g.act?.more) emit('giantfall', g);
  }
  if (e.down && !left) g.gone = true;
}
on('reset', () => (parting.t = 0));
on('step', (dt) => {
  if (!(parting.t > 0) || state !== 'play') return;
  parting.t -= dt;
  holdBreath(0);
});
// for the brush (weapons/strike.js): what can be struck, and where it stands
function heartTakes(s) {
  let took = false;
  for (const g of giants) if (g.heart > 0 && g.core && strikeWay(g).some((p) => s.inside(...p))) took = hitHeart(g, s.heavy ? 2 : 1) || took;
  return took;
}
// The heart hangs high above the circle where one strikes it, and in the picture it covers a place further back. Who stands there, or anywhere between the
// two, believes that he stands before it, and he is right: [x, z, r] from the circle to that place
function strikeWay(g) {
  const [cx, cz, r] = g.core,
    [x, y, z] = g.K.fight.heart(g),
    [ex, ey, ez] = eye || [hero.x, 60, hero.z + 45], // before the first picture (and in tests) a camera like the usual one
    k = ey > y + 5 ? y / (ey - y) : 0,
    X = x + (x - ex) * k,
    Z = z + (z - ez) * k,
    n = Math.ceil(min(30, hypot(X - cx, Z - cz)) / 2) + 1,
    way = [];
  for (let q = 0; q <= n; q++) way.push([lerp(cx, X, q / n), lerp(cz, Z, q / n), r]);
  return way;
}
heartTakes.at = (h, reach, look) => {
  for (const g of giants) {
    if (!(g.heart > 0) || !g.core) continue;
    const x = g.core[0] - h.x,
      z = g.core[1] - h.z,
      d = hypot(x, z) + 0.01,
      way = max(0.3, (d - g.core[2]) * 0.5); // to its edge, and it goes before every soldier who stands about: an open heart is what he wants to hit
    if (d < reach + g.core[2]) look((x / d) * way, (z / d) * way, way);
  }
};

// ── his stage. The horde fights on round him; loose soldiers who are not after the hero step back to the rim and look on, jade that has lain for a while flies to the hero, a broken cart sinks into the ground.
const STAGED = { jade: 3 }; // seconds jade lies there
function sweepStage(g, dt) {
  const A = g.arena,
    rim = A.r + 2.5;
  if (tick % 4 === g.no % 4) {
    near(A.x, A.z, rim, (i, dx, dz, d) => {
      if (st[i] !== 1 || dead[i] || fm[i] || py[i] > 0.3 || mood[i] === CHASE) return;
      const x = px[i] - A.x,
        z = pz[i] - A.z,
        l = hypot(x, z) + 0.01,
        v = (A.great ? 6 : 4) * dt * 4;
      mood[i] = STAND;
      daze[i] = max(daze[i], 0.3); // whoever stands and looks hurts nobody
      px[i] = clamp(px[i] + (x / l) * v, 1 - HALF, HALF - 1);
      pz[i] = clamp(pz[i] + (z / l) * v, 1 - HALF, HALF - 1);
      ux[i] += (x / l - ux[i]) * 0.3;
      uz[i] += (z / l - uz[i]) * 0.3;
      ph[i] += dt * 40;
    });
  }
  if (tick % 10 === 0) for (const q of gems) if (!q.g && q.t > STAGED.jade && hypot(q.x - A.x, q.z - A.z) < A.r && R() < 0.25) q.g = 0.01;
  if (tick % 30 === 0)
    for (const q of Object.values(place.orders || {})) {
      const c = q.cart;
      if (c && c.on && c.state === 'broken' && c.t > 3 && hypot(c.x - A.x, c.z - A.z) < A.r) {
        c.on = false;
        for (let k = 0; k < 8; k++) puff(c.x + rr(-1.5, 1.5), 0.3, c.z + rr(-1.5, 1.5), rr(-1, 1), 0.6, rr(-1, 1), 3, 1.2, 0.5, 0.42, 0.33, 0.4);
      }
    }
}

// Round his circle the hero has to run: the circle and three metres beyond it must be free of walls, towers, water and the edge of the place. If they are
// not, he drags himself to the nearest free spot first, and only there his circle turns gold (`g.sighed`). A kind may do the dragging itself: `fight.drag`.
// One with `fight.comes(g, x, z)` (can it come there?) also comes nearer when the hero is far away
// Whoever draws round him needs dry ground that he can see: no puddle, no gate and no pavilion, although one can walk through them
function shelters() {
  const l = (place.roofs || []).slice();
  for (const o of Object.values(place.orders || {}))
    for (const q of o.gates || []) for (const k of [-3, 0, 3]) l.push([q.x + k * cos(q.yaw), q.z - k * sin(q.yaw), 1.6]);
  for (const q of goals) if (!q.done) l.push([q.x, q.z, 1.6]);
  return l;
}
function crowded(g, x, z, r) {
  let n = 0;
  for (const b of boxes) if (hypot(max(0, abs(x - b[0]) - b[2]), max(0, abs(z - b[1]) - b[3])) < r + 2.9) n++; // houses to the centimetre: the cells below are coarse
  for (const p of shelters()) if (hypot(p[0] - x, p[1] - z) < r + p[2] + 3) n += 4;
  for (const w of wet) if (hypot(w.x - x, w.z - z) < r + w.r + 2) n += 2;
  for (let k = 0; k < 60; k++) {
    const a = (k / 20) * TAU,
      q = r + 0.3 + 1.35 * (k % 3),
      X = x + sin(a) * q,
      Z = z + cos(a) * q,
      s = abs(X) > HALF - 2 || abs(Z) > HALF - 2 ? 2 : solid[clampCell(X, Z)];
    if (s) n++; // water too, also for the Wave: the hero's line breaks there
  }
  for (const p of pillars) if (p[2] > 0.5 && hypot(p[0] - x, p[1] - z) < r + p[2] + 3) n += 4;
  return n;
}
// The camera looks from the south: what stands high in front of his circle hides it (a drum tower, a gate, a pavilion, a hill). How many such things?
function hidden(x, z, r) {
  let n = 0;
  const covers = (X, Z, R, high) => abs(X - x) < r + R && Z > z && Z - R - 0.7 * high < z + r;
  for (const p of pillars) if (p[2] > 0.5 && covers(p[0], p[1], p[2], p[3] || 3)) n++;
  for (const p of shelters()) if (covers(p[0], p[1], p[2], 5)) n++;
  return n;
}
// does something solid stand between the hero and x, z?
function wallBetween(x, z) {
  const l = hypot(x - hero.x, z - hero.z);
  for (let d = 1; d < l; d++) if (solid[clampCell(lerp(hero.x, x, d / l), lerp(hero.z, z, d / l))] === 1) return true;
  return false;
}
function findRoom(g, dt) {
  const M = g.room;
  if (!M && g.K.fight.still && !g.K.fight.still(g)) return; // it still slides: where it comes to rest is not known yet
  if (!M) {
    const comes = g.K.fight.comes,
      cost = (x, z) => {
        let s = 0;
        for (const m of g.marks) {
          const c = crowded(g, m[0] + x, m[1] + z, m[2]);
          if (c) s += 40 + 6 * c; // a free circle is worth more than any short way
          s += 5 * min(3, hidden(m[0] + x, m[1] + z, m[2])); // and one that is seen whole is worth some steps
          if (comes)
            s +=
              0.6 * max(0, hypot(m[0] + x - hero.x, m[1] + z - hero.z) - 10) +
              (wallBetween(m[0] + x, m[1] + z) ? 9 : 0) +
              ((x || z) && !comes(g, m[0] + x, m[1] + z) ? 99 : 0);
        }
        return s;
      };
    let least = cost(0, 0),
      x = 0,
      z = 0;
    if (least)
      // as far as it takes, if there is nothing free nearby
      for (let d = 2; d <= (comes ? 36 : 28) || (d <= 60 && least >= 40); d += 2)
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * TAU,
            c = cost(sin(a) * d, cos(a) * d) + d * 0.4;
          if (c < least) ((least = c), (x = sin(a) * d), (z = cos(a) * d));
        }
    if (!x && !z) return windOut(g);
    g.room = { x, z, t: 0, T: 0.35 + hypot(x, z) / 15, n: (g.looked = (g.looked || 0) + 1) };
    snd.boom(3, g.x);
    return;
  }
  const q0 = ease(M.t / M.T);
  M.t = min(M.T, M.t + dt);
  const q = ease(M.t / M.T) - q0,
    [x, z] = [M.x * q, M.z * q];
  if (g.K.fight.drag) g.K.fight.drag(g, x, z);
  else {
    g.x += x;
    g.z += z;
  }
  g.mt = max(0, g.mt - dt); // his breath does not come back meanwhile
  if (tick % 3 === 0)
    for (const m of g.marks) puff(m[0] + rr(-2, 2), 0.3, m[1] + rr(-2, 2), -M.x * 0.2, 0.8, -M.z * 0.2, 1.8, 0.8, 0.5, 0.42, 0.34, 0.35);
  if (M.t < M.T) return;
  // he came to rest otherwise than he wanted (the edge, a body of many joints): once more
  if (M.n < 5 && g.marks.some((m) => crowded(g, ...m))) g.room = null;
  else windOut(g);
}

// What glows there and then, for the words that ask for the ring: every kind has its own word (`fight.glows`), and it may change with what lies on the ground.
// The circle nearest to the hero of all that are lit: { g, m: its circle, word }
function glowing() {
  let b = null;
  for (const g of giants)
    if (g.alive && g.mode === 'rest' && (g.sighed || !g.phases))
      for (const m of g.marks) {
        const d = hypot(m[0] - hero.x, m[1] - hero.z);
        if (!b || d < b.d) b = { g, m, d };
      }
  if (b) b.word = glowWord(b.g);
  return b;
}
function glowWord(g) {
  const w = g.K.fight?.glows;
  return (typeof w === 'function' ? w(g) : w) || 'circle';
}
// Do words at the bottom of the screen (their upper edge `top`, half their width `half`, in pixels) lie on his circle or on his heart?
function wordsOnHeart(g, m, top, half) {
  const [x, y] = onScreen(m[0], 0, m[1]),
    r = abs(onScreen(m[0] + m[2], 0, m[1])[0] - x),
    [hx, hy] = onScreen(...g.K.fight.heart(g)),
    big = 60 * wordSize();
  return (y + r * 0.8 > top && abs(x - innerWidth / 2) < half + r) || (hy + big > top && abs(hx - innerWidth / 2) < half + big);
}

// He is out of breath, and everybody shall see why his circle turns gold: he lets go of his breath, dust runs out from his foot, a few slip off him
function windOut(g) {
  g.sighed = true;
  for (const [x, z, r] of g.marks) {
    ring3(x, z, r * 1.7, 0.6, [1.2, 0.8, 0.3], 1.3);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU;
      puff(x + sin(a) * r * 0.5, 0.4, z + cos(a) * r * 0.5, sin(a) * 6, 0.6, cos(a) * 6, 2, 0.9, 0.55, 0.47, 0.38, 0.4);
    }
  }
  emit('winded', { g, x: g.marks[0][0], z: g.marks[0][1] });
}
// The ring round his foot is closed: he staggers in the same moment, long before the fire has run round and he goes down
function shockGiant(g) {
  g.shock = 0.55;
  g.mt = min(g.mt, 1.5); // his breath does not come back any more
  snd.boom(5, g.x);
  // yes, it counts: his circle flashes and closes to a point, and sparks climb from it to the place where his heart will open
  const m = g.marks.reduce((a, b) => (!a || hypot(b[0] - hero.x, b[1] - hero.z) < hypot(a[0] - hero.x, a[1] - hero.z) ? b : a), null);
  if (!m) return;
  g.shut = [...m, 0];
  emit('shut', { g, x: m[0], z: m[1] });
  ring3(m[0], m[1], m[2] * 2.2, 0.5, [1.4, 0.9, 0.3], 2);
  const [hx, hy, hz] = g.K.fight.heart(g);
  for (let k = 0; k < 26; k++) {
    const a = (k / 26) * TAU,
      x = m[0] + sin(a) * m[2],
      z = m[1] + cos(a) * m[2],
      t = rr(0.45, 0.75);
    part(x, 0.6, z, (hx - x) / t, (hy - 0.6) / t, (hz - z) / t, t, 0.3, 0, 0, 0, 7, 4.2, 1.1, 0.6);
  }
}
// Whoever is already more than half way round his circle does not lose it: the golden time waits for him, two and a half seconds at most
function goldWaits(g, dt) {
  if (!g.sighed) Object.assign(g, { round: 0, waits: 2.5, angle: null }); // the circle is not lit yet
  const m = g.marks.reduce((a, b) => (!a || hypot(b[0] - hero.x, b[1] - hero.z) < hypot(a[0] - hero.x, a[1] - hero.z) ? b : a), null);
  if (!m) return false;
  const x = hero.x - m[0],
    z = hero.z - m[1],
    a = atan2(x, z);
  if (g.angle === null || hypot(x, z) > m[2] + 9) g.round = 0;
  else g.round += turnTo(0, a - g.angle, 9);
  g.angle = a;
  if (abs(g.round) < TAU * 0.55 || !(g.waits > 0)) return false;
  g.waits -= dt;
  g.mt -= dt * 0.98;
  return true;
}
// Room for the ring he is asked to draw, and for the place before the heart: sleepers there wake up, and everybody goes three steps back
function clearCircle(g, dt) {
  const at = g.heart > 0 && g.core ? [g.core] : g.mode === 'rest' ? g.marks : [];
  if (at.some((m) => hypot(m[0] - hero.x, m[1] - hero.z) < 16)) dir.hush = max(dir.hush, 0.3); // no block runs across it now
  for (const [x, z, r] of at)
    near(x, z, r + 5, (i) => {
      if (st[i] === 2 || py[i] > 0.3) return;
      if (!st[i]) rouse(i);
      const X = px[i] - x,
        Z = pz[i] - z,
        l = hypot(X, Z) + 0.01,
        v = 7 * dt * 3;
      px[i] = clamp(px[i] + (X / l) * v, 1 - HALF, HALF - 1);
      pz[i] = clamp(pz[i] + (Z / l) * v, 1 - HALF, HALF - 1);
      daze[i] = max(daze[i], 0.4); // and hurts nobody meanwhile
      ph[i] += dt * 30;
    });
}

// ── every step, called by stepBodies before the kind moves
function stepFight(g, dt) {
  if (g.melt) return melting(g, dt);
  if (!g.phases) return;
  g.beaten = max(0, (g.beaten || 0) - dt * 4);
  // the arena goes with them, slowly: nobody runs away from him for a minute
  const A = g.arena,
    x = (g.x + hero.x) / 2 - A.x,
    z = (g.z + hero.z) / 2 - A.z,
    q = min(1, (1.5 * dt) / (hypot(x, z) + 0.01));
  A.x += x * q;
  A.z += z * q;
  // how fast the hero runs, smoothed: a dash does not count
  const vx1 = (hero.x - g.pace[2]) / dt,
    vz1 = (hero.z - g.pace[3]) / dt,
    ok = hypot(vx1, vz1) < 14 ? 1 - exp(-6 * dt) : 0;
  g.pace[0] += (vx1 - g.pace[0]) * ok;
  g.pace[1] += (vz1 - g.pace[1]) * ok;
  g.pace[2] = hero.x;
  g.pace[3] = hero.z;
  sweepStage(g, dt);
  if (tick % 3 === 0) clearCircle(g, dt);
  if (g.fall) return closeHeart(g);
  if (stage.on) g.cd = max(g.cd, 1); // while a scene shows him (story/giants.js) the player cannot judge a blow: the first string comes a second after it
  if (g.blow) blowStep(g, dt);
  if (g.mode === 'rest') {
    // his breath stands still for one reason at a time, or it would run backwards
    let waits = goldWaits(g, dt);
    if (g.marks.length && !g.sighed) {
      findRoom(g, dt);
      waits ||= !g.sighed;
    }
    if (!waits && g.gift > 0) {
      g.gift -= dt;
      g.mt -= dt * 0.98;
    }
    // whoever was thrown far away still gets there: as long as nobody is near, his breath does not come back, five seconds at most
    else if (!waits && g.grace > 0 && g.marks.length && g.marks.every((m) => hypot(m[0] - hero.x, m[1] - hero.z) > m[2] + 5)) {
      g.grace -= dt;
      g.mt -= dt * 0.98;
    }
  }
  if (!(g.heart > 0)) return;
  if (!g.white) g.heart = max(0.001, g.heart - dt);
  g.core = g.K.fight.core(g);
  // as long as there is no brush to strike with, standing before it counts
  if (typeof struck === 'undefined' && tick % 30 === 0 && hypot(hero.x - g.core[0], hero.z - g.core[1]) < g.core[2]) hitHeart(g, 1);
  if (g.white) {
    // whoever has not understood stands before it in silence: the heart shows itself (WHITEWAIT), and at last the night goes on around it
    g.waited = (g.waited || 0) + dt;
    if (g.waited < WHITEWAIT.on) holdBreath(0.4);
    else if (!g.goesOn) {
      g.goesOn = true;
      emit('heart', { at: 'waits', g, x: g.core[0], z: g.core[1] });
    }
  }
  // a dash through it is a blow, too
  if (hero.dash > 0 && !g.dashed && strikeWay(g).some((p) => hypot(hero.x - p[0], hero.z - p[1]) < p[2])) hitHeart(g, 1);
  g.dashed = hero.dash > 0;
  if (!(g.heart > 0)) return;
  if (g.heart <= 0.001 && lastHeart(g) && g.life <= 2.5 && !g.white) {
    g.life = 1; // he does not get up again: only the last blow is missing
    return burnWhite(g);
  }
  if (g.heart <= 0.001) {
    closeHeart(g);
    if (g.long >= HEARTFOR) g.life = max(1, g.life - (weary(g) ? 3 : 1.5));
    goTo(g, 'up');
  }
}
// ── never two at once. The one who still stands when another shall come stops, looks up and falls apart, and his soldiers climb into the new one
function meltGiant(g, then) {
  closeHeart(g);
  Object.assign(g, { blow: null, marks: [], melt: { t: 0, then } });
  goTo(g, 'melt');
}
function melting(g, dt) {
  const m = g.melt;
  hero.inv = max(hero.inv, 0.1);
  if ((m.t += dt) < 1.5) return;
  // everybody lets go at once, from the feet up they fall
  for (let i = 0; i < nA; i++)
    if (st[i] === 2 && gSlot[i] >= 0 && sGiant[gSlot[i]] === g.no)
      gMode[i] === COME ? freeSoldier(i) : letGo(i, (px[i] - g.x) * rr(0.3, 0.9), rr(0, 4), (pz[i] - g.z) * rr(0.3, 0.9), false);
  snd.boom(8, g.x);
  weigh(4);
  g.alive = false;
  g.gone = true;
  setT('melt', 0.9, () => state === 'play' && m.then());
}
on('reset', () => sShut.fill(0));
on('end', () => giants.forEach(closeHeart));
// the lamp in his chest, the light it throws, and the place to strike it from
on('lights', () => {
  for (const g of giants) {
    if (!(g.heart > 0) || !g.core) continue;
    const [x, y, z] = g.K.fight.heart(g),
      beat = 0.5 + 0.5 * sin(clk * (g.heart < 1.5 ? 14 : 7));
    light(x + sin(g.a) * 3, z + cos(g.a) * 3, 17 * g.S, 4, 4.2 + 2 * beat, 1.7 + beat, 0.4, 0);
    if (typeof sign !== 'function') continue;
    const [cx, cz, r] = g.core,
      left = r * min(1, g.heart / g.long);
    sign(cx, cz, r + 0.3 * beat, r + 0.3 * beat, 0, 1, 1, 4);
    sign(cx, cz, left, left, 0, 0.18 + 0.12 * beat, 1, 5); // here one stands to strike; it shrinks: so long is left
    sign(cx, cz, left, left, 0, 0.7, 0.8, 4);
  }
});

// ── the body gives way to what one has to see (the shaders are in giants/giant-ink.js)
// uLamp: where the open heart is, and how wide the black hole round it is; the rest of him is dark as long as it burns.
// He is never cut open for the hero, who is painted over everything, and so are the red signs: a giant stays whole
const lampAt = [0, 0, 0, 0];
let giantPale = 0;
on('uniforms', (C) => {
  if (!giants.length) return Object.assign(C, { uLamp: [0, 0, 0, 0] });
  const g = giants.find((q) => q.heart > 0 && q.core);
  if (g) {
    const [x, y, z] = g.K.fight.heart(g);
    Object.assign(lampAt, [x, y, z - y * boneM[(g.bone0 + heartBone(g)) * 16 + 14]]);
  }
  lampAt[3] += ((g ? 2.5 * g.S : 0) - lampAt[3]) * 0.12;
  const w = giants.find((q) => q.blow && !q.blow.landed) || giants.reduce((a, b) => (toHero(b) < toHero(a) ? b : a)), // who strikes or is nearest
    on1 = hero.alive && w.mode !== 'rise' && !w.fall;
  // near the hero he has no golden line: gold is the hero's powder
  giantPale += ((on1 && toHero(w) < 15 * w.S ? 1 : 0) - giantPale) * 0.06;
  C.uLamp = lampAt[3] > 0.05 ? lampAt : [0, 0, 0, 0];
});
