// lane a24-cloaks: the draft Riffle deck (not sent): one board per family, one per axis, one report card.
//   node tools/a24-cloaks/deck.mjs -> tools/riffle/decks/r24-a24-cloaks.json
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../bases19/lib.mjs';
import { SETS } from './sets.mjs';
const img = (set, id) => `../../../docs/clips/a24-cloaks/${set}/${id}.png`;
const short = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '.');
const board = (set, title, text, why, pick, rarity = 'uncommon') => ({
  id: `cloaks-${set}`, kind: 'board', rarity, title, text, why, pick,
  items: SETS[set].map((it) => ({ id: it.id, label: short(it.name, 40), image: img(set, it.id) })),
});
const cards = [
  board('capes', 'Capes, plain to royal', 'Eight capes. Each step changes length, width, hem or collar, not colour.', 'Lifted from the Paladin, Dame and Old Guard capes: a fan behind the shoulders that lags behind turns. A rag square, short, half, pointed, long, pinned to the shoulders, royal with ermine. Each picture: alone, worn, game size.', ['cape', 'war-cape', 'royal-cape', 'half-cape'], 'rare'),
  board('cloaks', 'Cloaks and hoods', 'Cloth over the shoulders too, most with a hood worn down or up.', 'A cloak covers the shoulders and hangs behind; the hood lies on the back or goes over the head with the face in its opening. The deep cowl puts the face in shadow. Poncho, ranger with leaf-cut edges, pilgrim, high collar.', ['hooded-cloak-up', 'cowl', 'ranger-cloak', 'mage-cloak']),
  board('mantles', 'Mantles and shawls', 'Short pieces that sit on the shoulders only.', 'No long drape behind: they change the shoulder outline. Capelet, leaf-cut mantle, fringed shawl, fur collar, mail and scale mantles, a priest\'s stole.', ['dagged-mantle', 'shawl', 'mail-mantle']),
  board('pelts', 'Pelts and beast heads', 'Hides over the shoulders, paws at the sides, the head worn up or down the back.', 'Lifted from the Bearskin: tufted hide edge, forepaws with claws, the beast\'s head as a helm. Scraps, sheepskin, plain hide, then wolf, bear, lion, stag, boar, ram, dire wolf, and a fox stole.', ['bear-pelt', 'lion-pelt', 'stag-pelt', 'fox-stole'], 'rare'),
  board('feathers', 'Feathered cloaks', 'A feather fringe, a full feather cloak, a raven cloak with a feather collar.', 'Feathers are rows laid along the hem, each pointing out over the edge, so the cloak still reads as one cloth. The last one has the ember touch on the hem.', ['feather-trim-cape', 'raven-cloak']),
  board('scarves', 'Scarves', 'A wrap round the neck and tails trailing back over the shoulder.', 'Knitted with stripes and a fringe, a long silk one, a tattered one, and a face scarf pulled up over the mouth. The tails sway with the cape part.', ['face-scarf', 'scarf']),
  board('quivers', 'Quivers', 'From a tied bundle of arrows to a fine quiver, bolts and javelins.', 'Lifted from the Archer\'s quiver: slung across the back, mouth by the right shoulder, a strap over the left. Each step changes the tube and what sticks out of it.', ['quiver', 'fine-quiver', 'javelin-quiver']),
  board('scabbards', 'On the back: blades, shields', 'Sheathed blades with the hilt over the shoulder, an axe, a round shield.', 'The sheath lies across the back, the hilt sits on the right shoulder where you can see it. Short, long, great, curved, two crossed, an axe, a round shield slung on the back.', ['greatsword-back', 'twin-swords-back', 'shield-back']),
  board('packs', 'Packs and bundles', 'What a traveller carries: from a bindle to an adventurer\'s pack.', 'Bindle on a stick, a sack over the shoulder, satchel, rucksack, rucksack with bedroll, a big pack with pan and lantern, a firewood frame, a herb basket. Straps show on the shoulders.', ['bindle', 'adventurer-pack', 'basket']),
  board('banners', 'Back banners', 'A pole behind the shoulder with a flag.', 'Pennant, swallowtail, square banner with an emblem, two pennants, a standard. Drawn flat so the flag reads from above, the way the quiver is drawn lying back.', ['swallowtail', 'standard']),
  board('wings', 'Wings as gear', 'Feathered, bat, bone, brass and fairy wings from the upper back.', 'One moulded wing a side, swept back, feathers along the trailing edge. Rare or legendary pieces. They sway with the cape part.', ['feather-wings', 'bat-wings', 'brass-wings']),
  board('condition', 'Wear and tear', 'One cape clean, frayed, torn, patched, burnt; a cloak torn and burnt.', 'Condition bites into the hem, so it changes the outline you see from above: fine teeth, tatters, a charred ragged edge with embers. Works on any cloth piece.', ['cape-condition-torn', 'cape-condition-burnt']),
  board('material', 'Materials', 'One cape in ten materials, all in the same red so only the material changes.', 'A material is its hem and surface: sackcloth frays, fur tufts, mail and scale edges, feather points, silk sheen. Colour is yours. Wool, linen, velvet and silk are close: say if they should differ more.', ['cape-material-fur', 'cape-material-mail', 'cape-material-feather']),
  board('decor', 'Trims, bands, emblems, clasps', 'Edges, embroidered bands, a mark on the back, clasps on the shoulders.', 'Trims: cloth band, gold, fur, tassels, feathers. Bands: dots, zigzag, chevrons, diamonds, crosses, stars, leaves. Emblems show above the head on long capes. Clasps sit where the shoulder is in view.', ['long-cape-trim-gold', 'long-cape-emblem-sun', 'war-cape-clasp-gem']),
  board('touch', 'School touches on the hem', 'Embers, icicles, drips, sparks, leaves, wisps, holy rays, poison.', 'Your rule: a school shows as an effect, never a recolour. Same teal cape each time, only the hem effect changes.', ['long-cape-touch-ember', 'long-cape-touch-frost']),
  board('bodies', 'On every build', 'A cape, hooded cloak, bear pelt and pack on the six other builds.', 'Pieces stretch to each build\'s shoulders and keep the hem inside the box. Check the fat and brute ones most.', [], 'common'),
  board('hair', 'With long hair', 'Tails of hair over a cape, hoods over long hair, a bun under a pelt.', 'Hair tails hang over the cape. Weak spots: an afro pokes out of the hood, a bun shows over a beast head.', [], 'common'),
  { id: 'cloaks-report', kind: 'report', rarity: 'uncommon', title: 'Back slot: what is built', text: '73 back pieces in 11 families, plus condition, material, trim, band, emblem, clasp, school touch.', why: 'All drawn in code, any mix works. Nothing is in the game yet (no creator). Weak: materials of soft cloth look alike; afro and bun hair poke through hoods and pelts; feather cloaks are busy up close.', images: [img('capes', 'royal-cape'), img('pelts', 'bear-pelt'), img('cloaks', 'hooded-cloak-up')] },
];
for (const c of cards) { c.title = short(c.title, 26); c.text = short(c.text, 110); c.why = short(c.why, 300); }
const deck = { title: 'Back slot: cloaks and more', topic: 'art', stack: 'r24-assets', order: 24, cards };
const out = path.join(ROOT, 'tools/riffle/decks/r24-a24-cloaks.json');
fs.writeFileSync(out, JSON.stringify(deck, null, 1));
console.log(cards.length, 'cards ->', out);
