import { SETS } from './sets.mjs';
const D = 'docs/clips/r25-casters/after/';
export const JOBS = [
  { out: D + 'wandmat.png', fn: 'side', spec: { title: 'Amber wand materials', big: 2.6, items: SETS.wandmat.map((x) => ({ caster: x.spec, label: x.id })) } },
  { out: D + 'wandcond.png', fn: 'side', spec: { title: 'Amber wand conditions, held', big: 2.6, items: SETS.wandcond.map((x) => ({ held: x.spec, label: x.id })) } },
  { out: D + 'mix.png', fn: 'side', spec: { title: 'Mixes, held', big: 2.2, items: SETS.mix.map((x) => ({ held: x.spec, label: x.id })) } },
];
