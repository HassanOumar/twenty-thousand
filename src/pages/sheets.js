// ───────── the other sheets: after a night, the pause, the weapon book, the settings
// a goal's line of ink: how far one is
const inkBar = (k) => `<i class="ink" style="--k:${clamp(k, 0, 1)}"></i>`;
const clockText = (t) => floor(t / 60) + ':' + String(floor(t % 60)).padStart(2, '0');

pages.list.after = {
  make(q) {
    const place = q.kind === 'night' ? q.id : q.kind,
      title = q.won ? 'You won the night' : q.left ? 'Enough for tonight' : q.time > 200 ? 'So close' : 'They got you',
      small = innerHeight < 520,
      s = small ? 0.5 : clamp(innerHeight / 1080, 0.6, 1.4);
    // a new place is open: the big button leads there
    const on = q.fresh.map((f) => f.gives).filter((g) => /^place\.(?!today)/.test(g)).pop();
    this.to = on ? on.slice(6) : '';
    // one sentence for "The story so far": from the night that was won, or from the apprentice's memory. Asked for once: lostLine() goes on to the next memory
    const memory = (q.memory ??= q.won ? (q.kind === 'night' && nights[q.id]?.over) || '' : !q.left && typeof lostLine === 'function' ? lostLine() : '');
    if (memory) remember(memory);
    // one of them large: whatever opens a place, then the hardest. The others stand below it, small and without words, and what else they gave in one line
    const fresh = [...q.fresh].sort((a, b) => /^place/.test(b.gives) - /^place/.test(a.gives) || b.metal - a.metal),
      shown = fresh.slice(0, 1),
      small6 = fresh.slice(1, 5); // with more of them the row under the painting breaks and pushes the large one behind it
    const news = shown
      .map((f) => {
        const [n, what] = book.tell(f.gives);
        return `<li data-id="${f.id}"><b>${f.name}</b><em>${/advice/.test(what) ? '' : n}</em></li>`;
      })
      .join('');
    // the night once more in ten seconds (pages/retold.js). It takes the whole left side, what is new stands below it in one row
    const told = retelling?.of === q ? retelling : null;
    // left the drawing with the number, right only what is wanted now: what brought him down, how far he came, what it paid, once more
    pages.leaf.innerHTML = `${news ? `<div class="news n${shown.length} ${told ? 'slim' : ''}"><ul>${news}</ul>${small6.length ? `<div class="rest">${small6.map((f) => `<span data-id="${f.id}" title="${f.name}: ${f.text}"></span>`).join('')}${fresh.length > 5 ? `<small>+${fresh.length - 5}</small>` : ''}</div>` : ''}</div>` : ''}${told ? '<div class="inkside"><div class="sheet" role="img" aria-label="the night, drawn from above"></div></div>' : `<div class="ringside ${news ? 'less' : ''}"><canvas class="shape" role="img" aria-label="your biggest ring"></canvas></div>`}
<div class="tell"><h2>${paper.word(title, Math.round(84 * s), { seed: 4, time: 420 })}</h2>
${q.end ? `<div class="fell"><canvas data-sight="${q.end.why[2]}"></canvas><p>${q.end.why[3]}</p></div>` : ''}${told ? '' : `<div class="score">${paper.word(fmt(q.kills), Math.round(118 * s), { seed: 7, col: brush.RED, time: 480, wait: 260 })}</div>`}${q.end && q.kind !== 'endless' ? `<div class="way"><canvas role="img" aria-label="${wayWords(q.end)}"></canvas></div>` : ''}
<div class="pay"><span class="keg"></span><b>+${fmt(q.powder.sum)}<small>gunpowder</small></b><button class="go" data-do="shop">Workshop${hands.last === 'touch' ? '' : hands.last === 'pad' ? ' <kbd class="pad">RB</kbd>' : ' <kbd>E</kbd>'}${shopCan() ? '<em></em>' : ''}</button>${shop.of('ring') + shop.of('weapon') + shop.of('me') ? '' : '<p>Buys upgrades you keep for every night</p>'}</div>
<div class="acts"><button class="go first big" data-do="${on ? 'onward' : 'again'}">${paper.word(on ? 'Go on' : 'Again', Math.round(60 * s) + 6, { col: '#f6ead0', seed: 3 })}</button></div>
<div class="acts more">${on ? '<button class="go" data-do="again">Again here</button>' : ''}<button class="go" data-do="map">Map</button><button class="go" data-do="badges">Badges</button><button class="go" data-do="gallery">Paintings</button></div></div>`;
    hangThings(pages.leaf, Math.round((news ? 46 : 58) * s));
    if (pages.leaf.querySelector('.way')) drawWay(pages.leaf.querySelector('.way canvas'), q.end);
    this.t = 0;
    pages.leaf.querySelector('.keg').append(thingPic('keg', Math.round(92 * s)));
    paper.under(pages.leaf.querySelector('.big'), { seed: 4, tear: 5, col: brush.RED });
    // the new badges are stamped one after the other, each time the page is new
    const first = this.told !== q;
    this.told = q;
    [...shown, ...small6].forEach((f, i) => {
      const li = pages.leaf.querySelector(`.news [data-id="${f.id}"]`),
        c = badges.paint(f, Math.floor(told ? (i ? 60 : 104) * s : i ? 74 * s : min(li.clientWidth * 0.86, li.clientHeight * 0.58, innerHeight * 0.3)));
      li.prepend(c);
      if (!first) return;
      const wait = 500 + i * 240;
      li.classList.add('stamped');
      li.style.setProperty('--w', wait + 'ms');
      setTimeout(() => c.isConnected && emit('badge', f), wait + 130);
    });
    if (told) pages.leaf.querySelector('.sheet').append(...told.sheets);
    // the new badges have their own room under the painting, as high as they are; the painting gets what is left
    const slim = told && pages.leaf.querySelector('.news.slim');
    if (slim) pages.leaf.querySelector('.inkside').style.bottom = `calc(1.5% + ${Math.ceil(slim.offsetHeight + (innerHeight < 520 ? 14 : 62 * s))}px)`;
    if (!told) drawShape(pages.leaf.querySelector('.shape'), q.ring?.poly, q.ring?.kills); // with the replay there is no ring to draw
    this.ink = told;
  },
  tick(dt) {
    if (pages.leaf.querySelector('.fell')) pages.list.who.tick.call(this, dt); // the small picture moves
    this.ink?.tick(dt);
  },
  // whoever goes on does not wait for it
  leave() {
    this.ink?.finish();
  },
  act(what) {
    if (what === 'KeyR' || what === 'start') return (begin(), true);
    if (what === 'KeyE' || (what === 'next' && hands.last === 'pad')) return (this.does.shop(), true);
    return false;
  },
  back: () => pages.open('map'),
  does: {
    again: () => begin(),
    onward: () => taleWayOn(() => pages.open('map', { to: pages.list.after.to })), // story/when.js: the way down first, once
    shop: () => pages.open('shop', { from: 'after' }),
    map: () => pages.open('map'),
    badges: () => pages.open('badges', { from: 'after' }),
    gallery: () => pages.open('gallery', { from: 'after' }),
  },
};
// the biggest ring of the night in its true shape, written with a big brush, with the fire that came out of it
function drawShape(c, poly, n) {
  if (!c.parentNode.offsetWidth) return; // hidden on a phone when there are new badges
  const w = c.parentNode.offsetWidth,
    h = c.parentNode.offsetHeight,
    d = paper.dpr();
  c.width = w * d;
  c.height = h * d;
  c.style.width = w + 'px';
  c.style.height = h + 'px';
  const g = c.getContext('2d');
  if (!poly || poly.length < 4) {
    g.scale(d, d);
    brush.stroke(g, [[w * 0.2, h * 0.6, 14], [w * 0.5, h * 0.5, 22], [w * 0.8, h * 0.58, 6]], { col: PIGMENT.pale, dry: 0.7 });
    return;
  }
  let x0 = 1e9,
    x1 = -1e9,
    y0 = 1e9,
    y1 = -1e9;
  for (const p of poly) {
    x0 = min(x0, p[0]);
    x1 = max(x1, p[0]);
    y0 = min(y0, p[1]);
    y1 = max(y1, p[1]);
  }
  const k = min((w * 0.66) / (x1 - x0 + 0.1), (h * 0.6) / (y1 - y0 + 0.1)),
    every = max(1, floor(poly.length / 46)),
    p = poly.filter((_, i) => i % every === 0).map((q) => [w / 2 + (q[0] - (x0 + x1) / 2) * k, h / 2 + (q[1] - (y0 + y1) / 2) * k]),
    size = min(w, h),
    r = brush.rng(n || 1),
    cx = w / 2,
    cy = h / 2,
    cols = [PIGMENT.vermilion, PIGMENT.gold, PIGMENT.rose, PIGMENT.malachite, PIGMENT.azurite];
  g.scale(d, d);
  brush.wash(g, p, cols[0], 0.3, 3, 0.7);
  brush.wash(g, p.map((q) => [lerp(cx, q[0], 0.72), lerp(cy, q[1], 0.72)]), cols[1], 0.4, 5, 0.8);
  brush.wash(g, p.map((q) => [lerp(cx, q[0], 0.4), lerp(cy, q[1], 0.4)]), cols[2], 0.45, 6, 0.9);
  const t0 = performance.now(),
    ring = [...p, p[0], p[1]],
    still = document.createElement('canvas');
  still.width = c.width;
  still.height = c.height;
  still.getContext('2d').drawImage(c, 0, 0);
  (function go() {
    if (!c.isConnected) return;
    const t = clamp((performance.now() - t0) / 620, 0, 1);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(still, 0, 0);
    g.scale(d, d);
    brush.stroke(g, ring.map((q, i) => [q[0], q[1], size * 0.034 * (0.75 + 0.5 * brush.n1(i * 0.5 + 9))]), { dry: 0.6, seed: 5, part: t });
    if (t < 1) return requestAnimationFrame(go);
    // sparks over the edge, all outward
    for (let i = 0; i < 34; i++) {
      const q = p[floor(r() * p.length)],
        a = atan2(q[1] - cy, q[0] - cx) + (r() - 0.5) * 0.5,
        l = size * (0.03 + 0.1 * r());
      brush.stroke(g, [[q[0] + cos(a) * l * 0.5, q[1] + sin(a) * l * 0.5, 2], [q[0] + cos(a) * l, q[1] + sin(a) * l, 5], [q[0] + cos(a) * l * 1.5, q[1] + sin(a) * l * 1.5, 2]], { col: cols[floor(r() * 5)], seed: i, dry: 0.5 });
    }
  })();
}

pages.list.pause = {
  slip: true,
  make() {
    const l = ownList();
    el.shout.innerHTML = '';
    pages.leaf.innerHTML = `${l ? `<div class="have">${l}</div>` : ''}<div class="note"><h2>${paper.word('Paused', Math.round(clamp(innerHeight * 0.055, 30, 64)), { seed: 6 })}</h2>
<button class="go first" data-do="on">Continue</button><button class="go" data-do="who">How to play</button><button class="go" data-do="badges">Badges</button><button class="go" data-do="settings">Settings</button><button class="go" data-do="again">Restart</button><button class="go" data-do="leave">End this night</button></div>`;
    paper.under(pages.leaf.querySelector('.note'), { seed: 21, tear: 11, shadow: 0.5 });
    if (l) paper.under(pages.leaf.querySelector('.have'), { seed: 33, tear: 9, shadow: 0.5 });
    hangThings(pages.leaf, clamp(innerHeight * 0.07, 34, 100));
  },
  act: (what) => (/^(start|KeyP)$/.test(what) ? (unpause(), true) : false),
  back: () => unpause(),
  does: {
    on: () => unpause(),
    settings: () => pages.open('settings', { from: 'pause' }),
    who: () => pages.open('who', { from: 'pause', at: 0 }),
    badges: () => pages.open('badges', { from: 'pause' }),
    again() {
      snd.hold(false);
      begin();
    },
    leave() {
      snd.hold(false);
      pages.close();
      state = 'dead';
      events.end = 1;
      finish(false, true);
    },
  },
};

// ── the weapon book: thread binding, two pages to an opening. All upgrades with their small moving pictures, and the pairs one has found.
// What is still shut names the badge that brings it; a pair not found yet shows one of its two halves
on('pair', (c) => !botOn && state !== 'title' && save.set('pair.' + c[2], 1));
const recipes = {
  open: (k) => typeof shut === 'undefined' || !shut.has(k),
  pair: (c) => !!save.get('pair.' + c[2], 0),
  note: (id) => book.has('note.' + id),
  get count() {
    return Object.keys(UP).filter(this.open).length + COMBO.filter(this.pair).length;
  },
  get all() {
    return Object.keys(UP).length + COMBO.length;
  },
  chapters() {
    const of = (kind) => Object.keys(UP).filter((k) => UP[k].kind === kind);
    return [
      ['Ring', of('ring'), 'makes my rings stronger'],
      ['Weapon', of('weapon'), 'fights when I strike'],
      ['You', of('me'), 'makes you stronger'],
      ['Pairs', COMBO, 'a ring upgrade and a weapon, both at level 2'],
      ['Notes', Object.keys(NOTES), "from the master's own book"],
    ];
  },
};
pages.list.book = {
  at: 0,
  make(o) {
    if (o) this.from = o.from;
    const l = recipes.chapters(),
      n = l.length;
    this.at = clamp(this.at, 0, n - 1);
    const [name, items] = l[this.at],
      pairs = Array.isArray(items[0]),
      notes = items[0] in NOTES,
      cut = items.length < 6 ? items.length : Math.ceil(items.length / 2),
      s = innerHeight < 520 ? 0.46 : clamp(innerHeight / 1080, 0.62, 1.35),
      found = items.filter(pairs ? recipes.pair : notes ? recipes.note : recipes.open).length,
      rows = (q) => q.map((x) => (pairs ? this.pair(x) : notes ? this.note(x, s) : this.row(x))).join('');
    pages.leaf.innerHTML = `<div class="codex"><canvas class="cover"></canvas><div class="left"><h2>${paper.word(name, Math.round(72 * s), { seed: this.at + 3 })}<small>${found} of ${items.length}</small></h2><ol>${rows(items.slice(0, cut))}</ol></div>
<div class="right">${cut < items.length ? `<ol>${rows(items.slice(cut))}</ol>` : '<canvas class="plate"></canvas>'}</div></div>
<nav class="turn"><button class="go" data-do="prev" aria-label="page before">${this.at ? l[this.at - 1][0] : ''}</button><button class="go first" data-do="back">Close the book</button><button class="go" data-do="next" aria-label="next page">${this.at < n - 1 ? l[this.at + 1][0] : ''}</button></nav>`;
    const [a, , b] = pages.leaf.querySelectorAll('.turn button');
    a.disabled = !this.at;
    b.disabled = this.at === n - 1;
    this.cover(pages.leaf.querySelector('.cover'));
    const plate = pages.leaf.querySelector('.plate');
    if (plate) this.plate(plate);
    hangThings(pages.leaf, clamp(innerHeight * (pairs ? 0.062 : 0.094), 30, 140));
  },
  row(k) {
    if (recipes.open(k)) return `<li class="${UP[k].kind}" data-thing="${k}"><div><b>${UP[k].name}</b>${tryButton({ key: k })}<span>${cardOf(k).steps[0]}</span></div></li>`;
    const q = book.all.find((x) => x.gives === 'up.' + k);
    return `<li class="shut" data-thing="${k}" data-ghost="1"><div><b>${UP[k].name}</b>${tryButton({ key: k })}<span>${q ? q.text : ''}</span></div></li>`;
  },
  note(id, s) {
    if (recipes.note(id)) return `<li class="note" aria-label="${NOTES[id]}">${paper.word(NOTES[id], Math.round(min(32, 1180 / NOTES[id].length) * s), { seed: id.length + 3, col: '#3f342a' })}</li>`;
    const q = book.all.find((x) => x.id === id);
    return `<li class="note shut"><span>${q.secret ? '?' : q.name}</span></li>`;
  },
  pair(c) {
    const two = (a, b) => `<span class="duo"><i data-thing="${c[0]}" ${a ? '' : 'data-ghost="1"'}></i><i data-thing="${c[1]}" ${b ? '' : 'data-ghost="1"'}></i></span>`;
    if (recipes.pair(c)) return `<li class="two">${two(1, 1)}<div><b>${c[2]}</b>${tryButton({ pair: c[2] })}<span>${c[3]}</span></div></li>`;
    const [a, b] = [recipes.open(c[0]), recipes.open(c[1])];
    return `<li class="two shut">${two(a, b)}<div><b>${UP[c[0]].name} and ${UP[c[1]].name.toLowerCase()}</b>${tryButton({ pair: c[2] })}</div></li>`;
  },
  // two sheets, the fold, the thread
  cover(c) {
    const w = c.parentNode.offsetWidth,
      h = c.parentNode.offsetHeight,
      d = paper.dpr();
    c.width = w * d;
    c.height = h * d;
    const g = c.getContext('2d');
    g.scale(d, d);
    g.fillStyle = PIGMENT.indigo;
    g.fillRect(0, 6, w, h - 8);
    for (let k = 4; k--; ) {
      g.save();
      g.translate(8 + k * 2.5, 12 + k * 1.2);
      paper.sheet(g, w - 16 - k * 5, h - 24 - k * 2.4, { seed: 5 + k, tear: 1.4, shadow: 0.2, col: k ? '#e4d6b8' : '#f3e8ce' });
      g.restore();
    }
    // the fold in the middle: three soft lines of thin ink, no shine
    const m = w / 2;
    for (const [x, q] of [[0, 0.5], [-7, 0.2], [7, 0.2], [-15, 0.1], [15, 0.1]]) brush.stroke(g, [[m + x, 14, 3], [m + x + 1, h / 2, 5], [m + x, h - 14, 3]], { col: '#6b5a43', alpha: q, seed: x + 20, dry: 0.4 });
    const st = 7;
    for (let k = 0; k < st; k++) {
      const y = 24 + ((h - 48) * (k + 0.5)) / st;
      brush.stroke(g, [[m - 19, y, 3], [m, y + 1, 3.4], [m + 19, y, 3]], { col: brush.RED, seed: k + 2, dry: 0.15 });
    }
    brush.stroke(g, [[m, 20, 3], [m + 1, h / 2, 3], [m, h - 20, 3]], { col: brush.RED, seed: 40, dry: 0.15 });
  },
  // where a page has room, the apprentice runs across it
  plate(c) {
    const w = c.parentNode.clientWidth,
      h = c.parentNode.clientHeight,
      d = paper.dpr(),
      z = min(w, h) * 0.0078;
    c.width = w * d;
    c.height = h * d;
    const g = c.getContext('2d');
    g.scale(d, d);
    g.translate(w / 2 - 50 * z, h / 2 - 50 * z);
    g.scale(z, z);
    brush.stroke(g, [[-20, 96, 3], [20, 100, 5], [70, 97, 4], [112, 100, 2]], { col: brush.RED, seed: 5, dry: 0.5 });
    sketch.hero(g, 1);
  },
  flip(d) {
    const n = clamp(this.at + d, 0, recipes.chapters().length - 1);
    if (n === this.at) return;
    this.at = n;
    snd.turn?.();
    pages.open('book', null, 60);
  },
  act(what) {
    // between the two sides of a leaf the arrows go from button to button, over the edge they turn the page
    if ((what === 'left' || what === 'right') && pages.cur?.classList.contains('try')) {
      const there = pages.leaf.querySelectorAll(what === 'left' ? '.left .try' : '.right .try'),
        y = pages.cur.getBoundingClientRect().top;
      if (there.length && ![...there].includes(pages.cur)) return (pages.focus([...there].sort((a, b) => abs(a.getBoundingClientRect().top - y) - abs(b.getBoundingClientRect().top - y))[0]), true);
    }
    if (what === 'left' || what === 'prev' || what === 'wheelup') return (this.flip(-1), true);
    if (what === 'right' || what === 'next' || what === 'wheeldown') return (this.flip(1), true);
    return false;
  },
  back() {
    if (this.from === 'shop') pages.open('shop');
    else this.from === 'after' && result && state !== 'play' ? pages.open('after', result) : pages.open('map');
  },
  does: {
    prev: () => pages.list.book.flip(-1),
    next: () => pages.list.book.flip(1),
    back: () => pages.list.book.back(),
    try: (b) => tryIt(b, () => pages.open('book')), // pages/yard.js
  },
};

// ── settings: a slip of paper with lines of ink one can make longer and shorter
const LEVELS = [
  ['sound', 'Sound'],
  ['music', 'Music'],
];
const SWITCHES = [
  ['calm', 'Calm camera', ''],
  ['nomeet', 'No hints', ''],
  ['bright', 'Brighter hero', ''],
  ['large', 'Larger text', ''],
  ['few', 'Fewer effects', ''],
  ['rumble', 'Gamepad shakes', ''],
];
pages.list.settings = {
  make(o) {
    if (o) this.from = o.from;
    const s = innerHeight < 520 ? 0.5 : clamp(innerHeight / 1080, 0.62, 1.3),
      pig = Object.keys(save.get('got.pigment', {})),
      now = opt('pigment') || '',
      touch = hands.last === 'touch', // no keys and no gamepad: their rows would only fill the small screen
      flips = SWITCHES.filter(([k]) => !touch || k !== 'rumble').map(([k, n, t]) => `<button class="go row" data-k="${k}" data-do="flip" role="switch" aria-checked="${!!opt(k)}"><span>${n}${t ? `<small>${t}</small>` : ''}</span><i class="mark ${opt(k) ? 'on' : ''}"></i></button>`);
    pages.leaf.innerHTML = `<div class="set"><h2>${paper.word('Settings', Math.round(76 * s), { seed: 9 })}</h2><div class="cols"><div>
${LEVELS.map(([k, n]) => `<button class="go row level" data-k="${k}" data-do="none"><span>${n}</span>${inkBar(opt(k) / 100)}<b>${opt(k)}</b></button>`).join('')}
${flips.slice(0, touch ? 3 : 9).join('')}
${pig.length ? `<div class="row pigs"><span>Colour of your rings</span><div>${['', ...pig].map((p) => `<button class="go pig ${p === now ? 'on' : ''}" data-do="pigment" data-k="${p}" aria-label="${p || 'all colours in turn'}" style="--p:${{ '': `conic-gradient(${PIGMENT.vermilion} 0 33%,${PIGMENT.azurite} 0 66%,${PIGMENT.malachite} 0)`, malachite: PIGMENT.malachite, gold: PIGMENT.gold, rose: PIGMENT.rose, indigo: PIGMENT.azurite, ink: PIGMENT.ink, pearl: '#fffaf0' }[p]}"></button>`).join('')}</div></div>` : ''}
</div><div>
${touch ? flips.slice(3).join('') : Object.keys(KEYS)
  .map((a) => `<button class="go row key" data-k="${a}" data-do="key"><span>${{ up: 'Run up', down: 'Run down', left: 'Run left', right: 'Run right', dash: 'Dash', strike: 'Strike', choose: 'Choose', pause: 'Pause' }[a]}</span><em>${hands.keysOf(a).map((c) => `<kbd>${hands.nameOf(c)}</kbd>`).join('')}</em></button>`)
  .join('')}
${touch ? '' : `<div class="row"><span>Save a picture of the game</span><em><kbd>P</kbd></em></div>
<button class="go row" data-do="keys0"><span>Reset the keys</span></button>`}
<button class="go row" data-do="out"><span>Your save as text</span></button>
<button class="go row" data-do="again"><span>Begin again from the first night</span></button>
</div></div><button class="go back" data-do="back">${state === 'pause' ? 'Back' : 'Back to the map'}</button></div>`;
  },
  adjust(d) {
    const c = pages.cur;
    if (!c?.classList.contains('level')) return false;
    this.level(c, opt(c.dataset.k) + d * 10);
    return true;
  },
  level(c, to) {
    const k = c.dataset.k,
      v = clamp(Math.round(to / 10) * 10, 0, 100);
    if (v === opt(k)) return;
    setOpt(k, v);
    c.querySelector('.ink').style.setProperty('--k', v / 100);
    c.querySelector('b').textContent = v;
    snd.pick();
  },
  act(what) {
    if (what === 'left') return this.adjust(-1);
    if (what === 'right') return this.adjust(1);
    return false;
  },
  leave() {
    keyWish = null;
  },
  back() {
    if (state === 'pause') pages.open('pause');
    else if (this.from === 'title' || (state === 'title' && this.from !== 'map')) {
      pages.close();
      openTitle();
    } else pages.open('map');
  },
  does: {
    none() {},
    back: () => pages.list.settings.back(),
    flip(b) {
      const k = b.dataset.k;
      setOpt(k, !opt(k));
      b.setAttribute('aria-checked', !!opt(k));
      b.querySelector('.mark').classList.toggle('on', !!opt(k));
    },
    pigment(b) {
      setOpt('pigment', b.dataset.k);
      b.parentNode.querySelectorAll('.pig').forEach((q) => q.classList.toggle('on', q === b));
    },
    key(b) {
      const a = b.dataset.k,
        e = b.querySelector('em');
      e.innerHTML = 'Press a key';
      b.classList.add('wait');
      keyWish = (c) => {
        keyWish = null;
        b.classList.remove('wait');
        if (c !== 'Escape' || a === 'pause') {
          const all = { ...(opt('keys') || {}) };
          for (const q of Object.keys(KEYS)) if (q !== a && hands.keysOf(q).includes(c)) all[q] = hands.keysOf(q).filter((x) => x !== c);
          all[a] = [c, ...KEYS[a].filter((x) => x !== c && !Object.keys(KEYS).some((q) => q !== a && (all[q] || KEYS[q]).includes(x)))].slice(0, 2);
          setOpt('keys', all);
        }
        const k = b.dataset.k;
        pages.open('settings', null, 0);
        pages.focus(pages.leaf.querySelector(`.key[data-k="${k}"]`));
      };
    },
    keys0() {
      setOpt('keys', {});
      pages.open('settings', null, 0);
    },
    out: () => pages.open('text'),
    again: () => pages.open('again', null, 0),
  },
};
// with a finger or the mouse: the bar goes where one points
if (hasScreen)
  for (const n of ['pointerdown', 'pointermove'])
    pages.leaf.addEventListener(n, (e) => {
      const c = pages.at === 'settings' && e.buttons && e.target.closest?.('.level');
      if (!c) return;
      const r = c.querySelector('.ink').getBoundingClientRect();
      if (e.clientX > r.left - 24) pages.list.settings.level(c, ((e.clientX - r.left) / r.width) * 100);
    });
// one plain question, then the game knows nobody any more: the next key begins the first night with the opening scene
pages.list.again = {
  make() {
    const s = clamp(innerHeight / 1080, 0.45, 1.3);
    pages.leaf.innerHTML = `<div class="set text again"><h2>${paper.word('Begin again?', Math.round(84 * s), { seed: 6 })}</h2>
<p>Your nights, your gunpowder, your badges and your paintings are deleted. You cannot get them back.</p><p>Sound, picture and keys stay as they are.</p>
<div class="acts"><button class="go first big" data-do="no">${paper.word('No, go back', Math.round(44 * s) + 6, { col: '#f6ead0', seed: 3 })}</button><button class="go" data-do="yes">Yes, begin again from the first night</button></div></div>`;
    paper.under(pages.leaf.querySelector('.big'), { seed: 4, tear: 5, col: brush.RED });
  },
  back: () => pages.open('settings', null, 0),
  does: {
    no: () => pages.list.again.back(),
    async yes() {
      const kept = {};
      for (const k of ['sound', 'music', 'calm', 'bright', 'large', 'few', 'rumble', 'keys']) if (save.get('set.' + k) !== undefined) kept[k] = save.get('set.' + k);
      save.clear();
      save.set('set', kept);
      save.now();
      book.lock();
      for (const k of ['twenty-thousand-night', 'tt_best']) safe(() => localStorage.removeItem(k)); // the night that broke off (story/broken-off.js)
      await Promise.race([gallery.clear(), new Promise((f) => setTimeout(f, 1500))]).catch(() => {});
      location.reload();
    },
  },
};
pages.list.text = {
  make() {
    pages.leaf.innerHTML = `<div class="set text"><h2>${paper.word('Your save', Math.round(clamp(innerHeight * 0.06, 30, 70)), { seed: 9 })}</h2><p>Copy this text and keep it. To load an old save, paste it here and press \u201cLoad\u201d.</p><textarea class="go" spellcheck="false">${save.text()}</textarea><p class="said"></p><div class="acts"><button class="go first" data-do="copy">Copy</button><button class="go" data-do="take">Load</button><button class="go" data-do="back">Back</button></div></div>`;
  },
  back: () => pages.open('settings'),
  does: {
    back: () => pages.open('settings'),
    copy() {
      const t = pages.leaf.querySelector('textarea');
      t.select();
      const ok = safe(() => document.execCommand('copy'));
      pages.leaf.querySelector('.said').textContent = ok ? 'Copied' : 'Press Ctrl and C to copy';
    },
    take() {
      const ok = save.take(pages.leaf.querySelector('textarea').value);
      pages.leaf.querySelector('.said').textContent = ok ? 'Your save is loaded' : 'This text is not a save of this game';
      if (ok) {
        book.lock();
        setTimeout(() => location.reload(), 700);
      }
    },
  },
};
function useOptions() {
  if (!hasScreen) return;
  document.body.classList.toggle('bigtext', !!opt('large'));
  document.body.classList.toggle('few', !!opt('few'));
}
on('setting', useOptions);
useOptions();
