// lane a24-charms: what goes on the boards. Each entry: one picture. spec: one charm (shown alone and worn); specs:
// several worn at once (a kit), with folk: the person wearing them.
import { ITEMS, GRADES, MATS, GEMS, TOUCHES, CONDS } from '../../js/gear-charms.js';
const items = Object.entries(ITEMS).filter(([k]) => k !== 'hipskull').map(([k, I]) => ({ id: k, name: I.name, spec: { item: k, grade: 2 } }));
const ladder = (k) => GRADES.map((g, i) => ({ id: `${k}-${i}`, name: `${ITEMS[k].name}: ${g.toLowerCase()}`, spec: { item: k, grade: i } }));
export const SETS = {
  items,
  grades: ['pendant', 'sun', 'teeth', 'key', 'hoops', 'armcuff', 'pouch', 'lantern'].flatMap(ladder),
  mats: ['wood', 'bone', 'bronze', 'iron', 'silver', 'gold', 'crystal', 'obsidian'].map((m) => ({ id: m, name: `Medallion: ${MATS[m].name.toLowerCase()}`, spec: { item: 'medallion', mat: m, grade: 2 } })),
  gems: Object.keys(GEMS).map((g) => ({ id: g, name: `Pendant: ${GEMS[g].name.toLowerCase()}`, spec: { item: 'pendant', gem: g, grade: 2 } })),
  conds: Object.keys(CONDS).flatMap((c) => [{ id: `medallion-${c}`, name: `Medallion: ${CONDS[c].name.toLowerCase()}`, spec: { item: 'medallion', cond: c, grade: 2 } }, { id: `skull-${c}`, name: `Skull charm: ${CONDS[c].name.toLowerCase()}`, spec: { item: 'skull', cond: c, grade: 1 } }]),
  touches: Object.keys(TOUCHES).filter((t) => t !== 'none').map((t) => ({ id: t, name: `${TOUCHES[t].name} touch`, spec: { item: 'pendant', grade: 2, touch: t } })),
  kits: [
    { id: 'cleric', name: 'A village priest', folk: { body: 'old', hair: 'balding', hairCol: 'white', beard: 'long', cloth: 'flax' }, specs: [{ item: 'sun', grade: 3, touch: 'radiant' }, { item: 'book', grade: 2, side: 'l' }, { item: 'band', grade: 1 }] },
    { id: 'witch', name: 'A hedge witch', folk: { body: 'feminine', hair: 'long', hairCol: 'black', cloth: 'plum' }, specs: [{ item: 'eye', grade: 3, touch: 'occult' }, { item: 'flask', grade: 2, gem: 'emerald', side: 'r' }, { item: 'clawring', grade: 2 }, { item: 'nosering', grade: 1 }] },
    { id: 'shaman', name: 'A spirit talker', folk: { body: 'average', skin: 'brown', hair: 'braids', hairCol: 'black', cloth: 'moss' }, specs: [{ item: 'feathers', grade: 3, touch: 'spirit' }, { item: 'fetish', grade: 2, side: 'l' }, { item: 'beadwrist', grade: 1 }] },
    { id: 'noble', name: 'A minor noble', folk: { body: 'skinny', skin: 'pale', hair: 'slick', hairCol: 'blonde', cloth: 'woad' }, specs: [{ item: 'collar', grade: 3 }, { item: 'gemring', grade: 3, gem: 'sapphire' }, { item: 'studs', grade: 3 }] },
    { id: 'sailor', name: 'A sailor ashore', folk: { body: 'fat', skin: 'tan', hair: 'bald', beard: 'full', hairCol: 'ginger', cloth: 'grey' }, specs: [{ item: 'hoops', grade: 2 }, { item: 'coins', grade: 1 }, { item: 'hipflask', grade: 1, side: 'r' }] },
    { id: 'brute', name: 'A pit fighter', folk: { body: 'brute', skin: 'dark', hair: 'mohawk', hairCol: 'black', tunic: 'sleeveless', cloth: 'rust' }, specs: [{ item: 'teeth', grade: 3 }, { item: 'spikeband', grade: 3 }, { item: 'horn', grade: 1, side: 'l' }] },
    { id: 'gambler', name: 'A lucky gambler', folk: { body: 'young', hair: 'messy', hairCol: 'sandy', cloth: 'ochre' }, specs: [{ item: 'dice', grade: 2 }, { item: 'pouch', grade: 2, side: 'r' }, { item: 'charmwrist', grade: 2 }] },
    { id: 'mayor', name: 'A town mayor', folk: { body: 'fat', hair: 'crop', hairCol: 'grey', beard: 'chops', cloth: 'plum' }, specs: [{ item: 'office', grade: 3 }, { item: 'signet', grade: 2 }, { item: 'keyring', grade: 2, side: 'l' }] },
  ],
};
