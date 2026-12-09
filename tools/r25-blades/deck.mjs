// The draft deck tools/riffle/decks/r25-blades.json (topic art, stack r25-art). Not sent: the lead checks it first.
//   node tools/r25-blades/deck.mjs   (then: python ~/.claude/skills/riffle/riffle.py check tools/riffle/decks/r25-blades.json)
// Square thumbs (the held figure) are cut from each picture into docs/clips/r25-blades/thumbs/ by thumbs.py.
import fs from 'node:fs';
import { BOARDS, ANCHORS } from './pool.mjs';
const IMG = (f) => `../../../docs/clips/r25-blades/${f}`;
const PICKS = {
  'sw-shape': ['fam-arming', 'fam-long', 'fam-great', 'fam-rapier', 'fam-katana', 'fam-cutlass', 'fam-practice'],
  'sw-grade': ['grade-arming-fine', 'grade-arming-master', 'grade-great-legend', 'grade-rapier-master'],
  'sw-material': ['mat-steel', 'mat-bronze', 'mat-obsidian', 'mat-crystal'],
  'sw-condition': ['cond-chipped', 'cond-rusted', 'cond-broken'],
  'sw-engraved': ['etch-runes', 'etch-stars', 'inlay-flames', 'inlay-vine'],
  'sw-named': ['mix-fire', 'mix-knight', 'mix-broken-great', 'mix-hamon'],
  'sw-bodies': ['body-brute', 'body-feminine'],
  'dg-shape': ['fam-dagger', 'fam-fang', 'fam-kris', 'fam-cleaver', 'fam-karambit', 'fam-tanto'],
  'dg-grade': ['grade-dagger-fine', 'grade-dagger-legend', 'grade-hunting-master'],
  'dg-pairs': ['pair-fang', 'pair-long'],
  'dg-material': ['mat-bone', 'mat-obsidian', 'cond-broken'],
  'dg-decor': ['dec-gem', 'dec-kris'],
};
const WHY = {
  'sw-shape': 'Each kind takes its grip, angle and size from the hero with that kind: Paladin, Old Guard, Samurai, Dame, Gladiator, Pirate. Kinds with no hero use the Paladin\'s hold, turned further in when the blade is longer.',
  'sw-grade': 'A grade changes a shape seen from above: crude is a lumpy lashed bar, fine adds ball ends and a groove, masterwork curves the guard and narrows the blade root, legendary is one moulded winged guard with a gem.',
  'sw-material': 'Shaded like the heroes: soft light-to-dark fill, the far facet darker. Bone, iron and wood stay matte. Obsidian is knapped along its edges.',
  'sw-condition': 'Damage is shape first: bites, notches and the snapped end change the outline. Rust eats in from the edges. The crack is one dark line, bending where it crosses the ridge.',
  'sw-engraved': 'Painted flat onto the blade before the facet shading, so it darkens on the dark side like paint, not a raised sticker. Fewer, bolder marks so it reads at game size.',
  'sw-named': 'The fire sword has flames inlaid in gold; the burning is the casters lane\'s moving effect on the anchor line, not part of the picture.',
  'sw-bodies': 'The hold moves with each build\'s shoulders. A belly or long beard puts a one-hand blade over the body so it stays seen.',
  'dg-shape': 'Held like the Bandit\'s knife. The fang and long dagger are the Twinfang\'s and Shade\'s blades.',
  'dg-grade': 'Same steps as the swords: the guard grows, curls and finally wings out; crude blades are lumpy iron.',
  'dg-pairs': 'Pairs follow the Twinfang (a fang down each side) and the Shade (crossed in front). The left hand is the exact mirror of the right.',
  'dg-material': 'The same materials and wear as the swords, on the Bandit\'s dagger.',
  'dg-decor': 'Gem, etching and inlay as on the swords; a wrapped grip is a pale band pattern on the grip.',
};
const thumb = (b, it) => `thumbs/${b}-${it}.png`;
const cards = [];
cards.push({ id: 'r25-blades-report', kind: 'report', rarity: 'rare', title: 'Swords and daggers, redone',
  text: '16 kinds of sword and 17 of dagger, rebuilt the way the approved heroes build theirs. In a room at game size.',
  why: 'Every picture is drawn by the game itself. No line shine, no glows or flames in the art: effects hook onto a line along the blade. Grip, angle and size copy the hero holding the same kind.',
  images: [IMG('arena-swords.png'), IMG('arena-daggers.png')] });
cards.push({ id: 'r25-blades-beside', kind: 'report', rarity: 'uncommon', title: 'Beside the heroes',
  text: 'The plain person holding the new arming sword, greatsword, cutlass, dagger, fangs and long daggers, next to the heroes.',
  why: 'These are the bases every other piece is built from, matched against the Paladin, Old Guard, Pirate, Bandit, Twinfang and Shade first.',
  images: [IMG('study/first3-a.png'), IMG('study/dfam-ref.png')] });
for (const b of BOARDS) {
  cards.push({ id: 'r25-blades-' + b.id, kind: 'board', rarity: 'uncommon', title: b.title, text: b.text, why: WHY[b.id], pick: PICKS[b.id] || [],
    items: b.items.map((it) => ({ id: it.id, label: it.label, image: IMG(`${b.id}-${it.id}.png`), thumb: IMG(thumb(b.id, it.id)), ...(it.text ? { text: it.text } : {}) })) });
}
cards.push({ id: 'r25-blades-fx', kind: 'board', rarity: 'uncommon', title: 'Where effects attach',
  text: 'Pink: the line (guard to tip) and the point (a gem, or the tip) each blade gives the moving effects.',
  why: 'A fire sword is this line with the casters lane\'s fire running along it. Pairs give one line per hand. Tick any that sit wrong.',
  pick: ['fx-long', 'fx-fangs'],
  items: ANCHORS.map((it) => ({ id: it.id, label: it.label, image: IMG(`fx-anchor-${it.id}.png`), thumb: IMG(`thumbs/fx-anchor-${it.id}.png`) })) });
const deck = { title: 'Art: swords and daggers (redo)', topic: 'art', stack: 'r25-art', order: 25, cards };
fs.writeFileSync('tools/riffle/decks/r25-blades.json', JSON.stringify(deck, null, 1) + '\n');
console.log('wrote tools/riffle/decks/r25-blades.json,', cards.length, 'cards,', cards.reduce((n, c) => n + (c.items ? c.items.length : 0), 0), 'items');
