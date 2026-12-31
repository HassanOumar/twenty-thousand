// ───────── the end of the tale. The armour lies open, and in it sits a boy with a lamp; the player draws the last ring and the roof opens (story/ending-last.js);
// then it is morning, and at last we see who has been telling all this, and to whom.
//   'ending-boy' the real hall, straight after the last blow      'ending' painted, also to be seen again under "Paintings"

// ── the boy in the real world: he stays until the hall is left. Also between the parts of the last fight (giants/toys.js):
//   on, x, z, y (height of his seat), ux, uz (where he looks), look (> 0: his head is bent), up (0 to 1: he looks up), run (0 stands, 1 runs),
//   lamp: true = only his light is to be seen      off: 0 he wears the crown, up to 1 it slides from his head, 1 it lies on the floor
const lastBoy = (() => {
  const place1 = new Inst(1, 4),
    place2 = new Inst(1, 4),
    place3 = new Inst(1, 4),
    colours = heroColours({
      robe: [0.86, 0.58, 0.16, 1.7],
      hem: [0.5, 0.28, 0.08, 1.7],
      straw: [0.95, 0.88, 0.74, 1.2], // pearls
      dark: [0.1, 0.08, 0.1, 1.4], // hair, sash, the board of the crown
      ember: [1.6, 0.85, 0.3, 1.2],
      wood: [0.62, 0.42, 0.14, 1.2],
      trousers: [0.97, 0.8, 0.65, 1.5], // his face and his bare legs: `skin` would get the brows and the beard of the soldiers
    }),
    me = { on: false, x: 0, y: 0, z: 0, ux: 0, uz: 1, look: 0, up: 0, run: 0, lamp: false, off: 0 };
  let mesh = null,
    crown = null,
    bowl = null,
    lies = null; // where the crown fell: it does not turn with him
  // from the height of the battle he has to be found among the thousands: a little larger there, and his flame, too
  const afar = () => (state === 'play' ? 1.45 : clamp(0.85 + cam.D / 90, 1, 1.5)),
    NOTHING = new Float32Array(6), // he wears nothing of what the hero has won (uWon, look/journey.js)
    flood = new Float32Array(4);
  const make = () => {
    mesh = heroMesh({
      inst: place1,
      hat: 'none',
      keg: false,
      brush: false,
      // a child: the head is large, the hair hangs down to his eyes, and there is a small tuft on each side
      more(m, M) {
        m.loft([[1.02, 0.06, 0.06], [1.07, 0.13, 0.13, 0, 0.012], [1.17, 0.176, 0.176, 0, 0.008], [1.28, 0.172, 0.172], [1.36, 0.1, 0.1]], 13, 5, M.trousers); // prettier-ignore
        m.loft([[1.252, 0.184, 0.186, 0, -0.002], [1.3, 0.186, 0.188, 0, -0.004], [1.38, 0.145, 0.15, 0, -0.01], [1.44, 0.06, 0.065, 0, -0.012], [1.455, 0, 0, 0, -0.012]], 13, 5, M.dark); // prettier-ignore
        m.loft([[1.08, 0.12, 0.09, 0, -0.1], [1.2, 0.165, 0.12, 0, -0.085], [1.3, 0.17, 0.12, 0, -0.07]], 11, 5, M.dark); // prettier-ignore
        // large dark eyes, brows that go up in the middle, a small mouth
        for (const s of [-1, 1]) {
          m.loft([[1.168, 0, 0, s * 0.068, 0.157], [1.18, 0.018, 0.012, s * 0.068, 0.162], [1.197, 0.02, 0.012, s * 0.068, 0.162], [1.216, 0, 0, s * 0.068, 0.158]], 9, 5, M.dark); // prettier-ignore
          m.tube([[s * 0.034, 1.238, 0.176, 0.004], [s * 0.066, 1.23, 0.17, 0.0075], [s * 0.098, 1.215, 0.153, 0.003]], 5, 5, M.dark); // prettier-ignore
        }
        m.tube([[-0.02, 1.108, 0.152, 0.003], [0, 1.112, 0.156, 0.006], [0.02, 1.108, 0.152, 0.003]], 5, 5, M.hem); // prettier-ignore
        for (const x of [-0.17, 0.17]) m.loft([[1.3, 0.03, 0.03, x, -0.02], [1.36, 0.062, 0.062, x * 1.12, -0.02], [1.42, 0.03, 0.03, x * 1.15, -0.02], [1.43, 0, 0, x * 1.15, -0.02]], 8, 5, M.dark); // prettier-ignore
      },
    });
    // the crown that is too large and sits askew
    const m = new Mesh();
    m.box(0, 1.415, -0.01, 0.2, 0.075, 0.2, 5, HM.dark);
    m.box(0.02, 1.5, 0.05, 0.27, 0.022, 0.42, 5, HM.wood);
    for (const z of [-0.37, 0.45])
      for (let k = 0; k < 5; k++) for (let j = 0; j < 4; j++) m.box(-0.2 + k * 0.11, 1.45 - j * 0.052, z, 0.018, 0.018, 0.018, 5, HM.straw);
    crown = m.done(place2);
    // the clay bowl his flame stands in
    const b = new Mesh();
    b.loft([[0, 0.09, 0.09], [0.05, 0.06, 0.06], [0.12, 0.06, 0.06], [0.2, 0.15, 0.15], [0.28, 0.19, 0.19], [0.25, 0.14, 0.14], [0.24, 0, 0]], 12, 5, HM.wood); // prettier-ignore
    bowl = b.done(place3);
  };
  on('reset', () => Object.assign(me, { on: false, y: 0, run: 0, up: 0, lamp: false, off: 0 }));
  on('lights', () => {
    if (!me.on) return;
    const f = 1 + 0.05 * sin(drawT * 7.3) + 0.04 * sin(drawT * 11.9);
    light(me.x + me.ux * 0.9, me.z + me.uz * 0.9, 16, 3.4, 6 * f, 3.3 * f, 1.2 * f, 0);
    if (iGem.n < 2590) iGem.d.set([me.x + me.ux * 0.9, me.y + 0.42, me.z + me.uz * 0.9, -0.62 * f * afar()], iGem.n++ * 4);
  });
  on('drawSolid', (C) => {
    if (!me.on || me.lamp) return;
    if (!mesh) make();
    const size = 1.05 * afar(),
      at = (x, y, z, ux, uz, look) => [x, y, z, 0.4 + (me.x + me.z) * me.run * 1.6, 0, 0, ux, uz, 0, size, 14.02, me.run, 0, look, 0, 1];
    place1.d.set(at(me.x, me.y, me.z, me.ux, me.uz, me.look));
    place1.n = 1;
    place1.send();
    if (!me.off) lies = null;
    else lies ||= { x: me.x, z: me.z, ux: me.ux, uz: me.uz };
    const q = me.off,
      l = lies || me,
      // backwards over his head, down behind him to the side, and once up again a little
      go = min(1, q * 1.6),
      hop = q > 0.625 ? 0.1 * sin(((q - 0.625) / 0.375) * PI) : 0,
      a = 0.9 * go;
    place2.d.set(
      at(
        l.x + (l.uz * 0.75 - l.ux * 0.55) * go,
        me.y - 1.36 * size * go * go + hop,
        l.z + (-l.ux * 0.75 - l.uz * 0.55) * go,
        l.ux * cos(a) - l.uz * sin(a),
        l.ux * sin(a) + l.uz * cos(a),
        q ? lerp(-0.7 * sin(go * PI), 0.16, go) : me.look,
      ),
    );
    place2.n = 1;
    place2.send();
    place3.d.set(at(me.x + me.ux * 0.9, me.y, me.z + me.uz * 0.9, me.ux, me.uz, 0));
    place3.n = 1;
    place3.send();
    // heads go back where uUp has come (soldiers/figure-paint.js); for him it is counted from where he stands
    flood.set([me.x, me.z, 0, 0]);
    pAct.use({ ...C, uMk: colours, uWon: NOTHING, uFlood: flood, uUp: me.up ? 0.1 + 5 * me.up : 0 });
    mesh.draw(1);
    pAct.use({ uUp: 0 });
    crown.draw(1);
    bowl.draw(1);
    pAct.use({ uMk: C.uMk, uWon: C.uWon, uFlood: C.uFlood, uUp: C.uUp });
  });
  // the flame of his lamp, on the floor before him
  on('step', () => {
    if (!me.on || tick % 3) return;
    const x = me.x + me.ux * 0.9,
      z = me.z + me.uz * 0.9;
    part(x + rr(-0.03, 0.03), me.y + 0.35, z + rr(-0.03, 0.03), 0, rr(0.5, 0.9), 0, rr(0.25, 0.4), rr(0.16, 0.24), 0, 0, 0, 7, 3, 0.8);
  });
  // while the last ring is drawn he watches the one who draws it; when the roof opens he looks up
  on('step', (dt) => {
    if (!me.on || !ending.phase) return;
    const up = +/rise|sky|dark|colours|end/.test(ending.phase),
      k = 1 - exp(-dt * 2.4),
      x = hero.x - me.x,
      z = hero.z - me.z,
      d = hypot(x, z) + 0.01;
    me.look -= me.look * k;
    me.up += (up - me.up) * k;
    if (up || d < 0.5) return;
    me.ux += (x / d - me.ux) * k;
    me.uz += (z / d - me.uz) * k;
    const l = hypot(me.ux, me.uz) || 1;
    me.ux /= l;
    me.uz /= l;
  });
  return me;
})();

// pieces that lie nearer than r are pushed aside (the same sums as in SHARD, soldiers/figure-paint.js: where a piece comes to rest)
function sweepAside(list, x, z, r) {
  const d = list.d;
  for (let o = 0; o < list.used * 8; o += 8) {
    const s = floor(d[o + 7]) / 16,
      y = max(d[o + 1], 0.13 * s) - 0.13 * s,
      t = (d[o + 5] + sqrt(d[o + 5] ** 2 + 62 * y)) / 31 + 0.16,
      dx = d[o] + d[o + 4] * t - x,
      dz = d[o + 2] + d[o + 6] * t - z,
      q = hypot(dx, dz) + 0.01,
      m = r + 0.7 * s;
    if (q > m) continue;
    d[o] += (dx / q) * (m - q * 0.6);
    d[o + 2] += (dz / q) * (m - q * 0.6);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, list.b);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, d);
}
// Everybody leaves a little room round the boy, and none stands where the picture is seen from. Those who fell with the armour press from behind, so it is
// kept free in every step: wide while he is looked at, small while the last ring is drawn
function roomForHim(first) {
  const b = lastBoy,
    seen = stage.name === 'ending-boy' || /dark|colours|end/.test(ending.phase),
    r = seen ? 6.2 : 2.6;
  near(b.x, b.z, seen ? 15 : r, (i, dx, dz, d) => {
    // (dx, dz): from the middle to him
    if (d < r) {
      px[i] = b.x + (dx / (d + 0.01)) * (r + sd[i] * 0.4);
      pz[i] = b.z + (dz / (d + 0.01)) * (r + sd[i] * 0.4);
    } else if (seen && dz > 0 && abs(dx) < 2 + 0.3 * dz) px[i] = b.x + (dx < 0 ? -1 : 1) * (2 + 0.3 * dz + sd[i] * 0.4);
    else if (!first) return;
    ux[i] = -dx / (d + 0.01);
    uz[i] = -dz / (d + 0.01);
  });
  if (!first) return;
  sweepAside(iBust, b.x - 0.8, b.z + 0.8, 6);
  sweepAside(iChip, b.x - 0.8, b.z + 0.8, 4);
}
on('step', () => lastBoy.on && state === 'won' && roomForHim(), 50);
tales['ending-boy'] = {
  title: 'The boy',
  home: 'palace',
  mood: 'turn',
  len: 12.4,
  live: true,
  say: [[5.6, 10.6, 'He only wanted to see|the fireworks once more.', { at: [0.5, 0.14], size: 58, dark: true, halo: '#0c0a10' }]],
  cues: [
    [0.6, () => snd.play('chime', { v: 0.5 })],
    [4.5, () => snd.play('hat', { v: 0.5 })], // the crown falls
  ],
  start(P) {
    P.night(1);
    const b = lastBoy,
      h = hero;
    // the hero walks up to him
    h.x = h.px = clamp(b.x - 2.35, 2 - HALF, HALF - 2);
    h.z = h.pz = clamp(b.z + 1.1, 2 - HALF, HALF - 2);
    h.vx = h.vz = 0;
    h.ux = 0.86;
    h.uz = -0.5;
    Object.assign(b, { ux: -0.62, uz: 0.78, off: 0 });
    if (inPlace('palace')) for (const l of pl.lamps) l.on = false;
    pl.lit = 0;
  },
  // first one light in the dark; then who sits behind it. He lifts his head, the crown slides off, and he looks up to where there is no sky
  draw(P, t) {
    const b = lastBoy;
    P.world(1);
    P.hole(0.5, 0.56, 3.2 * sm(0.2, 3.6, t) - 0.4, 0.4);
    P.fill([[-30, -20], [-30, 20], [30, 20], [30, -20]], { ink: 3, key: 0, body: -1 }); // prettier-ignore
    b.look = 0.75 * (1 - sm(2.8, 4.1, t));
    b.up = 0.75 * sm(7.0, 8.8, t);
    b.off = ramp(4.0, 5.0, t);
    const near = sm(0.2, 5.4, t),
      away = sm(10.4, 12.4, t);
    P.lead((c) => {
      Object.assign(c, {
        x: b.x - lerp(1.2, 0.62, near) * (1 - away),
        z: b.z + 0.3,
        D: lerp(lerp(8.5, 4.1, near), 26, away),
        p: lerp(lerp(0.4, 0.12, near), 0.75, away),
        yaw: lerp(0.2, -0.06, near) * (1 - away),
        y: lerp(0, 0.24, near) * (1 - away),
      });
    });
  },
  left() {
    Object.assign(lastBoy, { look: 0, off: 1 }); // also when it was cut short
  },
};

// ── the words of the last ring and of the open sky
on('ending', (what) => {
  if (!stage.auto || botOn) return;
  const o = { at: [0.5, 0.87], size: 60, dark: true, halo: '#0c0a10', sure: true };
  // it stands there until it is drawn
  if (what === 'draw') setTimeout(() => stage.note('Draw the ring.', 18, o), 900);
  if (what === 'again') stage.note('Draw the ring.', 14, o);
  if (what === 'close') stage.note('Close it.', 14, o);
  if (what === 'small') stage.note('Bigger. Round all of them.', 9, o);
  if (what === 'closed') stage.noteOff();
  if (what === 'open') {
    emit('taletheme', { who: 'fifth', len: 5 });
    setTimeout(() => stage.note('The last colour that came back was the night.', 4.3, { ...o, size: 54 }), 700);
  }
  if (what === 'look') stage.note('Look up.', 3.4, { ...o, at: [0.5, 0.24], size: 72 });
});

// ── the morning, the painting, and the one who painted it. Six pictures; the last one is the first one of the opening again, many years later.
// grass: n blades between x0 and x1 on the ground y, about h high; they lean with the wind
function grass(P, x0, x1, y, h, n, o = {}) {
  const { t = 0, col = 'malachite', ink = 0, a = 1, seed = 1, w = 0.05 } = o;
  for (let k = 0; k < n; k++) {
    const x = lerp(x0, x1, (k + cast.rnd(k, seed)) / n),
      l = h * (0.55 + 0.75 * cast.rnd(k, seed + 1)),
      d = (cast.rnd(k, seed + 2) - 0.42) * 0.7 * l + 0.09 * l * sin(t * 1.3 + x * 0.8 + k),
      b = y - 0.12 * h * cast.rnd(k, seed + 3);
    P.stroke([[x, b, 1.1], [x + d * 0.3, b + l * 0.6, 0.8], [x + d, b + l, 0.15]], { w, col: k % 4 ? col : 'leaf', k: 1 - ink, a, dry: 0.2, seed: k % 13 }); // prettier-ignore
  }
}
// mist lies between the hills and drifts
const mist = (P, y, k, t, seed = 1) => {
  for (let j = 0; k > 0 && j < 4; j++) P.soft(-6 + j * 6.5 + 0.5 * sin(t * 0.22 + j * 2 + seed), y + 0.25 * sin(j * 2.1 + seed), 5.2, 0.42 + 0.16 * (j % 2), 'white', 0.62 * k);
};
// the next things are painted on the glass before the picture (16 by 9), whatever the camera does; they glide a little faster than it
function onGlass(P, x0, y0, f) {
  const c = P.cam;
  P.layer(1);
  P.push(c.x, c.y, 0, 1 / c.z);
  P.push((x0 - c.x) * c.z * 0.4, (y0 - c.y) * c.z * 0.4);
  f();
  P.pop();
  P.pop();
}
// two wide sleeves that meet on the lap: the hands are in them. x, y, h, turn as the figure of cast.old that sits there
const LAP = way('-.1 .4, .04 .43, .16 .37, .235 .25, .235 .14, .13 .09, .0 .15, -.09 .28');
function lapSleeves(P, x, y, h, turn, col) {
  P.push(x, y, 0, h * turn, h);
  P.fill(LAP, { col, ink: 0.05, ink2: 0.3, soft: true, key: 0.95 });
  P.stroke(way('.045 .42 .4, .08 .32 1, .07 .19 .4'), { w: 0.014, a: 0.6, dry: 0.4, seed: 3 });
  P.pop();
}
// my master sits on the hill and holds me; the boy stands apart with his lamp, until he comes to the other side. s: seconds
const HOLDS = way('.12 1.12, -.2 .68, -.44 .5, -.74 .44, -.86 .38, -.86 .22, -.74 .15, -.45 .14, -.1 .2, .24 .38, .34 .8');
function homeAgain(P, s, t) {
  const comes = sm(4.6, 6.7, s),
    bx = lerp(10.2, 8.98, comes);
  cast.old(P, 8.3, -2.33, 1.98, { turn: -1, hatOn: 0, sit: 1, lean: 0.04, arm: 0.8, arm2: lerp(0.2, -0.95, sm(0.55, 1, comes)), mood: 'joy', gaze: comes > 0.35 ? [8.9, -1.4] : [7.7, -1.7], t });
  cast.kid(P, 7.63, -2.36, 1.1, { hatOn: 0, scarfOn: 0, won: wonBy(6), lean: 0.14, arm: 0.12, arm2: 0.1, mood: 'joy', wind: 0.1, t });
  // his sleeve round my shoulders, and the hand at its end
  P.push(8.3, -2.33);
  P.fill(cast.keep('holdinghand', () => cast.E(-0.86, 0.3, 0.085, 0.075, 14)), { col: 'skin', ink: 0.05, ink2: 0.2, key: 0.95 });
  P.fill(cast.keep('holds', () => P.curve(HOLDS, true, 4)), { col: 'indigo', ink: 0.05, ink2: 0.32, soft: true, key: 1.0 });
  P.stroke(way('.0 .76 .4, -.32 .44 1, -.68 .33 .4'), { w: 0.028, a: 0.6, dry: 0.4, seed: 3 });
  P.pop();
  cast.boy(P, bx, -2.4, 1.12, { turn: -1, crownOn: 0, arm: 0.12, arm2: 0.1, walk: s * 8, step: comes > 0 && comes < 1 ? 0.75 : 0, mood: ['sad', 'calm', comes], gaze: [8.4, -1.2], lean: 0.18 * comes, t });
  cast.lamp(P, 10.62, -2.32, 0.9, t, 0.6);
}
// the boy asleep in the grass, near: his cheek on his arm, my hat as a roof, my master's blue coat over him
const NAPPED = {
  coat: way('-.6 -1.5, .1 -.1, 1.0 .5, 2.2 .62, 3.4 .86, 4.7 .8, 5.8 .2, 6.6 -.7, 7.0 -1.9, 4 -2.1, 1 -2.0'),
  edge: way('-.45 -1.35 .7, .16 -.12 1, 1.02 .42 1, 1.9 .54 .6'),
  folds: ['1.5 .42 .3, 2.1 -.3 1, 2.2 -1.4 .4', '3.5 .76 .3, 4.3 0 1, 4.5 -1.3 .4', '5.0 .6 .3, 5.6 -.3 1, 5.5 -1.4 .3', '.7 .1 .3, 1.1 -.6 1, 1.0 -1.5 .4'].map((l) => way(l)),
  gown: way('-1.5 -1.75, -1.2 -.75, -.4 -.1, .5 .15, 1.1 -.6, .9 -1.8'),
  arm: way('.9 -.75, .1 -.95, -1.2 -1.32, -2.3 -1.42, -2.65 -1.72, -2.3 -2.05, -.8 -2.02, .8 -1.9'),
};
function asleepNear(P, s, t) {
  const breath = sin(t * 1.45);
  P.push(0, 0, 0.012 * breath, 1, 1 + 0.018 * breath);
  P.fill(NAPPED.gown, { col: 'gold', ink: 0.05, ink2: 0.35, soft: true, key: 0.6 });
  P.fill(NAPPED.coat, {
    col: 'indigo',
    ink: 0.03,
    ink2: 0.4,
    soft: true,
    key: 0.7,
    rim: 0.14,
    rimA: 0.2,
    tint: [[3.2, 0.8, 3.0, 0.8, [1, 0.86, 0.6], 0.3, 1, 'add'], [1.2, -1.2, 2.2, 1.4, [0.5, 0.48, 0.66], 0.6, 1]], // prettier-ignore
  });
  P.stroke(NAPPED.edge, { w: 0.17, col: 'gold', dry: 0.2, even: 0.2 });
  for (const f of NAPPED.folds) P.stroke(f, { w: 0.07, a: 0.55, dry: 0.5, seed: 4 });
  // his mark, the ring
  P.stroke(cast.keep('coatmark', () => Array.from({ length: 25 }, (_, k) => [2.95 + 0.34 * cos((k / 24) * TAU + 1), -0.1 + 0.32 * sin((k / 24) * TAU + 1), 1])), { w: 0.1, col: 'gold', dry: 0.2, even: 0.2 }); // prettier-ignore
  P.pop();
  P.fill(NAPPED.arm, { col: 'gold', ink: 0.02, ink2: 0.3, soft: true, key: 0.78, tint: [[-0.9, -1.2, 1.5, 0.5, [0.55, 0.4, 0.42], 0.7, 1]] });
  // the head lies on its side; the hair falls over the brow
  P.push(-1.15, -0.32 + 0.02 * breath, 1.12, 1.18);
  cast.visage(P, 'boy', { m: SLEEPS, yaw: 0.16, gx: 0, gy: 0, blink: 1, shade: 0.25, t: 0 });
  P.pop();
  P.push(-1.78, 0.3 + 0.035 * breath, 1.02, 4.5); // over his brow
  cast.hat(P, 0, 0, 1, 0);
  P.pop();
}
const SLEEPS = { ...cast.moodOf('calm'), open: 0, arc: 1, mc: 0.75, mw: 0.16, ch: 0.95, by: 0.06, bt: 0.12 };
// the brush: its tip is at 0, 0 and it points up
const BRUSH = {
  stick: way('-.075 1, -.06 5.3, 0 5.42, .06 5.3, .075 1'),
  band: way('-.11 .86, -.11 1.2, .11 1.2, .11 .86'),
  hair: way('0 0, -.15 .42, -.11 .9, .11 .9, .15 .42'),
};
function brushAt(P, x, y, turn, s) {
  P.push(x, y, turn, s);
  P.fill(BRUSH.stick, { col: [0.5, 0.28, 0.13], ink: 0.12, key: 1.2 });
  P.stroke([[0.02, 1.3, 0.6], [0.015, 5.1, 1]], { w: 0.035, col: [0.86, 0.62, 0.36], a: 0.7, dry: 0.4 }); // prettier-ignore
  P.fill(BRUSH.hair, { col: 'red', ink: 0.1, ink2: 0.6, soft: true, key: 1.25 });
  P.fill(BRUSH.band, { col: 'gold', ink: 0.1, key: 1.3 });
  P.pop();
}
const PICTURE = [5.3, -0.45, 8.9, 4.85], // the middle of the finished sheet and half its size
  BOWLS = ['vermilion', 'gold', 'malachite', 'rose', 'indigo', 'ink'],
  SUN = [5.6, 2.45, 1.02];
const RING_SKY = [5.6, 2.9, 2.75]; // the last ring in the sky
// the hill in the evening, as in the first picture of the tale, and who stands on it now
function hillNow(P, t, up) {
  cast.old(P, 10.3, -2.34, 1.72, { turn: -1, back: false, col: 'gold', hatOn: 0, sit: 1, look: 0.3 * up, mood: ['calm', 'joy', up], t });
  cast.kid(P, 7.35, -2.2, 0.98, { turn: 1, col: 'indigo', hatOn: 1.3, hatTilt: 0.06, scarfOn: 0, look: 0.62 * up, arm: 0.12, mood: up > 0.3 ? 'joy' : 'calm', t });
  cast.old(P, 8.3, -2.2, 1.95, { turn: 1, col: 'red', hatOn: 0, arm: 0.15, arm2: 0.1, look: 0.4 * up, mood: ['calm', 'joy', up], t });
  // the boy stayed, and he still has his lamp
  P.lamps.push([9.4, -1.75, 1.5, 'fire', 0.6]);
  P.glow(9.4, -2.1, 0.9, 'gold', 0.35);
  cast.lamp(P, 9.4, -2.3, 1.3, t, 1);
}
const EYES_FIRE = [
    [0.9, 0.0, 0.0, 'gold', 'vermilion'],
    [2.1, -0.01, 0.02, 'rose', 'gold'],
    [3.1, 0.01, -0.01, 'malachite', 'gold'],
  ],
  LAST_FIRES = [
    [0.9, 2.6, 3.3, 2.5, 'gold', 'vermilion'],
    [1.5, -3.4, 2.9, 1.7, 'malachite', 'gold'],
    [2.0, 6.3, 3.1, 1.9, 'rose', 'gold'],
    [2.6, -0.4, 3.8, 1.7, 'indigo', 'white'],
    [3.2, 4.2, 2.6, 1.8, 'vermilion', 'gold'],
    [3.9, 0.6, 3.0, 2.1, 'gold', 'rose'],
  ];
tales.ending = {
  title: 'Look up',
  mood: 'end',
  pics: [
    {
      // the first light: my master, I, and then the boy as well
      len: 8.4,
      say: [[2.9, 'My master held me for a long time.', { get at() { return phone.up ? [0.5, 0.21] : [0.5, 0.12]; }, dark: false, size: 50 }]],
      cues: [
        [0.2, () => snd.play('brush', { v: 0.7, r: 3 })],
        [1.4, () => emit('taletheme', { who: 'master', len: 5 })],
      ],
      draw(P, s, t) {
        const c = P.cam,
          near = sm(0.3, 3.2, s),
          day = sm(0, 7.5, s);
        c.x = lerp(5.6, 8.95, near);
        c.y = lerp(-0.35, -1.42, near);
        c.z = lerp(1.05, 2.6, near) + 0.035 * max(0, s - 3.2);
        P.night(0.4 * (1 - sm(0, 4.5, s)) ** 1.5);
        P.paper();
        firstLight(P, t, day);
        homeAgain(P, s, t);
        grass(P, 4.5, 13.5, -2.72, 0.24, 60, { t, seed: 3 });
        // near and dark: what stands between us and them
        onGlass(P, 9, -1.42, () => grass(P, -13, 13, -4.7, 1.25, 52, { t, seed: 9, w: 0.17, ink: 0.55 }));
      },
    },
    {
      // near: the boy asleep
      len: 9.2,
      say: [[3.0, 'That morning the boy slept under my hat.|He was not afraid any more.', { get at() { return phone.up ? [0.5, 0.21] : [0.38, 0.14]; }, dark: false, size: 50 }]],
      cues: [
        [0.5, () => snd.play('chime', { v: 0.25 })],
        [4.6, () => emit('taletheme', { who: 'emperor', len: 5 })],
      ],
      draw(P, s, t) {
        const c = P.cam,
          go = sm(0, 8, s);
        c.x = 1.5;
        c.y = lerp(0.4, 0.6, go);
        c.z = lerp(1.18, 1.04, go);
        P.night(0);
        P.paper();
        P.layer(0.4);
        P.soft(-3 + 0.3 * sin(t * 0.3), 3.4, 7, 3.4, [1, 0.86, 0.55], 0.5);
        P.layer(1);
        P.fill(cast.keep('meadow', () => way('-14 -.6, -6 -.35, 2 -.55, 9 -.4, 18 -.7, 18 -24, -14 -24')), { col: [0.6, 0.71, 0.42], ink: 0, ink2: 1.1, soft: true, key: 0, body: 0.2 }); // prettier-ignore
        grass(P, -9, 17, -0.75, 0.95, 120, { t, seed: 21, w: 0.07, a: 0.8 });
        asleepNear(P, s, t);
        grass(P, -8, 16, -2.35, 0.8, 90, { t, seed: 31, w: 0.075 });
        // small flowers, and petals that come down from the plum tree
        for (let k = 0; k < 15; k++) {
          const x = -7 + 22 * cast.rnd(k, 81),
            y = -2.2 - 1.5 * cast.rnd(k, 82);
          if (x > -3.6 && x < 1.2 && y > -2.6) continue;
          for (let j = 0; j < 5; j++) P.dot(x + 0.09 * cos(j * 1.257 + k), y + 0.08 * sin(j * 1.257 + k), 0.065, 0.06, k % 3 ? 'white' : 'rose', 0.95);
          P.dot(x, y, 0.045, 0.045, 'gold');
        }
        for (let k = 0; k < 9; k++) {
          const q = (t * 0.11 + cast.rnd(k, 91)) % 1;
          const X = -7 + 20 * cast.rnd(k, 92) + 1.6 * sin(t * 0.7 + k) - 3 * q,
            Y = 5.2 - 8.2 * q;
          if (abs(X + 1.4) < 2 && Y < 1.7) continue; // none before his face
          P.push(X, Y, t * 1.1 + k, 0.16, 0.1);
          P.fill(OVAL1, { col: 'rose', k: 0.8, key: 0.9, body: 0.2 });
          P.pop();
        }
        onGlass(P, 1.5, 0.6, () => {
          grass(P, -9, -4.4, -4.8, 2.1, 13, { t, seed: 41, w: 0.24, ink: 0.55 });
          grass(P, 3.6, 13, -4.8, 1.7, 22, { t, seed: 43, w: 0.24, ink: 0.55 });
        });
      },
    },
    {
      // it was painted: the brush paints the sun last of all, a ring, and closes it; then it lies beside the sheet
      len: 8.6,
      say: [[4.0, 'Many years later I painted it all.', { at: [0.42, 0.9], dark: true, size: 50 }]],
      cues: [
        [0.3, () => snd.play('brush', { v: 0.8, r: 4 })],
        [6.3, () => snd.play('hat', { v: 0.4 })],
        [4.2, () => emit('taletheme', { who: 'apprentice', len: 3 })],
      ],
      draw(P, s, t) {
        const c = P.cam,
          off = sm(3.0, 5.6, s),
          ringed = ramp(0.35, 2.9, s),
          a0 = 1.2,
          a = a0 + ringed * TAU * 1.02,
          [sx, sy, sr] = SUN,
          lay1 = sm(4.4, 6.3, s);
        c.x = lerp(6.9, 7.3, off);
        c.y = lerp(1.9, -0.75, off);
        c.z = lerp(1.75, 0.56, off);
        P.night(0);
        P.paper();
        firstLight(P, 9, 1, ringed);
        homeAgain(P, 9, 0);
        grass(P, 4.5, 13.5, -2.72, 0.24, 40, { seed: 3 });
        paintTable(P, t);
        // from the last touch of the brush to its place beside the sheet
        brushAt(P, lerp(sx + cos(a) * sr, 15.6, lay1), lerp(sy + sin(a) * sr, -4.4, lay1), lerp(-0.46, -0.2, lay1), lerp(0.8, 1.3, sm(2.9, 5.2, s)));
      },
    },
    {
      // the one who has told it all, and a child who wears the hat
      len: 7.6,
      say: [[0.7, 'Now I have an apprentice of my own.', { get at() { return phone.up ? [0.5, 0.21] : [0.5, 0.11]; }, size: 50, dark: true, halo: '#0c0a10' }]],
      cues: [[6.7, () => snd.play('whistle', { v: 0.5, r: 3 })]],
      draw(P, s, t) {
        const c = P.cam,
          push = hump(1.1, 1.6, 2.2, 2.7, s),
          up = sm(6.6, 7.4, s);
        c.x = 8.55 + 0.05 * s;
        c.y = -1.02 + 0.5 * up;
        c.z = 2.15 + 0.03 * s - 0.25 * up;
        P.night(0.82);
        P.paper();
        P.lamps.push([8.25, -1.0, 2.6, 'fire', 0.62], [3, -1.4, 6, [1, 0.42, 0.2], 0.3 * (1 - sm(0, 6, s))]);
        village(P, t, { part: 1, lit: 1, look: 0 });
        const Y = -1.86;
        cast.old(P, 9.75, -2.62, 2.35, {
          turn: -1,
          col: 'red',
          hatOn: 0,
          sit: 1,
          arm: 0.4,
          arm2: 0.4,
          mood: ['calm', 'joy', max(push, 0.4)],
          gaze: up > 0.3 ? [4, 6] : [7.4, -1.1],
          t,
        });
        lapSleeves(P, 9.75, -2.62, 2.35, -1, 'red');
        // the low table: the picture on it, the bowls, the lamp
        P.fill(way('7.45 -1.86, 9.0 -1.86, 9.14 -2.0, 7.31 -2.0'), { col: [0.42, 0.24, 0.14], ink: 0.08, key: 0.9 });
        P.fill(way('7.31 -2.0, 9.14 -2.0, 9.12 -2.07, 7.33 -2.07'), { col: [0.3, 0.16, 0.1], ink: 0.35, key: 0.8 });
        for (const x of [7.5, 8.9]) P.fill([[x - 0.06, -2.05], [x + 0.06, -2.05], [x + 0.08, -2.62], [x - 0.08, -2.62]], { col: [0.36, 0.2, 0.12], ink: 0.45, key: 0.7 }); // prettier-ignore
        P.fill(way('7.72 -1.9, 8.62 -1.9, 8.7 -1.965, 7.62 -1.965'), { col: 'white', k: 0.8, key: 1.2 });
        P.stroke(way('7.86 -1.945 .6, 8.05 -1.92 1, 8.2 -1.945 .8, 8.4 -1.915 1, 8.52 -1.945 .6'), { w: 0.02, col: 'malachite', dry: 0.2 });
        P.dot(8.14, -1.918, 0.022, 0.011, 'vermilion');
        cast.lamp(P, 8.84, Y + 0.09, 0.72, t, 1);
        cast.kid(P, 6.95, -2.62, 1.5, {
          col: 'indigo',
          hatOn: 1.3,
          hatTilt: lerp(-0.16, 0.05, sm(1.2, 1.7, s)) + 0.03 * push, // it slides over the eyes and is pushed up again
          scarfOn: 0,
          arm: lerp(0.12, 2.75, push),
          arm2: 0.1,
          lean: 0.08,
          mood: ['wonder', 'joy', sm(3.2, 4.2, s)],
          gaze: up > 0.3 ? [4, 6] : s > 3 ? [9.5, -0.95] : [8.2, -1.95],
          t,
        });
        grass(P, 5, 12.5, -2.78, 0.22, 50, { t, seed: 5, ink: 0.3 });
        // a branch of the plum tree hangs into the picture
        P.layer(1.5);
        P.push(8.9, 2.55, 2.6 + 0.02 * sin(t * 0.8), 1.7);
        cast.plum(P, 0, 0, 1, { open: 1, sway: 0.05 * sin(t) });
        P.pop();
        P.layer(1);
        const u = ramp(6.6, 7.6, s);
        if (u > 0) cast.comet(P, 5.2, -2.4, 7.0, 1.4, u, { col: 'gold' });
        const veil = 1 - ramp(0, 0.55, s);
        if (veil > 0) P.fill(ALLOVER, { col: [0.34, 0.2, 0.12], a: veil, key: 0, body: 0 });
      },
    },
    {
      // old eyes, and in them what the sky does
      len: 4.4,
      cues: EYES_FIRE.map(([s], k) => [s, () => snd.play('boom', { v: 0.5, r: 6 + k })]),
      draw(P, s, t) {
        oldEyes(P, s, t);
      },
    },
    {
      // the same hill, the same village as in the first picture; another master, another child; and he who once was afraid of the dark
      len: 4.4,
      say: [[0.3, 'Look up.', { at: [0.5, 0.885], size: 64, dark: true, halo: '#0c0a10' }]],
      cues: [[0.1, () => emit('taletheme', { who: 'all', len: 8 })], ...boomAt(LAST_FIRES, 3)],
      draw(P, s, t) {
        feastAgain(P, s, t);
      },
    },
    {
      // the last one is a ring, and it stays; in it stands what I have done
      len: 9,
      say: [
        [
          2.5,
          () =>
            ending
              .list()
              .map(([w, n]) => fmt(n) + ' ' + (n === 1 ? w.replace(/s$/, '') : w))
              .join('|') || 'The night belongs|to everyone again.',
          { get at() { return phone.up ? [0.5, 0.21] : [0.5, 0.35]; }, size: 40, dark: true },
        ],
      ],
      cues: [
        [0.5, () => snd.play('whistle', { v: 0.6, r: 2 })],
        [2.0, () => snd.play('boom', { v: 0.8, r: 9 })],
      ],
      draw(P, s, t) {
        feastAgain(P, 4.4 + s, t);
      },
    },
  ],
};
const OVAL1 = cast.E(0, 0, 1, 1, 10),
  DEEP = way('-40 -6, 60 -6, 60 -40, -40 -40'),
  ALLOVER = way('-40 -30, -40 30, 60 30, 60 -30');
// s: seconds since the first of the last two pictures
function feastAgain(P, s, t) {
  const c = P.cam,
    up = sm(4.4, 7.0, s),
    [rx, ry, rr1] = RING_SKY;
  Object.assign(c, { x: lerp(2.7, rx, up), y: lerp(-0.05, 1.75, up), z: 0.95 });
  P.night(NIGHT1);
  P.paper();
  for (let k = 0; up > 0 && k < 70; k++) {
    const q = 0.012 + 0.016 * cast.rnd(k, 63);
    P.dot(-4 + 20 * cast.rnd(k, 61), 1 + 6 * cast.rnd(k, 62), q, q, 'white', up * (0.5 + 0.25 * sin(t * 1.3 + k * 2.1)));
  }
  P.fill(DEEP, { col: 'clay', k: 0.35, ink: 1.1, key: 0, body: 0 }); // on an upright screen one sees further down
  village(P, t, { lit: 1, look: 1 });
  hillNow(P, t, sm(-0.6, 0.6, s));
  skyFires(P, s, LAST_FIRES);
  // the last one is a ring. It burns round both ways, closes, and stays
  const u = ramp(5.0, 5.9, s),
    round = ramp(5.9, 6.7, s),
    glow = sm(6.5, 6.9, s);
  if (u > 0 && u < 1) cast.comet(P, 8.4, -1.2, rx, ry - rr1, u, { col: 'gold', w: 0.07 });
  if (round > 0) {
    P.lamps.push([rx, ry, 7.5, 'gold', 0.5 * glow * (0.75 + 0.25 * (1 - ramp(6.9, 9, s)))], [7.6, -2.0, 3.4, 'gold', 0.35 * glow]);
    const n = floor(110 * round);
    for (let k = 0; k <= n; k++)
      for (const q of [-1, 1]) {
        const a = -PI / 2 + (q * k * PI) / 110,
          age = max(0, s - 5.9 - (0.8 * k) / 110),
          r = rr1 * (1 + 0.012 * sin(k * 5.3)),
          l = (0.16 + 0.34 * cast.rnd(k, q + 3)) * min(1, age * 3),
          X = rx + cos(a) * r,
          Y = ry + sin(a) * r,
          tw = 0.6 + 0.4 * sin(t * 5 + k * 2.4 + q);
        P.spark(X + cos(a) * l, Y + sin(a) * l - 0.12 * min(1, age * 0.4), X, Y, 0.045, k % 5 ? 'gold' : 'vermilion', 0.95 * tw);
        if (k % 10 === 0) P.glow(X, Y, 0.55, 'gold', 0.3);
      }
    if (round < 1)
      for (const q of [-1, 1]) cast.sizzle(P, rx + cos(-PI / 2 + q * round * PI) * rr1, ry + sin(-PI / 2 + q * round * PI) * rr1, 0.36, t);
  }
  const veil = 1 - ramp(0, 0.5, s);
  if (veil > 0) P.fill(ALLOVER, { ink: 3, a: veil * 0.9, key: 0, body: -1 });
}
// the first light over the village. day 0 to 1; sun 0 to 1: how much of it is painted already (left out: it rises)
function firstLight(P, t, day, sun) {
  const [sx, sy, sr] = SUN;
  P.layer(1);
  if (sun === undefined) {
    P.lamps.push([2.2, -0.6 + 1.4 * day, 7, [1, 0.62, 0.3], 0.5 * day], [7, -1, 9, [1, 0.8, 0.5], 0.28 * day]);
    P.layer(0.3);
    P.fill(cast.keep('sundisc', () => cast.E(0, 0, 0.8, 0.8, 34)).map(([x, y]) => [x + 2.35, y + lerp(-0.6, 1.15, day)]), { col: 'vermilion', ink: 0, a: 0.92, key: 0, body: 0 });
    P.layer(1);
  } else {
    const p = cast.keep('sunring', () => Array.from({ length: 61 }, (_, k) => [sx + cos(1.2 + (k / 60) * TAU * 1.02) * sr, sy + sin(1.2 + (k / 60) * TAU * 1.02) * sr, (0.8 + 0.4 * cast.rnd(k >> 2, 5)) * min(1, 0.2 + k / 5)]));
    P.stroke(p, { w: 0.3, col: 'red', raw: true, part: sun, dry: 0.3, even: 0.2 });
    if (sun > 0.9) P.fill(cast.keep('sunin', () => cast.E(sx, sy, sr * 0.96, sr * 0.96, 34)), { col: 'vermilion', ink: 0, a: 0.85 * ramp(0.9, 1, sun), key: 0, body: 0 });
  }
  village(P, t, { part: 1, lit: 0.8 * (1 - day), look: 0 });
  P.layer(0.55);
  mist(P, -0.75, sun === undefined ? 0.9 - 0.35 * day : 0.5, t);
  P.layer(0.8);
  mist(P, -2.1, sun === undefined ? 0.8 * (1 - 0.6 * day) : 0.25, t, 4);
  P.layer(1);
  // smoke from the first fires in the houses, and birds that go out
  for (const [x, y] of [[-3.6, -0.4], [0.6, -0.35], [-5.6, 0.75]]) for (let k = 0; k < 5; k++) P.soft(x + 0.12 * k + 0.12 * sin(t * 0.8 + k), y + k * 0.36 + ((t * 0.22) % 0.36), 0.13 + 0.07 * k, 0.3, [0.72, 0.7, 0.7], 0.34 * (1 - k / 5)); // prettier-ignore
  // held upright the words stand where they fly
  for (let k = phone.up && sun === undefined ? 6 : 0; k < 6; k++) {
    const x = 1.5 + t * 0.75 + k * 0.62 + 0.3 * cast.rnd(k, 51),
      y = 1.35 + 0.1 * t + 0.5 * cast.rnd(k, 52) - 0.16 * abs(k - 2),
      f = 0.13 * sin(t * 7 + k * 1.7);
    P.stroke([[x - 0.2, y + f, 0.3], [x - 0.06, y + 0.04, 1], [x, y, 0.8], [x + 0.06, y + 0.04, 1], [x + 0.2, y + f, 0.3]], { w: 0.035, dry: 0.1 }); // prettier-ignore
  }
}
// the picture was a picture: its edges, the table, the colours
function paintTable(P, t) {
  const [x, y, w, h] = PICTURE,
    far = 40,
    wood = { col: [0.34, 0.2, 0.12], ink: 0.12, key: 0.3, body: 0 };
  for (const [a, b, c1, d] of [
    [x - far, y + h, x + far, y + far],
    [x - far, y - far, x + far, y - h],
    [x - far, y - h, x - w, y + h],
    [x + w, y - h, x + far, y + h],
  ])
    P.fill([[a, b], [a, d], [c1, d], [c1, b]], wood); // prettier-ignore
  for (let k = 0; k < 9; k++) {
    const Y = -9.5 + k * 2.3;
    if (abs(Y - y) < h) {
      P.stroke([[x + w + 0.2, Y, 1], [x + w + 14, Y + 0.2, 0.6]], { w: 0.05, a: 0.35, dry: 0.7, seed: k }); // prettier-ignore
      P.stroke([[x - w - 14, Y, 1], [x - w - 0.2, Y + 0.1, 0.6]], { w: 0.05, a: 0.35, dry: 0.7, seed: k + 20 }); // prettier-ignore
    } else P.stroke([[x - 26, Y, 1], [x, Y + 0.3, 0.7], [x + 26, Y, 1]], { w: 0.05, a: 0.35, dry: 0.7, seed: k + 40 }); // prettier-ignore
  }
  // the shadow of the sheet
  P.fill([[x - w, y - h], [x + w, y - h], [x + w + 0.25, y - h - 0.28], [x - w + 0.25, y - h - 0.28]], { ink: 1.6, a: 0.5, a2: 0.1, key: 0, body: -1 }); // prettier-ignore
  // the light of a lamp that stands beside it
  P.lamps.push([18.5, 5.5, 9, 'fire', 0.4 + 0.03 * sin(t * 7.3)]);
  BOWLS.forEach((col, k) => {
    P.push(19.9, 5.4 - k * 1.8);
    P.soft(0.12, -0.16, 0.95, 0.88, [0.4, 0.3, 0.3], 0.6, { how: 'mul' });
    P.fill(cast.E(0, 0, 0.78, 0.74, 22), { col: 'white', ink: 0.05, ink2: 0.25, key: 0.8 });
    P.fill(cast.E(0, 0, 0.55, 0.51, 18), { col, ink: col === 'ink' ? 1.4 : 0.05, key: 1.1, tint: [[-0.15, 0.2, 0.25, 0.12, [1, 1, 1], 0.4, 1, 'add']] });
    P.pop();
  });
}
// very near: my old eyes look up. Each firework lights the face in its colour and blooms once more in both of them
const PUPIL = cast.E(0, 0, 1, 1, 34),
  BROW = way('-.24 -.01, -.17 .045, -.03 .07, .12 .04, .29 -.07, .14 -.025, -.02 -.01, -.16 -.035'),
  UPPERLID = Array.from({ length: 17 }, (_, k) => {
    const u = k / 8 - 1;
    return [u * 0.15, 0.13 - 0.08 * u * u, 1 - u ** 4];
  });
function oldEyes(P, s, t) {
  const c = P.cam,
    gy = lerp(-0.2, 0.9, sm(0, 0.8, s)),
    blink = hump(1.62, 1.7, 1.74, 1.86, s),
    line = { col: [0.52, 0.31, 0.23], pure: true, a: 0.7, dry: 0.4 },
    flat = { k: 1, flat: true, body: 0, pure: true };
  c.x = 0.3;
  c.y = 1.3 + 0.02 * s;
  c.z = 1.95 + 0.04 * s;
  P.layer(1);
  P.night(0.8);
  P.paper();
  let warm = 0,
    col = 'gold';
  for (const [at, , , c1] of EYES_FIRE) {
    const k = s > at ? exp(-(s - at) * 1.1) * min(1, (s - at) * 9) : 0;
    if (k > warm) ((warm = k), (col = c1));
  }
  P.lamps.push([4, 5, 13, 'fire', 0.42], [5, 5, 10, col, 0.6 * warm]);
  P.push(0, 0, 0, 6.6);
  cast.visage(P, 'old', { face: 0, hair: false, yaw: 0.06, t, lit: [1, col, 0.25 + 0.55 * warm] });
  P.stroke(way('.06 .06 .3, .13 -.09 1, .1 -.15 1, .02 -.15 .3'), { ...line, w: 0.03 });
  for (const q of [-1, 1]) {
    P.push(0.05 + q * 0.33, 0.17, 0, q, 1);
    P.push(0, 0.27);
    P.fill(BROW, { col: [0.96, 0.94, 0.89], ink: 0, soft: true, key: 0.9, body: 0.4 });
    P.pop();
    for (const l of ['-.15 -.18 .3, 0 -.215 1, .15 -.18 .3', '.21 .02 .3, .28 .045 1, .35 .05 .3', '.21 -.05 .3, .28 -.06 1, .35 -.09 .3']) P.stroke(cast.keep('age' + l, () => way(l)), { ...line, w: 0.016 }); // prettier-ignore
    if (blink > 0.5) P.stroke(way('-.12 -.01 .4, 0 -.05 1, .12 -.01 .4'), { ...line, w: 0.035, col: [0.16, 0.1, 0.09], a: 1 });
    else {
      const oval = (x, y, rx, ry, col1) => (P.push(x, y, 0, rx, ry), P.fill(PUPIL, { ...flat, col: col1 }), P.pop());
      oval(0, 0, 0.115, 0.128, [0.99, 0.95, 0.88]);
      P.push(0.012 * q, 0.012 * gy);
      oval(0, 0, 0.078, 0.115, [0.2, 0.12, 0.1]);
      oval(0, 0.004, 0.067, 0.1, [0.05, 0.045, 0.1]);
      for (const [at, X, Y, c1, c2] of EYES_FIRE) cast.bloom(P, X * q, Y - 0.012, 0.068, s - at, { col: c1, col2: c2, n: 40, life: 2.2, seed: at, w: 0.0036, tail: 0.4, fall: 0.02 });
      oval(0.028 * q, 0.062, 0.016, 0.02, [1, 0.97, 0.9]);
      P.pop();
      P.stroke(UPPERLID, { w: 0.04, col: [0.16, 0.1, 0.09], pure: true, dry: 0.05, raw: true, even: 0.01 });
    }
    P.pop();
  }
  P.pop();
  // held upright one would see the bare head and no beard: only the band with the eyes stays
  if (phone.up) for (const l of ['-20 3.1, 20 3.1, 20 30, -20 30', '-20 -.9, 20 -.9, 20 -30, -20 -30']) P.fill(cast.keep('band' + l, () => way(l)), { ink: 3, key: 0, body: -1 });
  const veil = 1 - ramp(0, 0.35, s) + ramp(4.1, 4.4, s);
  if (veil > 0) P.fill(ALLOVER, { ink: 3, a: min(1, veil), key: 0, body: -1 });
}
let fallen = null; // the giant whose fall has won the night
on('win', (g) => (fallen = g));
if (hasScreen)
  endShow.unshift((result, next) => {
    if (!result.won || !lastNight()) {
      next();
      return {};
    }
    const first = taleFirst('ending'),
      // on the free floor before the throne: the armour has fallen open there (giants/emperor.js moves him down from his steps at that moment)
      x = clamp(fallen?.x ?? hero.x, 8 - HALF, HALF - 8),
      z = clamp(fallen?.z ?? hero.z, 8 - HALF, HALF - 8);
    let now = null;
    Object.assign(lastBoy, { on: true, x, y: 0, z, ux: -0.62, uz: 0.78, look: 0, up: 0, run: 0, lamp: false, off: first ? 0 : 1 });
    roomForHim(true);
    ending.boy = { x, z };
    const sky = () => (now = skyEnding(() => (first ? ((now = stage), stage.play('ending', next)) : next())));
    if (first) {
      now = stage;
      stage.play('ending-boy', sky);
    } else setTimeout(sky, 0); // the first thing it does is to give the controls back
    return { skip: () => now?.skip?.() };
  });
