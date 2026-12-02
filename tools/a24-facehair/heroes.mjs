// lane a24-facehair: today's bearded heroes side by side (own study).  node tools/a24-facehair/heroes.mjs out.png name...
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, write, dataUri } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
const [out, ...names] = process.argv.slice(2), px = 400, cols = 4;
let h = `<body style="margin:0;background:#EDE6D8;font:14px sans-serif;display:grid;grid-template-columns:repeat(${cols},${px}px)">`;
for (const n of names) h += `<div style="position:relative"><img src="${dataUri(fs.readFileSync(path.join(ROOT, 'art/heroes', n + '.svg'), 'utf8'))}" style="width:${px}px"><b style="position:absolute;left:6px;top:2px">${n}</b></div>`;
const page = out.replace(/\.png$/, '.html'); write(page, h);
await shots([{ src: page, out, w: cols * px, h: Math.ceil(names.length / cols) * px }]);
fs.unlinkSync(page);
