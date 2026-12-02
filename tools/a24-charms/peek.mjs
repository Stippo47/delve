// lane a24-charms: a quick look at a figure (big and at game size). node tools/a24-charms/peek.mjs out.png  (spec JSON in env SPEC)
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { folkSvg } from '../../js/folk.js';
import { ROOT, img, write, GAME_PX } from '../bases19/lib.mjs';
import { openEdge } from '../edge.mjs';
const svg = folkSvg(JSON.parse(process.env.SPEC || '{}'));
const page = path.join(ROOT, 'docs/clips/a24-charms/_peek.html');
write(page, `<body style="margin:0;background:#77895A"><div id="b" style="display:flex;gap:20px;align-items:center;padding:10px">${img(svg, 600)}${img(svg, GAME_PX)}${img(svg, GAME_PX*2)}</div>`);
const edge = await openEdge();
try { const ctx = await edge.browser.newContext({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 2 }); const p = await ctx.newPage(); await p.goto(pathToFileURL(page).href); await p.waitForTimeout(500); await p.locator('#b').screenshot({ path: process.argv[2] }); } finally { await edge.close(); }
