import { openEdge, sweepProfile } from '../edge.mjs';
const edge = await openEdge();
try {
  const page = await (await edge.browser.newContext()).newPage();
  page.on('pageerror', (e) => console.log('ERR', String(e)));
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await page.goto(`http://localhost:${process.argv[2] || 9013}/?video=1${process.argv[3] ? '&' + process.argv[3] : ''}`);
  page.on("requestfailed", (r) => console.log("FAIL", r.url())); page.on("response", (r) => { if (r.status() >= 400) console.log("HTTP", r.status(), r.url()); }); await page.waitForTimeout(15000);
  console.log("ready", await page.evaluate(() => [typeof window.GAME, window.GAME && GAME.ready, document.title, location.href, document.body.innerText.slice(0,200)]));
} finally { await edge.close().catch(() => {}); sweepProfile(edge.prof); }
