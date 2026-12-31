// ───────── one picture
let nightK = 0;
const cam = { x: 0, y: 0, z: 0, D: 86, p: 0.6, yaw: 0, ux: 0, uz: 0, k: 1 };
let VP,
  eye,
  visible = 0,
  drawT = 0,
  zoom = 1;
let wishD = 0,
  wishN = 0;
// ask for a view from further away; ask again in every step as long as it is needed
const camWish = (d) => (wishN = max(wishN, d));
on('step', () => {
  wishD = wishN;
  wishN = 0;
});
// Two doors for scenes that are not the battle (95 to 98): `curtain(dt, al)` paints the whole picture itself and returns true;
// `camLead(cam, dt)` may change where the camera is going to look from (cam.y lifts the point it looks at).
let curtain = null,
  camLead = null;
// The middle of the picture stays away from the edge of the place, for a view from D metres away. The answer is in stayInside.x and .z
function stayInside(tx, tz, D = cam.D) {
  const mx = max(10, HALF + 7 - 0.5 * D),
    mz = max(8, HALF + 8 - 0.42 * D);
  stayInside.x = clamp(tx, -mx, mx);
  stayInside.z = clamp(tz, -mz, mz);
}
// How steeply one looks down in the fight (radians; 1.57 is straight down). Whatever asks for a flatter view, together it is never more than `flat`.
// side: a scene may leave the view turned by so much, and it glides home; from more than that it is there at once, the world is never seen whirling round.
// turn, away, near: the most in a second, how far it tips and how much of its distance it goes away or comes near.
const VIEW = { steep: 0.98, flat: 0.26, won: 0.22, side: 0.6, turn: 0.4, away: 0.6, near: 1.2 };
const viewTilt = () => (opt('calm') ? 0 : min(VIEW.flat, giantTilt + camTip + TRIUMPH.tip * triumph.lift)); // a giant near by, a wave or the snow, a giant has fallen (giants/triumph.js)
// What the fight asks for now, from nothing but how things stand: this is where the camera rests. A scene that is over comes back to it too (places/lookout.js)
function restView(hx = hero.x, hz = hero.z) {
  // the night is won: up, calmly, until the whole battle lies below as what it left on the ground (soldiers/remains.js)
  const q = min(1, winT / 3.6),
    over = winT >= 0 && !lastNight() ? q * q * (3 - 2 * q) : 0,
    boss = events.boss && winT < 0,
    free = opt('calm') ? 0 : 1, // a calm camera only goes along with him, and far enough away for a giant: no ring and no sight moves it
    D = max(32 + min(1, level / 20) * 16 + (boss ? 14 : 0) + (winT >= 0 ? 26 + 34 * over : 0) + lift * 16 * free, wishD) * zoom * phone.far;
  stayInside(hx + cam.ux, hz + cam.uz - D * 0.035, D);
  // towards a giant (giants/bodies.js), or towards what he shall see (places/scenery-statue.js), which goes before
  const k = 1 - alsoSee.k * free;
  return { x: stayInside.x + giantLean.x * k + alsoSee.x * free, z: stayInside.z + giantLean.z * k + alsoSee.z * free, D, p: VIEW.steep - viewTilt() + VIEW.won * over, yaw: 0 };
}
// where the picture of the title looks: the hero stands at the right of the name, on a phone held upright below it
const beside = () => (phone.up ? [0, -15] : [-15, 0]);
// `rest` glides to where the camera shall be, and `cam` is what one sees. `shown` is what camera() itself wrote into `cam` last: only when a scene, a page or the
// beginning of a night has written something else does `rest` begin from there.
const rest = { x: 0, z: 0, D: 86, p: 0.6, yaw: 0 },
  shown = { ...rest };
on('reset', () => state === 'play' && Object.assign(cam, { y: 0, p: VIEW.steep, yaw: 0 })); // a night never begins with the view of what was before it
function camera(dt, al) {
  const h = hero,
    title = state === 'title',
    [bx, bz] = beside(),
    k3 = 1 - exp(-dt * 2.6);
  for (const n in rest) if (cam[n] !== shown[n]) rest[n] = cam[n];
  rest.yaw = ((((rest.yaw + PI) % TAU) + TAU) % TAU) - PI; // the short way home, however often a page has turned it round
  if (!title && !camLead) rest.yaw = clamp(rest.yaw, -VIEW.side, VIEW.side);
  rest.p = clamp(rest.p, 0.1, 1.35);
  cam.ux += ((title ? bx : h.vx * 0.28) - cam.ux) * k3;
  cam.uz += ((title ? bz : h.vz * 0.24) - cam.uz) * k3;
  const hx = lerp(h.px, h.x, al),
    hz = lerp(h.pz, h.z, al),
    to = title ? { x: hx + cam.ux, z: hz + cam.uz, D: 44 * phone.far, p: 0.72, yaw: 0.35 * sin(drawT * 0.09) + 0.12 } : restView(hx, hz),
    k = 1 - exp(-dt * (title ? 1.4 : lift > 0.05 ? 5 : 1.9)),
    k2 = 1 - exp(-dt * (title ? 1.5 : 7)),
    most = VIEW.turn * dt;
  rest.x += (to.x - rest.x) * k2;
  rest.z += (to.z - rest.z) * k2;
  // after a ring it goes up at once (time runs slower then), otherwise never in a rush
  rest.D += clamp((to.D - rest.D) * k, -VIEW.near * rest.D * dt, (lift > 0.05 ? 3 : VIEW.away) * rest.D * dt);
  rest.p += clamp((to.p - rest.p) * k, -most, most);
  rest.yaw += (to.yaw - rest.yaw) * min(1, k * 1.3);
  Object.assign(cam, rest);
  Object.assign(shown, rest);
  if (camLead) camLead(cam, dt);
  const s = min(shake, 1) ** 2 * 0.16 * (cam.D / 60), // calm: the player must always see what happens
    q = drawT * 17;
  const X = cam.x + s * sin(q * 1.3) * cos(q * 0.7),
    Z = cam.z + s * sin(q * 1.7 + 2),
    Y = 0.8 + (cam.y || 0) + TRIUMPH.up * triumph.lift + s * 0.6 * sin(q * 1.1 + 5);
  const c = cos(cam.p),
    e = sin(cam.p),
    far = cam.D * leanIn(dt); // weapons/weight.js
  eye = [X + far * c * sin(cam.yaw), Y + far * e, Z + far * c * cos(cam.yaw)];
  const v = look(eye, [X, Y, Z], [0, 1, 0]);
  cam.v = v;
  cam.f = norm([X - eye[0], Y - eye[1], Z - eye[2]]);
  VP = mul(persp(0.62, W / H, cam.D * 0.2, max(cam.D * 3.4, cam.p < 0.9 ? 340 : 0)), v); // who looks from low down sees the rock behind the place (places/cave.js)
  // where the mouse points on the ground
  const f = Math.tan(0.31),
    mxn = (((mouse.x / innerWidth) * 2 - 1) * f * W) / H,
    myn = (1 - (mouse.y / innerHeight) * 2) * f,
    fw = norm([X - eye[0], Y - eye[1], Z - eye[2]]),
    dx = [0, 1, 2].map((i) => fw[i] + v.x[i] * mxn + v.y[i] * myn);
  if (dx[1] < -0.01) {
    const t = -eye[1] / dx[1];
    mouse.gx = eye[0] + dx[0] * t;
    mouse.gz = eye[2] + dx[2] * t;
  }
}
// ───────── the army for this picture: `see` (tools/army.c, or soldiers/slow.js) writes who is in it and what everybody is doing, sorted into groups:
// kind × 3, + 0 near, + 1 far, + 2 tiny (soldiers/tiny.js). The nearest come first, and in each group too.
const groupN = inMemory(Int32Array, 'groupN', 48),
  groupAt = inMemory(Int32Array, 'groupAt', 48),
  vp = inMemory(Float32Array, 'vp', 16),
  sizes = inMemory(Float32Array, 'sizes', 32),
  shapeOf = inMemory(Uint8Array, 'shapeOf', 32),
  lamps = inMemory(Int32Array, 'lamps', 256), // the lantern bearers in the picture, [255] = how many
  parts = inMemory(Int32Array, 'parts', 32768); // the soldiers of giants: [0] = how many, then from [2] on their place in the picture and in the army
const low = col(F('low')), // 1 = thrown on his back, falls to 0 while he gets up
  pace = col(F('pace')); // how much his legs move, smoothed
// How high a man stands in the picture, in points, when he changes to the next simpler shape; and how many soldiers may have the better ones (round the hero
// the best), whatever their size: a graphics chip in a laptop draws about 2.5 million triangles in 10 ms, and a near one has 800 of them.
const detail = { far: 50, tiny: 24, nearMen: 120, farMen: 1800 };
function musterArmy(back, dt) {
  const A = iArmy.d,
    tall = (1.7 * H) / (2 * Math.tan(0.31)),
    title = state === 'title' && !pages.at; // ten thousand of them, all small: half the cost of the whole picture, and nobody sees it
  vp.set(VP);
  for (let t = 0; t < KIND.length; t++) {
    const f = figures[t];
    sizes[t] = KIND[t].size;
    shapeOf[t] = (f ? t : 0) + ((f || figures[0]).tiny ? 16 : 0);
  }
  const n = (army ? army.see : slowSee)(nA, back, dt, cam.D * 3.4, tall / detail.far, title ? 80 : detail.nearMen, tall / detail.tiny, title ? 300 : detail.farMen);
  for (let k = 0; k < lamps[255]; k++) {
    const o = lamps[k] * 16,
      f = A[o + 11] * (1.9 + 0.35 * sin(clk * 9 + (A[o + 10] % 1) * 50));
    light(A[o], A[o + 2], 6.2, 2.2, f * 1.25, f * 0.46, f * 0.1, 0.55);
  }
  for (let k = 1; k <= parts[0]; k++) A[parts[k * 2] * 16 + 11] = bodyInk(parts[k * 2 + 1]);
  visible = iArmy.n = n;
  iArmy.send();
  return n;
}
const ALL_GROUPS = Array.from({ length: 48 }, (_, g) => g),
  SPEARMEN = [0, 1, 2],
  CAPTAIN = [33, 34, 35], // kind 11
  OTHERS = ALL_GROUPS.filter((g) => !SPEARMEN.includes(g) && !CAPTAIN.includes(g)),
  NEAR_ONES = OTHERS.filter((g) => g % 3 === 0),
  FAR_ONES = OTHERS.filter((g) => g % 3);
// Draws all groups with the values C. `shade`: only their shadows, everybody one step simpler. Spearmen, the first three groups, have programs of their own.
function drawArmy(C, shade) {
  const group = (g, k) => {
    const f = figures[(g / 3) | 0];
    if (groupN[g]) (k > 1 ? f.tiny || f.far : k ? f.far : f.near).draw(groupN[g], groupAt[g]);
  };
  const paint = (program, l, step = 0) => {
    if (!l.some((g) => groupN[g])) return;
    program.use(C);
    for (const g of l) group(g, (g % 3) + step);
  };
  if (shade) {
    paint(pSpearS, SPEARMEN, 1);
    paint(pCrowdS, OTHERS, 1);
    paint(pActS, CAPTAIN, 1);
    return;
  }
  // the full paint only for those with all details: the triangles of the others are so small that one colour per corner looks the same at half the cost
  paint(pSpear, [0]);
  paint(pSpearFar, [1, 2]);
  paint(pCrowd, NEAR_ONES);
  paint(pCorner, FAR_ONES);
  paint(pAct, CAPTAIN); // only this one has his armour and his blows
}
// At the title a third of the picture lies under the paper with the name (pages/title.js): that part is not painted. Returns how much of the width.
// Not while the paper is still fading in, not on a phone (there it lies above), not at the river, whose mirror image is painted in between
let underPaper = 0; // since when the paper lies there
function hiddenLeft() {
  if (state !== 'title' || pages.at || stage.on || phone.up || place.id === 'river' || $('#title').classList.contains('hide')) return (underPaper = 0);
  underPaper ||= performance.now();
  return performance.now() - underPaper < 1500 ? 0 : (min(innerWidth * 0.46, innerHeight * 1.05) * 0.72) / innerWidth;
}
function draw(dt, al) {
  drawT += dt;
  if (curtain && curtain(dt, al)) return;
  live = true;
  load.begin();
  size(scale);
  camera(dt, al);
  if (HALF > 64) {
    // light and shade maps: a window round the camera, moved in whole points so that nothing swims
    const w = clamp(max(cam.D * 0.9, cam.wide || 0), 64, HALF), // cam.wide: a place shows itself (places/lookout.js)
      q = w / 64;
    upView(cam.D * 0.1);
    mapWin[0] = Math.round(clamp(upView.x, w - HALF, HALF - w) / q) * q;
    mapWin[1] = Math.round(clamp(upView.z, w - HALF, HALF - w) / q) * q;
    mapWin[2] = w;
  } else {
    mapWin[0] = mapWin[1] = 0;
    mapWin[2] = HALF;
  }
  iLight.n = iGem.n = 0;
  const G = iGem.d,
    n = musterArmy((1 - al) / 60, dt);
  fightLook(dt);
  const h = hero,
    hx = lerp(h.px, h.x, al),
    hz = lerp(h.pz, h.z, al);
  {
    const d = iHero.d,
      sp = hypot(h.vx, h.vz),
      lk = h.dash > 0 ? 0.022 : 0.03;
    d.set([
      hx,
      h.y || 0,
      hz,
      h.ph * 1.1,
      h.vx * lk,
      h.vz * lk,
      h.ux,
      h.uz,
      (h.fl = max(0, h.fl - dt * 5)),
      1.8 * Math.pow(cam.D / 50, 0.45),
      14.3,
      min(1, sp / 6),
      ...fightPose(),
    ]);
    iHero.n = h.alive ? 1 : 0;
    if (twin && h.alive) {
      const t = twin;
      d.set(
        [
          lerp(t.px, t.x, al),
          0,
          lerp(t.pz, t.z, al),
          t.ph * 1.1,
          t.vx * lk,
          t.vz * lk,
          t.ux,
          t.uz,
          h.fl,
          d[9],
          14.3,
          min(1, hypot(t.vx, t.vz) / 6),
          ...fightPose(),
        ],
        16,
      );
      iHero.n = 2;
    }
    if (h.alive) lostHat(d, iHero.n) && iHero.n++;
    iHero.send();
  }
  {
    iBig.n = 0;
    const d = iBig.d;
    const put = (x, y, z, ph, a, b, f, s, t, w, lx = 0, lz = 0) => {
      d.set([x, y, z, ph, lx, lz, a, b, f, s, t, w], iBig.n++ * 12);
    };
    if (throneShadow) put(...THRONE, 0, 0, 1, 0, throneShadow, 13.2, 0); // the hall shows itself: the shadow on the throne, seen from afar
    iBig.act = iBig.n;
    for (const s of statues) put(s[0], 5, s[1], 0, s[2], s[3], 0, 6.4, 13.35, 0);
    iBig.send();
  }
  iDrag.n = iHead.n = 0;
  for (const g of dragons) {
    for (let k = 0; k < g.seg; k++) {
      const p = g.path[k * 3];
      if (!p) break;
      const s = k ? 1.35 * (1 - (k / g.seg) * 0.62) : 1;
      const arr = [p[0], p[1], p[2], 0, 0, 0, cos(p[3]), sin(p[3]), 0, k ? s : 1.75, 14.1, 0];
      if (k && iDrag.n < iDrag.max) iDrag.d.set(arr, iDrag.n++ * 12);
      if (!k && iHead.n < iHead.max) iHead.d.set(arr, iHead.n++ * 12);
      if (k % 5 === 0) light(p[0], p[2], 8, 2.4, 4.6, 1.35, 0.25, 0.6);
    }
  }
  iDrag.send();
  iHead.send();
  iBlade.n = 0;
  for (const b of blades) {
    if (b.x === undefined) continue;
    if (iBlade.n < iBlade.max) iBlade.d.set([b.x, 1.95, b.z, 0, 0, 0, -sin(b.a), cos(b.a), 0, 1.8, 14.3, 0], iBlade.n++ * 12);
    light(b.x, b.z, 4.6, 1.6, 0.25, 1.9, 1.1, 0.4);
  }
  iBlade.send();
  for (const f of fires) {
    const k = f[3] ? 1 : 0.8,
      v = 1 + 0.18 * sin(clk * 11 + f[0]) + 0.12 * sin(clk * 17.3 + f[2]);
    if (f[3]) light(f[0], f[2], 15, 6.5, 4.6 * v, 1.9 * v, 0.55 * v, 0.5);
    else light(clamp(f[0], 1 - HALF, HALF - 1), clamp(f[2], 1 - HALF, HALF - 1), 12, 5, 3.2 * v, 1.25 * v, 0.35 * v, 0.4);
    if (state !== 'pause' && R() < dt * 22)
      part(
        f[0] + rr(-0.3, 0.3),
        f[1] - 0.2,
        f[2] + rr(-0.3, 0.3),
        rr(-0.3, 0.3),
        rr(1.5, 3.2),
        rr(-0.3, 0.3),
        rr(0.4, 0.85),
        rr(0.5, 0.95) * k,
        6,
        0.5,
        -1.5,
        3.4,
        1.15,
        0.2,
      );
  }
  if (h.alive) light(hx, hz, 11, 3.6, 0.85 + nightK * 0.9, 0.95 + nightK * 1, 0.7 + nightK * 0.75, 0.55);
  for (const s of shots) {
    const c = pigment(s.col); // a name, or an old rgb triple
    light(s.x, s.z, s.small ? 4 : 7, 2 + s.y, c[0] * 2 + 0.5, c[1] * 2 + 0.4, c[2] * 2 + 0.3, 0);
  }
  let gi = glow.length;
  for (const g of glow) {
    gi--;
    const q = 1 - g.t / g.life,
      k = g.flat ? 0.6 + 0.4 * sin(clk * 30) : q * q;
    light(g.x, g.z, g.R, g.H, g.c[0] * k, g.c[1] * k, g.c[2] * k, g.flat || gi > 13 ? 0 : 0.75);
  }
  for (let k = 0; k < gems.length; k++) {
    const g = gems[k];
    if (iGem.n >= iGem.max) break;
    const o = iGem.n++ * 4;
    G[o] = g.x;
    G[o + 1] = g.y + (g.g ? 0.4 : 0);
    G[o + 2] = g.z;
    G[o + 3] = 0.66 * min(2, 1 + 0.17 * Math.log2(g.v));
    if (k % 3 === 0 && iLight.n < 520) light(g.x, g.z, 1.7 * g.s, 1, 0.06, 0.62, 0.36, 0);
  }
  emit('lights');
  iLight.send();
  iGem.send();
  iBust.sendRing();
  iChip.sendRing();
  iPart.sendRing();
  const S = day(),
    sun = S.sun;
  nightK = S.nit;
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.enable(gl.BLEND);
  bindT(3, tDet);
  gpu.mark('ground marks');
  // marks on the ground
  gl.bindFramebuffer(gl.FRAMEBUFFER, fDec);
  gl.viewport(0, 0, 2048, 2048);
  if (wipeDec) {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    wipeDec = false;
  }
  draw.f = (draw.f || 0) + 1;
  if (draw.f % 4 === 0 && state !== 'pause') {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fEmb);
    gl.blendEquation(gl.FUNC_REVERSE_SUBTRACT);
    gl.blendFunc(gl.ONE, gl.ONE);
    pFade.use({ uC: [5 / 255, 0, 0, 0] });
    full();
    gl.blendEquation(gl.FUNC_ADD);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fDec);
  }
  if (iDec.n) {
    iDec.send();
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    pDecal.use({ uDet: 3 });
    gl.bindVertexArray(vDec);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, iDec.n);
    iDec.n = 0;
    bindT(5, tDec);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  gpu.mark('crowd map');
  // who stands where: for shade between bodies and for shadows of the small lights
  gl.bindFramebuffer(gl.FRAMEBUFFER, fOcc);
  gl.viewport(0, 0, 1024, 1024);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.blendEquation(gl.MAX);
  gl.blendFunc(gl.ONE, gl.ONE);
  pOcc.use({});
  gl.bindVertexArray(vOcc);
  gl.drawArrays(gl.POINTS, 0, n);
  gl.blendEquation(gl.FUNC_ADD);
  bindT(2, tOcc);
  gl.generateMipmap(gl.TEXTURE_2D);
  gpu.mark('light map');
  // all small lights, with shadows, into one map seen from above
  gl.bindFramebuffer(gl.FRAMEBUFFER, fLM);
  gl.viewport(0, 0, LMS, LMS);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.blendFunc(gl.ONE, gl.ONE);
  pLight.use({ uOcc: 2 });
  gl.bindVertexArray(vLight);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, iLight.n);
  bindT(0, tLM);
  gl.generateMipmap(gl.TEXTURE_2D);
  bindT(1, tLD);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gpu.mark('shadow map');
  // shadow of sun or moon
  upView(cam.D * 0.06);
  const E = cam.D * 0.78,
    { x: cx, z: cz } = upView,
    sv = look([cx + sun[0] * 110, sun[1] * 110, cz + sun[2] * 110], [cx, 0, cz], [0, 1, 0]);
  {
    const t = E / 1024;
    sv[12] = Math.round(sv[12] / t) * t;
    sv[13] = Math.round(sv[13] / t) * t;
  }
  const SM = mul(ortho(E, E, 10, 230), sv);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fSh);
  gl.viewport(0, 0, 2048, 2048);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(2.2, 4);
  if (S.sh > 0.02) {
    const u = { uVP: SM, uAnim: 1, uAtk: 0, uHero: [hx, clk, hz], uStamp: theatre.stamp };
    drawArmy(u, true);
    pActS.use(u);
    heroLook().mesh.draw(iHero.n);
    pActS.use({ uAnim: 0.4, uAtk: 0.02 });
    mE.draw(iBig.n);
    pActS.use({ uAnim: 0 });
    mD.draw(iDrag.n);
    mDH.draw(iHead.n);
    pWorldS.use({ uVP: SM });
    mW.draw();
    emit('drawShadow', SM);
  }
  gl.disable(gl.POLYGON_OFFSET_FILL);
  gpu.mark('clearing');
  // the picture
  gl.bindFramebuffer(gl.FRAMEBUFFER, buf.m);
  gl.viewport(0, 0, W, H);
  const cut = hiddenLeft();
  if (cut) {
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(floor(W * cut), 0, W, H);
  }
  gl.clearColor(...S.paper, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  bindT(4, tSh);
  bindT(5, tDec);
  bindT(8, tEmb);
  const C = {
    uVP: VP,
    uLM: 0,
    uLD: 1,
    uOcc: 2,
    uDet: 3,
    uSh: 4,
    uDec: 5,
    uSM: SM,
    uSun: sun,
    uEmb: 8,
    uPap: S.paper,
    uInk: S.ink,
    uLite: S.lite,
    uTint: S.tint,
    uNit: S.nit,
    uFire: S.fire,
    uShK: S.sh,
    uEye: eye,
    uT: clk,
    uTT: clk,
    uFogD: cam.D * 1.12,
    uFogV: cam.D * 1.12,
    uFrom: eye,
    uAnim: 1,
    uAtk: 0,
    uHero: [hx, clk, hz],
    uCrack: 1.1,
    uGlow: 1,
    uHid: 0,
    uMat: style.matD,
    uMk: heroLook().colours,
  };
  if (style.each) style.each(C); // the place sets its own uniforms and may bind texture units 9 and 10
  emit('uniforms', C); // others may add their own
  gpu.mark('soldiers');
  drawArmy(C);
  gpu.mark('others');
  pAct.use({ ...C, uAtk: 0.02, uAnim: 1, uCrack: 0.55, uGlow: 0.85 }); // all of C: in a picture without a soldier near by, the army has not told it
  mE.draw(iBig.n);
  pAct.use({ uAnim: 0, uAtk: 0 });
  mD.draw(iDrag.n);
  mDH.draw(iHead.n);
  mB.draw(iBlade.n);
  gpu.mark('shards');
  pShard.use({ ...C, uLife: 14, uTwo: 1 });
  iBust.drawAlive(mBust, 14);
  pShard.use({ uLife: 10, uTwo: 0 });
  iChip.drawAlive(mChip, 10);
  gpu.mark('world');
  pWorld.use(C);
  mW.draw();
  emit('drawSolid', C);
  gpu.mark('clear things');
  gl.disable(gl.CULL_FACE);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); // opaque paint also covers the outlines below it
  gl.depthMask(false);
  emit('drawClear', C);
  pGem.use({ uNit: S.nit, uVP: VP, uPx: H / (2 * Math.tan(0.31)), uT: clk });
  gl.bindVertexArray(vGem);
  gl.drawArrays(gl.POINTS, 0, iGem.n);
  pPart.use({ uVP: VP, uX: cam.v.x, uY: cam.v.y, uTT: clk, uAsp: W / H, uDet: 3, uPap: S.paper, uInk: S.ink, uNit: S.nit });
  gl.bindVertexArray(vPart);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, iPart.used);
  if (h.alive) {
    // the hero comes last and in front of everything, on a quiet spot of paper: nobody and nothing ever hides who you are
    paintThrough(C, hx, hz, dt); // look/turn.js
    gl.disable(gl.DEPTH_TEST);
    quietSpot(C, hx, 1.1 + (h.y || 0), hz);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.depthRange(0, 0.02);
    drawScarf(dt, hx, hz);
    pScarf.use(C);
    gl.bindVertexArray(scV);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, SC * 2);
    gl.enable(gl.CULL_FACE);
    pAct.use(C);
    drawCaptain();
    heroLook().mesh.draw(iHero.n);
    tintThrough(C);
    gl.disable(gl.CULL_FACE);
    gl.depthRange(0, 1);
  }
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gpu.mark('resolve');
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, buf.m);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, buf.r);
  gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  gpu.mark('last pass');
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, fullW, fullH);
  if (cut) {
    gl.enable(gl.SCISSOR_TEST); // some places have switched it off
    gl.scissor(floor(fullW * cut) + 2, 0, fullW, fullH);
  }
  bindT(6, buf.t);
  pPost.use({
    uS: 6,
    uPart: [W / fullW, H / fullH],
    uT: drawT % 10,
    uDet: 3,
    uNit: S.nit,
    uLine: S.line,
    uPap: S.paper,
    uRes: [W, H],
    uPx: max(0.7, H / 1080),
    uCamD: cam.D,
    uHero: [hx, clk, hz],
    uSunS: [dot(sun, cam.v.x), dot(sun, cam.v.y)],
    uNear: S.near,
    uAway: S.away,
    uThru: min(1, fight.thru * 1.6),
    uFall: fight.dark,
    uCold: fight.cold, // without the hat the picture loses its warmth at the edges
    uEye: eye,
    uFw: cam.f,
    uX: cam.v.x,
    uY: cam.v.y,
    uHurt: hurtFx,
    uLow: fight.weak * (0.82 + 0.18 * heartBeat(drawT)), // little health
    uWhite: whiteFx,
    uAsp: W / H,
    uGiants: giants.length ? 1 + giantPale : 0, // above 1: the hero is near him, his line is pale (giants/fight.js)
  });
  full();
  if (cut) gl.disable(gl.SCISSOR_TEST);
  live = false;
  gpu.mark();
  load.end();
  bindT(4, null);
  bindT(0, null);
  bindT(1, null);
  bindT(2, null);
}
function drawScarf(dt, x, z) {
  const h = hero;
  // tied to the neck of the figure, which is drawn smaller the closer the camera is
  const big = iHero.d[9],
    neck = 1.06 * big + (h.y || 0),
    p = [x - h.ux * 0.13 * big, neck, z - h.uz * 0.13 * big],
    w = 0.15 * big;
  for (let k = 0; k < SC; k++) {
    const s = scarf[k];
    if (!k || hypot(s[0] - x, s[2] - z) > 9) {
      s[0] = p[0];
      s[1] = p[1];
      s[2] = p[2];
    } else {
      const wob = sin(drawT * 9 - k * 0.9) * 0.02 * k;
      s[0] += -h.ux * 0.6 * dt + h.uz * wob * 0.5;
      s[2] += -h.uz * 0.6 * dt - h.ux * wob * 0.5;
      s[1] += (neck - (0.04 + k * 0.022) * big + wob * 2 - s[1]) * min(1, dt * (abs(s[1] - neck) > big ? 60 : 6));
      const q = scarf[k - 1];
      const dx = s[0] - q[0],
        dy = s[1] - q[1],
        dz = s[2] - q[2],
        l = hypot(dx, dy, dz) || 1,
        L = 0.16 * big;
      if (l > L * 0.6) {
        const f = L / l;
        s[0] = q[0] + dx * f;
        s[1] = q[1] + dy * f;
        s[2] = q[2] + dz * f;
      }
    }
    const q = scarf[max(0, k - 1)],
      e = k ? s : scarf[1];
    let tx = e[0] - q[0],
      tz = e[2] - q[2];
    const l = hypot(tx, tz) || 1;
    tx /= l;
    tz /= l;
    const ww = w * (1 - (k / SC) * 0.35);
    scD.set(
      [
        s[0] - tz * ww,
        s[1] + 0.04,
        s[2] + tx * ww,
        -tz * 0.4,
        0.9,
        tx * 0.4,
        0,
        5,
        s[0] + tz * ww,
        s[1] - 0.04,
        s[2] - tx * ww,
        -tz * 0.4,
        0.9,
        tx * 0.4,
        0,
        5,
      ],
      k * 16,
    );
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, scB);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, scD);
}
