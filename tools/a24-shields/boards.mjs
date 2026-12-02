// lane a24-shields: one picture per item (never a composite of many): the item alone, large, on a neutral floor; and
// held by the plain base person (js/folk.js) close up and at game size (a hero's 220 box is 44 px) in four facings,
// on a grass floor and a dark floor. The game's outline is put back on a copy for the picture (tools/bases19/lib.mjs).
//   node tools/a24-shields/boards.mjs [set|id-prefix ...]   -> docs/clips/a24-shields/<id>.png
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { shieldSvg, holdShield } from '../../js/gear-shields.js';
import { folkSvg } from '../../js/folk.js';
import { ROOT, img, write, GAME_PX } from '../bases19/lib.mjs';
import { openEdge } from '../edge.mjs';
import { POOL } from './pool.mjs';
const OUT = path.join(ROOT, 'docs/clips/a24-shields');
const want = process.argv.slice(2);
const items = POOL.filter((it) => !want.length || want.some((w) => it.set === w || it.id.startsWith(w)));
const row = (svg, bg, col) => `<div style="background:${bg};border-radius:12px;padding:10px 14px;display:flex;gap:14px;align-items:center"><span style="font:600 12px system-ui;color:${col};width:46px;line-height:1.25">game size</span>${[0, 90, 180, 270].map((d) => img(svg, GAME_PX, d)).join('')}</div>`;
const BATCH = 30;
for (let b = 0; b < items.length; b += BATCH) {
  const part = items.slice(b, b + BATCH);
  let h = `<body style="margin:0;background:#EDE6D8;color:#2B2230">`;
  for (const it of part) {
    const fig = holdShield(folkSvg({}), it.spec);
    h += `<div id="b-${it.id}" style="width:1000px;display:flex;gap:10px;padding:10px;background:#EDE6D8;align-items:center"><div style="display:flex;flex-direction:column;align-items:center"><div style="font:700 22px system-ui;padding:2px 0">${it.label}</div>${img(shieldSvg(it.spec), 560)}</div><div style="display:flex;flex-direction:column;gap:12px;align-items:center"><div style="background:#77895A;border-radius:12px">${img(fig, 250)}</div>${row(fig, '#77895A', '#EEF3DE')}${row(fig, '#3E3743', '#CFC6D6')}</div></div>`;
  }
  const page = path.join(OUT, '_boards.html'); write(page, h);
  const edge = await openEdge();
  try {
    const ctx = await edge.browser.newContext({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 1.5 });
    const p = await ctx.newPage(); await p.goto(pathToFileURL(page).href); await p.waitForTimeout(800);
    for (const it of part) await p.locator(`#b-${it.id}`).screenshot({ path: path.join(OUT, it.id + '.png') });
  } finally { await edge.close(); }
  fs.unlinkSync(page);
  console.log('done', b + part.length, '/', items.length);
}
