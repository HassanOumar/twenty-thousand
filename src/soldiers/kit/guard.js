// ───────── helpers for all who wear armour (used here, in shield.js, standard.js and captain.js)
// moves what was added since `from` = m.here() as one stiff piece; f: point → point, without stretching
const moved = (m, from, f) => {
  for (let k = from.v * 8; k < m.v.length; k += 8) {
    const p = m.v.slice(k, k + 3),
      a = f(p),
      b = f(p.map((c, i) => c + m.v[k + 3 + i]));
    for (let i = 0; i < 3; i++) ((m.v[k + i] = a[i]), (m.v[k + 3 + i] = b[i] - a[i]));
  }
  return m;
};
// takes parts away again (who has shoulders of his own does not wear those of the others under them), and all triangles without area at the pointed ends
const without = (m, ...parts) => {
  const p = (k) => m.v.slice(k * 8, k * 8 + 3).join(),
    keep = [];
  for (let k = 0; k < m.i.length; k += 3) {
    const [a, b, c] = m.i.slice(k, k + 3);
    if (p(a) !== p(b) && p(b) !== p(c) && p(a) !== p(c) && !parts.some((q) => abs(m.v[a * 8 + 6] - q) < 0.05)) keep.push(a, b, c);
  }
  m.i = keep;
  return m;
};
// hair, a horn, a tail: a tube whose path lies in one plane from front to back, [y, z, half width, half thickness] from point to point; it never twists
const mane = (m, path, sg, pt, mat, x = 0, lean = 0) =>
  m.net(
    path.map(([y, z, a, b], k) => {
      const [y0, z0] = path[max(0, k - 1)],
        [y1, z1] = path[min(path.length - 1, k + 1)],
        l = hypot(y1 - y0, z1 - z0) || 1;
      return Array.from({ length: sg + 1 }, (_, q) => {
        const t = ((q % sg) / sg) * TAU;
        return [x + lean * (y - path[0][0]) + sin(t) * a, y - (cos(t) * b * (z1 - z0)) / l, z + (cos(t) * b * (y1 - y0)) / l];
      });
    }),
    pt,
    mat,
    true,
  );
// GLSL: a pole that was built standing upright at (x, ·, z). `at` = where the leading hand holds it now, `grip` = how high on the pole that is,
// `lie` = 0 upright, 1.6 level to the front, under 0 over his back; `side` = how far its top leans to the right
const poleTo = (x, z, at, grip, lie, side) =>
  `{float c=cos(${lie}),q=sin(${lie}),C=cos(${side}),S=sin(${side});vec3 X=vec3(C,-S*c,-S*q),Y=vec3(S,C*c,C*q),Z=vec3(0,-q,c),v=p-vec3(${x},${grip},${z});p=${at}+X*v.x+Y*v.y+Z*v.z;n=X*n.x+Y*n.y+Z*n.z;}`;
// GLSL: all that is moved here goes along with the body afterwards when it bends, sinks and sways (`hip` in soldiers/figure-paint.js).
// HIP brings p there at once, STAYS says that p is where it should be in the end
const HIP = `p.y-=.55;p.yz=vec2(hc*p.y-hs*p.z,hs*p.y+hc*p.z);p+=vec3(sway,.55-crouch,-back);n.yz=vec2(hc*n.y-hs*n.z,hs*n.y+hc*n.z);`, // the same as `hip`, which this code does not know yet
  STAYS = `p=unhip(p);n.yz=vec2(hc*n.y+hs*n.z,hc*n.z-hs*n.y);`;

// the small plates on the shoulders again, but closed below and as part 12, for those who lift their arms: they stay on him (`roofs`) and nobody looks into them
const shoulders = (m, b) => {
  without(m, 3.3, 4.3);
  for (const s of [-1, 1]) m.loft([[0.86, 0, 0, s * 0.17 * b], [0.77, 0.12, 0.13, s * (0.17 * b + 0.02)], [0.95, 0.108, 0.118, s * (0.17 * b + 0.012)], [1.06, 0, 0, s * (0.17 * b - 0.02)]], 6, 12, MAT.plates); // prettier-ignore
};
// GLSL: plates on the shoulders (part 12, their tops at 1 m): the lower edge gives way before the arm by l on his left, r on his right
const roofs = (l, r) => `p.x*=slim;rx(p,n,p.x<0.?-(${l}):-(${r}),1.03);ry(p,n,twist);`;

// ───────── kind 2, the guard: broad as a gate, a brush as a plume on the helmet, plates like roofs on his shoulders, and in both hands a halberd with a moon blade
// How far he is with a blow: `b` the halberd is over his shoulder, `d` it has come down, `e` it still shakes. Near the hero he strikes by a slow clock of his
// own; anywhere else `ac` leads him
const GUARD_BLOW = `float k=smoothstep(3.8,3.,length(uHero.xz-iA.xz))*aw*(1.-max(max(hold,flee),max(max(hurt,lie),max(rise,min(air,1.))))),u=fract((T*4.5+iC.z*20.)/6.2832);if(ac>.01){k=1.;u=min(ac,1.)*.72;}
 float b=k*smoothstep(.02,.40,u)*(1.-smoothstep(.54,.63,u)),d=k*smoothstep(.54,.63,u)*(1.-smoothstep(.78,1.,u)),e=d*exp(-max(u-.63,0.)*22.)*sin((u-.63)*70.);`;
kit[2] = {
  man: { stout: 1.22, head: 'cap' },
  gear(m, lo) {
    without(m, 3.3, 4.3);
    const n = lo ? 5 : 6;
    // the shoulders: two roofs of plates one over the other, closed from below; part 12: they stay on him when he lifts his arms (`roofs`)
    for (const s of [-1, 1]) {
      const roof = (y, a, x, h) => lo ? [[y, a, a * 1.12, s * x], [y + h, 0, 0, s * (x - 0.12)]] : [[y, a, a * 1.12, s * x], [y + 0.03, a * 1.02, a * 1.14, s * x], [y + h, a * 0.35, a * 0.45, s * (x - 0.1)], [y + h + 0.01, 0, 0, s * (x - 0.1)]]; // prettier-ignore
      m.loft(roof(0.83, 0.15, 0.335, 0.2), n, 12, MAT.pauldron);
      if (!lo) m.loft(roof(0.95, 0.125, 0.28, 0.16).slice(1), n, 12, MAT.pauldron).loft([[0.97, 0, 0, s * 0.29], [0.83, 0.15, 0.168, s * 0.335]], n, 12, MAT.black).loft([[1.05, 0, 0, s * 0.24], [0.98, 0.1275, 0.1425, s * 0.28]], n, 12, MAT.black); // prettier-ignore
    }
    // the plume: a brush as one writes with, pale hair with its tip in ink, bent back a little
    mane(m, lo ? [[1.44, 0, 0.04, 0.04], [1.68, -0.02, 0.09, 0.09], [1.94, -0.16, 0, 0]] : [[1.43, 0, 0.03, 0.03], [1.54, 0.005, 0.066, 0.068], [1.66, -0.015, 0.098, 0.1], [1.8, -0.065, 0.068, 0.072], [1.96, -0.17, 0, 0]], lo ? 4 : 6, 5, MAT.plume); // prettier-ignore
    if (!lo) m.loft([[1.45, 0.03, 0.03], [1.49, 0.058, 0.058], [1.53, 0.03, 0.03]], 6, 5, MAT.ochre); // prettier-ignore
    // the halberd: built upright at x .3, z .2; `move` puts it into his hands
    m.tube([[0.3, 0, 0.2, 0.012], [0.3, 0.05, 0.2, 0.03], [0.3, 1.62, 0.2, 0.027]], lo ? 4 : 5, 6, MAT.wood); // prettier-ignore
    const moon = [[1.3, 0.42, 0.58], [1.4, 0.28, 0.6], [1.56, 0.2, 0.56], [1.72, 0.24, 0.61], [1.88, 0.42, 0.64]]; // prettier-ignore
    for (const s of [-1, 1]) {
      const l = (lo ? [moon[0], moon[2], moon[4]] : moon).map(([y, a, b]) => [[0.3, y, a], [0.3 + s * 0.026, y, lerp(a, b, 0.45)], [0.3, y, b]]); // prettier-ignore
      m.net(s > 0 ? l : l.map((r) => r.reverse()), 6, MAT.blade);
    }
    if (lo) return without(m.loft([[1.56, 0.03, 0.03, 0.3, 0.2], [2, 0, 0, 0.3, 0.2]], 4, 6, MAT.blade)); // prettier-ignore
    m.loft([[1.56, 0.024, 0.024, 0.3, 0.2], [1.72, 0.05, 0.022, 0.3, 0.2], [2.02, 0, 0, 0.3, 0.2]], 4, 6, MAT.blade) // prettier-ignore
      .loft([[1.38, 0.028, 0.028, 0.3, 0.2], [1.42, 0.046, 0.046, 0.3, 0.2], [1.6, 0.04, 0.04, 0.3, 0.2], [1.63, 0.022, 0.022, 0.3, 0.2]], 6, 6, MAT.ochre) // prettier-ignore
      .loft([[1.2, 0.05, 0.05, 0.3, 0.2], [1.3, 0.042, 0.042, 0.3, 0.2], [1.38, 0.02, 0.02, 0.3, 0.2]], 6, 6, MAT.plume); // prettier-ignore
    return without(m);
  },
  // the simplest shape, for the crowd in the distance
  tiny: (t) =>
    t.stick(t.man(MAT.plates, 1.22), [0.3, 0.1, 0.2], [0.3, 1.7, 0.2], 0.026, 6, MAT.wood).loft([[1.3, 0.03, 0.06, 0.3, 0.3], [1.6, 0.03, 0.2, 0.3, 0.4], [1.9, 0, 0, 0.3, 0.26]], 4, 6, MAT.blade), // prettier-ignore
  hands: [[0.3, 0.66, 0.2], [0.3, 1, 0.2]], // prettier-ignore
  // GLSL: where a point of it is now (p) and which way it faces (n). His hands go the same way
  move: `// before his chest, over the right shoulder, and down with both arms; the shaft runs through his hands so that it reaches further
 ${GUARD_BLOW}float g=1.-.18*b-.46*d;if(pt==3.)p.y=g-.34+.02*b;else if(pt==4.)p.y=g;
 vec3 o=vec3(.25,1.08+.012*sin(T*1.9+s*40.),.28)+vec3(.06,.15,-.20)*b+vec3(-.09,-.23,.18)*d;
 float a=-.12-.6*bend*(1.-b-d)*(1.-lie)-.95*b+1.76*d+.10*e+.012*sin(T*31.)*b+.06*sin(ph)*w,t=.44+.05*b+.30*d;
 if(pt==12.){${roofs('.22+.2*d', '.30+.35*b+.1*d')}return;}${poleTo('.3', '.2', 'o', 'g', 'a', 't')}ry(p,n,twist);`,
  // GLSL: the body with it: he turns away, throws himself round behind the blow, sinks into the knees. (What the spearmen do near the hero is taken away first)
  pose: `${GUARD_BLOW}crouch-=.075*level*(1.+.5*stab);bend-=.20*level*(1.+stab);gaze-=.20*level;twist-=level*(.42+.22*stab);level=0.;
 crouch+=.015+.05*b+.10*d+.02*e;bend+=-.14*b+.32*d;gaze+=.20*d;twist+=.42*b-.68*d;back=.10*sin(max(bend,0.))-.05*d;apart=max(.35,max(.6*b,d));`,
  // GLSL: the plume bends back when he runs
  stance: `if(pt==5.&&aP.y>1.45){float l=aP.y-1.45;p.z-=l*l*(1.3*w+.12*sin(T*3.+s*40.));p.y-=l*l*.5*w;}`,
  mat: { plume: 40, pauldron: 41 },
  paint: {
    40: `float up=smoothstep(1.80,1.85,q.y+.03*sin(atan(q.x,q.z+.05)*5.));f.tint=vec3(.90,.80,.60);f.tk=.7*(1.-up);f.d=mix(.06,1.3,up);f.up=.16;f.line=(1.-up)*(.8*smoothstep(.30,.42,abs(fract(atan(q.x,q.z+.05)*1.6)-.5))*smoothstep(1.46,1.60,q.y)+.4*smoothstep(1.3,1.2,q.y));`, // horsehair, bleached
    41: `float y=fract((q.y-.83)/.06);f.d=.10+.16*dt.r;f.up=.22;f.tint=vec3(.98,.62,.20);f.tk=.95;f.line=.8*max(smoothstep(.858,.850,q.y),max(smoothstep(.978,.970,q.y)*step(.945,q.y),.6*pen(abs(y-.5)*.06,.006,px)));`, // plates of bronze with a dark hem: by them one finds him from above
  },
};
