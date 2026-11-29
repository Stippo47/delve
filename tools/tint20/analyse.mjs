// Round 20 (lane tint20): step 1 of the colour map. For every hero art file, every colour it uses, with
//   area: how much of the drawn figure it covers (the file drawn with that colour swapped for magenta, pixels changed)
//   cx, cy: where (the middle of those pixels, SVG units of the 220 box), parts: which #sprite parts use it
//   group: colours painted on one shape together (a shape's fill gradient and its side shade) share a group
// then a first guess at its channel (hair / skin / pri / sec / fixed). Writes tools/tint20/auto.json.
//   node tools/tint20/analyse.mjs [--port 8986]
// build-map.mjs then folds in overrides.json (the hand check) and writes js/tint-map.js.
import { openEdge } from '../edge.mjs';
import fs from 'node:fs';
import { HEROES } from '../../js/heroes.js';
import { DEFS } from '../../js/units.js';
import { hexLch } from '../../js/tint.js';

const args = process.argv.slice(2);
const port = +(args[args.indexOf('--port') + 1] || 8986);
const files = new Set();
for (const h of Object.values(HEROES)) { files.add(h.art); if (h.portrait) files.add(h.portrait); for (const f of h.forms || []) files.add(f); if (h.form && h.form.art) files.add(h.form.art); }
for (const d of Object.values(DEFS)) if (d.mobBody && d.art) files.add(d.art);
const list = [...files].filter((f) => f && f.endsWith('.svg'));

const edge = await openEdge();
const page = await (await edge.browser.newContext({ viewport: { width: 400, height: 400 } })).newPage();
await page.goto(`http://localhost:${port}/tools/tint20/blank.html`);
const out = {};
for (const f of list) {
  const r = await page.evaluate(async (file) => {
    const text = await (await fetch('/' + file)).text();
    const PX = 220;
    const draw = (t) => new Promise((res) => { const img = new Image(); const u = URL.createObjectURL(new Blob([t.replace(/<svg([^>]*?)\swidth="[^"]*"/, '<svg$1').replace(/<svg([^>]*?)\sheight="[^"]*"/, '<svg$1').replace('<svg', `<svg width="${PX}" height="${PX}"`)], { type: 'image/svg+xml' }));
      img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = PX; const g = c.getContext('2d'); g.drawImage(img, 0, 0); URL.revokeObjectURL(u); res(g.getImageData(0, 0, PX, PX).data); }; img.onerror = () => res(null); img.src = u; });
    const base = await draw(text);
    let solid = 0; for (let i = 3; i < base.length; i += 4) if (base[i] > 128) solid++;
    const norm = (h) => { h = h.replace('#', '').toUpperCase(); return '#' + (h.length === 3 ? [...h].map((c) => c + c).join('') : h); };
    const hexes = [...new Set((text.match(/#[0-9a-fA-F]{6}(?![0-9a-zA-Z_-])|#[0-9a-fA-F]{3}(?![0-9a-zA-Z_-])/g) || []).filter((h, i, a) => true).map(norm))];
    // which part each colour is in, and which colours are painted on one shape together
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
    const grads = {}; for (const g of doc.querySelectorAll('linearGradient,radialGradient')) grads[g.id] = [...g.querySelectorAll('stop')].map((s) => norm(s.getAttribute('stop-color') || '#000'));
    const colsOf = (el) => { const out = new Set(); for (const a of ['fill', 'stroke', 'stop-color', 'color']) { const v = el.getAttribute && el.getAttribute(a); if (!v) continue; const m = /url\(#([^)]+)\)/.exec(v); if (m) { for (const c of grads[m[1]] || []) out.add(c); } else if (/^#/.test(v)) out.add(norm(v)); } return out; };
    const parts = {}; const sprite = doc.getElementById('sprite');
    if (sprite) for (const p of sprite.children) { const id = p.getAttribute('id') || '?'; for (const el of [p, ...p.querySelectorAll('*')]) for (const c of colsOf(el)) (parts[c] || (parts[c] = new Set())).add(id); }
    const shapes = {}; // href -> colours on it
    for (const el of doc.querySelectorAll('use')) { const h = el.getAttribute('href') || el.getAttribute('xlink:href'); if (!h) continue; if (el.getAttribute('opacity') && +el.getAttribute('opacity') < 0.6) continue; for (const c of colsOf(el)) (shapes[h] || (shapes[h] = new Set())).add(c); }
    const named = {}; for (const [id, cs] of Object.entries(grads)) for (const c of cs) (named[c] || (named[c] = new Set())).add(id);
    const res = [];
    for (const h of hexes) {
      const re = new RegExp('#(' + h.slice(1) + (h[1] === h[2] && h[3] === h[4] && h[5] === h[6] ? '|' + h[1] + h[3] + h[5] : '') + ')(?![0-9a-zA-Z_-])', 'gi');
      const t2 = text.replace(re, (m, x, off, s) => (/url\($|href="$/.test(s.slice(Math.max(0, off - 5), off)) ? m : '#FF00FF'));
      const d = await draw(t2); if (!d) continue;
      let w = 0, sx = 0, sy = 0;
      for (let i = 0; i < d.length; i += 4) { const df = Math.abs(d[i] - base[i]) + Math.abs(d[i + 1] - base[i + 1]) + Math.abs(d[i + 2] - base[i + 2]) + Math.abs(d[i + 3] - base[i + 3]); if (df > 30) { const k = Math.min(1, df / 300); w += k; const p = i / 4; sx += (p % PX) * k; sy += Math.floor(p / PX) * k; } }
      res.push({ hex: h, area: w / solid, cx: w ? sx / w - 10 : 0, cy: w ? sy / w - 10 : 0, parts: [...(parts[h] || [])], grads: [...(named[h] || [])] });
    }
    const groups = Object.values(shapes).map((s) => [...s]);
    const comment = (text.match(/<!--([\s\S]*?)-->/) || ['', ''])[1].trim();
    return { colours: res, groups, comment };
  }, f);
  // a first guess per colour
  const INK = '#2B2230';
  const skinG = /^(gHand|gFace|gFaceSide|gUnder|gBald|gArm|gEar|gSkin)/;
  const STD_SKIN = ['#DFA57F', '#F8D4B2', '#F2C7A0', '#D9A27F', '#F4CBA6', '#E6B590', '#B07560', '#8A4E36', '#5A2E2A', '#C98868', '#F0C49D', '#D8A27C']; // the heroes' shared skin paints
  const skinCols = new Set(r.colours.filter((c) => c.grads.some((g) => skinG.test(g)) || STD_SKIN.includes(c.hex)).map((c) => c.hex));
  const skinLch = [...skinCols].map(hexLch);
  const hairy = /hair|beard|moustache|mustache|braid|plait|mane|curls|ponytail|bun\b|locks/i.test(r.comment);
  for (const c of r.colours) {
    const [L, C, H] = hexLch(c.hex); c.L = +L.toFixed(3); c.C = +C.toFixed(3); c.H = Math.round(H);
    const near = (a, b) => Math.hypot(a[0] - b[0], (a[1] * Math.cos(a[2] * Math.PI / 180)) - (b[1] * Math.cos(b[2] * Math.PI / 180)), (a[1] * Math.sin(a[2] * Math.PI / 180)) - (b[1] * Math.sin(b[2] * Math.PI / 180)));
    let g = null, why = '';
    if (c.hex === INK || c.hex === '#1A1030' || (L < 0.3 && C < 0.05 && c.area < 0.03)) { g = 'fixed'; why = 'ink'; }
    else if (skinCols.has(c.hex)) { g = 'skin'; why = 'skin paint'; }
    else if (H > 25 && H < 85 && C > 0.03 && C < 0.13 && skinLch.some((s) => s[0] > 0.7 && near(s, [L, C, H]) < 0.018)) { g = 'skin'; why = 'near skin'; }
    else if (c.area < 0.004) { g = 'fixed'; why = 'tiny'; }
    else if (H > 70 && H < 105 && C > 0.09 && L > 0.6 && c.area < 0.08) { g = 'fixed'; why = 'gold'; }
    else if ((C < 0.045 && H > 180 && H < 300 && L > 0.4 && L < 0.87) || (C < 0.02 && L > 0.38 && L < 0.86 && c.area < 0.03)) { g = 'fixed'; why = 'metal'; }
    else if (c.grads.some((x) => /wood/i.test(x)) || (H > 40 && H < 80 && C > 0.04 && C < 0.14 && L > 0.35 && L < 0.72 && c.parts.length && c.parts.every((p) => /^arm/.test(p)))) { g = 'fixed'; why = 'wood'; }
    else if (hairy && c.cy < 105 && c.cy > 20 && c.parts.includes('body') && ((C < 0.13 && H > 20 && H < 95) || C < 0.04)) { g = 'hair?'; why = 'hair-ish near the head'; }
    c.guess = g; c.why = why;
  }
  // groups: colours on one shape go together (ink and skin aside)
  const parent = new Map(); const find = (x) => { while (parent.get(x) !== x) x = parent.get(x); return x; };
  for (const c of r.colours) parent.set(c.hex, c.hex);
  const byHex = Object.fromEntries(r.colours.map((c) => [c.hex, c]));
  for (const g of r.groups) { const cs = g.filter((h) => byHex[h] && byHex[h].guess !== 'fixed' && byHex[h].guess !== 'skin'); for (let i = 1; i < cs.length; i++) parent.set(find(cs[i]), find(cs[0])); }
  // the rest of the colours, clustered: same group, or close in hue and chroma
  const free = r.colours.filter((c) => !c.guess || c.guess === 'hair?');
  const dist = (a, b) => { const dh = Math.min(Math.abs(a.H - b.H), 360 - Math.abs(a.H - b.H)); const neutral = a.C < 0.04 || b.C < 0.04; return neutral ? (a.C < 0.04 && b.C < 0.04 ? Math.abs(a.L - b.L) * 2 : 9) : dh / 30 + Math.abs(a.C - b.C) * 8; };
  for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++) if (dist(free[i], free[j]) < 0.9 && (free[i].guess === free[j].guess)) parent.set(find(free[j].hex), find(free[i].hex));
  const clusters = new Map();
  for (const c of free) { const k = find(c.hex); (clusters.get(k) || clusters.set(k, []).get(k)).push(c); }
  const cl = [...clusters.values()].map((cs) => ({ cs, area: cs.reduce((s, c) => s + c.area, 0), hair: cs.some((c) => c.guess === 'hair?') })).sort((a, b) => b.area - a.area);
  const hairCl = cl.filter((k) => k.hair).sort((a, b) => b.area - a.area)[0];
  if (hairCl) for (const c of hairCl.cs) c.guess = 'hair';
  const rest = cl.filter((k) => k !== hairCl);
  rest.forEach((k, i) => { for (const c of k.cs) { if (c.guess === 'hair?') c.guess = null; c.guess = c.guess || (i === 0 ? 'pri' : i === 1 && k.area > 0.03 ? 'sec' : 'fixed'); if (i > 1 || (i === 1 && k.area <= 0.03)) c.why = c.why || 'minor colour'; c.cluster = i; } });
  out[f] = { comment: r.comment, colours: r.colours.sort((a, b) => b.area - a.area), groups: r.groups };
  console.log(f, r.colours.length, Object.entries(r.colours.reduce((m, c) => { m[c.guess] = (m[c.guess] || 0) + 1; return m; }, {})).map((e) => e.join(':')).join(' '));
}
await edge.close();
fs.writeFileSync('tools/tint20/auto.json', JSON.stringify(out, null, 1));
console.log('wrote tools/tint20/auto.json,', list.length, 'files');
