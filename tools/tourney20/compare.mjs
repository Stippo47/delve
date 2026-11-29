// Round 20, lane tourney20: two runs side by side (what moved).
//   node tools/tourney20/compare.mjs <old label> <new label>   -> docs/tourney20/compare-<old>-<new>.md
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from './lib.mjs';
import { build } from './report.mjs';
import { TESTS } from './analyze.mjs';
const [a, b] = process.argv.slice(2);
const load = (l) => JSON.parse(readFileSync(resolve(ROOT, 'docs/tourney20/data', l + '.json'), 'utf8'));
const OA = load(a), OB = load(b), A = build(OA), B = build(OB);
const pct = (x) => Math.round(100 * x) + '%', sgn = (x) => (x > 0 ? '+' : '') + Math.round(x);
const mean = (v) => v.reduce((p, q) => p + q, 0) / v.length;
const L = [`# Tournaments: ${a} against ${b}`, '', `Same events, same seeds; ${a}: ${OA.problems.length} fights threw, ${b}: ${OB.problems.length}.`, ''];
const TITLE = { duel1: '1v1, tier I', duel2: '1v1, tier II', duel3: '1v1, tier III', duo: '2v2 with Paladins', group: 'Alone v three majors', boss2: 'Bosses, tier II', boss3: 'Bosses, tier III' };

L.push('## How long fights last, and how often they run out of time', '', `| Event | Seconds ${a} | Seconds ${b} | Out of time ${a} | Out of time ${b} |`, '|---|---|---|---|---|');
for (const ev of Object.keys(TITLE)) { const fa = OA.fights[ev], fb = OB.fights[ev]; if (!fa || !fb) continue;
  L.push(`| ${TITLE[ev]} | ${mean(fa.map((x) => x[4])).toFixed(1)} | ${mean(fb.map((x) => x[4])).toFixed(1)} | ${(100 * mean(fa.map((x) => x[5]))).toFixed(1)}% | ${(100 * mean(fb.map((x) => x[5]))).toFixed(1)}% |`); }
L.push('');

for (const ev of Object.keys(TITLE)) {
  const ta = A.brackets[ev], tb = B.brackets[ev]; if (!ta || !tb) continue;
  const was = Object.fromEntries(ta.map((r) => [r.k, r]));
  L.push(`## ${TITLE[ev]}`, '', `Top ten, ${a}: ` + ta.slice(0, 10).map((r) => `${r.name} ${pct(r.wr)}`).join(', ') + '.', '', `Top ten, ${b}: ` + tb.slice(0, 10).map((r) => `${r.name} ${pct(r.wr)}`).join(', ') + '.', '');
  L.push(`Bottom five, ${b}: ` + tb.slice(-5).map((r) => `${r.name} ${pct(r.wr)}`).join(', ') + '.', '');
  const mv = tb.map((r) => ({ r, d: 100 * (r.wr - was[r.k].wr), p: was[r.k].rank - r.rank })).sort((x, y) => y.d - x.d);
  L.push('Moved most (win rate, places): up ' + mv.slice(0, 6).map((x) => `${x.r.name} ${sgn(x.d)} (${sgn(x.p)})`).join(', ') + '; down ' + mv.slice(-6).reverse().map((x) => `${x.r.name} ${sgn(x.d)} (${sgn(x.p)})`).join(', ') + '.', '');
}

L.push('## Role tests', '', `| Test | Best of the role, ${a} | Best of the role, ${b} | Best of all, ${b} | Baseline ${a} -> ${b} |`, '|---|---|---|---|---|');
for (const T of TESTS) {
  const ra = A.tests[T.id], rb = B.tests[T.id]; if (!ra || !rb) continue;
  const sc = (x) => (T.unit === 's' ? Math.abs(Math.round(x)) + ' s' : T.unit === '%' ? Math.round(x) + '%' : Math.round(x));
  const top = (R, role) => R.list.filter((r) => !role || r.role === T.role).slice(0, 3).map((r) => `${r.name} ${sc(r.score)}`).join(', ');
  L.push(`| ${T.q} | ${top(ra, 1)} | ${top(rb, 1)} | ${top(rb, 0)} | ${ra.base ? sc(ra.base.score) + ' -> ' + sc(rb.base.score) : ''} |`);
}
L.push('');
const out = resolve(ROOT, `docs/tourney20/compare-${a}-${b}.md`); writeFileSync(out, L.join('\n'));
console.error(`-> docs/tourney20/compare-${a}-${b}.md`);
