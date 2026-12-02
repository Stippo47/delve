// Round 24, lane r24-props-dungeon: writes every piece to art/r24/r24-props-dungeon/<name>.svg. Art only.
//   node tools/r24-props-dungeon/build.mjs [--only a,b]
import fs from 'node:fs';
import path from 'node:path';
import { Art } from './lib.mjs';

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const root = path.resolve(here, '..', '..'), outDir = path.join(root, 'art', 'r24', 'r24-props-dungeon');
const args = process.argv.slice(2), oi = args.indexOf('--only'), only = oi >= 0 ? args[oi + 1].split(',') : null;
const mods = fs.readdirSync(here).filter((f) => /^pieces-.*\.mjs$/.test(f)).sort();
fs.mkdirSync(outDir, { recursive: true });
const all = [];
for (const m of mods) for (const p of (await import('./' + m)).default) all.push(p);
for (const p of all) {
  if (only && !only.includes(p.name)) continue;
  const A = new Art(); p.draw(A);
  fs.writeFileSync(path.join(outDir, p.name + '.svg'), A.svg(`${p.title}: ${p.what} (round 24, lane r24-props-dungeon)`));
  console.log('->', p.name);
}
fs.writeFileSync(path.join(here, 'pieces.json'), JSON.stringify(all.map(({ name, title, fam, what, sc, cells }) => ({ name, title, fam, what, sc, cells })), null, 1));
