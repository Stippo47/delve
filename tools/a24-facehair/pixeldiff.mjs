// lane a24-facehair: before/after pixel diff of every bases19 board picture. Each picture (the figure large, and four
// facings at game size, as tools/bases19/boards.mjs draws it) is rendered alone on its own page, once with folk.js as
// it was at the given commit and once as it is now, and the two screenshots are compared byte for byte.
// (The bases19 boards themselves can't be compared across runs: one long page of all of them, and a figure lower down
// the page rasterises a little differently when the page above it grows.)
//   node tools/a24-facehair/pixeldiff.mjs [commit]   (default: where the branch left main)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { ROOT, img, GAME_PX } from '../bases19/lib.mjs';
import { openEdge } from '../edge.mjs';
const commit = process.argv[2] || execFileSync('git', ['merge-base', 'HEAD', 'main'], { cwd: ROOT, encoding: 'utf8' }).trim(); // default: where this lane branched off
const OUT = path.join(ROOT, 'docs/clips/a24-facehair/pixeldiff'); fs.mkdirSync(OUT, { recursive: true });
const oldFile = path.join(OUT, 'folk-old.mjs');
fs.writeFileSync(oldFile, execFileSync('git', ['show', `${commit}:js/folk.js`], { cwd: ROOT }));
const OLD = await import(pathToFileURL(oldFile).href), NEW = await import('../../js/folk.js');
// the bases19 sets as they were (built from the old module's own lists)
const on = (s) => ({ ...OLD.BASE, ...s }), K = Object.keys;
const SETS = {
  base: [{ id: 'base', spec: OLD.BASE }],
  body: K(OLD.BODIES).map((k) => ({ id: k, spec: on({ body: k }) })), skin: K(OLD.SKINS).map((k) => ({ id: k, spec: on({ skin: k, hair: 'crop', hairCol: 'black' }) })),
  hair: K(OLD.HAIRS).map((k) => ({ id: k, spec: on({ hair: k }) })), haircol: K(OLD.HAIR_COLOURS).map((k) => ({ id: k, spec: on({ hair: 'swept', hairCol: k, beard: 'scruff' }) })),
  beard: K(OLD.BEARDS).map((k) => ({ id: k, spec: on({ beard: k, hair: 'crop' }) })),
  jewel: K(OLD.JEWELS).map((k) => ({ id: k, spec: on({ jewels: [k], hair: 'slick', tunic: k === 'armbands' ? 'sleeveless' : 'sack' }) })),
  tunic: K(OLD.TUNICS).map((k) => ({ id: k, spec: on({ tunic: k }) })), cloth: K(OLD.CLOTHS).map((k) => ({ id: k, spec: on({ cloth: k }) })),
  mixes: (() => { const r = OLD.dice(1909), out = []; for (let i = 1; i <= 20; i++) out.push({ id: String(i).padStart(2, '0'), spec: OLD.randomFolk(r) }); return out; })(),
};
const page = (svg) => `<body style="margin:0;background:#EDE6D8"><div id="b" style="width:720px;padding:10px;background:#EDE6D8">${img(svg, 640)}<div style="display:flex;gap:12px;background:#77895A;padding:10px">${[0, 90, 180, 270].map((d) => img(svg, GAME_PX, d)).join('')}</div></div></body>`;
const edge = await openEdge();
let n = 0, bad = 0;
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 760, height: 800 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const tmp = path.join(OUT, '_one.html');
  const shot = async (svg) => { fs.writeFileSync(tmp, page(svg)); await p.goto(pathToFileURL(tmp).href); await p.waitForTimeout(80); return p.screenshot({ clip: { x: 0, y: 0, width: 740, height: 760 } }); };
  for (const [set, list] of Object.entries(SETS)) for (const it of list) {
    const a = await shot(OLD.folkSvg(it.spec)), b = await shot(NEW.folkSvg(it.spec)); n++;
    if (!a.equals(b)) { bad++; fs.writeFileSync(path.join(OUT, `${set}-${it.id}-old.png`), a); fs.writeFileSync(path.join(OUT, `${set}-${it.id}-new.png`), b); console.log('DIFF', set, it.id); }
  }
} finally { await edge.close(); }
fs.unlinkSync(oldFile); try { fs.unlinkSync(path.join(OUT, '_one.html')); } catch {}
console.log(n, 'bases19 board pictures,', bad, 'differ');
