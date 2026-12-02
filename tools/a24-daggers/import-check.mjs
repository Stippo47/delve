// lane a24-daggers: the module imports cleanly in headless Edge and draws every family (serve the worktree first:
// node tools/serve.mjs 9052).   node tools/a24-daggers/import-check.mjs [port]
import { openEdge } from '../edge.mjs';
const port = process.argv[2] || 9052;
const edge = await openEdge();
try {
  const p = await (await edge.browser.newContext()).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://127.0.0.1:${port}/lab.html`).catch(() => {});
  const r = await p.evaluate(async () => {
    const m = await import('/js/gear-daggers.js');
    let n = 0; for (const [fam, F] of Object.entries(m.DAGGER_FAMILIES)) for (const g of Object.keys(F.grades)) { const s = m.heldFolk({}, { family: fam, grade: +g, touch: 'fire' }, 'same'); const d = new DOMParser().parseFromString(s, 'image/svg+xml'); if (d.querySelector('parsererror')) throw new Error('bad svg ' + fam + g); n++; }
    return n;
  });
  console.log('drawn', r, 'errors', errs.filter((e) => /gear-daggers/.test(e)).length ? errs : 'none from the module');
} finally { await edge.close(); }
