// lane a24-swords: the draft Riffle deck (not sent): one board card per board, one report card.
import fs from 'node:fs';
import path from 'node:path';
import { POOL } from './pool.mjs';
import { describeSword } from '../../js/gear-swords.js';
import { ROOT } from '../bases19/lib.mjs';
const IMG = (it) => `../../../docs/clips/a24-swords/${it.board}-${it.id}.png`;
const B = {
  shape: ['Sword shapes', 'Every kind of sword, plain steel. Lifted from our heroes\' swords where we had one.', 'Shape first: these must read apart at game size. Short sword, rapier and greatsword differ in length, width and hold; curved ones bend; the khopesh hooks.', ['arming', 'great', 'rapier', 'katana', 'khopesh', 'exec']],
  grade: ['Grade steps', 'Crude to legendary on five swords. Each step changes the guard, pommel or blade base.', 'Your rule: a grade step changes a shape seen from above, colour never counts. Crude is lashed, fine gets ball ends, masterwork curves forward, legendary grows wings.', ['arming-master', 'arming-legend', 'rapier-legend', 'claymore-fine']],
  material: ['Materials', 'One fine sword in ten materials. Some also change shape: wood, bone, obsidian, crystal.', 'Materials are allowed to be colour, but where it makes sense they also change the edge: wood rounds, obsidian is knapped, bone is knobbly, crystal is faceted, dark metal grows barbs.', ['obsidian', 'crystal', 'bone']],
  condition: ['Chipped, rusted, broken', 'Chipped, notched, rusted, cracked, broken and hilt only.', 'Broken and hilt only read at game size (a short blade). Chips and rust only read close up.', ['long-broken', 'long-notched', 'cutlass-rusted']],
  engraved: ['Engraved swords', 'Ten engraving patterns, gold inlay, runes, a temper line, gems and wraps.', 'Engraving sits in a sunk panel down the blade so it reads as a stripe at game size; the pattern itself only shows close up.', ['great-inlay-scales', 'long-runed', 'broad-stars', 'broad-knot']],
  touch: ['School touches', 'The same sword with twelve school effects. Effects on the blade, never a recolour.', 'Fire licks, frost crystals, lightning, a stream of water, stone crust, wind curls, a vine, holy rays, shadow smoke, poison ooze, blood runs, spirit wisps.', ['arming-fire', 'arming-frost', 'arming-storm', 'arming-holy']],
  named: ['Mixed pieces', 'Mixes of everything, the way a unit would carry them. Includes the Knight\'s and the Old Guard\'s.', 'Every one is just a spec for the generator: shape, material, grade, condition, decoration and school touch. Any mix works.', ['ember-great', 'frostbrand', 'stormzwei', 'sunblade']],
  bodies: ['On other builds', 'Six swords on other builds. The hold follows the build.', 'A long beard would hide a blade under it, so the sword is drawn over the body then.', ['brute-great', 'old-katana']],
};
const cards = [];
let order = 0;
for (const [b, [title, text, why, pick]] of Object.entries(B)) {
  const items = POOL.filter((p) => p.board === b).map((p) => ({ id: p.id, label: p.name.slice(0, 40), image: IMG(p), text: describeSword(p.spec).slice(0, 110) }));
  cards.push({ id: 'r24-swords-' + b, kind: 'board', rarity: 'uncommon', title, text, why, pick, items });
}
cards.unshift({ id: 'r24-swords-report', kind: 'report', rarity: 'rare', title: 'A sword maker', text: '123 swords from one maker: 21 shapes, 5 grades, 10 materials, 7 conditions, 12 school touches.',
  why: 'Nothing is hand-drawn: each sword is a recipe, so any mix works. Each picture shows the sword large, then held by the plain person at game size. Pick favourites and say which shapes or effects miss.',
  image: IMG(POOL.find((p) => p.id === 'ember-great')) });
const deck = { title: 'Art: swords', topic: 'art', stack: 'r24-assets', order: 24, cards };
for (const c of cards) for (const [k, n] of [['title', 26], ['text', 110], ['why', 300]]) if (c[k] && c[k].length > n) throw new Error(`${c.id} ${k} too long (${c[k].length})`);
const out = path.join(ROOT, 'tools/riffle/decks/r24-a24-swords.json');
fs.writeFileSync(out, JSON.stringify(deck, null, 2) + '\n');
console.log(cards.length, 'cards ->', out);
