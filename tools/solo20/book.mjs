// Round 20, lane solo20: stills of the Book's move page with the solo line (a hero's preview page, one ability).
//   node tools/solo20/book.mjs <outDir> [--port 8990] hero:move hero:move ...
import { openEdge } from '../edge.mjs';
import fs from 'node:fs'; import path from 'node:path';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const out = path.resolve(args[0]); fs.mkdirSync(out, { recursive: true });
const port = +opt('port', 8990), list = args.slice(1).filter((a) => a.includes(':') && !a.startsWith('--'));
const edge = await openEdge(); const errors = [];
try {
  const page = await (await edge.browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })).newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`http://localhost:${port}/?seed=1`); await page.waitForFunction(() => window.GAME && GAME.state === 'camp' && GAME.ready, null, { timeout: 30000 });
  await page.evaluate(() => { GAME.save.cheat = true; GAME.cheat({}); });
  for (const x of list) { const [id, move] = x.split(':');
    await page.evaluate(([id, move]) => { CAMP.setMode('ground'); CAMP.setMode('hero', { id, page: 'preview' }); UNIT.set({ move, tier: 3 }); }, [id, move]);
    await page.waitForTimeout(1600); await page.screenshot({ path: path.join(out, `book-${id}-${move}.png`) }); console.log('shot', id, move); }
} finally { await edge.close(); }
if (errors.length) console.log('page errors:\n' + errors.join('\n'));
