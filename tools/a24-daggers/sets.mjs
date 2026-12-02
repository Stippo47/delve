// lane a24-daggers: what goes on the boards, one item per picture. Each entry: id, the dagger spec (main), an off-hand
// spec or 'same' for a pair, and a folk spec for the person holding it.
import { DAGGER_FAMILIES } from '../../js/gear-daggers.js';
const P = { body: 'average', skin: 'fair', hair: 'bowl', hairCol: 'brown', tunic: 'sack', cloth: 'oat' }; // the base person
export const SETS = {};
// 1. every family at every grade (the shape line)
for (const [fam, F] of Object.entries(DAGGER_FAMILIES)) SETS[fam] = Object.keys(F.grades).map((g) => ({ id: `${fam}-${g}`, main: { family: fam, grade: +g }, folk: P }));
// 2. materials, on the plain dagger (and the stone ones on the flint knife, where they belong)
SETS.material = ['wood', 'bronze', 'iron', 'steel', 'silver', 'gold', 'darksteel', 'crystal', 'bone'].map((m) => ({ id: `mat-${m}`, main: { family: 'dagger', grade: 2, material: m }, folk: P }))
  .concat(['flint', 'obsidian'].map((m) => ({ id: `mat-${m}`, main: { family: 'flint', grade: 2, material: m }, folk: P })));
// 3. condition
SETS.condition = [
  ['chipped', 'dagger', 2, 'steel'], ['rusty', 'dagger', 2, 'iron'], ['broken', 'dagger', 2, 'steel'], ['rusty', 'dagger', 2, 'bronze'],
  ['cracked', 'flint', 2, 'obsidian'], ['broken', 'kitchen', 2, 'steel'], ['rusty', 'sickle', 2, 'iron'], ['chipped', 'seax', 2, 'iron'],
].map(([c, fam, g, m]) => ({ id: `cond-${c}-${fam}-${m}`, main: { family: fam, grade: g, material: m, condition: c }, folk: P }));
// 4. decoration
SETS.decor = [
  ['engraved', 'dagger', 3], ['gemmed', 'dagger', 3], ['wrapped', 'dagger', 2], ['inlaid', 'dagger', 4], ['serrated', 'dagger', 2],
  ['gemmed', 'stiletto', 3], ['wrapped', 'kunai', 2], ['engraved', 'kris', 3],
].map(([d, fam, g]) => ({ id: `decor-${d}-${fam}`, main: { family: fam, grade: g, decor: d, wrap: fam === 'kunai' ? 'violet' : 'red', gem: fam === 'stiletto' ? 'sapphire' : 'ruby' }, folk: P }));
// 5. school touches, on the plain dagger, then on other blades
SETS.touch = ['poison', 'fire', 'frost', 'storm', 'shadow', 'blood', 'radiant', 'soul'].map((t) => ({ id: `touch-${t}`, main: { family: 'dagger', grade: 2, touch: t }, folk: P }))
  .concat([['fire', 'kris', 3], ['frost', 'tanto', 2], ['poison', 'karambit', 2], ['shadow', 'hidden', 4], ['blood', 'ritual', 4]].map(([t, fam, g]) => ({ id: `touch-${t}-${fam}`, main: { family: fam, grade: g, touch: t }, folk: P })));
// 6. pairs for twin-blade fighters (the Twinfang's rule: the left hand is the exact mirror)
SETS.pair = [
  ['fangs', { family: 'fang', grade: 3 }, 'same'], ['daggers', { family: 'dagger', grade: 3 }, 'same'], ['kunai', { family: 'kunai', grade: 2 }, 'same'],
  ['karambits', { family: 'karambit', grade: 3 }, 'same'], ['kama', { family: 'sickle', grade: 3 }, 'same'],
  ['sword-catcher', { family: 'dagger', grade: 4 }, { family: 'parry', grade: 4 }], ['butcher', { family: 'cleaver', grade: 3 }, { family: 'kitchen', grade: 3 }],
  ['wrist-blades', { family: 'hidden', grade: 4 }, 'same'], ['katars', { family: 'push', grade: 3 }, 'same'], ['poison-pair', { family: 'stiletto', grade: 3, touch: 'poison' }, 'same'],
].map(([id, main, off]) => ({ id: `pair-${id}`, main, off, folk: P }));
