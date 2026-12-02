// e24-beasts: an in-arena still at game size. Nothing in the game changes: the browser is told to answer the request
// for a host kind's art file with one of this lane's files, so the game draws our picture at that kind's size.
//   node tools/e24-beasts/arena.mjs <out.png> --b wolf*2,troll --a paladin,archer --swap "wolf=art/r24/e24-beasts/x.svg,troll=..." [--arena wildwood] [--zoom 1.5] [--t 0.8] [--clip x,y,w,h]
import { openEdge } from '../edge.mjs';
import fs from 'node:fs'; import path from 'node:path';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const edge = await openEdge({ port: 9460 + Math.floor(Math.random() * 200) });
const parse = (s) => s.split(',').filter(Boolean).map((x) => { const [k, n] = x.split('*'); return { k, n: +n || 1, rank: 0 }; });
const swaps = Object.fromEntries((opt('swap', '')).split(',').filter(Boolean).map((s) => s.split('=')));
try {
  const page = await (await edge.browser.newContext({ viewport: { width: 414, height: 896 }, deviceScaleFactor: 3 })).newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  for (const [host, file] of Object.entries(swaps)) await page.route(`**/art/enemies/${host}.svg`, (r) => r.fulfill({ contentType: 'image/svg+xml', body: fs.readFileSync(path.resolve(file)) }));
  await page.goto(`http://localhost:9071/?seed=${opt('seed', 4)}`);
  await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 120000 });
  await page.evaluate(async ([a, b, z, arena]) => { GAME.save.cheat = true; GAME.startBattle({ arena, a, b, size: 's' }); (await import('./js/render.js')).setZoom(z); }, [parse(opt('a', 'paladin,archer')), parse(opt('b', 'wolf')), +opt('zoom', 1), opt('arena', 'wildwood')]);
  await page.waitForTimeout(+opt('t', 0.8) * 1000);
  await page.evaluate(() => GAME.pause && GAME.pause(true));
  await page.waitForTimeout(300);
  const c = opt('clip', '');
  const clip = c ? (([x, y, width, height]) => ({ x, y, width, height }))(c.split(',').map(Number)) : undefined;
  await page.screenshot({ path: path.resolve(args[0]), clip });
  console.log('wrote', args[0]);
} finally { await edge.close(); }
