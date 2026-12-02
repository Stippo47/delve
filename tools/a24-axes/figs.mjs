// lane a24-axes: figures holding axes, for the lane's own checking.  node tools/a24-axes/figs.mjs out.png family,family,... [px]
import fs from 'node:fs';
import { folkSvg, BASE } from '../../js/folk.js';
import { wieldAxe, axeName } from '../../js/gear-axes.js';
import { img, write } from './lib.mjs';
import { shots } from '../bases19/shot.mjs';
const [out, fams, pxIn, bodyIn] = process.argv.slice(2), px = +pxIn || 300;
const list = fams.split(',').map((x) => { const [family, grade, material] = x.split(':'); return { family, grade, material }; });
let h = `<body style="margin:0;background:#EDE6D8;font:12px sans-serif;display:grid;grid-template-columns:repeat(${Math.min(4, list.length)},${px}px)">`;
for (const sp of list) { const fig = wieldAxe(folkSvg({ ...BASE, body: bodyIn || 'average' }), sp); h += `<div style="position:relative">${img(fig, px)}<b style="position:absolute;left:4px;top:2px">${axeName(sp)}</b></div>`; }
const page = out.replace(/\.png$/, '.html'); write(page, h);
await shots([{ src: page, out, w: Math.min(4, list.length) * px, h: Math.ceil(list.length / 4) * px, scale: 1 }]);
fs.unlinkSync(page);
