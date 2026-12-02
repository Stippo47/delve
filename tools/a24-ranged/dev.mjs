// lane a24-ranged: my own checking sheet (many items small, not a board).  node tools/a24-ranged/dev.mjs out.png '<json list of specs>'
import path from 'node:path';
import { rangedOnFolk, rangedSvg } from '../../js/gear-ranged.js';
import { ROOT, write, fig, item, FIT_JS, GAME_PX } from './lib.mjs';
import { shots } from '../bases19/shot.mjs';
const [out, json, folk] = process.argv.slice(2);
const list = JSON.parse(json);
let h = `<body style="margin:0;background:#EDE6D8;font:600 13px system-ui"><div id="x" style="display:flex;flex-wrap:wrap;gap:8px;padding:8px;width:1580px">`;
list.forEach((s, i) => {
  const f = rangedOnFolk(s, folk ? JSON.parse(folk) : {}, { pre: 'p' + i + 'x' });
  const t = rangedSvg(s, { pre: 'q' + i + 'x' });
  h += `<div style="background:#E2D9C7;border-radius:8px;padding:4px;width:380px"><div>${JSON.stringify(s)}</div><div style="display:flex;gap:4px;align-items:center">${item(t, 170, 170)}${fig(f, 150)}<div style="background:#77895A;padding:4px">${fig(f, GAME_PX)}</div></div></div>`;
});
h += `</div>${FIT_JS}</body>`;
const html = path.join(ROOT, 'docs/clips/a24-ranged/_dev.html'); write(html, h);
await shots([{ src: html, out, w: 1600, h: 1000, full: true }]);
