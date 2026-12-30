// node tools/bot.mjs <seed> <seconds> [code]   One round with the test player that draws rings: how many soldiers fall by rings, how many by weapons.
import { load } from './sim.mjs';
const g = load({ seed: +process.argv[2] || 5 }), ev = g.ev; ev('begin()');
ev(`window.R0=[]; on('ringblast', b => { if (!b.soft) window.R0.push([Math.round(run), Math.round(b.area), b.n, b.kills]); }); TT.bot(true); ${process.argv[4] || ''}`);
const t = Date.now(), log = ev(`TT.play(${+process.argv[3] || 100}, 20)`), r = ev('window.R0'); console.log(`seed ${process.argv[2]}: ${ev('state')} ${ev('run').toFixed(0)} s, broken ${ev('kills')}, by rings ${r.reduce((a, b) => a + b[3], 0)} in ${r.length} rings; [t,kills,level,hp,army] ${JSON.stringify(log)}\n  [t, m2, inside, broken] ${JSON.stringify(r)}  (${((Date.now() - t) / 1000).toFixed(0)} s)`);
