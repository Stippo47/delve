// lane a24-hats: the board pictures, one item per picture. Each picture: the piece alone, large, on a floor tone; the
// plain base person wearing it, large; and under them the person wearing it at game size (a hero's box is 44 px) in
// four facings, on the floor tone and on cream. The game's outline is put back on a copy for the picture
// (tools/bases19/lib.mjs). Extra pictures: one item on twelve hair styles (fit-*), one item in each condition (cond-*),
// one item in each material (mat-*), one item with each extra piece (deco-*).
//   node tools/a24-hats/boards.mjs [item ...]      -> docs/clips/a24-hats/<item>-g<grade>.png (+ thumbs/)
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { folkSvg, BASE } from '../../js/folk.js';
import { hatSvg, wearHat, HEADWEAR, HAT_KEYS, MATS, CONDS, DECOS, normalHat } from '../../js/gear-hats.js';
import { ROOT, img, write, GAME_PX } from '../bases19/lib.mjs';
import { openEdge } from '../edge.mjs';
const OUT = path.join(ROOT, 'docs/clips/a24-hats');
const want = process.argv.slice(2);
const FLOOR = '#BDB4A2', CREAM = '#EDE6D8';
const folk = folkSvg(BASE);
const gameRow = (svg, bg, col) => `<div style="background:${bg};border-radius:12px;padding:8px 14px;display:flex;gap:14px;align-items:center"><span style="font:600 12px system-ui;color:${col};width:58px;line-height:1.25">game size</span>${[0, 90, 180, 270].map((d) => img(svg, GAME_PX, d)).join('')}</div>`;
const pictures = [];
// item x grade
for (const k of HAT_KEYS.filter((k) => !want.length || want.includes(k))) {
  const it = HEADWEAR[k];
  for (let g = 0; g < 4; g++) {
    const spec = { item: k, grade: g }, worn = wearHat(folk, spec);
    pictures.push({ id: `${k}-g${g}`, html: `<div style="font:700 22px system-ui;padding:6px 0 2px">${it.grades[g]}</div><div style="font:500 14px system-ui;color:#5A5060;padding-bottom:8px">${it.name}, grade ${g + 1} of 4 (${['crude', 'plain', 'fine', 'grand'][g]})</div>
      <div style="display:flex;gap:12px"><div style="background:${FLOOR};border-radius:14px">${img(hatSvg(spec), 380)}</div><div id="t-${k}-g${g}" style="background:${FLOOR};border-radius:14px">${img(worn, 380)}</div></div>
      <div style="display:flex;gap:12px;margin-top:10px">${gameRow(worn, FLOOR, '#3E3644')}${gameRow(worn, CREAM, '#3E3644')}</div>` });
  }
}
// extras: one item per picture, shown several ways
const FOLKS = [['bowl cut', { hair: 'bowl' }], ['long', { hair: 'long', body: 'feminine', hairCol: 'blonde' }], ['afro', { hair: 'afro', hairCol: 'black', skin: 'dark' }], ['two braids', { hair: 'braids', body: 'feminine', hairCol: 'ginger' }], ['ponytail', { hair: 'ponytail', hairCol: 'umber' }], ['mohawk', { hair: 'mohawk', body: 'brute', hairCol: 'black' }], ['bun, long beard', { hair: 'bun', body: 'old', hairCol: 'grey', beard: 'long' }], ['curly, full beard', { hair: 'curly', hairCol: 'chestnut', beard: 'full' }], ['locs', { hair: 'locs', hairCol: 'black', skin: 'deep' }], ['bunches', { hair: 'pigtails', body: 'young', hairCol: 'sandy' }], ['bob', { hair: 'bob', body: 'feminine', hairCol: 'black' }], ['shaggy, fat', { hair: 'messy', hairCol: 'sandy', beard: 'stubble', body: 'fat' }]];
const cell = (svg, label, px = 200) => `<div style="background:${FLOOR};border-radius:12px;padding:4px;text-align:center;font:600 13px system-ui">${img(svg, px)}<div style="display:flex;justify-content:center;gap:8px;align-items:center;padding:2px 0 4px">${img(svg, GAME_PX)}<span>${label}</span></div></div>`;
const grid = (cells, n = 4) => `<div style="display:grid;grid-template-columns:repeat(${n},1fr);gap:8px">${cells.join('')}</div>`;
const extra = (id, title, sub, cells, n) => pictures.push({ id, html: `<div style="font:700 22px system-ui;padding:6px 0 2px">${title}</div><div style="font:500 14px system-ui;color:#5A5060;padding-bottom:8px">${sub}</div>${grid(cells, n)}` });
if (!want.length || want.includes('extras')) {
  for (const [k, g] of [['strawhat', 1], ['horned', 1], ['hood', 1], ['bandana', 1], ['kettle', 1], ['crown', 1], ['headband', 1], ['coif', 1], ['tricorn', 2], ['witch', 1], ['turban', 1], ['greathelm', 1]]) {
    const spec = { item: k, grade: g };
    extra(`fit-${k}`, `${HEADWEAR[k].grades[g]} on twelve heads`, 'Hair pressed under the piece is cut where it would stick out above it; side locks, braids, tails and beards come out from under it.', FOLKS.map(([l, fk]) => cell(wearHat(folkSvg({ ...BASE, ...fk }), spec), l, 170)), 6);
  }
  for (const [k, g, conds] of [['strawhat', 1, ['none', 'torn', 'patched']], ['horned', 1, ['none', 'dented', 'cracked']], ['hood', 1, ['none', 'torn', 'patched']], ['kettle', 2, ['none', 'dented', 'cracked', 'patched']], ['skullhelm', 1, ['none', 'cracked', 'dented']], ['wizard', 1, ['none', 'torn', 'patched']]]) {
    extra(`cond-${k}`, `${HEADWEAR[k].grades[g]}: wear and tear`, 'The same piece as made, then each condition: a bite out of the edge, a crack, a sewn or riveted patch.', conds.map((c) => cell(wearHat(folk, { item: k, grade: g, cond: c }), CONDS[c])), conds.length);
  }
  for (const [k, g, mats, more] of [['horned', 1, ['iron', 'steel', 'bronze', 'blackiron', 'gold', 'copper'], {}], ['kasa', 1, ['straw', 'reed', 'lacquer', 'iron'], {}], ['crown', 2, ['gold', 'silver', 'bronze', 'iron', 'bone', 'wood'], {}], ['hood', 1, ['cloth', 'wool', 'felt', 'linen'], { col: 'green' }], ['strawhat', 1, ['straw', 'reed', 'felt'], {}], ['laurel', 2, ['leaf', 'gold', 'silver', 'wood'], {}]]) {
    extra(`mat-${k}`, `${HEADWEAR[k].grades[g]}: materials`, 'One shape in each material it can be made of (colour only: the grade is what changes the shape).', mats.map((m) => cell(wearHat(folk, { item: k, grade: g, mat: m, ...more }), MATS[m].name)), Math.min(mats.length, 6));
  }
  for (const [k, g] of [['pothelm', 1], ['strawhat', 1], ['headband', 1], ['nasal', 1]]) {
    const ds = HEADWEAR[k].deco;
    extra(`deco-${k}`, `${HEADWEAR[k].grades[g]}: extra pieces`, 'The same piece bare, then with each extra it takes (any mix works).', [cell(wearHat(folk, { item: k, grade: g }), 'bare')].concat(ds.map((d) => cell(wearHat(folk, { item: k, grade: g, deco: [d] }), DECOS[d]))), Math.min(ds.length + 1, 5));
  }
}
let h = `<body style="margin:0;background:${CREAM};color:#2B2230">`;
for (const p of pictures) h += `<div id="b-${p.id}" style="width:${p.id.startsWith('fit-') ? 1120 : 800}px;padding:10px 16px 16px;box-sizing:border-box;background:${CREAM}">${p.html}</div>`;
const page = path.join(OUT, '_boards.html'); write(page, h + '</body>');
fs.mkdirSync(path.join(OUT, 'thumbs'), { recursive: true });
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1.5 });
  const p = await ctx.newPage(); await p.goto(pathToFileURL(page).href); await p.waitForTimeout(1500);
  for (const q of pictures) {
    await p.locator(`#b-${q.id}`).screenshot({ path: path.join(OUT, q.id + '.png') });
    if (await p.locator(`#t-${q.id}`).count()) await p.locator(`#t-${q.id}`).screenshot({ path: path.join(OUT, 'thumbs', q.id + '.png') });
  }
} finally { await edge.close(); }
fs.unlinkSync(page);
console.log(pictures.length, 'pictures ->', OUT);
