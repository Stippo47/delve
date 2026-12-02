// lane a24-axes: the draft Riffle deck (not sent): one board per family and per axis of variation, one short report.
//   node tools/a24-axes/deck.mjs  -> tools/riffle/decks/r24-a24-axes.json
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { FAMILY_BOARDS, AXIS_BOARDS } from './pool.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const img = (id) => `../../../docs/clips/a24-axes/${id}.png`;
const cut = (s, n) => { if (s.length > n) throw new Error(`too long (${s.length} > ${n}): ${s}`); return s; };
const board = (b, text) => ({
  id: b.id, kind: 'board', rarity: 'rare', title: cut(b.title, 26), text: cut(text, 110), why: cut(b.why, 300),
  ...(b.pick && b.pick.length ? { pick: b.pick } : {}),
  items: b.items.map((it) => ({ id: it.id, label: it.label, image: img(it.id), ...(it.text ? { text: it.text } : {}) })),
});
const cards = [
  { id: 'report', kind: 'report', rarity: 'epic', title: cut('Axes: the pool so far', 26),
    text: cut('About 70 axes in 18 kinds, all drawn by one maker from parts, so any mix works. Each held by the plain person.', 110),
    why: cut('Kinds lifted from today\'s art first (the Werewolf\'s hatchet, the Axe Bandit\'s bearded axe, the Brute\'s battle axe, the Orc\'s cleaver, the Digger\'s two-hand hold), then grown: grade, material, wear, decoration and a school\'s touch.', 300),
    details: 'Every picture: the axe alone, large; the plain person holding it; and the same at game size, four ways round, on grass and on dark.\n\nGrades change a shape, never only a colour: crude (lumpy, tied to a bent stick), plain, good (longer horns, straps and a capped foot), fine (sweeping horns, a back spike, a wrapped grip), legendary (long horns, a hole through the blade, spikes top and foot, a set stone).\n\nSchool touches are effects on the head (flames, rime, sparks, blood, smoke, ooze, a glow), each with the soft effect outline, not the heavy one.\n\nTwo-handers (great, Dane, executioner\'s, pickaxe) are held across the front, the right hand at the shoulder and the left on the haft, like the Digger\'s spade.\n\nOpen: the effects need one small change in the game so the heavy outline skips them; and on the widest body a two-hander\'s head sits partly under the chin.' },
  ...FAMILY_BOARDS.map((b) => board(b, `${b.items.length} axes. Tick the ones that read right; say which feel off.`)),
  ...AXIS_BOARDS.map((b) => board(b, { grade: 'One axe at each grade. Does each step read as a step up?', material: 'One axe in each material. Do they read apart?', condition: 'One iron axe, worn and damaged five ways.', decor: 'One axe, decorated seven ways.', school: 'One axe with each school\'s touch.' }[b.id])),
];
const deck = { title: 'Axes: a pool of them (round 24)', topic: 'art', stack: 'r24-assets', priority: 2, cards };
const out = path.join(ROOT, 'tools/riffle/decks/r24-a24-axes.json');
fs.writeFileSync(out, JSON.stringify(deck, null, 2) + '\n');
console.log(out, cards.length, 'cards,', cards.reduce((n, c) => n + (c.items ? c.items.length : 0), 0), 'pictures');
