// Study pictures: the approved sword and dagger heroes next to round 24's pieces, all through the game renderer.
const H = (h) => ({ url: `art/heroes/${h}.svg`, label: h, liked: true });
const OS = (spec, label) => ({ make: `(M) => M.swords.heldSvg(M.folk.folkSvg({}), {}, ${JSON.stringify(spec)})`, label });
const OD = (spec, label) => ({ make: `(M) => M.daggers.heldFolk({}, ${JSON.stringify(spec)})`, label });
const O = 'docs/clips/r25-blades/study/';
export default [
  { out: O + 'ref-swords.png', fn: 'side', job: { title: 'Approved heroes that hold swords', big: 2.2, cols: 6, items: ['paladin', 'oldguard', 'samurai', 'dame', 'gladiator', 'pirate'].map(H) } },
  { out: O + 'ref-daggers.png', fn: 'side', job: { title: 'Approved heroes that hold daggers (and the Ninja)', big: 2.2, cols: 4, items: ['bandit', 'shade', 'twinfang', 'ninja'].map(H) } },
  { out: O + 'r24-swords-a.png', fn: 'side', job: { title: 'Round 24 swords, game renderer', big: 2.2, cols: 6, items: [
    H('paladin'), OS({ family: 'arming', grade: 'plain' }, 'arming plain'), OS({ family: 'arming', grade: 'legend' }, 'arming legend'), OS({ family: 'long', grade: 'fine', decor: ['engraved'] }, 'long engraved'), OS({ family: 'rapier', grade: 'master' }, 'rapier master'), OS({ family: 'katana', grade: 'fine', decor: ['hamon'] }, 'katana'),
    H('oldguard'), OS({ family: 'great', grade: 'plain' }, 'great plain'), OS({ family: 'broad', grade: 'fine', decor: ['engraved'], engrave: 'flames' }, 'broad flames'), OS({ family: 'long', condition: 'broken' }, 'long broken'), OS({ family: 'arming', condition: 'chipped' }, 'chipped'), OS({ family: 'arming', touch: 'fire' }, 'fire touch'),
  ] } },
  { out: O + 'r24-daggers-a.png', fn: 'side', job: { title: 'Round 24 daggers, game renderer', big: 2.2, cols: 6, items: [
    H('bandit'), OD({ family: 'dagger', grade: 2 }, 'dagger 2'), OD({ family: 'dagger', grade: 5 }, 'dagger 5'), OD({ family: 'kris', grade: 3 }, 'kris 3'), OD({ family: 'stiletto', grade: 4 }, 'stiletto 4'), OD({ family: 'cleaver', grade: 2 }, 'cleaver'),
    H('twinfang'), OD({ family: 'fang', grade: 3 }, 'fang 3'), OD({ family: 'karambit', grade: 3 }, 'karambit'), OD({ family: 'dirk', grade: 4 }, 'dirk 4'), OD({ family: 'dagger', grade: 3, touch: 'fire' }, 'fire touch'), OD({ family: 'dagger', grade: 3, condition: 'chipped' }, 'chipped'),
  ] } },
];
