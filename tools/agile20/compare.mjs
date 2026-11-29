// Lane agile20: two measure.mjs --json files side by side (duel win rates per hero: the top and bottom; party sets).
//   node tools/agile20/compare.mjs tools/agile20/out/before.json tools/agile20/out/after.json
import FS from 'node:fs';
const [A, B] = process.argv.slice(2).map((f) => JSON.parse(FS.readFileSync(f, 'utf8')));
const wr = (o) => (o ? Math.round(100 * o[1] / o[0]) : null);
const rows = Object.keys(A.hero).map((k) => [k, wr(A.hero[k]), wr(B.hero[k]), A.hero[k][0]]).sort((x, y) => y[2] - x[2]);
console.log('duel win % (before -> after, fights):'); for (const r of rows) console.log(`  ${r[0].padEnd(14)} ${String(r[1]).padStart(3)} -> ${String(r[2]).padStart(3)}  (${r[3]})`);
const sd = (a) => { const m = a.reduce((s, x) => s + x, 0) / a.length; return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length).toFixed(1); };
console.log(`spread (sd of duel win %): ${sd(rows.map((r) => r[1]))} -> ${sd(rows.map((r) => r[2]))}`);
console.log('party sets (party won, secs):'); for (const k of Object.keys(A.foeSets)) { const a = A.foeSets[k], b = B.foeSets[k]; console.log(`  ${k.slice(5).padEnd(44)} ${a.partyWon}/${a.n} ${(a.secs / a.n).toFixed(0)}s -> ${b.partyWon}/${b.n} ${(b.secs / b.n).toFixed(0)}s`); }
