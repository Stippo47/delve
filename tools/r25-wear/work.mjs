// Round 25, lane r25-wear: working sheets (my own checking pictures while redoing a pool), through the game renderer.
//   node tools/r25-wear/shots.mjs tools/r25-wear/work.mjs [filter]
import { folkSvg, BASE } from '../../js/folk.js';
import { wearHat, allHats, HEADWEAR } from '../../js/gear-hats.js';
const O = 'docs/clips/r25-wear/work/';
const base = folkSvg(BASE);
const hats = allHats().map((s) => ({ svg: wearHat(base, s), label: HEADWEAR[s.item].grades[s.grade] }));
const heads = ['warhelm', 'crossbowman', 'archer', 'haymaker'].map((h) => ({ hero: h }));
const out = [];
for (let i = 0; i < hats.length; i += 8) out.push({ out: `${O}hats-${i / 8 + 1}.png`, fn: 'side', spec: { title: 'Round 25 headwear (heroes shaded)', big: 2.6, cols: 6, items: heads.slice(0, 2).concat(hats.slice(i, i + 8), heads.slice(2)) } });
export default out;
import { dressSvg, allBacks, ITEMS } from '../../js/gear-cloaks.js';
const backs = allBacks().map((s) => ({ svg: dressSvg(BASE, s), label: ITEMS[s.item].grades[s.grade] }));
const backRefs = ['oldguard', 'paladin', 'archer', 'bearskin'].map((h) => ({ hero: h }));
for (let i = 0; i < backs.length; i += 8) out.push({ out: `${O}backs-${i / 8 + 1}.png`, fn: 'side', spec: { title: 'Round 25 back slot (heroes shaded)', big: 2.6, cols: 6, items: backRefs.slice(0, 2).concat(backs.slice(i, i + 8), backRefs.slice(2)) } });
import { dressedSvg, allBodies, KINDS } from '../../js/gear-body.js';
const bodies = allBodies().map((s) => ({ svg: dressedSvg(BASE, s), label: KINDS[s.kind].grades[s.grade] }));
const bodyRefs = ['paladin', 'cleric', 'bulwark', 'oldguard'].map((h) => ({ hero: h }));
for (let i = 0; i < bodies.length; i += 8) out.push({ out: `${O}bodies-${i / 8 + 1}.png`, fn: 'side', spec: { title: 'Round 25 body slot (heroes shaded)', big: 2.6, cols: 6, items: bodyRefs.slice(0, 2).concat(bodies.slice(i, i + 8), bodyRefs.slice(2)) } });
