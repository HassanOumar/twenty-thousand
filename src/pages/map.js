// ───────── the scroll map: all places one after the other on one long painting of the earth cut open (pages/caves.js). The apprentice walks along the line of gunpowder,
// from cave to cave, and the picture sinks with him.
const map = (() => {
  // only what is open lies on the scroll, and the next closed place, as an aim
  const ALL = ['today', ...PLACES, 'endless'];
  let WAY = ALL;
  // so high is the painting, the rest of the page is for choosing. Held upright one place fills the width, and a little of both neighbours is seen
  const highOf = (h) => (phone.up ? Math.round(min((innerWidth * 1.12) / 1.3, h * 0.29 + clamp(h - 640, 0, 260) * 0.52)) : h * (phone.low ? 0.7 : 0.8));
  const GLYPH = {
    apprentice: (g) => (dot(g, 50, 60, 20), bar(g, [[50, 40], [58, 24], [70, 18]], 7), star4(g, 74, 16, 12)),
    drummer: (g) => (oval(g, 50, 40, 30, 14, 8), bar(g, [[20, 42], [24, 74], [50, 84], [76, 74], [80, 42]], 8), bar(g, [[30, 24], [44, 38]], 7), bar(g, [[72, 20], [58, 38]], 7)),
    flyer: (g) => (bar(g, [[50, 12], [76, 38], [50, 66], [24, 38], [50, 12]], 8), bar(g, [[50, 12], [50, 66], [42, 78], [56, 90]], 6), bar(g, [[24, 38], [76, 38]], 6)),
    twins: (g) => (dot(g, 32, 28, 13), dot(g, 68, 28, 13), bar(g, [[32, 44], [28, 82]], 14), bar(g, [[68, 44], [72, 82]], 14), bar(g, [[36, 58], [64, 58]], 6)),
    dancer: (g) => (bar(g, [[14, 72], [28, 46], [44, 66], [60, 40], [74, 50]], 12), dot(g, 78, 36, 13), bar(g, [[84, 26], [92, 12]], 5), bar(g, [[70, 26], [66, 12]], 5)),
    bare: (g) => (bar(g, [[30, 84], [28, 50], [34, 22]], 9), bar(g, [[44, 50], [46, 14]], 9), bar(g, [[58, 50], [60, 18]], 9), bar(g, [[70, 54], [74, 28]], 9), bar(g, [[30, 84], [68, 84], [70, 54]], 9)),
    short: (g) => (bar(g, [[18, 64], [34, 38], [48, 58]], 10), bar(g, [[60, 24], [84, 70]], 6), bar(g, [[84, 24], [60, 70]], 6)),
    brittle: (g) => (bar(g, [[30, 16], [34, 50], [50, 58], [66, 50], [70, 16], [30, 16]], 7), bar(g, [[50, 58], [50, 82]], 7), bar(g, [[32, 84], [68, 84]], 7)),
    thirst: (g) => (bar(g, [[50, 14], [28, 52], [34, 76], [50, 84], [66, 76], [72, 52], [50, 14]], 8), bar(g, [[22, 80], [78, 22]], 7)),
    brooms: (g) => (bar(g, [[50, 10], [50, 52]], 7), bar(g, [[30, 58], [70, 58]], 8), bar(g, [[34, 60], [24, 88]], 7), bar(g, [[45, 60], [42, 90]], 7), bar(g, [[55, 60], [58, 90]], 7), bar(g, [[66, 60], [76, 88]], 7)),
    rain: (g) => (bar(g, [[20, 40], [28, 24], [50, 18], [72, 24], [80, 40], [20, 40]], 8), bar(g, [[32, 54], [26, 72]], 7), bar(g, [[52, 54], [46, 72]], 7), bar(g, [[72, 54], [66, 72]], 7), bar(g, [[42, 74], [38, 88]], 7), bar(g, [[62, 74], [58, 88]], 7)),
    drums: (g) => (oval(g, 50, 40, 30, 14, 8), bar(g, [[20, 42], [24, 74], [50, 84], [76, 74], [80, 42]], 8), bar(g, [[44, 36], [30, 14]], 6), bar(g, [[56, 36], [70, 14]], 6)),
    crowd: (g) => [[50, 24], [28, 44], [72, 44], [50, 62]].forEach(([x, y]) => (dot(g, x, y, 9), bar(g, [[x, y + 8], [x, y + 22]], 15))),
    heavy: (g) => (bar(g, [[38, 14], [38, 60], [80, 66], [80, 80], [22, 80], [22, 14], [38, 14]], 8), bar(g, [[18, 92], [84, 92]], 6)),
    fog: (g) => [30, 50, 70].forEach((y, i) => bar(g, Array.from({ length: 9 }, (_, q) => [14 + q * 9, y + sin(q * 0.9 + i * 2) * 6]), 8)),
    festival: (g) => (oval(g, 50, 48, 28, 22, 8), bar(g, [[50, 12], [50, 26]], 6), bar(g, [[38, 74], [62, 74]], 8), bar(g, [[50, 76], [50, 92]], 6), bar(g, [[50, 30], [50, 66]], 5)),
    // second faces: a sun over water, a star of ice, a moon over three colours
    sunrise: (g) => (bar(g, Array.from({ length: 9 }, (_, q) => [50 - cos((q / 8) * PI) * 22, 56 - sin((q / 8) * PI) * 22]), 8), bar(g, [[50, 12], [50, 24]], 6), bar(g, [[18, 26], [28, 35]], 6), bar(g, [[82, 26], [72, 35]], 6), [68, 84].forEach((y, i) => bar(g, Array.from({ length: 9 }, (_, q) => [14 + q * 9, y + sin(q * 1.4 + i * 2) * 4]), 7))),
    ice: (g) => [0, 1, 2, 3, 4, 5].forEach((k) => {
      const a = (k / 6) * TAU, c = cos(a), e = sin(a);
      bar(g, [[50, 50], [50 + c * 38, 50 + e * 38]], 7);
      for (const q of [-1, 1]) bar(g, [[50 + c * 20, 50 + e * 20], [50 + cos(a + q * 0.5) * 34, 50 + sin(a + q * 0.5) * 34]], 5);
    }),
    colour: (g) => (oval(g, 50, 36, 22, 22, 8), dot(g, 24, 76, 10), dot(g, 50, 82, 10), dot(g, 76, 76, 10)),
    iron: (g) => (bar(g, [[20, 18], [80, 18], [78, 58], [50, 88], [22, 58], [20, 18]], 8), dot(g, 50, 46, 10)),
    hurry: (g) => (oval(g, 50, 54, 32, 32, 7), bar(g, [[50, 32], [50, 54], [66, 62]], 7), bar(g, [[36, 12], [22, 24]], 7), bar(g, [[64, 12], [78, 24]], 7)),
  };
  function dot(g, x, y, r) {
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  }
  function oval(g, x, y, a, b, w) {
    g.lineWidth = w;
    g.beginPath();
    g.ellipse(x, y, a, b, 0, 0, 7);
    g.stroke();
  }
  function bar(g, p, w) {
    g.lineWidth = w;
    g.beginPath();
    p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
    g.stroke();
  }
  function star4(g, x, y, r) {
    g.beginPath();
    for (let k = 0; k < 8; k++) g.lineTo(x + cos((k / 8) * TAU) * (k % 2 ? r * 0.35 : r), y + sin((k / 8) * TAU) * (k % 2 ? r * 0.35 : r));
    g.fill();
  }

  let other = false, // the second face of the place is chosen
    mine = [], // the challenges the player has taken
    at = 1, // index in WAY
    x = 1, // where the hero is, in scenes
    face = 1,
    walkT = 0,
    cw = 0,
    ch = 0,
    strip = null,
    man = null,
    todo = [],
    frames = null;
  const faceAt = (id) => (wonAt(id) ? faceOf(id) : null);
  const wonAt = (id) => save.get('best.' + id + '.won', 0) > 0,
    open = (id) => id === 'pit' || book.has('place.' + id),
    painted = (id) => id === 'today' || id === 'endless' || !!places[id],
    stateOf = (id) => (!open(id) ? 0 : wonAt(id) || ((id === 'today' || id === 'endless') && save.get('best.' + id + '.kills', 0)) ? 2 : 1);
  // how high the way is at u, in scene units, u counted in places: flat in the caves, down between them
  const wayY = (u) => floor(u) * caves.DOWN + caves.floor((u - floor(u)) * scenes.W) + 5 * sin(u * 26);
  // held upright no words stand on the painting, so it needs less rock above the caves
  const roof = () => (phone.up ? Math.round(ch * 0.1) : 0);
  // so much of the earth is seen on each side of the scroll, in scene units
  let beside = 0;

  function canvasFor(c, wide) {
    const d = min(paper.dpr(), 2) * min(1, 1300 / cw),
      k = (ch / scenes.H) * d,
      g = c.getContext('2d');
    c.width = wide * k;
    c.height = (scenes.H + 2 * caves.PAD) * k;
    g.scale(k, k);
    g.translate(0, caves.PAD);
    return g;
  }
  function paintScene(c, id, i) {
    const g = canvasFor(c, scenes.W),
      s = stateOf(id),
      end = goesOn() ? false : i === WAY.length - 1;
    caves.place(g, i, id, s, {
      end,
      next: i < WAY.length - 1 && stateOf(WAY[i + 1]) > 0,
      more: id === 'today' ? leaf : null,
      face: other && i === at ? faceAt(id)?.id : null,
    });
    // the line and its ring at this place: red where one can go, only dots where not yet
    const seg = (a, b, w, o) => {
      const p = [];
      for (let q = 0; q <= 12; q++) {
        const u = lerp(a, b, q / 12);
        p.push([u * scenes.W, wayY(i + u) - i * caves.DOWN, w * (0.8 + 0.4 * brush.n1((i + u) * 9))]);
      }
      brush.stroke(g, p, o);
    };
    const RED1 = '#d63a1f',
      dots = (a, b) => {
        for (let q = 0; q < 8; q++) seg(a + ((b - a) * (q + 0.2)) / 8, a + ((b - a) * (q + 0.62)) / 8, 8, { col: '#b79a72', dry: 0.2, seed: q });
      };
    if (s) seg(0, 0.43, 13, { col: RED1, dry: 0.3, seed: i * 2 + 1 });
    else dots(0, 0.43);
    if (!end) i < WAY.length - 1 && stateOf(WAY[i + 1]) ? seg(0.57, 1.01, 13, { col: RED1, dry: 0.3, seed: i * 2 + 2 }) : dots(0.57, 1);
    const cy = caves.FLOOR + 4,
      round = (n, a, b, w) => Array.from({ length: n }, (_, q) => [650 + cos(0.4 + (q / (n - 1.6)) * TAU) * a, cy + sin(0.4 + (q / (n - 1.6)) * TAU) * b, w + w * 0.4 * sin(q)]);
    if (s) {
      brush.wash(g, round(14, 88, 30, 1), s === 2 ? { pit: PIGMENT.vermilion, river: PIGMENT.malachite, town: PIGMENT.vermilion, wall: PIGMENT.azurite, harbour: PIGMENT.azurite, palace: PIGMENT.gold, endless: PIGMENT.rose, today: PIGMENT.gold }[id] : brush.PAPER, 0.85, i + 5);
    }
    brush.stroke(g, round(22, 90, 31, 10), { col: s ? (id === 'palace' || id === 'endless' ? PIGMENT.leaf : brush.INK) : '#b79a72', dry: 0.4, seed: i + 9 });
  }
  // is there still a place that does not lie on the scroll?
  const goesOn = () => !WAY.includes('palace');
  const wonNow = () => Object.fromEntries(PLACES.map((id) => [id, wonAt(id)]));
  // tonight's date on the leaf of the calendar
  function leaf(g) {
    const n = new Date(),
      s = stateOf('today');
    brush.write(g, String(n.getDate()), 548 - brush.width(String(n.getDate()), 210) / 2, 670, 210, { col: s ? brush.RED : PIGMENT.pale, seed: n.getDate() });
    g.font = '40px "Palatino Linotype", Palatino, "Noto Serif", serif';
    g.textAlign = 'center';
    g.fillStyle = s ? brush.INK : PIGMENT.pale;
    g.fillText(n.toLocaleDateString('en-GB', { month: 'long' }), 548, 392);
  }
  const info = (id) => {
    const p = 'best.' + id + (other ? '-' + faceAt(id).id : '') + '.',
      k = save.get(p + 'kills', 0),
      r = save.get(p + 'ring', 0),
      t = save.get(p + 'time', 0),
      l = [];
    if (k) l.push(`<b>${fmt(k)}</b> broken in one night`);
    if (r) l.push(`<b>${fmt(r)}</b> in one ring`);
    if (t) l.push(`won in <b>${floor(t / 60)}:${String(t % 60).padStart(2, '0')}</b>`);
    return l.join('<i class="dot"></i>');
  };
  // ── a new player finds only the place, what one brings and the workshop. The rest comes when it is first earned
  const SHOWN = {
    who: () => Object.keys(makers).some((id) => book.has('maker.' + id)),
    badges: () => book.found > 0 || save.get('sum.nights', 0) > 0,
    book: () => Object.keys(UP).some((k) => book.has('up.' + k)),
  };
  const earned = (id) => SHOWN[id]();
  function whyShut(id) {
    if (id === 'today') return `After three nights: ${save.get('sum.nights', 0)} of 3`;
    if (id === 'endless') return 'Win the Hall of Pearls first';
    const q = book.all.find((q) => q.gives === 'place.' + id);
    return q ? `${q.text} first` : 'Not yet';
  }

  const page = (pages.list.map = {
    make(o) {
      if (o) this.from = o.from;
      const h = pages.leaf.offsetHeight || innerHeight;
      ch = highOf(h);
      cw = Math.round(ch * 1.3);
      const shutOne = PLACES.find((id) => !open(id));
      WAY = ALL.filter((id) => open(id) || id === shutOne);
      at = max(0, WAY.indexOf(o?.to || (night.kind === 'night' ? night.id : night.kind)));
      // whoever comes back after a won night stands before the next place, if it is open and still waits for him
      const wonThere = (id) => save.get('best.' + id + '.won', 0) > 0;
      if (!o?.to && state === 'title' && wonThere(WAY[at])) {
        const next = WAY.findIndex((id, i) => i > at && PLACES.includes(id) && open(id) && !wonThere(id));
        if (next > 0) at = next;
      }
      if (!open(WAY[at])) at = WAY.indexOf('pit');
      other = !!faceAt(WAY[at]) && (o?.other ?? (night.kind === 'night' && !!night.face && night.id === WAY[at]));
      x = at;
      // the painting is as wide as the page; what lies left of the first place and right of the last is painted too
      const k = ch / scenes.H,
        side = max(0, innerWidth / 2 - cw / 2) + 12,
        box = (left, i, wide) => `style="left:${left}px;top:${(i * caves.DOWN - caves.PAD) * k}px;width:${wide}px;height:${ch + 2 * caves.PAD * k}px"`;
      beside = side / k;
      pages.leaf.innerHTML = `<div class="cut" style="height:${Math.round(ch * 1.035 - roof())}px"><div class="strip" style="top:${-roof()}px;width:${cw * WAY.length}px;height:${ch}px">${WAY.map((id, i) => `<canvas class="scene" data-i="${i}" ${box(i * cw, i, cw)}></canvas>`).join('')}<canvas class="beside" ${box(-side, 0, side + caves.OVER * k)}></canvas><canvas class="beside" ${box(WAY.length * cw, WAY.length, side)}></canvas><canvas class="man"></canvas></div>${phone.up ? '<canvas class="lip up"></canvas>' : ''}<canvas class="lip"></canvas></div>
<nav class="tags"><button class="go tag" data-do="shop"><span class="pic keg"></span><span>Workshop<small>${shopWaits() ? '<b>buy now</b>' : shop.dust ? fmt(shop.dust) : ''}</small></span></button><button class="go tag" data-do="book" ${earned('book') ? '' : 'hidden'}>${tagPic('book')}<span>Weapon book<small>${recipes.count} of ${recipes.all}</small></span></button><button class="go tag" data-do="badges" ${earned('badges') ? '' : 'hidden'}><span class="pic one"></span><span>Badges<small>${book.found} of ${book.all.length}</small></span></button></nav>
<nav class="tags right"><button class="go tag" data-do="who">${tagPic('help')}<span>How to play</span></button><button class="go tag" data-do="story" ${nightWon() ? '' : 'hidden'}>${tagPic('story')}<span>Story</span></button><button class="go tag" data-do="art">${tagPic('gallery')}<span>Art</span></button><button class="go tag" data-do="settings">${tagPic('settings')}<span>Settings</span></button></nav>
<button class="go step" data-do="before" aria-label="the place before"><svg viewBox="0 0 20 34"><path d="M15 4L5 17l10 13"/></svg></button><button class="go step on" data-do="after" aria-label="the next place"><svg viewBox="0 0 20 34"><path d="M5 4l10 13L5 30"/></svg></button>
<div class="here"><h2></h2><div class="other"></div></div>
<div class="low"><div class="takes"></div><div class="mid"><p class="line"></p><p class="rec"></p><button class="go first begin" data-do="begin"></button></div><div class="takes r"></div></div>`;
      strip = pages.leaf.querySelector('.strip');
      man = strip.querySelector('.man');
      // the walking apprentice, two steps
      const s = ch * 0.17;
      frames = [0, 1, -1].map((q) => {
        const c = document.createElement('canvas');
        c.width = c.height = s * paper.dpr();
        const g = c.getContext('2d');
        g.scale(c.width / 100, c.height / 100);
        sketch.hero(g, q);
        return c;
      });
      man.width = man.height = frames[0].width;
      man.style.width = man.style.height = s + 'px';
      man.s = s;
      man.f = -1;
      // a finger pushes the painting on to the next place
      let push = null;
      strip.addEventListener('pointerdown', (e) => (push = e.pointerType === 'touch' ? [e.clientX, e.clientY] : null));
      strip.addEventListener('pointerup', (e) => {
        const d = push ? e.clientX - push[0] : 0;
        if (abs(d) > 30 && abs(d) > abs(e.clientY - push[1])) walk(at + (d < 0 ? 1 : -1));
        else push = null;
      });
      strip.addEventListener('click', (e) => {
        if (push) return void (push = null);
        const c = e.target.closest('.scene');
        if (!c) return;
        const i = +c.dataset.i;
        i === at ? page.does.begin() : walk(i);
      });
      // first the one in the middle, then the others, one per picture
      todo = [-1, ...WAY.keys(), WAY.length].sort((a, b) => abs(a - at) - abs(b - at));
      if (caves.ready()) paintNext(); // else the soil comes first, in a picture of its own
      paintLip();
      fillTakes();
      set(at);
      place2();
    },
    leave() {
      todo = [];
      strip = null;
    },
    now: () => ({ to: WAY[at], other }),
    tick(dt) {
      if (!strip) return;
      if (todo.length) paintNext();
      const d = at - x;
      if (abs(d) > 0.002) {
        const v = clamp(d * 4.2, -2.6, 2.6);
        x += abs(v * dt) > abs(d) ? d : v * dt;
        if (abs(d) > 0.02) face = d > 0 ? 1 : -1;
        walkT += abs(v) * dt * 9;
        place2();
      } else if (x !== at || man.f !== 0) {
        x = at;
        walkT = 0;
        place2();
      }
    },
    act(what) {
      const c = pages.cur,
        on = !c || c.classList.contains('begin');
      if (what === 'wheeldown') return walk(at + 1), true;
      if (what === 'wheelup') return walk(at - 1), true;
      if (what === 'next' || what === 'prev') return false;
      if (on && what === 'left') return walk(at - 1), true;
      if (on && what === 'right') return walk(at + 1), true;
      // up: the second face of this place, down: back to the first
      if (on && (what === 'up' || what === 'down') && faceAt(WAY[at]) && other === (what === 'down')) return page.does.face(), true;
      if (on && what === 'down') return pages.focus(pages.leaf.querySelector('.take') || c), true;
      if (on && what === 'up') return pages.focus(pages.leaf.querySelector('.tag')), true;
      if (!on && ((what === 'up' && c.closest('.low')) || (what === 'down' && c.closest('.tags')))) return pages.focus(pages.leaf.querySelector('.begin')), true;
      if (!on && c.closest('.takes') && (what === 'left' || what === 'right')) {
        const l = [...pages.leaf.querySelectorAll('.take')],
          to = l[l.indexOf(c) + (what === 'right' ? 1 : -1)];
        if (to) pages.focus(to);
        return true;
      }
      if (what === 'KeyE' || (what === 'next' && hands.last === 'pad')) return page.does.shop(), true;
      if (what === 'KeyB' && earned('book')) return page.does.book(), true;
      if (what === 'KeyG') return page.does.art(), true;
      if (what === 'start') return page.does.begin(), true;
      return false;
    },
    back() {
      if (state === 'title') {
        pages.close();
        openTitle();
      } else if (this.from === 'after' && result && !/^(play|pause)$/.test(state)) pages.open('after', result);
      else pages.open('settings', { from: 'map' });
    },
    does: {
      shop: () => pages.open('shop', { from: 'map' }),
      badges: () => pages.open('badges', { from: 'map' }),
      book: () => pages.open('book', { from: 'map' }),
      art: () => pages.open('art', { tab: pages.list.art.tab }),
      settings: () => pages.open('settings', { from: 'map' }),
      who: () => pages.open('who', { from: 'map', at: 0 }),
      choice: (b) => pages.open('choice', { what: b.dataset.what, to: WAY[at], other }),
      before: () => walk(at - 1),
      after: () => walk(at + 1),
      face() {
        other = !other;
        if (!todo.includes(at)) todo.unshift(at); // its painting shows the other weather
        snd.turn?.();
        set(at);
        pages.focus(pages.leaf.querySelector('.begin'));
      },
      begin() {
        const id = WAY[at];
        if (!open(id) || !painted(id)) {
          pages.leaf.querySelector('.begin').classList.remove('no');
          void pages.leaf.offsetWidth;
          pages.leaf.querySelector('.begin').classList.add('no');
          return;
        }
        choosePlace(id);
        dive();
      },
    },
  });
  // which night this is
  function choosePlace(id) {
    night.kind = id === 'today' || id === 'endless' ? id : 'night';
    night.seed = 0;
    night.face = '';
    if (id === 'today') {
      Object.assign(night, todaysNight());
      if (!places[night.id]) night.id = 'pit';
      const who = typeof makers === 'undefined' ? ['apprentice'] : Object.keys(makers);
      night.maker = who[floor(brush.rng(night.seed)() * who.length)];
    } else {
      night.vows = mine.filter(challengeOpen);
      night.maker = save.get('last.maker', 'apprentice');
      if (night.maker !== 'apprentice' && !book.has('maker.' + night.maker)) night.maker = 'apprentice';
      night.id = id === 'endless' ? 'pit' : id;
      if (other && faceAt(id)) night.face = faceAt(id).id;
    }
    save.set('last.place', id);
  }
  function paintNext() {
    if (!caves.ready()) return void caves.ground();
    const i = todo.shift();
    if (i === undefined || !strip) return;
    const c = strip.querySelector(`[data-i="${i}"]`) || strip.querySelectorAll('.beside')[i < 0 ? 0 : 1];
    if (i < 0) caves.mouth(canvasFor(c, beside + caves.OVER), beside, wonNow());
    else if (i === WAY.length) caves.deep(canvasFor(c, beside), i, beside, goesOn());
    else paintScene(c, WAY[i], i);
    c.classList.add('in');
  }
  // the torn edge of the painting does not move with it: below, and held upright above as well
  function paintLip() {
    const d = min(paper.dpr(), 2),
      w = innerWidth,
      h = Math.round(max(18, ch * 0.075));
    for (const c of pages.leaf.querySelectorAll('.lip')) {
      c.width = w * d;
      c.height = h * d;
      c.style.height = h + 'px';
      const g = c.getContext('2d');
      g.scale(d, d);
      caves.lip(g, w, h);
    }
  }
  function walk(i) {
    i = clamp(i, 0, WAY.length - 1);
    if (i === at) return;
    if (other && !todo.includes(at)) todo.unshift(at);
    at = i;
    other = false;
    snd.turn?.();
    set(i);
    pages.focus(pages.leaf.querySelector('.begin'));
  }
  // Only the place one stands before has its name written, always at the same spot: between the two rows of tags, as large as there is room.
  // Under it, once the place is won, its second face: another weather or light, harder and worth more
  function heading(id) {
    const box = pages.leaf.querySelector('.here'),
      h = box.querySelector('h2'),
      [a, z] = [...pages.leaf.querySelectorAll('.tags')].map((e) => [e.offsetLeft, e.offsetLeft + e.offsetWidth]),
      w = pages.leaf.offsetWidth,
      name = placeName(id),
      won = wonAt(id),
      // held upright it has a line of its own; on a short phone held sideways it stands below the tags
      below = phone.low && z[0] - a[1] < 235,
      from = phone.up ? 0 : below ? a[0] : max(a[1] + innerHeight * 0.03, (w - cw) / 2 + innerHeight * 0.04),
      room = phone.up ? w - 90 : below ? 230 : z[0] - from - innerHeight * (won ? 0.16 : 0.075),
      size = Math.round(min(phone.up ? phone.h * 0.074 : max(30, innerHeight * 0.074), room / brush.width(name, 1)));
    box.style.left = phone.up ? '' : from + 'px';
    box.style.top = below ? pages.leaf.querySelector('.tags').offsetHeight + 6 + 'px' : '';
    h.innerHTML = `<span class="sign">${paper.word(name, size, { seed: 3, col: open(id) ? brush.INK : PIGMENT.soot })}</span>`;
    paper.wordsIn(h);
    if (won) h.firstChild.append(paper.seal(Math.round(size * 0.9), (g) => star4(g, 50, 50, 34), { seed: 2 }));
    // the name on a strip of paper, for it hangs over the dark earth. Held upright it stands on the page itself
    if (!phone.up) paper.under(h.firstChild, { seed: 21, tear: 5, col: '#f6ecd2', shadow: 0.4 });
    const f = faceAt(id),
      e = box.querySelector('.other');
    e.innerHTML = '';
    if (!f) return;
    const b = document.createElement('button');
    b.className = `go face ${other ? 'on' : ''}`;
    b.dataset.do = 'face';
    b.setAttribute('aria-pressed', other);
    b.innerHTML = `<i class="box"></i><span><b>${f.name}</b><small>Harder, +${percent(FACE_WORTH)} gunpowder</small></span>`;
    e.append(b);
    paper.under(b, { seed: 14, tear: 4, col: other ? '#f6dfa0' : '#f8eed6', shadow: 0.25 });
    pages.dress(e);
  }
  // the words under the painting
  function set(i) {
    const id = WAY[i],
      ok = open(id) && painted(id),
      b = pages.leaf.querySelector('.begin');
    heading(id);
    pages.leaf.querySelectorAll('.step').forEach((e, k) => (e.disabled = !WAY[i + (k ? 1 : -1)]));
    pages.leaf.querySelector('.line').innerHTML = open(id) ? '' : whyShut(id);
    pages.leaf.querySelector('.rec').innerHTML = open(id) && !painted(id) ? 'Not painted yet' : info(id);
    b.classList.toggle('shut', !ok);
    if (b.at !== ok) {
      b.at = ok;
      b.innerHTML = paper.word(ok ? 'Begin' : 'Not yet', Math.round(clamp(phone.h * 0.043, 24, 52)), { col: ok ? '#f6ead0' : PIGMENT.grey, seed: 5 });
      paper.wordsIn(b);
      if (!b.querySelector('.under')) paper.under(b, { seed: 12, tear: 5, col: ok ? brush.RED : '#e2d5b8', shadow: ok ? 0.35 : 0 });
    }
  }
  const percent = (w) => Math.round(w * 100) + '%';
  // Each of the three buttons comes when there is really something to choose, never before the third night and never two of them in the same night
  const TAKES = {
    who: () => earned('who'),
    bring: () => bringable()?.weapon.length > 1,
    harder: nightWon,
  };
  function takeOpen(what) {
    const n = save.get('sum.nights', 0);
    if (!TAKES[what]() || n < 2) return false;
    if (n > 7 || save.get('takes.' + what, 0)) return true;
    if (save.get('takes.last', 0) === n) return false;
    save.set('takes.' + what, n);
    save.set('takes.last', n);
    return true;
  }
  // what one takes along, in words: who plays, what he starts with, how hard it is. Each opens its own page (pages/choice.js)
  function fillTakes() {
    const size = Math.round(clamp(phone.h * 0.066, 32, 80)),
      [l, r] = pages.leaf.querySelectorAll('.takes'),
      add = (row, what, head, value, pics) => {
        const b = document.createElement('button');
        b.className = 'go take';
        b.dataset.do = 'choice';
        b.dataset.what = what;
        b.innerHTML = `<span class="pics"></span><span><small>${head}</small><b>${value}</b></span>${save.get('takes.' + what, 0) === save.get('sum.nights', 0) ? '<em>New</em>' : ''}`;
        b.firstChild.append(...pics);
        row.append(b);
        paper.under(b, { seed: what.length * 5, tear: 4, col: '#f8eed6', shadow: 0.25 });
      },
      who = makers[night.maker] || makers.apprentice;
    if (takeOpen('who')) add(l, 'who', 'Play as', who.name, [paper.seal(size, GLYPH[night.maker] || GLYPH.apprentice, { seed: 9 })]);
    if (takeOpen('bring')) {
      const q = { ...lastBrought(), ...night.bring },
        k = [q.ring, q.weapon].filter(Boolean);
      add(l, 'bring', 'Start with', k.map((x) => UP[x].name).join(', ') || 'Nothing', k.map((x) => thingPic(x, size)));
    }
    if (takeOpen('harder')) {
      const w = mine.reduce((a, v) => a + VOWS[v].worth, 0);
      add(r, 'harder', 'Make it harder', w ? `${mine.length > 1 ? mine.length + ' rules' : VOWS[mine[0]].name}, +${percent(w)} gunpowder` : 'Off', mine.slice(0, 3).map((v) => paper.seal(Math.round(size * 0.8), GLYPH[v], { seed: v.length, col: PIGMENT.indigo, round: true })));
    }
    pages.leaf.dataset.takes = pages.leaf.querySelectorAll('.take').length;
    pages.dress();
  }
  // moves the paper and the walker
  function place2() {
    if (!strip) return;
    const px0 = (x + 0.5) * cw,
      sx = pages.leaf.offsetWidth / 2 - px0,
      sy = (-x * caves.DOWN * ch) / scenes.H;
    strip.sx = sx;
    strip.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0)`;
    const f = walkT ? 1 + (floor(walkT) % 2) : 0,
      hop = walkT ? abs(sin(walkT * PI)) * man.s * 0.07 : 0;
    if (f !== man.f) {
      man.f = f;
      const g = man.getContext('2d');
      g.clearRect(0, 0, man.width, man.height);
      g.drawImage(frames[f], 0, 0);
    }
    man.style.transform = `translate(${(px0 - man.s / 2).toFixed(1)}px,${((wayY(x + 0.5) / scenes.H) * ch - man.s * 0.97 - hop).toFixed(1)}px) scaleX(${face})`;
  }
  // down into the painting: the paper comes closer and closer until it is the battle
  function dive() {
    const X = (at + 0.5) * cw,
      Y = (wayY(at + 0.5) / scenes.H) * ch;
    strip.style.transformOrigin = `${X}px ${Y}px`;
    strip.style.transition = 'transform .85s cubic-bezier(.6,0,.9,.55)';
    strip.style.transform = `translate3d(${strip.sx}px,${innerHeight * 0.5 - Y - strip.offsetTop - strip.parentNode.offsetTop}px,0) scale(7)`;
    const s = strip;
    strip = null; // nobody else moves it now
    pages.root.classList.add('dive');
    setTimeout(() => {
      begin(true);
      setTimeout(() => {
        // the scroll is shut now, without rolling up over the battle once more
        const r = pages.root;
        if (!pages.at) (r.style.setProperty('--open', '0s'), (r.style.transition = 'none'));
        r.classList.remove('dive');
        s.remove();
        void r.offsetWidth;
        requestAnimationFrame(() => (r.style.removeProperty('--open'), r.style.removeProperty('transition')));
      }, 700);
    }, 430);
  }
  // small pictures on the tags
  function tagPic(kind) {
    return `<canvas class="pic" data-p="${kind}"></canvas>`;
  }
  const pics = {
    // a ring that is being drawn: what the game is about
    help(g) {
      brush.stroke(g, Array.from({ length: 20 }, (_, q) => [50 + cos(0.3 + (q / 19) * 5.4) * 34, 54 + sin(0.3 + (q / 19) * 5.4) * 28, 9]), { col: '#d99a1c', dry: 0.2, seed: 4 });
      g.fillStyle = brush.RED;
      dot(g, 82, 42, 11);
      g.fillStyle = brush.INK;
      for (const [x, y] of [[38, 48], [52, 44], [64, 52], [44, 62], [58, 66]]) dot(g, x, y, 5);
    },
    story(g) {
      const s = (p, w, c = brush.INK) => brush.stroke(g, p.map((q) => [q[0], q[1], w]), { col: c, dry: 0.2, seed: w });
      g.fillStyle = '#26211f';
      g.fillRect(16, 34, 68, 50);
      s([[14, 34], [32, 22], [50, 32], [66, 18], [86, 34]], 6, PIGMENT.malachite);
      s([[26, 36], [32, 52], [66, 54], [52, 72]], 5, brush.RED);
      g.fillStyle = '#e9b23c';
      dot(g, 52, 72, 7);
    },
    book(g) {
      const s = (p, w, c = brush.INK, d = 0.2) => brush.stroke(g, p.map((q) => [q[0], q[1], w]), { col: c, dry: d, seed: w });
      g.fillStyle = PIGMENT.indigo;
      g.fillRect(20, 16, 62, 70);
      s([[20, 16], [82, 16], [82, 86], [20, 86], [20, 16]].map((q) => q), 5);
      for (const y of [22, 38, 54, 70]) s([[20, y], [33, y + 1]], 4, '#efe3c8');
      s([[33, 16], [33, 86]], 4, '#efe3c8');
      g.fillStyle = '#efe3c8';
      g.fillRect(52, 24, 18, 38);
    },
    gallery(g) {
      const s = (p, w, c = brush.INK) => brush.stroke(g, p.map((q) => [q[0], q[1], w]), { col: c, dry: 0.2, seed: w });
      g.fillStyle = '#fbf5e4';
      g.fillRect(26, 18, 48, 66);
      s([[16, 16], [84, 16]], 8, '#7d4527');
      s([[16, 86], [84, 86]], 8, '#7d4527');
      s([[26, 18], [26, 84]], 3);
      s([[74, 18], [74, 84]], 3);
      brush.wash(g, [[36, 70], [48, 40], [56, 58], [66, 46], [70, 72]], PIGMENT.malachite, 0.8, 4);
      dot(g, 58, 34, (g.fillStyle = brush.RED) && 6);
    },
    settings(g) {
      const s = (p, w, c = brush.INK) => brush.stroke(g, p.map((q) => [q[0], q[1], q[2] ?? w]), { col: c, dry: 0.3, seed: w });
      s([[70, 10, 6], [52, 46, 8], [44, 62, 9]], 8, '#c18a4c');
      s([[46, 58, 16], [38, 74, 17], [28, 90, 3]], 15);
      s([[56, 84, 9], [74, 80, 10], [86, 84, 5]], 9);
    },
  };
  on('page', () => {
    // the badge won last
    const won = book.all.filter((q) => book.done(q.id)).sort((a, b) => save.get('book.' + b.id + '.done', 0) - save.get('book.' + a.id + '.done', 0))[0];
    pages.leaf.querySelector('.pic.keg')?.appendChild(thingPic('keg', Math.round(54 * (phone.h / 1080)) || 20));
    pages.leaf.querySelector('.pic.one')?.appendChild(badges.paint(won || book.all[0], Math.round(54 * (phone.h / 1080)) || 20, won ? 'won' : 'open'));
    for (const c of pages.leaf.querySelectorAll('canvas.pic[data-p]')) {
      const d = paper.dpr(),
        s = c.clientWidth || 44;
      c.width = c.height = s * d;
      const g = c.getContext('2d');
      g.scale((s * d) / 100, (s * d) / 100);
      pics[c.dataset.p]?.(g);
      delete c.dataset.p;
    }
  });
  return { ALL, open, GLYPH, choosePlace, star4, dot, bar, whyShut, mine };
})();
// what was played last is what is offered first
night.maker = save.get('last.maker', 'apprentice');
map.choosePlace(map.open(save.get('last.place', 'pit')) ? save.get('last.place', 'pit') : 'pit');
