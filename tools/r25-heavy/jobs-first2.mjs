const O = 'docs/clips/r25-heavy/first/';
const P = {};
const fam = (f, ref) => ({ out: O + 'axes-' + f + '.png', fn: 'side', spec: { title: f + ' beside the ' + ref.slice(1), big: 3, cols: 6, items: [{ url: ref, label: ref.slice(1) + ' (approved)', liked: true }, ...[0, 1, 2, 3, 4].map((g) => ({ gen: 'axe', hold: P, spec: { family: f, grade: g }, label: f + ' ' + g }))] } });
export default [fam('hatchet', '@werewolf'), fam('bearded', '@werewolf'), fam('battle', '@werewolf'), fam('double', '@werewolf'), fam('pick', '@werewolf'), fam('great', '@granny'),
  { out: O + 'clubs2.png', fn: 'side', spec: { title: 'Clubs', big: 3, cols: 6, noGame: true, items: [{ url: '@bearskin', label: 'Bearskin', liked: true }, ...[0, 1, 2, 3, 4].map((g) => ({ gen: 'blunt', hold: P, spec: { family: 'club', grade: g }, label: 'club ' + g }))] } },
  { out: O + 'hatchet-big.png', fn: 'big', spec: { gen: 'axe', hold: P, spec: { family: 'hatchet', grade: 1 }, title: 'Hatchet, held' } },
  { out: O + 'werewolf-big.png', fn: 'big', spec: { url: '@werewolf', title: 'Werewolf (approved)' } },
];
