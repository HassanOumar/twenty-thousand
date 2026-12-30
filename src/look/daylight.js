// ───────── the time of the night, as paper and ink: cream paper, dusk, then indigo paper with gold lines, and morning when you win
// s = seconds; sun = where the light comes from; paper, ink; lite = the light side of a figure at night; tint = what a shadow does to the paper; line = the outline; nit = 0 day to 1 night; near, away = the colour of the light on the side of the sun and on the other side; fire = strength of firelight; sh = strength of shadows
const skies = [
  {
    s: 0,
    sun: [-0.86, 0.44, 0.3],
    paper: [0.925, 0.89, 0.8],
    ink: [0.085, 0.08, 0.09],
    lite: [0.9, 0.87, 0.78],
    tint: [0.62, 0.65, 0.72],
    line: [0.07, 0.06, 0.07],
    near: [1.03, 1.0, 0.94],
    away: [0.95, 0.98, 1.03],
    nit: 0,
    fire: 0.1,
    sh: 1,
  },
  {
    s: 45,
    sun: [-0.9, 0.34, 0.28],
    paper: [0.925, 0.855, 0.73],
    tint: [0.63, 0.61, 0.72],
    near: [1.05, 0.98, 0.88],
    away: [0.95, 0.97, 1.04],
    nit: 0.03,
    fire: 0.14,
  },
  // the sun touches the edge of the sheet: amber on one side, violet on the other, shadows as long as streets. Never salmon or red: red on the ground means get out
  {
    s: 76,
    sun: [-0.95, 0.2, 0.24],
    paper: [0.93, 0.74, 0.54],
    ink: [0.1, 0.05, 0.09],
    lite: [0.93, 0.74, 0.6],
    tint: [0.56, 0.47, 0.68],
    line: [0.1, 0.04, 0.08],
    near: [1.13, 1.0, 0.72],
    away: [0.82, 0.82, 1.06],
    nit: 0.1,
    fire: 0.22,
  },
  {
    s: 92,
    sun: [-0.97, 0.15, 0.22],
    paper: [0.77, 0.57, 0.47],
    ink: [0.08, 0.04, 0.1],
    lite: [0.81, 0.64, 0.53],
    tint: [0.55, 0.45, 0.7],
    line: [0.08, 0.03, 0.08],
    near: [1.2, 1.03, 0.66],
    away: [0.66, 0.72, 1.06],
    nit: 0.3,
    fire: 0.36,
    sh: 0.8,
  },
  // sun and moon change places in the one second in which nothing throws a shadow
  {
    s: 98,
    paper: [0.54, 0.42, 0.47],
    ink: [0.06, 0.035, 0.095],
    lite: [0.68, 0.55, 0.6],
    tint: [0.6, 0.53, 0.75],
    line: [0.075, 0.03, 0.085],
    near: [1.17, 1.0, 0.72],
    away: [0.69, 0.77, 1.08],
    nit: 0.5,
    fire: 0.44,
    sh: 0,
  },
  { s: 99, sun: [0.42, 0.72, -0.4], sh: 0 },
  {
    s: 104,
    paper: [0.35, 0.29, 0.42],
    ink: [0.05, 0.035, 0.09],
    lite: [0.58, 0.52, 0.62],
    tint: [0.62, 0.58, 0.78],
    line: [0.12, 0.07, 0.1],
    near: [1.15, 0.98, 0.82],
    away: [0.74, 0.84, 1.1],
    nit: 0.66,
    fire: 0.5,
    sh: 0.6,
  },
  {
    s: 111,
    sun: [0.42, 0.72, -0.4],
    paper: [0.18, 0.18, 0.32],
    ink: [0.03, 0.03, 0.08],
    lite: [0.42, 0.45, 0.57],
    line: [0.62, 0.47, 0.28],
    near: [1.1, 1, 0.95],
    away: [0.88, 0.95, 1.06],
    nit: 0.88,
    fire: 0.6,
  },
  {
    s: 124,
    paper: [0.085, 0.118, 0.25],
    ink: [0.022, 0.03, 0.075],
    lite: [0.36, 0.42, 0.55],
    tint: [0.5, 0.56, 0.74],
    line: [0.82, 0.65, 0.34],
    near: [1.06, 1.04, 1.0],
    away: [0.9, 0.95, 1.05],
    nit: 1,
    fire: 0.62,
    sh: 0.8,
  },
];
const morning = {
  sun: [0.85, 0.5, 0.35],
  paper: [0.95, 0.9, 0.79],
  ink: [0.085, 0.07, 0.08],
  lite: [0.95, 0.9, 0.8],
  tint: [0.78, 0.74, 0.76],
  line: [0.08, 0.06, 0.07],
  near: [1.06, 1, 0.9],
  away: [0.94, 0.98, 1.05],
  nit: 0,
  fire: 0.05,
  sh: 1,
};
function mixSky(a, b, t) {
  const o = {};
  for (const k in morning) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], t)) : lerp(a[k], b[k], t);
  return o;
}
// The outline never has the brightness of the ground: dark ink as long as the paper is light, then within two seconds light lines, as in the night. In between nobody would
// see a block come. A place whose lines are light by day too keeps them (cut paper, lacquer)
const lightOf = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
function clearLine(o, first, last) {
  if (lightOf(first) > 0.4) return;
  const ground = lightOf(o.paper),
    now = lightOf(o.line),
    t = clamp((0.4 - ground) / 0.07, 0, 1),
    dark = o.line.map((v) => (v * min(now, max(0.05, ground - 0.36))) / now),
    want = max(now, min(lightOf(last), ground + 0.4)),
    light = last.map((v) => (v * want) / lightOf(last));
  o.line = dark.map((v, k) => lerp(v, light[k], t * t * (3 - 2 * t)));
}
function day() {
  const { skies, morning } = style; // of this place
  const now = yardOn ? YARD.light : run;
  let k = 1;
  while (k < skies.length - 1 && now >= skies[k].s) k++;
  const a = skies[k - 1],
    b = skies[k];
  let o = mixSky(a, b, clamp((now - a.s) / (b.s - a.s), 0, 1));
  if (winT > 1.2) o = mixSky(o, morning, clamp((winT - 1.2) / 3, 0, 1));
  clearLine(o, skies[0].line, skies[skies.length - 1].line);
  giantSun(o);
  o.sun = norm(o.sun);
  return o;
}
