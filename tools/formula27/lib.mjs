// Round 27 (lane formula27): what film.mjs (one battle) and cup.mjs (a knockout) share: the page, the seed search, and
// filming a battle in the formula (js/video-duel.js) frame by frame straight into ffmpeg.
import { openEdge } from '../edge.mjs';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
export const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
export const args = process.argv.slice(2);
export const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
export const has = (k) => args.includes('--' + k);

export async function openPage({ port, wide, fps }) {
  const W = wide ? 640 : 360, H = wide ? 360 : 640, dpr = +opt('dpr', 3);
  const edge = await openEdge({ flags: ['--headless=new', '--hide-scrollbars', '--mute-audio', ...(has('cpu') ? ['--disable-gpu'] : ['--enable-gpu', '--ignore-gpu-blocklist'])] });
  const ctx = await edge.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dpr });
  const page = await ctx.newPage(), errors = []; page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
  for (let i = 0; ; i++) {
    try { if (i) await page.waitForTimeout(2000); await page.goto(`http://localhost:${port}/?video=1&intro=duel${opt('q') ? '&' + opt('q') : ''}`, { waitUntil: 'commit', timeout: 60000 }); await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 90000, polling: 200 }); break; }
    catch (e) { if (i >= 4) { await edge.close(); throw e; } }
  }
  await page.evaluate(() => { GAME.record(true); });
  return { edge, page, errors, W, H, dpr, fps };
}
// Fights a scenario on each seed, unseen, and says how each went.
export const tryArgs = (page, scn, seeds) => page.evaluate(async ([scn, seeds]) => {
  const S = await import('./js/show.js'), U = await import('./js/util.js'), save = { ...GAME.save, cheat: true };
  return seeds.map((sd) => { const r = S.runShow(save, scn, sd, U.setSeed); return { seed: sd, blow: r.run.show.blow || null, winner: r.winner, t: r.t, endStep: r.endStep, drama: r.drama, timeUp: r.timeUp, left: r.run.show.track.length ? r.run.show.track.at(-1) : null }; });
}, [scn, seeds]);
export async function findSeed(page, scn, { from = 1000, n = 30, len = [10, 28], want = '' } = {}) {
  const all = []; for (let i = 0; i < n; i += 6) all.push(...await tryArgs(page, scn, Array.from({ length: Math.min(6, n - i) }, (_, j) => from + i + j)));
  const ok = all.filter((r) => r.blow && !r.timeUp && (!want || r.winner === want) && r.t >= len[0] && r.t <= len[1]).sort((a, b) => b.drama - a.drama);
  const best = ok[0] || all.filter((r) => r.blow && !r.timeUp && (!want || r.winner === want)).sort((a, b) => Math.abs(a.t - (len[0] + len[1]) / 2) - Math.abs(b.t - (len[0] + len[1]) / 2))[0];
  console.log(`  ${n} seeds: blue ${all.filter((r) => r.winner === 'a').length}, red ${all.filter((r) => r.winner === 'b').length}, ${ok.length} the right length${best ? `; seed ${best.seed}, ${best.winner === 'a' ? 'blue' : 'red'} in ${best.t}s, drama ${best.drama}` : ''}`);
  return best;
}
// How many of one side make it an even fight: tries counts either side of the one given.
export async function tune(page, scn, side, tries = 10) {
  const n0 = scn[side][0].n, res = []; let lo = 1, hi = null, n = n0;
  for (let i = 0; i < 9; i++) {
    const c = JSON.parse(JSON.stringify(scn)); c[side][0].n = n; const r = await tryArgs(page, c, Array.from({ length: tries }, (_, j) => 500 + j)), w = r.filter((x) => x.winner === (side === 'red' ? 'b' : 'a')).length / tries;
    res.push([n, w]); if (w < 0.5) lo = n; else hi = n; const next = hi == null ? Math.ceil(n * 1.5) : Math.round((lo + hi) / 2); if (next === n || res.some((x) => x[0] === next) || n > 90) break; n = next;
  }
  res.sort((a, b) => Math.abs(a[1] - 0.45) - Math.abs(b[1] - 0.45)); scn[side][0].n = res[0][0]; console.log(`tuned: ${side} ${res[0][0]} (wins ${Math.round(res[0][1] * 100)}%; tried ${res.map((x) => x.join(':')).join(' ')})`); return scn;
}
// The picture on the game's canvas, as a JPEG.
const grab = (page) => page.evaluate(() => { const c = document.getElementById('game'); return c.toDataURL('image/jpeg', 0.93).slice(23); }).then((s) => Buffer.from(s, 'base64'));
export function encoder(out, fps) {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => p.on('close', (c) => (c ? rej(new Error('ffmpeg ' + c)) : res())));
  return { n: 0, async add(buf) { this.n++; if (!p.stdin.write(buf)) await new Promise((r) => p.stdin.once('drain', r)); }, async end() { p.stdin.end(); await done; } };
}
export async function filmFight(P, scn, ref, { enc = null, stills = null, wipe = false, speed = 1, names = null, sound = null, max = 90 } = {}) {
  const { page, fps } = P;
  await page.evaluate(async ([scn, ref, names, o]) => {
    const V = await import('./js/video.js'); Object.assign(V.VIDEO, { intro: 'duel', card: true, labels: true, replay: false, slow: ref.endStep, focus: ref.blow, speed: o.speed, wipe: o.wipe });
    GAME.startShow(scn, ref.seed, names); GAME.recFrame(0);
  }, [scn, ref, names, { speed, wipe }]);
  // the fighters' pictures are drawn big in the opening: made ready before the first frame
  for (let i = 0; i < 6; i++) { await page.waitForTimeout(150); await page.evaluate(async () => { const s = GAME.run.show, D = await import('./js/video-duel.js'), was = s.vt; s.vt = D.FOLD - 0.4; s.duelT = s.vt; GAME.recFrame(0); s.vt = was; s.duelT = 0; }); }
  await page.evaluate(() => { const s = GAME.run.show; s.vt = 0; s.c24 = null; s.duelT = 0; s.hpv = s.hpw = s.bits = s.cnt = null; for (const L of Object.values(s.cast)) for (const A of L) if (A.u) { A.u.anim = null; A.u._pose = null; } });
  if (sound) await page.evaluate((o) => import('./tools/sound20/film-audio.js').then((A) => A.begin(o)), sound);
  const want = stills ? stills.at.map((t) => Math.round(t * fps)) : [], marks = {};
  let i = 0;
  for (; i < max * fps; i++) {
    const r = await page.evaluate(async (dt) => { GAME.recFrame(dt); if (window.FILMSND) FILMSND.frame(); const V = await import('./js/video.js'), R = GAME.run; return { done: V.videoDone(R), ph: R.phase, st: R.show.steps }; }, 1 / fps);
    if (marks.slow == null && r.st >= ref.endStep - 50) marks.slow = i / fps;
    if (marks.blow == null && r.ph !== 'fight') marks.blow = i / fps;
    if (enc) await enc.add(await grab(page));
    if (stills) { const rel = stills.after && marks.blow != null ? stills.after.map((t) => Math.round((marks.blow + t) * fps)) : []; if (want.includes(i) || rel.includes(i)) fs.writeFileSync(path.join(stills.dir, `${stills.tag || 's'}-${(i / fps).toFixed(2).padStart(6, '0')}.jpg`), await grab(page)); }
    if (r.done) { i++; break; }
  }
  const got = await page.evaluate(() => ({ winner: GAME.run.winner, endStep: GAME.run.show.endStep }));
  const same = got.winner === ref.winner && got.endStep === ref.endStep; if (!same) console.log('  NOT the fight that was picked:', got, ref);
  return { frames: i, secs: i / fps, marks, same };
}
export async function finishSound(page, out) {
  const r = await page.evaluate(async () => { const o = await FILMSND.finish(); window.FILMSND = null; return o; });
  const wav = out.replace(/\.mp4$/i, '.wav'); fs.writeFileSync(wav, Buffer.from(r.wav, 'base64')); return { wav, r };
}
export function mux(video, wav, out) { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', video, '-i', wav, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.75:level=false', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]); }
