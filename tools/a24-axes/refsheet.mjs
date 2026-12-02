// lane a24-axes: a look sheet of today's art (for the lane's own checking, not a board).  node tools/a24-axes/refsheet.mjs out.png file.svg ...
import fs from 'node:fs';
import { img, write } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
const [out, ...files] = process.argv.slice(2), px = 360;
let h = `<body style="margin:0;background:#EDE6D8;font:13px sans-serif;display:grid;grid-template-columns:repeat(${Math.min(4, files.length)},${px}px)">`;
for (const fl of files) { const svg = fs.readFileSync(fl, 'utf8'); h += `<div style="position:relative">${img(svg, px)}<b style="position:absolute;left:6px;top:2px">${fl.split('/').pop()}</b></div>`; }
const page = out.replace(/\.png$/, '.html'); write(page, h);
await shots([{ src: page, out, w: Math.min(4, files.length) * px, h: Math.ceil(files.length / 4) * px, scale: 1 }]);
fs.unlinkSync(page);
