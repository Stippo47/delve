// Round 25 art lane r25-blades: pictures through tools/r25-blades/page.html (the game's renderer) in a headless Edge.
//   node tools/r25-blades/shots.mjs <jobs.mjs> [filter ...]
// jobs.mjs: export default [{ out, fn: 'big' | 'side' | 'arena', job }] (or an async function returning that list).
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { pathToFileURL } from 'node:url';
import { openEdge } from '../edge.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../..');
const PORT = +(process.env.BLADES_PORT || 9101);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.css': 'text/css', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, buf) => { if (err) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(buf); });
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
let list = (await import(pathToFileURL(path.resolve(process.argv[2])).href + '?t=' + Date.now())).default;
if (typeof list === 'function') list = await list();
const filt = process.argv.slice(3);
list = list.filter((b) => !filt.length || filt.some((f) => b.out.includes(f)));
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 414, height: 896 }, deviceScaleFactor: 3 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  const open = async () => { await page.goto(`http://127.0.0.1:${PORT}/tools/r25-blades/page.html`); await page.waitForFunction(() => window.pageReady, null, { timeout: 30000 }); };
  await open();
  let n = 0;
  for (const b of list) {
    const out = path.resolve(ROOT, b.out); fs.mkdirSync(path.dirname(out), { recursive: true });
    try {
      if (b.fn === 'arena') { await open(); await page.evaluate((s) => window.arena(s), b.job); await page.screenshot({ path: out }); await open(); console.log('wrote', b.out); continue; }
      const url = await page.evaluate(([fn, s]) => window[fn](s), [b.fn, b.job]);
      fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
      console.log('wrote', b.out);
    } catch (e) { console.log('FAILED', b.out, e.message.split('\n')[0]); }
    if (++n % 40 === 0) await open(); // (blob urls and rigs pile up: a fresh page now and then)
  }
} finally { await edge.close(); server.close(); }
