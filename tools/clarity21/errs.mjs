// Round 21 (lane clarity21): open a page headless and print its errors (a module that fails to load says nothing else).
//   node tools/clarity21/errs.mjs "<query>" [--port 8993]
import { openEdge } from '../edge.mjs';
const q = process.argv[2] || '', port = 8993;
const edge = await openEdge();
try {
  const page = await (await edge.browser.newContext({ viewport: { width: 360, height: 640 } })).newPage();
  page.on('pageerror', (e) => console.log('pageerror', String(e)));
  page.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  await page.goto(`http://localhost:${port}/?${q}`);
  try { await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 20000 }); console.log('ready'); } catch { console.log('NOT ready'); }
} finally { await edge.close(); }
