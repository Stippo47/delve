// Round 25 lane r25-heavy: the draft Riffle deck (not sent). node tools/r25-heavy/deck.mjs
import fs from 'node:fs'; import path from 'node:path';
import { BOARDS } from './pool.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../..');
const OUT = path.join(ROOT, 'tools/riffle/decks/r25-r25-heavy.json');
const img = (p) => path.relative(path.dirname(OUT), path.join(ROOT, p)).replace(/\\/g, '/');
const clip = (n) => img('docs/clips/r25-heavy/' + n);
const POOL = { axe: 'axes', blunt: 'blunt weapons', pole: 'polearms' };
const cut = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');
const cards = [];
cards.push({
  id: 'report', kind: 'report', rarity: 'rare', title: 'Heavy weapons, redone',
  text: 'Axes, blunt weapons and polearms done again from the approved heroes, drawn by the game itself.',
  why: 'Round 24\'s versions had the faults you named on other pools: odd outlines, shiny streaks, baked effects, small heads held in odd spots. Pin anything that still looks off.',
  details: [
    'Every picture is drawn and outlined by the game\'s own renderer, at full size and at game size.',
    'Shading is the heroes\' only: a soft fill lit from the top left and a darker right side. No streaks on wood, stone or iron. Steel blades keep the soft ground edge the Werewolf\'s hatchet has.',
    'Every hold copies a hero: the Bearskin\'s club, the Tower\'s mace, the Berserker\'s flail, the Warhelm\'s hammer, the Werewolf\'s hatchet, the Chef\'s pan, the Bulwark\'s and Harpooner\'s spears, the Huntress\'s javelin, the Haymaker\'s fork, and the Granny\'s two-handed hold for scythes, halberds, great axes and mauls. Each family has the hero\'s own piece as one of its steps.',
    'No glows, flames or sparkles are drawn on any weapon. Each one says where an effect would attach (along its edge or head) so animated effects can go on top.',
    'Every grade step changes the outline seen from above. A material changes how it is made: knapped stone is chipped and lashed on, cast metal is thicker and rounder, forged metal sits on a socket, a metal club gets a cap.',
    'Cut: round 24\'s cleavers, hand axes, cudgels, bone clubs, rolling pins, meat mallets, the war staff and great club, pikes, lances, and the many in-between polearms (ranseur, partisan, bardiche and others). Fewer families, each done properly.',
  ].join('\n\n'),
  parts: [
    { id: 'before', title: 'Round 24 (before)', text: 'Round 24\'s axes, blunt weapons and polearms on the plain person, drawn by the game.', images: [clip('study/r24-axes.png'), clip('study/r24-blunt.png'), clip('study/r24-pole.png')] },
    { id: 'heroes', title: 'Beside the heroes', text: 'Each family beside the approved hero who holds that kind of thing.', images: ['cmp-blunt.png', 'cmp-axes.png', 'cmp-pole.png'].map(clip) },
    { id: 'effects', title: 'Where effects go', text: 'No glow or flame is drawn on. Each weapon marks its edge or head (pink) for animated effects.', images: [clip('anchors.png')] },
    { id: 'arena', title: 'In a fight', text: 'Plain people holding a few of them in a room, at game size.', images: [clip('arena-1.png')] },
  ],
});
for (const B of BOARDS) {
  cards.push({
    id: B.id, kind: 'board', rarity: B.id === 'stick' || B.id === 'club' || /mats/.test(B.id) ? 'uncommon' : 'common',
    title: cut(B.title, 26), text: cut(B.text, 110),
    why: `${B.items.length} pictures. Each: the weapon alone, then held, then held at game size. Tick the ones that work and comment on any that don\'t.`,
    pick: B.pick,
    items: B.items.map((it) => ({ id: it.id, label: cut(it.label, 30), image: clip(it.id + '.png'), text: it.text })),
  });
}
const deck = { title: 'Round 25: heavy weapons, redone', topic: 'art', stack: 'r25-art', order: 25, cards };
fs.writeFileSync(OUT, JSON.stringify(deck, null, 1));
console.log('wrote', path.relative(ROOT, OUT), cards.length, 'cards');
