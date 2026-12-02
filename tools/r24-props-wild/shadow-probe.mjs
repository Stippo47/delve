// Round 24, lane r24-props-wild: the one shadow rule (js/shadowfit.js, FIT 1.3) for these props: each art's body area
// as an equal circle (pixel count of its #sprite at its drawn scale), and the collider r whose round shadow
// (r x 1.45, render.js) is 1.3 times that body. Prints a table; gen.py's r values are set from it.
//   node tools/r24-props-wild/shadow-probe.mjs [--port 9077]
import { openEdge } from '../edge.mjs';
import fs from 'node:fs';
const port = +(process.argv.includes('--port') ? process.argv[process.argv.indexOf('--port') + 1] : 9077);
const P = JSON.parse(fs.readFileSync('tools/r24-props-wild/pieces.json', 'utf8'));
const edge = await openEdge({ flags: ['--headless=new', '--disable-gpu'] });
try {
  const page = await (await edge.browser.newContext()).newPage();
  await page.goto(`http://localhost:${port}/floors.html`).catch(() => {});
  const out = await page.evaluate(async (P) => {
    const res = {};
    for (const [n, p] of Object.entries(P)) {
      let t = await (await fetch(`art/r24/r24-props-wild/${n}.svg`)).text();
      t = t.replace(/<ellipse id="glow"[^>]*\/>/, '');
      const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(t);
      await img.decode();
      const N = 440, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
      g.drawImage(img, 0, 0, N, N);
      const d = g.getImageData(0, 0, N, N).data; let a = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) a++;
      const unit = 80 * p.cells / 220 * (p.sc / (1.2 * p.cells)); // room units per art unit
      const bodyR = Math.sqrt(a / Math.PI) * (220 / N) * unit;
      res[n] = { bodyR: +bodyR.toFixed(1), r: p.r, shadow: +(p.r * 1.45).toFixed(1), fitR: +(1.3 * bodyR / 1.45).toFixed(1) };
    }
    return res;
  }, P);
  console.table(out);
} finally { await edge.close(); }
