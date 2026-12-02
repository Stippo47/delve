// lane a24-daggers: today's dagger heroes, large, for reference
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { ROOT, img, write } from '../bases19/lib.mjs'; import { openEdge } from '../edge.mjs';
const names = process.argv.slice(2);
const OUT = path.join(ROOT, 'docs/clips/a24-daggers/ref');
let h = '<body style="margin:0;background:#EDE6D8">';
for (const n of names) h += `<div id="b-${n}" style="width:700px;display:inline-block">${img(fs.readFileSync(path.join(ROOT, 'art/heroes', n + '.svg'), 'utf8'), 700)}</div>`;
const page = path.join(OUT, '_ref.html'); write(page, h);
const edge = await openEdge();
try { const ctx = await edge.browser.newContext({ viewport: { width: 1400, height: 900 } }); const p = await ctx.newPage(); await p.goto(pathToFileURL(page).href); await p.waitForTimeout(500);
  for (const n of names) await p.locator('#b-' + n).screenshot({ path: path.join(OUT, n + '.png') });
} finally { await edge.close(); }
