// ───────── what a badge opens, as a painted thing: it is seen, not only named. Used by the page after a night, the wall of badges and the stamp in a night.
//   gifts.pic(what, size, shut)   its picture, a canvas; shut: grey, for what is not won yet          what: 'up.kite', 'maker.flyer', 'place.river', … (pages/book.js)
//   gifts.name(what), gifts.sort(what)   'Bomb kite', 'New upgrade'                 gifts.soon(what)   when it can be had, if not at once
//   gifts.worth(what)   the more, the better news it is                          gifts.see(what)    opens the page on which it is used, from the page after a night
const gifts = (() => {
  const SORT = {
      place: ['New place', 7],
      maker: ['New hero', 6],
      up: ['New upgrade', 5],
      vow: ['New challenge', 4],
      pigment: ['New colour for your rings', 3],
      silk: ['New frame for your paintings', 2],
      mark: ['New seal for your paintings', 1],
      note: ['', 0],
    },
    part = (what) => what.split('.');
  // each paints into a square from 0 to 100
  const PAINT = {
    up: (g, id) => drawThing(g, id, 100),
    // the same small figure with what he plays with
    maker(g, id) {
      const him = (x, y, k, step) => {
          g.save();
          g.translate(x, y);
          g.scale(k, k);
          sketch.hero(g, step);
          g.restore();
        },
        thing = (key, x, y, k) => {
          g.save();
          g.translate(x, y);
          g.scale(k, k);
          drawThing(g, key, 100);
          g.restore();
        };
      if (id === 'twins') return him(-4, 20, 0.66, 1), him(42, 20, 0.66, 0);
      if (id === 'flyer') return him(0, 38, 0.6, 1), brush.stroke(g, [[44, 70, 2], [52, 58, 2], [66, 46, 2]], { seed: 4 }), thing('kite', 44, 0, 0.54);
      if (id === 'dancer') return him(0, 36, 0.62, 0), brush.stroke(g, [[50, 70, 4], [62, 48, 4]], { col: '#6b4020', seed: 3 }), thing('dragon', 34, -2, 0.64);
      him(0, 14, 0.76, 0);
      // his drum
      brush.wash(g, [[46, 60], [92, 60], [88, 92], [50, 92]], brush.RED, 0.95, 3, 0.2);
      brush.stroke(g, [[45, 60, 4], [48, 92, 4], [70, 97, 4], [90, 92, 4], [93, 60, 4]], { seed: 6, dry: 0.2 });
      g.fillStyle = '#f3e8cd';
      g.strokeStyle = brush.INK;
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(69, 59, 24, 9, 0, 0, 7);
      g.fill();
      g.stroke();
      brush.stroke(g, [[58, 54, 3], [44, 38, 4]], { col: '#6b4020', seed: 7 });
      brush.stroke(g, [[78, 54, 3], [90, 36, 4]], { col: '#6b4020', seed: 8 });
    },
    // a small painting of it
    place(g, id) {
      paper.sheet(g, 98, 90, { seed: id.length + 3, tear: 1.6, shadow: 0.35, col: '#fbf3de', x: 0, y: 0 });
      g.save();
      paper.trace(g, paper.tornEdge(88, 78, id.length * 5, 1.4).map((q) => [q[0] + 5, q[1] + 5]));
      g.clip();
      g.fillStyle = '#e4d3ac';
      g.fillRect(0, 0, 100, 100);
      g.translate(-4, 1);
      g.scale(0.083, 0.083);
      scenes.paint(g, id, 2);
      g.restore();
    },
    // a ring drawn with it
    pigment(g, id) {
      const cols = { gold: ['#d99a2b'], rose: ['#d9607e'], indigo: ['#4766b8'], malachite: ['#2f9e74'], ink: ['#1d1714'], pearl: ['#fffaf0'], all: ['#d2432a', '#d99a2b', '#d9607e', '#2f9e74', '#4766b8'] }[id] || [brush.RED],
        n = cols.length,
        at = (a, w) => [50 + cos(a) * 34, 51 + sin(a) * 33, w];
      if (id === 'pearl') brush.stroke(g, Array.from({ length: 30 }, (_, k) => at(-1 + (k / 27) * TAU, 23)), { col: '#8d7f6a', seed: 5, dry: 0.1 });
      cols.forEach((col, i) => brush.stroke(g, Array.from({ length: n > 1 ? 9 : 30 }, (_, k) => at(-1 + ((n > 1 ? (i + k / 8) / n : k / 27) * TAU), 17 + 3 * sin(k))), { col, seed: i + 5, dry: n > 1 ? 0.15 : 0.35 }));
      for (const [x, y, r] of [[80, 14, 6], [92, 27, 3.4], [68, 6, 3]]) brush.stroke(g, [[x, y, r * 2], [x + 0.5, y + 0.5, r * 2]], { col: cols[0], seed: x, dry: 0 });
    },
    // a paper slip on a string, with the sign that stands on the page of challenges
    vow(g, id) {
      brush.stroke(g, [[50, 14, 2], [44, 5, 2.4], [55, 1, 2]], { col: brush.RED, seed: 3 });
      slip(g, 12, 8, 76, 88, id.length);
      g.drawImage(paper.seal(180, map.GLYPH[id] || map.GLYPH.heavy, { seed: id.length * 3, col: PIGMENT.indigo, round: true }), 14.5, 21, 71, 71);
      g.fillStyle = brush.INK;
      g.beginPath();
      g.arc(50, 14.5, 2.6, 0, 7);
      g.fill();
    },
    // the corner of a painting, sealed with it
    mark(g, id) {
      slip(g, 6, 6, 88, 88, id.length + 4);
      brush.stroke(g, [[12, 24, 3], [34, 14, 7], [56, 20, 6], [86, 11, 3]], { col: '#b9ab8c', seed: 5, dry: 0.6 });
      g.drawImage(paper.seal(200, (q) => badges.draw(q, (MARKS[id] || MARKS[''])[1]), { seed: 8 }), 17, 24, 66, 66);
    },
    // an empty frame with a hill in it
    silk(g, id) {
      const [a, b] = { gold: ['#b98f42', '#6e5120'], rose: ['#a94f5b', '#672a34'], indigo: ['#37457a', '#1b2340'], jade: ['#418065', '#20453a'], night: ['#20223c', '#0b0c18'] }[id] || ['#8d7a5c', '#54472f'];
      slip(g, 9, 3, 82, 94, 5);
      for (const [q, col] of [[0, b], [2.5, a], [14, b], [16, '#f3e6c6']]) {
        g.fillStyle = col;
        g.fillRect(12 + q, 6 + q, 76 - 2 * q, 88 - 2 * q);
      }
      brush.wash(g, [[29, 66], [44, 44], [54, 56], [64, 48], [71, 66], [71, 77], [29, 77]], '#857b6e', 0.6, 3, 0.3);
      brush.stroke(g, [[29, 66, 1.5], [44, 44, 3], [54, 56, 2], [64, 48, 3], [71, 64, 1.5]], { seed: 4, dry: 0.4 });
      g.fillStyle = brush.RED;
      g.beginPath();
      g.arc(59, 34, 5.5, 0, 7);
      g.fill();
    },
    // a folded letter
    note(g) {
      g.save();
      g.translate(50, 50);
      g.rotate(-0.09);
      g.translate(-50, -50);
      slip(g, 17, 5, 66, 90, 7);
      for (const [k, l] of [0.95, 0.8, 0.98, 0.7, 0.9, 0.5].entries()) brush.stroke(g, [[26, 21 + k * 9.6, 2.2], [26 + 24 * l, 20 + k * 9.6, 3.4], [26 + 48 * l, 21.4 + k * 9.6, 2]], { col: '#4a3f33', seed: k + 2, dry: 0.5 });
      g.drawImage(paper.seal(80, (q) => badges.draw(q, MARKS[''][1]), { seed: 4 }), 60, 73, 17, 17);
      g.restore();
    },
  };
  function slip(g, x, y, w, h, seed) {
    g.save();
    g.translate(x, y);
    paper.sheet(g, w, h, { seed, tear: 1.6, shadow: 0.35, col: '#f8efd8' });
    g.restore();
  }
  // painted once in its size, then copied
  const kept = new Map();
  on('chipback', () => kept.clear());
  function pic(what, size, shut) {
    const d = paper.dpr(),
      px = Math.max(1, Math.round(size * d)),
      [kind, id] = part(what),
      key = what + px + (shut ? '-' : ''),
      c = document.createElement('canvas');
    c.width = c.height = px;
    c.style.width = c.style.height = size + 'px';
    c.className = 'gift' + (shut ? ' shut' : '');
    if (!hasScreen || !PAINT[kind]) return c;
    const paint = () => {
      let q = kept.get(key);
      if (!q) {
        q = document.createElement('canvas');
        q.width = q.height = px;
        const g = q.getContext('2d');
        g.lineCap = g.lineJoin = 'round';
        g.scale(px / 100, px / 100);
        PAINT[kind](g, id);
        if (shut) {
          // the colours taken out, only where something is painted
          const m = document.createElement('canvas');
          m.width = m.height = px;
          m.getContext('2d').drawImage(q, 0, 0);
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.globalCompositeOperation = 'saturation';
          g.fillStyle = '#888';
          g.fillRect(0, 0, px, px);
          g.globalCompositeOperation = 'destination-in';
          g.drawImage(m, 0, 0);
        }
        if (kept.size > 260) kept.clear();
        kept.set(key, q);
      }
      const g = c.getContext('2d');
      g.clearRect(0, 0, px, px);
      g.globalAlpha = shut ? 0.55 : 1;
      g.drawImage(q, 0, 0);
    };
    paint();
    paper.again(c, () => (kept.delete(key), paint()));
    return c;
  }
  const KINDS_AT = { ring: 0, weapon: 1, me: 2 },
    from = { from: 'after' };
  const SEE = {
    up: (id) => ((pages.list.book.at = KINDS_AT[UP[id].kind]), pages.open('book', from)),
    note: () => ((pages.list.book.at = 4), pages.open('book', from)),
    maker: () => pages.open('choice', { what: 'who', ...from }),
    vow: () => (nightWon() ? pages.open('choice', { what: 'harder', ...from }) : pages.open('badges', from)),
    pigment: () => pages.open('settings', from),
    mark: () => pages.open('gallery', from),
    silk: () => pages.open('gallery', from),
    place: (id) => (id === pages.list.after.to ? pages.list.after.does.onward() : pages.open('map', { to: id })),
  };
  // where it stands on that page
  const SPOT = {
    up: (id) => `[data-thing="${id}"]`,
    note: (id) => `[aria-label="${NOTES[id]}"]`,
    maker: (id) => `.opt[data-id="${id}"]`,
    vow: (id) => `.opt[data-id="${id}"]`,
    pigment: (id) => `.pig[data-k="${id}"]`,
    mark: () => '.mymark',
    silk: () => '[data-do="silk"]',
  };
  function see(what) {
    const [kind, id] = part(what);
    SEE[kind]?.(id);
    const e = SPOT[kind] && pages.leaf.querySelector(SPOT[kind](id));
    if (!e) return;
    if (e.matches('.go')) return pages.focus(e);
    e.classList.add('justnow');
    e.scrollIntoView({ block: 'center' });
  }
  return {
    pic,
    name: (what) => book.tell(what)[0],
    // a letter has no use but to be read: its words stand there at once
    sort: (what) => (part(what)[0] === 'note' ? NOTES[part(what)[1]] || '' : SORT[part(what)[0]]?.[0] || ''),
    soon: (what) => ({ up: 'in your next night', vow: nightWon() ? '' : 'after your first won night' })[part(what)[0]] || '',
    worth: (what) => SORT[part(what)[0]]?.[1] || 0,
    see,
    // it is still shut
    lock(size) {
      const c = document.createElement('canvas'),
        d = paper.dpr();
      c.className = 'lock';
      c.width = c.height = Math.round(size * d);
      c.style.width = c.style.height = size + 'px';
      if (!hasScreen) return c;
      const paint = () => {
        const g = c.getContext('2d');
        g.setTransform((size * d) / 100, 0, 0, (size * d) / 100, 0, 0);
        g.clearRect(0, 0, 100, 100);
        brush.stroke(g, [[28, 52, 10], [29, 28, 11], [50, 12, 11], [71, 28, 11], [72, 52, 10]], { seed: 4, dry: 0.15 });
        paper.trace(g, paper.tornEdge(72, 48, 6, 2).map((q) => [q[0] + 14, q[1] + 46]));
        g.fillStyle = '#c8942f';
        g.fill();
        g.strokeStyle = brush.INK;
        g.lineWidth = 5;
        g.stroke();
        g.fillStyle = brush.INK;
        g.beginPath();
        g.arc(50, 65, 7, 0, 7);
        g.rect(47, 66, 6, 16);
        g.fill();
      };
      paint();
      paper.again(c, paint);
      return c;
    },
    // a stroke with a point, from the badge to the thing
    arrow(w, h) {
      const c = document.createElement('canvas'),
        d = paper.dpr();
      c.className = 'arrow';
      c.width = w * d;
      c.height = h * d;
      c.style.width = w + 'px';
      c.style.height = h + 'px';
      if (!hasScreen) return c;
      const paint = () => {
        const g = c.getContext('2d');
        g.setTransform(d, 0, 0, d, 0, 0);
        g.clearRect(0, 0, w, h);
        brush.stroke(g, [[w * 0.06, h * 0.52, h * 0.16], [w * 0.5, h * 0.44, h * 0.24], [w * 0.88, h * 0.5, h * 0.16]], { seed: 4, dry: 0.45 });
        brush.stroke(g, [[w * 0.58, h * 0.12, h * 0.12], [w * 0.93, h * 0.5, h * 0.22], [w * 0.6, h * 0.9, h * 0.1]], { seed: 6, dry: 0.3 });
      };
      paint();
      paper.again(c, paint);
      return c;
    },
  };
})();
