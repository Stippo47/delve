// lane a24-blunt: the boards to draw (each one spec; ids are file names).
import { FAMILIES } from '../../js/gear-blunt.js';
export const ITEMS = [];
const add = (id, spec, o = {}) => ITEMS.push({ id, spec, ...o });

// 1. every step of every family, in its own material (the pool's shapes)
for (const [fam, F] of Object.entries(FAMILIES)) F.grades.forEach((g, i) => add(`${fam}-${i}`, { family: fam, grade: i }));

// 2. material levels. On the stick and the club (the designer's base weapons) the material shows as what is fitted
//    to the wood: rough wood, wood, dark oak, then a lashed stone, a bone cap, a bronze, iron or gold cap.
for (const m of ['crude', 'oak', 'stone', 'bone', 'bronze', 'iron', 'gold']) add(`mat-stick-${m}`, { family: 'stick', grade: 1, material: m }, { why: 'Material level on the plain stick.' });
for (const m of ['crude', 'oak', 'stone', 'bone', 'bronze', 'iron', 'steel', 'gold']) add(`mat-club-${m}`, { family: 'club', grade: 2, material: m }, { why: 'Material level on the club.' });
for (const m of ['wood', 'stone', 'bone', 'bronze', 'steel', 'gold']) add(`mat-mace-${m}`, { family: 'mace', grade: 1, material: m }, { why: 'The ball mace in other materials: stone and bone are lashed on.' });
for (const m of ['stone', 'bronze', 'black', 'gold']) add(`mat-hammer-${m}`, { family: 'hammer', grade: 2, material: m }, { why: 'The war hammer in other materials.' });
for (const m of ['bronze', 'steel']) add(`mat-pan-${m}`, { family: 'pan', grade: 1, material: m }, { why: 'A copper-bright pan and a steel one.' });
add('mat-pin-stone', { family: 'pin', grade: 1, material: 'stone' }, { why: 'A marble rolling pin.' });

// 3. condition
add('cond-club-cracked', { family: 'club', grade: 2, condition: 'cracked' }, { why: 'A crack across the head and a bite out of its edge.' });
add('cond-club-splintered', { family: 'club', grade: 3, condition: 'splintered' }, { why: 'The end split open, slivers standing out.' });
add('cond-stick-bent', { family: 'stick', grade: 3, condition: 'bent' }, { why: 'Bent: the head kinks off the line of the haft.' });
add('cond-mace-dented', { family: 'mace', grade: 3, condition: 'dented' }, { why: 'Dents bitten into the flanges, dimples on the faces.' });
add('cond-mace-bent', { family: 'mace', grade: 1, condition: 'bent' }, { why: 'A bent haft.' });
add('cond-hammer-chipped', { family: 'hammer', grade: 2, condition: 'chipped' }, { why: 'Chips out of the head\'s edges.' });
add('cond-hammer-splintered', { family: 'hammer', grade: 3, condition: 'splintered' }, { why: 'A metal head can\'t splinter, so the haft splits just below it.' });
add('cond-maul-cracked', { family: 'maul', grade: 0, condition: 'cracked' }, { why: 'A cracked sledge.' });
add('cond-star-dented', { family: 'star', grade: 1, condition: 'dented' }, { why: 'A dented morning star.' });
add('cond-pan-dented', { family: 'pan', grade: 1, condition: 'dented' }, { why: 'A well-used pan.' });

// 4. decoration
add('dec-club-studs', { family: 'club', grade: 2, decor: ['studs'] }, { why: "Studs (Bearskin's club)." });
add('dec-club-bands', { family: 'club', grade: 2, decor: ['bands'] }, { why: 'Iron bands round the head.' });
add('dec-warclub-all', { family: 'club', grade: 3, decor: ['studs', 'bands', 'wrap'] }, { why: 'Studs, bands and a wrapped grip together.' });
add('dec-mace-engraving', { family: 'mace', grade: 3, decor: ['engraving'] }, { why: 'Engraved flanges.' });
add('dec-mace-wrap', { family: 'mace', grade: 1, decor: ['wrap'] }, { why: 'A leather-wrapped grip with a loose end.' });
add('dec-hammer-gem', { family: 'hammer', grade: 2, material: 'steel', decor: ['gem', 'engraving'] }, { why: 'A set stone and engraving.' });
add('dec-hammer-bands', { family: 'hammer', grade: 0, decor: ['bands'] }, { why: 'An iron-banded mallet.' });
add('dec-stick-wrap', { family: 'stick', grade: 3, decor: ['wrap', 'bands'] }, { why: 'A knobstick, banded and wrapped.' });
add('dec-maul-studs', { family: 'maul', grade: 1, material: 'oak', decor: ['studs', 'bands'] }, { why: 'A wooden maul, studded and banded.' });
add('dec-staff-wrap', { family: 'staff', grade: 1, decor: ['wrap', 'engraving'] }, { why: 'A wrapped, carved quarterstaff.' });

// 5. school touches: effects on the weapon, never a recolour
add('touch-club-fire', { family: 'club', grade: 2, touch: 'fire' }, { why: 'Fire: flames lick off the head, embers rise.' });
add('touch-mace-holy', { family: 'mace', grade: 3, touch: 'holy' }, { why: 'Holy: a soft glow and sparkles round the head.' });
add('touch-hammer-storm', { family: 'hammer', grade: 3, touch: 'storm' }, { why: "Lightning: bolts crackle off the head (Warhelm's storm)." });
add('touch-maul-earth', { family: 'maul', grade: 0, touch: 'earth' }, { why: 'Earth: rock clings to the head, grit and dust fall.' });
add('touch-star-frost', { family: 'star', grade: 1, touch: 'frost' }, { why: 'Frost: ice shards and rime.' });
add('touch-stick-fire', { family: 'stick', grade: 3, touch: 'fire' }, { why: 'A fire-touched knobstick: a torch in the making.' });
add('touch-flail-storm', { family: 'flail', grade: 2, touch: 'storm' }, { why: 'Lightning on a flail.' });
add('touch-bone-holy', { family: 'bone', grade: 0, touch: 'holy' }, { why: 'A holy relic bone.' });
add('touch-club-earth', { family: 'club', grade: 3, material: 'stone', touch: 'earth' }, { why: 'A stone-capped war club with an earth touch.' });
add('touch-pan-fire', { family: 'pan', grade: 1, touch: 'fire' }, { why: 'A pan with fire under it: still a pan, now a hot one.' });

// 6. any mix: rough, worn, dressed-up combinations
add('mix-1', { family: 'club', grade: 4, material: 'oak', condition: 'cracked', decor: ['bands'], touch: 'fire' }, { why: 'Any mix works: a cracked, banded great club, fire touch.' });
add('mix-2', { family: 'mace', grade: 4, material: 'gold', decor: ['gem', 'wrap'], touch: 'holy' }, { why: 'A gold winged mace, gem and wrap, holy touch.' });
add('mix-3', { family: 'spiked', grade: 1, material: 'crude', condition: 'bent' }, { why: 'A bent, rough spiked club.' });
add('mix-4', { family: 'greatclub', grade: 1, touch: 'earth', condition: 'chipped' }, { why: 'A chipped ogre club, earth touch.' });
add('mix-5', { family: 'flail', grade: 3, material: 'bronze', decor: ['wrap'], touch: 'frost' }, { why: 'A bronze twin flail, frost touch.' });

// 7. the same weapon on every build (it sits in each build's own fist)
add('builds-club', { family: 'club', grade: 2, decor: ['studs'] }, { why: 'The same club on each build: average, skinny, fat, brutish, feminine, old, young.', builds: [{ body: 'skinny' }, { body: 'fat', skin: 'tan' }, { body: 'brute', skin: 'brown', hair: 'bald' }, { body: 'feminine', hair: 'braids', hairCol: 'black' }, { body: 'old', hair: 'bald', hairCol: 'grey', beard: 'full' }, { body: 'young', hairCol: 'ginger' }] });
add('builds-maul', { family: 'maul', grade: 2 }, { why: 'A two-hander on each build.', builds: [{ body: 'skinny' }, { body: 'fat', skin: 'tan' }, { body: 'brute', skin: 'brown', hair: 'bald' }, { body: 'feminine', hair: 'braids', hairCol: 'black' }, { body: 'old', hair: 'bald', hairCol: 'grey', beard: 'full' }, { body: 'young', hairCol: 'ginger' }] });
