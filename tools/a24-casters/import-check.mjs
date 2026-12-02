// lane a24-casters: js/gear-casters.js must import cleanly in headless Edge (the game's browser), and every pool item and
// a held figure must build there with no error.   node tools/serve.mjs 9057 & node tools/a24-casters/import-check.mjs 9057
import { openEdge } from '../edge.mjs';
const port = process.argv[2] || 9057;
const edge = await openEdge();
try {
  const p = await (await edge.browser.newContext()).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${port}/lab.html`).catch(() => {});
  const r = await p.evaluate(async () => {
    const m = await import('/js/gear-casters.js');
    let n = 0; for (const it of m.POOL) { m.casterSvg(it.spec); m.dressFolk({}, it.spec); n++; }
    const doc = new DOMParser().parseFromString(m.dressFolk({ body: 'fat' }, { family: 'staff', form: 'skull', school: 'dark', grade: 4, decor: ['feathers'] }), 'image/svg+xml');
    return { n, parseError: !!doc.querySelector('parsererror'), parts: [...doc.querySelectorAll('#sprite > g')].map((g) => g.id) };
  });
  console.log(JSON.stringify(r), errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors');
} finally { await edge.close(); }
