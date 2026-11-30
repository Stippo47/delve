// Round 22 (lane fixes22; the designer: "Make the shadow on heroes for heads less dark. (For the ones with the dark
// foreheads)"). Every hero's face is filled with one gradient, gFace, that starts dark at the hood or helmet rim (the
// forehead) and lightens down the face. Its first two stops each move one step lighter, to shades the same gradient
// already has (so a tinted skin, js/tint-map.js, still turns them): 5-stop faces (0, .2, .45, .85, 1): the top takes the
// .2 stop's colour and the .2 stop takes the bottom stop's. The archer's own 4-stop face: the top takes the .36 stop's
// colour, the .36 stop its palette's #DFA57F. Nothing else in the files changes. Run once:
//   node tools/fixes22/forehead.mjs        (rewrites art/heroes/**/*.svg in place, prints what it changed)
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const files = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f.endsWith('.svg')) files.push(p); } })(path.join(ROOT, 'art/heroes'));
const GR = /<linearGradient id="gFace"[^>]*>([\s\S]*?)<\/linearGradient>/;
const ST = /<stop offset="([\d.]+)" stop-color="(#[0-9A-Fa-f]{6})"\/>/g;
let n = 0;
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8'), m = GR.exec(s); if (!m) continue;
  const stops = [...m[1].matchAll(ST)].map((x) => ({ o: x[1], c: x[2], src: x[0] }));
  const offs = stops.map((x) => x.o).join(',');
  let c0, c1;
  if (offs === '0,0.2,0.45,0.85,1') { c0 = stops[1].c; c1 = stops[4].c; }
  else if (offs === '0,0.36,0.62,1') { c0 = stops[1].c; c1 = '#DFA57F'; }
  else { console.log('left as is (other stops):', path.relative(ROOT, f), offs); continue; }
  let body = m[1].replace(stops[0].src, stops[0].src.replace(stops[0].c, c0)).replace(stops[1].src, stops[1].src.replace(stops[1].c, c1));
  fs.writeFileSync(f, s.replace(m[1], body)); n++;
  console.log(`${path.relative(ROOT, f)}: ${stops[0].c} ${stops[1].c} -> ${c0} ${c1}`);
}
console.log(n + ' files');
