// lane a24-polearms: today's polearm heroes side by side (own checking, not a board)
import fs from 'node:fs';
import path from 'node:path';
import { img, write, ROOT } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
const out = process.argv[2], names = process.argv.slice(3), px = 420;
let h = `<body style="margin:0;background:#EDE6D8;font:13px sans-serif;display:grid;grid-template-columns:repeat(4,${px}px)">`;
for (const n of names) {
  const svg = fs.readFileSync(path.join(ROOT, n.includes('/') ? n : `art/heroes/${n}.svg`), 'utf8');
  h += `<div style="position:relative;height:${px + 60}px">${img(svg, px)}<b style="position:absolute;left:6px;top:2px">${n}</b><div style="position:absolute;left:10px;bottom:4px;background:#77895A;padding:6px;border-radius:5px;display:flex;gap:6px">${img(svg, 49.6)}${img(svg, 49.6, 90)}</div></div>`;
}
const page = out.replace(/\.png$/, '.html'); write(page, h);
await shots([{ src: page, out, w: 4 * px, h: Math.ceil(names.length / 4) * (px + 60), scale: 1 }]);
fs.unlinkSync(page);
