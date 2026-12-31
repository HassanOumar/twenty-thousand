// ───────── kind 6, the water carrier: a yoke across his shoulders, behind the neck, and a full bucket on a rope at each end of it.
// Each bucket is one piece: it swings round the end of the yoke [YOKE_END, 1.0, -.10] and tips round the ends of its handle, .585 above the ground.
const YOKE_END = 0.92;
kit[6] = {
  man: { plates: false, head: 'bare' },
  gear: (m, lo) => {
    const M = MAT,
      yoke = [
        [-0.99, 0.985, -0.1, 0.012],
        [-0.86, 1.005, -0.1, 0.026],
        [-0.45, 1.075, -0.125, 0.034],
        [0, 1.1, -0.165, 0.037],
        [0.45, 1.075, -0.125, 0.034],
        [0.86, 1.005, -0.1, 0.026],
        [0.99, 0.985, -0.1, 0.012],
      ];
    m.tube(lo ? yoke.filter((_, k) => !(k % 3)) : yoke, lo ? 3 : 4, 9, M.straw);
    // a folded cloth, so that the yoke does not cut into his shoulders; its ends hang down in front
    if (!lo) {
      m.loft([[1.0, 0.2, 0.1, 0, -0.1], [1.06, 0.21, 0.12, 0, -0.105], [1.095, 0.1, 0.06, 0, -0.12]], 7, 0, M.towel); // prettier-ignore
      for (const s of [-1, 1]) m.tube([[s * 0.12, 1.06, -0.02, 0.05], [s * 0.115, 0.98, 0.155, 0.045], [s * 0.1, 0.79, 0.19, 0.055]], 4, 0, M.towel, 0.35); // prettier-ignore
    }
    for (const s of [-1, 1]) {
      const x = s * YOKE_END,
        z = -0.1,
        ring = (l) => l.map(([y, r]) => [y, r, r, x, z]);
      if (lo) {
        m.tube([[x, 1.0, z, 0.012], [x, 0.6, z, 0.012]], 3, 9, M.cord) // prettier-ignore
          .loft(ring([[0.3, 0.19], [0.6, 0.25]]), 4, 9, M.bucket) // prettier-ignore
          .loft(ring([[0.56, 0.232], [0.565, 0]]), 4, 9, M.water); // prettier-ignore
        continue;
      }
      m.tube([[x, 1.03, z, 0.012], [x, 0.8, z, 0.011]], 3, 9, M.cord) // prettier-ignore
        .loft(ring([[0.965, 0.015], [1.0, 0.046], [1.035, 0.015]]), 4, 9, M.cord) // the knot round the yoke // prettier-ignore
        .tube([[x - 0.245, 0.575, z, 0.013], [x - 0.17, 0.72, z, 0.013], [x, 0.805, z, 0.016], [x + 0.17, 0.72, z, 0.013], [x + 0.245, 0.575, z, 0.013]], 3, 9, M.cord) // the handle // prettier-ignore
        .loft(ring([[0.306, 0], [0.3, 0.19]]), 8, 9, M.bucket) // prettier-ignore
        .loft(ring([[0.3, 0.19], [0.605, 0.25]]), 8, 9, M.bucket) // prettier-ignore
        .loft(ring([[0.605, 0.25], [0.6, 0.22]]), 8, 9, M.bucket) // prettier-ignore
        .loft(ring([[0.6, 0.22], [0.33, 0.175]]), 8, 9, M.bucket) // prettier-ignore
        .loft(ring([[0.54, 0.216], [0.541, 0]]), 8, 9, M.water); // prettier-ignore
      // the water that runs out: a sheet from the rim with a ragged end; until then all of it lies in one line there (see `move`)
      const sheet = [[0, 0.13], [0.3, 0.12], [0.65, 0.14], [1, 0.18]].map(([k, r], j) => [-1, 0.1, 1].map((u, i) => [x + u * r, 0.6, 0.15 + k - (j > 2 ? [0.2, 0, 0.11][i] : 0)])); // prettier-ignore
      m.net(sheet, 9, M.water).net(
        sheet.map((r) => [...r].reverse()),
        9,
        M.water,
      );
    }
    return m;
  },
  // the simplest shape, for the crowd in the distance
  tiny: (t) => {
    const m = t.stick(t.man(MAT.hair), [-0.98, 1.05, -0.1], [0.98, 1.05, -0.1], 0.03, 9, MAT.straw);
    for (const s of [-1, 1]) {
      const x = s * YOKE_END;
      m.loft([[0.3, 0.19, 0.19, x, -0.1], [0.6, 0.25, 0.25, x, -0.1]], 4, 9, MAT.bucket) // prettier-ignore
        .loft([[0.58, 0.24, 0.24, x, -0.1], [0.59, 0, 0, x, -0.1]], 4, 9, MAT.water); // prettier-ignore
    }
    return m;
  },
  hands: [[-0.42, 1.08, -0.1], [0.42, 1.08, -0.1]],
  // u he gathers himself, g he lets go; a swing forward and back, o outwards, t the bucket tips forward, far: how far from the yoke a point hangs
  move: `float e=max(act,0.),q=p.x<0.?-1.:1.,u=smoothstep(0.,.6,e),g=smoothstep(.66,.97,e),flex=p.x*p.x*(.035*w*sin(ph*2.)-.05*u*(1.-g)+.06*g);
 if(aM.y==50.||aM.y==51.||aM.y==27.){vec3 P=vec3(q*.92,1.,-.10);bool run=aM.y==27.&&aP.z>.13,still=aM.y==27.&&!run;
  float a=.05*sin(T*1.5+s*30.+q*.7)+w*(.16+.16*sin(ph+q*.5))+.45*u*(1.-g)-1.15*g-bend*(1.-lie)-.13*sl,o=.03*sin(T*1.1+s*20.)+.05*w+.30*u+.25*g+.8*air,t=2.75*g+.5*air,k=0.,far=0.;p-=P;far=smoothstep(-.02,-.24,p.y);
  if(run){k=p.z-.25;p.z=.25;}
  if(still){float h=clamp(p.y+p.z*(tan(clamp(a+bend+t,-1.2,1.2))+.12*w*sin(ph*2.+q)+.05*sin(T*2.3+s*9.))-q*p.x*tan(min(o,1.2))-.18*g,-.66,-.40);p.xz*=(1.+(h+.46)*.8)*(1.-.9*lie)*(1.-.4*g);p.z+=.08*g;p.y=h;}
  if(aM.y!=51.)rx(p,n,t,-.415);
  p.y+=clamp(.17+crouch-hc*.45-hs*.1,0.,.2)*(1.-lie)*far; // near the ground the buckets stand, and the ropes are slack
  rx(p,n,a,0.);{float c=cos(o),d=q*sin(o);p.xy=vec2(c*p.x-d*p.y,c*p.y+d*p.x);n.xy=vec2(c*n.x-d*n.y,c*n.y+d*n.x);}
  if(run){float e=k*g;p.z+=e*.95;p.y+=e*(.35-1.5*e)+.03*e*sin(T*24.-k*11.+aP.x*9.);p.x+=q*.12*e;n=vec3(0,.75,.55-.4*k);}
  p+=P;p.z+=.15*lie*far;p.x+=q*.08*lie*far;}
 p.y+=flex+.16*g;
 ${WITH_SHOULDERS}`,
  // down into the knees and back with the shoulders, then round and up
  pose: `float e=max(act,0.),u=smoothstep(0.,.6,e),g=smoothstep(.66,.97,e);twist=.5*twist+.62*u*(1.-g)-.42*g;crouch+=.02+.13*u*(1.-.75*g);bend+=.10*u*(1.-g)-.06*g;apart=max(apart,.7*smoothstep(0.,.4,e));`,
  mat: { water: 27, bucket: 50, cord: 51, towel: 53 },
  paint: {
    27: `f.tint=vec3(.34,.56,.74);f.tk=.9;f.d=.1;f.up=.2;if(q.z>.13)f.line=.8*smoothstep(.52,.64,texture(uDet,vec2(q.x*1.9,q.z*.3-uT*1.4)).b);`,
    50: `float a=fract(atan(abs(q.x)-.92,q.z+.1)*1.91),h=min(abs(q.y-.365),abs(q.y-.525));f.tint=vec3(.80,.58,.38);f.tk=.8;f.up=.15;f.d=.10+.16*dt.r;f.line=max(.7*pen(min(a,1.-a)*.115,.006,px),1.2*pen(h,.017,px));`,
    51: `f.tint=vec3(.88,.75,.50);f.tk=.8;f.d=.12;f.up=.1;f.line=.6*pen(abs(fract((abs(q.x)+q.z)*16.+q.y*20.)-.5)*.05,.006,px);`,
    53: `f.tint=vec3(.86,.88,.84);f.tk=.6;f.d=.04;f.up=.08;f.line=.6*pen(abs(fract((q.y+.35*q.x-.2*q.z)*15.)-.5)*.066,.006,px);`,
  },
};
