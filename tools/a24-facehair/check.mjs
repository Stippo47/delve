// lane a24-facehair: own checking only (not a board): a grid of one family's items, each large with its game-size copy.
//   node tools/a24-facehair/check.mjs <family|id,...> out.png
import fs from 'node:fs';
import { folkSvg } from '../../js/folk.js';
import { img, write, GAME_PX } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
import { ITEMS } from './items.mjs';
const [want, out] = process.argv.slice(2), ws = want.split(',');
const items = ITEMS.filter((it) => ws.includes(it.fam) || ws.includes(it.id)), px = 330, cols = 4;
let h = `<body style="margin:0;background:#EDE6D8;font:600 14px sans-serif;display:grid;grid-template-columns:repeat(${cols},${px}px)">`;
for (const it of items) { const svg = folkSvg(it.spec); h += `<div style="position:relative;height:${px}px">${img(svg, px - 20)}<b style="position:absolute;left:6px;top:2px">${it.id}</b><div style="position:absolute;right:6px;bottom:6px;background:#77895A;padding:4px;border-radius:5px">${img(svg, GAME_PX)}</div></div>`; }
const page = out.replace(/\.png$/, '.html'); write(page, h);
await shots([{ src: page, out, w: cols * px, h: Math.ceil(items.length / cols) * px }]);
fs.unlinkSync(page);
