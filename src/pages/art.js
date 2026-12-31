// ───────── "Art": everything that was painted for this game, to look at in peace. Its tag hangs on the map.
// Places, heroes, soldiers and giants stand there alive: the page is see-through, and behind it the battle picture shows only them. Drag to turn, wheel to
// get closer. Weapons, badges, story and one's own paintings lie on paper. What a player has not met yet is a question mark, until he asks to see it all.
//   Nothing counts here: it runs aside, like the master's yard (`aside` in pages/yard.js)
//   The names above, the caption and the buttons are made once and answer at once; only what stands behind them changes, a moment later and under paper
const ART = {
  places: {
    name: 'Places',
    hour: { wall: 175 }, // when its second face is at its best: at this second of the night the sun is up
    list() {
      return PLACES.flatMap((id) => [
        { id, name: placeName(id), has: map.open(id) },
        { id, hour: this.hour[id], face: FACES[id]?.id, name: FACES[id]?.name, has: !!save.get('best.' + id + '.won', 0) },
      ]).filter((q) => q.name);
    },
    show(q) {
      aside.again({ id: q.id, face: q.face, army: true });
      wake.fill(1e9, 0, nA); // the army sleeps in its ranks as long as one looks
      return { hour: q.hour, x: 0, z: place.start[1] * 0.8, y: 0, D: min(HALF * 1.5, 105), p: 0.5, least: 24 };
    },
  },
  heroes: {
    name: 'Heroes',
    stays: () => true,
    list: () => Object.keys(makers).map((id) => ({ id, name: makers[id].name, line: makers[id].says, has: id === 'apprentice' || book.has('maker.' + id) })),
    show(q) {
      aside.again({ id: 'pit', maker: q.id });
      // the twins never stand alone
      const [x, z] = twin ? [(hero.x + twin.x) / 2, (hero.z + twin.z) / 2] : [hero.x, hero.z];
      return { x, z, p: 0.27, least: 2.6, ...artFrame({ high: 2, wide: twin ? 2 : 0.8 }, 0.27) };
    },
  },
  soldiers: {
    name: 'Soldiers',
    // each in a place where he fights, and so in its colours: [kind, how high he is with all he carries, how far it reaches to the side] in metres
    home: {
      pit: [['spear', 2, 0.6], ['lantern', 1.8, 0.7], ['sweeper', 1.9, 1.1], ['captain', 5.1, 1.5]],
      river: [['water', 1.8, 1.4], ['guard', 2.8, 0.9]],
      town: [['drummer', 2.3, 1.1], ['rider', 4.2, 1.4]],
      wall: [['shield', 2.2, 0.8], ['archer', 1.7, 0.8]],
      harbour: [['jar', 2.8, 0.8], ['standard', 3.7, 1]],
    },
    spot: { wall: [35, -79] }, // where nothing stands close behind him
    stays: (q) => q.place === place.id,
    list() {
      return Object.entries(this.home).flatMap(([place, l]) =>
        l.map(([id, high, wide]) => {
          const t = KIND.findIndex((k) => k.id === id);
          return { id, t, place, high, wide, name: WHO[id]?.[0] || KIND[t].name, line: WHO[id]?.[1], has: !t || !!save.get('foes.seen.' + id, 0) };
        }),
      );
    },
    show(q) {
      aside.again({ id: q.place });
      const [x, z] = this.spot[q.place] || place.start;
      hero.alive = false; // nobody looks at him here
      const own = nA;
      add(x, z, q.t, true);
      const f = muster('yard', [own], null, { x, z, a0: 0, a: 0, free: true, late: 9 });
      return { x, z, p: 0.27, least: 3, block: f, ...artFrame(q, 0.27) };
    },
  },
  giants: {
    name: 'Giants',
    home: { walker: 'pit', serpent: 'river', lion: 'town', wheel: 'wall', wave: 'harbour', hand: 'palace', emperor: 'palace' },
    spot: { serpent: [0, -2], wheel: [0, 75] }, // elsewhere he stands where a night begins
    list() {
      return Object.keys(this.home).map((id) => ({ id, name: giantKinds[id].name, has: !!save.get('tale.seen.giant-' + id, 0) || !!save.get('best.' + this.home[id] + '.won', 0) && id !== 'emperor' }));
    },
    show(q) {
      aside.again({ id: this.home[q.id] });
      hero.alive = false;
      const g = showGiant(q.id, ...(this.spot[q.id] || place.start));
      return { x: g.home[0], z: g.home[1], p: 0.2, least: g.takes.high * 0.7, giant: g, ...artFrame(g.takes, 0.2) };
    },
  },
  weapons: { name: 'Weapons', flat: true },
  badges: { name: 'Badges', flat: true },
  story: { name: 'Story', flat: true },
  mine: { name: 'My paintings', flat: true },
};
// how much of the height of the picture is free, between the names above and the caption: [from, to], 0 to 1 from above
const artFree = () => {
  const of = (e, n, or) => (pages.leaf.querySelector(e)?.getBoundingClientRect()[n] ?? or * innerHeight) / innerHeight;
  return [of('.arttop', 'bottom', 0.1) + 0.01, of('.cap', 'top', 0.85) - 0.01];
};
// how far the eye stands, and at what height it looks, to see something whole from all sides between those two
function artFrame(takes, p) {
  const { wide, high } = takes,
    [a, b] = artFree(),
    f = Math.tan(0.31),
    D = wide + max((high * cos(p) + 2 * wide * sin(p)) / (2 * f * (b - a)), wide / ((f * innerWidth) / innerHeight) / 0.94);
  return { D, y: high / 2 - 0.8 - ((1 - a - b) * f * D) / cos(p), fits: [takes, p], size: innerWidth + 'x' + innerHeight };
}
let artRoom = null; // while something stands there alive: { key, x, z, y, D, p, least, … } what the camera looks at
const artHour = YARD.light; // the time of the day beside the game
const artAll = () => !!opt('artall');
// paper over the place while it changes; it lies below the page, whose names and arrows stay (body.atart in pages/style.css)
const artSheet = (v) => {
  opening.hold = v;
  openingSheet(v);
};
// the camera belongs to whoever looks
const artLead = (c, dt) => {
  const r = artRoom;
  if (!r) return;
  // first a quiet look from the front, then it begins to go round, until somebody turns it himself
  if ((r.still -= dt) < 0 && r.spin) {
    // round a whole place; before a figure to and fro, so that nothing of the place comes between
    if (r.fits) r.yaw = -0.3 + 0.62 * sin((r.turned = (r.turned || 0) + 0.26 * min(1, -r.still) * dt));
    else r.yaw += r.spin * min(1, -r.still) * dt;
  }
  r.nowD = lerp(r.nowD, r.D * r.zoom * (r.fits ? 1 : phone.far), 1 - exp(-6 * dt));
  // whoever looks from outside of the place looks over its edge, not through what stands there
  const out = clamp((r.nowD * cos(r.p) - HALF + 22) / 28, 0, 1),
    p = r.fits ? r.p : max(r.p, Math.asin(min(0.95, (34 * out) / r.nowD)));
  Object.assign(c, { x: r.x, z: r.z, y: r.y, D: r.nowD, p, yaw: r.yaw, ux: 0, uz: 0 });
};
on(
  'step',
  () => {
    if (!artRoom) return;
    for (const k in keys) keys[k] = 0; // the arrows turn the pages here, they do not run
    hero.vx = hero.vz = 0;
    hero.inv = 9;
    run = min(run, artRoom.hour || 15); // whatever a place does later in its night does not come
    if (place.id === 'palace') pl.next = 9; // no pearl falls on whoever is shown
    const f = artRoom.block;
    if (f) {
      f.late = 9;
      f.t = 0;
      drillAt[f.id] = f;
      if (!drills.includes(f)) drills.push(f);
    }
  },
  -99,
);
// Scenes and shows of a place also ask for the camera, and when they end they leave it to nobody: as long as somebody looks here, it stays here
on('step', () => artRoom && (camLead = artLead), 99);
// the hall of the Emperor is black, in the battle one lamp after the other is lit: here all of them burn, and a warm light stands round whoever is shown
on('lights', () => {
  const r = artRoom;
  if (!r || place.id !== 'palace') return;
  for (const l of pl.lamps) if (!l.down) ((l.on = true), (l.v = 1));
  if (!r.giant) return;
  const w = r.giant.takes.wide;
  for (let k = 0; k < 6; k++) {
    const a = r.yaw + (k / 6) * TAU;
    light(r.x + sin(a) * (w + 5), r.z + cos(a) * (w + 5), w * 1.6 + 14, r.giant.takes.high * 0.7, 1.5, 1.22, 0.9, 0);
  }
}, -1);
pages.list.art = {
  tab: 'places',
  at: 0,
  due: 0, // when the picture behind the page changes: a moment after the last press, so that whoever leafs quickly does not wait for what he passes
  last: 0, // the last press: after two in a row a third is likely
  lists: {}, // what there is to see, as it was before the page began: beside the game everything counts as met
  thumbs: {},
  get slip() {
    return !ART[this.tab].flat;
  },
  now: () => ({ keep: true }),
  make(o) {
    if (o?.tab) ((this.tab = o.tab), (this.at = o.at || 0));
    const s = phone.size();
    if (!aside.on) this.lists = {};
    document.body.classList.add('atart');
    const tabs = Object.keys(ART)
      .map((k) => `<button class="go tab" data-do="tab" data-k="${k}">${ART[k].name}</button>`)
      .join('');
    pages.leaf.innerHTML = `<div class="arttop"><h2>${paper.word('Art', Math.round(66 * s), { seed: 3 })}</h2><nav>${tabs}</nav></div><div class="artbody"></div>
<div class="artend"><button class="go" data-do="all"><span></span></button><button class="go first" data-do="back">Back</button></div>`;
    for (const e of [pages.leaf.querySelector('.arttop'), ...pages.leaf.querySelectorAll('.artend .go')]) paper.under(e, { seed: 5, tear: 4, shadow: 0.25 });
    this.fill();
    pages.focus(pages.leaf.querySelector('.tab.on'), true);
  },
  // everything but the frame: another tab, or more to see
  fill() {
    const flat = !!ART[this.tab].flat,
      b = document.createElement('div');
    b.className = 'artbody';
    pages.leaf.querySelector('.artbody').replaceWith(b);
    pages.leaf.classList.toggle('live', !flat);
    pages.root.classList.toggle('slip', !flat);
    pages.root.classList.toggle('clear', !flat);
    for (const e of pages.leaf.querySelectorAll('.tab')) e.classList.toggle('on', e.dataset.k === this.tab);
    pages.leaf.querySelector('[data-do=all] span').textContent = artAll() ? 'Hide what I have not seen' : 'Show everything (spoilers)';
    pages.top();
    this.todo = [];
    if (flat) {
      this.due = 0;
      artSheet(false);
      this.flat(phone.size());
    } else {
      b.innerHTML = `<div class="cap"><button class="go" data-do="prev" aria-label="the one before">‹</button><div><b></b><small></small><i></i></div><button class="go" data-do="next" aria-label="the next one">›</button></div>`;
      paper.under(b.firstChild, { seed: 9, tear: 5, shadow: 0.3 });
      this.live();
    }
    pages.dress();
  },
  // ── what stands there alive
  live() {
    const l = (this.l = this.lists[this.tab] ||= ART[this.tab].list()),
      n = (this.at = ((this.at % l.length) + l.length) % l.length),
      q = l[n],
      seen = q.has || artAll(),
      [name, line, count] = pages.leaf.querySelectorAll('.cap b, .cap small, .cap i');
    name.textContent = seen ? q.name : '?';
    line.textContent = seen ? q.line || '' : 'You have not met this yet';
    count.textContent = `${n + 1} of ${l.length}`;
    document.body.classList.toggle('unmet', !seen);
    pages.leaf.querySelector('.unknown')?.remove();
    if (!seen) {
      // no place to look at: only paper
      this.due = 0;
      artRoom = null;
      artSheet(true);
      pages.leaf.querySelector('.artbody').insertAdjacentHTML('afterbegin', `<div class="unknown">${paper.word('?', Math.round(innerHeight * 0.36), { seed: 4 })}</div>`);
      return pages.dress();
    }
    const key = this.tab + n;
    if (artRoom?.key === key) return void ((this.due = 0), artRoom.seen && artSheet(false));
    // from one to the next in the same place: they change at once, nothing has to be hidden
    const near = artRoom?.seen && !opening.sheet && ART[this.tab].stays?.(q, l),
      t = performance.now();
    if (!near) artSheet(true);
    this.due = t + (near ? 0 : t - this.last < 900 ? 420 : 190);
    this.last = t;
  },
  // the last wish comes true, below the paper
  raise() {
    const q = this.l[this.at],
      light = (YARD.light = q.hour || artHour),
      look = style,
      r = ART[this.tab].show(q);
    if (q.hour) run = light - 8;
    if (look !== style) opening.place = null; // the other face of the same place has other colours, they have to be ready too (engine/clock.js)
    load.warmed = place.id; // no surprises here that would have to be made ready
    artRoom = { key: this.tab + this.at, zoom: 1, yaw: -0.3, spin: artHeld ? 0 : 0.16, still: 1.6, nowD: r.D * 1.15, pictures: 0, from: performance.now(), ...r };
    camLead = artLead;
    if (hasScreen) $('#title').style.display = 'none';
  },
  // ── what lies on paper
  flat(s) {
    const b = pages.leaf.querySelector('.artbody'),
      all = artAll(),
      tile = (pic, name, more = '') => {
        const e = document.createElement(more ? 'button' : 'div');
        e.className = 'art1' + (more ? ' go' : '');
        if (more) ((e.dataset.do = 'play'), (e.dataset.n = more));
        e.append(pic);
        e.insertAdjacentHTML('beforeend', `<b>${name}</b>`);
        b.append(e);
      };
    b.classList.add('box', this.tab);
    if (this.tab === 'weapons') {
      const px = Math.round(150 * s);
      for (const k in UP) tile(thingPic(k, px, { ghost: !(all || recipes.open(k)) }), UP[k].name);
      for (const k of shop.brushes.list) tile(thingPic('brush-' + k, px), BRUSHES[k].name);
    } else if (this.tab === 'badges') {
      const px = Math.round(104 * s);
      for (const q of book.all) {
        const has = all || book.done(q.id);
        tile(badges.paint(q, px, has ? 'won' : 'open'), has ? q.name : '?');
      }
    } else if (this.tab === 'story')
      for (const q of taleList()) {
        const c = document.createElement('canvas'),
          seen = all || q.seen;
        [c.width, c.height] = [480, 270];
        tile(c, seen ? q.title : '?', seen ? q.name : '');
        if (seen) this.todo.push([c, q.name]);
      }
    else
      gallery.all().then((l) => {
        if (pages.at !== 'art' || this.tab !== 'mine' || !b.isConnected) return;
        if (!l.length) return void (b.innerHTML = '<p class="none">Every night you play leaves a painting here. None yet.</p>');
        this.urls?.forEach((u) => URL.revokeObjectURL(u));
        this.urls = l.map((p) => URL.createObjectURL(p.blob));
        l.forEach((p, i) => {
          const im = new Image();
          im.src = this.urls[i];
          tile(im, `${nightName(p.id, p.face)}, ${fmt(p.kills || 0)} broken`, 'mine' + i);
        });
        pages.dress();
      });
  },
  tick() {
    if (ART[this.tab].flat) {
      if (aside.on) return this.gone(); // the paper is there by now and hides it
      // the story: one picture in a frame, so that the page is there at once
      if (!this.todo.length) return;
      const [c, name] = this.todo.shift(),
        p = (this.thumbs[name + phone.up] ||= pages.list.story.still(name));
      if (!p) return;
      c.height = Math.round((480 * p.height) / p.width);
      c.getContext('2d').drawImage(p, 0, 0, c.width, c.height);
      return;
    }
    const r = artRoom,
      t = performance.now();
    if (r?.fits && r.size !== innerWidth + 'x' + innerHeight) Object.assign(r, artFrame(...r.fits)); // the window has another size
    if (this.due) {
      if (t >= this.due) ((this.due = 0), this.raise());
    } else if (r && !r.seen && opening.at && opening.place === place.id && (this.tab === 'soldiers' && !pCrowd.done() ? (pCrowd.hurry(), false) : ++r.pictures > (r.giant ? 12 : 3))) {
      // a giant needs a few steps until everybody sits where he belongs
      r.seen = true;
      artSheet(false);
    }
  },
  // the game comes back as it was
  gone() {
    artRoom = null;
    this.due = 0;
    artSheet(false);
    if (!aside.on) return;
    camLead = null;
    cam.y = 0;
    aside.back();
    YARD.light = artHour;
    load.warmed = null;
  },
  leave() {
    this.urls?.forEach((u) => URL.revokeObjectURL(u));
    this.urls = null;
    this.todo = [];
    pages.root.classList.remove('clear');
    document.body.classList.remove('atart', 'unmet');
  },
  go(tab, n = 0) {
    this.tab = tab;
    this.at = n;
    this.fill();
    pages.focus(pages.leaf.querySelector('.tab.on'), true);
  },
  act(what) {
    const l = Object.keys(ART),
      d = { left: -1, prev: -1, right: 1, next: 1 }[what];
    if (d && !ART[this.tab].flat) return ((this.at += d), this.live(), true);
    // long lists with nothing in them to press: the keys roll them
    const b = pages.leaf.querySelector('.artbody.weapons, .artbody.badges'),
      roll = { up: -1, down: 1 }[what];
    if (b && roll) {
      const y = b.scrollTop;
      b.scrollTop += roll * b.clientHeight * 0.45;
      if (abs(b.scrollTop - y) > 1) return true;
    }
    const t = { up: -1, down: 1 }[what] || (pages.cur?.classList.contains('tab') ? d : 0);
    if (t && (!ART[this.tab].flat || pages.cur?.classList.contains('tab')) && !(ART[this.tab].flat && what === 'down')) return (this.go(l[(l.indexOf(this.tab) + t + l.length) % l.length]), true);
    if (what === 'wheelup' || what === 'wheeldown') return artRoom ? ((artRoom.zoom = clamp(artRoom.zoom * (what === 'wheelup' ? 0.88 : 1.14), artRoom.least / artRoom.D, artRoom.fits ? 1.5 : 1.1)), true) : false;
    return false;
  },
  back() {
    this.gone();
    pages.open('map');
  },
  does: {
    back: () => pages.list.art.back(),
    tab: (b) => pages.list.art.go(b.dataset.k),
    prev: () => pages.list.art.act('prev'),
    next: () => pages.list.art.act('next'),
    all() {
      setOpt('artall', !artAll());
      pages.list.art.fill();
    },
    play(b) {
      const n = b.dataset.n;
      pages.list.art.gone();
      if (n.startsWith('mine')) return pages.open('gallery', { from: 'art', at: +n.slice(4) });
      artTale(n);
    },
  },
};
// whoever opens another page over this one: the game comes back all the same
on('page', (name) => name !== 'art' && aside.on && !yard.what && pages.list.art.gone());
// From the page into a scene of the tale and back. Paper lies in between: the battle that waits below is never seen
function artTale(name, back = () => pages.open('art', { tab: 'story' })) {
  if (artTale.on) return;
  const skip = stage.skip,
    still = (v) => pages.root.classList.toggle('still', v), // the scroll is there or gone at once, it does not unroll
    after = (ms, f) => setTimeout(() => safely(f), ms);
  artTale.on = true;
  opening.hold = true;
  openingSheet(true);
  after(230, () => {
    still(true);
    pages.close();
    let left = false;
    stage.skip = () => {
      if (left || !stage.on) return;
      left = true;
      artSheet(true);
      after(230, () => stage.on && skip());
    };
    stage.play(name, () => {
      stage.skip = skip;
      back();
      after(120, () => ((artTale.on = false), still(false), artSheet(false)));
    });
    after(120, () => left || artSheet(false));
  });
}
// Drag to turn it, with the mouse or a finger. A drag may begin while the picture is still changing: it takes hold as soon as there is something to turn
let artHeld = null;
if (hasScreen) {
  const root = pages.root,
    drop = () => (artHeld = null);
  root.addEventListener('pointerdown', (e) => {
    if (pages.at !== 'art' || ART[pages.list.art.tab].flat || e.button || (artHeld && e.pointerType === 'touch') || e.target.closest('.go, .arttop, .cap')) return;
    artHeld = { id: e.pointerId, x: e.clientX, y: e.clientY };
    if (artRoom) artRoom.spin = 0;
    safe(() => root.setPointerCapture(e.pointerId)); // also when it is let go outside of the window
  });
  addEventListener('pointermove', (e) => {
    const h = artHeld;
    if (!h || e.pointerId !== h.id) return;
    if (pages.at !== 'art' || (e.pointerType === 'mouse' && !(e.buttons & 1))) return drop();
    const dx = e.clientX - h.x,
      dy = e.clientY - h.y;
    h.x = e.clientX;
    h.y = e.clientY;
    if (!artRoom?.seen || opening.sheet) return;
    artRoom.spin = 0;
    artRoom.yaw -= (dx / innerHeight) * 3;
    artRoom.p = clamp(artRoom.p + (dy / innerHeight) * 1.6, 0.06, 1.35);
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(n, (e) => artHeld?.id === e.pointerId && drop());
  addEventListener('blur', drop);
}
