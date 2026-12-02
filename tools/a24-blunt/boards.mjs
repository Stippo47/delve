// lane a24-blunt: one picture per blunt weapon. Each shows the weapon alone, large, on a neutral floor, and held by
// the plain base person (js/folk.js) at game size (a hero's 220 box = 44 pt; shown at 1x and at the phone's 3x), all
// with the game's outline (tools/bases19/lib.mjs). A school touch is an effect: drawn with the soft effect outline
// (round 23: "Soft outline on all other things like particle effects"), over the figure.
//   node tools/a24-blunt/boards.mjs [filter]      -> docs/clips/a24-blunt/<id>.png
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, outlined, dataUri, LINE } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
import { folkSvg } from '../../js/folk.js';
import { bluntSvg, bluntHeld, bluntName, bluntNormal, FAMILIES, MATERIALS } from '../../js/gear-blunt.js';
import { ITEMS } from './items.mjs';

const OUT = path.join(ROOT, 'docs/clips/a24-blunt'), TMP = path.join(OUT, 'html');
fs.mkdirSync(TMP, { recursive: true });
const hideFx = (svg) => svg.replace('<defs>', '<style>.fx{display:none}</style><defs>');
const only = (svg, css, r, op) => outlined(svg, r).replace('<feFlood flood-color="#2B2230"/>', `<feFlood flood-color="#2B2230" flood-opacity="${op}"/>`).replace('<defs>', `<style>#sprite *{visibility:hidden} .floor{display:none} ${css}</style><defs>`);
// the effect in two layers: its shapes with the soft outline, its glow with none
const fxLayers = (svg) => (svg.includes('class="fx"') ? [only(svg, '#sprite .fx, #sprite .fx *{visibility:visible} #sprite .fx .glow, #sprite .fx .glow *{visibility:hidden}', LINE * 0.42, 0.5), only(svg, '#sprite .glow, #sprite .glow *{visibility:visible}', 0.01, 0).replace(' filter="url(#olx)"', '')] : []);
const layer = (svg, px, extra = '') => { const im = (s) => `<img src="${dataUri(s)}" style="position:absolute;inset:0;width:${px}px;height:${px}px">`; const fx = fxLayers(svg); return `<div style="position:relative;width:${px}px;height:${px}px;flex:none;${extra}">${fx[1] ? im(fx[1]) : ''}${im(outlined(hideFx(svg)))}${fx[0] ? im(fx[0]) : ''}</div>`; };

const FOLK = { body: 'average', skin: 'fair', hair: 'bowl', hairCol: 'brown', tunic: 'sack', cloth: 'oat' };
function page(it) {
  const sp = bluntNormal(it.spec), F = FAMILIES[sp.family], g = F.grades[sp.grade];
  const alone = bluntSvg(it.spec), held = bluntHeld(folkSvg(it.folk || FOLK), it.spec);
  const many = it.builds ? it.builds.map((b) => layer(bluntHeld(folkSvg({ ...FOLK, ...b }), it.spec), 150)).join('') : '';
  const label = it.label || bluntName(it.spec);
  return `<!doctype html><meta charset="utf-8"><body style="margin:0;width:1200px;height:${it.builds ? 860 : 680}px;font:15px/1.35 system-ui,Segoe UI,sans-serif;color:#2B2230;
background:#A39D92;background-image:radial-gradient(circle at 30% 40%,#B2AC a1 0,transparent 0),linear-gradient(#A8A297,#9B958A)">
<div style="display:flex;gap:24px;padding:22px 28px 0">
 <div style="width:620px;height:620px;border-radius:18px;background:radial-gradient(circle at 45% 40%,#BDB7AB,#A39D92 70%);display:flex;align-items:center;justify-content:center">${layer(alone, 600)}</div>
 <div style="flex:1;display:flex;flex-direction:column;gap:14px">
  <div style="font-size:26px;font-weight:700">${label}</div>
  <div style="font-size:16px;opacity:.85">${F.name}, step ${sp.grade + 1} of ${F.grades.length}: ${g.note}${F.two ? ' (two hands)' : ''}</div>
  <div style="font-size:13px;opacity:.7">${it.why || ''}</div>
  <div style="display:flex;gap:26px;align-items:flex-end;margin-top:8px">
   <div style="text-align:center">${layer(held, 300)}<div style="font-size:12px;opacity:.7">held, close</div></div>
  </div>
  <div style="display:flex;gap:26px;align-items:flex-end">
   <div style="text-align:center">${layer(held, 150)}<div style="font-size:12px;opacity:.7">game size on the phone (3x)</div></div>
   <div style="text-align:center">${layer(held, 56)}<div style="font-size:12px;opacity:.7">1x</div></div>
  </div>
 </div>
</div>${many ? `<div style="display:flex;gap:6px;padding:12px 28px">${many}</div>` : ''}</body>`;
}
const filter = process.argv[2] ? new RegExp(process.argv[2]) : null;
const jobs = [];
for (const it of ITEMS) {
  if (filter && !filter.test(it.id)) continue;
  const html = path.join(TMP, it.id + '.html'); fs.writeFileSync(html, page(it));
  jobs.push({ src: html, out: path.join(OUT, it.id + '.png'), w: 1200, h: it.builds ? 860 : 680, wait: 250 });
}
for (let i = 0; i < jobs.length; i += 30) await shots(jobs.slice(i, i + 30));
console.log(jobs.length, 'boards');
