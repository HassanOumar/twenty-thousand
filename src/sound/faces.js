// ───────── the second faces of the places: what they do with the ear.
//   The River in the fog (places/face-river.js): the music stands behind the fog and opens beside a burning lamp; blocks that nobody sees yet are heard, from the
//   side from which they come; every lamp has a tone, one step higher than the one before.      lamp { at: lit, out, bursts, all, x, z, left }
//   The Festival (places/face-town.js): rows of crackers rattle along the street, more of them louder; rockets rise from a roof and open far above.
//   crackers { at: lit, jumps, done, x, z, rows, kills }      fireworks { at: soon, up, x, z, wait }
//   The Wall at sunrise: ice { x, z }   meltwater { at: soon, runs, done, own, z, to, wait, great, kills }      The frozen Harbour: snd.play('floes'), icebreak { kills },
//   icetide { at: soon, bursts }      The Hall in full colour: silver { at: soon, runs, done, own, x, z, wait, great, kills }
(() => {
  const live = () => snd.on && state !== 'title',
    side = (x) => clamp(((x ?? hero.x) - cam.x) / 30, -0.7, 0.7),
    away = (o) => hypot((o.x ?? hero.x) - hero.x, (o.z ?? hero.z) - hero.z),
    close = (o, m = 30) => 1 / (1 + away(o) / m),
    foggy = () => typeof fogOn === 'function' && fogOn(),
    party = () => typeof festOn === 'function' && festOn();

  // ── the fog
  let open = 1, // 0 all of the music stands behind it, 1 nothing does
    veiled = false,
    drop = 2;
  function mist(dt) {
    if (!foggy() || !live()) {
      if (veiled) battle.fog('mist');
      veiled = false;
      open = 1;
      return;
    }
    let lamp = 0;
    for (const l of fog.lamps) lamp = max(lamp, l.on * clamp(1.6 - away(l) / 14, 0, 1));
    const want = clamp(1 - fog.thick * (1 - 0.6 * lamp), 0, 1);
    open += (want - open) * min(1, dt * 1.6);
    if (tick % 6 === 0) {
      veiled = open < 0.97;
      battle.fog('mist', veiled ? 1500 * 11 ** open : 0, 16000); // the battle itself is near and stays clear
    }
    // water drips from everything, now here, now there, with a long answer
    if ((drop -= dt) > 0) return;
    drop = rr(1.6, 5) / (0.4 + fog.thick);
    snd.hit('drip', { t: snd.now() + 0.01, v: rr(0.25, 0.5) * fog.thick, up: rr(-7, 2), pan: rr(-0.7, 0.7), bus: 'far', imp: 4 });
  }
  // on the beat: the three nearest blocks out of sight, first their feet, and nearer their drum
  on('beat', (b) => {
    if (!foggy() || !live() || !hero.alive || score.frozen || b.n % 2 || typeof drills !== 'object') return;
    const t = max(snd.now(), beatTime(b.n) - soundOff);
    drills
      .filter((f) => !f.gone && f.n > 5 && away(f) < 46 && fog.clear(f.x, f.z) < 0.3)
      .sort((p, q) => away(p) - away(q))
      .slice(0, 3)
      .forEach((f, k) => {
        const d = away(f),
          v = clamp(1.25 - d / 46, 0, 1) ** 2 * min(1.2, 0.6 + f.n / 120),
          pan = side(f.x);
        if (b.n % 4 === 0) snd.hit('trampTight', { t: t + 0.03 * k, v: 0.75 * v, up: -2 - k, pan, bus: 'far', imp: 8 });
        if (d < 32 && b.n % 8 === 4 + 2 * (k & 1)) snd.hit('warMid', { t: t + 0.03 * k, v: 0.6 * v, up: score.tuned.M - 5, pan, bus: 'far', imp: 8 });
      });
  });
  on('lamp', (o) => {
    if (!o || !live()) return;
    const t = snd.now() + 0.01,
      pan = side(o.x),
      k = 0.45 + 0.55 * close(o),
      lit = max(0, (foggy() ? fog.lamps.length : 6) - (o.left || 0)); // the first, the second …
    if (o.at === 'lit') {
      snd.duck(0.5, 0.2, 0.4, t, 0.02);
      snd.hit('whoosh', { t, v: 1.1 * k, up: -5, pan, bus: 'front', imp: 13 });
      snd.hit('crackle', { t: t + 0.05, v: 0.7 * k, up: -3, len: 0.6, pan, bus: 'front', imp: 10 });
      const m = score.ladder(lit, 60);
      snd.hit('temple', { t: t + 0.04, v: 1.5 * k, up: m - 50, pan, bus: 'front', imp: 15 });
      snd.hit('temple', { t: t + 0.04, v: 0.8 * k, up: m - 62, pan, bus: 'front', imp: 13 });
      score.hold('strings', m, { t: t + 0.1, v: 0.3, att: 0.5, len: 2.6, bus: 'far', imp: 9 });
    } else if (o.at === 'out') {
      snd.hit('hiss', { t, v: 1.1 * k, up: -5, len: 1.1, pan, bus: 'front', imp: 12 });
      snd.hit('drip', { t: t + 0.25, v: 0.8 * k, up: -5, pan, bus: 'front', imp: 8 });
      snd.hit('breath', { t: t + 0.1, v: 0.9 * k, up: -5, pan, bus: 'front', imp: 10 });
    } else if (o.at === 'bursts') {
      // glass and light, straight into his eyes. What the giant says to that comes from sound/fight.js
      snd.burst(2.5, t);
      snd.aside(0.08, 0.3, 0.4, t);
      snd.hit('crack', { t, v: 1.6, up: 2, pan, bus: 'front', imp: 20 });
      snd.hit('boom3', { t, v: 1.2, up: score.tuneTo(26), bus: 'front', imp: 20 });
      for (let q = 0; q < 4; q++)
        snd.hit('glass', {
          t: t + 0.02 + 0.07 * q,
          v: 1.3 - 0.25 * q,
          up: -3 + 3 * q,
          pan: clamp(pan + rr(-0.35, 0.35), -0.7, 0.7),
          bus: 'front',
          imp: 14,
        });
      snd.hit('roar', { t: t + 0.18, v: 1, up: -4, pan, bus: 'front', imp: 14 });
    } else if (o.at === 'all') {
      // the fog lifts: everything that stood behind it is there at once
      snd.burst(2, t);
      snd.hit('gongBig', { t, v: 0.9, up: score.tuneTo(31), bus: 'front', imp: 18 });
      const m = score.reg(50);
      [0, 7, 12, 19, 24].forEach((up, q) => {
        score.hold(q < 2 ? 'horn' : 'strings', m + up, { t: t + 0.12 * q, v: 0.42 - 0.04 * q, att: 0.25, len: 4.5, bus: 'brass', imp: 14 });
        snd.hit('temple', { t: t + 0.12 * q, v: 0.9, up: m + up - 50, pan: 0.25 * (q - 2), bus: 'front', imp: 14 });
      });
    }
  });

  // ── the festival. While a row burns, one crack after the other, each a little different, from where the two fronts are
  let next = 0,
    far = 5;
  function rattle(dt) {
    if (!party() || !live()) return;
    const at = [];
    for (const w of fest.rows)
      if (w.st === 1) {
        if (w.lo > 0) at.push([w.x0 + w.c * w.lo, w.z0 + w.e * w.lo]);
        if (w.hi < w.len) at.push([w.x0 + w.c * w.hi, w.z0 + w.e * w.hi]);
      }
    if (at.length) {
      const t = snd.now();
      // never more than thirty a second, however many burn: more of them get louder and deeper instead
      for (next = max(0, next - dt); next <= 0; next += rr(0.6, 1.4) / min(30, 11 + 5 * at.length)) {
        const [x, z] = at[(R() * at.length) | 0],
          v = (0.75 + 0.09 * min(8, at.length)) * close({ x, z }, 22) * rr(0.6, 1.15),
          q = R();
        const o = { t: t + rr(0.001, 0.03), v: v * 1.5, up: rr(-5, 3), pan: side(x), bus: 'front', imp: 5 };
        snd.hit(q < 0.55 ? 'pop' : q < 0.85 ? 'snap' : 'crack', q < 0.55 ? o : { ...o, v: v * (q < 0.85 ? 0.8 : 0.55), up: o.up + 3, len: 0.16 });
        if (at.length > 5 && q > 0.8) snd.hit('thud', { t: o.t, v: v, up: -3, pan: o.pan, bus: 'front', imp: 6 });
      }
    }
    // somewhere else in the town they celebrate too
    if ((far -= dt) > 0) return;
    far = rr(4, 9);
    flower(snd.now() + 0.05, rr(-0.7, 0.7), 0.4);
  }
  function flower(t, pan, v) {
    snd.hit('boom2', { t, v: 0.7 * v, up: 3 + rr(-2, 3), pan, bus: 'far', imp: 7 });
    snd.hit('crackle', { t: t + 0.22, v: 0.9 * v, up: rr(2, 6), len: 1.1, att: 0.15, pan, bus: 'far', imp: 6 });
  }
  on('crackers', (o) => {
    if (!o || !live()) return;
    const t = snd.now() + 0.005,
      pan = side(o.x),
      k = close(o);
    if (o.at === 'lit') snd.hit('hiss', { t, v: 1.2 * k, up: 3, len: 0.35, pan, bus: 'front', imp: 10 });
    else if (o.at === 'jumps') snd.hit('whistle', { t, v: 0.35 * k, up: min(9, 2 * (o.rows || 1)), len: 0.3, pan, bus: 'front', imp: 9 });
    else if (o.at === 'done' && o.rows > 2) {
      // the last one is the biggest
      const big = min(1, o.rows / 8);
      snd.burst(1 + big, t);
      snd.hit('boom3', { t, v: (0.7 + 0.6 * big) * (0.4 + 0.6 * k), up: score.tuneTo(26), pan, bus: 'front', imp: 15 });
      snd.hit('crack', { t, v: 0.7 + 0.5 * big, up: -3, pan, bus: 'front', imp: 14 });
      snd.hit('crackle', { t: t + 0.1, v: 0.9, up: 2, len: 0.9, pan, bus: 'front', imp: 8 });
    }
  });
  on('fireworks', (o) => {
    if (!o || !live()) return;
    const t = snd.now() + 0.01,
      pan = side(o.x),
      k = 0.35 + 0.65 * close(o);
    if (o.at === 'soon')
      return void snd.hit('hiss', { t, v: 1.4 * k, up: 1, att: 0.7 * (o.wait || 1.1), len: o.wait || 1.1, pan, bus: 'front', imp: 12 });
    if (o.at !== 'up') return;
    for (let q = 0; q < 9; q++) {
      const at = t + 0.09 * q,
        p = clamp(pan + rr(-0.3, 0.3), -0.7, 0.7);
      snd.hit('whoosh', { t: at, v: 0.8 * k, up: 1 + q * 0.8, pan: p, bus: 'front', imp: 9 });
      if (q % 3 === 0) snd.hit('whistle', { t: at + 0.03, v: 0.3 * k, up: q, pan: p, bus: 'far', imp: 8 });
    }
    [0.55, 0.9, 1.2, 1.5].forEach((s, q) => flower(t + s, clamp(pan + 0.3 * (q - 1.5), -0.7, 0.7), 1 + 0.1 * q));
  });

  // ── the Wall at sunrise. The ice of the stream breaks, from here to both ends; then water comes down it, again and again
  on('ice', (o) => {
    if (!live()) return;
    const t = snd.now() + 0.005,
      pan = side(o && o.x);
    snd.burst(2, t);
    snd.aside(0.15, 0.4, 0.5, t);
    snd.hit('crack', { t, v: 1.9, up: -5, pan, bus: 'front', imp: 20 });
    snd.hit('split', { t, v: 1.7, up: -9, pan, bus: 'front', imp: 19 });
    snd.hit('boom3', { t: t + 0.02, v: 1, up: score.tuneTo(26), bus: 'front', imp: 18 });
    for (let q = 0, at = 0.14; q < 9; at += 0.09 + 0.02 * q, q++)
      snd.hit(q % 3 ? 'split' : 'glass', {
        t: t + at,
        v: 1.2 * 0.84 ** q,
        up: -4 - q,
        pan: clamp(pan + (q & 1 ? 0.1 : -0.1) * q, -0.7, 0.7),
        bus: q > 4 ? 'far' : 'front',
        imp: 13,
      });
    snd.hit('flood', { t: t + 0.7, v: 0.35, up: 2, att: 0.8, len: 3, bus: 'far', imp: 10 });
  });
  on('meltwater', (o) => {
    if (!o || !live()) return;
    const t = snd.now() + 0.005,
      z = clamp(hero.z, o.z, o.to), // where it passes him
      x = wlIce(z),
      pan = side(x),
      k = close({ x, z }),
      big = o.great ? 1.5 : 1;
    if (o.at === 'soon' && o.wait > 0.3)
      // one hears it long before it is there: the ground, and stones that begin to roll
      snd.hit('thunder', { t, v: 0.5 * big * k, up: -9, att: 0.8 * o.wait, len: o.wait, pan, bus: 'far', imp: 12 });
    else if (o.at === 'runs') {
      snd.hit('flood', { t, v: (o.own ? 1.1 : 1.8) * big * k, up: o.own ? 3 : -2, att: 0.05, len: o.own ? 1.6 : 2.8, pan, bus: 'front', imp: 15 });
      snd.hit('boom2', { t, v: 1.3 * big * k, up: score.tuneTo(29), pan, bus: 'front', imp: 14 });
      if (!o.own) snd.hit('grind', { t, v: 0.6 * k, up: -10, len: 1.6, pan, bus: 'front', imp: 11 });
    } else if (o.at === 'done') gather(t, o.kills, pan);
  });
  // it has taken everybody along: the more, the heavier
  function gather(t, n, pan) {
    if (!(n > 30)) return;
    const z = min(1, sqrt(n / 700));
    snd.hit('surf', { t, v: 0.5 + 0.4 * z, up: -2, len: 1.8, pan, bus: 'front', imp: 11 });
    snd.hit('boom3', { t, v: 0.4 + 0.8 * z, up: score.tuneTo(26), pan, bus: 'front', imp: 14 });
    snd.hit('debris', { t: t + 0.08, v: 0.4 + 0.5 * z, up: -5, pan, bus: 'front', imp: 11 });
  }

  // ── the frozen Harbour. A ring breaks the plates in it from the middle outwards (0.035 s for every metre), and whoever stands on them falls in
  battle.say.floes = ({ v = 0.9, x = hero.x, n = 4 }) => {
    if (!live()) return;
    const t = snd.now() + 0.1,
      pan = side(x),
      m = clamp(Math.round(n), 2, 9);
    for (let q = 0; q < m; q++) {
      const at = t + 0.07 * q,
        p = clamp(pan + rr(-0.06, 0.06) * q, -0.7, 0.7);
      snd.hit(q % 2 ? 'split' : 'crack', { t: at, v: 1.4 * v * 0.9 ** q, up: -4 - q, pan: p, bus: 'front', imp: 14 });
      if (q % 3 === 0) snd.hit('glass', { t: at + 0.02, v: 0.7 * v, up: -5 - q, pan: p, bus: 'front', imp: 11 });
    }
    snd.hit('suck', { t: t + 0.15, v: 0.7 * v, up: -4, pan, bus: 'front', imp: 11 });
  };
  on('icebreak', (o) => o && live() && gather(snd.now() + 0.005, o.kills, side(o.x)));
  on('icetide', (o) => {
    if (!o || !live()) return;
    const t = snd.now() + 0.005,
      pan = side(o.x),
      k = close(o, 16);
    // the ice groans where the water presses against it from below
    if (o.at === 'soon') return void snd.hit('grind', { t, v: 0.6 * k, up: -12, att: 0.7, len: 1.5, pan, bus: 'front', imp: 9 });
    snd.hit('crack', { t, v: 1.5 * k, up: -3, pan, bus: 'front', imp: 15 });
    snd.hit('glass', { t: t + 0.03, v: 0.9 * k, up: -6, pan, bus: 'front', imp: 11 });
    snd.hit('surf', { t: t + 0.04, v: 0.9 * k, up: 2, len: 1.3, pan, bus: 'front', imp: 12 });
  });

  // ── the hall in full colour. Quicksilver: heavy as a flood and bright as a gong
  on('silver', (o) => {
    if (!o || !live()) return;
    const t = snd.now() + 0.005,
      pan = side(o.x),
      k = 0.35 + 0.65 * close(o),
      big = o.great ? 1.4 : 1;
    if (o.at === 'soon') {
      const sec = max(0.4, o.wait || 1);
      snd.hit('swell', { t, v: 0.5 * big * k, up: -5, from: max(0, 2.2 - sec), len: sec, att: 0.2, pan, bus: 'front', imp: 11 });
      snd.hit('gongMid', { t, v: 0.5 * big * k, up: score.tuned.G - 5, pan, bus: 'far', imp: 11 });
    } else if (o.at === 'runs') {
      snd.hit('flood', { t, v: (o.own ? 1 : 1.5) * big * k, up: 0, att: 0.04, len: o.own ? 1.5 : 2.4, pan, bus: 'front', imp: 14 });
      snd.hit('gongMid', { t, v: 0.9 * big * k, up: score.tuned.G, pan, bus: 'front', imp: 14 });
      // drops of metal jump up along its way
      for (let q = 0; q < 6; q++)
        snd.hit('steel', {
          t: t + 0.12 + 0.13 * q,
          v: 0.45 * k * 0.9 ** q,
          up: score.ladder(q % 5, 62) - 62,
          pan: clamp(pan + rr(-0.25, 0.25), -0.7, 0.7),
          bus: 'front',
          imp: 8,
        });
    } else if (o.at === 'done') gather(t, o.kills, pan);
  });

  on('step', (dt) => {
    mist(dt);
    rattle(dt);
  });
  on('begin', () => ((open = 1), (next = 0), (far = 5), (drop = 2)));
})();
