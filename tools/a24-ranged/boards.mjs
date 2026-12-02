// lane a24-ranged: the boards, ONE item per picture: the item alone, large, on a neutral floor; the plain person
// holding it, large; and the same at game size (a hero's box is 44 px on the phone) in four facings, on a floor green
// and on a dark tone. The game's outline is put back on a copy for the picture (tools/bases19/lib.mjs).
//   node tools/a24-ranged/boards.mjs [group ...]   -> docs/clips/a24-ranged/<group>-<id>.png
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { rangedOnFolk, rangedSvg, ammoSvg, describeRanged } from '../../js/gear-ranged.js';
import { ROOT, write, fig, item, FIT_JS, GAME_PX } from './lib.mjs';
import { SETS, AMMO_HOLDER, GROUP_NAMES } from './sets.mjs';
import { openEdge } from '../edge.mjs';
const OUT = path.join(ROOT, 'docs/clips/a24-ranged');
const want = process.argv.slice(2);
const items = Object.entries(SETS).filter(([g]) => !want.length || want.includes(g)).flatMap(([g, list]) => list.map((it) => ({ ...it, group: g, file: `${g}-${it.id}` })));
const row = (svg, bg, col) => `<div style="background:${bg};border-radius:12px;padding:10px 14px;display:flex;gap:14px;align-items:center"><span style="font:600 12px system-ui;color:${col};width:46px;line-height:1.25">game size</span>${[0, 90, 180, 270].map((d) => fig(svg, GAME_PX, d)).join('')}</div>`;
let h = `<body style="margin:0;background:#EDE6D8;font:600 17px system-ui,Segoe UI,sans-serif;color:#2B2230">`;
let n = 0;
for (const it of items) {
  n++;
  const spec = it.spec || { ...AMMO_HOLDER[it.ammo.family], ammo: it.ammo };
  const alone = it.ammo ? ammoSvg(it.ammo, { pre: `a${n}x`, flat: it.ammo.family !== 'shot' }) : rangedSvg(spec, { pre: `a${n}x` });
  const held = rangedOnFolk(spec, {}, { pre: `h${n}x` });
  const sub = it.ammo ? `${it.note}. Held: loaded in a plain ${it.ammo.family === 'arrow' ? 'self bow' : it.ammo.family === 'bolt' ? 'light crossbow' : 'sling'}` : `${it.note}. Spec: ${describeRanged(spec)}`;
  h += `<div id="b-${it.file}" style="width:1000px;padding:12px 0 16px;display:flex;flex-direction:column;align-items:center;background:#EDE6D8">
  <div style="font:700 24px system-ui;padding:2px 0 0">${it.name} <span style="font:600 14px system-ui;color:#7A6E66">${GROUP_NAMES[it.group]}</span></div>
  <div style="font:500 14px system-ui;color:#5C524C;max-width:900px;text-align:center;padding:2px 0 8px">${sub}</div>
  <div style="display:flex;gap:16px;align-items:center"><div style="background:#E2D9C7;border-radius:14px;padding:10px">${item(alone, 520, 380)}</div><div style="background:#E2D9C7;border-radius:14px;padding:10px">${fig(held, 380)}</div></div>
  <div style="display:flex;gap:12px;margin-top:12px">${row(held, '#77895A', '#EEF3DE')}${row(held, '#3E3743', '#CFC6D6')}</div></div>`;
}
h += FIT_JS + '</body>';
const page = path.join(OUT, '_boards.html'); write(page, h);
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); await p.goto(pathToFileURL(page).href); await p.waitForSelector('body[data-ready]'); await p.waitForTimeout(500);
  for (const it of items) await p.locator(`#b-${it.file}`).screenshot({ path: path.join(OUT, it.file + '.png') });
} finally { await edge.close(); }
console.log(items.length, 'pictures');
