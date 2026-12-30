// node tools/trailer.mjs [--sound=music.wav] [--out=film.mp4] [--short=short.mp4] [--work=folder] [--shots=a,b] [--peek=2]
// Makes the trailer out of the game itself, as an .mp4 (H.264 and AAC) that plays everywhere. No screen is recorded: the game makes one step of 1/60 s and one
// picture after the other, however long that takes, so nothing is ever dropped. The shots are in trailer-shots.js, how one is made in trailer-kit.js.
//   Every shot is kept in the work folder. After a change make only the changed ones again: --shots=ring,walker   (nothing after it: --shots= only joins the parts)
//   --short    a second film for messages: the seconds SHORT of the long one, 1280 × 720 and small
//   --whole    makes that second film out of all of it, for the README: --shots= --whole --shortbits=2400000 --short=docs/trailer.mp4
//   --peek=2   no film: small pictures, 2 for each second of the chosen shots, into <work>/peek
//   --cues     only writes <work>/cues.json: when what is seen, for whoever makes the sound
// The browser is the Edge that every Windows has (the one from Playwright has no H.264), with an empty profile of its own and without the internet.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { root } from './files.mjs';
import { chromium, take } from './browser.mjs';
import { orphan, claim } from './line.mjs';
import { mp4 } from './trailer-mp4.mjs';

const arg = (n, d) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || `--${n}=${d ?? ''}`).slice(n.length + 3),
  has = (n) => process.argv.some((a) => a === `--${n}` || a.startsWith(`--${n}=`)),
  work = path.resolve(arg('work', path.join(os.tmpdir(), 'twenty-thousand-film'))),
  out = path.resolve(arg('out', path.join(root, 'dist', 'twenty-thousand-trailer.mp4'))),
  peek = +arg('peek', 0),
  t0 = Date.now(),
  say = (...m) => console.log(((Date.now() - t0) / 1000).toFixed(1), ...m),
  RATE = 60,
  SHORT = has('whole')
    ? [[0, 60]]
    : [
        [18, 22],
        [42, 59],
      ]; // the first ring; the stolen colours, the Emperor, the title. All on a bar of the music, so that it goes on without a break
fs.mkdirSync(path.join(work, 'peek'), { recursive: true });
setInterval(() => orphan() && process.exit(1), 1000);

const type = await chromium();
await take(false, 900000, +arg('max', 170));
setTimeout(() => (say('gave up'), process.exit(1)), +arg('max', 170) * 1000);
// the browser before may still hold its folder for a moment: then the next one is taken
let folder = 1;
while (
  !(await claim(`film-${folder}`)) ||
  Date.now() - (fs.statSync(path.join(work, `profile${folder}`, 'left'), { throwIfNoEntry: false })?.mtimeMs ?? 0) < 6000
)
  folder++;
process.on('exit', () => fs.writeFileSync(path.join(work, `profile${folder}`, 'left'), ''));
const b = await type.launchPersistentContext(path.join(work, `profile${folder}`), {
    channel: 'msedge',
    viewport: { width: 1920, height: 1080 },
    offline: true,
    args: ['--headless=new', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--disable-background-timer-throttling'],
  }),
  page = b.pages()[0] || (await b.newPage());
page.on('console', (m) => /GPU stall/.test(m.text()) || say('page:', m.text().slice(0, 300)));
page.on('pageerror', (e) => say('ERROR', e.message, (e.stack || '').slice(0, 500)));
// the same chance every time: a film that is made again shows the same
await page.addInitScript(() => {
  let s = 1;
  window.filmSeed = (v) => (s = (v * 7919 + 13) | 0);
  Math.random = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
});
await page.goto(pathToFileURL(path.resolve(arg('game', path.join(root, 'dist', 'twenty-thousand.html')))).href);
await page.waitForFunction(() => window.TT);
const tool = (f) => fs.readFileSync(path.join(root, 'tools', f), 'utf8');
for (const f of ['trailer-kit.js', 'trailer-shots.js']) await page.evaluate((c) => (TT.eval(c), (FILM.seed = window.filmSeed), 0), tool(f));

const all = await page.evaluate(() => FILM.shots.map(({ name, from, to }) => ({ name, from, to })).sort((a, b) => a.from - b.from));
all.forEach((s, k) => k && s.from !== all[k - 1].to && say(`NOT CLOSED: ${all[k - 1].name} ends at ${all[k - 1].to}, ${s.name} begins at ${s.from}`));
fs.writeFileSync(path.join(work, 'cues.json'), JSON.stringify(await page.evaluate(() => FILM.cues()), null, 1));
const chosen = has('cues') ? [] : has('shots') ? all.filter((s) => arg('shots').split(',').includes(s.name)) : all;

// what the page needs to turn pictures and sound into parts of a film
await page.evaluate(() => {
  window.filmText = (blob) =>
    new Promise((ok) => {
      const r = new FileReader();
      r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1));
      r.readAsDataURL(blob);
    });
  // add(canvas) for every picture, then end() → [[bytes, 1 for a key picture], …]; the data itself goes out through filmPart
  window.filmPictures = (width, height, rate, bitrate) => {
    const sizes = [];
    let chunks = [],
      full = 0,
      failed = null,
      n = 0;
    const send = async () => {
        const blob = new Blob(chunks);
        chunks = [];
        full = 0;
        await filmPart({ data: await filmText(blob) });
      },
      enc = new VideoEncoder({
        output: (c, m) => {
          const d = new Uint8Array(c.byteLength);
          c.copyTo(d);
          chunks.push(d);
          full += d.length;
          sizes.push([d.length, c.type === 'key' ? 1 : 0]);
          const q = m?.decoderConfig;
          if (q?.description)
            filmPart({ head: { avcC: [...new Uint8Array(q.description.buffer || q.description)], colour: q.colorSpace?.toJSON?.() ?? null } });
        },
        error: (e) => (failed = e),
      });
    enc.configure({
      codec: 'avc1.64002a',
      width,
      height,
      framerate: rate,
      bitrate,
      bitrateMode: 'variable',
      latencyMode: 'quality',
      hardwareAcceleration: 'prefer-hardware',
      avc: { format: 'avc' },
    });
    return {
      async add(cv) {
        if (failed) throw failed;
        const f = new VideoFrame(cv, { timestamp: Math.round((n * 1e6) / rate), duration: Math.round(1e6 / rate) });
        enc.encode(f, { keyFrame: n++ % 120 === 0 });
        f.close();
        while (enc.encodeQueueSize > 3) await new Promise((ok) => setTimeout(ok));
        if (full > 4e6) await send();
      },
      async end() {
        await enc.flush();
        enc.close();
        if (failed) throw failed;
        await send();
        return sizes;
      },
    };
  };
  // a .wav, or only some seconds of it one after the other, as AAC
  window.filmSound = async (wav, pieces) => {
    const raw = Uint8Array.from(atob(wav), (c) => c.charCodeAt(0)),
      a = await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(raw.buffer),
      spans = (pieces || [[0, a.length / 48000]]).map((p) => p.map((v) => Math.round(v * 48000))),
      all = spans.reduce((n, [p, q]) => n + q - p, 0),
      soft = 480, // so many samples over which one piece goes into the next
      pcm = [0, 1].map((c) => {
        const o = new Float32Array(all),
          d = a.getChannelData(Math.min(c, a.numberOfChannels - 1));
        let at = 0;
        for (const [p, q] of spans) {
          for (let k = 0; k < q - p; k++) o[at + k] += (d[p + k] || 0) * (at ? Math.min(1, k / soft) : 1);
          at += q - p;
          for (let k = 0; k < soft && at < all; k++) o[at + k] += (d[q + k] || 0) * (1 - k / soft);
        }
        if (pieces) for (let k = 0; k < 28800; k++) o[all - 1 - k] *= k / 28800;
        return o;
      }),
      out = [];
    let head = null;
    const enc = new AudioEncoder({
      output: (c, m) => {
        const d = new Uint8Array(c.byteLength);
        c.copyTo(d);
        out.push([...d]);
        const q = m?.decoderConfig?.description;
        if (q) head = [...new Uint8Array(q.buffer || q)];
      },
      error: (e) => console.log('sound: ' + e),
    });
    enc.configure({ codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 });
    for (let at = 0; at < all; at += 4800) {
      const n = Math.min(4800, all - at),
        data = new Float32Array(n * 2);
      for (let c = 0; c < 2; c++) data.set(pcm[c].subarray(at, at + n), c * n);
      const timestamp = Math.round((at / 48000) * 1e6);
      enc.encode(new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp, data }));
    }
    await enc.flush();
    return { head, out, samples: all };
  };
});

let sink = null;
await page.exposeBinding('filmPart', (_, m) => sink(m));
for (const s of chosen) {
  const t1 = Date.now(),
    parts = [];
  let head = null;
  sink = (m) => {
    if (m.jpg) return fs.writeFileSync(path.join(work, 'peek', `${m.name}.jpg`), Buffer.from(m.jpg, 'base64'));
    if (m.head) head = m.head;
    if (m.data) parts.push(Buffer.from(m.data, 'base64'));
  };
  const sizes = await page.evaluate(
    async ({ name, from, peek, RATE, bits }) => {
      if (peek) {
        const c = document.createElement('canvas'),
          g = c.getContext('2d');
        c.width = 960;
        c.height = 540;
        await FILM.make(name, async (cv, k, n) => {
          if (k % Math.round(RATE / peek) && k !== n - 1) return k % 20 || new Promise((ok) => setTimeout(ok));
          g.drawImage(cv, 0, 0, 960, 540);
          const jpg = await filmText(await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.88)));
          await filmPart({ jpg, name: `${(from + k / RATE).toFixed(2).padStart(5, '0')}-${name}` });
        });
        return [];
      }
      const film = filmPictures(1920, 1080, RATE, bits);
      await FILM.make(name, (cv) => film.add(cv));
      return film.end();
    },
    { name: s.name, from: s.from, peek, RATE, bits: +arg('bits', 16e6) },
  );
  if (!peek) {
    fs.writeFileSync(path.join(work, s.name + '.h264'), Buffer.concat(parts));
    fs.writeFileSync(path.join(work, s.name + '.json'), JSON.stringify({ ...head, sizes }));
  }
  say(
    s.name,
    `${s.from} to ${s.to} s, made in`,
    ((Date.now() - t1) / 1000).toFixed(1),
    's',
    (await page.evaluate(() => TT.eval('[...faults].join(" | ")'))) || '',
  );
}

// all parts in a row, with the sound
if (!peek && !has('cues')) {
  const missing = all.filter((s) => !fs.existsSync(path.join(work, s.name + '.json')));
  if (missing.length) say('no film yet, still missing:', missing.map((s) => s.name).join(' '));
  else {
    const video = all.map((s) => ({
      ...JSON.parse(fs.readFileSync(path.join(work, s.name + '.json'))),
      data: fs.readFileSync(path.join(work, s.name + '.h264')),
    }));
    const wav = arg('sound') && fs.readFileSync(arg('sound')).toString('base64'),
      song = (pieces) => (wav ? page.evaluate(([w, p]) => filmSound(w, p), [wav, pieces]) : null),
      write = (file, o) => {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, mp4({ rate: RATE, ...o }));
        const n = o.video.reduce((n, v) => n + v.sizes.length, 0) / RATE;
        say(file, (fs.statSync(file).size / 1e6).toFixed(1), 'MB,', n, 's', o.sound ? 'with sound' : 'without sound');
      };
    write(out, { video, sound: await song(null), width: 1920, height: 1080 });
    if (arg('short')) {
      // the pictures of the long film once more, smaller
      const parts = [];
      let head = null;
      sink = (m) => (m.head && (head = m.head), m.data && parts.push(Buffer.from(m.data, 'base64')));
      await page.evaluate(
        ([RATE, bits]) => {
          window.small = filmPictures(1280, 720, RATE, bits);
        },
        [RATE, +arg('shortbits', 5e6)],
      );
      for (const [from, to] of SHORT)
        for (const [k, s] of all.entries()) {
          if (s.to <= from || s.from >= to) continue;
          const { avcC, sizes, data } = video[k];
          await page.evaluate(
            async ({ avcC, sizes, data, a, b }) => {
              const raw = Uint8Array.from(atob(data), (c) => c.charCodeAt(0)),
                cv = (window.smallCanvas ||= Object.assign(document.createElement('canvas'), { width: 1280, height: 720 })),
                g = cv.getContext('2d', { alpha: false }),
                ready = [];
              let failed = null,
                at = 0,
                n = 0;
              const dec = new VideoDecoder({ output: (f) => ready.push(f), error: (e) => (failed = e) }),
                use = async () => {
                  while (ready.length) {
                    const f = ready.shift();
                    g.imageSmoothingQuality = 'high';
                    if (n >= a && n < b) g.drawImage(f, 0, 0, 1280, 720);
                    f.close();
                    if (n >= a && n++ < b) await small.add(cv);
                    else if (n < a) n++;
                  }
                };
              dec.configure({ codec: 'avc1.64002a', description: new Uint8Array(avcC) });
              for (const [k, [size, key]] of sizes.entries()) {
                if (failed) throw failed;
                dec.decode(new EncodedVideoChunk({ type: key ? 'key' : 'delta', timestamp: k * 1000, data: raw.subarray(at, at + size) }));
                at += size;
                while (dec.decodeQueueSize > 4) await new Promise((ok) => setTimeout(ok));
                await use();
              }
              await dec.flush();
              await use();
              dec.close();
            },
            { avcC, sizes, data: data.toString('base64'), a: Math.round((from - s.from) * RATE), b: Math.round((to - s.from) * RATE) },
          );
        }
      const sizes = await page.evaluate(() => small.end());
      write(path.resolve(arg('short')), {
        video: [{ ...head, sizes, data: Buffer.concat(parts) }],
        sound: await song(SHORT),
        width: 1280,
        height: 720,
      });
    }
  }
}
process.exit(0);
