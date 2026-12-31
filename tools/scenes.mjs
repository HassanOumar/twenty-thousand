// Every scene of the tale as a strip of pictures, and how long painting one takes.
//   OUT=folder [ONLY=opening,after-pit] [N=6 pictures] [FROM=8 TO=12 seconds] [W=620 wide] node tools/look.mjs <game.html> tools/scenes.mjs 1280x720 --max=50
import fs from 'node:fs';
const { OUT, N = '6', ONLY = '', W = '620', FROM = '', TO = '' } = process.env;
export default async ({ say, nap, ev }) => {
  if (!OUT) return say('give OUT, a folder outside of the project');
  await nap(2500);
  fs.mkdirSync(OUT, { recursive: true });
  for (const n of ONLY ? ONLY.split(',') : await ev('taleList().map((q) => q.name)')) {
    // the last picture of the opening goes over into a running night and cannot be painted without one
    const r = await ev(`(() => {
      const s = stage.bound('${n}'), N = ${N}, W = ${W};
      if (!s) return null;
      const L = s.pics?.at(-1).wakes ? s.marks.at(-1) : s.len, a = ${FROM || 0}, b = ${TO || 'L'}, out = document.createElement('canvas');
      let g, h, worst = 0;
      for (let k = 0; k < N; k++) {
        const t = a + ((b - a) * (k + 0.6)) / N, was = performance.now(), p = stage.still((P) => s.draw(P, t, 0.016), W, '${n}');
        worst = Math.max(worst, k ? performance.now() - was : 0);
        if (!p) return null;
        if (!g) { h = Math.round((W * p.height) / p.width); out.width = W * N; out.height = h; g = out.getContext('2d'); }
        g.drawImage(p, k * W, 0, W, h);
        g.font = '16px sans-serif'; g.fillStyle = '#f0f'; g.fillText('${n} ' + t.toFixed(1), k * W + 8, 20);
      }
      return [s.len, worst, out.toDataURL('image/jpeg', 0.9)];
    })()`);
    if (!r) { say('no picture of', n); continue; }
    fs.writeFileSync(`${OUT}/${n}.jpg`, Buffer.from(r[2].split(',')[1], 'base64'));
    say(n, r[0].toFixed(1), 's long, one picture takes', r[1].toFixed(0), 'ms at most');
  }
};
