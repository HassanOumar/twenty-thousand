// ───────── what the kinds of soldiers carry, one file for each kind (the numbers are those of the table KIND in soldiers/kinds.js). From above one tells them
// apart by it. An entry:
//   man     how the man under it is built (clayMan in soldiers/figures.js), or `mesh(lo)`: all of him built by hand
//   gear    (m, lo) adds the thing to him: part 6 what stands in the hand, 9 the rest; `lo` = for further away, with fewer corners
//   tiny    the simplest shape of all, for the crowd in the distance (soldiers/tiny.js)
//   hands   [left, right]: where he holds the thing, in the place where it was built. Without an entry the arm swings freely, with a fourth value ('act', or 'duo': whenever a spear needs both hands)
//           the hand goes there only so far; { at: […] } = a point that does not move with the thing
//   move    GLSL: brings a point p of the thing (and the way n it faces) to where it is now. The hands go through the same, so they never let go.
//           There is: T time, s his own number 0 to 1, act what he does 0 to 1, w how fast he walks, ph the step, aM.y the material, pt the part
//   stance  GLSL: moves the whole of him once arms and gear have their place, so hands and things go together: void stance(inout vec3 p,inout vec3 n), run for
//           every part (pt), feet too: leave out pt 1 and 2 and he keeps standing where he stands. Not for the rider
//   pose    GLSL: bends him, before all else; knees, cloth, arms and gear follow by themselves and the feet stay where they stand. Add to: crouch (metres the hips go
//           down, to .27), bend (over the hips, forward), back and sway (hips backwards, sideways), twist (left shoulder forward), apart (0 to 1: a fighting step, left
//           foot in front), gaze (how much of `bend` the head does not follow), duo. There is also speed (metres a second) and `act`. Not for the rider.
//           pose: 'crouch+=.12*act;bend-=.25*act;apart=act;'
//   mat     { name: number } its own materials, then MAT.name; numbers 40 to 99 are free (30 to 39 belong to the hero)
//   paint   { number: GLSL } how such a material is painted: fills f (see `figure` in soldiers/figure-paint.js), q = place where it was built, px = size of a point
// An arm reaches 0.52 from the shoulder (0.17 × `stout`, 1.0, 0): what is further away is not reached.
const kit = {};
const HAND = 0.25, // from the shoulder to the elbow
  FORE = 0.27; // and on to the middle of the hand
// The GLSL of all kinds, or of those in the list `who` only. Every piece stands in it once and side by side, not one inside the other: the graphics driver
// needs several times as long for a program in which the same piece is built in twice or lies ten branches deep.
const kindsOf = (who) => Object.entries(kit).filter(([t]) => !who || who.includes(+t));
const kitCode = (who) => {
  const n = (v) => (v % 1 ? String(v) : v.toFixed(1)),
    when = (t) => `${t === '11' ? 'HERO&&' : ''}ty==${t}.`,
    all = kindsOf(who),
    movers = all.filter(([, k]) => k.move),
    side = (t, h, k) => {
      if (!h) return '';
      const still = !Array.isArray(h),
        a = still ? h.at : h;
      return `if(q${k ? '>' : '<'}0.){h=vec3(${a.slice(0, 3).map(n)});k=${a[3] || '1.'};${still ? 'own=false;' : ''}}`;
    };
  return `
float broad(){return ${all.filter(([, k]) => k.man?.stout || k.stout).map(([t, k]) => `ty==${t}.?${n(k.man?.stout || k.stout)}:`).join('')}1.;}
// A spear, or what is held like one: everything turns round the right hand. Upright on the ground, carried, level in both hands, over the shield, across the knees, his crutch
void spear(inout vec3 p,inout vec3 n){if(pt==9.){p=unhip(p);n.yz=vec2(hc*n.y+hs*n.z,hc*n.z-hs*n.y);return;}
 float prop=max(hurt,rise);if(pt<5.)p.y-=.22*rise+(pt==3.?.58*prop+.28*(1.-level)*(1.-max(kn,prop))+.35*stab*level:0.); // the hands slide on the shaft: in a thrust it runs through the left one
 vec3 at=vec3(.3,.95,.22);float go=smoothstep(.05,.4,w),a=mix(-bend+.03,.13+.05*sin(ph*2.),go),y=-.34*level;p-=at;
 if(hold>.5)a=.12;else{at=mix(unhip(at),vec3(.29,1.02+.015*sin(ph*2.),.17),go);
 if(level>0.){at=mix(at,vec3(.27,.76+.02*sin(ph*2.)*w,-.03+.36*stab),level);a=mix(a,1.60-bend+.03*sin(ph*2.+1.)*w+.02*sin(T*31.+s*50.)*max(ac,0.),level);}
 if(lock>.5){at=unhip(vec3(.29,1.25,.13));a=1.27-bend+.02*sin(T*3.+s*40.);}
 if(kn>0.){float c=cos(1.52*kn),q=sin(1.52*kn);p.xy=vec2(c*p.x-q*p.y,q*p.x+c*p.y);n.xy=vec2(c*n.x-q*n.y,q*n.x+c*n.y);at=mix(at,unhip(vec3(.21,.40,.33)),kn);a=mix(a,-bend,kn);y=(fract(s*37.)-.5)*.5*kn;}
 if(prop>0.){at=mix(at,unhip(vec3(.13,.95,.40)),prop);a=mix(a,-bend-.05,prop);}
 if(lie>0.){at=mix(at,vec3(.36,.80,-.10),lie);a=mix(a,.05,lie);}
 if(air>0.){at=mix(at,vec3(.42,1.0,.18),air);a=mix(a,.25+.55*sin(T*6.+s*30.),air);y=air*(.5*sin(T*7.+s*50.)-.5);}}
 rx(p,n,a,0.);ry(p,n,y);p+=at;}
// a point of what he carries
void tool(inout vec3 p,inout vec3 n){
 ${movers.map(([t, k]) => `if(${when(t)}){${k.move}\n}`).join('')}
 if(${movers.map(([t]) => `!(${when(t)})&&`).join('')}(pt!=9.||ty==0.))spear(p,n);
 if(uArmyWaves>0.){float k=min(waveNow.w,1.)*(1.-.5*sl),u=min(waveNow.x,1.);p.y+=.25*k+(pt==6.?.50:.24)*u;p.z+=.2*k+(pt==6.?0.:.16)*u;}}
// how the whole man moves
void stance(inout vec3 p,inout vec3 n){${all.filter(([, k]) => k.stance).map(([t, k]) => `if(${when(t)}){${k.stance}\n}`).join('')}}
// where a hand holds it, on the thing as it was built: q −1 left, 1 right; k how firmly; own: this point moves with the thing
vec3 grip(float q,out float k,out bool own){vec3 h=vec3(0);own=true;k=0.;
 ${all.map(([t, k]) => `if(${when(t)}){${side(t, k.hands?.[0], 0)}${side(t, k.hands?.[1], 1)}}`).join('')}
 return h;}`;
};
const kitPose = (who) => `/*pose*/${kindsOf(who).filter(([, k]) => k.pose).map(([t, k]) => `if(${t === '11' ? 'HERO&&' : ''}ty==${t}.){${k.pose}\n}`).join('')}`; // prettier-ignore
const kitPaint = (who) => `/*paint*/${kindsOf(who).flatMap(([, k]) => Object.entries(k.paint || {})).map(([m, code]) => `\n if(m==${m}.){${code}}`).join('')}`; // prettier-ignore
