// Round 20, lane tourney20: film one tournament fight in the real game (headless Edge), the same setup and seed the
// tournament played. Needs `node tools/serve.mjs <port>` running on this worktree.
//   node tools/tourney20/film.mjs <out.mp4> --a "monk:3" --b "archer:3" --seed N [--arena crypt] [--port 8983]
//        [--secs 90] (most it films) [--speed 1] [--endless b] (the role tests' never-finished foes)
//        [--until down:a:0] (stop 2 s after that side's stack 0 first goes down) [--zoom 0.8]
// A side is "kind:tier" (a hero) or "kind:n:rank" (a foe), comma separated. Prints what happened in the filmed fight,
// so it can be checked against the headless one (drawing must not change the fight).
import { openEdge, sweepProfile } from '../edge.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const out = path.resolve(args[0]);
const port = +opt('port', 8983), seed = +opt('seed', 1), secs = +opt('secs', 90), speed = +opt('speed', 1), fps = 30;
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
for (let i = 0; ; i++) { try { if (i) await page.reload(); else await page.goto(`http://localhost:${port}/?seed=1`); await page.waitForFunction(() => window.GAME && GAME.state === 'camp' && GAME.ready, null, { timeout: 30000, polling: 200 }); break; } catch (e) { if (i >= 4) throw e; } }
await page.evaluate(async ([setup, seed, endless]) => {
  GAME.save.cheat = true;
  (await import('./js/util.js')).setSeed(seed >>> 0);
  GAME.record(true); GAME.startBattle(setup);
  const run = GAME.run;
  if (endless) for (const u of run.sides[endless]) { u.maxHp = Math.round(u.maxHp * 5); u.hp = u.maxHp; }
  window.__t20 = { endless, downs: {} };
}, [setup, seed, endless]);
if (opt('zoom')) await page.evaluate(async (z) => { (await import('./js/render.js')).setZoom(+z); }, opt('zoom'));
let stopAt = null; const n = Math.round(secs * fps / speed);
let i = 0;
for (; i < n; i++) {
  const st = await page.evaluate(([dt, until]) => {
    const run = GAME.run, T = window.__t20;
    if (T.endless) for (const u of run.sides[T.endless]) if (!u.dead && !u.downed && u.hp < u.maxHp * 0.5) u.hp = u.maxHp;
    GAME.recFrame(dt);
    let hit = false;
    if (until) { const [, s, st] = until.split(':'); const key = run.setup[s][+st]; const us = run.sides[s].filter((u) => u.kind === key.k); if (us.some((u) => u.downed || u.dead)) hit = true; }
    return { t: run.t, phase: run.phase, hit, winner: run.winner };
  }, [speed / fps, until]);
  await page.screenshot({ path: path.join(frames, `f${String(i).padStart(4, '0')}.png`) });
  if (stopAt == null && (st.hit || st.phase !== 'fight')) stopAt = i + Math.round(2.5 * fps);
  if (stopAt != null && i >= stopAt) break;
}
const res = await page.evaluate(() => { const r = GAME.run; const hp = (s) => r.sides[s].reduce((a, u) => a + (u.dead || u.downed ? 0 : Math.max(0, u.hp)), 0) / r.sides[s].reduce((a, u) => a + u.maxHp, 0);
  return { t: +r.t.toFixed(2), phase: r.phase, winner: r.winner, hA: +hp('a').toFixed(3), hB: +hp('b').toFixed(3), downs: r.log.filter((e) => e.ev === 'down').map((e) => `${e.k}@${e.t.toFixed(1)}`) }; });
await edge.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(frames, 'f%04d.png'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-movflags', '+faststart', out]);
fs.rmSync(frames, { recursive: true, force: true });
console.log(JSON.stringify({ out, frames: i + 1, ...res }), errors.length ? '\npage errors:\n' + errors.join('\n') : '');
