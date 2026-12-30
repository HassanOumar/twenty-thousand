// ───────── the clock
let last = performance.now(),
  acc = 0,
  fr = 0,
  simMs = 0,
  heldAt = 1; // where between two steps the picture was drawn: it stays there while the picture holds
const stat = { ms: 16.7, sim: 0, cpu: 0 };
// one picture; when something goes wrong in the middle of it, the next one begins on a clean table
function picture(dt, al) {
  try {
    draw(dt, al);
  } catch (e) {
    oops(e, 'draw');
    live = unseen = false;
    for (const c of [gl.BLEND, gl.SCISSOR_TEST, gl.POLYGON_OFFSET_FILL]) gl.disable(c);
    for (const c of [gl.DEPTH_TEST, gl.CULL_FACE]) gl.enable(c);
    gl.depthMask(true);
    gl.colorMask(true, true, true, true);
    gl.depthRange(0, 1);
    safely(() => load.end());
  }
}
// Before the first picture of a place: which programs does it need? Until they are there one sees what was there before, and when that takes longer, a
// sheet of paper on which a ring of ink turns (#opening in body.html; at the very first start it is painted before this script begins). What can appear only later
// is ordered then and tried out when all of it is there, one thing in each picture. So no picture waits for a program.
const opening = { place: null, needs: [], from: 0, at: 0, pictures: 0, tried: false, steps: 80, sheet: true };
function openingSheet(v) {
  if (opening.sheet === v) return;
  opening.sheet = v;
  $('#opening').classList.toggle('gone', !v);
}
function risen() {
  const t = performance.now(),
    title = state === 'title',
    key = title ? 'title' : place.id;
  if (opening.place !== key) {
    // the hero alone needs pAct, and it takes the longest: at the title he comes a moment after the others, at the very first start that is a second
    const needs = rehearse(() => draw(0, 1)).filter((p) => !title || p !== pAct);
    live = false;
    Object.assign(opening, { place: key, needs, from: t, at: 0, pictures: 0, tried: false });
  }
  if (opening.at) return true;
  while (opening.needs.length && performance.now() - t < 12) {
    const k = opening.needs.findIndex((p) => p.done());
    if (k < 0) break;
    opening.needs.splice(k, 1)[0].ready();
  }
  if (opening.sheet && chores.length) return (safely(chores.shift()), false); // a little longer with the turning ring is better than a title that jerks
  if (opening.needs.length && t - opening.from < 15000) {
    if (t - opening.from > 250) openingSheet(true);
    return false;
  }
  opening.at = t;
  openingSheet(false);
  return true;
}
function prepare() {
  const all = settle();
  if (load.warmed === place.id) return;
  opening.pictures++;
  if (chores.length && opening.pictures > 1) return safely(chores.shift());
  if (!opening.tried) rehearse(warm);
  else if (all) return safely(warm);
  opening.tried = true;
  load.warmed = null;
}
function frame(now) {
  requestAnimationFrame(frame);
  const raw = max(0, now - last), // after a slow start the first picture's time lies before `last`; a negative step threw the camera far away
    dt = min(0.1, raw / 1000);
  last = now;
  if (theChip.lost) return; // look/chip.js
  const t0 = performance.now();
  hands.poll();
  safely(() => pages.tick(dt));
  if (pages.covers) {
    // the scroll hides the battle: nothing to reckon, nothing to draw
    if (fr++ % 6 === 0) snd.tickMusic();
    return;
  }
  if (!risen()) return;
  prepare();
  if (state !== 'pause') {
    const ts = pending ? 0 : slow;
    acc += dt * ts;
    let n = 0;
    while (acc >= 1 / 60 && n < 4) {
      acc -= 1 / 60;
      n++;
      safely(step, 1 / 60);
      if (pending) break;
    }
    if (state === 'title' && opening.steps-- > 0) safely(step, 1 / 60); // the battle of the title is already on its way
    if (n === 4 || pending) acc = min(acc, 1 / 60);
    if (hurtFx > 0.02) snd.hurt();
    const t1 = performance.now();
    stat.sim += ((n ? (t1 - t0) / n : stat.sim) - stat.sim) * 0.06;
    if (stop <= 0) heldAt = clamp(acc * 60, 0, 1);
    picture(dt, heldAt);
    stat.cpu += (performance.now() - t0 - stat.cpu) * 0.06;
  } else picture(0, 1);
  safely(follow);
  if (fr++ % 6 === 0) {
    safely(hud);
    snd.tickMusic();
  }
  if (raw < 120) stat.ms += (raw - stat.ms) * 0.05;
  if (!document.hidden && !building.length) load.tune(raw, now); // while programs are being built, late pictures say nothing about the chip
}
prog.later = false; // look/strokes.js
state = 'title';
size();
// the title shows the place where one was last (pages/map.js has put it into `night`)
setPlace(hasScreen && places[night.id] ? night.id : 'pit');
reset(true);
if (place.id === 'pit') Object.assign(hero, { x: 4, z: 2 });
if (hasScreen) {
  // the sooner the programs are ordered, the sooner they are there
  cam.x = hero.x - 15;
  cam.z = hero.z;
  safely(risen);
}
for (let k = hasScreen ? 80 : 0; k < 100; k++) step(1 / 60);
cam.x = hero.x - 15;
cam.z = hero.z;
openTitle();
if (hasScreen) chores.push(() => snd.early());
requestAnimationFrame(frame);
const TT = (window.TT = {
  stat,
  hero,
  get s() {
    return {
      state,
      run,
      kills,
      level,
      nA,
      standing,
      visible,
      scale,
      W,
      H,
      hp: hero.hp,
      lv,
      combos: [...combos],
      topBlow,
      sh: shots.length,
      fu: fuses.length,
      ge: gems.length,
      li: iLight.n,
    };
  },
  bot(v) {
    botOn = v;
  },
  give(o, l, t) {
    lv = { rockets: 1, ...o };
    level = l || level;
    joinPairs(true);
    if (t) {
      run = t;
      for (let i = 0; i < nA; i++) if (wake[i] < t) rouse(i);
    }
    own();
  },
  play(sec, every = 20) {
    const log = [];
    let nx = run + every;
    const end = clk + sec;
    while (clk < end && state === 'play') {
      step(1 / 60);
      if (run > nx) {
        nx += every;
        log.push([run | 0, kills, level, hero.hp | 0, nA]);
      }
    }
    return log;
  },
  begin,
  // for tests: run any code inside the game, TT.eval('hero.hp')
  eval: (c) => eval(c),
});
