// the round 24 pool through the game renderer, family by family (the "before")
import { POOL } from '../../js/gear-casters.js';
const D = 'docs/clips/r25-casters/before/';
const fams = [...new Set(POOL.map((p) => p.family))];
export const JOBS = [];
for (const fam of fams) {
  const list = POOL.filter((p) => p.family === fam);
  for (let i = 0; i < list.length; i += 8) JOBS.push({ out: D + `r24-${fam}-${i / 8 + 1}.png`, fn: 'side', spec: { title: 'Round 24 ' + fam, big: 2.4, items: list.slice(i, i + 8).map((p) => ({ caster: { ...p.spec, grade: 2 }, label: p.name })) } });
}
const C = (spec, label) => ({ caster: spec, label });
JOBS.push({ out: D + 'r24-crook.png', fn: 'side', spec: { title: 'Round 24 crook grades', big: 2.4, items: [0, 1, 2, 3, 4].map((g) => C({ family: 'staff', form: 'crook', grade: g }, 'g' + g)) } });
JOBS.push({ out: D + 'r24-decor.png', fn: 'side', spec: { title: 'Round 24 decor', big: 2.4, items: ['wrap', 'bands', 'runes', 'studs', 'gilt', 'ribbons', 'feathers', 'beads', 'charms', 'bells'].map((d) => C({ family: 'staff', form: 'branch', grade: 1, decor: [d] }, d)) } });
JOBS.push({ out: D + 'r24-wandcond.png', fn: 'side', spec: { title: 'Round 24 wand conditions, staff conditions', big: 2.4, items: [...['cracked', 'splintered', 'mended', 'shattered'].map((c) => C({ family: 'wand', form: 'amber', grade: 2, condition: c }, c)), ...['worn', 'cracked', 'mended'].map((c) => C({ family: 'staff', form: 'crystal', grade: 2, condition: c }, 'staff ' + c))] } });
JOBS.push({ out: D + 'r24-orbgrade.png', fn: 'side', spec: { title: 'Round 24 orb sceptre, crystal staff grades', big: 2.4, items: [...[0, 1, 2, 3, 4].map((g) => C({ family: 'sceptre', form: 'orb', grade: g }, 'orb g' + g)), ...[0, 2, 3].map((g) => C({ family: 'staff', form: 'crystal', grade: g }, 'crystal g' + g))] } });
