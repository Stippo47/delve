// Round 24 (lane abil24): writes the draft Riffle deck tools/riffle/decks/r24-abil24.json from the films in
// docs/clips/abil24 (one report card per hero of the 0.19 deck nobody looked at, a part per ability with its tier films,
// and a report card on the previews' fix with before / after films). Not sent: the lead reviews it first.
//   node tools/abil24/deck.mjs
import fs from 'node:fs';
import path from 'node:path';
const { HEROES } = await import('../../js/heroes.js');
const HERO20 = 'seer chef beekeeper quartermaster crossbowman falconer grenadier harpooner huntress marksman ninja pirate slinger trapper gladiator jester samurai valkyrie engineer werewolf'.split(' ');
const CL = 'docs/clips/abil24', REL = '../../../docs/clips/abil24/';
const T = ['I', 'II', 'III'];
// tiers left out: the very same loop as the tier before (tools/abil24/check.mjs, "tierSame" with =)
const SKIP = new Set(['marksman-aimedShot-II']);
// a part's words when the tiers' own words run past Riffle's 110
const SHORT = {
  'crossbowman:pavise': 'I: one pavise, 7s. II: 10s, reloads faster behind it. III: three, in a slanted row.',
  'marksman:aimedShot': 'I: 2.5x through the first. II: through the whole line (same film as I here). III: knocks out the first.',
  'pirate:grog': 'I: takes 20% less, 5s. II: nothing knocks her about. III: tosses a bottle to a hurt friend.',
  'jester:mock': 'I: haste and a shield of 20, the foe confused. II: longer, more. III: the foe is stunned too.',
  'jester:juggle': 'I: three balls. II: they daze. III: four, and the first hit is whisked to the next bounce.',
  'valkyrie:valkyrieCall': 'I: back up at 25%, once a room. II: at 40%. III: she flies the two of them clear.',
  'werewolf:frenzy': 'I: up to 60% faster, heals up to 6%. II: heals up to 9%. III: at full speed he howls: staggered.',
};
const clip = (n) => (fs.existsSync(path.join(CL, n + '.mp4')) ? REL + n + '.mp4' : null);
const cards = [];
for (const h of HERO20) {
  const H = HEROES[h], parts = [];
  for (const a of H.abilities) {
    const vids = [1, 2, 3].map((t) => `${h}-${a.id}-${T[t - 1]}`).filter((n) => !SKIP.has(n)).map(clip).filter(Boolean);
    if (!vids.length) continue;
    let text = SHORT[h + ':' + a.id] || a.tiers.map((x, i) => T[i] + ': ' + x).join(' ');
    if (text.length > 110) throw new Error('part text too long: ' + h + ':' + a.id + ' ' + text.length);
    parts.push({ id: a.id, title: a.name.slice(0, 26), text, videos: vids });
  }
  const title = (H.name + ': fresh look').slice(0, 26);
  cards.push({ id: h, kind: 'report', rarity: 'common', title,
    text: 'Each ability in a real little fight, filmed at I, II and III. Does each read well?',
    why: 'You never got to these from 0.19 and those clips were on straw targets. These are the Book\'s own previews: the enemies walk up and swing, archers loose real arrows that fly and can miss. One film per tier, the tier\'s words under each.',
    pick: 'Mark any ability that doesn\'t read well and say what\'s off; the rest stay.',
    videos: parts.length ? [parts[0].videos[parts[0].videos.length - 1]] : [], parts });
}
// the fix
const B = (n) => REL + 'fix/' + n + '.mp4';
cards.unshift({ id: 'fix', kind: 'report', rarity: 'rare', title: 'Enemies attack for real',
  text: 'Straw targets gone from the films. Enemies come at once and swing, shots fly, no hit from nowhere.',
  why: 'The 0.19 clips were filmed on straw targets that never moved: a dodge or a block was shown against a blow nobody swung. The new films are the Book\'s previews, real little fights. Each part is the same ability before and after.',
  pick: 'Keep; mark a part that still shows a hit from nowhere.',
  videos: [B('substitution-after')],
  parts: [
    { id: 'straw', title: 'No more straw targets', text: 'Substitution. Before: straw targets, the log pops up with no one swinging. Now a hobgoblin swings at her.', videos: [B('substitution-before'), B('substitution-after')] },
    { id: 'reach', title: 'No one just walking', text: 'Fireball. Before: the orc at the back walked all loop, never struck. Now an archer there shoots at once.', videos: [B('fireball-before'), B('fireball-after')] },
    { id: 'check', title: 'Every preview checked', text: 'All 180 abilities, 3 tiers: hits from nowhere 0 (the films had them). Foes only walking: 73 abilities, now 55.' },
    { id: 'struck', title: 'A stun you see struck', text: 'Rally Cry. Before: friends stood stunned from the start. Now the orcs strike the stun and staggers on first.', videos: [B('rallycry-before'), B('rallycry-after')] },
  ] });
const deck = { title: 'Abilities: a fresh look', topic: 'art', stack: 'r24', order: 30, cards };
for (const c of cards) for (const [k, n] of [['title', 26], ['text', 110], ['why', 300], ['pick', 150]]) if ((c[k] || '').length > n) throw new Error(c.id + ' ' + k + ' ' + c[k].length);
for (const c of cards) for (const p of c.parts || []) if (p.title.length > 26 || p.text.length > 110) throw new Error(c.id + ':' + p.id + ' part too long');
for (const c of cards) for (const p of c.parts || []) for (const v of p.videos || []) if (!fs.existsSync(path.join('tools/riffle/decks', v))) console.log('missing', v);
fs.writeFileSync('tools/riffle/decks/r24-abil24.json', JSON.stringify(deck, null, 1) + '\n');
console.log(cards.length, 'cards,', cards.reduce((a, c) => a + (c.parts || []).reduce((b, p) => b + (p.videos || []).length, 0), 0), 'films');
