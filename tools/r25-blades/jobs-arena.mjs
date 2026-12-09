// Game size in a room: the approved heroes that hold swords and daggers beside the plain person holding the new ones.
const s = (spec, folk = {}) => `(M) => M.swords.heldSvg(M.folk.folkSvg(${JSON.stringify(folk)}), ${JSON.stringify(folk)}, ${JSON.stringify(spec)})`;
const d = (spec, folk = {}) => `(M) => M.daggers.heldDaggerSvg(M.folk.folkSvg(${JSON.stringify(folk)}), ${JSON.stringify(folk)}, ${JSON.stringify(spec)})`;
const row = (list, y) => list.map((u, i) => ({ ...u, x: 90 + i * 110, y, face: 90 }));
export default [
  { out: 'docs/clips/r25-blades/arena-swords.png', fn: 'arena', job: { theme: 'crypt', W: 620, H: 494, zoom: 0.8, units: [
    ...row([{ kind: 'paladin' }, { make: s({ family: 'arming', grade: 'fine' }) }, { kind: 'oldguard' }, { make: s({ family: 'great', grade: 'master' }) }, { kind: 'samurai' }], 150),
    ...row([{ make: s({ family: 'long', grade: 'master', decor: ['inlay'], engrave: 'flames' }) }, { make: s({ family: 'rapier', grade: 'legend' }, { hair: 'ponytail', body: 'feminine' }) }, { make: s({ family: 'katana', grade: 'fine' }) }, { make: s({ family: 'cutlass', condition: 'notched' }, { beard: 'full' }) }, { make: s({ family: 'broad', grade: 'crude', condition: 'rusted' }, { body: 'brute' }) }], 300),
  ] } },
  { out: 'docs/clips/r25-blades/arena-daggers.png', fn: 'arena', job: { theme: 'crypt', W: 620, H: 494, zoom: 0.8, units: [
    ...row([{ kind: 'bandit' }, { make: d({ family: 'dagger' }) }, { kind: 'twinfang' }, { make: d({ family: 'fang', pair: true }) }, { kind: 'shade' }], 150),
    ...row([{ make: d({ family: 'long', pair: true, grade: 'fine' }) }, { make: d({ family: 'kris', grade: 'master', decor: ['inlay'], engrave: 'flames' }) }, { make: d({ family: 'cleaver' }, { body: 'fat' }) }, { make: d({ family: 'karambit', pair: true }) }, { make: d({ family: 'stiletto', grade: 'legend' }) }], 300),
  ] } },
];
