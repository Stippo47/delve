// lane a24-cloaks: what the boards show. One entry = one picture. spec: the back item (js/gear-cloaks.js normalBack);
// folk: changes to the plain base person wearing it (default: the base itself).
import { ITEMS, itemName } from '../../js/gear-cloaks.js';
const fam = (f) => Object.entries(ITEMS).filter(([, g]) => g.family === f).map(([id]) => ({ id, name: itemName(id), spec: { item: id } }));
export const SETS = {
  capes: fam('cape'),
  cloaks: [...fam('cloak'), { id: 'hooded-cloak-up', name: 'Hooded cloak, hood up', spec: { item: 'hooded-cloak', hood: 'up' } }, { id: 'travel-cloak-up', name: 'Travel cloak, hood up', spec: { item: 'travel-cloak', hood: 'up' } }],
  mantles: fam('mantle'),
};
SETS.pelts = [...fam('pelt'), { id: 'wolf-pelt-down', name: 'Wolf pelt, head down the back', spec: { item: 'wolf-pelt', head: 'down' } }, { id: 'bear-pelt-down', name: 'Bear pelt, head down the back', spec: { item: 'bear-pelt', head: 'down' } }];
SETS.capes = SETS.capes.filter((it) => !/feather|raven/.test(it.id));
SETS.feathers = fam('cape').filter((it) => /feather|raven/.test(it.id)).concat([{ id: 'phoenix-cloak', name: 'Feather cloak, ember touch', spec: { item: 'feather-cloak', c1: '#C8502E', touch: 'ember' } }]);
SETS.scarves = fam('scarf');
SETS.quivers = fam('quiver');
SETS.scabbards = fam('scabbard');
SETS.packs = fam('pack');
SETS.banners = fam('banner');
SETS.wings = fam('wings');
// the spec's other axes, each on one item so only that axis changes
const on = (base, key, vals, nameOf) => vals.map((v) => ({ id: `${base.item}-${key}-${v}`, name: nameOf(v), spec: { ...base, [key]: v } }));
import { MATERIALS, CONDITIONS, TRIMS, PATTERNS, EMBLEMS, CLASPS, TOUCHES } from '../../js/gear-cloaks.js';
SETS.condition = on({ item: 'cape' }, 'condition', Object.keys(CONDITIONS), (v) => `Cape, ${CONDITIONS[v].toLowerCase()}`)
  .concat(on({ item: 'hooded-cloak' }, 'condition', ['torn', 'burnt'], (v) => `Hooded cloak, ${CONDITIONS[v].toLowerCase()}`));
SETS.material = on({ item: 'cape' }, 'material', Object.keys(MATERIALS), (v) => `Cape in ${MATERIALS[v].name.toLowerCase()}`);
SETS.decor = [
  ...on({ item: 'long-cape' }, 'trim', Object.keys(TRIMS).filter((t) => t !== 'none'), (v) => `Long cape, ${TRIMS[v].toLowerCase()}`),
  ...on({ item: 'long-cape', trim: 'band' }, 'pattern', Object.keys(PATTERNS).filter((t) => t !== 'none'), (v) => `Long cape, ${PATTERNS[v].toLowerCase()} band`),
  ...on({ item: 'long-cape' }, 'emblem', Object.keys(EMBLEMS).filter((t) => t !== 'none'), (v) => `Long cape, ${EMBLEMS[v].toLowerCase()} on the back`),
  ...on({ item: 'war-cape' }, 'clasp', Object.keys(CLASPS).filter((t) => t !== 'none'), (v) => `Pinned war cape, ${CLASPS[v].toLowerCase()}`),
];
SETS.touch = on({ item: 'long-cape' }, 'touch', Object.keys(TOUCHES).filter((t) => t !== 'none'), (v) => `Long cape, ${TOUCHES[v].toLowerCase()} on the hem`);
const BODIES = ['skinny', 'fat', 'brute', 'feminine', 'old', 'young'];
SETS.bodies = BODIES.flatMap((b) => [{ id: `cape-${b}`, name: `Cape on the ${b} build`, spec: { item: 'cape' }, folk: { body: b } }, { id: `hooded-${b}`, name: `Hooded cloak, hood up, ${b} build`, spec: { item: 'hooded-cloak', hood: 'up' }, folk: { body: b } }, { id: `bear-${b}`, name: `Bear pelt on the ${b} build`, spec: { item: 'bear-pelt' }, folk: { body: b } }, { id: `pack-${b}`, name: `Pack with bedroll, ${b} build`, spec: { item: 'bedroll-pack' }, folk: { body: b } }]);
SETS.hair = [['ponytail', 'cape'], ['long', 'hooded-cloak'], ['afro', 'hooded-cloak'], ['braids', 'tippet'], ['backbraid', 'quiver'], ['bun', 'wolf-pelt']].map(([h, it]) => ({ id: `${it}-${h}`, name: `${it.replace('-', ' ')}, ${h} hair`, spec: { item: it, hood: it === 'hooded-cloak' ? 'up' : undefined }, folk: { hair: h } }));
