// lane a24-facehair: one picture per item (never a composite of many): the item large on the base person on a plain
// floor; under it the same at game size (a hero's box is 44 px on the phone) in four facings, on a floor tone and on
// dark; then the item on six other people (every build, a spread of skins) at twice game size and at game size. The
// game's outline is put back on a copy for the picture (tools/bases19/lib.mjs).
//   node tools/a24-facehair/boards.mjs [family|id ...]   -> docs/clips/a24-facehair/<family>-<id>.png
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { folkSvg } from '../../js/folk.js';
import { ROOT, img, write, GAME_PX } from '../bases19/lib.mjs';
import { ITEMS, PEOPLE, onPerson } from './items.mjs';
import { openEdge } from '../edge.mjs';
const OUT = path.join(ROOT, 'docs/clips/a24-facehair');
const want = process.argv.slice(2);
const items = ITEMS.filter((it) => !want.length || want.includes(it.fam) || want.includes(it.id)).map((it) => ({ ...it, file: `${it.fam}-${it.id}` }));
const BIG = 600;
const box = (bg, col, label, inner) => `<div style="background:${bg};border-radius:12px;padding:8px 12px;display:flex;gap:12px;align-items:center"><span style="font:600 12px system-ui;color:${col};width:58px;line-height:1.25">${label}</span>${inner}</div>`;
let h = '<body style="margin:0;background:#EDE6D8;font:600 17px system-ui,Segoe UI,sans-serif;color:#2B2230">';
for (const it of items) {
  const svg = folkSvg(it.spec), others = PEOPLE.map((p) => folkSvg(onPerson(it, p)));
  h += `<div id="b-${it.file}" style="width:760px;padding:10px 0 16px;display:flex;flex-direction:column;align-items:center;gap:8px;background:#EDE6D8"><div style="font:700 24px system-ui;padding:4px 0 0">${it.name}</div><div style="font:500 15px system-ui;color:#5A5060">${it.note || ''}</div>`
    + `<div>${img(svg, BIG)}</div>`
    + `<div style="display:flex;gap:10px">${box('#77895A', '#EEF3DE', 'game size', [0, 90, 180, 270].map((d) => img(svg, GAME_PX, d)).join(''))}${box('#3E3743', '#CFC6D6', 'game size', [0, 90, 180, 270].map((d) => img(svg, GAME_PX, d)).join(''))}</div>`
    + box('#D9CFBD', '#5A5060', 'every build, 2x', others.map((s) => img(s, GAME_PX * 2)).join(''))
    + box('#77895A', '#EEF3DE', 'every build, game size', others.map((s) => img(s, GAME_PX)).join('<span style="width:22px"></span>'))
    + '</div>';
}
const page = path.join(OUT, '_boards.html'); write(page, h);
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); await p.goto(pathToFileURL(page).href); await p.waitForTimeout(1500);
  for (const it of items) await p.locator(`#b-${it.file}`).screenshot({ path: path.join(OUT, it.file + '.png') });
} finally { await edge.close(); }
fs.unlinkSync(page);
console.log(items.length, 'pictures ->', OUT);
