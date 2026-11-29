// my own: a few hero files drawn big, side by side (docs/clips/tint20/check/zoom.png)
import { openEdge } from '../edge.mjs';
const files = process.argv.slice(2);
const edge = await openEdge();
const page = await (await edge.browser.newContext({ viewport: { width: 400 * files.length, height: 400 } })).newPage();
await page.goto('http://localhost:8986/tools/tint20/blank.html');
await page.evaluate(async (files) => { document.body.style.cssText = 'margin:0;background:#8f8a86;display:flex'; for (const f of files) { const i = new Image(); i.width = i.height = 400; i.src = '/' + f; document.body.append(i); await i.decode(); } }, files);
await page.screenshot({ path: 'docs/clips/tint20/check/zoom.png' });
await edge.close();
