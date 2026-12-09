const O = 'docs/clips/r25-heavy/first/';
const P = {};
const fam = (f, ref, n = 5, extra = {}) => ({ out: O + 'blunt-' + f + '.png', fn: 'side', spec: { title: f + ' beside the ' + ref.slice(1), big: 3, cols: 6, items: [{ url: ref, label: ref.slice(1) + ' (approved)', liked: true }, ...Array.from({ length: n }, (_, g) => ({ gen: 'blunt', hold: P, spec: { family: f, grade: g, ...extra }, label: f + ' ' + g }))] } });
export default [fam('mace', '@tower'), fam('star', '@berserker'), fam('flail', '@berserker'), fam('hammer', '@warhelm'), fam('maul', '@granny'), fam('pan', '@chef', 3), fam('club', '@bearskin'),
  { out: O + 'pole-halberd.png', fn: 'side', spec: { title: 'halberd', big: 3, cols: 6, items: [{ url: '@granny', label: 'granny', liked: true }, ...[0, 1, 2, 3, 4].map((g) => ({ gen: 'pole', hold: P, spec: { family: 'halberd', grade: g }, label: 'halberd ' + g }))] } },
  { out: O + 'pole-glaive.png', fn: 'side', spec: { title: 'glaive', big: 3, cols: 6, items: [{ url: '@granny', label: 'granny', liked: true }, ...[0, 1, 2, 3, 4].map((g) => ({ gen: 'pole', hold: P, spec: { family: 'glaive', grade: g }, label: 'glaive ' + g }))] } },
  { out: O + 'pole-pitchfork.png', fn: 'side', spec: { title: 'pitchfork', big: 3, cols: 6, items: [{ url: '@haymaker', label: 'haymaker', liked: true }, ...[0, 1, 2, 3, 4].map((g) => ({ gen: 'pole', hold: P, spec: { family: 'pitchfork', grade: g }, label: 'fork ' + g }))] } },
];
