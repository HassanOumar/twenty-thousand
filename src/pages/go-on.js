// ───────── while something is shown (a scene of the tale, the sky after a night) a small slip says how to go on. Not at once: first the picture.
if (hasScreen) {
  const slip = document.createElement('div');
  slip.id = 'goon';
  slip.className = 'hide';
  document.body.appendChild(slip);
  let since = 0,
    hands0 = '';
  // while a giant shows itself the hero still runs: the keys for running and the taps for dashing are his. There the slip itself can be touched
  // or clicked; with keys it is only shown when the scene is a long one
  const soft = () => stage.on && stage.soft,
    showing = () =>
      (stage.on && !stage.leaving && (!stage.soft || /touch|mouse/.test(hands.last) || (hands.last !== 'pad' && tales[stage.name].len > 6))) ||
      (endNow && typeof endNow.skip === 'function');
  for (const n of ['pointerdown', 'touchstart'])
    slip.addEventListener(
      n,
      (e) => {
        if (!soft()) return;
        e.stopPropagation();
        if (e.cancelable) e.preventDefault();
        stage.skip();
      },
      { passive: false },
    );
  const sign = () =>
      hands.last === 'touch' ? 'Tap' : hands.last === 'mouse' ? 'Click' : hands.last === 'pad' || soft() ? hands.sign('ok') : '<kbd>Space</kbd>',
    words = () =>
      stage.on && stage.paged >= 0
        ? `<div>${sign()} next picture<span class="hold">Hold to skip the story<i></i></span></div>` // the line under it grows while one holds
        : `<div>${sign()}${soft() && /touch|mouse/.test(hands.last) ? ' here' : ''} to skip</div>`;
  setInterval(() => {
    $('#tdash').style.visibility = stage.on && !stage.soft ? 'hidden' : ''; // the seal for the dash does not lie on a picture of the tale
    const on = showing() && !pages.at,
      t = performance.now(),
      paged = on && stage.on && stage.paged >= 0;
    if (!on) since = 0;
    else if (!since) since = t;
    const up = on && t - since > (paged || soft() ? 1200 : 2600),
      how = hands.last + soft() + paged;
    if (up && hands0 !== how) {
      hands0 = how;
      slip.style.pointerEvents = soft() ? 'auto' : 'none';
      slip.innerHTML = words();
      paper.under(slip.firstChild, { seed: 12, tear: 4, shadow: 0.25 });
    }
    slip.classList.toggle('up', paged); // the sentences need the whole width below
    if (paged) slip.style.setProperty('--h', stage.paged);
    show(slip, up);
  }, 60);
}
