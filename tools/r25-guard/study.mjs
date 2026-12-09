// Round 25 lane r25-guard: the study pictures, approved art beside round 24's pieces (docs/clips/r25-guard/study/).
import { folkSvg } from '../../js/folk.js';
import { holdShield } from '../../js/gear-shields.js';
import { wearCharms } from '../../js/gear-charms.js';
const O = 'docs/clips/r25-guard/study/';
const fk = (s) => ({ svg: folkSvg(s) });
export const jobs = [
  { out: O + 'shield-bearers.png', fn: 'side', spec: { title: 'Approved shield bearers (heroes) beside round 24 shields on the plain person', big: 3, items: [
    { url: '@paladin', label: 'Paladin', liked: true }, { url: '@dame', label: 'Dame', liked: true }, { url: '@bulwark', label: 'Bulwark', liked: true }, { url: '@gladiator', label: 'Gladiator', liked: true }, { url: '@tower', label: 'Tower', liked: true }, { url: '@griffon', label: 'Griffon', liked: true },
    { svg: holdShield(folkSvg({}), { family: 'kite', grade: 0 }), label: 'r24 kite crude' }, { svg: holdShield(folkSvg({}), { family: 'round', grade: 1 }), label: 'r24 round plain' }, { svg: holdShield(folkSvg({}), { family: 'heater', grade: 1 }), label: 'r24 heater plain' }, { svg: holdShield(folkSvg({}), { family: 'tower', grade: 1 }), label: 'r24 tower plain' } ] } },
  { out: O + 'charm-refs.png', fn: 'side', spec: { title: 'Approved jewellery (Monk, Cleric, the plain person) beside round 24 charms', big: 3, items: [
    { url: '@monk', label: 'Monk', liked: true }, { url: '@cleric', label: 'Cleric', liked: true }, { url: '@shaman', label: 'Shaman', liked: true }, { url: '@witch', label: 'Witch', liked: true },
    { ...fk({ jewels: ['necklace', 'earrings'] }), label: 'folk pendant', liked: true }, { ...fk({ jewels: ['beads', 'bangles'] }), label: 'folk beads', liked: true }, { ...fk({ jewels: ['torc', 'studs'] }), label: 'folk torc', liked: true },
    { svg: wearCharms({}, [{ item: 'pendant', grade: 2 }]), label: 'r24 pendant' }, { svg: wearCharms({}, [{ item: 'teeth', grade: 2 }]), label: 'r24 teeth' }, { svg: wearCharms({}, [{ item: 'bangles', grade: 2 }]), label: 'r24 bangles' } ] } },
];
