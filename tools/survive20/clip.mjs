// Film or photograph the Horde (round 20, lane survive20), frame by frame in headless Edge (tools/edge.mjs).
//   node tools/survive20/clip.mjs <out.mp4|out.png> [--party paladin,archer] [--seed N] [--skip S] [--secs S] [--speed 1]
//     [--port 8984] [--w 390 --h 844] [--fps 30] [--camp] (a still of the camp instead) [--page] (the start page)
//     [--result] (run to the end, then a still of the result card) [--perf] (time draws over --secs at the live loop)
//     [--eval "js"] (in the page after the skip) [--q "a=b"] (address switches) [--upsoon] (on to just before a hero's next level) [--zoom z]
import { openEdge, sweepProfile } from '../edge.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const args = process.argv.slice(2);
const out = path.resolve(args[0] || 'horde.mp4');
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const has = (k) => args.includes('--' + k);
const port = +opt('port', 8984), seed = +opt('seed', 3), secs = +opt('secs', 8), skip = +opt('skip', 0), speed = +opt('speed', 1);
const W = +opt('w', 390), H = +opt('h', 844), fps = +opt('fps', 30);
const edge = await openEdge({ flags: ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio'] });
const kill = () => sweepProfile(edge.prof);
setTimeout(() => { console.error('took too long'); kill(); process.exit(2); }, +opt('max', 900) * 1000).unref();
process.on('uncaughtException', (e) => { console.error(e); kill(); process.exit(1); });
process.on('unhandledRejection', (e) => { console.error(e); kill(); process.exit(1); });
const ctx = await edge.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
const q = opt('q', '');
for (let i = 0; ; i++) { try { if (i) await page.reload(); else await page.goto(`http://localhost:${port}/?seed=${seed}${q ? '&' + q : ''}`); await page.waitForFunction(() => window.GAME && GAME.ready && GAME.state === 'camp', null, { timeout: 30000, polling: 200 }); break; } catch (e) { if (i >= 4) throw e; } }
await page.evaluate(() => { GAME.save.cheat = true; });
const party = opt('party', 'paladin').split(',');
const finish = async () => { await edge.close(); console.log(errors.length ? 'page errors:\n' + errors.join('\n') : 'no page errors', '->', out); };
if (has('camp')) { await page.waitForTimeout(1500); await page.screenshot({ path: out }); await finish(); process.exit(0); }
if (has('page')) { await page.evaluate(() => GAME.openHorde()); await page.waitForTimeout(800); await page.screenshot({ path: out }); await finish(); process.exit(0); }
await page.evaluate(([p, rec]) => { if (rec) GAME.record(true); GAME.startHorde(p); }, [party, !has('perf')]);
if (skip) await page.evaluate(async (s) => { const n = Math.round(s * 60); for (let i = 0; i < n && !GAME.run.summary; i++) GAME.fastForward(1 / 60); (await import('./js/render.js')).snapCamera(); GAME.recFrame(0); }, skip); // (the camera snapped to the party: it eases, and was left where the skip began)
if (has('upsoon')) await page.evaluate(async () => { const S = await import('./js/survive.js'); const r = GAME.run; // on till a hero is a breath short of its next level
  for (let i = 0; i < 60 * 120; i++) { if (r.party.some((h) => r.heroes[h].gold >= S.priceOf(r.heroes[h].lv) * 0.9 && !r.heroes[h].unit.downed)) break; GAME.fastForward(1 / 60); } (await import('./js/render.js')).snapCamera(); });
if (opt('zoom')) await page.evaluate(async (z) => { (await import('./js/render.js')).setZoom(+z); }, opt('zoom'));
if (opt('eval')) await page.evaluate((js) => { (0, eval)(js); }, opt('eval'));
if (has('result')) {
  await page.evaluate(() => { GAME.record(false); for (let i = 0; i < 60 * 60 * 30 && !GAME.run.summary; i++) GAME.fastForward(1 / 60); });
  await page.waitForFunction(() => GAME.state === 'result', null, { timeout: 60000 }); await page.waitForTimeout(2500);
  await page.screenshot({ path: out }); await finish(); process.exit(0);
}
if (has('perf')) {
  // the live loop as on the phone: rAF, real time; per frame how long the step and the draw took
  const rep = await page.evaluate(async (s) => {
    const times = []; let last = performance.now();
    await new Promise((res) => { const t0 = performance.now(); const f = (now) => { times.push(now - last); last = now; if (now - t0 < s * 1000) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
    const w = GAME.run.world, foes = w.units.filter((u) => !u.dead && u.team === 'enemy').length;
    // and the parts, timed alone: 120 steps, 120 draws
    const R = await import('./js/render.js'); const S = await import('./js/survive.js'); const c = document.getElementById('game'), g = c.getContext('2d');
    let a = performance.now(); for (let i = 0; i < 120; i++) S.updateSurvive(GAME.run, 1 / 60); const stepMs = (performance.now() - a) / 120;
    a = performance.now(); for (let i = 0; i < 120; i++) R.draw(g, GAME.run.world); const drawMs = (performance.now() - a) / 120;
    times.sort((x, y) => x - y);
    return { frames: times.length, median: times[Math.floor(times.length / 2)], p95: times[Math.floor(times.length * 0.95)], foes, stepMs, drawMs, units: w.units.length, coins: w.pickups.length, particles: w.particles.length };
  }, secs);
  console.log(JSON.stringify(rep)); await finish(); process.exit(0);
}
if (out.endsWith('.png')) { await page.evaluate(() => GAME.recFrame(1 / 30)); await page.screenshot({ path: out }); await finish(); process.exit(0); }
const frames = fs.mkdtempSync(path.join(path.dirname(out), '.frames-'));
const n = Math.round(secs * fps);
for (let i = 0; i < n; i++) {
  await page.evaluate((dt) => GAME.recFrame(dt), speed / fps);
  await page.screenshot({ path: path.join(frames, `f${String(i).padStart(5, '0')}.png`) });
  // the run over: the field a moment more, then the result card held for two seconds (the live loop opens it)
  if (await page.evaluate(() => !!(GAME.run && GAME.run.summary) || GAME.state !== 'run')) {
    for (let k = 1; k <= fps; k++) { await page.evaluate((dt) => GAME.recFrame(dt), 1 / fps); await page.screenshot({ path: path.join(frames, `f${String(i + k).padStart(5, '0')}.png`) }); }
    await page.evaluate(() => GAME.record(false)); await page.waitForFunction(() => GAME.state === 'result', null, { timeout: 20000 }); await page.waitForTimeout(1500);
    for (let k = 1; k <= fps * 2; k++) await page.screenshot({ path: path.join(frames, `f${String(i + fps + k).padStart(5, '0')}.png`) });
    break;
  }
}
await edge.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(frames, 'f%05d.png'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-movflags', '+faststart', out]);
fs.rmSync(frames, { recursive: true, force: true });
console.log(errors.length ? 'page errors:\n' + errors.join('\n') : 'no page errors', '->', out);
