// ───────── the choice of an upgrade. It must be understood in two seconds: a large moving picture shows what it does, one sentence says it.
// The band says what it is good for, one card may say why it is the right one just now (`advise`). Who has just begun gets two cards that are good for different
// things (`few`, weapons/upgrades.js); later there are three, one of each kind.
//   offer() → keys, cardOf(key) → what stands on the card, drawCard(ctx, key, t, w, h, next) → the picture, takeUp(key): all in weapons/upgrades.js
let opts = [],
  optAt = 0,
  optSel = -1;
// the three kinds, always in the same place, with the same colour and the same words (docs/DESIGN.md, "Upgrades: a plan, not a lottery")
// `when`: the moment all things of this kind work. It stands over the column, so a card only has to say what happens
const CARD_KIND = {
  ring: { name: 'Ring', when: 'When you close a ring', col: '#c8371f' },
  weapon: { name: 'Weapon', when: 'After a ring or a third strike', col: '#2f5a96' },
  me: { name: 'You', when: 'All the time', col: '#2c7d5c' },
};
CARD_KIND.you = CARD_KIND.me;
const PLACES3 = ['ring', 'weapon', 'me'];
// what a thing is good for (`GOOD`, weapons/upgrades.js): the band of its card, with a small sign
const sign3 = (d) => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${d}"/></svg>`,
  MAN = (x, y, s) => `M${x - 3 * s} ${y - 13 * s}a${3 * s} ${3 * s} 0 1 0 ${6 * s} 0a${3 * s} ${3 * s} 0 1 0 ${-6 * s} 0zM${x - 3.4 * s} ${y - 9 * s}h${6.8 * s}l${1.6 * s} ${9 * s}h${-10 * s}z`,
  GOOD_FOR = {
    ring: { name: 'Stronger rings', col: '#c8371f', icon: sign3('M20 4a16 16 0 1 0 .1 0zM20 11a9 9 0 1 1-.1 0z') },
    weapon: { name: 'Fights beside you', col: '#2f5a96', icon: sign3('M20 1l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1z') },
    strike: { name: 'Stronger strikes', col: '#96600f', icon: sign3('M34 2l4 4-15 19-6-6zM15 21l6 6c-2 8-9 11-18 10 5-3 4-13 12-16z') },
    life: { name: 'Keeps you alive', col: '#2c7d5c', icon: sign3('M20 36C2 23 5 7 14 7c3 0 5 2 6 5 1-3 3-5 6-5 9 0 12 16-6 29z') },
    crowd: { name: 'Clears the crowd', col: '#c8371f', icon: sign3([[9, 19], [20, 19], [31, 19], [14.5, 37], [25.5, 37]].map(([x, y]) => MAN(x, y, 1)).join('')) },
  };
// the moving pictures that are to be seen now: [{ c: canvas, key, next }]
const films = {
  list: [],
  last: 0,
  // one picture of a film that tells the most: so the cards stand while another one plays
  still(root) {
    for (const c of root.querySelectorAll('canvas[data-film]')) films.draw(c, c.dataset.film, STILL[c.dataset.film] || 1.05, +c.dataset.next || 1);
  },
  // fromStart: the film begins now, not somewhere in the middle
  show(root, fromStart) {
    const off = fromStart ? -performance.now() / 1000 : 0;
    films.list = [...root.querySelectorAll('canvas[data-film]')].map((c) => ({ c, key: c.dataset.film, next: +c.dataset.next || 1, off: off || +c.dataset.off || 0 }));
    films.last = 0;
    films.tick(true);
  },
  tick(now) {
    const t = performance.now();
    if (!films.list.length || (!now && t - films.last < (opt('few') ? 60 : 30))) return;
    films.last = t;
    for (const f of films.list) {
      if (!f.c.isConnected) return void (films.list = []);
      films.draw(f.c, f.key, t / 1000 + f.off, f.next);
    }
  },
  draw(c, key, t, next) {
    const d = paper.dpr(),
      w = Math.round(c.offsetWidth * d),
      h = Math.round(c.offsetHeight * d);
    if (!w) return;
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    const g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    g.save();
    drawCard(g, key, t, w, h, next);
    g.restore();
  },
};
const STILL = { rockets: 0.62, echo: 1.3, heart: 1.6, brush: 1.3, long: 1.3, pull: 1.2, ember: 0.8, feet: 1.3, burn: 1.3, fall: 1.2, spikes: 1.6, eight: 1.6, frost: 1.3, gong: 0.6, kite: 1.6, tiger: 1.3, magnet: 1.3 }; // seconds, where the usual moment does not tell enough
const filmTag = (key, next, off) => `<canvas class="film" data-film="${key}" data-next="${next || 1}" data-off="${off || 0}"></canvas>`;
// the three steps of a thing as strokes of the brush: done, the one that comes now, still to come
const strokes = (done, next = -1) => `<span class="steps">${[0, 1, 2].map((q) => `<i class="${q < done ? 'on' : q === next ? 'new' : ''}"></i>`).join('')}</span>`;
const STEP_NAME = ['New', 'Stronger', 'Strongest'];

function levelUp() {
  opts = offer();
  if (!opts.some((k) => k)) {
    opts = [];
    pending = false;
    return;
  }
  if (botOn) {
    const can = opts.map((k, i) => (k ? i : -1)).filter((i) => i >= 0);
    choose(can[(R() * can.length) | 0], true);
    return;
  }
  snd.level();
  optAt = performance.now();
  optSel = -1;
  if (!hasScreen) return;
  save.add('seen.choices');
  dealCards();
}
function dealCards() {
  const easy = few.two; // nothing about pairs
  opts = opts.filter(Boolean);
  const cards = opts.map(cardOf),
    [at, why] = advise(opts) || [];
  el.cards.innerHTML = cards
    .map((c, i) => {
      const q = GOOD_FOR[c.good],
        n = !c.once && stepOf(opts[i]) && c.good !== 'life' ? tally[opts[i]] || 0 : 0,
        // one line at the foot, the most useful one: why just now, what it makes with another thing, what it has done so far
        foot =
          i === at && why
            ? `<span class="pair now"><span><b>Good now</b>${why}</span></span>`
            : c.goes && !easy
              ? `<span class="pair ${c.pair?.now ? 'now' : ''}"><span class="with"></span><span>${c.pair?.now ? `<b>Bonus: ${c.pair.name}</b>${c.pair.text}` : `Goes well with <b>${c.goes}</b>`}</span></span>`
              : n > 20
                ? `<span class="pair"><span><b>${fmt(n)}</b> broken so far</span></span>`
                : '';
      return `<button class="card" data-i="${i}" style="--p:${q.col};--i:${i}" aria-label="${q.name}: ${c.name}. ${c.text}"><span class="kind"><b>${q.icon}${q.name}</b></span>
<span class="pic">${filmTag(opts[i], c.step + 1)}<em class="s${c.step}">${c.once ? 'Once' : STEP_NAME[c.step]}</em></span>
<span class="n"><span class="obj"></span><span class="w"></span></span>
<span class="t">${c.text}</span>
${foot}
<span class="k">${hands.sign('card' + (i + 1))}</span></button>`;
    })
    .join('');
  el.cards.className = 'n' + cards.length + (easy ? ' easy' : '');
  show(el.pick, true);
  const all = [...el.cards.children],
    obj = Math.round((easy ? 74 : 62) * wordSize()), // the thing itself, as it lies in its place below
    room = (phone.up && !easy ? all[0].offsetWidth * 0.62 - 44 : all[0].offsetWidth - 46) - obj,
    size = Math.round(min((easy ? 60 : 50) * wordSize(), ...cards.map((c) => room / brush.width(c.name, 1))));
  all.forEach((e, i) => {
    const c = cards[i],
      w = e.querySelector('.with'),
      other = w && (c.pair?.key || carriedKeys().find((k) => UP[k].name === c.goes));
    e.querySelector('.obj').append(thingPic(opts[i], obj, { master: c.step === 2 }));
    e.querySelector('.w').innerHTML = paper.word(c.name, size, { seed: i + 3 });
    if (other) w.append(thingPic(other, Math.round(clamp(54 * (phone.h / 1080), 26, 80))));
    paper.under(e, { keep: `card${i}${easy ? '2' : ''}${c.good}`, seed: i * 7 + 11, tear: 6, shadow: 0.5, col: '#f3e7cb', more: (g, w, h) => cardFrame(g, w, h, GOOD_FOR[c.good].col, i) });
  });
  paper.wordsIn(el.cards);
  show($('#air'), false);
  show(el.help, false);
  el.shout.innerHTML = '';
  $('#pickhelp').innerHTML = `<b>Choose one</b>${few.at || cards.some((c) => c.once) ? '' : '<i>You keep it until this night ends</i>'}` + (hands.last === 'pad' ? `<span>${hands.sign('left')}${hands.sign('right')} then ${hands.sign('ok')}</span>` : '');
  films.list = [];
  films.still(el.cards);
  hands.last === 'pad' ? pickMove(1) : showcase(0);
}
// nobody has pointed at a card yet: the films run by themselves, one after the other, always only one
let caseT = 0;
function showcase(i) {
  clearTimeout(caseT);
  if (optSel >= 0 || !pending || !opts.length) return;
  const n = opts.length;
  for (let q = 0; q < n && !opts[i % n]; q++) i++;
  const c = el.cards.children[i % n];
  if (!c) return;
  films.still(el.cards);
  films.show(c, true);
  caseT = setTimeout(showcase, FILM_T * 1000, i + 1);
}
const carriedKeys = () => Object.values(carried()).flat().filter(Boolean);
// the film runs only on the card that is pointed at
function pointAt(i) {
  optSel = i;
  clearTimeout(caseT);
  el.cards.querySelectorAll('.card').forEach((c, q) => c.classList.toggle('sel', q === i));
  films.still(el.cards);
  const c = el.cards.children[i];
  c ? films.show(c, true) : (films.list = []);
}
// painted on the paper of a card: the coloured band at the top, a frame drawn with the brush
function cardFrame(g, w, h, col, seed) {
  const m = 13,
    top = el.cards.querySelector('.kind')?.offsetHeight;
  if (!top) col = brush.INK; // no band: a plain frame
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(m, m);
  g.lineTo(w - m, m);
  if (top) for (let x = w - m; x >= m; x -= 5) g.lineTo(x, m + top + 3 * brush.n1(x * 0.05 + seed * 9));
  g.fill();
  for (const [x0, y0, x1, y1, q] of [[m, m, w - m, m], [w - m, m, w - m, h - m], [w - m, h - m, m, h - m], [m, h - m, m, m]].map((q, i) => [...q, i]))
    brush.stroke(g, [[x0, y0, 4], [(x0 + x1) / 2 + 1, (y0 + y1) / 2 + 1, 4.6], [x1, y1, 3.6]], { seed: q + seed * 9, dry: 0.45 });
}
function pickMove(d) {
  let i = optSel < 0 ? (d > 0 ? -1 : opts.length) : optSel;
  for (let q = 0; q < opts.length && !opts[(i = (i + d + opts.length) % opts.length)]; q++);
  pointAt(i);
}
// `sure`: a number key means exactly this card. Everything else (click, space, a button of the gamepad) counts only after a moment,
// because the hand may still be fighting when the cards appear.
function choose(i, sure) {
  const k = opts[i];
  if (!k || !pending || (!botOn && performance.now() - optAt < (sure ? 120 : 420))) return;
  pending = false;
  opts = [];
  films.list = [];
  show(el.pick, false);
  show($('#air'), true);
  takeUp(k); // the moment after it, when the new thing shows itself alone, is in weapons/upgrades.js
  snd.choose();
  own();
  events.lv = 1;
}
if (hasScreen) {
  let wide = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === wide) return;
    wide = innerWidth;
    if (phone.small && pending && opts.length) dealCards();
    own();
  });
  el.cards.addEventListener('click', (e) => {
    const c = e.target.closest('.card');
    if (c) choose(+c.dataset.i);
  });
  el.cards.addEventListener('mousemove', (e) => {
    const c = e.target.closest('.card');
    if (c && +c.dataset.i !== optSel && hands.last === 'mouse') {
      pointAt(+c.dataset.i);
    }
  });
}
// what one carries, each with its picture, its steps, what it does and how many it has broken: on the pause
const brokenOf = (k) => brokenBy().find((q) => q[0] === k)?.[1] || 0;
function ownList() {
  const c = carried();
  if (!carriedKeys().length) return '';
  // whoever has just begun sees what he carries, in the order in which he took it: no kinds, no empty places
  return (few.two ? ['all'] : PLACES3).map((kind) => {
    const q = CARD_KIND[kind],
      l = few.two ? inHand() : c[kind] || c.you || [];
    return `<div style="--p:${q?.col || 'var(--red)'}">${q ? `<h3>${q.name}<small>${q.when}</small></h3>` : ''}${l
      .map((k) => {
        if (!k) return '<p class="free"></p>';
        const s = stepOf(k),
          n = goodFor(k) === 'life' ? 0 : brokenOf(k);
        return `<p data-thing="${k}" data-step="${s}"><span><b>${UP[k].name}</b>${strokes(s)}<i>${cardOf(k).steps[s - 1]}</i>${n ? `<em>${fmt(n)} broken</em>` : ''}</span></p>`;
      })
      .join('')}</div>`;
  }).join('');
}
// puts the painted things in front of every [data-thing]
const hangThings = (root, size) =>
  root.querySelectorAll('[data-thing]').forEach((e) => e.prepend(thingPic(e.dataset.thing, Math.round(size), { master: e.dataset.step === '3', ghost: !!e.dataset.ghost })));
const thingName = (k) => (typeof causeName === 'function' && causeName(k)) || UP[k]?.name || k;
