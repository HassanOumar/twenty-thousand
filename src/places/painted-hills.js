// ───────── the hills of the Silver River are only painted: tall boards, one behind the other, held up by struts and ropes. They can be knocked over.
// Three blows (a drawn ring counts two): the boards fall away from the hero, over whoever stands behind them. Pictures: places/scenery-river-boards.js
//   hills             [{ p: its pillar, x, z, r, yaw, down: 0 or 1 north, -1 south, t: seconds since it fell, boards: [{ x, z, w, h, sd, tops }] }]
//   event hillfalls   { x, z, dir }
const boardTops = (w, h, sd, n = 40) => {
  const r = (k) => {
      const v = sin(sd * 91.7 + k * 47.3) * 43758.5;
      return v - floor(v);
    },
    peaks = [{ x: (r(1) - 0.5) * 0.3 * w, w: w * (0.26 + 0.06 * r(2)), h }];
  for (let k = 0; k < 4; k++) {
    const g = k % 2 ? 1 : -1;
    peaks.push({ x: g * w * (0.22 + 0.16 * r(k + 3)), w: w * (0.15 + 0.1 * r(k + 8)), h: h * (0.42 + 0.4 * r(k + 13)) });
  }
  const o = [];
  for (let k = 0; k <= n; k++) {
    const x = (k / n - 0.5) * w;
    let y = h * 0.16;
    for (const q of peaks) {
      const t = abs(x - q.x) / q.w;
      if (t < 1) y = max(y, q.h * Math.pow(1 - Math.pow(t, 2.3), 0.62) * (1 + 0.035 * sin(x * 2.9 + q.h * 5)));
    }
    o.push(y);
  }
  // it comes down to the ground at both ends, round like something that was sawn
  for (let k = 0; k <= n; k++) {
    const e = min(k, n - k) / n / 0.1;
    if (e < 1) o[k] = max(0.5, o[k] * sqrt(max(0, 1 - (1 - e) ** 2)));
  }
  return o;
};
const hills = places.river.pillars
  .filter((p) => !p[4])
  .map((p, n) => {
    const [x, z, r, h] = p,
      sd = abs(sin(x * 12.9 + z * 7.3)),
      yaw = (sd - 0.5) * 0.36,
      b = (at, w, high, k) => {
        const W = r * w,
          H = h * high;
        return { x: r * 0.22 * (k % 2 ? -1 : 1) * (sd > 0.5 ? 1 : -1), z: r * at, w: W, h: H, sd: (sd * 7 + k * 0.37 + n * 0.113) % 1, tops: boardTops(W, H, sd + k) }; // prettier-ignore
      },
      boards = [b(-0.5, 1.75, 1.45, 0), b(0.08, 1.95, 1.0, 1), b(0.62, 1.7, 0.6, 2)];
    p[4] = 'hill';
    return { p, x, z, r, yaw, sd, down: 0, t: 0, boards };
  });
for (const q of hills)
  q.body = hittable({
    x: q.x,
    z: q.z,
    r: q.r * 0.9,
    n: 3,
    on: () => place.id === 'river' && !q.down,
    hit: (left) => left || hillFalls(q),
  });
const hillAt = (q, x, z) => [q.x + x * cos(q.yaw) + z * sin(q.yaw), q.z - x * sin(q.yaw) + z * cos(q.yaw)];
places.river.tall = (put) => {
  for (const [x, z, r] of places.river.roofs) put(x, z, r * 0.85, r * 0.85, 4.5, 0, 2.5);
  for (const q of hills)
    if (!q.down)
      q.boards.forEach((b, k) => {
        const n = b.tops.length - 1,
          lean = boardLean(k);
        // it leans back: its upper half stands farther behind than its foot
        for (let j = 2; j < n; j += 2)
          for (const up of [0.5, 1]) {
            const y = b.tops[j] * up;
            put(...hillAt(q, b.x + (j / n - 0.5) * b.w, b.z - y * sin(lean) * 0.85), b.w / n + 0.1, 0.35 + y * 0.05, y * cos(lean), q.yaw);
          }
      });
};
function hillFalls(q, dir = 0) {
  if (q.down) return;
  q.down = dir || (hero.z < q.z ? -1 : 1);
  q.t = 0;
  q.body.left = 0;
  q.p[0] = 9999;
  walls(q.x, q.z, q.r + 3);
  for (const b of q.boards) b.fell = false;
  for (let k = 0; k < 30; k++) chip(q.x + rr(-q.r, q.r), rr(0.4, 5), q.z + rr(-2, 2), rr(-4, 4), rr(2, 7), rr(-4, 4), rr(1, 2.6), R());
  snd.boom(2.5, q.x);
  emit('hillfalls', { x: q.x, z: q.z, dir: q.down });
}
// how far board k has turned: 0 it stands, 1 it lies. The one next to the blow goes first
const hillTurn = (q, k) => {
  if (!q.down) return 0;
  const t = max(0, q.t - 0.13 * (q.down > 0 ? 2 - k : k)) / 0.85;
  if (t < 1) return t * t * (0.55 + 0.45 * t);
  const b = (t - 1) * 3.2;
  return b < 1 ? 1 - 0.07 * sin(b * PI) : 1;
};
on('step', (dt) => {
  if (place.id !== 'river') return;
  for (const q of hills) {
    if (!q.down || q.t > 4) continue;
    q.t += dt;
    q.boards.forEach((b, k) => {
      if (b.fell || hillTurn(q, k) < 0.97) return;
      b.fell = true;
      const [x0, z0] = hillAt(q, b.x, b.z),
        [x1, z1] = hillAt(q, b.x, b.z - q.down * b.h * 0.9);
      by('hill', () => cut(x0, z0, x1, z1, b.w * 0.42, 600, 6, 5));
      if (hero.dash <= 0 && hypot(hero.x - (x0 + x1) / 2, hero.z - (z0 + z1) / 2) < b.h * 0.5)
        shoveHero(hero.x - x0, hero.z - z0, 4, 0.4, 'hill', 16);
      for (let j = 0; j < 12; j++) {
        const [x, z] = hillAt(q, b.x + rr(-0.5, 0.5) * b.w, b.z - q.down * b.h * rr(0.7, 1.05));
        puff(x, 0.3, z, rr(-2, 2), rr(0.6, 1.6), -q.down * rr(1, 3), rr(3, 5), 1.3, 0.66, 0.56, 0.42, 0.42);
      }
      snd.boom(3 + (k === 0), q.x);
    });
  }
});
on('trample', (b) => {
  if (place.id === 'river') for (const q of hills) if (!q.down && hypot(q.x - b.x, q.z - b.z) < q.r + b.r) hillFalls(q, b.z > q.z ? 1 : -1);
});
onArrive(() => {
  let moved = false;
  for (const q of hills) {
    moved ||= q.p[0] > 9000;
    Object.assign(q, { down: 0, t: 0 });
    q.body.left = q.body.n;
    q.p[0] = q.x;
  }
  if (moved && place.id === 'river') walls();
});
