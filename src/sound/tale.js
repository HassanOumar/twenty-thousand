// ───────── the music of the scenes. The first bar of the battle's own tune goes through everything: d a c a. In the battle it falls back to the ground;
// here it looks up, to the high d. The master has it whole, in the horn; the apprentice on a flute, alone; the Emperor low, slow, with a dark note in it and
// without its end, until the roof opens. Under it hardly anything: one deep tone, a drum, much room. Warmth comes only with the master's voice and the last ring.
//   emit('tale', { name, mood, len })   a scene begins: the music of the night is silent until taleend
//   emit('taletheme', { who: 'master' | 'apprentice' | 'emperor' | 'all' | 'fifth', len })
//   emit('taleend', { name })           over or skipped: gone within half a second
const taleMusic = (() => {
  const S = 15 / 92, // a sixteenth in the scenes
    D = 38, // the ground note, low d
    LIGHT = [0, 7, 10, 7, 12],
    DARK = [0, 7, 8, 7],
    PACE = { master: [4, 6, 2, 5, 15], apprentice: [3, 5, 2, 4, 10], emperor: [7, 9, 4, 12] };
  let list = [], // what is still to be played: [second of the sound card, what]
    on1 = false,
    scene = 0, // counts up when a scene is over: phrases that come too late stay away
    ends = 0, // if nobody says taleend
    over = 0, // when the present mood has played what it has to play
    bed = null; // what lies under the scene from then on
  const key = (who, notes, pace, base, stretch = 1) => {
    let t = 0;
    const all = notes.map((n, k) => {
      const d = pace[k] * S * stretch,
        o = { t: +t.toFixed(4), d: +(d * 0.97).toFixed(4), m: base + n, v: 0.7 + 0.05 * k, say: k ? undefined : 'o' };
      t += d;
      return o;
    });
    return snd.song(who, all, +(t + 0.5).toFixed(4));
  };
  const VOICE = {
    // who plays: [voice, place of its d, bus, loudness]
    master: [
      ['horn', 38, 'brass', 0.24],
      ['strings', 38, 'bows', 0.6],
    ],
    apprentice: [['flute', 62, 'lead', 0.36]],
    emperor: [
      ['men', 38, 'men', 0.75],
      ['horn', 38, 'brass', 0.2],
    ],
  };
  const songOf = (who, stretch) => VOICE[who].map(([v, base]) => key(v, who === 'emperor' ? DARK : LIGHT, PACE[who], base, stretch));
  // a phrase is worked out ahead; if it is late it comes in as soon as it is there
  function sing(id, o, tries = 12, mine = scene) {
    if (mine === scene && !snd.sing(id, o) && tries) setTimeout(() => sing(id, o, tries - 1, mine), 60);
  }
  // the music of the night leaves
  function begin(len) {
    if (!on1) snd.leave(0.03);
    on1 = true;
    // a scene waits while a sentence can still be read (0.62 of the speed), so it may last much longer than it says
    ends = max(ends, snd.now() + 1.8 * len + 10);
    score.tale(true);
  }
  // the missing note, by everybody
  const fifth = () =>
    [
      ['men', 50, 'men', 0.95],
      ['horn', 50, 'brass', 0.36],
      ['strings', 62, 'bows', 0.65],
      ['flute', 74, 'lead', 0.3],
    ].map(([who, m, bus, v]) => [snd.song(who, [{ t: 0, d: 4.2, m, v: 0.9, say: 'a' }], 4.8), v, bus]);
  function theme(who, t, loud = 1, stretch = 1) {
    songOf(who, stretch).forEach((id, k) => sing(id, { t, v: VOICE[who][k][3] * loud, bus: VOICE[who][k][2], imp: 20 }));
  }
  // ── small helpers for the scenes: k = sixteenths from the start of the scene
  const chord = (t, who, notes, v, len, att = 0.5) => notes.forEach((n) => score.hold(who, D + n, { t, v, len, att, imp: 9 }));
  // a held note that slides away downwards
  const slide = (t, who, n, v, len, to) => {
    const q = score.hold(who, D + n, { t, v, len, att: 0.3, imp: 9 });
    if (q) {
      const r = q.s.playbackRate;
      r.setValueAtTime(r.value, t + len * 0.25);
      r.exponentialRampToValueAtTime(r.value * Math.pow(2, to / 12), t + len + 0.3);
    }
  };
  const drum = (t, name, v, up = 0) => snd.hit(name, { t, v, up, bus: 'drums', imp: 9 });
  const roll = (v) => (t) => drum(t, 'warRoll', v); // 2.2 s, it ends at its loudest
  // the deepest tone, by everybody who can go down there: it carries whatever stands on it
  const root = (t, n, v, len, att = 0.6) => {
    chord(t, 'hum', [n], v, len, att);
    chord(t, 'strings', [n - 12], 1.7 * v, len, att);
    chord(t, 'horn', [n - 12], 0.6 * v, len, att);
  };
  const beat = (t, v) => (drum(t, 'warLow', v, -2), drum(t + 3 * S, 'warLow', 0.5 * v, -2)); // a heart
  const bell = (t, v) => snd.hit('temple', { t, v, up: score.tuneTo(50) - 12, bus: 'far', imp: 9 });
  const deep = (put, len, v = 0.24) => {
    for (let t = 0; t < len - 1; t += 5) put(t, (at) => root(at, 0, v, min(6.4, len - t + 0.5), 1.4));
  };
  // chords of the evening, in half steps above the ground note, the root first
  const WAY = [[0, 7, 15], [-4, 3, 12], [3, 10, 19], [-2, 5, 14]]; // prettier-ignore
  const slowly = (put, len, bar, v, who = ['strings']) => {
    for (let k = 0; k * bar < len - 1; k++)
      put(k * bar, (t) => {
        const [r, b, c] = WAY[k & 3],
          o = [min(bar + 0.6, 6.4), bar * 0.3];
        root(t, r, 1.5 * v, ...o);
        chord(t, 'strings', [r, b, c], 0.75 * v, ...o);
        if (who.includes('men')) chord(t, 'men', [r, b], v * 0.9, ...o);
        if (who.includes('horn')) chord(t, 'horn', [r], v * 0.5, ...o);
      });
  };
  // what a scene plays: (put, len) → put(second, f(t))
  const SCENES = {
    // the great evenings of the past: solemn and golden, all the drums of the town far away
    feast(put, len) {
      slowly(put, len, 24 * S, 0.17, ['men', 'horn']);
      for (let t = 0; t < len - 1; t += 24 * S)
        put(t, (at) => {
          drum(at, 'warLow', 0.5);
          drum(at + 12 * S, 'warLow', 0.3);
          drum(at + 18 * S, 'warMid2', 0.14);
        });
      put(0, (t) => snd.hit('gongMid', { t, v: 0.2, up: -5, bus: 'metal', imp: 9 }));
    },
    dark(put, len) {
      put(0, (t) => {
        drum(t, 'warLow', 0.6, -2);
        chord(t, 'hum', [0], 0.24, len, 1.5);
        chord(t + 1.5, 'horn', [-5], 0.06, len - 1.5, 2);
      });
      put(len * 0.6, (t) => snd.hit('gongMid', { t, v: 0.16, up: -5, bus: 'metal', imp: 9 }));
      if (len > 8) for (let k = 1; k * 16 * S < len - 1; k++) put(k * 16 * S, (t) => beat(t, 0.34));
    },
    drain(put, len) {
      put(0, (t) => {
        [0, 7, 12, 15].forEach((n, k) => slide(t + 0.05 * k, k ? 'strings' : 'horn', n, k ? 0.17 : 0.14, len * (1 - 0.17 * (3 - k)), -9 - 2 * k));
        slide(t, 'men', 0, 0.2, len * 0.9, -7);
        snd.hit('whoosh', { t: t + 0.3, v: 0.2, up: -11, att: 0.6, bus: 'far', imp: 8 });
        drum(t, 'warLow', 0.6, -3);
      });
      // a long one: when the colours are gone the hum stays, and a slow heart
      if (len > 9) {
        put(len * 0.4, (t) => chord(t, 'hum', [0], 0.28, len * 0.58, 3));
        for (let k = 0; len * 0.45 + k * 2.6 < len - 1; k++) put(len * 0.45 + k * 2.6, (t) => beat(t, 0.28));
      }
    },
    // one flute in a wide, empty place
    alone(put, len) {
      put(0.2, (t) => chord(t, 'hum', [0], 0.2, len - 0.7, 2.5));
      put(0.1, (t) => drum(t, 'warLow', 0.35, -2));
      if (len > 9) put(len * 0.56, (t) => sing(key('flute', DARK, [6, 8, 4, 16], 62), { t, v: 0.32, bus: 'lead', imp: 20 }));
      if (len > 9) put(len * 0.8, (t) => bell(t, 0.25));
    },
    // down, step by step: the drum and the low bows go together
    descend(put, len) {
      const steps = [12, 10, 8, 7, 5, 3, 0, -2, -4, -5],
        gap = (len - 0.1) / 10;
      put(0, (t) => chord(t, 'hum', [0], 0.24, len * 0.6, 1));
      steps.forEach((n, k) =>
        put(k * gap, (t) => {
          drum(t, 'warLow', 0.3 + 0.05 * k);
          score.hold('strings', D + n, { t, v: 0.16 + 0.015 * k, len: gap * 0.9, att: 0.06, imp: 9 });
          if (k > 5 || (gap > 0.9 && k > 1)) drum(t + gap / 2, 'warMid2', 0.1 + 0.03 * k);
        }),
      );
      put(max(0, len - 2.2), roll(0.4));
      put(len * 0.4, (t) => chord(t, 'horn', [0, 7], 0.12, len * 0.6, len * 0.5));
    },
    // before a night: the place itself, with the men of its army far away
    place(put, len) {
      const base = score.reg(33);
      put(0, (t) => {
        drum(t, 'warSlam', 0.45);
        score.hold('hum', base + 12, { t, v: 0.24, len, att: 1, imp: 9 });
        score.hold('horn', base, { t, v: 0.13, len, att: len * 0.6, imp: 9 });
        score.hold('strings', base + 12, { t: t + 0.5, v: 0.1, len: len - 1, att: len * 0.7, imp: 9 });
        score.hold('strings', base + 13, { t: t + 2, v: 0.06, len: max(1, len - 2.5), att: len * 0.6, imp: 9 }); // it rubs
      });
      put(16 * S, (t) => sing(score.phrase('O1'), { t, v: 0.75, bus: 'men', imp: 20 }));
      for (let k = 1; k * 8 * S < len - 0.3; k++) put(k * 8 * S, (t) => drum(t, 'warLow', 0.24 + 0.05 * k));
      put(max(0, len - 2.2), roll(0.45));
    },
    // after a night: one deep tone and a bell; something lies in the ashes. Then the first warm breath
    find(put, len) {
      const half = len * 0.52;
      deep(put, half + 1);
      put(0.3, (t) => bell(t, 0.4));
      put(half * 0.5, (t) => chord(t, 'strings', [0, 7], 0.1, half * 0.5 + 0.5, 1.5));
      put(half, (t) => warm(t, len - half, 1));
    },
    // what was done to a child: its tune without the end, on one fiddle, then hummed by men
    turn(put, len) {
      deep(put, len, 0.22);
      const lull = (t, who, base, v) => sing(key(who, DARK, [7, 8, 4, 14], base), { t, v, bus: who === 'men' ? 'men' : 'lead', imp: 20 });
      put(12 * S, (t) => lull(t, 'fiddle', 62, 0.55));
      put(len * 0.45, (t) => (root(t, -4, 0.24, len * 0.25, 1.5), chord(t, 'strings', [-4, 3, 12], 0.1, len * 0.25, 1.5)));
      put(len * 0.52, (t) => lull(t, 'men', 38, 0.9));
      put(len * 0.7, (t) => chord(t, 'strings', [0, 7, 15], 0.1, len * 0.26, 1.5));
      for (let t = 0; t < len - 2; t += 32 * S) put(t, (at) => drum(at, 'warLow', 0.3, -2));
    },
    doubt(put, len) {
      deep(put, len * 0.6);
      put(0, (t) => beat(t, 0.4));
      put(len * 0.28, (t) => beat(t, 0.32));
      put(len * 0.2, (t) => chord(t, 'strings', [0, 1], 0.09, len * 0.34, len * 0.2)); // two tones that cannot stand each other
      put(len * 0.56, (t) => warm(t, len * 0.42, 0.75));
    },
    giant(put, len) {
      const at = min(2.3, len * 0.55);
      put(0, (t) => {
        snd.hit('swell', { t: t + max(0, at - 2.2), v: 0.3, from: max(0, 2.2 - at), bus: 'metal', imp: 9 });
        chord(t, 'horn', [0, 1], 0.16, at, at * 0.9);
      });
      put(at, (t) => {
        snd.hit('gongBig', { t, v: 1.2, up: -2, bus: 'metal', imp: 15 });
        drum(t, 'warSlam', 1);
      });
    },
    emperor(put, len) {
      put(0, (t) => {
        chord(t, 'men', [0, 1], 0.2, len, len * 0.7);
        snd.hit('temple', { t, v: 0.4, up: -12, bus: 'metal', imp: 9 });
      });
      for (let k = 0; k < 4; k++) put(k * len * 0.16, (t) => drum(t, 'warLow', 0.35 + 0.08 * k));
      put(max(0, len * 0.72 - 2.2), roll(0.5));
      put(len * 0.72, (t) => {
        snd.hit('braam', { t, v: 0.75, up: 0, bus: 'far', imp: 15 });
        drum(t, 'warSlam', 0.9);
        snd.hit('gongBig', { t, v: 0.7, up: -4, bus: 'metal', imp: 15 });
      });
    },
    // the last ring: the chords of the evening, more players with every one; only the very last turns to light
    end(put, len) {
      const bar = 24 * S,
        bars = max(4, floor(len / bar)),
        way = [[0, 7, 15], [-4, 3, 12], [3, 10, 19], [-2, 5, 14], [5, 12, 20], [-4, 8, 15], [-2, 10, 14], [0, 7, 16]]; // prettier-ignore
      deep(put, bar * 2, 0.2);
      for (let b = 0; b < bars; b++) {
        const [r, q, c] = b === bars - 1 ? way[7] : way[b % 7];
        put(b * bar, (t) => {
          const long = b === bars - 1 ? min(6.4, bar * 1.5) : bar + 0.4,
            v = 0.15 + 0.02 * min(b, 8);
          root(t, r, 1.6 * v, long, 0.6);
          chord(t, 'strings', [r, q, c], 0.75 * v, long, 0.8);
          if (b > 1) chord(t, 'men', [r, q], v, long, 0.9);
          if (b > 2) chord(t, 'horn', [r, q], v * 0.55, long, 0.7);
          if (b > 4) chord(t, 'strings', [c + 12], v * 0.5, long, 1.2);
          drum(t, 'warLow', 0.35 + 0.03 * b);
          if (b > 1) drum(t + 16 * S, 'warLow', 0.2 + 0.03 * b);
          if (b > 3) drum(t, 'warBig2', 0.1 + 0.03 * b, score.tuned.B);
          if (b === bars - 1) snd.hit('gongBig', { t, v: 0.5, up: -2, bus: 'metal', imp: 12 });
        });
      }
    },
  };
  // the master is there: low strings, men and horns open wide. `light`: the great third, kept for the one moment it belongs to
  function warm(t, len, v, light) {
    const l = min(6.4, len * (light ? 1 : 0.55));
    if (light) {
      root(t, 0, 0.36 * v, l, l * 0.2);
      chord(t, 'strings', [0, 12, 16, 19], 0.2 * v, l, l * 0.3);
      chord(t, 'men', [0, 7, 12], 0.22 * v, l, l * 0.35);
      chord(t, 'horn', [0, 7], 0.2 * v, l, l * 0.3);
    } else {
      // two breaths: the shadow first, then it opens
      const u = t + len * 0.45,
        r = min(6.4, len * 0.55);
      root(t, -4, 0.32 * v, l, l * 0.3);
      chord(t, 'strings', [-4, 3, 12], 0.16 * v, l, l * 0.35);
      chord(t, 'men', [-4, 3], 0.22 * v, l, l * 0.4);
      root(u, 3, 0.36 * v, r, r * 0.25);
      chord(u, 'strings', [3, 10, 19], 0.17 * v, r, r * 0.3);
      chord(u, 'men', [3, 10], 0.24 * v, r, r * 0.35);
      chord(u, 'horn', [-9, 3], 0.16 * v, r, r * 0.3);
      drum(u, 'warLow', 0.35 * v);
    }
    drum(t, 'warLow', 0.5 * v);
  }

  const DEEP = /^(dark|doubt|drain|alone|descend|turn)$/;
  on('tale', (o) => {
    if (!snd.on) return;
    // the player went on to the next picture: what still sounds of the last one makes room
    if (on1 && over - snd.now() > 1.2) {
      scene++;
      snd.leave(0.28);
    }
    // the phrases are worked out before they are needed
    for (const who in VOICE) songOf(who);
    fifth();
    const t0 = snd.now() + 0.05;
    begin(o.len || 6);
    list = [];
    over = t0 + (o.len || 6);
    bed = /^(giant|emperor|end)$/.test(o.mood) ? null : DEEP.test(o.mood) ? ['hum', [0]] : ['strings', [0, 7]];
    (SCENES[o.mood] || SCENES.dark)((at, f) => list.push([t0 + at, f]), o.len || 6);
    list.sort((a, b) => a[0] - b[0]);
  });
  on('taletheme', (o) => {
    if (!snd.on) return;
    const t = snd.now() + 0.05;
    if (o.who === 'fifth') {
      // what was missing all the time: the last note, and the chord under it turns to light
      begin(9);
      for (const [id, v, bus] of fifth()) sing(id, { t, v, bus, imp: 25 });
      warm(t, 5, 1.6, true);
      snd.hit('warSlam', { t, v: 0.8, bus: 'drums', imp: 15 });
      snd.hit('gongBig', { t, v: 0.6, up: -2, bus: 'metal', imp: 15 });
    } else if (o.who === 'all') {
      theme('master', t, 1.1, 1);
      theme('apprentice', t + 32 * S, 0.9);
      sing(key('men', LIGHT, PACE.master, 38), { t, v: 0.9, bus: 'men', imp: 20 });
    } else if (o.who === 'emperor' && toySound.on()) toySound.tune(t);
    else if (VOICE[o.who]) theme(o.who, t);
  });
  function stop() {
    if (!on1) return;
    on1 = false;
    list = [];
    ends = 0;
    bed = null;
    scene++;
    snd.leave(0.13);
    score.tale(false);
  }
  on('taleend', stop);
  on('reset', stop);
  on('win', () => snd.on && fifth());
  return {
    // called often by score.ahead
    ahead(until) {
      if (on1 && snd.now() > ends) return stop();
      while (list.length && list[0][0] < until) {
        const [t, f] = list.shift();
        f(max(t, snd.now() + 0.002));
      }
      // the scene lasts longer than its music: one long soft tone after the other, until it is over
      if (on1 && bed && over < until) {
        const t = max(over, snd.now() + 0.002);
        root(t, 0, 0.2, 7, 1);
        if (bed[0] === 'strings') chord(t, 'strings', bed[1], 0.09, 7, 1.5);
        over = t + 4.8;
      }
    },
    moods: Object.keys(SCENES),
  };
})();
