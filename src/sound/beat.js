// ───────── the clock of the music: every part of the game can start things on the beat. It runs with the sound card; without sound, with the game.
// on('beat', (b) => …)      every sixteenth: { n, bar, strong }. `n` counts from the start of the round, 16 to a bar; `strong` is every fourth
// onBeat(f, step, most)     calls f on the next beat. step: 1 every sixteenth, 2 eighths, 4 strong beats, 16 the start of a bar.
//                           It never waits longer than `most` (0.12 s: nobody feels that): then it takes a finer beat, or starts at once
// beatIn(least, step)       seconds of game time to the first such beat that is at least `least` away: "a fuse of about 0.4 s that ends on a strong beat"
const music = {
  t: 0, // seconds of music
  n: -1, // the sixteenth we are in
  bar: 0,
  bpm: 92, // now
  next: 92, // from the next pair of bars on
  tension: 0, // 0 calm to 1 peak; the score works it out
};
const beatAt = new Float64Array(256), // when sixteenth k sounds, in seconds of music: beatAt[k & 255]
  waiting = [];
let beatsKnown = 0,
  soundOff = 0, // seconds of music minus seconds of the sound card
  soundTied = false, // is the sound card's clock the one that counts?
  soundLast = null,
  soundStill = 0;
const EVEN = 32; // the tempo changes only at every second bar: phrases are played in one breath of that length
const KNOWN = 200; // so far ahead the table may be filled: further, and it would write over the beats that are still to come, and the music would stand still
function beatTime(k) {
  const most = max(0, music.n) + KNOWN;
  if (k > most) return beatTime(most) + ((k - most) * 15) / music.bpm; // a good guess
  while (beatsKnown <= k) {
    if (beatsKnown % EVEN === 0) music.bpm = music.next;
    beatAt[(beatsKnown + 1) & 255] = beatAt[beatsKnown & 255] + 15 / music.bpm;
    beatsKnown++;
  }
  return beatAt[k & 255];
}
// reads the sound card's clock, or counts the game's own time when there is none or when it stands still
function musicNow(dt) {
  const a = snd.clock();
  if (a === null) soundTied = false;
  else {
    const moves = soundLast !== null && a !== soundLast;
    soundStill = moves ? 0 : soundStill + dt;
    if (!soundTied && moves) {
      soundOff = music.t - a;
      soundTied = true;
    } else if (soundStill > 0.4) soundTied = false;
  }
  soundLast = a;
  return (music.t = soundTied ? max(music.t, a + soundOff) : music.t + dt / max(slow, 0.05));
}
// the first sixteenth that is a multiple of `step` and not before `t`
function beatAfter(t, step) {
  let k = max(0, music.n);
  while (beatTime(k) < t - 0.008) k++;
  while (k % step) k++;
  return k;
}
function beatIn(least = 0, step = 4) {
  // a blow stops the world for a blink: seconds that are longer than that blink are not counted at its speed
  const speed = slow < 0.4 && least > 0.3 ? 1 : max(slow, 0.05);
  return max(0, beatTime(beatAfter(music.t + least / speed, step)) - music.t) * speed;
}
function onBeat(f, step = 1, most = 0.12) {
  for (let s = step; s >= 1; s >>= 1) {
    const at = beatTime(beatAfter(music.t, s));
    if (at - music.t < 0.009) break;
    if (at - music.t <= most) {
      waiting.push({ at, f });
      return;
    }
  }
  f();
}
function restartBeat() {
  waiting.length = 0;
  music.n = -1;
  music.bar = 0;
  beatsKnown = 0;
  beatAt[0] = music.t + 0.12;
}
on('reset', restartBeat, -100);
let stepBeat; // a scene that stops the world, like the sky show, calls stepBeat(dt) itself, so that the music goes on
on(
  'step',
  (stepBeat = (dt) => {
    const t = musicNow(dt) + 1 / 60; // the picture of this step is seen a moment later: be early rather than late
    while (beatTime(music.n + 1) <= t) {
      const n = ++music.n;
      music.bar = n >> 4;
      if (t - beatTime(n) < 0.2) emit('beat', { n, bar: n >> 4, strong: n % 4 === 0 }); // after a pause for a choice the missed ones are skipped
    }
    for (let k = 0; k < waiting.length; k++)
      if (waiting[k].at <= t) {
        const w = waiting[k];
        waiting.splice(k--, 1);
        w.f();
      }
  }),
  -100,
);
