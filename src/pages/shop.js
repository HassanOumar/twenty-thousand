// ───────── the workshop: every night pays in gunpowder, here it becomes strength that stays. Three shelves in the known colours, five jars on each.
// Rules, sentences, numbers and prices: `shop` in weapons/shop.js. Described in docs/DESIGN.md, "The workshop".
const SHELF = { ring: 'Ring', weapon: 'Weapon', me: 'You' };
// under a jar there is room for two or three words only
const JAR = { 'Your line gets much longer.': 'much longer line', 'Your line gets longer.': 'longer line', 'Your ring explodes wider.': 'wider blast', 'Your brush and your weapons hit harder.': 'harder hits', 'Your brush reaches further.': 'longer brush', 'Your first weapon starts at level 2.': 'first weapon at level 2', 'You have more health.': 'more health', 'When you fall, you get up again. Once a night.': 'get up once more', 'You start with one more dash.': 'one more dash' };
const capital = (t) => t[0].toUpperCase() + t.slice(1);
pages.list.shop = {
  make(o) {
    if (o) this.from = o.from;
    const s = phone.size();
    pages.leaf.innerHTML = `<div class="head"><h2>${paper.word('Workshop', Math.round(84 * s), { seed: 3 })}</h2><p class="why">Buy upgrades you keep for every night.</p><p class="dust"><span class="keg"></span><b>${fmt(shop.dust)}<small>gunpowder</small></b></p></div>
<div class="benches rolls">${PLACES3.map((k) => this.shelf(k)).join('')}${this.brushes()}</div>
<nav class="turn"><span></span><button class="go" data-do="back">Back</button><button class="go" data-do="things">Try the weapons</button></nav>`;
    pages.leaf.querySelector('.keg').append(thingPic('keg', Math.round(84 * s)));
    for (const e of pages.leaf.querySelectorAll('.brushes .one')) e.prepend(thingPic('brush-' + e.dataset.id, Math.round(96 * s), { ghost: !shop.brushes.own(e.dataset.id) }));
    const take = pages.leaf.querySelector('.brushes .buy');
    if (take) paper.under(take, { seed: 8, tear: 5, col: take.classList.contains('first') ? '#b06f12' : '#e2d5b8', shadow: take.classList.contains('first') ? 0.35 : 0 });
    for (const k of PLACES3) {
      const e = pages.leaf.querySelector(`.bench.${k}`),
        n = shop.of(k),
        next = shop.price(k);
      e.querySelectorAll('.jars > span').forEach((j, i) => j.prepend(thingPic('jar-' + k, Math.round((i === n ? 88 : 74) * s), { ghost: i >= n })));
      const c = e.querySelector('.plank'),
        d = paper.dpr();
      c.width = c.offsetWidth * d;
      c.height = c.offsetHeight * d;
      const g = c.getContext('2d'),
        w = c.width,
        h = c.height;
      brush.stroke(g, [[w * 0.01, h * 0.42, h * 0.62], [w * 0.5, h * 0.5, h * 0.7], [w * 0.99, h * 0.44, h * 0.56]], { col: '#8f5c34', seed: 4 + n, dry: 0.35 });
      brush.stroke(g, [[w * 0.01, h * 0.78, h * 0.2], [w * 0.5, h * 0.86, h * 0.24], [w * 0.99, h * 0.8, h * 0.16]], { col: brush.INK, seed: 9, dry: 0.5 });
      const b = e.querySelector('.buy');
      if (b && k === 'me' && !n && !shop.of('ring') && !shop.of('weapon') && shop.dust >= next) {
        // whoever has bought nothing yet: a second chance helps him most
        b.insertAdjacentHTML('afterend', '<em class="best">Best first</em>');
        pages.focus(b);
      }
      if (b && next !== null) paper.under(b, { seed: 6, tear: 5, col: shop.dust >= next ? CARD_KIND[k].col : '#e2d5b8', shadow: shop.dust >= next ? 0.35 : 0 });
    }
  },
  shelf(k) {
    const n = shop.of(k),
      q = CARD_KIND[k],
      l = shop.steps(k),
      price = shop.price(k),
      next = l[n],
      can = price !== null && shop.dust >= price;
    return `<div class="bench ${k}" style="--p:${q.col}"><div class="what"><b>${SHELF[k]}</b></div>
<div class="jars">${l.map((x, i) => `<span class="${i < n ? 'on' : i === n ? 'new' : ''}" data-tip="${capital(JAR[x.text] || x.text)}: ${x.now}${i < n ? '' : `, ${fmt(x.price)}`}"></span>`).join('')}<canvas class="plank"></canvas></div>
<div class="next">${next ? `<p>${capital(JAR[next.text] || next.text)}</p><p class="gets"><s>${next.was}</s><svg viewBox="0 0 40 20"><path d="M2 11c10-3 20-2 32-1M25 3l10 7-9 8" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg><b>${next.now}</b></p>
<div><button class="go buy ${can ? 'first' : 'not'}" data-do="buy" data-shelf="${k}">${can ? `Buy: ${fmt(price)}` : fmt(price)}</button>` : '<p>Full</p><div>'}${n ? `<button class="go small" data-do="give" data-shelf="${k}">Give back</button>` : ''}</div></div></div>`;
  },
  // the brushes: one is in his hand; whoever looks at another one reads what it does (weapons/brushes.js)
  brushes() {
    const B = shop.brushes,
      id = (this.look ||= B.hand),
      q = BRUSHES[id],
      own = B.own(id),
      can = own || shop.dust >= q.price;
    return `<div class="bench brushes" style="--p:#b06f12"><div class="what"><b>Brush</b></div>
<div class="rack">${B.list.map((k) => `<button class="go one ${k === id ? 'look' : ''} ${B.own(k) ? 'on' : ''}" data-do="look" data-id="${k}"><small>${BRUSHES[k].name}</small></button>`).join('')}</div>
<div class="next"><p>${q.does}</p>${id === B.hand ? '<div><p class="hand">In your hand</p>' + tryButton({ brush: id }) + '</div>' : `<div><button class="go buy ${can ? 'first' : 'not'}" data-do="take" data-id="${id}">${own ? 'Take it' : can ? `Buy: ${fmt(q.price)}` : fmt(q.price)}</button>${tryButton({ brush: id })}</div>`}</div></div>`;
  },
  // after buying or giving back: the same page, the brush on the same shelf
  again(k, what) {
    this.make();
    pages.dress();
    const e = pages.leaf.querySelector(`.bench.${k}`);
    // there is enough for something on another shelf: go on there
    const more = what === 'buy' && !e.querySelector('.buy.first') && pages.leaf.querySelector('.benches .buy.first[data-shelf]');
    pages.focus(more || e.querySelector(`[data-do="${what}"]`) || e.querySelector('.go') || pages.leaf.querySelector('.turn .go'));
    return e;
  },
  act(what) {
    if (what === 'KeyE') return this.back(), true;
    // keys and pad: below the last shelf lie the brushes, above them the last shelf
    const c = pages.cur,
      brush = pages.leaf.querySelector('.brushes .one.look');
    if (what === 'down' && c?.closest('.bench.me')) return pages.focus(brush), true;
    if (what === 'up' && c?.closest('.brushes')) return pages.focus(pages.leaf.querySelector('.bench.me .go') || brush), true;
    if (what === 'up' && c?.dataset.do === 'back') return pages.focus(brush), true;
    return false;
  },
  back() {
    this.from === 'after' && result && state !== 'play' ? pages.open('after', result) : pages.open(this.from === 'pause' ? 'pause' : 'map');
  },
  does: {
    back: () => pages.list.shop.back(),
    // the rings, weapons and pairs are in the weapon book, each with its button
    things() {
      pages.list.book.at = 1;
      pages.open('book', { from: 'shop' });
    },
    try: (b) => tryIt(b, () => pages.open('shop', { from: pages.list.shop.from })),
    look(b) {
      const me = pages.list.shop,
        id = b.dataset.id;
      // a second press on the same one takes it, when it is his
      if (me.look === id && shop.brushes.own(id)) shop.brushes.take(id);
      me.look = id;
      me.make();
      pages.dress();
      pages.focus(pages.leaf.querySelector('.brushes [data-do="take"]') || pages.leaf.querySelector(`.one[data-id="${id}"]`));
    },
    take(b) {
      const me = pages.list.shop,
        id = b.dataset.id;
      if (!shop.brushes.take(id)) {
        b.classList.remove('no');
        void b.offsetWidth;
        b.classList.add('no');
        b.textContent = `${fmt(BRUSHES[id].price - shop.dust)} missing`;
        return;
      }
      snd.level?.();
      me.make();
      pages.dress();
      pages.focus(pages.leaf.querySelector(`.one[data-id="${id}"]`));
    },
    buy(b) {
      const k = b.dataset.shelf;
      if (!shop.buy(k)) {
        b.classList.remove('no');
        void b.offsetWidth;
        b.classList.add('no');
        if (shop.price(k) > shop.dust) b.textContent = `${fmt(shop.price(k) - shop.dust)} missing`;
        return;
      }
      snd.level?.();
      const e = pages.list.shop.again(k, 'buy');
      e.querySelectorAll('.jars .on')[shop.of(k) - 1]?.classList.add('fresh');
    },
    give(b) {
      const k = b.dataset.shelf;
      if (!b.classList.contains('sure')) {
        b.classList.add('sure');
        b.textContent = `Sure? +${fmt(shop.steps(k)[shop.of(k) - 1].price)}`;
        return;
      }
      if (shop.giveBack(k)) pages.list.shop.again(k, 'give');
    },
  },
};
// true when there is enough gunpowder for a next jar on some shelf
// how many jars he could buy now, the cheapest first
const shopCan = () => {
  const n = { ring: shop.of('ring'), weapon: shop.of('weapon'), me: shop.of('me') };
  let dust = shop.dust,
    can = 0;
  for (;;) {
    const l = PLACES3.filter((k) => shop.steps(k)[n[k]]).map((k) => [shop.steps(k)[n[k]].price, k]).sort((a, b) => a[0] - b[0])[0]; // prettier-ignore
    if (!l || l[0] > dust) return can;
    dust -= l[0];
    n[l[1]]++;
    can++;
  }
};
const shopWaits = () => PLACES3.some((k) => shop.price(k) !== null && shop.dust >= shop.price(k)) || shop.brushes.list.some((k) => !shop.brushes.own(k) && shop.dust >= BRUSHES[k].price);

// ───────── the master's notes: one comes with every badge that brings no thing. True advice, in his own hand. Read in the weapon book
const NOTES = {
  first: 'A short line closes quickly. Begin small.',
  tiny: 'Three small rings are better than one that never closes.',
  ring500: 'Wait until they stand close together. Then go round them all.',
  giant1: 'A weapon only scratches a giant. A ring brings it down.',
  hand: 'The ground turns red before they hit you. Watch the ground.',
  breath: 'Nobody can hurt you while you dash.',
  unhurt: 'The pale ones are asleep. Rest beside them.',
  walk: 'Nobody needs to run who sees the red ground early.',
  early: 'They sleep closest together at the start. Begin there.',
  level5: 'One thing done well beats three things begun.',
  rings3k: 'A weapon is a helper. The brush is the master.',
  side3: 'Where coloured smoke rises, draw a ring round it.',
  pairs2: 'Some rings and weapons are friends. Let both grow.',
  bell: 'A bell calls the lightning. Draw a ring round it when many are near.',
  towers: 'Snow does not lie where a fire burns.',
  ships: 'A ship that sinks leaves jade, and gives you health.',
  shy: 'Some nights I only walked and looked. That is allowed.',
  endless10: 'This night has no morning. Go home when you are tired.',
};
