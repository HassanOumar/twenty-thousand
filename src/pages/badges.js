// ───────── badges: every goal of pages/book.js has one, painted by code. Red seal stone (playing), bronze coin (played well), jade (mastery); secret ones are paper cuts.
// badges.paint(goal, size, state) gives a canvas; state: 'won' (default), 'open' (an empty outline)
// badges.stamp(goal)              the moment one is earned: it is stamped at the right edge, one after the other; emits 'badge' { id, metal, name }
const badges = (() => {
  // ── the pictures, in a square from 0 to 100, cut out of the material. G is the canvas being drawn on
  let G = null;
  const B = (w, ...p) => {
      G.lineWidth = w;
      G.beginPath();
      for (let k = 0; k < p.length; k += 2) k ? G.lineTo(p[k], p[k + 1]) : G.moveTo(p[k], p[k + 1]);
      G.stroke();
    },
    A = (...p) => {
      G.beginPath();
      for (let k = 0; k < p.length; k += 2) k ? G.lineTo(p[k], p[k + 1]) : G.moveTo(p[k], p[k + 1]);
      G.fill();
    },
    D = (x, y, r) => {
      G.beginPath();
      G.arc(x, y, r, 0, 7);
      G.fill();
    },
    O = (x, y, r, w, a = 0, b = TAU, ry = r) => {
      G.lineWidth = w;
      G.beginPath();
      G.ellipse(x, y, r, ry, 0, a, b);
      G.stroke();
    },
    // a soldier, s high, standing on y
    M = (x, y, s) => {
      D(x, y - s * 0.8, s * 0.2);
      A(x - s * 0.2, y - s * 0.56, x + s * 0.2, y - s * 0.56, x + s * 0.3, y, x - s * 0.3, y);
    },
    // one more giant than a soldier: with arms and legs
    big = (x, y, s) => {
      D(x, y - s * 0.86, s * 0.14);
      A(x - s * 0.2, y - s * 0.7, x + s * 0.2, y - s * 0.7, x + s * 0.15, y - s * 0.3, x - s * 0.15, y - s * 0.3);
      B(s * 0.11, x - s * 0.2, y - s * 0.62, x - s * 0.34, y - s * 0.32);
      B(s * 0.11, x + s * 0.2, y - s * 0.62, x + s * 0.34, y - s * 0.32);
      B(s * 0.13, x - s * 0.09, y - s * 0.3, x - s * 0.13, y - s * 0.05);
      B(s * 0.13, x + s * 0.09, y - s * 0.3, x + s * 0.13, y - s * 0.05);
    },
    S = (x, y, r) => map.star4(G, x, y, r),
    F = (form, x, y, r, w, turn = 0) => {
      G.lineWidth = w;
      G.beginPath();
      for (const q of shapes.form[form]) G.lineTo(x + (q[0] * cos(turn) - q[1] * sin(turn)) * r, y + (q[0] * sin(turn) + q[1] * cos(turn)) * r);
      G.closePath();
      G.stroke();
    },
    // a number: the strokes of the brush letters, but all in one flat width, so that it reads when small
    N = (text, y, size, x = 50) => {
      const k = size / 96;
      let at = x - brush.width(text, size) / 2;
      for (const c of text) {
        const q = brush.glyph(c);
        G.lineWidth = 13 * k;
        for (const l of q?.s || []) {
          G.beginPath();
          for (const [a, b] of l) G.lineTo(at + (a + b * 0.09) * k, y - b * k);
          G.stroke();
        }
        at += ((q?.w || 20) + 5) * k;
      }
    },
    rays = (x, y, a, b, n, w, from = 0, to = TAU) => {
      for (let k = 0; k < n; k++) {
        const t = from + ((to - from) * k) / (to - from > 6 ? n : n - 1);
        B(w, x + cos(t) * a, y + sin(t) * a, x + cos(t) * b, y + sin(t) * b);
      }
    },
    turned = (a, f) => {
      G.save();
      G.translate(50, 50);
      G.rotate(a);
      G.translate(-50, -50);
      f();
      G.restore();
    },
    hat = (x, y, w) => A(x - w, y, x - w * 0.3, y - w * 0.55, x, y - w * 0.75, x + w * 0.3, y - w * 0.55, x + w, y),
    glyph = (k) => map.GLYPH[k](G);

  const PIC = {
    first: () => (O(48, 54, 26, 9, -0.7, 4.9), S(66, 30, 17)),
    block: () => (O(50, 50, 40, 6), [33, 50, 67].forEach((x) => [46, 64, 82].forEach((y) => M(x, y - 4, 15)))),
    row: () => (O(50, 6, 58, 3.5, 0.5, PI - 0.5), [[16, 34], [31, 50], [50, 56], [69, 50], [84, 34]].forEach(([x, y]) => O(x, y, 8, 5)), S(50, 82, 11)),
    ring500: () => (O(50, 50, 38, 6, 0.6, 5.4), O(86, 40, 13, 5, 1.75, 4.2), N('500', 61, 28, 45)),
    ring1500: () => (rays(50, 50, 37, 46, 22, 4.5), N('1500', 60, 27)),
    ring3000: () => (O(50, 56, 32, 7), B(5, 66, 26, 72, 16, 82, 16), S(86, 14, 10), N('3000', 66, 26)),
    rings20: () => {
      G.lineWidth = 6.5;
      G.beginPath();
      for (let k = 0; k <= 90; k++) G.lineTo(16 + k * 0.6 + sin(k * 0.28) * 13, 50 - cos(k * 0.28) * 22);
      G.stroke();
      D(82, 72, 5);
    },
    quick: () => ([[24, 64], [37, 45], [54, 36], [71, 45], [80, 64]].forEach(([x, y], k) => O(x, y, 7 + k * 0.6, 5)), B(4.5, 34, 80, 60, 80), B(4.5, 42, 70, 62, 70)),
    tiny: () => (B(6, 26, 84, 66, 32), O(71, 25, 9, 5), B(4, 71, 25, 86, 38, 78, 56, 88, 72)),
    combo: () => (B(9, 14, 30, 34, 12), B(9, 14, 48, 44, 22), B(9, 20, 62, 50, 36), B(5, 52, 58, 88, 22), A(94, 14, 90, 34, 76, 20), O(62, 74, 15, 7)),
    duel: () => (M(24, 74, 48), M(76, 74, 48), B(5, 36, 40, 62, 60), B(5, 64, 40, 38, 60), A(66, 30, 86, 30, 76, 14), B(5, 12, 84, 88, 84)),
    circle: () => (O(50, 54, 31, 7), D(50, 54, 5), B(4, 50, 54, 72, 32), D(72, 32, 7)),
    triangle: () => (B(11, 50, 18, 78, 72), B(11, 84, 78, 24, 78), B(11, 18, 70, 42, 24)),
    square: () => (F('square', 50, 54, 30, 7), A(40, 82, 40, 58, 50, 48, 60, 58, 60, 82), B(6, 14, 20, 86, 20), B(5, 32, 36, 44, 36), B(5, 56, 36, 68, 36)),
    star: () => (F('star', 58, 42, 28, 6), B(5, 32, 58, 12, 74), B(5, 42, 70, 24, 88), B(5, 24, 48, 10, 56)),
    heart: () => (F('heart', 50, 48, 34, 8), S(50, 46, 14)),
    moon: () => {
      G.beginPath();
      G.arc(46, 50, 33, 0.95, -0.95);
      G.arc(60, 50, 27, -1.25, 1.25, true);
      G.fill();
      S(74, 46, 12);
    },
    thin: () => {
      B(5, 20, 14, 62, 54);
      B(5, 34, 10, 66, 48);
      for (const k of [0, 1, 2]) {
        G.lineWidth = 4;
        G.beginPath();
        for (let y = 40 + k * 3; y < 74; y += 2) G.lineTo(44 + k * 9 + sin(y * 0.4) * 3, y);
        G.stroke();
      }
      A(18, 66, 86, 66, 72, 86, 32, 86);
    },
    inside: () => {
      G.lineWidth = 7;
      G.beginPath();
      for (let k = 0; k < 80; k++) G.lineTo(50 + cos(k * 0.17) * (13 + k * 0.32), 50 + sin(k * 0.17) * (13 + k * 0.32));
      G.stroke();
      D(50, 50, 6);
    },
    bigheart: () => (F('heart', 50, 50, 43, 6), N('500', 57, 28)),
    three: () => (O(32, 34, 15, 6), F('triangle', 68, 38, 18, 6), F('square', 50, 71, 13, 6)),
    again: () => (F('square', 34, 34, 17, 5), F('square', 50, 50, 17, 5), F('square', 66, 66, 17, 5), D(34, 34, 6), D(50, 50, 6), D(66, 66, 6)),
    giant1: () => (turned(1.15, () => big(46, 88, 72)), B(5, 14, 88, 86, 88), rays(74, 78, 10, 20, 4, 4, -1.5, 0.1)),
    walker: () => (D(54, 18, 8), A(42, 28, 66, 30, 62, 56, 44, 54), B(9, 48, 56, 34, 68, 22, 86), B(9, 58, 56, 70, 66, 74, 86), B(7, 44, 34, 28, 48), B(4, 12, 34, 28, 34), B(4, 8, 52, 22, 52)),
    serpent: () => (B(10, 12, 78, 24, 50, 40, 70, 54, 40, 66, 54, 74, 34), A(68, 18, 90, 26, 88, 38, 70, 42), B(4, 74, 20, 68, 8), B(4, 82, 22, 84, 10), B(4, 24, 90, 40, 90), B(4, 50, 90, 72, 90)),
    lion: () => (rays(50, 50, 28, 40, 14, 8), O(50, 50, 23, 5), D(42, 45, 4), D(58, 45, 4), A(44, 54, 56, 54, 50, 60), B(4, 40, 62, 50, 68, 60, 62)),
    wheel: () => (O(50, 50, 32, 9), rays(50, 50, 8, 28, 6, 6), D(50, 50, 9)),
    wave: () => {
      G.beginPath();
      G.moveTo(10, 84);
      G.bezierCurveTo(16, 30, 50, 6, 78, 26);
      G.bezierCurveTo(92, 38, 84, 54, 70, 48);
      G.bezierCurveTo(76, 40, 66, 34, 56, 42);
      G.bezierCurveTo(44, 54, 56, 76, 90, 84);
      G.fill();
      D(82, 62, 3.6);
      D(74, 66, 2.8);
    },
    hand: () => (A(32, 90, 30, 56, 70, 56, 68, 90), B(9, 34, 56, 30, 28), B(9, 46, 56, 45, 14), B(9, 57, 56, 59, 18), B(9, 67, 58, 74, 32), B(9, 32, 74, 16, 56)),
    bare: () => (A(36, 66, 68, 66, 66, 92, 38, 92), [32, 44, 56, 68].forEach((x) => B(11, x, 36 + abs(x - 50) * 0.2, x, 56)), B(11, 32, 64, 58, 62), rays(50, 26, 6, 15, 5, 4.5, -2.7, -0.44)),
    giants3: () => ([[30, 30], [52, 52], [74, 74]].forEach(([x, y]) => {
      G.save();
      G.translate(x - 4, y);
      G.rotate(1.35);
      big(0, 15, 34);
      G.restore();
    }), B(5, 12, 90, 88, 90)),
    giants15: () => (big(30, 88, 62), N('15', 60, 40, 70)),
    breath: () => (A(40, 52, 60, 52, 62, 86, 38, 86), B(4, 50, 52, 50, 42), O(54, 32, 6, 4), O(60, 18, 5, 3.5), B(5, 28, 88, 72, 88)),
    unhurt: () => (B(8, 20, 18, 80, 18, 78, 56, 50, 88, 22, 56, 20, 18), S(50, 46, 20)),
    walk: () => [[30, 68, -0.15], [62, 34, 0.15]].forEach(([x, y, a]) => {
      G.save();
      G.translate(x, y);
      G.rotate(a);
      G.beginPath();
      G.ellipse(0, -5, 10, 15, 0, 0, 7);
      G.fill();
      D(0, 18, 7);
      for (let k = 0; k < 4; k++) D(-9 + k * 6, -25 + abs(k - 1.2) * 1.6, 3);
      G.restore();
    }),
    early: () => (G.beginPath(), G.arc(50, 62, 20, PI, 0), G.fill(), B(6, 12, 68, 88, 68), rays(50, 60, 28, 42, 7, 6, -PI + 0.15, -0.15), B(5, 24, 80, 76, 80)),
    rings3k: () => (B(7, 78, 14, 50, 48), A(56, 40, 60, 54, 34, 78, 26, 80, 30, 70, 42, 46), O(62, 78, 14, 5), D(26, 86, 3)),
    side3: () => [28, 50, 72].forEach((x, k) => {
      G.lineWidth = 6;
      G.beginPath();
      for (let y = 70; y > 16 + abs(k - 1) * 10; y -= 3) G.lineTo(x + sin(y * 0.16 + k) * 6, y);
      G.stroke();
      A(x - 9, 76, x + 9, 76, x + 6, 88, x - 6, 88);
    }),
    pairs2: () => (O(37, 50, 20, 7), O(63, 50, 20, 7), S(50, 18, 10)),
    level5: () => (A(12, 88, 12, 76, 28, 76, 28, 64, 44, 64, 44, 52, 60, 52, 60, 40, 76, 40, 76, 88), S(72, 22, 15)),
    twice: () => (hat(33, 50, 27), hat(67, 50, 27), B(5, 20, 64, 80, 64), S(50, 26, 11), B(5, 30, 78, 70, 78)),
    whole2: () => (A(38, 14, 62, 14, 92, 36, 84, 58, 70, 50, 78, 90, 22, 90, 30, 50, 16, 58, 8, 36), S(86, 76, 9)),
    vows2: () => (F('square', 28, 62, 16, 6), F('square', 72, 62, 16, 6), D(28, 62, 5), D(72, 62, 5), O(50, 40, 22, 5, PI, TAU), D(50, 18, 6)),
    through: () => (B(9, 8, 50, 74, 50), A(94, 50, 72, 36, 72, 64), B(8, 40, 10, 48, 38), B(8, 50, 62, 58, 90), B(4, 10, 36, 26, 36), B(4, 10, 64, 26, 64)),
    drummer: () => (N('50000', 50, 24), M(24, 86, 26), M(41, 86, 26), M(58, 86, 26), M(75, 86, 26)),
    flyer: () => (N('200000', 46, 21), [22, 36, 50, 64, 78].forEach((x) => (M(x, 70, 18), M(x, 90, 18)))),
    night30: () => (O(34, 34, 16, 5), O(66, 34, 16, 5), O(50, 26, 16, 5), N('30000', 84, 26)),
    dancer: () => (B(5, 50, 8, 50, 38), A(52, 8, 80, 16, 52, 26), [20, 35, 50, 65, 80].forEach((x) => (M(x, 62, 19), M(x, 86, 19)))),
    asdrummer: () => (O(50, 50, 28, 7, 0, TAU, 13), B(7, 22, 52, 26, 78, 50, 88, 74, 78, 78, 52), [20, 40, 60, 80].forEach((x) => D(x, 20, 6))),
    asflyer: () => glyph('flyer'),
    astwins: () => glyph('twins'),
    asdancer: () => glyph('dancer'),
    asall: () => (hat(50, 36, 24), hat(32, 62, 24), hat(68, 62, 24), B(5, 20, 80, 80, 80)),
    apprentice: () => (hat(50, 40, 34), B(5, 16, 46, 84, 46), O(50, 70, 17, 5), B(4.5, 50, 60, 50, 70, 58, 73)),
    owl: () => (B(7, 24, 18, 32, 30, 68, 30, 76, 18), O(37, 44, 13, 6), O(63, 44, 13, 6), D(37, 44, 5), D(63, 44, 5), A(46, 54, 54, 54, 50, 64), B(7, 24, 40, 26, 74, 50, 88, 74, 74, 76, 40)),
    pit: () => (A(26, 54, 74, 54, 62, 74, 38, 74), B(7, 50, 72, 50, 90), B(6, 34, 90, 66, 90), A(50, 8, 66, 34, 60, 48, 40, 48, 34, 34, 44, 28)),
    river: () => (A(8, 56, 32, 18, 50, 48, 66, 28, 92, 56), B(6, 14, 68, 34, 64, 54, 70, 86, 65), B(6, 22, 82, 44, 78, 62, 84, 80, 80)),
    town: () => (B(5, 50, 6, 50, 20), B(6, 36, 22, 64, 22), O(50, 45, 25, 6, 0, TAU, 22), B(4.5, 50, 24, 50, 66), O(50, 45, 11, 4, 0, TAU, 21), B(6, 38, 70, 62, 70), B(4, 44, 72, 44, 90), B(4, 56, 72, 56, 90)),
    wall: () => (A(30, 88, 34, 38, 66, 38, 70, 88), A(24, 38, 24, 24, 34, 24, 34, 30, 45, 30, 45, 24, 55, 24, 55, 30, 66, 30, 66, 24, 76, 24, 76, 38), B(6, 8, 74, 28, 70), B(6, 72, 70, 92, 74), D(14, 28, 3.5), D(86, 46, 3.5), D(18, 50, 3.5), D(84, 14, 3.5), D(50, 10, 3.5)),
    harbour: () => (A(12, 64, 88, 64, 74, 82, 26, 82), B(5, 50, 62, 50, 12), A(54, 14, 84, 26, 80, 56, 54, 56), B(5, 14, 92, 34, 90, 54, 93, 86, 90)),
    palace: () => (rays(50, 34, 8, 26, 12, 5), D(50, 34, 4), A(10, 74, 28, 62, 72, 62, 90, 74), B(6, 26, 76, 26, 90), B(6, 50, 76, 50, 90), B(6, 74, 76, 74, 90)),
    nights3: () => [24, 50, 76].forEach((x, k) => {
      G.beginPath();
      G.arc(x, 52 - (k === 1) * 16, 13, 0.8, -0.8);
      G.arc(x + 7, 52 - (k === 1) * 16, 10, -1.1, 1.1, true);
      G.fill();
      D(x, 80 - (k === 1) * 6, 4);
    }),
    wins10: () => (N('10', 80, 46), hat(50, 32, 30), D(20, 20, 3), D(80, 20, 3)),
    endless: () => {
      G.lineWidth = 8;
      G.beginPath();
      for (let k = 0; k <= 60; k++) {
        const a = (k / 60) * TAU,
          q = 1 + sin(a) ** 2;
        G.lineTo(50 + (36 * cos(a)) / q, 52 + (46 * sin(a) * cos(a)) / q);
      }
      G.stroke();
      D(50, 20, 3.5);
      D(30, 26, 2.8);
      D(72, 80, 3);
      D(52, 84, 2.6);
    },
    million: () => (B(9, 50, 12, 50, 36), B(6, 42, 18, 50, 12), [30, 50, 70].forEach((x) => (O(x, 54, 8, 5), O(x, 78, 8, 5)))),
    ring5000: () => (O(50, 50, 45, 4), O(50, 50, 37, 6), N('5000', 60, 27)),
    knot: () => (O(35, 40, 18, 6), O(65, 40, 18, 6), O(50, 65, 18, 6)),
    family: () => (big(30, 86, 48), big(72, 86, 40), big(51, 86, 74)),
    vows3: () => (F('square', 50, 28, 13, 5), F('square', 28, 68, 13, 5), F('square', 72, 68, 13, 5), B(4.5, 42, 42, 34, 54), B(4.5, 58, 42, 66, 54), B(4.5, 42, 70, 58, 70)),
    asfive: () => (hat(50, 28, 20), hat(28, 50, 20), hat(72, 50, 20), hat(28, 74, 20), hat(72, 74, 20)),
    endless10: () => (G.beginPath(), G.arc(44, 46, 27, 0.8, -0.8), G.arc(58, 46, 21, -1.1, 1.1, true), G.fill(), S(72, 28, 9), S(80, 50, 7), D(20, 82, 4), D(50, 84, 4), D(80, 82, 4)),
    bell: () => (A(50, 14, 64, 24, 68, 56, 78, 70, 22, 70, 32, 56, 36, 24), D(50, 80, 7), D(50, 13, 5), B(4.5, 10, 40, 18, 48), B(4.5, 90, 40, 82, 48)),
    kinds: () => (B(5, 24, 88, 24, 30), A(24, 10, 32, 32, 16, 32), B(5, 50, 88, 50, 54), A(40, 40, 60, 40, 66, 60, 34, 60), B(4, 40, 60, 38, 74), B(4, 60, 60, 62, 74), O(76, 46, 13, 5), D(76, 46, 4), B(5, 76, 60, 76, 88)),
    bridges: () => {
      O(50, 78, 40, 7, PI + 0.05, PI * 1.38);
      O(50, 78, 40, 7, PI * 1.62, TAU - 0.05);
      B(5, 8, 84, 24, 80, 40, 85, 58, 80, 76, 85, 92, 81);
      A(48, 44, 58, 50, 50, 58);
    },
    houses: () => (A(12, 56, 40, 36, 68, 56), B(5.5, 20, 58, 20, 86, 60, 86, 60, 58), A(72, 50, 82, 32, 76, 12, 90, 32, 94, 52, 86, 64, 76, 62), A(34, 86, 34, 70, 46, 70, 46, 86)),
    snow: () => (A(8, 86, 44, 16, 66, 52, 60, 58, 74, 68, 70, 74, 92, 86), D(78, 36, 9), D(88, 54, 6), D(66, 22, 4.5)),
    towers: () => (A(26, 90, 30, 54, 70, 54, 74, 90), A(20, 54, 20, 42, 80, 42, 80, 54), A(50, 6, 62, 22, 58, 36, 42, 36, 38, 22, 45, 20)),
    gate: () => (B(8, 28, 60, 28, 20), B(8, 72, 60, 72, 20), B(8, 14, 18, 86, 18), B(5, 24, 34, 76, 34), B(5, 8, 72, 24, 67, 40, 73, 58, 67, 76, 73, 92, 68), B(5, 14, 86, 32, 81, 50, 87, 68, 81, 86, 86)),
    ships: () => (turned(-0.55, () => (A(22, 58, 82, 58, 70, 76, 32, 76), B(5, 52, 56, 52, 18), A(56, 20, 76, 32, 74, 50, 56, 50))), B(6, 6, 80, 24, 74, 42, 81, 60, 74, 78, 81, 94, 76)),
    lamps: () => (A(34, 40, 66, 40, 72, 62, 28, 62), B(5, 24, 40, 76, 40), B(6, 50, 62, 50, 84), B(6, 32, 88, 68, 88), O(48, 26, 6, 4), O(56, 12, 4.5, 3.5)),
    tour: () => (B(4, 14, 82, 34, 64, 28, 44, 50, 34, 62, 52, 80, 44, 78, 18), [[14, 82], [30, 54], [50, 34], [70, 50], [78, 18]].forEach(([x, y]) => D(x, y, 8))),
    same: () => (B(5.5, 20, 22, 80, 22, 80, 86, 20, 86, 20, 22), B(5, 36, 12, 36, 28), B(5, 64, 12, 64, 28), S(50, 56, 19)),
    shy: () => (hat(50, 50, 38), B(5, 10, 53, 90, 53), D(40, 64, 4), D(60, 64, 4), O(50, 74, 6, 4, 0.2, PI - 0.2)),
    faces: () => (O(34, 34, 14, 6), rays(34, 34, 19, 27, 8, 4.5), B(4, 88, 12, 12, 88), A(56, 62, 88, 62, 82, 50, 72, 46, 62, 50), B(4.5, 62, 70, 58, 82), B(4.5, 74, 70, 70, 84), B(4.5, 86, 70, 82, 82)),
  };

  // ── the materials
  const METAL = {
    1: ['Red seal', PIGMENT.vermilion],
    2: ['Bronze', '#a8752f'],
    3: ['Jade', '#2f8f72'],
    4: ['Paper cut', '#2f4a8c'],
  };
  const kind = (q) => (q.secret ? 4 : q.metal);
  // the outline of each: a square stone, a coin, a flower with eight leaves, a round paper with a cut edge
  function form(k, seed) {
    const r = brush.rng(seed),
      p = [];
    if (k === 1) return paper.tornEdge(90, 90, seed, 2.6).map((q) => [q[0] + 5, q[1] + 5]);
    const n = 96;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        l = k === 2 ? 45 + r() * 0.8 : k === 3 ? 42 + 4.2 * abs(sin(a * 4)) : 44 + (i % 4 < 2 ? 1.8 : -1.4);
      p.push([50 + cos(a) * l, 50 + sin(a) * l]);
    }
    return p;
  }
  function relief(pic, ink, light) {
    for (const [d, col] of [[1.5, light], [0, ink]]) {
      G.save();
      G.translate(d, d);
      G.fillStyle = G.strokeStyle = col;
      pic();
      G.restore();
    }
  }
  function paint(q, size, how = 'won') {
    const c = document.createElement('canvas'),
      d = paper.dpr(),
      k = kind(q),
      seed = q.id.length * 7 + q.id.charCodeAt(0) + q.id.charCodeAt(q.id.length - 1) * 3;
    c.width = c.height = Math.ceil(size * d);
    c.style.width = c.style.height = size + 'px';
    c.className = 'badge';
    if (!hasScreen) return c;
    const g = (G = c.getContext('2d')),
      pic = () => {
        // the picture stays inside the rim
        G.save();
        const s = k === 1 ? 0.86 : 0.68;
        G.translate(50, 50);
        G.scale(s, s);
        G.translate(-50, -50);
        PIC[q.id]();
        G.restore();
      },
      p = form(k, seed);
    g.scale(c.width / 100, c.height / 100);
    g.lineCap = g.lineJoin = 'round';
    if (how === 'open') {
      // only the outline, thin and pale, and a breath of the picture
      g.globalAlpha = 0.75;
      brush.stroke(g, [...p.filter((_, i) => i % 3 === 0), p[0]].map((a, i) => [50 + (a[0] - 50) * 0.96, 50 + (a[1] - 50) * 0.96, 2.6 * (0.7 + 0.6 * brush.n1(i * 0.5 + seed))]), { col: '#8d7f6a', dry: 0.5, seed });
      g.globalAlpha = 1;
      if (q.secret) {
        g.fillStyle = g.strokeStyle = '#a89a83';
        N('?', 70, 58);
      } else {
        // flat grey, so that crossing lines do not get darker
        g.fillStyle = g.strokeStyle = '#cabd9f';
        pic();
      }
      return c;
    }
    const lay = (off, col) => {
      g.save();
      g.translate(off, off);
      paper.trace(g, p);
      g.fillStyle = col;
      g.fill();
      g.restore();
    };
    if (k === 1) {
      lay(0, METAL[1][1]);
      g.save();
      paper.trace(g, p);
      g.clip();
      g.fillStyle = g.strokeStyle = '#f7ead0';
      pic();
      // worn places in the stone
      const r = brush.rng(seed);
      for (let i = 0; i < 22; i++) {
        g.globalAlpha = 0.3 + r() * 0.4;
        const e = r() < 0.6,
          s = r() * 1.6 + 0.4;
        g.fillRect(e ? (r() < 0.5 ? 5 + r() * 6 : 89 + r() * 6) : r() * 100, r() * 100, s, s);
      }
      g.restore();
      return c;
    }
    lay(2, k === 2 ? '#4a2c12' : k === 3 ? '#123f33' : 'rgba(40,28,16,.35)');
    lay(0, METAL[k][1]);
    g.save();
    paper.trace(g, p);
    g.clip();
    const r = brush.rng(seed);
    if (k === 2) {
      // a coin: raised rim, a lower field, some green from lying in the earth
      g.fillStyle = '#c9984a';
      D(50, 50, 41);
      g.fillStyle = '#b07d35';
      D(50.6, 50.6, 37.5);
      g.strokeStyle = '#6d451b';
      O(50, 50, 37.5, 1.6);
      for (let i = 0; i < 9; i++) brush.wash(g, Array.from({ length: 7 }, (_, j) => [50 + cos(i * 0.9 + seed) * 38 + cos(j * 0.9) * (2 + r() * 4), 50 + sin(i * 0.9 + seed) * 38 + sin(j * 0.9) * (2 + r() * 4)]), '#5f9a80', 0.35, i + 1, 0.4);
      relief(pic, '#432609', '#e3b866');
    } else if (k === 3) {
      // jade: pale veins in the stone, a carved line along the edge, a pale carving
      for (let i = 0; i < 5; i++) {
        const y = 14 + i * 18 + r() * 8;
        brush.stroke(g, [[-4, y, 5], [30, y + r() * 14 - 7, 8], [66, y + r() * 14 - 7, 6], [104, y + r() * 10 - 5, 9]], { col: '#5cb193', alpha: 0.4, dry: 0.7, seed: seed + i });
      }
      paper.trace(g, p.map((a) => [50 + (a[0] - 50) * 0.87, 50 + (a[1] - 50) * 0.87]));
      g.lineWidth = 1.8;
      g.strokeStyle = '#bfe6d2';
      g.stroke();
      relief(pic, '#f1f7e6', '#165342');
    } else {
      // a paper cut: small teeth all round, and the picture is a hole
      g.fillStyle = g.strokeStyle = '#f7ead0';
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU,
          x = 50 + cos(a) * 38,
          y = 50 + sin(a) * 38;
        A(x + cos(a) * 3, y + sin(a) * 3, x + cos(a + 2.2) * 2.4, y + sin(a + 2.2) * 2.4, x + cos(a - 2.2) * 2.4, y + sin(a - 2.2) * 2.4);
      }
      pic();
    }
    g.restore();
    return c;
  }

  // ── the moment one is earned
  const queue = [];
  let busy = false,
    lastAt = -99;
  function next() {
    const q = queue.shift();
    if (!q || !/^(play|pause)$/.test(state)) {
      queue.length = 0;
      busy = false;
      return;
    }
    busy = true;
    // a quiet second, and eight seconds between two. What has waited too long is not news any more: the page after the night shows it
    if (run - q.at > 60) return next();
    if (state !== 'play' || pending || winT >= 0 || run - lastAt < 8 || !meeting.free || !el.help.classList.contains('hide') || dir.giantT > 0 || giants.some((g) => g.alive)) {
      // somebody is choosing or resting, or a giant is there: wait. The page after the night shows whatever had no quiet second
      queue.unshift(q);
      return setTimeout(next, 250);
    }
    lastAt = run;
    const e = document.createElement('div'),
      size = Math.round(clamp(phone.h * 0.115, 54, 160)),
      sort = /^note/.test(q.gives) ? '' : /^up/.test(q.gives) ? 'New in your next night' : gifts.sort(q.gives);
    e.className = 'earned';
    e.innerHTML = `<div><span><em>${q.name}</em><b>${gifts.name(q.gives)}</b>${sort ? `<small>${sort}</small>` : ''}</span></div>`;
    $('#words').appendChild(e);
    e.prepend(paint(q, size));
    e.querySelector('div').prepend(gifts.pic(q.gives, Math.round(size * 0.92))); // what it opened, as large as the badge
    paper.under(e.querySelector('div'), { seed: q.text.length, tear: 6, shadow: 0.3 });
    setTimeout(() => emit('badge', q), 130); // the moment the stamp lands
    const stay = queue.length > 2 ? 1900 : 3200;
    setTimeout(() => e.classList.add('out'), stay);
    setTimeout(() => {
      e.remove();
      next();
    }, stay + 330);
  }
  const stamp = (q) => {
    q.at = run;
    queue.push(q);
    if (!busy) next();
  };
  on('reset', () => (lastAt = -99));
  // in the first night there is enough to look at: the page afterwards shows what was earned
  if (hasScreen) on('goal', (q) => state === 'play' && save.get('sum.nights', 0) > 1 && stamp(q));

  const day = (id) => {
    const t = save.get('book.' + id + '.done', 0);
    return t > 1e9 ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  };
  // how far one is, in words: "612 of 1,000"
  const far = (q) => (q.need > 1 && !q.secret && !book.done(q.id) ? `${fmt(book.at(q))} of ${fmt(q.need)}` : '');
  // the same strokes for other small pictures (pages/marks.js): draw(canvas context, f) and f uses pen.B, pen.A, …
  const pen = {
      B, A, D, O, M, S, F, N, rays, hat, turned,
      // a hole: the red of the stone shows again
      hole(x, y, r) {
        const was = G.fillStyle;
        G.fillStyle = brush.RED;
        D(x, y, r);
        G.fillStyle = was;
      },
    },
    draw = (g, f) => {
      G = g;
      g.lineCap = g.lineJoin = 'round';
      f();
    };
  return { PIC, METAL, kind, paint, stamp, day, far, pen, draw };
})();

// ── the wall of badges: each with the thing it opens, in colour once it is won, grey before. Beside it the chosen one: the thing large, then how one gets it
pages.list.badges = {
  make(o) {
    if (o) this.from = o.from;
    const s = phone.size(),
      time = timePlayed();
    pages.leaf.innerHTML = `<div class="shelf rolls">${book.groups.map((g) => `<div class="shelfrow"><span>${g.name}</span>${g.goals.map((q) => `<button class="go badgeat ${book.done(q.id) ? 'ok' : ''}" data-do="none" data-id="${q.id}" aria-label="${q.secret && !book.done(q.id) ? 'secret' : `${q.name}, ${book.done(q.id) ? 'opened' : 'opens'} ${gifts.name(q.gives)}`}"></button>`).join('')}</div>`).join('')}</div>
<aside class="onebadge"></aside>${phone.small ? '' : `<aside class="nearly"><h3>Nearly yours</h3>${book.next(3).map((q) => `<button class="go nearone" data-do="none" data-id="${q.id}"><span class="pic"></span><span><b>${q.text}</b>${q.need > 1 ? `${inkBar(book.at(q) / q.need)}<small>${badges.far(q)}</small>` : ''}</span></button>`).join('')}</aside>`}<nav class="turn"><button class="go" data-do="back">Back</button></nav><h2>${paper.word('Badges', Math.round(76 * s), { seed: 5 })}<small>${time}</small></h2>`;
    const at = pages.leaf.querySelector('.badgeat'),
      w = at.clientWidth || 60,
      h = phone.small ? min(w * 1.1, 96) : at.clientHeight,
      size = Math.floor(min(w * 0.57, h * 0.48)),
      gift = Math.floor(size * 1.3); // what it opens is the larger one
    for (const b of pages.leaf.querySelectorAll('.badgeat')) {
      const q = book.all.find((x) => x.id === b.dataset.id),
        ok = book.done(q.id),
        k = book.at(q) / q.need;
      if (phone.small) b.style.minHeight = Math.round(size * 1.85) + 'px'; // a wide page has large pictures, and the rows have to make room
      b.append(badges.paint(q, size, ok ? 'won' : 'open'));
      if (ok || !q.secret) b.append(gifts.pic(q.gives, gift, !ok));
      if (!ok && !q.secret && q.need > 1 && k > 0) b.insertAdjacentHTML('beforeend', inkBar(k));
    }
    for (const b of pages.leaf.querySelectorAll('.nearone')) b.firstChild.append(gifts.pic(book.all.find((x) => x.id === b.dataset.id).gives, Math.round(62 * s), true));
    // open where there is news, or at the nearest one
    const fresh = book.fresh()[0] || book.next(1)[0];
    pages.focus(pages.leaf.querySelector(`[data-id="${fresh?.id}"]`));
    if (phone.small && !book.fresh()[0]) pages.leaf.querySelector('.shelf').scrollTop = 0;
  },
  seen(b) {
    const q = book.all.find((x) => x.id === b.dataset.id),
      e = pages.leaf.querySelector('.onebadge');
    if (!q || !e) return;
    const ok = book.done(q.id),
      hide = q.secret && !ok,
      far = badges.far(q),
      soon = ok && !/^up/.test(q.gives) ? gifts.soon(q.gives) : '',
      w = e.clientWidth || 300,
      big = phone.up ? 84 : Math.round(min(w * 0.74, innerHeight * (phone.low ? 0.2 : 0.27)));
    e.innerHTML = `<div class="pair ${ok ? 'ok' : ''}"></div>${hide ? '<h3>A secret</h3>' : `<h3><small>${ok ? 'Opened' : 'Opens'}</small>${gifts.name(q.gives)}</h3><p class="sort">${ok || !/^note/.test(q.gives) ? gifts.sort(q.gives) : ''}${soon ? `, ${soon}` : ''}</p><p class="how"><b>${q.name}</b> ${q.text}</p>`}${far ? `${inkBar(book.at(q) / q.need)}<p class="far">${far}</p>` : ''}<p class="when">${ok ? badges.day(q.id) : ''}</p>`;
    const pair = e.firstChild;
    if (hide) return pair.append(badges.paint(q, big, 'open'));
    pair.append(gifts.pic(q.gives, big, !ok), badges.paint(q, Math.round(big * 0.5), ok ? 'won' : 'open'));
    if (!ok) pair.append(gifts.lock(Math.round(big * 0.34)));
  },
  back() {
    if (this.from === 'pause' && state === 'pause') pages.open('pause');
    else if (this.from === 'after' && result && state !== 'play') pages.open('after', result);
    else if (this.from === 'title' && state === 'title') {
      pages.close();
      openTitle();
    } else pages.open('map');
  },
  does: {
    none() {},
    back: () => pages.list.badges.back(),
  },
};
