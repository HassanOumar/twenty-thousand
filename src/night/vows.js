// ───────── vows: rules that make a night harder. VOWS[name] = { name, line (what it does, for the player), worth, open(), step(dt) }
//   vowed('bare')   is it kept tonight?       vowWorth()   how much more such a night is worth (1 = nothing)
// `worth` is added to the reward; a function here is all there is to a rule, so that a new one is quickly made.
const VOWS = {
  bare: { name: 'No weapons', line: 'Only your brush and your rings.', worth: 0.6 }, // weapons() asks for it
  short: { name: 'Short line', line: 'Your line is a third shorter.', worth: 0.3, step: () => (line.max = min(line.max, lineFull() * 0.67)) },
  brittle: { name: 'Half health', line: 'You have only half of your health.', worth: 0.4, open: () => (hero.max = hero.hp = hero.max / 2) }, // and a heavy blow may take two thirds of it: night/danger.js
  thirst: {
    name: 'Open wounds',
    line: 'Lost health does not come back by itself.',
    worth: 0.3,
    open: () => (dir.low = 1e9),
    // only a shrine or a choice, which give much at once, bring health back
    step() {
      if (hero.hp > dir.low && hero.hp - dir.low < 5) hero.hp = dir.low;
      dir.low = hero.hp;
    },
  },
  brooms: { name: 'Many sweepers', line: 'All night they come and sweep your line away.', worth: 0.25, step: every20((t) => t > 24 && scene('sweepers', { n: 3 }), 24) },
  rain: {
    name: 'Rain',
    line: 'There is water everywhere. Your line does not hold in it.',
    worth: 0.3,
    step: every20(
      () =>
        omen({
          x: within(hero.x + rr(-11, 11), 6),
          z: within(hero.z + rr(-8, 8), 6),
          r: rr(2, 3.2),
          dur: 1.6,
          soft: 1,
          f: (o) => puddle(o.x, o.z, o.r, 9),
        }),
      3.2,
    ),
  },
  drums: { name: 'Drums', line: 'The drums never stop. All soldiers run faster.', worth: 0.35, open: () => (dir.quick = 1.25) },
  crowd: { name: 'More soldiers', line: 'There are 50% more soldiers.', worth: 0.35, open: () => (dir.more = 1.5) },
  heavy: { name: 'No dash', line: 'You cannot dash at all.', worth: 0.35, step: () => (hero.charges = 0) },
  twins: { name: 'Two giants', line: 'Two giants always come together.', worth: 0.4 }, // callGiant() asks for it
  hurry: { name: 'Fast night', line: 'Everything comes sooner.', worth: 0.3, open: () => (dir.haste = 1.35) },
  iron: { name: 'Many shields', line: 'Every second block carries shields.', worth: 0.35 }, // SCENE.march asks for it
};
// does something every so many seconds of the night
function every20(f, sec) {
  return () => {
    const k = floor(run / sec);
    if (k !== floor((run - 1 / 60) / sec)) f(run);
  };
}
let vowsNow = [];
const vowed = (name) => state !== 'title' && night.vows.includes(name);
const vowWorth = () => vowsNow.reduce((a, v) => a + v.worth, 1);
const lineFull = () => 64 + shop.adds('line');
on(
  'reset',
  (title) => {
    dir.quick = dir.more = dir.haste = 1;
    vowsNow = title ? [] : night.vows.map((n) => VOWS[n]).filter(Boolean);
    for (const v of vowsNow) v.open?.();
  },
  1,
);
