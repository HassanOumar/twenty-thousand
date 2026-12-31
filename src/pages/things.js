// ───────── the things one carries, each a painted object: gouache in one colour, a shadow side, a light edge, an ink line round it.
// drawThing(ctx, key, size, o)   paints it into a square of `size` pixels at 0, 0. To be known at 40 pixels, worth looking at at 300.
//   o: { master: true } the same thing in its last step, on a burst of gold · { ghost: true } only its outline, for what one does not have yet
// thingPic(key, size, o)         the same as a canvas of its own (painted once, then copied)
const THING = (() => {
  const RED = ['#d4452b', '#97260f', '#f58a5c'],
    GOLD = ['#e2a636', '#a26a14', '#fbe3a0'],
    BLUE = ['#4a6cc0', '#263a78', '#a3bcf0'],
    JADE = ['#33a077', '#17624a', '#a0e0c2'],
    ROSE = ['#dc6785', '#96324f', '#f8b8c6'],
    IRON = ['#5b5a63', '#2c2b33', '#a9a7b2'],
    WOOD = ['#a86f40', '#6b4020', '#d9a974'],
    CLAY = ['#b98d68', '#7a5638', '#dfbc98'],
    BONE = ['#f3e8cd', '#cbb48a', '#fffaf0'],
    INK = '#1d1714';
  let G, // where it is painted
    K = 1, // pixels per unit; every picture is 100 units wide
    ghost = false,
    n = 0; // so that no two strokes are the same
  const sc = (p) => p.map((q) => [q[0] * K, q[1] * K, (q[2] ?? 1) * K]),
    // corners marked with a 1 stay sharp, all others are rounded
    round = (p) => {
      const o = [],
        m = p.length;
      for (let i = 0; i < m; i++) {
        const b = p[i],
          c = p[(i + 1) % m],
          a = b[2] ? b : p[(i + m - 1) % m],
          d = c[2] ? c : p[(i + 2) % m];
        for (let k = 0; k < 8; k++) {
          const t = k / 8,
            f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
          o.push([f(0), f(1)]);
        }
      }
      return o;
    },
    trace = (p) => {
      G.beginPath();
      p.forEach((q, i) => (i ? G.lineTo(q[0] * K, q[1] * K) : G.moveTo(q[0] * K, q[1] * K)));
      G.closePath();
    },
    // a stroke of the brush; w is its width where the point says nothing
    // the ink line is finer on a large picture
    fine = () => (K > 1.2 ? 0.76 : 1),
    L = (p, w = 4.4, col = INK, dry = 0.22) => (ghost && col !== INK ? null : brush.stroke(G, sc(p.map((q) => [q[0], q[1], (q[2] ?? 1) * (ghost ? min(w, 5) : w)])), { col, dry, seed: ++n * 7 + 3 })),
    // a painted shape. line 0: without an ink line
    P = (p, c, { line = 4.2, soft = true, deep = 9 } = {}) => {
      const q = soft ? round(p) : p;
      if (!ghost) {
        G.save();
        trace(q);
        G.fillStyle = c[0];
        G.fill();
        G.clip();
        G.lineJoin = 'round';
        G.save();
        G.translate(-deep * 0.42 * K, -deep * 0.42 * K);
        G.strokeStyle = c[1];
        G.lineWidth = deep * K;
        // the shadow lies on the side away from the light, which comes from the left above
        G.globalAlpha = 0.75;
        trace(q);
        G.stroke();
        G.restore();
        G.restore();
        if (K > 0.6) {
          // the brush was not full everywhere: dry streaks in the colour
          G.save();
          trace(q);
          G.clip();
          let x0 = 99, x1 = 0, y0 = 99, y1 = 0;
          for (const v of q) (x0 = min(x0, v[0])), (x1 = max(x1, v[0])), (y0 = min(y0, v[1])), (y1 = max(y1, v[1]));
          const st = max(2, floor((y1 - y0) / 9));
          for (let i = 0; i < st; i++) {
            const y = lerp(y0, y1, (i + 0.5) / st);
            brush.stroke(G, sc([[x0 - 2, y + 2, 7], [(x0 + x1) / 2, y - 1, 8], [x1 + 2, y + 1, 6]]), { col: i % 2 ? c[1] : c[2], dry: 1.05, alpha: 0.22, seed: ++n * 11 + i });
          }
          G.restore();
          G.save();
          trace(q);
          G.clip();
          G.translate(4.6 * K, 4.6 * K);
          G.strokeStyle = c[2];
          G.globalAlpha = 0.8;
          G.lineWidth = 2.4 * K;
          G.setLineDash([26 * K, 7 * K, 9 * K, 60 * K]);
          trace(q);
          G.stroke();
          G.restore();
        }
      }
      if (!line) return;
      const every = max(1, floor(q.length / 40)),
        r = q.filter((_, i) => i % every === 0).map((v, i) => [v[0], v[1], line * fine() * (0.42 + 1.05 * brush.n1(i * 0.31 + n * 5))]);
      brush.stroke(G, sc([...r, [...r[0].slice(0, 2), line * fine() * 0.9], [...r[1].slice(0, 2), line * fine() * 0.5]]), { col: INK, dry: K > 0.7 ? 0.62 : 0.2, seed: ++n * 5 });
    },
    O = (x, y, r, c, o) => P(Array.from({ length: 14 }, (_, i) => [x + r * cos((i / 14) * TAU), y + r * sin((i / 14) * TAU)]), c, o),
    // an open ring with the brush, from angle a to b
    R = (x, y, r, w, col, a = -1.2, b = a + TAU + 0.25, sq = 1, dry = 0.3) =>
      L(Array.from({ length: 26 }, (_, i) => [x + r * cos(lerp(a, b, i / 25)), y + r * sq * sin(lerp(a, b, i / 25)), 0.72 + 0.4 * sin((i / 25) * PI)]), w, col, dry),
    D = (x, y, r, col = INK) => {
      if (ghost && col !== INK) return;
      G.fillStyle = col;
      G.beginPath();
      G.arc(x * K, y * K, r * K, 0, TAU);
      G.fill();
    },
    // a tongue of fire: foot (x, y), height h, width w, leaning
    flame = (x, y, h, w, a = 0, col = RED, heart = true) =>
      turn(x, y, a, () => {
        P([[x, y], [x - w * 0.5, y - h * 0.22], [x - w * 0.34, y - h * 0.52], [x - w * 0.06, y - h * 0.68], [x + w * 0.04, y - h, 1], [x + w * 0.3, y - h * 0.62], [x + w * 0.52, y - h * 0.28]], col, { line: 3.4, deep: 6 });
        if (heart && !ghost) P([[x, y - h * 0.05], [x - w * 0.24, y - h * 0.25], [x + w * 0.02, y - h * 0.6, 1], [x + w * 0.24, y - h * 0.24]], GOLD, { line: 0, deep: 3 });
      }),
    spark = (x, y, r, c = GOLD, k = 4, a = 0, line = 2.6) =>
      P(Array.from({ length: k * 2 }, (_, i) => [x + (i % 2 ? r * 0.36 : r) * sin(a + (i * PI) / k), y - (i % 2 ? r * 0.36 : r) * cos(a + (i * PI) / k), 1]), c, { line, soft: false, deep: 4 }),
    turn = (x, y, a, f) => {
      G.save();
      G.translate(x * K, y * K);
      G.rotate(a);
      G.translate(-x * K, -y * K);
      f();
      G.restore();
    },
    at = (x, y, s, f) => {
      G.save();
      G.translate(x * K, y * K);
      G.scale(s, s);
      f();
      G.restore();
    };
  const rocket = () => {
    L([[61, 58, 0.9], [61.5, 80], [62, 99, 0.8]], 5, WOOD[1], 0.1);
    flame(49, 70, 27, 21, PI, RED);
    P([[35, 34, 1], [63, 34, 1], [63, 70, 1], [35, 70, 1]], RED, { soft: false });
    P([[34, 40, 1], [64, 40, 1], [64, 48, 1], [34, 48, 1]], GOLD, { soft: false, line: 3, deep: 5 });
    P([[34, 61, 1], [64, 61, 1], [64, 68, 1], [34, 68, 1]], GOLD, { soft: false, line: 3, deep: 5 });
    P([[28, 36, 1], [49, 3, 1], [70, 36, 1]], GOLD, { soft: false });
  };
  const crescent = (c = JADE) => P([[82, 10, 1], [60, 13], [36, 27], [21, 50], [22, 74], [34, 92, 1], [39, 76], [45, 56], [58, 36]], c, { deep: 11 });
  const heart = (c) => P([[50, 90, 1], [27, 70], [10, 47], [11, 25], [28, 13], [43, 18], [50, 31, 1], [57, 18], [72, 13], [89, 25], [90, 47], [73, 70]], c, { deep: 13 });
  const shoe = (c) => {
    P([[10, 46], [14, 30, 1], [34, 27, 1], [43, 40], [62, 48], [84, 54], [92, 64], [88, 72, 1], [12, 72, 1]], c, { deep: 9 });
    P([[9, 70, 1], [91, 70, 1], [90, 79], [70, 81], [12, 80]], BONE, { deep: 5, line: 3.6 });
    if (!ghost) {
      L([[17, 34], [35, 32]], 4.4, INK, 0);
      L([[45, 45, 0.6], [53, 52], [66, 53, 0.4]], 3.4, c[2], 0.1);
      D(74, 60, 3.4, GOLD[0]);
    }
  };
  const lantern = () => {
    L([[50, 3], [50, 18]], 4);
    P([[33, 22, 1], [67, 22, 1], [83, 36], [86, 48], [82, 61], [67, 74, 1], [33, 74, 1], [18, 61], [14, 48], [17, 36]], RED, { deep: 13 });
    if (!ghost) for (const x of [-15, 0, 15]) L([[50 + x * 0.9, 24, 0.7], [50 + x * 1.7, 48, 1], [50 + x * 0.9, 72, 0.7]], 2.6, RED[1], 0.1);
    P([[34, 15, 1], [66, 15, 1], [66, 24, 1], [34, 24, 1]], GOLD, { soft: false, line: 3.4, deep: 5 });
    P([[34, 72, 1], [66, 72, 1], [66, 80, 1], [34, 80, 1]], GOLD, { soft: false, line: 3.4, deep: 5 });
    for (const x of [44, 50, 56]) L([[x, 82], [x + 1, 97, 0.5]], 3, RED[1], 0.2);
  };
  const hat = (rim = JADE) => {
    P([[14, 60], [32, 42], [50, 20], [68, 42], [86, 60], [68, 70], [50, 72], [32, 70]], GOLD, { deep: 12 });
    if (!ghost) for (const [x, y] of [[26, 62], [40, 66], [60, 66], [74, 62]]) L([[50, 24, 0.4], [(50 + x) / 2, 44], [x, y, 0.7]], 2.4, GOLD[1], 0.2);
    P([[18, 65, 1], [50, 73], [82, 65, 1], [79, 73], [50, 81], [21, 73]], rim, { deep: 5, line: 3.4 });
  };
  const jar = (c) => {
    const belly = [[33, 27, 1], [67, 27, 1], [84, 45], [84, 68], [70, 92, 1], [30, 92, 1], [16, 68], [16, 45]];
    if (ghost) {
      // an empty place on the shelf shows already whose it is
      G.save();
      G.globalAlpha = 0.3;
      G.fillStyle = c[0];
      trace(round(belly));
      G.fill();
      G.restore();
    }
    P(belly, c, { deep: 13 });
    P([[29, 17, 1], [71, 17, 1], [69, 30, 1], [31, 30, 1]], CLAY, { soft: false, deep: 6, line: 3.8 });
    if (!ghost) L([[25, 60, 0.6], [50, 66, 1], [75, 60, 0.6]], 3.4, GOLD[0], 0.3);
    L([[52, 16], [55, 7], [63, 5]], 3.6);
    spark(68, 7, 8, GOLD, 5, 0, 2.2);
  };
  const PIC = {
    // the drawn ring itself, and what a maker does by nature
    ring: () => {
      R(50, 53, 34, 12, INK, -0.9, 5.2);
      R(50, 53, 34, 7, ghost ? 'x' : RED[0], -0.88, 5.16);
      spark(72, 21, 17, GOLD, 5, 0.2, 3.2);
    },
    maker: () => hat(RED),
    // what the army does to itself: the head of a giant, cracked, and a bomb of clay
    giant: () => {
      P([[24, 44], [32, 20], [52, 13], [72, 21], [80, 46], [75, 70], [62, 86], [40, 86], [28, 72]], CLAY, { deep: 13 });
      L([[34, 45, 1], [45, 50, 0.6]], 6);
      L([[59, 50, 0.6], [70, 45, 1]], 6);
      L([[41, 70], [52, 66], [63, 71]], 4);
      L([[55, 13, 0.6], [49, 26, 1], [57, 34, 0.8], [52, 44, 0.4]], 3.6);
      for (const [x, y] of [[14, 84], [88, 78], [84, 90]]) P([[x - 5, y - 2], [x, y - 6], [x + 6, y], [x, y + 5]], CLAY, { deep: 3, line: 3 });
    },
    own: () => {
      P([[22, 58], [34, 36], [56, 32], [76, 46], [80, 66], [66, 84], [42, 86], [26, 76]], CLAY, { deep: 14 });
      L([[30, 60, 0.6], [52, 66, 1], [74, 60, 0.6]], 3.4, RED[0], 0.3);
      L([[58, 33], [62, 22], [72, 18]], 4);
      spark(77, 16, 12, GOLD, 5, 0, 2.6);
    },
    // the workshop: a jar of clay with a coloured belly, a keg of gunpowder
    'jar-ring': () => jar(RED),
    'jar-weapon': () => jar(BLUE),
    'jar-me': () => jar(JADE),
    keg: () => {
      P([[24, 18], [50, 12], [76, 18], [86, 50], [76, 84], [50, 91], [24, 84], [14, 50]], WOOD, { deep: 13 });
      if (!ghost) for (const x of [-20, 0, 20]) L([[50 + x * 0.8, 16, 0.6], [50 + x * 1.35, 50, 1], [50 + x * 0.8, 87, 0.6]], 2.4, WOOD[1], 0.2);
      for (const y of [29, 72]) P([[17, y - 5], [50, y], [83, y - 5], [84, y + 4], [50, y + 10], [16, y + 4]], IRON, { deep: 4, line: 3 });
      flame(50, 65, 27, 17, 0);
    },
    rockets: () => turn(50, 50, 0.6, () => at(-5, -6, 1.1, rocket)),
    blades: () => {
      R(50, 52, 44, 3.6, JADE[0], 0.15, 1.15);
      R(50, 52, 44, 3.6, JADE[0], 3.3, 4.2);
      crescent();
      turn(40, 58, 0.42, () => {
        P([[30, 50, 1], [47, 50, 1], [47, 72, 1], [30, 72, 1]], RED, { soft: false, line: 3.4, deep: 6 });
        for (const y of [56, 62, 67]) L([[31, y], [46, y - 3]], 2, RED[1], 0);
      });
    },
    dragon: () => {
      // the mane, the horn, the head, the beard, an eye; it breathes fire to the right
      for (const [a, b, c, d] of [[34, 20, 6, 8], [28, 34, 1, 30], [26, 50, 2, 55], [32, 64, 12, 80]]) P([[a + 14, b - 6], [(a + c) / 2, (b + d) / 2 - 7], [c, d, 1], [(a + c) / 2 + 5, (b + d) / 2 + 5], [a + 15, b + 11]], GOLD, { line: 3.2, deep: 6 });
      P([[41, 25], [38, 10], [24, 2, 1], [44, 3], [53, 21]], BONE, { line: 3.4, deep: 6 });
      flame(66, 66, 33, 19, 1.75, GOLD, false);
      P([[24, 46], [28, 27], [43, 19], [58, 24], [66, 34], [82, 34], [94, 42], [93, 53], [80, 56], [62, 55, 1], [64, 62], [80, 68], [77, 77], [58, 79], [38, 74], [27, 62]], RED, { deep: 12 });
      if (!ghost) for (const x of [70, 79, 87]) P([[x - 3.4, 54, 1], [x + 3.4, 54, 1], [x, 63, 1]], BONE, { soft: false, line: 2, deep: 2 });
      P([[40, 32, 1], [48, 28], [59, 36, 1], [49, 42]], BONE, { line: 3, deep: 2 });
      D(51, 35, 3.6);
      L([[36, 27, 0.6], [47, 23], [61, 31, 0.5]], 5, INK, 0.1);
      D(87, 42, 2.4);
      L([[88, 50, 0.9], [97, 60], [91, 74, 0.3]], 3, GOLD[1], 0.1);
      L([[56, 80, 1], [54, 90], [63, 97, 0.3]], 5, GOLD[1], 0.2);
    },
    echo: () => {
      R(50, 50, 42, 7.5, ROSE[0], -0.9);
      R(50, 50, 27, 8.5, RED[0], 1.4);
      if (ghost) (R(50, 50, 42, 4, INK), R(50, 50, 27, 4, INK));
      spark(50, 50, 21, GOLD, 8, 0.2, 3.4);
    },
    pull: () => {
      const arm = (a, w, c, r0 = 43) => L(Array.from({ length: 30 }, (_, i) => [50 + (r0 - i * r0 * 0.031) * cos(a + i * 0.2), 50 + (r0 - i * r0 * 0.031) * sin(a + i * 0.2), 0.45 + 0.75 * sin(min(1, i / 16 + 0.12) * PI * 0.62)]), w, c, 0.16);
      for (const k of [0, 1, 2]) arm(k * 2.094, 17, BLUE[1]);
      for (const k of [0, 1, 2]) arm(k * 2.094 + 0.05, 11, BLUE[0]);
      for (const k of [0, 1, 2]) arm(k * 2.094 + 0.16, 3.4, BLUE[2], 42);
      if (ghost) for (const k of [0, 1, 2]) arm(k * 2.094, 4, INK);
      D(50, 50, 5.4, BLUE[1]);
    },
    long: () => {
      const p = [[8, 84, 0.7], [30, 90, 1], [52, 84, 1.05], [54, 70, 1], [34, 64, 1], [14, 56, 1], [20, 42, 1], [44, 42, 1.05], [70, 46, 1.05], [84, 36, 1], [72, 24, 0.95], [60, 18, 0.8]];
      L(p, 15, ghost ? 'x' : INK, 0.05);
      L(p, 9.4, RED[0], 0.06);
      L(p.map((q) => [q[0] - 1, q[1] - 2, q[2] * 0.6]), 2.4, RED[2], 0.5);
      if (ghost) L(p, 4, INK);
      spark(55, 17, 19, GOLD, 6, 0.3, 3.2);
    },
    heart: () => {
      heart(JADE);
      if (!ghost) L([[24, 32, 0.6], [22, 42, 1], [29, 53, 0.6]], 5.4, JADE[2], 0.1);
    },
    feet: () => {
      for (const [y, a, b] of [[30, 2, 26], [52, 0, 20], [74, 4, 24]]) L([[a, y, 0.3], [b, y - 1, 1]], 5, JADE[0], 0.4);
      at(26, 4, 0.72, () => turn(50, 60, -0.36, () => shoe(JADE)));
      at(18, 34, 0.76, () => turn(50, 60, 0.1, () => shoe(JADE)));
    },
    dash: () => {
      // the hat at full speed, fire behind it
      flame(44, 40, 45, 21, -2.0, RED);
      flame(50, 54, 53, 24, -2.25, RED);
      flame(60, 64, 42, 19, -2.5, RED);
      turn(64, 40, -0.5, () => {
        P([[32, 48], [48, 34], [64, 17], [80, 34], [96, 48], [80, 56], [64, 58], [48, 56]], GOLD, { deep: 11 });
        if (!ghost) for (const [x, y] of [[44, 49], [56, 52], [72, 52], [84, 49]]) L([[64, 20, 0.4], [(64 + x) / 2, 35], [x, y, 0.7]], 2.2, GOLD[1], 0.2);
        P([[36, 52, 1], [64, 58], [92, 52, 1], [90, 58], [64, 65], [38, 58]], JADE, { deep: 5, line: 3.4 });
      });
    },
    burn: () => {
      // a line of ink that burns
      flame(28, 80, 50, 24, -0.1);
      flame(74, 80, 44, 22, 0.12);
      flame(50, 82, 76, 34, 0);
      L([[5, 86, 0.6], [28, 82, 1], [52, 87, 1.05], [76, 83, 1], [96, 88, 0.6]], 13, INK, 0.1);
      L([[9, 85, 0.6], [30, 81, 1], [52, 85.4, 1], [74, 82, 0.8]], 4, RED[0], 0.3);
    },
    fall: () => {
      // a ring comes down from the sky, tails of fire above it
      for (const [x, h] of [[28, 44], [72, 48], [50, 58]]) flame(x, 62, h, 19, 0.06, h > 50 ? RED : GOLD, h > 50);
      const e = (k, w, c) => L(Array.from({ length: 30 }, (_, i) => [50 + 40 * k * cos(-0.4 + i * 0.228), 70 + 19 * k * sin(-0.4 + i * 0.228), 1]), w, c, 0.05);
      e(1, 17, INK);
      e(1, 10, ghost ? 'x' : BLUE[0]);
      e(0.98, 2.6, ghost ? 'x' : BLUE[2]);
    },
    spikes: () => {
      // a star whose corners are spear heads
      for (let k = 0; k < 5; k++)
        turn(50, 53, (k * TAU) / 5, () => {
          P([[50, 2, 1], [59, 19], [54, 26, 1], [46, 26, 1], [41, 19]], IRON, { deep: 6, line: 3.6 });
          P([[45, 25, 1], [55, 25, 1], [62, 44, 1], [38, 44, 1]], RED, { soft: false, deep: 6, line: 3.6 });
        });
      O(50, 53, 17, RED, { deep: 9, line: 0 });
      spark(50, 53, 13, GOLD, 5, 0, 3);
    },
    eight: () => {
      // two loops, one stroke
      const p = [];
      for (let i = 0; i <= 14; i++) p.push([50 - 21 * sin(0.45 + (i / 14) * 5.4), 27 + 21 * cos(0.45 + (i / 14) * 5.4), 0.95]);
      for (let i = 0; i <= 15; i++) p.push([50 - 25 * sin(PI - 0.42 - (i / 15) * 5.5), 72 + 24 * cos(PI - 0.42 - (i / 15) * 5.5), 1.05]);
      p.push([...p[0]], [...p[1]]);
      L(p, 17, INK, 0.05);
      L(p, 10.6, ghost ? 'x' : GOLD[0], 0.06);
      L(p.map((q) => [q[0] - 1.2, q[1] - 1.6, q[2]]), 2.6, ghost ? 'x' : GOLD[2], 0.4);
      spark(50, 48, 17, RED, 8, 0.2, 3.2);
    },
    frost: () => {
      const arms = (w, c) => {
        for (let k = 0; k < 6; k++)
          turn(50, 50, (k * TAU) / 6, () => {
            L([[50, 50], [50, 5]], w, c, 0.04);
            for (const m of [-1, 1]) (L([[50, 33], [50 + m * 13, 20]], w * 0.9, c, 0.04), L([[50, 19], [50 + m * 8, 10]], w * 0.8, c, 0.04));
          });
      };
      arms(12, INK);
      if (!ghost) (arms(6.6, BLUE[0]), arms(1.8, BLUE[2]));
      P(Array.from({ length: 6 }, (_, k) => [50 + 13 * sin((k * TAU) / 6), 50 - 13 * cos((k * TAU) / 6), 1]), [BLUE[2], BLUE[0], '#fff'], { soft: false, deep: 5, line: 3.2 });
    },
    gong: () => {
      // a bronze disc in a red frame
      P([[8, 12, 1], [92, 12, 1], [96, 4, 1], [99, 14], [93, 23, 1], [7, 23, 1], [1, 14], [4, 4, 1]], RED, { deep: 6 });
      for (const x of [10, 81]) P([[x, 22, 1], [x + 9, 22, 1], [x + 9, 95, 1], [x, 95, 1]], RED, { soft: false, deep: 6 });
      for (const x of [2, 73]) P([[x, 91, 1], [x + 25, 91, 1], [x + 25, 98, 1], [x, 98, 1]], WOOD, { soft: false, deep: 4, line: 3.4 });
      L([[36, 21], [33, 33]], 3);
      L([[64, 21], [67, 33]], 3);
      O(50, 57, 29, GOLD, { deep: 12 });
      if (!ghost) R(50, 57, 20, 3, GOLD[1], -1, 5.4);
      O(50, 57, 8.5, GOLD, { deep: 5, line: 2.8 });
    },
    thunder: () => {
      P([[60, 1, 1], [22, 53, 1], [43, 55, 1], [30, 99, 1], [79, 41, 1], [56, 39, 1], [74, 1, 1]], BLUE, { soft: false, deep: 10 });
      spark(17, 24, 11, GOLD, 4, 0.3);
      spark(84, 74, 12, GOLD, 4, 0.1);
      spark(86, 16, 7, GOLD, 4, 0.2);
    },
    wheel: () => {
      for (let k = 0; k < 7; k++) turn(50, 50, (k * TAU) / 7, () => flame(50, 21, 21, 19, 0.75, k % 2 ? RED : GOLD, false));
      O(50, 50, 32, RED, { deep: 9 });
      O(50, 50, 22, BONE, { deep: 5, line: 3.4 });
      for (let k = 0; k < 4; k++) turn(50, 50, (k * PI) / 4 + 0.2, () => L([[50, 29], [50, 71]], 5.4, ghost ? INK : WOOD[1], 0.05));
      O(50, 50, 8, GOLD, { deep: 5, line: 3.2 });
    },
    kite: () => {
      L([[47, 72, 0.8], [38, 83], [50, 88], [40, 99, 0.6]], 4.4);
      for (const [x, y, a] of [[42, 81, 0.5], [47, 91, -0.4]]) turn(x, y, a, () => P([[x - 10, y - 5, 1], [x, y], [x + 10, y - 5, 1], [x + 10, y + 5, 1], [x, y], [x - 10, y + 5, 1]], GOLD, { line: 2.6, deep: 3 }));
      P([[50, 2, 1], [86, 32, 1], [50, 77, 1], [14, 32, 1]], ROSE, { soft: false, deep: 12 });
      if (!ghost) {
        P([[50, 2, 1], [86, 32, 1], [50, 32, 1]], GOLD, { soft: false, deep: 6, line: 0 });
        P([[50, 32, 1], [50, 77, 1], [14, 32, 1]], GOLD, { soft: false, deep: 6, line: 0 });
      }
      L([[50, 3], [50, 76]], 3.4);
      L([[15, 32], [85, 32]], 3.4);
      // the bomb it carries
      O(76, 72, 13, IRON, { deep: 7 });
      L([[82, 60], [88, 53], [94, 54]], 3.4);
      spark(95, 52, 7, GOLD, 5, 0, 2);
      if (!ghost) L([[69, 66, 0.6], [68, 71]], 3.6, IRON[2], 0);
    },
    tiger: () => {
      for (const m of [0, 1])
        P([[20, 10], [34, 8], [42, 21], [30, 34], [15, 28]].map(([x, y]) => [m ? 100 - x : x, y]), GOLD, { deep: 6 });
      P([[50, 15], [72, 19], [89, 38], [94, 60, 1], [82, 74], [68, 90], [50, 95], [32, 90], [18, 74], [6, 60, 1], [11, 38], [28, 19]], GOLD, { deep: 12 });
      P([[50, 58], [65, 62], [72, 74], [62, 86], [50, 88], [38, 86], [28, 74], [35, 62]], BONE, { deep: 5, line: 0 });
      // the sign of the king on the forehead, stripes, eyes, nose
      for (const [y, w] of [[25, 12], [33, 9], [41, 7]]) L([[50 - w, y, 0.6], [50, y - 1, 1.1], [50 + w, y, 0.6]], 5, INK, 0.05);
      L([[50, 24], [50, 42]], 4.4, INK, 0.05);
      for (const m of [-1, 1]) {
        const x = (d) => 50 + m * d;
        L([[x(43), 55, 1], [x(30), 58, 0.3]], 5.4, INK, 0.05);
        L([[x(38), 69, 1], [x(28), 69, 0.3]], 5.4, INK, 0.05);
        L([[x(39), 41, 1], [x(28), 45, 0.3]], 5.4, INK, 0.05);
        O(x(18), 53, 7.6, BONE, { deep: 2, line: 3.4 });
        D(x(17), 53.5, 4);
        L([[x(1), 75], [x(8), 81], [x(16), 78, 0.5]], 3.6, INK, 0);
      }
      for (const m of [-1, 1]) {
        L([[50 + m * 8, 46, 1], [50 + m * 27, 39, 0.5]], 5.6, INK, 0.05);
        P([[50 + m * 6, 81, 1], [50 + m * 13, 80, 1], [50 + m * 10, 91, 1]], BONE, { soft: false, deep: 2, line: 2.6 });
      }
      P([[42, 65, 1], [58, 65, 1], [50, 75, 1]], RED, { deep: 3, line: 3 });
    },
    // what is used up at once: a bowl that steams, and a bang
    soup: () => {
      if (!ghost) for (const x of [36, 50, 64]) L([[x, 34, 0.3], [x - 5, 25, 1], [x + 4, 16, 1], [x - 1, 6, 0.2]], 4.4, JADE[0], 0.2);
      P([[8, 44, 1], [92, 44, 1], [84, 68], [66, 86, 1], [34, 86, 1], [16, 68]], RED, { deep: 11 });
      P([[34, 85, 1], [66, 85, 1], [62, 95, 1], [38, 95, 1]], RED, { soft: false, deep: 5, line: 3.4 });
      P([[8, 44], [28, 37], [72, 37], [92, 44], [72, 51], [28, 51]], GOLD, { deep: 4 });
      if (!ghost) L([[24, 66, 0.4], [50, 73, 1], [76, 66, 0.4]], 4, GOLD[0], 0.1);
    },
    salvo: () => {
      for (let k = 0; k < 10; k++) turn(50, 50, (k * TAU) / 10, () => P([[46, 30], [50, k % 2 ? 1 : 10, 1], [54, 30]], k % 2 ? RED : GOLD, { deep: 4, line: 3 }));
      O(50, 50, 23, GOLD, { deep: 9 });
      if (!ghost) O(50, 50, 11, BONE, { deep: 4, line: 0 });
    },
    // the brushes of the workshop: his own, a long thin one, a broom, one that burns
    'brush-round': () => PIC.brush(),
    'brush-reed': () => {
      turn(50, 50, 0.72, () => {
        P([[47, -8], [53, -8], [54, 60], [46, 60]], JADE, { deep: 4 });
        for (const y of [8, 28, 46]) L([[46, y, 0.8], [54, y, 0.8]], 3, INK, 0.1);
        P([[45, 58, 1], [55, 58, 1], [55, 66, 1], [45, 66, 1]], RED, { soft: false, deep: 4, line: 3.2 });
        P([[45, 65], [55, 65], [57, 82], [50, 108], [43, 82]], GOLD, { deep: 9 });
      });
      if (!ghost) L([[8, 84, 0.2], [40, 95, 1], [94, 92, 0.1]], 5, INK, 0.3);
    },
    'brush-broom': () => {
      turn(50, 50, 0.72, () => {
        P([[45, 0], [55, 0], [56, 42], [44, 42]], WOOD, { deep: 5 });
        P([[36, 40, 1], [64, 40, 1], [67, 53, 1], [33, 53, 1]], RED, { soft: false, deep: 5, line: 3.6 });
        P([[32, 52], [68, 52], [84, 88], [66, 99], [50, 95], [34, 99], [16, 88]], GOLD, { deep: 13 });
        if (!ghost) for (const x of [-20, -10, 0, 10, 20]) L([[50 + x * 0.7, 58, 0.6], [50 + x * 1.1, 74, 1], [50 + x * 1.4, 92, 0.3]], 3, GOLD[1], 0.2);
      });
      if (!ghost) L([[6, 70, 0.4], [16, 92, 1], [46, 99, 1], [84, 90, 0.3]], 11, INK, 0.35);
    },
    'brush-torch': () => {
      turn(50, 50, 0.72, () => {
        P([[45, 4], [55, 4], [56, 46], [44, 46]], WOOD, { deep: 5 });
        P([[42, 44, 1], [58, 44, 1], [59, 55, 1], [41, 55, 1]], RED, { soft: false, deep: 5, line: 3.6 });
        P([[39, 54], [61, 54], [72, 70], [66, 86], [59, 80], [50, 108], [43, 84], [34, 92], [29, 70]], RED, { deep: 12 });
        P([[44, 58], [56, 58], [61, 72], [50, 92], [40, 72]], GOLD, { deep: 6, line: 0 });
      });
    },
    brush: () => {
      turn(50, 50, 0.72, () => {
        P([[45, 4], [55, 4], [56, 46], [44, 46]], WOOD, { deep: 5 });
        P([[42, 44, 1], [58, 44, 1], [59, 55, 1], [41, 55, 1]], RED, { soft: false, deep: 5, line: 3.6 });
        P([[40, 54], [60, 54], [68, 72], [58, 88], [50, 99], [43, 88], [33, 72]], GOLD, { deep: 12 });
        if (!ghost) for (const x of [-9, 0, 9]) L([[50 + x * 0.7, 60, 0.6], [50 + x * 1.2, 74, 1], [50 + x * 0.3, 92, 0.3]], 2.6, GOLD[1], 0.2);
      });
      if (!ghost) L([[12, 74, 0.3], [24, 92, 1], [52, 96, 0.8], [80, 84, 0.2]], 7, INK, 0.3);
    },
    // a stroke that hits: the brush and the ink flying off it
    strike: () => {
      if (!ghost) {
        L([[4, 66, 0.4], [30, 88, 1.2], [66, 86, 1], [97, 58, 0.2]], 15, INK, 0.35);
        for (const [x, y, w] of [[88, 80, 7], [95, 42, 5], [76, 95, 5]]) L([[x, y, 1], [x + 1.5, y + 1, 1]], w, INK, 0);
      }
      at(8, -6, 0.86, PIC.brush);
    },
    ember: () => {
      for (const [x, y, q] of [[30, 58, 22], [70, 56, 22], [50, 78, 24]]) {
        P([[x - q * 0.6, y - 4], [x - 4, y - q * 0.62], [x + q * 0.55, y - q * 0.3], [x + q * 0.6, y + q * 0.35], [x, y + q * 0.55], [x - q * 0.55, y + q * 0.35]], RED, { deep: 7 });
        if (!ghost) L([[x - q * 0.3, y, 0.5], [x, y - 3, 1], [x + q * 0.3, y + 3, 0.5]], 3.6, GOLD[2], 0.2);
      }
      flame(50, 44, 34, 17, 0);
      spark(20, 26, 8, GOLD, 5, 0, 2.2);
      spark(80, 22, 8, GOLD, 5, 0.4, 2.2);
    },
    magnet: () => {
      // a bright jade, smaller ones fly to it
      const gem = (x, y, r) => P([[x, y - r, 1], [x + r * 0.72, y - r * 0.3, 1], [x + r * 0.72, y + r * 0.4, 1], [x, y + r, 1], [x - r * 0.72, y + r * 0.4, 1], [x - r * 0.72, y - r * 0.3, 1]], JADE, { soft: false, deep: r * 0.36, line: r > 20 ? 4.2 : 3 });
      for (const [x, y, r] of [[14, 22, 11], [88, 20, 10], [12, 80, 10], [88, 82, 12]]) {
        const a = Math.atan2(50 - y, 50 - x);
        for (const q of [-5, 5]) L([[x + 13 * cos(a) - q * sin(a), y + 13 * sin(a) + q * cos(a), 0.3], [x + 27 * cos(a) - q * sin(a) * 0.6, y + 27 * sin(a) + q * cos(a) * 0.6, 1]], 3.4, JADE[0], 0.2);
        gem(x, y, r);
      }
      gem(50, 50, 33);
      if (!ghost) for (const p of [[[50, 18], [50, 82]], [[27, 40], [50, 34], [73, 40]], [[27, 63], [50, 57], [73, 63]]]) L(p, 2.6, JADE[1], 0.05);
    },
  };
  function paint(g, key, size, o = {}) {
    G = g;
    K = size / 100;
    n = 0;
    ghost = !!o.ghost;
    const f = PIC[key];
    if (!f) return false;
    g.save();
    g.lineCap = g.lineJoin = 'round';
    if (ghost) g.globalAlpha = 0.45;
    if (o.master && !ghost) {
      // the last step stands on a burst of gold
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * TAU + 0.1,
          l = i % 2 ? 49 : 44;
        L([[50 + 30 * cos(a), 50 + 30 * sin(a), 1], [50 + l * cos(a), 50 + l * sin(a), 0.3]], 7, i % 2 ? GOLD[0] : RED[0], 0.25);
      }
      at(13, 13, 0.74, f);
    } else at(2.5, 2.5, 0.95, f);
    g.restore();
    return true;
  }
  return { PIC, paint, RED, GOLD, BLUE, JADE, ROSE, INK };
})();
const drawThing = (g, key, size, o) => THING.paint(g, key, size, o);
const thingWas = new Map();
// What was copied from a stored picture while the graphics chip was gone (the page `Paused` opens at that moment) is empty and nobody tells it: paint it again
on('chipback', () => {
  thingWas.clear();
  setTimeout(() => document.querySelectorAll('canvas').forEach((c) => c.thing && safely(c.thing)), 700);
});
function thingPic(key, size, o = {}) {
  const d = paper.dpr(),
    px = Math.round(size * d),
    id = key + px + (o.master ? 'm' : '') + (o.ghost ? 'g' : ''),
    c = document.createElement('canvas');
  c.width = c.height = px;
  c.style.width = c.style.height = size + 'px';
  if (!thingWas.has(id)) {
    if (thingWas.size > 160) thingWas.clear();
    const q = document.createElement('canvas');
    q.width = q.height = px;
    drawThing(q.getContext('2d'), key, px, o);
    thingWas.set(id, q);
  }
  c.getContext('2d').drawImage(thingWas.get(id), 0, 0);
  c.thing = () => {
    const g = c.getContext('2d');
    g.clearRect(0, 0, px, px);
    drawThing(g, key, px, o);
  };
  paper.again(c, c.thing);
  return c;
}
