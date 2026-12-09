// Round 25, lane r25-wear: study sheets. Approved heroes beside round 24's pieces (from a copy of round 24's
// generators in docs/clips/r25-wear/r24js, git-ignored), all through the game renderer.
//   node tools/r25-wear/shots.mjs tools/r25-wear/study.mjs [filter]
import { folkSvg, BASE } from '../../docs/clips/r25-wear/r24js/folk.js';
import { wearHat } from '../../docs/clips/r25-wear/r24js/gear-hats.js';
import { dressSvg } from '../../docs/clips/r25-wear/r24js/gear-cloaks.js';
import { dressedSvg } from '../../docs/clips/r25-wear/r24js/gear-body.js';
const O = 'docs/clips/r25-wear/study/';
const base = folkSvg(BASE);
const hat = (item, grade, label) => ({ svg: wearHat(base, { item, grade }), label: label || `${item} ${grade}` });
const back = (item, label, o = {}) => ({ svg: dressSvg(BASE, { item, ...o }), label: label || item });
const body = (kind, grade, label, o = {}) => ({ svg: dressedSvg(BASE, { kind, grade, ...o }), label: label || `${kind} ${grade}` });
const hero = (h) => ({ hero: h });
const hair = (spec, label) => ({ svg: folkSvg({ ...BASE, ...spec }), label });
export default [
  { out: O + 'ref-heads.png', fn: 'side', spec: { title: 'Approved heroes: headwear', big: 3, cols: 6, items: ['warhelm', 'valkyrie', 'samurai', 'gladiator', 'haymaker', 'witch', 'crossbowman', 'archer', 'pirate', 'paladin', 'bearskin', 'oldguard'].map(hero) } },
  { out: O + 'r24-hats-a.png', fn: 'side', spec: { title: 'Round 24 headwear (a)', big: 3, cols: 6, items: [hat('horned', 1), hat('greathelm', 1), hat('kettle', 1), hat('nasal', 1), hat('pothelm', 1), hat('barbute', 1), hat('winged', 1), hat('kabuto', 1), hat('crown', 1), hat('circlet', 1), hat('hood', 1), hat('coif', 1)] } },
  { out: O + 'r24-hats-b.png', fn: 'side', spec: { title: 'Round 24 headwear (b)', big: 3, cols: 6, items: [hat('strawhat', 1), hat('farmhat', 1), hat('wizard', 1), hat('witch', 1), hat('tricorn', 1), hat('tophat', 1), hat('bandana', 1), hat('headband', 1), hat('turban', 1), hat('leathercap', 1), hat('furhat', 1), hat('peltHood', 1)] } },
  { out: O + 'ref-body.png', fn: 'side', spec: { title: 'Approved heroes: body and back', big: 3, cols: 6, items: ['paladin', 'dame', 'oldguard', 'bulwark', 'monk', 'cleric', 'necromancer', 'cultist', 'bearskin', 'samurai', 'archer', 'druid'].map(hero) } },
  { out: O + 'r24-back.png', fn: 'side', spec: { title: 'Round 24 back slot', big: 3, cols: 6, items: [back('cape'), back('short-cape'), back('royal-cape'), back('travel-cloak'), back('hooded-cloak', 'hood up', { hood: 'up' }), back('capelet'), back('wolf-pelt'), back('bear-pelt'), back('quiver'), back('longsword-back'), back('rucksack'), back('feather-wings')] } },
  { out: O + 'r24-body.png', fn: 'side', spec: { title: 'Round 24 body slot', big: 3, cols: 6, items: [body('linen', 1), body('vest', 0), body('robe', 0), body('padded', 1), body('leather', 1), body('mail', 0), body('scale', 1), body('plate', 1), body('plate', 3), body('samurai', 1), body('hide', 1), body('wizard', 0)] } },
  { out: O + 'r24-hair.png', fn: 'side', spec: { title: 'Round 24 hair and facial hair', big: 3, cols: 6, items: [hair({ hair: 'undercut' }, 'undercut'), hair({ hair: 'spiky' }, 'spiky'), hair({ hair: 'wild' }, 'wild mane'), hair({ hair: 'mullet' }, 'mullet'), hair({ hair: 'curlylong' }, 'curls'), hair({ hair: 'crownbun' }, 'top bun'), hair({ beard: 'pointed' }, 'pointed'), hair({ beard: 'spade' }, 'spade'), hair({ beard: 'bushy' }, 'bushy'), hair({ beard: 'wizard' }, 'wizard'), hair({ beard: 'full', tache: 'handlebar' }, 'handlebar'), hair({ beard: 'burnsides' }, 'burnsides')] } },
];
