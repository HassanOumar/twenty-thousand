// ───────── the settings that make the picture easier: calm camera, fewer effects, brighter hero. Read on every change of a setting.
const comfort = (() => {
  const part0 = part,
    chip0 = chip;
  let mark = null;
  const set = () => {
    // fewer effects: every third bit of smoke or spark, every third splinter. The rings of light stay (type 3), they tell something
    part = opt('few') ? (x, y, z, a, b, c, life, size, type, ...more) => (type === 3 || R() < 0.34) && part0(x, y, z, a, b, c, life, size, type, ...more) : part0;
    chip = opt('few') ? (...a) => R() < 0.34 && chip0(...a) : chip0;
    if (hasScreen) show(el.mark, !!opt('bright'));
  };
  // calm: nothing shakes and nothing flashes
  on(
    'step',
    () => {
      if (!opt('calm')) return;
      shake = 0;
      whiteFx = min(whiteFx, 0.2);
      hurtFx = min(hurtFx, 0.35);
    },
    99,
  );
  // a ring of paper round his feet and a red mark above his hat
  function paint() {
    const c = el.mark,
      d = 2;
    c.width = 200 * d;
    c.height = 260 * d;
    const g = c.getContext('2d'),
      oval = (r) => Array.from({ length: 25 }, (_, k) => [100 + cos(k / 3.75) * r, 200 + sin(k / 3.75) * r * 0.62]);
    g.scale(d, d);
    for (const [col, w] of [[brush.INK, 19], [brush.PAPER, 12]]) brush.stroke(g, oval(74).map((p) => [...p, w]), { seed: 4, dry: 0.05, col });
    for (const [col, w] of [[brush.PAPER, 24], [brush.RED, 15]]) brush.stroke(g, [[76, 10, w * 0.8], [100, 40, w], [125, 8, w * 0.7]], { seed: 5, dry: 0.05, col });
    mark = true;
  }
  on('setting', set);
  set();
  return {
    follow(X, Y) {
      if (!opt('bright')) return;
      if (!mark) paint();
      const k = (onScreen(hero.x + 1, 0, hero.z)[0] - X) * 0.0185;
      el.mark.style.transform = `translate(${X}px,${Y}px) translate(-50%,-${(200 / 260) * 100}%) scale(${k.toFixed(3)})`;
    },
  };
})();
