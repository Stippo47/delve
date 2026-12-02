// lane a24-hats: a look at today's heroes' headgear (reference only, not a board)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, img, write } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
const names = process.argv.slice(2);
const jobs = [];
for (const n of names) {
  const svg = fs.readFileSync(path.join(ROOT, 'art/heroes', n + '.svg'), 'utf8');
  const html = `<html><body style="margin:0;background:#8f8a7e;display:flex;gap:20px;align-items:center;padding:10px">${img(svg, 560)}${img(svg, 50)}</body></html>`;
  const p = path.join(ROOT, 'docs/clips/a24-hats/ref', n + '.html'); write(p, html);
  jobs.push({ src: p, out: p.replace('.html', '.png'), w: 680, h: 580 });
}
await shots(jobs);
