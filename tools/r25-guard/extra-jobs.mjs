// Round 25 lane r25-guard: the effect anchors (where the casters lane's animated school effect attaches) and arena
// pictures at game size beside approved heroes.
import { folkSvg } from '../../js/folk.js';
import { holdShield, fxAnchor } from '../../js/gear-shields.js';
import { wearCharms, charmFxAnchor } from '../../js/gear-charms.js';
const O = 'docs/clips/r25-guard/';
// the anchor drawn into the figure for the picture only: the line in white over a dark line, the point a ring
const mark = (svg, a) => svg.replace('</g>\n</svg>', `<g id="front"><path d="M ${a.line[0].join(' ')} L ${a.line[1].join(' ')}" stroke="#FFFFFF" stroke-width="2.4" stroke-dasharray="4 3" fill="none"/><circle cx="${a.point[0]}" cy="${a.point[1]}" r="4" fill="#E0407A"/></g>\n</g>\n</svg>`);
const markC = (svg, a) => svg.replace('</g>\n</svg>', `<g id="front"><circle cx="${a.point[0]}" cy="${a.point[1]}" r="${a.r}" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="4 3"/><circle cx="${a.point[0]}" cy="${a.point[1]}" r="3.4" fill="#E0407A"/></g>\n</g>\n</svg>`);
const sh = [{ family: 'heater', grade: 1 }, { family: 'kite', grade: 2 }, { family: 'round', grade: 3 }, { family: 'tower', grade: 2 }, { family: 'pelta', grade: 1 }, { family: 'guard', grade: 2 }];
const ch = [{ item: 'pendant', grade: 2 }, { item: 'teeth', grade: 2 }, { item: 'hoops', grade: 2 }, { item: 'pouch', grade: 2 }];
const hero = (k, x, y, face = 90) => ({ kind: k, x, y, face, team: 'hero' });
const fig = (svg, x, y, face = 90) => ({ svg, x, y, face, team: 'hero' });
export const jobs = [
  { out: O + 'anchors/shields.png', fn: 'side', spec: { title: 'fxAnchor(spec, build): the line across the face (dashed) and the point (pink) where an animated school effect attaches', big: 3, items: sh.map((s) => ({ svg: mark(holdShield(folkSvg({}), s), fxAnchor(s)), label: `${s.family} ${s.grade}` })) } },
  { out: O + 'anchors/charms.png', fn: 'side', spec: { title: 'charmFxAnchor(spec): the point and reach where an animated school effect attaches to a worn charm', big: 3, items: ch.map((s) => ({ svg: markC(wearCharms({}, [s]), charmFxAnchor(s)), label: s.item })) } },
  { out: O + 'arena/shields.png', fn: 'arena', spec: { theme: 'crypt', zoom: 0.8, units: [
    hero('paladin', 120, 150), hero('dame', 190, 150), hero('bulwark', 260, 150), hero('tower', 330, 150),
    fig(holdShield(folkSvg({}), { family: 'heater', grade: 2 }), 120, 240), fig(holdShield(folkSvg({ hair: 'long', hairCol: 'black', body: 'feminine' }), { family: 'kite', grade: 1 }, 'feminine'), 190, 240), fig(holdShield(folkSvg({ body: 'brute', hair: 'bald', beard: 'full' }), { family: 'round', grade: 3 }, 'brute'), 260, 240), fig(holdShield(folkSvg({ hair: 'crop' }), { family: 'tower', grade: 3 }), 330, 240),
    fig(holdShield(folkSvg({ hair: 'messy', hairCol: 'sandy' }), { family: 'targe', grade: 2 }), 120, 330), fig(holdShield(folkSvg({ skin: 'brown', hair: 'braids' }), { family: 'hide', grade: 1 }), 190, 330), fig(holdShield(folkSvg({}), { family: 'plank', grade: 0 }), 260, 330), fig(holdShield(folkSvg({ body: 'skinny' }), { family: 'guard', grade: 3 }, 'skinny'), 330, 330) ] } },
  { out: O + 'arena/charms.png', fn: 'arena', spec: { theme: 'forest', zoom: 0.8, units: [
    hero('monk', 120, 150), hero('cleric', 190, 150), hero('shaman', 260, 150), hero('witch', 330, 150),
    fig(wearCharms({}, [{ item: 'pendant', grade: 2 }, { item: 'hoops', grade: 1 }]), 120, 240), fig(wearCharms({ body: 'brute', skin: 'dark', hair: 'mohawk' }, [{ item: 'teeth', grade: 3 }, { item: 'spikeband', grade: 2 }]), 190, 240), fig(wearCharms({ hair: 'slick', hairCol: 'blonde' }, [{ item: 'collar', grade: 3 }, { item: 'studs', grade: 3 }]), 260, 240), fig(wearCharms({ hair: 'crop', beard: 'chops' }, [{ item: 'office', grade: 3 }, { item: 'keyring', grade: 2, side: 'l' }]), 330, 240),
    fig(wearCharms({ skin: 'brown', hair: 'braids' }, [{ item: 'feathers', grade: 3 }, { item: 'beadwrist', grade: 2 }]), 120, 330), fig(wearCharms({}, [{ item: 'skull', grade: 3 }, { item: 'flask', grade: 2, side: 'l' }]), 190, 330), fig(wearCharms({ body: 'old', hair: 'balding', hairCol: 'white' }, [{ item: 'sun', grade: 2 }, { item: 'pouch', grade: 1, side: 'l' }]), 260, 330), fig(wearCharms({ hair: 'bob' }, [{ item: 'rosary', grade: 2 }, { item: 'bangles', grade: 3 }]), 330, 330) ] } },
];
