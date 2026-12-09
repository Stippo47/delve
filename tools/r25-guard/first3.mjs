// Round 25 lane r25-guard: the first three shields beside the approved bearers, and their item boards.
import { folkSvg } from '../../js/folk.js';
import { holdShield, shieldSvg, shieldAloneScale } from '../../js/gear-shields.js';
const O = 'docs/clips/r25-guard/first3/';
const h = (s) => ({ svg: holdShield(folkSvg({}), s) });
const it = (id, title, spec) => ({ out: O + id + '.png', fn: 'item', spec: { title, sub: 'round 25 redo', alone: { svg: shieldSvg(spec), k: shieldAloneScale(spec) }, worn: h(spec) } });
export const jobs = [
  { out: O + 'compare.png', fn: 'side', spec: { title: 'Approved (Paladin, Dame, Bulwark) beside the round 25 heater, kite and round', big: 4, items: [{ url: '@paladin', label: 'Paladin', liked: true }, { ...h({ family: 'heater', grade: 1 }), label: 'r25 heater plain' }, { url: '@dame', label: 'Dame', liked: true }, { ...h({ family: 'kite', grade: 2 }), label: 'r25 kite fine' }, { url: '@bulwark', label: 'Bulwark', liked: true }, { ...h({ family: 'round', grade: 1 }), label: 'r25 round plain' }] } },
  it('heater-1', 'Heater, plain', { family: 'heater', grade: 1 }),
  it('kite-2', 'Kite, fine', { family: 'kite', grade: 2 }),
  it('round-1', 'Round shield, plain', { family: 'round', grade: 1 }),
];
