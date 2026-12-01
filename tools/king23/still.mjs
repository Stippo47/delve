// Lane king23: stills of the Bone King alone at full size (tools/king23/still.html), one picture each.
//   node tools/king23/still.mjs <out.png> [query, e.g. 'kinghead=a&z=3'] [--port 9022]
import { openEdge, sweepProfile } from '../edge.mjs';
const [out, q = ''] = process.argv.slice(2), pi = process.argv.indexOf('--port'), port = pi > 0 ? +process.argv[pi + 1] : 9022;
const edge = await openEdge({});
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 900, height: 760 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(`http://localhost:${port}/tools/king23/still.html?${q}`);
  await page.waitForFunction(() => window.READY, null, { timeout: 20000 }).catch(() => errs.push('not ready'));
  await page.locator('#c').screenshot({ path: out });
  console.log(errs.length ? errs.join('\n') : 'ok', out);
} finally { await edge.close(); }
