// ───────── state. The columns of the army lie in the memory of the fast loops (soldiers/memory.js), in the order that tools/army.c wants.
// a column of the fast loops by its name there, or without a name one of your own
const F = (name) => (name ? inMemory(Float32Array, name, MAXA) : new Float32Array(MAXA)),
  B = (name) => (name ? inMemory(Uint8Array, name, MAXA) : new Uint8Array(MAXA)),
  px = F('px'),
  pz = F('pz'),
  py = F('py'),
  vx = F('vx'),
  vz = F('vz'),
  vy = F('vy'),
  ux = F('ux'),
  uz = F('uz'),
  hp = F('hp'),
  ph = F('ph'),
  fl = F('fl'),
  rad = F('rad'),
  sp = F('sp'),
  sd = F('sd'),
  wake = F('wake'),
  aw = F('aw'),
  ty = B('ty'),
  st = B('st'),
  dead = B('dead'),
  // what a free soldier wants (docs/DESIGN.md, "Behaviours in the hot loop"), and its two numbers
  mood = B('mood'),
  tx = F('tx'),
  tz = F('tz');
// Every column of the army. When a soldier leaves the list, all columns move together: a new column must be made with col().
const cols = [],
  colAt = inMemory(Int32Array, 'colAt', 128),
  colSize = inMemory(Int32Array, 'colSize', 128);
let spareAt = WASM_AT.spare;
// Makes an array a column. It moves into the shared memory, because the fast loops change the order of the soldiers (`tidy` in tools/army.c): use what `col` returns.
const col = (a) => {
  if (a.buffer !== memory) {
    if (spareAt + a.byteLength > WASM_AT.spare + MAXA * 28 * 4) throw new Error('no room for one more column: make `spare` in tools/army.c larger');
    const b = new a.constructor(memory, spareAt, a.length);
    b.set(a);
    spareAt += (a.byteLength + 15) & ~15;
    a = b;
  }
  colAt[cols.length] = a.byteOffset;
  colSize[cols.length] = a.BYTES_PER_ELEMENT;
  cols.push(a);
  return a;
};
for (const a of [px, pz, py, vx, vz, vy, ux, uz, hp, ph, fl, rad, sp, sd, wake, aw, ty, st, dead, mood, tx, tz]) col(a);
const CHASE = 0,
  MARCH = 1,
  HOLD = 2,
  CHARGE = 3,
  KEEP = 4,
  FLEE = 5,
  RUN = 6,
  STAND = 7;
// how fast (times `sp`) and how heavy a soldier is in each mood; may be changed
const moodSpeed = inMemory(Float32Array, 'moodSpeed', 8),
  moodWeight = inMemory(Float32Array, 'moodWeight', 8);
moodSpeed.set([1, 1, 1, 2.6, 1, 1.25, 2, 0]);
moodWeight.set([1, 2, 2, 4, 1, 1, 1, 1]);
// `who` is a number that a soldier keeps for life, although his place i in the list changes when others die: at[who[i]] === i, -1 once he is gone.
// A number is given out again after many deaths: who keeps one must also check that it is still his soldier (a column of his own says it).
const cell = col(inMemory(Int32Array, 'cell', MAXA)),
  slot = col(inMemory(Int32Array, 'slot', MAXA)),
  who = col(inMemory(Int32Array, 'who', MAXA)),
  at = inMemory(Int32Array, 'at', MAXA),
  // The soldiers sorted by cell: those of cell c are order[start[c]] to order[start[c + 1] - 1], cnt[c] of them, awc[c] of them awake.
  order = inMemory(Int32Array, 'order', MAXA),
  cnt = inMemory(Int32Array, 'cnt', MAXC),
  awc = inMemory(Int32Array, 'awc', MAXC),
  start = inMemory(Int32Array, 'start', MAXC + 600),
  // the way to the hero: how far, and in which direction
  D = inMemory(Float32Array, 'D', MAXC),
  fx = inMemory(Float32Array, 'fx', MAXC),
  fz = inMemory(Float32Array, 'fz', MAXC),
  fence = inMemory(Uint8Array, 'fence', MAXC), // 1 = gunpowder lies here: soldiers are afraid of it and cross it slowly
  lives = inMemory(Float32Array, 'lives', 32); // life() of every kind, for the loop that wakes them
let nA = 0,
  state = 'title',
  clk = 0,
  run = 0,
  tick = 0,
  slow = 1,
  stop = 0,
  shake = 0,
  hurtFx = 0,
  whiteFx = 0,
  winT = -1,
  endT = 0,
  auto = true,
  muted = false,
  yardFull = false, // beside the game, but with the army asleep in its ranks (pages/art.js)
  yardOn = false; // he tries something in the master's yard (pages/yard.js): nothing hurts, nothing counts, nothing is written
const hero = {
  x: 0,
  z: 4,
  px: 0,
  pz: 4,
  vx: 0,
  vz: 0,
  ux: 0,
  uz: 1,
  hp: 100,
  max: 100,
  ph: 0,
  dash: 0,
  inv: 0,
  charges: 1,
  cool: 0,
  cont: 0,
  mud: 0, // 0 to 1: how much the crowd holds him
  thrown: 0, // seconds left in the air, and on the ground (weapons/weight.js)
  down: 0,
  high: 0,
  fl: 0,
  alive: true,
  trail: 0,
};
let lv = {},
  level = 0,
  xp = 0,
  need = 8,
  kills = 0,
  standing = 0,
  combos = new Set(),
  best = +(safe(() => localStorage.tt_best) || 0),
  blow = 0,
  blowT = 0,
  blowMax = 0,
  topBlow = 0;
function safe(f) {
  try {
    return f();
  } catch (e) {
    return null;
  }
}
const keys = {},
  mouse = { x: 0, y: 0, down: false, gx: 0, gz: 0 };
let shots = [],
  fuses = [],
  rings = [],
  dragons = [],
  blades = [],
  glow = [],
  gems = [],
  timers = {},
  events = {};
// lv holds steps 1 to 3 (weapons/upgrades.js); L is the strength that belongs to it, on a scale of 1 to 5
const L = (k) => [0, 1, 3, 5][min(3, lv[k] || 0)];
