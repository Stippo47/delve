// lane a24-polearms: import js/gear-polearms.js in headless Edge (served on the lane's port) and report errors
import { openEdge } from '../edge.mjs';
const port = process.argv[2] || 9055;
const edge = await openEdge();
try {
  const p = await (await edge.browser.newContext()).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://127.0.0.1:${port}/index.html`).catch((e) => errs.push(String(e)));
  const r = await p.evaluate(async () => { const m = await import('/js/gear-polearms.js'); const f = await import('/js/folk.js'); return [Object.keys(m.FAMILIES).length, m.heldSvg(f.folkSvg({}), { family: 'halberd', school: 'storm' }).length]; });
  console.log('families', r[0], 'svg chars', r[1], 'errors', errs.filter((e) => /gear-polearms/.test(e)).length ? errs : 'none from the module');
} finally { await edge.close(); }
