// ───────── a giant only to be looked at (the page "Art", pages/art.js): he stands there whole from the first picture, breathes, looks round and moves his limbs a little.
// Nobody climbs, nobody slips, nobody is told that he is there: no scene, no gong, no fight.
//   showGiant(kind, x, z)   gives back the giant, with g.takes = { wide, high }: how much room he needs from all sides
// One slow movement for every kind, made of the numbers his own pose() reads. p = where the springs of his body shall swing to, t = his time
const LIVING = {
  walker(g, p, t) {
    const b = sin(t * 1.5),
      arm = max(0, sin(t * 0.42 - 0.6)) ** 3; // now and then the front fist goes up
    g.mode = 'stand';
    [9.1 + 0.14 * b, 0, 0.06 + 0.02 * b, 0.05 * sin(t * 0.5), 0.13 * sin(t * 0.37), -0.2, 0.6 * sin(t * 0.45)].forEach((v, k) => (p[k] = v));
    [-6.6 - arm, 10 + 0.25 * b + 6 * arm, 6 - 2 * arm, 7.8, 8.2 + 0.25 * b, -1.6 + 0.8 * sin(t * 0.6)].forEach((v, k) => (p[7 + k] = v));
  },
  // the head high, the body once round itself; it creeps on the spot
  serpent(g, p, t) {
    const S = g.S,
      look = 0.45 * sin(t * 0.5),
      neck = [
        [2.6 * sin(t * 0.5), 11 + 0.5 * sin(t * 0.9), 5.4],
        [1.6 * sin(t * 0.5), 10.6 + 0.4 * sin(t * 0.9 - 0.4), 1.6],
        [0.9 * sin(t * 0.5 - 0.3), 7, -1.4],
        [0.4 * sin(t * 0.5 - 0.6), 3.4, -1.2],
        [0.7, 1.5, 2.2],
      ],
      line = neck.slice(),
      way = g.way;
    for (let k = 0; k < 40; k++) {
      const a = 0.35 + k * 0.17,
        r = 5.6 + k * 0.17 + 0.75 * sin(a * 3 - t * 1.1);
      line.push([sin(a) * r, 1.35, cos(a) * r]);
    }
    // points at the same distance along a smooth line
    let n = 0,
      left = 0,
      was = line[0];
    for (let k = 0; k < line.length - 1 && n < way.length; k++) {
      const [a, b, c, d] = [line[max(0, k - 1)], line[k], line[k + 1], line[min(line.length - 1, k + 2)]];
      for (let q = 1; q <= 12 && n < way.length; q++) {
        const f = q / 12,
          at = [0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)),
          l = vLen(vSub(at, was)) * S;
        while (left <= l && n < way.length) {
          const e = vMix(was, at, l ? left / l : 0);
          way[n++] = [g.x + e[0] * S, e[1] * S, g.z + e[2] * S];
          left += SD;
        }
        left -= l;
        was = at;
      }
    }
    while (n < way.length) way[n] = way[n++ - 1].slice();
    Object.assign(g.head, { x: way[0][0], y: way[0][1], z: way[0][2], a: look, p: -0.12 + 0.08 * sin(t * 0.9) });
    g.jaw = 0.14 + 0.5 * max(0, sin(t * 0.7)) ** 8;
  },
  lion(g, p, t, dt) {
    const nod = max(0, sin(t * 0.55)) ** 6;
    [6 + 0.12 * sin(t * 1.5), 5.2 - 0.1 * sin(t * 1.5), 0, 0.12 * nod, 0.5 * sin(t * 0.4), 0.22 * sin(t * 0.63), 0.1 + 0.8 * nod, 1 + 0.12 * nod, 0.9 * sin(t * 0.3)].forEach((v, k) => (p[k] = v));
    lionFeet(g, dt);
  },
  // rolls a little to and fro, as far as its rim turns
  wheel(g, p, t) {
    const q = 0.42 * sin(t * 0.45);
    g.a = PI / 2 - 0.2;
    g.roll = q;
    g.lie = 0.07 * sin(t * 0.8);
    g.x = g.home[0] + sin(g.a) * q * WHR * g.S;
    g.z = g.home[1] + cos(g.a) * q * WHR * g.S;
  },
  wave(g, p, t) {
    g.curl = 0.32 + 0.24 * sin(t * 0.8);
    g.crest = (SEA - 1) / 2 + 1.6 * sin(t * 0.3);
    for (let k = 0; k < SEA; k++) g.high[k] = 8.6 * (0.62 + 0.07 * sin(t * 1.6 - k * 0.9) + 0.75 * Math.exp(-(((k - g.crest) / 2.3) ** 2))) * g.S;
  },
  hand(g, p, t) {
    const w = (q) => 0.1 + 0.5 * max(0, sin(t * 1.1 - q * 0.55)) ** 2;
    [0.8 * sin(t * 0.5), 9.6 + 0.3 * sin(t * 1.3), -1.4, -0.3 + 0.05 * sin(t * 0.7), 0.1 * sin(t * 0.4), 0, w(3), w(2), w(1), w(0), 0.2 + 0.25 * w(4), 1.2].forEach((v, k) => (p[k] = v));
  },
  // upright on his seat, the hands before his knees; one after the other goes up
  emperor(g, p, t, dt) {
    const b = sin(t * 1.3);
    g.swing += dt;
    [0.2 + 0.02 * b, 0.05 * sin(t * 0.35), -0.06, 0.4 * sin(t * 0.33)].forEach((v, k) => (p[k] = v));
    for (const s of [0, 1]) {
      const up = max(0, sin(t * 0.36 + s * PI)) ** 4;
      [(s ? 1 : -1) * (12 + 4 * up), 8.6 + 0.3 * b + 9 * up, 9.5 - 1.5 * up, 0.05 + 0.85 * up, 0.35 * (1 - up)].forEach((v, k) => (p[4 + s * 5 + k] = v));
    }
  },
};
function showGiant(kind, x, z) {
  const g = wakeGiant(kind, x, z, 1, { shown: true }),
    dt = 1 / 60,
    live = LIVING[kind];
  if (!g) return null;
  Object.assign(g, {
    shown: true,
    mode: 'shown',
    a: 0,
    t: 10,
    loom: 0, // in the battle he leans away from the eye above him; here one walks round him
    home: [x, z],
    tinted: 1e4, // all his colours, from the beginning
    marks: [],
  });
  if (g.feet && kind === 'walker') g.feet.forEach((f, k) => Object.assign(f, { x: x + (k ? 2.9 : -2.9) * g.S, z: z + (k ? -0.6 : 0.6), a: (k ? 1 : -1) * 0.22 }));
  if (kind === 'lion') g.feet.forEach((f, k) => ([f.x, f.z] = lionHome(g, k)));
  g.K = Object.assign(Object.create(g.K), {
    fight: undefined,
    step(g, dt) {
      live(g, g.p?.to, g.t, dt);
      g.p?.step(dt, 14, 7);
    },
  });
  for (let b = 0; b < g.bones.length; b++) {
    boneM[(g.bone0 + b) * 16 + 12] = g.bones[b].fat ?? 1;
    boneM[(g.bone0 + b) * 16 + 14] = 0;
  }
  // everybody in his place, each with the robe that belongs there
  for (let s = g.slot0; s < g.extra0; s++) {
    const i = add(g.x, g.z, 0, true),
      tone = sTone[s],
      want = tone > 0.72 ? 2 : tone > 0.36 ? 1 : 0;
    if (i < 0) break;
    while (robe(sd[i]) !== want) sd[i] = R() * 0.98;
    join(i, s, 0);
    gMode[i] = SEAT;
    gTime[i] = 1;
  }
  // the springs come to rest before anybody looks, then all of them take their places
  for (let k = 0; k < 90; k++) {
    g.K.step(g, dt);
    g.K.pose(g, dt);
  }
  for (let k = 0; k < 40; k++) bodySoldiers(dt);
  g.seated = g.pop = g.max;
  const o = (g.takes = { wide: 0, high: 0 });
  for (let i = 0; i < nA; i++)
    if (st[i] === 2) {
      o.wide = max(o.wide, hypot(px[i] - x, pz[i] - z));
      o.high = max(o.high, py[i] + 1.5);
    }
  return g;
}
