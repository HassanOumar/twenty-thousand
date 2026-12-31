// ───────── the six places (and the two nights beyond) as small paintings for the scroll, each in its own old technique.
// They are caves (pages/caves.js paints the rock round them), and what looks like a land in them was made by hand: hills of board with struts behind them, a moon on a rope.
// Every scene is written once and can be shown in three states: 0 a pale outline (not reached), 1 only ink, 2 with its colours (won).
// Units: 1300 wide, 1000 high. The way of gunpowder comes in at the left at y 870 and leaves at the right at y 870.
const PIGMENT = {
  ink: '#1d1714',
  soot: '#4a423b',
  grey: '#857b6e',
  pale: '#b5ab98',
  paper: '#efe3c8',
  snow: '#fbf6ea',
  vermilion: '#c5341c',
  gold: '#c8942f',
  leaf: '#e6bd5c',
  malachite: '#3d8a68',
  jade: '#7db796',
  azurite: '#2c5c8c',
  sky: '#9dbccb',
  indigo: '#222b4a',
  rose: '#c75a6c',
  ochre: '#c18a4c',
  clay: '#a8643c',
  lacquer: '#171113',
};
const scenes = (() => {
  function painter(g, state, seed) {
    const r = brush.rng(seed);
    let n = seed * 53;
    const cache = {};
    // in the ink state every pigment becomes a warm grey of the same darkness
    const tone = (c) => {
      const h = PIGMENT[c] || c;
      if (state === 2) return h;
      return (cache[h] ||= (() => {
        const v = parseInt(h.slice(1), 16),
          l = ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255,
          m = [lerp(26, 246, l), lerp(21, 235, l), lerp(18, 212, l)];
        return `rgb(${m.map((x) => x | 0)})`;
      })());
    };
    const P = {
      g,
      r,
      state,
      tone,
      rr: (a, b) => a + (b - a) * r(),
      line(pts, w, o = {}) {
        n++;
        if (state === 0) {
          if (o.fine) return;
          brush.stroke(g, pts.map((p) => [p[0], p[1], min(5, 1.5 + (w * (p[2] ?? 1)) / 7)]), { col: PIGMENT.pale, seed: n, dry: 0.5, alpha: 0.75 });
        } else brush.stroke(g, pts.map((p) => [p[0], p[1], w * (p[2] ?? 1)]), { seed: n, dry: 0.4, ...o, col: tone(o.col || 'ink') });
      },
      wash(poly, col, alpha, spread) {
        n++;
        if (state) brush.wash(g, poly, tone(col), alpha, n, spread);
      },
      blob(x, y, a, b, col, alpha, spread = 1) {
        const p = [];
        for (let k = 0; k < 9; k++) p.push([x + cos((k / 9) * TAU) * a * P.rr(0.85, 1.15), y + sin((k / 9) * TAU) * b * P.rr(0.85, 1.15)]);
        P.wash(p, col, alpha, spread);
      },
      // a flat shape with a sharp edge
      fill(poly, col, alpha = 1, edge = false) {
        g.beginPath();
        poly.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
        g.closePath();
        if (state === 0) {
          if (edge === 'none') return;
          g.strokeStyle = PIGMENT.pale;
          g.lineWidth = 2.2;
          g.globalAlpha = 0.7;
          g.stroke();
        } else {
          g.fillStyle = tone(col);
          g.globalAlpha = alpha;
          g.fill();
        }
        g.globalAlpha = 1;
      },
      // a hill whose foot is lost in mist
      // o.board: how high the ground is on which it stands as a painted board, with its struts. o.back: one sees it from behind
      hill(x0, x1, foot, high, col, alpha, o = {}) {
        if (o.board) P.struts(x0, x1, foot, o.board);
        const p = [],
          s = o.seed ?? n++ * 3.1,
          m = 26;
        for (let k = 0; k <= m; k++) {
          const t = k / m,
            q = Math.pow(sin(PI * t), o.sharp ?? 1.1);
          p.push([lerp(x0, x1, t), foot - high * q * (0.62 + 0.55 * brush.n1(s + t * (o.rough ?? 5))) - (k % 2) * high * 0.012]);
        }
        if (state) {
          const v = g.createLinearGradient(0, foot - high, 0, foot),
            c = tone(col);
          g.save();
          g.globalAlpha = alpha;
          v.addColorStop(0, c);
          v.addColorStop(0.45, c);
          v.addColorStop(1, o.board ? c : 'rgba(239,227,200,0)');
          g.fillStyle = v;
          g.beginPath();
          g.moveTo(x0, foot);
          p.forEach((q) => g.lineTo(q[0], q[1]));
          g.lineTo(x1, foot);
          g.fill();
          g.restore();
        }
        if (o.line !== 0) P.line(p.map((q, k) => [q[0], q[1], (k === 0 || k === m ? 0.2 : 0.5 + brush.n1(s + k * 0.7)) * 1]), o.line ?? 7, { col: o.edge || 'ink', dry: 0.6, alpha: o.lineAlpha ?? 0.9 });
        if (o.board) P.line([[x0, foot, 0.6], [(x0 + x1) / 2, foot + 2, 1], [x1, foot, 0.6]], 6, { col: o.edge || 'ink', dry: 0.3 });
        if (o.back) P.lattice(p, foot);
        // the folds of the rock
        const folds = state === 0 || o.back ? 0 : (o.folds ?? 9);
        for (let k = 0; k < folds; k++) {
          const i = 3 + ((r() * (m - 6)) | 0),
            a = p[i],
            side = i < m / 2 ? -1 : 1,
            l = high * P.rr(0.15, 0.42);
          P.line([[a[0], a[1] + 4, 0.7], [a[0] + side * l * 0.25, a[1] + l * 0.5, 1], [a[0] + side * l * 0.55, a[1] + l, 0.3]], P.rr(3, 7), { dry: 0.8, alpha: 0.4, col: o.edge || 'ink', fine: 1 });
        }
        return p;
      },
      // what holds a painted board: posts under it, and a prop on each side
      struts(x0, x1, foot, ground) {
        const n = max(2, Math.round((x1 - x0) / 120)),
          o = { col: 'ochre', dry: 0.3 };
        for (let k = 0; k <= n; k++) {
          const x = lerp(x0 + 26, x1 - 26, k / n);
          P.line([[x, foot - 8, 1], [x, ground, 1]], 10, o);
          if (k < n) P.line([[x, k % 2 ? foot : ground, 0.8], [lerp(x0 + 26, x1 - 26, (k + 1) / n), k % 2 ? ground : foot, 0.8]], 6, { ...o, fine: 1 });
        }
        const l = (x1 - x0) * 0.2;
        for (const [x, d] of [[x0, -1], [x1, 1]]) P.line([[x - d * l, foot - l * 1.15, 0.8], [x + d * 34, ground, 1]], 9, o);
      },
      // the back of a board: raw wood, nailed together
      lattice(p, foot) {
        const o = { col: 'clay', dry: 0.3 },
          x0 = p[0][0],
          x1 = p.at(-1)[0],
          top = (x) => {
            const k = clamp(((x - x0) / (x1 - x0)) * (p.length - 1), 0, p.length - 1.001),
              i = k | 0;
            return lerp(p[i][1], p[i + 1][1], k - i);
          },
          n = max(3, Math.round((x1 - x0) / 75)),
          at = (k) => lerp(x0, x1, k / n);
        for (let k = 1; k < n; k++) P.line([[at(k), top(at(k)) + 5, 1], [at(k), foot, 1]], 9, o);
        for (let k = 1; k < n - 1; k++) {
          const a = k % 2 ? at(k) : at(k + 1),
            b = k % 2 ? at(k + 1) : at(k);
          P.line([[a, foot - 4, 0.9], [b, top(b) + 12, 0.9]], 7, o);
        }
        for (const q of [0.3, 0.62]) {
          const y = lerp(foot, min(...p.map((v) => v[1])), q),
            l = p.filter((v) => v[1] < y);
          if (l.length > 1) P.line([[l[0][0] + 4, y, 1], [l.at(-1)[0] - 4, y + 2, 1]], 9, o);
        }
      },
      // from the ceiling
      rope(x, y, w = 5) {
        P.line([[x + 3, -60, 1], [x - 1, y * 0.5, 0.9], [x, y, 1]], w, { col: 'soot', dry: 0.15 });
      },
      // a sun or a moon: a round lamp on a rope, with a lid, ribs and a tassel
      lamp(x, y, s, col, rib = 'ochre') {
        P.rope(x, y - s);
        const c = Array.from({ length: 40 }, (_, k) => [x + cos((k / 40) * TAU) * s, y + sin((k / 40) * TAU) * s]);
        P.fill(c, col, 1);
        // it is lit wherever one can go, also where all else is only ink
        if (state === 1) {
          g.fillStyle = '#ffedbd';
          g.globalAlpha = 0.8;
          g.fill();
          g.globalAlpha = 1;
        }
        for (const q of [-0.62, 0, 0.62]) P.line(Array.from({ length: 9 }, (_, k) => [x + sin((k / 8) * PI) * s * q, y - cos((k / 8) * PI) * s * 0.97, 0.8]), max(3, s * 0.035), { col: rib, dry: 0.3, alpha: 0.65, fine: 1 });
        P.line([...c, c[0]].filter((_, k) => k % 4 === 0), max(4, s * 0.06), { dry: 0.25 });
        P.line([[x - s * 0.36, y - s * 0.97, 1], [x + s * 0.36, y - s * 0.97, 1]], s * 0.17, { dry: 0.1 });
        P.line([[x - s * 0.24, y + s, 1], [x + s * 0.24, y + s, 1]], s * 0.13, { dry: 0.1 });
        P.line([[x, y + s, 1], [x + 2, y + s * 1.34, 0.6]], s * 0.1, { col: 'vermilion', dry: 0.5 });
      },
      mist(x, y, w, h, alpha = 0.8) {
        if (!state) return;
        g.save();
        g.translate(x, y);
        g.scale(w, h);
        const v = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        v.addColorStop(0, `rgba(239,227,200,${alpha})`);
        v.addColorStop(0.55, `rgba(239,227,200,${alpha * 0.6})`);
        v.addColorStop(1, 'rgba(239,227,200,0)');
        g.fillStyle = v;
        g.fillRect(-1, -1, 2, 2);
        g.restore();
      },
      // one clay soldier, h high, standing at x, y
      man(x, y, h, col = 'ink', alpha = 1, lance = r() < 0.4) {
        g.save();
        g.globalAlpha = state ? alpha : 0.6;
        g.translate(x, y);
        g.scale(h, h);
        g.rotate((r() - 0.5) * 0.08);
        const w = P.rr(0.17, 0.2);
        g.beginPath();
        g.moveTo(-w * 0.8, -0.66);
        g.quadraticCurveTo(0, -0.74, w * 0.8, -0.66);
        g.lineTo(w * 1.15, 0);
        g.lineTo(-w * 1.15, 0);
        g.closePath();
        g.moveTo(0.11, -0.83);
        g.arc(0, -0.83, 0.115, 0, 7);
        g.rect(-0.03, -1.0, 0.07, 0.08);
        if (state) {
          g.fillStyle = tone(col);
          g.fill();
        } else {
          g.strokeStyle = PIGMENT.pale;
          g.lineWidth = 0.05;
          g.stroke();
        }
        if (lance) {
          g.strokeStyle = state ? tone(col) : PIGMENT.pale;
          g.lineWidth = 0.045;
          g.beginPath();
          g.moveTo(0.24, 0);
          g.lineTo(0.27, -1.35);
          g.stroke();
        }
        g.restore();
      },
      // a sack of paper snow, its mouth down
      sack(x, y, s) {
        for (const d of [-1, 1]) P.rope(x + d * 44 * s, y - 62 * s, 4);
        P.fill(pts([[x - 50 * s, y - 66 * s], [x, y - 52 * s], [x + 50 * s, y - 66 * s], [x + 66 * s, y - 8 * s], [x + 38 * s, y + 40 * s], [x + 13 * s, y + 52 * s], [x - 13 * s, y + 52 * s], [x - 38 * s, y + 40 * s], [x - 66 * s, y - 8 * s], [x - 50 * s, y - 66 * s]]), '#cdb288');
        // so full that it runs over
        P.fill(Array.from({ length: 17 }, (_, k) => [x + lerp(-54, 54, k / 16) * s, y - (60 + 30 * sin((k / 16) * PI) + 7 * (k % 2)) * s]), 'snow');
        P.line(Array.from({ length: 9 }, (_, k) => [x + lerp(-54, 54, k / 8) * s, y - (62 + 32 * sin((k / 8) * PI)) * s, 0.7]), 5, { col: 'soot', dry: 0.4, fine: 1 });
        for (let k = 0; k < (state ? 9 : 0); k++) P.fill([[-6, -2], [1, -6], [6, 2], [-1, 6]].map(([a, b]) => [x + a + sin(k * 2.4) * (8 + k * 5), y + 66 * s + k * 17 + b]), 'snow');
        P.line([[x - 50 * s, y - 66 * s, 1], [x - 66 * s, y - 8 * s, 1], [x - 38 * s, y + 40 * s, 1], [x - 13 * s, y + 54 * s, 1]], 6);
        P.line([[x + 50 * s, y - 66 * s, 1], [x + 66 * s, y - 8 * s, 1.2], [x + 38 * s, y + 40 * s, 1], [x + 13 * s, y + 54 * s, 1]], 7);
        P.line([[x - 28 * s, y - 40 * s, 0.4], [x - 34 * s, y, 1], [x - 16 * s, y + 34 * s, 0.4]], 5, { fine: 1, alpha: 0.6 });
        P.line([[x + 24 * s, y - 44 * s, 0.4], [x + 30 * s, y - 6 * s, 1], [x + 14 * s, y + 34 * s, 0.4]], 5, { fine: 1, alpha: 0.6 });
        P.line([[x - 21 * s, y + 50 * s, 1], [x + 21 * s, y + 50 * s, 1]], 9, { col: 'vermilion', dry: 0.1 });
      },
      // a firework that has soaked into the paper
      bloom(x, y, s, col, alpha = 0.75) {
        if (state < 2) return;
        P.blob(x, y, s * 0.55, s * 0.5, col, alpha * 0.45, 1.3);
        const k = 13 + ((r() * 8) | 0);
        for (let i = 0; i < k; i++) {
          const a = (i / k) * TAU + r() * 0.2,
            l = s * P.rr(0.75, 1.15);
          P.line([[x + cos(a) * s * 0.25, y + sin(a) * s * 0.25, 0.3], [x + cos(a) * l * 0.7, y + sin(a) * l * 0.7, 1], [x + cos(a) * l, y + sin(a) * l, 0.5]], s * 0.075, { col, dry: 0.7, alpha });
        }
      },
    };
    return P;
  }

  const draw = {
    // black ink wash: ranks in their trenches, a pine, mountains lost in mist
    pit(P) {
      const { g, r } = P;
      P.lamp(...scenes.lamp.pit, 68, 'snow');
      P.hill(620, 960, 440, 215, 'pale', 1, { line: 5, folds: 4, seed: 3, board: 505 });
      P.hill(880, 1290, 462, 250, 'grey', 1, { line: 7, folds: 8, seed: 11, board: 530 });
      // this one is seen from behind
      P.hill(40, 360, 520, 210, 'ochre', 0.75, { line: 7, seed: 20, board: 590, back: 1 });
      // walls of earth between the ranks, running away from us
      const van = [700, 250],
        at = (u, v) => {
          const q = 1 / (1 + v * 1.25);
          return [lerp(van[0], 650 + u * 900, q), 480 + (850 - 480) * ((q - 0.32) / 0.68) + 20, q];
        };
      for (let c = -2; c <= 2; c++)
        for (let v = 11; v >= 0; v--)
          for (let k = 0; k < 6; k++) {
            const [x, y, q] = at((c + (k + 0.5) / 7.6 - 0.4) * 0.27, v / 7.4 + r() * 0.01);
            if (hypot((x - 650) / 1.9, y - 735) < 62) continue; // the ring that was burnt into them
            P.man(x + (r() - 0.5) * 4, y, 74 * q, P.state === 2 && r() < 0.1 ? 'clay' : 'ink', clamp(0.35 + q * 0.75, 0, 0.95));
          }
      for (let c = -2; c <= 3; c++) {
        const u = (c - 0.5) * 0.27,
          a = at(u, 0),
          b = at(u, 0.8),
          e = at(u, 1.55);
        P.line([[a[0], a[1], 1], [b[0], b[1], 0.6], [e[0], e[1], 0.25]], 17, { dry: 0.75, alpha: 0.8 });
      }
      P.bloom(640, 720, 100, 'vermilion', 0.8);
      P.bloom(560, 760, 46, 'gold');
      P.bloom(745, 690, 58, 'rose');
      P.bloom(820, 760, 34, 'malachite');
      // the pine at the edge
      P.line([[1040, 668, 0.8], [1106, 640, 1], [1172, 672, 0.8]], 11, { col: 'ochre', dry: 0.2 });
      P.line([[1102, 660, 1], [1080, 560, 0.9], [1098, 470, 0.7], [1040, 380, 0.55], [1010, 330, 0.3]], 26, { dry: 0.5 });
      for (const [x, y, s] of [[1005, 322, 62], [1075, 372, 56], [950, 372, 48], [1106, 455, 48], [1030, 440, 40]]) {
        P.blob(x, y, s, s * 0.34, 'soot', 0.35);
        for (let k = 0; k < (P.state ? 26 : 7); k++) {
          const a = PI + r() * PI,
            q = x + P.rr(-0.8, 0.8) * s;
          P.line([[q, y + 6, 0.6], [q + cos(a) * s * 0.4, y + 6 + sin(a) * s * 0.42, 0.3]], 4, { dry: 0.3 });
        }
      }
      P.wash([[0, 880], [300, 850], [700, 862], [1300, 846], [1300, 905], [600, 930], [0, 915]], 'grey', 0.25);
    },

    // blue and green mineral paint with gold lines
    river(P) {
      const { g, r } = P;
      const rock = (x0, x1, foot, high, a, b, seed) => {
        const p = P.hill(x0, x1, foot, high, b, 1, { line: 5, edge: P.state === 2 ? 'gold' : 'ink', folds: 10, seed, rough: 6, sharp: 0.8, board: foot + 62 });
        if (P.state) {
          g.save();
          g.beginPath();
          g.moveTo(x0, foot);
          p.forEach((q) => g.lineTo(q[0], q[1]));
          g.lineTo(x1, foot);
          g.clip();
          for (const [k, s] of [[0.28, 0.4], [0.5, 0.32], [0.72, 0.42]]) P.blob(lerp(x0, x1, k), foot - high * 0.72, (x1 - x0) * s * 0.42, high * 0.4, a, 0.75);
          g.restore();
        }
      };
      P.lamp(...scenes.lamp.river, 62, 'snow');
      rock(690, 1000, 440, 250, 'azurite', 'jade', 5);
      // one hill is turned round: behind the paint there is only wood
      P.hill(1040, 1290, 590, 300, 'ochre', 0.75, { line: 7, seed: 9, board: 668, back: 1 });
      rock(850, 1130, 520, 270, 'malachite', 'jade', 9);
      rock(30, 300, 600, 290, 'malachite', 'jade', 14);
      rock(230, 440, 590, 150, 'azurite', 'jade', 22);
      // the river comes down from between the hills
      const bank = [[640, 500], [560, 560], [700, 625], [900, 690], [760, 770], [420, 830], [200, 990]],
        other = [[760, 990], [980, 850], [1180, 760], [1090, 660], [860, 590], [780, 540], [700, 498]];
      P.fill([...pts(bank), ...pts(other)], 'sky', 0.55, 'none');
      P.line(bank.map((p, k) => [p[0], p[1], 0.3 + k * 0.16]), 9, { col: P.state === 2 ? 'gold' : 'ink' });
      P.line([...other].reverse().map((p, k) => [p[0], p[1], 0.3 + k * 0.16]), 9, { col: P.state === 2 ? 'gold' : 'ink' });
      for (let k = 0; k < 34; k++) {
        const t = r(),
          y = lerp(545, 940, t),
          x = lerp(650, 640, t) + (r() - 0.5) * lerp(90, 560, t) + sin(t * 5.4) * 190,
          l = lerp(16, 70, t);
        P.line([[x - l, y, 0.2], [x, y - 3, 1], [x + l, y + 1, 0.2]], 3, { col: P.state === 2 && r() < 0.5 ? 'snow' : 'azurite', fine: 1, alpha: 0.7 });
      }
      // the serpent, made of soldiers
      for (const [cx, cy, s] of [[540, 850, 62], [690, 838, 78], [860, 800, 64]]) {
        P.line([[cx - s, cy + 6, 0.8], [cx - s * 0.55, cy - s * 0.8, 1], [cx + s * 0.3, cy - s * 0.95, 1.1], [cx + s, cy + 4, 0.8]], s * 0.42, { dry: 0.35, col: 'indigo' });
        for (let k = 0; k < 10; k++) {
          const a = PI + ((k + 0.5) / 10) * PI;
          P.man(cx + cos(a) * s * 0.98, cy + sin(a) * s * 0.98 - 4, 24, 'ink', 0.9, false);
        }
      }
      P.line([[925, 800, 0.8], [980, 730, 1], [1040, 716, 1.2], [1086, 744, 0.4]], 34, { col: 'indigo' });
      // the bridge
      P.line([[250, 724, 1], [360, 662, 0.8], [470, 654, 0.8], [590, 712, 1]], 15, { col: 'clay' });
      P.line([[246, 700, 0.6], [360, 636, 0.6], [470, 628, 0.6], [594, 688, 0.6]], 6, { col: 'clay' });
      for (let k = 0; k < 8; k++) {
        const t = (k + 0.5) / 8,
          x = lerp(262, 580, t),
          y = 726 - sin(PI * clamp(t, 0.04, 0.96)) * 72;
        P.line([[x, y - 26, 1], [x, y + (k % 3 ? 4 : 66), 0.8]], 6, { col: 'clay' });
      }
      for (let k = 0; k < 3; k++) P.man(330 + k * 62, 668 - k * 5 + (k === 2 ? 4 : 0), 46, 'ink', 0.9, true);
      P.wash([[0, 880], [260, 868], [420, 880], [300, 940], [0, 930]], 'malachite', 0.4);
      P.wash([[1300, 850], [1080, 868], [940, 900], [1300, 930]], 'malachite', 0.4);
    },

    // red paper cut: one colour, everything else is cut out of it
    town(P) {
      const { g, r } = P,
        red = 'vermilion',
        cut = (f) => {
          g.save();
          if (P.state) {
            g.fillStyle = g.strokeStyle = PIGMENT.paper;
          } else {
            g.fillStyle = 'rgba(0,0,0,0)';
            g.strokeStyle = PIGMENT.pale;
            g.globalAlpha = 0.5;
          }
          g.lineCap = 'butt';
          f(g);
          g.restore();
        };
      const roof = (x, y, w, h) => {
        const p = [];
        const curl = w * 0.09;
        p.push([x - w / 2 - curl, y - h * 0.32]);
        for (let k = 0; k <= 8; k++) p.push([lerp(x - w / 2, x - w * 0.2, k / 8), y - h * Math.pow(k / 8, 1.7)]);
        for (let k = 8; k >= 0; k--) p.push([lerp(x + w / 2, x + w * 0.2, k / 8), y - h * Math.pow(k / 8, 1.7)]);
        p.push([x + w / 2 + curl, y - h * 0.32], [x + w / 2 + curl * 0.2, y + h * 0.12], [x - w / 2 - curl * 0.2, y + h * 0.12]);
        P.fill(p, red);
        cut((g) => {
          g.lineWidth = max(1.6, w * 0.011);
          for (let k = 1; k < 12; k++) {
            const t = k / 12;
            g.beginPath();
            g.moveTo(lerp(x - w * 0.19, x + w * 0.19, t), y - h * 0.9);
            g.quadraticCurveTo(lerp(x - w * 0.24, x + w * 0.24, t), y - h * 0.35, lerp(x - w * 0.44, x + w * 0.44, t), y - h * 0.02);
            g.stroke();
          }
        });
      };
      const house = (x, y, w, floors, seed) => {
        const h = w * 0.44;
        for (let f = 0; f < floors; f++) {
          const q = w * (1 - f * 0.17),
            b = y - f * h * 1.28;
          P.fill([[x - q * 0.4, b], [x + q * 0.4, b], [x + q * 0.4, b - h * 0.8], [x - q * 0.4, b - h * 0.8]], red);
          cut((g) => {
            const nw = 3 + ((seed + f) % 2),
              cw = (q * 0.8) / nw;
            for (let k = 0; k < nw; k++) {
              const cx = x - q * 0.4 + cw * (k + 0.5),
                cy = b - h * 0.38,
                s = cw * 0.36;
              g.lineWidth = max(1.6, s * 0.13);
              if ((k + f + seed) % 3 === 0) {
                g.beginPath();
                g.arc(cx, cy, s, 0, 7);
                P.state ? g.fill() : g.stroke();
                if (P.state) {
                  g.strokeStyle = P.tone(red);
                  g.beginPath();
                  for (let i = -1; i < 2; i++) {
                    g.moveTo(cx + i * s * 0.5, cy - s);
                    g.lineTo(cx + i * s * 0.5, cy + s);
                    g.moveTo(cx - s, cy + i * s * 0.5);
                    g.lineTo(cx + s, cy + i * s * 0.5);
                  }
                  g.stroke();
                  g.strokeStyle = PIGMENT.paper;
                }
              } else {
                g.beginPath();
                for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.rect(cx - s + i * s * 0.72, cy - s + j * s * 0.72, s * 0.5, s * 0.5);
                P.state ? g.fill() : g.stroke();
              }
            }
          });
          roof(x, b - h * 0.76, q * 1.16, h * 0.62);
        }
      };
      P.lamp(...scenes.lamp.town, 98, 'leaf');
      // the houses are paper: props hold them up from behind
      for (const [x, y, d] of [[1190, 380, 1], [1172, 580, 1], [975, 400, -1], [285, 480, 1], [270, 650, 1], [80, 480, -1], [918, 560, 1], [502, 690, 1]]) P.line([[x, y, 0.9], [x + d * (800 - y) * 0.3, 806, 1]], 10, { col: 'ochre', dry: 0.25 });
      house(1090, 800, 270, 3, 1);
      house(180, 800, 250, 2, 2);
      house(430, 800, 190, 1, 4);
      house(830, 800, 210, 2, 3);
      // lanterns on their strings
      const str = [[110, 180], [260, 400], [560, 460], [800, 380], [820, 40]];
      P.line(str.map((p) => [...p, 1]), 4, { col: red, dry: 0.1 });
      for (const [x, y, s] of [[210, 424, 30], [400, 470, 36], [585, 472, 32], [720, 424, 26]]) {
        const o = [];
        for (let k = 0; k < 24; k++) o.push([x + cos((k / 24) * TAU) * s, y + s * 1.15 + sin((k / 24) * TAU) * s * 0.86]);
        P.fill(o, red);
        P.line([[x, y + s * 2, 1], [x + 2, y + s * 2.9, 0.5]], 6, { col: red });
        cut((g) => {
          g.lineWidth = 2.4;
          for (const q of [-0.55, 0, 0.55]) {
            g.beginPath();
            g.ellipse(x, y + s * 1.15, max(0.5, abs(q) * s), s * 0.8, 0, q < 0 ? PI / 2 : -PI / 2, q < 0 ? PI * 1.5 : PI / 2);
            g.stroke();
          }
        });
      }
      // the lion: a head full of curls
      const lx = 620,
        ly = 720;
      const head = [];
      for (let k = 0; k < 60; k++) {
        const a = (k / 60) * TAU,
          q = 92 + 13 * abs(sin(a * 8));
        head.push([lx + cos(a) * q * 1.06, ly + sin(a) * q * 0.94]);
      }
      P.fill(head, red);
      cut((g) => {
        g.lineWidth = 4;
        for (let k = 0; k < 15; k++) {
          const a = (k / 15) * TAU + 0.2,
            x = lx + cos(a) * 77,
            y = ly + sin(a) * 69;
          g.beginPath();
          g.arc(x, y, 10, a, a + 4.6);
          g.stroke();
        }
        for (const s of [-1, 1]) {
          g.beginPath();
          g.ellipse(lx + s * 27, ly - 14, 17, 13, s * 0.35, 0, 7);
          P.state ? g.fill() : g.stroke();
          g.beginPath();
          g.moveTo(lx + s * 8, ly - 37);
          g.quadraticCurveTo(lx + s * 30, ly - 50, lx + s * 50, ly - 30);
          g.stroke();
        }
        g.beginPath();
        g.moveTo(lx - 38, ly + 26);
        g.quadraticCurveTo(lx, ly + 66, lx + 38, ly + 26);
        g.quadraticCurveTo(lx, ly + 38, lx - 38, ly + 26);
        P.state ? g.fill() : g.stroke();
        g.beginPath();
        g.ellipse(lx, ly + 12, 13, 7, 0, 0, 7);
        g.stroke();
      });
      if (P.state) {
        g.fillStyle = P.tone(red);
        for (const s of [-1, 1]) {
          g.beginPath();
          g.arc(lx + s * 27, ly - 12, 6.5, 0, 7);
          g.fill();
        }
      }
      // the ground, cut like waves of cloud
      const gr = [[0, 822]];
      for (let x = 0; x <= 1300; x += 13) gr.push([x, 806 + 7 * abs(sin(x * 0.03))]);
      gr.push([1300, 834], [0, 838]);
      P.fill(gr, red);
      for (let k = 0; k < 16; k++) P.man(P.rr(30, 1270), 806, 40, red, 1, true);
    },

    // almost empty paper, a little ink, snow
    wall(P) {
      const { g, r } = P;
      P.lamp(...scenes.lamp.wall, 50, 'leaf');
      P.hill(620, 1040, 560, 230, 'sky', 0.8, { line: 5, folds: 5, seed: 40, rough: 4, board: 640 });
      P.hill(20, 420, 600, 160, 'sky', 0.6, { line: 4, folds: 2, seed: 44, board: 690 });
      // where the snow comes from: sacks full of paper under the ceiling
      for (const [x, y, s] of [[250, 330, 1], [640, 262, 1.12], [1050, 300, 0.95]]) P.sack(x, y, s);
      const way = [[-20, 760], [150, 700], [330, 712], [500, 640], [660, 560], [800, 540], [930, 450], [1060, 372], [1190, 372], [1330, 300]],
        hgt = (k) => lerp(74, 26, k / 9);
      const top = way.map((p, k) => [p[0], p[1] - hgt(k)]);
      P.wash([...way, ...[...top].reverse()], 'pale', 0.25, 0.3);
      P.line(top.map((p, k) => [...p, lerp(1, 0.4, k / 9)]), 9, { dry: 0.55 });
      P.line(way.map((p, k) => [...p, lerp(0.8, 0.3, k / 9)]), 6, { dry: 0.8, alpha: 0.7 });
      const c = brush.curve(top.map((p, k) => [...p, 1 - k / 12]), 21);
      for (let k = 0; k < c.length; k += 3) {
        if (k % 6) continue;
        const s = c[k + 2];
        P.line([[c[k], c[k + 1] - 1, 1], [c[k], c[k + 1] - 15 * s, 0.9]], 11 * s, { dry: 0.2, fine: 1 });
      }
      for (const [x, y, s] of [[330, 712, 1], [800, 540, 0.66], [1190, 372, 0.44]]) {
        const w = 62 * s,
          h = 150 * s;
        P.fill([[x - w, y + 8], [x - w * 0.84, y - h], [x + w * 0.84, y - h], [x + w, y + 8]], 'paper', 1);
        P.line([[x - w, y + 8, 0.8], [x - w * 0.84, y - h, 1]], 9 * s);
        P.line([[x + w, y + 8, 0.8], [x + w * 0.84, y - h, 1]], 12 * s);
        P.line([[x - w * 1.15, y - h, 1], [x, y - h - 4, 0.8], [x + w * 1.2, y - h + 1, 1]], 13 * s);
        P.line([[x - w * 1.5, y - h - 26 * s, 0.4], [x - w * 0.6, y - h - 44 * s, 1], [x, y - h - 74 * s, 0.8], [x + w * 0.6, y - h - 46 * s, 1], [x + w * 1.5, y - h - 26 * s, 0.4]], 15 * s);
        P.wash([[x + w * 0.1, y], [x + w * 0.1, y - h * 0.9], [x + w * 0.8, y - h * 0.9], [x + w * 0.9, y]], 'grey', 0.35, 0.4);
        P.fill([[x - w * 0.2, y - h * 0.5], [x + w * 0.2, y - h * 0.5], [x + w * 0.2, y - h * 0.75], [x - w * 0.2, y - h * 0.75]], P.state === 2 ? 'gold' : 'ink', 0.9);
      }
      // the wheel of soldiers on its way down
      const wx = 640,
        wy = 760,
        wr = 74;
      P.line(Array.from({ length: 21 }, (_, k) => [wx + cos(k * 0.32 + 1) * wr, wy + sin(k * 0.32 + 1) * wr, 0.7 + 0.4 * r()]), 17, { dry: 0.5 });
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * TAU;
        g.save();
        g.translate(wx + cos(a) * wr, wy + sin(a) * wr);
        g.rotate(a + PI / 2);
        P.man(0, 0, 32, 'ink', 0.95, false);
        g.restore();
      }
      for (let k = 0; k < 6; k++) P.line([[wx, wy, 0.4], [wx + cos(k * 1.047) * wr * 0.9, wy + sin(k * 1.047) * wr * 0.9, 0.8]], 7, { dry: 0.6 });
      P.line([[760, 850, 0.2], [700, 846, 1], [560, 850, 0.6], [440, 846, 0.2]], 5, { dry: 0.9, alpha: 0.6 });
      P.line([[120, 868, 0.2], [380, 852, 0.7], [760, 862, 0.7], [1240, 846, 0.2]], 5, { dry: 0.9, alpha: 0.5 });
      // three bare trees
      for (const [x, y, s] of [[1070, 800, 1], [1140, 822, 0.7], [90, 838, 0.7]]) {
        P.line([[x, y, 1], [x + 6 * s, y - 60 * s, 0.7], [x - 3 * s, y - 130 * s, 0.4]], 12 * s, { dry: 0.6 });
        for (let k = 0; k < 6; k++) {
          const q = y - (40 + k * 15) * s,
            d = k % 2 ? 1 : -1;
          P.line([[x + 3, q, 0.9], [x + d * 30 * s, q - 26 * s, 0.6], [x + d * 46 * s, q - 52 * s, 0.2]], 5 * s, { dry: 0.5 });
        }
      }
      if (P.state) {
        for (let k = 0; k < 170; k++) {
          // most of it under the sacks, wider the lower it has come
          const q0 = r(),
            y = 360 + 540 * q0,
            x = k % 4 ? [250, 640, 1050][k % 3] + (r() - 0.5) * (90 + 420 * q0) : r() * 1300,
            q = P.rr(1.6, 5);
          g.globalAlpha = 0.95;
          g.fillStyle = PIGMENT.snow;
          g.beginPath();
          g.arc(x, y, q, 0, 7);
          g.fill();
          g.globalAlpha = 0.22;
          g.strokeStyle = PIGMENT.grey;
          g.lineWidth = 1;
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      P.bloom(980, 660, 44, 'azurite', 0.6);
      P.bloom(470, 800, 38, 'rose', 0.6);
    },

    // wood print: flat bands, strong outlines, waves with claws
    harbour(P) {
      const { g, r } = P;
      const blue = 'azurite';
      if (P.state)
        for (let k = 0; k < 7; k++) {
          g.globalAlpha = 0.085;
          g.fillStyle = P.tone(k < 4 ? 'sky' : 'ochre');
          g.beginPath();
          const y = 690 - k * 52;
          g.moveTo(-40, y);
          for (let x = -40; x <= 1340; x += 40) g.lineTo(x, y - 60 + 5 * brush.n1(x * 0.02 + 4 + k * 9));
          g.lineTo(1340, 720);
          g.lineTo(-40, 720);
          g.fill();
        }
      g.globalAlpha = 1;
      P.lamp(...scenes.lamp.harbour, 84, 'vermilion', 'leaf');
      const swell = (y, a, col, seed, alpha = 1) => {
        const p = [];
        for (let x = -10; x <= 1310; x += 20) p.push([x, y - a * sin(x * 0.0062 + seed) - a * 0.35 * sin(x * 0.017 + seed * 2)]);
        P.fill([...p, [1310, 960], [-10, 960]], col, alpha, 'none');
        P.line(p.filter((_, k) => k % 3 === 0).map((q) => [...q, 0.8]), 7, { dry: 0.15 });
        return p;
      };
      swell(690, 16, 'sky', 1);
      // a ship with soldiers
      const sx = 960,
        sy = 706;
      P.line([[sx + 6, sy - 24, 1], [sx - 2, sy - 210, 0.8]], 9);
      P.fill([[sx - 8, sy - 205], [sx - 105, sy - 190], [sx - 116, sy - 66], [sx - 4, sy - 52]], 'paper', 1);
      P.line([[sx - 8, sy - 205, 1], [sx - 105, sy - 190, 0.8], [sx - 116, sy - 66, 0.8], [sx - 4, sy - 52, 0.9]], 7, { dry: 0.15 });
      for (const q of [0.25, 0.5, 0.75]) P.line([[sx - 8, lerp(sy - 205, sy - 52, q), 0.6], [sx - 112, lerp(sy - 190, sy - 66, q), 0.6]], 5, { fine: 1 });
      P.fill([[sx - 130, sy - 34], [sx + 138, sy - 46], [sx + 96, sy + 18], [sx - 92, sy + 20]], 'clay');
      P.line([[sx - 130, sy - 34, 1], [sx - 92, sy + 20, 1], [sx + 96, sy + 18, 1], [sx + 138, sy - 46, 0.8]], 8, { dry: 0.15 });
      for (let k = 0; k < 9; k++) P.man(sx - 84 + k * 22, sy - 26 - k, 44, 'ink', 1, k % 2 === 0);
      swell(752, 20, 'azurite', 2.4);
      // the great wave. Its back, its belly, its claws
      const back = [[-20, 905], [60, 760], [170, 600], [310, 470], [470, 405], [610, 430], [672, 520]],
        belly = [[640, 520], [560, 492], [470, 520], [420, 610], [450, 720], [560, 810], [700, 860], [700, 960], [-20, 960]];
      P.fill([...pts(back), ...pts(belly.slice(0, 7)), ...belly.slice(7)], blue, 1);
      if (P.state) {
        for (let k = 0; k < 6; k++) {
          const q = (k + 1) / 7;
          P.line(back.slice(0, 5).map((p, i) => [lerp(p[0], belly[5 - i]?.[0] ?? p[0], q * 0.8) + 10, lerp(p[1], belly[5 - i]?.[1] ?? p[1], q * 0.8) + 14, 0.4 + 0.6 * sin(i)]), 15, { col: k % 2 ? 'sky' : 'paper', dry: 0.1, alpha: 0.85 });
        }
      }
      P.line(back.map((p) => [...p, 1]), 11, { dry: 0.1 });
      P.line(belly.slice(0, 7).map((p) => [...p, 0.8]), 9, { dry: 0.1 });
      // foam with fingers: every finger is an ink stroke with a white one on top
      const finger = (x, y, a, l, w, bend) => {
        const p = [0, 0.4, 0.75, 1].map((t, k) => [x + cos(a + bend * t) * l * t, y + sin(a + bend * t) * l * t, [1, 0.95, 0.7, 0.25][k]]);
        P.line(p, w, { dry: 0 });
        if (P.state) P.line(p.map((q, k) => (k === 3 ? [lerp(p[2][0], q[0], 0.7), lerp(p[2][1], q[1], 0.7), 0.3] : q)), w * 0.62, { col: 'snow', dry: 0 });
      };
      const claw = (x, y, a, s) => {
        for (let i = -1; i < 2; i++) finger(x + cos(a + 1.57) * i * s * 0.3, y + sin(a + 1.57) * i * s * 0.3, a + i * 0.5, s * (1 - abs(i) * 0.2), s * 0.36, 0.55);
      };
      const lip = brush.curve(pts([[300, 482], [390, 428], [480, 402], [600, 424], [670, 505], [676, 570]]).map((p) => [...p, 1]), 30),
        rim = [];
      for (let k = 0; k < lip.length; k += 3) rim.push([lip[k], lip[k + 1], 0.55 + 0.75 * sin((PI * k) / lip.length) ** 0.6]);
      if (P.state) P.line(rim, 58, { dry: 0 });
      for (let k = 2; k < rim.length; k += 5) claw(rim[k][0], rim[k][1], lerp(0.35, 2.3, k / rim.length) + P.rr(-0.15, 0.15), P.rr(50, 72) * (0.7 + 0.5 * (k / rim.length)));
      if (P.state) P.line(rim, 46, { col: 'snow', dry: 0 });
      for (let k = 1; k < rim.length; k += 4) P.line([[rim[k][0] - 12, rim[k][1] - 6, 0.3], [rim[k][0], rim[k][1] - 11, 1], [rim[k][0] + 12, rim[k][1] - 2, 0.3]], 5, { col: 'sky', fine: 1 });
      for (let k = 0; k < 46 && P.state; k++) {
        const x = 700 + r() * 150 * (0.3 + r()),
          y = 470 + r() * 210;
        g.fillStyle = PIGMENT.snow;
        g.strokeStyle = P.tone('ink');
        g.lineWidth = 1.6;
        g.beginPath();
        g.arc(x, y, P.rr(2.5, 6), 0, 7);
        g.fill();
        g.stroke();
      }
      swell(836, 14, 'indigo', 4.1);
      for (let k = 0; k < 7; k++) claw(120 + k * 190 + P.rr(-30, 30), 832, -1.5 + r() * 0.5, 30);
      // the sea is cloth: it runs over wooden rollers, and on each side a crank turns it
      P.fill([[-10, 872], [1310, 872], [1310, 970], [-10, 970]], 'soot');
      for (let k = 0; k < 14; k++) {
        const x = 46 + k * 94,
          c = Array.from({ length: 16 }, (_, q) => [x + cos((q / 16) * TAU) * 40, 912 + sin((q / 16) * TAU) * 40]);
        P.fill(c, 'ochre');
        P.line([...c.filter((_, q) => q % 2 === 0), c[0]], 7, { dry: 0.15 });
        P.line([[x - 14, 912 - 14, 1], [x + 14, 912 + 14, 1]], 6, { fine: 1 });
        P.line([[x - 14, 912 + 14, 1], [x + 14, 912 - 14, 1]], 6, { fine: 1 });
      }
      for (const [x, d] of [[96, -1], [1204, 1]]) {
        const c = Array.from({ length: 24 }, (_, q) => [x + cos((q / 24) * TAU) * 78, 842 + sin((q / 24) * TAU) * 78]);
        P.fill(c, 'ochre');
        P.line([...c.filter((_, q) => q % 2 === 0), c[0]], 10, { dry: 0.15 });
        for (let k = 0; k < 4; k++) P.line([[x - cos(k * 0.785) * 70, 842 - sin(k * 0.785) * 70, 1], [x + cos(k * 0.785) * 70, 842 + sin(k * 0.785) * 70, 1]], 7, { col: 'clay', dry: 0.3 });
        P.line([[x, 842, 1], [x - d * 40, 760, 1], [x - d * 78, 758, 1]], 13, { dry: 0.1 });
      }
    },

    // gold on black lacquer
    palace(P) {
      const { g, r } = P,
        gold = P.state === 1 ? 'paper' : 'leaf',
        dim = P.state === 1 ? 'pale' : 'gold';
      if (P.state) {
        for (let k = 0; k < 3; k++) {
          const p = [];
          for (let q = 0; q < 26; q++) p.push([q * 52, 232 + 26 * brush.n1(q * 0.9 + k * 7) + k * 6]);
          for (let q = 25; q >= 0; q--) p.push([q * 52, 958 + 22 * brush.n1(q * 1.3 + k * 11) - k * 6]);
          P.fill(p, 'lacquer', k ? 0.6 : 0.97);
        }
        for (let k = 0; k < 46; k++) {
          const y = P.rr(236, 262);
          P.line([[P.rr(0, 1300), y + 12, 0.7], [P.rr(0, 1300), y, 0.9]], P.rr(8, 26), { col: 'lacquer', dry: 0.9 });
        }
      }
      const L = (pts, w, o = {}) => P.line(pts, w, { col: gold, dry: 0.25, ...o });
      // a ceiling of pearls: the stars of a sky that he took along
      for (let k = 0; k < (P.state ? 150 : 40); k++) {
        const u = r() * 2 - 1,
          v = r(),
          x = 650 + u * lerp(660, 260, v),
          y = lerp(275, 470, v),
          q = lerp(6.5, 2, v) * P.rr(0.6, 1.1);
        g.globalAlpha = P.state ? P.rr(0.5, 1) : 0.4;
        g.fillStyle = P.state ? PIGMENT.snow : 'rgba(0,0,0,0)';
        g.strokeStyle = PIGMENT.pale;
        g.beginPath();
        g.arc(x, y, q, 0, 7);
        P.state ? g.fill() : g.stroke();
        // it hangs on a thread
        if (P.state && k % 3 === 0) {
          g.globalAlpha = 0.3;
          g.strokeStyle = PIGMENT.pale;
          g.lineWidth = 1.4;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x, 60);
          g.stroke();
        }
      }
      g.globalAlpha = 1;
      for (const [a, b] of [[[60, 300], [470, 480]], [[1240, 300], [830, 480]]]) L([[...a, 1], [...b, 0.4]], 5);
      for (const s of [-1, 1])
        for (let k = 0; k < 4; k++) {
          const q = 1 / (1 + k * 0.62),
            x = 650 + s * 540 * q,
            w = 34 * q,
            y0 = 470 - 215 * q,
            y1 = 560 + 300 * q;
          P.fill([[x - w, y0], [x + w, y0], [x + w, y1], [x - w, y1]], P.state === 2 ? 'vermilion' : 'soot', P.state === 2 ? 0.55 : 0.8);
          L([[x - w, y0, 0.8], [x - w, y1, 1]], 6 * q);
          L([[x + w, y0, 0.8], [x + w, y1, 1]], 6 * q);
          // a dragon winds up the column
          L(Array.from({ length: 13 }, (_, i) => [x + sin(i * 1.25 + k) * w * 0.8, lerp(y1 - 20, y0 + 20, i / 12), 0.6 + 0.5 * sin(i)]), 9 * q, { fine: 1, dry: 0.5 });
          L([[x - w * 1.5, y1, 1], [x + w * 1.5, y1, 1]], 10 * q);
        }
      // the floor runs to the throne
      for (let k = 0; k < 7; k++) {
        const u = (k - 3) / 3;
        L([[650 + u * 120, 610, 0.3], [650 + u * 520, 905, 1]], 3, { fine: 1, col: dim, dry: 0.5 });
      }
      for (let k = 0; k < 9; k++) {
        const v = k / 8,
          q = Math.pow(v, 1.5),
          n = 15;
        for (let i = 0; i < n; i++) {
          const u = (i - (n - 1) / 2) / ((n - 1) / 2);
          if (abs(u) < 0.13 + 0.06 * v) continue;
          P.man(650 + u * lerp(170, 560, q), lerp(618, 880, q), lerp(26, 66, q), dim, 0.92, i % 4 === 0);
        }
      }
      // steps, throne, the Emperor
      for (let k = 0; k < 4; k++) L([[650 - 74 - k * 17, 566 + k * 13, 1], [650 + 74 + k * 17, 566 + k * 13, 1]], 5);
      if (P.state) {
        g.globalAlpha = 0.9;
        P.fill(Array.from({ length: 36 }, (_, k) => [650 + cos((k / 36) * TAU) * 66, 476 + sin((k / 36) * TAU) * 66]), gold, 0.95);
      }
      P.fill([[606, 560], [618, 498], [634, 476], [666, 476], [682, 498], [694, 560]], P.state ? 'lacquer' : 'pale');
      P.fill([[626, 474], [674, 474], [669, 440], [631, 440]], P.state ? 'lacquer' : 'pale');
      P.fill([[614, 440], [686, 440], [680, 430], [620, 430]], P.state ? 'lacquer' : 'pale');
      for (let k = 0; k < 7; k++) L([[620 + k * 10, 440, 1], [620 + k * 10, 455, 0.6]], 2.4, { fine: 1 });
    },

    // all places in one: the way goes on into the dark
    endless(P) {
      const { g, r } = P;
      if (P.state) {
        for (let k = 0; k < 4; k++) P.wash([[80, 260], [500, 170], [980, 190], [1330, 120], [1330, 940], [900, 900], [420, 930], [120, 800]], 'indigo', 0.62, 0.8);
        for (let k = 0; k < 120; k++) {
          g.globalAlpha = P.rr(0.3, 1);
          g.fillStyle = PIGMENT.snow;
          g.beginPath();
          g.arc(P.rr(180, 1300), P.rr(230, 700), P.rr(0.8, 2.8), 0, 7);
          g.fill();
        }
        g.globalAlpha = 1;
      }
      P.lamp(...scenes.lamp.endless, 72, 'snow');
      const light = P.state ? 'pale' : 'ink';
      P.line([[0, 872, 1], [300, 850, 1], [560, 860, 0.9], [640, 800, 0.7], [560, 750, 0.6], [640, 712, 0.5], [760, 700, 0.4], [820, 676, 0.25], [880, 668, 0.1]], 14, { col: P.state === 2 ? 'gold' : light, dry: 0.5 });
      for (let k = 0; k < 60; k++) {
        const v = r(),
          s = r() < 0.5 ? -1 : 1;
        P.man(720 + s * lerp(60, 520, v) * P.rr(0.6, 1), lerp(690, 850, v), lerp(16, 62, v), light, 0.75, true);
      }
      P.bloom(420, 420, 84, 'gold');
      P.bloom(620, 300, 58, 'rose');
      P.bloom(1080, 470, 74, 'malachite');
    },

    // tonight's night: a lamp, a leaf of the calendar
    today(P) {
      P.lamp(...scenes.lamp.today, 58, 'leaf');
      for (const x of [330, 760]) P.rope(x, 246);
      P.line([[250, 250, 0.6], [520, 236, 1], [820, 262, 0.6]], 15, { dry: 0.5 });
      P.line([[540, 244, 1], [546, 330, 0.8]], 5);
      P.wash([[360, 336], [730, 330], [738, 760], [352, 768]], 'snow', 0.8, 0.15);
      P.line([[360, 336, 1], [548, 326, 0.8], [732, 332, 1], [738, 560, 0.8], [734, 764, 1], [548, 772, 0.8], [354, 766, 1], [350, 560, 0.8], [360, 338, 1]], 8, { dry: 0.35 });
      P.line([[372, 408, 0.8], [546, 402, 1], [722, 408, 0.7]], 6, { dry: 0.6 });
      P.bloom(930, 620, 66, 'rose');
      P.bloom(230, 560, 50, 'gold');
      P.wash([[120, 880], [540, 856], [1000, 874], [980, 910], [420, 930]], 'grey', 0.25);
    },
  };
  // a smooth line through a few points
  function pts(p) {
    const c = brush.curve(p.map((q) => [q[0], q[1], 1]), 12),
      o = [];
    for (let k = 0; k < c.length; k += 3) o.push([c[k], c[k + 1]]);
    return o;
  }
  const seeds = { pit: 7, river: 12, town: 3, wall: 21, harbour: 33, palace: 41, endless: 50, today: 60 };
  return {
    W: 1300,
    H: 1000,
    // where the lamp of a place hangs: its light falls from there
    lamp: { pit: [490, 300], river: [560, 262], town: [745, 292], wall: [445, 262], harbour: [990, 330], palace: [650, 476], endless: [860, 330], today: [980, 330] },
    paint(g, id, state) {
      draw[id]?.(painter(g, state, seeds[id] || 1));
    },
    painter,
  };
})();
