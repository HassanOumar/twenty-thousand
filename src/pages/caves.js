// ───────── what the scroll map is painted on: the earth, cut open. Every place lies in a cave of its own, and a tunnel with steps leads down to the next.
// Units as in pages/scenes.js: a place is 1300 wide and 1000 high; the next one lies DOWN lower, so the picture sinks while one walks on.
//   caves.place(g, i, id, s, o)   the whole picture of place i: s 0 dark with one glimmer, 1 lit dimly, 2 won: light and colours
//   caves.mouth(g, o)             left of the first place: the village, the crack and the way down to it     caves.deep(g, i, goes)   right of the last one
//   caves.ground()                the bare soil, painted once: a tenth of a second, so it gets a picture of its own (ready() says whether it is there)
//   caves.floor(x)                how high the floor is at x within a place     caves.lip(g, w, h)   the torn lower edge of the painting
const caves = (() => {
  const W = 1300,
    FLOOR = 830,
    DOWN = 110,
    PAD = 190, // so much is painted above and below a place, for its neighbours are seen while the picture stands higher or lower
    SMALL = 0.78, // so large is a painting of pages/scenes.js inside its cave
    WOOD = '#a9753f',
    DARK = '#2a201b';
  // from the middle of one place (0) to the middle of the next (1): flat in the caves, down in between
  const ramp = (f) => clamp((f - 0.4) / 0.2, 0, 1),
    floorAt = (x) => FLOOR + (x > 650 ? DOWN * ramp((x - 650) / W) : -DOWN * (1 - ramp((x + 650) / W)));
  const line = (g, p, w, col, o) => brush.stroke(g, p.map((q) => [q[0], q[1], w * (q[2] ?? 1)]), { col, dry: 0.4, ...o });
  function shape(g, p, col) {
    paper.trace(g, p);
    if (col) {
      g.fillStyle = col;
      g.fill();
    }
  }
  const ring = (x, y, a, b, seed = 1, n = 11) => Array.from({ length: n }, (_, k) => {
    const q = 0.84 + 0.32 * brush.n1(k * 1.7 + seed * 13);
    return [x + cos((k / n) * TAU) * a * q, y + sin((k / n) * TAU) * b * q];
  });

  // ── the soil: two places wide, painted once and then only copied. Its layers sink by DOWN on each place, so that one copy goes on in the next
  let soil = null,
    work = null;
  const FINE = 0.6;
  // it is painted in small pieces while the title is seen, so that the map does not have to wait for it. Whoever is faster gets the rest at once
  function ground() {
    while (!soil) piece();
    return soil;
  }
  function piece() {
    work ||= pieces();
    const q = work.next();
    if (q.done) [soil, work] = [q.value, null];
  }
  if (hasScreen)
    setTimeout(function more() {
      if (soil) return;
      piece();
      setTimeout(more, 50);
    }, 900);
  function* pieces() {
    const c = document.createElement('canvas');
    c.width = 2 * W * FINE;
    c.height = (1000 + 2 * PAD + DOWN) * FINE;
    paper.again(c, () => (soil = null));
    const g = c.getContext('2d'),
      r = brush.rng(19),
      wide = 2 * W,
      // whatever reaches over one side comes in again on the other
      twice = (x, y, f) => {
        for (const s of [-1, 0, 1]) if (s === 0 || (s < 0 ? x > wide - 220 : x < 220)) (g.save(), g.translate(x + s * wide, y), f(), g.restore());
      },
      wave = (j, x) => 26 * sin((x / wide) * TAU * 2 + j * 2.1) + 13 * sin((x / wide) * TAU * 5 + j * 4) + 5 * sin((x / wide) * TAU * 17 + j);
    g.scale(FINE, FINE);
    g.translate(0, PAD);
    g.transform(1, DOWN / W, 0, 1, 0, 0);
    g.fillStyle = '#6b5240';
    g.fillRect(0, -900, wide, 2600);
    const TONES = ['#705643', '#5d4637', '#6d5038', '#523d32', '#634a3a', '#4b3830', '#5a4335', '#453430', '#503c33'];
    for (const [j, col] of TONES.entries()) {
      yield;
      const y = -330 + j * 168,
        p = Array.from({ length: 66 }, (_, k) => [k * 40, y + wave(j, k * 40)]);
      shape(g, [...p, [wide, 1700], [0, 1700]], col);
      // its edge in four strokes, for a brush gets dry on the way
      for (let q = 0; q < 4; q++) {
        const x0 = q * 650 + 300 * brush.n1(j * 3.7 + q),
          c = Array.from({ length: 9 }, (_, k) => [x0 + k * 105, y + 9 + wave(j, x0 + k * 105), 0.6 + 0.8 * brush.n1(k + j * 9 + q)]);
        for (const s of [0, wide]) if (!s || x0 + 840 > wide) line(g, c.map((v) => [v[0] - s, v[1], v[2]]), 17, j % 3 === 2 ? '#94693c' : '#3b2c25', { dry: 0.7, alpha: 0.5, seed: j * 4 + q + 3 });
      }
    }
    yield;
    // damp places
    for (let k = 0; k < 34; k++) {
      const a = 60 + r() * 85;
      twice(r() * wide, -300 + r() * 1300, () => {
        const v = g.createRadialGradient(0, 0, 0, 0, 0, a);
        v.addColorStop(0, k % 3 ? 'rgba(30,20,18,.24)' : 'rgba(196,150,98,.17)');
        v.addColorStop(1, 'rgba(60,40,30,0)');
        g.fillStyle = v;
        g.scale(1.5, 0.7);
        g.fillRect(-a, -a, 2 * a, 2 * a);
      });
    }
    yield;
    // pebbles, and stones with light on their upper side
    for (let k = 0; k < 420; k++) {
      g.fillStyle = k % 3 ? 'rgba(30,21,17,.42)' : 'rgba(214,180,134,.34)';
      const s = 2 + r() * 5;
      g.beginPath();
      g.ellipse(r() * wide, -300 + r() * 1400, s * 1.4, s * 0.8, 0, 0, 7);
      g.fill();
    }
    for (let k = 0; k < 44; k++) {
      if (k % 15 === 0) yield;
      const a = 13 + r() * r() * 42,
        p = ring(0, 0, a, a * (0.55 + 0.2 * r()), k);
      twice(r() * wide, -280 + r() * 1360, () => {
        shape(g, p.map((q) => [q[0], q[1] + 5]), 'rgba(28,19,15,.55)');
        shape(g, p, ['#8b7560', '#7a6450', '#978068', '#6e5a4a'][k % 4]);
        line(g, p.slice(5, 11).map((q) => [q[0] * 0.8, q[1] * 0.74]), 5, '#c0a684', { dry: 0.6, alpha: 0.7, seed: k });
      });
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = g.createPattern(paper.grain(), 'repeat');
    g.fillRect(0, 0, c.width, c.height);
    return c;
  }
  // deeper down it is darker
  const deepness = (i) => clamp(i * 0.05, 0, 0.36);
  function lay(g, i, x0 = 0, x1 = W) {
    const c = ground(),
      odd = abs(i % 2),
      high = 1000 + 2 * PAD;
    g.drawImage(c, (odd * W + x0) * FINE, odd * DOWN * FINE, (x1 - x0) * FINE, high * FINE, x0, -PAD, x1 - x0, high);
    const v = g.createLinearGradient(0, 0, W, 0);
    v.addColorStop(0, `rgba(18,14,26,${deepness(i)})`);
    v.addColorStop(1, `rgba(18,14,26,${deepness(i + 1)})`);
    g.fillStyle = v;
    g.fillRect(x0, -PAD, x1 - x0, high);
  }

  // ── a cave: its rock from the foot of one wall over the ceiling to the other, and the ragged floor
  function hollow(seed) {
    const top = [];
    for (let k = 0; k <= 46; k++) {
      const a = PI * (1 - k / 46),
        n = 1 + 0.035 * sin(k * 0.6 + seed * 2.3) + 0.045 * (brush.n1(k * 0.9 + seed * 17) - 0.5);
      top.push([650 + Math.sign(cos(a)) * abs(cos(a)) ** 0.62 * 512 * n, FLOOR + 8 - sin(a) ** 0.52 * 600 * n]);
    }
    const low = Array.from({ length: 25 }, (_, k) => [lerp(top.at(-1)[0], top[0][0], k / 24), FLOOR + 44 + 9 * sin(k * 1.9 + seed) - (k % 24 ? 0 : 30)]);
    return { top, low, all: [...top, ...low] };
  }
  const GROUND = { pit: '#efdfba', river: '#e3e7d0', town: '#f3dcbb', wall: '#ccd9de', harbour: '#ebe1c6', palace: '#171113', endless: '#2a3050', today: '#f0e0b9' };
  // light and shade over a whole cave, from its lamp to the walls
  function shade(g, [x, y], s, id) {
    const v = g.createRadialGradient(x, y, 40, x, y, 860),
      dark = id === 'palace' || id === 'endless',
      [a, b, c] = s === 2 ? ['#fffdf4', dark ? '#fff' : '#f3dfb8', dark ? '#c9b8b0' : '#a07e5c'] : ['#fff3d2', '#dcc09a', '#7d6452'];
    v.addColorStop(0, a);
    v.addColorStop(0.45, b);
    v.addColorStop(1, c);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = v;
    g.fillRect(0, 0, W, 1000);
    g.globalCompositeOperation = 'source-over';
  }
  function glow(g, x, y, r, col, alpha) {
    const v = g.createRadialGradient(x, y, 0, x, y, r);
    v.addColorStop(0, `rgba(${col},${alpha})`);
    v.addColorStop(0.35, `rgba(${col},${alpha * 0.42})`);
    v.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = v;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  // a small lamp of paper; not lit it is only its frame
  function lantern(g, x, y, s, lit) {
    line(g, [[x, y - s * 1.9], [x, y - s]], 3, '#1d1714', { dry: 0.1 });
    if (lit) glow(g, x, y, s * 4, '255,190,90', 0.6);
    shape(g, ring(x, y, s * 0.92, s, 4, 14), lit ? '#f6c763' : '#5a4637');
    for (const d of [-1, 1]) line(g, [[x - s * 0.5, y + d * s * 0.95], [x + s * 0.5, y + d * s * 0.95]], s * 0.3, lit ? '#b5321d' : '#1d1714', { dry: 0.1 });
  }

  // ── the tunnel, the half of it that lies in this picture: side -1 where one comes in, 1 where one goes on
  function tunnel(g, i, side, light, lamp) {
    const xs = Array.from({ length: 12 }, (_, k) => (side < 0 ? -12 + k * 22 : W + 12 - k * 22)),
      roof = (x) => floorAt(x) - 176 - 26 * brush.n1((i + x / W) * 31);
    shape(g, [...xs.map((x) => [x, roof(x)]), ...[...xs].reverse().map((x) => [x, floorAt(x) + 14])], '#33271f');
    // light falls into it out of the cave
    const v = g.createLinearGradient(side < 0 ? 190 : W - 190, 0, side < 0 ? 0 : W, 0);
    v.addColorStop(0, `rgba(238,190,120,${light})`);
    v.addColorStop(1, 'rgba(238,190,120,0)');
    g.fillStyle = v;
    g.fill();
    line(g, xs.map((x, k) => [x, roof(x), 0.7 + 0.6 * brush.n1(k + i)]), 15, DARK, { dry: 0.35, seed: i * 3 + side + 2 });
    // steps, cut into the earth
    const n = 6,
      p = [];
    for (let k = 0; k <= n; k++) {
      const x = 650 + (0.4 + (0.2 * k) / n) * W - (side < 0 ? W : 0),
        y = FLOOR + (DOWN * k) / n - (side < 0 ? DOWN : 0);
      p.push([x, y - DOWN / n / 2], [x, y + DOWN / n / 2]);
    }
    p[0][1] = p[1][1];
    p.at(-1)[1] = p.at(-2)[1];
    shape(g, [...p, [p.at(-1)[0] + 60, p.at(-1)[1]], [p.at(-1)[0] + 60, p.at(-1)[1] + 34], [p[0][0] - 60, p[0][1] + 40], [p[0][0] - 60, p[0][1]]], light > 0.2 ? '#957250' : '#6b5342');
    g.lineWidth = 3;
    for (let k = 1; k < p.length - 1; k += 2) {
      g.strokeStyle = light > 0.2 ? '#d9b886' : '#97795c';
      g.beginPath();
      g.moveTo(p[k][0] + 1, p[k][1] + 1);
      g.lineTo(p[k + 1][0] - 1, p[k + 1][1] + 1);
      g.stroke();
      g.strokeStyle = 'rgba(34,24,19,.7)';
      g.beginPath();
      g.moveTo(p[k + 1][0], p[k + 1][1] + 1);
      g.lineTo(p[k + 1][0], p[k + 1][1] + DOWN / n);
      g.stroke();
    }
    // wood holds the roof up
    const a = side < 0 ? 44 : W - 118,
      b = a + 74,
      y = (roof(a) + roof(b)) / 2 + 10;
    for (const x of [a, b]) line(g, [[x, y, 1], [x - 1, floorAt(x) + 6, 1.1]], 15, WOOD, { dry: 0.3, seed: x });
    line(g, [[a - 18, y, 1], [b + 18, y + 2, 1]], 18, '#bb8549', { dry: 0.25, seed: i + 5 });
    if (lamp !== undefined) lantern(g, (a + b) / 2, y + 44, 15, lamp);
  }

  // ── what lies buried between the caves. Each is drawn about 60 large round 0, 0
  const BONE = '#d8c4a0',
    BURIED = [
      // a clay head with its helmet
      (g) => {
        shape(g, [[-22, 30], [-26, -8], [-16, -30], [16, -30], [26, -8], [22, 30], [8, 42], [-8, 42]], '#a8643c');
        line(g, [[-30, -8], [0, -16, 1.2], [30, -8]], 9, '#6e3d26', { dry: 0.2 });
        for (const x of [-10, 10]) line(g, [[x - 5, 6], [x + 5, 6]], 5, DARK, { dry: 0 });
        line(g, [[-7, 26], [7, 26]], 4, DARK, { dry: 0 });
      },
      // a jar with a crack in it
      (g) => {
        shape(g, [[-10, -40], [10, -40], [12, -28], [30, -6], [26, 24], [10, 40], [-10, 40], [-26, 24], [-30, -6], [-12, -28]], '#5f8272');
        line(g, [[-14, -40], [14, -40]], 8, '#3b594d', { dry: 0.1 });
        line(g, [[-27, 0], [0, 6], [27, 0]], 5, BONE, { dry: 0.3 });
        line(g, [[8, -26], [2, -10], [10, 2], [4, 18]], 3, DARK, { dry: 0 });
      },
      // a shell of old times
      (g) => line(g, Array.from({ length: 30 }, (_, k) => [cos(k * 0.52) * (5 + k * 1.15), sin(k * 0.52) * (5 + k * 1.05), 0.5 + k * 0.035]), 8, BONE, { dry: 0.35 }),
      // a coin
      (g) => {
        shape(g, ring(0, 0, 27, 27, 2, 20), '#c8942f');
        line(g, ring(0, 0, 23, 23, 2, 20), 4, '#7a5518', { dry: 0.2 });
        shape(g, [[-8, -8], [8, -8], [8, 8], [-8, 8]], DARK);
      },
      // a fish
      (g) => {
        line(g, [[-38, 0, 1], [30, 2, 0.7]], 6, BONE, { dry: 0.2 });
        for (let k = 0; k < 6; k++) line(g, [[-22 + k * 9, -15 + k, 0.4], [-18 + k * 9, 1, 1], [-22 + k * 9, 17 - k, 0.4]], 4, BONE, { dry: 0.2 });
        shape(g, [[-54, 0], [-40, -13], [-32, 0], [-40, 13]], BONE);
        shape(g, [[28, 2], [44, -14], [40, 2], [44, 18]], BONE);
      },
      // half a wheel
      (g) => {
        line(g, Array.from({ length: 12 }, (_, k) => [cos(0.5 + k * 0.38) * 34, sin(0.5 + k * 0.38) * 34]), 9, WOOD, { dry: 0.4 });
        for (let k = 0; k < 4; k++) line(g, [[0, 0], [cos(0.9 + k * 1) * 31, sin(0.9 + k * 1) * 31]], 6, WOOD, { dry: 0.4 });
      },
      // a sword
      (g) => {
        line(g, [[-46, 26, 0.3], [18, -10, 1]], 11, '#9aa39a', { dry: 0.3 });
        line(g, [[8, -22], [26, 6]], 7, '#c8942f', { dry: 0.1 });
        line(g, [[18, -10], [40, -22]], 8, '#5a3a24', { dry: 0.1 });
      },
    ];
  function bury(g, k, x, y, s = 1, turn = 0) {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.scale(s, s);
    // it lies in a dark bed
    shape(g, ring(0, 4, 54, 46, k + 3, 14), 'rgba(28,19,15,.34)');
    BURIED[((k % BURIED.length) + BURIED.length) % BURIED.length](g);
    g.restore();
  }

  function place(g, i, id, s, o) {
    const h = hollow(i + 1),
      lamp = scenes.lamp[id] || [650, 300],
      at = [650 + (lamp[0] - 650) * SMALL, FLOOR + (lamp[1] - 905) * SMALL],
      hall = id === 'palace' || id === 'endless'; // these two are dark themselves
    lay(g, i);
    bury(g, i * 2 + 1, 1212, 330 + 150 * brush.n1(i * 3.3), 1, 0.5 - brush.n1(i * 7.1));
    if (i) bury(g, i * 2, 84, 300 + 130 * brush.n1(i * 5.7 + 2), 0.92, brush.n1(i * 2.9) - 0.5);
    bury(g, i * 2 + 4, 330 + 640 * brush.n1(i * 4.1 + 5), 922, 0.62, brush.n1(i * 9.7) - 0.4);
    const light = [0.05, 0.24, 0.5][s];
    tunnel(g, i, -1, light, s > 0);
    if (!o.end) tunnel(g, i, 1, light, o.next);
    // the painting in its cave
    g.save();
    shape(g, h.all, s ? (s === 1 && !hall ? '#e6d6b4' : GROUND[id]) : '#30261f');
    g.clip();
    if (s && !hall) glow(g, at[0], at[1], 420, '255,246,214', id === 'wall' ? 0.6 : s === 2 ? 0.95 : 0.7);
    g.save();
    g.translate(650, FLOOR);
    g.scale(SMALL, SMALL);
    g.translate(-650, -905);
    scenes.paint(g, id, s);
    o.more?.(g);
    g.restore();
    if (s) shade(g, at, s, id);
    else {
      g.fillStyle = 'rgba(38,29,25,.5)';
      g.fillRect(0, 0, W, 1000);
      glimmer(g, at[0], at[1] + 60);
    }
    if (o.face) weather(g, o.face);
    g.restore();
    rock(g, h, i, s, o.end);
  }
  // the second face of a place, laid over its painting: one sees on the map what one has ticked
  function weather(g, id) {
    const veil = (col, how = 'source-over') => {
        g.globalCompositeOperation = how;
        g.fillStyle = col;
        g.fillRect(0, 0, W, 1000);
        g.globalCompositeOperation = 'source-over';
      },
      n = (k, j) => brush.n1(k * 7.3 + j * 31.7),
      spots = (count, f) => {
        for (let k = 0; k < count; k++) f(80 + 1140 * ((k * 0.618) % 1), 130 + 660 * n(k, 1), k);
      };
    if (id === 'rain') {
      veil('rgba(92,112,136,.62)', 'multiply');
      spots(110, (x, y, k) => line(g, [[x, y, 0.5], [x - 16, y + 60 + 40 * n(k, 2), 1]], 4, '#e4edf2', { dry: 0.2, alpha: 0.75, seed: k }));
      line(g, [[905, 150, 1], [862, 262, 0.8], [902, 272, 0.8], [838, 420, 0.3]], 15, '#fff3c4', { dry: 0.1, seed: 4 });
    } else if (id === 'fog') {
      veil('rgba(206,214,214,.42)');
      for (let k = 0; k < 7; k++) glow(g, 160 + 165 * k, 470 + 230 * n(k, 3), 270, '232,236,232', 0.75);
    } else if (id === 'festival') {
      spots(26, (x, y, k) => {
        const Y = 140 + (y - 130) * 0.5;
        glow(g, x, Y, 60, '255,190,90', 0.55);
        shape(g, ring(x, Y, 15, 19, k, 10), k % 3 ? '#d63a1f' : '#e5a52c');
      });
    } else if (id === 'sunrise') {
      veil('rgba(255,168,96,.55)', 'multiply');
      glow(g, 650, 330, 520, '255,214,130', 0.85);
    } else if (id === 'ice') {
      veil('rgba(176,214,236,.7)', 'multiply');
      spots(90, (x, y, k) => shape(g, ring(x, y, 5 + 4 * n(k, 5), 5 + 4 * n(k, 5), k, 7), '#ffffff'));
    } else if (id === 'colour') {
      for (const [k, c] of ['214,58,31', '229,165,44', '62,150,120', '52,96,160', '190,80,130'].entries()) glow(g, 210 + k * 220, 430, 270, c, 0.5);
    }
  }
  const glimmer = (g, x, y) => {
    glow(g, x, y, 250, '255,176,84', 0.55);
    shape(g, ring(x, y, 8, 11, 2, 12), '#ffdf9a');
  };
  // the edge of a cave: dark rock all round, open where the tunnels come in, and stone teeth hanging from the ceiling
  function rock(g, h, i, s, end) {
    const wall = h.top.filter((p) => p[1] < FLOOR - 168),
      p = [[h.top[0][0] - 46, FLOOR - 186], ...wall, ...(end ? h.top.filter((q) => q[0] > 650 && q[1] >= FLOOR - 168) : [[h.top.at(-1)[0] + 46, FLOOR - 166]])];
    for (let k = 9; k < 38; k++) {
      const q = brush.n1(k * 5.3 + i * 11);
      if (q < 0.55) continue;
      const [x, y] = h.top[k],
        l = 26 + 130 * (q - 0.5) ** 1.1,
        w = 14 + 18 * q;
      shape(g, [[x - w, y - 9], [x - w * 0.42, y + l * 0.5], [x + 2, y + l], [x + w * 0.5, y + l * 0.45], [x + w, y - 9]], '#3c2d25');
      if (s) line(g, [[x - w * 0.5, y + 4, 1], [x, y + l * 0.85, 0.3]], 5, '#8d6d4e', { dry: 0.4, seed: k });
    }
    // a plain dark band, and the brush only along its outer side: a brush as wide as this costs much time
    g.strokeStyle = DARK;
    g.lineWidth = 21;
    g.lineJoin = 'round';
    g.beginPath();
    for (const [x, y] of p.slice(1, -1)) g.lineTo(x, y - 3);
    g.stroke();
    line(g, p.map((q, k) => [q[0] + (q[0] - 650) * 0.017, q[1] - 12, k && k < p.length - 1 ? 0.7 + 0.7 * brush.n1(k * 0.8 + i * 5) : 0.5]), 17, DARK, { dry: 0.3, seed: i + 40 });
    line(g, p.map((q, k) => [lerp(q[0], 650, 0.018), q[1] + 7, 0.5 + brush.n1(k * 0.7 + i)]), 8, s ? '#b98d5c' : '#6b5342', { dry: 0.7, alpha: 0.8, seed: i + 60 });
    line(g, h.low.filter((_, k) => k % 2 === 0).map((q) => [q[0], q[1] + 7]), 20, DARK, { dry: 0.2, seed: i + 80 });
    // stones that have come down, at the foot of the walls
    for (const [x, a] of [[150, 24], [198, 15], [1150, 26], [1098, 14]]) {
      const c = ring(x, FLOOR + 34, a * 1.35, a, x, 10);
      shape(g, c, s ? '#6f5745' : '#3f3129');
      line(g, c.slice(5, 9).map((q) => [q[0], q[1] + 3]), 5, s ? '#b99a75' : '#6b5342', { dry: 0.5, seed: x });
    }
  }

  // ── the open land, only above the first place: x counts from the left edge of that place
  const land = (x) => 352 + 7 * sin(x * 0.013) + 5 * sin(x * 0.041) - 480 * sm(-60, 420, x);
  function sky(g, x0, x1, won) {
    const top = [];
    for (let x = x0; x <= x1; x += 20) top.push([x, land(x)]);
    const all = [[x0, -PAD], ...top, [x1, -PAD]];
    g.save();
    shape(g, all, brush.PAPER);
    g.clip();
    const v = g.createLinearGradient(0, 0, 0, 380);
    v.addColorStop(0, 'rgba(150,176,186,.42)');
    v.addColorStop(1, 'rgba(250,240,214,.5)');
    g.fillStyle = v;
    g.fillRect(x0, -PAD, x1 - x0, 800);
    const P = scenes.painter(g, 2, 8);
    P.hill(-900, -420, 372, 210, won.river ? 'jade' : 'pale', 0.8, { line: 4, lineAlpha: 0.5, folds: 3, seed: 5 });
    P.hill(-560, -40, 372, 150, won.river ? 'malachite' : 'grey', 0.55, { line: 4, lineAlpha: 0.5, folds: 3, seed: 13 });
    P.mist(-420, 366, 420, 44, 0.7);
    // the village
    for (const [x, w, floors] of [[-640, 92, 1], [-505, 118, 2], [-385, 88, 1], [-275, 104, 1], [-62, 84, 1]]) {
      const y = land(x) + 6;
      for (let f = 0; f < floors; f++) {
        const q = w * (1 - 0.2 * f),
          b = y - f * w * 0.62;
        shape(g, [[x - q * 0.38, b], [x + q * 0.38, b], [x + q * 0.38, b - w * 0.42], [x - q * 0.38, b - w * 0.42]], '#e9d3a6');
        line(g, [[x - q * 0.38, b - w * 0.4], [x - q * 0.38, b]], 5, brush.INK, { dry: 0.2 });
        line(g, [[x + q * 0.38, b - w * 0.4], [x + q * 0.38, b]], 5, brush.INK, { dry: 0.2 });
        for (const d of [-0.17, 0.17]) (g.fillStyle = won.pit ? '#e9a72c' : '#5d5148', g.fillRect(x + d * q - q * 0.085, b - w * 0.28, q * 0.17, w * 0.17));
        const e = b - w * 0.38;
        shape(g, [[x - q * 0.66, e - 3], [x - q * 0.42, e - w * 0.1], [x - q * 0.2, e - w * 0.32], [x + q * 0.2, e - w * 0.32], [x + q * 0.42, e - w * 0.1], [x + q * 0.66, e - 3], [x + q * 0.4, e + 5], [x - q * 0.4, e + 5]], won.town ? PIGMENT.vermilion : '#5a5048');
      }
    }
    g.restore();
    // grass and the dark line of the ground
    line(g, top.filter((_, k) => k % 2 === 0).map((q, k) => [q[0], q[1] + 4, 0.7 + 0.6 * brush.n1(k)]), 17, won.river ? '#3f6f52' : '#4c4338', { dry: 0.25, seed: 6 });
    for (let x = x0; x < x1; x += 17) {
      const q = brush.n1(x * 0.37 + 90);
      if (q > 0.45) line(g, [[x, land(x) + 3, 1], [x + 5 * (q - 0.6) * 10, land(x) - 26 * q, 0.2]], 4, won.river ? '#3f6f52' : '#4c4338', { dry: 0.1, seed: 2 });
    }
    // roots below it
    for (let x = x0 - 20; x < x1; x += 40) {
      const q = brush.n1(x * 0.173 + 300),
        y = land(x),
        l = 34 + 110 * q,
        d = (brush.n1(x * 0.41 + 200) - 0.5) * 90;
      line(g, [[x, y + 8, 1], [x + d * 0.3, y + l * 0.5, 0.7], [x + d, y + l, 0.2]], 8, '#c0a077', { dry: 0.45, alpha: 0.75, seed: x + 999 });
      if (q > 0.5) line(g, [[x + d * 0.3, y + l * 0.5, 0.8], [x - d * 0.4, y + l * 0.85, 0.2]], 5, '#c0a077', { dry: 0.45, alpha: 0.7, seed: x + 998 });
    }
  }
  // where one came down: a crack behind the last house, with a ladder in it, and the last piece of the way to the first place
  function crack(g) {
    const l = [[-214, 336], [-234, 430], [-188, 520], [-208, 620], [-176, 712], [-108, 768], [16, 789]],
      r = [[-134, 336], [-156, 430], [-106, 510], [-104, 566], [-46, 592], [16, floorAt(0) - 180]];
    shape(g, [...l, ...[...r].reverse()], '#33271f');
    // the day falls into it
    const v = g.createLinearGradient(-190, 330, 0, 720);
    v.addColorStop(0, 'rgba(255,241,205,.95)');
    v.addColorStop(0.5, 'rgba(240,205,150,.45)');
    v.addColorStop(0.85, 'rgba(238,190,120,0)');
    g.fillStyle = v;
    g.fill();
    line(g, l.slice(3).map(([x, y]) => [x + 6, y - 2]), 20, '#957250', { dry: 0.2 });
    for (const [p, s] of [[l, 1], [r, 2]]) line(g, p.map((q, k) => [q[0], q[1] + (s === 1 && k > 3 ? 12 : 0), 0.7 + 0.6 * brush.n1(k * 3 + s)]), 14, DARK, { dry: 0.3, seed: s });
    const c = [[-174, 300], [-194, 430], [-150, 520], [-156, 610], [-128, 742]];
    for (const d of [-14, 14]) line(g, c.map((q) => [q[0] + d, q[1]]), 6, WOOD, { dry: 0.2, seed: d + 20 });
    const a = brush.curve(c.map((q) => [...q, 1]), 27);
    for (let k = 0; k < a.length; k += 3) line(g, [[a[k] - 16, a[k + 1]], [a[k] + 16, a[k + 1] + 1]], 5, '#bb8549', { dry: 0.1, seed: k });
    // my line comes down here too
    line(g, [[-150, 322], [-172, 430], [-122, 520], [-130, 610], [-104, 712], [-54, 757], [0, 774], [42, 792]], 12, '#d63a1f', { dry: 0.3, seed: 5 });
  }
  // wide: how many units there are left of the first place. The open land reaches over that place as well, so this picture lies on it
  const OVER = 480;
  function mouth(g, wide, won) {
    g.save();
    g.translate(wide - W, -DOWN);
    lay(g, -1, W - wide, W);
    g.translate(W, DOWN);
    bury(g, 6, -420, 560, 1.1, 0.4);
    bury(g, 2, -560, 760, 1.2, 0.2);
    bury(g, 3, -300, 850, 0.8, -0.3);
    sky(g, -wide - 20, OVER, won);
    crack(g);
    g.restore();
  }
  // beyond the last place that is on the scroll: the way goes on, but one sees only a glimmer of what comes. goes: false when there is nothing more
  function deep(g, i, wide, goes) {
    lay(g, i, 0, wide);
    if (!goes) {
      bury(g, 4, 210, 400, 1.3, 0.3);
      bury(g, 0, 330, 720, 1.1, -0.4);
      bury(g, 3, 520, 540, 1, 0.2);
      return;
    }
    tunnel(g, i, -1, 0.02, false);
    const h = hollow(i + 1);
    shape(g, h.all, '#241b18');
    glimmer(g, 470, 560);
    rock(g, h, i, 0);
  }
  // the paper below the painting, where the brush was lifted
  function lip(g, w, h) {
    const y = (x) => h * (0.3 + 0.42 * brush.n1(x * 0.0065 + 4) + 0.12 * brush.n1(x * 0.05)),
      e = Array.from({ length: Math.ceil(w / 12) + 2 }, (_, k) => [k * 12, y(k * 12)]);
    shape(g, [...e, [w + 20, h + 2], [0, h + 2]], brush.PAPER);
    for (let x = -60, k = 0; x < w; k++) {
      const l = 240 + 260 * brush.n1(k * 3.1);
      brush.stroke(g, [0, 0.33, 0.66, 1].map((t) => [x + l * t, y(max(0, x + l * t)) + h * 0.02, h * 0.3]), { col: brush.PAPER, dry: 0.75, seed: k + 3, rough: 1.5 });
      x += l * 0.62;
    }
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = g.createPattern(paper.grain(), 'repeat');
    g.fillRect(0, 0, w, h);
  }
  return { W, PAD, DOWN, FLOOR, OVER, floor: floorAt, ground, ready: () => !!soil, place, mouth, deep, lip };
})();
