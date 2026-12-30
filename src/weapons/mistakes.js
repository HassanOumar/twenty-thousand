// ───────── a mistake costs something (docs/FIGHT.md, 2b). One sees and hears it at once, no word is said
//   a dash head-on into a standing block or shields   he bounces off: thrown back 4 m, 12 health (at a flat angle he slides along)                       event bounce { x, z }
//   a second dash without need                        half as long, and he stumbles at its end                         event stumble { x, z }
//   striking in the middle of them                 those behind his back lower their spears, and after 0.6 s they thrust:
//                                                     9 health, and the row of blows is broken                         event backstab { x, z, a }
//   a large ring (30 m) round almost nobody                        the embers go out, no line for 1.5 seconds (line.dry)            event dud { b }
//   fire on the line: lightLine(x, z)                 it runs along the line to him: close the ring before (a great one), or strike or dash and so let go of it,
//                                                     or it bursts at his feet                                         events linefire { x, z }, lineout { how }
//   a blow into the air, or against shields: weapons/strike.js.   hero.open: seconds in which he stands without guard
const FAULT = { bounce: 4, hurt: 12, few: 10, spend: 20, wide: 30, dry: 1.5, trip: 0.4, again: 0.55, burn: 1.5, fire: 25, back: 10, behind: 3, wait: 0.65 };
Object.assign(hero, { open: 0, trip: 0, hemmed: 0 });
const giveWay = (f) => f.kind === 'host' && (f.mode === 3 || (f.mode === 2 && f.v > 3)); // a block that runs is a blow: one goes right through it
// does soldier i belong to a block that stands like a wall?
function wallMan(i) {
  if (!st[i]) return !!squad[i];
  if (st[i] !== 1 || daze[i] > 0 || py[i] > 0.3) return false;
  if (!fm[i]) return !!squad[i] && run - wake[i] < 0.8; // has only just been woken by his coming, still in his row
  const f = drillAt[fm[i]];
  return !!f && !giveWay(f);
}
on('step', (dt) => {
  const h = hero;
  h.open = max(0, h.open - dt);
  h.trip = max(0, h.trip - dt);
  if (line.dry > 0) line.dry -= dt;
  if (state !== 'play' || !h.alive) return;
  if (h.dash > 0 && (h.y || 0) < 1) stepOf('dash') > 2 ? dashBurst(h) : dashInto(h);
  if (h.short && h.dash <= 0) {
    h.short = false;
    h.trip = FAULT.trip;
    h.vx *= 0.2;
    h.vz *= 0.2;
    emit('stumble', { x: h.x, z: h.z });
    for (let k = 0; k < 8; k++) dust(h.x + rr(-0.6, 0.6), h.z + rr(-0.6, 0.6), 1, 0.7);
  }
  burnAlong(dt);
  watchBack(h, dt);
}, -13);
// The front rank is his. But whoever strikes with soldiers behind him as well gets their spears in his back: a red lane at his back shows it.
// It goes with him, and it is gone when nobody stands there any more. Not more often than every other heavy blow
let atBack = null; // the sign
function watchBack(h, dt) {
  const b = h.blow,
    busy = b || h.blowGap > 0,
    away = h.dash > 0 || h.thrown > 0 || !h.alive;
  if (!atBack && (!busy || away || h.inv > 0 || run - (h.stabbed ?? -9) < 3 || run - (dir.thrownAt ?? -9) < 1.2)) return void (h.hemmed = 0);
  const look = b ? b.a : atan2(h.ux, h.uz),
    X = atBack ? -sin(atBack.a + PI) : sin(look),
    Z = atBack ? -cos(atBack.a + PI) : cos(look);
  let n = 0,
    ax = 0,
    az = 0;
  near(h.x, h.z, 2.7, (i, dx, dz, d) => {
    if (st[i] !== 1 || low[i] > 0.5 || py[i] > 0.4 || dx * X + dz * Z > d * 0.2) return;
    n++;
    ax += dx / d;
    az += dz / d;
    if (!ty[i]) act[i] = min(1, act[i] + dt * 9); // the spear goes down, one sees it
  });
  if (!atBack) {
    if (n < FAULT.behind) return;
    atBack = omen({ x: h.x, z: h.z, a: atan2(-ax, -az), len: 3.4, hw: 1.5, dur: FAULT.wait, blow: 1, by: 'back', f: thrust });
    atBack.none = 0;
  }
  const o = atBack;
  o.x = h.x - sin(o.a) * 3;
  o.z = h.z - cos(o.a) * 3;
  o.n = n;
  o.none = n < FAULT.behind || away ? o.none + dt : 0;
  h.hemmed = 0.55 * min(1, o.t / o.dur);
  if (o.none > (away ? 0.02 : 0.25)) {
    const k = omens.indexOf(o);
    if (k >= 0) omens.splice(k, 1);
    atBack = null;
    h.hemmed = 0;
  }
}
function thrust(o) {
  const h = hero,
    ax = -sin(o.a),
    az = -cos(o.a);
  atBack = null;
  h.hemmed = 0;
  if (!h.alive || h.dash > 0 || h.inv > 0 || o.n < FAULT.behind) return;
  h.stabbed = run;
  hitHero((FAULT.back + min(o.n, 10) * 0.4) * min(1, harder()), 'back');
  if (h.blow) Object.assign(h.blow, { miss: true, done: true });
  h.blowGap = 0;
  h.vx -= ax * 9;
  h.vz -= az * 9;
  // red cuts from there
  for (let k = -2; k <= 2; k++) {
    const x = h.x + ax * 2.6 + az * k * 0.5,
      z = h.z + az * 2.6 - ax * k * 0.5;
    for (let q = 0; q < 4; q++) part(x, 1.1, z, -ax * (13 + 3 * q), 0, -az * (13 + 3 * q), 0.2, 0.13, 0, 0, 0, 6, 0.7, 0.3, 0.5);
  }
  spark(h.x + ax * 0.6, 1.2, h.z + az * 0.6, 14, 5, [1, 0.25, 0.12], 1);
  heft(2);
  emit('backstab', { x: h.x, z: h.z, a: atan2(ax, az) });
}
on('reset', () => {
  atBack = null;
  Object.assign(hero, { hemmed: 0, stabbed: -9, bounced: -9 });
}, -60);
function dashInto(h) {
  const l = hypot(h.vx, h.vz) || 1,
    ux = h.vx / l,
    uz = h.vz / l;
  let front = 0,
    back = 0,
    awake = 0,
    wx = 0, // where the wall is
    wz = 0;
  near(h.x, h.z, 1.7, (i, dx, dz, d) => {
    if (!wallMan(i)) return;
    const c = dx * ux + dz * uz;
    wx += dx / (d * d + 0.1);
    wz += dz / (d * d + 0.1);
    if (st[i]) awake++;
    if (d > 1.5) return;
    if (c > 0.25 && abs(dx * uz - dz * ux) < 0.95) front++;
    else if (c < -0.1) back++;
  });
  // who stands in the middle of them already may dash out
  if (front < 3 || back > 2) return;
  // at a flat angle he slides along them, only head-on he bounces
  const w = hypot(wx, wz) || 1,
    into = (ux * wx + uz * wz) / w;
  if (into < 0.75) {
    if (into <= 0) return;
    const X = ux - (into * wx) / w,
      Z = uz - (into * wz) / w,
      q = hypot(X, Z) || 1;
    h.vx = (X / q) * l * 0.95 - (wx / w) * 3;
    h.vz = (Z / q) * l * 0.95 - (wz / w) * 3;
    if (every('graze', 0.05, 1 / 60)) spark(h.x + (wx / w) * 0.6, 1, h.z + (wz / w) * 0.6, 3, 3, [1, 0.8, 0.5], 0.6);
    return;
  }
  h.dash = 0;
  h.short = false;
  h.inv = 0;
  h.sinceDash = 9;
  // a sleeping block costs half, and a second bounce within eight seconds only throws him
  if (!(run - h.bounced < 8)) hitHero(FAULT.hurt * min(1, harder()) * (awake > 2 ? 1 : 0.5), 'block');
  h.bounced = run;
  if (!h.alive) return;
  if (typeof shoveHero === 'function') shoveHero(-ux, -uz, FAULT.bounce, 0.22, 'block');
  else Object.assign(h, { vx: -ux * 20, vz: -uz * 20, inv: 0.4 });
  // those he ran into only sway
  near(h.x, h.z, 2.2, (i, dx, dz, d) => {
    if (dx * ux + dz * uz < 0 || !st[i]) return;
    vx[i] += ux * 3;
    vz[i] += uz * 3;
  });
  spark(h.x + ux, 1.1, h.z + uz, 10, 5, [1, 0.8, 0.5], 1);
  emit('bounce', { x: h.x, z: h.z, a: atan2(ux, uz) });
}
// 'Fire dash', step three: no block stops him, it bursts where he runs into it
function dashBurst(h) {
  let n = 0;
  near(h.x, h.z, 1.5, (i) => wallMan(i) && n++);
  if (n < 3 || !every('burst', 0.09, 1 / 60)) return;
  by('dash', () => explode(h.x, h.z, 3.2, 60 * hot, 14, 'gold', 0));
}
// The second dash right after the first is only half a dash, unless he bought it (Fire dash), is held by the crowd or a blow is on its way
on('dash', () => {
  const h = hero;
  h.short = state === 'play' && h.sinceDash < maker.dashT + FAULT.again && !stepOf('dash') && maker.id !== 'flyer' && h.cont < 2 && !omens.some((o) => inOmen(o, h.x, h.z, 1.5));
  if (h.short) h.dash *= 0.5;
}, -5);

// ── a ring round almost nobody
const things = (b) => struck.some((f) => { let in1 = false; f.at?.(hero, 99, (dx, dz) => (in1 ||= inRing(b.poly, hero.x + dx, hero.z + dz))); return in1; });
on('ring', (b) => {
  if (b.soft || state !== 'play' || b.n >= FAULT.few || b.lit || b.good || b.wet >= FAULT.few) return; // b.wet: those who stand in the water that it reaches (places/face-pit.js)
  if (!save.get('sum.rings', 0) && kills < 60) return; // nobody has shown him yet
  if (b.len < FAULT.wide) return; // a small loop on the way, nobody meant a ring
  if (giants.some((g) => g.alive && hypot(g.x - b.cx, g.z - b.cz) < b.R + g.r) || things(b)) return;
  b.dud = true;
  if (hero.ember) kindle(-EMBERS);
  line.dry = FAULT.dry;
  line.pts = [];
  for (let k = 0; k < 14; k++) {
    const [x, z] = along(b, (k / 14) * b.len);
    puff(x, 0.4, z, rr(-0.5, 0.5), rr(0.6, 1.4), rr(-0.5, 0.5), rr(0.7, 1.2), rr(0.5, 0.9), 0.2, 0.18, 0.18, 0.45);
  }
  emit('dud', { b });
}, 90);

// ── fire on the line
function lightLine(x, z) {
  if (line.fire || line.sure || line.hang || line.own || state !== 'play' || !hero.alive || goldenNow()) return false; // the ring round a giant is hard enough
  const p = line.pts;
  let best = 2.5 * 2.5,
    at = -1;
  for (let k = 0; k < p.length - 8; k++) {
    const d = (p[k][0] - x) ** 2 + (p[k][1] - z) ** 2;
    if (d < best) {
      best = d;
      at = k;
    }
  }
  if (at < 0) return false;
  const s = p[at][3];
  line.fire = { s, from: s, t: 0 };
  emit('linefire', { x: p[at][0], z: p[at][1] });
  return true;
}
function fireOut(how) {
  if (!line.fire) return;
  line.fire = null;
  if (how !== 'ring') line.pts = [];
  emit('lineout', { how });
}
function burnAlong(dt) {
  const f = line.fire,
    p = line.pts,
    h = hero;
  if (!f) return;
  // whoever strikes or dashes takes the brush off the ground: the flame finds the end of the line and goes out
  if (h.blow || h.dash > 0) return fireOut('let go');
  if (!p.length) return fireOut('gone'); // somebody has wiped it away
  f.t += dt;
  const end = p[p.length - 1][3];
  f.s += max(9, (end - f.s) / max(0.12, FAULT.burn - f.t)) * dt;
  let x = h.x,
    z = h.z;
  for (let k = 0; k < p.length; k++)
    if (p[k][3] >= f.s) {
      [x, z] = p[k];
      p.splice(0, k); // burnt
      p[0][2] = 0;
      break;
    }
  f.x = x;
  f.z = z;
  for (let k = 0; k < 4; k++) part(x + rr(-0.2, 0.2), rr(0.2, 0.7), z + rr(-0.2, 0.2), rr(-1.5, 1.5), rr(2, 6), rr(-1.5, 1.5), rr(0.25, 0.5), rr(0.08, 0.16), 0, 1.5, 7, 10, 3.2, 0.5);
  if (tick % 3 === 0) puff(x, 0.8, z, 0, 1.6, 0, 0.8, 0.6, 0.25, 0.2, 0.18, 0.35);
  if (f.s < end - 0.6) return;
  fireOut('burst');
  bang(h.x, h.z, 2.4, 'vermilion');
  // away from where it came
  const dx = h.ux,
    dz = h.uz,
    l = hypot(dx, dz) || 1;
  if (typeof heavy === 'function') heavy(FAULT.fire, h.x - dx / l, h.z - dz / l, 3, 'fire');
  else hitHero(FAULT.fire, 'fire');
}
// the ring is closed before the flame has come to it: it goes up as if all three embers burned
on('ring', (b) => {
  if (b.soft || !line.fire) return;
  b.lit = true;
  hero.ember = EMBERS;
  fireOut('ring');
}, -15);
on('beaten', () => hero.ember && kindle(-EMBERS)); // three heavy blows within six seconds (night/danger.js)
on('reset', () => {
  Object.assign(hero, { open: 0, trip: 0, short: false });
  Object.assign(line, { dry: 0, fire: null });
}, -60);
