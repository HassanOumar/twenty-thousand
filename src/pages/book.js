// ───────── what happened in this night, and the weapon book: the goals: each gives a badge (pages/badges.js) and a reward

// ── shapes: how much does a ring look like a heart, a star, a square? Compared by the distance from its middle, all the way round
const shapes = (() => {
  const N = 72;
  const round = (poly) => {
    let A = 0,
      cx = 0,
      cz = 0;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const c = poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1];
      A += c;
      cx += (poly[j][0] + poly[i][0]) * c;
      cz += (poly[j][1] + poly[i][1]) * c;
    }
    cx /= 3 * A || 1;
    cz /= 3 * A || 1;
    const o = new Float32Array(N);
    let sum = 0;
    for (let k = 0; k < N; k++) {
      const a = (k / N) * TAU,
        dx = cos(a),
        dz = sin(a);
      let far = 0;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const x1 = poly[j][0] - cx,
          z1 = poly[j][1] - cz,
          x2 = poly[i][0] - cx,
          z2 = poly[i][1] - cz,
          ex = x2 - x1,
          ez = z2 - z1,
          det = dx * ez - dz * ex;
        if (abs(det) < 1e-9) continue;
        const t = (x1 * ez - z1 * ex) / det,
          u = (x1 * dz - z1 * dx) / det;
        if (t > far && u >= 0 && u <= 1) far = t;
      }
      o[k] = far;
      sum += far * far;
    }
    const m = sqrt(sum / N) || 1;
    for (let k = 0; k < N; k++) o[k] /= m;
    return o;
  };
  const star = (n, q) => Array.from({ length: n * 2 }, (_, k) => [sin((k / n) * PI) * (k % 2 ? q : 1), -cos((k / n) * PI) * (k % 2 ? q : 1)]);
  const many = (f, n = 40) => Array.from({ length: n }, (_, k) => f((k / n) * TAU));
  const form = {
    circle: many((a) => [cos(a), sin(a)]),
    triangle: [[0, -1], [0.87, 0.5], [-0.87, 0.5]],
    square: [[-1, -1], [1, -1], [1, 1], [-1, 1]],
    star: star(5, 0.45),
    heart: many((a) => [0.95 * sin(a) ** 3, -(0.81 * cos(a) - 0.31 * cos(2 * a) - 0.13 * cos(3 * a) - 0.06 * cos(4 * a))]),
  };
  const rounds = {};
  // 0 = the same; under about 0.12 people agree that it is one
  function off(r, name) {
    const t = (rounds[name] ||= round(form[name]));
    let best = 9;
    for (const m of [1, -1])
      for (let s = 0; s < N; s++) {
        let e = 0;
        for (let k = 0; k < N; k++) e += (r[k] - t[(((m * k + s) % N) + N) % N]) ** 2;
        best = min(best, e);
      }
    return sqrt(best / N);
  }
  const LIMIT = { circle: 0.062, triangle: 0.125, square: 0.085, star: 0.17, heart: 0.12 };
  function hull(p) {
    const q = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]),
      half = (l) => {
        const o = [];
        for (const c of l) {
          while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (c[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (c[0] - o[o.length - 2][0]) <= 0) o.pop();
          o.push(c);
        }
        o.pop();
        return o;
      };
    return [...half(q), ...half(q.reverse())];
  }
  return {
    form,
    // which shapes this ring is: { circle: true, … , thin, moon }
    of(poly) {
      const o = {};
      if (poly.length < 8) return o;
      const r = round(poly);
      let best = null,
        b = 1;
      for (const n in form) {
        const e = off(r, n) / LIMIT[n];
        if (e < b) {
          b = e;
          best = n;
        }
      }
      if (best) o[best] = true;
      const h = hull(poly),
        A = abs(brush.area(poly)),
        H = abs(brush.area(h)) || 1;
      // how long and how wide: the narrowest strip that holds it
      let narrow = 1e9,
        long = 0;
      for (let k = 0; k < 24; k++) {
        const c = cos((k / 24) * PI),
          s = sin((k / 24) * PI);
        let a = 1e9,
          z = -1e9;
        for (const p of h) {
          const d = p[0] * c + p[1] * s;
          a = min(a, d);
          z = max(z, d);
        }
        narrow = min(narrow, z - a);
        long = max(long, z - a);
      }
      if (long > narrow * 5) o.thin = true;
      if (!best && A / H < 0.52 && long < narrow * 3) o.moon = true;
      return o;
    },
  };
})();

// ── the facts of this night
const facts = (() => {
  const f = {};
  const fresh = () =>
    Object.assign(f, { rings: 0, ring: null, dashes: 0, low: 1, unhurt: 0, fire: 0, pairs: 0, shapes: {}, recent: [], giants: 0, giant: null, chosen: 0, over: false, closed: false, still: 0, same: 0, shapeWas: '' });
  fresh();
  let hp = 100,
    clock = 0;
  on('reset', fresh, 50);
  on('begin', () => {
    hp = hero.hp;
    save.add('sum.nights');
    save.add('sum.by.' + night.maker);
  });
  on('step', (dt) => {
    if (state !== 'play') return;
    if (hero.hp < hp - 0.02) {
      f.unhurt = 0;
      if (f.giant) f.giant.hurt = true;
    } else f.unhurt += dt;
    hp = hero.hp;
    f.still = hypot(hero.vx, hero.vz) < 0.4 && dir.loose > 6 ? f.still + dt : 0;
    f.low = min(f.low, hero.hp / hero.max);
    if ((clock += dt) > 0.5) {
      clock = 0;
      emit('halfsecond', f);
    }
  });
  on('dash', () => {
    f.dashes++;
    if (f.giant) f.giant.dashes++;
  });
  on('chose', (k) => {
    f.chosen++;
    if (UP[k]?.kind === 'weapon') f.fire++;
  });
  on('pair', () => f.pairs++);
  on('ring', (b) => {
    if (b.soft) return;
    b.inside = inRing(b.poly, hero.x, hero.z);
  });
  // before the goals look at it
  on('ringblast', (b) => {
    if (b.soft || state === 'title') return;
    f.rings++;
    f.recent = [...f.recent.filter((t) => run - t < 10), run];
    b.shape = shapes.of(b.poly);
    for (const k in b.shape) f.shapes[k] = true;
    const form = Object.keys(b.shape)[0] || '';
    f.same = form && form === f.shapeWas ? f.same + 1 : form ? 1 : 0;
    f.shapeWas = form;
    if (f.giant) f.giant.rings++;
    if (!f.ring || b.kills > f.ring.kills) f.ring = { kills: b.kills, poly: b.poly.map((p) => [+p[0].toFixed(1), +p[1].toFixed(1)]) };
  }, -20);
  // the whole ring, with every blast that came out of it (weapons/ringworth.js)
  on('ringdone', ({ b, kills }) => {
    if (!f.ring || kills > f.ring.kills) f.ring = { kills, poly: b.poly.map((p) => [+p[0].toFixed(1), +p[1].toFixed(1)]) };
  }, -20);
  on('giantrise', (g) => (f.giant = { g, from: run, rings: 0, dashes: 0, hurt: false }), -20);
  on('giantfall', (g) => {
    f.giants++;
    g.tale = f.giant?.g === g ? f.giant : { from: -1e9, rings: 9, dashes: 9, hurt: true };
    if (f.giant?.g === g) f.giant = null;
  }, -20);
  // the records of a night; says which of them are new. Counts a night only once
  f.close = (won) => {
    const o = {},
      id = night.kind === 'night' ? night.id + (night.face ? '-' + night.face : '') : night.kind,
      p = 'best.' + id + '.';
    if (f.closed) return o;
    f.closed = true;
    if (kills > 0 && save.top(p + 'kills', kills)) o.kills = true;
    if (f.ring && save.top(p + 'ring', f.ring.kills)) o.ring = true;
    if (f.ring && save.top('best.ring', f.ring.kills)) save.set('best.shape', f.ring.poly);
    if (won) {
      save.add(p + 'won');
      if (run < save.get(p + 'time', 1e9)) o.time = save.set(p + 'time', Math.round(run)) > 0;
      if (night.vows.length) save.set(p + 'vows', [...new Set([...save.get(p + 'vows', []), ...night.vows])]);
    }
    save.add('sum.kills', kills);
    save.add('sum.in.' + night.id, kills);
    save.add('sum.rings', f.rings);
    book.check('night', { won });
    return o;
  };
  return f;
})();

// ── strength from night to night comes from the workshop (weapons/shop.js). What the vows take away (they stand in night/vows.js):
on('reset', (title) => {
  if (title) return;
  if (vow('bare')) for (const k in lv) if (kindOf(k) === 'weapon') delete lv[k];
}, 60);

const book = (() => {
  const won = (id) => (d) => d.won && night.kind === 'night' && night.id === id && 1;
  const as = (id, f) => (d) => night.maker === id && f(d);
  const big = (d) => d.kills; // of a whole ring
  const broken = () => Math.round(kills * vowWorth()); // a night with challenges counts more
  const drawn = (k) => (b) => b.shape?.[k] && b.kills >= 10 && 1;
  // [id, name of its badge, what to do, metal (1 red seal, 2 bronze, 3 jade), how many, event, value(d), how it adds up, what it gives, secret?]
  //   'top' the best single one counts · 'sum' everything ever adds up · 'night' adds up within one night
  // Its picture is in pages/badges.js under the same id.
  const groups = [
    {
      id: 'rings',
      name: 'Rings',
      goals: [
        ['first', 'First spark', 'Close your first ring', 1, 1, 'ringblast', (b) => !b.soft && 1, 'top', 'note.first'],
        ['ring50', 'A good handful', 'Break 50 in one ring', 1, 50, 'ringdone', big, 'top', 'pigment.gold'],
        ['ring200', 'Full house', 'Break 200 in one ring', 1, 200, 'ringdone', big, 'top', 'up.burn'],
        ['ring500', 'Big bite', 'Break 500 in one ring', 2, 500, 'ringdone', big, 'top', 'note.ring500'],
        ['ring1000', 'A thousand at once', 'Break 1,000 in one ring', 2, 1000, 'ringdone', big, 'top', 'pigment.rose'],
        ['ring2500', 'The big one', 'Break 2,500 in one ring', 3, 2500, 'ringdone', big, 'top', 'silk.gold'],
        ['ring5000', 'Half the tomb', 'Break 5,000 in one ring', 3, 5000, 'ringdone', big, 'top', 'pigment.all'],
        ['rings20', 'Busy brush', 'Close 20 rings in one night', 1, 20, 'ringblast', (b) => !b.soft && 1, 'night', 'up.thunder'],
        ['quick', 'Quick hand', 'Close 5 rings within 10 seconds', 2, 5, 'ringblast', () => facts.recent.length, 'top', 'up.eight'],
        ['tiny', 'Eye of a needle', 'Break 40 in one very small ring', 2, 40, 'ringblast', (b) => !b.soft && b.area < 32 && b.kills, 'top', 'note.tiny'],
        ['whole', 'Every last grain', 'Close a ring with nearly your whole line', 2, 1, 'ringblast', (b) => !b.soft && b.len > line.max * 0.88 && 1, 'top', 'up.fall'],
        ['lucky', 'Lucky number', 'Break exactly 88 in one ring', 2, 1, 'ringblast', (b) => !b.soft && (b.kills === 88 || b.kills === 888) && 1, 'top', 'mark.carp', true],
      ],
    },
    {
      id: 'shapes',
      name: 'Shapes',
      goals: [
        ['circle', 'Steady hand', 'Draw a ring that is really round', 2, 1, 'ringblast', drawn('circle'), 'top', 'mark.sun'],
        ['triangle', 'Three strokes', 'Draw a triangle', 1, 1, 'ringblast', drawn('triangle'), 'top', 'up.spikes'],
        ['square', 'City gate', 'Draw a square', 1, 1, 'ringblast', drawn('square'), 'top', 'up.kite'],
        ['star', 'Shooting star', 'Draw a star with five points', 3, 1, 'ringblast', drawn('star'), 'top', 'pigment.indigo'],
        ['heart', 'With love', 'Draw a heart', 2, 1, 'ringblast', drawn('heart'), 'top', 'silk.rose'],
        ['moon', 'New moon', 'Draw a crescent moon', 2, 1, 'ringblast', drawn('moon'), 'top', 'up.wheel'],
        ['thin', 'Long noodle', 'Draw a ring five times as long as it is wide', 1, 1, 'ringblast', drawn('thin'), 'top', 'up.gong'],
        ['inside', 'Eye of the storm', 'Stand inside your own ring when it explodes', 1, 1, 'ringblast', (b) => b.inside && b.kills >= 30 && 1, 'top', 'up.frost'],
        ['empty', 'Nobody home', 'Close a big ring with nobody in it', 1, 1, 'ringblast', (b) => !b.soft && b.area > 90 && !b.kills && 1, 'top', 'vow.rain'],
        ['three', 'Geometry lesson', 'Draw a circle, a triangle and a square in one night', 3, 3, 'ringblast', () => !!facts.shapes.circle + !!facts.shapes.triangle + !!facts.shapes.square, 'top', 'pigment.malachite'],
        ['knot', 'Pretzel', 'With Linked rings: close three rings side by side', 3, 3, 'knot', (k) => k.n, 'top', 'mark.knot'],
        ['again', 'Rubber stamp', 'Draw the same shape three times in a row', 3, 1, 'ringblast', () => facts.same > 2 && 1, 'top', 'mark.hare', true],
      ],
    },
    {
      id: 'giants',
      name: 'Giants',
      goals: [
        ['giant1', 'Timber', 'Bring down a giant', 1, 1, 'giantfall', () => 1, 'sum', 'note.giant1'],
        ['walker', 'Quick march', 'Bring down the Walker within 45 seconds', 2, 1, 'giantfall', (g) => g.kind === 'walker' && run - g.tale.from < 45 && 1, 'top', 'up.tiger'],
        ['serpent', 'Dry feet', 'Bring down the Serpent without losing health', 3, 1, 'giantfall', (g) => g.kind === 'serpent' && !g.tale.hurt && 1, 'top', 'mark.dragonfly'],
        ['lion', 'Lion tamer', 'Bring down the Lion with at most three rings', 2, 1, 'giantfall', (g) => g.kind === 'lion' && g.tale.rings <= 3 && 1, 'top', 'vow.iron'],
        ['wheel', 'No hurry', 'Bring down the Wheel without a dash', 2, 1, 'giantfall', (g) => g.kind === 'wheel' && !g.tale.dashes && 1, 'top', 'up.magnet'],
        ['wave', 'High water', 'Break 1,000 in one ring while the Wave is there', 3, 1000, 'ringblast', (b) => facts.giant?.g.kind === 'wave' && b.kills, 'top', 'silk.indigo'],
        ['hand', 'Strong grip', 'Bring down the Hand with half your health left', 3, 1, 'giantfall', (g) => g.kind === 'hand' && hero.hp > hero.max / 2 && 1, 'top', 'note.hand'],
        ['bare', 'Bare hands', 'Bring down a giant without choosing a weapon', 2, 1, 'giantfall', () => !facts.fire && 1, 'top', 'vow.bare'],
        ['giants3', 'Three falls', 'Bring down three giants in one night', 2, 3, 'giantfall', () => 1, 'night', 'vow.twins'],
        ['giants25', 'Old friends', 'Bring down 25 giants', 3, 25, 'giantfall', () => 1, 'sum', 'silk.jade'],
        ['family', 'The whole family', 'Bring down six different giants', 3, 6, 'giantfall', (g) => (save.set('sum.family.' + g.kind, 1), Object.keys(save.get('sum.family', {})).length), 'top', 'mark.ox'],
        ['breath', 'Last breath', 'Bring down a giant with a tenth of your health left', 3, 1, 'giantfall', () => hero.alive && hero.hp < hero.max * 0.1 && 1, 'top', 'note.breath', true],
      ],
    },
    {
      id: 'ways',
      name: 'Nights',
      goals: [
        ['unhurt', 'Not a scratch', 'One minute among them without losing health', 1, 60, 'halfsecond', (f) => run > 20 && floor(f.unhurt), 'top', 'note.unhurt'],
        ['walk', 'Good legs', 'Break 1,000 without a dash', 1, 1000, 'halfsecond', (f) => !f.dashes && kills, 'top', 'note.walk'],
        ['early', 'Early riser', 'Break 1,000 in the first minute', 2, 1000, 'halfsecond', () => run < 60 && kills, 'top', 'note.early'],
        ['rings3k', 'Ink alone', 'Break 3,000 without choosing a weapon', 2, 3000, 'halfsecond', (f) => !f.fire && kills, 'top', 'note.rings3k'],
        ['side3', 'Smoke signals', 'Draw rings round three things with coloured smoke in one night', 1, 3, 'goaldone', () => 1, 'night', 'note.side3'],
        ['pairs2', 'Matchmaker', 'Make two pairs of upgrades in one night', 1, 2, 'pair', () => 1, 'night', 'note.pairs2'],
        ['level5', 'Master of one', 'Bring one upgrade to level 3', 2, 3, 'chose', (k) => stepOf(k), 'top', 'note.level5'],
        ['brink', 'By a thread', 'Win a night after falling below a tenth of your health', 3, 1, 'night', (d) => d.won && facts.low < 0.1 && 1, 'top', 'vow.thirst'],
        ['whole2', 'Clean coat', 'Win a night with your health never below half', 3, 1, 'night', (d) => d.won && facts.low >= 0.5 && 1, 'top', 'vow.brittle'],
        ['vows2', 'Twice the trouble', 'Win a night with two challenges', 3, 1, 'night', (d) => d.won && night.kind === 'night' && night.vows.length > 1 && 1, 'top', 'mark.crane'],
        ['vows3', 'Three times the trouble', 'Win a night with three challenges', 3, 1, 'night', (d) => d.won && night.kind === 'night' && night.vows.length > 2 && 1, 'top', 'mark.tiger'],
        ['still', 'Sleepwalker', 'Stand still for 20 seconds in the middle of a night', 2, 20, 'halfsecond', (f) => run > 25 && floor(f.still), 'top', 'mark.cat', true],
      ],
    },
    {
      id: 'makers',
      name: 'Heroes',
      goals: [
        ['drummer', 'Eight thousand', 'Break 8,000 soldiers in all', 1, 8000, 'night', () => broken(), 'sum', 'maker.drummer'],
        ['flyer', 'Forty thousand', 'Break 40,000 soldiers in all', 2, 40000, 'night', () => broken(), 'sum', 'maker.flyer'],
        ['twins', 'Four hundred rings', 'Close 400 rings in all', 2, 400, 'night', () => facts.rings, 'sum', 'maker.twins'],
        ['dancer', 'A whole army', 'Break 150,000 soldiers in all', 3, 150000, 'night', () => broken(), 'sum', 'maker.dancer'],
        ['asdrummer', 'On the beat', 'Drummer: four rings on the beat in a row', 2, 4, 'onbeat', as('drummer', (d) => d.n), 'top', 'vow.drums'],
        ['asflyer', 'From above', 'Kite flyer: break 400 in one ring', 2, 400, 'ringdone', as('flyer', big), 'top', 'mark.swallow'],
        ['astwins', 'Side by side', 'Twins: break 600 in one ring', 2, 600, 'ringdone', as('twins', big), 'top', 'mark.fishes'],
        ['asdancer', 'Long dance', 'Dragon dancer: break 8,000 in one night', 2, 8000, 'halfsecond', as('dancer', () => kills), 'top', 'mark.plum'],
        ['asall', 'Three hats', 'Win a night with three different firework makers', 3, 3, 'night', (d) => (d.won && save.set('sum.wonas.' + night.maker, 1), Object.keys(save.get('sum.wonas', {})).length), 'top', 'pigment.ink'],
        ['asfive', 'Five hats', 'Win a night with every firework maker', 3, 5, 'night', () => Object.keys(save.get('sum.wonas', {})).length, 'top', 'mark.gourd'],
        ['apprentice', 'Home early', 'Apprentice: win a night in under 6 minutes', 2, 1, 'night', as('apprentice', (d) => d.won && run < 360 && 1), 'top', 'vow.hurry'],
        ['owl', 'Night shift', 'Play between midnight and five in the morning', 1, 1, 'begin', () => new Date().getHours() < 5 && 1, 'top', 'mark.owl', true],
      ],
    },
    {
      id: 'places',
      name: 'Places',
      goals: [
        ['bell', 'Wake-up call', 'Draw a ring round a bell', 1, 1, 'goaldone', (q) => q.kind === 'bell' && 1, 'top', 'note.bell'],
        ['kinds', 'Old faces', 'Meet eight kinds of soldiers', 1, 8, 'newkind', (k) => Object.keys({ ...save.get('foes.seen', {}), [k.id]: 1 }).length, 'top', 'mark.snail'],
        ['bridges', 'No way back', 'River: break three bridges in one night', 2, 3, 'bridge', () => 1, 'night', 'mark.boat'],
        ['houses', 'Street party', 'Town: burn down twelve houses in one night', 2, 12, 'housefall', () => 1, 'night', 'mark.lantern'],
        ['snow', 'Loud noise', 'Wall: bury 150 soldiers under falling snow', 2, 150, 'avalanche', (a) => a.kills, 'top', 'mark.snow'],
        ['towers', 'Warm hands', 'Wall: burn three towers in one night', 2, 3, 'rung', (r) => r.id === 'tower' && 1, 'night', 'note.towers'],
        ['gate', 'Not today', 'Harbour: draw a ring round the gate to stop the sea', 2, 1, 'rung', (r) => r.id === 'gate' && 1, 'top', 'mark.crab'],
        ['ships', 'Harbour master', 'Harbour: sink three ships in one night', 3, 3, 'rung', (r) => r.id === 'ship' && 1, 'night', 'note.ships'],
        ['lamps', 'Lights out', 'Hall: draw rings round five lamps in one night', 3, 5, 'rung', (r) => r.id === 'lamp' && 1, 'night', 'mark.moth'],
        ['tour', 'Grand tour', 'See five places in one endless night', 3, 5, 'travelled', () => (tonight.tour ? 1 : 2), 'night', 'mark.tortoise'],
        ['same', 'Same sky', "Win today's night", 3, 1, 'night', (d) => d.won && night.kind === 'today' && 1, 'top', 'mark.star'],
        ['shy', 'Shy', 'Fight for a minute without closing a ring', 1, 1, 'halfsecond', (f) => run > 60 && !f.rings && 1, 'top', 'note.shy', true],
      ],
    },
    {
      id: 'road',
      name: 'Road',
      goals: [
        ['pit', 'Red evening', 'Win a night in The Pit', 1, 1, 'night', won('pit'), 'top', 'place.river'],
        ['river', 'Green hills', 'Win a night at The Silver River', 1, 1, 'night', won('river'), 'top', 'place.town'],
        ['town', 'Lantern light', 'Win a night in The Paper Town', 2, 1, 'night', won('town'), 'top', 'place.wall'],
        ['wall', 'White silence', 'Win a night at The Wall in the Snow', 2, 1, 'night', won('wall'), 'top', 'place.harbour'],
        ['harbour', 'Blue sea', 'Win a night in The Harbour', 2, 1, 'night', won('harbour'), 'top', 'place.palace'],
        ['palace', 'The last firework', 'Win the night in The Hall of Pearls', 3, 1, 'night', won('palace'), 'top', 'place.endless'],
        ['nights3', 'Back again', 'Play three nights', 1, 3, 'night', (d) => (!d.left || d.time > 60) && 1, 'sum', 'place.today'],
        ['nights25', 'Regular guest', 'Play 25 nights', 2, 25, 'begin', () => 1, 'sum', 'vow.crowd'],
        ['endless10', 'Small hours', 'Break 10,000 in one endless night', 2, 10000, 'halfsecond', () => night.kind === 'endless' && kills, 'top', 'note.endless10'],
        ['endless', 'No morning', 'Break 30,000 in one endless night', 3, 30000, 'halfsecond', () => night.kind === 'endless' && kills, 'top', 'silk.night'],
        ['million', 'A million', 'Break 1,000,000 soldiers in all', 3, 1e6, 'night', () => broken(), 'sum', 'pigment.pearl'],
        ['oops', 'That was quick', 'Lose a night within 20 seconds', 1, 1, 'night', (d) => !d.won && !hero.alive && run < 20 && 1, 'top', 'mark.frog', true],
      ],
    },
  ];
  const all = [],
    byEvent = {},
    tonight = {};
  let fresh = [];
  for (const g of groups)
    g.goals = g.goals.map(([id, name, text, metal, need, ev, value, how, gives, secret]) => {
      const q = { id, name, text, metal, need, ev, value, how, gives, secret: !!secret, group: g.id };
      all.push(q);
      (byEvent[ev] ||= []).push(q);
      return q;
    });
  const has = (what) => !!save.get('got.' + what, 0),
    done = (id) => !!save.get('book.' + id + '.done', 0),
    at = (q) => (q.how === 'night' && state === 'play' ? tonight[q.id] || 0 : 0) || save.get('book.' + q.id + '.n', 0);
  // the friendly side door: who keeps trying a place may go on without having won there
  const TRY = 25000,
    NEXT = { pit: 'river', river: 'town', town: 'wall', wall: 'harbour', harbour: 'palace' };
  function check(ev, d) {
    const l = byEvent[ev];
    if (!l || state === 'title' || botOn || yardOn) return;
    for (const q of l) {
      if (done(q.id)) continue;
      const v = +q.value(d) || 0;
      if (!v) continue;
      let n = v;
      if (q.how === 'night') {
        n = tonight[q.id] = (tonight[q.id] || 0) + v;
        save.top('book.' + q.id + '.n', n);
      } else if (q.how === 'sum') n = save.add('book.' + q.id + '.n', v);
      else save.top('book.' + q.id + '.n', v);
      if (n >= q.need) reach(q);
    }
    if (ev === 'night') {
      const to = NEXT[night.id];
      if (to && !has('place.' + to) && save.get('sum.in.' + night.id, 0) + kills >= TRY) give('place.' + to);
    }
  }
  function give(what) {
    save.set('got.' + what, save.get('got.' + what, 0) + 1);
    const [kind, id] = what.split('.');
    if (kind === 'up' && typeof shut !== 'undefined') shut.delete(id);
  }
  function reach(q) {
    save.set('book.' + q.id + '.done', Date.now());
    give(q.gives);
    fresh.push(q);
    emit('goal', q);
  }
  for (const ev of Object.keys(byEvent)) if (ev !== 'night') on(ev, (d) => check(ev, d), 10);
  on('chosenight', () => {
    fresh = [];
    for (const k in tonight) delete tonight[k];
  });
  // what cannot be found yet is not offered in a night
  const lock = () => {
    if (typeof shut === 'undefined') return;
    for (const q of all) {
      const [kind, id] = q.gives.split('.');
      if (kind === 'up') has(q.gives) ? shut.delete(id) : shut.add(id);
    }
  };
  // a reward in words: [name, what it is]
  function tell(what) {
    const [kind, id] = what.split('.');
    if (kind === 'up') return [UP[id]?.name || id, 'a new upgrade'];
    if (kind === 'maker') return [(typeof makers !== 'undefined' && makers[id]?.name) || id, 'a new firework maker'];
    if (kind === 'place') return [placeName(id), 'a new place'];
    if (kind === 'pigment') return [{ gold: 'Gold', rose: 'Rose', indigo: 'Blue', malachite: 'Green', ink: 'Black', pearl: 'Pearl', all: 'All colours' }[id], 'a colour for your rings'];
    if (kind === 'vow') return [VOWS[id].name, nightWon() ? 'a challenge' : 'a challenge, after your first won night'];
    if (kind === 'mark') return [MARKS[id][0], 'a mark for your paintings'];
    if (kind === 'silk') return [{ gold: 'Gold frame', rose: 'Rose frame', indigo: 'Blue frame', jade: 'Green frame', night: 'Night frame' }[id], 'for your paintings'];
    if (kind === 'note') return ['A note from the master', 'good advice'];
    return [id, ''];
  }
  // goals that need a place: they are not proposed before one can go there
  const WHERE = { bridges: 'river', houses: 'town', snow: 'wall', towers: 'wall', gate: 'harbour', ships: 'harbour', lamps: 'palace', tour: 'endless', endless10: 'endless', endless: 'endless', same: 'today', serpent: 'river', lion: 'town', wheel: 'wall', wave: 'harbour', hand: 'palace', family: 'palace' };
  // a goal that was reached before its reward changed gives the new one as well (hearts and jade are counted, so not those)
  for (const q of all) if (done(q.id) && !has(q.gives) && !/^gift/.test(q.gives)) save.set('got.' + q.gives, 1);
  // and whoever has won a place may go on to the next one, whatever else is missing in the save
  for (const id in NEXT) if (save.get('best.' + id + '.won', 0) && !has('place.' + NEXT[id])) save.set('got.place.' + NEXT[id], 1);
  // the goals that are nearest, most reached first
  function next(count = 3) {
    return all
      .filter((q) => !done(q.id) && !q.secret && (q.group !== 'makers' || !/^as/.test(q.id) || q.id === 'asall' || has('maker.' + q.id.slice(2))))
      .filter((q) => (q.group !== 'road' || !NEXT[q.id] || q.id === 'pit' || has('place.' + q.id)) && (!WHERE[q.id] || has('place.' + WHERE[q.id])))
      .map((q) => [q, at(q) / q.need + (q.how === 'night' ? -0.15 : 0) + (q.need === 1 ? 0.18 : 0)])
      .sort((a, b) => b[1] - a[1])
      .slice(0, count)
      .map((x) => x[0]);
  }
  return {
    groups,
    all,
    check,
    has,
    done,
    at,
    tell,
    next,
    lock,
    fresh: () => fresh,
    TRY, // so many soldiers broken in a place open the next one, won or not
    NEXT,
    get found() {
      return all.reduce((n, q) => n + done(q.id), 0);
    },
  };
})();
// challenges (VOWS in the code) come with the first won night, three of them at once, the others with badges
const nightWon = () => PLACES.some((id) => save.get('best.' + id + '.won', 0) > 0),
  challengeOpen = (id) => nightWon() && (['heavy', 'brooms', 'short'].includes(id) || book.has('vow.' + id));
const PLACES = ['pit', 'river', 'town', 'wall', 'harbour', 'palace'];
const placeName = (id) =>
  places[id]?.name || { pit: 'The Pit', river: 'The Silver River', town: 'The Paper Town', wall: 'The Wall in the Snow', harbour: 'The Harbour', palace: 'The Hall of Pearls', endless: 'The Endless Night', today: "Today's night" }[id] || id;
// the second face of a won place, or nothing (FACES comes from the places, places/faces.js): { id, name, line }. A night there pays half as much again
const faceOf = (id) => (typeof FACES === 'undefined' ? null : FACES[id]) || null,
  FACE_WORTH = 0.5,
  nightName = (id, face) => (face && faceOf(id)?.name) || placeName(id);
book.lock();
// the colour the player has chosen for the rings
on('ring', (b) => {
  const p = opt('pigment');
  if (p && !b.pig && !b.soft) b.pig = p === 'all' ? ['vermilion', 'gold', 'rose', 'malachite', 'indigo'][facts.rings % 5] : p;
});
