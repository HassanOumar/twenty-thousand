const hasScreen = typeof Path2D === 'function'; // false in tools/sim.mjs: there is no page to paint on
// ───────── what the game remembers. One object in localStorage, with a version number.
//   save.get('best.pit.kills', 0)   save.set('best.pit.kills', 1200)   save.add('sum.kills', 30)   save.top('best.pit.kills', 1200)
//   opt('calm')   reads a setting      setOpt('calm', true)   changes it and tells everybody: on('setting', ({ name, value }) => …)
// Broken or missing data never stops the game: whatever cannot be read is simply new again.
const save = (() => {
  const KEY = 'twenty-thousand',
    VERSION = 1,
    fresh = () => ({ v: VERSION, set: {}, best: {}, sum: {}, book: {}, got: {}, seen: {} });
  let data = fresh(),
    timer = 0,
    real = null, // the save itself, while the master's yard plays with a copy of it
    works = true;
  const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
  // keeps every good part of a stored object and replaces every part of the wrong kind
  const heal = (raw) => {
    const f = fresh();
    if (!isObj(raw)) return f;
    for (const k in raw) if (k !== '__proto__' && (!(k in f) || isObj(f[k]) === isObj(raw[k]))) f[k] = raw[k];
    f.v = VERSION;
    return f;
  };
  const read = (text) => {
    try {
      return heal(JSON.parse(text));
    } catch (e) {
      return null;
    }
  };
  const write = () => {
    timer = 0;
    if (real) return;
    works = safe(() => (localStorage.setItem(KEY, JSON.stringify(data)), true)) || false;
  };
  const soon = () => {
    if (!timer) timer = setTimeout(write, 300) || 1;
  };
  const walk = (path, make) => {
    const p = String(path).split('.');
    let o = data;
    for (let k = 0; k < p.length - 1; k++) {
      if (!isObj(o[p[k]])) {
        if (!make) return null;
        o[p[k]] = {};
      }
      o = o[p[k]];
    }
    return [o, p[p.length - 1]];
  };
  const me = {
    get(path, otherwise) {
      const w = walk(path),
        v = w && Object.hasOwn(w[0], w[1]) ? w[0][w[1]] : undefined;
      return v === undefined || v === null || (typeof otherwise === 'number' && !(typeof v === 'number' && isFinite(v))) ? otherwise : v;
    },
    set(path, value) {
      const [o, k] = walk(path, true);
      if (value === undefined) delete o[k];
      else o[k] = value;
      soon();
      return value;
    },
    add: (path, n = 1) => me.set(path, me.get(path, 0) + n),
    // keeps the greater one; says whether the new one is a record
    top(path, n) {
      if (n <= me.get(path, 0)) return false;
      me.set(path, n);
      return true;
    },
    now: write,
    // the whole save as one line of text, and back
    text: () => 'TT1.' + btoa(unescape(encodeURIComponent(JSON.stringify(data)))),
    take(text) {
      const t = String(text || '').trim(),
        raw = safe(() => JSON.parse(t.startsWith('TT1.') ? decodeURIComponent(escape(atob(t.slice(4).replace(/\s+/g, '')))) : t));
      if (!isObj(raw) || !(raw.v >= 1)) return false;
      const d = heal(raw);
      data = d;
      write();
      return true;
    },
    clear() {
      data = fresh();
      write();
    },
    // the master's yard (pages/yard.js): from aside() to back() everything goes into a copy that is thrown away. Only settings stay
    aside() {
      if (real) return;
      if (timer) write();
      real = data;
      data = JSON.parse(JSON.stringify(data));
    },
    back() {
      if (!real) return;
      const set = data.set,
        same = JSON.stringify(set) === JSON.stringify(real.set);
      data = real;
      real = null;
      if (same) return;
      data.set = set;
      write();
    },
    get works() {
      return works;
    },
    get data() {
      return data;
    },
  };
  const old = safe(() => localStorage.getItem(KEY));
  if (old) {
    const d = read(old);
    if (d) data = d;
    else safe(() => localStorage.setItem(KEY + '-broken', old)); // never throw away what a person has collected
  }
  safe(() => addEventListener('pagehide', () => timer && write()));
  return me;
})();
// mute: the whole sound is off
const OPT = { mute: false, sound: 80, music: 60, calm: false, bright: false, large: false, few: false, rumble: true, keys: {} };
const opt = (name) => save.get('set.' + name, OPT[name]);
function setOpt(name, value) {
  save.set('set.' + name, value);
  emit('setting', { name, value });
}
