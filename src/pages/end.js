// ───────── how a night ended (page `after`, pages/sheets.js): what brought the hero down, with a small picture of what helps against it,
// and how far the way to the last giant was. The reason comes with every hit: hitHero(d, by) in weapons/hits.js calls wound(d, by).
// ENDS: what it was, what helps in a sentence (who is who), its picture, what helps in a few words (shown)
//   lastHits.of()   { why: [title, sentence, sight], k, kind, giant: his name and what was left of him } after a fall, else null
const ENDS = {
  crowd: ['They were all round you', 'Dash out early, or strike your way out.', 'dash', 'Dash out early'],
  back: ['Spears in your back', 'Strike from the edge of a block, not from its middle.', 'back', 'Strike from the edge'],
  block: ['A wall of soldiers', 'You cannot dash through a standing block. Draw round it.', 'bounce', 'Draw round them'],
  shields: ['Locked shields', 'Your strikes bounce off them. Draw a ring round them.', 'shield', 'Draw round them'],
  charge: ['They ran you over', 'They run along the red. Step to the side, or dash just before they hit you.', 'lane', 'Step off the red'],
  spears: ['Lowered spears', 'Get out of the red, or dash just before it hits.', 'through', 'Get out of the red'],
  arrows: ['Arrows', 'They land where the ground is red. Get out before it is full.', 'red', 'Get out of the red'],
  guard: ['A guard', 'Get out of the red, or dash just before it hits.', 'through', 'Get out of the red'],
  captain: ['The captain', 'He strikes three times. Then he is tired, and it is your turn.', 'captain', 'He tires. Then strike.'],
  rider: ['A rider', 'He keeps to the red path. Step to the side.', 'rider', 'Step off his path'],
  jar: ['A jar exploded beside you', 'Break the jar carriers near others, not near you.', 'jar', 'Break the jars from afar'],
  fire: ['Fire', 'It lands where the ground is red. Get out before it is full.', 'lantern', 'Get out of the red'],
  burning: ['A burning house', 'The orange ground burns. Get off it at once.', 'lantern', 'Off the fire!'],
  line: ['The flame ran along your own line', 'When your line burns, close the ring quickly, or strike.', 'linefire', 'Close the ring quickly'],
  giant: ['The giant hit you', 'Just before it hits, it goes quiet. Dash right then.', 'through', 'Dash when it goes quiet'],
  stone: ['Something heavy hit you', 'The red shows where it lands. Get out before it is full.', 'red', 'Get out of the red'],
  bolt: ['Lightning', 'Get out of the red circle and out of the red water.', 'bolt', 'Get out of the red'],
  water: ['The water took you', 'Stay out of the water.', 'wet', 'Stay out of the water'],
};
const ENDS_AS = { cracker: 'fire', shield: 'shields', volley: 'arrows', archer: 'arrows', statue: 'stone', hill: 'stone', rock: 'stone', flood: 'water', sea: 'water' };
// most fall in the crowd: each time another way out of it
const CROWD = [
  ENDS.crowd,
  [ENDS.crowd[0], 'Draw a small ring as soon as they come close.', 'line', 'Draw small rings sooner'],
  [ENDS.crowd[0], 'Stay at the edge of the crowd.', 'loose', 'Lead them, do not stand among them'],
  [ENDS.crowd[0], 'Strike your way out.', 'strike', 'Strike your way out'],
];
const lastHits = {
  list: [], // the last hits, close ones of the same kind are one: { by, d, t }
  now: null,
  of: () => lastHits.now,
};
function wound(d, by) {
  by = String(by || 'crowd');
  by = ENDS_AS[by] || (ENDS[by] ? by : 'crowd');
  if (by === 'fire' && run - ownFireAt < 0.1) by = 'line'; // it came along his own line
  const sight = ENDS[by][2];
  if (d >= 9) stuck.missed('hit.' + by);
  if (stuck.wants('hit.' + by)) hurtBy = { by, sight, at: run };
  const l = lastHits.list,
    last = l[l.length - 1];
  if (last?.by === by && run - last.t < 1) (last.d += d), (last.t = run);
  else if (l.push({ by, d, t: run }) > 12) l.shift();
}
let ownFireAt = -99;
on('lineout', (e) => e.how === 'burst' && (ownFireAt = run));
// what hurts him badly for the second time in a row: right after it, a few words say what helps (pages/stuck.js)
let hurtBy = null,
  hatGone = -99;
on('hat', (h) => h.on || (hatGone = run)); // his hat comes first (story/night.js)
on('step', () => {
  if (!hurtBy || tick % 6) return;
  const { by, sight, at } = hurtBy;
  if (run - at > 12) return void (hurtBy = null);
  if (run - at < 0.5 || run - hatGone < 7 || !meeting.freeFor('hurt')) return;
  hurtBy = null;
  stuck.told('hit.' + by);
  emit('meet', { id: sight, x: hero.x, z: hero.z, r: 3, hurt: ENDS[by] });
});
on('reset', () => ((lastHits.list = []), (lastHits.now = hurtBy = null), (hatGone = -99), (ownFireAt = -99)));
on('fall', () => {
  // what cost most in the last seven seconds; the very last one counts double
  const sum = {};
  lastHits.list.forEach((q, i, l) => run - q.t < 7 && (sum[q.by] = (sum[q.by] || 0) + q.d * (i === l.length - 1 ? 2 : 1)));
  const by = Object.keys(sum).sort((a, b) => sum[b] - sum[a])[0] || 'crowd',
    q = tense.of() || {},
    g = q.body !== undefined,
    early = g && !dir.main, // a giant of the middle of the night: the way to the last one is still long
    end = early && dir.script?.find((l) => l[2]?.main);
  lastHits.now = { by, why: by === 'crowd' ? CROWD[(save.add('sum.fellin') - 1) % CROWD.length] : ENDS[by], k: early ? (end ? clamp(dir.clock / end[0], 0, 1) : 0) : g ? 1 : clamp(q.k || 0, 0, 1), kind: (early && dir.night?.giant) || q.kind, last: dir.main, name: g ? q.name || '' : '', left: g ? q.body : 1, phase: q.phase, phases: q.phases };
});
// how far, in words. Before the last giant: the way to him; with him: what was left of him
function wayWords(e) {
  const part = (k) => [[0.93, 'almost the whole way'], [0.7, 'three quarters of the way'], [0.6, 'two thirds of the way'], [0.45, 'half of the way'], [0.29, 'a third of the way'], [0.18, 'a quarter of the way']].find((p) => k >= p[0])?.[1]; // prettier-ignore
  if (e.last && e.name) return e.phases && e.phase >= e.phases ? 'One circle was left' : e.name;
  return part(e.k) || '';
}
// the way as a line of ink: walked in black, the rest pale, a red mark where he fell, the giant at its end
function drawWay(c, e) {
  const d = paper.dpr(),
    g = c.getContext('2d'),
    W = c.offsetWidth,
    H = c.offsetHeight,
    y = H * 0.62,
    x1 = W - H * 1.15,
    x = lerp(4, x1, e.k);
  c.width = W * d;
  c.height = H * d;
  g.scale(d, d);
  brush.stroke(g, [[x, y, H * 0.05], [x1, y, H * 0.05]], { col: '#b3a689', dry: 0.5, seed: 3 }); // prettier-ignore
  brush.stroke(g, [[2, y, H * 0.13], [lerp(2, x, 0.5), y - H * 0.02, H * 0.17], [x, y, H * 0.12]], { col: brush.INK, dry: 0.35, seed: 5 }); // prettier-ignore
  const m = H * 0.17;
  brush.stroke(g, [[x - m, y - m, H * 0.1], [x + m, y + m, H * 0.08]], { col: brush.RED, seed: 8 }); // prettier-ignore
  brush.stroke(g, [[x + m, y - m, H * 0.1], [x - m, y + m, H * 0.08]], { col: brush.RED, seed: 9 }); // prettier-ignore
  g.translate(W - H * 1.02, 0);
  g.scale(H / 100, H / 100);
  g.globalAlpha = e.last ? 1 : 0.6;
  (sketch[e.kind] || sketch.walker)(g);
}
