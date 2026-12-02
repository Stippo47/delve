// lane a24-blunt: contact sheets for checking the pool quickly (not a deliverable; the boards are one item each).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, outlined, dataUri } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
import { folkSvg } from '../../js/folk.js';
import { bluntSvg, bluntHeld, bluntName } from '../../js/gear-blunt.js';
import { ITEMS } from './items.mjs';
const OUT = path.join(ROOT, 'docs/clips/a24-blunt/review'); fs.mkdirSync(OUT, { recursive: true });
const re = process.argv[2] ? new RegExp(process.argv[2]) : null, per = +(process.argv[3] || 12);
const list = ITEMS.filter((i) => !re || re.test(i.id)); const jobs = [];
const FOLK = { body: 'average', skin: 'fair', hair: 'bowl', hairCol: 'brown', tunic: 'sack', cloth: 'oat' };
for (let p = 0; p * per < list.length; p++) {
  const cells = list.slice(p * per, p * per + per).map((it) => `<div style="width:300px;text-align:center;font:12px sans-serif"><div style="display:flex;align-items:center"><img src="${dataUri(outlined(bluntSvg(it.spec)))}" width="170"><img src="${dataUri(outlined(bluntHeld(folkSvg(it.folk || FOLK), it.spec)))}" width="120"></div>${it.id}: ${bluntName(it.spec)}</div>`).join('');
  const h = path.join(OUT, `sheet-${p}.html`); fs.writeFileSync(h, `<body style="margin:0;background:#A39D92;display:flex;flex-wrap:wrap;width:1200px">${cells}</body>`);
  jobs.push({ src: h, out: path.join(OUT, `sheet-${p}.png`), w: 1200, h: Math.ceil(Math.min(per, list.length - p * per) / 4) * 200, wait: 200 });
}
await shots(jobs); console.log(jobs.length);
