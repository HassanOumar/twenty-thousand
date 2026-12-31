// ───────── what is in the picture for the first time is noted (the page "How to play"); event `meet` { id, x, z, r }: a few words are wanted now, because the same thing went wrong again and again (pages/stuck.js)
// Only what is in the picture just now, and never while the hero is held or chooses.
// in the middle two thirds of the picture, clear of what is written at its edges
const wellIn = (x, z) => {
  if (!VP || !innerWidth) return inView(x, z); // the simulation draws nothing
  const [u, v] = onScreen(x, 1, z);
  return isFinite(u + v) ? u > innerWidth / 6 && u < (innerWidth * 5) / 6 && v > innerHeight / 6 && v < (innerHeight * 5) / 6 : inView(x, z);
};
// the nearest one of a list, if it is in the picture
const nearest = (list, r = 3) => {
  let b = null,
    bs = 1e9;
  for (const q of list) {
    if (!wellIn(q.x, q.z)) continue;
    const d = hypot(q.x - hero.x, q.z - hero.z);
    if (d < bs) {
      bs = d;
      b = q;
    }
  }
  return b && { x: b.x, z: b.z, r: b.r || r };
};
const someone = (ok) => {
  const list = [];
  for (let i = 0; i < nA; i++) if (!dead[i] && ok(i)) list.push({ x: px[i], z: pz[i] });
  return nearest(list, 2.2);
};
const block = (ok) => nearest(drills.filter((f) => !f.gone && ok(f)));
// a lane that has just begun to fill: the point of it that is nearest to the hero
const lane = (ok) =>
  nearest(
    omens
      .filter((o) => o.len && o.t < o.dur * 0.45 && ok(o))
      .map((o) => {
        const l = clamp((hero.x - o.x) * sin(o.a) + (hero.z - o.z) * cos(o.a), 0, o.len);
        return { x: o.x + sin(o.a) * l, z: o.z + cos(o.a) * l, r: 4 };
      }),
  );
// these are over too soon to wait for their turn
const SHORT = [
  ['heart', () => nearest(giants.filter((g) => g.alive && g.heart > 0).map((g) => (g.core ? { x: g.core[0], z: g.core[1], r: g.core[2] } : g)))],
  ['shrine', () => nearest(goals.filter((q) => q.kind === 'shrine' && !q.done))],
  // the lesson of the silence needs a clean moment: one single blow that will really hit him, nothing else red near, a dash ready, and time to read
  [
    'through',
    () => {
      const red = omens.filter((o) => !o.soft && inOmen(o, hero.x, hero.z, 5)),
        o = red[0];
      // a lane over free ground, as the picture shows it: a dash out of the middle of soldiers would bounce off
      let men = 0;
      near(hero.x, hero.z, 4, (i) => (men += st[i] === 1 ? (wallMan(i) ? 9 : 1) : 0));
      return red.length === 1 && o.len && men < 7 && o.blow && o.t < o.dur * 0.4 && o.dur - o.t > 0.6 && inOmen(o, hero.x, hero.z, 0.2) && hero.charges >= 1 && hero.dash <= 0 && !(dir.wallT > 0) && { x: hero.x, z: hero.z, r: 1.6 }; // prettier-ignore
    },
  ],
  ['hat', () => hero.hat && hero.hat.by < 0 && hero.hat.t > 1.4 && nearest([{ x: hero.hat.x, z: hero.hat.z, r: 1.2 }])],
];
const MEET = [
  ['captain', () => dir.captain && nearest([{ x: dir.captain.x, z: dir.captain.z, r: 2 }])],
  // their number is counted again: rings and rockets may have taken half of the rank
  ['asleep', () => save.get('sum.rings', 0) + facts.rings < 3 && nearest(squads.filter((s) => s.n > 60 && wellIn(s.x, s.z) && sleepersOf(s).length > 60).map((s) => ({ x: s.x, z: s.z, r: 6 })))],
  ['giant', () => nearest(giants.filter((g) => g.alive && g.mode !== 'rise'))],
  ['wall', () => dir.wallT > 0 && block((f) => f.phase === 'wall')],
  ['flag', () => block((f) => f.phase === 'flag' && f.flag > 0.04 && f.flag < 0.4)],
  // the signs on the ground
  ['lane', () => lane((o) => !o.soft)],
  ['arrows', () => lane((o) => o.soft)],
  ['red', () => nearest(omens.filter((o) => !o.soft && o.r && o.t < o.dur * 0.45))],
  ['wet', () => nearest(wet)],
  ...KIND.map((k, t) => t && [k.id, () => kindN[t] && someone((i) => ty[i] === t && st[i] === 1)]).filter(Boolean),
  ...['stream', 'wedge', 'jaws', 'noose', 'mill', 'spiral', 'gate'].map((k) => [k, () => block((f) => f.kind === k && f.t > 1.5)]),
  ['room', () => dir.backT > 1.5 && !dir.main && block((f) => f.kind === 'host')],
  ['kneel', () => block((f) => f.phase === 'kneel')],
  ['march', () => block((f) => f.phase === 'march' && f.t > 3)],
  ['waking', () => block((f) => f.phase === 'wake')],
  ['dash', () => events.dashed && !hero.hat && hero.charges >= dashes() && !hero.dash && { x: hero.x, z: hero.z, r: 1.6 }],
  ['loose', () => dir.loose > 10 && someone((i) => st[i] === 1 && !fm[i] && !ty[i] && mood[i] === CHASE)],
];
// ── the Pit until it is won once: one new thing after the other. Two never come within 12 s, and what belongs to the army's cunning (orders, a captain,
// a thief) stays away until he has closed three rings and broken one block whole. Beside a small giant there is nothing but soldiers.
const NEW = { at: -99, had: {}, rings: 0, block: 0, hits: [], gap: 12 };
const rookie = () => firstNight() && !save.get('best.pit.won', 0),
  giantUp = () => giants.some((g) => g.alive);
on('reset', () => Object.assign(NEW, { at: -99, had: {}, rings: 0, block: 0, hits: [] }));
on('heavy', (e) => e.d >= HAT.least && !LIGHT.includes(String(e.by)) && NEW.hits.push(run));
// Everybody shall live to see the first giant rise. Two heavy blows within 25 s are enough, the third one waits; and the less health he has, the less a touch takes
const tired = () => rookie() && !NEW.had.giant && NEW.hits.filter((t) => run - t < 25).length > 1;
// in his first seconds with the giant, until 2:30, a little of it stays. In every other night a little of it holds for the first 75 seconds: the first minute hurts, it does not kill.
// As long as a night was never won it fades until 2:20, so that one gets to see its first giant and learns what this place does
const gentle = (d) => {
  if (rooted()) return d; // night/danger.js: who stands still is not saved
  if (rookie() && !NEW.had.giant) return d * clamp((hero.hp - 4) / 40, 0.25, 1);
  if (night.kind !== 'night' || night.vows.length) return d;
  const least = clamp((hero.hp - 2) / 25, 0.4, 1);
  if (rookie() || save.get('best.' + night.id + '.won', 0)) return run > (rookie() ? 150 : 75) ? d : d * least;
  return d * lerp(least, 1, clamp((run - 95) / 45, 0, 1));
};
// what the script calls waits until the small giant lies, and a whole side does not run at somebody who has just been hit twice
const laterOn = (what) => rookie() && !dir.main && ((/^(sweepers|lanterns|wall)$/.test(what) && giantUp()) || (what === 'wall' && tired()));
// the first way back to health: a mark points at the shrine
const shrineLead = () => {
  const q = rookie() && hero.hp < hero.max * 0.75 && goals.find((q) => q.kind === 'shrine' && !q.done);
  return q ? { x: q.x, z: q.z, t: 99 } : null;
};
on('ringblast', (b) => {
  if (state !== 'play' || b.soft || b.kills < 5) return;
  NEW.rings++;
  if (b.whole > 0 || b.kills > 90) NEW.block++; // the first block of all belongs to no squad
});
function isNew(id) {
  if (NEW.had[id]) return;
  NEW.had[id] = 1;
  NEW.at = run;
}
on('flagup', () => isNew('flag'));
on('horde', () => isNew('wall'));
on('giantrise', () => isNew('giant'));
on('scene', (what) => /^(sweepers|lanterns)$/.test(what) && isNew(what));
// does the script bring something new within so many seconds?
const newAhead = (sec) =>
  (dir.night?.script || []).some(([t, what]) => /^(sweepers|lanterns|wall|giant)$/.test(what) && !NEW.had[what] && t > dir.clock - 0.5 && t - dir.clock < sec);
// may an order, a captain or a thief come now? Every other night: yes
function mayCome(id) {
  if (!rookie()) return true;
  if (NEW.rings < 3 || !NEW.block || giantUp() || shrineLead()) return false;
  // never an order, a captain and a waiting choice together, and an order is over before a giant rises
  if (id === 'order' && (dir.captain || due() || giantDue() < 36 || hero.hp < hero.max / 2)) return false;
  if (id === 'captain' && (orders.now || due())) return false;
  if (!NEW.had[id] && (run - NEW.at < NEW.gap || newAhead(NEW.gap))) return false;
  isNew(id);
  return true;
}
let metAt = -99;
on('reset', () => (metAt = -14)); // the first one after six seconds
let seeNext = 0; // one after the other, six in a second
on('step', () => {
  if (tick % 10 || state !== 'play' || pending || !hero.alive || winT >= 0) return;
  // what was in the picture once stands on the page "How to play" from now on. No word is said
  const [id, see] = MEET[seeNext++ % MEET.length],
    met = save.get('foes.met', {});
  if (!met[id] && see()) save.set('foes.met', { ...met, [id]: 1 });
  // a few words only for whoever gets it wrong again and again (pages/stuck.js), as soon as the same thing is there once more
  if (run - metAt < 4) return;
  for (const [id, see] of [...SHORT, ...MEET]) {
    if (!(TIP[id] || id === 'through') || !stuck.wants(id) || !meeting.freeFor(id)) continue;
    const at = see();
    if (!at || !isFinite(at.x + at.z)) continue;
    metAt = run;
    stuck.told(id);
    return emit('meet', { id, x: at.x, z: at.z, r: at.r || 3 });
  }
});
