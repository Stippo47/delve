// lane a24-facehair: the draft Riffle deck (not sent).  node tools/a24-facehair/deck.mjs -> tools/riffle/decks/r24-a24-facehair.json
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../bases19/lib.mjs';
import { ITEMS } from './items.mjs';
const img = (it) => `../../../docs/clips/a24-facehair/${it.fam}-${it.id}.png`;
const items = (fams) => ITEMS.filter((it) => fams.includes(it.fam)).map((it) => ({ id: it.id, label: it.name, image: img(it), text: it.note }));
const board = (id, title, text, why, fams, pick) => ({ id, kind: 'board', rarity: 'rare', title, text, why, pick, items: items(fams) });
const deck = {
  title: 'Round 24: hair and beards', topic: 'art', stack: 'r24-assets', priority: 2,
  cards: [
    { id: 'report', kind: 'report', rarity: 'epic', title: 'Hair and beards: report',
      text: '21 new hair styles, 13 beards, 8 moustaches that go with any beard, 14 colours, greying, a beard colour.',
      why: 'All made in code on the plain person, so any mix works on every build and skin. The 20 old styles and 11 old beards draw exactly as before. Each picture: the look large, at game size, and on six other people.' },
    board('hair', 'New hair styles', 'Shape first: each style changes the outline seen from above.', 'Tick the ones that read as themselves at game size; say which look samey.', ['hair'], ['cornrows', 'tonsure', 'dreads', 'wild', 'vikingbraid', 'puffs']),
    board('beard', 'New beards', 'Each beard and its sideburns are one shape.', 'Tick the ones that read at game size. Soul patch and chin strap are small by nature.', ['beard'], ['wizard', 'jagged', 'cloud', 'twinbraid', 'spade', 'chinstrap']),
    board('tache', 'Moustaches', 'Now their own pick, so any moustache goes over any beard.', 'Puffy ones cover the nose curve; thin ones sit under it, as before. Tick the ones that read.', ['tache'], ['handlebar', 'walrus', 'horseshoe', 'lobed']),
    board('colour', 'Hair colours and greying', 'Eight new natural colours, six dyes kept apart, three steps of grey, a beard colour.', 'The dyes are never rolled for villagers, like the fantasy skins. Greying works on any colour.', ['colour', 'grey'], ['auburn', 'pepper', 'salt', 'beardcol']),
    board('mix', 'Mixes', 'The new pieces worn together on different people.', 'To show any mix works. Not new pieces themselves.', ['mix'], ['viking', 'sage', 'general', 'dwarf']),
  ],
};
for (const c of deck.cards) {
  if (c.title.length > 26 || c.text.length > 110 || (c.why || '').length > 300 || JSON.stringify(c.pick || []).length > 150) throw new Error('card limits: ' + c.id);
}
const out = path.join(ROOT, 'tools/riffle/decks/r24-a24-facehair.json');
fs.writeFileSync(out, JSON.stringify(deck, null, 2) + '\n');
console.log(deck.cards.length, 'cards ->', out);
