// ───────── people seen near: faces with moods, eyes that look somewhere, hands. All in few strokes.
//   cast.visage(P, who, o)            a head alone, its middle at 0, 0, its radius 1, looking to the right. The whole figures of story/figures.js wear the same faces
//   cast.close(P, who, x, y, size, o) head and shoulders: x, y the middle of the face, size the height of the head from chin to crown. who = 'kid' | 'old' | 'boy' | 'clay'
//        o: turn (-1: to the left), mood, gaze: [x, y], hatOn, lit: [side (-1 left, 1 right), colour, how strong], t, tip (1: the hat low over the brow, -1: seen from below),
//           crownOn, tilt (the boy's crown), won, tear (0 to 1: how far one tear has run, never back), eye (0 to 1: the ember of a clay soldier), blink (0 to 1; by itself he blinks now and then)
//   cast.thing(P, name, x, y, s, t)   'spark' | 'lamp' | 'brush' | 'shard' | 'boat' | 'hat' | 'paper', about s large
//   mood: 'calm' | 'joy' | 'sad' | 'afraid' | 'wonder' | 'proud' | 'tired', or ['sad', 'joy', 0.3]: on the way from one to the other
Object.assign(
  cast,
  (() => {
    const { E, rnd, keep } = cast,
      { F, S, isDark } = cast.kit;
    // open: eyes, arc: shut eyes smile (-1) or sleep (1), by, bt, bc: brows up, their inner ends up, bent; mc, mw, mo: mouth bent, wide, open; ch: cheeks; wh: the white shows;
    // a1, a2: where the arms go if the scene does not say it (added to how they hang);
    // head, lean, up: how the head hangs (-) or is raised, the body leans, the shoulders are drawn up
    const MOODS = {
      calm: { open: 1, arc: 0.3, by: 0, bt: 0.05, bc: 0.5, mc: 0.45, mw: 0.15, mo: 0, ch: 0.6, wh: 0, head: 0, lean: 0, up: 0, a1: 0, a2: 0 },
      joy: { open: 0.1, arc: -1, by: 0.14, bt: 0.1, bc: 0.8, mc: 1, mw: 0.25, mo: 0.75, ch: 1.1, wh: 0, head: 0.07, lean: -0.02, up: 0.1, a1: 0.55, a2: -0.35 },
      sad: { open: 0.62, arc: 0.6, by: 0.03, bt: 0.9, bc: 0.1, mc: -0.8, mw: 0.13, mo: 0, ch: 0.45, wh: 0, head: -0.2, lean: 0.07, up: -0.4, a1: -0.05, a2: 0.1 },
      afraid: { open: 1.16, arc: 0, by: 0.2, bt: 0.75, bc: 0.2, mc: -0.5, mw: 0.12, mo: 0.28, ch: 0.12, wh: 1, head: -0.05, lean: -0.09, up: 1, a1: 0.55, a2: -0.05 },
      wonder: { open: 1.16, arc: 0, by: 0.22, bt: 0.12, bc: 0.9, mc: 0.2, mw: 0.085, mo: 0.5, ch: 0.8, wh: 0.3, head: 0.1, lean: -0.02, up: 0.1, a1: 0.5, a2: 0 },
      proud: { open: 0.62, arc: -0.6, by: 0.12, bt: -0.12, bc: 0.7, mc: 1, mw: 0.23, mo: 0, ch: 0.85, wh: 0, head: 0.13, lean: -0.06, up: 0.2, a1: -0.4, a2: -0.3 },
      tired: { open: 0.4, arc: 0.7, by: -0.02, bt: 0.42, bc: 0.2, mc: -0.12, mw: 0.12, mo: 0, ch: 0.3, wh: 0, head: -0.16, lean: 0.08, up: -0.5, a1: -0.12, a2: 0.12 },
    };
    const mixed = {};
    function moodOf(m) {
      if (!Array.isArray(m)) return MOODS[m] || MOODS.calm;
      const a = MOODS[m[0]] || MOODS.calm,
        b = MOODS[m[1]] || MOODS.calm,
        k = clamp(m[2] ?? 0.5, 0, 1);
      for (const n in a) mixed[n] = lerp(a[n], b[n], k);
      return { ...mixed };
    }
    // shut for a moment every few seconds, each person at another time
    const blinks = (t, who) => {
      const n = t / 3.9 + (who === 'old' ? 0.3 : who === 'boy' ? 0.62 : 0),
        f = (n % 1) * 3.9,
        two = rnd(floor(n), 3) > 0.72 ? hump(0.3, 0.36, 0.4, 0.47, f) : 0; // now and then twice
      return t ? max(hump(0.02, 0.08, 0.12, 0.21, f), two) : 0;
    };

    // ── the face
    const INKY = [0.1, 0.07, 0.075],
      SKIN = [0.95, 0.78, 0.62],
      FLESH = { kid: SKIN, boy: [0.97, 0.83, 0.69], old: [0.89, 0.71, 0.55], clay: [0.68, 0.5, 0.39] },
      LINE = { kid: [0.62, 0.33, 0.24], boy: [0.66, 0.37, 0.28], old: [0.52, 0.31, 0.23], clay: [0.3, 0.19, 0.15] },
      HAIR = [0.13, 0.1, 0.115],
      // who: half the breadth, where eyes, brows, nose and mouth sit, how far the eyes are apart, how large they are
      WHO = {
        kid: { w: 1.02, ey: -0.13, by: 0.19, ny: -0.33, my: -0.53, e: 0.43, r: 1 },
        boy: { w: 1.0, ey: -0.15, by: 0.16, ny: -0.35, my: -0.54, e: 0.44, r: 1.06 },
        old: { w: 0.87, ey: 0.05, by: 0.25, ny: -0.2, my: -0.5, e: 0.4, r: 0.62 },
        clay: { w: 0.93, ey: 0.02, by: 0.25, ny: -0.2, my: -0.5, e: 0.4, r: 0.8 },
      };
    const skull = (who) =>
      keep('skull' + who, () => {
        const w = WHO[who].w;
        return Array.from({ length: 22 }, (_, k) => {
          const a = (k / 22) * TAU,
            c = cos(a),
            s = sin(a),
            low = max(0, -s);
          if (who === 'old') return [c * w * (1 - 0.16 * low * low), s * (1 + 0.03 * low)];
          if (who === 'clay') return [c * w * (1 + 0.05 * low * (1 - low) * 4 - 0.1 * low ** 3), s];
          return [c * w * (1 + 0.075 * low * (1 - low) * 4), s * (1 - 0.04 * low)]; // full cheeks
        });
      });
    const FLAT = { flat: true, body: 0, pure: true };
    const oval = (n = 14) => keep('oval' + n, () => E(0, 0, 1, 1, n));
    // an eye whose upper part is hidden by the lid: cut at y = lid (−1 to 1)
    const under = (lid) =>
      lid >= 0.98
        ? oval()
        : keep('eye' + Math.round(lid * 12), () => {
            const l = Math.round(lid * 12) / 12;
            return E(0, 0, 1, 1, 18).map(([x, y]) => [x, y > l ? l + (y - l) * 0.12 : y]);
          });
    function blob(P, x, y, rx, ry, col, a = 1, shape = oval()) {
      P.push(x, y, 0, rx, ry);
      P.fill(shape, { ...FLAT, col, k: 1, a });
      P.pop();
    }
    const line = (P, p, w, col, o = {}) => P.stroke(p, { w, col, k: 1, pure: true, dry: 0.12, even: 0.25, seed: 7, ...o });

    // yaw: how far the head is turned (0: to us, 0.55 as people are painted, below 0: away over the shoulder), gx, gy: where the eyes look
    function visage(P, who, o = {}) {
      const w = WHO[who],
        m = o.m || moodOf(o.mood),
        { yaw = 0.52, gx = 0.25, gy = 0, t = 0, hair = true, lit, face = 1, back = false, tear = 0 } = o,
        large = P.near() * 2, // the height of the head in the picture
        fine = sm(0.32, 0.62, large),
        X = (e) => sin(yaw + e) * w.w * 0.94,
        W = (e) => max(0.2, cos(yaw + e)),
        up = gy * 0.09 + (m.head || 0) * 0.25,
        skin = o.skin || FLESH[who],
        ln = LINE[who],
        blink = o.blink ?? blinks(t, who);
      // ears stand behind the cheeks
      if (!isDark() && !back)
        for (const e of [-1.42, 1.42]) {
          if (cos(yaw + e) < -0.25 || who === 'clay') continue;
          P.push(sin(yaw + e) * w.w * 0.99, w.ey - 0.04 + up * 0.4, 0, 0.15, 0.22);
          P.fill(oval(12), { col: skin, ink: 0.1, key: 0.74, soft: true });
          P.pop();
        }
      const tint = [];
      if (!isDark() && fine > 0) {
        const red = who === 'old' ? [1, 0.7, 0.6] : [1, 0.55, 0.49];
        if (!back && who !== 'clay') for (const e of [-0.8, 0.8]) if (cos(yaw + e) > 0) tint.push([X(e), w.ey - 0.27 + up * 0.7, 0.3 * (0.4 + 0.6 * W(e)), 0.2, red, m.ch * 0.8 * (who === 'old' ? 0.7 : 1), 0.95]);
        // the side away from the light is a little darker, also under the hat
        tint.push([0.25, 0.1, 1.5, 1.55, [0.86, 0.68, 0.62], 0.55 * fine, -0.55]);
        if (o.shade) tint.push([0, 1.05, 1.5, 0.95, [0.7, 0.55, 0.55], o.shade, 0.9]);
        if (lit) {
          const [s, c, k = 0.7] = lit;
          tint.push([s * 0.55, 0.05, 1.35, 1.5, [0.42, 0.38, 0.55], 0.75 * k, -0.7]);
          tint.push([s * 1.05, 0.1, 1.15, 1.35, c || 'fire', 0.34 * k, 1, 'add']);
        }
      }
      F(P, skull(who), { col: skin, ink: 0, ink2: 0.06, key: 0.82, soft: true, tint, body: 0.5 });
      if (isDark()) return;
      if (back) {
        if (hair) backHair(P, who, fine);
        return;
      }
      if (hair) hairOf(P, who, yaw, fine, t, o);
      if (!face) return;

      // eyes
      const open = m.open * (1 - blink),
        r = w.r,
        lidCol = who === 'clay' ? ln : INKY;
      for (const s of [-1, 1]) {
        const e = s * w.e,
          wide = W(e),
          x = X(e) + gx * 0.05,
          y = w.ey + up + gy * 0.04;
        if (cos(yaw + e) < 0.1) continue;
        if (who === 'clay') {
          clayEye(P, x, y, wide, open, o.eye ?? 0, s, large);
          continue;
        }
        if (open < 0.24 || (m.arc < -0.8 && open < 0.5)) {
          // shut: asleep, or smiling
          const b = m.arc * 0.075;
          line(P, [[x - 0.17 * wide * r, y + b * 0.7, 0.7], [x, y - b, 1.1], [x + 0.17 * wide * r, y + b * 0.7, 0.7]], 0.066 * lerp(1.5, 1, fine), INKY); // prettier-ignore
          continue;
        }
        const ry = 0.168 * r * min(1.1, max(open, 0.72)),
          rx = 0.108 * r * (0.55 + 0.45 * wide),
          lid = open >= 0.95 ? 1 : lerp(-0.55, 0.95, (open - 0.24) / 0.71),
          cut = under(lid);
        if (fine > 0.4) blob(P, x - gx * 0.045 * wide, y - gy * 0.03, rx * (1.42 + 0.22 * m.wh), ry * (1.06 + 0.12 * m.wh), [0.99, 0.95, 0.88], fine * (0.65 + 0.35 * m.wh), cut);
        const X1 = x + gx * 0.035 * wide;
        blob(P, X1, y, rx * (1 - 0.12 * m.wh), ry * (1 - 0.08 * m.wh), INKY, 1, cut);
        if (fine > 0.5 && lid > 0.2) {
          // the world is reflected in it: a warm ring below, a light above
          if (large > 1.4) blob(P, X1 + 0.01, y - ry * 0.42, rx * 0.62, ry * 0.36, who === 'old' ? [0.42, 0.29, 0.2] : [0.45, 0.23, 0.15], 0.75);
          const l = lit ? sign(lit[0]) : 1;
          blob(P, X1 + l * rx * 0.34, y + ry * min(0.42, lid * 0.5), rx * 0.3, ry * 0.24, [1, 0.98, 0.92], fine);
          if (m.wh > 0.1 || m.open > 1.1) blob(P, X1 - l * rx * 0.36, y - ry * 0.34, rx * 0.16, ry * 0.13, [1, 0.97, 0.9], 0.85);
        }
        // the lid
        if (fine > 0) {
          const ly = y + ry * (lid >= 0.98 ? 1.0 : lid * 0.98),
            out = s * 0.03 * r;
          line(P, [[x - rx * 1.5, ly - 0.05 * r - (s < 0 ? 0.02 : 0), 0.5], [x + out * 0.3, ly + 0.022, 1.1], [x + rx * 1.55, ly - 0.05 * r - (s > 0 ? 0.02 : 0), 0.55]], 0.05, lidCol, { a: fine }); // prettier-ignore
          if (m.open < 0.7 && large > 1) line(P, [[x - rx * 1.1, y - ry * 1.12, 0.4], [x, y - ry * 1.28, 1], [x + rx * 1.1, y - ry * 1.12, 0.4]], 0.028, ln, { a: 0.55 * fine }); // prettier-ignore
        }
      }
      if (tear > 0 && tear < 1) {
        // one tear, from the outer corner of the eye that is nearer to us: it wells up, runs over the cheek, slowly at first, and is gone at the jaw.
        // `tear` is how far it has come and only ever grows
        const side = yaw < 0 ? 1 : -1,
          a = min(1, tear / 0.25),
          q = clamp((tear - 0.25) / 0.65, 0, 1),
          run = q * q * (1.6 - 0.6 * q),
          gone = clamp((1 - tear) / 0.12, 0, 1),
          x0 = X(side * w.e) + side * 0.09 * W(side * w.e),
          y0 = w.ey + up - 0.17,
          at = (k) => [x0 + side * (0.05 * sin(k * PI) - 0.05 * k * k), y0 - 0.62 * k],
          [x, y] = at(run),
          big = 0.034 + 0.02 * a;
        if (run > 0.04) line(P, [[...at(max(0, run - 0.45)), 0.1], [...at(max(0, run - 0.2)), 0.5], [x, y + big, 0.9]], 0.034, [1, 0.96, 0.92], { a: 0.4 * gone }); // prettier-ignore
        blob(P, x, y, big, big * (1 + 0.35 * min(1, run * 6)), [0.72, 0.84, 0.95], 0.9 * a * gone);
        blob(P, x - 0.3 * big, y + 0.3 * big, big * 0.42, big * 0.42, [1, 1, 1], a * gone);
      }
      if (fine <= 0) {
        if (m.mo > 0.4) blob(P, X(0), w.my + up, 0.1, 0.09, [0.45, 0.12, 0.1]);
        return;
      }
      // brows
      if (who !== 'clay') {
        const white = who === 'old';
        for (const s of [-1, 1]) {
          const e = s * w.e,
            wide = W(e);
          if (cos(yaw + e) < 0.12) continue;
          const x = X(e) + 0.02 * s,
            y = w.by + up + m.by * 0.62,
            inn = y + m.bt * 0.11,
            out = y - m.bt * 0.09 - 0.015,
            mid = (inn + out) / 2 + m.bc * 0.05,
            l = white ? 0.24 : 0.19;
          line(P, [[x - s * l * wide * 0.9, inn, white ? 0.9 : 0.8], [x, mid, 1.15], [x + s * l * wide * 1.05, out - (white ? 0.06 : 0), 0.35]], white ? 0.125 : 0.06, white ? [0.96, 0.94, 0.89] : HAIR, { a: fine, dry: 0.2 }); // prettier-ignore
        }
      }
      // nose, mouth
      const nx = sin(yaw) * w.w * 0.98,
        ny = w.ny + up * 1.1;
      if (who === 'old' || who === 'clay') line(P, [[nx - 0.12, ny + 0.2, 0.3], [nx + 0.03, ny + 0.02, 0.9], [nx - 0.02, ny - 0.05, 1], [nx - 0.11, ny - 0.045, 0.5]], 0.042, ln, { a: 0.8 * fine }); // prettier-ignore
      else line(P, [[nx - 0.04, ny + 0.015, 0.5], [nx + 0.02, ny - 0.02, 1], [nx + 0.065, ny + 0.02, 0.4]], 0.045, ln, { a: 0.8 * fine }); // prettier-ignore
      const x = X(0) * 0.96,
        y = w.my + up * 0.9,
        mw = m.mw * (0.6 + 0.4 * cos(yaw));
      if (who === 'old') oldMouth(P, x, y, m, fine, o, t, large);
      else if (who === 'clay') {
        line(P, [[x - 0.17, y + 0.03 - 0.02, 0.6], [x, y, 1], [x + 0.17, y + 0.03 - 0.02, 0.6]], 0.05, ln, { a: fine }); // prettier-ignore
      } else mouth(P, x, y, m, mw, fine, ln, large);
    }
    const OPEN_MOUTH = way('-1 .32, -.55 .2, 0 .16, .55 .2, 1 .32, .82 -.3, .42 -.82, 0 -.98, -.42 -.82, -.82 -.3');
    function mouth(P, x, y, m, mw, fine, ln, large) {
      if (m.mo > 0.12) {
        const big = m.mc > 0.6;
        P.push(x, y - 0.02, 0, big ? mw : mw * 0.82, (big ? 0.21 : 0.15) * (0.45 + 0.75 * m.mo));
        P.fill(big ? OPEN_MOUTH : oval(12), { ...FLAT, col: [0.48, 0.13, 0.11], k: 1, a: fine, soft: big });
        P.pop();
        if (big && large > 1) blob(P, x + 0.01, y - 0.02 - 0.15 * m.mo, mw * 0.46, 0.055 * m.mo + 0.01, [0.86, 0.36, 0.31], 0.9);
      } else line(P, [[x - mw, y + m.mc * 0.055, 0.45], [x, y - m.mc * 0.045, 1], [x + mw, y + m.mc * 0.055, 0.45]], 0.052, [ln[0] * 0.8, ln[1] * 0.75, ln[2] * 0.75], { a: fine }); // prettier-ignore
    }

    // ── hair. The child's is short and black, with a tuft on top that a red string holds; the boy's is combed for a crown and has come loose
    function hairOf(P, who, yaw, fine, t, o) {
      if (who === 'clay') return;
      const y8 = Math.round(yaw * 8) / 8,
        young = who !== 'old',
        cap = keep('hair' + who + y8, () => {
          const w = WHO[who].w * 1.035,
            p = [],
            f = abs(y8),
            a0 = PI * (1.1 + 0.12 * f), // behind, low in the neck
            a1 = PI * (-0.02 + 0.13 * f);
          for (let k = 0; k <= 14; k++) {
            const a = lerp(a0, a1, k / 14);
            p.push([cos(a) * w, sin(a) * 1.05]);
          }
          // the line over the brow, from the front to the ear
          const from = p[14][0] * 0.96,
            ear = sin(f - 1.12) * w * 0.96;
          for (let k = 0; k <= 8; k++) {
            const u = k / 8,
              x = lerp(from, ear, u);
            if (young) p.push([x, 0.43 + 0.13 * sin(u * PI) - (k % 2 ? 0.075 : 0) + (who === 'boy' ? -0.05 : 0) - 0.12 * u * u]);
            else p.push([k ? x : from * 0.93, 0.52 + 0.24 * sin(min(1, u * 1.15) * PI * 0.8) - 0.16 * u * u]);
          }
          p.push([ear + 0.02, young ? -0.05 : 0.1], [ear - 0.07, young ? -0.22 : -0.1], [ear - 0.13, 0.05]);
          return y8 < 0 ? p.map(([a, b]) => [-a, b]) : p;
        }),
        white = [0.94, 0.92, 0.87];
      if (young && !o.under && who === 'kid') {
        // the tuft
        P.push(-0.12, 1.0, 0.12 * sin(t * 2.1) + 0.1, 1);
        F(P, keep('tuft', () => way('-.1 -.05, -.16 .16, -.26 .33, -.1 .28, -.06 .43, .05 .3, .19 .36, .13 .15, .09 -.05')), { col: HAIR, ink: 0.15, key: 0.7, soft: true, body: 0 }); // prettier-ignore
        S(P, way('-.12 .03 .8, 0 .0 1, .11 .03 .8'), { w: 0.1, col: 'red', dry: 0.05, even: 0.2 });
        P.pop();
      }
      if (!young && !o.under) {
        P.push(-0.34, 1.06, 0, 0.3, 0.27);
        F(P, oval(14), { col: white, ink: 0.06, ink2: 0.2, key: 0.7, soft: true });
        P.pop();
        S(P, way('-.62 .98 .7, -.34 .9 1, -.1 .98 .7'), { w: 0.06, col: 'gold', dry: 0.1, even: 0.2 });
      }
      F(P, cap, { col: young ? HAIR : white, ink: young ? 0.1 : 0.03, ink2: 0.16, key: young ? 0.86 : 0.92, soft: true, body: 0, k: young ? 1 : 0.9 });
      if (fine > 0.6)
        for (let k = 0; k < 4; k++) {
          const u = k / 3,
            f = y8 < 0 ? -1 : 1;
          P.stroke([[f * lerp(-0.62, 0.42, u), 0.72 + 0.16 * sin(u * PI), 0.4], [f * lerp(-0.75, 0.5, u), 0.56, 1], [f * lerp(-0.8, 0.52, u), 0.36 + 0.1 * u, 0.3]], { w: 0.022, col: young ? [0.36, 0.3, 0.33] : [0.62, 0.6, 0.58], k: 1, a: 0.5 * fine, dry: 0.6, seed: k, pure: true }); // prettier-ignore
        }
    }
    function backHair(P, who, fine) {
      const white = who === 'old',
        col = white ? [0.94, 0.92, 0.87] : HAIR;
      F(P, keep('backhair' + who, () => way('-1.03 .1, -.86 .62, -.45 .98, 0 1.07, .45 .98, .86 .62, 1.03 .1, .93 -.4, .62 -.72, .3 -.62, 0 -.82, -.3 -.62, -.62 -.72, -.93 -.4').map(([x, y]) => [x * WHO[who].w, y])), { col, ink: white ? 0.03 : 0.1, ink2: 0.16, key: 0.88, soft: true, body: 0 }); // prettier-ignore
      if (white) {
        P.push(0, 0.98, 0, 0.32, 0.28);
        F(P, oval(14), { col, ink: 0.06, ink2: 0.2, key: 0.72, soft: true });
        P.pop();
        S(P, way('-.3 .84 .8, 0 .76 1, .3 .84 .8'), { w: 0.07, col: 'gold', dry: 0.1, even: 0.2 });
      } else if (who === 'kid') S(P, way('-.16 1.03 .8, 0 .98 1, .16 1.03 .8'), { w: 0.1, col: 'red', dry: 0.1 });
      if (fine > 0.4) for (const x of [-0.5, -0.17, 0.2, 0.52]) P.stroke([[x * 0.5, 0.95, 0.4], [x, 0.3, 1], [x * 0.9, -0.5, 0.3]], { w: 0.03, col: white ? [0.62, 0.6, 0.58] : [0.36, 0.3, 0.33], k: 1, a: 0.5 * fine, dry: 0.6, pure: true, seed: 3 }); // prettier-ignore
    }

    // ── the master's beard, long and white. It follows the head late (sway), and long hairs hang over it
    const beards = (q) =>
      keep('beard' + Math.round(q * 10), () => {
        const s = Math.round(q * 10) / 10;
        return way('-.46 -.34, -.6 -.7, -.56 -1.3, -.38 -2.1, -.1 -2.95, .1 -3.5, .3 -2.85, .52 -2.05, .62 -1.25, .58 -.66, .44 -.36, .2 -.42, 0 -.36, -.2 -.42').map(([x, y]) => [x + s * 0.5 * max(0, -y - 0.6) ** 1.3 * 0.36, y]); // prettier-ignore
      });
    function oldMouth(P, x, y, m, fine, o, t, large) {
      const s = (o.beard || 0) * 2 + 0.16 * sin(t * 1.15) * (o.t0 === undefined ? 1 : 0.5) + (o.wind || 0) * -0.5,
        white = [0.965, 0.945, 0.9];
      P.push(x * 0.72, 0.1 + y + 0.5);
      F(P, beards(clamp(s, -1.5, 1.5)), { col: white, ink: 0, ink2: 0.1, soft: true, key: 0.96, body: 0.3, tint: fine > 0.4 ? [[-0.5, -1.2, 0.55, 1.7, [0.78, 0.76, 0.82], 0.7, 1]] : undefined }); // prettier-ignore
      if (fine > 0.4)
        for (const [a, l] of [[-0.3, 1.9], [-0.1, 2.6], [0.12, 2.8], [0.32, 2.0]]) P.stroke([[a * 0.9, -0.62, 0.4], [a + s * 0.12, -1.15, 1], [a * 0.5 + 0.08 + s * 0.4, -l, 0.3]], { w: 0.03, col: [0.6, 0.57, 0.56], k: 1, a: 0.6 * fine, dry: 0.65, pure: true, seed: 9 }); // prettier-ignore
      P.pop();
      // the mouth hides under two long moustaches; one sees only whether it smiles
      if (m.mo > 0.3) blob(P, x, y - 0.1, 0.13, 0.05 + 0.08 * m.mo, [0.5, 0.17, 0.14], fine);
      else line(P, [[x - 0.12, y - 0.08 + m.mc * 0.04, 0.5], [x, y - 0.1 - m.mc * 0.03, 1], [x + 0.12, y - 0.08 + m.mc * 0.04, 0.5]], 0.05, [0.45, 0.22, 0.17], { a: fine }); // prettier-ignore
      for (const q of [-1, 1])
        P.stroke([[x + q * 0.02, y + 0.07, 0.8], [x + q * 0.25, y + 0.03 + m.mc * 0.03, 1.2], [x + q * 0.42, y - 0.2, 0.9], [x + q * 0.46 + s * 0.12, y - 0.62, 0.3]], { w: 0.13, col: white, k: 1, pure: false, dry: 0.12, seed: 4 }); // prettier-ignore
      // years: at the corners of the eyes, on the brow
      if (large > 0.9) {
        const a = 0.5 * sm(0.9, 1.6, large);
        for (const [p, w] of [
          [[[-0.52, 0.02, 0.4], [-0.62, 0.06, 1]], 0.022], [[[-0.51, -0.05, 0.4], [-0.62, -0.08, 1]], 0.022], // prettier-ignore
          [[[0, 0.52, 0.3], [0.25, 0.55, 1], [0.5, 0.51, 0.3]], 0.024], [[[-0.1, -0.2, 0.4], [-0.02, -0.3, 1], [0.0, -0.42, 0.3]], 0.024], // prettier-ignore
        ])
          line(P, p, w, LINE.old, { a });
      }
    }

    // ── a clay soldier near: he is tired, and behind his eyes there is a little fire
    function clayEye(P, x, y, wide, open, eye, s, large) {
      const o = clamp(open, 0.12, 1),
        rx = 0.19 * (0.5 + 0.5 * wide),
        ry = 0.115 * (0.35 + 0.65 * o),
        almond = keep('almond', () => way('-1 -.05, -.5 .62, 0 .85, .5 .62, 1 -.12, .5 -.72, 0 -.9, -.5 -.65')); // prettier-ignore
      P.push(x, y, 0, rx, ry);
      P.fill(almond, { ...FLAT, col: [0.13, 0.075, 0.06], k: 1, soft: true, tint: eye > 0.02 ? [[0, -0.2, 1.05, 1.15, [1.25, 0.5, 0.12], 0.95 * eye, 1, 'over'], [0, -0.25, 0.55, 0.62, [1.6, 1.15, 0.5], 0.9 * eye, 0.9, 'over']] : undefined }); // prettier-ignore
      P.pop();
      line(P, [[x - rx * 1.15, y - 0.01 + (s > 0 ? 0.02 : -0.03), 0.6], [x, y + ry * 0.95, 1.1], [x + rx * 1.15, y - 0.01 + (s < 0 ? 0.02 : -0.03), 0.6]], 0.052, LINE.clay); // prettier-ignore
      line(P, [[x - rx * 0.9, y - ry * 1.5, 0.4], [x, y - ry * 1.95, 1], [x + rx * 0.9, y - ry * 1.5, 0.4]], 0.03, LINE.clay, { a: 0.6 }); // prettier-ignore
      // mild brows, a little higher in the middle
      line(P, [[x - s * rx * 1.05, y + 0.26, 0.7], [x, y + 0.27, 1.15], [x + s * rx * 1.35, y + 0.15, 0.4]], 0.07, LINE.clay, { dry: 0.25 }); // prettier-ignore
      if (eye > 0.05) P.glow(x, y, 0.62, 'fire', 0.34 * eye);
    }

    // ── the straw hat, turned towards us or away: tip 1 we look onto it, 0 at its rim, −1 from below into it. `part`: 'behind' the head or before it ('front'), both if not given
    function hat3(P, x, y, s, turn, tip, o = {}) {
      const T1 = Math.round(clamp(tip, -1.6, 1) * 64) / 64,
        behind = o.part === 'behind',
        front = o.part === 'front',
        g = keep('hat3' + T1, () => {
          const deep = T1 > 0 ? 0.054 * T1 : 0.074 * T1,
            b = (u) => -0.012 - deep * (1 - u * u), // the near rim
            top = way('-.38 -.012, -.27 .052, -.17 .12, -.08 .2, -.03 .24, 0 .248, .03 .24, .08 .2, .17 .12, .27 .052, .38 -.012'),
            us = [0.8, 0.55, 0.28, 0, -0.28, -0.55, -0.8];
          return {
            all: [...top, ...us.map((u) => [u * 0.38, b(u)])],
            rim: [-0.985, -0.8, -0.5, -0.2, 0.2, 0.5, 0.8, 0.985].map((u) => [u * 0.38, b(u), abs(u) > 0.9 ? 0.5 : 1]),
            far: [-0.97, -0.8, -0.5, -0.2, 0.2, 0.5, 0.8, 0.97].map((u) => [u * 0.38, -0.012 + deep * (1 - u * u), abs(u) > 0.9 ? 0.4 : 1]),
            in1: E(0, -0.012, 0.372, abs(deep) + 0.002, 24),
            rays: [-0.31, -0.24, -0.16, -0.08, 0.01, 0.1, 0.18, 0.26, 0.32].map((u) => [[u * 0.08, 0.232, 0.5], [u * 0.55, 0.115 + 0.02 * (1 - abs(u) * 3), 1], [u * 1.05, b(u / 0.36) + 0.012, 0.5]]), // prettier-ignore
            rings: [0.35, 0.62, 0.84].map((v) => [-1, -0.6, -0.2, 0.2, 0.6, 1].map((u) => [u * 0.36 * v, lerp(0.232, b(u) + 0.006, v) - 0.004, 0.8])),
            ribs: [-0.95, -0.7, -0.4, -0.12, 0.12, 0.4, 0.7, 0.95].map((u) => [[u * 0.1, -0.012 + 0.02, 0.5], [u * 0.36, -0.012 + 0.95 * abs(deep) * sqrt(1 - u * u) * (abs(u) > 0.5 ? 0.6 : 0.96), 1]]), // prettier-ignore
          };
        }),
        near = P.near() * s,
        fine = sm(1.8, 4.5, near),
        col = o.col || 'straw',
        k = o.k ?? 1;
      P.push(x, y, turn, s);
      if (!behind) F(P, g.all, { col, ink: 0.0, ink2: 0.24, key: 0.9, k, tint: isDark() ? undefined : [[-0.28, 0.02, 0.34, 0.26, [0.74, 0.55, 0.42], 0.6, 1], [0.1, 0.15, 0.14, 0.12, [1, 0.85, 0.5], 0.14, 1, 'add']] }); // prettier-ignore
      if (!isDark()) {
        if (!behind) g.rays.forEach((r, i) => (fine > 0.2 || i % 2 === 0) && S(P, r, { w: 0.013, col: [0.5, 0.35, 0.15], a: 0.62, dry: 0.6, seed: i + 2, k }));
        if (fine > 0.2 && !behind) for (const r of g.rings) S(P, r, { w: 0.008, col: [0.56, 0.4, 0.18], a: 0.6 * fine, dry: 0.75, seed: 5, k });
        if (T1 < -0.05 && !front) {
          F(P, g.in1, { col: [0.5, 0.34, 0.17], ink: 0.28, ink2: 0.05, key: 0.84, k, body: 0.3 });
          if (fine > 0) for (const r of g.ribs) S(P, r, { w: 0.01, col: [0.32, 0.2, 0.1], a: 0.6 * fine, dry: 0.4, seed: 3, k });
          S(P, g.far, { w: 0.011, col: 'red', k: o.red ?? 1, dry: 0.15, even: 0.2, seed: 2, a: 0.85 });
        }
        if (!behind) S(P, g.rim, { w: T1 < -0.05 ? 0.018 : 0.03, col: 'red', k: o.red ?? 1, dry: 0.08, even: 0.15, seed: 2 });
      }
      P.pop();
    }

    // ── small things one holds. s: how large, about
    const BRUSH = way('-.03 -.5, -.036 .3, .036 .3, .03 -.5'),
      TUFT = way('-.045 .3, -.055 .42, -.02 .56, .012 .66, .035 .54, .055 .42, .045 .3'),
      SHARD = way('-.5 -.32, -.56 .06, -.38 .36, -.02 .42, .2 .3, .46 .34, .5 -.02, .34 -.2, .3 -.4, -.1 -.36'),
      SHIP = [way('-.52 .16, -.3 -.14, .3 -.14, .52 .16, .16 .06, 0 .42, -.16 .06'), way('-.52 .16, 0 -.02, .52 .16, .3 -.14, -.3 -.14'), way('0 .42 .6, .0 .06 1')],
      SHEET = way('-.42 -.3, -.44 .3, -.1 .33, .43 .29, .42 -.31, .05 -.28');
    function thing(P, name, x, y, s, t = 0, o = {}) {
      P.push(x, y, o.turn || 0, s);
      if (name === 'spark') {
        F(P, keep('sparkstick', () => way('-.018 -.35, -.014 .62, .014 .62, .018 -.35')), { col: [0.45, 0.29, 0.15], key: 0.75, body: 0 });
        if (!isDark()) cast.sizzle(P, 0, 0.66, 0.26, t, o.light ?? 1);
      } else if (name === 'lamp') cast.lamp(P, 0, 0.1, 1.5, t, o.light ?? 1);
      else if (name === 'brush') {
        F(P, BRUSH, { col: [0.62, 0.42, 0.2], ink: 0.05, ink2: 0.25, key: 0.75, body: 0 });
        F(P, TUFT, { col: o.col || HAIR, ink: 0.1, key: 0.9, soft: true, body: 0 });
        S(P, way('-.04 .29 1, .04 .29 1'), { w: 0.05, col: 'gold', dry: 0, even: 0.1 });
      } else if (name === 'shard') {
        // `flip`: 1 the outside with the plates, −1 the inside with the ring of the master
        const f = o.flip ?? 1;
        P.push(0, 0, 0, abs(f) < 0.07 ? 0.07 : abs(f), 1);
        F(P, SHARD, { col: [0.6, 0.41, 0.31], ink: f > 0 ? 0.3 : 0, ink2: f > 0 ? 0.55 : 0.25, key: 0.93, soft: true, body: 0.4, tint: [[0.4, 0.3, 0.7, 0.6, [1, 0.8, 0.55], 0.2, 1, 'add'], [-0.35, -0.3, 0.6, 0.5, [0.55, 0.45, 0.5], 0.7, 1]] }); // prettier-ignore
        if (f > 0) for (let k = 0; k < 9; k++) F(P, E(-0.27 + (k % 3) * 0.25, -0.2 + floor(k / 3) * 0.21, 0.09, 0.075, 4, 0.78), { col: 'pale', k: 0.55, ink: 0.15, key: 1.05, body: 0.3 }); // prettier-ignore
        else {
          S(P, keep('makersmark', () => Array.from({ length: 25 }, (_, k) => [cos((k / 24) * TAU * 0.95 + 1.8) * 0.18, sin((k / 24) * TAU * 0.95 + 1.8) * 0.18, 1])), { w: 0.055, raw: true, even: 0.3, dry: 0.12, col: 'gold', k: 1, seed: 3 }); // prettier-ignore
          if (o.light) P.glow(0, 0, 0.6, 'gold', 0.35 * o.light);
        }
        for (const l of ['-.5 .02 .4, -.3 .08 1, -.2 -.02 .5', '.2 .28 .4, .12 .1 1, .2 .0 .3']) S(P, keep('shardl' + l, () => way(l)), { w: 0.022, col: [0.25, 0.15, 0.12], a: 0.7, dry: 0.2, seed: 1 }); // prettier-ignore
        P.pop();
      } else if (name === 'boat') {
        F(P, SHIP[0], { col: 'white', ink: 0.02, ink2: 0.14, key: 0.36, body: 0.6 });
        F(P, SHIP[1], { col: 'white', ink: 0.12, ink2: 0.22, key: 0.52, body: 0.6 });
        S(P, SHIP[2], { w: 0.018, a: 0.6, dry: 0.3 });
      } else if (name === 'hat') hat3(P, 0, 0, 1.5, 0, o.tip ?? 1);
      else if (name === 'paper') {
        F(P, SHEET, { col: 'white', ink: 0, ink2: 0.08, key: 0.95, body: 0.8, tint: [[0, -0.02, 0.05, 0.5, [0.8, 0.76, 0.7], 0.5, 1]] });
        if (!isDark()) for (const [k, l] of [[0, 0.3], [1, 0.24], [2, 0.3]]) P.stroke([[-0.3 + k * 0.24, 0.17, 0.7], [-0.29 + k * 0.24, 0.17 - l, 1]], { w: 0.03, a: 0.7, dry: 0.7, seed: k }); // prettier-ignore
      }
      P.pop();
    }

    // ── head and shoulders
    const BUST = {
        kid: way('-.42 -.72, -.95 -1.12, -1.42 -1.6, -1.72 -2.5, -1.95 -4.6, 1.8 -4.6, 1.6 -2.5, 1.34 -1.6, .92 -1.12, .42 -.72'),
        boy: way('-.42 -.74, -.98 -1.12, -1.4 -1.6, -1.75 -2.5, -2.2 -4.6, 2.05 -4.6, 1.65 -2.5, 1.32 -1.6, .95 -1.12, .42 -.74'),
        old: way('-.5 -.6, -1.25 -.92, -1.95 -1.5, -2.3 -2.5, -2.5 -4.8, 2.2 -4.8, 2.0 -2.5, 1.65 -1.55, 1.05 -1.02, .5 -.7'),
        clay: way('-.5 -.72, -1.3 -1.02, -1.95 -1.5, -2.2 -2.5, -2.2 -4.8, 2.2 -4.8, 2.2 -2.5, 1.95 -1.5, 1.3 -1.02, .5 -.72'),
      },
      COAT = { kid: 'red', boy: 'gold', old: 'indigo', clay: [0.46, 0.35, 0.3] },
      // the coat is crossed over the breast, left over right
      LAPEL = [way('-.62 -.78, -.3 -1.5, .1 -2.3, .62 -3.4, .98 -3.4, .5 -2.2, .1 -1.45, -.24 -.72'), way('.6 -.78, .42 -1.25, .12 -1.85, -.16 -1.45, .06 -1.1, .26 -.74')],
      SHIRT = way('-.36 -.6, -.24 -1.02, .04 -1.5, .24 -1.05, .36 -.6, 0 -.78');
    // o.gaze is a point of the scene; says how the head turns to it: [yaw, how far up, gx, gy]
    function turnTo(P, gaze, base = 0.52) {
      if (!gaze) return null;
      const [hx, hy] = P.at(0, 0),
        [ax, ay] = P.at(1, 0),
        ux = ax - hx,
        uy = ay - hy,
        l = hypot(ux, uy) || 1,
        dx = gaze[0] - hx,
        dy = gaze[1] - hy,
        side = (dx * ux + dy * uy) / l,
        d = hypot(dx, dy) || 1,
        a = clamp(side / d, -1, 1),
        up = clamp(dy / d, -1, 1),
        near = min(1, d / (l * 2));
      return [lerp(base, clamp(base + 0.5 * (a - 0.5), -0.75, 0.86), near), up * near, clamp(a * 1.15, -1, 1) * near, up * near];
    }
    function close(P, who, x, y, size, o = {}) {
      const { turn = 1, t = stage.t, won, lean = 0 } = o,
        m = moodOf(o.mood),
        old = who === 'old',
        hatOn = o.hatOn ?? (who === 'kid' ? 1 : 0),
        breath = sin(t * 1.55 + (old ? 1 : 0)),
        col = o.col || COAT[who],
        lit = o.lit && [o.lit[0] * turn, o.lit[1] || 'fire', o.lit[2] ?? 0.7],
        s = size / 2,
        g = o.gaze && P.at(...o.gaze);
      P.push(x, y, 0, s * turn, s);
      P.push(0, 0.025 * breath + (m.up || 0) * 0.02, -lean - m.lean * 0.6);
      const to = turnTo(P, g) || [o.yaw ?? 0.42, 0, 0.3, m.head > 0.05 ? 0.35 : m.head < -0.05 ? -0.5 : 0],
        look = (o.look || 0) + to[1] * 0.26 + m.head * 0.5,
        tip = o.tip ?? clamp(-0.75 - look * 1.6, -1.5, -0.35),
        side = lit ? [[lit[0] * 0.5, -2.2, 2.6, 2.4, [0.4, 0.36, 0.55], 0.7 * lit[2], -0.8], [lit[0] * 2.1, -1.5, 2.0, 2.4, lit[1], 0.3 * lit[2], 1, 'add']] : []; // prettier-ignore
      // what is behind the head
      if (who === 'kid' && o.scarfOn !== 0) {
        const wave = (u) => sin(t * 2.3 - u * 3.4) * 0.16 * u;
        S(P, [0, 0.25, 0.5, 0.75, 1].map((u) => [-0.6 - u * 2.1, -0.95 - u * 0.75 + wave(u) + 0.25 * u * (o.wind || 0.2), 0.75 + 0.5 * sin(u * PI)]), { w: 0.62, col, dry: 0.16, seed: 5 }); // prettier-ignore
      }
      // the hat sits on the head: its inside behind it, the near half of the straw before it. From below one sees more of the brow
      const hat = (part) => {
        if (!hatOn || (isDark() && tip <= 0)) return;
        const u = min(0, tip),
          s1 = 7.4 * hatOn,
          brow = lerp(0.53, old ? 0.8 : 0.78, clamp(-u / 0.8, 0, 1));
        hat3(P, -0.05, tip > 0 ? 0.62 : brow + s1 * (0.012 + 0.074 * u), s1, 0.03 + (o.hatTilt || 0), tip, { part });
      };
      if (tip <= 0) {
        P.push(0, -0.75, look);
        P.push(0, 0.75);
        hat('behind');
        P.pop();
        P.pop();
      }
      // shoulders and coat, drawn up in fear, hanging when tired
      P.push(0, -(m.up || 0) * -0.1 - 0.03 * breath);
      const neck = way('-.34 -.5, -.36 -1.3, .3 -1.3, .3 -.5');
      if (who !== 'clay') F(P, neck, { col: FLESH[who], ink: 0.1, ink2: 0.3, key: 0.6, tint: [[0, -0.75, 0.9, 0.5, [0.62, 0.45, 0.45], 0.8, 0.8]] });
      F(P, BUST[who], { col, ink: 0, ink2: 0.3, soft: true, key: 0.66, rim: 0.12, rimA: 0.16, tint: [[0.1, -0.75, 1.5, 1.0, [0.5, 0.36, 0.45], 0.6, 1], ...side] }); // prettier-ignore
      if (who === 'clay') armour(P, lit);
      else {
        if (!old) F(P, SHIRT, { col: 'white', k: 0.9, ink: 0.06, ink2: 0.2, key: 0.8, body: 0.3 });
        if (who === 'kid') S(P, way('-.1 -1.2 .6, .2 -2.0 1, .5 -2.7 1, .74 -4 .6'), { w: 0.07, a: 0.7, dry: 0.35, seed: 2 });
        if (who === 'boy') for (const l of [LAPEL[1], LAPEL[0]]) F(P, l, { col: HAIR, ink: 0.02, ink2: 0.15, soft: true, key: l === LAPEL[0] ? 0.9 : 0.78, body: 0.2 });
        // folds where the arms begin
        for (const p of [
          [[-1.2, -1.6, 0.3], [-1.28, -2.3, 1], [-1.18, -3.3, 0.4]], [[1.14, -1.7, 0.3], [1.2, -2.4, 1], [1.08, -3.3, 0.4]], // prettier-ignore
          [[-0.75, -1.5, 0.3], [-0.6, -2.1, 1], [-0.28, -2.7, 0.3]], [[0.95, -1.35, 0.3], [0.8, -1.8, 1], [0.55, -2.15, 0.3]], // prettier-ignore
        ])
          S(P, p, { w: 0.05, a: 0.5, dry: 0.5, seed: 2 });
        if (old) S(P, keep('closemark', () => Array.from({ length: 25 }, (_, k) => [1.5 + 0.22 * cos((k / 24) * TAU), -2.15 + 0.22 * sin((k / 24) * TAU), 1])), { w: 0.07, col: 'gold', dry: 0.12, even: 0.3, raw: true, seed: 3 }); // prettier-ignore
        if (won?.[0] && who === 'kid') S(P, way('-.24 -.72 .8, .1 -1.45 1, .5 -2.2 1, .98 -3.4 1'), { w: 0.06, col: 'gold', part: won[0], dry: 0.15 });
      }
      if (who === 'kid' && o.scarfOn !== 0) {
        F(P, way('-.86 -.78, -.9 -1.08, -.5 -1.36, .06 -1.44, .6 -1.32, .88 -1.04, .8 -.74, .4 -.86, 0 -.92, -.42 -.86'), { col, ink: 0, ink2: 0.18, soft: true, key: 0.88, tint: [[0, -0.7, 0.95, 0.42, [0.5, 0.3, 0.35], 0.75, 1], ...side] }); // prettier-ignore
        for (const p of [way('-.8 -.98 .3, -.3 -1.22 1, .3 -1.24 .4'), way('.76 -.92 .3, .5 -1.12 1, .1 -1.12 .3')]) S(P, p, { w: 0.045, a: 0.5, dry: 0.5, seed: 4 });
        if (won?.[0]) S(P, way('-.88 -1.06 1, -.5 -1.34 1, .06 -1.42 1, .6 -1.3 1, .87 -1.04 1'), { w: 0.05, col: 'gold', part: won[0], dry: 0.15 });
      }
      P.pop();
      // the head
      P.push(0, -0.75, look);
      P.push(0, 0.75);
      if (who === 'clay') clayHead(P, m, to, t, lit, o);
      else visage(P, who, { m, yaw: to[0], gx: to[2], gy: to[3], t, lit, blink: o.blink, under: hatOn > 0, shade: hatOn ? 0.45 : 0, tear: o.tear, beard: (o.beard || 0) - look * 0.4, back: o.back, wind: o.wind, hair: true }); // prettier-ignore
      hat('front');
      if (who === 'boy' && (o.crownOn ?? 1)) {
        P.push(0, 0.02, -(o.tilt ?? 0.1), 6.4);
        P.push(0, -0.125);
        cast.crown(P, { sway: o.sway ?? sin(t * 1.4) * 0.4 });
        P.pop();
        P.pop();
      }
      P.pop();
      P.pop();
      const h = P.at(1.05, -2.7);
      P.pop();
      P.pop();
      return h;
    }
    const CUFF = way('-.55 -.52, -.9 -1.1, -1.25 -2.6, 1.0 -2.6, .8 -1.1, .52 -.5, .2 -.62, -.2 -.62');
    function cuff(P, col, won) {
      F(P, CUFF, { col, ink: 0.02, ink2: 0.3, soft: true, key: 0.98, tint: [[0, -0.5, 0.7, 0.35, [0.45, 0.3, 0.4], 0.8, 1]] });
      if (won?.[0]) S(P, way('-.58 -.62 1, -.2 -.72 1, .2 -.72 1, .56 -.6 1'), { w: 0.06, col: 'gold', part: won[0], dry: 0.12 });
      S(P, way('-.3 -1 .3, -.45 -1.7 1, -.5 -2.4 .4'), { w: 0.05, a: 0.45, dry: 0.5, seed: 2 });
    }

    // a finger, a thumb: a soft band with a round tip along points x, y, how wide
    const thick = (p) => {
      const q = p.length > 2 ? stage.P.curve(p, false, 4) : p,
        n = q.length,
        a = [],
        b = [];
      q.forEach((e, i) => {
        const f = q[min(n - 1, i + 1)],
          c = q[max(0, i - 1)],
          l = hypot(f[0] - c[0], f[1] - c[1]) || 1,
          nx = -(f[1] - c[1]) / l,
          ny = (f[0] - c[0]) / l,
          r = e[2] / 2;
        a.push([e[0] + nx * r, e[1] + ny * r]);
        b.unshift([e[0] - nx * r, e[1] - ny * r]);
        if (i === n - 1) for (const u of [0.5, 1, 1.57, 2.1, 2.64]) a.push([e[0] + (nx * cos(u) + ny * sin(u)) * r, e[1] + (ny * cos(u) - nx * sin(u)) * r]);
      });
      return [...a, ...b];
    };
    // ln: a line for the nail or the joints
    function finger(P, p, skin, key, o = {}) {
      const q = o.id ? keep(o.id, () => thick(p)) : thick(p);
      F(P, q, { col: skin, ink: 0, ink2: 0.05, key, body: 0.3, tint: o.tint });
      const e = p[p.length - 1],
        d = p[p.length - 2],
        l = hypot(e[0] - d[0], e[1] - d[1]) || 1,
        c = (e[0] - d[0]) / l,
        s = (e[1] - d[1]) / l,
        r = e[2];
      if (o.nail) S(P, [[e[0] + c * r * 0.1 - s * r * 0.24, e[1] + s * r * 0.1 + c * r * 0.24, 0.5], [e[0] + c * r * 0.3, e[1] + s * r * 0.3, 1], [e[0] + c * r * 0.1 + s * r * 0.24, e[1] + s * r * 0.1 - c * r * 0.24, 0.5]], { w: 0.03, col: o.line, k: 1, pure: true, a: 0.6, dry: 0.1, even: 0.2, seed: 1 }); // prettier-ignore
    }
    // ── the head of a clay soldier, and his armour
    const CRACKS = ['-.5 .75 .3, -.36 .52 1, -.44 .34 .7, -.3 .12 .3', '.5 -.35 .3, .62 -.52 1, .5 -.72 .6, .56 -.86 .3', '-.72 -.2 .4, -.6 -.32 1, -.66 -.46 .3'].map(way);
    function clayHead(P, m, to, t, lit, o) {
      const eye = o.eye ?? 0.6,
        c = FLESH.clay;
      // his hair is wound into a knot, a little to one side
      P.push(0.22, 1.16, -0.14, 0.33, 0.36);
      F(P, oval(14), { col: [0.42, 0.29, 0.23], ink: 0.1, ink2: 0.4, key: 0.7, soft: true });
      P.pop();
      S(P, way('-.12 .98 .8, .2 .93 1, .5 .96 .8'), { w: 0.1, col: [0.3, 0.17, 0.12], dry: 0.15, even: 0.2 });
      visage(P, 'clay', { m: { ...m, open: m.open * 0.72 }, yaw: to[0] * 0.55, gx: to[2], gy: to[3], t, lit, eye, blink: o.blink, hair: false, skin: c });
      if (isDark()) return;
      F(P, keep('clayhair', () => way('-.98 .1, -.9 .55, -.55 .92, 0 1.05, .55 .92, .9 .55, .97 .12, .8 .42, .45 .62, .05 .68, -.4 .62, -.78 .4')), { col: [0.42, 0.29, 0.23], ink: 0.12, ink2: 0.3, key: 0.88, soft: true, body: 0.4 }); // prettier-ignore
      for (const x of [-0.6, -0.3, 0, 0.3, 0.6]) S(P, [[x * 1.2, 0.62 - x * x * 0.5, 0.3], [x * 0.8, 0.86, 1], [x * 0.3 + 0.12, 1.0, 0.4]], { w: 0.03, col: [0.24, 0.14, 0.11], a: 0.7, dry: 0.4, seed: 4 }); // prettier-ignore
      const mx = sin(to[0] * 0.55) * 0.88;
      for (const q of [-1, 1]) line(P, [[mx + q * 0.03, -0.36, 0.8], [mx + q * 0.2, -0.39, 1.1], [mx + q * 0.36, -0.5, 0.8], [mx + q * 0.42, -0.44, 0.3]], 0.085, LINE.clay, { dry: 0.25 }); // prettier-ignore
      line(P, [[mx - 0.02, -0.7, 0.8], [mx, -0.86, 0.5]], 0.07, LINE.clay, { dry: 0.3 });
      for (const k of CRACKS) line(P, k, 0.032, [0.2, 0.11, 0.09], { a: 0.85, dry: 0.15 });
      if (eye > 0.05) for (const k of CRACKS.slice(0, 1)) line(P, k, 0.02, [1.2, 0.5, 0.14], { a: 0.55 * eye });
    }
    // for the figure of story/figures.js: his head with radius 1
    const clayAlone = (P, o) => {
      const m = moodOf(o.mood),
        g = o.gazeAt && turnTo(P, o.gazeAt);
      clayHead(P, m, g || [0, 0, 0, -0.2], o.t ?? stage.t, null, { eye: o.eye });
    };
    function armour(P, lit) {
      const side = lit ? [[lit[0] * 2.1, -1.5, 2.0, 2.4, lit[1], 0.24 * lit[2], 1, 'add']] : [];
      // a thick roll of cloth round the neck
      F(P, way('-.78 -.76, -.84 -1.04, -.44 -1.3, .1 -1.34, .62 -1.22, .84 -.98, .76 -.72, .3 -.86, -.3 -.88'), { col: [0.55, 0.42, 0.35], ink: 0.02, ink2: 0.25, soft: true, key: 0.92, tint: side }); // prettier-ignore
      S(P, way('-.72 -.98 .4, -.2 -1.14 1, .5 -1.08 .4'), { w: 0.05, a: 0.5, dry: 0.4, seed: 3 });
      for (let r = 0; r < 4; r++)
        for (let k = -3; k <= 3; k++) {
          const X = k * 0.5 + (r % 2 ? 0.03 : 0),
            Y = -1.72 - r * 0.6;
          if (abs(X) > 1.3 + r * 0.18) continue;
          F(P, keep('plate' + k + r, () => E(X, Y, 0.31, 0.34, 4, 0.785).map(([a, b], i) => [a + 0.02 * rnd(i, k + 9), b + 0.02 * rnd(i, r + 5)])), { col: [0.62, 0.47, 0.38], ink: 0.12, ink2: 0.35, key: 0.72 + ((k + r) & 1) * 0.12, body: 0.5, tint: side }); // prettier-ignore
          P.dot(X - 0.1, Y + 0.13, 0.03, 0.03, [0.86, 0.72, 0.52], 0.8);
          P.dot(X + 0.1, Y + 0.13, 0.03, 0.03, [0.86, 0.72, 0.52], 0.8);
        }
    }
    return { visage, moodOf, turnTo, close, thing, hat3, finger, clayHead: clayAlone, FLESH, HAIR };
  })(),
);
