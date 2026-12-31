// What feels like a hang? SEC=40 FROM=120 node tools/look.mjs dist/twenty-thousand.html tools/hangs.mjs 1920x945 --alone --max=80
// Plays a night in real time and tells apart: pictures that came late (and what ran in them), pictures that were stopped or slowed on purpose, and holes in the
// music. The mean speed of tools/speed.mjs shows none of these.
// FROM: second of the night, REAL=1: from just before the giant until after his end, GIANT=1: everything at once, PLACE=pit, PROF=0: without the profile (truer
// times), THR=2: a processor half as fast, WHY=1: what happened before each hole in the music, SHOW: how many late pictures are listed
const { SEC = '85', FROM = '0', PLACE = 'pit', PROF = '1', LATE = '24', SEED = '', THR = '1', GIANT = '', REAL = '' } = process.env;
let from = +FROM;
const watch = `(() => {
  const now = () => performance.now(), P = (window.HG = { on:false, cur:{}, frames:[], ev:[], held:[], gaps:[], made:[], shut:[], aud:[], pend:0 });
  const add=(k,t)=>(P.cur[k]=(P.cur[k]||0)+t);
  const timed=(k,f)=>function(...a){const t=now();try{return f.apply(this,a)}finally{add(k,now()-t)}};
  step=timed('step',step);draw=timed('draw',draw);hud=timed('hud',hud);follow=timed('follow',follow);prepare=timed('prepare',prepare);
  musterArmy=timed(' muster',musterArmy);drawArmy=timed(' army',drawArmy);crowd=timed(' crowd',crowd);
  const am=score.ahead.bind(score);score.ahead=(...a)=>{const t=now();const c=snd.now();P.aud.push([t,c]);try{return am(...a)}finally{add('music',now()-t)}};
  for(const n in ears){ if(!/^(step|draw|frame|hud|picture|light|drawn)$/.test(n)) ears[n].unshift({f:()=>{if(P.on)P.ev.push([now(),n])},order:-1e9}); for(const l of ears[n]) l.f=timed(' on '+n,l.f); }
  const g0=snd.gap;snd.gap=(t,s)=>{if(P.on)P.gaps.push([now(),s]);return g0(t,s)};
  const note=(o,name)=>{const f=o[name];if(f)o[name]=function(...a){if(!P.on)return f.apply(this,a);const t=now(),r=f.apply(this,a);P.made.push([t,name,now()-t]);return r}};
  for(const n of ['createTexture','createBuffer','createProgram','renderbufferStorageMultisample','texImage2D','texStorage2D','readPixels','finish','linkProgram','getProgramParameter','bufferData'])note(gl,n);
  note(CanvasRenderingContext2D.prototype,'getImageData');
  P.mus=[];const an=snd.ctx&&snd.desk&&(()=>{const a=snd.ctx.createAnalyser();a.fftSize=1024;snd.desk.music.in.connect(a);return a})();const buf=new Float32Array(1024);
  P.listen=()=>{if(!P.an&&snd.ctx&&snd.desk){P.an=snd.ctx.createAnalyser();P.an.fftSize=1024;snd.desk.music.in.connect(P.an)}if(P.an){P.an.getFloatTimeDomainData(buf);let q=0;for(const x of buf)q+=x*x;P.mus.push([now(),Math.sqrt(q/1024),run])}};
  let last=now(),was=null;
  const go=(t)=>{requestAnimationFrame(go);if(P.on){P.listen();P.frames.push([t,t-last,P.cur,stop>0?1:0,slow,run,buildingN()]);}last=t;P.cur={}};
  const buildingN=()=>building.length;
  requestAnimationFrame(go);
  new PerformanceObserver((l)=>{for(const e of l.getEntries())if(P.on)P.shut.push([e.startTime,e.duration])}).observe({entryTypes:['longtask']});
})()`;
export default async ({ page, say, nap, ev }) => {
  const cdp = await page.context().newCDPSession(page);
  await nap(3500);
  say(
    await ev(
      `${SEED ? `score.seed(${SEED});` : ''} [navigator.userAgent.match(/Chrome.[0-9.]+/)[0], devicePixelRatio, W, H, 'pb' + (!!snd.ctx?.playbackStats) + (!!snd.ctx?.playoutStats), building.length].join(' ')`,
    ),
  );
  await ev(watch);
  if (+PROF) {
    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
  }
  await ev(`Object.assign(night,{id:'${PLACE}',kind:'night',face:''}); snd.start(); begin(); TT.bot(true); 0`);
  if (REAL) from = (await ev('dir.script.find((l)=>l[2]?.main)[0]')) - 9;
  if (from) {
    const { jump } = await import('./speed.mjs');
    await ev(jump(from));
    for (let k = 0; k < 40; k++) {
      if (await ev(`(()=>{hero.max=hero.hp=1e9;if(run>=${from}-1)return true;TT.play(3);return false})()`)) break;
    }
    await nap(1500);
  }
  await ev('HG.on=true;gpu.on=false;HG.t0=performance.now();0');
  if (+THR > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +THR });
  if (GIANT) {
    const { together } = await import('./speed.mjs');
    await ev(together);
  }
  if (+PROF) await cdp.send('Profiler.start');
  const t0 = await ev(`(()=>{const t=performance.now();while(performance.now()-t<6);return t})()`);
  for (let k = 0; k < +SEC; k++) {
    await nap(1000);
    if (REAL && k === +SEC - 8) say('dies', await ev(`(()=>{const g=giants.find(g=>g.alive);if(!g)return 'none';partWith(g);return g.kind})()`));
    if (GIANT) {
      if (k === 1) say('together', await ev('globalThis.allAtOnce()'));
      else if (k % 3 === 2) await ev('globalThis.greatRing()');
      if (k === 10) say('heart', await ev(`(()=>{const g=giants.find(g=>g.alive);if(!g)return 'none';partWith(g);return g.K&&g.kind||'gone'})()`));
    }
    await ev(`hero.max=hero.hp=1e9; hero.again=0; if(pending&&typeof payChoice==='function'&&k0(${k}))payChoice(); 0`.replace(/k0\(\d+\)/, 'true'));
  }
  const prof = +PROF ? (await cdp.send('Profiler.stop')).profile : null;
  const d = JSON.parse(
    await ev(
      `(()=>{HG.on=false;const c=snd.ctx;const pb=c&&(c.playbackStats||c.playoutStats);return JSON.stringify({...HG,pb:pb?pb.toJSON?pb.toJSON():{}:null,lat:c&&[c.baseLatency,c.outputLatency],chip:load.ms,cpu:stat.cpu,mem:performance.memory&&performance.memory.usedJSHeapSize/1e6,q:load.q,run,kills,nA})})()`,
    ),
  );
  const f = d.frames.slice(3);
  const tot = (f.at(-1)[0] - f[0][0]) / 1000;
  let at = null;
  if (prof) {
    const node = new Map(prof.nodes.map((n) => [n.id, n])),
      up = new Map();
    for (const n of prof.nodes) for (const c of n.children || []) up.set(c, n.id);
    const nm = (n) => n.callFrame.functionName || '(:' + (n.callFrame.lineNumber + 1) + ')';
    let t = prof.startTime;
    at = [];
    prof.samples.forEach((id, k) => {
      t += prof.timeDeltas[k];
      let s = [];
      for (let q = id; q && s.length < 4; q = up.get(q)) s.push(nm(node.get(q)));
      at.push([t / 1000, prof.timeDeltas[k] / 1000, s[0], s.slice(0, 3).join('<')]);
    });
    const burn = at.find((x) => x[2] !== '(idle)' && x[2] !== '(program)');
    at.off = burn[0] - t0;
  }
  const late = f.filter((x) => x[1] > +LATE);
  const heldF = f.filter((x) => x[3]).length;
  // runs of held pictures
  let runs = [],
    c = 0;
  for (const x of f) {
    if (x[3]) c++;
    else if (c) {
      runs.push(c);
      c = 0;
    }
  }
  const slowF = f.filter((x) => x[4] < 0.9).length;
  say(
    `══ ${PLACE} from ${FROM}: ${tot.toFixed(0)} s, ${(f.length / tot).toFixed(1)} per s, q ${d.q}, chip ${d.chip.toFixed(1)} ms, cpu ${d.cpu.toFixed(1)} ms, kills ${d.kills}, army ${d.nA}, run ${d.run.toFixed(0)} | late >${LATE} ms: ${late.length}; >40: ${f.filter((x) => x[1] > 40).length}; >70: ${f.filter((x) => x[1] > 70).length}; >120: ${f.filter((x) => x[1] > 120).length}; worst ${Math.max(...f.map((x) => x[1])).toFixed(0)}`,
  );
  say(
    `deliberate: picture held in ${((100 * heldF) / f.length).toFixed(1)}% of pictures, ${runs.length} times, longest ${Math.max(0, ...runs)} pictures; over 5 pictures: ${runs.filter((x) => x > 5).length}; slowed ${((100 * slowF) / f.length).toFixed(1)}%; music cut ${d.gaps.length} times, together ${d.gaps.reduce((a, b) => a + b[1], 0).toFixed(1)} s, longest ${Math.max(0, ...d.gaps.map((x) => x[1])).toFixed(2)}`,
  );
  // sound clock against the real clock: jumps mean the sound stood still
  let drift = [];
  for (let i = 1; i < d.aud.length; i++) {
    const a = d.aud[i - 1],
      b = d.aud[i];
    drift.push([b[0], (b[0] - a[0]) / 1000, b[1] - a[1]]);
  }
  const gapA = drift.filter((x) => x[1] > 0.2);
  say(
    `music planned: longest pause between two plannings ${(1000 * Math.max(...drift.map((x) => x[1]))).toFixed(0)} ms, over 200 ms: ${gapA.length}; sound clock lost ${(((d.aud.at(-1)[0] - d.aud[5][0]) / 1000 - (d.aud.at(-1)[1] - d.aud[5][1])) * 1000).toFixed(0)} ms; stats ${JSON.stringify(d.pb)} latency ${JSON.stringify(d.lat)}`,
  );
  {
    const v = d.mus
        .map((x) => x[1])
        .filter((x) => x > 1e-4)
        .sort((a, b) => a - b),
      mid = v[v.length >> 1] || 0;
    let holes = [],
      a = null;
    for (const m of d.mus) {
      if (m[1] < mid * 0.12) {
        a ??= m;
      } else if (a) {
        if (m[0] - a[0] > 150) holes.push([m[0] - a[0], a[2], a[0]]);
        a = null;
      }
    }
    holes.sort((x, y) => y[0] - x[0]);
    say(
      `the music itself (level ${mid.toFixed(4)}): ${holes.length} holes over 0.15 s, together ${(holes.reduce((s, x) => s + x[0], 0) / 1000).toFixed(1)} s; longest ${holes
        .slice(0, 6)
        .map((x) => (x[0] / 1000).toFixed(2) + ' at ' + x[1].toFixed(0))
        .join(', ')}`,
    );
    if (process.env.WHY)
      for (const x of holes.slice(0, 4))
        console.log(
          '   hole',
          x[0].toFixed(0),
          'ms:',
          [
            ...new Set(
              d.ev
                .filter((q) => q[0] > x[2] - 1500 && q[0] < x[2] + x[0] && !/^(kill|jade|beat|halfsecond|gem|lights)$/.test(q[1]))
                .map((q) => q[1] + '@' + ((q[0] - x[2]) / 1000).toFixed(1)),
            ),
          ]
            .slice(0, 30)
            .join(' '),
        );
  }
  const who = (s, e) => {
    if (!at) return '';
    const o = {};
    for (const q of at) if (q[0] - at.off >= s && q[0] - at.off < e) o[q[3]] = (o[q[3]] || 0) + q[1];
    return Object.entries(o)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map((q) => q[0] + ' ' + q[1].toFixed(1))
      .join(', ');
  };
  late
    .sort((a, b) => b[1] - a[1])
    .slice(0, +(process.env.SHOW || 22))
    .forEach((x) => {
      const e = x[0],
        s = e - x[1];
      const evs = [...new Set(d.ev.filter((q) => q[0] > s - 80 && q[0] <= e + 2).map((q) => q[1]))].slice(0, 8).join(' ');
      const mk = {};
      for (const q of d.made) if (q[0] >= s - 1 && q[0] <= e + 1 && (q[2] > 0.6 || /create|link|tex|render/.test(q[1]))) mk[q[1]] = (mk[q[1]] || 0) + q[2];
      console.log(
        `  ${x[1].toFixed(0).padStart(4)} ms run ${x[5].toFixed(1)}${x[6] ? ' building ' + x[6] : ''} | ${Object.entries(x[2])
          .filter((q) => q[1] > 1.5)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 7)
          .map((q) => q[0].trim() + ' ' + q[1].toFixed(1))
          .join(', ')} | ${who(s, e)} | ev: ${evs}${
          Object.keys(mk).length
            ? ' | gl ' +
              Object.entries(mk)
                .map((q) => q[0] + ' ' + q[1].toFixed(1))
                .join(', ')
            : ''
        }`,
      );
    });
};
