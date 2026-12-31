// ───────── the master's yard: a corner of the Pit by day, to try one thing without danger. The buttons "Try it" in the workshop and in the recipe book lead here.
//   yard.open({ key: 'echo' } | { pair: 'Grand salute' } | { brush: 'broom' }, back)      back() opens the page again from where he came
//   yard.step(2)     the thing at its second step, at once (keys 1, 2, 3)        yard.leave()     Escape, or "Back"
// Three blocks of clay soldiers only stand there; whoever is broken stands again after four seconds. Nothing hurts, nothing counts, nothing is written:
// while `yardOn` (engine/state.js) is true the save is a copy (engine/save.js), and no 'begin', 'end' or 'chosenight' is sent. Who listens to other events and keeps something
// beyond the night has to ask for `yardOn` himself: badges (pages/book.js), the note of a broken off night (story/broken-off.js).
const YARD = {
  again: 4, // seconds until a broken soldier stands there again
  strong: 1.8, // the soldiers' health, as after a minute and a half of a night (hpMul in night/director.js)
  light: 14, // the time of the day (look/daylight.js)
  captain: 8, // his health, in soldiers
  // the blocks: x, z, how many in a rank, how many ranks; the last one has a front rank of shields. Then the captain
  blocks: [
    { x: -12, z: -1.5, w: 9, h: 8 },
    { x: 0, z: -7.5, w: 10, h: 8 },
    { x: 12, z: -1.5, w: 9, h: 8, shields: true },
    { x: 5.6, z: -3.2, w: 1, h: 1, captain: true },
  ],
};
// what to do there, in at most ten words
const TRY = {
  echo: 'Draw a ring round a block. Count the blasts.',
  pull: 'Draw a ring round a block. They are pulled in.',
  long: 'Run round two blocks. Then close your line.',
  burn: 'Draw your line right through a block.',
  fall: 'Draw a ring round one block. Watch the others.',
  spikes: 'Draw a ring with sharp corners, like a star.',
  eight: 'Draw two rings side by side.',
  frost: 'Draw a ring at the edge of a block.',
  rockets: 'Strike three times. Watch the last one.',
  blades: 'Strike. Then run close past a block.',
  dragon: 'Strike at a block. The dragon goes there.',
  gong: 'Let them come. Then strike three times.',
  thunder: 'Strike three times. Watch the last one.',
  wheel: 'Strike three times. Watch the last one.',
  kite: 'Strike at a block. The kite goes there.',
  tiger: 'Let them come. Then strike at them.',
  brush: 'Strike at a block from further away.',
  ember: 'Draw a ring. Then look at your brush.',
  heart: 'Walk into a block. Here you may fall.',
  feet: 'Run at a block and strike.',
  dash: 'Dash twice, right after each other.',
  magnet: 'Strike three times. Then collect the jade.',
  'Grand salute': 'Draw a ring round a block. Look up.',
  'Storm mill': 'Draw a ring round a block. Watch the blades.',
  'Dragon road': 'Draw a ring round a block. Watch your line.',
  'Double gong': 'Let them come. Then draw a ring.',
  Carousel: 'Draw a ring round a block. Watch the wheels.',
  'Star wheels': 'Draw a ring with sharp corners, like a star.',
  'Ice storm': 'Draw a ring. Then strike three times.',
  'Live wire': 'Draw a long line past the blocks.',
  'Night sky': 'Draw a ring round one block. Watch the others.',
  'Burning tiger': 'Strike at a block. The tiger jumps there.',
  'Endless knot': 'Draw two rings side by side.',
  round: 'Strike three times. The last one knocks them down.',
  broom: 'Strike three times. Then run to the shining end.',
  reed: 'Strike three times. Then a small ring round the heap.',
  torch: 'Draw a long line. Stop. Strike three times.',
};
const COMING = new Set(['gong', 'tiger', 'frost', 'heart', 'Double gong']); // here the middle block walks up to him: one sees that they stop
DRILL.yard = { step: (f) => (f.a = f.a0) }; // it stands where it stands
// ── beside the game: the save is a copy, the night is put aside, and all of it comes back as it was. For the yard and for the page "Art"
const aside = (() => {
  let keep = null;
  return {
    get on() {
      return !!keep;
    },
    go(back) {
      keep = { night: { ...night }, place: place.id, face: faceTonight(night.id), state, back, ph: hero.ph, spun, cam: { ...cam } };
      save.aside();
      yardOn = true;
    },
    // an empty place with nobody but him in it; `army`: with everybody asleep in the ranks
    again(o = {}) {
      if (!keep) this.go();
      yardFull = !!o.army;
      wearFace(o.face ? { place: o.id, ...FACES[o.id] } : null);
      for (const k in night) delete night[k];
      Object.assign(night, { id: o.id || 'pit', maker: o.maker || 'apprentice', vows: [], kind: 'yard', seed: 0, face: '', brush: o.brush || 'round' });
      pickMaker(night.maker);
      setPlace(night.id);
      state = 'play';
      endNow = null;
      pending = false;
      reset(false);
    },
    back() {
      if (!keep) return null;
      const k = keep;
      keep = null;
      hero.blow = null;
      hands.blow(false);
      mouse.down = false;
      yardOn = yardFull = false;
      for (const q in night) delete night[q];
      Object.assign(night, k.night);
      pickMaker(night.maker);
      save.back();
      wearFace(k.face);
      setPlace(k.place);
      state = 'title';
      reset(true);
      // what a new night does not wipe away by itself
      hero.ph = k.ph;
      spun = k.spun;
      orders.dashed = gemRush = 0;
      Object.assign(cam, k.cam);
      if (k.state !== 'title') events.end = 1; // after a night: it has ended already
      state = k.state;
      return k;
    },
  };
})();
const yard = (() => {
  let what = null, // what he tries: { key, pair, brush }
    step = 1,
    men = [], // { x, z, t: kind, f: block, id: who he is in the army, gone: when he was seen broken }
    blocks = [],
    box = null;
  const name = () => what.key || what.pair || what.brush,
    parts = () => (what.pair ? COMBO.find((c) => c[2] === what.pair).slice(0, 2) : what.key ? [what.key] : []);

  // ── the soldiers
  function put(m, first) {
    const i = add(m.x, m.z, m.t, true);
    if (i < 0) return;
    m.id = who[i];
    m.gone = 0;
    if (m.t === 11) hp[i] = 14 * hpMul() * YARD.captain;
    if (!first) {
      low[i] = 1; // he gets up from the ground
      dust(m.x, m.z, 2, 0.7);
    }
    toBlock(m, i);
  }
  function toBlock(m, i) {
    if (m.f.comes) return;
    fm[i] = m.f.id;
    mood[i] = STAND;
    ox[i] = m.ox;
    oz[i] = m.oz;
  }
  function lay() {
    men = [];
    blocks = YARD.blocks.map((b, k) => {
      const x = b.x + place.start[0],
        z = b.z + place.start[1],
        a = atan2(place.start[0] - x, place.start[1] - z),
        slots = rows(b.w, b.h),
        list = slots.map(([p, q], n) => ({
          x: x + p * cos(a) + q * sin(a),
          z: z - p * sin(a) + q * cos(a),
          t: b.captain ? 11 : b.shields && n < b.w ? 3 : 0,
          ox: p,
          oz: q,
        })),
        first = nA;
      for (const m of list) add(m.x, m.z, m.t, true);
      const f = muster(
        'yard',
        Array.from({ length: list.length }, (_, n) => first + n),
        null,
        { x, z, a0: a, a, free: true, late: 9 },
      );
      f.r = hypot(b.w, b.h) * 0.4;
      f.comes = k === 1 && COMING.has(name());
      list.forEach((m, n) => {
        const i = first + n;
        Object.assign(m, { f, id: who[i], gone: 0 });
        if (m.t === 11) hp[i] = 14 * hpMul() * YARD.captain;
        if (f.comes) fm[i] = 0;
        if (f.comes) mood[i] = CHASE;
        toBlock(m, i);
      });
      men.push(...list);
      return f;
    });
  }
  // in every step of the yard, instead of the director (night/director.js)
  function walk(dt) {
    if (!what) return; // the page "Art"
    const h = hero;
    for (const f of blocks) {
      f.late = 9; // nobody leaves his block, however far he was thrown
      if (drills.includes(f) && !f.gone) continue;
      f.gone = 0;
      f.t = 0;
      drillAt[f.id] = f;
      if (!drills.includes(f)) drills.push(f);
    }
    for (const m of men) {
      const i = at[m.id];
      if (!m.gone && i >= 0 && !dead[i]) {
        if (!fm[i] && !(daze[i] > 0)) toBlock(m, i);
        continue;
      }
      m.gone ||= clk;
      if (clk - m.gone > YARD.again && hypot(m.x - h.x, m.z - h.z) > 1.5) put(m);
    }
    if (what.key !== 'heart') return void (h.hp = h.max);
    // 'Strong heart': only here they hurt, and he always gets up again
    if (h.inv > 0 || !h.alive) return;
    h.again = max(h.again, nOf('heart'));
    if (h.cont > 1) hitHero(dt * 26, 'yard');
  }

  // ── the thing in his hand
  function hold(n) {
    step = n;
    lv = {};
    level = 0;
    combos.clear();
    shots = [];
    fuses = [];
    dragons = [];
    blades = [];
    toys = [];
    timers = {};
    hero.max = maker.hp;
    hero.again = 0;
    for (const k of parts())
      for (let s = 1; s <= n; s++) {
        lv[k] = s;
        gainMe(k);
      }
    joinPairs(true);
    hero.charges = dashes();
    hero.hp = what.key === 'heart' ? hero.max * 0.5 : hero.max;
    if (what.key === 'magnet') purse = 6 * nOf('magnet');
    paint();
    own();
  }
  // it shows itself, as after a choice in a night
  function show() {
    if (!yardOn || !hero.alive) return;
    if (what.key) return debut(what.key);
    if (what.brush) return say(BRUSHES[what.brush].name, BRUSHES[what.brush].text);
    const c = COMBO.find((q) => q[2] === what.pair);
    if (has(c[2])) emit('pair', c);
    else say('Not yet a pair', `${UP[c[0]].name} and ${UP[c[1]].name.toLowerCase()} must both be at level 2.`);
  }
  function choose(n) {
    if (!yardOn || !what || n > steps().length) return;
    if (what.brush) {
      what.brush = hero.brush = night.brush = shop.brushes.list[n - 1];
      hero.blow = null;
    }
    hold(what.brush ? 1 : n);
    timeouts.length = 0;
    show();
  }
  // the circles at the edge: [name or number, sentence]
  function steps() {
    if (what.brush) return shop.brushes.list.map((k) => BRUSHES[k].name);
    if (what.pair) return ['Both at level 1: not yet a pair.', COMBO.find((c) => c[2] === what.pair)[3], 'Both at level 3.'];
    return UP[what.key].steps;
  }
  function paint() {
    if (!hasScreen) return;
    if (!box) {
      box = document.createElement('div');
      box.id = 'yard';
      box.className = 'ui';
      document.body.append(box);
    }
    const on = what.brush ? shop.brushes.list.indexOf(what.brush) + 1 : step,
      size = Math.round(max(40, 96 * wordSize()));
    box.innerHTML = `<div class="slip"><div class="thing"><span></span><b>${what.pair || (what.key ? UP[what.key].name : 'Brush')}</b></div>
${steps()
  .map((t, i) => `<button data-n="${i + 1}" class="${i + 1 === on ? 'on' : ''}" tabindex="-1"><i>${i + 1}</i><span>${t}</span></button>`)
  .join('')}</div>
<p class="tip">${TRY[name()]}${hands.last === 'touch' ? '<br>Tap on the right to strike.' : ''}</p><button class="out" tabindex="-1">${hands.last === 'touch' ? '' : hands.last === 'pad' ? '<kbd class="pad">Start</kbd> ' : '<kbd>Esc</kbd> '}Back</button>`;
    const pic = box.querySelector('.thing span');
    for (const k of what.brush ? ['brush-' + what.brush] : parts()) pic.append(thingPic(k, what.pair ? Math.round(size * 0.72) : size));
    paper.under(box.querySelector('.slip'), { seed: 14, tear: 7, shadow: 0.35 });
    paper.under(box.querySelector('.tip'), { seed: 5, tear: 5, shadow: 0.3 });
    paper.under(box.querySelector('.out'), { seed: 8, tear: 5, shadow: 0.3 });
    // a finger or the mouse on a button does not strike, and the button never takes the keys away from him
    for (const b of box.querySelectorAll('button')) {
      const press = (e) => {
        e.preventDefault();
        e.stopPropagation();
        b.dataset.n ? choose(+b.dataset.n) : me.leave();
      };
      b.addEventListener('pointerdown', press);
      b.addEventListener('touchstart', (e) => e.stopPropagation());
    }
  }

  // ── in and out
  const me = {
    get what() {
      return what && { ...what, step };
    },
    open(w, back) {
      if (yardOn || state === 'play' || state === 'pause') return;
      what = { ...w };
      aside.go(back);
      aside.again({ id: 'pit', brush: w.brush });
      lay();
      hold(w.pair ? 2 : 1); // a pair begins with step two of both
      Object.assign(cam, { D: 40, p: 1, yaw: 0, x: hero.x, z: hero.z });
      timeouts.push({ t: 0.7, f: show });
      if (!hasScreen) return;
      document.body.classList.add('yard');
      $('.moment.broken')?.remove(); // it lies where the yard says what to do (story/broken-off.js)
      document.body.classList.toggle('heart', w.key === 'heart');
      for (const a of airs.splice(0)) a.e.remove();
      el.shout.innerHTML = '';
      $('#title').style.display = 'none';
      show2(true);
      pages.close();
      snd.start();
    },
    step: choose,
    // one after the other, for the gamepad
    next: () => choose(((what.brush ? shop.brushes.list.indexOf(what.brush) + 1 : step) % steps().length) + 1),
    walk,
    leave() {
      if (!yardOn || !what) return;
      what = null;
      men = [];
      blocks = [];
      const k = aside.back();
      if (hasScreen) {
        document.body.classList.remove('yard', 'heart');
        el.shout.innerHTML = '';
        for (const a of airs.splice(0)) a.e.remove();
        show2(false);
      }
      k.back?.();
    },
  };
  const show2 = (v) => {
    $('#hud').classList.toggle('hide', !v);
    $('#air').classList.toggle('hide', !v);
    box.classList.toggle('hide', !v);
  };
  return me;
})();
// the button on the leaves of the book and in the workshop
const tryButton = (w) => `<button class="go try" data-do="try" data-try="${Object.entries(w)[0].join(':')}">Try it</button>`;
function tryIt(b, back) {
  const [k, v] = b.dataset.try.split(':');
  yard.open({ [k]: v }, () => {
    back();
    pages.focus(pages.leaf.querySelector(`[data-try="${b.dataset.try}"]`));
  });
}
