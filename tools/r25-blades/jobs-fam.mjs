const NS = (spec, label, folk = {}) => ({ make: `(M) => M.swords.heldSvg(M.folk.folkSvg(${JSON.stringify(folk)}), ${JSON.stringify(folk)}, ${JSON.stringify(spec)})`, label });
const AL = (spec, label) => ({ make: `(M) => M.swords.swordAloneSvg(${JSON.stringify(spec)})`, label });
const fams = ['arming', 'long', 'broad', 'short', 'leaf', 'falchion', 'cutlass', 'sabre', 'scimitar', 'katana', 'rapier', 'khopesh', 'great', 'claymore', 'flamberge', 'practice'];
export default [
  { out: 'docs/clips/r25-blades/study/fam-held.png', fn: 'side', job: { big: 2, cols: 8, items: fams.map((f) => NS({ family: f }, f)) } },
  { out: 'docs/clips/r25-blades/study/fam-alone.png', fn: 'side', job: { big: 2, cols: 8, items: fams.map((f) => AL({ family: f, grade: 'fine' }, f + ' fine')) } },
];
