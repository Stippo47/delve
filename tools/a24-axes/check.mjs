// lane a24-axes: js/gear-axes.js must import cleanly in headless Edge and draw every family x grade x school, and
// every condition and decoration, with no error. Serve the worktree first: node tools/serve.mjs 9053
//   node tools/a24-axes/check.mjs [port=9053]
import { openEdge } from '../edge.mjs';
const port = +(process.argv[2] || 9053);
const edge = await openEdge();
try {
  const ctx = await edge.browser.newContext(); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); p.on('response', (r) => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await p.goto(`http://127.0.0.1:${port}/floors.html`).catch(() => {});
  const res = await p.evaluate(async () => {
    const m = await import('/js/gear-axes.js'), F = await import('/js/folk.js');
    let n = 0, bad = [];
    const fig = F.folkSvg(F.BASE);
    for (const family in m.AXE_FAMILIES) for (const grade in m.AXE_GRADES) for (const school in m.AXE_SCHOOLS) for (const material of ['steel', 'flint']) {
      const spec = { family, grade, school, material, condition: n % 5 === 0 ? ['chipped', 'rusted'] : n % 7 === 0 ? ['broken'] : [], decor: n % 3 === 0 ? ['runed', 'wrapped'] : n % 4 === 0 ? ['spiked', 'feathers'] : [] };
      try {
        const a = m.axeSvg(spec), w = m.wieldAxe(fig, spec);
        const d1 = new DOMParser().parseFromString(a, 'image/svg+xml'), d2 = new DOMParser().parseFromString(w, 'image/svg+xml');
        if (d1.querySelector('parsererror') || d2.querySelector('parsererror') || !d2.getElementById('arm-r-axe') || /NaN|undefined/.test(a + w)) bad.push(JSON.stringify(spec));
      } catch (e) { bad.push(JSON.stringify(spec) + ' ' + e.message); }
      n++;
    }
    return { n, bad: bad.slice(0, 10), nbad: bad.length };
  });
  console.log('drawn', res.n, 'specs; bad', res.nbad, res.bad.join('\n'));
  console.log('page errors:', errs.length ? errs.join('\n') : 'none');
} finally { await edge.close(); }
