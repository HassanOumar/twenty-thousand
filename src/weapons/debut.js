// ───────── right after a choice: about two seconds that belong to the new thing alone. Everything else holds its fire, time runs at half speed,
// it shows itself beside the hero, and its name is written next to it. A pair that has just been made does the same.
const SOLO = { sec: 1.9, pace: 0.5 }; // seconds on the clock of the player, and how fast the game runs meanwhile
function debut(k) {
  if (state !== 'play' || (vowed('bare') && kindOf(k) === 'weapon')) return;
  solo = { key: k, t: SOLO.sec };
  slowly(SOLO.sec, SOLO.pace);
  hero.inv = max(hero.inv, 0.6); // at half speed that is more than a second for the player; whatever is announced afterwards strikes him
  nameIt(UP[k].name, UP[k].steps[stepOf(k) - 1]);
  later(0.12, () => hero.alive && by(k, () => {
    loud = 1.25;
    later(0.5, () => (loud = 1));
    acts(k);
    SHOWS[k] ? SHOWS[k](hero, stepOf(k)) : showWeapon(k);
  }));
}
on('step', (dt) => {
  if (solo && (solo.t -= dt / max(0.1, slow)) <= 0) solo = null;
}, -95);
// its name and what it does, in the line at the top; whoever wants to show it beside the hero listens to 'debut'
function nameIt(name, line) {
  say(name, line);
  emit('debut', { name, line });
}
// room around the hero, so that one can see it: those near are pushed back once
function makeRoom(h, r = 6) {
  near(h.x, h.z, r, (i, dx, dz, d) => {
    if (st[i] !== 1 || fm[i]) return;
    vx[i] += (dx / d) * 9;
    vz[i] += (dz / d) * 9;
  });
}
function showWeapon(k) {
  const w = WEAPON[k],
    l = L(k);
  makeRoom(hero, 4);
  if (!w.fire) return; // those that are always there: blades, dragon, kite and tiger are seen at once
  // more than once: the first time one still looks at the card
  for (const t of AGAIN[k] || [0, 0.45]) later(t, () => hero.alive && w.fire(l, hero));
  timers[k] = max(1.1, w.wait(l) * 0.6);
}
const AGAIN = { thunder: [0, 0.22, 0.44, 0.66], wheel: [0], rockets: [0, 0.3, 0.6] };
// strokes that run round and outwards over the heads: { x, z, r0, r1, t, d, gold }. look/strokes.js paints them
let sweeps = [];
const sweep = (h, r0, r1, d = 0.6, gold = false) => sweeps.push({ x: h.x, z: h.z, r0, r1, t: 0, d, gold });
on('step', (dt) => {
  for (let k = sweeps.length; k--; ) if ((sweeps[k].t += dt) > sweeps[k].d) sweeps.splice(k, 1);
});
on('reset', () => (sweeps = []));
// a new power of the ring: a small ring round the hero goes up with it
function showRing(k, poly, extra) {
  const b = makeRing(poly, { soft: true, dur: 0.3, pig: UP[k].pig, by: 'debut', debut: k, ...extra });
  if (b) CRAFT[k]?.ring?.(b, L(k));
}
on('ringblast', (b) => {
  if (b.debut) by(b.debut, () => CRAFT[b.debut]?.up?.(b, L(b.debut)));
});
const SHOWS = {
  echo: (h) => showRing('echo', circle(h.x, h.z, 4.6)),
  pull: (h) => showRing('pull', circle(h.x, h.z, 6), { pull: true, dur: 0.6 }),
  fall: (h) => showRing('fall', circle(h.x, h.z, 5)),
  frost: (h) => showRing('frost', circle(h.x, h.z, 5)),
  spikes: (h) =>
    showRing('spikes', Array.from({ length: 20 }, (_, q) => {
      const a = (q / 20) * TAU - PI / 2,
        r = [6.4, 4.4, 2.8, 4.4][q % 4];
      return [h.x + cos(a) * r, h.z + sin(a) * r];
    })),
  // two side by side, and both once more
  eight(h, s) {
    const n = min(3, s + 1),
      all = Array.from({ length: n }, (_, k) => circle(h.x + (k - (n - 1) / 2) * 8.2, h.z, 3.8));
    all.forEach((p, q) => later(0.16 * q, () => makeRing(p, { soft: true, dur: 0.2, pig: 'rose', by: 'debut' })));
    all.forEach((p, q) => later(0.75 + 0.14 * q, () => makeRing(widen(p, 2), { soft: true, dur: 0.12, pig: 'gold', by: 'debut' })));
  },
  // the whole length at once: a golden line runs out round the hero
  long(h) {
    lineUp();
    const n = 90,
      c = pigment('gold');
    for (let k = 0; k < n; k++)
      later(0.007 * k, () => {
        const a = k * 0.21,
          r = 2 + k * 0.13;
        part(h.x + cos(a) * r, 0.4, h.z + sin(a) * r, -sin(a) * 2, 0, cos(a) * 2, 0.8, 0.45, 4, 0, 0, c[0] * 5, c[1] * 5, c[2] * 5);
      });
    showRing('long', circle(h.x, h.z, 7.5), { dur: 0.6 });
  },
  burn(h, s) {
    if (s > 1) return showRing('burn', circle(h.x, h.z, 5));
    // fire runs once round the hero, as it runs along the line
    for (let q = 0; q < 26; q++) fuse(0.03 * q, h.x + cos(q * 0.2417) * 5, h.z + sin(q * 0.2417) * 5, 1.5, 42 * hot, 5, 'gold', 2);
  },
  heart(h, s) {
    makeRoom(h, 6);
    for (let q = 0; q < 3; q++) later(0.2 * q, () => sweep(h, 1, 6, 0.8));
    if (s > 1) heal({ kills: 200 });
    if (s > 2) makeRing(circle(h.x, h.z, 7, 30), { soft: true, dur: 0.05, pig: 'malachite', by: 'debut' });
  },
  // the three blows, one after the other, into those who stand next to him
  brush(h, s) {
    for (let q = 0; q < (s > 2 ? 4 : 3); q++) later(q > 2 ? 1.1 : 0.02 + 0.27 * q, () => strike());
    if (s !== 2) return;
    later(1.3, () => by('strike', () => toy('crest', h.x, h.z, { a: h.blow ? h.blow.a : atan2(h.ux, h.uz), life: 0.5, w: 2.6 })));
  },
  // one, two, three: they light up on the brush
  ember(h) {
    hero.ember = 0;
    for (let q = 0; q < 3; q++) later(0.15 + 0.3 * q, () => (kindle(1), sweep(h, 1, 2.6 + q, 0.4, true)));
  },
  feet(h, s) {
    if (s > 2) h.quick = max(h.quick, 2.6);
    makeRoom(h, 6);
    for (let q = 0; q < 3; q++) later(0.24 * q, () => sweep(h, 1.4, 4.6, 0.6));
  },
  // what a dash looks like now, once round the hero without moving him
  dash(h, s) {
    const x = h.ux || 0,
      z = h.uz || 1,
      X = inside(h.x + x * 8),
      Z = inside(h.z + z * 8);
    cut(h.x, h.z, X, Z, 1.4, 44 * hot, 9, 6);
    makeRoom(h, 6);
    for (let q = 0; q < s + 1; q++) later(0.26 * q, () => (q % 2 ? streak(X, Z, inside(X + z * 7), inside(Z - x * 7), 1.6, 'gold') : streak(h.x, h.z, X, Z, 1.6, 'gold')));
    if (s > 1) burnGround([[h.x - z * 1.2, h.z + x * 1.2], [X - z * 1.2, Z + x * 1.2], [X + z * 1.2, Z - x * 1.2], [h.x + z * 1.2, h.z - x * 1.2]], null, 3);
    if (s > 2) explode(X, Z, 4.6, 44 * hot, 13, 'indigo', 0);
  },
  magnet(h, s) {
    // there is always some jade to see it with
    for (let k = 0; k < 16; k++) gems.push({ x: h.x + cos(k * 2.4) * (4 + k * 0.4), z: h.z + sin(k * 2.4) * (4 + k * 0.4), y: 2, v: 1, s: 1, g: 0, vx: 0, vz: 0, t: 0 });
    for (const g of gems) if (hypot(g.x - h.x, g.z - h.z) < (s > 1 ? 70 : 14)) g.g = 0.01;
    later(0.4, () => sweep(h, 1, 3.5, 0.5));
    for (let k = 0; k < s + 2; k++) toy('disc', h.x, h.z, { x0: h.x, z0: h.z, to: [h.x + cos(k * 1.257) * 9, h.z + sin(k * 1.257) * 9], life: 1.1 });
  },
};

// ───────── a pair shows itself: a ring round the hero with everything that belongs to it, and the weapon of the pair right after
on(
  'pair',
  (c) => {
    if (state !== 'play') return;
    const [a, b, name, text] = c;
    later(0.9, () => {
      const h = hero;
      if (!h.alive) return;
      solo = { key: b, t: SOLO.sec };
      slowly(SOLO.sec, SOLO.pace);
      h.inv = max(h.inv, 1.5);
      nameIt(name, text);
      ring3(h.x, h.z, 6, 0.5, pigment(UP[a].pig), 0.7);
      later(0.12, () => ring3(h.x, h.z, 8, 0.6, pigment(UP[b].pig), 0.7));
      if (PREMIERE[name]) by(b, () => PREMIERE[name](h));
      else SHOWS[a](h, stepOf(a));
    });
  },
  5,
);
const PREMIERE = {
  'Burning tiger': (h) => {
    const t = aim(h.x, h.z, 10, 10, 2) || [h.x + 5, h.z];
    makeRing(circle(t[0], t[1], 4.6, 20), { soft: true, dur: 0.3, pig: 'gold', by: 'tiger' });
  },
  'Dragon road': (h) => dragonRoad(Array.from({ length: 46 }, (_, k) => [h.x + cos(k * 0.2) * (3 + k * 0.16), h.z + sin(k * 0.2) * (3 + k * 0.16)]), 34),
  'Live wire': (h) => {
    for (let k = 0; k < 5; k++) bolt(h.x + cos(k * 1.257) * 3, h.z + sin(k * 1.257) * 3, 5, 42 * hot, 0.5);
  },
  'Endless knot': (h) => {
    const all = [-8, 0, 8].map((q) => circle(h.x + q, h.z, 3.8));
    all.forEach((p, k) => later(0.14 * k, () => makeRing(p, { soft: true, dur: 0.15, pig: 'gold', by: 'debut' })));
    dragonRoad(all.flatMap((p) => widen(p, 2.5)), 46);
  },
};
