// Round 22 (lane calm22): what drawing a frame costs, with and without ?calm=. Steps the fight to a stretch (the sim
// alone, not drawn), then draws each frame of it several times over, timed (the drawing only: the world doesn't move
// while it is drawn again), at the phone's size (360 x 640, 3x). Prints the mean and the slowest frames' mean, in ms.
//   node tools/calm22/cost.mjs tanks-vs-casters --seed 7005 --port 9006 --from 930 --frames 300 [--q calm=2]
import { openEdge, sweepProfile } from '../edge.mjs';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const scn = JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', args[0] + '.json'), 'utf8')); scn.id = scn.id || args[0];
const port = +opt('port', 9006), seed = +opt('seed', 7005), from = +opt('from', 930), N = +opt('frames', 300), reps = +opt('reps', 4);
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 });
  const page = await ctx.newPage();
  await page.goto(`http://localhost:${port}/?video=1${opt('q') ? '&' + opt('q') : ''}`);
  await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 30000, polling: 200 });
  await page.evaluate(([scn, sd]) => { GAME.record(true); GAME.startShow(scn, sd); }, [scn, seed]);
  await page.waitForTimeout(500);
  const r = await page.evaluate(async ([from, N, reps]) => {
    const R = await import('./js/render.js'), cv = document.querySelector('canvas'), g = cv.getContext('2d');
    for (let i = 0; i < from; i++) GAME.recFrame(1 / 30);
    const t = [];
    for (let i = 0; i < N; i++) {
      GAME.recFrame(1 / 30);
      const w = GAME.run.world, t0 = performance.now();
      for (let k = 0; k < reps; k++) R.draw(g, w);
      g.getImageData(0, 0, 1, 1); // wait for the drawing to finish
      t.push((performance.now() - t0) / reps);
    }
    t.sort((a, b) => a - b);
    const mean = t.reduce((a, b) => a + b, 0) / t.length, top = t.slice(-Math.ceil(t.length / 10));
    return { mean: +mean.toFixed(2), slow10: +(top.reduce((a, b) => a + b, 0) / top.length).toFixed(2) };
  }, [from, N, reps]);
  console.log(opt('q') || 'off', JSON.stringify(r));
} finally { await edge.close().catch(() => {}); sweepProfile(edge.prof); }
