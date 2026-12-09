// the report's pictures: each approved hero beside the same kind of weapon from this pool, and a room at game size
const O = 'docs/clips/r25-heavy/';
const pair = (hero, gen, spec, label) => [{ url: '@' + hero, label: hero[0].toUpperCase() + hero.slice(1) + ' (approved)', liked: true }, { gen, hold: {}, spec, label }];
const U = (gen, spec, hold, x, y, face = 90) => ({ gen, spec, hold, x, y, face, team: 'player' });
export default [
  { out: O + 'cmp-blunt.png', fn: 'side', spec: { title: 'Blunt: the approved hero, then the same piece from the pool on the plain person', big: 2.6, cols: 6, items: [
    ...pair('bearskin', 'blunt', { family: 'club', grade: 2 }, 'Root club'), ...pair('tower', 'blunt', { family: 'mace', grade: 3 }, 'Flanged mace'), ...pair('berserker', 'blunt', { family: 'flail', grade: 3 }, 'War flail'),
    ...pair('warhelm', 'blunt', { family: 'hammer', grade: 2 }, 'War hammer'), ...pair('chef', 'blunt', { family: 'pan', grade: 1 }, 'Frying pan'), ...pair('granny', 'blunt', { family: 'maul', grade: 2 }, 'Maul (two hands)')] } },
  { out: O + 'cmp-axes.png', fn: 'side', spec: { title: 'Axes: the Werewolf\'s hatchet, then the pool\'s', big: 2.6, cols: 6, items: [
    ...pair('werewolf', 'axe', { family: 'hatchet', grade: 1 }, 'Hatchet'), { gen: 'axe', hold: {}, spec: { family: 'bearded', grade: 1 }, label: 'Bearded axe' }, { gen: 'axe', hold: {}, spec: { family: 'battle', grade: 1 }, label: 'Battle axe' },
    ...pair('granny', 'axe', { family: 'great', grade: 1 }, 'Great axe (two hands)')] } },
  { out: O + 'cmp-pole.png', fn: 'side', spec: { title: 'Polearms: the approved hero, then the pool\'s', big: 2.6, cols: 6, items: [
    ...pair('bulwark', 'pole', { family: 'spear', grade: 3 }, 'Winged spear'), ...pair('harpooner', 'pole', { family: 'harpoon', grade: 2 }, 'Barbed harpoon'), ...pair('huntress', 'pole', { family: 'javelin', grade: 1 }, 'Javelin'),
    ...pair('haymaker', 'pole', { family: 'pitchfork', grade: 2 }, 'Pitchfork'), ...pair('granny', 'pole', { family: 'scythe', grade: 1 }, 'Scythe')] } },
  { out: O + 'arena-1.png', fn: 'arena', spec: { theme: 'crypt', W: 620, H: 494, zoom: 0.8, units: [
    { kind: 'bearskin', x: 120, y: 150, face: 90 }, U('blunt', { family: 'club', grade: 3 }, { body: 'brute', hair: 'shaved', beard: 'full' }, 190, 150),
    U('blunt', { family: 'stick', grade: 1 }, { body: 'skinny', hair: 'messy' }, 260, 150), U('blunt', { family: 'mace', grade: 3 }, { body: 'average', cloth: 'woad' }, 330, 150),
    U('axe', { family: 'hatchet', grade: 2 }, { body: 'feminine', hair: 'ponytail', skin: 'brown' }, 400, 150), U('axe', { family: 'great', grade: 1 }, { body: 'fat', beard: 'long' }, 480, 150),
    { kind: 'bulwark', x: 130, y: 300, face: 90 }, U('pole', { family: 'spear', grade: 2 }, { body: 'average', hair: 'crop', skin: 'dark' }, 200, 300),
    U('pole', { family: 'trident', grade: 2 }, { body: 'old', hair: 'balding', beard: 'full' }, 270, 300), U('pole', { family: 'halberd', grade: 1 }, { body: 'brute', hair: 'mohawk' }, 350, 300),
    U('blunt', { family: 'flail', grade: 3 }, { body: 'young', hair: 'curly' }, 420, 300), U('pole', { family: 'scythe', grade: 1 }, { body: 'old', hair: 'bun', hairCol: 'grey' }, 500, 300),
    { kind: 'skeleton', x: 300, y: 420, face: -90, team: 'enemy' }] } },
];
const A = (gen, family, grade, label) => ({ gen, spec: { family, grade }, label });


export const anchors = [
  { out: 'docs/clips/r25-heavy/anchors.png', fn: 'anchors', spec: { title: 'fxAnchor: the line along the striking edge or head, the dot its middle (for the animated effects)', cols: 6, px: 380, items: [
    A('axe', 'hatchet', 1, 'hatchet'), A('axe', 'battle', 3, 'battle axe'), A('axe', 'double', 2, 'double axe'), A('axe', 'pick', 1, 'war pick'), A('axe', 'great', 1, 'great axe'), A('blunt', 'stick', 1, 'stick'),
    A('blunt', 'club', 2, 'root club'), A('blunt', 'mace', 3, 'flanged mace'), A('blunt', 'star', 3, 'morning star'), A('blunt', 'flail', 3, 'flail'), A('blunt', 'hammer', 2, 'war hammer'), A('blunt', 'maul', 2, 'maul'),
    A('blunt', 'pan', 1, 'pan'), A('pole', 'spear', 3, 'spear'), A('pole', 'trident', 2, 'trident'), A('pole', 'pitchfork', 2, 'pitchfork'), A('pole', 'halberd', 1, 'halberd'), A('pole', 'scythe', 1, 'scythe')] } },
];
