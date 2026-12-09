// Does every held weapon stay inside the 220 box (-10..210) for every folk build? Prints the ones that leave it.
import * as A from '../../js/gear-axes.js';
import * as B from '../../js/gear-blunt.js';
import * as P from '../../js/gear-polearms.js';
import { folkSvg } from '../../js/folk.js';
const builds = ['average', 'skinny', 'fat', 'brute', 'feminine', 'old', 'young'];
const figs = Object.fromEntries(builds.map((b) => [b, folkSvg({ body: b })]));
const out = {};
function check(tag, svg, pre) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const m of svg.matchAll(new RegExp('<path id="' + pre + 's[0-9]+" d="([^"]+)"', 'g'))) { const n = m[1].match(/-?\d+\.?\d*/g).map(Number); for (let i = 0; i + 1 < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); } }
  const over = Math.max(-16 - x0, -16 - y0, x1 - 216, y1 - 216);
  const key = tag.split(' ')[0].split(':')[0]; if (over > 2) (out[key] = out[key] || []).push(`${tag} by ${over.toFixed(0)} [${[x0, y0, x1, y1].map((v) => v.toFixed(0))}]`);
}
for (const b of builds) {
  for (const fam of Object.keys(A.AXE_FAMILIES)) for (let g = 0; g < 5; g++) check(`axe:${fam}${g} ${b}`, A.wieldAxe(figs[b], { family: fam, grade: g }), 'aw');
  for (const fam of Object.keys(B.FAMILIES)) for (let g = 0; g < B.FAMILIES[fam].grades.length; g++) check(`blunt:${fam}${g} ${b}`, B.bluntHeld(figs[b], { family: fam, grade: g, decor: ['spikes'] }), 'bw');
  for (const fam of Object.keys(P.FAMILIES)) for (let g = 0; g < 5; g++) check(`pole:${fam}${g} ${b}`, P.heldSvg(figs[b], { family: fam, grade: g, deco: ['pennant'] }), 'pw');
}
console.log(Object.keys(out).length);
for (const [k, v] of Object.entries(out)) console.log(k, v.length, '\n  ' + v.slice(0, 12).join('\n  '));
console.log('done');
