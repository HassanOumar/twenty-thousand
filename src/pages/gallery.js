// ───────── the paintings of past nights. Kept small in IndexedDB; where that is not allowed they live as long as the page is open.
// gallery.add(canvas or blob, { id, kills, ring, time, maker, won, kind })   returns a promise of the painting's number
const remember = (text) => {
  const i = MEMORIES.findIndex((q) => q[1] === text);
  if (i >= 0) save.set('memo.' + i, 1);
};
const gallery = (() => {
  const MOST = 40;
  let mem = [],
    no = 0,
    db = null;
  const base = new Promise((ok) => {
    const q = typeof indexedDB === 'undefined' ? null : safe(() => indexedDB.open('twenty-thousand', 1));
    if (!q) return ok(null);
    q.onupgradeneeded = () => q.result.createObjectStore('paintings', { keyPath: 'no', autoIncrement: true });
    q.onsuccess = () => ok((db = q.result));
    q.onerror = q.onblocked = () => ok(null);
    if (hasScreen) setTimeout(() => ok(db), 2500);
  });
  const run1 = async (mode, f) => {
    const d = await base;
    if (!d) return undefined;
    return new Promise((ok) => {
      const t = safe(() => d.transaction('paintings', mode));
      if (!t) return ok(undefined);
      const q = safe(() => f(t.objectStore('paintings')));
      t.oncomplete = () => ok(q ? q.result : undefined);
      t.onerror = t.onabort = () => ok(undefined);
    });
  };
  async function shrink(pic, wide = 1280) {
    if (pic instanceof Blob) return pic;
    const k = min(1, wide / pic.width),
      c = document.createElement('canvas');
    c.width = Math.round(pic.width * k);
    c.height = Math.round(pic.height * k);
    c.getContext('2d').drawImage(pic, 0, 0, c.width, c.height);
    return new Promise((ok) => c.toBlob(ok, 'image/webp', 0.86));
  }
  const me = {
    async add(pic, info = {}) {
      const blob = await shrink(pic);
      if (!blob) return 0;
      const q = { blob, when: Date.now(), id: info.id, face: info.face || '', kind: info.kind, kills: info.kills, ring: info.ring?.kills ?? info.ring ?? 0, time: info.time, maker: info.maker, won: !!info.won },
        n = await run1('readwrite', (s) => s.add(q));
      if (n === undefined) {
        mem.push({ ...q, no: --no });
        if (mem.length > 12) mem.shift();
        return no;
      }
      // the oldest go first, but never the best night of a place
      const all = await me.all();
      if (all.length > MOST) {
        const best = {};
        for (const p of all) {
          const k = [p.kind, p.id, p.face].join();
          if (!best[k] || p.kills > best[k].kills) best[k] = p;
        }
        await me.drop((all.filter((p) => !Object.values(best).includes(p)).pop() || all[all.length - 1]).no);
      }
      return n;
    },
    // newest first
    async all() {
      const l = (await run1('readonly', (s) => s.getAll())) || [];
      return [...mem, ...l].sort((a, b) => b.when - a.when);
    },
    async count() {
      return ((await run1('readonly', (s) => s.count())) || 0) + mem.length;
    },
    async drop(n) {
      mem = mem.filter((p) => p.no !== n);
      if (n > 0) await run1('readwrite', (s) => s.delete(n));
    },
    // as a file, hanging on its scroll (story/painting.js)
    async save(p) {
      const name = `twenty-thousand ${words(p).toLowerCase().replace(/,/g, '')}`,
        pic = p.panel || (await createImageBitmap(p.blob).catch(() => null));
      if (!pic) return;
      signed.silk(mounted(pic, p), p).toBlob((b) => b && moment.saveFile(b, name + '.jpg'), 'image/jpeg', 0.92);
    },
    async clear() {
      mem = [];
      await run1('readwrite', (s) => s.clear());
    },
  };

  let list = [],
    urls = [],
    big = -1;
  const drop = () => {
    urls.forEach((u) => URL.revokeObjectURL(u));
    urls = [];
  };
  const words = (p) => `${p.kind && p.kind !== 'night' ? placeName(p.kind) : nightName(p.id, p.face)}, ${new Date(p.when).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`;
  const page = (pages.list.gallery = {
    make(o) {
      if (o) this.from = o.from;
      drop();
      big = -1;
      const silk = Object.keys(save.get('got.silk', {})),
        now = opt('silk') || '';
      pages.leaf.innerHTML = `<h2>${paper.word('My paintings', Math.round(clamp(phone.h * 0.066, 32, 84)), { seed: 3 })}</h2><div class="box wall silk-${now}"></div>
<nav class="turn">${silk.length ? `<button class="go" data-do="silk">Change the frame</button>` : ''}<button class="go first" data-do="back">Back</button>${Object.keys(save.get('got.mark', {})).length ? `<button class="go mymark" data-do="mark"><span>${phone.small ? 'Mark' : `Your mark: ${MARKS[opt('mark') || ''][0].toLowerCase()}`}</span></button>` : ''}</nav>`;
      pages.leaf.querySelector('.mymark')?.append(signed.seal(Math.round(clamp(phone.h * 0.05, 30, 60))));
      me.all().then((l) => {
        list = l;
        const w = pages.leaf.querySelector('.wall');
        if (!w) return;
        if (!l.length) {
          w.innerHTML = '<p class="none">None yet</p>';
          return;
        }
        w.innerHTML = l
          .map((p, i) => {
            const u = URL.createObjectURL(p.blob);
            urls.push(u);
            return `<button class="go hung" data-do="look" data-i="${i}"><img src="${u}" alt="${words(p)}" loading="lazy" decoding="async"><span>${words(p)}<small>${fmt(p.kills || 0)} broken${p.ring ? `, ${fmt(p.ring)} in one ring` : ''}</small></span></button>`;
          })
          .join('');
        pages.dress();
        if (pages.cur?.matches('.first')) pages.focus(w.querySelector('.go')); // unless something else was marked on the way here
        if (o?.at >= 0) page.look(o.at);
      });
    },
    leave: drop,
    now: () => ({ from: page.from, at: big }),
    look(i) {
      big = clamp(i, 0, list.length - 1);
      const p = list[big];
      if (!p) return;
      let e = pages.leaf.querySelector('.large');
      if (!e) {
        e = document.createElement('div');
        e.className = 'large silk-' + (opt('silk') || '');
        pages.leaf.appendChild(e);
      }
      e.innerHTML = `<img src="${urls[big]}" alt="${words(p)}"><div class="row"><span>${words(p)}<small>${fmt(p.kills || 0)} broken${p.ring ? `, ${fmt(p.ring)} in one ring` : ''}${p.time ? `, ${clockText(p.time)}` : ''}</small></span><button class="go" data-do="file">Save as a picture</button><button class="go" data-do="throw">Delete</button><button class="go" data-do="small">Back to all</button></div>`;
      pages.dress(e);
      pages.focus(e.querySelector('.go'));
    },
    small() {
      const e = pages.leaf.querySelector('.large'),
        b = pages.leaf.querySelector(`.hung[data-i="${big}"]`);
      big = -1;
      e?.remove();
      pages.focus(b || pages.leaf.querySelector('.go'));
    },
    act(what) {
      if (big < 0) return false;
      const c = pages.cur;
      if ((what === 'left' && !c?.previousElementSibling?.classList.contains('go')) || what === 'prev') return (this.look(big - 1), true);
      if ((what === 'right' && !c?.nextElementSibling) || what === 'next') return (this.look(big + 1), true);
      if (what === 'KeyS') return (this.does.file(), true);
      if (what === 'up' || what === 'down') return true;
      return false;
    },
    back() {
      if (big >= 0) return this.small();
      this.from === 'after' && result && state !== 'play' ? pages.open('after', result) : pages.open('art', { tab: 'mine' });
    },
    does: {
      back: () => page.back(),
      look: (b) => page.look(+b.dataset.i),
      small: () => page.small(),
      silk() {
        const l = ['', ...Object.keys(save.get('got.silk', {}))];
        setOpt('silk', l[(l.indexOf(opt('silk') || '') + 1) % l.length]);
        page.make();
        pages.dress();
      },
      file: () => me.save(list[big]),
      mark() {
        const l = ['', ...Object.keys(save.get('got.mark', {}))];
        setOpt('mark', l[(l.indexOf(opt('mark') || '') + 1) % l.length]);
        page.make();
        pages.dress();
        pages.focus(pages.leaf.querySelector('.mymark'));
      },
      async throw(b) {
        if (!b.sure) {
          b.sure = true;
          b.textContent = 'Press again to delete';
          return;
        }
        await me.drop(list[big].no);
        page.make();
        pages.dress();
      },
    },
  });
  return me;
})();
