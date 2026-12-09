const NS = (spec, label, folk = {}) => ({ make: `(M) => M.swords.heldSvg(M.folk.folkSvg(${JSON.stringify(folk)}), ${JSON.stringify(folk)}, ${JSON.stringify(spec)})`, label });
const ND = (spec, label, folk = {}) => ({ make: `(M) => M.daggers.heldDaggerSvg(M.folk.folkSvg(${JSON.stringify(folk)}), ${JSON.stringify(folk)}, ${JSON.stringify(spec)})`, label });
const G = ['crude', 'plain', 'fine', 'master', 'legend'];
export default [
  { out: 'docs/clips/r25-blades/study/lad-s.png', fn: 'side', job: { big: 2, cols: 10, items: [...G.map((g) => NS({ family: 'rapier', grade: g }, 'rapier ' + g)), ...G.map((g) => NS({ family: 'katana', grade: g }, 'katana ' + g)), ...G.map((g) => NS({ family: 'sabre', grade: g }, 'sabre ' + g)), ...G.map((g) => NS({ family: 'leaf', grade: g }, 'leaf ' + g))] } },
  { out: 'docs/clips/r25-blades/study/lad-d.png', fn: 'side', job: { big: 2, cols: 10, items: [...G.map((g) => ND({ family: 'dagger', grade: g }, 'dagger ' + g)), ...G.map((g) => ND({ family: 'fang', grade: g, pair: true }, 'fang ' + g)), ...G.map((g) => ND({ family: 'stiletto', grade: g }, 'stiletto ' + g)), ...G.map((g) => ND({ family: 'long', grade: g, pair: true }, 'long ' + g))] } },
  { out: 'docs/clips/r25-blades/study/bodies.png', fn: 'side', job: { big: 2, cols: 7, items: [...['average', 'skinny', 'fat', 'brute', 'feminine', 'old', 'young'].map((b) => NS({ family: 'arming' }, b, { body: b })), ...['average', 'skinny', 'fat', 'brute', 'feminine', 'old', 'young'].map((b) => NS({ family: 'great' }, b, { body: b, beard: b === 'old' ? 'long' : 'none' }))] } },
];
