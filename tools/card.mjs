// A sound card made of numbers: the small part of Web Audio that src/sound/sound.js uses, in plain JavaScript. With it a whole night can be played and written down
// as a sound file in Node, faster than real time and without a browser (tools/night.mjs). The brake follows the one in Chromium step by step.
const PI2 = Math.PI * 2, CHUNK = 4096;
export class AudioBuffer {
  constructor({ length, numberOfChannels = 1, sampleRate }) { this.length = length; this.numberOfChannels = numberOfChannels; this.sampleRate = sampleRate; this.duration = length / sampleRate; this.ch = Array.from({ length: numberOfChannels }, () => new Float32Array(length)); }
  getChannelData(c) { return this.ch[c]; }
  copyToChannel(a, c) { this.ch[c].set(a.subarray(0, this.length)); }
}
// ── a value that changes with time
const ramped = (e, v0, t0, t) => { const x = Math.min(1, Math.max(0, (t - t0) / Math.max(1e-9, e.t - t0))); return e.k === 1 || v0 <= 0 ? v0 + (e.v - v0) * x : v0 * Math.pow(e.v / v0, x); };
class Param {
  constructor(ctx, v) { this.ctx = ctx; this.base = v; this.ev = []; this.i = 0; this.cur = v; this.aim = null; }
  get value() { return this.at(this.ctx.currentTime); }
  set value(v) { this.ev.length ? this.setValueAtTime(v, this.ctx.currentTime) : (this.base = this.cur = v); }
  add(e) { let k = this.ev.length; while (k && this.ev[k - 1].t > e.t) k--; this.ev.splice(k, 0, e); return this; }
  setValueAtTime(v, t) { return this.add({ k: 0, v, t }); }
  linearRampToValueAtTime(v, t) { return this.add({ k: 1, v, t }); }
  exponentialRampToValueAtTime(v, t) { return this.add({ k: 2, v, t }); }
  setTargetAtTime(v, t, c) { return this.add({ k: 3, v, t, c: Math.max(c, 1e-5) }); }
  cancelScheduledValues(t) { this.ev = this.ev.filter((e) => e.t < t); return this; }
  cancelAndHoldAtTime(t) { const v = this.at(t); this.cancelScheduledValues(t); return this.setValueAtTime(v, t); }
  // its value at the time t, worked out from the beginning (only used while the game plays: few events)
  at(t) {
    let v = this.base, t0 = 0, aim = null;
    for (const e of this.ev) {
      if ((e.k === 1 || e.k === 2) && !aim) { if (t < e.t) return ramped(e, v, t0, t); v = e.v; t0 = e.t; continue; }
      const till = Math.min(t, e.t);
      if (aim) v = aim.v + (v - aim.v) * Math.exp(-(till - t0) / aim.c);
      if (e.t > t) return v;
      t0 = e.t; aim = null;
      if (e.k === 3) aim = e; else v = e.v;
    }
    return aim ? aim.v + (v - aim.v) * Math.exp(-(t - t0) / aim.c) : v;
  }
  still(t1) { const e = this.ev[this.i]; return !this.aim && (!e || (e.t >= t1 && e.k !== 1 && e.k !== 2)); }
  // the next n values from the time t0 on; the times only go forward
  fill(out, n, t0, sr) {
    let v = this.cur, e = this.ev[this.i], f = this.aim ? 1 - Math.exp(-1 / sr / this.aim.c) : 0;
    for (let i = 0; i < n; i++) {
      const t = t0 + i / sr;
      while (e && e.t <= t + 1e-9) { if (e.k === 3) { this.aim = e; f = 1 - Math.exp(-1 / sr / e.c); } else { v = e.v; this.aim = null; } this.last = e.t; this.from = v; e = this.ev[++this.i]; }
      if (this.aim) v += (this.aim.v - v) * f;
      else if (e && (e.k === 1 || e.k === 2)) v = ramped(e, this.from ?? this.base, this.last ?? 0, t);
      out[i] = v;
    }
    this.cur = v;
    if (this.aim && Math.abs(v - this.aim.v) < 1e-7) { this.cur = this.aim.v; this.aim = null; }
  }
}
class Knot {
  constructor(ctx) { this.ctx = ctx; this.ins = []; this.out = null; this.done = -1; this.next = 0; this.live = []; }
  connect(to) { to.ins.push(this); return to; }
  disconnect(to) { for (const n of to ? [to] : this.ctx.nodes) n.ins = n.ins.filter((x) => x !== this); }
  span() { return [0, Infinity]; }
  free() { this.out = null; for (const n of this.ins) if (n instanceof Source) n.out = null; }
  // the sum of what comes in during this piece of time; false when it is silent
  gather(c) {
    const [L, R] = (this.out ||= [new Float32Array(CHUNK), new Float32Array(CHUNK)]), sr = this.ctx.sampleRate, t0 = (c * CHUNK) / sr, t1 = t0 + CHUNK / sr;
    L.fill(0); R.fill(0);
    this.order ||= this.ins.map((n) => [n, ...n.span()]).sort((a, b) => a[1] - b[1]);
    while (this.next < this.order.length && this.order[this.next][1] < t1) { this.live.push(this.order[this.next]); this.order[this.next++] = null; }
    let any = false, w = 0;
    for (const x of this.live) {
      if (x[2] < t0) { x[0].free(); continue; }
      this.live[w++] = x;
      if (!x[0].run(c)) continue;
      any = true;
      const [l, r] = x[0].out;
      for (let i = 0; i < CHUNK; i++) { L[i] += l[i]; R[i] += r[i]; }
    }
    this.live.length = w;
    return any;
  }
  run(c) {
    if (this.done === c) return this.any;
    this.done = c;
    this.any = this.work(c);
    // for tests: what goes through here is written down (one channel) or measured (energy of every piece of time)
    if (this.probe && this.any) { const [L, R] = this.out, T = this.probe.tape, at = c * CHUNK; for (let i = 0; i < CHUNK && at + i < T.length; i++) T[at + i] = 0.5 * (L[i] + R[i]); }
    if (this.meter) { let e = 0; if (this.any) { const [L, R] = this.out; for (let i = 0; i < CHUNK; i++) e += L[i] * L[i] + R[i] * R[i]; } this.meter[c] = e / CHUNK; }
    return this.any;
  }
  work(c) { return this.gather(c); }
}
class Source extends Knot {
  constructor(ctx) { super(ctx); this.playbackRate = new Param(ctx, 1); this.loop = false; this.t0 = Infinity; this.t1 = Infinity; this.pos = 0; }
  start(t = 0, from = 0) { this.t0 = Math.max(t, this.ctx.currentTime); this.pos = from * this.buffer.sampleRate; }
  stop(t = 0) { this.t1 = t; }
  span() { const p = this.playbackRate, len = this.loop ? Infinity : (this.buffer.length - this.pos) / this.buffer.sampleRate / Math.min(p.base, ...p.ev.map((e) => e.v || 1)); return [this.t0, Math.min(this.t1, this.t0 + len) + 0.01]; }
  work(c) {
    const sr = this.ctx.sampleRate, f0 = c * CHUNK, a = Math.max(0, Math.round(this.t0 * sr) - f0), b = Math.min(CHUNK, Math.ceil(this.t1 * sr) - f0), B = this.buffer, l = B.ch[0], r = B.ch[B.numberOfChannels > 1 ? 1 : 0], n = B.length, [L, R] = (this.out ||= [new Float32Array(CHUNK), new Float32Array(CHUNK)]);
    L.fill(0); R.fill(0);
    if (a >= b) return false;
    const pr = this.playbackRate, k = B.sampleRate / sr, moving = pr.ev.length > 0, rate = pr.base * k;
    let p = this.pos;
    if (moving) pr.fill((this.rates ||= new Float32Array(CHUNK)), CHUNK, f0 / sr, sr);
    for (let i = a; i < b; i++) {
      if (p >= n) { if (!this.loop) break; p -= n; }
      const j = p | 0, f = p - j, j1 = j + 1 < n ? j + 1 : this.loop ? 0 : j;
      if (f) { L[i] = l[j] + (l[j1] - l[j]) * f; R[i] = r[j] + (r[j1] - r[j]) * f; } else { L[i] = l[j]; R[i] = r[j]; }
      p += moving ? this.rates[i] * k : rate;
    }
    this.pos = p;
    return true;
  }
}
class Gain extends Knot {
  constructor(ctx) { super(ctx); this.gain = new Param(ctx, 1); }
  span() { if (!this.ins.length || !this.ins.every((n) => n instanceof Source)) return [0, Infinity]; const s = this.ins.map((n) => n.span()); return [Math.min(...s.map((x) => x[0])), Math.max(...s.map((x) => x[1]))]; }
  work(c) {
    const any = this.gather(c), [L, R] = this.out, sr = this.ctx.sampleRate, t0 = (c * CHUNK) / sr, g = this.gain;
    if (g.still(t0 + CHUNK / sr)) { const v = g.cur; if (any && v !== 1) for (let i = 0; i < CHUNK; i++) { L[i] *= v; R[i] *= v; } return any && v !== 0; }
    const G = this.ctx.tmp;
    g.fill(G, CHUNK, t0, sr);
    if (any) for (let i = 0; i < CHUNK; i++) { L[i] *= G[i]; R[i] *= G[i]; }
    return any;
  }
}
class Panner extends Knot {
  constructor(ctx) { super(ctx); this.pan = new Param(ctx, 0); }
  work(c) {
    if (!this.gather(c)) return false;
    if (this.channelCountMode === 'explicit') {
      // two channels go in: the far side moves over
      const [L, R] = this.out, q = this.pan.base, y = (q <= 0 ? q + 1 : q) * (Math.PI / 2), a = Math.cos(y), b = Math.sin(y);
      for (let i = 0; i < CHUNK; i++) { const l = L[i], r = R[i]; if (q <= 0) { L[i] = l + r * a; R[i] = r * b; } else { L[i] = l * a; R[i] = r + l * b; } }
      return true;
    }
    const [L, R] = this.out, x = ((this.pan.base + 1) / 2) * (Math.PI / 2), a = Math.cos(x), b = Math.sin(x); for (let i = 0; i < CHUNK; i++) { const m = L[i]; L[i] = m * a; R[i] = m * b; } return true; }
}
class Biquad extends Knot {
  constructor(ctx) { super(ctx); this.type = 'lowpass'; this.frequency = new Param(ctx, 350); this.Q = new Param(ctx, 1); this.gain = new Param(ctx, 0); this.s = new Float64Array(8); }
  coef(f) {
    const w = (PI2 * Math.min(f, this.ctx.sampleRate * 0.4999)) / this.ctx.sampleRate, cw = Math.cos(w), sw = Math.sin(w), A = Math.pow(10, this.gain.base / 40), q = this.Q.base;
    let b0, b1, b2, a0, a1, a2;
    if (this.type === 'lowpass') { const al = sw / (2 * Math.pow(10, q / 20)); b1 = 1 - cw; b0 = b2 = b1 / 2; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
    else if (this.type === 'highpass') { const al = sw / (2 * Math.pow(10, q / 20)); b1 = -1 - cw; b0 = b2 = -b1 / 2; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
    else if (this.type === 'peaking') { const al = sw / (2 * q); b0 = 1 + al * A; b1 = a1 = -2 * cw; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
    else if (this.type === 'highshelf') { const k = Math.sqrt(A) * sw * Math.SQRT2; b0 = A * (A + 1 + (A - 1) * cw + k); b1 = -2 * A * (A - 1 + (A + 1) * cw); b2 = A * (A + 1 + (A - 1) * cw - k); a0 = A + 1 - (A - 1) * cw + k; a1 = 2 * (A - 1 - (A + 1) * cw); a2 = A + 1 - (A - 1) * cw - k; }
    else throw new Error('no such filter here: ' + this.type);
    this.c = [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
  }
  work(c) {
    const any = this.gather(c), sr = this.ctx.sampleRate, moving = this.frequency.ev.length > 0, F = this.ctx.tmp;
    if (!any && Math.abs(this.s[2]) + Math.abs(this.s[6]) < 1e-9) { if (moving) this.frequency.fill(F, CHUNK, (c * CHUNK) / sr, sr); return false; }
    if (moving) this.frequency.fill(F, CHUNK, (c * CHUNK) / sr, sr); else if (!this.c) this.coef(this.frequency.base);
    for (let from = 0; from < CHUNK; from += 128) {
      if (moving) this.coef(F[from]);
      const [b0, b1, b2, a1, a2] = this.c, s = this.s;
      for (let h = 0; h < 2; h++) {
        const o = this.out[h], q = h * 4; let x1 = s[q], x2 = s[q + 1], y1 = s[q + 2], y2 = s[q + 3];
        for (let i = from; i < from + 128; i++) { const x = o[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; o[i] = y; }
        s[q] = x1; s[q + 1] = x2; s[q + 2] = y1; s[q + 3] = y2;
      }
    }
    return true;
  }
}
class Shaper extends Knot {
  work(c) { if (!this.gather(c)) return false; const k = this.curve, n = k.length; for (const o of this.out) for (let i = 0; i < CHUNK; i++) { const p = ((n - 1) / 2) * (o[i] + 1); if (p <= 0) o[i] = k[0]; else if (p >= n - 1) o[i] = k[n - 1]; else { const j = p | 0; o[i] = k[j] + (k[j + 1] - k[j]) * (p - j); } } return true; }
}
// ── the room: its answer is cut into pieces and multiplied in the world of frequencies
const TW = new Map(), twiddle = (n) => { if (!TW.has(n)) { const C = new Float64Array(n / 2), S = new Float64Array(n / 2); for (let i = 0; i < n / 2; i++) { C[i] = Math.cos((PI2 * i) / n); S[i] = Math.sin((PI2 * i) / n); } TW.set(n, [C, S]); } return TW.get(n); };
export function fft(re, im, back) {
  const n = re.length, [C, S] = twiddle(n);
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) { const h = len >> 1, st = n / len; for (let i = 0; i < n; i += len) for (let k = 0, w = 0; k < h; k++, w += st) { const c = C[w], s = back ? S[w] : -S[w], a = i + k, b = a + h, xr = re[b] * c - im[b] * s, xi = re[b] * s + im[b] * c; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; } }
  if (back) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
class Room extends Knot {
  constructor(ctx) { super(ctx); this.past = [[], []]; this.tail = [new Float32Array(CHUNK), new Float32Array(CHUNK)]; }
  set buffer(b) { this.parts = b.ch.map((h) => { const p = []; for (let i = 0; i < h.length; i += CHUNK) { const re = new Float64Array(2 * CHUNK), im = new Float64Array(2 * CHUNK); re.set(h.subarray(i, i + CHUNK)); fft(re, im); p.push([re, im]); } return p; }); if (this.parts.length === 1) this.parts.push(this.parts[0]); }
  work(c) {
    this.gather(c);
    if (!this.parts) return false;
    for (let h = 0; h < 2; h++) {
      const n = 2 * CHUNK, re = new Float64Array(n), im = new Float64Array(n), P = this.parts[h], H = this.past[h], R = new Float64Array(n), I = new Float64Array(n), o = this.out[h], tail = this.tail[h];
      re.set(o); fft(re, im); H.unshift([re, im]); if (H.length > P.length) H.pop();
      for (let k = 0; k < H.length; k++) { const [a, b] = H[k], [p, q] = P[k]; for (let i = 0; i < n; i++) { R[i] += a[i] * p[i] - b[i] * q[i]; I[i] += a[i] * q[i] + b[i] * p[i]; } }
      fft(R, I, true);
      for (let i = 0; i < CHUNK; i++) { o[i] = R[i] + tail[i]; tail[i] = R[i + CHUNK]; }
    }
    return true;
  }
}
// ── the brake against peaks, as in Chromium (platform/audio/dynamics_compressor)
const db = (x) => 20 * Math.log10(x), lin = (x) => Math.pow(10, x / 20);
class Brake extends Knot {
  constructor(ctx) { super(ctx); for (const [k, v] of Object.entries({ threshold: -24, knee: 30, ratio: 12, attack: 0.003, release: 0.25 })) this[k] = new Param(ctx, v); this.g = 1; this.det = 1; this.most = -1; this.hist = [new Float32Array(1024), new Float32Array(1024)]; this.w = 0; }
  prepare() {
    const T = this.threshold.base, K = this.knee.base, S = 1 / this.ratio.base, lt = lin(T), curve = (x, k) => (x < lt ? x : lt + (1 - Math.exp(-k * (x - lt))) / k), slope = (x, k) => (x < lt ? 1 : (db(curve(x * 1.001, k)) - db(curve(x, k))) / (db(x * 1.001) - db(x)));
    let lo = 0.1, hi = 10000, k = 5;
    for (let i = 0; i < 15; i++) { if (slope(lin(T + K), k) < S) hi = k; else lo = k; k = Math.sqrt(lo * hi); }
    const kt = lin(T + K), yk = db(curve(kt, k));
    this.sat = (x) => (x < kt ? curve(x, k) : lin(yk + S * (db(x) - T - K)));
    this.makeup = Math.pow(1 / this.sat(1), 0.6);
    const sr = this.ctx.sampleRate, r = this.release.base * sr, y = [0.09 * r, 0.16 * r, 0.42 * r, 0.98 * r];
    this.att = Math.max(0.001, this.attack.base) * sr; this.srf = 0.0025 * sr; this.delay = Math.min(1023, (0.006 * sr) | 0);
    this.poly = [y[0], -1.5788320352845888 * y[0] + 2.3305837032074286 * y[1] - 0.9141194204840429 * y[2] + 0.1623677525612032 * y[3], 0.5334142869106424 * y[0] - 1.272736789213631 * y[1] + 0.9258856042207512 * y[2] - 0.18656310191776226 * y[3], 0.08783463138207234 * y[0] - 0.1694162967925622 * y[1] + 0.08588057951595272 * y[2] - 0.00429891410546283 * y[3], -0.042416883008123074 * y[0] + 0.1115693827987602 * y[1] - 0.09764676325265872 * y[2] + 0.028494263462021576 * y[3]];
  }
  work(c) {
    this.gather(c);
    if (!this.sat) this.prepare();
    const [L, R] = this.out, [HL, HR] = this.hist;
    for (let from = 0; from < CHUNK; from += 32) {
      const want = Math.asin(Math.min(1, this.det)) / (0.5 * Math.PI), up = want > this.g, diff = want === 0 ? 1 : db(this.g / want);
      let rate;
      if (up) { this.most = -1; const x = 0.25 * (Math.min(0, Math.max(-12, diff)) + 12), p = this.poly; rate = lin(5 / (p[0] + p[1] * x + p[2] * x * x + p[3] * x ** 3 + p[4] * x ** 4)); }
      else { if (this.most === -1 || this.most < diff) this.most = diff; rate = 1 - Math.pow(0.25 / Math.max(0.5, this.most), 1 / this.att); }
      for (let i = from; i < from + 32; i++) {
        const a = Math.max(Math.abs(L[i]), Math.abs(R[i])), q = a <= 0.0001 ? 1 : this.sat(a) / a, r = q > this.det ? lin(Math.max(2, -db(q)) / this.srf) - 1 : 1;
        this.det = Math.min(1, this.det + (q - this.det) * r);
        if (rate < 1) this.g += (want - this.g) * rate; else this.g = Math.min(1, this.g * rate);
        const g = this.makeup * Math.sin(0.5 * Math.PI * this.g), w = this.w, d = (w - this.delay) & 1023;
        HL[w] = L[i]; HR[w] = R[i]; L[i] = HL[d] * g; R[i] = HR[d] * g; this.w = (w + 1) & 1023;
      }
    }
    return true;
  }
}
export class OfflineAudioContext {
  constructor(ch, length, sampleRate) { this.length = length; this.sampleRate = sampleRate; this.currentTime = 0; this.state = 'running'; this.nodes = []; this.tmp = new Float32Array(CHUNK); this.destination = this.make(Knot); OfflineAudioContext.last = this; }
  make(C) { const n = new C(this); if (C !== Source) this.nodes.push(n); return n; }
  createGain() { return new Gain(this); }
  createBufferSource() { return new Source(this); }
  createStereoPanner() { return this.make(Panner); }
  createBiquadFilter() { return this.make(Biquad); }
  createConvolver() { return this.make(Room); }
  createDynamicsCompressor() { return this.make(Brake); }
  createWaveShaper() { return this.make(Shaper); }
  // everything that was asked for, written down: [left, right]
  async render(seconds = this.length / this.sampleRate, rest = null) { const n = Math.min(this.length, Math.ceil(seconds * this.sampleRate)), o = [new Float32Array(n), new Float32Array(n)]; for (let c = 0; c * CHUNK < n; c++) { const at = c * CHUNK, m = Math.min(CHUNK, n - at); if (rest && c % 128 === 127) await rest(); if (this.destination.run(c)) for (let h = 0; h < 2; h++) o[h].set(this.destination.out[h].subarray(0, m), at); } return o; }
}
// a sound file with 16 bits
export function wav(ch, sr, gain = 1) {
  const n = ch[0].length, C = ch.length, d = Buffer.alloc(44 + n * 2 * C);
  d.write('RIFF', 0); d.writeUInt32LE(36 + n * 2 * C, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(C, 22); d.writeUInt32LE(sr, 24); d.writeUInt32LE(sr * 2 * C, 28); d.writeUInt16LE(2 * C, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(n * 2 * C, 40);
  for (let i = 0; i < n; i++) for (let h = 0; h < C; h++) d.writeInt16LE(Math.round(Math.max(-1, Math.min(1, ch[h][i] * gain)) * 32767), 44 + (i * C + h) * 2);
  return d;
}
