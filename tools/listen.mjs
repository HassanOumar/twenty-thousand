// node tools/listen.mjs [out]   Builds tools/listen.html: a page to hear every instrument, every place and every event of the sound, without the game.
// It uses the real files src/8*.js; the game around them is replaced by the few lines in `stage`. Open the page with a double click.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { read as src, scripts } from './files.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)),
  sound = scripts().filter((f) => /^sound\//.test(f));
const stage = `
// the empty stage: only what the sound asks for
let state = 'play', run = 100, tick = 0, slow = 1, stop = 0, muted = false, kills = 0, nA = 0, lift = 0, blades = [], events = {};
const hero = { cont: 0, x: 0, z: 0, hp: 100, max: 100, alive: true }, cam = { x: 0 }, N = 400,
  px = new Float32Array(N), pz = px, vx = new Float32Array(N), vz = vx, st = new Uint8Array(N).fill(1), mine = { music: 60, sound: 80 }, opt = (n) => mine[n], dir = { press: 0, push: 0 };`;
const page = `
const scene = { near: 0, place: 'pit', rings: [], order: [] };
function scenery() { nA = Math.min(N, Math.round(scene.near / 4)); scene.by = 4; vx.fill(2); }
function step(dt) { tick++; if (scene.wake && (scene.wake -= dt) <= 0) { scene.wake = 0; emit('hordewake', { n: 3000 }); } if (state !== 'title') run += dt;
  for (let k = scene.rings.length; k--; ) { const b = scene.rings[k]; b.t += dt; if (b.up < 0) { if (b.t >= b.dur) { b.up = 0; b.hold = b.n > 400 ? 0.18 : b.n > 100 ? 0.115 : b.n > 25 ? 0.08 : 0.045; emit('crack', b); } } else { const was = b.up; b.up += dt; if (was < 0.12 && b.up >= 0.12) { stop = b.hold; emit('break', b); stop = 0; } if (b.up > 0.4 + b.hold) { scene.rings.splice(k, 1); kills += b.n; b.kills = b.n; emit('ringblast', b); } } }
  for (const w of fest.rows) if (w.st === 1) { w.lo = Math.max(0, w.lo - 15 * dt); w.hi = Math.min(w.len, w.hi + 15 * dt); if (w.lo <= 0 && w.hi >= w.len) { w.st = 2; if (!fest.rows.some((q) => q.st === 1)) { emit('crackers', { at: 'done', x: hero.x, z: 5, rows: fest.rows.length, kills: 300 }); fest.on = false; } } }
  emit('step', dt); if (grow.t >= 0) growth(dt); }
// the second faces: fog on the river, crackers in the town
const FEST = { speed: 15, half: 1.9 }, fest = { on: false, rows: [] }, festOn = () => fest.on, drills = [], fogOn = () => fog.on,
  fog = { on: false, thick: 1, lamps: [1, 2, 3, 4, 5, 6].map((k) => ({ x: 60 * k, z: 0, on: 0 })), clear: () => (fog.on ? 0 : 1) };
const wlIce = () => hero.x + 6;
const fogTest = (on) => { fog.on = on; fogTest.left = 6; drills.length = 0; if (on) for (const [x, z] of [[-14, -14], [18, 10], [6, 30]]) drills.push({ kind: 'step', x, z, n: 60, v: 2 }); };
fogTest.left = 6;
const rowTest = (n) => { fest.on = true; fest.rows = []; for (let k = 0; k < n; k++) fest.rows.push({ x0: hero.x - 12 + 3 * k, z0: 5 + k, c: 1, e: 0, len: 16, lo: 8, hi: 8, st: 1, done: new Set() }); emit('crackers', { at: 'lit', x: hero.x, z: 5, rows: 1 }); };
// a whole night in one minute: the floor of the intensity rises as it does in six minutes of play
const grow = { t: -1, at: [[0, 0.06], [7, 0.2], [15, 0.34], [23, 0.48], [31, 0.62], [38, 0.76], [47, 0.96], [60, 0.96]] };
function growth(dt) { const was = grow.t; grow.t += dt; let v = 0.06; for (const [t, x] of grow.at) if (grow.t >= t) v = x; score.fix(v); scene.near = 40 + grow.t * 9; scenery(); const at = (t) => was < t && grow.t >= t;
  if (at(36.5)) score.rest(1); if (at(24)) emit('horde', { wait: beatIn(4, 16), n: 2000 }); if (at(28.4)) emit('hordewake', { n: 2000 }); if (at(39.5)) emit('giantsoon', { wait: beatIn(3.2, 16) }); if (at(43)) emit('giantrise', {}); if (at(47)) score.last(true); if (at(66)) { grow.t = -1; state = 'won'; emit('win'); } }
const go = (id, title) => { scene.place = id; state = title ? 'title' : 'play'; hero.alive = true; hero.hp = 100; emit('place', { id }); emit('reset', title); };
const ring = (n, ember = 0) => { const b = { n, ember, dur: 0.2 + 0.03 * Math.log2(n), t: 0, up: -1, cx: 0, cz: 0, great: n > 350, kills: 0, poly: [] }; scene.rings.push(b); emit('ring', b); };
`;
const ui = `
const places = [['pit', 'The Pit'], ['river', 'The Silver River'], ['town', 'The Paper Town'], ['wall', 'The Wall in the Snow'], ['harbour', 'The Harbour'], ['palace', 'The Hall of Pearls']];
const q = (s) => document.querySelector(s), add = (to, text, f, c = '') => { const b = document.createElement('button'); b.textContent = text; b.className = c; b.onclick = () => { snd.start(); f(b); }; q(to).append(b); return b; };
let on1 = null; const mark = (b) => { on1?.classList.remove('on'); b.classList.add('on'); on1 = b; };
add('#places', 'Title', (b) => { mark(b); go('pit', true); });
for (const [id, name] of places) add('#places', name, (b) => { mark(b); go(id); });
add('#places', 'Silence', (b) => { mark(b); state = 'title'; snd.volumes(); mine.music = 0; snd.volumes(); q('#mus').value = 0; });
const feel = q('#feel'), words = ['a few great drums, far away, and a flute', 'more drums, a low plucked string', 'bows in eighths, men humming', 'the tune in the low strings, horns, gong', 'the tune in the horns, small drums, choir', 'a tone higher, a second row of great drums', 'everybody']; feel.oninput = () => { grow.t = -1; score.fix(+feel.value / 100); music.tension = +feel.value / 100; };
q('#near').oninput = (e) => { scene.near = +e.target.value; hero.cont = scene.near > 700 ? 6 : 0; scenery(); };
q('#mus').oninput = (e) => { mine.music = +e.target.value; snd.volumes(); }; q('#fx').oninput = (e) => { mine.sound = +e.target.value; snd.volumes(); };
q('#weak').onchange = (e) => (hero.hp = e.target.checked ? 15 : 100); q('#knives').onchange = (e) => (blades = e.target.checked ? [1, 1] : []);
q('#jam').onchange = (e) => (scene.fight = e.target.checked);
for (const [t, n] of [['Small ring, 20', 20], ['Ring, 120', 120], ['Large ring, 600', 600], ['Great ring, 2,500', 2500]]) add('#events', t, () => ring(n));
for (const [t, n] of [['A few break', 3], ['15 break', 15], ['60 break', 60], ['400 break', 400]]) add('#events', t, () => (kills += n));
add('#events', 'Jade, 20 pieces', () => { let k = 0; const f = () => { snd.pick(); if (++k < 20) setTimeout(f, 90); }; f(); });
for (const [t, n, o] of [['Rocket flies', 'whistle'], ['Small blast', 'boom', { r: 1.4 }], ['Blast', 'boom', { r: 2.4 }], ['Large blast', 'boom', { r: 5 }], ['Huge blast', 'boom', { r: 9 }], ['Lightning', 'zap'], ['Gong wave', 'gong', { v: 0.35 }], ['Great gong', 'gong', { v: 1.2 }], ['Dash', 'dash'], ['Hero is hurt', 'hurt'], ['Choices appear', 'level'], ['Chosen', 'choose']]) add('#events', t, () => snd.play(n, o));
add('#events', 'Giant rises', () => emit('giantrise', {})); add('#events', 'Giant stumbles', () => emit('gianthit', {})); add('#events', 'Giant falls', () => emit('giantfall', {}));
add('#events', 'Thousands wake', () => { const w = beatIn(5, 16); emit('horde', { wait: w, n: 3000 }); scene.wake = w; });
// a won night with the show in the sky and the page after it; from the first won place to the sixth
const wonNight = (n) => { globalThis.save = { get: (k) => (['pit', 'river', 'town', 'wall', 'harbour', 'palace'].slice(0, n).some((id) => k === 'best.' + id + '.won') ? 1 : 0) };
  go(['pit', 'river', 'town', 'wall', 'harbour', 'palace'][n - 1]); wait(3, () => { state = 'won'; emit('win'); }); wait(8, () => emit('skyshow', 'start'));
  for (let i = 0; i < 11; i++) wait(12 + 0.95 * i, () => snd.play('boom', { r: 2 + 0.45 * i, x: ((i % 3) - 1) * 30 })); wait(23.6, () => { snd.play('boom', { r: 9, x: 0 }); snd.play('gong', { v: 0.8 }); }); wait(30, () => emit('skyshow', 'end')); };
for (const n of [1, 2, 3, 4, 5, 6]) add('#events', 'Night won, sky, page: ' + n + (n > 1 ? ' places' : ' place'), () => wonNight(n));
add('#events', 'Loss', () => { hero.alive = false; state = 'dead'; emit('fall'); });
// what the player chooses: each thing has a voice of its own. Alone, as right after the choice; a pair speaks with both
const THINGS = ${JSON.stringify(Object.fromEntries([...src('weapons/upgrades.js').matchAll(/^  (\w+): \{ name: '([^']+)'/gm)].map((m) => [m[1], m[2]])))};
for (const [key, name] of Object.entries(THINGS)) add('#things', name, () => { snd.play('choose'); emit('chose', key); });
add('#things', 'in the battle: all, one after the other', () => Object.keys(THINGS).forEach((key, k) => setTimeout(() => emit('acts', { key }), k * 450)));
let stairs = 0; add('#things', 'the workshop: buy', () => emit('shop', { shelf: 'ring', step: (stairs = Math.min(5, stairs + 1)) })); add('#things', 'the workshop: give back', () => emit('shop', { shelf: 'ring', step: (stairs = Math.max(0, stairs - 1)) }));
add('#things', 'a pair: rockets and gong', () => emit('pair', ['rockets', 'gong', '', '']));
const toyChange = (n) => { const o = (at, k = n) => emit('toy', { at, n: k, of: 6, x: hero.x + 6, z: hero.z + 8 }); o('breaks', n - 1); wait(1.5, () => { o('speaks'); n < 5 ? emit('taletheme', { who: 'emperor', len: 4 }) : o('dark'); });
  wait(3.7, () => o('runs')); wait(n < 5 ? 5 : 13, () => { o('builds'); emit('giantrise', { toy: true, x: hero.x + 6, z: hero.z + 8 }); }); };
// the great moments of the nights: [name, the events and their seconds]
const soonBar = (s) => beatIn(s, 16), wait = (sec, f) => setTimeout(f, sec * 1000);
const GREAT = {
  'Pit: the statue breaks': () => { const w = soonBar(4); emit('statue', { at: 'cracks', wait: w }); wait(w, () => emit('statue', { at: 'breaks' })); wait(w + 6, () => emit('statue', { at: 'rests' })); },
  'River: the dam breaks': () => { const w = soonBar(6.5); emit('dam', { at: 'holds', wait: w }); wait(w, () => emit('dam', { at: 'breaks' })); },
  'Town: the street is a fuse': () => { emit('fuse', { at: 'laid', wait: 3.4 }); wait(3.4, () => emit('fuse', { at: 'lit', wait: 6 })); wait(9.4, () => emit('fuse', { at: 'out' })); },
  'Wall: the mountain comes down': () => { emit('mountain', { wait: 7 }); wait(7, () => emit('avalanche', { kills: 3000, great: true })); },
  'Wall: nine beacons': () => { for (let r = 1; r < 10; r++) wait((r - 1) * 0.65, () => snd.play('beacon', { r, x: 40 - 9 * r, v: 1 })); },
  'Harbour: the great wave': () => { emit('greatwave', { wait: 7 }); wait(7, () => snd.play('wavebreak', { v: 1 })); },
  'Hall: dark, light, silence, a hundred thousand feet': () => { emit('reveal', { at: 'dark' }); wait(1.6, () => emit('reveal', { at: 'light' })); [0, 1, 2, 3, 4, 5].forEach((k) => wait(1.8 + 0.6 * k, () => snd.play('lamp', { r: 3, v: 0.8 }))); wait(6, () => emit('reveal', { at: 'silence' })); wait(9, () => { emit('reveal', { at: 'stamp' }); snd.play('stamp', { v: 1 }); }); wait(11.5, () => emit('reveal', { at: 'over' })); },
  'A flag fills and burns': () => { const f = { x: 6, z: 6, fill: 6, flag: 0 }; emit('flagup', f); const go1 = setInterval(() => { f.flag += 1 / 60; if (f.flag >= 0.92) { clearInterval(go1); f.gone = true; f.fill = 0; emit('flagfall', { x: 6, z: 6, ring: true }); } }, 100); },
  'A flag is full': () => { const f = { x: 6, z: 6, fill: 6, flag: 0 }; emit('flagup', f); const go1 = setInterval(() => { f.flag += 1 / 60; if (f.flag >= 1) { clearInterval(go1); emit('flagfull', f); } }, 100); },
};
for (const n in GREAT) add('#great', n, GREAT[n]);
// the fight: weight, danger and what is worth running to
const say = (n, o) => emit(n, { x: 0, z: 0, ...o }),
  blow = (n, hits = 3) => { const hit = n === 3 ? 0.17 : 0.07; say('strike', { n, heavy: n === 3, hit }); wait(hit, () => say('struck', { n, heavy: n === 3, hits, broken: hits })); },
  drum = (end, sec = 14) => { say('order', { at: 'given', kind: 'wake', x: 14, wait: sec }); wait(end ? sec * 0.75 : sec, () => say('order', { at: end || 'done' })); },
  falls = (sec, f) => { say('blow', { wait: sec, x: 3 }); wait(sec, f); };
const FIGHT = {
  'Three blows': () => [1, 2, 3].forEach((n, k) => wait(k * 0.42, () => blow(n))),
  'An order runs through the army': () => emit('wave', { kind: 'order', x: -50, z: 0, v: 30 }), 'All of them bow': () => emit('wave', { kind: 'rise', x: 20, z: 5, v: 10 }), 'Fear round a great ring': () => emit('wave', { kind: 'fear', x: 0, z: 0, v: 22, reach: 40, size: 0.8 }),
  'A block marches over the shards': () => { for (let k = 0; k < 16; k++) wait(k * 0.27, () => snd.play('crunch', { x: hero.x + 14 - 1.6 * k, v: 1 - Math.abs(k - 8) / 10, r: 0.5 })); },
  'A foot lands on his powder line': () => emit('linebursts', { x: hero.x + 4, z: hero.z }),
  'Long reed: a row flies to him': () => say('rowpulled', { x: 0, z: 0, a: 1, n: 30 }), 'Broom: half a ring': () => say('halfring', { x: hero.x + 5, z: 0, r: 5.5 }),
  'Fire brush: a spark, the line blows up': () => { say('brand'); wait(0.5, () => { say('lineset', { x: hero.x + 4, n: 90 }); wait(1.1, () => say('lineblown', { n: 90, broken: 160 })); }); }, 'Great leap': () => say('leap'),
  'Lightning, and it runs through the water': () => { say('bolt', { at: 'comes', x: hero.x + 6, z: 4, wait: 2.4 }); wait(2.4, () => { say('bolt', { at: 'strikes', x: hero.x + 6, z: 4 }); say('waterrun', { own: false, x: hero.x + 6, cells: 160 }); wait(1, () => say('waterdone', { x: hero.x + 6, kills: 60 })); }); },
  'His ring runs through the water': () => { say('waterrun', { own: true, x: hero.x, cells: 120 }); wait(0.8, () => say('waterdone', { own: true, x: hero.x, kills: 120 })); }, 'The colour is gone': () => say('colourgone', { x: hero.x + 9 }),
  'The ice of the stream breaks': () => say('ice', { x: hero.x + 5, z: 0 }),
  'Meltwater, 3 s after its sign': () => { const o = { z: -60, to: 60, w: 6, kills: 260 }; say('meltwater', { ...o, at: 'soon', wait: 3 }); wait(3, () => say('meltwater', { ...o, at: 'runs' })); wait(6, () => say('meltwater', { ...o, at: 'done' })); },
  'A ring breaks the ice of the harbour': () => { snd.play('floes', { x: hero.x - 5, n: 9 }); wait(0.9, () => say('icebreak', { x: hero.x - 5, z: 5, kills: 300 })); },
  'The sea bursts through the ice': () => { say('icetide', { at: 'soon', x: hero.x + 4, z: 6, r: 3 }); wait(1.6, () => say('icetide', { at: 'bursts', x: hero.x + 4, z: 6, r: 3 })); },
  'Quicksilver, 2 s after its sign': () => { const o = { x: hero.x - 8, z: 4, kills: 300 }; say('silver', { ...o, at: 'soon', wait: 2 }); wait(2, () => say('silver', { ...o, at: 'runs' })); wait(4, () => say('silver', { ...o, at: 'done' })); },
  'The fog comes': () => fogTest(true), 'The fog goes': () => fogTest(false),
  'A lamp catches fire': () => say('lamp', { at: 'lit', x: hero.x - 6, z: 4, left: max(0, --fogTest.left) }), 'A lamp goes out': () => say('lamp', { at: 'out', x: hero.x + 6, z: 4 }),
  'A lamp bursts, the giant is blind': () => say('lamp', { at: 'bursts', x: hero.x + 5, z: 4 }), 'Every lamp burns': () => say('lamp', { at: 'all', x: hero.x, z: 4, left: 0 }),
  'Crackers, one row': () => rowTest(1), 'Crackers, eight rows': () => rowTest(8),
  'A roof full of rockets': () => { say('fireworks', { at: 'soon', x: hero.x + 7, z: -6, wait: 1.1 }); wait(1.1, () => say('fireworks', { at: 'up', x: hero.x + 7, z: -6 })); },
  'The night told once more, as a drawing': () => { for (let k = 0; k < 40; k++) wait(0.17 * k, () => say('retold', { what: k === 9 || k === 24 ? 'seal' : k === 12 ? 'stopped' : k === 27 ? 'lost' : k === 18 ? 'falls' : k === 33 ? 'giant' : 'ring', k: [0, 20, 60, 140, 700][k % 5] })); wait(7.2, () => say('retold', { what: 'end', k: 9000 })); },
  'Dash, but it is not ready': () => say('nodash'),
  'A giant is out of breath: now': () => say('winded', { x: hero.x + 6, z: 8 }), 'The ring round his foot is closed: yes': () => say('shut', { x: hero.x + 6, z: 8 }), 'The Wheel runs aground': () => say('crash', { x: hero.x + 8, z: 8 }),
  'The Emperor changes his toy': () => toyChange(1 + ((window.toyNo = (window.toyNo ?? -1) + 1) % 4)),
  'The last toy is gone': () => toyChange(5),
  'The end of a giant': () => { const g = { x: 3, z: 12, S: 1.6, name: 'The Walker', core: [3, 12] }; emit('heart', { at: 'white', g, x: 3, z: 12 }); wait(6, () => { emit('heart', { at: 'struck', g, left: 0 }); emit('heart', { at: 'closes', g }); }); wait(6.65, () => emit('giantbreaks', g)); wait(7.9, () => emit('giantfall', g)); },
  'Strong heart brings him back': () => { emit('lastbeat', { sec: 0.85 }); wait(0.85, () => emit('again', { left: 0 })); },
  'The duel begins': () => say('captain', { at: 'duel' }), 'A block broken in time': () => say('roadout'), 'A whole side broken': () => emit('hordebroken', {}),
  'Ranks fall like dominoes': () => { say('strike', { n: 3, heavy: true, hit: 0.17 }); wait(0.17, () => say('struck', { n: 3, heavy: true, hits: 8, broken: 3 })); for (let k = 3; k < 14; k++) wait(0.17 + 0.045 * k, () => emit('domino', { x: 2 + k, z: 6, k, n: 5 })); },
  'His line is torn': () => { say('thrown', { metres: 6 }); say('linetorn', { n: 16 }); },
  'Frozen soldiers burst': () => { for (let k = 0; k < 14; k++) wait(k * 0.05, () => say('shatter')); }, 'Struck, dashed and drawn': () => emit('three', {}),
  'The weapons answer': () => emit('loose', { x: 0, z: 0, n: 4 }), 'Spears in his back': () => { hero.hemmed = 0.3; emit('step', 0.016); wait(0.4, () => { hero.hemmed = 0; say('backstab'); }); },
  'Against a shield': () => { say('strike', { n: 1, hit: 0.07 }); wait(0.07, () => say('struck', { n: 1, hits: 1, broken: 0, shield: 0 })); }, 'Dash against a block': () => say('bounce'), 'A ring round nobody': () => emit('dud', { b: { cx: 0 } }), 'He stumbles': () => say('stumble'),
  'Fire on the line': () => { say('linefire'); wait(1.5, () => { say('lineout', { how: 'burst' }); say('thrown', { metres: 3, sec: 0.2 }); }); },
  'Into the air': () => blow(1, 0),
  'Embers 1, 2, 3': () => [1, 2, 3].forEach((n, k) => wait(k * 0.6, () => { blow(n); wait(n === 3 ? 0.17 : 0.07, () => say('ember', { n })); })),
  'Ring with three embers': () => ring(200, 3),
  'Right through': () => say('through'),
  'Hit: an arrow': () => say('thrown', { metres: 2, sec: 0.2 }),
  'Hit: a charge': () => falls(0.8, () => say('thrown', { metres: 6, sec: 0.35 })),
  'Hit: a giant': () => falls(0.8, () => say('thrown', { metres: 9, sec: 0.45 })),
  'A heavy blow misses': () => falls(0.8, () => snd.play('boom', { r: 3 })),
  'Hat off, taken, back': () => { say('hat', { at: 'off' }); wait(6, () => say('hat', { at: 'taken' })); wait(10, () => say('hat', { at: 'back' })); },
  'Order: stopped': () => drum('stopped'), 'Order: carried out': () => drum(''),
  'Tower: three blows, it breaks': () => { for (const k of [2, 1, 0]) wait((2 - k) * 0.5, () => say('thinghit', { left: k })); wait(1.05, () => say('drumbreaks')); }, 'The cart breaks': () => say('cartbreaks'), 'Painted hills fall': () => say('hillfalls'),
  'The sluice opens': () => say('sluice', { at: 'opens' }), 'The sluice stays shut': () => say('sluice', { at: 'stays' }), 'Beaten three times': () => { say('thrown', { metres: 6 }); say('beaten', { n: 3 }); },
  'A paper lantern catches fire': () => say('lamplit'), 'A paper house opens': () => say('unfolds'),
  'Porters': () => snd.play('load', { x: 0 }), 'Keepers of the lamps': () => snd.play('keepers', { x: 0 }), 'A runner with a torch': () => snd.play('torch', { x: 0 }),
  'Statue wakes': () => emit('statue', { at: 'wakes' }), 'Statue sleeps': () => emit('statue', { at: 'sleeps' }), 'Statue throws a rock': () => { emit('statue', { at: 'throws', wait: 2 }); wait(2, () => snd.play('boom', { r: 3.5 })); },
  'Captain comes': () => say('captain', { at: 'comes' }), 'Captain is open': () => say('captain', { at: 'open' }), 'Captain falls, panic': () => { say('captain', { at: 'falls' }); say('panic', { n: 300, sec: 5 }); },
  'Heart open, struck, closed': () => { say('heart', { at: 'opens', sec: 5 }); wait(3.4, () => say('heart', { at: 'struck' })); wait(4.4, () => say('heart', { at: 'closes' })); },
  'A plate falls': () => say('plate', {}), 'The giant rises, angrier': () => say('phase', { phase: 2 }),
  'A wave begins': () => say('surge', { up: true, sec: 30 }), 'The army kneels': () => say('surge', { up: false, sec: 9 }), 'The captain wears the hat': () => say('hat', { at: 'worn' }),
  'Pressure on': () => (dir.press = 1), 'Pressure off': () => (dir.press = 0),
};
for (const n in FIGHT) add('#fight', n, FIGHT[n]);
const kitNames = (${'synthKit'})().names; for (const n of kitNames.filter((n) => !/^(zither\\d|zitherLong\\d|room|air|bow\\d)/.test(n))) add('#kit', n, () => { snd.want(n, true); const f = (k) => (snd.bank[n] ? snd.hit(n, { v: 0.6, imp: 99, len: snd.bank[n].loops ? 2.5 : 0, bus: snd.bank[n].numberOfChannels > 1 ? 'crowd' : 'near' }) : k && setTimeout(() => f(k - 1), 100)); f(50); });
for (const n of ['airPit', 'airRiver', 'airTown', 'airWall', 'airHarbour', 'airPalace']) add('#kit', n, () => { snd.want(n, true); const f = (k) => (snd.bank[n] ? snd.hit(n, { v: 0.7, imp: 99, len: 5, att: 0.5, bus: 'air' }) : k && setTimeout(() => f(k - 1), 100)); f(50); });
add('#kit', 'plucked strings', () => { for (let k = 0; k < 16; k++) score.zither(score.note(k, 40), { t: snd.now() + k * 0.13, v: 0.4, bus: 'near', imp: 99 }, k % 5 === 4); });
for (const who of ['flute', 'fiddle', 'men', 'horn', 'strings']) add('#kit', who + ': the tune', () => score.solo(who));
for (const [m, l] of [['feast', 9], ['dark', 6], ['drain', 7], ['alone', 6], ['descend', 5], ['place', 9], ['find', 12], ['turn', 20], ['doubt', 12], ['giant', 4], ['emperor', 5], ['end', 25]]) add('#tales', m, () => { emit('tale', { name: m, mood: m, len: l }); clearTimeout(scene.stop); scene.stop = setTimeout(() => emit('taleend', {}), l * 1000); });
for (const w of ['master', 'apprentice', 'emperor', 'all', 'fifth']) add('#tales', 'theme: ' + w, () => emit('taletheme', { who: w, len: 5 }));
add('#grow', 'A whole night in one minute', () => { const id = scene.place; go(id); grow.t = 0; }, 'big');
let was = performance.now(), acc = 0; (function f(t) { requestAnimationFrame(f); if (window.still) return; acc = Math.min(0.1, acc + (t - was) / 1000 || 0); was = t; while (acc > 1 / 60) { step(1 / 60); acc -= 1 / 60; } if (scene.fight && tick % 7 === 0 && Math.random() < 0.6) { kills += (Math.random() ** 3 * 14) | 0; if (Math.random() < 0.35) snd.play('boom', { r: 1.3 + Math.random() * 2, x: Math.random() * 40 - 20 }); if (Math.random() < 0.3) snd.pick(); if (Math.random() < 0.1) snd.play('whistle'); }
  q('#say').textContent = music.bpm + ' beats a minute, step ' + (score.level + 1) + ' of 7: ' + words[score.level] + ', ' + snd.living + ' notes sounding'; })(was);
score.fix(0.45); go('pit', true);`;
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Twenty Thousand: listening page</title><style>
body{margin:0;background:#e9dfc8;color:#221c17;font:17px/1.5 'Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif}main{max-width:980px;margin:0 auto;padding:34px 24px 80px}h1{font-size:34px;font-weight:400;margin:0 0 4px}h2{font-size:21px;font-weight:400;margin:34px 0 8px;border-bottom:1px solid #22201c55}
button{font:inherit;font-size:16px;background:#f3ebd8;color:inherit;border:1px solid #4a4037;border-radius:3px;padding:5px 12px;margin:0 7px 8px 0;cursor:pointer}button:hover{background:#fffaf0}button.big{font-size:20px;padding:10px 20px;background:#a9281a;color:#fff6e6;margin:8px 0 12px}button.big:hover{background:#c03423}button.on{background:#a9281a;color:#fff6e6;border-color:#a9281a}button:focus-visible{outline:3px solid #a9281a;outline-offset:2px}
label{display:grid;grid-template-columns:250px 1fr;align-items:center;gap:14px;margin:6px 0}input[type=range]{accent-color:#a9281a}label.c{display:inline-block;margin-right:26px}#say{color:#6b5a48;min-height:1.6em}</style></head><body><main>
<h1>Listening page</h1><p>Everything here is made by the code of the game. Click a place, then move the tension from calm to peak and wait a few bars: the music changes at the bar line.</p><p id="say"></p>
<h2>Scenes</h2><div id="tales"></div><h2>Music</h2><div id="places"></div><div id="grow"></div><label>Tension, calm to peak<input id="feel" type="range" min="5" max="100" value="45"></label><label>Awake soldiers near the hero<input id="near" type="range" min="0" max="1000" value="0"></label><label>Loudness of the music<input id="mus" type="range" value="60"></label><label>Loudness of the battle<input id="fx" type="range" value="80"></label>
<label class="c"><input id="jam" type="checkbox"> a fight goes on</label><label class="c"><input id="weak" type="checkbox"> the hero is nearly dead</label><label class="c"><input id="knives" type="checkbox"> jade blades circle</label>
<h2>What happens in the battle</h2><div id="events"></div><h2>The fight</h2><p>The body of every blow is at 65 to 75 Hz: headphones or real loudspeakers</p><div id="fight"></div><h2>The great moments (choose the place first)</h2><div id="great"></div><h2>What the player chooses</h2><p>First a dull stamp, then the thing itself, alone. In the battle the same sound comes back softly.</p><div id="things"></div><h2>Single instruments</h2><div id="kit"></div></main>
<script>
${src('engine/helpers.js')}
${src('engine/bus.js')}
${stage}
${page}
${sound.map((f) => `// ═════ ${f}\n${src(f)}`).join('\n')}
if (typeof document !== 'undefined' && !location.hash.includes('bare')) { ${ui} }
window.TT = { eval: (c) => eval(c) };
</script></body></html>
`;
const out = process.argv[2] ? path.resolve(process.argv[2]) : path.join(here, 'listen.html');
fs.writeFileSync(out, html);
console.log(out, (html.length / 1024).toFixed(0), 'KB');
