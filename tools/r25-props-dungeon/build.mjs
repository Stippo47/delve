// Round 25, lane r25-rooms: writes every dungeon prop to art/r25/r25-props-dungeon/<name>.svg. Art only.
//   node tools/r25-props-dungeon/build.mjs [--only a,b]
import fs from 'node:fs';
import path from 'node:path';
import { Art } from './lib.mjs';

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const root = path.resolve(here, '..', '..'), outDir = path.join(root, 'art', 'r25', 'r25-props-dungeon');
const args = process.argv.slice(2), oi = args.indexOf('--only'), only = oi >= 0 ? args[oi + 1].split(',') : null;
const mods = fs.readdirSync(here).filter((f) => /^pieces-r25.*\.mjs$/.test(f)).sort();
fs.mkdirSync(outDir, { recursive: true });
const all = [];
for (const m of mods) for (const p of (await import('./' + m)).default) all.push(p);
for (const p of all) {
  if (only && !only.includes(p.name)) continue;
  const A = new Art(); p.draw(A);
  fs.writeFileSync(path.join(outDir, p.name + '.svg'), A.svg(`${p.title}: ${p.what} (round 25, lane r25-rooms)`));
  console.log('->', p.name);
}
fs.writeFileSync(path.join(here, 'pieces.json'), JSON.stringify(all.map(({ name, title, fam, what, sc, cells, theme, r, sh, flat }) => ({ name, art: 'r25/r25-props-dungeon/' + name, title, fam, what, sc, cells, theme, r, sh, flat })), null, 1));
