// Round 20 (lane tint20): my own checking sheets for the colour map (not for the designer). Per hero file: the art,
// its channels in flat false colours (hair yellow, skin green, main red, second blue, fixed grey), the same art with
// every channel turned hard, and its colours listed with their guess. 4 files a sheet.
//   node tools/tint20/check-boards.mjs [--only file-substring] -> docs/clips/tint20/check/sheet-NN.png
import { openEdge } from '../edge.mjs';
import fs from 'node:fs';
const args = process.argv.slice(2);
const compact = args.includes('--compact');
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : '';
const auto = JSON.parse(fs.readFileSync('tools/tint20/auto.json', 'utf8'));
const files = Object.keys(auto).filter((f) => !only || only.split(',').some((o) => f.includes(o)));
fs.mkdirSync('docs/clips/tint20/check', { recursive: true });
const edge = await openEdge();
const page = await (await edge.browser.newContext({ viewport: { width: 1900, height: 1000 } })).newPage();
await page.goto('http://localhost:8986/tools/tint20/blank.html');
const per = compact ? 16 : 3;
for (let s = 0; s * per < files.length; s++) {
  const group = files.slice(s * per, s * per + per);
  await page.evaluate(async ([group, auto, compact]) => {
    const T = await import('/js/tint.js?' + Date.now());
    const M = (await import('/js/tint-map.js?' + Date.now())).TINT_MAP;
    document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#8f8a86;font:11px monospace;width:1900px';
    const FALSE = { hair: '#F2D21C', skin: '#3FBF4F', pri: '#E0302A', sec: '#2E6BE6', fixed: '#9A9A9A' };
    for (const f of group) {
      const text = await (await fetch('/' + f)).text();
      const m = M[f] || {}, chOf = {};
      for (const c of T.CHANNELS) if (m[c]) for (const h of m[c].c) chOf[h] = c;
      const mask = text.replace(/(url\(|href=")?#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])/g, (q, ref, h) => { if (ref) return q; const x = '#' + (h.length === 3 ? [...h].map((c) => c + c).join('') : h).toUpperCase(); return x === '#2B2230' ? q : FALSE[chOf[x] || 'fixed']; });
      const hard = T.tintSvgText(text, f, { pri: { h: (T.hexLch(m.pri ? m.pri.a : '#888888')[2] + 150) % 360, c: 0.14 }, sec: { h: (T.hexLch(m.sec ? m.sec.a : '#888888')[2] + 120) % 360, c: 0.14 }, hair: 'pink', skin: 'moss' });
      const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:6px;align-items:flex-start;padding:4px;border-bottom:2px solid #555';
      const pic = (t) => { const i = new Image(); i.width = i.height = 210; i.src = URL.createObjectURL(new Blob([t], { type: 'image/svg+xml' })); return i; };
      const info = document.createElement('div'); info.style.cssText = 'display:flex;flex-wrap:wrap;gap:3px;width:1300px';
      info.innerHTML = `<div style="width:1300px"><b>${f.replace('art/heroes/', '')}</b> ` + Object.entries(m).map(([c, v]) => `${c}:${v.a}`).join(' ') + '</div>';
      for (const c of auto[f].colours) { if (c.area < 0.005 || c.hex === '#2B2230' || chOf[c.hex] === 'skin') continue;
        const re = new RegExp('#' + c.hex.slice(1) + '(?![0-9a-zA-Z_-])', 'gi');
        const t2 = text.replace(re, '#FF00FF');
        const d = document.createElement('div'); d.style.cssText = 'width:90px;text-align:center;font-size:10px;line-height:11px';
        const i = pic(t2); i.width = i.height = 90; d.append(i);
        d.insertAdjacentHTML('beforeend', `<br><span style="background:${c.hex};color:${c.L > 0.6 ? '#000' : '#fff'}">${c.hex.slice(1)}</span> <span style="background:${FALSE[chOf[c.hex] || 'fixed']}">${(chOf[c.hex] || 'fix').slice(0, 4)}</span><br>${(c.area * 100).toFixed(1)}`);
        info.append(d); }
      if (compact) { row.style.cssText = 'display:inline-flex;flex-wrap:wrap;width:470px;gap:2px;padding:2px;border:1px solid #555;vertical-align:top'; const P = [pic(text), pic(mask), pic(hard)]; for (const i of P) { i.width = i.height = 150; } row.append(...P, Object.assign(document.createElement('div'), { textContent: f.replace('art/heroes/', ''), style: 'width:460px' })); document.body.append(row); continue; }
      row.append(pic(text), pic(mask), pic(hard), info); document.body.append(row);
    }
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
  }, [group, Object.fromEntries(group.map((f) => [f, auto[f]])), compact]);
  const h = await page.evaluate(() => document.body.scrollHeight);
  await page.setViewportSize({ width: 1900, height: h });
  await page.screenshot({ path: `docs/clips/tint20/check/${compact ? 'c' : 'sheet'}-${String(s).padStart(2, '0')}.png` });
}
await edge.close();
console.log('sheets:', Math.ceil(files.length / per));
