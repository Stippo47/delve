// Round 22 (lane tell22): which fights show danger zones (floor telegraphs), whose, and how big. Node, no drawing.
//   node tools/tell22/survey.mjs [scenario ids...] [--seed N]
globalThis.location = { search: '?x' };
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import fs from 'node:fs';
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const S = await import('../../js/show.js'), { setSeed } = await import('../../js/util.js'), { freshSave } = await import('../../js/save.js');
const save = { ...freshSave(), cheat: true };
let ids = args.filter((a, i) => !a.startsWith('--') && !(i && args[i - 1].startsWith('--')));
if (!ids.length) ids = fs.readdirSync('scenarios').map((f) => f.replace('.json', ''));
for (const id of ids) {
  const scn = JSON.parse(fs.readFileSync(id.includes('/') ? id + '.json' : `scenarios/${id}.json`, 'utf8')); scn.id = id;
  setSeed(+opt('seed', 1000)); const run = S.newShow(save, scn); const seen = new Set(), by = {}; let steps = 0;
  while (!run.summary && steps < 60 * 150) {
    S.updateShow(run, 1 / 60); steps++;
    for (const z of run.world.danger) if (!seen.has(z)) {
      seen.add(z); const who = z.src || z.by; const k = (who ? who.kind + (who.def.boss ? '(boss)' : '') : '-') + ' ' + z.shape + (z.quiet ? ' q' : '') + (z.cancelled ? ' c' : '') + (z.unseen ? ' u' : '');
      const size = z.shape === 'line' ? Math.round(Math.hypot(z.x2 - z.x1, z.y2 - z.y1)) + 'x' + z.hw : z.r || z.r1;
      (by[k] = by[k] || { n: 0, sizes: new Set(), t: new Set() }).n++; by[k].sizes.add(size); by[k].t.add(+(z.max).toFixed(2));
    }
  }
  console.log(`== ${id} (${(steps / 60).toFixed(0)}s, ${seen.size} zones)`);
  for (const [k, v] of Object.entries(by).sort((a, b) => b[1].n - a[1].n)) console.log(`   ${v.n}  ${k}  size ${[...v.sizes].slice(0, 4).join(',')}  tell ${[...v.t].slice(0, 4).join(',')}`);
}
