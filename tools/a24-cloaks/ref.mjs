// lane a24-cloaks: pictures of today's heroes that wear something on the back, to study (one per picture).
//   node tools/a24-cloaks/ref.mjs  -> docs/clips/a24-cloaks/ref/<name>.png
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ROOT, img, write, GAME_PX } from '../bases19/lib.mjs';
import { openEdge } from '../edge.mjs';
const OUT = path.join(ROOT, 'docs/clips/a24-cloaks/ref');
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['heroes/paladin', 'heroes/dame', 'heroes/oldguard', 'heroes/shade', 'heroes/twinfang', 'heroes/bearskin', 'heroes/pirate', 'heroes/valkyrie', 'heroes/archer', 'heroes/huntress', 'heroes/wildmane', 'heroes/plague', 'bosses/bone-king', 'enemies/bandit-chief', 'heroes/falconer', 'heroes/ninja', 'heroes/marksman', 'heroes/trapper'];
let h = `<body style="margin:0;background:#EDE6D8">`;
for (const n of names) {
  const svg = fs.readFileSync(path.join(ROOT, 'art', n + '.svg'), 'utf8');
  const id = n.replace('/', '-');
  h += `<div id="b-${id}" style="width:720px;padding:10px;display:flex;gap:16px;align-items:center;background:#EDE6D8">${img(svg, 420)}<div style="background:#77895A;padding:10px;border-radius:10px">${img(svg, GAME_PX)}</div></div>`;
}
const page = path.join(OUT, '_ref.html'); write(page, h);
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 800, height: 900 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); await p.goto(pathToFileURL(page).href); await p.waitForTimeout(800);
  for (const n of names) await p.locator(`#b-${n.replace('/', '-')}`).screenshot({ path: path.join(OUT, n.replace('/', '-') + '.png') });
} finally { await edge.close(); }
fs.unlinkSync(page);
