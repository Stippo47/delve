// lane p25-fx: the loop check. One frame of every film at T = LOOP (t0), kept; tools/p25-fx/loopcheck.py compares it with
// the film's own first frame (T = 0): a seamless loop gives the same picture.
//   LANE_PORT=9122 node tools/r25-casters/shots.mjs tools/p25-fx/loopcheck.mjs && python tools/p25-fx/loopcheck.py
import { JOBS as FILMS } from './films.mjs';
import { LOOP } from '../../js/fx-touch.js';
export const JOBS = FILMS.map((j) => ({ ...j, out: j.out.replace('/fx/', '/loopcheck/'), frames: 1, still: null, keepFrames: true, spec: { ...j.spec, t0: LOOP } }));
