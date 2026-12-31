// ───────── the tale inside the night: one short line at a quiet moment, once and never again; and a piece of my master's sleeve in every place, as a trail.

// ── a line waits until there is nothing else to read or to decide, and is dropped when that takes too long. whisper(name, text): name = its place in the save
const whispers = [];
// `quick`: it belongs to what happens just now, so it comes before the others, and not after 20 seconds; `times`: so often in a life; `sec`: so long it stands there
function whisper(name, text, wait = 0.6, { quick = false, times = 1, sec = 5.2 } = {}) {
  if (!hasScreen || !stage.auto || botOn || night.kind !== 'night' || +save.get('tale.said.' + name, 0) >= times) return;
  if (whispers.some((w) => w.name === name)) return;
  whispers[quick ? 'unshift' : 'push']({ name, text, quick, sec, at: run + wait, until: run + (quick ? 20 : 26) });
}
{
  let busy = -99, // until then something of ours stands there
    said = null, // the last one
    read = 0; // before that moment (of the real clock, as the strip has it) nobody can have read it, and the next one waits
  // `meeting.free` (pages/meet.js): nothing is explained just now and there is no great moment of the place
  const quiet = () => meeting.free && performance.now() - sayT > 2600 && el.help.classList.contains('hide') && !pages.at && hero.alive && winT < 0;
  let over = false; // the hat is back: what was said about its loss goes, as soon as it could be read
  on('reset', () => ((whispers.length = 0), (busy = -99), (read = 0), (said = null), (over = false)));
  on('hat', (h) => {
    for (let k = whispers.length; k--;) if (whispers[k].quick) whispers.splice(k, 1); // what is not said by now is no longer true
    if (!h.on) return;
    over = !!said?.quick && stage.noting;
  });
  on('step', () => {
    if (tick % 6) return;
    const t = performance.now();
    if (said && t < read && !stage.noting) {
      // a danger took its place too soon: it does not count, and comes again if it is still true
      save.set('tale.said.' + said.name, +save.get('tale.said.' + said.name, 1) - 1);
      if (!said.quick || (hero.hat && !over && (said.name === 'hat-taken') === hero.hat.by >= 0))
        whispers.unshift({ ...said, at: run + 3, until: run + 20 });
      busy = -99;
      read = 0;
      said = null;
      over = false;
    }
    if (over && t > read) {
      stage.noteOff();
      over = false;
      said = null;
    }
    const w = whispers[0];
    if (!w || t < read || run < (w.quick ? w.at : max(busy, w.at))) return;
    if (run > w.until) return void whispers.shift();
    if (w.quick ? stage.on || pending || pages.at || !hero.alive : !quiet()) return;
    // above a hint, if one stands there. When something else stands there to be read it tries again, until it is too late; then it is not told and comes the next time
    if (!stage.note(w.text, w.sec, { at: [0.5, w.quick ? 0.76 : el.help.classList.contains('hide') ? 0.83 : 0.74], size: 40, slip: true })) return;
    whispers.shift();
    save.set('tale.said.' + w.name, +save.get('tale.said.' + w.name, 0) + 1);
    busy = run + w.sec + 1.8;
    read = t + 800 * w.sec;
    said = w;
    over = false;
  });
}
on('ringblast', (b) => state === 'play' && b.kills >= 90 && !b.soft && whisper('ring', 'My master taught me this ring.', 1.6));
// a painted hill goes over (places/painted-hills.js). Whoever knows whose they are asks no more
on(
  'hillfalls',
  () => state === 'play' && !save.get('tale.seen.after-town', false) && whisper('hill', 'These hills are only boards. Who painted them?', 1.4),
);

// ── my master's hat: it flies, a soldier has it (the first two times, long enough to read), it is mine again (once)
on('hat', (h) => {
  if (state !== 'play' || h.how === 'time' || !voice.HAT[h.at]) return;
  if (h.at === 'back') whisper('hat-back', voice.HAT.back);
  else whisper('hat-' + h.at, voice.HAT[h.at], 0.2, { quick: true, times: 2, sec: 3 });
});
// ── the last words of a captain stand where he fell. Event `captain` { at, x, z, falls } (night/captain.js), falls from voice.captain()
on('captain', (c) => {
  if (c.at !== 'falls' || !hasScreen || botOn || state !== 'play' || !c.falls || stage.on) return;
  const [X, Y] = onScreen(c.x, 3, c.z);
  stage.note(`“${c.falls}”`, 3.4, {
    at: [clamp(X / innerWidth, 0.2, 0.8), clamp(Y / innerHeight, 0.2, 0.74)],
    size: 36,
    slip: true,
  });
});

// ── the sleeve: he tears off a strip in every place and ties it to a broken spear. The first one is the thing to find in the first night
const SLEEVE = {
  pit: [12.6, 14.5, 'A piece of my master’s sleeve. He came this way!'],
  river: [-6, -13, 'Another piece of my master’s sleeve. It is a trail.'],
  town: [-16, 14, 'My master tied this knot. So his hands were free.'],
  wall: [-14, -30, 'Blue cloth in the snow. My master wants me to follow.'],
  harbour: [-15, 30, 'The last piece of my master’s sleeve. He must be near.'],
};
const sleeve = { on: false, x: 0, z: 0, t: 0 };
{
  const mine = new Inst(1, 2),
    band = hasScreen && new Inst(5, 2);
  let pole = null,
    cloth = null,
    gone = 0;
  on('reset', () => {
    const s = SLEEVE[place.id];
    sleeve.on = !!s && state === 'play' && night.kind === 'night' && !save.get('tale.said.sleeve-' + place.id, false);
    gone = 0;
    if (!s) return;
    // the nearest open ground
    for (let k = 0; k < 60; k++) {
      sleeve.x = s[0] + cos(k * 2.4) * 0.45 * sqrt(k);
      sleeve.z = s[1] + sin(k * 2.4) * 0.45 * sqrt(k);
      if (openGround(sleeve.x, sleeve.z, 0.6)) break;
    }
  });
  on('step', () => {
    if (!sleeve.on || tick % 4 || gone || !hero.alive || botOn) return;
    if (hypot(hero.x - sleeve.x, hero.z - sleeve.z) > 2.3) return;
    gone = clk;
    snd.play('chime', { v: 0.7, x: sleeve.x });
    emit('taletheme', { who: 'master', len: 4 });
    whisper('sleeve-' + place.id, SLEEVE[place.id][2], 0.3);
    for (let k = 0; k < 14; k++)
      part(sleeve.x + rr(-0.3, 0.3), 1.5, sleeve.z, rr(-1.5, 1.5), rr(1, 4), rr(-1.5, 1.5), 0.9, 0.13, 0, 0, 5, 0.6, 1.4, 4);
  });
  if (hasScreen) {
    const make = () => {
      const m = new Mesh();
      m.box(0, 0.85, 0, 0.045, 0.85, 0.045, 0, 6).box(0.02, 1.62, 0, 0.07, 0.05, 0.07, 0, 5);
      m.spike([0, 1.66, 0], [0.12, 1.86, 0.03], 0.05, 0, 6);
      pole = m.done(mine);
      // a strip of cloth: `wave` in the shader lets the far end fly
      const c = new Mesh();
      for (let k = 0; k < 7; k++) {
        const y = (q) => 1.58 - 0.045 * q - 0.012 * q * q,
          w = (q) => 0.2 - 0.012 * q;
        for (const s of [0, 0.12])
          c.quad(
            [0.03 + s, y(k) + w(k), -0.24 * k],
            [0.03 + s, y(k) - w(k), -0.24 * k],
            [0.03 + s, y(k + 1) - w(k + 1), -0.24 * (k + 1)],
            [0.03 + s, y(k + 1) + w(k + 1), -0.24 * (k + 1)],
            5,
          );
      }
      cloth = c.done(band);
    };
    const put = () => {
      const fade = gone ? clamp(1 - (clk - gone) / 0.7, 0, 1) : 1;
      if (gone && !fade) sleeve.on = false;
      mine.d.set([sleeve.x, 0, sleeve.z, 1.15, 0.4, 0, 0.09, 0]);
      mine.n = 1;
      band.d.set([sleeve.x, gone ? (1 - fade) * 2.5 : 0, sleeve.z, 1.15 * fade, 0.9 + 0.2 * sin(clk * 0.7), 0, 0.05 * sin(clk * 2.1), 1.5]);
      band.n = 1;
      mine.send();
      band.send();
    };
    on('drawShadow', (SM) => {
      if (!sleeve.on) return;
      if (!pole) make();
      put();
      pToyS.use({ uVP: SM });
      pole.draw(1);
      cloth.draw(1);
    });
    on('drawSolid', (C) => {
      if (!sleeve.on || !pole) return;
      gl.disable(gl.CULL_FACE);
      pToy.use({ ...C, uP1: PIG.vermilion, uP2: PIG.gold, uP3: PIG.malachite, uP4: PIG.rose, uP5: [0.1, 0.32, 0.85] });
      pole.draw(1);
      cloth.draw(1);
      gl.enable(gl.CULL_FACE);
    });
    on('lights', () => {
      if (!sleeve.on || gone) return;
      const f = 0.8 + 0.2 * sin(clk * 2.4);
      light(sleeve.x, sleeve.z, 5, 1.8, 0.5 * f, 1.1 * f, 2.6 * f, 0);
      if (iGem.n < 2590) iGem.d.set([sleeve.x, 2.25, sleeve.z, -0.3 * f], iGem.n++ * 4);
    });
  }
}
