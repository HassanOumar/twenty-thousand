// node tools/build.mjs   Joins src/ and its folders into one file: dist/twenty-thousand.html. All scripts share one scope, in the order of src/order.txt.
import fs from 'node:fs';
import path from 'node:path';
import { root, read, scripts } from './files.mjs';
const seen = new Map();
let bad = 0;
const code = scripts()
  .map((f) => {
    const s = read(f);
    for (const m of s.matchAll(/^(?:const|let|function|class)\s+([A-Za-z_$][\w$]*)/gm)) {
      if (seen.has(m[1])) {
        console.error(`name used twice: ${m[1]} in ${seen.get(m[1])} and ${f}`);
        bad = 1;
      }
      seen.set(m[1], f);
    }
    return `// ═════ ${f}\n${s}`;
  })
  .join('\n');
// What all programs share is handed over by its name alone (`C` in look/draw.js, `styleU` in look/shaders.js, 'uniforms'). So such a name must have the same type
// and be an array everywhere or nowhere, or one program gets what was meant for another: the hall once got the wave of the army for its own.
const shared = new Set([...code.matchAll(/\b(?:C|styleU)\.(u[A-Z]\w*)\s*=[^=]/g)].map((m) => m[1]));
for (const start of ['const C = {', 'const styleU = {']) {
  const at = code.indexOf(start);
  for (const m of code
    .slice(at, code.indexOf('\n  };', at) < 0 ? at + 3000 : Math.min(code.indexOf('\n};', at), code.indexOf('\n  };', at)))
    .matchAll(/\b(u[A-Z]\w*):/g))
    shared.add(m[1]);
}
const OWN = ['story/sky.js']; // its programs get only what it hands them itself
const shapes = new Map();
let file = '';
for (const line of code.split('\n')) {
  if (line.startsWith('// ═════ ')) file = line.slice(9);
  if (OWN.some((f) => file.endsWith(f))) continue;
  for (const [, type, names] of line.matchAll(/\buniform (?:(?:highp|mediump|lowp) )?(\w+) ([^;]+);/g))
    for (const n of names.split(',')) {
      const name = n.trim().split('[')[0],
        shape = type + (n.includes('[') ? '[]' : '');
      if (!shared.has(name)) continue;
      const was = shapes.get(name) || shapes.set(name, { shape, file }).get(name);
      if (was.shape !== shape) {
        console.error(`one uniform, two shapes: ${name} is ${was.shape} in ${was.file} and ${shape} in ${file}`);
        bad = 1;
      }
    }
}
if (bad) process.exit(1);
try {
  new Function(code);
} catch (e) {
  console.error('does not parse:', e.message);
  fs.writeFileSync(path.join(root, 'dist', 'broken.js'), code);
  console.error('see: node --check dist/broken.js');
  process.exit(1);
}
// The game begins one picture later, so that the first sheet of paper (#opening) is on the screen and its ring turns while everything else is made.
const LATER = `requestAnimationFrame(()=>setTimeout(()=>{const g=document.getElementById('game'),s=document.createElement('script');s.textContent=g.textContent;g.remove();document.body.append(s)}))`;
// What a browser wants to know. The icon lies in the page itself, so that the game stays one file. The page online says more: tools/site.mjs
const HEAD = `<meta charset="utf-8"><title>Twenty Thousand</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="Draw rings of gunpowder round an army of clay soldiers and blow them up. A free action game for the browser, with nothing to install.">
<meta name="theme-color" content="#efe3c8">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(read('pages/icon.svg').trim())}">`;
const html = `<!DOCTYPE html>\n<html lang="en"><head>${HEAD}\n<style>\n${read('pages/style.css')}\n${read('pages/phone.css')}\n</style></head><body>\n${read('pages/body.html')}\n<script type="text/plain" id="game">\n${code}\n</script>\n<script>${LATER}</script></body></html>\n`;
const out = process.argv[2] ? path.resolve(process.argv[2]) : path.join(root, 'dist', 'twenty-thousand.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(`${out} ${(html.length / 1024).toFixed(0)} KB`);
