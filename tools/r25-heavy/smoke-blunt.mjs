import * as B from '../../js/gear-blunt.js';
import { folkSvg } from '../../js/folk.js';
let bad=0;
for (const fam of Object.keys(B.FAMILIES)) for (let g=0; g<5; g++) for (const m of B.FAMILIES[fam].mats) for (const c of ['sound','chipped','broken','rusted','cracked']) {
  try { const s=B.bluntHeld(folkSvg({}), {family:fam, grade:g, material:m, condition:c, decor:['wrap','studs']}); const a=B.bluntSvg({family:fam,grade:g,material:m}); if (/NaN|undefined/.test(s+a)) { bad++; if(bad<5) console.log('NaN', fam,g,m,c, (s+a).match(/.{60}(NaN|undefined).{20}/)[0]); } B.fxAnchor({family:fam,grade:g}); } catch(e) { bad++; if (bad<5) console.log(fam,g,m,c,e.stack.split('\n').slice(0,3).join(' | ')); }
}
console.log('bad', bad);
