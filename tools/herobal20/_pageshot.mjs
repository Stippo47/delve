// Round 20b, lane herobal20: a still of the tourney20 page's Strength tab (needs node tools/serve.mjs 8988)
import { openEdge, sweepProfile } from '../edge.mjs';
const edge = await openEdge();
const ctx = await edge.browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
await page.goto('http://localhost:8988/docs/tourney20/index.html');
await page.evaluate(() => { const b = [...document.querySelectorAll('nav button')].find((x) => x.dataset.id === 'strength'); b.click(); });
await page.waitForTimeout(500);
await page.screenshot({ path: process.argv[2] });
console.log('errors:', errs.length ? errs : 'none', 'rows:', await page.evaluate(() => document.querySelectorAll('main tbody tr').length));
await edge.browser.close(); sweepProfile(edge.prof);
