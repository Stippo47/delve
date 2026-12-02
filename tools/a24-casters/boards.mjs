// lane a24-casters: the boards' pictures, ONE item per picture: the item alone, large, on a neutral floor; held by the plain
// base person (js/folk.js) at a middle size; and at game size (a hero's box is 44 px on the phone) in four facings on a
// floor tone and on a dark floor. The game's outline is put back on a copy for the picture (tools/bases19/lib.mjs).
//   node tools/a24-casters/boards.mjs [set ...]   -> docs/clips/a24-casters/<set>-<id>.png
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { casterSvg, dressFolk } from '../../js/gear-casters.js';
import { BASE } from '../../js/folk.js';
import { ROOT, img, write, GAME_PX } from '../bases19/lib.mjs';
import { openEdge } from '../edge.mjs';
import { SETS } from './sets.mjs';
const OUT = path.join(ROOT, 'docs/clips/a24-casters');
const want = process.argv.slice(2);
const items = Object.entries(SETS).filter(([set]) => !want.length || want.includes(set)).flatMap(([set, list]) => list.map((it) => ({ ...it, file: `${set}-${it.id}` })));
const row = (svg, bg, col) => `<div style="background:${bg};border-radius:12px;padding:10px 14px;display:flex;gap:14px;align-items:center"><span style="font:600 12px system-ui;color:${col};width:46px;line-height:1.25">game size</span>${[0, 90, 180, 270].map((d) => img(svg, GAME_PX, d)).join('')}</div>`;
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const BATCH = 40;
fs.mkdirSync(OUT, { recursive: true });
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2 });
  for (let b = 0; b < items.length; b += BATCH) {
    const part = items.slice(b, b + BATCH);
    let h = '<body style="margin:0;background:#EDE6D8;color:#2B2230">';
    for (const it of part) {
      const alone = casterSvg(it.spec), held = dressFolk(BASE, it.spec);
      h += `<div id="b-${it.file}" style="width:960px;padding:12px 16px 16px;box-sizing:border-box;background:#EDE6D8"><div style="font:700 24px system-ui">${esc(it.name)}</div><div style="font:500 15px system-ui;color:#5A4E5E;margin:2px 0 8px">${esc(it.text)}</div>`
        + `<div style="display:flex;gap:16px;align-items:flex-start"><div style="background:#DCD3C2;border-radius:14px">${img(alone, 500)}</div>`
        + `<div style="display:flex;flex-direction:column;gap:12px"><div style="background:#CFC6B2;border-radius:14px;width:410px;display:flex;justify-content:center">${img(held, 290)}</div>${row(held, '#77895A', '#EEF3DE')}${row(held, '#3E3743', '#CFC6D6')}</div></div></div>`;
    }
    const page = path.join(OUT, '_boards.html'); write(page, h);
    const p = await ctx.newPage(); await p.goto(pathToFileURL(page).href); await p.waitForTimeout(900);
    for (const it of part) await p.locator(`#b-${it.file}`).screenshot({ path: path.join(OUT, it.file + '.png') });
    await p.close(); fs.unlinkSync(page);
  }
} finally { await edge.close(); }
console.log(items.length, 'pictures ->', OUT);
