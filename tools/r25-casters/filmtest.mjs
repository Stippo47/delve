const D = 'docs/clips/r25-casters/fx/';
const figs = [{ kind: 'caster', spec: { family: 'staff', form: 'crystal', grade: 2 }, label: 'crystal staff' }, { kind: 'sword', spec: { family: 'arming' }, label: 'sword (fallback anchor)' }, { kind: 'axe', spec: { family: 'hatchet' }, label: 'axe (fallback anchor)' }, { kind: 'caster', spec: { family: 'wand', form: 'amber', grade: 1 }, label: 'amber wand' }];
export const JOBS = [
  { out: D + 'anchors.mp4', fn: 'film', frames: 2, still: 0, spec: { title: 'Effect anchors (dashed line, dot = point)', figs, school: 'none', showAnchor: true } },
  { out: D + 'test-fire.mp4', fn: 'film', frames: 60, still: 20, keepFrames: true, spec: { title: 'Fire', figs, school: 'fire' } },
];
