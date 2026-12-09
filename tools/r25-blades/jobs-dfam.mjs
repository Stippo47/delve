const H = (h) => ({ url: `art/heroes/${h}.svg`, label: h, liked: true });
const ND = (spec, label, folk = {}) => ({ make: `(M) => M.daggers.heldDaggerSvg(M.folk.folkSvg(${JSON.stringify(folk)}), ${JSON.stringify(folk)}, ${JSON.stringify(spec)})`, label });
const AD = (spec, label) => ({ make: `(M) => M.daggers.daggerAloneSvg(${JSON.stringify(spec)})`, label });
const fams = ['dagger', 'fang', 'long', 'stiletto', 'parry', 'dirk', 'kris', 'hunting', 'kitchen', 'cleaver', 'seax', 'tanto', 'kunai', 'karambit', 'sickle', 'bone', 'flint'];
export default [
  { out: 'docs/clips/r25-blades/study/dfam-ref.png', fn: 'side', job: { big: 2.4, cols: 6, items: [H('bandit'), ND({ family: 'dagger' }, 'dagger'), H('twinfang'), ND({ family: 'fang', pair: true }, 'fang pair'), H('shade'), ND({ family: 'long', pair: true }, 'long pair')] } },
  { out: 'docs/clips/r25-blades/study/dfam-held.png', fn: 'side', job: { big: 2, cols: 9, items: fams.map((f) => ND({ family: f }, f)) } },
  { out: 'docs/clips/r25-blades/study/dfam-alone.png', fn: 'side', job: { big: 2, cols: 9, items: fams.map((f) => AD({ family: f, grade: 'fine' }, f + ' fine')) } },
];
