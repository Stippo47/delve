// my own: one hero file with each named colour highlighted in magenta, one 240px panel each (docs/clips/tint20/check/zc.png)
//   node tools/tint20/zoomc.mjs art/heroes/bard.svg A95630 6B3F21 ...
import { openEdge } from '../edge.mjs';
const [file, ...hexes] = process.argv.slice(2);
const edge = await openEdge();
const page = await (await edge.browser.newContext({ viewport: { width: 250 * Math.min(7, hexes.length + 1), height: 270 * Math.ceil((hexes.length + 1) / 7) } })).newPage();
await page.goto('http://localhost:8986/tools/tint20/blank.html');
await page.evaluate(async ([file, hexes]) => { document.body.style.cssText = 'margin:0;background:#8f8a86;display:flex;flex-wrap:wrap;font:13px monospace';
  const text = await (await fetch('/' + file)).text();
  for (const h of ['', ...hexes]) { const t = h ? text.replace(new RegExp('#' + h + '(?![0-9a-zA-Z_-])', 'gi'), '#FF00FF') : text;
    const d = document.createElement('div'); d.style.cssText = 'width:250px;height:270px;text-align:center';
    const i = new Image(); i.width = i.height = 240; i.src = URL.createObjectURL(new Blob([t], { type: 'image/svg+xml' })); d.append(i); d.append(h || 'orig'); document.body.append(d); await i.decode(); } }, [file, hexes]);
await page.screenshot({ path: 'docs/clips/tint20/check/zc.png' });
await edge.close();
