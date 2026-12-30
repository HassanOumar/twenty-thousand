// ───────── the painting technique of a place. A place says `style: { use: 'cut', … }`; what it leaves out comes from the technique named there.
// Everything here is explained in docs/DESIGN.md, "The technique of a place".
const SHEETS = { paper: 0, silk: 1, cut: 2, wood: 3, lacquer: 4 };
const techniques = {
  ink: { sheet: 'paper', line: 1, dry: 1, wash: 1, flat: 0, edge: 0, rim: 1, grain: 1 }, // its evening: `skies` in look/daylight.js
  mineral: {
    sheet: 'silk',
    line: 0.9,
    dry: 0.5,
    wash: 0.7,
    flat: 0.25,
    edge: 0.15,
    pigs: {
      vermilion: [0.84, 0.24, 0.12],
      gold: [0.9, 0.68, 0.22],
      malachite: [0.12, 0.58, 0.46],
      rose: [0.82, 0.38, 0.5],
      indigo: [0.1, 0.36, 0.66],
    },
    skies: [
      {
        s: 0,
        sun: [-0.8, 0.62, 0.42],
        paper: [0.83, 0.74, 0.55],
        ink: [0.05, 0.13, 0.2],
        lite: [0.8, 0.78, 0.62],
        tint: [0.62, 0.72, 0.7],
        line: [0.5, 0.33, 0.1],
        nit: 0,
        fire: 0.1,
        sh: 1,
      },
      { s: 50, sun: [-0.88, 0.36, 0.32], paper: [0.82, 0.68, 0.45], ink: [0.05, 0.12, 0.2], line: [0.52, 0.33, 0.1], nit: 0.05, fire: 0.16 },
      {
        s: 85,
        sun: [-0.93, 0.24, 0.28],
        paper: [0.46, 0.44, 0.42],
        ink: [0.03, 0.08, 0.15],
        lite: [0.6, 0.62, 0.55],
        line: [0.6, 0.42, 0.16],
        nit: 0.4,
        fire: 0.3,
        sh: 0,
      },
      {
        s: 100,
        sun: [0.42, 0.72, -0.4],
        paper: [0.16, 0.27, 0.32],
        ink: [0.02, 0.05, 0.1],
        lite: [0.38, 0.52, 0.52],
        line: [0.74, 0.56, 0.26],
        nit: 0.8,
        fire: 0.5,
      },
      {
        s: 120,
        paper: [0.05, 0.16, 0.22],
        ink: [0.012, 0.045, 0.075],
        lite: [0.26, 0.46, 0.48],
        tint: [0.5, 0.62, 0.7],
        line: [0.86, 0.68, 0.34],
        nit: 1,
        fire: 0.62,
        sh: 0.8,
      },
    ],
  },
  cut: {
    sheet: 'cut',
    line: 1.15,
    dry: 0,
    wash: 0,
    flat: 1,
    edge: 1,
    grain: 0.4,
    // figures are cut from dark red paper, and the lines between them are the slits through which the sheet below shows
    skies: [
      {
        s: 0,
        sun: [-0.8, 0.62, 0.42],
        paper: [0.95, 0.9, 0.82],
        ink: [0.27, 0.035, 0.05],
        lite: [0.95, 0.9, 0.82],
        tint: [0.8, 0.7, 0.68],
        line: [0.96, 0.91, 0.83],
        nit: 0,
        fire: 0.1,
        sh: 1,
      },
      { s: 50, sun: [-0.88, 0.36, 0.32], paper: [0.95, 0.83, 0.68], ink: [0.27, 0.03, 0.05], line: [0.96, 0.85, 0.7], nit: 0.05, fire: 0.16 },
      {
        s: 85,
        sun: [-0.93, 0.24, 0.28],
        paper: [0.66, 0.33, 0.29],
        ink: [0.14, 0.015, 0.04],
        lite: [0.72, 0.42, 0.34],
        line: [0.86, 0.56, 0.36],
        nit: 0.4,
        fire: 0.3,
        sh: 0,
      },
      {
        s: 100,
        sun: [0.42, 0.72, -0.4],
        paper: [0.33, 0.09, 0.11],
        ink: [0.06, 0.01, 0.025],
        lite: [0.5, 0.2, 0.17],
        line: [0.9, 0.58, 0.28],
        nit: 0.8,
        fire: 0.5,
      },
      {
        s: 120,
        paper: [0.2, 0.035, 0.06],
        ink: [0.035, 0.006, 0.015],
        lite: [0.36, 0.1, 0.1],
        tint: [0.55, 0.5, 0.6],
        line: [0.95, 0.66, 0.3],
        nit: 1,
        fire: 0.62,
        sh: 0.8,
      },
    ],
  },
  snow: {
    sheet: 'paper',
    line: 0.75,
    dry: 1.35,
    wash: 1.3,
    flat: 0,
    edge: 0,
    rim: 0.5,
    skies: [
      {
        s: 0,
        sun: [-0.8, 0.62, 0.42],
        paper: [0.95, 0.952, 0.95],
        ink: [0.12, 0.14, 0.18],
        lite: [0.95, 0.95, 0.95],
        tint: [0.8, 0.85, 0.92],
        line: [0.12, 0.13, 0.17],
        nit: 0,
        fire: 0.1,
        sh: 0.8,
      },
      { s: 50, sun: [-0.88, 0.36, 0.32], paper: [0.95, 0.91, 0.88], tint: [0.82, 0.8, 0.9], nit: 0.05, fire: 0.16 },
      {
        s: 85,
        sun: [-0.93, 0.24, 0.28],
        paper: [0.66, 0.64, 0.74],
        ink: [0.08, 0.09, 0.15],
        lite: [0.78, 0.76, 0.82],
        line: [0.1, 0.1, 0.17],
        nit: 0.4,
        fire: 0.3,
        sh: 0,
      },
      {
        s: 100,
        sun: [0.42, 0.72, -0.4],
        paper: [0.33, 0.37, 0.49],
        ink: [0.05, 0.06, 0.11],
        lite: [0.6, 0.65, 0.74],
        line: [0.6, 0.64, 0.72],
        nit: 0.8,
        fire: 0.5,
      },
      {
        s: 120,
        paper: [0.17, 0.215, 0.32],
        ink: [0.03, 0.042, 0.085],
        lite: [0.5, 0.57, 0.68],
        tint: [0.6, 0.66, 0.8],
        line: [0.78, 0.84, 0.92],
        nit: 1,
        fire: 0.62,
        sh: 0.8,
      },
    ],
  },
  wood: {
    sheet: 'wood',
    line: 1.45,
    dry: 0.3,
    wash: 0.35,
    flat: 0.85,
    edge: 0.8,
    pigs: {
      vermilion: [0.82, 0.24, 0.14],
      gold: [0.9, 0.66, 0.25],
      malachite: [0.25, 0.52, 0.42],
      rose: [0.84, 0.42, 0.46],
      indigo: [0.1, 0.27, 0.5],
    },
    skies: [
      {
        s: 0,
        sun: [-0.8, 0.62, 0.42],
        paper: [0.93, 0.865, 0.73],
        ink: [0.06, 0.14, 0.27],
        lite: [0.93, 0.87, 0.74],
        tint: [0.68, 0.74, 0.8],
        line: [0.045, 0.06, 0.12],
        nit: 0,
        fire: 0.1,
        sh: 1,
      },
      { s: 50, sun: [-0.88, 0.36, 0.32], paper: [0.94, 0.78, 0.6], tint: [0.72, 0.68, 0.76], nit: 0.05, fire: 0.16 },
      {
        s: 85,
        sun: [-0.93, 0.24, 0.28],
        paper: [0.6, 0.47, 0.5],
        ink: [0.05, 0.08, 0.2],
        lite: [0.74, 0.62, 0.6],
        line: [0.04, 0.045, 0.1],
        nit: 0.4,
        fire: 0.3,
        sh: 0,
      },
      {
        s: 100,
        sun: [0.42, 0.72, -0.4],
        paper: [0.17, 0.24, 0.42],
        ink: [0.03, 0.055, 0.14],
        lite: [0.48, 0.56, 0.64],
        line: [0.42, 0.5, 0.56],
        nit: 0.8,
        fire: 0.5,
      },
      {
        s: 120,
        paper: [0.06, 0.12, 0.27],
        ink: [0.015, 0.03, 0.08],
        lite: [0.38, 0.49, 0.6],
        tint: [0.5, 0.6, 0.75],
        line: [0.66, 0.72, 0.7],
        nit: 1,
        fire: 0.62,
        sh: 0.8,
      },
    ],
  },
  lacquer: {
    sheet: 'lacquer',
    line: 1,
    dry: 0.35,
    wash: 0.6,
    flat: 0.35,
    edge: 0.5,
    pigs: { vermilion: [0.72, 0.16, 0.08], gold: [0.95, 0.7, 0.26], malachite: [0.3, 0.66, 0.6], rose: [0.8, 0.5, 0.56], indigo: [0.42, 0.56, 0.74] },
    skies: [
      {
        s: 0,
        sun: [0.42, 0.72, -0.4],
        paper: [0.052, 0.042, 0.045],
        ink: [0.014, 0.011, 0.013],
        lite: [0.6, 0.42, 0.17],
        tint: [0.45, 0.45, 0.5],
        line: [0.86, 0.64, 0.28],
        nit: 1,
        fire: 0.5,
        sh: 0.7,
      },
      { s: 120, paper: [0.04, 0.034, 0.04], lite: [0.52, 0.37, 0.16], line: [0.95, 0.73, 0.35], fire: 0.62 },
    ],
  },
};
// the stones of the pit's ways, drawn with an almost dry brush
const pitGround = `
 float lane=max(smoothstep(3.5,3.2,abs(p.x))*step(p.y,41.),smoothstep(13.4,13.1,length(p-vec2(0,4))));
 if(lane>.01){float rr=length(p-vec2(0,4));vec2 s=rr<13.3?vec2(rr*.62,atan(p.x,p.y-4.)*floor(rr*.62+1.)*.955):p*vec2(.72,.5);s.y+=floor(s.x)*.5;
  vec2 q=abs(fract(s)-.5);float jn=smoothstep(.455,.49,max(q.x,q.y)+(a.r-.5)*.03),id=fract(sin(dot(floor(s),vec2(12.9,78.2)))*43758.5);
  f.ink+=lane*(jn*.42*smoothstep(.30,.62,w.r+a.b*.35-.1)+.10*step(.72,id)*(.6+.8*a.r));}
 f.ink+=smoothstep(.50,.72,b.a+(a.r-.5)*.25)*.11+smoothstep(.55,.9,a.g)*smoothstep(.52,.66,w.a)*.55;`;
if (places.pit) places.pit.style ||= { use: 'ink', ground: pitGround };

let style = techniques.ink; // the technique of the current place, complete
const pigsAsMade = Object.fromEntries(Object.entries(PIG).map(([k, c]) => [k, [...c]]));
function setStyle(s = {}) {
  const t = techniques[s.use] || techniques.ink;
  style = { ...techniques.ink, skies, ...t, ...s };
  // an entry of the evening may leave out what stays as it was
  style.skies[0].near ??= [1.03, 1, 0.95];
  style.skies[0].away ??= [0.95, 0.98, 1.04];
  const e = style.skies;
  for (let k = 1; k < e.length; k++) for (const q in e[0]) e[k][q] ??= e[k - 1][q];
  style.morning = { ...(e === skies ? morning : { ...e[0], fire: 0.05 }), ...s.morning };
  Object.assign(styleU, {
    uFlat: style.flat,
    uEdge: style.edge,
    uWash: style.wash,
    uDry: style.dry,
    uLineW: style.line,
    uRim: style.rim,
    uGrain: style.grain,
  });
  styleU.uSheet = SHEETS[style.sheet] ?? 0;
  styleU.uDark = style.dark || 0;
  styleU.uSnow = style.snowcap || 0;
  styleU.uShards = style.shards ?? 1; // soldiers/remains.js
  styleU.uRest = style.asleep ?? 0.92;
  styleU.uClay.set(style.clay || [0.765, 0.555, 0.42]);
  styleU.uShard.set(style.shard || [0.63, 0.38, 0.27]); // what his soldiers are made of, broken: soldiers/remains.js
  styleU.uRobes = style.robes ? 0.8 : 0;
  if (style.robes) styleU.uRobe.set(style.robes.flat());
  const pigs = { ...pigsAsMade, ...t.pigs, ...s.pigs };
  for (const k in PIG) PIG[k].splice(0, 3, ...pigs[k]);
  style.matD = new Float32Array(32).fill(0.6);
  (style.mats || []).forEach((m, k) => style.matD.set(m, k * 4));
  pWorld = worldProg(style);
}
on('place', (p) => setStyle(p.style), -10);
