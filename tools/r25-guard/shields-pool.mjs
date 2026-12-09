// Round 25 lane r25-guard: the shield pool on the boards (one picture per item). Same ids as round 24's
// tools/a24-shields/pool.mjs, so each round 25 picture can be set beside the round 24 one the designer saw.
import { FAMILIES, EMBLEMS, CONDITIONS } from '../../js/gear-shields.js';
const items = [];
const add = (set, id, label, spec) => items.push({ set, id, label, spec });
for (const [fam, F] of Object.entries(FAMILIES)) F.grades.forEach((g, i) => add(F.group, `${fam}-${i}`, F.grades.length > 1 ? `${F.name}, ${g}` : F.name, { family: fam, grade: i }));
for (const m of ['wood', 'oak', 'wicker', 'hide', 'leather', 'bronze', 'copper', 'iron', 'steel', 'gold', 'bone', 'crystal'])
  add('material', `mat-${m}`, `Made of ${m}`, { family: 'round', grade: 1, material: m, trim: ['wood', 'oak', 'wicker', 'hide'].includes(m) ? 'iron' : m === 'leather' ? 'leather' : m === 'crystal' ? 'steel' : m === 'bone' ? 'bone' : m, paint: null, decor: ['boss'] });
for (const c of Object.keys(CONDITIONS)) {
  add('condition', `cond-heater-${c}`, CONDITIONS[c], { family: 'heater', grade: 1, condition: c, paint: 'red', emblem: 'chevron' });
  add('condition', `cond-round-${c}`, CONDITIONS[c], { family: 'round', grade: 1, condition: c, paint: null, decor: ['boss', 'bands'] });
}
for (const e of Object.keys(EMBLEMS)) add('emblem', `emb-${e}`, EMBLEMS[e].name, { family: 'heater', grade: 1, emblem: e, paint: 'blue' });
export const POOL = items;
