// ───────── the player's own mark (a small red seal, won with badges) and the words on pictures that are shown to others.
// signed.silk(canvas, info)   writes on the silk below a mounted painting: the name of the game, the biggest ring, the mark
// signed.below(canvas)        the picture of a moment (P) with a narrow strip of paper under it: name of the game, place, how many, the mark
// Nothing about the person: no name, no address, only the night.
const MARKS = (() => {
  const { B, A, D, O, S, F, rays, turned } = badges.pen,
    legs = (...p) => p.forEach((q) => B(6, ...q));
  return {
    '': ['Ring and spark', () => (O(50, 54, 28, 8, -1.1, 4.6), S(50, 54, 15), B(8, 64, 28, 74, 22, 80, 12))],
    sun: ['The sun', () => (D(50, 50, 19), rays(50, 50, 27, 41, 12, 6))],
    carp: ['The carp', () => (A(10, 50, 30, 32, 58, 34, 72, 48, 92, 30, 88, 52, 94, 74, 72, 56, 56, 68, 30, 68), B(5, 36, 32, 44, 18, 56, 32), G2(26, 46))],
    hare: ['The hare', () => (O(38, 28, 7, 7, 0, TAU, 20), O(62, 28, 7, 7, 0, TAU, 20), D(50, 66, 24), G2(41, 62), G2(59, 62))],
    dragonfly: ['The dragonfly', () => (B(8, 50, 24, 50, 90), D(50, 18, 9), B(9, 48, 38, 12, 24), B(9, 52, 38, 88, 24), B(8, 48, 48, 16, 58), B(8, 52, 48, 84, 58))],
    crane: ['The crane', () => (B(7, 24, 16, 34, 22, 36, 44, 46, 54), B(4, 24, 17, 8, 24), A(40, 46, 70, 48, 94, 66, 66, 68, 46, 62), legs([54, 66, 50, 92], [62, 66, 66, 92]))],
    cat: ['The cat', () => (O(50, 60, 26, 13, 0.2, 5.6), A(18, 38, 24, 16, 36, 28, 46, 18, 50, 42, 34, 52), D(34, 38, 12))],
    swallow: ['The swallow', () => (A(50, 26, 60, 46, 92, 24, 68, 62, 54, 62, 66, 92, 50, 72, 34, 92, 46, 62, 32, 62, 8, 24, 40, 46), D(50, 24, 8))],
    fishes: ['Two fishes', () => (A(16, 34, 34, 22, 58, 28, 74, 18, 72, 48, 56, 40, 34, 46), A(84, 68, 66, 56, 42, 62, 26, 52, 28, 82, 44, 74, 66, 80), G2(30, 33), G2(70, 67))],
    tiger: ['The tiger', () => (D(24, 26, 10), D(76, 26, 10), O(50, 54, 31, 8), B(6, 38, 34, 62, 34), B(6, 40, 45, 60, 45), B(6, 50, 30, 50, 50), D(37, 58, 4.5), D(63, 58, 4.5), B(5, 42, 70, 50, 74, 58, 70))],
    plum: ['The plum flower', () => ([0, 1, 2, 3, 4].forEach((k) => O(50 + 21 * sin(k * 1.257), 50 - 21 * cos(k * 1.257), 14, 6)), D(50, 50, 6))],
    owl: ['The owl', () => (B(7, 24, 18, 32, 30, 68, 30, 76, 18), O(37, 44, 13, 6), O(63, 44, 13, 6), D(37, 44, 5), D(63, 44, 5), A(46, 54, 54, 54, 50, 64), B(7, 24, 40, 26, 74, 50, 88, 74, 74, 76, 40))],
    gourd: ['The gourd', () => (D(50, 66, 23), D(50, 36, 14), B(6, 50, 24, 56, 10, 68, 12))],
    frog: ['The frog', () => (D(28, 32, 12), D(72, 32, 12), A(14, 52, 26, 38, 74, 38, 86, 52, 78, 74, 22, 74), B(7, 20, 72, 10, 88, 32, 88), B(7, 80, 72, 90, 88, 68, 88), G2(28, 31), G2(72, 31))],
    boat: ['The paper boat', () => (A(8, 58, 36, 58, 50, 24, 64, 58, 92, 58, 76, 80, 24, 80), B(5, 12, 92, 30, 88, 50, 93, 70, 88, 88, 92))],
    lantern: ['The lantern', () => (B(5, 50, 6, 50, 20), B(6, 36, 22, 64, 22), O(50, 45, 25, 7, 0, TAU, 21), O(50, 45, 9, 4, 0, TAU, 20), B(6, 38, 69, 62, 69), B(5, 50, 72, 50, 92))],
    snow: ['The snowflake', () => [0, 1, 2].forEach((k) => turned(k * 1.047, () => (B(6, 50, 10, 50, 90), B(5, 38, 20, 50, 30, 62, 20), B(5, 38, 80, 50, 70, 62, 80))))],
    crab: ['The crab', () => (A(24, 56, 36, 44, 64, 44, 76, 56, 66, 72, 34, 72), O(20, 28, 11, 7, 0.2, 5.2), O(80, 28, 11, 7, -2.1, 2.9), B(6, 26, 40, 34, 48), B(6, 74, 40, 66, 48), legs([26, 64, 10, 72], [30, 70, 18, 86], [74, 64, 90, 72], [70, 70, 82, 86]))],
    moth: ['The moth', () => (A(48, 40, 12, 18, 8, 50, 30, 58, 24, 84, 48, 66), A(52, 40, 88, 18, 92, 50, 70, 58, 76, 84, 52, 66), B(7, 50, 34, 50, 72), B(4, 48, 32, 38, 12), B(4, 52, 32, 62, 12))],
    snail: ['The snail', () => (O(56, 46, 25, 7, 0.4, 6.6), O(57, 47, 12, 6, 0, 5), B(9, 14, 78, 84, 78), B(8, 18, 76, 16, 50), B(4, 16, 48, 8, 34), B(4, 17, 48, 24, 34))],
    tortoise: ['The tortoise', () => (O(50, 50, 26, 7), F('triangle', 50, 52, 13, 5), D(50, 15, 8), D(22, 28, 7), D(78, 28, 7), D(24, 74, 7), D(76, 74, 7))],
    star: ['The star', () => (F('star', 50, 52, 38, 7), D(50, 52, 6))],
    knot: ['The knot', () => (O(35, 40, 18, 6), O(65, 40, 18, 6), O(50, 65, 18, 6))],
    ox: ['The ox', () => (B(9, 14, 16, 18, 34, 38, 38), B(9, 86, 16, 82, 34, 62, 38), A(32, 36, 68, 36, 64, 72, 58, 88, 42, 88, 36, 72), G2(42, 52), G2(58, 52))],
  };
  // an eye: a hole in the picture, in the red of the stone
  function G2(x, y) {
    badges.pen.hole(x, y, 4.6);
  }
})();
const signed = (() => {
  const seal = (size, id = opt('mark') || '') => paper.seal(size, (g) => badges.draw(g, (MARKS[id] || MARKS[''])[1]), { seed: 8 }),
    // a word in the middle of x, or to its right or left
    put = (g, text, x, y, size, o) => brush.write(g, text, o.at === 'left' ? x : o.at === 'right' ? x - brush.width(text, size) : x - brush.width(text, size) / 2, y, size, { dry: 0.35, ...o });
  return {
    seal,
    silk(c, info) {
      if (!hasScreen) return c;
      const g = c.getContext('2d'),
        y = c.height - 160,
        x = c.width,
        col = '#f3e6c6',
        ring = typeof info.ring === 'object' ? info.ring?.kills : info.ring;
      put(g, 'Twenty Thousand', 172, y, 64, { col, seed: 4, at: 'left' });
      if (ring) put(g, `Biggest ring: ${fmt(ring)}`, x - 264, y - 3, 42, { col, seed: 7, at: 'right' });
      g.drawImage(seal(76), x - 240, y - 60, 76, 76);
      return c;
    },
    below(pic) {
      if (!hasScreen) return pic;
      const w = pic.width,
        h = Math.round(w * 0.062),
        c = document.createElement('canvas'),
        s = h / 160;
      c.width = w;
      c.height = pic.height + h;
      const g = c.getContext('2d');
      g.drawImage(pic, 0, 0);
      g.fillStyle = brush.PAPER;
      g.fillRect(0, pic.height, w, h);
      g.save();
      g.translate(0, pic.height);
      g.scale(s, s);
      const W = w / s;
      g.fillStyle = g.createPattern(paper.grain(), 'repeat');
      g.fillRect(0, 0, W, 160);
      brush.stroke(g, [[-20, 3, 7], [W * 0.4, 5, 10], [W + 20, 2, 6]], { seed: 3, dry: 0.4 });
      put(g, 'Twenty Thousand', 60, 112, 78, { seed: 4, at: 'left' });
      const live = state !== 'title';
      put(g, `${placeName(place.id)}${live && kills ? `, ${fmt(kills)} broken` : ''}${live && facts.ring?.kills ? `, ${fmt(facts.ring.kills)} in one ring` : ''}`, W - 200, 106, 46, { seed: 9, at: 'right', col: '#4b3f33' });
      g.drawImage(seal(110), W - 170, 26, 110, 110);
      g.restore();
      return c;
    },
  };
})();
