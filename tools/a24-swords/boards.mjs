// lane a24-swords: one picture per sword (never a composite): the sword alone, large, on a neutral floor (one fixed
// scale for every sword, so sizes compare), then the plain person (js/folk.js) holding it, close and at game size
// (a hero's box is 44 px on the phone) in four facings on a floor tone and on a dark floor. The game's outline is put
// back on a copy for the picture (tools/bases19/lib.mjs).
//   node tools/a24-swords/boards.mjs [board ...] [--only id,id]   -> docs/clips/a24-swords/<board>-<id>.png
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { folkSvg, BASE } from '../../js/folk.js';
import { swordSvg, heldSvg, describeSword, ALONE_BOX } from '../../js/gear-swords.js';
import { ROOT, img, write, GAME_PX, LINE, INK, dataUri, outlined } from '../bases19/lib.mjs';
import { openEdge } from '../edge.mjs';
import { POOL } from './pool.mjs';
const OUT = path.join(ROOT, 'docs/clips/a24-swords');
const args = process.argv.slice(2), oi = args.indexOf('--only');
const only = oi >= 0 ? args[oi + 1].split(',') : null;
const want = args.filter((a, i) => !a.startsWith("--") && (oi < 0 || i !== oi + 1));
const items = POOL.filter((it) => (!want.length || want.includes(it.board)) && (!only || only.includes(it.id)));

// the sword alone with the game's outline (the same radius as a figure's, in the same units)
function aloneOutlined(svg) {
  const a = LINE, b = a * 2.5 / 6, c = a * 4.6 / 6;
  const flt = `<filter id="olx" x="-10%" y="-25%" width="120%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="${a.toFixed(2)} ${b.toFixed(2)}" result="a"/><feMorphology in="SourceAlpha" operator="dilate" radius="${b.toFixed(2)} ${a.toFixed(2)}" result="b"/><feMorphology in="SourceAlpha" operator="dilate" radius="${c.toFixed(2)}" result="c"/><feMerge result="d"><feMergeNode in="a"/><feMergeNode in="b"/><feMergeNode in="c"/></feMerge><feFlood flood-color="${INK}"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  return svg.replace('<defs>', '<defs>' + flt).replace('<g id="sword"', '<g filter="url(#olx)"><g id="sword"').replace(/<\/g>\n<\/svg>\n$/, '</g></g>\n</svg>\n');
}
const BIG = 4; // px per unit for the sword alone
const FOLK = BASE;
const row = (svg, bg, col) => `<div style="background:${bg};border-radius:12px;padding:10px 14px;display:flex;gap:14px;align-items:center"><span style="font:600 12px system-ui;color:${col};width:44px;line-height:1.25">game size</span>${[0, 90, 180, 270].map((d) => img(svg, GAME_PX, d)).join('')}</div>`;
let h = `<body style="margin:0;background:#E9E2D3;font:600 17px system-ui,Segoe UI,sans-serif;color:#2B2230">`;
for (const it of items) {
  const alone = aloneOutlined(swordSvg(it.spec));
  const held = heldSvg(folkSvg(it.folk || FOLK), it.folk || FOLK, it.spec);
  const [, , w, hh] = ALONE_BOX;
  h += `<div id="b-${it.id}" style="width:${w * BIG + 40}px;padding:12px 20px 18px;box-sizing:border-box;background:#E9E2D3">
  <div style="font:700 26px system-ui">${it.name}</div><div style="font:500 15px system-ui;color:#5A5060;margin:2px 0 6px">${it.note ? it.note + ' &middot; ' : ''}${describeSword(it.spec)}</div>
  <div style="background:#CFC6B4;border-radius:14px"><img src="${dataUri(alone)}" style="width:${w * BIG}px;height:${hh * BIG}px;display:block"></div>
  <div style="display:flex;gap:16px;align-items:center;margin-top:12px">
    <div style="background:#CFC6B4;border-radius:14px;padding:4px">${img(held, 300)}</div>
    <div style="display:flex;flex-direction:column;gap:12px">${row(held, '#77895A', '#EEF3DE')}${row(held, '#3E3743', '#CFC6D6')}
      <div style="background:#CFC6B4;border-radius:12px;padding:10px 14px;display:flex;gap:14px;align-items:center"><span style="font:600 12px system-ui;color:#5A5060;width:44px;line-height:1.25">2x game</span>${img(held, GAME_PX * 2)}${img(held, GAME_PX * 2, 180)}</div></div>
  </div></div>`;
}
const page = path.join(OUT, '_boards.html'); write(page, h);
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 1.5 });
  const p = await ctx.newPage(); await p.goto(pathToFileURL(page).href); await p.waitForTimeout(1500);
  for (const it of items) await p.locator(`#b-${it.id}`).screenshot({ path: path.join(OUT, `${it.board}-${it.id}.png`) });
} finally { await edge.close(); }
fs.unlinkSync(page);
console.log(items.length, 'pictures ->', OUT);
