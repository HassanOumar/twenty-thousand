// The music and the noises of the trailer, made with the game's own instruments on the cues of tools/trailer-cues.json (about 25 s)
//   node tools/trailer-music.mjs all|music|effects out.wav
globalThis.hasScreen = false;
import fs from 'node:fs';
const D = import.meta.dirname.replaceAll('\\', '/') + '/../';
const { OfflineAudioContext, AudioBuffer, wav } = await import('file:///' + D + 'tools/card.mjs');
const html = fs.readFileSync(D + 'tools/listen.html', 'utf8'), listen = fs.readFileSync(D + 'tools/listen.mjs', 'utf8');
const src = (f) => fs.readFileSync(D + 'src/' + (f.startsWith('8') ? 'sound/' : 'engine/') + f, 'utf8'), stage = listen.match(/const stage = `([\s\S]*?)`;/)[1], page = listen.match(/const page = `([\s\S]*?)`;/)[1];
const names = ['OfflineAudioContext', 'AudioBuffer', 'addEventListener', 'document', 'setTimeout', 'setInterval', 'performance'];
const code = src('engine/helpers.js') + src('engine/bus.js') + stage + fs.readdirSync(D + 'src/sound').filter((f) => /^(sound/sound.js|81-.*)\.js$/.test(f)).sort().map(src).join('\n') + page + ';return (c) => eval(c);';
const E = new Function(...names, 'window', code)(OfflineAudioContext, AudioBuffer, () => {}, { addEventListener() {} }, () => 0, () => 0, performance, {});
const mode = process.argv[2] || 'all', out = process.argv[3], SEC = 60.5; // all, music, effects
const cues = JSON.parse(fs.readFileSync(D + 'tools/trailer-cues.json', 'utf8'));
globalThis.window = globalThis;
const snd = E('snd'), TP = snd.tape(SEC, 48000);
E("soundTied=false;soundLast=null;music.t=0;kills=0;mine.music=60;mine.sound=80;snd.volumes();hero.hp=100;hero.cont=0;hero.alive=true;blades=[];scene.near=0;scenery();lift=0;slow=1;tick=0;go('pit');score.freeze(true);snd.grow(1.15,16000,1.9,.3)");
const score = E('score'), TUNE = E('TUNE'), PIT = E('SCORES').pit;
const L = [], now = [], M = mode !== 'effects', F = mode !== 'music';
const put = (t, f) => L.push([t, f]), sharp = (t, f) => now.push([t, f]); // sharp: at that very moment
let key = 0; // half steps above d
const SC = [0, 3, 5, 7, 8], S16 = 0.125, half = (q) => 12 * Math.floor(q / 5) + SC[((q % 5) + 5) % 5];
const hit = (n, t, v, up = 0, bus = 'drums', o = {}) => M && put(t, () => snd.hit(n, { t, v, up, bus, imp: 12, ...o }));
const fx = (n, t, v, up = 0, bus = 'far', o = {}) => F && put(t, () => snd.hit(n, { t, v, up, bus, imp: 14, ...o }));
const hold = (who, m, t, len, v, att = 0.4, o = {}) => { const k = key; M && put(t, () => score.hold(who, m + k, { t, len, v, att, imp: 12, ...o })); };
const bow = (m, t, v) => { const k = key; M && put(t, () => score.bow(m + k, { t, v, imp: 6 })); };
const drum = (k, t, v) => { const up = { D: 0, B: 0, M: 0, S: 0, R: 0 }[k] ?? 0; const n = { D: 'warLow', B: v > 0.6 ? 'warBig' : 'warBig2', M: v > 0.6 ? 'warMid' : 'warMid2', S: v > 0.6 ? 'warHigh' : 'warHigh2', R: 'warRim', H: 'shield' }[k], loud = { D: 0.9, B: 0.95, M: 0.62, S: 0.4, R: 0.36, H: 0.5 }[k]; const q = key; hit(n, t, v * v * loud, (score.tuned[k] || 0) + (k === 'R' || k === 'H' ? 0 : q)); };
// a phrase: notes [step, sixteenths], from the time t, `slow` times as long
function sing(who, notes, lo, t, v, bus, slow = 1) {
  if (!M) return; let at = 0; const l = [];
  for (const [q, n] of notes) { const d = n * S16 * slow; if (q !== null) l.push({ t: +at.toFixed(4), d: +(d * 0.96).toFixed(4), m: lo + key + half(q), v: 0.72 + 0.05 * (q > 2), say: l.length ? undefined : 'o' }); at += d; }
  const id = snd.song(who, l, +(at + 0.4).toFixed(4)); put(t, () => { if (!snd.sing(id, { t, v, bus, imp: 25 })) console.log('not sung', who, t); });
}
const pat = (k, s, t, push = 1, step = S16) => [...s].forEach((c, i) => +c && drum(k, t + i * step, (+c / 9) * push));
const root = (t, n, len, v, att = 0.5) => { hold('hum', 38 + n, t, len, v, att); hold('strings', 26 + n, t, len, 1.7 * v, att); hold('horn', 26 + n, t, len, 0.6 * v, att); };

// ── 0 to 8: a flame, wind, one drum, one flute
if (M) { put(0, () => { snd.set(snd.loop('gale', 'air'), 0.22, 1.5); }); put(18.5, () => snd.set(snd.loop('gale', 'air'), 0.1, 0.5)); put(53.9, () => snd.set(snd.loop('gale', 'air'), 0.3, 1.5)); put(57, () => snd.set(snd.loop('gale', 'air'), 0.0001, 1.2)); }
hit('warSlam', 0.02, 0.24, -2, 'far'); hit('warLow', 0.02, 0.42, 0, 'far');
fx('crackle', 0.4, 0.22, -7, 'near', { att: 0.5, len: 2.6 });
sing('flute', [[0, 8], [3, 12], [4, 4], [3, 10]], 62, 1.0, 0.42, 'lead', 1);
hit('warSlam', 4, 0.6, -2, 'far'); hit('warLow', 4, 1, 0, 'far');
sing('flute', [[2, 6], [1, 2], [2, 6], [0, 14]], 62, 4.75, 0.42, 'lead', 1);
root(4, 0, 6.2, 0.12, 2.5);
// ── 8 to 16: the army stands there. One drum a bar, a low tone, the bows begin to breathe
for (const [k, t] of [8, 10, 12, 14].entries()) { hit('warSlam', t, 0.6 + 0.08 * k, -1, 'far'); drum('D', t, 0.95); if (k > 0) drum('D', t + 0.375, 0.6); if (k > 1) drum('B', t + 1.5, 0.55); fx('brush', t - 0.12, 0.2, -5, 'near', { len: 0.7 }); }
root(8, 0, 4.4, 0.2, 0.8); root(12, 0, 4.2, 0.26, 0.8); hold('men', 45, 10, 5.6, 0.14, 2); hold('horn', 38, 12, 4.2, 0.1, 2.4);
sing('men', PIT.O1.n, 38, 8, 0.5, 'men');
sing('men', PIT.O2.n, 38, 12, 0.75, 'men');
for (let k = 0; k < 32; k++) { const t = 12 + k * S16; if (k % 2 === 0 || k > 23) bow(38, t, 0.12 + 0.006 * k + (k % 8 ? 0 : 0.08)); }
// ── 16 to 19.5: they run. Everything grows, and stops
for (let k = 0; k < 28; k++) { const t = 16 + k * S16, x = k / 28; bow(38 + (k % 8 === 7 ? 1 : 0), t, 0.24 + 0.3 * x + (k % 4 ? 0 : 0.1)); if (k > 11) bow(50, t, 0.12 + 0.28 * x); }
pat('D', '9...7...9...7...9...7...9.7.', 16, 0.95); pat('B', '7.......7.....6.8...6.7.8.88', 16, 0.9); pat('M', '................6.6.7.7.7888', 16, 0.95); pat('S', '................445566778899', 16, 0.9);
root(16, 0, 3.4, 0.34, 0.3); hold('horn', 38, 16, 3.45, 0.24, 3.2); hold('horn', 45, 16.5, 2.95, 0.2, 2.7); hold('strings', 57, 16, 3.45, 0.3, 3.2); hold('strings', 58, 17.5, 1.95, 0.24, 1.8); hold('men', 50, 17, 2.45, 0.3, 2.3);
hit('warRoll', 17.3, 0.9, 0); hit('swell', 17.3, 0.35, 0, 'metal'); hit('riser', 17.2, 0.35, 0, 'far', { len: 2.3 });
// ── 20: the first ring. The army of drums, the tune in horns and men
const full = (t, bars, o = {}) => {
  const B = ['9.....6.8.......', '9.....6.8...7.89'], Bx = ['9..7..8...7.7...', '9..7..8.9.7.8899'], By = ['9..8..9.7.8.8.7.', '9..8..9.7.8.9999'];
  for (let b = 0; b < bars; b++) {
    const u = t + 2 * b, p = [B, Bx, By][o.dr ?? 1][b & 1];
    pat('D', '9...8...9...8.8.', u, 1); pat('B', p, u, 1); pat('M', ['....8..6..5.8.66', '....8..6..6.8.88'][b & 1], u, 0.95);
    if (!o.bare) pat('S', ['4.4.6.445.4.6.54', '5355635553556367'][o.dr > 1 ? 1 : 0], u, 0.95); pat('R', '..5...5...5...5.', u, 0.9);
    for (let k = 0; k < 16; k++) { const a = '9..6..7.9..6..7.'[k] === '.' ? 0.26 : 0.46, r = (o.way || [0, 0, -4, -4])[b & 3]; bow(38 + r, u + k * S16, a); bow(50 + r, u + k * S16, a * 0.75); if (o.dr > 1) bow(62 + r, u + k * S16, a * 0.45); }
  }
};
const chord = (t, len, [r, a, b, c], v) => { root(t, r, len, 0.42 * v, 0.06); hold('horn', 38 + a, t, len, 0.2 * v, 0.06); hold('horn', 38 + b, t, len, 0.15 * v, 0.06); hold('men', 38 + a, t, len, 0.17 * v, 0.2); hold('men', 38 + c, t, len, 0.15 * v, 0.2); hold('strings', 50 + c, t, len, 0.13 * v, 0.2); };
const slam = (t, v) => { hit('warSlam', t, v, 0, 'drums'); hit('warSlam', t + 0.016, v, 0, 'far'); hit('boom2', t, 0.6 * v, 0, 'far'); hit('gongBig', t, 0.5 * v, -2, 'metal'); hit('braam', t, 0.75 * v, key, 'far'); hit('ha', t, 0.6 * v, -1 + key, 'far'); };
slam(20, 1.1); full(20, 4, { way: [0, 0, 0, -4] });
for (const [t, c] of [[20, [0, 7, 12, 15]], [22, [-4, 3, 8, 15]], [24, [0, 7, 12, 15]], [26, [3, 7, 10, 15]]]) chord(t, 2, c, 1);
sing('horn', TUNE.P1.n, 38, 20, 0.5, 'tune'); sing('men', TUNE.P1.n, 38, 20, 1.15, 'tune'); sing('strings', TUNE.P1.n, 50, 20, 0.7, 'tune');
sing('horn', TUNE.P2.n, 38, 24, 0.5, 'tune'); sing('men', TUNE.P2.n, 38, 24, 1.15, 'tune'); sing('strings', TUNE.P2.n, 50, 24, 0.75, 'tune');
slam(28, 0.9); full(28, 2, { dr: 2, way: [-2, -4] }); chord(28, 2, [-2, 5, 10, 14], 1.05); chord(30, 2, [-4, 3, 8, 15], 1.1);
sing('horn', TUNE.P3.n, 38, 28, 0.55, 'tune'); sing('men', TUNE.P3.n, 38, 28, 1.2, 'tune'); sing('fiddle', TUNE.P3.n, 62, 28, 0.5, 'tune'); sing('strings', TUNE.P3.n, 50, 28, 0.8, 'tune');
hit('warRoll', 29.8, 0.6);
// ── 32 to 44: he stands up. Half as fast, twice as heavy; every two bars a step higher and one more row of drums
slam(32, 1.2);
for (let b = 0; b < 6; b++) {
  const t = 32 + 2 * b, r = [0, 0, 1, 1, 3, 3][b], x = b / 5;
  key = 0;
  pat('D', '9.......7...9...', t, 1); pat('B', b < 4 ? '9.........6.....' : '9.....7.8.7.7.8.', t, 1); pat('M', b < 2 ? '........8.......' : b < 4 ? '....6...9.....77' : '..6.6.7.9.7.7.88', t, 0.95);
  if (b > 1) pat('H', '........7.......', t, 0.9); if (b > 2) pat('S', b < 5 ? '4.445.444.445.55' : '6666777788889999', t, 0.7 + 0.25 * x);
  chord(t, 2.02, [r, r + 7, r + 12, r + 13 + (b & 1)], 0.85 + 0.35 * x);
  if (b % 2 === 0) hit('braam', t, 0.6 + 0.15 * x, r, 'far');
  for (let k = 0; k < 16; k++) if (b > 1 || k % 2 === 0) { bow(38 + r, t + k * S16, (k % 4 ? 0.22 : 0.42) + 0.1 * x); if (b > 3) bow(50 + r + (k % 4 === 3 ? 1 : 0), t + k * S16, 0.25 + 0.12 * x); if (b > 4) bow(62 + r, t + k * S16, 0.25); }
}
sing('men', PIT.O1.n, 38, 32, 1.15, 'tune'); sing('horn', PIT.O1.n, 38, 32, 0.4, 'tune');
key = 1; sing('men', PIT.O2.n, 38, 36, 1.2, 'tune'); sing('horn', PIT.O2.n, 38, 36, 0.45, 'tune');
key = 3; sing('men', PIT.O2.n, 38, 40, 1.25, 'tune'); sing('horn', PIT.O2.n, 38, 40, 0.55, 'tune'); sing('strings', PIT.O2.n, 50, 40, 0.8, 'tune'); key = 0;
hit('warRoll', 41.8, 1); hit('swell', 41.8, 0.45, 0, 'metal'); hit('riser', 41.4, 0.5, 0, 'far', { len: 2.6 }); hold('strings', 69, 40, 3.98, 0.28, 3.4); hold('strings', 70, 41, 2.98, 0.26, 2.6);
// ── 44 to 46: nothing. A heart, one breath
const heart = (t, v) => { fx('heart', t, v, 0, 'front', { imp: 30 }); if (!F) hit('heart', t, v, 0, 'front', { imp: 30 }); };
heart(44.45, 1.1); heart(45.2, 1.3); fx('gasp', 45.55, 0.6, -5, 'front', { imp: 30 });
// ── 46 to 54: everything
key = 2;
slam(46, 1.35); hit('boom3', 46, 1, 0, 'far'); hit('hundred', 46, 0.8, 0, 'far');
full(46, 4, { dr: 2, way: [-2, 3, -4, 0] });
for (const [t, c] of [[46, [-2, 5, 10, 14]], [48, [3, 7, 10, 15]], [50, [-4, 3, 8, 15]], [52, [0, 7, 12, 15]]]) chord(t, 2, c, 1.25);
for (const [ph, t] of [['P3', 46], ['P4', 50]]) { sing('horn', TUNE[ph].n, 38, t, 0.62, 'tune'); sing('men', TUNE[ph].n, 38, t, 1.35, 'tune'); sing('strings', TUNE[ph].n, 50, t, 0.95, 'tune'); sing('fiddle', TUNE[ph].n, 62, t, 0.6, 'tune'); sing('flute', TUNE[ph].n, 74, t, 0.25, 'tune'); }
pat('B', '9.779.779.779999', 52, 0.95); hit('warRoll', 51.8, 1); hit('swell', 51.8, 0.45, 0, 'metal');
slam(50, 0.9);
// ── 54: the last blow, then only its echo; 56: one low bell
slam(54, 1.4); hit('boom3', 54, 1.1, 0, 'far'); hit('hundred', 54, 0.8, 0, 'far'); root(54, 0, 1.6, 0.3, 0.02);
hit('temple', 56, 1.5, score.tuneTo(50) - 12 + 2, 'far', { imp: 40 }); hit('warLow', 56, 0.5, 2, 'far'); hold('hum', 38, 56, 3.6, 0.16, 1.2); hold('strings', 26, 56, 3.6, 0.2, 1.4);
key = 0;
// ── how loud everything is together: it only opens completely at the great blow
for (const [t, v] of [[0, 0.3], [7.6, 0.42], [13.5, 0.52], [16, 0.66], [19.55, 0.62], [31.5, 0.66], [35.5, 0.7], [39.5, 0.8], [44.3, 1.05], [54.3, 0.8], [55.6, 0.5]]) sharp(t, () => snd.grow(1.0, 16000, 1.9, 0.62 * v));
// ── the sounds of the pictures
const rows = {
  cut: ({ t, shot }) => t > 20 && t < 54 && shot !== 'great' && fx('whoosh', Math.max(0, t - 0.1), 0.16, -7, 'near', {}),
  ring: ({ t, size: z, x }) => {
    const pan = 0.5 * x; fx('boom3', t, 0.5 + 0.7 * z, -1, 'front', { pan }); fx('boom1', t, 0.8 * z, -4, 'front', { pan }); fx('thudBig', t, 1.1 * z, -4, 'front', { pan }); fx('thunder', t + 0.05, 0.35 * z, -7, 'far', { len: 2.4 });
    fx('debris', t + 0.12, 0.8 * z, -6, 'near', { pan }); if (z > 0.7) { fx('debris', t + 0.35, 0.6 * z, -9, 'far'); fx('clay3', t + 0.06, 0.8 * z, -6, 'near', { pan }); }
    if (t !== 46 && t !== 54) fx('hiss', t - (t === 20 ? 2 : 0.8), 0.1, -3, 'near', { att: 0.3, len: t === 20 ? 1.45 : 0.75 });
  },
  blow: ({ t, size: z, x }) => { const pan = 0.5 * x; fx('thudBig', t, 2.2 * z, -3, 'front', { pan }); fx('crack', t, 1.1 * z, -5, 'front', { pan }); fx('clay2', t + 0.03, 1.3 * z, -5, 'near', { pan }); if (z > 0.7) { fx('debris', t + 0.06, 0.6 * z, -5, 'near', { pan }); fx('boom2', t, 0.6 * z, -2, 'far'); } },
  giantstep: ({ t, size: z, x }) => { const pan = 0.5 * x; fx('thudBig', t, 2.6 * z, -9, 'front', { pan }); fx('boom3', t, 1.3 * z, -5, 'front', { pan }); fx('grind', Math.max(0, t - 0.35), 0.35 * z, -8, 'near', { att: 0.25, len: 0.7 }); fx('debris', t + 0.08, 0.5 * z, -9, 'near', { pan }); },
  giantrise: ({ t, size: z }) => { fx('grind', t, 0.8 * z, -9, 'front', { att: 0.3, len: 2.2 }); fx('roar', t + 0.1, 0.7 * z, -6, 'far'); fx('thunder', t, 0.5 * z, -9, 'far', { len: 2.4 }); fx('debris', t + 0.3, 0.6 * z, -10, 'near'); },
  crowd: ({ t, size: z }) => { for (let k = 0; k < 4; k++) fx('trampTight', t + 0.5 * k, 0.25 * z + 0.05 * k, -2, 'far'); fx('hu', t + 1, 0.4 * z, -3, 'far'); },
  fall: ({ t, size: z, x }) => { fx('clay3', t, 2 * z, -7, 'near', { pan: 0.5 * x }); fx('debris', t + 0.05, 1.1 * z, -7, 'near'); fx('thud', t, 1.2 * z, -5, 'front'); },
  fireworks: ({ t, size: z, x }) => { fx('boom2', t, 0.7 * z, -4, 'far', { pan: 0.5 * x }); fx('crackle', t + 0.15, 0.2 * z, -6, 'far', { len: 1.6 }); },
  stop: ({ t }) => { const next = t < 30 ? 20 : 46; sharp(t, () => { snd.leave(0.012, true); snd.still(next - t, t); }); },
};
for (const c of cues) rows[c.what]?.(c);
// the music makes room at every blow of the picture, as it does in the game
if (F) for (const c of cues) { const d = { ring: [0.3, 0.2, 0.22], blow: [0.4, 0.09, 0.12], giantstep: [0.35, 0.14, 0.18], giantrise: [0.4, 0.3, 0.3], fall: [0.5, 0.1, 0.15] }[c.what]; if (d) sharp(c.t, () => snd.duck(1 - (1 - d[0]) * Math.min(1, 0.35 + c.size * 0.65), d[1], d[2], c.t, 0.006)); }
if (!cues.some((c) => c.what === 'stop' && c.t > 40)) rows.stop({ t: 44 });
for (let k = 0; k < 8; k++) fx('trampTight', 14 + 0.5 * k, 0.35 + 0.06 * k, -2, 'near');
sharp(53.98, () => snd.leave(0.03, false));
L.sort((a, b) => a[0] - b[0]); now.sort((a, b) => a[0] - b[0]);
const ctx = OfflineAudioContext.last, step = E('step');
for (let k = 0; k < SEC * 60; k++) {
  const t = k / 60; ctx.currentTime = t; TP.go(t + 1e-6);
  while (now.length && now[0][0] <= t + 1 / 120) now.shift()[1]();
  while (L.length && L[0][0] < t + 0.12) L.shift()[1]();
  step(1 / 60);
}
let o = await ctx.render(); const n = 60 * 48000, sr = ctx.sampleRate; o = o.map((c) => c.subarray(0, n));
for (const c of o) for (let i = 0; i < sr * 0.8; i++) c[n - 1 - i] *= Math.min(1, i / (sr * 0.8)); // the bell goes out to nothing
let top = 0; for (const c of o) for (const v of c) top = Math.max(top, Math.abs(v));
const g = Math.min(4, 0.89 / top); fs.writeFileSync(out, wav(o, sr, g));
console.log(mode, 'rate', sr, 'samples', o[0].length, 'peak before', top.toFixed(3), 'gain', g.toFixed(2), 'notes', snd.spoken);
