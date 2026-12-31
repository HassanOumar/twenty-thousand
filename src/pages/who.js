// ───────── how to play: the game in six pictures, then every sign and every kind of soldier, each with a few words and a small moving picture. docs/READING.md
//   WHO[id] = [what one sees, one short sentence or two]: what it does and what to do      SIGHTS[id](g, t) paints it on a sheet of 150 × 100, t from 0 to 4 s
// Read by the first meeting (pages/meet.js) and by the page. The ids are those of the event `meet` (night/meet.js); `line` comes with the first ring.
const WHO = {
  // the game itself, one after the other
  draw: ['1. Draw rings', 'Run round soldiers, back to your own line. The ring explodes.'],
  hits: ['2. Strike', '{strike}. Every third strike is strong and sets off your weapons.'],
  out: ['3. Get off the red', 'Red ground shows where you will be hit.'],
  jade: ['4. Pick up jade', 'Broken soldiers drop it. Enough of it, and an upgrade waits for you.'],
  win: ['5. Beat the giant', 'Break soldiers until the giant comes. Bring it down to win.'],
  powder: ['6. Spend gunpowder', 'Every night pays some, won or lost. It buys upgrades you keep.'],
  // signs on the ground: gold is mine, red means get out, ink arrows show where they run
  line: ['Your gold line', 'Cross it, and the ring explodes.'],
  circle: ['Dashed gold circle', 'Draw a ring round it.'],
  dash: ['Ring at your feet', 'When it is full, you can dash. {dash}.'],
  flag: ['Flag', 'It fills with red. When it is full, the block attacks.'],
  red: ['Red circle', 'Something will hit here. Get out.'],
  lane: ['Red path', 'Soldiers will charge along it. Step aside.'],
  arrows: ['Big arrows', 'Soldiers will run this way.'],
  wet: ['Wet ground', 'Your line breaks here.'],
  shrine: ['Shrine', 'Draw a ring round it to heal.'],
  // how to fight
  strike: ['Strikes', 'Every third strike is the strong one.'],
  ember: ['Sparks', 'Strikes give you sparks. Three make your next ring bigger.'],
  through: ['Perfect dash', 'Dash through a hit at the last moment. You get three sparks.'],
  arms: ['Weapons', 'They fire with every ring and every third strike.'],
  order: ['Orders', 'A round mark shows what to break. Do it before the red ring closes.'],
  captain: ['Captain', 'He strikes three times and gets tired. Then strike him.'],
  heart: ['Heart of a giant', 'When it glows, run in and strike it.'],
  giant: ['Giant', 'Draw rings round its feet until it falls.'],
  // mistakes: what one does wrong, what it costs or what to do instead
  hat: ['Losing your hat', 'Hits hurt more without it. Run over it to get it back.'],
  back: ['Striking inside a crowd', 'The ones behind you stab you. Strike from the edge.'],
  bounce: ['Dashing into a block', 'You bounce off and get hurt. Draw round it instead.'],
  trip: ['Dashing twice in a row', 'You stumble. Wait a moment between two dashes.'],
  dud: ['A big ring round nobody', 'You cannot draw for a moment.'],
  linefire: ['Your line is on fire', 'The fire runs to you. Close the ring, or strike.'],
  // soldiers: what one sees, what it means
  asleep: ['Pale soldiers', 'They are asleep. Draw round them before they wake up.'],
  waking: ['Soldiers turning dark', 'They are waking up. Close your ring quickly.'],
  loose: ['Running soldiers', 'They chase you. Let them bunch up, then draw round them.'],
  march: ['A block that walks', 'It comes closer and stops near you.'],
  kneel: ['Kneeling soldiers', 'They wait and cannot hurt you. Draw round them.'],
  wall: ['Blocks side by side', 'Stand in the gap between the red paths.'],
  room: ['Soldiers stepping back', 'They make room for a giant. Get ready.'],
  // kinds
  lantern: ['Lantern carriers', 'They throw fire. It lands in the red circle.'],
  guard: ['Guards', 'Strikes do not hurt them. Draw round them.'],
  shield: ['Shields', 'Strikes bounce off. Draw round them.'],
  archer: ['Archers', 'Their arrows land in the red circle.'],
  sweeper: ['Sweepers', 'They sweep your line away.'],
  water: ['Water carriers', 'They wet the ground, and your line breaks there.'],
  drummer: ['Drummer', 'His drum makes the others faster.'],
  rider: ['Riders', 'They ride along the red path and cut your line.'],
  jar: ['Jar carriers', 'They explode. Break them near other soldiers.'],
  standard: ['Flag carrier', 'Break him, and his block stands still.'],
  // how many of them move together
  stream: ['Long row', 'Draw round it while it runs past.'],
  wedge: ['Triangle', 'It runs straight at you. Step aside.'],
  jaws: ['Two rows', 'They close like a mouth. Run out.'],
  noose: ['Circle round you', 'It gets smaller. Run out through the gap.'],
  mill: ['Turning cross', 'Draw round the middle of it.'],
  spiral: ['Spiral', 'It comes closer to you. Draw round it.'],
  gate: ['Open lane', 'A rider comes through it. Do not stand there.'],
  // what is special in a place
  pool: ['Water', 'A ring that touches it hits everybody in the water.'],
  bolt: ['Lightning', 'It strikes the tallest. With three sparks that is you.'],
  fog: ['Fog', 'The more sparks you have, the further you see.'],
  lamp: ['Stone lamp', 'Strike it to light it. Its light clears the fog.'],
  crackers: ['Row of firecrackers', 'A ring that touches it sets it off.'],
  melt: ['Stream', 'A ring that touches it sends a flood down.'],
  flood: ['Flood', 'It carries you away. Get out of the red.'],
  plates: ['Ice', 'Your ring breaks it, and they fall in.'],
  icetide: ['Red ice', 'The sea breaks through here. Lead a giant onto it.'],
  silver: ['Silver river', 'A ring that touches it runs along it.'],
  swell: ['Red river', 'It is about to rise. Get off it.'],
  moon: ['Moonlight', 'Lead a giant into it, and it falls to its knee.'],
};
// held upright three names stand in one row
const brief = (name) => (phone.up && { 'Signs on the ground': 'Signs', 'Common mistakes': 'Mistakes', 'How they attack': 'Attacks' }[name]) || name;
const WHO_PAGES = [
  ['How to play', ['draw', 'hits', 'out', 'jade', 'win', 'powder']],
  ['Signs on the ground', ['line', 'circle', 'dash', 'flag', 'red', 'lane', 'arrows', 'wet', 'shrine']],
  ['Fighting', ['strike', 'ember', 'through', 'arms', 'order', 'captain', 'heart', 'giant']],
  ['Common mistakes', ['hat', 'back', 'bounce', 'trip', 'dud', 'linefire']],
  ['Soldiers', ['asleep', 'waking', 'loose', 'march', 'kneel', 'wall', 'room']],
  ['Special soldiers', ['sweeper', 'lantern', 'shield', 'archer', 'water', 'drummer', 'rider', 'jar', 'guard', 'standard']],
  ['How they attack', ['stream', 'wedge', 'jaws', 'noose', 'mill', 'spiral', 'gate']],
  // two leaves: with more than ten on one a phone has no room for the pictures
  ['Rain, fog, fireworks', ['pool', 'bolt', 'fog', 'lamp', 'crackers']],
  ['Snow, ice, moon', ['melt', 'flood', 'plates', 'icetide', 'silver', 'swell', 'moon']],
];
// the first five leaves are for looking things up and open with the first nights; kinds and formations open when they were met
// {strike} and {dash} in a sentence: how one does it with what one holds
const keyed = (text) =>
  text.replace(/\{(strike|dash)\}/g, (_, a) =>
    hands.last === 'touch' ? (a === 'dash' ? 'Tap the round button' : 'Tap on the right') : hands.last === 'mouse' ? (a === 'dash' ? 'Right click' : 'Click') : `Press ${hands.sign(a)}`,
  );
// from which night on a leaf is there: a beginner finds two, not nine
const WHO_FROM = [0, 0, 1, 3, 2];
const hasMet = (id) => WHO_PAGES.slice(0, 5).some((p, k) => p[1].includes(id) && save.get('sum.nights', 0) >= WHO_FROM[k]) || !!save.get('foes.met.' + id, 0);

// ── the small moving pictures
const SIGHT_T = 4,
  SIGHT_SHORT = { strike: 2.9, hits: 2.9, ember: 3.1, arms: 3.2 }; // they begin anew as soon as the ground is empty
const SIGHTS = (() => {
  const CLAY = '#9a5230',
    SKIN = '#c98d5f',
    PALE = '#d2bd99',
    GOLD = '#d99a1c',
    RED = '#cf3a22';
  // a soldier, his feet at x, y. o: s size · run phase of the step · pale asleep · kneel · lean · spear false or 1 (lowered) · col
  function man(g, x, y, o = {}) {
    const s = o.s || 1,
      leg = o.run === undefined ? 0 : sin(o.run) * 2.4,
      up = o.run === undefined ? 0 : -abs(cos(o.run)) * 1.2,
      k = o.kneel ? 3 : 0,
      line = o.pale ? '#ab9470' : INK,
      a = o.a ?? 1;
    g.save();
    g.translate(x, y);
    g.scale(o.flip ? -s : s, s);
    g.rotate(o.lean || 0);
    if (!k) for (const q of [-1, 1]) stroke(g, [[q * 1.6, -4.5], [q * 1.8 + q * leg, 0]], 2.1, line, a);
    const y0 = up + k,
      robe = [[-2.7, -11 + y0], [2.7, -11 + y0], [4.3, -3 + y0 * 0.6 + k * 0.3], [-4.3, -3 + y0 * 0.6 + k * 0.3]];
    poly(g, robe, o.pale ? PALE : o.col || CLAY, a);
    stroke(g, [...robe, robe[0]], 0.9, line, a);
    if (!o.pale && !o.hero) stroke(g, [[-3.4, -6.4 + y0], [3.4, -6.4 + y0]], 1, INK, a * 0.6);
    const nod = o.pale || o.nod ? 1.5 : 0;
    if (o.spear === undefined && !o.pale && !o.hero) stroke(g, [[4.6, -1 + y0], [4.6, -19 + y0]], 1.1, INK, a);
    if (o.spear === 1) stroke(g, [[-1, -7 + y0], [14, -8 + y0]], 1.1, INK, a);
    disc(g, nod * 0.5, -13.4 + y0 + nod, 2.7, line, a);
    disc(g, nod * 0.5, -13.4 + y0 + nod, 2, o.pale ? PALE : SKIN, a);
    if (o.bare) disc(g, 0, -17 + y0, 1.5, INK, a);
    else if (o.hero) {
      poly(g, [[-6, -14 + y0], [0, -20 + y0], [6, -14 + y0]], '#d8a83c', a);
      stroke(g, [[-6, -14 + y0], [0, -20 + y0], [6, -14 + y0], [-6, -14 + y0]], 1, INK, a);
    } else disc(g, nod * 0.5, -16.4 + y0 + nod, 1.2, line, a);
    g.restore();
  }
  const hero = (g, x, y, t, o = {}) => man(g, x, y, { hero: 1, col: RED, run: t === undefined ? undefined : t * 11, ...o });
  // back to front, so that nobody stands on somebody else's head
  const all = (g, l, f) => [...l].sort((a, b) => a[1] - b[1]).forEach((p, i) => f(p, i));
  const rows = (x, y, nx, ny, dx = 9, dy = 9) => Array.from({ length: nx * ny }, (_, i) => [x + ((i % nx) - (nx - 1) / 2) * dx, y + (((i / nx) | 0) - (ny - 1) / 2) * dy, i % nx, (i / nx) | 0]);
  const powder = (g, p, a = 1) => (stroke(g, p, 3.6, INK, a * 0.35), stroke(g, p, 2.4, GOLD, a));
  const oval = (x, y, r, k = 0.62, n = 40, from = 0, part = 1) => Array.from({ length: n + 1 }, (_, i) => [x + cos(from + (i / n) * TAU * part) * r, y + sin(from + (i / n) * TAU * part) * r * k]);
  // a bang on the ground: a flash and splinters
  function bang(g, x, y, r, q, col = RED) {
    if (q <= 0 || q >= 1) return;
    poly(g, oval(x, y, r * (0.5 + 0.6 * q)), col, 0.7 * (1 - q));
    for (let k = 0; k < 11; k++) {
      const b = k * 0.571 + 0.2;
      stroke(g, [[x + cos(b) * r * q, y + sin(b) * r * q * 0.7 - 6 * q], [x + cos(b) * r * (0.4 + q), y + sin(b) * r * (0.4 + q) * 0.7 - 9 * q]], 3 * (1 - q), k % 2 ? col : GOLD);
    }
  }
  // water that runs across the sheet at height y, w to each side
  function band(g, y, w, col, from = 0, to = 150) {
    const l = [],
      end = min(150, to);
    for (let x = from; x <= end; x += 6) l.push([x, y - w + sin(x * 0.09) * 3]);
    for (let x = end; x >= from; x -= 6) l.push([x, y + w + sin(x * 0.09 + 0.4) * 3]);
    if (l.length < 6) return;
    poly(g, l, col, 0.95);
    for (let k = -1; k < 2; k++) stroke(g, l.slice(0, (l.length / 2) | 0).map(([x], i) => [x, y + k * w * 0.5 + sin(x * 0.09) * 3 + (i % 2)]), 1, '#f4f7f3', 0.6);
    stroke(g, l.slice(0, (l.length / 2) | 0), 1.3, INK, 0.5);
    stroke(g, l.slice(((l.length + 1) / 2) | 0), 1.3, INK, 0.5);
  }
  // red ground: fills from the edge to the middle; q = 1 is the blow
  function redPlace(g, x, y, r, q) {
    g.save();
    g.fillStyle = RED;
    g.globalAlpha = 0.45;
    g.beginPath();
    g.ellipse(x, y, r, r * 0.62, 0, 0, TAU);
    const i = max(0.01, 1 - q) * r;
    g.ellipse(x, y, i, i * 0.62, 0, 0, TAU);
    g.fill('evenodd');
    g.restore();
    stroke(g, oval(x, y, r), 2, RED);
  }
  function redLane(g, x0, x1, y, h, q) {
    poly(g, [[x0, y - h], [x1, y - h], [x1, y + h], [x0, y + h]], RED, 0.14);
    poly(g, [[x0, y - h], [lerp(x0, x1, q), y - h], [lerp(x0, x1, q), y + h], [x0, y + h]], RED, 0.4);
    for (const s of [-1, 1]) stroke(g, [[x0, y + s * h], [x1, y + s * h]], 1.8, RED);
  }
  function arrows(g, x0, x1, y, t, col = INK, h = 9) {
    const n = Math.round(abs(x1 - x0) / 16),
      d = Math.sign(x1 - x0);
    for (let k = 0; k < n; k++) {
      const u = (k + ((t * 1.3) % 1)) / n,
        x = lerp(x0, x1, u);
      stroke(g, [[x - d * 5, y - h], [x + d * 3, y], [x - d * 5, y + h]], 3, col, 0.6 * sin(u * PI));
    }
  }
  function dashed(g, x, y, r, t) {
    g.save();
    g.setLineDash([7, 5]);
    g.lineDashOffset = -t * 16;
    stroke(g, oval(x, y, r), 5, INK, 0.3);
    stroke(g, oval(x, y, r), 3.2, GOLD);
    g.restore();
  }
  // a flag in the middle of a block; it fills with red from the bottom
  function banner(g, x, y, q, t, s = 1) {
    const w = 13 * s,
      h = 13 * s,
      top = y - 36 * s,
      wave = (u) => sin(t * 5 + u * 4) * 1.2 * u * s,
      shape = (a, b) => [0, 0.5, 1].map((u) => [x + u * w, top + a * h + wave(u)]).concat([1, 0.5, 0].map((u) => [x + u * w, top + b * h + wave(u)]));
    stroke(g, [[x, y], [x, top - 2 * s]], 1.8 * s, INK);
    poly(g, shape(0, 1), '#f3e8cc');
    if (q > 0) poly(g, shape(1 - q, 1), RED);
    stroke(g, [...shape(0, 1), shape(0, 1)[0]], 1.3 * s, INK);
  }
  const drops = (g, x, y, r, t, a = 1) => {
    poly(g, oval(x, y, r), '#38586b', 0.55 * a);
    for (let k = 0; k < 2; k++) {
      const q = (t * 0.7 + k * 0.5) % 1;
      stroke(g, oval(x, y, r * q * 0.9), 1.2, '#dfeaea', (1 - q) * a);
    }
  };
  // goes once round and closes: powder behind the hero, then the blow. Says how far the blow is (0 = not yet)
  function ringRound(g, x, y, r, t, from, dur, back, pig = RED) {
    const q = clamp((t - from) / dur, 0, 1),
      at = from + dur;
    if (t < at && q > 0) powder(g, oval(x, y, r, 0.62, 40, 2.4, q * 1.04));
    back((t - at) / 0.5);
    bang(g, x, y, r, (t - at) / 0.5, pig);
    const a = 2.4 + q * TAU * 1.04,
      o = t > at ? 1 + min(1, (t - at) * 1.4) * 0.35 : 1;
    hero(g, x + cos(a) * r * o, y + sin(a) * r * 0.62 * o, q > 0 && t < at + 0.6 ? t : undefined);
  }
  // a soldier until he breaks: b = how far the blow is
  const till = (g, p, b, o) => (b <= 0 ? man(g, p[0], p[1], o) : b < 1 && [0, 1, 2].forEach((k) => disc(g, p[0] + cos(k * 2 + p[0]) * b * 12, p[1] - 6 + sin(k * 2 + p[0]) * b * 8 - b * 6, 2.2 * (1 - b), CLAY)));
  const giantBy = (g, x, y, s, kind = 'walker') => {
    giantBy.pic ||= (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 300;
      const q = c.getContext('2d');
      q.scale(3, 3);
      sketch[kind](q);
      return c;
    })();
    g.drawImage(giantBy.pic, x - s / 2, y - s, s, s);
  };

  // the blow of the great brush: an arc in front of him (d = 1 to the right), q = 0 to 1
  function swish(g, x, y, r, q, d = 1, col = INK) {
    if (q <= 0 || q >= 1) return;
    const e = min(1, q * 2.4),
      p = Array.from({ length: 13 }, (_, i) => {
        const a = lerp(-1.1, lerp(-1.1, 1, e), i / 12);
        return [x + d * cos(a) * r, y - 6 + sin(a) * r * 0.7];
      });
    stroke(g, p, 7 * (1 - q) + 1, col, 1 - q * 0.6);
    stroke(g, p.slice(4), 3 * (1 - q), RED, 1 - q);
  }
  // sparks round his feet
  const sparks = (g, x, y, n, t) => {
    for (let k = 0; k < n; k++) {
      const a = t * 2.2 + k * 2.1;
      disc(g, x + cos(a) * 12, y - 5 + sin(a) * 7, 3.4, GOLD, 0.45);
      disc(g, x + cos(a) * 12, y - 5 + sin(a) * 7, 2, '#ff7a2c');
    }
  };
  // thrown by a blow at x0: he flies away and lies there
  const thrown = (g, p, q, far) => {
    const u = min(1, q * 1.7);
    man(g, p[0] + far * u, p[1] - sin(u * PI) * far * 0.45, { lean: u * 1.5, a: clamp(2.6 - q * 2, 0, 1) });
  };
  function captainAt(g, x, y, o = {}) {
    man(g, x, y, { s: 1.75, col: '#2b2421', spear: false, flip: 1, ...o });
    if (o.lean > 1) return;
    stroke(g, [[x - 7, y - 32], [x, y - 40], [x + 7, y - 32]], 2.4, GOLD);
    stroke(g, [[x - 6, y - 12], [x + 6, y - 12]], 2, GOLD);
  }

  return {
    // jade flies to him and fills the rope below; at its end lies a card
    jade(g, t) {
      const full = clamp((t - 0.7) / 1.9, 0, 1);
      for (let k = 0; k < 9; k++) {
        const a = k * 2.4 + 0.4,
          q = clamp((t - 0.5 - k * 0.17) / 0.55, 0, 1) ** 2,
          x = lerp(75 + cos(a) * (30 + (k % 3) * 13), 75, q),
          y = lerp(50 + sin(a) * (15 + (k % 3) * 5), 48, q);
        if (q < 1) (poly(g, [[x, y - 5], [x + 3.6, y], [x, y + 5], [x - 3.6, y]], '#2f9e74'), stroke(g, [[x, y - 5], [x + 3.6, y], [x, y + 5], [x - 3.6, y], [x, y - 5]], 1, INK));
      }
      hero(g, 75, 58);
      stroke(g, [[34, 90], [126, 90]], 4.4, '#cdbf9f');
      stroke(g, [[34, 90], [34 + 92 * full, 90]], 4.4, '#2f9e74');
      const up = clamp((t - 2.6) / 0.3, 0, 1) * 9;
      poly(g, [[118, 77 - up], [134, 77 - up], [134, 99 - up], [118, 99 - up]], up ? '#f0b93a' : '#f3e6c4');
      stroke(g, [[118, 77 - up], [134, 77 - up], [134, 99 - up], [118, 99 - up], [118, 77 - up]], 1.8, INK);
      stroke(g, [[122.5, 84.5 - up], [126, 81.5 - up], [129.5, 84.5 - up], [126, 88.5 - up], [126, 91 - up]], 2, RED);
      disc(g, 126, 95 - up, 1.3, RED);
    },
    // a keg of it, and what the workshop makes of it
    powder(g, t) {
      const put = (k, x, y, w) => g.drawImage((put[k] ||= thingPic(k, 90)), x - w / 2, y - w / 2, w, w);
      put('keg', 40, 60, 44);
      const q = clamp((t - 0.4) / 0.6, 0, 1);
      if (q) (stroke(g, [[66, 60], [66 + 20 * q, 60]], 3.4, INK), q === 1 && stroke(g, [[80, 53], [88, 60], [80, 67]], 3.4, INK));
      if (t > 1) put('jar-ring', 112, 60 - 6 * max(0, 1 - (t - 1) * 4), 40);
    },
    // ── the fight
    strike(g, t) {
      const at = [0.5, 1.15, 1.9];
      all(g, rows(108, 64, 3, 3, 10, 12), (p) => {
        const mine = at[p[2]];
        if (t < mine + 0.12) man(g, p[0] - 14, p[1]);
        else thrown(g, [p[0] - 14, p[1]], (t - mine - 0.12) / 0.9, p[2] === 2 ? 46 : 14);
      });
      at.forEach((s, k) => swish(g, 60 + k * 8, 66, k === 2 ? 42 : 28, (t - s) / 0.4));
      const n = at.filter((s) => t > s).length;
      hero(g, 56 + n * 8, 67, undefined, { lean: at.some((s) => t > s && t < s + 0.22) ? 0.35 : 0 });
    },
    ember(g, t) {
      const n = [0.4, 0.8, 1.2].filter((s) => t > s).length;
      ringRound(g, 75, 60, 22, t, 1.5, 1.1, (b) => {
        all(g, rows(75, 62, 7, 5, 18, 15).filter((p) => hypot(p[0] - 75, (p[1] - 62) * 1.5) < 54 && hypot(p[0] - 75, p[1] - 62) > 6), (p) => till(g, p, b));
        if (b > 0) bang(g, 75, 60, 56, b, GOLD);
      });
      if (t < 1.5) sparks(g, 75 + cos(2.4) * 22, 60 + sin(2.4) * 14, n, t);
      else if (t < 2.6) {
        const a = 2.4 + ((t - 1.5) / 1.1) * TAU * 1.04;
        sparks(g, 75 + cos(a) * 22, 60 + sin(a) * 14, 3, t);
      }
    },
    through(g, t) {
      const run = clamp((t - 0.7) / 1.5, 0, 1),
        go = clamp((t - 1.25) / 0.3, 0, 1),
        x = lerp(104, 34, go);
      if (run < 1) redLane(g, 0, 150, 62, 14, clamp(t / 1.2, 0, 1));
      all(g, rows(4, 60, 2, 3, 10, 9), (p) => man(g, p[0] + run * 170, p[1] + 5, { run: run ? t * 14 + p[3] : undefined, spear: 1 }));
      if (go > 0 && t < 1.9) stroke(g, [[104, 60], [x, 60]], 7, GOLD, 1.9 - t);
      if (t > 1.55) sparks(g, x, 65, 3, t);
      hero(g, x, 65, go > 0 && go < 1 ? t : undefined, { flip: 1, lean: go > 0 && go < 1 ? 0.35 : 0 });
    },
    hat(g, t) {
      const off = clamp((t - 0.6) / 0.6, 0, 1),
        run = clamp((t - 1.7) / 0.9, 0, 1),
        x = off < 1 ? 50 + sin(off * PI) * 3 : lerp(50, 112, run),
        hx = lerp(50, 112, off),
        on = run >= 1;
      captainAt(g, 24, 70, { flip: 0, lean: t > 0.45 && t < 0.8 ? 0.3 : 0 });
      swish(g, 28, 60, 26, (t - 0.45) / 0.45);
      hero(g, x, 68, run > 0 && run < 1 ? t : undefined, { bare: off > 0 && !on });
      if (off > 0 && !on) {
        const y = lerp(54, 72, off) - sin(off * PI) * 34;
        if (off >= 1) dashed(g, hx, 72, 13, t);
        poly(g, [[hx - 8, y], [hx, y - 8], [hx + 8, y]], '#d8a83c');
        stroke(g, [[hx - 8, y], [hx, y - 8], [hx + 8, y], [hx - 8, y]], 1.3, INK);
      }
      bang(g, 112, 66, 20, (t - 2.6) / 0.5, GOLD);
    },
    order(g, t) {
      const at = [1.3, 1.8, 2.3],
        n = at.filter((s) => t > s).length,
        x = lerp(14, 78, clamp((t - 0.3) / 0.9, 0, 1));
      // the drum on its frame; it breaks at the third blow
      if (n < 3) {
        const w = at.some((s) => t > s && t < s + 0.15) ? 2 : 0;
        for (const q of [-1, 1]) stroke(g, [[108 + q * 15, 84], [108 + q * 11, 38]], 3, '#7a5230');
        poly(g, oval(108 + w, 56, 17, 0.95), RED);
        stroke(g, oval(108 + w, 56, 17, 0.95), 3, INK);
        poly(g, oval(108 + w, 56, 11, 0.95), '#f3e8cc');
        for (let k = 0; k < n; k++) stroke(g, [[100 + k * 7, 48], [104 + k * 5, 56], [99 + k * 7, 64]], 1.6, INK);
      }
      bang(g, 108, 58, 30, (t - 2.3) / 0.6);
      at.forEach((s) => swish(g, 80, 66, 26, (t - s) / 0.35));
      hero(g, x, 76, x < 78 ? t : undefined);
      // the mark over it, and the ring that closes
      if (n >= 3) return;
      const k = 0.35 + 0.5 * clamp(t / 2.3, 0, 1);
      poly(g, [[101, 27], [115, 27], [108, 37]], INK);
      disc(g, 108, 17, 13, INK);
      disc(g, 108, 17, 9.5, '#f6ecd2');
      disc(g, 108, 17, 5, RED);
      stroke(g, Array.from({ length: 21 }, (_, q) => [108 + sin((q / 20) * k * TAU) * 11.4, 17 - cos((q / 20) * k * TAU) * 11.4]), 3.4, RED);
    },
    captain(g, t) {
      const at = [0.4, 0.8, 1.7],
        fall = clamp((t - 2.75) / 0.5, 0, 1),
        back = clamp((t - 0.2) / 0.25, 0, 1),
        away = clamp((t - 1.5) / 0.25, 0, 1),
        x = lerp(lerp(66, 56, back), 40, away) + clamp((t - 2.15) / 0.3, 0, 1) * 34;
      if (t > 1 && t < 1.8) redPlace(g, 70, 72, 20, clamp((t - 1) / 0.7, 0, 1));
      captainAt(g, 104 - (t > 0.4 ? 6 : 0), 78, { lean: fall ? fall * 1.5 : t > 2 ? -0.12 + sin(t * 9) * 0.05 : at.some((s) => t > s && t < s + 0.2) ? 0.3 : 0 });
      at.forEach((s, k) => swish(g, 94, 66, k === 2 ? 36 : 26, (t - s) / 0.35, -1, RED));
      if (t > 1.95 && t < 2.75) for (let k = 0; k < 3; k++) disc(g, 98 + cos(t * 6 + k * 2.1) * 11, 33 + sin(t * 6 + k * 2.1) * 4, 1.8, GOLD);
      swish(g, 76, 66, 28, (t - 2.5) / 0.4);
      hero(g, x, 76, (t > 1.5 && t < 1.75) || (t > 2.15 && t < 2.45) ? t : undefined);
    },
    heart(g, t) {
      const kneel = clamp((t - 0.2) / 0.5, 0, 1),
        x = lerp(20, 70, clamp((t - 1) / 0.9, 0, 1)),
        hit = clamp((t - 2.1) / 0.6, 0, 1);
      giantBy(g, 102, 84 + kneel * 8, 84);
      if (kneel >= 1 && hit < 0.4) {
        const p = 1 + 0.14 * sin(t * 12);
        disc(g, 102, 52, 15 * p, GOLD, 0.35);
        disc(g, 102, 52, 9 * p, '#ff6a24');
        disc(g, 102, 52, 4.5 * p, '#fff0b8');
      }
      swish(g, 72, 66, 32, (t - 2) / 0.4);
      bang(g, 102, 52, 36, hit);
      hero(g, x, 82, x > 20 && x < 70 ? t : undefined);
    },
    arms(g, t) {
      const at = [0.4, 0.95, 1.5];
      all(g, rows(118, 58, 3, 4, 10, 11), (p) => (t < 2.25 ? man(g, p[0], p[1]) : thrown(g, p, (t - 2.25) / 0.9, 20)));
      at.forEach((s, k) => swish(g, 38 + k * 3, 66, k === 2 ? 38 : 24, (t - s) / 0.4));
      const f = clamp((t - 1.6) / 0.65, 0, 1);
      if (f > 0 && f < 1)
        for (const [d, y] of [[-1, 50], [1, 62]]) {
          const q = (k) => [lerp(40, 116, k), lerp(58, y, k) - sin(k * PI) * (22 + d * 8)];
          stroke(g, [q(max(0, f - 0.22)), q(f)], 5, GOLD, 0.8);
          disc(g, ...q(f), 5, RED, 1);
        }
      bang(g, 117, 56, 34, (t - 2.25) / 0.5, GOLD);
      hero(g, 36, 67, undefined, { lean: at.some((s) => t > s && t < s + 0.22) ? 0.35 : 0 });
    },
    back(g, t) {
      const low = t > 0.9 && t < 2.6;
      all(g, rows(112, 64, 3, 3, 11, 12), (p) => (t < 0.62 || p[2] ? man(g, p[0], p[1], { spear: 1, flip: 1 }) : thrown(g, p, (t - 0.62) / 0.9, 14)));
      const push = clamp((t - 1.45) / 0.15, 0, 1) - clamp((t - 1.9) / 0.4, 0, 1);
      all(g, rows(36, 64, 3, 3, 11, 12), (p) => man(g, p[0] + push * 12, p[1], low ? { spear: 1 } : {}));
      swish(g, 78, 66, 28, (t - 0.5) / 0.4);
      bang(g, 66, 58, 15, (t - 1.55) / 0.45);
      hero(g, 76 + push * 5, 67, undefined, { lean: t > 0.5 && t < 0.72 ? 0.35 : push > 0 ? 0.5 * push : 0 });
    },
    bounce(g, t) {
      const go = clamp((t - 0.8) / 0.25, 0, 1),
        back = clamp((t - 1.05) / 0.45, 0, 1),
        x = back ? lerp(78, 36, 1 - (1 - back) ** 2) : lerp(24, 78, go);
      all(g, rows(108, 64, 4, 4, 9, 9), (p) => man(g, p[0] + (back > 0 && back < 0.5 ? 2 : 0), p[1]));
      if (go > 0 && back < 0.4) stroke(g, [[24, 60], [min(x, 76), 60]], 7, '#4766b8', 0.7);
      bang(g, 84, 58, 16, (t - 1.05) / 0.4);
      hero(g, x, 65 - sin(back * PI) * 9, undefined, { lean: back > 0 && t < 2.1 ? -1.2 * min(1, back * 2) : go > 0 && go < 1 ? 0.35 : 0 });
    },
    trip(g, t) {
      const a = clamp((t - 0.5) / 0.28, 0, 1),
        b = clamp((t - 0.95) / 0.28, 0, 1),
        x = 22 + a * 52 + b * 26,
        fell = clamp((t - 1.23) / 0.18, 0, 1) - clamp((t - 2.5) / 0.4, 0, 1);
      if (a > 0 && t < 1.2) stroke(g, [[22, 62], [22 + a * 52, 62]], 7, '#4766b8', 0.75);
      if (b > 0 && t < 1.7) stroke(g, [[74, 62], [x, 62]], 7, '#4766b8', 0.4);
      for (let k = 0; k < 5; k++) {
        const s = (t - 1.3) / 0.8;
        if (s > 0 && s < 1) disc(g, 104 + k * 7 - 6, 66 - s * (6 + k * 3), 3 + s * 5, '#6d6455', 0.45 * (1 - s));
      }
      hero(g, x, 66, undefined, { lean: fell > 0 ? 1.25 * fell : (a > 0 && a < 1) || (b > 0 && b < 1) ? 0.35 : 0 });
    },
    dud(g, t) {
      const q = clamp((t - 0.3) / 1.5, 0, 1),
        a = 2.4 + q * TAU * 1.04;
      if (t < 1.8) powder(g, oval(62, 62, 26, 0.62, 40, 2.4, q * 1.04));
      else for (let k = 0; k < 12; k++) {
        const s = (t - 1.8) / 1.4,
          b = 2.4 + (k / 12) * TAU;
        if (s < 1) disc(g, 62 + cos(b) * 26, 62 + sin(b) * 16 - s * 16, 3 + s * 5, '#6d6455', 0.5 * (1 - s));
      }
      all(g, rows(124, 62, 2, 4, 9, 9), (p) => man(g, p[0], p[1]));
      const x = 62 + cos(a) * 26,
        y = 62 + sin(a) * 16;
      if (t < 1.8) sparks(g, x, y, 2, t);
      hero(g, x, y, q > 0 && q < 1 ? t : undefined);
    },
    linefire(g, t) {
      const at = clamp((t - 0.4) / 2, 0, 1),
        x = lerp(16, 92, at),
        cut = t > 2.4;
      if (!cut) {
        powder(g, [[x, 62], [108, 62]]);
        for (let k = 0; k < 5; k++) {
          const f = (t * 3 + k / 5) % 1;
          disc(g, x + sin(k * 9 + t * 8) * 4, 62 - f * 17, 5.5 * (1 - f), k % 2 ? GOLD : '#ff5a24', 0.9);
        }
      }
      swish(g, 112, 66, 28, (t - 2.35) / 0.45);
      hero(g, 110, 65, undefined, { lean: t > 2.35 && t < 2.6 ? 0.35 : 0 });
    },
    // ── signs
    line: (g, t) => ringRound(g, 75, 58, 38, t, 0.3, 2, (b) => all(g, rows(75, 62, 4, 3), (p) => till(g, p, b))),
    circle(g, t) {
      ringRound(g, 75, 60, 34, t, 0.7, 1.9, (b) => {
        if (b <= 0) dashed(g, 75, 60, 23, t);
        if (b <= 0) {
          // something that wants to be ringed: a jar that smokes
          poly(g, [[69, 50], [81, 50], [85, 60], [80, 68], [70, 68], [65, 60]], CLAY);
          stroke(g, [[69, 50], [81, 50], [85, 60], [80, 68], [70, 68], [65, 60], [69, 50]], 1.6, INK);
          for (let k = 0; k < 3; k++) {
            const q = (t * 0.6 + k / 3) % 1;
            disc(g, 75 + sin(q * 5 + k) * 4, 48 - q * 26, 2.4 + q * 4, INK, 0.3 * (1 - q));
          }
        }
      }, GOLD);
    },
    shrine(g, t) {
      ringRound(g, 75, 62, 34, t, 0.7, 1.9, (b) => {
        if (b <= 0) dashed(g, 75, 62, 23, t);
        const JADE = PIGMENT.malachite;
        // its green smoke: thick at first, thin at the end; closed in time, it goes over to him
        for (let k = 0; k < 6; k++) {
          const q = (t * 0.5 + k / 6) % 1;
          if (b <= 0) disc(g, 75 + sin(q * 5 + k) * 5, 44 - q * 28, 3 + q * 5, JADE, 0.5 * (1 - q));
          else if (b < 2) disc(g, lerp(75, 120, min(1, b)) + cos(k + t * 4) * 9, lerp(50, 56, min(1, b)) + sin(k + t * 4) * 7, 3.4, JADE, 0.7 * (1 - b / 2));
        }
        poly(g, [[68, 58], [82, 58], [82, 70], [68, 70]], CLAY);
        poly(g, [[60, 60], [66, 49], [84, 49], [90, 60]], JADE);
        stroke(g, [[60, 60], [66, 49], [84, 49], [90, 60], [60, 60]], 1.6, INK);
        stroke(g, [[64, 71], [86, 71]], 2.6, INK);
        // its sign as in the night: a warm pot in a gold ring
        disc(g, 75, 35, 12, GOLD);
        disc(g, 75, 35, 9.6, '#f3ead4');
        poly(g, [[69, 34], [81, 34], [79, 40], [71, 40]], JADE);
        stroke(g, [[68, 33.6], [82, 33.6]], 1.8, JADE);
        for (const x of [72.5, 77.5]) stroke(g, [[x, 31.5], [x + 1, 29.5], [x, 27.5]], 1.2, JADE);
      }, GOLD);
    },
    dash(g, t) {
      const go = clamp((t - 1) / 0.28, 0, 1),
        x = lerp(36, 112, go),
        q = t < 1 ? 1 : clamp((t - 1.3) / 2, 0, 1);
      if (t > 1 && t < 1.6) stroke(g, [[36, 62], [x, 62]], 7, '#4766b8', 1.6 - t);
      stroke(g, oval(x, 64, 15), 2, INK, 0.25);
      if (q > 0.02) stroke(g, oval(x, 64, 15, 0.62, 30, -PI / 2, q), q === 1 ? 4.6 : 3, GOLD);
      hero(g, x, 65, go > 0 && go < 1 ? t : undefined, { lean: go > 0 && go < 1 ? 0.35 : 0 });
    },
    red(g, t) {
      const q = clamp((t - 0.4) / 2, 0, 1),
        out = clamp((t - 1.2) / 0.9, 0, 1);
      if (q > 0 && q < 1) redPlace(g, 66, 60, 32, q);
      bang(g, 66, 60, 34, (t - 2.4) / 0.6);
      hero(g, lerp(66, 124, out), lerp(60, 66, out), out > 0 && out < 1 ? t : undefined);
    },
    lane(g, t) {
      const q = clamp((t - 0.2) / 1.6, 0, 1),
        run = clamp((t - 1.8) / 1.1, 0, 1),
        out = clamp((t - 0.9) / 0.7, 0, 1);
      if (run < 1) redLane(g, 34, 150, 62, 13, q);
      all(g, rows(16, 62, 2, 3, 9, 9), (p) => man(g, p[0] + run * 190, p[1] + 4, { run: run ? t * 14 + p[3] : undefined, spear: 1 }));
      hero(g, 96, lerp(64, 92, out), out > 0 && out < 1 ? t : undefined);
    },
    arrows(g, t) {
      const run = clamp((t - 1.6) / 1.8, 0, 1);
      if (run < 1) arrows(g, 40, 132, 60, t, INK, 11);
      all(g, rows(20, 60, 3, 3, 9, 9), (p) => man(g, p[0] + run * 92, p[1] + 4, { run: run && run < 1 ? t * 12 + p[3] : undefined }));
    },
    wet(g, t) {
      drops(g, 78, 60, 25, t);
      const x = lerp(14, 138, clamp((t - 0.3) / 2.6, 0, 1));
      powder(g, [[14, 60], [min(x, 54), 60]]);
      if (x > 102) powder(g, [[102, 60], [x, 60]]);
      for (let k = 0; k < 4; k++) if (x > 60 + k * 11) disc(g, 60 + k * 11, 60, 1.6, GOLD, 0.35);
      hero(g, x, 62, x < 138 ? t : undefined);
    },
    // a small ring at the edge of the water, and the sparks reach everybody in it
    pool(g, t) {
      const water = oval(92, 62, 42, 0.62).map(([x, y], k) => [x + sin(k * 0.94) * 3, y + sin(k * 1.57 + 1) * 2.5]),
        b = t - 1.9;
      poly(g, water, '#a9c0c8', 0.9);
      stroke(g, water, 1.4, INK, 0.6);
      const at = clamp(t / 1.8, 0, 1);
      if (b < 0.15) powder(g, oval(38, 62, 17, 0.62, 30, 0, max(0.02, at)));
      bang(g, 38, 62, 20, b / 0.6);
      for (let k = 0; k < 7 && b > 0.1; k++) {
        const q = clamp((b - 0.1) / 0.7, 0, 1),
          y = 62 + (k - 3) * 6.5;
        if (q < 1) stroke(g, [[50 + q * 68, y], [56 + q * 62, y + (k % 2 ? 4 : -4)], [62 + q * 66, y]], 2.4, GOLD, 1 - q * 0.6);
      }
      all(g, rows(94, 66, 5, 3, 11, 11), (p) => {
        const q = (b - 0.1 - (p[0] - 60) / 100) / 0.5;
        q < 0 ? man(g, p[0], p[1]) : bang(g, p[0], p[1] - 6, 7, q, CLAY);
      });
      if (t < 1.9) hero(g, 38 + cos(at * TAU) * 17, 64 + sin(at * TAU) * 10.5, t);
      else hero(g, 26, 66);
    },
    // he carries the red to a block, steps away, and it strikes there
    bolt(g, t) {
      const go = clamp(t / 1.2, 0, 1),
        out = clamp((t - 1.5) / 0.6, 0, 1),
        x = lerp(20, 84, go),
        q = clamp(t / 2.3, 0, 1);
      if (q < 1) redPlace(g, x, 62, 25, q);
      all(g, rows(96, 68, 4, 3, 10, 10), (p) => (t < 2.3 ? man(g, p[0], p[1]) : bang(g, p[0], p[1] - 6, 8, (t - 2.35) / 0.6, CLAY)));
      if (t > 2.3 && t < 2.75) for (const [w, c] of [[6, INK], [2.6, '#eef4fb']]) stroke(g, [[98, -8], [84, 14], [97, 26], [80, 44], [84, 62]], w, c, clamp((2.75 - t) / 0.3, 0, 1));
      hero(g, lerp(x, 44, out), lerp(66, 84, out), go < 1 || (out > 0 && out < 1) ? t : undefined);
    },
    // his light goes with him: who stood in the fog is there all at once
    fog(g, t) {
      const x = lerp(24, 86, clamp(t / 2.6, 0, 1)),
        r = 27 + 9 * clamp((t - 2.6) / 0.5, 0, 1);
      all(g, rows(116, 66, 3, 4, 10, 11), (p) => man(g, p[0], p[1]));
      g.save();
      g.beginPath();
      g.rect(0, 0, 150, 118);
      g.ellipse(x, 62, r, r * 0.8, 0, 0, TAU, true);
      g.fillStyle = '#c3cfc6';
      g.globalAlpha = 0.93;
      g.fill();
      g.restore();
      stroke(g, oval(x, 62, r, 0.8).map(([X, Y], k) => [X + sin(k * 1.57) * 1.2, Y + cos(k * 1.57) * 1.2]), 1.4, INK, 0.6);
      hero(g, x, 68, t < 2.6 ? t : undefined);
    },
    // he lights it; the giant comes, the light bursts, and it is on its knee
    lamp(g, t) {
      const lit = t > 0.7 && t < 2.5,
        b = (t - 2.5) / 0.6,
        come = clamp((t - 1.2) / 1.2, 0, 1);
      if (lit) disc(g, 62, 52, 40, '#f3c65a', 0.28);
      stroke(g, [[56, 84], [68, 84]], 4, '#8d8d80');
      stroke(g, [[62, 84], [62, 62]], 4.4, '#8d8d80');
      disc(g, 62, 56, 6, lit ? '#ffd766' : '#b9ae92');
      stroke(g, [[52, 50], [62, 43], [72, 50]], 3.4, INK);
      if (t > 1.2) man(g, lerp(150, 112, come), 92, { s: 3.4, kneel: t > 2.6, run: come < 1 ? t * 7 : undefined, lean: t > 2.6 ? 0.25 : 0 });
      bang(g, 62, 54, 34, b, GOLD);
      hero(g, 40, 88);
    },
    // the ring touches the row, the spark runs along it, everybody beside it breaks
    crackers(g, t) {
      const at = clamp(t / 1.5, 0, 1),
        b = t - 1.6,
        x = 48 + max(0, b) * 62;
      for (let k = 0; k < 15; k++) {
        const X = 50 + k * 6;
        if (X < x && b > 0) disc(g, X, 62 + (k % 3), 1.2, INK, 0.35);
        else for (const q of [-1, 1]) stroke(g, [[X, 62], [X + 2.4, 62 + q * 5]], 3, RED);
      }
      if (b < 0) stroke(g, [[48, 62], [138, 62]], 1.4, GOLD);
      all(g, rows(98, 64, 6, 2, 12, 26), (p) => {
        const q = (b - (p[0] - 48) / 62) / 0.45;
        b < 0 || q < 0 ? man(g, p[0], p[1]) : bang(g, p[0], p[1] - 6, 8, q, CLAY);
      });
      if (b < 0.1) powder(g, oval(34, 62, 15, 0.62, 30, 0, max(0.02, at)));
      bang(g, 34, 62, 18, b / 0.6);
      if (b > 0 && x < 142) disc(g, x, 62, 4.5, '#ffd766');
      if (at < 1) hero(g, 34 + cos(at * TAU) * 15, 64 + sin(at * TAU) * 9.5, t);
      else hero(g, 26, 84);
    },
    // the ring touches the water, and a flood goes down from there
    melt(g, t) {
      const at = clamp(t / 1.5, 0, 1),
        b = t - 1.6,
        x = 38 + max(0, b) * 74;
      band(g, 62, 7, '#7fb0bb');
      if (b > 0) band(g, 62, 15, '#5f9dae', 38, x);
      all(g, rows(98, 64, 6, 4, 12, 13), (p) => {
        const q = (b - (p[0] - 38) / 74) / 0.45;
        b < 0 || q < 0 ? man(g, p[0], p[1]) : bang(g, p[0], p[1] - 6, 8, q, CLAY);
      });
      if (b < 0.1) powder(g, oval(34, 62, 17, 0.8, 30, 0, max(0.02, at)));
      bang(g, 34, 62, 20, b / 0.6);
      if (b > 0 && x < 150) for (let k = 0; k < 5; k++) disc(g, x + sin(k * 9) * 3, 50 + k * 6, 5, '#f4f7f3');
      if (at < 1) hero(g, 34 + cos(at * TAU) * 17, 64 + sin(at * TAU) * 13, t);
      else hero(g, 24, 92);
    },
    flood(g, t) {
      const q = clamp(t / 1.7, 0, 1),
        x = (t - 1.7) * 130;
      band(g, 58, 7, '#7fb0bb');
      if (x < 150) redLane(g, 0, 150, 58, 17, q);
      if (x > 0) band(g, 58, 17, '#5f9dae', 0, x);
      if (x > 0 && x < 150) for (let k = 0; k < 5; k++) disc(g, x + sin(k * 9) * 3, 44 + k * 7, 5.5, '#f4f7f3');
      hero(g, 84, lerp(64, 98, clamp((t - 0.7) / 0.7, 0, 1)), t > 0.7 && t < 1.4 ? t : undefined);
    },
    // plates of ice: those the ring touches fall in with everybody, his own holds
    plates(g, t) {
      const at = clamp(t / 1.6, 0, 1),
        b = t - 1.75;
      for (let k = 0; k < 8; k++) {
        const X = 22 + (k % 4) * 36,
          Y = k < 4 ? 44 : 84,
          own = k === 5,
          gone = !own && k % 4 < 3 && b > 0.12 * (k % 4),
          l = [[X - 16, Y - 14], [X + 12, Y - 18], [X + 17, Y + 4], [X + 6, Y + 18], [X - 15, Y + 15]]; // prettier-ignore
        poly(g, l, gone ? '#27465c' : '#cfe3e6');
        stroke(g, [...l, l[0]], 1.4, gone ? '#f4f7f3' : INK, gone ? 1 : 0.5);
        if (own) continue;
        all(g, rows(X, Y + 4, 2, 2, 12, 13), (p) => {
          const q = (b - 0.12 * (k % 4)) / 0.5;
          !gone ? man(g, p[0], p[1]) : bang(g, p[0], p[1] - 4, 7, q, '#f4f7f3');
        });
      }
      if (b < 0.05) powder(g, oval(56, 64, 22, 0.85, 30, 1.5, max(0.02, at)));
      bang(g, 56, 60, 24, b / 0.6);
      hero(g, 56 + (at < 1 ? cos(1.5 + at * TAU) * 22 : 2), 66 + (at < 1 ? sin(1.5 + at * TAU) * 18 : 20), at < 1 ? t : undefined);
    },
    icetide(g, t) {
      const q = clamp(t / 2, 0, 1),
        come = clamp(t / 1.7, 0, 1),
        hole = t > 2;
      poly(g, [[0, 30], [150, 22], [150, 112], [0, 116]], '#cfe3e6', 0.9); // prettier-ignore
      stroke(g, [[0, 74], [34, 66], [52, 30]], 1.4, INK, 0.5);
      stroke(g, [[34, 66], [48, 116]], 1.4, INK, 0.5);
      if (hole) (poly(g, oval(98, 78, 30, 0.6), '#27465c'), stroke(g, oval(98, 78, 30, 0.6), 2, '#f4f7f3'));
      else redPlace(g, 98, 78, 30, q);
      man(g, lerp(150, 100, come), hole ? 92 : 84, { s: 3.2, kneel: hole, run: come < 1 ? t * 7 : undefined, lean: hole ? 0.25 : 0 });
      if (hole) bang(g, 98, 74, 34, (t - 2) / 0.6, '#f4f7f3');
      hero(g, 30, 92);
    },
    // both ways along the river
    silver(g, t) {
      const at = clamp(t / 1.5, 0, 1),
        b = t - 1.6,
        d = max(0, b) * 62;
      band(g, 58, 6, '#a9bcc8');
      if (b > 0) band(g, 58, 12, '#dfe9ee', 75 - d, 75 + d);
      all(g, [...rows(24, 60, 4, 3, 11, 13), ...rows(126, 60, 4, 3, 11, 13)], (p) => {
        const q = (b - abs(p[0] - 75) / 62) / 0.45;
        b < 0 || q < 0 ? man(g, p[0], p[1]) : bang(g, p[0], p[1] - 6, 8, q, CLAY);
      });
      if (b < 0.1) powder(g, oval(75, 66, 16, 0.75, 30, 1.5, max(0.02, at)));
      bang(g, 75, 62, 20, b / 0.6);
      if (b > 0) for (const s of [-1, 1]) if (d < 80) disc(g, 75 + s * d, 58, 7, '#ffffff');
      if (at < 1) hero(g, 75 + cos(1.5 + at * TAU) * 16, 68 + sin(1.5 + at * TAU) * 12, t);
      else hero(g, 75, 94);
    },
    swell(g, t) {
      const x = (t - 1.7) * 130;
      band(g, 58, 6, '#a9bcc8');
      if (x < 150) redLane(g, 0, 150, 58, 16, clamp(t / 1.7, 0, 1));
      if (x > 0) band(g, 58, 15, '#dfe9ee', 0, x);
      if (x > 0 && x < 150) disc(g, x, 58, 13, '#ffffff');
      hero(g, 84, lerp(64, 98, clamp((t - 0.7) / 0.7, 0, 1)), t > 0.7 && t < 1.4 ? t : undefined);
    },
    // the moon on the floor: they gather in it, and a giant falls to its knee there
    moon(g, t) {
      const come = clamp((t - 0.9) / 1.2, 0, 1),
        x = lerp(48, 76, clamp(t / 2, 0, 1));
      disc(g, x, 72, 36, '#f0e6bd', 0.55);
      disc(g, x, 72, 31, '#fbf6df');
      stroke(g, oval(x, 72, 31, 1), 1.4, INK, 0.45);
      all(g, rows(x - 6, 70, 4, 3, 10, 12), (p) => man(g, lerp(p[0] - 30, p[0], clamp(t / 0.8, 0, 1)), p[1], { run: t < 0.8 ? t * 12 : undefined }));
      if (t > 0.9) man(g, lerp(156, 98, come), 92, { s: 3.3, kneel: t > 2.2, run: come < 1 ? t * 7 : undefined, lean: t > 2.2 ? 0.25 : 0 });
      bang(g, 98, 60, 30, (t - 2.2) / 0.6, GOLD);
      hero(g, 22, 98);
    },
    flag(g, t) {
      ringRound(g, 75, 62, 40, t, 0.5, 2, (b) => {
        all(g, rows(75, 66, 5, 3, 9, 9), (p, i) => {
          if (i === 7 && b <= 0) banner(g, 75, 62, clamp(t / 3.1, 0, 0.8), t);
          till(g, p, b);
        });
      });
    },
    // ── what they do
    asleep: (g, t) => ringRound(g, 75, 60, 40, t, 0.8, 2, (b) => all(g, rows(75, 66, 5, 3, 9, 9), (p) => till(g, [p[0], p[1] - 0.5 * max(0, sin(t * 1.6 - p[2] * 0.7))], b, { pale: 1 }))),
    waking(g, t) {
      bang(g, 14, 66, 16, (t - 0.4) / 0.5);
      all(g, rows(82, 62, 7, 4, 12, 13), (p) => {
        const up = t > 0.8 + p[2] * 0.3;
        man(g, p[0], p[1] - (up && t < 1.1 + p[2] * 0.3 ? 2 : 0), up ? {} : { pale: 1 });
      });
    },
    loose(g, t) {
      const x = 22 + t * 30;
      all(g, rows(118, 64, 3, 4, 10, 10), (p) => man(g, p[0] + 16, p[1], { pale: 1 }));
      for (let k = 0; k < 7; k++) man(g, x - 22 - (k % 4) * 8 - k * 2, 54 + ((k * 7) % 5) * 7, { run: t * 12 + k * 2, lean: 0.22, spear: 1 });
      if (x < 124) hero(g, x, 62, t);
    },
    march(g, t) {
      const n = floor(t / 0.9),
        q = clamp((t - n * 0.9) / 0.25, 0, 1),
        x = (n + q) * 13;
      all(g, [...rows(14, 40, 3, 2, 9, 9), ...rows(14, 82, 3, 2, 9, 9)], (p) => man(g, p[0] + x, p[1], { run: q < 1 ? q * 5 : undefined }));
      const h = clamp((t - 1.6) / 1.6, 0, 1);
      if (h > 0.05) stroke(g, [[112, 62], [lerp(112, 14, h), 62]], 1.4, INK, 0.25);
      hero(g, lerp(112, 14, h), 63, h > 0 && h < 1 ? t : undefined, { flip: 1 });
    },
    kneel: (g, t) => ringRound(g, 75, 60, 40, t, 0.8, 2, (b) => all(g, rows(75, 66, 5, 3, 9, 9), (p) => till(g, p, b, { kneel: 1, nod: 1 }))),
    // two blocks side by side run across the picture, he stands in the gap
    wall(g, t) {
      const q = clamp((t - 0.2) / 1.5, 0, 1),
        run = clamp((t - 1.8) / 1.4, 0, 1),
        in2 = clamp((t - 0.7) / 0.7, 0, 1),
        hop = t < 1.7 ? abs(sin(t * 7)) * 1.6 : 0;
      for (const y of [38, 88]) {
        if (run < 0.9) redLane(g, 34, 150, y - 4, 14, q);
        all(g, rows(16, y - 2, 3, 3, 9, 8), (p, i) => {
          if (i === 4) banner(g, p[0] + run * 170, p[1] + 2, 1, t, 0.7);
          man(g, p[0] + run * 170, p[1] + 4 - hop, { run: run ? t * 14 + p[3] : undefined, spear: 1 });
        });
      }
      hero(g, 100, lerp(42, 66, in2), in2 > 0 && in2 < 1 ? t : undefined);
    },
    room(g, t) {
      const q = clamp((t - 0.3) / 1.4, 0, 1),
        s = clamp((t - 1.4) / 0.8, 0, 1);
      g.save();
      g.globalAlpha = s;
      giantBy(g, 75, 86, 66);
      g.restore();
      for (const d of [-1, 1]) all(g, rows(75 + d * lerp(16, 52, q), 66, 3, 4, 9, 9), (p) => man(g, p[0], p[1], { run: q > 0 && q < 1 ? t * 9 : undefined, flip: d < 0 }));
    },
    giant: (g, t) =>
      ringRound(g, 75, 74, 32, t, 0.6, 2, (b) => {
        const sink = clamp(b, 0, 1);
        if (b <= 0) dashed(g, 75, 74, 22, t);
        g.save();
        g.globalAlpha = 1 - sink;
        giantBy(g, 75 + (b <= 0 ? sin(t * 2.4) * 1.5 : 0), 80 + sink * 8, 74);
        g.restore();
      }),
    // ── kinds, a little larger
    sweeper(g, t) {
      const x = lerp(-6, 130, t / 3.2),
        a = sin(t * 11) * 0.5;
      powder(g, [[max(14, x + 12), 72], [138, 72]]);
      if (x > 16) for (let k = 0; k < 6; k++) disc(g, 16 + k * 20 < x ? 16 + k * 20 : -9, 72 + sin(k * 3) * 2, 1.4, GOLD, 0.3);
      man(g, x, 78, { s: 2.1, run: t * 9, spear: false });
      stroke(g, [[x + 4, 58], [x + 15 + a * 8, 72]], 2.4, '#7a5230');
      for (let k = -2; k < 3; k++) stroke(g, [[x + 14 + a * 8, 69], [x + 18 + a * 12 + k * 2.2, 78]], 1.6, '#b98a3e');
    },
    lantern(g, t) {
      const q = clamp((t - 0.9) / 0.7, 0, 1),
        f = clamp((t - 0.9) / 1.5, 0, 1);
      if (t > 0.9 && f < 1) redPlace(g, 112, 72, 20, f);
      bang(g, 112, 72, 24, (t - 2.4) / 0.5);
      man(g, 34, 82, { s: 2.2, spear: false, lean: t > 0.7 && t < 1.1 ? 0.2 : 0 });
      stroke(g, [[42, 60], [50, 38]], 2, '#7a5230');
      if (q <= 0) paperLamp(g, 50, 44);
      else if (q < 1) paperLamp(g, lerp(50, 112, q), lerp(44, 70, q) - 4 * q * (1 - q) * 26);
    },
    shield(g, t) {
      const q = (t * 0.9) % 1;
      if (t < 1.8) {
        const y = 30;
        if (q < 0.6) stroke(g, [[lerp(6, 48, q / 0.6) - 8, y + 4 + q * 20], [lerp(6, 48, q / 0.6), y + 6 + q * 20]], 3, RED);
        else bang(g, 50, 46, 10, (q - 0.6) / 0.4, GOLD);
      }
      ringRound(g, 82, 64, 42, t, 1.7, 1.5, (b) =>
        all(g, rows(82, 72, 4, 2, 13, 13), (p) => {
          till(g, p, b, { s: 1.35, spear: false });
          if (b <= 0) {
            const s = [[p[0] - 6, p[1] - 15], [p[0] + 6, p[1] - 15], [p[0] + 6, p[1] - 3], [p[0], p[1] + 1], [p[0] - 6, p[1] - 3]];
            poly(g, s, '#3d6d73');
            stroke(g, [...s, s[0]], 1.4, INK);
          }
        }));
    },
    archer(g, t) {
      const f = clamp((t - 0.4) / 1.8, 0, 1),
        d = clamp((t - 0.2) / 0.8, 0, 1);
      if (t > 0.4 && f < 1) redPlace(g, 114, 74, 22, f);
      for (const [x, y] of [[20, 64], [36, 84]]) {
        man(g, x, y, { s: 1.8, spear: false });
        stroke(g, oval(x + 7, y - 14, 11, 1, 14, -1.1, 0.35), 2, '#7a5230');
        if (t < 1.1) stroke(g, [[x + 11, y - 24], [x + 9 - d * 6, y - 14], [x + 11, y - 4]], 0.9, INK);
      }
      for (let k = 0; k < 6; k++) {
        const q = clamp((t - 1.1 - k * 0.04) / 1.05, 0, 1);
        if (q <= 0) continue;
        const X = 104 + ((k * 7) % 22),
          Y = 68 + ((k * 5) % 14),
          at = (q) => [lerp(32, X, q), lerp(60, Y, q) - 4 * q * (1 - q) * 48];
        if (q < 1) stroke(g, [at(max(0, q - 0.08)), at(q)], 1.8, INK);
        else stroke(g, [[X - 3, Y - 9], [X, Y]], 1.8, INK);
      }
    },
    water(g, t) {
      const x = lerp(20, 84, clamp(t / 1.6, 0, 1)),
        w = clamp((t - 1.8) / 0.5, 0, 1);
      powder(g, [[62, 78], [140, 78]], 1);
      if (w > 0) {
        poly(g, oval(104, 78, 26 * w), '#efe3c8');
        drops(g, 104, 78, 26 * w, t);
      }
      man(g, x, 82, { s: 2.1, run: x < 84 ? t * 8 : undefined, spear: false, lean: t > 1.6 && t < 2.3 ? 0.18 : 0 });
      stroke(g, [[x - 18, 56], [x + 18, 56]], 2.2, '#7a5230');
      for (const d of [-1, 1]) {
        stroke(g, [[x + d * 17, 56], [x + d * 17, 64]], 1, INK);
        poly(g, [[x + d * 17 - 5, 64], [x + d * 17 + 5, 64], [x + d * 17 + 4, 73], [x + d * 17 - 4, 73]], '#8d6236');
        stroke(g, [[x + d * 17 - 5, 64], [x + d * 17 + 5, 64]], 2, '#4f7c93');
      }
    },
    drummer(g, t) {
      const b = (t * 2) % 1;
      for (let k = 0; k < 2; k++) stroke(g, oval(44, 76, 12 + (b + k) * 28), 2, INK, 0.35 * (1 - (b + k) / 2));
      for (let k = 0; k < 5; k++) man(g, ((t * 62 + k * 34) % 190) - 20, 40 + (k % 2) * 10, { s: 0.95, run: t * 17 + k, lean: 0.25, spear: 1 });
      man(g, 44, 88, { s: 2.3, spear: false });
      poly(g, oval(58, 70, 11, 1), RED);
      poly(g, oval(58, 70, 8, 1), '#efe0bd');
      stroke(g, oval(58, 70, 11, 1), 1.6, INK);
      stroke(g, [[48, 62], [54, 64 + b * 4]], 2, '#7a5230');
    },
    rider(g, t) {
      const x = -30 + t * 62,
        cut = x > 74;
      powder(g, cut ? [[76, 20], [74, 46]] : [[76, 20], [74, 94]]);
      if (cut) powder(g, [[75, 82], [74, 94]]);
      const l = sin(t * 16) * 5;
      for (const [a, d] of [[-12, 1], [-7, -1], [9, 1], [13, -1]]) stroke(g, [[x + a, 72], [x + a + d * l, 86]], 2.6, INK);
      poly(g, [[x - 17, 60], [x + 13, 60], [x + 22, 46], [x + 29, 50], [x + 24, 58], [x + 15, 74], [x - 16, 74]], '#7a4a2c');
      stroke(g, [[x - 17, 60], [x + 13, 60], [x + 22, 46], [x + 29, 50], [x + 24, 58], [x + 15, 74], [x - 16, 74], [x - 17, 60]], 1.5, INK);
      stroke(g, [[x - 17, 62], [x - 26, 70]], 3, INK);
      man(g, x - 2, 66, { s: 1.6, spear: false });
      stroke(g, [[x - 12, 54], [x + 40, 50]], 1.8, INK);
    },
    jar(g, t) {
      const b = (t - 2) / 0.6;
      all(g, rows(100, 74, 4, 3, 11, 11), (p) => till(g, p, (t - 2.12) / 0.5));
      if (b <= 0) {
        const x = lerp(20, 78, t / 2);
        man(g, x, 84, { s: 2, run: t * 7, spear: false });
        const j = [[x + 1, 56], [x + 13, 56], [x + 16, 66], [x + 11, 74], [x + 3, 74], [x - 2, 66]];
        poly(g, j, '#5a6f4a');
        stroke(g, [...j, j[0]], 1.5, INK);
        flame(g, x + 7, 55, t);
      } else bang(g, 90, 74, 40, b);
    },
    guard(g, t) {
      const q = (t * 1.3) % 1;
      if (t < 2) {
        if (q < 0.5) stroke(g, [[lerp(6, 48, q * 2) - 9, 58], [lerp(6, 48, q * 2), 58]], 3, RED);
        else bang(g, 54, 58, 8, (q - 0.5) * 2, GOLD);
      }
      ringRound(g, 75, 72, 36, t, 1.6, 1.6, (b) => till(g, [75, 84], b, { s: 3.1 }));
    },
    standard(g, t) {
      const fall = t > 2;
      all(g, rows(75, 74, 6, 3, 12, 11), (p, i) => {
        const a = fall ? min(1, t - 2) : 0;
        man(g, p[0] + (fall ? sin(i * 2.7) * 16 * a : 0), p[1] + (fall ? cos(i * 1.9) * 9 * a : 0), { nod: fall, run: fall && a < 1 ? t * 9 + i : undefined });
        if (i === 9) {
          if (!fall) {
            man(g, 75, 78, { s: 1.7, spear: false });
            banner(g, 82, 78, 1, t, 1.3);
          } else bang(g, 75, 70, 16, (t - 2) / 0.5);
        }
      });
    },
    // ── many together
    stream(g, t) {
      const way = (u) => [150 - u * 150, 58 + sin(u * 7) * 20];
      for (let k = 0; k < 15; k++) {
        const u = t * 0.34 - k * 0.055;
        if (u > 0 && u < 1.1) man(g, ...way(u), { run: t * 12 + k, flip: 1 });
      }
    },
    wedge(g, t) {
      const run = max(0, t - 1.7) * 95,
        stamp = t < 1.7 ? abs(sin(t * 7)) * 2 : 0,
        l = [];
      for (let r = 0; r < 4; r++) for (let k = 0; k <= r; k++) l.push([46 - r * 9 + run, 60 + (k - r / 2) * 13 - stamp]);
      if (t < 2.7) redLane(g, 56, 150, 58, 10, clamp(t / 1.7, 0, 1));
      all(g, l, (p) => man(g, p[0], p[1] + 4, { spear: 1, run: run ? t * 14 : undefined }));
      const out = clamp((t - 0.8) / 0.7, 0, 1);
      hero(g, 112, lerp(62, 92, out), out > 0 && out < 1 ? t : undefined);
    },
    jaws(g, t) {
      const q = t < 1.6 ? 0 : clamp((t - 1.6) / 0.4, 0, 1),
        h = clamp((t - 0.6) / 1.2, 0, 1);
      for (const d of [-1, 1]) {
        if (q < 1) arrowsDown(g, d, t);
        for (let k = 0; k < 9; k++) man(g, 27 + k * 11, 62 + d * lerp(30, 6, q) + 4, { run: q > 0 && q < 1 ? t * 14 : undefined });
      }
      hero(g, lerp(70, 142, h), 64, h > 0 && h < 1 ? t : undefined);
    },
    noose(g, t) {
      const r = lerp(54, 24, clamp(t / 3, 0, 1)),
        l = [];
      for (let k = 0; k < 22; k++) {
        const a = 0.42 + (k / 22) * (TAU - 0.6);
        l.push([75 + cos(a) * r, 60 + sin(a) * r * 0.66]);
      }
      const h = clamp((t - 1.3) / 1.3, 0, 1);
      all(g, l, (p) => man(g, p[0], p[1] + 4, {}));
      hero(g, lerp(75, 142, h), 64, h > 0 && h < 1 ? t : undefined);
    },
    mill(g, t) {
      const l = [];
      for (let q = 0; q < 4; q++) for (let k = 1; k < 6; k++) l.push([75 + cos(t * 0.9 + (q * PI) / 2) * k * 11, 62 + sin(t * 0.9 + (q * PI) / 2) * k * 7]);
      l.push([75, 62, 1]);
      all(g, l, (p) => (p[2] ? (man(g, 75, 66, { s: 1.3, spear: false }), banner(g, 80, 64, 1, t, 0.9)) : man(g, p[0], p[1] + 4, { run: t * 7 + p[0] })));
      dashed(g, 75, 64, 13, t);
    },
    spiral(g, t) {
      const k0 = clamp(t / 2.2, 0, 1),
        l = [];
      for (let k = 0; k < 30; k++) {
        const u = k / 30,
          a = u * 11 + t * 1.3,
          r = (8 + u * 52) * lerp(1, 0.5, k0);
        l.push([75 + cos(a) * r, 60 + sin(a) * r * 0.64]);
      }
      const b = (t - 3.2) / 0.5;
      if (t > 2.2 && b <= 0) powder(g, oval(75, 62, 40, 0.62, 40, 2.4, (t - 2.2) * 1.04));
      all(g, l, (p) => till(g, [p[0], p[1] + 4], b));
      bang(g, 75, 62, 40, b);
    },
    gate(g, t) {
      const q = clamp((t - 0.2) / 0.8, 0, 1),
        x = -30 + max(0, t - 1.2) * 90;
      if (t > 0.9 && t < 2.8) redLane(g, 0, 150, 62, 9, clamp((t - 0.9) / 0.9, 0, 1));
      all(g, rows(75, 40, 8, 2, 12, 11), (p) => man(g, p[0], p[1] - q * 5 + 2, {}));
      if (t > 1.2) {
        g.save();
        g.translate(x, 34);
        g.scale(0.55, 0.55);
        poly(g, [[-17, 40], [13, 40], [22, 26], [29, 30], [24, 38], [15, 56], [-16, 56]], '#7a4a2c');
        stroke(g, [[-17, 40], [13, 40], [22, 26], [29, 30], [24, 38], [15, 56], [-16, 56], [-17, 40]], 2, INK);
        for (const a of [-12, -6, 9, 13]) stroke(g, [[a, 54], [a + sin(t * 16 + a) * 6, 68]], 3, INK);
        man(g, -2, 46, { s: 1.6, spear: 1 });
        g.restore();
      }
      all(g, rows(75, 88, 8, 2, 12, 11), (p) => man(g, p[0], p[1] + q * 5 + 2, {}));
    },
  };
  function arrowsDown(g, d, t) {
    for (let k = 0; k < 4; k++) {
      const y = 62 + d * (20 - ((t * 9 + k * 0.1) % 8));
      stroke(g, [[36 + k * 25, y + d * 4], [42 + k * 25, y - d * 2], [48 + k * 25, y + d * 4]], 2.4, INK, 0.45);
    }
  }
})();
// the page "How to play" shows some of them under a name of its own
Object.assign(SIGHTS, { draw: SIGHTS.line, hits: SIGHTS.strike, out: SIGHTS.red, win: SIGHTS.giant });
// paints one of them into a canvas of w by h points
function drawSight(g, id, t, w, h) {
  // what matters lies between 8 and 142, 18 and 100
  const s = min(w / 134, h / 82);
  g.save();
  g.clearRect(0, 0, w, h);
  g.beginPath();
  g.rect((w - 146 * s) / 2, 0, 146 * s, h);
  g.clip();
  g.translate(w / 2, h / 2);
  g.scale(s, s);
  g.translate(-75, -59);
  const T = SIGHT_SHORT[id] || SIGHT_T;
  SIGHTS[id]?.(g, ((t % T) + T) % T);
  g.restore();
}

// ───────── the page: four leaves, eight to ten small frames on each. What one has not met yet is an empty frame
pages.list.who = {
  at: 0,
  make(o) {
    if (o) {
      this.from = o.from;
      if (o.at !== undefined) this.at = o.at;
    }
    const s = phone.size(),
      [name, ids] = WHO_PAGES[this.at];
    pages.leaf.innerHTML = `<div class="head"><h2>${paper.title(name, Math.round(80 * s), { seed: 3 })}</h2></div>
<ul class="whos rolls n${ids.length > 8 ? 5 : ids.length < 7 ? 3 : 4}">${ids.map((id) => (hasMet(id) ? `<li><canvas data-sight="${id}"></canvas><b>${WHO[id][0]}</b><p>${keyed(WHO[id][1])}</p></li>` : '<li class="shut"><canvas></canvas><p>Not met yet</p></li>')).join('')}</ul>
<nav class="turn">${this.next(-1) !== this.at ? `<button class="go" data-do="prev">${brief(WHO_PAGES[this.next(-1)][0])}</button>` : '<span></span>'}<button class="go" data-do="back">Back</button>${this.next(1) !== this.at ? `<button class="go" data-do="next">${brief(WHO_PAGES[this.next(1)][0])}</button>` : '<span></span>'}</nav>`;
    for (const li of pages.leaf.querySelectorAll('.whos li')) paper.under(li, { seed: li.textContent.length, tear: 3, shadow: 0, col: li.classList.contains('shut') ? '#e9dec1' : '#f6ecd2' });
    this.t = 0;
    this.tick(0);
  },
  tick(dt) {
    this.t += dt;
    if (dt && (this.skip = !this.skip)) return; // every second picture is enough
    const d = paper.dpr();
    for (const c of pages.leaf.querySelectorAll('canvas[data-sight]')) {
      const w = Math.round(c.offsetWidth * d),
        h = Math.round(c.offsetHeight * d);
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
      if (w) drawSight(c.getContext('2d'), c.dataset.sight, this.t + 0.5, w, h);
    }
  },
  // the next leaf in this direction on which there is anything yet, or this one
  next(d) {
    let n = this.at + d;
    while (WHO_PAGES[n] && !WHO_PAGES[n][1].some(hasMet)) n += d;
    return WHO_PAGES[n] ? n : this.at;
  },
  flip(d) {
    const n = this.next(d);
    if (n === this.at) return;
    this.at = n;
    snd.turn?.();
    pages.top();
    this.make();
    pages.dress();
    pages.focus(pages.leaf.querySelector(`[data-do="${d > 0 ? 'next' : 'prev'}"]`) || pages.leaf.querySelector('[data-do="back"]'));
  },
  act(what) {
    if (what === 'left' || what === 'prev' || what === 'wheelup') return this.flip(-1), true;
    if (what === 'right' || what === 'next' || what === 'wheeldown') return this.flip(1), true;
    return false;
  },
  back() {
    pages.open(this.from === 'pause' ? 'pause' : 'map');
  },
  does: {
    prev: () => pages.list.who.flip(-1),
    next: () => pages.list.who.flip(1),
    back: () => pages.list.who.back(),
  },
};
