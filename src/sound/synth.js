// ───────── the instruments, worked out number by number. No sound file is loaded: this makes them, in the background, while the title is shown.
// synthKit stands alone (it uses nothing from outside), because it is also sent into a worker as text.
//   kit.make('drumBig')            → { sr, ch: [left, right?], loop }
//   kit.sing('flute', notes, len)  → one phrase played in one breath; notes: [{ t, d, m, v, … }] in seconds and midi numbers
function synthKit() {
  const { sin, cos, exp, pow, abs, min, max, floor, round, sqrt, tanh, log2, random } = Math,
    PI2 = Math.PI * 2,
    HI = 32000,
    MID = 32000,
    LOW = 22050;
  let seed = 1;
  const rnd = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    rr = (a, b) => a + (b - a) * rnd(),
    noise = () => rnd() * 2 - 1,
    hz = (m) => 440 * pow(2, (m - 69) / 12),
    buf = (sec, sr) => new Float32Array(Math.ceil(sec * sr));

  // ── tools
  // one filter with two poles; run(x) takes a number and gives a number
  function filter(type, f, q, sr, db = 0) {
    let b0, b1, b2, a1, a2;
    let x1 = 0,
      x2 = 0,
      y1 = 0,
      y2 = 0;
    const set = (f, q) => {
      const w = PI2 * min(f / sr, 0.49),
        c = cos(w),
        al = sin(w) / (2 * q),
        A = pow(10, db / 40);
      let a0 = 1 + al;
      if (type === 'low') {
        b1 = 1 - c;
        b0 = b2 = b1 / 2;
      } else if (type === 'high') {
        b1 = -(1 + c);
        b0 = b2 = -b1 / 2;
      } else if (type === 'band') {
        b0 = al;
        b1 = 0;
        b2 = -al;
      } else {
        b0 = 1 + al * A;
        b1 = -2 * c;
        b2 = 1 - al * A;
        a0 = 1 + al / A;
        a1 = -2 * c;
        a2 = 1 - al / A;
      }
      if (type !== 'peak') {
        a1 = -2 * c;
        a2 = 1 - al;
      }
      b0 /= a0;
      b1 /= a0;
      b2 /= a0;
      a1 /= a0;
      a2 /= a0;
    };
    set(f, q);
    const run = (x) => {
      const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      return y;
    };
    run.set = set;
    return run;
  }
  const through = (a, ...fs) => {
    for (let i = 0; i < a.length; i++) {
      let x = a[i];
      for (const f of fs) x = f(x);
      a[i] = x;
    }
    return a;
  };
  // a struck thing: a sum of ringing tones. [Hz, loudness, seconds to 1/e, start of its swelling (s)]
  function ring(out, sr, modes, at = 0) {
    const n0 = round(at * sr);
    for (const [f, a, tau, swell = 0, ph = rnd() * PI2] of modes) {
      if (f > sr * 0.45) continue;
      const w = (PI2 * f) / sr,
        r = exp(-1 / (tau * sr)),
        k1 = 2 * r * cos(w),
        k2 = r * r,
        n = min(out.length - n0, floor(tau * 7.5 * sr)),
        sw = swell ? exp(-1 / (swell * sr)) : 0;
      let y1 = a * sin(ph - w),
        y2 = a * sin(ph - 2 * w),
        g = swell ? 1 : 0;
      y1 /= r;
      y2 /= r * r;
      for (let i = 0; i < n; i++) {
        const y = k1 * y1 - k2 * y2;
        y2 = y1;
        y1 = y;
        out[n0 + i] += y * (1 - g);
        g *= sw;
      }
    }
  }
  // a burst of noise through a filter: attack, decay (1/e) in seconds
  function burst(out, sr, type, f0, f1, q, att, tau, amp, at = 0) {
    const f = filter(type, f0, q, sr),
      n0 = round(at * sr),
      n = min(out.length - n0, floor((att + tau * 7) * sr));
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      if (f1 !== f0 && i % 32 === 0) f.set(f1 + (f0 - f1) * exp(-t / (tau * 0.8)), q);
      out[n0 + i] += f(noise()) * amp * (t < att ? t / att : exp(-(t - att) / tau));
    }
  }
  function level(ch, peak) {
    let m = 0;
    for (const a of ch) for (let i = 0; i < a.length; i++) m = max(m, abs(a[i]));
    for (const a of ch) for (let i = 0; i < a.length; i++) a[i] *= peak / (m || 1);
    return ch;
  }
  function ends(ch, sr, fadeIn = 0.0005, fadeOut = 0.03) {
    for (const a of ch) {
      const n = floor(fadeIn * sr),
        m = min(a.length, floor(fadeOut * sr));
      for (let i = 0; i < n; i++) a[i] *= i / n;
      for (let i = 0; i < m; i++) a[a.length - 1 - i] *= i / m;
    }
    return ch;
  }
  // drops what nobody hears at the end, so that a voice is given back early
  function trim(ch, sr, floorDb = -62) {
    let m = 0,
      last = 0;
    for (const a of ch) for (let i = 0; i < a.length; i++) m = max(m, abs(a[i]));
    m *= pow(10, floorDb / 20);
    for (const a of ch) for (let i = a.length; i-- > last;) if (abs(a[i]) > m) last = i;
    return ends(
      ch.map((a) => a.slice(0, min(a.length, last + 1))),
      sr,
    );
  }
  const soft = (a, k) => {
    const n = tanh(k);
    for (let i = 0; i < a.length; i++) a[i] = tanh(a[i] * k) / n;
    return a;
  };

  // ── drums. A skin has its own row of tones (they are not a chord); hit hard it is stretched for a moment, so the pitch falls.
  const SKIN = [
    [1, 0],
    [1.593, 1],
    [2.135, 1.6],
    [2.295, 0.1],
    [2.653, 2],
    [2.917, 1],
    [3.155, 2.4],
    [3.5, 1.6],
    [3.598, 0.1],
    [4.06, 2.4],
    [4.6, 1.8],
  ];
  function drum({ f, bend, bendT, decay, off, slap, slapF, body, drive, len, mid = 250, lift = 11, sr = HI }) {
    const n = floor(len * sr),
      modes = SKIN.map(([r, m], k) => ({
        r,
        a: (m < 0.5 ? (k ? 0.8 : 0.5 - off * 0.15) : off) * pow(0.88, k),
        tau: decay / (1 + 1.15 * (r - 1)),
        p: rnd() * 0.5,
      })),
      ch = [0, 1].map((side) => {
        const o = new Float32Array(n),
          w = modes.map((d, k) => d.a * (k ? 1 + (side ? 0.35 : -0.35) * (k % 2 ? 1 : -1) : 1));
        let th = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          th += (PI2 * f * (1 + bend * exp(-t / bendT))) / sr;
          let s = 0;
          for (let k = 0; k < modes.length; k++) {
            const e = t / modes[k].tau;
            if (e < 7) s += w[k] * exp(-e) * sin(th * modes[k].r + modes[k].p);
          }
          o[i] = s * min(1, t / 0.0012);
        }
        return o;
      });
    // the stick on the skin, and the wooden barrel answering
    const hit = new Float32Array(n);
    burst(hit, sr, 'band', slapF, slapF * 0.45, 0.8, 0.0006, 0.022, slap);
    burst(hit, sr, 'low', slapF * 3, slapF, 0.6, 0.0003, 0.0045, slap * 0.9);
    const shell = new Float32Array(n);
    ring(
      shell,
      sr,
      body.map(([bf, a]) => [bf, a, 0.05]),
    );
    for (const o of ch) for (let i = 0; i < n; i++) o[i] += hit[i] + shell[i];
    // a little crooked, so that a low drum also makes the octave above itself: small loudspeakers show that instead of the ground tone
    for (const o of ch) {
      level([o], 1);
      for (let i = 0; i < n; i++) o[i] = tanh(o[i] * drive * 1.6 + 0.35 * abs(o[i]) * drive);
      through(o, filter('high', 32, 0.7, sr), filter('peak', mid, 0.7, sr, lift), filter('peak', 3000, 0.8, sr, -3));
    }
    return { sr, ch: trim(level(ch, 0.9), sr, -54) };
  }

  // ── many players together: copies of single strokes, each a little early or late, higher or lower, from its own place in a large space
  function crew(singles, { n, late, tune, len, room = 0.35, drive = 1.5, low = 34, dark = 5200, warm = 0 }) {
    const sr = singles[0].sr,
      ch = [buf(len, sr), buf(len, sr)];
    for (let k = 0; k < n; k++) {
      const one = singles[k % singles.length].ch,
        src = one[k % one.length],
        rate = pow(2, (tune * noise()) / 12),
        at = max(0, late * 1.6 + late * (rnd() + rnd() + rnd() - 1.5)) * sr,
        a = rr(0.6, 1) / sqrt(n),
        p = 0.1 + (0.8 * k) / max(1, n - 1),
        l = a * sqrt(1 - p) * 1.4,
        r = a * sqrt(p) * 1.4,
        i0 = Math.ceil(at);
      for (let i = i0; i < ch[0].length; i++) {
        const x = (i - at) * rate,
          j = floor(x);
        if (j + 1 >= src.length) break;
        const y = src[j] + (src[j + 1] - src[j]) * (x - j);
        ch[0][i] += y * l;
        ch[1][i] += y * r;
      }
    }
    // the walls of the great space answer at once, dull and spread
    if (room) {
      const wet = ch.map((o) => through(o.slice(), filter('low', 900, 0.5, sr), filter('high', 70, 0.7, sr)));
      wet.forEach((o, c) => {
        smear(o, sr, 23 + 6 * c, 5);
        const d = floor((0.021 + 0.009 * c) * sr);
        for (let i = d; i < o.length; i++) ch[1 - c][i] += o[i - d] * room;
      });
    }
    level(ch, 1);
    // bent a little: a low stroke then also sounds in the octaves above it, which small loudspeakers can show
    for (const o of ch) {
      for (let i = 0; i < o.length; i++) o[i] = tanh(o[i] * drive * 1.5 + 0.3 * abs(o[i]) * drive);
      through(o, filter('high', low, 0.7, sr), filter('low', dark, 0.6, sr), filter('peak', 170, 0.8, sr, warm), filter('peak', 3200, 0.8, sr, -1.5));
    }
    return { sr, ch: trim(level(ch, 0.92), sr, -50) };
  }

  // ── plucked string: a wave runs round in a loop and loses its brightness; read between the numbers, so that it can be bent like a real string
  function pluck({ m, len, t60, bright, pick = 0.13, vib = 0, bend = 0.25, nail = 0.3, sr = HI }) {
    const f0 = hz(m),
      size = 4096,
      line = new Float32Array(size),
      out = buf(len, sr),
      N = sr / f0,
      keep = pow(10, (-3 * N) / (t60 * sr)),
      b = 0.5 * (1 - bright),
      // the first push: soft noise and a bent string together, combed by the place of the finger
      ex = new Float32Array(Math.ceil(N) + 2);
    let lp = 0;
    for (let i = 0; i < ex.length; i++) {
      lp += (noise() - lp) * (0.25 + 0.6 * bright);
      const x = i / N;
      ex[i] = lp * 0.75 + (x < pick ? x / pick : (1 - x) / (1 - pick)) * 0.9 - 0.45;
    }
    const comb = max(1, round(N * pick));
    let w = 0,
      y1 = 0,
      dc = 0;
    for (let i = 0; i < out.length; i++) {
      const t = i / sr,
        c = bend * exp(-t / 0.03) + vib * 0.35 * min(1, max(0, t - 0.28) * 3) * sin(PI2 * 5.1 * (t - 0.28)),
        d = N / pow(2, c / 12) - b,
        r = w - d + size,
        k = floor(r),
        q = r - k,
        g = (n) => line[(k + n) & (size - 1)],
        p0 = g(-1),
        p1 = g(0),
        p2 = g(1),
        p3 = g(2),
        v = p1 + 0.5 * q * (p2 - p0 + q * (2 * p0 - 5 * p1 + 4 * p2 - p3 + q * (3 * (p1 - p2) + p3 - p0))),
        y = keep * ((1 - b) * v + b * y1);
      y1 = v;
      const x = i < ex.length ? ex[i] - (i >= comb ? ex[i - comb] * 0.7 : 0) : 0,
        s = y + x;
      dc += (s - dc) * 0.0006;
      line[w & (size - 1)] = s - dc;
      w++;
      out[i] = s;
    }
    const wood = [
      filter('peak', 190, 2.5, sr, 5),
      filter('peak', 420, 2, sr, 4),
      filter('peak', 2600, 1, sr, -5),
      filter('high', 60, 0.7, sr),
      filter('low', 7000, 0.6, sr),
    ];
    burst(out, sr, 'band', 2300, 1500, 1.2, 0.0003, 0.004, nail);
    through(out, ...wood);
    return { sr, ch: trim(level([out], 0.85), sr) };
  }

  // ── metal
  const pairs = (list, beat) =>
    list.flatMap(([f, a, t, s]) => [
      [f - rr(0.2, beat), a * 0.6, t, s],
      [f + rr(0.2, beat), a * 0.5, t * 0.92, s],
    ]);
  function bell(f, len, dark = 1) {
    const sr = HI,
      o = buf(len, sr),
      T = [
        [0.5, 0.22, 1.5],
        [1, 1, 1.25],
        [1.187, 0.3, 0.85],
        [1.506, 0.1, 0.7],
        [2.003, 0.62, 0.72],
        [2.52, 0.16, 0.42],
        [2.68, 0.14, 0.4],
        [3.011, 0.26, 0.36],
        [4.17, 0.2, 0.24],
        [5.43, 0.1, 0.15],
        [6.8, 0.06, 0.1],
        [8.3, 0.04, 0.06],
      ];
    ring(
      o,
      sr,
      pairs(
        T.map(([r, a, t]) => [f * r, a * pow(dark, -log2(max(1, r))), t * pow(500 / f, 0.35)]),
        0.9,
      ),
    );
    burst(o, sr, 'band', min(6000, f * 5), f * 3, 1, 0.0004, 0.006, 0.25);
    return { sr, ch: trim(level([o], 0.8), sr, -56) };
  }
  // a great gong: the low tones speak at once, the high ones bloom later out of them
  function gong({ f, len, n, top, bloom, decay, sr = LOW }) {
    const ch = [buf(len, sr), buf(len, sr)],
      modes = [];
    for (let k = 0; k < n; k++) {
      const x = k / (n - 1),
        q = f * pow(top / f, pow(x, 0.8)) * (k ? rr(0.97, 1.03) : 1),
        o = log2(q / f);
      modes.push([q, pow(0.93, o) * (k ? rr(0.35, 1) : 0.8), decay / (1 + 0.75 * o), 0.003 + bloom * min(1, o / 3)]);
    }
    for (const o of ch)
      ring(
        o,
        sr,
        pairs(
          modes.map((m) => [m[0], m[1] * rr(0.5, 1), m[2], m[3]]),
          1.3,
        ),
      );
    const thud = buf(0.25, sr);
    burst(thud, sr, 'low', 420, 160, 0.7, 0.003, 0.03, 2.2);
    for (const o of ch) for (let i = 0; i < thud.length; i++) o[i] += thud[i];
    return { sr, ch: trim(level(ch, 0.85), sr, -54) };
  }
  // ── wood and clay
  function wood(f, tau, hollow) {
    const sr = HI,
      o = buf(0.5, sr);
    ring(o, sr, [
      [f, 1, tau, 0, 0],
      [f * 2.57, 0.4, tau * 0.45, 0, 0],
      [f * 4.63, 0.2, tau * 0.22, 0, 0],
      [f * 0.52, hollow, tau * 1.3, 0, 0],
    ]);
    burst(o, sr, 'band', f * 2.2, f * 1.6, 1.4, 0.0003, 0.004, 0.5);
    return { sr, ch: trim(level([o], 0.8), sr) };
  }
  // pieces of clay: n of them, most at once, the rest falling after
  function shards({ n, spread, low, high, thud, len, sr = MID }) {
    const ch = [buf(len, sr), buf(len, sr)];
    for (let k = 0; k < n; k++) {
      const at = rnd() < 0.35 ? rnd() * 0.014 : min(len - 0.12, -Math.log(1 - rnd() * 0.98) * spread),
        size = pow(rnd(), 1.7),
        f = low * pow(high / low, 1 - size) * rr(0.9, 1.1),
        a = (0.25 + size) * exp(-at / (spread * 1.6)) * rr(0.3, 1),
        tau = (0.006 + 0.03 * size) * rr(0.7, 1.3),
        pan = rnd();
      ch.forEach((o, s) =>
        ring(
          o,
          sr,
          [
            [f, a * (s ? pan : 1 - pan), tau],
            [f * rr(1.65, 2.2), a * 0.45 * (s ? pan : 1 - pan), tau * 0.6],
            [f * rr(2.7, 3.4), a * 0.2 * (s ? pan : 1 - pan), tau * 0.35],
          ],
          at,
        ),
      );
    }
    const c = buf(min(len, 0.5), sr);
    burst(c, sr, 'band', 1500, 650, 0.7, 0.0005, 0.02 + spread * 0.2, 1.3);
    burst(c, sr, 'low', 420, 170, 0.8, 0.001, 0.03 + spread * 0.1, thud);
    for (const o of ch) for (let i = 0; i < c.length; i++) o[i] += c[i];
    for (const o of ch) through(o, filter('low', 6200, 0.6, sr), filter('peak', 3300, 0.9, sr, -5));
    return { sr, ch: trim(level(ch, 0.85), sr, -52) };
  }

  // ── small dry things rubbed or stepped on: a brush, paper, straw, snow. Many tiny grains of noise
  function rustle({ len, n, low, high, soft, shape, hush = 0, sr = MID }) {
    const o = buf(len, sr);
    for (let k = 0; k < n; k++) {
      const x = rnd(),
        a = shape(x) * rr(0.3, 1);
      if (a > 0.02) burst(o, sr, 'band', rr(low, high), rr(low, high), 1.1, soft, rr(0.004, 0.012), a, x * (len - 0.05));
    }
    if (hush) {
      const f = filter('band', (low + high) / 2, 0.6, sr);
      for (let i = 0; i < o.length; i++) o[i] += f(noise()) * hush * shape(i / o.length);
    }
    through(o, filter('low', high * 1.3, 0.6, sr), filter('high', 90, 0.7, sr));
    return { sr, ch: [ends(level([o], 0.6), sr)[0]] };
  }

  // ── gunpowder
  // smears a sound a little, as the air and a slope do
  function smear(a, sr, ms, times) {
    for (let k = 0; k < times; k++) {
      const d = max(1, round(((ms * (0.6 + 0.27 * k)) / 1000) * sr)),
        h = new Float32Array(d);
      let p = 0;
      for (let i = 0; i < a.length; i++) {
        const z = h[p],
          y = z - 0.6 * a[i];
        h[p] = a[i] + 0.6 * y;
        a[i] = y;
        p = (p + 1) % d;
      }
    }
    return a;
  }
  function boom({ low, from, thump, air, airTo, tail, crack, drive, echo, len, roar = 5, sr = MID }) {
    const dry = buf(len, sr);
    let th = 0;
    for (let i = 0; i < dry.length; i++) {
      const t = i / sr;
      th += (PI2 * (low + (from - low) * exp(-t / 0.07) + low * 0.35 * exp(-t / 0.3))) / sr;
      const e = exp(-t / thump);
      dry[i] = e > 0.0005 ? (sin(th) + 0.22 * sin(2 * th) + 0.1 * sin(3 * th)) * e * min(1, t / 0.002) : 0;
    }
    soft(dry, drive);
    const ch = [dry.slice(), dry];
    for (const o of ch) {
      const n = buf(len, sr);
      burst(n, sr, 'low', air, airTo, 0.5, 0.002, tail, 0.95);
      burst(n, sr, 'low', air * 0.35, airTo * 0.7, 0.6, 0.004, tail * 2.4, 0.5);
      burst(n, sr, 'band', 520, 240, 0.6, 0.006, tail * 1.7, roar);
      burst(n, sr, 'band', 2400, 900, 0.7, 0.0004, 0.006, crack);
      for (let i = 0; i < o.length; i++) o[i] = tanh((o[i] * 0.6 + n[i]) * 1.15);
      through(o, filter('high', 30, 0.7, sr));
    }
    // the mountains answer: later, duller, from other sides
    if (echo) {
      const src = ch[0].slice(0, floor(0.7 * sr));
      for (const [at, g, f, pan] of [
        [0.31, 0.34, 900, 0.8],
        [0.56, 0.25, 620, 0.18],
        [0.94, 0.17, 430, 0.68],
        [1.45, 0.1, 300, 0.35],
      ]) {
        const e = new Float32Array(floor(1.5 * sr));
        e.set(src);
        through(e, filter('low', f, 0.6, sr), filter('high', 70, 0.7, sr));
        smear(e, sr, 31, 4);
        const n0 = floor(at * sr);
        for (let i = 0; i < e.length && n0 + i < ch[0].length; i++) {
          ch[0][n0 + i] += e[i] * g * echo * (1 - pan) * 1.6;
          ch[1][n0 + i] += e[i] * g * echo * pan * 1.6;
        }
      }
    }
    return { sr, ch: trim(level(ch, 0.95), sr, -50) };
  }
  // powder that flies: rushing air with a dark core, no tone
  function whistle(f0, f1, len) {
    const sr = MID,
      ch = [buf(len, sr), buf(len, sr)];
    for (const o of ch) {
      const a = filter('band', f0, 1.4, sr),
        b = filter('band', f0 * 0.4, 1, sr);
      for (let i = 0; i < o.length; i++) {
        const x = i / o.length;
        if (i % 64 === 0) {
          a.set(f0 * pow(f1 / f0, x), 1.6);
          b.set(f0 * 0.35 * pow(f1 / f0, x * 0.6), 1);
        }
        const w = noise();
        o[i] = (a(w) + b(w) * 1.3) * min(1, x * 6) * pow(1 - x, 0.8);
      }
    }
    return { sr, ch: ends(level(ch, 0.6), sr) };
  }
  // a row of firecrackers
  function crackle(n, len, sr = MID) {
    const ch = [buf(len, sr), buf(len, sr)];
    for (let k = 0; k < n; k++) {
      const at = pow(rnd(), 1.5) * (len - 0.1),
        a = rr(0.3, 1) * (1 - at / len),
        p = rnd(),
        x = buf(0.06, sr);
      burst(x, sr, 'band', rr(900, 2000), 600, 0.8, 0.0003, rr(0.004, 0.011), a);
      burst(x, sr, 'low', 500, 200, 0.7, 0.0005, 0.008, a * 0.7);
      const n0 = floor(at * sr);
      for (let i = 0; i < x.length && n0 + i < ch[0].length; i++) {
        ch[0][n0 + i] += x[i] * (1 - p);
        ch[1][n0 + i] += x[i] * p;
      }
    }
    return { sr, ch: ends(level(ch, 0.7), sr) };
  }
  // loops: everything is written round a circle, so there is no seam
  function circle(len, sr, count, one) {
    const n = floor(len * sr),
      ch = [new Float32Array(n), new Float32Array(n)];
    for (let k = 0; k < count; k++) {
      const x = one(k / count),
        n0 = floor((x.at ?? rnd()) * n);
      for (let i = 0; i < x.a.length; i++) {
        const j = (n0 + i) % n;
        ch[0][j] += x.a[i] * (1 - x.p);
        ch[1][j] += x.a[i] * x.p;
      }
    }
    return ch;
  }
  // noise on a circle: begins again without a seam, because the end is mixed into the beginning
  function hush(len, sr, fs, shape = () => 1) {
    const n = floor(len * sr),
      m = floor(0.5 * sr),
      a = new Float32Array(n + m);
    for (let i = 0; i < a.length; i++) a[i] = noise();
    through(a, ...fs());
    for (let i = 0; i < m; i++) a[i] = a[i] * sqrt(i / m) + a[n + i] * sqrt(1 - i / m);
    const o = a.slice(0, n);
    for (let i = 0; i < n; i++) o[i] *= shape(i / n);
    return o;
  }
  const loop = (ch, sr, peak) => ({ sr, ch: level(ch, peak), loop: true });

  // ── feet
  const foot = (sr, hard) => {
    const a = buf(0.09, sr);
    ring(a, sr, [[rr(75, 150), rr(0.5, 1), rr(0.012, 0.022), 0, 0]]);
    burst(a, sr, 'band', rr(300, 1100), 260, 0.8, 0.002, rr(0.008, 0.02), 1.5 * hard);
    if (rnd() < 0.3) ring(a, sr, [[rr(900, 2100), 0.08 * hard, 0.012]]);
    return through(a, filter('high', 85, 0.7, sr));
  };
  function tramp(spread) {
    const sr = LOW,
      ch = [buf(0.55, sr), buf(0.55, sr)];
    for (let k = 0; k < 240; k++) {
      const a = foot(sr, 1),
        at = max(0, 0.13 + spread * (rnd() + rnd() + rnd() - 1.5)),
        p = rnd(),
        n0 = floor(at * sr);
      for (let i = 0; i < a.length && n0 + i < ch[0].length; i++) {
        ch[0][n0 + i] += a[i] * (1 - p);
        ch[1][n0 + i] += a[i] * p;
      }
    }
    for (const o of ch) through(soft(level([o], 1)[0], 1.6), filter('high', 60, 0.7, sr));
    return { sr, ch: trim(level(ch, 0.85), sr, -46), lead: 0.13 };
  }

  // ── long tones: strings, breath and throats. A curve says how loud each partial is at a given pitch in Hz, so that a sliding note passes through the body of
  // the instrument as a real one does. All partials come from one sine by adding (Chebyshev), which is cheap.
  const hump = (f, c, w, a) => a / (1 + pow((f - c) / w, 2));
  const LONG = {
    // two strings and a skin of snake: nasal, singing
    fiddle: {
      sr: MID,
      parts: 26,
      top: 8000,
      amp: (k, f) =>
        (abs(sin(k * 0.36)) / k) *
        (hump(f, 460, 260, 1) + hump(f, 980, 260, 0.95) + hump(f, 1750, 420, 0.7) + hump(f, 2900, 600, 0.22) + 0.05) *
        (f > 3200 ? pow(3200 / f, 1.5) : 1),
      loud: 0.35,
      vibF: 5.6,
      vib: 0.3,
      vibIn: 0.16,
      glide: 0.09,
      att: 0.07,
      rel: 0.16,
      dip: 0.22,
      air: 0.05,
      airF: [2100, 1],
    },
    // the long bamboo flute: almost a pure tone, with breath
    flute: {
      sr: MID,
      parts: 8,
      top: 7000,
      amp: (k, f, v) =>
        [0, 1, 0.42 * v + 0.05, 0.26 * v * v + 0.03, 0.1 * v * v, 0.06 * v * v * v, 0.03 * v * v * v, 0.015 * v, 0.008 * v][k] *
        (f > 2500 ? 2500 / f : 1),
      loud: 0.55,
      vibF: 4.9,
      vib: 0.17,
      vibIn: 0.35,
      glide: 0.045,
      att: 0.06,
      rel: 0.14,
      dip: 0.4,
      air: 0.42,
      airF: null, // the breath sounds at the pitch of the tube
    },
    // low brass: the louder, the brighter; it grows into a note and tears a little at the start
    horn: {
      sr: LOW,
      parts: 34,
      top: 4600,
      amp: (k, f, v) => (exp(-k / (1.6 + 9 * v)) * (0.35 + hump(f, 420, 260, 1) + hump(f, 900, 380, 0.55))) / (1 + pow(f / 2300, 3)),
      loud: 0.62,
      vibF: 4.4,
      vib: 0.06,
      vibIn: 0.5,
      glide: 0.05,
      att: 0.1,
      rel: 0.2,
      dip: 0.3,
      air: 0.03,
      airF: [700, 0.8],
    },
    // many low and middle strings together
    strings: {
      sr: MID,
      parts: 30,
      top: 6500,
      amp: (k, f) =>
        ((abs(sin(k * 0.42)) + 0.12) / k) *
        (0.3 + hump(f, 300, 180, 0.8) + hump(f, 700, 300, 0.7) + hump(f, 1500, 600, 0.5)) *
        (f > 3000 ? pow(3000 / f, 1.6) : 1),
      loud: 0.4,
      vibF: 5.3,
      vib: 0.14,
      vibIn: 0.2,
      glide: 0.05,
      att: 0.16,
      rel: 0.3,
      dip: 0.12,
      air: 0.035,
      airF: [2200, 0.7],
    },
    men: {
      sr: LOW,
      parts: 44,
      top: 3300,
      loud: 0.3,
      vibF: 4.6,
      vib: 0.1,
      vibIn: 0.3,
      glide: 0.07,
      att: 0.12,
      rel: 0.25,
      dip: 0.12,
      air: 0.05,
      airF: [1100, 0.8],
    },
  };
  const VOWEL = {
    o: [430, 80, 1, 780, 110, 0.55, 2350, 180, 0.05],
    a: [660, 95, 1, 1080, 120, 0.6, 2450, 200, 0.1],
    u: [320, 70, 1, 680, 100, 0.28, 2200, 180, 0.02],
    m: [230, 80, 1, 950, 200, 0.04, 2200, 200, 0.008],
  };
  const vowel = (v) => {
    const [a, b, c, d, e, g, h, i, j] = VOWEL[v] || VOWEL.o;
    return (k, f) => (pow(k, -0.75) * (hump(f, a, b, c) + hump(f, d, e, g) + hump(f, h, i, j) + 0.012)) / (1 + pow(f / 2600, 4));
  };
  // one player, one track. Notes in order; touching notes are tied together.
  function play(I, notes, len, amp, who) {
    const sr = I.sr,
      n = floor(len * sr),
      o = new Float32Array(n),
      parts = min(I.parts, Math.ceil(I.top / hz(min(...notes.map((q) => q.m)) - 1))),
      B = 48, // the slow things are worked out every 48 numbers
      A = new Float32Array(I.parts + 1),
      dA = new Float32Array(I.parts + 1),
      airA = filter('band', I.airF ? I.airF[0] : 600, I.airF ? I.airF[1] : 9, sr),
      airB = filter('band', 1200, 9, sr);
    let th = rnd() * 6,
      j = -1,
      pitch = notes[0].m,
      vol = 0,
      dVol = 0,
      f = hz(pitch),
      df = 0,
      vibPh = rnd() * 6,
      drift = 0,
      airV = 0,
      dAir = 0,
      loud = 0;
    const late = who ? who.late : 0,
      tune = who ? who.tune : 0;
    for (let i0 = 0; i0 < n; i0 += B) {
      const t = i0 / sr - late;
      while (j + 1 < notes.length && notes[j + 1].t <= t) j++;
      const a = notes[max(j, 0)],
        before = j > 0 ? notes[j - 1] : null,
        tied = before && before.t + before.d > a.t - 0.02,
        u = t - a.t;
      let want = 0,
        goal = a.m;
      if (j >= 0 && u < a.d) {
        const at = a.att ?? I.att;
        want = a.v * (tied ? 1 - I.dip * exp(-pow((u - 0.012) / 0.02, 2)) : min(1, u / at));
        want *= 1 + 0.16 * sin(Math.PI * min(1, u / a.d)) - (a.d > 0.5 ? 0.12 * (u / a.d) : 0); // a long note breathes
        if (!tied) goal += (a.scoop ?? -0.7) * exp(-u / 0.05);
        if (a.grace && u < 0.075) goal += a.grace;
        if (a.trill) goal += sin(PI2 * 7.5 * u) > 0 ? a.trill : 0;
        if (a.fall && u > a.d - 0.22) goal -= a.fall * pow((u - a.d + 0.22) / 0.22, 1.5);
      } else if (j >= 0 && a.fall) goal -= a.fall;
      const quick = a.grace && u < 0.09 ? 0.012 : I.glide;
      pitch += (goal - pitch) * (tied || a.grace || a.fall || u > 0.06 ? 1 - exp(-B / sr / (quick * 0.42)) : 1);
      vibPh += (PI2 * I.vibF * (1 + 0.1 * sin(t * 1.7)) * B) / sr;
      drift += (noise() * 0.12 - drift) * 0.02;
      const deep = I.vib * (a.vib ?? 1) * min(1, max(0, u - I.vibIn) / 0.35),
        nf = hz(pitch + tune + drift * (who ? 1.6 : 0.4) + deep * sin(vibPh)),
        lag = want > loud ? 0.012 : I.rel / 3;
      loud += (want * (1 + 0.32 * deep * sin(vibPh + 0.6)) - loud) * (1 - exp(-B / sr / lag));
      df = (nf - f) / B;
      dVol = (loud - vol) / B;
      const puff = I.air * loud * (1 + 2.2 * exp(-max(0, u) / 0.035) * (tied ? 0.4 : 1));
      dAir = (puff - airV) / B;
      if (!I.airF) {
        airA.set(nf, 7);
        airB.set(nf * 2.02, 9);
      }
      if (loud < 0.0004 && want === 0) {
        f = nf;
        vol = loud;
        airV = puff;
        continue;
      }
      for (let k = 1; k <= parts; k++) {
        const kf = k * nf;
        dA[k] = ((kf < I.top ? amp(k, kf, loud) : 0) - A[k]) / B;
      }
      for (let i = i0; i < min(n, i0 + B); i++) {
        f += df;
        vol += dVol;
        airV += dAir;
        th += (PI2 * f) / sr;
        if (th > PI2) th -= PI2;
        const c2 = 2 * cos(th);
        let s1 = sin(th),
          s0 = 0,
          s = 0;
        for (let k = 1; k <= parts; k++) {
          A[k] += dA[k];
          s += A[k] * s1;
          const nx = c2 * s1 - s0;
          s0 = s1;
          s1 = nx;
        }
        const w = noise();
        o[i] = s * vol * I.loud + (airA(w) + (I.airF ? 0 : airB(w) * 0.5)) * airV;
      }
    }
    return o;
  }
  function sing(kind, notes, len) {
    const I = LONG[kind] || LONG.men;
    seed = 77 + round(notes[0].m * 13 + len * 100);
    let ch;
    const many = { men: [7, 0.46, 0.13, 0.035], horn: [3, 0.62, 0.05, 0.018], strings: [5, 0.55, 0.07, 0.022] }[kind];
    if (many) {
      const [N, gain, off, late] = many,
        n = floor(len * I.sr),
        amp = I.amp || vowel(notes[0].say || 'o');
      ch = [new Float32Array(n), new Float32Array(n)];
      for (let k = 0; k < N; k++) {
        const p = 0.12 + (0.76 * k) / (N - 1),
          a = play(I, notes, len, amp, { late: rnd() * late, tune: rr(-off, off) }),
          l = sqrt(1 - p),
          r = sqrt(p);
        for (let i = 0; i < n; i++) {
          ch[0][i] += a[i] * l;
          ch[1][i] += a[i] * r;
        }
      }
      for (const o of ch) for (let i = 0; i < n; i++) o[i] = tanh(o[i] * gain);
    } else {
      ch = [play(I, notes, len, I.amp)];
      if (kind === 'fiddle') through(ch[0], filter('high', 170, 0.7, I.sr));
    }
    return { sr: I.sr, ch: ends(ch, I.sr, 0.002, 0.05) };
  }
  // a short shout of many throats
  function shoutHo(m, say, len, drop) {
    const r = sing('men', [{ t: 0.012, d: len * 0.5, m, v: 1, att: 0.02, scoop: 2.5, fall: drop, say, vib: 0 }], len);
    for (const o of r.ch) {
      burst(o, r.sr, 'band', 900, 600, 0.7, 0.008, 0.02, 0.35);
      through(o, filter('peak', 700, 1, r.sr, 3));
    }
    return { sr: r.sr, ch: trim(level(r.ch, 0.8), r.sr, -46) };
  }

  // short strokes of many bows, for driving figures
  function stroke(m, k) {
    const sr = MID,
      r = sing('strings', [{ t: 0.004, d: 0.085, m, v: 1, att: 0.012, scoop: 0.25, vib: 0 }], 0.42);
    seed = m * 31 + k;
    for (const o of r.ch) {
      for (let i = 0; i < o.length; i++) o[i] *= exp(-max(0, i / sr - 0.03) / 0.085);
      burst(o, sr, 'band', 1300 + 200 * k, 900, 0.8, 0.002, 0.012, 0.1);
      through(o, filter('peak', 330, 1, sr, 3), filter('low', 5200, 0.6, sr));
    }
    return { sr, ch: trim(level(r.ch, 0.8), sr, -46) };
  }
  // metal that swells towards a bar line
  function swell(len) {
    const sr = MID,
      ch = [buf(len, sr), buf(len, sr)];
    for (const o of ch) {
      const T = [];
      for (let k = 0; k < 44; k++) T.push([rr(320, 3600) * rr(0.8, 1), rr(0.3, 1), 1.1]);
      ring(o, sr, T);
      const f = filter('band', 1800, 0.5, sr);
      for (let i = 0; i < o.length; i++) {
        const x = i / o.length;
        o[i] = (o[i] * exp(i / sr / 1.1) * 0.05 + f(noise()) * 0.5) * pow(x, 2.6) * min(1, (1 - x) * 26);
      }
      through(o, filter('low', 4200, 0.6, sr));
    }
    return { sr, ch: level(ch, 0.7) };
  }

  // ── rooms: what a clap leaves behind in them
  function room({ len, bright, early, echo, near = 0.02 }) {
    const sr = HI,
      ch = [buf(len, sr), buf(len, sr)];
    for (const [s, o] of ch.entries()) {
      const lp = [filter('low', bright, 0.5, sr), filter('low', bright * 0.4, 0.5, sr)];
      for (let i = floor(near * sr); i < o.length; i++) {
        const t = i / sr,
          w = noise(),
          e = exp((-6.9 * t) / len);
        // the high tones die sooner
        o[i] = (lp[0](w) * exp(-t * 3.2) * 0.9 + lp[1](w) * 1.25) * e * min(1, (t - near) / 0.03);
      }
      for (let k = 0; k < early; k++) {
        const i = floor((0.008 + 0.07 * pow(rnd(), 1.4)) * sr);
        o[i] += (rnd() < 0.5 ? -1 : 1) * rr(0.3, 1);
      }
      for (const [at, g, f, p] of echo || []) {
        const e = buf(0.5, sr);
        burst(e, sr, 'low', f, f * 0.6, 0.6, 0.012, 0.06, 1);
        const n0 = floor(at * sr);
        for (let i = 0; i < e.length && n0 + i < o.length; i++) o[n0 + i] += e[i] * g * (s ? p : 1 - p) * 2;
      }
      through(o, filter('high', 130, 0.7, sr));
    }
    // the same loudness for every room
    let e = 0;
    for (const o of ch) for (let i = 0; i < o.length; i++) e += o[i] * o[i];
    const g = 1 / sqrt(e / 2);
    for (const o of ch) for (let i = 0; i < o.length; i++) o[i] *= g;
    return { sr, ch: ends(ch, sr, 0, 0.05) };
  }

  const deep = (k) =>
      drum({
        f: [46, 49, 44][k],
        bend: 0.7,
        bendT: 0.05,
        decay: 0.5,
        off: 0.35,
        slap: 0.35,
        slapF: 420,
        body: [
          [98, 0.6],
          [147, 0.35],
          [232, 0.18],
        ],
        drive: 1.8,
        len: 2,
        mid: 150,
        lift: 6,
      }),
    large = (k) =>
      drum({
        f: 60 + 1.5 * k,
        bend: 0.6,
        bendT: 0.035,
        decay: 0.34 - 0.02 * k,
        off: 0.45 + 0.08 * k,
        slap: k > 2 ? 0.6 : 1.7,
        slapF: k > 2 ? 620 : 1150,
        body: [
          [172, 0.5],
          [262, 0.3],
          [390, 0.16],
        ],
        drive: 1.6,
        len: 1.6,
        mid: 210,
        lift: 8,
      }),
    middle = (k) =>
      drum({
        f: 96 + 3 * k,
        bend: 0.42,
        bendT: 0.025,
        decay: 0.2 - 0.012 * k,
        off: 0.6 + 0.08 * k,
        slap: k > 2 ? 0.6 : 1.5,
        slapF: k > 2 ? 850 : 1500,
        body: [
          [215, 0.35],
          [330, 0.25],
        ],
        drive: 1.5,
        len: 1,
        mid: 260,
        lift: 6,
      }),
    small = (k) =>
      drum({
        f: 158 + 6 * k,
        bend: 0.25,
        bendT: 0.016,
        decay: 0.11,
        off: 0.8 + 0.08 * k,
        slap: k > 2 ? 0.45 : 0.85,
        slapF: k > 2 ? 1000 : 1400,
        body: [
          [330, 0.25],
          [520, 0.14],
        ],
        drive: 1.3,
        len: 0.6,
        mid: 330,
        lift: 4,
      });
  function army(m, say, len, drop) {
    const voices = [0, 1, 2, 3].map((k) => {
      const r = shoutHo(m + [0, 0.3, -0.35, 12][k], say, len, drop);
      for (const o of r.ch) for (let i = 0; i < o.length; i++) o[i] *= 1 + 0.55 * sin((PI2 * (27 + 4 * k) * i) / r.sr + k);
      return r;
    });
    return crew(voices, { n: 20, late: 0.03, tune: 0.8, len: len + 0.5, room: 0.8, drive: 1.3, low: 60, dark: 2600, warm: 2 });
  }

  // the throat of a great beast: a low voice that flutters, its mouth opens and closes again. open: where the mouth sounds at first, wide open, at the end (Hz)
  function growl({ m, len, rough, beat, open, fire }) {
    const sr = MID,
      ch = [buf(len, sr), buf(len, sr)];
    ch.forEach((o, c) => {
      const f1 = filter('band', open[0], 1.6, sr),
        f2 = filter('band', open[0] * 2.6, 2, sr),
        body = filter('low', 210, 0.7, sr);
      let th = rnd(),
        fl = rnd() * 6,
        h = 0;
      for (let i = 0; i < o.length; i++) {
        const x = i / o.length,
          t = i / sr,
          mouth = x < 0.35 ? open[0] + (open[1] - open[0]) * (x / 0.35) : open[1] + (open[2] - open[1]) * pow((x - 0.35) / 0.65, 0.7);
        if (i % 40 === 0) {
          f1.set(mouth, 1.6);
          f2.set(mouth * 2.6, 2);
          h = noise();
        }
        fl += (PI2 * beat * (1 + 0.25 * sin(t * 7 + c) + 0.2 * h)) / sr;
        th += (hz(m + 3.5 * sin(Math.PI * pow(x, 0.7)) - 3 * x + 0.12 * c) * (1 + 0.03 * h)) / sr;
        th -= floor(th);
        const flap = 1 - rough * (0.5 + 0.5 * sin(fl)),
          w = noise(),
          src = tanh((pow(1 - th, 3) * 2 - 0.5) * 2 * flap) + w * (0.35 + fire) * flap;
        o[i] = (f1(src) * 1.5 + f2(src) * 0.8 + body(src) * 1.1) * min(1, t / 0.05) * pow(1 - x, 0.9);
      }
      soft(level([o], 1)[0], 1.7);
      through(o, filter('low', 3600, 0.6, sr), filter('high', 42, 0.7, sr));
    });
    return { sr, ch: trim(level(ch, 0.85), sr, -48) };
  }

  // ── the list
  const LIST = {
    heart: () =>
      drum({
        f: 46,
        bend: 0.4,
        bendT: 0.03,
        decay: 0.16,
        off: 0.25,
        slap: 0.12,
        slapF: 300,
        body: [
          [110, 0.6],
          [180, 0.3],
        ],
        drive: 2.2,
        len: 0.8,
        sr: LOW,
      }),
    bell1: () => bell(293.66, 4.2, 1.1),
    bell2: () => bell(587.33, 3.2, 1.2),
    bell3: () => bell(1174.66, 2, 1.3),
    temple: () => bell(146.83, 6, 1.05),
    gongMid: () => gong({ f: 73.4, len: 4.2, n: 46, top: 2600, bloom: 0.1, decay: 1.5 }),
    gongBig: () => gong({ f: 48, len: 8, n: 84, top: 3400, bloom: 0.42, decay: 2.6 }),
    // ── the great moments of the places
    // a hundred thousand feet, once: short, dry, as low as it gets, and then the long answer of a hall of stone
    hundred: () => {
      const sr = HI,
        len = 6.5,
        slam = crew([deep(0), deep(1), large(0), deep(2), large(1)], {
          n: 22,
          late: 0.007,
          tune: 1.4,
          len: 1.6,
          room: 0,
          drive: 3,
          warm: 4,
          dark: 2600,
        }).ch,
        ch = [buf(len, sr), buf(len, sr)],
        dry = [buf(0.9, sr), buf(0.9, sr)];
      for (let k = 0; k < 420; k++) {
        const a = foot(sr, 1.3),
          n0 = floor(max(0, 0.022 + 0.013 * (rnd() + rnd() + rnd() - 1.5) * 2) * sr),
          p = rnd();
        for (let i = 0; i < a.length; i++) {
          dry[0][n0 + i] += a[i] * (1 - p);
          dry[1][n0 + i] += a[i] * p;
        }
      }
      ch.forEach((o, c) => {
        soft(level([dry[c]], 1)[0], 2);
        for (let i = 0; i < dry[c].length; i++) dry[c][i] = (dry[c][i] * 0.55 + (slam[c][i] || 0) * 1.1) * exp(-max(0, i / sr - 0.16) / 0.07);
        o.set(dry[c]);
        // the walls: single answers first, far apart, then everything runs together and dies slowly
        const lp = filter('low', 520, 0.6, sr),
          mid = filter('band', 330, 0.7, sr);
        for (let i = floor(0.11 * sr); i < o.length; i++) {
          const t = i / sr - 0.11,
            w = noise();
          o[i] += (lp(w) * 0.5 + mid(w) * 0.5 * exp(-t * 1.6)) * min(1, t / 0.25) * exp(-t / 1.25);
        }
        for (const [at, g, f] of [
          [0.19 + 0.02 * c, 0.42, 900],
          [0.43 - 0.03 * c, 0.3, 620],
          [0.78 + 0.05 * c, 0.2, 430],
          [1.3 - 0.04 * c, 0.12, 300],
        ]) {
          const e = smear(through(dry[1 - c].slice(), filter('low', f, 0.6, sr)), sr, 27, 4),
            n0 = floor(at * sr);
          for (let i = 0; i < e.length; i++) o[n0 + i] += e[i] * g;
        }
        through(o, filter('high', 27, 0.7, sr));
      });
      return { sr, ch: trim(level(ch, 0.95), sr, -56) };
    },
    // dry clay that tears: it slips and holds, slips and holds
    // ── the fight: the body of a blow (felt more than heard), a jar that cracks, the breath that leaves the hero, the drum that calls
    // (small loudspeakers have no body at all: there the skin and the wood between 200 and 500 Hz carry the blow)
    thud: () =>
      drum({ f: 73.4, bend: 1.1, bendT: 0.02, decay: 0.21, off: 0.4, slap: 1.5, slapF: 560, body: [[110, 0.7], [185, 0.6], [294, 0.8], [440, 0.4]], drive: 2.6, len: 0.8, mid: 280, lift: 6 }), // prettier-ignore
    thudBig: () =>
      drum({ f: 65.4, bend: 1.5, bendT: 0.03, decay: 0.36, off: 0.45, slap: 1.6, slapF: 430, body: [[92, 0.9], [148, 0.7], [233, 0.9], [349, 0.6]], drive: 3.2, len: 1.3, mid: 240, lift: 7 }), // prettier-ignore
    summon: () =>
      drum({ f: 55, bend: 0.45, bendT: 0.05, decay: 0.7, off: 0.55, slap: 1, slapF: 360, body: [[165, 1], [262, 0.7], [415, 0.4]], drive: 2.2, len: 2.2, mid: 330, lift: 9 }), // prettier-ignore
    snap: () => shards({ n: 11, spread: 0.012, low: 520, high: 3200, thud: 1.2, len: 0.35 }),
    gasp: () => {
      const sr = MID,
        o = buf(0.8, sr),
        fs = [
          [filter('band', 520, 5, sr), 1],
          [filter('band', 1150, 6, sr), 0.6],
          [filter('band', 2300, 5, sr), 0.25],
        ];
      let th = 0;
      for (let i = 0; i < o.length; i++) {
        const t = i / sr,
          e = min(1, t / 0.012) * exp(-t / 0.15),
          fall = exp(-t / 0.3);
        if (i % 32 === 0) {
          fs[0][0].set(330 + 260 * fall, 5);
          fs[1][0].set(800 + 420 * fall, 6);
        }
        // a little voice at the start, then only air
        th += (95 + 45 * fall) / sr;
        const w = noise() + 1.4 * exp(-t / 0.05) * ((th % 1) * 2 - 1);
        let y = 0;
        for (const [f, a] of fs) y += f(w) * a;
        o[i] = y * e;
      }
      return { sr, ch: ends(level([o], 0.85), sr) };
    },
    split: () => {
      const sr = MID,
        ch = [buf(1.5, sr), buf(1.5, sr)];
      let t = 0.002,
        gap = 0.05;
      while (t < 1.25) {
        const a = (t < 0.02 ? 1.5 : rr(0.15, 0.9)) * exp(-t / 0.7),
          p = 0.5 + 0.35 * sin(t * 4),
          f = rr(380, 1500);
        ch.forEach((o, c) => {
          const g = a * (c ? p : 1 - p);
          ring(
            o,
            sr,
            [
              [f, g, rr(0.004, 0.012), 0, 0],
              [f * 2.3, g * 0.5, 0.004, 0, 0],
              [f * 0.42, g * 0.9, 0.014, 0, 0],
            ],
            t,
          );
          burst(o, sr, 'band', f * 1.6, f, 0.9, 0.0003, 0.004, g * 1.4, t);
        });
        gap = max(0.004, gap * rr(0.55, 1.5));
        if (gap > 0.11) gap = 0.012;
        t += gap;
      }
      for (const o of ch) {
        burst(o, sr, 'low', 260, 90, 0.7, 0.002, 0.09, 1.6);
        through(o, filter('low', 4600, 0.6, sr), filter('high', 60, 0.7, sr));
      }
      return { sr, ch: trim(level(ch, 0.85), sr, -48) };
    },
    // a wall of water falls over: the blow, then foam that runs out
    surf: () => {
      const sr = MID,
        ch = [buf(5, sr), buf(5, sr)];
      ch.forEach((o, c) => {
        const a = filter('low', 900, 0.5, sr),
          b = filter('band', 1700, 0.6, sr),
          d = filter('low', 120, 0.8, sr);
        for (let i = 0; i < o.length; i++) {
          const t = i / sr,
            w = noise();
          if (i % 64 === 0) {
            a.set(260 + 1900 * exp(-t / 0.7), 0.5);
            b.set(1200 + 900 * exp(-t / 1.6) + 150 * sin(t * 3 + c), 0.6);
          }
          o[i] =
            a(w) * min(1, t / 0.03) * exp(-t / 0.75) +
            b(w) * 0.42 * min(1, t / 0.16) * exp(-t / 1.35) * (0.8 + 0.2 * sin(t * 9 + 2 * c)) +
            d(w) * 2.4 * min(1, t / 0.02) * exp(-t / 0.5);
        }
      });
      return { sr, ch: trim(level(ch, 0.9), sr, -48) };
    },
    // much water on its way, without an end
    flood: () => {
      const sr = LOW,
        one = (k) =>
          hush(
            6,
            sr,
            () => [filter('band', 260, 0.45, sr), filter('low', 1500, 0.6, sr), filter('high', 45, 0.7, sr)],
            (x) => 0.78 + 0.22 * sin(PI2 * (3 * x + 0.4 * k)) * sin(PI2 * 7 * x + k),
          );
      return loop([one(0), one(1)], sr, 0.8);
    },
    // ── the voices of the things one chooses
    // a blast that runs backwards: everything is drawn in
    suck: () => {
      const r = boom({ low: 46, from: 130, thump: 0.3, air: 2400, airTo: 140, tail: 0.24, crack: 0.2, drive: 2.4, echo: 0, len: 1.1 });
      for (const o of r.ch) {
        o.reverse();
        for (let i = 0; i < o.length; i++) o[i] *= pow(i / o.length, 0.7);
      }
      return { sr: r.sr, ch: ends(level(r.ch, 0.85), r.sr, 0.02, 0.006) };
    },
    dragon: () => growl({ m: 29, len: 1.5, rough: 0.75, beat: 21, open: [420, 760, 300], fire: 0.5 }),
    tiger: () => growl({ m: 40, len: 0.85, rough: 0.9, beat: 33, open: [560, 1150, 420], fire: 0.12 }),
    pop: () => boom({ low: 58, from: 150, thump: 0.09, air: 1300, airTo: 160, tail: 0.05, crack: 0.5, drive: 2.2, echo: 0, len: 0.6 }),
    boom1: () => boom({ low: 50, from: 125, thump: 0.2, air: 1900, airTo: 130, tail: 0.1, crack: 0.8, drive: 2.6, echo: 0.6, len: 2.2 }),
    boom2: () => boom({ low: 43, from: 115, thump: 0.34, air: 2100, airTo: 105, tail: 0.17, crack: 0.9, drive: 2.9, echo: 0.9, len: 3 }),
    boom3: () => boom({ low: 36.7, from: 110, thump: 0.6, air: 2300, airTo: 80, tail: 0.3, crack: 1, drive: 3.2, echo: 1.2, len: 4 }),
    whistle: () => whistle(420, 1100, 0.5),
    whistleLong: () => whistle(260, 1300, 1.6),
    crackle: () => crackle(70, 1.5),
    hiss: () => {
      const sr = MID,
        a = hush(2.5, sr, () => [filter('band', 2600, 0.5, sr), filter('peak', 3400, 1, sr, -4), filter('low', 7500, 0.7, sr)]),
        b = circle(2.5, sr, 160, () => {
          const x = buf(0.012, sr);
          burst(x, sr, 'band', rr(1800, 4200), 1500, 1.2, 0.0003, 0.0018, rr(0.4, 1.6));
          return { a: x, p: 0.5 };
        })[0];
      for (let i = 0; i < a.length; i++) a[i] = a[i] * 0.8 + (b[i] || 0);
      return loop([a], sr, 0.7);
    },
    whoosh: () => {
      const sr = MID,
        o = buf(0.55, sr),
        f = filter('band', 500, 1.1, sr);
      for (let i = 0; i < o.length; i++) {
        const x = i / o.length;
        if (i % 32 === 0) f.set(150 + 620 * sin(Math.PI * pow(x, 0.6)), 0.9);
        o[i] = f(noise()) * pow(sin(Math.PI * pow(x, 0.45)), 2);
      }
      return { sr, ch: ends(level([o], 0.7), sr) };
    },
    grind: () => {
      // clay on stone: a giant rising
      const sr = LOW,
        ch = circle(3, sr, 700, () => {
          const a = buf(0.12, sr);
          burst(a, sr, 'band', rr(140, 900), rr(120, 500), 1.6, 0.012, rr(0.01, 0.035), rr(0.2, 1));
          return { a, p: rnd() };
        });
      return loop(ch, sr, 0.8);
    },
    hurt: () =>
      drum({
        f: 82,
        bend: 0.5,
        bendT: 0.02,
        decay: 0.12,
        off: 1,
        slap: 0.9,
        slapF: 620,
        body: [
          [150, 0.5],
          [290, 0.4],
        ],
        drive: 2,
        len: 0.6,
        sr: MID,
      }),
    // the war drums: whole rows of them
    warLow: () => crew([deep(0), deep(1), deep(2)], { n: 6, late: 0.009, tune: 0.5, len: 2.2, drive: 2.6, warm: 7, dark: 3000 }),
    warBig: () => crew([large(0), large(1), large(2)], { n: 9, late: 0.011, tune: 0.8, len: 1.8, drive: 1.9, warm: 3 }),
    warBig2: () => crew([large(3), large(4)], { n: 6, late: 0.013, tune: 0.9, len: 1.4, drive: 1.4, warm: 3, dark: 3200 }),
    warMid: () => crew([middle(0), middle(1), middle(2)], { n: 10, late: 0.012, tune: 1, len: 1.1, drive: 1.6 }),
    warMid2: () => crew([middle(3), middle(4)], { n: 7, late: 0.014, tune: 1, len: 0.9, drive: 1.3, dark: 3400 }),
    warHigh: () => crew([small(0), small(1), small(2)], { n: 9, late: 0.01, tune: 1.2, len: 0.7, room: 0.3, drive: 1.3 }),
    warHigh2: () => crew([small(3), small(4)], { n: 6, late: 0.011, tune: 1.2, len: 0.6, room: 0.3, drive: 1.2, dark: 3600 }),
    warRim: () =>
      crew([wood(430, 0.014, 0.5), wood(520, 0.012, 0.4), wood(610, 0.01, 0.3)], {
        n: 12,
        late: 0.012,
        tune: 2,
        len: 0.5,
        room: 0.5,
        drive: 1.2,
        low: 120,
        dark: 3800,
      }),
    // everybody at once, for the first stroke after a silence
    warSlam: () =>
      crew([deep(0), large(0), deep(1), large(1), middle(0), large(2)], { n: 18, late: 0.012, tune: 0.8, len: 2.6, room: 0.5, drive: 2.6, warm: 3 }),
    // a roll that swells and ends at its last moment
    warRoll: () => {
      const sr = HI,
        len = 2.2,
        ch = [buf(len, sr), buf(len, sr)],
        s = [middle(3), middle(4), large(3)];
      for (let k = 0; k < 110; k++) {
        const x = rnd(),
          at = x * (len - 0.05) * sr,
          src = s[k % 3].ch[k & 1],
          a = pow(x, 1.9) * rr(0.5, 1),
          p = rnd(),
          n0 = floor(at);
        for (let i = 0; i < src.length && n0 + i < ch[0].length; i++) {
          ch[0][n0 + i] += src[i] * a * (1 - p);
          ch[1][n0 + i] += src[i] * a * p;
        }
      }
      for (const o of ch) through(soft(level([o], 1)[0], 1.6), filter('low', 2600, 0.6, sr));
      return { sr, ch: ends(level(ch, 0.85), sr, 0.02, 0.012) };
    },
    // shields struck together: wood, leather and bronze
    shield: () => {
      const one = (k) => {
        const o = buf(0.6, HI),
          f = rr(150, 260);
        ring(o, HI, [
          [f, 1, 0.045, 0, 0],
          [f * 1.7, 0.6, 0.035],
          [f * 2.9, 0.5, 0.05],
          [f * 4.3, 0.3, 0.07],
          [f * 6.1, 0.16, 0.05],
        ]);
        burst(o, HI, 'band', 700, 350, 0.7, 0.0005, 0.018, 1.6);
        return { sr: HI, ch: [level([o], 0.8)[0]] };
      };
      return crew([0, 1, 2, 3, 4, 5].map(one), { n: 26, late: 0.022, tune: 2.5, len: 0.9, room: 0.6, drive: 1.5, low: 90, dark: 3000 });
    },
    // the throats of the army: seven men sing it, copied into a crowd, rough at the edge of the voice
    hu: () => army(36, 'u', 0.8, 1.5),
    ha: () => army(39, 'a', 0.85, 3.5),
    roar: () => {
      const sr = LOW,
        s = [38, 41, 44, 47].map((m) => sing('men', [{ t: 0.02, d: 0.7, m, v: 1, att: 0.12, scoop: -3, fall: 4, say: 'a', vib: 1 }], 1.1).ch[0]);
      return loop(
        circle(6, sr, 150, () => {
          const src = s[floor(rnd() * 4)],
            q = rr(0.8, 1.25),
            a = new Float32Array(floor(src.length / q) - 1),
            g = rr(24, 38),
            v = rr(0.3, 1);
          for (let i = 0; i < a.length; i++) a[i] = src[floor(i * q)] * v * (1 + 0.6 * sin((PI2 * g * i) / sr));
          return { a, p: rnd() };
        }),
        sr,
        0.8,
      );
    },
    // low brass with everything in it: the voice of a great event
    braam: () => {
      const len = 3.6,
        parts = [
          [26, 1],
          [38, 0.9],
          [38.12, 0.6],
          [45, 0.55],
        ].map(([m, v]) => [sing('horn', [{ t: 0.004, d: 1.7, m, v: 1, att: 0.035, scoop: -0.4, fall: 0 }], len), v]),
        ch = [buf(len, LOW), buf(len, LOW)];
      for (const [r, v] of parts) r.ch.forEach((o, c) => o.forEach((x, i) => i < ch[c].length && (ch[c][i] += x * v)));
      ch.forEach((o) => {
        for (let i = 0; i < o.length; i++) o[i] = tanh(o[i] * 1.6) * exp(-max(0, i / LOW - 0.12) / 0.9);
        through(o, filter('peak', 220, 0.8, LOW, 4), filter('low', 3000, 0.6, LOW));
      });
      return { sr: LOW, ch: trim(level(ch, 0.9), LOW, -48) };
    },
    // a cluster of bows and air that climbs an octave: the fuse of the ring
    riser: () => {
      const sr = MID,
        len = 1.2,
        ch = [buf(len, sr), buf(len, sr)];
      for (let k = 0; k < 9; k++) {
        const f0 = 73.4 * pow(2, rr(0, 0.6)),
          p = rnd();
        let th = 0,
          lp = 0;
        for (let i = 0; i < ch[0].length; i++) {
          const x = i / ch[0].length,
            f = f0 * pow(2, 0.2 + 2.1 * x * x);
          th += f / sr;
          th -= floor(th);
          lp += ((2 * th - 1) * (0.75 + 0.25 * sin(PI2 * 13 * x * len + k)) - lp) * (0.05 + 0.22 * x);
          const y = lp * pow(x, 1.4);
          ch[0][i] += y * (1 - p);
          ch[1][i] += y * p;
        }
      }
      for (const o of ch) {
        const f = filter('band', 700, 0.7, sr);
        for (let i = 0; i < o.length; i++) {
          const x = i / o.length;
          if (i % 64 === 0) f.set(400 + 2200 * x * x, 0.8);
          o[i] = o[i] * 0.5 + f(noise()) * 0.9 * pow(x, 1.6);
        }
      }
      return { sr, ch: ends(level(ch, 0.8), sr, 0.02, 0.008) };
    },
    // breath on a tone: jade joins the chord
    breath: () => {
      const sr = MID,
        ch = [buf(1.7, sr), buf(1.7, sr)];
      for (const o of ch) {
        const fs = [
          [293.66, 34, 1],
          [587.33, 40, 0.5],
          [880, 40, 0.18],
        ].map(([f, q, a]) => [filter('band', f, q, sr), a]);
        for (let i = 0; i < o.length; i++) {
          const t = i / sr,
            w = noise();
          let y = 0;
          for (const [f, a] of fs) y += f(w) * a;
          o[i] = y * min(1, t / 0.14) * exp(-max(0, t - 0.14) / 0.38);
        }
      }
      return { sr, ch: trim(level(ch, 0.6), sr, -44) };
    },
    // many small blasts far and near: one rolling thunder
    thunder: () => {
      const sr = LOW,
        s = [0, 1, 2].map((k) =>
          through(
            boom({ low: 44 + 5 * k, from: 90, thump: 0.25, air: 700, airTo: 90, tail: 0.2, crack: 0, drive: 2.4, echo: 0.5, len: 1.6, sr }).ch[k & 1],
            filter('low', 520, 0.5, sr),
          ),
        ),
        ch = circle(7, sr, 74, () => ({ a: s[floor(rnd() * 3)].map((x) => x * 1), p: rr(0.1, 0.9) }));
      for (const o of ch) soft(level([o], 1)[0], 1.8);
      return loop(ch, sr, 0.85);
    },
    crack: () => {
      const sr = MID,
        o = [buf(1.8, sr), buf(1.8, sr)];
      for (const a of o) {
        for (let k = 0; k < 7; k++)
          burst(a, sr, 'band', rr(700, 1900), 260, 0.6, 0.0004, rr(0.01, 0.05), k ? rr(0.2, 0.7) : 1.6, k ? pow(rnd(), 1.5) * 0.22 : 0);
        burst(a, sr, 'low', 320, 75, 0.7, 0.006, 0.3, 1.6, 0.01);
        soft(a, 1.3);
        through(a, filter('high', 45, 0.7, sr), filter('low', 4200, 0.6, sr));
      }
      return { sr, ch: trim(level(o, 0.85), sr, -48) };
    },
    debris: () => shards({ n: 130, spread: 0.5, low: 170, high: 1700, thud: 3, len: 2.6 }),
    // many feet on what lies there broken: no single piece stands out, nothing rings
    crunch: () => shards({ n: 90, spread: 0.24, low: 240, high: 1300, thud: 0.5, len: 0.9 }),
    clay1: () => shards({ n: 12, spread: 0.03, low: 340, high: 2400, thud: 2.2, len: 0.5 }),
    clay2: () => shards({ n: 15, spread: 0.04, low: 280, high: 2100, thud: 2.6, len: 0.6 }),
    clay3: () => shards({ n: 40, spread: 0.09, low: 230, high: 2000, thud: 3, len: 1 }),
    // hairs over paper: 1 s, it goes round for longer strokes
    brush: () =>
      rustle({
        len: 1.6,
        n: 900,
        low: 700,
        high: 2600,
        soft: 0.003,
        hush: 0.5,
        shape: (x) => min(1, x * 8) * (0.75 + 0.25 * sin(x * 21)) * pow(1 - x, 0.35),
      }),
    paper: () =>
      rustle({
        len: 0.7,
        n: 150,
        low: 900,
        high: 3800,
        soft: 0.0006,
        hush: 0.15,
        shape: (x) => (x < 0.12 ? 1 : 0.25 + 0.6 * exp(-(((x - 0.45) / 0.1) ** 2))) * (1 - x),
      }),
    straw: () =>
      rustle({ len: 0.6, n: 90, low: 500, high: 2200, soft: 0.001, hush: 0.1, shape: (x) => exp(-x * 5) + 0.5 * exp(-(((x - 0.4) / 0.06) ** 2)) }),
    snow: () =>
      rustle({
        len: 0.36,
        n: 170,
        low: 380,
        high: 1900,
        soft: 0.0012,
        hush: 0.1,
        shape: (x) => exp(-(((x - 0.18) / 0.13) ** 2)) + 0.6 * exp(-(((x - 0.6) / 0.14) ** 2)),
      }),
    // a gust of wind: 2.4 s it comes nearer, then it blows for two and dies away
    gust: () => {
      const sr = LOW,
        ch = [buf(6, sr), buf(6, sr)];
      ch.forEach((o, c) => {
        const a = filter('band', 300, 1.6, sr),
          b = filter('band', 700, 3, sr);
        for (let i = 0; i < o.length; i++) {
          const t = i / sr,
            v = t < 2.4 ? pow(t / 2.4, 2.2) * 0.8 : t < 4.2 ? 0.8 + 0.2 * sin(t * 5 + c) : exp(-(t - 4.2) / 0.5);
          if (i % 64 === 0) {
            a.set(170 + 380 * v + 60 * sin(t * 3.1 + c), 1.6);
            b.set(380 + 620 * v + 120 * sin(t * 2.3 + 2 * c), 3);
          }
          const w = noise();
          o[i] = (a(w) + 0.5 * b(w)) * v;
        }
      });
      return { sr, ch: ends(level(ch, 0.8), sr) };
    },
    gale: () => air((x) => 0.6 + 0.4 * pow(0.5 + 0.5 * sin(PI2 * 3 * x), 2), 430, 1.4, 120),
    rain: () => {
      const sr = LOW,
        one = (k) => {
          const a = hush(
            5,
            sr,
            () => [filter('band', 1500, 0.5, sr), filter('low', 3600, 0.6, sr), filter('high', 300, 0.7, sr)],
            (x) => 0.9 + 0.1 * sin(PI2 * (2 * x + 0.3 * k)),
          );
          return a;
        };
      return loop([one(0), one(1)], sr, 0.6);
    },
    // a thin glass, far up
    glass: () => {
      const o = buf(2.4, MID);
      ring(
        o,
        MID,
        [
          [1396.9, 0.5, 0.7],
          [1399.4, 0.35, 0.8],
          [2790, 0.16, 0.35],
          [3920, 0.05, 0.16],
          [698.5, 0.18, 0.5],
        ],
        0.002,
      );
      return { sr: MID, ch: [ends(level([through(o, filter('low', 4200, 0.6, MID))], 0.6), MID)[0]] };
    },
    // a drop in a deep stone room
    drip: () => {
      const o = buf(0.5, MID);
      ring(
        o,
        MID,
        [
          [330, 0.5, 0.04],
          [495, 0.3, 0.03],
          [175, 0.6, 0.05],
        ],
        0.004,
      );
      burst(o, MID, 'band', 1400, 700, 1, 0.001, 0.012, 0.5);
      return { sr: MID, ch: [ends(level([o], 0.6), MID)[0]] };
    },
    steel: () => {
      const sr = HI,
        o = buf(0.8, sr);
      for (let k = 0; k < 9; k++) ring(o, sr, [[rr(520, 2700), rr(0.2, 0.7), rr(0.05, 0.16), 0.03]]);
      burst(o, sr, 'band', 1500, 2300, 0.9, 0.05, 0.07, 0.8);
      return { sr, ch: trim(level([o], 0.6), sr, -46) };
    },
    tramp: () => tramp(0.075),
    trampTight: () => tramp(0.034),
    crowd: () =>
      loop(
        circle(5, LOW, 2600, () => ({ a: foot(LOW, 0.55), p: rnd() })),
        LOW,
        0.8,
      ),
    rattle: () => {
      const sr = MID;
      return loop(
        circle(4, sr, 900, () => {
          const a = buf(0.05, sr),
            f = rr(700, 2300);
          ring(a, sr, [
            [f, rr(0.2, 1), rr(0.003, 0.012)],
            [f * 1.9, 0.3, 0.005],
          ]);
          return { a, p: rnd() };
        }),
        sr,
        0.6,
      );
    },
    // one long held tone for the ground under the music
    droneO: () => even(sing('men', [{ t: 0.02, d: 6.6, m: 50, v: 0.8, att: 1.4, scoop: 0, say: 'u', vib: 0.6 }], 9)),
    droneA: () => even(sing('men', [{ t: 0.02, d: 6.6, m: 50, v: 0.9, att: 0.8, scoop: 0, say: 'o', vib: 0.8 }], 9)),
    hornLow: () => even(sing('horn', [{ t: 0.01, d: 3.4, m: 38, v: 0.75, att: 0.12, scoop: -0.5 }], 4)),
    hornMid: () => even(sing('horn', [{ t: 0.01, d: 3.4, m: 45, v: 0.75, att: 0.12, scoop: -0.5 }], 4)),
    hornHigh: () => even(sing('horn', [{ t: 0.01, d: 3.4, m: 52, v: 0.8, att: 0.1, scoop: -0.5 }], 4)),
    stringsLow: () => even(sing('strings', [{ t: 0.01, d: 5.4, m: 45, v: 0.8, att: 0.35 }], 6.2)),
    stringsMid: () => even(sing('strings', [{ t: 0.01, d: 5.4, m: 55, v: 0.8, att: 0.35 }], 6.2)),
    stringsHigh: () => even(sing('strings', [{ t: 0.01, d: 5.4, m: 67, v: 0.8, att: 0.35 }], 6.2)),
    swell: () => swell(2.2),
    // the air of the places
    airPit: () => air((x) => 0.6 + 0.4 * sin(PI2 * x) * sin(PI2 * 3 * x), 320, 0.6),
    airRiver: () => {
      const sr = LOW,
        ch = circle(9, sr, 420, () => {
          const a = buf(0.09, sr),
            f = rr(380, 1500);
          let th = 0;
          for (let i = 0; i < a.length; i++) {
            const t = i / sr;
            th += (PI2 * f * (1 + 6 * t)) / sr;
            a[i] = sin(th) * exp(-t / 0.013) * min(1, t / 0.002) * 0.5;
          }
          return { a, p: rnd() };
        });
      for (const o of ch) {
        const h = hush(9, sr, () => [filter('band', 620, 0.5, sr)]);
        for (let i = 0; i < o.length; i++) o[i] += h[i] * 0.5;
      }
      return loop(ch, sr, 0.6);
    },
    airTown: () => {
      const sr = LOW,
        ch = circle(8, sr, 150, () => {
          const a = buf(0.02, sr);
          burst(a, sr, 'band', rr(700, 2600), 700, 1, 0.0004, rr(0.001, 0.004), pow(rnd(), 3) * 3);
          return { a, p: rnd() };
        });
      for (const o of ch) {
        const h = hush(
          8,
          sr,
          () => [filter('low', 260, 0.6, sr)],
          (x) => 0.7 + 0.3 * sin(PI2 * 5 * x),
        );
        for (let i = 0; i < o.length; i++) o[i] += h[i];
      }
      return loop(ch, sr, 0.6);
    },
    airWall: () => air((x) => 0.35 + 0.65 * pow(0.5 + 0.5 * sin(PI2 * 2 * x), 2), 760, 2.4, 380),
    airHarbour: () => air((x) => 0.18 + 0.82 * pow(0.5 - 0.5 * cos(PI2 * 2 * x), 3), 480, 0.45),
    airPalace: () => {
      const sr = LOW,
        r = air(() => 1, 130, 0.8);
      for (let k = 0; k < 26; k++) {
        const o = r.ch[k % 2];
        ring(o, sr, [[1174.66 * [1, 1.0595, 1.26, 1.498, 1.587][floor(rnd() * 5)], 0.09 * rnd(), 0.3]], rnd() * 6.5);
      }
      return loop(r.ch, sr, 0.6);
    },
    // rooms
    roomPit: () =>
      room({
        len: 3.4,
        bright: 2600,
        early: 26,
        near: 0.03,
        echo: [
          [0.34, 0.5, 800, 0.8],
          [0.66, 0.35, 550, 0.2],
        ],
      }),
    roomRiver: () =>
      room({
        len: 3.6,
        bright: 3000,
        early: 14,
        near: 0.03,
        echo: [
          [0.41, 0.4, 900, 0.25],
          [0.9, 0.25, 600, 0.75],
        ],
      }),
    roomTown: () =>
      room({
        len: 2.6,
        bright: 2900,
        early: 40,
        echo: [
          [0.15, 0.5, 1100, 0.75],
          [0.27, 0.35, 900, 0.2],
        ],
      }),
    roomWall: () =>
      room({
        len: 3.8,
        bright: 2300,
        early: 5,
        near: 0.04,
        echo: [
          [0.52, 0.6, 900, 0.85],
          [1.04, 0.45, 650, 0.15],
          [1.6, 0.3, 450, 0.7],
        ],
      }),
    roomHarbour: () =>
      room({
        len: 3.4,
        bright: 2700,
        early: 16,
        near: 0.03,
        echo: [
          [0.38, 0.4, 800, 0.3],
          [0.8, 0.28, 520, 0.75],
        ],
      }),
    roomPalace: () => room({ len: 4.2, bright: 2900, early: 34, near: 0.04 }),
  };
  const even = (r) => ({ sr: r.sr, ch: trim(level(r.ch, 0.7), r.sr, -50) });
  function air(shape, f, q, low = 0) {
    const sr = LOW,
      one = () => hush(8, sr, () => [filter('band', f, q, sr), filter('low', f * 3, 0.6, sr), ...(low ? [filter('high', low, 0.7, sr)] : [])], shape);
    return loop([one(), one()], sr, 0.7);
  }
  for (let m = 38; m <= 86; m += 3)
    for (const v of [0, 1]) {
      if (v && (m < 50 || m > 77)) continue;
      LIST[(v ? 'zitherLong' : 'zither') + m] = () =>
        pluck({
          m,
          len: m < 50 ? 3.6 : m < 65 ? 2.8 : 1.9,
          t60: m < 50 ? 4.5 : m < 65 ? 3.2 : 1.9,
          bright: 0.66 + (m - 38) * 0.003,
          vib: v,
          bend: v ? 0.5 : 0.22,
        });
    }
  for (let m = 36; m <= 72; m += 3) LIST['bow' + m] = () => stroke(m, m % 2);
  function make(name) {
    let h = 7;
    for (const c of name) h = (h * 31 + c.charCodeAt(0)) | 0;
    seed = h;
    return LIST[name]();
  }
  // the same sound at the speed of the desk, moved by `up` semitones. Played as it is, a sound costs an eighth of one that is moved while it plays.
  function move(r, rate, up = 0) {
    const n = r.ch[0].length,
      m = floor((n * rate) / r.sr / pow(2, up / 12)),
      step = n / m;
    if (r.sr === rate && !up) return r;
    const ch = r.ch.map((x) => {
      const y = new Float32Array(m),
        at = r.loop ? (j) => x[(j + n) % n] : (j) => (j < 0 || j >= n ? 0 : x[j]);
      for (let i = 0; i < m; i++) {
        const p = i * step,
          j = floor(p),
          f = p - j,
          a = at(j - 1),
          b = at(j),
          c = at(j + 1),
          d = at(j + 2);
        y[i] = b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
      }
      return y;
    });
    return { sr: rate, ch, loop: r.loop, lead: (r.lead || 0) * pow(2, -up / 12) };
  }

  return { make, sing, move, names: Object.keys(LIST) };
}
