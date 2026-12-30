// ───────── the great moments: one in every place, and the flags of the blocks. Each hears its own events and plays the music and all sounds for them.
//   reveal { at: dark, light, silence, stamp, over }   the Hall of Pearls sees him         statue { at: cracks, breaks, rests, wait }   the clay Emperor of the Pit
//   dam { at: holds, breaks, wait }                    the rivers stop and come back       fuse { at: laid, lit, out, wait }            a street that burns like a fuse
//   bolt, giantbolt, waterrun, waterdone                the Pit in the rain                 colourgone { x, z }    a pot went through its gate
//   mountain { wait }, greatwave { wait }              snow and sea on their way           flagup, flagfull, flagfall                    a flag that fills
(() => {
  const live = () => snd.on && state !== 'title',
    side = (x) => clamp(((x ?? hero.x) - cam.x) / 30, -0.7, 0.7),
    named = (o) => (typeof o === 'string' ? { at: o } : o || {}),
    drum = (name, t, v, imp = 9, up = 0, bus = 'near') =>
      snd.hit(name, { t, v, up: score.tuned[{ warSlam: 'B', warBig: 'B', warLow: 'D', warMid: 'M' }[name]] + up || up, bus, imp });
  // a sound without an end that grows for `sec` seconds, or goes away
  const swell = (name, v, sec) => {
    const l = snd.loop(name, 'far');
    snd.set(l, v, max(0.05, sec));
  };
  let gone = 0; // the moment at which a growing loop is taken away again if nobody says so

  // ── the hall. Dark; light runs away from him; three seconds in which nothing at all is heard; one stamp; and then everything
  let hall = 0; // seconds of the sound card until which the silence may last at most
  on('newcard', () => ((hall = min(hall, 6)), (gone = min(gone, 3))));
  on('reveal', (o) => {
    const at = named(o).at;
    if (at !== 'over' && !live()) return;
    const t = snd.now();
    if (at === 'dark') {
      hall = t + 14;
      score.freeze(true);
      snd.leave(0.12);
      snd.hit('whoosh', { t, v: 0.4, up: -9, bus: 'far', imp: 12 });
      for (let k = 0; k < 5; k++) snd.hit('warLow', { t: t + 0.07 * k, v: 0.5 - 0.08 * k, up: score.tuned.D - k, bus: 'far', imp: 12 });
    } else if (at === 'light') {
      // under the lamps that catch fire row by row (`lamp`) a chord is built from the bottom up
      drum('boom2', t, 0.7, 14, score.tuneTo(29), 'far');
      const long = { t, len: 3.9, att: 3.6, bus: 'far', imp: 12 };
      for (const [who, m, v] of [
        ['hum', score.reg(38), 0.3],
        ['horn', score.reg(33), 0.3],
        ['horn', score.reg(33) + 7, 0.24],
        ['strings', score.reg(48), 0.3],
        ['strings', score.reg(60), 0.2],
      ])
        score.hold(who, m, long);
      snd.hit('swell', { t: t + 1.8, v: 0.3, bus: 'metal', imp: 12 });
    } else if (at === 'silence') {
      snd.leave(0.05);
      snd.shut(true, 0.06); // also the echo, also the wind
    } else if (at === 'stamp') {
      say.stamp({ v: 1 });
    } else if (at === 'over') {
      if (!hall) return;
      hall = 0;
      snd.shut(false, 0.02);
      score.freeze(false);
    }
  });

  // ── the clay Emperor: he tears for four seconds, then he falls
  on('statue', (o) => {
    if (!live()) return;
    const { at, wait = 4.4 } = named(o),
      t = snd.now();
    if (at === 'cracks') {
      score.announce({ wait, bare: true });
      // the cracks come faster and faster
      for (let k = 0; k < 9; k++) {
        const x = 1 - pow2(1 - k / 9);
        snd.hit('split', { t: t + 0.05 + (wait - 0.35) * x, v: 0.7 + 0.07 * k, up: -7 + (k % 3) * 2 - (k > 6 ? 3 : 0), bus: 'front', imp: 11 });
        if (k % 2 === 0) snd.hit('debris', { t: t + 0.25 + (wait - 0.5) * x, v: 0.3 + 0.06 * k, up: -4, bus: 'front', imp: 8 });
      }
      swell('grind', 0.4, wait / 2.5);
      gone = t + wait + 2;
    } else if (at === 'breaks') {
      swell('grind', 0, 0.5);
      snd.burst(4, t);
      snd.duck(0.05, 1.1, 0.7, t, 0.01);
      drum('boom3', t, 1.2, 20, score.tuneTo(26) - 2, 'far');
      drum('warSlam', t, 1, 20, -2, 'far');
      snd.hit('split', { t, v: 1, up: -10, bus: 'far', imp: 15 });
      for (const [d, v, up] of [
        [0.08, 1, -9],
        [0.6, 0.9, -7],
        [1.25, 0.7, -5],
        [2.1, 0.5, -8],
      ])
        snd.hit('debris', { t: t + d, v, up, bus: 'far', imp: 14 });
      drum('boom2', t + 1.25, 0.7, 14, score.tuneTo(29), 'far');
      snd.hit('gongBig', { t: t + 0.02, v: 0.8, up: -3, bus: 'metal', imp: 16 });
      snd.hit('braam', { t, v: 0.7, up: score.tuneTo(38), bus: 'far', imp: 15 });
      score.surge(16);
    } else if (at === 'rests') {
      drum('warLow', t, 0.7);
      snd.hit('debris', { t, v: 0.4, up: -6, imp: 8 });
      snd.hit('temple', { t: t + 0.3, v: 0.5, up: score.tuneTo(50) - 12, bus: 'metal', imp: 9 });
    }
  });

  // ── the dam: wood under far too much weight, then a wall of silver
  on('dam', (o) => {
    if (!live()) return;
    const { at, wait = 6.5 } = named(o),
      t = snd.now();
    if (at === 'holds') {
      score.announce({ wait, bare: true });
      for (const [x, v, up] of [
        [0.12, 0.3, -12],
        [0.4, 0.4, -11],
        [0.62, 0.5, -12],
        [0.78, 0.55, -10],
        [0.9, 0.7, -9],
      ])
        snd.hit('split', { t: t + wait * x, v: 1.9 * v, up, bus: 'front', imp: 11 });
      for (let k = 0; k < 6; k++) snd.hit('drip', { t: t + 0.5 + 0.62 * k, v: 0.7, up: -2 - k, bus: 'front', pan: k & 1 ? 0.5 : -0.5, imp: 7 });
    } else flood(t, 9);
  });
  function flood(t, sec) {
    snd.burst(3, t);
    drum('boom3', t, 1.05, 18, score.tuneTo(26), 'far');
    drum('warSlam', t, 0.9, 18, 0, 'far');
    snd.hit('surf', { t, v: 1.1, up: -4, bus: 'far', imp: 16 });
    snd.hit('braam', { t, v: 0.6, up: score.tuneTo(38), bus: 'far', imp: 12 });
    swell('flood', 0.75, 0.15);
    gone = t + sec;
    score.surge(16);
  }

  // ── the street that is a fuse
  on('fuse', (o) => {
    if (!live()) return;
    const { at, wait = at === 'lit' ? 11 : 3.4 } = named(o),
      t = snd.now();
    if (at === 'laid')
      for (let q = 0; q < wait * 4; q++) snd.hit('warRim', { t: t + q / 4, v: 0.2 + 0.25 * (q / wait / 4), up: -5, bus: 'near', imp: 6 });
    else if (at === 'lit') {
      snd.hit('whoosh', { t, v: 0.7, up: -5, imp: 11 });
      snd.hit('crackle', { t, v: 0.4, up: -3, imp: 9 });
      swell('hiss', 0.22, 0.1);
      snd.set(snd.loop('hiss', 'far'), 0.5, wait / 2.2);
      gone = t + wait + 0.5;
      snd.hit('riser', { t: t + max(0, wait - 1.18), v: 0.7, imp: 12 });
      snd.hit('warRoll', { t: t + max(0, wait - 2.2), v: 0.55, bus: 'drums', imp: 10 });
    } else {
      swell('hiss', 0, 0.03);
      snd.burst(2.6, t);
      snd.duck(0.05, 0.8, 0.6, t, 0.008);
      drum('boom3', t, 1.4, 18, score.tuneTo(26), 'far');
      drum('warSlam', t, 1.2, 18);
      snd.hit('crack', { t, v: 1, up: -5, imp: 14 });
      snd.hit('debris', { t: t + 0.12, v: 0.9, up: -6, imp: 12 });
      snd.hit('gongBig', { t, v: 0.6, up: -1, bus: 'metal', imp: 12 });
    }
  });

  // ── snow and sea: one is told, it grows, it is there
  on('mountain', (o) => {
    if (!live()) return;
    const { wait = 6 } = named(o),
      t = snd.now();
    snd.hush(0.35, min(2.2, wait * 0.4));
    snd.duck(0.2, 1, 0.8, t, 0.02);
    drum('boom3', t, 1.3, 16, score.tuneTo(26) - 3, 'front');
    snd.hit('split', { t, v: 1.3, up: -12, bus: 'front', imp: 14 });
    snd.hit('crack', { t: t + 0.05, v: 0.8, up: -9, bus: 'front', imp: 12 });
    swell('flood', 0.02, 0.05);
    swell('flood', 1.7, wait / 1.7);
    swell('grind', 0.8, wait / 1.5);
    gone = t + wait + 2.5;
  });
  on('avalanche', (o) => {
    if (live() && o && (o.great || gone)) {
      const t = snd.now();
      snd.burst(3.5, t);
      snd.duck(0.12, 0.8, 0.7, t, 0.01);
      drum('boom3', t, 1.1, 18, score.tuneTo(26) - 2, 'far');
      drum('warSlam', t, 0.9, 16, -2, 'far');
      snd.hit('surf', { t, v: 1, up: -7, bus: 'far', imp: 14 });
      snd.hit('debris', { t: t + 0.2, v: 0.8, up: -9, bus: 'far', imp: 12 });
    }
    swell('flood', 0, 1.1);
    swell('grind', 0, 0.9);
    gone = 0;
  });
  // ── the Pit in the rain (places/face-pit.js). `bolt` 'comes': the sky growls and the air crackles above what is tallest; 'strikes': it tears, and thunder rolls on
  // for seconds. `waterrun`: sparks run through a pool, `waterdone`: it has boiled dry
  on('bolt', (o) => {
    if (!o || !live()) return;
    const t = snd.now() + 0.002,
      pan = side(o.x),
      k = 1 / (1 + hypot((o.x ?? hero.x) - hero.x, (o.z ?? hero.z) - hero.z) / 30);
    if (o.at === 'comes') {
      const sec = clamp(o.wait || 2.4, 0.6, 4) - 0.3; // the last moment before it is silent (sound/fight.js)
      snd.hit('thunder', { t, v: 0.35, up: -8, len: sec, att: 0.5, pan, bus: 'far', imp: 11 });
      for (let q = 0, at = 0.3; at < sec; at += max(0.08, 0.36 * 0.8 ** q), q++)
        snd.hit('crackle', { t: t + at, v: (0.4 + 0.8 * (at / sec)) * k, up: 3 + 4 * (at / sec), len: 0.14, pan, bus: 'front', imp: 10 });
      return;
    }
    snd.burst(2.2, t);
    snd.aside(0.06, 0.2, 0.3, t);
    snd.hit('crack', { t, v: 2.2 * k, up: -1, pan, bus: 'front', imp: 24 });
    snd.hit('split', { t: t + 0.01, v: 2.2 * k, up: -2, pan, bus: 'front', imp: 22 });
    snd.hit('crack', { t: t + 0.07, v: 1.1 * k, up: -4, pan: -pan, bus: 'front', imp: 18 });
    snd.hit('boom3', { t: t + 0.02, v: 1.3 * k, up: score.tuneTo(26), bus: 'front', imp: 22 });
    snd.hit('thunder', { t: t + 0.12, v: 1, up: -2, pan, bus: 'far', imp: 16 });
    snd.hit('thunder', { t: t + 0.9, v: 0.45, up: -7, pan: -pan, bus: 'far', imp: 13 });
  });
  on('giantbolt', (o) => {
    if (!live()) return;
    const t = snd.now() + 0.1,
      pan = side(o && o.g && o.g.x);
    snd.hit('dragon', { t, v: o && o.wet ? 1 : 0.6, up: -9, pan, bus: 'front', imp: 15 });
    snd.hit('crackle', { t, v: 0.8, up: -3, len: o && o.wet ? 1.4 : 0.6, pan, bus: 'front', imp: 12 });
    if (o && o.wet) snd.hit('braam', { t: t + 0.25, v: 0.8, up: score.tuneTo(38) - 1, bus: 'far', imp: 13 });
  });
  let ran = -9;
  on('waterrun', (o) => {
    if (!o || !live() || snd.now() - ran < 0.15) return;
    ran = snd.now();
    const t = ran + 0.002,
      n = o.cells || 20,
      sec = clamp(0.25 + n / 260, 0.3, 1.5),
      pan = side(o.x),
      own = !!o.own;
    // his own sparks are bright and dry, the lightning in the water is deep and near
    snd.hit('hiss', { t, v: own ? 0.35 : 0.5, up: own ? -4 : -10, att: 0.02, len: sec + 0.5, pan, bus: 'front', imp: 12 });
    for (let q = 0, at = 0; at < sec; at += 0.075 + 0.03 * Math.random(), q++)
      snd.hit(q % 4 === 3 ? 'snap' : 'crackle', { t: t + at, v: (own ? 0.8 : 1) * (1 - (0.5 * at) / sec), up: (own ? 5 : -2) - (4 * at) / sec, len: 0.13, pan: clamp(pan + (q % 2 ? 0.5 : -0.5) * (at / sec), -0.9, 0.9), bus: 'front', imp: 11 }); // prettier-ignore
  });
  on('waterdone', (o) => {
    if (!o || !live()) return;
    const t = snd.now() + 0.002,
      k = min(1, (o.kills || 0) / 200);
    snd.hit('hiss', { t, v: 0.25 + 0.2 * k, up: -14, att: 0.1, len: 1.4, pan: side(o.x), bus: 'far', imp: 9 });
    if (o.kills > 20) snd.hit('debris', { t, v: 0.5 + 0.5 * k, up: -3 - 3 * k, pan: side(o.x), bus: 'near', imp: 11 });
  });

  // ── a pot has gone through its gate (places/orders-things.js): the colour leaves the place, and the music with it. Every high tone is gone; in ten seconds most
  // of it is back
  let grey = 0;
  on('colourgone', (o) => {
    if (!live()) return;
    const t = snd.now() + 0.05,
      pan = side(o && o.x);
    grey = 10;
    snd.duck(0.4, 2.6, 1.6, t, 0.4);
    snd.hit('gust', { t, v: 0.7, up: -6, from: 1.9, len: 2.4, att: 0.2, pan, bus: 'front', imp: 13 });
    for (const [who, m, v] of [
      ['strings', score.reg(57) + 7, 0.3],
      ['strings', score.reg(57), 0.3],
      ['hum', score.reg(45), 0.35],
    ]) {
      // prettier-ignore
      const q = score.hold(who, m, { t, v, att: 0.05, len: 2.6, bus: 'front', imp: 13 });
      if (!q) continue;
      const r = q.s.playbackRate;
      r.setValueAtTime(r.value, t + 0.3);
      r.exponentialRampToValueAtTime(r.value * 0.6, t + 2.8); // it sinks away
    }
  });
  on('step', (dt) => {
    if (!(grey > 0)) return;
    const was = grey;
    grey = max(0, grey - dt);
    if (!grey) return battle.fog('grey');
    if (was === 10 || ((was * 4) | 0) !== ((grey * 4) | 0)) {
      const k = clamp((7 - grey) / 7, 0, 1);
      battle.fog('grey', 420 * 30 ** k, 1500 * 9 ** k);
    }
  });
  on('reset', () => {
    if (grey) battle.fog('grey');
    grey = 0;
  });
  on('greatwave', (o) => {
    if (!live()) return;
    const { wait = 6 } = named(o),
      t = snd.now();
    // the sea is drawn away
    snd.hit('gust', { t, v: 0.8, up: 3, from: 2.2, len: 1.3, att: 0.3, bus: 'far', imp: 12 });
    snd.hit('straw', { t: t + 0.4, v: 0.3, up: -5, bus: 'far', imp: 7 });
    snd.hush(0.25, min(3, wait * 0.45));
    snd.duck(0.12, min(2, wait * 0.3), 1, t, 0.25);
    swell('flood', 0.02, 0.05);
    swell('flood', 1.6, wait / 1.7);
    gone = t + wait + 3;
    snd.hit('warRoll', { t: t + max(0, wait - 2.2), v: 0.6, bus: 'drums', imp: 10 });
  });

  // ── the flags. Several fill at the same time: one drum speaks for the one that is nearest to its end and to him, always faster, always higher
  const flags = new Set(),
    ofBlock = (f) => (f.fill > 0 && !f.gone ? (f.flag || 0) * (1 / (1 + hypot(f.x - hero.x, (f.z || 0) - (hero.z || 0)) / 30)) : -1);
  on('flagup', (f) => f && flags.add(f));
  on('beat', (b) => {
    if (!flags.size || !live() || score.frozen) return;
    let best = null,
      w = 0;
    for (const f of flags) {
      if (f.gone) flags.delete(f);
      const v = ofBlock(f);
      if (v > w) {
        w = v;
        best = f;
      }
    }
    if (!best) return;
    const p = clamp(best.flag || 0, 0, 1),
      far = 1 / (1 + hypot(best.x - hero.x, (best.z || 0) - (hero.z || 0)) / 30);
    if (b.n % (p > 0.82 ? 1 : p > 0.55 ? 2 : p > 0.25 ? 4 : 8)) return;
    snd.hit('warMid', {
      t: max(snd.now(), beatTime(b.n) - soundOff),
      v: (0.2 + 0.5 * p * p) * far,
      up: score.tuned.M - 4 + 7 * p,
      pan: clamp((best.x - cam.x) / 34, -0.7, 0.7),
      bus: 'near',
      imp: 4 + 5 * p,
    });
  });
  on('flagfull', (f) => {
    flags.delete(f);
    if (!live()) return;
    const t = snd.now(),
      far = 1 / (1 + hypot(((f && f.x) || hero.x) - hero.x, ((f && f.z) || 0) - (hero.z || 0)) / 40),
      s = 15 / music.bpm;
    // two stamps and the spears come down
    for (const k of [0, 4]) {
      snd.hit('trampTight', { t: max(snd.now(), t + k * s - 0.05), v: 1.1 * far, up: -2, bus: 'crowd', imp: 8 });
      snd.hit('warBig', { t: t + k * s, v: 0.55 * far, up: score.tuned.B, bus: 'near', imp: 8 });
    }
    snd.hit('hu', { t: t + 4 * s, v: 0.45 * far, up: score.reg(33) - 36, bus: 'men', imp: 7 });
    snd.hit('shield', { t: t + 6 * s, v: 0.8 * far, up: -2, bus: 'crowd', imp: 7 });
  });
  let burnt = 0;
  on('flagfall', (o) => {
    for (const f of flags) if (f.gone) flags.delete(f);
    if (!live()) return;
    const t = snd.now(),
      pan = clamp((((o && o.x) || 0) - cam.x) / 34, -0.7, 0.7);
    if (!o || !o.ring) {
      if (t - (flags.rustle || -9) < 0.35) return; // many at once are one rustle
      flags.rustle = t;
      snd.hit('straw', { t, v: 0.25, up: -4, pan, imp: 2 });
      snd.hit('warRim', { t: t + 0.05, v: 0.2, up: -7, pan, imp: 2 });
      return;
    }
    // it burns: cloth in fire, and the horns say well done. Several at once climb the chord
    burnt = t - (flags.last || -9) < 1.2 ? burnt + 1 : 0;
    if (burnt > 3) return; // four steps are enough for one great ring
    flags.last = t;
    snd.hit('whoosh', { t, v: 0.45, up: -4, pan, imp: 6 });
    snd.hit('crackle', { t: t + 0.05, v: 0.22, up: -4, pan, len: 0.6, imp: 5 });
    const a = beatTime(beatAfter(music.t + 0.12 + 0.05 * burnt, 1)) - soundOff;
    for (const [k, lo] of [
      [0, 45],
      [1, 50],
    ])
      score.hold('horn', score.ladder(k + burnt, lo), { t: a, v: 0.32, att: 0.015, len: 0.42, imp: 9 });
  });

  on('step', () => {
    if (!snd.on) return;
    const t = snd.now();
    if (gone && t > gone) {
      gone = 0;
      for (const n of ['flood', 'grind', 'hiss']) if (snd.loops[n]) snd.set(snd.loops[n], 0, 0.8);
    }
    if (hall && t > hall) emit('reveal', { at: 'over' }); // nobody has ended it: the music may never stay away
  });
  function clear() {
    flags.clear();
    gone = 0;
    for (const n of ['flood', 'grind', 'hiss']) if (snd.loops[n]) snd.set(snd.loops[n], 0, 0.1);
    if (hall) {
      hall = 0;
      snd.shut(false, 0.02);
    }
  }
  on('reset', clear);
  on('end', clear);
  const pow2 = (x) => x * x;

  const say = Object.assign(battle.say, {
    // all lamps go out at once: sound/wonders.js answers to `reveal`, this is for other moments
    lampsout: ({ v = 1 }) => !hall && snd.hit('whoosh', { v: 0.4 * v, up: -9, bus: 'far', imp: 9 }),
    // a hundred thousand feet, once
    stamp: ({ v = 1 }) => {
      const t = snd.now() + 0.01;
      snd.shut(false, 0.001);
      snd.burst(3, t);
      snd.hit('hundred', { t, v: 3.2 * v, bus: 'near', imp: 40 });
      // the ground under them: more weight below than any ring has, and it stays longer
      drum('boom3', t, 1.9 * v, 40, score.tuneTo(26) - 3, 'near');
      drum('boom2', t + 0.012, 1.3 * v, 40, score.tuneTo(29) - 5, 'near');
      drum('warSlam', t, 1.1 * v, 40, score.tuned.B - 3, 'far');
    },
    // a beacon catches fire, r from 1 (far) to 9 (here)
    beacon: ({ x = hero.x, r = 3, v = 0.8 }) => {
      const t = snd.now(),
        near = r / 9,
        pan = clamp((x - cam.x) / 34, -0.7, 0.7);
      snd.hit('whoosh', { t, v: (0.2 + 0.5 * near) * v, up: -7, pan, bus: 'far', imp: 7 });
      snd.hit('warLow', { t, v: (0.35 + 0.5 * near) * v, up: score.tuned.D, bus: near > 0.6 ? 'near' : 'far', imp: 8 });
      score.hold('horn', score.ladder(floor((r - 1) / 2), 38), { t, v: (0.12 + 0.24 * near) * v, att: 0.05, len: 0.9, bus: 'far', imp: 8 });
    },
    wavebreak: ({ v = 1 }) => {
      const t = snd.now();
      snd.burst(3, t);
      drum('boom3', t, 1.05 * v, 18, score.tuneTo(26) - 1, 'far');
      drum('warSlam', t, 0.8 * v, 16, -2, 'far');
      snd.hit('surf', { t, v: 1.2 * v, bus: 'far', imp: 18 });
      snd.hit('surf', { t: t + 0.5, v: 0.7 * v, up: -5, bus: 'far', imp: 12 });
      swell('flood', 0, 1.4);
      gone = 0;
    },
    // dry clay that tears
    crack: ({ x = hero.x, v = 0.7, r = 2 }) =>
      snd.hit('split', {
        v: 0.6 * v,
        up: clamp(2 - 2 * r, -10, 2),
        pan: clamp((x - cam.x) / 34, -0.7, 0.7),
        bus: r > 3 ? 'far' : 'near',
        imp: 4 + r,
      }),
  });
  // the town: a great paper lantern catches fire inside; a paper house opens and soldiers step out. Both come often, so they stay soft
  const at = (o) => {
    const near = 1 / (1 + hypot((o.x || 0) - hero.x, (o.z || 0) - hero.z) / 14);
    return (name, p) =>
      snd.hit(name, {
        ...p,
        v: p.v * near,
        t: snd.now() + (p.t || 0) + 0.002,
        pan: clamp(((o.x || 0) - cam.x) / 34, -0.7, 0.7),
        bus: 'near',
        imp: 5,
      });
  };
  on('lamplit', (o) => {
    if (!snd.on || state !== 'play' || !o) return;
    const say = at(o);
    say('whoosh', { v: 0.5, up: -9, att: 0.12 });
    say('crackle', { v: 0.2, up: -5, len: 0.8, t: 0.15 });
  });
  on('unfolds', (o) => {
    if (!snd.on || state !== 'play' || !o) return;
    const say = at(o);
    say('paper', { v: 0.9, up: -7 });
    say('paper', { v: 0.7, up: -3, t: 0.22 });
    say('trampTight', { v: 0.5, up: -2, t: 0.5 });
  });
})();
