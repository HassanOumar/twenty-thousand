// ───────── the sound of the last fight: the Emperor plays with all his toys (giants/toys.js, event `toy` { at, n, of, kind, x, z })
// Between two toys there is no music: the armour falls open, a small light stands there, and his tune comes, thinner every time: men and horns, men alone,
// a fiddle, one flute. It never has its last note, that one belongs to the ending. Small feet run, the soldiers climb together, and on a bar line the music is
// back, in the colour of the toy and higher than before (score.toy). When every lamp is out nothing is left but the feet and four notes.
const toySound = (() => {
  const live = () => snd.on && state !== 'title',
    side = (x) => clamp(((x ?? hero.x) - cam.x) / 30, -0.7, 0.7),
    // his tune as in the scenes (DARK in sound/tale.js): half steps above the ground note d, and how many sixteenths each note is long
    TUNE = [
      [0, 7],
      [7, 9],
      [8, 4],
      [7, 12],
    ],
    VOICES = [[], [['men', 38, 'men', 0.7], ['horn', 38, 'brass', 0.2]], [['men', 38, 'men', 0.55]], [['fiddle', 62, 'lead', 0.5]], [['flute', 74, 'lead', 0.3]], [['flute', 74, 'lead', 0.2]]]; // prettier-ignore
  const SIXTEENTH = 0.12; // faster than in the scenes: from the light to the next toy it is four seconds
  let part = -1, // the part that is on or comes next; -1: not in this fight
    calm = false, // between two toys
    feet = 0, // seconds until the next small step; 0: nobody runs
    foot = 0,
    sigh = 0, // seconds until its next breath
    hums = 0; // seconds until he hums in the dark
  const id = (who, base, slow) => {
    let t = 0;
    const l = TUNE.map(([m, d], k) => {
      const len = d * SIXTEENTH * slow,
        o = { t: +t.toFixed(4), d: +(len * 0.97).toFixed(4), m: base + m + higher(), v: 0.75 - 0.04 * k, say: k ? undefined : 'o' };
      t += len;
      return o;
    });
    return snd.song(who, l, +(t + 0.5).toFixed(4));
  };
  // the ground note of the hall is a d as well: the tune climbs with the music, and in the dark both are back where they began
  const higher = () => (part === 5 ? 0 : score.key);
  const slowly = () => (part === 5 ? 1.7 : 1 + 0.03 * part);
  // phrases are worked out ahead; one that is late comes in as soon as it is there
  function tune(t, tries = 14, mine = part) {
    for (const [who, base, bus, v] of VOICES[clamp(part, 1, 5)]) {
      const song = id(who, base, slowly()),
        go = (left) => mine === part && calm && !snd.sing(song, { t, v, bus, imp: 25 }) && left && setTimeout(() => go(left - 1), 60);
      go(tries);
    }
  }
  function rests() {
    calm = true;
    score.freeze(true);
    snd.leave(0.12);
    snd.hush(0.12, 90);
  }
  function over() {
    if (calm) snd.hush(1, 0.05);
    calm = false;
    part = -1;
    feet = hums = 0;
  }
  const AT = {
    // his heart is used up: the armour opens and falls off him, plate by plate, and there is a breath, a small one
    breaks(t, pan, n) {
      rests();
      part = n + 1;
      for (const [who, base] of VOICES[clamp(part, 1, 5)]) id(who, base, slowly());
      snd.hit('split', { t, v: 1.5, up: -5, pan, bus: 'front', imp: 18 });
      for (let k = 0, at = 0.14; k < 5; at += 0.24 - 0.03 * k, k++) {
        snd.hit('shield', { t: t + at, v: 1 - 0.12 * k, up: -6 + k, pan: pan + 0.2 * ((k % 3) - 1), bus: 'front', imp: 14 });
        snd.hit('clay' + (1 + (k % 3)), { t: t + at + 0.03, v: 0.8 - 0.1 * k, up: -4 + k, pan, bus: 'front', imp: 12 });
      }
      snd.hit('debris', { t: t + 0.3, v: 0.5, up: -5, pan, bus: 'front', imp: 12 });
      snd.hit('breath', { t: t + 1.15, v: 0.7, up: 3, pan, bus: 'front', imp: 14 });
    },
    // a small light stands there; his tune comes with `taletheme`. The last one has no word of that kind
    speaks(t, pan, n) {
      if (!calm) rests();
      part = n;
      feet = 0;
      if (n < 5) score.hold('strings', 74 + higher(), { t, v: 0.1, att: 0.6, len: 2.2, pan, imp: 12 });
    },
    // some of his health comes back to the hero: he draws one deep breath, and it swells and sinks with the light round him (2.6 s)
    breath(t) {
      snd.hit('breath', { t: t + 0.1, v: 0.8, up: score.ladder(0, 45) - 62, bus: 'front', imp: 13 });
      snd.hit('breath', { t: t + 1.5, v: 0.5, up: score.ladder(0, 45) - 65, bus: 'front', imp: 12 });
      for (const [k, m] of [0, 7, 12].entries())
        score.hold('strings', 50 + higher() + m, { t: t + 0.1 * k, v: 0.17, att: 1.2, len: 1.9, bus: 'front', imp: 12 });
    },
    runs() {
      feet = 0.01;
    },
    // every lamp of the hall goes out, from him outwards, and then there is nothing for a while
    dark(t) {
      snd.hush(0.01, 90);
      snd.hit('gust', { t, v: 0.45, up: -7, len: 2, att: 0.1, bus: 'front', imp: 14 });
      for (let k = 0; k < 9; k++)
        snd.hit('hiss', {
          t: t + 0.05 + 0.13 * k,
          v: 0.3 - 0.022 * k,
          up: -6 - k,
          len: 0.35,
          pan: (k % 2 ? 1 : -1) * 0.08 * k,
          bus: 'front',
          imp: 12,
        });
      snd.hit('warLow', { t: t + 1.3, v: 0.9, up: score.tuneTo(38) - 5, bus: 'front', imp: 14 });
      hums = 4.5;
    },
    // the soldiers climb over the light: feet, faster and higher, until the music comes in on a bar line and the toy stands
    builds(t, pan, n) {
      feet = hums = 0;
      calm = false;
      snd.leave(0.1); // whatever is left of the tune
      snd.hush(1, 0.05);
      const last = n === 5,
        up = last ? 0 : n,
        there = max(t + 0.9, score.toy(n, 1.3));
      for (let at = t, step = last ? 0.2 : 0.15, k = 0; at < there - 0.05; at += step, step = max(0.055, step * 0.92), k++) {
        const q = (at - t) / (there - t);
        snd.hit(k % 3 ? 'thud' : 'trampTight', { t: at, v: 0.35 + 0.65 * q, up: -5 + 7 * q + up, pan: pan * (1 - q), bus: 'near', imp: 10 });
        if (k % 2) snd.hit('clay' + (1 + (k % 3)), { t: at + 0.02, v: 0.25 + 0.4 * q, up: -5 + 6 * q, pan: pan * (1 - q), bus: 'near', imp: 8 });
      }
      snd.hit('grind', { t, v: last ? 0.3 : 0.6, up: -6 + up, att: there - t, len: there - t + 0.4, pan, bus: 'near', imp: 11 });
      snd.burst(last ? 1 : 1.6, there);
      snd.hit('warSlam', { t: there, v: last ? 0.7 : 1.1, up: score.tuned.B, bus: 'front', imp: 17 });
      if (last) return; // he sits there again, and there are not many left
      snd.hit('gongBig', { t: there, v: 0.6, up: -3, bus: 'metal', imp: 13 });
      snd.hit('braam', { t: there, v: 1 + 0.06 * n, up: score.tuneTo(38), bus: 'far', imp: 15 });
    },
    // it gets black and is wound back: everything is drawn in, up to the moment when it begins again
    again(t) {
      rests();
      feet = 0;
      snd.hit('swell', { t, v: 0.7, up: -5, from: 1, len: 1.2, att: 0.1, bus: 'front', imp: 16 });
      for (let k = 0, at = 0; k < 9; at += 0.17 - 0.012 * k, k++)
        snd.hit('warRim', { t: t + at, v: 0.2 + 0.05 * k, up: -6 + k, bus: 'front', imp: 12 });
    },
  };
  on('toy', (o) => {
    if (!o || !AT[o.at] || !live()) return;
    AT[o.at](snd.now() + 0.004, side(o.x), o.n | 0);
  });
  on('step', (dt) => {
    if (hums && (hums -= dt) <= 0) {
      hums = 0;
      if (calm && live()) tune(snd.now() + 0.05);
    }
    if (!feet || !live()) return;
    const p = typeof playthings === 'object' ? playthings : {};
    if (p.v === 0) {
      // it waits for whoever follows, in the dark: one hears it breathe, and on which side it stands
      if ((sigh -= dt) > 0) return;
      sigh = 2.3;
      const t = snd.now() + 0.01,
        far = clamp((p.x - hero.x) / 14, -0.9, 0.9);
      snd.hit('breath', { t, v: 1.1, up: 7, pan: far, bus: 'front', imp: 12 });
      snd.hit('breath', { t: t + 0.95, v: 0.8, up: 4, pan: far, bus: 'front', imp: 12 });
      snd.hit('heart', { t: t + 0.3, v: 0.5, up: 3, pan: far, bus: 'front', imp: 12 });
      return;
    }
    sigh = 0.5;
    if ((feet -= dt) > 0) return;
    feet = 0.15 + 0.02 * (foot & 1);
    foot++;
    const t = snd.now() + 0.002,
      pan = side(p.x),
      k = 1 / (1 + hypot((p.x ?? hero.x) - hero.x, (p.z ?? hero.z) - hero.z) / 22);
    // bare feet, small ones, on clay and wood
    snd.hit('thud', { t, v: (part === 5 ? 0.22 : 0.4) * k, up: 6 + (foot & 1), pan, bus: 'front', imp: 12 });
    snd.hit('straw', { t: t + 0.01, v: 0.1 * k, up: 3, len: 0.12, pan, bus: 'front', imp: 9 });
  });
  for (const e of ['reset', 'place', 'end', 'fall', 'win']) on(e, over);
  return { on: () => part > 0 && calm, tune };
})();
