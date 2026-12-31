// ───────── a player made of rules, who draws rings: for tests and balance (TT.bot(true); botDumb = true only runs about), and the hero behind the title (showWay)
let plan = null,
  showBlows = 0, // seconds left for blows after a ring
  showRings = 0;
on('reset', () => ((plan = null), (showBlows = showRings = 0)));
on('ring', () => plan && (plan.done = true));
const crowdAt = (x, z) => (abs(x) > HALF - 2 || abs(z) > HALF - 2 ? 0 : cnt[clampCell(x, z)]);
function pickRing() {
  let best = 2,
    o = null;
  // a giant that can be ringed comes first
  for (const g of giants)
    for (const m of g.alive ? g.marks : [])
      if (hypot(m[0] - hero.x, m[1] - hero.z) < 16 && R() < 0.6)
        return { cx: m[0], cz: m[1], R: m[2] + 0.9, side: R() < 0.5 ? 1 : -1, t: 0, on: false, giant: true };
  for (let k = 0; k < 26; k++) {
    const R0 = rr(3, min(9, line.max / 7.4)),
      a = R() * TAU,
      d = rr(0.6, 1.25) * R0 + rr(0, 5),
      cx = hero.x + cos(a) * d,
      cz = hero.z + sin(a) * d;
    if (abs(cx) + R0 > HALF - 3 || abs(cz) + R0 > HALF - 3) continue;
    let s = 0,
      way = 0;
    for (let q = 0; q < 24; q++) {
      const b = (q / 24) * TAU,
        X = cx + cos(b) * R0,
        Z = cz + sin(b) * R0;
      way += crowdAt(X, Z) + (solid[clampCell(X, Z)] ? 60 : 0);
      s += crowdAt(cx + cos(b) * R0 * 0.35, cz + sin(b) * R0 * 0.35) * 0.3 + crowdAt(cx + cos(b) * R0 * 0.72, cz + sin(b) * R0 * 0.72) * 0.7;
    }
    s = ((s / 24) * PI * R0 * R0 - way * 1.4 * (R0 / 5)) / (8 + abs(d - R0) + TAU * R0);
    if (s > best) {
      best = s;
      o = { cx, cz, R: R0, side: R() < 0.5 ? 1 : -1, t: 0, on: false };
    }
  }
  return o;
}
// What he leaves his ring for: the open heart of a giant, the thing of an order, a captain on his knees
function botJob() {
  const g = giants.find((q) => q.alive && q.heart > 0 && q.core);
  if (g) return [g.core[0], g.core[1], 1.5];
  const o = orders.now,
    c = dir.captain;
  if (c?.open > 0) return [c.x, c.z, 1.8];
  if (o?.id === 'circle') return [o.x + sin(o.thin ?? 0) * (o.r + 5), o.z + cos(o.thin ?? 0) * (o.r + 5), 1];
  return o ? [o.x, o.z, (o.r || 1.5) + 1.6] : null;
}
// His hand on the brush, about as good as that of somebody who plays for the first time: he strikes what is near, and gets through every third heavy blow
let botThrough = null;
on('step', () => {
  if (!botOn || botDumb || state !== 'play' || !hero.alive) return;
  const h = hero,
    o = omens.find((q) => q.blow && inOmen(q, h.x, h.z, 0.4)),
    b = giants.find((g) => g.alive && g.blow && !g.blow.landed && underBlow(g.blow))?.blow,
    it = b || o,
    left = b ? b.wait : o ? o.dur - o.t : 9;
  if (it && it !== botThrough && left < 0.14) {
    botThrough = it;
    if (R() < 0.35) dash2(Math.atan2(h.vz, h.vx));
  }
  if (tick % 5) return;
  const j = botJob();
  let n = 0;
  near(h.x, h.z, 3, (i) => st[i] === 1 && n++);
  if ((j && hypot(j[0] - h.x, j[1] - h.z) < j[2] + 1.2) || n > (plan?.on ? 4 : 1)) strike();
});
// He hangs on a pillar: for most of a second he goes along it instead of against it
let botStuck = 0,
  botAside = 0,
  botWas = [0, 0];
function round(way) {
  const h = hero,
    went = hypot(h.x - botWas[0], h.z - botWas[1]);
  botWas = [h.x, h.z];
  if (botAside > 0) {
    botAside -= 1 / 60;
    const s = botStuck < 0 ? -1 : 1;
    return [way[0] * 0.2 - way[1] * s, way[1] * 0.2 + way[0] * s];
  }
  botStuck = hypot(way[0], way[1]) > 0.5 && went < 0.02 && !(h.thrown > 0 || h.down > 0) ? abs(botStuck) + 1 : 0;
  if (botStuck > 25) {
    botAside = 0.8;
    if (R() < 0.5) botStuck = -botStuck;
  }
  return way;
}
const ringBot = () => round(ringWay());
function ringWay() {
  const h = hero,
    away = place.steer && place.steer(); // the place knows a danger the rules below don't (the tide)
  if (away) {
    plan = null;
    return away;
  }
  // who sits on a throne does not come: one goes to him, and stays before him
  const b = dir.boss?.alive && dir.boss.K.sits && dir.boss,
    lead = playthings.at === 'runs' && playthings.seat ? { x: playthings.x, z: playthings.z - 24 } : dir.lead, // the little light in the last fight
    to = lead ? [lead.x, lead.z + 24] : b && (hypot(b.x - h.x, b.z - h.z) > 34 || h.z < b.z + 10) ? [b.x, b.z + 22] : null;
  if (to && !(plan?.on || b?.marks?.length)) {
    plan = null;
    const x = to[0] - h.x,
      z = to[1] - h.z,
      l = hypot(x, z) || 1;
    if (h.cont > 2 && h.charges >= 1) dash2(Math.atan2(z, x));
    return [x / l, z / l];
  }
  const j = botJob();
  if (j && (hypot(j[0] - h.x, j[1] - h.z) < 26 || giants.some((g) => g.white && g.alive))) {
    const x = j[0] - h.x,
      z = j[1] - h.z,
      l = hypot(x, z) || 1;
    plan = null;
    if (h.cont > 4 && h.charges >= 1) dash2(Math.atan2(z, x));
    return l > j[2] ? [x / l, z / l] : [0, 0];
  }
  if (h.hp < h.max * 0.3 || (plan && (plan.done || (plan.t += 1 / 60) > (TAU * plan.R * 1.35) / 8 + 2.5))) plan = null;
  // a giant shows where he can be ringed: whatever else was planned can wait
  if (plan && !plan.giant && tick % 12 === 0 && giants.some((g) => g.alive && g.marks.some((m) => hypot(m[0] - h.x, m[1] - h.z) < 16))) plan = null;
  if (!plan && h.hp >= h.max * 0.3 && tick % 12 === 0) plan = pickRing();
  if (!plan) return bot();
  const way = roundPlan();
  if (h.cont > 2 && h.charges >= 1) dash2(Math.atan2(way[1], way[0]));
  return way;
}
// on along the ring he has in mind, and back to it when he has come off
function roundPlan() {
  const x = hero.x - plan.cx,
    z = hero.z - plan.cz,
    d = hypot(x, z) || 1,
    off = clamp(((d - plan.R) / plan.R) * 3, -1.5, 1.5),
    vx = (-z / d) * plan.side - (x / d) * off,
    vz = (x / d) * plan.side - (z / d) * off,
    l = hypot(vx, vz) || 1;
  return [vx / l, vz / l];
}
// ── The hero behind the title shows what the game is about: he runs round the thickest crowd near him, closes the ring, and goes on to the next one.
// On the way he dashes when they hold him, and after each ring he strikes a few blows. A ring begins the way he is running already, and never far from the
// middle of the field.
function pickShow() {
  const h = hero;
  let best = 0,
    o = null;
  for (let k = 0; k < 40; k++) {
    const R0 = showRings ? rr(3.8, 6.6) : rr(3.4, 4.2), // the first one is small: whoever opens the page sees soon what this is about
      a = R() * TAU,
      d = R0 * rr(0.85, 1.15) + rr(0, 2),
      cx = h.x + cos(a) * d,
      cz = h.z + sin(a) * d,
      side = (h.x - cx) * h.vz - (h.z - cz) * h.vx < 0 ? -1 : 1;
    if (hypot(cx, cz) + R0 > HALF * 0.62) continue;
    let inside = 0,
      way = 0;
    for (let q = 0; q < 20; q++) {
      const x = cos((q / 20) * TAU) * R0,
        z = sin((q / 20) * TAU) * R0;
      way += min(6, crowdAt(cx + x, cz + z)) + (solid[clampCell(cx + x, cz + z)] ? 60 : 0);
      inside += crowdAt(cx + x * 0.4, cz + z * 0.4) * 0.35 + crowdAt(cx + x * 0.75, cz + z * 0.75) * 0.65;
    }
    // how much of his run he would have to turn round
    const turnBack = 1 - (((h.z - cz) * -side * h.vx + (h.x - cx) * side * h.vz) / d / (hypot(h.vx, h.vz) + 0.1) + 1) / 2,
      s = ((inside / 20) * PI * R0 * R0 - way * 0.5) / (6 + abs(d - R0) * 1.5 + TAU * R0 + turnBack * 8);
    if (s > best) {
      best = s;
      o = { cx, cz, R: R0, side, t: 0, on: false };
    }
  }
  return o;
}
function showWay() {
  const h = hero;
  if (plan && (plan.done || (plan.t += 1 / 60) > (TAU * plan.R * 1.3) / 8 + 2)) {
    if (plan.done) {
      showBlows = 1.1;
      showRings++;
    }
    plan = null;
  }
  showBlows -= 1 / 60;
  if (!plan && showBlows <= 0 && tick % 6 === 0) plan = pickShow();
  const way = plan ? round(roundPlan()) : bot(),
    held = h.cont > 2;
  if (plan && held && h.charges >= 1) dash2(Math.atan2(way[1], way[0]));
  else if (tick % 5 === 0 && (!plan || h.cont > 5)) strike();
  return way;
}
