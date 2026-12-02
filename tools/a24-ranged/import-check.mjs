// lane a24-ranged: import js/gear-ranged.js in headless Edge from the served worktree and build every family; print errors.
//   node tools/serve.mjs 9056 (in another shell), then node tools/a24-ranged/import-check.mjs [port]
import { openEdge } from '../edge.mjs';
const port = process.argv[2] || 9056;
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext(); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${port}/index.html`).catch((e) => errs.push('goto ' + e));
  const r = await p.evaluate(async () => {
    const m = await import('/js/gear-ranged.js'); let n = 0, bytes = 0;
    for (const fam of Object.keys(m.FAMILIES)) for (const g of m.FAMILIES[fam].grades) for (const school of [null, 'fire']) {
      const svg = m.rangedOnFolk({ family: fam, grade: g, school }); const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
      if (doc.querySelector('parsererror')) throw new Error('bad svg ' + fam + g); n++; bytes += svg.length; }
    return { n, bytes, key: m.rangedKey(m.parseRangedKey('recurve.fine.yew.frayed.wrap+beads.storm.arrow~bodkin~long~~')) };
  }).catch((e) => ({ error: String(e) }));
  console.log(JSON.stringify(r), errs.length ? 'ERRORS ' + errs.join(' | ') : 'no page errors');
} finally { await edge.close(); }
