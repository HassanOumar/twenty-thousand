// ───────── the Silver River in the fog. One sees only as far as one's light, and that belongs together with:
//   Light   The hero's own light reaches some eleven metres, with every ember on the brush a step more. What stands out of the fog one sees from afar: flags,
//           giants, hills, the heads of the lamps. Every danger on the ground shines through it in red. A ring or a blast tears a hole that closes again.
//   Lamps   A stone lamp stands at every bridge. A blow, a dash or a ring lights it, and it stays lit: it keeps its round clear and shows who stands there.
//           Water carriers near it put it out, and so does the great wave. When all are lit, the fog lifts for a while; then they have burnt down.
//   Giants  A giant that comes for the hero at a lit lamp looks into the light: the lamp bursts, the giant is on its knee, its heart lies open.
//   fog.clear(x, z)     0 thick fog to 1 clear, as it is drawn        fog.lamps     [{ x, z, lit, on: 0 to 1 how bright, dark: seconds until it can be lit }]
// events: lamp { at: 'lit' | 'out' | 'bursts' | 'all', x, z, left }
const FOG = {
  see: [
    [0, 13],
    [60, 11.5],
    [240, 9.5],
  ], // prettier-ignore  metres the own light reaches
  ember: 1.3,
  lamp: 14,
  blind: 9, // so near the giant and the hero have to be to the lamp
  again: 18, // seconds until the same giant can be blinded once more
  dark: 24, // seconds a lamp is dead after it has burst
  water: 7, // metres from which a carrier puts it out
  lift: 40, // seconds without fog when all are lit
};
const fogOn = () => faceOn?.id === 'fog' && place.id === 'river',
  fog = {
    thick: 1,
    want: 1,
    lift: 0,
    see: 13,
    lamps: [],
    holes: [], // { x, z, r, t, life }
    clear(x, z) {
      if (!fogOn()) return 1;
      const near1 = (X, Z, r) => 1 - smooth01((hypot(x - X, z - Z) - r + 3) / 5);
      let c = max(1 - fog.thick, near1(hero.x, hero.z, fog.see));
      for (const l of fog.lamps) if (l.on > 0) c = max(c, near1(l.x, l.z, FOG.lamp * l.on));
      for (const h of fog.holes) c = max(c, near1(h.x, h.z, h.r * holeOpen(h)));
      return c;
    },
  };
const holeOpen = (h) => min(1, h.t * 5) * clamp((h.life - h.t) / (h.life * 0.6), 0, 1);
const tearFog = (x, z, r, life) => fogOn() && (fog.holes.length > 11 && fog.holes.shift(), fog.holes.push({ x, z, r, t: 0, life }));

// one at every bridge, beside its end that lies nearer to the start
function standLamps() {
  for (const b of silver.bridges) {
    const spots = [];
    for (const e of [-1, 1])
      for (const s of [-1, 1]) {
        const x = b.x + b.ux * (b.l + 1.4) * e - b.uz * (b.w + 1.3) * s,
          z = b.z + b.uz * (b.l + 1.4) * e + b.ux * (b.w + 1.3) * s;
        if (max(abs(x), abs(z)) < HALF - 6 && silver.at(x, z) < -0.8 && !solid[clampCell(x, z)] && hypot(x, z) > 7)
          spots.push({ x, z, d: hypot(x, z) });
      }
    spots.sort((p, q) => p.d - q.d);
    if (!spots.length || fog.lamps.some((l) => hypot(l.x - spots[0].x, l.z - spots[0].z) < 16)) continue;
    const { x, z } = spots[0],
      l = { x, z, lit: false, on: 0, dark: 0, wet: 0, r: 0.8 };
    l.body = hittable({
      x,
      z,
      r: 1,
      n: 1,
      on: () => fogOn() && !l.lit && l.dark <= 0,
      hit: () => lightLamp(l),
    });
    fog.lamps.push(l);
  }
}
onArrive(() => {
  Object.assign(fog, { thick: 0.5, want: 1, lift: 0, holes: [], told: 0 });
  if (!fogOn()) return;
  if (!fog.lamps.length) standLamps();
  for (const l of fog.lamps) (Object.assign(l, { lit: false, on: 0, dark: 0, wet: 0 }), (l.body.left = 1));
});
const darkLamps = () => fog.lamps.filter((l) => !l.lit).length;
function lightLamp(l) {
  l.lit = true;
  l.wet = 0;
  const left = darkLamps();
  tearFog(l.x, l.z, FOG.lamp + 5, 3);
  zone(l.x, l.z, 4, 60 * hpMul() * power(), 8, 5);
  for (let k = 0; k < 5; k++) dropJade(l.x, l.z, 5, rr(-3, 3), rr(-3, 3));
  for (let k = 0; k < 18; k++) part(l.x, 2.6, l.z, rr(-4, 4), rr(1, 6), rr(-4, 4), rr(0.4, 0.9), rr(0.05, 0.1), 0, 1.4, -6, 6, 3.4, 0.9);
  emit('lamp', { at: 'lit', x: l.x, z: l.z, left });
  if (!left) {
    fog.lift = FOG.lift;
    hero.ember = 3;
    say('The fog lifts', 'all lamps burn');
    emit('lamp', { at: 'all', x: l.x, z: l.z, left });
  } else if (!fog.told) {
    fog.told = 1;
    say('A lamp burns', 'light them all, and the fog lifts');
  } else if (left % 3 === 0 || fog.told++ < 2) say('A lamp burns', left === 1 ? 'one is still dark' : `${left} are still dark`);
}
function lampOut(l, at, dark = 0) {
  if (!l.lit) return;
  Object.assign(l, { lit: false, dark, wet: 0 });
  l.body.left = 1;
  for (let k = 0; k < 6; k++) puff(l.x + rr(-0.6, 0.6), 2.4, l.z + rr(-0.6, 0.6), 0, 1.8, 0, 1.6, 1.4, 0.8, 0.82, 0.86, 0.4);
  emit('lamp', { at, x: l.x, z: l.z, left: darkLamps() });
}
function blindGiant(l, g) {
  g.blindAt = run;
  lampOut(l, 'bursts', FOG.dark);
  tearFog(l.x, l.z, 26, 9);
  zone(l.x, l.z, 6, 300, 9, 6);
  for (let k = 0; k < 40; k++) part(l.x, 2.6, l.z, rr(-13, 13), rr(2, 11), rr(-13, 13), rr(0.4, 1), rr(0.07, 0.15), 0, 1.4, -8, 7, 4.4, 1.6);
  weigh(4);
  say('The giant sees nothing', 'strike its heart');
  kneelGiant(g, 0, false);
}

function stepFog(dt) {
  if (!fogOn()) return;
  // against a giant he holds his light high
  const see = curve(FOG.see, run) + FOG.ember * (hero.ember || 0) + (giants.length ? 3.5 : 0);
  fog.see += clamp(see - fog.see, -dt * 9, dt * 9);
  // the great wave drives it away; behind it, it comes back
  const wave = deluge.t > deluge.wait && deluge.t >= 0;
  fog.lift = max(0, fog.lift - dt);
  if (fog.lift > 0 && fog.lift <= dt * 1.01 + 1e-6) for (const l of fog.lamps) lampOut(l, 'out', 3); // they have burnt down
  fog.want = fog.lift > 1 || wave || state === 'won' ? 0 : dir.main ? 0.82 : 1;
  fog.thick += clamp(fog.want - fog.thick, -dt * 0.6, dt * 0.16);
  for (let k = fog.holes.length; k--;) if ((fog.holes[k].t += dt) > fog.holes[k].life) fog.holes.splice(k, 1);
  const carriers = tick % 15 === 0 ? [] : null;
  if (carriers) for (let i = nextOfKind(-1); i < nA; i = nextOfKind(i)) if (ty[i] === kindNo.water && st[i] === 1 && !dead[i]) carriers.push(i);
  for (const l of fog.lamps) {
    l.on = clamp(l.on + (l.lit ? dt * 1.4 : -dt * 1.8), 0, 1);
    l.dark = max(0, l.dark - dt);
    if (carriers && l.lit && fog.lift <= 0) {
      l.wet = carriers.some((i) => hypot(px[i] - l.x, pz[i] - l.z) < FOG.water) ? l.wet + 15 / 60 : 0;
      if (l.wet > 1.4) {
        emit('splash', { x: l.x, z: l.z, r: 2 });
        lampOut(l, 'out', 2);
      }
    }
    if (l.lit && wave && silver.at(l.x, l.z) > 0 && abs(deluge.front - l.z) < 3) lampOut(l, 'out', 6);
    // nobody walks through a stone
    const dx = hero.x - l.x,
      dz = hero.z - l.z,
      d = hypot(dx, dz);
    if (d < l.r && d > 0.01 && hero.dash <= 0) {
      hero.x = l.x + (dx / d) * l.r;
      hero.z = l.z + (dz / d) * l.r;
    }
    if (!l.lit || l.on < 0.6 || d > FOG.blind) continue;
    for (const g of giants)
      if (g.alive && !g.fall && !(g.heart > 0) && !SAFE[g.mode] && !['kneel', 'up', 'rage', 'rise', 'stagger'].includes(g.mode))
        if (run - (g.blindAt ?? -99) > FOG.again && hypot(g.x - l.x, g.z - l.z) < FOG.blind) {
          blindGiant(l, g);
          break;
        }
  }
}
on('break', (b) => !b.soft && tearFog(b.cx, b.cz, b.R + 5, 8));
on('blast', (b) => b && b.x !== undefined && (b.r || 0) > 2.5 && tearFog(b.x, b.z, b.r + 3, 4));

nights['river-fog'] = {
  ...nights.river,
  name: 'The River in the fog',
  line: 'You see only as far as your light.',
  over: 'The fog is gone. Green is back.',
  has: ['sweeper', 'water', 'lantern'],
  rule: stepFog,
  // no arrows out of the dark: men with lanterns come instead, one sees their light
  script: nights.river.script.map(([t, what, o]) => (what === 'archers' ? [t, 'lanterns', { n: min(10, o.n - 4) }] : [t, what, o])),
  escort: [
    [10, 'lanterns', { n: 8 }],
    [22, 'sweepers', { n: 3 }],
    [36, 'water', { n: 3 }],
  ],
};
FACES.river = { id: 'fog', name: 'The River in the fog', line: 'You see only as far as your light. A lit lamp blinds giants.' };
MEET.unshift(
  ['lamp', () => fogOn() && run > 2 && nearest(fog.lamps.filter((l) => !l.lit && hypot(l.x - hero.x, l.z - hero.z) < 15))],
  ['fog', () => fogOn() && run > 14 && fog.thick > 0.9 && { x: hero.x + fog.see * 0.8, z: hero.z, r: 3 }],
);
