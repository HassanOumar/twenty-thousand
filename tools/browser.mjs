// The hidden browser for tests, with the real graphics chip. How many at once: tools/line.mjs. `alone` waits for all places (for measuring speed).
// Its shaders are kept from one run to the next (that is most of the time a start needs); everything else begins empty. `fresh` keeps nothing: a first visit.
import { mkdirSync, writeFileSync, linkSync, readFileSync, unlinkSync, rmSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { turn, claim, orphan, tickets, ROOM } from './line.mjs';

// Playwright is not part of the project: PLAYWRIGHT is the path to the index.mjs of playwright-core
export const chromium = async () => {
  if (!process.env.PLAYWRIGHT) throw new Error('set PLAYWRIGHT to the path of playwright-core/index.mjs');
  return (await import(pathToFileURL(process.env.PLAYWRIGHT).href)).chromium;
};
let giveBack = null;

export const free = () => {
  giveBack?.();
  giveBack = null;
};
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1)); // the ticket goes with the program, after the browser is gone
// seconds: how long the browser may stay open at most
export async function take(alone, wait = 230000, seconds = 60) {
  if (seconds > 120 && ROOM.long) giveBack = await turn('long', { wait: Infinity });
  else giveBack = await turn('browser', { size: alone ? ROOM.browser : 1, wait });
  if (alone && tickets('long') && !process.env.TT_TICKETS_LONG) console.log('NOT ALONE: a long run is open beside this one, the numbers are much too low');
}

// One folder for each browser that is open. What a page has stored is thrown away before each start, the built shaders stay (not with `fresh`).
// The browser before may still hold its files for a moment after its end: wait for that a little, then take the next folder instead.
async function profile(fresh) {
  const kind = fresh ? 'fresh-' : 'profile-',
    before = 'twenty-thousand-' + kind;
  let patience = 5000;
  for (let n = 1; n < 20; n++) {
    if (!(await claim(kind + n))) continue;
    const dir = path.join(tmpdir(), before + n);
    for (const t0 = Date.now(); ; await new Promise((r) => setTimeout(r, 250))) {
      if (emptied(dir, fresh)) {
        await tidy(kind, n);
        return dir;
      }
      if (Date.now() - t0 > patience) break;
    }
    patience = 1000;
  }
  return ''; // a folder of its own that nobody finds again
}
function emptied(dir, fresh) {
  const inner = path.join(dir, 'Default');
  try {
    if (fresh) rmSync(dir, { recursive: true, force: true });
    else if (existsSync(inner))
      for (const f of readdirSync(inner)) if (f !== 'GPUCache') rmSync(path.join(inner, f), { recursive: true, force: true });
    return true;
  } catch {
    return false;
  }
}
// folders beyond the third are only needed for a moment: whoever finds an unused one removes it
async function tidy(kind, mine) {
  for (const d of readdirSync(tmpdir())) {
    const n = d.startsWith('twenty-thousand-' + kind) ? +d.slice(16 + kind.length) : 0;
    if (n > 3 && n !== mine && (await claim(kind + n))) emptied(path.join(tmpdir(), d), true);
  }
}

export async function open(html, { width = 1920, height = 1080, say = console.log, fresh = false } = {}) {
  // When the tab dies, the browser leaves a record of it in this folder of the PC (nothing is sent anywhere); without one nobody can find out why.
  const dumps = path.join(tmpdir(), 'twenty-thousand-crashes');
  mkdirSync(dumps, { recursive: true });
  const type = await chromium(),
    root = path.join(process.env.LOCALAPPDATA, 'ms-playwright'),
    exe = readdirSync(root)
      .filter((d) => /^chromium-\d+$/.test(d))
      .map((d) => ['chrome-win64', 'chrome-win'].map((w) => path.join(root, d, w, 'chrome.exe')).find(existsSync))
      .filter(Boolean)
      .pop(),
    b = await type.launchPersistentContext(await profile(fresh), {
      executablePath: exe,
      viewport: { width, height },
      ignoreDefaultArgs: ['--disable-breakpad', '--disable-crash-reporter'],
      args: [
        '--enable-crash-reporter',
        '--crash-dumps-dir=' + dumps,
        '--headless=new',
        '--use-angle=d3d11',
        '--enable-gpu',
        '--ignore-gpu-blocklist',
        '--mute-audio',
        '--autoplay-policy=no-user-gesture-required',
      ],
    }),
    page = b.pages()[0] || (await b.newPage());
  page.on('crash', () => say('THE TAB DIED. Please keep the newest file in', path.join(dumps, 'reports'), 'and note what ran'));
  page.on('console', (m) => {
    if (!/GPU stall/.test(m.text())) say('page:', m.text().slice(0, 400));
  });
  page.on('pageerror', (e) => say('ERROR', e.message, (e.stack || '').slice(0, 400)));
  page.on('request', (r) => {
    if (!/^(file|blob|data|about):/.test(r.url())) say('OUTSIDE REQUEST', r.url());
  });
  await page.goto(pathToFileURL(path.resolve(html)).href);
  await page.waitForFunction(() => window.TT || !document.getElementById('game')?.isConnected); // the game begins a moment after the page is there
  return { b, page };
}
