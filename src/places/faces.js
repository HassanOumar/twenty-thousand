// ───────── the second face of a place: once it is won, it can be played again with other rules (the map shows a second seal under its name).
//   FACES[place] = { id, name, line, style, … }   an entry stands here only when the face works. The files places/face-*.js make them, the map (pages/map.js) reads them
//   night.face     '' or the id, chosen on the map and set before begin()      faceOn     the entry that is played now, or null
//   nights['pit-rain'] is its night (night/director.js); without one it has the night of the place. `rule` in it is called in every step
//   ready()        optional: starts the programs that only the face needs. They are built while the player looks at the map, not when the night begins
//   style          what differs from the style of the place. The plain place never changes: its style is put back
const FACES = {};
let faceOn = null;
const faceTonight = (id) => (FACES[id] && night.kind === 'night' && night.face === FACES[id].id ? { place: id, ...FACES[id] } : null);
function wearFace(f) {
  const was = faceOn;
  if (was?.id === f?.id && was?.place === f?.place) return;
  if (was) places[was.place].style = was.plain;
  if (f) {
    f.plain = places[f.place].style;
    if (f.style) places[f.place].style = { ...f.plain, ...f.style };
  }
  faceOn = f;
  if (place && typeof setStyle === 'function' && (place.id === f?.place || place.id === was?.place)) setStyle(place.style);
}
on('chosenight', () => wearFace(faceTonight(night.id)), -50);
on('reset', (title) => title && wearFace(null), -50);
on('page', (name) => {
  if (name !== 'map' || !hasScreen) return;
  let wait = 900;
  for (const id in FACES) {
    const f = FACES[id];
    if (f.warm || !places[id] || !(save.get('best.' + id + '.won', 0) > 0)) continue;
    f.warm = true;
    setTimeout(
      () =>
        safely(() => {
          const s = { ...places[id].style, ...f.style };
          worldProg({ ...techniques.ink, ...techniques[s.use], ...s });
          f.ready?.();
        }),
      (wait += 500),
    );
  }
});
