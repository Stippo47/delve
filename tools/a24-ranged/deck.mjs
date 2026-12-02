// lane a24-ranged: the draft Riffle deck (not sent).  node tools/a24-ranged/deck.mjs -> tools/riffle/decks/r24-a24-ranged.json
import path from 'node:path';
import { ROOT, write } from './lib.mjs';
import { SETS } from './sets.mjs';
const img = (g, id) => `../../../docs/clips/a24-ranged/${g}-${id}.png`;
const short = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/[ ,;:]+\S*$/, '') + '…');
const board = (g, title, text, why, pick) => ({
  id: g, kind: 'board', rarity: 'rare', title, text, why, pick,
  items: SETS[g].map((it) => ({ id: it.id, label: short(it.name, 26), image: img(g, it.id), text: short(it.note[0].toUpperCase() + it.note.slice(1) + '.', 110) })),
});
const deck = {
  title: 'Ranged weapons and ammo', topic: 'art', stack: 'r24-assets', order: 6,
  cards: [
    { id: 'about', kind: 'report', rarity: 'uncommon', title: 'Ranged: 91 pieces', text: 'Bows, crossbows, slings, thrown weapons and their ammo, built from parts so any mix works.',
      why: 'Each picture: the piece alone, then held by the plain person, then at game size. A grade step changes a shape (a wrap, caps, finials, a stirrup); colour never does. A school touch is an effect on the weapon, never a recolour.',
      details: 'Families: crude bow, self bow (the Archer\'s), short bow, longbow, recurve, horn bow, great bow; hand, light and heavy crossbows, arbalest, repeater; rock, slingshot, sling, staff sling; throwing stars, bolas, boomerang, chakram, blowpipe. Arrows (11 heads, 4 fletchings), bolts (5), stones and shot (7). Other parts: 7 materials, 6 conditions, 7 decorations, 14 school touches.\n\nHeld the way today\'s archers hold theirs: the bow across the front, the arrow nocked on the string; the crossbow stock under the chin with both fists on it; the sling hanging from the right fist.\n\nNot in the game yet; it is for the unit creator.' },
    board('bows', 'Bows', 'From a bent stick to a great bow. The self bow is the Archer\'s, with its grade steps.', 'Grades: a wrapped grip (good), horn caps on the tips (fine), scroll finials (masterwork). Families differ by outline: short and deep, long and flat, curled tips, the horn bow\'s ears.', ['crude', 'self-plain', 'recurve-good', 'long-plain']),
    board('crossbows', 'Crossbows', 'Hand, light, heavy, arbalest, repeater. The heavy one is the Crossbowman\'s.', 'Held like the Crossbowman holds his: stock under the chin, both fists on it. Grades: a stirrup in front (good), prod caps and iron bands (fine), gold scrolls (masterwork).', ['light-crude', 'heavy-good', 'arbalest-fine', 'repeater-plain']),
    board('slings', 'Rocks and slings', 'Your base weapons, the rock and the slingshot, and the sling line.', 'The rock is a lump, a river stone or a knapped flint. The slingshot is drawn tipped forward so its Y shows from above. The sling is the Slinger\'s.', ['rock-crude', 'slingshot-crude', 'sling-plain']),
    board('thrown', 'Thrown and blown', 'Throwing stars, bolas, boomerangs, chakrams and blowpipes.', 'Each held in the right fist (the blowpipe in both), the left hand free. Grades change the shape: points on the stars, balls on the bolas, a hook or four arms on the boomerang, teeth on the chakram.', ['stars-plain', 'boomerang-fine', 'chakram-good']),
    board('arrows', 'Arrows', '11 heads and 3 fletchings. Held: nocked in the plain self bow.', 'At game size only the head shows past the fist, so the heads are drawn bold: wide, long, forked, round. The fletching shows on the arrow alone.', ['broadhead', 'swallow', 'fire', 'frost']),
    board('bolts', 'Bolts', 'Five crossbow bolts. Held: in the plain light crossbow.', 'Shorter and thicker than arrows, with stubby vanes.', ['quarrel', 'broad']),
    board('shot', 'Stones and shot', 'Seven stones and bullets for slings. Held: in the plain sling.', 'Small at game size, like the Slinger\'s stone today. The fire pot and the spiked shot read best.', ['lead', 'firepot']),
    board('materials', 'Materials', 'One bow in seven materials. Shape stays; colour and grain change.', 'You listed material as its own axis (wood, stone, copper, iron). These are not new designs: the same bow, made of something else. Bone has knuckles, bamboo nodes, horn ridges, steel is thinner.', ['yew', 'bone']),
    board('condition', 'Condition', 'Cracked, frayed, splinted, warped, snapped.', 'Each changes the outline: a splinter lifting, loose strands, a bound splint, a bent limb, a limb gone.', ['frayed', 'snapped']),
    board('deco', 'Decoration', 'Wraps, carvings, feathers, beads, gilt, fur, ribbons.', 'Any of them on any weapon, together or alone.', ['feathers', 'ribbons']),
    board('school', 'School touches', '14 touches on one bow, then on other weapons.', 'Effects on the weapon, never a recolour: flames on the tips and arrow, ice shards, drips, sparks, a vine, a glow. They sit where the weapon is, so they show at game size.', ['fire', 'frost', 'nature', 'storm']),
    board('mixes', 'Mixes', 'Any parts together: six full specs.', 'Family, grade, material, condition, decoration, touch and ammo all at once.', ['m1', 'm3']),
  ],
};
const out = path.join(ROOT, 'tools/riffle/decks/r24-a24-ranged.json');
write(out, JSON.stringify(deck, null, 1) + '\n');
for (const c of deck.cards) { const bad = [['title', 26], ['text', 110], ['why', 300]].filter(([k, n]) => c[k] && c[k].length > n); if (bad.length) console.log('TOO LONG', c.id, bad.map(([k]) => k)); if (c.pick && JSON.stringify(c.pick).length > 150) console.log('pick long', c.id); for (const it of c.items || []) if (it.label.length > 26 || (it.text || '').length > 110) console.log('item long', c.id, it.id); }
console.log('wrote', out, deck.cards.length, 'cards', deck.cards.reduce((n, c) => n + (c.items ? c.items.length : 0), 0), 'items');
