// lane p25-fx (round 25 polish): the school films again, now seamless loops: js/fx-touch.js repeats exactly every LOOP
// seconds (6), so each film is LOOP seconds (180 frames at 30 fps) and its last frame runs straight into its first.
//   LANE_PORT=9122 node tools/r25-casters/shots.mjs tools/p25-fx/films.mjs [filter ...]
// Same layout as tools/r25-casters/films.mjs (a crystal staff and a sword: close up, whole, game size on two floors).
import { SCHOOLS } from '../../js/gear-casters.js';
import { LOOP } from '../../js/fx-touch.js';
const D = 'docs/clips/p25-fx/fx/', FR = LOOP * 30;
const staff = (school) => ({ kind: 'caster', spec: { family: 'staff', form: 'crystal', grade: 2, school }, label: 'staff' });
const sword = { kind: 'sword', spec: { family: 'arming' }, label: 'sword' };
export const JOBS = Object.keys(SCHOOLS).filter((k) => k !== 'none').map((k) => ({ out: D + `school-${k}.mp4`, fn: 'film', frames: FR, still: 40, keepFrames: true, spec: { title: `${SCHOOLS[k].name}: animated touch (a ${LOOP} s loop)`, school: k, figs: [staff(k), sword] } }));
JOBS.push({ out: D + 'idle-amber.mp4', fn: 'film', frames: FR, still: 40, keepFrames: true, spec: { title: "Amber wand's weak sparks; censers' smoke and candle; the fire bowl", school: 'none', figs: [{ kind: 'caster', spec: { family: 'wand', form: 'amber', grade: 1 }, label: 'amber wand' }, { kind: 'caster', spec: { family: 'censer', form: 'thurible', grade: 2 }, label: 'thurible' }, { kind: 'caster', spec: { family: 'censer', form: 'lantern', grade: 2 }, label: 'lantern censer' }, { kind: 'caster', spec: { family: 'staff', form: 'bowl', grade: 2 }, label: 'fire bowl' }] } });
JOBS.push({ out: D + 'on-axe-wand.mp4', fn: 'film', frames: FR, still: 40, keepFrames: true, spec: { title: 'The same system on an axe (fallback anchor) and the amber wand', school: 'frost', figs: [{ kind: 'axe', spec: { family: 'hatchet' }, label: 'axe, frost' }, { kind: 'caster', spec: { family: 'wand', form: 'amber', grade: 2, school: 'frost' }, label: 'amber wand, frost' }] } });
