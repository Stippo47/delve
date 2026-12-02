// lane a24-shields: a few items held by the base person, big (own checking). node tools/a24-shields/held.mjs out.png id ...
import path from 'node:path';
import fs from 'node:fs';
import { holdShield } from '../../js/gear-shields.js';
import { folkSvg } from '../../js/folk.js';
import { ROOT, img, write } from '../bases19/lib.mjs';
import { shots } from '../bases19/shot.mjs';
import { POOL } from './pool.mjs';
const [out, ...ids] = process.argv.slice(2), px = 420;
let h = `<body style="margin:0;background:#EDE6D8;display:grid;grid-template-columns:repeat(${Math.min(3, ids.length)},${px}px)">`;
for (const id of ids) { const [i, b] = id.split('@'); const it = POOL.find((x) => x.id === i); h += `<div>${img(holdShield(folkSvg({ body: b || 'average' }), it.spec, b || 'average'), px)}</div>`; }
const page = path.join(ROOT, 'docs/clips/a24-shields/_held.html'); write(page, h);
await shots([{ src: page, out, w: Math.min(3, ids.length) * px, h: Math.ceil(ids.length / 3) * px }]);
fs.unlinkSync(page);
