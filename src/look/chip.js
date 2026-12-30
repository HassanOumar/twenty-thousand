// ───────── when the graphics chip lets go of everything. The browser says so with `webglcontextlost`: the driver has stood still, the laptop has changed
// its chip, or too many pages wanted too much. Every texture, buffer and program is gone then, and the browser gives an empty chip back a little later.
// `keeping(gl)` remembers how each thing was made, and `remake()` makes all of them again behind the same names, so no other file has to know about it.
// Only what was painted on the chip is lost: who paints something once, and not in every picture, paints it again on the event `chipback`.
const theChip = {
  lost: false,
  times: 0, // how often it has come back
  remake: null,
};
function keeping(gl) {
  if (!gl || !hasScreen) return gl;
  const G = WebGL2RenderingContext.prototype,
    raw = (name, ...a) => G[name].apply(gl, a),
    now = (o) => (o && o.now) || o, // the thing that stands behind an old name today
    all = new Set(), // everything that is alive: [the thing as the game knows it, how it was made]
    how = (o) => o && o.how,
    // what is bound and switched on just now
    bound = {},
    units = [],
    state = new Map(),
    caps = new Map(),
    ext = new Set();
  let unit = 0,
    vao = { attribs: [], index: null },
    noVao = vao;
  const put = (name, f) => (gl[name] = f);
  const thing = (kind, more) => {
    put('create' + kind, (...a) => {
      const o = raw('create' + kind, ...a);
      if (!o) return o;
      o.how = { kind, args: a, at: theChip.times, ...more() };
      all.add(o);
      return o;
    });
    put('delete' + kind, (o) => {
      if (!o) return;
      all.delete(o);
      if (o.now || o.how.at === theChip.times) raw('delete' + kind, now(o)); // else it went with the old chip
    });
  };
  thing('Texture', () => ({ target: 0, store: null, set: new Map(), data: new Map() }));
  thing('Buffer', () => ({ target: 0, data: null, use: 0, part: null }));
  thing('Renderbuffer', () => ({ store: null }));
  thing('Framebuffer', () => ({ parts: new Map(), draw: null }));
  thing('VertexArray', () => ({ attribs: [], index: null }));
  thing('Query', () => ({}));
  thing('Shader', () => ({ text: '' }));
  thing('Program', () => ({ shaders: [], places: [] }));

  // ── buffers. The numbers are kept by reference: they are the lists that the game holds anyway
  put('bindBuffer', (t, o) => {
    bound[t] = o;
    if (t === gl.ELEMENT_ARRAY_BUFFER) vao.index = o;
    if (o) o.how.target = t;
    raw('bindBuffer', t, now(o));
  });
  put('bufferData', (t, data, use, from, n) => {
    const h = how(bound[t]);
    if (h) {
      h.data = data;
      h.use = use;
      h.from = from || 0;
      h.n = n || 0;
      h.part = null;
    }
    from === undefined ? raw('bufferData', t, data, use) : raw('bufferData', t, data, use, from, n);
  });
  put('bufferSubData', (t, at, data, from, n) => {
    const h = how(bound[t]);
    if (h && !(ArrayBuffer.isView(h.data) && ArrayBuffer.isView(data) && h.data.buffer === data.buffer)) h.part = [at, data, from || 0, n || 0];
    G.bufferSubData.call(gl, t, at, data, from || 0, n || 0);
  });

  // ── textures
  put('activeTexture', (u) => {
    unit = u - gl.TEXTURE0;
    raw('activeTexture', u);
  });
  put('bindTexture', (t, o) => {
    (units[unit] ||= {})[t] = o;
    if (o) o.how.target = t;
    raw('bindTexture', t, now(o));
  });
  const here = (t) => how(units[unit] && units[unit][t]);
  for (const f of ['texStorage2D', 'texStorage3D', 'texImage2D', 'texImage3D'])
    put(f, (t, ...a) => {
      const h = here(t);
      if (h) h.store = [f, t, ...a];
      raw(f, t, ...a);
    });
  for (const f of ['texParameteri', 'texParameterf'])
    put(f, (t, k, v) => {
      const h = here(t);
      if (h) h.set.set(k, [f, t, k, v]);
      raw(f, t, k, v);
    });
  for (const f of ['texSubImage2D', 'texSubImage3D'])
    put(f, (t, ...a) => {
      const h = here(t);
      if (h) h.data.set(a.slice(0, f === 'texSubImage2D' ? 3 : 4).join(), [f, t, ...a, align]);
      raw(f, t, ...a);
    });
  let align = 4;
  put('pixelStorei', (k, v) => {
    if (k === gl.UNPACK_ALIGNMENT) align = v;
    raw('pixelStorei', k, v);
  });

  // ── lists of corners
  put('bindVertexArray', (o) => {
    vao = o ? o.how : noVao;
    raw('bindVertexArray', now(o));
  });
  const attrib = (k) => (vao.attribs[k] ||= { on: false, div: 0, at: null });
  put('enableVertexAttribArray', (k) => {
    attrib(k).on = true;
    raw('enableVertexAttribArray', k);
  });
  put('disableVertexAttribArray', (k) => {
    attrib(k).on = false;
    raw('disableVertexAttribArray', k);
  });
  for (const f of ['vertexAttribPointer', 'vertexAttribIPointer'])
    put(f, (k, ...a) => {
      attrib(k).at = [f, bound[gl.ARRAY_BUFFER], a];
      raw(f, k, ...a);
    });
  put('vertexAttribDivisor', (k, n) => {
    attrib(k).div = n;
    raw('vertexAttribDivisor', k, n);
  });

  // ── what one paints into
  put('bindRenderbuffer', (t, o) => {
    bound[t] = o;
    raw('bindRenderbuffer', t, now(o));
  });
  for (const f of ['renderbufferStorage', 'renderbufferStorageMultisample'])
    put(f, (t, ...a) => {
      const h = how(bound[t]);
      if (h) h.store = [f, t, ...a];
      raw(f, t, ...a);
    });
  put('bindFramebuffer', (t, o) => {
    if (t === gl.FRAMEBUFFER) bound[gl.DRAW_FRAMEBUFFER] = bound[gl.READ_FRAMEBUFFER] = o;
    else bound[t] = o;
    raw('bindFramebuffer', t, now(o));
  });
  const frameAt = (t) => how(bound[t === gl.FRAMEBUFFER ? gl.DRAW_FRAMEBUFFER : t]);
  put('framebufferTexture2D', (t, part, kind, o, level) => {
    const h = frameAt(t);
    if (h) h.parts.set(part, ['framebufferTexture2D', o, kind, level]);
    raw('framebufferTexture2D', t, part, kind, now(o), level);
  });
  put('framebufferRenderbuffer', (t, part, kind, o) => {
    const h = frameAt(t);
    if (h) h.parts.set(part, ['framebufferRenderbuffer', o, kind]);
    raw('framebufferRenderbuffer', t, part, kind, now(o));
  });
  put('drawBuffers', (l) => {
    const h = frameAt(gl.FRAMEBUFFER);
    if (h) h.draw = l;
    raw('drawBuffers', l);
  });

  // ── programs
  put('shaderSource', (o, text) => {
    o.how.text = text;
    raw('shaderSource', now(o), text);
  });
  put('attachShader', (p, o) => {
    p.how.shaders.push([o.how.args[0], o.how.text]);
    raw('attachShader', now(p), now(o));
  });
  put('getUniformLocation', (p, name) => {
    const l = raw('getUniformLocation', now(p), name);
    if (l) p.how.places.push([l, name]);
    return l;
  });
  for (const f of [
    'compileShader',
    'linkProgram',
    'getShaderParameter',
    'getShaderInfoLog',
    'getProgramParameter',
    'getProgramInfoLog',
    'getActiveUniform',
  ])
    put(f, (o, ...a) => raw(f, now(o), ...a));
  let using = null;
  put('useProgram', (p) => {
    using = p;
    raw('useProgram', now(p));
  });
  // questions
  for (const f of ['getQueryParameter']) put(f, (o, ...a) => raw(f, now(o), ...a));
  put('beginQuery', (t, o) => raw('beginQuery', t, now(o)));
  put('getExtension', (name) => {
    ext.add(name);
    return raw('getExtension', name);
  });

  // ── what is switched on
  for (const f of ['enable', 'disable'])
    put(f, (c) => {
      caps.set(c, f);
      raw(f, c);
    });
  for (const f of [
    'blendFunc',
    'blendFuncSeparate',
    'blendEquation',
    'depthFunc',
    'depthMask',
    'colorMask',
    'cullFace',
    'frontFace',
    'clearColor',
    'polygonOffset',
  ])
    put(f, (...a) => {
      state.set(f, a);
      raw(f, ...a);
    });

  // ── all of it once more, the parts before what is put together from them
  theChip.remake = () => {
    for (const n of ext) raw('getExtension', n);
    raw('pixelStorei', gl.UNPACK_ALIGNMENT, align);
    const each = (kind, f) => {
      for (const o of all)
        if (o.how.kind === kind) {
          o.now = raw('create' + kind, ...o.how.args);
          f(o.now, o.how, o);
        }
    };
    each('Texture', (o, h) => {
      if (!h.target) return;
      raw('bindTexture', h.target, o);
      if (h.store) raw(...h.store);
      for (const a of h.set.values()) raw(...a);
      for (const a of h.data.values()) {
        raw('pixelStorei', gl.UNPACK_ALIGNMENT, a[a.length - 1]);
        raw(...a.slice(0, -1));
      }
      raw('pixelStorei', gl.UNPACK_ALIGNMENT, align);
    });
    raw('bindVertexArray', null);
    each('Buffer', (o, h) => {
      if (!h.target || h.data === null) return;
      raw('bindBuffer', h.target, o);
      typeof h.data === 'number' ? raw('bufferData', h.target, h.data, h.use) : raw('bufferData', h.target, h.data, h.use, h.from, h.n);
      if (h.part) raw('bufferSubData', h.target, ...h.part);
      raw('bindBuffer', h.target, null);
    });
    each('Renderbuffer', (o, h) => {
      raw('bindRenderbuffer', gl.RENDERBUFFER, o);
      if (h.store) raw(...h.store);
    });
    each('Framebuffer', (o, h) => {
      raw('bindFramebuffer', gl.FRAMEBUFFER, o);
      for (const [part, [f, x, kind, level]] of h.parts)
        f === 'framebufferTexture2D' ? raw(f, gl.FRAMEBUFFER, part, kind, now(x), level) : raw(f, gl.FRAMEBUFFER, part, kind, now(x));
      if (h.draw) raw('drawBuffers', h.draw);
    });
    const corners = (h) => {
      h.attribs.forEach((a, k) => {
        if (a.at) {
          raw('bindBuffer', gl.ARRAY_BUFFER, now(a.at[1]));
          raw(a.at[0], k, ...a.at[2]);
        }
        raw(a.on ? 'enableVertexAttribArray' : 'disableVertexAttribArray', k);
        raw('vertexAttribDivisor', k, a.div);
      });
      raw('bindBuffer', gl.ELEMENT_ARRAY_BUFFER, now(h.index));
    };
    corners(noVao);
    each('VertexArray', (o, h) => {
      raw('bindVertexArray', o);
      corners(h);
    });
    raw('bindVertexArray', null);
    each('Query', () => {});
    // all programs are begun before the first one is asked for: the chip builds several at once
    each('Program', (o, h) => {
      for (const [kind, text] of h.shaders) {
        const s = raw('createShader', kind);
        raw('shaderSource', s, text);
        raw('compileShader', s);
        raw('attachShader', o, s);
        raw('deleteShader', s);
      }
      raw('linkProgram', o);
    });
    for (const p of all) if (p.how.kind === 'Program') for (const [l, name] of p.how.places) l.now = raw('getUniformLocation', p.now, name);
    // the places of the uniforms have new names as well; before the first loss nobody pays for that
    if (!theChip.times++) for (const f of Object.getOwnPropertyNames(G)) if (/^uniform(\d|Matrix)/.test(f)) put(f, (l, ...a) => raw(f, now(l), ...a));
    for (const [c, f] of caps) raw(f, c);
    for (const [f, a] of state) raw(f, ...a);
    units.forEach((u, k) => {
      raw('activeTexture', gl.TEXTURE0 + k);
      for (const t in u) raw('bindTexture', +t, u[t] && all.has(u[t]) ? now(u[t]) : null);
    });
    raw('activeTexture', gl.TEXTURE0 + unit);
    raw('bindFramebuffer', gl.FRAMEBUFFER, null);
    raw('useProgram', now(using));
  };
  return gl;
}

// The night stands still, and what has been collected is written down at once. If the chip does not come back, the page says so.
function chipGone(e) {
  if (e) e.preventDefault(); // without this the browser never gives it back
  theChip.lost = true;
  save.now();
  pause();
  $('#err').textContent = 'One moment, the picture is coming back.';
  $('#err').style.display = 'flex';
  clearTimeout(theChip.wait);
  theChip.wait = setTimeout(() => {
    $('#err').innerHTML =
      '<div><p>The browser cannot paint the picture any more.<br>Your badges, paintings and records are safe.</p><button>Again <kbd>Enter</kbd></button></div>';
    $('#err button').onclick = () => location.reload();
    theChip.gaveUp = true;
  }, 14000);
}
function chipBack() {
  clearTimeout(theChip.wait);
  $('#err').style.display = 'none';
  safely(() => {
    theChip.remake();
    theChip.lost = false;
    load.warmed = null; // warm() builds the late programs again before the first picture
    load.asked.length = 0;
    load.open = null;
    emit('chipback');
  });
  if (theChip.lost) chipGone(); // it did not work out: the page says so after a moment
}
if (hasScreen) {
  $('#c').addEventListener('webglcontextlost', chipGone);
  $('#c').addEventListener('webglcontextrestored', chipBack);
  // meanwhile no key reaches the pages; when it has not come back, any key begins anew
  addEventListener(
    'keydown',
    (e) => {
      if (!theChip.lost) return;
      e.stopImmediatePropagation();
      if (theChip.gaveUp && /^(Enter|Space)$/.test(e.code)) location.reload();
    },
    true,
  );
}
