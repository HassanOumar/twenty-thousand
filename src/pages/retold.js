// ───────── the night in ten seconds. On the left of the page after a night the whole battle runs once more as a drawing from above, and stays as its picture.
//   trace.now        what is written down during a night: the way four times a second, who broke where and when, rings, orders, captains, giants
//   retell(T, info)  makes the drawing out of it: { ink: the finished picture, sheets: four canvases, one over the other, tick(dt), finish(), done }
//   event `retold` { what: 'ring' | 'seal' | 'stopped' | 'lost' | 'giant' | 'falls' | 'end', k }   while it runs, for the sound
// When it is finished it is sent as `painting` { panel, info }: the gallery gets it.
const trace = (() => {
  const DEAD = 20000;
  const fresh = () => ({ place: place.id, t0: run, t1: run, kills0: kills, way: [], dead: new Int16Array(DEAD * 3), n: 0, every: 1, seen: 0, rings: [], orders: [], falls: [], giants: [], folk: null }); // prettier-ignore
  const me = { now: null };
  const dm = (v) => Math.round(v * 10); // tenths of a metre
  on('reset', () => (me.now = null), 90);
  on('travelled', () => (me.now = null), 90); // the endless night: the drawing shows the last place
  on(
    'step',
    () => {
      if (state !== 'play') return;
      const T = (me.now ||= fresh());
      T.t1 = run;
      if (!T.folk) {
        // the army before the night: the drawing begins with it
        T.folk = new Int16Array(nA * 2);
        for (let i = 0; i < nA; i++) ((T.folk[i * 2] = dm(px[i])), (T.folk[i * 2 + 1] = dm(pz[i])));
      }
      if (tick % 15) return;
      if (hero.alive) T.way.push([dm(hero.x), dm(hero.z), run - T.t0]);
      if (tick % 60 === 0) for (const q of T.giants) if (!q.end && q.g?.alive) q.way.push([dm(q.g.x), dm(q.g.z), run - T.t0]);
    },
    90,
  );
  on('kill', (i) => {
    const T = me.now;
    if (!T || T.seen++ % T.every) return;
    if (T.n >= DEAD) {
      // full: every second one is forgotten
      for (let k = 0; k < DEAD / 2; k++) for (let q = 0; q < 3; q++) T.dead[k * 3 + q] = T.dead[k * 6 + q];
      T.n = DEAD / 2;
      T.every *= 2;
    }
    T.dead.set([dm(px[i]), dm(pz[i]), (run - T.t0) * 10], T.n++ * 3);
  });
  on('ringblast', (b) => {
    const T = me.now;
    if (!T || b.soft || state === 'title') return;
    const step = max(1, Math.ceil(b.poly.length / 44));
    T.rings.push({ poly: b.poly.filter((p, i) => i % step === 0).map((p) => [dm(p[0]), dm(p[1])]), k: b.kills, t: run - T.t0, great: !!b.great || b.ember >= 3 });
    if (T.rings.length > 170) T.rings.splice(T.rings.reduce((m, q, i, a) => (q.k < a[m].k ? i : m), 0), 1);
  }, 70);
  on('order', (o) => {
    const T = me.now;
    if (!T) return;
    const t = run - T.t0;
    if (!o.done) return void T.orders.push({ o, x: dm(o.x), z: dm(o.z), t, end: 0, stopped: false });
    const q = T.orders.find((q) => q.o === o);
    if (q) Object.assign(q, { x: dm(o.x), z: dm(o.z), end: t, stopped: o.done > 0 });
  }, 90);
  on('captain', (c) => c.at === 'falls' && me.now?.falls.push({ x: dm(c.x), z: dm(c.z), t: run - me.now.t0 }));
  on('giantrise', (g) => me.now?.giants.push({ g, kind: g.kind, x: dm(g.x), z: dm(g.z), t: run - me.now.t0, way: [], end: 0 }));
  on('giantfall', (g) => {
    const q = me.now?.giants.find((q) => q.g === g && !q.end);
    if (q) Object.assign(q, { end: run - me.now.t0, x: dm(g.x), z: dm(g.z) });
  });
  // the place as it lies there at the end: 1 and 2 walls, 3 water
  me.close = () => {
    const T = me.now;
    if (!T) return null;
    T.map = Uint8Array.from(solid.subarray ? solid.subarray(0, CC) : solid.slice(0, CC));
    T.gw = GW;
    T.half = HALF;
    T.at = [dm(hero.x), dm(hero.z)];
    for (const q of T.giants) delete q.g;
    for (const q of T.orders) delete q.o;
    return T;
  };
  return me;
})();

const RETOLD = [1320, 1540]; // the picture; the lower part of it is for the number, the name and the seal
function retell(T, info) {
  const [W, H] = RETOLD,
    LOW = 236,
    GOLD = '#c8942f',
    LIGHT = '#f3d68a',
    RED = brush.RED,
    INK = brush.INK,
    // every place has its own paper and thin colours: paper, walls, water
    [SHEET, WALL, WATER] = {
      pit: ['#f2e6c9', '#8b7a62', '#9fb0ad'],
      river: ['#e3e6d6', '#7f7a66', '#5f9490'],
      town: ['#f4e0c6', '#b5563f', '#9fb0ad'],
      wall: ['#eceeea', '#75828d', '#a2b7c7'],
      harbour: ['#dde3e2', '#7c6a55', '#5d7b9b'],
      palace: ['#f0dcab', '#a3813c', '#9fb0ad'],
    }[T.place] || ['#f2e6c9', '#8b7a62', '#9fb0ad'],
    canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }),
    ink = canvas(W, H),
    g = ink.getContext('2d'),
    thread = canvas(W, H), // his way
    red = thread.getContext('2d'),
    gold = canvas(W, H), // what stands above it: the rings, the seals, the fallen
    G = gold.getContext('2d'),
    top = canvas(W / 2, H / 2),
    q2 = top.getContext('2d'),
    r = brush.rng(T.n + 7);

  // ── what of the place is to be seen: all that happened, and some air round it
  const C = (() => {
    const xs = [],
      zs = [],
      add = (x, z) => (xs.push(x / 10), zs.push(z / 10));
    for (const p of T.way) add(p[0], p[1]);
    for (const b of T.rings) for (const p of b.poly) add(p[0], p[1]);
    add(...T.at);
    const span = (l) => (l.sort((a, b) => a - b), [l[floor(l.length * 0.004)], l[min(l.length - 1, floor(l.length * 0.996))]]),
      wide = ([a, b], l, k) => {
        // what lies apart from the fight widens the picture a little, not by any amount
        const room = max(9, (b - a) * 0.2);
        for (const q of l) ((a = min(a, max(q[k] / 10 - 5, a - room))), (b = max(b, min(q[k] / 10 + 5, b + room))));
        return [a, b];
      },
      apart = [...T.orders, ...T.falls, ...T.giants],
      [x0, x1] = wide(span(xs), apart, 'x'),
      [z0, z1] = wide(span(zs), apart, 'z'),
      w = clamp(max(x1 - x0 + 16, ((z1 - z0 + 16) * W) / (H - LOW)), 62, T.half * 2 + 10);
    return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, k: W / w };
  })();
  const X = (x) => (x / 10 - C.x) * C.k + W / 2,
    Y = (z) => (z / 10 - C.z) * C.k + (H - LOW) / 2 + 16,
    m = C.k; // pixels in a metre

  // ── the outline of everything on the grid for which `is` holds, as closed lines, rounded like by a hand
  function outlines(is) {
    const n = T.gw,
      at = (a, b) => a >= 0 && b >= 0 && a < n && b < n && is(T.map[b * n + a]),
      next = new Map(),
      key = (a, b) => b * (n + 1) + a;
    for (let b = 0; b < n; b++)
      for (let a = 0; a < n; a++) {
        if (!at(a, b)) continue;
        if (!at(a, b - 1)) next.set(key(a, b) + ',0', [a + 1, b]);
        if (!at(a + 1, b)) next.set(key(a + 1, b) + ',1', [a + 1, b + 1]);
        if (!at(a, b + 1)) next.set(key(a + 1, b + 1) + ',2', [a, b + 1]);
        if (!at(a - 1, b)) next.set(key(a, b + 1) + ',3', [a, b]);
      }
    const all = [];
    while (next.size) {
      const [first] = next.keys();
      let [k, d] = first.split(',').map(Number),
        p = [];
      for (let guard = 0; guard < 4000; guard++) {
        const id = k + ',' + d,
          to = next.get(id);
        if (!to) break;
        next.delete(id);
        p.push([k % (n + 1), floor(k / (n + 1))]);
        k = key(to[0], to[1]);
        // round the corner that keeps the filled side on the right
        d = [(d + 1) % 4, d, (d + 3) % 4].find((d) => next.has(k + ',' + d));
        if (d === undefined) break;
      }
      if (p.length < 4) continue;
      // only the corners, then rounded twice
      p = p.filter((v, i) => {
        const a = p[(i + p.length - 1) % p.length],
          b = p[(i + 1) % p.length];
        return (v[0] - a[0]) * (b[1] - v[1]) !== (v[1] - a[1]) * (b[0] - v[0]);
      });
      for (let q = 0; q < 2; q++)
        p = p.flatMap((v, i) => {
          const b = p[(i + 1) % p.length],
            far = hypot(b[0] - v[0], b[1] - v[1]),
            e = min(0.25, 1.2 / far);
          return [[lerp(v[0], b[0], e), lerp(v[1], b[1], e)], [lerp(v[0], b[0], 1 - e), lerp(v[1], b[1], 1 - e)]]; // prettier-ignore
        });
      all.push(p.map(([a, b]) => [X((a - n / 2) * 10 * ((T.half * 2) / n)), Y((b - n / 2) * 10 * ((T.half * 2) / n))]));
    }
    return all;
  }

  // ── the pale map: paper, water, walls, and the army as it slept
  function* ground() {
    g.fillStyle = SHEET;
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.55;
    g.fillStyle = g.createPattern(paper.grain(), 'repeat');
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
    // old paper is darker at its edges
    g.globalCompositeOperation = 'multiply';
    const old = g.createRadialGradient(W / 2, H * 0.44, W * 0.45, W / 2, H * 0.48, W * 0.98);
    old.addColorStop(0, '#ffffff');
    old.addColorStop(1, '#dcc9a4');
    g.fillStyle = old;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    yield;
    const map = canvas(W, H - LOW + 60),
      s = map.getContext('2d'),
      inside = (p) => p.some(([x, y]) => x > -40 && y > -40 && x < W + 40 && y < H - LOW + 90);
    const all = (is, f) => {
      // for the colour all of them count: what lies outside decides what is inside. Only those in the picture get a line
      const l = outlines(is);
      s.beginPath();
      for (const p of l) (p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))), s.closePath());
      f(l.filter(inside));
    };
    all((v) => v >= 3, (l) => {
      if (!l.length) return;
      s.fillStyle = WATER;
      s.globalAlpha = 0.34;
      s.fill('evenodd');
      s.save();
      s.clip('evenodd');
      // long quiet lines
      s.strokeStyle = WATER;
      s.lineWidth = 2.4;
      for (let k = 0; k < 130; k++) {
        const x = r() * W,
          y = r() * (H - LOW),
          w = 30 + r() * 110;
        s.globalAlpha = 0.3 + r() * 0.35;
        s.beginPath();
        for (let q = 0; q <= 8; q++) s.lineTo(x + (q / 8) * w, y + sin(q * 1.3 + k) * 3);
        s.stroke();
      }
      s.restore();
      s.globalAlpha = 1;
      for (const p of l) brush.stroke(s, [...p, p[0]].map((v) => [v[0], v[1], 5]), { col: WATER, dry: 0.45, seed: p.length, alpha: 0.9 });
    });
    yield;
    // the army as it slept: twenty thousand pale dots
    s.fillStyle = '#7d6b52';
    const F = T.folk || [];
    for (let k = 0; k < F.length; k += 2) {
      const x = X(F[k]),
        y = Y(F[k + 1]);
      if (x < 0 || y < 0 || x > W || y > H - LOW + 40) continue;
      s.globalAlpha = 0.16 + r() * 0.2;
      s.fillRect(x - m * (0.2 + r() * 0.08), y - m * (0.16 + r() * 0.08), m * 0.42, m * 0.34);
      if (k % 6000 === 0) yield;
    }
    s.globalAlpha = 1;
    yield;
    all((v) => v === 1 || v === 2, (l) => {
      s.fillStyle = WALL;
      s.globalAlpha = 0.3;
      s.fill('evenodd');
      s.globalAlpha = 1;
      l.slice(0, 260).forEach((p, i) => brush.stroke(s, [...p, p[0], p[1]].map((v) => [v[0], v[1], 4.5]), { col: WALL, dry: 0.4, seed: i + 3, alpha: 0.85 }));
    });
    yield;
    // it ends before the paper does, with a loose edge
    const edge = canvas(W / 4, map.height / 4),
      e = edge.getContext('2d');
    e.fillStyle = '#000';
    e.filter = 'blur(9px)';
    e.beginPath();
    for (let k = 0; k <= 90; k++) {
      const a = (k / 90) * TAU,
        // a square with round corners, and a hand that shook
        q = 1 / Math.pow(Math.pow(abs(cos(a)), 7) + Math.pow(abs(sin(a)), 7), 1 / 7),
        w = q * (0.9 + 0.06 * brush.n1(k * 0.7) - 0.03);
      e.lineTo((0.5 + cos(a) * 0.5 * w) * edge.width, (0.5 + sin(a) * 0.5 * w) * edge.height);
    }
    e.fill();
    s.globalCompositeOperation = 'destination-in';
    s.drawImage(edge, 0, 0, W, map.height);
    yield;
    g.drawImage(map, 0, 0);
    if (info.kind !== 'endless') g.globalAlpha = 1;
    // the digits for the running number, the figures
    for (const d of '0123456789,') sprite('d' + d, brush.width(d, 150) + 30, 190, (g) => brush.write(g, d, 12, 158, 150, { col: INK, seed: 7 }));
    yield;
    sprite('hero', 120, 120, (g) => (g.scale(1.2, 1.2), sketch.hero(g, 1)), 6);
    sprite('captain', 92, 110, (g) => {
      const l = (p, w, col = INK, seed = 3) => brush.stroke(g, p.map((q) => [q[0], q[1], w]), { col, seed, dry: 0.3 });
      l([[38, 104], [40, 78]], 9);
      l([[56, 104], [54, 78]], 9, INK, 4);
      l([[47, 44], [47, 82]], 31, INK, 5);
      l([[40, 50], [24, 58], [14, 72]], 8, INK, 6);
      l([[54, 50], [66, 58], [73, 66]], 8, INK, 9);
      l([[46, 17], [38, 6], [22, 5]], 9, RED, 7); // his plume
      g.fillStyle = INK;
      g.beginPath();
      g.arc(47, 27, 12, 0, 7);
      g.fill();
      l([[72, 104], [74, 6]], 4.5, INK, 8);
    }, 7);
    for (const q of T.giants) if (!sprites['g' + q.kind]) (sprite('g' + q.kind, 200, 200, (g) => (g.scale(2, 2), (sketch[q.kind] || sketch.walker)(g)), 7), yield);
  }
  const sprites = {};
  // `rim`: a pale edge round it, or a black figure is lost on black ground
  function sprite(name, w, h, draw, rim = 0) {
    const e = rim * 2,
      a = canvas(Math.ceil(w) + e, Math.ceil(h) + e),
      g = a.getContext('2d');
    g.translate(rim, rim);
    draw(g);
    if (!rim) return void (sprites[name] = a);
    const pale = canvas(a.width, a.height),
      p = pale.getContext('2d'),
      c = canvas(a.width, a.height),
      q = c.getContext('2d');
    p.drawImage(a, 0, 0);
    p.globalCompositeOperation = 'source-in';
    p.fillStyle = SHEET;
    p.fillRect(0, 0, a.width, a.height);
    for (let k = 0; k < 14; k++) q.drawImage(pale, cos((k / 14) * TAU) * rim * 0.9, sin((k / 14) * TAU) * rim * 0.9);
    q.drawImage(a, 0, 0);
    sprites[name] = c;
  }
  const stand = (g, name, x, y, size, turn = 0, a = 1) => {
    const c = sprites[name];
    if (!c) return;
    const k = size / c.height;
    g.save();
    g.globalAlpha = a;
    g.translate(x, y);
    g.rotate(turn);
    g.drawImage(c, (-c.width * k) / 2, -size * 0.92, c.width * k, size);
    g.restore();
  };

  // ── the strokes that stay
  const most = T.rings.reduce((a, b) => (b.k > (a?.k || 0) ? b : a), null);
  // the line as he ran it, without the corners of the record
  const polyOf = (b) => {
    let p = b.poly.map(([x, z]) => [X(x), Y(z)]);
    for (let k = 0; k < 2; k++) p = p.map((v, i) => [0, 1].map((q) => (p[(i + p.length - 1) % p.length][q] + v[q] * 2 + p[(i + 1) % p.length][q]) / 4));
    return p;
  };
  const ringWide = (b) => clamp(m * (0.22 + 1.3 * min(1.2, sqrt(b.k / 900))) * (b === most ? 1.35 : 1), 3.5, 36);
  function goldRing(g, b, part, seed) {
    const p = (b.p ||= polyOf(b)),
      w = ringWide(b),
      n = p.length,
      // the brush goes a little past its beginning, and leaves the paper there
      line = [...p, ...p.slice(0, max(2, floor(n * 0.07)))].map(([x, y], i, l) => {
        const u = i / (l.length - 1);
        return [x + (u - 0.5) * w * 0.7, y - (u - 0.5) * w * 0.5, w * (0.55 + 0.85 * brush.n1(i * 0.21 + seed)) * (u > 0.93 ? 0.6 : 1)];
      });
    if (!b.k) return brush.stroke(g, line, { col: GOLD, dry: 0.8, seed, part, alpha: 0.4 }); // an empty ring: hardly any gold
    brush.stroke(g, line.map(([x, y, w]) => [x + 1, y + 2, w * 1.12 + 1.5]), { col: '#7d5212', dry: 0.5, seed, part, alpha: 0.75, angle: 0.45 });
    brush.stroke(g, line, { col: '#d79f2c', dry: 0.62, seed: seed + 1, part, angle: 0.45 });
    if (w > 9) brush.stroke(g, line.map(([x, y, w]) => [x - w * 0.16, y - w * 0.18, w * 0.42]), { col: LIGHT, dry: 1.05, seed: seed + 5, part, alpha: 0.85, angle: 0.5 }); // prettier-ignore
  }
  // ink that soaks in: a few layers, each as if seen through the others. `dark` 0 to 1
  const tone = (c, dark) => `rgb(${c.map((v) => Math.round(255 - (255 - v) * dark)).join()})`;
  function soak(p, c, dark, seed, sizes) {
    const cx = p.reduce((a, q) => a + q[0], 0) / p.length,
      cy = p.reduce((a, q) => a + q[1], 0) / p.length;
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = tone(c, dark);
    sizes.forEach((k, j) => {
      const l = p.length * 6;
      g.beginPath();
      for (let i = 0; i <= l; i++) {
        const a = p[floor(i / 6) % p.length],
          b = p[(floor(i / 6) + 1) % p.length],
          f = (i % 6) / 6,
          u = i % l,
          // where it closes both ends of the noise meet
          n = (h, o) => lerp(brush.n1(u * h + o), brush.n1((u - l) * h + o + 900), clamp((u - l * 0.8) / (l * 0.2), 0, 1) ** 2 * (u / l)),
          q = k * (0.9 + 0.2 * n(0.16, seed * 3.1 + j * 9)) + 0.07 * (n(0.9, seed + j) - 0.5) + 0.04 * (n(2.7, seed * 7 + j) - 0.5);
        g.lineTo(cx + (lerp(a[0], b[0], f) - cx) * q, cy + (lerp(a[1], b[1], f) - cy) * q);
      }
      g.fill();
    });
    g.restore();
  }
  const round = (x, y, rx, ry, n = 14) => Array.from({ length: n }, (_, k) => [x + cos((k / n) * TAU) * rx, y + sin((k / n) * TAU) * ry]);
  const SOOT = [52, 42, 36],
    EMBERS = [214, 92, 44];
  const areaOf = (b) => abs(b.poly.reduce((a, p, i) => a + p[0] * b.poly[(i + 1) % b.poly.length][1] - p[1] * b.poly[(i + 1) % b.poly.length][0], 0)) / 200;
  const speck = (x, y) => {
    if (y > H - LOW - 6 - r() * 50) return; // there stand the words
    // a soldier who broke: one touch of the brush, now and then a splash
    const big = r(),
      w = m * (0.2 + 0.26 * r() + (big > 0.985 ? 0.75 : 0));
    g.globalAlpha = 0.5 + r() * 0.45;
    g.beginPath();
    g.ellipse(x + (r() - 0.5) * m * 0.5, y + (r() - 0.5) * m * 0.5, w, w * (0.55 + 0.4 * r()), r() * 3, 0, 7);
    g.fill();
  };
  const splash = (x, y, size, col, n) => {
    g.fillStyle = col;
    for (let k = 0; k < n; k++) {
      const a = r() * TAU,
        d = size * (0.5 + r() * r() * 1.6);
      g.globalAlpha = 0.55 + r() * 0.4;
      g.beginPath();
      g.arc(x + cos(a) * d, y + sin(a) * d, size * (0.04 + 0.12 * r() * r()), 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  };
  const sealSize = clamp(m * 7, 74, 104);
  const emperor = paper.seal(110, (g) => {
    // the sign of the Emperor: three strokes and what holds them together
    g.lineCap = 'round';
    for (const [y, w] of [[26, 24], [50, 18], [76, 30]]) ((g.lineWidth = 9), g.beginPath(), g.moveTo(50 - w, y), g.lineTo(50 + w, y), g.stroke());
    ((g.lineWidth = 9), g.beginPath(), g.moveTo(50, 26), g.lineTo(50, 76), g.stroke());
  }, { seed: 9 }); // prettier-ignore

  // the fallen are painted once more at the end, so that no later ring hides them
  const seals = [],
    fallen = [],
    lies = (...q) => (fallen.push(q), stand(...q));

  // ── all that happened, in its order. `at` seconds of the night
  const things = [];
  T.rings.forEach((b, i) => {
    things.push({ at: b.t, what: 'ring', k: b.k, f() {
      if (b.k) {
        const thick = clamp(b.k / (areaOf(b) + 20), 0.12, 1),
          p = (b.p ||= polyOf(b));
        // where hundreds burst at once the paper is scorched red round the ink
        if (b.k >= 120) soak(p, EMBERS, clamp(0.22 + b.k / 2200, 0, 0.6), i + 40, [0.98, 0.9]);
        // the new fire takes some of the old gold with it
        if (b.k >= 40) {
          G.save();
          G.globalCompositeOperation = 'destination-out';
          G.globalAlpha = 0.45;
          G.beginPath();
          for (const [x, y] of p) G.lineTo(x, y);
          G.fill();
          G.restore();
        }
        soak(p, SOOT, 0.12 + 0.3 * thick, i + 1, [0.92, 0.78, 0.6]);
      }
      goldRing(G, b, 1, i + 2);
    } }); // prettier-ignore
  });
  T.orders.forEach((o, i) => {
    // too far away: it stands at the edge
    const x = clamp(X(o.x), 74, W - 74),
      y = clamp(Y(o.z), 74, H - LOW - 84),
      stamp = (c = G) => {
        c.save();
        c.translate(x, y);
        c.rotate((brush.n1(i * 3.7) - 0.5) * 0.5);
        c.drawImage(emperor, -sealSize / 2, -sealSize / 2, sealSize, sealSize);
        c.restore();
      },
      cross = (c = G) => {
        const s = sealSize * 0.72;
        brush.stroke(c, [[x - s, y - s * 0.8, 9], [x, y, 15], [x + s, y + s * 0.8, 8]], { col: GOLD, dry: 0.35, seed: i + 2 });
        brush.stroke(c, [[x + s, y - s * 0.75, 9], [x, y, 14], [x - s, y + s * 0.85, 8]], { col: GOLD, dry: 0.4, seed: i + 5 });
      };
    // at the end once more above all rings, or one does not find them
    seals.push((c) => (stamp(c), o.stopped && cross(c)));
    things.push({ at: o.t, what: 'seal', f: () => stamp() });
    if (o.end)
      things.push({ at: o.end, what: o.stopped ? 'stopped' : 'lost', f() {
        const s = sealSize * 0.72;
        if (o.stopped) return cross();
        // carried out: a grey stain that stays, and his seal on it
        soak(round(x, y, s * 1.7, s * 1.55), [96, 92, 90], 0.42, i + 3, [1.05, 0.82, 0.6]);
        stamp();
      } }); // prettier-ignore
  });
  T.falls.forEach((c) => things.push({ at: c.t, what: 'falls', f() {
    splash(X(c.x), Y(c.z), 34, INK, 16);
    lies(G, 'captain', X(c.x) + 40, Y(c.z) + 8, 130, 1.45);
  } })); // prettier-ignore
  const giantTall = clamp(m * 15, 150, 220);
  T.giants.forEach((q, i) => {
    if (!q.end) return;
    things.push({ at: q.end, what: 'giant', f() {
      const x = X(q.x),
        y = Y(q.z);
      soak(round(x, y, giantTall * 0.66, giantTall * 0.46, 18), SOOT, 0.4, i + 11, [1.05, 0.85, 0.6]);
      splash(x, y, giantTall * 0.4, INK, 40);
      lies(G, 'g' + q.kind, x + giantTall * 0.42, y + giantTall * 0.12, giantTall, 1.36);
    } }); // prettier-ignore
  });
  things.sort((a, b) => a.at - b.at);

  const LEN = max(1, T.t1 - T.t0),
    SEC = clamp(LEN / 9, 4, 10); // a very short night is told more quickly
  let job = ground(),
    clock = -0.35,
    dead = 0, // so many have broken in the drawing
    way = 1,
    thing = 0,
    done = false;
  // everything up to second t of the night goes onto the paper. False: the time was over before that
  function upTo(t, till = 1e15) {
    const D = T.dead;
    for (;;) {
      const at = thing < things.length ? things[thing].at : 1e9,
        dt = dead < T.n ? D[dead * 3 + 2] / 10 : 1e9,
        wt = way < T.way.length ? T.way[way][2] : 1e9,
        first = min(at, dt, wt);
      if (first > t) return true;
      if (performance.now() > till) return false;
      if (first === wt) {
        const a = T.way[way - 1],
          b = T.way[way++],
          c = T.way[way] || b,
          l = hypot(b[0] - a[0], b[1] - a[1]) / 10;
        if (l > 9) continue; // he was carried away
        const mid = (p, q) => [(X(p[0]) + X(q[0])) / 2, (Y(p[1]) + Y(q[1])) / 2],
          far = hypot(c[0] - b[0], c[1] - b[1]) > 90;
        red.strokeStyle = RED;
        red.lineCap = 'round';
        red.globalAlpha = 0.8;
        red.lineWidth = lerp(red.lineWidth, clamp(4.8 - l * 1.05, 1.7, 4.2), 0.3); // the faster, the thinner
        red.beginPath();
        red.moveTo(...mid(a, b));
        red.quadraticCurveTo(X(b[0]), Y(b[1]), ...(far ? [X(b[0]), Y(b[1])] : mid(b, c)));
        red.stroke();
      } else if (first === dt) {
        g.fillStyle = INK;
        for (let k = 0; k < 150 && dead < T.n && D[dead * 3 + 2] / 10 <= first; k++, dead++) speck(X(D[dead * 3]), Y(D[dead * 3 + 1]));
        g.globalAlpha = 1;
      } else {
        const q = things[thing++];
        q.f();
        if (!me.quiet) emit('retold', { what: q.what, k: q.k || 0 });
      }
    }
  }
  const count = () => Math.round(T.n ? lerp(T.kills0, info.kills, dead / T.n) : info.kills);
  const number = (g, n) => {
    let x = 0;
    for (const d of fmt(n)) {
      const c = sprites['d' + d];
      if (!c) continue;
      g.drawImage(c, 64 + x, H - LOW + 14);
      x += c.width - 26;
    }
    return x;
  };
  // the last strokes: where he fell or won, the number, the name, the day, the seal of the place
  function last() {
    for (const c of [thread, gold]) (g.drawImage(c, 0, 0), (c.width = c.height = 1)); // and their room is given back
    for (const f of seals) f(g);
    for (const q of fallen) stand(g, ...q.slice(1));
    const x = X(T.at[0]),
      y = Y(T.at[1]);
    if (info.won) {
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * TAU + 0.1,
          l = 96 + 40 * brush.n1(k * 2.3);
        brush.stroke(g, [[x + cos(a) * 58, y + sin(a) * 58, 8], [x + cos(a) * l, y + sin(a) * l, 3]], { col: GOLD, dry: 0.3, seed: k + 3 });
      }
      stand(g, 'hero', x, y + 42, 104);
    } else if (info.left) stand(g, 'hero', x, y + 42, 104);
    else {
      soak(round(x, y, 52, 46), [205, 60, 36], 0.75, 4, [1.1, 0.8, 0.55]);
      splash(x, y, 40, RED, 22);
      g.fillStyle = RED;
      g.beginPath();
      g.arc(x, y, 17, 0, 7);
      g.fill();
    }
    // the greatest ring carries its number
    if (most?.k > 40) {
      const p = polyOf(most),
        hi = p.reduce((a, q) => (q[1] < a[1] ? q : a)),
        s = 50,
        t = fmt(most.k),
        w = brush.width(t, s);
      const nx = clamp(hi[0] - w / 2, 40, W - w - 40),
        ny = max(64, hi[1] - ringWide(most) - 12);
      for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) brush.write(g, t, nx + a, ny + b, s, { col: SHEET, seed: 5, dry: 0 }); // prettier-ignore
      brush.write(g, t, nx, ny, s, { col: '#8a5f12', seed: 5 });
    }
    const w = number(g, info.kills),
      name = info.kind === 'night' ? nightName(info.id, info.face) : placeName(info.kind),
      day = new Date(info.when).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
      x0 = 64 + w + 46,
      size = min(58, (W - x0 - 210) / (brush.width(name, 100) / 100));
    brush.write(g, name, x0, H - LOW + 112, size, { col: INK, seed: 9 });
    brush.write(g, day, x0 + 2, H - LOW + 166, 34, { col: '#6b5d4c', seed: 12 });
    g.drawImage(painting.sealOf(T.place, 130), W - 64 - 130, H - LOW + 38, 130, 130);
    if (!me.quiet) emit('retold', { what: 'end', k: info.kills });
  }
  function end() {
    if (done) return;
    done = me.done = true;
    q2.setTransform(1, 0, 0, 1, 0, 0);
    q2.clearRect(0, 0, top.width, top.height);
    emit('painting', { panel: ink, info });
  }
  const me = {
    ink,
    sheets: [ink, thread, gold, top],
    done: false,
    quiet: false,
    // so many ms may be used
    prepare(ms = 6) {
      const till = performance.now() + ms;
      while (job && performance.now() < till) if (job.next().done) job = null;
      return !job;
    },
    tick(dt) {
      if (done || !me.prepare(7)) return;
      clock += min(dt, 0.05);
      const u = clamp(clock / SEC, 0, 1),
        t = u * LEN;
      if (!upTo(t, performance.now() + 9)) clock -= min(dt, 0.05) * 0.8; // so much at once: it takes a moment longer
      if (u >= 1 && upTo(1e8, performance.now() + 9)) {
        last();
        return end();
      }
      // what moves lies on the upper sheet
      const g = q2;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, top.width, top.height);
      g.scale(0.5, 0.5);
      const real = LEN / SEC; // seconds of the night in one second
      // the rings that are being drawn just now
      T.rings.forEach((b, i) => {
        const q = (t - b.t) / real + 0.42;
        if (q > 0 && t < b.t) goldRing(g, b, q / 0.42, i + 2);
      });
      for (const q of T.giants) {
        const till = q.end || 1e9;
        if (t < q.t || t >= till) continue;
        const l = q.way.length,
          k = l ? clamp(q.way.findIndex((p) => p[2] > t), 0, l - 1) : 0,
          [x, z] = l ? q.way[t > q.way[l - 1][2] ? l - 1 : k] : [q.x, q.z],
          up = min(1, (t - q.t) / real / 0.35);
        q.px = q.px === undefined ? x : lerp(q.px, x, 0.2);
        q.pz = q.pz === undefined ? z : lerp(q.pz, z, 0.2);
        stand(g, 'g' + q.kind, X(q.px), Y(q.pz), giantTall * (0.4 + 0.6 * up), sin(clock * 9) * 0.05, 0.92);
      }
      // the red thread of the last moments glows, and he runs at its end
      const p = T.way,
        a = max(0, way - 26);
      g.strokeStyle = '#e8371f';
      g.lineCap = g.lineJoin = 'round';
      g.lineWidth = 5.5;
      g.beginPath();
      for (let k = a; k < way && k < p.length; k++) {
        const q = p[min(k + 1, p.length - 1)];
        g.quadraticCurveTo(X(p[k][0]), Y(p[k][1]), (X(p[k][0]) + X(q[0])) / 2, (Y(p[k][1]) + Y(q[1])) / 2);
      }
      g.stroke();
      const h = p[min(way, p.length) - 1];
      if (h) stand(g, 'hero', X(h[0]), Y(h[1]) + 30, 100, sin(clock * 16) * 0.08);
      number(g, count());
    },
    // the rest at once, but only a little in every picture: the player has gone on
    finish() {
      if (done || me.quiet) return;
      me.quiet = true;
      const go = () => {
        const ms = state === 'play' ? 2.5 : 8;
        if (me.prepare(ms) && upTo(1e8, performance.now() + ms)) {
          last();
          return end();
        }
        requestAnimationFrame(go);
      };
      go();
    },
  };
  return me;
}

// ── it is prepared as soon as the night is over, and told on the page after it (pages/sheets.js). Whoever goes on earlier gets it finished in the pauses
let retelling = null;
on('end', () => {
  retelling = null;
  if (botOn || !result || !hasScreen || (result.left && result.time < 20)) return;
  const T = trace.close();
  if (!T || T.way.length < 4) return;
  const { id, kind, face, maker, kills, time, won, left, ring } = result;
  retelling = retell(T, { when: Date.now(), id, kind, face, maker, kills, time, won, left, ring: ring?.kills || 0 });
  retelling.of = result;
});
on('begin', () => retelling?.finish(), -200);
if (hasScreen) setInterval(() => retelling && !retelling.done && (nightShow.on ? nightShow.t > 3.4 : !pages.at) && state !== 'play' && retelling.prepare(5), 60);
