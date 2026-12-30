// ───────── what a night leaves behind: every ring that was drawn, where its soldiers stood, the way the hero ran.
// The sky show, the painting and the last scene are made of this.
//   tale.rings   [{ poly: [[x, z], …] round its middle, dots: Float32Array x, z, x, z … of the soldiers inside, k: how many broke, c: colour 0–4, r, cx, cz, t }]
//   tale.way   the way of the hero, one point for every metre
//   tale.book()  the best shapes of the whole game, from the save
const WAY = 3000;
const tale = {
  rings: [],
  way: [],
  drawn: 0, // rings closed in this night, the forgotten small ones included
};
on('reset', () => {
  tale.rings = [];
  tale.way = [];
  tale.drawn = 0;
});
on('step', () => {
  if (tick % 6 || !hero.alive || state !== 'play') return;
  const w = tale.way,
    l = w[w.length - 1];
  if (l && hypot(hero.x - l[0], hero.z - l[1]) < 1) return;
  w.push([hero.x, hero.z]);
  if (w.length > WAY) w.splice(0, 200);
});
// who stands inside in the moment when the ring closes: later each of them is one star
on(
  'ring',
  (b) => {
    if (b.soft || state !== 'play') return;
    const d = [];
    near(b.cx, b.cz, b.R, (i) => {
      if (d.length < 12000 && inRing(b.poly, px[i], pz[i])) d.push(px[i] - b.cx, pz[i] - b.cz);
    });
    b.dots = d;
  },
  60,
);
on(
  'ringblast',
  (b) => {
    if (b.soft || state === 'title') return;
    tale.drawn++;
    if (!b.kills) return;
    const r = {
      poly: b.poly.map((p) => [p[0] - b.cx, p[1] - b.cz]),
      dots: Float32Array.from(b.dots || []),
      k: b.kills,
      c: b.id % 5,
      r: b.R,
      cx: b.cx,
      cz: b.cz,
      t: run,
    };
    tale.rings.push(r);
    // a very long night: the smallest are forgotten
    if (tale.rings.length > 140)
      tale.rings.splice(
        tale.rings.reduce((m, q, i, a) => (q.k < a[m].k ? i : m), 0),
        1,
      );
  },
  60,
);

// ── a shape as a short word: 32 points round the outline, each coordinate one of 62 letters
const ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
// n points, evenly spread along a line; `open`: do not go back to the start
function evenly(poly, n, open) {
  const m = poly.length,
    L = [0];
  for (let i = 1; i <= m - (open ? 1 : 0); i++) L.push(L[i - 1] + hypot(poly[i % m][0] - poly[i - 1][0], poly[i % m][1] - poly[i - 1][1]));
  const all = L[L.length - 1] || 1,
    o = [];
  for (let k = 0, i = 0; k < n; k++) {
    const s = (k / (open ? n - 1 : n)) * all;
    while (i < L.length - 2 && L[i + 1] < s) i++;
    const f = clamp((s - L[i]) / (L[i + 1] - L[i] || 1), 0, 1),
      a = poly[i],
      b = poly[(i + 1) % m];
    o.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]);
  }
  return o;
}
function packShape(poly) {
  let r = 0.01;
  for (const p of poly) r = max(r, abs(p[0]), abs(p[1]));
  return evenly(poly, 32)
    .map((p) => p.map((v) => ABC[clamp(Math.round((v / r) * 30.5 + 30.5), 0, 61)]).join(''))
    .join('');
}
// back to points, about 1 in size
function readShape(s) {
  const o = [];
  if (typeof s === 'string')
    for (let k = 0; k + 1 < s.length; k += 2) o.push([(ABC.indexOf(s[k]) - 30.5) / 30.5, (ABC.indexOf(s[k + 1]) - 30.5) / 30.5]);
  return o.length > 5 && o.every((p) => p[0] >= -1.1 && p[1] >= -1.1) ? o : null;
}
// The best 60 shapes of the whole game. When it is full, the smallest one goes from the place that has the most, so that every place stays in the memory.
const BOOK = 60;
function keepShapes() {
  const old = save.get('show.shapes', []),
    book = Array.isArray(old) ? old.filter((q) => Array.isArray(q) && q[1] > 0) : [];
  for (const r of [...tale.rings].sort((a, b) => b.k - a.k).slice(0, 12)) if (r.k > 24) book.push([packShape(r.poly), r.k, r.c, place.id]);
  while (book.length > BOOK) {
    const n = {};
    for (const q of book) n[q[3]] = (n[q[3]] || 0) + 1;
    const most = Object.keys(n).reduce((a, b) => (n[b] > n[a] ? b : a));
    let m = -1;
    book.forEach((q, i) => q[3] === most && (m < 0 || q[1] < book[m][1]) && (m = i));
    book.splice(m, 1);
  }
  save.set('show.shapes', book);
}
tale.book = () => {
  const o = [],
    b = save.get('show.shapes', []);
  if (Array.isArray(b))
    for (const q of b) {
      const poly = Array.isArray(q) && readShape(q[0]);
      if (poly) o.push({ poly, dots: null, k: clamp(+q[1] || 1, 1, 9999), c: (q[2] | 0) % 5, at: q[3], r: 1 });
    }
  return o;
};
on('end', keepShapes);

// what the sky shall show of this night: at least one shape, always
tale.shapes = () => {
  const l = tale.rings.filter((r) => r.k > 3);
  if (!l.length && tale.rings.length) l.push(...tale.rings);
  if (l.length) return l;
  // nothing was closed: then the way he ran is the shape
  let w = tale.way.slice(-90);
  if (w.length < 5) w = Array.from({ length: 24 }, (_, k) => [cos((k / 24) * TAU) * 5, sin((k / 24) * TAU) * 5]);
  const cx = w.reduce((a, p) => a + p[0], 0) / w.length,
    cz = w.reduce((a, p) => a + p[1], 0) / w.length,
    poly = w.map((p) => [p[0] - cx, p[1] - cz]);
  return [
    { poly, open: true, dots: new Float32Array(0), k: clamp(kills, 40, 600), c: 1, r: max(...poly.map((p) => hypot(p[0], p[1]))), cx, cz, t: run },
  ];
};
