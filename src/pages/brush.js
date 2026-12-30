// ───────── a brush, ink and paper for everything the player reads. Canvas 2D, no fonts, no pictures loaded.
// brush.stroke(g, points, o)   one stroke: points are [x, y, width]; o: { col, dry 0–1, seed, part 0–1 (how much is written) }
// brush.write(g, text, x, y, size, o)   words in the game's own brush letters; y is the base line, size the height of a capital
// brush.wash(g, polygon, col, alpha, seed)   a watery patch of colour      brush.rng(seed)   a random number maker of its own
const brush = (() => {
  const INK = '#1d1714',
    PAPER = '#efe3c8',
    RED = '#c5341c';
  const rng = (seed) => {
    let s = (seed * 7919 + 13) | 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const table = (() => {
    const r = rng(5),
      t = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) t[i] = r();
    return t;
  })();
  // smooth noise, 0 to 1
  const n1 = (x) => {
      const i = floor(x),
        f = x - i,
        u = f * f * (3 - 2 * f);
      return lerp(table[i & 4095], table[(i + 1) & 4095], u);
    },
    n2 = (x, y) => {
      const j = floor(y),
        f = y - j,
        u = f * f * (3 - 2 * f);
      return lerp(n1(x + j * 37.7), n1(x + (j + 1) * 37.7), u);
    };
  // a smooth curve through the points, cut into even steps: [x, y, w, …]
  function curve(p, step) {
    const o = [],
      n = p.length;
    for (let i = 0; i < n - 1; i++) {
      const a = p[max(0, i - 1)],
        b = p[i],
        c = p[i + 1],
        d = p[min(n - 1, i + 2)],
        l = hypot(c[0] - b[0], c[1] - b[1]),
        m = max(1, Math.ceil(l / step));
      for (let k = 0; k < m; k++) {
        const t = k / m,
          t2 = t * t,
          t3 = t2 * t;
        for (let q = 0; q < 3; q++) {
          const v = 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3);
          o.push(q === 2 ? max(0.05, v) : v);
        }
      }
    }
    o.push(...p[n - 1]);
    return o;
  }
  function stroke(g, points, o = {}) {
    const { col = INK, dry = 0.35, seed = 1, part = 1, alpha = 1, rough = 1, angle = 0 } = o;
    if (part <= 0 || points.length < 2) return;
    let wm = 0;
    for (const p of points) wm = max(wm, p[2]);
    const c = curve(points, max(1.2, wm * 0.11)),
      n = c.length / 3,
      s = new Float32Array(n),
      nx = new Float32Array(n),
      ny = new Float32Array(n);
    for (let i = 1; i < n; i++) s[i] = s[i - 1] + hypot(c[i * 3] - c[i * 3 - 3], c[i * 3 + 1] - c[i * 3 - 2]);
    const len = s[n - 1] || 1;
    for (let i = 0; i < n; i++) {
      const a = max(0, i - 1) * 3,
        b = min(n - 1, i + 1) * 3,
        dx = c[b] - c[a],
        dy = c[b + 1] - c[a + 1],
        l = hypot(dx, dy) || 1;
      nx[i] = -dy / l;
      ny[i] = dx / l;
      // a brush held at a slant: thin where it runs along its own edge
      if (angle) {
        const q = 1 - angle + angle * abs(nx[i] * 0.86 + ny[i] * 0.5) * 1.35;
        nx[i] *= q;
        ny[i] *= q;
      }
    }
    const r = rng(seed),
      hairs = clamp(Math.round(wm * 0.85), 3, 54),
      thick = (wm / hairs) * 1.75,
      f = 1 / max(30, wm * 4.2),
      o1 = r() * 900;
    g.save();
    g.strokeStyle = col;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const end = part * len;
    for (let h = 0; h < hairs; h++) {
      const u = hairs > 1 ? (h / (hairs - 1)) * 2 - 1 : 0,
        from = r() * wm * 0.1 * rough,
        till = min(end, len - r() * r() * wm * 0.55 * (0.3 + dry) * rough),
        ink = 0.86 + r() * 0.5 - Math.pow(abs(u), 3) * 0.16,
        wob = r() * 100;
      g.globalAlpha = alpha * (0.8 + 0.2 * r());
      g.beginPath();
      let on = false,
        lw = 0;
      for (let i = 0; i < n; i++) {
        const d = s[i];
        if (d < from) continue;
        if (d > till) break;
        const w = c[i * 3 + 2],
          // round where the brush touches the paper and where it leaves
          cap = min(1, sqrt(max(0, 1 - Math.pow(1 - min(1, (d + wm * 0.12) / (w * 0.55)), 2)))),
          off = u * cap * (w / 2) * (1 + (n1(wob + d * 0.05) - 0.5) * 0.12 * rough),
          wet = ink - dry * (0.12 + 0.95 * Math.pow(d / len, 1.4)) * (0.55 + 0.9 * n1(o1 + d * f * 0.8));
        if (n2(h * 0.61 + o1, d * f + h * 0.13) < wet) {
          const x = c[i * 3] + nx[i] * off,
            y = c[i * 3 + 1] + ny[i] * off;
          on ? g.lineTo(x, y) : g.moveTo(x, y);
          on = true;
          lw = max(lw, w);
        } else on = false;
      }
      g.lineWidth = max(0.5, thick * min(1, 0.45 + (0.55 * lw) / wm));
      g.stroke();
    }
    g.restore();
  }
  // ── the letters. Every stroke is x, y, pressure, x, y, pressure …   base line 0, small letters 48 high, capitals 96.
  const G = {
    T: [70, '2 84 .5 11 90 1.1 38 91 .8 66 97 1.15 72 94 .4|37 91 .7 36 60 1.15 34 26 1.15 31 4 1.35 25 -1 .3'],
    H: [82, '12 98 .5 15 86 1.2 12 44 1.15 9 2 1.1|14 47 .6 40 51 .75 66 55 .7|68 100 .5 70 88 1.2 67 44 1.15 66 4 1.1 72 -1 .4'],
    P: [66, '14 95 .5 16 82 1.2 13 42 1.15 10 0 1.1|12 88 .6 34 98 .8 56 84 1.15 52 60 1.1 30 47 .8 14 48 .4'],
    R: [72, '14 95 .5 16 82 1.2 13 42 1.15 10 0 1.1|12 88 .6 34 98 .8 55 84 1.1 50 62 1 28 50 .7 18 50 .4|28 50 .5 42 28 1.15 60 5 1.25 74 -2 .4'],
    S: [60, '52 82 .6 38 96 .8 18 88 1.05 14 70 1.1 34 52 1.15 50 34 1.2 44 10 1.1 24 0 .9 4 12 .4'],
    W: [100, '6 94 .6 12 84 1.2 22 38 1.1 30 6 .8|30 6 .5 42 48 .6 50 76 .7|50 78 .8 58 40 1.15 66 6 .8|66 6 .5 80 50 .7 94 98 .9'],
    B: [66, '14 95 .5 16 82 1.2 13 42 1.15 11 2 1|10 88 .5 34 97 .8 50 82 1.05 42 60 .9 20 52 .5|20 52 .5 46 50 .9 58 28 1.2 40 4 1.1 11 2 .6'],
    L: [58, '14 96 .5 16 84 1.2 12 44 1.1 10 8 1 24 3 .8 44 5 1 58 12 .3'],
    G: [76, '64 82 .6 46 97 .8 20 84 1.05 8 48 1.2 18 12 1.15 42 0 .9 60 14 .8 64 38 .6|40 42 .5 56 44 .9 76 48 .5'],
    N: [80, '12 2 .6 12 48 1 14 94 .8|14 94 .9 34 56 1.15 62 6 1.1|64 4 .6 65 50 .95 68 100 .9'],
    A: [80, '40 98 .5 28 58 .9 6 0 .9|40 98 .8 52 58 1.2 70 6 1.25 80 0 .4|18 34 .5 38 38 .8 60 38 .5'],
    E: [60, '14 94 .5 16 82 1.15 12 42 1.1 11 6 .9|14 90 .6 32 92 .85 54 97 .5|13 50 .5 30 52 .8 46 55 .45|10 5 .6 32 4 1 58 11 .4'],
    F: [58, '14 95 .5 16 82 1.2 13 42 1.15 10 0 1|14 90 .6 34 92 .9 58 98 .5|13 50 .5 30 52 .85 46 56 .45'],
    D: [76, '14 95 .5 16 82 1.2 13 42 1.15 11 4 .9|8 92 .5 38 96 .85 64 74 1.1 64 36 1.2 42 6 1.05 11 3 .5'],
    C: [70, '62 80 .6 46 96 .8 20 84 1.05 8 48 1.2 16 12 1.15 40 0 .95 64 14 .4'],
    O: [82, '50 97 .7 24 90 1.05 8 50 1.2 20 8 1.15 48 1 .95 72 30 1.1 70 72 1.05 48 97 .8 36 95 .4'],
    M: [98, '10 2 .6 14 50 1 18 94 .8|18 94 .9 32 52 1.1 48 18 .9|48 18 .5 62 56 .7 78 96 .8|78 96 .9 82 50 1.2 84 4 1.1 92 0 .4'],
    Y: [68, '6 94 .6 14 78 1.15 32 50 .9|66 98 .7 50 72 .9 34 48 .9 32 26 1.15 30 2 1.1'],
    I: [30, '14 97 .5 17 84 1.2 14 42 1.15 11 2 1.1 6 -1 .3'],
    J: [56, '18 92 .6 34 95 .8 54 98 .5|42 96 .6 43 60 1.15 40 24 1.2 28 3 1 12 4 .8 4 18 .4'],
    Q: [84, '50 97 .7 24 90 1.05 8 50 1.2 20 8 1.15 48 1 .95 72 30 1.1 70 72 1.05 48 97 .8 36 95 .4|46 28 .6 62 8 1.1 84 -8 .5'],
    U: [78, '12 97 .5 13 70 1.15 12 34 1.2 24 4 1.1 44 4 1 62 28 .9|66 98 .5 66 60 1.15 66 24 1.1 76 0 .5'],
    V: [76, '6 96 .6 16 70 1.15 28 30 1.15 34 2 .9|34 2 .5 48 44 .8 62 82 .9 74 98 .5'],
    X: [76, '10 94 .6 28 66 1.1 48 32 1.2 72 2 .6|68 98 .6 44 58 .9 24 28 .9 4 2 .5'],
    Z: [72, '8 90 .6 34 90 1 62 94 .8|62 94 .6 40 52 .9 8 6 .8|8 6 .6 36 8 1.1 68 2 .5'],
    '?': [50, '8 80 .6 22 98 .9 42 84 1.1 36 60 1 24 46 .8 23 30 .5|20 7 1 23 8 1.1 24 5 1.1 21 3 1.1 19 6 1.1 22 8 1.1 23 6 1'],
    '!': [26, '16 98 .9 14 60 1.1 12 30 .5|10 7 1 13 8 1.1 14 5 1.1 11 3 1.1 9 6 1.1 12 8 1.1 13 6 1'],
    K: [74, '14 97 .5 16 84 1.2 13 42 1.15 10 0 1.1|66 95 .7 44 68 .85 16 44 .5|28 54 .6 44 30 1.15 62 6 1.25 76 0 .4'],
    a: [51, '36 42 .5 22 48 .8 8 34 1.15 7 12 1.15 18 1 .9 30 11 .6 38 28 .45|41 49 .6 41 34 1.2 39 12 1.1 44 0 .85 53 7 .25'],
    b: [52, '12 102 .5 14 88 1.2 11 44 1.1 9 4 .9|10 30 .4 22 46 .7 40 42 1.05 44 20 1.2 30 1 1.05 10 5 .5'],
    c: [44, '38 38 .7 26 48 .8 10 36 1.15 7 14 1.2 18 1 1 40 9 .35'],
    d: [54, '37 40 .5 22 47 .8 8 32 1.15 7 12 1.15 18 1 .9 30 10 .6 40 28 .4|45 103 .5 45 88 1.2 42 44 1.1 41 12 1.1 46 0 .85 55 6 .25'],
    e: [46, '9 25 .5 22 28 .7 37 35 .65 36 45 .7 24 49 .8 10 38 1.05 7 18 1.25 16 2 1.1 30 2 .85 44 13 .3'],
    f: [36, '38 92 .6 28 101 .8 17 88 1.1 15 50 1.15 13 18 1.1 11 -4 .7|2 46 .6 16 49 .85 36 54 .45'],
    g: [52, '37 42 .5 22 48 .8 8 34 1.15 8 14 1.1 18 3 .85 31 13 .6 39 30 .45|42 49 .6 42 30 1.15 40 -4 1.15 28 -30 1 10 -30 .7 3 -18 .3'],
    h: [54, '11 103 .5 14 90 1.2 11 45 1.1 8 1 1|11 27 .4 23 44 .65 36 46 1 41 33 1.2 38 13 1.1 42 0 .9 51 6 .25'],
    i: [26, '10 49 .5 13 38 1.2 10 14 1.1 15 0 .9 24 6 .25|12 71 1 15 68 1.35 18 64 1.1'],
    j: [26, '14 49 .5 17 36 1.15 14 -4 1.1 4 -28 .9 -8 -30 .3|16 71 1 19 68 1.35 22 64 1.1'],
    k: [50, '11 103 .5 14 90 1.2 11 45 1.1 8 1 1|42 48 .7 28 36 .75 12 24 .4|20 30 .5 32 14 1.1 44 1 1.1 54 4 .25'],
    l: [26, '11 103 .5 14 90 1.2 11 45 1.15 10 12 1.1 15 0 .9 25 6 .25'],
    m: [80, '8 50 .6 11 40 1.2 9 14 1.1 8 1 1|10 28 .4 21 44 .65 33 45 1 37 32 1.15 35 2 1|36 28 .4 47 44 .65 60 45 1 65 32 1.2 62 12 1.1 67 0 .9 76 6 .25'],
    n: [54, '8 50 .6 11 40 1.2 9 14 1.1 8 1 1|10 28 .4 22 44 .65 35 46 1 40 33 1.2 38 13 1.1 42 0 .9 51 6 .25'],
    o: [50, '31 49 .7 14 44 1.05 6 24 1.25 14 4 1.1 29 1 .9 43 15 1.05 43 35 1.05 31 49 .8 22 48 .4'],
    p: [52, '9 50 .6 12 38 1.2 10 -2 1.1 8 -34 .9|11 30 .4 24 46 .7 41 42 1.05 45 21 1.2 31 1 1.05 13 4 .5'],
    q: [52, '37 42 .5 22 48 .8 8 34 1.15 8 14 1.1 18 3 .85 31 13 .6 39 30 .45|42 49 .6 43 20 1.15 41 -34 1'],
    r: [40, '8 50 .6 11 40 1.2 9 14 1.1 8 1 1|11 28 .4 22 43 .7 34 49 1.1 40 44 .5'],
    s: [41, '35 41 .5 25 49 .8 12 42 1 14 31 1.05 28 21 1.2 32 9 1.15 20 0 .9 4 7 .4'],
    t: [36, '18 74 .5 19 62 1.1 15 26 1.15 17 6 1 26 1 .75 36 9 .25|1 46 .6 14 49 .9 36 54 .45'],
    u: [55, '8 49 .6 11 38 1.2 9 17 1.1 17 2 .95 31 8 .6 41 24 .45|43 50 .6 44 36 1.2 42 12 1.1 47 0 .9 56 7 .25'],
    v: [48, '6 49 .6 11 38 1.2 18 16 1.05 24 3 .8|24 3 .5 34 26 .7 44 50 .9'],
    w: [70, '5 49 .6 10 38 1.2 15 16 1.05 21 3 .75|21 3 .5 30 28 .6 36 44 .65|36 45 .8 41 24 1.1 48 3 .75|48 3 .5 58 28 .7 65 51 .9'],
    x: [48, '6 48 .7 20 28 1.15 34 6 1.15 46 0 .4|42 50 .7 24 26 .75 4 1 .7'],
    y: [52, '7 49 .6 11 37 1.15 17 21 1 29 20 .5|44 50 .7 42 30 1.1 33 -4 1.1 18 -30 .85 3 -32 .3'],
    z: [46, '5 44 .6 20 47 .9 40 48 .7|40 47 .6 22 24 .8 5 3 .7|5 3 .6 24 2 1.05 46 8 .4'],
    0: [58, '34 95 .7 14 82 1.1 7 46 1.25 16 8 1.15 32 1 .95 49 24 1.1 50 64 1.1 36 94 .85 25 93 .4'],
    1: [40, '6 78 .4 16 85 .8 26 96 .9|26 97 .9 25 60 1.25 23 26 1.2 21 3 1.3 15 -2 .3'],
    2: [58, '7 74 .6 16 92 .85 36 95 1 46 78 1.15 36 48 1 20 22 .9 6 5 .8|6 5 .7 26 7 1.05 44 2 1.2 58 9 .4'],
    3: [56, '9 82 .6 24 96 .85 43 86 1.1 38 64 1 20 54 .6|20 54 .5 42 48 1 49 26 1.25 36 4 1.1 18 0 .9 4 12 .4'],
    4: [60, '36 98 .6 26 70 .9 6 36 .9|6 35 .7 30 34 .9 60 39 .5|44 62 .6 43 34 1.2 40 2 1.2 35 -3 .3'],
    5: [56, '16 92 .6 14 72 .95 12 54 .8|12 53 .5 32 60 .95 48 40 1.2 42 12 1.15 22 0 .95 4 10 .4|15 90 .6 34 90 1 54 96 .5'],
    6: [56, '42 96 .5 22 78 .9 8 42 1.2 14 8 1.15 32 1 .95 48 18 1.1 44 42 1.05 28 50 .8 12 36 .45'],
    7: [54, '4 82 .5 14 90 1 34 89 .9 53 94 .8|53 94 .8 38 58 1 24 24 1.15 20 0 1.1 14 -3 .3'],
    8: [56, '42 84 .6 28 97 .8 12 84 1 18 62 1.05 38 44 1.15 47 22 1.2 32 1 1.05 10 12 1.1 14 36 .9 34 56 .75 44 76 .65 40 88 .4'],
    9: [56, '44 82 .5 28 96 .85 10 80 1.1 14 56 1.1 30 50 .85 45 70 .6|46 92 .6 47 60 1.15 40 24 1.15 26 -2 .9 18 -4 .3'],
    ',': [24, '10 7 .6 15 3 1.3 13 -8 .9 5 -19 .3'],
    '.': [25, '10 7 1 13 8 1.1 14 5 1.1 11 3 1.1 9 6 1.1 12 8 1.1 13 6 1'],
    "'": [20, '11 100 .6 14 94 1.2 10 80 .4'],
    '’': [20, '11 100 .6 14 94 1.2 10 80 .4'],
    '“': [36, '14 80 1.2 8 90 .9 12 102 .4|29 80 1.2 23 90 .9 27 102 .4'],
    '”': [36, '11 100 .6 14 94 1.2 9 80 .4|26 100 .6 29 94 1.2 24 80 .4'],
    '-': [40, '5 28 .6 18 31 1 36 34 .5'],
    '+': [52, '4 32 .6 24 34 .95 48 38 .5|27 58 .6 26 34 1.1 24 10 .8'],
    '%': [70, '60 96 .6 34 48 .9 8 0 .7|24 92 .5 10 84 .8 12 66 .8 26 68 .7 26 88 .6|56 34 .5 42 26 .8 44 6 .8 58 8 .7 58 30 .6'],
    ':': [22, '10 43 1 13 44 1.1 14 41 1.1 11 39 1.1 9 42 1.1 12 44 1.1 13 42 1|10 7 1 13 8 1.1 14 5 1.1 11 3 1.1 9 6 1.1 12 8 1.1 13 6 1'],
  };
  const glyphs = {};
  const glyph = (c) =>
    (glyphs[c] ||= G[c]
      ? {
          w: G[c][0],
          s: G[c][1].split('|').map((q) => {
            const v = q.split(' ').map(Number),
              o = [];
            for (let k = 0; k < v.length; k += 3) o.push([v[k], v[k + 1], v[k + 2]]);
            return o;
          }),
        }
      : null);
  const pairs = { Th: -8, Tw: -14, To: -14, Tr: -10, Ri: -2, Pa: -8, Pi: -4, We: -8, Wa: -10, 'e ': -4, ' T': -4, ' W': -4 };
  const width = (text, size, gap = 0) => {
    let x = 0;
    for (let i = 0; i < text.length; i++) x += (text[i] === ' ' ? 30 : (glyph(text[i])?.w ?? 0) + 5 + gap) + (pairs[text.substr(i, 2)] || 0);
    return (x * size) / 96;
  };
  // o: { col, dry, seed, part, weight, gap, bounce }
  function write(g, text, x, y, size, o = {}) {
    // small letters: a dry brush would tear their thin strokes apart, so they get wetter and a little heavier
    const tiny = clamp((44 - size) / 18, 0, 1),
      k = size / 96,
      { seed = 3, part = 1, weight = 13.4 + 2.2 * tiny, gap = 0, bounce = 1, press = 2.4 - 0.9 * tiny, slant = 0.09 } = o,
      list = [],
      r = rng(seed * 31 + text.length);
    let at = x,
      sum = 0;
    for (let i = 0; i < text.length; i++) {
      const c = text[i],
        q = glyph(c);
      if (q) {
        const dy = (r() - 0.5) * 4 * bounce,
          t = (r() - 0.5) * 0.05 * bounce,
          z = 1 + (r() - 0.5) * 0.06 * bounce;
        for (const s of q.s) {
          const p = s.map(([a, b, w]) => [at + (a + b * (slant + t)) * k * z, y - (b + dy) * k * z, (w < 1 ? Math.pow(w, press) : w) * weight * k]);
          let l = 0;
          for (let j = 1; j < p.length; j++) l += hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]);
          list.push([p, l + 14 * k, sum]);
          sum += l + 14 * k;
        }
      }
      at += ((c === ' ' ? 30 : (q?.w ?? 0) + 5 + gap) + (pairs[text.substr(i, 2)] || 0)) * k;
    }
    let j = 0;
    for (const [p, l, from] of list) stroke(g, p, { ...o, dry: (o.dry ?? 0.42) * (1 - 0.92 * tiny), seed: seed * 101 + j++, part: clamp((part * sum - from) / l, 0, 1) });
    return at - x;
  }
  // numbers that change all the time: every sign is painted once and then only copied
  let ready = {};
  on('chipback', () => (ready = {}));
  function digits(g, text, x, y, size, o = {}) {
    const k = size / 96;
    let at = x;
    for (const c of text) {
      const id = c + '|' + size + '|' + (o.col || INK) + '|' + (o.weight || 0) + '|' + (o.halo || 0);
      let q = ready[id];
      if (!q) {
        q = ready[id] = document.createElement('canvas');
        const w = (glyph(c)?.w || 20) + 40;
        q.width = Math.ceil(w * k);
        q.height = Math.ceil(170 * k);
        const h = q.getContext('2d');
        if (o.halo) write(h, c, 16 * k, 120 * k, size, { ...o, col: o.halo, weight: (o.weight || 13.4) + 9, dry: 0, press: 0.6, seed: c.charCodeAt(0) });
        write(h, c, 16 * k, 120 * k, size, { ...o, seed: c.charCodeAt(0), bounce: 0.6 });
      }
      g.drawImage(q, at - 16 * k, y - 120 * k);
      at += ((glyph(c)?.w || 20) + 5) * k;
    }
    return at - x;
  }
  // a watery patch of colour: many thin layers of the same shape, each a little different, so that the edge is alive
  function wash(g, poly, col, alpha = 0.5, seed = 1, spread = 1) {
    const r = rng(seed);
    let base = poly.map((p) => [p[0], p[1]]);
    const size = sqrt(abs(area(base))) || 1,
      bend = (pts, amount) => {
        const o = [];
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i],
            b = pts[(i + 1) % pts.length],
            l = hypot(b[0] - a[0], b[1] - a[1]),
            q = 0.5 + (r() - 0.5) * 0.4,
            s = (r() + r() + r() - 1.5) * l * amount;
          o.push(a, [lerp(a[0], b[0], q) - ((b[1] - a[1]) / (l || 1)) * s, lerp(a[1], b[1], q) + ((b[0] - a[0]) / (l || 1)) * s]);
        }
        return o;
      };
    // big shapes need more corners, or the edge looks cut with scissors
    const longest = () => base.reduce((m, a, i) => max(m, hypot(base[(i + 1) % base.length][0] - a[0], base[(i + 1) % base.length][1] - a[1])), 0);
    for (let k = 0; k < 5 && longest() > max(14, size * 0.05); k++) base = bend(base, 0.2 * spread);
    g.save();
    g.fillStyle = col;
    const layers = 9;
    g.globalAlpha = 1 - Math.pow(1 - min(0.98, alpha), 1 / (layers * 0.62));
    for (let k = 0; k < layers; k++) {
      const p = bend(bend(base, 0.3 * spread), 0.35 * spread),
        q = size * 0.012 * k * spread;
      g.beginPath();
      p.forEach((v, i) => {
        const x = v[0] + (r() - 0.5) * q,
          y = v[1] + (r() - 0.5) * q;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      });
      g.closePath();
      g.fill();
    }
    g.restore();
  }
  const area = (p) => {
    let a = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]);
    return a / 2;
  };
  return { INK, PAPER, RED, rng, n1, n2, stroke, write, digits, width, wash, area, curve, glyph };
})();
