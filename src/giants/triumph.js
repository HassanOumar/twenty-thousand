// ───────── a giant has fallen, and the night goes on: a moment that belongs to the hero. Whoever it was built of lies still, nobody strikes, stabs or steals for
// TRIUMPH.hush seconds (still() in night/danger.js), the look goes up as when it rose, one shell opens above, and its name is written. Then the army moves again.
// `triumph.lie`: seconds for which the thrown ones stay on their backs (flyStep in giants/bodies.js)
const TRIUMPH = { hush: 5, lie: 3, look: [0.5, 2.2], tip: 0.3, up: 4.5, words: 0.7, shell: 0.35, climb: 0.9 };
const NIGHTFIRE = { pit: 'gold', river: 'malachite', town: 'rose', wall: 'indigo', harbour: 'malachite', palace: 'gold' };
const triumph = { t: -1, lie: 0, lift: 0, x: 0, z: 0, name: '', open: false, said: false };
on('reset', () => Object.assign(triumph, { t: -1, lie: 0, lift: 0 }));
on(
  'giantfall',
  (g) => {
    if (state !== 'play' || winT >= 0) return; // the last one ends the night: that has its own sky (story/sky.js)
    Object.assign(triumph, { t: 0, lie: TRIUMPH.lie, x: g.ends?.X ?? g.x, z: g.ends?.Z ?? g.z, name: g.name, open: false, said: false });
    for (let k = omens.length; k--;) if (!omens[k].soft && !omens[k].flood) omens.splice(k, 1);
    for (let k = rings.length; k--;) if (!rings[k].mine) rings.splice(k, 1);
    stepBack(TRIUMPH.hush, 8);
  },
  60, // after win() in night/scenes.js, which decides whether it was the last one
);
on('step', (dt) => {
  const q = triumph;
  if (q.t < 0 || state !== 'play' || winT >= 0) return void (q.t = -1);
  q.t += dt;
  q.lie = max(0, q.lie - dt);
  holdBreath(0);
  if (!q.said && q.t > TRIUMPH.words) {
    q.said = true;
    if (q.name) say(q.name + ' has fallen');
  }
  // over the place where it stood, but never so far off that the hero does not see it
  const T = q.t - TRIUMPH.shell,
    d = max(1, hypot(q.x - hero.x, q.z - hero.z) / 20);
  if (T > 0 && !q.open) {
    const u = min(1, T / TRIUMPH.climb),
      x = hero.x + (q.x - hero.x) / d,
      z = min(hero.z + (q.z - hero.z) / d, hero.z - 5),
      y = 23 * (1 - (1 - u) ** 2),
      c = pigment(NIGHTFIRE[place.id] || 'gold');
    part(x + 0.25 * sin(T * 21), y, z, 0, -1.5, 0, 0.6, 0.24, 0, 1, 2, 7, 4.8, 2);
    if (u >= 1) {
      q.open = true;
      openShell(x, y, z, c);
    }
  }
  if (q.t > TRIUMPH.hush) q.t = -1;
});
// one large, calm flower: two shells of slow sparks that hang and sink like willow twigs. It lights nothing up
function openShell(x, y, z, c) {
  const wide = max(1, cam.D / 50);
  for (let k = 0; k < 260; k++) {
    const u = 1 - (2 * (k + 0.5)) / 260, // evenly over a ball
      a = k * 2.39996,
      q = sqrt(1 - u * u),
      inner = k % 4 === 0,
      v = (inner ? 13 : 25) * rr(0.94, 1.06),
      w = inner ? 4 : 0.8;
    part(
      x, y, z, cos(a) * q * v, u * v + 1.5, sin(a) * q * v, rr(2.4, 3.6), (inner ? 0.2 : 0.27) * wide, 0, 1.9, 1.5, c[0] * c[0] * 11 + w, c[1] * c[1] * 11 + w, c[2] * c[2] * 11 + w,
    ); // prettier-ignore
  }
  if (!snd.on) return;
  // as in the sky after a night (`shell` in sound/after.js): a great drum far below, and a rain of sparks
  const t = snd.now() + 0.005,
    pan = clamp((x - cam.x) / 40, -0.6, 0.6);
  snd.hit('boom3', { t, v: 0.85, up: score.tuneTo(26), pan: 0.6 * pan, bus: 'far', imp: 18 });
  snd.hit('crackle', { t: t + 0.12, v: 0.15, up: -7, att: 0.3, len: 2.4, pan, bus: 'far', imp: 6 });
  snd.hit('hiss', { t: t + 0.05, v: 0.06, up: -6, att: 0.5, len: 2.6, pan, bus: 'far', imp: 5 });
}
// the look goes up and comes back, softly; the hero stays in the picture and can be steered
on(
  'step',
  (dt) => {
    const q = triumph,
      up = q.t > TRIUMPH.look[0] && q.t < TRIUMPH.look[1] ? 1 : 0;
    if (!up && q.lift <= 0) return;
    q.lift += (up - q.lift) * (1 - exp(-(up ? 3.2 : 1.7) * dt));
    if (!up && q.lift < 0.004) q.lift = 0;
  },
  61,
);
