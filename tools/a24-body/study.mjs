// lane a24-body: a study sheet of today's heroes (for looking only, not a board)
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { ROOT, img, write } from '../bases19/lib.mjs';
import { folkSvg } from '../../js/folk.js';
import { openEdge } from '../edge.mjs';
const names = process.argv[2].split(";");
const out = process.argv[3];
let h = '<body style="margin:0;background:#EDE6D8;display:flex;flex-wrap:wrap;width:1600px">';
for (const n of names) { const svg = n.startsWith('folk:') ? folkSvg(JSON.parse(n.slice(5))) : fs.readFileSync(path.join(ROOT, 'art/heroes', n + '.svg'), 'utf8');
  h += `<div style="padding:6px;font:600 14px system-ui">${n}${img(svg, 380)}</div>`; }
const page = path.join(ROOT, 'docs/clips/a24-body/_study.html'); write(page, h);
const edge = await openEdge();
try { const ctx = await edge.browser.newContext({ viewport: { width: 1600, height: 900 } }); const p = await ctx.newPage(); await p.goto(pathToFileURL(page).href); await p.waitForTimeout(600); await p.screenshot({ path: out, fullPage: true }); } finally { await edge.close(); }
