// ───────── "The story so far": every scene one has seen, as a small picture. Press one and it is shown once more, or all of them from the beginning.
// Opened from the title, the map and the pause. The first picture is the whole way down (story/way.js).
const TALE_AT = {
  opening: 8.3,
  'memory-egg': 7.4,
  'after-pit': 9.0,
  'after-town': 15.5,
  'after-wall': 10.5,
  'after-harbour': 7.2,
  'before-palace': 14,
  ending: 27,
}; // the second that says most
if (hasScreen) {
  const stills = new Map();
  // one picture of a scene
  const still = (n) => {
    if (n === 'way') return wayStill(1100);
    if (!stills.has(n)) {
      const s = stage.bound(n),
        t = TALE_AT[n] ?? s.len * 0.55;
      stills.set(
        n,
        stage.still((P) => s.draw(P, t, 0.016), 1100, n),
      );
    }
    return stills.get(n);
  };
  const page = (pages.list.story = {
    still, // pages/art.js
    make(o) {
      if (o?.from) this.from = o.from;
      const l = [{ name: 'way', title: 'The way down' }, ...taleList().filter((q) => q.seen)];
      pages.leaf.innerHTML = `<h2>${paper.title('The story so far', Math.round(clamp(phone.h * 0.066, 32, 84)), { seed: 6 })}</h2>
<div class="tell"><canvas class="big"></canvas><h3></h3></div>
<div class="shots rolls">${l.map((q) => `<button class="go shot" data-do="scene" data-name="${q.name}" data-title="${q.title}" aria-label="${q.title}"><canvas></canvas></button>`).join('')}</div>
<nav class="turn"><button class="go" data-do="all">Show it all</button><button class="go first" data-do="back">Back</button></nav>`;
      this.todo = [...pages.leaf.querySelectorAll('.shot')];
      const at = pages.leaf.querySelector(`.shot[data-name="${o?.at || 'way'}"]`) || this.todo[0];
      this.seen(at);
      if (o?.at) pages.focus(at);
    },
    now: () => ({ at: pages.leaf.querySelector('.big')?.dataset.n }),
    leave() {
      this.todo = [];
      stills.clear();
    },
    // one small picture in a frame, so that the page is there at once
    tick() {
      const b = this.todo?.shift();
      if (!b) return;
      const c = b.firstChild,
        p = still(b.dataset.name);
      if (!p) return;
      c.width = 300;
      c.height = Math.round((300 * p.height) / p.width);
      c.getContext('2d').drawImage(p, 0, 0, c.width, c.height);
    },
    seen(b) {
      const n = b?.dataset.name,
        c = pages.leaf.querySelector('.big');
      if (!n || !c || c.dataset.n === n) return;
      const p = still(n);
      if (!p) return;
      c.dataset.n = n;
      c.width = p.width;
      c.height = p.height;
      c.getContext('2d').drawImage(p, 0, 0);
      const h = pages.leaf.querySelector('.tell h3');
      h.innerHTML = paper.title(b.dataset.title, Math.round(clamp(phone.h * 0.046, 22, 60)), { seed: 4 });
      paper.wordsIn(h);
    },
    back() {
      const f = this.from;
      if (f && f !== 'title' && pages.list[f]) return pages.open(f);
      pages.close();
      if (state === 'title') openTitle();
    },
    does: {
      back: () => page.back(),
      scene(b) {
        const n = b.dataset.name;
        if (n === 'way') return;
        artTale(n, () => pages.open('story', { at: n }));
      },
      // one after the other; whoever holds the key or presses Escape comes back here
      all() {
        const l = taleList().filter((q) => q.seen);
        let k = 0;
        const next = () => {
          const q = !stage.quit && l[k++];
          if (q) stage.play(q.name, next);
          else {
            pages.root.classList.add('still'); // the page is there at once, and the title behind it is not seen
            pages.open('story', { at: l[max(0, k - 2)]?.name });
            setTimeout(() => pages.root.classList.remove('still'), 120);
          }
        };
        if (!l.length) return;
        pages.close();
        stage.quit = false;
        next();
      },
    },
  });
  // its tag hangs on the map (pages/map.js)
  pages.list.map.does.story = () => pages.open('story', { from: 'map' });
}
