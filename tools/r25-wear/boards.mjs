// Round 25, lane r25-wear: the pictures for the designer, all drawn by the game's renderer (tools/r25-wear/page.html).
//   node tools/r25-wear/shots.mjs tools/r25-wear/boards.mjs [filter]
// One item per picture (docs/clips/r25-wear/<pool>/<item>.png): the plain base person wearing it, large; a second
// person (another build and hair) wearing it, large; game size in four facings on a light and a dark floor; and a
// game-size line-up beside approved heroes. Plus before/after sheets (round 24 vs round 25) and one room per pool.
import { folkSvg, BASE, HAIRS, BEARDS, TACHES_LIST } from '../../js/folk.js';
import { wearHat, allHats, HEADWEAR } from '../../js/gear-hats.js';
import { dressSvg, allBacks, ITEMS } from '../../js/gear-cloaks.js';
import { dressedSvg, allBodies, KINDS } from '../../js/gear-body.js';
import * as O24 from '../../docs/clips/r25-wear/r24js/folk.js';
import * as H24 from '../../docs/clips/r25-wear/r24js/gear-hats.js';
import * as C24 from '../../docs/clips/r25-wear/r24js/gear-cloaks.js';
import * as B24 from '../../docs/clips/r25-wear/r24js/gear-body.js';
const D = 'docs/clips/r25-wear/';
const base = folkSvg(BASE), hero = (h) => ({ hero: h });
const OTHER = [{ body: 'feminine', hair: 'long', hairCol: 'blonde', skin: 'olive' }, { body: 'brute', hair: 'crop', hairCol: 'black', skin: 'brown', beard: 'full' }, { body: 'old', hair: 'balding', hairCol: 'white', skin: 'pale', beard: 'long' }, { body: 'skinny', hair: 'ponytail', hairCol: 'ginger', skin: 'fair' }, { body: 'fat', hair: 'curly', hairCol: 'umber', skin: 'dark', beard: 'scruff' }];
const otherOf = (i) => ({ ...BASE, ...OTHER[i % OTHER.length] });
const out = [];
const item = (dir, id, title, sub, worn, worn2, line, label2) => out.push({ out: `${D}${dir}/${id}.png`, fn: 'item', spec: { title, sub, S: 520, big: [{ svg: worn, label: 'the plain base person' }, { svg: worn2, label: label2 }], game: { svg: worn }, lineup: line.slice(0, 2).map(hero).concat([{ svg: worn, label: 'new' }], line.slice(2).map(hero)) } });
const desc = (o) => `${o.body || 'average'} build, ${o.hair}`;

// headwear
allHats().forEach((s, i) => { const it = HEADWEAR[s.item], o = OTHER[i % OTHER.length];
  item('hats', `${s.item}-${s.grade}`, it.grades[s.grade], `Headwear: ${it.name}, step ${s.grade + 1} of ${it.grades.length}. Round 25, lane r25-wear.`, wearHat(base, s), wearHat(folkSvg(otherOf(i)), s), ['warhelm', 'haymaker', 'crossbowman', 'archer'], desc(o)); });
// back
allBacks().forEach((s, i) => { const it = ITEMS[s.item], o = OTHER[(i + 1) % OTHER.length];
  item('back', `${s.item}-${s.grade}`, it.grades[s.grade], `Back slot: ${it.name}, step ${s.grade + 1} of ${it.grades.length}. Round 25, lane r25-wear.`, dressSvg(BASE, s), dressSvg(otherOf(i + 1), s), ['oldguard', 'archer', 'paladin', 'bearskin'], desc(o)); });
// body
allBodies().forEach((s, i) => { const k = KINDS[s.kind], o = OTHER[(i + 2) % OTHER.length];
  item('body', `${s.kind}-${s.grade}`, k.grades[s.grade], `Body slot: ${k.name}, step ${s.grade + 1} of ${k.grades.length}. Round 25, lane r25-wear.`, dressedSvg(BASE, s), dressedSvg(otherOf(i + 2), s), ['paladin', 'cleric', 'bulwark', 'monk'], desc(o)); });
// hair and facial hair (round 24's keepers): on the base person (another colour so it isn't the base's bowl), and on another
const hairOn = (o) => folkSvg({ ...BASE, ...o });
Object.keys(HAIRS).filter((k) => HAIRS[k].r24).forEach((k, i) => { const o = OTHER[i % OTHER.length];
  item('hair', `hair-${k}`, HAIRS[k].name, 'Hair style (round 24, kept and checked in round 25).', hairOn({ hair: k, hairCol: 'chestnut' }), hairOn({ ...o, hair: k }), ['marksman', 'warhelm', 'grandpa', 'dame'], `${o.body} build, ${o.hairCol}`); });
Object.keys(BEARDS).filter((k) => BEARDS[k].r24).forEach((k, i) => { const o = OTHER[(i + 1) % OTHER.length];
  item('hair', `beard-${k}`, BEARDS[k].name, 'Beard (round 24, kept and checked in round 25).', hairOn({ hair: 'crop', beard: k, hairCol: 'umber', beardCol: 'chestnut' }), hairOn({ ...o, beard: k }), ['marksman', 'warhelm', 'grandpa', 'dame'], `${o.body} build, ${o.hairCol}`); });
Object.keys(TACHES_LIST).forEach((k, i) => { const o = OTHER[(i + 2) % OTHER.length];
  item('hair', `tache-${k}`, TACHES_LIST[k].name + ' moustache', 'Moustache, over any beard or none (round 24, kept and checked in round 25).', hairOn({ hair: 'crop', tache: k, hairCol: 'umber', beardCol: 'chestnut' }), hairOn({ ...o, tache: k, beard: 'full' }), ['marksman', 'warhelm', 'grandpa', 'dame'], `${o.body} build, over a full beard`); });

// before and after: round 24 (from a copy of its generators) beside round 25, same scale, through the same renderer
const b24 = O24.folkSvg(O24.BASE);
const pair = (a, b, la, lb) => [{ svg: a, label: 'r24 ' + la }, { svg: b, label: 'r25 ' + lb }];
const cmp = (id, title, pairs) => out.push({ out: `${D}compare/${id}.png`, fn: 'side', spec: { title, big: 2.4, cols: 6, items: pairs.flat() } });
cmp('hats', 'Headwear: round 24 (left of each pair) and round 25', [
  pair(H24.wearHat(b24, { item: 'horned', grade: 1 }), wearHat(base, { item: 'horned', grade: 1 }), 'horned helm', 'horned helm'),
  pair(H24.wearHat(b24, { item: 'pothelm', grade: 1 }), wearHat(base, { item: 'nasal', grade: 0 }), 'pot helm', 'iron cap'),
  pair(H24.wearHat(b24, { item: 'kettle', grade: 1 }), wearHat(base, { item: 'kettle', grade: 0 }), 'kettle hat', 'kettle hat'),
  pair(H24.wearHat(b24, { item: 'crown', grade: 1 }), wearHat(base, { item: 'crown', grade: 1 }), 'crown', 'crown'),
  pair(H24.wearHat(b24, { item: 'hood', grade: 1 }), wearHat(base, { item: 'hood', grade: 1 }), 'hood', 'hood'),
  pair(H24.wearHat(b24, { item: 'wizard', grade: 1 }), wearHat(base, { item: 'wizard', grade: 1 }), 'wizard hat', 'wizard hat')]);
cmp('back', 'Back slot: round 24 (left of each pair) and round 25', [
  pair(C24.dressSvg(O24.BASE, { item: 'cape' }), dressSvg(BASE, { item: 'cape' }), 'cape', 'cape'),
  pair(C24.dressSvg(O24.BASE, { item: 'royal-cape' }), dressSvg(BASE, { item: 'cape', grade: 2 }), 'royal cape', 'trimmed cape'),
  pair(C24.dressSvg(O24.BASE, { item: 'wolf-pelt' }), dressSvg(BASE, { item: 'fur-mantle' }), 'wolf pelt', 'fur mantle'),
  pair(C24.dressSvg(O24.BASE, { item: 'capelet' }), dressSvg(BASE, { item: 'capelet', grade: 1 }), 'capelet', 'capelet'),
  pair(C24.dressSvg(O24.BASE, { item: 'longsword-back' }), dressSvg(BASE, { item: 'sword-back' }), 'sword', 'sword'),
  pair(C24.dressSvg(O24.BASE, { item: 'rucksack' }), dressSvg(BASE, { item: 'pack', grade: 1 }), 'rucksack', 'pack')]);
cmp('body', 'Body slot: round 24 (left of each pair) and round 25', [
  pair(B24.dressedSvg(O24.BASE, { kind: 'robe', grade: 0 }), dressedSvg(BASE, { kind: 'robe', grade: 0 }), 'robe', 'robe'),
  pair(B24.dressedSvg(O24.BASE, { kind: 'padded', grade: 1 }), dressedSvg(BASE, { kind: 'padded' }), 'padded coat', 'padded coat'),
  pair(B24.dressedSvg(O24.BASE, { kind: 'leather', grade: 1 }), dressedSvg(BASE, { kind: 'leather', grade: 1 }), 'leather', 'leather'),
  pair(B24.dressedSvg(O24.BASE, { kind: 'mail', grade: 0 }), dressedSvg(BASE, { kind: 'mail' }), 'mail', 'mail'),
  pair(B24.dressedSvg(O24.BASE, { kind: 'plate', grade: 1 }), dressedSvg(BASE, { kind: 'plate', grade: 1 }), 'knight plate', 'knight plate'),
  pair(B24.dressedSvg(O24.BASE, { kind: 'plate', grade: 3 }), dressedSvg(BASE, { kind: 'plate', grade: 2 }), 'legendary plate', 'fine plate')]);

// rooms: the new pieces at game size, standing with approved heroes
const room = (id, theme, figs, heroes) => { const units = []; figs.forEach((svg, i) => units.push({ svg, x: 150 + i * 100, y: 200 + (i % 2) * 70, face: 90 })); heroes.forEach((h, i) => units.push({ hero: h, x: 200 + i * 110, y: 340 + (i % 2) * 40, face: 90 })); out.push({ out: `${D}rooms/${id}.png`, fn: 'arena', spec: { theme, W: 620, H: 494, zoom: 0.8, units } }); };
room('hats', 'crypt', [wearHat(base, { item: 'horned', grade: 1 }), wearHat(folkSvg(otherOf(0)), { item: 'hood', grade: 2 }), wearHat(folkSvg(otherOf(1)), { item: 'kettle', grade: 0 }), wearHat(folkSvg(otherOf(3)), { item: 'wizard', grade: 1 })], ['warhelm', 'archer', 'crossbowman']);
room('back', 'crypt', [dressSvg(BASE, { item: 'cape', grade: 1 }), dressSvg(otherOf(0), { item: 'quiver', grade: 1 }), dressSvg(otherOf(1), { item: 'shield-back' }), dressSvg(otherOf(3), { item: 'hooded-cloak' })], ['oldguard', 'archer', 'paladin']);
room('body', 'crypt', [dressedSvg(BASE, { kind: 'plate', grade: 1 }), dressedSvg(otherOf(0), { kind: 'robe', grade: 1 }), dressedSvg(otherOf(1), { kind: 'leather', grade: 1 }), dressedSvg(otherOf(3), { kind: 'padded' })], ['paladin', 'cleric', 'bulwark']);
room('hair', 'crypt', [hairOn({ hair: 'wild', hairCol: 'chestnut', beard: 'bushy' }), hairOn({ ...OTHER[0], hair: 'twinbuns' }), hairOn({ ...OTHER[1], hair: 'vikingbraid', beard: 'twinbraid' }), hairOn({ ...OTHER[2], beard: 'wizard' })], ['warhelm', 'grandpa', 'dame']);
export default out;
