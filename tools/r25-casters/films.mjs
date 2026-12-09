// the school films: each school on a crystal staff and on a sword (the sword lane's generator, our fallback anchor), plus
// the items' own idle effects. 90 frames at 30 fps = 3 s; Riffle loops them.
import { SCHOOLS } from '../../js/gear-casters.js';
const D = 'docs/clips/r25-casters/fx/';
const staff = (school) => ({ kind: 'caster', spec: { family: 'staff', form: 'crystal', grade: 2, school }, label: 'staff' });
const sword = { kind: 'sword', spec: { family: 'arming' }, label: 'sword' };
export const JOBS = Object.keys(SCHOOLS).filter((k) => k !== 'none').map((k) => ({ out: D + `school-${k}.mp4`, fn: 'film', frames: 90, still: 30, keepFrames: true, spec: { title: `${SCHOOLS[k].name}: animated touch`, school: k, figs: [staff(k), sword] } }));
JOBS.push({ out: D + 'idle-amber.mp4', fn: 'film', frames: 90, still: 30, keepFrames: true, spec: { title: "Amber wand's weak sparks; censers' smoke and candle; the fire bowl", school: 'none', figs: [{ kind: 'caster', spec: { family: 'wand', form: 'amber', grade: 1 }, label: 'amber wand' }, { kind: 'caster', spec: { family: 'censer', form: 'thurible', grade: 2 }, label: 'thurible' }, { kind: 'caster', spec: { family: 'censer', form: 'lantern', grade: 2 }, label: 'lantern censer' }, { kind: 'caster', spec: { family: 'staff', form: 'bowl', grade: 2 }, label: 'fire bowl' }] } });
JOBS.push({ out: D + 'on-axe-wand.mp4', fn: 'film', frames: 90, still: 30, keepFrames: true, spec: { title: 'The same system on an axe (fallback anchor) and the amber wand', school: 'frost', figs: [{ kind: 'axe', spec: { family: 'hatchet' }, label: 'axe, frost' }, { kind: 'caster', spec: { family: 'wand', form: 'amber', grade: 2, school: 'frost' }, label: 'amber wand, frost' }] } });
