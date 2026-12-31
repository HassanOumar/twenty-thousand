// ───────── what one takes into a night, chosen from the map (pages/map.js): who plays, what he starts with, how hard it is.
// Every choice has its picture, its name and one short sentence; what is chosen has a tick. One press chooses, "Done" goes back.
const CHOICE = {
  who: {
    name: 'Play as',
    why: 'Each of them draws and fights in a different way.',
    list: () =>
      Object.keys(makers).map((id) => {
        const has = id === 'apprentice' || book.has('maker.' + id);
        return { id, has, name: makers[id].name, lines: has ? makers[id].does : [howToGet('maker.' + id)], on: id === night.maker };
      }),
    pic: (q, s) => paper.seal(s, map.GLYPH[q.id], { seed: q.id.length * 3, col: q.has ? brush.RED : '#cfc2a6', cut: q.has ? '#f4e8cd' : '#e7dcc2' }),
    pick(q) {
      night.maker = q.id;
      save.set('last.maker', q.id);
      pickMaker(q.id);
      delete night.bring; // each has a first weapon of his own
    },
  },
  bring: {
    name: 'Start with',
    why: 'You have it from the first second on.',
    list() {
      const can = bringable(),
        now = { ...lastBrought(), ...night.bring };
      return ['ring', 'weapon'].flatMap((kind) => can[kind].map((id) => ({ id, kind, has: true, name: UP[id].name, lines: [UP[id].steps[0]], on: now[kind] === id })));
    },
    heads: { ring: CARD_KIND.ring, weapon: CARD_KIND.weapon },
    film: true,
    pic(q) {
      const e = document.createElement('span');
      e.innerHTML = filmTag(q.id, 1);
      return e.firstChild;
    },
    pick(q) {
      night.bring = { ...lastBrought(), ...night.bring, [q.kind]: q.id };
      save.set('bring.ring', night.bring.ring || null);
      save.set('bring.weapon.' + (maker.id || ''), night.bring.weapon || null);
    },
  },
  harder: {
    name: 'Make it harder',
    why: 'Pick as many as you like. Each one pays more gunpowder.',
    list: () => Object.keys(VOWS).filter(challengeOpen).map((id) => ({ id, has: true, name: VOWS[id].name, lines: [VOWS[id].line], pays: `+${Math.round(VOWS[id].worth * 100)}%`, on: map.mine.includes(id) })),
    pic: (q, s) => paper.seal(s, map.GLYPH[q.id], { seed: q.id.length * 3, col: PIGMENT.indigo, round: true }),
    pick(q) {
      const i = map.mine.indexOf(q.id);
      i < 0 ? map.mine.push(q.id) : map.mine.splice(i, 1);
    },
  },
};
// what a player has to do for a thing he has not found yet
function howToGet(what) {
  const q = book.all.find((q) => q.gives === what);
  return q ? `Not found yet. ${q.text}` : 'Not found yet';
}
pages.list.choice = {
  make(o) {
    if (o) Object.assign(this, { what: o.what || this.what, to: o.to, other: o.other, from: o.from });
    const C = CHOICE[this.what],
      s = phone.size(),
      l = (this.l = C.list()),
      one = (q) => `<button class="go opt ${q.on ? 'on' : ''} ${q.has ? '' : 'shut'}" data-do="pick" data-id="${q.id}" aria-pressed="${!!q.on}"><span class="pics"></span><span class="tx"><b>${q.name}</b>${q.lines.map((t) => `<i>${t}</i>`).join('')}</span>${q.pays ? `<em>${q.pays}</em>` : ''}<svg class="tick" viewBox="0 0 40 40"><path d="M7 22l10 11L34 7"/></svg></button>`;
    pages.leaf.innerHTML = `<div class="head"><h2>${paper.title(C.name, Math.round(80 * s), { seed: 3 })}</h2><p class="why">${C.why}</p></div>
<div class="opts rolls ${this.what}">${C.heads ? Object.keys(C.heads).filter((k) => l.some((q) => q.kind === k)).map((k) => `<h3 style="--p:${C.heads[k].col}">${C.heads[k].name}<small>${C.heads[k].when}</small></h3><div>${l.filter((q) => q.kind === k).map(one).join('')}</div>`).join('') : `<div>${l.map(one).join('')}</div>`}</div>
<nav class="turn"><span></span><button class="go first" data-do="back">Done</button><span></span></nav>`;
    const big = Math.round((this.what === 'who' ? 120 : 76) * s);
    for (const b of pages.leaf.querySelectorAll('.opt')) {
      const q = l.find((q) => q.id === b.dataset.id);
      b.firstChild.append(C.pic(q, big));
      paper.under(b, { seed: q.id.length * 7, tear: 3, shadow: q.on ? 0.3 : 0, col: q.on ? '#f6dfa0' : q.has ? '#f6ecd2' : '#e9dec1' });
    }
    // the same small films as on the cards of a night: all stand still, and the one that is pointed at moves
    films.list = [];
    if (C.film) {
      films.still(pages.leaf);
      this.runs = null;
    }
    if (o) pages.focus(pages.leaf.querySelector('.opt.on') || pages.leaf.querySelector('.opt')); // the keys begin at what is chosen
  },
  tick() {
    if (!CHOICE[this.what].film) return;
    const b = pages.leaf.querySelector('.opt.sel');
    if (b !== this.runs) {
      this.runs = b;
      films.still(pages.leaf);
      b ? films.show(b, true) : (films.list = []);
    }
    films.tick();
  },
  back() {
    if (this.from === 'after' && result && state !== 'play') return pages.open('after', result);
    pages.open('map', { to: this.to, other: this.other });
  },
  does: {
    back: () => pages.list.choice.back(),
    pick(b) {
      const p = pages.list.choice,
        q = p.l.find((q) => q.id === b.dataset.id);
      if (!q.has) return;
      CHOICE[p.what].pick(q);
      p.make();
      pages.dress();
      pages.focus(pages.leaf.querySelector(`.opt[data-id="${q.id}"]`));
    },
  },
};
