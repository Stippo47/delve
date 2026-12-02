// lane a24-shields: the pool shown on the boards. Each item is a spec for js/gear-shields.js; the boards draw each one
// alone and on the plain base person. Sets: one per family group, then the axes (material, condition, emblem, school).
import { FAMILIES, EMBLEMS, CONDITIONS, SCHOOLS } from '../../js/gear-shields.js';
const items = [];
const add = (set, id, label, spec, text = '') => items.push({ set, id, label, spec, text });
// every family at every grade
for (const [fam, F] of Object.entries(FAMILIES)) F.grades.forEach((g, i) => add(F.group, `${fam}-${i}`, F.grades.length > 1 ? `${F.name}, ${g}` : F.name, { family: fam, grade: i }));
// materials: the same plain round shield in each
for (const m of ['wood', 'oak', 'wicker', 'hide', 'leather', 'bronze', 'copper', 'iron', 'steel', 'gold', 'bone', 'crystal'])
  add('material', `mat-${m}`, m, { family: 'round', grade: 1, material: m, trim: ['wood', 'oak', 'wicker', 'hide'].includes(m) ? 'iron' : m === 'leather' ? 'leather' : m === 'crystal' ? 'steel' : m === 'bone' ? 'bone' : m, paint: null, decor: ['boss'] });
// conditions: a painted heater, and a bare wooden round, in each
for (const c of Object.keys(CONDITIONS)) {
  add('condition', `cond-heater-${c}`, CONDITIONS[c], { family: 'heater', grade: 1, condition: c, paint: 'red', emblem: 'chevron' });
  add('condition', `cond-round-${c}`, CONDITIONS[c], { family: 'round', grade: 1, condition: c, paint: null, decor: ['boss', 'bands'] });
}
// emblems on a painted heater
for (const e of Object.keys(EMBLEMS)) add('emblem', `emb-${e}`, EMBLEMS[e].name, { family: 'heater', grade: 1, emblem: e, paint: 'blue' });
// school touches on a kite and on a round
for (const k of Object.keys(SCHOOLS)) if (k !== 'none') {
  add('school', `sch-kite-${k}`, SCHOOLS[k], { family: 'kite', grade: 2, school: k, paint: 'white', paint2: 'red', emblem: 'cross' });
  add('school', `sch-round-${k}`, SCHOOLS[k], { family: 'round', grade: 1, school: k, paint: null });
}
export const POOL = items;
