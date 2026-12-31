// ───────── kind 1, the lantern bearer: a bent pole in both hands, on its hook a big paper lantern
// GLSL for the end of a `move`. What he carries on his shoulders or before his chest turns and sinks with them
const WITH_SHOULDERS = `if(sl>0.)rx(p,n,.13*sl,.62);ry(p,n,twist);`;
// What stands or lies on the ground does not bend with him: p is its place on the ground, k says how far that holds
const ON_GROUND = (k) => `if(${k}>0.){p=mix(p,unhip(p),${k});n.yz=mix(n.yz,vec2(hc*n.y+hs*n.z,hc*n.z-hs*n.y),${k});}`;
kit[1] = {
  man: { plates: false, head: 'bare' },
  gear: (m, lo) => {
    const M = MAT,
      x = 0.52,
      z = 0.8, // where the lantern hangs
      ring = (l) => l.map(([y, r]) => [y, r, r, x, z]);
    if (lo)
      return m
        .tube([[0.02, 0.52, 0.3, 0.024], [0.35, 1.5, 0.53, 0.02], [0.5, 1.8, 0.75, 0.014]], 3, 9, M.wood) // prettier-ignore
        .loft(ring([[1.2, 0.07], [1.31, 0.19], [1.53, 0.19], [1.65, 0.07]]), 5, 9, M.lantern) // prettier-ignore
        .loft(ring([[1.61, 0.09], [1.7, 0]]), 4, 9, M.frame); // prettier-ignore
    return m
      .tube([[0.015, 0.5, 0.296, 0], [0.02, 0.51, 0.3, 0.021], [0.2, 1.08, 0.42, 0.022], [0.345, 1.5, 0.52, 0.02], [0.42, 1.7, 0.6, 0.018], [0.475, 1.79, 0.69, 0.016], [0.51, 1.8, 0.765, 0.014], [x, 1.765, z + 0.005, 0.012], [x, 1.73, z - 0.02, 0]], 5, 9, M.wood) // prettier-ignore
      .tube([[x, 1.77, z, 0.007], [x, 1.65, z, 0.007]], 3, 9, M.tassel) // prettier-ignore
      .loft(ring([[1.225, 0.075], [1.255, 0.135], [1.325, 0.19], [1.425, 0.212], [1.525, 0.19], [1.595, 0.135], [1.625, 0.075]]), 11, 9, M.lantern) // prettier-ignore
      .loft(ring([[1.6, 0.088], [1.65, 0.082], [1.655, 0]]), 7, 9, M.frame) // prettier-ignore
      .loft(ring([[1.2, 0], [1.205, 0.082], [1.25, 0.088]]), 7, 9, M.frame) // prettier-ignore
      .loft(ring([[1.0, 0], [1.005, 0.03], [1.1, 0.024], [1.125, 0.012], [1.205, 0.008]]), 5, 9, M.tassel); // prettier-ignore
  },
  // the simplest shape, for the crowd in the distance
  tiny: (t) =>
    t.stick(t.man(MAT.hair), [0.11, 0.8, 0.36], [0.5, 1.8, 0.75], 0.02, 9, MAT.wood).loft(
      [[1.2, 0.05, 0.05, 0.52, 0.8], [1.425, 0.22, 0.22, 0.52, 0.8], [1.65, 0.05, 0.05, 0.52, 0.8]], // prettier-ignore
      4,
      9,
      MAT.lantern,
    ),
  hands: [[0.085, 0.76, 0.351], [0.2, 1.08, 0.42]],
  // u the pole goes back over his shoulder, the lantern swells; g he throws: the lantern hangs behind and then flies out in front of the pole.
  // a how far the pole is turned forward, h the lantern round its hook, o the lantern to the side; prop: he leans on the pole, down: it does not move with him
  move: `float e=max(act,0.),u=smoothstep(0.,.62,e),g=smoothstep(.74,1.,e),prop=max(kn,rise),down=max(prop,lie),a=-.62*u*(1.-g)+.50*g-.25*hurt+1.02*lie+.06*w*sin(ph*2.);
 if(aM.y>53.5&&aM.y<55.5||aM.y==26.){vec3 H=vec3(.52,1.76,.80);float k=1.+e*(.70+.05*sin(T*24.)),h=.05*sin(T*1.6+s*20.)+w*(.18+.13*sin(ph))+.9*sin(3.14*g)-1.25*g*g-a-bend*(1.-down)-.13*sl-.5*air,o=.04*sin(T*1.1+s*9.)+.07*w*sin(ph*.5)+1.35*lie+.4*air;p-=H;
  if(p.y<-.1){p.y+=.11;p*=k;p.y-=.11;}
  rx(p,n,h,0.);{float c=cos(o),d=sin(o);p.xy=vec2(c*p.x-d*p.y,c*p.y+d*p.x);n.xy=vec2(c*n.x-d*n.y,c*n.y+d*n.x);}p+=H;}
 p.z-=.3;rx(p,n,a,mix(1.,.52,lie));p.z+=.3;p.y+=.24*u*(1.-g)+.10*g-.50*prop-.48*lie;p.x+=.22*prop+.30*lie;p.z+=.10*prop-1.15*lie;
 if(pt==3.&&down>0.)p=mix(mix(p,vec3(-.17,.38,.24),prop),vec3(-.52,.06,-.15),lie);
 ${ON_GROUND('down')}${WITH_SHOULDERS}`,
  // his weight goes back, then all of him goes forward into the throw
  pose: `float e=max(act,0.),u=smoothstep(0.,.62,e),g=smoothstep(.74,1.,e);twist=.5*twist+.50*u*(1.-g)-.34*g;crouch+=.07*u*(1.-g)+.08*g;bend+=-.30*u*(1.-g)+.34*g;back+=.10*u*(1.-g)-.17*g;apart=max(apart,smoothstep(0.,.3,e));`,
  mat: { lantern: 26, frame: 54, tassel: 55 },
  paint: {
    26: `f.tint=vec3(1.,.74,.34);f.tk=1.;f.d=.02;f.up=.5;f.line=.45*pen(abs(fract(q.y*22.)-.5)*.045,.006,px);
  {vec2 e=vec2((q.x-.52)*sign(q.z-.8),q.y-1.425);float d=min(min(seg(e,vec2(.005,.10),vec2(0.,.0)),seg(e,vec2(0.,.0),vec2(-.085,-.095))),min(seg(e,vec2(0.,.01),vec2(.09,-.09)),min(seg(e,vec2(-.075,.045),vec2(-.055,.005)),seg(e,vec2(.075,.055),vec2(.045,.01)))));f.line=max(f.line,1.7*pen(d,.015,px)*step(.07,abs(q.z-.8)));}`, // the sign for fire
    54: `f.d=1.;f.up=.2;`,
    55: `f.tint=vec3(.86,.62,.24);f.tk=.8;f.d=.10;f.up=.2;f.line=.5*pen(abs(fract((q.x+q.z)*40.)-.5)*.025,.004,px);`,
  },
};
