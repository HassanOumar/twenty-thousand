// ───────── the first meeting. Event `meet` { id, x, z, r } comes when the same thing has gone wrong again and again (night/meet.js, pages/stuck.js).
// An ink circle closes round it, a few words say what to do. Nothing ever covers the picture: a sheet of paper behind the words would hide the fight.
// a giant is out of breath, on his knee, or his heart is open: the best moment of the fight, nothing may lie over it
const giantOpen = (g) => g.alive && (g.heart > 0 || ['rest', 'kneel', 'stagger'].includes(g.mode));
// he draws (longer than two seconds of running), red ground is near, a giant is on the field: then there are only the words, and time goes on.
// Only in a calm moment an ink circle shows the thing, and time runs slowly
const drawing = () => line.pts.length > 1 && line.pts[line.pts.length - 1][3] - line.pts[0][3] > 16,
  redNear = (r = 5) => dir.wallT > 0 || omens.some((o) => !o.soft && inOmen(o, hero.x, hero.z, r)),
  inTheThick = () => drawing() || redNear() || giants.some((g) => g.alive);
const meeting = (() => {
  const SEC = 2, // so long everything is slow in a calm moment; a new press of the player ends it earlier
    LONG = 5.5; // so long the lesson of the silence stays; everything else is a few words
  const read = () => (now?.id === 'through' ? LONG : 3.4);
  let now = null,
    pic = null;
  const round = document.createElement('canvas'),
    words = document.createElement('p');
  round.className = 'meetround';
  words.className = 'meetwords';
  if (hasScreen) el.shout.before(round, words);
  // where the thing is by now: a block or a giant walks on
  function follow() {
    const m = now,
      d = drills
        .filter((f) => !f.gone && hypot(f.x - m.x, f.z - m.z) < 4)
        .sort((a, b) => hypot(a.x - m.x, a.z - m.z) - hypot(b.x - m.x, b.z - m.z))[0],
      g = m.id === 'giant' && giants.find((g) => g.alive);
    // things of the fight that move by themselves
    const own = { ember: hero, through: hero, hat: hero.hat || hero, captain: dir.captain, order: m, heart: m, dash: hero, bounce: m, dud: m, linefire: line.fire?.x === undefined ? m : line.fire };
    if (m.id in own) return own[m.id] && ([m.x, m.z] = [own[m.id].x, own[m.id].z]);
    if (g) [m.x, m.z] = [g.x, g.z];
    else if (d && m.r > 3) [m.x, m.z] = [d.x, d.z];
  }
  // who has little health left reads first of all where he gets it back, whatever else is going on
  const nearlyDown = () => hero.hp < hero.max * 0.5;
  // the circle is drawn once round, in a fifth of a second for each quarter
  function circle(k) {
    const g = round.getContext('2d'),
      s = round.width;
    g.clearRect(0, 0, s, s);
    const n = 46,
      p = [];
    for (let q = 0; q <= n * k; q++) {
      const a = -0.9 + (q / n) * TAU * 1.06;
      p.push([
        s / 2 + cos(a) * s * (0.435 + 0.02 * (q / n)),
        s / 2 + sin(a) * s * (0.435 + 0.012 * sin(a * 2)),
        s * (0.024 + 0.012 * sin(q * 0.4)) * (q > n * k - 3 ? 0.6 : 1),
      ]);
    }
    if (p.length > 2) {
      brush.stroke(
        g,
        p.map(([x, y, w]) => [x, y, w * 1.9]),
        { col: brush.PAPER, seed: 6, dry: 0.1 },
      );
      brush.stroke(g, p, { col: brush.INK, seed: 6, dry: 0.45 });
    }
  }
  // an explanation whose matter is over by now helps nobody: it is dropped and comes with the next one
  const over = {
    order: () => typeof orders === 'undefined' || !orders.now,
    captain: () => !dir.captain,
    hat: () => !hero.hat,
    heart: () => !giants.some((g) => g.heart > 0),
    linefire: () => !line.fire && (!now || now.t > 3.4), // the flame is gone sooner than anybody can read
  };
  const later = (id) => stuck.again(id);
  function open(m) {
    // while a giant stands, only what belongs to that fight
    if (partedNow() || (inBlows() && !['giant', 'heart', 'through'].includes(m.id)) || over[m.id]?.() || (giants.some((g) => g.alive) && !['giant', 'heart', 'through', 'hat', 'bounce', 'dud', 'linefire', 'back', 'trip', 'arms', 'shrine'].includes(m.id))) return later(m.id);
    if (!hasScreen || botOn || yardOn || opt('nomeet') || !(m.hurt || m.id === 'through' || TIP[m.id]) || !isFinite(m.x + m.z) || state !== 'play' || pending || !hero.alive) return;
    const name = m.hurt ? m.hurt[3] : m.id === 'through' ? `Dash when ${hands.sign('dash')} turns gold` : TIP[m.id]; // what has just hit him: ENDS in pages/end.js
    if (typeof stage !== 'undefined') stage.noteOff?.(); // never two things to read
    now = { r: 3, ...m, t: 0, drawn: -1 };
    // the best moment of the fight: it stays slow until the blow lands, the silence of the sound (sound/fight.js) comes with it, and in it the key lights up
    const deep = m.id === 'through';
    now.blow = deep && omens.find((o) => o.blow && inOmen(o, hero.x, hero.z, 0.6));
    const bare = deep || inTheThick();
    now.edge = !deep; // the words never stand where he fights
    if (deep) slowly(now.blow ? min(LONG, (now.blow.dur - now.blow.t) / 0.3) : SEC, 0.3); // nothing else stops the fight
    words.classList.toggle('deep', deep);
    words.innerHTML = `<canvas></canvas><span><b>${name}</b></span>`;
    const s = wordSize();
    words.style.fontSize = max(15, (deep ? 30 : 25) * s) + 'px';
    round.width = round.height = Math.round(clamp(phone.h * 0.5, 240, 900));
    for (const e of [round, words]) (show(e, e === words || (!bare && !m.hurt)), e.classList.remove('off')); // no circle over a blow that is falling
    // the paper is as wide as the longest line
    const text = document.createRange();
    text.selectNodeContents(words.lastChild);
    words.lastChild.style.width = Math.ceil(text.getBoundingClientRect().width) + 2 + 'px';
    pic = words.firstChild;
    pic.width = Math.round(pic.offsetWidth * paper.dpr());
    pic.height = Math.round(pic.offsetHeight * paper.dpr());
    paper.under(words, { seed: name.length, tear: 6, shadow: 0.35 });
    snd.level?.();
  }
  // his ring is almost closed: an old part of the line is near
  const almostRound = () => {
    const p = line.pts,
      end = p[p.length - 1];
    return !!end && p.some((q) => end[3] - q[3] > 18 && hypot(q[0] - hero.x, q[1] - hero.z) < 8);
  };
  let throughOnce = false;
  on('through', () => (throughOnce = true));
  let shut = -99,
    blast = -99,
    rose = -99;
  on('reset', () => (shut = blast = rose = -99), 9);
  on('giantrise', () => (rose = run)); // so long everybody looks at him
  // a ring burns, an order comes: the paper that stands there goes at once, and comes another time if there was no time to read it
  const giveWay = () => {
    if (!now || now.id === 'through' || now.id === 'heart' || now.id === 'shrine') return;
    if (now.t < 1.4) later(now.id);
    close();
  };
  on('ring', (b) => !b.soft && ((blast = run), giveWay()));
  on('ringblast', (b) => ((blast = run), b.kills > 0 && giveWay()));
  on('order', (o) => !o.done && giveWay());
  on('heart', (e) => e.at === 'struck' && now && close());
  function close() {
    if (now) shut = run;
    now = null;
    for (const e of [round, words]) show(e, false);
  }
  function tick(dt) {
    if (!now) return;
    if (state !== 'play' || pending || !hero.alive) return close();
    now.t += dt;
    if (over[now.id]?.()) {
      // whoever does the right thing at once has understood it
      if (now.t < 1.6 && now.id !== 'linefire') later(now.id);
      return close();
    }
    follow();
    drawSight(pic.getContext('2d'), now.id, now.t + 0.3, pic.width, pic.height);
    const [X, Y] = onScreen(now.x, now.id === 'giant' ? 3 : 0.8, now.z),
      wide = abs(onScreen(now.x + now.r, 0, now.z)[0] - X),
      R = clamp(wide * 1.25, phone.h * 0.07, phone.h * 0.36),
      k = min(1, now.t / 0.7);
    if (k !== now.drawn) circle((now.drawn = k));
    // it closes in from further out
    const z = ((R * 2.3) / round.width) * (1 + 0.5 * (1 - k) ** 2);
    round.style.transform = `translate(${X}px,${Y}px) translate(-50%,-50%) scale(${z.toFixed(3)})`;
    // the words stand below, above, right or left of the circle: where they cover neither it nor the hero
    const w = words.offsetWidth,
      h = words.offsetHeight,
      q = R * 1.12 + 14,
      put = [
        [X - w / 2, Y + q],
        [X - w / 2, Y - q - h],
        [X + q, Y - h / 2],
        [X - q - w, Y - h / 2],
      ].map(([x, y]) => [clamp(x, 14, innerWidth - w - 14), clamp(y, 14, innerHeight * 0.88 - h)]);
    if (now.side === undefined) {
      const [HX, HY] = onScreen(hero.x, 1, hero.z),
        over = (x, y, cx, cy, r) => max(0, min(x + w, cx + r) - max(x, cx - r)) * max(0, min(y + h, cy + r) - max(y, cy - r));
      let best = 1e12;
      now.side = 0;
      put.forEach(([x, y], k) => {
        const v = over(x, y, X, Y, R) * 2 + over(x, y, HX, HY, phone.h * 0.09) + k;
        if (v < best) [best, now.side] = [v, k];
      });
    }
    if (now.edge) put[now.side] = [innerWidth / 2 - w / 2, innerHeight - h - footRoom()];
    else put[now.side] = now.spot ||= clearSpot(w, h, now.blow);
    words.style.transform = `translate(${put[now.side].map((v) => v.toFixed(0) + 'px').join()})`;
    // so long a dash goes right through (LASTLY in weapons/strike.js)
    if (now.blow) {
      const left = now.blow.dur - now.blow.t;
      words.classList.toggle('now', left < maker.dashT + LASTLY - 0.05 && left > 0 && !now.past && hero.charges >= 1);
      // the blow is over: the paper goes as well. Whoever did not get through is told again at another blow, once
      if ((left <= 0 || !omens.includes(now.blow) || !inOmen(now.blow, hero.x, hero.z, 1.5)) && !now.past) {
        hush.t = min(hush.t, 0.1);
        now.past = true;
        now.t = max(now.t, LONG - 1.1);
        const n = save.get('foes.deep', 0) + 1,
          id = now.id;
        save.set('foes.deep', n);
        // a minute later, and only once more
        if (n < 2) setTimeout(() => !throughOnce && later(id), 60000);
      }
    }
    if (now.t > SEC) round.classList.add('off');
    if (now.t > read() - 0.4) words.classList.add('off');
    if (now.t > read()) close();
  }
  // he has dashed already, or left the lane: the key has nothing more to say
  on('dash', () => now?.blow && now.blow.dur - now.blow.t > 0.3 && ((now.past = true), (now.t = max(now.t, LONG - 0.5))));
  // where the card hides neither the hero nor the red ground: below, above, left or right, whatever covers least of both
  function clearSpot(w, h, o) {
    const u = wordSize(),
      W = innerWidth,
      H = innerHeight,
      [X, Y] = onScreen(hero.x, 1, hero.z),
      low = H - h - max(150 * u, footRoom()),
      dots = [];
    if (o?.len) for (let k = 0; k <= 16; k++) for (const s of [-1, -0.5, 0, 0.5, 1]) dots.push(onScreen(o.x + sin(o.a) * o.len * (k / 16) + cos(o.a) * o.hw * s, 0, o.z + cos(o.a) * o.len * (k / 16) - sin(o.a) * o.hw * s)); // prettier-ignore
    let best = null,
      least = 1e9;
    for (const [x, y] of [[(W - w) / 2, H - h - footRoom()], [(W - w) / 2, (phone.up ? 180 : 100) * u], [24 * u, low], [W - w - 24 * u, low], [24 * u, (H - h) / 2], [W - w - 24 * u, (H - h) / 2], [24 * u, 130 * u], [W - w - 24 * u, 130 * u]]) {
      const hit = (a, b, m) => a > x - m && a < x + w + m && b > y - m && b < y + h + m,
        v = dots.filter(([a, b]) => hit(a, b, 10)).length + (hit(X, Y, 90 * u) ? 60 : 0);
      if (v < least) [least, best] = [v, [x, y]];
    }
    return best;
  }
  on('meet', open, 5);
  // the same mistake once more (pages/stuck.js), at the moment in which it happens
  const mistake = (id, x, z, r) => {
    if (!TIP[id] || !stuck.wants(id) || !hasScreen || !meeting.freeFor(id)) return;
    // no scolding while he runs for his life or a heavy blow is falling; the fire on the line is a danger itself
    if ((id !== 'linefire' && omens.some((o) => o.blow)) || giants.some(giantOpen)) return;
    if (id !== 'linefire' && (dir.wallT > 0 || omens.some((o) => !o.soft && inOmen(o, hero.x, hero.z, 3)))) return;
    stuck.told(id);
    open({ id, x, z, r });
  };
  on('bounce', (e) => mistake('bounce', e.x + sin(e.a) * 3, e.z + cos(e.a) * 3, 4));
  on('dud', ({ b }) => setTimeout(() => !b.kills && mistake('dud', b.cx, b.cz, max(2, b.R * 0.8)), 900)); // it is an empty ring only if nobody broke in the end
  on('linefire', (e) => mistake('linefire', e.x, e.z, 2.5));
  // he does it right: what stands there goes
  const knows = (id) => now?.id === id && id !== 'through' && close();
  on('gianthit', () => knows('giant'));
  on('heart', (e) => (e.at === 'opens' ? knows('giant') : e.at === 'struck' && knows('heart')));
  on('goaldone', (q) => q.kind === 'shrine' && knows('shrine'));
  on('through', () => knows('through'));
  on('hat', (h) => h.at === 'back' && h.how !== 'time' && knows('hat'));
  on('captain', (c) => c.at === 'falls' && knows('captain'));
  on('reset', close);
  return {
    tick,
    close,
    // he wants to move: full speed again, except in the lesson of the silence
    go() {
      if (now ? now.blow : !solo) return;
      hush.t = min(hush.t, now ? max(0.1, 0.8 - now.t) : 0.35);
    },
    get on() {
      return !!now;
    },
    // what stands there belongs to a danger of this very moment
    get urgent() {
      return !!now && (now.id === 'through' || now.id === 'linefire' || (now.id === 'shrine' && nearlyDown()));
    },
    giveWay,
    // asked by night/meet.js before it sends `meet`: is there room for an explanation just now?
    get free() {
      return this.freeFor('');
    },
    // from the first word of an order until it is over there is no other paper, nor in the two seconds after a blast, nor right after the last one.
    // Only the lesson of the silence may come at any time: it belongs to the blow that is falling just then. The heart opens through a blast,
    // an empty ring is none, and the flag matters more than the hints of the first steps, once he knows what a ring is
    freeFor(id) {
      if (yardOn) return false;
      return (
        !hasScreen ||
        botOn ||
        ((id === 'linefire' || (!saying() && (id === 'through' || (id === 'shrine' && nearlyDown()) || (!orderSign.on && (id === 'hurt' || id === 'heart' || id === 'shrine' || (id === 'hat' && !stage.noting) || id === 'dud' || (run > blast + 3 && run > shut + 8 && run > rose + 9 && !stage.noting && !document.querySelector('.earned') && hero.hp > hero.max * 0.35 && !almostRound())))))) &&
          !now &&
          state === 'play' &&
          !pending &&
          !solo &&
          !place?.great?.() &&
          !(typeof stage !== 'undefined' && stage.on) &&
          ((id === 'flag' && (save.get('seen.ring', false) || run > 24)) || ['through', 'hat', 'linefire', 'hurt', 'heart', 'shrine'].includes(id) || (!steps.busy && !tellTop.on)))
      );
    },
  };
})();

// ───────── the small scroll at the top explains itself: in the pause, and when one points at it or taps it
const tellTop = (() => {
  const e = document.createElement('p');
  e.className = 'telltop hide';
  // in the pause the fuse at the bottom explains itself as well
  const fuseSlip = document.createElement('p');
  fuseSlip.className = 'telltop low hide';
  const tellFuse = () => (fuseSlip.innerHTML = `Jade burns this rope. At its end, ${hands.last === 'touch' ? 'tap' : 'press'} ${hands.last === 'touch' ? '<b>Upgrade</b>' : `${hands.sign('choose')} for <b>an upgrade</b>`}`);
  if (hasScreen) {
    el.tense.after(e);
    $('#fuse').append(fuseSlip);
  }
  let tapped = 0,
    rest = 0,
    was = '';
  // what the night wants, and what the line and the figure mean just now
  function words() {
    const q = tense.of() || {},
      endless = night.kind === 'endless';
    if (q.phases && q.heart) return '<b>Strike the heart</b>';
    if (q.phases) return '<b>Draw round the gold, then strike the heart</b>';
    if (q.body !== undefined && q.of) return '<b>Draw a ring round it</b>';
    if (q.body !== undefined) return `<b>${q.name || 'A giant'}</b>`;
    if (endless) return '<b>Break as many as you can</b>';
    return '<b>Break soldiers until the giant comes. Beat it to win.</b>';
  }
  // does the sheet of the pause leave room for it? A slip that looks out from under a sheet is no help
  const clear = (slip) => {
    const l = [...(pages.leaf?.children || [])].map((q) => q.getBoundingClientRect()),
      low = slip === fuseSlip,
      u = phone.h / 1080;
    return l.every((q) => (low ? q.bottom < innerHeight - 170 * u : q.top > 170 * u));
  };
  function put(on) {
    const t = on ? words() : '';
    if (t === was) return;
    was = t;
    show(e, on);
    if (!on) return;
    e.innerHTML = t;
    paper.under(e, { seed: 5, tear: 5, shadow: 0.3 });
  }
  if (hasScreen) {
    el.tense.style.pointerEvents = 'auto';
    // a mouse has to rest there for a moment: it also steers
    el.tense.addEventListener('pointerenter', (v) => v.pointerType === 'mouse' && !v.buttons && (rest = performance.now()));
    el.tense.addEventListener('pointerleave', () => (rest = 0));
    el.tense.addEventListener('pointerdown', (v) => {
      if (v.pointerType === 'mouse') return void (rest = 0);
      v.stopPropagation();
      tapped = performance.now() + 6000;
    });
  }
  return {
    tick() {
      const t = performance.now(),
        paused = state === 'pause' && pages.at === 'pause';
      // said by itself once: what the night wants, in the first nights; what jade is good for, until the first choice of a life
      const young = !botOn && state === 'play' && hero.alive && !yardOn && !opt('nomeet') && save.get('sum.nights', 0) < 3, // this night is counted already
        goal = young && run > 1 && run < 9 && night.kind === 'night' && !saying(),
        // where the slip lies the hints of the first steps and the few words of a meeting lie too: they come first
        low = (paused && clear(fuseSlip)) || (young && !save.get('seen.choices', 0) && toNext() > 0.04 && !pending && !meeting.on && !steps.low);
      if (low === fuseSlip.classList.contains('hide')) {
        show(fuseSlip, low);
        el.help.style.visibility = paused ? 'hidden' : '';
        if (low) (tellFuse(), paper.under(fuseSlip, { seed: 9, tear: 5, shadow: 0.3 }));
      }
      put((paused && clear(e)) || (state === 'play' && hero.alive && !pending && !orderSign.on && (goal || t < tapped || (rest && t - rest > 600))));
    },
    get on() {
      return !!was && state === 'play';
    },
  };
})();
