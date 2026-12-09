// Round 25 lane r25-guard: the charm pool on the boards (one picture per item), ids as round 24's tools/a24-charms/sets.mjs
// where the item is kept. Cut in round 25: the claw necklace, the ear cuff, and at the hip the girdle book, bell,
// scroll case and belt skull (see docs/r25-guard.md).
import { ITEMS, GRADES, MATS, GEMS, CONDS } from '../../js/gear-charms.js';
const items = Object.entries(ITEMS).map(([k, I]) => ({ set: 'items', id: k, name: I.name, spec: { item: k, grade: 2 } }));
const ladder = (k) => GRADES.map((g, i) => ({ set: 'grades', id: `${k}-${i}`, name: `${ITEMS[k].name}: ${g.toLowerCase()}`, spec: { item: k, grade: i } }));
export const SETS = {
  items,
  grades: ['pendant', 'sun', 'teeth', 'key', 'hoops', 'armcuff', 'pouch', 'medal', 'collar'].flatMap(ladder),
  mats: ['wood', 'bone', 'bronze', 'iron', 'silver', 'gold', 'crystal', 'obsidian'].map((m) => ({ set: 'mats', id: m, name: `Medallion: ${MATS[m].name.toLowerCase()}`, spec: { item: 'medallion', mat: m, grade: 2 } })),
  gems: Object.keys(GEMS).map((g) => ({ set: 'gems', id: g, name: `Pendant: ${GEMS[g].name.toLowerCase()}`, spec: { item: 'pendant', gem: g, grade: 2 } })),
  conds: Object.keys(CONDS).flatMap((c) => [{ set: 'conds', id: `medallion-${c}`, name: `Medallion: ${CONDS[c].name.toLowerCase()}`, spec: { item: 'medallion', cond: c, grade: 2 } }]),
  kits: [
    { set: 'kits', id: 'cleric', name: 'A village priest', folk: { body: 'old', hair: 'balding', hairCol: 'white', beard: 'long', cloth: 'flax' }, specs: [{ item: 'sun', grade: 3 }, { item: 'pouch', grade: 1, side: 'l' }, { item: 'band', grade: 1 }] },
    { set: 'kits', id: 'shaman', name: 'A spirit talker', folk: { body: 'average', skin: 'brown', hair: 'braids', hairCol: 'black', cloth: 'moss' }, specs: [{ item: 'feathers', grade: 3 }, { item: 'fetish', grade: 2, side: 'l' }, { item: 'beadwrist', grade: 1 }] },
    { set: 'kits', id: 'noble', name: 'A minor noble', folk: { body: 'skinny', skin: 'pale', hair: 'slick', hairCol: 'blonde', cloth: 'woad' }, specs: [{ item: 'collar', grade: 3 }, { item: 'gemring', grade: 3, gem: 'sapphire' }, { item: 'studs', grade: 3 }] },
    { set: 'kits', id: 'sailor', name: 'A sailor ashore', folk: { body: 'fat', skin: 'tan', hair: 'bald', beard: 'full', hairCol: 'ginger', cloth: 'grey' }, specs: [{ item: 'hoops', grade: 2 }, { item: 'coins', grade: 1 }, { item: 'hipflask', grade: 1, side: 'r' }] },
    { set: 'kits', id: 'brute', name: 'A pit fighter', folk: { body: 'brute', skin: 'dark', hair: 'mohawk', hairCol: 'black', tunic: 'sleeveless', cloth: 'rust' }, specs: [{ item: 'teeth', grade: 3 }, { item: 'spikeband', grade: 3 }, { item: 'horn', grade: 1, side: 'l' }] },
    { set: 'kits', id: 'mayor', name: 'A town mayor', folk: { body: 'fat', hair: 'crop', hairCol: 'grey', beard: 'chops', cloth: 'plum' }, specs: [{ item: 'office', grade: 3 }, { item: 'signet', grade: 2 }, { item: 'keyring', grade: 2, side: 'l' }] },
  ],
};
export const POOL = Object.values(SETS).flat();
