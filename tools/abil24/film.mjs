// Round 24 (lane abil24): films of the Book's ability previews, played by the Book's own player (js/preview.js) on a
// big canvas laid over the game page, stepped a frame at a time (so they play smoothly whatever the machine) and read
// straight off the canvas. Nothing in the game reads them.
//   node tools/abil24/film.mjs --port 9042 [--out docs/clips/abil24] [--jobs list.json | --hero ninja [--abs a,b] [--tiers 1,2,3]]
//        [--w 540 --h 402] [--secs auto|N] [--dpr 2] [--min 4.8]
// list.json: [[file, hero, move, tier, secs]...]. secs 'auto' films one loop of the stage (its own length).
// The preview makes no sound (js/preview.js plays it inside numbers.js quietly()), so the films are silent.
// Needs the dev server: node tools/serve.mjs 9042. Edge from tools/edge.mjs (its own profile folder).
import { openEdge } from '../edge.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const port = +opt('port', 9042), out = path.resolve(opt('out', 'docs/clips/abil24'));
const MIN = +opt('min', 4.8), W = +opt('w', 540), H = +opt('h', 402), DPR = +opt('dpr', 2), fps = 30;
fs.mkdirSync(out, { recursive: true });
let jobs = [];
if (opt('jobs')) jobs = JSON.parse(fs.readFileSync(opt('jobs'), 'utf8'));
else if (opt('hero')) {
  const { HEROES } = await import('../../js/heroes.js');
  const id = opt('hero'), abs = (opt('abs', '') || HEROES[id].abilities.map((a) => a.id).join(',')).split(','), tiers = (opt('tiers', '1,2,3')).split(',').map(Number);
  for (const ab of abs) for (const t of tiers) jobs.push([`${id}-${ab}-${['', 'I', 'II', 'III'][t]}`, id, ab, t, opt('secs', 'auto')]);
}
const edge = await openEdge({ flags: ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio'] });
const errors = [], log = [];
try {
  const page = await (await edge.browser.newContext({ viewport: { width: W + 20, height: H + 20 }, deviceScaleFactor: DPR })).newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e)); page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push('console: ' + m.text()); });
  await page.goto(`http://localhost:${port}/${opt('path', '')}?seed=4`); // (--path docs/clips/abil24/basegame/: another copy of the game served under this one, for before films)
  await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 120000 });
  await page.evaluate(async ([W, H]) => {
    const { makePlayer } = await import('./js/preview.js');
    const c = document.createElement('canvas'); c.id = 'abil24cv';
    Object.assign(c.style, { position: 'fixed', left: '0', top: '0', width: W + 'px', height: H + 'px', zIndex: 99999, background: '#000' });
    document.body.appendChild(c);
    window.ABIL24 = makePlayer(c);
  }, [W, H]);
  for (const [name, id, move, tier, secs0] of jobs) {
    // (warm up: play it a moment and let the pictures load, so its first frames aren't shadows with no one drawn over them)
    await page.evaluate(([id, move, tier]) => { const p = ABIL24; p.play({ t: 'hero', id, move, tier }); p.stop(); p.advance(1.5, 1 / 30); }, [id, move, tier]);
    await page.waitForTimeout(500);
    await page.evaluate(() => ABIL24.advance(1 / 30, 1 / 30)); await page.waitForTimeout(200);
    // (a film's loop runs at least MIN s, a little longer than the Book's 3.6, so the fight after the ability is seen too)
    const info0 = await page.evaluate(([id, move, tier, MIN]) => { const p = ABIL24; const S = p.play({ t: 'hero', id, move, tier }); p.stop(); if (S && S.fit) { S.fit.min = Math.max(S.fit.min, MIN); S.fit.max = Math.max(S.fit.max, MIN); S.loop = S.fit.max; } return { loop: S ? (S.fit ? S.fit.max : S.loop) : 0 }; }, [id, move, tier, MIN]);
    const dir = fs.mkdtempSync(path.join(out, '.f-'));
    let n = 0, done = false, info = null; const maxSecs = secs0 === 'auto' ? Math.min(12, info0.loop + 0.2) : +secs0;
    // (frames read off in batches of 15 a call: one call a frame spent most of its time going to and fro)
    const total = Math.round(maxSecs * fps);
    while (n < total && !done) {
      const B = await page.evaluate(([k, first]) => { const p = ABIL24, S = p.stage, out = [];
        for (let j = 0; j < k; j++) { const t0 = S.t; p.advance(1 / 30, 1 / 30); if (S.t < t0 && !(first && j < 10)) { out.push({ wrapped: true }); break; }
          out.push({ url: document.getElementById('abil24cv').toDataURL('image/jpeg', 0.93), info: { scene: S.scene, castT: S.castT, casts: S.casts, brain: S.byBrain, forced: S.forced, loop: +S.loop.toFixed(2) } }); }
        return out; }, [Math.min(15, total - n), n === 0]);
      for (const r of B) {
        if (r.wrapped) { done = true; break; } // one loop: stop where it starts again
        info = r.info;
        fs.writeFileSync(path.join(dir, `f${String(n++).padStart(4, '0')}.jpg`), Buffer.from(r.url.split(',')[1], 'base64'));
      }
    }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(dir, 'f%04d.jpg'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', path.join(out, name + '.mp4')]);
    fs.rmSync(dir, { recursive: true, force: true });
    const line = 'film ' + name + ' ' + (n / fps).toFixed(1) + 's ' + JSON.stringify(info); console.log(line); log.push(line);
  }
} finally { await edge.close(); }
fs.appendFileSync(path.join(out, 'films.log'), log.join('\n') + '\n');
if (errors.length) { console.log('errors:'); for (const e of [...new Set(errors)].slice(0, 20)) console.log('  ' + e); }
