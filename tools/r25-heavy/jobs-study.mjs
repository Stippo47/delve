// The study pictures: the approved heroes holding these kinds of weapon, and round 24's pieces, all through the game renderer.
const O = 'docs/clips/r25-heavy/study/';
const heroes = ['berserker', 'bearskin', 'warhelm', 'werewolf', 'digger', 'paladin', 'haymaker', 'harpooner', 'huntress', 'bulwark', 'valkyrie', 'granny', 'chef'];
const P = {}; // plain person
const jobs = [
  { out: O + 'heroes-a.png', fn: 'side', spec: { title: 'Approved heroes holding heavy weapons (game renderer, 3x game size)', big: 3, items: heroes.slice(0, 7).map((k) => ({ url: '@' + k, label: k })) } },
  { out: O + 'heroes-b.png', fn: 'side', spec: { title: 'Approved heroes holding polearms and the pan', big: 3, items: heroes.slice(7).map((k) => ({ url: '@' + k, label: k })) } },
  { out: O + 'r24-axes.png', fn: 'side', spec: { title: 'Round 24 axes, held', big: 3, cols: 6, items: [
    ['hatchet', 'plain'], ['bearded', 'plain'], ['battle', 'plain'], ['double', 'plain'], ['great', 'plain'], ['dane', 'plain'],
    ['hatchet', 'crude', 'iron'], ['bearded', 'fine'], ['battle', 'legendary'], ['crescent', 'plain'], ['executioner', 'plain', 'iron'], ['pickaxe', 'plain', 'iron']]
    .map(([family, grade, material]) => ({ gen: 'axe', hold: P, spec: { family, grade, material }, label: family + ' ' + grade })) } },
  { out: O + 'r24-blunt.png', fn: 'side', spec: { title: 'Round 24 blunt, held', big: 3, cols: 6, items: [
    ['stick', 1], ['stick', 3], ['club', 2], ['club', 3], ['mace', 1], ['mace', 4], ['star', 1], ['flail', 3], ['hammer', 3], ['maul', 1], ['pan', 1], ['staff', 1]]
    .map(([family, grade]) => ({ gen: 'blunt', hold: P, spec: { family, grade }, label: family + ' ' + grade })) } },
  { out: O + 'r24-pole.png', fn: 'side', spec: { title: 'Round 24 polearms, held', big: 3, cols: 6, items: [
    ['spear', 2], ['winged', 2], ['pike', 2], ['javelin', 2], ['pitchfork', 2], ['trident', 2], ['harpoon', 2], ['halberd', 2], ['glaive', 2], ['scythe', 1], ['bardiche', 2], ['naginata', 2]]
    .map(([family, grade]) => ({ gen: 'pole', hold: P, spec: { family, grade }, label: family + ' ' + grade })) } },
];
export default jobs;
