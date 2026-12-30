// ───────── the heavy loops of the army in plain JavaScript, for browsers without WebAssembly (or the page opened with #slow).
// tools/army.c does the same: change both.
function slowGrid() {
  const e = GW - 1;
  cnt.fill(0, 0, CC);
  awc.fill(0, 0, CC);
  for (let i = 0; i < nA; i++) {
    let x = (px[i] + HALF) | 0,
      z = (pz[i] + HALF) | 0;
    x = x < 0 ? 0 : x > e ? e : x;
    z = z < 0 ? 0 : z > e ? e : z;
    const c = z * GW + x;
    cell[i] = c;
    cnt[c]++;
    if (st[i]) awc[c]++;
  }
  room.fill(0, 0, CC);
  for (let i = 0; i < nA; i++) if (st[i] !== 2) room[cell[i]]++;
  let s = 0;
  for (let c = 0; c < CC; c++) {
    start[c] = s;
    s += cnt[c];
    room[c] = clamp((5 - room[c]) / 2.5, 0, 1); // nobody pushes on where it is packed already
  }
  for (let c = CC; c < CC + 600; c++) start[c] = s;
  cnt.fill(0, 0, CC);
  for (let i = 0; i < nA; i++) {
    const c = cell[i];
    order[(slot[i] = start[c] + cnt[c]++)] = i;
  }
}
// distance from the hero to everywhere, round the walls
function slowFlow() {
  const e = GW - 2;
  D.fill(1e5, 0, CC);
  const hx = clamp((hero.x + HALF) | 0, 1, e),
    hz = clamp((hero.z + HALF) | 0, 1, e);
  for (let z = max(1, hz - 2); z <= min(e, hz + 2); z++)
    for (let x = max(1, hx - 2); x <= min(e, hx + 2); x++) D[z * GW + x] = hypot(x - HALF + 0.5 - hero.x, z - HALF + 0.5 - hero.z);
  const f = (c) => {
    if (solid[c]) return;
    const a = min(D[c - 1], D[c + 1]),
      b = min(D[c - GW], D[c + GW]);
    let d;
    if (abs(a - b) >= 1) d = min(a, b) + 1;
    else d = (a + b + sqrt(2 - (a - b) * (a - b))) * 0.5;
    if (d < D[c]) D[c] = d;
  };
  for (let k = 0; k < 2; k++) {
    for (let z = 1; z <= e; z++) for (let x = 1; x <= e; x++) f(z * GW + x);
    for (let z = e; z > 0; z--) for (let x = e; x > 0; x--) f(z * GW + x);
    for (let z = 1; z <= e; z++) for (let x = e; x > 0; x--) f(z * GW + x);
    for (let z = e; z > 0; z--) for (let x = 1; x <= e; x++) f(z * GW + x);
  }
  for (let z = 1; z <= e; z++)
    for (let x = 1; x <= e; x++) {
      const c = z * GW + x,
        d = D[c],
        g = (e) => (D[e] >= 1e5 ? d + 0.6 : D[e]);
      let gx = g(c - 1) - g(c + 1),
        gz = g(c - GW) - g(c + GW);
      const l = hypot(gx, gz) || 1;
      fx[c] = gx / l;
      fz[c] = gz / l;
    }
  for (let k = 0; k < GW; k++) {
    fx[k * GW] = 1;
    fz[k * GW] = 0;
    fx[k * GW + GW - 1] = -1;
    fz[k * GW + GW - 1] = 0;
    fx[k] = 0;
    fz[k] = 1;
    fx[(GW - 1) * GW + k] = 0;
    fz[(GW - 1) * GW + k] = -1;
  }
}
// Where a soldier in a special mood wants to go: writes the wanted direction and speed into `want`. See docs/DESIGN.md, "Behaviours in the hot loop".
const want = [0, 0, 0];
function wish(i, x, z, d, s) {
  const m = mood[i],
    c = cell[i],
    far = D[c] - d >= 1.4; // a wall stands between him and the hero
  let ax = 0,
    az = 0,
    ahead = 1.4;
  s *= moodSpeed[m];
  if (m === MARCH || m === CHARGE) {
    ax = tx[i];
    az = tz[i];
  } else if (m === HOLD || m === RUN) {
    const dx = tx[i] - px[i],
      dz = tz[i] - pz[i],
      l = sqrt(dx * dx + dz * dz) + 0.001;
    ax = dx / l;
    az = dz / l;
    if (m === HOLD) s = min(s, l * 4);
    else if (l < 0.6) mood[i] = HOLD;
    if (l < 2) ahead = 0;
  } else if (m === KEEP) {
    if (d > tz[i]) {
      ax = far ? fx[c] : x / d;
      az = far ? fz[c] : z / d;
      ahead = 0;
    } else if (d < tx[i]) {
      ax = -x / d;
      az = -z / d;
    } else {
      const q = sin(clk * 0.35 + sd[i] * 40) * 0.22;
      ax = (-z / d) * q;
      az = (x / d) * q;
    }
  } else if (m === FLEE) {
    ax = far ? -fx[c] : -x / d;
    az = far ? -fz[c] : -z / d;
  }
  if (ahead) {
    const X = clamp((px[i] + ax * ahead + HALF) | 0, 0, GW - 1),
      Z = clamp((pz[i] + az * ahead + HALF) | 0, 0, GW - 1);
    if (solid[Z * GW + X]) {
      if (m === CHARGE) {
        mood[i] = CHASE;
        s = 0;
      } else {
        // a wall ahead: along it, everybody to his own side
        const q = sd[i] < 0.49 ? 1 : -1,
          t = ax;
        ax = ax * 0.2 - az * q;
        az = az * 0.2 + t * q;
      }
    }
  }
  want[0] = ax;
  want[1] = az;
  want[2] = s;
}

function slowWalk(dt, hx, hz, pace, kS, kT, kC) {
  const win = winT >= 0;
  for (let i = 0; i < nA; i++) {
    if (fl[i] > 0 && fl[i] <= 1) fl[i] = max(0, fl[i] - dt * 6); // above 1 he cracks: weapons/ring.js
    if (st[i] === 2) continue; // part of a giant: giants/bodies.js moves him
    if (!st[i]) {
      if (run > wake[i] && !win) {
        st[i] = 1;
        hp[i] = max(hp[i], lives[ty[i]]);
      }
      if (vx[i] || vz[i]) {
        px[i] += vx[i] * dt;
        pz[i] += vz[i] * dt;
        vx[i] *= 0.85;
        vz[i] *= 0.85;
      }
      if (vy[i]) {
        vy[i] -= 24 * dt;
        py[i] += vy[i] * dt;
        if (py[i] <= 0) py[i] = vy[i] = 0;
      }
      if (low[i] > 0) low[i] = max(0, low[i] - dt * RISING);
    } else {
      if (py[i] > 0.5) low[i] = max(1, low[i]);
      else if (low[i] > 0) low[i] = max(0, low[i] - dt * RISING);
      if (aw[i] < 1) aw[i] = min(1, aw[i] + dt * (aw[i] < 0.25 ? 0.36 : 2)); // up to 0.25 the ink rises: that must be seen
      const m = mood[i],
        x = hx - px[i],
        z = hz - pz[i];
      if (py[i] > 0 || vy[i] > 0) {
        vy[i] -= 24 * dt;
        py[i] += vy[i] * dt;
        if (py[i] <= 0) {
          py[i] = 0;
          vy[i] = 0;
          vx[i] *= 0.5;
          vz[i] *= 0.5;
        }
      } else {
        const c = cell[i],
          d = sqrt(x * x + z * z) + 0.001,
          s0 = sp[i] * aw[i] * pace * (low[i] > 0.3 ? 0 : fence[c] && m !== CHARGE ? 0.2 : 1);
        let bx, bz;
        if (m === CHASE) {
          let ax, az;
          if (D[c] - d < 1.4) {
            ax = x / d;
            az = z / d;
          } else {
            ax = fx[c];
            az = fz[c];
          }
          const w = sin(clk * 0.6 + sd[i] * 37) * (d > 7 ? 0.42 : 0.1),
            shy = dread.r > 0 && sd[i] > 0.12 ? clamp((d - dread.r) * 1.25, -0.8, 1) : 1,
            s = s0 * (d > 30 ? 1.35 : 1) * shy * room[clampCell(px[i] + ax, pz[i] + az)];
          bx = (ax - az * w) * s;
          bz = (az + ax * w) * s;
        } else {
          wish(i, x, z, d, s0);
          if (m !== CHARGE && m !== RUN && want[2] > 0) {
            const free = room[clampCell(px[i] + want[0], pz[i] + want[1])];
            want[2] *= m === MARCH || m === HOLD ? min(1, free * 2) : free; // ranks stand close
          }
          bx = want[0] * want[2];
          bz = want[1] * want[2];
        }
        const k = m === CHARGE ? kC : kS;
        vx[i] += (bx - vx[i]) * k;
        vz[i] += (bz - vz[i]) * k;
      }
      px[i] += vx[i] * dt;
      pz[i] += vz[i] * dt;
      const v = vx[i] * vx[i] + vz[i] * vz[i];
      if (py[i] <= 0) {
        if ((m === HOLD || m === KEEP) && v < 2) {
          // he stands and looks at the hero
          const q = kT / (sqrt(x * x + z * z) + 0.001);
          ux[i] += x * q - ux[i] * kT;
          uz[i] += z * q - uz[i] * kT;
        } else if (v > 0.2) {
          const q = kT / sqrt(v);
          ux[i] += vx[i] * q - ux[i] * kT;
          uz[i] += vz[i] * q - uz[i] * kT;
        }
      }
      ph[i] += sqrt(v) * dt * 3.1;
    }
  }
}
// everybody pushes everybody: each looks at all round him and steps back by his share, all at the same time
const oldX = new Float32Array(MAXA),
  oldZ = new Float32Array(MAXA),
  room = inMemory(Float32Array, 'room', MAXC);
function slowPress(hx, hz) {
  const lim = HALF - 0.7;
  oldX.set(px.subarray(0, nA));
  oldZ.set(pz.subarray(0, nA));
  for (let i = 0; i < nA; i++) {
    const c = cell[i],
      si = st[i],
      o = nearOb[c];
    const turn = ((c / GW) | 0) ^ tick,
      ax = abs(px[i] - hx),
      az = abs(pz[i] - hz);
    if ((turn & 1 && (az > 44 || ax > 60)) || (turn & 3 && max(ax, az) > 75)) continue; // far away the rows take turns
    if (si === 2 || (!si && o < 0 && !awc[c] && !awc[c - 1] && !awc[c + 1] && !awc[c - GW] && !awc[c + GW])) continue;
    const x = oldX[i],
      z = oldZ[i],
      y = floor(py[i] + 0.5),
      r = rad[i],
      w = si ? (r > 0.4 ? 3 : 1) * moodWeight[mood[i]] : 5;
    let qx = 0,
      qz = 0,
      touch = 0;
    for (let row = c < GW ? 0 : -1; row < 2 && c + row * GW < CC; row++)
      for (let k = start[max(0, c + row * GW - 1)], e = start[c + row * GW + 2]; k < e; k++) {
        const j = order[k],
          dx = x - oldX[j],
          dz = z - oldZ[j],
          q = r + rad[j],
          t = 1 - (dx * dx + dz * dz) / (q * q);
        if (t <= 0 || j === i) continue;
        const sj = st[j];
        if (sj === 2 || (!si && !sj) || floor(py[j] + 0.5) !== y) continue;
        const wj = sj ? (rad[j] > 0.4 ? 3 : 1) * moodWeight[mood[j]] : 5,
          f = (t * (0.5 + t * (0.375 + t * 0.6)) * wj) / (w + wj);
        qx += dx * f;
        qz += dz * f;
        touch++;
      }
    const g = touch <= 3 ? 0.8 : 2.4 / touch;
    vx[i] += qx * g * 3;
    vz[i] += qz * g * 3;
    px[i] = x + qx * g;
    pz[i] = z + qz * g;
    if (o >= 0 && py[i] < 2.2) {
      push(i, o);
      if (nearOb2[c] >= 0) push(i, nearOb2[c]);
    }
    px[i] = clamp(px[i], -lim, lim);
    pz[i] = clamp(pz[i], -lim, lim);
  }
}
function push(i, o) {
  if (o < PILLAR) {
    const b = boxes[o],
      dx = px[i] - b[0],
      dz = pz[i] - b[1],
      hx = b[2] + rad[i],
      hz = b[3] + rad[i];
    if (abs(dx) < hx && abs(dz) < hz) {
      if (hx - abs(dx) < hz - abs(dz)) px[i] = b[0] + (dx < 0 ? -hx : hx);
      else pz[i] = b[1] + (dz < 0 ? -hz : hz);
    }
  } else {
    const b = pillars[o - PILLAR],
      dx = px[i] - b[0],
      dz = pz[i] - b[1],
      d = hypot(dx, dz) + 0.001,
      q = b[2] + rad[i];
    if (d < q) {
      px[i] = b[0] + (dx / d) * q;
      pz[i] = b[1] + (dz / d) * q;
    }
  }
}
function slowNear(x, z, r, f) {
  const a = max(0, (x - r + HALF) | 0),
    b = min(GW - 1, (x + r + HALF) | 0),
    c = max(0, (z - r + HALF) | 0),
    d = min(GW - 1, (z + r + HALF) | 0),
    r2 = r * r;
  for (let q = c; q <= d; q++) {
    const e = start[q * GW + b + 1];
    for (let k = start[q * GW + a]; k < e; k++) {
      const i = order[k];
      if (dead[i]) continue;
      const dx = px[i] - x,
        dz = pz[i] - z,
        l = dx * dx + dz * dz;
      if (l < r2) f(i, dx, dz, sqrt(l) + 0.0001);
    }
  }
}

// Who is in the picture: `see` in tools/army.c, where the rules are explained. Here the near ones are not sorted within their group.
function slowSee(n, back, dt, deep, nearW, most, farW, many) {
  const m = vp,
    A = iArmy.d,
    bins = 128,
    per = deep / bins,
    bin = new Int32Array(bins),
    ring = new Int32Array(bins),
    round = (i) => hypot(px[i] - hero.x, pz[i] - hero.z),
    who = [],
    far = [];
  for (let i = 0; i < n; i++) {
    const x = px[i],
      y = py[i],
      z = pz[i],
      w = m[3] * x + m[7] * y + m[11] * z + m[15],
      lim = w * 1.03 + 5;
    if (abs(m[0] * x + m[4] * y + m[8] * z + m[12]) > lim || abs(m[1] * x + m[5] * y + m[9] * z + m[13]) > lim) continue;
    who.push(i);
    far.push(max(0, w));
    bin[min(bins - 1, (max(0, w) / per) | 0)]++;
    if (w <= nearW) ring[min(bins - 1, (round(i) * 2) | 0)]++;
  }
  const limit = (bin, w, most, per) => {
    for (let b = 0, sum = 0; b < bins; sum += bin[b++]) if (sum + bin[b] > most) return min(w, (b + max(0, most - sum) / bin[b]) * per);
    return w;
  };
  const r1 = limit(ring, 1e9, most, 0.5),
    w2 = limit(bin, farW, most + many, per),
    group = who.map((i, k) => {
      const s = shapeOf[ty[i]];
      return (s & 15) * 3 + (far[k] <= nearW && round(i) < r1 ? 0 : s & 16 && far[k] * (st[i] === 2 ? 0.6 : 1) > w2 ? 2 : 1);
    });
  groupN.fill(0);
  for (const g of group) groupN[g]++;
  for (let g = 0, a = 0; g < 48; a += groupN[g++]) groupAt[g] = a;
  const next = groupAt.slice();
  let lamp = 0;
  parts[0] = 0;
  who.forEach((i, k) => {
    const at = next[group[k]]++,
      o = at * 16,
      body = st[i] === 2,
      y = body ? py[i] - vy[i] * back : py[i],
      v = hypot(vx[i], vz[i]);
    let f = 0.045;
    if (!body) {
      const top = y > 0.02 ? min(2.6, 0.3 + y * 0.85) : 0.36 * (1 - min(1, low[i]));
      if (v * f > top) f = top / v;
    }
    pace[i] += (min(1, v * 0.5) - pace[i]) * 0.18;
    A[o] = px[i] - vx[i] * back;
    A[o + 1] = y;
    A[o + 2] = pz[i] - vz[i] * back;
    A[o + 3] = ph[i];
    A[o + 4] = body ? leanX[i] : vx[i] * f;
    A[o + 5] = body ? leanZ[i] : vz[i] * f;
    A[o + 6] = ux[i];
    A[o + 7] = uz[i];
    A[o + 8] = fl[i];
    A[o + 9] = sizes[ty[i]] * (0.93 + sd[i] * 0.14) * (body ? gSize[i] : 1);
    A[o + 10] = ty[i] + sd[i];
    A[o + 11] = aw[i];
    if (body && parts[0] < 16380) {
      parts[++parts[0] * 2] = at;
      parts[parts[0] * 2 + 1] = i;
    }
    A[o + 12] = act[i];
    A[o + 13] = min(1, daze[i] * 3);
    A[o + 14] = y < 0.02 && !body ? min(1, low[i]) : 0;
    A[o + 15] = body ? 1 : pace[i];
    if (ty[i] === 1 && aw[i] > 0.1 && lamp < 230) lamps[lamp++] = at;
  });
  lamps[255] = lamp;
  return who.length;
}
