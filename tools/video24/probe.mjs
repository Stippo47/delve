// Round 24 (lane video24): print the video camera's aim and fit at a few moments (debugging).
//   node tools/video24/probe.mjs <scenario> --seed N [--w 640 --h 360] [--intro board] [--at 2,4,6] [--port 9041]
import { openEdge } from '../edge.mjs';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const scn = JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', args[0] + '.json'), 'utf8'));
const at = opt('at', '2,4,6').split(',').map(Number);
const edge = await openEdge();
try {
  const page = await (await edge.browser.newContext({ viewport: { width: +opt('w', 360), height: +opt('h', 640) } })).newPage();
  await page.goto(`http://localhost:${opt('port', 9041)}/?video=1${opt('q') ? '&' + opt('q') : ''}`);
  await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 30000, polling: 200 });
  await page.evaluate((i) => import('./js/video.js').then((V) => Object.assign(V.VIDEO, { intro: i })), opt('intro', 'board'));
  await page.evaluate(([scn, seed]) => { GAME.record(true); GAME.startShow(scn, seed); }, [scn, +opt('seed', 1000)]);
  for (let i = 0, k = 0; k < at.length; i++) {
    const r = await page.evaluate(async () => { GAME.recFrame(1 / 30); const { view } = await import('./js/render.js'); const R = GAME.run, C = R.show.c24 || {}; return { vt: R.show.vt, dbg: C.dbg, az: C.az, gz: C.gz, lz: C.lz, x: C.x, y: C.y, gx: C.gx, gy: C.gy, z: view.zoom, base: view.base, scale: view.scale, camX: view.camX, camY: view.camY, W: R.world.W, H: R.world.H, units: R.world.units.filter((u) => !u.dead).map((u) => [u.kind, Math.round(u.x), Math.round(u.y), Math.round(u.vr || u.r)]) }; });
    if (r.vt >= at[k]) { console.log(JSON.stringify(r)); k++; }
  }
} finally { await edge.close(); }
