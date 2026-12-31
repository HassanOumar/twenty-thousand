// ───────── upgrades: a plan, not a lottery (docs/DESIGN.md)
// Every choice asks the same: something for the ring, a weapon, or something for the hero. One carries at most two of each, and each grows in three steps.
// Who has just begun chooses between two cards out of a few plain things, and carries four at most (`few` below).
// All of it is data. What a thing does is written in weapons/weapons.js (weapon, me) and weapons/ringcraft.js (ring), its little film in weapons/cards.js.
//   offer()        [ring, weapon, me], for a beginner [stronger, new]: a key or null each. A card stays until it is taken, or was passed over twice
//   cardOf(key)    everything a card shows          carried()    { ring: [key or null, …], weapon: […], me: […] }
//   stepOf(key)    0 to 3                            takeUp(key)  takes it, returns the pairs that this makes
//   brokenBy()     [[key, soldiers], …]              bringable(), night.bring, lastBrought()   what comes along from the start
const ink = (d, w = 3.2) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
  wash = (d, c) => `<path d="${d}" fill="${c}"/>`,
  dab = (x, y, r, c = 'currentColor') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,
  hoop = (x, y, r, c = 'currentColor', w = 3.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
// the pigments as they look on a card
const VER = '#d2432a',
  GOL = '#d99a2b',
  IND = '#4766b8',
  MAL = '#2f9e74',
  ROS = '#d9607e';
const ico = {
  rockets: wash('M19 38V18l6-10 6 10v20z', VER) + ink('M19 38V18l6-10 6 10v20zM25 38v9M10 40V27l4-6 4 6M40 40V27l-4-6-4 6'),
  blades: ink('M25 6a19 19 0 0 1 18 13M43 32a19 19 0 0 1-21 12M8 33a19 19 0 0 1 4-21', 6).replaceAll('currentColor', MAL) + dab(25, 25, 4),
  gong: dab(25, 26, 17, GOL) + hoop(25, 26, 17) + hoop(25, 26, 8, 'currentColor', 2.2) + ink('M12 7h26M15 7l3 6M35 7l-3 6'),
  dragon: ink('M6 39c11 7 13-6 7-11s2-15 13-10 4 14 11 10', 7).replaceAll('currentColor', VER) + ink('M35 30l10-9v8l-5 6z', 2.6),
  thunder: wash('M29 4L12 28h10l-5 18 21-26H27z', IND) + ink('M29 4L12 28h10l-5 18 21-26H27z', 2.4),
  dash: dab(35, 15, 9, IND) + ink('M27 17L6 34M31 23L15 42M36 27L27 44'),
  wheel: hoop(25, 25, 13, GOL, 5) + dab(25, 25, 3.5) + ink('M25 12c8-6 14-3 17 2M38 25c6 8 3 14-2 17M25 38c-8 6-14 3-17-2M12 25c-6-8-3-14 2-17', 2.8),
  kite: wash('M25 4l13 14-13 18-13-18z', ROS) + ink('M25 4l13 14-13 18-13-18zM12 18h26M25 4v32M25 36c4 4-4 6 0 11', 2.6),
  tiger: wash('M9 17l6-9 6 5h8l6-5 6 9-3 20-13 9-13-9z', GOL) + ink('M20 13l5 6 5-6M11 24l7 2M39 24l-7 2M13 31l6-1M37 31l-6-1M21 38h8', 3),
  heart: wash('M25 44C4 28 8 10 18 10c4 0 6 3 7 6 1-3 3-6 7-6 10 0 14 18-7 34z', MAL) + ink('M25 44C4 28 8 10 18 10c4 0 6 3 7 6 1-3 3-6 7-6 10 0 14 18-7 34z', 2.6),
  long: ink('M4 38c8-22 14-22 14-10s8 14 12 2 8-20 16-18') + dab(46, 11, 4, VER) + dab(4, 38, 3),
  burn: ink('M5 41h40') + wash('M14 40c-7-9 2-13 1-21 6 5 5 9 7 11 0-9 6-12 4-22 9 8 12 22 5 32z', VER),
  echo: hoop(25, 25, 8, VER, 4) + hoop(25, 25, 14, 'currentColor', 2.8) + ink('M25 5a20 20 0 0 1 20 20M25 45A20 20 0 0 1 5 25', 2),
  fall: ink('M10 38C10 14 30 4 38 24M38 24l-7-4M38 24l3-8') + hoop(10, 41, 5, 'currentColor', 2.4) + hoop(38, 38, 8, VER, 4),
  pull: hoop(25, 25, 5, IND, 5) + ink('M25 4v10M25 14l-4-5M25 14l4-5M46 25H36M36 25l5-4M36 25l5 4M25 46V36M25 36l-4 5M25 36l4 5M4 25h10M14 25l-5-4M14 25l-5 4', 2.6),
  spikes: wash('M25 3l6 15 16 1-12 11 4 16-14-9-14 9 4-16L3 19l16-1z', VER) + ink('M25 3l6 15 16 1-12 11 4 16-14-9-14 9 4-16L3 19l16-1z', 2.6),
  eight: ink('M25 25C12 8 3 16 5 26s14 10 20-1 18-13 20-1-7 18-20 1z', 4) + dab(25, 25, 4, VER),
  frost: ink('M25 5v40M8 15l34 20M42 15L8 35M20 8l5 5 5-5M20 42l5-5 5 5') + dab(25, 25, 4, IND),
  magnet: ink('M5 40c10-20 14 6 22-10S42 14 45 10', 2.8) + wash('M14 14l5-7 5 7-5 7zM32 38l5-7 5 7-5 7z', MAL),
  brush: ink('M39 6L27 22', 4) + wash('M27 20l7 6-8 14-15 6 4-15z', GOL) + ink('M27 20l7 6-8 14-15 6 4-15zM11 46l9-13', 2.6),
  ember: hoop(25, 27, 15, VER, 4) + dab(16, 24, 5, VER) + dab(33, 22, 5, VER) + dab(26, 36, 5, VER) + ink('M25 10c-3-3 2-4 0-7M36 13c-2-3 2-4 1-6', 2.2),
  feet: ink('M8 40c10 4 12-8 6-12s6-14 14-8 14-2 14-10') + dab(43, 9, 4.6, VER) + ink('M22 44h20M30 37h14', 2.2),
};
// kind       'ring' makes the drawn ring stronger, 'weapon' fights while one draws, 'me' keeps the hero alive
// n          the number that grows from step to step; the code reads it with nOf(key)
// steps      what the player will see at each step: one short sentence that is understood alone, without the name of its kind. Where something is counted,
//            the next step says how many there were. Each step looks different from the one before
const UP = {
  // the first three of every kind are known from the first night on
  echo: { name: 'Double blast', kind: 'ring', pig: 'rose', n: [2, 3, 4], steps: ['Every ring explodes twice.', 'Every ring explodes three times, not two.', 'Four times, not three. The last blast is round you.'] },
  pull: { name: 'Whirlpool', kind: 'ring', pig: 'indigo', n: [1.5, 5, 7], steps: ['Your ring pulls soldiers in, then it explodes.', 'Your ring pulls them in from far away.', 'Your ring pulls and explodes twice.'] },
  long: { name: 'Longer line', kind: 'ring', pig: 'gold', n: [90, 125, 170], steps: ['Your line is longer: draw bigger rings.', 'Even longer: four blocks fit into a ring.', 'Nobody can sweep your line away.'] },
  burn: { name: 'Burning line', kind: 'ring', pig: 'vermilion', n: [0, 4, 6], steps: ['Your line burns whoever touches it.', 'The ground inside your ring keeps burning.', 'Your line is a wall of fire.'] },
  fall: { name: 'Falling ring', kind: 'ring', pig: 'indigo', n: [1, 2, 3], steps: ['A second ring falls on another block.', 'Two more rings fall, not one.', 'Three more rings fall, as big as yours.'] },
  spikes: { name: 'Sharp corners', kind: 'ring', pig: 'vermilion', n: [5, 7, 9], steps: ['Corners of your ring shoot spears. Draw a star!', 'The spears explode, too.', 'Spears fly from every side of your ring.'] },
  eight: { name: 'Linked rings', kind: 'ring', pig: 'gold', n: [2, 3, 5], steps: ['Draw two rings side by side: both explode again.', 'It works with three rings, too.', 'It works with five rings, too.'] },
  frost: { name: 'Freezing ring', kind: 'ring', pig: 'indigo', n: [3, 4, 5], steps: ['Your ring freezes soldiers nearby. Strike them!', 'Your weapons break frozen soldiers, too.', 'A frozen soldier breaks his neighbours.'] },

  rockets: { name: 'Rockets', kind: 'weapon', pig: 'vermilion', n: [1, 3, 5], steps: ['A rocket hits soldiers far away.', 'Three rockets instead of one.', 'Five rockets instead of three. They burst into stars.'] },
  blades: { name: 'Circling blades', kind: 'weapon', pig: 'malachite', n: [2, 4, 7], steps: ['Two blades cut whoever comes close.', 'Four blades instead of two.', 'Seven blades in two circles.'] },
  dragon: { name: 'Fire dragon', kind: 'weapon', pig: 'vermilion', n: [1, 1, 2], steps: ['A fire dragon burns its way through a crowd.', 'The dragon grows and breathes fire.', 'Two dragons instead of one.'] },
  gong: { name: 'War gong', kind: 'weapon', pig: 'gold', n: [6, 8, 9], steps: ['Everybody near you stands still for a moment.', 'The gong also breaks those next to you.', 'Every dash sounds the gong, too.'] },
  thunder: { name: 'Lightning', kind: 'weapon', pig: 'indigo', n: [6, 9, 9], steps: ['Lightning jumps from soldier to soldier.', 'Lightning jumps through a whole block.', 'Lightning hits three blocks at once.'] },
  wheel: { name: 'Fire wheel', kind: 'weapon', pig: 'gold', n: [1, 2, 3], steps: ['A burning wheel clears a long path.', 'Two wheels instead of one.', 'Three wheels, and they roll back to you.'] },
  kite: { name: 'Bomb kite', kind: 'weapon', pig: 'rose', n: [1, 1, 2], steps: ['A kite flies round you and drops bombs.', 'The kite drops big fire lanterns, too.', 'Two kites instead of one.'] },
  tiger: { name: 'Paper tiger', kind: 'weapon', pig: 'gold', n: [1, 1, 2], steps: ['A paper tiger jumps where most soldiers stand.', "The tiger's roar stops everybody near it.", 'Two tigers instead of one.'] },

  brush: { name: 'Great brush', kind: 'me', pig: 'gold', n: [1.28, 1.34, 1.4], steps: ['Your strikes reach much further.', 'Your third strike sends out a wave of fire.', 'A fourth strike hits everybody round you.'] },
  ember: { name: 'Living sparks', kind: 'me', pig: 'vermilion', n: [1, 1, 1], steps: ['After every ring you keep one spark.', 'A dash through soldiers gives a spark.', 'A ring that breaks 150 gives three sparks.'] },
  heart: { name: 'Strong heart', kind: 'me', pig: 'malachite', n: [1, 1, 2], steps: ['When you fall, you get up again. Once.', 'Every ring heals you a little.', 'You get up twice, not once, with a great blast.'] },
  feet: { name: 'Great leap', kind: 'me', pig: 'malachite', n: [1.08, 1.12, 1.16], steps: ['Strike while you run: you leap at them.', 'Crowds slow you down much less.', 'After a ring you run fast and knock them over.'] },
  dash: { name: 'Fire dash', kind: 'me', pig: 'indigo', n: [1, 1, 2], steps: ['You can dash twice in a row.', 'Your dash leaves a wall of fire.', 'Dash into a block, and it breaks.'] },
  magnet: { name: 'Jade blades', kind: 'me', pig: 'malachite', n: [3, 5, 7], steps: ['Your third strike throws your jade as blades.', 'Your ring pulls all the jade to you.', 'Every jade blade heals you a little.'] },
};
const KINDS = ['ring', 'weapon', 'me'],
  MOST = 3, // the last step
  ROOM = 2, // so many of a kind can be carried
  FIRST = ['rockets', 'blades', 'echo', 'heart', 'brush', 'dragon', 'long', 'dash', 'pull', 'ember', 'feet']; // no badge is needed for these, in the order in which one meets them (`few`); the others come with badges (pages/book.js)
const stepOf = (k) => min(MOST, lv[k] || 0),
  nOf = (k, s = stepOf(k)) => UP[k].n[clamp(s, 1, MOST) - 1];
// A ring power and a weapon that go together, made as soon as both are at step two: [ring, weapon, name, what the player sees]
const COMBO = [
  ['echo', 'rockets', 'Grand salute', 'Every blast of your ring fires rockets.'],
  ['pull', 'blades', 'Storm mill', 'Blades fly through your whirlpool.'],
  ['long', 'dragon', 'Dragon road', 'A fire dragon runs along your line.'],
  ['echo', 'gong', 'Double gong', 'Every blast of your ring sounds the gong.'],
  ['pull', 'wheel', 'Carousel', 'Wheels roll round your ring before it explodes.'],
  ['spikes', 'wheel', 'Star wheels', 'A wheel rolls out of every sharp corner.'],
  ['frost', 'thunder', 'Ice storm', 'Lightning hits all frozen soldiers.'],
  ['long', 'thunder', 'Live wire', 'Lightning jumps from your line.'],
  ['fall', 'kite', 'Night sky', 'Burning lanterns fall where your ring falls.'],
  ['burn', 'tiger', 'Burning tiger', 'A ring of fire goes up where the tiger lands.'],
  ['eight', 'dragon', 'Endless knot', 'A fire dragon runs round all your linked rings.'],
];
// What a thing is good for: the band of its card (GOOD_FOR, pages/cards.js), so that one can choose by the way one plays. Rings, weapons, and what is left:
// (measured with the test player, one thing alone at step two: none makes a giant fall clearly sooner, so no card says so)
const GOOD = { ember: 'ring', brush: 'strike', feet: 'strike', magnet: 'strike', heart: 'life', dash: 'life' };
const goodFor = (k) => EXTRA[k]?.good || GOOD[k] || UP[k].kind;
// When nothing is left that could grow, the end of the fuse still pays: one of these two, used up at once
const EXTRA = {
  soup: {
    name: 'Hot soup',
    good: 'life',
    pig: 'malachite',
    text: 'You get 40 health back, now.',
    now() {
      const h = hero;
      h.hp = min(h.max, h.hp + 40);
      ring3(h.x, h.z, 2.4, 0.5, pigment('malachite'), 0.6);
    },
  },
  salvo: {
    name: 'Big bang',
    good: 'crowd',
    pig: 'gold',
    text: 'Everybody near you breaks, now.',
    now() {
      for (const [t, r] of [[0.12, 7], [0.5, 11]]) later(t, () => hero.alive && makeRing(circle(hero.x, hero.z, r), { soft: true, dur: 0.2, pig: r > 7 ? 'gold' : 'vermilion', by: 'debut' }));
    },
  },
};
const has = (n) => combos.has(n),
  kindOf = (k) => UP[k]?.kind,
  blast = () => loud,
  power = () => 1 + 0.055 * level;
// What weapons do. They grow with the soldiers' health, but slower than it: late in the night a weapon alone breaks nobody at once, the ring does.
let hot = 0.5;
on('step', () => (hot = power() * Math.pow(hpMul() / 2.7, 0.5)), -90);
let loud = 1; // above 1 while a thing that was just chosen shows itself

// ───────── what is offered: always three cards, always in the same place
const shut = new Set(Object.keys(UP).filter((k) => !FIRST.includes(k))); // not found yet: the weapon book opens them (pages/book.js)
const known = (k) => !shut.has(k) && !maker.not?.includes(k);
let late = new Set(); // still shut when this night began: what a badge brings now is for the next one
// Who has just begun meets few things, one new one after the other. The first night knows the first five of FIRST; each night after it knows one more, a won
// place another one, and what a badge brought counts too. With fewer than eight there are two cards: one that makes something stronger, one that is new.
// Until a night is won, or six were played, he carries four things at most, so that he sees what each of them does.
const few = {
  at: 0, // nights before this one
  two: false, // two cards
  most: 99, // so many things at a time
  soon: new Set(), // of FIRST: comes in one of the next nights
  took: [], // what he carries, in the order in which it came
  reset() {
    const n = botOn ? 99 : save.get('sum.nights', 0),
      wins = PLACES.filter((id) => save.get('best.' + id + '.won', 0) > 0).length,
      found = Object.keys(UP).filter((k) => !shut.has(k) && !FIRST.includes(k)).length,
      know = n > 7 ? 99 : 5 + n + wins;
    few.at = n;
    few.soon = new Set(FIRST.slice(max(5, know - found)));
    few.two = know < 8;
    few.most = wins || n > 5 ? 99 : 4 + min(n, 2);
    few.took = [];
  },
};
const mineOf = (kind) => Object.keys(lv).filter((k) => stepOf(k) && UP[k]?.kind === kind);
const carried = () => Object.fromEntries(KINDS.map((kind) => [kind, Array.from({ length: ROOM }, (_, i) => mineOf(kind)[i] || null)]));
const partner = (c, k) => (c[0] === k ? c[1] : c[0]);
// the pair that k makes, or could make, with something one carries: the one that is nearest
const pairOf = (k) => COMBO.filter((c) => (c[0] === k || c[1] === k) && !has(c[2]) && stepOf(partner(c, k))).sort((a, b) => stepOf(partner(b, k)) - stepOf(partner(a, k)))[0];
// what a badge has just brought comes first, until it was taken once, for three nights at most
const justFound = (k) => !!save.get('got.up.' + k, 0) && save.get('found.' + k, 0) < 4;
on('chose', (k) => !botOn && save.get('got.up.' + k, 0) && save.set('found.' + k, 4));
on('chose', (k) => !botOn && state === 'play' && !yardOn && save.add('had.' + k)); // so often in a life
const table = { ring: null, weapon: null, me: null, up: null, new: null }, // the cards that lie there now: one of each kind, or the two of a beginner
  passed = { ring: 0, weapon: 0, me: 0, up: 0, new: 0 }, // how often each was left lying
  away = {}; // refused twice: it does not come back before this level
const AWAY = 3, // choices
  turnOf = {}; // tonight's order of the things: drawn once, so a night has its own colour and nothing jumps about
const allMine = () => KINDS.flatMap(mineOf),
  // four are enough at first, one more in each of the next nights; and one more as soon as there are no two left that could grow
  roomFor = () => allMine().length < few.most || allMine().filter((k) => stepOf(k) < MOST).length < 2;
// everything he carries, what he had from the start first, then in the order in which he took it
const inHand = () => allMine().sort((a, b) => few.took.indexOf(a) - few.took.indexOf(b));
const mayBeNew = (k) => !stepOf(k) && known(k) && !late.has(k) && !few.soon.has(k) && roomFor();
// everything this kind could offer now, the best first
function wishes(kind) {
  const mine = mineOf(kind),
    fresh = mine.length < ROOM ? Object.keys(UP).filter((k) => kindOf(k) === kind && mayBeNew(k)) : [],
    // as long as there is little to choose from, the third step waits until nothing new is left: else he would have it much too soon
    most = few.most < 99 && fresh.length ? 2 : MOST,
    grow = mine
      .filter((k) => stepOf(k) < most)
      .sort((a, b) => wouldPair(b) - wouldPair(a) || stepOf(a) - stepOf(b) || mine.indexOf(a) - mine.indexOf(b));
  fresh.sort((a, b) => justFound(b) - justFound(a) || !!pairOf(b) - !!pairOf(a) || turnOf[a] - turnOf[b]);
  // the first of a kind grows to step two before a second one is offered: so the second meets something that it can pair with
  return mine.length && stepOf(mine[0]) < 2 && !(fresh[0] && justFound(fresh[0])) ? [...grow, ...fresh] : [...fresh, ...grow];
}
const wouldPair = (k) => {
  const c = pairOf(k);
  return +(!!c && stepOf(k) + 1 >= 2 && stepOf(partner(c, k)) >= 2);
};
// Two cards. With nothing but his first weapon: two new things. After that one that grows, always the one with the fewest steps, and beside it one that is new
function offerTwo() {
  const bare = vowed('bare'),
    ok = (k) => !(bare && kindOf(k) === 'weapon'),
    mine = inHand().filter(ok),
    grow = mine.filter((k) => stepOf(k) < MOST).sort((a, b) => stepOf(a) - stepOf(b)),
    fresh = Object.keys(UP)
      .filter((k) => ok(k) && mayBeNew(k) && mineOf(kindOf(k)).length < ROOM)
      .sort((a, b) => justFound(b) - justFound(a) || turnOf[a] - turnOf[b]),
    pick = (at, list, not) => {
      const l = list.filter((k) => k !== not),
        free = l.filter((k) => !(away[k] > level)),
        all = free.length ? free : l;
      if (!all.includes(table[at]) || (passed[at] > 0 && all.length > 1)) {
        const next = all.find((k) => k !== table[at]) || null;
        if (all.includes(table[at]) && next) away[table[at]] = level + AWAY + 1;
        table[at] = next;
        passed[at] = 0;
      }
      return table[at];
    };
  const young = mine.length < 2 && fresh.length > 1,
    a = pick('up', young || !grow.length ? fresh : grow);
  // never two weapons side by side as long as there is anything else: two weapons are no choice, and one may win without any
  const l = fresh.length > (fresh.includes(a) ? 1 : 0) ? fresh : grow,
    // two cards that are good for the same are no choice either
    // and what was just refused does not lie there again as long as there is anything else
    rested = (k) => !(away[k] > level) && !(passed.new > 0 && k === table.new),
    free = [l, fresh, grow].map((q) => q.filter((k) => k !== a && rested(k))),
    apart = a && ([...free.map((q) => q.filter((k) => goodFor(k) !== goodFor(a))), ...free, ...[l, fresh, grow].map((q) => q.filter((k) => k !== a && goodFor(k) !== goodFor(a)))].find((q) => q.length)),
    other = apart || (a && kindOf(a) === 'weapon' ? [l, fresh, grow].map((q) => q.filter((k) => k !== a && kindOf(k) !== 'weapon')).find((q) => q.length) : null);
  return [a, pick('new', other || l, a) || null];
}
// One of the cards may be the right one just now, and then it says why in a few words: [which, why], or null when it is a matter of taste
function advise(keys) {
  const which = (f) => keys.findIndex((k) => k && f(k)),
    best = Object.entries(tally).filter(([k]) => stepOf(k) && !(k in EXTRA)).sort((a, b) => b[1] - a[1])[0],
    list = [
      [hero.hp < hero.max * 0.45, (k) => k === 'soup' || k === 'heart', 'You are badly hurt'],
      [!few.two, (k) => cardOf(k).pair?.now, ''], // the card itself says what this makes
      [hero.hp < hero.max * 0.45, (k) => goodFor(k) === 'life', 'You are badly hurt'],
      [best?.[1] >= 80, (k) => k === best[0], best && `Your best tonight: ${fmt(best[1])} broken`],
    ];
  for (const [now, f, why] of list) {
    const i = now ? which(f) : -1;
    if (i >= 0) return [i, why];
  }
  return null;
}
function offer() {
  const l = few.two ? offerTwo() : offerThree();
  // never one card alone: that would be no choice. What is missing is filled with something that works once
  if (l.filter(Boolean).length < 2) for (const k of ['soup', 'salvo']) if (l.filter(Boolean).length < 2) l[l.indexOf(null)] = k;
  return l;
}
function offerThree() {
  return KINDS.map((kind) => {
    if (kind === 'weapon' && vowed('bare')) return (table[kind] = null);
    const wish = wishes(kind),
      free = wish.filter((k) => !(away[k] > level)),
      all = free.length ? free : wish;
    const stays = passed[kind] < 2 || (passed[kind] < 9 && wouldPair(table[kind])); // what completes a pair is never taken away
    if (!all.includes(table[kind]) || (!stays && all.length > 1)) {
      const next = all.find((k) => k !== table[kind]) || null;
      if (all.includes(table[kind]) && next) away[table[kind]] = level + AWAY + 1; // this choice counts already, its price is paid after this
      table[kind] = next;
      passed[kind] = 0;
    }
    return table[kind];
  });
}
// "Other cards": the next one of every kind
function passAll() {
  for (const kind in passed) passed[kind] = 9;
}
// the player has chosen k. Returns the pairs that this completes, as rows of COMBO
function takeUp(k) {
  if (EXTRA[k]) {
    EXTRA[k].now();
    nameIt(EXTRA[k].name);
    return [];
  }
  const mine = few.two ? (table.up === k ? 'up' : 'new') : kindOf(k);
  // two new things lay there: the other one makes way for something he has not seen yet
  if (few.two && !stepOf(k) && !stepOf(table.up) && !stepOf(table.new)) for (const q of [table.up, table.new]) if (q && q !== k) away[q] = level + AWAY;
  for (const q in passed) if (q !== mine) passed[q]++;
  table[mine] = null;
  passed[mine] = 0;
  for (const q of [...allMine(), k]) if (!few.took.includes(q)) few.took.push(q);
  lv[k] = stepOf(k) + 1;
  gainMe(k); // weapons/weapons.js
  emit('chose', k);
  debut(k); // weapons/debut.js: it shows itself at once
  return joinPairs(!few.at); // in the very first night a pair works, but nothing is said about it
}
function joinPairs(quiet) {
  const made = COMBO.filter((c) => !has(c[2]) && stepOf(c[0]) > 1 && stepOf(c[1]) > 1);
  for (const c of made) {
    combos.add(c[2]);
    if (!quiet) emit('pair', c);
  }
  return made;
}
// everything a card shows. step: 0 to 2, the step it would give, counted from 0
function cardOf(k) {
  if (EXTRA[k]) return { key: k, name: EXTRA[k].name, kind: EXTRA[k].good, pig: EXTRA[k].pig, step: 0, steps: [], text: EXTRA[k].text, once: true, good: EXTRA[k].good, goes: null, pair: null };
  const s = min(MOST - 1, stepOf(k)),
    u = UP[k],
    c = pairOf(k);
  return {
    key: k,
    name: u.name,
    kind: u.kind,
    pig: u.pig,
    step: s,
    steps: u.steps,
    text: u.steps[s],
    good: goodFor(k),
    fresh: !stepOf(k) && justFound(k),
    goes: c ? UP[partner(c, k)].name : null,
    pair: c ? { name: c[2], text: c[3], with: UP[partner(c, k)].name, key: partner(c, k), now: !!wouldPair(k) } : null,
  };
}

// ───────── what comes along from the start: from the second night on one ring power and one weapon, out of those he has carried before
function bringable() {
  const n = save.get('sum.nights', 0);
  if (!n) return null;
  const own = Object.keys(maker.first).filter((k) => UP[k]); // a maker's own weapon is his, found or not
  return Object.fromEntries(['ring', 'weapon'].map((kind) => [kind, Object.keys(UP).filter((k) => kindOf(k) === kind && ((known(k) && (n > 7 || save.get('had.' + k, 0))) || own.includes(k)))]));
}
function lastBrought() {
  const all = bringable();
  if (!all) return { ring: null, weapon: 'rockets' };
  const own = Object.keys(maker.first).find((k) => UP[k]?.kind === 'weapon') || 'rockets',
    ring = save.get('bring.ring', null),
    weapon = save.get('bring.weapon.' + (maker.id || ''), own);
  return { ring: all.ring.includes(ring) ? ring : null, weapon: all.weapon.includes(weapon) ? weapon : own };
}
function pack() {
  const all = bringable(),
    want = { ...lastBrought(), ...night.bring };
  if (!all) return { ...PLAIN.first };
  const o = {};
  for (const kind of ['weapon', 'ring']) if (all[kind].includes(want[kind])) o[want[kind]] = kind === 'weapon' ? 1 + shop.adds('first') : 1;
  if (night.bring && !botOn) {
    save.set('bring.ring', want.ring || null);
    save.set('bring.weapon.' + (maker.id || ''), want.weapon || null);
  }
  return o;
}
on(
  'reset',
  () => {
    for (const kind in table) {
      table[kind] = null;
      passed[kind] = 0;
    }
    for (const k in away) delete away[k];
    late = new Set(shut);
    few.reset();
    for (const k in UP) turnOf[k] = R();
    // the very first night has its order: what one sees at once comes first. Later the thing that is new tonight does
    if (!few.at) FIRST.slice(1).forEach((k, i) => (turnOf[k] = i - 9));
    else if (few.soon.size) for (const k of FIRST.filter((k) => !few.soon.has(k)).slice(5)) if (!save.get('had.' + k, 0)) turnOf[k] -= 1;
  },
  -60,
);
// what a badge brought is new for three nights, then it is one of many
on('begin', () => {
  if (!botOn) for (const k in UP) if (justFound(k) && known(k)) save.add('found.' + k);
});

// ───────── jade: when the next choice comes. Aim: the first after about 12 s, then one every 30 s or so, about 12 in a night of seven minutes.
// The price follows what one earns, but not all the way: twice the jade brings the next choice about a third sooner.
const jade = { rate: 1, since: 0, sum: 0, all: 0 };
const GAP = 20, // never less than this many seconds between two choices
  PATIENCE = 12, // so long a choice waits for a calm moment when no giant is there
  CALM_SEC = 1, // so many seconds in a row must have been calm
  CALM_GIANT = 0.3, // in the fight with a giant a short breath is enough, or whoever fights long gets nothing when he needs it most
  GOLD_OVER = 1.5, // but not right after his gold circle or his heart: one is still running round it
  aimFor = (l) => min(34, 27 + l * 0.6), // seconds until the next one
  usual = (l) => 3.2 * Math.pow(1 + 1.55 * l, 1.22); // jade per second that one usually earns after so many choices
function needFor(l) {
  if (jade.since > 1) jade.rate = lerp(jade.rate, jade.sum / jade.since, 0.7);
  jade.sum = jade.since = 0;
  return max(6, floor(Math.pow(jade.rate, 0.6) * Math.pow(usual(l), 0.4) * aimFor(l)));
}
function gotJade(v) {
  xp += v;
  jade.sum += v;
  jade.all += v;
  emit('jade', { v });
}
let dueFor = 0, // seconds that a choice has been waiting for a calm moment
  calmFor = 0, // seconds in a row in which nothing kept him busy
  goldT = 99, // seconds since a giant's gold circle or heart was open
  owed = 0; // choices that a long fight has held up: they come after it, GAP seconds apart
// the price melts when a choice is long in coming: after half as long again as planned it costs nothing
const priceNow = () => need * clamp(3 - (2 * jade.since) / aimFor(level), 0.02, 1);
// all he carries is complete and nothing new can come: what is left works only once, so it comes half as often
const complete = () => allMine().length > 2 && allMine().every((k) => stepOf(k) >= MOST) && !Object.keys(UP).some((k) => mayBeNew(k) && mineOf(kindOf(k)).length < ROOM),
  gapNow = () => (complete() ? GAP * 2.5 : level ? GAP : 11);
const due = () => xp >= priceNow() && jade.since >= gapNow();
const calmNow = () => typeof goodTime !== 'function' || goodTime(); // night/director.js
// Has his line gone more than half round something, and does he go on with it? Looked at from several places on the line, because it may begin far away
let lineWas = [0, 0, 0]; // where it ended, and for how long it has not grown
function halfRound() {
  const p = line.pts,
    n = p.length;
  if (n < 5 || lineWas[2] > 1.2) return false;
  for (let s = 0; s < n - 4; s += max(1, n >> 3)) {
    let x = 0,
      z = 0,
      turn = 0;
    for (let i = s; i < n; i++) ((x += p[i][0]), (z += p[i][1]));
    x /= n - s;
    z /= n - s;
    if (p[n - 1][3] - p[s][3] < 7) break; // too short for a ring
    let near = 1e9,
      mean = 0;
    for (let i = s; i < n; i++) {
      const l = hypot(p[i][0] - x, p[i][1] - z);
      near = min(near, l);
      mean += l / (n - s);
      if (i === s) continue;
      const a = atan2(p[i][1] - z, p[i][0] - x) - atan2(p[i - 1][1] - z, p[i - 1][0] - x);
      turn += a > PI ? a - TAU : a < -PI ? a + TAU : a;
    }
    // really round something: nowhere through its middle, and not an old curl further back
    if (near > mean * 0.45 && abs(turn) > PI * 1.1) return true;
  }
  return false;
}
// a giant's blow is announced (once it has landed there is a breath), his gold circle or his heart is open, or he falls
const giantAsks = () => partedNow() || giants.some((g) => g.heart > 0 || (g.blow && !g.blow.landed) || g.mode === 'rest' || g.mode === 'kneel');
// a captain fights him, or red ground lies under him
const inDuel = () => !!dir.captain && (!!dir.captain.duel || dir.captain.mode === 'open' || hypot(dir.captain.x - hero.x, dir.captain.z - hero.z) < 12);
const onRed = () => dir.wallT > 0 || omens.some((o) => !o.soft && inOmen(o, hero.x, hero.z, 0.8));
// A choice never opens by itself: it waits, with a sign beside the hero and at the fuse, until the player asks for it (`askChoice`, the key E). That works at
// any moment, also beside a giant. Nothing is lost by waiting (`owed`). Who plays for the first time learns the ring and the strike first.
// The test players have no key for it: theirs opens in a calm moment (`mayChoose`): after a whole calm second or PATIENCE, with a giant in a breath between two
// of his blows, never while `giantAsks` or in the middle of a loop, and while an order runs only when nobody is near
const learning = () => hasScreen && !botOn && !level && run < 20 && !save.get('seen.strike', false);
const waits = () => state === 'play' && !yardOn && !pending && hero.alive && dueFor > 0 && !learning(); // the bubble at the fuse stands there
const alone = () => closest(hero.x, hero.z, 7) < 0;
// By itself no card covers what one must see: a red sign that touches him, a captain who attacks, a giant that rises, and the moment
// after a great thing (a giant has risen or fallen, a heart or a drum is broken, a ring has broken 150)
let showT = -99; // until then the moment belongs to the picture
const SEE = 2.5,
  seeThis = () => (showT = run + SEE),
  rises = () => dir.giantT > 0 || giants.some((g) => g.alive && g.mode === 'rise'),
  mustSee = () => run < showT || onRed() || inDuel() || rises();
for (const e of ['giantrise', 'giantfall', 'phase', 'drumbreaks']) on(e, seeThis);
on('heart', (o) => o.at !== 'opens' && seeThis());
on('ringdone', (o) => (o.kills ?? 0) >= 150 && seeThis());
on('step', () => rises() && seeThis());
let asked = false; // E was pressed
const askChoice = () => waits() && (asked = true);
function mayChoose() {
  if (yardOn || !due() || learning() || giantAsks() || halfRound() || mustSee()) return false;
  if (orders.now && !orders.now.done && (calmFor < CALM_SEC || !alone())) return false;
  const giant = giants.some((g) => g.alive);
  if (giant ? calmFor < CALM_GIANT || goldT < GOLD_OVER : calmFor < CALM_SEC && dueFor < (level ? PATIENCE : 2)) return false; // the very first comes at once: he has just read that it comes
  return offer().some(Boolean);
}
// how far the fuse to the next choice has burnt, 0 to 1: it needs jade and a pause. It only ever goes forward
const toNext = () => min(clamp(xp / priceNow(), 0, 1), clamp(jade.since / gapNow(), 0, 1));
// time stops, the cards come (pages/cards.js)
function openChoice() {
  asked = false;
  pending = true;
  if (line.fire) fireOut('card'); // what he cannot see behind the cards does not burn on
  payChoice();
  levelUp();
}
function payChoice() {
  const over = xp - priceNow();
  owed = max(0, owed - 1) + floor(dueFor / aimFor(level));
  level++;
  need = needFor(level);
  if (owed) need = 1;
  xp = clamp(over, 0, need * (owed ? 1 : 0.4));
  dueFor = calmFor = 0;
}
on('step', (dt) => {
  if (state !== 'play') return;
  jade.since += dt;
  goldT = giants.some((g) => g.heart > 0 || g.mode === 'rest' || g.mode === 'kneel') ? 0 : goldT + dt;
  const e = line.pts[line.pts.length - 1] || [0, 0];
  lineWas = e[0] === lineWas[0] && e[1] === lineWas[1] ? [e[0], e[1], lineWas[2] + dt] : [e[0], e[1], 0];
  if (!due()) return void (dueFor = calmFor = 0);
  dueFor += dt;
  calmFor = giantAsks() || inDuel() || onRed() || !calmNow() || halfRound() ? 0 : calmFor + dt;
});
on('reset', () => {
  Object.assign(jade, { rate: usual(0), since: 0, sum: 0, all: 0 });
  need = 18;
  dueFor = calmFor = owed = 0;
  asked = false;
  showT = -99;
  goldT = 99;
}, -50);

// ───────── who did it. While something works, `cause` holds its key; whatever it starts carries that on (shots, fuses, toys, rings, later()).
let cause = null; // the key of an upgrade, 'ring' for the drawn ring itself, 'maker' for what a maker does by nature. Without one: 'giant' or 'own' (die in weapons/hits.js)
let tally = {},
  acted = {}; // key → seconds until it may flash again
const seen = new Set();
// f runs in the name of k
function by(k, f) {
  const was = cause;
  cause = k;
  f();
  cause = was;
}
const brokenBy = () => Object.entries(tally).sort((a, b) => b[1] - a[1]);
const causeName = (k) => ({ ring: 'Rings', strike: 'The brush', giant: 'Falling giants', own: 'Their own bombs' })[k] || (k === 'maker' ? maker.trait || maker.name : UP[k]?.name || k);
// k has just done something: its picture at the bottom left flashes
function acts(k) {
  if (UP[k]) seen.add(k);
}
on('step', (dt) => {
  for (const k in acted) if ((acted[k] -= dt) <= 0) delete acted[k];
  for (const k of seen)
    if (!acted[k]) {
      acted[k] = 0.5;
      emit('acts', { key: k });
    }
  seen.clear();
}, 90);
on('reset', () => {
  tally = {};
  acted = {};
  seen.clear();
  cause = null;
}, -60);
