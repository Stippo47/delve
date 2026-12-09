// Round 26, lane fix26: does round 26's parts.js line (a part named arm-r-weapon / arm-l-weapon follows its arm's pose)
// change any figure that exists? Every unit kind's art (js/units.js DEFS, the heroes among them, and their arts' variants)
// is painted by parts.js paintRig in three poses (rest, a struck blow, limp) with today's parts.js and with that line
// taken out (--before, served by a route), and the pixels compared. Also screenshots lab.html (the grid) both ways.
//   node tools/serve.mjs 9141, then node tools/fix26/rigcheck.mjs
import fs from 'node:fs'; import path from 'node:path';
import { openEdge } from '../edge.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../..');
const PORT = 9141, OUT = path.join(ROOT, 'docs/clips/fix26'); fs.mkdirSync(OUT, { recursive: true });
const edge = await openEdge({ flags: ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio'] });
async function run(before) {
  const ctx = await edge.browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  if (before) await ctx.route('**/js/parts.js', async (route) => {
    let t = fs.readFileSync(path.join(ROOT, 'js/parts.js'), 'utf8');
    const line = t.split('\n').find((l) => l.includes("else if (/^arm-[lr]-weapon$/.test(id))"));
    if (!line) throw new Error('patch point gone'); t = t.replace(line + '\n', '');
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: t });
  });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push('' + e));
  await page.goto(`http://127.0.0.1:${PORT}/lab.html?m=grid&rec=1`);
  await page.waitForFunction(() => window.LAB && LAB.ready, null, { timeout: 60000 });
  for (let i = 0; i < 6; i++) { await page.evaluate(() => LAB.frame(0)); await new Promise((r) => setTimeout(r, 150)); }
  await page.screenshot({ path: path.join(OUT, `lab-grid-${before ? 'before' : 'after'}.png`) });
  const res = await page.evaluate(async () => {
    const Pt = await import('./js/parts.js'), U = await import('./js/units.js');
    const urls = [...new Set(Object.values(U.DEFS).map((d) => d && d.art).filter((a) => typeof a === 'string' && a))];
    await Promise.all(urls.map((u) => Pt.loadArt(u)));
    const POSES = [{}, { 'arm-r': { r: 0.9, dx: 4, dy: -6 }, 'arm-l': { r: -0.7, dx: -3, dy: 5 } }, Pt.LIMP];
    const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d', { willReadFrequently: true });
    const out = {};
    for (const u of urls) {
      let set = null; for (let t = 0; t < 200 && !(set && set.ready); t++) { set = Pt.getRig(u, 140, 30); if (!(set && set.ready)) await new Promise((r) => setTimeout(r, 25)); }
      if (!set) { out[u] = 'no rig'; continue; }
      const ids = set.layers.map((l) => l.id).filter((id) => /^arm-[lr]-/.test(id) && !id.includes('~'));
      let h = 0;
      for (const pose of POSES) {
        const full = { ...pose }; for (const id of ids) if (!full[id] && !id.endsWith('-weapon')) full[id] = full[id.slice(0, 5)]; // as poseFor names the hero parts it knows
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 160, 160); g.setTransform(140 / 220, 0, 0, 140 / 220, 10, 10);
        Pt.paintRig(g, set, full, 'normal');
        const d = g.getImageData(0, 0, 160, 160).data; for (let i = 0; i < d.length; i += 7) h = (h * 31 + d[i]) >>> 0;
      }
      out[u] = h + (ids.length ? ' parts:' + ids.join(',') : '');
    }
    return out;
  });
  await ctx.close();
  return { res, errs };
}
try {
  const a = await run(false), b = await run(true);
  const keys = Object.keys(a.res); let diff = 0;
  for (const k of keys) if (a.res[k] !== b.res[k]) { diff++; console.log('DIFFERENT', k, a.res[k], b.res[k]); }
  const extra = keys.filter((k) => / parts:/.test(a.res[k])).map((k) => k + ' (' + a.res[k].split(' parts:')[1] + ')');
  console.log(`${keys.length} arts, three poses each: ${diff} differ`);
  console.log('arts with extra arm parts:', extra.join('; ') || 'none');
  if (a.errs.length || b.errs.length) console.log('page errors', a.errs, b.errs);
} finally { await edge.close(); }
