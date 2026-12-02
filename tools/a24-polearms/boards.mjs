// lane a24-polearms: the boards' pictures, ONE item per picture: the polearm alone, large, on a neutral floor; the plain
// base person holding it, close; and the same at game size (a hero's box is 44 px on the phone) in four facings, on a
// grass floor and a dark one. The game's outline is put back on a copy (tools/bases19/lib.mjs).
//   node tools/a24-polearms/boards.mjs [set ...]   -> docs/clips/a24-polearms/<set>-<id>.png (+ thumbs/)
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { folkSvg } from '../../js/folk.js';
import { polearmSvg, heldSvg, describe } from '../../js/gear-polearms.js';
import { ROOT, img, write, GAME_PX } from '../bases19/lib.mjs';
import { SETS, HOLDER } from './sets.mjs';
import { openEdge } from '../edge.mjs';
const OUT = path.join(ROOT, 'docs/clips/a24-polearms');
const want = process.argv.slice(2);
const items = Object.entries(SETS).filter(([set]) => !want.length || want.includes(set)).flatMap(([set, list]) => list.map((it) => ({ ...it, file: `${set}-${it.id}` })));
const row = (svg, bg, col) => `<div style="background:${bg};border-radius:12px;padding:10px 12px;display:flex;gap:12px;align-items:center"><span style="font:600 12px system-ui;color:${col};width:40px;line-height:1.2">game size</span>${[0, 90, 180, 270].map((d) => img(svg, GAME_PX, d)).join('')}</div>`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const BATCH = 24;
fs.mkdirSync(path.join(OUT, 'thumbs'), { recursive: true });
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  for (let b = 0; b < items.length; b += BATCH) {
    const chunk = items.slice(b, b + BATCH);
    let h = `<body style="margin:0;background:#EDE6D8;font:600 17px system-ui,Segoe UI,sans-serif;color:#2B2230">`;
    for (const it of chunk) {
      const alone = polearmSvg(it.spec), held = heldSvg(folkSvg(it.folk || HOLDER), it.spec);
      h += `<div id="b-${it.file}" style="width:720px;padding:10px 0 16px;display:flex;flex-direction:column;align-items:center;background:#EDE6D8">
<div style="font:700 22px system-ui;padding:4px 0 0">${esc(it.name)}</div><div style="font:500 13px system-ui;color:#6A6070;max-width:640px;text-align:center">${esc(it.text || describe(it.spec))}</div>
<div id="t-${it.file}" style="background:#E2D9C6;border-radius:14px;margin:8px 0">${img(alone, 560)}</div>
<div style="display:flex;gap:14px;align-items:center"><div style="background:#E2D9C6;border-radius:12px;padding:4px">${img(held, 200)}</div><div style="display:flex;flex-direction:column;gap:10px">${row(held, '#77895A', '#EEF3DE')}${row(held, '#3E3743', '#CFC6D6')}</div></div></div>`;
    }
    const page = path.join(OUT, '_boards.html'); write(page, h);
    await p.goto(pathToFileURL(page).href); await p.waitForTimeout(600);
    for (const it of chunk) { await p.locator(`#b-${it.file}`).screenshot({ path: path.join(OUT, it.file + '.png') }); await p.locator(`#t-${it.file}`).screenshot({ path: path.join(OUT, 'thumbs', it.file + '.png') }); }
    fs.unlinkSync(page);
  }
} finally { await edge.close(); }
console.log(items.length, 'pictures ->', OUT);
