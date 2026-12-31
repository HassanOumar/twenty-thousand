// ───────── a great moment of a place: the camera leaves the hero, shows the whole place and comes home (hall, wall and harbour use it)
// The marked ground of a flood (omen with `flood`) gives way before it: front(x) is where it has come to.
function floodEdge(marks, front) {
  for (const o of marks || []) {
    const z = clamp(front(o.x) + 1, o.z, o.z + o.len - 1);
    o.len -= z - o.z;
    o.z = z;
  }
}
// While something great comes over the field (the snow, the wave) the camera of the battle looks flatter, slowly, so that one sees it come:
// tipTo(how much) in every step as long as it lasts, 0.26 is the most (VIEW in look/draw.js).
let camTip = 0,
  tipWish = 0;
const tipTo = (v) => (tipWish = max(tipWish, opt('calm') ? 0 : v));
on('step', (dt) => {
  camTip += (tipWish - camTip) * (1 - exp(-0.9 * dt));
  if (camTip < 0.001) camTip = 0;
  tipWish = 0;
});
onArrive(() => (camTip = tipWish = 0));
// lookout([[second, { x, y, z, D, p }], …], seconds until it is home again, clock): clock() tells the second, null ends it at once.
// A view is a function if it follows something. What a view leaves out stays as in the one before. It never turns round: he may be running meanwhile, and north stays up.
let lookouting = null;
function lookout(keys, end, clock) {
  const from = { x: cam.x, y: cam.y || 0, z: cam.z, D: cam.D, p: cam.p };
  const lead = (cam) => {
    const T = clock();
    if (T === null || T >= end) return lookoutEnds();
    let a = from,
      ta = 0,
      b = { ...restView(), y: 0 }, // look/draw.js
      tb = end;
    for (const [t, v] of keys) {
      const w = { ...a, ...(typeof v === 'function' ? v() : v) };
      if (t > T) {
        b = w;
        tb = t;
        break;
      }
      a = w;
      ta = t;
    }
    const q = clamp((T - ta) / max(0.01, tb - ta), 0, 1),
      k = q * q * (3 - 2 * q);
    for (const n in from) cam[n] = lerp(a[n], b[n], k);
  };
  camLead = lookouting = lead;
}
function lookoutEnds() {
  if (lookouting && camLead === lookouting) camLead = null;
  lookouting = null;
  cam.y = cam.wide = 0;
}
onArrive(() => lookouting && lookoutEnds());
// how tall he is who sits on the throne of the hall while it shows itself (places/palace-show.js); 0: nobody. look/draw.js draws him
const THRONE = [0, 1.5, -118]; // where
let throneShadow = 0;
onArrive(() => (throneShadow = 0));
// ───── the whole army at once (soldiers/figure-paint.js): the heads of all who sleep turn to a point, eyes glimmer, all jump up and stamp, gold on helmets
const crowdLook = {
  eyes: new Float32Array(4), // x, z of what they look at; how high they are lifted (m); 0 to 1 the heads turn, 1 to 2 the eyes glimmer
  gild: new Float32Array(4), // colour of the helmets where light falls on them, and how much of it
};
onArrive(() => (crowdLook.eyes.fill(0), crowdLook.gild.fill(0)));
on('uniforms', (C) => {
  C.uEyes = crowdLook.eyes;
  C.uGild = crowdLook.gild;
});
