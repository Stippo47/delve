// lane a24-cloaks: one picture per item (never a composite of many): the piece alone, large, on a neutral floor; the
// plain base person wearing it, large; and at game size (a hero's box is 44 px on the phone) in four facings on a
// floor tone and a dark tone. The game's outline is put back on a copy for the picture (tools/bases19/lib.mjs).
//   node tools/a24-cloaks/boards.mjs [set ...] [--only id,id]   -> docs/clips/a24-cloaks/<set>/<id>.png
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { dressSvg, backAloneSvg } from '../../js/gear-cloaks.js';
import { BASE } from '../../js/folk.js';
import { ROOT, img, write, GAME_PX } from '../bases19/lib.mjs';
import { openEdge } from '../edge.mjs';
import { SETS } from './sets.mjs';
const OUT = path.join(ROOT, 'docs/clips/a24-cloaks');
const args = process.argv.slice(2), oi = args.indexOf('--only'), only = oi >= 0 ? args[oi + 1].split(',') : null;
const want = args.filter((a, i) => !a.startsWith('--') && (oi < 0 || i !== oi + 1));
const items = Object.entries(SETS).filter(([set]) => !want.length || want.includes(set)).flatMap(([set, list]) => list.filter((it) => !only || only.includes(it.id)).map((it) => ({ ...it, set })));
const BIG = 460;
const row = (svg, bg, col) => `<div style="background:${bg};border-radius:12px;padding:10px 14px;display:flex;gap:14px;align-items:center"><span style="font:600 12px system-ui;color:${col};width:58px;line-height:1.25">game size</span>${[0, 90, 180, 270].map((d) => img(svg, GAME_PX, d)).join('')}</div>`;
const batch = 24;
for (let b = 0; b < items.length; b += batch) {
  const part = items.slice(b, b + batch);
  let h = `<body style="margin:0;background:#EDE6D8;font:600 17px system-ui,Segoe UI,sans-serif;color:#2B2230">`;
  for (const it of part) {
    const worn = dressSvg({ ...BASE, ...(it.folk || {}) }, it.spec), alone = backAloneSvg(it.spec, (it.folk && it.folk.body) || 'average');
    h += `<div id="b-${it.set}-${it.id}" style="width:1000px;padding:10px 0 16px;display:flex;flex-direction:column;align-items:center;background:#EDE6D8">
<div style="font:700 24px system-ui;padding:4px 0 0">${it.name}</div><div style="font:500 14px system-ui;color:#6A5F70;padding:2px 0 8px">${it.note || ''}</div>
<div style="display:flex;gap:20px"><div style="background:#D8CDB8;border-radius:16px">${img(alone, BIG)}</div><div style="background:#E4DCCB;border-radius:16px">${img(worn, BIG)}</div></div>
<div style="display:flex;gap:12px;margin-top:12px">${row(worn, '#77895A', '#EEF3DE')}${row(worn, '#3E3743', '#CFC6D6')}</div></div>`;
  }
  const page = path.join(OUT, `_boards${b}.html`); write(page, h);
  const edge = await openEdge();
  try {
    const ctx = await edge.browser.newContext({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage(); await p.goto(pathToFileURL(page).href); await p.waitForTimeout(900);
    for (const it of part) { fs.mkdirSync(path.join(OUT, it.set), { recursive: true }); await p.locator(`#b-${it.set}-${it.id}`).screenshot({ path: path.join(OUT, it.set, it.id + '.png') }); }
  } finally { await edge.close(); }
  fs.unlinkSync(page);
}
console.log(items.length, 'pictures ->', OUT);
