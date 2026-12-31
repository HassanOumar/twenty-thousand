// Soldiers close up, on one sheet of stills: every kind from several sides and in everything he does.
//   FILM=run,act,rise  STEPS=8   a movement in stills, one after the other (name 0 to 7)     WHO=0.1,0.7   his own number: another man, another head
//   KIND=shield,water  SHOW=stand,walk,act,…  OUT=folder  SIDES=-0.5,0.9,2.6  FAR=1.3  PLACE=pit  NIGHT=1   node tools/look.mjs <build.html> tools/figures.mjs 1280x640
const { KIND: only = '', SHOW = 'stand,walk,act', OUT = '.', SIDES = '-0.5', FAR = '1.15', PLACE = '', SMALL = '', FILM = '', STEPS = 8, WHO = '', UP = '0.22', HIGH = '0.12' } = process.env;
// what is set in every step: [act, how fast he walks, dazed, lying, awake, in the air]
const DO = {
  stand: [0, 0, 0, 0, 1, 0],
  walk: [0, 0.5, 0, 0, 1, 0],
  run: [0, 1.2, 0, 0, 1, 0],
  half: [0.5, 0, 0, 0, 1, 0],
  act: [1, 0, 0, 0, 1, 0],
  charge: [1, 1, 0, 0, 1, 0],
  shields: [2, 0, 0, 0, 1, 0],
  panic: [3, 1, 0, 0, 1, 0],
  kneel: [-1, 0, 0, 0, 1, 0],
  dazed: [0, 0, 1, 0, 1, 0],
  rise: [0, 0, 0, 0.5, 1, 0],
  thrown: [0, 0, 0, 0.6, 1, 1.4],
  sleep: [0, 0, 0, 0, 0, 0],
};
// a movement: k 0 to 1 is how far it is; the seventh number is the phase of his step
const FILMS = {
  walk: (k) => [0, 0.6, 0, 0, 1, 0, k * 3.1416],
  run: (k) => [0, 2.1, 0, 0, 1, 0, k * 3.1416],
  charge: (k) => [min1(k * 2), 0, 0, 0, 1, 0, 0],
  act: (k) => [k, 0, 0, 0, 1, 0, 0],
  bow: (k) => [-min1(k * 1.2), 0, 0, 0, 1, 0, 0],
  daze: (k) => [0, 0, min1((1 - k) * 3), 0, 1, 0, 0],
  rise: (k) => [0, 0, 0, 1 - k, 1, 0, 0],
  wake: (k) => [0, 0, 0, 0, k * 0.4, 0, 0],
  panic: (k) => [3, 2, 0, 0, 1, 0, k * 3.1416],
  fall: (k) => [0, 0, 0, 1, 1, Math.max(0, 1 - k * 1.2), 0],
  flight: (k) => [0, 0, 0, 0, 1, 0.1 + 1.2 * Math.sin(k * 3.1), 0],
};
const min1 = (v) => Math.min(1, v);
export default async ({ page, say, nap, ev }) => {
  page.on('pageerror', (e) => say('PAGE ERROR', e.message));
  await nap(1500);
  await ev(`setOpt('artall', true); pages.open('art', { tab: 'soldiers' }); 0`);
  const l = await ev('pages.list.art.l.map((q) => q.id)');
  for (const id of only ? only.split(',') : l) {
    await nap(200);
    await ev(`pages.list.art.at = ${l.indexOf(id)}; pages.list.art.live(); 0`);
    await nap(300);
    for (let k = 0, calm = 0; k < 400 && calm < 4; k++, await nap(60)) calm = (await ev(`!curtain && !!artRoom?.seen && artRoom.key === 'soldiers${l.indexOf(id)}'`)) ? calm + 1 : 0;
    await ev(`pages.root.style.opacity = 0; window.FIG = nA - 1; window.FDO = null; if (!window.FON) { window.FON = 1; on('step', () => { const i = FIG, d = window.FDO; if (!d || !artRoom) return; act[i] = d[0]; pace[i] = d[1]; ph[i] += 0.17 * d[1]; hp[i] = 99; if (d[5]) py[i] = d[5]; if (d[6] != null) ph[i] = d[6]; if (window.FWHO != null) sd[i] = window.FWHO; daze[i] = d[2]; low[i] = d[3]; aw[i] = d[4]; }, 99); } 0`);
    const steps = FILM ? FILM.split(',').flatMap((f) => Array.from({ length: +STEPS }, (_, k) => [f + k, FILMS[f](k / (STEPS - 1))])) : SHOW.split(',').map((d) => [d, DO[d]]);
    for (const who of WHO ? WHO.split(',') : ['']) {
      for (const [show, now] of steps)
        for (const side of SIDES.split(',')) {
          await ev(`window.FIG = nA - 1; window.FDO = ${JSON.stringify(now)}; window.FWHO = ${who || 'null'}; Object.assign(artRoom, { yaw: ${side}, spin: 0, p: ${UP}, zoom: 1, D: ${SMALL || `4.9 * KIND[ty[FIG]].size * ${FAR}`}, y: ${HIGH}, least: 1 }); artRoom.nowD = artRoom.D; 0`);
          await nap(FILM ? 200 : show === 'stand' ? 420 : 300);
          await page.screenshot({ path: `${OUT}/${id}${who && '-' + who}-${show}-${side}.png` });
        }
    }
    say(id);
  }
};
