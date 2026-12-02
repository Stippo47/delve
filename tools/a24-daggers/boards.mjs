// lane a24-daggers: one picture per item. Large: the item lying on its own on a neutral floor. Beside it: the plain base
// person (js/folk.js) holding it, close, and at game size (a hero's 220 box is 44 px on the phone) in four facings on
// two floors. The game's outline is put on a copy for the picture (tools/bases19/lib.mjs); the school touch is drawn
// over it with its own soft outline (round 23's effect rule), as it would be in game.
//   node tools/a24-daggers/boards.mjs [set ...]   -> docs/clips/a24-daggers/<set>/<id>.png
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { heldFolk, daggerName, normalDagger, DAGGER_FAMILIES } from '../../js/gear-daggers.js';
import { ROOT, outlined, dataUri, write, GAME_PX } from '../bases19/lib.mjs';
import { openEdge } from '../edge.mjs';
import { SETS } from './sets.mjs';
import { aloneSvgOf as aloneSvg } from './alone.mjs';
const OUT = path.join(ROOT, 'docs/clips/a24-daggers');
const want = process.argv.slice(2);
const only = want.filter((w) => w.includes('-')), sets = want.filter((w) => !w.includes('-'));
const im = (svg, px, deg = 0) => `<img src="${dataUri(svg)}" style="width:${px}px;height:${px}px;transform:rotate(${deg}deg);display:block;flex:none">`;
const row = (svg, bg, col) => `<div style="background:${bg};border-radius:12px;padding:10px 14px;display:flex;gap:14px;align-items:center"><span style="font:600 12px system-ui;color:${col};width:50px;line-height:1.25">game size</span>${[0, 90, 180, 270].map((d) => im(svg, GAME_PX, d)).join('')}</div>`;
const items = Object.entries(SETS).flatMap(([set, list]) => list.map((it) => ({ ...it, set }))).filter((it) => !want.length || only.includes(it.id) || sets.includes(it.set));
let h = '<body style="margin:0;background:#E9E3D6;font:600 17px system-ui,Segoe UI,sans-serif;color:#2B2230">';
for (const it of items) {
  const held = outlined(heldFolk(it.folk, it.main, it.off || null, { fxApart: true }));
  const n = normalDagger(it.main), fam = DAGGER_FAMILIES[n.family];
  let offName = '';
  if (it.off === 'same') offName = ' (pair)'; else if (it.off) offName = ' + ' + daggerName(it.off);
  const bits = [`${fam.name}, grade ${n.grade}`];
  if (n.material !== fam.material) bits.push(n.material);
  if (n.condition !== 'new') bits.push(n.condition);
  if (n.decor !== 'none') bits.push(n.decor);
  if (n.touch !== 'none') bits.push('touch: ' + n.touch);
  const sub = it.set === 'pair' ? 'a pair for a twin-blade fighter' : bits.join(', ');
  h += `<div id="b-${it.id}" style="width:1060px;padding:14px 18px 18px;display:flex;gap:18px;background:#E9E3D6;box-sizing:border-box">
<div><div style="font:700 24px system-ui">${daggerName(it.main)}${offName}</div><div style="font:500 14px system-ui;color:#6A6070;margin:2px 0 8px">${sub}</div>
<div id="t-${it.id}" style="width:560px;height:560px;background:#D9D2C4;border-radius:14px">${im(aloneSvg(it.main), 560)}</div></div>
<div style="display:flex;flex-direction:column;gap:12px;padding-top:62px"><div style="font:600 13px system-ui;color:#6A6070">held by the plain person, close</div><div style="background:#CFC7B6;border-radius:14px;width:300px;height:300px;display:flex;align-items:center;justify-content:center">${im(held, 280)}</div>
${row(held, '#77895A', '#EEF3DE')}${row(held, '#3E3743', '#CFC6D6')}</div></div>`;
}
const page = path.join(OUT, '_boards.html'); write(page, h);
if (process.env.NOSHOT) process.exit(0);
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); await p.goto(pathToFileURL(page).href); await p.waitForTimeout(800);
  for (const it of items) { fs.mkdirSync(path.join(OUT, it.set), { recursive: true }); await p.locator(`#b-${it.id}`).screenshot({ path: path.join(OUT, it.set, it.id + '.png') }); fs.mkdirSync(path.join(OUT, 'thumbs'), { recursive: true }); await p.locator(`#t-${it.id}`).screenshot({ path: path.join(OUT, 'thumbs', it.id + '.png') }); }
} finally { await edge.close(); }
fs.unlinkSync(page);
console.log(items.length, 'pictures ->', OUT);
