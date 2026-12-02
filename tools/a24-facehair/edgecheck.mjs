// lane a24-facehair: js/folk.js must import cleanly in headless Edge (served: node tools/serve.mjs 9061).
import { openEdge } from '../edge.mjs';
const edge = await openEdge();
try {
  const p = await (await edge.browser.newContext()).newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); p.on('response', (r) => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await p.goto('http://127.0.0.1:9061/js/folk.js');
  const r = await p.evaluate(async () => { const F = await import('/js/folk.js'); let n = 0; for (const h of Object.keys(F.HAIRS)) for (const b of Object.keys(F.BEARDS)) { F.folkSvg({ hair: h, beard: b, tache: 'walrus', grey: 'salt' }); n++; } return n; });
  console.log('drew', r, 'in Edge; errors:', errs.length ? errs : 'none');
} finally { await edge.close(); }
