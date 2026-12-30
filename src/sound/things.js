// ───────── every thing one can carry has a voice of its own (docs/DESIGN.md). Right after the choice one hears it alone, large and near; later, when it does
// something, only its first stroke, softly. The more of them speak at once, the quieter each becomes: small sounds must never tire anybody.
// All of them are made of the same clay, bronze, powder and breath as the battle. A thing without a line here gets the drum of its kind.
(() => {
  // one stroke: [sound, seconds, loudness, semitones, { more }]. The first one is what is heard later on
  const VOICE = {
    // ── the ring
    echo: [
      ['boom1', 0, 0.75, 2],
      ['boom2', 0.24, 1, -1],
      ['debris', 0.3, 0.3, -4],
    ], // boom … BOOM
    pull: [
      ['suck', 0, 0.9, 0],
      ['boom1', 1.08, 0.8, -3],
    ], // the air runs backwards
    long: [
      ['stringsLow', 0, 0.9, -12, { len: 1, att: 0.45 }],
      ['hiss', 0, 0.22, -4, { len: 0.8, att: 0.3 }],
      ['warRim', 0, 0.5, -7],
      ['warLow', 0.95, 0.8, 0],
    ], // a cord is drawn out
    burn: [
      ['whoosh', 0, 0.7, -7],
      ['crackle', 0.06, 0.5, -5, { len: 1 }],
      ['warLow', 0.02, 0.5, 0],
    ],
    fall: [
      ['whistleLong', 0, 0.45, -7, { from: 0.6 }],
      ['boom2', 0.95, 0.9, 0],
      ['debris', 1, 0.4, -5],
    ],
    spikes: [
      ['steel', 0, 0.75, -7],
      ['steel', 0.13, 0.75, -4],
      ['steel', 0.26, 0.9, 0],
      ['warRim', 0.26, 0.6, -4],
      ['shield', 0.26, 0.5, 0],
    ],
    eight: [
      ['gongMid', 0, 0.7, 0],
      ['gongMid', 0.32, 0.8, 7],
      ['warBig', 0, 0.6, 0],
      ['warBig', 0.32, 0.7, 0],
    ], // two rings, two tones
    frost: [
      ['split', 0, 0.8, 0, { len: 0.8 }],
      ['glass', 0.02, 0.35, -12],
      ['warLow', 0.02, 0.5, 0],
      ['split', 0.42, 0.45, -5, { len: 0.6 }],
      ['gust', 0, 0.35, 6, { from: 1.9, len: 0.7, att: 0.2 }],
    ],
    // ── the weapons
    rockets: [
      ['whoosh', 0, 0.7, -5],
      ['whoosh', 0.14, 0.6, -8],
      ['boom1', 0.5, 0.8, -3],
      ['boom2', 0.62, 0.6, -2],
      ['crackle', 0.55, 0.25, 0, { len: 0.6 }],
    ],
    blades: [
      ['steel', 0, 0.6, -2, { pan: -0.7 }],
      ['steel', 0.17, 0.6, 0, { pan: 0 }],
      ['steel', 0.34, 0.6, 2, { pan: 0.7 }],
      ['steel', 0.51, 0.6, 0, { pan: 0 }],
      ['whoosh', 0, 0.35, 2],
      ['whoosh', 0.34, 0.35, 4],
    ],
    dragon: [
      ['dragon', 0, 1, 0],
      ['whoosh', 0.55, 0.5, -7],
      ['crackle', 0.6, 0.35, -5, { len: 0.9 }],
    ],
    gong: [
      ['gongBig', 0, 1, 2],
      ['warBig', 0, 0.5, 0],
    ],
    thunder: [
      ['crack', 0, 0.9, 3],
      ['boom2', 0.08, 0.6, -2],
      ['crack', 0.34, 0.4, -2],
    ],
    wheel: [
      ['grind', 0, 0.5, 6, { len: 0.95, att: 0.15 }],
      ['shield', 0, 0.45, 3],
      ['shield', 0.22, 0.45, 4],
      ['shield', 0.4, 0.5, 5],
      ['shield', 0.55, 0.55, 6],
      ['whoosh', 0.3, 0.4, -4],
    ],
    kite: [
      ['paper', 0, 0.8, -5],
      ['paper', 0.2, 0.7, -2],
      ['whistleLong', 0.3, 0.3, -5, { from: 0.8 }],
      ['pop', 0.95, 0.8, 0],
    ],
    tiger: [
      ['tiger', 0, 1, 0],
      ['paper', 0.03, 0.4, -7],
      ['clay3', 0.62, 0.7, -3],
    ],
    // ── himself
    heart: [
      ['heart', 0, 1, 0],
      ['heart', 0.2, 0.7, 0],
      ['heart', 0.85, 1.1, 0],
      ['heart', 1.05, 0.8, 0],
      ['hold', 0.05, 0.3, 0],
    ], // two beats, and warmth under them
    feet: [
      ['whoosh', 0, 0.7, -1],
      ['breath', 0, 0.3, 2],
      ['thudBig', 0.42, 1.5, -3],
      ['debris', 0.45, 0.5, -6, { len: 0.9 }],
    ], // the great leap: up, and down
    dash: [
      ['whoosh', 0, 0.9, -5],
      ['pop', 0.02, 0.6, -4],
      ['warMid', 0.02, 0.4, -2],
    ],
    brush: [
      ['whoosh', 0, 0.5, 0],
      ['thud', 0.05, 1, 0],
      ['whoosh', 0.26, 0.5, -2],
      ['thud', 0.31, 1, -2],
      ['whoosh', 0.54, 0.8, -8],
      ['thudBig', 0.68, 1.3, 0],
      ['clay3', 0.72, 0.5, -4],
    ], // three blows of the row, the third a great one
    ember: [
      ['crackle', 0, 0.35, -3],
      ['warMid2', 0.02, 0.5, 0],
      ['warMid2', 0.3, 0.6, 3],
      ['warMid2', 0.6, 0.75, 7],
      ['whoosh', 0.6, 0.7, -9],
    ], // one, two, three: higher each time, as in the fight
    magnet: [
      ['thud', 0, 0.9, -2],
      ['steel', 0.06, 0.45, -4, { pan: -0.6 }],
      ['steel', 0.13, 0.45, -4, { pan: 0 }],
      ['steel', 0.2, 0.5, -5, { pan: 0.6 }],
      ['whoosh', 0.08, 0.5, 3],
    ], // blades of jade, one after the other
  };
  const KIND = {
    ring: [['boom1', 0, 0.8, 0]],
    weapon: [
      ['warMid', 0, 0.8, 0],
      ['steel', 0.1, 0.4, 0],
    ],
    me: [['heart', 0, 1, 0]],
  };
  // … so that all are equally loud (measured)
  const EVEN = {
    burn: 1.4,
    ember: 1.25,
    frost: 1.5,
    blades: 1.3,
    dragon: 1.6,
    gong: 1.4,
    wheel: 1.5,
    kite: 1.5,
    tiger: 1.6,
    heart: 2.1,
    feet: 1.5,
    magnet: 1.7,
    eight: 1.2,
  };
  // drums and gongs keep to the key of the music
  const tuned = { warLow: 'D', warBig: 'B', warMid: 'M', gongMid: 'G' };
  function speak(key, t, v, first) {
    const all = VOICE[key] || KIND[typeof kindOf === 'function' && typeof UP === 'object' && UP[key] ? kindOf(key) : 'weapon'];
    if (!all) return;
    for (const [name, at, loud, up, o] of first ? all.slice(0, 1) : all) {
      const how = { t: t + at, v: v * loud * (EVEN[key] || 1), bus: first ? 'near' : 'front', imp: first ? 0.7 : 14, ...o };
      if (name === 'hold') {
        score.hold('strings', score.reg(48), { ...how, bus: 'front', att: 0.5, len: 1.5 });
        score.hold('hum', score.reg(48) + 7, { ...how, bus: 'front', att: 0.5, len: 1.5 });
      } else snd.hit(name, { ...how, up: up + (tuned[name] ? score.tuned[tuned[name]] : 0), len: first ? min(how.len || 9, 0.9) : how.len });
    }
  }
  let alone = 0; // until then only the new thing is heard
  function show(key, wait) {
    if (!snd.on || state !== 'play') return;
    const t = snd.now() + wait;
    alone = t + 1.6;
    snd.hush(0.18, wait + 1.7);
    snd.duck(0.22, 1.35, 0.35, t, 0.05);
    speak(key, t, 0.9, false);
  }
  on('chose', (k) => k && show(typeof k === 'string' ? k : k.key, 0.28));
  // a pair: both voices, and a gong that ties them together
  on('pair', (c) => {
    if (!Array.isArray(c) || !snd.on) return;
    const t = max(alone, snd.now() + 0.9);
    show(c[1], t - snd.now());
    speak(c[0], t + 0.5, 0.7, false);
    snd.hit('gongBig', { t: t + 0.95, v: 0.7, up: score.tuneTo(31) * 0.5, bus: 'front', imp: 14 });
  });
  // it does something: its first stroke, softly. How many have spoken lately makes each of them quieter
  let much = 0,
    any = 0;
  const last = {};
  on('acts', (o) => {
    const t = snd.now(),
      k = o && o.key;
    if (!k || !snd.on || state !== 'play' || t < alone || score.frozen) return;
    much *= exp(-(t - any) / 3);
    if (t - any < 0.09 || t - (last[k] ?? -9) < 1.1 + 0.5 * much) return;
    last[k] = any = t;
    speak(k, t + 0.005, 0.24 / (1 + 0.45 * much), true);
    much++;
  });
  on('reset', () => {
    alone = much = any = 0;
    for (const k in last) delete last[k];
  });
  Object.assign(battle.say, {
    // for the listening page and the weapon book: one thing alone
    thing: ({ key = 'rockets', v = 0.9 }) => speak(key, snd.now() + 0.02, v, false),
  });
  battle.things = Object.keys(VOICE);
})();
