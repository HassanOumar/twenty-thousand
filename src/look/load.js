// ───────── how much the graphics chip has to do, and what gives way when it is too much.
// What counts are the pictures that are lost. When there are several, the battle is painted with a little fewer points and fewer soldiers get the
// detailed shapes; when all has gone well for a while, both come back a small step. Nothing is built anew for that, so nobody sees it happen.
// The chip's own clock only helps to judge whether it was the chip that was late. It is no measure of the work: a laptop's chip slows down when it has
// little to do and then needs 12 ms for what it can do in 5.
const BEAT = 1000 / 60;
const load = {
  q: 1, // 1 = everything, 0 = the least
  fixed: null, // for tests: a number here holds q
  ms: 0, // what a picture costs the chip, smoothed; 0 = it cannot say
  X: null,
  asked: [], // questions that the chip has not answered yet
  spare: [],
  open: null,
  raws: [], // how long the last pictures took, until there are enough for a look
  beat: BEAT, // ms between two pictures of this screen, at least 1/60 s. Slower: 50 Hz, or a browser that saves the battery and shows only 30
  from: 1, // q before it had to go down
  calm: 0, // seconds without trouble
  patience: 1.5, // so many of them before more is tried; grows each time that was too much
  warmed: null, // the place for which warm() has run
  rose: -99, // when more was tried last
  top: 1, // no more than that is tried for the next `rest` seconds after `fell`: whatever else uses the chip is still there, and each try costs late pictures
  fell: -999,
  rest: 30,
  begin() {
    if (gpu.on) return; // the tests measure pass by pass, and only one clock can run
    const X = (this.X ||= gl.getExtension('EXT_disjoint_timer_query_webgl2'));
    if (!X || this.asked.length > 5) return;
    this.open = this.spare.pop() || gl.createQuery();
    gl.beginQuery(X.TIME_ELAPSED_EXT, this.open);
  },
  end() {
    const X = this.X;
    if (this.open) {
      gl.endQuery(X.TIME_ELAPSED_EXT);
      this.asked.push(this.open);
      this.open = null;
    }
    while (this.asked.length && gl.getQueryParameter(this.asked[0], gl.QUERY_RESULT_AVAILABLE)) {
      const q = this.asked.shift(),
        t = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6;
      this.spare.push(q);
      if (t > 0 && t < 200) this.ms = this.ms ? this.ms + (t - this.ms) * 0.1 : t;
    }
  },
  // once per picture; raw = how long the last one took, now in ms. busy: programs are being built, so a few late pictures say nothing about the chip
  tune(raw, now, busy) {
    if (this.fixed !== null) return this.set(this.fixed);
    if (raw > 120) return; // the window was away, or something else stood still
    this.raws.push(raw);
    if (this.raws.length < 30) return;
    const all = this.raws.sort((a, b) => a - b),
      mid = all[15],
      even = all.filter((r) => abs(r - mid) < 1.5).length > 24,
      t = now / 1000,
      free = stat.cpu < 12; // otherwise painting less would not help
    this.raws = [];
    if (mid < this.beat - 1) this.beat = max(BEAT, mid);
    const late = all.filter((r) => r > this.beat * 1.17).length;
    // All pictures are late by the same time: is that the chip, or does the screen show no more? It is the screen when the chip is done long before.
    // Where the browser does not tell, only when the least there is to paint has not helped either.
    if (busy && late < 9) return;
    if (late > 24 && even && free && !busy && (this.ms ? this.ms < 12 : !this.q)) {
      this.beat = mid;
      this.set(max(this.q, this.from));
      return;
    }
    if (late > 3 && free && (!this.ms || this.ms > 9)) {
      if (t - this.rose < 4) this.patience = min(40, this.patience * 2);
      if (this.calm || this.rose > 0) this.from = this.q;
      this.rose = -99;
      this.calm = 0;
      if (t - this.fell > this.rest) this.rest = t - this.fell < this.rest * 3 ? min(240, this.rest * 2) : 30;
      this.fell = t;
      this.top = max(0.2, this.q - 0.1);
      // the points are most of the work, so the right size can be worked out
      const fits = this.ms ? this.sizeFor(this.beat * 0.82) : 1;
      this.set(this.q - clamp(this.q - fits, late > 9 ? 0.25 : 0.12, 0.5));
    } else if (late > 1) this.calm = 0;
    else {
      this.calm += all.length / 60;
      const next = min(t - this.fell > this.rest ? 1 : this.top, this.q + 0.1);
      if (this.q < next - 0.001 && this.calm > this.patience && (!this.ms || this.sizeFor(this.beat * 0.9) >= next)) {
        if (t - this.rose > 8) this.patience = max(1.5, this.patience * 0.8);
        this.rose = t;
        this.calm = 0;
        this.set(next);
      }
    }
  },
  // which q the chip would finish in so many ms, if all its work were points
  sizeFor(ms) {
    return ((0.55 + 0.45 * this.q) * Math.sqrt(ms / this.ms) - 0.55) / 0.45;
  },
  set(q) {
    this.q = q = clamp(q, 0, 1);
    scale = 0.55 + 0.45 * q;
    detail.nearMen = 70 + 50 * q; // with 250 nobody sees a difference, and the chip paints twice as many triangles
    detail.farMen = 1000 + 800 * q;
  },
};
// What is dear to make and may come a moment later: chores.push(() => …). One in each picture, from the second one of a place on (engine/clock.js); at the
// very start all of them under the first sheet of paper, while the programs are being built.
const chores = [];
const allChores = () => {
  while (chores.length) safely(chores.shift());
};
// The chip needs a moment for everything that it paints for the first time. What appears only in the middle of a night (danger signs, snow, gusts, rain) is
// therefore painted once, faintly, in one of the first pictures of a place.
function warm() {
  const was = { ...weather },
    hidden = curtain;
  load.warmed = place.id;
  for (let k = 0; k < 3; k++) shapes.of(circle(0, 0, 8 + k, 60)); // the first look at the shape of a ring took 10 ms, in the middle of the fight
  Object.assign(weather, { snow: 0.02, sign: 0.05, wind: 0.02, rain: 0.02 });
  beats.push({ x: hero.x, z: hero.z, r: 0.5, t: 0, life: 1 });
  fellFlag({ x: 0, z: 900 }); // far outside, so that the flags of the blocks are ready too
  const blows = fight.strokes; // and the strokes of every brush (look/strokes-of-ink.js)
  fight.strokes = ['round', ...Object.keys(TOOL_STROKE)].flatMap((brush) =>
    [0, 2, 3].map((n) => ({ x: 0, z: 900, a: 0, n, t: 0.1, hit: 0.17, sd: 0.3, ember: 0, r: 4, half: 1, brush })),
  );
  brands.push({ x: 0, z: 900, a: 0, t: 0 });
  curtain = null;
  draw(0, 1);
  fight.strokes = blows;
  brands.pop();
  curtain = hidden;
  fallenFlags = [];
  beats.pop();
  Object.assign(weather, was);
}
