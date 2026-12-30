// Part of tools/check.mjs: does the weight of the fight still work (src/weapons/weight.js, docs/FIGHT.md)? Prints one line for the fast loops and one for the
// plain ones, and returns how many things are wrong. No picture, no browser: how it looks is for eyes.
// plain: only the plain loops or only the fast ones; left out: both
export function fight(load, plain) {
  let wrong = 0;
  for (const slow of plain === undefined ? [false, true] : [plain]) {
    const g = load({ seed: 5, slow });
    g.ev('begin(); hero.hp = hero.max = 1e9; window.passes = (n) => { for (let k = 0; k < n; k++) step(1 / 60); }; window.passes(30)');
    const r = JSON.parse(
      g.ev(`(() => {
        const out = {}, h = hero;
        // thrown over open ground: how far, how high, and the line is gone
        const x0 = h.x, z0 = h.z;
        h.inv = 0; // the night begins with a moment of rest
        out.hit = shoveHero(0, 1, 6, 0.3, 'check', 30);
        let steps = 0;
        out.high = 0;
        while ((h.thrown > 0 || h.down > 0 || stop > 0) && steps++ < 200) { window.passes(1); out.high = max(out.high, h.y || 0); }
        out.far = hypot(h.x - x0, h.z - z0);
        out.lost = 1e9 - h.hp;
        out.twice = shoveHero(0, 1, 6, 0.3, 'check', 30); // just hit: not again at once
        // thrown against walls from everywhere: never out on the other side
        out.through = 0;
        const all = [...boxes.map((b) => [...b.slice(0, 4)]), ...pillars.filter((b) => b[2] > 2).map((b) => [b[0], b[1], b[2], b[2]])]; // round a thin pillar he slides
        for (let q = 0; q < 160 && all.length; q++) {
          const b = all[(q * 7) % all.length], a = q * 2.4, X = b[0] + sin(a) * (b[2] + 2), Z = b[1] + cos(a) * (b[3] + 2);
          if (abs(X) > HALF - 2 || abs(Z) > HALF - 2 || blocked(X, Z)) continue;
          Object.assign(h, { x: X, z: Z, vx: 0, vz: 0, inv: 0, thrown: 0, down: 0 });
          stop = 0;
          shoveHero(b[0] - X, b[1] - Z, 9, 0.25);
          window.passes(45);
          if ((h.x - b[0]) * (X - b[0]) + (h.z - b[1]) * (Z - b[1]) < 0 && abs(h.x - b[0]) < b[2] + 0.5 && abs(h.z - b[1]) < b[3] + 0.5) out.through++;
          if (abs(h.x) > HALF || abs(h.z) > HALF || h.x !== h.x) out.through++;
        }
        // a sleeping block: thrown on their backs, up again
        begin(); h.hp = h.max = 1e9; window.passes(30);
        const s = squads.filter((s) => s.n > 100).sort((a, b) => hypot(b.x - h.x, b.z - h.z) - hypot(a.x - h.x, a.z - h.z))[0];
        out.fell = topple(s.x, s.z, 4, 0.6);
        out.up = 0;
        for (let lying = 1; lying && out.up < 300; out.up++) { window.passes(1); lying = 0; near(s.x, s.z, 9, (i) => { if (low[i] > 0.3 || py[i] > 0.05) lying++; }); }
        // a ring: crack, hold, break from the edge to the middle, those outside fall
        const news = [], inside = countIn(circle(s.x, s.z, 6, 60), s.x, s.z, 6), n0 = kills;
        for (const n of ['crack', 'weigh', 'break', 'ringblast']) on(n, () => news.push(n));
        makeRing(circle(s.x, s.z, 6, 60));
        out.cracked = out.lying = 0;
        for (let k = 0; k < 100; k++) {
          window.passes(1);
          let c = 0, l = 0;
          near(s.x, s.z, 14, (i) => { if (fl[i] > 1) c++; if (low[i] >= 1) l++; });
          out.cracked = max(out.cracked, c);
          out.lying = max(out.lying, l);
          if (k === 99) out.left = c;
        }
        out.inside = inside;
        out.broken = kills - n0;
        // anywhere inside the ring: one single point is a matter of luck
        out.shards = 0;
        for (let k = 0; k < 49; k++) out.shards = max(out.shards, strewn(s.x + (k % 7) - 3, s.z + ((k / 7) | 0) - 3));
        out.news = news.join(' ');
        // a dash into a block that stands: he bounces off, comes down on his feet, and nobody is thrown aside
        begin(); h.hp = h.max = 1e9; window.passes(30);
        const w = squads.filter((s) => s.n > 100).sort((a, b) => hypot(b.x - h.x, b.z - h.z) - hypot(a.x - h.x, a.z - h.z))[0];
        let edge = 0;
        for (let i = 0; i < nA; i++) if (squad[i] === w.id && abs(px[i] - w.x) < 1) edge = max(edge, pz[i] - w.z);
        const face = w.z + edge + 1.6;
        Object.assign(h, { x: w.x, z: face, px: w.x, pz: face, vx: 0, vz: 0, ux: 0, uz: -1, inv: 0, dash: 0, thrown: 0, down: 0, charges: 2, sinceDash: 9 });
        out.lay = 0;
        const hp = h.hp;
        dash();
        for (let k = 0; k < 40; k++) { window.passes(1); out.lay = max(out.lay, h.down); }
        out.back = h.z - face;
        out.price = hp - h.hp;
        // a dash through loose soldiers: a plough
        begin(); h.hp = h.max = 1e9; window.passes(30);
        for (let k = 0; k < 90; k++) add(h.x + (k % 9) * 0.55 - 2.2, h.z - 2 - Math.floor(k / 9) * 0.6, 0, true);
        window.passes(2);
        Object.assign(h, { ux: 0, uz: -1, vx: 0, vz: 0, inv: 0, dash: 0, thrown: 0, down: 0, charges: 2, sinceDash: 9 });
        dash();
        out.ploughed = 0;
        for (let k = 0; k < 12; k++) { window.passes(1); let l = 0; near(h.x, h.z, 9, (i) => { if (low[i] > 0.3 || py[i] > 0.1) l++; }); out.ploughed = max(out.ploughed, l); }
        // the open space (soldiers/one-body.js): all but the brave keep away from a hero in full fire, and come back when he has been hit
        begin(); h.hp = h.max = 1e9; window.passes(30);
        for (let k = 0; k < 140; k++) add(h.x + sin(k * 2.4) * (4 + k * 0.03), h.z + cos(k * 2.4) * (4 + k * 0.03), 0, true);
        const shy = () => { let n = 0; near(h.x, h.z, 1.9, (i) => (n += st[i] === 1 && !mood[i] && !(low[i] > 0) && sd[i] > 0.13)); return n; },
          fire = (n) => { for (let k = 0; k < n; k++) { h.hp = h.max; dread.hp = h.hp; h.ember = 3; row.n = 5; h.inv = 1; window.passes(1); } };
        fire(260); out.shy = shy(); out.open = dread.r;
        dread.shut = 9; fire(150); out.bold = shy();
        return JSON.stringify(out);
      })()`),
    );
    const bad = [
      !r.hit && 'he is not hit',
      (r.far < 5 || r.far > 6.8) && 'thrown too far or not far enough',
      r.high < 0.4 && 'does not fly',
      r.lost < 14 && 'costs nothing',
      r.twice && 'hit twice at once',
      r.through && 'thrown through a wall',
      r.fell < 20 && 'nobody falls',
      (r.up < 30 || r.up > 200) && 'they do not lie there, or do not get up',
      r.cracked < r.inside * 0.7 && 'no cracks',
      r.left && 'cracks that stay',
      r.broken < r.inside * 0.7 && 'the ring does not break them',
      r.lying < 15 && 'nobody outside the ring falls',
      !/^crack weigh break ringblast/.test(r.news) && 'wrong order: ' + r.news,
      (r.back < 1.5 || r.back > 5) && 'a dash into a standing block does not bounce off',
      r.lay && 'after the bounce he lies on the ground',
      !(r.price > 0) && 'the bounce costs nothing',
      r.ploughed < 20 && 'a dash does not throw loose soldiers aside',
      (r.open < 2 || r.shy > 3) && 'no open space round a hero in full fire',
      r.bold < 4 && 'they do not come back when he has been hit',
      !(r.shards > 0) && 'the broken leave no shards',
    ].filter(Boolean);
    wrong += bad.length;
    console.log(
      `${bad.length ? 'BAD ' + bad.join(', ') + ' |' : 'ok  '} fight, ${slow ? 'plain' : 'fast'} loops: thrown ${r.far.toFixed(1)} m and ${r.high.toFixed(1)} high for ${r.lost.toFixed(0)}, ${r.fell} fell and were up after ${(r.up / 60).toFixed(1)} s, ring round ${r.inside}: ${r.cracked} cracked, ${r.broken} broke, ${r.lying} outside fell, bounced ${r.back.toFixed(1)} m back for ${r.price.toFixed(1)}, ${r.ploughed} ploughed aside, open space ${r.open.toFixed(1)} m with ${r.shy} in it, then ${r.bold}`,
    );
  }
  return wrong;
}
