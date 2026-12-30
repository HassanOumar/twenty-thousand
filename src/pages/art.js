// ───────── "Art": everything that was painted for this game, to look at in peace. Its tag hangs on the map.
// Places, heroes, soldiers and giants stand there alive: the page is see-through, and behind it the battle picture shows only them. Drag to turn, wheel to
// get closer. Weapons, badges, story and one's own paintings lie on paper. What a player has not met yet is a question mark, until he asks to see it all.
//   Nothing counts here: it runs aside, like the master's yard (`aside` in pages/yard.js)
const ART = {
  places: {
    name: 'Places',
    list: () =>
      PLACES.flatMap((id) => [
        { id, name: placeName(id), has: map.open(id) },
        { id, face: FACES[id]?.id, name: FACES[id]?.name, has: !!save.get('best.' + id + '.won', 0) },
      ]).filter((q) => q.name),
    show(q) {
      aside.again({ id: q.id, face: q.face, army: true });
      return { x: 0, z: 0, y: 0, D: min(HALF * 1.5, 105), p: 0.5, least: 24 };
    },
  },
  heroes: {
    name: 'Heroes',
    list: () => Object.keys(makers).map((id) => ({ id, name: makers[id].name, line: makers[id].says, has: id === 'apprentice' || book.has('maker.' + id) })),
    show(q) {
      aside.again({ id: 'pit', maker: q.id });
      return { x: hero.x, z: hero.z, y: -0.2, D: 4.7, p: 0.3, least: 2.6 };
    },
  },
  soldiers: {
    name: 'Soldiers',
    // each in a place where he fights, and so in its colours: [kind, how high and how far the eye stands]
    home: {
      pit: [['spear'], ['lantern'], ['sweeper'], ['captain', 0.55, 1.35]],
      river: [['water'], ['guard', 0.5, 1.1]],
      town: [['drummer'], ['rider', 0.9, 1.45]],
      wall: [['shield', 0.4, 1.1], ['archer']],
      harbour: [['jar', 0.8, 1.35], ['standard', 0.9, 1.5]],
    },
    list() {
      return Object.entries(this.home).flatMap(([place, l]) =>
        l.map(([id, up = 0, far = 1]) => {
          const t = KIND.findIndex((k) => k.id === id);
          return { id, t, place, up, far, name: WHO[id]?.[0] || KIND[t].name, line: WHO[id]?.[1], has: !t || !!save.get('foes.seen.' + id, 0) };
        }),
      );
    },
    show(q) {
      aside.again({ id: q.place });
      const x = hero.x,
        z = hero.z,
        size = KIND[q.t].size;
      awayWithHim();
      const own = nA;
      add(x, z, q.t, true);
      const f = muster('yard', [own], null, { x, z, a0: 0, a: 0, free: true, late: 9 });
      return { x, z, y: 0.1 * size + q.up, D: 5.6 * size * q.far, p: 0.3, least: 3, block: f };
    },
  },
  giants: {
    name: 'Giants',
    home: { walker: 'pit', serpent: 'river', lion: 'town', wheel: 'wall', wave: 'harbour', hand: 'palace', emperor: 'palace' },
    far: { lion: 4.2, wave: 4.2, serpent: 3.6 },
    list() {
      return Object.keys(this.home).map((id) => ({ id, name: giantKinds[id].name, has: !!save.get('tale.seen.giant-' + id, 0) || !!save.get('best.' + this.home[id] + '.won', 0) && id !== 'emperor' }));
    },
    show(q) {
      aside.again({ id: this.home[q.id] });
      const K = giantKinds[q.id],
        [x, z] = K.at?.() || [place.start[0], place.start[1] - 4];
      for (let k = 0, n = (K.count || 3000) * 1.12; k < n; k++) {
        const a = k * 2.39996,
          r = 6 + 24 * sqrt(k / n);
        add(clamp(x + cos(a) * r, 4 - HALF, HALF - 4), clamp(z + sin(a) * r, 4 - HALF, HALF - 4), 0, true);
      }
      const g = wakeGiant(q.id, x, z, 1);
      // in the battle he leans away from the eye above him; here one walks round him
      g.loom = 0;
      for (let b = 0; b < g.bones.length; b++) boneM[(g.bone0 + b) * 16 + 14] = 0;
      return { x: g.x, z: g.z, y: g.h * 0.34, D: g.h * (this.far[q.id] || 3.2), p: 0.26, least: 12, giant: g };
    },
  },
  weapons: { name: 'Weapons', flat: true },
  badges: { name: 'Badges', flat: true },
  story: { name: 'Story', flat: true },
  mine: { name: 'My paintings', flat: true },
};
// nobody looks at the hero here
function awayWithHim() {
  const e = HALF - 6;
  hero.x = hero.px = clamp(hero.x + 40, -e, e);
  if (abs(hero.x - place.start[0]) < 30) hero.x = hero.px = clamp(place.start[0] - 40, -e, e);
}
let artRoom = null; // while something stands there alive: { x, z, y, D, p, least, … } what the camera looks at
const artAll = () => !!opt('artall');
// the camera belongs to whoever looks
const artLead = (c, dt) => {
  const r = artRoom;
  if (!r) return void (camLead = null);
  const g = r.giant,
    k = 1 - exp(-6 * dt);
  if (g) ((r.x += (g.x - r.x) * k), (r.z += (g.z - r.z) * k));
  r.yaw += r.spin * dt;
  r.nowD = lerp(r.nowD, r.D * r.zoom, k);
  Object.assign(c, { x: r.x, z: r.z, y: r.y, D: r.nowD, p: r.p, yaw: r.yaw, ux: 0, uz: 0 });
};
on(
  'step',
  () => {
    if (!artRoom) return;
    for (const k in keys) keys[k] = 0; // the arrows turn the pages here, they do not run
    hero.vx = hero.vz = 0;
    hero.inv = 9;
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
pages.list.art = {
  tab: 'places',
  at: 0,
  get slip() {
    return !ART[this.tab].flat;
  },
  make(o) {
    if (o?.tab) ((this.tab = o.tab), (this.at = o.at || 0));
    const S = ART[this.tab],
      s = innerHeight < 520 ? 0.5 : clamp(innerHeight / 1080, 0.6, 1.4);
    pages.leaf.classList.toggle('live', !S.flat);
    pages.root.classList.toggle('clear', !S.flat);
    const tabs = Object.keys(ART)
      .map((k) => `<button class="go tab ${k === this.tab ? 'on' : ''}" data-do="tab" data-k="${k}">${ART[k].name}</button>`)
      .join('');
    pages.leaf.innerHTML = `<div class="arttop"><h2>${paper.word('Art', Math.round(66 * s), { seed: 3 })}</h2><nav>${tabs}</nav></div><div class="artbody"></div>
<div class="artend"><button class="go" data-do="all">${artAll() ? 'Hide what I have not seen' : 'Show everything (spoilers)'}</button><button class="go first" data-do="back">Back</button></div>`;
    for (const e of S.flat ? [] : [pages.leaf.querySelector('.arttop'), pages.leaf.querySelector('.artend')]) paper.under(e, { seed: 5, tear: 4, shadow: 0.25 });
    S.flat ? this.flat(s) : this.live();
    pages.focus(pages.leaf.querySelector('.tab.on'));
  },
  // ── what stands there alive
  live() {
    const S = ART[this.tab],
      l = (this.l = S.list()),
      n = (this.at = (this.at + l.length) % l.length),
      q = l[n],
      seen = q.has || artAll();
    pages.leaf.querySelector('.artbody').innerHTML = `<div class="cap"><button class="go" data-do="prev" aria-label="the one before">${'‹'}</button><div><b>${seen ? q.name : '?'}</b><small>${seen ? q.line || '' : 'You have not met this yet'}</small><i>${n + 1} of ${l.length}</i></div><button class="go" data-do="next" aria-label="the next one">${'›'}</button></div>`;
    paper.under(pages.leaf.querySelector('.cap'), { seed: 9, tear: 5, shadow: 0.3 });
    pages.dress();
    const r = seen ? S.show(q) : (aside.again({ id: 'pit' }), awayWithHim(), { x: place.start[0], z: place.start[1], y: 0, D: 20, p: 0.6, least: 20 });
    artRoom = { zoom: 1, yaw: -0.35, spin: 0.16, nowD: r.D * 1.25, ...r };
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
    this.gone();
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
    } else if (this.tab === 'story') this.todo = taleList().map((q) => ({ ...q, seen: all || q.seen })), this.todo.forEach((q) => tile(document.createElement('canvas'), q.seen ? q.title : '?', q.seen ? q.name : ''));
    else
      gallery.all().then((l) => {
        if (pages.at !== 'art' || this.tab !== 'mine') return;
        if (!l.length) return void (b.innerHTML = '<p class="none">Every night you play leaves a painting here. None yet.</p>');
        this.urls = l.map((p) => URL.createObjectURL(p.blob));
        l.forEach((p, i) => {
          const im = new Image();
          im.src = this.urls[i];
          tile(im, `${nightName(p.id, p.face)}, ${fmt(p.kills || 0)} broken`, 'mine' + i);
        });
        pages.dress();
      });
    pages.dress();
  },
  // the story: one picture in a frame, so that the page is there at once
  tick() {
    if (this.tab !== 'story' || !this.todo?.length) return;
    const k = pages.leaf.querySelectorAll('.art1 canvas').length - this.todo.length,
      q = this.todo.shift(),
      c = pages.leaf.querySelectorAll('.art1 canvas')[k],
      p = q.seen && pages.list.story.still(q.name);
    c.width = 480;
    c.height = p ? Math.round((480 * p.height) / p.width) : 270;
    if (p) c.getContext('2d').drawImage(p, 0, 0, c.width, c.height);
  },
  // the live picture is put away
  gone() {
    if (!artRoom) return;
    artRoom = null;
    camLead = null;
    cam.y = 0;
    aside.back();
  },
  leave() {
    this.urls?.forEach((u) => URL.revokeObjectURL(u));
    this.urls = null;
    this.todo = [];
    pages.root.classList.remove('clear');
  },
  go(tab, n = 0) {
    this.tab = tab;
    this.at = n;
    pages.open('art', null, 60);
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
    if (what === 'wheelup' || what === 'wheeldown') return artRoom ? ((artRoom.zoom = clamp(artRoom.zoom * (what === 'wheelup' ? 0.88 : 1.14), artRoom.least / artRoom.D, 1.8)), true) : false;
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
      pages.list.art.gone(); // what is set beside the game would be forgotten
      setOpt('artall', !artAll());
      pages.open('art', null, 60);
    },
    play(b) {
      const n = b.dataset.n;
      if (n.startsWith('mine')) return pages.open('gallery', { from: 'art', at: +n.slice(4) });
      pages.close();
      stage.play(n, () => pages.open('art', { tab: 'story' }));
    },
  },
};
// drag to turn it, with the mouse or a finger
if (hasScreen) {
  let held = null;
  pages.leaf.addEventListener('pointerdown', (e) => {
    if (!artRoom || pages.at !== 'art' || e.target.closest('.go, .arttop, .artend, .cap')) return;
    held = { x: e.clientX, y: e.clientY };
    artRoom.spin = 0;
  });
  addEventListener('pointermove', (e) => {
    if (!held || !artRoom) return;
    artRoom.yaw -= ((e.clientX - held.x) / innerHeight) * 3;
    artRoom.p = clamp(artRoom.p + ((e.clientY - held.y) / innerHeight) * 1.6, 0.12, 1.35);
    held = { x: e.clientX, y: e.clientY };
  });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => (held = null));
}
