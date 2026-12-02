// lane a24-swords: look at today's sword heroes, big, with the game's outline (study pictures only)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, outlined, dataUri, write } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
const names = process.argv.slice(2);
const dir = path.join(ROOT, 'docs/clips/a24-swords/study');
const jobs = [];
for (const n of names) {
  const svg = fs.readFileSync(path.join(ROOT, 'art/heroes', n + '.svg'), 'utf8');
  const html = `<html><body style="margin:0;background:#8E8676"><img src="${dataUri(outlined(svg))}" style="width:600px;height:600px"></body></html>`;
  const h = path.join(dir, n.replace('/', '_') + '.html'); write(h, html);
  jobs.push({ src: h, out: h.replace('.html', '.png'), w: 600, h: 600 });
}
await shots(jobs);
for (const j of jobs) fs.unlinkSync(j.src);
