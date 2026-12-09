// Step 1 of the round 25 process: the approved heroes next to round 24's pieces, all through the game renderer.
const O = 'docs/clips/r25-ranged/study/';
const Z = [100, 150, 1.5];
export default [
  { out: O + 'study-bows.png', fn: 'side', spec: { title: 'Approved (green) next to round 24 bows, game renderer', cell: 420, cols: 4, game: true, items: [
    { url: '@archer', label: 'Archer (approved)', liked: true, zoom: Z },
    { folk: { family: 'crudebow', grade: 'crude' }, label: 'r24 crude bow (picked)', zoom: Z },
    { folk: { family: 'selfbow', grade: 'plain' }, label: 'r24 self bow plain', zoom: Z },
    { folk: { family: 'selfbow', grade: 'master' }, label: 'r24 self bow master (picked)', zoom: Z },
  ] } },
  { out: O + 'study-xbows.png', fn: 'side', spec: { title: 'Approved (green) next to round 24 crossbows', cell: 420, cols: 4, game: true, items: [
    { url: '@crossbowman', label: 'Crossbowman (approved)', liked: true, zoom: Z },
    { folk: { family: 'handxbow', grade: 'fine' }, label: 'r24 hand crossbow fine', zoom: Z },
    { folk: { family: 'lightxbow', grade: 'good' }, label: 'r24 light crossbow good', zoom: Z },
    { folk: { family: 'arbalest', grade: 'fine' }, label: 'r24 arbalest', zoom: Z },
  ] } },
  { out: O + 'study-thrown.png', fn: 'side', spec: { title: 'Approved (green) next to round 24 thrown and slings', cell: 420, cols: 4, game: true, items: [
    { url: '@ninja', label: 'Ninja (approved)', liked: true, zoom: Z },
    { url: '@slinger', label: 'Slinger (approved)', liked: true, zoom: Z },
    { folk: { family: 'stars', grade: 'good' }, label: 'r24 stars good (picked)', zoom: Z },
    { folk: { family: 'sling', grade: 'plain' }, label: 'r24 sling', zoom: Z },
  ] } },
  { out: O + 'study-ammo.png', fn: 'side', spec: { title: 'Round 24 ammo alone (game renderer)', cell: 360, cols: 4, items: [
    { ammo: { family: 'arrow', head: 'field' }, label: 'r24 field point' },
    { ammo: { family: 'arrow', head: 'bodkin' }, label: 'r24 bodkin' },
    { ammo: { family: 'bolt', head: 'quarrel' }, label: 'r24 quarrel' },
    { ammo: { family: 'shot', head: 'pebble' }, label: 'r24 pebble' },
  ] } },
];
