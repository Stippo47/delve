// Round 23 (lane fixes23): open the game page headless and print its errors. node tools/fixes23/page-errors.mjs [query]
import { openEdge } from '../edge.mjs';
const edge = await openEdge();
try {
  const p = await (await edge.browser.newContext()).newPage(); const errs = [];
  p.on('response', (r) => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); }); p.on('pageerror', (e) => errs.push(String(e.stack || e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:9011/?${process.argv[2] || 'video=1'}`); await p.waitForTimeout(8000);
  console.log('ready', await p.evaluate(() => !!(window.GAME && GAME.ready))); console.log(errs.join('\n') || 'no errors');
} finally { await edge.close(); }
