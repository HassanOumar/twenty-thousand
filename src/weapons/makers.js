// ───────── the firework makers one can play. A maker is data, and a few functions that change the rules a little.
//   name, says (one sentence), does (what is different, short), first (his own weapon: { key: 1 }; he starts with it unless the player brings another)
//   trait: what he does by nature, as a name for the list of who broke how many
//   speed; dashT, dashV (seconds and speed of a dash), rest (seconds until a dash is back), dashes (more of them), hp, reach (× length of the line)
//   reset(), step(dt)      every step, after the hero has moved
//   ring(b), up(b)         a ring of his own has closed / has gone up (weapons/ring.js)
//   steer(ix, iz, dt)      during a dash
//   hand(weapon)           where a weapon fires from: { x, z }
const PLAIN = { speed: 8.3, dashT: 0.18, dashV: 31, rest: 1.5, dashes: 0, hp: 100, reach: 1, first: { rockets: 1 }, trait: '' };
const makers = {};
let maker = PLAIN;
function pickMaker(id) {
  maker = makers[id] || makers.apprentice;
}
on('chosenight', (n) => pickMaker(n.maker));
on(
  'reset',
  (title) => {
    line.hang = false;
    line.own = false;
    twin = null;
    hero.y = 0;
    drum.n = 0;
    drum.pulse = 0;
    if (title) return;
    lv = pack(); // weapons/upgrades.js
    hero.max = hero.hp = maker.hp + shop.adds('health');
    hero.charges = dashes();
    maker.reset?.();
    own();
  },
  -45,
);
on('step', (dt) => (state === 'play' || state === 'dead') && maker.step?.(dt), -8);

// ── the apprentice: nothing special, learns fast
makers.apprentice = {
  ...PLAIN,
  id: 'apprentice',
  name: 'The apprentice',
  says: 'Still learning from the old master.',
  does: ['Starts with Rockets', 'Every ring fires a few more rockets', 'The easiest to play'],
  trait: 'Extra rockets',
  up: (b) => volley(b.cx, b.cz, min(5, 1 + floor(b.kills / 60)), 14),
};

// ── the drummer: a ring that closes on the beat counts more, and one on-beat ring after another counts more and more
const drum = { n: 0, pulse: 0 };
const beatLong = () => 60 / music.bpm;
// how far we are from the nearest strong beat, in seconds
const offBeat = () => {
  const to = beatIn(0, 4) / max(0.05, slow);
  return min(to, abs(beatLong() - to));
};
makers.drummer = {
  ...PLAIN,
  id: 'drummer',
  name: 'The drummer',
  says: 'Hears the battle as music.',
  does: ['Starts with the War gong', 'A ring closed on the beat of the music is bigger', 'A dash on the beat is free'],
  first: { gong: 1 },
  speed: 8,
  hp: 120,
  ring(b) {
    if (offBeat() > 0.12) {
      drum.n = 0;
      return;
    }
    drum.n = min(5, drum.n + 1);
    b.beat = drum.n;
    b.poly = widen(b.poly, 0.5 + 0.35 * drum.n);
    b.R += 0.6 + 0.42 * drum.n;
    b.mul *= 1 + 0.2 * drum.n;
    b.pig = 'gold';
    ring3(hero.x, hero.z, 3 + drum.n, 0.4, pigment('gold'), 0.6);
    snd.gong(0.5 + 0.1 * drum.n);
    say(drum.n < 2 ? 'On the beat' : 'On the beat, ' + drum.n + ' in a row');
    emit('onbeat', { n: drum.n });
  },
  step(dt) {
    drum.pulse = max(0, drum.pulse - dt * 3.5);
  },
};
on('beat', (b) => {
  if (!b.strong || maker.id !== 'drummer' || !hero.alive || state !== 'play') return;
  drum.pulse = 1; // the painter lets the ground under him breathe with it
  ring3(hero.x, hero.z, 1.5 + 0.15 * drum.n, 0.26, pigment('gold'), 0.35);
});
on('dash', () => {
  if (maker.id !== 'drummer' || offBeat() > 0.12) return;
  hero.charges = min(dashes(), hero.charges + 1);
  ring3(hero.x, hero.z, 2.2, 0.25, pigment('gold'), 0.5);
});

// ── the kite flyer: a dash is a long glide over the heads, one can steer; the line hangs in the air: nobody wipes it, but nobody fears it either
makers.flyer = {
  ...PLAIN,
  id: 'flyer',
  name: 'The kite flyer',
  says: 'Is hardly ever on the ground.',
  does: ['Starts with the Bomb kite', 'Your dash flies over their heads', 'Nobody can sweep your line away'],
  first: { kite: 1 },
  speed: 8.6,
  hp: 85,
  dashT: 0.72,
  dashV: 15,
  rest: 1.9,
  reset() {
    line.hang = true;
  },
  steer(ix, iz, dt) {
    const k = 1 - exp(-5.5 * dt);
    if (!ix && !iz) return;
    hero.vx += (ix * 15 - hero.vx) * k;
    hero.vz += (iz * 15 - hero.vz) * k;
    hero.ux = ix;
    hero.uz = iz;
  },
  step(dt) {
    const h = hero,
      q = h.dash > 0 ? 1 - h.dash / maker.dashT : 1,
      was = h.y;
    h.y = h.dash > 0 ? 2.5 * min(1, q * 5, (1 - q) * 4) : max(0, was - dt * 14);
    // the gust of his landing makes room
    if (was > 0 && h.y === 0) {
      zone(h.x, h.z, 2.8, 5 * hot, 10, 6);
      ring3(h.x, h.z, 2.8, 0.28, pigment('indigo'), 0.4);
    }
  },
};

// ── the twins: two of them, one mirrors the other. There is one line, with a twin at each end: a ring closes when they meet, or when one crosses it.
// The mirror stands between them (its place is `twin.ax`); it is pulled along when they are too far apart.
let twin = null;
const WIDE = () => clamp(cam.D * 0.21, 6.5, 10); // how far each of them can go from the mirror
makers.twins = {
  ...PLAIN,
  id: 'twins',
  name: 'The twins',
  says: 'Where one goes left, the other goes right.',
  does: ['You move two people at once', 'Run apart and meet again: the ring closes', 'A hit on one hurts both'],
  first: { rockets: 1 },
  trait: 'Firecrackers',
  reset() {
    const h = hero;
    h.x += 1.2;
    twin = { x: h.x - 2.4, z: h.z, px: h.x - 2.4, pz: h.z, vx: 0, vz: 0, ux: 0, uz: 1, ph: 0, ax: h.x - 1.2, cont: 0, side: 1 };
    line.own = true;
    line.pts = [];
    line.mid = 0;
  },
  hand: (k) => ((twin.turn = !twin.turn) ? hero : twin),
  step(dt) {
    const h = hero,
      t = twin,
      w = WIDE();
    if (!t || !h.alive) return;
    t.px = t.x;
    t.pz = t.z;
    if (h.x - t.ax > w) t.ax = h.x - w;
    if (h.x - t.ax < -w) t.ax = h.x + w;
    // the mirror comes slowly to where they stand, so that nobody has to go back far to meet
    t.ax += clamp(h.x - t.ax, -1, 1) * 0.35 * dt;
    t.x = inside(2 * t.ax - h.x);
    t.z = h.z;
    outOf(t);
    t.vx = (t.x - t.px) / dt;
    t.vz = (t.z - t.pz) / dt;
    const v = hypot(t.vx, t.vz);
    if (v > 60) t.vx = t.vz = 0;
    if (v > 0.5 && v < 60) {
      t.ux += (t.vx / v - t.ux) * 0.3;
      t.uz += (t.vz / v - t.uz) * 0.3;
    }
    t.ph += min(v, 30) * dt * 1.75;
    // free soldiers who are nearer to her than to him go for her (the crowd itself only knows the way to him)
    near(t.x, t.z, 13, (i, dx, dz, d) => {
      if (st[i] !== 1 || fm[i] || mood[i] !== CHASE || py[i] > 0.1 || aw[i] < 0.9 || d < 0.6 || d > hypot(px[i] - h.x, pz[i] - h.z) - 1) return;
      const v = sp[i] * (1 + run * 0.0017);
      vx[i] += ((-dx / d) * v - vx[i]) * 0.22;
      vz[i] += ((-dz / d) * v - vz[i]) * 0.22;
    });
    // the crowd round her
    let n = 0;
    near(t.x, t.z, 1.6, (i, dx, dz, d) => {
      if (st[i] === 2) return;
      if (d < 0.95 + rad[i] - 0.31 && py[i] < 1.4) {
        const f = ((0.95 - d) / (d + 0.01)) * 0.7;
        px[i] += dx * f;
        pz[i] += dz * f;
        if (h.dash > 0) {
          vx[i] += (dx / d) * 9;
          vz[i] += (dz / d) * 9;
          vy[i] = rr(3, 6);
          if (!st[i]) rouse(i);
        }
      }
      if (st[i] && d < 1.45 && py[i] < 1) n++;
    });
    t.cont = n;
    if (n && h.inv <= 0 && h.dash <= 0) hitHero(min(n, 9) * dt * (1.6 + run * 0.009), 'crowd');
    if (stepOf('dash') && h.dash > 0) by('dash', () => cut(t.px, t.pz, t.x, t.z, 1.3, 26 * hot, 9, 6));
    // both of them drop firecrackers as they run; the bangs grow with the night
    for (const o of [h, t]) {
      o.trail = (o.trail || 0) + min(1, hypot(o.x - o.px, o.z - o.pz));
      if (o.trail < 2.1) continue;
      o.trail = 0;
      by('maker', () => fuse(0.45 + R() * 0.15, o.x + rr(-0.7, 0.7), o.z + rr(-0.7, 0.7), 1.2 + 0.05 * min(12, level), 42 * hot, 6, o === h ? 'gold' : 'indigo', 2));
    }
    twinLine();
  },
};
// pushes a walker out of walls and pillars
function outOf(o) {
  for (const b of boxes) {
    const dx = o.x - b[0],
      dz = o.z - b[1],
      q = b[2] + 0.6,
      w = b[3] + 0.6;
    if (abs(dx) < q && abs(dz) < w) {
      if (q - abs(dx) < w - abs(dz)) o.x = b[0] + (dx < 0 ? -q : q);
      else o.z = b[1] + (dz < 0 ? -w : w);
    }
  }
  for (const b of pillars) {
    const dx = o.x - b[0],
      dz = o.z - b[1],
      d = hypot(dx, dz) + 0.001,
      q = b[2] + 0.6;
    if (d < q) {
      o.x = b[0] + (dx / d) * q;
      o.z = b[1] + (dz / d) * q;
    }
  }
}
// The line of the twins is one chain: she is at its start, he at its end. It grows at both ends, and what is oldest (in the middle, line.mid) goes first.
function twinLine() {
  const p = line.pts;
  if (!p.length) {
    p.push([twin.x, twin.z, 0, 0], [hero.x, hero.z, 1, hypot(twin.x - hero.x, twin.z - hero.z)]);
    line.mid = 1;
    return;
  }
  growEnd(hero, true);
  growEnd(twin, false);
  // they meet: everything between them is one ring
  const q = line.pts,
    n = q.length;
  if (n > 14 && hypot(hero.x - twin.x, hero.z - twin.z) < 1.3 && q[n - 1][3] - q[0][3] > 9 && whole(q, 0, n - 1)) {
    if (makeRing(q.map((a) => [a[0], a[1]]), { by: 'twins' })) line.pts = [];
  }
}
// no gap between the points a and b?
function whole(p, a, b) {
  for (let i = a + 1; i <= b; i++) if (!p[i][2] && hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) > 1.6) return false;
  return true;
}
function growEnd(o, atEnd) {
  const p = line.pts,
    n = p.length;
  if (!n) return; // his end has just closed a ring with all of it
  const e = atEnd ? p[n - 1] : p[0],
    d = hypot(o.x - e[0], o.z - e[1]);
  if (d < STEP || place.noPowder?.(o)) return; // where powder does not hold there will be a gap
  const far = d > 1.6;
  if (!far && n > 14) {
    // does this end touch the chain? (the same rule as in layLine)
    const rx = o.x + ((o.x - e[0]) / d) * 0.45,
      rz = o.z + ((o.z - e[1]) / d) * 0.45;
    for (let j = 0; j < n; j++) {
      const k = atEnd ? j : n - 1 - j,
        a = p[k];
      if (abs(e[3] - a[3]) < 7) break;
      if ((a[0] - rx) ** 2 + (a[1] - rz) ** 2 > 0.72) continue;
      const from = atEnd ? k : 0,
        to = atEnd ? n - 1 : k;
      if (!whole(p, from, to) || !makeRing(p.slice(from, to + 1).map((q) => [q[0], q[1]]), { by: 'twins' })) continue;
      // the closed part is gone; the rest goes on from here
      if (atEnd) {
        p.length = k + 1;
        line.mid = min(line.mid, k);
      } else {
        p.splice(0, k);
        p[0][2] = 0;
        line.mid = max(1, line.mid - k);
      }
      break;
    }
  }
  if (atEnd) {
    const l = p[p.length - 1];
    p.push([o.x, o.z, far ? 0 : 1, l[3] + hypot(o.x - l[0], o.z - l[1])]);
  } else {
    const l = p[0];
    l[2] = far ? 0 : 1;
    p.unshift([o.x, o.z, 0, l[3] - hypot(o.x - l[0], o.z - l[1])]);
    line.mid++;
  }
  // too long: the oldest powder, in the middle, goes
  while (p.length > 4 && p[p.length - 1][3] - p[0][3] > line.max * 1.25 && line.mid > 0 && line.mid < p.length - 1) {
    p[line.mid + 1][2] = 0;
    p.splice(line.mid, 1);
    if (R() < 0.5) line.mid--;
    line.mid = clamp(line.mid, 1, p.length - 2);
    // what is left of the middle keeps its measure from both ends
    const cutAt = line.mid,
      gap = p[cutAt + 1][3] - p[cutAt][3];
    if (gap > 0.5) for (let k = 0; k <= cutAt; k++) p[k][3] += gap;
  }
}

// ── the dragon dancer: the line is a long paper dragon that burns. It grows with every hundred that are broken
makers.dancer = {
  ...PLAIN,
  id: 'dancer',
  name: 'The dragon dancer',
  says: 'Carries a paper dragon that has woken up.',
  does: ['Your line is a dragon that burns soldiers', 'It grows with every soldier you break', 'It is short at first'],
  not: ['long', 'burn'],
  trait: 'The dragon line',
  speed: 8.9,
  hp: 110,
  dragon: true,
  reset() {
    line.max = 34;
    dragons.push((maker.body = { own: true, x: hero.x, z: hero.z, a: 0, path: [], seg: 0 }));
  },
  step() {
    line.max = min(110, 34 + 0.5 * sqrt(kills));
    by('maker', () => burnLine(1 + level * 0.28, 0.6));
    const b = maker.body;
    if (!dragons.includes(b)) dragons.push(b);
    if (!hero.alive) return (b.seg = 0);
    // the painter wants a point every third entry: head first
    const p = line.pts,
      n = min(76, floor(p.length / 1.9));
    b.path.length = 0;
    let k = 0;
    for (; k < n; k++) {
      const q = k ? p[max(0, p.length - 1 - floor(k * 1.9))] : [hero.x + hero.ux * 1.1, hero.z + hero.uz * 1.1],
        f = k ? p[max(0, p.length - 1 - floor(k * 1.9) + 2)] || [hero.x, hero.z] : [hero.x + hero.ux * 2, hero.z + hero.uz * 2];
      if (k > 1 && !p[max(0, p.length - 1 - floor(k * 1.9))][2]) break;
      b.path[k * 3] = [q[0], 1.15 + 0.35 * sin(k * 0.55 - clk * 5), q[1], atan2(f[1] - q[1], f[0] - q[0])];
    }
    b.seg = k;
  },
};
maker = makers.apprentice;
