// Round 20 (lane show20): one staged fight in Node, with its track and summary (debugging a scenario).
//   node tools/show20/one.mjs <id> [--seed N] [--x 2.5 (scale the tune side's counts)]
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
globalThis.location = { search: '?x' }; globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const S = await import(url.pathToFileURL(path.join(ROOT, 'js/show.js'))), { setSeed } = await import(url.pathToFileURL(path.join(ROOT, 'js/util.js')));
const { freshSave } = await import(url.pathToFileURL(path.join(ROOT, 'js/save.js'))); const save = freshSave(); save.cheat = true;
const scn = JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', args[0] + '.json'), 'utf8'));
const m = +opt('x', 1); if (m !== 1) for (const st of [...(scn[scn.tune] || []), ...(scn.waves || []).filter((w) => w.side === scn.tune)]) st.n = Math.max(1, Math.round(st.n * m));
const r = S.runShow(save, scn, +opt('seed', 1000), setSeed);
console.log(r.winner, r.t, 'drama', r.drama, 'late', r.late, 'close', r.close, 'leads', r.leads, 'back', r.back, 'start', r.run.start);
for (const x of r.run.show.track.filter((_, i) => i % 8 === 0)) console.log('  ', x.map((v) => (typeof v === 'number' ? +v.toFixed(2) : v)).join(' '));
for (const sd of ['a', 'b']) console.log(sd, JSON.stringify(r.run.summary.sides[sd].rows.map((x) => [x.k, x.n, x.left, Math.round(x.dmg), x.kills])));
