// node tools/check.mjs   Quick check, about half a minute, no browser: builds, starts every place, plays 25 s with the bot, looks for broken
// numbers, and tests the weight of the fight (tools/fight.mjs).
//   --fight          only the fight
//   --only=pit,wall  only these parts, without building
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)),
  only = process.argv
    .find((a) => a.startsWith('--only='))
    ?.slice(7)
    .split(',');
const PARTS = ['palace', 'fight-plain', 'river', 'fight-fast', 'harbour', 'wall', 'town', 'pit'];

function playPlace(load, id) {
  const t = Date.now(),
    g = load({ seed: 3 });
  g.ev(`setPlace('${id}')`);
  g.ev('begin()');
  g.ev(`if (place.id !== '${id}') { setPlace('${id}'); reset(false); }`);
  g.ev('TT.bot(true)');
  g.ev('TT.play(25)');
  const odd = g.ev(`(() => {
      let n = 0;
      for (let i = 0; i < nA; i++) if (!(px[i] === px[i] && pz[i] === pz[i] && py[i] === py[i])) n++;
      return n + (hero.x === hero.x ? 0 : 1);
    })()`),
    broken = g.ev('kills'),
    bad = odd || !broken;
  console.log(
    `${bad ? 'BAD ' : 'ok  '} ${id}: ${g.ev('state')}, broken ${broken}, army ${g.ev('nA')}, broken numbers ${odd}, ${((Date.now() - t) / 1000).toFixed(1)} s`,
  );
  // a new place must not be forgotten here
  const lost = g.ev('Object.keys(places).join()').split(',').filter((p) => !PARTS.includes(p)); // prettier-ignore
  if (lost.length) console.log(`BAD  not checked: ${lost.join(', ')}. Add it to PARTS in tools/check.mjs`);
  return bad || lost.length;
}
async function work(parts) {
  const { load } = await import('./sim.mjs'),
    { fight } = await import('./fight.mjs');
  let bad = 0;
  for (const part of parts)
    try {
      if (part.startsWith('fight') ? fight(load, part === 'fight-plain') : playPlace(load, part)) bad = 1;
    } catch (e) {
      bad = 1;
      console.log(`BAD  ${part}: ${e.stack.split('\n').slice(0, 4).join(' | ')}`);
    }
  return bad;
}

if (only) process.exit(await work(only));
process.stdout.write(execFileSync(process.execPath, [path.join(here, 'build.mjs')]));
const parts = process.argv.includes('--fight') ? PARTS.filter((p) => p.startsWith('fight')) : PARTS;
process.exit(await work(parts));
