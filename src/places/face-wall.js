// ───────── the Wall at sunrise. The night runs backwards, from the blue dark into a red and golden morning, and everything that was snow is water:
//   Thaw    The snow melts, more and more bare earth lies open, and there the line holds. No wind, no fresh snow.
//   Stream  After a minute the ice on the stream breaks (a ring on it breaks it at once). From then on floods come down it, every 40 to 26 seconds, red before
//           they come. They carry off whoever stands on the banks, and the hero too.
//   Ring    A drawn ring that touches the stream sends a flood down from there: 24 to 60 m, by the embers on the brush. It does nothing to him who drew it.
//           A great ring near a hill brings its last snow down as water, once for every hill; if it reaches the stream, it goes on there.
//   Great   All the snow of the mountains at once. After it the stream stays twice as wide, over what was a road.
//   Giant   A giant that stands in the stream when a flood comes through, falls to its knee.
//   thaw.wet(x, z)     is here open water?       floodDown(o)      sends a flood: { from, to, w, own, ember, wait }
// events: ice { z } it breaks · meltwater { at: 'soon' | 'runs' | 'done', own, z, to, w, kills, wait, great }
const THAW = {
  breaks: 58,
  first: 18, // seconds after the ice until the first flood
  every: [40, 26], // at the beginning, and after five minutes
  sign: 3.2,
  speed: 20,
  wide: 6.5, // metres to each side
  great: 15,
  far: [24, 34, 46, 60],
  own: 5, // half the width of a flood that a ring sends
  again: 18, // seconds until the same giant can be thrown down once more
  melt: [
    [0, 0],
    [40, 0.16],
    [150, 0.6],
    [320, 1],
  ], // prettier-ignore
};
const dawnOn = () => faceOn?.id === 'sunrise' && place.id === 'wall',
  thaw = {
    late: null, // how long the snow stays on each cell, 0 to 1
    melt: 0,
    broken: 0, // the second in which the ice broke, 0 not yet
    from: 0,
    half: 2.2, // half the width of the water
    runs: [],
    next: 0,
    great: null,
    wet: (x, z) => dawnOn() && thaw.broken > 0 && abs(z - thaw.from) < (run - thaw.broken) * 45 && abs(x - wlIce(z)) < thaw.half + 0.6,
    // what the snow map runs to at this cell
    goal: (c) => 255 * clamp((thaw.late[c] - thaw.melt * 1.3) * 3.4 + 0.75, 0, 1),
  };
function thawLate() {
  const dice = (x, z) => {
      const s = sin(x * 127.1 + z * 311.7) * 43758.5453;
      return s - floor(s);
    },
    soft = (x, z) => {
      const X = floor(x),
        Z = floor(z),
        u = smooth01(x - X),
        v = smooth01(z - Z);
      return lerp(lerp(dice(X, Z), dice(X + 1, Z), u), lerp(dice(X, Z + 1), dice(X + 1, Z + 1), u), v);
    },
    l = (thaw.late = new Float32Array(CC));
  for (let c = 0; c < CC; c++) {
    const x = (c % GW) + 0.5 - HALF,
      z = ((c / GW) | 0) + 0.5 - HALF,
      bank = smooth01((9 - abs(x - wlIce(z))) / 8);
    // first round the stream, last behind the hills and the wall, where the sun does not come yet
    l[c] = clamp(
      0.12 + 0.62 * soft(x / 11 + 30, z / 11 + 30) + 0.34 * soft(x / 4 + 9, z / 4 + 9) - 0.38 * bank + 0.2 * smooth01(wlHeight(x + 5, z) / 2),
      0,
      1,
    );
  }
}
onArrive(() => {
  Object.assign(thaw, { melt: 0, broken: 0, from: 0, half: 2.2, runs: [], next: 0, great: null, swollen: 0 });
  if (!dawnOn()) return;
  if (!thaw.late) thawLate();
  for (const s of wl.slabs) s.len *= 1.4;
});
function breakIce(z) {
  if (thaw.broken) return;
  Object.assign(thaw, { broken: run, from: clamp(z, 2 - HALF, HALF - 2), next: run + THAW.first });
  emit('ice', { x: wlIce(z), z });
  for (let k = 0; k < 26; k++) {
    const Z = z + rr(-16, 16);
    part(wlIce(Z) + rr(-2, 2), 0.3, Z, rr(-3, 3), rr(3, 8), rr(-3, 3), rr(0.4, 0.9), rr(0.12, 0.26), 0, 1.4, -14, 1.5, 2, 2.2);
  }
  say('The ice breaks', 'a ring at the stream sends a flood');
}
const streamAngle = (z) => atan2(wlIce(z + 2) - wlIce(z - 2), 4);
function floodDown(o) {
  const r = {
    z: o.from,
    from: o.from,
    to: min(HALF, o.to),
    w: o.w,
    own: !!o.own,
    ember: o.ember || 0,
    wait: o.wait || 0,
    t: 0,
    kills: 0,
    n: 0,
    hit: false,
    great: !!o.great,
    marks: [],
  };
  // red wherever it will come through, piece by piece as the stream bends
  if (!r.own)
    for (let z = r.from; z < r.to - 1; z += 24) {
      const e = min(r.to, z + 24),
        a = atan2(wlIce(e) - wlIce(z), e - z);
      r.marks.push(
        omen({ x: wlIce(z), z, a, len: hypot(wlIce(e) - wlIce(z), e - z), hw: r.w, dur: r.wait + (e - r.from) / THAW.speed, flood: true, till: e }),
      );
    }
  thaw.runs.push(r);
  emit('meltwater', { at: 'soon', own: r.own, z: r.from, to: r.to, w: r.w, wait: r.wait, great: r.great, kills: 0 });
  return r;
}
function stepFloods(dt) {
  for (let k = thaw.runs.length; k--;) {
    const r = thaw.runs[k],
      k0 = kills,
      dmg = 14 * hpMul() * 4.2 * power();
    r.t += dt;
    if (r.t < r.wait) continue;
    if (!r.on) {
      r.on = true;
      emit('meltwater', { at: 'runs', own: r.own, z: r.from, to: r.to, w: r.w, wait: 0, great: r.great, kills: 0 });
    }
    r.z += THAW.speed * dt;
    const a = streamAngle(r.z),
      sx = sin(a),
      cx = cos(a),
      X = wlIce(r.z);
    // its front is as wide as the red and 3 m deep
    if (r.own) ((cause = 'ring'), (byRing = 1 + r.ember));
    for (let q = -r.w + 1.4; q <= r.w - 1.3; q += 2.5) {
      const x = X + cx * q,
        z = r.z - sx * q;
      if (abs(x) > HALF - 1 || abs(z) > HALF - 1) continue;
      near(x, z, 1.8, (i) => {
        if (st[i] === 2) return;
        r.n++;
        if (r.own) hurt(i, st[i] === 1 ? dmg * (r.ember > 2 ? 1e5 : 4) : dmg * 14, sx * 9 + rr(-2, 2), cx * 9, 5);
        else hurt(i, 14 * hpMul() * 5, sx * 11, cx * 11, 5);
      });
      wlMelt(x, z, 2.2, 160);
      if (!r.own) cutLine(x, z, 1.6);
      if (tick % 2 === 0) puff(x + rr(-1, 1), 0.9, z + rr(-1, 1), sx * 9, rr(1.5, 4), cx * 9, rr(0.9, 1.7), rr(0.5, 0.9), 0.9, 0.97, 0.99, 0.42);
      if (R() < 0.35) part(x, 0.8, z, sx * 12 + rr(-3, 3), rr(3, 8), cx * 12 + rr(-3, 3), rr(0.4, 0.8), rr(0.08, 0.17), 0, 1.4, -14, 1.5, 2.1, 2.2);
    }
    if (r.own) ((cause = null), (byRing = false));
    r.kills += kills - k0;
    for (const o of r.marks) {
      // the red gives way before it
      const e = clamp(r.z, o.z, o.till);
      if (e > o.z) Object.assign(o, { len: hypot(wlIce(o.till) - wlIce(e), o.till - e) + 0.01, x: wlIce(e), z: e });
    }
    const dx = hero.x - X,
      dz = hero.z - r.z;
    if (!r.own && abs(dx * cx - dz * sx) < r.w - INSIDE && abs(dx * sx + dz * cx) < 2.2) {
      if (!r.hit) r.hit = placeBlow(sx, cx, 6, 'flood', r.great ? 36 : 28) ? 'thrown' : 'through';
      if (r.hit === 'thrown') {
        hero.x += sx * THAW.speed * dt * 0.7;
        hero.z += cx * THAW.speed * dt * 0.7;
      }
    }
    for (const g of giants)
      if (g.alive && !g.fall && !(g.heart > 0) && !SAFE[g.mode] && !['kneel', 'up', 'rage', 'rise', 'stagger'].includes(g.mode))
        if (run - (g.floodAt ?? -99) > THAW.again && abs(g.z - r.z) < 2.5 && abs(g.x - X) < r.w + 1.2 * g.S) {
          g.floodAt = run;
          say('The flood throws the giant down', 'strike its heart');
          weigh(4);
          kneelGiant(g, 0, false);
        }
    if (r.z < r.to) continue;
    thaw.runs.splice(k, 1);
    if (r.own && r.n && r.kills > 4 && typeof ringHit === 'function') ringHit(wlIce((r.from + r.to) / 2), (r.from + r.to) / 2, r.kills);
    if (r.own && hero.alive) hero.hp = min(hero.max, hero.hp + min(6, r.kills * 0.02)); // as after a ring
    if (r.kills > 100) weigh(r.kills > 400 ? 4 : 3);
    emit('meltwater', { at: 'done', own: r.own, z: r.from, to: r.to, w: r.w, wait: 0, great: r.great, kills: r.kills });
    if (r.great) {
      emit('avalanche', { great: true, kills: r.kills });
      thaw.great = null;
      thaw.swollen = 2.4; // it never goes back into its old bed: the road beside it is water now
      say(fmt(r.kills), 'carried off by the stream');
    }
  }
}
// where a drawn ring touches the stream, as far up as possible; null if nowhere
function ringStream(b) {
  for (let z = b.cz - b.R - 2; z <= b.cz + b.R + 2; z += 1) {
    const x = wlIce(z);
    if (abs(z) < HALF - 3 && (inRing(b.poly, x, z) || b.poly.some((p) => abs(p[1] - z) < 1.6 && abs(p[0] - wlIce(p[1])) < thaw.half + 1))) return z;
  }
  return null;
}
// `b.wet`: whom the flood will reach, so that a ring there is no empty one (weapons/mistakes.js)
on(
  'ring',
  (b) => {
    if (b.soft || state !== 'play' || !dawnOn() || !thaw.broken) return;
    const z = ringStream(b);
    if (z === null) return;
    b.wet = 0;
    for (let q = z; q < min(HALF - 2, z + THAW.far[hero.ember || 0]); q += 2) near(wlIce(q), q, THAW.own, (i) => st[i] !== 2 && b.wet++);
    b.wet = (b.wet / 5) | 0;
  },
  -90,
);
on('break', (b) => {
  if (b.soft || state !== 'play' || !dawnOn()) return;
  const z = ringStream(b);
  if (z === null) return;
  if (!thaw.broken) return breakIce(z);
  floodDown({ from: z, to: z + THAW.far[b.ember || 0], w: THAW.own, own: true, ember: b.ember || 0 });
});
// the great moment: the sun stands on the ridge, and all the snow of the mountains comes down the stream at once
function dawnGreat() {
  if (state !== 'play' || thaw.great) return;
  if (!thaw.broken) breakIce(-60);
  const look = opt('calm') ? 0 : 3.4,
    wait = beatIn(look + 4.4, 16);
  thaw.great = floodDown({ from: -99, to: HALF, w: THAW.great, wait, great: true });
  emit('mountain', { wait });
  setT('sunrise', look + 0.1, () => state === 'play' && say('The mountain melts', 'get away from the stream'));
  if (!look) return;
  const x = clamp(hero.x * 0.5, -30, 30);
  cam.wide = 200;
  lookout(
    [
      [0.75, { x, y: 13, z: -78, D: 92, p: 0.17, yaw: 0 }],
      [2.6, { x: x + 3, y: 17, z: -84, D: 84, p: 0.15 }],
    ],
    look,
    () => (thaw.great && thaw.great.t < look ? thaw.great.t : null),
  );
}
{
  const { moment, great } = places.wall;
  places.wall.moment = (o) => (dawnOn() ? dawnGreat(o) : moment(o));
  places.wall.great = () => (dawnOn() ? !!thaw.great : great());
}
function stepThaw(dt) {
  if (!dawnOn()) return;
  thaw.melt = curve(THAW.melt, run);
  if (!thaw.broken && run > THAW.breaks) breakIce(hero.z < 0 ? hero.z - 20 : -70);
  if (thaw.broken) thaw.half += clamp(lerp(2.6, 3.6, thaw.melt) + (thaw.swollen || 0) - thaw.half, -dt * 0.3, dt * 0.5);
  stepFloods(dt);
  // meltwater from a hill that reaches the stream goes on there
  for (const a of wl.slides) {
    const x = a.x + sin(a.a) * a.s,
      z = a.z + cos(a.a) * a.s;
    if (a.fed || !thaw.broken || abs(x - wlIce(z)) > thaw.half + a.w * 0.6 || abs(z) > HALF - 8) continue;
    a.fed = true;
    floodDown({ from: z, to: z + 30, w: THAW.own, own: true, ember: 1 });
  }
  // blossoms come loose
  if (tick % 9 === 0) {
    turned(rr(-24, 24), rr(-16, 12));
    part(
      cam.x + turned.x,
      rr(2, 6),
      cam.z + turned.z,
      rr(0.6, 1.8),
      rr(-0.5, 0.1),
      rr(-0.4, 0.6),
      rr(2.5, 4.5),
      rr(0.06, 0.1),
      0,
      0.4,
      -0.35,
      1,
      0.52,
      0.6,
    );
  }
  if (!thaw.broken || run < thaw.next || thaw.great || thaw.runs.some((r) => !r.own)) return;
  if (still() || stage.on || dir.giantT > 0 || goldenNow() || giants.some((g) => g.mode === 'rise')) return;
  thaw.next = run + lerp(...THAW.every, min(1, run / 300)) * rr(0.85, 1.15);
  // not the whole valley each time: from above the picture down to its lower edge
  const from = clamp(hero.z - 46, -99, HALF - 70);
  floodDown({ from, to: from + 105, w: THAW.wide, wait: THAW.sign });
}
nights['wall-sunrise'] = {
  ...nights.wall,
  name: 'The Wall at sunrise',
  line: 'The snow melts. The stream carries off whoever stands at it.',
  over: 'The sun is up. The stream sings.',
  tough: 1.32,
  bite: 1.08,
  rule: stepThaw,
  script: nights.wall.script.map(([t, what, o]) => (t === 62 ? [t, 'sweepers', { n: 4 }] : [t, what, o])),
};
FACES.wall = { id: 'sunrise', name: 'The Wall at sunrise', line: 'Snow turns to water. A ring at the stream sends a flood down it.' };
MEET.unshift(
  [
    'flood',
    () =>
      dawnOn() &&
      thaw.runs.some((r) => !r.own && r.t < 1) &&
      nearest(thaw.runs.filter((r) => !r.own).map(() => ({ x: wlIce(hero.z), z: hero.z, r: 5 }))),
  ],
  ['melt', () => dawnOn() && thaw.broken && run > thaw.broken + 3 && nearest([-8, 0, 8].map((d) => ({ x: wlIce(hero.z + d), z: hero.z + d, r: 4 })))],
);
