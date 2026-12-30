// ───────── nobody is told how to play. One sees, tries and finds out; only whoever gets the same thing wrong again and again is helped, with a few words.
//   stuck.missed(id)    it went wrong once more. Longer than `LASTS` seconds without it: he has found out, and it is counted from the beginning again
//   stuck.managed(id)   he has done it right
//   stuck.wants(id)     as often as NEED says, one after the other: now a few words help (TIP, pages/few-words.js; ENDS for a blow, pages/end.js)
//   stuck.told(id)      they were shown: from the beginning again, and at most three times in a life
const stuck = (() => {
  const LASTS = 75,
    TIMES = 3,
    // everything else: twice in a row
    NEED = { flag: 3, heart: 1, shrine: 1, shield: 5, sweeper: 3, through: 4, spot: 2, bounce: 3 },
    n = {},
    at = {}; // in seconds of play, over all nights
  let clock = 0;
  on('step', (dt) => state === 'play' && (clock += dt));
  const it = {
    missed(id) {
      if (yardOn || botOn || state !== 'play') return;
      if (clock - (at[id] ?? -999) < 0.6) return; // one blow
      n[id] = clock - (at[id] ?? -999) < LASTS ? (n[id] || 0) + 1 : 1;
      at[id] = clock;
    },
    managed: (id) => (n[id] = 0),
    wants: (id) => (n[id] || 0) >= (NEED[id] || 2) && save.get('told.' + id, 0) < TIMES && !opt('nomeet'),
    told(id) {
      n[id] = 0;
      save.add('told.' + id);
    },
    // it stood there too short to be read
    again: (id) => ((n[id] = NEED[id] || 2), save.set('told.' + id, max(0, save.get('told.' + id, 0) - 1))),
  };
  // what goes wrong, and what shows that he knows. A blow that hits him is counted in wound() (pages/end.js)
  on('flagfull', () => it.missed('flag'));
  on('ringblast', (b) => b.whole > 0 && it.managed('flag'));
  on('dud', () => it.missed('dud'));
  on('ringblast', (b) => b.kills > 20 && it.managed('dud'));
  on('bounce', () => it.missed('bounce'));
  on('lineout', (e) => (e.how === 'burst' ? it.missed('linefire') : it.managed('linefire')));
  on('struck', (s) => (s.shield ?? -1) >= 0 && it.missed('shield'));
  let sweptAt = -99;
  on('swept', () => clock - sweptAt > 5 && ((sweptAt = clock), it.missed('sweeper')));
  let hit = false; // his heart, since it opened
  on('heart', (e) => {
    if (e.at === 'opens') hit = false;
    if (e.at === 'struck') (hit = true), it.managed('heart');
    if (e.at === 'closes' && !hit) it.missed('heart');
  });
  on('hat', (h) => (h.at === 'taken' || (h.at === 'back' && h.how === 'time') ? it.missed('hat') : h.at === 'back' && it.managed('hat')));
  on('through', () => it.managed('through'));
  on('heavy', (e) => e.d >= HAT.least && !LIGHT.includes(String(e.by)) && it.missed('through'));
  // a shrine is gone, he had little health and did not use it
  let shrine = null;
  on('goaldone', (q) => q === shrine && ((shrine = null), it.managed('shrine')));
  on('step', () => {
    if (state !== 'play' || tick % 20) return;
    const q = goals.find((q) => q.kind === 'shrine' && !q.done);
    if (shrine && shrine !== q && !shrine.done && hero.hp < hero.max * 0.6) it.missed('shrine');
    shrine = q || null;
  });
  on('reset', () => (shrine = null));
  return it;
})();
