// lane a24-body: one picture per item (never a composite): the garment ALONE, large, on a neutral floor; beside it the
// plain base person WEARING it, large; under them the worn figure at game size (a hero's box is 44 px on the phone) in
// four facings, on a floor tone and on a dark floor. The game's outline is put on a copy (tools/bases19/lib.mjs).
//   node tools/a24-body/boards.mjs [family|id ...]   -> docs/clips/a24-body/<family>/<id>.png (+ thumbs/<id>.png)
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ROOT, img, write, GAME_PX } from '../bases19/lib.mjs';
import { dressedSvg, bodyAloneSvg } from '../../js/gear-body.js';
import { ALL } from './items.mjs';
import { openEdge } from '../edge.mjs';
const OUT = path.join(ROOT, 'docs/clips/a24-body');
const want = process.argv.slice(2);
const items = ALL.filter((it) => !want.length || want.includes(it.fam) || want.includes(it.id));
const row = (svg, bg, col) => `<div style="background:${bg};border-radius:12px;padding:10px 14px;display:flex;gap:14px;align-items:center"><span style="font:600 12px system-ui;color:${col};width:58px;line-height:1.25">game size</span>${[0, 90, 180, 270].map((d) => img(svg, GAME_PX, d)).join('')}</div>`;
const card = (it) => {
  const { body, ...spec } = it.spec;
  const worn = dressedSvg(body ? { body } : {}, spec), alone = bodyAloneSvg(spec, body || 'average');
  return `<div id="b-${it.id}" style="width:900px;padding:12px 0 16px;display:flex;flex-direction:column;align-items:center;background:#EDE6D8">
<div style="font:700 24px system-ui">${it.name}</div><div style="font:500 15px system-ui;color:#5A5060;padding:2px 0 6px">${it.note}</div>
<div style="display:flex;gap:16px;align-items:center"><div style="background:#D8CFBE;border-radius:18px;padding:6px"><div style="font:600 12px system-ui;color:#6A6070;padding:2px 8px">alone</div>${img(alone, 430)}</div>
<div id="t-${it.id}" style="border-radius:18px;padding:6px"><div style="font:600 12px system-ui;color:#6A6070;padding:2px 8px">worn</div>${img(worn, 400)}</div></div>
<div style="display:flex;gap:12px;padding-top:6px">${row(worn, '#77895A', '#EEF3DE')}${row(worn, '#3E3743', '#CFC6D6')}</div></div>`;
};
const edge = await openEdge();
try {
  for (let i = 0; i < items.length; i += 16) {
    const batch = items.slice(i, i + 16);
    const page = path.join(OUT, '_boards.html'); write(page, `<body style="margin:0;background:#EDE6D8">${batch.map(card).join('')}</body>`);
    const ctx = await edge.browser.newContext({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 1.5 });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(pathToFileURL(page).href); await p.waitForTimeout(800);
    for (const it of batch) {
      fs.mkdirSync(path.join(OUT, it.fam, 'thumbs'), { recursive: true });
      await p.locator(`#b-${it.id}`).screenshot({ path: path.join(OUT, it.fam, it.id + '.png') });
      await p.locator(`#t-${it.id}`).screenshot({ path: path.join(OUT, it.fam, 'thumbs', it.id + '.png') });
    }
    if (errs.length) console.log(errs);
    await ctx.close(); fs.unlinkSync(page);
  }
} finally { await edge.close(); }
console.log(items.length, 'pictures ->', OUT);
