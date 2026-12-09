import { DECORS } from '../../js/gear-casters.js';
const D = 'docs/clips/r25-casters/after/';
export const JOBS = [
  { out: D + 'decor-held.png', fn: 'side', spec: { title: 'Decoration on the crystal staff, held', big: 2.6, items: Object.keys(DECORS).map((d) => ({ held: { family: 'staff', form: 'crystal', grade: 1, decor: [d] }, label: d })) } },
  { out: D + 'fix-offhand.png', fn: 'side', spec: { title: 'censers, crescent, mask', big: 2.6, items: [['censer', 'thurible'], ['censer', 'lantern'], ['censer', 'skull'], ['symbol', 'moon'], ['fetish', 'mask']].map(([family, form]) => ({ held: { family, form, grade: 2 }, label: form })) } },
];
