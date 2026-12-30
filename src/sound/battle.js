// ───────── the battle plays along. What breaks, bangs, is collected and chosen is gathered for a moment and then sounds on the next small beat (never more
// than 0.08 s later), in the key of the music. Everything is heavy and low: clay, skin, shields, throats, powder. No beeps, no little tunes.
const battle = (() => {
  const rand = (a = 0, b = 1) => a + (b - a) * Math.random(),
    side = (x) => clamp((x - cam.x) / 34, -0.7, 0.7),
    far = (x) => 1 / (1 + max(0, abs(x - hero.x) - 14) / 26);
  let lampN = 0, // how many rows of lamps have been lit in one go
    killsAt = 0,
    broken = 0,
    booms = null,
    jade = 0,
    jadeN = 0,
    roll = 0, // the rolling thunder of many small blasts
    loud = 0, // how much has sounded lately: in a long roar every single thing gets quieter
    sub = 0,
    last = {},
    rush = [], // rings whose fuse burns
    hold = 0,
    near = 0,
    close = 0,
    weak = false,
    veil = false,
    cracks = false; // does a ring crack before it breaks (80 ms to 0.3 s)? Then the bang belongs to the breaking
  const fogs = {};
  const every = (k, sec) => {
    const t = snd.now();
    if (t - (last[k] ?? -99) < sec && t >= (last[k] ?? 0)) return false;
    last[k] = t;
    return true;
  };
  const live = () => snd.on && state !== 'title';
  // the time of the sound card for a sound that starts now: on the next thirty-second if that is close, else at once
  // the thirty-second that is closest to `wait` seconds from now, if one is within 0.04
  function close32(wait) {
    const t = snd.now() + wait;
    if (!soundTied) return t;
    let best = t,
      off = 0.04;
    for (let q = max(0, music.n - 1), end = q + 5; q < end; q++)
      for (const x of [beatTime(q), (beatTime(q) + beatTime(q + 1)) / 2]) {
        const at = x - soundOff;
        if (abs(at - t) < off && at > snd.now()) {
          best = at;
          off = abs(at - t);
        }
      }
    return best;
  }
  function soon(most = 0.045) {
    const t = snd.now(),
      m = t + soundOff;
    if (!soundTied) return t;
    for (let q = max(0, music.n - 1), end = q + 4; q < end; q++) {
      const a = beatTime(q);
      for (const x of [a, (a + beatTime(q + 1)) / 2]) if (x >= m - 0.004) return x - m <= most ? x - soundOff : t;
    }
    return t;
  }
  // a stab of all bows, low, on the chord that sounds now
  const stab = (t, v, n = 3, imp = 4) => {
    for (let k = 0; k < n; k++) score.bow(score.ladder(k, 38), { t: t + 0.004 * k, v: v * (k ? 0.75 : 1), imp });
  };
  const brass = (t, v, sec = 1.2, imp = 6) => {
    for (const [k, lo] of [
      [0, 33],
      [1, 40],
      [3, 45],
    ])
      score.hold('horn', k === 3 ? score.ladder(1, 45) : score.ladder(k, lo), { t, v, att: 0.02, len: sec, imp });
  };

  // ── what broke since the last small beat: clay under a great weight
  function fallen(n, t) {
    const L = Math.log2(1 + n),
      soft = 1 / (1 + loud * 0.5),
      x = side(hero.x) + rand(-0.3, 0.3);
    loud += 0.045 * L;
    if (n < 6) {
      snd.hit(rand() < 0.5 ? 'clay1' : 'clay2', { t, v: (0.26 + 0.05 * L) * soft, up: rand(-5, 0), pan: x, imp: 0.8 + 0.2 * L });
      return;
    }
    snd.hit('clay3', { t, v: (0.3 + 0.05 * L) * soft, up: rand(-4, 0), imp: 1.6 });
    if (n < 24) {
      if (every('fmid', 0.25)) snd.hit('warMid2', { t, v: 0.16 * soft, up: score.tuned.M, bus: 'near', imp: 1.6 });
      return;
    }
    const v = min(1, 0.3 + 0.075 * L) * (0.45 + 0.55 * soft);
    score.warm(0.03 * L);
    snd.hit('debris', { t: t + 0.03, v: 0.6 * v, up: n > 400 ? -5 : -1, imp: 3 });
    snd.hit('warBig', { t, v: 0.5 * v, up: score.tuned.B, bus: 'near', imp: 4 });
    if (n > 60 && every('stab', 0.4)) stab(t, 0.55 * v);
    if (n > 200 && every('mass', 2)) {
      brass(t, 0.22 * v);
      snd.hit('ha', { t, v: 0.3 * v, up: score.reg(33) - 39, bus: 'men', imp: 4 });
    }
  }
  // ── blasts of the same small beat are one blast, as large as the largest. Small ones only feed the thunder that rolls under everything.
  function bang(b, t) {
    const soft = 1 / (1 + loud * 0.4);
    roll = min(1.6, roll + 0.04 * b.r * sqrt(b.n) * b.far);
    if (b.r < 1.9 && !every('small', 0.3)) return;
    if (b.r < 3.4 && !every('mean', 0.12)) return;
    const name = b.r < 1.9 ? 'pop' : b.r < 3.4 ? 'boom1' : b.r < 6 ? 'boom2' : 'boom3',
      own = { pop: 34, boom1: 31, boom2: 29, boom3: 26 }[name],
      v = min(1, 0.36 + 0.08 * b.r + 0.04 * Math.log2(b.n)) * soft * b.far;
    loud += 0.05 + 0.03 * b.r;
    snd.hit(name, {
      t,
      v: v * (name === 'pop' ? 0.4 : 0.62),
      up: score.tuneTo(own) + rand(-0.4, 0.4),
      bus: b.r > 3.4 ? 'far' : 'near',
      imp: 1.5 + b.r * 0.6,
    });
    if (b.r > 3.4) {
      snd.hit('debris', { t: t + 0.09, v: 0.4 * v, up: -3, imp: 2 });
      snd.duck(0.5, 0.12, 0.3, t);
    }
  }

  // ── the ring: a fuse that runs round and climbs, a breath of silence, and the heaviest sound of the game on the beat
  function ringStart(b) {
    // how long until a strong beat? The world may run slower meanwhile (a great ring slows it), so the time is walked through
    const least = b.dur,
      grand = b.great && !b.soft,
      most = least + (grand ? 0.3 : 0.12);
    let real = 0;
    const wait = (step) => {
      let g = 0,
        r = 0,
        l = typeof lift === 'number' ? lift : 0;
      const to = grand ? min(1, b.n / 1500 + 0.35) : 0,
        held = cracks ? 0.12 + (b.n > 400 ? 0.18 : b.n > 100 ? 0.115 : b.n > 25 ? 0.08 : b.n > 4 ? 0.045 : 0) : 0, // so long the clay cracks and the picture holds
        at = beatTime(beatAfter(music.t + least * 0.85 + held, step)) - music.t - held;
      while (r < at && g < 2) {
        l += (to - l) * (1 - exp((-1 / 60) * (to > l ? 9 : 2.2)));
        g += 1 / 60;
        r += 1 / 60 / (state === 'play' && l > 0.02 ? lerp(1, 0.4, min(1, l)) : 1);
      }
      real = r;
      return g;
    };
    for (const step of [4, 2, 1]) {
      const g = wait(step);
      if (g <= most) {
        b.dur = max(0.12, g);
        break;
      }
    }
    if (!live() || b.soft) return;
    const big = clamp(Math.log2(1 + b.n) / 11, 0.2, 1),
      climb = min(1.1, real * 0.84),
      s = { b, big, still: false, hiss: snd.hit('hiss', { v: 0.07 + 0.08 * big, pan: side(b.cx), imp: 8, att: 0.02, len: 2.4 }) };
    // the climb is entered so late that it is at its highest just before the silence
    s.climb = snd.hit('riser', { v: 0.28 + 0.4 * big, imp: 9, from: 1.18 - climb, att: 0.02 });
    rush.push(s);
  }
  function ringRun(s) {
    const b = s.b,
      t = snd.now(),
      p = b.t / b.dur;
    if (b.up < 0 && p < 2) {
      if (s.hiss) s.hiss.s.playbackRate.setTargetAtTime(0.6 + 0.8 * p, t, 0.03);
      if (p > 0.82 && !s.still) {
        s.still = true; // the breath of silence
        for (const q of [s.hiss, s.climb])
          if (q) {
            q.g.gain.cancelScheduledValues(t);
            q.g.gain.setTargetAtTime(0, t, 0.007);
            q.s.stop(t + 0.07);
          }
        snd.duck(s.big > 0.45 ? 0.03 : 0.3, 0.3, 0.3, t, 0.01);
      }
      return true;
    }
    if (s.cracked && !s.broken && t - s.cracked < 0.7) return true; // it stands there, cracked: silence
    if (s.hiss && !s.still) s.hiss.s.stop(t + 0.05);
    if (b.up >= 0 || s.broken) ringBlast(b, min(1, s.big + 0.1 * (b.ember || 0)));
    return false;
  }
  function ringBlast(b, z, held = 0) {
    const t = held ? close32(held) : soon(0.03),
      own = z < 0.45 ? 'boom1' : z < 0.68 ? 'boom2' : 'boom3';
    // the heaviest sound of the game: it stands above everything that sounded before it
    const k = 1.5 + 0.8 * z;
    if (z > 0.45) snd.burst(0.5 + z, t);
    // the music makes room, then falls back in
    snd.duck(z > 0.45 ? 0.2 : 0.5, 0.1 + 0.2 * z, 0.2 + 0.35 * z, t, 0.004);
    snd.hit(own, { t, v: k * (0.7 + 0.45 * z), up: score.tuneTo({ boom1: 31, boom2: 29, boom3: 26 }[own]), bus: 'far', imp: 14 });
    snd.hit('crack', { t, v: k * (0.35 + 0.4 * z), up: -4, pan: side(b.cx), imp: 9 });
    snd.hit('warSlam', { t, v: k * (0.45 + 0.4 * z), up: score.tuned.B, bus: 'near', imp: 12 });
    snd.hit('debris', { t: t + 0.12, v: k * (0.3 + 0.5 * z), up: -5 * z, imp: 8 });
    if (z > 0.4) {
      snd.hit('braam', { t, v: k * (0.2 + 0.4 * z), up: score.tuneTo(38), bus: 'far', imp: 11 });
      stab(t, k * 0.5 * z, 4, 8);
    }
    if (b.ember > 2) snd.hit('dragon', { t: t + 0.02, v: k * 0.35, up: -5, bus: 'far', imp: 11 }); // the fire of three embers
    if (z > 0.62) snd.hit('ha', { t, v: k * (0.25 + 0.3 * z), up: score.reg(33) - 39, bus: 'far', imp: 9 });
    if (z > 0.7) snd.hit('gongMid', { t, v: k * (0.3 + 0.3 * z), up: score.tuned.G, bus: 'metal', imp: 9 });
    if (z > 0.8 && every('grand', 6)) {
      snd.hit('gongBig', { t, v: k * 0.6, up: score.tuneTo(31) * 0.5, bus: 'metal', imp: 9 });
      if (z > 0.88) score.rest(1);
    }
    roll = min(1.6, roll + 0.5 * z);
    loud = min(loud, 0.6);
    broken = 0;
    killsAt = kills;
    hold = 0.36; // what breaks in the blast is part of the blast
    score.warm(0.5 * z);
  }
  // how many it broke: rubble, and for a great one the horns answer with two notes
  function ringThanks(b) {
    if (!live() || b.soft || b.kills < 60) return;
    const L = Math.log2(b.kills),
      s = 15 / music.bpm,
      t = snd.now();
    snd.hit('debris', { t, v: 0.05 * L, up: b.kills > 600 ? -7 : -3, imp: 6 });
    if (b.kills > 250 && every('answer', 4)) {
      const a = beatTime(beatAfter(music.t + 0.25, 4)) - soundOff;
      score.hold('horn', score.note(0, 38), { t: a, v: 0.24, att: 0.02, len: 3.4 * s, imp: 8 });
      score.hold('horn', score.note(3, 38), { t: a + 4 * s, v: 0.3, att: 0.02, len: 10 * s, imp: 8 });
      snd.hit('warBig', { t: a, v: 0.4, up: score.tuned.B, bus: 'drums', imp: 7 });
      snd.hit('warSlam', { t: a + 4 * s, v: 0.45, up: score.tuned.B, bus: 'drums', imp: 7 });
    }
  }
  // the ring is burnt round: everybody in it cracks, and for the length of a held breath there is nothing else
  on('crack', (b) => {
    cracks = true;
    const s = rush.find((q) => q.b === b);
    if (!s || !live()) return;
    const t = snd.now() + 0.002,
      z = s.big;
    s.cracked = t;
    for (const q of [s.hiss, s.climb])
      if (q && !s.still) {
        q.g.gain.setTargetAtTime(0, t, 0.007);
        q.s.stop(t + 0.07);
      }
    s.still = true;
    // a small one is not worth a hole in the music
    if (b.n > 25) snd.gap(t, 0.12 + (b.n > 400 ? 0.2 : b.n > 100 ? 0.13 : 0.08));
    else snd.duck(0.35, 0.14, 0.12, t, 0.01);
    snd.hit('snap', { t, v: 0.5 + 0.4 * z, up: -3 - 3 * z, pan: side(b.cx), bus: 'front', imp: 12 });
    if (z > 0.45) snd.hit('split', { t, v: 0.35 + 0.5 * z, up: -3 - 3 * z, len: 0.13, pan: side(b.cx), bus: 'front', imp: 12 });
  });
  on('break', (b) => {
    const s = rush.find((q) => q.b === b);
    if (!s) return;
    s.broken = true;
    if (!live()) return;
    rush.splice(rush.indexOf(s), 1);
    // the picture holds now, and with it the silence. Bang and falling clay start together when it is let go
    ringBlast(b, min(1, s.big + 0.1 * (b.ember || 0)), typeof stop === 'number' ? clamp(stop, 0.001, 0.2) : 0.001);
  });
  on('ring', ringStart, 50);
  on('ringblast', ringThanks);
  // the night once more, as a drawing (pages/retold.js): a brush on paper and nothing louder, it is heard after every night. Rings can come ten in a second:
  // then only every third or fourth is heard, and softer
  let toldAt = -9;
  on('newcard', () => ((toldAt = -9), (last = {})));
  on('retold', (o) => {
    if (!o || !snd.on) return;
    const t = snd.now() + 0.005,
      z = min(1, sqrt((o.k || 0) / 900)),
      o1 = (v, up, more) => ({ t, v: 5 * v, up, pan: -0.35, bus: 'near', imp: 5, ...more }); // the drawing is on the left side
    snd.duck(0.5, 0.5, 1.2, t, 0.3); // the music makes a little room as long as it draws
    if (o.what === 'ring') {
      const gap = t - toldAt;
      if (gap < 0.075) return;
      toldAt = t;
      const v = (0.1 + 0.2 * z) * clamp(gap / 0.35, 0.55, 1);
      snd.hit('brush', o1(o.k ? v : 0.07, 5 - 9 * z + rand(-1, 1), { len: 0.16 + 0.3 * z, att: 0.02 }));
      if (z > 0.35) snd.hit('warLow', o1(0.07 * z, score.tuned.D - 3, { t: t + 0.12, bus: 'far' }));
    } else if (o.what === 'seal') {
      snd.hit('thud', o1(0.12, -4, { len: 0.25 }));
      snd.hit('paper', o1(0.12, -6, { t: t + 0.02 }));
    } else if (o.what === 'stopped') snd.hit('brush', o1(0.16, 6, { len: 0.18 }));
    else if (o.what === 'lost') snd.hit('brush', o1(0.24, -9, { len: 0.6, att: 0.12 }));
    else if (o.what === 'falls') snd.hit('clay2', o1(0.12, -5));
    else if (o.what === 'giant') {
      snd.hit('warLow', o1(0.12, score.tuned.D - 5, { bus: 'far' }));
      snd.hit('debris', o1(0.1, -6, { t: t + 0.05, len: 1.2, bus: 'far' }));
    } else if (o.what === 'end') {
      snd.hit('brush', o1(0.32, -5, { len: 0.8, att: 0.03 }));
      snd.hit('paper', o1(0.16, -5, { t: t + 0.7 }));
    }
  });

  // rain and wind of the place
  function sky() {
    const w = typeof weather === 'object' ? weather : null,
      r = (w && w.rain) || 0,
      g = (w && w.wind) || 0;
    if (r || snd.loops.rain) snd.set(snd.loop('rain', 'air'), 0.5 * min(1.15, r), 0.4);
    if (g || snd.loops.gale) snd.set(snd.loop('gale', 'air'), 0.8 * g, 0.4);
  }
  // ── every step
  on('step', (dt) => {
    const made = kills - killsAt;
    killsAt = kills;
    if (!live()) {
      broken = jade = 0;
      booms = null;
      rush.length = 0;
      return;
    }
    loud *= exp(-dt / 1.6);
    roll *= exp(-dt / 0.9);
    hold = max(0, hold - dt);
    if (made > 0 && !hold) broken += made;
    for (let k = rush.length; k--;) if (!ringRun(rush[k])) rush.splice(k, 1);
    // on the next thirty-second?
    const m = music.t + 1 / 60,
      q = max(0, music.n),
      a = beatTime(q),
      half = floor(((m - a) / (beatTime(q + 1) - a)) * 2) + q * 2;
    if (half !== sub) {
      sub = half;
      const t = soon();
      // in a long roar only the stronger beats speak
      if (broken && (loud < 0.9 || half % 2 === 0)) {
        fallen(broken, t);
        broken = 0;
      }
      if (booms && (loud < 1 || half % 2 === 0 || booms.r > 4)) {
        bang(booms, t);
        booms = null;
      }
      // jade: a breath on a tone of the chord, at most three in a second, very soft
      if (jade && every('jade', 0.34)) {
        snd.hit('breath', {
          t,
          v: min(0.2, 0.09 + 0.012 * jade),
          up: score.ladder([0, 1, 2, 1][jadeN++ & 3], 57) - 62,
          pan: jadeN & 1 ? 0.35 : -0.35,
          bus: 'far',
          imp: 1,
        });
        jade = 0;
      }
    }
    if (tick % 12 === 0) {
      army();
      sky();
    }
    const w = hero.alive && hero.hp < hero.max * 0.3;
    if (w !== weak) {
      weak = w;
      haze();
    }
  });

  // ── the army is an instrument: feet in step, shields struck together, and throats. It grows with how many are awake and near.
  function army() {
    const f = score.field;
    near += (f.near - near) * 0.18;
    close += (min(1, hero.cont / 6) - close) * 0.15;
    // these three go on from step to step: one that is no number would stay so for the rest of the night
    if (!isFinite(near)) near = 0;
    if (!isFinite(close)) close = 0;
    if (!isFinite(roll)) roll = 0;
    const v = score.frozen ? 0 : min(1, sqrt(near / 320)),
      go = clamp(f.fast / 3, 0.3, 1.2);
    snd.set(snd.loop('crowd', 'crowd'), 0.55 * v * go);
    snd.set(snd.loop('rattle', 'crowd'), 0.06 * v * go);
    snd.set(snd.loop('roar', 'crowd'), 0.05 * v + 0.55 * close * v);
    snd.set(snd.loop('thunder', 'near'), min(0.55, 0.4 * roll));
  }
  on('beat', (b) => {
    if (!live() || !hero.alive || score.frozen) return;
    const at = beatTime(b.n + 4) - soundOff,
      v = min(1, sqrt(near / 320)),
      q = b.n % 16;
    if (near > 20 && b.n % (near > 110 ? 4 : 8) === 0) {
      const name = near > 160 ? 'trampTight' : 'tramp',
        s = snd.bank[name];
      if (s) snd.hit(name, { t: at - s.lead, v: (0.3 + 0.5 * v) * (b.n % 8 ? 0.8 : 1), up: rand(-1.5, 0.5), bus: 'crowd', imp: 3 });
      else snd.want(name);
      if (near > 90 && q === 12) snd.hit('shield', { t: at, v: 0.26 * v, up: -2, bus: 'crowd', imp: 2.5 });
    }
    // hu … ha: every second bar, then every bar, then twice in a bar
    const often = near > 260 ? 8 : near > 130 ? 16 : 32,
      c = (b.n + 4) % often;
    if (near > 45 && (c === 0 || c === (often === 8 ? 4 : 8))) {
      const ha = c > 0;
      snd.hit(ha ? 'ha' : 'hu', { t: at - 0.02, v: (0.1 + 0.26 * v) * (1 + 0.5 * close), up: score.reg(33) - (ha ? 39 : 36), bus: 'men', imp: 3 });
    }
    // steel when the jade blades have something to cut
    if (blades.length && near > 12 && b.n % 4 === 2)
      snd.hit('steel', { t: max(snd.now(), beatTime(b.n) - soundOff), v: 0.05, up: rand(-4, 0), pan: rand(-0.4, 0.4), imp: 0.7 });
    if (weak && b.n % 8 === 0) {
      const t = max(snd.now(), beatTime(b.n) - soundOff);
      snd.hit('heart', { t, v: 0.7, bus: 'near', imp: 7 });
      snd.hit('heart', { t: t + 0.17, v: 0.45, bus: 'near', imp: 7 });
    }
  });
  // nearly dead, or choosing: the music comes from behind a wall
  function haze() {
    let hz = veil ? 520 : weak ? 1000 : 15500,
      all = 15500;
    for (const k in fogs) {
      hz = min(hz, fogs[k][0]);
      all = min(all, fogs[k][1]);
    }
    snd.muffle(hz, hz < 15500 ? 0.06 : 0.1);
    snd.veil(all, all < 15500 ? 0.05 : 0.08);
    snd.dim(fogs.hat ? 0.6 : 1, 0.08);
  }
  // others may shut his ears too (sound/fight.js): fog('hat', highest tone of the music, of the battle), fog('hat') takes it away
  function fog(name, music, all) {
    if (music) fogs[name] = [music, all || 16000];
    else if (!fogs[name]) return;
    else delete fogs[name];
    haze();
  }
  on('reset', () => {
    weak = veil = false;
    broken = jade = loud = near = close = roll = 0;
    booms = null;
    rush.length = 0;
    killsAt = 0;
    last = {};
    haze();
    for (const n of ['crowd', 'rattle', 'roar', 'thunder']) snd.set(snd.loop(n, n === 'thunder' ? 'near' : 'crowd'), 0);
  });
  on('begin', () => {
    if (!snd.on) return;
    const t = snd.now() + 0.05;
    snd.hit('warSlam', { t, v: 0.9, up: score.tuned.B, bus: 'drums', imp: 12 });
    snd.hit('gongBig', { t, v: 0.5, up: -2, bus: 'metal', imp: 9 });
    snd.hit('hu', { t, v: 0.3, up: score.reg(33) - 36, bus: 'men', imp: 6 });
  });

  // ── giants: the ground grinds, the horns tear, drums roll; when one falls there is only the fall, and then silence
  on('giantrise', (g) => {
    score.giant(8);
    if (!live() || (g && g.toy)) return; // the toys of the Emperor climb up in sound/toys.js
    const t = soon(),
      s = 15 / music.bpm;
    snd.burst(16 * s + 1.2, t);
    snd.hit('gongBig', { t, v: 0.6, up: -3, bus: 'metal', imp: 9 });
    snd.hit('braam', { t, v: 0.7, up: score.tuneTo(38), bus: 'far', imp: 10 });
    snd.hit('grind', { t, v: 0.5, up: -5, bus: 'crowd', imp: 9, att: 0.6, len: 3.2 });
    snd.hit('warRoll', { t: t + 16 * s - 2.2 > t ? t + 16 * s - 2.2 : t, v: 0.6, bus: 'drums', imp: 9 });
    snd.hit('warSlam', { t: t + 16 * s, v: 0.7, up: score.tuned.B, bus: 'drums', imp: 9 });
    snd.hit('braam', { t: t + 16 * s, v: 0.75, up: score.tuneTo(38) + 1, bus: 'far', imp: 10 });
  });
  on('gianthit', () => {
    score.giant(8);
    if (!live() || !every('ghit', 0.5)) return;
    const t = soon();
    snd.hit('boom1', { t, v: 0.45, up: -3, imp: 5 });
    snd.hit('debris', { t, v: 0.5, up: -7, imp: 4 });
    snd.hit('braam', { t, v: 0.25, up: score.tuneTo(38) + 1, bus: 'far', imp: 4 });
  });
  on('giantfall', () => {
    score.giant(0);
    score.rest(2);
    if (!live()) return;
    const t = soon();
    snd.burst(3, t);
    snd.duck(0.01, 1.3, 0.9, t, 0.015);
    snd.hit('boom3', { t, v: 1.1, up: score.tuneTo(26), bus: 'far', imp: 20 });
    snd.hit('warSlam', { t, v: 0.9, up: score.tuned.B - 2, bus: 'far', imp: 20 });
    snd.hit('gongBig', { t, v: 0.9, up: -3, bus: 'metal', imp: 20 });
    snd.hit('debris', { t: t + 0.1, v: 0.9, up: -8, imp: 15 });
    snd.hit('debris', { t: t + 0.6, v: 0.6, up: -5, imp: 12 });
    snd.hit('braam', { t: t + 0.05, v: 0.7, up: score.tuneTo(38), bus: 'far', imp: 15 });
  });
  on('fall', () => {
    if (!live()) return;
    const t = snd.now();
    snd.duck(0.02, 1.8, 1.4, t, 0.05);
    snd.hit('warSlam', { t, v: 0.8, up: score.tuned.B - 2, bus: 'far', imp: 20 });
    snd.hit('gongBig', { t, v: 0.8, up: -4, bus: 'metal', imp: 20 });
    snd.hit('braam', { t: t + 0.02, v: 0.5, up: score.tuneTo(38), bus: 'far', imp: 15 });
  });
  on('win', () => {
    if (!live()) return;
    const t = snd.now();
    snd.leave(0.06);
    snd.duck(0.01, 1.9, 0.3, t, 0.02);
    snd.hit('boom3', { t, v: 1.2, up: score.tuneTo(26), bus: 'far', imp: 20 });
    snd.hit('warSlam', { t, v: 1, up: score.tuned.B, bus: 'far', imp: 20 });
    snd.hit('gongBig', { t, v: 1, bus: 'metal', imp: 20 });
  });

  // ── the list of names. { x: place left/right, v: loudness 0 to 1, r: size }
  const drum = (name, up, v) => (o) => snd.hit(name, { t: soon(), v: v * (o.v ?? 0.7), up: up(), bus: 'near', imp: 4 });
  const say = {
    boom: ({ r = 2.5, x = hero.x }) => {
      if (evening.sky) return evening.shell(r, x);
      const f = far(x);
      if (!booms) booms = { n: 1, r, x, far: f };
      else {
        booms.n++;
        if (r > booms.r) Object.assign(booms, { r, x, far: f });
      }
    },
    whistle: ({ x = hero.x, v = 1, r = 1 }) =>
      // under the open sky it is only air that is torn, no whistle
      evening.sky
        ? snd.hit('whoosh', { v: 0.16 * v, up: -9, att: 0.3, pan: side(x), bus: 'far', imp: 2 })
        : every('whistle', 0.2) && snd.hit(r > 3 ? 'whistleLong' : 'whistle', { v: 0.12 * v, up: rand(-3, 1), pan: side(x), imp: 0.8 }),
    zap: ({ v = 1, r = 1 }) => {
      if (!every('zap', 0.16)) return;
      snd.hit('crack', { t: soon(), v: 0.3 * v, up: r > 2 ? -5 : rand(-2, 2), imp: 2.5 });
      roll = min(1.6, roll + 0.15);
    },
    gong: ({ v = 0.5 }) => {
      if (evening.sky) return evening.greatest();
      if (!every('gong', 0.18)) return;
      const t = soon();
      if (v > 0.95) snd.hit('gongBig', { t, v: 0.75, up: -1, bus: 'metal', imp: 12 });
      snd.hit('gongMid', { t, v: 0.25 + 0.5 * min(1, v), up: score.tuned.G, bus: 'metal', imp: 4 });
      if (v >= 0.3) snd.hit('warBig', { t, v: 0.4 * min(1, v + 0.3), up: score.tuned.B, bus: 'near', imp: 4 });
    },
    // the great bell of the temple, far away: the end of the last night
    temple: ({ v = 0.7 }) => snd.hit('temple', { t: soon(), v: 0.7 * v, up: score.tuneTo(50) - 12, bus: 'far', imp: 12 }),
    bell: ({ v = 0.6, r = 1 }) => snd.hit('temple', { t: soon(), v: 0.6 * v, up: score.tuneTo(50) - (r > 1.5 ? 12 : 0), bus: 'metal', imp: 6 }),
    // well drawn rings in a row: a bell, each time a step higher. A feast: 400 and more in one ring
    row: ({ r = 2, x = hero.x }) => {
      const t = soon(0.1),
        up = score.ladder(min(9, r - 1), 50) - 50;
      snd.hit('temple', { t, v: 0.5, up: score.tuneTo(50) + up, pan: side(x), bus: 'metal', imp: 9 });
      snd.hit('warMid', { t, v: 0.45, up: score.tuned.M + min(5, r - 2), bus: 'near', imp: 8 });
    },
    feast: () => {
      const t = soon();
      snd.hit('gongBig', { t, v: 0.8, bus: 'metal', imp: 13 });
      snd.hit('ha', { t: t + 0.35, v: 0.7, up: score.reg(33) - 39, bus: 'men', imp: 9 });
      // the great horns open: no run of little bells
      for (const [k, lo] of [[0, 38], [3, 38], [5, 45]]) score.hold('horn', score.note(k, lo), { t: t + 0.1, v: 0.34, att: 0.12, len: 1.5, imp: 10 }); // prettier-ignore
      snd.hit('temple', { t: t + 0.1, v: 0.45, up: score.tuneTo(50) - 12, bus: 'metal', imp: 9 });
    },
    drum: drum('warBig', () => score.tuned.B, 0.7),
    // the orders of the places: men carry powder over a plank, the keepers of the lamps set out, a runner lights his torch
    load: ({ v = 1, x = hero.x }) => {
      const t = soon(),
        pan = side(x);
      snd.hit('split', { t, v: 0.7 * v, up: -12, len: 0.6, pan, bus: 'front', imp: 11 });
      snd.hit('hu', { t: t + 0.25, v: 0.6 * v, up: score.reg(33) - 36, pan, bus: 'far', imp: 9 });
      [0.5, 0.78, 1.02].forEach((d) => snd.hit('warRim', { t: t + d, v: 0.6 * v, up: -7, pan, bus: 'near', imp: 7 }));
    },
    keepers: ({ v = 1, x = hero.x }) => {
      const t = soon(),
        pan = side(x);
      snd.hit('breath', { t, v: 1.2 * v, up: score.ladder(0, 45) - 62, pan, bus: 'front', imp: 10 });
      [0.1, 0.45, 0.8].forEach((d) => snd.hit('warRim', { t: t + d, v: 0.45 * v, up: -9, pan, bus: 'near', imp: 8 }));
    },
    torch: ({ v = 1, x = hero.x }) => {
      const t = soon(),
        pan = side(x);
      snd.hit('whoosh', { t, v: 0.7 * v, up: -5, pan, bus: 'front', imp: 11 });
      snd.hit('crackle', { t: t + 0.05, v: 0.4 * v, up: -3, len: 1.2, pan, bus: 'front', imp: 10 });
    },
    slam: drum('warSlam', () => score.tuned.B, 0.8),
    snare: drum('warHigh', () => score.tuned.S, 0.4),
    wood: drum('warRim', () => 0, 0.4),
    shield: drum('shield', () => 0, 0.6),
    // a block marches over the shards of the broken: v = how thick they lie and how near, r = how fast it goes. Two steps, never twice the same, and small,
    // for it goes on all night
    crunch: ({ v = 0.5, x = hero.x, r = 0.3 }) => {
      const t = snd.now(),
        k = 0.3 + 0.75 * clamp(v, 0, 1),
        up = -5 + 4 * clamp(r, 0, 1);
      for (const d of [0, 0.15 - 0.05 * clamp(r, 0, 1)])
        snd.hit('crunch', { t: t + d + 0.02 * Math.random(), v: k * (d ? 0.7 : 1), up: up + rand(-2, 2), len: 0.32, pan: side(x), bus: 'near', imp: 1.5 + 2 * v }); // prettier-ignore
    },
    crumble: ({ v = 0.6, x = hero.x, r = 1 }) => snd.hit('debris', { t: soon(), v: 0.8 * v, up: r > 3 ? -7 : -2, pan: side(x), imp: 4 }),
    crackle: ({ v = 0.6, x = hero.x }) => every('crackle', 0.25) && snd.hit('crackle', { v: 0.14 * v, up: -5, pan: side(x), imp: 1.5 }),
    cracker: ({ v = 0.6 }) => (roll = min(1.6, roll + 0.05 * v)),
    whoosh: ({ v = 0.6, x = hero.x, r = 1 }) => every('whoosh', 0.06) && snd.hit('whoosh', { v: 0.3 * v, up: r > 2 ? -7 : -2, pan: side(x), imp: 2 }),
    claw: ({ v = 0.6, x = hero.x }) => every('claw', 0.12) && snd.hit('steel', { v: 0.16 * v, up: -5, pan: side(x), imp: 2 }),
    grind: ({ v = 0.6 }) => every('grind', 0.4) && snd.hit('grind', { v: 0.4 * v, up: -4, att: 0.2, len: 0.8, bus: 'crowd', imp: 3 }),
    shout: ({ v = 0.7 }) => every('shout', 0.3) && snd.hit('ha', { t: soon(), v: 0.5 * v, up: score.reg(33) - 39, bus: 'men', imp: 4 }),
    braam: ({ v = 0.7 }) => every('braam', 0.8) && snd.hit('braam', { t: soon(), v: 0.7 * v, up: score.tuneTo(38), bus: 'far', imp: 8 }),
    blade: ({ v = 0.6, x = hero.x }) => every('blade', 0.12) && snd.hit('steel', { t: soon(), v: 0.1 * v, up: rand(-4, 0), pan: side(x), imp: 1 }),
    danger: ({ v = 0.7 }) => every('danger', 0.3) && snd.hit('warRim', { t: soon(), v: 0.4 * v, up: -5, bus: 'near', imp: 5 }),
    pick: () => jade++,
    dash: () => {
      if (!every('dash', 0.05)) return;
      snd.hit('whoosh', { v: 0.42, up: -5, imp: 4 });
      snd.hit('pop', { v: 0.22, up: -4, imp: 3 });
    },
    // ── the side goals and the places
    lion: () => {
      const t = soon();
      for (const [k, v] of [
        [0, 0.7],
        [1.5, 0.45],
        [2, 0.55],
        [3, 0.8],
      ])
        snd.hit(k === 3 ? 'warBig' : 'warMid', {
          t: t + (k * 60) / music.bpm,
          v: 0.6 * v,
          up: k === 3 ? score.tuned.B : score.tuned.M,
          bus: 'near',
          imp: 6,
        });
      snd.hit('ha', { t: t + 180 / music.bpm, v: 0.4, up: score.reg(33) - 39, bus: 'men', imp: 5 });
    },
    kite: ({ x = hero.x }) => snd.hit('whistleLong', { v: 0.16, up: -5, pan: side(x), imp: 4 }),
    jar: () => {
      const t = soon();
      snd.hit('clay3', { t, v: 0.9, up: -7, imp: 6 });
      snd.hit('debris', { t, v: 0.5, up: -3, imp: 5 });
      snd.hit('warMid2', { t, v: 0.4, up: score.tuned.M, bus: 'near', imp: 5 });
    },
    shrine: () => {
      const t = soon();
      snd.hit('temple', { t, v: 0.5, up: score.tuneTo(50) - 12, bus: 'metal', imp: 7 });
      say.chime({ v: 0.6 });
    },
    bridge: ({ x = hero.x }) => {
      const t = soon();
      snd.hit('crack', { t, v: 0.6, up: -6, pan: side(x), imp: 6 });
      snd.hit('debris', { t: t + 0.05, v: 0.7, up: -7, imp: 6 });
    },
    skip: ({ v = 0.6, x = hero.x }) => every('skip', 0.1) && snd.hit('drip', { v: 0.4 * v, up: rand(-7, -3), pan: side(x), imp: 1.5 }),
    surge: ({ v = 0.7 }) =>
      every('surge', 0.8) &&
      (snd.hit('whistleLong', { v: 0.4 * v, up: -12, bus: 'far', imp: 5 }),
      snd.hit('grind', { v: 0.3 * v, up: -7, att: 0.5, len: 1.8, bus: 'crowd', imp: 4 })),
    paperfall: ({ v = 0.7, x = hero.x }) =>
      every('pfall', 0.15) &&
      (snd.hit('paper', { v: 0.5 * v, up: -7, pan: side(x), imp: 3 }),
      snd.hit('warMid2', { t: soon(), v: 0.25 * v, up: score.tuned.M, bus: 'near', imp: 2.5 })),
    paperfire: ({ v = 0.7, x = hero.x }) =>
      every('pfire', 0.25) &&
      (snd.hit('whoosh', { v: 0.35 * v, up: -9, pan: side(x), imp: 3 }), snd.hit('crackle', { v: 0.12 * v, up: -7, pan: side(x), imp: 2 })),
    lanterns: ({ v = 0.7 }) => every('lanterns', 1) && snd.hit('whoosh', { v: 0.3 * v, up: -7, bus: 'far', imp: 3 }),
    unfold: ({ v = 0.7, x = hero.x }) => every('unfold', 0.1) && snd.hit('paper', { v: 0.5 * v, up: -3, pan: side(x), imp: 3 }),
    // a gust: it is heard coming 2.4 s before it is there
    wind: ({ v = 0.8 }) => snd.hit('gust', { v: 0.75 * v, bus: 'far', imp: 7 }),
    avalanche: ({ v = 0.8 }) => {
      if (!every('avalanche', 1)) return;
      const t = snd.now();
      snd.hit('grind', { t, v: 0.8 * v, up: -9, att: 0.25, len: 2.4, bus: 'far', imp: 10 });
      snd.hit('boom3', { t: t + 0.3, v: 0.7 * v, up: score.tuneTo(26), bus: 'far', imp: 10 });
      snd.hit('debris', { t: t + 0.5, v: 0.6 * v, up: -9, imp: 8 });
      roll = 1.6;
    },
    // the sea comes back in 7 s: three calls of the great horns, the same tone each time, nothing else in the game sounds like it
    tide: ({ v = 0.8 }) => {
      const t = soon();
      for (let k = 0; k < 3; k++) {
        score.hold('horn', score.reg(33), { t: t + 1.1 * k, v: 0.62 * v, att: 0.06, len: 0.75, bus: 'far', imp: 14 });
        score.hold('horn', score.reg(33) + 12, { t: t + 1.1 * k, v: 0.4 * v, att: 0.06, len: 0.75, bus: 'far', imp: 14 });
        snd.hit('warLow', { t: t + 1.1 * k, v: 0.6 * v, up: score.tuned.D, bus: 'near', imp: 10 });
      }
    },
    // thin glass under a high ceiling
    pearl: ({ v = 0.7, x = hero.x }) =>
      every('pearl', 0.1) && snd.hit('glass', { t: soon(), v: 0.3 * v, up: score.ladder(1, 74) - 77, pan: side(x), bus: 'far', imp: 6 }),
    // ── the scenes
    brush: ({ v = 0.7, x = hero.x, r = 0.8 }) => {
      const slow = clamp(Math.round(12 * Math.log2(1.5 / clamp(r, 0.3, 3))), -10, 10);
      snd.hit('brush', { v: 0.35 * v, up: slow, pan: side(x), bus: 'near', len: min(r, 3), imp: 6 });
    },
    drip: ({ v = 0.7 }) => snd.hit('drip', { v: 0.6 * v, up: rand(-4, 0), bus: 'far', imp: 6 }),
    powder: ({ v = 0.7, r = 1.2 }) => (
      snd.hit('hiss', { v: 0.16 * v, up: -4, att: 0.05, len: clamp(r, 0.2, 2.2), imp: 6 }),
      snd.hit('crackle', { v: 0.1 * v, up: -7, imp: 5 })
    ),
    // with a size: a row of lamps is lit, each a step higher. Without: a lamp goes out
    lamp: ({ v = 0.7, r = 0 }) => {
      if (!r) return say.lampout({ v });
      const t = snd.now();
      if (every('lamps', 1)) lampN = 0;
      last.lamps = t;
      snd.hit('whoosh', { t, v: 0.14 * v, up: -6, bus: 'far', imp: 5 });
      snd.hit('breath', { t, v: 0.3 * v, up: score.ladder(min(8, lampN++), 45) - 62, bus: 'far', imp: 7 });
      snd.hit('warLow', { t, v: 0.2 + 0.1 * r, up: score.tuned.D, bus: 'near', imp: 7 });
    },
    lampout: ({ v = 0.7 }) => (
      snd.hit('whoosh', { v: 0.18 * v, up: -9, bus: 'far', imp: 6 }),
      snd.hit('warLow', { v: 0.3 * v, up: score.tuned.D, bus: 'far', imp: 6 })
    ),
    paperfold: ({ v = 0.7 }) => snd.hit('paper', { v: 0.45 * v, up: rand(-3, 1), imp: 6 }),
    hat: ({ v = 0.7 }) => snd.hit('straw', { v: 0.5 * v, up: -2, imp: 6 }),
    steps: ({ v = 0.7 }) => snd.hit('snow', { v: 0.4 * v, up: rand(-3, 1), imp: 5 }),
    eye: ({ v = 0.7 }) => (
      snd.hit('hiss', { v: 0.12 * v, up: -2, len: 0.16, imp: 6 }),
      snd.hit('breath', { v: 0.22 * v, up: score.ladder(0, 50) - 62, bus: 'far', imp: 6 })
    ),
    // something of his has come back: one deep breath, and low strings that swell under it. No run of tones
    chime: ({ v = 0.7 }) => {
      const t = snd.now() + 0.01,
        o = { t, att: 0.9, len: 2.6, bus: 'far', imp: 7 };
      snd.hit('breath', { t, v: 0.5 * v, up: score.ladder(0, 45) - 62, bus: 'far', imp: 7 });
      snd.hit('warLow', { t, v: 0.3 * v, up: score.tuned.D, bus: 'far', imp: 7 });
      score.hold('strings', score.reg(26), { ...o, v: 0.3 * v });
      score.hold('strings', score.reg(38), { ...o, v: 0.16 * v });
      score.hold('strings', score.ladder(1, 43), { ...o, v: 0.12 * v });
    },
    // the dash is back: a short intake of breath and a soft skin, felt more than heard
    ready: () => {
      if (!every('ready', 0.2)) return;
      snd.hit('whoosh', { v: 0.2, up: 4, imp: 5 });
      snd.hit('warMid2', { t: soon(), v: 0.32, up: score.tuned.M, bus: 'near', imp: 5 });
    },
    hurt: ({ v = 0.7 }) => {
      if (!every('hurt', 0.28)) return;
      snd.hit('hurt', { v: 0.7 * v, up: -3, imp: 8 });
      snd.duck(0.7, 0.05, 0.15);
    },
    level: () => {
      veil = true;
      haze();
      const t = snd.now();
      snd.hit('warLow', { t, v: 0.6, up: score.tuned.D, bus: 'near', imp: 9 });
      score.hold('strings', score.ladder(0, 43), { t, v: 0.12, att: 0.4, len: 2.5, bus: 'far', imp: 8 });
      score.hold('strings', score.ladder(1, 43), { t, v: 0.1, att: 0.5, len: 2.5, bus: 'far', imp: 8 });
    },
    choose: () => {
      veil = false;
      haze();
      const t = snd.now();
      snd.hit('warBig', { t, v: 0.5, up: score.tuned.B, bus: 'near', imp: 9 }); // short: the thing that was chosen speaks right after it (sound/things.js)
    },
    turn: () => every('turn', 0.05) && snd.hit('whoosh', { v: 0.12, up: 3, imp: 2 }),
    tick: () => snd.hit('warRim', { v: 0.08, up: -6, imp: 2 }),
  };
  on('pearl', (o) => {
    if (!live() || !every('burst', 0.12)) return;
    const t = soon();
    snd.hit('crack', { t, v: 0.45, up: 3, pan: side(o.x), imp: 6 });
    snd.hit('glass', { t, v: 0.2, up: -5, pan: side(o.x), bus: 'far', imp: 5 });
    say.boom({ r: 4, x: o.x });
  });
  // the workshop: gunpowder is poured and a drum answers, higher with every step of a shelf; given back, it only runs through the hand
  const shelves = {}; // the step each shelf had when it was last heard of
  if (typeof shop !== 'undefined') for (const k of ['ring', 'weapon', 'me']) shelves[k] = shop.of(k); // not there on the listening page
  on('shop', (o) => {
    if (!snd.on || !o) return;
    const t = snd.now() + 0.005,
      up = o.step > (shelves[o.shelf] ?? o.step - 1);
    shelves[o.shelf] = o.step;
    snd.hit('hiss', { t, v: 0.12, up: up ? -3 : -8, att: 0.03, len: up ? 0.35 : 0.6, imp: 6 });
    if (!up) return snd.hit('paper', { t: t + 0.1, v: 0.2, up: -6, imp: 6 });
    snd.hit('warMid2', { t: t + 0.3, v: 0.6, up: score.tuned.M + o.step - 1, bus: 'near', imp: 9 });
    snd.hit('warLow', { t: t + 0.3, v: 0.4, up: score.tuned.D, bus: 'near', imp: 9 });
    if (o.step > 4) snd.hit('gongMid', { t: t + 0.32, v: 0.4, up: score.tuned.G, bus: 'metal', imp: 9 });
  });
  // a badge is stamped onto the paper: a dull thud. Bronze rings after it, low; jade is a deep gong, hardly touched. A row of them after a night is a slow drum
  on('badge', (q) => {
    if (!snd.on) return;
    const t = snd.now() + 0.005;
    snd.hit('warMid2', { t, v: 0.7, up: score.tuned.M, bus: 'near', imp: 9 });
    snd.hit('warLow', { t, v: 0.35, up: score.tuned.D, bus: 'near', imp: 9 });
    snd.hit('paper', { t, v: q.secret ? 0.4 : 0.14, up: -5, imp: 7 });
    if (q.metal === 2) snd.hit('temple', { t, v: 0.26, up: score.tuneTo(50) - 12, bus: 'metal', imp: 8 });
    if (q.metal === 3) {
      snd.hit('gongMid', { t, v: 0.36, up: score.tuned.G - 5, bus: 'metal', imp: 9 });
      snd.hit('temple', { t: t + 0.02, v: 0.22, up: score.tuneTo(50) - 12, bus: 'far', imp: 8 });
    }
  });
  // the last lamps of the hall: seven seconds in which the music holds its breath, then the army has seen him
  on('lamps', (o) => {
    if (o.stage === 3) onBeat(() => !score.frozen && score.still(6.6), 1, 0.05); // unless the hall has its own great moment (`reveal`)
  });
  // ── formations: a block of two hundred steps forward at once, a troop breaks out, two lines clap together
  const stamp = (t, v) => {
    const b = snd.bank.trampTight;
    if (b) snd.hit('trampTight', { t: max(snd.now(), t - b.lead), v, up: -1, bus: 'crowd', imp: 5 });
    else snd.want('trampTight');
  };
  on('tramp', (o) => {
    if (!live()) return;
    const t = soon(0.1),
      v = min(1, 0.35 + 0.1 * ((o && o.n) || 1));
    stamp(t, 1.1 * v);
    snd.hit('warBig2', { t, v: 0.4 * v, up: score.tuned.B, bus: 'crowd', imp: 4 });
  });
  on('sally', () => {
    if (!live() || !every('sally', 0.6)) return;
    const t = soon();
    for (let k = 0; k < 5; k++) stamp(t + 0.2 * k, 0.4 + 0.12 * k);
    snd.hit('ha', { t: t + 0.96, v: 0.45, up: score.reg(33) - 39, bus: 'men', imp: 6 });
  });
  on('clap', () => {
    if (!live() || !every('clap', 0.2)) return;
    const t = soon();
    snd.hit('shield', { t, v: 1, up: -3, bus: 'far', imp: 7 });
    snd.hit('warBig', { t, v: 0.6, up: score.tuned.B, bus: 'near', imp: 7 });
  });
  // the old names
  snd.play = (name, o) => {
    if (snd.on) say[name]?.(o || {});
  };
  const quiet =
    (f) =>
    (...a) =>
      live() && f(...a);
  snd.boom = quiet((r, x) => say.boom({ r, x }));
  snd.shatter = () => {};
  snd.whistle = quiet((x) => say.whistle({ x }));
  snd.zap = quiet((x) => say.zap({ x }));
  snd.gong = quiet((v) => say.gong({ v }));
  snd.pick = quiet(say.pick);
  snd.dash = quiet(say.dash);
  snd.ready = quiet(say.ready);
  snd.hurt = quiet(() => say.hurt({}));
  snd.level = quiet(say.level);
  for (const n of ['choose', 'turn', 'tick']) snd[n] = () => snd.on && say[n]();
  snd.tickMusic = () => score.ahead();
  // the music must go on when the pictures come slowly or stand still for a choice
  setInterval(() => state !== 'pause' && score.ahead(), 60);
  setTimeout(() => snd.load(), 250);
  return { say, fog };
})();
