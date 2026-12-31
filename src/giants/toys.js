// ───────── the last fight: the Emperor plays with all his toys
// He begins on his throne, with his own hands. With every heart he loses the armour falls open, and one sees how small what is inside is: a light, later
// a boy. He says one line, runs a few steps, and the soldiers climb together over him into the next toy: Walker, Wheel, Wave, Hand. Each has one string of
// blows, the one everybody knows, a little faster. At last there is no toy left: every lamp goes out, his light runs back to the throne, the hero follows
// it, and there he sits once more, made of the few who are left, and strikes about wildly. The last blow opens the armour, and the ending begins.
// Whoever falls in the second half begins again at the half.
//   playthings { on, n, at, g }   event `toy` { at, n, of, kind, x, z }, at: breaks (the armour opens), speaks, runs, builds, dark (the lamps go out), again,
//   breath (health comes back)
// A giant of this fight has `g.act` { n, of, more }; more: another one comes after it (then there is no white heart and no `giantfall`). All after the
// first have `g.toy` = true, too: no scene and no name announces them.
const TOYBOX = [
  { kind: 'emperor', size: 1, full: 5, easy: true, blows: [['sweep', 1.7], ['slam', 1.6]] }, // prettier-ignore
  { kind: 'walker', size: 1.2, full: 6, blows: [['stamp', 1.15], ['stamp', 0.9], ['fist', 1.45]] }, // prettier-ignore
  { kind: 'wheel', size: 1.2, full: 6, blows: [['charge', 1.05], ['charge', 0.85], ['slam', 1.45]] }, // prettier-ignore
  { kind: 'wave', size: 1.2, full: 6, blows: [['roll', 1.55], ['foam', 1.25], ['roll', 1.55]] }, // prettier-ignore
  { kind: 'hand', size: 0.95, full: 6, blows: [['slam', 1.4], ['flick', 1.15], ['fist', 1.3]] }, // prettier-ignore
  { kind: 'emperor', size: 1, full: 7, thin: 0.36, wild: 5, blows: [['slam', 1.05], ['slam', 0.8], ['clap', 1.1], ['slam', 0.75], ['slam', 1.5]] }, // prettier-ignore
];
// what he says when part n begins
const TOYLINES = [
  '',
  'You broke my armour. I have more toys.',
  'This one never gets tired. You will.',
  'Nobody ever played with me this long.',
  'Stay here. Everybody always leaves me.',
  'Please go away. This is my last lamp.',
];
const HALFWAY = 3, // from this part on a fall is not the end
  BREATHERS = { 1: 0.25, 3: 0.35, 5: 0.25 }; // here a share of his health comes back to the hero
const playthings = { on: false, n: 0, at: '', t: 0, g: null, x: 0, z: 0, tx: 0, tz: 0, lamps: [] };
const toyTell = (at) => {
  const p = playthings;
  p.at = at;
  p.t = 0;
  emit('toy', { at, n: p.n, of: TOYBOX.length, kind: TOYBOX[p.n].kind, x: p.x, z: p.z });
};
on(
  'giantrise',
  (g) => {
    const p = playthings;
    if (!p.on) {
      if (g.kind !== 'emperor' || !dir.main || dir.night?.endless || !inPlace('palace')) return;
      Object.assign(p, { on: true, n: 0, lamps: [] });
    } else if (p.at !== 'builds' || g.kind !== TOYBOX[p.n].kind) return;
    const T = TOYBOX[p.n],
      of = TOYBOX.length,
      kept = typeof orders === 'object' ? orders.kept | 0 : 0;
    Object.assign(g, {
      act: { n: p.n, of, more: p.n < of - 1 },
      name: 'The Emperor',
      phases: 1,
      hold: 1,
      hold0: 1,
      full: T.full,
      life: T.full,
      plates: p.n && p.n <= min(2, kept) ? 1 : 0, // his orders that were carried out: a plate for the first toys
      quick: p.n ? 1.7 : 1,
      only: { blows: T.blows },
      wild: T.wild || 0,
      easy: !!T.easy, // the first part is there to learn how far away everything is in this hall
    });
    p.g = dir.boss = g;
    p.at = 'fights';
    p.t = 0;
  },
  -19,
);
// His light. He himself is seen only once, before the last part: tiny, from behind, running back to his throne with the lamp (story/ending.js)
function toyLight(on1) {
  if (typeof lastBoy === 'undefined') return;
  const p = playthings,
    last = p.n === TOYBOX.length - 1,
    runs = p.at === 'runs' && !!p.seat && p.v > 0,
    x = p.at === 'runs' ? p.tx - p.x : hero.x - p.x,
    z = p.at === 'runs' ? p.tz - p.z : hero.z - p.z,
    d = hypot(x, z) + 0.01,
    fear = p.n >= 4 ? 0.05 : 0; // it trembles
  Object.assign(lastBoy, {
    on: on1,
    lamp: !last || p.at === 'fights',
    run: runs ? 1 : 0,
    x: p.x + rr(-fear, fear),
    y: 0,
    z: p.z + rr(-fear, fear),
    look: last ? 0.4 : 0,
  });
  if (d > 0.5) Object.assign(lastBoy, { ux: x / d, uz: z / d });
}
// a strip of paper in his handwriting; when something else stands there just now it tries again
function toySays(text) {
  playthings.says = text;
  if (text && playthings.n < TOYBOX.length - 1) emit('taletheme', { who: 'emperor', len: 4 });
}
function toySpeaks() {
  const p = playthings;
  if (!p.says || tick % 6) return;
  if (!hasScreen || botOn || stage.note(p.says, 3.6, { at: [0.5, 0.2], size: 48, slip: true })) p.says = '';
}
// everybody stands and looks at him; whoever lay there gets up
function toyHush() {
  holdBreath(0.5);
  stepBack(2, 7);
  if (tick % 5) return;
  for (let i = 0; i < nA; i++) {
    if (st[i] !== 1 || dead[i]) continue;
    const x = playthings.x - px[i],
      z = playthings.z - pz[i],
      d = sqrt(x * x + z * z) + 0.01;
    if (d > 50) continue;
    mood[i] = STAND;
    daze[i] = max(daze[i], 0.3);
    ux[i] += (x / d - ux[i]) * 0.4;
    uz[i] += (z / d - uz[i]) * 0.4;
    if (d > 7) continue;
    // a little room round the light
    px[i] = clamp(px[i] - (x / d) * 0.4, 1 - HALF, HALF - 1);
    pz[i] = clamp(pz[i] - (z / d) * 0.4, 1 - HALF, HALF - 1);
  }
}
function toyOpens() {
  const p = playthings;
  p.x = clamp(p.g.x, 4 - HALF, HALF - 4);
  p.z = clamp(p.g.z, 4 - HALF, HALF - 4);
  p.n++;
  for (const q of giants) if (q !== p.g && q.alive && !q.melt) meltGiant(q, () => {}); // nobody else stands on this stage
  toyTell('speaks');
  toySays(TOYLINES[p.n]);
  const h = BREATHERS[p.n];
  if (h) breathIn(h);
  if (p.n === TOYBOX.length - 1) toyDark();
}
// He gets his breath back, and one sees it: green powder rises from the ground all round and flows into him, his light swells and sinks with two deep
// breaths, and his health grows with them
const BREATH = 2.6; // seconds
function breathIn(share) {
  Object.assign(playthings, { air: BREATH, share });
  snd.play?.('feast', { x: hero.x, v: 0.8 });
  emit('toy', { at: 'breath', n: playthings.n, of: TOYBOX.length, kind: TOYBOX[playthings.n].kind, x: hero.x, z: hero.z });
}
const breathNow = () => (playthings.air > 0 ? sin(((BREATH - playthings.air) / BREATH) * TAU - PI / 2) * 0.5 + 0.5 : 0);
on('step', (dt) => {
  const p = playthings,
    h = hero;
  if (!(p.air > 0) || !h.alive) return;
  p.air -= dt;
  h.hp = min(h.max, h.hp + ((h.max * p.share) / BREATH) * dt);
  const [r, g, b] = pigment('malachite');
  for (let k = 0; k < 5; k++) {
    const a = R() * TAU,
      d = rr(3, 8),
      t = rr(0.5, 0.8);
    part(h.x + sin(a) * d, 0.2, h.z + cos(a) * d, (-sin(a) * d) / t, rr(1.2, 2.4), (-cos(a) * d) / t, t, rr(0.3, 0.6), 0, 0, 0, r * 5, g * 5, b * 5);
  }
  if (p.air <= 0) for (let k = 0; k < 2; k++) later(0.12 * k, () => ring3(h.x, h.z, 4 + 3 * k, 0.7, pigment('malachite'), 0.6));
});
on('lights', () => {
  const p = playthings;
  // his little lamp is the only light in the hall now: one sees it from far away
  if (p.on && p.at !== 'fights' && p.at !== 'breaks') {
    const f = 1 + 0.08 * sin(clk * 7.3) + 0.06 * sin(clk * 11.9),
      k = p.n === TOYBOX.length - 1 ? 1 : 0.6;
    light(p.x, p.z, 20, 5, 9 * f * k, 4.6 * f * k, 1.6 * f * k, 0);
  }
  const b = breathNow();
  if (b > 0.01) light(hero.x, hero.z, 9 + 9 * b, 2.5, 2 * b, 7 * b, 4 * b, 0);
});
// every lamp of the hall goes out
function toyDark() {
  playthings.lamps = pl.lamps.filter((l) => l.on);
  for (const l of pl.lamps) {
    l.on = false;
    l.out = 0;
  }
  pl.queue.length = 0;
  pl.dark = true;
  emit('toy', { at: 'dark', n: playthings.n, of: TOYBOX.length, kind: 'emperor', x: playthings.x, z: playthings.z });
}
// Where the next toy stands up: 14 to 20 m from the hero, above him in the picture if there is room for a ring round it, else beside him; never on the
// steps of the throne or at the edge of the hall, where nobody could draw round its foot
function toySpot(r) {
  const p = playthings;
  let best = [clamp(p.x, -80, 80), clamp(p.z, 24 - HALF, HALF - 24)],
    least = 1e9;
  for (let k = 0; k < 48; k++) {
    const a = (k / 24) * TAU,
      d = r + (k < 24 ? 5 : 9),
      x = hero.x + sin(a) * d,
      z = hero.z + cos(a) * d;
    if (abs(x) > HALF - 24 || z < 32 - HALF || z > HALF - 24) continue;
    const w = (1 + cos(a)) * 12 + hypot(x - p.x, z - p.z) * 0.4 + max(0, abs(x) - 50) * 0.3;
    if (w < least) ((least = w), (best = [x, z]));
  }
  return best;
}
function toyRuns() {
  const p = playthings,
    T = TOYBOX[p.n],
    seat = giantKinds[T.kind].at?.(T.size);
  p.seat = T.kind === 'emperor' && seat;
  // to the throne, or a few steps to where there is room for the next one
  [p.tx, p.tz] = p.seat ? [seat[0], seat[1] + 17] : toySpot(9 * T.size);
  p.way = [[p.tx, p.tz]];
  if (p.seat && hypot(p.tx - p.x, p.tz - p.z) < 50) {
    // he is afraid and does not know where to go: first away from the hero and down the hall, then back
    const o = p.x > hero.x ? 1 : -1;
    p.way.unshift([clamp(p.x + o * 24, -70, 70), clamp(p.z + 20, -90, -20)]);
  }
  [p.tx, p.tz] = p.way.shift();
  toyTell('runs');
}
function toyBuilds() {
  const p = playthings,
    T = TOYBOX[p.n];
  toyTell('builds');
  const put = () => wakeGiant(T.kind, p.tx, p.tz, T.size, { exact: true, thin: T.thin, toy: true });
  if (put()) return;
  // no room left in the lists: whoever still stands goes at once
  for (const q of giants) letAllGo(q);
  giants = [];
  giantNo.length = 0;
  put();
}
// everybody of this giant lets go, without a sound
function letAllGo(g) {
  closeHeart(g);
  Object.assign(g, { alive: false, gone: true, blow: null, marks: [] });
  for (let i = 0; i < nA; i++)
    if (st[i] === 2 && gSlot[i] >= 0 && sGiant[gSlot[i]] === g.no)
      gMode[i] === COME ? freeSoldier(i) : letGo(i, (px[i] - g.x) * rr(0.2, 0.7), rr(0, 3), (pz[i] - g.z) * rr(0.2, 0.7), false);
}
on(
  'step',
  (dt) => {
    const p = playthings;
    if (!p.on || state !== 'play' || winT >= 0) return;
    p.t += dt;
    if (p.at === 'fights' || p.at === 'breaks') {
      if (p.n) toyLight(p.g.t < 1.5); // they climb over him
      if (p.g.gone && p.g.act.more) toyOpens();
      return;
    }
    toyHush();
    if (p.at === 'again') return toyAgainStep();
    toyLight(true);
    toySpeaks();
    if (p.at === 'speaks' && p.t > 2.2) toyRuns();
    else if (p.at === 'runs') {
      const x = p.tx - p.x,
        z = p.tz - p.z,
        d = hypot(x, z) + 0.01,
        behind = hypot(hero.x - p.x, hero.z - p.z),
        // on the long way to the throne it waits for whoever follows it
        v = (p.v = p.seat ? (behind > 24 && p.t < 30 ? 0 : behind > 15 ? 7 : 12.5) : 13),
        q = min(1, (v * dt) / d);
      p.x += x * q;
      p.z += z * q;
      if (d < 1 && p.way.length) [p.tx, p.tz] = p.way.shift();
      else if (d < 1 && (!p.seat || behind < 27 || p.t > 40)) toyBuilds();
    }
  },
  -6,
);
// ── he fell in the second half: it gets dark, and the child wants to play it again
let toyVeil = null;
function veilTo(a, sec) {
  if (!hasScreen) return;
  if (!toyVeil) {
    toyVeil = document.createElement('div');
    toyVeil.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;z-index:4;background:#0c0a10';
    document.body.append(toyVeil);
    toyVeil.offsetWidth;
  }
  toyVeil.style.transition = `opacity ${sec}s ease-in-out`;
  toyVeil.style.opacity = a;
}
// called by hitHero (weapons/hits.js) when his health is used up; true: it is not the end
function toyAgain() {
  const p = playthings;
  if (!p.on || p.n < HALFWAY) return false;
  if (p.at === 'again') return true;
  hero.hp = 1;
  hero.inv = 9;
  hero.dash = 0;
  hurtFx = 1;
  toyTell('again');
  snd.gong(0.55);
  weigh(4);
  veilTo(1, 0.9);
  return true;
}
function toyAgainStep() {
  const p = playthings;
  hero.inv = max(hero.inv, 0.5);
  if (p.t < 1.2) return;
  for (const g of giants) letAllGo(g);
  omens.length = 0;
  for (let k = rings.length; k--;) if (!rings[k].mine) rings.splice(k, 1);
  for (const l of p.lamps) l.on = !l.down;
  p.lamps = [];
  pl.dark = false;
  Object.assign(p, { n: HALFWAY, x: clamp(hero.x, -60, 60), z: clamp(hero.z - 9, 9 - HALF, HALF - 9) });
  hero.hp = hero.max * 0.8;
  hurtFx = 0;
  veilTo(0, 0.9);
  toyTell('speaks');
  toySays('Again!');
}
const toysOver = () => {
  if (playthings.on && typeof lastBoy !== 'undefined') Object.assign(lastBoy, { on: false, lamp: false, run: 0, y: 0 });
  Object.assign(playthings, { on: false, at: '', g: null, says: '', air: 0 });
  toyVeil?.remove();
  toyVeil = null;
};
on('reset', toysOver);
on('win', toysOver);
on('fall', toysOver);
