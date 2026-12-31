// ───────── a night that breaks off (the tab dies, the browser is closed, the power goes) is not lost: what it has earned is paid the next time the game opens.
// While somebody plays, the state of the night is written down every four seconds, beside the save and not in it, so that two open copies do not disturb each other.
const brokenOff = (() => {
  const KEY = 'twenty-thousand-night',
    WAIT = 6000; // longer than the pause between two notes: a note that has not changed by then belongs to a night that nobody plays any more
  const read = () => safe(() => JSON.parse(localStorage.getItem(KEY))) || null,
    forget = () => safe(() => localStorage.removeItem(KEY));
  let ready = false, // not before the old note was looked at
    n = 0;
  on('halfsecond', () => {
    if (!hasScreen || !ready || botOn || yardOn || state !== 'play' || ++n % 8) return;
    const id = night.kind === 'night' ? night.id : night.kind,
      note = { at: Date.now(), id, place: night.id, kills, rings: facts.rings, ring: facts.ring?.kills || 0, powder: shop.pays().sum };
    safe(() => localStorage.setItem(KEY, JSON.stringify(note)));
  });
  on('end', forget);
  on('reset', () => ready && forget());

  function pay(o) {
    const whole = (v) => (v > 0 && v < 1e7 ? Math.round(v) : 0),
      powder = whole(o.powder);
    forget();
    if (!powder || !/^[a-z]{2,12}$/.test(o.id) || !/^[a-z]{2,12}$/.test(o.place)) return;
    save.set('shop.dust', shop.dust + powder);
    save.top(`best.${o.id}.kills`, whole(o.kills));
    save.top(`best.${o.id}.ring`, whole(o.ring));
    save.add('sum.kills', whole(o.kills));
    save.add('sum.in.' + o.place, whole(o.kills));
    save.add('sum.rings', whole(o.rings));
    if (pages.at === 'shop') pages.open('shop'); // its number is on the page
    tell(powder);
  }
  // over a page it lies at the upper edge: at the lower one are the buttons
  on('page', () => $('.moment.broken')?.classList.toggle('high', !!pages.at));
  function tell(powder) {
    const e = document.createElement('div');
    e.className = 'moment broken';
    e.classList.toggle('high', !!pages.at);
    e.innerHTML = `<p>Your last night ended too soon. You keep the ${fmt(powder)} gunpowder you earned.</p>`;
    document.body.append(e);
    paper.under(e, { seed: 11 });
    setTimeout(() => e.classList.add('go'), 7000);
    setTimeout(() => e.remove(), 7700);
  }
  if (hasScreen) {
    const old = read();
    if (!old) ready = true;
    else
      setTimeout(function look() {
        if (yardOn) return void setTimeout(look, 1000); // what is paid there would not be kept
        const o = read();
        if (o && o.at === old.at) safely(pay, o);
        ready = true;
      }, WAIT);
  }
  return { read };
})();
