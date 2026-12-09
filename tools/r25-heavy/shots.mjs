// Round 25 art lane r25-heavy: pictures through tools/r25-heavy/page.html in a headless Edge (the game's own renderer).
//   node tools/r25-heavy/shots.mjs <jobs.json | jobs.mjs> [filter ...]
// jobs: [{ out, fn: "big" | "side" | "arena", spec }]
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { pathToFileURL } from 'node:url';
import { openEdge } from '../edge.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../..');
const PORT = +(process.env.R25H_PORT || 9102);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.css': 'text/css', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, buf) => { if (err) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(buf); });
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
const src = path.resolve(ROOT, process.argv[2]);
let list = src.endsWith('.json') ? JSON.parse(fs.readFileSync(src, 'utf8')) : (await import(pathToFileURL(src).href)).default;
const filt = process.argv.slice(3); if (filt.length) list = list.filter((b) => filt.some((f) => b.out.includes(f)));
const edge = await openEdge();
let bad = 0;
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 414, height: 896 }, deviceScaleFactor: 3 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { bad++; console.log('pageerror', e.message); });
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) console.log('console', m.text()); });
  const open = async () => { await page.goto(`http://127.0.0.1:${PORT}/tools/r25-heavy/page.html`); await page.waitForFunction(() => window.pageReady, null, { timeout: 30000 }); };
  await open();
  let n = 0;
  for (const b of list) {
    const out = path.resolve(ROOT, b.out); fs.mkdirSync(path.dirname(out), { recursive: true });
    if (b.fn === 'arena') { await open(); const r = await page.evaluate((s) => window.arena(s), b.spec); await page.screenshot({ path: out }); await open(); console.log('wrote', b.out, JSON.stringify(r)); continue; }
    if (++n % 40 === 0) await open(); // keep the page's caches small
    const url = await page.evaluate(([fn, s]) => window[fn](s), [b.fn, b.spec]);
    fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
    console.log('wrote', b.out);
  }
} finally { await edge.close(); server.close(); }
if (bad) process.exitCode = 1;
