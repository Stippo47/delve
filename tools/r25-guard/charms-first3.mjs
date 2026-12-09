import { folkSvg } from '../../js/folk.js';
import { wearCharms } from '../../js/gear-charms.js';
export const jobs = [{ out: 'docs/clips/r25-guard/first3/charms-compare.png', fn: 'side', spec: { title: 'Approved jewellery (Monk, the plain person) beside the round 25 pendant, tooth necklace, bangles', big: 4, items: [
  { url: '@monk', label: 'Monk', liked: true }, { svg: folkSvg({ jewels: ['necklace', 'bangles', 'earrings'] }), label: 'folk pendant', liked: true },
  { svg: wearCharms({}, [{ item: 'pendant', grade: 2 }, { item: 'hoops', grade: 1 }]), label: 'r25 pendant + hoops' }, { svg: wearCharms({}, [{ item: 'teeth', grade: 2 }]), label: 'r25 teeth' }, { svg: wearCharms({}, [{ item: 'bangles', grade: 3 }, { item: 'pouch', grade: 2 }]), label: 'r25 bangles + pouch' }] } }];
