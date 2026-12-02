// lane a24-blunt: the draft Riffle deck (not sent). One board per family, boards for the other axes, one report card.
//   node tools/a24-blunt/deck.mjs  -> tools/riffle/decks/r24-a24-blunt.json
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../bases19/lib.mjs';
import { FAMILIES, bluntName } from '../../js/gear-blunt.js';
import { ITEMS } from './items.mjs';

const img = (id) => `../../../docs/clips/a24-blunt/${id}.png`;
const cut = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).trimEnd() + '…');
const item = (it, label, text) => ({ id: it.id, label: cut(label, 26), image: img(it.id), text: cut(text, 110) });
const byId = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

// what each family's board says, and my favourites in it
const FAM = {
  stick: ['The stick, your first base weapon', 'Twig to shillelagh: each step a new outline (shoot, knots, lumps, a burl, a root knob).', ['stick-1', 'stick-4']],
  cudgel: ['Cudgels: the short heavy stick', 'Log stub, tapered cudgel, a carved bulb, a lead cap.', ['cudgel-2']],
  club: ['The club, your second base', "Branch, hewn, smooth (Bearskin's shape), war club, knotted great club.", ['club-0', 'club-3']],
  spiked: ['Spiked clubs', 'Bent nails, rows of spikes, then long spikes and a band.', ['spiked-1']],
  bone: ['Bone clubs', 'A thighbone, then an ogre bone with lashed fangs.', ['bone-0']],
  mace: ['Maces', "Knobkerrie, ball, knobbed, flanged (Tower's), winged.", ['mace-0', 'mace-3']],
  star: ['Morning stars', 'A nailed wooden ball, an iron star, a great star with a top spike.', ['star-1']],
  flail: ['Flails', "Grain flail, ball and chain, spiked (Berserker's), twin, triple.", ['flail-0', 'flail-2']],
  hammer: ['Hammers', "Mallet, smith's hammer, war hammer (Griffon's), Warhelm's, lucerne.", ['hammer-1', 'hammer-3']],
  pick: ['War picks', "Miner's pick, war pick, crow's beak.", ['pick-1']],
  maul: ['Mauls (two hands)', 'Sledgehammer, banded maul, great hammer.', ['maul-0']],
  staff: ['Staves (two hands)', 'A rough pole, a shod quarterstaff, an iron-capped war staff.', ['staff-1']],
  greatclub: ['Great clubs (two hands)', 'A whole young trunk, then an ogre club.', ['greatclub-0']],
  pin: ['Rolling pins', 'A plain pin, then a handled one.', ['pin-1']],
  pan: ['Frying pans', "Skillet, the Chef's pan, a cast pan with spouts.", ['pan-1']],
  tenderizer: ['Meat mallet', 'A kitchen hammer with toothed faces.', ['tenderizer-0']],
};
const cards = [];
cards.push({ id: 'report', kind: 'report', rarity: 'rare', title: 'Blunt weapons: the pool', text: '54 shapes in 16 families, each in any material, wear, trim and school touch.',
  why: 'Built from code so any mix works, lifted from the clubs, maces, hammers, flail and pan the heroes hold today. Each picture: the weapon alone, then held by the plain person at game size.',
  details: 'Every step up a family changes the outline seen from above; colour is never a step. On the stick and the club (your base weapons) the material is what is fitted to the wood: a lashed stone, bone teeth, a bronze, iron or gold cap. A school touch is an effect on the head (flames and embers, a glow, crackling bolts, a crust of rock, ice), never a recolour. Nothing is wired into the game yet.' });
for (const [fam, F] of Object.entries(FAMILIES)) {
  const [title, text, pick] = FAM[fam];
  cards.push({ id: fam, kind: 'board', rarity: 'uncommon', title: cut(title, 26), text: cut(text, 110), why: cut(`${F.grades.length} steps, each a new shape seen from above. Pictures: alone, then held at game size.`, 300),
    pick, items: F.grades.map((g, i) => item(byId[`${fam}-${i}`], `${i + 1} ${g.name}`, g.note)) });
}
const axis = (id, title, text, why, prefix, pick) => {
  const its = ITEMS.filter((i) => i.id.startsWith(prefix));
  cards.push({ id, kind: 'board', rarity: 'uncommon', title: cut(title, 26), text: cut(text, 110), why: cut(why, 300), pick, items: its.map((it) => item(it, bluntName(it.spec), it.why || '')) });
};
axis('materials', 'Material levels', 'Stick and club take fittings; maces and hammers change head.', 'Your base weapons: rough wood, wood, dark oak, then stone lashed on, bone teeth, a bronze, iron, steel or gold cap. A stone head is a chipped lump, a bone head a knuckle of lobes.', 'mat-', ['mat-club-stone', 'mat-club-iron', 'mat-mace-stone']);
axis('wear', 'Wear and damage', 'Cracked, splintered, bent, dented, chipped.', 'Damage is cut out of the outline (bites, dents, a split end) or bends the haft, so it reads at game size, not just a line drawn on.', 'cond-', ['cond-club-splintered', 'cond-stick-bent']);
axis('trim', 'Trim', 'Studs, bands, engraving, wrapped grips, a set stone.', "Studs and bands like Bearskin's club; a leather wrap with a loose end; any mix.", 'dec-', ['dec-club-studs', 'dec-warclub-all']);
axis('touch', 'School touches', 'Fire, holy, lightning, earth, frost: effects on the head.', 'Never a recolour (your rule). The effect sits on the head with the soft effect outline, so the game can animate it later.', 'touch-', ['touch-club-fire', 'touch-hammer-storm']);
axis('mixes', 'Any mix', 'Material, wear, trim and touch on one weapon.', 'Five random-feeling mixes to show nothing breaks when the axes stack.', 'mix-', ['mix-1']);
axis('builds', 'On every build', 'The same weapon in each build’s own fist.', 'Skinny to brutish, one-handed and two-handed.', 'builds-', ['builds-club']);
const deck = { title: 'Round 24: blunt weapons', topic: 'art', stack: 'r24-assets', order: 24, cards };
for (const c of cards) if (c.pick) c.pick = c.pick.filter((p) => c.items.some((i) => i.id === p));
const out = path.join(ROOT, 'tools/riffle/decks/r24-a24-blunt.json');
fs.writeFileSync(out, JSON.stringify(deck, null, 2) + '\n');
console.log(cards.length, 'cards ->', out);
