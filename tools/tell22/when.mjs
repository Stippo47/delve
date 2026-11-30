// Round 22 (lane tell22): when each danger zone of a fight starts (fight seconds), whose, its shape and size.
//   node tools/tell22/when.mjs <scenario id or path> --seed N
globalThis.location = { search: '?x' };
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import fs from 'node:fs';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const S = await import('../../js/show.js'), { setSeed } = await import('../../js/util.js'), { freshSave } = await import('../../js/save.js');
const id = args[0], scn = JSON.parse(fs.readFileSync(id.includes('/') ? id + '.json' : `scenarios/${id}.json`, 'utf8'));
setSeed(+opt('seed', 1000)); const run = S.newShow({ ...freshSave(), cheat: true }, scn); const seen = new Set(); let n = 0;
while (!run.summary && n < 60 * 200) {
  S.updateShow(run, 1 / 60); n++;
  for (const z of run.world.danger) if (!seen.has(z)) { seen.add(z); const u = z.src || z.by; const size = z.shape === 'line' ? Math.round(Math.hypot(z.x2 - z.x1, z.y2 - z.y1)) : Math.round(z.r || z.r1); console.log(`${run.t.toFixed(2)}  ${u ? u.kind + "#" + u.id : "-"}${z.src ? '' : ' (thrown)'}  ${z.shape} ${size}  tell ${z.max.toFixed(2)}${z.quiet ? ' quiet' : ''}${z.cancelled ? ' warn' : ''}`); }
  for (const u of run.world.units) if (u.act && (u.act.type === 'windup' || u.act.type === 'slam') && !seen.has(u.act)) { seen.add(u.act); if (args.includes("--wind")) console.log(`${run.t.toFixed(2)}  ${u.kind}#${u.id} ${u.act.type} ${u.act.max.toFixed(2)}`); }
}
console.log(`end ${run.t.toFixed(2)} (phase ${run.phase})`);
