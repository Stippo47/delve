// lane a24-axes: a contact sheet of finished board pictures (the lane's own checking only).  node tools/a24-axes/contact.mjs out.png id id ...
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { shots } from '../bases19/shot.mjs';
const [out, ...ids] = process.argv.slice(2), W = 430, dir = path.resolve('docs/clips/a24-axes');
let h = `<body style="margin:0;display:grid;grid-template-columns:repeat(3,${W}px);background:#fff">`;
for (const id of ids) h += `<img src="${pathToFileURL(path.join(dir, id + '.png')).href}" style="width:${W}px">`;
const page = out.replace(/\.png$/, '.html'); fs.writeFileSync(page, h);
await shots([{ src: page, out, w: W * 3, h: Math.ceil(ids.length / 3) * Math.round(W * 845 / 1290), scale: 1 }]);
fs.unlinkSync(page);
