// ───────── the fight: weight, danger, and what is worth running to (docs/FIGHT.md). It only listens; the file that holds the rule sends the event:
//   strike { x, n: 1 | 2 | 3, heavy, hit }            a blow of the brush begins, `hit` seconds later it arrives
//   struck { x, z, n, heavy, hits, broken, shield }   it arrives (hits 0: in the air; shield >= 0: it bounced off one)      ember { n }      through { by }
//   thrown { x, z, metres, sec, by }                  the hero is knocked away
//   blow { wait, x, z, by }                           a heavy enemy blow lands in `wait` seconds: the music holds its breath just before it
//   hat { at: 'off' | 'taken' | 'back' }              without his hat the world is far away
//   order { at: 'given', kind, x, z, wait } { at: 'stopped' | 'done' }     a drum calls from its place, faster and faster
//   captain { at: 'comes' | 'open' | 'falls', x, z }  panic { x, z, n, sec }
//   bounce { x, z }   dud { b }   stumble   linefire { x, z }   lineout { how }     what goes wrong (weapons/mistakes.js)
//   heart at 'white'   giantbreaks (g)     the end of a giant     winded { g, x, z }   crash { g, x, z }     his ring is gold; the Wheel runs aground
//   lastbeat { sec }   again { left }     'Strong heart': the world stands still, then he is back
//   wave { kind, x, z, v, reach, size }   a movement that runs through the whole army
//   roadout, hordebroken     a block or a whole side is broken before it runs
//   domino { x, z, k, n }    the k-th rank falls over
//   linetorn { x, z, n }     a blow has torn his line, n metres of it     linebursts { x, z }   something lands on it and it is open there
//   shatter { x, z }   three { b }     thin ice in a row; strike, dash and ring within six seconds
//   loose { x, z, n }   backstab { x, z, a } (hero.hemmed rises to 0.55 before it)   strike.n 4: once all round
//   surge { up, sec }                                 a wave of the army begins, or it kneels for a breath (dir.push, 0 to 1, runs with the wave)
//   drumbeat, thinghit, drumbreaks, cartbreaks, hillfalls, statue, sluice                    the things of the orders (places/orders-things.js, places/orders-*.js)
//   heart { at: 'opens', x, z, sec } { at: 'struck' | 'closes' }     phase { g, phase }     plate { g, left }     and dir.press, 0 to 1
const fightSound = (() => {
  // the great moments of the places silence everything (score.freeze); while the heart of a giant burns white only the music is silent
  const live = () => snd.on && state !== 'title' && (!score.frozen || white),
    side = (x) => clamp(((x ?? hero.x) - cam.x) / 30, -0.7, 0.7),
    away = (o) => hypot((o.x ?? hero.x) - hero.x, (o.z ?? 0) - (hero.z ?? 0)),
    near = (o, half = 22) => 1 / (1 + away(o) / half),
    say = (o) => (typeof o === 'string' ? { at: o } : o || {}),
    any = (l) => l[(Math.random() * l.length) | 0],
    low = () => score.tuneTo(38), // bodies and gongs in the key of the music
    chord = (t, l, o) => l.forEach(([who, k, lo]) => score.hold(who, score.ladder(k, lo), { t, imp: 14, bus: 'front', ...o }));

  // ── the blow of the brush: air, a body one feels, the crack of a jar, shards that drop. The three of a row climb down, the third is a great one
  let clay = 0,
    flow = 0; // how many blows lately: in a long row the light ones step back, the third stays what it is
  on('strike', (o) => {
    if (!live() || !o) return;
    const t = snd.now() + 0.002,
      n = clamp(o.n || 1, 1, 3),
      big = o.heavy || n === 3;
    const broom = hero.brush === 'broom'; // slow and heavy: it drags its bristles over the ground first
    snd.hit('whoosh', {
      t,
      v: big || broom ? 0.5 : 0.3,
      up: (big ? -8 : [0, -2, -5][n - 1]) - (broom ? 4 : 0),
      pan: side(o.x),
      bus: 'front',
      imp: 8,
    });
    if (broom) snd.hit('straw', { t, v: 0.6, up: big ? -9 : -7, len: (o.hit || 0.17) + 0.05, pan: side(o.x), bus: 'front', imp: 9 });
    // the last step of the Great brush: once all the way round him
    if (o.n > 3) snd.hit('whoosh', { t: t + 0.08, v: 0.6, up: -12, len: 1, pan: -side(o.x), bus: 'front', imp: 9 });
    // the heavy one is drawn back: what is held in the music is gone until it arrives
    if (big) snd.duck(0.35, max(0.05, (o.hit || 0.17) - 0.03), 0.06, t, 0.02);
  });
  on('struck', (o) => {
    const hits = o ? (o.hits ?? 1) : 0;
    if (!live() || !hits) return;
    const t = snd.now() + 0.002,
      n = clamp(o.n || 1, 1, 3),
      brush = hero.brush || 'round',
      big = (o.heavy || n === 3) && !(brush === 'reed' && n === 3 && !(o.n > 3)), // the reed's third one pulls (`rowpulled`)
      deep = brush === 'broom' ? -3 : brush === 'reed' ? 2 : 0,
      pan = side(o.x);
    if (o.shield >= 0) {
      // against a shield: a hard bright ring, no clay, and it throws the brush back
      snd.aside(0.4, 0.07, 0.1, t);
      snd.hit('shield', { t, v: 1.5, up: big ? -4 : 0, pan, bus: 'front', imp: 14 });
      snd.hit('steel', { t, v: 0.16, up: -4, pan, bus: 'front', imp: 11 });
      snd.hit('warRim', { t: t + 0.004, v: 1, up: -6, pan, bus: 'front', imp: 12 });
      return;
    }
    flow += 1;
    const many = (0.72 + 0.07 * min(hits, 4) + 0.25 * min(1, hits / 40)) / (1 + (big ? 0.025 : 0.07) * max(0, flow - 3)),
      c = 'clay' + (1 + (clay = (clay + 1 + ((Math.random() * 2) | 0)) % 3));
    snd.step(big ? 0.7 : 0.5, t); // what is held in the music steps back
    if (!big) {
      snd.aside(0.35, 0.06, 0.07, t);
      if (brush === 'torch') snd.hit('crackle', { t, v: 0.35, up: 2, len: 0.25, pan, bus: 'front', imp: 7 });
      snd.hit(deep < 0 ? 'thudBig' : 'thud', { t, v: 3.4 * many, up: low() + [0, -2, -2][n - 1] + (deep < 0 ? 1 : deep), bus: 'front', imp: 15 });
      snd.hit('snap', { t: t + 0.004, v: 1.1 * many, up: [1, -2, -2][n - 1] + deep + Math.random() - 0.5, pan, bus: 'front', imp: 11 });
      snd.hit(c, { t: t + 0.05, v: 0.6 * many, up: -2 - 2 * n, pan, bus: 'front', imp: 7 });
      return;
    }
    snd.aside(0.12, 0.14, 0.12, t);
    snd.hit('thudBig', { t, v: 4 * many, up: low() + min(0, deep), bus: 'front', imp: 18 });
    snd.hit('warBig', { t, v: 1.2 * many, up: score.tuned.B - 2, bus: 'front', imp: 10 });
    snd.hit('snap', { t: t + 0.004, v: 1.5 * many, up: -5, pan, bus: 'front', imp: 13 });
    snd.hit('crack', { t: t + 0.01, v: 0.5 * many, up: -6, pan, bus: 'front', imp: 9 });
    // whoever breaks flies on and bursts where he lands, 0.3 to 0.5 s later: most of the falling clay is his
    snd.hit('debris', { t: t + 0.09, v: 0.45 * many, up: -5, pan, bus: 'front', imp: 9 });
  });
  // ── the brushes of the workshop (weapons/brushes.js)
  // the reed pulls a row of them over: everything is drawn towards him, and they come down in a heap
  on('rowpulled', (o) => {
    if (!live() || !o) return;
    const t = snd.now() + 0.002,
      k = 0.6 + 0.4 * min(1, (o.n || 1) / 24),
      pan = side(hero.x + sin(o.a || 0) * 12);
    snd.duck(0.35, 0.36, 0.1, t, 0.03);
    snd.hit('suck', { t, v: 1.1 * k, up: -3, len: 0.44, pan, bus: 'front', imp: 14 });
    snd.hit('swell', { t, v: 0.55 * k, up: 2, from: 1.76, len: 0.44, att: 0.05, pan, bus: 'front', imp: 12 });
    const n = min(6, 1 + Math.ceil((o.n || 1) / 7));
    for (let q = 0; q < n; q++) {
      const at = t + 0.42 + 0.045 * q + 0.02 * Math.random();
      snd.hit(q ? 'thud' : 'thudBig', {
        t: at,
        v: (q ? 1.5 : 2.6) * k * (1 - 0.08 * q),
        up: low() - q,
        pan: pan * (1 - q / n),
        bus: 'front',
        imp: 14,
      });
      if (q < 3) snd.hit(q % 2 ? 'shield' : 'clay3', { t: at + 0.01, v: 0.7 * k, up: -3 - q, pan: 0.4 * (q - 1), bus: 'front', imp: 10 });
    }
  });
  // the broom: one long scratching stroke all the way round, and a glint where it has to be closed
  on('halfring', (o) => {
    if (!live() || !o) return;
    const t = snd.now() + 0.002;
    snd.duck(0.5, 0.3, 0.2, t);
    snd.hit('brush', { t, v: 2.4, up: -5, len: 0.7, att: 0.01, bus: 'front', imp: 13 });
    snd.hit('straw', { t, v: 1.5, up: -8, len: 0.6, bus: 'front', imp: 12 });
    for (const d of [0.45, 0.61, 0.77]) snd.hit('crackle', { t: t + d, v: 0.7, up: 4, len: 0.12, pan: side(o.x), bus: 'front', imp: 12 }); // as often as the ring there shines
    snd.hit('temple', { t: t + 0.45, v: 0.35, up: score.tuneTo(50) - 12, pan: side(o.x), bus: 'front', imp: 11 });
  });
  on('brand', () => {
    if (!live()) return;
    const t = snd.now() + 0.002;
    snd.hit('whoosh', { t, v: 0.55, up: 3, bus: 'front', imp: 11 });
    snd.hit('crackle', { t, v: 0.6, up: -1, len: 0.6, bus: 'front', imp: 11 });
  });
  // the spark has met his line: up to sixty blasts in a second are one thunder that runs away from there to both sides, deeper and further
  on('lineset', (o) => {
    if (!live() || !o) return;
    const t = snd.now() + 0.002,
      sec = clamp((o.n || 20) / 85, 0.25, 1.2),
      n = 4 + Math.round(9 * sec),
      pan = side(o.x);
    snd.burst(1.4 + sec, t);
    snd.aside(0.14, sec, 0.3, t);
    snd.hit('split', { t, v: 1.3, up: -3, pan, bus: 'front', imp: 17 });
    snd.hit('boom2', { t, v: 1, up: score.tuneTo(29), bus: 'front', imp: 17 });
    for (let q = 1; q <= n; q++) {
      const k = q / n,
        to = (q % 2 ? 1 : -1) * (0.15 + 0.6 * k);
      snd.hit(q % 3 ? 'boom1' : 'thudBig', { t: t + sec * k ** 0.9 + 0.02 * Math.random(), v: 1.1 - 0.6 * k, up: score.tuneTo(31) - 1 - 5 * k, pan: clamp(pan + to, -0.9, 0.9), bus: 'front', imp: 15 - 4 * k }); // prettier-ignore
    }
    snd.hit('thunder', { t: t + 0.05, v: 0.9, up: -3, len: sec + 1.2, bus: 'front', imp: 14 });
  });
  on('lineblown', (o) => {
    if (!live() || !o || !(o.broken > 12)) return;
    const t = snd.now() + 0.002,
      k = min(1, o.broken / 220);
    snd.hit('boom3', { t, v: 0.4 + 0.5 * k, up: score.tuneTo(26), bus: 'far', imp: 16 });
    snd.hit('debris', { t: t + 0.05, v: 0.5 + 0.5 * k, up: -3 - 3 * k, bus: 'front', imp: 12 });
    if (o.broken > 60) snd.hit('ha', { t: t + 0.12, v: 0.4 + 0.3 * k, up: score.reg(33) - 39, bus: 'men', imp: 11 });
  });
  // the great leap: up without weight, and the ground answers whether he hits somebody or not
  on('leap', () => {
    if (!live()) return;
    const t = snd.now() + 0.002;
    snd.duck(0.4, 0.24, 0.08, t, 0.02);
    snd.hit('whoosh', { t, v: 0.7, up: -1, bus: 'front', imp: 12 });
    snd.hit('breath', { t, v: 0.3, up: 2, bus: 'front', imp: 8 });
    snd.hit('thudBig', { t: t + 0.28, v: 3, up: low() - 3, bus: 'front', imp: 17 });
    snd.hit('debris', { t: t + 0.3, v: 0.5, up: -6, bus: 'front', imp: 10 });
  });
  // the weapons answer his hand: two war drums on the next sixteenth, and now and then a short stroke of the brass, fuller the more weapons he has
  let braced = -9;
  on('loose', (o) => {
    if (!live() || !o) return;
    const t = snd.now() + max(0.03, beatIn(0.03, 1)),
      s = 15 / music.bpm,
      n = clamp(o.n || 1, 1, 6),
      v = 0.5 + 0.08 * n;
    snd.hit('warMid', { t, v, up: score.tuned.M, bus: 'drums', imp: 8 });
    snd.hit('warMid2', { t: t + s, v: 1.2 * v, up: score.tuned.M + 3, bus: 'drums', imp: 9 });
    if (n < 2 || t - braced < 3.5) return;
    braced = t;
    chord(t + s, [['horn', 0, 45], ['horn', 2, 45], ...(n > 3 ? [['strings', 4, 57]] : [])], { v: 0.35 + 0.05 * n, att: 0.02, len: 0.45 }); // prettier-ignore
  });
  // frozen soldiers burst when he runs through them: thin ice, higher with each one in a row, and softer, for there may be thirty in half a second
  let ice = { n: 0, t: -9 };
  on('shatter', (o) => {
    if (!live() || !o) return;
    const t = snd.now() + 0.002;
    if (t - ice.t < 0.045) return;
    ice = { n: t - ice.t < 0.6 ? ice.n + 1 : 0, t };
    const v = 1 / (1 + 0.12 * ice.n);
    snd.hit('glass', { t, v: 0.42 * v, up: score.ladder(min(ice.n, 13), 48) - 60, pan: side(o.x), bus: 'front', imp: 8 });
    if (ice.n % 3 === 0) snd.hit('clay1', { t: t + 0.02, v: 0.35 * v, up: 5, pan: side(o.x), bus: 'near', imp: 6 });
  });
  // the third blow knocks the ranks over like dominoes: clay clacks against clay, one rank after the other, lower and farther away with each; every
  // third one falls with weight, so that a long row rolls
  on('domino', (o) => {
    if (!live() || !o) return;
    const t = snd.now() + 0.002,
      k = o.k || 3,
      v = (0.7 + 0.3 * min(1, (o.n || 1) / 6)) / (1 + 0.05 * k),
      pan = side(o.x),
      bus = k < 7 ? 'front' : 'near';
    snd.hit('warRim', { t, v: 0.75 * v, up: 2 - k + Math.random(), pan, bus, imp: 9 });
    snd.hit('clay' + (1 + (k % 3)), { t: t + 0.006, v: 0.5 * v, up: 3 - 0.7 * k, pan, bus, imp: 7 });
    if (k % 3 === 0) snd.hit('thud', { t: t + 0.01, v: 1.1 * v, up: low() - 1 - k / 3, pan, bus, imp: 10 });
  });
  // one block broken before its flag was full: its red road goes out. Short, dry, done
  on('roadout', (o) => {
    if (!live()) return;
    const t = snd.now() + 0.002,
      pan = side(o && o.x);
    snd.aside(0.4, 0.05, 0.08, t);
    snd.hit('snap', { t, v: 1.4, up: -4, pan, bus: 'front', imp: 13 });
    snd.hit('warRim', { t: t + 0.07, v: 1.3, up: 0, pan, bus: 'front', imp: 12 });
    snd.hit('thud', { t: t + 0.07, v: 2, up: low(), bus: 'front', imp: 13 });
  });
  // a whole side broken before it ran: a stop, and one deep breath of the brass
  const STORMS = 28;
  let storm = 0; // sixteenths
  on('hordewake', () => (storm = STORMS));
  on('hordebroken', () => {
    if (!live()) return;
    const t = snd.now() + 0.05;
    snd.hit('warSlam', { t, v: 1.3, up: score.tuned.B - 2, bus: 'front', imp: 15 });
    snd.hit('thudBig', { t, v: 2.4, up: low(), bus: 'front', imp: 15 });
    chord(t + 0.05, [['horn', 0, 38], ['horn', 4, 38], ['men', 0, 45], ['men', 2, 45], ['strings', 4, 57]], { v: 0.6, att: 0.03, len: 1.6 }); // prettier-ignore
  });
  // ── the army is one body. A wave runs through it from (x, z), v metres a second, and is heard as it comes, passes over the hero and goes on:
  //   order   thousands strike their shields, one after the other      rise   a giant stands up and all of them bow, a breath and leather
  //   fear    those round a great ring draw their breath and shuffle back, size 0 to 1
  on('wave', (o) => {
    if (!live() || !o || !(o.v > 0)) return;
    const t0 = snd.now() + 0.01,
      d = hypot(o.x - hero.x, o.z - hero.z),
      T = d / o.v / max(0.3, slow), // it is here
      pan = side(o.x);
    if (o.kind === 'order') {
      const W = 1.5; // seconds before and after
      snd.duck(0.5, 0.5, 0.6, t0 + max(0, T - 0.35), 0.15);
      for (let k = -18; k <= 18; k++) {
        const at = t0 + T + (W * k) / 18 + 0.03 * Math.random();
        if (at < t0) continue;
        const v = 1 / (1 + (k / 5) ** 2),
          from = pan * (k < 0 ? 1 : -1) * min(1, abs(k) / 6);
        snd.hit('shield', { t: at, v: 1.9 * v, up: -5 + 3 * Math.random(), pan: from, bus: abs(k) < 5 ? 'front' : 'crowd', imp: 5 + 6 * v });
        if (k % 3 === 0) snd.hit('warRim', { t: at + 0.02, v: 1.3 * v, up: -6 - 2 * Math.random(), pan: from, bus: 'crowd', imp: 5 + 4 * v });
      }
      snd.hit('thudBig', { t: t0 + T, v: 2.4, up: low() - 2, bus: 'front', imp: 13 });
    } else if (o.kind === 'rise') {
      snd.duck(0.45, 0.9, 0.8, t0 + max(0, T - 0.5), 0.25);
      for (const [q, v] of [
        [-0.7, 0.35],
        [-0.3, 0.6],
        [0, 1],
        [0.45, 0.6],
        [1, 0.3],
      ]) {
        // prettier-ignore
        const at = t0 + max(0, T + q);
        snd.hit('straw', { t: at, v: 2 * v, up: -9 - 2 * Math.random(), pan: q < 0 ? pan : q > 0 ? -pan : 0, bus: 'front', imp: 6 + 4 * v });
        snd.hit('tramp', { t: at + 0.12, v: 1.5 * v, up: -5, pan: q < 0 ? pan : -pan, bus: 'crowd', imp: 6 });
      }
      snd.hit('breath', { t: t0 + max(0, T - 0.5), v: 2, up: score.ladder(0, 38) - 62, bus: 'front', imp: 11 });
      snd.hit('warLow', { t: t0 + T, v: 1.6, up: score.tuned.D - 2, bus: 'front', imp: 10 });
    } else if (o.kind === 'fear') {
      const z = clamp(o.size ?? 0.5, 0, 1);
      snd.hit('gasp', { t: t0 + 0.05, v: 0.6 + 0.8 * z, up: -4 - 3 * z, pan, bus: 'front', imp: 9 });
      snd.hit('ha', { t: t0 + 0.12, v: 0.3 + 0.6 * z, up: score.reg(33) - 34, pan, bus: 'far', imp: 8 });
      for (let k = 0; k < 3 + 5 * z; k++)
        snd.hit('trampTight', {
          t: t0 + 0.16 + 0.11 * k + 0.05 * Math.random(),
          v: (0.6 + 0.9 * z) / (1 + 0.25 * k),
          up: 2 + k,
          pan: 0.6 - 1.2 * Math.random(),
          bus: 'crowd',
          imp: 6,
        });
    }
  });
  // Strong heart: he falls, and the world stands still. Nothing at all, one single beat of his heart in the middle of it; then he is back (`again`) and the
  // ring bursts with everybody who can play
  let stoodStill = -9;
  on('lastbeat', (o) => {
    if (!live()) return;
    const t = snd.now(),
      sec = clamp((o && o.sec) || 0.85, 0.4, 3);
    stoodStill = t;
    raspOut();
    flameOut();
    battle.fog('blow');
    dull = 0;
    snd.leave(0.02, true); // whatever sounds ends here, the blow that struck him as well
    snd.gap(t, sec);
    snd.hit('heart', { t: t + 0.46 * sec, v: 2.6, up: -4, bus: 'front', imp: 30 });
    snd.hit('thudBig', { t: t + 0.46 * sec, v: 1.5, up: low() - 7, bus: 'front', imp: 30 });
  });
  on('again', () => {
    if (!live()) return;
    const t = snd.now() + 0.004;
    stoodStill = t;
    snd.burst(3, t);
    snd.hit('thudBig', { t, v: 4, up: low() - 4, bus: 'front', imp: 28 });
    snd.hit('boom3', { t, v: 1.1, up: score.tuneTo(26) - 1, bus: 'far', imp: 26 });
    snd.hit('warSlam', { t, v: 1.6, up: score.tuned.B - 1, bus: 'front', imp: 24 });
    snd.hit('gongBig', { t: t + 0.01, v: 1, up: score.tuneTo(31) * 0.5, bus: 'metal', imp: 22 });
    snd.hit('debris', { t: t + 0.12, v: 0.9, up: -5, bus: 'front', imp: 14 });
    snd.hit('ha', { t: t + 0.03, v: 0.8, up: score.reg(33) - 39, bus: 'men', imp: 20 });
    chord(t + 0.02, [['horn', 0, 38], ['horn', 2, 45], ['horn', 4, 45], ['men', 0, 45], ['men', 2, 45], ['strings', 0, 57], ['strings', 2, 57], ['strings', 4, 57]], { v: 0.75, att: 0.03, len: 2.6 }); // prettier-ignore
    score.surge(16);
    score.turn('march');
  });
  const feast = battle.say.feast;
  battle.say.feast = (o) => snd.now() - stoodStill > 2 && !toySound.on() && feast(o); // no horns and no gong beside the small light
  // struck, dashed and drawn within six seconds: three drums and the whole orchestra says yes
  on('three', () => {
    if (!live()) return;
    const t = snd.now() + max(0.03, beatIn(0.03, 1)),
      s = 15 / music.bpm;
    [0, 1, 2].forEach((k) => snd.hit('warBig', { t: t + k * s, v: 0.8 + 0.25 * k, up: score.tuned.B + [0, 0, -2][k], bus: 'front', imp: 14 }));
    chord(t + 2 * s, [['horn', 0, 45], ['horn', 2, 45], ['men', 0, 45], ['strings', 4, 57]], { v: 0.6, att: 0.02, len: 0.9 }); // prettier-ignore
  });
  // he strikes in the middle of them: behind him the spears go down (hero.hemmed rises to 0.55), a rasp that climbs; then they are in his back
  let rasp = null;
  function raspOut() {
    if (!rasp) return;
    const t = snd.now();
    rasp.g.gain.cancelScheduledValues(t);
    rasp.g.gain.setTargetAtTime(0, t, 0.03);
    rasp.s.stop(t + 0.2);
    rasp = null;
  }
  function hemmed() {
    const h = hero.hemmed || 0;
    if (rasp && h < 0.08) raspOut();
    if (rasp || h < 0.14 || !live()) return;
    const t = snd.now() + 0.002;
    rasp = snd.hit('grind', { t, v: 0.7, up: 5, att: 0.05, len: 0.9, bus: 'front', imp: 12 });
    if (rasp) rasp.s.playbackRate.linearRampToValueAtTime(rasp.s.playbackRate.value * 1.8, t + 0.6);
    snd.hit('rattle', { t, v: 0.4, up: 3, bus: 'front', imp: 9 });
  }
  on('backstab', (o) => {
    raspOut();
    if (!live()) return;
    const t = snd.now() + 0.002,
      pan = side(hero.x + 5 * sin((o && o.a) || 0));
    snd.aside(0.12, 0.13, 0.16, t);
    snd.hit('thud', { t, v: 4, up: low() + 1, bus: 'front', imp: 16 });
    snd.hit('steel', { t, v: 0.32, up: 1, pan, bus: 'front', imp: 13 });
    snd.hit('snap', { t: t + 0.003, v: 1.5, up: 3, pan, bus: 'front', imp: 12 });
    snd.hit('gasp', { t: t + 0.05, v: 0.5, up: 1, bus: 'front', imp: 14 });
  });

  // ── what goes wrong (weapons/mistakes.js): dull and short, nothing rings after it
  on('bounce', (o) => {
    if (!live()) return;
    const t = snd.now() + 0.002,
      pan = side(o && o.x);
    snd.aside(0.4, 0.08, 0.12, t);
    snd.hit('thud', { t, v: 2.4, up: low() - 4, bus: 'front', imp: 14 });
    snd.hit('shield', { t, v: 1.1, up: -8, pan, bus: 'front', imp: 12 });
  });
  // one spear of the crowd: dull and short, a step higher with each one in a row, so that one hears it getting too tight
  on('stab', (o) => {
    if (!live()) return;
    const t = snd.now() + 0.002,
      n = min(7, (o && o.n) || 0),
      k = 1 + 0.09 * n,
      pan = side(o && o.x);
    snd.aside(0.3, 0.06, 0.08, t); // it costs health: that must be heard in the middle of everything, so it is sharp where nothing else is
    snd.hit('thud', { t, v: 2.2 * k, up: low() + 1 + n, pan, bus: 'front', imp: 14 });
    snd.hit('snap', { t: t + 0.003, v: 1.7 * k, up: 3 + n, pan, bus: 'front', imp: 11 });
    snd.hit('steel', { t, v: 0.7 * k, up: 3 + n, len: 0.09, pan, bus: 'front', imp: 10 });
  });
  // he walks against locked shields: they ring and hold (night/danger.js)
  on('clank', (o) => {
    if (!live()) return;
    const t = snd.now() + 0.002,
      pan = side(o && o.x);
    snd.hit('shield', { t, v: 0.8, up: -2, pan, bus: 'front', imp: 11 });
    snd.hit('steel', { t, v: 0.28, up: 5, pan, bus: 'front', imp: 10 });
  });
  on('dud', ({ b } = {}) => {
    if (!live()) return;
    const t = snd.now() + 0.002,
      pan = side(b && b.cx);
    snd.duck(0.5, 0.15, 0.2, t);
    snd.hit('thud', { t, v: 0.8, up: low() - 7, bus: 'front', imp: 11 });
    snd.hit('straw', { t: t + 0.02, v: 0.7, up: -7, pan, bus: 'front', imp: 10 }); // the dry brush
    snd.hit('hiss', { t: t + 0.05, v: 0.12, up: -9, att: 0.02, len: 0.4, pan, bus: 'front', imp: 8 });
  });
  on('stumble', () => {
    if (!live()) return;
    const t = snd.now() + 0.002;
    snd.hit('tramp', { t, v: 0.8, up: -2, bus: 'front', imp: 9 });
    snd.hit('gasp', { t: t + 0.06, v: 0.3, up: 2, bus: 'front', imp: 11 });
  });
  // a flame runs up the powder line behind him: a hiss that climbs until it has him or loses him
  let flame = null;
  on('linefire', (o) => {
    if (!live()) return;
    const t = snd.now() + 0.002,
      pan = side(o && o.x);
    snd.hit('crackle', { t, v: 0.4, up: 2, len: 0.7, pan, bus: 'front', imp: 12 });
    flame = snd.hit('hiss', { t, v: 0.34, up: -5, att: 0.08, len: 2.4, pan, bus: 'front', imp: 14 });
    if (flame) flame.s.playbackRate.linearRampToValueAtTime(1.7, t + 1.6);
  });
  function flameOut() {
    if (!flame) return;
    const t = snd.now();
    flame.g.gain.cancelScheduledValues(t);
    flame.g.gain.setTargetAtTime(0, t, 0.02);
    flame.s.stop(t + 0.15);
    flame = null;
  }
  on('lineout', (o) => {
    flameOut();
    if (live() && say(o).how === 'let go') snd.hit('straw', { v: 0.35, up: -4, bus: 'front', imp: 8 });
  });
  // a heavy blow has torn his line: it falls to ash from him outwards, a dry crackle that runs away to both sides, after the blow itself. Deep, for his ears
  // are still shut
  on('linetorn', (o) => {
    if (!live() || !o || !(o.n > 1)) return;
    const t = snd.now() + 0.26,
      v = 1.3 + 0.7 * min(1, o.n / 20);
    for (let k = 0; k < 6; k++) {
      const pan = (k % 2 ? 1 : -1) * 0.13 * (k + 1);
      snd.hit('crackle', { t: t + 0.1 * k, v: v * (1 - 0.13 * k), up: -5 - k, len: 0.2, pan, bus: 'front', imp: 12 });
    }
    snd.hit('hiss', { t: t + 0.1, v: 0.24 * v, up: -12, att: 0.05, len: 0.7, bus: 'front', imp: 9 });
  });
  // a foot or a blow lands on his powder line, and it is open there: one dry snap and the hiss of powder that runs out, from where it happened. Always the
  // same, so that he learns what it means
  on('linebursts', (o) => {
    if (!live()) return; // at most four times a second (weapons/ring.js)
    const t = snd.now() + 0.004,
      pan = side(o && o.x);
    snd.duck(0.4, 0.2, 0.25, t);
    snd.hit('snap', { t, v: 2.6, up: -4, pan, bus: 'front', imp: 15 });
    snd.hit('split', { t, v: 1.5, up: 1, pan, bus: 'front', imp: 14 });
    snd.hit('hiss', { t: t + 0.04, v: 0.6, up: -5, att: 0.01, len: 0.5, pan, bus: 'front', imp: 11 });
  });
  // powder catches on the brush: one step higher each time, the third one roars
  on('ember', (o) => {
    const n = min(3, (o && o.n) | 0);
    if (!live() || !n) return;
    const t = snd.now() + 0.07; // after the blow that lit it
    snd.hit('crackle', { t, v: 0.16 + 0.07 * n, up: -5 + n, len: 0.5, imp: 6 });
    snd.hit('warMid2', { t, v: 0.4 + 0.12 * n, up: score.tuned.M + [0, 0, 3, 5][n], bus: 'front', imp: 7 });
    if (n < 3) return;
    snd.hit('whoosh', { t, v: 0.6, up: -9, bus: 'front', imp: 10 });
    snd.hit('dragon', { t: t + 0.03, v: 0.24, up: -3, bus: 'front', imp: 9 });
  });
  // right through the blow: the air is sucked away, one long bright edge, and the music stands behind it
  on('through', () => {
    if (!live()) return;
    const t = snd.now() + 0.002;
    snd.duck(0.16, 0.42, 0.12, t, 0.01);
    snd.hit('suck', { t, v: 1.1, up: -3, bus: 'front', imp: 14 });
    snd.hit('steel', { t, v: 0.45, up: -9, bus: 'front', imp: 13 });
    snd.hit('thudBig', { t: t + 0.02, v: 0.6, up: low() - 5, bus: 'front', imp: 13 });
    chord(t + 0.4, [['strings', 0, 50], ['strings', 2, 50], ['horn', 0, 38]], { v: 0.3, att: 0.03, len: 0.9 }); // prettier-ignore
  });

  // ── the hero is hit: dull, no crack, the breath leaves him, and for a moment there is no music
  let hurtAt = -9,
    dull = 0; // until then his ears are shut
  on('thrown', (o) => {
    if (!live() || (o && o.by === 'block')) return; // off a wall of shields: `bounce`
    const { metres = 6 } = o || {},
      t = snd.now() + 0.002,
      k = clamp(metres / 9, 0.25, 1);
    hurtAt = t;
    snd.aside(0.04, 0.16 + 0.3 * k, 0.25 + 0.25 * k, t);
    snd.burst(0.4, t);
    snd.hit('thudBig', { t, v: 2.4 + 1.4 * k, up: low() - 3 - 3 * k, bus: 'front', imp: 24 });
    if (k > 0.5) snd.hit('boom1', { t, v: 0.7 * k, up: -5, bus: 'front', imp: 16 });
    snd.hit('warMid', { t, v: 1.4 + 0.8 * k, up: score.tuned.M - 7, bus: 'front', imp: 17 }); // skin: what small loudspeakers have of it
    snd.hit('hurt', { t, v: 0.8, up: -6, bus: 'front', imp: 15 });
    snd.hit('gasp', { t: t + 0.05, v: 0.55 + 0.25 * k, up: -1, bus: 'front', imp: 20 });
    snd.hit(any(['clay2', 'clay3']), { t: t + 0.22 + 0.25 * k, v: 0.4, up: -6, imp: 9 }); // he lands
    battle.fog('blow', 480, 1500);
    dull = snd.now() + 0.35 + 0.5 * k;
  });
  const hurt = snd.hurt;
  snd.hurt = () => abs(snd.now() - hurtAt) > 0.4 && hurt();

  // ── a heavy blow comes. A swell from where it comes from breaks off, the music holds its breath for the last quarter of a second, and the drum that was
  // missing falls together with the blow. That quarter is exactly the time in which a dash goes right through (LASTLY in weapons/strike.js): the ear learns when.
  // It hangs on the red sign on the ground (event `omen`, night/omens.js), for a full red sign never lies: so it is right for everything that strikes, it is
  // counted in the time of the game (a held picture or a slow second moves both), and it stays away when the sign goes out. `blow` adds who it is
  const GAP = 0.24;
  let blows = [], // { left, o: where, sign: the red sign, sent: what `blow` brought, by, sung, swell }
    breath = -9, // when it was silent last
    quietTill = -9;
  // how far from the hero it lands: the edge of a circle or a lane. The shadow of a giant's foot runs after him (x, z change)
  function gapTo(o) {
    if (!o.hw || !o.len) return away(o) - (o.r || 3);
    const x = hero.x - o.x,
      z = hero.z - o.z,
      l = clamp(x * sin(o.a) + z * cos(o.a), 0, o.len);
    return hypot(x - sin(o.a) * l, z - cos(o.a) * l) - o.hw;
  }
  // it can hit him: then the silence comes, always, and never otherwise, for the game says so ('When it goes quiet, dash.', pages/who.js)
  const meant = (q) => gapTo(q.o) < 1;
  // it does not come after all: the sign went out, or a giant falls to his knee in the middle of a string
  const lost = (q) =>
    (q.sign && !omens.includes(q.sign)) || (q.sent && q.sent.by && typeof q.sent.by === 'object' && 'blow' in q.sent.by && q.sent.by.blow !== q.sent);
  // the sign and the word belong together, whichever comes first
  function comes(left, o, more) {
    const twin = blows.find((q) => {
      const d = abs(q.left - left);
      return !(q.sign && more.sign) && !(q.sent && more.sent) && d < 0.15 && hypot(q.o.x - o.x, q.o.z - o.z) < (d < 0.02 ? 9 : 2);
    });
    if (twin) Object.assign(twin, more, { o: twin.sign || more.sign || twin.o });
    else blows.push({ left, o, by: '', ...more });
  }
  on('blow', (o) => {
    if (live() && o && o.wait >= 0.2 && o.by !== 'charge') comes(o.wait, o, { sent: o, by: typeof o.by === 'string' ? o.by : '' });
  });
  // soft ones are water and arrows in ink; the great flood and the great avalanche have a silence of their own; blocks that run: charges()
  // the loose snow of the Wall: its red lane is only the way it will take, it starts when the red is full and needs up to a second to be here (places/place-wall.js)
  let snowAt = -9;
  const avalanche = battle.say.avalanche;
  battle.say.avalanche = (o) => {
    snowAt = snd.now();
    return avalanche(o);
  };
  const slid = new WeakSet();
  function snow() {
    if (typeof wl !== 'object' || !wl || !wl.slides) return;
    for (const a of wl.slides) {
      if (a.hit || slid.has(a)) continue;
      const sx = sin(a.a),
        cx = cos(a.a),
        dx = hero.x - a.x,
        dz = hero.z - a.z,
        v = lerp(19, 7, a.s / a.len), // as fast as there
        left = (dx * sx + dz * cx - a.s - 2.2) / v;
      if (abs(dx * cx - dz * sx) > a.w + 0.5 || left > GAP || left < -0.3) continue;
      slid.add(a);
      if (live()) hush(GAP / max(0.3, slow), true); // it asks nobody whether he was just thrown
    }
  }
  on('omen', (o) => {
    if (snd.now() - snowAt < 0.01) return;
    if (!live() || o.dur < 0.3 || o.soft || (o.flood && !o.circle) || o.by === 'charge' || cracks(o)) return;
    comes(o.dur, o, { sign: o, rider: riderAt(o) });
  });
  const SWELL = 1.9; // seconds
  function swells(q) {
    q.sung = true;
    const sec = (q.left - GAP) / max(0.3, slow);
    if (!q.sent || sec < 0.25 || gapTo(q.o) > 8 || !live()) return;
    q.swell = snd.hit('swell', { v: 0.3, up: -4, from: max(0, 2.2 - sec), len: sec, att: 0.12, pan: side(q.o.x), bus: 'front', imp: 9 });
  }
  function called(which) {
    const t = snd.now();
    for (const q of blows)
      if (which(q) && q.swell) {
        q.swell.g.gain.setTargetAtTime(0, t, 0.04);
        q.swell.s.stop(t + 0.25);
      }
    blows = blows.filter((q) => !which(q));
  }
  function lands(q, at) {
    // it lands, whether it hits him or not: the ground answers. What has only a sign brings its own bang and gets the weight under it
    const k = 1 / (1 + max(0, gapTo(q.o)) / 9),
      pan = side(q.o.x),
      big = !!q.sent;
    snd.hit('thudBig', { t: at, v: (big ? 2.6 : 1.8) * k, up: low() - (big ? 4 : 1), pan, bus: 'front', imp: 15 });
    if (!big) return;
    snd.hit('warBig', { t: at, v: 1.1 * k, up: score.tuned.B - 3, bus: 'front', imp: 12 });
    snd.hit('boom1', { t: at, v: 0.9 * k, up: -6, pan, bus: 'front', imp: 12 });
    snd.hit('debris', { t: at + 0.07, v: 0.7 * k, up: -6, pan, bus: 'front', imp: 10 });
  }
  function hush(sec, sure) {
    const t = snd.now();
    // whoever was just thrown is hit by nothing heavy for a while (heavy() in night/danger.js): there the silence would lie, and too many of them say nothing
    if (!sure && run + sec - (dir.struckAt ?? -9) < 2.4 + 1.4 * (dir.mercy || 0)) return;
    if (t - breath < 0.45) return; // two that fall together need one breath
    breath = t;
    quietTill = t + sec;
    snd.still(sec, t);
  }
  // a block that runs has no fixed second: it strikes when it is there (night/danger.js, 5 m from its middle). Where are both a quarter of a second from now?
  const ran = new WeakMap(),
    REACH = 5;
  function charges() {
    if (typeof drills !== 'object') return;
    for (const f of drills) {
      if (f.kind !== 'host' || f.gone || !(f.v > 3) || (f.mode !== 2 && f.mode !== 3) || run - (ran.get(f) ?? -9) < 3) continue;
      const x = f.mode === 2 ? f.wx : f.gx - f.x,
        z = f.mode === 2 ? f.wz : f.gz - f.z,
        l = hypot(x, z) || 1,
        far = (T) => max(abs(hero.x + (hero.vx || 0) * T - f.x - (x / l) * f.v * T), abs(hero.z + (hero.vz || 0) * T - f.z - (z / l) * f.v * T));
      if (far(GAP) > REACH) continue;
      ran.set(f, run);
      if (!live()) continue;
      const sec = GAP / max(0.3, slow);
      hush(sec);
      lands({ o: { x: f.x, z: f.z, r: REACH } }, snd.now() + sec);
    }
  }
  // four blows of the giants start when the red is full and need up to a second until they are here (`under` says no, 47-*.js): the Wheel's run, the roll of the
  // Wave, the finger of the Hand and the arm of the Emperor. [metres a second, reach, how far its front is ahead of it, how far it has come], as there
  const RUN = {
    charge: (g, b) => [33 * g.S, 2.8 * g.S, 0, (g.x - b.x) * sin(b.a) + (g.z - b.z) * cos(b.a)],
    flick: (g, b) => [48, 2.8 * g.S, 0, b.run],
    sweep: (g, b) => [73 * g.S, 3.8 * g.S, 0, 73 * g.S * max(0, g.mt - b.T)],
    roll: (g, b) => [16 * g.S, 0, waveAt(g), (g.x - b.x) * sin(g.a) + (g.z - b.z) * cos(g.a)],
  };
  // where in the Wave he stands: [metres from its middle, column], and how far before its middle its foam will be there when it runs (giants/wave.js)
  function inWave(g) {
    const side = (hero.x - g.x) * cos(g.a) - (hero.z - g.z) * sin(g.a);
    return [side, Math.round((g.flip * side) / (SEAW * g.S) + (SEA - 1) / 2)];
  }
  function waveAt(g) {
    const [side, k] = inWave(g);
    return k < 0 || k >= SEA ? 0 : seaFront(g, side, k, 9 * (0.6 + 0.8 * Math.exp(-(((k - (g.to ?? g.crest)) / 2.1) ** 2))) * g.S, 1) - SEAIN;
  }
  // does its roll hit him there, or is there a gap?
  const redHere = (g) => !seaFree(g, ...inWave(g));
  const runner = (b) => (b && b.B && b.B.under && RUN[b.kind]) || null,
    // the lanes of the Wave are signs without a word: they belong to it if they end together
    late = (q) =>
      q.rider >= 0 ||
      !!runner(q.sent) ||
      (!q.sent && giants.some((g) => g.blow && g.blow.own && runner(g.blow) && abs(g.blow.T - g.mt - q.left) < 0.15)),
    arrived = new WeakSet();
  // a rider's lane is full when he comes past the place where the hero stood when it was drawn: by then the hero is somewhere else. And out of a gate they come
  // without a lane of their own (soldiers/kinds.js). So it is counted from the rider himself
  const rode = new Map(); // his number: until when he is told
  const riderAt = (o) => {
    if (o.hw === 1.15 && o.len && typeof ty === 'object')
      for (let i = 0; i < ty.length; i++) if (st[i] === 1 && ty[i] === 8 && abs(px[i] - o.x) < 0.05 && abs(pz[i] - o.z) < 0.05) return i;
    return -1;
  };
  function ride() {
    for (let i = nextOfKind(-1); i < nA; i = nextOfKind(i)) {
      if (ty[i] !== 8 || st[i] !== 1 || (km[i] !== 1 && km[i] !== 2) || ox[i] > 0 || rode.get(i) > run) continue;
      const s = sin(kx[i]),
        c = cos(kx[i]),
        x = hero.x - px[i],
        z = hero.z - pz[i],
        along = x * s + z * c,
        left = (km[i] === 1 ? max(0, kt[i]) : 0) + max(0, along - 1.45) / 21;
      if (left > GAP || along < -1 || abs(x * c - z * s) > 1.9) continue;
      rode.set(i, run + 2);
      if (live()) hush(max(0.12, left / max(0.3, slow)));
    }
  }
  // a burning row of crackers runs to both sides; its lane is full when all of it is burnt (places/face-town.js)
  const burnt = new WeakMap();
  const cracks = (o) => typeof fest === 'object' && fest.rows.some((w) => w.st === 1 && w.x0 === o.x && w.z0 === o.z);
  function crackle() {
    for (const w of fest.rows) {
      if (w.st !== 1 || w.done.has('hero') || burnt.get(w) > run) continue;
      const x = hero.x - w.x0,
        z = hero.z - w.z0,
        s = x * w.c + z * w.e,
        left = (max(w.lo - s, s - w.hi) - FEST.half) / FEST.speed;
      if (left > GAP || left < 0 || s < -FEST.half || s > w.len + FEST.half || abs(x * w.e - z * w.c) > FEST.half + 0.3) continue;
      burnt.set(w, run + 2);
      if (live()) hush(max(0.12, left / max(0.3, slow)));
    }
  }
  // the floods of the Wall at sunrise and the quicksilver of the hall: their red is full where they are, not where he stands (places/face-wall.js, places/face-palace.js)
  const flooded = new WeakSet();
  function streams() {
    const runs = typeof dawnOn === 'function' && dawnOn() ? thaw.runs : typeof hueOn === 'function' && hueOn() ? hue.runs : [];
    for (const r of runs) {
      if (r.own || r.hit || flooded.has(r)) continue;
      let left = max(0, r.wait - r.t);
      if (r.pts) {
        const q = r.pts.findIndex((p, k) => k >= r.s && hypot(hero.x - p[0], hero.z - p[1]) < r.w);
        if (q < 0) continue;
        left += (q - r.s) / HUE.speed;
      } else {
        const way = hero.z - 2.2 - r.z;
        if (way < -1 || hero.z > r.to || abs(hero.x - wlIce(hero.z)) > r.w + 0.4) continue;
        left += max(0, way) / THAW.speed;
      }
      if (left > GAP) continue;
      flooded.add(r);
      if (live()) hush(max(0.12, left / max(0.3, slow)), true);
    }
  }
  function runs() {
    streams();
    if (typeof festOn === 'function' && festOn()) crackle();
    if (typeof ridersOut === 'number' && ridersOut > 0) ride();
    if (typeof giants !== 'object') return;
    for (const g of giants) {
      const b = g.blow,
        f = runner(b);
      if (!f || b.met || b.over || arrived.has(b)) continue;
      const [v, reach, front, come] = f(g, b),
        a = b.own ? g.a : b.a,
        x = hero.x - b.x,
        z = hero.z - b.z,
        along = x * sin(a) + z * cos(a),
        off = abs(x * cos(a) - z * sin(a)),
        left = max(0, b.T - g.mt) + max(0, along - reach - front - max(0, come)) / v;
      // the Wave has gaps, one stands safe in them: redHere() knows where
      if (left > GAP || along < -reach || along < come - reach || (b.own ? !redHere(g) : off > reach + 0.4)) continue;
      arrived.add(b);
      if (live()) hush(max(0.12, left / max(0.3, slow)));
    }
  }
  function breathe(dt) {
    if (blows.some(lost)) called(lost);
    let n = 0;
    for (const q of blows) {
      q.left = q.sign ? q.sign.dur - q.sign.t : q.left - dt;
      if (!q.sung && q.left < SWELL + GAP) swells(q);
      if (q.left > GAP) blows[n++] = q;
      else if (live() && gapTo(q.o) < 14) {
        const sec = max(0.12, q.left / max(0.3, slow));
        if (meant(q) && !late(q)) hush(sec, q.o.by === 'back');
        if (q.o.by !== 'back') lands(q, snd.now() + sec); // the thrust into his back has its own sound
      }
    }
    blows.length = n;
  }

  // ── the hat is off: everything behind a wall, only his own heart is near. It comes back with a full chord
  let bare = false;
  on('hat', (o) => {
    const { at, x } = say(o),
      t = snd.now() + 0.002;
    if (at === 'off') {
      bare = true;
      battle.fog('hat', 620, 1300);
      if (live()) {
        snd.hit('whoosh', { t, v: 0.6, up: -4, bus: 'front', imp: 12 });
        snd.hit('straw', { t: t + 0.1, v: 0.5, up: -3, bus: 'front', imp: 10 });
      }
    } else if (at === 'taken') {
      if (!live()) return;
      for (const [d, up] of [[0, 0], [0.16, 0], [0.32, -4]]) snd.hit('warRim', { t: t + d, v: 0.8, up: up - 3, pan: side(x), bus: 'front', imp: 12 }); // prettier-ignore
      snd.hit('ha', { t: t + 0.32, v: 0.5, up: score.reg(33) - 36, bus: 'front', imp: 10 });
    } else if (at === 'worn') {
      // the captain puts it on, and his horn says so
      if (!live()) return;
      for (const [d, m, l] of [[0, 0, 0.14], [0.17, 0, 0.14], [0.34, 1, 0.9]]) score.hold('horn', score.reg(38) + m, { t: t + d, v: 0.75, att: 0.012, len: l, bus: 'front', imp: 13 }); // prettier-ignore
      snd.hit('shield', { t: t + 0.34, v: 0.7, up: -5, pan: side(x), bus: 'front', imp: 10 });
    } else if (at === 'back') {
      const was = bare;
      bare = false;
      battle.fog('hat');
      if (!was || !live()) return;
      snd.burst(0.8, t);
      snd.hit('straw', { t, v: 0.4, up: -2, bus: 'front', imp: 9 });
      snd.hit('warSlam', { t: t + 0.03, v: 0.8, up: score.tuned.B, bus: 'front', imp: 16 });
      chord(t + 0.03, [['horn', 0, 38], ['horn', 2, 38], ['men', 4, 38], ['strings', 0, 50], ['strings', 2, 55]], { v: 0.36, att: 0.03, len: 1.7 }); // prettier-ignore
    }
  });

  // ── the Emperor gives an order: his seal, and then a drum that nothing else in the night sounds like calls from its place
  let order = null;
  // where it is now: the cart rolls
  const spot = () =>
    typeof orders === 'object' && orders && orders.now && orders.now.x !== undefined ? orders.now : order.o.x !== undefined ? order.o : order;
  // a tower has a drum that one sees: `bang` jumps to 1 with every stroke, and the sound belongs to the picture. Everything else is drummed here, on the beat
  // (a tower of a place sends `drumbeat` { x, z, k } itself)
  const beaten = () => order.drum || order.o.tower || (order.o.kind === 'wake' && order.o.bang !== undefined);
  function summon(t, v = 1, at = spot(), p = clamp(order.t / order.wait, 0, 1)) {
    if (t < quietTill - 0.01) return; // nothing counts in the silence before a blow
    snd.duck(0.55, 0.07, 0.1, t, 0.004); // the music makes way for it: this is the one drum that means something
    snd.hit('summon', { t, v: (1.5 + p) * (0.45 + 0.55 * near(at, 30)) * v, up: score.tuneTo(33) + 3 * p, pan: side(at.x), bus: 'front', imp: 13 });
  }
  on('drumbeat', (o) => {
    if (order) order.drum = true;
    if (live() && away(o) < 60) summon(snd.now() + 0.002, order ? 1 : 0.45, o, o.k);
  });
  // drum, cart and winch: every blow against them a step higher, and then they break
  on('thinghit', (o) => {
    if (!live() || !o) return;
    const t = snd.now() + 0.002,
      up = 5 - 3 * min(3, o.left || 0);
    snd.hit('warRim', { t, v: 1.1, up: up - 5, pan: side(o.x), bus: 'front', imp: 13 });
    snd.hit('warMid', { t, v: 0.9, up: score.tuned.M + up - 3, bus: 'front', imp: 13 });
  });
  on('drumbreaks', (o) => {
    if (!live()) return;
    const t = snd.now() + 0.002,
      pan = side(o.x);
    snd.aside(0.15, 0.25, 0.3, t);
    snd.hit('thudBig', { t, v: 2.4, up: low() - 3, bus: 'front', imp: 16 });
    snd.hit('summon', { t, v: 2.2, up: -8, pan, bus: 'front', imp: 17 }); // the skin tears
    snd.hit('split', { t, v: 1.2, up: -5, pan, bus: 'front', imp: 15 });
    snd.hit('debris', { t: t + 0.08, v: 0.9, up: -5, pan, bus: 'front', imp: 12 });
    [0.75, 1.15, 1.45, 1.68].forEach((d, k) => snd.hit('warLow', { t: t + d, v: 0.8 - 0.15 * k, up: -2 - k, pan, bus: 'near', imp: 9 })); // it rolls away
  });
  on('cartbreaks', (o) => {
    if (!live()) return;
    const t = snd.now() + 0.002,
      pan = side(o.x);
    snd.aside(0.2, 0.2, 0.25, t);
    snd.hit('thudBig', { t, v: 2, up: low() - 4, bus: 'front', imp: 16 });
    snd.hit('clay3', { t, v: 1.3, up: -8, pan, bus: 'front', imp: 15 });
    snd.hit('debris', { t: t + 0.06, v: 0.8, up: -8, pan, bus: 'front', imp: 12 });
    snd.hit('surf', { t: t + 0.04, v: 0.5, up: 3, len: 1.3, pan, bus: 'front', imp: 11 }); // the colour runs out
  });
  // tall painted boards: they creak, then three thuds
  on('hillfalls', (o) => {
    if (!live() || !o) return;
    const t = snd.now() + 0.002,
      far = near(o, 40),
      pan = side(o.x);
    snd.hit('split', { t, v: 0.8 * far, up: -11, len: 0.7, pan, imp: 10 });
    [0.5, 0.72, 0.9].forEach((d, k) =>
      snd.hit('warBig', { t: t + d, v: (0.9 - 0.12 * k) * far, up: score.tuned.B - 5 + k, pan, bus: 'near', imp: 11 }),
    );
    snd.hit('debris', { t: t + 0.55, v: 0.5 * far, up: -7, pan, imp: 8 });
  });
  // the clay Emperor of the Pit: awake, or his neck is broken; and a rock that he throws is a heavy blow
  on('statue', (o) => {
    const { at, wait = 2 } = say(o),
      t = snd.now() + 0.002;
    if (at === 'throws') return void emit('blow', { wait, x: hero.x, z: hero.z, r: 4, by: 'rock' });
    if (!live()) return;
    if (at === 'wakes') {
      snd.aside(0.15, 1, 0.6, t);
      snd.hit('grind', { t, v: 1.1, up: -10, att: 0.3, len: 2.6, bus: 'front', imp: 15 });
      snd.hit('braam', { t: t + 0.9, v: 1.2, up: score.tuneTo(38) - 5, bus: 'front', imp: 16 });
      snd.hit('dragon', { t: t + 1, v: 0.6, up: -10, bus: 'front', imp: 14 });
    } else if (at === 'sleeps') {
      snd.aside(0.1, 0.5, 0.4, t);
      snd.burst(1.5, t);
      snd.hit('split', { t, v: 2, up: -8, bus: 'front', imp: 16 });
      snd.hit('warSlam', { t: t + 0.12, v: 1.4, up: score.tuned.B - 4, bus: 'front', imp: 16 });
      snd.hit('boom2', { t: t + 0.12, v: 1.7, up: score.tuneTo(29) - 3, bus: 'far', imp: 16 });
      [0.3, 0.8].forEach((d, k) => snd.hit('debris', { t: t + d, v: 0.9 - 0.3 * k, up: -7, bus: 'front', imp: 12 }));
    }
  });
  // the sluice of the river
  on('sluice', (o) => {
    if (!live() || !o) return;
    const t = snd.now() + 0.002,
      pan = side(o.x);
    if (o.at === 'stays') {
      snd.hit('split', { t, v: 1, up: -9, len: 0.5, pan, bus: 'front', imp: 13 });
      snd.hit('thudBig', { t: t + 0.3, v: 1.8, up: low() - 5, pan, bus: 'front', imp: 14 }); // the gate falls shut
      return;
    }
    snd.aside(0.2, 0.5, 0.5, t);
    snd.hit('grind', { t, v: 1, up: -8, att: 0.1, len: 1.6, pan, bus: 'front', imp: 14 });
    snd.hit('boom2', { t: t + 0.7, v: 1.1, up: score.tuneTo(29) - 2, bus: 'far', imp: 15 });
    snd.hit('surf', { t: t + 0.6, v: 0.9, up: -4, bus: 'front', imp: 14 });
  });
  // three heavy blows within six seconds: he has nothing left, and the embers are gone
  let backIn = 0; // seconds until all play again
  on('beaten', () => {
    if (!live()) return;
    const t = snd.now() + 0.3;
    snd.hit('gongMid', { t, v: 1, up: score.tuned.G - 7, bus: 'front', imp: 14 });
    snd.hit('gasp', { t: t + 0.25, v: 0.6, up: -3, bus: 'front', imp: 14 });
    score.turn('alone');
    backIn = 7;
    battle.fog('blow', 420, 1200);
    dull = snd.now() + 1.6;
  });
  function drumming(dt) {
    order.t += dt;
    // cut off without a word, or nobody has ended it
    if ((typeof orders === 'object' && orders && 'now' in orders && !orders.now) || order.t > order.wait + 6) return void (order = null);
    const { bang } = order.o;
    if (beaten() && bang === 1 && order.bang !== 1 && live()) summon(snd.now() + 0.002);
    order.bang = bang;
  }
  on('order', (o) => {
    const { at, x = hero.x, z = hero.z || 0, wait = 25 } = say(o),
      t = snd.now() + 0.002;
    if (at === 'given') {
      order = { o, x, z, t: 0, wait };
      if (!live()) return;
      snd.duck(0.22, 0.8, 0.4, t, 0.03);
      snd.hit('thudBig', { t, v: 1.7, up: low() - 2, bus: 'front', imp: 15 }); // the seal
      snd.hit('paper', { t, v: 0.3, up: -7, bus: 'front', imp: 9 });
      snd.hit('braam', { t: t + 0.25, v: 1, up: score.tuneTo(38) + 1, bus: 'front', imp: 14 });
      return;
    }
    const was = order && spot();
    order = null;
    if (!was || !live()) return;
    if (at === 'stopped') {
      // the volley that closes a circle does not come any more
      called((q) => q.by === 'volley');
      // the drum breaks in the middle of its beat
      snd.hit('crack', { t, v: 0.8, up: -5, pan: side(was.x), bus: 'front', imp: 14 });
      snd.hit('debris', { t: t + 0.05, v: 0.6, up: -4, pan: side(was.x), bus: 'front', imp: 12 });
      // and the ground says yes: one stroke, one deep breath of the men and the low horns
      snd.hit('warSlam', { t: t + 0.14, v: 1, up: score.tuned.B, bus: 'front', imp: 12 });
      snd.hit('gongMid', { t: t + 0.14, v: 0.5, up: score.tuned.G - 5, bus: 'metal', imp: 12 });
      chord(t + 0.14, [['horn', 0, 26], ['horn', 0, 38], ['men', 0, 38]], { v: 0.5, att: 0.05, len: 1.5 }); // prettier-ignore
      score.warm(0.3);
    } else if (at === 'done') {
      // one low horn, and the ground answers
      snd.duck(0.15, 0.75, 0.5, t, 0.03);
      score.hold('horn', score.reg(26), { t, v: 1.1, att: 0.08, len: 2.2, bus: 'front', imp: 18 });
      score.hold('horn', score.reg(26) + 13, { t: t + 0.1, v: 0.5, att: 0.3, len: 2, bus: 'front', imp: 16 });
      snd.hit('boom3', { t: t + 0.75, v: 1.5, up: score.tuneTo(26) - 2, bus: 'far', imp: 17 });
      snd.hit('grind', { t: t + 0.75, v: 1, up: -9, att: 0.2, len: 2.6, bus: 'far', imp: 13 });
      snd.hit('ha', { t: t + 0.8, v: 0.8, up: score.reg(33) - 39, bus: 'far', imp: 12 });
      score.surge(12);
    }
  });

  // ── a wave of the army begins with a horn far behind the ranks, it ends when they kneel: a thousand shields on the ground, and a breath
  on('surge', (o) => {
    if (!live() || !o) return;
    const t = snd.now() + 0.002;
    if (o.up) {
      score.hold('horn', score.reg(33), { t, v: 0.5, att: 0.1, len: 1.1, bus: 'far', imp: 12 });
      score.hold('horn', score.reg(33) + 7, { t: t + 0.9, v: 0.6, att: 0.05, len: 1.6, bus: 'far', imp: 12 });
      return;
    }
    snd.hit('warSlam', { t, v: 0.8, up: score.tuned.B - 3, bus: 'far', imp: 13 });
    for (let k = 0; k < 5; k++) snd.hit('shield', { t: t + 0.05 + 0.07 * k, v: 0.6 - 0.07 * k, up: -6 - k, pan: k & 1 ? 0.4 : -0.4, bus: 'far', imp: 9 }); // prettier-ignore
    snd.hit('breath', { t: t + 0.5, v: 0.5, up: score.ladder(0, 45) - 62, bus: 'far', imp: 8 });
  });

  // ── the captain
  let duel = false,
    fellAt = -9;
  on('captain', (o) => {
    const { at, x } = say(o),
      t = snd.now() + 0.002,
      pan = side(x);
    if (!live()) return;
    if (at === 'comes') {
      snd.duck(0.35, 0.5, 0.5, t, 0.03);
      snd.hit('gongMid', { t, v: 1.2, up: score.tuned.G - 3, bus: 'front', imp: 15 });
      const s = 15 / music.bpm;
      // his call, three notes, narrow and low
      for (const [k, m, l] of [[0, 0, 3], [4, 1, 1], [6, -2, 9]]) score.hold('horn', score.reg(38) + m, { t: t + 0.15 + k * s, v: 0.8, att: 0.015, len: l * s, bus: 'front', imp: 15 }); // prettier-ignore
      for (const k of [0, 6]) snd.hit('shield', { t: t + 0.15 + k * s, v: 0.7, up: -4, pan, bus: 'front', imp: 11 });
    } else if (at === 'duel') {
      // the ranks open a circle: nobody plays but one voice, and they beat time for the two on their shields
      duel = true;
      score.turn('lone');
      snd.duck(0.3, 0.6, 0.8, t, 0.05);
      snd.hit('trampTight', { t, v: 0.9, up: -3, bus: 'front', imp: 12 });
      snd.hit('shield', { t: t + 0.04, v: 1, up: -6, bus: 'crowd', imp: 11 });
    } else if (at === 'leaves') {
      if (duel) score.turn('march');
      duel = false;
    } else if (at === 'open') {
      called((q) => q.by === 'captain');
      snd.hit('steel', { t, v: 0.3, up: -6, pan, bus: 'front', imp: 13 });
      score.hold('strings', score.ladder(4, 57), { t, v: 0.3, att: 0.02, len: 1.6, bus: 'front', imp: 13 });
    } else if (at === 'falls') {
      called((q) => q.by === 'captain');
      snd.burst(1.5, t);
      snd.aside(0.05, 0.45, 0.4, t);
      snd.hit('thudBig', { t, v: 2.6, up: low() - 5, bus: 'front', imp: 20 });
      snd.hit('boom2', { t, v: 0.9, up: score.tuneTo(29), bus: 'far', imp: 17 });
      snd.hit('split', { t, v: 1.1, up: -6, pan, bus: 'front', imp: 15 });
      snd.hit('warSlam', { t, v: 1, up: score.tuned.B - 2, bus: 'front', imp: 14 });
      snd.hit('gongMid', { t: t + 0.02, v: 0.7, up: score.tuned.G - 5, bus: 'metal', imp: 13 });
      // a second in which nobody breathes; then they run (`panic`), and the march is back
      snd.still(1, t + 0.4);
      fellAt = t;
      duel = false;
      backIn = 1.2;
    }
  });
  // they throw everything away and run: voices higher than they ever were, steel and shields on the ground
  on('panic', (o) => {
    if (!live()) return;
    const t = max(snd.now() + 0.25, fellAt + 1.35),
      far = near(o || {}, 40),
      pan = side(o && o.x);
    for (let k = 0; k < 7; k++)
      snd.hit(k % 3 === 1 ? 'hu' : 'ha', {
        t: t + 0.17 * k + 0.1 * Math.random(),
        v: (0.5 - 0.04 * k) * far,
        up: score.reg(33) - 39 + any([5, 7, 8, 10]) - (k > 4 ? 3 : 0),
        pan,
        bus: 'far',
        imp: 11 - k,
      });
    for (let k = 0; k < 6; k++) {
      const shield = k & 1;
      snd.hit(shield ? 'shield' : 'steel', {
        t: t + 0.12 + 0.15 * k + 0.09 * Math.random(),
        v: (shield ? 0.55 : 0.09) * far,
        up: -3 - 5 * Math.random(),
        pan,
        imp: 6,
      });
    }
    snd.hit('trampTight', { t: t + 0.5, v: 0.9 * far, up: 2, bus: 'crowd', imp: 7 });
    snd.hit('trampTight', { t: t + 0.8, v: 0.7 * far, up: 3, bus: 'crowd', imp: 7 });
  });

  // ── the heart of a giant is open: a lamp one can hear. Deep and bright at once, and it hurries towards its end
  let heart = null;
  let overdue = false; // nobody has struck the white heart for a long time, and the night has gone on
  on('heart', (o) => {
    const { at, x = hero.x, z = hero.z || 0, sec = 5 } = say(o),
      t = snd.now() + 0.002;
    if (at === 'opens') {
      heart = { x, z, g: o.g, t: 0, wait: sec };
      if (!live()) return;
      score.turn('open');
      snd.duck(0.4, 0.3, 0.3, t, 0.02);
      snd.hit('split', { t, v: 1.4, up: -9, pan: side(x), bus: 'front', imp: 14 });
      chord(t + 0.1, [['men', 0, 45], ['strings', 2, 57], ['strings', 4, 57]], { v: 0.85, att: 0.12, len: 1.6 }); // prettier-ignore
    } else if (at === 'white') {
      heart = null;
      if (!live() || white) return;
      white = { t: 0, up: true };
      score.freeze(true);
      snd.leave(0.25);
      snd.aside(0.25, 1.6, 0.3, t, 0.2);
      snd.hit('breath', { t, v: 1.3, up: score.ladder(0, 38) - 62, bus: 'men', imp: 14 });
    } else if (at === 'waits') {
      // nobody has struck for twenty seconds: the night goes on around the open heart (giants/fight.js)
      unfreeze();
      overdue = true;
      if (!live()) return;
      score.turn('march');
      // the ranks take one step nearer, all of them
      snd.hit('warRoll', { t, v: 0.6, up: score.tuned.M - 5, len: 0.9, att: 0.6, bus: 'far', imp: 12 });
      snd.hit('trampTight', { t: t + 0.9, v: 1.1, up: -3, bus: 'near', imp: 12 });
      snd.hit('warSlam', { t: t + 0.9, v: 0.8, up: score.tuned.B - 2, bus: 'near', imp: 13 });
    } else if (at === 'struck') {
      if (!live()) return;
      if (overdue && !white) {
        // it was long in coming, and still the world stands still for it
        white = { t: 0, up: false };
        score.freeze(true);
      }
      overdue = false;
      if (white && !white.struck) {
        Object.assign(white, { struck: true, t: 0 });
      }
      snd.burst(0.6, t);
      snd.hit('thudBig', { t, v: 2.8, up: low() - 2, bus: 'front', imp: 20 });
      snd.hit('gongMid', { t, v: 0.8, up: score.tuned.G, bus: 'front', imp: 15 });
      snd.hit('braam', { t: t + 0.03, v: 0.5, up: score.tuneTo(38) + 1, bus: 'far', imp: 12 });
    } else {
      heart = null;
      if (at !== 'closes' || !live() || white || (o.g && o.g.act && o.g.act.more)) return; // the Emperor has another toy: sound/toys.js
      score.turn('march');
      snd.hit('warSlam', { t, v: 0.5, up: score.tuned.B - 4, bus: 'near', imp: 11 });
    }
  });

  // he wants to dash and cannot yet: a dull knock on wood that does not ring, right under the finger. The dash itself and its return sound open (sound/battle.js)
  let noAt = -9;
  on('nodash', () => {
    const t = snd.now();
    if (!live() || t - noAt < 0.18) return;
    noAt = t;
    snd.hit('warRim', { t, v: 1.5, up: -9, len: 0.09, bus: 'front', imp: 11 });
    snd.hit('thud', { t, v: 1.2, up: -5, len: 0.12, bus: 'front', imp: 11 });
  });
  // his string of blows is over and he is out of breath: the ring round his foot turns gold, now one can close a line round it. A long, deep breath that sinks,
  // and one clear tone, always the same, that says: now
  on('winded', (o) => {
    if (!live() || !o) return;
    const t = snd.now() + 0.05,
      pan = side(o.x),
      k = 0.5 + 0.5 * near(o, 30);
    snd.aside(0.35, 0.55, 0.4, t, 0.03);
    snd.hit('breath', { t, v: 3 * k, up: score.ladder(0, 38) - 60, pan, bus: 'front', imp: 15 });
    snd.hit('dragon', { t: t + 0.05, v: 0.6 * k, up: -15, att: 0.25, len: 1.5, pan, bus: 'front', imp: 12 });
    for (const [up, v] of [[12, 2], [24, 1.7]]) snd.hit('temple', { t: t + 0.02, v: v * k, up: score.tuneTo(50) + up, pan, bus: 'front', imp: 15 }); // prettier-ignore
    snd.hit('gongMid', { t: t + 0.02, v: 0.6 * k, up: score.tuned.G, pan, bus: 'front', imp: 12 });
  });
  // the ring round his foot is closed: the same bell answers a step higher, and once more above that. Yes
  on('shut', (o) => {
    if (!live() || !o) return;
    const t = snd.now() + 0.01,
      pan = side(o.x);
    [
      [19, 1.9, 0],
      [24, 1.9, 0.13],
      [31, 1.2, 0.26],
    ].forEach(([up, v, at]) => snd.hit('temple', { t: t + at, v, up: score.tuneTo(50) + up, pan, bus: 'front', imp: 15 }));
  });
  // the Wheel runs aground on a tower: wood and stone and a thousand shields in one heap
  on('crash', (o) => {
    if (!live() || !o) return;
    const t = snd.now() + 0.002,
      pan = side(o.x),
      k = 0.6 + 0.4 * near(o, 30);
    snd.burst(2, t);
    snd.aside(0.1, 0.25, 0.3, t);
    snd.hit('split', { t, v: 1.9 * k, up: -6, pan, bus: 'front', imp: 20 });
    snd.hit('boom3', { t, v: 1.1 * k, up: score.tuneTo(26), bus: 'front', imp: 20 });
    snd.hit('thudBig', { t, v: 3.4 * k, up: low() - 5, pan, bus: 'front', imp: 19 });
    snd.hit('grind', { t: t + 0.06, v: 0.8 * k, up: -7, len: 1.1, pan, bus: 'front', imp: 14 });
    for (let q = 0, at = 0.1; q < 7; at += 0.11 + 0.025 * q, q++)
      snd.hit(q % 3 === 2 ? 'debris' : 'shield', { t: t + at, v: (1 - 0.1 * q) * k, up: -5 - q, pan: clamp(pan + 0.3 * ((q % 3) - 1), -0.9, 0.9), bus: 'front', imp: 13 }); // prettier-ignore
  });

  // ── the end of a giant (giants/fight.js). His heart burns white, only one blow is missing: nobody plays any more, everything holds its breath, and a slow great
  // heart beats together with the one on the screen until the hero strikes. Then half a second of nothing; he breaks (`giantbreaks`); the ground answers
  // (`giantfall`), and the march is back
  let white = null; // { t, up }
  function unfreeze() {
    if (!white) return;
    white = null;
    score.freeze(false);
  }
  function whiteHeart(dt) {
    white.t += dt;
    if (white.struck) {
      // the picture has been held and lets go now
      if (!white.nothing) {
        white.nothing = true;
        snd.leave(0.02, true);
        snd.gap(snd.now(), 0.45);
      }
      if (white.t > 6) unfreeze(); // whatever happened to him
      return;
    }
    const up = sin((typeof clk === 'number' ? clk : white.t) * 4.5) > 0.6;
    if (up && !white.up && live()) {
      const t = snd.now() + 0.002,
        k = min(1, 0.5 + white.t / 8); // the longer it lasts, the larger
      snd.aside(0.25, 1.6, 0.3, t); // from beat to beat, so that nobody has to call them back
      snd.hit('heart', { t, v: 2.2 * k, up: -5, bus: 'front', imp: 22 });
      snd.hit('thudBig', { t, v: 1 * k, up: low() - 7, bus: 'front', imp: 18 });
    }
    white.up = up;
  }
  on('giantbreaks', (g) => {
    if (!live()) return;
    const t = snd.now() + 0.004,
      k = clamp((g && g.S) || 1, 0.6, 2),
      pan = side(g && g.x);
    snd.burst(2.5, t);
    snd.hit('split', { t, v: 2, up: -7, pan, bus: 'front', imp: 24 });
    snd.hit('boom2', { t, v: 1.2, up: score.tuneTo(29), bus: 'far', imp: 22 });
    // from the heart outwards: every piece breaks the next ones, faster and faster and lower and lower
    for (let q = 0, at = 0; q < 12 && at < 0.75 * k; at += 0.13 * 0.88 ** q, q++) {
      snd.hit('clay' + (1 + (q % 3)), { t: t + at, v: 1 + 0.06 * q, up: 1 - q, pan: pan + 0.5 * (Math.random() - 0.5), bus: 'front', imp: 15 });
      if (q % 2) snd.hit('snap', { t: t + at, v: 0.7, up: -2 - q, pan, bus: 'front', imp: 14 });
      if (q % 4 === 2) snd.hit('debris', { t: t + at, v: 0.9, up: -3 - q / 2, bus: 'front', imp: 15 });
    }
    snd.hit('grind', { t: t + 0.1, v: 0.9, up: -9, att: 0.15, len: 0.8 * k, pan, bus: 'front', imp: 16 });
  });
  on('giantfall', () => ((overdue = false), unfreeze()), 50);

  // he rises, angrier; a plate of what one let happen falls off him
  on('phase', () => {
    if (!live()) return;
    const t = snd.now() + 0.002;
    snd.duck(0.2, 0.6, 0.5, t, 0.03);
    snd.burst(1, t);
    snd.hit('braam', { t, v: 1.2, up: score.tuneTo(38) - 1, bus: 'front', imp: 16 });
    snd.hit('dragon', { t: t + 0.05, v: 0.7, up: -7, bus: 'far', imp: 13 });
    snd.hit('warSlam', { t, v: 1.1, up: score.tuned.B - 2, bus: 'front', imp: 14 });
    score.surge(16);
  });
  on('plate', (o) => {
    if (!live()) return;
    const t = snd.now() + 0.002,
      pan = side(o && o.g && o.g.x);
    snd.hit('shield', { t, v: 1.3, up: -7, pan, bus: 'front', imp: 13 });
    snd.hit('thudBig', { t: t + 0.32, v: 1.7, up: low() - 5, bus: 'front', imp: 14 }); // it lands
    snd.hit('debris', { t: t + 0.34, v: 0.5, up: -7, pan, imp: 10 });
  });

  on('beat', (b) => {
    if (!live() || state !== 'play') return;
    const t = max(snd.now(), beatTime(b.n) - soundOff);
    // a whole side runs, 9.6 m a second: two bars of feet, that is all there is time for
    if (storm > 0) {
      storm--;
      const v = 0.55 + 0.45 * sin((PI * storm) / STORMS);
      if (b.n % 2 === 0) snd.hit('trampTight', { t, v, up: b.n % 4 ? -1 : -3, pan: 0.5 * (Math.random() - 0.5), bus: 'crowd', imp: 9 });
      if (b.n % 4 === 2) snd.hit('rattle', { t, v: 0.45 * v, up: -2, bus: 'crowd', imp: 6 });
    }
    if (duel && b.n % 8 === 0) {
      snd.hit('trampTight', { t, v: b.n % 16 ? 0.4 : 0.6, up: -3, bus: 'crowd', imp: 8 });
      if (b.n % 16 === 8) snd.hit('shield', { t, v: 0.4, up: -5, bus: 'crowd', imp: 7 });
    }
    if (bare && b.n % 8 === 0) {
      snd.hit('heart', { t, v: 1.1, bus: 'front', imp: 14 });
      snd.hit('heart', { t: t + 0.18, v: 0.75, bus: 'front', imp: 14 });
    }
    if (order) {
      const p = clamp(order.t / order.wait, 0, 1);
      if (!beaten() && p < 1 && b.n % (p < 0.35 ? 8 : p < 0.65 ? 4 : p < 0.86 ? 2 : 1) === 0) summon(t, b.n % 8 ? 0.72 : 1);
    }
    if (heart) {
      const p = clamp(heart.t / heart.wait, 0, 1);
      if (p >= 1) heart = null;
      else if (b.n % (p < 0.6 ? 4 : 2) === 0) {
        const pan = side(heart.g?.core?.[0] ?? heart.x),
          m = score.ladder(b.n % 8 ? 2 : 4, 62);
        snd.hit('heart', { t, v: 1.4, up: 3, pan, bus: 'front', imp: 13 });
        score.hold('strings', m, { t, v: 0.5 + 0.2 * p, att: 0.015, len: 0.16, bus: 'front', imp: 12 });
        snd.hit('glass', { t, v: 0.2, up: m - 77, pan, bus: 'front', imp: 10 });
      }
    }
  });
  on('step', (dt) => {
    if (order) drumming(dt);
    hemmed();
    if (heart) heart.t += dt;
    flow *= exp(-dt / 4);
    if (blows.length) breathe(dt);
    charges();
    runs();
    snow();
    if (white) whiteHeart(dt);
    if (backIn > 0 && (backIn -= dt) <= 0) score.turn('march');
    if (dull && snd.now() > dull) {
      dull = 0;
      battle.fog('blow');
    }
  });
  const clear = () => {
    flameOut();
    raspOut();
    unfreeze();
    order = heart = null;
    bare = overdue = false;
    dull = 0;
    hurtAt = -9;
    blows = [];
    flow = backIn = 0;
    duel = false;
    storm = 0;
    fellAt = -9;
    breath = -9;
    battle.fog('hat');
    battle.fog('blow');
  };
  for (const e of ['reset', 'place', 'end', 'fall', 'win']) on(e, clear);
  on('newcard', () => (breath = quietTill = hurtAt = fellAt = stoodStill = braced = snowAt = noAt = -9));
  return {
    get order() {
      return order;
    },
  };
})();
