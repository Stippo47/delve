// lane a24-body: the draft Riffle deck (not sent): one board per family, one short report.  -> tools/riffle/decks/r24-a24-body.json
import fs from 'node:fs'; import path from 'node:path';
import { ROOT } from '../bases19/lib.mjs'; import { FAMILIES } from './items.mjs';
const WHY = {
  tunics: 'The early ladder needs many small steps. Seen from above only the shoulders show, so steps here are a collar, a skirt below a belt, a vest over a shirt, cuffs, a pouch.',
  robes: "A robe's long hem shows in front and behind the body, and its wide sleeves round the hands. Collars, stoles and sashes set the kind of robe.",
  padded: 'The padded coat steps: each one bulkier, its edge puffing more between the stitches, then a standing collar.',
  leather: 'Leather adds shoulder caps, then two-plate shoulders. Hide is pieced and ragged; fur grows from a vest to a whole pelt.',
  metal: 'Each metal has its own surface and edge: mail has a toothed edge, scale a scalloped one, lamellar rows of small plates.',
  plate: "Your knight line: crude (mismatched plates), knight (the Paladin's matched plates), fine (three-plate shoulders), legendary (flared, ridged, gold edged).",
  east: "The Samurai's plate stacks gain a row a grade. The gladiator goes from straps to a plated arm on one side to a raised shoulder plate.",
  pauldrons: 'Pauldrons are their own part: any of these on any coat. Here all on the same padded coat.',
  straps: 'Belts only show on a belly; elsewhere what hangs off them shows. Sashes and straps go over the shoulders. Collars ring the neck, cuffs sit on the wrists.',
  condition: 'Condition and decoration go on any piece: torn and burnt bite the edge, dents push a plate in, rust gathers at the edges.',
  builds: 'One spec on every build: the coat is grown from that body\'s own shoulders, the plates sized to fit.',
};
const PICK = { tunics: ['vest-cloth', 'belted-pouch', 'coat-officer', 'apron'], robes: ['robe-cowl', 'monk-sash', 'priest-high', 'archmage', 'gown'], padded: ['quilted', 'padded', 'gambeson'], leather: ['leather', 'boiled', 'hide-bone', 'pelt'], metal: ['mail-collar', 'hauberk', 'dragonscale', 'brigandine-pauldrons'], plate: ['crude', 'knight', 'fine', 'legendary'], east: ['samurai', 'champion'], pauldrons: ['p-lames', 'p-spiked', 'p-mismatch', 'p-epaulette'], straps: ['s-sash', 's-bandolier', 'c-ruff', 'u-bell'], condition: ['k-dented', 'k-rusted', 'd-emblem'], builds: ['b-fat', 'b-brute'] };
const TITLE = { tunics: 'Tunics, shirts, vests', robes: 'Robes and dresses', padded: 'Padded coats', leather: 'Leather, hide and fur', metal: 'Mail, scale, lamellar', plate: 'The knight line', east: 'Samurai and gladiator', pauldrons: 'Pauldrons, any coat', straps: 'Belts, collars, cuffs', condition: 'Wear and decoration', builds: 'On every build' };
const cut = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '.');
const n = FAMILIES.reduce((a, [, , l]) => a + l.length, 0);
const cards = [{ id: 'about', kind: 'report', rarity: 'uncommon', title: 'Body gear', text: cut(`${n} pictures of the body slot, from sack tunic to legendary plate, every piece built by code from a few choices.`, 110),
  why: cut('Seen from above, the head hides the chest, so a coat is two shoulder lobes. Grades change what shows past the head: bulk, edge, collar, hem, plates on the shoulders, cuffs. Colour is your picker, never a grade. Each picture: the piece alone, worn, then at game size.', 300),
  details: 'Any mix works: a robe with plate shoulders, mail with a ruff, a vest that is torn and trimmed. Conditions: worn, torn, patched, dented, rusted, burnt. Decoration: trim, rivets, studs, emblem, embroidery.\n\nLifted from today\'s art: the sack tunic and plain person (folk.js), the Paladin\'s round shoulder plates, the Samurai\'s laced plate stacks, the Monk\'s sash and hand wraps, the Valkyrie\'s scale rows.\n\nStill rough: sack, linen tunic and shirt look alike at game size apart from the cuffs; fur edges are spiky like the Bearskin\'s.' }];
for (const [fam, , list] of FAMILIES) cards.push({ id: fam, kind: 'board', rarity: 'common', title: TITLE[fam], text: cut(list.map(([, name]) => name).slice(0, 4).join(', ') + (list.length > 4 ? ` and ${list.length - 4} more.` : '.'), 110), why: cut(WHY[fam], 300), pick: PICK[fam] || [],
  items: list.map(([id, name, , note]) => ({ id, label: cut(name, 26), image: `../../../docs/clips/a24-body/${fam}/${id}.png`, text: cut(note[0].toUpperCase() + note.slice(1) + '.', 110) })) });
const deck = { title: 'Body gear', topic: 'art', stack: 'r24-assets', order: 2, cards };
for (const c of cards) { if (c.title.length > 26) throw new Error('title ' + c.title); if (c.text.length > 110) throw new Error('text ' + c.id); if (c.why.length > 300) throw new Error('why ' + c.id); if ((c.pick || []).join(',').length > 150) throw new Error('pick ' + c.id); }
fs.writeFileSync(path.join(ROOT, 'tools/riffle/decks/r24-a24-body.json'), JSON.stringify(deck, null, 2) + '\n');
console.log(cards.length, 'cards');
