// ───────── places and crowds the tale is played in, painted in depth.
//   cast.rubble(P, x0, x1, y, o)    broken clay soldiers one recognises: y the ground they lie on. o: n pieces, seed, deep: how far they come towards us below y (1.5), high: how high they
//        are heaped (0.7), s: how large a head is (0.62), lit: [x, y, how far, how strong] a light among them, eyes 0 to 1: embers that still glow in some, t
//   cast.crack(P, x, y, w, h, o)    the earth is torn open: x, y the middle of the opening, w broad at the top, h deep. o: light 0 to 1 from below, col, open 0 to 1, seed, t, roots, col2: the earth
//   cast.shadow(P, x, y, h, o)      the great shadow with the crown on a wall, its foot at y. o: tremble, reach (0 to 1, how far its sleeves are stretched out; reach2 the other one), boy 0 to 1: how much of the child
//        one guesses, a: how dark, lean, turn, t
//   cast.workshop(P, o)             the master's workshop, seen from the middle: the floor is at −2.6 (o.floor). o: winter (snow at the window), evening 0 to 1, stove 0 to 1, part 0 to 1, table: false, t
//   cast.crowd(P, x0, x1, y, h, o)  villagers. o: n, seed, look 0 to 1 (up), cheer 0 to 1, grey 0 to 1, back: true, t
Object.assign(
  cast,
  (() => {
    const { E, rnd, keep, thing, finger, HAIR } = cast,
      { F, S, isDark } = cast.kit,
      CLAY = [0.62, 0.45, 0.35],
      DARKCLAY = [0.43, 0.3, 0.24],
      span = (n, f) => Array.from({ length: n }, (_, k) => f(k, n > 1 ? k / (n - 1) : 0.5));

    // ── what is left of the soldiers. Every piece is about 1 large, its middle at 0, 0; i: how dark, e: its ember
    const face = way('-.42 .1, -.4 -.2, -.24 -.45, .02 -.52, .27 -.43, .41 -.18, .42 .12, .3 .4, .02 .5, -.27 .41'),
      cap = way('-.44 .06, -.41 .3, -.2 .5, .04 .55, .29 .46, .43 .24, .44 .06, .33 .24, .05 .33, -.26 .26'),
      knot = E(0.12, 0.6, 0.14, 0.14, 9),
      chest = way('-.62 -.42, -.66 .1, -.55 .5, -.2 .62, .22 .6, .4 .42, .3 .26, .46 .1, .3 -.12, .42 -.36, .1 -.5, -.25 -.44'),
      tube = way('-.62 -.12, -.6 .16, -.1 .2, .3 .27, .62 .17, .66 -.14, .3 -.27, -.1 -.2'),
      boot = way('-.2 .5, .16 .52, .2 .02, .55 -.14, .56 -.32, -.2 -.32, -.24 0'),
      shards = span(6, (j) => span(7, (k) => [cos((k / 7) * TAU) * (0.38 + 0.2 * rnd(k, j)), sin((k / 7) * TAU) * (0.26 + 0.2 * rnd(k, j + 9))])),
      BROWN = [0.2, 0.12, 0.095];
    const mark = (P, p, w = 0.04, a = 0.9, col = BROWN) => isDark() || P.stroke(p, { w, col, k: 1, pure: true, a, dry: 0.15, seed: 2 });
    const pieces = {
      head(P, i, e, k, light) {
        F(P, knot, { col: DARKCLAY, ink: i + 0.1, key: 0.38 });
        F(P, face, { col: CLAY, ink: i * 0.8, ink2: i + 0.25, soft: true, key: 0.48, tint: light });
        F(P, cap, { col: DARKCLAY, ink: i + 0.05, ink2: i + 0.2, soft: true, key: 0.4 });
        for (const s of [-1, 1]) {
          if (e > 0.02) P.push(s * 0.17, 0.02, 0, 0.1, 0.055), P.fill(keep('emb', () => E(0, 0, 1, 1, 10)), { col: cast.EMBER, k: 1, a: e, flat: true, body: 0, pure: true }), P.pop(); // prettier-ignore
          mark(P, [[s * 0.07, 0.05, 0.6], [s * 0.17, e > 0.02 ? 0.09 : 0.0, 1], [s * 0.29, 0.05, 0.6]], 0.045); // prettier-ignore
          mark(P, [[s * 0.06, 0.18, 0.8], [s * 0.18, 0.19, 1], [s * 0.31, 0.11, 0.4]], 0.045);
          mark(P, [[s * 0.02, -0.2, 0.8], [s * 0.13, -0.22, 1], [s * 0.2, -0.29, 0.5]], 0.05);
        }
        mark(P, [[-0.01, 0.02, 0.3], [0.04, -0.12, 1], [-0.03, -0.13, 0.5]], 0.03, 0.7);
        mark(P, [[0.36, 0.34, 0.5], [0.24, 0.2, 1], [0.32, 0.06, 0.7], [0.2, -0.06, 0.3]], 0.025);
        if (e > 0.05 && !isDark()) P.glow(0, 0.02, 0.75, 'fire', 0.34 * e);
      },
      // hollow: the back of a head, one looks into it
      bowl(P, i, e, k, light) {
        F(P, face, { col: CLAY, ink: i, ink2: i + 0.3, soft: true, key: 0.48, tint: light });
        F(P, keep('hollow', () => way('-.3 .2, -.33 -.02, -.2 -.2, .03 -.26, .24 -.18, .33 .02, .26 .24, .12 .16, .02 .3, -.12 .18')), { col: DARKCLAY, ink: 1.1, ink2: 0.7, key: 0.4, soft: true, body: 0, tint: e > 0.02 ? [[0, -0.1, 0.4, 0.3, 'fire', 0.7 * e, 1, 'add']] : undefined }); // prettier-ignore
        if (e > 0.05 && !isDark()) P.glow(0, 0, 0.6, 'fire', 0.28 * e);
      },
      chest(P, i, e, k, light) {
        F(P, chest, { col: DARKCLAY, ink: i + 0.15, ink2: i + 0.45, soft: true, key: 0.43, tint: light });
        for (let r = 0; r < 3; r++)
          for (let q = 0; q < 3; q++) {
            if ((q === 2 && r === 0) || rnd(q * 3 + r, k) > 0.86) continue;
            F(P, keep(['pl', q, r].join(), () => E(-0.4 + q * 0.26, -0.24 + r * 0.27, 0.14, 0.15, 4, 0.785)), { col: CLAY, ink: i * 0.7, ink2: i + 0.12, key: 0.5 + ((q + r) & 1) * 0.06, body: 0.4 }); // prettier-ignore
          }
      },
      arm(P, i, e, k, light) {
        // a bent sleeve with an open hand
        F(P, tube, { col: CLAY, ink: i + 0.05, ink2: i + 0.4, soft: true, key: 0.46, tint: light });
        F(P, keep('armhole', () => E(-0.61, 0.02, 0.05, 0.14, 10)), { col: DARKCLAY, ink: 1.4, key: 0.3, body: 0 });
        P.push(0.62, 0, 0.5, 0.62);
        pieces.hand(P, i, 0, k, light);
        P.pop();
        mark(P, [[-0.4, 0.12, 0.3], [-0.1, 0.02, 1], [0.25, 0.1, 0.4]], 0.025, 0.6); // prettier-ignore
      },
      hand(P, i, e, k, light) {
        const q = [CLAY[0] * (1 - i * 0.45), CLAY[1] * (1 - i * 0.45), CLAY[2] * (1 - i * 0.42)];
        for (let f = 0; f < 4; f++) finger(P, [[0.12, -0.16 + f * 0.11, 0.15], [0.42, -0.2 + f * 0.13, 0.13], [0.62 - 0.06 * abs(f - 1.6), -0.12 + f * 0.13, 0.1]], q, 0.44 + (f % 2) * 0.09, { id: 'rh' + f }); // prettier-ignore
        F(P, keep('rpalm', () => way('-.3 -.2, -.32 .16, -.05 .3, .2 .26, .24 -.18, 0 -.26')), { col: q, ink: 0, ink2: 0.2, soft: true, key: 0.5, tint: light });
        finger(P, [[-0.1, 0.22, 0.15], [0.05, 0.42, 0.13], [0.2, 0.5, 0.1]], q, 0.58, { id: 'rht' });
      },
      boot(P, i, e, k, light) {
        F(P, boot, { col: DARKCLAY, ink: i + 0.1, ink2: i + 0.4, soft: true, key: 0.44, tint: light });
        F(P, keep('boothole', () => E(-0.02, 0.5, 0.18, 0.06, 10)), { col: DARKCLAY, ink: 1.5, key: 0.3, body: 0 });
      },
      shard(P, i, e, k, light) {
        const p = shards[k % 6];
        P.push(0.03, -0.05);
        F(P, p, { col: DARKCLAY, ink: i + 0.5, key: 0.35, body: 0.2 }); // its broken edge
        P.pop();
        F(P, p, { col: CLAY, ink: i * 0.8, ink2: i + 0.3, key: 0.42 + (k % 3) * 0.05, body: 0.5, tint: light });
        if (k % 7 === 3) S(P, keep('rmark', () => span(15, (a, u) => [cos(u * 6 + 1.7) * 0.12, sin(u * 6 + 1.7) * 0.12, 1])), { w: 0.035, col: 'gold', dry: 0.1, even: 0.2, a: 0.8 }); // prettier-ignore
      },
    };
    function rubble(P, x0, x1, y, o = {}) {
      const { n = Math.round((abs(x1 - x0) * 5) / (o.s || 0.62)), seed = 1, deep = 1.5, high = 0.7, s = 0.62, lit, eyes = 0, t = 0 } = o,
        heap = (x) => high * (0.42 + 0.3 * sin(x * 1.1 + seed * 2.3) + 0.16 * sin(x * 2.7 + seed)), // the line of the heaps against what is behind
        id = ['rubble', x0, x1, y, n, seed, deep, high, s].join(),
        list = keep(id, () => {
          // rows from far to near, each a little lower and larger; between what one recognises there is always more of what one does not
          const l = [],
            rows = max(3, Math.round(deep / (s * 0.42)) + 1),
            all = span(rows, (r, d) => (x1 - x0) / (s * (0.62 + 0.55 * d))).reduce((a, b) => a + b),
            thin = clamp(n / all, 0.15, 2.5);
          for (let r = 0; r < rows; r++) {
            const d = r / (rows - 1),
              m = Math.round(((x1 - x0) / (s * (0.62 + 0.55 * d))) * (r ? thin : max(1.5, thin * 1.6)));
            for (let i = 0; i < m; i++) {
              const k = l.length,
                pick = rnd(k, seed + 1),
                kind = pick < 0.17 ? 'head' : pick < 0.27 ? 'chest' : pick < 0.36 ? 'arm' : pick < 0.42 ? 'bowl' : pick < 0.49 ? 'hand' : pick < 0.54 ? 'boot' : 'shard',
                size = s * (0.68 + 0.5 * d) * (kind === 'shard' ? 0.5 + 0.55 * rnd(k, seed + 7) : kind === 'chest' ? 1.3 : 1.02),
                x = lerp(x0, x1, ((i + r * 0.41 + 0.8 * rnd(k, seed + 2)) / m) % 1),
                up = (1 - d) ** 1.6 * heap(x) * (r ? 0.7 + 0.3 * rnd(k, seed + 4) : 0.96);
              l.push({
                kind,
                k,
                d,
                size,
                x,
                y: y - deep * d * (0.92 + 0.16 * rnd(k, seed + 9)) + up + size * 0.1,
                turn: kind === 'head' ? (rnd(k, seed + 3) - 0.5) * 2.4 : kind === 'chest' ? (rnd(k, seed + 3) - 0.5) * 1.6 : rnd(k, seed + 3) * 6.28,
                flip: rnd(k, seed + 5) > 0.5 ? 1 : -1,
                ember: kind === 'head' ? 0.7 + 0.3 * rnd(k, seed + 6) : kind === 'bowl' && rnd(k, seed + 6) > 0.4 ? 0.6 : 0,
                glows: rnd(k, seed + 8), // the last ones go out late
              });
            }
          }
          return l;
        }),
        mound = keep(id + 'm', () => [
          ...span(33, (k, u) => {
            const x = lerp(x0 - 1, x1 + 1, u);
            return [x, y + heap(x) * min(1, u * 9) * min(1, (1 - u) * 9)];
          }),
          [x1 + 1, y - deep - 3],
          [x0 - 1, y - deep - 3],
        ]);
      // behind and between them everything is dust and dark
      F(P, mound, { col: DARKCLAY, ink: o.ink ?? 0.85, ink2: (o.ink ?? 0.85) + 0.9, key: 0.24, soft: false, body: 0.2 });
      const spears = keep(id + 's', () => span(max(2, Math.round(n / 22)), (k) => [lerp(x0, x1, rnd(k, seed + 20)), rnd(k, seed + 21), (rnd(k, seed + 22) - 0.5) * 1.5]));
      const every = floor(list.length / spears.length);
      list.forEach((q, i) => {
        if (i % every === 3 && floor(i / every) < spears.length) {
          const [X, d, a] = spears[floor(i / every)];
          P.push(X, y - deep * 0.55 * d, a * 0.7, s * 1.1);
          S(P, way('0 -.3 1, .03 1.2 1, 0 2.5 .9'), { w: 0.07, col: [0.3, 0.2, 0.14], k: 1, dry: 0.3, seed: 3 });
          F(P, way('-.09 2.45, 0 3.05, .09 2.45, 0 2.3'), { col: 'pale', ink: 0.35, ink2: 0.6, key: 0.9 });
          S(P, way('-.1 2.36 1, .02 2.28 1, .12 2.36 1'), { w: 0.09, col: 'red', dry: 0.4 });
          P.pop();
        }
        if (!P.sees(q.x, q.y, q.size)) return;
        let ink = 0.46 - 0.2 * q.d,
          light;
        if (lit) {
          const d = hypot(q.x - lit[0], q.y - lit[1]) / (lit[2] || 3),
            l = exp(-d * d * 1.6) * (lit[3] ?? 1);
          ink = max(0.08, ink - 0.26 * l) + 0.42 * (1 - l);
          if (l > 0.06 && !isDark()) {
            const a = atan2(lit[1] - q.y, lit[0] - q.x) - q.turn;
            light = [[cos(a) * 0.6 * q.flip, sin(a) * 0.6, 1.0, 1.0, 'fire', 0.42 * l, 1, 'add']];
          }
        }
        if (!isDark()) P.soft(q.x, q.y - q.size * 0.32, q.size * 0.85, q.size * 0.34, 'ink', 0.6, { pure: true });
        P.push(q.x, q.y, q.turn, q.size * q.flip, q.size);
        pieces[q.kind](P, ink, q.ember && eyes > 0 ? q.ember * clamp(eyes * 1.4 - q.glows * 0.4, 0, 1) * (0.9 + 0.1 * sin(t * 1.7 + q.k)) : 0, q.k, light);
        P.pop();
      });
    }

    // ── the crack
    function crack(P, x, y, w, h, o = {}) {
      const { light = 0, col = 'fire', open = 1, seed = 1, t = stage.t, roots = 1 } = o,
        earth = o.col2 || [0.44, 0.34, 0.27],
        N = 15;
      if (open <= 0.01) return;
      // both edges go down in teeth that would fit into each other; `u` 0 above, 1 below
      const side = (s, inset, d) =>
          keep(['crackside', s, inset, d, seed, w, h].join(), () =>
            span(N, (k, u) => {
              const tooth = (rnd(k, seed) - 0.5) * 0.36 * (k ? 1 : 0.2) + (rnd(k, seed + 3) - 0.5) * 0.1 * s,
                wide = 0.5 * (1 - u) ** 0.8 + (k === 0 ? 0.13 : 0);
              return [(s * max(0.0, wide - min(wide * 0.92, inset * (0.35 + 0.65 * (1 - u)) * (0.75 + 0.5 * rnd(k, seed + 5 + d)))) + tooth * min(1, u * 4 + 0.2) * min(1, (1 - u) * 5) * 0.62) * w, -u * h * (1 - d * 0.03)];
            }),
          ),
        hole = (inset, d) => keep(['crackhole', inset, d, seed, w, h].join(), () => [...side(-1, inset, d), ...[...side(1, inset, d)].reverse()]);
      P.push(x, y, 0, open, 1);
      const glow = light * (0.93 + 0.07 * sin(t * 1.3));
      // turf, brown earth, stones and gravel, the dark: every layer a little farther in
      const layers = [
        [0, earth, 0.05, 0.25, 0.75],
        [0.07, [earth[0] * 0.78, earth[1] * 0.7, earth[2] * 0.68], 0.12, 0.45, 0.55],
        [0.13, [earth[0] * 0.52, earth[1] * 0.45, earth[2] * 0.47], 0.35, 0.8, 0.72],
        [0.2, [0.12, 0.09, 0.1], 1.2, 2.4, 0.4],
      ];
      layers.forEach(([inset, c, i1, i2, key], d) => {
        const lamp = glow > 0.01 && !isDark() ? [[0, -h * 1.0, w * 1.1, h * (0.95 - 0.06 * d), col, glow * [0.16, 0.24, 0.36, 0.8][d], 1, 'add']] : undefined;
        F(P, hole(inset, d), { col: c, ink: i1 * (1 - 0.4 * glow), ink2: i2 * (1 - 0.6 * glow), key, body: 0.2, tint: lamp });
      });
      if (!isDark()) {
        // stones that stick out of the walls, and lines of soil
        for (let k = 0; k < 12; k++) {
          const s = k % 2 ? 1 : -1,
            i = 1 + floor(rnd(k, seed + 30) * (N - 5)),
            q = side(s, 0.035 + 0.09 * rnd(k, seed + 31), 1)[i];
          P.push(q[0], q[1] - 0.03 * h * rnd(k, seed + 32), rnd(k, 33) * 3, w * (0.03 + 0.035 * rnd(k, 34)), w * (0.022 + 0.02 * rnd(k, 35)));
          F(P, keep('stone' + (k % 4), () => span(7, (a) => [cos((a / 7) * TAU) * (0.8 + 0.4 * rnd(a, k)), sin((a / 7) * TAU) * (0.8 + 0.4 * rnd(a, k + 3))])), { col: [0.66, 0.6, 0.53], ink: 0.15, ink2: 0.5, soft: true, key: 0.85 }); // prettier-ignore
          P.pop();
        }
        for (const s of [-1, 1]) {
          const a = side(s, 0, 0),
            b = side(s, 0.13, 2);
          for (let k = 2; k < N - 4; k += 2) S(P, [[a[k][0], a[k][1] - 0.02 * h, 0.6], [(a[k][0] + b[k][0]) / 2, a[k][1] - 0.035 * h, 1], [b[k][0], b[k][1] - 0.02 * h, 0.4]], { w: 0.016 * w + 0.01, a: 0.5, dry: 0.6, seed: k }); // prettier-ignore
        }
        // roots reach out over the gap and stir a little
        if (roots)
          for (let k = 0; k < 9; k++) {
            const s = k % 2 ? 1 : -1,
              i = 1 + (k % 5),
              q = side(s, 0.02, 0)[i],
              l = w * (0.16 + 0.2 * rnd(k, seed + 40)) * roots,
              sw = 0.03 * w * sin(t * 1.1 + k * 1.7);
            P.stroke([[q[0] + s * 0.03 * w, q[1] + 0.02 * h, 1.2], [q[0] - s * l * 0.45, q[1] - 0.01 * h - l * 0.12, 0.9], [q[0] - s * l * 0.72 + sw * 0.5, q[1] - l * 0.6, 0.6], [q[0] - s * l * 0.66 + sw, q[1] - l * 1.25, 0.25]], { w: 0.02 + 0.022 * w, col: [0.33, 0.23, 0.17], k: 1, dry: 0.35, seed: k }); // prettier-ignore
            if (k % 3 === 0) P.stroke([[q[0] - s * l * 0.4, q[1] - l * 0.1, 0.8], [q[0] - s * l * 0.95 + sw * 0.6, q[1] - l * 0.35, 0.3]], { w: 0.012 + 0.012 * w, col: [0.33, 0.23, 0.17], k: 1, dry: 0.35, seed: k + 20 }); // prettier-ignore
          }
        // the turf hangs over the edge
        for (let k = 0; k < 16; k++) {
          const s = k % 2 ? 1 : -1,
            X = s * w * (0.6 + 0.03 * k * rnd(k, seed + 50)),
            l = 0.05 + 0.07 * rnd(k, seed + 51);
          S(P, [[X, 0.01, 1], [X - s * l * 0.4, l * 0.7, 0.8], [X - s * l * 1.3, l * (0.7 - 0.9 * rnd(k, 52)), 0.2]], { w: 0.026, dry: 0.3, a: 0.85, seed: k }); // prettier-ignore
        }
        if (glow > 0.02) {
          P.glow(0, -h * 0.55, w * 1.1, col, 0.42 * glow);
          P.glow(0, 0.15, w * 1.5, col, 0.3 * glow);
          for (let k = 0; k < 9; k++) {
            // dust in the light
            const u = (t * (0.07 + 0.05 * rnd(k, 61)) + rnd(k, 60)) % 1,
              X = (rnd(k, 62) - 0.5) * w * 0.55 + 0.05 * w * sin(t + k);
            P.dot(X, lerp(-h * 0.8, h * 0.16, u), 0.014, 0.014, col, glow * sin(u * PI) * 0.9, 0.6);
          }
        }
        // now and then a crumb falls
        for (let k = 0; k < 3; k++) {
          const u = ((t + k * 1.9) % 5.3) / 1.3;
          if (u < 1) P.dot((k - 1) * w * 0.26, -0.1 - u * u * h * 0.9, 0.022, 0.018, [0.4, 0.3, 0.24], 1 - u);
        }
      }
      P.pop();
    }

    // ── the great shadow. One outline from the crown to the hem, so that it can be soft at its edge
    // half of it, from the top of the crown down: [great, child]
    const HALF = [
      [way('0 1.0, .13 1.0, .245 .992, .262 .955, .105 .955, .098 .885, .088 .845, .07 .8, .054 .772, .1 .742, .19 .69, .235 .6, .25 .46, .3 .24, .37 .02, .2 -.01, 0 -.015'),
       way('0 1.0, .16 1.0, .305 .99, .325 .94, .16 .935, .165 .83, .168 .73, .13 .635, .07 .585, .1 .565, .145 .535, .17 .47, .18 .36, .225 .18, .285 .02, .15 -.01, 0 -.015')], // prettier-ignore
    ][0];
    const way1 = (x0, y0, x1, y1) => [[x0 - 0.002, y0], [x1 - 0.002, y1], [x1 + 0.002, y1], [x0 + 0.002, y0]]; // prettier-ignore
    const SHADE = [0.03, 0.025, 0.04];
    const widen = (p, d) =>
      p.map((e, i) => {
        const b = p[(i + p.length - 1) % p.length],
          f = p[(i + 1) % p.length],
          l = hypot(f[0] - b[0], f[1] - b[1]) || 1;
        return [e[0] - ((f[1] - b[1]) / l) * d, e[1] + ((f[0] - b[0]) / l) * d];
      });
    function wallShadow(P, x, y, h, o = {}) {
      const { tremble = 0, reach = 0, boy = 0, a = 1, lean = 0, turn = 1, t = stage.t } = o,
        reach2 = o.reach2 ?? reach * 0.7,
        q = tremble,
        // the crown sits askew on the child
        body = (() => {
          const right = HALF[0].map((p, i) => [lerp(p[0], HALF[1][i][0], boy), lerp(p[1], HALF[1][i][1], boy)]),
            half = [...right.slice(0, 5), ...P.curve(right.slice(5), false, 3)], // the crown has corners, the child under it has none
            all = [...half, ...half.slice(1, -1).reverse().map(([u, v]) => [-u, v])]; // prettier-ignore
          return all.map(([u, v]) => {
            const c = max(0, v - 0.62),
              slip = boy * 0.16 * c;
            return [u + slip * 0.6 + q * (0.0065 * sin(t * 8.3 + v * 9) + 0.004 * sin(t * 13.1 - v * 14)) + 0.006 * sin(t * 1.2) * v, v - (c > 0.2 ? u * slip * 1.4 : 0) + 0.004 * sin(t * 1.6) * v];
          });
        })(),
        arms = [[1, reach], [-1, reach2]].filter(([, r]) => r > 0.01).map(([s, r]) => armShadow(s, r, boy, t, q)); // prettier-ignore
      P.push(x, y, 0, h * turn, h);
      P.push(0, 0, -lean);
      // the lamp is near and small: the edge is blurred
      const f = { col: SHADE, pure: true, a: 0.99 * a, flat: true, body: -1, feather: 0.034 };
      P.fill(widen(body, -0.006), f);
      for (const p of arms) P.fill(P.curve(p, true, 4), f);
      // strings of pearls swing before and behind the face
      const w = lerp(0.25, 0.31, boy);
      for (let k = 0; k < 8; k++) {
        const s = k < 4 ? 1 : -1,
          X = s * (w - 0.035 * (k % 4)),
          top = 0.955 - 0.02 * boy - s * boy * 0.03,
          sw = 0.012 * sin(t * 1.7 + k * 0.3) + q * 0.006 * sin(t * 11 + k),
          L = 0.135;
        P.fill(way1(X, top, X + sw, top - L), { ink: 3, a: 0.5 * a, flat: true, body: -1, feather: 0.005 });
        for (let j = 1; j < 5; j++) P.soft(X + (sw * j) / 4, top - (L * j) / 4, 0.0135, 0.0145, SHADE, 0.95 * a, { soft: 0.7, pure: true });
      }
      P.pop();
      P.pop();
    }
    // an arm: only a wide sleeve, no hand. r: 0 at the body, 1 stretched out
    function armShadow(s, r, boy, t, q) {
      const S0 = [s * lerp(0.17, 0.13, boy), lerp(0.66, 0.52, boy)],
        a = 0.42 + 1.22 * r + 0.02 * sin(t * 1.1) + q * 0.02 * sin(t * 9),
        L = lerp(0.42, 0.29, boy) * (0.8 + 0.2 * r),
        dir = [s * sin(a), -cos(a)],
        n = [-dir[1] * s, dir[0] * s], // over the arm
        W = [S0[0] + dir[0] * L, S0[1] + dir[1] * L],
        at = (u, v) => [S0[0] + dir[0] * L * u + n[0] * v, S0[1] + dir[1] * L * u + n[1] * v],
        low = 0.15 * lerp(1, 0.6, boy);
      return [at(-0.3, -0.02), at(0.06, 0.03), at(0.5, 0.036), at(0.97, 0.03), [W[0] - dir[0] * 0.02, W[1] - low], [lerp(S0[0], W[0], 0.55), lerp(S0[1], W[1], 0.55) - low * 0.85], [S0[0] * 0.75, S0[1] - 0.2], [S0[0] * 0.3, S0[1] - 0.16]]; // prettier-ignore
    }

    // ── the workshop: a warm room full of paper tubes
    const WOOD = [0.5, 0.33, 0.2],
      TUBES = ['red', 'gold', 'malachite', 'indigo', 'rose', [0.75, 0.62, 0.45]];
    const plank = (P, x0, y0, x1, y1, o = {}) => F(P, keep(['plank', x0, y0, x1, y1].join(), () => [[x0, y0], [x0 + 0.02, y1], [x1 - 0.015, y1 + 0.02], [x1, y0 - 0.015]]), { col: WOOD, ink: 0.18, ink2: 0.5, key: 0.6, body: 0.4, ...o }); // prettier-ignore
    function workshop(P, o = {}) {
      const { winter = 0, evening = 0, stove = 0.8, t = stage.t, part = 1, floor: y = -2.6 } = o,
        q = (a, b) => ramp(a, b, part);
      P.push(0, y + 2.6);
      if (!isDark()) {
        // the wall: lime wash over boards, warmer towards the stove, dark up under the roof
        P.soft(0, 3.6, 13, 3.4, [0.42, 0.32, 0.25], 0.55 * q(0, 0.4) * (1 - 0.3 * evening), { how: 'mul' });
        P.soft(5.6, -0.8, 6.5, 4.2, [1, 0.78, 0.52], (evening > 0.5 ? 0.12 : 0.35 + 0.3 * stove) * q(0, 0.5), { how: evening > 0.5 ? 'add' : 'mul' });
        for (const [X, k] of [[-7.9, 1], [-4.35, 0.7], [-0.7, 0.8], [3.15, 0.7], [7.3, 1]]) S(P, [[X, -2.6, 1], [X + 0.03, 1, 1.1], [X, 4.8, 1]], { w: 0.2, col: WOOD, dry: 0.45, a: 0.75 * k, part: q(0, 0.5), even: 0.2, seed: 3 }); // prettier-ignore
      }
      plank(P, -12, 3.35, 12, 3.72, { part: q(0, 0.5) }); // the beam things hang from
      // the floor: boards that run away from us
      F(P, way('-13 -2.6, 13 -2.6, 13 -8, -13 -8'), { col: WOOD, ink: 0.12, ink2: 0.75, key: 0.45, part: q(0, 0.4), body: 0.3, tint: [[5.2, -2.6, 5, 1.6, 'fire', 0.28 * stove, 1, 'add']] }); // prettier-ignore
      for (let k = -9; k <= 9; k++) S(P, [[k * 0.95, -2.62, 0.5], [k * 1.35, -4, 0.8], [k * 1.75, -5.4, 1]], { w: 0.035, a: 0.6, dry: 0.45, even: 0.2, seed: k + 20, part: q(0.1, 0.5) }); // prettier-ignore
      S(P, way('-13 -2.6 1, 0 -2.58 1, 13 -2.6 1'), { w: 0.06, dry: 0.5, part: q(0, 0.5) });

      // a round window with a lattice: night, stars or snow
      P.push(1.35, 1.45);
      const sky = winter ? [0.33, 0.4, 0.52] : [0.15, 0.2, 0.36],
        dusk = lerp(0.1, 0.75, evening);
      F(P, keep('winframe', () => E(0, 0, 1.24, 1.24, 30)), { col: WOOD, ink: 0.25, ink2: 0.5, key: 0.75, part: q(0.1, 0.6) });
      F(P, keep('winsky', () => E(0, 0, 1.08, 1.08, 30)), { col: sky, ink: dusk, ink2: dusk * 0.6, key: 0.5, part: q(0.15, 0.6), body: 0, tint: winter ? [[0, -1.1, 1.4, 0.8, [0.95, 0.97, 1], 0.7, 0.8, 'over']] : [[0.4, 0.45, 0.32, 0.32, [1, 0.93, 0.75], 0.9, 0.35, 'over']] }); // prettier-ignore
      if (part >= 0.6 && !isDark()) {
        for (let k = 0; k < (winter ? 26 : 9); k++) {
          const v = winter ? (rnd(k, 5) + t * (0.05 + 0.05 * rnd(k, 6))) % 1 : rnd(k, 5),
            Y = 1 - 2 * v,
            X = (rnd(k, 7) * 2 - 1) * 0.98 + (winter ? 0.06 * sin(t * 0.9 + k) : 0);
          if (X * X + Y * Y < 1.05) P.dot(X, Y, winter ? 0.02 + 0.014 * rnd(k, 8) : 0.014, undefined, 'white', winter ? 0.95 : 0.8);
        }
        if (winter) F(P, keep('sill', () => way('-1.0 -.42, -.98 -.62, -.72 -.84, -.3 -1.04, .2 -1.06, .66 -.88, .96 -.58, .7 -.62, .3 -.72, -.2 -.66, -.62 -.56')), { col: 'white', ink: 0.02, ink2: 0.12, key: 0.8, soft: true, body: 0.4 }); // prettier-ignore
      }
      for (const p of [[[-0.36, -1.02, 1], [-0.36, 1.02, 1]], [[0.36, -1.02, 1], [0.36, 1.02, 1]], [[-1.02, -0.36, 1], [1.02, -0.36, 1]], [[-1.02, 0.36, 1], [1.02, 0.36, 1]]]) S(P, p, { w: 0.075, col: WOOD, dry: 0.15, even: 0.1, part: q(0.3, 0.7) }); // prettier-ignore
      P.pop();

      // shelves on the left: rockets, rolls of paper, jars of powder
      for (let r = 0; r < 3; r++) {
        const Y = -0.35 + r * 1.22;
        plank(P, -7.7, Y - 0.12, -2.35, Y, { part: q(0.05 + r * 0.05, 0.5 + r * 0.05) });
        for (const X of [-7.0, -3.0]) S(P, [[X, Y - 0.12, 1], [X - 0.02, Y - 0.42, 0.8], [X + 0.24, Y - 0.13, 0.5]], { w: 0.06, col: WOOD, dry: 0.2, part: q(0.2, 0.6) }); // prettier-ignore
        let X = -7.45;
        for (let k = 0; X < -2.7; k++) {
          const v = rnd(k + r * 17, 11),
            c = TUBES[floor(rnd(k + r * 17, 12) * 6)],
            on = q(0.25 + 0.03 * k, 0.6 + 0.03 * k);
          if (v < 0.52) {
            // a tube with a coloured band and a fuse
            const hh = 0.42 + 0.36 * rnd(k, r + 13),
              w = 0.17;
            P.push(X + w / 2, Y, (rnd(k, r + 14) - 0.5) * 0.07);
            F(P, keep('tube' + Math.round(hh * 20), () => [[-w / 2, 0], [-w / 2, hh], [w / 2, hh], [w / 2, 0]]), { col: c, ink: 0.05, ink2: 0.25, key: 0.75 + (k % 2) * 0.12, part: on, body: 0.3, tint: [[w / 2, hh / 2, w * 0.6, hh, [0.5, 0.42, 0.45], 0.7, 1]] }); // prettier-ignore
            F(P, keep('band' + Math.round(hh * 20), () => [[-w / 2, hh * 0.6], [-w / 2, hh * 0.78], [w / 2, hh * 0.78], [w / 2, hh * 0.6]]), { col: 'white', ink: 0.05, key: 0.9, part: on, body: 0.3 }); // prettier-ignore
            S(P, [[0, hh, 1], [0.02, hh + 0.08, 0.7], [0.07, hh + 0.12, 0.3]], { w: 0.022, dry: 0.1, part: on });
            P.pop();
            X += w + 0.045;
          } else if (v < 0.78) {
            // rolls of paper, seen from their ends
            for (const [a, b] of [[0.14, 0.13], [0.41, 0.13], [0.275, 0.35]]) {
              F(P, keep(['roll', a, b].join(), () => E(a, b, 0.13, 0.13, 14)).map(([u, w]) => [u + X, w + Y]), { col: 'white', k: 0.8, ink: 0.06, ink2: 0.2, key: 0.8 + a * 0.3, part: on });
              S(P, [[X + a + 0.07, Y + b, 1], [X + a, Y + b + 0.07, 1], [X + a - 0.06, Y + b, 1], [X + a, Y + b - 0.05, 1], [X + a + 0.03, Y + b, 0.6]], { w: 0.016, a: 0.7, dry: 0.2, part: on }); // prettier-ignore
            }
            X += 0.62;
          } else {
            P.push(X + 0.2, Y);
            F(P, keep('jar', () => way('-.15 0, -.2 .16, -.17 .33, -.09 .4, -.1 .46, .1 .46, .09 .4, .17 .33, .2 .16, .15 0')), { col: [0.36, 0.42, 0.42], ink: 0.15, ink2: 0.45, soft: true, key: 0.85, part: on, tint: [[-0.08, 0.26, 0.09, 0.12, [1, 1, 0.95], 0.16, 1, 'add']] }); // prettier-ignore
            S(P, way('-.12 .43 1, 0 .41 1, .12 .43 1'), { w: 0.05, col: 'red', dry: 0.1, part: on });
            P.pop();
            X += 0.46;
          }
        }
      }
      // brushes hang from the beam, and a bundle of herbs of fire: strings with paper stars
      for (let k = 0; k < 6; k++) {
        const X = 3.45 + k * 0.3,
          l = 0.42 + 0.2 * rnd(k, 21),
          a = 0.03 * sin(t * 0.9 + k * 0.8);
        P.push(X, 3.36, a);
        S(P, [[0, 0, 1], [0, -l, 1]], { w: 0.02, dry: 0, even: 0.1, part: q(0.3, 0.6) });
        P.push(0, -l - 0.32, PI, 0.62);
        if (part > 0.5) thing(P, 'brush', 0, 0, 1, t);
        P.pop();
        P.pop();
      }
      if (o.lantern !== 0) S(P, [[-1.35, 3.36, 1], [-1.35, 3.0, 1]], { w: 0.025, dry: 0, even: 0.1, part: q(0.3, 0.6) }), cast.lantern(P, -1.35, 2.62 + 0.0, 1.5, { col: 'gold', lit: 0.25 + 0.6 * evening, sway: 0.03 * sin(t * 0.8), k: q(0.3, 0.7) });

      // the stove: clay, with a mouth full of embers and a kettle that steams
      P.push(5.75, -2.6);
      F(P, keep('stovepipe', () => way('.55 1.4, .56 7, .86 7, .86 1.4')), { col: [0.3, 0.27, 0.27], ink: 0.35, ink2: 0.6, key: 0.6, part: q(0.1, 0.6) });
      F(P, keep('stove', () => way('-1.15 0, -1.12 .8, -.95 1.38, -.6 1.6, .6 1.62, 1.0 1.4, 1.16 .8, 1.18 0')), { col: [0.62, 0.43, 0.33], ink: 0.12, ink2: 0.5, soft: true, key: 0.8, part: q(0.1, 0.6), tint: [[0, 0.55, 0.85, 0.75, 'fire', 0.5 * stove, 1, 'add']] }); // prettier-ignore
      F(P, keep('stovemouth', () => way('-.48 .16, -.5 .56, -.26 .84, .1 .86, .42 .66, .48 .16')), { col: [0.2, 0.08, 0.05], ink: 0.9, ink2: 0.2, key: 0.5, soft: true, part: q(0.2, 0.6), body: 0, tint: [[0, 0.1, 0.62, 0.5, [1.5, 0.55, 0.13], stove, 1, 'over'], [0, 0.08, 0.36, 0.26, [1.7, 1.15, 0.45], 0.9 * stove, 1, 'over']] }); // prettier-ignore
      if (!isDark() && part >= 0.6) {
        const f = stove * (0.94 + 0.06 * sin(t * 2.3) + 0.03 * sin(t * 5.1));
        P.glow(0, 0.4, 2.3, 'fire', 0.42 * f);
        for (let k = 0; k < 4; k++) S(P, [[-0.36 + k * 0.23, 0.2, 1.2], [-0.28 + k * 0.2, 0.3 + 0.05 * (k % 2), 0.7]], { w: 0.1, col: [0.22, 0.1, 0.07], dry: 0.3, seed: k });
      }
      F(P, keep('kettle', () => way('-.42 1.62, -.5 1.86, -.36 2.1, -.12 2.18, .14 2.17, .34 2.06, .46 1.84, .38 1.62')), { col: [0.28, 0.28, 0.3], ink: 0.25, ink2: 0.6, soft: true, key: 0.95, part: q(0.3, 0.7) });
      S(P, way('-.44 1.8 1, -.68 1.98 .8, -.78 2.14 .7'), { w: 0.12, dry: 0.1, part: q(0.3, 0.7) });
      S(P, way('-.34 2.08 1, -.2 2.46 1, .16 2.47 1, .32 2.06 1'), { w: 0.05, dry: 0.1, part: q(0.3, 0.7) });
      if (part >= 0.7) steam(P, -0.8, 2.22, 0.9 * stove, t);
      P.pop();
      // a chest stands on the floor
      if (o.table !== false) {
        plank(P, -7.6, -2.6, -5.5, -1.62, { part: q(0.15, 0.6), key: 0.7 });
        plank(P, -7.7, -1.62, -5.4, -1.46, { part: q(0.15, 0.6), key: 0.85 });
        S(P, way('-6.6 -1.86 1, -6.45 -1.98 1, -6.3 -1.86 1'), { w: 0.05, col: 'gold', dry: 0.1, part: q(0.4, 0.7) });
      }
      P.pop();
    }
    // steam, smoke: a thread that curls and thins out
    function steam(P, x, y, k, t, s = 1, col = [0.96, 0.95, 0.93]) {
      if (k <= 0.02 || isDark()) return;
      for (let j = 0; j < 6; j++) {
        const u = (t * 0.22 + j / 6) % 1;
        P.soft(x + s * (0.16 * sin(t * 0.8 + u * 4.5) * u - 0.1 * u), y + s * 1.35 * u, s * (0.1 + 0.34 * u), s * (0.13 + 0.3 * u), col, 0.34 * k * sin(PI * min(1, u * 1.15)) ** 0.8, { pure: true });
      }
    }

    // ── villagers. Everybody is somebody: a colour, a size, something on the head, something to do
    const WEAR = [[0.24, 0.36, 0.5], [0.36, 0.5, 0.42], [0.62, 0.4, 0.32], [0.66, 0.56, 0.36], [0.5, 0.36, 0.48], [0.3, 0.44, 0.46], [0.56, 0.5, 0.44], [0.42, 0.33, 0.28]], // prettier-ignore
      CLOTH = [[0.2, 0.28, 0.42], [0.8, 0.78, 0.72], [0.28, 0.4, 0.36]],
      GOWN = way('-.06 .72, -.145 .67, -.165 .45, -.2 .12, -.19 .03, 0 .02, .19 .03, .2 .12, .165 .45, .145 .67, .06 .72'),
      HOOD = way('-.12 .8, -.135 .92, -.06 1.0, .05 1.0, .12 .93, .115 .86, .03 .925, -.07 .88'),
      SLV = way('-.045 .02, .045 .02, .07 -.24, .02 -.27, -.05 -.25');
    function villager(P, x, y, h, k, o) {
      const { look = 0, cheer = 0, grey = 0, back = false, t = 0, seed = 1 } = o,
        r = (i) => rnd(k, seed + i),
        child = r(1) > 0.8,
        kind = floor(r(2) * 5), // 0 a bun, 1 a straw hat, 2 a cloth on the head, 3 grey-haired and bent, 4 a topknot
        s = h * (child ? 0.6 : 0.9 + 0.16 * r(3)),
        glad = clamp(cheer * 1.5 - 0.5 * r(4), 0, 1),
        hop = glad * max(0, sin(t * (4.2 + r(5)) + r(6) * 6)) * 0.05,
        up = clamp(look * 1.3 - 0.3 * r(7), 0, 1),
        dress = WEAR[floor(r(8) * 8)],
        c = grey > 0 ? dress.map((v) => lerp(v, 0.5, grey)) : dress,
        bent = kind === 3 ? 0.14 : 0,
        turn = r(9) > 0.5 ? 1 : -1,
        near = P.near() * s,
        big = sm(1.1, 2.2, near);
      P.push(x, y + hop * s, 0, s * turn, s);
      P.push(0, 0, -bent + 0.03 * sin(t * 1.1 + k) + 0.05 * up);
      const arm = (sd, a, key) => {
        P.push(sd * 0.1, 0.655, sd * a);
        P.push(0, -0.27);
        F(P, keep('vh', () => E(0, 0, 0.034, 0.036, 8)), { col: 'skin', k: 1 - grey, key: 0.7 });
        P.pop();
        F(P, SLV, { col: c, ink: 0.12, ink2: 0.3, soft: big > 0, key });
        P.pop();
      };
      // their arms hang; some point up at what they see, and all who are glad
      const point = 0.12 + (2.4 + 0.15 * sin(t * 5 + k)) * max(r(10) > 0.7 ? up : 0, glad);
      arm(-1, 0.12, 0.55);
      F(P, GOWN, { col: c, ink: 0.03, ink2: 0.3, soft: true, key: 0.62 });
      S(P, way('-.165 .44 1, 0 .42 1, .165 .44 1'), { w: 0.035, dry: 0.2, a: 0.8 });
      if (big > 0) S(P, way('.04 .7 .6, .02 .5 1, .03 .1 .4'), { w: 0.012, a: 0.6 * big, dry: 0.4 });
      P.push(0, 0.72, 0.5 * up - bent);
      F(P, keep('vhead', () => E(0, 0.115, 0.108, 0.12, 14)), { col: back ? HAIR : 'skin', k: 1 - grey, ink: 0.02, ink2: 0.1, key: 0.8, soft: true });
      if (!isDark()) {
        const hair = kind === 3 ? [0.88, 0.86, 0.82] : HAIR;
        if (!back) {
          if (near > 0.45)
            for (const e of [0.0, 0.066]) {
              if (glad > 0.5 && big > 0.2) P.stroke([[e - 0.016, 0.098, 0.7], [e, 0.112, 1], [e + 0.016, 0.098, 0.7]], { w: 0.012, col: [0.1, 0.07, 0.07], k: 1, pure: true, dry: 0 }); // prettier-ignore
              else P.dot(e, 0.105 + 0.01 * up, 0.012, 0.018, [0.1, 0.07, 0.07]);
            }
          if (big > 0) {
            for (const e of [-0.04, 0.085]) P.soft(e, 0.065, 0.035, 0.024, [1, 0.6, 0.52], 0.55 * big * (1 - grey), { how: 'mul' });
            if (glad > 0.4 || up > 0.5) P.dot(0.036, 0.047, 0.016, 0.006 + 0.01 * max(glad, 0.6 * up), [0.5, 0.15, 0.12], big);
            else P.stroke([[0.012, 0.047, 0.5], [0.036, 0.042, 1], [0.058, 0.047, 0.5]], { w: 0.01, col: [0.5, 0.25, 0.18], k: 1, a: big, pure: true, dry: 0 }); // prettier-ignore
          }
        }
        P.push(0, -0.72);
        if (kind === 1 && !child) cast.hat(P, 0, 0.945, 0.62, 0.02, { tip: max(0.05, 1 - 1.6 * up), k: 1 - grey, red: 0.0 });
        else {
          const cloth = CLOTH[floor(r(13) * 3)].map((v) => lerp(v, 0.5, grey));
          if (kind === 2 && !child) for (const [e, f] of [[-0.2, 0.8], [-0.175, 0.74]]) P.stroke([[-0.11, 0.88, 1], [(e - 0.11) / 2, (0.9 + f) / 2, 1], [e, f, 0.5]], { w: 0.04, col: cloth, k: 1, dry: 0.15 }); // its knot at the back
          F(P, HOOD, { col: kind === 2 && !child ? cloth : hair, ink: kind === 2 && !child ? 0 : 0.1, ink2: 0.15, soft: true, key: 0.88, body: 0 });
          if (kind === 0 || kind === 4 || child) P.push(kind === 0 ? -0.09 : 0, kind === 0 ? 0.97 : 1.02, 0, 0.045), F(P, keep('vbun', () => E(0, 0, 1, 1, 9)), { col: hair, ink: 0.1, key: 0.7, body: 0 }), P.pop(); // prettier-ignore
        }
        P.pop();
      }
      P.pop();
      arm(1, point, 0.74);
      P.pop();
      P.pop();
    }
    function crowd(P, x0, x1, y, h, o = {}) {
      const { n = max(3, Math.round((abs(x1 - x0) / h) * 2.1)), seed = 1, t = stage.t } = o,
        at = typeof y === 'function' ? y : () => y,
        list = keep(['crowd', x0, x1, h, n, seed].join(), () =>
          span(n, (k, u) => ({ k, x: lerp(x0, x1, clamp(u + (rnd(k, seed + 60) - 0.5) * (0.9 / n), 0, 1)), d: rnd(k, seed + 61) })).sort((a, b) => a.d - b.d),
        );
      for (const q of list) if (P.sees(q.x, at(q.x) + h / 2, h * 0.8)) villager(P, q.x, at(q.x) - (q.d - 0.5) * 0.22 * h, h * (0.94 + 0.12 * q.d), q.k, { ...o, t, seed });
    }
    return { rubble, crack, wallShadow, workshop, steam, crowd, villager, piece: (P, kind, ink = 0.3, eye = 0, k = 0) => pieces[kind](P, ink, eye, k) };
  })(),
);
