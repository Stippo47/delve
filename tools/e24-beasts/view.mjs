// e24-beasts: a row of art files drawn large with the outline, to a PNG (my own looking, and the large pictures).
//   node tools/e24-beasts/view.mjs <out.png> <file[@k],file...> [--s 440] [--w 1400] [--bg 6f7a5c] [--nolabel]
import { openEdge } from '../edge.mjs';
import path from 'node:path';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const edge = await openEdge({ port: 9680 + Math.floor(Math.random() * 200) });
try {
  const jobs = args[0] === '--batch' ? JSON.parse(args[1]) : [{ out: args[0], f: args[1], s: opt('s', 440), w: opt('w', 1400), bg: opt('bg', ''), nolabel: args.includes('--nolabel') }];
  const ctx = await edge.browser.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  for (const j of jobs) {
    await page.setViewportSize({ width: +(j.w || 1400), height: 600 });
    await page.goto(`http://localhost:9071/tools/e24-beasts/view.html?f=${encodeURIComponent(j.f)}&s=${j.s || 440}${j.bg ? '&bg=' + j.bg : ''}${j.nolabel ? '&nolabel=1' : ''}`);
    await page.waitForFunction(() => document.title === 'ready', null, { timeout: 20000 });
    await page.waitForTimeout(150);
    await (await page.$('#row')).screenshot({ path: path.resolve(j.out) });
    console.log('wrote', j.out);
  }
} finally { await edge.close(); }
