// Lane move20: win rate by role in each tournament table of two tourney20 results files (docs/tourney20/results-*.md).
//   node tools/move20/roles.mjs <before label> <after label>
import fs from 'node:fs';
const read = (l) => { const T = {}; let sec = null; for (const line of fs.readFileSync(`docs/tourney20/results-${l}.md`, 'utf8').split('\n')) {
  if (line.startsWith('## ')) { sec = line.slice(3); continue; }
  const c = line.split('|').map((x) => x.trim()); if (!sec || c.length < 6 || !/^\d+$/.test(c[1])) continue;
  const role = c[3], win = parseFloat(c[4]); if (isNaN(win) || !/^[a-z]+$/.test(role)) continue;
  const r = (T[sec] = T[sec] || {}); (r[role] = r[role] || []).push(win); } return T; };
const [A, B] = [read(process.argv[2]), read(process.argv[3])];
const mean = (a) => (a && a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
for (const sec of Object.keys(A)) { if (!B[sec] || /Knockout|Matchups/.test(sec)) continue;
  const roles = Object.keys(A[sec]).sort();
  console.log(sec + ': ' + roles.map((r) => `${r} ${mean(A[sec][r]).toFixed(0)}->${mean(B[sec][r]).toFixed(0)}`).join(', ')); }
