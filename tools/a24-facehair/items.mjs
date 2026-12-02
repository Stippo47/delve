// lane a24-facehair: what the boards show, one entry per picture: family, id, name, the spec, and a short note.
import { BASE, HAIRS, BEARDS, HAIR_MORE, GREYING, TACHES_LIST } from '../../js/folk.js';
const on = (spec) => ({ ...BASE, ...spec });
const NOTE = {
  undercut: 'Sides and back cut to the scalp, the long top swept over one side.', sidecut: 'A broad flat strip down the middle, the sides cut to the scalp.',
  spiky: 'Long sharp spikes standing off the head all round.', wild: 'A big tufty mane round the face, down to the shoulders.',
  quiff: 'Short sides, the front swept up into a big roll.', receding: 'Hairline far back at the temples, a peak in the middle.',
  tonsure: 'The monk’s ring: a bare crown, a band of hair all round.', combover: 'Balding, a few long strands laid across the top.',
  mullet: 'Short on top, long behind the ears to the shoulders.', fringe: 'Long and straight, a blunt fringe across the brow.',
  halfup: 'Long and loose, the top tied in a small knot.', curlylong: 'Long curls down both sides to the shoulders.',
  dreads: 'Thick ropes over the shoulders, metal cuffs on a few.', cornrows: 'Rows of tight braids from the brow straight back.',
  puffs: 'Tight curls pulled up into two round puffs.', crownbun: 'All pulled up into one bun on the crown.',
  twinbuns: 'Parted, a bun on each side of the crown.', braidcrown: 'Parted, a braid wound round the head like a crown.',
  sidebraid: 'One thick braid over the right shoulder.', vikingbraid: 'Sides cut, the top braided down the back with rings.',
  wrapped: 'A long tail bound with rings down its length.',
  heavystubble: 'Stubble grown dark, the upper lip too.', chinstrap: 'A thin line of beard along the jaw, ear to ear.',
  soulpatch: 'A small tuft under the lip.', goatlong: 'Long and narrow, from the chin only.', pointed: 'Trimmed close, coming to a point.',
  spade: 'Broad, with a flat square bottom.', cloud: 'Short, puffed out in round lobes along the jaw.', bushy: 'Big and untamed, wide past the cheeks.',
  jagged: 'Full, its bottom cut in sharp points.', twinbraid: 'A full beard ending in two ringed braids.', beaded: 'The long beard with metal beads on it.',
  wizard: 'Very long, narrowing to a point down the chest.', burnsides: 'Big bushy sideburns puffed out over the cheeks.',
  plain: 'The old moustache, now over any beard.', handlebar: 'Thick in the middle, the ends curled up.', walrus: 'Big and heavy, hanging over the mouth.',
  lobed: 'Puffed out in round lobes.', horseshoe: 'Down both sides of the mouth past the chin.', pencil: 'A thin line under the nose.',
  english: 'Waxed out straight into long points.', fumanchu: 'Thin, its ends hanging long below the chin.',
};
const newHairs = Object.keys(HAIRS).filter((k) => HAIRS[k].r24), newBeards = Object.keys(BEARDS).filter((k) => BEARDS[k].r24);
const darkLook = ['dreads', 'cornrows', 'puffs'];
export const ITEMS = [
  ...newHairs.map((k) => ({ fam: 'hair', id: k, name: HAIRS[k].name, note: NOTE[k], spec: on({ hair: k, hairCol: darkLook.includes(k) ? 'black' : 'brown', skin: darkLook.includes(k) ? 'brown' : 'fair' }) })),
  ...newBeards.map((k) => ({ fam: 'beard', id: k, name: BEARDS[k].name, note: NOTE[k], spec: on({ beard: k, hair: 'crop' }) })),
  ...Object.keys(TACHES_LIST).map((k) => ({ fam: 'tache', id: k, name: TACHES_LIST[k].name + ' moustache', note: NOTE[k], spec: on({ tache: k, hair: 'crop' }) })),
  ...Object.keys(HAIR_MORE).map((k) => ({ fam: 'colour', id: k, name: HAIR_MORE[k].name + (HAIR_MORE[k].dye ? ' (dye)' : ''), note: HAIR_MORE[k].dye ? 'A dye, kept apart: never rolled.' : 'A new natural colour.', spec: on({ hair: 'swept', hairCol: k, beard: 'scruff' }) })),
  ...Object.keys(GREYING).map((k) => ({ fam: 'grey', id: k, name: GREYING[k].name, note: 'Any hair colour, greyed this far (dark brown here).', spec: on({ hair: 'swept', hairCol: 'umber', beard: 'full', grey: k }) })),
  { fam: 'grey', id: 'beardcol', name: 'Beard its own colour', note: 'Dark brown hair, a ginger beard: the beard can differ.', spec: on({ hair: 'swept', hairCol: 'umber', beard: 'full', beardCol: 'ginger' }) },
  { fam: 'grey', id: 'beardgrey', name: 'Grey beard, dark hair', note: 'Black hair, a grey beard and moustache.', spec: on({ hair: 'crop', hairCol: 'black', beard: 'pointed', beardCol: 'grey', tache: 'pencil' }) },
  // mixes: the new pieces together, to show any mix works
  ...[
    ['viking', 'Viking', { hair: 'vikingbraid', beard: 'twinbraid', tache: 'lobed', hairCol: 'ginger', body: 'brute', skin: 'pale', tunic: 'sleeveless', jewels: ['armbands'] }],
    ['sage', 'Old sage', { hair: 'tonsure', beard: 'wizard', hairCol: 'white', body: 'old', skin: 'tan' }],
    ['general', 'Old general', { hair: 'receding', beard: 'burnsides', tache: 'walrus', hairCol: 'brown', grey: 'silver', body: 'fat', skin: 'fair' }],
    ['baron', 'Baron', { hair: 'slick', beard: 'chinstrap', tache: 'handlebar', hairCol: 'black', body: 'skinny', skin: 'olive' }],
    ['duelist', 'Duelist', { hair: 'undercut', beard: 'none', tache: 'english', hairCol: 'auburn', body: 'average', skin: 'fair' }],
    ['brawler', 'Brawler', { hair: 'sidecut', beard: 'heavystubble', hairCol: 'raven', body: 'brute', skin: 'dark', tunic: 'torn' }],
    ['dwarf', 'Dwarf', { hair: 'wild', beard: 'beaded', hairCol: 'copper', body: 'fat', skin: 'fair', metal: 'silver' }],
    ['mystic', 'Mystic', { hair: 'crownbun', beard: 'goatlong', tache: 'fumanchu', hairCol: 'black', grey: 'touch', body: 'skinny', skin: 'tan' }],
    ['huntress', 'Huntress', { hair: 'sidebraid', hairCol: 'strawberry', body: 'feminine', skin: 'pale', jewels: ['earrings'] }],
    ['dancer', 'Dancer', { hair: 'puffs', hairCol: 'black', body: 'feminine', skin: 'deep', jewels: ['studs'] }],
    ['lad', 'Village lad', { hair: 'mullet', hairCol: 'flaxen', body: 'young', skin: 'olive' }],
    ['rebel', 'Rebel', { hair: 'spiky', beard: 'soulpatch', hairCol: 'crimson', body: 'skinny', skin: 'slate' }],
  ].map(([id, name, s]) => ({ fam: 'mix', id, name, note: 'A mix of the new pieces.', spec: on(s) })),
];
// the six other people each item is also shown on (every build, a spread of skins)
export const PEOPLE = [
  { body: 'skinny', skin: 'olive', hair: 'crop', hairCol: 'black' }, { body: 'fat', skin: 'brown', hair: 'balding', hairCol: 'umber' },
  { body: 'brute', skin: 'deep', hair: 'shaved', hairCol: 'black' }, { body: 'feminine', skin: 'pale', hair: 'long', hairCol: 'blonde' },
  { body: 'old', skin: 'tan', hair: 'balding', hairCol: 'white' }, { body: 'young', skin: 'dark', hair: 'curly', hairCol: 'umber' },
];
// what of an item's spec goes onto the other people
export function onPerson(item, person) {
  const s = { ...BASE, ...person };
  if (item.fam === 'hair') s.hair = item.spec.hair;
  else if (item.fam === 'beard') s.beard = item.spec.beard;
  else if (item.fam === 'tache') s.tache = item.spec.tache;
  else if (item.fam === 'colour') { s.hairCol = item.spec.hairCol; s.beard = 'scruff'; if (s.hair === 'shaved' || s.hair === 'balding') s.hair = 'swept'; }
  else if (item.fam === 'grey') { for (const k of ['grey', 'beardCol', 'beard', 'tache']) if (item.spec[k]) s[k] = item.spec[k]; s.hairCol = item.spec.hairCol; }
  else { const { body, skin, tunic, cloth, jewels, ...rest } = item.spec; Object.assign(s, rest); }
  return s;
}
