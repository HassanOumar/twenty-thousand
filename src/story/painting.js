// ───────── the picture of a night as a hanging scroll. The picture itself is the drawing of pages/retold.js.
//   on('painting', ({ panel, info }) => …)   the picture as a canvas, when the drawing is finished
//   mounted(picture, info)                   the same as a hanging scroll, for saving; picture: canvas or image
//   painting.sealOf(place, size)             the red seal of a place
const painting = (() => {
  // the emblem of the place, cut into a red stone
  function sealOf(id, size) {
    return paper.seal(
      size,
      (g) => {
        const l = (w, ...p) => {
          g.lineWidth = w;
          g.beginPath();
          p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
          g.stroke();
        };
        l(3.5, [14, 14], [86, 13], [87, 86], [13, 87], [14, 14]);
        if (id === 'river') for (const y of [32, 50, 68]) l(6.5, ...Array.from({ length: 11 }, (_, k) => [22 + k * 5.6, y + 6 * sin(k * 1.25)]));
        else if (id === 'town') (l(7, [24, 46], [50, 24], [76, 46]), l(7, [32, 48], [32, 76], [68, 76], [68, 48]), l(9, [50, 76], [50, 58]));
        else if (id === 'wall')
          (l(7, [20, 62], [20, 44], [34, 44], [34, 54], [46, 54], [46, 36], [60, 36], [60, 46], [80, 46], [80, 62]), l(5, [20, 75], [80, 75]));
        else if (id === 'harbour')
          (l(6, [24, 60], [34, 75], [66, 75], [78, 60], [24, 60]), l(7, [48, 58], [48, 22]), l(6, [53, 26], [72, 50], [53, 50]));
        else if (id === 'palace')
          (l(8, [20, 34], [50, 22], [80, 34]),
            l(6, [26, 48], [74, 48]),
            l(7, [34, 48], [34, 78]),
            l(7, [66, 48], [66, 78]),
            l(9, [50, 56], [50, 78]));
        else (l(8, [50, 22], [50, 78]), l(8, [24, 40], [24, 76], [76, 76], [76, 40]), l(6, [34, 52], [66, 52]));
      },
      { seed: 5 },
    );
  }

  // ── the mount: silk above and below, two strips of paper, wooden rods with knobs, a cord
  const SILKS = {
    gold: ['#a5803c', '#8d6a2c'],
    rose: ['#9c4a55', '#84394a'],
    indigo: ['#2f3a61', '#242d50'],
    jade: ['#3c705a', '#2d5c49'],
    night: ['#191a2b', '#101120'],
    '': ['#8d7a5c', '#79674b'],
  };
  function mount(pic) {
    const pw = pic.width,
      ph = pic.height, // lying or standing: the old paintings, and the drawings of pages/retold.js
      W = pw + 320,
      H = ph + 530,
      c = document.createElement('canvas'),
      g = c.getContext('2d'),
      r = brush.rng(31),
      [silk, thread] = SILKS[opt('silk') || ''] || SILKS[''];
    c.width = W;
    c.height = H;
    // the wall it hangs on: plain, warm, with the light from the left
    const wall = g.createLinearGradient(0, 0, W, H);
    wall.addColorStop(0, '#efe6d2');
    wall.addColorStop(1, '#d9ccb2');
    g.fillStyle = wall;
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.5;
    g.fillStyle = g.createPattern(paper.grain(), 'repeat');
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
    const x0 = 78,
      y0 = 92,
      w = W - 156,
      h = H - 190;
    g.strokeStyle = '#7a2417';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(W * 0.36, y0 + 4);
    g.lineTo(W / 2, 18);
    g.lineTo(W * 0.64, y0 + 4);
    g.stroke();
    g.fillStyle = '#3b2a1c';
    g.beginPath();
    g.arc(W / 2, 20, 9, 0, 7);
    g.fill();
    g.save();
    g.shadowColor = 'rgba(40,24,10,.45)';
    g.shadowBlur = 42;
    g.shadowOffsetX = 16;
    g.shadowOffsetY = 20;
    g.fillStyle = silk;
    g.fillRect(x0, y0, w, h);
    g.restore();
    // woven clouds
    g.save();
    g.beginPath();
    g.rect(x0, y0, w, h);
    g.clip();
    g.strokeStyle = thread;
    g.lineWidth = 3.2;
    for (let j = 0, y = y0 + 30; y < y0 + h; y += 62, j++)
      for (let x = x0 + (j & 1 ? 26 : 84); x < x0 + w; x += 116) {
        for (const [a, b, q] of [
          [-20, 4, 12],
          [0, -5, 16],
          [20, 4, 12],
        ]) {
          g.beginPath();
          g.arc(x + a, y + b, q, PI * 0.95, TAU * 1.02);
          g.stroke();
        }
        g.beginPath();
        g.moveTo(x - 40, y + 9);
        g.quadraticCurveTo(x, y + 15, x + 46, y + 7);
        g.stroke();
      }
    g.globalAlpha = 0.1;
    g.strokeStyle = '#fff4d8';
    g.lineWidth = 1;
    for (let y = y0; y < y0 + h; y += 3) {
      g.beginPath();
      g.moveTo(x0, y + r());
      g.lineTo(x0 + w, y + r());
      g.stroke();
    }
    g.restore();
    // the picture in its narrow border
    const ix = (W - pw) / 2,
      iy = y0 + 178,
      frame = (d, col) => {
        g.fillStyle = col;
        g.fillRect(ix - d, iy - d, pw + d * 2, ph + d * 2);
      };
    frame(20, '#cdb27a');
    frame(5, '#5b2a1c');
    g.drawImage(pic, ix, iy, pw, ph);
    // two strips hang down from the top, as on the old ones
    for (const x of [W * 0.3, W * 0.7]) {
      g.fillStyle = '#cdb27a';
      g.fillRect(x - 17, y0 + 24, 34, 132);
      g.fillStyle = '#5b2a1c';
      g.fillRect(x - 17, y0 + 24, 34, 5);
      g.fillRect(x - 17, y0 + 151, 34, 5);
    }
    const rod = (y, d, out) => {
      const l = g.createLinearGradient(0, y - d / 2, 0, y + d / 2);
      l.addColorStop(0, '#7d4527');
      l.addColorStop(0.35, '#8f5330');
      l.addColorStop(1, '#2a1710');
      g.fillStyle = l;
      g.fillRect(x0 - out, y - d / 2, w + out * 2, d);
      if (out < 10) return;
      for (const x of [x0 - out - 26, x0 + w + out]) {
        g.fillStyle = '#1d1714';
        g.fillRect(x, y - d / 2 - 6, 26, d + 12);
        g.fillStyle = '#b8862e';
        g.fillRect(x < x0 ? x + 21 : x, y - d / 2 - 6, 5, d + 12);
      }
    };
    rod(y0, 18, 4);
    rod(y0 + h, 44, 34);
    return c;
  }
  return { mount, sealOf };
})();
const mounted = painting.mount;
// every night hangs in the gallery (pages/gallery.js)
on('painting', ({ panel, info }) => panel.toBlob((b) => b && gallery.add(b, info), 'image/webp', 0.88));
