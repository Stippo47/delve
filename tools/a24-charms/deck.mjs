// lane a24-charms: the draft Riffle deck (not sent). node tools/a24-charms/deck.mjs -> tools/riffle/decks/r24-a24-charms.json
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../bases19/lib.mjs';
import { SETS } from './sets.mjs';
const IMG = (f) => `../../../docs/clips/a24-charms/${f}.png`;
const all = Object.fromEntries(Object.entries(SETS).flatMap(([set, l]) => l.map((it) => [`${set}-${it.id}`, it])));
const item = (file, text) => ({ id: file, label: all[file].name.replace(/^.*?: /, (m) => m).slice(0, 40), image: IMG(file), ...(text ? { text } : {}) });
const board = (id, title, text, why, files, pick, notes = {}) => {
  if (title.length > 26 || text.length > 110 || why.length > 300) throw new Error('card limits: ' + id);
  return { id, kind: 'board', rarity: 'uncommon', title, text, why, pick, items: files.map((f) => item(f, notes[f])) };
};
const I = (ks) => ks.map((k) => `items-${k}`);
const cards = [
  { id: 'about', kind: 'report', rarity: 'uncommon', title: 'Charms and trinkets', text: '64 worn pieces for the charm slot, each in 5 grades, 12 materials, 8 gems, 4 wear states and 14 school touches.',
    why: 'The charm slot of the unit creator. Every piece is drawn by code from a few choices, so any mix works on any build. Each picture shows the piece alone, worn large, then worn at game size.',
    details: 'From above the head hides the chest, so charms go where they show: under the chin, ears, nose, wrists, fingers, the hip (beside the hand), and straps over the shoulders.\n\nGrades change the outline (a rim, scallops and a drop, a rayed star), never only the colour. Gems have their own cut shape each. School touches are effects: glow, motes, drips, flames.\n\nA big beard would hide a pendant, so on bearded folk the pendant sits over the beard.' },
  board('pendants', 'Pendants', 'Things hung under the chin. Tick the ones that read; comment on any.', 'These sit where a figure shows most from above, so they are the main charm look.', I(['pendant', 'medallion', 'locket', 'shard', 'vial', 'eye']), ['items-pendant', 'items-eye', 'items-shard']),
  board('holy', 'Holy symbols', 'Five signs for priests and paladins.', 'Radiant and other faiths need a sign that reads at a glance. The sun disc is lifted from the Cleric.', I(['sun', 'wheel', 'crescent', 'holystar', 'hand']), ['items-sun', 'items-crescent']),
  board('lucky', 'Lucky charms', "Rabbit's foot, horseshoe, clover, dice, a key.", 'Small luck pieces for thieves, gamblers and villagers.', I(['rabbitfoot', 'horseshoe', 'clover', 'dice', 'key']), ['items-horseshoe', 'items-key']),
  board('strings', 'Strings round the neck', 'Teeth, claws, shells, coins and beads on a cord.', 'Strings show as a row of bumps under the chin: a different outline from a single pendant. The prayer beads are the Monk\'s.', I(['teeth', 'claws', 'shells', 'coins', 'beads', 'prayer', 'rosary']), ['items-teeth', 'items-prayer', 'items-coins']),
  board('spirit', 'Spirit and dark charms', 'Feathers, masks, skulls, a fetish bundle, a charm sash.', 'Looks for the Spirit and Dark schools that are objects, not glows.', I(['feathers', 'mask', 'skull', 'fetish', 'sash']), ['items-feathers', 'items-skull']),
  board('honours', 'Honours', 'Medal, torc, jewelled collar, chain of office.', 'Rank you can see. The collar and chain lie over the shoulders, so they show all round the head.', I(['medal', 'torc', 'collar', 'office']), ['items-collar', 'items-office']),
  board('ears', 'Ears and nose', 'Earrings and nose rings, made bigger than the old ones so they show.', 'The old studs and hoops vanished at game size. These are a third bigger and hang over the shoulder.', I(['hoops', 'studs', 'gemdrops', 'featherear', 'fangear', 'cuff', 'plug', 'nosering', 'bullring']), ['items-hoops', 'items-featherear']),
  board('hands', 'Wrists and fingers', 'Bangles, cuffs, wraps, spikes and rings.', 'Hands swing in a fight, so these move with them. Pieces that stick out past the hand (spikes, charms, claws) read best.', I(['bangles', 'armcuff', 'beadwrist', 'charmwrist', 'wrap', 'spikeband', 'band', 'signet', 'gemring', 'knuckles', 'clawring']), ['items-spikeband', 'items-gemring', 'items-charmwrist']),
  board('hip', 'At the hip', 'Pouches, bottles, a lantern, keys, a horn, a book, a bandolier.', 'Hung from the belt just outside the hand, so it pokes past the body\'s edge and gets the outline.', I(['pouch', 'satchel', 'flask', 'hipflask', 'gourd', 'lantern', 'keyring', 'scrollcase', 'horn', 'bell', 'book', 'bandolier']), ['items-lantern', 'items-flask', 'items-pouch']),
  board('grades', 'Grades', 'Crude, plain, fine, ornate, legendary: eight pieces up the ladder.', 'Each step changes the outline seen from above (a rim, scallops and a drop, a rayed star, more teeth), never only the colour.', SETS.grades.map((g) => `grades-${g.id}`), ['grades-pendant-4', 'grades-sun-3', 'grades-teeth-4']),
  board('mats', 'Materials and gems', 'One medallion in 8 materials; one pendant in 8 gems.', 'Each gem colour has its own cut (round ruby, oval sapphire, square emerald...), so the shape tells it too.', [...SETS.mats.map((m) => `mats-${m.id}`), ...SETS.gems.map((g) => `gems-${g.id}`)], ['mats-bone', 'gems-amethyst']),
  board('wear', 'Wear', 'New, worn, chipped, broken.', 'Wear changes the shape too: bites out of the edge, a wedge missing.', SETS.conds.map((c) => `conds-${c.id}`), ['conds-medallion-broken']),
  board('touch', 'School touches', 'A pendant with each school on it.', 'Effects, never a recolour: a soft glow behind, and the school\'s own marks (drips, flames, sparks).', SETS.touches.map((t) => `touches-${t.id}`), ['touches-fire', 'touches-water', 'touches-dark']),
  board('kits', 'Worn together', 'Eight plain folk with a few charms each.', 'How a mix looks on different builds, skins and hair.', SETS.kits.map((k) => `kits-${k.id}`), ['kits-cleric', 'kits-mayor']),
];
const deck = { title: 'Charms and trinkets', topic: 'art', stack: 'r24-assets', order: 1, cards };
const out = path.join(ROOT, 'tools/riffle/decks/r24-a24-charms.json');
fs.writeFileSync(out, JSON.stringify(deck, null, 2));
for (const c of cards) for (const it of c.items || []) if (!fs.existsSync(path.join(ROOT, 'docs/clips/a24-charms', it.id + '.png'))) console.log('missing', it.id);
console.log('deck ->', out, cards.length, 'cards');
