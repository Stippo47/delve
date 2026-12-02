// lane a24-hats: the draft Riffle deck (not sent): one board per family of headwear, one for wear/materials/fit, a report.
//   node tools/a24-hats/deck.mjs  -> tools/riffle/decks/r24-a24-hats.json
import path from 'node:path';
import { HEADWEAR } from '../../js/gear-hats.js';
import { ROOT, write } from '../bases19/lib.mjs';
const IMG = (id) => `../../../docs/clips/a24-hats/${id}.png`, TH = (id) => `../../../docs/clips/a24-hats/thumbs/${id}.png`;
const grades = (keys) => keys.flatMap((k) => [0, 1, 2, 3].map((g) => ({ id: `${k}-g${g}`, label: HEADWEAR[k].grades[g].slice(0, 26), image: IMG(`${k}-g${g}`), thumb: TH(`${k}-g${g}`), text: `${HEADWEAR[k].name}, step ${g + 1} of 4.` })));
const board = (id, title, text, why, keys, pick, pickWhy) => ({ id, kind: 'board', rarity: 'rare', title, text, why, pick, details: pickWhy, items: grades(keys) });
const cards = [
  { id: 'report', kind: 'report', rarity: 'epic', title: 'Headwear: 44 pieces', text: '44 head pieces, each in 4 steps, any material, wear and extras. Built in code, sits on any hair style.',
    why: 'For the unit creator\'s head slot. Each step changes the outline seen from above, never just the colour. Lifted from the Haymaker, Warhelm, Valkyrie, Samurai, Gladiator, Pirate, Witch, Archer and Crossbowman.',
    details: 'Hair under a piece is cut where it would stick out above it, so braids, side locks, tails and beards still come out from under it. Crowns, bands and masks leave hair as it is.\n\nStill weak: the pinned brim on the farmer\'s hat, the demon and fox masks are simple, the sallet\'s tail reads as a brim.' },
  board('hats', 'Brimmed hats', 'Straw, farmer, cone, cap, beret, plumed, tricorn, bicorne, wizard, witch, top hat, fur, jester, mitre.', 'Every brimmed hat stands on the Haymaker\'s brim (your "use farmers as base"). Each picture: the piece alone, worn, and at game size.',
    ['strawhat', 'farmhat', 'kasa', 'cap', 'beret', 'cavalier', 'tricorn', 'bicorne', 'wizard', 'witch', 'tophat', 'furhat', 'jester', 'mitre'], ['strawhat-g1', 'kasa-g1', 'tricorn-g2', 'witch-g1', 'tophat-g2', 'jester-g2'], 'Picks: the clearest outlines at game size.'),
  board('cloth', 'Hoods and cloth', 'Bandana, headband, turban, kerchief, hood, leather hood, mail coif, beast pelt.', 'Hoods are the Archer\'s, kept close to the head (not puffy). The face shows through the opening, with a fringe where the hair has one.',
    ['bandana', 'headband', 'turban', 'kerchief', 'hood', 'leatherhood', 'coif', 'peltHood'], ['hood-g1', 'hood-g3', 'coif-g3', 'peltHood-g1', 'bandana-g2'], 'Picks: the hood ladder and the wolf pelt read best.'),
  board('helms', 'Helms', 'Leather cap, pot, kettle, nasal, great helm, barbute, sallet, horned, winged, kabuto, arena, morion, skull.', 'Helms use the Warhelm\'s bowl, split light and dark on the centre line. Steps: crude, plain, fine, grand, each a new outline (horns grow, crests and plates are added).',
    ['leathercap', 'pothelm', 'kettle', 'nasal', 'greathelm', 'barbute', 'sallet', 'horned', 'winged', 'kabuto', 'gladiator', 'morion', 'skullhelm'], ['pothelm-g0', 'kettle-g1', 'nasal-g1', 'greathelm-g1', 'horned-g3', 'barbute-g3'], 'Picks: a clear peasant-to-knight line.'),
  board('crowns', 'Crowns and wreaths', 'Crown, circlet, tiara, laurel, flower crown, antler headdress.', 'These sit on top of the hair and leave it as it is. The antlers are the Poacher\'s ones you liked.',
    ['crown', 'circlet', 'tiara', 'laurel', 'flowercrown', 'antlers'], ['crown-g2', 'crown-g3', 'laurel-g2', 'antlers-g2'], 'Picks: crowns and antlers stand out most.'),
  board('masks', 'Masks on the head', 'A fox, a demon and a carved mask, worn tipped back on the head.', 'Worn pushed up so the face still shows. Steps add paint, cords, horns and gold.',
    ['foxmask', 'onimask', 'woodmask'], ['foxmask-g1', 'onimask-g2'], 'Picks: the fox and the horned demon.'),
  { id: 'wear', kind: 'board', rarity: 'rare', title: 'Hair, wear and materials', text: 'One piece per picture: on twelve heads, worn down, in each material, with each extra.',
    why: 'Checks that any mix works: hair styles under it, dents, tears, cracks and patches, every material, extra feathers, plumes, horns and wings.',
    pick: ['fit-hood', 'fit-horned', 'cond-horned', 'mat-crown'], details: 'Picks: the hair fit and the dents read best.',
    items: ['fit-strawhat', 'fit-horned', 'fit-hood', 'fit-bandana', 'fit-kettle', 'fit-crown', 'fit-headband', 'fit-coif', 'fit-tricorn', 'fit-witch', 'fit-turban', 'fit-greathelm', 'cond-strawhat', 'cond-horned', 'cond-hood', 'cond-kettle', 'cond-skullhelm', 'cond-wizard', 'mat-horned', 'mat-kasa', 'mat-crown', 'mat-hood', 'mat-strawhat', 'mat-laurel', 'deco-pothelm', 'deco-strawhat', 'deco-headband', 'deco-nasal'].map((id) => ({ id, label: id.replace(/^(fit|cond|mat|deco)-/, (m, a) => ({ fit: 'Hair: ', cond: 'Wear: ', mat: 'Made of: ', deco: 'Extras: ' })[a]), image: IMG(id) })) },
];
const deck = { title: 'Round 24: headwear', topic: 'art', stack: 'r24-assets', cards };
write(path.join(ROOT, 'tools/riffle/decks/r24-a24-hats.json'), JSON.stringify(deck, null, 2) + '\n');
for (const c of cards) { if (c.title.length > 26) console.log('long title', c.title); if (c.text.length > 110) console.log('long text', c.id, c.text.length); if (c.why.length > 300) console.log('long why', c.id); if ((c.details || '').length && c.kind === 'board' && c.details.length > 150) console.log('long pick', c.id); }
console.log('deck written', cards.length, 'cards');
