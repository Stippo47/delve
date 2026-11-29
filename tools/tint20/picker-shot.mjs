// Round 20 (lane tint20): the Colours page on a phone-sized screen (390 x 844, 3x), one still per hero asked for.
//   node tools/tint20/picker-shot.mjs [--port 8986] [--hero pyromancer] [--tint '{"pri":{"h":145,"c":0.15}}'] [--out x.png] [--scroll 0]
import { openEdge } from '../edge.mjs';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const port = +opt('port', 8986), hero = opt('hero', 'pyromancer'), out = opt('out', `docs/clips/tint20/picker-${hero}.png`);
const edge = await openEdge();
const page = await (await edge.browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 })).newPage();
const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
await page.goto(`http://localhost:${port}/?seed=3`);
await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 60000 });
await page.evaluate(async ([hero, tint]) => {
  const s = GAME.save; s.heroes[hero].owned = true; if (tint) s.heroes[hero].tint = JSON.parse(tint);
  const U = await import('./js/unit.js'); U.openUnit({ save: s, kind: 'hero', id: hero, page: 'colours' });
}, [hero, opt('tint', '')]);
await page.waitForTimeout(1500);
if (+opt('scroll', 0)) await page.evaluate((y) => { const s = document.querySelector('#unit .tc'); if (s) s.scrollTop = y; }, +opt('scroll', 0));
await page.waitForTimeout(400);
await page.screenshot({ path: out });
console.log(errs.length ? errs.join('\n') : 'no page errors', '->', out);
await edge.close();
