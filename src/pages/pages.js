// ───────── the scroll: one long sheet of paper that unrolls over the battle. Everything that is not the battle happens on it.
// list.name = { make(arg), slip?, act?(what), tick?(dt), leave?(), back?() }
//   make fills `leaf`; what is 'left' 'right' 'up' 'down' 'ok' 'back' 'next' 'prev' or a key like 'KeyB'; act returns true when it used it.
//   Buttons are <button class="go" data-do="name">, their work is in list.name.does.name
//   On a phone whatever has the class `rolls` is moved by a finger when it is longer than its room (pages/phone.css), and a sign at its lower edge says that it goes on.
//   now?() gives back what make() needs to make the page once more as it is: when the phone is turned
const pages = (() => {
  const root = $('#scroll'),
    leaf = $('#leaf'),
    list = {};
  let at = null,
    since = 0,
    lock = 0,
    cur = null,
    rolled = 0, // how far the page was moved by the finger
    wide = 0,
    turned = 0; // since when the screen has another width
  const now = () => performance.now();
  function open(name, arg, wait = 260) {
    if (!list[name]) return;
    const fresh = !at;
    if (at) list[at].leave?.();
    at = name;
    if (fresh) since = now();
    lock = now() + wait;
    cur = null;
    rolled = 0;
    wide = innerWidth;
    leaf.className = name;
    leaf.innerHTML = '';
    root.classList.toggle('slip', !!list[name].slip);
    list[name].make(arg);
    dress();
    leaf.style.animation = 'none';
    void leaf.offsetWidth;
    leaf.style.animation = '';
    root.classList.add('open');
    if (!cur) focus(leaf.querySelector('.go.first') || leaf.querySelector('.go'), true);
    emit('page', name);
    signs();
  }
  // what can be moved by the finger just now
  const roller = () => phone.small && !leaf.querySelector('.large') && [leaf, ...leaf.querySelectorAll('.rolls, .box')].find((e) => e.scrollHeight > e.clientHeight + 6 && /auto|scroll/.test(getComputedStyle(e).overflowY));
  const hook = document.createElement('i');
  hook.className = 'goeson';
  hook.addEventListener('click', () => {
    const e = roller();
    e?.scrollBy({ top: e.clientHeight * 0.7, behavior: 'smooth' });
  });
  function signs() {
    const e = at && roller(),
      goes = !!e && e.scrollTop + e.clientHeight < e.scrollHeight - 8;
    for (const q of leaf.parentNode.querySelectorAll('.goes')) if (q !== e || !goes) q.classList.remove('goes');
    if (!hook.parentNode) leaf.after(hook);
    hook.classList.toggle('on', goes);
    if (!goes) return;
    e.classList.add('goes');
    const r = e.getBoundingClientRect();
    hook.style.transform = `translate(${(r.left + r.right) / 2}px,${r.bottom}px)`;
  }
  // paints brush words and connects buttons in what was just written into the page
  function dress(e = leaf) {
    paper.wordsIn(e);
    // made once more in its place, after buying something: it stays where the finger has moved it
    const box = rolled && e === leaf && roller();
    if (box) box.scrollTop = rolled;
    for (const b of e.querySelectorAll('[data-do]')) {
      if (b.dressed) continue;
      b.dressed = 1;
      b.addEventListener('click', () => {
        if (now() < lock || b.disabled || !at) return;
        focus(b);
        const f = list[at].does?.[b.dataset.do];
        if (f) {
          snd.choose?.();
          f(b);
        }
      });
      b.addEventListener('mouseenter', () => hands.last === 'mouse' && focus(b));
    }
  }
  function close() {
    if (!at) return;
    list[at].leave?.();
    at = null;
    cur = null;
    root.classList.remove('open');
    signs();
    emit('page', null);
  }
  // `still`: it is only marked, the page does not move there
  function focus(b, still) {
    if (!b || b === cur) return;
    cur?.classList.remove('sel');
    cur = b;
    b.classList.add('sel');
    if (hasScreen) b.focus({ preventScroll: true });
    const box = !still && b.closest(phone.small ? '.rolls, .box' : '.box');
    if (box && phone.small) {
      // only as far as needed: the finger that pressed it still lies there
      const r = box.getBoundingClientRect(),
        q = b.getBoundingClientRect();
      if (q.top < r.top) box.scrollTop += q.top - r.top - 12;
      else if (q.bottom > r.bottom) box.scrollTop += min(q.bottom - r.bottom + 40, q.top - r.top);
    } else if (box) box.scrollTo?.({ top: b.offsetTop - 160, behavior: 'smooth' });
    list[at]?.seen?.(b);
  }
  // the next button in this direction, by where things are on the screen
  function go(dx, dy) {
    const all = [...leaf.querySelectorAll('.go:not([disabled])')].filter((b) => b.offsetParent);
    if (!cur || !all.includes(cur)) return focus(all[0]);
    const a = cur.getBoundingClientRect(),
      ax = a.left + a.width / 2,
      ay = a.top + a.height / 2;
    let best = null,
      bs = 1e9;
    for (const b of all) {
      if (b === cur) continue;
      const q = b.getBoundingClientRect(),
        x = q.left + q.width / 2 - ax,
        y = q.top + q.height / 2 - ay,
        f = x * dx + y * dy,
        s = abs(x * dy) + abs(y * dx);
      if (f < 6) continue;
      const v = f + s * 2.2;
      if (v < bs) {
        bs = v;
        best = b;
      }
    }
    if (best) {
      focus(best);
      snd.turn?.();
    }
  }
  function act(what) {
    if (!at) return false;
    if (now() < lock) return true;
    const p = list[at];
    if (p.act?.(what)) return true;
    if (what === 'left') go(-1, 0);
    else if (what === 'right') go(1, 0);
    else if (what === 'up') go(0, -1);
    else if (what === 'down') go(0, 1);
    else if (what === 'next' || what === 'prev') {
      const all = [...leaf.querySelectorAll('.go:not([disabled])')].filter((b) => b.offsetParent),
        i = all.indexOf(cur);
      focus(all[(i + (what === 'next' ? 1 : all.length - 1)) % all.length]);
    } else if (what === 'ok') cur?.click();
    else if (what === 'back') p.back?.();
    return true;
  }
  let ticks = 0,
    small = phone.small;
  leaf.addEventListener('scroll', (e) => (rolled = e.target.scrollTop), true);
  return {
    list,
    leaf,
    root,
    open,
    close,
    dress,
    focus,
    act,
    get at() {
      return at;
    },
    get cur() {
      return cur;
    },
    // the paper hides the battle completely: it need not be drawn
    get covers() {
      return !!at && !list[at].slip && now() - since > 620;
    },
    tick(dt) {
      if (!at) return;
      list[at].tick?.(dt);
      if (++ticks % 12 === 0) signs();
      // the phone was turned: the same page, made for the new shape. It waits until the turning is over; on a desk the sheet only stretches
      if (innerWidth === wide || root.classList.contains('dive')) return void (turned = 0);
      turned ||= now();
      if (now() - turned < 160) return;
      turned = 0;
      wide = innerWidth;
      if (small || phone.small) open(at, list[at].now?.(), 0);
      small = phone.small;
    },
    // another leaf of the same page begins at its top
    top: () => (rolled = 0),
  };
})();

// the two wooden rollers and the paper of the scroll
if (hasScreen) {
  $('#sheet').style.backgroundImage = `url(${paper.grain().toDataURL()})`;
  for (const id of ['#rollL', '#rollR']) {
    const c = $(id),
      paint = () => {
        const d = paper.dpr(),
          w = 46,
          h = innerHeight;
        c.width = w * d;
        c.height = h * d;
        const g = c.getContext('2d');
        g.scale(d, d);
        // a round stick in five flat tones, like a wood print, with the grain drawn by a dry brush
        const tones = ['#2a1710', '#5b2f1c', '#7d4527', '#5b2f1c', '#2a1710'],
          xs = [8, 12, 19, 29, 35, 38];
        for (let k = 0; k < 5; k++) {
          g.fillStyle = tones[k];
          g.fillRect(xs[k], 0, xs[k + 1] - xs[k] + 0.5, h);
        }
        for (let k = 0; k < 5; k++) brush.stroke(g, [[13 + k * 5, -10, 4], [14 + k * 5, h * 0.5, 5], [13 + k * 5, h + 10, 4]], { col: '#1a0d08', dry: 1.1, seed: k + 3, alpha: 0.5 });
        for (const y of [0, h]) {
          const s = y ? -1 : 1;
          g.fillStyle = '#1d1714';
          g.fillRect(4, y ? h - 26 : 0, 38, 26);
          g.fillStyle = '#b8862e';
          g.fillRect(4, y + s * 26 - (s < 0 ? 0 : 5), 38, 5);
          g.fillRect(4, y + s * 13 - 1, 38, 2);
        }
      };
    paint();
    addEventListener('resize', paint);
  }
}

// ───────── small pictures drawn with the brush, in a square from 0 to 100
const sketch = {
  // the apprentice: straw hat, red coat, a scarf that never hangs still
  hero(g, step = 0) {
    const s = (p, w, col, seed, dry = 0.25) => brush.stroke(g, p.map((q) => [q[0], q[1], (q[2] ?? 1) * w]), { col, seed, dry });
    s([[46, 40, 0.5], [30, 44 + step * 4, 1], [14, 38 - step * 6, 0.8], [2, 44 + step * 5, 0.3]], 9, brush.RED, 4, 0.5);
    s([[42, 76, 1], [38 + step * 9, 98, 0.8]], 8, brush.INK, 5);
    s([[56, 76, 1], [60 - step * 9, 98, 0.8]], 8, brush.INK, 6);
    s([[50, 40, 0.8], [50, 58, 1.2], [50, 80, 1.5]], 25, brush.RED, 7, 0.15);
    s([[56, 50, 1], [72, 60 - step * 3, 0.8], [80, 54 - step * 4, 0.6]], 8, brush.RED, 8);
    // what he has won so far (look/journey.js)
    const has = (id) => typeof wearsIt === 'function' && wearsIt(id);
    if (has('town')) for (const [x, y] of [[31, 43], [19, 40]]) s([[x - 2, y + (31 - x) * 0.1, 1], [x + 2, y, 1]], 5, JOURNEY.town, x, 0);
    if (has('river')) s([[50, 62, 0.4], [49, 71, 1], [49, 80, 1.3]], 6, JOURNEY.river, 20, 0.1);
    if (has('palace')) s([[50, 66, 0.4], [49, 74, 1], [49, 81, 1.2]], 5, JOURNEY.palace, 21, 0);
    if (has('harbour')) s([[33, 80, 1], [42, 83, 1], [50, 80, 1], [58, 83, 1], [67, 80, 1]], 5, JOURNEY.harbour, 22, 0.1);
    if (has('pit')) s([[34, 76, 0.7], [50, 78, 1], [66, 76, 0.7]], 2.6, JOURNEY.pit, 23, 0.1);
    if (has('wall')) s([[69, 55, 1], [72, 57, 1]], 6, JOURNEY.wall, 24, 0);
    s([[43, 35, 1], [57, 36, 1]], 17, '#d9a675', 9, 0);
    s([[45, 37, 1], [45, 39, 1]], 3.4, brush.INK, 13, 0);
    s([[55, 37, 1], [55, 39, 1]], 3.4, brush.INK, 14, 0);
    s([[22, 32, 0.4], [34, 24, 1], [50, 15, 1.1], [66, 24, 1], [80, 33, 0.4]], 11, '#c8942f', 10, 0.1);
    s([[20, 33, 0.7], [50, 29, 1], [82, 34, 0.6]], 5, brush.INK, 11, 0.3);
    s([[36, 24, 0.5], [50, 12, 1], [65, 24, 0.5]], 4, brush.INK, 12, 0.3);
    if (has('wall')) s([[63, 20, 1], [66, 22, 1]], 7, JOURNEY.wall, 25, 0);
  },
  // the giants, as one paints them with five strokes
  walker(g) {
    const s = (p, w, k) => brush.stroke(g, p.map((q) => [q[0], q[1], (q[2] ?? 1) * w]), { seed: k, dry: 0.35 });
    s([[50, 22, 0.7], [50, 40, 1.2], [48, 62, 1]], 30, 3);
    s([[50, 9, 1], [51, 15, 1]], 17, 4);
    s([[38, 28, 0.9], [22, 44, 0.8], [18, 62, 1]], 12, 5);
    s([[62, 28, 0.9], [78, 40, 0.8], [86, 56, 1]], 12, 6);
    s([[42, 60, 1], [32, 78, 0.8], [28, 97, 1]], 14, 7);
    s([[56, 60, 1], [66, 78, 0.8], [70, 97, 1]], 14, 8);
  },
  serpent(g) {
    const s = (p, w, k) => brush.stroke(g, p.map((q) => [q[0], q[1], (q[2] ?? 1) * w]), { seed: k, dry: 0.35 });
    s([[4, 82, 0.3], [16, 56, 0.8], [32, 78, 1], [50, 48, 1.05], [64, 66, 1], [72, 34, 1], [88, 26, 0.7]], 17, 3);
    s([[80, 20, 0.6], [94, 28, 1], [84, 36, 0.4]], 11, 4);
    s([[76, 18, 1], [68, 6, 0.3]], 5, 5);
    s([[84, 16, 1], [82, 4, 0.3]], 5, 6);
  },
  lion(g) {
    for (let k = 0; k < 11; k++) {
      const a = (k / 11) * TAU;
      brush.stroke(g, [[50 + cos(a) * 22, 50 + sin(a) * 21, 8], [50 + cos(a + 0.25) * 35, 50 + sin(a + 0.25) * 33, 12], [50 + cos(a + 0.6) * 43, 50 + sin(a + 0.6) * 40, 3]], { seed: k, dry: 0.4 });
    }
    brush.stroke(g, Array.from({ length: 12 }, (_, k) => [50 + cos(k * 0.6) * 20, 52 + sin(k * 0.6) * 19, 6]), { seed: 20 });
    for (const x of [42, 58]) brush.stroke(g, [[x, 45, 8], [x + 1, 47, 8]], { seed: x, dry: 0 });
    brush.stroke(g, [[38, 60, 3], [50, 68, 6], [62, 60, 3]], { seed: 21, dry: 0 });
  },
  wheel(g) {
    brush.stroke(g, Array.from({ length: 22 }, (_, k) => [50 + cos(k * 0.31 - 1) * 36, 50 + sin(k * 0.31 - 1) * 36, 12 + 4 * sin(k)]), { seed: 3, dry: 0.45 });
    for (let k = 0; k < 6; k++) brush.stroke(g, [[50, 50, 4], [50 + cos(k * 1.047) * 32, 50 + sin(k * 1.047) * 32, 7]], { seed: k + 4, dry: 0.4 });
    brush.stroke(g, [[49, 50, 14], [51, 50, 14]], { seed: 12, dry: 0 });
  },
  wave(g) {
    const s = (p, w, k) => brush.stroke(g, p.map((q) => [q[0], q[1], (q[2] ?? 1) * w]), { seed: k, dry: 0.45 });
    s([[4, 92, 0.6], [24, 70, 1.1], [40, 34, 1.2], [64, 16, 1], [86, 28, 0.9], [88, 48, 0.4]], 22, 3);
    s([[30, 92, 0.8], [46, 66, 1], [62, 42, 0.7], [74, 40, 0.3]], 14, 4);
    s([[86, 30, 1], [96, 40, 0.3]], 7, 5);
    s([[76, 34, 1], [78, 50, 0.3]], 7, 6);
    s([[50, 92, 0.6], [74, 84, 1], [97, 92, 0.4]], 10, 7);
  },
  hand(g) {
    const s = (p, w, k) => brush.stroke(g, p.map((q) => [q[0], q[1], (q[2] ?? 1) * w]), { seed: k, dry: 0.35 });
    s([[50, 98, 0.8], [50, 78, 1], [52, 60, 1.25]], 34, 3);
    s([[36, 58, 1], [30, 34, 1], [32, 16, 0.8]], 11, 4);
    s([[48, 54, 1], [47, 26, 1], [50, 6, 0.8]], 11, 5);
    s([[60, 54, 1], [64, 28, 1], [68, 11, 0.8]], 11, 6);
    s([[70, 60, 1], [80, 42, 1], [86, 28, 0.8]], 10, 7);
    s([[36, 74, 1], [20, 62, 1], [10, 48, 0.8]], 12, 8);
  },
};
