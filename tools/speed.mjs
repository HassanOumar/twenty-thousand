// What does a picture cost, and what makes it stumble?   SPEED=30 node tools/look.mjs dist/twenty-thousand.html tools/speed.mjs 1920x1080 --alone --max=60
// One moment per run, so that a run stays under a minute. SPEED_PLACE="pit wall": one place after the other;
// SPEED="pit:all palace:170 palace:giant": every moment in its own place, each from a new night; "pit/rain:giant": in its second face. SPEED="30", "110", "170", "giant", "won" or "all" (the moments of the night, seconds), SPEED_FOR=8 (how long each is watched), SPEED_PLACE=pit, SPEED_WAIT=5 (seconds on the title before the night begins), SPEED_FAST=1 (without the profile, for the true pictures per second)
// Prints for each moment: pictures per second, slowest 1%; what each part costs (ms per picture, and its worst); the graphics chip by pass; the functions that
// take most time; and for the worst pictures what happened in them, with everything that was made for the graphics chip during play.
const { SPEED = '30', SPEED_FOR = '8', SPEED_PLACE = 'pit', SPEED_FAST = '', SPEED_WAIT = '5' } = process.env;
const watch = `(() => {
  const now = () => performance.now(), P = (window.SPD = { on: false, cur: {}, frames: [], made: [] });
  const add = (k, t) => (P.cur[k] = (P.cur[k] || 0) + t);
  const timed = (k, f) => function (...a) { const t = now(); try { return f.apply(this, a); } finally { add(k, now() - t); } };
  step = timed('step', step); draw = timed('draw', draw); hud = timed('hud', hud); follow = timed('follow', follow); camera = timed(' camera', camera); musterArmy = timed(' who is seen', musterArmy); drawArmy = timed(' army calls', drawArmy); crowd = timed(' crowd', crowd);
  snd.tickMusic = timed('music', snd.tickMusic); snd.play = timed(' snd.play', snd.play); pages.tick = timed('pages', pages.tick);
  for (const n in ears) for (const l of ears[n]) l.f = timed(' on ' + n, l.f);
  const note = (o, name, big = () => true) => { const f = o[name]; if (f) o[name] = function (...a) { if (!P.on || !big(a)) return f.apply(this, a); const t = now(), r = f.apply(this, a); P.made.push([+t.toFixed(0), name, +(now() - t).toFixed(1), (new Error().stack.split('\\n')[2] || '').trim().replace(/\\(.*[\\/]/, '(').slice(0, 60)]); return r; }; };
  for (const n of ['createTexture', 'createBuffer', 'createProgram', 'createVertexArray', 'renderbufferStorageMultisample', 'texImage2D', 'readPixels', 'finish', 'getError', 'linkProgram']) note(gl, n);
  note(CanvasRenderingContext2D.prototype, 'getImageData'); note(HTMLCanvasElement.prototype, 'toDataURL'); note(HTMLCanvasElement.prototype, 'toBlob'); note(document, 'createElement', (a) => a[0] === 'canvas');
  let last = now();
  const go = (t) => { requestAnimationFrame(go); if (P.on) P.frames.push([t, t - last, P.cur]); last = t; P.cur = {}; };
  requestAnimationFrame(go);
})()`;
const pct = (a, q) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * q))];
// Goes straight to second t of the night (code for the page; the bot must be on): clock, script and cards as they would be then, then 15 seconds are played, so
// that the army stands as it does there. With `last` the hero stands before the seat of a giant who waits for him. A long way through the night costs a minute in the palace.
export const jump = (t, last) => `(() => {
  const to = ${t} - 15; if (run >= to) return;
  run = dir.clock = to; dir.at = dir.script.findIndex((l) => l[0] > to); if (dir.at < 0) dir.at = dir.script.length;
  for (let i = 0; i < nA; i++) if (wake[i] < to) rouse(i);
  while (level < to / 25) { pending = true; payChoice(); levelUp(); }
  const seat = ${!!last} && giantKinds[dir.night.giant].at?.(); if (seat) Object.assign(hero, { x: seat[0], z: seat[1] + 34, px: seat[0], pz: seat[1] + 34 });
})()`;
// SPEED=all: the heaviest moment there is. An order, a captain and a giant at once, and every 2 seconds a ring round as many as stand together
export const together = `(() => {
  globalThis.allAtOnce = () => {
    hero.hp = hero.max = 1e9;
    const own = Object.keys(place.orders || {}).find((k) => k !== 'drum' && k !== 'cart');
    if (!orders.now) giveOrder(own) || giveOrder('wake') || giveOrder('colours');
    if (!dir.captain) callCaptain();
    if (!giants.some((g) => g.alive)) { const [x, z] = openSpot(hero.x + 12, hero.z - 14, 8) || [hero.x + 12, hero.z - 14]; wakeGiant(dir.night.giant === 'emperor' ? 'walker' : dir.night.giant, x, z, 1); }
    let awake = 0; for (let i = 0; i < nA; i++) if (st[i]) awake++;
    return 'order ' + (orders.now?.id || 'none') + ', captain ' + !!dir.captain + ', giants ' + giants.filter((g) => g.alive).length + ', awake ' + awake + ' of ' + nA;
  };
  globalThis.greatRing = () => {
    let at = null, most = 0;
    for (let k = 0; k < 200; k++) {
      const i = floor(R() * nA); let n = 0;
      if (st[i] === 2 || hypot(px[i] - hero.x, pz[i] - hero.z) > 30) continue;
      near(px[i], pz[i], 13, (j) => st[j] !== 2 && n++);
      if (n > most) { most = n; at = [px[i], pz[i]]; }
    }
    if (!at) return 'no ring';
    const b = makeRing(circle(at[0], at[1], 13, 80));
    return 'ring round ' + most + (b ? '' : ' refused');
  };
})()`;
export default async ({ page, say, nap, ev }) => {
  const cdp = await page.context().newCDPSession(page);
  await nap(SPEED_WAIT * 1000);
  await ev(watch);
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: 400 });
  const whole = 'hero.max = hero.hp = 1e9;';
  const plan = SPEED.includes(':')
    ? SPEED.split(/\s+/).map((x) => x.split(':'))
    : SPEED_PLACE.split(/\s+/).flatMap((p) => SPEED.split(/\s+/).map((m, k) => [k ? '' : p, m]));
  for (const [where, m] of plan) {
    const [id, face = ''] = where.split('/');
    if (where) say('place', where, await ev(`Object.assign(night, { id: '${id}', kind: 'night', face: '${face}' }); begin(); TT.bot(true); place.id + ', army ' + nA`));
    const last = m === 'giant',
      all = m === 'all',
      won = m === 'won', // the last wave of a won night breaks everybody while the camera goes up
      sec = all ? 110 : won ? 170 : +m;
    if (all) await ev(together);
    await ev(jump(last ? await ev('dir.script.find((l) => l[2]?.main)[0]') : sec, last));
    for (let k = 0; k < 60; k++) {
      const done = await ev(
        `(() => { ${whole} if (${m === 'giant' ? 'dir.main' : `run >= ${sec} - 1.5`}) return true; TT.play(${m === 'giant' ? 5 : `Math.min(10, Math.max(0.1, ${sec} - 1.5 - run))`}); return false; })()`,
      );
      if (done) break;
    }
    if (m === 'giant') await ev(`${whole} TT.play(6)`);
    if (all) {
      say('together', await ev('globalThis.allAtOnce()'));
      await ev('TT.play(4)');
    }
    await ev('load.set(1); load.calm = 0'); // the way there has cost pictures: begin at full size, and see where it settles
    if (+m !== 0) await nap(1500);
    if (won) await ev('giants.length = 0; events.wx = hero.x; events.wz = hero.z; winT = 0');
    await ev(`${whole} SPD.frames = []; SPD.made = []; SPD.on = true; gpu.report(); gpu.on = true; 0`);
    if (!SPEED_FAST) await cdp.send('Profiler.start');
    const t0 = await ev(`(() => { const t = performance.now(); while (performance.now() - t < 6); return t; })()`);
    for (let k = 0; k < (won ? 4 : +SPEED_FOR); k++) {
      if (all && k % 2 === 0) say(await ev('globalThis.allAtOnce() + ", " + globalThis.greatRing()'));
      await nap(1000);
      await ev(`${whole} 0`);
    }
    const prof = SPEED_FAST ? null : (await cdp.send('Profiler.stop')).profile,
      d = JSON.parse(
        await ev(
          `(() => { SPD.on = gpu.on = false; return JSON.stringify({ f: SPD.frames, made: SPD.made, gpu: gpu.report(), i: { run: run | 0, nA, visible, awake: awc.subarray(0, CC).reduce((a, b) => a + b, 0), scale: +scale.toFixed(2), size: W + 'x' + H, giants: giants.length, kills } }); })()`,
        ),
      );
    const f = d.f.slice(2),
      dt = f.map((x) => x[1]),
      names = {};
    for (const x of f) for (const k in x[2]) (names[k] ||= []).push(x[2][k]);
    say(
      `══ ${m}: ${(1000 / (dt.reduce((a, b) => a + b, 0) / dt.length)).toFixed(1)} pictures per second, middle ${pct(dt, 0.5).toFixed(1)} ms, slowest 5% ${pct(dt, 0.95).toFixed(1)}, slowest 1% ${pct(dt, 0.99).toFixed(1)}, worst ${pct(dt, 1).toFixed(0)} ms  ${JSON.stringify(d.i)}`,
    );
    console.log(
      '  parts   ' +
        Object.entries(names)
          .map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / f.length, Math.max(...v)])
          .filter((x) => x[1] > 0.04 || x[2] > 3)
          .sort((a, b) => b[1] - a[1])
          .map((x) => `${x[0].trim()} ${x[1].toFixed(2)} (${x[2].toFixed(1)})`)
          .join(', '),
    );
    console.log('  chip    ' + d.gpu);
    let at = null; // time of each sample, and which functions are on the stack
    if (prof) {
      const node = new Map(prof.nodes.map((n) => [n.id, n])),
        up = new Map();
      for (const n of prof.nodes) for (const c of n.children || []) up.set(c, n.id);
      const nm = (n) => n.callFrame.functionName || `(${(n.callFrame.url || '').split('/').pop()}:${n.callFrame.lineNumber + 1})`,
        own = {},
        all = {};
      let t = prof.startTime;
      at = [];
      let total = 0,
        sync = 0;
      prof.samples.forEach((id, k) => {
        const w = prof.timeDeltas[k] / 1000;
        t += prof.timeDeltas[k];
        total += w;
        const n = node.get(id),
          st = new Set();
        for (let q = id; q; q = up.get(q)) st.add(nm(node.get(q)));
        own[nm(n)] = (own[nm(n)] || 0) + w;
        for (const s of st) all[s] = (all[s] || 0) + w;
        at.push([t / 1000, w, nm(n), st]);
      });
      const top = (o, n, not) =>
        Object.entries(o)
          .filter(([k]) => !not.test(k))
          .sort((a, b) => b[1] - a[1])
          .slice(0, n)
          .map(([k, v]) => `${k} ${(v / f.length).toFixed(2)}`)
          .join(', ');
      console.log('  own     ' + top(own, 22, /^\(idle\)|^\(program\)/));
      console.log(
        '  program ' + ((own['(program)'] || 0) / f.length).toFixed(2) + ', garbage ' + ((own['(garbage collector)'] || 0) / f.length).toFixed(2),
      );
      // the two clocks: the burning loop above stands at t0 of the page
      const burn = at.find((x) => x[2] !== '(idle)' && x[2] !== '(program)' && x[0] > at[0][0]);
      at.off = burn ? burn[0] - t0 : 0;
    }
    f.map((x, k) => [k, x])
      .sort((a, b) => b[1][1] - a[1][1])
      .slice(0, 7)
      .forEach(([k, x]) => {
        const e = x[0],
          s = e - x[1],
          inside = Object.entries(x[2])
            .filter((q) => q[1] > 1.5)
            .sort((a, b) => b[1] - a[1])
            .map((q) => `${q[0].trim()} ${q[1].toFixed(1)}`)
            .join(', '),
          made = d.made.filter((q) => q[0] >= s - 1 && q[0] <= e + 1);
        let who = '';
        if (at) {
          const o = {};
          for (const q of at) if (q[0] - at.off >= s && q[0] - at.off < e) o[q[2]] = (o[q[2]] || 0) + q[1];
          who = Object.entries(o)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 7)
            .map((q) => `${q[0]} ${q[1].toFixed(1)}`)
            .join(', ');
        }
        console.log(
          `  slow ${x[1].toFixed(0).padStart(4)} ms at ${((s - f[0][0]) / 1000).toFixed(1)} s | ${inside} | ${who}${
            made.length
              ? ' | made: ' +
                made
                  .slice(0, 6)
                  .map((q) => `${q[1]} ${q[2]} ${q[3]}`)
                  .join('; ') +
                (made.length > 6 ? ` … ${made.length}` : '')
              : ''
          }`,
        );
      });
    const sum = {};
    for (const q of d.made) sum[q[1] + ' ' + q[3]] = (sum[q[1] + ' ' + q[3]] || 0) + 1;
    if (d.made.length)
      console.log(
        '  made during play: ' +
          Object.entries(sum)
            .map(([k, v]) => `${v}× ${k}`)
            .slice(0, 12)
            .join('; '),
      );
  }
};
