import * as A from '../../js/gear-axes.js';
import { folkSvg } from '../../js/folk.js';
let bad = 0;
for (const fam of Object.keys(A.AXE_FAMILIES)) for (let g = 0; g < 5; g++) for (const m of A.AXE_MATERIALS) for (const c of Object.keys(A.AXE_CONDITIONS)) {
  try { const s = A.wieldAxe(folkSvg({}), { family: fam, grade: g, material: m, condition: c, decor: ['wrap', 'langets', 'paint', 'inlay'] }), a = A.axeSvg({ family: fam, grade: g, material: m }); if (/NaN|undefined/.test(s + a)) { bad++; if (bad < 5) console.log('NaN', fam, g, m, c); } A.fxAnchor({ family: fam, grade: g }, 'brute'); }
  catch (e) { bad++; if (bad < 5) console.log(fam, g, m, c, e.stack.split('\n').slice(0, 3).join(' | ')); }
}
console.log('bad', bad);
