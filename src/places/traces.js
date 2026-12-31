// ───────── what the boy has left lying about: two or three small things in every place, never spoken of. Whoever comes back after the third night
// (the great shadow belongs to a child) knows whose they are. What is gold is his. Soldiers walk through them, nothing here stops anybody.
// Colours of the shapes as in weapons/toys.js: 0 paper, 1 vermilion, 2 gold, 3 malachite, 4 rose, 5 indigo, 6 ink, 7 pale ice, 8 flame
const traces = (() => {
  const shapes1 = {},
    shape = (name, count, build) => {
      const m = new Mesh();
      build(m);
      shapes1[name] = { m, count };
    };
  // a soldier for a small hand, with a gold sash
  shape('clayman', 14, (m) =>
    m
      .lathe(
        [
          [0.2, 0],
          [0.15, 0.36],
        ],
        7,
        0,
        0,
      )
      .lathe(
        [
          [0.17, 0.34],
          [0.17, 0.41],
        ],
        7,
        0,
        2,
      )
      .lathe(
        [
          [0.15, 0.41],
          [0.13, 0.6],
          [0.05, 0.66],
        ],
        7,
        0,
        0,
      )
      .lathe(
        [
          [0.06, 0.64],
          [0.12, 0.74],
          [0.1, 0.84],
          [0, 0.89],
        ],
        7,
        0,
        0,
      )
      .lathe(
        [
          [0.06, 0.88],
          [0.05, 0.98],
          [0, 1.0],
        ],
        5,
        0,
        6,
      )
      // two eyes, red cheeks, a mouth, two blue arms and a spear with a gold point
      .box(0.045, 0.765, 0.112, 0.016, 0.024, 0.012, 0, 6)
      .box(-0.045, 0.765, 0.112, 0.016, 0.024, 0.012, 0, 6)
      .box(0.078, 0.715, 0.094, 0.02, 0.015, 0.012, 0, 4)
      .box(-0.078, 0.715, 0.094, 0.02, 0.015, 0.012, 0, 4)
      .box(0, 0.695, 0.11, 0.026, 0.008, 0.012, 0, 1)
      .box(0.175, 0.49, 0.05, 0.035, 0.12, 0.045, 0, 5)
      .box(-0.175, 0.49, 0.05, 0.035, 0.12, 0.045, 0, 5)
      .box(0.2, 0.52, 0.11, 0.014, 0.52, 0.014, 0, 6)
      .spike([0.2, 1.02, 0.11], [0.2, 1.24, 0.11], 0.045, 0, 2),
  );
  // a clay bowl with a wick that burns
  shape('nightlamp', 2, (m) =>
    m
      .lathe(
        [
          [0.16, 0],
          [0.11, 0.08],
          [0.3, 0.24],
          [0.34, 0.33],
          [0.2, 0.27],
          [0, 0.26],
        ],
        9,
        0,
        2,
      )
      .lathe(
        [
          [0.02, 0.28],
          [0.1, 0.4],
          [0.07, 0.56],
          [0, 0.76],
        ],
        6,
        0,
        8,
      ),
  );
  // a dragon boat as long as an arm: the Serpent was one
  shape('dragonboat', 1, (m) => {
    const y = (z) => 0.12 + 0.16 * z * z,
      w = (z) => 0.36 * (1 - 0.72 * z * z);
    for (let k = 0; k < 8; k++) {
      const a = -1 + k / 4,
        b = a + 0.25;
      for (const s of [-1, 1]) {
        m.quad([0, y(a) - 0.12, a * 1.2], [0, y(b) - 0.12, b * 1.2], [s * w(b), y(b) + 0.2, b * 1.2], [s * w(a), y(a) + 0.2, a * 1.2], 2);
        m.quad(
          [s * w(a) * 1.04, y(a) + 0.2, a * 1.2],
          [s * w(b) * 1.04, y(b) + 0.2, b * 1.2],
          [s * w(b), y(b) + 0.28, b * 1.2],
          [s * w(a), y(a) + 0.28, a * 1.2],
          1,
        );
      }
      if (k % 2) m.box(0, y(a) + 0.16, a * 1.2, w(a) * 0.95, 0.025, 0.07, 0, 6);
    }
    m.spike([0, 0.3, 1.1], [0, 0.95, 1.42], 0.13, 0, 2)
      .spike([0, 0.86, 1.28], [0, 0.78, 1.8], 0.14, 0, 2)
      .spike([0, 0.98, 1.36], [0, 1.3, 1.02], 0.06, 0, 6)
      .spike([0, 0.34, -1.1], [0, 0.95, -1.5], 0.11, 0, 2);
  });
  // shoes, side by side as one puts them down who is told to be tidy
  shape('shoes', 1, (m) => {
    for (const s of [-1, 1])
      m.box(s * 0.17, 0.05, 0, 0.115, 0.05, 0.27, 0, 6)
        .box(s * 0.17, 0.16, -0.1, 0.11, 0.07, 0.16, 0, 2, 0.9)
        .box(s * 0.17, 0.13, 0.14, 0.11, 0.05, 0.12, 0, 2, 0.75);
  });
  // a bare foot, on the ground
  shape('print', 26, (m) => {
    const oval1 = (x, z, a, b) => {
      for (let k = 0; k < 6; k += 2) {
        const p = (q) => [x + sin((q / 6) * TAU) * a, 0.03, z + cos((q / 6) * TAU) * b];
        m.quad([x, 0.03, z], p(k), p(k + 1), p(k + 2), 6);
      }
    };
    oval1(0, 0.05, 0.075, 0.11);
    oval1(0, -0.13, 0.055, 0.07);
    for (let k = 0; k < 4; k++) oval1(-0.065 + k * 0.045, 0.2 - k * 0.02, 0.022, 0.028);
  });
  // two people and a great star, drawn on the ground: a big one with a hat, a small one, and what they saw together
  const drawing = (ink) => (m) => {
    const y = 0.035,
      go = (pts, c, w = 0.07) => {
        for (let k = 1; k < pts.length; k++) {
          const [a, b] = [pts[k - 1], pts[k]],
            l = hypot(b[0] - a[0], b[1] - a[1]) || 1,
            [u, v] = [((b[1] - a[1]) / l) * w, (-(b[0] - a[0]) / l) * w];
          m.quad([a[0] + u, y, a[1] + v], [a[0] - u, y, a[1] - v], [b[0] - u, y, b[1] - v], [b[0] + u, y, b[1] + v], c);
        }
      },
      round = (x, z, r, c, w) =>
        go(
          Array.from({ length: 11 }, (_, k) => [x + sin(k * 0.64) * r * (1 + 0.05 * sin(k * 2)), z + cos(k * 0.64) * r]),
          c,
          w,
        );
    // the big one
    go(
      [
        [-1.5, 1.7],
        [-1.36, 0.8],
        [-1.2, 1.72],
      ],
      ink,
    );
    go(
      [
        [-1.36, 0.85],
        [-1.33, 0.1],
      ],
      ink,
    );
    go(
      [
        [-1.85, 0.62],
        [-1.33, 0.32],
        [-0.82, 0.78],
      ],
      ink,
    );
    round(-1.32, -0.14, 0.24, ink);
    go(
      [
        [-1.95, -0.26],
        [-1.3, -0.72],
        [-0.7, -0.24],
        [-1.95, -0.26],
      ],
      ink,
    );
    // the small one, holding on, in gold
    go(
      [
        [-0.62, 1.72],
        [-0.52, 1.25],
        [-0.4, 1.7],
      ],
      2,
      0.08,
    );
    go(
      [
        [-0.52, 1.3],
        [-0.5, 0.95],
      ],
      2,
      0.08,
    );
    go(
      [
        [-0.82, 0.78],
        [-0.5, 1.06],
        [-0.16, 0.86],
      ],
      2,
      0.08,
    );
    round(-0.5, 0.75, 0.18, 2, 0.08);
    // and the light
    for (let k = 0; k < 11; k++) {
      const a = (k / 11) * TAU,
        r = k % 2 ? 0.86 : 1.12;
      go(
        [
          [1.15 + sin(a) * 0.34, -0.75 + cos(a) * 0.34],
          [1.15 + sin(a) * r, -0.75 + cos(a) * r],
        ],
        k % 3 ? 1 : 2,
        0.08,
      );
    }
    go(
      [
        [1.05, 1.7],
        [1.2, 1.1],
        [1.12, 0.6],
      ],
      ink,
      0.05,
    );
  };
  shape('chalkday', 1, drawing(6));
  shape('chalknight', 1, drawing(0));
  shape('smallkite', 1, (m) => {
    m.quad([0, 0.14, 0.95], [0.72, 0, 0.2], [0, -0.1, -0.85], [-0.72, 0, 0.2], 2);
    m.quad([0, 0.13, 0.5], [0.2, 0.08, 0.2], [0, 0.04, -0.1], [-0.2, 0.08, 0.2], 1);
    for (let k = 0; k < 4; k++) {
      const z = -1.05 - k * 0.42,
        x = 0.16 * sin(k * 1.9);
      m.box(x * 0.6, -0.1 - k * 0.02, z + 0.2, 0.02, 0.02, 0.2, 0, 6).box(x, -0.08 - k * 0.02, z, 0.17, 0.03, 0.07, 0, k % 2 ? 1 : 2);
    }
  });
  const crown1 = (m, y, r) => {
    m.lathe(
      [
        [r, y],
        [r * 1.12, y + 0.14],
      ],
      10,
      0,
      2,
    );
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU;
      m.spike([sin(a) * r * 1.06, y + 0.1, cos(a) * r * 1.06], [sin(a) * r * 1.3, y + 0.36, cos(a) * r * 1.3], 0.075, 0, 2);
    }
  };
  // a man of snow with a crown of paper
  shape('snowman', 1, (m) => {
    m.lathe(
      [
        [0.4, 0],
        [0.62, 0.22],
        [0.64, 0.45],
        [0.42, 0.82],
        [0.2, 0.9],
      ],
      12,
      0,
      0,
    )
      .lathe(
        [
          [0.2, 0.82],
          [0.4, 0.98],
          [0.44, 1.18],
          [0.3, 1.44],
          [0, 1.52],
        ],
        12,
        0,
        0,
      )
      .box(0.15, 1.24, 0.41, 0.05, 0.05, 0.04, 0, 6)
      .box(-0.15, 1.24, 0.41, 0.05, 0.05, 0.04, 0, 6)
      .spike([0, 1.12, 0.4], [0.03, 1.08, 0.74], 0.06, 0, 1)
      .spike([0.5, 0.6, 0.05], [1.05, 1.0, 0.15], 0.045, 0, 6)
      .spike([-0.5, 0.6, 0.05], [-1.0, 0.86, 0.2], 0.045, 0, 6);
    crown1(m, 1.42, 0.3);
  });
  // all that the snow of the mountains leaves of it
  shape('snowcrown', 1, (m) => crown1(m, 0, 0.3));
  // a shield with a rope: it makes a good sledge
  shape('sledge', 1, (m) => {
    const y = (z) => 0.08 + (z > 0.35 ? (z - 0.35) ** 2 * 0.9 : 0);
    for (let k = 0; k < 7; k++) {
      const a = -0.95 + k * 0.29,
        b = a + 0.29,
        w = (z) => 0.44 * sqrt(max(0.12, 1 - (z / 1.25) ** 4));
      m.quad([-w(a), y(a) + 0.05, a], [w(a), y(a) + 0.05, a], [w(b), y(b) + 0.05, b], [-w(b), y(b) + 0.05, b], k % 6 ? 1 : 2);
      for (const s of [-1, 1])
        m.quad([s * w(a), y(a) + 0.05, a], [s * (w(a) + 0.07), y(a) + 0.13, a], [s * (w(b) + 0.07), y(b) + 0.13, b], [s * w(b), y(b) + 0.05, b], 2);
    }
    for (const s of [-1, 1]) m.spike([s * 0.3, 0.45, 1.05], [s * 0.05, 0.05, 1.9], 0.025, 0, 6);
  });
  // paper, folded nine times
  shape('paperboat', 9, (m) => {
    for (const s of [-1, 1]) {
      m.quad([0, 0, -0.42], [0, 0, 0.42], [s * 0.36, 0.42, 0.1], [s * 0.36, 0.42, -0.1], 0);
      m.quad([0, 0, 0.42], [0, 0.52, 1.05], [s * 0.36, 0.42, 0.1], [s * 0.36, 0.42, 0.1], 0);
      m.quad([0, 0, -0.42], [0, 0.52, -1.05], [s * 0.36, 0.42, -0.1], [s * 0.36, 0.42, -0.1], 0);
      m.quad([s * 0.03, 0.1, -0.42], [s * 0.03, 0.1, 0.42], [s * 0.02, 0.86, 0], [s * 0.02, 0.86, 0], 0);
    }
    m.box(0, 0.8, 0, 0.05, 0.1, 0.05, 0, 1, 0.4);
  });
  // a bed for somebody who is not tall
  shape('bed', 1, (m) => {
    m.box(0, 0.3, 0, 0.62, 0.09, 1.05, 0, 6)
      .box(0, 0.6, -1.08, 0.66, 0.46, 0.06, 0, 1)
      .box(0, 0.42, 1.08, 0.66, 0.2, 0.05, 0, 1)
      .box(0, 0.47, 0.22, 0.6, 0.1, 0.8, 0, 2, 0.94)
      .box(0, 0.47, -0.52, 0.58, 0.09, 0.1, 0, 0, 0.96)
      .box(0.04, 0.5, -0.82, 0.36, 0.1, 0.17, 0, 0, 0.8);
    for (const [x, z] of [[-0.56, -1], [0.56, -1], [-0.56, 1], [0.56, 1]]) m.box(x, 0.12, z, 0.07, 0.13, 0.07, 0, 6); // prettier-ignore
  });

  // where they are: [shape, x, z, direction, size, height]
  const rows = (x, z, a, n, m, gap) => {
    const l = [];
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const u = (i - (n - 1) / 2) * gap + 0.05 * sin(i * 5 + j * 3),
          v = j * gap;
        l.push(['clayman', x + u * cos(a) + v * sin(a), z - u * sin(a) + v * cos(a), a + 0.2 * sin(i * 3 + j * 7), 1]);
      }
    return l;
  };
  // bare feet on their way: from a to b, a little to and fro
  const steps1 = (a, b, n) =>
    Array.from({ length: n }, (_, k) => {
      const q = k / (n - 1),
        yaw = atan2(b[0] - a[0], b[1] - a[1]),
        s = (k % 2 ? 0.16 : -0.16) + 0.25 * sin(q * 5);
      return ['print', lerp(a[0], b[0], q) + cos(yaw) * s, lerp(a[1], b[1], q) - sin(yaw) * s, yaw + 0.15 * sin(k * 2.3), 1.25];
    });
  const WHERE = {
    pit: () => [...rows(0, -15, 0, 5, 2, 0.95), ['clayman', 0.2, -17.6, 0, 1.6], ['nightlamp', -12, 4, 0, 1.6]],
    river: () => [['dragonboat', -15, 22, 0.9, 1], ['shoes', 28.4, -2.3, -1.3, 1.2], ...steps1([40, -1.7], [29.6, -2.3], 17)],
    town: () => [['chalkday', 14, -10, 0, 1.25]],
    wall: () => [
      ['snowman', wlWalk(-88) + 3, -88, 0.35, 1.15],
      ['sledge', wlWalk(-60) - 3.4, -60, 0.9, 1.15],
    ],
    harbour: () => [[-22, -14], [-9, -24], [3, -12], [12, -30], [21, -19], [30, -8], [-31, -28]].map(([x, z], k) => ['paperboat', x, z, k * 1.7, 1.15]), // prettier-ignore
    palace: () => [
      ['bed', 17.5, -122, 0.25, 1.15],
      ['nightlamp', 19.4, -121.4, 0, 1.1],
      ['chalknight', 17.6, -117.4, 0, 1.15],
      ['clayman', 15.4, -122.6, 0.4, 1.1],
    ],
  };
  let list = [],
    built = null,
    lamps1 = [];
  const me = {
    get list() {
      return list;
    },
  };
  const set = () => {
    list = (WHERE[place.id]?.() || []).map(([name, x, z, a = 0, s = 1, y = 0]) => ({ name, x, z, a, s, y, roll: 0, lean: 0 }));
    lamps1 = list.filter((o) => o.name === 'nightlamp');
  };
  on('place', set);
  on('reset', set);
  const drop = (n) => (list = list.filter((o) => !n.includes(o.name)));
  // the river comes over its banks, the snow over the wall: what lay there is gone, only the crown is still to be seen
  on('dam', (d) => d?.at === 'breaks' && drop(['shoes', 'print']));
  on('avalanche', (d) => {
    const o = d?.great && list.find((q) => q.name === 'snowman');
    if (!o) return;
    drop(['snowman', 'sledge']);
    list.push({ ...o, name: 'snowcrown', y: 0.05, roll: 0.25, lean: 0.2 });
  });
  if (!hasScreen) return me;

  const gather = () => {
    if (!built) {
      built = {};
      for (const k in shapes1) {
        const inst = new Inst(shapes1[k].count, 2);
        built[k] = { inst, mesh: shapes1[k].m.done(inst) };
      }
    }
    for (const k in built) built[k].inst.n = 0;
    for (const o of list) {
      const i = built[o.name].inst;
      let { x, y, z, a, roll, lean } = o;
      if (o.name === 'paperboat') {
        // afloat it rocks and turns, on the sand it lies on its side
        const wet = hbWet(x, z),
          q = (o.wet = lerp(o.wet ?? +wet, +wet, 0.03));
        x += sin(clk * 0.21 + a) * 0.9 * q;
        y = 0.1 * q + 0.07 * sin(clk * 1.3 + a * 3) * q;
        lean = 0.42 * (1 - q) + 0.1 * sin(clk * 1.1 + a) * q;
        roll = 0.07 * sin(clk * 0.9 + a * 2) * q;
        a += 0.35 * sin(clk * 0.17 + a) * q;
      }
      if (i.n < i.max) i.d.set([x, y, z, o.s, a, roll, lean, 0], i.n++ * 8);
    }
    for (const k in built) built[k].inst.send();
  };
  on('drawShadow', (SM) => {
    if (!list.length) return;
    gather();
    pToyS.use({ uVP: SM });
    for (const k in built) if (!/print|chalk/.test(k)) built[k].mesh.draw(built[k].inst.n);
  });
  on('drawSolid', (C) => {
    if (!list.length || !built) return;
    gl.disable(gl.CULL_FACE);
    pToy.use({ ...C, uP1: PIG.vermilion, uP2: PIG.gold, uP3: PIG.malachite, uP4: PIG.rose, uP5: PIG.indigo });
    for (const k in built) if (built[k].inst.n) built[k].mesh.draw(built[k].inst.n);
    gl.enable(gl.CULL_FACE);
  });
  on('lights', () => {
    for (const o of lamps1) {
      const f = 1 + 0.06 * sin(drawT * 7.1 + o.x) + 0.04 * sin(drawT * 12.3);
      light(o.x, o.z, 7, 1.1, 2.6 * f, 1.4 * f, 0.5 * f, 0);
    }
  });
  return me;
})();
