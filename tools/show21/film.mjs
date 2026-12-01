// Round 21 (lane show21): film a staged fight with the new openings and endings (js/video.js). Built from
// tools/show20/film.mjs (same search, same exact-replay check, same --sound hook for the sound lanes); the new parts:
//   node tools/show21/film.mjs <id> --seed N | --find 40 --seed 4000 [--len 15-50] [--want blue|red]
//        [--intro drop|board|hook|card] [--replay freeze|close|none|old]   (default: video.js INTRO_DEFAULT / REPLAY_DEFAULT)
//        [--out docs/clips/show21/<id>.mp4] [--port 8992] [--w 360 --h 640 --dpr 3] [--speed 1.5] [--max 75]
//        [--names <path>] [--sound ...] (as tools/show20/film.mjs; --sound is not mixed with --intro hook)
//   intro hook: the clip opens on the last moments before the blow (half speed, the camera leaning in on the two who
//     settle it, stopping short of the blow), then a quick rewind (the fight's own frames backwards, greyed), then the
//     fight from its start.
//   replay close: the fight at full speed through the blow, a cut, then its last two seconds again at 0.35 speed close
//     on the two who settled it, then the crown. freeze and none: the blow slowed in the fight itself, no second pass.
//     old: round 20's replay.
// Needs `node tools/serve.mjs <port>` running. The fight is stepped 1/60 s at a time, drawn or not, so a seed replays;
// seeds are searched in the same headless Edge that films (see docs/show20.md).
import { openEdge, sweepProfile } from '../edge.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const id = args[0];
const scn = JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', id + '.json'), 'utf8')); scn.id = scn.id || id;
const port = +opt('port', 8992), W = +opt('w', 360), H = +opt('h', 640), dpr = +opt('dpr', 3), fps = 30;
const check = args.includes('--check');
const out = path.resolve(opt('out', path.join(ROOT, 'docs/clips/show21', id + '.mp4')));
fs.mkdirSync(path.dirname(out), { recursive: true });

const edge = await openEdge();
const kill = () => sweepProfile(edge.prof);
process.on('uncaughtException', (e) => { console.error(e); kill(); process.exit(1); });
setTimeout(() => { console.error('film.mjs: took too long'); kill(); process.exit(2); }, 1500 * 1000).unref();
const ctx = await edge.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dpr });
const page = await ctx.newPage();
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
const q = `video=1${opt('card') ? '&card=' + opt('card') : ''}${opt('labels') ? '&labels=' + opt('labels') : ''}${opt('q') ? '&' + opt('q') : ''}`; // (round 21, lead: --q passes extra page switches)
for (let i = 0; ; i++) {
  try { if (i) await page.reload(); else await page.goto(`http://localhost:${port}/?${q}`); await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 30000, polling: 200 }); break; }
  catch (e) { if (i >= 4) throw e; }
}
const runIn = (seeds) => page.evaluate(async ([scn, seeds]) => {
  const S = await import('./js/show.js'), U = await import('./js/util.js'), save = { ...GAME.save, cheat: true };
  return seeds.map((sd) => { const r = S.runShow(save, scn, sd, U.setSeed); return { seed: sd, blow: r.run.show.blow || null, winner: r.winner, t: r.t, endStep: r.endStep, drama: r.drama, late: r.late, close: r.close, leads: r.leads, back: r.back, timeUp: r.timeUp, waves: r.waves }; });
}, [scn, seeds]);
let seed = +opt('seed', 1000);
if (opt('find')) {
  const n = +opt('find'), want = opt('want', ''), [lo, hi] = opt('len', '0-999').split('-').map(Number);
  const all = []; for (let i = 0; i < n; i += 10) all.push(...await runIn(Array.from({ length: Math.min(10, n - i) }, (_, j) => seed + i + j)));
  const ok = all.filter((r) => (!want || r.winner === (want === 'blue' ? 'a' : 'b')) && r.t >= lo && r.t <= hi && !r.timeUp).sort((a, b) => b.drama - a.drama);
  console.log(`searched ${n} seeds: blue won ${all.filter((r) => r.winner === 'a').length}, red ${all.filter((r) => r.winner === 'b').length}; best:`);
  for (const r of ok.slice(0, 5)) console.log(`  seed ${r.seed}: ${r.winner === 'a' ? 'blue' : 'red'} in ${r.t}s, drama ${r.drama}`);
  if (!ok.length) { console.log('nothing fits'); await edge.close(); process.exit(4); }
  seed = ok[0].seed;
}
const [ref] = await runIn([seed]);
const defs = await page.evaluate(() => import('./js/video.js').then((V) => [V.INTRO_DEFAULT, V.REPLAY_DEFAULT]));
const intro = opt('intro', defs[0]), rp = opt('replay', defs[1]);
console.log(`seed ${seed}: ${ref.winner === 'a' ? 'blue' : ref.winner === 'b' ? 'red' : ref.winner} wins at ${ref.t}s, step ${ref.endStep}, drama ${ref.drama}; intro ${intro}, replay ${rp}, last blow ${JSON.stringify(ref.blow)}`);
let slow = opt('slow', 'auto'); slow = slow === 'auto' ? ref.endStep : +slow;
const setV = (o) => page.evaluate((o) => import('./js/video.js').then((V) => Object.assign(V.VIDEO, o)), o);
await setV({ slow: rp === 'close' ? 0 : slow, speed: +opt('speed', 1), intro, rp, focus: ref.blow, replay: false, card: opt('card') !== '0' });
await page.waitForTimeout(100);
// (round 20, lane sound20) --sound: the engine on an OfflineAudioContext, fed every frame below
const sound = args.includes('--sound') && !check && intro !== 'hook';
if (sound) {
  let music = opt('music', 'auto'), sting = opt('sting', 'auto');
  if (music === 'auto') music = await page.evaluate((scn) => import('./js/units.js').then(({ DEFS }) => [...(scn.blue || []), ...(scn.red || []), ...(scn.waves || [])].some((x) => DEFS[x.k] && DEFS[x.k].boss)), scn) ? 'great-boss' : 'fighting-is-not-an-option';
  if (sting === 'auto') sting = 'victory-fanfare-short';
  const secs = (+opt('max', 75) + 8 + 16) + 2;
  const b = await page.evaluate((o) => import('./tools/sound20/film-audio.js').then((A) => A.begin(o)), { secs, fps, music, sting, card: intro === 'card', musicVol: +opt('musicvol', 0.13) /* (round 23, lane fixes23: the music 6 dB down, it was 0.26) */ });
  console.log(`sound: on, music ${music}${b.bed ? '' : ' (none loaded)'}, sting ${sting}${b.sting ? '' : ' (none loaded)'}`);
}
const names = opt('names') ? JSON.parse(fs.readFileSync(opt('names'), 'utf8')) : null;
const frames = check ? null : fs.mkdtempSync(path.join(path.dirname(out), '.frames-'));
const shot = (name) => check ? null : page.screenshot({ path: path.join(frames, name), type: 'jpeg', quality: 92 });
const fname = (p, i) => `${p}${String(i).padStart(4, '0')}.jpg`;
const replay = (rp === 'close' || rp === 'old') && !check;
const cutAt = rp === 'close' ? 0.5 : 0.7;

// the fight (with a replay, it cuts away just after the last blow; the crown comes at the end of the replay)
await page.evaluate(([scn, seed, names]) => { GAME.record(true); GAME.startShow(scn, seed, names); }, [scn, seed, names]);
await page.waitForTimeout(800); // (the faces load before the first frame)
const maxF = Math.round((+opt('max', 75) + 8) * fps);
let nf = 0;
for (; nf < maxF; nf++) {
  const done = await page.evaluate(([dt, replay, cutAt]) => { GAME.recFrame(dt); if (window.FILMSND) FILMSND.frame(); const r = GAME.run; return r.phase !== 'fight' && (r.endT || 0) > (replay ? cutAt : 3.2); }, [1 / fps, replay, cutAt]);
  await shot(fname('f', nf));
  if (done) { nf++; break; }
}
const got = await page.evaluate(() => { const r = GAME.run; return { winner: r.winner, t: +r.t.toFixed(1), endStep: r.show.endStep, steps: r.show.steps }; });
// the replay: the same seed stepped again (no drawing) to before the last blow, then shown slower and closer
let nr = 0;
if (replay) {
  const back = rp === 'close' ? 90 : 150;
  await setV({ card: false, replay: true, slow });
  await page.evaluate(async ([scn, seed, names, from]) => { GAME.startShow(scn, seed, names); GAME.fastForward(from / 60); if (window.FILMSND) FILMSND.restart(); }, [scn, seed, names, Math.max(0, ref.endStep - back)]);
  for (; nr < 16 * fps; nr++) {
    const done = await page.evaluate((dt) => { GAME.recFrame(dt); if (window.FILMSND) FILMSND.frame(); const r = GAME.run; return r.phase !== 'fight' && (r.endT || 0) > 3.2; }, 1 / fps);
    await shot(fname('r', nr));
    if (done) { nr++; break; }
  }
  const again = await page.evaluate(() => GAME.run.show.endStep);
  console.log(`replay: ended on step ${again}${again === ref.endStep ? ', the same blow' : ' (NOT the same step)'}`);
}
// the hook: the last moments before the blow, filmed on their own, put first
let nh = 0, hookFrom = 0;
if (intro === 'hook' && !check) {
  const lead = 84, stopShort = 34; // (steps: from 84 before the blow, at half speed, stopping 34 short of it, before the count gives it away: 1.7 s)
  hookFrom = Math.max(0, ref.endStep - lead);
  await setV({ card: false, replay: false, slow: ref.endStep, rp: 'none', focus: ref.blow });
  await page.evaluate(async ([scn, seed, names, from]) => { GAME.startShow(scn, seed, names); GAME.fastForward(from / 60); }, [scn, seed, names, hookFrom]);
  for (; nh < 4 * fps; nh++) {
    const st = await page.evaluate((dt) => { GAME.recFrame(dt); return GAME.run.show.steps; }, 1 / fps);
    await shot(fname('h', nh));
    if (st >= ref.endStep - stopShort) { nh++; break; }
  }
}
let wav = null;
if (sound) {
  const r = await page.evaluate(() => FILMSND.finish());
  wav = out.replace(/\.mp4$/i, '.sound.wav');
  fs.writeFileSync(wav, Buffer.from(r.wav, 'base64'));
  fs.writeFileSync(out.replace(/\.mp4$/i, '.sound.json'), JSON.stringify({ marks: r.marks, end: r.end, played: r.played, plays: r.plays }));
}
await edge.close();
const same = got.winner === ref.winner && got.endStep === ref.endStep;
console.log(`filmed: ${got.winner} at ${got.t}s, step ${got.endStep}: ${same ? 'replays exactly' : 'DIFFERENT from the search'}`);
if (!check) {
  // the order: hook, rewind, fight, replay
  const list = [];
  for (let i = 0; i < nh; i++) list.push(fname('h', i));
  let grey = null;
  if (nh) {
    // the rewind: the fight's own frames from where the hook began back to its start, 14 of them (about half a second)
    const upto = Math.min(nf - 1, Math.round(hookFrom / 2)), k = 14;
    const t0 = list.length / fps;
    for (let j = 0; j < k; j++) list.push(fname('f', Math.round(upto * (1 - j / (k - 1)))));
    grey = [t0, list.length / fps];
  }
  for (let i = 0; i < nf; i++) list.push(fname('f', i));
  for (let i = 0; i < nr; i++) list.push(fname('r', i));
  const cat = path.join(frames, 'list.txt');
  fs.writeFileSync(cat, list.map((f) => `file '${f}'\nduration ${1 / fps}`).join('\n') + `\nfile '${list[list.length - 1]}'\n`);
  const vf = ['scale=trunc(iw/2)*2:trunc(ih/2)*2', ...(grey ? [`hue=s=0.15:b=-0.6:enable='between(t,${grey[0].toFixed(3)},${(grey[1] - 0.001).toFixed(3)})'`] : []), `fps=${fps}`].join(',');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', cat,
    ...(wav ? ['-i', wav, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.75:level=false', '-c:a', 'aac', '-b:a', '160k', '-shortest'] : []),
    '-vf', vf, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', out], { cwd: frames });
  fs.rmSync(frames, { recursive: true, force: true });
  console.log(`${(list.length / fps).toFixed(1)}s (hook ${(nh / fps).toFixed(1)}s, fight ${(nf / fps).toFixed(1)}s, replay ${(nr / fps).toFixed(1)}s) ->`, out);
}
console.log(errors.length ? 'page errors:\n' + errors.join('\n') : 'no page errors');
process.exit(same ? 0 : 3);
