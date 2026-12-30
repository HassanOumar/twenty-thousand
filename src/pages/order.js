// ───────── an order of the Emperor on the screen: his seal, his words, what I have to do, a strip that burns down, an arrow at the edge of the picture.
// Reads `orders.now` { id, x, z, r, t, sec, done, name, line } and the event `order` (the same object: done 0 given, 1 stopped by me, -1 carried out). Rules: night/orders.js.
//   orderSign.tick(dt)  before every picture     orderSign.list  the orders of this night that are over: [{ id, stopped }]
// The captain's name stands over his head for as long as he lives (dir.captain).
const orderSign = (() => {
  const box = document.createElement('div'),
    arrow = document.createElement('canvas'),
    tag = document.createElement('p');
  box.className = 'order hide';
  arrow.className = 'orderway hide';
  tag.className = 'captag hide';
  let list = [],
    now = null, // the order that stands on the paper
    over = 0, // seconds since it was decided
    strip = null,
    secs = null,
    secWas = -1,
    led = false,
    corner = [0, 0], // the paper lies to the right of this and above it: the arrow stays outside
    moreWas = '',
    side = 0, // of the captain's name: -1 left of him, 1 right
    tagWas = '';
  // the order of a place brings its own words: line, good, late, and more while only a part is left
  const texts = (o) =>
    ORDERS[o.id] || { how: o.line || '', ...TASKS[o.name], says: o.name || '', good: o.good || orders.thing?.good, late: o.late || orders.thing?.late };
  const speak = (o, how) => (typeof voice !== 'undefined' && voice.order(o.id, how)) || '';
  // his seal: a crown of five pearls over a gate
  const crown = (g) => {
    g.lineWidth = 8;
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(24, 80);
    g.lineTo(24, 46);
    g.lineTo(76, 46);
    g.lineTo(76, 80);
    g.moveTo(50, 47);
    g.lineTo(50, 80);
    g.stroke();
    for (const [x, y] of [[24, 33], [37, 26], [50, 22], [63, 26], [76, 33]]) (g.beginPath(), g.arc(x, y, 5.4, 0, 7), g.fill()); // prettier-ignore
  };
  if (hasScreen) {
    $('#hud').prepend(arrow, tag);
    $('#hud').append(box);
    const d = paper.dpr(),
      g = ((arrow.width = arrow.height = 120 * d), arrow.getContext('2d'));
    g.scale(d, d);
    g.lineJoin = 'round';
    // it points to the right; gold, because I want to go there
    const p = [[104, 60], [58, 26], [66, 47], [20, 44], [28, 60], [20, 76], [66, 73], [58, 94]]; // prettier-ignore
    g.beginPath();
    p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.lineWidth = 15;
    g.strokeStyle = '#efe3c8';
    g.stroke();
    g.fillStyle = '#e0a32c';
    g.fill();
    brush.stroke(
      g,
      [...p, p[0], p[1]].map(([x, y], i) => [x, y, 5 + (i % 3)]),
      { seed: 5, dry: 0.3 },
    );
  }
  // Every order that is carried out gives the last giant a red plate, two at most
  // (giants/fight.js), and that is true for all of them; what I get stands in OUTCOME (night/orders.js)
  function open(o) {
    now = o;
    over = 0;
    secWas = -1;
    moreWas = '';
    const q = texts(o),
      n = save.get('sum.orders', 0),
      first = n < 2; // the paper explains itself; the first meeting (pages/meet.js) is not needed then
    if (performance.now() > dangerT) el.shout.innerHTML = ''; // one thing to read at a time
    for (const e of document.querySelectorAll('.earned')) e.classList.add('out');
    if (first) save.set('foes.met', { ...save.get('foes.met', {}), order: 1 });
    save.set('sum.orders', n + 1);
    box.className = 'order';
    document.body.classList.add('ordered'); // a new badge steps aside
    box.style.minWidth = '';
    box.innerHTML = `<span class="crown"></span><div><b></b><p></p><i class="strip"><i></i></i></div><em></em>`;
    box.firstChild.append(paper.seal(Math.round(92 * wordSize()), crown, { seed: 4 }));
    paper.under(box, { seed: 12, tear: 8, shadow: 0.45 });
    said(q.task || q.says); // first and largest what I do; his wish stands small under it
    strip = box.querySelector('.strip i');
    secs = box.querySelector('em');
    corner = [innerWidth - box.offsetWidth - 40, box.offsetTop + box.offsetHeight + 60 * wordSize()];
    box.classList.add('come');
  }
  // the task is written with the brush, as large as the paper allows
  function said(t, col = brush.INK) {
    const small = innerHeight < 520, // on a phone the letters are heavier, or their thin strokes break
      size = min(46, (430 / brush.width(t, 100)) * 100) * wordSize() * (small ? 1.15 : 1),
      b = box.querySelector('b');
    // hardly any dry bristles: in letters as small as these they took the stem of a t away
    b.innerHTML = paper.word(t, Math.round(size), { seed: t.length, time: 500, col, dry: 0.1, ...(small && { dry: 0, weight: 16.5 }) });
    paper.wordsIn(b);
  }
  // decided: a stamp across the paper, and what it means
  function stamp(o) {
    const won = o.done > 0,
      q = texts(o);
    list.push({ id: o.id, stopped: won });
    if (!hasScreen || botOn) return;
    if (now !== o) open(o);
    over = 0.001;
    box.classList.remove('hot', 'come');
    box.classList.add('over', won ? 'won' : 'lost');
    // the paper keeps its size: the stamp stands where his order stood, his answer where the strip burned
    box.style.minWidth = box.offsetWidth + 'px';
    said(won ? 'Stopped' : 'Too late', won ? '#1f7a55' : brush.RED);
    // what came true stays, the other is crossed out. What the picture says needs no sentence
    const strip = box.querySelector('.strip');
    if (won) strip.outerHTML = `<small>“${speak(o, 'stopped')}”</small>`;
    else strip.remove();
    if (won) box.querySelector('p').remove();
    else box.querySelector('p').textContent = q.late || '';
    secs.textContent = '';
    show(arrow, false);
  }
  function shut() {
    now = null;
    document.body.classList.remove('ordered');
    show(box, false);
    show(arrow, false);
  }
  on('order', (o) => {
    if (state === 'title') return;
    if (o.done) return stamp(o);
    if (hasScreen && !botOn) open(o);
  });
  on('reset', () => {
    list = [];
    shut();
    show(tag, false);
    tagWas = '';
  });
  // towards the place: at the edge as long as it is outside, over it when it is in the picture
  function point(o) {
    const dx = o.x - hero.x,
      dz = o.z - hero.z,
      l = hypot(dx, dz);
    if (l < 3) return show(arrow, false);
    const u = wordSize(),
      [X, Y] = onScreen(o.x, 0, o.z),
      m = 96 * u,
      inside = X > m && X < innerWidth - m && Y > m * 1.9 && Y < innerHeight - m,
      s = 0.86 * u * (o.t < 6 ? 1.12 + 0.12 * sin(performance.now() / 90) : 1);
    let x = X,
      y = Y - 118 * u - 9 * abs(sin(performance.now() / 260)),
      a = PI / 2;
    if (!inside) {
      // the way on the screen, a few metres from the hero: points far behind the camera would turn round. Round a wall, not through it (wayTo)
      const [wx, wz] = wayTo(o.x, o.z),
        wl = hypot(wx - hero.x, wz - hero.z) || 1,
        [x0, y0] = onScreen(hero.x, 0, hero.z),
        [x1, y1] = onScreen(hero.x + ((wx - hero.x) / wl) * 5, 0, hero.z + ((wz - hero.z) / wl) * 5),
        ux = x1 - x0,
        uy = y1 - y0,
        k = min(ux ? ((ux > 0 ? innerWidth - m : m) - x0) / ux : 1e9, uy ? ((uy > 0 ? innerHeight - m * 1.25 : m * 1.9) - y0) / uy : 1e9);
      x = x0 + ux * k;
      y = y0 + uy * k;
      a = atan2(uy, ux);
    }
    if (x > corner[0]) y = max(y, corner[1]);
    show(arrow, true);
    arrow.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) rotate(${a.toFixed(3)}rad) scale(${s.toFixed(3)})`;
  }
  function captain() {
    const c = state === 'play' && !pages.at && winT < 0 && dir.captain;
    if (!c) {
      if (tagWas) show(tag, false);
      tagWas = '';
      return;
    }
    // after his third blow he stands open for two seconds
    const t = c.open > 0 ? c.name + ' is tired. Strike him now' : c.name;
    if (t !== tagWas) {
      tag.textContent = tagWas = t;
      tag.classList.toggle('open', c.open > 0);
      show(tag, true);
    }
    // above his head; in a duel, when the two stand close, on the side that is away from the hero, so that it never lies on his hat
    const [X, Y] = onScreen(c.x, 2.6, c.z),
      [HX, HY] = onScreen(hero.x, 1.2, hero.z),
      u = wordSize(),
      close = clamp(1.6 - hypot(X - HX, Y - HY) / (130 * u), 0, 1);
    side += ((X < HX ? -1 : 1) * close - side) * 0.15;
    tag.style.transform = `translate(${(X + side * 60 * u) | 0}px,${(Y - close * 14 * u) | 0}px) translate(${(-50 + side * 50).toFixed(1)}%,-100%)`;
  }
  return {
    get list() {
      return list;
    },
    get on() {
      return !!now;
    },
    tick(dt) {
      if (!hasScreen) return;
      captain();
      if (!now) {
        // no order, but somebody waits on his throne (leadOn, night/scenes.js): the same arrow shows the way
        const l = state === 'play' && !pages.at && !pending && (heartLead() || shrineLead() || hatLead() || dir.lead || seatLead());
        if (l) point({ x: l.x, z: l.z, t: 99 });
        else if (led) show(arrow, false);
        led = !!l;
        return;
      }
      const away = pending || arenaNow() || partedNow(); // on a giant's stage its clock stands still too, and he is all there is to look at
      show(box, !away);
      const last = state === 'play' && !pages.at && !pending && (heartLead() || shrineLead()); // the last blow of a giant is missing, and the hero stands far away
      if (last) return point(last);
      if (state !== 'play' || pages.at || away) return show(arrow, false);
      if (over) {
        over += dt;
        if (over > 3) shut();
        return;
      }
      // it was taken back without a word
      if (typeof orders !== 'undefined' && orders.now !== now && !now.done) return shut();
      const k = clamp(now.t / now.sec, 0, 1),
        n = Math.max(0, Math.ceil(now.t));
      strip.style.width = (k * 100).toFixed(1) + '%';
      if (n !== secWas) {
        secs.textContent = secWas = n;
        box.classList.toggle('hot', n <= 7);
      }
      const more = now.more || ORDERS[now.id]?.more?.[now.hits];
      if (more && more !== moreWas) box.querySelector('p').textContent = moreWas = more;
      point(now);
    },
  };
})();
