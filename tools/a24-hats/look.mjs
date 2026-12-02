// lane a24-hats: my own checking sheet (not a board): items x grades, alone and worn, mid size.
//   node tools/a24-hats/look.mjs out.png item [item ...] [--spec json]
import path from 'node:path';
import { folkSvg, BASE } from '../../js/folk.js';
import { hatSvg, wearHat, HEADWEAR, normalHat } from '../../js/gear-hats.js';
import { ROOT, img, write, GAME_PX } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
const args = process.argv.slice(2), out = args.shift();
let extra = {}, folk = BASE; const items = [];
for (let i = 0; i < args.length; i++) { if (args[i] === '--spec') extra = JSON.parse(args[++i]); else if (args[i] === '--folk') folk = { ...BASE, ...JSON.parse(args[++i]) }; else items.push(args[i]); }
let h = `<body style="margin:0;background:#B9B2A3;font:600 13px system-ui"><div style="display:grid;grid-template-columns:repeat(8,170px);gap:4px;padding:6px">`;
for (const it of items) for (let g = 0; g < 4; g++) {
  const spec = { item: it, grade: g, ...extra };
  h += `<div style="background:#CFC8B8;border-radius:6px"><div>${it} g${g}</div>${img(hatSvg(spec), 160)}</div><div style="background:#CFC8B8;border-radius:6px;position:relative"><div>worn</div>${img(wearHat(folkSvg(folk), spec), 160)}<div style="position:absolute;right:4px;bottom:4px">${img(wearHat(folkSvg(folk), spec), GAME_PX)}</div></div>`;
}
h += '</div></body>';
const page = path.join(ROOT, 'docs/clips/a24-hats/look/_look.html'); write(page, h);
await shots([{ src: page, out, w: 8 * 174 + 12, h: Math.ceil(items.length * 8 / 8) * 194 + 20, full: true }]);
