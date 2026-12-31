// ───────── shapes (everything is turned or cut from simple blocks)
class Mesh {
  constructor() {
    this.v = [];
    this.i = [];
  }
  box(x, y, z, a, b, c, pt, m, tp = 1, tz = tp) {
    const f = [
      [0, 0, 1],
      [0, 0, -1],
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
    ];
    for (const n of f) {
      const u = n[1] ? [1, 0, 0] : [n[2] || 0, 0, -n[0]],
        w = cross(n, u),
        o = this.v.length / 8;
      for (const [s, t] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const p = [n[0] + u[0] * s + w[0] * t, n[1] + u[1] * s + w[1] * t, n[2] + u[2] * s + w[2] * t],
          k = p[1] > 0 ? tp : 1,
          l = p[1] > 0 ? tz : 1;
        this.v.push(x + p[0] * a * k, y + p[1] * b, z + p[2] * c * l, ...n, pt, m);
      }
      this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    return this;
  }
  lathe(pr, sg, pt, m, x = 0, z = 0, sx = 1, sz = 1) {
    const o = this.v.length / 8,
      n = pr.length;
    for (let j = 0; j < n; j++) {
      const a = pr[max(0, j - 1)],
        b = pr[min(n - 1, j + 1)];
      let nr = b[1] - a[1],
        ny = a[0] - b[0];
      const l = hypot(nr, ny) || 1;
      nr /= l;
      ny /= l;
      for (let k = 0; k <= sg; k++) {
        const t = (k / sg) * TAU;
        this.v.push(x + sin(t) * pr[j][0] * sx, pr[j][1], z + cos(t) * pr[j][0] * sz, sin(t) * nr, ny, cos(t) * nr, pt, m);
      }
    }
    for (let j = 0; j < n - 1; j++)
      for (let k = 0; k < sg; k++) {
        const a = o + j * (sg + 1) + k,
          b = a + 1,
          c = a + sg + 1,
          d = c + 1;
        this.i.push(a, b, d, a, d, c);
      }
    return this;
  }
  quad(a, b, c, d, m) {
    const n = norm(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]])),
      o = this.v.length / 8;
    for (const p of [a, b, c, d]) this.v.push(...p, ...n, 0, m);
    this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
    return this;
  }
  // Corners that are the same in everything become one, and those that no triangle uses go: the seam of every turned part has them twice. For the simplest soldier
  // that is 46 corners down to 31, and each corner of thousands of soldiers is moved, lit and painted anew in every picture.
  weld() {
    const known = new Map(),
      v = [];
    this.i = this.i.map((k) => {
      const c = this.v.slice(k * 8, k * 8 + 8),
        key = c.map((x) => Math.round(x * 1e5)).join();
      let n = known.get(key);
      if (n === undefined) {
        known.set(key, (n = v.length / 8));
        v.push(...c);
      }
      return n;
    });
    this.v = v;
    return this;
  }
  done(inst) {
    if (inst) this.weld(); // drawn many times
    if (this.v.length / 8 > 65536)
      oops(new Error(`a mesh with ${this.v.length / 8} corners: at most 65,536, or its triangles stretch across the whole place`), 'Mesh.done');
    const vb = gl.createBuffer(),
      ib = gl.createBuffer(),
      va = gl.createVertexArray();
    gl.bindVertexArray(va);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.v), gl.STATIC_DRAW);
    [
      [3, 0],
      [3, 12],
      [2, 24],
    ].forEach(([n, o], k) => {
      gl.enableVertexAttribArray(k);
      gl.vertexAttribPointer(k, n, gl.FLOAT, false, 32, o);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(this.i), gl.STATIC_DRAW);
    if (inst) inst.attach(3);
    gl.bindVertexArray(null);
    let at = 0;
    return {
      va,
      n: this.i.length,
      free() {
        gl.deleteBuffer(vb);
        gl.deleteBuffer(ib);
        gl.deleteVertexArray(va);
      },
      // c instances; first: which one of the list is the first (the graphics chip cannot count from there by itself)
      draw(c, first = 0) {
        gl.bindVertexArray(va);
        if (inst && first !== at) inst.attach(3, (at = first));
        c === undefined
          ? gl.drawElements(gl.TRIANGLES, this.n, gl.UNSIGNED_SHORT, 0)
          : c && gl.drawElementsInstanced(gl.TRIANGLES, this.n, gl.UNSIGNED_SHORT, 0, c);
      },
    };
  }
}
class Inst {
  constructor(max, vec, d = new Float32Array(max * vec * 4)) {
    this.d = d;
    this.max = max;
    this.k = vec * 4;
    this.vec = vec;
    this.n = 0;
    this.h = 0;
    this.w = 0;
    this.alive = 0;
    this.used = 0; // of a ring of slots: how many have ever been written
    this.b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.b);
    gl.bufferData(gl.ARRAY_BUFFER, this.d, gl.DYNAMIC_DRAW);
  }
  attach(l0, first = 0) {
    gl.bindBuffer(gl.ARRAY_BUFFER, this.b);
    for (let k = 0; k < this.vec; k++) {
      gl.enableVertexAttribArray(l0 + k);
      gl.vertexAttribPointer(l0 + k, 4, gl.FLOAT, false, this.k * 4, k * 16 + first * this.k * 4);
      gl.vertexAttribDivisor(l0 + k, 1);
    }
  }
  va(l0 = 0) {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    this.attach(l0);
    gl.bindVertexArray(null);
    return v;
  }
  send() {
    if (!this.n) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.b);
    gl.bufferData(gl.ARRAY_BUFFER, this.d, gl.DYNAMIC_DRAW, 0, this.n * this.k);
  }
  slot() {
    const o = this.h * this.k;
    this.h = (this.h + 1) % this.max;
    this.w++;
    if (this.used < this.max) this.used++;
    this.alive++;
    return o;
  }
  sendRing() {
    if (!this.w) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.b);
    const w = min(this.w, this.max),
      a = (this.h - w + this.max) % this.max,
      k = this.k;
    if (a + w <= this.max) gl.bufferSubData(gl.ARRAY_BUFFER, a * k * 4, this.d, a * k, w * k);
    else {
      gl.bufferSubData(gl.ARRAY_BUFFER, a * k * 4, this.d, a * k, (this.max - a) * k);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.d, 0, (a + w - this.max) * k);
    }
    this.w = 0;
  }
  // only those that are not older than `life` seconds; they were born one after the other (time of birth: number 3 of each)
  drawAlive(mesh, life) {
    const d = this.d,
      k = this.k,
      m = this.max;
    this.alive = min(this.alive, m);
    while (this.alive && clk - d[((this.h - this.alive + m) % m) * k + 3] > life) this.alive--;
    const a = (this.h - this.alive + m) % m,
      n = min(this.alive, m - a);
    if (n) mesh.draw(n, a);
    if (this.alive > n) mesh.draw(this.alive - n, 0);
  }
  wipe() {
    this.d.fill(-9999);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.b);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.d);
    this.h = this.w = this.used = this.alive = 0;
  }
}
const iArmy = new Inst(MAXA, 4, inMemory(Float32Array, 'inst', MAXA * 16)),
  iBig = new Inst(64, 3),
  iHero = new Inst(3, 4), // the second one: the twin of weapons/makers.js; the third: the hat when it is not on the head (look/fight.js)
  iDrag = new Inst(160, 3),
  iHead = new Inst(8, 3),
  iBlade = new Inst(16, 3),
  iBust = new Inst(9000, 2),
  iChip = new Inst(20000, 2),
  iPart = new Inst(14000, 4),
  iDec = new Inst(1500, 2),
  iLight = new Inst(700, 2),
  iGem = new Inst(2600, 1);
const emperor = (g) => {
  const m = new Mesh();
  m.lathe(
    [
      [0.5, 0],
      [0.44, 0.1],
      [0.33, 0.45],
      [0.27, 0.7],
      [0.34, 0.93],
      [0.31, 1.07],
      [0.12, 1.18],
      [0, 1.19],
    ],
    18,
    0,
    1,
    0,
    0,
    1,
    0.85,
  ).lathe(
    [
      [0.285, 0.64],
      [0.305, 0.69],
      [0.28, 0.76],
    ],
    18,
    0,
    6,
    0,
    0,
    1,
    0.87,
  );
  m.box(0, 0.34, 0.36, 0.085, 0.32, 0.02, 0, 3, 0.8).box(0, 0.93, 0.27, 0.13, 0.1, 0.03, 0, 6, 0.8).box(0, 0.93, 0.3, 0.05, 0.05, 0.02, 0, 2);
  m.lathe(
    [
      [0.09, 1.14],
      [0.145, 1.23],
      [0.15, 1.33],
      [0.11, 1.43],
      [0, 1.46],
    ],
    12,
    0,
    0,
  )
    .lathe(
      [
        [0, 0.98],
        [0.06, 1.1],
        [0.1, 1.21],
      ],
      7,
      0,
      7,
      0,
      0.09,
    )
    .lathe(
      [
        [0.135, 1.39],
        [0.15, 1.43],
        [0.14, 1.49],
        [0, 1.5],
      ],
      12,
      0,
      6,
    )
    .box(0, 1.505, 0.01, 0.215, 0.012, 0.305, 0, 6)
    .box(0, 1.53, 0.01, 0.2, 0.016, 0.285, 0, 7)
    .box(0, 1.55, 0.01, 0.05, 0.012, 0.2, 0, 3);
  for (let k = -2; k <= 2; k++)
    m.box(k * 0.075, 1.42, 0.28, 0.009, 0.08, 0.009, 0, 6)
      .box(k * 0.075, 1.34, 0.28, 0.017, 0.017, 0.017, 0, 2)
      .box(k * 0.075, 1.42, -0.26, 0.009, 0.08, 0.009, 0, 6);
  m.box(-0.058, 1.325, 0.14, 0.034, 0.017, 0.02, 0, 2).box(0.058, 1.325, 0.14, 0.034, 0.017, 0.02, 0, 2);
  for (const s of [-1, 1]) {
    const p = s < 0 ? 3 : 4;
    m.lathe(
      [
        [0.19, 0.4],
        [0.15, 0.62],
        [0.12, 0.9],
        [0.13, 1.03],
        [0, 1.1],
      ],
      10,
      p,
      1,
      s * 0.37,
      0,
    )
      .lathe(
        [
          [0.195, 0.38],
          [0.2, 0.42],
          [0.185, 0.46],
        ],
        10,
        p,
        6,
        s * 0.37,
        0,
      )
      .box(s * 0.37, 0.36, 0.02, 0.06, 0.07, 0.07, p, 0);
  }
  m.box(0.37, 0.0, 0.05, 0.045, 0.36, 0.016, 4, 6, 1).box(0.37, 0.33, 0.05, 0.11, 0.025, 0.04, 4, 6).box(0.37, -0.02, 0.05, 0.012, 0.3, 0.022, 4, 2);
  return m.done(g);
};
const mE = emperor(iBig);
Mesh.prototype.spike = function (a, b, q, pt, m) {
  const o = this.v.length / 8,
    z = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]),
    x = norm(cross(abs(z[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], z)),
    y = cross(z, x);
  for (let k = 0; k < 5; k++) {
    const t = (k / 5) * TAU,
      n = [0, 1, 2].map((i) => x[i] * cos(t) + y[i] * sin(t));
    this.v.push(a[0] + n[0] * q, a[1] + n[1] * q, a[2] + n[2] * q, ...n, pt, m);
  }
  this.v.push(...b, ...z, pt, m);
  for (let k = 0; k < 5; k++) this.i.push(o + k, o + ((k + 1) % 5), o + 5);
  return this;
};
// what stood upright lies down, its top to the front
Mesh.prototype.lie = function () {
  for (let k = 0; k < this.v.length; k += 8) for (const o of [k, k + 3]) [this.v[o + 1], this.v[o + 2]] = [-this.v[o + 2], this.v[o + 1]];
  return this;
};
// one length of the dragon: a sleeve of scales that opens towards the tail and lies over the front of the next one, a fin on its back and flames at its sides
const mD = new Mesh()
  .lathe(
    [
      [0.2, 0.78],
      [0.37, 0.42],
      [0.47, -0.1],
      [0.5, -0.5],
    ],
    10,
    0,
    10,
  )
  .lathe(
    [
      [0.5, -0.5],
      [0.44, -0.64],
      [0.2, -0.6],
    ],
    10,
    0,
    3,
  )
  .lie()
  .spike([0, 0.36, 0.2], [0, 0.98, -0.72], 0.15, 0, 6)
  .spike([0.36, 0.12, -0.1], [0.86, 0.22, -0.95], 0.13, 0, 3)
  .spike([-0.36, 0.12, -0.1], [-0.86, 0.22, -0.95], 0.13, 0, 3)
  .done(iDrag);
const ball = (y, h) => [
  [0, y - h],
  [0.7, y - h * 0.7],
  [1, y],
  [0.7, y + h * 0.7],
  [0, y + h],
];
const mDH = (() => {
    const m = new Mesh();
    m.lathe(ball(0.05, 0.36), 10, 0, 10, 0, 0, 0.42, 0.56)
      .lathe(ball(-0.02, 0.2), 10, 0, 10, 0, 0.62, 0.27, 0.46)
      .lathe(ball(-0.27, 0.08), 8, 0, 6, 0, 0.5, 0.24, 0.44)
      .lathe(ball(0.16, 0.1), 6, 0, 6, -0.13, 0.98, 0.1, 0.1)
      .lathe(ball(0.16, 0.1), 6, 0, 6, 0.13, 0.98, 0.1, 0.1);
    for (const s of [-1, 1]) {
      m.lathe(ball(0.3, 0.13), 7, 0, 2, s * 0.25, 0.3, 0.12, 0.13)
        .spike([s * 0.2, 0.3, -0.1], [s * 0.42, 0.95, -0.85], 0.085, 0, 6)
        .spike([s * 0.33, 0.65, -0.5], [s * 0.8, 0.98, -0.5], 0.055, 0, 6)
        .spike([s * 0.2, 0.02, 0.95], [s * 0.95, 0.25, 0.35], 0.035, 0, 6);
      for (let k = 0; k < 5; k++) {
        const a = 0.25 + k * 0.52;
        m.spike([s * sin(a) * 0.3, 0.05 + cos(a) * 0.28, -0.3], [s * sin(a) * 1.05, 0.05 + cos(a) * 0.95, -1.05], 0.16, 0, k & 1 ? 6 : 3);
      }
    }
    return m.done(iHead);
  })(),
  mDHold = () =>
    new Mesh()
      .box(0, 0.05, 0, 0.42, 0.36, 0.5, 0, 10, 0.75)
      .box(0, -0.04, 0.72, 0.3, 0.17, 0.34, 0, 10, 0.8)
      .box(0, -0.32, 0.55, 0.26, 0.06, 0.4, 0, 6)
      .box(0, 0.17, 0.98, 0.2, 0.08, 0.08, 0, 6)
      .box(-0.28, 0.55, -0.3, 0.05, 0.06, 0.42, 0, 6)
      .box(0.28, 0.55, -0.3, 0.05, 0.06, 0.42, 0, 6)
      .box(-0.26, 0.24, 0.45, 0.09, 0.08, 0.08, 0, 2)
      .box(0.26, 0.24, 0.45, 0.09, 0.08, 0.08, 0, 2)
      .box(0, 0.15, -0.55, 0.62, 0.5, 0.05, 0, 6, 0.6)
      .box(0, 0.1, -0.66, 0.75, 0.62, 0.04, 0, 3, 0.5)
      .done(iHead);
// the pit
let fires = [],
  statues = [],
  mW = null;
function pitMesh() {
  {
    const m = new Mesh(),
      a = HALF,
      b = HALF + 0.8,
      h = 5,
      f = 230 + HALF - 64,
      n = floor(HALF / 18);
    m.quad([-a, 0, a], [a, 0, a], [a, 0, -a], [-a, 0, -a], 0);
    m.quad([-a, 0, -a], [a, 0, -a], [b, h, -b], [-b, h, -b], 1)
      .quad([a, 0, a], [-a, 0, a], [-b, h, b], [b, h, b], 1)
      .quad([-a, 0, a], [-a, 0, -a], [-b, h, -b], [-b, h, b], 1)
      .quad([a, 0, -a], [a, 0, a], [b, h, b], [b, h, -b], 1);
    m.quad([-f, h, -b], [f, h, -b], [f, h, -f], [-f, h, -f], 4)
      .quad([-f, h, f], [f, h, f], [f, h, b], [-f, h, b], 4)
      .quad([-f, h, b], [-b, h, b], [-b, h, -b], [-f, h, -b], 4)
      .quad([b, h, b], [f, h, b], [f, h, -b], [b, h, -b], 4);
    for (let k = -n; k <= n; k++)
      for (const s of [-1, 1]) {
        m.box(k * 18 + 0, 2.5, s * (a + 0.6), 1.3, 3.1, 1.1, 0, 2, 0.86).box(s * (a + 0.6), 2.5, k * 18, 1.1, 3.1, 1.3, 0, 2, 0.86);
        if (k & 1) {
          fires.push([k * 18, 6.9, s * (a + 0.4)], [s * (a + 0.4), 6.9, k * 18]);
          for (const [x, z] of [
            [k * 18, s * (a + 0.4)],
            [s * (a + 0.4), k * 18],
          ])
            m.lathe(
              [
                [0.25, 5.6],
                [0.3, 5.9],
                [0.85, 6.4],
                [0.8, 6.45],
                [0.3, 6.2],
              ],
              9,
              0,
              3,
              x,
              z,
            );
        }
      }
    boxes.forEach((b, i) => {
      if (i === 11 && place.id === 'pit') {
        m.box(b[0], 0.35, b[1], b[2] + 1, 0.35, b[3] + 1, 0, 2, 0.98).box(b[0], 1.05, b[1], b[2], 0.45, b[3], 0, 2, 0.96);
        return;
      }
      m.box(b[0], b[4] / 2, b[1], b[2], b[4] / 2, b[3], 0, 1, b[2] > 3 ? 0.95 : 0.72, b[3] > 3 ? 0.95 : 0.72);
    });
    for (const p of pillars) {
      m.lathe(
        [
          [1.7, 0],
          [1.7, 0.35],
          [1.25, 0.5],
          [1.0, 0.8],
          [0.92, 4.2],
          [1.2, 4.6],
          [1.35, 5],
          [0, 5.02],
        ],
        8,
        0,
        2,
        p[0],
        p[1],
      );
      m.lathe(
        [
          [0.3, 5],
          [0.35, 5.3],
          [1.0, 5.9],
          [0.95, 5.98],
          [0.4, 5.7],
        ],
        10,
        0,
        3,
        p[0],
        p[1],
      );
      fires.push([p[0], 6.3, p[1], 1]);
    }
    for (let k = -2; k <= 2; k++) statues.push([k * 24, -a - 9, 0, 1], [-a - 11, k * 24 - 6, 1, 0], [a + 11, k * 24 - 6, -1, 0]);
    return m.done();
  }
}
on('place', (p) => {
  fires = [];
  statues = [];
  if (mW) mW.free();
  mW = (p.mesh || pitMesh)();
});
// scarf of the hero
const SC = 11,
  scarf = Array.from({ length: SC }, () => [0, 2, 0]),
  scD = new Float32Array(SC * 2 * 8),
  scB = gl.createBuffer(),
  scV = gl.createVertexArray();
gl.bindVertexArray(scV);
gl.bindBuffer(gl.ARRAY_BUFFER, scB);
gl.bufferData(gl.ARRAY_BUFFER, scD.byteLength, gl.DYNAMIC_DRAW);
[
  [3, 0],
  [3, 12],
  [2, 24],
].forEach(([n, o], k) => {
  gl.enableVertexAttribArray(k);
  gl.vertexAttribPointer(k, n, gl.FLOAT, false, 32, o);
});
gl.bindVertexArray(null);
const vOcc = (() => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    iArmy.attach(3);
    for (let k = 3; k < 7; k++) gl.vertexAttribDivisor(k, 0);
    gl.bindVertexArray(null);
    return v;
  })(),
  vGem = (() => {
    const v = iGem.va();
    gl.bindVertexArray(v);
    gl.vertexAttribDivisor(0, 0);
    gl.bindVertexArray(null);
    return v;
  })(),
  vPart = iPart.va(),
  vDec = iDec.va(),
  vLight = iLight.va(),
  vNone = gl.createVertexArray();
