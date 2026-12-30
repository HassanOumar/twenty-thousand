// ───────── a builder of painted things for the places. Every point has: place (3), normal (3), and four numbers for the brush:
//   u, v = metres along and up the surface,  material,  seed (0 to 1, or the number of a house)
// Things are put together in their own small room: s.at(x, y, z, yaw, () => { … }) moves and turns everything built inside.
// done() sorts everything into tiles of the ground, so that only what the camera sees is sent to the graphics chip.
class Scenery {
  constructor() {
    this.objects = []; // [{ v: [], i: [], x, z }]
    this.t = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; // where the current room is: three rows of a matrix
    this.mat = 0;
    this.seed = 0;
    this.rnd = (() => {
      let s = 77;
      return () => (s = (s * 16807) % 2147483647) / 2147483647;
    })();
    this.begin();
  }
  // a new object: it stays in one piece
  begin() {
    if (this.o?.i.length) this.objects.push(this.o);
    this.o = { v: [], i: [] };
    return this;
  }
  at(x, y, z, yaw, f, tilt = 0, roll = 0, size = 1) {
    const o = this.t,
      [c, s, ct, st, cr, sr] = [cos(yaw), sin(yaw), cos(tilt), sin(tilt), cos(roll), sin(roll)],
      // roll about z, tilt about x, then yaw about y
      m = [c * cr + s * st * sr, -c * sr + s * st * cr, s * ct, ct * sr, ct * cr, -st, -s * cr + c * st * sr, s * sr + c * st * cr, c * ct].map((q) => q * size); // prettier-ignore
    const n = [];
    for (let r = 0; r < 3; r++) {
      const [a, b, d, e] = o.slice(r * 4, r * 4 + 4);
      n.push(a * m[0] + b * m[3] + d * m[6], a * m[1] + b * m[4] + d * m[7], a * m[2] + b * m[5] + d * m[8], a * x + b * y + d * z + e);
    }
    this.t = n;
    f(this);
    this.t = o;
    return this;
  }
  vert(x, y, z, nx, ny, nz, u, v) {
    const t = this.t,
      a = t[0] * nx + t[1] * ny + t[2] * nz,
      b = t[4] * nx + t[5] * ny + t[6] * nz,
      c = t[8] * nx + t[9] * ny + t[10] * nz,
      l = hypot(a, b, c) || 1;
    this.o.v.push(t[0] * x + t[1] * y + t[2] * z + t[3], t[4] * x + t[5] * y + t[6] * z + t[7], t[8] * x + t[9] * y + t[10] * z + t[11]);
    this.o.v.push(a / l, b / l, c / l, u, v, this.mat, this.seed);
    return this.o.v.length / 10 - 1;
  }
  // four corners, counterclockwise as seen from outside
  quad(a, b, c, d, u0 = 0, v0 = 0) {
    const n = norm(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]])),
      w = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      h = hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]),
      k = [a, b, c, d].map((p, i) => this.vert(...p, ...n, u0 + (i === 1 || i === 2 ? w : 0), v0 + (i > 1 ? h : 0)));
    this.o.i.push(k[0], k[1], k[2], k[0], k[2], k[3]);
    return this;
  }
  tri(a, b, c) {
    const n = norm(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]));
    this.o.i.push(this.vert(...a, ...n, a[0] + a[2], a[1]), this.vert(...b, ...n, b[0] + b[2], b[1]), this.vert(...c, ...n, c[0] + c[2], c[1]));
    return this;
  }
  // middle, half sizes; the top may be smaller (tx, tz)
  box(x, y, z, a, b, c, tx = 1, tz = tx) {
    const p = (i, j, k) => [x + i * a * (j > 0 ? tx : 1), y + j * b, z + k * c * (j > 0 ? tz : 1)];
    this.quad(p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1));
    this.quad(p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1));
    this.quad(p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1));
    this.quad(p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1));
    this.quad(p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1));
    return this;
  }
  // a turned shape: profile [[radius, height], …] from below to above; `wave(angle)` may bend the radius
  lathe(pr, n = 10, wave = null, sx = 1, sz = 1) {
    const rows = pr.map(([r, y], j) => {
      const a = pr[max(0, j - 1)],
        b = pr[min(pr.length - 1, j + 1)],
        l = hypot(b[1] - a[1], a[0] - b[0]) || 1,
        nr = (b[1] - a[1]) / l,
        ny = (a[0] - b[0]) / l,
        o = [];
      for (let k = 0; k <= n; k++) {
        const t = (k / n) * TAU,
          q = wave ? wave(t) : 1;
        o.push(this.vert(sin(t) * r * q * sx, y, cos(t) * r * q * sz, sin(t) * nr, ny, cos(t) * nr, t * max(0.3, pr[0][0]), y));
      }
      return o;
    });
    for (let j = 0; j + 1 < rows.length; j++)
      for (let k = 0; k < n; k++) this.o.i.push(rows[j][k], rows[j][k + 1], rows[j + 1][k + 1], rows[j][k], rows[j + 1][k + 1], rows[j + 1][k]);
    return this;
  }
  // a round beam from a to b
  beam(a, b, r, r2 = r, n = 5) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      l = hypot(...d);
    return this.at(...a, atan2(d[0], d[2]), () => this.at(0, 0, 0, 0, () => this.lathe([[r, 0], [r2, l], [0, l]], n), Math.acos(clamp(d[1] / l, -1, 1)))); // prettier-ignore
  }
  // a height over a circle: h(x, z) in metres, x and z from -r to r. u = angle, v = mark(x, z), the height if left out
  dome(r, h, n = 24, rings = 7, bend = null, mark = h) {
    const rows = [];
    for (let j = 0; j <= rings; j++) {
      const o = [],
        t = j / rings;
      for (let k = 0; k <= n; k++) {
        const a = (k / n) * TAU,
          q = r * t * (bend ? bend(a) : 1),
          x = sin(a) * q,
          z = cos(a) * q,
          e = 0.12 * r,
          gx = (h(x + e, z) - h(x - e, z)) / (2 * e),
          gz = (h(x, z + e) - h(x, z - e)) / (2 * e),
          l = hypot(gx, 1, gz);
        o.push(this.vert(x, h(x, z), z, -gx / l, 1 / l, -gz / l, a, mark(x, z)));
      }
      rows.push(o);
    }
    for (let j = 0; j < rings; j++)
      for (let k = 0; k < n; k++) this.o.i.push(rows[j][k], rows[j + 1][k], rows[j + 1][k + 1], rows[j][k], rows[j + 1][k + 1], rows[j][k + 1]);
    return this;
  }
  done(tile = 32) {
    this.begin();
    const tiles = new Map();
    for (const o of this.objects) {
      const n = o.v.length / 10;
      let x = 0,
        z = 0;
      for (let k = 0; k < n; k++) {
        x += o.v[k * 10] / n;
        z += o.v[k * 10 + 2] / n;
      }
      let id = floor(x / tile) + ':' + floor(z / tile);
      while (tiles.has(id) && tiles.get(id).n + n > 65000) id += '+'; // numbers of points must fit into 16 bits
      if (!tiles.has(id)) tiles.set(id, { n: 0, l: [] });
      const t = tiles.get(id);
      t.l.push(o);
      t.n += n;
    }
    const parts = [...tiles.values()].map((t) => {
      const v = new Float32Array(t.n * 10),
        i = new Uint16Array(t.l.reduce((s, o) => s + o.i.length, 0));
      let a = 0,
        b = 0;
      for (const o of t.l) {
        v.set(o.v, a * 10);
        for (let k = 0; k < o.i.length; k++) i[b + k] = o.i[k] + a;
        a += o.v.length / 10;
        b += o.i.length;
      }
      return new SceneryPart(v, i);
    });
    return new SceneryModel(parts);
  }
}
class SceneryPart {
  constructor(v, i) {
    let lo = [1e9, 1e9, 1e9],
      hi = [-1e9, -1e9, -1e9];
    for (let k = 0; k < v.length; k += 10)
      for (let q = 0; q < 3; q++) {
        lo[q] = min(lo[q], v[k + q]);
        hi[q] = max(hi[q], v[k + q]);
      }
    this.c = lo.map((q, k) => (q + hi[k]) / 2);
    this.r = hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2;
    this.n = i.length;
    this.vb = gl.createBuffer();
    this.ib = gl.createBuffer();
    this.va = gl.createVertexArray();
    gl.bindVertexArray(this.va);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    for (const [k, n, o] of [
      [0, 3, 0],
      [1, 3, 12],
      [2, 4, 24],
    ]) {
      // prettier-ignore
      gl.enableVertexAttribArray(k);
      gl.vertexAttribPointer(k, n, gl.FLOAT, false, 40, o);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
  }
}
class SceneryModel {
  constructor(parts) {
    this.parts = parts;
  }
  // m = the view; x, z = where the model stands, if it is moved by the shader. Without m everything is drawn
  draw(m, x = 0, z = 0) {
    for (const p of this.parts) {
      if (m && !ballSeen(m, p.c[0] + x, p.c[1], p.c[2] + z, p.r)) continue;
      gl.bindVertexArray(p.va);
      gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0);
    }
  }
  free() {
    for (const p of this.parts) {
      gl.deleteBuffer(p.vb);
      gl.deleteBuffer(p.ib);
      gl.deleteVertexArray(p.va);
    }
  }
}
// is a ball at least partly in the picture? The rows of the matrix are the four sides of the view
function ballSeen(m, x, y, z, r) {
  for (let k = 0; k < 4; k++) {
    const s = k & 1 ? -1 : 1,
      q = k >> 1,
      a = m[3] + s * m[q],
      b = m[7] + s * m[4 + q],
      c = m[11] + s * m[8 + q],
      d = m[15] + s * m[12 + q];
    if (a * x + b * y + c * z + d < -r * hypot(a, b, c)) return false;
  }
  return true;
}
