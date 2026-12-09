// Round 25 polish lane p25-gear: work sheets for the sword fixes, through tools/r25-blades/page.html (the game renderer).
//   BLADES_PORT=9124 node tools/r25-blades/shots.mjs tools/p25-gear/jobs-blades.mjs [filter]
const NS = (spec, label, folk = {}) => ({ make: `(M) => M.swords.heldSvg(M.folk.folkSvg(${JSON.stringify(folk)}), ${JSON.stringify(folk)}, ${JSON.stringify(spec)})`, label });
const ND = (spec, label, folk = {}) => ({ make: `(M) => M.daggers.heldDaggerSvg(M.folk.folkSvg(${JSON.stringify(folk)}), ${JSON.stringify(folk)}, ${JSON.stringify(spec)})`, label });
const AL = (spec, label) => ({ make: `(M) => M.swords.swordAloneSvg(${JSON.stringify(spec)})`, label });
const O = 'docs/clips/p25-gear/work/';
const base = [
  { out: O + 'thin-held.png', fn: 'side', job: { big: 3, items: [NS({ family: 'rapier' }, 'rapier'), NS({ family: 'sabre' }, 'sabre'), NS({ family: 'katana' }, 'katana'), NS({ family: 'khopesh' }, 'khopesh')] } },
  { out: O + 'thin-alone.png', fn: 'side', job: { big: 3, items: [AL({ family: 'rapier' }, 'rapier'), AL({ family: 'sabre' }, 'sabre'), AL({ family: 'katana' }, 'katana'), AL({ family: 'khopesh' }, 'khopesh'), AL({ family: 'khopesh', material: 'steel' }, 'khopesh steel')] } },
  { out: O + 'master.png', fn: 'side', job: { big: 3, items: [NS({ family: 'arming', grade: 'master' }, 'arming master'), NS({ family: 'long', grade: 'master' }, 'long master'), AL({ family: 'arming', grade: 'master' }, 'alone'), ND({ family: 'dagger', grade: 'master' }, 'dagger master')] } },
];
const fams = ['arming', 'long', 'broad', 'short', 'leaf', 'falchion', 'cutlass', 'sabre', 'scimitar', 'katana', 'rapier', 'khopesh', 'great', 'claymore', 'flamberge', 'practice'];
export const more = [
  { out: O + 'fam-held.png', fn: 'side', job: { big: 2, cols: 8, items: fams.map((f) => NS({ family: f }, f)) } },
];
export default [...base, ...more];
