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
// `hold`: a page has laid the sheet itself and takes it away itself (pages/art.js)
const opening = { place: null, needs: [], from: 0, at: 0, pictures: 0, tried: false, steps: 80, sheet: true, hold: false, came: 0 }; // came: when the last program was there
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
  // At the title the sheet stays until the other programs are there as well, when that is soon: at every visit but the first the browser has kept them. While it
  // finishes them, it stands still for up to 0.4 s. When none has come for a moment, it has to build them, and that takes many seconds: then nobody waits for it
  opening.came ||= t;
  if (title && !dawn.k && hasScreen && load.warmed !== place.id && t - opening.came < 300 && t - opening.from < 3000) {
    if (t - opening.from > 250) openingSheet(true);
    while (building.length && performance.now() - t < 12) {
      const k = building.findIndex((b) => b.done());
      if (k < 0) break;
      building.splice(k, 1)[0].ready();
      opening.came = performance.now();
    }
    const under = building.filter((b) => b.ordered()).length;
    for (const b of building.filter((b) => !b.ordered()).slice(0, max(0, 4 - under))) b.order();
    if (!building.length) prepare();
    return false;
  }
  opening.at = t;
  if (!opening.hold) openingSheet(false);
  return true;
}
// At a first visit the programs take many seconds more. Until the browser keeps up, the battle of the title is a painting that stands still; then it comes to life
const dawn = { k: 0, even: 0, t: 0 }; // k: how fast it runs, 0 to 1; even: seconds without a late picture
function awake(raw) {
  if (dawn.k >= 1) return 1;
  if (state !== 'title') return (dawn.k = 1);
  const sec = min(raw, 100) / 1000;
  dawn.t += sec;
  dawn.even = raw > 24 ? 0 : dawn.even + sec;
  if (dawn.k || dawn.even > (building.length ? 0.8 : 0.15) || dawn.t > 5) dawn.k = min(1, dawn.k + sec / 0.7);
  return dawn.k;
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
  if (!risen()) {
    // the battle of the title is already on its way when the sheet lifts
    if (state === 'title') for (let k = 0; k < 2 && opening.steps > 0; k++, opening.steps--) safely(step, 1 / 60);
    return;
  }
  prepare();
  const alive = awake(raw);
  if (state !== 'pause') {
    const ts = pending ? 0 : slow * alive;
    acc += dt * ts;
    let n = 0;
    while (acc >= 1 / 60 && n < 4) {
      acc -= 1 / 60;
      n++;
      safely(step, 1 / 60);
      if (pending) break;
    }
    if (n === 4 || pending) acc = min(acc, 1 / 60);
    if (hurtFx > 0.02) snd.hurt();
    const t1 = performance.now();
    stat.sim += ((n ? (t1 - t0) / n : stat.sim) - stat.sim) * 0.06;
    if (stop <= 0) heldAt = clamp(acc * 60, 0, 1);
    picture(dt * alive, heldAt);
    stat.cpu += (performance.now() - t0 - stat.cpu) * 0.06;
  } else picture(0, 1);
  safely(follow);
  if (fr++ % 6 === 0) {
    safely(hud);
    snd.tickMusic();
  }
  if (raw < 120) stat.ms += (raw - stat.ms) * 0.05;
  if (!document.hidden) load.tune(raw, now, !!building.length);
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
  cam.x = hero.x + beside()[0];
  cam.z = hero.z + beside()[1];
  safely(risen);
}
for (let k = hasScreen ? 80 : 0; k < 100; k++) step(1 / 60);
cam.x = hero.x + beside()[0];
cam.z = hero.z + beside()[1];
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
