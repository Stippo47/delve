const O = 'docs/clips/r25-ranged/first/';
const Z = [100, 160, 1.6];
export default [
  { out: O + 'first3-side.png', fn: 'side', spec: { title: 'First three, next to the approved heroes (green)', cell: 420, cols: 4, game: true, items: [
    { url: '@archer', label: 'Archer (approved)', liked: true, zoom: Z },
    { folk: { family: 'selfbow', grade: 'plain' }, label: 'self bow', zoom: Z },
    { folk: { family: 'selfbow', grade: 'master' }, label: 'self bow, masterwork', zoom: Z },
    { url: '@crossbowman', label: 'Crossbowman (approved)', liked: true, zoom: Z },
    { folk: { family: 'lightxbow', grade: 'plain' }, label: 'light crossbow', zoom: Z },
    { url: '@ninja', label: 'Ninja (approved)', liked: true, zoom: [130, 150, 1.6] },
    { folk: { family: 'stars', grade: 'plain' }, label: 'throwing star', zoom: [130, 150, 1.6] },
    { ammo: { family: 'arrow', head: 'field' }, label: 'arrow alone (hero scale)', zoom: [100, 100, 1.6] },
  ] } },
];
