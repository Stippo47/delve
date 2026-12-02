// lane a24-polearms: a contact sheet of a set for my own checking (never a board)
//   node tools/a24-polearms/quick.mjs <set> <out.png> [px] [cols] [id,id,...]
import fs from 'node:fs';
import { folkSvg } from '../../js/folk.js';
import { polearmSvg, heldSvg } from '../../js/gear-polearms.js';
import { img, write } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
import { SETS, HOLDER } from './sets.mjs';
const [set, out, pxs, cs, ids] = process.argv.slice(2);
const px = +pxs || 300, cols = +cs || 6;
const items = SETS[set].filter((it) => !ids || ids.split(',').includes(it.id));
let h = `<body style="margin:0;background:#EDE6D8;font:600 13px sans-serif;display:grid;grid-template-columns:repeat(${cols},${px}px)">`;
for (const it of items) {
  const a = polearmSvg(it.spec), b = heldSvg(folkSvg(it.folk || HOLDER), it.spec);
  h += `<div style="position:relative;height:${px + 150}px">${img(a, px)}<b style="position:absolute;left:6px;top:2px">${it.name}</b><div style="display:flex;gap:6px;align-items:center;padding-left:8px">${img(b, 140)}<div style="background:#77895A;padding:5px;border-radius:5px;display:flex;gap:4px">${img(b, 49.6)}${img(b, 49.6, 180)}</div></div></div>`;
}
const page = out.replace(/\.png$/, '.html'); write(page, h);
await shots([{ src: page, out, w: cols * px, h: Math.ceil(items.length / cols) * (px + 150), scale: 1 }]);
fs.unlinkSync(page);
