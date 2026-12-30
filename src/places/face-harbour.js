// ───────── the frozen Harbour. The sea stands still, one can run out between the junks, and there is no high and low water any more. Instead:
//   Plates  The ice consists of plates, one sees the cracks between them. A drawn ring drops every plate that its line touches or closes in, with everybody on
//           it, and with embers on the brush those round it too. Only the plate under the hero's own feet holds. Ten seconds later it has frozen over.
//   Water   In the holes no line holds; whoever is in them is slow and freezes. Soldiers walk round them.
//   Tide    It comes from below: every 30 to 20 seconds red places on the ice, there it bursts. The piers and the quay are safe, and so is the ring round
//           the great gate: it stops the sea for a while, as always.
//   Giant   A giant that stands where the ice bursts breaks in and falls to its knee.
//   frost.wet(x, z)     open water here?       dropPlate(p, own, ember)
// events: icebreak { own, x, z, plates, kills } · icetide { at: 'soon' | 'bursts', x, z, r }
const FROST = {
  size: 7, // metres from the middle of a plate to the next
  first: 36,
  every: [30, 20],
  sign: 2.6,
  r: 4.4,
  spots: [3, 6],
  reach: [0, 2.5, 5, 8.5], // metres round the ring, by the embers
  open: 10,
  cold: 6, // health in a second
  again: 18,
};
const iceOn = () => faceOn?.id === 'ice' && place.id === 'harbour',
  frost = {
    plates: null,
    of: null, // the plate of every cell, -1 none
    open: [],
    falls: [], // { p, at, own, ember, ring }
    next: 0,
    told: 0,
    great: null,
    water: new Uint8Array(192 * 192),
    wet: (x, z) => frost.water[clampCell(x, z)] === 1,
  };
// the middle of a plate; the shader of the ground works out the same (places/face-harbour-look.js)
function plateMid(i, j) {
  const f = (v) => v - floor(v);
  return [
    (i + 0.5 + 0.36 * (2 * f(i * 0.754877666 + j * 0.569840291) - 1)) * FROST.size,
    (j + 0.5 + 0.36 * (2 * f(i * 0.381966011 + j * 0.236067977 + 0.5) - 1)) * FROST.size,
  ];
}
function cutPlates() {
  const by = new Map();
  frost.plates = [];
  frost.of = new Int16Array(CC).fill(-1);
  for (let c = 0; c < CC; c++) {
    const x = (c % GW) + 0.5 - HALF,
      z = ((c / GW) | 0) + 0.5 - HALF,
      I = floor(x / FROST.size),
      J = floor(z / FROST.size);
    if (z > hbHigh - 0.5 || hb.deck[c]) continue;
    let d1 = 1e9,
      key = 0,
      mid = null;
    for (let j = J - 1; j < J + 2; j++)
      for (let i = I - 1; i < I + 2; i++) {
        const m = plateMid(i, j),
          d = (m[0] - x) ** 2 + (m[1] - z) ** 2;
        if (d < d1) [d1, key, mid] = [d, (j + 99) * 999 + i + 99, m];
      }
    if (!by.has(key)) {
      by.set(key, frost.plates.length);
      frost.plates.push({ x: mid[0], z: mid[1], cells: [], open: 0 });
    }
    frost.of[c] = by.get(key);
    frost.plates[by.get(key)].cells.push(c);
  }
}
const plateAt = (x, z) => frost.plates?.[frost.of[clampCell(x, z)]] || null;
function thawFrost() {
  frost.water.fill(0);
  Object.assign(frost, { open: [], falls: [], next: FROST.first, told: 0, tides: 0, great: null });
  for (const p of frost.plates || []) p.open = 0;
}
on('reset', thawFrost, -40);
onArrive(() => {
  if (!iceOn()) return;
  thawFrost();
  if (!frost.plates) cutPlates();
  Object.assign(hb, { L: 1, z: hbHigh, v: 0, state: 'ice', great: null });
  for (let i = 0; i < nA; i++) if (py[i] < 0) py[i] = 0;
  hbIn.fill(0);
  hb.ships.forEach((s, k) => s.mode === 'away' && k !== 4 && hbMoor(s, 2 + (k % 3)));
  hbDoors();
  walls();
  iceWater(true);
});
// `solid` in the ice: only the holes are water, and the frozen waves that stand in the ice
function iceWater(all) {
  if (all)
    for (let x = 0; x < GW; x++) {
      for (let r = 0; r < hb.row[x]; r++) {
        const c = r * GW + x;
        if (!hb.deck[c] && !hb.base[c] && solid[c] === 3) solid[c] = 0;
      }
      hb.row[x] = 0;
    }
  for (const p of frost.open) for (const c of p.cells) if (!hb.base[c]) solid[c] = 3;
  for (const [x, z] of hbCrests) if (z < -44) for (let q = -5; q <= 5; q++) solid[clampCell(x + q, z)] = 3;
}
function dropPlate(p, own, ember = 0, sec = FROST.open) {
  if (!p || p.open > 0) return 0;
  const k0 = kills,
    dmg = 14 * hpMul() * 4.2 * power();
  p.open = p.full = sec;
  frost.open.push(p);
  if (own) ((cause = 'ring'), (byRing = 1 + ember));
  for (const c of p.cells) {
    frost.water[c] = 1;
    if (!hb.base[c]) solid[c] = 3;
    onCell(c, (i) => hurt(i, st[i] === 1 ? dmg * (ember > 2 ? 1e5 : 5) : dmg * 14, rr(-1, 1), rr(-1, 1), 3));
  }
  if (own) ((cause = null), (byRing = false));
  if (nearView(p.x, p.z, cam.D + 6, cam.D)) {
    for (let k = 0; k < 9; k++)
      puff(p.x + rr(-3, 3), 0.3, p.z + rr(-3, 3), rr(-1, 1), rr(1.5, 4), rr(-1, 1), rr(0.7, 1.4), rr(0.5, 1), 0.93, 0.97, 1, 0.4);
    for (let k = 0; k < 10; k++)
      part(p.x + rr(-3, 3), 0.3, p.z + rr(-3, 3), rr(-3, 3), rr(3, 9), rr(-3, 3), rr(0.4, 0.9), rr(0.12, 0.26), 0, 1.4, -14, 1.7, 2.1, 2.3);
  }
  return kills - k0;
}
// the plates that a drawn ring brings down
function ringPlates(b) {
  const l = new Set(),
    more = FROST.reach[b.ember ?? hero.ember ?? 0];
  for (const p of b.poly) l.add(plateAt(p[0], p[1]));
  for (const p of frost.plates) {
    const d = hypot(p.x - b.cx, p.z - b.cz);
    if (d < b.R + 1 && inRing(b.poly, p.x, p.z)) l.add(p);
    else if (more && d < b.R + 3 + more && b.poly.some((q) => (q[0] - p.x) ** 2 + (q[1] - p.z) ** 2 < (more + 1) ** 2)) l.add(p);
  }
  l.delete(null);
  l.delete(plateAt(hero.x, hero.z));
  return [...l].filter((p) => p.open <= 0);
}
on(
  'ring',
  (b) => {
    if (b.soft || state !== 'play' || !iceOn()) return;
    b.wet = 0;
    for (const p of ringPlates(b)) for (const c of p.cells) b.wet += max(0, start[c + 1] - start[c]);
  },
  -90,
);
on('break', (b) => {
  if (b.soft || state !== 'play' || !iceOn()) return;
  const l = ringPlates(b),
    ring = { n: l.length, kills: 0, x: b.cx, z: b.cz };
  // from the middle outwards, one after the other
  for (const p of l) frost.falls.push({ p, at: run + 0.1 + 0.035 * hypot(p.x - b.cx, p.z - b.cz), own: true, ember: b.ember || 0, ring });
  if (l.length) snd.play('floes', { x: b.cx, v: 0.9, n: l.length });
  if (l.length && frost.told++ < 2) say('The ice breaks', 'whoever stands on it falls in');
});
function iceBursts(x, z, r) {
  const p = plateAt(x, z);
  emit('icetide', { at: 'bursts', x, z, r });
  snd.boom(4, x);
  by('storm', () => zone(x, z, r + 0.4, 70 * hpMul() * power(), 10, 9));
  if (hypot(hero.x - x, hero.z - z) < r - INSIDE && !hbOnDeck(hero.x, hero.z)) heavy(24, x, z, 5, 'flood');
  for (const q of frost.plates) if (q === p || hypot(q.x - x, q.z - z) < r * 0.8) dropPlate(q, false, 0, 8);
  for (let k = 0; k < 16; k++)
    part(x + rr(-2, 2), 0.4, z + rr(-2, 2), rr(-4, 4), rr(7, 15), rr(-4, 4), rr(0.6, 1.2), rr(0.1, 0.24), 0, 1.2, -16, 1.4, 1.9, 2.2);
  for (let k = 0; k < 7; k++)
    puff(x + rr(-2, 2), 0.5 + k * 0.5, z + rr(-2, 2), rr(-1, 1), rr(4, 9), rr(-1, 1), rr(1.2, 2.2), rr(0.7, 1.2), 0.93, 0.97, 1, 0.45);
  for (const g of giants)
    if (g.alive && !g.fall && !(g.heart > 0) && !SAFE[g.mode] && !['kneel', 'up', 'rage', 'rise', 'stagger'].includes(g.mode))
      if (run - (g.iceAt ?? -99) > FROST.again && hypot(g.x - x, g.z - z) < r + 1.5 * g.S) {
        g.iceAt = run;
        say('The giant breaks in', 'strike its heart');
        weigh(4);
        kneelGiant(g, 0, false);
      }
}
// instead of the tide of the plain night (hbTide, places/place-harbour.js)
function iceTide(dt) {
  if (hb.hold > 0) return void (hb.hold -= dt);
  if (state !== 'play' || frost.great || run < frost.next || still() || stage.on || dir.giantT > 0) return;
  if (goldenNow() || giants.some((g) => g.mode === 'rise')) return;
  frost.next = run + lerp(...FROST.every, min(1, run / 300)) * rr(0.85, 1.15);
  if (frost.tides++ < 2) say('The sea pushes from below', 'leave the red, or go up on a pier');
  snd.play('tide', { x: hero.x, v: 1 });
  const n = Math.round(lerp(...FROST.spots, min(1, run / 300)));
  for (let k = 0, left = n * 4; k < n && left--;) {
    const a = rr(0, TAU),
      d = k ? rr(6, 19) : 0,
      x = clamp(hero.x + hero.vx * 0.7 + sin(a) * d, 4 - HALF, HALF - 4),
      z = clamp(hero.z + hero.vz * 0.7 + cos(a) * d, 4 - HALF, HALF - 4),
      o = { x, z, r: FROST.r, dur: FROST.sign + k * 0.22 };
    if (!plateAt(x, z) || (k && omens.some((q) => q.by === 'icetide' && hypot(q.x - x, q.z - z) < 7)) || !wayOut(o)) continue;
    blowSoon({ ...o, by: 'icetide', f: () => iceBursts(x, z, FROST.r) });
    emit('icetide', { at: 'soon', x, z, r: FROST.r });
    k++;
  }
}
// the great moment: the sea lifts the whole ice and breaks it, from far out to the quay
function iceGreat() {
  if (state !== 'play' || frost.great) return;
  const wait = beatIn(5.4, 16);
  frost.great = { t: 0, wait, z: -99, kills: 0, hit: false };
  emit('greatwave', { wait });
  snd.play('greatwave', { x: hero.x, v: 1, wait });
  say('The sea breaks the ice', 'get up on a pier');
  frost.great.marks = hbGAPS.map(([x, hw]) => omen({ x, z: -60, a: 0, len: 93, hw, dur: wait + 2, flood: true }));
}
function stepGreat(dt) {
  const g = frost.great;
  if (!g) return;
  g.t += dt;
  if (g.t < g.wait) return;
  if (g.z < -98) {
    emit('wavebreak', { x: hero.x, z: hero.z });
    snd.play('wavebreak', { x: hero.x, v: 1 });
  }
  g.z += 60 * dt;
  floodEdge(g.marks, () => g.z);
  const hold = (p) => p.x * 7.31 + p.z * 3.17 - floor(p.x * 7.31 + p.z * 3.17);
  for (const p of frost.plates)
    // some hold: floes in open water
    if (p.z < g.z && p.z > g.z - 6 && p.open < 6 && hold(p) > 0.36) {
      p.open = 0;
      const k = frost.open.indexOf(p);
      if (k >= 0) frost.open.splice(k, 1);
      g.kills += dropPlate(p, false, 0, 7.5);
    }
  if (!g.hit && hero.z < g.z && hero.z > g.z - 8 && hero.z < hbHigh && !hbOnDeck(hero.x, hero.z))
    g.hit = placeBlow(0.1, 1, 6, 'greatwave', 36) ? 'thrown' : 'through';
  if (g.z < 40) return;
  frost.great = null;
  frost.next = run + 26;
  if (g.kills > 60) say(fmt(g.kills), 'the sea took them');
}
function iceHero(dt) {
  const h = hero;
  if (!line.hang) {
    const p = line.pts;
    for (let k = p.length; k--;)
      if (frost.wet(p[k][0], p[k][1])) {
        if (k + 1 < p.length) p[k + 1][2] = 0;
        p.splice(k, 1);
      }
  }
  // nobody runs through a frozen wave
  for (const [x, z] of hbCrests) {
    if (z > -44 || h.dash > 0) continue;
    const dx = h.x - x,
      dz = h.z - z;
    if (abs(dx) < 8.6 && abs(dz) < 0.9) h.z = z + (dz < 0 ? -0.9 : 0.9);
  }
  h.wade = 0;
  if (!h.alive || !frost.wet(h.x, h.z)) return;
  h.wade = 2;
  if (h.dash > 0) return;
  h.x -= h.vx * dt * 0.42;
  h.z -= h.vz * dt * 0.42;
  hitHero(FROST.cold * dt, 'flood');
  if (tick % 6 === 0) puff(h.x + rr(-0.5, 0.5), 0.3, h.z + 0.4, 0, 1.4, 0, 0.7, 0.6, 1, 1, 1, 0.3);
}
// instead of the step of the plain harbour
function iceStep(dt) {
  Object.assign(hb, { L: 1, z: hbHigh, v: 0 });
  if (winT < 0) {
    iceTide(dt);
    stepGreat(dt);
  }
  for (let k = frost.falls.length; k--;) {
    const f = frost.falls[k];
    if (run < f.at) continue;
    frost.falls.splice(k, 1);
    // he has run on meanwhile: where he stands now it holds
    if (plateAt(hero.x, hero.z) !== f.p) f.ring.kills += dropPlate(f.p, true, f.ember);
    if (--f.ring.n) continue;
    const r = f.ring;
    if (r.kills > 4 && typeof ringHit === 'function') ringHit(r.x, r.z - 3, r.kills);
    if (hero.alive) hero.hp = min(hero.max, hero.hp + min(6, r.kills * 0.02)); // as after a ring
    if (r.kills > 100) weigh(r.kills > 400 ? 4 : 3);
    emit('icebreak', { own: true, x: r.x, z: r.z, kills: r.kills });
  }
  for (let k = frost.open.length; k--;) {
    const p = frost.open[k];
    if ((p.open -= dt) > 0) continue;
    p.open = 0;
    frost.open.splice(k, 1);
    for (const c of p.cells) {
      frost.water[c] = 0;
      if (!hb.base[c]) solid[c] = 0;
    }
  }
  if (tick % 10 === 0) iceWater();
  iceHero(dt);
  Object.assign(weather, { rain: 0, snow: 0.45 });
  // the ships lie fast: what they have on board comes down in turns
  if (tick % 3600 === 1800) for (const s of hb.ships) if (s.mode === 'moored') s.load = max(s.load, 2);
  hbShips(dt);
}
{
  const { moment, great } = places.harbour;
  places.harbour.moment = (o) => (iceOn() ? iceGreat(o) : moment(o));
  places.harbour.great = () => (iceOn() ? !!frost.great : great());
}
nights['harbour-ice'] = {
  ...nights.harbour,
  name: 'The frozen Harbour',
  line: 'The sea stands still. The tide comes from below.',
  over: 'The ice breaks up. The ships are free.',
  tough: 1.44,
  bite: 1.1,
};
FACES.harbour = { id: 'ice', name: 'The frozen Harbour', line: 'Your ring breaks the ice under them. The tide comes from below.' };
MEET.unshift(
  ['icetide', () => iceOn() && nearest(omens.filter((o) => o.by === 'icetide' && o.t < 0.9))],
  ['plates', () => iceOn() && run > 4 && !!plateAt(hero.x, hero.z) && { x: hero.x, z: hero.z - 5, r: 4 }],
);
