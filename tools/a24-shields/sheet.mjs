// lane a24-shields: a contact sheet for MY OWN checking (never a board): many items small, with the outline.
//   node tools/a24-shields/sheet.mjs <out.png> <set|id-prefix> ...
import path from 'node:path';
import { shieldSvg, holdShield } from '../../js/gear-shields.js';
import { folkSvg } from '../../js/folk.js';
import { ROOT, img, write, GAME_PX } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
import { POOL } from './pool.mjs';
import fs from 'node:fs';
const [out, ...want] = process.argv.slice(2);
const list = POOL.filter((it) => want.some((w) => it.set === w || it.id.startsWith(w)));
const cols = 6, px = 220;
let h = `<body style="margin:0;background:#EDE6D8;font:12px sans-serif;display:grid;grid-template-columns:repeat(${cols},${px}px)">`;
for (const it of list) {
  const fig = holdShield(folkSvg({}), it.spec);
  h += `<div style="position:relative;height:${px + 70}px">${img(shieldSvg(it.spec), px)}<div style="display:flex;gap:4px;align-items:center;background:#77895A;padding:3px">${img(fig, 70)}${img(fig, GAME_PX)}${img(fig, GAME_PX, 180)}</div><b style="position:absolute;left:4px;top:2px">${it.id}</b></div>`;
}
const page = path.join(ROOT, 'docs/clips/a24-shields/_sheet.html'); write(page, h);
await shots([{ src: page, out, w: cols * px, h: Math.ceil(list.length / cols) * (px + 70), scale: 1 }]);
fs.unlinkSync(page);
