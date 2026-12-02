// lane a24-shields: js/gear-shields.js imports cleanly in headless Edge (served on port 9058) and draws every item.
import { openEdge } from '../edge.mjs';
const edge = await openEdge();
try {
  const p = await (await edge.browser.newContext()).newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:9058/index.html');
  const n = await p.evaluate(async () => { const m = await import('/js/gear-shields.js'); let n = 0; for (const [f, F] of Object.entries(m.FAMILIES)) for (let g = 0; g < F.grades.length; g++) for (const c of Object.keys(m.CONDITIONS)) { m.shieldSvg({ family: f, grade: g, condition: c, school: 'frost' }); n++; } return n; });
  console.log('drawn', n, 'errors', errs.filter((e) => /gear-shields/.test(e)));
} finally { await edge.close(); }
