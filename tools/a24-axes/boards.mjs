// lane a24-axes: the board pictures, ONE item per picture: the axe alone, large, on a neutral floor; beside it the
// plain base person (js/folk.js) holding it, and the same at game size (a hero's box is 44 px on the phone) in four
// facings on a floor tone and on dark. The game's outline is put on a copy for the picture (lib.mjs).
//   node tools/a24-axes/boards.mjs [boardId ...]   -> docs/clips/a24-axes/<item id>.png
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { folkSvg, BASE } from '../../js/folk.js';
import { axeSvg, wieldAxe, axeName } from '../../js/gear-axes.js';
import { img, write, GAME_PX } from './lib.mjs';
import { ALL_BOARDS } from './pool.mjs';
import { openEdge } from '../edge.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'docs/clips/a24-axes');
const want = process.argv.slice(2);
const items = ALL_BOARDS.filter((b) => !want.length || want.includes(b.id)).flatMap((b) => b.items);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const row = (svg, bg, col) => `<div style="background:${bg};border-radius:10px;padding:8px 10px;display:flex;gap:10px;align-items:center"><span style="font:600 11px system-ui;color:${col};width:40px;line-height:1.2">game size</span>${[0, 90, 180, 270].map((d) => img(svg, GAME_PX, d)).join('')}</div>`;
const BATCH = 14;
for (let s = 0; s < items.length; s += BATCH) {
  const part = items.slice(s, s + BATCH);
  let h = `<body style="margin:0;background:#EDE6D8;color:#2B2230">`;
  for (const it of part) {
    const ax = axeSvg(it.spec), fig = wieldAxe(folkSvg(BASE), it.spec);
    h += `<div id="b-${it.id}" style="width:860px;padding:12px 16px 16px;box-sizing:border-box;background:#EDE6D8">
<div style="font:700 22px system-ui">${esc(it.label)}</div><div style="font:500 13px system-ui;opacity:.75;margin:2px 0 6px">${esc(axeName(it.spec))}${it.text ? ' &middot; ' + esc(it.text) : ''}</div>
<div style="display:flex;gap:14px;align-items:center"><div style="background:#E2D9C6;border-radius:14px">${img(ax, 480)}</div>
<div style="display:flex;flex-direction:column;gap:10px;align-items:center"><div style="background:#E2D9C6;border-radius:14px">${img(fig, 250)}</div>${row(fig, '#77895A', '#EEF3DE')}${row(fig, '#3E3743', '#CFC6D6')}</div></div></div>`;
  }
  const page = path.join(OUT, `_boards${s}.html`); write(page, h);
  const edge = await openEdge();
  try {
    const ctx = await edge.browser.newContext({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1.5 });
    const p = await ctx.newPage(); await p.goto(pathToFileURL(page).href); await p.waitForTimeout(900);
    for (const it of part) await p.locator(`#b-${it.id}`).screenshot({ path: path.join(OUT, it.id + '.png') });
  } finally { await edge.close(); }
  fs.unlinkSync(page);
  console.log('batch', s / BATCH + 1, part.map((i) => i.id).join(' '));
}
console.log(items.length, 'pictures ->', OUT);
