// node tools/r25-guard/shots.mjs tools/r25-guard/charms-jobs.mjs [filter]  -> docs/clips/r25-guard/charms/<set>-<id>.png
import { wearCharms, charmSvg, charmAloneScale, describeCharm } from '../../js/gear-charms.js';
import { POOL } from './charms-pool.mjs';
const O = 'docs/clips/r25-guard/charms/';
export const jobs = POOL.map((it) => ({ out: `${O}${it.set}-${it.id}.png`, fn: 'item', spec: it.specs
  ? { title: it.name, sub: it.specs.map(describeCharm).join('; '), worn: { svg: wearCharms(it.folk, it.specs) } }
  : { title: it.name, sub: describeCharm(it.spec), alone: { svg: charmSvg(it.spec), k: charmAloneScale(it.spec) }, worn: { svg: wearCharms({}, [it.spec]) } } }));
