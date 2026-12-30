// ───────── the first steps: nobody is told anything as long as he finds out by himself. The gold circle on the ground shows where to run.
// Only whoever has not done a thing for `HELP` seconds in which he could have done it gets one line, gone as soon as it is done, never again.
const HELP = { run: 2.5, ring: 12, strike: 5, spark: 14, dash: 4, long: 9, jade: 25, foot: 8 };
const steps = (() => {
  const seen = (k) => save.get('seen.' + k, false),
    done = (k) => {
      // the hero on the title runs and closes rings too: that is not the player
      if (seen(k) || state === 'title' || botOn) return;
      save.set('seen.' + k, true);
      if (now === k) clear();
    };
  let now = '',
    t = {}, // so many seconds he could have done it, for each step
    last = 0,
    dt = 0,
    from = 0,
    x0 = 0,
    z0 = 0,
    wait = 0,
    still = 0,
    blows = 0, // that have hit somebody
    html = '';
  const box = el.help;
  function clear() {
    now = '';
    html = '';
    wait = run + 0.7;
    show(box, false);
  }
  function put(k, h, at) {
    if (now === k && html === h) return;
    if (now !== k) from = run;
    now = k;
    html = h;
    box.className = 'hide ' + k + (at ? ' athero' : '');
    box.style.transform = '';
    box.innerHTML = `<div class="hint">${h}</div>`;
    if (!at) paper.under(box.firstChild, { seed: k.length * 3, tear: 5, shadow: 0.3 });
    void box.offsetWidth;
    show(box, true);
  }
  const near2 = (r) => {
    let n = 0;
    near(hero.x, hero.z, r, (i) => (n += st[i] === 1 ? 1 : 0));
    return n;
  };
  // loose soldiers round him, and nothing that a dash would bounce off, and no red ground: only then is a dash the right thing
  const dashable = () => {
    let loose = 0,
      wall = 0;
    near(hero.x, hero.z, 5, (i) => {
      if (st[i] === 1 && !fm[i]) loose++;
      if (wallMan(i)) wall++;
    });
    return loose > 6 && wall < 3 && !omens.some((o) => inOmen(o, hero.x, hero.z, 1));
  };
  // could he do it just now, and has he not for long enough?
  const stuckOn = (k, could = true) => {
    if (could) t[k] = (t[k] || 0) + dt;
    return now === k || t[k] > HELP[k];
  };
  // checked about ten times a second
  function tick() {
    dt = clamp(run - last, 0, 0.5);
    last = run;
    // the cards, the first meetings (pages/meet.js), an order and the open heart of a giant have the word; when the night is won or a scene is on, nobody needs a hint
    // a giant is out of breath, a part of him glows, and nobody draws round it
    const foot = !botOn && glowing();
    if (foot && stuckOn('foot') && !pending && winT < 0 && !stage.on && !stage.noting && !meeting.on) {
      put('foot', `Draw round the glowing ${foot.word}`);
      // never on the heart, nor on the circle to be drawn round: then the words stand at the top
      const e = box.firstChild,
        top = innerHeight - 96 * wordSize() - e.offsetHeight;
      if (wordsOnHeart(foot.g, foot.m, top, e.offsetWidth / 2)) box.classList.add('high');
      return;
    }
    if (now === 'foot') clear();
    if (pending || botOn || winT >= 0 || stage.on || (typeof meeting !== 'undefined' && meeting.on) || orderSign.on || stage.noting || saying() || giants.some(giantOpen)) return box.classList.contains('hide') || show(box, false);
    if (now) show(box, true);
    if (!seen('run')) {
      if (run < still) {
        x0 = hero.x;
        z0 = hero.z;
      }
      if (hypot(hero.x - x0, hero.z - z0) > 3.2) return done('run');
      if (!stuckOn('run')) return;
      const s = (d) => `<span class="${d}">${hands.sign(d)}</span>`;
      if (hands.last === 'touch') put('run', '<span class="thumb"></span>', true);
      else if (hands.last === 'pad') put('run', '<span class="stick"></span>', true);
      else if (hands.last === 'mouse') put('run', '<span class="hold">Hold to run</span>', true);
      else put('run', s('up') + s('left') + s('down') + s('right'), true);
      return;
    }
    if (run < wait) return;
    if (!seen('ring')) return stuckOn('ring') && put('ring', dir.lesson ? 'Run round them, back to your line' : 'Run a circle, back to your line');
    if (!seen('strike') && typeof strike === 'function') {
      if (stuckOn('strike', near2(3) > 3))
        put('strike', { touch: 'Tap on the right to strike', mouse: 'Click to strike' }[hands.last] || `${hands.sign('strike')} Strike`);
      return;
    }
    if (!seen('spark') && stuckOn('spark', hero.ember >= 3) && hero.ember >= 3) return put('spark', 'Three sparks: a wider ring');
    if (now === 'spark') clear();
    if (!now && tellTop.on) return; // one thing to read at a time
    if (!seen('dash')) {
      if (stuckOn('dash', hero.cont > 2) && dashable()) put('dash', { mouse: 'Right click to dash', touch: 'Tap the seal to dash' }[hands.last] || `${hands.sign('dash')} Dash`);
      else if (now === 'dash' && run - from > 1.2) clear();
      return;
    }
    // the line has an end: said once, at his feet, when its old end goes out for the first time
    if (!seen('long')) {
      const p = line.pts,
        full = p.length > 2 && p[p.length - 1][3] - p[0][3] > line.max - 1.5;
      if (now === 'long') {
        if (run - from > 3.2) done('long');
        return;
      }
      if (stuckOn('long', full) && full) return put('long', '<span class="hold">Close the ring</span>', true);
    }
    if (!seen('jade')) {
      if (dueFor > 0) return now === 'jade' && clear(); // enough of it: the choice waits already
      if (stuckOn('jade', gems.length > 12)) put('jade', 'Pick up the green jade');
      return;
    }
    // not before one has seen it stand
    if (now === 'giant' && (stage.on || giants.some((g) => g.alive && (SAFE[g.mode] || g.t < HUSH)))) {
      from = run;
      return show(box, false);
    }
    if (now === 'giant' && run - from > 14) return done('giant');
    if (now === 'giant') put('giant', 'Draw round ' + (giants[0]?.K.fight?.glows === 'foot' ? 'its feet' : 'the part that glows'));
  }
  const begun = () => {
    last = 0;
    t = { run: t.run };
    x0 = hero.x;
    z0 = hero.z;
    wait = still = 0;
    now = '';
    show(box, false);
  };
  on('begin', begun);
  // whoever looks for the keys for the first time is not hurt meanwhile
  on('step', () => !seen('run') && !botOn && hasScreen && state === 'play' && run < 25 && (hero.inv = max(hero.inv, 0.1)));
  on('fall', () => ((now = ''), show(box, false)));
  on('ring', () => (done('ring'), now === 'long' && done('long')));
  on('shut', () => (t.foot = 0));
  // a dash counts only after the ring was learned; before, it is somebody pressing keys to begin. It is not running either
  on('dash', () => {
    if (seen('ring')) done('dash');
    if (!seen('run')) still = run + 0.5;
  });
  on('struck', (s) => s.hits && ++blows >= 3 && done('strike'));
  on('ringblast', (b) => b.ember >= 3 && done('spark'));
  on('chose', () => done('jade'));
  on('giantrise', () => {
    // the first meeting explains him (pages/meet.js); this is for whoever has switched those off
    if (!seen('giant') && state === 'play' && opt('nomeet')) {
      clear();
      now = 'giant';
      from = run;
      html = '';
    }
  });
  on('giantfall', () => done('giant'));
  return {
    tick,
    clear,
    // a step that nobody does must not hold up everything else that is to be explained
    get busy() {
      return !!now && run - from < 7;
    },
    follow(X, Y) {
      if (now && box.classList.contains('athero')) box.style.transform = `translate(${X | 0}px,${Y | 0}px)`;
    },
  };
})();
