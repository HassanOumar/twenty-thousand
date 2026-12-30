// Is the graphics chip content in all six places?   node tools/look.mjs dist/twenty-thousand.html tools/allplaces.mjs 960x540 --max=120
// About 15 s for each place; PLACES="harbour palace" in front takes only these.
// Each place for some seconds, early and late in the night, with an order, a giant and a ring. Prints what the browser complains about, and every value that is
// handed to a program in a wrong shape: four numbers for one, no number at all. Only a real browser can tell, so tools/check.mjs cannot do it; run it before
// a version goes out. The build finds one name with two shapes by itself.
const places = (process.env.PLACES || 'pit town river wall harbour palace').split(' ');
export default async ({ page, say, nap, ev }) => {
  const complaints = [];
  page.on('console', (m) => /GL_|WebGL|INVALID/.test(m.text()) && complaints.push(m.text().slice(0, 160)));
  await nap(2500);
  await ev(`(() => {
    const bad = (window.BAD = new Map()), names = new WeakMap(), where = gl.getUniformLocation.bind(gl);
    gl.getUniformLocation = (p, n) => { const at = where(p, n); if (at) names.set(at, n); return at; };
    const watch = (f, wrong) => { const old = gl[f].bind(gl); gl[f] = (at, ...v) => { if (at && wrong(v)) { const k = f + ' ' + (names.get(at) || 'a value of a program built before'); bad.set(k, (bad.get(k) || 0) + 1); } old(at, ...v); }; };
    const number = (x) => typeof x === 'number' && isFinite(x);
    watch('uniform1f', ([x]) => !number(x));
    watch('uniform1i', ([x]) => !number(x) || x !== Math.floor(x));
    for (const n of [2, 3, 4]) watch('uniform' + n + 'fv', ([x]) => !x || !x.length || x.length % n || Array.prototype.some.call(x, (y) => !isFinite(y)));
    watch('uniformMatrix4fv', ([, x]) => !x || x.length !== 16 || Array.prototype.some.call(x, (y) => !isFinite(y)));
  })(); 0`);
  let wrong = 0;
  for (const id of places) {
    complaints.length = 0;
    await ev(
      `BAD.clear(); night.id = '${id}'; begin(); TT.bot(true); (() => { const s = step; if (!window.SAFE) { window.SAFE = 1; step = (dt) => { hero.hp = hero.max; s(dt); }; } })(); TT.play(12); 0`,
    );
    await nap(1800);
    await ev(
      `TT.play(45 - run); giveOrder('drum') || giveOrder('cart') || giveOrder('circle'); callGiant({ main: false }); greatRing(hero.x, hero.z); 0`,
    );
    await nap(3200);
    const bad = await ev(`JSON.stringify([...BAD])`),
      list = JSON.parse(bad);
    wrong += list.length + complaints.length;
    say(
      `${list.length || complaints.length ? 'BAD' : 'ok '} ${id}`,
      ...list.map(([k, n]) => `${k} (${n} times)`),
      complaints.length ? `${complaints.length} complaints, the first: ${complaints[0]}` : '',
    );
  }
  say(wrong ? 'SOMETHING IS WRONG, see above' : 'the graphics chip is content in: ' + places.join(', '));
};
