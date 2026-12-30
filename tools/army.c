// The hot loops of the army. Built by `node tools/wasm.mjs` (needs clang with wasm-ld) into src/soldiers/wasm.js; nobody else needs the compiler.
// The columns of the army live here, in one memory; the game sees them as px, pz, … (engine/state.js).
// src/soldiers/slow.js does the same in plain JavaScript, for browsers without WebAssembly: change both.
#include <wasm_simd128.h>
typedef unsigned char u8;
typedef short i16;
typedef unsigned short u16;
typedef int i32;
typedef unsigned u32;
typedef v128_t v4;

#define MAXA 102400 // the same as in engine/helpers.js
#define MAXC 65536
#define MAXO 4096 // obstacles: boxes 0…, pillars 2048…
#define PILLAR 2048
#define MAXL 160000

// name, type, length. The tool writes these names and their places into soldiers/wasm.js.
#define GROUPS 48 // 16 shapes, each near, far and tiny
#define ARRAYS(X)                                                                                                                                    \
  X(px, float, MAXA) X(pz, float, MAXA) X(py, float, MAXA) X(vx, float, MAXA) X(vz, float, MAXA) X(vy, float, MAXA) X(ux, float, MAXA)               \
  X(uz, float, MAXA) X(hp, float, MAXA) X(ph, float, MAXA) X(fl, float, MAXA) X(rad, float, MAXA) X(sp, float, MAXA) X(sd, float, MAXA)              \
  X(wake, float, MAXA) X(aw, float, MAXA) X(tx, float, MAXA) X(tz, float, MAXA)                                                                      \
  X(ty, u8, MAXA) X(st, u8, MAXA) X(dead, u8, MAXA) X(mood, u8, MAXA)                                                                                \
  X(cell, i32, MAXA) X(slot, i32, MAXA) X(order, i32, MAXA)                                                                                          \
  X(cnt, i32, MAXC) X(awc, i32, MAXC) X(start, i32, MAXC + 600) X(D, float, MAXC) X(fx, float, MAXC) X(fz, float, MAXC)                              \
  X(room, float, MAXC) X(solid, u8, MAXC) X(nearOb, i16, MAXC) X(nearOb2, i16, MAXC) X(obst, float, MAXO * 4)                                                             \
  X(moodSpeed, float, 8) X(moodWeight, float, 8) X(fence, u8, MAXC) X(lives, float, 32)                                         \
  X(low, float, MAXA) X(pace, float, MAXA) X(act, float, MAXA) X(daze, float, MAXA) X(leanX, float, MAXA) X(leanZ, float, MAXA)                      \
  X(gSize, float, MAXA) X(parts, i32, 32768)                                                                                                          \
  X(inst, float, MAXA * 16) X(who, i32, MAXA) X(at, i32, MAXA) X(colAt, i32, 128) X(colSize, i32, 128) X(spare, i32, MAXA * 28) X(groupN, i32, GROUPS) X(groupAt, i32, GROUPS) X(vp, float, 16) X(sizes, float, 32) X(shapeOf, u8, 32) X(lamps, i32, 256)                                                                                                     \
  X(todo, i32, MAXA) X(todoKinds, i32, MAXA)                                                                                                         \
  X(lI, i32, MAXL) X(lX, float, MAXL) X(lZ, float, MAXL) X(lD, float, MAXL)
#define X(n, t, l) __attribute__((aligned(16))) static t n[l + 4];
ARRAYS(X)
#undef X
#define X(n, t, l) #n ":" #t ":" #l ","
static const char names[] = ARRAYS(X);
#undef X
#define X(n, t, l) n,
static void *const places[] = {ARRAYS(X)};
#undef X
#define OUT(n) __attribute__((export_name(#n)))
OUT(names) const char *names_(void) { return names; }
OUT(place) const void *place_(int k) { return places[k]; }

static inline float absf(float a) { return __builtin_fabsf(a); }
static inline float rootf(float a) { return __builtin_sqrtf(a); }
static inline float minf(float a, float b) { return a < b ? a : b; }
static inline float maxf(float a, float b) { return a > b ? a : b; }
static inline int mini(int a, int b) { return a < b ? a : b; }
static inline int clampi(int v, int a, int b) { return v < a ? a : v > b ? b : v; }
// a sine that is good to a thousandth
static inline float wave(float x) {
  x *= 0.15915494f;
  x -= __builtin_nearbyintf(x);
  float y = 8 * x - 16 * x * absf(x);
  return 0.225f * (y * absf(y) - y) + y;
}
#define S(v) wasm_f32x4_splat(v)
#define add wasm_f32x4_add
#define sub wasm_f32x4_sub
#define mul wasm_f32x4_mul
#define divi wasm_f32x4_div
#define root wasm_f32x4_sqrt
#define lt wasm_f32x4_lt
#define gt wasm_f32x4_gt
#define le wasm_f32x4_le
#define and wasm_v128_and
#define or wasm_v128_or
#define pick wasm_v128_bitselect // pick(a, b, mask): a where the mask is set
#define any wasm_v128_any_true
#define get(p) wasm_v128_load(p)
#define put(p, v) wasm_v128_store(p, v)
static inline v4 wave4(v4 x) {
  x = mul(x, S(0.15915494f));
  x = sub(x, wasm_f32x4_nearest(x));
  v4 y = sub(mul(S(8), x), mul(mul(S(16), x), wasm_f32x4_abs(x)));
  return add(mul(S(0.225f), sub(mul(y, wasm_f32x4_abs(y)), y)), y);
}

static int GW = 128, CC = 128 * 128;
static float HALF = 64;
static v4 way[MAXC];            // D, fx, fz of a cell together
static float work[MAXC + 512]; // the way being worked out
// Numbers that the hot loops need in all four lanes. They are read from memory: browsers build a constant anew in every turn of a loop, which costs more than the work itself.
static v4 Kone, Khalf, K38, K06, Ktiny;
OUT(size) void size(int half, float one) {
  Kone = S(one), Khalf = S(0.5f * one), K38 = S(0.375f * one), K06 = S(0.6f * one), Ktiny = S(1e-7f * one);
  HALF = half;
  GW = half * 2;
  CC = GW * GW;
}

// ───────── distance from the hero to everywhere, round the walls. Parts 0 to 3 look for it, part 4 makes it known.
#define TRY(c)                                                                                                                                       \
  if (!solid[c]) {                                                                                                                                   \
    float a = minf(d[c - 1], d[c + 1]), b = minf(d[c - gw], d[c + gw]), q = a - b;                                                                   \
    float v = absf(q) >= 1 ? minf(a, b) + 1 : (a + b + rootf(2 - q * q)) * 0.5f;                                                                     \
    if (v < d[c]) d[c] = v;                                                                                                                          \
  }
OUT(flow) void flow(int part, float hx, float hz) {
  float *d = work;
  const int gw = GW, e = gw - 2;
  if (part == 0) {
    for (int c = 0; c < CC; c += 4) put(d + c, S(1e5f));
    const int cx = clampi((int)(hx + HALF), 1, e), cz = clampi((int)(hz + HALF), 1, e);
    for (int z = cz - 2 < 1 ? 1 : cz - 2; z <= cz + 2 && z <= e; z++)
      for (int x = cx - 2 < 1 ? 1 : cx - 2; x <= cx + 2 && x <= e; x++) {
        const float X = x - HALF + 0.5f - hx, Z = z - HALF + 0.5f - hz;
        d[z * gw + x] = rootf(X * X + Z * Z);
      }
  }
  if (part < 4) {
    if (!(part & 1)) {
      for (int z = 1; z <= e; z++)
        for (int c = z * gw + 1, l = z * gw + e; c <= l; c++) TRY(c)
      for (int z = e; z > 0; z--)
        for (int c = z * gw + e, l = z * gw; c > l; c--) TRY(c)
    } else {
      for (int z = 1; z <= e; z++)
        for (int c = z * gw + e, l = z * gw; c > l; c--) TRY(c)
      for (int z = e; z > 0; z--)
        for (int c = z * gw + 1, l = z * gw + e; c <= l; c++) TRY(c)
    }
    return;
  }
  const v4 none = S(1e5f), more = S(0.6f), one = S(1), o = S(0);
#define SIDE(p) ({ v4 q_ = get(p); pick(add(v, more), q_, wasm_f32x4_ge(q_, none)); })
  for (int z = 1; z <= e; z++)
    for (int x = 1; x <= e; x += 4) {
      const int c = z * gw + x;
      v4 v = get(d + c), gx = sub(SIDE(d + c - 1), SIDE(d + c + 1)), gz = sub(SIDE(d + c - gw), SIDE(d + c + gw));
      v4 l = root(add(mul(gx, gx), mul(gz, gz)));
      l = pick(one, l, wasm_f32x4_eq(l, o));
      put(fx + c, divi(gx, l));
      put(fz + c, divi(gz, l));
    }
  for (int k = 0; k < gw; k++) {
    fx[k * gw] = 1, fz[k * gw] = 0, fx[k * gw + gw - 1] = -1, fz[k * gw + gw - 1] = 0;
    fx[k] = 0, fz[k] = 1, fx[(gw - 1) * gw + k] = 0, fz[(gw - 1) * gw + k] = -1;
  }
  for (int c = 0; c < CC; c++) {
    D[c] = d[c];
    way[c] = wasm_f32x4_make(d[c], fx[c], fz[c], 0);
  }
}

// ───────── everybody walks
static float hx, hz, dt, kS, kT, kC, clk, run, go, dread;
static int won;
enum { CHASE, MARCH, HOLD, CHARGE, KEEP, FLEE, RUN, STAND };

#define RISING 1.7f // the same as in weapons/weight.js
#define BRAVE 0.12f // of all who hunt him, so many come although the others keep `dread` metres away from him (soldiers/one-body.js)
#define POWDER 0.2f // how fast they cross gunpowder
static void walkOne(int i) {
  if (fl[i] > 0 && fl[i] <= 1) fl[i] = maxf(0, fl[i] - dt * 6); // above 1 he cracks: weapons/ring.js
  if (st[i] == 2) return;
  if (!st[i]) {
    if (run > wake[i] && !won) {
      st[i] = 1;
      hp[i] = maxf(hp[i], lives[ty[i] & 31]);
    }
    if (vx[i] || vz[i]) {
      px[i] += vx[i] * dt, pz[i] += vz[i] * dt;
      vx[i] *= 0.85f, vz[i] *= 0.85f;
      if (absf(vx[i]) + absf(vz[i]) < 1e-4f) vx[i] = vz[i] = 0;
    }
    if (vy[i]) { // thrown; some sleep on a wall, they stay there
      vy[i] -= 24 * dt, py[i] += vy[i] * dt;
      if (py[i] <= 0) py[i] = vy[i] = 0;
    }
    if (low[i] > 0) low[i] = maxf(0, low[i] - dt * RISING);
    return;
  }
  if (aw[i] < 1) aw[i] = minf(1, aw[i] + dt * (aw[i] < 0.25f ? 0.36f : 2)); // up to 0.25 the ink rises: that must be seen
  // on his back after a fall: 1 and more lies, then he gets up
  if (py[i] > 0.5f) low[i] = maxf(1, low[i]);
  else if (low[i] > 0) low[i] = maxf(0, low[i] - dt * RISING);
  int m = mood[i];
  const float x = hx - px[i], z = hz - pz[i], d = rootf(x * x + z * z) + 0.001f;
  if (py[i] > 0 || vy[i] > 0) {
    vy[i] -= 24 * dt;
    py[i] += vy[i] * dt;
    if (py[i] <= 0) py[i] = vy[i] = 0, vx[i] *= 0.5f, vz[i] *= 0.5f;
  } else {
    const int c = cell[i];
    const int far = !(D[c] - d < 1.4f); // a wall stands between him and the hero
    float ax = 0, az = 0, ahead = 1.4f, s = sp[i] * aw[i] * go * moodSpeed[m] * (fence[c] && m != CHARGE ? POWDER : 1);
    if (low[i] > 0.3f) s = 0;
    if (m == CHASE) {
      const float bx = far ? fx[c] : x / d, bz = far ? fz[c] : z / d, w = wave(clk * 0.6f + sd[i] * 37) * (d > 7 ? 0.42f : 0.1f);
      if (d > 30) s *= 1.35f;
      if (dread > 0 && sd[i] > BRAVE) s *= maxf(-0.8f, minf(1, (d - dread) * 1.25f));
      ax = bx - bz * w, az = bz + bx * w, ahead = 0;
    } else if (m == MARCH || m == CHARGE) ax = tx[i], az = tz[i];
    else if (m == HOLD || m == RUN) {
      const float ox = tx[i] - px[i], oz = tz[i] - pz[i], l = rootf(ox * ox + oz * oz) + 0.001f;
      ax = ox / l, az = oz / l;
      if (m == HOLD) s = minf(s, l * 4);
      else if (l < 0.6f) mood[i] = HOLD;
      if (l < 2) ahead = 0;
    } else if (m == KEEP) {
      if (d > tz[i]) ax = far ? fx[c] : x / d, az = far ? fz[c] : z / d, ahead = 0;
      else if (d < tx[i]) ax = -x / d, az = -z / d;
      else {
        const float q = wave(clk * 0.35f + sd[i] * 40) * 0.22f;
        ax = -z / d * q, az = x / d * q;
      }
    } else if (m == FLEE) ax = far ? -fx[c] : -x / d, az = far ? -fz[c] : -z / d;
    if (ahead > 0) {
      const int X = clampi((int)(px[i] + ax * ahead + HALF), 0, GW - 1), Z = clampi((int)(pz[i] + az * ahead + HALF), 0, GW - 1);
      if (solid[Z * GW + X]) {
        if (m == CHARGE) mood[i] = CHASE, s = 0;
        else {
          // a wall ahead: along it, everybody to his own side
          const float q = sd[i] < 0.49f ? 1 : -1, t = ax;
          ax = ax * 0.2f - az * q, az = az * 0.2f + t * q;
        }
      }
    }
    if (m != CHARGE && m != RUN && s > 0) {
      const float free = room[clampi((int)(pz[i] + az + HALF), 0, GW - 1) * GW + clampi((int)(px[i] + ax + HALF), 0, GW - 1)];
      s *= m == MARCH || m == HOLD ? minf(1, free * 2) : free; // ranks stand close
    }
    const float k = m == CHARGE ? kC : kS;
    vx[i] += (ax * s - vx[i]) * k;
    vz[i] += (az * s - vz[i]) * k;
  }
  px[i] += vx[i] * dt;
  pz[i] += vz[i] * dt;
  const float v = vx[i] * vx[i] + vz[i] * vz[i];
  if (py[i] <= 0) {
    if ((m == HOLD || m == KEEP) && v < 2) {
      ux[i] += (x / d - ux[i]) * kT, uz[i] += (z / d - uz[i]) * kT; // he stands and looks at the hero
    } else if (v > 0.2f) {
      const float q = 1 / rootf(v);
      ux[i] += (vx[i] * q - ux[i]) * kT, uz[i] += (vz[i] * q - uz[i]) * kT;
    }
  }
  ph[i] += rootf(v) * dt * 3.1f;
}
// four that all walk to the hero
static inline void walkFour(int i) {
  const v4 T = S(dt), O = S(0), one = S(1);
  v4 X = get(px + i), Z = get(pz + i), U = get(vx + i), W = get(vz + i), Y = get(py + i), V = get(vy + i), A = get(aw + i);
  A = wasm_f32x4_pmin(one, add(A, wasm_v128_bitselect(S(dt * 0.36f), S(dt * 2), wasm_f32x4_lt(A, S(0.25f)))));
  put(aw + i, A);
  const v4 air = or(gt(Y, O), gt(V, O)), x = sub(S(hx), X), z = sub(S(hz), Z), d = add(root(add(mul(x, x), mul(z, z))), S(0.001f)), r = divi(one, d);
  const v4 a = way[cell[i]], b = way[cell[i + 1]], c = way[cell[i + 2]], e = way[cell[i + 3]];
  const v4 ab = wasm_i32x4_shuffle(a, b, 0, 4, 1, 5), ce = wasm_i32x4_shuffle(c, e, 0, 4, 1, 5); // D0 D1 fx0 fx1
  const v4 far = wasm_f32x4_ge(sub(wasm_i64x2_shuffle(ab, ce, 0, 2), d), S(1.4f));
  const v4 zz = wasm_i32x4_shuffle(wasm_i32x4_shuffle(a, b, 2, 6, 2, 6), wasm_i32x4_shuffle(c, e, 2, 6, 2, 6), 0, 1, 4, 5);
  const v4 ax = pick(wasm_i64x2_shuffle(ab, ce, 1, 3), mul(x, r), far), az = pick(zz, mul(z, r), far);
  const v4 w = mul(wave4(add(S(clk * 0.6f), mul(get(sd + i), S(37)))), pick(S(0.42f), S(0.1f), gt(d, S(7))));
  v4 s = mul(mul(get(sp + i), A), pick(S(go * moodSpeed[0] * 1.35f), S(go * moodSpeed[0]), gt(d, S(30))));
  if (dread > 0) s = mul(s, pick(wasm_f32x4_pmax(S(-0.8f), wasm_f32x4_pmin(one, mul(sub(d, S(dread)), S(1.25f)))), one, gt(get(sd + i), S(BRAVE))));
  // how much room there is one step ahead
  const v4 lim = S(GW - 1), hh = S(HALF), cx = wasm_f32x4_pmax(O, wasm_f32x4_pmin(add(add(X, ax), hh), lim)), cz = wasm_f32x4_pmax(O, wasm_f32x4_pmin(add(add(Z, az), hh), lim));
  const v4 cc = wasm_i32x4_add(wasm_i32x4_mul(wasm_i32x4_trunc_sat_f32x4(cz), wasm_i32x4_splat(GW)), wasm_i32x4_trunc_sat_f32x4(cx));
  s = mul(s, wasm_f32x4_make(room[wasm_i32x4_extract_lane(cc, 0)], room[wasm_i32x4_extract_lane(cc, 1)], room[wasm_i32x4_extract_lane(cc, 2)], room[wasm_i32x4_extract_lane(cc, 3)]));
  const u8 f0 = fence[cell[i]], f1 = fence[cell[i + 1]], f2 = fence[cell[i + 2]], f3 = fence[cell[i + 3]];
  if (f0 | f1 | f2 | f3) s = mul(s, wasm_f32x4_make(f0 ? POWDER : 1, f1 ? POWDER : 1, f2 ? POWDER : 1, f3 ? POWDER : 1));
  v4 L = get(low + i);
  const v4 up = gt(Y, S(0.5f));
  if (any(or(up, L))) {
    L = pick(wasm_f32x4_pmax(one, L), wasm_f32x4_pmax(O, sub(L, S(dt * RISING))), up);
    put(low + i, L);
    s = wasm_v128_andnot(s, gt(L, S(0.3f)));
  }
  v4 U1 = add(U, mul(sub(mul(sub(ax, mul(az, w)), s), U), S(kS))), W1 = add(W, mul(sub(mul(add(az, mul(ax, w)), s), W), S(kS)));
  if (any(air)) {
    v4 V2 = sub(V, S(24 * dt)), Y2 = add(Y, mul(V2, T));
    const v4 land = le(Y2, O), h = pick(S(0.5f), one, land);
    V2 = wasm_v128_andnot(V2, land);
    Y2 = wasm_v128_andnot(Y2, land);
    U = pick(mul(U, h), U1, air), W = pick(mul(W, h), W1, air);
    Y = pick(Y2, Y, air);
    put(vy + i, pick(V2, V, air));
    put(py + i, Y);
  } else U = U1, W = W1;
  put(vx + i, U), put(vz + i, W);
  put(px + i, add(X, mul(U, T))), put(pz + i, add(Z, mul(W, T)));
  const v4 v = add(mul(U, U), mul(W, W)), l = root(v), turn = and(gt(v, S(0.2f)), le(Y, O)), q = divi(one, wasm_f32x4_pmax(l, S(1e-6f))), k = and(S(kT), turn), ix = get(ux + i), iz = get(uz + i);
  put(ux + i, add(ix, mul(sub(and(mul(U, q), turn), ix), k)));
  put(uz + i, add(iz, mul(sub(and(mul(W, q), turn), iz), k)));
  put(ph + i, add(get(ph + i), mul(l, S(dt * 3.1f))));
}
OUT(walk) void walk(int n, float dt_, float hx_, float hz_, float run_, float clk_, float go_, float kS_, float kT_, float kC_, int won_, float dread_) {
  dread = dread_, dt = dt_, hx = hx_, hz = hz_, run = run_, clk = clk_, go = go_, kS = kS_, kT = kT_, kC = kC_, won = won_;
  int i = 0;
  const v4 O = S(0);
  for (; i + 4 <= n; i += 4) {
    const i32 s = *(i32 *)(st + i);
    if (s == 0x01010101 && *(i32 *)(mood + i) == 0) {
      const v4 f = get(fl + i);
      if (any(gt(f, O))) put(fl + i, pick(f, wasm_f32x4_pmax(O, sub(f, S(dt * 6))), gt(f, S(1))));
      walkFour(i);
    } else if (s == 0) {
      // asleep, and nothing happens to them: the most common case at the start
      const v4 f = or(or(or(get(vx + i), get(vz + i)), get(fl + i)), or(get(low + i), get(vy + i))), w = won ? O : gt(S(run), get(wake + i));
      if (any(or(f, w))) for (int k = 0; k < 4; k++) walkOne(i + k);
    } else
      for (int k = 0; k < 4; k++) walkOne(i + k);
  }
  for (; i < n; i++) walkOne(i);
}

// ───────── who stands in which cell. The loop that pushes reads neighbours one after the other: so place, size and weight are copied in the order of the cells.
#define THICK 2.5f // so many in a cell (1 m²) still walk at full speed
#define FULL 5.0f // and here nobody pushes on
#define CALMLY 3 // so many touches count in full
#define PAD 16
#define SORTED(n) __attribute__((aligned(16))) static float n[MAXA + 257 * PAD + 648];
SORTED(sX) SORTED(sZ) SORTED(sW) SORTED(oX) SORTED(oZ) SORTED(oR) SORTED(oW)
static i32 oStart[MAXC + 600];
static const i32 upTo[8] = {-1, -1, -1, -1, 0, 0, 0, 0};
OUT(grid) void grid(int n) {
  const int gw = GW, e = gw - 1;
  i32 *const here = (i32 *)room; // first the number of soldiers in a cell without those of giants
  for (int c = 0; c < CC; c += 4) put(cnt + c, S(0)), put(awc + c, S(0)), put(here + c, S(0));
  const v4 h = S(HALF), lim = wasm_i32x4_splat(e), O = S(0), G = wasm_i32x4_splat(gw);
  for (int i = 0; i < n; i += 4) {
    v4 x = wasm_i32x4_trunc_sat_f32x4(add(get(px + i), h)), z = wasm_i32x4_trunc_sat_f32x4(add(get(pz + i), h));
    x = wasm_i32x4_max(O, wasm_i32x4_min(x, lim)), z = wasm_i32x4_max(O, wasm_i32x4_min(z, lim));
    put(cell + i, wasm_i32x4_add(wasm_i32x4_mul(z, G), x));
  }
  for (int i = 0; i < n; i++) {
    const int c = cell[i];
    cnt[c]++;
    awc[c] += st[i] != 0;
    here[c] += st[i] != 2;
  }
  int s = 0;
  for (int c = 0; c < CC; c++) {
    start[c] = s;
    s += cnt[c];
    cnt[c] = start[c];
  }
  for (int c = CC; c < CC + 600; c++) start[c] = s;
  for (int i = 0; i < n; i++) {
    const int c = cell[i], k = cnt[c]++;
    order[k] = i;
    slot[i] = k;
  }
  // How freely one can still walk into a cell, 1 to 0: nobody pushes on where it is packed already, else a great crowd would crush itself into one point.
  const v4 one = S(1), full = S(FULL), per = S(1.0f / (FULL - THICK));
  for (int c = 0; c < CC; c += 4) {
    put(cnt + c, wasm_i32x4_sub(get(cnt + c), get(start + c)));
    put(room + c, wasm_f32x4_pmax(O, wasm_f32x4_pmin(one, mul(sub(full, wasm_f32x4_convert_i32x4(get(here + c))), per))));
  }
}
static inline void wall(int o, float *x, float *z, float r) {
  const float *b = obst + o * 4, dx = *x - b[0], dz = *z - b[1];
  if (o < PILLAR) {
    const float w = b[2] + r, h = b[3] + r;
    if (absf(dx) < w && absf(dz) < h) {
      if (w - absf(dx) < h - absf(dz)) *x = b[0] + (dx < 0 ? -w : w);
      else *z = b[1] + (dz < 0 ? -h : h);
    }
  } else {
    const float d = rootf(dx * dx + dz * dz) + 0.001f, q = b[2] + r;
    if (d < q) *x = b[0] + dx / d * q, *z = b[1] + dz / d * q;
  }
}
#define AWAY 1e7f
// ───────── everybody pushes everybody. Each soldier looks at all who stand in the 3 × 3 cells round him, steps back by his share of every overlap, and
// writes only his own place: so four neighbours can be handled at once and the order does not matter. Who touches many moves less per touch, else a
// packed crowd would tremble. The copies sX, sZ stay as they were until everybody is done.
// Nearly everybody is of the same size and weight (PLAIN) and either awake or asleep (sW 1 or 0): for those the loop is very short. The few others (guards,
// riders, ranks) are in lists of their own (oX …), with their size and weight.
// Speed: what costs here are jumps that the processor cannot foresee, not sums. So the three rows round him share one loop, which runs on past the end of a
// row: what comes there is too far away to touch, and after each row of cells there are PAD places with nobody (so that he never meets a neighbour twice).
// For the same reason there is no min() and max() of single numbers here: browsers make jumps of them.
#define PLAIN 0.31f
#define MANY 640 // most soldiers of a row that are looked at
enum { AWAKE = 1, ASLEEP = 2, ODD = 4 };
static u8 around[MAXC + 2 * 272]; // which of these three stand in a cell or right next to it
static float lessWithMany[64]; // how much of an overlap he makes good at once, by the number of soldiers he touches
static inline float weigh(int i, float r) { return (r > 0.4f ? 3 : 1) * moodWeight[mood[i]]; }
static void lookAround(void) {
  __attribute__((aligned(16))) static u8 a[MAXC + 2 * 272], b[MAXC + 2 * 272];
  u8 *const p = a + 272, *const q = b + 272;
  const v4 O = S(0);
#define KIND(k) or(or(and(wasm_i32x4_gt(get(awc + (k)), O), wasm_i32x4_splat(AWAKE)), and(wasm_i32x4_gt(get(cnt + (k)), get(awc + (k))), wasm_i32x4_splat(ASLEEP))), and(wasm_i32x4_gt(get(oStart + (k)), O), wasm_i32x4_splat(ODD)))
  for (int c = 0; c < CC; c += 16) put(p + c, wasm_u8x16_narrow_i16x8(wasm_i16x8_narrow_i32x4(KIND(c), KIND(c + 4)), wasm_i16x8_narrow_i32x4(KIND(c + 8), KIND(c + 12))));
  for (int k = 0; k < 272; k += 16) put(p + CC + k, O);
  for (int c = -16; c < CC + 16; c += 16) put(q + c, or(or(get(p + c - 1), get(p + c)), get(p + c + 1)));
  for (int k = 16; k < 272; k += 16) put(q + CC + k, O);
  for (int c = 0; c < CC; c += 16) put(around + c, or(or(get(q + c - GW), get(q + c)), get(q + c + GW)));
}
// Far from the hero (beyond FARZ, FARX metres) the rows take turns: each one pushes in every second step only, and beyond OUTSIDE, where the camera never
// looks, in every fourth.
#define FARZ 44
#define FARX 60
#define OUTSIDE 75
OUT(press) void press(int n, int tick) {
  const int gw = GW, cc = CC;
  int on = 0;
  if (!lessWithMany[0])
    for (int k = 0; k < 64; k++) lessWithMany[k] = k <= CALMLY ? 0.8f : 0.8f * CALMLY / k;
  for (int c = 0; c < cc + 600; c += 4) put(oStart + c, S(0));
  for (int z = 0; z < gw; z++) {
    const int from = start[z * gw], to = start[z * gw + gw], shift = z * PAD;
    for (int k = from; k < to; k++) {
      const int i = order[k], s = st[i];
      const float r = rad[i], w = weigh(i, r);
      // who flies is a layer of his own every metre, who belongs to a giant touches nobody
      float x = px[i];
      if (py[i] > 0.5f) x += 1024 * (float)(int)(py[i] + 0.5f);
      sZ[k + shift] = pz[i];
      sW[k + shift] = s;
      if (r == PLAIN && s != 2 && (w == 1 || !s)) sX[k + shift] = x;
      else {
        sX[k + shift] = AWAY;
        if (s != 2) oX[on] = x, oZ[on] = pz[i], oR[on] = r, oW[on] = s ? w : -5, on++, oStart[cell[i]]++; // weight below 0: asleep
      }
    }
    for (int k = 0; k < PAD; k += 4) put(sX + to + shift + k, S(AWAY));
  }
  for (int k = 0; k < MANY; k += 4) put(sX + n + gw * PAD + k, S(AWAY));
  lookAround();
  for (int c = 0, t = 0; c < cc + 600; c++) {
    const int q = oStart[c];
    oStart[c] = t;
    t += q;
  }
  const v4 one = Kone, c1 = Khalf, c2 = K38, c3 = K06, O = sub(one, one), edge = S(HALF - 0.7f), edge0 = sub(O, edge), three = S(3);
  for (int row = 0; row < gw; row++) {
    const int up = row > 0, down = row < gw - 1, *const st1 = start + row * gw, *const st0 = up ? st1 - gw : st1, *const st2 = down ? st1 + gw : st1;
    const int shift = row * PAD, shift0 = up ? shift - PAD : n + gw * PAD, shift2 = down ? shift + PAD : n + gw * PAD;
    const int turn = (row ^ tick) & 3;
    const float away = absf(row - HALF + 0.5f - hz);
    if (turn & (away > OUTSIDE ? 3 : away > FARZ)) continue;
    for (int k = st1[0], last = st1[gw]; k < last; k++) {
      const int i = order[k];
      if (turn) {
        const float side = absf(px[i] - hx);
        if (turn & (side > OUTSIDE ? 3 : side > FARX)) continue;
      }
      const int s = st[i], c = cell[i], u = c - row * gw, l = u ? u - 1 : 0, ob = nearOb[c], who = around[c], calm = !(who & AWAKE);
      if (s == 2 || (calm && ob < 0)) continue; // all asleep here and round here: nobody pushes
      const float r = rad[i];
      const v4 at = wasm_v128_load32_lane(pz + i, wasm_v128_load32_zero(px + i), 1);
      v4 to = at;
      if (!calm) {
        const float w = s ? weigh(i, r) : 5, q = r + PLAIN;
        v4 X = wasm_v128_load32_splat(px + i);
        if (py[i] > 0.5f) X = add(X, S(1024 * (float)(int)(py[i] + 0.5f)));
        const float share = 1 / (w + 1), shareS = s ? 5 / (w + 5) : 0; // his part of an overlap with someone awake, and with a sleeper
        const v4 Z = wasm_v128_load32_splat(pz + i), iq = S(1 / (q * q));
        v4 qx = O, qz = O, qn = O;
// four neighbours: his share of the overlap, (q - d) / d, without a root: the first terms of its series in t = 1 - d²/q². He himself is among them, that adds nothing.
#define FOUR(m)                                                                                                                                      \
  {                                                                                                                                                  \
    const v4 dx = sub(X, get(sX + (m))), dz = sub(Z, get(sZ + (m)));                                                                                 \
    const v4 t = wasm_f32x4_pmax(O, sub(one, mul(add(mul(dx, dx), mul(dz, dz)), iq))), f = mul(t, add(c1, mul(t, add(c2, mul(t, c3)))));             \
    qx = add(qx, mul(dx, f)), qz = add(qz, mul(dz, f)), qn = wasm_i32x4_sub(qn, gt(t, O));                                                           \
  }
        int a0 = st0[l], a1 = st1[l], a2 = st2[l], len = st1[u + 2] - a1;
        if (up && st0[u + 2] - a0 > len) len = st0[u + 2] - a0;
        if (down && st2[u + 2] - a2 > len) len = st2[u + 2] - a2;
        if (len > MANY) len = MANY;
        a0 = up ? a0 + shift0 : shift0, a1 += shift, a2 = down ? a2 + shift2 : shift2; // outside the place: a row of nobody
        v4 push;
#define ONE(a, b) ({ v4 t_ = add(wasm_i32x4_shuffle(a, b, 0, 4, 1, 5), wasm_i32x4_shuffle(a, b, 2, 6, 3, 7)); add(t_, wasm_i64x2_shuffle(t_, t_, 1, 0)); }) // sum of a, sum of b
        if (!(who & ASLEEP)) {
          for (int m = 0; m < len; m += 4) {
            FOUR(a0 + m) FOUR(a1 + m) FOUR(a2 + m)
          }
          push = mul(ONE(qx, qz), S(share));
        } else {
          const v4 v0 = S(shareS), v1 = S(share - shareS);
#define FOUR2(m)                                                                                                                                     \
  {                                                                                                                                                  \
    const v4 dx = sub(X, get(sX + (m))), dz = sub(Z, get(sZ + (m)));                                                                                 \
    const v4 t = wasm_f32x4_pmax(O, sub(one, mul(add(mul(dx, dx), mul(dz, dz)), iq)));                                                               \
    const v4 f = mul(mul(t, add(v0, mul(v1, get(sW + (m))))), add(c1, mul(t, add(c2, mul(t, c3)))));                                                 \
    qx = add(qx, mul(dx, f)), qz = add(qz, mul(dz, f)), qn = wasm_i32x4_sub(qn, gt(f, O));                                                           \
  }
          for (int m = 0; m < len; m += 4) {
            FOUR2(a0 + m) FOUR2(a1 + m) FOUR2(a2 + m)
          }
          push = ONE(qx, qz);
        }
        if (who & ODD) {
          const int f0 = oStart[c - u - (up ? gw : 0) + l], f1 = oStart[c - u + l], f2 = oStart[c - u + (down ? gw : 0) + l], g0 = up ? oStart[c - gw + 2] : f0, g1 = oStart[c + 2], g2 = down ? oStart[c + gw + 2] : f2;
          const v4 Ri = S(r), Wi = S(w), asleep = wasm_i32x4_splat(s ? 0 : -1);
          qx = O, qz = O;
          for (int p = 0; p < 3; p++)
            for (int m = p ? p > 1 ? f2 : f1 : f0, e = p ? p > 1 ? g2 : g1 : g0; m < e; m += 4) {
              const v4 dx = sub(X, get(oX + m)), dz = sub(Z, get(oZ + m)), qq = add(Ri, get(oR + m)), wj = get(oW + m), wa = wasm_f32x4_abs(wj);
              v4 t = and(wasm_v128_not(and(asleep, lt(wj, O))), wasm_f32x4_pmax(O, sub(one, divi(add(mul(dx, dx), mul(dz, dz)), mul(qq, qq)))));
              if (e - m < 4) t = and(t, get(upTo + 4 - (e - m)));
              const v4 f = mul(divi(wa, add(Wi, wa)), mul(t, add(c1, mul(t, add(c2, mul(t, c3))))));
              qx = add(qx, mul(dx, f)), qz = add(qz, mul(dz, f)), qn = wasm_i32x4_sub(qn, gt(t, O));
            }
          push = add(push, ONE(qx, qz));
        }
        qn = wasm_i32x4_add(qn, wasm_i32x4_shuffle(qn, qn, 2, 3, 0, 1));
        const int touch = wasm_i32x4_extract_lane(qn, 0) + wasm_i32x4_extract_lane(qn, 1);
        push = mul(push, wasm_v128_load32_splat(lessWithMany + ((touch - s) & 63)));
        const v4 v = add(wasm_v128_load32_lane(vz + i, wasm_v128_load32_zero(vx + i), 1), mul(push, three));
        wasm_v128_store32_lane(vx + i, v, 0);
        wasm_v128_store32_lane(vz + i, v, 1);
        to = add(at, push);
      }
      if (ob >= 0 && py[i] < 2.2f) {
        float x = wasm_f32x4_extract_lane(to, 0), z = wasm_f32x4_extract_lane(to, 1);
        wall(ob, &x, &z, r);
        if (nearOb2[c] >= 0) wall(nearOb2[c], &x, &z, r);
        to = wasm_f32x4_make(x, z, 0, 0);
      }
      to = wasm_f32x4_pmax(edge0, wasm_f32x4_pmin(edge, to));
      wasm_v128_store32_lane(px + i, to, 0);
      wasm_v128_store32_lane(pz + i, to, 1);
    }
  }
}

// ───────── finding soldiers. near() writes a list: who, how far in x and z, distance. `from` is where the list starts, so that a search may happen inside another.
OUT(near) int near_(int from, float x, float z, float r) {
  const int a = clampi((int)(x - r + HALF), 0, GW - 1), b = clampi((int)(x + r + HALF), 0, GW - 1), c = clampi((int)(z - r + HALF), 0, GW - 1), d = clampi((int)(z + r + HALF), 0, GW - 1);
  const float r2 = r * r;
  int n = from;
  for (int q = c; q <= d; q++) {
    int k = start[q * GW + a];
    const int e = start[q * GW + b + 1];
    if (n + e - k > MAXL) return n;
    for (; k < e; k++) {
      const int i = order[k];
      const float dx = px[i] - x, dz = pz[i] - z, l = dx * dx + dz * dz;
      lI[n] = i, lX[n] = dx, lZ[n] = dz, lD[n] = rootf(l) + 0.0001f;
      n += l < r2 && !dead[i];
    }
  }
  return n;
}
// the closest one who is awake, -1 if nobody within r
OUT(closest) int closest_(float x, float z, float r) {
  const int cx = clampi((int)(x + HALF), 0, GW - 1), cz = clampi((int)(z + HALF), 0, GW - 1);
  float best = r * r;
  int who = -1;
  for (int g = 0; g <= (int)r + 1; g++) {
    if (g > 1 && (float)(g - 1) * (g - 1) > best) break;
    for (int q = cz - g; q <= cz + g; q++) {
      if (q < 0 || q >= GW) continue;
      const int step = q == cz - g || q == cz + g || !g ? 1 : 2 * g;
      for (int p = cx - g; p <= cx + g; p += step) {
        if (p < 0 || p >= GW) continue;
        const int c = q * GW + p;
        if (!awc[c]) continue;
        for (int k = start[c]; k < start[c + 1]; k++) {
          const int i = order[k];
          const float dx = px[i] - x, dz = pz[i] - z, l = dx * dx + dz * dz;
          if (l < best && st[i] && !dead[i]) best = l, who = i;
        }
      }
    }
  }
  return who;
}

// ───────── who is in the picture, and what everybody is doing there: the list for the graphics chip.
// Sorted by shape (`shapeOf[kind]`, and + 16 when it has a tiny one), then near, far, tiny, and in each of these groups the nearest first, so that they hide the others.
// `nearW`: within this distance one gets the shape with all its details, but only the `most` soldiers closest to the hero: there the player looks.
// `farW` and `many`: the same for the next simpler shape, counted from the camera.
#define BINS 128
static float dist[MAXA];
static i32 seen[MAXA], bin[BINS + 1], ring[BINS + 1], next[GROUPS * BINS];
static u16 key[MAXA];
static float limit(const i32 *bin, float w, int most, float per) {
  int sum = 0;
  for (int b = 0; b < BINS; b++) {
    if (sum + bin[b] > most) return minf(w, (b + (float)(most - sum > 0 ? most - sum : 0) / bin[b]) * per);
    sum += bin[b];
  }
  return w;
}
OUT(see) int see(int n, float back, float dt_, float deep, float nearW, int most, float farW, int many) {
  int m = 0, lampN = 0;
  parts[0] = 0;
  const float per = deep / BINS;
  const v4 hw = S(1.03f), five = S(5), O = S(0);
#define ROW(k) add(add(mul(S(vp[k]), x), mul(S(vp[4 + (k)]), y)), add(mul(S(vp[8 + (k)]), z), S(vp[12 + (k)])))
  for (int i = 0; i < n; i += 4) {
    const v4 x = get(px + i), y = get(py + i), z = get(pz + i), w = ROW(3), lim = add(mul(w, hw), five);
    int on = wasm_i32x4_bitmask(and(le(wasm_f32x4_abs(ROW(0)), lim), le(wasm_f32x4_abs(ROW(1)), lim)));
    if (n - i < 4) on &= (1 << (n - i)) - 1;
    if (!on) continue;
    float d[4];
    wasm_v128_store(d, wasm_f32x4_pmax(O, w));
    for (; on; on &= on - 1) {
      const int k = __builtin_ctz(on);
      seen[m] = i + k, dist[m++] = d[k];
    }
  }
  __builtin_memset(bin, 0, sizeof bin);
  __builtin_memset(next, 0, sizeof next);
  __builtin_memset(groupN, 0, GROUPS * 4);
  __builtin_memset(ring, 0, sizeof ring);
  const float ip = 1 / per;
#define ROUND(i) rootf((px[i] - hx) * (px[i] - hx) + (pz[i] - hz) * (pz[i] - hz))
  for (int k = 0; k < m; k++) {
    bin[mini((int)(dist[k] * ip), BINS - 1)]++;
    if (dist[k] <= nearW) ring[mini((int)(ROUND(seen[k]) * 2), BINS - 1)]++;
  }
  const float r1 = limit(ring, 1e9f, most, 0.5f), w2 = limit(bin, farW, most + many, per);
  for (int k = 0; k < m; k++) {
    const int s = shapeOf[ty[seen[k]] & 31], g = (s & 15) * 3 + (dist[k] <= nearW && ROUND(seen[k]) < r1 ? 0 : s & 16 && dist[k] * (st[seen[k]] == 2 ? 0.6f : 1) > w2 ? 2 : 1); // giants keep the better shape longer
    groupN[g]++;
    next[key[k] = g * BINS + mini((int)(dist[k] * ip), BINS - 1)]++;
  }
  for (int g = 0, a = 0; g < GROUPS; g++) {
    groupAt[g] = a;
    for (int b = 0; b < BINS; b++) {
      const int c = next[g * BINS + b];
      next[g * BINS + b] = a, a += c;
    }
  }
  for (int k = 0; k < m; k++) {
    const int i = seen[k], body = st[i] == 2, t = ty[i] & 31; // body: part of a giant, giants/bodies.js says how he leans and how big he is
    float *const o = inst + next[key[k]]++ * 16, a = vx[i], b = vz[i], v = rootf(a * a + b * b), up = body ? py[i] - vy[i] * back : py[i];
    float lx, lz;
    if (body) lx = leanX[i], lz = leanZ[i];
    else {
      const float l = v * 0.045f, top = up > 0.02f ? minf(2.6f, 0.3f + up * 0.85f) : 0.36f * (1 - minf(1, low[i]));
      const float f = l > top ? top / v : 0.045f;
      lx = a * f, lz = b * f;
    }
    pace[i] += (minf(1, v * 0.5f) - pace[i]) * 0.18f;
    o[0] = px[i] - a * back, o[1] = up, o[2] = pz[i] - b * back, o[3] = ph[i];
    o[4] = lx, o[5] = lz, o[6] = ux[i], o[7] = uz[i];
    o[8] = fl[i], o[9] = sizes[t] * (0.93f + sd[i] * 0.14f) * (body ? gSize[i] : 1), o[10] = t + sd[i], o[11] = aw[i];
    if (body && parts[0] < 16380) parts[0]++, parts[parts[0] * 2] = (i32)(o - inst) / 16, parts[parts[0] * 2 + 1] = i;
    o[12] = act[i], o[13] = minf(1, daze[i] * 3), o[14] = up < 0.02f && !body ? minf(1, low[i]) : 0, o[15] = body ? 1 : pace[i];
  }
  // the nearest lantern bearers: they light the ground
  const int s = shapeOf[1] & 15;
  if (s) for (int g = s * 3; g < s * 3 + 3; g++) for (int k = groupAt[g]; k < groupAt[g] + groupN[g] && lampN < 230; k++) if (inst[k * 16 + 11] > 0.1f) lamps[lampN++] = k;
  lamps[255] = lampN;
  return m;
}

// ───────── lists for the loops over the whole army that are written in JavaScript and concern only some: 16 soldiers at a look. One call for one loop,
// because going from JavaScript to here and back costs as much as looking at fifty soldiers.
#define LIST(into, some, one)                                                                                                                        \
  int m = 0;                                                                                                                                         \
  for (; i + 16 <= n; i += 16)                                                                                                                       \
    for (u32 b = wasm_i8x16_bitmask(some); b; b &= b - 1) into[m++] = i + __builtin_ctz(b);                                                          \
  for (; i < n; i++)                                                                                                                                 \
    if (one) into[m++] = i;                                                                                                                          \
  return m;
#define SAME(a, v) wasm_i8x16_eq(get((a) + i), wasm_i8x16_splat(v))
#define ALL16(test) wasm_i8x16_narrow_i16x8(wasm_i16x8_narrow_i32x4(test(0), test(4)), wasm_i16x8_narrow_i32x4(test(8), test(12)))
#define DAZED(k) gt(get(daze + i + k), none)
#define HOLDS(k) wasm_f32x4_ne(get(act + i + k), none)
// in a formation (`fm` is a column of the game), or dazed, or a plain soldier who still holds his spear as he did in one (`act`)
OUT(listDrilled) int listDrilled(int i, int n, const u8 *fm) {
  const v4 none = S(0);
  LIST(todo, or(or(wasm_v128_not(SAME(fm, 0)), ALL16(DAZED)), and(SAME(ty, 0), ALL16(HOLDS))), fm[i] || daze[i] > 0 || (act[i] != 0 && !ty[i]))
}
// everybody in formation `id`
OUT(listOne) int listOne(int i, int n, const u8 *fm, int id) { LIST(todo, SAME(fm, id), fm[i] == id) }
// everybody who is not a plain soldier
OUT(listKinds) int listKinds(int i, int n) { LIST(todoKinds, wasm_v128_not(SAME(ty, 0)), ty[i]) }

// ───────── the order of the list itself. Soldiers who stand together should also be together in the memory: then all loops above run a third faster.
// So every step a few of them (`count`, from place k on) change places until number k is the one who comes at k in `order`.
// Nobody of a giant is moved: giants/bodies.js remembers places in the list for a while.
#define CELLOF(T, a, i) ((T *)(unsigned long)(a))[i]
OUT(tidy) void tidy(int k, int count, int n, int cols) {
  for (const int e = mini(k + count, n); k < e; k++) {
    const int i = order[k], s = slot[k];
    if (i == k || i >= n || s < 0 || st[i] == 2 || st[k] == 2 || dead[i] || dead[k]) continue;
    for (int c = 0; c < cols; c++) {
      const int a = colAt[c];
#define SWAP(T) ({ const T t_ = CELLOF(T, a, i); CELLOF(T, a, i) = CELLOF(T, a, k); CELLOF(T, a, k) = t_; })
      if (colSize[c] == 4) SWAP(i32);
      else if (colSize[c] == 1) SWAP(u8);
      else SWAP(u16);
    }
    order[k] = k, order[s] = i;
    at[who[k]] = k, at[who[i]] = i;
  }
}
