// ───────── the score: what is played when. It follows the night: calm, swell, peak, breath.
// Every place has its own scale, drums and colours; one tune belongs to the whole game and is heard everywhere, each time in the scale of the place.
//
// Notes are steps of the scale of five (0 = the ground note, 5 = the octave). A phrase is two bars: [step, length in sixteenths, ornament]; step null = rest.
// Ornaments: g = a quick note from above, t = trill, f = falls at the end, s = slides in from below.
// Drums are strings, one letter per sixteenth: 1 to 9 loudness, a dot is silence, | parts the bars.
//
// THE GROWTH. How far the night has come sets the floor of the intensity, the fight of the moment lifts it above that. Seven steps, each brings something new:
//   0 a few drums and the flute · 1 zither and low plucked strings · 2 bows in eighths, men humming · 3 horns, gong, small drums · 4 bows in sixteenths, the
//   men shout, the tune in the horns · 5 a whole tone higher, a second row of great drums, full chords · 6 everybody plays the tune: the giant and the end.
// `size` is the orchestra of a place, 1 to 6: 2 high strings, 3 higher once more for the giant, 4 bells and a second horn line, 5 a high choir, 6 all doubled.
const TUNE = {
  P1: {
    n: [
      [0, 4],
      [3, 6],
      [4, 2],
      [3, 4],
      [2, 4],
      [1, 2],
      [2, 2],
      [0, 6],
      [null, 2],
    ],
    on: [0, 2],
  },
  P2: {
    n: [
      [0, 4],
      [3, 6],
      [4, 2],
      [5, 4],
      [4, 2],
      [5, 2],
      [3, 10],
      [null, 2],
    ],
    on: [0, 3],
  },
  P3: {
    n: [
      [6, 4],
      [5, 6],
      [4, 2],
      [5, 4],
      [4, 4],
      [3, 2],
      [2, 2],
      [3, 6],
      [null, 2],
    ],
    on: [1, 4],
  },
  P4: {
    n: [
      [3, 4],
      [2, 6],
      [1, 2],
      [2, 4],
      [0, 12],
      [null, 4],
    ],
    on: [2, 0],
  },
};
const REST = { R1: { n: null, on: [0, 0] }, R2: { n: null, on: [4, 3] } };
const DAWN = [0, 2, 3, 7, 10]; // when the night is over (sound/after.js): softer than every place, and still not merry
// B great drums, M middle, S high, R sticks on the rims, H shields, G gong
const SCORES = {
  // black ink: a march out of the ground
  pit: {
    root: 2,
    scale: [0, 3, 5, 7, 8],
    bpm: [92, 124],
    lead: 'strings',
    second: 'horn',
    own: 'men',
    O1: {
      n: [
        [0, 8],
        [0, 2],
        [1, 2],
        [2, 4],
        [0, 12],
        [null, 4],
      ],
      on: [0, 0],
    },
    O2: {
      n: [
        [0, 8],
        [0, 2],
        [1, 2],
        [3, 4],
        [4, 6],
        [3, 6],
        [null, 4],
      ],
      on: [0, 4],
    },
    drums: [
      { B: '9.......6.......|9.......6...5...', M: '................|............4.5.' },
      { B: '9.......7.......|9.....5.7...5...', M: '....5.......5...|....5.......5.6.', R: '..........3...3.' },
      { B: '9.....6.8.......|9.....6.8...7...', M: '....7..5....7.6.|....7..5..6.7.78', R: '..4...4...4...4.' },
      { B: '9..7..8...7.7...|9..7..8...7.7.8.', M: '....8..6..5.8.66|....8..6..6.8.88', S: '4.4.6.445.4.6.54', R: '..5...5...5...5.' },
      { B: '9..8..9.7.8.8.7.|9..8..9.7.8.9.99', M: '6.6.9.6.6.6.9.78|6.6.9.6.6.8.9.99', S: '5355635553556365', R: '..6...6...6...66' },
    ],
    pluck: ['0.......2.......', '0..2..1.0..2..1.', '0..2..1.0..2..1.'],
    bass: ['7...............', '8.......5.......', '8.....5.7.......', '8..6..7.6..6..5.', '8..6..7.6..6..5.'],
    size: 1,
    bows: ['0..0..0.0..0..0.', '0..00.0.0..00.1.', '0010010010010121'],
    push: '9..6..7.9..6..7.',
    air: 'airPit',
    room: 'roomPit',
  },
  // dark water: everything rolls and pulls
  river: {
    root: 7,
    scale: [0, 3, 5, 7, 10],
    bpm: [96, 126],
    lead: 'strings',
    second: 'horn',
    own: 'flute',
    O1: {
      n: [
        [7, 6],
        [6, 2],
        [5, 8],
        [4, 4],
        [5, 2],
        [6, 2],
        [5, 6],
        [null, 2],
      ],
      on: [2, 0],
    },
    O2: {
      n: [
        [7, 6],
        [8, 2],
        [7, 8],
        [6, 4],
        [5, 2],
        [4, 2],
        [5, 6],
        [null, 2],
      ],
      on: [4, 0],
    },
    drums: [
      { B: '9.....5...6.....', M: '................|..........4..5..' },
      { B: '9.....5...7.....', M: '...5..5.....5...|...5..5....5..56', R: '4.....4...4.....' },
      { B: '9.....6...7.....|9.....6...7...6.', M: '...6..6...6..6..|...6..6...6..678', R: '4..4..4...4..4..' },
      { B: '9..6..8.9..6..8.', M: '..6.6.6...6.6.67|..6.6.6...6.7.88', S: '5.445.445.445.45', R: '5..5..5.5..5..5.' },
      { B: '9..7..9.9..7..9.|9..7..9.9..7..99', M: '..7.7.7...7.7.78|..7.7.7...7.8.99', S: '5455545554555465', R: '6..6..6.6..6..66' },
    ],
    pluck: ['0...2...3...2...', '0.2.3.2.0.2.3.1.', '0.2.3.2.0.2.3.1.'],
    bass: ['7...............', '8.......5.......', '8.....5...6.....', '8..5..7.8..5..7.', '8..5..7.8..5..7.'],
    size: 2,
    bows: ['0...1...2...1...', '0.1.2.1.0.1.2.1.', '0121012101210121'],
    push: '9..6..7.8..6..7.',
    air: 'airRiver',
    room: 'roomRiver',
  },
  // fire in narrow streets: quick, close, sharp
  town: {
    root: 9,
    scale: [0, 1, 5, 7, 8],
    bpm: [104, 132],
    lead: 'horn',
    second: 'strings',
    own: 'fiddle',
    O1: {
      n: [
        [5, 4],
        [6, 2],
        [5, 2],
        [4, 4],
        [3, 4],
        [2, 4],
        [3, 2],
        [4, 2],
        [3, 6],
        [null, 2],
      ],
      on: [0, 3],
    },
    O2: {
      n: [
        [5, 4],
        [7, 4],
        [6, 2],
        [5, 2],
        [4, 4],
        [3, 4],
        [1, 4],
        [0, 6],
        [null, 2],
      ],
      on: [2, 0],
    },
    drums: [
      { B: '9.......7.......', R: '4...4...4...4.4.' },
      { B: '9.......7..6....', R: '5...5...5...5.5.', M: '......5.......5.' },
      { B: '9...8...9.77....|9...8...9.7.8.8.', M: '......6.......66|......6.....7.77', R: '6.4.6.4.6.4.6.44', H: '....4.......4...' },
      { B: '9.8.9.8.9.8899..|9.8.9.8.9.88.9.9', S: '5454545554545565', M: '......7.......7.', R: '6.55..6.6.55..6.', H: '....5.......5...' },
      { B: '9.8.9.889.8899.8|9.8.9.889.889999', S: '5465546555465566', M: '..7...7...7...77', R: '7.557.557.557.57', H: '....6.......6.6.' },
    ],
    pluck: ['0.......2...1...', '0.0.2.0.0.0.1.0.', '0.0.2.0.0.0.1.0.'],
    bass: ['7...............', '8.......6.......', '8...6...7.5.....', '8...6...7.557...', '8.5.6.5.7.557.5.'],
    size: 3,
    bows: ['0.0...0.0.0...1.', '0.00.00.0.00.01.', '0100100101001021'],
    push: '9..7..7.8..7.7..',
    air: 'airTown',
    room: 'roomTown',
  },
  // snow: one great drum far away, then an army comes out of the white
  wall: {
    root: 4,
    scale: [0, 2, 3, 7, 8],
    bpm: [92, 120],
    lead: 'strings',
    second: 'men',
    own: 'flute',
    O1: {
      n: [
        [null, 4],
        [5, 12],
        [4, 2],
        [3, 2],
        [3, 8],
        [null, 4],
      ],
      on: [0, 3],
    },
    O2: {
      n: [
        [null, 4],
        [7, 8],
        [6, 4],
        [5, 2],
        [4, 2],
        [3, 10],
        [null, 2],
      ],
      on: [2, 3],
    },
    drums: [
      { B: '9...............|9.......5.......' },
      { B: '9.......5.......', M: '............4...|............4.5.' },
      { B: '9.......6.......|9.......6..5....', M: '......5.....6...|......5.....6.66', R: '3...3...3...3.3.' },
      { B: '9.....6.8.......|9.....6.8...7...', M: '....7.......7.6.', S: '6.55.5.56.55.5.5', R: '4...4...4...4...' },
      { B: '9..7..8.9..7..8.|9..7..8.9..7..99', M: '....9..6....9.77', S: '6355635563556366', H: '....5.......5...' },
    ],
    pluck: ['0...............|3...............', '0.......3.......|2.......1.......', '0...3...2...1...'],
    bass: ['7...............', '8...............', '8.........5.....', '8.....5.7.......', '8..5..7.7..5..5.'],
    toll: true,
    size: 4,
    bows: ['0...0...0...0...', '0.0.0.0.0.0.0.1.', '0000100000001000'],
    push: '9...6...8...6...',
    air: 'airWall',
    room: 'roomWall',
  },
  // the sea: great drums in waves of three, men who pull a rope
  harbour: {
    root: 0,
    scale: [0, 1, 5, 7, 8],
    bpm: [92, 126],
    lead: 'horn',
    second: 'men',
    own: 'men',
    O1: {
      n: [
        [0, 6],
        [0, 3],
        [2, 3],
        [3, 4],
        [2, 6],
        [0, 6],
        [null, 4],
      ],
      on: [0, 0],
    },
    O2: {
      n: [
        [3, 6],
        [3, 3],
        [4, 3],
        [5, 4],
        [3, 6],
        [2, 6],
        [null, 4],
      ],
      on: [3, 2],
    },
    drums: [
      { B: '9.....6.....5...', M: '................|...........4..5.' },
      { B: '9.....6.........|9.....6.....5...', M: '...5..5..5..5.5.' },
      { B: '9..5..7..5..7.5.', M: '...6..6..6..6.67', R: '5.....5.....5...' },
      { B: '9.669.669.669.88|9.669.669.669.99', S: '..5...5...5...5.', M: '......6.....6...', R: '6..6..6..6..6.6.' },
      { B: '9.779.779.779.99|9.779.779.779999', M: '8..8..8..8..8.88', S: '5.655.565.655.66', H: '......6.....6...' },
    ],
    pluck: ['0.....2.........', '0..2..1..0..2.1.', '0..2..1..0..2.1.'],
    bass: ['7...............', '8.....5.........', '8.....6.....5...', '8..5..7..5..6.5.', '8..5..7..5..6.5.'],
    size: 5,
    bows: ['0.....0.....1...', '0.00.00.00.00.1.', '0110110110110121'],
    push: '9..6..8..6..8.6.',
    air: 'airHarbour',
    room: 'roomHarbour',
  },
  // gold on black: slow, huge, a tolling bell and a choir
  palace: {
    root: 2,
    scale: [0, 1, 4, 7, 8],
    bpm: [92, 132],
    lead: 'men',
    second: 'horn',
    own: 'men',
    O1: {
      n: [
        [5, 8],
        [6, 4],
        [4, 4],
        [3, 12],
        [null, 4],
      ],
      on: [0, 3],
    },
    O2: {
      n: [
        [5, 4],
        [7, 4],
        [6, 4],
        [4, 4],
        [5, 14],
        [null, 2],
      ],
      on: [2, 0],
    },
    drums: [
      { B: '9.......7.......', G: '4...............|................' },
      { B: '9.......8.......', M: '....5.......5...|....5.......5.66', G: '5...............|................' },
      { B: '9.......8.....66|9.......8...7.77', M: '....7.......7...', H: '........5.......', G: '6...............|................' },
      { B: '9...8.889...8.88', M: '..7...7...7...77', S: '5.555.555.555.55', H: '....5.......5...' },
      { B: '9.8.8.889.8.8.99', M: '7.7.9.7.7.7.9.99', S: '6455645564556466', H: '....7.......7.7.' },
    ],
    pluck: ['0.......1.......', '0...1...2...1...', '0...1...2...1...'],
    bass: ['8...............', '8.......6.......', '8.......7.....5.', '8...6.558...6.55', '8.6.6.558.6.6.77'],
    toll: true,
    size: 6,
    bows: ['0...0...0...1...', '0.0.1.0.0.0.2.1.', '0020010020010123'],
    push: '9...8...9...8...',
    air: 'airPalace',
    room: 'roomPalace',
  },
};
for (const k in SCORES) SCORES[k].id = k;

const score = (() => {
  const HITS = {
    // letter: [hard, soft, loudness, left/right does not matter: they are rows of players, how important]
    B: ['warBig', 'warBig2', 0.85, 5],
    M: ['warMid', 'warMid2', 0.62, 3],
    S: ['warHigh', 'warHigh2', 0.42, 1.8],
    R: ['warRim', 'warRim', 0.4, 1.2],
    H: ['shield', 'shield', 0.55, 2.5],
    G: ['gongMid', 'gongMid', 0.5, 3],
    D: ['warLow', 'warLow', 0.75, 6],
  };
  // the deepest row: a pulse that one feels rather than hears, from the first second on
  const PULSE = [
    '9.......7.......',
    '9.......7.......',
    '9...5...8...5...',
    '9...6...8...6...',
    '9...7...9...7...',
    '9...7...9...7.7.',
    '9...8...9...8.8.',
  ];
  const at16 = (s, n) => {
    const bars = s.split('|');
    return bars[(n >> 4) % bars.length][n & 15];
  };
  const loud16 = (s, n) => +at16(s, n) || 0,
    DRUMS = [0, 1, 2, 2, 3, 3, 4], // which drum pattern for which step of the growth
    HALF = {
      B: '9...............|9.........6.....',
      M: '........8.......|........8.....66',
      H: '........6.......',
      G: '7...............|................',
    },
    TOP = 6;
  let P = SCORES.pit,
    scale = P.scale,
    key = 0, // semitones above the ground note of the place: the music climbs late in the night
    mode = 'title', // title, play, win, loss
    level = 0,
    form = 0, // the sixteenth at which the present form began
    done = 0, // the next sixteenth to be played
    units = {}, // what is decided for every pair of bars
    mood = null,
    moodT = 0,
    breath = 0, // bars of rest after a great event
    full = 0, // for so many bars everybody has played without a rest
    resting = false,
    main = false, // the last giant of the night stands
    talk = false, // a scene is shown: sound/tale.js plays
    coming = null, // a great waking or a giant is announced: { from, at } in seconds of the music, giant
    surge = 0, // seconds for which everything stays one step fuller after a waking
    tide = 0, // the waves of the night (night/nights.js): below 0 it draws breath, above 0 it swells
    frozen = false; // nothing at all is played
  const now = { on: 0, n: 0, level: 0, layers: 0, colour: '' }; // the chord that sounds
  // the lowest note of the ground tone that is not under `lo`
  const reg = (lo) => lo + ((((P.root - lo) % 12) + 12) % 12) + key,
    note = (step, base) => base + 12 * floor(step / 5) + scale[((step % 5) + 5) % 5];
  // the chord on a step of the scale: its fifth, third … whatever the scale has and does not rub
  const chords = new Map();
  function chordOn(step) {
    const id = scale.join() + ':' + step;
    if (chords.has(id)) return chords.get(id);
    const b = scale[step % 5],
      c = [b];
    for (const q of [7, 3, 4, 10, 5, 9, 8, 2]) {
      const x = (b + q) % 12;
      if (c.length < 3 && scale.includes(x) && c.every((y) => ![1, 11].includes((((x - y) % 12) + 12) % 12))) c.push(x);
    }
    chords.set(id, c);
    return c;
  }
  // step k of the ladder made of the chord's notes, upwards from `lo`
  function ladder(k, lo, step = now.on) {
    const c = chordOn(step)
      .map((x) => lo + ((((P.root + key + x - lo) % 12) + 12) % 12))
      .sort((a, b) => a - b);
    return c[((k % 3) + 3) % 3] + 12 * floor(k / 3);
  }
  // tone k of the chord (0 its ground tone, 1 the fifth, 2 the third), not under `lo`
  const tone = (k, lo) => lo + ((((P.root + key + chordOn(now.on)[k] - lo) % 12) + 12) % 12);

  // ── instruments with a pitch: the nearest of the made notes, moved the rest of the way
  const zither = (m, o, long) => {
    const lo = long ? 50 : 38,
      hi = long ? 77 : 86,
      q = clamp(lo + 3 * Math.round((m - lo) / 3), lo, hi);
    return snd.hit((long ? 'zitherLong' : 'zither') + q, { up: m - q, bus: 'strings', pan: clamp((m - 62) / 40, -0.5, 0.5), imp: 1.5, ...o });
  };
  const bell = (m, o) => {
    const k = m < 68 ? 1 : m < 80 ? 2 : 3;
    return snd.hit('bell' + k, { up: m - 50 - 12 * k, bus: 'metal', pan: clamp((m - 70) / 30, -0.5, 0.5), imp: 2, ...o });
  };
  const bow = (m, o) => {
    const q = clamp(36 + 3 * Math.round((m - 36) / 3), 36, 72);
    return snd.hit('bow' + q, { up: m - q, bus: 'bows', imp: 1.8, ...o });
  };
  // long notes of a group: the nearest of its made pitches
  const HELD = {
    horn: [
      ['hornLow', 38],
      ['hornMid', 45],
      ['hornHigh', 52],
    ],
    strings: [
      ['stringsLow', 45],
      ['stringsMid', 55],
      ['stringsHigh', 67],
    ],
    hum: [['droneO', 50]],
    men: [['droneA', 50]],
  };
  const hold = (who, m, o) => {
    let b = HELD[who][0];
    for (const h of HELD[who]) if (abs(m - h[1]) < abs(m - b[1])) b = h;
    return snd.hit(b[0], { up: m - b[1], bus: who === 'horn' ? 'brass' : who === 'strings' ? 'bows' : 'men', imp: 4, ...o });
  };
  // drums are tuned to the ground note or its fifth, whichever is nearer to the drum's own
  const tuneTo = (m) => {
    let b = 99;
    for (const x of [0, 7]) {
      const d = ((((P.root + key + x - m) % 12) + 18) % 12) - 6;
      if (abs(d) < abs(b)) b = d;
    }
    return b;
  };
  const tuned = {};
  function retune() {
    for (const [k, m] of Object.entries({ D: 30, B: 35, M: 43, S: 52, G: 38 })) tuned[k] = tuneTo(m);
  }
  retune();

  // ── VERSES. Sixteen bars, about half a minute, have one colour, and the next verse has another one, so that nothing is the same for long:
  //   march  the tune, everybody walks            skins  drums and throats alone, with bars in which all stop at once
  //   bows   the bows drive, little drums         brass  half as fast: great strokes, long horns
  //   lone   one voice over the pulse, wherever the night itself draws breath
  //   alone  he has been beaten down three times: nothing is left but the drum
  //   open   the heart of a giant is open: no tune, the strings climb a step with every phrase, for there is little time
  // Every night shuffles them anew and gives the parts to other instruments. The main tune belongs to the march: that is why one is glad to hear it.
  const COLOUR = {
    march: { drums: 0, bows: 1, brass: 1, pads: 1 },
    skins: { drums: 1, bows: 0, brass: 0, pads: 0, stop: true },
    bows: { drums: -1, bows: 1.35, brass: 0, pads: 1 },
    brass: { drums: 0, half: true, bows: 0, brass: 1.5, pads: 0.7 },
    lone: { drums: -9, bows: 0, brass: 0, pads: 0 },
    open: { drums: 1, bows: 1.3, brass: 0, pads: 0 },
    alone: { drums: 0, half: true, bows: 0, brass: 0, pads: 0 },
    last: { drums: -2, half: true, bows: 1.2, brass: 0, pads: 0 },
  };
  // the Emperor's last fight (giants/toys.js): every toy has its colour and the music climbs with them; for the last part it falls back to where the night began
  const TOYS = ['', 'march', 'skins', 'bows', 'brass', 'last'],
    CLIMB = [3, 3, 4, 4, 5, 0];
  let act = 0;
  const FIRSTS = { pit: 'skins', river: 'bows', town: 'skins', wall: 'brass', harbour: 'skins', palace: 'brass' };
  let order = ['march', 'skins', 'bows', 'brass'],
    verse = 0,
    opening = null, // the colour that comes next whatever the order says: after a waking the march
    colour = 'march',
    since = 0, // when the colour that sounds now began
    other = 'skins',
    cast = { A: 'strings', B: 'horn', own: 'men' };
  function shuffle() {
    const first = FIRSTS[P.id] || 'march',
      rest = Object.keys(COLOUR).filter((c) => c !== first && !['lone', 'open', 'alone', 'last'].includes(c));
    for (let k = rest.length; k > 1;) {
      const j = floor(chance() * k--);
      [rest[k], rest[j]] = [rest[j], rest[k]];
    }
    order = [first, ...rest];
    const turned = chance() < 0.5;
    cast = { A: turned ? P.second : P.lead, B: turned ? P.lead : P.second, own: chance() < 0.4 ? (P.own === 'flute' ? 'fiddle' : 'flute') : P.own };
  }
  function paint(u, L) {
    if ((u & 7) === 0) {
      // in the great fight something wakes every half minute: a march that has gone on for so long makes room, or it is all one hears
      if (opening === 'march' && now.colour === 'march' && music.t - since > 28) opening = other = other === 'skins' ? 'brass' : 'skins';
      const all = act
        ? act === 5
          ? ['last']
          : [TOYS[act], 'march']
        : main
          ? ['march', order[0] === 'march' ? 'skins' : order[0], 'march', order[2] === 'march' ? 'brass' : order[2]]
          : order;
      colour = opening || all[verse % all.length];
      verse = opening ? max(1, all.indexOf(opening) + 1) : verse + 1;
      opening = null;
    }
    return tide < -0.22 && !main && surge <= 0 && u > 0 ? 'lone' : L < 2 ? 'dawn' : colour;
  }
  // ── who sings what in this pair of bars. 'O1+2' is the phrase O1, two steps of the scale higher
  function plan(u, L, c) {
    const k = u & 7,
      T = ['P1', 'P2', 'P3', 'P4'],
      rest = (n) => ({ ph: n % 2 ? 'R2' : 'R1', who: [] }),
      sing = (ph, ...who) => ({ ph, who: who.map((w) => (typeof w === 'string' ? [w, 0.75] : w)) }),
      { A, B, own } = cast;
    if (mode === 'title') {
      // the flute alone, shy: a bit of the tune, a long rest, the rest of it
      const ph = [null, 'P1', null, 'P2', null, null, 'P3', 'P4', null, null, 'O1', null, 'P1', 'P2', 'P3', 'P4'][u & 15];
      return ph ? sing(ph, [(u & 15) === 10 ? 'men' : 'flute', 0.62]) : rest(u >> 1);
    }
    if (c === 'lone') return u & 1 ? sing(u & 2 ? 'P4' : 'O2', [u & 4 ? 'fiddle' : 'flute', 0.6]) : rest(k >> 1);
    if (L === 0)
      return u === 0 || k === 3 || k === 7
        ? rest(k >> 1)
        : u < 3
          ? sing(T[u - 1], ['flute', 0.62])
          : k === 4 || k === 5
            ? sing(k === 4 ? 'O1' : 'O2', [own, 0.5])
            : k === 0
              ? sing('O1+2', [own, 0.5])
              : sing(k === 1 ? 'P3' : 'P4', ['flute', 0.6]);
    if (L === 1)
      return k < 2
        ? sing(k ? 'O2' : 'O1', [own, 0.7])
        : k === 4 || k === 5
          ? sing(k === 4 ? 'O1+2' : 'O2+1', [own === 'men' ? 'fiddle' : own, 0.7])
          : k === 7
            ? sing('P4', ['flute', 0.7])
            : rest(k);
    const v = 0.7 + 0.04 * L,
      full = L > 5 || (main && L > 4);
    if (c === 'skins') {
      const who = [['men', v + 0.05], ...(L > 4 ? [['horn', 0.7]] : [])];
      return k & 1 ? rest(k) : sing(['O1', 'O2', 'O1+1', 'O2'][k >> 1], ...who);
    }
    if (c === 'bows') {
      if (k === 7) return rest(1);
      const ph = ['O1', 'O2', 'O1+1', 'O2+1', 'O1+2', 'O2+2', 'P4'][k];
      return sing(
        ph,
        ...(k < 2 ? [['strings', v]] : k < 4 ? [['fiddle', v]] : [['strings', v], ['fiddle', 0.7], ...(L > 3 ? [['flute', 0.7]] : [])]),
      );
    }
    if (c === 'brass') return k & 1 ? rest(k >> 1) : sing(['O2', 'O1', 'P1', 'P4'][k >> 1], ['horn', v], ...(L > 3 ? [['men', v]] : []));
    if (c === 'alone') return rest(k);
    // no toy is left: a single high voice has the tune, and it breaks off before its end, every time
    if (c === 'last') return k % 4 === 3 ? rest(1) : sing(T[k % 4], ['flute', 0.85], ...(k > 3 ? [['fiddle', 0.6]] : []));
    if (c === 'open') return sing(['O1', 'O1+1', 'O1+2', 'O1+3'][k & 3], ['strings', v + 0.1], ['fiddle', v]);
    // the march
    const lead = full
        ? [
            ['horn', 0.85],
            ['men', 0.95],
            ['strings', 0.85],
            [k & 4 ? 'flute' : 'fiddle', 0.75],
          ]
        : L > 4
          ? [['horn', 0.8], 'strings', 'men']
          : L > 3
            ? [['horn', 0.7], B === 'horn' ? A : B]
            : L > 2
              ? [A, [B, 0.6]]
              : [A],
      after = full ? lead : L > 3 ? [['horn', 0.75], 'strings', 'flute'] : ['strings', own === 'men' ? 'fiddle' : own];
    if (k < 4) return { ...sing(T[k], ...lead), bells: full && P.size > 3 };
    if (k === 4) return rest(0);
    if (k === 5) return sing('O2', ['men', v + 0.05], ...(L > 4 ? [['horn', 0.6]] : []));
    return { ...sing(k === 6 ? 'P3' : 'P4', ...after), bells: full };
  }
  const higher = new Map();
  function phrase(id) {
    const [name, up] = id.split('+'),
      p = TUNE[name] || P[name] || REST[name] || REST.R1;
    if (!up) return p;
    const key = P.id + id;
    if (!higher.has(key)) higher.set(key, { n: p.n.map(([q, ...a]) => [q === null ? null : q + +up, ...a]), on: p.on.map((q) => q + +up) });
    return higher.get(key);
  }
  // where each voice sits: its lowest ground tone, its bus, left/right, loudness
  const SEAT = {
    flute: [60, 'lead', 0.35, 0.42],
    fiddle: [55, 'lead', -0.35, 0.85],
    men: [43, 'men', 0, 0.95],
    horn: [43, 'brass', 0, 0.27],
    strings: [55, 'bows', 0, 0.62],
  };
  function write(who, id, v, bpm) {
    const s = 15 / bpm,
      base = reg(SEAT[who][0]),
      notes = [];
    let at = 0;
    for (const [step, l, orn] of phrase(id).n) {
      if (step !== null) {
        const d = l * s * (l > 5 ? 0.94 : 1),
          m = note(step, base),
          o = { t: +(at * s).toFixed(4), d: +d.toFixed(4), m, v: v * (at % 16 === 0 ? 1 : 0.9) };
        if (orn === 'g' && (who === 'flute' || who === 'fiddle')) o.grace = note(step + 1, base) - m;

        if (!notes.length) o.say = id === 'O2' ? 'a' : 'o';
        notes.push(o);
      }
      at += l;
    }
    return [who, notes, +(32 * s + 0.35).toFixed(4)];
  }
  function decide(u, L, bpm) {
    const c = paint(u, L),
      p = plan(u, L, c),
      was = key;
    p.c = c;
    // late in the night the whole music goes up, always with the first bar after a silence; the phrase is worked out in the new key
    if (mode === 'play' && u === 0) key = act ? CLIMB[act] : max(key, main ? 3 : gone() > 0.55 ? 2 : 0);
    p.key = key;
    p.keys = phrase(p.ph).n ? p.who.map(([who, v]) => ({ who, id: snd.song(...write(who, p.ph, v, bpm)) })) : [];
    p.L = L;
    key = was;
    units[u] = p;
    delete units[u - 3];
    return p;
  }

  // ── one sixteenth. n counts from the start of the form, t is the time of the sound card
  let dice = 1;
  const chance = () => (dice = (dice * 16807) % 2147483647) / 2147483647; // its own dice, so that the score never changes the game
  function sixteenth(n, t) {
    const u = n >> 5,
      bar = n >> 4,
      q = n & 15,
      s = 15 / music.bpm,
      went = level;
    if (mode === 'win' || mode === 'loss') return evening.sixteenth(n, t); // sound/after.js
    if (q === 0) choose(bar);
    const p = units[u] || decide(u, level, music.bpm);
    if ((n & 31) === 0 && p.key !== key) {
      key = p.key;
      retune();
    }
    now.on = phrase(p.ph).on[bar & 1];
    now.n = n;
    const play = mode === 'play',
      // every verse draws breath once: two bars with half of the players, then all come back in
      c = COLOUR[mode === 'play' ? p.c : 'march'] || COLOUR.march,
      thin = mode === 'play' && level > 2 && p.c === 'march' && (u & 7) === 4 && (bar & 1) === 0,
      L = p.c === 'lone' ? min(1, level) : thin ? level - 2 : level,
      push = 0.74 + 0.26 * music.tension,
      last = bar % 8 === 7 || (thin && q > 7); // the end of a verse: a roll into the next one
    now.level = L;
    if (p.c !== now.colour) since = music.t;
    now.colour = p.c;
    if ((n & 31) === 0) {
      for (const { who, id } of p.keys) {
        // who sings has a place of his own in front of the held chords (bus tune), and the later the night, the louder
        const [, , pan, v] = SEAT[who];
        snd.sing(id, {
          t,
          v: v * (play ? [1.2, 1.15, 1.05, 1.1, 1.2, 1.3, 1.4][level] : 0.8),
          bus: 'tune',
          pan,
          imp: 9,
        });
      }
    }
    if ((n & 31) === 16) decide(u + 1, level, play ? music.next : music.bpm);
    let layers = p.keys.length;
    // ── drums
    if (play) {
      const D = c.half ? HALF : P.drums[clamp(DRUMS[L] + c.drums, 0, 4)],
        hush = c.stop && L > 1 && (bar & 3) === 3, // all stop at once: three strokes, a shout, silence
        fill = last && L > 1 && q > 7 && !hush;
      if (hush) stopTime(q, t, L);
      else strike('D', (loud16(PULSE[L], n) / 9) * push, t);
      for (const k in D) {
        let v = hush ? 0 : loud16(D[k], n) / 9;
        if (p.c === 'bows' && k === 'B') v *= 0.8;
        if (k === 'S' && (fill || L < 3)) v = 0;
        if (v) strike(k, v * push * (0.94 + 0.12 * chance()), t + 0.004 * chance());
        layers++;
      }
      if (fill) {
        strike(q % 3 === 2 ? 'M' : 'S', (0.35 + (q - 8) * 0.08) * push, t);
        if (L > 3) strike('B', (0.3 + (q - 8) * 0.07) * push, t);
      }
      // under pressure small drums run between the strokes, more and more of them: one does not stand still to this
      const hot = hush ? 0 : press();
      if (hot > 0.35 && !fill) {
        const v = q % 4 === 0 ? 0 : q % 2 === 0 ? 0.42 : hot > 0.6 ? 0.34 : 0;
        if (v)
          snd.hit(q % 4 === 3 ? 'warHigh2' : 'warRim', {
            t,
            v: v * (0.4 + 0.6 * hot),
            up: q % 4 === 3 ? 0 : -4,
            bus: 'drums',
            imp: 3,
            pan: q % 4 === 1 ? 0.3 : -0.3,
          });
      }
      // the second row of great drums answers the first
      if (L > 4 && p.c !== 'bows' && !hush) {
        const v = c.half ? 0 : loud16(P.push, n) / 9;
        if (v) {
          strike('B', v * 0.62 * push, t + 0.012);
          strike('M', v * 0.8 * push, t + 0.006);
        }
        if (q === 0) snd.hit('boom2', { t, v: 0.3, up: tuneTo(29), bus: 'drums', imp: 4 });
        layers++;
      }
      if (L > 2 && bar % (L > 5 ? 2 : 4) === 0 && q === 0) snd.hit('gongMid', { t, v: 0.3 + 0.05 * (L - 3), up: tuned.G, bus: 'metal', imp: 4 });
      if (L > 5 && bar % 8 === 0 && q === 0) snd.hit('gongBig', { t, v: 0.42, up: tuneTo(31) * 0.5, bus: 'metal', imp: 6 });
      // a roll swells before the great bar lines
      if (q === 0 && (bar % 8 === 7 || (L > 3 && bar % 4 === 3)) && L > 0)
        snd.hit('warRoll', { t: max(0, t + 16 * s - 2.2), v: 0.16 + 0.05 * L, bus: 'drums', imp: 5 });
      if (q === 0 && L > 2 && bar % 8 === 7) snd.hit('swell', { t: max(0, t + 16 * s - 2.2), v: 0.05 + 0.02 * L, bus: 'metal', imp: 4 });
    }
    // ── low plucked strings, only while it is still quiet enough to hear them
    if (play && (L < 3 || p.c === 'bows')) {
      const z = at16(P.pluck[min(L, 2)], n);
      if (z !== '.') zither(ladder(+z, 43 + key), { t: t + 0.006 * chance(), v: q % 4 ? 0.14 : 0.2 }, true);
      layers++;
    }
    if (play || mode === 'title') {
      const b = c.stop && L > 1 && (bar & 3) === 3 ? 0 : loud16(P.bass[c.half ? 1 : min(L, 4)], n);
      if (b) zither(tone(0, 33), { t, v: b * 0.045, imp: 2.5, len: L > 2 ? 0.7 : 0 });
      layers++;
    }
    if (P.toll && q === 0 && bar % (L > 3 ? 2 : 4) === 0) snd.hit('temple', { t, v: 0.3, up: tuneTo(50) - 12, bus: 'metal', imp: 4 });
    // ── bows: the motor of the night
    if (play && L > 1 && c.bows) {
      const x = at16(P.bows[L > 3 ? 2 : L - 2], n);
      if (x !== '.') {
        const hard = +at16(P.push, n) > 6 || q === 0,
          v = (hard ? 0.4 : 0.22) * (0.55 + 0.12 * L) * push * c.bows,
          m = tone(+x === 1 ? 1 : +x === 2 ? 2 : 0, 38);
        bow(m, { t: t + 0.003 * chance(), v, imp: hard ? 3 : 1.6 });
        if (L > 3) bow(m + 12, { t: t + 0.004, v: v * 0.7, imp: hard ? 2 : 1 });
        if (L > 4 && P.size > 1 && hard) bow(m + 24, { t: t + 0.005, v: v * 0.5, imp: 1.2 });
      }
      layers += L > 3 ? 2 : 1;
    }
    // ── the ground: humming, horns, held strings. They change with the chord.
    if (q === 0) {
      const long = (bars) => ({ t: max(0, t - 0.06), len: 16 * s * bars - 0.05 });
      if (!play || L < 2) {
        if (bar % 2 === 0) {
          hold('hum', tone(0, 38), { ...long(2), v: play ? 0.13 : 0.2, att: 0.6 });
          if (!play) hold('strings', tone(0, 26), { ...long(2), v: 0.16, att: 0.9 });
          if (play) hold('horn', tone(0, 33), { ...long(2), v: 0.07, att: 0.5 });
        }
      } else {
        hold(L > 3 ? 'men' : 'hum', tone(0, 43), { ...long(1), v: 0.09 + 0.012 * L, att: 0.4 });
        hold(L > 3 ? 'men' : 'hum', tone(1, 43), { ...long(1), v: 0.06 + 0.012 * L, att: 0.5 });
        if (L > 4 && c.pads) hold('men', tone(2, 50), { ...long(1), v: 0.04 + 0.01 * L, att: 0.4 });
        if (L > 4 && P.size > 4) hold('men', tone(0, 60), { ...long(1), v: 0.09, att: 0.5 });
        layers++;
      }
      if (play && L > 2) {
        const v = (0.09 + 0.022 * (L - 3)) * c.brass,
          w = (0.07 + 0.015 * (L - 3)) * c.pads,
          slow = c.half ? 0.7 : 0.08; // in the slow verse the horns swell through the whole bar
        if (c.brass) {
          hold('horn', tone(0, 33), { ...long(1), v: v * 1.1, att: slow });
          hold('horn', tone(1, 38), { ...long(1), v, att: slow });
          if (L > 4 || c.half) hold('horn', tone(2, 45), { ...long(1), v: v * 0.8, att: slow });
        }
        if (c.pads) {
          hold('strings', tone(0, 48), { ...long(1), v: w, att: 0.3 });
          hold('strings', tone(2, 52), { ...long(1), v: w * 0.9, att: 0.3 });
          if (L > 4 && P.size > 1) hold('strings', tone(1, 65), { ...long(1), v: 0.09, att: 0.4 });
        }
        layers += (c.brass ? 1 + (L > 4) : 0) + (c.pads ? 1 + (L > 4 && P.size > 1) : 0);
      }
    }
    // the horns push into the next bar
    if (play && L > 4 && q === 12 && P.size > 3 && c.brass)
      for (const k of [0, 1]) hold('horn', tone(k, 45), { t, len: 3.4 * s, v: 0.16, att: 0.03 });
    if (q === 0) {
      now.layers = layers;
      // one step up: a great stroke says so
      if (play && level > went && level > 1) {
        snd.hit('warSlam', { t, v: 0.75, up: tuned.B, bus: 'drums', imp: 8 });
        snd.hit('gongMid', { t, v: 0.45, up: tuned.G, bus: 'metal', imp: 7 });
      }
    }
  }
  // everybody together, and then nothing: that is louder than any roll
  function stopTime(q, t, L) {
    if (q === 0 || q === 3 || q === 6) {
      for (const k of 'DBM') strike(k, 0.85 + 0.15 * (q > 0), t);
      strike('H', 0.8, t);
      if (L > 3) for (const k of [0, 1]) hold('horn', tone(k, 33 + 5 * k), { t, len: 0.2, v: 0.16 + 0.02 * L, att: 0.02, imp: 5 });
    }
    if (q === 10) snd.hit('ha', { t: t - 0.02, v: 0.2 + 0.06 * L, up: reg(33) - 39, bus: 'men', imp: 6 });
    if (q > 12) strike('M', 0.4 + 0.12 * (q - 12), t);
  }
  // ── before thousands wake, and before a giant stands up: all voices step back, only one drum and the low bows go on, so that nobody thinks the music has
  // broken off; then the ranks begin to stamp, horns and drums grow, until the bar line
  function approach(t) {
    const s = 15 / music.bpm,
      left = Math.round((coming.at - beatTime(done)) / s), // sixteenths until it breaks loose
      all = max(1, Math.round((coming.at - coming.from) / s)),
      p = 1 - left / all,
      quiet = coming.giant ? 0.62 : 0.3;
    if (!coming.hum) {
      coming.hum = true;
      hold('hum', tone(0, 38), { t, v: 0.3, len: left * s, att: 0.3, imp: 9 });
      strike('D', 0.7, t);
    }
    if (p < quiet) {
      if (left % 4 === 0) strike('D', left % 8 ? 0.4 : 0.55, t);
      if (left % 2 === 0) bow(tone(0, 38), { t, v: 0.16, imp: 6 });
      return;
    }
    const x = (p - quiet) / (1 - quiet);
    if (!coming.horn) {
      coming.horn = true;
      const long = { t, len: left * s, att: left * s * 0.9, imp: 9 };
      hold('horn', reg(33), { ...long, v: 0.34 });
      hold('horn', reg(38) + (coming.giant ? 1 : 7), { ...long, v: 0.26 });
      hold('strings', reg(48), { ...long, v: 0.3 });
      hold('strings', reg(48) + (coming.giant ? 1 : 7), { ...long, v: 0.24 });
    }
    if (!coming.roll && left * s < 2.35) {
      coming.roll = true;
      snd.hit('warRoll', { t: max(t, t + left * s - 2.2), from: max(0, 2.2 - left * s), v: 0.75, bus: 'drums', imp: 9 });
      snd.hit('swell', { t: max(t, t + left * s - 2.2), from: max(0, 2.2 - left * s), v: 0.24, bus: 'metal', imp: 8 });
    }
    // the stamping: on every quarter, at the end on every eighth. (Where no army is meant, only the horns and the low bows grow)
    if (!coming.bare && left % (x > 0.66 ? 2 : 4) === 0) {
      const v = 0.35 + 0.6 * x,
        b = snd.bank.trampTight;
      if (b) snd.hit('trampTight', { t: max(snd.now(), t - b.lead), v, bus: 'crowd', imp: 8 });
      snd.hit('shield', { t, v: 0.3 * v, up: -2, bus: 'crowd', imp: 6 });
      strike('D', v * 0.9, t);
      if (!coming.giant && left % 8 === 0) snd.hit('hu', { t: max(snd.now(), t - 0.02), v: 0.2 + 0.4 * x, up: reg(33) - 36, bus: 'men', imp: 8 });
      if (!coming.giant && left % 8 === 4) snd.hit('ha', { t: max(snd.now(), t - 0.02), v: 0.2 + 0.4 * x, up: reg(33) - 39, bus: 'men', imp: 8 });
    }
    if (x > 0.3) bow(tone(0, 38) + (left & 1 ? 12 : 0), { t, v: 0.1 + 0.3 * x, imp: 4 });
  }
  // a new form begins with the bar line nearest to that moment: a new verse, sometimes a new key. Its first phrase is made ready now
  function renew(at, how) {
    form = max(done, beatAfter(at - 0.2, 16));
    units = {};
    opening = how;
    surge = max(surge, 1);
    decide(0, max(2, level + 1), music.next);
  }
  function announce(o, giant) {
    if (!snd.on || mode !== 'play') return;
    if (coming && music.t - coming.from < 3) return; // from two sides: the first one is announced, the second is heard when it breaks loose
    const wait = (o && o.wait) || 4;
    coming = { from: music.t, at: music.t + wait, giant, bare: o && o.bare };
    if (giant && o && o.main) main = true;
    renew(coming.at, giant && !main ? 'brass' : 'march');
    snd.leave(0.55); // slowly: the first drum of what follows is a third of a second away
    snd.hush(0.12, wait - 0.12, wait * (giant ? 0.6 : 0.3));
  }
  // what was announced does not come after all: the stamping and the horns break off at once, and the march is there
  function callOff() {
    if (!coming || coming.giant || !snd.on) return;
    coming = null;
    snd.leave(0.04);
    snd.hush(1, 0.05);
    renew(music.t + 0.25, 'march');
  }
  // everything stops for some seconds of real time, only a low hum stays; then it breaks loose
  function still(sec) {
    if (!snd.on || mode !== 'play') return;
    coming = { from: music.t, at: beatTime(beatAfter(music.t + sec, 16)), giant: true, hold: true };
    renew(coming.at, 'march');
    snd.leave(0.12);
  }
  // it breaks loose: everybody at once
  function loose(size, at = 0) {
    if (mode !== 'play') return;
    coming = null;
    breath = 0;
    resting = false;
    if (surge < 20) level = min(TOP, capOf() + 1, level + 1);
    surge = 26;
    heat = 1.4;
    if (!snd.on) return;
    const t = max(at, snd.now() + 0.005),
      v = clamp(0.75 + Math.log2(1 + size / 500) * 0.18, 0.8, 1.35);
    snd.burst(2.2, t);
    snd.hit('warSlam', { t, v, up: tuned.B, bus: 'drums', imp: 15 });
    snd.hit('warSlam', { t: t + 0.016, v, up: tuned.B, bus: 'far', imp: 15 });
    snd.hit('boom2', { t, v: 0.6 * v, up: tuneTo(29), bus: 'far', imp: 12 });
    snd.hit('braam', { t, v: 0.75 * v, up: tuneTo(38), bus: 'far', imp: 14 });
    snd.hit('ha', { t, v: 0.8 * v, up: reg(33) - 39, bus: 'far', imp: 14 });
    snd.hit('gongBig', { t, v: 0.55 * v, up: -2, bus: 'metal', imp: 12 });
  }
  function strike(k, v, t) {
    const [hard, soft, loud, imp] = HITS[k];
    if ((k === 'D' || k === 'B') && v > 0.45) snd.step(min(0.62, 0.7 * v), t);
    snd.hit(v > 0.6 ? hard : soft, {
      t,
      v: v * v * loud * (level > 3 ? 1.32 - 0.07 * level : 1.1),
      up: tuned[k] || 0,
      bus: k === 'G' ? 'metal' : 'drums',
      imp: imp * (0.5 + v),
    });
  }
  // ── how full it is: judged at every bar, one step up at a time, down slowly
  function choose(bar) {
    if (mode === 'title') level = 0;
    else {
      const x = music.tension * 7,
        cap = surge > 0 ? capOf() + 1 : tide < -0.12 && !beast ? max(0, capOf() - 1) : capOf(),
        want = min(TOP, cap, floor(x));
      // also the last fight draws breath: after about half a minute of everybody the last two bars of a verse belong to the drums and the men
      full = level >= TOP ? full + 1 : 0;
      if (full > 13 && bar % 8 === 6 && !coming) breath = 2;
      if (breath > 0) {
        if (!resting) level = max(0, level - 3);
        resting = true;
        breath--;
      } else if (resting) {
        resting = false; // everybody comes back at once
        level = want;
      } else if (want > level) level = min(want, level + (want - level > 2 ? 2 : 1));
      else if (x < level - 0.35 || level > cap) level--;
    }
    // each step is also louder and brighter: far away and dark at first, at the end right in front of the listener
    snd.grow(...(mode === 'play' ? GROW[level] : [0.8, 9000, 0.9, 0.8]));
  }
  // the highest step that is allowed: the last ones are kept for the end. What is always loud is loud no more
  const capOf = () => {
    const p = gone();
    const most = main || fixed !== null ? TOP : p < 0.12 ? 1 : p < 0.3 ? 2 : p < 0.55 ? 3 : 4;
    // a giant who stands and fights lifts it, and so does an enemy who has not been able to touch the hero for a long time
    return min(TOP, max(most + (hard ? 1 : 0), beast ? 4 : 0));
  };
  const GROW = [
    // music, highest sounds, battle, and how loud everything together is
    [0.8, 2800, 0.6, 0.56],
    [0.94, 3900, 0.68, 0.61],
    [1.07, 5500, 0.75, 0.66],
    [1.2, 8000, 0.8, 0.71],
    [1.36, 12000, 0.86, 0.79],
    [1.52, 15000, 0.94, 0.89],
    [1.7, 15500, 1, 1],
  ];
  // the pressure of the enemy: how long nobody has touched the hero (dir.press, 0 to 1), and the wave that runs up to him (dir.push). It pushes the music forward,
  // whatever the night has come to
  const press = () => (state === 'play' && typeof dir === 'object' && dir ? clamp(max(+dir.press || 0, 0.9 * (+dir.push || 0)), 0, 1) : 0);
  function tempo() {
    if (mode === 'title') return 76;
    if (mode === 'loss' || mode === 'win') return music.bpm;
    const [a, b] = P.bpm,
      w = a + (b - a) * clamp((music.tension - 0.1) / 0.8 + 0.3 * press(), 0, 1);
    return clamp(4 * Math.round(clamp(w, music.bpm - 8, music.bpm + 8) / 4), a, b);
  }

  // ── what the night feels like. A part of the game may say it better with emit('mood', 'swell')
  const MOOD = { calm: -0.12, swell: 0.08, peak: 0.2, breath: -0.2 },
    field = { near: 0, side: 0, fast: 0, sleepers: 0 }, // awake soldiers within 24 m, how far to one side they are, how fast they walk
    RISE = [
      // how far the night has come → the floor of the intensity
      [0, 0.05],
      [0.1, 0.17],
      [0.28, 0.32],
      [0.5, 0.46],
      [0.75, 0.6],
      [1, 0.66],
    ];
  let heat = 0,
    beast = false, // a giant is standing
    hard = false, // the pressure is high
    giantIn = 0,
    fixed = null; // for the listening page: the intensity is set by hand
  // 0 at the start of a night, 1 when its last giant stands up
  function gone() {
    if (typeof yardOn !== 'undefined' && yardOn) return 0; // the master's yard is quiet
    if (typeof dir === 'object' && dir.clock > 0) return min(1, dir.clock / 316);
    return min(1, run / (typeof BOSS_AT === 'number' ? BOSS_AT : 300));
  }
  // where in its waves the night is now: how many are wanted now, compared with the half minute before and after
  function wave() {
    const n = typeof dir === 'object' && dir.night,
      f = n && n.flow;
    if (!Array.isArray(f) || dir.clock <= 0) return 0;
    const at = (t) => {
      for (let k = 1; k < f.length; k++) if (t < f[k][0]) return lerp(f[k - 1][1], f[k][1], clamp((t - f[k - 1][0]) / (f[k][0] - f[k - 1][0]), 0, 1));
      return f[f.length - 1][1];
    };
    let sum = 0;
    for (let k = -4; k <= 4; k++) sum += at(max(0, dir.clock + k * 7)) / 9;
    return clamp(at(dir.clock) / sum - 1, -0.6, 0.6);
  }
  function floorOf(p) {
    for (let k = 1; k < RISE.length; k++)
      if (p <= RISE[k][0]) return lerp(RISE[k - 1][1], RISE[k][1], (p - RISE[k - 1][0]) / (RISE[k][0] - RISE[k - 1][0]));
    return RISE[RISE.length - 1][1];
  }
  function feel() {
    let n = 0,
      sx = 0,
      sv = 0,
      sl = 0;
    const by = max(1, nA >> 12);
    for (let i = ((tick / 12) % by) | 0; i < nA; i += by) {
      const x = px[i] - hero.x,
        z = pz[i] - hero.z;
      if (x * x + z * z > 576) continue;
      if (!st[i]) sl++;
      else {
        n++;
        sx += x;
        sv += abs(vx[i]) + abs(vz[i]);
      }
    }
    field.near = n * by;
    field.side = n ? sx / n / 24 : 0;
    field.fast = n ? sv / n : 0;
    field.sleepers = sl * by;
    heat *= 0.93;
    giantIn = max(0, giantIn - 0.2);
    const boss = main || !!events.boss,
      endless = typeof night === 'object' && night.kind === 'endless',
      base = endless && run > 300 ? 0.66 + 0.16 * sin(run / 38) : floorOf(gone()),
      weak = hero.alive ? clamp(0.6 - hero.hp / hero.max, 0, 0.5) : 0,
      crowd = field.near / (field.near + 150);
    tide += ((endless ? 0 : wave()) - tide) * 0.2;
    let w = base + 0.3 * tide + 0.12 * clamp(crowd - 0.35, -0.2, 0.6) + 0.06 * heat + 0.1 * weak + (giantIn > 0 ? 0.12 : 0) + 0.13 * press();
    if (surge > 0) {
      surge -= 0.2;
      w += 0.15;
    }
    beast = typeof giants === 'object' && giants.some((g) => g.alive && g.mode !== 'rise');
    hard = hard ? press() > 0.45 : press() > 0.7;
    if (beast) w = max(w, 0.74); // a fight with a giant is a fight, however early in the night
    if (boss) w = max(w, 0.93);
    if (mood && (moodT -= 0.2) > 0) w += MOOD[mood] || 0;
    if (state !== 'play') w = state === 'title' ? 0.05 : music.tension * 0.9;
    w = fixed ?? clamp(w, 0.03, 1);
    music.tension += (w - music.tension) * (fixed !== null ? 0.4 : w > music.tension ? 0.09 : 0.05);
  }
  function start(m) {
    mode = m;
    form = done = breath = full = heat = giantIn = key = surge = tide = verse = act = 0;
    beast = hard = false;
    main = resting = talk = frozen = false;
    opening = null;
    if (m === 'play') shuffle();
    coming = null;
    units = {};
    mood = null;
    level = 0;
    scale = P.scale;
    retune();
    music.tension = 0.05;
    music.next = m === 'title' ? 76 : P.bpm[0];
  }
  // the night is over, won or lost: what sounds now is written in sound/after.js. It begins `sec` seconds from now, with a beat, on the ground note of the place
  function after(m, sec) {
    mode = m;
    form = max(done, beatAfter(music.t + sec, 4));
    units = {};
    level = now.on = key = 0;
    coming = null;
    frozen = false;
    music.next = music.bpm;
    scale = m === 'win' ? DAWN : P.scale;
    retune();
  }
  on('reset', (title) => start(title ? 'title' : 'play'), -90);
  on('place', (p) => {
    snd.drop(P.air);
    P = SCORES[p.id] || SCORES[p.score] || SCORES.pit;
    scale = P.scale;
    retune();
    snd.room(P.room);
    if (snd.on) snd.set(snd.loop(P.air, 'air'), 0.3);
  });
  on('giant', (g) => g && g.main && (main = true));
  on('fall', () => after('loss', 2.4));
  on('win', () => after('win', 2.7));
  on('horde', (o) => announce(o, false));
  on('giantsoon', (o) => announce(o, true));
  on('hordebroken', callOff);
  on('hordewake', (o) => loose((o && o.n) || 1000));
  on('giantrise', () => coming && ((coming = null), (surge = 20)));
  on('mood', (m) => {
    mood = typeof m === 'string' ? m : m && m.name;
    moodT = 14;
    if (mood === 'breath') rest();
  });
  on('step', () => {
    if (tick % 12 === 0) feel();
  });
  on('beat', (b) => {
    if ((b.n & 31) === 12) music.next = tempo();
  });
  // a great event is over: for some bars the music holds its breath, then all come back in at once
  // the danger comes in waves (night/danger.js). Between two of them the music breathes with the army: a few drums and one voice; with the next wave all are back
  on('surge', (w) => {
    if (mode !== 'play' || !w) return;
    if (w.up) breath = 0;
    else {
      rest(clamp(Math.round((w.sec * music.bpm) / 240), 1, 5));
      music.tension *= 0.88;
    }
  });
  function rest(bars = 2) {
    if (!resting) breath = max(breath, bars);
  }
  return {
    get mode() {
      return mode;
    },
    get level() {
      return level;
    },
    get key() {
      return key;
    },
    get place() {
      return P.id;
    },
    // a new part of the evening begins `sec` seconds from now
    again(sec) {
      form = max(done, beatAfter(music.t + sec, 8));
      units = {};
    },
    // for tests: which phrase is sung now, and by whom
    singing() {
      const p = units[(done - 1 - form) >> 5];
      return p ? p.ph + ':' + p.who.map((w) => w[0]).join('+') : '';
    },
    field,
    now,
    reg,
    note: (step, lo) => note(step, reg(lo)),
    ladder,
    zither,
    bell,
    bow,
    hold,
    strike,
    tuned,
    tuneTo,
    rest,
    warm: (x) => (heat = min(1.4, heat + x)),
    giant: (sec) => (giantIn = sec),
    last: (v) => (main = v),
    joy: (v) => (scale = v ? DAWN : P.scale),
    fix: (v) => (fixed = v),
    // a scene is shown (true) or over (false): then the music of the night begins with the next bar
    tale(v) {
      talk = v;
      if (v) snd.grow(1.1, 4600, 0.9);
      if (!v) {
        if (mode === 'win' || mode === 'loss') return evening.quiet(); // sound/after.js
        form = ((done + 15) >> 4) << 4;
        units = {};
        // up to that bar line it can be more than two seconds: a stroke, and a roll that leads into the first bar
        if (mode === 'play' && snd.on && soundTied) {
          const t = snd.now() + 0.04,
            to = beatTime(form) - soundOff;
          if (to - t > 0.5) {
            snd.hit('warLow', { t, v: 0.7, up: tuned.D, bus: 'drums', imp: 12 });
            hold('hum', reg(33) + 12, { t, v: 0.2, att: 0.3, len: to - t, imp: 9 });
            snd.hit('warRoll', { t: max(t, to - 2.2), v: 0.42, from: max(0, 2.2 - (to - t)), bus: 'drums', imp: 12 });
          }
        }
      }
    },
    still,
    // the same for others: everything falls silent and grows until `wait` seconds are over. bare: without the stamping of the army
    announce: (o) => announce(o, true),
    // with the next bar begins a verse of this colour ('open' while a giant's heart is bare, then 'march')
    turn(how) {
      if (act === 5 && how === 'march') how = 'last';
      if (snd.on && mode === 'play' && !coming && !frozen && opening !== how) renew(music.t + 0.25, how);
    },
    // for so many seconds everything may be one step fuller
    surge: (sec) => (surge = max(surge, sec)),
    // nothing at all is played (true), or everybody comes in with the next bar (false)
    freeze(v) {
      if (frozen === v) return;
      frozen = v;
      coming = null;
      if (!v && mode === 'play') renew(music.t + 0.3, act === 5 ? 'last' : 'march');
    },
    // the n-th toy of the Emperor is built: its music comes in on a bar line, `least` seconds from now at the earliest. Says when (time of the sound card)
    toy(n, least = 1.2) {
      act = clamp(n, 0, 5);
      frozen = false;
      coming = null;
      if (snd.on && mode === 'play') renew(music.t + least + 0.2, TOYS[act] || 'march');
      return beatTime(form) - soundOff;
    },
    get frozen() {
      return frozen;
    },
    // for tests: the same night again
    seed(n) {
      dice = 1 + ((n * 7919) % 2147483000);
      shuffle();
    },
    get tide() {
      return tide;
    },
    phrase: (id) => snd.song(...write('men', id, 0.75, 92)),
    // for the listening page: one voice alone plays the whole tune
    solo(who) {
      let at = snd.now() + 0.6;
      for (const ph of ['P1', 'P2', 'P3', 'P4']) {
        const id = snd.song(...write(who, ph, 0.8, music.bpm)),
          t = at,
          go = (k) => snd.sing(id, { t, v: SEAT[who][3], bus: 'tune', imp: 99 }) || (k && setTimeout(() => go(k - 1), 80));
        go(40);
        at += 480 / music.bpm;
      }
    },
    // called often: writes the notes of the next third of a second: so long the page may stand still, and the music goes on
    ahead(look = 0.35) {
      if (!snd.on) return;
      const t = snd.now();
      if (talk) taleMusic.ahead(t + look);
      if (!soundTied) return;
      snd.set(snd.loop(P.air, 'air'), mode === 'title' ? 0.4 : max(0.06, 0.26 - 0.04 * level), 1);
      for (let guard = 0; guard < 64 && beatTime(done) - soundOff < t + look; ) {
        const at = beatTime(done) - soundOff,
          n = done - form;
        if (coming && beatTime(done) > coming.at + 1.5) coming = null; // it never came
        if (at > t - 0.06) guard++; // what is long over (the sound was off for a while) is only passed by
        if (at > t - 0.06 && !talk && !frozen) {
          if (coming && beatTime(done) < coming.at - 0.03) approach(max(t, at));
          else if (n >= 0) {
            if (coming && coming.hold) loose(3000, at);
            sixteenth(n, max(t, at));
          }
        }
        done++;
      }
    },
  };
})();
