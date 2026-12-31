// ───────── sound: the desk. Everything heard goes through here; the instruments are in sound/synth.js, the music in sound/score.js, the battle in sound/battle.js.
//   snd.play('bell', { x, v, r })   plays a sound by name (the names are in sound/battle.js); an unknown name is silent
//   snd.hit('drumBig', { … })       one note of an instrument, for the music
const snd = (() => {
  const real = typeof OfflineAudioContext !== 'undefined', // not in Node: there everything here is silent, only the clock runs
    KEEP = 0.5, // the music never falls below that within a fight
    MOST = 38, // so many notes sound at once; above that the least important one gives way
    RATE = 32000, // the speed of the whole desk. Nothing here is higher than 14 kHz, and everything costs a third less than at 48000
    MEMORY = 48e6, // bytes for sounds that are kept at a second pitch
    BED = ['lead', 'men', 'brass', 'bows'],
    FX = ['near', 'far', 'crowd', 'air', 'front'], // the battle; everything else is music
    WIDE = [-0.7, -0.35, 0, 0.35, 0.7];
  let wall = 15500,
    bright = 15500,
    loudness = 1,
    whole = 1;
  let ac = null,
    G = null, // the desk
    ahead = null, // for tests: the time of a pretended clock
    voices = [],
    loops = {},
    spoken = 0;
  const now = () => (ahead !== null ? ahead : ac ? ac.currentTime : 0);

  // ── the instruments come from a worker, the most needed first; until they are there, their notes are silent
  const bank = {},
    asked = new Set(),
    songs = new Map(); // finished phrases, so that a tune that comes again is not worked out again
  const moved = new Map(); // 'warBig|-2': the same sound at another pitch, the last used stay longest
  let movedSize = 0;
  let worker = null,
    kit = null,
    queue = [],
    busy = 0;
  // the order in which they are made: first what the first seconds of a night need
  const FIRST =
    'airPit warBig warLow warSlam boom1 clay1 clay2 clay3 thud thudBig snap gasp roomPit warMid gongMid tramp hu ha droneO zitherLong50 zitherLong53 whoosh hiss riser boom2 crack debris warBig2 warMid2 crowd breath whistle braam boom3 hornLow hornMid gongBig warRim trampTight shield pop warRoll thunder zither38 zither41 bow36 bow39 bow42 bow45 bow48 bow51 warHigh warHigh2 rattle roar hurt heart droneA hornHigh stringsLow stringsMid stringsHigh bow54 bow57 bow60 bow63 bow66 swell steel grind split dragon tiger suck crackle zitherLong56 zitherLong59 zitherLong62 zitherLong65 zither44 zither47 zither50 temple whistleLong bow69 bow72 brush drip paper straw snow gust glass rain gale surf flood crunch hundred'.split(
      ' ',
    );
  const toBuffer = (r) => {
    const b = new AudioBuffer({ length: r.ch[0].length, numberOfChannels: r.ch.length, sampleRate: r.sr });
    r.ch.forEach((c, k) => b.copyToChannel(c, k));
    b.loops = r.loop;
    b.lead = r.lead || 0;
    return b;
  };
  function arrived(m) {
    busy--;
    if (m.r) {
      if (m.name) bank[m.name] = toBuffer(m.r);
      else if (m.raw) keep(m.key, toBuffer(m.r));
      else songs.set(m.key, toBuffer(m.r));
    }
    if (m.name && G) wake(m.name);
    if (m.name === roomNext) room(roomNext);
    feed();
  }
  const size = (b) => b.length * b.numberOfChannels * 4;
  function keep(key, b) {
    moved.set(key, b);
    movedSize += size(b);
    for (const [k, o] of moved) {
      if (movedSize < MEMORY) break;
      moved.delete(k);
      asked.delete(k);
      movedSize -= size(o);
    }
  }
  // the sound at another pitch, or null while it is still being made (until then it is moved while it plays)
  function pitched(name, up) {
    const key = name + '|' + up;
    let b = moved.get(key);
    if (b) {
      moved.delete(key);
      moved.set(key, b);
      return b;
    }
    if (asked.has(key)) return null;
    asked.add(key);
    const o = bank[name],
      m = {
        key,
        up,
        raw: { sr: o.sampleRate, loop: o.loops, lead: o.lead, ch: Array.from({ length: o.numberOfChannels }, (_, c) => o.getChannelData(c)) },
      };
    if (ahead === null) {
      queue.push(m);
      feed();
      return null;
    }
    keep(key, (b = toBuffer(work(m).r)));
    return b;
  }
  function feed() {
    while (busy < 2 && queue.length) {
      const m = queue.shift();
      busy++;
      if (worker) worker.postMessage(m);
      else setTimeout(() => arrived(work(m)), 30);
    }
  }
  function work(m) {
    kit ||= synthKit();
    try {
      return { ...m, r: kit.move(m.raw || (m.name ? kit.make(m.name) : kit.sing(m.kind, m.notes, m.len)), RATE, m.up) };
    } catch (e) {
      return { ...m, r: null };
    }
  }
  function want(name, soon) {
    if (!real || asked.has(name)) return;
    asked.add(name);
    if (ahead !== null) bank[name] = toBuffer(work({ name }).r);
    else {
      queue[soon ? 'unshift' : 'push']({ name });
      feed();
    }
  }
  function load() {
    if (!real || worker || kit) return;
    try {
      worker = new Worker(
        URL.createObjectURL(
          new Blob([
            `'use strict';const kit=(${synthKit})();onmessage=(e)=>{const m=e.data;let r=null;try{r=kit.move(m.raw||(m.name?kit.make(m.name):kit.sing(m.kind,m.notes,m.len)),${RATE},m.up)}catch(x){}postMessage({name:m.name,key:m.key,raw:!!m.raw,r},r?r.ch.map((c)=>c.buffer):[])};`,
          ]),
        ),
      );
      worker.onmessage = (e) => arrived(e.data);
      worker.onerror = () => {
        worker = null; // then it is done here, one by one between the pictures
        const lost = [...asked].filter((n) => !bank[n]);
        for (const k of asked) if (k.includes('|') && !moved.has(k)) asked.delete(k);
        queue = lost
          .filter((n) => !n.includes('|'))
          .map((name) => ({ name }))
          .concat(queue.filter((m) => !m.name && !m.raw));
        busy = 0;
        feed();
      };
    } catch (e) {
      worker = null;
    }
    for (const n of FIRST) want(n);
  }

  // ── the desk: groups of instruments → room → loudness → a brake against peaks → a soft ceiling
  function desk(c) {
    const g = (v = 1) => {
        const n = c.createGain();
        n.gain.value = v;
        return n;
      },
      d = { bus: {} };
    d.top = g(1);
    d.brake = c.createDynamicsCompressor();
    d.brake.threshold.value = -11;
    d.brake.knee.value = 9;
    d.brake.ratio.value = 4;
    d.brake.attack.value = 0.012; // late enough that the stroke of a drum gets through, the ceiling behind it catches the rest
    d.brake.release.value = 0.12;
    d.trim = g(0.42); // the brake makes everything louder by itself: this takes it back
    d.ceiling = c.createWaveShaper();
    const n = 2049,
      curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1,
        a = abs(x);
      curve[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.26 * Math.tanh((a - 0.6) / 0.26));
    }
    d.ceiling.curve = curve;
    // less mud where every low instrument meets, more of the attack of skins and bows: that is what a small loudspeaker can show
    d.mud = c.createBiquadFilter();
    d.mud.type = 'peaking';
    d.mud.frequency.value = 145;
    d.mud.Q.value = 0.6;
    d.mud.gain.value = -6;
    d.edge = c.createBiquadFilter();
    d.edge.type = 'highshelf';
    d.edge.frequency.value = 1300;
    d.edge.gain.value = 7;
    d.top.connect(d.mud);
    d.mud.connect(d.edge);
    d.edge.connect(d.brake);
    d.brake.connect(d.trim);
    d.whole = g(1); // how loud the night is by now: behind the brake, so that quiet stays quiet
    d.trim.connect(d.whole);
    d.whole.connect(d.ceiling);
    d.out = g(1); // sound on or off: behind everything, so that no echo is left over
    d.ceiling.connect(d.out);
    d.out.connect(c.destination);
    // the room
    d.roomIn = g(1);
    d.room = c.createConvolver();
    d.room.normalize = false;
    d.roomOut = g(0.5);
    d.roomIn.connect(d.room);
    d.room.connect(d.roomOut);
    d.hollow = g(1); // the echo is silent too when the music holds its breath
    d.roomOut.connect(d.hollow);
    d.hollow.connect(d.top);
    // music: muffled when the hero is nearly dead or chooses, pressed down for a moment by a great blast
    const side = () => {
      const s = { in: g(1), vol: g(1), wet: g(1), wetVol: g(1) };
      s.in.connect(s.vol);
      s.wet.connect(s.wetVol);
      s.vol.connect(d.top);
      s.wetVol.connect(d.roomIn);
      return s;
    };
    d.music = side();
    d.fx = side();
    d.duck = g(1);
    d.bed = g(1); // everything that is held: it steps back for a moment under every heavy stroke
    d.bed.connect(d.duck);
    d.muffle = c.createBiquadFilter();
    d.muffle.type = 'lowpass';
    d.muffle.frequency.value = 15500;
    d.muffle.Q.value = 0.5;
    d.growth = g(1);
    d.duck.connect(d.muffle);
    d.muffle.connect(d.growth);
    // the music holds its breath before a heavy blow, and the crowd with it (snd.gap)
    d.gap = g(1);
    d.growth.connect(d.gap);
    d.gap.connect(d.music.in);
    d.lull = g(1);
    d.lull.connect(d.fx.in);
    // the battle behind a wall: the hero has lost his hat, or his ears ring
    d.wall = c.createBiquadFilter();
    d.wall.type = 'lowpass';
    d.wall.frequency.value = 15500;
    d.wall.Q.value = 0.5;
    d.fx.in.disconnect(d.fx.vol);
    d.fx.in.connect(d.wall);
    d.aside = g(1); // the rest of the battle steps aside for a blow (snd.aside)
    d.wall.connect(d.aside);
    d.aside.connect(d.fx.vol);
    const bus = (name, vol, wet, isMusic, stereo) => {
      const b = { in: g(vol), wet: g(wet) };
      b.in.connect(isMusic ? (BED.includes(name) ? d.bed : d.duck) : d.fx.in);
      b.in.connect(b.wet);
      b.wet.connect(isMusic ? d.music.wet : d.fx.wet);
      if (stereo)
        b.pans = WIDE.map((x) => {
          const p = c.createStereoPanner();
          p.pan.value = x;
          p.connect(b.in);
          return p;
        });
      d.bus[name] = b;
    };
    bus('drums', 1.15, 0.3, true, true);
    bus('strings', 0.62, 0.3, true, true);
    bus('metal', 0.5, 0.4, true, true);
    bus('lead', 0.62, 0.7, true, true);
    bus('tune', 0.85, 0.5, true, true); // whoever has the tune: the drums do not press it down
    bus('men', 0.8, 0.6, true, false);
    bus('brass', 0.8, 0.5, true, false);
    bus('bows', 0.75, 0.32, true, false);
    bus('near', 0.75, 0.24, false, true);
    bus('far', 0.8, 0.6, false, true);
    bus('crowd', 0.75, 0.3, false, false);
    bus('air', 0.5, 0, false, false);
    bus('front', 0.85, 0.35, false, true); // a thing that shows itself (sound/things.js): it does not step back with the battle
    d.bus.front.in.disconnect(d.fx.in);
    d.bus.front.in.connect(d.fx.vol);
    d.bus.crowd.in.disconnect(d.fx.in);
    d.bus.crowd.in.connect(d.lull);
    return d;
  }
  const vol = { music: 0.6, fx: 0.8 };
  function volumes() {
    if (typeof opt === 'function') {
      vol.music = clamp((+opt('music') || 0) / 100, 0, 1);
      vol.fx = clamp((+opt('sound') || 0) / 100, 0, 1);
      muted = !!opt('mute');
    }
    if (!G) return;
    const t = now(),
      m = muted ? 0 : pow2(vol.music) * 2.6,
      f = muted ? 0 : pow2(vol.fx) * 1.25;
    for (const [s, v] of [
      [G.music, m],
      [G.fx, f],
    ])
      for (const n of [s.vol, s.wetVol]) n.gain.setTargetAtTime(v, t, 0.03);
    G.out.gain.setTargetAtTime(muted ? 0 : 1, t, 0.015);
  }
  const pow2 = (x) => x * x;

  // something in the game went wrong and sends a number that is none: then one sound is in the wrong place, not the whole night silent
  const num = (x, other = 0) => (Number.isFinite(x) ? x : other);

  // ── one note
  function hit(name, o = {}) {
    if (!G) return null;
    if (!bank[name]) want(name, true);
    if (!bank[name]) return null;
    const up = Math.round(num(o.up) * 2) / 2,
      b = up && pitched(name, up);
    return b ? sound(b, { ...o, up: 0 }) : sound(bank[name], { ...o, up });
  }
  // a sound that is wide itself (nearly all are) and comes from one side: the whole of it moves over there. In the middle it stays as it is
  function seatOf(B, seat) {
    if (seat === 2) return B.in;
    B.seats ||= [];
    if (!B.seats[seat]) {
      const p = (B.seats[seat] = ac.createStereoPanner());
      p.channelCount = 2;
      p.channelCountMode = 'explicit';
      p.pan.value = WIDE[seat];
      p.connect(B.in);
    }
    return B.seats[seat];
  }
  function sound(b, { t = 0, v = 1, up = 0, pan = 0, bus = 'near', imp = 1, len = 0, att = 0, from = 0 }) {
    const T = now(),
      // exactly on a sample: between two samples the browser would have to work out every single value anew (eight times the cost)
      at = Math.ceil(max(T + 0.001, num(t)) * ac.sampleRate - 0.001) / ac.sampleRate,
      rate = up ? Math.pow(2, up / 12) : 1,
      weight = imp * (0.3 + v);
    if (!(v >= 0.004)) return null;
    pan = num(pan);
    if (b.numberOfChannels > 1) v *= 1 - 0.25 * min(0.7, abs(pan)); // two sides on one are louder
    // who has finished leaves; if too many are left, the least important one goes
    let w = 0,
      low = null;
    for (const q of voices) {
      if (q.end <= T) continue;
      voices[w++] = q;
      if (!low || q.weight < low.weight) low = q;
    }
    voices.length = w;
    if (w >= MOST) {
      if (low.weight >= weight) return null;
      low.g.gain.cancelScheduledValues(T);
      low.g.gain.setTargetAtTime(0, T, 0.012);
      low.s.stop(T + 0.07);
      voices.splice(voices.indexOf(low), 1);
    }
    const s = ac.createBufferSource(),
      g = ac.createGain(),
      B = G.bus[bus],
      dur = b.duration / rate;
    s.buffer = b;
    if (rate !== 1) s.playbackRate.value = rate;
    let end = at + dur;
    if (att) {
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(v, at + att);
    } else g.gain.value = v;
    if (len && (len < dur || b.loops)) {
      g.gain.setTargetAtTime(0, at + len, 0.07);
      end = at + len + 0.42;
    }
    s.connect(g);
    const seat = clamp(Math.round((pan + 0.7) / 0.35), 0, 4);
    g.connect(!B.pans ? B.in : b.numberOfChannels > 1 ? seatOf(B, seat) : B.pans[seat]);
    if (b.loops) {
      s.loop = true;
      end = at + (len || 3) + 0.42;
    }
    s.start(at, from);
    if (end < at + dur || b.loops) s.stop(end);
    spoken++;
    const me = { s, g, end, weight, t: at, music: !FX.includes(bus) };
    voices.push(me);
    return me;
  }
  // a sound without an end: made once, then only its loudness changes
  function loop(name, bus) {
    const l = (loops[name] ||= { name, bus, v: 0 });
    if (!l.s && G) wake(name);
    return l;
  }
  function wake(name) {
    const l = loops[name];
    if (!l || l.s) return;
    if (!bank[name]) want(name, true);
    if (!bank[name] || l.s) return;
    l.s = ac.createBufferSource();
    l.g = ac.createGain();
    l.s.buffer = bank[name];
    l.s.loop = true;
    l.g.gain.value = 0;
    l.s.connect(l.g);
    l.g.connect(G.bus[l.bus].in);
    l.s.start(0, 0);
    const v = l.v;
    l.v = -1;
    set(l, v, 0.3);
  }
  function set(l, v, soft = 0.2) {
    if (!Number.isFinite(v) || (l.s && abs(v - l.v) < 0.002)) return;
    l.v = v;
    if (!l.s) return;
    const t = now();
    l.g.gain.setTargetAtTime(v, t, soft);
  }
  function drop(name) {
    const l = loops[name];
    delete loops[name];
    if (!l || !l.s) return;
    const t = now();
    l.g.gain.setTargetAtTime(0, t, 0.5);
    l.s.stop(t + 3);
  }
  // a room must have exactly the speed of the sound card
  function sameRate(b) {
    if (b.sampleRate === ac.sampleRate) return b;
    const q = b.sampleRate / ac.sampleRate,
      n = floor(b.length / q) - 1,
      o = new AudioBuffer({ length: n, numberOfChannels: b.numberOfChannels, sampleRate: ac.sampleRate });
    for (let c = 0; c < b.numberOfChannels; c++) {
      const x = b.getChannelData(c),
        y = o.getChannelData(c);
      for (let i = 0; i < n; i++) {
        const k = i * q,
          j = floor(k);
        y[i] = (x[j] + (x[j + 1] - x[j]) * (k - j)) * sqrt(q);
      }
    }
    return o;
  }
  // Changing the room takes the browser some milliseconds: it is done when the place is set or as soon as the room is made, never within the fight
  let roomNow = '',
    roomNext = '';
  function room(name) {
    roomNext = name;
    if (!G || roomNow === name) return;
    if (!bank[name]) want(name, true);
    if (!bank[name]) return; // it comes in as soon as it has arrived
    G.room.buffer = sameRate(bank[name]);
    roomNow = name;
  }
  function open(c) {
    ac = c;
    G = desk(c);
    voices = [];
    loops = {};
    roomNow = '';
    if (roomNext) room(roomNext);
    volumes();
    G.fx.in.gain.value = loudness;
    G.whole.gain.value = whole;
    G.music.vol.gain.value = G.music.wetVol.gain.value = pow2(vol.music) * 2.6;
    G.fx.vol.gain.value = G.fx.wetVol.gain.value = pow2(vol.fx) * 1.25;
    G.out.gain.value = muted ? 0 : 1;
  }

  // the sound card is gone (headphones pulled out, the laptop slept) or the browser's sound has failed: a desk that has once failed stays silent, so a new one
  // Never one after the other without a rest: a sound card that fails at once would else get a new desk every half second for as long as the page is open.
  let renewed = 0, // so often in a row; a minute of sound without trouble makes it 0 again
    restTill = 0, // before that no new one is made, whoever asks
    waiting = null; // a desk's context, made before the first key
  function context() {
    const C = window.AudioContext || window.webkitAudioContext;
    try {
      // 'interactive' would be a hundredth of a second: on a busy computer the sound card then runs dry every now and then. Nobody hears the difference of 0.02 s
      return C && new C({ latencyHint: 0.03, sampleRate: RATE });
    } catch (e) {
      return new C(); // a browser that does not allow another speed than the sound card's
    }
  }
  const quietly = (p) => p?.catch?.(() => {}); // a desk that is closed or broken refuses; the next one is on its way
  function renew(c) {
    if (ac !== c) return;
    const rest = min(30000, 600 * 2 ** renewed++);
    restTill = performance.now() + rest;
    safely(() => quietly(c.close()));
    ac = G = null;
    voices = [];
    loops = {};
    emit('newcard'); // its clock begins at 0 again: whoever has kept a moment of the old one forgets it
    if (renewed < 6) setTimeout(() => !hushed() && me.start(), rest + 50); // after that only a key or a click asks again
  }
  const me = {
    get on() {
      return !!G && !muted && (ahead !== null || ac.state === 'running');
    },
    get ctx() {
      return ac;
    },
    get desk() {
      return G;
    },
    get living() {
      const t = now();
      return voices.reduce((n, q) => n + (q.end > t && q.t <= t + 0.05), 0);
    },
    get spoken() {
      return spoken;
    },
    bank,
    songs,
    get loops() {
      return loops;
    },
    now,
    want,
    hit,
    loop,
    set,
    drop,
    room,
    // seconds of the sound card, or null when nothing plays
    clock: () => (ahead !== null ? ahead : real && ac && ac.state === 'running' ? ac.currentTime : null),
    // a phrase sung or played in one breath: worked out ahead of time in the worker, then played as one sound
    song(kind, notes, len) {
      if (!real || !G) return null;
      const key = kind + len.toFixed(3) + JSON.stringify(notes);
      if (songs.has(key)) {
        const b = songs.get(key);
        songs.delete(key); // the last used stays longest
        songs.set(key, b);
        return key;
      }
      if (songs.size > 48) songs.delete(songs.keys().next().value);
      if (ahead !== null) songs.set(key, toBuffer(work({ kind, notes, len }).r));
      else if (!queue.some((m) => m.key === key)) {
        queue.unshift({ key, kind, notes, len });
        feed();
      }
      return key;
    },
    sing: (key, o) => (G && songs.has(key) ? sound(songs.get(key), o) : null),
    // the music that sounds now leaves, also what is already written for the next moment
    leave(soft = 0.05, all = false) {
      const T = now();
      for (const q of voices) {
        if (!(q.music || all) || q.end <= T) continue;
        const g = q.g.gain;
        g.cancelAndHoldAtTime ? g.cancelAndHoldAtTime(T) : g.cancelScheduledValues(T);
        g.setTargetAtTime(0, T, soft);
        q.end = min(q.end, T + soft * 7);
        q.s.stop(q.end);
      }
    },
    // presses the music down and lets it come back: depth 0 to 1. In a fight it always stays audible (KEEP): music that breaks off sounds like a computer that
    // cannot follow. Only what ends a night, or a moment of the story, may silence it (`all`)
    duck(depth, hold, back, t = now(), quick = 0.008, all = false) {
      if (!G) return;
      if (!all) depth = max(depth, KEEP);
      const g = G.duck.gain;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(depth, t, quick);
      g.setTargetAtTime(1, t + hold, back);
    },
    // a heavy stroke at the time t: what is held steps back, so that the drum stands in front
    step(depth, t) {
      if (!G) return;
      G.bed.gain.setTargetAtTime(1 - depth, max(0, t - 0.004), 0.006);
      G.bed.gain.setTargetAtTime(1, t + 0.07, 0.11);
    },
    // how bright the music may be: what the score wants and what the battle allows (nearly dead, choosing), the lower one counts
    muffle(hz, soft = 0.12) {
      wall = hz;
      if (G) G.muffle.frequency.setTargetAtTime(min(wall, bright), now(), soft);
    },
    // the battle as well: only what is on the bus 'front' stays clear
    veil(hz, soft = 0.12) {
      if (G) G.wall.frequency.setTargetAtTime(hz, now(), soft);
    },
    // for a blink there is nothing but the bus 'front': that is what makes a blow heavy, on every loudspeaker
    aside(depth, hold, back, t = now(), quick = 0.004) {
      if (!G) return;
      snd.duck(depth, hold, back, t, quick);
      const g = G.aside.gain;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(depth, t, quick);
      g.setTargetAtTime(1, t + hold, back);
    },
    // the music further away, with its echo
    dim(v, soft = 0.1) {
      if (G) for (const q of [G.music.in, G.music.wet]) q.gain.setTargetAtTime(v, now(), soft);
    },
    // hardly any crowd and a softer music from t on, for sec seconds. music: how much of it stays (0.015 = none)
    gap(t, sec, music = 0.75) {
      if (!G) return;
      const at = max(t, now());
      for (const [q, v] of [
        [G.gap.gain, music],
        [G.lull.gain, 0.12],
        [G.hollow.gain, 0.12],
      ]) {
        q.setTargetAtTime(v, at, 0.014);
        q.setTargetAtTime(1, max(at + 0.03, t + sec - 0.004), 0.005);
      }
    },
    // the whole battlefield holds its breath: the music steps back, nothing of the battle; whatever rings out ends, whatever was to begin stays away. Only what begins now on the bus 'front' is
    // heard, the hero's own hand above all. What runs on for long (a flame, a dragging brush) stays with whoever started it
    still(sec, t = now()) {
      if (!G) return;
      snd.gap(t, sec, 0.4);
      const g = G.aside.gain;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(0.03, t, 0.014);
      g.setTargetAtTime(1, t + sec - 0.004, 0.008);
      for (const q of voices) {
        if (q.music || q.t > t + sec - 0.02 || q.end <= t || q.end > t + 3) continue;
        const v = q.g.gain;
        v.cancelAndHoldAtTime ? v.cancelAndHoldAtTime(t) : v.cancelScheduledValues(t);
        v.setTargetAtTime(0, t, 0.02);
        q.end = min(q.end, t + 0.16);
        q.s.stop(q.end);
      }
    },
    // the growth of the night: loudness of the music, its brightness, loudness of the battle, and of everything together
    grow(music, hz, battle, all = 1) {
      if (!G) return;
      const t = now();
      if (all !== whole) G.whole.gain.setTargetAtTime((whole = all), t, 0.6);
      if (bright !== hz) G.muffle.frequency.setTargetAtTime(min(wall, (bright = hz)), t, 0.5);
      G.growth.gain.setTargetAtTime(music, t, 0.4);
      if (battle !== loudness) G.fx.in.gain.setTargetAtTime((loudness = battle), t, 0.6);
    },
    // the battle is far away for a moment: nearly silent for `still` seconds, then low until `sec` are over
    hush(v, sec, still = sec) {
      if (!G) return;
      const t = now(),
        g = G.fx.in.gain;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(loudness * v, t, 0.12);
      if (still < sec) g.setTargetAtTime(loudness * 0.6, t + still, 0.5);
      g.setTargetAtTime(loudness, t + sec, 0.05);
    },
    // real silence: nothing at all is heard any more, no echo, no wind, until it is opened again
    shut(v, soft = 0.05) {
      if (!G) return;
      const g = G.top.gain,
        t = now();
      g.cancelScheduledValues(t);
      g.setTargetAtTime(v ? 0 : 1, t, soft);
    },
    // … and very near for a moment: a great event is as heavy in the first minute as in the last
    burst(sec, t = now()) {
      if (!G) return;
      const g = G.fx.in.gain;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(1.25, t, 0.004);
      g.setTargetAtTime(loudness, t + sec, 0.5);
      const w = G.whole.gain;
      w.cancelScheduledValues(t);
      w.setTargetAtTime(1, t, 0.004);
      w.setTargetAtTime(whole, t + sec, 0.5);
    },
    // the instruments are made while one still looks at the title, in the worker, so that the first key finds them ready
    warm() {
      if (ahead === null && !muted) load();
    },
    // the browser needs 0.2 s to start its sound program, and everything stands still meanwhile: rather before the title (engine/clock.js) than at the first key
    early() {
      if (!real || muted || ac || ahead !== null) return;
      const c = (waiting = context());
      c?.addEventListener('error', () => {
        if (waiting !== c) return;
        waiting = null; // broken before anybody has heard it: the first key makes another
        quietly(c.close());
      });
    },
    start() {
      if (!real) return;
      load();
      if (ahead !== null) return;
      if (!ac) {
        if (performance.now() < restTill) return;
        const c = waiting || context();
        waiting = null;
        if (!c) return;
        open(c);
        c.addEventListener('error', () => renew(c));
        // sometimes nobody says a word: the desk is said to run, but its clock stands still. At most five times, for a PC without any sound
        let seen = -1,
          still = 0,
          well = 0;
        const watch = setInterval(() => {
          if (ac !== c) return clearInterval(watch);
          const t = c.currentTime;
          still = t === seen && c.state === 'running' && !document.hidden ? still + 1 : 0;
          well = t > seen && c.state === 'running' ? well + 1 : 0;
          if (well > 60) renewed = 0;
          seen = t;
          if (still > 3 && renewed < 5) renew(c);
        }, 1000);
      }
      if (ac.state === 'closed')
        renew(ac); // nobody but us closes one; if it happens all the same, it never opens again
      else if (ac.state !== 'running') quietly(ac.resume()); // also after a call on the phone ('interrupted') or when the sound output was pulled out
    },
    // sound on or off, from any place; it stays so until the next time
    mute() {
      setOpt('mute', !opt('mute'));
      emit('muted', !!opt('mute'));
    },
    volumes,
    hold(p) {
      if (ac && ahead === null) quietly(p ? ac.suspend() : ac.resume());
    },
    load,
    // for tests: everything is written onto a pretended tape instead of being played. See tools/listen.mjs
    tape(sec, sr = RATE) {
      ahead = 0;
      asked.clear();
      queue = [];
      open(new OfflineAudioContext(2, Math.ceil(sec * sr), sr));
      return { go: (t) => (ahead = t), done: () => ac.startRendering() };
    },
    play() {},
  };
  return me;
})();
// the pause is silent; only while one sets how loud it shall be one has to hear it
const hushed = () => state === 'pause' && !(typeof pages === 'object' && pages.at === 'settings');
if (typeof OfflineAudioContext !== 'undefined') setTimeout(() => snd.warm(), 700);
// a browser lets a page sound only after the first key or click
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => !hushed() && snd.start(), { capture: true });
document.addEventListener('visibilitychange', () => (document.hidden ? snd.hold(true) : !hushed() && snd.hold(false)));
on('setting', () => snd.volumes());
snd.volumes(); // whoever has switched the sound off finds it off
