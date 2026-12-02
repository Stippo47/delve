// lane a24-daggers: a working sheet for checking many items at once (NOT a board: boards are one item per picture).
//   node tools/a24-daggers/review.mjs <out.png> [set ...]
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { heldFolk, daggerName } from '../../js/gear-daggers.js';
import { outlined, dataUri, write, GAME_PX } from '../bases19/lib.mjs';
import { openEdge } from '../edge.mjs';
import { SETS } from './sets.mjs';
import { aloneSvgOf } from './alone.mjs';
const [out, ...want] = process.argv.slice(2);
const items = Object.entries(SETS).filter(([s]) => !want.length || want.includes(s)).flatMap(([, l]) => l);
const im = (svg, px) => `<img src="${dataUri(svg)}" style="width:${px}px;height:${px}px">`;
let h = '<body style="margin:0;background:#E9E3D6;font:600 13px system-ui;display:flex;flex-wrap:wrap;width:1400px">';
for (const it of items) { const held = outlined(heldFolk(it.folk, it.main, it.off || null, { fxApart: true })); h += `<div style="width:340px;padding:6px;box-sizing:border-box"><div>${daggerName(it.main)}</div><div style="display:flex;align-items:center;gap:4px;background:#D9D2C4">${im(aloneSvgOf(it.main), 190)}${im(held, 110)}<div style="background:#77895A;padding:4px">${im(held, GAME_PX)}</div></div></div>`; }
const page = out.replace(/\.png$/, '.html'); write(page, h);
const edge = await openEdge();
try { const ctx = await edge.browser.newContext({ viewport: { width: 1400, height: 900 } }); const p = await ctx.newPage(); await p.goto(pathToFileURL(path.resolve(page)).href); await p.waitForTimeout(600); await p.screenshot({ path: out, fullPage: true }); } finally { await edge.close(); }
