// Round 25 art lane r25-wear: pictures through tools/r25-wear/page.html (the game's own renderer) in a headless Edge.
//   node tools/r25-wear/shots.mjs <jobs module> [filter ...]
// The jobs module (run in node, so it can import js/folk.js and the gear generators and write the SVG text) exports
// default an array, or a function returning one, of { out, fn: 'item' | 'side' | 'arena', spec }.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { pathToFileURL } from 'node:url';
import { openEdge } from '../edge.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../..');
const PORT = +(process.env.WEAR_PORT || 9106);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.css': 'text/css', '.mp3': 'audio/mpeg' };
const mod = await import(pathToFileURL(path.resolve(process.argv[2])).href);
let list = typeof mod.default === 'function' ? await mod.default() : mod.default;
const filt = process.argv.slice(3);
if (filt.length) list = list.filter((b) => filt.some((f) => b.out.includes(f)));
if (!list.length) { console.log('nothing to draw'); process.exit(0); }
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, buf) => { if (err) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(buf); });
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 414, height: 896 }, deviceScaleFactor: 3 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  const open = async () => { await page.goto(`http://127.0.0.1:${PORT}/tools/r25-wear/page.html`); await page.waitForFunction(() => window.pageReady, null, { timeout: 30000 }); };
  await open();
  let n = 0;
  for (const b of list) {
    const out = path.resolve(ROOT, b.out); fs.mkdirSync(path.dirname(out), { recursive: true });
    if (b.fn === 'arena') { await open(); const r = await page.evaluate((s) => window.arena(s), b.spec); await page.screenshot({ path: out }); await open(); console.log('wrote', b.out, JSON.stringify(r)); continue; }
    const url = await page.evaluate(([fn, s]) => window[fn](s), [b.fn, b.spec]);
    fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
    console.log('wrote', b.out);
    if (++n % 30 === 0) await open(); // a fresh page now and then: the rig cache grows with every figure
  }
} finally { await edge.close(); server.close(); }
