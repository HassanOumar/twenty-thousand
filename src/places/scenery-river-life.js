// ───────── life on the land of the Silver River: cranes that stand on the banks and fly up when somebody comes, reeds that bow in the wind
// Only a picture: nothing here changes the fight.
const birds = { all: [], spots: [], v: new Float32Array(20 * 34 * 30), n: 0, va: null, vb: null };
// good places: flat bank right at the silver, far from hills and from where the night begins
function craneSpots() {
  const o = [];
  for (const s of silver.streams)
    for (let k = 5; k + 5 < s.pts.length; k += 4)
      for (const g of [-1, 1]) {
        const [x0, z0] = s.pts[k],
          [x1, z1] = s.pts[k + 1],
          l = hypot(x1 - x0, z1 - z0),
          off = g * (s.w + 1.6),
          x = x0 - ((z1 - z0) / l) * off,
          z = z0 + ((x1 - x0) / l) * off,
          d = silver.at(x, z);
        if (d > -0.4 || d < -2.6 || max(abs(x), abs(z)) > HALF - 6 || hypot(x, z - 8) < 18) continue;
        if (silver.bridges.some((b) => hypot(b.x - x, b.z - z) < b.l + 4) || pillars.some((p) => hypot(p[0] - x, p[1] - z) < p[2] + 1.5)) continue;
        o.push([x, z, atan2(x0 - x, z0 - z)]);
      }
  return o;
}
function settleCranes() {
  birds.spots = craneSpots();
  birds.all = [];
  const l = birds.spots;
  for (let g = 0; g < 6 && l.length; g++) {
    const [x, z, a] = l[floor(((g + 0.5) / 6) * l.length)];
    for (let k = 0; k < 3; k++)
      birds.all.push({ x: x + rr(-1.6, 1.6), z: z + rr(-1.6, 1.6), y: 0, a: a + rr(-1, 1), g, fly: 0, t: R() * 9, sd: R(), hop: 0 });
  }
}
on('place', (p) => p.id === 'river' && settleCranes());
onArrive(() => place.id === 'river' && settleCranes());
function startle(x, z, r) {
  for (const b of birds.all) if (!b.fly && hypot(b.x - x, b.z - z) < r) b.hop ||= 0.05 + R() * 0.5;
}
on('blast', (b) => place.id === 'river' && startle(b.x, b.z, b.r + 13));
on('step', (dt) => {
  if (place.id !== 'river') return;
  const groups = {};
  for (const b of birds.all) {
    b.t += dt;
    if (!b.fly) {
      if (tick % 12 === 0 && (hypot(hero.x - b.x, hero.z - b.z) < 9 || silver.at(b.x, b.z) > 0.2)) b.hop ||= 0.05 + R() * 0.4;
      if (tick % 24 === 7 && !b.hop) {
        const c = clampCell(b.x, b.z);
        for (let k = start[c], e = start[c + 1]; k < e; k++) if (st[order[k]] === 1) b.hop ||= 0.05;
      }
      if (b.hop && (b.hop -= dt) <= 0) {
        // the whole group flies to the same new place, far from the hero
        const t = (groups[b.g] ||= birds.spots
          .map((s) => [s, abs(hypot(s[0] - hero.x, s[1] - hero.z) - 45) + hypot(s[0] - b.x, s[1] - b.z) * 0.2 + R() * 20])
          .sort((p, q) => p[1] - q[1])[0]?.[0]);
        b.hop = 0;
        if (!t) continue;
        Object.assign(b, { fly: 0.01, to: [t[0] + rr(-2, 2), t[1] + rr(-2, 2)], v: 2 });
      }
      continue;
    }
    b.fly += dt;
    const dx = b.to[0] - b.x,
      dz = b.to[1] - b.z,
      l = hypot(dx, dz),
      turn = atan2(dx, dz) + (l > 14 ? 0.5 * sin(b.fly * 0.7 + b.sd * 6) : 0) - b.a,
      high = min(7 + b.sd * 2.5, b.fly * 3.4, l * 0.42);
    b.a += atan2(sin(turn), cos(turn)) * min(1, dt * 1.7);
    b.v += (min(8.5, 2 + l * 0.6) - b.v) * min(1, dt * 1.5);
    b.x += sin(b.a) * b.v * dt;
    b.z += cos(b.a) * b.v * dt;
    b.y += (high - b.y) * min(1, dt * 3);
    if (l < 0.6 || (l < 2.4 && b.fly > 25)) Object.assign(b, { fly: 0, y: 0, hop: 0 });
  }
});
// a crane in 30 triangles, new in every picture: wings beat, the neck looks about
function drawCranes(vp) {
  const v = birds.v;
  let n = 0;
  for (const b of birds.all) {
    if (!ballSeen(vp, b.x, b.y + 1, b.z, 2)) continue;
    const c = cos(b.a),
      s = sin(b.a),
      up = b.fly > 0,
      flap = up ? sin(b.t * (b.y < 5 && b.fly < 3 ? 13 : 7.5)) : 0,
      K = 1.25,
      base = b.y + (up ? 0.6 : 0),
      look = up ? 0 : 0.5 * sin(b.t * 0.6 + b.sd * 9),
      dip = up ? 0 : max(0, sin(b.t * 0.37 + b.sd * 20) - 0.75) * 4,
      put = (p, nx, ny, nz, sd) => {
        const x = p[0] * K,
          z = p[2] * K;
        v.set([b.x + x * c + z * s, base + p[1] * K, b.z - x * s + z * c, nx * c + nz * s, ny, nz * c - nx * s, 0, 0, R_BIRD, sd], n * 10);
        n++;
      },
      tri = (p, q, r, sd) => {
        const m = norm(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], [r[0] - p[0], r[1] - p[1], r[2] - p[2]]));
        if (m[1] < 0) for (let k = 0; k < 3; k++) m[k] *= -1;
        for (const e of [p, q, r]) put(e, ...m, sd);
      },
      four = (p, q, r, t, sd) => (tri(p, q, r, sd), tri(p, r, t, sd));
    const h = up ? 0 : 0.62; // on its legs
    for (const g of [-1, 1]) {
      four([0, h + 0.22, 0.42], [g * 0.17, h + 0.08, 0.05], [0, h + 0.2, -0.5], [0, h + 0.3, -0.05], 0.2); // the back
      four([0, h - 0.06, 0.2], [g * 0.17, h + 0.08, 0.05], [0, h + 0.2, -0.5], [0, h - 0.02, -0.2], 0.3);
      if (up) {
        const w = flap * 0.55,
          tip = [g * 1.25, 0.2 + w * 1.6, -0.12];
        four([g * 0.1, 0.24, 0.24], [g * 0.65, 0.24 + w * 0.6, 0.26], [g * 0.6, 0.22 + w * 0.6, -0.22], [g * 0.08, 0.2, -0.25], 0.1);
        four([g * 0.65, 0.24 + w * 0.6, 0.26], tip, [g * 1.1, 0.18 + w * 1.4, -0.3], [g * 0.6, 0.22 + w * 0.6, -0.22], 0.6);
        tri([g * 0.05, 0.12, -0.4], [g * 0.09, 0.12, -0.4], [g * 0.07, 0.1, -1.15], 0.6); // legs trail behind
      } else {
        tri([g * 0.16, h + 0.16, 0.2], [g * 0.17, h + 0.02, -0.5], [0, h + 0.24, -0.6], 0.6); // folded wings end black
        tri([g * 0.06, h, 0], [g * 0.1, h, 0], [g * 0.08, 0, 0.02 + g * 0.06], 0.6);
      }
    }
    // neck and head
    const e = up ? [0, 0.3, 1.0] : [look * 0.3, h + 0.85 - dip * 0.75, 0.55 + dip * 0.35],
      m = up ? [0, 0.24, 0.7] : [look * 0.1, h + 0.45 - dip * 0.2, 0.62];
    four([-0.07, h + 0.16, 0.36], [0.07, h + 0.16, 0.36], [m[0] + 0.045, m[1], m[2]], [m[0] - 0.045, m[1], m[2]], 0.6);
    four([m[0] - 0.045, m[1], m[2]], [m[0] + 0.045, m[1], m[2]], [e[0] + 0.05, e[1], e[2]], [e[0] - 0.05, e[1], e[2]], 0.6);
    four(
      [e[0] - 0.08, e[1], e[2] - 0.07],
      [e[0] + 0.08, e[1], e[2] - 0.07],
      [e[0] + 0.07, e[1] + 0.07, e[2] + 0.1],
      [e[0] - 0.07, e[1] + 0.07, e[2] + 0.1],
      0.2,
    );
    tri(
      [e[0] - 0.035, e[1] + 0.02, e[2] + 0.1],
      [e[0] + 0.035, e[1] + 0.02, e[2] + 0.1],
      [e[0] + look * 0.1, e[1] - 0.05 - dip * 0.1, e[2] + 0.42],
      0.9,
    );
  }
  if (!n) return;
  if (!birds.va) {
    birds.va = gl.createVertexArray();
    birds.vb = gl.createBuffer();
    gl.bindVertexArray(birds.va);
    gl.bindBuffer(gl.ARRAY_BUFFER, birds.vb);
    gl.bufferData(gl.ARRAY_BUFFER, v.byteLength, gl.DYNAMIC_DRAW);
    for (const [k, m, o] of [
      [0, 3, 0],
      [1, 3, 12],
      [2, 4, 24],
    ]) {
      // prettier-ignore
      gl.enableVertexAttribArray(k);
      gl.vertexAttribPointer(k, m, gl.FLOAT, false, 40, o);
    }
  }
  gl.bindVertexArray(birds.va);
  gl.bindBuffer(gl.ARRAY_BUFFER, birds.vb);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, v.subarray(0, n * 10));
  gl.drawArrays(gl.TRIANGLES, 0, n);
}
// Reeds in clumps along the banks: blades with a brown head. They are part of the scenery; the shader lets them bow (R_REED)
function reeds(s) {
  const q = s.rnd;
  for (const [x, z] of craneSpots()) {
    if (q() < 0.45) continue;
    s.begin();
    riverInk(s, R_REED, null);
    for (let k = 0, n = 26 + ((q() * 18) | 0); k < n; k++) {
      const X = x + (q() - 0.5) * 3.4,
        Z = z + (q() - 0.5) * 3.4,
        d = silver.at(X, Z);
      if (d < -1.6 || d > 1.3) continue;
      const a = q() * TAU,
        h = 1.2 + q() * 1.1,
        lean = 0.5 * q(),
        w = 0.075;
      s.seed = min(0.98, q());
      const top = [X + cos(a) * lean, h, Z + sin(a) * lean],
        i = [s.vert(X - w, -0.1, Z, 0, 0.8, 0.6, 0, 0), s.vert(X + w, -0.1, Z, 0, 0.8, 0.6, 1, 0), s.vert(top[0] + w * 0.4, h, top[2], 0, 0.8, 0.6, 1, 1), s.vert(top[0] - w * 0.4, h, top[2], 0, 0.8, 0.6, 0, 1)]; // prettier-ignore
      s.o.i.push(i[0], i[1], i[2], i[0], i[2], i[3]);
      if (s.seed > 0.7) {
        const j = [s.vert(top[0] - 0.05, h - 0.02, top[2], 0, 0.6, 0.8, 0, 0.9), s.vert(top[0] + 0.05, h - 0.02, top[2], 0, 0.6, 0.8, 1, 0.9), s.vert(top[0] + 0.045, h + 0.26, top[2], 0, 0.6, 0.8, 1, 1), s.vert(top[0] - 0.045, h + 0.26, top[2], 0, 0.6, 0.8, 0, 1)]; // prettier-ignore
        s.o.i.push(j[0], j[1], j[2], j[0], j[2], j[3]);
      }
    }
  }
}
// Lotus in the quiet water by the banks: flat leaves with a golden rim, here and there a flower (R_LOTUS)
function lotus(s) {
  const q = s.rnd;
  craneSpots().forEach(([x, z, a], j) => {
    if (j % 3 !== 1) return;
    s.begin();
    const X = x + sin(a) * 3.1,
      Z = z + cos(a) * 3.1;
    for (let k = 0; k < 7; k++) {
      const u = X + (q() - 0.5) * 4.6 * abs(cos(a)) + (q() - 0.5) * 1.6,
        v = Z + (q() - 0.5) * 4.6 * abs(sin(a)) + (q() - 0.5) * 1.6,
        d = silver.at(u, v),
        w = 0.42 + 0.34 * q(),
        t0 = q() * TAU;
      if (d < 0.7 || d > 4) continue;
      riverInk(s, R_LOTUS, min(0.98, q()));
      const c = s.vert(u, 0.05, v, 0, 1, 0, 0, 0),
        rim = [];
      // a leaf is not closed: the slit shows where its stalk is
      for (let i = 0; i <= 12; i++) {
        const t = t0 + (i / 12) * (TAU - 0.5);
        rim.push(s.vert(u + sin(t) * w, 0.09, v + cos(t) * w, sin(t) * 0.5, 0.86, cos(t) * 0.5, 1, 0));
      }
      for (let i = 0; i < 12; i++) s.o.i.push(c, rim[i], rim[i + 1]);
      if (k > 1) continue;
      for (const [n, r, h] of [
        [8, 0.46, 0.22],
        [6, 0.3, 0.42],
      ])
        // prettier-ignore
        for (let i = 0; i < n; i++) {
          const t = t0 + ((i + n * 0.1) / n) * TAU,
            g = 0.32,
            o = s.vert(u, 0.12, v, 0, 1, 0, 0, 1),
            l = s.vert(u + sin(t - g) * r * 0.62, 0.12 + h * 0.5, v + cos(t - g) * r * 0.62, sin(t), 0.7, cos(t), 0.5, 1),
            m = s.vert(u + sin(t + g) * r * 0.62, 0.12 + h * 0.5, v + cos(t + g) * r * 0.62, sin(t), 0.7, cos(t), 0.5, 1),
            e = s.vert(u + sin(t) * r, 0.12 + h, v + cos(t) * r, sin(t), 0.7, cos(t), 1, 1);
          s.o.i.push(o, l, e, o, e, m);
        }
    }
  });
}
