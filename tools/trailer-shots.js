// What the trailer shows, shot by shot. How a shot is written: trailer-kit.js. 120 beats a minute, so every half second is a beat; all cuts lie on one.
//   0 to 8 one flame · 8 to 16 the army · 16 to 22 the first ring · 22 to 32 the fight · 32 to 44 the giants · 44 to 46 silence, the colours are gone
//   46 to 54 everything · 54 black · 56 the title
(() => {
  const { shot, K, sm, dark, grey, edge, vivid, at } = FILM,
    ring = (cx, cz, r, n = 40, a0 = 0, wob = 0.08, turn = 1) =>
      Array.from({ length: n + 3 }, (_, k) => {
        const a = a0 + turn * (k / n) * TAU,
          q = r * (1 + wob * sin(a * 2 + 1) + wob * 0.6 * sin(a * 3 + 2));
        return [cx + cos(a) * q, cz + sin(a) * q];
      }),
    flame = (x, y, z, k = 1) => {
      for (let n = 0; n < 2; n++)
        part(
          x + rr(-0.03, 0.03) * k,
          y,
          z + rr(-0.03, 0.03) * k,
          rr(-0.1, 0.1),
          rr(0.5, 1.2) * k,
          rr(-0.1, 0.1),
          rr(0.25, 0.5),
          rr(0.1, 0.2) * k,
          6,
          0.5,
          -1,
          4.2,
          1.7,
          0.35,
        );
      if (R() < 0.25) part(x, y + 0.1, z, rr(-0.6, 0.6), rr(0.8, 2), rr(-0.6, 0.6), rr(0.4, 0.9), 0.035, 0, 1, 1, 7, 3, 0.7);
    },
    // the tip of his brush burns
    torch = (k) => {
      const b = brushTip();
      flame(b.x, b.y, b.z, k);
    },
    list = [];
  FILM.cue = (t, what, size = 1, x = 0) => list.push({ t, what, size, x });
  FILM.cues = () => [...FILM.shots.map((s) => ({ t: s.from, what: 'cut', size: 0.3, x: 0, shot: s.name })), ...list].sort((a, b) => a.t - b.t);
  const cue = FILM.cue;

  // ───── one flame
  shot('flame', 0, 4, {
    place: 'pit',
    run: 150,
    quiet: true,
    big: 1.15,
    up(S) {
      S.put(24.4, 24.4);
      S.clear(24.4, 24.4, 3.4);
      S.wait(0.6);
    },
    tick(S, t) {
      if (t > 0.3) torch(0.55);
    },
    cam: (t, S) => ({
      ...K(
        t,
        [
          [0, { D: 5.2, p: 0.16 }],
          [4, { D: 6.6, p: 0.2 }],
        ],
        false,
      ),
      x: 24.6,
      y: 1.25,
      z: 24.4,
      yaw: 0.16,
      far: 30,
    }),
    over(g, t) {
      const b = brushTip(),
        [x, y] = at(b.x, b.y + 0.1, b.z);
      dark(x, y, 70 * sm(0.3, 0.6, t) + 900 * sm(1, 3.4, t), 1);
      if (t < 0.3) ((g.fillStyle = '#050409'), g.fillRect(0, 0, 1920, 1080));
    },
    words: [{ from: 1.6, to: 4, text: 'One fuse.', x: 430, y: 600, size: 120, back: 0 }],
  });
  cue(0, 'drum', 0.4);
  shot('widens', 4, 8, {
    place: 'pit',
    run: 150,
    quiet: true,
    big: 1.3,
    up(S) {
      S.put(24.4, 24.4);
      S.clear(24.4, 24.4, 3);
      S.wait(0.6);
    },
    tick(S, t) {
      torch(1);
      crowdLook.eyes.set([hero.x, hero.z, 0, sm(1.9, 2.3, S.t) + sm(2.6, 3.4, S.t)]);
    },
    cam: (t) => ({
      ...K(t, [
        [0, { D: 13, p: 0.42 }],
        [4, { D: 34, p: 0.55 }],
      ]),
      x: 24.4,
      y: 1,
      z: 24.4,
      yaw: 0.1,
      far: 60,
    }),
    over(g, t) {
      const [x, y] = at(hero.x, 1, hero.z);
      dark(x, y, 300 + 1500 * sm(0, 3.6, t), 1 - 0.55 * sm(2.5, 4, t));
    },
  });
  cue(4, 'drum', 0.5);
  cue(6, 'drum', 0.4);
  // ───── the army
  shot('army', 8, 12, {
    place: 'pit',
    run: 135,
    quiet: true,
    big: 2.2,
    up(S) {
      S.put(24.4, 24.4);
      S.clear(24.4, 24.4, 3);
      crowdLook.eyes.set([hero.x, hero.z, 0, 2]);
      S.wait(0.6);
    },
    tick(S, t) {
      torch(1.8);
      crowdLook.eyes.set([hero.x, hero.z, 0, 2]);
      if (!S.did && t > 0.9) S.did = bodyWave('order', hero.x, hero.z) || 1;
    },
    cam: (t) => ({
      ...K(t, [
        [0, { D: 40, p: 0.5, z: 22 }],
        [4, { D: 92, p: 0.4, z: 2 }],
      ]),
      x: 16,
      y: 1,
      yaw: 0.32,
      far: 110,
    }),
    words: [{ from: 0.7, to: 4, text: 'Twenty thousand soldiers.', y: 960, size: 118 }],
  });
  shot('faces', 12, 14, {
    place: 'pit',
    run: 128,
    quiet: true,
    up(S) {
      S.put(26, 28);
      S.clear(26, 22, 15);
      S.wait(0.2);
      S.fill(520, (k) => [26 + ((k % 26) - 12.5) * 0.95 + rr(-0.05, 0.05), 21 - floor(k / 26) * 0.95], false);
      S.wait(0.3);
      S.put(27, 32);
      S.wait(0.1);
    },
    tick(S, t) {
      crowdLook.eyes.set([eye[0], eye[2], 0, sm(0.1, 0.35, t) + sm(0.5, 1.1, t)]);
      if (!S.did && t > 1.1) S.did = bodyWave('order', 26, 24) || 1;
      if (t > 0) glow.push({ x: eye[0], z: eye[2] - 2, R: 11, H: 5, c: [1.5, 0.75, 0.3], t: 0, life: 0.05, flat: 1 });
    },
    cam: (t) => ({ x: 25 + t * 0.7, y: 1.3, z: 20.9, D: 4.4 - t * 0.35, p: 0.04, yaw: 0.2 - t * 0.12, far: 70, fov: 0.55 }),
  });
  shot('march', 14, 16, {
    place: 'pit',
    run: 118,
    big: 1.35,
    up(S) {
      S.put(26, 32, 0, -1);
      S.clear(26, 14, 26);
      S.wait(0.2);
      S.fill(1700, (k) => [26 + ((k % 50) - 24.5) * 0.85 + rr(-0.2, 0.2), 21 - floor(k / 50) * 0.9 + rr(-0.2, 0.2)]);
      near(26, 10, 26, (i) => st[i] === 1 && R() < 0.05 && setKind(i, 1));
      S.wait(0.3);
    },
    tick(S) {
      torch(0.8);
      S.clear(hero.x, hero.z, 1.6);
    },
    cam: (t) => ({
      ...K(t, [
        [0, { D: 13, p: 0.24, y: 2.4 }],
        [2, { D: 9.5, p: 0.12, y: 1.9 }],
      ]),
      x: hero.x - 0.8,
      z: hero.z - 2,
      yaw: 0.24 - t * 0.06,
      far: 80,
    }),
  });
  // ───── the first ring
  shot('runs', 16, 18, {
    place: 'pit',
    run: 128,
    big: 1.4,
    up(S) {
      S.put(20, 26);
      S.wait(1);
      S.runs(
        [
          [22, 30],
          [8, 26],
          [0, 16],
          [-2, 2],
          [6, -10],
          [18, -14],
        ],
        11,
      );
      S.wait(0.8);
      S.clear(hero.x, hero.z, 16);
      S.wait(1 / 30);
      S.fill(700, S.around(hero.x, hero.z, 4.5, 17));
    },
    tick(S) {
      S.clear(hero.x, hero.z, 1.9);
      torch(0.8);
    },
    cam: (t) => ({ x: hero.x + hero.ux * 1.5, y: 1.2, z: hero.z + hero.uz * 1.5, D: 14, p: 0.38, yaw: 0.9 - t * 0.2, far: 60 }),
  });
  cue(19.5, 'stop', 0.6);
  cue(20, 'ring', 0.9);

  // ───── the fight
  const strikes = (S, t, times) => {
    if (S.nth === undefined) S.nth = 0;
    if (S.nth < times.length && t >= times[S.nth]) if (strike() || t > times[S.nth] + 0.12) S.nth++;
  };
  shot('strikes', 22, 24, {
    place: 'river',
    run: 30,
    big: 1.3,
    up(S) {
      lv.brush = 3;
      own();
      S.put(2, 9, 0.3, -1);
      S.wait(1);
      S.clear(hero.x, hero.z, 18);
      S.wait(0.1);
      S.fill(620, S.around(hero.x, hero.z, 2.6, 13, 3.0, 1.9));
      FILM.go = [0.12, -1];
      hero.ux = 0;
      hero.uz = -1;
      S.nth = 0;
      Object.assign(hero, { blow: null, blowN: 0, blowGap: 9 });
    },
    tick(S, t) {
      hero.inv = 9;
      strikes(S, t, [0.32, 0.8, 1.22]);
    },
    warp: (t) => (t > 1.6 ? 0.35 : 1),
    cam: (t) => ({
      ...K(t, [
        [0, { D: 13, p: 0.34, yaw: 0.65 }],
        [2, { D: 11, p: 0.3, yaw: 0.3 }],
      ]),
      x: hero.x,
      y: 1.3,
      z: hero.z - 1.5,
      far: 60,
    }),
  });
  cue(22.5, 'blow', 0.5);
  cue(23, 'blow', 0.6);
  cue(23.5, 'blow', 0.9);

  shot('dash', 25, 26, {
    place: 'pit',
    face: 'rain',
    run: 116,
    big: 1.8,
    signs: true,
    up(S) {
      storm.next = 1e9;
      S.put(4, 26, 0.7, 0.6);
      S.G = S.giant('walker', 4, 6, 1.1, 8);
      S.G.tinted = 100;
      S.stand(S.G, 4, 5);
      S.clear(4, 24, 9, (i) => st[i] === 2);
      S.put(4, 24, 1, 0.3);
      omens.length = 0;
      S.blow(S.G, 'fist', 1.1);
      S.wait(0.55);
    },
    tick(S, t) {
      hero.charges = 1;
      if (t > 0.36 && !S.did) {
        S.did = 1;
        FILM.go = [0.95, 0.3];
        hero.inv = 0;
        dash();
      } else if (t < 0.36) hero.inv = 9;
    },
    warp: (t) => (t > 0.38 && t < 0.62 ? 0.4 : 1),
    cam: (t) => ({ x: 7, y: 7, z: 17, D: 36, p: 0.24, yaw: 0.4 + t * 0.06, far: 70 }),
  });
  cue(25.5, 'blow', 0.8, 0);
  shot('broom', 26, 27, {
    place: 'wall',
    run: 20,
    big: 1.6,
    brush: 'broom',
    up(S) {
      S.wait(1);
      hero.brush = 'broom';
      S.clear(hero.x, hero.z, 18);
      S.wait(0.1);
      S.fill(520, S.around(hero.x, hero.z, 3, 12, 3.1, 1.25));
      FILM.go = [0.2, -1];
      Object.assign(hero, { blow: null, blowN: 2, blowGap: 9, ux: 0, uz: -1 });
    },
    tick(S, t) {
      hero.inv = 9;
      hero.brush = 'broom';
      if (!S.did && t > 0.14) S.did = strike();
    },
    warp: (t) => (t > 0.5 ? 0.6 : 1),
    cam: (t) => ({ x: hero.x, y: 1, z: hero.z - 4, D: 19 - t, p: 0.5, yaw: 0.35 + t * 0.1, far: 70 }),
  });
  cue(26.5, 'blow', 0.6);
  // a ring that somebody runs, shuts and that goes off at the second `at` of the shot
  const ringShot = (o) => ({
    big: 1.9,
    own: true,
    up(S) {
      o.before?.(S);
      S.put(o.x + (o.wait || 0), o.z);
      S.wait(o.sleep || 7);
      S.f = FILM.along(ring(o.x, o.z, o.r, 48, o.a0 || 0, o.wob ?? 0.08, o.turn || 1));
      S.runs(S.f, o.v);
      if (o.pig) S.pig = 1;
      on('ring', (b) => {
        if (FILM.now !== S || S.b || b.soft) return;
        S.b = b;
        if (o.pig) b.pig = o.pig;
      });
      on('break', (b) => b === S.b && (S.broke = 1));
      while (S.road.s < S.f.len - o.v * (o.at - 0.35) - 1.2) {
        S.clear(hero.x, hero.z, 2);
        S.wait(1 / 60);
        // shortly before the shot begins, the soldiers he is running round
        if (S.men || S.road.s < S.f.len - o.v * (o.at + 0.6)) continue;
        S.men = 1;
        S.clear(o.x, o.z, o.r + 6);
        S.wait(1 / 60);
        S.fill(o.men || 700, S.around(o.x, o.z, 0, o.r - 2.2));
        S.fill((o.men || 700) * 0.6, S.around(o.x, o.z, o.r + 2.5, o.r + 9));
      }
      o.then?.(S);
    },
    tick(S, t) {
      if (!S.b) S.clear(hero.x, hero.z, 2);
      o.tick?.(S, t);
    },
    warp(t, S) {
      if (!S.b) return t > o.at - 0.4 ? 2.5 : 1;
      if (S.broke) return o.after ? o.after(t - o.at) : 0.6;
      S.road = null;
      FILM.go = null;
      const rest = S.b.up < 0 ? S.b.dur - S.b.t + 0.12 : 0.12 - S.b.up;
      return clamp((rest * 60) / max(1, (o.at - t) * 60), 0.05, 2.5);
    },
  });
  shot('ring', 18, 22, {
    place: 'pit',
    run: 128,
    ...ringShot({ x: 12, z: 12, r: 13, v: 17, at: 2, a0: 0.6, pig: 'gold', men: 900, after: (t) => (t < 1.2 ? 0.5 : 0.8) }),
    cam: (t) => ({
      ...K(t, [
        [0, { D: 52, p: 0.72 }],
        [2, { D: 40, p: 0.6 }],
        [4, { D: 58, p: 0.5 }],
      ]),
      x: 12,
      y: 1,
      z: 12,
      yaw: 0.25 - t * 0.05,
      far: 80,
    }),
  });
  shot('town', 27, 29, {
    place: 'town',
    run: 84,
    ...ringShot({ x: 0, z: 0, r: 12, v: 16, at: 1, a0: 2.2, pig: 'malachite', men: 800 }),
    cam: (t) => ({
      ...K(t, [
        [0, { D: 36, p: 0.62 }],
        [1, { D: 33, p: 0.55 }],
        [2, { D: 44, p: 0.5 }],
      ]),
      x: 0,
      y: 1,
      z: 0,
      yaw: -0.35 + t * 0.05,
      far: 80,
    }),
  });
  cue(28, 'ring', 0.8);
  shot('dragon', 29, 30.5, {
    place: 'wall',
    run: 130,
    big: 1.7,
    up(S) {
      S.wait(1);
      S.clear(0, 10, 30);
      S.wait(0.1);
      S.runs(
        [
          [-16, 16],
          [-6, 11],
          [6, 9],
          [18, 12],
          [30, 12],
        ],
        9,
      );
      S.fill(900, S.around(0, 11, 5, 20));
      dragonRoad(
        Array.from({ length: 60 }, (_, k) => [-24 + k * 0.95, 5 + 3.4 * sin(k * 0.24)]),
        27,
      );
      S.wait(0.35);
    },
    tick(S) {
      S.clear(hero.x, hero.z, 1.9);
      hero.inv = 9;
    },
    cam: (t) => ({ x: -6 + t * 7, y: 2, z: 8, D: 26, p: 0.36, yaw: 0.3 - t * 0.12, far: 70 }),
  });
  cue(29.5, 'fall', 0.4);
  shot('thrown', 30.5, 32, {
    place: 'river',
    face: 'fog',
    run: 40,
    big: 1.4,
    up(S) {
      S.wait(1);
      S.clear(hero.x, hero.z, 20);
      S.wait(0.1);
      S.fill(460, (k) => [hero.x - 0.5 + ((k % 23) - 11) * 0.72, hero.z - 5.5 - floor(k / 23) * 0.72]);
      S.wait(0.1);
    },
    tick(S, t) {
      hero.inv = 9;
      if (S.did || t < 0.48) return;
      S.did = 1;
      near(hero.x, hero.z - 12, 14, (i, dx, dz, d) => {
        if (st[i] !== 1) return;
        const a = atan2(dx, dz + 4) + rr(-0.4, 0.4),
          far = 3 + d * 0.9 + rr(0, 6);
        throwTo(i, px[i] + sin(a) * far, pz[i] + cos(a) * far + 6, rr(0.9, 1.7), 3);
      });
      for (let k = 0; k < 46; k++)
        puff(hero.x + rr(-8, 8), 0.3, hero.z - 5 - rr(0, 9), rr(-2, 2), rr(1, 4), rr(-3, 0), 1.6, 0.9, 0.62, 0.52, 0.38, 0.45);
    },
    warp: (t) => (t > 0.62 ? 0.5 : 1),
    cam: (t) => ({
      ...K(t, [
        [0, { D: 16, p: 0.2, y: 2 }],
        [1.5, { D: 20, p: 0.13, y: 3.8 }],
      ]),
      x: hero.x + 0.5,
      z: hero.z - 4,
      yaw: 0.2 + t * 0.05,
      far: 60,
    }),
  });
  cue(31, 'ring', 0.6);
  // ───── the giants rise out of the army
  shot('rises', 32, 34, {
    place: 'pit',
    run: 80,
    big: 1.8,
    up(S) {
      S.put(4, 26, 0, -1);
      S.wait(5);
      S.G = wakeGiant('walker', 4, 4, 1.4, { exact: true });
      dir.boss = S.G;
      S.wait(0.6);
    },
    tick: (S) => S.clear(4, 26, 4, (i) => st[i] === 2),
    warp: (t) => (t < 1.7 ? 4 : 1.5),
    cam: (t) => ({
      ...K(t, [
        [0, { y: 6, D: 44, p: 0.2 }],
        [2, { y: 14, D: 72, p: 0.08 }],
      ]),
      x: 4,
      z: 10,
      yaw: 0.3 - t * 0.08,
      far: 90,
    }),
  });
  cue(32, 'giantrise', 1);
  // every fire on the towers and in the mountains burns
  const beacons = () => {
      for (const f of wlTops) Object.assign(f, { at: 0, on: true, v: 1, till: 1e9 });
    },
    giantShot = (o) => ({
      big: 1.8,
      up(S) {
        o.before?.(S);
        S.put(o.hx ?? o.x, o.hz, 0, -1);
        S.G = S.giant(o.kind, o.x, o.z, o.size, o.sec || 8);
        S.stand(S.G, o.x, o.z, o.a || 0);
        if (!o.clay) S.G.tinted = 100; // the colour has run over him while nobody looked
        S.clear(o.hx ?? o.x, o.hz, o.free || 7, (i) => st[i] === 2);
        S.put(o.hx ?? o.x, o.hz, 0, -1);
        if (o.road) S.runs(o.road, o.v || 9);
        S.blow(S.G, o.blow, o.T);
        S.wait(o.T - o.at);
        o.then?.(S);
      },
      tick(S, t) {
        hero.inv = 9;
        S.clear(hero.x, hero.z, o.free || 5, (i) => st[i] === 2);
        o.tick?.(S, t);
      },
    });
  shot('walker', 34, 36, {
    place: 'pit',
    run: 84,
    ...giantShot({
      kind: 'walker',
      clay: true,
      x: 4,
      z: 6,
      size: 1.4,
      hz: 27,
      blow: 'fist',
      T: 1.6,
      at: 1,
      road: [
        [-8, 24],
        [2, 26],
        [12, 28],
        [24, 26],
        [36, 24],
      ],
    }),
    cam: (t) => ({ x: 5, y: 12.5, z: 14, D: 60 - t * 2, p: 0.1, yaw: -0.3 + t * 0.12, far: 90 }),
  });
  cue(35, 'giantstep', 1);
  shot('serpent', 36, 37.5, {
    place: 'river',
    run: 20,
    ...giantShot({
      kind: 'serpent',
      x: 0,
      z: -14,
      size: 1.4,
      hz: 10,
      blow: 'leap',
      T: 1.9,
      at: 1,
      road: [
        [-6, 10],
        [6, 12],
        [20, 12],
        [40, 12],
      ],
    }),
    cam: (t) => ({ x: 1, y: 9, z: 2, D: 48, p: 0.15, yaw: 0.35 - t * 0.1, far: 90 }),
  });
  cue(37, 'giantstep', 0.9);
  shot('lion', 37.5, 39, {
    place: 'town',
    run: 122,
    ...giantShot({
      kind: 'lion',
      x: 0,
      z: -14,
      size: 1.4,
      hz: 8,
      blow: 'pounce',
      T: 1.6,
      at: 1,
      road: [
        [4, 6],
        [0, 12],
        [-8, 20],
        [-16, 30],
      ],
    }),
    cam: (t) => ({ x: -1, y: 9.5, z: 3, D: 58, p: 0.16, yaw: -0.35 + t * 0.1, far: 90 }),
  });
  cue(38.5, 'giantstep', 0.9);
  shot('wheel', 39, 40.5, {
    place: 'wall',
    run: 130,
    ...giantShot({
      before: beacons,
      kind: 'wheel',
      x: 0,
      z: 0,
      size: 1.4,
      hz: 24,
      blow: 'charge',
      T: 1.2,
      at: 0.5,
      road: [
        [-6, 24],
        [6, 26],
        [18, 26],
        [30, 24],
      ],
    }),
    cam: (t) => ({ x: 2, y: 9.5, z: 8, D: 56, p: 0.14, yaw: 0.35 - t * 0.1, far: 90 }),
  });
  cue(39.5, 'giantstep', 0.9);
  shot('wave', 40.5, 42, {
    place: 'harbour',
    run: 30,
    ...giantShot({
      kind: 'wave',
      x: 0,
      z: -14,
      size: 1.4,
      hz: 18,
      blow: 'roll',
      T: 1.8,
      at: 0.4,
      road: [
        [-9, 19],
        [0, 21],
        [9, 23],
        [22, 24],
      ],
    }),
    cam: (t) => ({ x: 0, y: 6.5, z: 8, D: 50, p: 0.16, yaw: -0.25 + t * 0.1, far: 90 }),
  });
  cue(41, 'giantstep', 0.9);
  shot('foam', 24, 25, {
    place: 'harbour',
    run: 82,
    ...giantShot({
      kind: 'wave',
      x: 0,
      z: -14,
      size: 1.2,
      hz: 14,
      blow: 'roll',
      T: 1.4,
      at: -0.95,
      tick(S, t) {
        hero.charges = 1;
        if (t < 0.46 || S.did) return;
        S.did = 1;
        FILM.go = [0.25, -1];
        dash();
      },
    }),
    big: 1.7,
    warp: (t) => (t > 0.5 && t < 0.8 ? 0.4 : 1),
    cam: (t) => ({ x: 1.5, y: 3, z: 11.5, D: 20 - t * 1.5, p: 0.15, yaw: 0.75 - t * 0.15, far: 70 }),
  });
  cue(24.5, 'blow', 0.7);
  // the hand over him; at 44 the world stands still and loses its colours
  shot('hand', 42, 46, {
    place: 'palace',
    run: 100,
    ...giantShot({
      kind: 'hand',
      x: 0,
      z: 14,
      size: 1.4,
      hz: 32,
      blow: 'slam',
      T: 2.4,
      at: 2.045,
      // nobody between him and us when everything stands still
      tick: (S, t) => t > 0.8 && S.clear(hero.x + 3, hero.z + 3, 10),
    }),
    big: 1.8,
    warp: (t) => (t < 1.94 ? 1 : 0.004),
    cam(t, S) {
      // from the moment in which everything stands still we are right behind him
      S.big = t < 2 ? 1.8 : 1.15;
      if (t >= 2) return { x: 2.3, y: 4.75, z: hero.z - 13.3 - (t - 2) * 0.2, D: 20, p: -0.15, yaw: 0, far: 90, fov: 0.92 };
      return {
        ...K(t, [
          [0, { y: 15, D: 70, p: 0.12 }],
          [2, { y: 14, D: 73, p: 0.11 }],
        ]),
        x: 0,
        z: 24,
        yaw: 0.25 - t * 0.04,
        far: 90,
      };
    },
    over: (g, t) => grey(sm(2, 2.2, t), [{ x: hero.x, y: 1.25, z: hero.z, r: 1.3, stands: 1 }]),
    words: [{ from: 2.2, to: 4, text: 'He stole every colour.', x: 1300, y: 930, size: 104 }],
  });
  cue(42.5, 'giantrise', 0.6);
  cue(44, 'stop', 1);
  // ───── the greatest ring: from the line outwards the colours come back
  shot('great', 46, 48, {
    place: 'river',
    run: 8,
    big: 2,
    up(S) {
      S.wait(2);
      S.clear(2, 6, 30);
      S.wait(0.1);
      S.fill(2600, S.around(2, 6, 0, 16.4));
      S.fill(900, S.around(2, 6, 19, 26));
      S.put(2, 24, 0, -1);
      S.wait(0.2);
      S.b = makeRing(ring(2, 6, 17, 60, 0.4, 0.06), { pig: 'indigo', dur: 0.3 });
      while (S.b.up < 0.1) S.wait(1 / 60);
    },
    own: true,
    tick(S, t) {
      hero.inv = 9;
      S.clear(hero.x, hero.z, 2.5);
      if (t > 0.35 && t < 1.7 && tick % 3 === 0) {
        const a = R() * TAU,
          r = 4 + t * 22;
        explode(2 + cos(a) * r, 6 + sin(a) * r, 4, 1, 8, COL[(R() * 5) | 0], 3);
      }
    },
    warp: (t) => (t < 0.7 ? 0.65 : 0.9),
    cam: (t) => ({
      ...K(t, [
        [0, { D: 50, p: 0.6, y: 1, z: 7 }],
        [2.1, { D: 78, p: 0.27, y: 7, z: -5 }],
      ]),
      x: 2,
      yaw: 0.1 + t * 0.04,
      far: 170,
    }),
    over(g, t) {
      const r = 3 + 190 * sm(0.03, 1.5, t) ** 1.25;
      vivid(1.32);
      if (t < 1.7)
        grey(1, [
          { x: 2, z: 6, r, sky: t > 0.8 ? 1080 * sm(0.8, 1.5, t) : undefined },
          { x: hero.x, y: 1.6, z: hero.z, r: 2.2, stands: 1 },
        ]);
      const a = sm(0, 0.12, t) * (1 - sm(0.9, 1.3, t));
      edge(2, 6, r * 0.93, r * 0.06 + 0.5, '#1f8f78', a * 0.8);
      edge(2, 6, r * 0.99, r * 0.07 + 0.7, '#f0b23a', a);
    },
    words: [{ from: 0.35, to: 2, text: 'Take them back.', x: 1330, y: 970, size: 120 }],
  });
  cue(46, 'ring', 1);
  shot('emperor', 48, 50, {
    place: 'palace',
    run: 130,
    big: 2.2,
    up(S) {
      S.put(0, -78, 0, -1);
      S.wait(2);
      S.G = wakeGiant('emperor', 0, -118, 1.4);
      dir.boss = S.G;
      S.wait(2.4);
      S.put(0, -78, 0, -1);
    },
    tick: (S) => ((hero.inv = 9), S.clear(hero.x, hero.z, 5, (i) => st[i] === 2), torch(1.6)),
    warp: (t) => (t < 1.5 ? 3.4 : 1),
    cam: (t) => ({
      ...K(t, [
        [0, { y: 14, D: 70, p: 0.12 }],
        [2, { y: 21.5, D: 88, p: 0.04 }],
      ]),
      x: 0,
      z: -92,
      yaw: 0.16 - t * 0.05,
      far: 110,
    }),
  });
  cue(48, 'giantrise', 1);
  // ───── everything at once
  // a moment of a shot once more, from nearer
  const again = (name, from, skip, more) => {
    const s = FILM.shots.find((q) => q.name === name);
    shot(name + '2', from, from + 0.5, {
      ...s,
      words: null,
      warp: null,
      up(S) {
        s.up(S);
        for (let k = 0; k < skip * 60; k++) {
          s.tick?.(S, k / 60);
          S.wait(1 / 60);
        }
      },
      tick: (S, t) => s.tick?.(S, t + skip),
      ...more,
    });
  };
  again('wave', 50, 0.9, { cam: (t) => ({ x: hero.x, y: 4, z: hero.z - 6, D: 24, p: 0.2, yaw: -0.2 + t * 0.2, far: 80 }) });
  again('strikes', 50.5, 1.12, { cam: (t) => ({ x: hero.x, y: 1.4, z: hero.z - 1, D: 9 - t, p: 0.24, yaw: -0.4 + t * 0.3, far: 60 }) });
  again('lion', 51, 0.75, { cam: (t) => ({ x: -1, y: 6.5, z: 6, D: 42, p: 0.2, yaw: -0.2 + t * 0.2, far: 90 }) });
  // it rolls between him and us: he is seen through its spokes
  shot('spokes', 51.5, 52, {
    place: 'wall',
    run: 130,
    ...giantShot({
      before: beacons,
      kind: 'wheel',
      x: 0,
      z: -4,
      size: 1.4,
      hz: 22,
      blow: 'charge',
      T: 1,
      at: -0.39,
      then: (S) => S.put(-6, 19, 0.3, 1),
    }),
    big: 1.9,
    warp: () => 0.5,
    cam: (t) => ({ x: -3, y: 6, z: 17, D: 27, p: 0.05, yaw: 1.45 - t * 0.1, far: 90 }),
  });
  again('ring', 52, 1.6, { cam: (t) => ({ x: 12, y: 1, z: 12, D: 34 + t * 10, p: 0.45, yaw: 0.9 + t * 0.2, far: 80 }) });
  cue(50, 'giantstep', 0.8);
  cue(50.6, 'blow', 1);
  cue(51.25, 'giantstep', 0.9);
  cue(51.8, 'giantstep', 0.8);
  cue(52.4, 'ring', 0.7);
  // the last ring: he runs towards the beginning of his line, above him the Emperor; the picture is gone before it shuts
  shot('last', 52.5, 54, {
    place: 'palace',
    run: 130,
    big: 1.7,
    up(S) {
      S.put(0, -70, 0, -1);
      S.wait(1);
      S.G = wakeGiant('emperor', 0, -118, 1.4);
      S.G.tinted = 100;
      dir.boss = S.G;
      S.wait(7);
      const f = FILM.along(ring(0, -72, 13, 48, 2.2, 0.05));
      S.runs(f, 16);
      S.wait(1);
      S.clear(0, -72, 24, (i) => st[i] === 2);
      S.wait(1 / 60);
      S.fill(1100, S.around(0, -72, 0, 10.8));
      S.fill(800, S.around(0, -72, 15.4, 23));
      while (S.road.s < 2 * PI * 13 - 16 * 1.5 - 2.2) {
        S.clear(hero.x, hero.z, 2);
        S.wait(1 / 60);
      }
      S.blow(S.G, 'slam', 1.7);
      omens.length = 0;
    },
    tick: (S) => ((hero.inv = 9), S.clear(hero.x, hero.z, 2), torch(0.6)),
    cam: (t) => ({
      ...K(t, [
        [0, { y: 15, D: 84, p: 0.22 }],
        [1.5, { y: 3, D: 25, p: 0.4 }],
      ]),
      x: lerp(0, hero.x, sm(0, 1.2, t)),
      z: lerp(-72, hero.z, sm(0, 1.2, t)),
      yaw: 0.1,
      far: 90,
    }),
  });
  // the picture is cut, but the spark of his line runs on: over the black, and then as a fuse under the title that comes with it
  const way = FILM.along([
      [900, 672],
      [740, 640],
      [520, 700],
      [330, 790],
      [196, 740],
      [262, 650],
      [520, 640],
      [820, 650],
      [1120, 638],
      [1420, 648],
      [1690, 636],
    ]),
    begun = 830, // so many pixels until it is under the first letter
    spark = (t) => (t < 0.7 ? begun * (t / 0.7) : begun + (way.len - begun) * clamp((t - 0.7) / 1.3, 0, 1)),
    burns = (g, x, y, k, t) => {
      const q = g.createRadialGradient(x, y - 14 * k, 1, x, y - 14 * k, 130 * k);
      q.addColorStop(0, 'rgba(255,170,70,0.42)');
      q.addColorStop(1, 'rgba(255,110,30,0)');
      g.fillStyle = q;
      g.fillRect(x - 200, y - 200, 400, 400);
      for (const [w, h, col] of [
        [15, 62, '#e2551c'],
        [10, 44, '#f79a2c'],
        [5, 24, '#ffe3a0'],
      ]) {
        const top = h * k * (1 + 0.09 * sin(t * 17) + 0.06 * sin(t * 29 + 1)),
          lean = k * (4 * sin(t * 7) + 2.5 * sin(t * 19));
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(x, y + 5 * k);
        g.bezierCurveTo(x - w * k * 1.5, y - 2 * k, x - w * k, y - top * 0.5, x + lean, y - top);
        g.bezierCurveTo(x + w * k * 0.9, y - top * 0.5, x + w * k * 1.5, y - 2 * k, x, y + 5 * k);
        g.fill();
      }
    };
  shot('title', 54, 60, {
    over(g, t) {
      const s = spark(t),
        lit = 0.34 * Math.exp(-t * 3.2);
      const q = g.createRadialGradient(900, 660, 20, 900, 660, 900);
      q.addColorStop(0, `rgba(255,150,60,${lit})`);
      q.addColorStop(1, 'rgba(120,30,10,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, 1920, 1080);
      // what it has burnt: glowing at first, then a thin line of ink that stays only under the title
      g.lineCap = 'round';
      for (let a = 0; a < s; a += 7) {
        const [x0, y0] = way(a),
          [x1, y1] = way(min(s, a + 7.5)),
          old = s - a + max(0, t - 2) * 1100,
          hot = Math.exp(-old / 170),
          stays = a > begun - 60 ? 0.75 : 0.75 * Math.exp(-old / 420);
        g.strokeStyle = `rgba(${150 + 105 * hot},${96 + 100 * hot},${44 + 60 * hot},${max(stays, hot)})`;
        g.lineWidth = 4.2 + 2.2 * sin(a * 0.021) + 1.2 * sin(a * 0.13) + 5 * hot;
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.stroke();
      }
      // sparks that fly off it, and at the end a small flame that stays
      for (let k = 0; k < 90; k++) {
        const b = k * 0.024,
          age = t - b,
          life = 0.25 + 0.4 * abs(sin(k * 7.7));
        if (age < 0 || age > life || b > 2.05) continue;
        const [x, y] = way(spark(b)),
          a = k * 2.4;
        g.fillStyle = `rgba(255,${170 + 60 * sin(k)},90,${1 - age / life})`;
        g.beginPath();
        g.arc(x + cos(a) * 150 * age, y + sin(a) * 120 * age - 60 * age + 260 * age * age, 3.4 * (1 - age / life) + 0.8, 0, TAU);
        g.fill();
      }
      const [x, y] = way(s);
      burns(g, x, y, t < 2 ? 0.62 : 0.62 + 0.55 * sm(2, 2.25, t) - 0.2 * sm(2.4, 3.4, t), t);
    },
    words: [
      { from: 0.72, to: 9, text: 'Twenty Thousand', y: 560, size: 176, pen: 1.3, back: 0, weight: 14.5 },
      { from: 2.5, to: 9, text: 'One brush against an army', y: 780, size: 88, pen: 1, back: 0, col: '#e9dcbd' },
    ],
  });
  cue(56, 'title', 1);
})();
0;
