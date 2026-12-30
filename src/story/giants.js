// ───────── the first time a giant stands up: the picture goes down to the hero and looks up at it while the last ones climb on, and its name is written.
// The night goes on underneath, the player keeps walking, nobody touches the hero. Later the name alone is enough.
//   from: seconds after 'giantrise'   len   far: how many of its heights away   p: how steep (0 flat, 1.57 from above)   up: where we look, 0 its feet, 1 its head
const ENTRY = {
  _: { from: 3.1, len: 4.6, far: 2.5, p: 0.4, up: 0.44 },
  lion: { far: 3.2, up: 0.55 },
  wave: { far: 4.1, up: 0.6 },
  serpent: { far: 2.8, up: 0.5 },
  // he sits at the far end of the hall: one lamp after the other goes out, and there he is. Waits until he lifts his head
  emperor: {
    ready: (g) => g.mode !== 'rise' || g.seated > g.max * 0.5,
    len: 9,
    tall: 36,
    far: 1.95,
    p: 0.2,
    up: 0.45,
    mood: 'emperor',
    hall: true,
  },
};
const entrance = (() => {
  const v = { x: 0, z: 0, D: 0, p: 0, yaw: 0, y: 0 },
    from = { ...v };
  let g = null, // whom we look at
    k = 0, // 0 the view of the battle, 1 all the way there
    back = false,
    cut = null;
  const held = new Map(); // formations: where they stood when it began
  // where the camera of the battle would be now
  function usual() {
    turned(giantLean.x, giantLean.z, turn.yaw);
    return { x: hero.x + turned.x, z: hero.z + turned.z, D: clamp(wishD || 50, 44, 92) * zoom, p: 0.98 + turn.up, yaw: turn.yaw, y: 0 };
  }
  function there() {
    const o = { ...ENTRY._, ...ENTRY[g.kind] },
      a = o.hall ? 0 : atan2(hero.x - g.x, hero.z - g.z),
      h = o.tall ? o.tall * g.S : g.h || 17 * g.S,
      q = o.hall ? 0 : 0.22;
    return {
      x: lerp(g.x, hero.x, q),
      z: lerp(g.z, hero.z, q),
      D: max(h * o.far, 26),
      p: o.p,
      // a little round to its front, never so far that left and right change
      yaw: abs(a) < 2 ? clamp(a, -0.5, 0.5) : 0,
      y: h * o.up,
    };
  }
  function lead(c, dt) {
    // `cut`: 0 or 1, the picture is black in between
    k = cut === null ? clamp(k + (back ? -dt / 0.8 : dt / 1.3), 0, 1) : back ? 0 : cut;
    const q = k * k * (3 - 2 * k),
      a = usual(),
      b = g.alive ? there() : from;
    if (g.alive) Object.assign(from, b);
    for (const n in v) c[n] = v[n] = lerp(a[n], b[n], q);
    if (back && k <= 0) {
      camLead = null;
      cam.y = 0;
      g = null;
    }
  }
  // Nobody uses the moment when the player looks somewhere else: the soldiers round the hero stop and leave a little room.
  on('step', (dt) => {
    if (!g || state !== 'play') return;
    hero.inv = max(hero.inv, 1);
    // formations wait where they are, those too near walk back (watchBodies does it for the first seconds, giants/bodies.js)
    if (g.mode !== 'rise' || g.t >= HUSH)
      for (const f of drills) {
        const p = held.get(f) || [f.x, f.z],
          dx = p[0] - hero.x,
          dz = p[1] - hero.z,
          d = hypot(dx, dz) + 0.01;
        if (d < 8 + (f.r || 4)) ((p[0] += (dx / d) * 4 * dt), (p[1] += (dz / d) * 4 * dt));
        held.set(f, p);
        [f.x, f.z] = p;
        f.t -= dt;
        f.mt -= dt;
      }
    near(hero.x, hero.z, 26, (i, dx, dz, d) => {
      if (st[i] !== 1 || dead[i]) return;
      if (!fm[i]) {
        mood[i] = STAND;
        daze[i] = max(daze[i], 0.3 + sd[i] * 0.6);
      }
      if (d > 7) return;
      const q = (4.5 * dt) / (d + 0.01);
      px[i] = clamp(px[i] + dx * q, 1 - HALF, HALF - 1);
      pz[i] = clamp(pz[i] + dz * q, 1 - HALF, HALF - 1);
      ph[i] += dt * 8;
    });
  });
  // the statue of the pit and the giants also ask for the camera, in every step: after them, so that it stays here
  on('step', () => g && (camLead = lead), 60);
  on('reset', () => {
    if (g && camLead === lead) camLead = null;
    g = null;
  });
  return {
    of(giant) {
      g = giant;
      back = false;
      k = 0;
      cut = null;
      held.clear();
      camLead = lead;
    },
    cut(v) {
      cut = v;
    },
    over() {
      back = true;
    },
    get on() {
      return !!g;
    },
    get g() {
      return g;
    },
  };
})();
// one scene for every kind, made when it is needed
function giantScene(g) {
  const o = { ...ENTRY._, ...ENTRY[g.kind] },
    first = !o.hall && !save.get('tale.said.climb', false); // the first giant ever: what it is made of
  if (first) {
    o.len += 1.4;
    save.set('tale.said.climb', true);
  }
  return o.hall
    ? throneScene(g, o)
    : {
        title: g.name,
        mood: o.mood || 'giant',
        len: o.len,
        live: true, // the world runs
        soft: true,
        // a long name takes two lines
        say: [
          [
            1.1,
            o.len - 0.9,
            g.name.length > 14 ? g.name.replace(/ (?=\S+$)/, '|') : g.name,
            { at: [0.19, g.name.length > 14 ? 0.23 : 0.18], size: 96, dark: day().nit > 0.45, halo: day().nit > 0.45 ? '#0c0a10' : brush.PAPER },
          ],
        ],
        cues: [
          ...(o.cues ? o.cues(g) : [[o.len - 0.8, () => entrance.over()]]),
        ],
        start(P) {
          P.night(day().nit);
          entrance.of(g);
        },
        left: () => entrance.over(),
        draw(P) {
          P.world(1);
          P.hole(0.5, 0.5, 9);
        },
      };
}
// the lamps go out from the edge of the picture towards the hero; black; then the lamps before the throne are lit again, two by two
function throneScene(g, o) {
  const lit = pl.lamps.filter((l) => l.on && !l.down),
    near = (l) => hypot(l.x - hero.x, l.z - hero.z),
    out = lit.filter((l) => near(l) < 62).sort((a, b) => near(b) - near(a)),
    up = pl.lamps.filter((l) => !l.down && l.z < g.z + 70 && abs(l.x - g.x) < 60).sort((a, b) => b.z - a.z || abs(a.x) - abs(b.x)),
    IN = 2.4,
    LAST = o.len - 0.9;
  let gone = 0,
    there = 0;
  const all = () => {
    entrance.over();
    for (const l of lit) l.on = !l.down;
  };
  return {
    title: g.name,
    mood: o.mood,
    len: o.len,
    live: true,
    soft: true,
    // the name and the heavy stroke come when he lifts his head
    pace: (t) => (t > 3.8 && t < 4 && g.mode === 'rise' && g.t < 11 ? 0.04 : 1),
    say: [[5, LAST - 0.1, g.name, { at: [0.5, 0.86], size: 130, dark: true, halo: '#0c0a10' }]],
    cues: [[4, () => emit('tale', { name: 'giant-emperor', mood: 'emperor', len: 1.4 })], [4.4, () => emit('taletheme', { who: 'emperor', len: 4 })], [LAST + 0.35, all]], // prettier-ignore
    start(P) {
      P.night(1);
      entrance.of(g);
      entrance.cut(0);
      stepBack(o.len + 1, 9); // the blocks too
    },
    left: all,
    draw(P, t) {
      while (gone < out.length && gone < (out.length * t) / 1.4) {
        out[gone].on = false;
        if (gone++ % 5 === 0) snd.play('lampout', { v: 0.5 });
      }
      if (t > IN) while (there < up.length && there < (up.length * (t - IN)) / 1.8) plLight(up[there++]);
      if (t > IN - 0.25) {
        entrance.cut(1);
        if (!there) for (const l of lit) l.on = false;
      }
      P.world(1);
      const open = min(1 - sm(1.6, IN - 0.3, t) + sm(IN, IN + 1, t), 1 - sm(LAST - 0.1, LAST + 0.3, t) + sm(LAST + 0.4, o.len, t));
      P.hole(0.5, 0.5, 3.2 * open - 0.4, 0.5);
      if (open < 1) P.fill([[-30, -20], [-30, 20], [30, 20], [30, -20]], { ink: 3, key: 0, body: -1 }); // prettier-ignore
    },
  };
}
on('giantrise', (g) => {
  if (g.toy) return; // in the last fight he builds one toy after the other (giants/toys.js) and says something himself: no name, no entrance
  const o = { ...ENTRY._, ...ENTRY[g.kind] },
    id = 'giant-' + g.kind;
  const come = () => {
    if (o.ready && !o.ready(g) && g.alive) return setT('entrance', 0.2, come);
    if (!g.alive || state !== 'play' || !hasScreen || botOn) return;
    // the first time, once in the whole game; not while something else holds the camera
    if (stage.auto && !taleSeen(id) && !stage.on && (o.hall ? inPlace('palace') : hypot(hero.x - g.x, hero.z - g.z) < 60)) {
      tales[id] = giantScene(g);
      stage.play(id);
    } else say(g.name);
  };
  setT('entrance', o.ready ? 0.3 : o.from, come);
});
