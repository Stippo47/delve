// lane a24-casters: own checking only (a contact sheet; never sent): node tools/a24-casters/look.mjs out.png family[-form] ...
//   each item twice: alone, and held by the base person, both at 300 px
import fs from 'node:fs';
import { casterSvg, dressFolk, POOL, normalCaster } from '../../js/gear-casters.js';
import { img, write } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
const [out, ...want] = process.argv.slice(2), px = 300;
const items = want.length ? want.flatMap((w) => { if (w.startsWith('{')) return [{ id: w, spec: normalCaster(JSON.parse(w)) }]; return POOL.filter((it) => it.id === w || it.family === w); }) : POOL;
const cols = 4;
let h = `<body style="margin:0;background:#EDE6D8;font:13px sans-serif;display:grid;grid-template-columns:repeat(${cols},${px * 2}px)">`;
for (const it of items) h += `<div style="position:relative;display:flex">${img(casterSvg(it.spec), px)}${img(dressFolk({}, it.spec), px)}<b style="position:absolute;left:6px;top:2px">${it.id}</b></div>`;
const page = out.replace(/\.png$/, '.html'); write(page, h);
await shots([{ src: page, out, w: cols * px * 2, h: Math.ceil(items.length / cols) * px, scale: 1 }]);
fs.unlinkSync(page);
