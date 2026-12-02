// lane a24-blunt: import js/gear-blunt.js in headless Edge (served), build every catalogue item in DOM, report errors.
//   node tools/serve.mjs 9054 &  then  node tools/a24-blunt/edgecheck.mjs 9054
import { openEdge } from '../edge.mjs';
const port = process.argv[2] || 9054, edge = await openEdge();
try {
  const page = await (await edge.browser.newContext()).newPage(), errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(`http://localhost:${port}/lab.html`).catch(() => {});
  const r = await page.evaluate(async () => {
    const g = await import('/js/gear-blunt.js'), folk = await import('/js/folk.js');
    let n = 0, bad = [];
    for (const it of g.bluntCatalogue()) for (const touch of ['none', 'fire']) for (const condition of ['sound', 'bent', 'dented']) {
      const spec = { family: it.family, grade: it.grade, touch, condition, decor: ['studs', 'wrap'] };
      const svg = g.bluntHeld(folk.folkSvg({}), spec), doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
      if (doc.querySelector('parsererror') || !doc.querySelector('#arm-r') || !doc.querySelector('#body')) bad.push(g.bluntKey(spec)); n++;
    }
    return { n, bad };
  });
  console.log(JSON.stringify(r), 'errors:', errs.length ? errs : 'none');
} finally { await edge.close(); }
