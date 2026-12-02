// lane a24-ranged: today's ranged heroes, large, outlined, one per picture (reference for how they hold their gear).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, img, write } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
const OUT = path.join(ROOT, 'docs/clips/a24-ranged/ref');
const list = process.argv.slice(2).length ? process.argv.slice(2) : ['art/heroes/archer.svg', 'art/heroes/slinger.svg', 'art/heroes/crossbowman.svg', 'art/heroes/marksman.svg', 'art/heroes/huntress.svg', 'art/heroes/falconer.svg', 'art/enemies/rattler-jawless-bow.svg', 'art/heroes/trapper.svg', 'art/heroes/grenadier.svg'];
const jobs = [];
for (const f of list) {
  const svg = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const name = path.basename(f, '.svg');
  const html = path.join(OUT, `_${name}.html`);
  write(html, `<body style="margin:0;background:#EDE6D8"><div id="x" style="display:flex;gap:20px;align-items:center;padding:10px">${img(svg, 600)}${img(svg, 50)}</div></body>`);
  jobs.push({ src: html, out: path.join(OUT, name + '.png'), w: 720, h: 640, sel: '#x' });
}
await shots(jobs);
