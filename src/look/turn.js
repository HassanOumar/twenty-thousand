// ───────── the view in the fight, and the hero behind something large (camera() and draw() in look/draw.js use both).
// In the fight north is always up: a key and the mouse always mean the same direction, and nothing moves the view that a player could not explain to himself.
// What hides him does not turn it either: he is painted through it. Only scenes and pages look from the side; for them there is
//   turned(x, z)         a way in the picture (x to the right, z down) as a way on the ground, in turned.x and turned.z
//   inFrame(x, z)        the other way round, in inFrame.x and inFrame.z       upView(m)  the ground m metres above the middle of the picture
//   nearView(x, z, a, b) is this place within a metres to the side and b metres up or down from the middle of the picture?
//   turn.hid             0 to 1: something large stands before him
const turn = { hid: 0, behind: false, since: 0 };
function turned(x, z, yaw = cam.yaw) {
  const c = cos(yaw),
    s = sin(yaw);
  turned.x = x * c + z * s;
  turned.z = z * c - x * s;
}
function inFrame(x, z, yaw = cam.yaw) {
  const c = cos(yaw),
    s = sin(yaw);
  inFrame.x = x * c - z * s;
  inFrame.z = x * s + z * c;
}
function upView(m) {
  upView.x = cam.x - sin(cam.yaw) * m;
  upView.z = cam.z - cos(cam.yaw) * m;
}
function nearView(x, z, a, b) {
  inFrame(x - cam.x, z - cam.z);
  return abs(inFrame.x) < a && abs(inFrame.z) < b;
}

// ───── behind something large he is seen through it: a flat, red shape with a light and a dark edge, and faintly those who stand round him. What hides him stays whole.
// Is he hidden? The graphics chip knows it for whatever was painted, a giant, a roof or a rock: nine small spots on him ask whether they would be seen. The answers
// come a picture or two later. Who stands in the crowd is hidden to the hips at most, that does not count.
const pThrough = prog(
  forKinds(SKIN, [0, 11]) + `uniform vec2 uAside;void main(){vec3 n,p=skin(n);gl_Position=uVP*vec4(p,1);gl_Position.xy+=uAside*gl_Position.w;}`,
  `uniform vec4 uVeil;out vec4 o;void main(){o=vec4(uVeil.rgb*uVeil.a,uVeil.a);}`,
  { later: 3 },
);
const SPOTS = [0.5, 0.95, 1.35].flatMap((y) => [-0.24, 0, 0.24].map((x) => [x, y])), // on a figure of size 1
  THROUGH = { on: 0.55, off: 0.3, soft: 0.15, wait: 0.08, stay: 0.3, men: 3.2, mostMen: 40 }; // hidden from this share of the spots on, seen again below that one
// soft: seconds it comes and goes in; wait, stay: so long it must hold before he counts as hidden, as seen again (a flag that waves past him); men: metres round him
const asks = { asked: [], spare: [], share: 0 };
on('reset', () => Object.assign(turn, { hid: 0, behind: false, since: 0 }));
on('chipback', () => (asks.asked.length = 0)); // look/chip.js: what was asked of the old one is never answered
function askSpots(C, x, z, big) {
  while (asks.asked.length) {
    const q = asks.asked[0];
    if (!gl.getQueryParameter(q[q.length - 1], gl.QUERY_RESULT_AVAILABLE)) break;
    asks.share = q.filter((o) => !gl.getQueryParameter(o, gl.QUERY_RESULT)).length / q.length;
    asks.spare.push(...asks.asked.shift());
  }
  if (!pSpot.done() || asks.asked.length > 2) return;
  const v = cam.v,
    f = cam.f,
    list = [];
  gl.colorMask(false, false, false, false);
  for (const [a, b] of SPOTS) {
    const q = asks.spare.pop() || gl.createQuery(),
      at = [0, 1, 2].map((k) => [x, hero.y || 0, z][k] + (k === 1 ? b * big : 0) + v.x[k] * a * big - f[k] * 0.7); // a little before him: who leans on him hides nothing
    pSpot.use({ uVP: C.uVP, uAt: at, uX: v.x, uY: v.y, uR: 0.07 * big, uDet: 3, uK: 0 });
    gl.bindVertexArray(vNone);
    gl.beginQuery(gl.ANY_SAMPLES_PASSED, q);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.endQuery(gl.ANY_SAMPLES_PASSED);
    list.push(q);
  }
  asks.asked.push(list);
  gl.colorMask(true, true, true, true);
}
// after everything else and before the hero: how far he is hidden, then the men near him and the light edge round him. Blending is on, nothing writes depth
function paintThrough(C, x, z, dt) {
  const t = turn,
    big = iHero.d[9];
  if (state === 'play') pThrough.order(); // so that it is there when it is needed
  askSpots(C, x, z, big);
  const other = (!camLead && asks.share > (t.behind ? THROUGH.off : THROUGH.on)) !== t.behind; // a scene looks from low down, there the crowd hides him
  t.since = other ? t.since + dt : 0;
  if (t.since > (t.behind ? THROUGH.stay : THROUGH.wait)) ((t.behind = !t.behind), (t.since = 0));
  t.hid = clamp(t.hid + ((t.behind ? 1 : -1) * dt) / THROUGH.soft, 0, 1);
  if (!t.hid) return;
  const night = C.uNit,
    pale = [0, 1, 2].map((k) => lerp(C.uPap[k] * 1.05, [1.25, 1.05, 0.72][k], night)),
    A = iArmy.d;
  gl.colorMask(true, true, true, false); // the lines that the last pass draws stay those of the thing before him
  gl.enable(gl.CULL_FACE);
  gl.depthFunc(gl.GREATER); // only what is hidden
  pThrough.use({ ...C, uAside: [0, 0], uVeil: [...pale, lerp(0.4, 0.2, night) * t.hid] });
  let left = THROUGH.mostMen;
  for (let g = 0; g < 48 && left; g++)
    for (let k = groupAt[g], n = k + groupN[g]; k < n && left; k++) {
      const o = k * 16;
      if (abs(A[o] - x) > THROUGH.men || abs(A[o + 2] - z) > THROUGH.men || A[o + 1] > 0.5 || A[o + 11] > 1.5) continue; // above 1.5: a part of a giant
      (figures[(g / 3) | 0] || figures[0]).far.draw(1, k);
      left--;
    }
  gl.disable(gl.DEPTH_TEST);
  // a dark edge and in it a light one: one of the two stands out from any giant, by day and by night
  const w = max(2, H / 220);
  for (const [r, c] of [[2, [0.05, 0.03, 0.04]], [1.15, pale]])
    for (let k = 0; k < 8; k++) {
      pThrough.use({ uAside: [(cos((k * TAU) / 8) * 2 * r * w) / W, (sin((k * TAU) / 8) * 2 * r * w) / H], uVeil: [...c, t.hid] });
      heroLook().mesh.draw(iHero.n);
    }
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LESS);
  gl.disable(gl.CULL_FACE);
  gl.colorMask(true, true, true, true);
}
// over the hero, who has just been painted: his own colours sink into one bright red
function tintThrough(C) {
  if (!turn.hid) return;
  gl.enable(gl.BLEND);
  gl.colorMask(true, true, true, false);
  gl.depthRange(0, 0.02 * (1 - 2e-5)); // a breath before what was painted, each part once
  pThrough.use({ ...C, uAside: [0, 0], uVeil: [...[0, 1, 2].map((k) => lerp([0.86, 0.05, 0.04][k], [1.5, 0.16, 0.1][k], C.uNit)), 0.7 * turn.hid] });
  heroLook().mesh.draw(iHero.n);
  gl.colorMask(true, true, true, true);
  gl.disable(gl.BLEND);
}
