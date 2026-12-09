// my checking sheets (not for the designer): every item of a group held, at one size, game size under
import { ITEMS, kindOf } from './sets.mjs';
const HELD = { bow: [100, 166, 1.45], xbow: [112, 166, 1.45], hand: [138, 168, 1.45], side: [134, 166, 1.45], sling: [140, 172, 1.4], pipe: [100, 166, 1.45] };
const groups = [...new Set(ITEMS.map((i) => i.group))];
export default groups.map((g) => ({ out: `docs/clips/r25-ranged/_check/${g}.png`, fn: 'side', spec: { title: g, cell: 300, cols: 6, game: true,
  items: ITEMS.filter((i) => i.group === g).map((i) => ({ folk: i.spec, label: i.id, zoom: HELD[kindOf(i)] })) } }))
  .concat(groups.filter((g) => !['arrows', 'bolts', 'shot'].includes(g)).map((g) => ({ out: `docs/clips/r25-ranged/_check/${g}-alone.png`, fn: 'side', spec: { title: g + ' alone', cell: 300, cols: 6,
  items: ITEMS.filter((i) => i.group === g).map((i) => ({ item: i.spec, label: i.id, zoom: kindOf(i) === 'bow' || kindOf(i) === 'xbow' ? [100, 175, 1.2] : kindOf(i) === 'hand' ? [150, 175, 1.5] : kindOf(i) === 'sling' ? [160, 175, 1.4] : kindOf(i) === 'pipe' ? [100, 178, 1.6] : [155, 170, 1.6] })) } })))
  .concat([{ out: 'docs/clips/r25-ranged/_check/ammo-alone.png', fn: 'side', spec: { title: 'ammo alone', cell: 240, cols: 8, items: ITEMS.filter((i) => i.ammo).map((i) => ({ ammo: i.ammo, flat: true, label: i.id, zoom: [100, 100, i.ammo.family === 'shot' ? 3 : 2] })) } }]);
