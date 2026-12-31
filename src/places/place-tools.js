// ───────── tools for the places of the last three nights (places/place-*.js)
// red signs on the ground: warnRing() and warnLane() in giants/bodies.js
// "draw round this": call it in every picture
const drawRound = (x, z, r) => typeof ringSign === 'function' && ringSign(x, z, r);
// A blow of the place against the hero in the direction (x, z): it costs dmg and throws him so many metres (shoveHero: weapons/weight.js; docs/FIGHT.md, 2).
// It asks by itself whether he dashed right through. True if it hit him.
function placeBlow(x, z, metres, by, dmg) {
  if (typeof shoveHero === 'function') return shoveHero(x, z, metres, metres > 5 ? 0.45 : 0.25, by, dmg);
  if (hero.dash > 0) return false;
  hitHero(dmg, by);
  return true;
}
const inPlace = (id) => place && place.id === id;
// sleeping soldiers in blocks of 14 x 14, always in the same fields of 10.4 x 10.6 m. keep(x, z) says how full the block with this middle is:
// 0 nobody, 1 all; clear(x, z) if somebody may stand there. They wake from the start outwards.
function sleepers(keep, clear = () => true, room = 14) {
  const o = [],
    [sx, sz] = place.start,
    e = HALF - 2;
  for (let bz = -e; bz < e; bz += 10.6)
    for (let bx = -e; bx < e; bx += 10.4) {
      const full = keep(bx + 4.6, bz + 4.7);
      if (!full) continue;
      const key = hypot(bx - sx + 5, bz - sz + 3) * 0.62 + R() * 20,
        n = Math.round(14 * full);
      for (let r = 0; r < n; r++)
        for (let f = 0; f < 14; f++) {
          const x = bx + f * 0.655 + 0.3,
            z = bz + r * 0.68 + 0.3;
          if (abs(x) > e + 0.6 || abs(z) > e + 0.6 || hypot(x - sx, z - sz) < room) continue;
          const c = solid[clampCell(x, z)];
          if (c === 1 || c === 2 || !openGround(x, z, 0.7) || !clear(x, z)) continue; // 3 is water: they may sleep under it
          o.push([x, z, key + r * 0.06 + hypot(x - sx, z - sz) * 0.25, (f === 0 || f === 13) && r % 7 === 3 ? 1 : 0]);
        }
    }
  return o.sort((a, b) => a[2] - b[2]);
}
// no box and no pillar nearer than `gap`
function openGround(x, z, gap) {
  for (const b of place.boxes) if (abs(x - b[0]) < b[2] + gap && abs(z - b[1]) < b[3] + gap) return false;
  for (const p of place.pillars) if ((x - p[0]) ** 2 + (z - p[1]) ** 2 < (p[2] + gap) ** 2) return false;
  return true;
}
// A smooth line through points, as a list of [x, z, direction x, direction z, metres from the start], one entry about every `step` metres
function curveOf(pts, step) {
  const o = [];
  let len = 0,
    lx = pts[0][0],
    lz = pts[0][1];
  for (let k = 0; k < pts.length - 1; k++) {
    const a = pts[max(0, k - 1)],
      b = pts[k],
      c = pts[k + 1],
      d = pts[min(pts.length - 1, k + 2)],
      n = Math.ceil(hypot(c[0] - b[0], c[1] - b[1]) / step);
    for (let j = 0; j < n; j++) {
      const t = j / n,
        f = (q) =>
          0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t),
        x = f(0),
        z = f(1);
      len += hypot(x - lx, z - lz);
      o.push([x, z, 0, 0, len]);
      lx = x;
      lz = z;
    }
  }
  o.forEach((p, k) => {
    const a = o[max(0, k - 1)],
      b = o[min(o.length - 1, k + 1)],
      l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
    p[2] = (b[0] - a[0]) / l;
    p[3] = (b[1] - a[1]) / l;
  });
  return o;
}
// draws f(m) into the mesh at its own origin, then turns, stretches and moves it to where it belongs
function putAt(m, x, y, z, yaw, f, s = 1) {
  const from = m.v.length,
    c = cos(yaw),
    q = sin(yaw);
  f(m);
  for (let k = from; k < m.v.length; k += 8) {
    const v = m.v,
      a = v[k],
      b = v[k + 2],
      n = v[k + 3],
      e = v[k + 5];
    v[k] = x + (a * c + b * q) * s;
    v[k + 1] = y + v[k + 1] * s;
    v[k + 2] = z + (b * c - a * q) * s;
    v[k + 3] = n * c + e * q;
    v[k + 5] = e * c - n * q;
  }
  return m;
}
// several meshes that are drawn as one (an index buffer reaches only 65,535 corners)
const together = (l) => ({ draw: () => l.forEach((m) => m.draw()), free: () => l.forEach((m) => m.free()) });
// A small map of the place, four numbers (0 to 255) per square metre, that the shaders can read. send() after changes.
function groundMap(unit) {
  let t = null,
    n = 0;
  return {
    d: new Uint8Array(4),
    size() {
      if (this.d.length !== CC * 4) this.d = new Uint8Array(CC * 4);
      this.d.fill(0);
    },
    // same: nothing has changed since the last time, only bind it
    send(same) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      if (same && n === GW) return gl.bindTexture(gl.TEXTURE_2D, t);
      if (n !== GW) {
        if (t) gl.deleteTexture(t);
        t = tex(GW, GW, gl.RGBA8, gl.LINEAR);
        n = GW;
      }
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GW, GW, gl.RGBA, gl.UNSIGNED_BYTE, this.d);
    },
  };
}
// four corners with the side they are seen from
function face(m, a, b, c, d, n, mat) {
  const q = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
  return dot(q, n) < 0 ? m.quad(d, c, b, a, mat) : m.quad(a, b, c, d, mat);
}
// a bent sheet: at(u, v) gives the points for u, v = 0 to 1, seen from above (or from `side`)
function sheetOf(m, nu, nv, at, mat, side = [0, 1, 0]) {
  const o = m.v.length / 8,
    e = 0.01,
    sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  let flip = false;
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = i / nu,
        v = j / nv;
      let n = norm(cross(sub(at(min(1, u + e), v), at(max(0, u - e), v)), sub(at(u, min(1, v + e)), at(u, max(0, v - e)))));
      if (dot(n, side) < 0) {
        n = n.map((x) => -x);
        flip = true;
      }
      m.v.push(...at(u, v), ...n, 0, mat);
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = o + j * (nu + 1) + i,
        b = a + 1,
        c = a + nu + 1,
        d = c + 1;
      flip ? m.i.push(a, d, b, a, c, d) : m.i.push(a, b, d, a, d, c);
    }
  return m;
}
// a roof with lifted corners; w and d are half its size, the ridge runs along x
function roofOn(m, w, d, h, y, mat, up = 0.5) {
  const r = max(0, w - d);
  for (const [sx, sz] of [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ]) {
    const from = m.v.length;
    sheetOf(
      m,
      8,
      4,
      (u, v) => {
        const q = u * 2 - 1,
          Y = y + h * v ** 1.6 + up * q ** 4 * (1 - v) ** 2,
          along = lerp(q * (sz ? w : d), q * (sz ? r : 0), v),
          out = lerp(sz ? d : w, sz ? 0 : r, v);
        return sz ? [along, Y, sz * out] : [sx * out, Y, along];
      },
      mat,
      [sx, 0.8, sz],
    );
    for (let k = from; k < m.v.length; k += 8) m.v[k + 6] = m.v[k + (sz ? 0 : 2)]; // the rows of tiles lie side by side along the eaves
  }
  return m;
}
// the same numbers every time, for scenery
const scatter = (seed) => {
  let s = seed;
  return (a = 0, b = 1) => {
    s = (s * 16807) % 2147483647;
    return a + ((b - a) * (s % 100003)) / 100003;
  };
};
