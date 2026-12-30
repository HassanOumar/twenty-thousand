// One long sitting in real time: several nights in a row with their scenes and pages, the bot plays. Does anything grow, slow down or fall over?
//   node tools/look.mjs dist/twenty-thousand.html tools/sitting.mjs 1920x1080 --max=1290     MINUTES=20   NIGHTS="pit town river wall harbour palace"
// Prints a line for every minute: memory of the page (the least after tidying up) and of its three programs, memory of the graphics chip, what the chip still
// holds since the start, elements of the page, pictures per second, the slowest one, size of the picture, and where one is. All of it should stay level.
import { execFile } from 'node:child_process';
const { MINUTES = '20', NIGHTS = 'pit town river wall harbour palace' } = process.env;
const watch = `(() => {
  const W = (window.SIT = { n: 0, t0: performance.now(), worst: 0, at: '', slow: 0, gl: {}, scales: [] });
  for (const k of ['Texture', 'Buffer', 'Framebuffer', 'Renderbuffer', 'Program', 'VertexArray', 'Shader', 'Query']) {
    const make = gl['create' + k].bind(gl), drop = gl['delete' + k].bind(gl), made = new WeakSet();
    W.gl[k] = 0;
    gl['create' + k] = (...a) => { const o = make(...a); if (o) { W.gl[k]++; made.add(o); } return o; };
    gl['delete' + k] = (o) => { if (o && made.has(o)) { W.gl[k]--; made.delete(o); } drop(o); };
  }
  let last = performance.now();
  const go = () => {
    requestAnimationFrame(go);
    const n = performance.now(), d = n - last;
    last = n; W.n++;
    if (d > 100) W.slow++;
    if (d > W.worst) { W.worst = d; W.at = night.id + ' ' + state + (pages.at ? ' page ' + pages.at : '') + (stage.on ? ' scene' : '') + ' ' + run.toFixed(0) + ' s'; }
  };
  requestAnimationFrame(go);
  window.SITTELL = () => {
    const n = performance.now(), o = { fps: (W.n / (n - W.t0)) * 1000, worst: W.worst, at: W.at, slow: W.slow, gl: Object.entries(W.gl).filter((e) => e[1]).map((e) => e[0] + ' ' + e[1]).join(' '), scale, where: night.id + ' ' + state + (pages.at ? ' page ' + pages.at : ''), run: run | 0, kills, nA, sound: snd.on ? 'on' : 'off', ctx: snd.ctx?.state || '' };
    Object.assign(W, { n: 0, t0: n, worst: 0, at: '', slow: 0 });
    return JSON.stringify(o);
  };
})()`;
// memory of all programs of this browser, in MB: own memory, and what the graphics chip holds for them
const programs = (pid) =>
  new Promise((ok) => {
    const ask = `$a=Get-CimInstance Win32_Process -Filter "Name='chrome.exe'"; $ids=@(${pid}); do { $n=$ids.Count; $ids=@($ids + ($a | Where-Object { $ids -contains $_.ParentProcessId } | ForEach-Object { $_.ProcessId }) | Select-Object -Unique) } while ($ids.Count -gt $n); $r=$a | Where-Object { $ids -contains $_.ProcessId } | ForEach-Object { $k=if($_.CommandLine -match 'audio.mojom'){'sound'}elseif($_.CommandLine -match '--type=([a-z-]+)'){$Matches[1]}else{'browser'}; '{0} {1:n0}' -f $k,($_.PrivatePageCount/1MB) }; $g=(Get-Counter '\\GPU Process Memory(*)\\Total Committed' -ErrorAction SilentlyContinue).CounterSamples | Where-Object { $m=$_.InstanceName -match 'pid_(\\d+)_'; $m -and $ids -contains [int]$Matches[1] } | Measure-Object CookedValue -Sum; ($r | Sort-Object) -join ', '; 'chip {0:n0}' -f ($g.Sum/1MB)`;
    execFile('powershell', ['-NoProfile', '-Command', ask], { timeout: 40000 }, (e, out) =>
      ok(e ? 'no answer' : out.trim().replace(/\s*\r?\n/g, ', ')),
    );
  });
export default async ({ page, say, nap, ev }) => {
  const faults = [];
  page.on('pageerror', (e) => faults.push(e.message.slice(0, 160)));
  page.on('console', (m) => /error|GL_|lost|warn/i.test(m.type() + m.text()) && !/GPU stall/.test(m.text()) && faults.push(m.text().slice(0, 160)));
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  await nap(3000);
  await page.keyboard.press('Space');
  await ev(watch);
  const root = await new Promise((ok) => {
    execFile(
      'powershell',
      [
        '-NoProfile',
        '-Command',
        `(Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object { $_.ParentProcessId -eq ${process.pid} }).ProcessId`,
      ],
      (e, out) => ok(parseInt(out) || 0),
    );
  });
  const nights = NIGHTS.split(' ');
  let turn = 0,
    since = 0, // seconds on this page or in this scene
    was = '',
    least = 1e9,
    minute = 1;
  const next = () => ev(`stage.auto = true; TT.bot(true); night.id = '${nights[turn++ % nights.length]}'; begin(); 0`);
  await next();
  const t0 = Date.now(),
    visits = ['badges', 'gallery', 'book', 'shop', 'settings'];
  while (Date.now() - t0 < +MINUTES * 60000) {
    await nap(1000);
    const now = JSON.parse(await ev(`JSON.stringify({ s: state, page: pages.at || '', scene: !!stage.on, pending: !!pending })`)),
      key = now.s + now.page + now.scene;
    since = key === was ? since + 1 : 0;
    was = key;
    if (now.scene && since > 45) await page.keyboard.press('Space');
    else if (now.page && since === 6) {
      const visit = visits[turn % visits.length];
      if (now.page === 'after') await ev(`pages.open('${visit}', { from: 'map' }); 0`).catch((e) => faults.push(String(e).slice(0, 120)));
      else await next();
    } else if (!now.page && now.s !== 'play' && since > 60) await page.keyboard.press('Space');
    const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
    least = Math.min(least, m.JSHeapUsedSize / 1e6);
    if (Date.now() - t0 < minute * 60000) continue;
    const d = JSON.parse(await ev('SITTELL()'));
    say(
      `min ${minute}: ${d.where} ${d.run} s, broken ${d.kills} | page ${least.toFixed(0)} MB, elements ${m.Nodes}, listeners ${m.JSEventListeners} | ${await programs(root)} MB | since start: ${d.gl || 'nothing more'} | ${d.fps.toFixed(1)} pictures/s, worst ${d.worst.toFixed(0)} ms (${d.at}), over 100 ms: ${d.slow}, size ${d.scale.toFixed(2)} | sound ${d.sound} ${d.ctx} | faults ${faults.length}${faults.length ? ': ' + [...new Set(faults)].slice(0, 3).join(' / ') : ''}`,
    );
    least = 1e9;
    minute++;
  }
  say('over', `${turn} nights`, faults.length ? [...new Set(faults)].join('\n') : 'no faults');
};
