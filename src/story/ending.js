// ───────── the end of the tale. The armour lies open, and in it sits a boy with a lamp; the player draws the last ring and the roof opens (story/ending-last.js);
// then it is morning, and at last we see who has been telling all this, and to whom.
//   'ending-boy' the real hall, straight after the last blow      'ending' painted, also to be seen again under "Paintings"

// ── the boy in the real world: he stays until the hall is left. Also between the parts of the last fight (giants/toys.js):
//   on, x, z, y (height of his seat), ux, uz (where he looks), look (> 0: his head is bent), run (0 stands, 1 runs), lamp: true = only his light is to be seen
const lastBoy = (() => {
  const place1 = new Inst(1, 4),
    colours = heroColours({
      robe: [0.86, 0.58, 0.16, 1.7],
      hem: [0.5, 0.28, 0.08, 1.7],
      straw: [0.95, 0.88, 0.74, 1.2], // pearls
      dark: [0.1, 0.08, 0.1, 1.4], // hair, sash, the board of the crown
      ember: [1.6, 0.85, 0.3, 1.2],
      wood: [0.62, 0.42, 0.14, 1.2],
    }),
    me = { on: false, x: 0, y: 0, z: 0, ux: 0, uz: 1, look: 0, run: 0, lamp: false };
  let mesh = null;
  // from the height of the battle he has to be found among the thousands: a little larger there, and his flame, too
  const afar = () => (state === 'play' ? 1.45 : 1);
  const make = () =>
    heroMesh({
      inst: place1,
      hat: 'none',
      keg: false,
      brush: false,
      more(m, M) {
        // hair, and the crown that is too large and sits askew
        m.loft(
          [
            [1.2, 0.158, 0.163, 0, -0.02],
            [1.31, 0.158, 0.163, 0, -0.012],
            [1.4, 0.1, 0.105, 0, -0.01],
            [1.44, 0, 0, 0, -0.01],
          ],
          11,
          5,
          M.dark,
        );
        m.box(0, 1.4, -0.01, 0.19, 0.075, 0.19, 5, M.dark);
        m.box(0.02, 1.5, 0.05, 0.27, 0.022, 0.42, 5, M.wood);
        for (const z of [-0.37, 0.45])
          for (let k = 0; k < 5; k++) for (let j = 0; j < 4; j++) m.box(-0.2 + k * 0.11, 1.45 - j * 0.052, z, 0.018, 0.018, 0.018, 5, M.straw);
      },
    });
  on('reset', () => Object.assign(me, { on: false, y: 0, run: 0, lamp: false }));
  on('lights', () => {
    if (!me.on) return;
    const f = 1 + 0.05 * sin(drawT * 7.3) + 0.04 * sin(drawT * 11.9);
    light(me.x + me.ux * 0.9, me.z + me.uz * 0.9, 16, 3.4, 6 * f, 3.3 * f, 1.2 * f, 0);
    if (iGem.n < 2590) iGem.d.set([me.x + me.ux * 0.9, me.y + 0.42, me.z + me.uz * 0.9, -0.62 * f * afar()], iGem.n++ * 4);
  });
  on('drawSolid', (C) => {
    if (!me.on || me.lamp) return;
    mesh ||= make();
    place1.d.set([
      me.x,
      me.y,
      me.z,
      0.4 + me.x * me.run * 1.6 + me.z * me.run * 1.6,
      0,
      0,
      me.ux,
      me.uz,
      0,
      1.25 * afar(),
      14.3,
      me.run,
      0,
      me.look,
      0,
      1,
    ]);
    place1.n = 1;
    place1.send();
    pAct.use({ ...C, uMk: colours });
    mesh.draw(1);
    pAct.use({ uMk: C.uMk });
  });
  // the flame of his lamp, on the floor before him
  on('step', () => {
    if (!me.on || tick % 3) return;
    const x = me.x + me.ux * 0.9,
      z = me.z + me.uz * 0.9;
    part(x + rr(-0.03, 0.03), me.y + 0.35, z + rr(-0.03, 0.03), 0, rr(0.5, 0.9), 0, rr(0.25, 0.4), rr(0.16, 0.24), 0, 0, 0, 7, 3, 0.8);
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
tales['ending-boy'] = {
  title: 'The boy',
  home: 'palace',
  mood: 'turn',
  len: 9.6,
  live: true,
  say: [[3.6, 8.6, 'He only wanted to see|the fireworks once more.', { at: [0.5, 0.17], size: 58, dark: true, halo: '#0c0a10' }]],
  cues: [[0.6, () => snd.play('chime', { v: 0.5 })]],
  start(P) {
    P.night(1);
    const b = lastBoy,
      h = hero;
    // the hero walks up to him, everybody else leaves a little room and turns his head
    h.x = h.px = clamp(b.x - 2.5, 2 - HALF, HALF - 2);
    h.z = h.pz = clamp(b.z + 1.9, 2 - HALF, HALF - 2);
    h.vx = h.vz = 0;
    h.ux = 0.8;
    h.uz = -0.6;
    Object.assign(b, { ux: -0.62, uz: 0.78 });
    for (let i = 0; i < nA; i++) {
      const dx = px[i] - b.x,
        dz = pz[i] - b.z,
        d = hypot(dx, dz) + 0.01;
      if (d > 40 || st[i] === 2) continue;
      if (d < 6.5) {
        const q = 6.5 + d * 0.25;
        px[i] = clamp(b.x + (dx / d) * q, 1 - HALF, HALF - 1);
        pz[i] = clamp(b.z + (dz / d) * q, 1 - HALF, HALF - 1);
      }
      ux[i] = -dx / d;
      uz[i] = -dz / d;
    }
    sweepAside(iBust, b.x - 0.8, b.z + 0.8, 5);
    sweepAside(iChip, b.x - 0.8, b.z + 0.8, 3);
    if (inPlace('palace')) for (const l of pl.lamps) l.on = false;
    pl.lit = 0;
  },
  draw(P, t) {
    const b = lastBoy;
    P.world(1);
    P.hole(0.52, 0.5, 3.2 * sm(0.1, 2.8, t) - 0.4, 0.4);
    P.fill([[-30, -20], [-30, 20], [30, 20], [30, -20]], { ink: 3, key: 0, body: -1 }); // prettier-ignore
    b.look = 0.55 * (1 - sm(2.6, 3.8, t)); // he lifts his head
    const near = sm(0.4, 6, t),
      away = sm(8.2, 9.6, t);
    P.lead((c) => {
      Object.assign(c, {
        x: b.x - 1.0 * near * (1 - away),
        z: b.z + 0.4,
        D: lerp(lerp(18, 10.5, near), 24, away),
        p: lerp(lerp(0.75, 0.3, near), 0.7, away),
        yaw: lerp(0.3, 0.06, near) * (1 - away),
        y: 0.5 * near * (1 - away),
      });
    });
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
    setTimeout(() => stage.note('The last colour was the dark.', 4.2, o), 1500);
  }
  if (what === 'look') stage.note('Look up.', 3.2, { ...o, at: [0.5, 0.24], size: 72 });
});

// ── the morning, the painting, and the one who painted it
const PICTURE = [5.3, -0.45, 8.9, 4.85]; // the middle of the finished sheet and half its size
const BOWLS = ['vermilion', 'gold', 'malachite', 'rose', 'indigo', 'ink'];
// a hand seen from above, the fingers to the left. grip 1: holds the brush, 0: open
const oldHand = (() => {
  const CLOTH = way('.75 .95, 2.2 1.35, 9 2.2, 9 -2.6, 2.2 -1.5, .7 -1.05, .45 0'),
    HEM = way('.75 .95 1, .47 0 1.2, .7 -1.05 1'),
    BACK = way('1 .5, .2 .62, -.55 .6, -.8 .3, -.75 -.35, -.4 -.62, .3 -.55, 1 -.42'),
    FINGER = way('.1 .15, -.6 .16, -1.05 .11, -1.18 0, -1.05 -.11, -.6 -.15, .1 -.15');
  return (P, x, y, turn, s, grip) => {
    P.push(x, y, turn, s);
    // thumb below, four fingers above it
    P.push(0.1, -0.42, 0.5 + 0.25 * (1 - grip), 0.95, 1.05);
    P.fill(FINGER, { col: 'skin', ink: 0.06, ink2: 0.16, soft: true, key: 0.7 });
    P.pop();
    for (let k = 0; k < 4; k++) {
      P.push(
        -0.55 - 0.08 * sin(k),
        0.46 - k * 0.27,
        lerp(-0.16 + k * 0.1, 0.16 + k * 0.03, grip),
        lerp(1.1, 0.72, grip) * [0.82, 1, 1.04, 0.92][k],
        0.92,
      );
      P.fill(FINGER, { col: 'skin', ink: 0.05 + 0.03 * k, ink2: 0.16, soft: true, key: 0.74 + k * 0.05 });
      P.pop();
    }
    P.fill(BACK, { col: 'skin', ink: 0.05, ink2: 0.14, soft: true, key: 0.96 });
    for (const l of ['-.6 .4 .5, -.1 .36 1, .5 .28 .4', '-.62 .1 .5, -.1 .1 1, .5 .08 .4', '-.6 -.2 .5, -.1 -.16 1, .5 -.12 .4'])
      P.stroke(
        cast.keep('vein' + l, () => way(l)),
        { w: 0.035, col: [0.62, 0.42, 0.3], a: 0.6, dry: 0.6 },
      );
    P.fill(CLOTH, { col: 'red', ink: 0.02, ink2: 0.3, soft: true, key: 1.1 });
    P.stroke(HEM, { w: 0.12, col: [0.45, 0.06, 0.04], dry: 0.3 });
    P.pop();
  };
})();
// the brush: its tip is at 0, 0 and it points up
const BRUSH = {
  stick: way('-.07 1, -.055 4.6, 0 4.72, .055 4.6, .07 1'),
  band: way('-.1 .82, -.1 1.12, .1 1.12, .1 .82'),
  hair: way('0 0, -.13 .42, -.1 .84, .1 .84, .13 .42'),
};
function brushAt(P, x, y, turn, s) {
  P.push(x, y, turn, s);
  P.fill(BRUSH.stick, { col: [0.5, 0.28, 0.13], ink: 0.12, key: 1.2 });
  P.fill(BRUSH.hair, { col: 'red', ink: 0.1, ink2: 0.6, soft: true, key: 1.25 });
  P.fill(BRUSH.band, { col: 'gold', ink: 0.1, key: 1.3 });
  P.pop();
}
tales.ending = {
  title: 'Look up',
  mood: 'end',
  len: 36,
  say: [
    [3.8, 8.9, 'In the morning the boy slept under my hat.|He was not afraid any more.', { at: [0.5, 0.11], dark: false }],
    [11.4, 15.3, 'Many years later I painted it all.', { at: [0.42, 0.89], dark: true }],
    [16.6, 20.0, 'Now I have an apprentice of my own.', { at: [0.5, 0.13], dark: false }],
    [22.0, 25.4, 'Look up.', { at: [0.5, 0.88], size: 64 }],
    [
      28.6,
      35.2,
      () =>
        ending
          .list()
          .map(([w, n]) => fmt(n) + ' ' + (n === 1 ? w.replace(/s$/, '') : w))
          .join('|') || 'The night belongs to everyone again.',
      { at: [0.5, 0.42], size: 44, dark: true },
    ],
  ],
  cues: [
    [0.3, () => snd.play('brush', { v: 0.7, r: 3 })],
    [2.6, () => emit('taletheme', { who: 'master', len: 5 })],
    [13.6, () => snd.play('hat', { v: 0.5 })],
    [18.0, () => emit('taletheme', { who: 'apprentice', len: 3 })],
    [21.2, () => snd.play('whistle', { v: 0.5, r: 3 })],
    [22.6, () => (snd.play('boom', { v: 0.6, r: 7 }), emit('taletheme', { who: 'all', len: 8 }))],
  ],
  draw(P, t) {
    if (t < 15.8) this.morning(P, t);
    else this.evening(P, t);
  },
  // the same meadow where the first ring was drawn
  morning(P, t) {
    const c = P.cam,
      near = sm(3.4, 7.0, t) * (1 - sm(8.6, 11.0, t)),
      off = sm(8.8, 11.6, t);
    c.x = lerp(lerp(4.6, 8.45, near), 7.4, off);
    c.y = lerp(lerp(-0.5, -1.35, near), -0.75, off);
    c.z = lerp(lerp(1.02, 2.15, near), 0.56, off);
    P.night(0);
    P.paper();
    const part = ramp(0.2, 4.0, t);
    // the sun, low and pale
    P.fill(cast.E(0.4, 2.2, 0.72, 0.72, 30), { col: 'vermilion', ink: 0, a: 0.8 * ramp(0.8, 2.4, t), key: 0, body: 0, part: ramp(0.8, 2.4, t) });
    village(P, t, { part, lit: 0, look: 0 });
    const q = ramp(1.6, 3.6, t),
      breath = sin(t * 1.9);
    if (q > 0) {
      P.layer(1);
      // the crown in the grass; a petal has fallen on it
      P.push(6.35, -2.72, 2.75, 0.62 * min(1, q * 3));
      P.push(0, -0.33);
      cast.crown(P, { sway: 0.5 });
      P.pop();
      P.pop();
      cast.old(P, 7.35, -2.32, 1.95 * q ** 0.2, { hatOn: 0, turn: 1, arm: 0.35, arm2: 0.2, look: -0.24 + 0.02 * breath, lean: 0.1 });
      cast.napping(P, 8.62, -2.5, 1.1 * q ** 0.2, { breath });
      cast.kid(P, 10.35, -2.5, 1.5, { won: wonBy(6), hatOn: 0, turn: -1, sit: 1, scarfOn: 0, look: -0.12, arm: 0.5, arm2: 0.35, t });
      for (let k = 0; k < 40; k++) {
        const x = 5.5 + cast.rnd(k, 41) * 6.6,
          y = -2.5 - cast.rnd(k, 42) * 0.55,
          h = 0.1 + 0.13 * cast.rnd(k, 43);
        P.stroke(
          [
            [x, y, 1],
            [x + 0.03 + 0.02 * sin(t + k), y + h, 0.3],
          ],
          { w: 0.03, col: 'malachite', a: 0.9 * q, dry: 0.3 },
        );
      }
    }
    if (off > 0) this.table(P, t);
  },
  // the picture was a picture: its edges, the table, the colours, an old hand
  table(P, t) {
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
    BOWLS.forEach((col, k) => {
      const X = 16.3 + (k % 2) * 1.75,
        Y = 3.4 - (k >> 1) * 1.7;
      P.push(X, Y);
      P.fill(cast.E(0, 0, 0.72, 0.68, 22), { col: 'white', ink: 0.05, ink2: 0.25, key: 0.8 });
      P.fill(cast.E(0, 0, 0.5, 0.47, 18), { col, ink: col === 'ink' ? 1.4 : 0.05, key: 1.1 });
      P.pop();
    });
    // it comes, lays the brush down and goes
    const u = sm(11.0, 12.9, t),
      go = sm(13.8, 15.4, t),
      open = sm(13.3, 13.9, t),
      X = lerp(23, 16.5, u),
      Y = lerp(-5.4, -4.0, u),
      turn = lerp(-0.4, -0.05, u);
    brushAt(P, lerp(X, 14.9, 1) + (1 - u) * 7, lerp(Y - 1.2, -5.0, u), lerp(-1.2, -0.98, u), 1);
    oldHand(P, X + 0.75 + go * 8, Y + 0.35 - go * 1.6, turn, 1.35, 1 - open);
  },
  // years later, the same hill in the evening: the apprentice has grown old, and a child wears the hat
  evening(P, t) {
    const c = P.cam,
      up = sm(21.0, 23.4, t),
      sky = sm(26.2, 29, t),
      dusk = sm(18.2, 21.0, t);
    c.x = lerp(8.0, 6.1, sm(17.5, 23, t));
    c.y = lerp(-1.15, 0.4, up) + 5.5 * sky;
    c.z = lerp(1.95, 1.0, sm(18.5, 23.2, t));
    P.night(0.15 + 0.8 * dusk);
    P.paper();
    const FLOWERS = [
      [22.6, 4.4, 2.7, 2.7, 'vermilion', 'gold'],
      [23.5, 1.0, 2.0, 1.7, 'malachite', 'gold'],
      [24.2, 7.8, 2.4, 1.8, 'rose', 'gold'],
      [24.9, 2.8, 3.4, 1.7, 'indigo', 'white'],
      [25.6, 5.8, 3.4, 2.2, 'gold', 'vermilion'],
      [27.4, 1.6, 4.4, 1.6, 'gold', 'rose'],
      [28.6, 11.4, 5.6, 1.5, 'rose', 'gold'],
      [30.0, 0.6, 7.2, 1.4, 'malachite', 'gold'],
      [31.6, 11.8, 7.6, 1.5, 'vermilion', 'gold'],
      [33.2, 0.9, 4.6, 1.4, 'indigo', 'white'],
    ];
    for (const [s, x, y, r, col] of FLOWERS)
      if (t > s && t < s + 1.8 && P.lamps.length < 6) P.lamps.push([x, y, r * 2.8, col, 0.7 * (1 - (t - s) / 1.8) ** 2]);
    P.lamps.push([8.4, -1.45, 1.8, 'fire', 0.55 * dusk]);
    // the sun goes down behind the village: between day and night the paper is never just grey
    const glow = hump(17.4, 19.0, 19.9, 21.8, t);
    if (glow > 0) P.lamps.push([1.5, -1.6, 13, [1, 0.42, 0.2], 0.75 * glow], [-1.5, -1.2, 7, 'gold', 0.5 * glow]);
    if (sky > 0)
      for (let k = 0; k < 70; k++) {
        const x = -8 + 30 * cast.rnd(k, 61),
          y = 1.5 + 9 * cast.rnd(k, 62),
          q = 0.012 + 0.016 * cast.rnd(k, 63);
        P.dot(x, y, q, q, 'white', sky * (0.55 + 0.25 * sin(t * 1.3 + k * 2.1)));
      }
    village(P, t, { part: 1, lit: dusk, look: up });
    // a low table with the painting on it, a lamp, two people
    P.fill(way('7.35 -1.86, 8.95 -1.86, 9.05 -1.95, 7.25 -1.95'), { col: [0.4, 0.23, 0.13], ink: 0.1, key: 0.9 });
    for (const x of [7.5, 8.8]) P.fill([[x - 0.05, -1.95], [x + 0.05, -1.95], [x + 0.07, -2.4], [x - 0.07, -2.4]], { col: [0.4, 0.23, 0.13], ink: 0.4, key: 0.8 }); // prettier-ignore
    P.fill(way('7.62 -1.84, 8.5 -1.84, 8.42 -1.8, 7.7 -1.8'), { col: 'white', k: 0.6, key: 1.2 });
    cast.lamp(P, 8.72, -1.77, 0.7, t, dusk);
    cast.kid(P, 6.75, -2.52, 1.02, {
      col: 'indigo',
      hatOn: 1.18,
      hatTilt: 0.04,
      scarfOn: 0,
      sit: 0,
      look: lerp(-0.18, 0.62, up),
      arm: lerp(1.15, 0.5, up),
      arm2: 0.6,
      t,
    });
    cast.old(P, 9.5, -2.55, 1.9, {
      turn: -1,
      col: 'red',
      hatOn: 0,
      look: lerp(-0.16, 0.42, sm(22.2, 23.6, t)),
      arm: lerp(0.7, 0.3, up),
      arm2: 0.5,
      lean: 0.1,
    });
    for (const [s, x, y, r, col, col2] of FLOWERS) {
      cast.comet(P, x * 0.5 + 1.5, -2.4, x, y, ramp(s - 1.3, s, t), { col });
      cast.bloom(P, x, y, r, t - s, { col, col2, n: 78, life: 2.6, seed: x, w: 0.042, tail: 0.34 });
    }
    // out of the empty sheet, and back to it
    const veil = (1 - ramp(15.8, 16.9, t)) * 1;
    if (veil > 0) P.fill([[-30, -20], [-30, 20], [40, 20], [40, -20]], { col: 'white', k: 0.25, a: veil, key: 0, body: 0 }); // prettier-ignore
  },
};
if (hasScreen)
  endShow.unshift((result, next) => {
    if (!result.won || !lastNight()) {
      next();
      return {};
    }
    const first = taleFirst('ending'),
      // where the armour fell open
      x = clamp(events.wx || hero.x, 8 - HALF, HALF - 8),
      z = clamp(events.wz || hero.z, 8 - HALF, HALF - 8);
    let now = null;
    Object.assign(lastBoy, { on: true, x, y: 0, z, look: 0, run: 0, lamp: false });
    ending.boy = { x, z };
    const sky = () => (now = skyEnding(() => (first ? ((now = stage), stage.play('ending', next)) : next())));
    if (first) {
      now = stage;
      stage.play('ending-boy', sky);
    } else setTimeout(sky, 0); // the first thing it does is to give the controls back
    return { skip: () => now?.skip?.() };
  });
