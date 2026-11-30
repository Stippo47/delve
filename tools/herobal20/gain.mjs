// Round 20b, lane herobal20: how much a format's score moved per unit of log power between two runs (a check of the tuner's gain).
//   node tools/herobal20/gain.mjs <runA> <runB> <powerA.json|1> <powerB.json>
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from '../tourney20/lib.mjs';
import { strength } from './strength.mjs';
import { FORMATS, TIERS } from './suite.mjs';
const [a, b, pa, pb] = process.argv.slice(2);
const L = (l) => strength(JSON.parse(readFileSync(resolve(ROOT, 'docs/herobal20/data', l + '.json'), 'utf8')));
const P = (f) => (f === '1' ? {} : JSON.parse(readFileSync(f, 'utf8')));
const A = L(a), B = L(b), PA = P(pa), PB = P(pb);
for (const t of TIERS) {
  const out = [];
  for (const f of [...FORMATS, 'str']) { let sxy = 0, sxx = 0; const xs = [], ys = [];
    for (const h of Object.keys(B.R[t])) { const x = Math.log((PB[h] || 1) / (PA[h] || 1)); const y = B.R[t][h][f] - A.R[t][h][f]; if (isNaN(y)) continue; xs.push(x); ys.push(y); }
    const mx = xs.reduce((s, v) => s + v, 0) / xs.length, my = ys.reduce((s, v) => s + v, 0) / ys.length;
    xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; }); out.push(`${f} ${(sxy / sxx).toFixed(0)}`); }
  console.log(`tier ${t}: ` + out.join(', '));
}
