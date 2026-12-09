const D = 'docs/clips/r25-casters/study/';
const H = (k) => ({ url: '@' + k, label: k, liked: true });
export const JOBS = [
  { out: D + 'ref-big1.png', fn: 'side', spec: { title: 'Approved, large', big: 6, items: ['warlock', 'necromancer', 'frost'].map(H) } },
  { out: D + 'ref-big2.png', fn: 'side', spec: { title: 'Approved, large', big: 6, items: ['druid', 'shaman', 'alchemist'].map(H) } },
];
