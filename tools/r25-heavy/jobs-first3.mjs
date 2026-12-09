const O = 'docs/clips/r25-heavy/first/';
const P = {};
const fam = (f, ref) => ({ out: O + 'pole-' + f + '.png', fn: 'side', spec: { title: f + ' beside the ' + ref.slice(1), big: 3, cols: 6, items: [{ url: ref, label: ref.slice(1) + ' (approved)', liked: true }, ...[0, 1, 2, 3, 4].map((g) => ({ gen: 'pole', hold: P, spec: { family: f, grade: g }, label: f + ' ' + g }))] } });
export default [fam('spear', '@bulwark'), fam('javelin', '@huntress'), fam('harpoon', '@harpooner'), fam('trident', '@harpooner'), fam('pitchfork', '@haymaker'), fam('halberd', '@granny'), fam('glaive', '@granny'), fam('scythe', '@granny'),
  { out: O + 'axes-great.png', fn: 'side', spec: { title: 'great axes', big: 3, cols: 6, items: [{ url: '@granny', label: 'granny', liked: true }, ...[0, 1, 2, 3, 4].map((g) => ({ gen: 'axe', hold: P, spec: { family: 'great', grade: g }, label: 'great ' + g }))] } },
  { out: O + 'axes-mats.png', fn: 'side', spec: { big: 3, cols: 5, noGame: true, items: ['stone','flint','obsidian','bone','copper','bronze','iron','steel','black','gold'].map((m) => ({ gen: 'axe', spec: { family: 'hatchet', grade: 2, material: m }, label: m })) } },
];
