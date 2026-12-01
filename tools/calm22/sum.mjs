// Round 22 (lane calm22): read a count.mjs file and print the busiest seconds and what fills them.
//   node tools/calm22/sum.mjs docs/clips/calm22/count-before.jsonl [--at 33,34] [--top 8]
import fs from 'node:fs';
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const L = fs.readFileSync(args[0], 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const fxN = (r) => Object.values(r.F).reduce((a, e) => a + e[0], 0), mN = (r) => Object.values(r.M).reduce((a, b) => a + b, 0);
const stN = (r) => Object.entries(r.S).filter(([k]) => /burn|chill|cold|wet|shock|curse|poison|radiance|frozen|rooted/.test(k)).reduce((a, [, b]) => a + b, 0);
// per film second: mean particles, area, fx, marks, statuses
const secs = [];
for (const r of L) { const s = Math.floor(r.f / 30); const e = secs[s] || (secs[s] = { s, n: 0, np: 0, area: 0, fx: 0, m: 0, st: 0, shots: 0, H: 0, maxp: 0 }); e.n++; e.np += r.np; e.area += r.area; e.fx += fxN(r); e.m += mN(r); e.st += stN(r); e.shots += r.shots; e.H += r.H; e.maxp = Math.max(e.maxp, r.np); }
for (const e of secs) for (const k of ['np', 'area', 'fx', 'm', 'st', 'shots', 'H']) e[k] = +(e[k] / e.n).toFixed(1);
console.log('sec  parts(max)  area   fx  marks status shots patches');
for (const e of secs) console.log(String(e.s).padStart(3), String(e.np).padStart(6), `(${e.maxp})`.padStart(6), String(e.area).padStart(7), String(e.fx).padStart(5), String(e.m).padStart(5), String(e.st).padStart(5), String(e.shots).padStart(5), String(e.H).padStart(5));
const tot = { np: 0, area: 0, fx: 0 }; for (const e of secs) { tot.np += e.np; tot.area += e.area; tot.fx += e.fx; }
console.log('whole fight mean: particles', (tot.np / secs.length).toFixed(1), 'area', (tot.area / secs.length).toFixed(0), 'fx', (tot.fx / secs.length).toFixed(1));
// what fills the chosen seconds (or the 5 busiest by particle area)
const at = opt('at') ? opt('at').split(',').map(Number) : [...secs].sort((a, b) => b.area - a.area).slice(0, 5).map((e) => e.s);
const top = +opt('top', 10);
for (const s of at) {
  const rs = L.filter((r) => Math.floor(r.f / 30) === s);
  const P = {}, F = {}, M = {}, S = {};
  for (const r of rs) { for (const [k, e] of Object.entries(r.P)) { const x = P[k] || (P[k] = [0, 0, 0]); x[0] += e[0]; x[1] += e[1]; x[2] = Math.max(x[2], e[2]); } for (const [k, e] of Object.entries(r.F)) { const x = F[k] || (F[k] = [0, 0]); x[0] += e[0]; x[1] = Math.max(x[1], e[1]); } for (const [k, v] of Object.entries(r.M)) M[k] = (M[k] || 0) + v; for (const [k, v] of Object.entries(r.S)) S[k] = (S[k] || 0) + v; }
  const n = rs.length;
  console.log(`\n== film second ${s} (fight time ${rs[0].t}s): particles ${(rs.reduce((a, r) => a + r.np, 0) / n).toFixed(0)}`);
  console.log(' particles (mean count, mean size, life):', Object.entries(P).sort((a, b) => b[1][0] - a[1][0]).slice(0, top).map(([k, e]) => `${k} ${(e[0] / n).toFixed(1)} sz${(e[1] / e[0]).toFixed(1)} ${e[2]}s`).join(' | '));
  console.log(' fx (mean count, life):', Object.entries(F).sort((a, b) => b[1][0] - a[1][0]).slice(0, top).map(([k, e]) => `${k} ${(e[0] / n).toFixed(1)} ${e[1]}s`).join(' | '));
  console.log(' marks:', Object.entries(M).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / n).toFixed(1)}`).join(' | '));
  console.log(' statuses (bodies):', Object.entries(S).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / n).toFixed(1)}`).join(' | '));
}
// over the whole fight: which particle looks and fx make up the most
const P = {}, F = {};
for (const r of L) { for (const [k, e] of Object.entries(r.P)) { const x = P[k] || (P[k] = [0, 0]); x[0] += e[0]; x[1] += e[0] * Math.PI * (e[1] / e[0]) ** 2; } for (const [k, e] of Object.entries(r.F)) F[k] = (F[k] || 0) + e[0]; }
const pt = Object.values(P).reduce((a, e) => a + e[0], 0), ft = Object.values(F).reduce((a, b) => a + b, 0);
console.log('\n== whole fight, particle looks by share of particle-frames:'); for (const [k, e] of Object.entries(P).sort((a, b) => b[1][0] - a[1][0]).slice(0, 14)) console.log(`  ${(100 * e[0] / pt).toFixed(1)}%  ${k}`);
console.log('== whole fight, effects by share of effect-frames:'); for (const [k, v] of Object.entries(F).sort((a, b) => b[1] - a[1]).slice(0, 20)) console.log(`  ${(100 * v / ft).toFixed(1)}%  ${k}`);
