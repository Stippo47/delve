// The Dresser's outfit (round 25, lane dress25): the plain person (js/folk.js) in any mix of the round 25 gear, as one
// SVG the game's renderer (js/parts.js) draws. No DOM here, so node can run it (tools/dress25/check.mjs). Not part of the
// game: only dresser.html loads it.
//
// An outfit is { person, head, back, body, main, off, charms: [3], school, fxOn }: person a folk spec (js/folk.js), every
// other slot { kind, ...fields } with kind 'none' when empty. KINDS below says, per kind, its fields and their options (as
// each gear module allows), how to make the module's spec, and whether it takes both hands. dress(outfit) puts the pieces on
// in the one order that every module's splice survives:
//   folk -> back (wearBack) -> body (wearBody: takes the tunic's line, which must still follow #body) -> charms
//   (charmPieces: reads the bare fists) -> head (wearHat: needs #arm-l after #body) -> off hand (holdShield: needs #arm-r
//   after #arm-l) -> main hand (each weapon module finds #arm-r wherever it is).
// Limits: a wrist or finger charm on a hand that then takes a weapon is redrawn away with that fist (the weapon brings its
// own fist); two-handed weapons empty the off hand.
import * as FK from './folk.js';
import * as SW from './gear-swords.js';
import * as DG from './gear-daggers.js';
import * as AX from './gear-axes.js';
import * as BL from './gear-blunt.js';
import * as PO from './gear-polearms.js';
import * as RG from './gear-ranged.js';
import * as CA from './gear-casters.js';
import * as SH from './gear-shields.js';
import * as CH from './gear-charms.js';
import * as HT from './gear-hats.js';
import * as CL from './gear-cloaks.js';
import * as BD from './gear-body.js';
import { HAFTS } from './gear-kit-heavy.js';

// ---------------------------------------------------------------- option lists
const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);
const named = (obj, nm) => Object.keys(obj).map((k) => [k, nm ? nm(obj[k], k) : (obj[k] && obj[k].name) || (typeof obj[k] === 'string' && !/^#/.test(obj[k]) ? obj[k] : cap(k))]);
const keys = (arr) => arr.map((k) => [k, cap(k)]);
const steps = (arr) => arr.map((n, i) => [i, n]);
export const DYES = HT.DYES; // one palette for every cloth colour (the heroes' mid tones)
const DYE_OPTS = [['', 'Default'], ...named(DYES, (_, k) => cap(k))];
const hexOf = (d) => (d && DYES[d]) || undefined;
const dyeOr = (d, or = '') => (d && DYES[d] ? d : or);

// A field: { k, label, opts(spec) -> [[value, label]], multi (a list), show(spec) (only then), swatch (colour chips) }
const F = (k, label, opts, o = {}) => ({ k, label, opts: typeof opts === 'function' ? opts : () => opts, ...o });
const SW_FAM = named(SW.FAMILIES).filter(([k]) => k !== 'practice');
const SWORDISH = (M, fams, extra = []) => [
  F('family', 'Kind', fams), F('grade', 'Grade', named(M.GRADES)), F('material', 'Material', named(M.MATERIALS)),
  F('condition', 'Condition', named(M.CONDITIONS)), F('decor', 'Decoration', named(M.DECOR), { multi: true }),
  F('engrave', 'Engraving', named(M.ENGRAVINGS), { show: (s) => s.decor.includes('engraved') || s.decor.includes('inlay') }),
  F('hilt', 'Hilt', named(M.HILTS)), F('grip', 'Grip', named(M.GRIPS)), F('gem', 'Gem', named(M.GEMS), { show: (s) => s.decor.includes('gem') }), ...extra,
];
const SHIELD_DECOR = ['boss', 'bigboss', 'spikeboss', 'studs', 'rimstuds', 'bands', 'ridge', 'corners', 'horns', 'rimspikes', 'blade', 'nailring', 'paintband', 'rawhide', 'knotwork', 'lamp'];
const RANGED_AMMO = (s) => { const k = RG.FAMILIES[s.family].kind; return k === 'bow' ? named(RG.ARROWS) : k === 'xbow' ? named(RG.BOLTS) : k === 'sling' || k === 'slingshot' ? named(RG.SHOT) : []; };
const AMMO_FAMILY = { bow: 'arrow', xbow: 'bolt', sling: 'shot', slingshot: 'shot' };

// Every kind: fields; spec(state, person) -> the module's spec; two(spec) both hands. 'slots' says where it may go.
export const KINDS = {
  none: { name: 'Nothing', slots: ['head', 'back', 'body', 'main', 'off', 'charm'], fields: [] },
  // ---- head, back, body (js/gear-hats.js, gear-cloaks.js, gear-body.js)
  hat: { name: 'Headwear', slots: ['head'], fields: [
    F('item', 'Kind', HT.HAT_KEYS.map((k) => [k, HT.HEADWEAR[k].name])),
    F('grade', 'Grade', (s) => steps(HT.HEADWEAR[s.item].grades)),
    F('mat', 'Material', (s) => HT.HEADWEAR[s.item].mats.map((m) => [m, HT.MATS[m].name])),
    F('col', 'Colour', DYE_OPTS, { swatch: true, show: (s) => !!(HT.MATS[s.mat] && HT.MATS[s.mat].dye) }),
    F('col2', 'Second colour', DYE_OPTS, { swatch: true }),
    F('trim', 'Trim', keys(Object.keys(HT.TRIMS))),
  ], normal: (s) => { const n = HT.normalHat({ ...s, col: s.col || undefined, col2: s.col2 || undefined }); return { ...n, col: dyeOr(n.col, dyeOr(HT.HEADWEAR[n.item].col)), col2: dyeOr(n.col2) }; }, spec: (s) => ({ ...s, col: s.col || undefined, col2: s.col2 || undefined }) },
  back: { name: 'Back', slots: ['back'], fields: [
    F('item', 'Kind', named(CL.ITEMS)), F('grade', 'Grade', (s) => steps(CL.ITEMS[s.item].grades)),
    F('c1', 'Colour', DYE_OPTS, { swatch: true }), F('c2', 'Second colour', DYE_OPTS, { swatch: true }),
    F('metal', 'Metal', keys(Object.keys(CL.METALS))),
  ], normal: (s) => ({ ...CL.normalBack({ ...s, c1: hexOf(s.c1), c2: hexOf(s.c2) }), c1: dyeOr(s.c1), c2: dyeOr(s.c2) }), spec: (s) => ({ ...s, c1: hexOf(s.c1), c2: hexOf(s.c2) }) },
  garment: { name: 'Garment', slots: ['body'], fields: [ // (gkind: the garment's own kind; kind is the slot's)
    F('gkind', 'Kind', named(BD.KINDS)), F('grade', 'Grade', (s) => steps(BD.KINDS[s.gkind].grades)),
    F('col', 'Colour', DYE_OPTS, { swatch: true }), F('col2', 'Trim colour', DYE_OPTS, { swatch: true, show: (s) => s.gkind === 'robe' || s.gkind === 'plate' }),
    F('metal', 'Metal', keys(Object.keys(BD.METALS)), { show: (s) => s.gkind === 'plate' }),
  ], normal: (s) => { const n = BD.normalBody({ kind: s.gkind, grade: s.grade, metal: s.metal, col: hexOf(s.col), col2: hexOf(s.col2) });
    return { gkind: n.kind, grade: n.grade, metal: n.metal, col: dyeOr(s.col), col2: dyeOr(s.col2) }; },
  spec: (s) => ({ kind: s.gkind, grade: s.grade, metal: s.metal, col: hexOf(s.col), col2: hexOf(s.col2) }) },
  // ---- hands
  sword: { name: 'Sword', slots: ['main', 'off'], fields: SWORDISH(SW, SW_FAM), normal: (s) => SW.normalSword(s), spec: (s) => ({ ...s }),
    two: (s) => !!(SW.HOLDS[SW.FAMILIES[s.family].hold] || {}).two },
  dagger: { name: 'Dagger', slots: ['main', 'off'], fields: SWORDISH(DG, named(DG.FAMILIES), [F('pair', 'One or a pair', [[false, 'One'], [true, 'A pair']], { show: (s, slot) => slot !== 'off' })]),
    normal: (s) => DG.normalDagger(s), spec: (s) => ({ ...s }), two: (s) => !!s.pair },
  axe: { name: 'Axe', slots: ['main'], fields: [
    F('family', 'Kind', named(AX.AXE_FAMILIES)), F('grade', 'Grade', (s) => steps(AX.AXE_FAMILIES[s.family].grades)),
    F('material', 'Material', keys(AX.AXE_MATERIALS)), F('haft', 'Haft', keys(Object.keys(HAFTS))),
    F('condition', 'Condition', named(AX.AXE_CONDITIONS)), F('decor', 'Decoration', named(AX.AXE_DECOR), { multi: true }),
  ], normal: (s) => AX.normalAxe(s), spec: (s) => ({ ...s }), two: (s) => !!AX.AXE_FAMILIES[s.family].two },
  blunt: { name: 'Club or hammer', slots: ['main'], fields: [
    F('family', 'Kind', named(BL.FAMILIES)), F('grade', 'Grade', (s) => steps(BL.FAMILIES[s.family].grades)),
    F('material', 'Material', (s) => keys(BL.FAMILIES[s.family].mats)), F('haft', 'Haft', keys(Object.keys(HAFTS))),
    F('condition', 'Condition', named(BL.CONDITIONS)), F('decor', 'Decoration', named(BL.DECOR), { multi: true }),
  ], normal: (s) => BL.bluntNormal(s), spec: (s) => ({ ...s }), two: (s) => !!BL.FAMILIES[s.family].two },
  polearm: { name: 'Polearm', slots: ['main'], fields: [
    F('family', 'Kind', named(PO.FAMILIES)), F('grade', 'Grade', (s) => steps(PO.FAMILIES[s.family].grades)),
    F('material', 'Material', keys(PO.MATERIALS)), F('shaft', 'Shaft', keys(Object.keys(PO.SHAFTS))),
    F('condition', 'Condition', named(PO.CONDITIONS)), F('deco', 'Decoration', named(PO.DECOS), { multi: true }),
    F('cloth', 'Cloth colour', keys(Object.keys(PO.CLOTH)), { show: (s) => s.deco.includes('tassel') || s.deco.includes('pennant') }),
  ], normal: (s) => PO.normalSpec(s), spec: (s) => ({ ...s }), two: (s) => !!PO.FAMILIES[s.family].two },
  ranged: { name: 'Bow, sling or thrown', slots: ['main'], fields: [
    F('family', 'Kind', named(RG.FAMILIES)), F('grade', 'Grade', (s) => RG.FAMILIES[s.family].grades.map((g) => [g, RG.GRADE_NAMES[g] ? cap(g) : g])),
    F('material', 'Material', named(RG.MATERIALS)), F('condition', 'Condition', named(RG.CONDITIONS)),
    F('deco', 'Decoration', named(RG.DECOS), { multi: true }),
    F('ammo', 'Ammunition', (s) => [['', 'Default'], ...RANGED_AMMO(s)], { show: (s) => RANGED_AMMO(s).length > 0 }),
    F('fletch', 'Fletching', (s) => [['', 'Default'], ...keys(Object.keys(RG.FLETCH))], { show: (s) => RG.FAMILIES[s.family].kind === 'bow' }),
  ], normal: (s) => ({ ...RG.normal(s), ammo: s.ammo && RANGED_AMMO(RG.normal(s)).some(([k]) => k === s.ammo) ? s.ammo : '', fletch: RG.FLETCH[s.fletch] ? s.fletch : '' }),
  spec: (s) => { const { ammo, fletch, ...r } = s, fam = AMMO_FAMILY[RG.FAMILIES[s.family].kind]; if (ammo && fam) r.ammo = { family: fam, head: ammo, fletch: fletch || undefined }; else if (fletch && fam === 'arrow') r.ammo = { family: 'arrow', head: 'field', fletch }; return r; },
  two: (s) => rangedTwo(s) },
  caster: { name: 'Casting item', slots: ['main', 'off'], fields: [
    F('family', 'Kind', named(CA.FAMILIES)), F('form', 'Form', (s) => named(CA.FORMS[s.family])),
    F('grade', 'Grade', CA.GRADES.map((g) => [g.id, g.name])), F('material', 'Material', named(CA.MATERIALS)),
    F('condition', 'Condition', named(CA.CONDITIONS)), F('decor', 'Decoration', named(CA.DECORS), { multi: true }),
  ], normal: (s) => { const n = CA.normalCaster({ ...s, hand: undefined }); delete n.hand; delete n.school; return n; }, spec: (s) => ({ ...s }), two: () => false },
  shield: { name: 'Shield or guard', slots: ['off'], fields: [
    F('family', 'Kind', named(SH.FAMILIES)), F('grade', 'Grade', (s) => steps(SH.FAMILIES[s.family].grades)),
    F('material', 'Material', [['', 'Default'], ...named(SH.MATERIALS)], { show: (s) => !SH.FAMILIES[s.family].guard }),
    F('trim', 'Trim', [['', 'Default'], ...keys(Object.keys(SH.TRIMS))], { show: (s) => !SH.FAMILIES[s.family].guard }),
    F('paint', 'Paint', [['', 'Default'], ['none', 'Unpainted'], ...keys(Object.keys(SH.PAINTS))], { show: (s) => !SH.FAMILIES[s.family].guard }),
    F('emblem', 'Emblem', [['', 'Default'], ['none', 'None'], ...named(SH.EMBLEMS)], { show: (s) => !SH.FAMILIES[s.family].guard }),
    F('paint2', 'Emblem colour', [['', 'Default'], ...keys(Object.keys(SH.PAINTS))], { show: (s) => !SH.FAMILIES[s.family].guard }),
    F('extra', 'Added', SHIELD_DECOR.map((d) => [d, cap(d)]), { multi: true, show: (s) => !SH.FAMILIES[s.family].guard }),
    F('condition', 'Condition', keys(Object.keys(SH.CONDITIONS))),
  ], normal: (s) => {
    const fam = SH.FAMILIES[s.family] ? s.family : 'round', g = Math.max(0, Math.min(SH.FAMILIES[fam].grades.length - 1, s.grade | 0));
    const pick = (v, ok) => (v === '' || v == null ? '' : ok(v) ? v : '');
    return { family: fam, grade: g, material: pick(s.material, (v) => SH.MATERIALS[v]), trim: pick(s.trim, (v) => SH.TRIMS[v]), paint: pick(s.paint, (v) => v === 'none' || SH.PAINTS[v]),
      emblem: pick(s.emblem, (v) => v === 'none' || SH.EMBLEMS[v]), paint2: pick(s.paint2, (v) => SH.PAINTS[v]), extra: (Array.isArray(s.extra) ? s.extra : []).filter((d) => SHIELD_DECOR.includes(d)),
      condition: SH.CONDITIONS[s.condition] ? s.condition : 'pristine' };
  }, spec: (s) => { const r = { family: s.family, grade: s.grade, condition: s.condition };
    if (s.material) r.material = s.material; if (s.trim) r.trim = s.trim; if (s.paint) r.paint = s.paint === 'none' ? null : s.paint;
    if (s.emblem) r.emblem = s.emblem === 'none' ? null : s.emblem; if (s.paint2) r.paint2 = s.paint2; if (s.extra.length) r.extra = s.extra; return r; } },
  charm: { name: 'Charm', slots: ['charm'], fields: [
    F('item', 'Kind', Object.keys(CH.ITEMS).map((k) => [k, `${CH.ITEMS[k].name} (${CH.ITEMS[k].slot})`])),
    F('grade', 'Grade', steps(CH.GRADES)), F('mat', 'Material', named(CH.MATS)), F('gem', 'Gem', named(CH.GEMS)),
    F('cond', 'Condition', named(CH.CONDS)),
    F('side', 'Side', [['', 'Default'], ['l', 'Left'], ['r', 'Right']], { show: (s) => ['ear', 'wrist', 'finger', 'hip'].includes(CH.ITEMS[s.item].slot) }),
  ], normal: (s) => { const n = CH.normalCharm(s); delete n.touch; n.side = n.side || ''; return n; }, spec: (s) => { const r = { ...s }; if (!r.side) delete r.side; return r; } },
};
// which kinds a slot offers, in order
export const SLOT_KINDS = {
  head: ['none', 'hat'], back: ['none', 'back'], body: ['none', 'garment'],
  main: ['none', 'sword', 'dagger', 'axe', 'blunt', 'polearm', 'ranged', 'caster'],
  off: ['none', 'shield', 'dagger', 'sword', 'caster'], charm: ['none', 'charm'],
};
export const SLOTS = ['head', 'back', 'body', 'main', 'off'];
const LETTER = { head: 'h', back: 'k', body: 'g', main: 'm', off: 'o' }; // (the share code's names for the slots)
const rangedTwoCache = new Map();
function rangedTwo(s) {
  const k = s.family + '.' + s.condition;
  if (!rangedTwoCache.has(k)) { const p = RG.rangedParts({ family: s.family, condition: s.condition }, {}, { held: true, pre: 'rt' }); rangedTwoCache.set(k, !!(p.armL || p.both)); }
  return rangedTwoCache.get(k);
}

// ---------------------------------------------------------------- the person
export const PERSON_FIELDS = [
  F('body', 'Build', named(FK.BODIES)), F('skin', 'Skin', named(FK.SKINS), { skin: true }),
  F('hair', 'Hair', named(FK.HAIRS)), F('hairCol', 'Hair colour', [...named(FK.HAIR_COLOURS), ...named(FK.HAIR_MORE)], { hairSwatch: true, show: (s) => s.hair !== 'bald' }),
  F('grey', 'Greying', [['', 'None'], ...named(FK.GREYING)]),
  F('beard', 'Beard', named(FK.BEARDS)), F('tache', 'Moustache', [['', 'From the beard'], ...named(FK.TACHES_LIST)]),
  F('beardCol', 'Beard colour', [['', 'As the hair'], ...named(FK.HAIR_COLOURS), ...named(FK.HAIR_MORE)], { hairSwatch: true, show: (s) => s.beard !== 'none' || !!s.tache }),
  F('tunic', 'Tunic', named(FK.TUNICS), { show: (s, o) => !o || !o.body || o.body.kind === 'none' }),
  F('cloth', 'Tunic cloth', named(FK.CLOTHS), { show: (s, o) => !o || !o.body || o.body.kind === 'none' }),
];
export function normalPerson(p = {}) {
  const n = FK.normal({ ...p, jewels: [] });
  return { body: n.body, skin: n.skin, hair: n.hair, hairCol: n.hairCol, grey: n.grey || '', beard: n.beard, tache: n.tache || '', beardCol: n.beardCol || '', tunic: n.tunic, cloth: n.cloth };
}
export const folkSpecOf = (p) => { const s = { ...p, jewels: [] }; for (const k of ['grey', 'tache', 'beardCol']) if (!s[k]) delete s[k]; return FK.normal(s); };
export const colourOf = { skin: (k) => (FK.SKINS[k] || {}).c, hair: (k) => ((FK.HAIR_COLOURS[k] || FK.HAIR_MORE[k]) || {}).c, dye: (k) => DYES[k] };

// ---------------------------------------------------------------- normalising a slot and a whole outfit
export function normalSlot(st, slot) {
  const kind = st && KINDS[st.kind] && (slot === 'charm' ? KINDS[st.kind].slots.includes('charm') : SLOT_KINDS[slot].includes(st.kind)) ? st.kind : 'none';
  if (kind === 'none') return { kind };
  const K = KINDS[kind], n = K.normal({ ...st, kind: undefined });
  delete n.kind; delete n.seed;
  if (kind === 'sword' || kind === 'dagger') n.side = slot === 'off' ? 'l' : 'r';
  if (kind === 'dagger' && slot === 'off') n.pair = false;
  if (kind === 'caster') n.hand = slot === 'off' ? 'l' : 'r';
  if (kind === 'sword' && slot === 'off' && K.two(n)) n.family = 'arming'; // (a two-handed sword cannot be the second weapon)
  return { kind, ...n };
}
export const EMPTY = { kind: 'none' };
export const SCHOOL_KEYS = ['none', 'fire', 'frost', 'water', 'earth', 'air', 'storm', 'plant', 'radiant', 'dark', 'alchemy', 'hex', 'occult', 'eldritch', 'blood', 'mind', 'nature'];
export const FX_ON = [['main', 'Main hand'], ['off', 'Off hand'], ['both', 'Both hands'], ['charms', 'Charms'], ['all', 'Everything']];
export function isTwo(st) { return !!(st && st.kind !== 'none' && KINDS[st.kind].two && KINDS[st.kind].two(st)); }
export function normalOutfit(o = {}) {
  const out = { person: normalPerson(o.person) };
  for (const s of SLOTS) out[s] = normalSlot(o[s], s);
  if (isTwo(out.main)) out.off = { ...EMPTY };
  out.charms = [0, 1, 2].map((i) => normalSlot((o.charms || [])[i], 'charm'));
  out.school = SCHOOL_KEYS.includes(o.school) ? o.school : 'none';
  out.fxOn = FX_ON.some(([k]) => k === o.fxOn) ? o.fxOn : 'main';
  return out;
}
const specOf = (st) => { const { kind, ...rest } = st; return KINDS[kind].spec(rest); };

// ---------------------------------------------------------------- putting it on
// the bow, sling or thrown weapon on a figure that may wear other gear (js/gear-ranged.js rangedOnFolk does it on a fresh
// folk figure; this is the same splice, reading the arms' pivots and turn from the figure itself)
// a part's whole group, its nested groups counted (a charm's own <g> lines inside it must not end it early): [text, attrs]
function grabGroup(svg, id) {
  const at = svg.indexOf(`<g id="${id}"`); if (at < 0) return null;
  const re = /<g\b[^>]*>|<\/g>/g; re.lastIndex = at; let depth = 0, m;
  while ((m = re.exec(svg))) { if (m[0] === '</g>') { if (--depth === 0) break; } else if (!m[0].endsWith('/>')) depth++; }
  if (!m) return null;
  let end = re.lastIndex; if (svg[end] === '\n') end++;
  const head = svg.slice(at, svg.indexOf('>', at) + 1);
  return [svg.slice(at, end), head.slice(`<g id="${id}"`.length, -1)];
}
function rangedOn(svg, spec, fs) {
  const p = RG.rangedParts(spec, fs, { held: true, pre: 'rg' });
  const gr = grabGroup(svg, 'arm-r'), gl = grabGroup(svg, 'arm-l');
  const attr = (g, a) => (g && (g[1].match(new RegExp(`${a}="([^"]*)"`)) || [])[1]) || '';
  const T = attr(gr, 'transform'), tr = T ? ` transform="${T}"` : '', pr = attr(gr, 'data-pivot') || '154 108', pl = attr(gl, 'data-pivot') || '46 108';
  const L = p.armL ? `<g id="arm-l" data-pivot="${pl}"${tr}><!-- ${p.s.family}: the hand on the weapon's body -->${p.armL}</g>\n` : '';
  const R = `<g id="arm-r" data-pivot="${pr}"${tr}><!-- ${p.s.family} (js/gear-ranged.js) -->${p.armR}</g>\n`;
  const Am = p.ammo ? `<g id="ammo" data-ink="own" data-follow="arm-r" data-pivot="${pr}"${tr}><!-- the ammunition: its own outline, riding with the drawing hand -->${p.ammo}</g>\n` : '';
  const gear = L + (p.ammoAt === 'before' ? Am + R : R + Am);
  if (gr) svg = svg.replace(gr[0], '');
  if ((p.armL || p.both) && gl) svg = svg.replace(gl[0], '');
  if (p.under) svg = svg.replace('<g id="body"', gear + '<g id="body"');
  else { const at = svg.lastIndexOf('</g>\n</svg>'); svg = svg.slice(0, at) + gear + svg.slice(at); }
  return svg.replace('</defs>', p.defs + '\n</defs>');
}
function hold(svg, st, slot, fs) {
  const s = specOf(st);
  switch (st.kind) {
    case 'sword': return SW.heldSvg(svg, fs, s);
    case 'dagger': return DG.heldDaggerSvg(svg, fs, s);
    case 'axe': return AX.wieldAxe(svg, s);
    case 'blunt': return BL.bluntHeld(svg, s);
    case 'polearm': return PO.heldSvg(svg, s);
    case 'ranged': return rangedOn(svg, s, fs);
    case 'caster': { const out = CA.dressFolk(fs, s, svg), id = slot === 'off' ? 'arm-l' : 'arm-r';
      // the item's own part follows its fist's pose (the arm swings it), as the ranged lane's ammo does
      return out.replace(`<g id="${id}-weapon" `, `<g id="${id}-weapon" data-follow="${id}" `); }
    case 'shield': return SH.holdShield(svg, s, fs.body);
  }
  return svg;
}
// the whole outfit -> one SVG (js/folk.js layout: #sprite > #back, #body, #arm-l, #arm-r, ...)
export function dress(oIn) {
  const o = normalOutfit(oIn), fs = folkSpecOf(o.person);
  let svg = FK.folkSvg(fs);
  if (o.back.kind !== 'none') svg = CL.wearBack(svg, specOf(o.back), fs.body);
  if (o.body.kind !== 'none') svg = BD.wearBody(svg, specOf(o.body), fs.body);
  // a wrist or finger piece on a hand that will hold a weapon is left off: every weapon draws its own fist in that hand's
  // place, so it would go with the fist (and its lines inside the hand's group trip the weapon modules' splice). A pair
  // keeps the free hand's one. A shield leaves the fist, so its hand keeps them.
  const busy = { r: o.main.kind !== 'none', l: isTwo(o.main) || ['dagger', 'sword', 'caster'].includes(o.off.kind) };
  const charms = o.charms.filter((c) => c.kind !== 'none').map(specOf).flatMap((c) => {
    const slot = CH.ITEMS[c.item].slot; if (slot !== 'wrist' && slot !== 'finger') return [c];
    const sides = (c.side ? [c.side] : slot === 'wrist' ? ['l', 'r'] : ['r']).filter((x) => !busy[x]);
    return !sides.length ? [] : sides.length === 1 ? [{ ...c, side: sides[0] }] : [c];
  });
  if (charms.length) svg = CH.charmPieces(svg, fs, charms);
  if (o.head.kind !== 'none') svg = HT.wearHat(svg, specOf(o.head));
  if (o.off.kind !== 'none') {
    svg = hold(svg, o.off, 'off', fs);
    // (two blade holds share the body-shadow ids of js/gear-swords.js composeHeld: the off hand's get their own names)
    svg = svg.replace(/wpnShadow/g, 'wpnShadowOff').replace(/wpnOut/g, 'wpnOutOff');
  }
  if (o.main.kind !== 'none') svg = hold(svg, o.main, 'main', fs);
  return svg;
}

// ---------------------------------------------------------------- where the school effects go (js/fx-touch.js anchors)
// [{ anchor, arm }]: arm is the part whose pose moves it ('arm-r', 'arm-l', or null: it stays with the body)
export function anchors(oIn) {
  const o = normalOutfit(oIn), fs = folkSpecOf(o.person), out = [];
  const one = (st, slot) => {
    if (st.kind === 'none') return;
    const s = specOf(st), arm = slot === 'off' ? 'arm-l' : 'arm-r';
    try {
      switch (st.kind) {
        case 'sword': { const a = SW.fxAnchor(s, fs); out.push({ anchor: a, arm: a.arm || arm, slot }); break; }
        case 'dagger': { const a = DG.fxAnchor(s, fs); if (a.pair) for (const q of a.pair) out.push({ anchor: q, arm: q.arm, slot }); else out.push({ anchor: a, arm: a.arm || arm, slot }); break; }
        case 'axe': out.push({ anchor: AX.fxAnchor(s, fs), arm, slot }); break;
        case 'blunt': out.push({ anchor: BL.fxAnchor(s, fs), arm, slot }); break;
        case 'polearm': out.push({ anchor: PO.fxAnchor(s, fs), arm, slot }); break;
        case 'ranged': out.push({ anchor: RG.fxAnchor(s, fs.body), arm, slot }); break;
        case 'caster': out.push({ anchor: CA.fxAnchor(s, fs), arm, slot }); break;
        case 'shield': out.push({ anchor: SH.fxAnchor(s, fs.body), arm, slot }); break;
      }
    } catch (e) { /* no anchor: no effect on it */ }
  };
  one(o.main, 'main'); one(o.off, 'off');
  for (const c of o.charms) if (c.kind !== 'none') { try { out.push({ anchor: CH.charmFxAnchor(specOf(c), fs), arm: null, slot: 'charm' }); } catch (e) { /* none */ } }
  return out;
}

// ---------------------------------------------------------------- a short code for an outfit (the share link)
// p: js/folk.js folkKey; every gear slot: its kind, then its fields in KINDS order joined by '.', lists by '_'.
const enc = (v) => (Array.isArray(v) ? v.join('_') : v === true ? '1' : v === false ? '0' : v == null ? '' : String(v));
export function slotCode(st) {
  if (!st || st.kind === 'none') return '';
  return [st.kind, ...KINDS[st.kind].fields.map((f) => enc(st[f.k]))].join('.');
}
export function parseSlotCode(code, slot) {
  if (!code) return { kind: 'none' };
  const p = String(code).split('.'), kind = p[0], K = KINDS[kind]; if (!K) return { kind: 'none' };
  const st = { kind };
  K.fields.forEach((f, i) => {
    const v = p[i + 1] ?? '';
    const sample = (f.opts(st)[0] || [])[0];
    if (f.multi) st[f.k] = v ? v.split('_') : [];
    else if (typeof sample === 'number') st[f.k] = v === '' ? undefined : +v;
    else if (typeof sample === 'boolean') st[f.k] = v === '1';
    else st[f.k] = v;
    try { Object.assign(st, normalSlot(st, slot)); } catch (e) { /* later fields fix it */ }
  });
  return normalSlot(st, slot);
}
export function outfitCode(oIn) {
  const o = normalOutfit(oIn), parts = ['p=' + FK.folkKey(folkSpecOf(o.person))];
  for (const s of SLOTS) if (o[s].kind !== 'none') parts.push(LETTER[s] + '=' + slotCode(o[s]));
  o.charms.forEach((c, i) => { if (c.kind !== 'none') parts.push('c' + (i + 1) + '=' + slotCode(c)); });
  if (o.school !== 'none') parts.push('fx=' + o.school + (o.fxOn !== 'main' ? '.' + o.fxOn : ''));
  return parts.map((x) => x.replace(/[^A-Za-z0-9=._+,~-]/g, encodeURIComponent)).join('&');
}
export function parseOutfitCode(code) {
  const o = { charms: [] }, m = {};
  for (const kv of String(code).replace(/^#/, '').split('&')) { const i = kv.indexOf('='); if (i > 0) m[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); }
  if (m.p) { const f = FK.parseFolkKey(m.p); o.person = f; }
  for (const s of SLOTS) if (m[LETTER[s]]) o[s] = parseSlotCode(m[LETTER[s]], s);
  for (let i = 0; i < 3; i++) if (m['c' + (i + 1)]) o.charms[i] = parseSlotCode(m['c' + (i + 1)], 'charm');
  if (m.fx) { const [sc, on] = m.fx.split('.'); o.school = sc; if (on) o.fxOn = on; }
  return normalOutfit(o);
}
export function describeOutfit(oIn) {
  const o = normalOutfit(oIn), bits = [], nm = (st) => { const f = KINDS[st.kind].fields[0]; const opt = f && f.opts(st).find(([k]) => k === st[f.k]); return opt ? opt[1] : KINDS[st.kind].name; };
  for (const s of SLOTS) if (o[s].kind !== 'none') bits.push(nm(o[s]));
  for (const c of o.charms) if (c.kind !== 'none') bits.push(nm(c).replace(/ \(.*\)$/, ''));
  return bits.join(', ') || 'Nothing worn';
}

// ---------------------------------------------------------------- rolling one
const pickOf = (rnd, list) => list[Math.floor(rnd() * list.length) % list.length];
export function randomSlot(rnd, slot, kind) {
  const K = KINDS[kind];
  if (kind === 'none') return { kind };
  let st = { kind };
  if (kind === 'sword') st = { kind, ...SW.randomSword(rnd) };
  else if (kind === 'dagger') st = { kind, ...DG.randomDagger(rnd) };
  else if (kind === 'charm') { st = { kind, ...CH.randomCharm(rnd) }; if (rnd() < 0.15) st.side = pickOf(rnd, ['l', 'r']); }
  else for (const f of K.fields) {
    st = normalSlot(st, slot);
    const opts = f.opts(st).map(([k]) => k).filter((k) => k !== '' || rnd() < 0.4);
    if (!opts.length) continue;
    if (f.multi) st[f.k] = opts.filter(() => rnd() < 0.18).slice(0, 2);
    else if (f.swatch) st[f.k] = rnd() < 0.45 ? '' : pickOf(rnd, opts);
    else st[f.k] = pickOf(rnd, opts);
  }
  return normalSlot(st, slot);
}
// a whole outfit; keep: { person, head, ..., charms, school } true for the slots to keep from `from`
export function randomOutfit(rnd, from = null, keep = {}) {
  const f = from ? normalOutfit(from) : null, o = {};
  o.person = keep.person && f ? f.person : normalPerson(FK.randomFolk(rnd, { fantasy: rnd() < 0.08 }));
  if (!keep.person && rnd() < 0.3) o.person.tache = pickOf(rnd, ['', ...Object.keys(FK.TACHES_LIST)]);
  const roll = (slot, pNone, table) => { const t = Object.entries(table); let tot = 0; for (const [, w] of t) tot += w; let r = rnd() * tot; for (const [k, w] of t) { r -= w; if (r <= 0) return rnd() < pNone ? { kind: 'none' } : randomSlot(rnd, slot, k); } return { kind: 'none' }; };
  o.head = keep.head && f ? f.head : roll('head', 0.25, { hat: 1 });
  o.back = keep.back && f ? f.back : roll('back', 0.4, { back: 1 });
  o.body = keep.body && f ? f.body : roll('body', 0.3, { garment: 1 });
  const offKept = keep.off && f && f.off.kind !== 'none';
  if (keep.main && f) o.main = f.main;
  else for (let i = 0; i < 12; i++) { o.main = roll('main', 0.06, { sword: 3, dagger: 1.5, axe: 2, blunt: 2, polearm: 2, ranged: 2, caster: 2.5 }); if (!(offKept && isTwo(o.main))) break; }
  if (keep.off && f) o.off = isTwo(o.main) ? { kind: 'none' } : f.off;
  else o.off = isTwo(o.main) ? { kind: 'none' } : roll('off', 0.35, { shield: 3, dagger: 1, sword: 0.4, caster: 1.2 });
  if (keep.charms && f) o.charms = f.charms;
  else { const n = rnd() < 0.35 ? 0 : rnd() < 0.6 ? 1 : rnd() < 0.8 ? 2 : 3; o.charms = [0, 1, 2].map((i) => (i < n ? randomSlot(rnd, 'charm', 'charm') : { kind: 'none' })); }
  if (keep.school && f) { o.school = f.school; o.fxOn = f.fxOn; }
  else { o.school = rnd() < 0.55 ? pickOf(rnd, SCHOOL_KEYS.slice(1)) : 'none'; o.fxOn = f ? f.fxOn : 'main'; }
  return normalOutfit(o);
}
export const dice = FK.dice;
