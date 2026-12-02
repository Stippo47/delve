// Swords for the unit creator (round 24, lane a24-swords). The designer: "A bunch of different swords in different
// materials and qualities. Fire sword. Broken sword. Chipped. More interesting engraved swords, and so on. Great sword.
// Rapier, the list goes on." Plan: docs/creator22.md, docs/creator22b.md ("a grade step changes a shape seen from above;
// colour never counts"; a school touch is an effect on the weapon, never a recolour).
//
// A sword from a spec, built in code so any mix works:
//   { family, material, grade, condition, decor: [...], engrave, touch, hilt, grip, gem }
// swordParts(spec, o) gives the sword in its own frame (the heroes' weapon frame: the fist at 0,0, the blade forward
// along +y, the grip and pommel back along -y), as SVG defs + markup that drop into a figure's arm group.
// swordSvg(spec) gives it alone (lying on the floor, point to the left), heldSvg(folkSpec, spec) the plain person
// (js/folk.js) holding it: one hand like the Paladin (the arm drawn before #body, the grip under the shoulder), two
// hands like the Old Guard (both fists on the grip in front, the arm drawn after #body, no #arm-l, pivot between the
// fists). No outline in the file (js/parts.js adds the ink outline in game); every shape has the heroes' soft
// top-left-lit fill, a darker right side and a contact shadow on what is under it (tools/art-heroart/A2/lib.py, as
// js/folk.js ports it). No DOM: the same code writes the boards (tools/a24-swords/).
//
// Lifted from today's art (art/heroes/*.svg), as each family's base: the Paladin's arming sword (pBlade, pGuard, the
// fistR hand rule), the Old Guard's greatsword and two-hand grip, the Wildmane's broad blade, the Gladiator's gladius,
// the Samurai's katana (s1 blade, s2 tsuba, cord-wrapped grip), the Dame's leaf blade, the Pirate's cutlass.
import { shade, light, dice } from './folk.js';

// ---------------------------------------------------------------- small helpers
const f = (v) => String(Math.round(v * 10) / 10);
const hx = (c) => { c = c.replace('#', ''); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255); };
const to = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a, b, t) => { const p = hx(a), q = hx(b); return to(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
const INK = '#2B2230';
const area = (pts) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a; };
const cw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts); // clockwise on screen (y down): positive shoelace
const poly = (pts) => 'M ' + cw(pts).map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
const polyRaw = (pts) => 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
function blob(ptsIn, t = 1) { // a closed smooth curve through the points (Catmull-Rom), clockwise
  const pts = cw(ptsIn), n = pts.length; let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
const circ = (cx, cy, r) => `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)} Z`;
const circCCW = (cx, cy, r) => `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 0 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 0 ${f(cx - r)} ${f(cy)} Z`;
const ell = (cx, cy, rx, ry) => `M ${f(cx - rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)} Z`;
function rr(cx, cy, w, h, r) {
  const x = cx - w / 2, y = cy - h / 2; r = Math.min(r, w / 2, h / 2);
  return `M ${f(x + r)} ${f(y)} H ${f(x + w - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)} V ${f(y + h - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)} H ${f(x + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)} V ${f(y + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)} Z`;
}
function ribbon(spine, wAt, t = 0.85) { // a strip along a spine, half-width wAt(u), round-ish ends; clockwise
  const n = spine.length, L = [], R = [];
  spine.forEach(([x, y], i) => {
    const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, n - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = wAt(i / (n - 1)); L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]);
  });
  return blob(L.concat(R.reverse()), t);
}
const qcurve = (p0, p1, p2, n = 9) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]]; });
const lerpKeys = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b] = keys[i]; return t1 === t0 ? b : a + (b - a) * (t - t0) / (t1 - t0); }
  return keys[keys.length - 1][1];
};
const hash = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
// a 4-point sparkle (a solid shape)
const star4 = (x, y, r, k = 0.28) => poly([[x, y - r], [x + r * k, y - r * k], [x + r, y], [x + r * k, y + r * k], [x, y + r], [x - r * k, y + r * k], [x - r, y], [x - r * k, y - r * k]]);
// a tongue (flame, wisp, drip): from a base point along a direction, len long, wid wide at the base, bent by curl
function tongue([x, y], [dx, dy], len, wid, curl = 0) {
  const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const nx = -dy, ny = dx;
  const P = (a, b) => [x + dx * a + nx * b, y + dy * a + ny * b];
  return blob([P(0, -wid / 2), P(len * 0.35, -wid * 0.55 + curl * 0.3), P(len * 0.72, -wid * 0.25 + curl * 0.7), P(len, curl), P(len * 0.7, wid * 0.22 + curl * 0.6), P(len * 0.32, wid * 0.55 + curl * 0.25), P(0, wid / 2), P(-wid * 0.3, 0)], 0.9);
}

// ---------------------------------------------------------------- the pick lists
// family: the blade's shape (len: blade length from the guard; prof: half-width keys over 0..1, [t, w] or [t, wl, wr];
// bend: how far the point sits to the side (curved blades); hands: 1 or 2 (1.5: a long grip, held in one hand like
// the Samurai); guard: the guard's style and half-span; pommel: by grade crude..legendary; tip: 'point' | 'round' |
// 'square' | 'fork' | 'clip'; angle: the least turn when held (the Paladin's 37), from: what it was lifted from
export const FAMILIES = {
  practice: { name: 'Wooden practice sword', len: 56, prof: [[0, 7.5], [1, 7]], tip: 'round', hands: 1, guard: ['cross', 17], pommel: ['lump', 'ball', 'ball', 'disc', 'crown'], material: 'wood', grip: 'rag', angle: 37 },
  short: { name: 'Short sword', len: 46, prof: [[0, 8.2], [0.18, 7.4], [0.58, 9.4], [0.8, 8.2], [1, 0]], hands: 1, guard: ['cross', 12], pommel: ['lump', 'ball', 'ball', 'facet', 'crown'], pommelR: 7.5, angle: 22, from: 'the Gladiator\'s gladius' },
  arming: { name: 'Arming sword', len: 60, prof: [[0, 14.5], [0.68, 13], [1, 0]], hands: 1, guard: ['cross', 26], pommel: ['lump', 'ball', 'disc', 'facet', 'crown'], angle: 37, from: 'the Paladin\'s sword' },
  long: { name: 'Longsword', len: 76, prof: [[0, 11.5], [0.78, 9], [1, 0]], hands: 1.5, guard: ['cross', 25], pommel: ['lump', 'pear', 'disc', 'wheel', 'crown'], angle: 40 },
  broad: { name: 'Broadsword', len: 74, prof: [[0, 20], [0.62, 19], [1, 0]], hands: 1, guard: ['cross', 30], pommel: ['lump', 'ball', 'disc', 'facet', 'crown'], angle: 45, from: 'the Wildmane\'s broad blade' },
  leaf: { name: 'Leaf blade', len: 58, prof: [[0, 9], [0.25, 10], [0.55, 14.8], [0.75, 13.5], [0.9, 7], [1, 0]], hands: 1, guard: ['bow', 16], pommel: ['lump', 'ball', 'pear', 'facet', 'crown'], angle: 30, from: 'the Dame\'s leaf sword' },
  great: { name: 'Greatsword', len: 100, prof: [[0, 15], [0.8, 12.5], [1, 0]], hands: 2, guard: ['cross', 32], pommel: ['lump', 'ball', 'disc', 'facet', 'crown'], angle: 55, from: 'the Old Guard\'s greatsword' },
  claymore: { name: 'Claymore', len: 94, prof: [[0, 12], [0.84, 10], [1, 0]], hands: 2, guard: ['vee', 27], pommel: ['lump', 'wheel', 'wheel', 'facet', 'crown'], angle: 55 },
  zwei: { name: 'Zweihander', len: 106, prof: [[0, 6.5], [0.17, 6.5], [0.175, 12.5], [0.84, 11], [1, 0]], hands: 2, guard: ['cross', 36], lugs: 0.17, pommel: ['lump', 'pear', 'pear', 'facet', 'crown'], angle: 60 },
  flamberge: { name: 'Flamberge', len: 104, prof: [[0, 7], [0.15, 7], [0.16, 11], [0.86, 9.5], [1, 0]], wave: [0.16, 0.88, 3.4, 19], hands: 2, guard: ['cross', 34], lugs: 0.15, pommel: ['lump', 'pear', 'pear', 'facet', 'crown'], angle: 60 },
  exec: { name: 'Executioner\'s sword', len: 84, prof: [[0, 16.5], [1, 19]], tip: 'square', hole: 0.86, hands: 2, guard: ['cross', 24], pommel: ['lump', 'ball', 'disc', 'facet', 'crown'], angle: 55 },
  rapier: { name: 'Rapier', len: 92, prof: [[0, 5], [0.9, 3.6], [1, 0]], hands: 1, guard: ['swept', 22], pommel: ['lump', 'pear', 'pear', 'facet', 'crown'], angle: 45 },
  estoc: { name: 'Estoc', len: 90, prof: [[0, 7], [0.9, 5], [1, 0]], hands: 1.5, guard: ['cross', 22], pommel: ['lump', 'disc', 'wheel', 'facet', 'crown'], angle: 45, ridge: true },
  sabre: { name: 'Sabre', len: 74, prof: [[0, 8], [0.8, 7.6], [0.94, 6.5, 2], [1, 0]], bend: 12, hands: 1, guard: ['bow', 13], pommel: ['lump', 'beak', 'beak', 'beak', 'crown'], angle: 38 },
  scimitar: { name: 'Scimitar', len: 70, prof: [[0, 7], [0.55, 11.5, 9], [0.8, 14, 9], [0.93, 9, 4], [1, 0]], bend: 20, hands: 1, guard: ['cross', 15, 'down'], pommel: ['lump', 'pear', 'beak', 'facet', 'crown'], angle: 36 },
  falchion: { name: 'Falchion', len: 62, prof: [[0, 8, 8], [0.72, 16, 8], [0.88, 12, 7.5], [1, 0, 0]], bend: 3, hands: 1, guard: ['cross', 20], pommel: ['lump', 'ball', 'disc', 'facet', 'crown'], angle: 32 },
  cutlass: { name: 'Cutlass', len: 52, prof: [[0, 10], [0.72, 12.5], [0.9, 9, 4], [1, 0]], bend: 9, hands: 1, guard: ['shell', 14], pommel: ['lump', 'ball', 'cap', 'facet', 'crown'], angle: 20, from: 'the Pirate\'s cutlass' },
  katana: { name: 'Katana', len: 80, prof: [[0, 5.3], [0.88, 4.8], [0.96, 3.8, 2], [1, 0]], bend: 7, hands: 1.5, guard: ['disc', 12], pommel: ['cap', 'cap', 'cap', 'cap', 'cap'], grip: 'cord', habaki: true, angle: 8, from: 'the Samurai\'s katana' },
  khopesh: { name: 'Khopesh', len: 70, prof: [[0, 5], [0.38, 5.5], [0.5, 9], [0.85, 7.5], [1, 0]], hook: [0.4, 17, 2.55], hands: 1, guard: ['cross', 12], pommel: ['lump', 'ball', 'disc', 'facet', 'crown'], angle: 30 },
  forked: { name: 'Forked blade', len: 72, prof: [[0, 12], [0.85, 12.5], [1, 11]], tip: 'fork', hands: 1, guard: ['cross', 26], pommel: ['lump', 'ball', 'disc', 'facet', 'crown'], angle: 40 },
  saw: { name: 'Saw blade', len: 70, prof: [[0, 12], [0.84, 12], [1, 0, 0]], saw: [0.12, 0.84, 5.5, 8], hands: 1, guard: ['cross', 22], pommel: ['lump', 'ball', 'disc', 'facet', 'crown'], angle: 40 },
};
// blade material: c (the middle colour), dark (the shaded half), and how it changes the shape
export const MATERIALS = {
  wood: { name: 'Wood', c: '#B98450', round: true, grain: true },
  bronze: { name: 'Bronze', c: '#CF8E48' },
  iron: { name: 'Iron', c: '#9AA0A8' },
  steel: { name: 'Steel', c: '#CDD3DC' },
  silver: { name: 'Silver', c: '#E6EBF2', shine: true },
  gold: { name: 'Gold', c: '#F2C24A', shine: true },
  bone: { name: 'Bone', c: '#E9DDC0', knobs: true },
  obsidian: { name: 'Obsidian', c: '#463D58', scallop: true },
  crystal: { name: 'Crystal', c: '#A6E2F2', facets: true },
  dark: { name: 'Dark metal', c: '#5A5468', barbs: true },
};
export const GRADES = { crude: { name: 'Crude', g: 0 }, plain: { name: 'Plain', g: 1 }, fine: { name: 'Fine', g: 2 }, master: { name: 'Masterwork', g: 3 }, legend: { name: 'Legendary', g: 4 } };
export const CONDITIONS = { new: { name: 'New' }, chipped: { name: 'Chipped' }, notched: { name: 'Notched' }, rusted: { name: 'Rusted' }, cracked: { name: 'Cracked' }, broken: { name: 'Broken blade' }, hilt: { name: 'Hilt only' } };
export const DECOR = { fuller: 'Fuller', engraved: 'Engraved', inlay: 'Gold inlay', runed: 'Runes', gem: 'Gem in the pommel', wrapped: 'Wrapped grip', tassel: 'Tassel', hamon: 'Temper line' };
export const ENGRAVINGS = { vine: 'Vine', knot: 'Knotwork', waves: 'Waves', stars: 'Moon and stars', scales: 'Dragon scales', chevron: 'Chevrons', script: 'Script', sun: 'Sun', flames: 'Flames', eye: 'Eyes' };
export const TOUCHES = { none: 'None', fire: 'Fire', frost: 'Frost', storm: 'Lightning', water: 'Water', earth: 'Earth', wind: 'Wind', nature: 'Nature', holy: 'Holy', shadow: 'Shadow', poison: 'Poison', blood: 'Blood', spirit: 'Spirit' };
// hilt metal (guard and pommel) and grip
export const HILTS = { iron: '#8E949C', steel: '#C5CCD6', brass: '#E2B24E', gold: '#F2B53A', silver: '#D9DEE6', bronze: '#C98A3E', copper: '#CF8148', bone: '#E3D6B8', wood: '#A26E3C', dark: '#4E495C', black: '#3C3846' };
export const GRIPS = { leather: '#6E4222', dark: '#4A2E22', red: '#8A3232', cord: '#2F3240', rag: '#B7A27A', wood: '#8A5A30', blue: '#33467A', white: '#E4DCCB' };
export const GEMS = { ruby: '#D23A48', sapphire: '#3A6FD8', emerald: '#2EA868', amber: '#F0A23A', amethyst: '#9B5BD6', pearl: '#F1ECE2', onyx: '#2E2A36' };
const GRADE_HILT = ['iron', 'brass', 'brass', 'gold', 'gold'];
const TOUCH_GEM = { fire: 'ruby', frost: 'sapphire', storm: 'sapphire', water: 'sapphire', earth: 'amber', wind: 'pearl', nature: 'emerald', holy: 'amber', shadow: 'amethyst', poison: 'emerald', blood: 'ruby', spirit: 'pearl' };

export const SWORD_BASE = { family: 'arming', material: 'steel', grade: 'plain', condition: 'new', decor: [], engrave: 'vine', touch: 'none' };
export function normalSword(spec = {}) {
  const s = { ...SWORD_BASE, ...spec };
  if (!FAMILIES[s.family]) s.family = SWORD_BASE.family;
  if (!spec.material && FAMILIES[s.family].material) s.material = FAMILIES[s.family].material;
  if (!MATERIALS[s.material]) s.material = SWORD_BASE.material;
  if (!GRADES[s.grade]) s.grade = SWORD_BASE.grade;
  if (!CONDITIONS[s.condition]) s.condition = 'new';
  if (!TOUCHES[s.touch]) s.touch = 'none';
  if (!ENGRAVINGS[s.engrave]) s.engrave = 'vine';
  s.decor = (Array.isArray(s.decor) ? s.decor : []).filter((d) => DECOR[d]);
  if (s.hilt && !HILTS[s.hilt]) delete s.hilt;
  if (s.grip && !GRIPS[s.grip]) delete s.grip;
  if (s.gem && !GEMS[s.gem]) delete s.gem;
  return s;
}
export const swordKey = (spec) => { const s = normalSword(spec); return [s.family, s.material, s.grade, s.condition, s.touch, s.engrave, s.hilt || '', s.grip || '', s.gem || ''].join('.') + '.' + s.decor.join('+'); };
export const describeSword = (spec) => {
  const s = normalSword(spec), bits = [];
  if (s.condition !== 'new') bits.push(CONDITIONS[s.condition].name.toLowerCase());
  bits.push(GRADES[s.grade].name.toLowerCase(), MATERIALS[s.material].name.toLowerCase(), FAMILIES[s.family].name.toLowerCase());
  let t = bits.join(' ');
  if (s.decor.length) t += ', ' + s.decor.map((d) => d === 'engraved' || d === 'inlay' ? `${DECOR[d].toLowerCase()} (${ENGRAVINGS[s.engrave].toLowerCase()})` : DECOR[d].toLowerCase()).join(', ');
  if (s.touch !== 'none') t += `, ${TOUCHES[s.touch].toLowerCase()} touch`;
  return t;
};

// ---------------------------------------------------------------- the paint kit (lib.py's Sprite, in the weapon's frame)
let KITS = 0;
class Kit {
  constructor(down = [0, 1]) { this.p = 'w' + (++KITS).toString(36) + '_'; this.defs = []; this.n = 0; this.cache = new Map(); this.under = []; this.sil = []; this.down = down; }
  id(k) { return this.p + k + (++this.n); }
  grad(c, kind) {
    const key = c + kind; if (this.cache.has(key)) return this.cache.get(key);
    const i = this.p + 'g' + (this.cache.size + 1);
    if (kind === 'fill') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.1)}"/><stop offset="1" stop-color="${shade(c, 0.86)}"/></linearGradient>`);
    else if (kind === 'side') { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" x1="0.45" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.42"/></linearGradient>`); }
    else if (kind === 'radial') this.defs.push(`<radialGradient id="${i}" cx="0.38" cy="0.35" r="0.75"><stop offset="0" stop-color="${light(c, 1.18)}"/><stop offset="1" stop-color="${shade(c, 0.8)}"/></radialGradient>`);
    this.cache.set(key, i); return i;
  }
  // a shape: colour (fill + side shade) or fill (a paint as given), its contact shadow on what is under it, decor
  // clipped inside it, rule (evenodd for holes). sil: part of the weapon's silhouette (the floor shadow).
  shape(d, o = {}) {
    const { color = null, fill = null, shadow = 3, sop = 0.3, side = true, decor = '', rule = null, catchShadow = true, sil = true, radial = false, op = 1 } = o;
    const sid = this.id('s'), fr = rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : '';
    this.defs.push(`<path id="${sid}" d="${d}"${fr}/>`);
    let s = '';
    if (shadow && this.under.length) {
      const u = this.id('u'); this.defs.push(`<clipPath id="${u}">${this.under.map((x) => `<use href="#${x}"/>`).join('')}</clipPath>`);
      s += `<g clip-path="url(#${u})"><use href="#${sid}" transform="translate(${f(this.down[0] * shadow)} ${f(this.down[1] * shadow)})" fill="${INK}" opacity="${sop}"/></g>`;
    }
    const opa = op < 1 ? ` opacity="${op}"` : '';
    s += `<use href="#${sid}" fill="${fill || `url(#${this.grad(color, radial ? 'radial' : 'fill')})`}"${opa}/>`;
    if (side && color && !radial) s += `<use href="#${sid}" fill="url(#${this.grad(color, 'side')})"${opa}/>`;
    if (decor) { const c = this.id('c'); this.defs.push(`<clipPath id="${c}"><use href="#${sid}"${fr}/></clipPath>`); s += `<g clip-path="url(#${c})">${decor}</g>`; }
    if (catchShadow) this.under.push(sid);
    if (sil) this.sil.push(sid);
    return s;
  }
  clipTo(sid) { const c = this.id('c'); this.defs.push(`<clipPath id="${c}"><use href="#${sid}"/></clipPath>`); return c; }
}
const stroke = (pts, col, w, op = 1, cap = 'round') => `<path d="M ${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ')}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="${cap}" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ''}/>`;

// ---------------------------------------------------------------- the blade's geometry
const B0 = 16;      // where the blade leaves the guard (the Paladin's 17, the Old Guard's 16)
const GY = 12.5;    // the guard's middle line
// the spine at arc length s (0..len): [x, y]
function spineFn(F, len, noWave = false) {
  if (F.hook) {
    const [t0, R, phiMax] = F.hook, y1 = len * t0, arc = len - y1;
    return (s) => { if (s <= y1) return [0, B0 + s]; const phi = Math.min(phiMax, (s - y1) / arc * phiMax); return [R - R * Math.cos(phi), B0 + y1 + R * Math.sin(phi)]; };
  }
  const bend = F.bend || 0, wave = noWave ? null : F.wave;
  return (s) => {
    const t = s / len; let x = bend * t * t;
    if (wave) { const [a, b, amp, per] = wave; if (t > a && t < b) { const env = Math.min(1, (t - a) / 0.04, (b - t) / 0.06); x += amp * env * Math.sin(2 * Math.PI * (s - a * len) / per); } }
    return [x, B0 + s];
  };
}
// sample the blade: spine points, normals (left = -x), and the two edges after every change to the profile
function bladeGeom(S, rnd) {
  const F = FAMILIES[S.family], M = MATERIALS[S.material], g = GRADES[S.grade].g;
  let len = F.len * (g === 0 ? 0.95 : 1);
  const sp = spineFn(F, len), core = spineFn(F, len, true), N = Math.max(48, Math.round(len / 1.6));
  const keysL = F.prof.map((k) => [k[0], k[1]]), keysR = F.prof.map((k) => [k[0], k.length > 2 ? k[2] : k[1]]);
  const wide = M.round ? 1.08 : 1;
  // the end of the blade (broken / hilt only)
  const cut = S.condition === 'broken' ? 0.42 + rnd() * 0.12 : S.condition === 'hilt' ? 0.07 : 1;
  // notches: [t, side (-1 left, 1 right), depth, width]
  const notches = [];
  if (S.condition === 'chipped') { const n = 3; for (let i = 0; i < n; i++) notches.push([0.3 + 0.55 * (i + rnd() * 0.6) / n, i % 2 ? 1 : -1, 4 + rnd() * 1.5, 7 + rnd() * 3]); }
  if (S.condition === 'notched') { for (let i = 0; i < 7; i++) notches.push([0.18 + 0.68 * (i + rnd() * 0.5) / 7, rnd() < 0.5 ? -1 : 1, 5 + rnd() * 2.2, 6 + rnd() * 3]); }
  if (S.condition === 'rusted') { for (let i = 0; i < 9; i++) notches.push([0.1 + 0.85 * rnd(), rnd() < 0.5 ? -1 : 1, 1.8 + rnd() * 1.6, 4 + rnd() * 3]); }
  if (S.condition === 'cracked') { notches.push([0.55, -1, 6.5, 9]); notches.push([0.58, 1, 3, 6]); }
  const wob = g === 0 ? Array.from({ length: 6 }, () => rnd() * 2 - 1) : null;
  const pts = [], nrm = [], Lp = [], Rp = [], ts = [];
  const nMax = Math.ceil(N * cut);
  for (let i = 0; i <= nMax; i++) {
    const t = Math.min(cut, i / N), s = t * len, p = sp(s), q = sp(Math.min(len, s + 0.5)), r0 = sp(Math.max(0, s - 0.5));
    let tx = q[0] - r0[0], ty = q[1] - r0[1]; const d = Math.hypot(tx, ty) || 1; tx /= d; ty /= d;
    const n = [-ty, tx]; // left
    let wl = lerpKeys(keysL, t) * wide, wr = lerpKeys(keysR, t) * wide;
    // tips
    const tipT = 0.88;
    if (F.tip === 'round' || (M.round && F.tip !== 'square' && F.tip !== 'fork')) {
      const t0 = 1 - Math.min(0.14, 12 / len); if (t > t0) { const u = (t - t0) / (1 - t0), k = Math.sqrt(Math.max(0, 1 - u * u)); const base0 = lerpKeys(keysL, t0) * wide, base1 = lerpKeys(keysR, t0) * wide; wl = base0 * k; wr = base1 * k; }
    } else if (F.tip === 'square') {
      const t0 = 1 - 6 / len; if (t > t0) { const u = (t - t0) / (1 - t0), k = Math.sqrt(Math.max(0, 1 - u * u)); wl *= k; wr *= k; }
    }
    if (g === 0 && F.tip !== 'fork' && t > tipT) { const u = (t - tipT) / (1 - tipT); wl = Math.max(wl, lerpKeys(keysL, tipT) * 0.45 * (1 - u * u)); wr = Math.max(wr, lerpKeys(keysR, tipT) * 0.45 * (1 - u * u)); } // a crude point is blunt
    if (wob) { const w = Math.sin(t * 9 + wob[0] * 3) * wob[1] * 0.9 + Math.sin(t * 17 + wob[2]) * wob[3] * 0.5; wl += w; wr -= w * 0.6; }
    if (M.scallop) { const per = 8.5, u = ((s + 3) % per) / per, b = 1.9 * Math.sin(Math.PI * u); if (t > 0.05 && t < 0.95) { wl -= b; wr -= 1.9 * Math.sin(Math.PI * (((s + 7) % per) / per)); } }
    if (M.knobs && t < 0.6) { const b = 1.5 * Math.max(0, Math.sin(s / 4.2)); wl += b; wr += b * 0.7; }
    if (M.barbs && t > 0.12 && t < 0.8) { const per = 15, u = (s % per) / per; wr += u < 0.7 ? 5.2 * (u / 0.7) : 0; }
    if (F.saw) { const [a, b, dep, per] = F.saw; if (t > a && t < b) { const u = (s % per) / per; wr += dep * u; } }
    if (g === 4 && t > 0.04 && t < 0.13) { const u = (t - 0.04) / 0.09; const b = 5.5 * Math.sin(Math.PI * Math.min(1, u * 1.4)) * (u < 0.72 ? 1 : 0); wl += b; wr += b; } // legendary: spurs at the base
    if (g === 3 && t < 0.07) { wl *= 0.78; wr *= 0.78; } // masterwork: a narrower ricasso
    for (const [nt, side, dep, wd] of notches) { const du = Math.abs(t - nt) * len; if (du < wd / 2) { const k = dep * (1 - du / (wd / 2)); if (side < 0) wl -= k; else wr -= k; } }
    wl = Math.max(0, wl); wr = Math.max(0, wr);
    if (t >= 1) { wl = F.tip === 'square' || F.tip === 'fork' ? wl : 0; wr = F.tip === 'square' || F.tip === 'fork' ? wr : 0; }
    pts.push(F.wave ? core(s) : p); nrm.push(n); ts.push(t);
    Lp.push([p[0] + n[0] * wl, p[1] + n[1] * wl]); Rp.push([p[0] - n[0] * wr, p[1] - n[1] * wr]);
  }
  // outline
  let outline;
  const last = pts.length - 1;
  if (cut < 1) { // a jagged break: zigzag between the two last edge points
    const a = Lp[last], b = Rp[last], jag = [];
    const k = 5;
    for (let i = 1; i < k; i++) { const u = i / k, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; const tn = nrm[last]; const off = (i % 2 ? 1 : -1) * (2.5 + rnd() * 3.5); jag.push([x + tn[1] * off, y - tn[0] * off]); }
    outline = Lp.concat(jag, Rp.slice().reverse());
  } else if (F.tip === 'fork') {
    const p1 = pts[last], n1 = nrm[last], i0 = Math.round(last * 0.86), pv = pts[i0];
    const tipL = [p1[0] + n1[0] * 13, p1[1] + 7 + n1[1] * 13], tipR = [p1[0] - n1[0] * 13, p1[1] + 7 - n1[1] * 13];
    outline = Lp.slice(0, -1).concat([tipL, [pv[0], pv[1] + 2]], [tipR], Rp.slice(0, -1).reverse());
  } else outline = Lp.concat(Rp.slice().reverse());
  // lugs (the parrying hooks of a great two-hander, on the blade at the end of the ricasso)
  let lugs = null;
  if (F.lugs && cut > F.lugs) {
    const i = Math.round(N * F.lugs), p = pts[i];
    lugs = [-1, 1].map((sd) => blob([[p[0] + sd * 4, p[1] - 3], [p[0] + sd * 12, p[1] - 6], [p[0] + sd * 17, p[1] - 4.5], [p[0] + sd * 12, p[1] + 1], [p[0] + sd * 4, p[1] + 4]], 0.7));
  }
  const at = (t) => { const i = Math.max(0, Math.min(last, Math.round(t / cut * last))); return { p: pts[i], n: nrm[i], L: Lp[i], R: Rp[i], wl: Math.hypot(Lp[i][0] - pts[i][0], Lp[i][1] - pts[i][1]), wr: Math.hypot(Rp[i][0] - pts[i][0], Rp[i][1] - pts[i][1]), tan: [nrm[i][1], -nrm[i][0]] }; };
  const tipPt = cut < 1 ? pts[last] : F.tip === 'fork' ? [pts[last][0], pts[last][1] + 7] : pts[last];
  return { pts, nrm, Lp, Rp, ts, outline, lugs, cut, len, at, tip: tipPt, last, notches };
}

// ---------------------------------------------------------------- engraving patterns, in blade space (s along, u across)
function engravePaths(G, kind, S, rnd) {
  const out = []; // [ptsArray] polylines in xy
  const map = (t, u) => { const a = G.at(t); return [a.p[0] + a.n[0] * u, a.p[1] + a.n[1] * u]; };
  const t0 = 0.08, t1 = Math.min(G.cut, 0.82); if (t1 - t0 < 0.1) return { lines: [], dots: [] };
  const W = (t) => Math.min(G.at(t).wl, G.at(t).wr) * 0.62;
  const steps = 60, line = (fn, a = t0, b = t1) => { const p = []; for (let i = 0; i <= steps; i++) { const t = a + (b - a) * i / steps; p.push(map(t, fn(t))); } return p; };
  const dots = [];
  const L = G.len;
  switch (kind) {
    case 'vine': {
      out.push(line((t) => Math.sin((t - t0) * L / 7) * W(t) * 0.6));
      for (let k = 0; ; k++) { const t = t0 + (k + 0.25) * 7 * Math.PI / L; if (t > t1 - 0.03) break; const sd = k % 2 ? 1 : -1, w = W(t); const a = map(t, sd * w * 0.6), b = map(t + 4 / L, sd * w * 0.95), c = map(t + 8 / L, sd * w * 0.55); out.push([a, b, c]); }
      break;
    }
    case 'knot': {
      out.push(line((t) => Math.sin((t - t0) * L / 4.5) * W(t) * 0.7), line((t) => -Math.sin((t - t0) * L / 4.5) * W(t) * 0.7));
      break;
    }
    case 'waves': {
      for (const off of [-0.45, 0.1]) out.push(line((t) => off * W(t) * 1.4 + Math.sin((t - t0) * L / 3.2) * W(t) * 0.25));
      break;
    }
    case 'stars': {
      for (let k = 0; ; k++) { const t = t0 + 0.04 + k * 11 / L; if (t > t1) break; const p = map(t, (k % 2 ? 0.4 : -0.4) * W(t)); dots.push(['star', p[0], p[1], Math.min(3.6, W(t) * 0.8)]); }
      const m = map(t0 + 0.01, 0); dots.push(['moon', m[0], m[1] + 2, Math.min(4.5, W(t0) * 0.9)]);
      break;
    }
    case 'scales': {
      for (let k = 0; ; k++) { const t = t0 + k * 5.5 / L; if (t > t1) break; const w = W(t); for (const u of (w > 4 ? [-0.5, 0.5] : [0])) { const c = map(t, u * w); const r = Math.min(3.4, w * 0.75); out.push(qcurve([c[0] - r, c[1]], [c[0], c[1] + r * 1.6], [c[0] + r, c[1]], 6)); } }
      break;
    }
    case 'chevron': {
      for (let k = 0; ; k++) { const t = t0 + k * 7 / L; if (t > t1) break; const w = W(t); out.push([map(t, -w), map(t + 4 / L, 0), map(t, w)]); }
      break;
    }
    case 'script': {
      for (let k = 0; ; k++) { const t = t0 + k * 3.4 / L; if (t > t1) break; const w = W(t) * 0.5, r = rnd(); if (r < 0.55) out.push([map(t, -w * (0.5 + rnd())), map(t + 1.4 / L, w * (0.5 + rnd()))]); else if (r < 0.8) out.push([map(t, -w), map(t, w)]); else dots.push(['dot', ...map(t, 0), 1.1]); }
      break;
    }
    case 'sun': {
      const t = t0 + 0.05, c = map(t, 0), r = Math.min(4.5, W(t)); dots.push(['sun', c[0], c[1], r]);
      out.push(line(() => 0, t0 + 0.14, t1));
      for (let k = 0; ; k++) { const tt = t0 + 0.16 + k * 9 / L; if (tt > t1) break; const w = W(tt); out.push([map(tt, -w * 0.8), map(tt + 2 / L, 0), map(tt, w * 0.8)]); }
      break;
    }
    case 'flames': {
      for (let k = 0; k < 4; k++) { const u = (k - 1.5) / 1.5; const a = t0, b = t0 + (0.32 + 0.12 * (1 - Math.abs(u))) * (t1 - t0) / 0.74; out.push(line((t) => (u * 0.8 + Math.sin((t - a) * L / 5 + k) * 0.25 * ((t - a) / (b - a))) * W(t) * (1 - (t - a) / (b - a) * 0.7), a, b)); }
      break;
    }
    case 'eye': {
      for (let k = 0; ; k++) { const t = t0 + 0.04 + k * 15 / L; if (t > t1) break; const c = map(t, 0); dots.push(['eye', c[0], c[1], Math.min(4.2, W(t))]); }
      break;
    }
    default: break;
  }
  return { lines: out, dots };
}
// runes: little glyphs along the middle
function runeGlyphs(G, rnd) {
  const out = []; const t0 = 0.1, t1 = Math.min(G.cut, 0.8);
  for (let k = 0; ; k++) {
    const t = t0 + k * 8.5 / G.len; if (t > t1) break;
    const a = G.at(t), h = Math.min(3.4, Math.min(a.wl, a.wr) * 0.62), w = h * 0.7, tan = a.tan, n = a.n;
    const P = (x, y) => [a.p[0] + n[0] * x + tan[0] * y, a.p[1] + n[1] * x + tan[1] * y];
    const kinds = [[[P(0, -h), P(0, h)], [P(0, -h * 0.2), P(w, -h)], [P(0, h * 0.2), P(w, h)]], [[P(-w, -h), P(-w, h)], [P(-w, -h), P(w, 0)], [P(w, 0), P(-w, h)]], [[P(0, -h), P(0, h)], [P(-w, -h * 0.4), P(w, h * 0.4)]], [[P(-w, h), P(0, -h), P(w, h)], [P(-w * 0.5, 0), P(w * 0.5, 0)]], [[P(-w, -h), P(w, -h), P(-w, h), P(w, h)]], [[P(0, -h), P(0, h)], [P(-w, -h * 0.5), P(0, 0), P(w, -h * 0.5)]]];
    out.push(...kinds[Math.floor(rnd() * kinds.length)]);
  }
  return out;
}

// ---------------------------------------------------------------- the guard, by style and grade
function guardShapes(S, gS) {
  const F = FAMILIES[S.family], g = GRADES[S.grade].g, [style, span0, opt] = F.guard;
  const span = span0 * [0.85, 1, 1.05, 1.12, 1.25][g];
  const parts = []; // [d, kind] kind: 'metal' | 'accent' | 'dark'
  const bar = (S0, th = 3.8, fw = 0) => ribbon(qcurve([-S0, GY + fw], [0, GY - 2.5], [S0, GY + fw], 9), () => th);
  if (style === 'cross') {
    const down = opt === 'down' ? 7 : 0;
    if (g === 0) parts.push([blob([[-span, GY - 3.5], [-span * 0.3, GY - 4.6], [span * 0.4, GY - 4.2], [span, GY - 3], [span * 1.02, GY + 3.2], [span * 0.2, GY + 4.4], [-span * 0.5, GY + 3.8], [-span * 1.01, GY + 3]], 0.6), 'metal']);
    else if (g === 1) parts.push([ribbon(qcurve([-span, GY + down], [0, GY - 3], [span, GY + down], 11), (u) => 3.6 + 0.6 * Math.sin(Math.PI * u)), 'metal']);
    else if (g === 2) parts.push([ribbon(qcurve([-span, GY + down], [0, GY - 3], [span, GY + down], 11), (u) => 3 + 1.2 * Math.sin(Math.PI * u)) + ' ' + circ(-span, GY + down, 4.6) + ' ' + circ(span, GY + down, 4.6), 'metal']);
    else if (g === 3) {
      const fw = 7 + down;
      parts.push([ribbon(qcurve([-span, GY + fw], [-span * 0.55, GY - 4], [0, GY - 2]), (u) => 2.6 + u * 1.6) + ' ' + ribbon(qcurve([0, GY - 2], [span * 0.55, GY - 4], [span, GY + fw]), (u) => 4.2 - u * 1.6) + ' ' + circ(-span, GY + fw + 1, 4.2) + ' ' + circ(span, GY + fw + 1, 4.2) + ' ' + rr(0, GY, 17, 10, 3.5), 'metal']);
      parts.push([poly([[-4.2, GY + 3], [4.2, GY + 3], [0, GY + 17]]), 'metal']); // langet onto the blade
    } else {
      const wing = (sd) => blob([[sd * 7, GY - 4.5], [sd * span * 0.6, GY - 8], [sd * span * 1.05, GY - 16], [sd * span * 0.98, GY - 6], [sd * span * 1.12, GY + 1], [sd * span * 0.75, GY + 4], [sd * span * 0.4, GY + 2], [sd * 7, GY + 5]], 0.8);
      parts.push([wing(-1) + ' ' + wing(1) + ' ' + rr(0, GY, 18, 12, 4), 'metal']);
      parts.push([blob([[0, GY + 2], [6.5, GY + 9], [0, GY + 24], [-6.5, GY + 9]], 0.7), 'metal']); // crest on the blade's base
      parts.push([circ(0, GY + 10, 3.4), 'accent']);
    }
  } else if (style === 'vee') {
    const fw = 13;
    if (g === 0) parts.push([blob([[-span, GY - 3], [span, GY - 4], [span, GY + 3.5], [-span, GY + 3.5]], 0.6), 'metal']);
    else {
      const th = g >= 3 ? 4 : 3.4;
      let d = ribbon([[-span, GY + fw], [-span * 0.5, GY + fw * 0.4], [0, GY - 1.5]], (u) => th - 0.6 + u * 0.8) + ' ' + ribbon([[0, GY - 1.5], [span * 0.5, GY + fw * 0.4], [span, GY + fw]], (u) => th + 0.2 - u * 0.8) + ' ' + rr(0, GY, 13, 9, 3);
      if (g >= 2) for (const sd of [-1, 1]) { const cx = sd * (span + 1.5), cy = GY + fw + 2.5, r = g >= 4 ? 3.2 : 2.7; d += ' ' + circ(cx - r * 0.9, cy, r) + ' ' + circ(cx + r * 0.9, cy, r) + ' ' + circ(cx, cy - r * 0.9, r) + ' ' + circ(cx, cy + r * 0.9, r); }
      parts.push([d, 'metal']);
      if (g >= 3) parts.push([poly([[-4, GY + 3], [4, GY + 3], [0, GY + 18]]), 'metal']);
      if (g >= 4) for (const sd of [-1, 1]) parts.push([circ(sd * span * 0.55, GY + fw * 0.55 + 7, 6) + ' ' + circCCW(sd * span * 0.55, GY + fw * 0.55 + 7, 3.4), 'metal']);
    }
  } else if (style === 'disc') { // a tsuba, seen edge-on from above: a flat oval across the grip
    if (g === 0) parts.push([rr(0, GY + 1, 17, 6, 2), 'metal']);
    else if (g === 1) parts.push([ell(0, GY + 1, 12, 5.5), 'metal']);
    else if (g === 2) parts.push([ell(0, GY + 1, 13.5, 6.2), 'metal']);
    else if (g === 3) { const p = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * Math.PI, r = 1 + 0.12 * Math.cos(4 * a); p.push([Math.cos(a) * 15.5 * r, GY + 1 + Math.sin(a) * 7 * r]); } parts.push([blob(p, 1), 'metal']); }
    else { const p = []; for (let i = 0; i < 32; i++) { const a = i / 32 * 2 * Math.PI, r = 1 + 0.1 * Math.abs(Math.sin(4 * a)) - 0.05; p.push([Math.cos(a) * 19 * r, GY + 1 + Math.sin(a) * 8.6 * r]); } parts.push([blob(p, 1), 'metal']); }
  } else if (style === 'swept') { // a rapier's hilt from above: thin quillons, side rings, a knuckle bow, a cup, swept bars
    const q = ribbon([[-span, GY + (g >= 2 ? 3 : 0)], [0, GY - 1], [span, GY + (g >= 2 ? -3 : 0)]], () => 2.3);
    let d = q;
    if (g >= 2) d += ' ' + circ(-span - 0.5, GY + 3.5, 3.4) + ' ' + circ(span + 0.5, GY - 3.5, 3.4);
    parts.push([d, 'metal']);
    if (g >= 1) parts.push([circ(9, GY + 5.5, 7) + ' ' + circCCW(9, GY + 5.5, 4.2), 'metal']); // side ring
    if (g >= 2) parts.push([circ(-9, GY + 5.5, 7) + ' ' + circCCW(-9, GY + 5.5, 4.2), 'metal']);
    if (g >= 3) parts.push([ell(0, GY + 4.5, g >= 4 ? 15 : 12, g >= 4 ? 8 : 6.5), 'metal']); // the cup
  } else if (style === 'bow' || style === 'shell') {
    const sh = style === 'shell';
    parts.push([ribbon([[-span * 0.75, GY + 1.5], [0, GY - 1], [span, GY + 0.5]], (u) => 3 + u * 0.6) + (g >= 2 ? ' ' + circ(-span * 0.75 - 1, GY + 2, 3.3) : ''), 'metal']);
    if (sh) parts.push([ell(5, GY + 2, [8, 12, 13, 14.5, 16][g], [5.5, 8, 8.6, 9.5, 10.5][g]), 'metal']);
    else if (g >= 3) parts.push([ell(6, GY + 2, g >= 4 ? 13 : 11, g >= 4 ? 8.5 : 7), 'metal']);
    if (g >= 2) parts.push([poly([[-3.4, GY + 3], [3.4, GY + 3], [0, GY + 14]]), 'metal']);
  }
  return { parts, span };
}
// bars that run back from the guard round the outside of the fist (knuckle bow; swept and basket bars), drawn over the fist
function overFist(S, gripEnd) {
  const F = FAMILIES[S.family], g = GRADES[S.grade].g, [style, span0] = F.guard, out = [];
  const bowFrom = (x0, y0, bulge, x1) => ribbon(qcurve([x0, y0], [bulge, (y0 + gripEnd) / 2 + 2], [x1, gripEnd + 4], 11), () => 2.1);
  if (style === 'bow' || style === 'shell') {
    if (g >= 1) out.push(bowFrom(span0 * 0.9, GY, 20, 4));
    if (g >= 4) { out.push(bowFrom(span0 * 0.55, GY + 2, 15.5, 2.5)); }
  }
  if (style === 'swept' && g >= 3) {
    out.push(bowFrom(span0 * 0.35, GY - 1, 17, 3));
    if (g >= 4) { out.push(bowFrom(-span0 * 0.35, GY - 1, -16.5, -3)); out.push(bowFrom(span0 * 0.75, GY + 1, 23, 5)); }
  }
  return out;
}

// ---------------------------------------------------------------- the pommel
function pommelShape(style, y, R) {
  switch (style) {
    case 'lump': return blob([[-4.5, y - 3.6], [0.5, y - 5.6], [4.8, y - 2.4], [4.2, y + 3.2], [-0.6, y + 4.4], [-5, y + 2]], 0.9);
    case 'ball': return circ(0, y, R);
    case 'disc': return ell(0, y, R * 1.25, R * 0.62);
    case 'pear': return blob([[0, y - R * 1.25], [R * 0.85, y - R * 0.2], [R * 0.6, y + R * 0.7], [0, y + R * 0.95], [-R * 0.6, y + R * 0.7], [-R * 0.85, y - R * 0.2]], 1);
    case 'cap': return rr(0, y + 2, 11, 7, 2.6);
    case 'wheel': return circ(0, y, R * 1.15);
    case 'beak': return blob([[-4.5, y + 4], [-4.5, y - 2], [0, y - 6], [7, y - 7], [9.5, y - 3], [5.5, y - 1.5], [4.5, y + 4]], 0.85);
    case 'facet': { const p = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * 2 * Math.PI; p.push([Math.cos(a) * R * 1.12, y + Math.sin(a) * R * 1.12]); } return poly(p); }
    case 'crown': { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * 2 * Math.PI, r = i % 2 ? R * 0.95 : R * 1.45; p.push([Math.cos(a) * r, y - 1 + Math.sin(a) * r]); } return blob(p, 0.55); }
    default: return circ(0, y, R);
  }
}

// ---------------------------------------------------------------- the school touches: effects on the blade (never a recolour)
const FX = {
  fire: { a: '#F26A2E', b: '#FFC94A', c: '#FFF1B0' }, frost: { a: '#8FCDEB', b: '#DDF5FF', c: '#FFFFFF' }, storm: { a: '#5AC8F5', b: '#E6FAFF', c: '#FFFFFF' },
  water: { a: '#3E8FD8', b: '#9AD4FA', c: '#E8F7FF' }, earth: { a: '#8C7558', b: '#B49B78', c: '#5E4E3C' }, wind: { a: '#BFE6E0', b: '#F2FFFB', c: '#FFFFFF' },
  nature: { a: '#3E8F3A', b: '#7CCB52', c: '#F4E6A0' }, holy: { a: '#F5C542', b: '#FFF0A8', c: '#FFFFFF' }, shadow: { a: '#3B2A55', b: '#6A4E9A', c: '#B89CF0' },
  poison: { a: '#5FAE2E', b: '#A8E05A', c: '#E6FFB8' }, blood: { a: '#8E1C24', b: '#C93A3A', c: '#F08A80' }, spirit: { a: '#3FB8A8', b: '#A6F0E2', c: '#F0FFFB' },
};
function touchFx(K, S, G, rnd, bladeId) {
  const T = S.touch; if (T === 'none' || G.cut < 0.2) return { behind: '', over: '', front: '' };
  const C = FX[T]; let behind = '', over = '', front = '';
  const t1 = G.cut - 0.04;
  const sh = (d, col, o = {}) => K.shape(d, { color: col, shadow: 0, catchShadow: false, sil: false, ...o });
  const along = (step, a = 0.12, b = t1) => { const r = []; for (let t = a; t <= b; t += step / G.len) r.push(t); return r; };
  const edgeOut = (t, sd) => { const a = G.at(t); return { e: sd < 0 ? a.L : a.R, n: sd < 0 ? a.n : [-a.n[0], -a.n[1]], tan: a.tan, a }; }; // sd -1 left edge, 1 right; n points out
  const clipBlade = (s) => `<g clip-path="url(#${K.clipTo(bladeId)})">${s}</g>`;
  if (T === 'fire') {
    let outer = '', inner = '';
    along(9).forEach((t, i) => { for (const sd of [-1, 1]) { if ((i + (sd > 0 ? 1 : 0)) % 2) continue; const { e, n, tan } = edgeOut(t, sd); const len = 11 + rnd() * 8 + 4 * Math.sin(t * 9), dir = [n[0] * 0.75 + tan[0] * 0.65, n[1] * 0.75 + tan[1] * 0.65]; const base = [e[0] - n[0] * 3, e[1] - n[1] * 3]; outer += ' ' + tongue(base, dir, len, 9, sd * 2); inner += ' ' + tongue([e[0] - n[0] * 1, e[1] - n[1] * 1], dir, len * 0.55, 5, sd); } });
    const tp = G.tip, ta = G.at(t1).tan; outer += ' ' + tongue([tp[0] - ta[0] * 6, tp[1] - ta[1] * 6], ta, 22, 12, 3); inner += ' ' + tongue([tp[0] - ta[0] * 3, tp[1] - ta[1] * 3], ta, 13, 6, 1.5);
    behind += sh(outer, C.a) + sh(inner, C.b, { side: false });
    over += clipBlade(G.Lp.map((p, i) => i % 3 ? '' : '').join('') + stroke(G.Lp, C.a, 5, 0.55) + stroke(G.Rp, C.a, 5, 0.55) + stroke(G.Lp, C.b, 2.2, 0.75) + stroke(G.Rp, C.b, 2.2, 0.75));
  } else if (T === 'frost') {
    let ice = '';
    along(6.5, 0.1).forEach((t) => { for (const sd of [-1, 1]) { if (rnd() < 0.3) continue; const { e, n, tan } = edgeOut(t, sd); const len = 5 + rnd() * 9, w = 3 + rnd() * 2.5, k = rnd() * 0.8 - 0.4; const dir = [n[0] + tan[0] * k, n[1] + tan[1] * k], dl = Math.hypot(...dir); const dx = dir[0] / dl, dy = dir[1] / dl; ice += ' ' + poly([[e[0] - n[0] * 2 - dy * w, e[1] - n[1] * 2 + dx * w], [e[0] + dx * len, e[1] + dy * len], [e[0] - n[0] * 2 + dy * w, e[1] - n[1] * 2 - dx * w]]); } });
    const tp = G.tip, ta = G.at(t1).tan; ice += ' ' + poly([[tp[0] - ta[1] * 4 - ta[0] * 4, tp[1] + ta[0] * 4 - ta[1] * 4], [tp[0] + ta[0] * 12, tp[1] + ta[1] * 12], [tp[0] + ta[1] * 4 - ta[0] * 4, tp[1] - ta[0] * 4 - ta[1] * 4]]);
    behind += sh(ice, C.a);
    over += clipBlade(stroke(G.Lp, C.b, 7, 0.75) + stroke(G.Rp, C.b, 7, 0.75) + stroke(G.Lp, '#FFFFFF', 2.4, 0.8) + stroke(G.Rp, '#FFFFFF', 2.4, 0.8));
  } else if (T === 'storm') {
    let bolts = '';
    const bolt = (pts) => { bolts += ' ' + ribbon(pts, (u) => 2.4 - u * 1.2, 0.2); };
    for (let k = 0; k < 4; k++) {
      const t = 0.15 + (k + rnd() * 0.5) / 4 * (t1 - 0.15), sd = k % 2 ? 1 : -1, { e, n, tan } = edgeOut(t, sd);
      const pts = [[e[0] - n[0] * 2, e[1] - n[1] * 2]]; let x = e[0], y = e[1];
      for (let j = 1; j <= 4; j++) { x += n[0] * 4.5 + tan[0] * (j % 2 ? 4 : -2.5); y += n[1] * 4.5 + tan[1] * (j % 2 ? 4 : -2.5); pts.push([x, y]); }
      bolt(pts);
    }
    // a crackle along the middle of the blade
    const mid = []; for (let t = 0.1; t <= t1; t += 6 / G.len) { const a = G.at(t), w = Math.min(a.wl, a.wr) * 0.5; mid.push([a.p[0] + a.n[0] * w * (mid.length % 2 ? 1 : -1), a.p[1] + a.n[1] * w * (mid.length % 2 ? 1 : -1)]); }
    over += clipBlade(stroke(mid, C.a, 3.4, 0.9) + stroke(mid, '#FFFFFF', 1.3, 0.95));
    front += sh(bolts, C.a, { side: false }) ;
  } else if (T === 'water') {
    // a stream winding round the blade, and drops beading off its edges
    const st = []; for (let t = 0.08; t <= t1 + 0.02; t += 2.5 / G.len) { const a = G.at(Math.min(t, t1)), w = Math.max(a.wl, a.wr) + 4; st.push([a.p[0] + a.n[0] * w * Math.sin((t - 0.08) * G.len / 9), a.p[1] + a.n[1] * w * Math.sin((t - 0.08) * G.len / 9)]); }
    front += sh(ribbon(st, (u) => 2.4 + 1.8 * Math.sin(Math.PI * u)), C.a, { side: true });
    let drops = ''; along(13, 0.2).forEach((t, i) => { const sd = i % 2 ? 1 : -1, { e, n } = edgeOut(t, sd); drops += ' ' + tongue([e[0] + n[0] * 3, e[1] + n[1] * 3], [-n[0], -n[1]], 7, 6.5) + ' '; });
    front += sh(drops, C.b, { side: true, decor: '' });
    over += clipBlade(stroke(G.pts.slice(4), '#FFFFFF', 3, 0.35));
  } else if (T === 'earth') {
    let rock = ''; along(8.5, 0.08).forEach((t, i) => { for (const sd of [-1, 1]) { if (rnd() < 0.35) continue; const { e, n, tan } = edgeOut(t, sd), r = 3.2 + rnd() * 3.2; const c = [e[0] + n[0] * r * 0.3, e[1] + n[1] * r * 0.3]; const p = []; for (let j = 0; j < 6; j++) { const a = j / 6 * 2 * Math.PI + rnd() * 0.5, rr2 = r * (0.75 + rnd() * 0.4); p.push([c[0] + Math.cos(a) * rr2, c[1] + Math.sin(a) * rr2]); } rock += ' ' + poly(p); } });
    behind += sh(rock, C.a, { shadow: 0 });
    let crust = ''; along(14, 0.16).forEach((t, i) => { const sd = i % 2 ? 1 : -1, { e, n, tan } = edgeOut(t, sd), c = [e[0] - n[0] * 1.5, e[1] - n[1] * 1.5], r = 4.6 + (i % 3) * 0.9, q = []; for (let j = 0; j < 6; j++) { const an = j / 6 * 2 * Math.PI + i; q.push([c[0] + Math.cos(an) * r * (0.8 + 0.25 * ((j * 7 + i) % 3) / 2), c[1] + Math.sin(an) * r * (0.8 + 0.25 * ((j * 5 + i) % 3) / 2)]); } crust += ' ' + poly(q); });
    front += sh(crust, C.b, { shadow: 2.5, decor: '' });
  } else if (T === 'wind') {
    let sw = '';
    for (let k = 0; k < 3; k++) {
      const ta = 0.18 + k * (t1 - 0.2) / 3, tb = ta + 0.22, sd = k % 2 ? 1 : -1, spn = [];
      for (let j = 0; j <= 10; j++) { const t = Math.min(t1, ta + (tb - ta) * j / 10), a = G.at(t), w = (sd < 0 ? a.wl : a.wr) + 6 + 5 * Math.sin(Math.PI * j / 10), o = sd < 0 ? 1 : -1; spn.push([a.p[0] + a.n[0] * w * o, a.p[1] + a.n[1] * w * o]); }
      sw += ' ' + ribbon(spn, (u) => 0.8 + 3.4 * Math.sin(Math.PI * u));
    }
    const tp = G.tip; const curl = []; for (let j = 0; j <= 12; j++) { const a = j / 12 * 1.6 * Math.PI, r = 9 - j * 0.4; curl.push([tp[0] + Math.cos(a) * r, tp[1] + 4 + Math.sin(a) * r * 0.8]); }
    sw += ' ' + ribbon(curl, (u) => 0.8 + 3 * Math.sin(Math.PI * u));
    front += sh(sw, C.a, { side: false, decor: '' });
  } else if (T === 'nature') {
    const vine = []; for (let t = 0.06; t <= t1; t += 2 / G.len) { const a = G.at(t), w = Math.max(a.wl, a.wr) * 0.95; vine.push([a.p[0] + a.n[0] * w * Math.sin((t - 0.06) * G.len / 8), a.p[1] + a.n[1] * w * Math.sin((t - 0.06) * G.len / 8)]); }
    let leaves = '';
    for (let k = 0; ; k++) { const t = 0.06 + (Math.PI / 2 + k * Math.PI) * 8 / G.len; if (t > t1) break; const sd = k % 2 ? -1 : 1, a = G.at(t), w = Math.max(a.wl, a.wr) * 0.95, base = [a.p[0] + a.n[0] * w * sd, a.p[1] + a.n[1] * w * sd]; leaves += ' ' + tongue(base, [a.n[0] * sd + a.tan[0] * 0.5, a.n[1] * sd + a.tan[1] * 0.5], 15, 10, 0); }
    front += sh(ribbon(vine, () => 2.8), C.a) + sh(leaves, C.b);
    const tp = G.tip; front += sh(circ(tp[0] - 4, tp[1] - 10, 2.8) + ' ' + circ(tp[0] + 1, tp[1] - 12, 2.8) + ' ' + circ(tp[0] - 2, tp[1] - 6, 2.8), '#F2A3C6', { shadow: 1.5 }) + sh(circ(tp[0] - 1.8, tp[1] - 9.4, 1.7), C.c, { side: false, shadow: 0 });
  } else if (T === 'holy') {
    let rays = '';
    along(11, 0.12).forEach((t, i) => { for (const sd of [-1, 1]) { if ((i + (sd > 0 ? 1 : 0)) % 2) continue; const { e, n, tan } = edgeOut(t, sd), len = 13 + 6 * ((i % 3) / 2), dir = [n[0] + tan[0] * 0.35, n[1] + tan[1] * 0.35], dl = Math.hypot(...dir), dx = dir[0] / dl, dy = dir[1] / dl; rays += ' ' + poly([[e[0] - n[0] * 3 - dy * 3.2, e[1] - n[1] * 3 + dx * 3.2], [e[0] + dx * len, e[1] + dy * len], [e[0] - n[0] * 3 + dy * 3.2, e[1] - n[1] * 3 - dx * 3.2]]); } });
    behind += sh(rays, C.a, { side: false });
    over += clipBlade(stroke(G.Lp, C.b, 6, 0.6) + stroke(G.Rp, C.b, 6, 0.6));
    const tp = G.tip, ta = G.at(t1).tan;
    front += sh(star4(tp[0] + ta[0] * 2, tp[1] + ta[1] * 2, 10, 0.2), C.b, { side: false, shadow: 0 }) + sh(star4(tp[0] + ta[0] * 2, tp[1] + ta[1] * 2, 4.5, 0.3), '#FFFFFF', { side: false, shadow: 0 });
  } else if (T === 'shadow') {
    let wisps = '';
    along(12, 0.14).forEach((t, i) => { for (const sd of [-1, 1]) { if ((i + (sd > 0 ? 1 : 0)) % 2) continue; const { e, n, tan } = edgeOut(t, sd); wisps += ' ' + tongue([e[0] - n[0] * 2, e[1] - n[1] * 2], [n[0] * 0.7 - tan[0] * 0.7, n[1] * 0.7 - tan[1] * 0.7], 15 + rnd() * 8, 8, sd * 4); } });
    let puffs = ''; for (let k = 0; k < 4; k++) { const t = 0.2 + rnd() * (t1 - 0.2), sd = rnd() < 0.5 ? -1 : 1, { e, n } = edgeOut(t, sd), d = 8 + rnd() * 6; const c = [e[0] + n[0] * d, e[1] + n[1] * d]; puffs += ' ' + circ(c[0], c[1], 4 + rnd() * 2) + ' ' + circ(c[0] + 4, c[1] + 2, 3 + rnd() * 1.5); }
    behind += sh(wisps + puffs, C.a);
    over += clipBlade(`<path d="${polyRaw(G.outline)}" fill="${C.a}" opacity="0.35"/>` + stroke(G.Lp, C.b, 3, 0.9) + stroke(G.Rp, C.b, 3, 0.9));
  } else if (T === 'poison') {
    // a green coat along one edge, beading off in drops, and a couple of drops on the floor beside it
    const sd = -1; let goo = '', drops = '';
    const coat = []; for (let t = 0.12; t <= t1; t += 2 / G.len) { const { e, n } = edgeOut(t, sd); coat.push([e[0] - n[0] * 1.5, e[1] - n[1] * 1.5]); }
    goo += ribbon(coat, (u) => 2.6 + 1.2 * Math.sin(u * 23));
    along(10, 0.18).forEach((t, i) => { const { e, n } = edgeOut(t, sd); const len = 6 + (i % 3) * 3; goo += ' ' + tongue([e[0] - n[0], e[1] - n[1]], n, len, 5.2, 0) + ' ' + circ(e[0] + n[0] * (len - 1), e[1] + n[1] * (len - 1), 3); });
    const { e: e2, n: n2 } = edgeOut(0.5, 1); drops += ' ' + circ(e2[0] - n2[0] * 2, e2[1] - n2[1] * 2, 2.6);
    front += sh(goo, C.a, { decor: '' }) + sh(drops, C.b);
    over += clipBlade(stroke(coat, C.b, 2, 0.6));
  } else if (T === 'blood') {
    const sd = 1; let runs = '';
    along(9, 0.2).forEach((t, i) => { const { e, n, tan } = edgeOut(t, sd); const len = 5 + (i % 3) * 3.5; runs += ' ' + tongue([e[0] - n[0] * 4, e[1] - n[1] * 4], [n[0] * 0.8 + tan[0] * 0.2, n[1] * 0.8 + tan[1] * 0.2], len + 4, 4.4, 0) + ' ' + circ(e[0] + n[0] * len, e[1] + n[1] * len, 2.6); });
    const groove = G.pts.filter((_, i) => i > G.last * 0.12 && i < G.last * 0.72);
    over += clipBlade(stroke(groove, C.a, 3.6, 0.9) + stroke(groove.map(([x, y]) => [x - 0.8, y]), C.c, 1, 0.6));
    const { e, n } = edgeOut(0.5, sd); void e; void n;
    front += sh(runs, C.a);
  } else if (T === 'spirit') {
    let wisps = '';
    for (let k = 0; k < 3; k++) {
      const sd = k % 2 ? 1 : -1, t0 = 0.22 + k * 0.22, spn = [];
      for (let j = 0; j <= 10; j++) { const t = Math.max(0.05, Math.min(t1, t0 - j * 0.035)), a = G.at(t), w = (sd < 0 ? a.wl : a.wr) + 3 + j * 1.3 + 3 * Math.sin(j * 0.9); spn.push([a.p[0] + a.n[0] * w * (sd < 0 ? 1 : -1), a.p[1] + a.n[1] * w * (sd < 0 ? 1 : -1)]); }
      wisps += ' ' + ribbon(spn, (u) => 4.2 * (1 - u) + 0.5);
    }
    behind += sh(wisps, C.a, { side: false });
    over += clipBlade(stroke(G.Lp, C.b, 4, 0.6) + stroke(G.Rp, C.b, 4, 0.6));
    let orbs = ''; const orbAt = []; for (let k = 0; k < 3; k++) { const t = 0.3 + k * (t1 - 0.3) / 2.5, sd = k % 2 ? -1 : 1, { e, n } = edgeOut(Math.min(t, t1), sd); orbAt.push([e[0] + n[0] * 9, e[1] + n[1] * 9]); }
    orbAt.forEach(([x, y]) => { orbs += ' ' + circ(x, y, 5.4); });
    front += sh(orbs, C.b, { side: false, radial: true }) + sh(orbAt.map(([x, y]) => circ(x - 1, y - 1, 1.7)).join(' '), '#FFFFFF', { side: false, shadow: 0 });
  }
  return { behind, over, front };
}

// ---------------------------------------------------------------- the sword
// o.fists: 0 (alone), 1, 2. o.hand: [w, h] of the figure's fist (folk's bodies: 24x21 average). o.down: the floor's
// "down" in the weapon's frame (for contact shadows). Returns { defs, markup, hands, gripEnd, reach, back }
export function swordParts(specIn, o = {}) {
  const S = normalSword(specIn), F = FAMILIES[S.family], M = MATERIALS[S.material], g = GRADES[S.grade].g;
  const rnd = dice(hash(swordKey(S)));
  const K = new Kit(o.down || [0, 1]);
  const G = bladeGeom(S, rnd);
  const hands = F.hands;
  const metal = HILTS[S.hilt || (S.material === 'wood' ? 'wood' : S.material === 'bone' ? 'bone' : S.material === 'obsidian' || S.material === 'dark' ? (g >= 3 ? 'gold' : 'copper') : GRADE_HILT[g])];
  const gripCol = GRIPS[S.grip || F.grip || (g === 0 ? 'rag' : g >= 3 ? 'dark' : 'leather')];
  const gemCol = GEMS[S.gem || TOUCH_GEM[S.touch] || 'ruby'];
  const gripEnd = hands === 2 ? -52 : hands === 1.5 ? -38 : -24;
  const col = M.c;
  let m = '';
  // 1. school touch: what is behind the blade (flames, rays, ice) is drawn first
  const bladeSid = (() => { const sid = K.id('s'); return sid; })();
  // the blade path (and the executioner's hole) as one shape, defined first so effects can clip to it
  let bladeD = polyRaw(cw(G.outline));
  const hole = F.hole && G.cut > F.hole ? G.at(F.hole) : null;
  if (hole) bladeD += ' ' + circCCW(hole.p[0], hole.p[1], 4.2);
  K.defs.push(`<path id="${bladeSid}" d="${bladeD}"${hole ? ' fill-rule="evenodd" clip-rule="evenodd"' : ''}/>`);
  const fx = touchFx(K, S, G, rnd, bladeSid);
  m += fx.behind;
  // 2. the blade: fill, side shade, the darker half, the highlight, then what is on it
  let decor = '';
  const half = G.pts.map((p) => p).concat(G.Rp.slice().reverse());
  const dk = shade(col, M.facets ? 0.72 : 0.62, 1.05);
  decor += `<path d="${polyRaw(half)}" fill="${dk}" opacity="${M.shine ? 0.42 : 0.5}"/>`;
  if (M.grain) for (let k = 0; k < 5; k++) { const u = (k - 2) * 2.4; const ln = G.pts.filter((_, i) => i > 2 && i < G.last - 3 && (i + k * 3) % 11 < 7).map((p, i) => p); if (ln.length > 3) decor += stroke(G.pts.slice(3 + k * 2, Math.max(4 + k * 2, G.last - 4 - k)).map((p, i) => { const a = G.at(G.ts[3 + k * 2 + i] || 0); return [p[0] + a.n[0] * u, p[1] + a.n[1] * u]; }), shade(col, 0.66), 1.2, 0.55); }
  if (M.facets) { // crystal: alternating facets
    for (let i = 0; i < G.last - 6; i += 6) { const a = G.Lp[i], b = G.Lp[Math.min(G.last, i + 6)], c = G.pts[Math.min(G.last, i + 3)]; decor += `<path d="${polyRaw([a, b, c])}" fill="#FFFFFF" opacity="0.35"/>`; const d = G.Rp[i + 3] || G.Rp[G.last]; decor += `<path d="${polyRaw([c, d, G.pts[Math.min(G.last, i + 6)]])}" fill="${shade(col, 0.6)}" opacity="0.3"/>`; }
  }
  if (M.scallop) for (let i = 2; i < G.last - 2; i += 5) { const p = G.Lp[i], a = G.at(G.ts[i]); decor += `<path d="${polyRaw([p, [p[0] - a.n[0] * 4 + a.tan[0] * 2, p[1] - a.n[1] * 4 + a.tan[1] * 2], [p[0] + a.tan[0] * 4, p[1] + a.tan[1] * 4]])}" fill="#B8A8E8" opacity="0.5"/>`; }
  if (M.knobs) for (let i = 4; i < G.last * 0.85; i += 7) { const p = G.pts[i]; decor += `<circle cx="${f(p[0] - 2 + (i % 3))}" cy="${f(p[1])}" r="1.1" fill="${shade(col, 0.6)}" opacity="0.7"/>`; }
  // fuller (the decor, every masterwork and legendary blade, the estoc's ridge)
  const fuller = (S.decor.includes('fuller') || g >= 3) && !M.round && G.cut > 0.3 && S.family !== 'rapier';
  if (fuller) { const fl = G.pts.filter((_, i) => i > G.last * 0.04 && i < G.last * Math.min(0.72, G.cut)); const wmin = Math.min(...fl.map((_, i) => Math.min(G.at(G.ts[i]).wl, 8))); const w = Math.max(1.6, Math.min(3.4, wmin * 0.32)); decor += stroke(fl, shade(col, 0.55), w * 2, 0.75) + stroke(fl.map(([x, y]) => [x - w * 0.6, y]), light(col, 1.25), Math.max(0.8, w * 0.5), 0.7); }
  if (F.ridge) decor += stroke(G.pts.slice(2, -2), light(col, 1.3), 1.2, 0.6);
  // the temper line (hamon): a wavy line near the edge, the edge side frosted
  if (S.decor.includes('hamon') && G.cut > 0.3) { const hl = []; for (let t = 0.04; t <= G.cut - 0.04; t += 1.5 / G.len) { const a = G.at(t), w = a.wl * (0.45 + 0.13 * Math.sin(t * G.len / 4.5)); hl.push([a.p[0] + a.n[0] * w, a.p[1] + a.n[1] * w]); } decor += `<path d="${polyRaw(hl.concat(G.Lp.slice(2, -2).reverse()))}" fill="#FFFFFF" opacity="0.6"/>` + stroke(hl, '#FFFFFF', 1.8, 0.95); }
  // engraving / inlay
  for (const kind of ['engraved', 'inlay']) {
    if (!S.decor.includes(kind)) continue;
    const E = engravePaths(G, S.engrave, S, rnd), ink = kind === 'inlay' ? '#F2C04A' : light(col, 1.4), hi = kind === 'inlay' ? '#FFF1B8' : shade(col, 0.35), w = kind === 'inlay' ? 2.1 : 1.9;
    // the etched field: a sunk panel down the middle of the blade, the pattern bright in it (reads as a stripe at game size)
    { const ta = 0.05, tb = Math.min(G.cut, 0.86) - 0.02, sp = [], ws = []; for (let i = 0; i <= 30; i++) { const t = ta + (tb - ta) * i / 30, a = G.at(t); sp.push(a.p); ws.push(Math.min(a.wl, a.wr) * 0.74); }
      if (tb - ta > 0.1) decor += `<path d="${ribbon(sp, (u) => ws[Math.round(u * 30)] * Math.min(1, u * 8, (1 - u) * 6 + 0.15))}" fill="${shade(col, kind === 'inlay' ? 0.42 : 0.6)}" opacity="${kind === 'inlay' ? 0.85 : 0.7}"/>`; }
    for (const l of E.lines) decor += stroke(l.map(([x, y]) => [x + 0.7, y + 0.8]), hi, w, 0.55) + stroke(l, ink, w, 1);
    for (const [k, x, y, r] of E.dots) {
      if (k === 'star') decor += `<path d="${star4(x, y, r, 0.32)}" fill="${ink}"/>`;
      else if (k === 'moon') decor += `<path d="${circ(x, y, r)} ${circCCW(x + r * 0.45, y - r * 0.2, r * 0.8)}" fill="${ink}"/>`;
      else if (k === 'sun') { decor += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.55)}" fill="${ink}"/>`; for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * Math.PI; decor += stroke([[x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75], [x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * 1.15]], ink, 1.1); } }
      else if (k === 'eye') decor += `<path d="M ${f(x - r)} ${f(y)} Q ${f(x)} ${f(y - r * 0.9)} ${f(x + r)} ${f(y)} Q ${f(x)} ${f(y + r * 0.9)} ${f(x - r)} ${f(y)} Z" fill="none" stroke="${ink}" stroke-width="1.1"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.32)}" fill="${ink}"/>`;
      else decor += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${ink}"/>`;
    }
  }
  if (S.decor.includes('runed')) { const R = runeGlyphs(G, rnd), glow = S.touch !== 'none' ? FX[S.touch].b : '#8FE6FF'; for (const l of R) decor += stroke(l, shade(col, 0.4), 2.6, 0.9); for (const l of R) decor += stroke(l, glow, 1.2, 1); }
  // condition marks on the blade
  if (S.condition === 'rusted') { for (let k = 0; k < 11; k++) { const t = 0.05 + rnd() * 0.9, a = G.at(t), u = (rnd() * 2 - 1) * Math.max(a.wl, a.wr), c = [a.p[0] + a.n[0] * u, a.p[1] + a.n[1] * u], r = 2.4 + rnd() * 4.5, p = []; for (let j = 0; j < 7; j++) { const an = j / 7 * 2 * Math.PI; p.push([c[0] + Math.cos(an) * r * (0.6 + rnd() * 0.6), c[1] + Math.sin(an) * r * (0.6 + rnd() * 0.6)]); } decor += `<path d="${blob(p, 0.9)}" fill="${k % 3 ? '#9A5530' : '#C27A3E'}" opacity="${k % 3 ? 0.75 : 0.6}"/>`; } }
  if (S.condition === 'cracked' && G.cut > 0.6) { const a = G.at(0.55), w0 = a.wl, cr = []; for (let j = 0; j <= 6; j++) { const u = w0 - (w0 + a.wr * 0.7) * j / 6; const off = (j % 2 ? 2.4 : -2.4) + j * 1.3; cr.push([a.p[0] + a.n[0] * u + a.tan[0] * off, a.p[1] + a.n[1] * u + a.tan[1] * off]); } decor += stroke(cr.map(([x, y]) => [x + 0.8, y + 0.9]), light(col, 1.3), 1.4, 0.7) + stroke(cr, INK, 2.8, 0.9); }
  // the highlight down the lit half
  if (G.cut > 0.2) decor += stroke(G.pts.slice(Math.round(G.last * 0.22), Math.round(G.last * 0.86)).map(([x, y], i) => { const a = G.at(G.ts[Math.round(G.last * 0.22) + i] || 0.5); const w = Math.min(a.wl * 0.4, 3); return [x + a.n[0] * w, y + a.n[1] * w]; }), light(col, 1.35), M.shine ? 2.6 : 1.8, M.shine ? 0.8 : 0.55);
  // the blade shape itself (its contact shadow lands on nothing: it's the first part)
  m += `<use href="#${bladeSid}" fill="url(#${K.grad(col, 'fill')})"/><use href="#${bladeSid}" fill="url(#${K.grad(col, 'side')})"/><g clip-path="url(#${K.clipTo(bladeSid)})">${decor}</g>`;
  K.under.push(bladeSid); K.sil.push(bladeSid);
  if (G.lugs) m += K.shape(G.lugs.join(' '), { color: col, shadow: 2.5 });
  m += fx.over;
  // the katana's collar (habaki)
  if (F.habaki && G.cut > 0.08) { const a = G.at(0.03); m += K.shape(rr(a.p[0], B0 + 4, Math.max(a.wl, 5) * 2 + 2.4, 8, 2), { color: '#D9A441', shadow: 2 }); }
  // 3. the grip, and its wrapping
  const gl = GY - gripEnd, gw = hands === 2 ? 10 : 9.4;
  let gdec = '';
  const wrapped = S.decor.includes('wrapped') || (S.grip || F.grip) === 'cord' || g === 0;
  if (wrapped) { const wc = (S.grip || F.grip) === 'cord' ? '#E6DCC6' : g === 0 ? shade(gripCol, 0.7) : light(gripCol, 1.35); for (let y = gripEnd + 2; y < GY - 2; y += 5.2) gdec += `<path d="M ${f(-gw / 2)} ${f(y)} L ${f(gw / 2)} ${f(y + 3.4)}" stroke="${wc}" stroke-width="${(S.grip || F.grip) === 'cord' ? 2.2 : 1.8}" fill="none" opacity="0.85"/>` + ((S.grip || F.grip) === 'cord' ? `<path d="M ${f(gw / 2)} ${f(y)} L ${f(-gw / 2)} ${f(y + 3.4)}" stroke="${wc}" stroke-width="2.2" fill="none" opacity="0.85"/>` : ''); }
  else gdec += `<rect x="${f(-gw / 2)}" y="${f(gripEnd)}" width="${f(gw * 0.35)}" height="${f(gl)}" fill="#FFFFFF" opacity="0.12"/>`;
  m += K.shape(rr(0, (gripEnd + GY) / 2, gw, gl, 3.5), { color: gripCol, shadow: 2, decor: gdec });
  // 4. the pommel (and its gem), and the tassel hanging from it
  const pStyle = (S.decor.includes('gem') && g < 2 && F.pommel[g] !== 'cap') ? 'wheel' : F.pommel[g];
  const R = F.pommelR || (hands === 2 ? 7.5 : 6.6);
  const py = gripEnd - (pStyle === 'cap' ? 2 : R * 0.55);
  if (S.decor.includes('tassel')) { const ty = py - 3; const sw = [[0, ty], [-5, ty - 4], [-8, ty - 9], [-8.5, ty - 15]]; m += K.shape(ribbon(sw, (u) => 1.5 + u * u * 4.2), { color: g >= 3 ? '#C23A3A' : '#2F7F8A', shadow: 2.5 }); }
  let pdec = '';
  if (pStyle === 'wheel') pdec += `<circle cx="0" cy="${f(py)}" r="${f(R * 0.62)}" fill="none" stroke="${shade(metal, 0.65)}" stroke-width="1.6" opacity="0.7"/>`;
  if (pStyle === 'cap' && g >= 3) pdec += `<rect x="-5.5" y="${f(py)}" width="11" height="1.6" fill="${light(metal, 1.3)}" opacity="0.7"/>`;
  m += K.shape(pommelShape(pStyle, py, R), { color: pStyle === 'lump' && g === 0 ? (S.material === 'wood' ? HILTS.wood : '#8E949C') : metal, shadow: 2.5, decor: pdec });
  if (S.decor.includes('gem') || g === 4) m += K.shape(pStyle === 'cap' ? ell(0, py + 2, 3.2, 2.2) : circ(0, py, Math.min(4.2, R * 0.58)), { color: gemCol, shadow: 1.5, radial: true, decor: `<circle cx="${f(-1.2)}" cy="${f(py - 1.4 + (pStyle === 'cap' ? 2 : 0))}" r="1.2" fill="#FFFFFF" opacity="0.85"/>` });
  // 5. the guard (its shadow falls on the blade and the grip)
  const gd = guardShapes(S);
  for (const [d, kind] of gd.parts) {
    if (kind === 'accent') { m += K.shape(d, { color: gemCol, shadow: 1.5, radial: true }); continue; }
    let dd = '';
    if (g === 0 && F.guard[0] !== 'disc') dd = `<path d="M -4 ${f(GY - 5)} L 4 ${f(GY + 5)} M 4 ${f(GY - 5)} L -4 ${f(GY + 5)}" stroke="#7A6440" stroke-width="2.4" opacity="0.9"/>`;
    if (S.decor.includes('engraved') && g >= 2) dd += `<path d="M ${f(-gd.span * 0.7)} ${f(GY)} Q 0 ${f(GY - 3)} ${f(gd.span * 0.7)} ${f(GY)}" stroke="${shade(metal, 0.6)}" stroke-width="1.1" fill="none" opacity="0.7"/>`;
    if (S.condition === 'rusted') dd += `<circle cx="${f(gd.span * 0.5)}" cy="${f(GY + 1)}" r="3.4" fill="#9A5530" opacity="0.7"/><circle cx="${f(-gd.span * 0.6)}" cy="${f(GY - 1)}" r="2.4" fill="#9A5530" opacity="0.6"/>`;
    m += K.shape(d, { color: metal, shadow: 3, decor: dd, rule: /circCCW|A [\d.]+ [\d.]+ 0 1 0/.test(d) ? null : null });
  }
  if (S.decor.includes('gem') && g >= 2 && g < 4 && F.guard[0] !== 'disc') m += K.shape(circ(0, GY, 3), { color: gemCol, shadow: 1.2, radial: true });
  // 6. the fist(s), wrapped round the grip (the Paladin's fistR), then bars that run round the outside of the fist
  const fistD = (k, y) => { const s = (v) => f(v * k); return `M ${s(-4.5)} ${f(y - 13.5 * k)} L ${s(5.3)} ${f(y - 13.5 * k)} Q ${s(7.9)} ${f(y - 13.5 * k)} ${s(7.9)} ${f(y - 10.5 * k)} A ${s(3.52)} ${s(3.52)} 0 0 1 ${s(7.9)} ${f(y - 5.25 * k)} A ${s(3.52)} ${s(3.52)} 0 0 1 ${s(7.9)} ${f(y)} A ${s(3.52)} ${s(3.52)} 0 0 1 ${s(7.9)} ${f(y + 5.25 * k)} A ${s(3.52)} ${s(3.52)} 0 0 1 ${s(7.9)} ${f(y + 10.5 * k)} Q ${s(7.9)} ${f(y + 13.5 * k)} ${s(5.3)} ${f(y + 13.5 * k)} L ${s(-4.5)} ${f(y + 13.5 * k)} Q ${s(-10.5)} ${f(y + 13.5 * k)} ${s(-10.5)} ${f(y + 7.5 * k)} L ${s(-10.5)} ${f(y - 7.5 * k)} Q ${s(-10.5)} ${f(y - 13.5 * k)} ${s(-4.5)} ${f(y - 13.5 * k)} Z`; };
  const fists = o.fists || 0, kf = o.hand ? Math.sqrt(o.hand[0] * o.hand[1] / (24 * 21)) : 1;
  if (fists >= 2) m += K.shape(fistD(kf, -29), { fill: 'url(#gHand)', shadow: 3, side: false, sil: false });
  if (fists >= 1) m += K.shape(fistD(kf, 0), { fill: 'url(#gHand)', shadow: 3, side: false, sil: false });
  const bars = overFist(S, gripEnd);
  if (bars.length) m += K.shape(bars.join(' '), { color: metal, shadow: 2.5 });
  m += fx.front;
  const reach = B0 + G.len * G.cut + (S.touch !== 'none' ? 18 : 4);
  return { defs: K.defs.join('\n'), markup: m, sil: K.sil, hands, gripEnd, reach, back: gripEnd - R, spec: S };
}

// ---------------------------------------------------------------- the sword alone, on the floor (point to the left)
// One fixed frame for every sword, so sizes compare: 240 x 104 units, the hilt on the right.
export const ALONE_BOX = [-152, -52, 240, 104];
export function swordSvg(spec, o = {}) {
  const a = 90, P = swordParts(spec, { fists: 0, down: [1, 0] }); // (rotate(90): the weapon's +x is the floor's down)
  const T = `translate(${o.shiftX ?? 0} 0) rotate(${a})`;
  const silUse = P.sil.map((id) => `<use href="#${id}"/>`).join('');
  const shadow = `<g transform="translate(0 6) ${T}" fill="${INK}" opacity="0.2">${silUse}</g>`;
  const [x, y, w, h] = o.box || ALONE_BOX;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w * (o.scale || 1)}" height="${h * (o.scale || 1)}">\n<!-- SWORD (round 24, lane a24-swords; made by js/gear-swords.js): ${describeSword(spec)} -->\n<defs>\n${P.defs}\n</defs>\n${o.noShadow ? '' : shadow}\n<g id="sword" transform="${T}">\n${P.markup}\n</g>\n</svg>\n`;
}

// ---------------------------------------------------------------- the plain person holding it
const HANDS = { average: [24, 21], skinny: [20, 18], fat: [26, 23], brute: [31, 27], feminine: [21, 19], old: [22, 20], young: [20, 18] }; // js/folk.js bodyOf's hand sizes
// folkSvgText: folkSvg(spec) from js/folk.js (passed in so this module needs no DOM and no figure of its own)
// folk: the folk spec (or just its body name). A long beard hangs over the front, so a one-hand blade that would pass
// under it is drawn after #body instead (o.over forces either way).
const LONG_BEARDS = ['long', 'full', 'forked', 'braided'];
export function heldSvg(folkSvgText, folk, swordSpec, o = {}) {
  const S = normalSword(swordSpec), F = FAMILIES[S.family];
  const body = typeof folk === 'string' ? folk : (folk && folk.body) || 'average';
  const over = o.over ?? (typeof folk === 'object' && folk && LONG_BEARDS.includes(folk.beard));
  let svg = folkSvgText;
  // the right fist's place in the folk figure: its translate(x y) rotate(a), and the arm group's own transform (scaled builds)
  const armR = svg.match(/<g id="arm-r"([^>]*)>([\s\S]*?)<\/g>\n<\/g>\n<\/svg>/);
  const armL = svg.match(/<g id="arm-l"([^>]*)>[\s\S]*?(?=<g id="arm-r")/);
  if (!armR) throw new Error('folk figure without an arm-r');
  const attrs = armR[1], fr = armR[2].match(/translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)/);
  const hx0 = Math.max(+fr[1], 152), hy0 = +fr[2]; // (a fist further in than the average build's is moved out to it, so the blade clears a long beard or a belly)
  const tAttr = (attrs.match(/ transform="([^"]*)"/) || [])[1] || '';
  const hand = HANDS[body] || HANDS.average;
  const two = F.hands === 2;
  // how it is held: one hand, the fist where the folk fist is, turned in until the point (and its touch) stays in the box
  // (the Paladin's 37 degrees at least); two hands, the back fist near the right hand, the front fist ahead of it
  const probe = swordParts(S, { fists: two ? 2 : 1, hand });
  let a = F.angle, x0 = hx0, y0 = hy0;
  const fits = (a2, X, Y) => { const r = a2 * Math.PI / 180, tx = X - Math.sin(r) * probe.reach, ty = Y + Math.cos(r) * probe.reach; return ty <= 203 && tx >= -4; };
  if (two) { // the back fist (-29 on the grip) sits by the right hand; find the turn, then the front fist's place
    for (a = Math.max(F.angle, 48); a < 85; a += 1) { const r = a * Math.PI / 180; x0 = hx0 - 6 - Math.sin(r) * 29; y0 = hy0 + 8 + Math.cos(r) * 29; if (fits(a, x0, y0)) break; }
  } else { for (; a < 80; a += 1) if (fits(a, x0, y0)) break; }
  const r = a * Math.PI / 180, down = [Math.sin(r), Math.cos(r)]; // the floor's down (+y) in the weapon's frame
  const P = swordParts(S, { fists: two ? 2 : 1, hand, down });
  const pivot = two ? [x0 + Math.sin(r) * 14.5, y0 - Math.cos(r) * 14.5] : null;
  const pv = two ? `${f(pivot[0])} ${f(pivot[1])}` : (attrs.match(/data-pivot="([^"]*)"/) || [])[1];
  const note = !two && over ? `<!-- a ${F.name.toLowerCase()} in the right hand, drawn after #body so the beard doesn't hide it -->` : two ? `<!-- a ${F.name.toLowerCase()} in both hands (the Old Guard's rule): both fists on the grip in front, drawn after #body; no #arm-l; it turns about the fists' middle -->` : `<!-- a ${F.name.toLowerCase()} in the right hand (the Paladin's rule): drawn before #body, the grip passes under the shoulder, the blade comes out past the front -->`;
  const group = `<g id="arm-r" data-pivot="${pv}"${tAttr ? ` transform="${tAttr}"` : ''}>${note}<g transform="translate(${f(x0)} ${f(y0)}) rotate(${f(a)})">\n${P.markup}\n</g></g>`;
  svg = svg.replace(armR[0], '</g>\n</svg>').replace('</defs>', P.defs + '\n</defs>');
  if (two) { svg = svg.replace(armL[0], ''); svg = svg.replace('</g>\n</svg>', group + '\n</g>\n</svg>'); }
  else if (over) svg = svg.replace('<g id="arm-l"', group + '\n<g id="arm-l"');
  else svg = svg.replace('<g id="body"', group + '\n<g id="body"');
  svg = svg.replace(/<!-- FOLK \(round 19[^>]*-->/, (c) => c + `\n<!-- holding: ${describeSword(S)} (js/gear-swords.js) -->`);
  return svg;
}

// ---------------------------------------------------------------- a random sword (the caller's dice)
export function randomSword(rnd) {
  const pick = (list) => list[Math.floor(rnd() * list.length) % list.length];
  const weigh = (table) => { let t = 0; for (const k in table) t += table[k]; let r = rnd() * t; for (const k in table) { r -= table[k]; if (r <= 0) return k; } return Object.keys(table)[0]; };
  const s = { family: pick(Object.keys(FAMILIES).filter((k) => k !== 'practice')) };
  s.grade = weigh({ crude: 2, plain: 4, fine: 3, master: 1.5, legend: 0.6 });
  s.material = weigh({ iron: 3, steel: 5, bronze: 1.5, silver: 1, gold: 0.4, bone: 0.6, obsidian: 0.5, crystal: 0.4, dark: 0.8 });
  s.condition = weigh({ new: 8, chipped: 1.5, notched: 1, rusted: 1, cracked: 0.6, broken: 0.5 });
  const d = []; if (rnd() < 0.3) d.push(weigh({ engraved: 3, inlay: 1.5, runed: 1.5, hamon: s.family === 'katana' ? 4 : 0 }));
  if (rnd() < 0.2) d.push('gem'); if (rnd() < 0.15) d.push('wrapped'); if (rnd() < 0.08) d.push('tassel'); if (rnd() < 0.2) d.push('fuller');
  s.decor = d; s.engrave = pick(Object.keys(ENGRAVINGS));
  s.touch = rnd() < 0.25 ? pick(Object.keys(TOUCHES).filter((k) => k !== 'none')) : 'none';
  return normalSword(s);
}
