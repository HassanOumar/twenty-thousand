// Draws docs/army.svg, the picture at the top of the README: 100 blocks of 200 dots, one dot for every soldier, and one ring.   node tools/banner.mjs
import fs from 'node:fs';
const COLS = 25,
  ROWS = 4,
  W = 48,
  H = 95,
  GAP = 4.25,
  LEFT = 12,
  TOP = 14;
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  n = (v) => +v.toFixed(1),
  block = () => {
    let d = '';
    for (let r = 0; r < 20; r++) for (let c = 0; c < 10; c++) d += `M${n(c * GAP + rnd() * 0.9)} ${n(r * GAP + rnd() * 0.9)}h0`;
    return d;
  },
  at = (c, r) => `x="${LEFT + c * W}" y="${TOP + r * H}"`,
  // the ring goes through the lanes round four by two blocks
  C = 14,
  R = 1,
  inRing = (c, r) => c >= C && c < C + 4 && r >= R && r < R + 2;
let army = '',
  ring = '';
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) (inRing(c, r) ? (ring += `<use href="#b${(c + r) % 3}" ${at(c, r)}/>`) : (army += `<use href="#b${(c + r) % 3}" ${at(c, r)}/>`));
const x0 = LEFT + C * W - 6,
  y0 = TOP + R * H - 7,
  x1 = x0 + 4 * W + 2,
  y1 = y0 + 2 * H,
  q = 16,
  way = `M${x0} ${y1 - 40}V${y0 + q}Q${x0} ${y0} ${x0 + q} ${y0}H${x1 - q}Q${x1} ${y0} ${x1} ${y0 + q}V${y1 - q}Q${x1} ${y1} ${x1 - q} ${y1}H${x0 + q}Q${x0} ${y1} ${x0} ${y1 - q}V${y1 - 40}`,
  // of nine seconds: he runs until 4.5, then it explodes
  T = 'dur="9s" repeatCount="indefinite"',
  steps = (name, times, values) => `<animate attributeName="${name}" ${T} keyTimes="${times}" values="${values}"/>`,
  all = COLS * ROWS * 200,
  left = all - 8 * 200,
  num = (v) => v.toLocaleString('en-US');
fs.writeFileSync(
  new URL('../docs/army.svg', import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1210 444" role="img" aria-label="${num(all)} dots, one for every soldier, and one hero in red who draws a ring of gunpowder round ${num(all - left)} of them">
<defs>${[0, 1, 2].map((k) => `<path id="b${k}" d="${block()}"/>`).join('')}</defs>
<rect width="1210" height="444" fill="#efe3c8"/>
<g fill="none" stroke="#2a2724" stroke-width="2.7" stroke-linecap="round">${army}
<g>${ring}${steps('stroke', '0;.5;.52;1', '#2a2724;#2a2724;#e89a12;#e89a12')}${steps('stroke-width', '0;.5;.54;.6;1', '2.7;2.7;4.6;1;1')}${steps('opacity', '0;.54;.62;.94;1', '1;1;0;0;0')}</g></g>
<path d="${way}" pathLength="100" fill="none" stroke="#e89a12" stroke-width="5" stroke-linecap="round" stroke-dasharray="100 100" stroke-dashoffset="100">${steps('stroke-dashoffset', '0;.5;1', '100;0;0')}${steps('opacity', '0;.5;.6;1', '1;1;0;0')}</path>
<g><animateMotion ${T} keyTimes="0;.5;1" keyPoints="0;1;1" calcMode="linear" path="${way}"/><circle r="7" cy="2" fill="#c8301c"/><ellipse rx="8.5" ry="4" cy="-4" fill="#e3c27a" stroke="#2a2724" stroke-width="1.4"/></g>
<g font-family="Palatino Linotype, Palatino, Georgia, serif" font-size="23" fill="#2a2724"><text x="16" y="428">One hero.</text>
<text x="1194" y="428" text-anchor="end">${num(all)} to go.${steps('opacity', '0;.54;.55;1', '1;1;0;0')}</text><text x="1194" y="428" text-anchor="end" opacity="0">${num(left)} to go.${steps('opacity', '0;.54;.55;1', '0;0;1;1')}</text></g>
</svg>
`,
);
