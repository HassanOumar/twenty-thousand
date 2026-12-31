// ───────── the two great drawings on the floor of the Hall of Pearls: a dragon after a pearl, a phoenix with a long tail. Painted once, white on black,
// when one arrives: red = the gold line, green = where shell is laid in. The floor (places/palace-look.js) puts them down again and again, with calm between them.
const plDRAW = 1024; // points along each side of one drawing
function plDrawing(paint) {
  const c = document.createElement('canvas');
  c.width = c.height = plDRAW;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillRect(0, 0, plDRAW, plDRAW);
  g.lineCap = g.lineJoin = 'round';
  paint({
    g,
    // a shape: laid in with shell (0 to 1), and a line of gold round it. It hides what was there before
    shape(path, shell, wide = 4) {
      g.beginPath();
      path(g);
      g.closePath();
      g.fillStyle = `rgb(0,${(shell * 255) | 0},0)`;
      g.fill();
      if (wide) this.line(null, wide);
    },
    line(path, wide = 4, faint = 1) {
      if (path) {
        g.beginPath();
        path(g);
      }
      g.lineWidth = wide;
      g.strokeStyle = `rgb(${(faint * 255) | 0},0,0)`;
      g.globalCompositeOperation = 'lighten';
      g.stroke();
      g.globalCompositeOperation = 'source-over';
    },
    // a hair, a flame, a feather: a leaf along a bent line from a to b
    leaf(a, b, bend, wide, shell, line = 4, vein = 0) {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        m = [(a[0] + b[0]) / 2 - dy * bend, (a[1] + b[1]) / 2 + dx * bend],
        l = hypot(dx, dy) || 1,
        w = [(-dy / l) * wide, (dx / l) * wide];
      this.shape((g) => {
        g.moveTo(...a);
        g.quadraticCurveTo(m[0] + w[0], m[1] + w[1], ...b);
        g.quadraticCurveTo(m[0] - w[0], m[1] - w[1], ...a);
      }, shell, line); // prettier-ignore
      if (vein) this.line((g) => (g.moveTo(...a), g.quadraticCurveTo(...m, lerp(a[0], b[0], 0.86), lerp(a[1], b[1], 0.86))), vein, 0.8);
    },
    // the curled clouds of good luck: three curls on a drawn-out tail
    cloud(x, y, s, turn = 1) {
      for (const [dx, dy, r] of [
        [-34, 4, 20],
        [30, 6, 18],
        [0, -12, 28],
      ]) {
        this.shape((g) => g.arc(x + dx * s * turn, y + dy * s, r * s, 0, TAU), 0.28, 4);
        this.line((g) => { for (let k = 0; k <= 26; k++) { const t = k / 26, a = turn * (0.6 + t * 7.4); g.lineTo(x + dx * s * turn + cos(a) * r * s * (0.78 - 0.62 * t), y + dy * s + sin(a) * r * s * (0.78 - 0.62 * t)); } }, 3, 0.9); // prettier-ignore
      }
      this.leaf([x - 50 * s * turn, y + 22 * s], [x + 128 * s * turn, y + 30 * s], 0.05 * turn, 13 * s, 0.28, 4);
    },
  });
  return c;
}
// a smooth way through points: at(t), t from 0 to 1, gives [x, y, direction]
function plWayThrough(p) {
  const n = p.length - 1,
    at = (t) => {
      const q = clamp(t, 0, 1) * n,
        k = min(n - 1, floor(q)),
        u = q - k,
        [a, b, c, d] = [p[max(0, k - 1)], p[k], p[k + 1], p[min(n, k + 2)]];
      return [0, 1].map((i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * u ** 3));
    }; // prettier-ignore
  return (t) => {
    const [a, b] = [at(t - 0.002), at(t + 0.002)];
    return [...at(t), atan2(b[1] - a[1], b[0] - a[0])];
  };
}
function plDragon(d) {
  const { g } = d,
    way = plWayThrough([[70, 640], [150, 760], [310, 800], [440, 710], [430, 570], [300, 480], [180, 400], [170, 250], [300, 140], [480, 150], [600, 260], [610, 430], [640, 580], [760, 640], [850, 570], [850, 450]]), // prettier-ignore
    wide = (t) => 5 + 46 * Math.pow(sin(min(1, t * 1.25) * PI * 0.5), 0.8) * (1 - 0.32 * smooth(0.72, 1, t)),
    // a point beside the way: s to the side, in half widths
    by = (t, s) => {
      const [x, y, a] = way(t);
      return [x - sin(a) * s * wide(t), y + cos(a) * s * wide(t)];
    };
  d.cloud(560, 800, 1.35);
  d.cloud(820, 170, 1.2, -1);
  d.cloud(130, 130, 0.9);
  const claw = (t, side, reach, turn) => {
    // a leg: thigh, shin, four claws, and flames at the knee
    const [x, y] = by(t, side * 0.6),
      a = way(t)[2] + side * 1.2 + turn,
      k = [x + cos(a) * reach * 0.55, y + sin(a) * reach * 0.55],
      b = a - side * 0.9,
      f = [k[0] + cos(b) * reach * 0.6, k[1] + sin(b) * reach * 0.6];
    for (const q of [-0.35, 0, 0.35]) d.leaf(k, [k[0] + cos(a + q + side * 0.7) * 62, k[1] + sin(a + q + side * 0.7) * 62], 0.18 * side, 9, 0.4, 3);
    d.leaf([x - cos(a) * 20, y - sin(a) * 20], k, 0.1 * side, 34, 0.55);
    d.leaf(k, f, -0.12 * side, 21, 0.55);
    for (const q of [-0.9, -0.3, 0.3, 0.95]) d.leaf(f, [f[0] + cos(b + q) * 46, f[1] + sin(b + q) * 46], 0.32 * (q > 0 ? 1 : -1), 9, 0.95, 3);
  };
  claw(0.46, 1, 118, 0.3);
  claw(0.74, 1, 112, 0.1);
  // the body, from the tail on: every piece hides the one that lies below it
  const N = 150;
  for (const q of [-0.8, -0.3, 0.25, 0.8]) d.leaf(way(0.02).slice(0, 2), [70 + cos(-1.9 + q) * 110, 640 + sin(-1.9 + q) * 110], 0.25, 13, 0.6, 3); // prettier-ignore
  for (let k = 0; k < N; k++) {
    const [t, u] = [k / N, (k + 1.4) / N];
    if (k % 3 === 0 && t > 0.03 && t < 0.97) {
      // fins along the back
      const w = wide(t) / 51;
      d.leaf(by(t - 0.008, -0.9), by(t - 0.022, -1.75), -0.2, 13 * w + 2, 0.75, 3);
    }
    g.fillStyle = 'rgb(0,58,0)';
    g.beginPath();
    for (const p of [by(t, -1), by(u, -1), by(u, 1), by(t, 1)]) g.lineTo(...p);
    g.fill();
    for (const s of [-1, 1]) d.line((g) => (g.moveTo(...by(t, s)), g.lineTo(...by(u, s))), 6);
    // plates below, three rows of scales above
    d.line((g) => (g.moveTo(...by(t, 0.52)), g.lineTo(...by(u, 0.52))), 3);
    if (k % 2 === 0) d.line((g) => (g.moveTo(...by(t, 0.55)), g.lineTo(...by(t + 0.004, 0.98))), 3, 0.9);
    if (t > 0.05)
      for (let j = 0; j < 3; j++) {
        if ((k + j) % 2) continue;
        const s = -0.72 + j * 0.48,
          r = wide(t) * 0.27,
          [x, y] = by(t, s),
          a = way(t)[2];
        g.beginPath();
        g.arc(x, y, r, a - 1.75, a + 1.75);
        g.fillStyle = 'rgb(0,140,0)';
        g.fill();
        d.line(null, 2.4, 0.62);
      }
  }
  claw(0.4, -1, 120, -0.35);
  claw(0.69, -1, 122, -0.2);
  // the head looks up at the pearl
  const [hx, hy] = way(1);
  g.save();
  g.translate(hx + 4, hy - 6);
  g.rotate(-0.55);
  for (let k = 0; k < 9; k++) d.leaf([-6, -6], [-108 + 9 * abs(k - 4), -70 + k * 27], 0.16 * (k - 4) * 0.3, 17, 0.7, 4, 2.5); // the mane
  for (const s of [-1, 1]) {
    // antlers
    d.line((g) => (g.moveTo(-6, -34 * s - 4), g.quadraticCurveTo(-40, -74 * s, -98, -70 * s - 12)), 13);
    d.line((g) => (g.moveTo(-42, -62 * s - 6), g.quadraticCurveTo(-60, -92 * s, -56, -108 * s)), 9);
  }
  d.shape((g) => { g.moveTo(-34, -40); g.quadraticCurveTo(10, -62, 44, -40); g.quadraticCurveTo(70, -28, 104, -34); g.quadraticCurveTo(132, -34, 132, -12); g.quadraticCurveTo(120, 2, 92, 2); g.lineTo(44, 8); g.lineTo(96, 24); g.quadraticCurveTo(112, 34, 96, 46); g.quadraticCurveTo(50, 60, 4, 46); g.quadraticCurveTo(-36, 36, -34, -40); }, 0.62, 6); // prettier-ignore
  for (let k = 0; k < 4; k++) d.leaf([62 + k * 16, 2], [58 + k * 16, 17], 0, 5, 1, 2);
  d.shape((g) => g.ellipse(26, -26, 15, 11, -0.2, 0, TAU), 1, 5);
  d.shape((g) => g.arc(30, -26, 5, 0, TAU), 0, 4);
  d.line((g) => (g.moveTo(4, -40), g.quadraticCurveTo(26, -56, 50, -38)), 8);
  d.line((g) => g.arc(118, -20, 7, 0.4, 5), 4);
  for (const s of [-1, 1]) d.line((g) => (g.moveTo(112, -22 + 10 * s), g.bezierCurveTo(150, -60 * s - 20, 156, 40 * s, 196, -34 * s + 6)), 5); // the whiskers
  g.restore();
  // the pearl, in flames
  for (let k = 0; k < 11; k++) {
    const a = -2.9 + k * 0.54;
    d.leaf(
      [905 + cos(a) * 38, 300 + sin(a) * 38],
      [905 + cos(a + 0.35) * (66 + 14 * (k % 2)), 300 + sin(a + 0.35) * (66 + 14 * (k % 2))],
      0.2,
      9,
      0.35,
      3,
    );
  }
  d.shape((g) => g.arc(905, 300, 40, 0, TAU), 1, 6);
  d.line((g) => g.arc(905, 300, 26, 2.6, 4.4), 4);
}
function plPhoenix(d) {
  const { g } = d;
  d.cloud(170, 170, 1.25);
  d.cloud(850, 560, 1.1, -1);
  d.cloud(700, 890, 1.0, -1);
  // the tail: five long feathers that end in an eye
  const tails = [
    [[430, 520], [330, 640], [140, 640], [70, 780], [130, 900]],
    [[440, 530], [380, 690], [240, 740], [200, 860], [280, 950]],
    [[455, 535], [460, 700], [380, 800], [400, 910], [500, 950]],
    [[470, 530], [560, 660], [520, 790], [600, 880], [690, 800]],
    [[480, 520], [640, 600], [700, 700], [820, 720], [860, 650]],
  ]; // prettier-ignore
  tails.forEach((p, n) => {
    const way = plWayThrough(p);
    for (let k = 0; k < 34; k++) {
      const t = 0.1 + (k / 34) * 0.8,
        [x, y, a] = way(t),
        w = 15 + 13 * t;
      for (const s of [-1, 1]) d.line((g) => (g.moveTo(x, y), g.quadraticCurveTo(x + cos(a + s * 0.9) * w * 0.7, y + sin(a + s * 0.9) * w * 0.7, x + cos(a + s * 0.45) * w * 1.5, y + sin(a + s * 0.45) * w * 1.5)), 3, 0.8); // prettier-ignore
    }
    d.line((g) => { for (let k = 0; k <= 40; k++) g.lineTo(...way(k / 40).slice(0, 2)); }, 7); // prettier-ignore
    const [x, y, a] = way(1);
    for (let k = 0; k < 7; k++) d.leaf([x, y], [x + cos(a + (k - 3) * 0.42) * 74, y + sin(a + (k - 3) * 0.42) * 74], 0.1 * (k - 3), 14, 0.45, 3);
    d.shape((g) => g.ellipse(x, y, 32, 25, a, 0, TAU), 0.35, 5);
    d.shape((g) => g.ellipse(x + cos(a) * 5, y + sin(a) * 5, 16, 13, a, 0, TAU), 1, 4);
  });
  // the wings: long feathers, over them two rows of short ones
  const wing = (x, y, side, from, to, long) => {
    for (const [n, r, w, line, sh] of [
      [9, 1, 23, 5, 0.38],
      [8, 0.62, 21, 4, 0.62],
      [6, 0.36, 19, 4, 0.9],
    ])
      for (let k = 0; k < n; k++) {
        const q = k / (n - 1),
          a = lerp(from, to, q),
          l = long * r * (1 - 0.38 * q + 0.1 * sin(q * PI));
        d.leaf([x + cos(a) * 8, y + sin(a) * 8], [x + cos(a) * l, y + sin(a) * l], 0.1 * side, w, sh, line, r === 1 ? 2.5 : 0);
      }
  };
  wing(425, 420, 1, -2.62, -3.9, 370);
  wing(500, 400, -1, -0.95, 0.42, 400);
  // the body, the long neck, the head with its crest
  const neck = plWayThrough([
      [440, 540],
      [452, 440],
      [500, 340],
      [480, 230],
      [540, 150],
      [610, 165],
    ]),
    wide = (t) => 50 * sin(clamp(0.16 + t * 1.15, 0, 1) * PI) * (1 - 0.55 * t) + 15;
  for (let k = 0; k < 70; k++) {
    const t = k / 70,
      [x, y, a] = neck(t),
      w = wide(t),
      [x2, y2, a2] = neck(t + 0.022),
      w2 = wide(t + 0.022);
    g.fillStyle = 'rgb(0,80,0)';
    g.beginPath();
    for (const [p, q, b, v] of [[x, y, a, -w], [x2, y2, a2, -w2], [x2, y2, a2, w2], [x, y, a, w]]) g.lineTo(p - sin(b) * v, q + cos(b) * v); // prettier-ignore
    g.fill();
    for (const s of [-1, 1])
      d.line((g) => (g.moveTo(x - sin(a) * w * s, y + cos(a) * w * s), g.lineTo(x2 - sin(a2) * w2 * s, y2 + cos(a2) * w2 * s)), 6);
    for (let j = -1; j < 2; j++)
      if ((k + j + 2) % 3 === 0) {
        g.beginPath();
        g.arc(x - sin(a) * w * 0.6 * j, y + cos(a) * w * 0.6 * j, w * 0.34, a - 1.7, a + 1.7);
        g.fillStyle = 'rgb(0,170,0)';
        g.fill();
        d.line(null, 3);
      }
  }
  for (let k = 0; k < 5; k++) d.leaf([418 + k * 18, 520], [380 + k * 38, 640 - 9 * abs(k - 2)], 0.12 * (2 - k), 17, 0.6, 4, 2.5); // over the root of the tail
  for (let k = 0; k < 4; k++) {
    d.leaf([600, 140], [560 - 52 * k, 60 + 26 * k], 0.3, 10, 0.7, 4);
    d.shape((g) => g.arc(556 - 52 * k, 58 + 26 * k, 9, 0, TAU), 1, 4);
  }
  d.shape((g) => { g.moveTo(588, 128); g.quadraticCurveTo(636, 118, 660, 150); g.quadraticCurveTo(700, 158, 722, 186); g.quadraticCurveTo(684, 180, 652, 188); g.quadraticCurveTo(612, 206, 586, 188); g.quadraticCurveTo(576, 156, 588, 128); }, 0.7, 6); // prettier-ignore
  d.shape((g) => g.arc(630, 152, 8, 0, TAU), 1, 5);
  d.leaf([636, 188], [622, 236], 0.2, 13, 0.6, 4);
}
// both side by side in one texture, painted when the hall is first chosen, and again when the graphics chip had to begin anew
let plFloorT = null;
function plFloor(again) {
  if (plFloorT && !again) return plFloorT;
  plFloorT ||= tex(plDRAW * 2, plDRAW, gl.RG8, gl.LINEAR, true);
  bindT(10, plFloorT);
  [plDragon, plPhoenix].forEach((f, k) => gl.texSubImage2D(gl.TEXTURE_2D, 0, k * plDRAW, 0, plDRAW, plDRAW, gl.RG, gl.UNSIGNED_BYTE, plDrawing(f)));
  gl.generateMipmap(gl.TEXTURE_2D);
  return plFloorT;
}
on('place', (p) => hasScreen && p === places.palace && plFloor());
on('chipback', () => plFloorT && plFloor(true));
