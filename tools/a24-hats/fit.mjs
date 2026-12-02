// lane a24-hats: my own checking sheet: items (rows) on many folk hair styles (columns), worn, mid size.
//   node tools/a24-hats/fit.mjs out.png item[:grade] ...
import path from 'node:path';
import { folkSvg, BASE } from '../../js/folk.js';
import { wearHat } from '../../js/gear-hats.js';
import { ROOT, img, write } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
const [out, ...items] = process.argv.slice(2);
const folks = [{ hair: 'bowl' }, { hair: 'long', body: 'feminine', hairCol: 'blonde' }, { hair: 'afro', hairCol: 'black', skin: 'dark' }, { hair: 'braids', body: 'feminine', hairCol: 'ginger' }, { hair: 'ponytail', hairCol: 'umber' }, { hair: 'mohawk', body: 'brute', hairCol: 'black' }, { hair: 'bun', body: 'old', hairCol: 'grey', beard: 'long' }, { hair: 'curly', hairCol: 'chestnut', beard: 'full' }, { hair: 'locs', hairCol: 'black', skin: 'deep' }, { hair: 'pigtails', body: 'young', hairCol: 'sandy' }, { hair: 'bob', body: 'feminine', hairCol: 'black' }, { hair: 'messy', hairCol: 'sandy', beard: 'stubble', body: 'fat' }];
let h = `<body style="margin:0;background:#B9B2A3;font:600 12px system-ui"><div style="display:grid;grid-template-columns:repeat(${folks.length},124px);gap:3px;padding:6px">`;
for (const it of items) { const [item, g] = it.split(':'); for (const fk of folks) h += `<div style="background:#CFC8B8;border-radius:6px">${img(wearHat(folkSvg({ ...BASE, ...fk }), { item, grade: +(g ?? 1) }), 120)}</div>`; }
h += '</div></body>';
const page = path.join(ROOT, 'docs/clips/a24-hats/look/_fit.html'); write(page, h);
await shots([{ src: page, out, w: folks.length * 127 + 12, h: items.length * 127 + 16, full: true }]);
