// ───────── what sounds when a night is over. The tune is the one of the battle, half as fast and in the scale of the evening: proud, and a little sad.
//   won    the drums stop, a breath of silence, one low bell. A bamboo flute alone, over one deep tone. With the fireworks low strings and men take the
//          tune over; every shell in the sky makes it a little fuller (`glow`), the greatest one opens it completely. Then it settles.
//   page   while the results are read: only slow, deep chords, hardly there, and a bell far away. No tune.
//   lost   one stroke, silence, four slow notes in the low strings. Then, far away, the drums of the army, and men who ask: once more?
// Every place that was won gives the evening one warm voice more, so the sixth victory is the richest. The voice of the place just won begins.
const evening = (() => {
  const STEPS = [0, 2, 3, 7, 10],
    half = (q) => 12 * floor(q / 5) + STEPS[((q % 5) + 5) % 5],
    ORDER = ['pit', 'river', 'town', 'wall', 'harbour', 'palace'],
    PH = ['P1', 'P2', 'P3', 'P4'],
    // one chord for every slow bar, in half steps above the ground note, its root first: i VI, i III, VII III, VI i
    CHORDS = {
      P1: [[0, 7, 3], [8, 3, 0]],
      P2: [[0, 7, 3], [3, 10, 7]],
      P3: [[10, 5, 2], [3, 10, 7]],
      P4: [[8, 3, 0], [0, 7, 3]],
    }, // prettier-ignore
    // the tune of each voice when it begins: [player, not lower than, bus, loudness]
    FIRST = {
      pit: ['men', 36, 'men', 1.1],
      river: ['fiddle', 55, 'lead', 0.7],
      town: ['horn', 36, 'brass', 0.36],
      wall: ['strings', 55, 'bows', 0.8],
      harbour: ['men', 36, 'men', 1.15],
      palace: ['men', 43, 'men', 1],
    };
  let part = 'bell', // bell, sky, page
    glow = 0, // how much the sky has already given, 0 to 1
    here = 'pit',
    voices = [], // the places that are won
    now1 = CHORDS.P1[0], // the chord that sounds
    last = false, // the greatest one has opened
    sky1 = false; // the show is on
  const has = (id) => voices.includes(id),
    low = (q, lo) => lo + ((((score.reg(36) + q - lo) % 12) + 12) % 12), // the tone q of the scale, not lower than lo
    chord = (who, l, o) => l.forEach(([q, lo, v]) => score.hold(who, low(q, lo), { imp: 9, ...o, v: v * o.v })),
    drum = (name, t, v, bus = 'far') => snd.hit(name, { t, v, up: score.tuned[name === 'warLow' ? 'D' : 'B'], bus, imp: 9 });
  // the deepest tone, by everybody who can go down there
  const root = (q, o) => {
    chord('hum', [[q, 36, 1]], o);
    chord('strings', [[q, 24, 1.8]], o);
    chord('horn', [[q, 24, 0.7]], o);
  };
  // a phrase of the tune, or notes [step, sixteenths] of one's own, `slow` times as long as in the battle
  function song(who, notes, lo, bpm, slow = 2) {
    const s = (15 / bpm) * slow,
      base = score.reg(lo),
      l = [];
    let at = 0;
    for (const [q, len] of notes) {
      if (q !== null)
        l.push({
          t: +(at * s).toFixed(4),
          d: +(len * s * 0.97).toFixed(4),
          m: base + half(q),
          v: 0.68 + 0.04 * (q > 2),
          say: l.length ? undefined : 'o',
        });
      at += len;
    }
    return snd.song(who, l, +(at * s + 0.4).toFixed(4));
  }
  // it is worked out ahead; if it is late it comes in as soon as it is there
  function sing(id, o, tries = 14, mine = part) {
    if (mine === part && !snd.sing(id, { imp: 20, ...o }) && tries) setTimeout(() => sing(id, o, tries - 1, mine), 60);
  }
  const second = { P1: [[4, 16], [2, 16]], P2: [[3, 16], [5, 16]], P3: [[6, 16], [4, 16]], P4: [[5, 16], [3, 16]] }; // prettier-ignore
  // who sings in the k-th phrase under the fireworks
  const players = (k) => {
    const ph = PH[k & 3],
      f = FIRST[here] || FIRST.pit,
      l = [];
    if (k === 0) l.push([f[0], f[1], f[2], f[3], TUNE[ph].n]);
    l.push(['strings', 36, 'bows', k ? 0.95 : 0.7, TUNE[ph].n]);
    if (k > 0) l.push(['flute', 60, 'lead', k > 1 ? 0.34 : 0.4, TUNE[ph].n]);
    if (k > 0 && has('harbour')) l.push(['men', 36, 'men', 0.8, TUNE[ph].n]);
    if (k > 1 && has('town')) l.push(['horn', 36, 'brass', 0.34, TUNE[ph].n]);
    if (has('river') && (k > 0 || here !== 'river')) l.push(['fiddle', 55, 'lead', 0.8, second[ph]]);
    return l;
  };
  const ready = (k) => players(k).map(([who, lo, bus, v, notes]) => ({ id: song(who, notes, lo, music.bpm), bus, v }));
  // ── one sixteenth of a won night. n counts from the beginning of the part
  function won(n, t) {
    const s = 15 / music.bpm,
      bar = n >> 5, // a slow bar
      q = n & 31,
      long = 32 * s;
    if (part === 'page') return page(n, t, s);
    if (q === 0) snd.grow(1.25 + 0.3 * glow, 3800 + 5500 * glow, 0.9, 0.92);
    if (part === 'bell') {
      if (n === 0) {
        snd.hit('temple', { t, v: 1.1, up: score.tuneTo(50) - 12, bus: 'far', imp: 20 });
        snd.hit('breath', { t: t + 0.4, v: 0.3, up: low(0, 45) - 62, bus: 'far', imp: 9 });
        song('flute', TUNE.P1.n, 60, music.bpm);
        song('flute', TUNE.P4.n, 60, music.bpm);
      }
      if (n === 16) chord('hum', [[0, 38, 1]], { t, v: 0.24, att: 2, len: 6.4 });
      if (n > 16 && q === 0) chord('hum', [[0, 38, 1], [7, 43, 0.6]], { t, v: 0.24, att: 1.2, len: long + 1 }); // prettier-ignore
      // one voice, alone; it goes on only if nothing comes
      const k = (n - 32) >> 6;
      if (n >= 32 && ((n - 32) & 63) === 0 && k < 4 && k !== 1 && k !== 2)
        sing(song('flute', TUNE[PH[k]].n, 60, music.bpm), { t, v: 0.4, bus: 'lead' });
      if (n > 32 && q === 0) drum('warLow', t, 0.32);
      if (n > 32 + 256) turn('page');
      return;
    }
    // ── under the fireworks
    if ((n & 63) === 0) {
      const k = n >> 6;
      for (const p of ready(k)) sing(p.id, { t, v: p.v * (0.85 + 0.35 * glow), bus: p.bus });
      if (has('palace') || k === 0) snd.hit('temple', { t, v: k ? 0.8 : 0.7, up: score.tuneTo(50) - 12, bus: 'far', imp: 12 });
    }
    if ((n & 63) === 16) ready((n >> 6) + 1);
    if (q === 0) {
      now1 = CHORDS[PH[(n >> 6) & 3]][bar & 1];
      const [r, b, c] = now1,
        o = { t: max(0, t - 0.08), len: long + 0.5 },
        first = (id) => (id === here ? 1.35 : 1) * (0.55 + 0.45 * glow);
      chord('strings', [[r, 36, 1], [b, 43, 0.75], [c, 50, 0.5]], { ...o, v: 0.08 + 0.05 * glow, att: 0.6 }); // prettier-ignore
      root(r, { ...o, v: 0.3 + 0.08 * glow, att: 0.7 });
      if (has('pit')) chord('men', [[r, 36, 1], [b, 41, 0.9], [c, 43, 0.75]], { ...o, v: 0.2 * first('pit'), att: 0.8 }); // prettier-ignore
      if (has('town')) chord('horn', [[r, 33, 1], [b, 40, 0.9], [c, 45, 0.6]], { ...o, v: 0.22 * first('town'), att: 0.7 }); // prettier-ignore
      if (has('wall')) chord('strings', [[b, 60, 0.8], [c, 62, 1]], { ...o, v: 0.3 * first('wall'), att: 1.2 }); // prettier-ignore
      if (has('palace')) chord('men', [[c, 55, 1], [r, 57, 0.8]], { ...o, v: 0.27 * first('palace'), att: 1.1 }); // prettier-ignore
    }
    // the great drums, far away: they walk home
    const x = q === 0 ? 1 : q === 24 ? 0.55 : q === 12 && glow > 0.5 ? 0.5 : q === 28 && glow > 0.8 ? 0.45 : 0;
    if (x) {
      drum('warLow', t, x * (0.7 + 0.6 * glow));
      if (glow > 0.35) drum('warBig', t + 0.01, x * x * (0.15 + 0.6 * glow));
    }
    if (n % 128 === 100 && glow > 0.3) snd.hit('warRoll', { t: max(0, t + 28 * s - 2.2), v: 0.16 + 0.2 * glow, bus: 'far', imp: 6 });
  }
  // ── the results are read: a chord every six seconds, as if somebody breathed
  function page(n, t, s) {
    if (n === 0) {
      snd.grow(1, 2200, 0.8, 0.8);
      glow = 0;
      if (last) {
        // the last line of the tune, by two voices only, and it is home
        sing(song('strings', TUNE.P4.n, 36, music.bpm), { t, v: 0.7, bus: 'bows' });
        sing(song('flute', TUNE.P4.n, 60, music.bpm), { t, v: 0.32, bus: 'lead' });
        drum('warLow', t, 0.4);
        last = false;
      }
    }
    const every1 = 16 * Math.max(3, Math.round(6 / (16 * s))), // so many sixteenths are about six seconds
      k = floor(n / every1);
    if (n % every1) return;
    const [r, b, c] = [CHORDS.P4[0], CHORDS.P4[1], CHORDS.P2[1], CHORDS.P4[1]][k & 3],
      o = { t, len: 6.2, att: 2.4 };
    root(r, { ...o, v: 0.13 });
    chord('strings', [[r, 38, 1], [b, 45, 0.7], [c, 50, k & 1 ? 0.35 : 0.2]], { ...o, v: 0.05 }); // prettier-ignore
    if (k % 6 === 2) snd.hit('temple', { t: t + 2, v: 0.16, up: score.tuneTo(50) - 12, bus: 'far', imp: 5 });
    if (k % 4 === 3) drum('warLow', t + 4, 0.16);
  }
  // ── a lost night
  function lost(n, t) {
    const s = 15 / music.bpm,
      sec = (x) => Math.round(x / s / 8) * 8; // the sixteenth, on a beat, that is about x seconds away
    if (n === 0 && part !== 'page') {
      snd.grow(1.15, 4200, 0.7, 0.85);
      root(0, { t, v: 0.24, att: 1.5, len: 6.4 });
      sing(song('strings', TUNE.P4.n, 36, music.bpm, 1.7), { t: t + 0.2, v: 1.05, bus: 'bows' });
      song('men', SCORES[place()].O1.n, 38, music.bpm, 1);
    }
    if (n === 32 && part !== 'page') chord('horn', [[8, 33, 1], [3, 40, 0.8]], { t, v: 0.1, att: 1, len: 3 }); // prettier-ignore
    // the army does not sleep: its drums, far away, a little nearer every time, and once its men
    const a = sec(8.5);
    if (n < a) return;
    const k = part === 'page' ? 8 : floor((n - a) / 32);
    if ((n - a) % 32 === 0 && k < 8) {
      drum('warLow', t, 0.45 + 0.04 * k);
      drum('warLow', t + 6 * s, 0.24 + 0.03 * k);
      if (k > 3) drum('warBig', t + 24 * s, 0.12 + 0.02 * k);
      if (k === 2) sing(song('men', SCORES[place()].O1.n, 38, music.bpm, 1), { t, v: 0.55, bus: 'men' });
      // it stays open: the fifth, not the ground note
      if (k === 4) chord('horn', [[0, 33, 1], [7, 38, 1]], { t, v: 0.13, att: 1.6, len: 3.4 }); // prettier-ignore
    }
    if (n % 48 === 0) {
      snd.grow(1, 2200, 0.7, 0.8);
      root(0, { t, v: 0.15, att: 1.6, len: 6.4 });
      if (n % 96 === 0) chord('strings', [[0, 38, 1], [7, 43, 0.6]], { t, v: 0.07, att: 2, len: 6 }); // prettier-ignore
    }
    if (k >= 8 && (n - a) % 128 === 0) (drum('warLow', t, 0.24), drum('warLow', t + 6 * s, 0.13));
  }
  const place = () => (SCORES[score.place] ? score.place : 'pit');
  function turn(to) {
    part = to;
    score.again(to === 'sky' ? 3.5 : 0.1);
  }
  on('win', () => {
    part = 'bell';
    glow = 0;
    last = sky1 = false;
    here = place();
    voices = ORDER.filter((id) => id === here || (typeof save === 'object' && save.get('best.' + id + '.won', 0) > 0));
  });
  on('fall', () => (part = 'bell'));
  on('reset', () => (sky1 = false));
  on('skyshow', (what) => {
    if (score.mode !== 'win') return;
    sky1 = what === 'start';
    if (!snd.on) return;
    if (!sky1) {
      snd.leave(0.7); // whoever goes on at once is not held up by the rest of the tune
      last = true;
      return turn('page');
    }
    snd.leave(0.5);
    turn('sky');
    // the head goes up: one deep tone swells until the first one bursts
    const t = snd.now() + 0.05;
    chord('hum', [[0, 38, 1], [7, 43, 0.6]], { t, v: 0.3, att: 2, len: 5 }); // prettier-ignore
    drum('warLow', t, 0.5);
    ready(0);
  });
  return {
    sixteenth: (n, t) => (score.mode === 'win' ? won(n, t) : lost(n, t)),
    // a scene of the tale has come in between: then only the quiet part goes on (after a victory until the sky show begins)
    quiet: () => part !== 'sky' && turn('page'),
    get sky() {
      return sky1;
    },
    // a shell opens: r 2 to 9. Far below a great drum, a rain of sparks, and high strings that light up in the chord of the moment
    shell(r, x) {
      const t = snd.now() + 0.005,
        k = clamp((r - 1.5) / 7.5, 0.1, 1),
        pan = clamp((x - cam.x) / 40, -0.6, 0.6);
      glow = min(last ? 1 : 0.85, glow + 0.04 + 0.05 * k);
      snd.hit(k > 0.5 ? 'boom3' : 'boom2', {
        t,
        v: 0.35 + 0.5 * k,
        up: score.tuneTo(k > 0.5 ? 26 : 29) - (k > 0.5 ? 0 : 2),
        pan: 0.6 * pan,
        bus: 'far',
        imp: 14,
      });
      snd.hit('crackle', { t: t + 0.12, v: 0.07 + 0.08 * k, up: -7, att: 0.3, len: 1.4 + k, pan, bus: 'far', imp: 5 });
      snd.hit('hiss', { t: t + 0.05, v: 0.03 + 0.03 * k, up: -6, att: 0.5, len: 1.6 + k, pan, bus: 'far', imp: 4 });
      const o = { t: t + 0.06, att: 0.3, len: 1.8 + 1.4 * k, bus: 'far', pan, imp: 6 };
      score.hold('strings', low(now1[1], 62), { ...o, v: 0.05 + 0.04 * k });
      if (k > 0.4) score.hold('strings', low(now1[2], 62), { ...o, v: 0.04 + 0.03 * k });
    },
    // the greatest one: now everybody
    greatest() {
      const t = snd.now() + 0.005,
        o = { t, len: 5, att: 0.12, imp: 16 },
        [r, b, c] = now1;
      glow = 1;
      snd.hit('warSlam', { t, v: 0.9, up: score.tuned.B, bus: 'far', imp: 18 });
      snd.hit('gongBig', { t, v: 0.8, up: -3, bus: 'metal', imp: 18 });
      chord('men', [[r, 36, 1], [b, 38, 0.9], [c, 43, 0.7]], { ...o, v: 0.34 }); // prettier-ignore
      chord('horn', [[r, 24, 1.4], [b, 31, 1], [r, 36, 0.7]], { ...o, v: 0.3 }); // prettier-ignore
      chord('strings', [[r, 24, 1.8], [b, 43, 0.8], [c, 55, 0.5]], { ...o, v: 0.2, att: 0.4 }); // prettier-ignore
    },
  };
})();
