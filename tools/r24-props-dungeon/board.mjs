// Round 24, lane r24-props-dungeon: one full-resolution picture per piece: the piece large (4 px a room unit), then at
// phone size (2 px a room unit, the game's 1x) beside the archer and kept props (crate, barrel, brazier), on the crypt floor colour.
// The ink outline is the game's (sprites.js grows OUTLINE round #sprite); here a CSS drop-shadow ring stands in for it.
//   node tools/r24-props-dungeon/board.mjs [--port 9076] [--only a,b] [--sub study] [--with crate,barrel]
import { openEdge } from '../edge.mjs';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const site = +opt('port', 9076), sub = opt('sub', 'pieces');
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), root = path.resolve(here, '..', '..');
let pieces = JSON.parse(fs.readFileSync(path.join(here, 'pieces.json'), 'utf8'));
const only = opt('only', ''); if (only) pieces = pieces.filter((p) => only.split(',').includes(p.name));
const withs = opt('with', 'crate,barrel,rock-1').split(',');
const ink = (px) => [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].map(([x, y]) => `drop-shadow(${(x * px).toFixed(1)}px ${(y * px).toFixed(1)}px 0 #2B2230)`).join(' ');
const B = 86.4;
// the piece as two pictures, its light (no ink, under) and its sprite (inked), as the game draws them (sprites.js)
const parts = (n) => { const t = fs.readFileSync(path.join(root, 'art', 'r24', 'r24-props-dungeon', n + '.svg'), 'utf8');
  const uri = (x) => 'data:image/svg+xml;base64,' + Buffer.from(x).toString('base64');
  return { light: /<g id="light">/.test(t) ? uri(t.replace(/<g id="sprite"[\s\S]*<\/g>\s*<\/svg>/, '</svg>')) : null,
    sprite: uri(t.replace(/<g id="light">[\s\S]*?<\/g>\s*<g id="sprite"/, '<g id="sprite"')) }; };
const pic = (n, cls, w) => { const q = parts(n); return `<span style="position:relative;display:inline-block;width:${w}px;height:${w}px;flex-shrink:0">${q.light ? `<img src="${q.light}" style="position:absolute;left:0;top:0;width:${w}px">` : ''}<img class="${cls}" src="${q.sprite}" style="position:absolute;left:0;top:0;width:${w}px"></span>`; };
const page = (p) => `<!doctype html><html><head><style>body{margin:0;background:#B9B5B2;font:600 20px system-ui;color:#2B2230;padding:18px;width:${Math.round(B * 4 * (p.sc || 1.2)) + 560}px}
.row{display:flex;align-items:center;gap:26px}img{flex-shrink:0}.big{filter:${ink(4)}}.s{filter:${ink(2)}}.hero{filter:${ink(2)}}
.k{display:flex;align-items:center;gap:10px;background:#C9C3BB;border-radius:10px;padding:14px 18px;margin-top:14px}h1{font-size:24px;margin:0 0 10px}p{margin:6px 0 0;font-weight:500;max-width:900px}</style></head>
<body><h1>${p.title}</h1><div class="row">${pic(p.name, 'big', B * 4 * (p.sc || 1.2))}
<div class="k" style="flex-direction:column;align-items:flex-start">game size, beside kept pieces<div class="row" style="gap:12px;margin-top:8px">
${pic(p.name, 's', B * 2 * (p.sc || 1.2))}
<img class="hero" src="/art/heroes/archer.svg" style="width:${B * 2}px">
${withs.map((w) => `<img class="s" src="/art/props/${w}.svg" style="width:${B * 2 * ({ crate: 1.5, barrel: 1.5, brazier: 1.25 }[w] || 1.2)}px">`).join('')}</div></div></div>
<p>${p.what}</p></body></html>`;
const edge = await openEdge({ flags: ['--headless=new', '--disable-gpu', '--hide-scrollbars'] });
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 1600, height: 500 }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(); await pg.goto(`http://localhost:${site}/index.html`);
  for (const p of pieces) {
    await pg.setContent(page(p), { waitUntil: 'load' });
    await pg.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
    const out = path.join(root, 'docs', 'clips', 'r24-props-dungeon', sub, p.name + '.png'); fs.mkdirSync(path.dirname(out), { recursive: true });
    await pg.screenshot({ path: out, fullPage: true }); console.log('->', path.relative(root, out));
  }
} finally { await edge.close(); }
