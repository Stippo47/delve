import { folkSvg } from '../../js/folk.js';
import { holdShield } from '../../js/gear-shields.js';
const O = 'docs/clips/r25-guard/study/';
const h = (s) => ({ svg: holdShield(folkSvg({}), s) });
export const jobs = [
  { out: O + 'heroes-a.png', fn: 'side', spec: { title: 'Approved: Paladin, Dame, Bulwark, Tower', big: 5, items: [{ url: '@paladin', label: 'Paladin' }, { url: '@dame', label: 'Dame' }, { url: '@bulwark', label: 'Bulwark' }, { url: '@tower', label: 'Tower' }] } },
  { out: O + 'r24-a.png', fn: 'side', spec: { title: 'Round 24: heater plain, kite plain, round plain, tower plain', big: 5, items: [{ ...h({ family: 'heater', grade: 1 }), label: 'heater' }, { ...h({ family: 'kite', grade: 1 }), label: 'kite' }, { ...h({ family: 'round', grade: 1 }), label: 'round' }, { ...h({ family: 'tower', grade: 1 }), label: 'tower' }] } },
];
