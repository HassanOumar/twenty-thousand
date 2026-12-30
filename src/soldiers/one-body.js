// ───────── twenty thousand as one body: what happens in one place runs through all of them as a wave.
// The waves are only a picture: nobody walks, nothing is decided and no random number is drawn for them, so no fight changes through them.
//   bodyWave('order', x, z)   from there spears and heads go up, one after the other, and a ripple of light runs over the helmets: that is where to go
//   bodyWave('rise', x, z)    slow and deep: all bow, and a band of shade runs over them
//   bodyWave('fear', x, z, size, from)   they flinch half a step back from it, arms before the face, some drop to their knees; it ebbs away with the distance
// `wave` { kind, x, z, v, reach, size } tells the sound that one begins; its front is v * seconds away from its middle.
const WAVE_SLOTS = 6;
const WAVES = {
  // v: metres a second; wide: metres from the first who stirs to the last who is still again; times: how strong, one entry for each wave of a call,
  // after: seconds between them; lift: spears up, bow: heads down, light: over 0 a ripple of light, under 0 shade
  order: { v: 30, wide: 15, times: [1, 0.75, 0.5], after: 0.75, lift: 1, bow: 0, light: 1 },
  rise: { v: 10, wide: 17, times: [1], after: 0, lift: 0, bow: 1, light: -1 },
  fear: { v: 24, wide: 24, times: [1], after: 0, lift: 0, bow: 0, light: -0.6, back: 1, reach: (size) => 14 + 36 * size },
};
const bodyWaves = {
  all: [],
  at: new Float32Array(WAVE_SLOTS * 4), // x, z, how far the front has come, 1 / width
  pull: new Float32Array(WAVE_SLOTS * 4), // lift, bow, light, back
};
function bodyWave(kind, x, z, size = 1, from = 0) {
  const K = WAVES[kind],
    reach = K.reach ? K.reach(size) : HALF * 3;
  K.times.forEach((k, n) =>
    bodyWaves.all.push({ K, x, z, k: k * min(1, 0.35 + size), from, reach: K.reach ? reach : 0, front: from - K.v * K.after * n }),
  );
  bodyWaves.all.splice(0, max(0, bodyWaves.all.length - WAVE_SLOTS)); // the oldest make room
  emit('wave', { kind, x, z, v: K.v, reach: from + reach, size });
}
onArrive(() => (bodyWaves.all.length = 0));
on('step', (dt) => {
  const L = bodyWaves.all;
  for (let k = L.length - 1; k >= 0; k--) {
    const w = L[k];
    w.front += w.K.v * dt;
    if (w.front - w.K.wide > (w.reach ? w.from + w.reach : HALF * 2.9)) L.splice(k, 1); // ebbed away, or past the farthest corner
  }
});
on('uniforms', (C) => {
  const { all, at, pull } = bodyWaves;
  all.forEach((w, n) => {
    const { K, x, z, front } = w,
      k = w.reach ? w.k * clamp(1 - (front - w.from) / (w.reach + K.wide), 0, 1) : w.k;
    at.set([x, z, front, 1 / K.wide], n * 4);
    pull.set([K.lift * k, K.bow * k, K.light * k, (K.back || 0) * k], n * 4);
  });
  C.uArmyWaves = all.length;
  C.uArmyWave = at;
  C.uArmyPull = pull;
});
on('order', (o) => (!o.done ? bodyWave('order', o.x, o.z) : o.done > 0 && bodyWave('fear', o.x, o.z, 0.5)));
on('giantrise', (g) => bodyWave('rise', g.x, g.z, g.S > 1.2 ? 1 : 0.8));
on('ringblast', (b) => !b.soft && b.kills >= 60 && bodyWave('fear', b.cx, b.cz, min(1, b.kills / 700), b.R));
on('captain', (c) => c.at === 'falls' && bodyWave('fear', c.x, c.z, 0.8));
on('giantfall', (g) => bodyWave('fear', g.x, g.z, 1));

// ───────── the terrible one in their middle: with three embers on the brush and two rings in a row those who hunt him keep away from him, the farther the longer
// the row gets. Every eighth is brave and comes all the same. Once he is hurt they close in again.
const dread = { r: 0, shut: 0, hp: 0 }; // metres they keep away, seconds they dare to come, his health a step ago
onArrive(() => Object.assign(dread, { r: 0, shut: 0, hp: 0 }));
on('step', (dt) => {
  dread.shut = dread.hp - hero.hp > 3 ? 4 : max(0, dread.shut - dt); // a blow, not the elbows of the crowd
  dread.hp = hero.hp;
  const want = hero.alive && hero.ember >= 3 && row.n > 1 && !dread.shut ? 1.8 + 0.3 * min(4, row.n) : 0;
  // it opens in a second or two and closes at once
  dread.r = want > dread.r ? min(want, max(1.2, dread.r) + dt * 0.8) : max(want, dread.r - dt * 5);
});

// ── for the figures' programs (soldiers/figure-paint.js)
// How strongly the waves pull at one who stands at p; s = his own number: each stirs a little later than his neighbour. While no wave runs it costs one question.
// Asked once for a figure, never for a point of the picture: the light travels to the paint beside the number of the material (`waveSend`, `waveGot`).
// The light runs like wind through a field of wheat: a bright edge, and behind it a breath of shade, by which one sees it on pale sleepers too.
// the pose, on top of whatever he does: spear, arms and head go up, or all of him bows
const WAVE_POSE = `uniform float uArmyWaves;uniform vec4 uArmyWave[${WAVE_SLOTS}],uArmyPull[${WAVE_SLOTS}];vec4 waveNow=vec4(0);
vec4 waveV(vec2 p,float s){vec4 r=vec4(0);for(int i=0;i<int(uArmyWaves);i++){float q=(uArmyWave[i].z-length(p-uArmyWave[i].xy))*uArmyWave[i].w-s*.12;if(q>0.&&q<1.4){
 float k=smoothstep(0.,.22,q)*(1.-smoothstep(.28,1.,q));r+=uArmyPull[i]*k;r.z-=.75*max(uArmyPull[i].z,0.)*smoothstep(.35,.75,q)*(1.-smoothstep(.75,1.4,q));}}return r;}
void wavePose(inout vec3 p,inout vec3 n,float pt,float s,float sl){vec4 w=waveNow=waveV(iA.xz,s);float u=min(w.x,1.),b=min(w.y,1.),k=min(w.w,1.)*(1.-.5*sl);
 // fear: he leans back, the arms fly up before his face, his feet go half a step back; every fifth drops to his knees
 if(k>.01){if(fract(s*57.3)<.22)b=max(b,min(1.,k*1.6));if(pt==3.||pt==4.)rx(p,n,-2.*k,.99);else if(pt==9.){p.y+=.25*k;p.z+=.2*k;}if(pt!=1.&&pt!=2.)rx(p,n,-.42*k*(1.-b),.35);
  vec2 a=normalize(iA.xz-uArmyWave[0].xy+1e-3),f=normalize(iB.zw+vec2(0,1e-4));for(int i=1;i<int(uArmyWaves);i++)if(uArmyPull[i].w>.01)a=normalize(iA.xz-uArmyWave[i].xy+1e-3);
  a*=.55*k;p.xz+=vec2(a.x*f.y-a.y*f.x,a.x*f.x+a.y*f.y);}
 if(u>.01){if(pt==6.)p.y+=.50*u;else if(pt==3.||pt==4.)rx(p,n,-1.8*u,.99);else if(pt==5.)rx(p,n,-(.30+.45*sl)*u,1.06);else if(pt==9.){p.y+=.22*u;p.z+=.16*u;}}
 if(b>.01){if(pt==5.)rx(p,n,.40*b,1.06);if(pt!=1.&&pt!=2.&&pt!=6.)rx(p,n,.70*b,.55);p.y*=1.-.20*b*step(p.y,1.6);}}`;
const waveSend = '+.5+.49*clamp(waveNow.z,-1.,1.)';
const waveGot = 'float wave=(fract(vI.y)-.5)/.49;vM=floor(vI.y);';
// over helmets and shoulders, a little under the moonlight on those who are awake; under 0 it is shade
const WAVE_LIGHT = `
void waveLight(inout vec3 c,vec3 N,float wave,float high,float grain){c*=mix(vec3(1),vec3(.72,.70,.78),max(-wave,0.));
 c=mix(c,mix(uPap*1.05,uLite*1.25,uNit)*(.9+.2*grain),max(wave,0.)*.5*smoothstep(.05,.7,N.y)*smoothstep(.45,1.0,high));}`;
