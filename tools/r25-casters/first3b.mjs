const D = 'docs/clips/r25-casters/first3/';
export const JOBS = [
  { out: D + 'amber-g1b.png', fn: 'board', spec: { title: 'Amber wand (plain, twig)', sub: 'lumpy: the lump is several rounded lobes, grown over the stick end', caster: { family: 'wand', form: 'amber', grade: 1 }, refs: ['@warlock'] } },
  { out: D + 'amber-grades.png', fn: 'side', spec: { title: 'Amber wand grades', big: 3, items: [0, 1, 2, 3, 4].map((g) => ({ caster: { family: 'wand', form: 'amber', grade: g }, label: 'g' + g })) } },
  { out: D + 'crystal-grades.png', fn: 'side', spec: { title: 'Crystal staff grades', big: 3, items: [0, 1, 2, 3, 4].map((g) => ({ caster: { family: 'staff', form: 'crystal', grade: g }, label: 'g' + g })) } },
];
