// lane a24-cloaks: my own checking sheet (not a board): the finished pictures of some sets side by side, cropped to
// the worn figure and its game-size row, so I can compare a family at a glance.
//   node tools/a24-cloaks/sheet.mjs <set> [set ...]  -> docs/clips/a24-cloaks/_check-<sets>.png
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ROOT, write } from '../bases19/lib.mjs';
import { openEdge } from '../edge.mjs';
const OUT = path.join(ROOT, 'docs/clips/a24-cloaks');
const sets = process.argv.slice(2);
const files = sets.flatMap((s) => fs.readdirSync(path.join(OUT, s)).filter((f) => f.endsWith('.png')).map((f) => path.join(OUT, s, f)));
let h = `<body style="margin:0;background:#fff;display:flex;flex-wrap:wrap;width:1600px">`;
for (const f of files) h += `<div style="width:400px;height:330px;overflow:hidden;position:relative"><img src="${pathToFileURL(f).href}" style="width:800px;position:absolute;left:-400px;top:-10px"><div style="position:absolute;left:4px;top:2px;font:600 13px system-ui;background:#fff8">${path.basename(f, '.png')}</div><img src="${pathToFileURL(f).href}" style="width:800px;position:absolute;left:-130px;top:-110px;clip-path:inset(530px 470px 0 130px)"></div>`;
const page = path.join(OUT, '_sheet.html'); write(page, h);
const edge = await openEdge();
try { const ctx = await edge.browser.newContext({ viewport: { width: 1600, height: 400 }, deviceScaleFactor: 1 }); const p = await ctx.newPage(); await p.goto(pathToFileURL(page).href); await p.waitForTimeout(800); await p.screenshot({ path: path.join(OUT, `_check-${sets.join('-')}.png`), fullPage: true }); }
finally { await edge.close(); }
fs.unlinkSync(page);
