// ───────── the workshop: every night pays, won or lost, and what it pays makes the next one easier (docs/DESIGN.md, "The workshop")
//   shop.dust                 the gunpowder one has
//   shop.of(shelf)            0 to 5; shelf = 'ring' | 'weapon' | 'me'
//   shop.steps(shelf)         five of { text, was, now, price }
//   shop.price(shelf)         of the next step, null when all five are there
//   shop.buy(shelf), shop.giveBack(shelf)    true if done; giving back pays the full price
//   shop.earned               what the last night paid: { sum, parts: [[name, number], …] }
//   shop.door()               the next closed place and what is missing: { id, left } or null
const shop = (() => {
  // a night that is lost early pays about 6,000, one that is lost at the last giant 35,000, a won one 60,000: the third jar of a shelf is one or two won nights, the last one four
  const PRICE = [15000, 30000, 60000, 150000, 280000],
    // the first night that ends buys two first steps; each of the next three buys one: what is missing is a gift. HELP: the most that such a night gives
    FIRST = 2 * PRICE[0],
    EARLY = 4,
    HELP = 15000,
    GIANT = 2000,
    // The first step of every shelf is the largest: it must be felt in the very next night.
    // [sentence, number before, number after, what it adds: metres of line, metres of blast, strength of weapons, step of the first weapon, health, dashes, falls forgiven]
    SHELF = {
      ring: [
        ['Your line gets much longer.', '64 m', '84 m', { line: 20 }],
        ['Your ring explodes wider.', '+0 m', '+0.7 m', { wide: 0.7 }],
        ['Your line gets longer.', '84 m', '92 m', { line: 8 }],
        ['Your ring explodes wider.', '+0.7 m', '+1.4 m', { wide: 0.7 }],
        ['Your line gets longer.', '92 m', '100 m', { line: 8 }],
      ],
      weapon: [
        ['Your first weapon starts at level 2.', 'level 1', 'level 2', { first: 1 }],
        ['Your brush and your weapons hit harder.', '100%', '115%', { hit: 0.15 }],
        ['Your brush reaches further.', '3.2 m', '3.7 m', { reach: 0.15 }],
        ['Your brush and your weapons hit harder.', '115%', '132%', { hit: 0.17 }],
        ['Your brush and your weapons hit harder.', '132%', '150%', { hit: 0.18 }],
      ],
      me: [
        ['When you fall, you get up again. Once a night.', 'never', 'once', { again: 1 }],
        ['You have more health.', '100', '125', { health: 25 }],
        ['You start with one more dash.', '1 dash', '2 dashes', { dash: 1 }],
        ['You have more health.', '125', '145', { health: 20 }],
        ['You have more health.', '145', '165', { health: 20 }],
      ],
    };
  const of = (shelf) => clamp(save.get('shop.' + shelf, 0) | 0, 0, 5);
  // everything bought so far, added up once and kept until something changes
  let sum = null;
  function adds(what) {
    if (!sum) {
      sum = {};
      for (const shelf in SHELF) for (const [, , , o] of SHELF[shelf].slice(0, of(shelf))) for (const k in o) sum[k] = (sum[k] || 0) + o[k];
    }
    return sum[what] || 0;
  }
  function change(shelf, d, dust) {
    save.set('shop.' + shelf, of(shelf) + d);
    save.set('shop.dust', me.dust + dust);
    sum = null;
    emit('shop', { shelf, step: of(shelf) });
    return true;
  }
  // the brushes (weapons/brushes.js): bought once, changed for nothing
  const brushes = {
    list: ['round', 'broom', 'reed', 'torch'],
    own: (id) => id === 'round' || !!save.get('shop.brush.' + id, false),
    get hand() {
      const id = save.get('shop.hand', 'round');
      return brushes.own(id) ? id : 'round';
    },
    // into his hand; buys it first when it is not his yet. false: too little gunpowder
    take(id) {
      if (!brushes.own(id)) {
        if (me.dust < BRUSHES[id].price) return false;
        save.set('shop.dust', me.dust - BRUSHES[id].price);
        save.set('shop.brush.' + id, true);
      }
      save.set('shop.hand', id);
      emit('shop', { brush: id });
      return true;
    },
  };
  const me = {
    brushes,
    get dust() {
      return save.get('shop.dust', 0);
    },
    of,
    adds,
    steps: (shelf) => SHELF[shelf].map(([text, was, now], k) => ({ text, was, now, price: PRICE[k] })),
    price: (shelf) => PRICE[of(shelf)] ?? null,
    buy(shelf) {
      const p = me.price(shelf);
      return p !== null && me.dust >= p && change(shelf, 1, -p);
    },
    giveBack: (shelf) => of(shelf) > 0 && change(shelf, -1, PRICE[of(shelf) - 1]),
    earned: null,
    // the cheapest jar he cannot buy yet: { left, k: how far, 0 to 1, text }
    next() {
      const l = Object.keys(SHELF).filter((k) => me.price(k) !== null).sort((a, b) => me.price(a) - me.price(b)), // prettier-ignore
        p = l.length ? me.price(l[0]) : 0;
      return l.length ? { left: max(0, p - me.dust), k: min(1, me.dust / p), text: SHELF[l[0]][of(l[0])][0] } : null;
    },
    door() {
      const from = Object.keys(book.NEXT).find((id) => !book.has('place.' + book.NEXT[id]));
      return from ? { id: book.NEXT[from], left: max(0, book.TRY - save.get('sum.in.' + from, 0)) } : null;
    },
  };
  // the hearts, draws and jade that badges used to give are gunpowder now; each is worth a first step, once
  function swap() {
    let n = 0;
    for (const k of ['health', 'draw', 'start']) {
      n += save.get('got.gift.' + k, 0);
      save.set('got.gift.' + k, undefined);
    }
    if (n) save.set('shop.dust', me.dust + PRICE[0] * n);
  }
  swap();
  // nights that were played before there was a workshop are paid once
  if (!save.get('shop.past', 0)) {
    save.set('shop.past', 1);
    const past = min(30000, save.get('sum.kills', 0));
    if (past) save.set('shop.dust', me.dust + past);
  }
  on('chosenight', swap);
  on(
    'reset',
    () => {
      me.earned = null;
      sum = null;
    },
    -90,
  );
  // a new player's first nights always buy something. Only nights that were played to their end count, not those he left
  function gift(pay) {
    const n = save.get('shop.early', 0),
      has = me.dust + pay.sum;
    if (n >= EARLY || (hero.alive && winT < 0) || save.get('sum.nights', 0) > EARLY * 3) return;
    save.set('shop.early', n + 1);
    const cheapest = min(...Object.keys(SHELF).map((k) => me.price(k) ?? Infinity)),
      more = n ? min(HELP, cheapest - has) : max(FIRST - has, winT >= 0 ? FIRST / 2 : 0); // won at the first go: more than for a lost one
    if (!(more > 0)) return;
    pay.sum += more;
    pay.parts.push([n ? 'Gift for a new master' : 'Gift for your first night', more]);
  }
  // what this night pays, up to now. Whatever the ring and its powers broke counts half as much again
  me.pays = () => {
    let rings = 0;
    for (const k in tally) if (k === 'ring' || UP[k]?.kind === 'ring') rings += tally[k];
    const parts = [
        ['Soldiers', kills],
        ['Extra for rings', Math.round(min(kills, rings) / 2)],
        ['Giants', facts.giants * GIANT],
      ],
      more = vowWorth() - 1;
    const plain = parts.reduce((a, p) => a + p[1], 0);
    if (night.face) parts.push([`${nightName(night.id, night.face)}, ${FACE_WORTH * 100}% more`, Math.round(plain * FACE_WORTH)]);
    if (more > 0) parts.push([`Challenges, ${Math.round(more * 100)}% more`, Math.round(more * plain)]);
    return { sum: parts.reduce((a, p) => a + p[1], 0), parts: parts.filter((p) => p[1] > 0) };
  };
  on(
    'end',
    () => {
      if (me.earned) return;
      me.earned = me.pays();
      if (botOn) return;
      gift(me.earned);
      save.set('shop.dust', me.dust + me.earned.sum);
    },
    -20,
  );
  return me;
})();
