// lane a24-polearms: what the boards show, one entry per picture: { id, name, spec (the polearm), folk (the holder), text }
import { FAMILIES, MATERIALS, SHAFTS, CONDITIONS, DECOS, SCHOOLS, GRADES, MAP_PATHS } from '../../js/gear-polearms.js';
import { BASE } from '../../js/folk.js';
export const HOLDER = { ...BASE, hair: 'crop', hairCol: 'umber' };
const fam = (k) => FAMILIES[k];
export const SETS = {
  family: Object.keys(FAMILIES).map((k) => ({ id: k, name: fam(k).name, spec: { family: k } })),
  grade: ['spear', 'javelin', 'winged', 'pike', 'partisan', 'lance', 'gig', 'pitchfork', 'trident', 'harpoon', 'bill', 'halberd', 'glaive', 'naginata', 'warscythe', 'boar'].flatMap((k) => {
    const [a, b] = fam(k).grades; const out = [];
    for (let g = a; g <= b; g++) out.push({ id: `${k}-${g}`, name: `${fam(k).name}: ${GRADES[g].toLowerCase()}`, spec: { family: k, grade: g } });
    return out;
  }),
  material: Object.keys(MATERIALS).filter((m) => m !== 'wood').map((m) => ({ id: m, name: `Spear: ${MATERIALS[m].name.toLowerCase()}`, spec: { family: 'spear', grade: m === 'flint' || m === 'bone' || m === 'obsidian' ? 0 : 2, material: m } })),
  shaft: Object.keys(SHAFTS).map((s) => ({ id: s, name: `Shaft: ${SHAFTS[s].name.toLowerCase()}`, spec: { family: 'spear', shaft: s } })),
  condition: Object.keys(CONDITIONS).filter((c) => c !== 'whole').flatMap((c) => [{ id: c, name: `Spear: ${CONDITIONS[c].name.toLowerCase()}`, spec: { family: 'spear', condition: c } }]).concat([
    { id: 'fork-snapped', name: 'Pitchfork: snapped', spec: { family: 'pitchfork', condition: 'snapped' } },
    { id: 'halberd-chipped', name: 'Halberd: chipped', spec: { family: 'halberd', condition: 'chipped' } },
    { id: 'trident-bent', name: 'Trident: bent', spec: { family: 'trident', condition: 'bent' } },
    { id: 'glaive-broken', name: 'Glaive: broken half-shaft', spec: { family: 'glaive', condition: 'broken' } },
  ]),
  deco: Object.keys(DECOS).map((d) => ({ id: d, name: DECOS[d].name, spec: { family: d === 'pierced' || d === 'engraved' ? 'halberd' : 'spear', grade: d === 'pierced' ? 3 : 2, deco: [d] } })),
  school: Object.keys(SCHOOLS).map((s) => ({ id: s, name: `Trident: ${SCHOOLS[s].name.toLowerCase()} touch`, spec: { family: 'trident', grade: 3, school: s } })),
};
// finished pieces: mixes of every axis, the way a shop or a drop would name them
SETS.mix = [
  { id: 'tide-trident', name: 'Tide trident', spec: { family: 'trident', grade: 3, school: 'water', deco: ['bands'] }, text: 'Your example: a barbed trident with the water touch. Drips off every point, a run of water down the shaft.' },
  { id: 'ember-glaive', name: 'Ember glaive', spec: { family: 'glaive', grade: 3, school: 'fire', deco: ['tassel'], cloth: 'red' } },
  { id: 'frost-pike', name: 'Frost pike', spec: { family: 'pike', grade: 3, school: 'frost', deco: ['pennant'], cloth: 'blue' } },
  { id: 'storm-halberd', name: 'Storm halberd', spec: { family: 'halberd', grade: 3, school: 'storm', deco: ['banner'], cloth: 'purple' } },
  { id: 'holy-partisan', name: 'Radiant partisan', spec: { family: 'partisan', grade: 4, school: 'holy', deco: ['tassel'], cloth: 'white', material: 'gold' } },
  { id: 'shadow-naginata', name: 'Shadow naginata', spec: { family: 'naginata', grade: 3, school: 'shadow', deco: ['ribbons'], cloth: 'black' } },
  { id: 'venom-harpoon', name: 'Venom harpoon', spec: { family: 'harpoon', grade: 3, school: 'poison' } },
  { id: 'thorn-hayfork', name: 'Thorn hayfork', spec: { family: 'hayfork', grade: 1, school: 'nature' } },
  { id: 'old-pitchfork', name: "Grandad's pitchfork", spec: { family: 'pitchfork', grade: 2, condition: 'mended', deco: ['wrap'] } },
  { id: 'deserter-spear', name: "Deserter's spear", spec: { family: 'spear', grade: 1, condition: 'broken', deco: ['charms'] } },
  { id: 'tourney-lance', name: 'Tourney lance', spec: { family: 'lance', grade: 1, deco: ['pennant'], cloth: 'gold', shaft: 'birch' } },
  { id: 'hunter-javelin', name: "Hunter's javelin", spec: { family: 'javelin', grade: 3, material: 'flint', deco: ['feathers'] } },
  { id: 'obsidian-spear', name: 'Obsidian spear', spec: { family: 'spear', grade: 3, material: 'obsidian', shaft: 'black', deco: ['charms'] } },
  { id: 'bamboo-yari', name: 'Bamboo spear', spec: { family: 'spear', grade: 2, shaft: 'bamboo', deco: ['tassel'] } },
  { id: 'bronze-winged', name: 'Bronze winged spear', spec: { family: 'winged', grade: 3, material: 'bronze', shaft: 'oak', deco: ['ribbons'], cloth: 'green' } },
  { id: 'chipped-bill', name: 'Old war bill', spec: { family: 'bill', grade: 2, condition: 'chipped', shaft: 'oak' } },
  { id: 'master-halberd', name: 'Master halberd', spec: { family: 'halberd', grade: 4, deco: ['engraved', 'tassel'], cloth: 'red' } },
  { id: 'sea-gig', name: 'Reed fishing spear', spec: { family: 'gig', grade: 0, school: 'water', shaft: 'bamboo' } },
];
// the weapon map's in-between shapes, one picture per step along each path (pictures shared with the family set)
export const PATHS = MAP_PATHS;
