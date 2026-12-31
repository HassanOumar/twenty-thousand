// ───────── one step of the world
// keeps him out of boxes and pillars; true if he is just now above one that is not higher than `low`
function againstWalls(h, low) {
  let over = false;
  for (const b of boxes) {
    const dx = h.x - b[0],
      dz = h.z - b[1],
      q = b[2] + 0.6,
      w = b[3] + 0.6;
    if (abs(dx) < q && abs(dz) < w) {
      if (b[4] <= low) {
        over = true;
        continue;
      }
      if (q - abs(dx) < w - abs(dz)) h.x = b[0] + (dx < 0 ? -q : q);
      else h.z = b[1] + (dz < 0 ? -w : w);
    }
  }
  for (const b of pillars) {
    const dx = h.x - b[0],
      dz = h.z - b[1],
      d = hypot(dx, dz) + 0.001,
      q = b[2] + 0.6;
    if (d < q) {
      if (b[3] <= low) {
        over = true;
        continue;
      }
      h.x = b[0] + (dx / d) * q;
      h.z = b[1] + (dz / d) * q;
    }
  }
  return over;
}
function step(dt) {
  if (stop > 0) {
    stop -= dt / max(0.1, slow); // seconds of the player: in slow motion a stop is no longer than at any other time
    return;
  }
  tick++;
  clk += dt;
  stepKills = 0;
  boomN = 0;
  const h = hero,
    playing = state === 'play' || state === 'title';
  if (playing && winT < 0) run = state === 'title' ? 165 : run + dt;
  for (let k = timeouts.length; k--;) {
    const t = timeouts[k];
    t.t -= dt;
    if (t.t <= 0) {
      timeouts.splice(k, 1);
      safely(t.f);
    }
  }
  flowPart(tick % 5);
  // hero
  h.px = h.x;
  h.pz = h.z;
  let ix = 0,
    iz = 0;
  if (h.alive) {
    if (state === 'title' || botOn) [ix, iz] = state === 'title' ? showWay() : botDumb ? bot() : ringBot();
    else {
      [ix, iz] = hands.dir();
      if (!ix && !iz && mouse.down) {
        const x = mouse.gx - h.x,
          z = mouse.gz - h.z,
          l = hypot(x, z);
        if (l > 0.8) {
          ix = x / l;
          iz = z / l;
        }
      }
    }
    const l = hypot(ix, iz);
    if (l > 1) {
      ix /= l;
      iz /= l;
    }
    h.going = l > 0.1; // somebody steers him
    // the crowd holds him like mud: among them he is little more than half as fast
    h.mud += (min(1, h.cont / 5) * (stepOf('feet') > 1 ? 0.45 : 1) - h.mud) * (1 - exp(-9 * dt));
    if (l > 0.1 && !(h.thrown > 0 || h.down > 0)) {
      h.ux += (ix - h.ux) * 0.3;
      h.uz += (iz - h.uz) * 0.3;
    }
    if (stepThrown(h, dt)) {
      // weapons/weight.js: he flies or lies on the ground
    } else if (h.dash > 0) {
      h.dash -= dt;
      if (h.dash <= 0) {
        h.vx *= 0.3;
        h.vz *= 0.3;
      } else {
        maker.steer?.(ix, iz, dt);
        for (let k = 0; k < 4; k++)
          part(h.x + rr(-0.4, 0.4), rr(0.3, 1.9), h.z + rr(-0.4, 0.4), -h.vx * 0.12, rr(-0.4, 1), -h.vz * 0.12, 0.32, 0.09, 0, 2, 0, 1.5, 4.5, 3);
      }
    } else {
      const s = maker.speed * (stepOf('feet') ? nOf('feet') : 1) * (h.quick > 0 ? 1.2 : 1) * striding() * (1 - 0.45 * h.mud),
        k = 1 - exp(-17 * dt);
      h.vx += (ix * s - h.vx) * k;
      h.vz += (iz * s - h.vz) * k;
    }
    const low = h.dash > 0 ? place.jump || 0 : 0; // a dash goes over what is not higher than this, and does not end on it
    let over = false;
    // whoever is thrown is too fast for one look: he would come out behind a wall
    for (let n = h.thrown > 0 ? Math.ceil((hypot(h.vx, h.vz) * dt) / 0.3) : 1, k = n; k--;) {
      h.x += (h.vx * dt) / n;
      h.z += (h.vz * dt) / n;
      over = againstWalls(h, low) || over;
    }
    glide(h, ix, iz, dt); // along a wall he runs against: engine/ways.js
    if (over) h.dash = max(h.dash, 0.034);
    if (place.jump && !maker.steer) h.y = over ? min(place.jump - 0.7, (h.y || 0) + 26 * dt) : max(0, (h.y || 0) - 15 * dt);
    if (h.thrown > 0 || h.leap) h.y = h.high; // thrown, or 'Great leap'
    h.x = clamp(h.x, 1.4 - HALF, HALF - 1.4);
    h.z = clamp(h.z, 1.4 - HALF, HALF - 1.4);
    h.ph += hypot(h.vx, h.vz) * dt * 1.75;
    h.inv = max(0, h.inv - dt);
    h.soft = max(0, (h.soft || 0) - dt); // weapons/weight.js
    if (h.charges < dashes()) {
      h.cool += dt;
      if (h.cool > maker.rest) {
        h.cool = 0;
        h.charges++;
      }
    }
    stabs(h, dt); // night/danger.js
    h.hp = min(h.max, h.hp + dt * ((h.hp > h.max * 0.5 ? 0 : dir.surge?.up ? 0.1 : 0.6) + 0.12 * L('heart')));
  }
  safely(crowd, dt);
  if (playing) {
    safely(weapons, dt);
    safely(direct, dt);
  }
  safely(stepShots, dt);
  if (winT >= 0 && lastNight()) {
    // after the last night nobody breaks any more: they stand still, and the last ring is drawn (story/ending-last.js)
    if ((winT += dt) > 3 && state === 'play') {
      state = 'won';
      finish(true);
    }
  } else if (winT >= 0) {
    winT += dt;
    const r = winT * 34;
    let n = 0;
    near(events.wx, events.wz, min(r, HALF * 2.9), (i, dx, dz, d) => {
      if ((n < 420 && d > r - 6) || (d < r - 6 && n < 420)) {
        n++;
        by('giant', () => hurt(i, 1e9, (dx / d) * 11, (dz / d) * 11, 8)); // his fall
      }
    });
    if (tick % 4 === 0 && winT < 4) {
      const a = R() * TAU;
      explode(events.wx + cos(a) * r, events.wz + sin(a) * r, 4, 1, 8, COL[(R() * 5) | 0], 3);
    }
    if (winT > 4.6 && state === 'play') {
      state = 'won';
      finish(true);
    }
  }
  if (state === 'dead') {
    endT += dt / slow;
    if (endT > 1.5 && !events.end) {
      events.end = 1;
      finish(false);
    }
  }
  // jade
  const pr = 2.7 * (1 + 0.6 * L('magnet')),
    pr2 = pr * pr;
  for (let k = gems.length; k--;) {
    const g = gems[k];
    g.t += dt;
    const x = h.x - g.x,
      z = h.z - g.z,
      d = x * x + z * z;
    if (!g.g) {
      g.x += g.vx * dt;
      g.z += g.vz * dt;
      g.vx *= 0.92;
      g.vz *= 0.92;
      if (d < pr2 && h.alive && g.t > 0.25) g.g = 0.01;
    } else {
      g.g = min(1, g.g + dt * 2.4);
      const l = sqrt(d) + 0.01,
        s = (5 + 26 * g.g) * dt;
      g.x += (x / l) * min(s, l);
      g.z += (z / l) * min(s, l);
      if (l < 0.7) {
        gems[k] = gems[gems.length - 1];
        gems.pop();
        if (state === 'play') {
          gotJade(g.v);
          snd.pick();
        }
      }
    }
  }
  // the next choice: weapons/upgrades.js knows the price and the pause between two. It opens when the player asks for it, never by itself; a test player gets it
  // in a calm moment
  if (
    state === 'play' &&
    winT < 0 &&
    !pending &&
    !stage.on &&
    (asked ? due() : botOn && !giants.some(giantOpen) && !still() && mayChoose())
  )
    openChoice();
  // the dead leave the list
  const gone = bury();
  if (gone) emit('dead', gone);
  if (blowT > 0) {
    blowT -= dt;
    if (blowT <= 0) {
      if (blow > topBlow && blow >= 60 && state === 'play') {
        topBlow = blow;
      }
      blow = 0;
    }
  }
  for (let k = glow.length; k--;) {
    const g = glow[k];
    g.t += dt;
    if (g.t > g.life) {
      glow[k] = glow[glow.length - 1];
      glow.pop();
    }
  }
  emit('step', dt);
  shake = max(0, shake - dt * 2.6);
  hurtFx = max(0, hurtFx - dt * 1.7);
  whiteFx = max(0, whiteFx - dt * 1.1);
}
let botDumb = false,
  pending = false,
  botOn = false,
  botA = 0,
  botT = 0;
// in a night, and behind the title, where the hero plays by himself (showWay, engine/bot.js)
const fighting = () => state === 'play' || state === 'title';
function dash() {
  const h = hero;
  if (!fighting() || !h.alive || h.dash > 0) return;
  if (h.charges < 1 || h.thrown > 0 || h.down > 0) {
    emit('nodash');
    return;
  }
  let [x, z] = botOn || state === 'title' ? [0, 0] : hands.dir();
  if (!x && !z) {
    x = h.ux;
    z = h.uz;
  }
  const l = hypot(x, z) || 1;
  h.charges--;
  h.dash = maker.dashT;
  h.inv = maker.dashT + 0.24;
  h.soft = 0; // the dash protects from everything
  h.vx = (x / l) * maker.dashV;
  h.vz = (z / l) * maker.dashV;
  h.ux = x / l;
  h.uz = z / l;
  events.dashed = 1;
  if (state === 'play') snd.dash();
  emit('dash');
}
function bot() {
  if ((botT -= 1 / 60) <= 0) {
    botT = botDumb ? 0.38 : 0.12;
    let bs = -1e9;
    for (let k = 0; k < 20; k++) {
      const a = (k / 20) * TAU;
      let s = cos(a - botA) * 1.2;
      for (const d of [1.5, 3, 5, 8, 12]) {
        const x = hero.x + cos(a) * d,
          z = hero.z + sin(a) * d;
        if (abs(x) > HALF - 3 || abs(z) > HALF - 3) {
          s -= 30 / d;
          continue;
        }
        const c = clampCell(x, z);
        if (solid[c]) s -= 22 / d;
        s -= ((awc[c] + awc[c + 1] + awc[c - 1] + awc[c + GW] + awc[c - GW]) * (state === 'title' ? 0.9 : 4)) / d;
      }
      s -= hypot(hero.x + cos(a) * 6, hero.z + sin(a) * 6) * (state === 'title' ? 0.5 : 0.08);
      let n = 0;
      for (let g = 0; g < gems.length && n < 40; g += 7) {
        const G = gems[g],
          x = G.x - hero.x,
          z = G.z - hero.z,
          l = hypot(x, z);
        if (l < 14 && l > 1) {
          n++;
          s += ((x * cos(a) + z * sin(a)) / l / (2 + l)) * 3;
        }
      }
      if (botDumb) s += rr(-9, 9);
      else
        for (const q of shots)
          if (q.foe) {
            const l = hypot(q.tx - hero.x - cos(a) * 2.5, q.tz - hero.z - sin(a) * 2.5);
            if (l < 3) s -= 6;
          }
      if (s > bs) {
        bs = s;
        botN = a;
      }
    }
    botA = botN;
  }
  if (
    botOn &&
    ((hero.cont > 4 && (!botDumb || R() < 0.03)) || (!botDumb && rings.some((g) => !g.mine && abs(hypot(hero.x - g.x, hero.z - g.z) - g.r) < 2.2)))
  )
    dash2(botA);
  return [cos(botA), sin(botA)];
}
let botN = 0;
function dash2(a) {
  hero.ux = cos(a);
  hero.uz = sin(a);
  dash();
}
