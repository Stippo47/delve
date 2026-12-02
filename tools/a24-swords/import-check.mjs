// lane a24-swords: import js/gear-swords.js in headless Edge (served worktree) and build every pool sword: no errors
import { openEdge } from '../edge.mjs';
const port = process.argv[2] || 9051;
const edge = await openEdge();
try {
  const p = await (await edge.browser.newContext()).newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://127.0.0.1:${port}/index.html`).catch(() => {});
  const r = await p.evaluate(async () => { const m = await import('/js/gear-swords.js'), fk = await import('/js/folk.js'), pool = (await import('/tools/a24-swords/pool.mjs')).POOL; let n = 0; for (const it of pool) { m.swordSvg(it.spec); m.heldSvg(fk.folkSvg({}), 'average', it.spec); n++; } const R = fk.dice(7); for (let i = 0; i < 200; i++) { const s = m.randomSword(R); m.heldSvg(fk.folkSvg(fk.randomFolk(R)), 'average', s); n++; } return n; });
  console.log('built', r, 'swords in Edge; errors:', errs.filter((e) => /gear-swords|pool/.test(e)).length ? errs : 'none from the module');
} finally { await edge.close(); }
