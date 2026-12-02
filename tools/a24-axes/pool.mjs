// lane a24-axes: the axe pool, as named specs for the boards. Every item is drawn by js/gear-axes.js from its spec;
// nothing here is a picture. Families first (each one a board), then the axes of variation shown on one axe each.
// Item: [id, label (short, everyday words), spec, text]
const I = (id, label, spec, text = '') => ({ id, label, spec, text });
export const FAMILY_BOARDS = [
  { id: 'hatchet', title: 'Hatchets', why: 'The Werewolf\'s hatchet, lifted as it is, then graded. A short haft and a small rounded head.', items: [
    I('hatchet-crude', 'Crude hatchet', { family: 'hatchet', grade: 'crude', material: 'iron' }, 'Lumpy head tied to a bent stick.'),
    I('hatchet', 'Hatchet', { family: 'hatchet' }, 'The Werewolf\'s hatchet, as today.'),
    I('hatchet-good', 'Good hatchet', { family: 'hatchet', grade: 'good' }, 'Longer horns, straps down the haft, a capped foot.'),
    I('hatchet-bronze', 'Fine bronze hatchet', { family: 'hatchet', grade: 'fine', material: 'bronze' }, 'Cast bronze with a raised rib; a back spike.'),
    I('hatchet-old', 'Old rusty hatchet', { family: 'hatchet', material: 'iron', condition: ['rusted', 'chipped'] }, 'Rust eating in from a chipped edge.'),
  ], pick: ['hatchet-crude', 'hatchet-good'] },
  { id: 'woodaxe', title: 'Wood axes', why: 'The woodcutter\'s axe: longer haft, a narrow wedge and a heavy square back. A peasant\'s first axe.', items: [
    I('woodaxe-crude', 'Crude wood axe', { family: 'woodaxe', grade: 'crude', material: 'iron' }, 'A rough wedge tied on.'),
    I('woodaxe', 'Wood axe', { family: 'woodaxe', material: 'iron' }, 'Narrow wedge, heavy square back.'),
    I('woodaxe-worn', 'Worn wood axe', { family: 'woodaxe', grade: 'good', material: 'iron', condition: ['notched'], decor: ['wrapped'] }, 'Years of use: a nicked edge, a wrapped haft.'),
    I('woodaxe-fine', 'Fine wood axe', { family: 'woodaxe', grade: 'fine' }, 'Sharper horns, the back drawn out to a spike.'),
  ], pick: ['woodaxe', 'woodaxe-worn'] },
  { id: 'stone', title: 'Stone axes', why: 'The oldest axes: a knapped hand axe with no haft, and stone heads pushed through a thick haft and tied.', items: [
    I('handaxe-crude', 'Rough hand axe', { family: 'handaxe', grade: 'crude', material: 'stone' }, 'A chunk of stone, no haft.'),
    I('handaxe', 'Flint hand axe', { family: 'handaxe' }, 'Knapped flint, flake scars round the point.'),
    I('handaxe-obsidian', 'Obsidian hand axe', { family: 'handaxe', grade: 'fine', material: 'obsidian', decor: ['wrapped'] }, 'Black glass, a wrapped grip.'),
    I('stoneaxe-crude', 'Crude stone axe', { family: 'stoneaxe', grade: 'crude' }, 'A stone pushed through a bent club.'),
    I('stoneaxe', 'Stone axe', { family: 'stoneaxe' }, 'Ground stone through a thick haft, tied twice.'),
    I('stoneaxe-flint', 'Flint axe with feathers', { family: 'stoneaxe', grade: 'good', material: 'flint', decor: ['feathers'] }, 'Knapped flint, feathers under the head.'),
    I('stoneaxe-obsidian', 'Obsidian axe', { family: 'stoneaxe', grade: 'fine', material: 'obsidian' }, 'Black glass head, a wrapped grip.'),
  ], pick: ['handaxe', 'stoneaxe-obsidian'] },
  { id: 'throwing', title: 'Throwing axes', why: 'A short haft and a head swept up to a point (the francisca). Small and light: thrown, then picked up.', items: [
    I('throwing', 'Throwing axe', { family: 'throwing', material: 'iron' }, 'Head swept up, no beard.'),
    I('throwing-good', 'Good throwing axe', { family: 'throwing', grade: 'good' }, 'Longer sweep, straps, a capped foot.'),
    I('throwing-bronze', 'Engraved bronze throwing axe', { family: 'throwing', grade: 'fine', material: 'bronze', decor: ['engraved'] }, 'Cast bronze, a cut border and scroll.'),
    I('throwing-storm', 'Storm throwing axe', { family: 'throwing', grade: 'legendary', school: 'lightning' }, 'Sparks arc off the edge.'),
  ], pick: ['throwing', 'throwing-storm'] },
  { id: 'tomahawk', title: 'Tomahawks', why: 'A thin haft, a small narrow head and a pipe bowl behind, feathers hanging under the head.', items: [
    I('tomahawk-stone', 'Stone tomahawk', { family: 'tomahawk', grade: 'crude', material: 'stone' }, 'A stone head tied on, feathers.'),
    I('tomahawk', 'Tomahawk', { family: 'tomahawk' }, 'Narrow head, pipe bowl, feathers.'),
    I('tomahawk-copper', 'Copper tomahawk', { family: 'tomahawk', grade: 'good', material: 'copper' }, 'Cast copper, straps down the haft.'),
    I('tomahawk-fine', 'Inlaid tomahawk', { family: 'tomahawk', grade: 'fine', decor: ['feathers', 'inlaid'] }, 'A gold wire wave, a wrapped grip.'),
  ], pick: ['tomahawk', 'tomahawk-fine'] },
  { id: 'cleaver', title: 'Cleavers', why: 'The Orc\'s cleaver: a broad flat blade on a short handle. Butchers and brutes.', items: [
    I('cleaver-crude', 'Crude cleaver', { family: 'cleaver', grade: 'crude', material: 'iron' }, 'A lumpy slab of iron.'),
    I('cleaver', 'Cleaver', { family: 'cleaver' }, 'The Orc\'s cleaver, as today.'),
    I('cleaver-butcher', 'Butcher\'s cleaver', { family: 'cleaver', material: 'iron', condition: ['notched'], school: 'blood' }, 'Nicked and bloodied.'),
    I('cleaver-fine', 'Fine cleaver', { family: 'cleaver', grade: 'fine', decor: ['engraved'] }, 'Bigger blade, a cut border.'),
  ], pick: ['cleaver', 'cleaver-butcher'] },
  { id: 'bearded', title: 'Bearded axes', why: 'The Axe Bandit\'s axe: a long beard hooked down toward the hand. The ladder from crude to legendary.', items: [
    I('bearded-crude', 'Crude bearded axe', { family: 'bearded', grade: 'crude', material: 'iron' }, 'Lumpy, tied on, a bent haft.'),
    I('bearded', 'Bearded axe', { family: 'bearded' }, 'The Axe Bandit\'s axe, as today.'),
    I('bearded-good', 'Good bearded axe', { family: 'bearded', grade: 'good', material: 'iron' }, 'Longer beard, straps, a capped foot.'),
    I('bearded-fine', 'Runed bearded axe', { family: 'bearded', grade: 'fine', decor: ['runed'] }, 'Sweeping horns, a back spike, runes.'),
    I('bearded-legend', 'Frost-touched bearded axe', { family: 'bearded', grade: 'legendary', decor: ['inlaid'], school: 'frost' }, 'Long horns, a pierced blade, ice on the edge.'),
  ], pick: ['bearded-good', 'bearded-legend'] },
  { id: 'battle', title: 'Battle axes', why: 'The skeleton Brute\'s axe: a broad crescent and a spike behind. A soldier\'s axe.', items: [
    I('battle-crude', 'Crude battle axe', { family: 'battle', grade: 'crude', material: 'iron' }, 'Lumpy crescent, tied on.'),
    I('battle', 'Battle axe', { family: 'battle' }, 'The Brute\'s axe, as today.'),
    I('battle-black', 'Black iron battle axe', { family: 'battle', grade: 'good', material: 'blackiron' }, 'Hammered black iron, straps.'),
    I('battle-studded', 'Studded battle axe', { family: 'battle', grade: 'fine', decor: ['studded', 'spiked'] }, 'Spikes behind, studs down the haft.'),
    I('battle-fire', 'Fire-touched battle axe', { family: 'battle', grade: 'legendary', school: 'fire' }, 'Flames lick off a hot edge.'),
  ], pick: ['battle-studded', 'battle-fire'] },
  { id: 'double', title: 'Double axes', why: 'Two matched blades, one each side of the haft.', items: [
    I('double-broken', 'Broken double axe', { family: 'double', material: 'iron', condition: ['broken'] }, 'One blade snapped off half way.'),
    I('double', 'Double axe', { family: 'double' }, 'Two matched blades.'),
    I('double-bronze', 'Bronze double axe', { family: 'double', grade: 'good', material: 'bronze' }, 'Cast bronze, a raised rib.'),
    I('double-silver', 'Engraved silver double axe', { family: 'double', grade: 'fine', material: 'silver', decor: ['engraved'] }, 'A spike on top, cut borders.'),
    I('double-holy', 'Holy double axe', { family: 'double', grade: 'legendary', material: 'gold', school: 'holy' }, 'Gold, glowing, little stars.'),
  ], pick: ['double', 'double-holy'] },
  { id: 'hooked', title: 'Hooked axes', why: 'The beard ends in a barb that curls back: it catches and drags (the creator plan\'s "hooked" head).', items: [
    I('hooked', 'Hooked axe', { family: 'hooked', material: 'iron' }, 'A barb under the blade.'),
    I('hooked-good', 'Good hooked axe', { family: 'hooked', grade: 'good' }, 'Longer barb, straps.'),
    I('hooked-poison', 'Poisoned hooked axe', { family: 'hooked', grade: 'good', material: 'iron', school: 'poison' }, 'Green ooze drips off the edge.'),
    I('hooked-fine', 'Fine black hooked axe', { family: 'hooked', grade: 'fine', material: 'blackiron' }, 'Black iron, a back spike.'),
  ], pick: ['hooked', 'hooked-poison'] },
  { id: 'crescent', title: 'Crescent axes', why: 'A half-moon blade whose points come back to the haft, open in the middle.', items: [
    I('crescent', 'Crescent axe', { family: 'crescent' }, 'Half moon, open middle, a back spike.'),
    I('crescent-bronze', 'Bronze crescent axe', { family: 'crescent', grade: 'good', material: 'bronze' }, 'Cast bronze, longer points.'),
    I('crescent-silver', 'Silver crescent axe', { family: 'crescent', grade: 'fine', material: 'silver', decor: ['engraved'] }, 'Silver, a cut border.'),
    I('crescent-shadow', 'Shadow crescent axe', { family: 'crescent', grade: 'legendary', material: 'blackiron', school: 'shadow' }, 'Black iron trailing dark smoke.'),
  ], pick: ['crescent', 'crescent-shadow'] },
  { id: 'picks', title: 'Picks', why: 'Axes turned to points: the war pick (a beak and a hammer), the ice axe (toothed pick, adze, foot spike), the miner\'s pickaxe (two hands, the Digger\'s tool kit).', items: [
    I('warpick', 'War pick', { family: 'warpick', material: 'iron' }, 'A beak one side, a hammer the other.'),
    I('warpick-fine', 'Studded war pick', { family: 'warpick', grade: 'fine', material: 'blackiron', decor: ['studded'] }, 'Black iron, studs, wrapped grip.'),
    I('iceaxe', 'Ice axe', { family: 'iceaxe' }, 'Toothed pick, flat adze, foot spike.'),
    I('iceaxe-frost', 'Frost ice axe', { family: 'iceaxe', grade: 'fine', school: 'frost', decor: ['wrapped'] }, 'Rime and ice on the pick.'),
    I('pickaxe-crude', 'Crude pickaxe', { family: 'pickaxe', grade: 'crude', material: 'iron' }, 'Lumpy points, tied on.'),
    I('pickaxe', 'Pickaxe', { family: 'pickaxe', material: 'iron' }, 'Two long points, two hands.'),
    I('pickaxe-old', 'Old rusty pickaxe', { family: 'pickaxe', material: 'iron', condition: ['rusted', 'chipped'] }, 'Rust and chipped points.'),
  ], pick: ['warpick', 'iceaxe'] },
  { id: 'dane', title: 'Dane axes', why: 'Two hands: a very long haft and a thin, wide crescent. Reach and sweep.', items: [
    I('dane', 'Dane axe', { family: 'dane' }, 'Long haft, thin wide crescent.'),
    I('dane-good', 'Good Dane axe', { family: 'dane', grade: 'good', material: 'iron' }, 'Wider horns, straps.'),
    I('dane-runed', 'Runed Dane axe', { family: 'dane', grade: 'fine', decor: ['runed'] }, 'Runes, a back spike, wrapped grip.'),
    I('dane-storm', 'Storm Dane axe', { family: 'dane', grade: 'legendary', school: 'lightning' }, 'Sparks arc off the edge.'),
  ], pick: ['dane', 'dane-storm'] },
  { id: 'great', title: 'Great axes', why: 'Two hands: two big moon blades and a spike on top. The Barbarian\'s axe.', items: [
    I('great-crude', 'Crude great axe', { family: 'great', grade: 'crude', material: 'iron' }, 'Lumpy blades, tied, a bent haft.'),
    I('great', 'Great axe', { family: 'great' }, 'Two moon blades, a top spike.'),
    I('great-good', 'Good great axe', { family: 'great', grade: 'good' }, 'Longer horns, straps, a capped foot.'),
    I('great-black', 'Spiked black great axe', { family: 'great', grade: 'fine', material: 'blackiron', decor: ['spiked'] }, 'Black iron, spikes, wrapped grip.'),
    I('great-fire', 'Fire-touched great axe', { family: 'great', grade: 'legendary', school: 'fire' }, 'Flames on both edges.'),
  ], pick: ['great', 'great-fire'] },
  { id: 'executioner', title: 'Executioner\'s axes', why: 'Two hands: a heavy square blade with a straight edge and a hanging hole.', items: [
    I('executioner', 'Executioner\'s axe', { family: 'executioner', material: 'iron' }, 'Square blade, straight edge, a hole.'),
    I('executioner-old', 'Old executioner\'s axe', { family: 'executioner', material: 'iron', condition: ['rusted', 'notched'], school: 'blood' }, 'Rusty, nicked and bloodied.'),
    I('executioner-black', 'Engraved black executioner\'s axe', { family: 'executioner', grade: 'fine', material: 'blackiron', decor: ['engraved'] }, 'Black iron, cut border.'),
    I('executioner-shadow', 'Shadow executioner\'s axe', { family: 'executioner', grade: 'legendary', school: 'shadow' }, 'Dark smoke trails off it.'),
  ], pick: ['executioner', 'executioner-old'] },
];
// the axes of variation, each shown on one axe so only that one thing changes
const one = (base, key, list, title, why, labelOf, textOf) => ({ id: key, title, why, items: list.map((k) => I(`${key}-${k}`, labelOf(k), { ...base, [key]: key === 'condition' || key === 'decor' ? [k] : k }, textOf(k))), pick: [] });
import { AXE_MATERIALS, AXE_CONDITIONS, AXE_DECOR, AXE_SCHOOLS, AXE_GRADES } from '../../js/gear-axes.js';
export const AXIS_BOARDS = [
  one({ family: 'bearded' }, 'grade', Object.keys(AXE_GRADES), 'Grades, one shape a step', 'The same bearded axe at each grade. Each step adds a shape you can see from above; colour never changes the grade.', (k) => AXE_GRADES[k].name, (k) => AXE_GRADES[k].note),
  one({ family: 'bearded' }, 'material', Object.keys(AXE_MATERIALS), 'Materials', 'The same bearded axe in each material. Each is worked its own way: knapped, ground, cast, forged; stone, glass and bone are tied on.', (k) => AXE_MATERIALS[k].name, (k) => AXE_MATERIALS[k].note || ''),
  one({ family: 'battle', material: 'iron' }, 'condition', Object.keys(AXE_CONDITIONS), 'Condition', 'The same iron battle axe, worn and damaged. Any of these mix.', (k) => AXE_CONDITIONS[k].name, (k) => AXE_CONDITIONS[k].note),
  one({ family: 'battle' }, 'decor', Object.keys(AXE_DECOR), 'Decoration', 'The same battle axe, decorated. Any of these mix.', (k) => AXE_DECOR[k].name, (k) => AXE_DECOR[k].note),
  one({ family: 'bearded' }, 'school', Object.keys(AXE_SCHOOLS).filter((k) => k !== 'none'), 'School touches', 'The same bearded axe with a school\'s touch: an effect on the head, never a recolour.', (k) => AXE_SCHOOLS[k].name, (k) => AXE_SCHOOLS[k].note),
];
export const ALL_BOARDS = [...FAMILY_BOARDS, ...AXIS_BOARDS];
