// ───────── ink and pigments: the whole picture is painted on one sheet of old paper
// Colours here are colours on the screen (0 to 1), not light. Fire at night may go above 1, then it glows.
const PIG = {
  vermilion: [0.87, 0.2, 0.09],
  gold: [0.94, 0.66, 0.15],
  malachite: [0.1, 0.56, 0.41],
  rose: [0.87, 0.28, 0.45],
  indigo: [0.15, 0.31, 0.64],
  ink: [0.13, 0.12, 0.13], // rewards from the weapon book
  pearl: [0.93, 0.9, 0.84],
  heal: [0.07, 0.55, 0.26], // the green of everything that heals: greener than malachite and jade, in every place the same
};
const PIGS = [PIG.vermilion, PIG.gold, PIG.malachite, PIG.rose, PIG.indigo]; // same order as COL
// a name ('gold'), or a colour triple: then the nearest pigment
function pigment(c) {
  if (typeof c === 'string') return PIG[c] || PIG.vermilion;
  const k = COL.indexOf(c);
  if (k >= 0) return PIGS[k];
  const m = max(c[0], c[1], c[2]) || 1;
  let b = 9,
    o = PIGS[0];
  COL.forEach((q, i) => {
    const d = hypot(c[0] / m - q[0], c[1] / m - q[1], c[2] / m - q[2]);
    if (d < b) {
      b = d;
      o = PIGS[i];
    }
  });
  return o;
}

// ───────── the gunpowder: one long brush stroke
const LMAX = 4200, // the last line of the last night may be endless
  lnD = new Float32Array(LMAX * 2 * 6),
  lnB = gl.createBuffer(),
  lnV = gl.createVertexArray();
gl.bindVertexArray(lnV);
gl.bindBuffer(gl.ARRAY_BUFFER, lnB);
gl.bufferData(gl.ARRAY_BUFFER, lnD, gl.DYNAMIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0);
gl.enableVertexAttribArray(1);
gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);
gl.bindVertexArray(null);
const pLine = prog(
  `layout(location=0) in vec4 a;layout(location=1) in vec2 b;uniform mat4 uVP;out vec4 v;out vec2 g;void main(){v=vec4(a.z,a.w,b);g=a.xy;gl_Position=uVP*vec4(a.x,.06,a.y,1);}`,
  `in vec4 v;in vec2 g;uniform sampler2D uDet;uniform float uNit,uAl,uT,uGold;out vec4 o;void main(){if(v.z<0.)discard;float r=abs(v.x);vec4 n=texture(uDet,vec2(v.y*.021,v.x*.09+floor(v.y*.02)*.3)),e=texture(uDet,g*.13);
 float dry=smoothstep(.18,1.,v.z),a=smoothstep(1.,.80,r+(e.r-.5)*.7);a*=1.-smoothstep(.62-.42*dry,.72-.30*dry,n.b)*(.25+.75*dry);a*=.94;if(a<.01)discard;
 // gold, with a dark rim so that it stands on every ground. The longer line of the recipe (uGold) shines more
 vec3 c=mix(vec3(.95,.62,.08),vec3(1.55,.94,.26),uNit)*(.80+.40*e.b)*(1.+.35*uGold);c+=vec3(.30,.24,.10)*smoothstep(.55,.72,n.r)*(1.-r);c=mix(c,mix(vec3(.24,.13,.03),vec3(.34,.17,.04),uNit),smoothstep(.56,.76,r+(e.r-.5)*.25));c=mix(c,vec3(2.6,1.7,.7),v.w);o=vec4(c,1)*a*uAl;}`,
);
let lnN = 0;
function buildLine() {
  lnN = 0;
  const put = (p, dead, hot) => {
    const n = p.length;
    if (n < 2) return;
    const total = p[n - 1][3] ?? 0;
    for (let k = 0; k < n && lnN < LMAX - 2; k++) {
      const a = p[max(0, k - 1)],
        b = p[min(n - 1, k + 1)],
        q = p[k];
      let tx = b[0] - a[0],
        tz = b[1] - a[1];
      const l = hypot(tx, tz) || 1,
        s = q[3] ?? k * STEP,
        w = 0.3 * (dead ? 1 : 1 + 0.75 * (line.gold || 0)) * (0.75 + 0.4 * sin(s * 0.9) * sin(s * 0.37 + 1)) * min(1, 0.35 + (n - 1 - k) * 0.12),
        heat = hot || (!dead && line.fire ? clamp(1 - (s - line.fire.s) / 5, 0, 1) ** 2 : 0), // just ahead of the flame the powder already glows
        age = dead ? 0 : clamp((total - s) / line.max, 0, 1),
        cut = (!q[2] && k) || (k + 1 < n && !p[k + 1][2]) ? -1 : age;
      tx /= l;
      tz /= l;
      const o = lnN * 12;
      lnD[o] = q[0] - tz * w;
      lnD[o + 1] = q[1] + tx * w;
      lnD[o + 2] = -1;
      lnD[o + 3] = s;
      lnD[o + 4] = dead ? 0 : cut;
      lnD[o + 5] = heat;
      lnD[o + 6] = q[0] + tz * w;
      lnD[o + 7] = q[1] - tx * w;
      lnD[o + 8] = 1;
      lnD[o + 9] = s;
      lnD[o + 10] = dead ? 0 : cut;
      lnD[o + 11] = heat;
      lnN++;
    }
  };
  put(line.pts);
  const parts = [[0, lnN]];
  for (const b of burns)
    if (b.up < 0.05) {
      const from = lnN,
        ps = b.poly.map((p, i) => [p[0], p[1], 1, i * STEP]);
      ps.push([b.poly[0][0], b.poly[0][1], 1, ps.length * STEP]);
      put(ps, true, b.t / b.dur);
      parts.push([from, lnN - from]);
    }
  return parts;
}
on(
  'drawClear',
  (C) => {
    const parts = buildLine();
    if (!lnN) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, lnB);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, lnD, 0, lnN * 12);
    gl.bindVertexArray(lnV);
    pLine.use({ uVP: C.uVP, uDet: 3, uNit: C.uNit, uT: clk, uAl: 1, uGold: line.gold || 0 });
    for (const [a, n] of parts) if (n > 1) gl.drawArrays(gl.TRIANGLE_STRIP, a * 2, n * 2);
    // and once more, thin, over the heads of the crowd: the own line is never lost
    gl.disable(gl.DEPTH_TEST);
    pLine.use({ uAl: giants.length ? 0.95 : 0.42 }); // under a giant it would be lost
    for (const [a, n] of parts) if (n > 1) gl.drawArrays(gl.TRIANGLE_STRIP, a * 2, n * 2);
    gl.enable(gl.DEPTH_TEST);
  },
  -5,
);
