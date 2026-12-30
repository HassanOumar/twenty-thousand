// ───────── the reels of the pairs (weapons/cards.js shows them). Each shows the one new thing that neither of the two could do alone.
{
  const P = (name, f) => (HOW[name] = f);
  // draws on top of what the film already paints
  const also = (f, paint) => {
    const was = f.paint;
    f.paint = (g, t, h) => {
      was?.(g, t, h);
      paint(g, t, h);
    };
  };
  const dies = (f, die) => {
    const was = f.die;
    f.die = (p) => min(was ? was(p) : 9, die(p));
  };
  // those near a way, when something passes there: at(t) → [x, y]
  const swept = (at, t0, t1, r) => (p) => {
    for (let t = t0; t < t1; t += 0.04) if (hypot(at(t)[0] - p[0], at(t)[1] - p[1]) < r) return t;
    return 9;
  };
  const line = (a, b, t0, t1) => (t) => [lerp(a[0], b[0], clamp((t - t0) / (t1 - t0), 0, 1)), lerp(a[1], b[1], clamp((t - t0) / (t1 - t0), 0, 1))];
  // a stroke of lightning at `at` from a to b; who stands at b breaks
  const zap = (f, at, a, b, r = 8) => {
    f.bang(at + 0.05, b[0], b[1], r, 'indigo');
    also(f, (g, t) => {
      if (t < at || t > at + 0.32) return;
      const n = 5,
        p = [];
      for (let k = 0; k <= n; k++) p.push([lerp(a[0], b[0], k / n) + (k % n ? (k % 2 ? 4 : -4) : 0), lerp(a[1], b[1], k / n) + (k % n ? (k % 2 ? -3 : 3) : 0)]);
      stroke(g, p, 3.4, TINT.indigo, (at + 0.32 - t) * 5);
    });
  };
  const wave = (f, at, x, y, r, pig = 'gold') => also(f, (g, t) => t > at && t < at + 0.45 && stroke(g, ringAt(x, y, ((t - at) / 0.45) * r), 4, TINT[pig], 1.2 - (t - at) * 2.4));
  P('Star wheels', (f) => {
    HOW.spikes(f, 5, 1);
    const p = starAt(75, 52, 25);
    for (const k of [0, 2, 4, 6, 8]) {
      const c = p[k],
        at = line(c, [75 + (c[0] - 75) * 3.6, 52 + (c[1] - 52) * 3.6], 1.3, 2.3);
      dies(f, swept(at, 1.3, 2.3, 9));
      also(f, (g, t) => t > 1.3 && cartwheel(g, ...at(t), t * 14));
    }
  });
  P('Carousel', (f) => {
    f.ring(ringAt(75, 50, 24, 26, 2), 1.85);
    f.t1 = 0.85;
    const at = (k) => (t) => [75 + cos(t * 7 + k * 2.09) * 28, 50 + sin(t * 7 + k * 2.09) * 26];
    for (let k = 0; k < 3; k++) {
      dies(f, swept(at(k), 0.85, 1.8, 9));
      also(f, (g, t) => t > 0.85 && t < 1.85 && cartwheel(g, ...at(k)(t), t * 14));
    }
  });
  P('Double gong', (f) => {
    HOW.echo(f, 2);
    wave(f, 0.95, 75, 50, 66);
    wave(f, 1.37, 75, 50, 78);
    f.down = (p, t) => t > 1.15 && hypot(p[0] - 75, p[1] - 50) < 62;
  });
  P('Grand salute', (f) => {
    f.ring(ringAt(75, 52, 19, 26, 2), 0.85);
    for (let k = 0; k < 12; k++) f.shot(0.95 + k * 0.07, 0.42, 75, 50, 75 + cos(k * 2.4) * (30 + k * 2.6), 52 + sin(k * 2.4) * (20 + k * 1.8), 26, ['rose', 'gold', 'indigo', 'vermilion'][k % 4], 12);
  });
  P('Ice storm', (f) => {
    HOW.frost(f, 3, 1);
    f.at = (t) => onWay(ringAt(75, 50, 16, 26, 2), t / 0.85);
    [[108, 30], [42, 32], [112, 66], [40, 70], [76, 88]].forEach((b, k) => zap(f, 1.35 + k * 0.16, [b[0] - 8, -6], b, 16));
  });
  P('Endless knot', (f) => {
    const c = [[24, 34], [58, 64], [92, 36], [126, 66]].map(([x, y], k) => ringAt(x, y, 15, 18, k % 2 ? -2.4 : 2.4));
    f.way = c.flat();
    f.t1 = 1.4;
    f.trail = true;
    c.forEach((p, k) => {
      f.shapes.push([0.38 + k * 0.35, p, 'vermilion']);
      const m = [[24, 34], [58, 64], [92, 36], [126, 66]][k];
      f.shapes.push([1.95 - k * 0.12, scaled(p, ...m, 1.55), 'gold']);
    });
  });
  P('Burning tiger', (f) => {
    HOW.tiger(f, 1, 1);
    f.shapes.push([0.9, ringAt(62, 34, 21), 'vermilion'], [1.8, ringAt(112, 62, 21), 'vermilion']);
  });
  P('Night sky', (f) => {
    HOW.fall(f, 1, 1);
    [[132, 20], [82, 16], [132, 50], [84, 52]].forEach((b, k) => {
      f.bang(2.02 + k * 0.05, ...b, 15);
      also(f, (g, t) => {
        const q = (t - 1.62) / (0.4 + k * 0.05);
        if (q > 0 && q < 1) paperLamp(g, lerp(106, b[0], q), lerp(30, b[1], q) - 24 * sin(q * PI));
      });
    });
  });
  P('Storm mill', (f) => {
    HOW.pull(f, 5, 2);
    const at = (k) => (t) => {
      const q = clamp((t - 0.7) / 1.1, 0, 1),
        r = 32 * (1 - 0.7 * q * q);
      return [75 + cos(t * 9 + k * 1.257) * r, 50 + sin(t * 9 + k * 1.257) * r * 0.9];
    };
    for (let k = 0; k < 5; k++) {
      dies(f, swept(at(k), 0.7, 1.7, 7));
      also(f, (g, t) => t > 0.7 && t < 1.9 && stroke(g, ringAt(...at(k)(t), 5.5, 8, t * 20).slice(0, 5), 4, TINT.malachite));
    }
  });
  // something long and red that runs along a way
  const runner = (f, p, t0, t1) => {
    const at = (t) => onWay(p, (t - t0) / (t1 - t0));
    dies(f, swept(at, t0, t1, 11));
    also(f, (g, t) => {
      if (t < t0 || t > t1 + 0.1) return;
      stroke(g, Array.from({ length: 12 }, (_, q) => at(max(t0, t - q * 0.03))), 8, TINT.vermilion);
      disc(g, ...at(t), 6, TINT.gold);
    });
  };
  P('Dragon road', (f) => {
    const p = ringAt(96, 48, 22, 26, 2.6),
      way = [[10, 84], [34, 60], [58, 74], ...p];
    f.ring(p, 1);
    f.way = way;
    runner(f, [...scaled(p, 96, 48, 1.35), [58, 74], [34, 60], [10, 84]], 1.1, 2.2);
  });
  P('Live wire', (f) => {
    f.way = [[10, 30], [45, 62], [85, 34], [140, 66]];
    f.t1 = 1.1;
    f.trail = true;
    for (let k = 0; k < 7; k++) {
      const a = onWay(f.way, 0.08 + k * 0.14);
      zap(f, 0.5 + k * 0.2, a, [a[0] + (k % 2 ? 9 : -5), a[1] + (k % 2 ? 26 : -26)], 11);
    }
  });
}
