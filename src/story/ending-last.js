// ───────── the end of the last night. Nobody fights any more. The player draws one last ring, as large as they like; it goes up and takes the roof
// with it. Under the open sky everything goes up that was ever drawn in this game, and the army looks up and gets its colours back.
//   skyEnding(next) → { skip() }     emits `ending`: 'draw', 'again' and 'close' (nothing happens for a while: the words come back), 'small' (a shut ring that is too small), 'closed', 'open', 'look', 'great', 'colours', 'over'
//   ending.boy = { x, z }            the last ring goes round this place if the player does not draw one (story/ending.js sets it)
function lastNight() {
  return place?.id === 'palace' && night.kind === 'night';
}
const ending = (() => {
  const me = { boy: null, done: false, phase: '', quiet: false, sink: 0 }, // quiet: his weapons are gone; sink 0 to 1: gate and drum towers go into the floor
    flood = new Float32Array(4), // middle, how far the colours have come, how strong
    dyes = new Float32Array(15),
    shape = new Float32Array(48).fill(1), // how far the last ring reaches in every direction
    LEAST = 30, // square metres: whatever looks like a ring is taken
    AROUND = 16; // … and so many metres it is long at least
  let t = 0,
    next = null,
    ring = null,
    drawn = 0,
    still = 0, // how long the last line has not grown (s)
    told = 0, // when the words stood there last
    small = 0, // when he heard last that a ring is too small
    view = { x: 0, z: 0, D: 46, p: 0.95 },
    up = 0,
    veil = null,
    said = {};
  const say1 = (what) => {
    if (said[what]) return;
    said[what] = true;
    emit('ending', what);
  };
  const go = (phase) => {
    me.phase = phase;
    t = 0;
  };
  function curtainOf(col, alpha, sec) {
    if (!hasScreen) return;
    if (!veil) {
      veil = document.createElement('div');
      veil.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;z-index:5';
      document.body.append(veil);
      veil.offsetWidth;
    }
    veil.style.transition = `opacity ${sec}s ease-in-out`;
    if (col) veil.style.background = col;
    veil.style.opacity = alpha;
  }

  if (hasScreen) {
    const css = document.createElement('style');
    css.textContent = 'body.hushed #hud,body.hushed #words,body.hushed #air{opacity:0!important;transition:opacity .5s}';
    document.head.append(css);
  }

  // ── the moment the Emperor falls: everybody stops
  on('win', () => {
    if (!lastNight()) return;
    // nothing flies in front of the boy any more, and nothing stands in the way of the last ring
    me.quiet = true;
    if (hasScreen) document.body.classList.add('hushed');
    toys.length = blades.length = dragons.length = 0;
    for (const q of ordersHere()) for (const p of q.pillars || []) p[0] = 9999; // they stand again when a night begins (places/orders-things.js)
    walls();
    for (let i = 0; i < nA; i++) {
      if (st[i] === 2) st[i] = 1;
      mood[i] = STAND;
      vx[i] = vz[i] = 0;
    }
  });
  // what belongs to the fight goes at once and does not come back: signs on the ground, white flags, large words, numbers
  on('step', () => me.quiet && (omens.length = 0), 99);
  on('lights', () => me.quiet && (iFlag.n = 0), 99);
  // nor the ring at his feet that says when he can dash (weapons/dash.js, order -4)
  let feet = null;
  on('drawClear', (C) => me.quiet && ((feet = C.uHero), (C.uHero = [9e3, 0, 9e3])), -5);
  on('drawClear', (C) => feet && ((C.uHero = feet), (feet = null)), -3);
  on('reset', () => {
    if (hasScreen) document.body.classList.remove('hushed');
    me.boy = null;
    me.done = me.quiet = false;
    me.sink = 0;
    me.phase = '';
    flood.fill(0);
    up = 0;
    said = {};
    veil?.remove();
    veil = null;
  });

  function skyEnding(f) {
    next = f;
    me.done = true;
    go('draw');
    line.pts = [];
    burns = [];
    shots.length = rings.length = gems.length = 0;
    drawn = still = told = 0;
    small = -9;
    ring = null;
    slow = 1;
    curtain = null;
    camLead = lead;
    Object.assign(view, { x: cam.x, z: cam.z, D: cam.D, p: cam.p });
    endNow = null; // the player has the controls
    dyes.set(['vermilion', 'gold', 'rose', 'malachite', 'indigo'].flatMap((k) => PIG[k].map((v) => v * v)));
    say1('draw');
    return { skip };
  }
  // Enter or Escape: draw it for me
  addEventListener('keydown', (e) => {
    if (me.phase === 'draw' && t > 1 && /^(Enter|Escape)$/.test(e.code)) drawForMe();
  });

  // ── the last line: endless
  function lay() {
    const h = hero,
      p = line.pts,
      l = p[p.length - 1];
    if (!l) return void p.push([h.x, h.z, 0, 0]);
    const d = hypot(h.x - l[0], h.z - l[1]);
    if (d < STEP) return;
    still = 0;
    drawn += d;
    const rx = h.x + ((h.x - l[0]) / d) * 0.45,
      rz = h.z + ((h.z - l[1]) / d) * 0.45;
    for (let k = 0; k < p.length && l[3] - p[k][3] > 7; k++) {
      if ((p[k][0] - rx) ** 2 + (p[k][1] - rz) ** 2 > 2.2) continue;
      const loop = p.slice(k);
      if (l[3] - p[k][3] > AROUND && close(loop)) return;
      // shut, but too small: he must hear it, or the game seems broken. A line he only walks back on has no room inside
      if (abs(room(loop)) > 4 && t - small > 7) {
        small = told = t;
        emit('ending', 'small');
      }
      break;
    }
    p.push([h.x, h.z, 1, l[3] + d]);
    // very long: the old part keeps every second point
    if (p.length > 3600) line.pts = p.filter((q, k) => k > 1800 || k % 2 === 0);
  }
  // He stands only a few steps away from his own line and does not go on: then the fire takes these last steps
  function nearlyClosed() {
    const p = line.pts,
      l = p[p.length - 1];
    let best = null,
      far = min(16, drawn * 0.3);
    for (const [k, q] of p.entries()) {
      if (l[3] - q[3] < AROUND) break;
      const d = hypot(q[0] - l[0], q[1] - l[1]);
      if (d < far) ((far = d), (best = k));
    }
    return best !== null && close(p.slice(best));
  }
  // how many square metres lie inside
  function room(p) {
    let A = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) A += p[j][0] * p[i][1] - p[i][0] * p[j][1];
    return A / 2;
  }
  function close(pts) {
    const poly = pts.map((q) => [q[0], q[1]]);
    let A = 0,
      cx = 0,
      cz = 0,
      len = 0;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const c = poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1];
      A += c;
      cx += (poly[j][0] + poly[i][0]) * c;
      cz += (poly[j][1] + poly[i][1]) * c;
      len += hypot(poly[i][0] - poly[j][0], poly[i][1] - poly[j][1]);
    }
    if (abs(A / 2) < LEAST) return false;
    cx /= 3 * A;
    cz /= 3 * A;
    let R1 = 0;
    for (const q of poly) R1 = max(R1, hypot(q[0] - cx, q[1] - cz));
    ring = { poly, cx, cz, R: R1, r: sqrt(abs(A / 2) / PI), len, t: 0, dur: clamp(len * 0.022, 1.8, 3.4), up: -1, id: 0, soft: true };
    line.pts = [];
    burns = [ring];
    measure();
    flood[0] = cx;
    flood[1] = cz;
    endNow = { skip };
    go('closed');
    hear('gong', { v: 0.5 });
    say1('closed');
    return true;
  }
  // seen from the middle of the ring: the farthest point of the line in 48 directions
  function measure() {
    const p = ring.poly,
      n = p.length;
    let sum = 0;
    for (let k = 0; k < 48; k++) {
      const c = cos((k / 48) * TAU),
        s = sin((k / 48) * TAU);
      let far = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = p[j][0] - ring.cx,
          az = p[j][1] - ring.cz,
          bx = p[i][0] - ring.cx,
          bz = p[i][1] - ring.cz,
          a = c * az - s * ax,
          b = c * bz - s * bx;
        if (a > 0 !== b > 0) far = max(far, (ax + ((bx - ax) * a) / (a - b)) * c + (az + ((bz - az) * a) / (a - b)) * s);
      }
      sum += shape[k] = max(far, 0.1 * ring.r);
    }
    for (let k = 0; k < 48; k++) shape[k] = clamp(shape[k] / (sum / 48), 0.4, 1.8);
  }
  function drawForMe() {
    const p = line.pts;
    if (p.length > 60 && close(p.slice())) return;
    const c = me.boy || hero,
      o = [];
    for (let k = 0; k < 150; k++) o.push([c.x + cos((k / 150) * TAU) * 9.5, c.z + sin((k / 150) * TAU) * 9.5]);
    close(o);
  }

  // ── step by step
  on(
    'step',
    (dt) => {
      if (me.quiet) me.sink = min(1, me.sink + dt / 3);
      if (!me.phase) return;
      t += dt;
      const h = hero;
      h.hp = h.max;
      slow = 1;
      if (me.phase === 'draw') {
        lay();
        // those next to the hero turn their heads
        near(h.x, h.z, 9, (i, dx, dz, d) => {
          ux[i] += (-dx / d - ux[i]) * 0.05;
          uz[i] += (-dz / d - uz[i]) * 0.05;
        });
        still += dt;
        if (still > 5 && drawn > 20 && nearlyClosed()) return;
        if (t - told > 20) {
          told = t;
          emit('ending', drawn > 30 ? 'close' : 'again');
        }
        if ((t > 26 && drawn < 5) || t > 75) drawForMe();
      } else if (me.phase === 'closed') {
        ring.t = min(ring.dur * 0.999, ring.t + dt);
        for (const q of [ring.t / ring.dur, 2 - ring.t / ring.dur]) {
          const [x, z] = along(ring, q * ring.len * 0.5);
          for (let j = 0; j < 4; j++) part(x, 0.4, z, rr(-2, 2), rr(1, 6), rr(-2, 2), rr(0.3, 0.7), rr(0.06, 0.12), 0, 1.5, 9, 7, 3, 0.7);
          if (tick % 2) glowPuff(x, 0.6, z, 1.3, [1, 0.5, 0.12], 0.2);
        }
        if (t > ring.dur) rise();
      } else if (me.phase === 'rise') {
        // fire goes up from the whole line, straight, higher and higher
        const n = clamp(ring.len * 0.5, 40, 150);
        if (t < 2.4)
          for (let k = 0; k < n; k++) {
            const [x, z] = along(ring, R() * ring.len),
              c = pigment(NAMES[floor(R() * 5)]),
              q = 1.6 + 2.6 * R();
            part(
              x,
              0.3,
              z,
              rr(-0.5, 0.5),
              rr(14, 34) * min(1, 0.3 + t),
              rr(-0.5, 0.5),
              rr(0.9, 1.7),
              rr(0.07, 0.15),
              0,
              0.35,
              -2,
              c[0] * q,
              c[1] * q,
              c[2] * q,
            );
          }
        up = max(up, (t - 0.3) * 46);
        place.open = clamp((t - 0.5) / 3.2, 0, 1) ** 1.6;
        if (t > 3) sky1();
      }
    },
    12,
  );
  const NAMES = ['vermilion', 'gold', 'rose', 'malachite', 'indigo'];
  function rise() {
    ring.up = 1; // the line itself is gone
    burns = [];
    for (const [x, z] of evenly(ring.poly, clamp(Math.round(ring.len / 3), 12, 60))) stain(x, z, rr(1.4, 2.4), NAMES[floor(R() * 5)], 0.8, true);
    go('rise');
    hear('boom', { r: 9, v: 1 });
    hear('temple', { v: 0.9 });
    say1('open');
  }
  function sky1() {
    go('sky');
    // everybody who stands inside is one star; if there are few, the ranks are filled
    const d = standing(),
      f = d.length > 9000 ? 1 : 1 / ring.R,
      last = { poly: ring.poly.map((p) => [(p[0] - ring.cx) * f, (p[1] - ring.cz) * f]), dots: f === 1 ? d : null, k: 6500, c: 0, r: ring.R * f };
    nightShow.start(colours, { plan: lastPlan(tale.book(), last), wait: 4.2, hold: true, great: () => say1('great') });
  }
  function standing() {
    const o = [];
    near(ring.cx, ring.cz, ring.R, (i) => {
      if (o.length < 18000 && inRing(ring.poly, px[i], pz[i])) o.push(px[i] - ring.cx, pz[i] - ring.cz);
    });
    return Float32Array.from(o);
  }
  // Everything that was ever drawn, small ones first, wave after wave over the whole sky; a breath of darkness; the last ring, three in one.
  function lastPlan(book, last) {
    const strong = 60 / music.bpm,
      all = book.sort((a, b) => a.k - b.k),
      o = [],
      seen = [];
    for (let k = 0; all.length && all.length < 16; k++) all.push({ ...all[k], c: (all[k].c + 2) % 5 });
    const waves = floor(19 / strong), // so many strong beats
      put = (s, beat, size, i, low) => {
        // where there was nothing for the longest time
        let b = null,
          bs = -1;
        for (let q = 0; q < 14; q++) {
          const x = rr(-150, 150),
            y = lerp(rr(58, 100), rr(84, 134), low),
            d = seen.slice(-7).reduce((m, v) => min(m, hypot(v[0] - x, (v[1] - y) * 1.6)), 200) - abs(x) * 0.12;
          if (d > bs) {
            bs = d;
            b = [x, y];
          }
        }
        seen.push(b);
        o.push({ shape: s, beat, x: b[0], y: b[1], size, rise: 0.8 + b[1] / 120, most: 1500, style: burnStyle(s.k, s.c, false, i) });
      };
    let beat = 0,
      k = 0;
    if (all.length) {
      put(all[0], 0, 24, 0, 0.6);
      put(all[1], 2, 26, 1, 0.6);
      k = 2;
      beat = 4;
    }
    for (; k < all.length; beat++) {
      const left = max(1, waves - beat - 1),
        n = clamp(Math.round((all.length - k) / left), 1, 4);
      for (let j = 0; j < n && k < all.length; j++, k++) {
        const u = k / all.length;
        put(all[k], beat + (n > 1 ? floor((j / n) * 4) / 4 : 0), clamp(burstSize(all[k].k), 20, 26 + 26 * u), k, u);
      }
    }
    if (o.length) beat += 4;
    const S = (c0, c1, c2, w) => ({ c0, c1, c2, turn: 0.42, life: 8.2, tail: 1.7, fall: 5, drag: 1.6, gap: 0.55, w, bright: 1, crackle: 2 }),
      F = sky.FIRE,
      inner = (q) => ({ ...last, k: floor(last.k / q), dots: last.dots && last.dots.filter((v, i) => floor(i / 2) % Math.round(q) === 0) });
    o.push({ shape: inner(6), beat, x: 0, y: 104, size: 30, rise: 2.1, most: 1100, style: S(F[1], sky.GOLD, F[0], 1.1) });
    o.push({ shape: inner(2.4), beat, x: 0, y: 104, size: 58, rise: 2.1, most: 2800, style: S(F[3], F[4], sky.GOLD, 1.05) });
    o.push({ shape: last, beat, x: 0, y: 104, size: 90, rise: 2.1, most: 6500, last: true, style: S(F[0], sky.GOLD, sky.GOLD, 1.15) });
    return o;
  }

  // ── back in the hall: the colours come back, from the middle outwards, row by row
  function colours() {
    if (me.phase !== 'sky') return;
    go('dark');
    curtainOf('#07070d', 1, 0.9);
    wait(950, () => {
      nightShow.stop();
      go('colours');
      camLead = lead;
      up = 999;
      place.open = 1;
      // first the two of them, near, side by side, their heads up; then the whole hall
      const b = me.boy || { x: ring.cx, z: ring.cz },
        h = hero;
      h.x = h.px = b.x - 1.7;
      h.z = h.pz = b.z + 0.25;
      h.vx = h.vz = 0;
      h.ux = 0.9; // he stands with his back half to us and looks from the boy up to the sky
      h.uz = -0.44;
      Object.assign(lastBoy, { ux: -0.2, uz: 0.98, look: 0, up: 1 });
      Object.assign(view, { x: b.x - 0.8, z: b.z, D: 8.6, p: 0.2, y: 0.9 });
      Object.assign(cam, view, { yaw: 0 });
      for (const l of pl.lamps) l.on = true;
      wait(120, () => curtainOf('', 0, 1.6));
      say1('colours');
    });
  }
  function wait(ms, f) {
    const p = me.phase;
    if (hasScreen) setTimeout(() => (me.phase === p || f === over) && f(), ms);
    else f();
  }
  function over() {
    if (!me.phase) return;
    me.phase = '';
    nightShow.on && nightShow.stop();
    curtain = camLead = null;
    cam.y = 0;
    flood.fill(0);
    up = 0;
    endNow = null;
    say1('over');
    const f = next,
      v = veil;
    next = null;
    veil = null;
    if (v) {
      v.style.transition = 'opacity 1.4s';
      setTimeout(() => (v.style.opacity = 0), 60);
      setTimeout(() => v.remove(), 1600);
    }
    f?.();
  }
  // any key but those one walks with: to the end
  function skip() {
    if (me.phase === 'draw') return drawForMe();
    if (!me.phase || me.phase === 'end' || (me.phase === 'closed' && t < 1)) return;
    if (['up', 'down', 'left', 'right'].some((a) => hands.keysOf(a).some((c) => keys[c]))) return;
    if (me.phase === 'closed' || me.phase === 'rise') return; // it is short, and the sky must open
    if (me.phase === 'sky') return colours(); // one part after the other: the colours are what everything was for
    if (me.phase !== 'dark') finale(0.6);
  }
  function finale(sec) {
    me.phase = 'end';
    curtainOf('#efe4c8', 1, sec);
    if (hasScreen) setTimeout(over, sec * 1000 + 60);
    else over();
  }

  // ── what the picture needs
  function lead(c, dt) {
    if (!me.phase) return;
    const k = 1 - exp(-dt * (me.phase === 'draw' ? 1.1 : 1.5)),
      v = view;
    let to = null;
    if (me.phase === 'draw') {
      // calm: the hero stays in the middle, and the view opens as the line gets longer
      to = { x: hero.x, z: hero.z, D: 40 + min(56, drawn * 0.16), p: 0.92 };
    } else if (me.phase === 'closed' || me.phase === 'rise') to = { x: ring.cx, z: ring.cz, D: clamp(ring.R * 3.1, 46, 150), p: 1.0 };
    else if (me.phase === 'colours' || me.phase === 'end') {
      const u = clamp((t - 1.9) / 12, 0, 1),
        e = u * u * (3 - 2 * u),
        b = me.boy || { x: ring.cx, z: ring.cz };
      // as many metres further away in every second as it is away already: so one glides, and does not jump
      Object.assign(v, {
        x: lerp(b.x - 0.8, 0, e * 0.6),
        z: lerp(b.z, 0, e * 0.6),
        D: 8.6 * (182 / 8.6) ** e,
        p: lerp(0.2, 1.22, min(1, e * 1.25)),
        y: 0.9 * (1 - e),
      });
    }
    if (to) for (const q in to) v[q] += (to[q] - v[q]) * (q === 'x' || q === 'z' ? 1 - exp(-dt * 3) : k);
    if (me.phase !== 'sky') Object.assign(c, v);
  }
  on('uniforms', (C) => {
    C.uFlood = flood;
    C.uUp = up;
    if (flood[3] > 0) Object.assign(C, { uDyes: dyes, uShape: shape });
  });
  on('lights', () => {
    if (!me.phase) return;
    // the dark gives way: a little when the player walks, more when the roof opens
    if (me.phase !== 'colours' && me.phase !== 'end')
      pl.lit = max(pl.lit, me.phase === 'draw' ? min(0.3, t * 0.1) : me.phase === 'rise' || me.phase === 'sky' ? 0.8 : 0.3);
    if (!ring) return;
    if (me.phase === 'rise' || me.phase === 'sky')
      // moonlight falls through the hole
      for (let a = -3; a <= 3; a++)
        for (let b = -3; b <= 3; b++) {
          const x = ring.cx + a * 24,
            z = ring.cz + b * 24,
            k = clamp(place.open * 1.7 - hypot(a, b) * 0.22, 0, 1);
          if (k > 0) light(x, z, 24, 12, 0.34 * k, 0.42 * k, 0.72 * k, 0);
        }
    if (me.phase === 'closed' || me.phase === 'rise') {
      const k = me.phase === 'closed' ? 0.35 * (ring.t / ring.dur) : max(0, 1 - t / 3.4);
      for (const [x, z] of evenly(ring.poly, clamp(Math.round(ring.len / 7), 8, 40))) light(x, z, 11, 3, 2.6 * k, 1.5 * k, 0.6 * k, 0);
    }
    if (me.phase === 'colours') {
      // the picture, not the step, moves the colours: they run even when the world stands
      const u = clamp((t - 0.6) / 10.5, 0, 1);
      flood[2] = 8 + 250 * u ** 1.6;
      flood[3] = 1;
      pl.lit = min(1, 0.3 + u);
      // light falls through the open roof; the further away we are, the more of it
      const wide = 1 + 1.3 * sm(5, 12, t);
      for (let a = -5; a <= 5; a++)
        for (let b = -5; b <= 5; b++) {
          const x = a * 23,
            z = b * 23,
            r = hypot(x - ring.cx, z - ring.cz),
            k = clamp((flood[2] - r + 14) / 26, 0, 1),
            q = floor(r / 8.5) % 5;
          if (k > 0) light(x, z, 23, 11, (0.75 + dyes[q * 3] * 0.8) * k * wide, (0.7 + dyes[q * 3 + 1] * 0.8) * k * wide, (0.62 + dyes[q * 3 + 2] * 0.8) * k * wide, 0);
        }
      if (t > 16.5) finale(2.4);
    }
  });
  on('skyshow', (what) => {
    if (me.phase === 'sky' && what === 'start') wait(2700, () => say1('look'));
  });
  // a very short list of what was done in the whole game
  me.list = () =>
    [
      ['nights', save.get('sum.nights', 0)],
      ['rings', save.get('sum.rings', 0)],
      ['soldiers became stars', save.get('sum.kills', 0)],
      ['in the greatest ring', save.get('best.ring', 0)],
    ].filter((q) => q[1] > 0);
  me.start = skyEnding;
  me.drawForMe = drawForMe;
  return me;
})();
const skyEnding = ending.start;
