// ───────── kind 8, the rider: a pale, round clay horse with an arched neck, a man in the saddle, a lance. How the horse moves stands in soldiers/figure-paint.js
// (`if(ty==8.)`). Parts of the horse: 10 trunk, 11 legs (which one: by its place), 14 tail, 15 neck and head; 16 = the man's as well, but built in the saddle.
// The man (parts under 10) is built standing on the ground and gets lifted by SADDLE.
const SADDLE = 0.72,
  LANCE_FIST = [0.31, 0.84, 0.16];
// a trunk, a neck, a leg: rings along a line in the middle plane, [y, z, half width, half height], each turned as the line runs
const horseLimb = (m, x, path, sg, pt, mat) => {
  const rows = path.map(([y, z, w, h], k) => {
    const a = path[max(0, k - 1)],
      b = path[min(path.length - 1, k + 1)],
      l = hypot(b[0] - a[0], b[1] - a[1]) || 1,
      dy = (b[0] - a[0]) / l,
      dz = (b[1] - a[1]) / l;
    return Array.from({ length: sg + 1 }, (_, q) => {
      const t = ((q % sg) / sg) * TAU + (sg % 2 ? 0 : PI / sg);
      return [x + cos(t) * w, y + sin(t) * h * dz, z - sin(t) * h * dy];
    });
  });
  return m.net(rows, pt, mat, true);
};
kit[8] = {
  mesh(lo) {
    const m = clayMan({ lo, legs: false, head: 'cap' }),
      H = kit[8].mat.steed,
      M = MAT,
      pick = (near, far) => (lo ? far : near);
    // the lance, level as in the charge, and its pennant
    {
      const [x, y] = LANCE_FIST;
      m.tube(
        [
          [x, y, -0.62, 0.016],
          [x, y, 1.12, 0.022],
        ],
        pick(5, 3),
        9,
        M.wood,
      ).tube(
        pick(
          [
            [x, y, 1.1, 0.02],
            [x, y, 1.17, 0.062],
            [x, y, 1.27, 0.045],
            [x, y, 1.5, 0],
          ],
          [
            [x, y, 1.1, 0.06],
            [x, y, 1.5, 0],
          ],
        ),
        4,
        9,
        M.blade,
        0.45,
      );
      m.tube(
        pick(
          [
            [x, y - 0.075, 1.085, 0],
            [x, y - 0.075, 1.08, 0.024],
            [x, y - 0.07, 0.88, 0.021],
            [x, y - 0.06, 0.66, 0.013],
            [x, y - 0.05, 0.42, 0],
          ],
          [
            [x, y - 0.08, 1.08, 0.026],
            [x, y - 0.07, 0.8, 0.02],
            [x, y - 0.05, 0.42, 0],
          ],
        ),
        pick(4, 3),
        9,
        M.sash,
        3.4,
      );
    }
    for (let k = 0; k < m.v.length; k += 8) m.v[k + 1] += SADDLE;
    // his legs: knees forward and out, the feet in the stirrups
    for (const s of [-1, 1]) {
      m.tube(
        pick(
          [
            [s * 0.1, 1.16, 0.0, 0.1],
            [s * 0.25, 1.14, 0.16, 0.1],
            [s * 0.33, 1.05, 0.3, 0.082],
            [s * 0.335, 0.86, 0.24, 0.07],
            [s * 0.335, 0.7, 0.17, 0.05],
          ],
          [
            [s * 0.1, 1.16, 0.0, 0.1],
            [s * 0.33, 1.05, 0.3, 0.09],
            [s * 0.335, 0.62, 0.17, 0.07],
          ],
        ),
        4,
        10,
        pick(M.robe, M.black),
      );
      if (lo) continue;
      m.tube(
        [
          [s * 0.335, 0.8, 0.21, 0.068],
          [s * 0.335, 0.64, 0.15, 0.056],
          [s * 0.335, 0.625, 0.27, 0.056],
          [s * 0.335, 0.655, 0.41, 0.02],
        ],
        4,
        10,
        M.black,
      );
      // the stirrup under his foot and the strap that carries it
      m.tube(
        [
          [s * 0.285, 1.0, 0.1, 0.007],
          [s * 0.265, 0.82, 0.24, 0.007],
          [s * 0.27, 0.57, 0.25, 0.014],
          [s * 0.4, 0.57, 0.25, 0.014],
          [s * 0.32, 0.8, 0.24, 0.007],
        ],
        3,
        10,
        M.ochre,
        1.6,
      );
    }
    // the trunk: round behind, hollow under the saddle, a broad chest
    horseLimb(
      m,
      0,
      pick(
        [
          [0.93, -0.81, 0, 0],
          [0.93, -0.77, 0.13, 0.13],
          [0.91, -0.64, 0.232, 0.24],
          [0.9, -0.45, 0.268, 0.275],
          [0.852, -0.05, 0.255, 0.256],
          [0.87, 0.34, 0.262, 0.285],
          [0.91, 0.52, 0.215, 0.255],
          [0.94, 0.65, 0.13, 0.17],
          [0.95, 0.71, 0, 0],
        ],
        [
          [0.93, -0.8, 0, 0],
          [0.9, -0.6, 0.23, 0.24],
          [0.86, -0.1, 0.25, 0.26],
          [0.89, 0.42, 0.25, 0.28],
          [0.95, 0.7, 0, 0],
        ],
      ),
      pick(8, 5),
      10,
      H,
    );
    // neck and head
    horseLimb(
      m,
      0,
      pick(
        [
          [0.97, 0.36, 0.17, 0.25],
          [1.17, 0.58, 0.13, 0.195],
          [1.41, 0.745, 0.092, 0.135],
          [1.6, 0.83, 0.05, 0.06],
        ],
        [
          [0.97, 0.36, 0.17, 0.25],
          [1.3, 0.68, 0.11, 0.16],
          [1.6, 0.83, 0.06, 0.07],
        ],
      ),
      pick(7, 4),
      15,
      H,
    );
    horseLimb(
      m,
      0,
      pick(
        [
          [1.605, 0.74, 0.03, 0.03],
          [1.575, 0.82, 0.074, 0.085],
          [1.5, 0.93, 0.078, 0.104],
          [1.36, 1.095, 0.054, 0.065],
          [1.255, 1.21, 0.046, 0.046],
          [1.24, 1.225, 0, 0],
        ],
        [
          [1.6, 0.76, 0.05, 0.05],
          [1.51, 0.92, 0.075, 0.1],
          [1.26, 1.2, 0.05, 0.05],
          [1.24, 1.22, 0, 0],
        ],
      ),
      pick(7, 4),
      15,
      H,
    );
    if (!lo)
      for (const s of [-1, 1])
        m.tube(
          [
            [s * 0.046, 1.59, 0.79, 0.034],
            [s * 0.06, 1.67, 0.8, 0.027],
            [s * 0.062, 1.76, 0.83, 0],
          ],
          3,
          15,
          H,
          0.6,
        );
    // the mane, cut short, stands up in tufts; one falls over the forehead
    m.tube(
      pick(
        [
          [0, 1.59, 0.93, 0],
          [0, 1.68, 0.83, 0.028],
          [0, 1.655, 0.69, 0.026],
          [0, 1.51, 0.555, 0.031],
          [0, 1.32, 0.41, 0.03],
          [0, 1.13, 0.2, 0],
        ],
        [
          [0, 1.62, 0.9, 0],
          [0, 1.67, 0.74, 0.03],
          [0, 1.38, 0.47, 0.03],
          [0, 1.13, 0.2, 0],
        ],
      ),
      pick(3, 4),
      15,
      M.hair,
      2.6,
    );
    // the tail: bound at its root, then full
    horseLimb(
      m,
      0,
      pick(
        [
          [0.98, -0.72, 0.035, 0.035],
          [1.02, -0.9, 0.036, 0.04],
          [0.84, -1.03, 0.066, 0.08],
          [0.62, -1.07, 0.07, 0.085],
          [0.42, -1.05, 0.045, 0.055],
          [0.27, -1.0, 0, 0],
        ],
        [
          [1.0, -0.72, 0.04, 0.04],
          [0.9, -1.0, 0.06, 0.07],
          [0.6, -1.07, 0.07, 0.08],
          [0.27, -1.0, 0, 0],
        ],
      ),
      4,
      14,
      M.hair,
    );
    // four legs: shoulder, knee or hock, fetlock, hoof
    for (const s of [-1, 1]) {
      horseLimb(
        m,
        s * 0.14,
        pick(
          [
            [0.86, 0.38, 0.085, 0.13],
            [0.62, 0.4, 0.066, 0.08],
            [0.46, 0.405, 0.044, 0.05],
            [0.41, 0.412, 0.05, 0.054],
            [0.2, 0.396, 0.03, 0.034],
            [0.08, 0.41, 0.041, 0.045],
          ],
          [
            [0.82, 0.39, 0.08, 0.11],
            [0.42, 0.405, 0.045, 0.05],
            [0.06, 0.41, 0.045, 0.045],
          ],
        ),
        pick(4, 3),
        11,
        H,
      );
      horseLimb(
        m,
        s * 0.145,
        pick(
          [
            [0.92, -0.5, 0.09, 0.17],
            [0.68, -0.51, 0.075, 0.115],
            [0.53, -0.57, 0.05, 0.066],
            [0.45, -0.632, 0.045, 0.054],
            [0.22, -0.598, 0.031, 0.036],
            [0.08, -0.57, 0.041, 0.045],
          ],
          [
            [0.86, -0.5, 0.09, 0.15],
            [0.45, -0.63, 0.048, 0.055],
            [0.06, -0.57, 0.045, 0.045],
          ],
        ),
        pick(4, 3),
        11,
        H,
      );
      if (!lo)
        for (const z of [0.42, -0.56])
          horseLimb(
            m,
            s * (z > 0 ? 0.14 : 0.145),
            [
              [0.085, z, 0.043, 0.047],
              [0, z + 0.03, 0.066, 0.072],
              [0, z + 0.03, 0, 0],
            ],
            4,
            11,
            M.black,
          );
    }
    // the cloth under the saddle: it lies on the back and hangs down on both sides
    const over = (y, z, r, h, e) =>
      Array.from({ length: pick(7, 5) }, (_, k) => {
        const t = lerp(-1.95, 1.95, k / pick(6, 4));
        return [-sin(t) * (r + e), y + cos(t) * (h + e), z];
      });
    m.net(
      pick(
        [
          [0.883, -0.39, 0.264, 0.27, 0.01],
          [0.86, -0.12, 0.256, 0.262, 0.024],
          [0.865, 0.28, 0.262, 0.28, 0.012],
        ],
        [
          [0.88, -0.37, 0.264, 0.268, 0.03],
          [0.865, 0.27, 0.262, 0.28, 0.03],
        ],
      ).map((q) => over(...q)),
      10,
      M.sash,
    );
    if (lo) return noNeedles(m);
    // the saddle: a high wooden bow before and behind him
    for (const [z, up, lean] of [
      [0.24, 1.29, 0.04],
      [-0.27, 1.27, -0.07],
    ])
      m.tube(
        [
          [-0.2, 1.06, z, 0.026],
          [-0.1, up - 0.02, z + lean, 0.034],
          [0.1, up - 0.02, z + lean, 0.034],
          [0.2, 1.06, z, 0.026],
        ],
        3,
        10,
        M.wood,
      );
    // the reins, from the bit to his left fist: the last end goes with the man
    for (const s of [-1, 1]) {
      const o = m.v.length;
      m.tube(
        [
          [s * 0.056, 1.33, 1.12, 0.009],
          [s * 0.13, 1.37, 0.84, 0.009],
          [s * 0.1 - 0.02, 1.49, 0.54, 0.009],
          [-0.08, 0.9 + SADDLE, 0.31, 0.012],
        ],
        3,
        15,
        M.black,
      );
      for (let k = o + 8 * 12; k < m.v.length; k += 8) m.v[k + 6] = 16;
    }
    return noNeedles(m);
  },
  hands: [{ at: [-0.08, 0.9, 0.31] }, LANCE_FIST],
  // GLSL: where a point of it is now (p) and which way it faces (n). His hands go the same way
  move: `// the lance stands upright beside him; while the horse rears it comes down, a little too far, and is level when he charges
 float e=1.-smoothstep(.56,.93,act);vec3 K=vec3(${LANCE_FIST}),d=p-K;
 if(aM.y==18.&&pt==9.){float t=1.1-p.z,a=t*8.-T*(5.+5.*w);p.x+=t*(.05+.20*sin(a));n.x-=.8*cos(a);d.x=p.x-K.x;}rx(d,n,-1.42*e+.09*sin(3.14*clamp(act*6.-5.,0.,1.))+.035*sin(ph*2.+1.)*w-.40*smoothstep(.93,1.,act)*w,0.);d.x+=.07*d.y*e;p=K+d+vec3(.13,-.05,.05)*e;`,
  mat: { steed: 60 },
  paint: {
    // white, dun or grey, by his own number; dark legs, dapples on the rump, the bridle and the breast strap drawn with a brush
    60: `float x=abs(q.x),leg=smoothstep(.62,.30,q.y),h=smoothstep(.98,1.06,q.y+(q.z-.70)*.9)*step(.70,q.z);vec2 e=q.zy;
 f.tint=k<.5?vec3(.98,.92,.82):k<.78?vec3(.78,.60,.42):vec3(.66,.66,.70);f.tk=.75;f.d=.02+(k<.5?.16:.62)*leg+.10*smoothstep(.55,.7,dt.r);f.up=.14;
 f.d+=.55*smoothstep(1.10,1.24,q.z);float l=.55*smoothstep(.56,.72,dt.b)*smoothstep(-.20,-.50,q.z)*(1.-leg);
 if(q.z>.70&&q.y>1.18){{float a=length((e-vec2(.955,1.522))*vec2(1.,1.35));f.d*=smoothstep(.02,.05,a);l=max(l,1.4*pen(a,.021,px)*step(.045,x));}l=max(l,1.2*pen(seg(e,vec2(1.19,1.275),vec2(1.12,1.265)),.008,px));l=max(l,1.1*pen(length(e-vec2(1.185,1.318)),.013,px)*step(.02,x));
  l=max(l,1.1*max(pen(seg(e,vec2(1.10,1.42),vec2(1.03,1.27)),.013,px),max(pen(seg(e,vec2(.855,1.62),vec2(.90,1.44)),.012,px),pen(seg(e,vec2(.90,1.44),vec2(1.07,1.34)),.012,px))));}
 else if(q.y>.70&&q.y<1.12){float s=pen(seg(e,vec2(.20,1.0),vec2(.72,.90)),.020,px);l=max(l,1.1*s);s=pen(seg(e,vec2(-.30,1.02),vec2(-.82,.95)),.016,px);l=max(l,1.1*s);}
 f.line=l;`,
  },
};
