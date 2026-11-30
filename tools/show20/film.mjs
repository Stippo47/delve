// Round 20 (lane show20): film a staged fight (scenarios/<id>.json) in video mode as a phone-shaped clip.
//   node tools/show20/film.mjs <id> --seed N [--out docs/clips/show20/<id>.mp4] [--port 8981] [--w 360 --h 640 --dpr 3]
//        [--find 60] (search 60 seeds from --seed on, in this browser, and film the most dramatic; --want blue|red,
//        --len 20-60 to keep only runs that side wins / of that length)
//        [--slow STEP | auto] (half speed for the second before that sim step: the killing blow; auto, the default,
//        is the step the fight ended on)
//        [--check] (no pictures: replay it drawn, and say whether it ended exactly as the search's run did)
//        [--noreplay] (by default, after the last blow the clip shows its last 2.5 s again, at half speed and closer)
//        [--speed 1.5] (the fight played faster: a long one fits a short clip; the killing blow still slows)
//        [--max 75] (seconds of fight at most) [--card 0] [--labels 0]
//        [--names <path>] (a commenters' names file from the private comment tool, "delve-names/1": read from where it
//        is and handed to the page; never copied into this repo. Each row's name goes over a unit of its kind)
//        [--sound] (round 20, lane sound20: the game's own sound rendered offline in this page and mixed in, with a music
//        bed: tools/sound20/film-audio.js) [--music <music/ name> | auto | game | none] [--sting <music/ name> | auto | none]
//        [--musicvol 0.3] (docs/MUSIC.md lists the tracks and the credit line each needs)
//        [--sfx synth] (round 21, lane sound21: the old made-up sounds instead of the recorded ones, for before/after)
// Needs `node tools/serve.mjs <port>` running. The fight is stepped 1/60 s at a time, drawn or not, so a seed replays.
// The search runs in the same headless Edge that films: Node's trig differs from the browser's in the last digit and a
// fight is chaotic, so a Node seed doesn't replay in a browser (tools/show20/probe.mjs shows where they part).
import { openEdge, sweepProfile } from '../edge.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
globalThis.location = { search: '?x' };
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const id = args[0];
const scn = JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', id + '.json'), 'utf8')); scn.id = scn.id || id;
const port = +opt('port', 8981), W = +opt('w', 360), H = +opt('h', 640), dpr = +opt('dpr', 3), fps = 30;
const check = args.includes('--check');
const out = path.resolve(opt('out', path.join(ROOT, 'docs/clips/show20', id + '.mp4')));
fs.mkdirSync(path.dirname(out), { recursive: true });

const edge = await openEdge();
const kill = () => sweepProfile(edge.prof);
process.on('uncaughtException', (e) => { console.error(e); kill(); process.exit(1); });
setTimeout(() => { console.error('film.mjs: took too long'); kill(); process.exit(2); }, 1500 * 1000).unref();
const ctx = await edge.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dpr });
const page = await ctx.newPage();
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
const q = `video=1${opt('card') ? '&card=' + opt('card') : ''}${opt('labels') ? '&labels=' + opt('labels') : ''}${opt('sfx') ? '&sfx=' + opt('sfx') : ''}`; // (round 21, lane sound21: --sfx synth films with the old made-up sounds)
for (let i = 0; ; i++) {
  try { if (i) await page.reload(); else await page.goto(`http://localhost:${port}/?${q}`); await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 30000, polling: 200 }); break; }
  catch (e) { if (i >= 4) throw e; }
}
// Node's sums differ from the browser's in the last digit (Math.sin and the like), and a fight is chaotic, so the seed
// is searched in this same browser (no drawing): what it finds here is what gets filmed.
const runIn = (seeds) => page.evaluate(async ([scn, seeds]) => {
  const S = await import('./js/show.js'), U = await import('./js/util.js'), save = { ...GAME.save, cheat: true };
  return seeds.map((sd) => { const r = S.runShow(save, scn, sd, U.setSeed); return { seed: sd, winner: r.winner, t: r.t, endStep: r.endStep, drama: r.drama, late: r.late, close: r.close, leads: r.leads, back: r.back, timeUp: r.timeUp, waves: r.waves }; });
}, [scn, seeds]);
let seed = +opt('seed', 1000);
if (opt('find')) {
  // --find N: the most dramatic of N seeds from --seed on (--want blue|red: only runs that side wins; --len a-b: only
  // runs of that many seconds)
  const n = +opt('find'), want = opt('want', ''), [lo, hi] = opt('len', '0-999').split('-').map(Number);
  const all = []; for (let i = 0; i < n; i += 10) all.push(...await runIn(Array.from({ length: Math.min(10, n - i) }, (_, j) => seed + i + j)));
  const ok = all.filter((r) => (!want || r.winner === (want === 'blue' ? 'a' : 'b')) && r.t >= lo && r.t <= hi && !r.timeUp).sort((a, b) => b.drama - a.drama);
  const blue = all.filter((r) => r.winner === 'a').length;
  console.log(`searched ${n} seeds: blue won ${blue}, red ${all.filter((r) => r.winner === 'b').length}; best:`);
  for (const r of ok.slice(0, 5)) console.log(`  seed ${r.seed}: ${r.winner === 'a' ? 'blue' : 'red'} in ${r.t}s, drama ${r.drama} (late ${r.late} close ${r.close} leads ${r.leads} back ${r.back})`);
  if (!ok.length) { console.log('nothing fits'); await edge.close(); process.exit(4); }
  seed = ok[0].seed;
}
const [ref] = await runIn([seed]);
console.log(`seed ${seed}: ${ref.winner === 'a' ? 'blue' : ref.winner === 'b' ? 'red' : ref.winner} wins at ${ref.t}s, step ${ref.endStep}, drama ${ref.drama}`);
let slow = opt('slow', 'auto'); slow = slow === 'auto' ? ref.endStep : +slow;
await page.evaluate(([slow, speed]) => import('./js/video.js').then((V) => { V.VIDEO.slow = slow; V.VIDEO.speed = speed; }), [slow, +opt('speed', 1)]);
await page.waitForTimeout(100);
// (round 20, lane sound20) --sound: the engine on an OfflineAudioContext, fed every frame below
const sound = args.includes('--sound') && !check;
if (sound) {
  let music = opt('music', 'auto'), sting = opt('sting', 'auto');
  if (music === 'auto') music = await page.evaluate((scn) => import('./js/units.js').then(({ DEFS }) => [...(scn.blue || []), ...(scn.red || []), ...(scn.waves || [])].some((x) => DEFS[x.k] && DEFS[x.k].boss)), scn) ? 'great-boss' : 'fighting-is-not-an-option';
  if (sting === 'auto') sting = 'victory-fanfare-short'; // (the crown is the winner's, whichever side: --sting medieval-defeat for a fallen hero)
  const secs = (+opt('max', 75) + 8 + 16) + 2;
  const b = await page.evaluate((o) => import('./tools/sound20/film-audio.js').then((A) => A.begin(o)), { secs, fps, music, sting, card: opt('card') !== '0' && scn.card !== false, musicVol: +opt('musicvol', 0.26) });
  console.log(`sound: on, music ${music}${b.bed ? '' : ' (none loaded)'}, sting ${sting}${b.sting ? '' : ' (none loaded)'}`);
}
const names = opt('names') ? JSON.parse(fs.readFileSync(opt('names'), 'utf8')) : null;
if (names && names.format && names.format !== 'delve-names/1') console.log('names file: unknown format', names.format);
await page.evaluate(([scn, seed, names]) => { GAME.record(true); GAME.startShow(scn, seed, names); }, [scn, seed, names]);
// let the faces load before the first frame
await page.waitForTimeout(800);
const frames = check ? null : fs.mkdtempSync(path.join(path.dirname(out), '.frames-'));
const maxF = Math.round((+opt('max', 75) + 8) * fps);
const replay = !args.includes('--noreplay') && !check;
let i = 0;
// the fight; with a replay, it cuts away just after the last blow, and the crown comes at the end of the replay
for (; i < maxF; i++) {
  const done = await page.evaluate(([dt, replay]) => { GAME.recFrame(dt); if (window.FILMSND) FILMSND.frame(); /* (round 20, lane sound20) */ const r = GAME.run; return r.phase !== 'fight' && (r.endT || 0) > (replay ? 0.7 : 3.2); }, [1 / fps, replay]);
  if (!check) await page.screenshot({ path: path.join(frames, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
  if (done) { i++; break; }
}
const got = await page.evaluate(() => { const r = GAME.run; return { winner: r.winner, t: +r.t.toFixed(1), endStep: r.show.endStep }; });
// --noreplay: none. The replay: the same seed stepped again (no drawing) to 2.5 s before the last blow, then shown at half
// speed and closer up to just after it, then the crown. Same steps, so it is the same blow.
if (replay) {
  await page.evaluate(async ([scn, seed, names, from]) => {
    const V = await import('./js/video.js'); V.VIDEO.card = false; V.VIDEO.replay = true;
    GAME.startShow(scn, seed, names); GAME.fastForward(from / 60); if (window.FILMSND) FILMSND.restart(); // (round 20, lane sound20: what the fast-forward cued is not heard)
  }, [scn, seed, names, Math.max(0, ref.endStep - 150)]);
  for (let k = 0; k < 14 * fps; k++, i++) {
    const done = await page.evaluate((dt) => { GAME.recFrame(dt); if (window.FILMSND) FILMSND.frame(); const r = GAME.run; return r.phase !== 'fight' && (r.endT || 0) > 3.2; }, 1 / fps);
    await page.screenshot({ path: path.join(frames, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
    if (done) { i++; break; }
  }
  const again = await page.evaluate(() => GAME.run.show.endStep);
  console.log(`replay: ended on step ${again}${again === ref.endStep ? ', the same blow' : ' (NOT the same step)'}`);
}
// (round 20, lane sound20) the clip's sound, rendered offline: a WAV beside the frames, and a log of every sound's time
let wav = null;
if (sound) {
  const r = await page.evaluate(() => FILMSND.finish());
  wav = out.replace(/\.mp4$/i, '.sound.wav');
  fs.writeFileSync(wav, Buffer.from(r.wav, 'base64'));
  fs.writeFileSync(out.replace(/\.mp4$/i, '.sound.json'), JSON.stringify({ marks: r.marks, end: r.end, played: r.played, plays: r.plays }));
  console.log(`sound: ${r.end.toFixed(1)}s, sample peak ${r.peak.toFixed(2)}, beats ${Object.entries(r.marks).map(([k, v]) => k + ' ' + v.toFixed(2)).join(', ')}`);
}
await edge.close();
const same = got.winner === ref.winner && got.endStep === ref.endStep;
console.log(`filmed: ${got.winner} at ${got.t}s, step ${got.endStep}: ${same ? 'replays exactly' : 'DIFFERENT from the search'}`);
if (!check) {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(frames, 'f%04d.jpg'),
    ...(wav ? ['-i', wav, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.75:level=false', '-c:a', 'aac', '-b:a', '160k', '-shortest'] : []), // (round 20, lane sound20: the sound, at -14 LUFS like the platforms play)
    '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', out]);
  fs.rmSync(frames, { recursive: true, force: true });
  console.log(`${i / fps}s ->`, out);
}
console.log(errors.length ? 'page errors:\n' + errors.join('\n') : 'no page errors');
process.exit(same ? 0 : 3);
