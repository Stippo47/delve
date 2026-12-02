// lane a24-body: a review sheet of one family's worn thumbs (for checking only, not a board)
import path from 'node:path'; import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
import { ROOT, write } from '../bases19/lib.mjs'; import { openEdge } from '../edge.mjs';
const fams = process.argv.slice(2), OUT = path.join(ROOT, 'docs/clips/a24-body');
const edge = await openEdge();
try { for (const fam of fams) { const dir = path.join(OUT, fam, 'thumbs'), files = fs.readdirSync(dir).filter((f) => f.endsWith('.png'));
  const h = `<body style="margin:0;background:#EDE6D8;display:flex;flex-wrap:wrap;width:1600px">${files.map((f) => `<div style="font:600 13px system-ui;width:260px;padding:4px">${f}<img src="${pathToFileURL(path.join(dir, f)).href}" style="width:250px"></div>`).join('')}</body>`;
  const page = path.join(OUT, '_rev.html'); write(page, h); const ctx = await edge.browser.newContext({ viewport: { width: 1600, height: 600 } }); const p = await ctx.newPage(); await p.goto(pathToFileURL(page).href); await p.waitForTimeout(500); await p.screenshot({ path: path.join(OUT, `_rev-${fam}.png`), fullPage: true }); await ctx.close(); fs.unlinkSync(page); } } finally { await edge.close(); }
