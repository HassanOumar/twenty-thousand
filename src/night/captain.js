// ───────── captains (docs/FIGHT.md, section 3): from the second minute one at a time leads the blocks round him and fights the hero himself
//   dir.captain        null, or { i, name, x, z, mode, open, cuts … }: i = his number, open = seconds he still stands open
//   callCaptain()      one steps out of a block near the hero
//   panic(x, z, r)     whoever stands there drops everything and runs for 5 seconds; a ring round them breaks them all
// He strikes three times: two quick ones, the third is slow. Right through one of them, or a strike just after the third: he is open for 2 seconds.
// Then a ring with embers, or four strikes, bring him down. Closed, he takes nothing.
// It is a duel: when they meet, the soldiers open a circle round the two, nobody else comes in and no flag fills, for 22 seconds at most.
// events: captain { at: 'comes' | 'duel' | 'open' | 'falls' | 'leaves', x, z, name, falls } · panic { x, z, n, sec }
const scared = col(new Float32Array(MAXA)); // seconds that he still runs in panic
const CUTS = [
    // the sign: how long it fills, how long and wide the blow is; then the rest after it
    { dur: 0.8, len: 5.2, hw: 1.15, rest: 0.4, hit: 'captain' },
    { dur: 0.76, len: 5.2, hw: 1.15, rest: 0.6, hit: 'captain' },
    { dur: 1.15, len: 7.4, hw: 1.7, rest: 1.7, hit: 'captain3' },
  ],
  DUEL = 7.5, // metres from the middle of the circle to its edge
  FALLS = 4, // strikes it takes while he is open
  NAMES = ['Captain Rong', 'Captain Shi', 'Captain Yan', 'Captain Gu', 'Captain Meng', 'Captain Tie'];
on('reset', () => Object.assign(dir, { captain: null, captainT: 108, captainN: 0 }));
on('travelled', () => Object.assign(dir, { captain: null, captainT: run + 40 }));
// ranks that lock their shields: only the two outer ones give way to a ring. Nothing holds against a ring with three embers, nor in a panic
const behindShields = (i) => {
  if (byRing > 3 || !fm[i]) return false;
  const f = drillAt[fm[i]];
  return !!f?.lock && hypot(ox[i], oz[i]) < 3.3;
};
function callCaptain() {
  if (dir.captain) return null;
  let b = null,
    bs = 1e9;
  for (const f of hosts()) {
    if (f.mode !== 1 || f.n < 60) continue;
    const q = abs(toHero(f) - 13) + (inView(f.x, f.z) ? 0 : 6);
    if (q < bs) {
      bs = q;
      b = f;
    }
  }
  if (!b) return null;
  // out of the front rank, on the side of the hero
  const d = toHero(b) + 0.01,
    i = add(within(b.x + ((hero.x - b.x) / d) * 5.8), within(b.z + ((hero.z - b.z) / d) * 5.8), 0, true);
  if (i < 0) return null;
  setKind(i, 11);
  mood[i] = STAND;
  const says = typeof voice === 'object' && voice.captain ? voice.captain() : { name: NAMES[dir.captainN % NAMES.length], falls: '' };
  const c = { i, id: who[i], name: says.name, falls: says.falls, x: px[i], z: pz[i], mode: 'walk', t: 0, n: 0, open: 0, cuts: 0 };
  c.look = atan2(hero.x - c.x, hero.z - c.z);
  dir.captain = c;
  dir.captainN++;
  dust(c.x, c.z, 14, 2);
  emit('captain', { at: 'comes', x: c.x, z: c.z, name: c.name, c });
  meet(11);
  return c;
}
function openHim(sec = 2) {
  const c = dir.captain;
  if (!c || c.open > 0) return;
  c.open = sec;
  c.mode = 'open';
  c.t = 0;
  c.sign = null; // the blow that he had begun is lost
  dust(c.x, c.z, 10, 2);
  emit('captain', { at: 'open', x: c.x, z: c.z, name: c.name, c });
}
// The circle: loose ones are pushed back to its edge, where they stand and look on; blocks take another field (underGiant in soldiers/host.js)
function stepDuel(c, d, dt) {
  const h = hero,
    q = c.duel;
  if (!q) {
    if (d > 9 || c.mode === 'leaves') return;
    c.duel = { x: (c.x + h.x) / 2, z: (c.z + h.z) / 2, t: 0 };
    dir.beatT = min(dir.beatT, 0.1);
    emit('captain', { at: 'duel', x: c.x, z: c.z, name: c.name, c });
    return;
  }
  q.t += dt;
  if (d > 17) return void (c.duel = null);
  const x = (c.x + h.x) / 2 - q.x,
    z = (c.z + h.z) / 2 - q.z,
    k = min(1, (2.4 * dt) / (hypot(x, z) + 0.01));
  q.x += x * k;
  q.z += z * k;
  near(q.x, q.z, DUEL, (i, dx, dz, l) => {
    if (i === c.i || st[i] !== 1 || fm[i] || dead[i] || ty[i] === 2) return;
    const v = min(6, (DUEL - l) * 3) * dt,
      X = px[i] + (dx / (l || 1)) * v,
      Z = pz[i] + (dz / (l || 1)) * v;
    if (solid[clampCell(X, Z)]) return;
    px[i] = X;
    pz[i] = Z;
  });
}
// A giant is coming: two at once are too much. He steps back among his men
function captainLeaves(c) {
  const i = c.i;
  dir.captain = null;
  dir.captainT = run + 30;
  setKind(i, 0);
  daze[i] = act[i] = 0;
  mood[i] = CHASE;
  if (hero.hat?.worn) hatBack('time');
  emit('captain', { at: 'leaves', x: c.x, z: c.z, name: c.name, c });
}
// seconds until the script calls the next giant
const giantDue = () => (dir.script || []).reduce((s, l) => (l[1] === 'giant' && l[0] >= dir.clock ? min(s, l[0] - dir.clock) : s), 99);
// a warm light goes with the lantern bearers, so that one finds them in the dark (the captain's own: look/fight.js)
on('lights', () => {
  let n = 0;
  if (kindN[1]) for (let i = 0; i < nA && n < 6; i++) if (ty[i] === 1 && st[i] === 1 && !dead[i] && inView(px[i], pz[i])) (n++, light(px[i], pz[i], 4, 2.4, 2.6, 1.1, 0.35, 0.4));
});
function captainFalls() {
  const c = dir.captain,
    i = c.i;
  dir.captain = null;
  dir.captainT = run + (lerp(46, 30, dir.press) + R() * 12) * (1 - 0.35 * dir.keen);
  daze[i] = 0;
  die(i, hero.ux * 9, hero.uz * 9, 7);
  save.add('foes.captains');
  emit('captain', { at: 'falls', x: c.x, z: c.z, name: c.name, falls: c.falls, c });
  panic(c.x, c.z, 17);
}
function panic(x, z, r) {
  let n = 0;
  const sec = 2.2;
  for (const f of hosts())
    if (hypot(f.x - x, f.z - z) < r) {
      f.lock = 0;
      leaveField(f);
      dissolve(f, 0);
    }
  near(x, z, r + 5, (i) => {
    if (st[i] !== 1 || (ty[i] !== 0 && ty[i] !== 2 && ty[i] !== 3)) return;
    fm[i] = 0;
    daze[i] = 0;
    scared[i] = sec + sd[i];
    mood[i] = FLEE;
    act[i] = 3;
    n++;
  });
  emit('panic', { x, z, n, sec });
}
function stepCaptain(dt) {
  // whoever runs in panic comes to himself again
  for (let i = 0; i < nA; i++)
    if (scared[i] > 0) {
      act[i] = 3;
      if ((scared[i] -= dt) > 0) continue;
      act[i] = 0;
      if (st[i] === 1 && !fm[i]) mood[i] = CHASE;
    }
  const c = dir.captain,
    giant = dir.main || giants.some((g) => g.alive);
  if (!c) {
    if (!giant) for (const f of drills) f.lock = 0;
    if (tick % 30 === 0 && run > dir.captainT && !giant && dir.giantT <= 0 && dir.wallT <= 0 && giantDue() > 40 && !still() && mayCome('captain')) callCaptain();
    return;
  }
  const i = (c.i = at[c.id]);
  if (!(i >= 0) || dead[i] || ty[i] !== 11) return void ((dir.captain = null), (dir.captainT = run + 40));
  // his own blocks: the three nearest
  if (tick % 20 === 0 && !arenaNow())
    hosts()
      .sort((a, b) => hypot(a.x - c.x, a.z - c.z) - hypot(b.x - c.x, b.z - c.z))
      .forEach((f, k) => (f.lock = k < 3 && f.mode < 2 && hypot(f.x - c.x, f.z - c.z) < 24 ? 1 : 0));
  const h = hero,
    dx = h.x - px[i],
    dz = h.z - pz[i],
    d = hypot(dx, dz) + 0.001;
  if (giant && !(c.open > 0) && giants.some((g) => g.alive && g.t < 50)) return captainLeaves(c);
  let v = 0;
  c.x = px[i];
  c.z = pz[i];
  c.t += dt;
  stepDuel(c, d, dt);
  mood[i] = STAND;
  hp[i] = life(11);
  if (c.open > 0) {
    daze[i] = max(daze[i], 0.1);
    act[i] = 0;
    if ((c.open -= dt) <= 0) {
      daze[i] = 0;
      c.mode = 'walk';
      c.n = c.t = 0;
    }
  } else if (c.mode === 'cut') {
    const q = CUTS[c.n];
    act[i] = min(1, c.t / q.dur);
    if (c.t >= q.dur) {
      c.mode = 'rest';
      c.t = 0;
    }
  } else if (c.mode === 'rest') {
    act[i] = 1 + 0.5 * clamp((c.t - 0.14) * 6, 0, 1); // the blade lies where it struck, then he lifts it again (soldiers/figure-paint.js)
    if (c.t > CUTS[c.n].rest + (c.hit ? 1.1 : 0)) {
      c.hit = 0;
      c.n = (c.n + 1) % 3;
      c.mode = 'walk';
      c.t = 0;
    }
  } else {
    act[i] = 0;
    c.look = swing(c.look, atan2(dx, dz), 7 * dt);
    // while they breathe he waits a few steps off, and in front of a giant too
    if ((giant || dir.backT > 0) && d > 6) v = d > 11 ? 3 : 0;
    else if (d > CUTS[c.n].len - 1.6) v = d > 14 ? 5.4 : 4.3;
    else if (c.t > 0.18 && h.alive && !still()) begins(c);
  }
  vx[i] += (sin(c.look) * v - vx[i]) * min(1, dt * 8);
  vz[i] += (cos(c.look) * v - vz[i]) * min(1, dt * 8);
  ux[i] = sin(c.look);
  uz[i] = cos(c.look);
  // two men do not stand in one place
  if (d < APART && h.alive && h.dash <= 0) {
    const s = min(APART - d, 7 * dt) / d,
      X = px[i] - dx * s,
      Z = pz[i] - dz * s;
    if (!solid[clampCell(X, Z)]) ((px[i] = X), (pz[i] = Z));
    if (dx * h.vx + dz * h.vz < 0) ((h.x = clamp(h.x + dx * s * 0.6, 1.5 - HALF, HALF - 1.5)), (h.z = clamp(h.z + dz * s * 0.6, 1.5 - HALF, HALF - 1.5)));
  }
}
const APART = 1.8; // metres
function begins(c) {
  const q = CUTS[c.n],
    n = c.n;
  c.mode = 'cut';
  c.t = 0;
  c.look = atan2(hero.x - c.x, hero.z - c.z);
  const sign = blowSoon({
    x: c.x,
    z: c.z,
    a: c.look,
    len: q.len,
    hw: q.hw,
    dur: q.dur,
    by: 'captain',
    f(o) {
      if (dir.captain !== c || c.sign !== sign) return;
      snd.boom(n > 1 ? 3 : 1.6, c.x);
      dust(c.x + sin(o.a) * 3, c.z + cos(o.a) * 3, n > 1 ? 14 : 6, 2);
      vx[c.i] += sin(o.a) * 6;
      vz[c.i] += cos(o.a) * 6;
      if (!inRed(o)) return;
      const [dmg, m] = HEAVY[q.hit];
      // whoever was hit gets up first: he waits for him, as it belongs to a duel
      if (heavy(dmg * (hero.hat?.worn ? 1.4 : 1), c.x, c.z, m, struckBy(c, 'captain'))) c.hit = 1; // with the master's hat on his head he strikes harder
    },
  });
  c.sign = sign;
}
on('through', ({ by: b }) => b?.what && b.what === dir.captain && openHim(2.4));
// a blow with the brush: closed he takes it with his blade
function cutHim(n) {
  const c = dir.captain;
  if (!c) return;
  if (!(c.open > 0)) {
    if (c.mode === 'rest' && c.n === 2) openHim();
    else {
      for (let k = 0; k < 8; k++) part(c.x, 1.7, c.z, rr(-4, 4), rr(1, 5), rr(-4, 4), 0.25, 0.07, 0, 1, 9, 6, 5, 3);
      return;
    }
  }
  c.cuts += n;
  fl[c.i] = 1;
  if (c.cuts >= FALLS) captainFalls();
}
{
  const f = (s) => {
    const c = dir.captain;
    if (!c || !s.inside(c.x, c.z, 0.8)) return false;
    cutHim(s.heavy ? 2 : 1);
    return true;
  };
  f.at = (h, reach, look) => {
    const c = dir.captain,
      d = c && hypot(c.x - h.x, c.z - h.z);
    if (c && d < reach + 0.8) look(c.x - h.x, c.z - h.z, max(d, 0.3));
  };
  struck.push(f);
}
on('ringblast', (b) => {
  const c = dir.captain;
  if (!c || b.soft || !inRing(b.poly, c.x, c.z)) return;
  if (b.ember > 2 || (b.ember && c.open > 0)) captainFalls();
  else if (c.open > 0) cutHim(2);
  else cutHim(0); // closed: it glances off his blade
});
