// Round 24 art lane e24-undead: pictures of art files through tools/e24-undead/page.html (the game's part renderer).
//   node tools/e24-undead/shots.mjs <jobs.json> [filter]
// jobs.json: [{ out, items: [{url,label,sizeU,deg}], scale, bg, labels, span }]
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { openEdge } from '../edge.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../..');
const PORT = 9073;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, buf) => { if (err) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(buf); });
});
await new Promise((r) => { server.once('error', () => r()); server.listen(PORT, '127.0.0.1', r); }); // (reuses tools/serve.mjs on the same port when it is running)
const list = JSON.parse(fs.readFileSync(path.resolve(ROOT, process.argv[2]), "utf8").replace(/^﻿/, "")).filter((b) => !process.argv[3] || b.out.includes(process.argv[3]));
const edge = await openEdge({ port: 19073 + Math.floor(Math.random() * 400) });
try {
  const ctx = edge.browser.contexts()[0] || await edge.browser.newContext();
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  await page.goto(`http://127.0.0.1:${PORT}/tools/e24-undead/page.html`);
  await page.waitForFunction(() => window.pageReady, null, { timeout: 30000 });
  for (const b of list) {
    const url = await page.evaluate((s) => window.row(s), b);
    const out = path.resolve(ROOT, b.out); fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
    console.log('wrote', b.out);
  }
} finally { await edge.close(); try { server.close(); } catch {} }
