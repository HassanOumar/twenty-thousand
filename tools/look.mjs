// node tools/look.mjs <page.html> <steps.mjs> [1920x1080] [--alone] [--max=60] [--fresh]
// steps.mjs: export default async ({ page, shot, say, nap, ev, fps, key }) => { … }   Pictures go next to steps.mjs (keep that file outside of the project).
//   ev('hero.hp')  runs code inside the game     fps(90)  measures 90 pictures     key('KeyW', 800)  holds a key for 800 ms
//   --quiet  like --alone, and no simulation or check either: the processor and the graphics chip share their power, so only this tells what a player
//            sees. Every other test waits meanwhile: use it rarely, and for less than a minute.
//   --alone  no other browser runs: use it for speed     --fresh  no shaders from earlier runs, like a first visit: use it to look for stumbling
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { take, open } from './browser.mjs';
import { orphan, turn, ROOM } from './line.mjs';
const [file, steps, ...more] = process.argv.slice(2),
  alone = more.includes('--alone') || more.includes('--quiet'),
  lim = +((more.find((m) => m.startsWith('--max=')) || '').slice(6) || 60),
  [width, height] = (more.find((m) => /^\d+x\d+$/.test(m)) || '1920x1080').split('x').map(Number);
// the long run first: while it goes on, nobody else has to wait
if (more.includes('--quiet') && ROOM.long) await turn('long', { size: ROOM.long, wait: 900000 });
await take(alone, more.includes('--quiet') ? 900000 : 230000, lim);
if (more.includes('--quiet')) await Promise.all(['node', 'check'].map((r) => turn(r, { size: ROOM[r], wait: 60000 }))); // a long simulation in the way: give up, all others wait behind this one
const t = Date.now(),
  say = (...m) => console.log(((Date.now() - t) / 1000).toFixed(1), ...m),
  quit = (c) => process.exit(c); // this also ends the browser, at once; asked politely it would take half a minute
setTimeout(() => {
  say(`gave up after ${lim} s`);
  quit(1);
}, lim * 1000);
setInterval(() => orphan() && quit(1), 1000);
// measures n pictures, inside the page
const pictures = (n) =>
  new Promise((ok) => {
    const d = [],
      t = performance.now();
    let i = 0,
      l = t;
    (function f() {
      const now = performance.now();
      if (i) d.push(now - l);
      l = now;
      if (++i <= n) return requestAnimationFrame(f);
      d.sort((a, b) => a - b);
      ok(`${n} pictures: ${((n * 1000) / (now - t)).toFixed(1)} per second, slowest 1%: ${d[Math.floor(d.length * 0.99)].toFixed(1)} ms`);
    })();
  });
try {
  const { page } = await open(file, { width, height, say, fresh: more.includes('--fresh') }),
    nap = (ms) => page.waitForTimeout(ms),
    { default: go } = await import(pathToFileURL(path.resolve(steps)).href);
  await go({
    page,
    say,
    nap,
    ev: (c) => page.evaluate((c) => TT.eval(c), c),
    key: async (k, ms = 60) => {
      await page.keyboard.down(k);
      await nap(ms);
      await page.keyboard.up(k);
    },
    shot: async (n) => {
      await page.screenshot({ path: path.join(path.dirname(path.resolve(steps)), n + '.png'), timeout: 20000 });
      say('picture', n);
    },
    fps: (n = 90) => page.evaluate(pictures, n),
  });
  quit(0);
} catch (e) {
  say('FAILED', e.message.slice(0, 600));
  quit(1);
}
