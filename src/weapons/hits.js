// ───────── hitting and breaking
//   explode(x, z, r, dmg, force, pigment, gen, y)   a blast: hurts, throws, and is seen. gen 0 comes from a weapon, 1 and more from another blast
//   zone(x, z, r, dmg, force, up, y)                the same without a picture
//   cut(x, z, x1, z1, w, dmg, force, up)            everybody on a straight path of half width w
//   hurt(i, dmg, kx, kz, up)                        one soldier; die(i, …) is the only way out of the army
//   bang(x, z, r, pigment, y)                       only the picture of a blast. Blasts that touch are drawn as one
// y is the height of the middle: a blast at the foot of a giant does not reach its head.
// giantHurt() (giants/bodies.js) reads the height of the blow that hits right now from hitY, hitR; afterwards they go back to "on the ground"
const reach = (y = 0.8, r = 1.7) => {
  hitY = y;
  hitR = max(1.5, r);
};
function hurt(i, dmg, kx, kz, up) {
  if (dead[i]) return;
  if (st[i] === 2) return giantHurt(i, dmg, kx, kz, up); // part of a giant: giants/bodies.js
  if (!st[i]) {
    dmg *= 0.3;
    rouse(i);
    if (stirred() && wokeN++ < 40)
      near(px[i], pz[i], 1.5, (j) => {
        if (!st[j]) wake[j] = min(wake[j], run + rr(0.1, 1.2));
      });
  }
  const thru = armour(i);
  dmg *= thru * sharp();
  if (cold.length && cause !== 'frost' && (stepOf('frost') > 1 || cause === 'strike') && icy(i)) {
    dmg *= 6; // the frozen shatter at any blow
    if (hp[i] <= dmg) by('frost', () => crack(px[i], pz[i], 0, 0, 0));
  }
  hp[i] -= dmg;
  if (thru > 0.1) fl[i] = 1;
  if (aw[i] > 0.25 && thru > 0.1) aw[i] = 0.25; // he staggers for a moment: weapons hold them up more than they kill
  const m = ty[i] === 2 ? 0.4 : thru < 0.1 ? 0.08 : 1;
  vx[i] += kx * m;
  vz[i] += kz * m;
  if (up * m > 1.2 && py[i] < 0.5) vy[i] = max(vy[i], up * m);
  if (hp[i] <= 0) die(i, kx, kz, up);
}
let stepKills = 0,
  wokeN = 0;
// Jade that falls close together at the same time becomes one larger stone of the same worth: a great ring leaves some sixty stones, not three hundred
const heaps = new Map();
function dropJade(x, z, v, kx, kz) {
  if (yardOn && !stepOf('magnet')) return;
  const cell = floor(x / 2.3) * 4096 + floor(z / 2.3),
    at = heaps.get(cell);
  if (at && !at.g && at.t < 0.6 && at.v < 40) at.v += v;
  else if (gems.length < 430) {
    const g = { x, z, y: 0.6, v, s: 1, g: 0, vx: kx * 0.3 + rr(-2, 2), vz: kz * 0.3 + rr(-2, 2), t: 0 };
    gems.push(g);
    heaps.set(cell, g);
  } else gems[(R() * gems.length) | 0].v += v;
}
// The picture gets poorer the more of them break in one step: nobody can see five hundred single deaths
function die(i, kx, kz, up) {
  dead[i] = 1;
  kills++;
  stepKills++;
  // nobody's work: he sat in a giant that came down or trod on its own, or a bomb of theirs fell among them
  const who = cause || (st[i] === 2 ? 'giant' : 'own');
  tally[who] = (tally[who] || 0) + 1;
  acts(who);
  blow++;
  emit('kill', i);
  if (blowT <= 0) blowT = 0.5;
  const x = px[i],
    z = pz[i],
    y = py[i],
    big = KIND[ty[i]].size,
    n = stepKills;
  if (n < 70 || (n < 260 ? n % 2 : n % 5) === 0) {
    const l = hypot(kx, kz) || 1,
      k = min(l, 16) / l;
    kx *= k;
    kz *= k;
    bust(x, y + 0.45 * big, z, kx * 0.8 + rr(-1.4, 1.4), max(up * 0.9, 1.6) + R() * 2.4, kz * 0.8 + rr(-1.4, 1.4), big, sd[i]);
    for (let q = n < 24 ? 2 : n < 90 ? 1 : 0; q--;)
      chip(x, y + rr(0.3, 1.1) * big, z, kx * 0.9 + rr(-3, 3), rr(1.6, 5) + up * 0.4, kz * 0.9 + rr(-3, 3), rr(0.7, 1.4) * big, sd[i]);
    if (n < 40 || R() < 0.2) decal(x + kx * 0.05, z + kz * 0.05, rr(0.5, 1) * big, 0.33, 0, 0);
  }
  const v = KIND[ty[i]].jade;
  dropJade(x, z, v, kx, kz);
  if (ty[i] > 3) lastWord(i);
  if (ty[i] === 1) fuse(0.07, x, z, 2.3 * blast(), 42 * hot, 7, 'vermilion', 1);
  snd.shatter(x);
}
function fuse(t, x, z, r, d, f, col, gen) {
  fuses.push({ t, x, z, r, d, f, col, gen, by: cause });
}
// Fire has the colour of a pigment, by its name (look/ink.js knows how it looks). These are the old triples, in the same order; new code uses the names.
const COL = [
    [1, 0.23, 0.08],
    [1, 0.68, 0.2],
    [0.2, 1, 0.55],
    [1, 0.25, 0.5],
    [0.45, 0.75, 1],
  ],
  pigNames = ['vermilion', 'gold', 'malachite', 'rose', 'indigo'];
const anyPig = () => pigNames[(R() * 5) | 0];
function zone(x, z, r, dmg, force, up, y = 0.8) {
  let n = 0;
  reach(y, r);
  near(x, z, r, (i, dx, dz, d) => {
    const q = 1 - (d / r) * 0.55;
    n++;
    hurt(i, dmg * q, (dx / d) * force * q, (dz / d) * force * q, up * q);
  });
  reach();
  return n;
}
// a straight path, for spears of fire, claws and everything that rolls
function cut(x, z, x1, z1, w, dmg, force, up, y = 0.8) {
  const dx = x1 - x,
    dz = z1 - z,
    l = hypot(dx, dz) || 0.001,
    ux = dx / l,
    uz = dz / l,
    cx = (x + x1) / 2,
    cz = (z + z1) / 2;
  let n = 0;
  reach(y, w);
  near(cx, cz, l / 2 + w, (i, ex, ez) => {
    const a = ex * ux + ez * uz,
      s = ez * ux - ex * uz;
    if (abs(s) > w || abs(a) > l / 2 + w * 0.5) return;
    const side = s < 0 ? -1 : 1;
    n++;
    hurt(i, dmg, ux * force * 0.4 - uz * side * force, uz * force * 0.4 + ux * side * force, up);
  });
  reach();
  return n;
}
let boomN = 0;
const blastNews = { x: 0, z: 0, r: 0, dmg: 0, gen: 0 }; // one object for all, never keep it
function explode(x, z, r, dmg, force, pig, gen = 0, y = 0.8) {
  boomN++;
  blastNews.x = x;
  blastNews.z = z;
  blastNews.r = r;
  blastNews.dmg = dmg;
  blastNews.gen = gen;
  emit('blast', blastNews);
  reach(y, r);
  // One look round. The core breaks them, the rest of the blast throws them back and stuns them, those just outside are pushed.
  // So a rocket makes a clear hole of a few soldiers and room around it, and leaves the crowd to the ring. gen 3: bombs of others, nearly all core
  const core = r * (gen === 3 ? 0.8 : 0.42 * sharp());
  near(x, z, r * 1.5, (i, dx, dz, d) => {
    if (d < r) {
      const q = 1 - (d / r) * 0.55,
        f = (force * q) / d;
      hurt(i, d < core ? dmg : dmg * 0.1, dx * f, dz * f, force * 0.8 * q);
    } else if (st[i] === 1) {
      const q = (1.5 - d / r) * force * 0.7;
      vx[i] += (dx / d) * q;
      vz[i] += (dz / d) * q;
    }
  });
  reach();
  bang(x, z, r, pig, y);
}
// ── the pictures of blasts. All of one step are gathered; those that touch become one larger one; more than a few at once are only stains.
let bangs = [],
  bangLeft = 8; // so many may still be drawn now; fills up again with time
function bang(x, z, r, pig, y = 0.8) {
  if (bangs.length < 300) bangs.push({ x, z, r, p: pig, y });
}
function drawBangs(dt) {
  bangLeft = min(opt('few') ? 4 : 8, bangLeft + dt * (opt('few') ? 16 : 34));
  if (!bangs.length) return;
  bangs.sort((a, b) => b.r - a.r);
  const out = [];
  for (const b of bangs) {
    const o = out.find((o) => hypot(o.x - b.x, o.z - b.z) < (o.r + b.r) * 0.8 && abs(o.y - b.y) < o.r + b.r);
    if (o) {
      // grows, but stays one clear shape
      const w = (b.r * b.r) / (o.r * o.r + b.r * b.r);
      o.x += (b.x - o.x) * w;
      o.z += (b.z - o.z) * w;
      o.r = min(max(o.r, 7), sqrt(o.r * o.r + b.r * b.r * 0.5));
    } else if (out.length < 24) out.push(b);
  }
  for (const b of out)
    if (bangLeft >= 1) {
      bangLeft--;
      bloom(b.x, b.z, b.r, b.p, b.y);
    } else stain(b.x, b.z, b.r * 0.9, b.p, 0.4);
  snd.boom(out[0].r, out[0].x);
  bangs = [];
}
// ONE BLAST, the only place where it is painted: place, size, pigment, height. Short and clear, the view is free again after a fifth of a second.
function bloom(x, z, r, pig, y = 0.8) {
  const c = pigment(pig),
    w = onGround(pig);
  glowPuff(x, y + 0.1, z, r * 0.9, c, 0.12);
  part(x, 0.12, z, 0, 0, 0, 0.42, r * 1.35, 7, 0, 0, w[0], w[1], w[2]); // the wet splash
  spark(x, y, z, (5 + r * 4) | 0, r * 4, c, r);
  stain(x, z, r * 1.1, pig, 0.6);
  decal(x, z, r * 0.8, 0.1, 0.4, 0.6);
}
// something happens in t seconds. All of them end with the round
const timeouts = [];
function later(t, f) {
  const c = cause,
    r = ringNow;
  timeouts.push({ t, f: c || r ? () => ofRing(r, () => by(c, f)) : f });
}
function setT(id, t, f) {
  timeouts.push({ t, f });
}
function shoot(x, z, tx, tz, dur, h, o) {
  if (shots.length < (o.small ? 160 : 240)) shots.push({ by: cause, x, z, sx: x, sz: z, tx, tz, t: 0, dur, h, y: 1, y0: 1, y1: 0.8, ...o });
}
on(
  'reset',
  () => {
    timeouts.length = 0;
    heaps.clear();
    bangs = [];
  },
  -50,
);
on('step', () => (wokeN = 0));
function win(b) {
  emit('win', b);
  winT = 0;
  stop = 0.25;
  shake = 1.4;
  whiteFx = b.S ? 0.3 : 1; // a giant breaks into its soldiers: that must be seen
  snd.gong(1.3);
  snd.boom(9, b.x);
  b.dead = 1;
  for (let k = 0; k < 220; k++) bust(b.x + rr(-3, 3), rr(1, 13), b.z + rr(-3, 3), rr(-16, 16), rr(3, 20), rr(-16, 16), rr(2, 6), R());
  for (let k = 0; k < 7; k++) {
    flash(b.x, b.z, 60, [1, 0.8, 0.45], 16, 1.6);
  }
  spark(b.x, 7, b.z, 420, 30, [1, 0.7, 0.25], 9);
  events.wx = b.x;
  events.wz = b.z;
  shout((b.S && b.name ? b.name : 'The Emperor') + ' falls', 'and the army with ' + (b.kind === 'emperor' ? 'him' : 'it'));
}
// 'Strong heart': he falls. The world stands still, the colour leaves it, the red flower opens (look/theatre.js), one beat of a heart; then he stands
// there again, and a ring of malachite throws them all back. At step three it is a blast that breaks a whole block.
// events: lastbeat { sec }, then again { left }
const LASTBEAT = 0.85; // seconds of silence
function upAgain() {
  hero.again--;
  hero.hp = 1;
  hero.inv = 3;
  hurtFx = 0;
  slow = 1;
  stop = LASTBEAT;
  timeouts.push({ t: 0, f: burstUp }); // as soon as the world goes on
  emit('lastbeat', { sec: LASTBEAT });
}
function burstUp() {
  const h = hero,
    big = stepOf('heart') > 2;
  h.hp = h.max * 0.5;
  h.inv = 2.2;
  by('heart', () => makeRing(circle(h.x, h.z, big ? 13 : 8, 44), { soft: true, dur: 0.05, pig: 'malachite', by: 'again' }));
  acts('heart');
  near(h.x, h.z, 17, (i, dx, dz, d) => {
    if (st[i] !== 1 || d < 8) return;
    vx[i] += (dx / d) * 9;
    vz[i] += (dz / d) * 9;
    vy[i] = max(vy[i], 4);
    stun(i, 1.2);
  });
  for (let k = 0; k < 3; k++) later(0.12 * k, () => ring3(h.x, h.z, 9 + 4 * k, 0.7, pigment('malachite'), 0.6));
  snd.play?.('feast', { x: h.x });
  say('Up again', 'You get up again' + (h.again ? '. You can do that once more.' : '. That was the last time.'));
  emit('again', { left: h.again });
}
function hitHero(d, by) {
  if (!hero.alive || hero.inv > 0 || winT >= 0 || state !== 'play' || (yardOn && by !== 'yard')) return;
  d = gentle(d); // night/meet.js
  wound(d, by); // pages/end.js: the page after the night says what it was
  hero.hp -= d;
  hurtFx = min(1, hurtFx + d * 0.035);
  if (hero.hp <= 0 && hero.again > 0) return upAgain();
  if (hero.hp <= 0 && toyAgain()) return; // the second half of the last fight begins again at the half (giants/toys.js)
  if (hero.hp <= 0) {
    hero.hp = 0;
    hero.alive = false;
    emit('fall');
    state = 'dead';
    endT = 0;
    stop = 0.18;
    slow = 0.35;
    snd.gong(0.55); // what is seen then is in look/theatre.js
  }
}
