// Round 20b, lane herobal20: winners of one 1v1 over seeds 1..N (run once with HEROTUNE=0 and once without, to pick a filmed fight)
import { fight } from '../tourney20/lib.mjs';
const [a, b, tier = 3, n = 16] = process.argv.slice(2);
const out = [];
for (let s = 1; s <= +n; s++) { const r = fight({ a: [{ k: a, n: 1, tier: +tier }], b: [{ k: b, n: 1, tier: +tier }], seed: s }); out.push(`${s}:${r.w}@${Math.round(r.t)}`); }
console.log(out.join(' '));
