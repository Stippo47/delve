// lane a24-blunt: render today's heroes that hold blunt weapons, outlined, large, to look at (reference only).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, outlined, dataUri } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
const names = process.argv.slice(2);
const out = path.join(ROOT, 'docs/clips/a24-blunt/ref'); fs.mkdirSync(out, { recursive: true });
const jobs = [];
for (const n of names) {
  const svg = fs.readFileSync(path.join(ROOT, 'art/heroes', n + '.svg'), 'utf8');
  const html = path.join(out, n + '.html');
  fs.writeFileSync(html, `<body style="margin:0;background:#8f8a80"><img src="${dataUri(outlined(svg))}" style="width:600px;height:600px"></body>`);
  jobs.push({ src: html, out: path.join(out, n + '.png'), w: 600, h: 600 });
}
await shots(jobs);
