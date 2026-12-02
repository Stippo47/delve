// lane a24-body: does js/gear-body.js import cleanly in a browser, and build every item without an error?
import { openEdge } from '../edge.mjs';
const port = process.argv[2] || 9062;
const edge = await openEdge();
try { const ctx = await edge.browser.newContext(); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://127.0.0.1:${port}/index.html`).catch(() => {});
  const r = await p.evaluate(async () => { const m = await import('/js/gear-body.js'); let n = 0, bytes = 0; for (const [id, it] of Object.entries(m.BODY_ITEMS)) for (const body of ['average', 'fat', 'brute', 'young']) for (const cond of ['new', 'torn', 'burnt', 'rusted']) { const s = m.dressedSvg({ body }, { ...it.spec, cond, deco: ['trim', 'emblem'] }); n++; bytes += s.length; if (!s.includes('id="arm-r"')) throw new Error('no arm-r ' + id); } return { n, kb: Math.round(bytes / n / 1024) }; });
  console.log('built', r.n, 'figures, about', r.kb, 'KB each; errors:', errs.filter((e) => !/favicon|404/.test(e)));
} finally { await edge.close(); }
