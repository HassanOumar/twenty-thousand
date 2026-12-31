// ───────── kind 10, the standard bearer: a flag that is seen over the crowd. The pole stands in a cup on his belt, both hands hold it
const FLAG_POLE = [0.12, 0.28]; // where it was built: x, z
kit[10] = {
  man: { stout: 1.05, head: 'cap' },
  gear(m, lo) {
    if (!lo) shoulders(m, 1.05);
    const [x, z] = FLAG_POLE,
      n = lo ? 4 : 6;
    m.tube([0.62, 1.2, 1.8, 2.3, 2.72].map((y, k) => [x, y, z, 0.031 - 0.002 * k]), lo ? 3 : 5, 9, MAT.wood);
    // the point: a leaf of brass, under it a tuft of hair
    m.loft([[2.72, 0.022, 0.022, x, z], [2.84, 0.075, 0.024, x, z], [3.08, 0, 0, x, z]], 4, 9, MAT.ochre).loft([[2.5, 0.075, 0.075, x, z], [2.62, 0.07, 0.07, x, z], [2.72, 0.02, 0.02, x, z]], n, 9, MAT.plume); // prettier-ignore
    if (!lo)
      // the cup, and the strap that carries it: over the left shoulder and down the back
      m.loft([[0.54, 0, 0, x, z - 0.01], [0.56, 0.045, 0.045, x, z - 0.01], [0.68, 0.058, 0.058, x, z - 0.01], [0.68, 0.03, 0.03, x, z - 0.01]], 6, 0, MAT.black) // prettier-ignore
        .tube([[0.13, 0.64, 0.21, 0.03], [0, 0.82, 0.205, 0.03], [-0.1, 0.97, 0.165, 0.03], [-0.13, 1.06, 0.03, 0.03], [-0.08, 0.95, -0.165, 0.03], [0.1, 0.72, -0.185, 0.03]], 4, 0, MAT.black, 0.5); // prettier-ignore
    // the flag, built flat to the back; two tails, so that it ends in points
    const L = lo ? [0, 0.4, 0.8, 1.3] : [0, 0.17, 0.34, 0.51, 0.68, 0.85, 1.03, 1.22],
      V = [0, 0.5, 1],
      long = L[L.length - 1],
      cloth = V.map((v) => L.map((l) => [x, lerp(1.62 + 0.05 * l, 2.52 - 0.06 * l, v), z - 0.02 - l * (l === long && v !== 0.5 ? 1.22 : l === long ? 0.93 : 1)]));
    return without(m.net(cloth, 9, MAT.flag).net(cloth.map((r) => r.slice().reverse()), 9, MAT.flag)); // prettier-ignore
  },
  hands: [[0.12, 0.88, 0.28], [0.12, 1.2, 0.28]], // prettier-ignore
  // GLSL: where a point of it is now (p) and which way it faces (n). His hands go the same way
  move: `if(pt==12.){${roofs('.2', '.55')}return;}
 // the cloth hangs in folds and comes off the pole like water; when he runs it flies out behind him. Then the pole bends, and leans in its cup
 float f=.28-p.z,sway=sin(T*1.3+s*20.),k=clamp(p.y-.62,0.,2.5);
 if(aM.y==25.){float r=min(w,1.),q=f*(5.2-1.4*r)-T*(3.4+4.6*r)+s*9.,m=min(f*1.6,1.)*(.10+.035*r),dx=m*cos(q)*(5.2-1.4*r)*1.1,t=mix(mix(1.05,.18,r)+.10*sway,1.5,lie),c=cos(t),z=sin(t);
  p.y+=-f*f*mix(.17,.02,r)+.03*f*sin(q*.7+p.y*2.);f*=mix(.86,.97,r);float x=m*sin(q+(p.y-2.)*.9);n=normalize(vec3(n.x,n.y,n.x*dx*2.));
  p.x=.12-f*z+x*c;p.z=.28-f*c-x*z;n.xz=vec2(n.x*c+n.z*z,n.z*c-n.x*z);}
 p.z-=k*k*(.022+.050*w+.010*sway);p.x+=k*(.085+.012*sway)+k*k*.012*sin(ph)*w;p.z+=k*(-.02+.10*w);rx(p,n,-.75*bend*(1.-lie),.66);`,
  // GLSL: he leans back a little against the weight
  pose: `crouch+=.02;bend-=.07*(1.-w)*(1.-lie);twist*=.5;apart=.45;`,
  mat: { flag: 25 },
  paint: {
    25: `f.d=1.05;f.up=.4;float l=.26-q.z;vec2 c=vec2(l-.50,q.y-2.07);float r=length(c),a=atan(c.y,c.x)/6.2832+.5,hem=max(smoothstep(.055,.045,q.y-1.62-.05*l),smoothstep(.055,.045,2.52-.06*l-q.y));
 f.line=-1.1*pen(abs(r-.26),mix(.055,.018,a),px)*smoothstep(.0,.06,a)*smoothstep(.75,.45,dt.b+a*.25)-.85*max(hem,smoothstep(.055,.045,l));`, // the flag: a ring drawn with one stroke, a pale hem
  },
};
