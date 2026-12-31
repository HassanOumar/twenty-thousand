// ───────── the flags (docs/READING.md): nobody stands and waits without a sign. One soldier carries the flag in the middle of each block.
// When the block has taken its place near the hero its flag fills with red from the bottom, 8 to 12 seconds; when it is full they stamp,
// lower their spears and run across the hero's ground. One flag is full after the other, so there is always a choice which block to ring first.
//   f.flag    0 to 1, how full     f.fill    seconds it takes, 0 = it does not fill     f.bearer    who carries it, -1 = nobody
//   f.point   where it points      f.phase   wake march flag stamp run kneel up wall
//   events    flagup f (begins to fill) · flagfull f · sally f (they run) · flagfall { x, z, ring }
// Whoever has no room at the front kneels: harmless, and free to be ringed.
const BRACE = 1.05; // seconds between the full flag and the charge
const FLAGS = [
  // [second of the script, seconds from one full flag to the next]
  [0, 5],
  [45, 3.4],
  [140, 2],
  [260, 1.2],
];
on('reset', () => Object.assign(dir, { flagAt: 15, hush: 0 }));
// Formations that wait before they strike show it with the same flag: how full it is
const WAITS = {
  archers: (f) => (f.mode ? 1 : toHero(f) < 17 ? f.mt / (f.wait || 1.6) : 0),
  wedge: (f) => (f.mode === 1 ? f.mt / 1.55 : f.mode === 2 ? 1 : 0),
  jaws: (f) => (f.mode ? 1 : f.mt / 3.9),
};
// … and those that last for a while begin with a full flag, which empties until they end
const LASTS = {
  noose: (f) => (f.mode > 1 ? 0 : (f.R - f.min + max(0, 4 - f.t) * 1.25) / ((f.wide0 ??= f.R) - f.min + 5)),
  mill: (f) => 1 - f.t / 40,
  spiral: (f) => 1 - f.t / (f.last || 38),
};
const hosts = () => drills.filter((f) => f.kind === 'host' && !f.gone);
// it stands on its field
const settled = (f) => f.mode === 1 && f.no !== undefined && hypot(f.gx - f.x, f.gz - f.z) < 0.4;
function dropFlag(f) {
  f.fill = f.flag = 0;
}
// the soldier nearest to the middle of the block; if he falls the next one takes the flag
function findBearer(f) {
  const b = f.bearer;
  if (b >= 0 && b < nA && fm[b] === f.id && !dead[b] && ox[b] === f.bx && oz[b] === f.bz) return;
  let q = -1,
    s = 1e9;
  for (let i = nextIn(f.id, -1); i < nA; i = nextIn(f.id, i)) {
    if (dead[i] || ty[i] === 2) continue;
    const d = ox[i] * ox[i] + oz[i] * oz[i];
    if (d < s) {
      s = d;
      q = i;
    }
  }
  f.bearer = q;
  if (q >= 0) {
    f.bx = ox[q];
    f.bz = oz[q];
  }
}
// the distance of a point from the way from (a, b) to (c, d)
const offLine = (x, z, a, b, c, d) => {
  const ux = c - a,
    uz = d - b,
    t = clamp(((x - a) * ux + (z - b) * uz) / (ux * ux + uz * uz + 0.01), 0, 1);
  return hypot(x - a - ux * t, z - b - uz * t);
};
// past the hero to a free field on the other side, with nobody in the way
function wayAcross(f, list) {
  const ix = fieldAt(hero.x * 2 - f.x),
    iz = fieldAt(hero.z * 2 - f.z);
  let b = null,
    bs = 5;
  for (let a = -1; a <= 1; a++)
    for (let c = -1; c <= 1; c++) {
      if (fields.has(fieldNo(ix + a, iz + c)) || !canStand(ix + a, iz + c)) continue;
      const [x, z] = askew(ix + a, iz + c),
        off = offLine(hero.x, hero.z, f.x, f.z, x, z);
      if (off > bs || hypot(x - hero.x, z - hero.z) < 7 || underGiant(x, z)) continue;
      if (list.some((g) => g !== f && offLine(g.x, g.z, f.x, f.z, x, z) < 8.4)) continue;
      bs = off;
      b = [ix + a, iz + c];
    }
  return b;
}
// The flag is full. If there is no free way across they run at the hero as far as there is room: a full flag never waits.
// how far a block can run straight at the hero before it meets another one
function openWay(f, list) {
  const dx = hero.x - f.x,
    dz = hero.z - f.z,
    d = hypot(dx, dz) + 0.01;
  let l = min(d + 9, 34);
  for (const g of list) {
    const t = ((g.x - f.x) * dx + (g.z - f.z) * dz) / d;
    if (g !== f && t > 0 && t < l + 9 && abs((g.x - f.x) * dz - (g.z - f.z) * dx) / d < 8.4) l = min(l, t - 9);
  }
  return l;
}
const RUNS = 8.6; // metres a second: faster than the hero walks
function charge(f, list) {
  const d = toHero(f) + 0.01;
  if (d > 27) return dropFlag(f);
  const to = wayAcross(f, list);
  // in the first minute one comes at a time: the next not before the last has gone by
  if (run - dir.ranAt < (run < 60 ? 6 : dir.main ? 2.5 : 0.7)) return void (f.flag = 0.95);
  // a giant swings: they hold until it is over (night/danger.js)
  if (swinging()) return void (f.flag = 0.95);
  // no free place left for him: they hold for a moment
  if (!wayOut({ x: f.x, z: f.z, a: atan2(hero.x - f.x, hero.z - f.z), len: d + 6, hw: 4, dur: 1.3 + d / 9 })) return void (f.flag = 0.95);
  if (to) takeField(f, to[0], to[1]);
  else {
    const dx = hero.x - f.x,
      dz = hero.z - f.z,
      l = max(5, openWay(f, list));
    leaveField(f);
    f.gx = clamp(f.x + (dx / d) * l, 5 - HALF, HALF - 5);
    f.gz = clamp(f.z + (dz / d) * l, 5 - HALF, HALF - 5);
  }
  f.flag = 1;
  f.fill = f.v = f.sent = 0;
  f.ran = dir.ranAt = run;
  go(f, 3);
  // red, because a charge hurts; full in the moment when the front rank reaches the hero
  const len = hypot(f.gx - f.x, f.gz - f.z);
  f.road = blowSoon({ x: f.x, z: f.z, a: atan2(f.gx - f.x, f.gz - f.z), len: len + 4, hw: 4, dur: BRACE + 0.2 + max(0, min(d, len) - 4) / (RUNS - 0.4), run: 1, by: 'charge', until: () => !f.gone && f.mode === 3 });
  emit('flagfull', f);
}
// whose flag goes up next: near, in the picture, not the same one twice, and from another side than those that are filling
function nextFlag(list, far = 19) {
  const up = list.filter((f) => f.fill);
  let b = null,
    bs = 1e9;
  for (const f of list) {
    const d = toHero(f);
    if (f.fill || f.lock || f.n < 50 || d > far || f.mode !== 1 || f.no === undefined || hypot(f.gx - f.x, f.gz - f.z) > 6 || !inView(f.x, f.z)) continue;
    const across = wayAcross(f, list);
    if (!across && openWay(f, list) < 12) continue; // no room to run: another one takes the flag
    let q = d + (run - (f.ran || -99) < 14 ? 12 : 0) + (across ? 0 : 7);
    for (const g of up) q += 7 * max(0, cos(atan2(f.x - hero.x, f.z - hero.z) - atan2(g.x - hero.x, g.z - hero.z)));
    if (q < bs) {
      bs = q;
      b = f;
    }
  }
  return b;
}
// one more crowd comes, now: the nearest raises its flag, and it fills in `sec` seconds. false = none is there that could run
function rush(sec = 5) {
  const f = dir.backT > 0 || still() || tired() ? null : nextFlag(hosts(), 26);
  if (!f) return false;
  f.fill = sec;
  f.flag = 0.001;
  emit('flagup', f);
  return true;
}
function stepFlags(dt) {
  dir.hush -= dt;
  const calm = dir.backT > 0 || dir.hush > 0 || arenaNow()?.quiet || dir.captain?.duel?.t < 22 || still() || tired(),
    list = hosts();
  for (const f of list) {
    if (f.bearer === undefined || tick % 6 === f.id % 6) findBearer(f);
    f.point = f.look;
    if (f.mode === 0) {
      f.phase = f.wave ? 'wall' : 'wake';
      f.flag = f.wave ? min(1, f.mt / f.wait) : 0;
    } else if (f.mode === 1) {
      if (f.fill) {
        // in a breath they lower it again
        f.flag += calm ? -dt / 1.2 : dt / f.fill;
        // the hero has left: nobody runs at an empty place. The flag goes down, and one that is nearer takes its turn, as full as this one was
        if (tick % 20 === f.id % 20 && !calm && toHero(f) > 25) {
          const { fill, flag } = f,
            g = nextFlag(list, 15);
          dropFlag(f);
          f.ran = run - 6;
          if (g) Object.assign(g, { fill, flag: min(flag, 0.6) }), emit('flagup', g);
          else dir.flagAt = min(dir.flagAt, run + 8.1);
          continue;
        }
        if (f.flag <= 0) dropFlag(f);
        else if (f.flag >= 1) charge(f, list);
      } else f.flag = max(0, (f.flag || 0) - dt * 1.6);
      // kneeling they are harmless. If the hero stands in the middle of them for longer than a moment, they get up
      f.close = clamp(f.close + (toHero(f) < 5.4 ? dt : -dt), 0, 3);
      if (f.mode === 1) f.phase = f.fill ? 'flag' : settled(f) ? (f.close > 0.4 ? 'up' : 'kneel') : 'march';
      if (f.phase === 'march' && f.no !== undefined) f.point = atan2(f.gx - f.x, f.gz - f.z);
    } else {
      f.flag = 1;
      f.phase = f.mode === 3 && f.mt < BRACE ? 'stamp' : 'run';
      if (f.mode === 3 && !f.sent && f.mt >= BRACE) {
        f.sent = 1;
        emit('sally', f);
      }
    }
  }
  for (const f of drills) {
    if (LASTS[f.kind] && !f.gone) {
      if (f.bearer === undefined || tick % 6 === f.id % 6) findBearer(f);
      f.flag = clamp(LASTS[f.kind](f), 0, 1);
      f.point = f.a;
      f.phase = 'last';
    }
    if (!WAITS[f.kind] || f.gone) continue;
    if (f.bearer === undefined || tick % 6 === f.id % 6) findBearer(f);
    f.flag = clamp(WAITS[f.kind](f), 0, 1);
    f.point = f.a;
    f.phase = f.flag >= 1 ? 'run' : f.flag > 0 ? 'flag' : 'march';
  }
  if (calm || (dir.wallT > 0 && !dir.main)) return void (dir.flagAt = max(dir.flagAt, run + 8.5));
  if (dir.flagAt - run > 12) return;
  if (tick % 10) return;
  const f = nextFlag(list);
  if (!f) return void (dir.flagAt = max(dir.flagAt, run + 8));
  // the longer nothing has touched the hero, the faster they fill, and then two come from two sides, 0.8 s apart
  const T = clamp(dir.flagAt - run, 6, 9) * (1 - 0.4 * dir.press),
    bar = beatIn(T, 16);
  f.fill = bar <= 12 ? bar : T;
  f.flag = 0.001;
  dir.flagAt = run + f.fill + (dir.main ? 2.6 : curve(dir.night.flags || FLAGS, dir.clock)) * (1 + dir.stress * 0.5) * (1 - 0.45 * dir.press) * (1 - 0.6 * dir.keen) * lerp(1.3, 0.55, dir.push) * (1 + 0.5 * dir.mercy);
  emit('flagup', f);
  // from two sides, and at somebody who plays well from three
  const hot = run > 48 && dir.mercy < 0.5 ? dir.press + dir.push * 0.6 + dir.keen * 0.8 : 0;
  for (let k = 1; k < 3 && hot > [0, 0.7, 1.3][k]; k++) {
    const g = nextFlag(list);
    if (!g) return;
    g.fill = f.fill + 0.8 * k;
    g.flag = 0.001;
    emit('flagup', g);
  }
}
on('ring', (b) => {
  for (const f of drills) if (f.bearer >= 0 && inRing(b.poly, f.x, f.z)) f.rung = run;
});
// broken before they could run: the red goes out at once, and one sees and hears that it was the hero who did it
on('dissolve', (f) => {
  const k = f.road ? omens.indexOf(f.road) : -1;
  if (k < 0) return;
  const { x, z, a, len } = omens.splice(k, 1)[0];
  for (let q = 0; q < 12; q++) puff(x + sin(a) * len * (q / 12) + rr(-2, 2), 0.2, z + cos(a) * len * (q / 12) + rr(-2, 2), 0, 1.2, 0, 0.9, 0.7, 0.9, 0.86, 0.78, 0.35);
  emit('roadout', { x, z, a, len });
});
on('dissolve', (f) => {
  if (!(f.bearer >= 0) || state !== 'play') return;
  const ring = run - (f.rung ?? -9) < 3;
  emit('flagfall', { x: f.x, z: f.z, ring, point: f.point });
  if (ring) for (let k = 0; k < 4; k++) dropJade(f.x + rr(-1, 1), f.z + rr(-1, 1), 8, rr(-3, 3), rr(-3, 3));
});
// the flag itself is drawn in look/states.js
