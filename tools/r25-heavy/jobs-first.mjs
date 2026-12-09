const O = 'docs/clips/r25-heavy/first/';
const P = {};
const jobs = [
  { out: O + 'clubs.png', fn: 'side', spec: { title: 'Clubs beside the Bearskin', big: 3, cols: 6, items: [{ url: '@bearskin', label: 'Bearskin (approved)', liked: true },
    ...[0, 1, 2, 3, 4].map((g) => ({ gen: 'blunt', hold: P, spec: { family: 'club', grade: g }, label: 'club ' + g }))] } },
  { out: O + 'sticks.png', fn: 'side', spec: { title: 'Sticks', big: 3, cols: 6, items: [{ url: '@bearskin', label: 'Bearskin (approved)', liked: true },
    ...[0, 1, 2, 3, 4].map((g) => ({ gen: 'blunt', hold: P, spec: { family: 'stick', grade: g }, label: 'stick ' + g }))] } },
  { out: O + 'club-alone.png', fn: 'side', spec: { title: 'Clubs alone', big: 3, cols: 5, noGame: true, items: [0, 1, 2, 3, 4].map((g) => ({ gen: 'blunt', spec: { family: 'club', grade: g }, label: 'club ' + g })) } },
  { out: O + 'club2-big.png', fn: 'big', spec: { gen: 'blunt', hold: P, spec: { family: 'club', grade: 2 }, title: 'Root club (the Bearskin\'s), held' } },
  { out: O + 'bearskin-big.png', fn: 'big', spec: { url: '@bearskin', title: 'Bearskin (approved)' } },
];
export default jobs;
