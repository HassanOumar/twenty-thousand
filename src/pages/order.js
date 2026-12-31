// ───────── an order of the Emperor on the screen. Over the thing itself stands a mark with its picture, and round the picture a ring closes: when it is closed it is too late.
// While the thing is outside of the picture the same mark waits at the edge and its point shows the way. So there is one thing to look for, and it looks like itself.
// What to do is one sentence, in the first TOLD times of each kind; at the end one line says what has happened.
// Reads `orders.now` { id, x, z, r, t, sec, done, hits, name } and the event `order` (the same object: done 0 given, 1 stopped by me, -1 carried out). Rules: night/orders.js.
//   orderSign.tick(dt)  before every picture     orderSign.list  the orders of this night that are over: [{ id, stopped }]
// The same mark, without a ring, leads to whatever else he must find: a shrine, his hat, an open heart, the throne. Never two at a time.
// The captain's name stands over his head for as long as he lives (dir.captain).
// ── the pictures, on a sheet of 100 × 100. hits: so many blows it still stands
const SIGN = (() => {
  const line = (g, p, w, col = brush.INK, dry = 0.15) => brush.stroke(g, p.map((q) => [q[0], q[1], q[2] ?? w]), { col, dry, seed: w + p.length }),
    fill = (g, p, col) => {
      g.fillStyle = col;
      g.beginPath();
      p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
      g.closePath();
      g.fill();
    },
    disc = (g, x, y, r, col) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    },
    hoop = (g, x, y, r, w, col, from = 0.2, turn = 6.5) => line(g, Array.from({ length: 19 }, (_, q) => [x + cos(from + (q / 18) * turn) * r, y + sin(from + (q / 18) * turn) * r]), w, col),
    RED = '#c8371f',
    GOLD = '#dca030',
    WOOD = '#8a5a34';
  const flame = (g, x, y, k) => (fill(g, [[x, y - 22 * k], [x + 11 * k, y - 4 * k], [x + 7 * k, y + 9 * k], [x - 7 * k, y + 9 * k], [x - 11 * k, y - 3 * k]], RED), fill(g, [[x, y - 9 * k], [x + 5 * k, y + 2 * k], [x, y + 8 * k], [x - 5 * k, y + 2 * k]], '#f3b93a'));
  return {
    // a great drum seen from its skin, as it hangs in the tower, and the stick
    drum(g) {
      disc(g, 47, 54, 31, RED);
      disc(g, 47, 54, 24, '#f7ecd0');
      hoop(g, 47, 54, 31, 5);
      hoop(g, 47, 54, 10, 5, RED);
      for (let k = 0; k < 10; k++) disc(g, 47 + cos(k * 0.628) * 27.5, 54 + sin(k * 0.628) * 27.5, 2, GOLD);
      line(g, [[92, 14], [66, 38]], 6, WOOD);
      disc(g, 64, 40, 8, brush.INK);
    },
    // a pot of colour on wheels
    cart(g) {
      fill(g, [[30, 24], [70, 24], [76, 44], [66, 62], [34, 62], [24, 44]], GOLD);
      line(g, [[30, 24], [24, 44], [34, 62], [66, 62], [76, 44], [70, 24]], 5);
      line(g, [[28, 23], [72, 23]], 8, RED);
      line(g, [[14, 65], [88, 65]], 7, WOOD);
      for (const x of [31, 69]) (disc(g, x, 77, 12, '#f7ecd0'), hoop(g, x, 77, 12, 6), disc(g, x, 77, 3.4, brush.INK));
    },
    // the circle with its gap, and the way out through it
    gap(g) {
      hoop(g, 45, 54, 31, 10, RED, 0.12, 4.75);
      line(g, [[43, 57], [72, 28]], 9, '#1f7a55');
      fill(g, [[92, 9], [84, 40], [61, 17]], '#1f7a55');
    },
    // a post with a drum of rope and four arms
    winch(g) {
      line(g, [[50, 90], [50, 16]], 12, WOOD);
      fill(g, [[33, 46], [67, 46], [67, 74], [33, 74]], '#d9b878');
      for (const y of [50, 57, 64, 71]) line(g, [[33, y], [67, y + 2]], 3.4);
      line(g, [[12, 36], [88, 26]], 8);
      line(g, [[24, 22], [77, 40]], 6);
      line(g, [[67, 60], [92, 74]], 5, '#b98f4e');
    },
    lamp(g) {
      line(g, [[50, 6], [50, 20]], 5);
      fill(g, [[36, 22], [64, 22], [80, 48], [64, 76], [36, 76], [20, 48]], RED);
      for (const x of [-15, 0, 15]) line(g, [[50 + x * 0.6, 24], [50 + x * 1.3, 48], [50 + x * 0.6, 74]], 3, '#7d1f12');
      for (const y of [22, 76]) line(g, [[34, y], [66, y]], 8);
      line(g, [[50, 80], [50, 95]], 5, GOLD);
    },
    // a chest between two poles
    chest(g) {
      fill(g, [[24, 40], [76, 40], [76, 76], [24, 76]], '#3a302c');
      fill(g, [[22, 40], [32, 24], [68, 24], [78, 40]], WOOD);
      line(g, [[22, 40], [32, 24], [68, 24], [78, 40]], 4);
      line(g, [[24, 40], [24, 76], [76, 76], [76, 40]], 5);
      fill(g, [[43, 36], [57, 36], [57, 54], [43, 54]], GOLD);
      line(g, [[6, 60], [94, 56]], 6, WOOD);
    },
    // a man with a hood over a lamp
    keeper(g) {
      line(g, [[34, 92], [34, 40]], 8, WOOD);
      line(g, [[34, 40], [58, 22], [74, 28]], 7, WOOD);
      fill(g, [[60, 30], [88, 30], [94, 58], [54, 58]], brush.INK);
      flame(g, 74, 68, 1.1);
    },
    torch(g) {
      line(g, [[36, 92, 9], [52, 48, 7]], 8, WOOD);
      line(g, [[44, 54], [62, 48]], 9);
      flame(g, 58, 34, 1.5);
    },
    heart(g) {
      fill(g, [[50, 86], [16, 50], [16, 32], [32, 20], [50, 34], [68, 20], [84, 32], [84, 50]], '#e0862a');
      line(g, [[50, 86], [16, 50], [16, 32], [32, 20], [50, 34], [68, 20], [84, 32], [84, 50], [50, 86]], 6);
    },
    // a bowl of green smoke
    shrine(g) {
      line(g, [[50, 52], [40, 38], [58, 26], [48, 10]], 10, '#2c9a68');
      fill(g, [[20, 52], [80, 52], [68, 76], [32, 76]], '#2c7d5c');
      line(g, [[16, 52], [84, 52]], 8);
      line(g, [[22, 56], [32, 76], [68, 76], [78, 56]], 5);
      line(g, [[34, 78], [30, 90]], 6);
      line(g, [[66, 78], [70, 90]], 6);
    },
    hat(g) {
      fill(g, [[50, 22], [94, 66], [50, 76], [6, 66]], '#d9b060');
      line(g, [[6, 66], [50, 22], [94, 66]], 6);
      line(g, [[6, 66], [30, 74], [70, 74], [94, 66]], 6);
      line(g, [[30, 52], [50, 58], [70, 52]], 6, RED);
    },
    // his crown: five pearls over a gate
    throne(g) {
      line(g, [[22, 84], [22, 46], [78, 46], [78, 84]], 8, RED);
      line(g, [[50, 47], [50, 84]], 8, RED);
      for (const [x, y] of [[20, 32], [35, 24], [50, 19], [65, 24], [80, 32]]) disc(g, x, y, 6, RED);
    },
  };
})();
const orderSign = (() => {
  const box = document.createElement('div'),
    mark = document.createElement('div'),
    tag = document.createElement('p'),
    TOLD = 2, // so often in a life the sentence comes, for each kind of order
    READ = 5.5, // seconds it stands there
    HIGH = { drum: 8.6, cart: 3.6, winch: 3.8, lamp: 5, gap: 0.6, heart: 4.6, shrine: 2.4, hat: 1.4 }; // metres: so high above the ground the mark stands over the thing
  box.className = 'order hide';
  mark.className = 'orderway hide';
  mark.innerHTML = '<svg viewBox="0 0 120 120"><path class="nub" d="M60 -17L83 20H37z"/><circle class="disc" cx="60" cy="60" r="44"/><circle class="way" cx="60" cy="60" r="44"/><circle class="time" cx="60" cy="60" r="44" pathLength="100" transform="rotate(-90 60 60)"/></svg><canvas></canvas>';
  tag.className = 'captag hide';
  let list = [],
    now = null, // the order that runs, or has just been decided
    over = 0, // seconds since it was decided
    read = 0, // so many seconds the paper still stands there
    face = '', // what is painted on the mark
    side = 0, // of the captain's name: -1 left of him, 1 right
    under = 0, // so much room the large words need
    tagWas = '';
  const [nub, , , time] = mark.querySelectorAll('.nub, circle'),
    texts = (o) => ORDERS[o.id] || TASKS[o.name] || { pic: 'throne', task: o.line || '', late: o.late || orders.thing?.late || '' },
    speak = (o, how) => (typeof voice !== 'undefined' && voice.order(o.id, how)) || '';
  // the picture of a thing. Every blow that has hit it leaves a crack
  function paint(c, pic, size, cracks = 0) {
    const d = paper.dpr(),
      g = c.getContext('2d');
    c.width = c.height = Math.round(size * d);
    g.scale(c.width / 100, c.height / 100);
    SIGN[pic](g);
    const C = [[[8, 40], [34, 48], [40, 66], [60, 70], [72, 92]], [[56, 6], [52, 30], [66, 44], [62, 58], [92, 66]]]; // prettier-ignore
    for (const p of C.slice(0, cracks)) for (const [w, col] of [[7, brush.PAPER], [3.4, brush.INK]]) brush.stroke(g, p.map((q) => [q[0], q[1], w]), { col, dry: 0, seed: 3 }); // prettier-ignore
  }
  if (hasScreen) {
    $('#hud').prepend(mark, tag);
    $('#hud').append(box);
  }
  // one line on paper, with the same picture as the mark: so one knows what to look for
  function tell(o, text, cls, cracks) {
    box.className = 'order ' + cls;
    box.innerHTML = '<canvas></canvas><b></b>';
    box.lastChild.textContent = text;
    paint(box.firstChild, texts(o).pic, Math.round(58 * wordSize()), cracks);
    box.firstChild.style.width = Math.round(58 * wordSize()) + 'px';
    // two lines on a narrow screen: the paper is as wide as the words
    const r = document.createRange();
    box.lastChild.style.width = '';
    r.selectNodeContents(box.lastChild);
    box.lastChild.style.width = Math.ceil(r.getBoundingClientRect().width) + 1 + 'px';
    paper.under(box, { seed: 12, tear: 6, shadow: 0.4 });
    void box.offsetWidth;
    box.classList.add('come');
    document.body.classList.add('ordered'); // a new badge steps aside
  }
  function open(o) {
    now = o;
    over = read = 0;
    const q = texts(o),
      told = 'told.order-' + (ORDERS[o.id] ? o.id : q.pic + night.id);
    if (performance.now() > dangerT) el.shout.innerHTML = ''; // one thing to read at a time
    for (const e of document.querySelectorAll('.earned')) e.classList.add('out');
    save.set('foes.met', { ...save.get('foes.met', {}), order: 1 });
    save.add('sum.orders');
    if (save.get(told, 0) >= TOLD) return;
    save.add(told);
    tell(o, q.task, '');
    read = READ;
  }
  // decided: one line says what has happened, in his words if it was stopped
  function stamp(o) {
    const won = o.done > 0;
    list.push({ id: o.id, stopped: won });
    if (!hasScreen || botOn) return;
    now = o;
    over = 0.001;
    read = 3;
    tell(o, won ? `“${speak(o, 'stopped')}”` : texts(o).late, won ? 'won' : 'lost', won ? 2 : 0);
    show(mark, false);
  }
  function hush() {
    read = 0;
    document.body.classList.remove('ordered');
    show(box, false);
  }
  function shut() {
    now = null;
    hush();
    show(mark, false);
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
  // The mark over a thing, or at the edge towards it. o: x, z, pic, hits; k: how far the ring has closed, 0 to 1, or null: no time runs
  function point(o, k = null) {
    const u = max(0.58, wordSize()),
      l = hypot(o.x - hero.x, o.z - hero.z),
      size = max(82, 124 * u),
      cracks = o.hits === undefined ? 0 : clamp(3 - o.hits, 0, 2),
      id = o.pic + cracks + Math.round(u * 100),
      m = size * 0.74,
      last = k !== null && o.t < 7;
    if (face !== id) {
      face = id;
      mark.style.width = mark.style.height = size + 'px';
      paint(mark.lastChild, o.pic, size * 0.56, cracks);
    }
    let [x, y] = onScreen(o.x, HIGH[o.pic] ?? 2.6, o.z),
      a = 0; // where its point looks: 0 down
    const [X0, Y0] = onScreen(o.x, 0, o.z),
      top = size * 0.6 + (phone.up ? 84 : 46) * u + (read > 0 ? 74 * u : 0) + (under += ((saying() ? 96 * u : 0) - under) * 0.2); // under the paper and under large words, as long as they stand there
    if (X0 > 10 && X0 < innerWidth - 10 && Y0 > top * 0.8 && Y0 < innerHeight - 10) {
      if (o.pic === 'heart') return show(mark, false); // it burns and beats, no sign may cover it
      // it stands on the thing. Whoever is close sees the thing itself
      y = max(y - size * 0.68, top);
      // he stands behind it: the sign steps aside, he is never covered
      const [hx, hy] = onScreen(hero.x, 1, hero.z),
        aside = size * 0.62 + 16 * u;
      if (abs(hy - y) < size * 0.6 + 14 * u && abs(hx - x) < aside) x = hx + (x < hx ? -aside : aside);
      x = clamp(x, m, innerWidth - m);
      a = atan2(x - X0, Y0 - y);
    } else {
      // the way on the screen, a few metres from the hero: points far behind the camera would turn round. Round a wall, not through it (wayTo)
      const [wx, wz] = wayTo(o.x, o.z),
        wl = hypot(wx - hero.x, wz - hero.z) || 1,
        [x0, y0] = onScreen(hero.x, 0, hero.z),
        [x1, y1] = onScreen(hero.x + ((wx - hero.x) / wl) * 5, 0, hero.z + ((wz - hero.z) / wl) * 5),
        ux = x1 - x0,
        uy = y1 - y0,
        low = innerHeight - m - 62 * u,
        q = min(ux ? ((ux > 0 ? innerWidth - m : m) - x0) / ux : 1e9, uy ? ((uy > 0 ? low : top) - y0) / uy : 1e9);
      x = x0 + ux * q;
      y = y0 + uy * q;
      a = atan2(-ux, uy);
    }
    y = max(y, slipLow(x, size * 0.5) + size * 0.6); // the numbers in the corners stay free
    show(mark, true);
    mark.classList.toggle('last', last);
    mark.classList.toggle('timed', k !== null);
    if (k !== null) time.style.strokeDasharray = `${(k * 100).toFixed(1)} 200`;
    nub.setAttribute('transform', `rotate(${((a * 180) / PI + 180).toFixed(1)} 60 60)`);
    mark.style.opacity = l < 6 && k !== null ? 0.72 : 1;
    mark.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${(last ? 1.08 + 0.08 * sin(performance.now() / 90) : 1).toFixed(3)})`;
  }
  // what else he has to find: [where, its picture]
  function lead() {
    for (const [f, pic] of [[heartLead, 'heart'], [shrineLead, 'shrine'], [hatLead, 'hat'], [() => dir.lead, 'throne'], [seatLead, 'throne']]) {
      const l = f();
      if (l) return { x: l.x, z: l.z, pic };
    }
    return null;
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
    let left = X + side * 60 * u;
    if (phone.small) {
      // a narrow screen cuts nothing off
      const w = tag.offsetWidth,
        k = (0.5 - side * 0.5) * w;
      left = clamp(left - k, 8, innerWidth - w - 8) + k;
    }
    tag.style.transform = `translate(${left | 0}px,${(Y - close * 14 * u) | 0}px) translate(${(-50 + side * 50).toFixed(1)}%,-100%)`;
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
      const free = state === 'play' && !pages.at && !pending;
      if (!now) {
        const l = free && lead();
        return l ? point(l) : show(mark, false);
      }
      const away = pending || arenaNow() || partedNow(); // on a giant's stage its clock stands still too, and he is all there is to look at
      if (read > 0 && !pending && (read -= dt) <= 0) hush();
      show(box, read > 0 && !away);
      if (over) {
        over += dt;
        show(mark, false);
        if (over > 3) shut();
        return;
      }
      // the last blow of a giant is missing, or he needs the shrine: that is more important, and there is only one mark
      const l = free && (heartLead() || shrineLead());
      if (l) return point({ x: l.x, z: l.z, pic: heartLead() ? 'heart' : 'shrine' });
      if (!free || away) return show(mark, false);
      // it was taken back without a word
      if (typeof orders !== 'undefined' && orders.now !== now && !now.done) return shut();
      const q = { pic: texts(now).pic, x: now.x, z: now.z, t: now.t, hits: now.hits };
      // out of a circle: the mark stands in the gap
      if (now.thin !== undefined) ((q.x += sin(now.thin) * now.r), (q.z += cos(now.thin) * now.r));
      point(q, 1 - clamp(now.t / now.sec, 0, 1));
    },
  };
})();
