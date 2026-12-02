// lane a24-casters: today's casters, outlined, large (own study): node tools/a24-casters/heroes-look.mjs out.png name...
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, img, write } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
const [out, ...names] = process.argv.slice(2), px = 400, cols = 4;
let h = `<body style="margin:0;background:#EDE6D8;font:14px sans-serif;display:grid;grid-template-columns:repeat(${cols},${px}px)">`;
for (const n of names) h += `<div style="position:relative">${img(fs.readFileSync(path.join(ROOT, 'art/heroes', n + '.svg'), 'utf8'), px)}<b style="position:absolute;left:6px;top:2px">${n}</b></div>`;
const page = out.replace(/\.png$/, '.html'); write(page, h);
await shots([{ src: page, out, w: cols * px, h: Math.ceil(names.length / cols) * px, scale: 1 }]);
fs.unlinkSync(page);
