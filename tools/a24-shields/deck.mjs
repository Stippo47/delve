// lane a24-shields: the draft Riffle deck (not sent): tools/riffle/decks/r24-a24-shields.json
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../bases19/lib.mjs';
import { POOL } from './pool.mjs';
const img = (id) => `../../../docs/clips/a24-shields/${id}.png`;
const board = (id, title, text, why, set, pick, note = () => '') => ({ id, kind: 'board', title, text, why, pick, items: POOL.filter((it) => it.set === set).map((it) => ({ id: it.id, label: it.label, image: img(it.id), ...(note(it) ? { text: note(it) } : {}) })) });
const cards = [
  { id: 'report', kind: 'report', title: 'Shields: the pool', text: 'Every shield and hand guard is built from parts in code: shape, grade, material, wear, emblem and magic.', why: 'Each picture shows the piece big, then on the plain person close up and at game size. A grade step always changes the shape (rim, boss, ridge, cut top), never just the colour. The field and emblem colours are the player\'s two colours.', image: img('heater-3') },
  board('improvised', 'Found shields', 'A pot lid, boards, a barrel lid and a cellar door: what a peasant grabs first.', 'Tick the ones worth keeping as the very first shields.', 'improvised', ['potlid-0', 'door-0']),
  board('round', 'Round shields', 'Buckler, round shield, targe and great round, each from crude to grand.', 'Each step down the row changes the shape: a rim, then a boss and studs, then a lobed edge or a spike.', 'round', ['buckler-3', 'round-2', 'targe-3']),
  board('pointed', 'Heater and kite', 'The Paladin\'s and the Dame\'s shapes, from crude boards to grand.', 'Grand cuts the top: a heater gets a cusped top with corner points, a kite a flat brow.', 'pointed', ['heater-2', 'heater-3', 'kite-3']),
  board('tall', 'Tall shields', 'Tower, pavise, legion shield and long oval.', 'The grand tower has a battlement top; the grand pavise a peak and a spiked foot.', 'tall', ['tower-3', 'pavise-3', 'scutum-1']),
  board('light', 'Odd shapes', 'Crescent, hide, spiked, lantern and turtle shell shields.', 'The lantern shield carries a blade forward and a little lamp; the spiked one has spikes all round its rim.', 'light', ['pelta-2', 'hide-2', 'lantern-1', 'carapace-0']),
  board('guard', 'Hand guards', 'No shield: wraps, a bracer, a gauntlet, a parrying gauntlet with a hook.', 'These sit on the fist, so they are small at game size. The hook on the last one is what reads best.', 'guard', ['guard-3']),
  board('material', 'What it is made of', 'One plain round shield in twelve materials.', 'Material brings its own marks (boards, weave, hide patches, bone ribs, hammer dents, shine), so it is more than a colour.', 'material', ['mat-wicker', 'mat-hide', 'mat-bone']),
  board('condition', 'Wear and damage', 'Chipped, dented, cracked, splintered, arrows in it, patched, half broken.', 'Damage changes the outline where it can: bites out of the edge, a third gone, arrows standing out forward.', 'condition', ['cond-heater-arrows', 'cond-round-splintered', 'cond-heater-broken']),
  board('emblem', 'Emblems', 'Bold emblems in the second colour, picked to read on a 45 pixel hero.', 'Tick the ones that read at game size; anything thin or busy was left out.', 'emblem', ['emb-cross', 'emb-skull', 'emb-tower', 'emb-crown']),
  board('school', 'Magic touches', 'Holy, frost, fire, storm, water, soul fire, demon, spirit and stone, on two shields.', 'Each is an effect on the shield (rays, rime, flames, drips, feathers, rocks), never a recolour.', 'school', ['sch-round-frost', 'sch-kite-radiant', 'sch-round-fire']),
];
for (const c of cards) { if (c.title.length > 26) throw new Error('title ' + c.title); if (c.text.length > 110) throw new Error('text ' + c.id + ' ' + c.text.length); if (c.why.length > 300) throw new Error('why ' + c.id); }
const deck = { title: 'Round 24: shields', topic: 'art', stack: 'r24-assets', cards };
fs.writeFileSync(path.join(ROOT, 'tools/riffle/decks/r24-a24-shields.json'), JSON.stringify(deck, null, 2) + '\n');
console.log(cards.length, 'cards');
