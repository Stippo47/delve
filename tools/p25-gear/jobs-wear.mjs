// Round 25 polish lane p25-gear: check sheets for the wear fixes, through tools/r25-wear/page.html (the game renderer).
//   WEAR_PORT=9124 P25_TAG=before|after node tools/r25-wear/shots.mjs tools/p25-gear/jobs-wear.mjs [filter]
import { folkSvg, BASE } from '../../js/folk.js';
import { wearHat } from '../../js/gear-hats.js';
import { dressSvg } from '../../js/gear-cloaks.js';
const T = process.env.P25_TAG || 'after', O = `docs/clips/p25-gear/wear-${T}/`;
const P = (o) => ({ ...BASE, ...o });
const BLONDES = [{ hairCol: 'blonde' }, { hair: 'long', body: 'feminine', hairCol: 'blonde' }, { hair: 'curly', hairCol: 'sandy' }, { hair: 'ponytail', hairCol: 'ginger' }];
const CROWNS = [{ item: 'crown', grade: 1 }, { item: 'crown', grade: 2 }, { item: 'crown', grade: 1, mat: 'silver' }];
const BIG_HAIR = [{ hair: 'afro', hairCol: 'black', skin: 'dark' }, { hair: 'afro', hairCol: 'umber', body: 'brute' }, { hair: 'curly', hairCol: 'chestnut' }, { hair: 'wild', hairCol: 'chestnut' }, { hair: 'long', body: 'feminine', hairCol: 'blonde' }, { hair: 'pigtails', body: 'young', hairCol: 'sandy' }, { hair: 'braids', body: 'feminine', hairCol: 'ginger' }, { hair: 'locs', hairCol: 'black', skin: 'dark' }];
const BRIMS = ['strawhat', 'felthat', 'wizard', 'kettle', 'nasal', 'horned', 'greathelm', 'leathercap', 'bandana'];
const CLOAK_FOLK = [{}, { hair: 'long', body: 'feminine', hairCol: 'blonde' }, { hair: 'afro', hairCol: 'black', skin: 'dark' }, { body: 'brute', hair: 'crop', hairCol: 'black', beard: 'full' }];
export default [
  { out: O + 'crowns-blonde.png', fn: 'side', spec: { title: 'Crowns on fair hair', big: 2.4, cols: 4, items: CROWNS.flatMap((c) => BLONDES.map((fk) => ({ svg: wearHat(folkSvg(P(fk)), c), label: `${c.mat || 'gold'} ${c.grade} / ${fk.hairCol}` }))) } },
  ...BRIMS.map((it) => ({ out: `${O}hair-under-${it}.png`, fn: 'side', spec: { title: `Big hair under: ${it}`, big: 2.4, cols: 8, items: BIG_HAIR.map((fk) => ({ svg: wearHat(folkSvg(P(fk)), { item: it }), label: `${fk.hair} ${fk.hairCol}` })) } })),
  { out: O + 'hooded-cloak.png', fn: 'side', spec: { title: 'Hooded cloak', big: 2.6, cols: 4, items: CLOAK_FOLK.map((fk) => ({ svg: dressSvg(P(fk), { item: 'hooded-cloak' }), label: fk.hair || 'base' })) } },
  { out: O + 'hood-cloth.png', fn: 'side', spec: { title: 'Hood: cloth, wool, linen (one dye)', big: 2.6, cols: 4, items: ['cloth', 'wool', 'linen', 'leather'].map((m) => ({ svg: wearHat(folkSvg(BASE), { item: 'hood', mat: m, col: 'green' }), label: m })) } },
  { out: O + 'hat-cloth.png', fn: 'side', spec: { title: 'Felt hat and pointed hat: felt, wool, cloth (one dye)', big: 2.6, cols: 5, items: [['felthat', 'felt'], ['felthat', 'wool'], ['wizard', 'felt'], ['wizard', 'cloth'], ['wizard', 'wool']].map(([it, m]) => ({ svg: wearHat(folkSvg(BASE), { item: it, mat: m, col: 'blue' }), label: `${it} ${m}` })) } },
];
