// Round 25, lane r25-wear: the draft deck (not sent). node tools/r25-wear/deck.mjs -> tools/riffle/decks/r25-r25-wear.json
import fs from 'node:fs';
import { HAIRS, BEARDS, TACHES_LIST } from '../../js/folk.js';
import { allHats, HEADWEAR } from '../../js/gear-hats.js';
import { allBacks, ITEMS } from '../../js/gear-cloaks.js';
import { allBodies, KINDS } from '../../js/gear-body.js';
const P = '../../../docs/clips/r25-wear/';
const it = (pool, id, label, text) => ({ id, label, image: `${P}${pool}/${id}.png`, thumb: `${P}thumbs/${pool}/${id}.png`, text });
const hats = allHats().map((s) => it('hats', `${s.item}-${s.grade}`, HEADWEAR[s.item].grades[s.grade], `${HEADWEAR[s.item].name}, step ${s.grade + 1} of ${HEADWEAR[s.item].grades.length}.`));
const soft = hats.filter((x) => /^(strawhat|felthat|wizard|hood|bandana|leathercap)/.test(x.id)), hard = hats.filter((x) => !soft.includes(x));
const backs = allBacks().map((s) => it('back', `${s.item}-${s.grade}`, ITEMS[s.item].grades[s.grade], `${ITEMS[s.item].name}, step ${s.grade + 1} of ${ITEMS[s.item].grades.length}.`));
const bodies = allBodies().map((s) => it('body', `${s.kind}-${s.grade}`, KINDS[s.kind].grades[s.grade], `${KINDS[s.kind].name}, step ${s.grade + 1} of ${KINDS[s.kind].grades.length}.`));
const hair = Object.keys(HAIRS).filter((k) => HAIRS[k].r24).map((k) => it('hair', `hair-${k}`, HAIRS[k].name, 'Hair style.'));
const face = Object.keys(BEARDS).filter((k) => BEARDS[k].r24).map((k) => it('hair', `beard-${k}`, BEARDS[k].name, 'Beard.')).concat(Object.keys(TACHES_LIST).map((k) => it('hair', `tache-${k}`, TACHES_LIST[k].name + ' moustache', 'Moustache, over any beard or none.')));
const deck = {
  title: 'Round 25: worn gear redo',
  topic: 'art',
  stack: 'r25-art',
  cards: [
    { id: 'report', kind: 'report', rarity: 'epic', title: 'Worn gear, done again', text: 'Hats, back, body and hair redone: fewer pieces, built to the heroes\' sizes, matte, drawn by the game.',
      why: 'You stopped before these decks, so I took every note from the others as a note on these. Round 24 had 44 hats, 73 back pieces, 27 body kinds; most were fussy, too small on the head, or shiny. Now 24 hat steps, 14 back, 8 body, 23 hair and face pieces.',
      details: 'Helms are as big as the Warhelm\'s; horns grow from under the rim. No light strips, no glints, no baked effects, no school touches. Bands and trims are painted on the piece. Sleeves and cuffs are gone: the heroes have none. Old folk looks draw exactly as before.',
      images: [`${P}compare/hats.png`, `${P}compare/back.png`, `${P}compare/body.png`],
      parts: [
        { id: 'cmp-hats', title: 'Headwear before/after', text: 'Round 24 left of each pair, round 25 right.', images: [`${P}compare/hats.png`] },
        { id: 'cmp-back', title: 'Back before/after', text: 'Round 24 left of each pair, round 25 right.', images: [`${P}compare/back.png`] },
        { id: 'cmp-body', title: 'Body before/after', text: 'Round 24 left of each pair, round 25 right.', images: [`${P}compare/body.png`] },
        { id: 'rooms', title: 'In a room', text: 'New pieces at game size with heroes.', images: [`${P}rooms/hats.png`, `${P}rooms/back.png`, `${P}rooms/body.png`, `${P}rooms/hair.png`] },
      ] },
    { id: 'hats-soft', kind: 'board', rarity: 'rare', title: 'Hats and hoods', text: 'Straw, felt, pointed and wizard hats, hoods, bandana, leather cap.',
      why: 'Brims on the Haymaker\'s frame, the hood on the Archer\'s (snug, open under the chin). Each picture: the base person and one other, game size, and beside heroes.',
      pick: ['strawhat-1', 'felthat-1', 'wizard-1', 'hood-2', 'bandana-0'], items: soft },
    { id: 'hats-hard', kind: 'board', rarity: 'rare', title: 'Helms and crowns', text: 'Kettle hat, nasal helm, horned helm, great helm, crown.',
      why: 'Helms at the Warhelm\'s size: wider than the head, rim at the brow, split light and dark down the middle, no light strip. The crown is a ring the hair shows through, its points one shape with the band.',
      pick: ['kettle-0', 'nasal-1', 'horned-1', 'greathelm-1', 'crown-1'], items: hard },
    { id: 'back', kind: 'board', rarity: 'rare', title: 'Back slot', text: 'Capes, hooded cloak, capelet, fur mantle, quiver, sword, shield, pack.',
      why: 'Capes are the Old Guard\'s fan of panels with the head\'s shadow on them. Mantles sit on the shoulders. The quiver is the Archer\'s. No emblems, no burnt or torn edges.',
      pick: ['cape-1', 'hooded-cloak-0', 'quiver-1', 'sword-back-0', 'shield-back-0'], items: backs },
    { id: 'body', kind: 'board', rarity: 'rare', title: 'Body slot', text: 'Robe, padded coat, leather jerkin, mail, three steps of plate.',
      why: 'From above a garment is the shoulders beside the head, so each step changes them: puffed, scalloped mail, the Paladin\'s round plates. No textures to squint at.',
      pick: ['robe-1', 'padded-0', 'plate-1', 'plate-2'], items: bodies },
    { id: 'hair', kind: 'board', rarity: 'common', title: 'Hair styles', text: 'Round 24\'s new hair, the ones that read. Ten were cut.',
      why: 'Cut: undercut, shaved sides, quiff, comb-over, half up, top bun, dreadlocks, cornrows, crown braid, two puffs (beads, lines on hair, or blobs inside the hair).',
      pick: ['hair-wild', 'hair-vikingbraid', 'hair-twinbuns', 'hair-wrapped'], items: hair },
    { id: 'face', kind: 'board', rarity: 'common', title: 'Beards and moustaches', text: 'Round 24\'s new beards and moustaches that read at game size.',
      why: 'Cut: heavy stubble, soul patch, cloud, beaded, big sideburns, and the puffy, pencil, waxed and drooping moustaches (beads or too thin to see).',
      pick: ['beard-wizard', 'beard-jagged', 'beard-bushy', 'tache-handlebar'], items: face },
  ],
};
fs.writeFileSync('tools/riffle/decks/r25-r25-wear.json', JSON.stringify(deck, null, 1));
console.log('cards', deck.cards.length, 'items', deck.cards.reduce((a, c) => a + (c.items ? c.items.length : 0), 0));
