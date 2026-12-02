// lane a24-shields: today's shield bearers, big and at game size, for reference (own checking).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, img, write, GAME_PX } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
const names = process.argv.slice(2);
const out = path.join(ROOT, 'docs/clips/a24-shields/ref');
const jobs = [];
for (const n of names) {
  const svg = fs.readFileSync(path.join(ROOT, 'art/heroes', n + '.svg'), 'utf8');
  const h = `<body style="margin:0;background:#EDE6D8">${img(svg, 600)}<div style="display:flex;gap:10px;padding:10px;background:#77895A">${[0, 90, 180, 270].map((d) => img(svg, GAME_PX, d)).join('')}</div></body>`;
  const page = path.join(out, `_${n.replace('/', '-')}.html`); write(page, h);
  jobs.push({ src: page, out: path.join(out, n.replace('/', '-') + '.png'), w: 600, h: 680, scale: 1 });
}
await shots(jobs);
for (const j of jobs) fs.unlinkSync(j.src);
