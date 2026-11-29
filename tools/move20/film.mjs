// Lane move20 (round 20b): film one of this lane's staged fights (tools/move20/scn/<id>.json, the show.js scenario
// format) in video mode, with the lane on or off, on the same seed. No title card, no replay: the fight as it plays.
//   node tools/move20/film.mjs <id> --seed N [--off] [--out docs/clips/move20/<id>.mp4] [--port 8987] [--secs 20]
//        [--w 360 --h 640 --dpr 3] [--skip S]
// --off: ?move20=0 (the game as 0.49.0). Needs `node tools/serve.mjs <port>` running.
import { openEdge, sweepProfile } from '../edge.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const id = args[0], off = args.includes('--off');
const scn = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/move20/scn', id + '.json'), 'utf8')); scn.id = scn.id || id;
const port = +opt('port', 8987), W = +opt('w', 360), H = +opt('h', 640), dpr = +opt('dpr', 3), fps = 30, secs = +opt('secs', 20), skip = +opt('skip', 0);
const seed = +opt('seed', 1000);
const out = path.resolve(opt('out', path.join(ROOT, 'docs/clips/move20', id + (off ? '-before' : '-after') + '.mp4')));
fs.mkdirSync(path.dirname(out), { recursive: true });
const edge = await openEdge();
const kill = () => sweepProfile(edge.prof);
process.on('uncaughtException', (e) => { console.error(e); kill(); process.exit(1); });
setTimeout(() => { console.error('film.mjs: took too long'); kill(); process.exit(2); }, 900 * 1000).unref();
const ctx = await edge.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dpr });
const page = await ctx.newPage();
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
const q = `video=1&card=0${off ? '&move20=0' : ''}${opt('q') ? '&' + opt('q') : ''}`;
for (let i = 0; ; i++) {
  try { if (i) await page.reload(); else await page.goto(`http://localhost:${port}/?${q}`); await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 30000, polling: 200 }); break; }
  catch (e) { if (i >= 4) throw e; }
}
const on = await page.evaluate(() => import('./js/move20.js').then((M) => M.MV.target || M.MV.crowd));
await page.evaluate(([scn, seed]) => { GAME.record(true); GAME.startShow(scn, seed, null); }, [scn, seed]);
await page.waitForTimeout(800);
if (skip) await page.evaluate((s) => GAME.fastForward(s), skip);
const frames = fs.mkdtempSync(path.join(path.dirname(out), '.frames-'));
let i = 0;
for (; i < secs * fps; i++) {
  const done = await page.evaluate((dt) => { GAME.recFrame(dt); const r = GAME.run; return r.phase !== 'fight' && (r.endT || 0) > 1.5; }, 1 / fps);
  await page.screenshot({ path: path.join(frames, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 90 });
  if (done) { i++; break; }
}
const got = await page.evaluate(() => { const r = GAME.run; return { winner: r.winner, t: +r.t.toFixed(1) }; });
await edge.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(frames, 'f%04d.jpg'),
  '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '21', '-preset', 'medium', '-movflags', '+faststart', out]);
fs.rmSync(frames, { recursive: true, force: true });
console.log(`move20 ${on ? 'on' : 'off'}, seed ${seed}: ${got.winner || 'still going'} at ${got.t}s; ${(i / fps).toFixed(1)}s ->`, out);
console.log(errors.length ? 'page errors:\n' + errors.join('\n') : 'no page errors');
