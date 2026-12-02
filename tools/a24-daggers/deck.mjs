// lane a24-daggers: writes the draft Riffle deck tools/riffle/decks/r24-a24-daggers.json (not sent).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../bases19/lib.mjs';
import { SETS } from './sets.mjs';
import { daggerName, DAGGER_FAMILIES, normalDagger } from '../../js/gear-daggers.js';
const img = (set, id) => `../../../docs/clips/a24-daggers/${set}/${id}.png`;
const thumb = (id) => `../../../docs/clips/a24-daggers/thumbs/${id}.png`;
const item = (set, it, label, text) => ({ id: it.id, label: label.slice(0, 30), image: img(set, it.id), thumb: thumb(it.id), ...(text ? { text } : {}) });
const short = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '.');
const cards = [];
cards.push({
  id: 'report', kind: 'report', rarity: 'rare', title: 'Daggers and knives',
  text: '22 kinds of knife, 60 shapes by grade; any material, wear, trim or magic touch on any of them.',
  why: 'Built in code from the Bandit\'s, Shade\'s and Twinfang\'s knives, so any mix works: a rusty bronze kris, a gemmed stiletto of frost. Grades change the shape (guard, length, hook, waves), never the colour.',
  details: fs.readFileSync(path.join(ROOT, 'docs/a24-daggers.md'), 'utf8').split('\n## The pool')[0].replace(/^# .*\n/, '').trim().slice(0, 2400),
});
// one board per family group (small families share a board)
const groups = [
  ['dagger', 'Daggers, grade by grade', ['dagger'], ['dagger-2', 'dagger-4', 'dagger-5']],
  ['fang', 'Fangs and claws', ['fang', 'karambit'], ['fang-3', 'karambit-3']],
  ['kitchen', 'Kitchen and work knives', ['kitchen', 'carving', 'cleaver', 'sickle'], ['kitchen-2', 'cleaver-3', 'sickle-3']],
  ['long', 'Long and thin knives', ['stiletto', 'dirk', 'seax', 'tanto', 'hunting'], ['stiletto-4', 'dirk-4', 'tanto-3']],
  ['odd', 'Odd shapes', ['kris', 'parry', 'breaker', 'push'], ['kris-4', 'parry-4', 'push-3']],
  ['tools', 'Thrown and hidden', ['throwing', 'kunai', 'hidden'], ['throwing-3', 'kunai-3', 'hidden-4']],
  ['old', 'Stone, bone and cult', ['bone', 'flint', 'ritual'], ['bone-3', 'flint-2', 'ritual-5']],
];
for (const [id, title, fams, pick] of groups) {
  const items = fams.flatMap((fam) => SETS[fam].map((it) => item(fam, it, daggerName(it.main), short(DAGGER_FAMILIES[fam].note, 110))));
  cards.push({ id: 'b-' + id, kind: 'board', rarity: 'common', title, text: 'Each kind from its plainest grade up. Big alone, then held by the plain person at game size.', why: 'Tick the shapes that read as a new step at game size; comment on any that look off or too much.', pick, items });
}
const sets = [
  ['material', 'Materials', 'The same dagger in each material. Stone and glass are knapped; bone is uneven; crystal has facets.', ['mat-bronze', 'mat-gold', 'mat-obsidian']],
  ['condition', 'Wear and damage', 'Chipped, rusty (green on bronze), a snapped point, a cracked stone blade.', ['cond-chipped-dagger-steel', 'cond-broken-dagger-steel', 'cond-rusty-dagger-iron']],
  ['decor', 'Trims', 'Engraving, gems, a cloth-wrapped grip with tails, gold inlay, a saw back.', ['decor-wrapped-dagger', 'decor-gemmed-dagger', 'decor-serrated-dagger']],
  ['touch', 'Magic touches', 'A school\'s touch on the blade: drips, flames, ice, sparks, smoke, blood, light. Never a new colour.', ['touch-fire', 'touch-frost', 'touch-poison']],
  ['pair', 'Pairs for twin blades', 'Two in hand, the left an exact mirror (the Twinfang\'s rule), or two different blades.', ['pair-fangs', 'pair-sword-catcher', 'pair-kunai']],
];
for (const [set, title, text, pick] of sets) {
  const items = SETS[set].map((it) => { let label = daggerName(it.main); if (it.off === 'same') label = 'Two: ' + label; else if (it.off) label = label + ' + ' + daggerName(it.off); return item(set, it, label); });
  cards.push({ id: 'b-' + set, kind: 'board', rarity: 'common', title, text: short(text, 110), why: 'Tick what reads at game size and fits the heroes; comment on anything too much or too faint.', pick, items });
}
const deck = { title: 'Round 24: daggers and knives', topic: 'art', stack: 'r24-assets', priority: 2, cards };
const out = path.join(ROOT, 'tools/riffle/decks/r24-a24-daggers.json');
fs.writeFileSync(out, JSON.stringify(deck, null, 2) + '\n');
console.log(cards.length, 'cards,', cards.reduce((n, c) => n + (c.items ? c.items.length : 0), 0), 'board items ->', out);
for (const c of cards) for (const [k, n] of [['title', 26], ['text', 110], ['why', 300]]) if (c[k] && c[k].length > n) console.log('LONG', c.id, k, c[k].length);
