// Round 25 art lane r25-casters: pictures and films through tools/r25-casters/page.html in a headless Edge (the game's
// own renderer draws everything, outline included).
//   node tools/r25-casters/shots.mjs <jobs.json | jobs.mjs> [filter ...]
// a job: { out, fn: "board" | "side", spec } -> a PNG; { out, fn: "film", spec, frames, fps } -> an mp4 (ffmpeg on PATH)
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { openEdge } from '../edge.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../..');
const PORT = +(process.env.LANE_PORT || 9104);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.css': 'text/css', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, buf) => { if (err) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(buf); });
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
const src = path.resolve(ROOT, process.argv[2]);
const all = src.endsWith('.mjs') ? (await import(pathToFileURL(src).href)).JOBS : JSON.parse(fs.readFileSync(src, 'utf8'));
const want = process.argv.slice(3);
const list = all.filter((b) => !want.length || want.some((f) => b.out.includes(f)));
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 414, height: 896 }, deviceScaleFactor: 3 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.text().startsWith('[r25]')) console.log('console', m.text()); });
  const open = async () => { await page.goto(`http://127.0.0.1:${PORT}/tools/r25-casters/page.html`); await page.waitForFunction(() => window.pageReady, null, { timeout: 30000 }); };
  await open();
  let n = 0;
  for (const b of list) {
    const out = path.resolve(ROOT, b.out); fs.mkdirSync(path.dirname(out), { recursive: true });
    if (++n % 30 === 0) await open(); // a fresh page now and then (blob urls and rigs pile up)
    if (b.fn === 'film') {
      const tmp = out + '.frames'; fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
      await page.evaluate((s) => window.filmSetup(s), b.spec);
      const frames = b.frames || 90;
      for (let i = 0; i < frames; i++) { const url = await page.evaluate((k) => window.filmFrame(k), i); fs.writeFileSync(path.join(tmp, `f${String(i).padStart(4, '0')}.png`), Buffer.from(url.split(',')[1], 'base64')); }
      if (b.still != null) fs.copyFileSync(path.join(tmp, `f${String(b.still).padStart(4, '0')}.png`), out.replace(/\.mp4$/, '.png'));
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(b.spec.fps || 30), '-i', path.join(tmp, 'f%04d.png'), '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', out]);
      if (!b.keepFrames) fs.rmSync(tmp, { recursive: true, force: true });
      console.log('wrote', b.out); continue;
    }
    const url = await page.evaluate(([fn, s]) => window[fn](s), [b.fn, b.spec]);
    fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
    console.log('wrote', b.out);
  }
} finally { await edge.close(); server.close(); }
