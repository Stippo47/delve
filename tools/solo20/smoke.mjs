// Round 20, lane solo20: a quick look that the solo forms go: a few 1v1s for each hero that has one, counting each form.
//   node tools/solo20/smoke.mjs [hero,hero] [--n 6] [--tier 3]
import { fight, seedOf, HERO_IDS } from '../tourney20/lib.mjs';
const { SOLO_CASTS } = await import('../../js/solo.js');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const heroes = (args[0] && !args[0].startsWith('--') ? args[0].split(',') : ['paladin', 'cleric', 'bard', 'dame', 'griffon', 'bulwark', 'shaman', 'cultist', 'enchantress', 'valkyrie', 'oldguard']);
const n = +opt('n', 6), tier = +opt('tier', 3), foes = ['archer', 'wildmane', 'pyromancer', 'twinfang', 'tower', 'monk'];
for (const h of heroes) {
  for (const k in SOLO_CASTS) delete SOLO_CASTS[k];
  let win = 0, fights = 0, secs = 0;
  for (const f of foes) for (let s = 0; s < n; s++) { const r = fight({ a: [{ k: h, n: 1, tier }], b: [{ k: f, n: 1, tier }], seed: seedOf('solo', h, f, s) }); fights++; secs += r.t; win += r.w === 'a' ? 1 : r.w === 'draw' ? 0.5 : 0; }
  console.log(h.padEnd(12), `${(win / fights * 100).toFixed(0)}%`.padStart(4), (secs / fights).toFixed(0).padStart(4) + 's', JSON.stringify(Object.fromEntries(Object.entries(SOLO_CASTS).map(([k, v]) => [k, +(v / fights).toFixed(2)]))));
}
