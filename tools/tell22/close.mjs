// Round 22 (lane tell22): a short close-up clip of one stretch of a staged fight, the camera on one unit, at half speed,
// in one telegraph look. The same seed and stretch filmed in each look shows the same blows.
//   node tools/tell22/close.mjs <scenario id or ../tools/tell22/scn/x> --seed N --from T --secs S --id UNIT_ID
//        --tell old|soft|anim|both --out docs/clips/tell22/x.mp4 [--port 9003] [--speed 0.5] [--zoom 1.7]
//   T: fight seconds (tools/tell22/when.mjs prints when each telegraph starts, and whose: kind#id).
// Needs `node tools/serve.mjs <port>`. The fight is stepped 1/60 s at a time (fastForward, then drawn frames), so it
// is the very fight the full films show.
import { openEdge, sweepProfile } from '../edge.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const id = args[0], scn = JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', id + '.json'), 'utf8')); scn.id = scn.id || id;
const port = +opt('port', 9003), fps = 30, speed = +opt('speed', 0.5), from = +opt('from', 0), secs = +opt('secs', 3), uid = +opt('id', -1), zoom = +opt('zoom', 1.7);
const out = path.resolve(opt('out', path.join(ROOT, 'docs/clips/tell22/close.mp4')));
fs.mkdirSync(path.dirname(out), { recursive: true });
const edge = await openEdge();
process.on('uncaughtException', (e) => { console.error(e); sweepProfile(edge.prof); process.exit(1); });
const ctx = await edge.browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 });
const page = await ctx.newPage();
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`http://localhost:${port}/?video=1&card=0&labels=0&tags=0&tell=${opt('tell', 'old')}`);
await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 30000, polling: 200 });
await page.evaluate(async ([scn, seed, from, uid, zoom]) => {
  const V = await import('./js/video.js');
  Object.assign(V.VIDEO, { card: false, labels: false, slow: 0, rp: 'none', intro: 'drop', focus: null });
  let last = null;
  V.VIDEO.shotFn = (run) => { // the unit, and whoever it is going for if near
    const w = run.world, u = w.units.find((x) => x.id === uid);
    if (u && !u.dead) { let x = u.x, y = u.y; const t = u.target; if (t && !t.dead && Math.hypot(t.x - u.x, t.y - u.y) < 260) { x = (x + t.x) / 2; y = (y + t.y) / 2; } last = { x, y }; }
    if (!last) return null;
    return { x: last.x, y: last.y, ex: 150, ey: 110, k: 1, lo: zoom, hi: zoom, still: true, ease: [0.3, 0.05] };
  };
  GAME.record(true); GAME.startShow(scn, seed);
  GAME.fastForward(Math.max(0, from));
  GAME.run.show.vt = 99; GAME.run.show.introT = 0; // (straight in: no opening)
}, [scn, +opt('seed', 1000), from, uid, zoom]);
await page.waitForTimeout(600);
const frames = fs.mkdtempSync(path.join(path.dirname(out), '.frames-'));
const n = Math.round(secs / speed * fps);
for (let i = 0; i < 12; i++) await page.evaluate(() => GAME.recFrame(0)); // (the camera settles on its first frame)
for (let i = 0; i < n; i++) {
  await page.evaluate((dt) => GAME.recFrame(dt), speed / fps);
  await page.screenshot({ path: path.join(frames, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
}
const t = await page.evaluate(() => +GAME.run.t.toFixed(2));
await edge.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(frames, 'f%04d.jpg'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', out]);
fs.rmSync(frames, { recursive: true, force: true });
console.log(`fight ${from}s to ${t}s at ${speed}x -> ${out}`);
console.log(errors.length ? 'page errors:\n' + errors.join('\n') : 'no page errors');
