// Round 22 (lane fixes22): full-resolution stills of art units, one PNG each, drawn by the game's own parts renderer
// (parts.js getRig/drawRig, the rest pose, the game's outline) on a plain floor-grey square, facing up the screen.
//   node tools/fixes22/stills.mjs <outDir> [--kinds paladin,archer | --heroes] [--port 9001] [--px 900] [--suffix -before]
// Needs `node tools/serve.mjs <port>`. Nothing here is read by the game.
import { openEdge, sweepProfile } from '../edge.mjs';
import fs from 'node:fs';
import path from 'node:path';
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const out = path.resolve(args[0]); fs.mkdirSync(out, { recursive: true });
const port = +opt('port', 9001), px = +opt('px', 900), suffix = opt('suffix', '');
const edge = await openEdge();
try {
  const page = await (await edge.browser.newContext({ viewport: { width: 400, height: 400 } })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(`http://localhost:${port}/lab.html?m=grid&kinds=rat`);
  await page.waitForTimeout(1500);
  const kinds = await page.evaluate(async ([want, heroes]) => {
    const { HEROES } = await import('./js/heroes.js'); const { DEFS } = await import('./js/units.js');
    return heroes ? Object.keys(HEROES).filter((k) => DEFS[k] && DEFS[k].art) : want;
  }, [(opt('kinds', '') || '').split(',').filter(Boolean), args.includes('--heroes')]);
  for (const k of kinds) {
    const url = await page.evaluate(async ([k, px]) => {
      const P = await import('./js/parts.js'); const { DEFS } = await import('./js/units.js');
      const art = DEFS[k] && DEFS[k].art; if (!art) return null;
      let set = null; for (let i = 0; i < 100 && !(set = P.getRig(art, px * 0.62, 220)); i++) await new Promise((r) => setTimeout(r, 50));
      if (!set) return null;
      const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d');
      g.fillStyle = '#B9B4A8'; g.fillRect(0, 0, px, px);
      g.translate(px / 2, px / 2); g.rotate(-Math.PI / 2); const s = px * 0.62 / 220; g.scale(s, s); g.translate(-100, -100);
      P.drawRig(g, set, {}, {});
      return c.toDataURL('image/png');
    }, [k, px]);
    if (!url) { console.log('no art for', k); continue; }
    fs.writeFileSync(path.join(out, `${k}${suffix}.png`), Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log(`${kinds.length} stills -> ${out}${errs.length ? '\n' + errs.join('\n') : ''}`);
} finally { await edge.close(); }
