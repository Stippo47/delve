// lane a24-ranged: my own contact sheet of finished board pictures (for checking only; never sent).
//   node tools/a24-ranged/contact.mjs out.png <prefix> [cols] [width]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, write } from './lib.mjs';
import { shots } from '../bases19/shot.mjs';
const [out, prefix, cols = 3, w = 520] = process.argv.slice(2);
const dir = path.join(ROOT, 'docs/clips/a24-ranged');
const files = fs.readdirSync(dir).filter((f) => new RegExp('^(' + prefix + ')').test(f) && f.endsWith('.png') && !f.startsWith('_'));
const h = `<body style="margin:0;background:#fff"><div style="display:grid;grid-template-columns:repeat(${cols},${w}px);gap:4px">${files.map((f) => `<img src="${pathToFileURL(path.join(dir, f)).href}" style="width:${w}px">`).join('')}</div></body>`;
const html = path.join(dir, '_contact.html'); write(html, h);
await shots([{ src: html, out, w: cols * (+w + 4), h: 400, full: true, wait: 800 }]);
console.log(files.length);
