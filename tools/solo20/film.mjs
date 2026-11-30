// Round 20, lane solo20: tools/tourney20/film.mjs with three more options, for the solo forms' before/after clips:
//   --q "solo=0"   more of the address (?solo=0: every solo form off, the game as it was)
//   --from S       start filming at S seconds into the fight (it plays from 0 unfilmed)
//   --follow k     the camera on that hero (side a's first of kind k) instead of the middle of the fight
// It prints when each solo form went (fight seconds and film seconds), from js/solo.js SOLO_CASTS.
//   node tools/solo20/film.mjs <out.mp4> --a "valkyrie:3" --b "archer:3" --seed N [--port 8990] [--secs 30] [--zoom 0.85]
import { openEdge, sweepProfile } from '../edge.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const out = path.resolve(args[0]);
const port = +opt('port', 8990), seed = +opt('seed', 1), secs = +opt('secs', 90), speed = +opt('speed', 1), fps = 30;
const W = +opt('w', 390), H = +opt('h', 844);
const HEROISH = (x) => x.split(':').length === 2;
const side = (s) => s.split(',').filter(Boolean).map((x) => { const p = x.split(':'); return HEROISH(x) ? { k: p[0], n: 1, tier: +p[1] } : { k: p[0], n: +p[1] || 1, rank: +p[2] || 0 }; });
const setup = { arena: opt('arena', 'crypt'), size: 'l', scaled: true, a: side(opt('a')), b: side(opt('b')) };
const until = opt('until', ''), endless = opt('endless', '');
fs.mkdirSync(path.dirname(out), { recursive: true });
const frames = fs.mkdtempSync(path.join(path.dirname(out), '.frames-'));
const edge = await openEdge();
const clean = () => { sweepProfile(edge.prof); try { fs.rmSync(frames, { recursive: true, force: true }); } catch {} };
process.on('uncaughtException', (e) => { console.error(e); clean(); process.exit(1); });
setTimeout(() => { console.error('film.mjs: took too long'); clean(); process.exit(2); }, +opt('max', 900) * 1000).unref();
const ctx = await edge.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
const page = await ctx.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
for (let i = 0; ; i++) { try { if (i) await page.reload(); else await page.goto(`http://localhost:${port}/?seed=1${opt('q') ? '&' + opt('q') : ''}`); await page.waitForFunction(() => window.GAME && GAME.state === 'camp' && GAME.ready, null, { timeout: 30000, polling: 200 }); break; } catch (e) { if (i >= 4) throw e; } }
await page.evaluate(async ([setup, seed, endless]) => {
  GAME.save.cheat = true;
  // (film only, not the game: render.js's windup mark can ask for a negative corner radius and dot radius when a wind-up runs past its
  // length, e.g. under the Clockmaker's slowed time, and the canvas throws; reported in docs/tourney20.md)
  const rr = CanvasRenderingContext2D.prototype.roundRect;
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { return rr.call(this, x, y, Math.max(0, w), Math.max(0, h), typeof r === 'number' ? Math.max(0, r) : r); };
  const arc = CanvasRenderingContext2D.prototype.arc;
  CanvasRenderingContext2D.prototype.arc = function (x, y, r, a0, a1, ccw) { return arc.call(this, x, y, Math.max(0, r), a0, a1, ccw); };
  (await import('./js/util.js')).setSeed(seed >>> 0);
  GAME.record(true); GAME.startBattle(setup);
  const run = GAME.run;
  if (endless) for (const u of run.sides[endless]) { u.maxHp = Math.round(u.maxHp * 5); u.hp = u.maxHp; }
  // The game steps the fight itself (GAME.recFrame, 1/60 s steps, as the tournament did); the drawing after the steps
  // rolls dice too, so the fight's dice are taken aside when the drawing starts (w.drawBodies is the first thing drawn)
  // and put back before the next frame's steps: the filmed fight is the one the tournament played.
  const U = await import('./js/util.js');
  const T = window.__t20 = { U, dice: U.getSeed(), endless };
  const w = run.world, drawBodies = w.drawBodies;
  w.drawBodies = (ctx) => { if (T.take) { T.dice = U.getSeed(); T.take = false; } return drawBodies(ctx, w); };
  // the never-finished foes are refilled once a step, where battle.js sets w.stale (after the step, before the end check)
  if (endless) { let st = false; Object.defineProperty(w, 'stale', { get: () => st, set: (v) => { st = v; for (const u of run.sides[endless]) if (!u.dead && !u.downed && u.hp < u.maxHp * 0.5) u.hp = u.maxHp; } }); }
}, [setup, seed, endless]);
await page.evaluate(async (z) => { (await import('./js/render.js')).setZoom(+z); }, opt('zoom', '0.85'));
await page.evaluate(async () => { const S = await import('./js/solo.js'); window.__solo = { C: S.SOLO_CASTS, seen: {}, log: [] }; });
const from = +opt('from', 0), follow = opt('follow', '');
let stopAt = null; const n = Math.round(secs * fps / speed);
let i = 0;
for (; i < n; i++) {
  const st = await page.evaluate(([dt, until, follow, i, from]) => {
    const run = GAME.run, T = window.__t20;
    T.U.setSeed(T.dice); T.take = true;
    GAME.recFrame(dt);
    if (T.take) T.dice = T.U.getSeed(); // (nothing drawn: keep the dice as the steps left them)
    // the camera on the middle of whoever is still fighting
    const live = run.world.units.filter((u) => !u.dead && !u.downed && run.sides.a.concat(run.sides.b).includes(u));
    const fu = follow && live.find((u) => u.kind === follow);
    if (fu) { const c = run.world._cam || (run.world._cam = { x: fu.x, y: fu.y }); c.x += (fu.x - c.x) * 0.15; c.y += (fu.y - c.y) * 0.15; run.world.camAt = c; }
    else if (live.length) { const c = run.world._cam || (run.world._cam = { x: live[0].x, y: live[0].y }); const mx = live.reduce((a, u) => a + u.x, 0) / live.length, my = live.reduce((a, u) => a + u.y, 0) / live.length; c.x += (mx - c.x) * 0.1; c.y += (my - c.y) * 0.1; run.world.camAt = c; }
    let hit = false;
    if (until) { const [, s, st] = until.split(':'); const key = run.setup[s][+st]; const us = run.sides[s].filter((u) => u.kind === key.k); if (us.some((u) => u.downed || u.dead)) hit = true; }
    const S = window.__solo; for (const k in S.C) if (S.C[k] !== S.seen[k]) { S.seen[k] = S.C[k]; S.log.push(k + ' @' + run.t.toFixed(1) + 's (film ' + Math.max(0, run.t - from).toFixed(1) + 's)'); }
    return { t: run.t, phase: run.phase, hit, winner: run.winner };
  }, [speed / fps, until, follow, i, from]);
  if (st.t < from) { i--; if (st.phase !== 'fight') break; continue; }
  await page.screenshot({ path: path.join(frames, `f${String(i).padStart(4, '0')}.png`) });
  if (stopAt == null && (st.hit || st.phase !== 'fight')) stopAt = i + Math.round(2.5 * fps);
  if (stopAt != null && i >= stopAt) break;
}
const res = await page.evaluate(() => { const r = GAME.run; const hp = (s) => r.sides[s].reduce((a, u) => a + (u.dead || u.downed ? 0 : Math.max(0, u.hp)), 0) / r.sides[s].reduce((a, u) => a + u.maxHp, 0);
  return { t: +r.t.toFixed(2), phase: r.phase, winner: r.winner, hA: +hp('a').toFixed(3), hB: +hp('b').toFixed(3), downs: r.log.filter((e) => e.ev === 'down').map((e) => `${e.k}@${e.t.toFixed(1)}`), solo: window.__solo.log }; });
await edge.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(frames, 'f%04d.png'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-movflags', '+faststart', out]);
fs.rmSync(frames, { recursive: true, force: true });
console.log(JSON.stringify({ out, frames: i + 1, ...res }), errors.length ? '\npage errors:\n' + errors.join('\n') : '');
