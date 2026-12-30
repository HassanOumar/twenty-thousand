// ───────── how the parts talk to each other. A part never calls into another part's insides: it listens here.
// on('ring', d => …)   emit('ring', { … })   The list of names is in docs/DESIGN.md.
const ears = {};
const on = (name, f, order = 0) => {
  const l = (ears[name] ||= []);
  l.push({ f, order });
  l.sort((a, b) => a.order - b.order);
};
const emit = (name, d) => {
  const l = ears[name];
  if (l)
    for (let k = 0; k < l.length; k++)
      try {
        l[k].f(d);
      } catch (e) {
        oops(e, name);
      }
};

// ── one fault must not end a night: the part that failed is left out, everything else goes on, and the console hears of each fault once.
// In the tests without a page (tools/sim.mjs) a fault is thrown as ever, so that nobody can miss it.
const faults = new Map(); // what has gone wrong, and how often
function oops(e, where) {
  if (!hasScreen) throw e;
  const m = `${where}: ${(e && e.message) || e}`,
    n = faults.get(m) || 0;
  if (n || faults.size < 50) faults.set(m, n + 1);
  if (!n && faults.size <= 50) console.error('Fault in ' + m + '\n' + ((e && e.stack) || ''));
}
function safely(f, a, b) {
  try {
    return f(a, b);
  } catch (e) {
    oops(e, f.name || 'a part');
  }
}
