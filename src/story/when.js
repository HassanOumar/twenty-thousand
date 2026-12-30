// ───────── when a scene is shown: the first time a night begins, the first time it is won (and once more the whole way down, on the way to the next place), a memory
// after the 1st, 2nd, 4th and 6th lost night, and between them only a line. All of it is there to be seen again under "The story so far" (story/story.js).
const TALE = [
  // name in the save, title in the list, in the order of the tale
  ['opening', 'The last red'],
  ['memory-egg', 'My first ring'],
  ['memory-well', 'The light in the well'],
  ['memory-lamps', 'A hundred lamps'],
  ['memory-winter', 'Winter work'],
  ['after-pit', 'The mark'],
  ['before-river', 'A river of silver'],
  ['after-river', 'Painted hills'],
  ['before-town', 'Cut from paper'],
  ['after-town', 'Whose shadow'],
  ['before-wall', 'Old snow'],
  ['after-wall', 'Two tracks'],
  ['before-harbour', 'A sea to order'],
  ['after-harbour', 'Paper boats'],
  ['before-palace', 'What breaks'],
  ['ending', 'Look up'],
];
const taleSeen = (n) => save.get('tale.seen.' + n, false),
  taleList = () => TALE.filter(([n]) => tales[n]).map(([name, title]) => ({ name, title, seen: !!taleSeen(name) })),
  // once and never again by itself
  taleFirst = (n) => hasScreen && stage.auto && !botOn && night.kind === 'night' && !!tales[n] && !taleSeen(n);
on('begin', () => {
  let n = night.id === 'pit' ? 'opening' : 'before-' + night.id;
  if (!taleFirst(n)) n = memoryNow();
  stage.said = !!n && taleFirst(n);
  if (stage.said) stage.play(n);
});
// which memory is due: the first one not yet seen, if there are enough lost nights
on('end', (won) => !won && !result.left && !botOn && night.kind === 'night' && save.add('tale.fell', 1));
const memoryNow = () => {
  const fell = save.get('tale.fell', 0);
  for (const k in MEMORY_AFTER) if (fell >= +k && !taleSeen(MEMORY_AFTER[k])) return MEMORY_AFTER[k];
  return '';
};
// on the way to the next place: what I know now, with the whole way down (story/learned.js). next(): what comes after it
const taleWayOn = (next) => {
  const n = placesWon();
  if (!hasScreen || !stage.auto || !n || taleSeen('way-' + n)) return next();
  save.set('tale.seen.way-' + n, true);
  pages.open('learned', { n, next });
};
if (hasScreen)
  endShow.unshift((result, next) => {
    const n = 'after-' + result.id;
    if (!result.won || !taleFirst(n)) {
      next();
      return {};
    }
    // seen to its end, the scene looks up into the night: the sky show goes on from there. Who skipped it lifts the head from the battlefield, as always
    stage.play(n, () => {
      result.sky = stage.t >= tales[n].len;
      next();
    });
    return { skip: () => stage.skip() };
  });

// ── after a lost night. The number: how many nights must be won before this is remembered
const MEMORIES = [
  [0, 'He never said I drew it badly. He said, again.'],
  [0, 'Draw the ring. Close it. Look up.'],
  [0, 'The hat was too big for me. It still is, a little.'],
  [0, 'He used to say: the dark is only a sheet of paper.'],
  [0, 'Powder is patient, he said. Be patient too.'],
  [0, 'When I fell as a child, he waited until I stood.'],
  [0, 'I asked him how it works. He said: first look up, then ask.'],
  [0, 'I could smell the powder in his sleeves for years.'],
  [0, 'A ring wants to be closed. I had to learn that.'],
  [1, 'His mark was on every one of them. I began to look for it.'],
  [1, 'Someone had painted their faces with great care.'],
  [1, 'They never struck when I stood in the dark.'],
  [1, 'He made toys in winter, when no one wants fireworks.'],
  [2, 'The hills had nails in them.'],
  [2, 'Behind the scenery it was very quiet.'],
  [2, 'I found a very small shoe by the river.'],
  [3, 'I slept badly after that. He was so small.'],
  [3, 'A big shadow needs only a small lamp.'],
  [3, 'I was afraid of the dark too, once. He lit a candle.'],
  [4, 'Two tracks in the snow. I thought of them often.'],
  [4, 'He had left me the hat. He had meant me to come.'],
  [5, 'I kept one paper boat. I have it still.'],
  [5, 'A hundred nights he had asked for the sky.'],
  [5, 'Do not be angry with him, the last boat said.'],
  [6, 'The night belongs to everyone again.'],
];
const lostLine = () => {
  const n = save.get('tale.lost', 0);
  save.set('tale.lost', n + 1);
  if (n % 2 || (hasScreen && stage.auto && memoryNow())) return ''; // only sometimes, and not when a whole memory comes
  const won = Object.keys(places).filter((id) => save.get('best.' + id + '.won', 0) > 0).length,
    l = MEMORIES.filter((q) => q[0] <= won),
    // the newest first, and none twice before all were there
    told = save.get('tale.told', []),
    left = l.filter((q) => !told.includes(q[1])),
    q = (left.length ? left : l).reduce((a, b) => (b[0] > a[0] ? b : a));
  save.set('tale.told', left.length ? [...told, q[1]] : [q[1]]);
  return q[1];
};
