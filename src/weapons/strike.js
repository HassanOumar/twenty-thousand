// ───────── the blow with the great brush, and the embers that it lights (docs/FIGHT.md, 1). The hat is in weapons/hat.js
//   strike()            begins a blow; true when it really began, false while the last one is still running (engine/hands.js asks again as long as the key is held)
//   hero.blow           null, or the blow that is running: { n: 1 to 3 (4: 'Great brush'), t, sec, hit: when the brush reaches them, a: angle (z = cos, x = sin), half, r, side, heavy, done }
//   hero.ember          0 to 3. Every blow that breaks somebody lights one; a drawn ring spends them all (b.ember on the ring)
//   struck.push(f)      for things that can be struck: f(s) with s = { x, z, a, half, r, n, heavy, dmg, inside(x, z, r) } returns true if it took the blow.
//                       With f.at = (hero, reach, look(dx, dz, d)) a thing says where it stands, so that the blow aims at it
//   rightThrough(by)    a heavy blow asks this before it hits: true = he dashed at the very last moment, and `by` is open now
// events: strike { x, z, a, n, heavy, dur, hit, r, half } when a blow begins; struck { x, z, a, n, heavy, hits, broken, shield } when the brush reaches them;
//         ember { n } (0 = spent); through { by }
const BLOW = [
    // seconds, when it hits, half angle, metres, step forward (m/s), how hard it throws, how high, strength
    { sec: 0.23, hit: 0.07, half: 0.96, r: 3.2, go: 6, push: 9, up: 1.6, dmg: 1.5 },
    { sec: 0.23, hit: 0.07, half: 0.96, r: 3.2, go: 6, push: 9, up: 1.6, dmg: 1.5 },
    { sec: 0.46, hit: 0.17, half: 1.25, r: 4.4, go: 13, push: 17, up: 4.2, dmg: 1.75 },
    { sec: 0.5, hit: 0.18, half: PI, r: 4.2, go: 0, push: 19, up: 5, dmg: 1.75 }, // 'Great brush', step three: all round him
  ],
  EMBERS = 3,
  ROWGAP = 0.5, // so long after a blow the next one still belongs to the row
  BREAKS = [5, 5, 12, 16], // so many at most break in one blow, the nearest first: it makes room and lights embers, an army is broken with rings
  TIRED = 0.4, // seconds after the third blow in which he cannot strike: he runs on, and they close in
  LASTLY = 0.25; // a dash that began so many seconds ago still goes through a blow
const struck = [];
const unstrike = () => Object.assign(hero, { leapt: 9, leap: null, ember: 0, blow: null, blowN: 0, blowGap: 0, tired: 0, sinceDash: 9 });
unstrike();
const heft = (k) => typeof weigh === 'function' && weigh(k); // the picture holds for a moment (weapons/weight.js)

// where a blow goes: at the nearest one in front, where the player steers to or looks. Nobody there: straight on
function aimBlow(r) {
  const h = hero;
  let [x, z] = botOn ? [0, 0] : hands.dir();
  if (!x && !z) {
    x = h.ux;
    z = h.uz;
  }
  const l = hypot(x, z) || 1;
  x /= l;
  z /= l;
  let best = 1e9,
    ax = x,
    az = z,
    way = 9;
  const look = (dx, dz, d) => {
    const c = (dx * x + dz * z) / d,
      w = d * (c > 0.35 ? 1.6 - c * 0.6 : 4 - c); // who stands behind counts only when nobody is in front
    if (w >= best) return;
    best = w;
    way = d;
    ax = dx / d;
    az = dz / d;
  };
  near(h.x, h.z, r + 1.8, (i, dx, dz, d) => (st[i] || d < 2.4) && look(dx, dz, max(d, 0.3)));
  for (const f of struck) f.at?.(h, r + 1.8, look);
  return [atan2(ax, az), way];
}
function strike() {
  const h = hero;
  if (!fighting() || !h.alive || h.blow || h.dash > 0 || h.down > 0 || h.thrown > 0 || h.trip > 0) return false;
  if (h.tired > 0) return false;
  const n = h.blowGap > 0 ? h.blowN % (stepOf('brush') > 2 ? 4 : 3) : 0,
    kind = blowsNow()[n], // weapons/brushes.js: the brush he carries
    runs = stepOf('feet') && n === 0 && h.leapt > 1.8 && hypot(h.vx, h.vz) > 3.5, // 'Great leap'
    [a, way] = aimBlow(runs ? max(5.4, kind.r) : kind.r),
    b = (h.blow = { ...kind, n: n + 1, t: 0, a, side: n % 2 ? -1 : 1, heavy: n > 1, done: false });
  // 'Great leap': out of a run the first blow is a leap right among them, and counts as the heavy one
  if (runs && way > 1.6 && way < 8) leap(b, way);
  // nobody far and wide: the brush goes through the empty air, and he runs on as if nothing were
  if (way > 8) {
    b.free = true;
    near(h.x, h.z, 6, (i) => st[i] === 1 && (b.free = false));
  }
  b.r *= (stepOf('brush') ? nOf('brush') : 1) * (1 + shop.adds('reach'));
  // he steps towards whom he strikes: far when somebody stands at the edge of his reach, not at all when he stands close
  b.go = b.free ? 0 : way > 8 ? b.go * 0.5 : clamp((way - 1.3) * 15, 0, b.go * 2.2);
  h.vx += sin(a) * b.go * 0.6;
  h.vz += cos(a) * b.go * 0.6;
  h.blowN = n + 1;
  h.ux = sin(a);
  h.uz = cos(a);
  emit('strike', { x: h.x, z: h.z, a, n: b.n, heavy: b.heavy, dur: b.sec, hit: b.hit, r: b.r, half: b.half });
  return true;
}
function leap(b, way) {
  const h = hero,
    far = clamp(way + 0.8, 3, 7); // he comes down among them, not in front of them
  Object.assign(b, BLOW[2], { n: 3, heavy: true, leap: true, sec: 0.56, hit: 0.3, r: 4, half: 1.6, push: 20, go: 0 });
  h.leapt = 0;
  h.leap = { t: 0, sec: 0.28, x: (sin(b.a) * far) / 0.25, z: (cos(b.a) * far) / 0.25 };
  if (h.inv < 0.34) h.inv = h.soft = 0.34; // over the heads of the soldiers, but not through a giant's blow: that is what the dash is for
  h.blowN = 2;
  acts('feet');
  emit('leap', { x: h.x, z: h.z, a: b.a, far });
}
on('step', (dt) => {
  const h = hero,
    l = h.leap;
  h.leapt += dt;
  if (!l) return;
  if ((l.t += dt) >= l.sec || !h.alive || h.thrown > 0) {
    if (l.t >= l.sec) {
      // one sees and hears where he comes down
      ring3(h.x, h.z, 4.6, 0.4, pigment('gold'), 1);
      dust(h.x, h.z, 7, 1.2);
      weigh(1);
    }
    h.leap = null;
    h.high = h.y = 0;
    h.vx *= 0.2;
    h.vz *= 0.2;
    return;
  }
  h.vx = l.x;
  h.vz = l.z;
  h.high = 8 * (l.t / l.sec) * (1 - l.t / l.sec);
}, -20);
// the brush reaches them
function landBlow(b) {
  const h = hero,
    c = cos(b.half),
    dirX = sin(b.a),
    dirZ = cos(b.a),
    before = kills,
    s = {
      x: h.x,
      z: h.z,
      a: b.a,
      half: b.half,
      r: b.r,
      n: b.n,
      heavy: b.heavy,
      dmg: 14 * b.dmg * hpMul(),
      // is somebody of the size r at this place within the blow?
      inside(x, z, r = 0) {
        const dx = x - h.x,
          dz = z - h.z,
          d = hypot(dx, dz);
        if (b.lane) return d < b.r + r && dx * dirX + dz * dirZ > -r && abs(dx * dirZ - dz * dirX) < b.lane + r;
        return d < b.r + r && (d < r + 0.8 || (dx * dirX + dz * dirZ) / d > c - r / d);
      },
    };
  let hits = 0,
    left = Math.round(BREAKS[b.n - 1] * (1 + 0.3 * stepOf('brush')) * (1 + shop.adds('hit'))),
    behind = 0,
    flew = 0,
    shield = -1, // the bearer whose shield the brush runs into
    close = b.r * 0.85;
  near(h.x, h.z, b.r, (i, dx, dz, dist) => {
    if (dist >= close || !bars(i) || (dx * dirX + dz * dirZ) / max(dist, 0.2) < 0.8) return;
    // from the front only: he looks at the hero
    const f = drillAt[fm[i]];
    if (f && (sin(f.a) * -dx + cos(f.a) * -dz) / max(dist, 0.2) < 0.2) return;
    close = dist;
    shield = i;
  });
  by('strike', () => {
    reach(1.2, b.r);
    const reached = [];
    near(h.x, h.z, b.r + 1.6, (i, dx, dz, dist) => reached.push([i, dx, dz, dist]));
    for (const [i, dx, dz, dist] of reached.sort((p, q) => p[3] - q[3])) {
      const d = max(dist, 0.2);
      if (b.lane ? dx * dirX + dz * dirZ < 0 || abs(dx * dirZ - dz * dirX) > b.lane : (dx * dirX + dz * dirZ) / d < c && d > 0.9) continue;
      const f = b.push * (1.15 - 0.5 * min(1, d / b.r)),
        // away from him and with the brush: the first blow sweeps to the right, the second to the left
        X = (dx / d) * 0.8 + dirZ * b.side * 0.45,
        Z = (dz / d) * 0.8 - dirX * b.side * 0.45;
      if (d > b.r) {
        // the second rank: those in front are thrown into them
        if (++behind > 12 || st[i] !== 1) continue;
        vx[i] += X * f * 0.55;
        vz[i] += Z * f * 0.55;
        if (b.heavy) stun(i, 0.4);
        continue;
      }
      if (shield >= 0 && d > close - 0.3) continue; // behind the shield nobody feels it
      hits++;
      if (left < 1 && !ty[i]) {
        // no more than pushed
        if (st[i] === 1) {
          vx[i] += X * f * 0.4;
          vz[i] += Z * f * 0.4;
        }
        continue;
      }
      left--;
      // from the side and from behind a shield is no help
      const dmg = (s.dmg * (d < b.r * 0.62 ? 1 : 0.55)) / (bars(i) ? armour(i) * 1.4 : 1);
      // whom it breaks does not fall apart on the spot: he flies into those behind him
      if (flew < (b.heavy ? 22 : 11) && sendOff(i, dmg, X, Z, b)) {
        flew++;
        continue;
      }
      hurt(i, dmg, X * f, Z * f, b.up * rr(0.7, 1.3));
      if (!dead[i]) stun(i, b.heavy ? 1.1 : 0.5);
    }
    reach();
  });
  if (stepOf('brush')) acts('brush');
  if (b.n === 3) BRUSHES[hero.brush]?.third?.(b);
  let took = 0;
  for (const f of struck) if (f(s)) took++;
  hits += took;
  // the third one takes him half a step forward, into the hole it makes
  const go = b.go * 0.4 + (b.heavy ? (shield < 0 && hits && b.push ? 11 : b.push ? 4 : 0) : 4);
  h.vx += dirX * go;
  h.vz += dirZ * go;
  // the first pushes those right in front a little back, the second more: so the row climbs to the third
  if (!b.heavy && shield < 0) {
    const v = b.n > 1 ? 9 : 6;
    near(h.x + dirX * 2, h.z + dirZ * 2, 2.4, (i, dx, dz) => {
      if (st[i] === 2 || dead[i] || KIND[ty[i]].size > 1.3) return;
      const x = px[i] - h.x,
        z = pz[i] - h.z,
        d = hypot(x, z) + 0.01,
        k = 1 - max(0, d - 2.5) / 5;
      if ((x * dirX + z * dirZ) / d < 0.45 || k <= 0) return;
      const more = v * k - (vx[i] * dirX + vz[i] * dirZ); // whom the blow has thrown already flies as far as it threw him
      if (more <= 0) return;
      vx[i] += dirX * more;
      vz[i] += dirZ * more;
    });
    dust(h.x + dirX * 2.6, h.z + dirZ * 2.6, b.n + 1, 0.8);
  }
  // the third one throws those who still stand right before him on their backs
  if (b.heavy && b.push && shield < 0 && typeof knock === 'function') topple(h.x, h.z, b.r * 0.8, 0.6, b.a, b.half * 0.7);
  const broken = kills - before + flew;
  if (hits || behind) b.free = false; // somebody ran into it after all
  // into the air, or against a shield: for a moment he stands there without guard, and the row begins again
  if (shield >= 0 || !(hits || behind || b.free)) {
    h.open = shield >= 0 ? 0.4 : b.heavy ? 0.8 : 0.5;
    b.sec = b.hit + h.open;
    b.miss = true;
    if (shield >= 0) {
      h.vx = -dirX * 13;
      h.vz = -dirZ * 13;
      spark(px[shield], 1.2, pz[shield], 12, 6, [1, 0.8, 0.5], 1);
    }
  }
  // A blow against shields breaks nobody, but it makes room. From outside those in front reel back a step;
  // whoever stands in the middle of them opens a lane where he strikes: they tumble to both sides
  if (shield >= 0) {
    let round = 0;
    near(h.x, h.z, 1.8, (i, dx, dz) => bars(i) && dx * dirX + dz * dirZ < 0 && round++);
    const inside = round > 2;
    if (inside) h.vx = h.vz = 0;
    near(h.x, h.z, 4.2, (i, dx, dz, dist) => {
      const on = dx * dirX + dz * dirZ,
        off = dx * dirZ - dz * dirX, // to the right of the blow
        q = off < 0 ? -1 : 1;
      if (!bars(i) || on < -0.6) return;
      if (inside) return abs(off) < 1.5 && knock(i, dirZ * q * 8 + dirX * 2, -dirX * q * 8 + dirZ * 2, 0.9);
      if (dist > b.r + 0.6 || on / max(dist, 0.2) < 0.55) return;
      vx[i] += (dx / dist) * 10;
      vz[i] += (dz / dist) * 10;
    });
  }
  if (broken || took) {
    if (b.heavy && h.inv < 0.15) h.inv = h.soft = 0.15;
    kindle(1);
  }
  if (b.heavy && shield < 0 && stepOf('brush') > 1) by('strike', () => toy('crest', h.x + dirX * b.r * 0.7, h.z + dirZ * b.r * 0.7, { a: b.a, life: 0.5, w: 2.6 }));
  emit('struck', { x: h.x, z: h.z, a: b.a, n: b.n, heavy: b.heavy, hits, broken, shield: shield < 0 ? undefined : shield });
  if (hits || shield >= 0) heft(b.heavy ? 2 : 1);
}
// ── those whom a blow breaks fly off, throw over whoever is in the way, and burst where they come down
let flyers = []; // { w: permanent number, t, hit: so many he ran into, dmg }
on('reset', () => (flyers = []), -60);
function sendOff(i, dmg, X, Z, b) {
  if (st[i] !== 1 || dead[i] || ty[i] === 8 || KIND[ty[i]].size > 1.3 || hp[i] > dmg * armour(i) * sharp()) return false;
  const v = (b.heavy ? 15 : 10.5) * rr(0.8, 1.2);
  vx[i] = X * v;
  vz[i] = Z * v;
  vy[i] = (b.heavy ? 7.5 : 4.8) * rr(0.8, 1.2);
  py[i] = max(py[i], 0.05);
  low[i] = 1.9;
  fl[i] = 1.85; // cracks run over him, gold: he is broken already
  stun(i, 1);
  flyers.push({ w: who[i], t: 0, hit: 0, dmg: hitBy(b) });
  return true;
}
const hitBy = (b) => 14 * hpMul() * (b.heavy ? 0.6 : 0.3);
on('step', (dt) => {
  if (!flyers.length) return;
  const up = new Set(flyers.map((f) => f.w));
  by('strike', () => {
    flyers = flyers.filter((f) => {
      const i = at[f.w];
      if (!(i >= 0 && i < nA) || who[i] !== f.w || dead[i]) return false;
      f.t += dt;
      if (((tick + f.w) & 3) === 0) dust(px[i], pz[i], 1, 0.5);
      const c = clampCell(px[i], pz[i]);
      if (f.t < 0.9 && !(f.t > 0.1 && py[i] <= 0.02) && !solid[c]) {
        if (f.hit < 3 && py[i] < 1.7)
          near(px[i], pz[i], 0.85, (j) => {
            if (j === i || f.hit > 2 || st[j] === 2 || dead[j] || up.has(who[j])) return;
            f.hit++;
            const X = vx[i] * 0.5,
              Z = vz[i] * 0.5;
            hurt(j, f.dmg, X, Z, 2.4);
            if (!dead[j]) knock(j, X, Z, 0.7);
            vx[i] *= 0.82;
            vz[i] *= 0.82;
          });
        return true;
      }
      if (flyers.length < 14 || f.w & 1) ring3(px[i], pz[i], 1.3, 0.22, pigment('gold'), 0.35);
      die(i, vx[i] * 0.7, vz[i] * 0.7, 3);
      return false;
    });
  });
}, -11);
// ── dominoes: at the third blow the rank falls back onto the one behind it, and that one onto the next, as far as they stand close. The lane they leave
// is open for a second: he can run through. A gap between two blocks stops it. Event: domino { x, z, k: how many ranks so far, n: how many fell in this one }
const DOMINO = { far: 7, wide: 1.8, pace: 0.045 }; // metres, metres to each side, seconds for each metre
function dominoes(x, z, a) {
  const X = sin(a),
    Z = cos(a);
  let gap = 0;
  const fall = (k) => {
    if (k > DOMINO.far || gap > 1 || state !== 'play') return;
    const cx = x + X * k,
      cz = z + Z * k;
    let n = 0;
    near(cx, cz, DOMINO.wide + 0.4, (i, dx, dz) => {
      const side = dx * Z - dz * X;
      if (st[i] === 2 || dead[i] || abs(side) > DOMINO.wide || abs(dx * X + dz * Z) > 0.8 || KIND[ty[i]].size > 1.3) return;
      n++;
      if (low[i] < 0.5) knock(i, X * 5 + Z * side * 1.4, Z * 5 - X * side * 1.4, 0.8);
    });
    if (n < 2) gap++;
    else {
      gap = 0;
      for (let q = 0; q < 3; q++) dust(cx + Z * rr(-1.8, 1.8), cz - X * rr(-1.8, 1.8), 1, 0.7);
      emit('domino', { x: cx, z: cz, k, n });
    }
    later(DOMINO.pace, () => fall(k + 1));
  };
  fall(3);
}
on('struck', (s) => s.heavy && s.hits && s.shield === undefined && s.n < 4 && hero.brush !== 'reed' && dominoes(s.x, s.z, s.a));
// so many embers more
function kindle(n) {
  const was = hero.ember;
  hero.ember = clamp(was + n, 0, EMBERS);
  if (hero.ember !== was) emit('ember', { n: hero.ember });
}
on('step', (dt) => {
  const h = hero,
    b = h.blow;
  h.sinceDash += dt;
  h.tired = max(0, h.tired - dt);
  if (!b) return void (h.blowGap = max(0, h.blowGap - dt));
  if (!h.alive || !fighting() || h.dash > 0 || h.down > 0 || h.thrown > 0) return void (h.blow = null); // a dash breaks a blow off at any time
  b.t += dt;
  if (!b.done && b.t >= b.hit) {
    b.done = true;
    landBlow(b);
  }
  if (b.t >= b.sec) {
    h.blow = null;
    h.blowGap = b.miss || b.free ? 0 : ROWGAP; // blows into empty air do not count in the row
    if (b.heavy) h.blowGap += h.tired = TIRED;
  }
}, -12);
on('reset', unstrike, -60);
// how fast he may run while he strikes (engine/step.js)
const striding = () => (hero.trip > 0 ? 0.15 : hero.blow && !hero.blow.free ? 0.45 : 1);
// a soldier whose shield stops the brush
const bars = (i) => st[i] === 1 && KIND[ty[i]].armIn < 0.1 && !!fm[i];

// ── right through
on('dash', () => (hero.sinceDash = 0));
function rightThrough(by) {
  const h = hero;
  if (!h.alive || h.sinceDash > maker.dashT + LASTLY) return false;
  kindle(EMBERS);
  h.sinceDash = 9; // one dash, one blow
  h.inv = max(h.inv, 0.6);
  h.soft = 0;
  h.charges = max(h.charges, 1);
  slowly(0.5, 0.35);
  emit('through', { by });
  return true;
}

// ── a drawn ring spends the embers: wider, and with three of them nothing inside holds. And the dash is back at once
on('ring', (b) => {
  if (b.soft || state !== 'play') return;
  const h = hero;
  if (b.n > 4) {
    h.charges = max(h.charges, dashes());
    h.cool = 0;
  }
  if (!h.ember || (max(b.n, b.wet || 0) < FAULT.spend && !b.lit)) return; // a small loop on the way leaves him his embers; a large ring round nobody: weapons/mistakes.js
  b.ember = h.ember;
  const k = 1 + b.ember / 6;
  b.poly = reshape(b, k);
  b.R *= k;
  if (b.ember === EMBERS) b.pig = 'gold';
  h.ember = 0;
  emit('ember', { n: 0, ring: b });
  if (stepOf('ember')) later(0.5, () => hero.alive && kindle(1));
}, -10);
// 'Living embers': a dash through four loose soldiers lights one, and a ring that breaks many lights all three again
on('step', () => {
  const h = hero;
  if (stepOf('ember') < 2) return;
  if (h.dash > 0) near(h.x, h.z, 1.3, (i) => st[i] === 1 && (h.ran = (h.ran || 0) + 1));
  else if (h.ran) {
    if (h.ran > 8) kindle(1);
    h.ran = 0;
  }
});
on('ringblast', (b) => !b.soft && stepOf('ember') > 2 && b.kills >= 150 && later(0.6, () => hero.alive && kindle(EMBERS)));
on('ember', () => lineUp()); // the line glows with them (weapons/ringcraft.js)
// with three of them the whole outline stands up in fire and falls outward
on('ringblast', (b) => {
  if (b.soft || b.ember !== 3 || state !== 'play') return;
  const n = clamp((b.len * 0.9) | 0, 24, 80);
  for (let k = 0; k < n; k++) {
    const [x, z] = along(b, (k / n) * b.len),
      X = x + (x - b.cx) * 0.25,
      Z = z + (z - b.cz) * 0.25,
      l = hypot(x - b.cx, z - b.cz) || 1;
    for (let q = 0; q < 3; q++) part(X, 0.3, Z, ((x - b.cx) / l) * (2 + 2.5 * q), 11 - 2.5 * q, ((z - b.cz) / l) * (2 + 2.5 * q), rr(0.6, 1), 0.16, 0, 1.2, 16, 9, 3.6, 0.6);
    if (k % 2) stain(X + rr(-0.5, 0.5), Z + rr(-0.5, 0.5), rr(0.5, 1.2), 'gold', 0.7);
  }
  for (let q = 0; q < 3; q++) later(0.07 * q, () => ring3(b.cx, b.cz, b.R + 1.5 + 2.4 * q, 0.55, pigment('gold'), 0.6));
});
