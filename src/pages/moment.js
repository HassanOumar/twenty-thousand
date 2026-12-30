// ───────── P keeps this moment: the picture as it is, without words, larger than on the screen, as a file.
const moment = (() => {
  let busy = false,
    note = null;
  const now = () => new Date().toLocaleString('sv-SE').slice(0, 16).replace(':', '.'); // like 2030-01-31 17.40
  function saveFile(blob, name) {
    const a = document.createElement('a'),
      u = URL.createObjectURL(blob);
    a.href = u;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 20000);
  }
  function tell(text) {
    note?.remove();
    const e = (note = document.createElement('div'));
    e.className = 'moment';
    e.innerHTML = paper.word(text, clamp(innerHeight * 0.03, 20, 40), { seed: 4 });
    document.body.append(e);
    paper.under(e, { seed: 8 });
    paper.wordsIn(e);
    setTimeout(() => e.classList.add('go'), 1300);
    setTimeout(() => e.remove(), 1900);
  }
  function take(name = `twenty-thousand ${placeName(place.id).toLowerCase()} ${now()}.jpg`) {
    if (busy || pages.covers) return;
    busy = true;
    const was = scale;
    scale = 1.34; // about 2570 × 1440
    draw(0, 1);
    signed.below(cv).toBlob(
      (b) => {
        busy = false;
        if (!b) return;
        saveFile(b, name);
        tell('Picture saved');
      },
      'image/jpeg',
      0.94,
    );
    scale = was;
    draw(0, 1);
    last = performance.now(); // the world did not wait for this
    snd.play('wood', { v: 0.4, r: 1 });
  }
  addEventListener(
    'keydown',
    (e) => {
      if (e.code !== 'KeyP' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || keyWish || pages.covers) return;
      if (Object.keys(KEYS).some((a) => hands.keysOf(a).includes('KeyP'))) return; // the player uses P for something else
      e.stopImmediatePropagation();
      take();
    },
    true,
  );
  return { take, saveFile };
})();
