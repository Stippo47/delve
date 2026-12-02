// lane a24-polearms: held figures large, for my own checking: node tools/a24-polearms/heldbig.mjs <set> <out.png> id,id,..
import fs from 'node:fs';
import { folkSvg } from '../../js/folk.js';
import { heldSvg } from '../../js/gear-polearms.js';
import { img, write } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
import { SETS, HOLDER } from './sets.mjs';
const [set, out, ids] = process.argv.slice(2);
const items = SETS[set].filter((it) => !ids || ids.split(',').includes(it.id));
let h = `<body style="margin:0;background:#E2D9C6;display:grid;grid-template-columns:repeat(4,400px)">`;
for (const it of items) h += `<div>${img(heldSvg(folkSvg(it.folk || HOLDER), it.spec), 400)}</div>`;
const page = out.replace(/\.png$/, '.html'); write(page, h);
await shots([{ src: page, out, w: 1600, h: Math.ceil(items.length / 4) * 400, scale: 1 }]);
fs.unlinkSync(page);
