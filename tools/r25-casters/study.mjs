const D = 'docs/clips/r25-casters/study/';
const H = (k) => ({ url: '@' + k, label: k, liked: true });
const C = (spec, label) => ({ held: spec, label });
export const JOBS = [
  { out: D + 'ref-casters.png', fn: 'side', spec: { title: 'Approved heroes holding casting gear', big: 2.6, items: ['warlock', 'pyromancer', 'frost', 'storm', 'necromancer', 'cleric', 'druid'].map(H) } },
  { out: D + 'ref-casters2.png', fn: 'side', spec: { title: 'Approved heroes, off-hand things', big: 2.6, items: ['seer', 'alchemist', 'shaman', 'waterMage', 'witch', 'enchantress', 'cultist'].map(H) } },
  { out: D + 'r24-wands.png', fn: 'side', spec: { title: 'Round 24: amber wand grades vs the Warlock', big: 2.6, items: [H('warlock'), ...[0, 1, 2, 3, 4].map((g) => C({ family: 'wand', form: 'amber', grade: g }, 'amber g' + g))] } },
  { out: D + 'r24-staffs.png', fn: 'side', spec: { title: 'Round 24: crystal staff grades vs the Frost Mage', big: 2.6, items: [H('frost'), ...[0, 1, 2, 3, 4].map((g) => C({ family: 'staff', form: 'crystal', grade: g }, 'crystal g' + g))] } },
  { out: D + 'r24-offhand.png', fn: 'side', spec: { title: 'Round 24: off-hand things vs the Seer', big: 2.6, items: [H('seer'), C({ family: 'symbol', form: 'sun', grade: 2 }, 'sun disc'), C({ family: 'tome', form: 'book', grade: 2 }, 'book'), C({ family: 'tome', form: 'open', grade: 2 }, 'open book'), C({ family: 'fetish', form: 'doll', grade: 2 }, 'poppet'), C({ family: 'flask', form: 'cone', grade: 2 }, 'cone flask'), C({ family: 'orb', form: 'glass', grade: 2 }, 'glass orb')] } },
];
