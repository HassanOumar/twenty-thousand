// ───────── the great wave: once in the night of the harbour the sea draws back further than ever, and comes back as one wave
// It begins at `moment` (the script), shows itself far out, and breaks where the last giant rises (`giantsoon` with main, then `giantrise`).
// Nobody comes for it? Then it breaks by itself after a while. The piers and the quay stay dry, as with every tide.
const hbOUT = -0.2, // how far the sea goes out (level: 0 = usual low water)
  hbGAPS = [
    [-81, 14],
    [-41, 17],
    [-1, 15],
    [39, 17],
    [80, 15],
  ]; // the sand between the piers: [middle, half its width]
function hbGreat() {
  if (state !== 'play' || hb.great) return;
  const look = opt('calm') ? 0 : 3.6,
    x = clamp(hero.x * 0.6, -34, 34);
  hb.great = { T: 0, R: 0, look, z: -196, from: -196, x: hero.x, tz: 4, hit: 0, at: 0, tall: 15, kills: 0, broke: false, over: 0, L: hb.L };
  hb.state = 'falls';
  emit('tide', { state: 'falls', great: true });
  snd.play('tide', { x: hero.x, v: 1 });
  say('The sea is gone', 'it will come back');
  if (look) {
    cam.wide = 300;
    lookout(
      [
        [1.0, { x, y: 5, z: -20, D: 90, p: 0.115, yaw: 0 }],
        [2.7, { x: x * 0.9, y: 7, z: -30, D: 90, p: 0.1 }],
      ],
      look,
      () => (hb.great && hb.great.R < look ? hb.great.R : null),
    );
  }
}
places.harbour.moment = hbGreat;
places.harbour.great = () => !!hb.great;
onArrive(() => typeof hb === 'object' && (hb.great = null));
// it breaks `wait` seconds from now at depth z
function hbComes(wait, z) {
  const g = hb.great;
  if (!g || g.broke) return;
  const first = !g.hit;
  g.from = g.z;
  g.at = g.T;
  g.hit = g.T + max(0.4, wait);
  g.tz = z;
  if (!first) return;
  emit('greatwave', { wait: g.hit - g.T });
  snd.play('greatwave', { x: hero.x, v: 1, wait: g.hit - g.T });
  say('A great wave', 'get up on a pier');
  g.marks = hbGAPS.map(([x, hw]) => omen({ x, z: -52, a: 0, len: 84, hw, dur: g.hit - g.T + 0.4, flood: true }));
}
on('giantsoon', (e) => inPlace('harbour') && hb.great && e.main && hbComes(e.wait + 0.9, clamp(hero.z - 20, 0, 12)));
on('giantrise', (g) => {
  const w = hb.great;
  if (!inPlace('harbour') || !w || w.broke || !g || g.z === undefined) return;
  w.x = g.x;
  if (!w.hit) hbComes(0.9, g.z);
  else {
    w.tz = g.z;
    if (w.hit - w.T > 1.4) w.hit = w.T + 0.9;
  }
});
// instead of the usual tide (hbTide in places/place-harbour.js)
function hbWaveTide(dt) {
  const g = hb.great,
    z0 = hb.z;
  g.T += dt;
  g.R += dt / max(0.1, slow);
  if (!g.hit && g.T > 13) hbComes(4.5, 4);
  if (g.hit && g.T > g.hit - 3 && g.over < 1.6) {
    tipTo(0.36);
    camWish(54);
  }
  if (!g.broke) {
    const q = g.hit ? clamp((g.T - g.at) / (g.hit - g.at), 0, 1) : 0;
    g.z = g.hit ? lerp(g.from, g.tz, q ** 1.35) : min(-120, -196 + g.R * 5);
    g.x += (hero.x - g.x) * dt * (g.hit ? 0 : 0.5);
    g.L = max(hbOUT, g.L - dt * 0.17);
    if (g.hit && g.T >= g.hit) {
      g.broke = true;
      emit('wavebreak', { x: g.x, z: g.z });
      snd.play('wavebreak', { x: g.x, v: 1 });
      shake = max(shake, opt('calm') ? 0 : 0.7);
    }
  } else {
    g.over += dt;
    g.z = min(37, g.z + 17 * dt * (1 - 0.5 * clamp(g.over / 3, 0, 1)));
    g.tall = 15 * max(0, 1 - g.over / 2.3) ** 1.3;
  }
  floodEdge(g.marks, () => g.z + 5);
  hb.L = max(g.L, (g.z - 5 - hbLow) / (hbHigh - hbLow));
  hb.L = min(1, hb.L);
  hb.z = lerp(hbLow, hbHigh, hb.L);
  hb.v = clamp((hb.z - z0) / dt, -12, 12);
  if (g.z > -62) hbSwept(g, dt);
  if (g.over > 4.4) {
    if (g.kills > 60) say(fmt(g.kills), 'the sea took them');
    hb.great = null;
    hb.t = floor(hb.t / hbPERIOD) * hbPERIOD + 50;
    hb.L = 1;
    hb.state = 'high';
    hb.tides++;
    emit('tide', { state: 'high' });
    hbFree();
    hbSail();
  }
  hbWater();
}
function hbSwept(g, dt) {
  const h = hero,
    z1 = g.z + 1.5;
  for (let i = 0; i < nA; i++) {
    if (dead[i] || st[i] === 2 || pz[i] > z1 || pz[i] < z1 - 34 || hbOnDeck(px[i], pz[i])) continue;
    if (!st[i]) {
      py[i] = max(hbDEEP, py[i] - 9 * dt);
      continue;
    }
    g.kills++;
    if (ty[i] > 3 || R() < 0.12) die(i, 0, 9, 5);
    else {
      dead[i] = 1;
      kills++;
      emit('kill', i);
    }
  }
  if (h.alive && h.z < z1 && h.z > z1 - 16 && !hbOnDeck(h.x, h.z)) {
    if (!g.hitHero) g.hitHero = placeBlow(0.15, 1, 9, 'greatwave', 40) ? 'thrown' : 'through'; // right through: weapons/strike.js
    if (g.hitHero === 'thrown') h.z = min(36, h.z + 15 * dt * (1 - clamp(g.over / 3, 0, 1)));
  }
  if (g.tall > 2)
    for (let k = 0; k < 7; k++) {
      const x = h.x + rr(-42, 42);
      puff(x, rr(0.3, g.tall * 0.5), g.z + rr(-2, 4), rr(-2, 2), rr(2, 6), rr(3, 9), rr(1.2, 2.8), rr(0.6, 1.2), 1, 1, 1, 0.35);
    }
}
on('step', () => inPlace('harbour') && hb.great && hb.great.R < hb.great.look && (slow = min(slow, 0.14)), 8);
