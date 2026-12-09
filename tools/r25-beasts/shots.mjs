// Round 25 art lane r25-beasts (copied from tools/e24-arcane/shots.mjs; fn 'film' added: frames -> mp4): pictures through tools/r25-beasts/page.html in a headless Edge.
//   node tools/r25-beasts/shots.mjs <jobs.json> [filter]
// jobs.json: [{ out, fn: "big" | "side" | "arena", spec }]
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { openEdge } from '../edge.mjs';
import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../..');
const PORT = +(process.env.FOE_PORT || 9107);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.css': 'text/css', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, buf) => { if (err) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(buf); });
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
const list = JSON.parse(fs.readFileSync(path.resolve(ROOT, process.argv[2]), 'utf8')).filter((b) => !process.argv[3] || process.argv.slice(3).some((f) => b.out.includes(f)));
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 414, height: 896 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  const open = async () => { await page.goto(`http://127.0.0.1:${PORT}/tools/r25-beasts/page.html`); await page.waitForFunction(() => window.pageReady, null, { timeout: 30000 }); };
  await open();
  for (const b of list) {
    const out = path.resolve(ROOT, b.out); fs.mkdirSync(path.dirname(out), { recursive: true });
    if (b.fn === 'arena') { await open(); const r = await page.evaluate((s) => window.arena(s), b.spec); await page.screenshot({ path: out, ...(b.clip ? { clip: b.clip } : {}) }); await open(); console.log('wrote', b.out, JSON.stringify(r)); continue; }
    if (b.fn === 'film') { const fps = b.fps || 30, n = Math.round((b.secs || 4) * fps), dir = out + '.frames'; fs.mkdirSync(dir, { recursive: true });
      for (let i = 0; i < n; i++) { const u = await page.evaluate((s) => window.frame(s), { ...b.spec, t: i / fps }); fs.writeFileSync(path.join(dir, `f${String(i).padStart(4, '0')}.png`), Buffer.from(u.split(',')[1], 'base64')); }
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(dir, 'f%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', out]);
      fs.rmSync(dir, { recursive: true, force: true }); console.log('wrote', b.out); continue; }
    const url = await page.evaluate(([fn, s]) => window[fn](s), [b.fn, b.spec]);
    fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
    console.log('wrote', b.out);
  }
} finally { await edge.close(); server.close(); }
