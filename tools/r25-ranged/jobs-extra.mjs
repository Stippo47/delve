// the effect anchors, the drawing pose as films, and an arena at game size
const O = 'docs/clips/r25-ranged/';
const A = (spec, label, zoom) => ({ spec, label, zoom });
export default [
  { out: O + 'anchors.png', fn: 'anchors', spec: { title: 'Where an animated effect attaches (fxAnchor): the line (teal) and the point (ring)', cell: 330, cols: 4, items: [
    A({ family: 'selfbow', grade: 'plain' }, 'self bow: limbs, arrow head', [100, 170, 1.3]),
    A({ family: 'longbow', grade: 'good' }, 'longbow', [100, 170, 1.1]),
    A({ family: 'lightxbow', grade: 'plain' }, 'light crossbow: prod, bolt head', [110, 170, 1.3]),
    A({ family: 'handxbow', grade: 'plain' }, 'hand crossbow', [140, 170, 1.4]),
    A({ family: 'sling', grade: 'plain' }, 'sling: cords, stone', [150, 170, 1.3]),
    A({ family: 'slingshot', grade: 'plain' }, 'slingshot: prongs, stone', [100, 175, 1.3]),
    A({ family: 'stars', grade: 'plain' }, 'throwing star', [140, 165, 1.4]),
    A({ family: 'blowpipe', grade: 'plain' }, 'blowpipe: pipe, muzzle', [100, 175, 1.3]),
  ] } },
  { out: O + 'film-draw-selfbow.mp4', fn: 'film', spec: { what: { folk: { family: 'selfbow', grade: 'plain' } }, zoom: [100, 165, 1.5], frames: 36, pull: 16, fps: 24, loops: 2 } },
  { out: O + 'film-draw-master-longflight.mp4', fn: 'film', spec: { what: { folk: { family: 'selfbow', grade: 'master', ammo: { family: 'arrow', head: 'barbed', fletch: 'long' } } }, zoom: [100, 165, 1.5], frames: 36, pull: 16, fps: 24, loops: 2 } },
  { out: O + 'arena.png', fn: 'arena', spec: { theme: 'wildwood', W: 620, H: 494, zoom: 1.25, units: [
    { url: '@archer', x: 200, y: 170, face: 90, team: 'hero' }, { folk: { family: 'selfbow', grade: 'master' }, x: 290, y: 170, face: 90 },
    { folk: { family: 'longbow', grade: 'good', deco: ['feathers'] }, x: 380, y: 170, face: 90 },
    { url: '@crossbowman', x: 200, y: 260, face: 90, team: 'hero' }, { folk: { family: 'lightxbow', grade: 'good' }, x: 290, y: 260, face: 90 }, { folk: { family: 'heavyxbow', grade: 'fine' }, x: 380, y: 260, face: 90 },
    { url: '@ninja', x: 200, y: 350, face: 90, team: 'hero' }, { folk: { family: 'stars', grade: 'good' }, x: 290, y: 350, face: 90 }, { url: '@slinger', x: 380, y: 350, face: 90, team: 'hero' }, { folk: { family: 'sling', grade: 'fine' }, x: 470, y: 350, face: 90 },
    { folk: { family: 'slingshot', grade: 'good' }, x: 470, y: 170, face: 90 }, { folk: { family: 'bolas', grade: 'plain' }, x: 470, y: 260, face: 90 },
  ] } },
];
