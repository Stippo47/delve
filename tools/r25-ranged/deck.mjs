// Round 25 lane r25-ranged: the draft deck (not sent). node tools/r25-ranged/deck.mjs
import fs from 'node:fs';
import { ITEMS } from './sets.mjs';
const IMG = (f) => `../../../docs/clips/r25-ranged/${f}`;
const BOARDS = {
  bows: ['Bows, redone', 'The Archer\'s curve, thinner staves; every grip, cap and band laid along the limb.', 'Your notes: plain "too flat, a bit thick", good "doesn\'t align", masterwork "misalignments". Now the curve is the Archer\'s, lit like his, and each band is cut from the limb\'s own line, so it hugs it. Your picks kept: crude bow, masterwork.'],
  crossbows: ['Crossbows, redone', 'The Crossbowman\'s build: string straight behind the prod, a big bolt with its own outline.', 'Your notes: "string bending inwards", "tiny bolt", "render above hand?", "confusing". The string is straight now, the bolt is bigger, the hand crossbow sits over its fist. Arbalest and repeater cut: I could not make them read.'],
  slings: ['Rocks and slings', 'Your base weapons first: rock and slingshot. Stones bigger, each with its own outline.', 'The slingshot fork is wide and out in front now, so its Y shows past the fists. The sling is the Slinger\'s with a bigger stone. Staff sling cut.'],
  thrown: ['Thrown and blown', 'The star is the Ninja\'s, one in the fist at his size. Bolas, boomerang, chakram, blowpipe.', 'Your notes: stars "why outline pixelated, a bit small", "don\'t like how they are held, spread out". Now one star in front of the fist, as the Ninja holds his, at his size. Your picks kept: stars, bolas.'],
  arrows: ['Arrows, from the game\'s', 'Built on the arrow the game already flies: chevron fletch, slim shaft, triangle head.', 'Your notes: "small", "small fletch", "didn\'t use the base of the arrows in the game", "should be separate with own outline". The arrow is now its own part with its own outline over the bow, and rides with the drawing hand. Seven picks kept.'],
  bolts: ['Bolts', 'No tail, shorter than an arrow, a big head.', 'Your note on the quarrel: "Should be bolts, no tail. Slightly shorter." All four bolts now have no fletch.'],
  shot: ['Stones and shot', 'Bigger, each with its own outline in the pouch.', 'Your note: "too small, and don\'t have their own outline". Both fixed; spiked shot and cobble cut.'],
  materials: ['Materials', 'The plain self bow in seven materials. Mostly colour, by nature.', 'Yew and horn get a pale back painted along the limb; bamboo gets nodes. No shine on steel.'],
  condition: ['Condition', 'Cracked, frayed, splinted, snapped, on a bow and a crossbow.', 'The crack is painted along the limb and follows it. Warped cut: it read as a bad drawing.'],
  deco: ['Decoration', 'Beads, feathers, wraps, carvings, fur, gilt.', 'Your note on feathers: "weird placement and rotation". They now hang from cords a little in from the tips, trailing forward along the cord, away from the body. Beads kept (your pick).'],
  mixes: ['Mixes', 'Parts put together.', 'Only now that the parts are redone, as you said: "if all the pieces were good this could have potentially been cool".'],
};
const PICK = { bows: ['crude', 'self-master', 'self-plain'], crossbows: ['light', 'heavy'], slings: ['rock', 'slingshot', 'sling'], thrown: ['stars', 'stars-good', 'bolas', 'bolas-good'], arrows: ['field', 'bodkin', 'barbed', 'swallow', 'blunt', 'whistle', 'fletch-long'], bolts: ['quarrel', 'broad'], shot: ['pebble', 'lead'], materials: ['yew', 'horn'], condition: ['cracked', 'snapped'], deco: ['beads', 'feathers'], mixes: ['m1', 'm4'] };
const cards = [{ id: 'about', kind: 'report', rarity: 'uncommon', title: 'Ranged, done again', text: 'Every ranged piece redone and drawn by the game\'s own renderer. Ammo is its own part with its own outline.',
  why: 'Each picture: the piece alone (zoomed, its outline zoomed with it), on the plain person, then at game size next to the approved hero it copies. No baked effects: an anchor says where an animated effect goes.', images: [IMG('arena.png')] },
  { id: 'anchors', kind: 'report', rarity: 'common', title: 'Where effects attach', text: 'No flames or sparkles baked in. Each weapon says where an effect sits: a line and a point.', why: 'The line runs along the bow limbs or crossbow prod, the point is the arrow\'s or bolt\'s head. The animated effects come from the casters lane.', images: [IMG('anchors.png')] },
  { id: 'draw', kind: 'report', rarity: 'common', title: 'The arrow rides the hand', text: 'Drawing: the arrow moves back with the drawing hand, its outline over the bow.', why: 'A short film of the game pulling the hand back, as it does for the Archer.', videos: [IMG('film-draw-master-longflight.mp4')] }];
for (const [g, [title, text, why]] of Object.entries(BOARDS)) {
  const items = ITEMS.filter((i) => i.group === g).map((i) => ({ id: i.id, label: i.title.slice(0, 40), image: IMG(`${g}-${i.id}.png`), text: i.sub.slice(0, 110) }));
  cards.push({ id: g, kind: 'board', rarity: 'rare', title: title.slice(0, 26), text: text.slice(0, 110), why: why.slice(0, 300), pick: PICK[g] || [], items });
}
fs.writeFileSync('tools/riffle/decks/r25-r25-ranged.json', JSON.stringify({ title: 'Ranged weapons and ammo, redone', topic: 'art', stack: 'r25-art', order: 6, cards }, null, 1));
console.log(cards.length, 'cards');
