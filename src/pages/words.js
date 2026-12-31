// ───────── words in a night: the few signs on the paper while one fights, the numbers in the air, the choice of an upgrade
const el = {
  count: $('#count canvas'),
  field: $('#field canvas'),
  told: $('#told'),
  clock: $('#field b'),
  tense: $('#tense'),
  me: $('#me'),
  life: $('#me canvas'),
  mark: $('#mark'),
  own: $('#own'),
  fuse: $('#fuse'),
  rope: $('#rope'),
  spark: $('#spark'),
  help: $('#help'),
  shout: $('#shout'),
  pick: $('#pick'),
  cards: $('#cards'),
};
const show = (e, v) => e.classList.toggle('hide', !v);
// The night that was chosen. Everybody may read it; `vow('dry')` asks for one rule. Set before the event 'chosenight'.
//   kind: 'night' (one of the six), 'endless', 'today' (the same for everyone on this day, then `seed` is the day's number)
const night = { id: 'pit', maker: 'apprentice', vows: [], kind: 'night', seed: 0, face: '' }; // face: the second face of a won place, 'rain' (FACES)
const vow = (name) => night.vows.includes(name);

// where a place in the world is on the screen, in CSS pixels
function onScreen(x, y, z) {
  const m = VP,
    w = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w / 2 + 0.5) * innerWidth, (0.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w / 2) * innerHeight];
}
// how big words are on this screen: 1 at a height of 1080
// so much at the lower edge belongs to what he carries, the fuse and the seal of the dash
const footRoom = () =>
  phone.up ? innerHeight - min(...['#fuse', '#tdash'].map((q) => $(q).getBoundingClientRect()).map((r) => (r.height ? r.top : innerHeight))) + 8 : 96 * wordSize();
const wordSize = () => clamp(phone.h / 1080, 0.52, 1.5) * (opt('large') ? 1.25 : 1);

// ── one line in the middle of the top, with a smaller one under it if you like. Short and plain. The next one replaces it.
// One thing to read at a time, the most important first: a danger, then the order, then an explanation, then a hint; a badge waits for a quiet moment.
// A danger takes the place of whatever stands there, even of the paper of the order (body.danger). Everything else waits a short time, or is not said.
const DANGER = new Set(['You are burning', 'The river rises', 'The dam breaks', 'The street will burn', 'The sea is coming back', 'A great wave', 'The sea pushes from below', 'The sea breaks the ice', 'The mountain melts', 'All rivers rise', 'The snow comes down', 'They are all round you']); // prettier-ignore
const SAID = 2600; // so many ms the line stands there
let sayT = 0,
  dangerT = 0; // until then a danger stands there
const saying = () => performance.now() - sayT < SAID;
function say(text, small, until = 0) {
  if (state === 'title' || !hasScreen || pages.at || !hero.alive || winT >= 0) return; // who has fallen or won is not told about sweepers any more
  const t = performance.now(),
    danger = DANGER.has(text);
  const line = SAY[text] ?? text, // pages/few-words.js
    known = 'seen.said.' + text;
  if (!line || (text in SAY && save.get(known, 0) >= SAY_TIMES)) return;
  if (opt('nomeet') && text in SAY && (!danger || SAY_KEY[text])) return; // hints are off: only what the place is about to do is still said
  // while an order runs there is only the order; nothing lies over the open heart of a giant
  if (!danger && (orderSign.on || shrineLead() || giants.some(giantOpen))) return;
  if (danger ? meeting.urgent : t < dangerT || meeting.on || stage.noting) {
    if (!until || t < until) setTimeout(() => say(text, small, until || t + SAID), 300);
    return;
  }
  if (danger) {
    dangerT = t + SAID;
    meeting.giveWay();
    stage.noteOff();
  }
  if (text in SAY) save.add(known);
  if (!yardOn) small = SAY_KEY[text] && hands.last !== 'touch' ? hands.sign(SAY_KEY[text]) : ''; // in a fight nobody reads two lines
  if (SAY_KEY[text] === 'dash') {
    const c = $('#tdash');
    c.classList.remove('beats');
    void c.offsetWidth;
    c.classList.add('beats');
  }
  const s = Math.round(min(min(64, 1500 / max(12, line.length)) * wordSize(), (innerWidth - 24) / brush.width(line, 1)));
  el.shout.innerHTML = paper.word(line, s, { halo: brush.PAPER, time: 260 }) + (small ? `<div><small>${small}</small></div>` : '');
  paper.wordsIn(el.shout);
  el.shout.style.animation = 'none';
  void el.shout.offsetWidth;
  el.shout.style.animation = `said ${small ? 2.9 : 1.9}s both`;
  sayT = t;
}
const shout = say; // the old name

// ── the number of a ring, written in the air above it. Two at most, one word under it, and nothing on the cards, the counter, the scroll or an order
const airs = [];
const praise = (n) => (n >= 6000 ? 'Heavenly' : n >= 3000 ? 'Glorious' : n >= 1500 ? 'Splendid' : n >= 700 ? 'Grand' : n >= 350 ? 'Fine' : '');
// a ring that is not clearly in the picture shows no number: it only counts
const ringShown = (X, Y) => {
  const u = wordSize(),
    side = (phone.up ? 80 : 150) * u,
    order = (phone.up ? 200 : 120) + (document.body.classList.contains('ordered') ? 80 : 0);
  return X > side && X < innerWidth - side && Y > order * u && Y < innerHeight - 170 * u && !(X < 260 * u && Y < 260 * u) && !(X > innerWidth - 330 * u && Y < 200 * u);
};
function ringHit(x, z, n, words = [], row = 0) {
  if (state === 'title' || n < 5 || !hasScreen || !ringShown(...onScreen(x, 1, z))) return;
  const e = document.createElement('div'),
    line = document.createElement('div'), // the number and its strokes
    c = document.createElement('canvas'),
    // the best one: a whole block, then how large it was, then a well drawn circle
    // a giant stands there: what he does is more important than the number, so it is smaller and has no word
    giant = giants.some((g) => g.alive && hypot(g.x - x, g.z - z) < g.r + 16),
    word = giant ? '' : words.find((t) => /Strike, dash|whole block/.test(t)) || praise(n) || words.find((t) => !/in a row/.test(t)) || '',
    s = Math.round((24 + 13 * Math.log2(1 + n / 14)) * wordSize() * (giant ? 0.62 : 1));
  e.className = 'num' + (word ? ' great' : '');
  e.appendChild(line);
  line.appendChild(c);
  paper.paintWord(c, fmt(n), s, { col: word ? brush.RED : brush.INK, halo: brush.PAPER, time: word ? 240 : 130, seed: n % 17 });
  if (row > 1) line.appendChild(rowStrokes(min(row, 5), s));
  if (word) {
    const k = document.createElement('canvas');
    e.appendChild(k);
    paper.paintWord(k, word, Math.round(max(21 * wordSize(), min(s * 0.5, 40))), { halo: brush.PAPER, time: 200, wait: 200 });
  }
  $('#air').appendChild(e);
  // the newer one pushes the oldest out, and also one that stands on its place
  const here = onScreen(x, 2, z);
  for (let k = airs.length; k--; ) {
    const o = airs[k],
      p = onScreen(o.x, 2, o.z);
    if (k < airs.length - 1 || (abs(p[0] - here[0]) < (s + o.s) * 1.1 && abs(p[1] - here[1]) < (s + o.s) * 0.8)) {
      o.e.remove();
      airs.splice(k, 1);
    }
  }
  const a = { e, x, z, t: 0, life: word ? 1.7 : 1.05, s };
  airs.push(a);
  float(a, 0);
}
// several rings in a row: a small stroke for each beside the number, five at most
function rowStrokes(n, s) {
  const c = document.createElement('canvas'),
    d = paper.dpr(),
    h = s * 0.62,
    w = n * h * 0.3 + 6;
  c.className = 'tally';
  c.width = w * d;
  c.height = h * d;
  c.style.width = w + 'px';
  const g = c.getContext('2d');
  g.scale(d, d);
  for (const [col, k] of [[brush.PAPER, 0.24], [brush.RED, 0.12]]) for (let q = 0; q < n; q++) brush.stroke(g, [[5 + q * h * 0.3, h * 0.88, h * k], [7 + q * h * 0.3, h * 0.12, h * k * 0.6]], { col, dry: 0.1, seed: q }); // prettier-ignore
  return c;
}
function float(a, dt) {
  a.t += dt;
  const [X, Y] = onScreen(a.x, 2 + a.t * 1.2, a.z),
    k = a.t / a.life,
    u = wordSize(),
    // below the line at the top while one stands there
    top = abs(X - innerWidth / 2) < innerWidth * 0.27 && performance.now() - sayT < 2600 ? 290 * u : 0,
    // never on the hero
    H = onScreen(hero.x, 1, hero.z),
    y = max(Y, top),
    near = max(0, 1 - hypot(X - H[0], (y - H[1]) * 1.3) / 150);
  // the camera has moved on: what would come over the edge goes out
  if (!ringShown(X, y - near * 90)) a.t = max(a.t, a.life * 0.9);
  a.e.style.transform = `translate(${X}px,${y - near * 90}px) translate(-50%,-50%) scale(${1 + 0.1 * max(0, 1 - a.t * 6)})`;
  a.e.style.opacity = clamp((1 - k) * 4, 0, 1);
}
on('ringblast', (b) => b.soft || ringHit(b.cx, b.cz, b.kills, b.words, b.row));

// ── how far the night has come: a small scroll in the middle of the top. An ink line grows towards the giant; while a giant stands, it is his body.
// tense.of may be replaced: it returns { k: 0–1 on the way, kind, name } or { body: 0–1 what is left of him, kind, name }
const tense = {
  before: [], // the smaller giants on the way to the last one: [when, kind]
  from: 0, // when the way to the next giant began (the endless night has several)
  of() {
    const g = typeof giants !== 'undefined' && (giants.find((g) => g === dir.boss && g.alive) || giants.find((g) => g.alive));
    // a fight in phases: circles for the phases, the line for his strength in this one, his heart when it is open
    if (g?.phases) return { body: g.hp / g.max, kind: g.kind, name: g.name, phase: g.act ? g.act.n + 1 : g.phase, phases: g.act?.of || g.phases, heart: g.heart > 0, plates: g.plates };
    if (g) return { body: g.hp / g.max, kind: g.kind, name: g.name, left: g.hold, of: g.hold0 };
    const last = dir.script?.find((l) => l[2]?.main),
      next = last || dir.script?.find((l) => l[1] === 'giant' && l[0] > dir.clock);
    // the endless night has no last giant: the way to the next one
    if (last) return { k: dir.main ? 1 : dir.clock / last[0], kind: dir.night.giant, before: this.before.map((t) => [t[0] / last[0], t[1]]) };
    return { k: next ? clamp((dir.clock - this.from) / max(1, next[0] - this.from), 0, 1) : 0, kind: next?.[2]?.kind || dir.night?.giant || 'walker' };
  },
};
on('begin', () => {
  tense.from = 0;
  tense.before = (dir.script || []).filter((l) => l[1] === 'giant' && !l[2]?.main).map((l) => [l[0], l[2]?.kind || dir.night.giant]);
});
// one giant down, and the night goes on: whoever is new to it hears why
on('giantfall', (g) => {
  if (state !== 'play' || dir.main || g.act?.more || !dir.script?.some((l) => l[2]?.main) || save.get('seen.onemore', 0) > 2) return;
  setT('onemore', 4.2, () => state === 'play' && !dir.main && (save.add('seen.onemore'), say('A bigger one is coming')));
});
on('giantfall', () => (tense.from = dir.clock));
let tenseWas = '';
function drawTense() {
  const q = tense.of() || {},
    alive = q.body !== undefined,
    v = q.body ?? q.k ?? 0,
    k = clamp(v === v ? v : 0, 0, 1),
    s = wordSize(),
    // a red plate for each order that was carried out (three at most); while he stands, those that he still wears
    kept = q.plates ?? (alive || typeof orders === 'undefined' ? 0 : min(3, orders.kept)),
    id = [q.kind, q.body === undefined, q.of ? q.left : Math.round(k * 160), s, q.phase, q.heart, kept, alive && q.name].join();
  if (id === tenseWas) return;
  tenseWas = id;
  const c = el.tense,
    d = paper.dpr(),
    W = 430,
    H = alive && q.name ? 88 : 62; // his name stands under his strength: whose line it is
  // the sheet is painted once for each size, by the processor: every hit on a giant changes the line, and the chip has the battle to paint
  if (c.k !== [H, s, d].join()) {
    c.k = [H, s, d].join();
    c.width = W * s * d;
    c.height = H * s * d;
    c.style.width = W * s + 'px';
    c.bg = document.createElement('canvas');
    c.bg.width = c.width;
    c.bg.height = c.height;
    const b = c.bg.getContext('2d', { willReadFrequently: true });
    b.scale(s * d, s * d);
    paper.sheet(b, W, H - 6, { seed: 8, tear: 5, shadow: 0.25 });
  }
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, c.width, c.height);
  g.drawImage(c.bg, 0, 0);
  g.scale(s * d, s * d);
  if (H > 62) {
    g.fillStyle = brush.INK;
    g.textAlign = 'center';
    g.font = `bold ${max(21, (phone.small ? 14.5 : 12.5) / s).toFixed(1)}px ${getComputedStyle(document.body).fontFamily}`;
    g.fillText(q.name, 188, 70);
    g.textAlign = 'start';
  }
  const x0 = 24,
    x1 = 352;
  g.save();
  g.translate(368, 7 + (H - 62) / 2);
  g.scale(0.42, 0.42);
  g.globalAlpha = alive ? 1 : 0.32 + 0.6 * k * k;
  (sketch[q.kind] || sketch.walker)(g);
  g.globalAlpha = 1;
  for (const [x, y] of [[50, 50], [31, 30], [69, 30]].slice(0, kept)) {
    g.fillStyle = '#b3301c';
    g.strokeStyle = brush.INK;
    g.lineWidth = 4;
    g.beginPath();
    for (const [a, b] of [[-14, -13], [14, -13], [14, 6], [0, 18], [-14, 6]]) g.lineTo(x + a, y + b);
    g.closePath();
    g.fill();
    g.stroke();
  }
  if (q.heart) {
    const h = g.createRadialGradient(50, 46, 2, 50, 46, 34);
    h.addColorStop(0, '#ffd25a');
    h.addColorStop(0.45, '#e8542a');
    h.addColorStop(1, '#e8542a00');
    g.fillStyle = h;
    g.fillRect(10, 6, 80, 80);
  }
  g.restore();
  for (let n = 0; n < (q.phases || 0); n++) {
    const done = n < q.phase - 1,
      p = Array.from({ length: 13 }, (_, j) => [x0 + 12 + n * 27 + cos(j / 2) * 9.5, 28 + sin(j / 2) * 9.5, done ? 1.6 : 4 - j * 0.12]);
    brush.stroke(g, p, { col: done ? '#a99c84' : '#c8321e', dry: done ? 0.7 : 0.25, seed: 11 + n });
    if (done) brush.stroke(g, [[x0 + 3 + n * 27, 36, 2], [x0 + 22 + n * 27, 19, 2]], { col: '#6d6455', dry: 0.5, seed: 21 + n }); // prettier-ignore
  }
  if (alive && q.of) {
    // a giant falls by rings: one circle for each, the closed ones are crossed out in pale ink
    for (let n = 0; n < q.of; n++) {
      const done = n >= q.left,
        x = lerp(x0 + 30, x1 - 34, q.of > 1 ? n / (q.of - 1) : 0.5),
        p = [];
      for (let j = 0; j <= 14; j++) {
        const a = -1.9 + (j / 14) * 6;
        p.push([x + cos(a) * 17, 28 + sin(a) * 15.5, done ? 1.6 : 5 - j * 0.16]);
      }
      brush.stroke(g, p, { col: done ? '#a99c84' : '#c8321e', dry: done ? 0.7 : 0.3, seed: 11 + n });
      if (done) brush.stroke(g, [[x - 15, 38, 2], [x, 28, 3], [x + 16, 17, 2]], { col: '#6d6455', dry: 0.5, seed: 21 + n }); // prettier-ignore
    }
    return;
  }
  const xl = x0 + (q.phases ? 12 + q.phases * 27 : 0); // the line begins behind the circles
  brush.stroke(g, [[xl, 29, 2], [(xl + x1) / 2, 27, 2.4], [x1, 29, 2]], { col: '#a99c84', dry: 0.7, seed: 4 });
  // the smaller ones stand on the way; whoever has fallen is crossed out
  for (const [at, kind] of alive ? [] : q.before || []) {
    const x = lerp(x0, x1, at),
      over = k > at;
    g.save();
    g.translate(x - 15, -2);
    g.scale(0.3, 0.3);
    g.globalAlpha = over ? 0.35 : 0.85;
    (sketch[kind] || sketch.walker)(g);
    g.restore();
    if (over) brush.stroke(g, [[x - 11, 25, 2], [x + 11, 5, 2]], { col: '#c8321e', dry: 0.4, seed: 31 }); // prettier-ignore
  }
  if (k > 0.03) {
    const a = alive ? lerp(x1, xl, k) : x0,
      b = alive ? x1 : lerp(x0, x1, k),
      w = alive ? 17 : 8;
    brush.stroke(g, [[a, 29, w * 0.7], [(a + b) / 2, 27.5, w], [b, 29, w * 0.8]], { seed: 6, dry: 0.45 });
  }
}

// ── two numbers, each on a slip of paper with its word: how many he has broken (left), and how many soldiers are on the field just now (right), with
// how long this night has lasted under it
let countWas = '',
  fieldWas = '',
  fieldT = 0,
  clockWas = -1;
on('chipback', () =>
  setTimeout(() => {
    countWas = fieldWas = tenseWas = el.count.k = el.field.k = el.tense.k = '';
    lifeWas = -1;
    drawCount();
    drawField(true);
    drawTense();
  }, 700),
); // see `again` in pages/paper.js
let digitW = 0; // the widest digit: the slip keeps its size while the number changes
// the number ends where the word begins; the paper and the word are painted once for each length of the number
function slipOf(c, t, word) {
  const s = wordSize(),
    d = paper.dpr(),
    size = 44,
    font = max(23, (phone.small ? 14 : 13) / s),
    k = [t.length, s, d, innerWidth].join('|');
  digitW ||= max(...[...'0123456789'].map((q) => brush.width(q, 96))) / 96;
  if (c.k !== k) {
    c.k = k;
    c.at = 20 + max(size * 0.7, t.replace(/\d/g, '').length * size * 0.2 + t.replace(/\D/g, '').length * digitW * size);
    c.bg = document.createElement('canvas');
    const b = c.bg.getContext('2d', { willReadFrequently: true });
    b.font = `${font}px ${getComputedStyle(document.body).fontFamily}`;
    const W = c.at + 13 + b.measureText(word).width + 24;
    c.width = c.bg.width = Math.ceil(W * s * d);
    c.height = c.bg.height = Math.ceil(72 * s * d);
    c.style.width = W * s + 'px';
    b.scale(s * d, s * d);
    paper.sheet(b, W - 4, 66, { seed: 3 + word.length, tear: 6, shadow: 0.25 });
    b.font = `${font}px ${getComputedStyle(document.body).fontFamily}`;
    b.fillStyle = '#4a3f33';
    b.fillText(word, c.at + 13, 46);
    c.box = c.parentNode.getBoundingClientRect();
  }
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, c.width, c.height);
  g.drawImage(c.bg, 0, 0);
  brush.digits(g, t, (c.at - brush.width(t, size)) * s * d, 53 * s * d, Math.round(size * s * d));
}
// how far down the slips reach there, for signs that would lie on them
const slipLow = (x, m) => max(...[el.count.box, el.field.box].map((r) => (r && x + m > r.left && x - m < r.right ? r.bottom : 0)));
function drawCount() {
  const t = fmt(kills),
    id = t + wordSize();
  if (id === countWas) return;
  countWas = id;
  slipOf(el.count, t, 'broken');
}
// everybody who is not broken, also the sleeping ones and those a giant is built of. The dead leave the list only at the next step (soldiers/army.js)
function onField() {
  let n = nA;
  for (let i = dead.indexOf(1); i >= 0 && i < nA; i = dead.indexOf(1, i + 1)) n--;
  return n;
}
function drawField(now) {
  const t = performance.now(),
    sec = floor(run);
  if (!now && t - fieldT < 200) return; // five times a second is enough to see it fall
  fieldT = t;
  if (sec !== clockWas) {
    clockWas = sec;
    el.clock.textContent = clockText(sec);
  }
  const n = fmt(onField()),
    id = n + wordSize();
  if (id === fieldWas) return;
  fieldWas = id;
  slipOf(el.field, n, 'on the field');
}

// ── what one carries: six places at the bottom left, two of each kind, empty ones as outlines. The fuse of the next choice burns towards them.
// Who has just begun sees only what he has: empty places would ask him what belongs there
let ownWas = '';
function own() {
  if (!hasScreen) return;
  if (state === 'title') return void ((el.own.innerHTML = ''), (ownWas = ''));
  const c = carried(),
    list = few.two ? inHand().map((k) => [kindOf(k), k]) : PLACES3.flatMap((kind) => [0, 1].map((i) => [kind, c[kind]?.[i] || null])),
    id = list.map(([, k]) => (k ? k + stepOf(k) : '-')).join() + phone.h,
    was = ownWas.split(',');
  if (id === ownWas && el.own.firstChild) return;
  const size = Math.round(max(24, 56 * (phone.h / 1080)));
  const slot = ([kind, k]) =>
    `<div class="slot ${k ? '' : 'free'}" style="--p:${CARD_KIND[kind].col}" ${k ? `data-key="${k}" aria-label="${UP[k].name}"` : ''}><span class="obj"></span>${strokes(k ? stepOf(k) : 0)}</div>`;
  el.own.innerHTML = few.two
    ? `<div class="kind3">${list.map(slot).join('')}</div>`
    : PLACES3.map((kind) => `<div class="kind3">${list.filter((q) => q[0] === kind).map(slot).join('')}</div>`).join('');
  el.own.querySelectorAll('.slot').forEach((e, i) => {
    const [kind, k] = list[i],
      now = k ? k + stepOf(k) : '-';
    if (k) e.firstChild.append(thingPic(k, size, { master: stepOf(k) === 3 }));
    paper.under(e, { keep: `slot${i}${kind}${k ? '' : '-'}`, seed: i * 5 + 2, tear: 3, shadow: k ? 0.3 : 0, col: k ? '#f6ecd2' : '#eadfc2', more: (g, w, h) => slotFrame(g, w, h, CARD_KIND[kind].col, i) });
    if (k && was[i] !== now && ownWas) e.classList.add('new');
  });
  ownWas = id;
}
function slotFrame(g, w, h, col, seed) {
  const m = 8;
  for (const [a, b, c, d, q] of [[m, m, w - m, m, 0], [w - m, m, w - m, h - m, 1], [w - m, h - m, m, h - m, 2], [m, h - m, m, m, 3]]) brush.stroke(g, [[a, b, 3], [(a + c) / 2, (b + d) / 2 + 0.6, 3.6], [c, d, 2.6]], { col, seed: q + seed * 7, dry: 0.3 });
}
// a thing does something: its place flashes, at most three times a second
const actAt = {};
on('acts', ({ key }) => {
  if (!hasScreen || botOn || state !== 'play') return;
  const t = performance.now();
  if (t - (actAt[key] || 0) < 340) return;
  actAt[key] = t;
  const e = el.own.querySelector(`[data-key="${key}"]`);
  if (!e) return;
  e.classList.remove('act');
  void e.offsetWidth;
  e.classList.add('act');
});
// while something shows itself (weapons/debut.js) its place stands up, so that one sees which of the six it is
on('debut', () => {
  if (!hasScreen || botOn || !solo) return;
  const key = solo.key,
    find = () => el.own.querySelector(`[data-key="${key}"]`);
  own();
  find()?.classList.add('solo');
  setTimeout(() => find()?.classList.remove('solo'), 2100);
});
if (hasScreen) {
  // a twisted rope of powder paper
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 16;
  const g = c.getContext('2d', { willReadFrequently: true }); // else toDataURL waits for the graphics chip, half a second at the very first start
  g.fillStyle = '#2a201a';
  g.fillRect(0, 2, 96, 12);
  g.fillStyle = '#cdb890';
  g.fillRect(0, 4, 96, 8);
  g.strokeStyle = '#5d4a36';
  g.lineWidth = 2.6;
  for (let x = -16; x < 112; x += 12) {
    g.beginPath();
    g.moveTo(x, 13);
    g.quadraticCurveTo(x + 6, 9, x + 10, 3);
    g.stroke();
  }
  el.rope.style.backgroundImage = `url(${c.toDataURL()})`;
}
function drawSpark() {
  const c = el.spark,
    d = paper.dpr();
  if (c.width !== 44 * d) c.width = c.height = 44 * d;
  const g = c.getContext('2d'),
    a0 = R() * TAU;
  g.setTransform(d, 0, 0, d, 22 * d, 22 * d);
  g.clearRect(-22, -22, 44, 44);
  for (let q = 0; q < 2; q++) {
    g.strokeStyle = q ? '#f3c04a' : '#1d1714';
    g.lineWidth = q ? 2.4 : 5;
    g.lineCap = 'round';
    g.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = a0 + (k / 8) * TAU,
        l = k % 2 ? 11 : 17;
      g.moveTo(cos(a) * 4, sin(a) * 4);
      g.lineTo(cos(a) * l, sin(a) * l);
    }
    g.stroke();
  }
  g.fillStyle = '#d2432a';
  g.beginPath();
  g.arc(0, 0, 5.5, 0, 7);
  g.fill();
}

// ── the health of the hero, a red stroke at his feet that gets shorter (the dash has its own sign on the ground, weapons/dash.js)
let lifeWas = -1,
  lifeSeen = 0;
function drawLife(k) {
  const c = el.life,
    d = paper.dpr();
  c.width = 92 * d;
  c.height = 16 * d;
  const g = c.getContext('2d');
  g.scale(d, d);
  // never red: red is what hurts him (docs/DESIGN.md). Warm white on ink; what he loses goes dark
  brush.stroke(g, [[4, 8, 13], [46, 7.5, 14], [88, 8, 12]], { col: '#1a1512', dry: 0, seed: 2 });
  if (k > 0.01) brush.stroke(g, [[8, 8, 7.5], [8 + 38 * k, 7.5, 8.5], [8 + 76 * k, 8, 7]], { col: k < 0.3 ? '#cbbb9c' : '#f7ebd0', dry: k < 0.3 ? 0.35 : 0.05, seed: 3 });
}
function follow() {
  const h = hero;
  for (let k = airs.length; k--; ) {
    const a = airs[k];
    float(a, state === 'pause' || pending ? 0 : 1 / 60);
    if (a.t > a.life) {
      a.e.remove();
      airs.splice(k, 1);
    }
  }
  if (!hasScreen) return;
  meeting.tick(state === 'pause' ? 0 : 1 / 60);
  tellTop.tick();
  document.body.classList.toggle('danger', state === 'play' && (performance.now() < dangerT || meeting.urgent));
  document.body.classList.toggle('reading', orderSign.on || meeting.on || stage.noting || saying() || tellTop.on || !el.help.classList.contains('hide'));
  orderSign.tick(state === 'pause' ? 0 : 1 / 60);
  if (pending || state === 'pause') films.tick();
  el.mark.style.visibility = state === 'play' && h.alive && !pages.at ? '' : 'hidden';
  if (state !== 'play' || !h.alive || pages.at) {
    if (el.me.style.display !== 'none') el.me.style.display = 'none';
    return;
  }
  el.me.style.display = '';
  const [X, Y] = onScreen(h.x, 0, h.z);
  el.me.style.transform = `translate(${(X + (h.jolt > 0 ? (tick & 2 ? 3 : -3) * h.jolt : 0)) | 0}px,${(Y + 18) | 0}px)`; // a stab makes it jump (night/danger.js)
  const k = max(4, Math.round(clamp(h.hp / h.max, 0, 1) * 60)) / 60; // as long as he lives something is left to see
  if (k !== lifeWas) {
    if (k < lifeWas) lifeSeen = clk;
    lifeWas = k;
    drawLife(k);
  }
  el.life.style.opacity = k < 0.98 || clk - lifeSeen < 2 ? 1 : 0.6;
  comfort.follow(X, Y);
  steps.follow(X, Y);
}
let fuseWas = 0;
// close to death the edge of the picture turns red and beats with his heart
const edge = document.createElement('i');
edge.id = 'edge';
if (hasScreen) $('#hud').prepend(edge);
let edgeWas = 0;
function drawEdge() {
  const v = Math.round(fight.weak * (0.7 + 0.3 * heartBeat(drawT)) * 25) / 25;
  if (v === edgeWas) return;
  edgeWas = v;
  edge.style.opacity = v;
}
function hud() {
  if (!hasScreen || state !== 'play' || pages.at || yardOn) return;
  drawCount();
  drawField();
  drawTense();
  const f = toNext();
  if (f < fuseWas) el.fuse.classList.add('still');
  fuseWas = f;
  el.fuse.style.setProperty('--f', f);
  // an upgrade waits for E (weapons/upgrades.js)
  if (waits() !== el.fuse.classList.contains('ready')) {
    el.fuse.classList.toggle('ready', waits());
    askSign();
    if (waits()) snd.play('chime', { v: 0.6 });
  }
  // in the worst moment nothing stands beside him; the sign at the rope stays
  if (waits()) show(askMe, !(fight.weak > 0.3));
  drawEdge();
  void el.fuse.offsetWidth;
  el.fuse.classList.remove('still');
  if (!opt('few') || fr % 18 === 0) drawSpark();
  steps.tick();
}

// an upgrade waits: the bubble at the fuse, and a small one that goes along beside the hero. The key and the word; whoever has opened a few needs only the key
const askMe = document.createElement('p');
function askSign() {
  $('#ask').innerHTML = hands.last === 'touch' ? '' : hands.sign('choose');
  // on a phone it is no button (one fights with the thumbs there), so it does not look like one: only the gift
  askMe.innerHTML = hands.last === 'touch' ? $('#gift').outerHTML.replace('id="gift"', '') : hands.sign('choose') + (save.get('seen.choices', 0) < 4 ? '&ensp;Upgrade' : '');
  show(askMe, waits() && !(fight.weak > 0.3));
}
if (hasScreen) {
  askMe.id = 'askme';
  askMe.className = 'hide';
  el.me.append(askMe);
  on('hands', askSign);
  $('#ask').tabIndex = -1;
  $('#ask').addEventListener('pointerdown', (e) => (e.preventDefault(), askChoice()));
}

// ───────── a night begins and ends
// Before the page after a night: other parts may show something first (the sky show, the painting).
//   endShow.push((result, next) => { …; return { skip() {} } })   call next() once when it is over; skip() is called when the player wants to go on
const endShow = [];
let endNow = null; // what is being shown: { skip }
function begin(dive) {
  emit('chosenight', night);
  setPlace(places[night.id] ? night.id : 'pit');
  auto = false;
  state = 'play';
  endNow = null;
  reset(false);
  if (dive === true) {
    // out of the scroll, down into the painting
    cam.D = 170;
    cam.p = 1.35;
  } else cam.D = 74;
  cam.x = hero.x;
  cam.z = hero.z;
  pending = false;
  for (const a of airs.splice(0)) a.e.remove();
  show($('#air'), true);
  show(el.pick, false);
  // it fades when the night begins right from it; behind the map it has nothing to show any more
  $('#title').style.display = dive === true ? 'none' : '';
  show($('#title'), false);
  show($('#hud'), true);
  el.shout.innerHTML = '';
  countWas = fieldWas = tenseWas = '';
  clockWas = -1;
  lifeWas = -1;
  if (dive === true) pages.root.classList.add('dive');
  pages.close();
  snd.start();
  emit('begin');
  // where we are, in two lines; not on the very first night, that one belongs to the first steps
  if (save.get('sum.nights', 0) > 1) timeouts.push({ t: 0.9, f: () => dir.clock < 5 && say(dir.night.name, dir.night.line) });
  snd.gong(0.8);
  own();
}
let result = null;
function finish(won, left) {
  result = {
    won,
    left,
    id: night.id,
    face: night.face,
    kind: night.kind,
    maker: night.maker,
    vows: [...night.vows],
    kills,
    time: run,
    blow: max(topBlow, blow),
    level,
    lv: { ...lv },
    ring: facts.ring, // the biggest: { poly, kills }
    rings: facts.rings,
    best: facts.close(won), // what was a record: { kills, ring, time, long, fast }
    powder: { sum: 0, parts: [] }, // shop.earned, set below
    broken: typeof brokenBy === 'function' ? brokenBy().slice(0, 7) : [], // [key, how many], most first
    fresh: book.fresh(), // goals reached in this night
    place: book.opened(),
    orders: [...orderSign.list], // [{ id, stopped }]
    end: won || left ? null : lastHits.of(), // pages/end.js
  };
  emit('end', won);
  result.powder = shop.earned || result.powder;
  show($('#hud'), false);
  steps.clear();
  // who leaves after a few seconds has nothing to be shown
  const list = left && run < 20 ? [] : [...endShow],
    my = result;
  (function next() {
    if (result !== my || state === 'play') return;
    endNow = null;
    const f = list.shift();
    if (!f) return hasScreen && pages.open('after', result, 420);
    let done = false;
    const now = f(result, () => done || ((done = true), next())) || {};
    if (!done) endNow = now; // it may be over already, and the next one is on
  })();
}
