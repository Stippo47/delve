// Round 25 art lane r25-ranged: pictures through tools/r25-ranged/page.html (the game's renderer) in a headless Edge.
//   node tools/r25-ranged/shots.mjs <jobs.mjs | jobs.json> [filter ...]
// jobs: [{ out, fn: 'board' | 'side' | 'arena' | 'film', spec }] (a .mjs default-exports the list)
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { openEdge } from '../edge.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../..');
const PORT = +(process.env.R25_PORT || 9103);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.css': 'text/css', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, buf) => { if (err) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(buf); });
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
const src = path.resolve(ROOT, process.argv[2]);
const all = src.endsWith('.json') ? JSON.parse(fs.readFileSync(src, 'utf8')) : (await import(pathToFileURL(src).href + '?v=' + Date.now())).default;
const filt = process.argv.slice(3);
const list = all.filter((b) => !filt.length || filt.some((f) => b.out.includes(f)));
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 414, height: 896 }, deviceScaleFactor: 3 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.text().startsWith('LOG')) console.log('console', m.text()); });
  const open = async () => { await page.goto(`http://127.0.0.1:${PORT}/tools/r25-ranged/page.html`); await page.waitForFunction(() => window.pageReady, null, { timeout: 30000 }); };
  await open();
  for (const b of list) {
    const out = path.resolve(ROOT, b.out); fs.mkdirSync(path.dirname(out), { recursive: true });
    try {
      if (b.fn === 'arena') { await open(); await page.evaluate((s) => window.arena(s), b.spec); await page.screenshot({ path: out }); await open(); console.log('wrote', b.out); continue; }
      if (b.fn === 'film') {
        const frames = await page.evaluate((s) => window.film(s), b.spec), dir = out.replace(/\.mp4$/, '_frames'); fs.mkdirSync(dir, { recursive: true });
        frames.forEach((u, i) => fs.writeFileSync(path.join(dir, `f${String(i).padStart(3, '0')}.png`), Buffer.from(u.split(',')[1], 'base64')));
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(b.spec.fps || 24), '-stream_loop', String(b.spec.loops || 2), '-i', path.join(dir, 'f%03d.png'), '-pix_fmt', 'yuv420p', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', out]);
        fs.rmSync(dir, { recursive: true, force: true }); console.log('wrote', b.out); continue;
      }
      const url = await page.evaluate(([fn, s]) => window[fn](s), [b.fn, b.spec]);
      fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
      console.log('wrote', b.out);
    } catch (e) { console.log('FAILED', b.out, e.message.split('\n')[0]); await open(); }
  }
} finally { await edge.close(); server.close(); }
