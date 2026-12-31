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
    }, true);
    return { skip: () => stage.skip() };
  });

// ── after a lost night. The number: how many nights must be won before this is remembered
const MEMORIES = [
  [0, 'When my ring went wrong, my master said only one word: again.'],
  [0, 'Draw the ring, he said. Close it. Then look up.'],
  [0, 'His hat was much too big for me. I wore it anyway.'],
  [0, 'The night is only black paper, my master said. Paint on it.'],
  [0, 'My first rocket did not fly. Neither did the next nine.'],
  [0, 'When I fell, he never scolded me. He waited until I stood.'],
  [0, 'I asked how fireworks work. He said: first look up, then ask.'],
  [0, 'His sleeves always smelled of gunpowder. I missed that most.'],
  [0, 'An open ring is only a line, he told me. Close it.'],
  [0, 'Somewhere below, my master was waiting. So I went down again.'],
  [1, 'My master’s mark was on every soldier. I did not want to believe it.'],
  [1, 'Every soldier had a painted face. Somebody had taken great care.'],
  [1, 'All winter my master had painted small faces. I never asked him why.'],
  [2, 'I leaned against a hill. It was only wood and paint.'],
  [2, 'By the river I found a shoe. It was very small.'],
  [3, 'I could not sleep after that night. The Emperor was so small.'],
  [3, 'He had looked like a giant. It was only his shadow.'],
  [3, 'I was once afraid of the dark too. My master left a candle burning.'],
  [4, 'Two tracks in the snow, side by side. Nobody had dragged him away.'],
  [4, 'The blue cloth on the spears was from his sleeve. He wanted me to follow.'],
  [5, 'My master had sent me a hundred paper boats. I kept one.'],
  [5, 'Do not be angry with the boy, my master wrote.'],
  [5, 'The soldiers were never evil. They had only run to my light.'],
  [6, 'The night belongs to everyone again.'],
  [6, 'The boy still sleeps beside a small lamp. My master lights it for him.'],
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
