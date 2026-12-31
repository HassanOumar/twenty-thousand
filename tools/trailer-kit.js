// Runs inside the game (tools/trailer.mjs puts it there with TT.eval, so it sees every name of the game). It takes the clock away from the game and
// makes one picture after the other: step the world 1/60 s, paint, lay the words over it. Nothing here depends on how fast the computer is.
// The shots themselves are in trailer-shots.js:   shot('name', from, to, { place, run, up(S), tick(S, t), cam(t, S), over(g, t, S), words, warp(t, S) })
//   run   the time of the night, for the light (0 day, 80 evening, 130 night)      up      builds the scene, may let time pass with S.wait(seconds)
//   tick  before every step; t = seconds of film since the shot began              cam     { x, y, z, D, p, yaw, fov, far }: what it looks at, how far away, how steep
//   over  paints on the finished picture (canvas 2D, 1920 × 1080)                  warp    how fast the world runs (1), for slow motion
(() => {
  const F = (window.FILM = { shots: [], on: false, W: 1920, H: 1080 }),
    sleep = (ms) => new Promise((ok) => setTimeout(ok, ms)),
    cv2 = document.createElement('canvas'),
    g = cv2.getContext('2d');
  cv2.width = F.W;
  cv2.height = F.H;
  F.canvas = cv2;
  // ── the clock belongs to the film
  const frame0 = frame;
  frame = (now) => (F.on ? requestAnimationFrame(frame) : frame0(now));
  hands.dir = () => F.go || [0, 0];
  // ── the camera
  const camera0 = camera;
  let view = null;
  camera = (dt, al) => {
    if (!view) return camera0(dt, al);
    const q = view,
      c = cos(q.p),
      e = sin(q.p),
      yaw = q.yaw || 0,
      y = q.y ?? 1;
    eye = [q.x + q.D * c * sin(yaw), y + q.D * e, q.z + q.D * c * cos(yaw)];
    const v = look(eye, [q.x, y, q.z], [0, 1, 0]);
    Object.assign(cam, { v, D: q.far || q.D, x: q.x, z: q.z, yaw, p: q.p, f: norm([q.x - eye[0], y - eye[1], q.z - eye[2]]) });
    VP = mul(persp(q.fov || 0.62, W / H, max(0.4, q.D * 0.06), max(260, q.D * 4)), v);
  };
  iFlag.send = () => (iFlag.n = 0); // and neither do players of films need the flags of the blocks
  // the hero is painted larger the further away the camera is; a film may come closer than the game ever does
  const send0 = iHero.send.bind(iHero);
  iHero.send = () => {
    if (view && F.now.big) for (let k = 0; k < iHero.n; k++) iHero.d[k * 16 + 9] = F.now.big;
    send0();
  };
  cutLine = tearLine = () => {}; // and his line stays whole
  lightLine = () => false; // and does not burn
  Object.defineProperty(line, 'max', { get: () => 400, set() {} });
  hitHero = () => {}; // he cannot die in a film
  rightThrough = () => ((hero.inv = 1), true); // through a blow at the last moment: without the grey that the game shows then, for grey means something else here
  levelUp = () => (pending = false);
  stepCaptain = () => {}; // no captain walks into a shot
  const direct0 = direct;
  direct = (dt) => F.now?.quiet || direct0(dt); // quiet: nobody gets up by himself
  const ready = pDash.use.bind(pDash);
  pDash.use = (u) => ready({ ...u, uHero: [9e3, 0, 9e3] }); // the ring that says "you can dash" is for players
  // ── one step of the world
  function stepOnce(S) {
    const h = hero;
    h.hp = h.max;
    h.alive = true;
    xp = 0;
    pending = false;
    if (S.run !== undefined) run = S.run;
    if (!S.signs) omens.length = 0; // red ground says "get out": that is for players
    S.sim += 1 / 60;
    if (S.road) {
      const r = S.road,
        a = r.f(r.s),
        v = typeof r.v === 'function' ? r.v(S.t) : r.v;
      r.s += v / 60;
      const b = r.f(r.s),
        l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
      if (v > 0.01) {
        h.ux = (b[0] - a[0]) / l;
        h.uz = (b[1] - a[1]) / l;
      }
      h.x = a[0];
      h.z = a[1];
      h.vx = h.ux * v;
      h.vz = h.uz * v;
      F.go = v > 0.01 ? [h.ux, h.uz] : null;
      step(1 / 60);
      if (S.road === r && !(h.thrown > 0)) {
        h.x = b[0];
        h.z = b[1];
      }
      return;
    }
    step(1 / 60);
  }
  // ── a place, freshly begun, with everything it needs on the chip
  async function arrive1(S) {
    F.on = true;
    view = null;
    F.go = null;
    F.now = S;
    F.seed(S.seed || 5);
    Object.assign(night, { id: S.place, kind: 'night', vows: [], face: S.face || '', maker: S.maker || '', brush: S.brush });
    save.set('sum.nights', 9);
    save.set('foes.met', Object.fromEntries(Object.keys(typeof WHO === 'object' ? WHO : {}).map((k) => [k, 1])));
    begin();
    dir.script = [];
    orders.next = 1e9;
    hero.max = hero.hp = 1e6;
    hero.hat = null;
    need = 1e12;
    prog.later = false;
    THROUGH.on = 2; // the film looks from low down: whoever leans on him there does not hide him
    for (let k = 0; k < 900 && !risen(); k++) await sleep(20);
    for (let k = 0; k < 400 && (load.warmed !== place.id || chores.length || !settle()); k++) {
      prepare();
      if (k % 4 === 0) await sleep(8);
    }
    Object.assign(detail, { nearMen: 2600, farMen: 12000, far: 34, tiny: 15 });
    F.seed(S.seed || 5);
    if (S.quiet) S.sleepers();
    S.wait(S.first ?? 2);
    if (S.paints) return;
    scale = 0.5;
    for (let k = 0; k < 45; k++) draw(0.1, 1); // a new place paints itself in its first seconds: that is over then
  }
  function helpers(S) {
    Object.assign(S, {
      sim: 0,
      t: 0,
      acc: 0,
      wait(sec, each) {
        for (let k = 0; k < sec * 60; k++) {
          each?.(k / 60);
          stepOnce(S);
        }
      },
      // nobody within r metres of x, z
      clear(x, z, r, keep) {
        for (let i = 0; i < nA; i++) if (st[i] !== 2 && hypot(px[i] - x, pz[i] - z) < r && !keep?.(i)) dead[i] = 1;
      },
      // puts n soldiers from far away where `spot(k)` says, [x, z] or null; awake ones go for the hero at once
      fill(n, spot, awake = true) {
        const far = [];
        for (let i = 0; i < nA; i++) if (st[i] !== 2 && !dead[i] && ty[i] === 0) far.push([hypot(px[i] - hero.x, pz[i] - hero.z), i]);
        far.sort((a, b) => b[0] - a[0]);
        let k = 0;
        for (const [, i] of far) {
          let p = null;
          while (k < n && !p) if ((p = spot(k++)) && solid[clampCell(p[0], p[1])]) p = null;
          if (!p) break;
          fm[i] = 0;
          [px[i], pz[i]] = p;
          py[i] = vx[i] = vz[i] = vy[i] = low[i] = 0;
          const l = hypot(hero.x - p[0], hero.z - p[1]) || 1;
          ux[i] = (hero.x - p[0]) / l;
          uz[i] = (hero.z - p[1]) / l;
          if (awake) (rouse(i), (st[i] = 1), (mood[i] = CHASE));
          else ((st[i] = 0), (wake[i] = 1e9));
        }
        grid();
      },
      // a place between r0 and r1 metres from x, z, within `half` of the direction a
      around:
        (x, z, r0, r1, a = 0, half = PI) =>
        () => {
          const r = sqrt(lerp(r0 * r0, r1 * r1, R())),
            b = a + rr(-half, half);
          return [x + sin(b) * r, z + cos(b) * r];
        },
      // the giant stands exactly here and looks there
      stand(G, x, z, a = 0) {
        G.K.fight.drag ? G.K.fight.drag(G, x - G.x, z - G.z) : Object.assign(G, { x, z });
        Object.assign(G, { x, z, a });
      },
      sleepers() {
        for (let i = 0; i < nA; i++) wake[i] = 1e9;
      },
      put(x, z, ux = 0, uz = 1) {
        Object.assign(hero, { x, z, px: x, pz: z, ux, uz, vx: 0, vz: 0 });
      },
      // he runs along these points at v metres a second (a number or a function of the film's time)
      runs(f, v = 9.5, s = 0) {
        S.road = { f: typeof f === 'function' ? f : F.along(f), v, s };
        const a = S.road.f(s);
        S.put(a[0], a[1]);
      },
      // the giant stands there at once; the time it needs to build itself passes unseen
      giant(kind, x, z, size, sec = 9) {
        const G = wakeGiant(kind, x, z, size, { exact: true });
        dir.boss = G;
        S.wait(sec);
        return G;
      },
      blow(G, kind, sec) {
        G.string = { blows: [[kind, sec]] };
        G.beat = 0;
        blowNext(G);
      },
    });
  }
  // a smooth way through points, asked by metres
  F.along = (p) => {
    const o = [[...p[0], 0]];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[max(0, i - 1)],
        b = p[i],
        c = p[i + 1],
        d = p[min(p.length - 1, i + 2)];
      for (let k = 1; k <= 24; k++) {
        const t = k / 24,
          q = [0, 1].map(
            (n) =>
              0.5 *
              (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t),
          ),
          l = o[o.length - 1];
        o.push([q[0], q[1], l[2] + hypot(q[0] - l[0], q[1] - l[1])]);
      }
    }
    const f = (s) => {
      let k = 1;
      while (k < o.length - 1 && o[k][2] < s) k++;
      const a = o[k - 1],
        b = o[k],
        t = (s - a[2]) / (b[2] - a[2] || 1); // beyond its end the way goes straight on
      return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
    };
    f.len = o[o.length - 1][2];
    return f;
  };
  // the camera from one view to the next: K(t, [[second, { … }], …]); what a view leaves out stays as before
  F.K = (t, keys, soft = true) => {
    let a = keys[0][1],
      ta = keys[0][0],
      full = { ...a };
    for (const [tb, v] of keys.slice(1)) {
      const b = { ...full, ...v };
      if (t < tb) {
        let q = clamp((t - ta) / (tb - ta), 0, 1);
        if (soft) q = q * q * (3 - 2 * q);
        const o = {};
        for (const n in b) o[n] = lerp(full[n] ?? b[n], b[n], q);
        return o;
      }
      full = b;
      ta = tb;
    }
    return full;
  };
  F.sm = (a, b, t) => ((t = clamp((t - a) / (b - a), 0, 1)), t * t * (3 - 2 * t));
  // ── what is laid over the picture
  // darkness with a hole of light: x, y, r on the screen
  F.dark = (x, y, r, k = 1, col = '4,4,9') => {
    const q = g.createRadialGradient(x, y, r * 0.12, x, y, max(1, r));
    q.addColorStop(0, `rgba(${col},0)`);
    q.addColorStop(0.45, `rgba(${col},${0.42 * k})`);
    q.addColorStop(1, `rgba(${col},${k})`);
    g.fillStyle = q;
    g.fillRect(0, 0, F.W, F.H);
  };
  // the colours are gone (k = 0 to 1), but inside a circle on the ground { x, z, r: metres, soft: 0 to 1 } they are there
  const mask = document.createElement('canvas'),
    m2 = mask.getContext('2d');
  mask.width = F.W / 2;
  mask.height = F.H / 2;
  F.grey = (k, holes = []) => {
    if (k <= 0) return;
    m2.globalCompositeOperation = 'source-over';
    m2.clearRect(0, 0, mask.width, mask.height);
    m2.fillStyle = `rgba(128,128,128,${k})`;
    m2.fillRect(0, 0, mask.width, mask.height);
    m2.globalCompositeOperation = 'destination-out';
    m2.filter = 'blur(9px)';
    m2.fillStyle = '#000';
    for (const h of holes) {
      m2.beginPath();
      for (let n = 0; n <= 90; n++) {
        const a = (n / 90) * TAU,
          r = h.r * (1 + 0.05 * sin(a * 5 + 1) + 0.03 * sin(a * 11 + 3)),
          [X, Y] = h.stands ? F.at(h.x + cos(a) * r * 0.72, h.y + sin(a) * r, h.z) : F.at(h.x + cos(a) * r, 0, h.z + sin(a) * r);
        n ? m2.lineTo(X / 2, Y / 2) : m2.moveTo(X / 2, Y / 2);
      }
      m2.fill();
      if (h.sky !== undefined) m2.fillRect(0, 0, mask.width, h.sky / 2);
    }
    m2.filter = 'none';
    g.save();
    g.globalCompositeOperation = 'saturation';
    g.drawImage(mask, 0, 0, F.W, F.H);
    g.restore();
  };
  // the wet edge of a colour that runs over the ground: a band between r and r + wide metres
  F.edge = (x, z, r, wide, col, a = 1) => {
    if (a <= 0) return;
    const spot = (n, q, rough = 0) => {
        const b = (n / 400) * TAU,
          k = 1 + 0.05 * sin(b * 5 + 1) + 0.03 * sin(b * 11 + 3);
        return F.at(x + cos(b) * (q * k + rough), 0, z + sin(b) * (q * k + rough));
      },
      dry = (n, s) => abs(sin(n * 12.9898 + s) * 43758.5453) % 1; // as a dry brush leaves it
    g.save();
    g.fillStyle = col;
    for (let h = 0; h < 7; h++) {
      const r0 = r + (wide * h) / 7,
        r1 = r + (wide * (h + 0.95)) / 7;
      g.globalAlpha = a * (0.55 + 0.45 * dry(h, 3));
      g.beginPath();
      for (let n = 0; n < 400; n += 2) {
        if (dry(floor(n / 14), h) < 0.12 + 0.05 * h) continue;
        const u = wide * 0.09 * (dry(n, h) - 0.5);
        g.moveTo(...spot(n, r0, u));
        g.lineTo(...spot(n + 2.2, r0, u));
        g.lineTo(...spot(n + 2.2, r1, u));
        g.lineTo(...spot(n, r1, u));
      }
      g.fill();
    }
    g.restore();
  };
  // stronger pigments: 1 as they are
  F.vivid = (k) => {
    g.save();
    g.filter = `saturate(${k}) contrast(${1 + (k - 1) * 0.12})`;
    g.drawImage(cv2, 0, 0);
    g.restore();
  };
  // where a place of the world is in the film
  F.at = (x, y, z) => {
    const w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15],
      q = max(w, 0.05);
    return [((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / q / 2 + 0.5) * F.W, (0.5 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / q / 2) * F.H];
  };
  // words: { from, to, text, x, y, size, col, back } in seconds of the shot; x is the middle. The brush writes them in `pen` seconds.
  const wide = new Map();
  function words(t, list) {
    for (const w of list || []) {
      if (t < w.from || t > w.to) continue;
      const size = w.size || 92,
        key = w.text + size;
      if (!wide.has(key)) wide.set(key, brush.write(document.createElement('canvas').getContext('2d'), w.text, 0, 0, size, { part: 0 }));
      const x = (w.x ?? 960) - wide.get(key) / 2,
        y = w.y ?? 920,
        pen = w.pen ?? min(1, 0.25 + w.text.length * 0.032),
        part = clamp((t - w.from) / pen, 0, 1),
        a = min(1, (w.to - t) / 0.25);
      g.save();
      g.globalAlpha = 1;
      if (w.back !== 0) {
        // a soft shade behind the words, so that they are read at once whatever is below them
        const k = (w.back ?? 0.62) * min(1, (t - w.from) / 0.3) * a,
          W2 = wide.get(key) / 2 + size * 1.6;
        g.translate(w.x ?? 960, y - size * 0.4);
        g.scale(1, (size * 1.75) / W2);
        const q = g.createRadialGradient(0, 0, 0, 0, 0, W2),
          c = w.shade || '10,8,14';
        q.addColorStop(0, `rgba(${c},${k})`);
        q.addColorStop(0.55, `rgba(${c},${k * 0.72})`);
        q.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = q;
        g.fillRect(-W2, -W2, W2 * 2, W2 * 2);
        g.setTransform(1, 0, 0, 1, 0, 0);
      }
      brush.write(g, w.text, x, y, size, { col: w.col || '#f7ecd2', part, seed: w.seed || 4, dry: w.dry ?? 0.22, alpha: a, weight: w.weight || 15 });
      g.restore();
    }
  }
  // ── one shot, from its first to its last picture; eachPicture(canvas, number) gets them
  F.shot = (name, from, to, o) => F.shots.push({ ...o, name, from, to });
  F.make = async (name, each) => {
    const S = F.shots.find((s) => s.name === name),
      n = Math.round((S.to - S.from) * 60);
    F.now = S;
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (S.place) {
      helpers(S);
      S.road = null;
      await arrive1(S);
      await S.up?.(S);
      S.t = 0;
      S.acc = 0;
      const was = performance.now();
      scale = F.fine || 1.34;
      view = S.cam(0, S);
      draw(0, 1);
      while (!settle() && performance.now() - was < 20000) await sleep(10);
    }
    let held = 0;
    for (let k = 0; k < n; k++) {
      const t = (S.t = k / 60);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      if (S.place) {
        const sp = S.warp ? S.warp(t, S) : 1;
        if (k) S.acc += sp * (S.own ? 1 : slow);
        while (S.acc >= 0.9999) {
          S.acc -= 1;
          S.tick?.(S, t);
          stepOnce(S);
        }
        if (stop <= 0) held = clamp(S.acc, 0, 1);
        view = S.cam(t, S);
        scale = F.fine || 1.34;
        draw(sp / 60, held || 1e-6);
        g.imageSmoothingQuality = 'high';
        g.drawImage(cv, 0, 0, F.W, F.H);
      } else {
        g.fillStyle = '#050409';
        g.fillRect(0, 0, F.W, F.H);
      }
      S.over?.(g, t, S);
      words(t, S.words);
      await each(cv2, k, n);
    }
  };
})();
0;
