// lane r25-casters: the draft deck (not sent): node tools/r25-casters/deck.mjs -> tools/riffle/decks/r25-r25-casters.json
import fs from 'node:fs';
import { SETS } from './sets.mjs';
import { SCHOOLS, FAMILIES } from '../../js/gear-casters.js';
const C = '../../../docs/clips/r25-casters/', FX = '../../../docs/clips/p25-fx/fx/', img = (set, id) => C + `${set}-${id}.png`; // (round 25 polish, lane p25-fx: FX, the effect films, are p25-fx's)
const items = (set, list) => list.map((x) => ({ id: `${set}-${x.id}`, label: x.name.length > 30 ? x.name.slice(0, 30) : x.name, image: img(set, x.id), text: x.text.slice(0, 110) }));
const board = (id, title, text, why, set, list, pick) => ({ id, kind: 'board', rarity: 'common', title, text, why, pick: pick.map((p) => `${set}-${p}`), items: items(set, list) });
const PICK = JSON.parse(fs.readFileSync(new URL('./picks.json', import.meta.url), 'utf8'));
const cards = [];
cards.push({ id: 'report', kind: 'report', rarity: 'rare', title: 'Casting gear, redone', text: 'Every round 24 note fixed; effects are now animated, over the sprite, not painted in.',
  why: 'Drawn by the game renderer. No line highlights or glints; settings are one moulded piece over the focus; crystals are one faceted form; the amber is lumpy and grown over the stick. School touches, sparks, smoke and flames are now fx-touch effects.',
  parts: [
    { id: 'amber', title: 'Amber wand', text: 'Lumpy lobes grown over the stick end, the stick seen through it. Sparks are an effect now.', images: [img('wandmat', 'twig'), FX + 'idle-amber.png'] },
    { id: 'settings', title: 'Grades', text: 'One moulded cup; prongs grow out of it; the orb sits in it like a gibbous.', images: [img('wandgrade', 'g3'), img('orbgrade', 'g3'), img('staffgrade', 'g2')] },
    { id: 'held', title: 'Held items', text: 'Off-hand things bigger, held by an edge or a handle, running forward from the fist.', images: [img('form', 'symbol-sun'), img('form', 'fetish-doll'), img('form', 'tome-book')] },
    { id: 'fx', title: 'Animated touches', text: 'Each school moves its own way; polished, seamless loops. On a staff and a sword.', videos: [FX + 'school-hex.mp4', FX + 'school-occult.mp4'] },
  ] });
cards.push(board('wandmat', 'Amber wand: materials', 'The base weapon up its material ladder. Handles kept; the amber redone.', 'Your note: handles decent, the merge with the amber not, the amber too simple and not lumpy. Now the lump is several lobes grown over the stick end, the stick showing through it. Tick what reads.', 'wandmat', SETS.wandmat, PICK.wandmat));
cards.push(board('wandgrade', 'Amber wand: grades', 'Crude to legendary. One moulded setting; straighter sticks as the grade rises.', 'Crude was off centre: centred now. Fine had separate metal arms: the cup and prongs are one piece. Legendary is scrollwork off the cup, no floating halo or shards.', 'wandgrade', SETS.wandgrade, PICK.wandgrade));
cards.push(board('wandcond', 'Amber wand: condition', 'Redone: cracked, splintered, mended, shattered.', 'Cracks are painted flat; mended is one strip of cloth; shattered has half the lump gone with nothing floating.', 'wandcond', SETS.wandcond, PICK.wandcond));
cards.push(board('staffgrade', 'Crystal staff: grades', 'One clean faceted crystal; the setting goes over its base.', 'Crude was off centre: the bend now comes back to the axis under the head. Good: the collar sits over the crystal. Fine: prongs out of the same cup.', 'staffgrade', SETS.staffgrade, PICK.staffgrade));
cards.push(board('crookgrade', 'Crook: grades', 'Redone. Each grade changes the hook itself, not a colour.', 'Crude: a bent branch tied back. Plain: a carved hook. Good: a ferrule and a capped tip. Fine: the hook rolls into a scroll, its edge sheathed. Legendary: the whole curve sheathed, a crest off it.', 'crookgrade', SETS.crookgrade, PICK.crookgrade));
cards.push(board('orbgrade', 'Orb sceptre: grades', 'The orb now sits in its cup; the middle arm is gone.', 'Your note: indent the top like a gibbous so it sits in the collar, the middle arm shorter so it does not block the eye, the arms merged. All three done.', 'orbgrade', SETS.orbgrade, PICK.orbgrade));
cards.push(board('cond', 'Condition', 'Worn and cracked kept; mended made simple.', 'Mended was too detailed: one strip of cloth now. Splintered shows at the staff end past the shoulder.', 'cond', SETS.cond, PICK.cond));
cards.push(board('decor', 'Decoration', 'Redone, on a crystal staff. On a staff it sits on the top end, where it shows.', 'Round 24 put it where the fist and body hid it. Now it is on the end that sticks out past the shoulder, bigger, and runes and gilt are flat paint.', 'decor', SETS.decor, PICK.decor));
const fams = Object.keys(FAMILIES);
for (const fam of fams) {
  const list = SETS.form.filter((x) => x.spec.family === fam);
  cards.push(board('fam-' + fam, FAMILIES[fam].name + 's', `Every ${FAMILIES[fam].name.toLowerCase()} form at the good grade, redone.`, 'Each picture: the item alone, held by the plain person, an approved hero beside it at the same scale, then game size. No baked effects; what an item does is an animated effect over it.', 'form', list, PICK['fam-' + fam] || []));
}
cards.push(board('mix', 'Mixes', 'Any piece with any piece, as a creator would put them together.', 'Schools here only colour the focus; their effect is the animated touch (see the films card).', 'mix', SETS.mix, PICK.mix));
const S = Object.keys(SCHOOLS).filter((k) => k !== 'none');
cards.push({ id: 'schools', kind: 'board', rarity: 'rare', title: 'School touches, polished', text: 'Polished: each school on a staff and a sword, close up and game size. Seamless 6 s loops.', why: 'Hexes, Demonic, Eldritch and Nature remade with their own motion: marks written on then cracking, horned flames snapping, feelers and a darting eye, a vine that blooms. Rings gone from Mind, Water, Air. Nothing fades see-through now.',
  pick: PICK.schools.map((k) => 'school-' + k),
  items: S.map((k) => ({ id: 'school-' + k, label: SCHOOLS[k].name, video: FX + `school-${k}.mp4`, text: (PICK.schoolNotes[k] || '').slice(0, 110) })).concat([
    { id: 'idle', label: 'Sparks, smoke, candle', video: FX + 'idle-amber.mp4', text: "The amber wand's weak sparks, a censer's smoke (solid puffs now), the lantern's candle, the fire bowl." },
    { id: 'axe', label: 'On an axe', video: FX + 'on-axe-wand.mp4', text: 'The same system on an axe (anchor worked out from its picture) and the amber wand.' },
  ]) });
const deck = { title: 'Casting gear (round 25)', topic: 'art', stack: 'r25-art', cards };
fs.writeFileSync(new URL('../riffle/decks/r25-r25-casters.json', import.meta.url), JSON.stringify(deck, null, 1));
console.log(cards.length, 'cards');
