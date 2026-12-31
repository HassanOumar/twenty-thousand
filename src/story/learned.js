// ───────── after a won night: one page with the way down, and in one short line what comes next (`WAY_SAID` in story/way.js). What has been learned, the scene before it has just told.
const placesWon = () => PLACES.filter((id) => save.get('best.' + id + '.won', 0) > 0).length;
if (hasScreen) {
  // the way down as it is painted in the tale `way-<n>`, moving
  const wayNow = (n, t) => {
    const s = tales['way-' + n];
    return stage.still((P) => (s ? s.draw(P, min(t, s.len)) : wayDown(P, t, { won: 6, line: 6, at: 5.9 })), 1100);
  };
  const redButton = () => paper.under(pages.leaf.querySelector('.acts .big'), { col: brush.RED, seed: 9, tear: 7, shadow: 0.35 });
  let t = 0,
    n = 0,
    next = null;
  const paint = () => {
    const c = pages.leaf.querySelector('canvas.big'),
      p = c && wayNow(n, t);
    if (!p) return;
    if (c.width !== p.width) [c.width, c.height] = [p.width, p.height];
    c.getContext('2d').drawImage(p, 0, 0);
  };
  const page = (pages.list.learned = {
    make(o) {
      n = o.n;
      next = o.next;
      t = 0;
      const s = phone.h;
      pages.leaf.innerHTML = `<div class="tell"><canvas class="big"></canvas><p class="now">${(WAY_SAID[n - 1] || 'We are all home.').replace('|', '<br>')}</p></div>
<div class="acts"><button class="go first big" data-do="on">${paper.word('Go on', Math.round(clamp(s * 0.043, 24, 52)), { col: '#f6ead0', seed: 3 })}</button></div>`;
      redButton();
      paint();
    },
    // a colour comes back up there, and I walk on to the next place
    tick(dt) {
      t += dt || 0.016;
      if (t < 9) paint();
    },
    now: () => ({ n, next }),
    back: () => page.does.on(),
    does: {
      on() {
        const f = next || (() => pages.open('map', { to: PLACES[n] }));
        next = null;
        f();
      },
    },
  });
}
