// ───────── what stands in the snow of the Wall: older walls that climb over the hills (wlSpurs), plum trees with their first blossom, lanterns,
// reeds at the frozen stream; flags in the wind and smoke over the towers
function wlWinter(q) {
  const m = new Mesh();
  for (const s of wlSpurs) {
    const at = wlLevel(s.l, 2),
      n = at.length - 1,
      TOP = 2.7;
    // the ends are broken off
    [1.0, 1.9].forEach((h, k) => ((at[k].h = h * q(0.8, 1.1)), (at[n - k].h = h * q(0.8, 1.1))));
    wlBuild(m, m, at, 1.15, TOP);
    for (const e of [at[0], at[n]]) {
      const out = e === at[0] ? -1 : 1;
      for (let k = 0; k < 7; k++) {
        const t = q(-0.9, 0.5) * out,
          u = q(-1.7, 1.7),
          r = q(0.22, 0.5);
        putAt(m, e.p[0] + e.p[2] * t + e.n[0] * u, e.y + r * 0.5, e.p[1] + e.p[3] * t + e.n[1] * u, q(0, TAU), (m) => {
          m.box(0, 0, 0, r * 1.3, r * 0.8, r, 0, 1, 0.9).box(0, r * 0.82, 0, r * 1.1, 0.06, r * 0.85, 0, 10);
        });
      }
    }
    const top = at[n >> 1],
      a = atan2(top.p[2], top.p[3]);
    putAt(m, top.p[0], top.y, top.p[1], a, (m) => (s.roof ? wlBigTower(m, 9.4, 3.7, 8) : wlGateTower(m)), 0.56);
    s.top = top.y + (s.roof ? 5.6 : 7.4);
  }
  for (const [x, z] of wlLamps) putAt(m, x, 0, z, q(0, TAU), wlLantern);
  // reeds in bunches along the ice
  for (let z = -90; z < 92; z += q(5, 11)) {
    const s = q(0, 1) < 0.5 ? -1 : 1,
      x = wlIce(z) + s * q(2.5, 3.2);
    if (wlHeight(x, z) > 0.05 || wlPath.some((p) => hypot(p[0] - x, p[1] - z) < 3.5)) continue;
    for (let k = 0; k < 11; k++) {
      const a = x + q(-0.8, 0.8),
        b = z + q(-0.9, 0.9),
        h = q(0.7, 1.7);
      m.spike([a, -0.1, b], [a + q(-0.35, 0.35), h, b + q(-0.35, 0.35)], 0.035, 0.012, 12);
    }
  }
  return m;
}
// an old plum tree: a black, bent trunk, branches like strokes of a dry brush, few blossoms, snow in its forks
function wlPlum(m, q) {
  const twig = (p, a, l, r, deep) => {
    let [x, y, z] = p;
    for (let k = 0; k < 3; k++) {
      a += q(-0.55, 0.55);
      const e = [x + cos(a) * l * 0.36, y + l * q(0.12, 0.34), z + sin(a) * l * 0.36];
      m.spike([x, y, z], e, r * (1 - k * 0.25), r * (0.78 - k * 0.25), 14);
      if (deep < 2 && k) twig(e, a + (q(0, 1) < 0.5 ? -1 : 1) * q(0.6, 1.1), l * q(0.5, 0.75), r * 0.55, deep + 1);
      if (deep && q(0, 1) < 0.5) blossom(e, q(0.07, 0.13));
      if (!deep && k === 1) m.lathe([[0.3, e[1] + r * 0.7], [0.16, e[1] + r + 0.12], [0, e[1] + r + 0.14]], 7, 0, 10, e[0], e[2]); // prettier-ignore
      [x, y, z] = e;
    }
  };
  const blossom = ([x, y, z], r) => {
    const a = q(0, TAU),
      n = q(1, 2.6) | 0;
    for (let k = 0; k < n; k++) m.lathe([[0, y - r * 0.5], [r, y + 0.02], [0, y + r * 0.7]], 5, 0, 16, x + cos(a + k * 2.2) * r * 1.5, z + sin(a + k * 2.2) * r * 1.5); // prettier-ignore
  };
  m.spike([0, -0.2, 0], [0.35, 0.8, 0.1], 0.3, 0.24, 14).spike([0.35, 0.75, 0.1], [0.05, 1.7, 0.3], 0.25, 0.18, 14);
  m.lathe([[1.2, 0], [0.8, 0.2], [0.4, 0.32]], 9, 0, 10); // prettier-ignore
  const a = q(0, TAU);
  for (let k = 0; k < 5; k++) twig([0.05 + 0.15 * (k % 2), 1.25 + k * 0.12, 0.25], a + k * 1.27, q(2, 3), 0.13, 0);
}
// a lantern of stone with a cap of snow
function wlLantern(m) {
  m.lathe([[0.95, 0], [0.7, 0.16], [0.4, 0.26]], 9, 0, 10); // prettier-ignore
  m.box(0, 0.2, 0, 0.42, 0.14, 0.42, 0, 1).box(0, 0.75, 0, 0.17, 0.5, 0.17, 0, 1).box(0, 1.26, 0, 0.42, 0.08, 0.42, 0, 1);
  m.box(0, 1.56, 0, 0.28, 0.24, 0.28, 0, 17);
  for (const x of [-1, 1]) for (const z of [-1, 1]) m.box(x * 0.3, 1.56, z * 0.3, 0.06, 0.26, 0.06, 0, 1);
  m.box(0, 1.88, 0, 0.6, 0.08, 0.6, 0, 1, 0.8);
  m.lathe([[0.62, 1.95], [0.5, 2.12], [0.22, 2.26], [0, 2.29]], 8, 0, 10); // prettier-ignore
}

// ───── flags: long red cloths that wave, painted in six pictures, one after the other
const wlFLY = 6;
let wlFlagM = null;
function wlFlagMesh(f) {
  const m = new Mesh(),
    n = 7,
    at = (k, up) => {
      const t = k / n,
        w = 0.42 * t * sin(t * 6.2 - (f / wlFLY) * TAU);
      return [0.05 + t * 3.1, 3.05 - 0.35 * t * t - up * lerp(0.95, 0.35, t) + 0.12 * w, w];
    };
  m.box(0, 1.6, 0, 0.05, 1.7, 0.05, 0, 14);
  for (let k = 0; k < n; k++) for (const s of [-1, 1]) face(m, at(k, 1), at(k + 1, 1), at(k + 1, 0), at(k, 0), [0, 0, s], k === 1 ? 14 : 15);
  return m.done();
}
const wlFlags = () => [
  ...wlTowers.map(([x, z], k) => [x - 1.2, 5.6, z - 1.1, 0.95, k]),
  ...wlGreats.map(([x, z, y], k) => [x + 1.6, y + 9.6, z - 1.6, 1.5, k + 2]),
  ...wlSpurs.map((s, k) => [s.x, s.top, s.z, 0.95, k + 3]),
];
{
  const things = places.wall.things;
  let flags = null,
    plums = null;
  places.wall.things = (shadow) => {
    things(shadow);
    plums ||= [3, 11, 29].map((k) => {
      const m = new Mesh();
      wlPlum(m, scatter(k));
      return m.done();
    });
    const near = cam.wide ? 200 : cam.D + 6;
    wlPlums.forEach(([x, z], k) => {
      if (abs(x - cam.x) < near && abs(z - cam.z) < near) thing(plums[k % 3], { x, z, yaw: k * 2.1, s: 1 + 0.12 * (k % 3) });
    });
    if (shadow) return;
    wlFlagM ||= Array.from({ length: wlFLY }, (_, f) => wlFlagMesh(f));
    flags ||= wlFlags();
    const far = cam.wide ? 260 : cam.D + 14;
    for (const [x, y, z, s, k] of flags)
      if (abs(x - cam.x) < far && abs(z - cam.z) < far)
        thing(wlFlagM[floor(clk * (6 + 7 * wl.wind) + k * 2.3) % wlFLY], { x, y, z, s, yaw: -wl.windA + 0.22 * sin(clk * 0.7 + k) });
  };
}
// thin smoke over the towers near him, light in the lanterns
on('lights', () => {
  if (!inPlace('wall')) return;
  const far = cam.D + 8;
  for (const [x, z] of wlLamps)
    if (abs(x - cam.x) < far && abs(z - cam.z) < far) {
      const v = (0.25 + 0.75 * nightK) * (1 + 0.06 * sin(clk * 7 + x));
      light(x, z, 10, 3, 3.1 * v, 1.5 * v, 0.48 * v, 0);
      if (nightK > 0.05 && iGem.n < 2590) iGem.d.set([x, 1.5, z + 0.36, -0.8 * v * nightK], iGem.n++ * 4);
    }
  if (state === 'pause') return;
  for (const t of wl.towers)
    if (t.on && !(t.burn > 0) && abs(t.x - cam.x) < far && abs(t.z - cam.z) < far && R() < 0.12)
      puff(t.x + rr(-0.2, 0.2), 6.4, t.z, cos(wl.windA) * (0.5 + wl.wind * 5), rr(1.6, 2.4), sin(wl.windA) * (0.5 + wl.wind * 5), rr(0.7, 1.2), rr(2, 3.2), 0.42, 0.42, 0.48, 0.3); // prettier-ignore
});
