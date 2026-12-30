// ───────── a great moment of a place: the camera leaves the hero, shows the whole place and comes home (hall, wall and harbour use it)
// where the camera stands when nothing special happens (as in camera(), look/draw.js)
function homeView() {
  const D = 32 + min(1, level / 20) * 16,
    mx = max(10, HALF + 7 - 0.5 * D),
    mz = max(8, HALF + 8 - 0.42 * D);
  return { x: clamp(hero.x, -mx, mx), y: 0, z: clamp(hero.z - D * 0.035, -mz, mz), D, p: 0.98 - giantTilt - camTip, yaw: 0 };
}
// The marked ground of a flood (omen with `flood`) gives way before it: front(x) is where it has come to.
function floodEdge(marks, front) {
  for (const o of marks || []) {
    const z = clamp(front(o.x) + 1, o.z, o.z + o.len - 1);
    o.len -= z - o.z;
    o.z = z;
  }
}
// While something great comes over the field (the snow, the wave) the camera of the battle looks flatter, slowly, so that one sees it come:
// tipTo(how much) in every step as long as it lasts, 0.3 is a lot.
let camTip = 0,
  tipWish = 0;
const tipTo = (v) => (tipWish = max(tipWish, opt('calm') ? 0 : v));
on('step', (dt) => {
  camTip += (tipWish - camTip) * (1 - exp(-1.7 * dt));
  if (camTip < 0.001) camTip = 0;
  tipWish = 0;
});
onArrive(() => (camTip = tipWish = 0));
// lookout([[second, { x, y, z, D, p, yaw }], …], seconds until it is home again, clock): clock() tells the second, null ends it at once.
// A view is a function if it follows something. What a view leaves out stays as in the one before.
let lookouting = null;
function lookout(keys, end, clock) {
  const from = { x: cam.x, y: cam.y || 0, z: cam.z, D: cam.D, p: cam.p, yaw: cam.yaw };
  const lead = (cam) => {
    const T = clock();
    if (T === null || T >= end) return lookoutEnds();
    let a = from,
      ta = 0,
      b = homeView(),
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
