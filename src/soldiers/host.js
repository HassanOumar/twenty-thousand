// ───────── the host: the mass of the army. It stands round the hero in blocks like the pieces on a board, with lanes between them that are
// wide enough to run through and to draw in. In the beat they come a field nearer; one after the other runs straight across, and at the
// great moments a whole wall of them gets up and comes.
//   raise(n)      sleeping blocks near the hero get up       theWall({ n })   a whole side of the field comes at once
//   stepBack(7, 6)   everybody 6 m back for 7 seconds, kneeling      Why a block stands, and when it charges: night/flags.js
const FIELD = 12.2, // metres from one field of the board to the next: a block of 14 by 14 and a lane of four metres
  SIDE = 14,
  OFF = 1.7; // so far off the middle of its field a crowd may stand
let fields = new Map(), // the field [ix, iz] as a number → the block that has it
  fieldOk = new Map(); // can a block stand there at all?
const fieldNo = (ix, iz) => (ix + 50) * 200 + iz + 50,
  fieldAt = (x) => floor(x / FIELD),
  middle = (k) => (k + 0.5) * FIELD,
  // where in its field a crowd stands: nowhere in a row with the others. The lanes between them bend, and are wider here and narrower there
  askew = (ix, iz) => {
    const a = sin(ix * 127.1 + iz * 311.7 + dir.askew) * 43758.5,
      b = sin(ix * 269.5 + iz * 183.3 + dir.askew) * 43758.5;
    return [middle(ix) + (a - floor(a) - 0.5) * 2 * OFF, middle(iz) + (b - floor(b) - 0.5) * 2 * OFF];
  };
function canStand(ix, iz) {
  if (place.flooded?.(middle(ix), middle(iz))) return false; // under water just now (the tide)
  const no = fieldNo(ix, iz);
  let ok = fieldOk.get(no);
  if (ok !== undefined) return ok;
  const [x, z] = askew(ix, iz);
  let bad = 0;
  for (let a = -4; a <= 4; a += 2) for (let b = -4; b <= 4; b += 2) if (solid[clampCell(x + a, z + b)]) bad++;
  ok = abs(x) < HALF - 4.6 && abs(z) < HALF - 4.6 && bad < 2;
  fieldOk.set(no, ok);
  return ok;
}
on('reset', () => {
  fields = new Map();
  fieldOk = new Map();
  Object.assign(dir, { askew: R() * 99, mass: 0, awake: 0, coming: 0, back: 0, backT: 0, beatT: 3, wallT: 0, stormT: 7, stormSide: null });
});
on('travelled', () => {
  fields = new Map();
  fieldOk = new Map();
});
// how near the blocks stand to the hero
// `grip`: how much nearer they have come because flags were let fill or because the hero only ran away (night/danger.js)
const clearing = () => max(7.4, (dir.main ? 8.4 : max(9, 12 - run * 0.012)) - dir.grip) + dir.back;
// a giant needs its feet free: no block stands under it, and in its first seconds the stage round it is wider
const underGiant = (x, z) =>
  (dir.captain?.duel && hypot(dir.captain.duel.x - x, dir.captain.duel.z - z) < DUEL + 5.4) || // and the captain fights alone (night/captain.js)
  giants.some((g) => g.alive && (g.arena ? hypot(g.arena.x - x, g.arena.z - z) < g.arena.r + 4.2 : hypot(g.x - x, g.z - z) < g.r * 0.7 + (g.t < 6 ? 9 : 5)));
// The stage of a giant (g.arena, giants/fight.js): the blocks stand round it with locked shields and leave the inside free.
// quiet: in his first phase nobody charges through it, but whoever only keeps away from him has them on his back after 40 seconds
function arenaNow() {
  const g = giants.find((g) => g.alive && g.arena);
  if (!g || (!dir.main && g.t > 50)) return null; // a small one who still stands after 50 seconds has no stage any more: the night goes on round him
  return Object.assign(g.arena, { quiet: (g.phase ?? 1) < 2 && g.t < 40 });
}
function stepBack(sec, by = 6) {
  dir.backT = min(sec, 10); // a breath is never longer
  dir.backBy = by;
}
function takeField(f, ix, iz) {
  leaveField(f);
  f.no = fieldNo(ix, iz);
  [f.gx, f.gz] = askew(ix, iz);
  fields.set(f.no, f);
}
function leaveField(f) {
  if (f.no !== undefined && fields.get(f.no) === f) fields.delete(f.no);
  f.no = undefined;
}
// the free field that costs least: near to the block, near to (x, z), not too near to the hero
function findField(f, x, z, own = 1, reach = 6) {
  const ix = fieldAt(x),
    iz = fieldAt(z),
    clear = clearing();
  let b = null,
    bs = 1e9;
  for (let a = -reach; a <= reach; a++)
    for (let c = -reach; c <= reach; c++) {
      const X = ix + a,
        Z = iz + c;
      if (fields.has(fieldNo(X, Z)) || !canStand(X, Z)) continue;
      const [mx, mz] = askew(X, Z),
        h = hypot(mx - hero.x, mz - hero.z);
      if (h < clear || underGiant(mx, mz)) continue;
      const q = hypot(mx - x, mz - z) + hypot(mx - f.x, mz - f.z) * 0.6 * own;
      if (q < bs) {
        bs = q;
        b = [X, Z];
      }
    }
  if (b) takeField(f, b[0], b[1]);
  return !!b;
}
DRILL.host = {
  make(f) {
    f.a = 0;
    f.look ??= 0;
    f.top = 8;
    f.far ??= 0;
  },
  // 0 wakes, turns its head and stamps   1 goes to its field and stands   2 is part of a wall that runs   3 its flag is full: it stamps, then runs across
  step(f, dt) {
    const d = toHero(f);
    if (f.mode !== 2 && !(f.mode === 3 && f.mt > BRACE)) f.look = swing(f.look, atan2(hero.x - f.x, hero.z - f.z), (f.mode ? 2.2 : 3.4) * dt);
    if (f.mode === 0) {
      if (f.wave && f.mt > 1.8) stampOf(f, dt);
      if (f.mt > f.wait) {
        if (f.wave) go(f, 2);
        else {
          if (f.no === undefined) findField(f, f.x, f.z);
          go(f, 1);
        }
      }
    } else if (f.mode === 1) {
      if (f.no === undefined && !f.fed && tick % 20 === f.id % 20) findField(f, f.x, f.z);
      if (f.no !== undefined || f.fed) {
        const dx = f.gx - f.x,
          dz = f.gz - f.z,
          l = hypot(dx, dz);
        if (f.idle > 0) f.idle -= dt;
        else if (l > 0.05) {
          const v = min(l * 5, d > viewR() + 6 ? 6 : f.haste > 0 ? 4.8 : 3.6) * dir.quick,
            w = (f.bend || 0) * min(1, l / 6), // in a bend: straight ahead only at the end
            c = cos(w),
            s = sin(w);
          f.x += ((dx * c + dz * s) / l) * v * dt;
          f.z += ((dz * c - dx * s) / l) * v * dt;
          f.ph += v * dt * 3;
        } else f.haste = 0;
      }
    } else if (f.mode === 2) {
      f.v += (STORM * dir.quick - f.v) * min(1, dt * 6);
      f.x += f.wx * f.v * dt;
      f.z += f.wz * f.v * dt;
      // into its column, so that the lanes of the whole wall run straight through
      if (f.wx) f.z += clamp(f.lane - f.z, -2.6 * dt, 2.6 * dt);
      else f.x += clamp(f.lane - f.x, -2.6 * dt, 2.6 * dt);
      f.ph += dt * 15;
      f.far -= f.v * dt;
      f.look = swing(f.look, atan2(f.wx, f.wz), 4 * dt);
      if (f.far <= 0) {
        f.v = f.wave = 0;
        findField(f, f.x, f.z, 0);
        go(f, 1);
      }
    } else {
      if (f.mt < BRACE) stampOf(f, dt);
      else {
        f.v += (RUNS * dir.quick - f.v) * min(1, dt * 6);
        const dx = f.gx - f.x,
          dz = f.gz - f.z,
          l = hypot(dx, dz);
        f.x += (dx / (l + 0.01)) * min(f.v, l * 5) * dt;
        f.z += (dz / (l + 0.01)) * min(f.v, l * 5) * dt;
        f.look = swing(f.look, atan2(dx, dz), 5 * dt);
        f.ph += dt * 16;
        if (l < 0.3 || f.mt > 7) stayOn(f);
      }
    }
    f.x = clamp(f.x, 4 - HALF, HALF - 4);
    f.z = clamp(f.z, 4 - HALF, HALF - 4);
    // whoever is left of a block that runs already runs on: a full red sign never lies
    if (f.mode === 3 ? f.n < 0.14 * f.n0 || f.n < 9 : f.n < f.n0 * 0.36 || f.n < 14) {
      leaveField(f);
      dissolve(f, 0.7);
    }
  },
};
// They have run across. As long as the hunt needs men they do not gather again on the other side, they turn round and stay on him; otherwise some of them do
function stayOn(f) {
  f.v = 0;
  go(f, 1);
  const lack = dir.want - dir.loose;
  if (lack > f.n * 0.6) return void dissolve(f, 0);
  const part = clamp(0.25 + lack / 300, 0.15, 0.6);
  for (let i = nextIn(f.id, -1); i < nA; i = nextIn(f.id, i))
    if (ty[i] === 0 && i !== f.bearer && (sd[i] * 331) % 1 < part) {
      pullOut(i);
      mood[i] = CHASE;
    }
}
on('dissolve', (f) => f.kind === 'host' && leaveField(f));
// the last block of a lane is broken before it came: its red goes out
on('dissolve', (f) => {
  if (f.kind !== 'host' || !f.wx && !f.wz || !omens.some((o) => o.wall === f.lane)) return;
  if (inLane(f.lane, f)) return;
  omens = omens.filter((o) => o.wall !== f.lane);
});
// left, right, left, right on the spot; the ground smokes
function stampOf(f, dt) {
  const was = floor(f.ph / PI);
  f.ph += dt * 11;
  if (floor(f.ph / PI) !== was && toHero(f) < viewR() + 6)
    for (let k = 0; k < 2; k++) puff(f.x + rr(-4, 4), 0.2, f.z + rr(-4, 4), 0, 0.5, 0, 0.7, 0.7, 0.45, 0.4, 0.36, 0.22);
}
// The square of the sleepers becomes a heap: round, with dents and tongues, thick in its middle and thin at its edge, longer than wide. No two are alike.
// huddle(n) → place(i, u, v): soldier i, who stood at u, v (-1 to 1) in the square of n soldiers, gets his place in it
function huddle(n) {
  const k = 4.6 * sqrt(max(0.4, n / 196)),
    [p1, p2, p3] = [R() * TAU, R() * TAU, R() * TAU],
    long = rr(0.86, 1.16);
  return (i, u, v) => {
    u = clamp(u, -1, 1);
    v = clamp(v, -1, 1);
    const X = u * sqrt(1 - (v * v) / 2),
      Z = v * sqrt(1 - (u * u) / 2),
      a = atan2(X, Z),
      r = k * Math.pow(hypot(X, Z), 1.12) * (1 + 0.15 * sin(2 * a + p1) + 0.12 * sin(3 * a + p2) + 0.07 * sin(5 * a + p3)) * (R() < 0.06 ? rr(1.05, 1.25) : 1);
    ox[i] = clamp(sin(a) * r * long + rr(-0.34, 0.34), -5.6, 5.6);
    oz[i] = clamp((cos(a) * r) / long + rr(-0.34, 0.34), -5.6, 5.6);
  };
}
// a sleeping block gets up and becomes a crowd of the host
function hostOf(who, o = {}) {
  if (who.length < 14) return (who.forEach(free), null);
  let x = 0,
    z = 0;
  for (const i of who) {
    x += px[i] / who.length;
    z += pz[i] / who.length;
  }
  const f = muster('host', who, null, { x, z, a: 0, r: 5.4, wait: 1.3, ...o });
  if (!f) return (who.forEach(free), null);
  let near0 = 1e9;
  for (const i of who) near0 = min(near0, hypot(px[i] - hero.x, pz[i] - hero.z));
  const put = huddle(who.length);
  for (const i of who) {
    put(i, (px[i] - x) / 5, (pz[i] - z) / 5);
    // from the side of the hero they lift their heads one after the other
    aw[i] = -0.1 * max(0, hypot(px[i] - hero.x, pz[i] - hero.z) - near0);
  }
  return f;
}
// n blocks get up, the sleeping ones nearest to a circle of `want` metres; when nobody sleeps any more, new ones come in over the edge
function raise(n = 1, want = clearing() + 4, mix) {
  let done = 0;
  for (let k = 0; k < n; k++) {
    const p = pickSquad(want, 60, viewR() + 14);
    if (p) {
      p.s.n = 0;
      mix?.(p.who);
      hostOf(p.who);
      done += p.who.length;
    } else {
      const who = arrive(SIDE * SIDE);
      if (who.length < 40) return done;
      const s = rows(SIDE, Math.ceil(who.length / SIDE), 0.62, 0.62),
        f = muster('host', who, s, { r: 5.4, wait: 0.5 });
      if (f) {
        f.haste = 1;
        const put = huddle(who.length);
        for (const i of who) put(i, ox[i] / 4.3, oz[i] / 4.6);
      }
      done += who.length;
    }
  }
  return done;
}
// ── a whole side of the field gets up: first the heads turn, then they stamp, then they run, and the lanes stay straight
// the side of the picture on which a place lies, as a direction to run
const toSide = (x, z) => (abs(x - hero.x) > abs(z - hero.z) ? [Math.sign(x - hero.x), 0] : [0, Math.sign(z - hero.z)]);
const STORM = 9.6, // metres a second
  // does somebody still run, or is about to, in this lane?
  inLane = (l, but) => drills.some((g) => g !== but && !g.gone && g.kind === 'host' && g.lane === l && (g.wave || g.mode === 2));
function theWall(o = {}) {
  const n = (o.n || 1500) * sqrt(dir.more),
    see = viewR(),
    sides = [
      [0, 1, 1.25],
      [0, -1, 0.7],
      [1, 0, 1],
      [-1, 0, 1],
    ];
  let best = null,
    bs = -1;
  for (const [wx, wz, w] of sides) {
    if ((o.not && !o.to && o.not[0] === wx && o.not[1] === wz) || (o.to && (o.to[0] !== wx || o.to[1] !== wz))) continue;
    // they come from the other side of where they run to
    const part = [];
    let sum = 0;
    const look = (q, s) => {
      const f = -((s.x - hero.x) * wx + (s.z - hero.z) * wz),
        side = abs((s.x - hero.x) * wz) + abs((s.z - hero.z) * wx);
      if (f > 7 && f < 62 && side < see * 0.95) {
        part.push([f + side * 0.3, q, s, f]);
        sum += s.n;
      }
    };
    for (const s of squads) if (s.n > 40 && !place.flooded?.(s.x, s.z)) look(0, s);
    for (const f of drills) if (f.kind === 'host' && f.mode === 1 && !f.gone) look(1, f);
    const q = min(sum, n) * w * (0.9 + R() * 0.2);
    if (q > bs) {
      bs = q;
      best = { wx, wz, part };
    }
  }
  if (!best || bs < 300) return raise(5);
  best.part.sort((a, b) => a[0] - b[0]);
  let m = 0,
    first = 1e9;
  const list = [];
  for (const p of best.part) {
    if (m >= n) break;
    list.push(p);
    m += p[2].n;
    first = min(first, p[3]);
  }
  // they start to run exactly on a bar line of the music, which has announced them until then
  const WAIT = o.wait || beatIn(4.6, 16),
    far = max(first, 9) + 11;
  let columns = new Set();
  for (const [, awake, s, f] of list) {
    const lane = middle(fieldAt(best.wx ? s.z : s.x)),
      late = min(1.6, (f - first) * 0.045),
      o1 = { wave: 1, wx: best.wx, wz: best.wz, lane, far, wait: WAIT - late };
    columns.add(lane);
    if (awake) {
      leaveField(s);
      Object.assign(s, o1, { mode: 0, mt: 0, v: 0, fill: 0, flag: 0, wait: WAIT });
    } else {
      s.n = 0;
      // from the front to the back they lift their heads
      setT('wall', late + R() * 0.15, () => state === 'play' && hostOf(sleepersOf(s), o1));
    }
  }
  // who stands on the other side makes room
  setT('wall', WAIT - 0.3, () => {
    for (const f of drills)
      if (f.kind === 'host' && f.mode === 1 && !f.gone && !f.wave && (f.x - hero.x) * best.wx + (f.z - hero.z) * best.wz > -7) {
        leaveField(f);
        Object.assign(f, { fill: 0, wx: best.wx, wz: best.wz, far: 11, lane: middle(fieldAt(best.wx ? f.z : f.x)), v: 0 });
        go(f, 2);
      }
  });
  // the lanes they will run along, as red as the lane of a giant: this is the hardest blow of all (night/omens.js)
  const from = first + 4,
    side = best.wx ? hero.z : hero.x;
  const wave = () => drills.filter((f) => f.kind === 'host' && f.wave && !f.gone && f.wx === best.wx && f.wz === best.wz),
    RED = 2.4;
  let broken = false;
  setT('wall', max(0, WAIT - RED), () => {
    if (state !== 'play') return;
    // who has been broken since then is replaced from farther behind: what was announced comes. Only if nobody is left at all the hero has really stopped it
    let there = wave().reduce((s, f) => s + f.n, 0);
    if (there < m * 0.6) {
      const more = [];
      for (const s of squads) {
        const f = -((s.x - hero.x) * best.wx + (s.z - hero.z) * best.wz),
          off = abs((s.x - hero.x) * best.wz) + abs((s.z - hero.z) * best.wx);
        if (s.n > 40 && f > 11 && f < 62 && off < see && !place.flooded?.(s.x, s.z)) more.push([f + off * 0.5, s]);
      }
      more.sort((a, b) => a[0] - b[0]);
      for (const [f, s] of more) {
        if (there > m * 0.8) break;
        const lane = middle(fieldAt(best.wx ? s.z : s.x));
        there += s.n;
        s.n = 0;
        columns.add(lane);
        hostOf(sleepersOf(s), { wave: 1, wx: best.wx, wz: best.wz, lane, far: f + 11, wait: RED });
      }
    }
    if (there < 200) {
      broken = true;
      dir.wallT = 0;
      emit('hordebroken', e);
      for (let k = 0; k < 10; k++) dropJade(hero.x + rr(-3, 3), hero.z + rr(-3, 3), 8, rr(-3, 3), rr(-3, 3));
      return;
    }
    const lanes = new Set(wave().map((f) => f.lane));
    for (const l of columns) {
      if (abs(l - side) > 17 || !lanes.has(l)) continue;
      const x = best.wx ? hero.x - best.wx * from : l,
        z = best.wx ? l : hero.z - best.wz * from;
      omen({ x, z, a: atan2(best.wx, best.wz), len: from + 14, hw: 4, dur: RED + 0.15 + max(0, from - 4) / (STORM - 0.4), run: 1, flood: true, wall: l, until: () => inLane(l) });
    }
  });
  dir.wallT = WAIT + 4;
  const e = { x: hero.x - best.wx * (first + 6), z: hero.z - best.wz * (first + 6), n: m, wait: WAIT, side: [best.wx, best.wz] };
  emit('horde', e);
  setT('wall', WAIT, () => state === 'play' && !broken && emit('hordewake', e));
  return [best.wx, best.wz];
}

// ── what leads them, called in every step
// A great ring has emptied the ground round him: the others do not wait for him, they close the gap at once, in quick beats, and the next flag goes up
on('ringblast', (b) => {
  if (b.soft || b.n < 150 || state !== 'play') return;
  dir.hurry = run + 7;
  dir.beatT = min(dir.beatT, 1.6);
  dir.flagAt = min(dir.flagAt, run + 9);
});
on('reset', () => (dir.hurry = 0));
const MASS = [
  [0, 0],
  [12, 200],
  [20, 500],
  [45, 1000],
  [80, 1700],
  [140, 2500],
  [310, 4000],
  [900, 5000],
];
function countAwake() {
  const w = viewR(),
    up = w * 0.72,
    down = w * 0.5;
  let n = 0;
  for (let i = 0; i < nA; i++) {
    if (!st[i]) continue;
    const z = pz[i] - hero.z;
    if (abs(px[i] - hero.x) < w && z > -up && z < down) n++;
  }
  dir.awake = n;
}
function stepHost(dt) {
  const n = dir.night;
  if (dir.backT > 0) {
    dir.backT -= dt;
    dir.back += (dir.backBy - dir.back) * min(1, dt * 2);
    // a breath for the hero too, but only up to half: more than that he has to earn
    if (hero.alive && !hero.cont && !dir.main && hero.hp < hero.max * 0.5) hero.hp = min(hero.max, hero.hp + dt * 1.5);
  } else dir.back += -dir.back * min(1, dt * 1.2);
  dir.wallT -= dt;
  // the side that is about to run stamps on the spot: dust along its front rank says where they come from
  if (dir.wallT > 3 && tick % 6 === 0)
    for (const f of drills)
      if (f.kind === 'host' && f.wave && !f.gone && f.n > 20 && f.mode === 0 && toHero(f) < 45) {
        const w = rr(-3.4, 3.4);
        dust(f.x + f.wx * 3.6 + f.wz * w, f.z + f.wz * 3.6 + f.wx * w, 4, 2.2);
      }
  const calm = dir.backT > 0 || still(),
    peak = clamp(run / 300, 0, 1);
  if (tick % 30 === 0) {
    countAwake();
    dir.mass = curve(n.mass || MASS, dir.clock) * dir.more;
    let there = dir.awake;
    // who is still on the way counts too
    for (const f of drills) if (f.kind === 'host' && toHero(f) > viewR() * 0.9 && toHero(f) < viewR() + 16) there += f.n * 0.6;
    // and there are always some near him: that is what he came for
    const close = hosts().filter((f) => toHero(f) < 20).length;
    if (!calm && run > 14 && close < 3 + peak * 2 && there < dir.mass * 1.2) raise(1, clearing() + 3);
    else if (!calm && there < dir.mass - 90) raise(there < dir.mass * 0.6 ? 2 : 1, there < dir.mass * 0.5 ? clearing() + 3 : viewR() * 0.75);
  }
  // the board: everybody who stands, one field nearer, all in the same beat
  if ((dir.beatT -= dt * dir.quick * (1 + 0.4 * dir.keen)) <= 0) {
    dir.beatT = run < dir.hurry ? 1.1 : dir.main ? 2.1 : lerp(4.4, 2.8, peak);
    const clear = clearing(),
      list = drills.filter(
        (f) =>
          f.kind === 'host' &&
          f.mode === 1 &&
          !f.gone &&
          f.no !== undefined &&
          (!f.fill || toHero(f) > 14 || underGiant(f.gx, f.gz) || place.flooded?.(f.gx, f.gz)) &&
          hypot(f.gx - f.x, f.gz - f.z) < 1,
      );
    let m = 0,
      nearer = 0;
    list.sort((a, b) => toHero(a) - toHero(b));
    for (const f of list) {
      const d = hypot(f.gx - hero.x, f.gz - hero.z);
      if (underGiant(f.gx, f.gz) || place.flooded?.(f.gx, f.gz)) {
        dropFlag(f);
        if (findField(f, f.x, f.z)) f.haste = 1;
        m++;
        continue;
      }
      if (d < clear && !calm) continue; // the hero has come to them: they hold their ground
      const ix = fieldAt(f.gx),
        iz = fieldAt(f.gz);
      let b = null,
        bs = calm && d < clear ? -1e9 : 1.5;
      for (let a = -1; a <= 1; a++)
        for (let c = -1; c <= 1; c++) {
          if (!a && !c) continue;
          if (fields.has(fieldNo(ix + a, iz + c)) || !canStand(ix + a, iz + c)) continue;
          const [mx, mz] = askew(ix + a, iz + c),
            e = hypot(mx - hero.x, mz - hero.z);
          if ((e < clear && !(calm && e > d)) || underGiant(mx, mz)) continue;
          const q = calm && d < clear ? e - d : d - e - (a && c ? 2 : 0);
          if (q > bs) {
            bs = q;
            b = [ix + a, iz + c];
          }
        }
      if (!b) continue;
      // arrows in ink: these come nearer, they do not charge
      if (nearer < 3 && toHero(f) < 24 && inView(f.x, f.z) && !calm) {
        nearer++;
        const [x, z] = askew(b[0], b[1]);
        omen({ x: f.x, z: f.z, a: atan2(x - f.x, z - f.z), len: hypot(x - f.x, z - f.z) + 4, hw: 3.4, dur: 2.2, soft: true });
      }
      if (f.fill || run < dir.hurry) f.haste = 1; // its flag is up: it follows him
      f.idle = f.haste ? 0 : R() * dir.beatT * 0.7; // not all at once: one sets out, then another
      f.bend = rr(-0.75, 0.75);
      takeField(f, b[0], b[1]);
      m++;
    }
    if (m) emit('tramp', { n: m });
  }
  // the last fight is the storm: as soon as the giant stands, a wall comes from another side again and again
  if (dir.main && !calm && !arenaNow()?.quiet && (dir.stormT -= dt * (1 - dir.stress * 0.5) * (1 + 0.5 * dir.keen)) <= 0 && !swinging() && !inBlows()) {
    dir.stormT = 21;
    const seat = dir.boss?.K.sits && hypot(dir.boss.x - hero.x, dir.boss.z - hero.z) > 46 ? toSide(dir.boss.x, dir.boss.z) : null, // back to him who does not come
      side = theWall({ n: 1700, not: dir.stormSide, to: seat });
    dir.stormSide = Array.isArray(side) ? side : null;
  }
}
// soldiers out of the front of the nearest block: they step out into the open, where one sees them
function stepOut(n) {
  let b = null,
    bs = 26;
  for (const f of drills) {
    if (f.kind !== 'host' || f.gone || f.mode !== 1 || f.n < n * 1.15 + 14) continue;
    const d = toHero(f);
    if (d < bs && d > 7) {
      bs = d;
      b = f;
    }
  }
  if (!b) return null;
  const who = [];
  for (let i = 0; i < nA; i++) if (fm[i] === b.id && ty[i] === 0 && !dead[i]) who.push(i);
  if (who.length < n) return null;
  who.sort((p, q) => hypot(px[p] - hero.x, pz[p] - hero.z) - hypot(px[q] - hero.x, pz[q] - hero.z));
  who.length = n;
  who.forEach(pullOut);
  return who;
}
// he leaves his block, and the block does not count him as lost
function pullOut(i) {
  const f = drillAt[fm[i]];
  if (f?.kind === 'host') f.n0--;
  fm[i] = 0;
}
