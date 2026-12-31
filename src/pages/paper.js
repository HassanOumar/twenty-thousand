// ───────── paper, seals and brush words as parts of the page
const paper = (() => {
  const dpr = () => min(2, devicePixelRatio || 1);
  let tile = null;
  // When the graphics chip lets go of everything (look/chip.js), these pictures go blank as well; the browser says when they can be painted again.
  const again = (c, f) => hasScreen && c.addEventListener('contextrestored', f);
  // old paper: fibres and specks, without a colour of its own
  function grain() {
    if (tile) return tile;
    tile = document.createElement('canvas');
    tile.width = tile.height = 384;
    again(tile, () => (tile = null));
    const g = tile.getContext('2d', { willReadFrequently: true }), // pages/pages.js reads it, and else that waits for the graphics chip
      r = brush.rng(77);
    for (let k = 0; k < 2600; k++) {
      g.fillStyle = `rgba(${r() < 0.5 ? '92,66,34' : '255,250,235'},${0.03 + r() * 0.07})`;
      const s = r() * r() * 3 + 0.5;
      g.fillRect(r() * 384, r() * 384, s, s);
    }
    for (let k = 0; k < 240; k++) {
      g.strokeStyle = `rgba(${r() < 0.6 ? '100,72,40' : '255,252,240'},${0.05 + r() * 0.1})`;
      g.lineWidth = 0.4 + r() * 0.8;
      const x = r() * 384,
        y = r() * 384,
        a = r() * 7,
        l = 6 + r() * 26;
      for (const [ox, oy] of [
        [0, 0],
        [384, 0],
        [-384, 0],
        [0, 384],
        [0, -384],
      ]) {
        g.beginPath();
        g.moveTo(x + ox, y + oy);
        g.quadraticCurveTo(x + ox + cos(a) * l * 0.5 + r() * 6, y + oy + sin(a) * l * 0.5, x + ox + cos(a) * l, y + oy + sin(a) * l);
        g.stroke();
      }
    }
    return tile;
  }
  // the outline of a sheet torn by hand
  function tornEdge(w, h, seed, tear, inset = 0) {
    const p = [],
      side = (x0, y0, x1, y1, nx, ny, s) => {
        const l = hypot(x1 - x0, y1 - y0),
          n = max(2, Math.round(l / 5));
        for (let k = 0; k < n; k++) {
          const t = k / n,
            d =
              inset +
              tear * (0.15 + 1.1 * brush.n1(seed * 9 + s * 40 + t * l * 0.022) + 0.55 * brush.n1(seed * 5 + s * 90 + t * l * 0.16 + inset * 0.7));
          p.push([lerp(x0, x1, t) + nx * d, lerp(y0, y1, t) + ny * d]);
        }
      };
    side(0, 0, w, 0, 0, 1, 1);
    side(w, 0, w, h, -1, 0, 2);
    side(w, h, 0, h, 0, -1, 3);
    side(0, h, 0, 0, 1, 0, 4);
    return p;
  }
  const trace = (g, p) => {
    g.beginPath();
    p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
    g.closePath();
  };
  function sheet(g, w, h, o = {}) {
    const { seed = 1, tear = 7, col = brush.PAPER, shadow = 0.35 } = o;
    g.save();
    if (shadow) {
      g.shadowColor = `rgba(20,12,6,${shadow})`;
      g.shadowBlur = 9 * dpr();
      g.shadowOffsetY = 3 * dpr();
    }
    g.fillStyle = '#fbf5e4';
    trace(g, tornEdge(w, h, seed, tear, 0));
    g.fill();
    g.restore();
    g.save();
    trace(g, tornEdge(w, h, seed, tear, 1.8));
    g.fillStyle = col;
    g.fill();
    g.clip();
    g.fillStyle = g.createPattern(grain(), 'repeat');
    g.fillRect(0, 0, w, h);
    g.restore();
  }
  // lays a torn sheet under an element; it follows the element's size
  // o.keep: a name under which the painted sheet is kept for the next element that looks the same (cards are dealt twenty times in a night)
  const M = 12,
    kept = new Map(); // name -> { c, w, h }
  function under(e, o = {}) {
    if (!hasScreen) return e;
    const was = o.keep && kept.get(o.keep),
      old = was && !was.c.isConnected ? was : null,
      c = old ? old.c : document.createElement('canvas');
    c.className = 'under';
    e.prepend(c);
    let lw = old ? old.w : 0,
      lh = old ? old.h : 0;
    const paint = () => {
      const w = e.offsetWidth,
        h = e.offsetHeight,
        d = dpr();
      if (!w || !h || (w === lw && h === lh)) return;
      lw = w;
      lh = h;
      c.width = (w + M * 2) * d;
      c.height = (h + M * 2) * d;
      c.style.cssText = `width:${w + M * 2}px;height:${h + M * 2}px;left:${-M}px;top:${-M}px`;
      const g = c.getContext('2d', { willReadFrequently: true }); // by the processor: the graphics chip has the battle to paint, and each sheet would wait 20 ms for it
      g.setTransform(d, 0, 0, d, M * d, M * d);
      sheet(g, w, h, o);
      o.more?.(g, w, h);
      if (o.keep) kept.set(o.keep, { c, w, h });
    };
    paint();
    again(c, () => ((lw = 0), paint()));
    new ResizeObserver(paint).observe(e);
    return e;
  }
  // a stone seal: red, uneven, the picture is cut out of it. draw(g) works in a square from 0 to 100
  function seal(size, draw, o = {}) {
    const { seed = 3, col = brush.RED, cut = '#f4e8cd', round = false } = o,
      c = document.createElement('canvas'),
      d = dpr();
    c.width = c.height = Math.ceil(size * d);
    c.style.width = c.style.height = size + 'px';
    c.className = 'seal';
    if (!hasScreen) return c;
    const carve = () => {
      const g = c.getContext('2d'),
        r = brush.rng(seed);
      g.scale((size * d) / 100, (size * d) / 100);
      const p = [];
      if (round) for (let k = 0; k < 40; k++) p.push([50 + cos((k / 40) * TAU) * (46 + r() * 2.4), 50 + sin((k / 40) * TAU) * (46 + r() * 2.4)]);
      else p.push(...tornEdge(94, 94, seed, 3).map((q) => [q[0] + 3, q[1] + 3]));
      trace(g, p);
      g.fillStyle = col;
      g.fill();
      g.clip();
      g.strokeStyle = g.fillStyle = cut;
      g.lineCap = g.lineJoin = 'round';
      draw(g);
      // worn places in the stone
      g.fillStyle = cut;
      for (let k = 0; k < 26; k++) {
        g.globalAlpha = 0.25 + r() * 0.5;
        const e = r() < 0.6,
          s = r() * 1.7 + 0.4;
        g.fillRect(e ? (r() < 0.5 ? 3 + r() * 6 : 91 + r() * 6) : r() * 100, r() * 100, s, s);
      }
    };
    carve();
    again(c, carve);
    return c;
  }
  // ── words written with the brush. In a page: word('The Pit', 60, { col }) gives the HTML, wordsIn(root) paints them
  const word = (text, size, o = {}) =>
    `<canvas class="word" role="img" aria-label="${text.replace(/"/g, '&quot;')}" data-t="${text.replace(/"/g, '&quot;')}" data-s="${size}" data-o="${encodeURIComponent(JSON.stringify(o))}"></canvas>`;
  // a sentence broken into as few lines as `wide` allows, all of them about as long
  function fold(text, size, wide) {
    const lay = (w) => {
      const l = [];
      for (const q of text.split(' ')) {
        const more = l.length ? l.at(-1) + ' ' + q : q;
        if (l.length && brush.width(more, size) <= w) l[l.length - 1] = more;
        else l.push(q);
      }
      return l;
    };
    const least = lay(wide).length;
    let w = wide;
    while (w > size && lay(w * 0.94).length === least) w *= 0.94;
    return lay(w);
  }
  // the heading of a page: on a narrow screen no wider than that
  const title = (text, size, o, wide = innerWidth - 46) => word(text, phone.small ? Math.round(min(size, wide / brush.width(text, 1))) : size, o);
  function paintWord(c, text, size, o = {}) {
    const d = dpr(),
      pad = size * 0.2,
      w = brush.width(text, size, o.gap) + pad * 2 + size * 0.12,
      h = size * 1.62;
    c.width = Math.ceil(w * d);
    c.height = Math.ceil(h * d);
    c.style.cssText = `width:${w}px;height:${h}px;margin:${-size * 0.2}px ${-pad}px ${-size * 0.36}px`;
    if (!hasScreen) return;
    const g = c.getContext('2d'),
      draw = (part) => {
        g.setTransform(d, 0, 0, d, 0, 0);
        g.clearRect(0, 0, w, h);
        if (o.halo) brush.write(g, text, pad, size * 1.17, size, { ...o, col: o.halo, weight: (o.weight || 13.4) + 9, dry: 0, press: 0.6, part });
        brush.write(g, text, pad, size * 1.17, size, { ...o, part });
      };
    again(c, () => draw(1));
    if (!o.time) return draw(1);
    const t0 = performance.now() + (o.wait || 0);
    (function go() {
      if (!c.isConnected && performance.now() - t0 > 100) return;
      const t = clamp((performance.now() - t0) / o.time, 0, 1);
      if (t > 0) draw(t);
      if (t < 1) requestAnimationFrame(go);
    })();
  }
  function wordsIn(root) {
    if (!hasScreen) return;
    for (const c of root.querySelectorAll('canvas.word[data-t]')) {
      paintWord(c, c.dataset.t, +c.dataset.s, JSON.parse(decodeURIComponent(c.dataset.o)));
      c.removeAttribute('data-t');
    }
  }
  return { dpr, again, grain, tornEdge, sheet, under, seal, word, title, fold, paintWord, wordsIn, trace };
})();
