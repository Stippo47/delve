// lane a24-polearms: the draft Riffle deck (tools/riffle/decks/r24-a24-polearms.json). Written here, NOT sent: the lead
// reviews, then sends.   node tools/a24-polearms/deck.mjs
import path from 'node:path';
import { ROOT, write } from '../bases19/lib.mjs';
import { SETS } from './sets.mjs';
import { FAMILIES, MAP_PATHS, GRADES, describe } from '../../js/gear-polearms.js';
const P = '../../../docs/clips/a24-polearms/';
const cut = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '.' : s);
const it = (set, x, text) => ({ id: x.id, label: x.name.slice(0, 40), image: `${P}${set}-${x.id}.png`, thumb: `${P}thumbs/${set}-${x.id}.png`, ...(text ? { text: cut(text, 110) } : {}) });
export const NOTE = {
  stick: "The shaft whittled to a point. Every spear starts here.", javelin: "The Huntress's slim leaf on a short thin shaft, held near the middle.", pilum: 'A long thin iron neck and a tiny point.',
  spear: "The Bulwark's kite head on a plain socket.", winged: "The Bulwark's own: the kite head over a bar of wings.", boar: 'A broad leaf and a lashed wooden peg across.',
  pike: 'Very long, a small narrow head, iron strips down the shaft.', partisan: 'A broad blade with two lobes at its foot.', oxtongue: 'One very wide, long, straight-sided blade.',
  ranseur: 'A spike with two side blades reaching forward.', corseque: 'A blade with two bat wings swept back.', lance: 'Thick at the hand, a cone guard over it, tapering to a small point.',
  gig: 'Thin barbed prongs bound round the shaft.', hayfork: 'A forked branch, two wooden tines.', pitchfork: "The Haymaker's fork: a bar, three tines.", milfork: 'Two long straight prongs and a side hook.',
  trident: 'Three barbed prongs off a bar.', harpoon: "The Harpooner's barbed head, the rope tied on.", boathook: 'A spike and a hook curling back.',
  billhook: "The hedger's hooked blade on a short staff.", bill: 'The billhook grown up: hook, top spike, back spike.', guisarme: 'A long curved blade, a thorn hooking back.', voulge: 'A cleaver blade tied to the pole at two rings.',
  bearded: "Halfway: a spear head with an axe's beard.", halberd: 'Spike on top, axe blade one side, fluke the other.', poleaxe: 'A short axe, a toothed hammer, a spike.', bardiche: 'A long crescent blade fixed low and high.',
  lochaber: 'A tall cleaver with a hook at its top.', longaxe: 'The axe end of the line: a broad head, no spike.', scythe: "The Granny's: a long crescent out to the side.",
  warscythe: 'The scythe blade turned to point forward.', fauchard: "A sickle's curve on a pole, a thorn behind.", glaive: 'A single-edged blade, a spur on its back.',
  naginata: 'A slender curved blade over a round guard.', guandao: 'A broad curved blade, a notched back, a curl.', lucerne: 'Spike, three-toothed hammer, curved fluke.',
};
const PATHNAME = {
  'spear-halberd-axe': ['Spear to halberd to axe', 'Your example, every step between: spear, spear with an axe beard, halberd, bardiche, long axe.'],
  'billhook-halberd': ['Billhook to halberd', "As history went: the hedger's billhook grew into the war bill and halberd, then poleaxe and hammer."],
  'fork-trident-harpoon': ['Fork to trident', 'Farm fork to military fork, the trident in the middle, harpoon and boat hook beyond.'],
  'stick-spear-pike': ['Stick to pike and lance', 'From a sharpened stick: javelin, spear, winged spear, pike, lance.'],
  'spear-broad': ['Broad spear heads', 'Spears whose head grows: boar spear, partisan, ox-tongue, then side blades.'],
  'scythe-glaive': ['Scythe to glaive', 'The farm scythe, its blade turned forward, then fauchard, glaive, naginata, crescent blade.'],
};
const fam = Object.fromEntries(SETS.family.map((x) => [x.id, x]));
const cards = [];
cards.push({ id: 'report', kind: 'report', rarity: 'rare', title: 'Polearms: the pool', text: '36 kinds of spear, fork, bill, halberd and scythe blade, each in grades, built in code so any mix works.',
  why: 'Every picture is one item: alone and large, then held by the plain base person close up and at game size. Grades change the shape (cord, socket, collar, iron strips, a new head), never the colour. Schools are effects on the head. Pin anything that would not read in a fight.',
  images: [`${P}mix-tide-trident.png`, `${P}family-halberd.png`] });
for (const [k, list] of Object.entries(MAP_PATHS)) {
  const [title, text] = PATHNAME[k];
  cards.push({ id: 'map-' + k, kind: 'board', rarity: 'uncommon', title, text: cut(text, 110),
    why: "The weapon map joins neighbours, so a unit moves weapon to weapon through the shapes between. Each step changes the head's outline seen from above, so they read apart at game size.",
    pick: list.slice(0, 3), items: list.map((id) => it('family', fam[id], NOTE[id])) });
}
for (const g of [...new Set(SETS.grade.map((x) => x.spec.family))]) {
  const items = SETS.grade.filter((x) => x.spec.family === g), F = FAMILIES[g];
  cards.push({ id: 'grades-' + g, kind: 'board', rarity: 'common', title: cut(`${F.name} grades`, 26), text: cut(`${F.name}, ${GRADES[F.grades[0]].toLowerCase()} to ${GRADES[F.grades[1]].toLowerCase()}: each step changes the shape.`, 110),
    why: 'Rough is lashed on with cord on a knobbly stick, crude a thick plain socket and a blunt head, plain the true head and a collar, fine adds iron strips down the shaft and a butt cap, master a new head outline and a stone in a flared collar.',
    pick: items.slice(-2).map((x) => x.id), items: items.map((x) => it('grade', x, describe(x.spec))) });
}
const simple = [
  ['condition', 'Worn and broken', 'Chipped, bent, cracked, mended with cord, snapped head, broken half-shaft.', 'Each is a shape: a bite out of the edge, the head turned, a splinter standing out, a cord wrap, a jagged end. Nothing is only made darker.', ['snapped', 'broken', 'mended']],
  ['deco', 'Decoration', 'Pennant, banner, tassel, ribbons, feathers, bands, leather grip, engraving, pierced holes, charms.', 'The cloth trails back along the shaft as it would when running forward. Engraving is a close-up thing; pierced holes and the cloth read small.', ['pennant', 'tassel', 'pierced']],
  ['school', 'School touches', 'The trident with each school as an effect: drips, flames, ice, sparks, light, smoke, poison, a vine.', 'You asked for the theme as an effect on the weapon, never a new colour. The head stays steel; the touch comes off its points and edges.', ['water', 'fire', 'storm']],
  ['material', 'Head materials', 'Flint, bone, obsidian (lashed on), bronze, iron, steel, gilded.', 'Material is its own pick beside the grade. Flint is knapped, bone ridged, obsidian glassy, so close up they differ in more than colour.', ['flint', 'bronze', 'obsidian']],
  ['shaft', 'Shafts', 'Ash, dark oak, birch, bamboo with nodes, black lacquer, iron.', 'Mostly colour, so these are a colour pick, not a grade. Bamboo has its nodes and birch its bark marks.', ['bamboo', 'black']],
  ['mix', 'Finished pieces', 'Mixes of everything, named as a shop or a drop would: Tide trident, Ember glaive, Storm halberd.', 'Any family, grade, material, condition, decoration and school go together. The Tide trident is your example: a barbed trident with the water touch.', ['tide-trident', 'storm-halberd', 'old-pitchfork']],
];
for (const [set, title, text, why, pick] of simple) cards.push({ id: set, kind: 'board', rarity: 'common', title, text: cut(text, 110), why, pick, items: SETS[set].map((x) => it(set, x, x.text || describe(x.spec))) });
cards.forEach((c, i) => {
  if (c.title.length > 26) throw new Error('title ' + c.title); if (c.text.length > 110) throw new Error('text ' + c.id); if (c.why.length > 300) throw new Error('why ' + c.id + ' ' + c.why.length);
  if ((Array.isArray(c.pick) ? c.pick.join(', ') : c.pick || '').length > 150) throw new Error('pick ' + c.id);
});
const deck = { title: 'Polearms and spears', topic: 'art', stack: 'r24-assets', order: 24, cards };
write(path.join(ROOT, 'tools/riffle/decks/r24-a24-polearms.json'), JSON.stringify(deck, null, 1));
console.log(cards.length, 'cards');
