// The first three pieces beside the references (the process's step 2).
const H = (h) => ({ url: `art/heroes/${h}.svg`, label: h, liked: true });
const NS = (spec, label, folk = {}) => ({ make: `(M) => M.swords.heldSvg(M.folk.folkSvg(${JSON.stringify(folk)}), ${JSON.stringify(folk)}, ${JSON.stringify(spec)})`, label });
const AL = (spec, label) => ({ make: `(M) => M.swords.swordAloneSvg(${JSON.stringify(spec)})`, label });
const O = 'docs/clips/r25-blades/study/';
export default [
  { out: O + 'first3-b.png', fn: 'side', job: { title: 'First three, grades', big: 2.4, cols: 5, items: [
    NS({ family: 'arming', grade: 'crude' }, 'arming crude'), NS({ family: 'arming', grade: 'plain' }, 'plain'), NS({ family: 'arming', grade: 'fine' }, 'fine'), NS({ family: 'arming', grade: 'master' }, 'master'), NS({ family: 'arming', grade: 'legend' }, 'legend'),
    NS({ family: 'great', grade: 'crude' }, 'great crude'), NS({ family: 'great', grade: 'plain' }, 'plain'), NS({ family: 'great', grade: 'fine' }, 'fine'), NS({ family: 'great', grade: 'master' }, 'master'), NS({ family: 'great', grade: 'legend' }, 'legend'),
    NS({ family: 'cutlass', grade: 'crude' }, 'cutlass crude'), NS({ family: 'cutlass', grade: 'plain' }, 'plain'), NS({ family: 'cutlass', grade: 'fine' }, 'fine'), NS({ family: 'cutlass', grade: 'master' }, 'master'), NS({ family: 'cutlass', grade: 'legend' }, 'legend'),
  ] } },
  { out: O + 'first3-big-legend.png', fn: 'big', job: { title: 'Arming sword, legendary', make: `(M) => M.swords.heldSvg(M.folk.folkSvg({}), {}, { family: 'arming', grade: 'legend' })`, alone: `(M) => M.swords.swordAloneSvg({ family: 'arming', grade: 'legend' })` } },
  { out: O + 'first3-big-great.png', fn: 'big', job: { title: 'Greatsword, plain', make: `(M) => M.swords.heldSvg(M.folk.folkSvg({}), {}, { family: 'great' })`, alone: `(M) => M.swords.swordAloneSvg({ family: 'great' })` } },
];
