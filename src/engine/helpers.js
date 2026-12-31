'use strict';
// ───────── numbers and helpers
const TAU = Math.PI * 2,
  MAXA = 102400, // most soldiers there can be at once
  MAXC = 256 * 256, // cells of the largest place
  BOSS_AT = 240;
// The size of the current place (setPlace sets them): half its width in metres, cells in a row (a cell is 1 m), all cells, soldiers.
let HALF = 64,
  GW = 128,
  CC = GW * GW,
  ARMY = 20000;
const { sin, cos, min, max, abs, sqrt, hypot, floor, atan2, exp, PI } = Math,
  R = Math.random;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  lerp = (a, b, t) => a + (b - a) * t,
  rr = (a, b) => a + (b - a) * R(),
  $ = (q) => document.querySelector(q),
  fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ','); // 12,345. The browser's own way takes 20 ms at its first use
// The room on the screen. Only here, and in the same words at the head of pages/phone.css, is asked whether it is a phone
//   phone.up     held upright, higher than wide      phone.low   held sideways      phone.small   one of the two
//   phone.h      the height that letters and pictures are measured by: everything is drawn for 1080. A narrow screen counts as low as its width makes it
//   phone.far    how much further away the camera stands
//   phone.size(least, most, held)   how large a page is written: 1 at 1080
const phone = {
  get up() {
    return innerWidth < innerHeight;
  },
  get low() {
    return innerHeight < 520;
  },
  get small() {
    return this.up || this.low;
  },
  get h() {
    return this.up ? min(innerHeight, (innerWidth * 1080) / 780) : innerHeight;
  },
  // how much further away the eye stands: a narrow picture shows as much round the hero
  get far() {
    return this.up ? 1.6 : 1;
  },
  size(least = 0.6, most = 1.4, held = 0.5) {
    return this.low ? held : clamp(this.h / 1080, this.up ? held : least, most);
  },
};
const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
};
const persp = (f, a, n, z) => {
  const t = 1 / Math.tan(f / 2);
  return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, (2 * z * n) / (n - z), 0]);
};
const ortho = (w, h, n, f) => new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
const norm = (v) => {
    const l = hypot(...v) || 1;
    return v.map((x) => x / l);
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const look = (e, t, u) => {
  const z = norm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]),
    x = norm(cross(u, z)),
    y = cross(z, x);
  const m = new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]);
  m.x = x;
  m.y = y;
  return m;
};
