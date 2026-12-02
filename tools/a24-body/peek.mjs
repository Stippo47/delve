// lane a24-body: a quick look sheet (for me, not a board): many items, large and at game size
import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { ROOT, img, write, GAME_PX } from '../bases19/lib.mjs';
import { dressedSvg, BODY_ITEMS } from '../../js/gear-body.js';
import { openEdge } from '../edge.mjs';
const [sel, out, folkJson, extraJson] = process.argv.slice(2);
const folk = folkJson ? JSON.parse(folkJson) : {}; const extra = extraJson ? JSON.parse(extraJson) : {};
const ids = sel === 'all' ? Object.keys(BODY_ITEMS) : sel.split(',').filter((s) => !s.startsWith('{'));
const specs = sel.startsWith('[') ? JSON.parse(sel).map((s) => [JSON.stringify(s), s]) : ids.map((id) => [id, { ...BODY_ITEMS[id].spec, ...extra }]);
let h = '<body style="margin:0;background:#EDE6D8;display:flex;flex-wrap:wrap;width:1800px">';
for (const [id, spec] of specs) { const svg = dressedSvg(folk, spec);
  h += `<div style="padding:4px;font:600 12px system-ui;width:440px">${id}${img(svg, 420)}<div style="display:flex;gap:6px;background:#77895A;padding:4px">${img(svg, GAME_PX)}${img(svg, GAME_PX, 90)}</div></div>`; }
const page = path.join(ROOT, 'docs/clips/a24-body/_peek.html'); write(page, h);
const edge = await openEdge();
try { const ctx = await edge.browser.newContext({ viewport: { width: 1800, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); await p.goto(pathToFileURL(page).href); await p.waitForTimeout(600); await p.screenshot({ path: out, fullPage: true }); if (errs.length) console.log(errs); } finally { await edge.close(); }
