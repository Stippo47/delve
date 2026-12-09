const NS = (spec, label, folk = {}) => ({ make: `(M) => M.swords.heldSvg(M.folk.folkSvg(${JSON.stringify(folk)}), ${JSON.stringify(folk)}, ${JSON.stringify(spec)})`, label });
const AL = (spec, label) => ({ make: `(M) => M.swords.swordAloneSvg(${JSON.stringify(spec)})`, label });
const both = (spec, label) => [AL(spec, label), NS(spec, label)];
export default [
  { out: 'docs/clips/r25-blades/study/ax-cond.png', fn: 'side', job: { big: 2.6, cols: 6, items: [
    ...['new', 'chipped', 'notched', 'rusted', 'cracked', 'broken'].map((c) => AL({ family: 'broad', condition: c }, c)),
    ...['new', 'chipped', 'notched', 'rusted', 'cracked', 'broken'].map((c) => NS({ family: 'broad', condition: c }, c)) ] } },
  { out: 'docs/clips/r25-blades/study/ax-eng.png', fn: 'side', job: { big: 2.6, cols: 7, items: [
    ...['vine', 'waves', 'chevron', 'stars', 'flames', 'knot', 'runes'].map((e) => AL({ family: 'broad', grade: 'fine', decor: ['engraved'], engrave: e }, e)),
    ...['vine', 'waves', 'chevron', 'stars', 'flames', 'knot', 'runes'].map((e) => AL({ family: 'broad', grade: 'master', decor: ['inlay'], engrave: e }, 'inlay ' + e)) ] } },
  { out: 'docs/clips/r25-blades/study/ax-mat.png', fn: 'side', job: { big: 2.6, cols: 10, items: [
    ...['steel', 'iron', 'bronze', 'silver', 'gold', 'dark', 'bone', 'obsidian', 'crystal', 'wood'].map((m) => AL({ family: 'arming', material: m }, m)),
    ...['steel', 'iron', 'bronze', 'silver', 'gold', 'dark', 'bone', 'obsidian', 'crystal', 'wood'].map((m) => NS({ family: 'arming', material: m }, m)) ] } },
];
