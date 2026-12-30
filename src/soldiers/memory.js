// ───────── one memory for the army, shared by the game and the fast loops (tools/army.c).
// `army` is the program with those loops, or null when WebAssembly is missing: then src/soldiers/slow.js does the work, and the memory is a plain one.
// The page opened with #slow uses the plain loops, to compare.
let army = null;
if (!/slow/.test(location.hash))
  try {
    const s = atob(WASM_CODE),
      b = new Uint8Array(s.length);
    for (let k = 0; k < s.length; k++) b[k] = s.charCodeAt(k);
    army = new WebAssembly.Instance(new WebAssembly.Module(b), {}).exports;
  } catch (e) {
    console.warn('no fast loops:', e.message);
  }
const memory = army ? army.memory.buffer : new ArrayBuffer(WASM_SIZE),
  inMemory = (Type, name, length) => {
    if (WASM_AT[name] === undefined) throw new Error('tools/army.c has no array ' + name);
    return new Type(memory, WASM_AT[name], length);
  };
