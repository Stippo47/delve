// Round 25, lane zoo25: checks and pictures of the Zoo (zoo.html) in a headless Edge, as an iPhone 11 sees it
// (390 x 844 CSS px; pictures at dpr 3).
//   node tools/zoo25/shots.mjs check            open every piece (zoo.html#<id>), wait until all of it is drawn at its size,
//                                               print console errors (exit 1 on any)
//   node tools/zoo25/shots.mjs shots [ids...]   grid pictures (top and each family) and one picture per piece named
//   node tools/zoo25/shots.mjs perf             time the page's own drawing (ms a frame) at each family and in a few pieces
//   node tools/zoo25/shots.mjs films [ids...]   short mp4s of the large view of each piece named (a manual clock: frame
//                                               by frame, 30 fps), plus grid-<family>.mp4 of the tiles moving at game size
// Pictures go to docs/clips/zoo25/ (git-ignored). Its own little server on ZOO_PORT (9132).
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { openEdge } from '../edge.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../..');
const PORT = +(process.env.ZOO_PORT || 9132), OUT = path.join(ROOT, 'docs/clips/zoo25');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, buf) => { if (err) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(buf); });
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
const [mode = 'check', ...ids] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const edge = await openEdge();
const errors = [];
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, serviceWorkers: 'block', isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  let where = '';
  page.on('pageerror', (e) => errors.push(`${where}: pageerror ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${where}: console ${m.text()}`); });
  page.on('requestfailed', (r) => errors.push(`${where}: request failed ${r.url()}`));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${where}: ${r.status()} ${r.url()}`); });
  const manual = mode === 'films';
  await page.goto(`http://127.0.0.1:${PORT}/zoo.html${manual ? '?clock=manual' : ''}`);
  await page.waitForFunction(() => window.ZOO, null, { timeout: 30000 });
  // step (manual clock) or wait until everything on screen is drawn at its own size
  const settle = async (max = 12000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < max) {
      if (manual) await page.evaluate(() => window.ZOO.step(0));
      if (await page.evaluate(() => window.ZOO.settled())) { await page.waitForTimeout(manual ? 30 : 250); return true; }
      await page.waitForTimeout(60);
    }
    return false;
  };
  const all = await page.evaluate(() => window.ZOO.ids);
  const open = async (id) => { where = id; await page.evaluate((h) => { location.hash = h; }, id); await page.waitForTimeout(80); if (!(await settle())) errors.push(`${id}: not settled`); };
  if (mode === 'check') {
    where = 'grid';
    for (let y = 0; y < 40; y++) { await page.evaluate((k) => window.scrollTo(0, k * 700), y); await settle(4000); }
    for (const id of all) await open(id);
    // the iron golem builder: every head, every hand on each side
    await open('iron-golem');
    for (const [k, list] of [['Head', ['helm', 'horned', 'dome']], ['Left hand', ['claw', 'drill', 'flamer', 'cannon', 'laser', 'current', 'fist']], ['Right hand', ['claw', 'drill', 'flamer', 'cannon', 'laser', 'current', 'fist']]]) {
      for (const o of list) { where = `iron-golem ${k} ${o}`; await page.evaluate(([k, o]) => { const row = [...document.querySelectorAll('#detail .chips')].find((r) => r.querySelector('.k') && r.querySelector('.k').textContent === k); [...row.querySelectorAll('button')].find((b) => b.textContent === o).click(); }, [k, o]); await page.waitForTimeout(150); await settle(); }
    }
    // every version picker
    for (const id of all) {
      const n = await page.evaluate((id) => { location.hash = id; return 0; }, id); await page.waitForTimeout(60);
      const k = await page.evaluate(() => document.querySelectorAll('#detail .chips button').length);
      if (!k || id === 'iron-golem') continue;
      for (let i = 0; i < k; i++) { where = `${id} pick ${i}`; await page.evaluate((i) => document.querySelectorAll('#detail .chips button')[i].click(), i); await settle(); }
    }
    console.log(`opened ${all.length} pieces, the golem builder and every picker`);
  }
  if (mode === 'shots') {
    where = 'grid';
    await settle(); await page.screenshot({ path: path.join(OUT, 'grid-top.png') }); console.log('wrote grid-top.png');
    for (const f of ['beasts', 'undead', 'folk', 'magical', 'props']) {
      await page.evaluate((f) => { const e = document.getElementById('f-' + f); window.scrollTo(0, e.offsetTop - 96); }, f);
      await page.waitForTimeout(200); await settle(); await page.screenshot({ path: path.join(OUT, `grid-${f}.png`) }); console.log(`wrote grid-${f}.png`);
    }
    for (const spec of ids) { // id or id:click1,click2 (button labels to press first)
      const [id, clicks] = spec.split(':'); await open(id);
      for (const c of (clicks || '').split(',').filter(Boolean)) { const [k, o] = c.includes('=') ? c.split('=') : [null, c];
        await page.evaluate(([k, o]) => { const rows = [...document.querySelectorAll('#detail .chips')].filter((r) => !k || (r.querySelector('.k') && r.querySelector('.k').textContent === k)); for (const r of rows) { const b = [...r.querySelectorAll('button')].find((b) => b.textContent === o || b.textContent.startsWith(o)); if (b) { b.click(); return; } } }, [k, o]);
        await page.waitForTimeout(150); await settle(); }
      const name = spec.replace(/[:=,]/g, '-').replace(/\s+/g, '');
      await page.screenshot({ path: path.join(OUT, `piece-${name}.png`) });
      const H = await page.evaluate(() => document.getElementById('detail').scrollHeight);
      await page.setViewportSize({ width: 390, height: Math.max(844, H) }); await page.waitForTimeout(150); await settle();
      await page.screenshot({ path: path.join(OUT, `piece-${name}-all.png`) });
      await page.setViewportSize({ width: 390, height: 844 });
      console.log(`wrote piece-${name}.png, -all.png`);
    }
  }
  if (mode === 'perf') { // the page's drawing time a frame (zoo.js frame()), 3 s at each spot, real clock
    const spot = async (name) => { await settle(); await page.evaluate(() => { const P = window.ZOO.perf; P.n = 0; P.ms = 0; P.views = 0; }); await page.waitForTimeout(3000);
      const P = await page.evaluate(() => ({ ...window.ZOO.perf })); console.log(`${name.padEnd(22)} ${(P.ms / P.n).toFixed(2)} ms a frame, ${(P.views / P.n).toFixed(1)} views drawn a frame, ${P.n} frames`); };
    for (const f of ['beasts', 'undead', 'folk', 'magical', 'props']) { where = f; await page.evaluate((f) => { location.hash = ''; const e = document.getElementById('f-' + f); window.scrollTo(0, e.offsetTop - 96); }, f); await page.waitForTimeout(300); await spot('grid ' + f); }
    for (const id of ids.length ? ids : ['giant-rat', 'scorpion', 'iron-golem', 'storm-elemental', 'candelabra']) { await open(id); await spot(id); }
  }
  if (mode === 'films') {
    const film = async (name, grab, secs = 4, fps = 30) => {
      const dir = path.join(OUT, name + '.frames'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
      for (let i = 0; i < secs * fps; i++) { await page.evaluate((dt) => window.ZOO.step(dt), i ? 1 / fps : 0); await grab(path.join(dir, `f${String(i).padStart(4, '0')}.png`)); }
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(dir, 'f%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', path.join(OUT, name + '.mp4')]);
      if (!process.env.KEEP) fs.rmSync(dir, { recursive: true, force: true }); console.log('wrote', name + '.mp4');
    };
    for (const spec of ids) {
      const [id, clicks, secs] = spec.split(':');
      if (id.startsWith('grid-')) { // the tiles of a family moving at game size: a phone screen's worth
        where = id; await page.evaluate(() => { location.hash = ''; }); await page.waitForTimeout(80);
        await page.evaluate((f) => { const e = document.getElementById('f-' + f); window.scrollTo(0, e.offsetTop - 96); }, id.slice(5)); await page.waitForTimeout(200); await settle();
        await film(id, (p) => page.screenshot({ path: p, clip: { x: 0, y: 96, width: 390, height: 520 } }), +(secs || 4));
        continue;
      }
      await open(id);
      for (const c of (clicks || '').split(',').filter(Boolean)) { const [k, o] = c.split('=');
        await page.evaluate(([k, o]) => { const row = [...document.querySelectorAll('#detail .chips')].find((r) => r.querySelector('.k') && r.querySelector('.k').textContent === k); [...row.querySelectorAll('button')].find((b) => b.textContent === o).click(); }, [k, o]);
        await page.waitForTimeout(150); await settle(); }
      const box = await page.evaluate(() => { const c = document.querySelector('#detail canvas'), r = c.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
      await film(id + (clicks ? '-' + clicks.replace(/[=,]/g, '-').replace(/\s+/g, '') : ''), (p) => page.screenshot({ path: p, clip: box }), +(secs || 4));
    }
  }
} finally { await edge.close(); server.close(); }
const uniq = [...new Set(errors)];
if (uniq.length) { console.log(uniq.length + ' problems:'); for (const e of uniq.slice(0, 60)) console.log('  ' + e); process.exitCode = 1; } else console.log('no console errors');
