// ───────── the choice of an upgrade. It must be understood in two seconds: a small moving picture shows what it does, one sentence says it.
//   offer() → keys, cardOf(key) → what stands on the card, drawCard(ctx, key, t, w, h, next) → the picture, takeUp(key): all in weapons/upgrades.js
let opts = [],
  optAt = 0,
  optSel = -1;
// the three kinds, always in the same place, with the same colour and the same words (docs/DESIGN.md, "Upgrades: a plan, not a lottery")
// `when`: the moment all things of this kind work. It stands over the column, so a card only has to say what happens
const CARD_KIND = {
  ring: { name: 'Ring', when: 'When you close a ring', col: '#c8371f' },
  weapon: { name: 'Weapon', when: 'Every ring and third strike', col: '#2f5a96' },
  me: { name: 'You', when: 'All the time', col: '#2c7d5c' },
};
CARD_KIND.you = CARD_KIND.me;
const PLACES3 = ['ring', 'weapon', 'me'];
// the moving pictures that are to be seen now: [{ c: canvas, key, next }]
const films = {
  list: [],
  last: 0,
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
    const d = paper.dpr();
    for (const f of films.list) {
      if (!f.c.isConnected) return void (films.list = []);
      const w = Math.round(f.c.offsetWidth * d),
        h = Math.round(f.c.offsetHeight * d);
      if (!w) continue;
      if (f.c.width !== w || f.c.height !== h) {
        f.c.width = w;
        f.c.height = h;
      }
      const g = f.c.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, w, h);
      g.save();
      drawCard(g, f.key, t / 1000 + f.off, w, h, f.next);
      g.restore();
    }
  },
};
const filmTag = (key, next, off) => `<canvas class="film" data-film="${key}" data-next="${next || 1}" data-off="${off || 0}"></canvas>`;
// the three steps of a thing as strokes of the brush: done, the one that comes now, still to come
const strokes = (done, next = -1) => `<span class="steps">${[0, 1, 2].map((q) => `<i class="${q < done ? 'on' : q === next ? 'new' : ''}"></i>`).join('')}</span>`;
const STEP_NAME = ['New', 'Level 2', 'Level 3'];

function levelUp() {
  opts = offer();
  if (!opts.some((k) => k)) {
    opts = [];
    pending = false;
    return;
  }
  // only one thing is left: there is nothing to choose, so nothing stops. He gets it, and it says so
  const left = opts.filter((k) => k);
  if (!botOn && left.length === 1) {
    const c = cardOf(left[0]);
    opts = [];
    pending = false;
    takeUp(left[0]);
    snd.choose();
    own();
    return say(c.name, c.step ? `Now level ${c.step + 1}: ${c.text}` : c.text);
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
  // the first night and the first three choices of a life: only what it does. The steps and the pairs come after that
  const easy = save.get('sum.nights', 0) < 2 || save.get('seen.choices', 0) < 3; // this night is counted already
  save.add('seen.choices');
  const u = innerHeight / 1080,
    cards = opts.map((k) => (k ? cardOf(k) : null));
  el.cards.innerHTML = cards
    .map((c, i) => {
      const q = CARD_KIND[PLACES3[i]],
        head = `<span class="kind"><b>${q.name}</b><i>${q.when}</i></span>`;
      if (!c) return `<div class="card none" style="--p:${q.col};--i:${i}">${head}</div>`;
      return `<button class="card ${PLACES3[i]}" data-i="${i}" style="--p:${q.col};--i:${i}" aria-label="${q.name}: ${c.name}. ${c.text}">${head}
<span class="pic"><span class="obj"></span>${filmTag(opts[i], c.step + 1)}<em class="s${c.step}">${STEP_NAME[c.step]}</em></span>
<span class="n"></span>
<span class="t">${c.text}</span>
${c.goes ? `<span class="pair ${c.pair?.now ? 'now' : ''}"><span class="with"></span><span>${c.pair?.now ? `<b>Bonus: ${c.pair.name}</b>${c.pair.text}` : `Goes well with <b>${c.goes}</b>`}</span></span>` : ''}
<span class="k">${hands.sign('card' + (i + 1))}</span></button>`;
    })
    .join('');
  el.cards.className = 'n3' + (easy ? ' easy' : '');
  show(el.pick, true);
  const all = [...el.cards.children],
    room = all[0].offsetWidth - 50,
    size = Math.round(min(50 * wordSize(), ...cards.filter(Boolean).map((c) => room / brush.width(c.name, 1))));
  all.forEach((e, i) => {
    const c = cards[i];
    if (c) {
      const big = Math.round(clamp(218 * u, 84, 330));
      e.querySelector('.obj').append(thingPic(opts[i], big, { master: c.step === 2 }));
      e.querySelector('.n').innerHTML = paper.word(c.name, size, { seed: i + 3 });
      const w = e.querySelector('.with'),
        other = c.goes && (c.pair?.key || carriedKeys().find((k) => UP[k].name === c.goes));
      if (other) w.append(thingPic(other, Math.round(clamp(54 * u, 26, 80))));
    }
    paper.under(e, { seed: i * 7 + 11, tear: 6, shadow: c ? 0.5 : 0.2, col: c ? '#f3e7cb' : '#e6dabd', more: (g, w, h) => cardFrame(g, w, h, CARD_KIND[PLACES3[i]].col, i) });
  });
  paper.wordsIn(el.cards);
  show($('#air'), false);
  show(el.help, false);
  el.shout.innerHTML = '';
  $('#pickhelp').innerHTML = `<b>Choose one</b>${easy ? '<i>You keep it until this night ends</i>' : ''}` + (hands.last === 'pad' ? `<span>${hands.sign('left')}${hands.sign('right')} then ${hands.sign('ok')}</span>` : '');
  films.list = [];
  hands.last === 'pad' ? pickMove(1) : showcase(0);
}
// nobody has pointed at a card yet: the films run by themselves, one after the other, always only one
let caseT = 0;
function showcase(i) {
  clearTimeout(caseT);
  if (optSel >= 0 || !pending || !opts.length) return;
  for (let q = 0; q < 3 && !opts[i % 3]; q++) i++;
  const c = el.cards.children[i % 3];
  if (!c) return;
  el.cards.querySelectorAll('.card').forEach((e) => e.classList.toggle('play', e === c));
  films.show(c, true);
  caseT = setTimeout(showcase, FILM_T * 1000, i + 1);
}
const carriedKeys = () => Object.values(carried()).flat().filter(Boolean);
// the film runs only on the card that is pointed at
function pointAt(i) {
  optSel = i;
  clearTimeout(caseT);
  el.cards.querySelectorAll('.card').forEach((c, q) => (c.classList.toggle('sel', q === i), c.classList.remove('play')));
  const c = el.cards.children[i];
  c ? films.show(c) : (films.list = []);
}
// painted on the paper of a card: the coloured band at the top, a frame drawn with the brush
function cardFrame(g, w, h, col, seed) {
  const m = 13,
    top = el.cards.querySelector('.kind').offsetHeight;
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(m, m);
  g.lineTo(w - m, m);
  for (let x = w - m; x >= m; x -= 5) g.lineTo(x, m + top + 3 * brush.n1(x * 0.05 + seed * 9));
  g.fill();
  for (const [x0, y0, x1, y1, q] of [[m, m, w - m, m], [w - m, m, w - m, h - m], [w - m, h - m, m, h - m], [m, h - m, m, m]].map((q, i) => [...q, i]))
    brush.stroke(g, [[x0, y0, 4], [(x0 + x1) / 2 + 1, (y0 + y1) / 2 + 1, 4.6], [x1, y1, 3.6]], { seed: q + seed * 9, dry: 0.45 });
}
function pickMove(d) {
  let i = optSel < 0 ? (d > 0 ? -1 : opts.length) : optSel;
  for (let q = 0; q < 3 && !opts[(i = (i + d + opts.length) % opts.length)]; q++);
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
  return PLACES3.map((kind) => {
    const q = CARD_KIND[kind],
      l = c[kind] || c.you || [];
    return `<div style="--p:${q.col}"><h3>${q.name}<small>${q.when}</small></h3>${l
      .map((k) => {
        if (!k) return '<p class="free"></p>';
        const s = stepOf(k),
          n = brokenOf(k);
        return `<p data-thing="${k}" data-step="${s}"><span><b>${UP[k].name}</b>${strokes(s)}<i>${cardOf(k).steps[s - 1]}</i>${n ? `<em>${fmt(n)} broken</em>` : ''}</span></p>`;
      })
      .join('')}</div>`;
  }).join('');
}
// puts the painted things in front of every [data-thing]
const hangThings = (root, size) =>
  root.querySelectorAll('[data-thing]').forEach((e) => e.prepend(thingPic(e.dataset.thing, Math.round(size), { master: e.dataset.step === '3', ghost: !!e.dataset.ghost })));
const thingName = (k) => (typeof causeName === 'function' && causeName(k)) || UP[k]?.name || k;
