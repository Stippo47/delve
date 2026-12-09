import * as P from '../../js/gear-polearms.js';
import { folkSvg } from '../../js/folk.js';
let bad = 0;
for (const fam of Object.keys(P.FAMILIES)) for (let g = 0; g < 5; g++) for (const m of P.MATERIALS) for (const c of Object.keys(P.CONDITIONS)) {
  try { const s = P.heldSvg(folkSvg({}), { family: fam, grade: g, material: m, condition: c, deco: ['wrap', 'bands', 'tassel', 'pennant', 'paint'] }), a = P.polearmSvg({ family: fam, grade: g, material: m }); if (/NaN|undefined/.test(s + a)) { bad++; if (bad < 5) console.log('NaN', fam, g, m, c, (s + a).match(/.{80}(NaN|undefined)/)[0]); } P.fxAnchor({ family: fam, grade: g }, 'fat'); }
  catch (e) { bad++; if (bad < 5) console.log(fam, g, m, c, e.stack.split('\n').slice(0, 3).join(' | ')); }
}
console.log('bad', bad);
