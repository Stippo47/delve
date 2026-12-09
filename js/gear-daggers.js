// Daggers and knives for the unit creator (round 25, lane r25-blades: a redo of round 24's a24-daggers). Built by the
// same blade engine as the swords (js/gear-swords.js, BLADES), so a dagger is drawn exactly the way the approved
// dagger heroes draw theirs: the Bandit (one knife, the fist at 166,134 turned 18), the Twinfang (a hooked fang in each
// hand, the right the exact mirror of the left), the Shade (a dagger in each hand, crossed in front). Their frame: the
// guard bar across 4..12 (its middle 7.5), the blade from 11, the grip back to -19, 12 wide, no pommel.
// No effects in the art: fxAnchor(spec, build) gives the line and point the casters lane's animated effects attach to.
//
// Exports: FAMILIES, MATERIALS, GRADES, CONDITIONS, DECOR, ENGRAVINGS, HILTS, GRIPS, GEMS (the pick lists),
//   normalDagger(spec), daggerKey(spec), describeDagger(spec), randomDagger(rnd),
//   daggerParts(spec, o)  -> { defs, markup, ... } in the weapon frame,
//   daggerAloneSvg(spec)  -> the dagger alone (#sprite, for the game renderer),
//   heldDaggerSvg(folkSvgText, folk, spec, o) -> the plain person holding it (spec.pair: one in each hand),
//   fxAnchor(spec, build) -> { line, point, ... } (with .pair: the left hand's too) in the 220-box figure frame.
import { BLADES } from './gear-swords.js';
const { weaponParts, GRADES, MATERIALS, HILTS, GRIPS, GEMS, ENGRAVINGS, HOLDS, f, holdOf, composeHeld, toFig, buildOf } = BLADES;
export { GRADES, MATERIALS, HILTS, GRIPS, GEMS, ENGRAVINGS };

// len: blade length; prof: half-widths [t, left, right]; bend: the point's sideways shift; hook: a crescent;
// wave: a kris's waves; guard: style (as the swords', 'none' for none); span; grip: back and front ends; gw: its width;
// gy, b0: the guard's middle and where the blade starts; pr / pommel: the pommel; hold: one in the hand; pairHold:
// one in each hand
const DF = { gy: 7.5, b0: 11, grip: [-19, 3], gw: 12, pr: 0, guard: 'cross', hold: 'bandit', pairHold: 'twinfang', gsy: 3 };
const fam = (o) => ({ ...DF, ...o });
export const FAMILIES = {
  dagger: fam({ name: 'Dagger', len: 60, prof: [[0, 9, 10], [0.3, 9, 12.5], [0.62, 8.6, 12.5], [0.86, 5, 7.5], [1, 0, 0]], bend: 5, span: 19, from: 'the Bandit\'s knife' }),
  fang: fam({ name: 'Fang', len: 48, prof: [[0, 9, 9], [0.5, 7.5, 6], [0.86, 4, 2.6], [1, 0, 0]], bend: 21, span: 16, gy: 6, b0: 9, grip: [-16, 3], gw: 11, hold: 'twinfang', pairHold: 'twinfang', from: 'the Twinfang\'s fangs' }),
  long: fam({ name: 'Long dagger', len: 56, prof: [[0, 9, 9], [0.32, 8.8, 9.5], [0.7, 6.5, 8.5], [1, 0, 0]], bend: 7, span: 16, gy: 6, b0: 9, grip: [-16, 3], gw: 11, hold: 'bandit', pairHold: 'shade', from: 'the Shade\'s daggers' }),
  stiletto: fam({ name: 'Stiletto', len: 60, prof: [[0, 4.6], [0.9, 1.6], [1, 0]], span: 13, gw: 9, grip: [-21, 3], pr: 5, pommel: 'knob' }),
  parry: fam({ name: 'Parrying dagger', len: 56, prof: [[0, 7.5], [0.8, 6.4], [1, 0]], guard: 'cross', down: 5, span: 25, gw: 10, grip: [-20, 3], pr: 5.5, pommel: 'knob' }),
  dirk: fam({ name: 'Dirk', len: 66, prof: [[0, 8.5], [0.86, 3.4], [1, 0]], guard: 'bar', span: 8, gw: 11, grip: [-22, 3], pr: 6.5, pommel: 'knob' }),
  kris: fam({ name: 'Kris', len: 54, prof: [[0, 8, 13], [0.14, 7.2, 7.2], [0.8, 6, 6], [1, 0, 0]], wave: [0.16, 0.9, 2, 15], guard: 'none', gw: 10, grip: [-20, 3], pr: 6, pommel: 'knob' }),
  hunting: fam({ name: 'Hunting knife', len: 52, prof: [[0, 8, 9], [0.55, 8, 10], [0.78, 4, 9], [0.93, 0.5, 5.5], [1, 0, 0]], bend: 3, span: 13 }),
  kitchen: fam({ name: 'Kitchen knife', len: 50, prof: [[0, 6, 8], [0.6, 6, 8.6], [0.9, 4, 3.4], [1, 0, 0]], bend: -3, guard: 'bar', span: 6.5, gw: 10, grip: [-21, 3], hilt: 'steel', gripCol: 'wood' }),
  cleaver: fam({ name: 'Cleaver', len: 40, prof: [[0, 13, 13], [1, 15.5, 15.5]], hole: [0.82, 8, 3.2], guard: 'none', gw: 9.5, grip: [-22, 3], gripCol: 'wood' }),
  seax: fam({ name: 'Seax', len: 56, prof: [[0, 5, 8], [0.66, 10.5, 8], [0.97, 1, 7], [1, 0, 0]], guard: 'bar', span: 9, gw: 11, grip: [-21, 3], pr: 5.5, pommel: 'cap' }),
  tanto: fam({ name: 'Tanto', len: 52, prof: [[0, 6.5], [0.84, 6.3], [0.86, 6.3, 6], [1, 2.5, 0]], guard: 'disc', span: 9, gw: 9, grip: [-22, 3], gripStyle: 'cord', pr: 4.8, pommel: 'cap', hilt: 'black', gripCol: 'white' }),
  kunai: fam({ name: 'Kunai', len: 46, prof: [[0, 3.5], [0.25, 8.5], [0.55, 7.6], [1, 0]], guard: 'none', gw: 7, grip: [-20, 3], gripStyle: 'cord', pr: 6, pommel: 'ring', hilt: 'iron', material: 'iron', gripCol: 'cord' }),
  karambit: fam({ name: 'Karambit', len: 44, prof: [[0, 7], [0.6, 6], [1, 0]], hook: [0.05, 20, 1.5], guard: 'none', gw: 10, grip: [-20, 3], pr: 6.5, pommel: 'ring' }),
  sickle: fam({ name: 'Sickle', len: 62, prof: [[0, 4.5], [0.5, 7], [1, 0]], hook: [0.08, 22, 2.6], guard: 'bar', span: 6, gw: 10, grip: [-24, 3], gripCol: 'wood', hilt: 'iron', material: 'iron' }),
  bone: fam({ name: 'Bone knife', len: 46, prof: [[0, 8], [0.6, 7.5], [1, 0]], guard: 'none', gw: 11, grip: [-20, 3], pr: 5.5, pommel: 'knob', material: 'bone', hilt: 'bone', gripCol: 'rag', gripStyle: 'bound' }),
  flint: fam({ name: 'Flint knife', len: 44, prof: [[0, 6], [0.35, 11], [0.7, 8], [1, 0]], guard: 'none', gw: 10, grip: [-22, 3], material: 'flint', hilt: 'wood', gripCol: 'wood', gripStyle: 'bound' }),
};
export const CONDITIONS = { new: { name: 'New' }, chipped: { name: 'Chipped' }, notched: { name: 'Battle-notched' }, rusted: { name: 'Rusted' }, cracked: { name: 'Cracked' }, broken: { name: 'Broken' } };
export const DECOR = { fuller: 'Fuller', engraved: 'Etched', inlay: 'Gold inlay', gem: 'Gem in the guard', wrapped: 'Wrapped grip' };

export const DAGGER_BASE = { family: 'dagger', grade: 'plain', condition: 'new', decor: [], engrave: 'vine' };
export function normalDagger(spec = {}) {
  const s = { ...DAGGER_BASE, ...spec };
  if (!FAMILIES[s.family]) s.family = 'dagger';
  const F = FAMILIES[s.family];
  if (!GRADES[s.grade]) s.grade = 'plain';
  const g = GRADES[s.grade].g;
  if (!MATERIALS[s.material]) s.material = F.material || (g === 0 ? 'iron' : 'steel');
  if (!CONDITIONS[s.condition]) s.condition = 'new';
  if (!ENGRAVINGS[s.engrave]) s.engrave = 'vine';
  s.decor = (Array.isArray(s.decor) ? s.decor : []).filter((d) => DECOR[d]);
  if (!HILTS[s.hilt]) s.hilt = F.hilt || (s.material === 'bone' ? 'bone' : g === 0 ? 'iron' : (s.material === 'dark' || s.material === 'bronze' || s.material === 'gold') ? 'black' : 'gold');
  if (!GRIPS[s.grip]) s.grip = F.gripCol || (g === 0 ? 'rag' : F.gripStyle === 'cord' ? 'cord' : s.family === 'fang' ? 'red' : 'leather');
  if (!GEMS[s.gem]) s.gem = 'ruby';
  if (s.side !== 'l') s.side = 'r';
  s.pair = !!s.pair;
  return s;
}
export const daggerKey = (spec) => { const s = normalDagger(spec); return ['d', s.family, s.material, s.grade, s.condition, s.engrave, s.hilt, s.grip, s.gem, s.side, s.pair ? 2 : 1].join('.') + '.' + s.decor.join('+'); };
export const describeDagger = (spec) => {
  const s = normalDagger(spec), bits = [];
  if (s.condition !== 'new') bits.push(CONDITIONS[s.condition].name.toLowerCase());
  bits.push(GRADES[s.grade].name.toLowerCase());
  if (s.material !== 'steel' && s.material !== FAMILIES[s.family].material) bits.push(MATERIALS[s.material].name.toLowerCase());
  bits.push(FAMILIES[s.family].name.toLowerCase() + (s.pair ? ', a pair' : ''));
  let t = bits.join(' ');
  if (s.decor.length) t += ', ' + s.decor.map((d) => d === 'engraved' || d === 'inlay' ? `${DECOR[d].toLowerCase()} (${ENGRAVINGS[s.engrave].toLowerCase()})` : DECOR[d].toLowerCase()).join(', ');
  return t;
};

// the dagger in its own frame (the fist at 0,0, the blade along +y)
export function daggerParts(specIn, o = {}) { const S = normalDagger(specIn); return weaponParts(S, FAMILIES[S.family], daggerKey(S), o); }

const holdName = (S) => (S.pair ? FAMILIES[S.family].pairHold : FAMILIES[S.family].hold);
function holdsFor(S, folk, o = {}) {
  const probe = daggerParts(S, { fists: 0 }), reach = [probe.tip, [0, probe.back]], hn = holdName(S);
  const sides = S.pair ? ['r', 'l'] : [S.side];
  return sides.map((side) => ({ side, hold: holdOf(hn, folk, reach, side, o), probe }));
}
export function heldDaggerSvg(folkSvgText, folk, specIn, o = {}) {
  const S = normalDagger(specIn), F = FAMILIES[S.family], b = buildOf(folk);
  const arms = holdsFor(S, folk, o).map(({ side, hold }) => ({ side, hold, parts: daggerParts(S, { fists: 1, hand: b.hand }), note: `a ${F.name.toLowerCase()} held as the ${HOLDS[hold.hold].who} holds theirs (round 25, lane r25-blades)` }));
  return composeHeld(folkSvgText, folk, arms, o).replace(/<!-- FOLK \(round 19[^>]*-->/, (c) => c + `\n<!-- holding: ${describeDagger(S)} (js/gear-daggers.js) -->`);
}
// the anchor for the animated school effects (see js/gear-swords.js fxAnchor); a pair: .pair has both hands'
export function fxAnchor(spec, build = 'average', o = {}) {
  const S = normalDagger(spec);
  const one = ({ side, hold, probe }) => { const line = [toFig(hold, probe.G.at(0).p), toFig(hold, probe.tip)], gem = probe.gemAt ? toFig(hold, probe.gemAt) : null;
    return { line, point: gem || line[1], tip: line[1], guard: toFig(hold, probe.guardPt), gem, width: Math.max(probe.G.at(0).wl, probe.G.at(0).wr), arm: side === 'l' ? 'arm-l' : 'arm-r', pivot: side === 'l' ? [46, 108] : [154, 108], hold: hold.hold }; };
  const all = holdsFor(S, build, o).map(one);
  return { ...all[0], pair: S.pair ? all : null };
}
// alone, lying flat, the point to the right (#sprite > #body: the game renderer gives it the game's outline)
export function daggerAloneSvg(spec, o = {}) {
  const P = daggerParts(spec, { fists: 0 }), mid = (P.back + P.tip[1]) / 2;
  const T = `translate(${f(100 - (o.dx || 0))} 100) rotate(-90) translate(0 ${f(-mid)})`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- DAGGER ALONE (round 25, lane r25-blades; made by js/gear-daggers.js): ${describeDagger(spec)} -->\n<defs>\n${P.defs}\n</defs>\n<g id="sprite"><g id="body">\n<g transform="${T}">${P.markup}</g>\n</g></g>\n</svg>`;
}
export function randomDagger(rnd) {
  const pick = (list) => list[Math.floor(rnd() * list.length) % list.length];
  const weigh = (table) => { let t = 0; for (const k in table) t += table[k]; let r = rnd() * t; for (const k in table) { r -= table[k]; if (r <= 0) return k; } return Object.keys(table)[0]; };
  const s = { family: pick(Object.keys(FAMILIES)) };
  s.grade = weigh({ crude: 2, plain: 4, fine: 3, master: 1.5, legend: 0.6 });
  if (!FAMILIES[s.family].material) s.material = weigh({ iron: 3, steel: 5, bronze: 1, silver: 0.8, gold: 0.3, bone: 0.5, obsidian: 0.5, crystal: 0.3, dark: 0.8 });
  s.condition = weigh({ new: 8, chipped: 1.5, notched: 1, rusted: 1, cracked: 0.5, broken: 0.5 });
  const d = []; if (rnd() < 0.25) d.push(weigh({ engraved: 3, inlay: 1.5 })); if (rnd() < 0.2) d.push('gem'); if (rnd() < 0.15) d.push('wrapped');
  s.decor = d; s.engrave = pick(Object.keys(ENGRAVINGS)); s.pair = rnd() < 0.3;
  return normalDagger(s);
}
