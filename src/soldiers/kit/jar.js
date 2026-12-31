// ───────── kind 9, the jar carrier: a heavy fire jar on his head, in a net of rope, with cloth over its mouth and a fuse
kit[9] = {
  man: { plates: false, head: 'own' },
  gear: (m, lo) => {
    const M = MAT,
      ring = (l) => l.map(([y, r]) => [y, r, r]);
    headCloth(m, M.sash, lo);
    if (lo)
      return m
        .loft(ring([[1.44, 0.2], [1.72, 0.42], [1.98, 0.17]]), 6, 9, M.jar) // prettier-ignore
        .loft(ring([[1.96, 0.24], [2.06, 0.18], [2.1, 0]]), 4, 9, M.jar) // prettier-ignore
        .tube([[0, 2.08, 0, 0.03], [0.07, 2.3, 0.04, 0.045]], 3, 9, M.fuse); // prettier-ignore
    return m
      .loft(ring([[1.355, 0.1], [1.37, 0.16], [1.415, 0.18], [1.45, 0.13]]), 7, 9, M.cord) // the ring of straw on which it stands // prettier-ignore
      .loft(ring([[1.415, 0], [1.42, 0.17], [1.5, 0.295], [1.62, 0.39], [1.75, 0.415], [1.87, 0.355], [1.95, 0.22], [2.0, 0.165]]), 11, 9, M.jar) // prettier-ignore
      .loft(ring([[1.985, 0.19], [2.0, 0.212], [2.025, 0.19]]), 8, 9, M.cord) // the cord round its neck // prettier-ignore
      .loft([[1.935, 0.27, 0.27], [2.005, 0.185, 0.185], [2.07, 0.175, 0.175], [2.11, 0.002, 0.002]], 12, 9, M.jar, { folds: 4, deep: 0.022 }) // prettier-ignore
      .tube([[0, 2.09, 0, 0.024], [0.03, 2.19, 0.01, 0.022], [0.09, 2.27, 0.03, 0.02], [0.13, 2.3, 0.05, 0.036], [0.165, 2.33, 0.06, 0]], 4, 9, M.fuse); // prettier-ignore
  },
  hands: [[-0.285, 1.43, 0.08], [0.285, 1.43, 0.08]],
  // it stays a little behind when he sways; before it bursts he holds it up, and it shakes. On his knee he has set it down before him, on his back he hugs it
  move: `float e=max(act,0.),up=smoothstep(0.,.35,e),q=p.x<0.?-1.:1.,prop=max(kn,rise);if(aM.y==24.)p.xz+=vec2(.05,.03)*sin(T*9.+s*30.)*max(p.y-2.1,0.)*4.;
 p.x-=(p.y-1.4)*(.05*sin(T*1.7+s*30.)*(1.-up)+.06*sin(ph)*w);
 p.xz+=e*.022*vec2(sin(T*57.+s*9.),sin(T*49.+s*5.));p.y+=.055*up+.012*e*sin(T*71.);p.z+=.11*up;
 if(pt==3.||pt==4.)p=mix(mix(p,vec3(q*.27,.42,.68),prop),vec3(q*.33,.80,.36),lie);
 else{p.y-=.86*lie+1.41*prop;p.z+=.60*min(lie*1.6,1.)+.95*min(prop*1.5,1.);}
 ${ON_GROUND('prop')}${WITH_SHOULDERS}`,
  // he staggers under it, knees bent; before it bursts he looks up at it
  pose: `float e=max(act,0.),up=smoothstep(0.,.35,e);twist*=.3;crouch+=.03+.03*w+.05*up;bend-=.05;sway+=.05*sin(T*1.7+s*30.)*(1.-up)*(1.-w)+.03*sin(ph)*w+.010*e*sin(T*57.+s*9.);gaze+=.85*up;apart=max(apart,.5*up);`,
  mat: { jar: 23, fuse: 24 },
  paint: {
    // above the neck it is the cloth over its mouth, which glows like the jar before it bursts
    23: `if(q.y>1.934){f.tint=vec3(.90,.82,.62);f.tk=.8;f.d=.08;f.up=.3;f.line=.5*smoothstep(.55,.7,dt.b)+.6*pen(abs(q.y-1.95),.006,px);}else{float a=atan(q.x,q.z)*1.5915,y=(q.y-1.70)*5.4;vec2 g=vec2(a+y,a-y);g=abs(fract(g)-.5);float r=pen((.5-max(g.x,g.y))*.13,.011,px)*smoothstep(1.46,1.50,q.y);f.tint=mix(vec3(.60,.36,.22),vec3(.92,.78,.50),r);f.tk=.85;f.up=.3;f.d=mix(.50+.35*smoothstep(1.80,1.50,q.y)+.15*dt.r,.05,r);f.line=.5*pen(abs((.5-max(g.x,g.y))*.13-.02),.006,px);}`,
    24: `f.d=1.;f.up=.2;`,
  },
};
