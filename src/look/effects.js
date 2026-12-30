// ───────── effects that live on the graphics chip
function part(x, y, z, a, b, c, life, size, type, drag, grav, r, g, bl, al) {
  const o = iPart.slot(),
    d = iPart.d;
  d[o] = x;
  d[o + 1] = y;
  d[o + 2] = z;
  d[o + 3] = clk;
  d[o + 4] = a;
  d[o + 5] = b;
  d[o + 6] = c;
  d[o + 7] = life;
  d[o + 8] = r;
  d[o + 9] = g;
  d[o + 10] = bl;
  d[o + 11] = size;
  d[o + 12] = type;
  d[o + 13] = drag;
  d[o + 14] = grav;
  d[o + 15] = al === undefined ? R() : al;
}
function puff(x, y, z, a, b, c, size, life, r, g, bl, al) {
  part(x, y, z, a, b, c, life, size, 1, 1.2, -0.5, r, g, bl, al * rr(0.8, 1.2));
}
// smoke that keeps its colour (puff is always dust and ink)
function dyePuff(x, y, z, a, b, c, size, life, col, al) {
  part(x, y, z, a, b, c, life, size, 8, 1.2, -0.5, col[0], col[1], col[2], al * rr(0.8, 1.2));
}
function glowPuff(x, y, z, s, c, life) {
  part(x, y, z, 0, 0, 0, life, s, 2, 0, 0, c[0] * c[0] * 2.6 + 0.1, c[1] * c[1] * 2.6 + 0.06, c[2] * c[2] * 2.6 + 0.04);
}
// a circle that runs outwards: mine is gold, a giant's blow throws up dust. Never another colour
function ring3(x, z, r, life, c, k) {
  c = c[0] === 1 && c[1] < 0.5 ? [0.42, 0.36, 0.32] : PIG.gold;
  part(x, 1.3, z, 0, 0, 0, life, r, 3, 0, 0, c[0] * 5 * k, c[1] * 5 * k, c[2] * 5 * k);
}
function spark(x, y, z, n, s, c, r) {
  for (let k = 0; k < n; k++) {
    const a = R() * TAU,
      u = rr(-0.1, 1),
      q = sqrt(max(0, 1 - u * u)),
      v = s * rr(0.55, 1.1),
      w = R() < 0.25 ? 1.6 : 0;
    part(
      x,
      y,
      z,
      cos(a) * q * v,
      u * v * 0.85 + 2,
      sin(a) * q * v,
      rr(0.5, 1.15),
      rr(0.055, 0.09) * max(1, cam.D / 46),
      0,
      2.4,
      9,
      c[0] * c[0] * 8 + w,
      c[1] * c[1] * 8 + w,
      c[2] * c[2] * 8 + w,
    );
  }
}
function bust(x, y, z, a, b, c, s, sd) {
  const o = iBust.slot(),
    d = iBust.d;
  d[o] = x;
  d[o + 1] = y;
  d[o + 2] = z;
  d[o + 3] = clk;
  d[o + 4] = a;
  d[o + 5] = b;
  d[o + 6] = c;
  d[o + 7] = floor(s * 16) + min(0.98, sd);
}
function chip(x, y, z, a, b, c, s, sd) {
  const o = iChip.slot(),
    d = iChip.d;
  d[o] = x;
  d[o + 1] = y;
  d[o + 2] = z;
  d[o + 3] = clk;
  d[o + 4] = a;
  d[o + 5] = b;
  d[o + 6] = c;
  d[o + 7] = floor(s * 16) + min(0.98, sd);
}
function decal(x, z, r, a, b, c) {
  if (iDec.n >= iDec.max) return;
  const o = iDec.n++ * 8,
    d = iDec.d;
  d[o] = x;
  d[o + 1] = z;
  d[o + 2] = r * 1.35;
  d[o + 3] = 0;
  d[o + 4] = a;
  d[o + 5] = b;
  d[o + 6] = c;
  d[o + 7] = R();
}
function flash(x, z, r, c, k, life) {
  if (glow.length < 56)
    glow.push({ x, z, R: r > 30 ? r : min(r, 15), H: 3.4, c: [c[0] * k + k * 0.12, c[1] * k + k * 0.1, c[2] * k + k * 0.06], t: 0, life });
}
function light(x, z, r, h, a, b, c, s) {
  if (iLight.n >= iLight.max) return;
  const o = iLight.n++ * 8,
    d = iLight.d;
  d[o] = x;
  d[o + 1] = z;
  d[o + 2] = r;
  d[o + 3] = h;
  d[o + 4] = a;
  d[o + 5] = b;
  d[o + 6] = c;
  d[o + 7] = s;
}
function clearFx() {
  iBust.wipe();
  iChip.wipe();
  iPart.wipe();
  iDec.n = 0;
  wipeDec = true;
}
let wipeDec = true;
// Red on the ground is a danger and nothing else (docs/READING.md): what a red or a rose blast throws down is flame and plum
const onGround = (c) => (c === 'vermilion' ? [1, 0.52, 0.1] : c === 'rose' ? [0.6, 0.36, 0.66] : pigment(c));
// A burnt mark on the paper: scorched ink with a little gold. pure = true: the pigment itself soaks in (only for scenes, not in the battle).
// The painting of a night (story/painting.js) gets the pigment in both cases
function stain(x, z, r, c, k, pure) {
  if (iDec.n >= iDec.max) return;
  const o = iDec.n++ * 8,
    d = iDec.d,
    g = pigment(c);
  d[o] = x;
  d[o + 1] = z;
  d[o + 2] = r * 1.35;
  d[o + 3] = pure ? k : 2 + min(k, 1);
  d[o + 4] = g[0];
  d[o + 5] = g[1];
  d[o + 6] = g[2];
  d[o + 7] = R();
}
