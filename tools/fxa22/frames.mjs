// Round 22 (lane fxa22): stills of a staged fight at given frames, from a served copy of the game, for checking that
// ?fxa changes nothing when off (compare two runs' PNGs byte for byte) and for looking at the faded levels side by side.
//   node tools/fxa22/frames.mjs <scenario> --seed N --port P --q "fxa=0.5" --at 300,600,900 --out <dir> [--tag name]
import { openEdge, sweepProfile } from '../edge.mjs';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const scn = JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', args[0] + '.json'), 'utf8')); scn.id = scn.id || args[0];
const port = +opt('port', 9005), seed = +opt('seed', 7000), at = opt('at', '300').split(',').map(Number), out = path.resolve(opt('out', 'docs/clips/fxa22/stills')), tag = opt('tag', 'x');
const clip = opt('clip'); // x,y,w,h in css px: a close crop
fs.mkdirSync(out, { recursive: true });
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`http://localhost:${port}/?video=1${opt('q') ? '&' + opt('q') : ''}`);
  await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 30000, polling: 200 });
  await page.evaluate(([scn, seed]) => { GAME.record(true); GAME.startShow(scn, seed); }, [scn, seed]);
  await page.waitForTimeout(800);
  let f = 0;
  for (const a of at) {
    while (f < a) { await page.evaluate(() => GAME.recFrame(1 / 30)); f++; }
    const o = { path: path.join(out, `${tag}-${String(a).padStart(4, '0')}.png`), type: 'png' };
    if (clip) { const [x, y, w, h] = clip.split(',').map(Number); o.clip = { x, y, width: w, height: h }; }
    await page.screenshot(o);
  }
  if (errors.length) console.log('page errors:', errors.slice(0, 5));
  console.log('ok', at.length, 'stills');
} finally { await edge.close().catch(() => {}); sweepProfile(edge.prof); }
