// ───────── picture buffers
// For tests: what does each part of a picture cost on the graphics chip? gpu.on = true, later gpu.report() (milliseconds)
const gpu = {
  on: false,
  ext: null,
  q: null,
  open: [],
  sum: {},
  mark(name) {
    if (!this.on) return;
    const X = (this.ext ||= gl.getExtension('EXT_disjoint_timer_query_webgl2'));
    if (!X) return;
    if (this.q) gl.endQuery(X.TIME_ELAPSED_EXT);
    this.q = null;
    if (name) {
      this.q = gl.createQuery();
      gl.beginQuery(X.TIME_ELAPSED_EXT, this.q);
      this.open.push([name, this.q]);
    }
    while (this.open.length > 1 && gl.getQueryParameter(this.open[0][1], gl.QUERY_RESULT_AVAILABLE)) {
      const [n, q] = this.open.shift(),
        s = (this.sum[n] ||= [0, 0]);
      s[0] += gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6;
      s[1]++;
      gl.deleteQuery(q);
    }
  },
  report() {
    let t = 0;
    const o = Object.entries(this.sum).map(([k, [a, n]]) => ((t += a / n), `${k} ${(a / n).toFixed(2)}`));
    this.sum = {};
    return o.join('  ') + `  = ${t.toFixed(1)} ms`;
  },
};
function tex(w, h, f, filt, mip) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texStorage2D(gl.TEXTURE_2D, mip ? floor(Math.log2(max(w, h))) + 1 : 1, f, w, h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : filt);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function fbo(...t) {
  const f = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  t.forEach((x, k) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + k, gl.TEXTURE_2D, x, 0));
  if (t.length > 1) gl.drawBuffers(t.map((_, k) => gl.COLOR_ATTACHMENT0 + k));
  return f;
}
const bindT = (u, t) => {
  gl.activeTexture(gl.TEXTURE0 + u);
  gl.bindTexture(gl.TEXTURE_2D, t);
};
const LMS = 1024,
  tOcc = tex(1024, 1024, gl.R8, gl.LINEAR, true),
  fOcc = fbo(tOcc),
  tLM = tex(LMS, LMS, gl.RGBA16F, gl.LINEAR, true),
  tLD = tex(LMS, LMS, gl.RGBA16F, gl.LINEAR, true),
  fLM = fbo(tLM, tLD),
  tDec = tex(2048, 2048, gl.RGBA8, gl.LINEAR, true), // colour that has soaked into the paper, and stays
  tEmb = tex(2048, 2048, gl.R8, gl.LINEAR), // embers: only they fade
  fDec = fbo(tDec, tEmb),
  fEmb = fbo(tEmb),
  tDet = tex(1024, 1024, gl.RGBA8, gl.LINEAR, true),
  fDet = fbo(tDet);
const tSh = tex(2048, 2048, gl.DEPTH_COMPONENT24, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
const fSh = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, fSh);
gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tSh, 0);
const full = () => {
  gl.bindVertexArray(vNone);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
};
// the grain of everything: painted once
function paintDet() {
  gl.bindFramebuffer(gl.FRAMEBUFFER, fDet);
  gl.viewport(0, 0, 1024, 1024);
  pDet.use({});
  full();
  bindT(3, tDet);
  gl.generateMipmap(gl.TEXTURE_2D);
}
paintDet();
on('chipback', paintDet, -100);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
{
  const an = gl.getExtension('EXT_texture_filter_anisotropic');
  if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
}
// The canvas and the buffers are as large as the window and stay so: to change the size of a canvas costs 50 ms and more, a stumble that everybody feels.
// The battle is painted into a part of them, W × H (`scale`, see look/load.js), and the last pass stretches it over all, fullW × fullH.
let W = 0,
  H = 0,
  fullW = 0,
  fullH = 0,
  scale = 1,
  ms = 4,
  buf = null;
const sized = { w: 0, h: 0, nw: 0, nh: 0, t: 0 }; // the window for which the buffers were made, and the one that is asked for
function size(part = 1) {
  const d = min(2, devicePixelRatio || 1);
  let w = innerWidth * d,
    h = innerHeight * d;
  const k = min(1, sqrt(2.1e6 / (w * h))) * max(1, scale); // more than 1 only for a moment, to save a large picture (pages/moment.js)
  w = max(320, round2(w * k));
  h = max(200, round2(h * k));
  // While the window is being pulled to another size the old buffers are stretched over it; new ones come when it has been still for a moment.
  // New ones for every picture would ask the chip for some hundred megabytes sixty times a second.
  if (buf && scale <= 1 && (innerWidth !== sized.w || innerHeight !== sized.h)) {
    const t = performance.now();
    if (innerWidth !== sized.nw || innerHeight !== sized.nh) Object.assign(sized, { nw: innerWidth, nh: innerHeight, t });
    if (t - sized.t < 250) [w, h] = [fullW, fullH];
  }
  if (w !== fullW || h !== fullH || !buf) Object.assign(sized, { w: innerWidth, h: innerHeight });
  W = min(w, max(320, round2(w * part)));
  H = min(h, max(200, round2(h * part)));
  if (w === fullW && h === fullH && buf) return;
  fullW = cv.width = w;
  fullH = cv.height = h;
  if (buf) {
    gl.deleteRenderbuffer(buf.c);
    gl.deleteRenderbuffer(buf.d);
    gl.deleteTexture(buf.t);
    gl.deleteFramebuffer(buf.m);
    gl.deleteFramebuffer(buf.r);
    buf.b.forEach((b) => {
      gl.deleteTexture(b.t);
      gl.deleteFramebuffer(b.f);
    });
  }
  buf = { c: gl.createRenderbuffer(), d: gl.createRenderbuffer(), m: gl.createFramebuffer(), b: [] };
  gl.bindRenderbuffer(gl.RENDERBUFFER, buf.c);
  gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.RGBA16F, w, h);
  gl.bindRenderbuffer(gl.RENDERBUFFER, buf.d);
  gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.DEPTH_COMPONENT24, w, h);
  gl.bindFramebuffer(gl.FRAMEBUFFER, buf.m);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, buf.c);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, buf.d);
  buf.t = tex(w, h, gl.RGBA16F, gl.LINEAR);
  buf.r = fbo(buf.t);
  let a = w >> 1,
    b = h >> 1;
  for (let k = 0; k < 6 && b > 6; k++) {
    const t = tex(a, b, gl.R11F_G11F_B10F, gl.LINEAR);
    buf.b.push({ t, f: fbo(t), w: a, h: b });
    a = max(2, a >> 1);
    b = max(2, b >> 1);
  }
}
const round2 = (v) => Math.round(v / 2) * 2;
