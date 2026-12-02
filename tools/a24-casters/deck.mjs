// lane a24-casters: the draft Riffle deck (not sent): one board per family of casting gear, one per axis (material, grade,
// condition, decoration, school, mixes), and a short report.   node tools/a24-casters/deck.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../bases19/lib.mjs';
import { SETS } from './sets.mjs';
import { FAMILIES } from '../../js/gear-casters.js';
const IMG = (file) => `../../../docs/clips/a24-casters/${file}.png`;
const cut = (t, n) => (t.length <= n ? t : t.slice(0, n - 1).replace(/[ ,;:]+\S*$/, '') + '.');
const items = (set, list) => list.map((it) => ({ id: `${set}-${it.id}`, label: cut(it.name, 26), image: IMG(`${set}-${it.id}`), text: cut(it.text, 110) }));
const cards = [];
const FAM_TEXT = {
  wand: ['Wands', 'Short one-hand wands, from the amber wand up. Tick the ones that read at game size.'],
  rod: ['Rods', 'Longer, heavier one-hand rods with bigger heads.'],
  sceptre: ['Sceptres', 'Short ornate one-hand pieces: the Warlock\'s orb sceptre and its kin.'],
  staff: ['Staffs', 'Long staffs held like today\'s mages: shaft behind the shoulder, head past the fist.'],
  orb: ['Orbs', 'A ball sitting in the open hand; the mounting is the difference, not the colour.'],
  tome: ['Tomes', 'Books and a scroll in the off hand, seen from above.'],
  fetish: ['Fetishes', 'Small charms on a stick, or held in the fist, off hand.'],
  censer: ['Censers', 'A smoking pot swung on a short chain.'],
  symbol: ['Holy symbols', 'Held up in the off hand on a short handle.'],
  flask: ['Flasks', 'Glass held by the neck in the off hand.'],
};
const PICKS = { wand: ['amber', 'thorn', 'quill'], rod: ['lightning', 'serpent'], sceptre: ['orb', 'sun', 'horned'], staff: ['crook', 'skull', 'ringed', 'flake', 'curl'], orb: ['ringed', 'claw'], tome: ['open', 'chained'], fetish: ['doll', 'mask'], censer: ['thurible'], symbol: ['sun', 'hand'], flask: ['round', 'skullflask'] };
for (const fam of Object.keys(FAMILIES)) {
  const list = SETS.form.filter((it) => it.spec.family === fam);
  const [title, text] = FAM_TEXT[fam];
  cards.push({ id: `fam-${fam}`, kind: 'board', rarity: 'common', title, text: cut(text, 110),
    why: cut(`Each picture: the piece alone, held by the plain person, and at game size. All drawn at the good grade with no school. Tick what reads; mark what to rework.`, 300),
    pick: PICKS[fam].map((f) => `form-${fam}-${f}`), items: items('form', list) });
}
const AXES = [
  ['wandmat', 'Amber wand: materials', 'Your base weapon up a material ladder: twig, wood, bone, stone, copper, iron, silver, gold, crystal.', 'Material also changes a shape: twig bends and has knots, bone has knuckles, stone is in blocks, metal has bands, crystal is faceted.', ['wandmat-twig', 'wandmat-bone', 'wandmat-gold']],
  ['wandgrade', 'Amber wand: grades', 'Crude, plain, good, fine, legendary. Each step changes a shape: lashing, cup, claws, flanges.', 'Your rule: a grade step changes a shape seen from above, colour never counts. Crude is lashed and lumpy; fine grips the amber in claws; legendary adds flanges and a halo.', ['wandgrade-g0', 'wandgrade-g3']],
  ['staffgrade', 'Crystal staff: grades', 'The same five grades on a staff with a crystal set in it.', 'Good adds a cup and butt cap, fine adds side crystals and bands, legendary flanges and a halo.', ['staffgrade-g3']],
  ['crookgrade', 'Crook: grades', 'Grades on a head that is the staff itself: a band, a bell, a gold knob.', 'For built heads (crook, branch, quarterstaff) the grade adds fittings to the wood instead of a mount.', ['crookgrade-g3']],
  ['orbgrade', 'Orb sceptre: grades', 'The Warlock\'s sceptre at five grades.', 'Same steps as the wand, on a bigger orb.', ['orbgrade-g4']],
  ['cond', 'Condition', 'Whole, worn, cracked, splintered, mended, shattered, on one crystal staff.', 'Each shows as a shape: a chip, a bite out of the crystal, a snapped jagged end, splints and rope, shards hanging off.', ['cond-cracked', 'cond-splintered', 'cond-mended']],
  ['wandcond', 'Amber wand: condition', 'The same conditions on the base wand.', 'Cracked bites the amber, splintered snaps the back end, mended splints it, shattered breaks the amber.', ['wandcond-cracked']],
  ['decor', 'Decoration', 'Ten dressings on a plain branch: wraps, bands, runes, studs, ribbons, feathers, beads, charms, bells, gilt.', 'Hanging things (ribbons, feathers, beads, charms, bells) change the outline; the rest are marks on the shaft.', ['decor-ribbons', 'decor-feathers', 'decor-bells']],
  ['school', 'Schools on a staff', 'Sixteen schools on one crystal staff, each an effect with its own shapes.', 'Elemental (fire, frost, water, earth, air, lightning, plants), Radiant, Necromancy, Alchemy, Hexes, Demonic, Eldritch, Blood, Mind, Nature. Never a bare recolour: flames, ice crust, drips, pebbles, curls, bolts, vines, rays, wisps, bubbles, thread, horns, feelers, thorns, floating stones, leaves.', ['school-fire', 'school-frost', 'school-eldritch']],
  ['wandschool', 'Schools on the amber wand', 'The same sixteen touches on your base wand.', 'The touch is drawn round whatever head the item has, so any school goes on any piece.', ['wandschool-storm', 'wandschool-blood']],
  ['mix', 'Mixes', 'Any piece with any piece: sixteen builds a creator could make.', 'Family, form, material, grade, condition, decoration and school together, e.g. a crude twig with hex charms or a cracked demonic sceptre.', ['mix-hedge', 'mix-grave', 'mix-tide']],
];
for (const [set, title, text, why, pick] of AXES) cards.push({ id: `ax-${set}`, kind: 'board', rarity: 'uncommon', title: cut(title, 26), text: cut(text, 110), why: cut(why, 300), pick, items: items(set, SETS[set]) });
const total = SETS.form.length;
cards.push({ id: 'report', kind: 'report', rarity: 'rare', title: 'Casting gear pool', text: cut(`${total} forms in ten families, built in code; any material, grade, condition, decoration and school mix.`, 110),
  why: cut('Lifted from today\'s casters: the fire bowl, snowflake, storm fork, spine staff, light cradle, driftwood, curled staff, spirit stick, orb sceptre and vial. Not wired into the game. Pin what looks off.', 300),
  images: [IMG('mix-grave'), IMG('wandgrade-g0'), IMG('school-frost')] });
const deck = { title: 'Casting gear (round 24)', topic: 'art', stack: 'r24-assets', cards };
const out = path.join(ROOT, 'tools/riffle/decks/r24-a24-casters.json');
fs.writeFileSync(out, JSON.stringify(deck, null, 1) + '\n');
for (const c of cards) { if (c.title.length > 26 || c.text.length > 110 || (c.why || '').length > 300) console.log('LIMIT', c.id); for (const i of c.items || []) if (!fs.existsSync(path.join(ROOT, 'tools/riffle/decks', i.image))) console.log('MISSING', i.image); }
console.log(cards.length, 'cards ->', out);
