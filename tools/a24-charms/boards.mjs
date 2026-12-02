// lane a24-charms: the boards. One picture per item (never a composite of many): the piece alone, large, on a neutral
// floor; the plain person wearing it, large; and the person at game size (a hero's box is 44 px on the phone) in four
// facings on a floor tone and on a dark floor. The game's outline is put back on a copy for the picture (as bases19).
//   node tools/a24-charms/boards.mjs [set ...]   -> docs/clips/a24-charms/<set>-<id>.png
//   node tools/a24-charms/boards.mjs --sheet [set ...]  -> also a contact sheet per set for checking (not for the deck)
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { wearCharms, charmSvg, describeCharm } from '../../js/gear-charms.js';
import { ROOT, img, write, GAME_PX, INK } from '../bases19/lib.mjs';
import { SETS } from './sets.mjs';
import { openEdge } from '../edge.mjs';
const OUT = path.join(ROOT, 'docs/clips/a24-charms');
const args = process.argv.slice(2), sheet = args.includes('--sheet'), want = args.filter((a) => !a.startsWith('--'));
const items = Object.entries(SETS).filter(([set]) => !want.length || want.includes(set)).flatMap(([set, list]) => list.map((it) => ({ ...it, set, file: `${set}-${it.id}` })));

// the piece alone: inline (its ids carry their own prefix), a thinner outline than the figure's, fitted to its box
let uid = 0;
function alone(spec, px) {
  const pre = `a${++uid}_`, r = 2.2, a = r, b = r * 2.5 / 6, c = r * 4.6 / 6;
  const flt = `<filter id="${pre}ol" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="${a} ${b}" result="a"/><feMorphology in="SourceAlpha" operator="dilate" radius="${b} ${a}" result="b"/><feMorphology in="SourceAlpha" operator="dilate" radius="${c}" result="c"/><feMerge result="d"><feMergeNode in="a"/><feMergeNode in="b"/><feMergeNode in="c"/></feMerge><feFlood flood-color="${INK}"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  return charmSvg(spec, { pre }).replace('<defs>', '<defs>' + flt).replace('<g id="sprite">', `<g class="fit" filter="url(#${pre}ol)">`).replace('width="220" height="220"', `width="${px}" height="${px}" class="alone"`);
}
const row = (svg, bg, col) => `<div style="background:${bg};border-radius:12px;padding:10px 14px;display:flex;gap:14px;align-items:center"><span style="font:600 12px system-ui;color:${col};width:46px;line-height:1.25">game size</span>${[0, 90, 180, 270].map((d) => img(svg, GAME_PX, d)).join('')}</div>`;
const BIG = 330;
let h = `<body style="margin:0;background:#EDE6D8;font:600 17px system-ui,Segoe UI,sans-serif;color:#2B2230">`;
for (const it of items) {
  const specs = it.specs || [it.spec], svg = wearCharms(it.folk || {}, specs);
  const sub = it.sub || specs.map((s) => describeCharm(s)).join(' + ');
  h += `<div id="b-${it.file}" style="width:760px;padding:10px 0 14px;display:flex;flex-direction:column;align-items:center;background:#EDE6D8">
<div style="font:700 21px system-ui;padding:4px 0 0">${it.name}</div><div style="font:500 13px system-ui;color:#6A6070;padding:2px 0 6px">${sub}</div>
<div style="display:flex;gap:16px;align-items:center">${it.specs ? '' : `<div style="background:#D8CFBE;border-radius:14px;width:${BIG}px;height:${BIG}px;display:flex;align-items:center;justify-content:center">${alone(it.spec, BIG - 30)}</div>`}<div style="background:#77895A;border-radius:14px;width:${BIG}px;height:${BIG}px;display:flex;align-items:center;justify-content:center">${img(svg, BIG)}</div></div>
<div style="display:flex;gap:12px;margin-top:10px">${row(svg, '#77895A', '#EEF3DE')}${row(svg, '#3E3743', '#CFC6D6')}</div></div>`;
}
h += `<script>for (const s of document.querySelectorAll('svg.alone')) { const b = s.querySelector('.fit').getBBox(), m = Math.max(b.width, b.height) * 0.5 + 8, cx = b.x + b.width / 2, cy = b.y + b.height / 2; s.setAttribute('viewBox', (cx - m) + ' ' + (cy - m) + ' ' + 2 * m + ' ' + 2 * m); }</script>`;
const page = path.join(OUT, '_boards.html'); write(page, h);
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 800, height: 900 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); await p.goto(pathToFileURL(page).href); await p.waitForTimeout(1200);
  for (const it of items) await p.locator(`#b-${it.file}`).screenshot({ path: path.join(OUT, it.file + '.png') });
  if (sheet) { // a contact sheet per set, for my own checking
    for (const set of [...new Set(items.map((i) => i.set))]) {
      const list = items.filter((i) => i.set === set);
      const sh = `<body style="margin:0;background:#EDE6D8;display:flex;flex-wrap:wrap;width:1600px">${list.map((i) => `<div style="width:400px"><img src="${pathToFileURL(path.join(OUT, i.file + '.png')).href}" style="width:400px"></div>`).join('')}</body>`;
      const sp = path.join(OUT, `_sheet.html`); write(sp, sh);
      const q = await ctx.newPage(); await q.setViewportSize({ width: 1600, height: 900 }); await q.goto(pathToFileURL(sp).href); await q.waitForTimeout(500);
      fs.mkdirSync(path.join(OUT, 'check'), { recursive: true });
      await q.screenshot({ path: path.join(OUT, 'check', `${set}.png`), fullPage: true }); await q.close(); fs.unlinkSync(sp);
    }
  }
} finally { await edge.close(); }
fs.unlinkSync(page);
console.log(items.length, 'pictures ->', OUT);
