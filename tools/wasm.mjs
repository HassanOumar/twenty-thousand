// node tools/wasm.mjs   Builds tools/army.c into src/soldiers/wasm.js. Needs clang with wasm-ld (LLVM for Windows has both). Commit the result: nobody else needs the compiler.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { pathOf } from './files.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), clang = ['C:/Program Files/LLVM/bin/clang.exe'].find(fs.existsSync) || 'clang', out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'tt-wasm-')), 'army.wasm'), PAGES = 896; // 64 KB each
execFileSync(clang, ['--target=wasm32', '-O3', '-msimd128', '-mbulk-memory', '-mnontrapping-fptoint', '-ffast-math', '-nostdlib', '-ffreestanding', '-Wall', '-Wno-gnu-statement-expression',
  '-Wl,--no-entry', '-Wl,--strip-all', `-Wl,--initial-memory=${PAGES * 65536}`, `-Wl,--max-memory=${PAGES * 65536}`, '-Wl,-z,stack-size=65536', '-o', out, path.join(here, 'army.c')], { stdio: 'inherit' });
const bytes = fs.readFileSync(out), x = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports, m = new Uint8Array(x.memory.buffer); let s = ''; for (let p = x.names(); m[p]; p++) s += String.fromCharCode(m[p]);
const at = s.split(',').filter(Boolean).map((v, k) => `${v.split(':')[0]}: ${x.place(k)}`).join(', ');
fs.writeFileSync(pathOf('soldiers/wasm.js'), `// ───────── the hot loops of the army, built by tools/wasm.mjs from tools/army.c. Do not edit.
// Where each column lies in the memory, how large the memory is, and the program itself.
// prettier-ignore
const WASM_AT = { ${at} },
  WASM_SIZE = ${PAGES * 65536},
  WASM_CODE =
    '${bytes.toString('base64')}';
`); console.log(`army.wasm ${bytes.length} bytes, columns end at ${(Math.max(...s.split(',').filter(Boolean).map((v, k) => x.place(k))) / 1e6).toFixed(1)} MB of ${(PAGES * 65536 / 1e6).toFixed(1)} MB`);
