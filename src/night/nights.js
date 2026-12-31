// ───────── the nights: what comes when. One line = [second of the script, scene, options]; scenes are in night/scenes.js.
//   flow     [second, how many free soldiers there should be round the hero]: the waves of calm, swell, peak and breath
//   escort   what comes together with the last giant; it begins again every `round` seconds until he has fallen
//   has      the kinds of soldiers that come: at most two new ones in each night
//   rule     what is special here, called in every step     open   called once when the army stands
const nights = {};
nights.pit = {
  name: 'The Pit',
  giant: 'walker',
  bite: 0.9, // the first night is gentler than the others: what a touch costs
  line: 'They are asleep. Not for long.',
  over: 'Gold is back. The windows light up.',
  has: ['sweeper', 'lantern'],
  later: ['lantern'], // not among the sleepers: they only come when the script calls them
  flow: [
    [0, 22],
    [12, 32],
    [32, 42],
    [38, 22],
    [60, 34],
    [68, 20],
    [90, 42],
    [102, 24],
    [135, 36],
    [160, 50],
    [170, 30],
    [205, 66],
    [232, 84],
    [250, 40],
    [270, 110],
    [304, 140],
    [314, 40],
    [340, 90],
    [600, 170],
  ],
  script: [
    [0, 'lesson'],
    [2, 'raise'],
    [6, 'raise'],
    // the one enemy of the line that this night has
    [32, 'sweepers', { n: 3 }],
    [42, 'firstBlow'], // the first real danger: announced for eight seconds by its flag, and it hurts
    [54, 'sweepers', { n: 3 }],
    [66, 'breath', { sec: 5 }],
    [70, 'wall', { n: 1300 }],
    [100, 'giant', { size: 0.8 }],
    // the first giant alone: no flag fills while the player learns to ring a foot
    [104, 'hush', { sec: 18 }],
    [134, 'lanterns', { n: 3 }], // their fire runs along the line
    [142, 'sweepers', { n: 3 }],
    [160, 'sweepers', { n: 4 }],
    [171, 'breath', { sec: 5 }],
    [175, 'wall', { n: 1900 }],
    [186, 'lanterns', { n: 4 }],
    [200, 'sweepers', { n: 4 }],
    [226, 'sweepers', { n: 4 }],
    [250, 'breath', { sec: 7 }],
    // the peak: everything they have learned, together
    [262, 'wall', { n: 2000, both: 1600 }],
    [270, 'lanterns', { n: 5 }],
    [276, 'sweepers', { n: 4 }],
    [292, 'sweepers', { n: 5 }],
    [303, 'moment'], // the great statue breaks, and its head rolls (places/place-pit.js)
    [304, 'breath', { sec: 7 }],
    [312, 'giant', { main: true }],
  ],
  round: 46,
  escort: [
    [12, 'sweepers', { n: 3 }],
    [22, 'lanterns', { n: 3 }],
    [32, 'sweepers', { n: 4 }],
  ],
};
// The ranks sleep until something wakes them: a ring among sleepers wakes the block next to it.
on('ringblast', (b) => {
  if (state !== 'play' || !dir.night?.wakes || b.kills < 25 || b.soft) return;
  // the neighbours wake up
  squads
    .filter((s) => s.n > 40 && hypot(s.x - b.cx, s.z - b.cz) < b.R + 9)
    .sort((p, q) => hypot(p.x - b.cx, p.z - b.cz) - hypot(q.x - b.cx, q.z - b.cz))
    .slice(0, b.kills > 250 ? 3 : 2)
    .forEach((s, k) => {
      s.n = 0;
      setT('wake', 0.5 + k * 0.4, () => state === 'play' && hostOf(sleepersOf(s)));
    });
});
nights.pit.wakes = true;

nights.river = {
  name: 'The Silver River',
  horde: 0.74, // of the usual number of hunters: this night has other dangers
  giant: 'serpent',
  tough: 1.06,
  bite: 1.08,
  line: 'The river is silver. Your line does not hold on it.',
  over: 'Green is back. The hills breathe.',
  has: ['sweeper', 'archer', 'water'],
  flow: [
    [0, 25],
    [14, 34],
    [36, 46],
    [44, 30],
    [70, 60],
    [96, 90],
    [104, 40],
    [140, 60],
    [170, 130],
    [194, 60],
    [230, 150],
    [246, 50],
    [262, 170],
    [300, 230],
    [312, 60],
    [330, 120],
    [600, 210],
  ],
  script: [
    [2, 'raise', { n: 2 }],
    [26, 'archers', { n: 12 }],
    [44, 'sweepers', { n: 3 }],
    [54, 'archers', { n: 14 }],
    [70, 'wall', { n: 1700 }],
    [82, 'stream', { n: 190 }],
    [92, 'breath'],
    [96, 'giant', { size: 0.9 }],
    [120, 'goal', { kind: 'kite' }],
    [130, 'water', { n: 3 }],
    [150, 'archers', { n: 12, times: 2 }],
    [162, 'water', { n: 3 }],
    [174, 'wall', { n: 2200 }],
    [188, 'sweepers', { n: 3 }],
    [196, 'breath'],
    [199, 'goal', { kind: 'shrine' }],
    [208, 'archers', { n: 14, bar: true }],
    [226, 'stream', { n: 260 }],
    [236, 'moment'], // places/place-river.js
    [250, 'sweepers', { n: 4 }],
    [255, 'goal', { kind: 'bell' }],
    [262, 'wall', { n: 2200, both: 1600 }],
    [274, 'archers', { n: 16, times: 2, bar: true }],
    [286, 'water', { n: 4 }],
    [298, 'sweepers', { n: 4 }],
    [312, 'breath'],
    [316, 'giant', { main: true }],
  ],
  round: 48,
  escort: [
    [10, 'archers', { n: 12, bar: true }],
    [22, 'sweepers', { n: 3 }],
    [36, 'water', { n: 3 }],
  ],
};
nights.town = {
  name: 'The Paper Town',
  horde: 0.75, // of the usual number of hunters: this night has other dangers
  giant: 'lion',
  tough: 1.14,
  bite: 1,
  line: 'Everything here burns. So do you.',
  over: 'Red is back. I am not the only one.',
  has: ['sweeper', 'archer', 'water', 'rider', 'jar'],
  flow: [
    [0, 26],
    [14, 38],
    [36, 52],
    [44, 34],
    [70, 75],
    [96, 110],
    [104, 40],
    [140, 80],
    [170, 150],
    [194, 60],
    [230, 170],
    [246, 60],
    [262, 190],
    [300, 250],
    [312, 60],
    [330, 140],
    [600, 230],
  ],
  script: [
    [2, 'raise', { n: 2 }],
    // new here: jars of powder. They burst, and whoever stands beside them as well, friend or foe
    [18, 'jars', { n: 3 }],
    [36, 'jars', { n: 4 }],
    [54, 'riders', { n: 1 }],
    [64, 'sweepers', { n: 4 }],
    [71, 'wall', { n: 1700 }],
    [84, 'raise', { n: 1, jars: 6 }],
    [92, 'breath'],
    [95, 'giant', { size: 1 }],
    [118, 'goal', { kind: 'lion' }],
    [128, 'gate', { n: 1 }],
    [144, 'archers', { n: 14, bar: true }],
    [154, 'jars', { n: 6 }],
    [164, 'riders', { n: 2 }],
    [175, 'wall', { n: 2300 }],
    [188, 'sweepers', { n: 4 }],
    [196, 'breath'],
    [199, 'goal', { kind: 'shrine' }],
    [208, 'raise', { n: 2, jars: 5 }],
    [220, 'gate', { n: 2 }],
    [227, 'jars', { n: 8 }],
    [236, 'moment'], // places/place-town.js
    [254, 'goal', { kind: 'jar' }],
    [262, 'wall', { n: 2300, both: 1700 }],
    [274, 'riders', { n: 3 }],
    [286, 'jars', { n: 8 }],
    [296, 'sweepers', { n: 5 }],
    [312, 'breath'],
    [316, 'giant', { main: true }],
  ],
  round: 46,
  escort: [
    [10, 'jars', { n: 5 }],
    [20, 'riders', { n: 2 }],
    [34, 'sweepers', { n: 4 }],
  ],
};
nights.wall = {
  name: 'The Wall in the Snow',
  giant: 'wheel',
  tough: 1.22,
  bite: 1.04,
  line: 'Snow falls on your line. Be quick.',
  over: 'Pink is back. The plum tree flowers.',
  has: ['sweeper', 'archer', 'water', 'rider', 'jar', 'shield', 'guard'],
  flow: [
    [0, 25],
    [14, 35],
    [40, 50],
    [50, 30],
    [80, 90],
    [100, 40],
    [140, 80],
    [176, 160],
    [194, 50],
    [236, 170],
    [250, 50],
    [262, 190],
    [300, 260],
    [312, 50],
    [330, 140],
    [600, 240],
  ],
  script: [
    // the first minute belongs to the one new thing of this night: ranks behind shields. A blow bounces off, a ring with sparks breaks them
    [2, 'raise', { n: 2 }],
    [20, 'shields', { w: 5, h: 4 }],
    [44, 'shields', { w: 6, h: 5 }],
    [62, 'archers', { n: 10 }],
    [72, 'wall', { n: 1700 }],
    [86, 'raise', { n: 1, guards: 6 }],
    [92, 'breath'],
    [96, 'giant', { size: 1 }],
    [118, 'goal', { kind: 'shrine' }],
    [128, 'wedge', { n: 78 }],
    [142, 'raise', { n: 1, guards: 8 }],
    [154, 'shields', { times: 2 }],
    [166, 'archers', { n: 14, bar: true }],
    [176, 'wall', { n: 2400 }],
    [187, 'riders', { n: 2 }],
    [196, 'breath'],
    // the snow comes down (places/place-wall.js); nothing else until 214
    [197, 'hush', { sec: 15 }],
    [199, 'moment'],
    [214, 'goal', { kind: 'kite' }],
    [220, 'wedge', { n: 91 }],
    [234, 'raise', { n: 2, guards: 8 }],
    [246, 'sweepers', { n: 4 }],
    [252, 'goal', { kind: 'bell' }],
    [264, 'wall', { n: 2400, both: 1800 }],
    [276, 'shields', { w: 7, h: 6, times: 2 }],
    [286, 'archers', { n: 16, bar: true, times: 2 }],
    [297, 'riders', { n: 3 }],
    [312, 'breath'],
    [316, 'giant', { main: true }],
  ],
  round: 46,
  escort: [
    [8, 'wedge', { n: 66 }],
    [20, 'archers', { n: 14, bar: true }],
    [30, 'shields'],
    [40, 'sweepers', { n: 4 }],
  ],
};
nights.harbour = {
  name: 'The Harbour',
  horde: 0.6, // of the usual number of hunters: this night has other dangers
  giant: 'wave',
  tough: 1.34,
  bite: 0.86, // the sea takes enough by itself
  line: 'The tide brings them in.',
  over: 'Blue is back. The sea knows its name.',
  has: ['sweeper', 'archer', 'water', 'rider', 'jar', 'shield', 'guard', 'drummer', 'lantern'],
  flow: [
    [0, 28],
    [14, 42],
    [36, 60],
    [46, 38],
    [80, 110],
    [100, 50],
    [140, 90],
    [176, 180],
    [194, 60],
    [236, 200],
    [250, 60],
    [262, 220],
    [300, 290],
    [312, 60],
    [330, 160],
    [600, 260],
  ],
  script: [
    [2, 'raise', { n: 2 }],
    // new here: the drummer. As long as he drums, those round him are faster
    [14, 'drummer'],
    [36, 'drummer'],
    [54, 'lanterns', { n: 4 }],
    [64, 'riders', { n: 1 }],
    [73, 'wall', { n: 2000 }],
    [86, 'shields', { w: 7, h: 6, inside: 'drummer' }],
    [92, 'breath'],
    [95, 'giant', { size: 1 }],
    [118, 'goal', { kind: 'jar' }],
    [128, 'jaws', { w: 26 }],
    [144, 'sweepers', { n: 5 }],
    [154, 'lanterns', { n: 7 }],
    [166, 'archers', { n: 16, bar: true }],
    [176, 'wall', { n: 2500 }],
    [188, 'drummer', { n: 2 }],
    [196, 'breath'],
    [199, 'goal', { kind: 'bell' }],
    [210, 'wedge', { n: 91 }],
    [222, 'riders', { n: 2 }],
    [236, 'jaws', { w: 28 }],
    [250, 'goal', { kind: 'shrine' }],
    [262, 'wall', { n: 2500, both: 1900 }],
    [274, 'drummer', { n: 2 }],
    [284, 'lanterns', { n: 8 }],
    [294, 'water', { n: 5 }],
    // the sea draws back; the wave breaks as the giant rises (places/place-harbour.js)
    [304, 'moment'],
    [312, 'breath'],
    [316, 'giant', { main: true }],
  ],
  round: 44,
  escort: [
    [10, 'drummer'],
    [22, 'water', { n: 4 }],
    [34, 'sweepers', { n: 4 }],
  ],
};
nights.palace = {
  name: 'The Hall of Pearls',
  giant: 'emperor',
  tough: 1.46,
  bite: 1.05,
  line: 'All of them. For one who fears the dark.',
  over: 'He only wanted to see the fireworks once more.',
  has: KIND.map((k) => k.id),
  flow: [
    [0, 32],
    [14, 50],
    [36, 75],
    [50, 45],
    [84, 140],
    [100, 60],
    [140, 110],
    [176, 210],
    [194, 70],
    [236, 230],
    [250, 70],
    [262, 250],
    [300, 320],
    [312, 70],
    [330, 180],
    [600, 300],
  ],
  script: [
    [2, 'raise', { n: 3 }],
    [24, 'spiral', { n: 340 }],
    [42, 'shields'],
    [58, 'jaws', { w: 26 }],
    [70, 'wall', { n: 2600 }],
    [80, 'archers', { n: 16, bar: true }],
    [84, 'jars', { n: 8 }],
    [92, 'breath'],
    [95, 'giant', { kind: 'walker', size: 1 }],
    [120, 'goal', { kind: 'lion' }],
    [130, 'jaws', { w: 30 }],
    [146, 'drummer', { n: 2 }],
    [156, 'gate', { n: 3 }],
    [170, 'sweepers', { n: 5 }],
    [180, 'wedge', { n: 105 }],
    [196, 'breath'],
    // all lamps go out, the light runs through the hall, and one stamp of a hundred thousand feet (places/place-palace.js)
    [197, 'moment'],
    [200, 'wall', { n: 3000, both: 1500 }],
    [214, 'goal', { kind: 'shrine' }],
    [222, 'giant', { kind: 'lion', size: 1 }],
    [246, 'noose', { n: 260 }],
    [254, 'goal', { kind: 'jar' }],
    [262, 'wall', { n: 2600, both: 2000 }],
    [274, 'shields', { w: 7, h: 6, times: 2, inside: 'drummer' }],
    [284, 'riders', { n: 3 }],
    [292, 'water', { n: 5 }],
    [308, 'breath'],
    // he sits at the far end of the hall: the way there is part of it
    [312, 'giant', { main: true, size: 1 }],
  ],
  round: 42,
  escort: [
    [7, 'lanterns', { n: 7 }],
    [16, 'riders', { n: 2 }],
    [25, 'shields', { inside: 'drummer' }],
    [34, 'archers', { n: 14, bar: true }],
  ],
};

// ───────── nights without a script of their own: the endless one and tonight's. They are put together from acts:
// breath and a goal, a swell, a peak, a giant or a great formation. The same seed gives the same night.
const dice = (seed) => {
  let s = (seed * 2654435761) | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
// [from which act on, scene, options for how hard h = 0, 1, 2 …]
const POOL = [
  [0, 'raise', (h) => ({ n: 1 + (h > 3), guards: h > 2 ? 6 : 0 })],
  [0, 'sweepers', (h) => ({ n: min(7, 3 + (h >> 1)) })],
  [0, 'shields', (h) => ({ w: min(8, 6 + (h >> 2)), h: 5, times: h > 5 ? 2 : 1, inside: h > 3 ? 'drummer' : 0 })],
  [1, 'water', (h) => ({ n: min(6, 2 + (h >> 1)) })],
  [1, 'riders', (h) => ({ n: min(4, 1 + (h >> 2)) })],
  [1, 'archers', (h) => ({ n: 12 + min(6, h), bar: h > 2, times: h > 4 ? 2 : 1 })],
  [2, 'lanterns', (h) => ({ n: 5 + min(6, h) })],
  [2, 'jars', (h) => ({ n: 5 + min(6, h) })],
  [2, 'raise', () => ({ jars: 5 })],
  [3, 'drummer', (h) => ({ n: h > 6 ? 2 : 1 })],
  [3, 'wedge', (h) => ({ n: h > 5 ? 105 : 78 })],
  [3, 'gate', (h) => ({ n: h > 5 ? 2 : 1 })],
];
const GREAT = ['stream', 'jaws', 'noose', 'mill', 'spiral', 'company'];
const ACT = 84;
// Endless and tonight's night bring only what a night that is open to this player has shown.
const NEED = {
  sweepers: 'sweeper',
  shields: 'shield',
  water: 'water',
  riders: 'rider',
  archers: 'archer',
  lanterns: 'lantern',
  jars: 'jar',
  drummer: 'drummer',
};
Object.assign(NEED, { stream: 'water', gate: 'rider', wedge: 'shield', jaws: 'drummer', noose: 'standard', spiral: 'standard', mill: 'standard' });
const openKinds = () =>
  Object.keys(nights)
    .filter((id) => id === night.id || (typeof map === 'object' && map.open?.(id)))
    .flatMap((id) => nights[id].has);
function actOf(k, d, o) {
  const pickOne = (a) => a[(d() * a.length) | 0],
    known = openKinds(),
    ok = (what) => !NEED[what] || known.includes(NEED[what]),
    can = POOL.filter((p) => p[0] <= k && ok(p[1])),
    t0 = k * ACT,
    list = [];
  let was = null;
  const from = (t) => {
    let p = pickOne(can);
    if (p === was) p = pickOne(can);
    was = p;
    list.push([t0 + t, p[1], p[2](k)]);
  };
  if (k) list.push([t0, 'breath'], [t0 + 3, 'goal', { kind: pickOne(['bell', 'lion', 'kite', 'jar', 'shrine', 'shrine']) }]);
  for (const t of [6, 17, 28]) from(t + d() * 3);
  list.push([
    t0 + 37,
    pickOne(
      GREAT.slice(0, 2 + k)
        .filter(ok)
        .concat('company'),
    ),
    {},
  ]);
  for (const t of [46, 52, 58, 64]) if (d() < 0.55 + k * 0.08) from(t + d() * 3);
  list.push([t0 + 71, 'breath']);
  if (k % 2 === 0 || k > 5) list.push([t0 + 74, 'giant', { kind: o.giants ? pickOne(o.giants) : undefined, size: min(1.4, 0.8 + k * 0.08) }]);
  return list.sort((a, b) => a[0] - b[0]);
}
const wavesOf = (t) => {
  const k = floor(t / ACT),
    q = t - k * ACT;
  return (
    curve(
      [
        [0, 40],
        [18, 85],
        [36, 110],
        [46, 130],
        [66, 190],
        [72, 55],
        [84, 40],
      ],
      q,
    ) *
    (1 + k * 0.13)
  );
};
const GIANTS = ['walker', 'serpent', 'lion', 'wheel', 'wave', 'hand'];
const knownGiants = () => (typeof giantKinds === 'object' ? GIANTS.filter((g) => giantKinds[g]) : GIANTS.slice(0, 1));

// what is played now: `night` (pages/words.js) says which kind
function scriptOf(n) {
  if (night.kind === 'endless') {
    dir.dice = dice(night.seed || (R() * 1e9) | 0);
    dir.acts = 1;
    dir.night = {
      ...n,
      name: 'The Endless Night',
      has: openKinds(),
      line: 'There is no morning.',
      flow: wavesOf,
      escort: null,
      tough: 1,
      endless: true,
    };
    return actOf(0, dir.dice, { giants: knownGiants() });
  }
  if (night.kind === 'today') {
    const d = dice(night.seed || dayNumber()),
      o = { giants: [n.giant, 'walker'] },
      list = [];
    for (let k = 0; k < 3; k++) list.push(...actOf(k + 1, d, o).map((l) => [l[0] - ACT, l[1], l[2]]));
    list.push([3 * ACT, 'breath'], [3 * ACT + 4, 'giant', { main: true }]);
    dir.night = { ...n, name: "Today's night", has: openKinds(), flow: wavesOf, tough: 1.2 };
    return list;
  }
  return n.script;
}
// the endless night writes its next act while the last one is played
function moreActs() {
  if (!dir.night?.endless || dir.clock < dir.acts * ACT - 8) return;
  dir.script.push(...actOf(dir.acts++, dir.dice, { giants: knownGiants() }));
  emit('act', dir.acts);
}
// the endless night goes on in another place (after every second giant)
function wayOn() {
  const ids = Object.keys(nights).filter((id) => places[id] && id !== place.id);
  if (!ids.length) return;
  travel(ids[(dir.dice() * ids.length) | 0]);
}
function travel(id) {
  emit('travel', { from: place.id, to: id });
  whiteFx = 1;
  setPlace(id);
  nobodyLeft();
  Object.assign(hero, { x: place.start[0], z: place.start[1], px: place.start[0], pz: place.start[1], inv: 2 });
  for (const r of ranks.slice(0, ARMY)) add(r[0], r[1], 0, false);
  shots = [];
  fuses = [];
  rings = [];
  gems = [];
  line.pts = [];
  emit('travelled', id);
  grid();
  flow();
}
on('travelled', () => {
  drills = [];
  drillAt.fill(null);
  omens = [];
  wet = [];
  goals = [];
  findSquads();
  wake.fill(1e9);
});
const dayNumber = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
// Tonight's night, the same for everyone on this day: hand it to `night` (Object.assign(night, todaysNight()))
function todaysNight(day = dayNumber()) {
  const d = dice(day + 7),
    ids = Object.keys(nights),
    names = Object.keys(VOWS),
    a = names[(d() * names.length) | 0];
  let b = names[(d() * names.length) | 0];
  if (a === b) b = names[(names.indexOf(a) + 3) % names.length];
  return { id: ids[(d() * ids.length) | 0], vows: [a, b], kind: 'today', seed: day };
}
