// node tools/r25-guard/shots.mjs tools/r25-guard/shields-jobs.mjs [filter]  -> docs/clips/r25-guard/shields/<id>.png
import { folkSvg } from '../../js/folk.js';
import { holdShield, shieldSvg, shieldAloneScale, FAMILIES } from '../../js/gear-shields.js';
import { POOL } from './shields-pool.mjs';
const O = 'docs/clips/r25-guard/shields/';
export const jobs = POOL.map((it) => ({ out: O + it.id + '.png', fn: 'item', spec: { title: it.label, sub: `${it.set}: round 25 redo (lane r25-guard)`, alone: { svg: shieldSvg(it.spec), k: shieldAloneScale(it.spec) }, worn: { svg: holdShield(folkSvg({}), it.spec) } } }));
