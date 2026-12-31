// ───────── the army
// The last entry of the list is nobody: always dead, so that `order` can point to him when a soldier has left.
const NOBODY = MAXA - 1,
  freeWho = new Int32Array(MAXA); // numbers that are free, as a queue
let whoFrom = 0,
  whoTo = 0,
  tidyAt = 0;
function nobodyLeft() {
  nA = tidyAt = 0;
  for (let k = 0; k < MAXA; k++) freeWho[k] = k;
  whoFrom = whoTo = 0;
  at.fill(-1);
  dead[NOBODY] = 1;
}
// The dead leave the list: the last one takes the place of each. Returns how many left.
function bury() {
  const n0 = nA;
  for (let i = dead.indexOf(1); i >= 0 && i < nA; i = dead.indexOf(1, i)) {
    if (slot[i] >= 0) order[slot[i]] = NOBODY;
    at[who[i]] = -1;
    freeWho[whoTo] = who[i];
    whoTo = (whoTo + 1) % MAXA;
    const l = --nA;
    if (l !== i) {
      for (let c = 0; c < cols.length; c++) cols[c][i] = cols[c][l];
      at[who[i]] = i;
      if (slot[i] >= 0) order[slot[i]] = i;
    }
    dead[l] = 0;
  }
  if (army && nA) {
    // see `tidy` in tools/army.c: once through the whole list in about two seconds
    const m = 100 + (nA >> 7);
    army.tidy(tidyAt, m, nA, cols.length);
    tidyAt = tidyAt + m < nA ? tidyAt + m : 0;
  }
  return n0 - nA;
}
function add(x, z, t, awake) {
  if (nA >= NOBODY) return -1;
  const i = nA++;
  who[i] = freeWho[whoFrom];
  whoFrom = (whoFrom + 1) % MAXA;
  at[who[i]] = i;
  slot[i] = -1;
  cell[i] = clampCell(x, z);
  px[i] = x;
  pz[i] = z;
  py[i] = 0;
  vx[i] = vz[i] = vy[i] = 0;
  ux[i] = 0;
  uz[i] = 1;
  ty[i] = t;
  if (t) kindsNew++;
  ph[i] = R() * 6.28;
  fl[i] = 0;
  sd[i] = R() * 0.98;
  dead[i] = 0;
  st[i] = awake ? 1 : 0;
  aw[i] = awake ? 1 : 0;
  low[i] = 0; // he stands, whoever lay in this place of the list before
  wake[i] = 1e9;
  mood[i] = CHASE;
  tx[i] = tz[i] = 0;
  rad[i] = KIND[t].rad;
  sp[i] = paceOf(i);
  hp[i] = life(t);
  fresh(i); // the columns of the formations, soldiers/drills.js
  return i;
}
// places in rank and file
function makeRanks() {
  const o = [],
    [sx, sz] = place.start,
    e = HALF - 2;
  for (let bz = -e; bz < e; bz += 10.6)
    for (let bx = -e; bx < e; bx += 10.4) {
      const key = hypot(bx - sx + 5, bz - sz + 3) * 0.62 + R() * 20;
      for (let r = 0; r < 14; r++)
        for (let f = 0; f < 14; f++) {
          const x = bx + f * 0.655 + 0.3,
            z = bz + r * 0.68 + 0.3;
          if (abs(x) > e + 0.6 || abs(z) > e + 0.6) continue;
          if (hypot(x - sx, z - sz) < 14 || (abs(x - sx) < 3.2 && z < HALF - 24)) continue;
          const c = ((z + HALF) | 0) * GW + ((x + HALF) | 0);
          if (solid[c]) continue;
          const n = nearOb[c];
          if (n >= 0 && n < PILLAR) {
            const b = boxes[n];
            if (abs(x - b[0]) < b[2] + 0.6 && abs(z - b[1]) < b[3] + 0.6) continue;
          }
          if (n >= PILLAR) {
            const b = pillars[n - PILLAR];
            if (hypot(x - b[0], z - b[1]) < b[2] + 0.6) continue;
          }
          o.push([x, z, key + r * 0.06 + hypot(x - sx, z - sz) * 0.25, f === 0 || f === 13 ? (r % 7 === 3 ? 1 : 0) : 0]);
        }
    }
  o.sort((a, b) => a[2] - b[2]);
  return o;
}
// when the k-th soldier of the ranks wakes, in seconds
const wakeAt = (k) => {
  k *= 20000 / ARMY;
  const w = [
    [0, 0],
    [110, 0.5],
    [420, 14],
    [1100, 34],
    [2600, 62],
    [6000, 105],
    [11000, 150],
    [20000, 215],
  ];
  for (let i = 1; i < w.length; i++) if (k <= w[i][0]) return lerp(w[i - 1][1], w[i][1], (k - w[i - 1][0]) / (w[i][0] - w[i - 1][0]));
  return 220;
};
function reset(title) {
  nobodyLeft();
  clk = 0;
  run = title ? 165 : 0;
  tick = 0;
  kills = 0;
  level = 0;
  xp = 0;
  need = 7;
  lv = { rockets: 1 };
  combos.clear();
  shots = [];
  fuses = [];
  rings = [];
  dragons = [];
  blades = [];
  glow = [];
  gems = [];
  timers = {};
  events = {};
  slow = 1;
  stop = 0;
  shake = 0;
  hurtFx = 0;
  winT = -1;
  blow = blowMax = topBlow = 0;
  blowT = 0;
  Object.assign(hero, {
    x: place.start[0],
    z: place.start[1],
    px: place.start[0],
    pz: place.start[1],
    vx: 0,
    vz: 0,
    ux: 0,
    uz: 1,
    hp: 100,
    max: 100,
    dash: 0,
    inv: 1,
    charges: 1,
    cool: 0,
    cont: 0,
    mud: 0,
    fl: 0,
    alive: true,
  });
  const n = yardOn && !yardFull ? 0 : min(ARMY, ranks.length);
  for (let k = 0; k < n; k++) {
    const r = ranks[k];
    const t = k % 97 === 41 ? 1 : r[3] && k > 300 ? 2 : 0;
    const i = add(r[0], r[1], t, title);
    if (!title) wake[i] = wakeAt(k) + rr(0, 0.8);
  }
  while (nA < ARMY && !(yardOn && !yardFull)) {
    const a = R() * TAU,
      e = HALF - 2,
      d = rr(20, e - 2),
      x = clamp(cos(a) * d * 1.3, -e, e),
      z = clamp(sin(a) * d * 1.3, -e, e);
    if (solid[((z + HALF) | 0) * GW + ((x + HALF) | 0)]) continue;
    const i = add(x, z, 0, title);
    wake[i] = rr(120, 215);
  }
  clearFx();
  if (title) {
    lv = { rockets: 1, blades: 1, dragon: 2, wheel: 1, echo: 1 };
    level = 12;
    hero.max = hero.hp = 1e9;
    joinPairs(true);
  }
  emit('reset', title);
  grid();
  flow();
  own();
}
// ───────── what happens in every step. The heavy loops are in tools/army.c (`army`) and, for browsers without WebAssembly, in soldiers/slow.js.
// Who stands in which cell: order, start, cnt, awc. crowd() does it in every step; call it yourself only after you moved many soldiers far.
function grid() {
  if (army) army.grid(nA);
  else slowGrid();
}
// The way to the hero from everywhere, at once (for a new round) …
function flow() {
  for (let k = 0; k < 5; k++) flowPart(k);
}
// … or in five parts, one in each step, so that no step is long
function flowPart(k) {
  if (army) army.flow(k, hero.x, hero.z);
  else if (k === 4) slowFlow();
}
function crowd(dt) {
  const hx = hero.x,
    hz = hero.z,
    live = hero.alive,
    pace = (live ? 1 : 0.4) * (1 + run * 0.0017),
    storm = (dir.storm = max(0, (dir.storm || 0) - dt)),
    kS = 1 - exp(-5 * dt),
    kT = 1 - exp(-9 * dt),
    kC = 1 - exp(-2 * dt);
  for (let t = 0; t < KIND.length; t++) lives[t] = life(t);
  moodSpeed[CHASE] = 1 + GAP_RUN.more * min(1, storm / 0.5); // night/director.js
  if (army) {
    army.walk(nA, dt, hx, hz, run, clk, pace, kS, kT, kC, winT >= 0 ? 1 : 0);
    army.grid(nA);
    army.press(nA, tick);
  } else {
    slowWalk(dt, hx, hz, pace, kS, kT, kC);
    slowGrid();
    slowPress(hx, hz);
  }
  // the hero in the crowd; who glides over their heads (weapons/makers.js) touches nobody
  let n = 0,
    met = 0;
  if (live && !(hero.y > 0.8)) {
    const dashing = hero.dash > 0,
      r = dashing ? 1.6 : 0.95;
    near(hx, hz, dashing ? 2.1 : 1.6, (i, dx, dz, d) => {
      if (st[i] === 2) return;
      if (d < r + rad[i] - 0.31 && py[i] < 1.4) {
        const f = (r - d) / (d + 0.01);
        px[i] += dx * f * 0.7;
        pz[i] += dz * f * 0.7;
        furrow(i, dx, dz, d, dashing); // weapons/weight.js
        if (d < r && dx * hero.vx + dz * hero.vz > 0) met++;
      } else if (dashing && py[i] < 1.4) furrow(i, dx, dz, d, true);
      // who kneels (night/flags.js) or lies on his back hurts nobody
      if (st[i] && d < 1.45 + rad[i] - 0.31 && py[i] < 1 && act[i] > -0.5 && low[i] < 0.3) n += ty[i] === 2 ? 3 : 1;
    });
  }
  hero.cont = n;
  if (hero.dash > 0) intoCrowd(met, dt); // weapons/dash.js
}
// Calls f(i, dx, dz, distance) for every soldier within r. f may break soldiers and may search again.
let listTop = 0;
const lI = inMemory(Int32Array, 'lI', 160000),
  lX = inMemory(Float32Array, 'lX', 160000),
  lZ = inMemory(Float32Array, 'lZ', 160000),
  lD = inMemory(Float32Array, 'lD', 160000);
function near(x, z, r, f) {
  if (!army) return slowNear(x, z, r, f);
  const a = listTop,
    b = army.near(a, x, z, r);
  if (a === b) return;
  listTop = b;
  try {
    for (let k = a; k < b; k++) if (!dead[lI[k]]) f(lI[k], lX[k], lZ[k], lD[k]);
  } finally {
    listTop = a;
  }
}
// the closest soldier who is awake, -1 when there is none within r
function closest(x, z, r) {
  if (army) return army.closest(x, z, r);
  let b = r * r,
    q = -1;
  for (let i = 0; i < nA; i++)
    if (st[i] && !dead[i]) {
      const d = (px[i] - x) ** 2 + (pz[i] - z) ** 2;
      if (d < b) {
        b = d;
        q = i;
      }
    }
  return q;
}
// ───────── who is next? For loops over the whole army that concern only some: the fast loops write a list of them, and the others cost nothing.
//   for (let i = nextOfKind(-1); i < nA; i = nextOfKind(i)) …   does the same as a loop over everybody that passes over plain soldiers.
const todo = inMemory(Int32Array, 'todo', MAXA),
  todoKinds = inMemory(Int32Array, 'todoKinds', MAXA);
let todoAt = 0,
  todoN = 0,
  kindsAt = 0,
  kindsN = 0,
  kindsNew = 0, // counts how often a soldier became another kind: then the list is made anew
  kindsSeen = 0;
// Everybody in a formation, or dazed, or a plain soldier who still holds his spear as he did in one. Inside this loop change nobody but i.
function nextDrilled(i) {
  if (i < 0) {
    todoAt = 0;
    if (army) todoN = army.listDrilled(0, nA, fm.byteOffset);
    else for (i = todoN = 0; i < nA; i++) if (fm[i] || daze[i] > 0 || (act[i] && !ty[i])) todo[todoN++] = i;
  }
  return todoAt < todoN ? todo[todoAt++] : nA;
}
// everybody in formation `id`; the same rule
function nextIn(id, i) {
  if (i < 0) {
    todoAt = 0;
    if (army) todoN = army.listOne(0, nA, fm.byteOffset, id);
    else for (i = todoN = 0; i < nA; i++) if (fm[i] === id) todo[todoN++] = i;
  }
  return todoAt < todoN ? todo[todoAt++] : nA;
}
// everybody who is not a plain soldier, asleep or awake; others may become one of them, or join the army, while the loop runs
function nextOfKind(i) {
  if (i < 0 || kindsSeen !== kindsNew) {
    kindsSeen = kindsNew;
    kindsAt = 0;
    if (army) kindsN = army.listKinds(i + 1, nA);
    else for (kindsN = 0, i++; i < nA; i++) if (ty[i]) todoKinds[kindsN++] = i;
  }
  return kindsAt < kindsN ? todoKinds[kindsAt++] : nA;
}
function rouse(i) {
  if (st[i]) return;
  st[i] = 1;
  hp[i] = max(hp[i], life(ty[i]));
  emit('woke', i);
}
