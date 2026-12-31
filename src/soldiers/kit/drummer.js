// ───────── kind 7, the drummer: a drum as big as himself, on two broad straps over his shoulders. By the pale skin with its dark ring one knows him from above.
// He strikes left and right in turn, from the shoulder; `act` 1 = the great blow, both sticks on the skin.
// Of both arms: how far each is on its way (f), how high it is (h), how the skin still trembles (hit)
const DRUM_BEAT = `vec2 f=fract(T*.83+s*3.+vec2(0,.5)),b=clamp((f-.80)/.15,0.,1.),h=smoothstep(.06,.52,f)*(1.-b*b)*aw*(1.-.9*hurt)*(1.-smoothstep(0.,.55,act)),g=fract(f+.05);
 vec2 hits=clamp(1.-g*7.,0.,1.)*cos(g*52.)*aw*step(act,.02);float hit=max(hits.x,hits.y)+clamp(act*3.4-2.4,0.,1.)*cos((1.-act)*30.);`;
const DRUM_AT = [0.66, 0.945], // how far before him its middle is; how high the skin
  DRUM_FIST = [0.21, 1.06, 0.33]; // the right fist while the stick lies on the skin
kit[7] = {
  man: { stout: 1.15, plates: false, head: 'cap' },
  gear: (m, lo) => {
    const [Z, Y] = DRUM_AT,
      [X, H, D] = DRUM_FIST,
      { drum, skin, stick, strap } = kit[7].mat,
      sg = lo ? 8 : 15;
    m.loft(
      lo
        ? [[0.38, 0, 0], [0.38, 0.35, 0.35], [0.66, 0.485, 0.485], [Y + 0.012, 0.4, 0.4]].map((q) => [...q, 0, Z]) // prettier-ignore
        : [[0.375, 0, 0], [0.37, 0.34, 0.34], [0.4, 0.385, 0.385], [0.52, 0.455, 0.455], [0.66, 0.485, 0.485], [0.8, 0.462, 0.462], [0.905, 0.405, 0.405], [0.91, 0.425, 0.425], [0.95, 0.425, 0.425], [Y + 0.018, 0.4, 0.4]].map((q) => [...q, 0, Z]), // prettier-ignore
      sg,
      9,
      drum,
    ).loft(
      (lo ? [[Y + 0.012, 0.4], [Y, 0]] : [[Y + 0.018, 0.4], [Y, 0.37], [Y, 0.2], [Y, 0]]).map(([y, r]) => [y, r, r, 0, Z]), // prettier-ignore
      sg,
      9,
      skin,
    );
    for (const s of [-1, 1]) {
      const at = (t, r, up = 0) => [s * (X - 0.11 * t), H + up - 0.085 * t, D + 0.35 * t, r];
      m.tube(lo ? [at(-0.2, 0.02), at(1, 0.03)] : [at(-0.24, 0.012), at(-0.22, 0.019), at(0.8, 0.014)], lo ? 3 : 5, 9, stick);
      if (!lo) m.tube([at(0.76, 0.012), at(0.8, 0.036), at(0.94, 0.04), at(1.02, 0.026), at(1.04, 0)], 6, 9, stick);
      // the strap: from a ring on the drum over the shoulder, across the back into the belt. Its last end moves with the drum
      const o = m.v.length,
        n = lo ? 3 : 4;
      m.tube(
        (lo
          ? [[0.3, 0.92, 0.37], [0.15, 1.075, 0.03], [-0.1, 0.72, -0.19]] // prettier-ignore
          : [[0.3, 0.9, 0.36], [0.29, 0.965, 0.33], [0.2, 1.045, 0.16], [0.15, 1.082, 0.02], [0.115, 1.0, -0.155], [0.01, 0.84, -0.225], [-0.12, 0.7, -0.19]]).map(([x, y, z]) => [s * x, y, z, 0.013]), // prettier-ignore
        n,
        0,
        strap,
        3.2,
      );
      for (let k = o; k < o + 8 * (n + 1) * (lo ? 1 : 2); k += 8) m.v[k + 6] = 9;
    }
    return noNeedles(m);
  },
  hands: [[-DRUM_FIST[0], DRUM_FIST[1], DRUM_FIST[2]], DRUM_FIST],
  // GLSL: where a point of it is now (p) and which way it faces (n). His hands go the same way
  move: `if(aM.y==66.||pt==3.||pt==4.){${DRUM_BEAT}
  float q=sign(p.x),u=q<0.?h.x:h.y;vec3 K=vec3(q*${DRUM_FIST[0]},${DRUM_FIST[1]},${DRUM_FIST[2]}),d=p-K;if(q<0.&&pt==9.)d*=1.-air;
  rx(d,n,-2.15*pow(u,.7),0.);p=K+d+vec3(q*(.13*u+.06*sin(3.14*u)),.33*u,-.29*u)+vec3(0,.012,0)*(1.-aw);}
 else if(aM.y==65.){${DRUM_BEAT}p.y-=.05*hit*(1.-smoothstep(.0,.38,length(p.xz-vec2(0,${DRUM_AT[0]}))));}
 ${ON_BODY}`,
  // the whole man is in the beat: up and back while a stick is in the air, down into his knees when it falls; the shoulder goes with the arm
  pose: `${DRUM_BEAT}float up=max(h.x,h.y),dn=max(hit,0.)*(1.-act)+act,on=1.-max(lie,rise);apart=max(apart,.6*on);crouch+=(.035+.06*dn-.025*up)*on;bend+=(.05-.15*up+.17*dn)*on;twist+=.26*(h.y-h.x)*on;sway+=.03*(h.x-h.y)*on;`,
  mat: { strap: 62, drum: 64, skin: 65, stick: 66 },
  paint: {
    62: `f.tint=vec3(.86,.72,.46);f.tk=.8;f.d=.08;f.up=.14;f.line=.35*smoothstep(.62,.75,dt.b);`,
    64: `float y=abs(q.y-.665),a=atan(q.x,q.z-${DRUM_AT[0]});f.tint=vec3(.50,.25,.18);f.tk=.85;f.d=.30;f.up=.2;
 if(q.y>.90||y>.27){f.tint=vec3(.30,.20,.17);f.d=.75;}
 else if(abs(y-.185)<.034){f.tint=vec3(.92,.70,.34);f.d=.05;f.line=.75*pen(length(vec2((fract(a*4.4563)-.5)*.10,y-.185)),.016,px);}
 else f.line=.5*pen(abs(fract(a*2.5465)-.5)*.18,.006,px)*step(y,.15);f.line+=.8*pen(min(abs(y-.150),abs(y-.220)),.008,px);`,
    65: `float r=length(vec2(q.x,q.z-${DRUM_AT[0]}));f.tint=vec3(.97,.86,.66);f.tk=.6;f.d=.0;f.up=.3;f.line=max(1.1*smoothstep(.030+px,.026,abs(r-.235)),1.1*smoothstep(.075+px,.070,r))+.5*smoothstep(.345,.385,r)+.15*smoothstep(.6,.75,dt.b);`,
    66: `f.d=q.z>.60?.02:.55;f.tint=q.z>.60?vec3(.95,.82,.60):vec3(.55,.36,.24);f.tk=.6;f.up=.24;`,
  },
};
