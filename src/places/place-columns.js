// ───────── what the places remember of every soldier (they are made here because columns can only be made after engine/state.js)
const hbIn = col(new Uint16Array(MAXA)), // the harbour: his place in the sand (number + 1) while he sleeps there
  hbWetT = col(new Float32Array(MAXA)); // the harbour: seconds in deep water
const plTill = col(new Float32Array(MAXA)); // the palace: until when he looks at the light of a pearl
