// per foe: win rate, mean seconds, draws (time up), for one hero; SOLO=0 for the game without solo forms
import { fight, seedOf } from '../tourney20/lib.mjs';
const [h, n = 4, tier = 3] = process.argv.slice(2);
for (const f of ['archer', 'wildmane', 'pyromancer', 'twinfang', 'tower', 'monk']) {
  let win = 0, secs = 0, up = 0;
  for (let s = 0; s < +n; s++) { const r = fight({ a: [{ k: h, n: 1, tier: +tier }], b: [{ k: f, n: 1, tier: +tier }], seed: seedOf('solo', h, f, s) }); secs += r.t; up += r.up; win += r.w === 'a' ? 1 : r.w === 'draw' ? 0.5 : 0; }
  console.log(f.padEnd(11), (win / n * 100).toFixed(0).padStart(3) + '%', (secs / n).toFixed(0).padStart(4) + 's', 'timeup ' + up);
}
