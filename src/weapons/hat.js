// ───────── the master's hat (docs/FIGHT.md, 2). The first heavy blow costs a third less and knocks it off; without it every heavy blow costs half as much again
//   hatTakes(d, x, z)   a heavy blow of d from the direction x, z: returns what it costs him, and the hat flies. shoveHero (weapons/weight.js) asks
//   hero.hat            (worn: the captain has it on; only his fall or time gives it back) null while it is on his head; else { x, y, z, a, by, t }: by = the soldier who carries it, or -1
//   hatThief(i)         soldier i picks it up (night/danger.js)
//   hatBack(how)        'run' he ran over it, 'thief' the thief is broken, 'time' after 35 seconds
//   event hat { on, at: 'off' | 'taken' | 'back', how, x, z }
const HAT = { least: 12, half: 0.65, bare: 1.5, near: 2.3, free: 0.7, back: 35, heal: 10 };
hero.hat = null;
// what does not touch the hat: spears, shields and whoever only pushes him
const LIGHT = ['spears', 'back', 'guard', 'shield', 'shields', 'block'];
function hatTakes(d, x = 0, z = 0, by = '') {
  const h = hero;
  if (LIGHT.includes(String(by))) return d;
  if (h.hat) return max(d, min(d * HAT.bare, h.max * 0.46)); // never half of him at once
  if (d < HAT.least) return d * HAT.half; // a spark costs its half too, but only a hard blow knocks it off
  const l = hypot(x, z) || 1,
    a = atan2(x / l, z / l) + rr(-0.5, 0.5),
    far = rr(7, 10),
    T = 1.15; // so long it flies
  h.hat = { x: h.x, y: 1.7, z: h.z, a: 0, by: -1, t: 0, vx: (sin(a) * far) / T, vz: (cos(a) * far) / T, vy: 9, spin: rr(7, 11) };
  emit('hat', { on: false, at: 'off', x: h.x, z: h.z });
  return d * HAT.half;
}
function hatThief(i) {
  const q = hero.hat;
  if (!q || q.by >= 0) return false;
  if (playthings.on || giants.some((g) => g.alive && g.K.sits)) return false; // nobody runs after a hat before the Emperor: there it lies where it fell
  q.by = i;
  q.who = who[i];
  emit('hat', { on: false, at: 'taken', by: i, x: px[i], z: pz[i] });
  return true;
}
function hatBack(how) {
  const q = hero.hat,
    h = hero;
  if (!q) return;
  h.hat = null;
  if (how !== 'time') {
    if (how === 'thief') h.hp = min(h.max, h.hp + HAT.heal); // only who fetches it back: otherwise a heavy blow would cost next to nothing
    by('strike', () => explode(q.x, q.z, 3.4, 14 * 2 * hpMul(), 11, 'gold', 0));
    ring3(h.x, h.z, 3, 0.45, pigment('gold'), 0.6);
  }
  emit('hat', { on: true, at: 'back', how, x: q.x, z: q.z });
}
// Is this ground free for the hat? Not in a wall and not among those who stand in a block: there he does not get at it
function hatFree(x, z) {
  if (max(abs(x), abs(z)) > HALF - 2 || solid[clampCell(x, z)]) return false;
  let n = 0;
  near(x, z, 2, (i) => wallMan(i) && n++);
  return n < 2;
}
// the nearest free ground round it, at the same distance the one nearer to the hero; inside the shields if there are any round a giant
function hatNest(q) {
  const A = giants.find((g) => g.arena)?.arena;
  for (let r = 1; r < 24; r += 1) {
    let best = null,
      least = 1e9;
    for (let k = 0; k < 16; k++) {
      const x = q.x + cos(k * 0.3927) * r,
        z = q.z + sin(k * 0.3927) * r,
        d = hypot(x - hero.x, z - hero.z);
      if (d < least && hatFree(x, z) && !(A && hypot(x - A.x, z - A.z) > A.r - 2.5)) [best, least] = [[x, z], d];
    }
    if (best) return best;
  }
  return null;
}
on('step', (dt) => {
  const q = hero.hat;
  if (!q || state !== 'play') return;
  q.t += dt;
  if (q.by >= 0) {
    // the thief carries it; the list of the army changes, so he is looked up by his own number. When he breaks the hat is free
    const i = at[q.who];
    if (i < 0 || dead[i]) return hatBack('thief');
    q.by = i;
    q.x = px[q.by];
    q.z = pz[q.by];
    q.y = 2.2;
    q.a = atan2(vx[q.by], vz[q.by]);
  } else {
    if (q.y > 0.08 || q.vy > 0) {
      q.vy -= 20 * dt;
      q.y = max(0.08, q.y + q.vy * dt);
      if (q.y <= 0.08) {
        // hops once or twice
        q.vy *= q.vy < -4 ? -0.32 : 0;
        q.vx *= 0.4;
        q.vz *= 0.4;
      }
      const x = clamp(q.x + q.vx * dt, 2 - HALF, HALF - 2),
        z = clamp(q.z + q.vz * dt, 2 - HALF, HALF - 2);
      if (solid[clampCell(x, z)]) q.vx = q.vz = 0;
      else {
        q.x = x;
        q.z = z;
      }
    } else {
      q.vx = q.vz = q.vy = q.spin = 0;
      // it does not stay under a block, wherever the block has come from: it rolls out between their feet
      if (tick % 12 === 0) q.to = hatFree(q.x, q.z) ? null : hatNest(q);
      if (q.to) {
        const x = q.to[0] - q.x,
          z = q.to[1] - q.z,
          l = hypot(x, z) || 1,
          go = min(l, 9 * dt);
        q.x += (x / l) * go;
        q.z += (z / l) * go;
        q.spin = 8;
      }
    }
    q.a += q.spin * dt;
    if (tick % 20 === 0) ring3(q.x, q.z, 1.3, 0.5, pigment('gold'), 0.35);
  }
  if (!q.worn && q.t > HAT.free && hero.alive && hypot(hero.x - q.x, hero.z - q.z) < HAT.near + (hero.dash > 0 ? 0.6 : 0)) return hatBack(q.by >= 0 ? 'thief' : 'run');
  if (q.t > HAT.back) hatBack('time');
}, -11);
on('reset', () => (hero.hat = null), -60);
// Where the hat is, for the gold arrow (pages/order.js): with a thief always, for he looks like all the others; on the ground only when it lies outside the picture
function hatLead() {
  const q = hero.hat;
  if (!q || q.worn || !hero.alive || q.t < T_LEAD) return null;
  if (q.by < 0) {
    const [X, Y] = onScreen(q.x, 0, q.z);
    if (X > 0 && X < innerWidth && Y > 0 && Y < innerHeight) return null;
  }
  return { x: q.x, z: q.z, t: 99 };
}
const T_LEAD = 1.2;
