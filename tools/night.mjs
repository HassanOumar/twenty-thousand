// What does a whole night sound like? No browser: the real game is played by the test player with the real sound code on a sound card made of numbers (card.mjs).
//   node tools/night.mjs <place> <out folder> [seconds=480] [seed=5] [--who=good] [--code=anything, run inside the game first]      plays the night, about as long as the night itself
//   node tools/night.mjs <place> <out folder> --again [seconds] [seed of the music]      the same night with the sound code as it is now, without the game: under a minute
// Writes <place>.wav, <place>.music.wav and <place>.fx.wav (the two halves before the brake), <place>.json { bars: what the score did in every bar, events, buses } and,
// when the night is really played, <place>.log.json: everything the sound code saw. The hero is kept alive.
import fs from 'node:fs';
import path from 'node:path';
import { load, rest as nextInLine } from './sim.mjs';
import { read, scripts } from './files.mjs';
import { brain } from './bots.mjs';
import { OfflineAudioContext, AudioBuffer, wav } from './card.mjs';
const again = process.argv.includes('--again'),
  [place = 'pit', out = '.', sec = again ? '9999' : '480', seed = '5'] = process.argv.slice(2).filter((a) => !a.startsWith('--')),
  code = process.argv.find((a) => a.startsWith('--code='))?.slice(7) || '',
  who = process.argv.find((a) => a.startsWith('--who='))?.slice(6), // a player of bots.mjs who also strikes, dashes and answers orders: good, person, beginner
  root = path.join(import.meta.dirname, '..'),
  file = (end) => path.join(out, place + end),
  t0 = Date.now();
// a long run lets the short ones of the others go first (tools/line.mjs)
let turnFrom = Date.now();
async function rest() {
  if (Date.now() - turnFrom < 20000) return;
  await nextInLine();
  turnFrom = Date.now();
}
// what is written down in every bar, the same for both ways
const watch = `
  const N = (window.NIGHT = { real: 0, bars: [], events: [], sum: {} }), hit1 = snd.hit, at = () => +N.real.toFixed(2);
  snd.hit = (n, o) => { const r = hit1(n, o); if (r) { const k = n.replace(/\\d+$/, ''); N.sum[k] = (N.sum[k] || 0) + 1; } return r; };
  on('beat', (b) => { if (b.n % 16 === 0) { N.bars.push({ t: at(), run: +run.toFixed(1), level: score.level, layers: score.now.layers, colour: score.now.colour || '', bpm: music.bpm, key: score.key, tension: +music.tension.toFixed(2), who: score.singing(), mode: score.mode, living: snd.living, near: score.field.near, notes: N.sum }); N.sum = {}; } });
  for (const e of ['begin', 'struck', 'thrown', 'through', 'hat', 'order', 'captain', 'panic', 'heart', 'phase', 'plate', 'blow', 'horde', 'hordewake', 'giantsoon', 'giantrise', 'giantfall', 'win', 'fall', 'tale', 'taletheme', 'taleend', 'chose', 'badge', 'tide', 'avalanche', 'lamps', 'reveal', 'pearl', 'mood', 'goaldone', 'statue', 'dam', 'fuse', 'mountain', 'greatwave', 'flagfull', 'flagfall'])
    on(e, (o) => N.events.push([at(), e, typeof o === 'string' ? o : e === 'struck' ? o.n + '/' + o.hits + '/' + o.broken : (o && (o.name || o.who || o.mood || o.n || o.kind || o.state || o.stage || o.at)) ?? '']));
  on('ringblast', (b) => b.kills > 100 && N.events.push([at(), 'ring', b.kills]));`;
const FIELDS = 'state kills slow lift run cont hp alive x clock near side fast sleepers blades rain wind tier'.split(' ');
let ev, real;
if (again) {
  const L = JSON.parse(fs.readFileSync(file('.log.json'), 'utf8')),
    names = ['OfflineAudioContext', 'AudioBuffer', 'addEventListener', 'document', 'setTimeout', 'setInterval', 'window', 'L'],
    stage = `let state = 'play', run = 0, tick = 0, slow = 1, muted = false, kills = 0, nA = 0, lift = 0, blades = [], events = {};
      const hero = { cont: 0, x: 0, z: 0, hp: 100, max: 100, alive: true }, cam = { x: 0 }, N0 = 30000, px = new Float32Array(N0), pz = new Float32Array(N0), vx = new Float32Array(N0), vz = new Float32Array(N0), st = new Uint8Array(N0),
      weather = { rain: 0, wind: 0 }, dir = { clock: 0, night: { flow: L.flow } }, night = { id: L.place, kind: 'night' }, mine = { music: 60, sound: 80 }, opt = (n) => mine[n], save = { get: (k, d) => d, set() {} };`,
    files = scripts().filter((f) => /^(engine\/(helpers|bus)\.js$|sound\/)/.test(f));
  ev = new Function(...names, stage + files.map((f) => read(f)).join('\n') + ';return (c) => eval(c);')(
    OfflineAudioContext,
    AudioBuffer,
    () => {},
    { addEventListener() {} },
    () => 0,
    () => 0,
    globalThis,
    L,
  );
  globalThis.window = globalThis;
  const R = L.steps.length / FIELDS.length,
    end = Math.min(+sec, L.real);
  ev(
    `window.tape = snd.tape(${end + 5}); emit('place', { id: L.place }); emit('reset', false); ${process.argv.filter((a) => !a.startsWith('--')).length > 5 ? `score.seed?.(${+seed});` : ''} ${code}; ${watch}
    let ie = 0, ic = 0; const rings = {}, S = L.steps, W = ${FIELDS.length};
    window.PLAY = (k) => { const q = k * W; snd.ctx.currentTime = N.real; tape.go(N.real + 1e-6);
      for (; ie < L.events.length && L.events[ie][0] <= k; ie++) { const [, e, o] = L.events[ie]; if (e === 'reset' || e === 'place') continue;
        if (o && o.id_) { const b = (rings[o.id_] ||= { poly: [], ...o, up: -1, t: 0 }); if (e === 'ring') { const d = b.dur; emit(e, b); b.dur = d; } else { Object.assign(b, o); emit(e, b); } } else emit(e, o); }
      for (; ic < L.calls.length && L.calls[ic][0] <= k; ic++) { const [, f, a] = L.calls[ic]; snd[f]?.(...a); }
      state = ['title', 'play', 'won', 'lost', 'pause', 'other'][S[q]]; kills = S[q + 1]; slow = S[q + 2]; lift = S[q + 3]; run = S[q + 4]; hero.cont = S[q + 5]; hero.hp = S[q + 6] * 100; hero.alive = !!S[q + 7]; hero.x = cam.x = S[q + 8]; dir.clock = S[q + 9]; blades.length = S[q + 14]; weather.rain = S[q + 15]; weather.wind = S[q + 16];
      tick++; if (tick % 12 === 0) { const n = S[q + 10], m = S[q + 13]; nA = Math.min(N0, n + m); st.fill(1, 0, n); st.fill(0, n, nA); px.fill(hero.x + S[q + 11] * 24, 0, nA); vx.fill(S[q + 12], 0, nA); }
      for (const id in rings) { const b = rings[id]; b.t += 1 / 60; if (b.up < 0 && b.t >= b.dur) b.up = 0; if (b.t > 4) delete rings[id]; }
      emit('step', 1 / 60); if (k % 3 === 0) score.ahead(); N.real += 1 / 60 / Math.max(0.05, S[q + 2]); };`.replace(/^/, '(() => {') + '})()',
  );
  for (let k = 0; k < R && ev('window.NIGHT.real') < end; k += 600) {
    ev(`for (let k = ${k}; k < ${Math.min(R, k + 600)} && window.NIGHT.real < ${end}; k++) window.PLAY(k);`);
    await rest();
  }
  real = Math.min(end, ev('window.NIGHT.real'));
} else {
  const g = load({ seed: +seed, extra: { OfflineAudioContext, AudioBuffer } });
  ev = g.ev;
  ev(`night.id = '${place}'; begin(); window.tape = snd.tape(${+sec + 5});`);
  ev(`(() => { ${watch}
    const L = (window.LOG = { place: '${place}', flow: dir.night.flow, steps: [], events: [], calls: [] }), card = snd.ctx, num = (o) => { if (!o || typeof o !== 'object') return o; const r = {}; for (const k in o) if (['number', 'string', 'boolean'].includes(typeof o[k])) r[k] = o[k]; if (o.main !== undefined) r.main = !!o.main; return r; };
    let k = 0, ids = 0; const known = new Map(), SKIP = /^(step|beat|draw.*|hud|picture|light|frame)$/;
    // everything the sound code hears of, written down
    for (const e in ears) if (!SKIP.test(e)) on(e, (o) => { const r = num(o); if (e === 'ring' || e === 'ringblast') { if (!known.has(o)) known.set(o, ++ids); r.id_ = known.get(o); } L.events.push([k, e, r]); }, 90);
    for (const f of ['play', 'boom', 'whistle', 'zap', 'gong', 'pick', 'dash', 'ready', 'hurt', 'level', 'choose', 'turn', 'tick']) { const f1 = snd[f]; snd[f] = (...a) => { L.calls.push([k, f, a.map(num)]); return f1(...a); }; }
    TT.bot(${!who}); emit('place', place); ${code}
    const P = ${who ? brain.replaceAll('WHO', `'${who}'`).replace('AS)', '{})') : 'null'};
    let over = 0; const STATES = ['title', 'play', 'won', 'lost', 'pause'], r3 = (x) => +(+x || 0).toFixed(3);
    window.PLAY = (until) => { while (N.real < until) { card.currentTime = N.real; window.tape.go(N.real + 1e-6); if (hero.alive && hero.hp < hero.max * 0.25) hero.hp = hero.max; if (P && state === 'play') P.act(); step(1 / 60);
      const s = STATES.indexOf(state), f = score.field, w = typeof weather === 'object' ? weather : {};
      L.steps.push(s < 0 ? 5 : s, kills, r3(slow), r3(lift), r3(run), r3(hero.cont), r3(hero.hp / hero.max), +hero.alive, r3(hero.x), r3(dir.clock), f.near, r3(f.side), r3(f.fast), f.sleepers, blades.length, r3(w.rain), r3(w.wind), 0);
      if (k++ % 3 === 0) score.ahead(); N.real += 1 / 60 / max(0.05, slow); if (state !== 'play' && (over += 1 / 60) > 45) return false; } return true; };
  })()`);
  for (let t = 5; t <= +sec; t += 5) {
    if (!ev(`window.PLAY(${t})`)) break;
    if (t % 60 === 0) console.log(`${t} s played after ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    await rest();
  }
  real = Math.min(+sec, ev('window.NIGHT.real'));
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(file('.log.json'), JSON.stringify({ ...ev('window.LOG'), real }));
}
const N = ev('window.NIGHT'),
  t1 = Date.now(),
  card = OfflineAudioContext.last,
  desk = ev('snd.desk');
for (const [k, n] of [
  ['music', desk.music.vol],
  ['fx', desk.fx.vol],
])
  n.probe = { name: k, tape: new Float32Array(Math.ceil(real * card.sampleRate)) };
for (const k in desk.bus) desk.bus[k].in.meter = [];
const ch = await card.render(real, rest);
fs.writeFileSync(file('.wav'), wav(ch, card.sampleRate));
for (const n of [desk.music.vol, desk.fx.vol]) fs.writeFileSync(file(`.${n.probe.name}.wav`), wav([n.probe.tape], card.sampleRate, 0.25)); // a quarter as loud, so that nothing is cut off
fs.writeFileSync(
  file('.json'),
  JSON.stringify({
    place,
    bars: N.bars,
    events: N.events,
    buses: Object.fromEntries(Object.keys(desk.bus).map((k) => [k, desk.bus[k].in.meter.map((x) => +x.toPrecision(3))])),
  }),
);
console.log(
  `${place}: ${ev('state')} after ${real.toFixed(0)} s, run ${ev('run').toFixed(0)}, broken ${ev('kills')}, notes ${ev('snd.spoken')}; played in ${((t1 - t0) / 1000).toFixed(0)} s, written in ${((Date.now() - t1) / 1000).toFixed(0)} s`,
);
