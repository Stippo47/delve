// lane a24-axes: a look sheet for the lane's own checking (not a board).  node tools/a24-axes/sheet.mjs <set> <out.png> [px]
import fs from 'node:fs';
import { folkSvg, BASE } from '../../js/folk.js';
import { axeSvg, wieldAxe, AXE_FAMILIES, AXE_GRADES, AXE_MATERIALS, AXE_CONDITIONS, AXE_DECOR, AXE_SCHOOLS, axeName } from '../../js/gear-axes.js';
import { img, write } from './lib.mjs';
import { shots } from '../bases19/shot.mjs';
const [set, out, pxIn] = process.argv.slice(2), px = +pxIn || 260;
const extra = Object.fromEntries(process.argv.slice(5).map((a) => a.split('=')).map(([k, v]) => [k, v.includes('+') || k === 'condition' || k === 'decor' ? v.split('+').filter(Boolean) : v]));
const items = [];
const add = (spec) => items.push({ ...extra, ...spec });
if (set === 'family') for (const k in AXE_FAMILIES) add({ family: k });
if (set === 'grade') for (const k in AXE_GRADES) add({ grade: k });
if (set === 'material') for (const k in AXE_MATERIALS) add({ material: k });
if (set === 'condition') for (const k in AXE_CONDITIONS) add({ condition: [k] });
if (set === 'decor') for (const k in AXE_DECOR) add({ decor: [k] });
if (set === 'school') for (const k in AXE_SCHOOLS) add({ school: k });
const cols = Math.min(items.length, +(extra.cols || 6));
let h = `<body style="margin:0;background:#EDE6D8;font:12px sans-serif;display:grid;grid-template-columns:repeat(${cols},${px}px)">`;
for (const spec of items) {
  const fig = wieldAxe(folkSvg(BASE), spec);
  h += `<div style="position:relative;height:${px + 70}px">${img(axeSvg(spec), px)}<b style="position:absolute;left:4px;top:2px;width:${px - 8}px">${axeName(spec)}</b><div style="display:flex;gap:6px;align-items:end;background:#77895A;padding:3px">${img(fig, 64)}${img(fig, 44)}${img(fig, 44, 180)}</div></div>`;
}
const page = out.replace(/\.png$/, '.html'); write(page, h);
await shots([{ src: page, out, w: cols * px, h: Math.ceil(items.length / cols) * (px + 70), scale: 1 }]);
fs.unlinkSync(page);
console.log(out, items.length);
