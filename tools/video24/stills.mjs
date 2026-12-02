// Round 24 (lane video24): stills from a video-mode fight at chosen moments, and the camera's path frame by frame.
//   node tools/video24/stills.mjs <scenario> --seed N [--intro versus] [--w 360 --h 640] [--labels 0] [--q "vcam=old"]
//        [--at 0.3,1,1.7] (seconds of film) [--out docs/clips/video24/stills/x] [--trace out.json --secs 30] [--port 9041]
// --trace: steps the fight at 30 fps for --secs (no pictures unless --at is given too) and writes, per frame, the screen
// position of the room's centre and the scale (view.m), for tools/video24/jitter.mjs.
import { openEdge } from '../edge.mjs';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const id = args[0], seed = +opt('seed', 1000), W = +opt('w', 360), H = +opt('h', 640), port = +opt('port', 9041);
const scn = JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', id + '.json'), 'utf8')); scn.id = scn.id || id;
const at = (opt('at', '') || '').split(',').filter(Boolean).map(Number);
const out = path.resolve(opt('out', path.join(ROOT, 'docs/clips/video24/stills', id)));
const trace = opt('trace'), secs = +opt('secs', at.length ? Math.max(...at) + 0.05 : 30);
fs.mkdirSync(out, { recursive: true });
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +opt('dpr', 2) });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  const q = `video=1${opt('labels') ? '&labels=' + opt('labels') : ''}${opt('q') ? '&' + opt('q') : ''}`;
  await page.goto(`http://localhost:${port}/?${q}`);
  await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 30000, polling: 200 });
  await page.evaluate((o) => import('./js/video.js').then((V) => Object.assign(V.VIDEO, o)), { intro: opt('intro', 'drop'), rp: opt('replay', 'freeze'), slow: 0, replay: false, card: true });
  await page.evaluate(([scn, seed]) => { GAME.record(true); GAME.startShow(scn, seed); }, [scn, seed]);
  await page.waitForTimeout(800);
  const n = Math.round(secs * 30), want = new Set(at.map((t) => Math.round(t * 30))), rows = [];
  for (let i = 0; i < n; i++) {
    const r = await page.evaluate(async () => { GAME.recFrame(1 / 30); const { view } = await import('./js/render.js'); const R = GAME.run; return { m: view.m.slice(), z: view.zoom, ph: R.phase, endT: R.endT || 0 }; });
    rows.push(r);
    if (want.has(i)) await page.screenshot({ path: path.join(out, `${opt('tag', 's')}-${(i / 30).toFixed(2)}.png`) });
    if (r.ph !== 'fight' && r.endT > 3.4) break;
  }
  if (trace) fs.writeFileSync(trace, JSON.stringify(rows));
  console.log(`${rows.length} frames${trace ? ' -> ' + trace : ''}; ${errors.length ? 'page errors:\n' + errors.join('\n') : 'no page errors'}`);
} finally { await edge.close(); }
