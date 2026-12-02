// lane a24-hats: load js/gear-hats.js as a module in headless Edge (served from the worktree) and build every item
import { openEdge } from '../edge.mjs';
const port = process.argv[2] || 9059;
const edge = await openEdge();
try {
  const p = await (await edge.browser.newContext()).newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://127.0.0.1:${port}/docs/clips/a24-hats/look/import.html`); await p.waitForTimeout(2500);
  console.log('title:', await p.title(), 'errors:', errs.length ? errs : 'none');
} finally { await edge.close(); }
