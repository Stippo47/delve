// Round 23 (lane fixes23): how big each art unit's body is against its shadow. For every unit drawn from art (rest
// pose), the body's area as an equal circle (rEq, world units at its own size) and its shadow's radius (render.js
// shadowSize: vr * 1.75), and their ratio. Prints the table sorted by ratio. node tools/fixes23/shadow-probe.mjs [--port 9011]
import { openEdge } from '../edge.mjs';
const pi = process.argv.indexOf('--port'), port = pi > 0 ? +process.argv[pi + 1] : 9011;
const edge = await openEdge();
try {
  const page = await (await edge.browser.newContext({ viewport: { width: 400, height: 400 } })).newPage();
  await page.goto(`http://localhost:${port}/lab.html?m=grid&kinds=rat&rec=1`); await page.waitForTimeout(1500);
  const rows = await page.evaluate(async () => {
    const P = await import('./js/parts.js'); const { DEFS } = await import('./js/units.js'); const { headR } = await import('./js/sprites.js');
    const out = [];
    for (const k of Object.keys(DEFS)) { const d = DEFS[k]; if (!d.art || !d.vr) continue;
      let set = null; for (let i = 0; i < 60 && !(set = P.getRig(d.art, 220, 220)); i++) await new Promise((r) => setTimeout(r, 40)); if (!set) continue;
      const c = document.createElement('canvas'); c.width = c.height = 300; const g = c.getContext('2d'); g.translate(150, 150); g.translate(-100, -100); P.drawRig(g, set, {}, {});
      const a = g.getImageData(0, 0, 300, 300).data; let n = 0; for (let i = 3; i < a.length; i += 4) if (a[i] > 128) n++;
      const hr = d.headR || headR(k), rEq = Math.sqrt(n / Math.PI) * d.vr / hr; // rig units -> world (sizeU/220 = vr/headR)
      out.push({ k, vr: d.vr, hr, rEq: +rEq.toFixed(1), sh: +(d.vr * 1.75).toFixed(1), ratio: +(d.vr * 1.75 / rEq).toFixed(2) });
    }
    return out;
  });
  rows.sort((a, b) => a.ratio - b.ratio);
  for (const r of rows) console.log(`${r.k.padEnd(18)} vr ${String(r.vr).padStart(3)} headR ${String(r.hr).padStart(3)}  body ${String(r.rEq).padStart(5)}  shadow ${String(r.sh).padStart(5)}  ratio ${r.ratio}`);
  const rs = rows.map((r) => r.ratio).sort((a, b) => a - b); console.log('median ratio', rs[rs.length >> 1], 'n', rs.length);
} finally { await edge.close(); }
