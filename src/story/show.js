// ───────── the show after a night: the camera leaves the battlefield, tilts up over the edge of the paper, and what was drawn goes up as fireworks.
// Everything bursts on the beat. Any key goes on.
const hear = (name, o) => state !== 'title' && snd.play(name, { x: cam.x, ...o });
// how a shape burns. k: soldiers, last: the greatest one
function burnStyle(k, c, last, i = 0) {
  const own = sky.FIRE[c],
    two = sky.FIRE[(c + 2) % 5],
    G = sky.GOLD;
  if (last) return { c0: own, c1: G, c2: G, turn: 0.42, life: 6.6, tail: 1.5, fall: 5.5, drag: 1.75, gap: 0.42, w: 1.12, bright: 1.05, crackle: 2 };
  if (k > 520 && i % 2)
    return { c0: G, c1: sky.EMBER, c2: own, turn: 0.55, life: 4.8, tail: 1.35, fall: 6.5, drag: 2, gap: 0.28, w: 1, bright: 0.95, crackle: 0 };
  if (k > 160)
    return {
      c0: own,
      c1: two,
      c2: G,
      turn: 0.4,
      life: 3.7,
      tail: 0.75,
      fall: 4.5,
      drag: 2.3,
      gap: 0.24,
      w: 1,
      bright: 1,
      crackle: i % 3 === 0 ? 2 : 0,
    };
  return {
    c0: own,
    c1: i % 2 ? two : own,
    c2: i % 3 ? G : own,
    turn: 0.45,
    life: 2.7,
    tail: 0.5,
    fall: 4,
    drag: 2.7,
    gap: 0.18,
    w: 0.92,
    bright: 1,
    crackle: i % 4 === 1 ? 1 : 0,
  };
}
const burstSize = (k) => clamp(15 + 60 * sqrt(k / 1700), 17, 66);
// How long: a won night gets the long show; who falls early often has to see little, and be able to go on soon. (With the way up and the last fire: 7, 11 and up to 25 seconds.)
const showSize = (r) => (r.won ? 'long' : r.time < 120 ? 'short' : 'middle');
// Two that burn at the same time never lie over each other: the later one moves aside, or is a little smaller if there is no room.
// The picture is ±165 wide at their distance; below 44 is the shore, above 142 the edge of the picture.
function apart(o) {
  const beat = 60 / music.bpm,
    out = (p, x, y, size, before) =>
      before.reduce((sum, q) => {
        const seen = abs(p.beat - q.beat) * beat < q.style.life * 0.8; // by then the earlier one is only embers
        return sum + (seen ? max(0, (size + q.size) * 0.94 - hypot(x - q.x, y - q.y)) : 0);
      }, 0);
  o.forEach((p, i) => {
    const before = o.slice(0, i);
    let best = [out(p, p.x, p.y, p.size, before), p.x, p.y, p.size];
    for (const small of [1, 0.85, 0.72, 0.6]) {
      if (best[0] < 1) break;
      const z = p.size * small;
      for (let x = -160 + z * 0.8; x <= 160 - z * 0.8; x += 12)
        for (let y = max(58, 40 + z * 0.7); y <= 140 - z * 0.75; y += 9) {
          const c = out(p, x, y, z, before) + hypot(x - p.x, y - p.y) * 0.004;
          if (c < best[0] - 0.5) best = [c, x, y, z];
        }
    }
    [, p.x, p.y, p.size] = best;
    p.rise = 0.75 + p.y / 125;
  });
}
// Which shapes, when (in strong beats from the first burst) and where. The biggest one is always the last.
function planShow(shapes, long = 'long') {
  const by = [...shapes].sort((a, b) => b.k - a.k),
    last = by[0],
    room = floor(12.5 / (60 / music.bpm)), // strong beats before the greatest one: the whole takes less than 25 seconds
    rest = by.slice(1, clamp(Math.round(room * 0.86), 6, 23)),
    o = [],
    put = (shape, beat, x, y, size, i, most) =>
      o.push({ shape, beat, x, y, size, rise: 0.75 + y / 125, style: burnStyle(shape.k, shape.c, false, i), most }),
    // the greatest one; glow: how long one looks at it before the page comes
    greatest = (beat, glow) =>
      o.push({
        shape: last,
        beat,
        x: 0,
        y: 101,
        size: clamp(52 + last.k / 45, 62, 80),
        rise: 1.75,
        style: burnStyle(last.k, last.c, true),
        last: true,
        glow,
        most: 9000,
      });
  if (long === 'short') {
    rest.slice(0, 3).forEach((s, i) => put(s, i * 0.5, [-98, 98, -172][i], [84, 98, 66][i], burstSize(s.k), i));
    greatest(rest.length ? 2 : 0, 2.2);
    return o;
  }
  const middle = long === 'middle';
  if (middle) rest.splice(4);
  let b = 0;
  const great = rest.slice(0, clamp(Math.round(rest.length * 0.3), min(rest.length, 2), 5)).reverse(),
    small = rest.slice(great.length);
  // one alone, so that everybody sees: this is what I have drawn
  const first = small.splice(floor(small.length * 0.15), middle ? 1 : min(2, small.length));
  first.forEach((s, i) => {
    put(s, b, i ? 62 : -58, 96 + 10 * i, min(58, burstSize(s.k) * 1.25), i);
    b += middle ? 1 : 2;
  });
  // the small ones, three at a time, low over the water
  for (let k = 0; k < small.length; k += 3) {
    small
      .slice(k, k + 3)
      .forEach((s, j) =>
        put(s, b + j * 0.5, [-118, 6, 124][j] + rr(-16, 16) + (k % 2 ? 40 : -14), rr(58, 84) + (j === 1 ? 26 : 0), min(33, burstSize(s.k)), k + j),
      );
    b += 2;
  }
  // then the greater ones, left and right, each where the one before has gone out
  great.forEach((s, i) => {
    put(s, b, [-104, 100, -34, 44, -112][i % 5] + rr(-8, 8), [98, 112, 126, 92, 118][i % 5] + rr(-5, 5), min(52, burstSize(s.k)), i);
    b += middle ? 1 : 2;
  });
  apart(o);
  // a breath of darkness, and the biggest
  if (o.length) b += o.length > 4 ? 3 : 1;
  greatest(b, middle ? 2.8 : 0);
  return o;
}

for (const [e, on1] of [
  ['win', true],
  ['fall', true],
  ['begin', false],
  ['reset', false],
])
  on(e, () => hasScreen && document.body.classList.toggle('past', on1));
// The battle and the sky in one picture, each turned from where the camera looked when it was painted (uB, uS: by how much, and the tangent of half its angle)
// to where it looks now. The edge between them is torn like in pSkyPost (story/sky.js).
const pTwo = prog(
  QUAD,
  `in vec2 uv;uniform sampler2D uBt,uSk,uDet;uniform float uAsp,uMask,uTanB,uTanS,uP;uniform vec2 uB,uS;out vec4 o;
  vec3 from(sampler2D s,vec2 nd,float tan1,vec2 a){vec2 p=nd*tan1;float c=cos(a.x),q=sin(a.x),z=c-p.y*q;return texture(s,vec2(p.x,p.y*c+q)/(z*a.y)*.5+.5).rgb;}
  void main(){vec2 nd=uv*2.-1.;float c=cos(uP),q=sin(uP),y=nd.y*uTanS;vec2 w=vec2(nd.x*uTanS*uAsp,y*c+q)/max(c-y*q,.05);
   float al=uMask>=1.?1.:smoothstep(-.13,.13,uv.y-(1.13-1.26*uMask)+(texture(uDet,w*vec2(.9,1.3)).a-.5)*.55+(texture(uDet,w*3.1).b-.5)*.10);
   vec3 b=al<1.?from(uBt,nd,uTanB,uB):vec3(0),s=al>0.?from(uSk,nd,uTanS,uS):vec3(0);o=vec4(mix(b,s,al),1.);}`,
);
const LIFT = 2.5; // seconds from the battlefield to the sky
const nightShow = (() => {
  let fine = null; // how finely the army was drawn before (`detail`, look/draw.js)
  let held = false; // the size of the picture is kept (`load.fixed`, look/load.js)
  let on1 = false,
    t = 0,
    plan = [],
    beat0 = -1,
    done = null,
    endAt = 1e9,
    p0 = 0,
    ended = false,
    idle = 0,
    more = {};
  const ease = (u) => u * u * u * (u * (u * 6 - 15) + 10);
  // o: { plan or long: 'short' | 'middle' | 'long', sky: begin in the sky, without the way up from the battlefield, wait: seconds of quiet sky before the first one, hold: stay until stop(), great(): the last one opens }
  function start(next, o = {}) {
    more = o;
    on1 = true;
    ended = false;
    t = 0;
    beat0 = -1;
    endAt = 1e9;
    done = next;
    idle = 0;
    plan = o.plan || planShow(tale.shapes(), o.long);
    sky.open(place.id);
    p0 = cam.p;
    if (o.sky) {
      // a scene of the tale has just looked up: we are there already
      t = LIFT;
      Object.assign(sky.cam, { pitch: 0.168, fov: 0.98, x: 0 });
    }
    fine = { ...detail };
    if (load.fixed === null) {
      load.fixed = load.q;
      held = true;
    } // the sky is not painted smaller: measuring it would only spoil the size for the next night
    Object.assign(detail, { far: 160, tiny: 45, nearMen: 200 }); // two pictures are painted while the camera lifts: simple figures are enough
    curtain = paint;
    camLead = lead;
    emit('skyshow', 'start');
    hear('whoosh', { v: 0.5, r: 3 });
  }
  function fineAgain() {
    if (fine) Object.assign(detail, fine);
    fine = null;
  }
  function stop1() {
    on1 = false;
    if (held) load.fixed = null;
    held = false;
    noTwo();
    fineAgain();
    curtain = camLead = null;
    cam.y = 0;
    plan = [];
  }
  // the camera of the battle looks up
  const pitchAt = (t) => lerp(p0, -0.165, ease(clamp(t / LIFT, 0, 1)));
  function lead(c) {
    const u = ease(clamp(t / LIFT, 0, 1));
    c.p = lerp(p0, -0.165, u);
    c.y = 26 * u * u;
  }
  // The way up shows two worlds at once. To paint both for every picture would take twice as long, and the camera would stumble just where it should glide.
  // So they take turns: one picture paints the battle, the next one the sky, and both times the last two are put together, turned to where the camera looks now.
  let two = null, // { battle, sky: textures; w, h; at: where the camera looked when they were painted }
    turn2 = 0,
    owed = 0; // time that the battle has not been told of yet
  function noTwo() {
    if (two) for (const t of [two.battle, two.sky]) gl.deleteTexture(t);
    two = null;
    turn2 = owed = 0;
  }
  function keep(which, pitch, tan) {
    if (two && (two.w !== fullW || two.h !== fullH)) noTwo();
    two ||= { battle: tex(fullW, fullH, gl.RGB8, gl.LINEAR), sky: tex(fullW, fullH, gl.RGB8, gl.LINEAR), w: fullW, h: fullH, at: {} };
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    bindT(6, two[which]);
    gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, fullW, fullH);
    two.at[which] = [pitch, tan];
  }
  function together(pitch, tan, m) {
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, fullW, fullH);
    bindT(3, tDet);
    bindT(6, two.battle);
    bindT(7, two.sky);
    const [bp, bt] = two.at.battle,
      [sp, st] = two.at.sky;
    pTwo.use({
      uBt: 6,
      uSk: 7,
      uDet: 3,
      uAsp: fullW / fullH,
      uMask: m,
      uTanB: Math.tan(0.31),
      uTanS: tan,
      uB: [pitch - bp, bt],
      uS: [pitch - sp, st],
      uP: pitch,
    });
    full();
    for (const u of [6, 7]) bindT(u, null);
  }
  function up(dt, al, u) {
    // both cameras turn together: the horizon of the painting is the horizon of the sky
    const p = pitchAt(t),
      f = Math.tan(0.31),
      h = 0.5 + (0.5 * Math.tan(min(p, 1.3))) / f,
      fov = lerp(0.62, 0.98, ease(u)),
      tan = Math.tan(fov / 2),
      m = clamp((1.13 - (h - 0.1 - 1.1 * max(0, u - 0.55))) / 1.26, 0, 1);
    sky.cam.pitch = -p;
    sky.cam.fov = fov;
    owed += dt;
    if (m <= 0 || turn2++ % 2 === 0 || !two?.at.battle) {
      curtain = null;
      const was = scale;
      scale = was * lerp(1, 0.68, clamp(u * 2.5, 0, 1)); // it moves and fades: coarser is enough
      draw(owed, al);
      scale = was;
      curtain = paint;
      drawT -= owed;
      owed = 0;
      if (m <= 0) return;
      keep('battle', -p, f);
    } else {
      sky.draw(2 * dt, m, 1, true); // it is painted every second time
      keep('sky', -p, tan);
    }
    if (two.at.sky) together(-p, tan, m);
  }
  function paint(dt, al) {
    if (!on1) return false;
    t += dt;
    const u = clamp(t / LIFT, 0, 1);
    if (u < 1) {
      up(dt, al, u);
      schedule(dt);
      return true;
    }
    if (two) noTwo();
    fineAgain();
    stop = 0.5; // the world stands still
    slow = 1;
    stepBeat(dt);
    // the camera breathes, and looks up a little when the greatest one opens
    const k = 1 - exp(-dt * 0.9),
      big = beat0 >= 0 && plan.length === 0 && !ended;
    sky.cam.pitch += ((big ? 0.19 : 0.168 + 0.006 * sin(t * 0.21)) - sky.cam.pitch) * k;
    sky.cam.fov += ((big ? 1.02 : 0.98) - sky.cam.fov) * k;
    sky.cam.x = 2.2 * sin(t * 0.13);
    schedule(dt);
    sky.draw(dt, 1);
    return true;
  }
  function schedule(dt) {
    if (t > LIFT * 0.8 && beat0 < 0) {
      // the first burst: on a strong beat, as soon as the comet can be there
      beat0 = beatAfter(music.t + (LIFT - t) + 1.1 + (more.wait || 0), 4);
    }
    if (beat0 < 0) return;
    for (let i = 0; i < plan.length; i++) {
      const p = plan[i],
        n = beat0 + Math.round(p.beat * 4);
      if (n - music.n > 60) break;
      const left = beatTime(n) - music.t,
        need = p.rise + p.style.gap;
      if (left > need + 0.02) continue;
      plan.splice(i--, 1);
      sky.shell({ ...p, burst: max(left, 0.1) });
      if (p.last) endAt = t + left + (p.glow || p.style.life * 0.93);
      const x = cam.x + p.x * 0.25;
      hear('whistle', { x, v: 0.5, r: p.size / 30 });
      later(left, () => {
        hear('boom', { x, r: clamp(p.size / 9, 2, 9), v: 0.9 });
        if (p.last) {
          hear('gong', { v: 0.8 });
          more.great?.();
          more.great = null;
        }
      });
      if (p.style.crackle) later(left + p.style.life * 0.5, () => hear('crackle', { x, v: 0.8 }));
    }
    sky.cam.look = min(1.4, sky.cam.look + dt * 0.9);
    for (let i = lateList.length; i--;) if ((lateList[i].t -= dt) <= 0) lateList.splice(i, 1)[0].f();
    if (t > endAt && !ended) finishShow();
    // while the page with the results is read, now and then one more small one, far away
    if (ended && !more.hold && (idle -= dt) < 0) {
      idle = rr(2.2, 4);
      const l = tale.shapes(),
        s = l[floor(R() * l.length)];
      sky.shell({
        shape: s,
        x: rr(-150, 150),
        y: rr(60, 110),
        size: rr(17, 26),
        rise: 1.3,
        burst: 1.6,
        most: 260,
        style: { ...burnStyle(60, s.c, false, floor(R() * 6)), bright: 0.8 },
      });
    }
  }
  const lateList = [],
    later = (s, f) => lateList.push({ t: s, f });
  function finishShow() {
    if (ended) return;
    ended = true;
    plan = [];
    idle = 2;
    emit('skyshow', 'end');
    const f = done;
    done = null;
    if (f) f();
  }
  on('reset', () => {
    lateList.length = 0;
    if (on1) stop1();
  });
  return {
    start,
    stop: stop1,
    skip() {
      if (!on1 || ended) return;
      t = max(t, LIFT);
      finishShow();
    },
    get on() {
      return on1;
    },
    get t() {
      return t;
    },
    get plan() {
      return plan;
    },
  };
})();
// After a night: the pages ask for it (endShow, pages/words.js)
if (typeof endShow !== 'undefined')
  endShow.push((result, next) => {
    if (ending.done) return next(); // the last night has shown everything already
    if (!result.won) return next(); // who has lost wants to go again at once: the fireworks are for nights that were won
    if (result.won && lastNight()) return skyEnding(next);
    nightShow.start(next, { long: showSize(result), sky: result.sky });
    return { skip: () => nightShow.skip() };
  });
else
  on('end', () => {
    if (botOn) return;
    el.end.style.visibility = 'hidden';
    nightShow.start(() => (el.end.style.visibility = ''));
  });
