// Ranged weapons and their ammunition (round 24, lane a24-ranged). The designer: "Get agents to make BUNCH OF ASSETS.
// Trying as hard to stay with the stuff we have now." For the planned unit creator (docs/creator22.md, creator22b.md):
// a weapon is family + material + grade + condition + decoration + school touch. "A grade step changes a shape seen
// from above; colour never counts." A school touch is an effect on the weapon (embers, drips), never a recolour.
//
// Seen from above (front = +y, the 220 box centred at 100,100, like every hero). Lifted from today's art:
//   the Archer's flatbow, held across the front, bow fist at (100,186), the drawing fist on the string at (100,157),
//   the arrow nocked on the string (art/heroes/archer.svg; the bow skeleton's grip fix, round 23);
//   the Crossbowman's crossbow, stock along the aim, both fists on it, prod across the front (crossbowman.svg);
//   the Slinger's sling, two cords from the right fist to a pouch with a stone (slinger.svg);
//   the folk fists (js/folk.js: 24x21 on the average build) and the heroes' painting (a top-left-lit fill, a darker
//   right side, contact shadows on what is under; no outline in the file: js/parts.js adds it).
// No DOM. Nothing in the game uses this yet.
//
//   rangedSvg(spec)              the item alone, in the place it is held (a full hero-box SVG, no figure)
//   rangedOnFolk(spec, folk)     the plain person (js/folk.js) holding it: folkSvg with its two fists replaced
//   rangedParts(spec, folk)      { defs, armL, armR, front } pieces to drop into any figure
//   spec = { family, grade, material, condition, deco: [..], school, ammo: { family, head, fletch, material, school } }
//   rangedKey(spec) / parseRangedKey(key)   a spec as a short string and back: family.grade.material.condition.deco+deco.school
import { shade, light, folkSvg, normal as folkNormal } from './folk.js';

// ---------------------------------------------------------------- small geometry (the same helpers as js/folk.js)
const f = (v) => String(Math.round(v * 10) / 10);
const hx = (c) => { c = c.replace('#', ''); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255); };
const to = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0')).join('').toUpperCase();
const mixc = (a, b, t) => { const p = hx(a), q = hx(b); return to(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
const circ = (cx, cy, r) => `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)} Z`;
const ell = (cx, cy, rx, ry) => `M ${f(cx - rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)} Z`;
function rr(cx, cy, w, h, r) {
  const x = cx - w / 2, y = cy - h / 2; r = Math.min(r, w / 2, h / 2);
  return `M ${f(x + r)} ${f(y)} H ${f(x + w - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)} V ${f(y + h - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)} H ${f(x + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)} V ${f(y + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)} Z`;
}
const area = (pts) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a; };
const cw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts); // clockwise on screen, so several shapes in one path are a union
const poly = (pts) => 'M ' + cw(pts).map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
function blob(pts, t = 1) { // a closed smooth curve through the points
  pts = cw(pts); const n = pts.length; let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
function ribbon(spine, wAt, t = 0.85) { // a strip along a spine, half-width wAt(u), round-ish ends
  const n = spine.length, L = [], R = [];
  spine.forEach(([x, y], i) => {
    const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, n - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = wAt(i / (n - 1)); L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]);
  });
  return blob(L.concat(R.reverse()), t);
}
const strip = (pts, w) => ribbon(pts, () => w);
const lerp = (a, b, t) => a + (b - a) * t;
const lerpP = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
const qcurve = (p0, p1, p2, n = 9) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]]; });
const line = (pts) => 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ');
const stroke = (d, col, w, o = {}) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
const rot = (p, c, a) => { const r = a * Math.PI / 180, s = Math.sin(r), k = Math.cos(r), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; };
const frame = (x, y, a = 0) => `translate(${f(x)} ${f(y)}) rotate(${f(a)})`;
const INK = '#2B2230';

// ---------------------------------------------------------------- the painter (js/folk.js's Sprite, for pieces)
// Every shape: a top-left-lit fill, a darker right side, and a contact shadow that falls only on the shapes of this
// item drawn before it (so it never widens the outline). Ids carry a prefix, so pieces can sit in any figure.
class Pen {
  constructor(pre = 'rg') { this.pre = pre; this.defs = []; this.cache = new Map(); this.n = 0; this.under = []; }
  id(k = 's') { return `${this.pre}${k}${++this.n}`; }
  grad(c, kind) {
    const key = c + kind; if (this.cache.has(key)) return this.cache.get(key);
    const i = `${this.pre}g${this.cache.size + 1}`;
    if (kind === 'fill') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.1)}"/><stop offset="1" stop-color="${shade(c, 0.86)}"/></linearGradient>`);
    else if (kind === 'side') { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" x1="0.45" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.42"/></linearGradient>`); }
    else if (kind === 'glow') this.defs.push(`<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="0.75"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);
    this.cache.set(key, i); return i;
  }
  // o: color | fill; T; shadow (how far down the contact shadow falls, 0 none); side; decor (clipped inside); catch
  shape(d, o = {}) {
    const { color = null, fill = null, T = '', shadow = 3, sop = 0.3, side = true, decor = '', rule = null, op = null } = o;
    const sid = this.id(), tr = T ? ` transform="${T}"` : '', fr = rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : '', ow = op != null ? ` opacity="${op}"` : '';
    this.defs.push(`<path id="${sid}" d="${d}"${fr}/>`);
    let s = '';
    if (shadow && this.under.length) {
      const cid = this.id('u');
      this.defs.push(`<clipPath id="${cid}">${this.under.map(([id, t]) => `<use href="#${id}"${t ? ` transform="${t}"` : ''}/>`).join('')}</clipPath>`);
      s += `<g clip-path="url(#${cid})"><use href="#${sid}" transform="translate(0 ${shadow}) ${T}" fill="${INK}" opacity="${sop}"/></g>`;
    }
    s += `<use href="#${sid}"${tr} fill="${fill || `url(#${this.grad(color, 'fill')})`}"${ow}/>`;
    if (side && color) s += `<use href="#${sid}"${tr} fill="url(#${this.grad(color, 'side')})"${ow}/>`;
    if (decor) { const cid = this.id('c'); this.defs.push(`<clipPath id="${cid}"><use href="#${sid}"${tr}/></clipPath>`); s += `<g clip-path="url(#${cid})">${T ? `<g transform="${T}">${decor}</g>` : decor}</g>`; }
    if (o.catch !== false) this.under.push([sid, T]);
    return s;
  }
}

// ---------------------------------------------------------------- materials (a material may change a colour; it is
// its own axis, never a grade) and the trims every family shares
export const MATERIALS = {
  stick: { name: 'Green stick', c: '#8E6B45', bark: true },
  ash: { name: 'Ash', c: '#D6A66C' },
  elm: { name: 'Elm', c: '#B57944' }, // the Archer's own wood
  yew: { name: 'Yew', c: '#C0703F', back: '#EED7A8' }, // heartwood belly, a pale sapwood back: two tones on the limb
  hickory: { name: 'Hickory', c: '#7E5434' },
  blackwood: { name: 'Blackwood', c: '#4B3B45' },
  bamboo: { name: 'Bamboo', c: '#CDBB6A', nodes: true },
  bone: { name: 'Bone', c: '#E6DCC2', knobs: true },
  horn: { name: 'Horn', c: '#6E5A4E', back: '#C9A877' },
  bronze: { name: 'Bronze', c: '#C98A45', metal: true },
  iron: { name: 'Iron', c: '#8E949E', metal: true },
  steel: { name: 'Steel', c: '#C9CFD8', metal: true },
  stone: { name: 'Stone', c: '#A39C94' },
  flint: { name: 'Flint', c: '#6F6874' },
  lead: { name: 'Lead', c: '#8F95A6', metal: true },
  clay: { name: 'Clay', c: '#C47B52' },
};
const LEATHER = '#8A552C', RAG = '#C6AD82', TWINE = '#C9B48A', CORD = '#8A6040', HORNCAP = '#EFE3C6', GILT = '#F2B53A', STRING = '#FFF8E8';

export const GRADES = ['crude', 'plain', 'good', 'fine', 'master'];
export const GRADE_NAMES = { crude: 'Crude', plain: 'Plain', good: 'Good', fine: 'Fine', master: 'Masterwork' };
export const CONDITIONS = { sound: 'Sound', cracked: 'Cracked limb', frayed: 'Frayed string', splinted: 'Splinted', warped: 'Warped', snapped: 'Snapped' };
export const DECOS = { wrap: 'Cloth wraps', carved: 'Carvings', feathers: 'Feathers', beads: 'Beads', gilt: 'Gilt caps', fur: 'Fur grip', ribbons: 'Ribbons' };
export const SCHOOLS = {
  fire: 'Fire', frost: 'Frost', water: 'Water', storm: 'Storm', earth: 'Earth', wind: 'Wind', nature: 'Plants',
  radiant: 'Radiant', dark: 'Dark', occult: 'Occult', spirit: 'Spirit', illusion: 'Illusion', mind: 'Mind', alchemy: 'Poison',
};

// ---------------------------------------------------------------- the families
// pose: how it is held. grades: the steps this family has (a family need not have all five).
export const FAMILIES = {
  // bows, held across the front like the Archer's
  crudebow: { name: 'Crude bow', kind: 'bow', pose: 'bow', grades: ['crude'], mat: 'stick', bow: { hs: 60, tip: 150, grip: 186, p: 1.5, wT: 3.4, wG: 5.4 } },
  selfbow: { name: 'Self bow', kind: 'bow', pose: 'bow', grades: ['crude', 'plain', 'good', 'fine', 'master'], mat: 'elm', crudeMat: 'stick', bow: { hs: 72, tip: 146, grip: 186, p: 1.7, wT: 3.4, wG: 5.8, flat: true } },
  shortbow: { name: 'Short bow', kind: 'bow', pose: 'bow', grades: ['crude', 'plain', 'good', 'fine', 'master'], mat: 'ash', crudeMat: 'stick', bow: { hs: 52, tip: 150, grip: 188, p: 1.35, wT: 3.4, wG: 6.2 } },
  longbow: { name: 'Longbow', kind: 'bow', pose: 'bow', grades: ['plain', 'good', 'fine', 'master'], mat: 'yew', bow: { hs: 98, tip: 162, grip: 188, p: 2.1, wT: 2.4, wG: 5.2 } },
  recurve: { name: 'Recurve bow', kind: 'bow', pose: 'bow', grades: ['good', 'fine', 'master'], mat: 'ash', bow: { hs: 70, tip: 148, grip: 186, p: 1.6, wT: 3.0, wG: 6.0, rec: 1 } },
  composite: { name: 'Horn bow', kind: 'bow', pose: 'bow', grades: ['good', 'fine', 'master'], mat: 'horn', bow: { hs: 68, tip: 150, grip: 180, p: 1.5, wT: 3.0, wG: 6.0, cupid: 1 } },
  greatbow: { name: 'Great bow', kind: 'bow', pose: 'bow', grades: ['fine', 'master'], mat: 'yew', bow: { hs: 106, tip: 150, grip: 192, p: 1.8, wT: 3.6, wG: 8.4, rec: 0.7 } },
  // crossbows, stock along the aim
  handxbow: { name: 'Hand crossbow', kind: 'xbow', pose: 'xbow1', grades: ['plain', 'fine', 'master'], mat: 'hickory', xb: { x: 140, butt: 150, front: 196, sw: 5.5, py: 186, hs: 26, pw: 2.8, nut: 176 } },
  lightxbow: { name: 'Light crossbow', kind: 'xbow', pose: 'xbow2', grades: ['crude', 'plain', 'good', 'fine'], mat: 'ash', xb: { x: 112, butt: 112, front: 198, sw: 6, py: 190, hs: 40, pw: 3.6, nut: 182 } },
  heavyxbow: { name: 'Heavy crossbow', kind: 'xbow', pose: 'xbow2', grades: ['good', 'fine', 'master'], mat: 'elm', prod: 'steel', xb: { x: 114, butt: 110, front: 198, sw: 8, py: 188, hs: 50, pw: 4.6, nut: 182 } },
  arbalest: { name: 'Arbalest', kind: 'xbow', pose: 'xbow2', grades: ['fine', 'master'], mat: 'hickory', prod: 'steel', xb: { x: 114, butt: 110, front: 198, sw: 9, py: 188, hs: 62, pw: 6.4, nut: 182, windlass: true } },
  repeater: { name: 'Repeating crossbow', kind: 'xbow', pose: 'xbow2', grades: ['plain', 'fine'], mat: 'bamboo', xb: { x: 112, butt: 112, front: 198, sw: 7, py: 192, hs: 38, pw: 3.6, nut: 186, magazine: true } },
  // slings and stones
  rock: { name: 'Rock', kind: 'throw', pose: 'fist', grades: ['crude', 'plain', 'good'], mat: 'stone' }, // the designer's base weapon, lobbed
  slingshot: { name: 'Slingshot', kind: 'slingshot', pose: 'slingshot', grades: ['crude', 'plain', 'good', 'fine', 'master'], mat: 'ash', crudeMat: 'stick' }, // the designer's base weapon
  sling: { name: 'Sling', kind: 'sling', pose: 'sling', grades: ['crude', 'plain', 'fine'], mat: 'stone' }, // fine: braided cords, diamond pouch, tassel
  staffsling: { name: 'Staff sling', kind: 'sling', pose: 'staffsling', grades: ['plain', 'fine'], mat: 'ash' },
  // thrown
  stars: { name: 'Throwing stars', kind: 'throw', pose: 'fist', grades: ['crude', 'plain', 'good', 'fine'], mat: 'iron' },
  bolas: { name: 'Bolas', kind: 'throw', pose: 'fist', grades: ['crude', 'plain', 'good', 'fine'], mat: 'stone' },
  boomerang: { name: 'Boomerang', kind: 'throw', pose: 'fist', grades: ['crude', 'plain', 'good', 'fine', 'master'], mat: 'ash', crudeMat: 'stick' },
  chakram: { name: 'Chakram', kind: 'throw', pose: 'fist', grades: ['plain', 'good', 'fine'], mat: 'steel' },
  blowpipe: { name: 'Blowpipe', kind: 'pipe', pose: 'pipe', grades: ['crude', 'plain', 'good', 'fine'], mat: 'bamboo' },
};
// ammunition: its own small items
export const ARROWS = {
  crude: { name: 'Crude arrow', note: 'a knapped flint on a stick' }, field: { name: 'Field point', note: 'a small cone' },
  broadhead: { name: 'Broadhead', note: 'wide flat blade' }, bodkin: { name: 'Bodkin', note: 'a long thin spike' },
  barbed: { name: 'Barbed', note: 'long barbs back' }, swallow: { name: 'Swallowtail', note: 'a forked crescent' },
  blunt: { name: 'Bird blunt', note: 'a round knob' }, whistle: { name: 'Whistler', note: 'a bulb with holes' },
  fire: { name: 'Fire arrow', note: 'a rag wad, alight' }, frost: { name: 'Frost arrow', note: 'an ice crystal head' },
  rope: { name: 'Rope arrow', note: 'a grapnel hook and line' },
};
export const BOLTS = {
  quarrel: { name: 'Quarrel', note: 'square bodkin' }, broad: { name: 'Broad bolt', note: 'wide head' }, barbed: { name: 'Barbed bolt', note: 'barbs back' },
  blunt: { name: 'Blunt bolt', note: 'a fat knob' }, fire: { name: 'Fire bolt', note: 'a burning wad' },
};
export const SHOT = {
  pebble: { name: 'River pebble' }, flint: { name: 'Flint chip' }, cobble: { name: 'Cobble' }, lead: { name: 'Lead bullet' },
  clay: { name: 'Clay ball' }, spiked: { name: 'Spiked shot' }, firepot: { name: 'Fire pot' },
};
export const FLETCH = { plain: 'Shield cut', long: 'Long flight', round: 'Round cut', barred: 'Barred hawk', crude: 'Torn feather' };

export function normal(spec = {}) {
  const s = { family: 'selfbow', condition: 'sound', deco: [], school: null, ...spec };
  if (!FAMILIES[s.family]) s.family = 'selfbow';
  const F = FAMILIES[s.family];
  if (!GRADES.includes(s.grade)) s.grade = F.grades.includes('plain') ? 'plain' : F.grades[0];
  if (!MATERIALS[s.material]) s.material = (s.grade === 'crude' && F.crudeMat) || F.mat;
  if (!CONDITIONS[s.condition]) s.condition = 'sound';
  s.deco = (Array.isArray(s.deco) ? s.deco : []).filter((d) => DECOS[d]);
  if (s.school && !SCHOOLS[s.school]) s.school = null;
  return s;
}
export const rangedKey = (spec) => { const s = normal(spec); return [s.family, s.grade, s.material, s.condition, s.deco.join('+'), s.school || '', s.ammo ? ammoKey(s.ammo) : ''].join('.'); };
export function parseRangedKey(key) { const p = String(key).split('.'); return normal({ family: p[0], grade: p[1], material: p[2], condition: p[3], deco: (p[4] || '').split('+').filter(Boolean), school: p[5] || null, ammo: p[6] ? parseAmmoKey(p[6]) : undefined }); }
const ammoKey = (a) => [a.family, a.head, a.fletch || '', a.material || '', a.school || ''].join('~');
const parseAmmoKey = (k) => { const p = k.split('~'); return { family: p[0], head: p[1], fletch: p[2] || undefined, material: p[3] || undefined, school: p[4] || undefined }; };
const gi = (s) => GRADES.indexOf(s.grade);

// ---------------------------------------------------------------- the fist (the folk fist, any build)
// [w, h] per build and where each build's fists sit at rest (copied from js/folk.js bodyOf: B.hand, B.hl, B.hr, B.pl, B.pr, B.scale)
const BUILDS = {
  average: { hand: [24, 21], hl: [49, 148, 6], hr: [151, 143, -6], pl: [46, 108], pr: [154, 108] },
  skinny: { hand: [20, 18], hl: [51, 141, 8], hr: [149, 137, -8], pl: [48, 104], pr: [152, 104] },
  fat: { hand: [26, 23], hl: [26, 148, 14], hr: [174, 146, -14], pl: [34, 112], pr: [166, 112] },
  brute: { hand: [31, 27], hl: [27, 161, 10], hr: [173, 157, -10], pl: [34, 110], pr: [166, 110] },
  feminine: { hand: [21, 19], hl: [41, 138, 14], hr: [159, 135, -14], pl: [46, 106], pr: [154, 106] },
  old: { hand: [22, 20], hl: [58, 140, 16], hr: [142, 136, -16], pl: [48, 98], pr: [152, 98], scale: 0.96 },
  young: { hand: [20, 18], hl: [56, 144, 8], hr: [144, 141, -8], pl: [52, 108], pr: [148, 108], scale: 0.86 },
};
const fist = (P, B, x, y, a = 0) => { const [w, h] = B.hand; return P.shape(rr(0, 0, a === 90 || a === -90 ? h : w, a === 90 || a === -90 ? w : h, 8), { fill: 'url(#gHand)', T: frame(x, y, a === 90 || a === -90 ? 0 : a), shadow: 3, side: false }); };

// ---------------------------------------------------------------- school touches: effects that sit on the weapon
// anchors: { pts: points along the weapon, tips: its ends, head: the business end (arrow head, stone), dir: 1 }
const FX = {
  fire(P, A) {
    let s = '';
    const flame = (x, y, k = 1) => P.shape(blob([[x, y - 13 * k], [x + 3.5 * k, y - 6 * k], [x + 6.5 * k, y + 1 * k], [x + 4 * k, y + 6 * k], [x, y + 7.2 * k], [x - 4 * k, y + 6 * k], [x - 6.5 * k, y + 1 * k], [x - 3.5 * k, y - 6 * k]], 0.9), { color: '#F08A2C', shadow: 0, catch: false, side: false, decor: `<path d="${blob([[x, y - 5 * k], [x + 3 * k, y + 1 * k], [x + 2.4 * k, y + 5 * k], [x, y + 6 * k], [x - 2.4 * k, y + 5 * k], [x - 3 * k, y + 1 * k]])}" fill="#FFE27A"/>` });
    for (const t of A.tips) s += flame(t[0], t[1] - 3, 1);
    if (A.head) s += flame(A.head[0], A.head[1] - 4, 1.35);
    A.pts.filter((_, i) => i % 2 === 1).forEach(([x, y], i) => { s += `<circle cx="${f(x + (i % 2 ? 4 : -3))}" cy="${f(y - 9)}" r="2.2" fill="#FFB347"/>`; });
    return s;
  },
  frost(P, A) {
    let s = '';
    const shard = (x, y, a, k = 1) => P.shape(poly([[0, -11 * k], [3.2 * k, -2 * k], [0, 4 * k], [-3.2 * k, -2 * k]].map((p) => rot([p[0] + x, p[1] + y], [x, y], a))), { color: '#BFE6F7', shadow: 0, catch: false, decor: `<path d="${line([[x, y - 9 * k], [x, y + 2 * k]].map((p) => rot(p, [x, y], a)))}" stroke="#FFFFFF" stroke-width="1.4" opacity="0.8"/>` });
    A.pts.forEach(([x, y], i) => { s += shard(x, y, i % 2 ? -28 : 24, 0.8 + (i % 3) * 0.12); });
    for (const t of A.tips) s += shard(t[0], t[1], 0, 1.1) + shard(t[0], t[1], 60, 0.8) + shard(t[0], t[1], -60, 0.8);
    if (A.head) { const [x, y] = A.head; s += shard(x, y + 2, 180, 1.3) + shard(x, y, 120, 0.9) + shard(x, y, -120, 0.9); }
    return s;
  },
  water(P, A) {
    let s = '';
    const drop = (x, y, k = 1) => P.shape(blob([[x, y - 6 * k], [x + 3.6 * k, y + 1.5 * k], [x + 2.4 * k, y + 5 * k], [x, y + 6 * k], [x - 2.4 * k, y + 5 * k], [x - 3.6 * k, y + 1.5 * k]], 0.9), { color: '#5FB3E3', shadow: 0, catch: false, decor: `<circle cx="${f(x - 1.2 * k)}" cy="${f(y + 1.5 * k)}" r="${f(1.2 * k)}" fill="#E8F7FF"/>` });
    A.pts.forEach(([x, y], i) => { if (i % 2 === 0) s += drop(x + (i % 4 ? 2 : -2), y + 8 + (i % 3) * 2, 0.9); });
    for (const t of A.tips) s += drop(t[0], t[1] + 9, 1.1);
    if (A.head) s += drop(A.head[0] - 6, A.head[1] + 2, 1.2) + drop(A.head[0] + 6, A.head[1] + 6, 0.9);
    // a wet sheen along the weapon
    s += A.pts.length > 2 ? `<path d="${line(A.pts.map(([x, y]) => [x - 0.5, y - 1.2]))}" fill="none" stroke="#E8F7FF" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>` : '';
    return s;
  },
  storm(P, A) {
    let s = '';
    const bolt = (x, y, a, k = 1) => P.shape(poly([[-1, -12], [5, -12], [1.5, -3], [6, -3], [-3, 12], [-0.5, 1], [-5, 1]].map(([px, py]) => rot([x + px * k, y + py * k], [x, y], a))), { color: '#F7DA45', shadow: 0, catch: false, side: false });
    for (const [i, t] of A.tips.entries()) s += bolt(t[0] + (i ? 6 : -6), t[1] - 4, i ? 25 : -25, 0.9);
    if (A.head) s += bolt(A.head[0] + 9, A.head[1] - 2, 15, 1.05);
    A.pts.filter((_, i) => i % 3 === 1).forEach(([x, y]) => { s += `<path d="M ${f(x - 5)} ${f(y - 6)} L ${f(x - 1)} ${f(y - 10)} L ${f(x + 1)} ${f(y - 5)} L ${f(x + 5)} ${f(y - 9)}" fill="none" stroke="#FFF3A6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`; });
    return s;
  },
  earth(P, A) {
    let s = '';
    const pebble = (x, y, r, k) => P.shape(blob([[x - r, y], [x - r * 0.4, y - r * 0.9], [x + r * 0.7, y - r * 0.7], [x + r, y + r * 0.2], [x + r * 0.3, y + r * 0.9], [x - r * 0.7, y + r * 0.7]].map((p, i) => [p[0] + ((i * 7 + k) % 3 - 1) * 0.6, p[1]]), 0.8), { color: '#9C8B74', shadow: 0, catch: false });
    A.pts.forEach(([x, y], i) => { if (i % 2 === 0) s += pebble(x + (i % 4 ? 3 : -3), y + (i % 3 ? -2 : 2), 3.4 + (i % 3) * 0.7, i); });
    for (const t of A.tips) s += pebble(t[0], t[1] + 2, 5.2, 2) + P.shape(blob([[t[0] - 7, t[1] + 1], [t[0] - 3, t[1] - 4], [t[0] + 2, t[1] - 2], [t[0] - 2, t[1] + 3]]), { color: '#6F9A4A', shadow: 0, catch: false });
    if (A.head) s += pebble(A.head[0] - 6, A.head[1] - 2, 4, 1) + pebble(A.head[0] + 6, A.head[1] + 1, 3.6, 2);
    return s;
  },
  wind(P, A) {
    let s = '';
    const curl = (x, y, sgn = 1, k = 1) => P.shape(ribbon(qcurve([x - 14 * k * sgn, y + 2 * k], [x, y - 10 * k], [x + 9 * k * sgn, y - 1 * k], 9).concat(qcurve([x + 9 * k * sgn, y - 1 * k], [x + 6 * k * sgn, y + 6 * k], [x + 1 * k * sgn, y + 2 * k], 5).slice(1)), (u) => 0.6 + 1.6 * Math.sin(Math.PI * Math.min(u * 1.3, 1))), { color: '#D7EEF0', shadow: 0, catch: false, side: false });
    for (const [i, t] of A.tips.entries()) s += curl(t[0] + (i ? 4 : -4), t[1] - 8, i ? 1 : -1, 1.1);
    if (A.head) s += curl(A.head[0] - 2, A.head[1] - 6, 1, 1.2);
    A.pts.filter((_, i) => i % 3 === 0).forEach(([x, y], i) => { s += curl(x, y - 10, i % 2 ? 1 : -1, 0.7); });
    return s;
  },
  nature(P, A) {
    let s = '';
    const leaf = (x, y, a, k = 1) => P.shape(blob([[0, 0], [3.6, -4.5], [2.6, -10.5], [0, -13], [-2.6, -10.5], [-3.6, -4.5]].map(([px, py]) => rot([x + px * k, y + py * k], [x, y], a)), 0.9), { color: '#6FAE4E', shadow: 0, catch: false, decor: `<path d="${line([[x, y], [x, y - 10 * k]].map((p) => rot(p, [x, y], a)))}" stroke="#3F7A35" stroke-width="1.2"/>` });
    // a vine running along the weapon, leaves off it
    if (A.pts.length > 2) s += P.shape(ribbon(A.pts.map(([x, y], i) => [x + Math.sin(i * 1.7) * 2.4, y + Math.cos(i * 1.7) * 2.4]), () => 1.3), { color: '#4F8A3C', shadow: 0, catch: false, side: false });
    A.pts.forEach(([x, y], i) => { if (i % 2 === 1) s += leaf(x, y, i % 4 === 1 ? -40 : 40, 0.9); });
    for (const t of A.tips) s += leaf(t[0], t[1], -20, 1.1) + leaf(t[0], t[1], 30, 0.9);
    if (A.head) s += leaf(A.head[0], A.head[1] - 6, -50, 1.1) + leaf(A.head[0], A.head[1] - 6, 50, 1.1);
    return s;
  },
  radiant(P, A) {
    let s = '';
    const glint = (x, y, k = 1) => P.shape(`M ${f(x)} ${f(y - 8 * k)} Q ${f(x + 1.4 * k)} ${f(y - 1.4 * k)} ${f(x + 8 * k)} ${f(y)} Q ${f(x + 1.4 * k)} ${f(y + 1.4 * k)} ${f(x)} ${f(y + 8 * k)} Q ${f(x - 1.4 * k)} ${f(y + 1.4 * k)} ${f(x - 8 * k)} ${f(y)} Q ${f(x - 1.4 * k)} ${f(y - 1.4 * k)} ${f(x)} ${f(y - 8 * k)} Z`, { color: '#FFF1B0', shadow: 0, catch: false, side: false });
    const halo = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${P.grad('#FFE680', 'glow')})"/>`;
    for (const t of A.tips) s += halo(t[0], t[1], 13) + glint(t[0], t[1] - 2, 1);
    if (A.head) s += halo(A.head[0], A.head[1], 16) + glint(A.head[0], A.head[1], 1.3);
    A.pts.filter((_, i) => i % 3 === 1).forEach(([x, y]) => { s += glint(x + 3, y - 7, 0.55); });
    return s;
  },
  dark(P, A) { // necromancy: green soul fire
    let s = '';
    const wisp = (x, y, k = 1) => P.shape(blob([[x, y - 14 * k], [x + 2.5 * k, y - 7 * k], [x + 5.5 * k, y], [x + 3 * k, y + 5 * k], [x - 1 * k, y + 5.5 * k], [x - 5 * k, y + 2 * k], [x - 4 * k, y - 4 * k], [x - 1.5 * k, y - 8 * k]], 0.9), { color: '#7BE08A', shadow: 0, catch: false, side: false, decor: `<circle cx="${f(x - 0.5 * k)}" cy="${f(y + 1 * k)}" r="${f(2.6 * k)}" fill="#E4FFD9"/>` });
    for (const t of A.tips) s += wisp(t[0], t[1] - 2, 1);
    if (A.head) s += wisp(A.head[0], A.head[1] - 3, 1.3);
    A.pts.filter((_, i) => i % 3 === 1).forEach(([x, y]) => { s += wisp(x, y - 4, 0.55); });
    return s;
  },
  occult(P, A) { // red-violet flame and a sigil
    let s = '';
    const flame = (x, y, k = 1) => P.shape(blob([[x - 1, y - 13 * k], [x + 3 * k, y - 7 * k], [x + 6 * k, y + 1 * k], [x + 3.5 * k, y + 6 * k], [x, y + 7 * k], [x - 4 * k, y + 6 * k], [x - 6 * k, y], [x - 2 * k, y - 4 * k]], 0.9), { color: '#C2407A', shadow: 0, catch: false, side: false, decor: `<path d="${blob([[x, y - 3 * k], [x + 2.6 * k, y + 2 * k], [x, y + 5.5 * k], [x - 2.6 * k, y + 2 * k]])}" fill="#FF9AC0"/>` });
    for (const t of A.tips) s += flame(t[0], t[1] - 3, 1);
    if (A.head) s += flame(A.head[0], A.head[1] - 4, 1.3);
    const sg = A.sigil || A.pts[Math.floor(A.pts.length / 2)];
    if (sg) { const [x, y] = sg, r = 7.5, pts = [0, 1, 2, 3, 4].map((i) => [x + r * Math.sin(i * 4 * Math.PI / 5), y - r * Math.cos(i * 4 * Math.PI / 5)]); s += `<path d="${line(pts.concat([pts[0]]))}" fill="none" stroke="#FF6FA8" stroke-width="1.4" stroke-linejoin="round" opacity="0.95"/>`; }
    return s;
  },
  spirit(P, A) { // teal wisps and a hanging feather
    let s = '';
    const wisp = (x, y, sgn, k = 1) => P.shape(ribbon(qcurve([x, y], [x + 10 * k * sgn, y - 6 * k], [x + 4 * k * sgn, y - 16 * k], 9), (u) => 3.2 * (1 - u) * k + 0.4), { color: '#6ED7C8', shadow: 0, catch: false, side: false, op: 0.92 });
    for (const [i, t] of A.tips.entries()) s += wisp(t[0], t[1], i ? 1 : -1, 1);
    if (A.head) s += wisp(A.head[0], A.head[1], 1, 1.2) + wisp(A.head[0], A.head[1], -1, 0.9);
    A.pts.filter((_, i) => i % 3 === 0).forEach(([x, y], i) => { s += `<circle cx="${f(x + (i % 2 ? 5 : -5))}" cy="${f(y - 8)}" r="2.2" fill="#B6F5EA"/>`; });
    return s;
  },
  illusion(P, A, ghost) { // a doubled, shimmering copy of the weapon, offset
    let s = ghost ? `<g transform="translate(-6 -7)" opacity="0.4">${ghost}</g>` : '';
    const spark = (x, y) => `<path d="M ${f(x)} ${f(y - 5)} L ${f(x + 1.2)} ${f(y - 1.2)} L ${f(x + 5)} ${f(y)} L ${f(x + 1.2)} ${f(y + 1.2)} L ${f(x)} ${f(y + 5)} L ${f(x - 1.2)} ${f(y + 1.2)} L ${f(x - 5)} ${f(y)} L ${f(x - 1.2)} ${f(y - 1.2)} Z" fill="#E9C8FF"/>`;
    for (const t of A.tips) s += spark(t[0] - 6, t[1] - 8);
    if (A.head) s += spark(A.head[0] + 7, A.head[1] - 3);
    return s;
  },
  mind(P, A) { // small stones floating round it
    let s = '';
    const rock = (x, y, r) => P.shape(blob([[x - r, y], [x - r * 0.3, y - r], [x + r * 0.8, y - r * 0.6], [x + r, y + r * 0.3], [x, y + r], [x - r * 0.8, y + r * 0.6]], 0.8), { color: '#B7A9D6', shadow: 0, catch: false });
    const ring = (x, y, rx) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(rx * 0.42)}" fill="none" stroke="#CFC3F0" stroke-width="1.4" opacity="0.8"/>`;
    for (const [i, t] of A.tips.entries()) s += ring(t[0], t[1] - 2, 11) + rock(t[0] + (i ? 10 : -10), t[1] - 7, 3.4);
    if (A.head) s += ring(A.head[0], A.head[1], 13) + rock(A.head[0] + 12, A.head[1] - 4, 3.8) + rock(A.head[0] - 11, A.head[1] + 3, 3);
    return s;
  },
  alchemy(P, A) { // poison: green drips and bubbles
    let s = '';
    const drip = (x, y, len, k = 1) => P.shape(`M ${f(x - 2.2 * k)} ${f(y)} L ${f(x - 2 * k)} ${f(y + len - 3 * k)} C ${f(x - 4.6 * k)} ${f(y + len)} ${f(x - 3 * k)} ${f(y + len + 4.2 * k)} ${f(x)} ${f(y + len + 4.2 * k)} C ${f(x + 3 * k)} ${f(y + len + 4.2 * k)} ${f(x + 4.6 * k)} ${f(y + len)} ${f(x + 2 * k)} ${f(y + len - 3 * k)} L ${f(x + 2.2 * k)} ${f(y)} Z`, { color: '#8BD448', shadow: 0, catch: false });
    const bub = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="none" stroke="#B8EE7A" stroke-width="1.5"/>`;
    for (const t of A.tips) s += drip(t[0], t[1], 8, 1) + bub(t[0] + 6, t[1] - 7, 2.6);
    if (A.head) s += drip(A.head[0] - 3, A.head[1] - 2, 9, 1.1) + drip(A.head[0] + 4, A.head[1] - 3, 5, 0.9) + bub(A.head[0] + 8, A.head[1] - 8, 3) + bub(A.head[0] - 8, A.head[1] - 12, 2.2);
    A.pts.filter((_, i) => i % 3 === 1).forEach(([x, y]) => { s += drip(x, y + 1, 5, 0.75); });
    return s;
  },
};

// ---------------------------------------------------------------- decorations shared by the families
function decoAt(P, s, A, mat) {
  let o = '';
  const has = (d) => s.deco.includes(d);
  const at = A.hang || A.tips; // where things hang from
  if (has('feathers')) for (const [i, t] of at.slice(0, 2).entries()) {
    const sgn = i ? 1 : -1, cord = [[t[0], t[1]], [t[0] + 4 * sgn, t[1] - 8]], end = cord[1];
    o += stroke(line(cord), CORD, 1.6);
    for (const [j, a] of [[0, -18], [1, 14]]) { const c = j ? '#FFF3DC' : '#C2533E', base = [end[0] + j * 2 * sgn, end[1]];
      o += P.shape(blob([[0, 0], [3.2, -4], [3.4, -11], [0, -17], [-3.4, -11], [-3.2, -4]].map(([px, py]) => rot([base[0] + px, base[1] + py], base, a * sgn + 180 + 20 * sgn))), { color: c, shadow: 2, catch: false, decor: `<path d="${line([[0, -1], [0, -15]].map(([px, py]) => rot([base[0] + px, base[1] + py], base, a * sgn + 180 + 20 * sgn)))}" stroke="${shade(c, 0.6)}" stroke-width="1.1"/>` }); }
  }
  if (has('beads')) for (const t of at.slice(0, 1)) {
    const pts = qcurve([t[0], t[1]], [t[0] - 10, t[1] + 4], [t[0] - 12, t[1] + 16], 5).slice(1);
    o += stroke(line([t].concat(pts)), CORD, 1.4);
    pts.forEach(([x, y], k) => { o += P.shape(circ(x, y, k === 3 ? 4 : 3), { color: ['#C4473D', '#3FA7A0', '#F2B53A', '#E9E2D0'][k], shadow: 1.5, catch: false }); });
  }
  if (has('ribbons') && A.grip) { const [x, y] = A.grip;
    for (const sgn of [-1, 1]) o += P.shape(ribbon(qcurve([x + 3 * sgn, y + 4], [x + 10 * sgn, y + 16], [x + 6 * sgn, y + 24], 9), (u) => 2.6 - 0.6 * u), { color: sgn < 0 ? '#C4473D' : '#E8D9B0', shadow: 2, catch: false }); }
  return o;
}

// a scroll in a tip's own frame (x out along the limb), curling toward the string; side k mirrors it
const curl = (k) => { const pts = [[6, 0]]; for (let i = 0; i <= 10; i++) { const t = Math.PI / 2 - i * (Math.PI * 1.35) / 10, r = 6 - i * 0.28; pts.push([13 + Math.cos(t) * r, (-6 + Math.sin(t) * r) * -1]); } return pts.map(([x, y]) => [x, k ? -y : y]); };
// ---------------------------------------------------------------- bows
function bowSpine(F, s) {
  const b = F.bow, N = 41, crude = s.grade === 'crude', pts = [];
  const hs = b.hs * (s.condition === 'snapped' ? 1 : 1);
  for (let i = 0; i < N; i++) {
    const t = -1 + 2 * i / (N - 1), a = Math.abs(t), sg = Math.sign(t) || 1;
    let x = 100 + hs * t, y = b.grip - (b.grip - b.tip) * Math.pow(a, b.p);
    if (b.rec) { const u = Math.max(0, (a - 0.74) / 0.26); y += b.rec * 17 * u * u; x -= sg * b.rec * 6 * u * u; }
    if (b.cupid) { // the grip set back, the limbs swelling forward, then sweeping back, then stiff ears flicking forward
      y = b.grip + 7 * Math.sin(Math.PI * Math.min(a / 0.62, 1)) - (b.grip - b.tip + 4) * Math.pow(Math.max(0, (a - 0.2) / 0.62), 1.6) * (a < 0.82 ? 1 : 1);
      if (a > 0.82) { const u = (a - 0.82) / 0.18; const y82 = b.grip - (b.grip - b.tip + 4) * Math.pow(0.62 / 0.62, 1.6); y = y82 + 15 * u; x = 100 + sg * (hs * 0.82 + hs * 0.2 * u); }
    }
    if (crude) { y += 2.4 * Math.sin(9 * t + 1) + 1.2 * Math.sin(23 * t); }
    if (s.condition === 'warped' && t > 0) { y += 13 * t * t; x -= 6 * t * t; }
    pts.push([x, y]);
  }
  return pts;
}
function drawBow(P, s, F, M, held) {
  const b = F.bow, g = gi(s), pts = bowSpine(F, s), N = pts.length, crude = s.grade === 'crude';
  const tipW = b.wT * (M.metal ? 0.8 : 1), gripW = b.wG * (M.metal ? 0.8 : 1);
  const wAt = (u) => { const t = Math.abs(u * 2 - 1); let w = tipW + (gripW - tipW) * Math.pow(1 - t, 1.1); if (g >= 3 && t < 0.13) w += 2.6 * (1 - t / 0.13); if (crude) w *= 1 + 0.22 * Math.sin(u * 37); if (s.deco.includes('carved')) w *= 1 - 0.12 * Math.max(0, Math.sin(u * 60)) * (t > 0.2 && t < 0.85 ? 1 : 0);
    if (M.knobs || M.nodes) { const k = (u * 40) % 6; if (t < 0.9 && t > 0.15 && k > 2.2 && k < 3.8) w += M.knobs ? 2 : 1.2; } // bone knuckles, bamboo nodes: bumps on the outline
    if (s.material === 'horn') w *= 1 + 0.1 * Math.sin(u * 90); // horn's ridges
    return w; };
  let snapAt = null, limb = pts;
  if (s.condition === 'snapped') { snapAt = Math.round(N * 0.76); limb = pts.slice(0, snapAt); }
  const tipL = pts[0], tipR = limb[limb.length - 1], grip = pts[(N - 1) / 2];
  let o = '';
  // the string first (under the limbs, as the Archer's)
  const nockY = held ? 156 : null, sIn = (p, q) => lerpP(p, q, 0.04);
  const sL = sIn(tipL, grip), sR = sIn(pts[N - 1], grip);
  if (s.condition === 'snapped') { // the string hangs loose from the good tip
    o += stroke(line(qcurve(sL, [100, (sL[1] + 176) / 2 + 10], [104, 168], 9)), STRING, 2.3);
  } else if (held) {
    if (s.condition === 'frayed') { const n0 = [100, nockY], a1 = lerpP(n0, sR, 0.5), a2 = lerpP(n0, sR, 0.62); // the string thinned to a few strands that splay out
      o += stroke(line([sL, n0, a1]), STRING, 2.5) + stroke(line([a2, sR]), STRING, 2.5) + stroke(line([a1, a2]), STRING, 1) + stroke(line(qcurve(a1, [a1[0] + 4, a1[1] - 10], [a1[0] + 9, a1[1] - 12], 5)), STRING, 1.3) + stroke(line(qcurve(a2, [a2[0] - 2, a2[1] + 9], [a2[0] + 3, a2[1] + 13], 5)), STRING, 1.3) + stroke(line(qcurve(a1, [a1[0] + 2, a1[1] + 8], [a1[0] - 2, a1[1] + 12], 5)), STRING, 1.3); }
    else o += stroke(line([sL, [100, nockY], sR]), crude ? TWINE : STRING, crude ? 2.8 : 2.5);
  } else {
    if (s.condition === 'frayed') { const m1 = lerpP(sL, sR, 0.6), m2 = lerpP(sL, sR, 0.68); o += stroke(line([sL, m1]), STRING, 2.5) + stroke(line([m2, sR]), STRING, 2.5) + stroke(line([m1, m2]), STRING, 1) + stroke(line(qcurve(m1, [m1[0] + 4, m1[1] + 9], [m1[0] + 1, m1[1] + 14], 5)), STRING, 1.3) + stroke(line(qcurve(m2, [m2[0] - 3, m2[1] - 9], [m2[0] + 2, m2[1] - 13], 5)), STRING, 1.3) + stroke(line(qcurve(m2, [m2[0] + 1, m2[1] + 9], [m2[0] - 4, m2[1] + 12], 5)), STRING, 1.3); }
    else o += stroke(line([sL, sR]), crude ? TWINE : STRING, crude ? 2.8 : 2.5);
  }
  // limbs: one moulded strip
  const limbD = ribbon(limb, (u) => wAt(u * (limb.length - 1) / (N - 1)), 0.9);
  let decor = '';
  if (M.back) decor += `<path d="${ribbon(limb.map(([x, y]) => [x, y - wAt(0.5) * 0.45]), (u) => wAt(u * (limb.length - 1) / (N - 1)) * 0.42)}" fill="${M.back}" opacity="0.9"/>`; // two-tone: the pale back (yew sapwood, horn's sinew)
  if (M.bark || crude) limb.forEach(([x, y], i) => { if (i % 6 === 3) { const q = limb[Math.min(i + 1, limb.length - 1)], a = Math.atan2(q[1] - y, q[0] - x) * 180 / Math.PI; decor += `<ellipse cx="${f(x)}" cy="${f(y + (i % 12 === 3 ? 1.2 : -1.2))}" rx="${f(4.5 + (i % 3))}" ry="1.2" transform="rotate(${f(a)} ${f(x)} ${f(y)})" fill="${shade(M.c, 0.66)}" opacity="0.6"/>`; } });
  if (M.knobs) limb.forEach(([x, y], i) => { if (i % 6 === 3) decor += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="2" ry="4" fill="${shade(M.c, 0.75)}" opacity="0.7"/>`; });
  if (M.nodes) limb.forEach(([x, y], i) => { if (i % 5 === 2) decor += `<path d="M ${f(x - 0.5)} ${f(y - 7)} L ${f(x + 0.5)} ${f(y + 7)}" stroke="${shade(M.c, 0.7)}" stroke-width="1.6"/>`; });
  if (s.deco.includes('carved')) limb.forEach(([x, y], i) => { const t = Math.abs(i / (N - 1) * 2 - 1); if (i % 3 === 1 && t > 0.22 && t < 0.86) decor += `<path d="M ${f(x - 2.5)} ${f(y - 3)} L ${f(x)} ${f(y + 1)} L ${f(x + 2.5)} ${f(y - 3)}" fill="none" stroke="${shade(M.c, 0.55)}" stroke-width="1.3"/>`; });
  if (s.condition === 'cracked') { const c = pts[9]; decor += `<path d="M ${f(c[0] - 9)} ${f(c[1] + 2)} L ${f(c[0] - 4)} ${f(c[1] - 1)} L ${f(c[0])} ${f(c[1] + 2)} L ${f(c[0] + 5)} ${f(c[1] - 1)} L ${f(c[0] + 9)} ${f(c[1] + 1)}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" opacity="0.8"/>`; }
  o += P.shape(limbD, { color: M.c, shadow: 0, decor });
  if (s.condition === 'cracked') { // a splinter peeling up off the limb, beside the split
    const c = pts[10], d = pts[6], w = wAt(10 / (N - 1));
    o += P.shape(poly([[c[0] + 1, c[1] - w + 0.5], [c[0] - 3, c[1] - w + 0.2], [d[0] - 3, d[1] - w - 8], [d[0] - 1, d[1] - w - 9]]), { color: light(M.c, 1.08), shadow: 2 }); }
  if (s.condition === 'snapped') { // the jagged end and the broken-off piece lying by it
    const e = limb[limb.length - 1], w = wAt((snapAt - 1) / (N - 1));
    o += P.shape(poly([[e[0] - 2, e[1] - w], [e[0] + 4, e[1] - w + 1], [e[0] + 1.5, e[1] - 1], [e[0] + 6, e[1] + 1], [e[0] + 1, e[1] + w], [e[0] - 2, e[1] + w]]), { color: shade(M.c, 0.95), shadow: 0 });
    const piece = pts.slice(snapAt + 1).map(([x, y]) => [x + 6, y + 16]);
    o += P.shape(ribbon(piece, (u) => wAt((snapAt + 1 + u * (piece.length - 1)) / (N - 1))), { color: M.c, shadow: 0, catch: false });
  }
  if (crude) { // twig stubs and lumpy lashings at the tips
    for (const [i, a] of [[10, -150], [30, -40]]) { if (snapAt && i >= snapAt) continue; const p = pts[i], q = rot([p[0], p[1] - 9], p, a + 180);
      o += P.shape(strip([p, lerpP(p, q, 0.5), q], 2.2), { color: shade(M.c, 0.9), shadow: 0 }); }
  }
  // the grip and what each grade adds
  if (g >= 2 || s.deco.includes('fur')) {
    const gw = s.deco.includes('fur') ? 40 : 36, gh = gripW * 2 + (s.deco.includes('fur') ? 9 : 5); // wider than the fist, so it shows either side of it
    let wd = ''; for (let x = -gw / 2 + 4; x < gw / 2; x += 4.5) wd += `<path d="M ${f(grip[0] + x)} ${f(grip[1] - gh / 2)} l -3 ${f(gh)}" stroke="${shade(LEATHER, 0.65)}" stroke-width="1.4" opacity="0.7"/>`;
    o += s.deco.includes('fur') ? P.shape(blob([[-21, 0], [-17, -6], [-10, -8.5], [-3, -6], [3, -8.5], [10, -6], [17, -8], [21, 0], [17, 6], [10, 8.5], [3, 6], [-3, 8.5], [-10, 6], [-17, 8]].map(([x, y]) => [grip[0] + x, grip[1] + y * gh / 16])), { color: '#B79A76', shadow: 2, decor: [-16, -10, -4, 2, 8, 14].map((x, i) => `<path d="M ${f(grip[0] + x)} ${f(grip[1] - 4 + (i % 2) * 4)} q 2 3 0 6" fill="none" stroke="${shade('#B79A76', 0.62)}" stroke-width="1.3"/>`).join('') })
      : P.shape(rr(grip[0], grip[1], gw, gh, 4), { color: s.deco.includes('gilt') ? GILT : LEATHER, shadow: 2, decor: s.deco.includes('gilt') ? '' : wd });
  }
  if (s.deco.includes('wrap')) for (const i of [12, 28]) { if (snapAt && i >= snapAt) continue; const p = pts[i], w = wAt(i / (N - 1)) + 2;
    o += P.shape(rr(p[0], p[1], 9, w * 2, 2.5), { color: '#C4473D', shadow: 1.5, decor: `<path d="M ${f(p[0] - 1)} ${f(p[1] - w)} V ${f(p[1] + w)}" stroke="#8E2F28" stroke-width="1.2"/>` }); }
  if (g >= 3 || s.deco.includes('gilt')) { // tip caps (horn nocks), longer than the limb is wide
    for (const [k, i] of [[0, 0], [1, limb === pts ? N - 1 : -1]]) { if (i < 0) continue; const p = pts[i], q = pts[k ? i - 3 : i + 3], a = Math.atan2(p[1] - q[1], p[0] - q[0]) * 180 / Math.PI;
      o += P.shape(blob([[0, -tipW - 1.4], [7, -tipW], [11, 0], [7, tipW], [0, tipW + 1.4], [-3, 0]].map(([x, y]) => rot([p[0] + x, p[1] + y], p, a))), { color: s.deco.includes('gilt') ? GILT : HORNCAP, shadow: 2 }); }
  }
  if (g >= 4) { // finials: a scroll curling outward past each tip
    for (const [k, i] of [[0, 0], [1, N - 1]]) { if (k && limb !== pts) continue; const p = pts[i], q = pts[k ? i - 3 : i + 3], a = Math.atan2(p[1] - q[1], p[0] - q[0]) * 180 / Math.PI, sg = k ? 1 : -1;
      o += P.shape(ribbon(curl(k).map(([x, y]) => rot([p[0] + x, p[1] + y], p, a)), (u) => 3 - 1.5 * u), { color: s.deco.includes('gilt') ? GILT : (M.metal ? M.c : GILT), shadow: 2 }); }
    // metal bands each side of the grip
    for (const sg of [-1, 1]) { const i = (N - 1) / 2 + sg * 4, p = pts[i]; o += P.shape(rr(p[0], p[1], 4.5, wAt(i / (N - 1)) * 2 + 3, 1.5), { color: GILT, shadow: 1.5 }); }
  }
  if (crude) for (const p of [pts[0], limb[limb.length - 1]]) o += P.shape(circ(p[0], p[1] + 0.5, 4.2), { color: TWINE, shadow: 1.5, decor: `<path d="M ${f(p[0] - 3)} ${f(p[1] - 2)} L ${f(p[0] + 3)} ${f(p[1] + 2)}" stroke="${shade(TWINE, 0.6)}" stroke-width="1.2"/>` });
  if (s.condition === 'splinted') { const i = 30, p = pts[i];
    o += P.shape(strip([pts[i - 4], pts[i + 4]].map(([x, y]) => [x, y + 4]), 1.8), { color: '#A8875E', shadow: 1.5 });
    for (const k of [-3, 0, 3]) { const q = pts[i + k]; o += P.shape(rr(q[0], q[1] + 1, 3.4, wAt((i + k) / (N - 1)) * 2 + 6, 1.4), { color: TWINE, shadow: 1.2 }); }
  }
  const A = { pts: [6, 12, 18, 22, 28, 34].filter((i) => !snapAt || i < snapAt).map((i) => pts[i]), tips: snapAt ? [pts[0]] : [pts[0], pts[N - 1]], grip, hang: [pts[2], pts[N - 3]] };
  return { svg: o, A, nockY: held ? nockY : grip[1] - 30, grip };
}

// ---------------------------------------------------------------- crossbows
function drawXbow(P, s, F, M, held) {
  const x0 = F.xb, g = gi(s), crude = s.grade === 'crude', PM = MATERIALS[s.prodMaterial || F.prod || (crude ? 'stick' : s.material)] || M;
  const X = x0.x, py = x0.py, hs = x0.hs + (g >= 4 ? 4 : 0), pw = x0.pw;
  let o = '';
  // prod and string: the prod across the front, its tips swept back
  const prod = Array.from({ length: 21 }, (_, i) => { const t = -1 + i / 10, a = Math.abs(t); let y = py - 11 * Math.pow(a, 1.6); if (crude) y += 1.6 * Math.sin(8 * t); if (s.condition === 'warped' && t > 0) y += 8 * t * t; return [X + hs * t, y]; });
  const tL = prod[0], tR = prod[20], nut = [X, x0.nut];
  if (s.condition === 'snapped') o += stroke(line(qcurve(tL, [X - hs * 0.3, py + 10], [X + 2, py + 14], 7)), STRING, 2.2);
  else if (s.condition === 'frayed') { const m = lerpP(nut, tR, 0.5); o += stroke(line([tL, nut, lerpP(nut, tR, 0.45)]), STRING, 2.3) + stroke(line([lerpP(nut, tR, 0.53), tR]), STRING, 2.3) + stroke(line([m, [m[0] + 2, m[1] + 6]]), STRING, 1.1) + stroke(line([lerpP(nut, tR, 0.47), [m[0] - 3, m[1] - 5]]), STRING, 1.1); }
  else o += stroke(line([tL, nut, tR]), crude ? TWINE : STRING, 2.3);
  // the stock: one moulded shape along the aim (wider at the lock, a tongue to the front)
  const sw = x0.sw, butt = x0.butt, front = x0.front;
  const stockPts = [[X - sw * 0.8, butt], [X + sw * 0.8, butt], [X + sw, butt + (front - butt) * 0.55], [X + sw * 0.75, front - 3], [X, front + 1], [X - sw * 0.75, front - 3], [X - sw, butt + (front - butt) * 0.55]];
  if (crude) stockPts.forEach((p, i) => { p[0] += (i % 2 ? 1 : -1) * 0.9; });
  let sd = `<path d="M ${f(X)} ${f(butt + 10)} V ${f(front - 2)}" stroke="${shade(M.c, 0.6)}" stroke-width="2" opacity="0.7"/>`; // the groove the bolt lies in
  if (M.bark || crude) for (let y = butt + 10; y < front; y += 17) sd += `<ellipse cx="${f(X + (y % 2 ? 2 : -2))}" cy="${f(y)}" rx="1.1" ry="5" fill="${shade(M.c, 0.66)}" opacity="0.6"/>`;
  if (M.nodes) for (let y = butt + 8; y < front; y += 16) sd += `<path d="M ${f(X - sw)} ${f(y)} H ${f(X + sw)}" stroke="${shade(M.c, 0.7)}" stroke-width="1.6"/>`;
  if (s.deco.includes('carved')) for (let y = butt + 14; y < front - 6; y += 7) sd += `<path d="M ${f(X - sw + 2)} ${f(y)} L ${f(X - sw / 2)} ${f(y + 3)} M ${f(X + sw - 2)} ${f(y)} L ${f(X + sw / 2)} ${f(y + 3)}" stroke="${shade(M.c, 0.55)}" stroke-width="1.2"/>`;
  if (s.condition === 'cracked') sd += `<path d="M ${f(X + sw)} ${f(butt + 40)} L ${f(X + 2)} ${f(butt + 46)} L ${f(X + 4)} ${f(butt + 52)} L ${f(X - 2)} ${f(butt + 58)}" fill="none" stroke="${INK}" stroke-width="1.5" opacity="0.8"/>`;
  o += P.shape(blob(stockPts, 0.7), { color: M.c, shadow: 0, decor: sd });
  // the prod over the stock's front
  const prodW = (u) => { const t = Math.abs(u * 2 - 1); return pw * (0.62 + 0.38 * (1 - t)) * (crude ? 1 + 0.2 * Math.sin(u * 30) : 1); };
  if (s.condition === 'snapped') { const half = prod.slice(0, 15); o += P.shape(ribbon(half, (u) => prodW(u * 0.7)), { color: PM.c, shadow: 2, decor: PM.back ? `<path d="${ribbon(half.map(([x, y]) => [x, y - pw * 0.4]), () => pw * 0.3)}" fill="${PM.back}"/>` : '' });
    const e = half[14]; o += P.shape(poly([[e[0] - 1, e[1] - pw], [e[0] + 4, e[1] - pw + 1], [e[0] + 1.5, e[1]], [e[0] + 5, e[1] + 1.5], [e[0] - 1, e[1] + pw]]), { color: PM.c, shadow: 0 }); }
  else o += P.shape(ribbon(prod, prodW), { color: PM.c, shadow: 2, decor: PM.back ? `<path d="${ribbon(prod.map(([x, y]) => [x, y - pw * 0.4]), () => pw * 0.3)}" fill="${PM.back}"/>` : (PM.metal ? `<path d="${line(prod.map(([x, y]) => [x - 0.5, y - pw * 0.35]))}" stroke="#FFFFFF" stroke-width="1.2" fill="none" opacity="0.6"/>` : '') });
  // the prod tied to the stock: rope (crude) or an iron bridle
  o += P.shape(rr(X, py - 1, sw * 2 + 5, pw * 2 + 5, 2.5), { color: crude ? TWINE : '#8E949E', shadow: 2, decor: crude ? `<path d="M ${f(X - sw - 2)} ${f(py - 4)} L ${f(X + sw + 2)} ${f(py + 2)} M ${f(X - sw - 2)} ${f(py + 1)} L ${f(X + sw + 2)} ${f(py + 6)}" stroke="${shade(TWINE, 0.6)}" stroke-width="1.2"/>` : '' });
  if (s.condition === 'splinted') for (const k of [-0.55, 0.55]) { const p = prod[Math.round(10 + k * 10)]; o += P.shape(rr(p[0], p[1], 7, pw * 2 + 5, 2), { color: TWINE, shadow: 1.5, decor: `<path d="M ${f(p[0] - 1)} ${f(p[1] - pw - 3)} V ${f(p[1] + pw + 3)}" stroke="${shade(TWINE, 0.6)}" stroke-width="1.1"/>` }); }
  if (s.deco.includes('wrap')) for (const k of [-0.4, 0.4]) { const p = prod[Math.round(10 + k * 10)]; o += P.shape(rr(p[0], p[1], 8, pw * 2 + 3, 2), { color: '#C4473D', shadow: 1.5 }); }
  // grade shapes
  if (g >= 2 && !x0.magazine && F.pose === 'xbow2') { // a stirrup out in front, to put the foot in when spanning
    o += P.shape(`M ${f(X - 10)} ${f(front - 6)} C ${f(X - 13)} ${f(front + 6)} ${f(X - 7)} ${f(front + 12)} ${f(X)} ${f(front + 12)} C ${f(X + 7)} ${f(front + 12)} ${f(X + 13)} ${f(front + 6)} ${f(X + 10)} ${f(front - 6)} L ${f(X + 6.5)} ${f(front - 6)} C ${f(X + 8.5)} ${f(front + 3)} ${f(X + 4.5)} ${f(front + 8)} ${f(X)} ${f(front + 8)} C ${f(X - 4.5)} ${f(front + 8)} ${f(X - 8.5)} ${f(front + 3)} ${f(X - 6.5)} ${f(front - 6)} Z`, { color: s.deco.includes('gilt') ? GILT : '#9AA2AE', shadow: 2 });
  }
  if (g >= 3 || s.deco.includes('gilt')) for (const [k, p] of [[0, tL], [1, tR]]) { if (k && s.condition === 'snapped') continue; const q = prod[k ? 18 : 2], a = Math.atan2(p[1] - q[1], p[0] - q[0]) * 180 / Math.PI;
    o += P.shape(blob([[-1, -pw * 0.7 - 1.2], [6, -pw * 0.6], [9, 0], [6, pw * 0.6], [-1, pw * 0.7 + 1.2]].map(([x, y]) => rot([p[0] + x, p[1] + y], p, a))), { color: s.deco.includes('gilt') ? GILT : HORNCAP, shadow: 1.5 }); }
  if (g >= 3) for (const y of [butt + 26, butt + 50]) if (y < py - 10) o += P.shape(rr(X, y, sw * 2 + 2, 4, 1.5), { color: s.deco.includes('gilt') ? GILT : '#9AA2AE', shadow: 1.5 });
  if (g >= 4) { // a carved scroll at the stock's nose and leaf finials on the prod
    for (const [k, p] of [[0, tL], [1, tR]]) { const q = prod[k ? 18 : 2], a = Math.atan2(p[1] - q[1], p[0] - q[0]) * 180 / Math.PI;
      o += P.shape(ribbon(curl(k).map(([x, y]) => rot([p[0] + x * 0.8, p[1] + y * 0.8], p, a)), (u) => 2.6 - 1.2 * u), { color: GILT, shadow: 1.5 }); }
  }
  // extras per kind
  if (x0.magazine) { // the bolt box on top, the lever back along the left
    const mb = [X, py - 24];
    o += P.shape(rr(X - sw - 5, (butt + py) / 2 - 6, 4, (py - butt) * 0.7, 2), { color: shade(M.c, 0.9), shadow: 2 }); // lever
    o += P.shape(rr(mb[0], mb[1], sw * 2 + 8, 34, 3), { color: shade(M.c, 0.92), shadow: 2.5, decor: [-4, 0, 4].map((dx) => `<rect x="${f(mb[0] + dx - 1.2)}" y="${f(mb[1] - 15)}" width="2.4" height="10" rx="1" fill="${shade(M.c, 0.55)}"/>`).join('') });
    for (const dx of [-4, 0, 4]) o += P.shape(blob([[mb[0] + dx, mb[1] - 21], [mb[0] + dx + 2.4, mb[1] - 16], [mb[0] + dx, mb[1] - 14], [mb[0] + dx - 2.4, mb[1] - 16]]), { color: '#E9E2D0', shadow: 1.5 }); // fletches sticking up out of the box
    if (g >= 3) o += P.shape(rr(mb[0], mb[1] + 9, sw * 2 + 10, 4, 1.5), { color: '#9AA2AE', shadow: 1.5 }) + P.shape(rr(mb[0], mb[1] - 9, sw * 2 + 10, 4, 1.5), { color: '#9AA2AE', shadow: 1.5 });
  }
  if (x0.windlass) { // the windlass hooked on the butt: a bar across with a crank each side, two cords to the string
    const wy = butt + 58; // in front of the fists, so it is not lost under the chin
    o += stroke(line([[X - 26, wy], [nut[0] - 4, nut[1]]]), '#D9C9A6', 1.6) + stroke(line([[X + 26, wy], [nut[0] + 4, nut[1]]]), '#D9C9A6', 1.6);
    o += P.shape(rr(X, wy, 64, 7, 3), { color: '#8E949E', shadow: 2 });
    for (const sg of [-1, 1]) { o += P.shape(rr(X + sg * 33, wy + sg * 7, 4.5, 20, 2), { color: '#8E949E', shadow: 2 }); o += P.shape(circ(X + sg * 33, wy + sg * 17, 4.6), { color: '#7E5434', shadow: 1.5 }); }
  }
  if (x0.x > 130) { // the hand crossbow's pistol grip, back under the fist
    o += P.shape(rr(X, butt + 2, sw * 2 + 3, 14, 4), { color: shade(M.c, 0.9), shadow: 2 });
  }
  const A = { pts: [prod[3], prod[7], prod[13], prod[17], [X, butt + (front - butt) * 0.6]], tips: s.condition === 'snapped' ? [tL] : [tL, tR], grip: [X, butt + 30], hang: [tL, tR], sigil: [X, (butt + py) / 2] };
  return { svg: o, A, nut, front };
}

// ---------------------------------------------------------------- ammunition
// an arrow along +y: its nock at y0, the head's point at y1
export function drawArrow(P, a, x, y0, y1, { fletch = true } = {}) {
  const head = a.head || 'field', crude = head === 'crude', M = MATERIALS[a.material] || MATERIALS[head === 'crude' ? 'flint' : 'steel'];
  let o = '';
  const hy = y1; // the point
  const shaftEnd = { field: hy - 8, broadhead: hy - 14, bodkin: hy - 16, barbed: hy - 14, swallow: hy - 4, blunt: hy - 6, whistle: hy - 10, fire: hy - 8, frost: hy - 12, rope: hy - 6, crude: hy - 12 }[head] ?? hy - 8;
  // fletching: two vanes seen from above either side of the shaft near the nock, a third along the top
  if (fletch) {
    const fl = a.fletch || (crude ? 'crude' : 'plain'), L = { plain: 18, long: 28, round: 18, barred: 20, crude: 14 }[fl], W = { plain: 6, long: 5, round: 7.5, barred: 6.5, crude: 6 }[fl];
    const col = { plain: '#FFF8E8', long: '#E9E2D0', round: '#D8C7A2', barred: '#C9B08A', crude: '#B9B2A6' }[fl];
    for (const sg of [-1, 1]) {
      const v = fl === 'round' ? [[0, 2], [sg * W, 6], [sg * W, L - 6], [0, L]] : fl === 'crude' ? [[0, 2], [sg * W, 4], [sg * (W - 2), 8], [sg * W, 11], [0, L]] : [[0, 2], [sg * W, 5], [sg * W * 0.9, L - 3], [0, L]];
      const pts = v.map(([dx, dy]) => [x + dx, y0 + dy]);
      let dec = '';
      if (fl === 'barred') for (let k = 5; k < L; k += 4) dec += `<path d="M ${f(x)} ${f(y0 + k)} l ${f(sg * W)} -1.5" stroke="#6E5A4E" stroke-width="1.4"/>`;
      o += P.shape(fl === 'round' ? blob(pts, 0.7) : poly(pts), { color: sg < 0 ? col : shade(col, 0.88), shadow: 0, catch: false, decor: dec });
    }
  }
  const shaftCol = crude ? '#8E6B45' : '#A0683A';
  o += P.shape(rr(x, (y0 + shaftEnd) / 2, crude ? 4.4 : 3.8, shaftEnd - y0, 1.8), { color: shaftCol, shadow: 0, side: false });
  o += P.shape(rr(x, y0 + 1.5, 5, 4, 1.5), { color: shade(shaftCol, 0.8), shadow: 0, side: false }); // the nock
  const tri = (w, base, tip) => [[x - w, base], [x, tip], [x + w, base]];
  let hd;
  switch (head) {
    case 'crude': hd = blob([[x - 6, hy - 13], [x - 3, hy - 16], [x + 4, hy - 15], [x + 7, hy - 9], [x + 2, hy + 1], [x - 1, hy + 1], [x - 7, hy - 7]], 0.6); break;
    case 'broadhead': hd = poly([[x - 3, hy - 22], [x + 3, hy - 22], [x + 3, hy - 17], [x + 12, hy - 12], [x, hy + 2], [x - 12, hy - 12], [x - 3, hy - 17]]); break;
    case 'bodkin': hd = poly([[x - 3, hy - 22], [x + 3, hy - 22], [x + 3.4, hy - 15], [x, hy + 3], [x - 3.4, hy - 15]]); break;
    case 'barbed': hd = poly([[x - 3, hy - 20], [x + 3, hy - 20], [x + 3, hy - 14], [x + 10, hy - 22], [x + 8, hy - 9], [x, hy + 2], [x - 8, hy - 9], [x - 10, hy - 22], [x - 3, hy - 14]]); break;
    case 'swallow': hd = poly([[x - 2.5, hy - 14], [x + 2.5, hy - 14], [x + 12, hy - 6], [x + 15, hy + 3], [x + 8, hy - 1], [x, hy - 3], [x - 8, hy - 1], [x - 15, hy + 3], [x - 12, hy - 6]]); break;
    case 'blunt': hd = circ(x, hy - 4, 6.5); break;
    case 'whistle': hd = blob([[x, hy - 22], [x + 7, hy - 16], [x + 7.5, hy - 9], [x + 3, hy - 4], [x, hy + 2], [x - 3, hy - 4], [x - 7.5, hy - 9], [x - 7, hy - 16]], 0.9); break;
    case 'fire': hd = blob([[x - 6.5, hy - 16], [x - 3, hy - 19], [x + 4, hy - 18], [x + 7, hy - 12], [x + 6, hy - 5], [x + 2, hy - 2], [x - 3, hy - 3], [x - 7, hy - 8]], 0.85); break;
    case 'frost': hd = poly([[x - 3, hy - 20], [x + 3, hy - 20], [x + 9, hy - 13], [x + 5, hy - 9], [x + 4, hy - 3], [x, hy + 5], [x - 4, hy - 3], [x - 5, hy - 9], [x - 9, hy - 13]]); break;
    case 'rope': hd = poly([[x - 2.5, hy - 12], [x + 2.5, hy - 12], [x + 3, hy - 4], [x, hy + 2], [x - 3, hy - 4]]); break;
    default: hd = poly(tri(6, hy - 14, hy + 2)) + ' ' + rr(x, hy - 14, 6, 4, 1.5);
  }
  const hcol = head === 'fire' ? RAG : head === 'frost' ? '#BFE6F7' : head === 'whistle' ? '#D8C7A2' : head === 'blunt' ? (a.material ? M.c : '#A0683A') : crude ? MATERIALS.flint.c : M.c;
  let hdec = '';
  if (head === 'whistle') hdec = `<circle cx="${f(x - 2.5)}" cy="${f(hy - 12)}" r="1.8" fill="${INK}" opacity="0.75"/><circle cx="${f(x + 2.5)}" cy="${f(hy - 12)}" r="1.8" fill="${INK}" opacity="0.75"/>`;
  if (head === 'fire') hdec = `<path d="M ${f(x - 7)} ${f(hy - 13)} L ${f(x + 7)} ${f(hy - 9)} M ${f(x - 6)} ${f(hy - 7)} L ${f(x + 6)} ${f(hy - 4)}" stroke="${shade(RAG, 0.6)}" stroke-width="1.4"/>`;
  if (head === 'frost') hdec = `<path d="M ${f(x)} ${f(hy - 18)} V ${f(hy + 2)}" stroke="#FFFFFF" stroke-width="1.5" opacity="0.8"/>`;
  if (crude) hdec = `<path d="M ${f(x - 4)} ${f(hy - 11)} L ${f(x + 3)} ${f(hy - 6)} M ${f(x - 3)} ${f(hy - 5)} L ${f(x + 2)} ${f(hy - 1)}" stroke="${shade(MATERIALS.flint.c, 0.7)}" stroke-width="1.2"/>`;
  if (!['fire', 'frost', 'whistle', 'blunt'].includes(head) && (M.metal || crude)) hdec += `<path d="M ${f(x - 0.4)} ${f(hy - 18)} L ${f(x - 0.4)} ${f(hy - 2)}" stroke="#FFFFFF" stroke-width="1" opacity="0.35"/>`;
  o += P.shape(hd, { color: hcol, shadow: 0, decor: hdec, rule: head === 'blunt' ? null : null });
  if (crude) o += P.shape(rr(x, hy - 14, 7, 4, 1.5), { color: TWINE, shadow: 1.2 }); // the lashing
  if (head === 'rope') { // a grapnel: three hooks out of the head's back and a line trailing to the side
    for (const sg of [-1, 0, 1]) o += P.shape(ribbon(qcurve([x, hy - 8], [x + sg * 10, hy - 10], [x + sg * 11, hy - 17], 7), () => 1.6), { color: '#9AA2AE', shadow: 1, catch: false });
    o += stroke(line(qcurve([x, hy - 12], [x + 18, (y0 + hy) / 2], [x + 8, y0 + 6], 9)), TWINE, 1.8);
  }
  return o;
}
export function drawBolt(P, a, x, y0, y1, { fletch = true } = {}) {
  const head = a.head || 'quarrel', M = MATERIALS[a.material] || MATERIALS.steel;
  let o = '';
  if (fletch) for (const sg of [-1, 1]) o += P.shape(poly([[x, y0], [x + sg * 6, y0 + 2], [x + sg * 5, y0 + 10], [x, y0 + 13]]), { color: sg < 0 ? '#E9E2D0' : '#CFC4AE', shadow: 0, catch: false });
  o += P.shape(rr(x, (y0 + y1 - 8) / 2, 5, y1 - 8 - y0, 2), { color: '#9A6A3E', shadow: 0, side: false });
  let hd;
  switch (head) {
    case 'broad': hd = poly([[x - 3.5, y1 - 15], [x + 3.5, y1 - 15], [x + 11, y1 - 8], [x, y1 + 2], [x - 11, y1 - 8]]); break;
    case 'barbed': hd = poly([[x - 3.5, y1 - 14], [x + 3.5, y1 - 14], [x + 3.5, y1 - 11], [x + 9, y1 - 16], [x + 7, y1 - 5], [x, y1 + 2], [x - 7, y1 - 5], [x - 9, y1 - 16], [x - 3.5, y1 - 11]]); break;
    case 'blunt': hd = rr(x, y1 - 5, 13, 11, 5); break;
    case 'fire': hd = blob([[x - 7, y1 - 13], [x, y1 - 16], [x + 7, y1 - 13], [x + 7.5, y1 - 4], [x, y1 + 1], [x - 7.5, y1 - 4]], 0.85); break;
    default: hd = poly([[x - 4, y1 - 14], [x + 4, y1 - 14], [x + 4.5, y1 - 7], [x, y1 + 3], [x - 4.5, y1 - 7]]);
  }
  o += P.shape(hd, { color: head === 'fire' ? RAG : head === 'blunt' ? '#7E5434' : M.c, shadow: 0, decor: head === 'fire' ? `<path d="M ${f(x - 7)} ${f(y1 - 10)} L ${f(x + 7)} ${f(y1 - 6)}" stroke="${shade(RAG, 0.6)}" stroke-width="1.4"/>` : '' });
  return o;
}
export function drawShot(P, a, cx, cy, k = 1) {
  const kind = a.head || 'pebble', M = MATERIALS[{ pebble: 'stone', flint: 'flint', cobble: 'stone', lead: 'lead', clay: 'clay', spiked: 'iron', firepot: 'clay' }[kind]];
  const r = { pebble: 6, flint: 6.5, cobble: 9, lead: 5.2, clay: 6.4, spiked: 5.4, firepot: 7.2 }[kind] * k;
  let o = '';
  if (kind === 'flint') o += P.shape(poly([[cx - r, cy - r * 0.2], [cx - r * 0.3, cy - r], [cx + r * 0.9, cy - r * 0.5], [cx + r * 0.7, cy + r * 0.7], [cx - r * 0.4, cy + r * 0.9]]), { color: M.c, shadow: 0, decor: `<path d="M ${f(cx - r * 0.3)} ${f(cy - r)} L ${f(cx + r * 0.1)} ${f(cy + r * 0.3)} L ${f(cx + r * 0.7)} ${f(cy + r * 0.7)}" stroke="#ffffff" stroke-width="1.1" opacity="0.4" fill="none"/>` });
  else if (kind === 'lead') o += P.shape(blob([[cx, cy - r * 1.5], [cx + r * 0.75, cy - r * 0.6], [cx + r * 0.8, cy + r * 0.5], [cx, cy + r * 1.5], [cx - r * 0.8, cy + r * 0.5], [cx - r * 0.75, cy - r * 0.6]], 0.9), { color: M.c, shadow: 0 }); // the acorn-shaped sling bullet
  else if (kind === 'spiked') { const pts = []; for (let i = 0; i < 16; i++) { const a2 = i * Math.PI / 8, rr2 = i % 2 ? r : r * 1.6; pts.push([cx + Math.cos(a2) * rr2, cy + Math.sin(a2) * rr2]); } o += P.shape(poly(pts), { color: M.c, shadow: 0 }); }
  else if (kind === 'cobble') o += P.shape(blob([[cx - r, cy + r * 0.1], [cx - r * 0.5, cy - r * 0.85], [cx + r * 0.6, cy - r * 0.9], [cx + r, cy], [cx + r * 0.5, cy + r * 0.85], [cx - r * 0.6, cy + r * 0.8]], 0.95), { color: M.c, shadow: 0, decor: `<ellipse cx="${f(cx - r * 0.35)}" cy="${f(cy - r * 0.35)}" rx="${f(r * 0.3)}" ry="${f(r * 0.2)}" fill="#ffffff" opacity="0.25"/>` });
  else o += P.shape(blob([[cx - r, cy], [cx - r * 0.6, cy - r * 0.8], [cx + r * 0.3, cy - r * 0.95], [cx + r, cy - r * 0.1], [cx + r * 0.6, cy + r * 0.8], [cx - r * 0.4, cy + r * 0.85]], 0.95), { color: M.c, shadow: 0 });
  if (kind === 'firepot') { o += P.shape(rr(cx, cy - r - 1, 5, 4, 1.5), { color: shade(M.c, 0.8), shadow: 1 }); o += stroke(line(qcurve([cx, cy - r - 2], [cx + 4, cy - r - 7], [cx + 2, cy - r - 11], 6)), TWINE, 1.6); }
  return { svg: o, head: kind === 'firepot' ? [cx + 2, cy - r - 9] : [cx, cy] };
}

// ---------------------------------------------------------------- slings, slingshots, thrown things, blowpipes
function drawSlingshot(P, s, M, held) {
  const g = gi(s), crude = s.grade === 'crude';
  // the fork, canted forward so its Y shows: handle back under the fist, prongs spreading forward
  const C = [100, 190], H = [100, 172]; // fork joint, handle end (under the fist)
  const spread = g >= 3 ? 21 : 18, reach = g >= 3 ? 20 : 18;
  const pL = [C[0] - spread, C[1] + reach], pR = [C[0] + spread, C[1] + reach];
  const wob = (pts) => crude ? pts.map(([x, y], i) => [x + Math.sin(i * 2.3) * 1.2, y + Math.cos(i * 1.7) * 1]) : pts;
  const armL = wob(qcurve(C, [C[0] - spread * 0.55, C[1] + reach * 0.2], pL, 7)), armR = wob(qcurve(C, [C[0] + spread * 0.55, C[1] + reach * 0.2], pR, 7));
  let o = '';
  const pouch = held ? [100, 160] : [100, 168];
  const tie = (p) => [p[0], p[1] - 2];
  // bands: from each prong tip back to the pouch (under the fork)
  const bandCol = crude ? '#9B7250' : g >= 2 ? '#B8573E' : '#C79A5C';
  if (s.condition !== 'snapped') for (const p of [pL, pR]) o += P.shape(strip([tie(p), lerpP(tie(p), pouch, 0.5), pouch], crude ? 2.2 : 1.8), { color: bandCol, shadow: 0, side: false, catch: false });
  else { o += P.shape(strip([tie(pL), lerpP(tie(pL), pouch, 0.5), pouch], 1.8), { color: bandCol, shadow: 0, side: false, catch: false }); o += P.shape(strip(qcurve(tie(pR), [pR[0] + 6, pR[1] - 10], [pR[0] - 2, pR[1] - 20], 6), 1.8), { color: bandCol, shadow: 0, side: false, catch: false }); }
  o += P.shape(ell(pouch[0], pouch[1], 8, 5.5), { color: LEATHER, shadow: 0 });
  const w = crude ? 4.6 : 4.2;
  let dec = '';
  if (M.bark || crude) [...armL, ...armR].forEach(([x, y], i) => { if (i % 3 === 1) dec += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="2" ry="1.4" fill="${shade(M.c, 0.6)}"/>`; });
  if (s.deco.includes('carved')) dec += [0.3, 0.6].map((t) => { const p = lerpP(H, C, t); return `<path d="M ${f(p[0] - 4)} ${f(p[1])} L ${f(p[0])} ${f(p[1] + 3)} L ${f(p[0] + 4)} ${f(p[1])}" fill="none" stroke="${shade(M.c, 0.55)}" stroke-width="1.3"/>`; }).join('');
  if (s.condition === 'cracked') dec += `<path d="M ${f(C[0] + 6)} ${f(C[1] - 1)} L ${f(C[0] + 10)} ${f(C[1] + 3)} L ${f(C[0] + 13)} ${f(C[1] + 2)}" stroke="${INK}" stroke-width="1.5" fill="none"/>`;
  const forkD = ribbon(armL.slice().reverse().concat(armR.slice(1)), (u) => w * (0.8 + 0.35 * (1 - Math.abs(u * 2 - 1)))) + ' ' + strip([H, lerpP(H, C, 0.5), C], w + 0.8);
  o += P.shape(forkD, { color: M.c, shadow: 0, decor: dec });
  if (g >= 2) o += P.shape(rr(H[0], (H[1] + C[1]) / 2 - 2, w * 2 + 4, 14, 3), { color: s.deco.includes('gilt') ? GILT : LEATHER, shadow: 2 }); // wrapped handle
  if (g >= 3 || s.deco.includes('gilt')) for (const p of [pL, pR]) o += P.shape(circ(p[0], p[1], w + 1.6), { color: s.deco.includes('gilt') ? GILT : HORNCAP, shadow: 1.5 }); // capped prong ends
  if (g >= 4) for (const [sg, p] of [[-1, pL], [1, pR]]) o += P.shape(ribbon([[p[0], p[1] + 3], [p[0] + sg * 3, p[1] + 9], [p[0] + sg * 9, p[1] + 10], [p[0] + sg * 10, p[1] + 5]], (u) => 2.4 - u), { color: GILT, shadow: 1.5 });
  if (s.condition === 'splinted') o += P.shape(rr(C[0] - 10, C[1] + 2, 6, 10, 2), { color: TWINE, shadow: 1.5 });
  if (crude) o += [pL, pR].map((p) => P.shape(circ(p[0], p[1] - 1, 3.6), { color: TWINE, shadow: 1 })).join('');
  return { svg: o, A: { pts: [armL[3], armR[3], lerpP(H, C, 0.5)], tips: [pL, pR], grip: H, hang: [pL, pR] }, pouch };
}
function drawSling(P, s, M, B, held, staff) {
  const g = gi(s), crude = s.grade === 'crude';
  const hand = staff ? [156, 206] : held ? [B.hr[0], B.hr[1]] : [151, 143];
  let o = '', staffSvg = '';
  if (staff) { // the staff runs forward from the fist; the sling hangs off its end
    const st = [[B.hr[0] - 2, B.hr[1] - 14], [B.hr[0] + 2, (B.hr[1] + hand[1]) / 2], hand];
    staffSvg = P.shape(ribbon(st, (u) => 3.6 - 0.6 * u), { color: M.c, shadow: 0, decor: s.grade === 'fine' ? '' : '' });
    if (g >= 3) staffSvg += P.shape(rr(hand[0], hand[1] - 3, 9, 8, 2.5), { color: '#9AA2AE', shadow: 1.5 }) + P.shape(rr(st[1][0], st[1][1] - 18, 10, 14, 3), { color: LEATHER, shadow: 1.5 });
  }
  const pouchC = staff ? [hand[0] - 26, hand[1] - 22] : [hand[0] + 10, hand[1] + 48];
  const cordA = staff ? [hand, [hand[0] - 14, hand[1] + 2], [pouchC[0] + 4, pouchC[1] + 6]] : [[hand[0] - 3, hand[1] + 8], [hand[0] - 6, hand[1] + 30], [pouchC[0] - 9, pouchC[1] - 1]];
  const cordB = staff ? [hand, [hand[0] - 2, hand[1] - 18], [pouchC[0] + 8, pouchC[1] - 5]] : [[hand[0] + 3, hand[1] + 8], [hand[0] + 26, hand[1] + 22], [pouchC[0] + 9, pouchC[1] - 1]];
  if (crude) { // a strip of rag, wide in the middle where the stone sits
    o += P.shape(ribbon(qcurve(cordA[0], [hand[0] + 2, hand[1] + 30], [pouchC[0], pouchC[1] + 6], 11), (u) => 1.8 + 5 * Math.sin(Math.PI * Math.pow(u, 1.6))), { color: RAG, shadow: 0, decor: `<path d="M ${f(pouchC[0] - 6)} ${f(pouchC[1] - 4)} L ${f(pouchC[0] + 3)} ${f(pouchC[1] + 1)}" stroke="${shade(RAG, 0.6)}" stroke-width="1.2"/>` });
    o += P.shape(ribbon(qcurve([pouchC[0] + 2, pouchC[1] + 8], [pouchC[0] + 12, pouchC[1] + 16], [pouchC[0] + 6, pouchC[1] + 24], 7), (u) => 2.2 - 1.6 * u), { color: shade(RAG, 0.92), shadow: 0 });
  } else {
    const cw2 = g >= 2 ? 2.4 : 1.6, cc = g >= 2 ? '#7A5234' : CORD;
    const cdec = g >= 2 ? (pts) => pts.slice(1).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="1" fill="${shade(cc, 0.6)}"/>`).join('') : () => '';
    for (const c of [cordA, cordB]) { const pts = qcurve(c[0], c[1], c[2], 9); o += P.shape(strip(pts, cw2), { color: cc, shadow: 0, side: false, decor: cdec(pts) }); }
    if (s.condition === 'frayed') o += stroke(line([cordB[1], [cordB[1][0] + 5, cordB[1][1] - 3]]), cc, 1) + stroke(line([cordB[1], [cordB[1][0] + 4, cordB[1][1] + 4]]), cc, 1);
    const pw = g >= 2 ? 11 : 9, ph = g >= 2 ? 8 : 6.5;
    o += P.shape(g >= 2 ? poly([[pouchC[0] - pw, pouchC[1]], [pouchC[0], pouchC[1] - ph], [pouchC[0] + pw, pouchC[1]], [pouchC[0], pouchC[1] + ph]]) : ell(pouchC[0], pouchC[1], pw + 4, ph + 2), { color: LEATHER, shadow: 0, decor: g >= 3 ? [-6, -2, 2, 6].map((d) => `<path d="M ${f(pouchC[0] + d - 4)} ${f(pouchC[1] - 6)} L ${f(pouchC[0] + d + 4)} ${f(pouchC[1] + 6)}" stroke="${shade(LEATHER, 0.62)}" stroke-width="1.2"/>`).join('') : '' });
    if (g >= 3 && !staff) o += P.shape(ribbon(qcurve(cordB[2], [pouchC[0] + 14, pouchC[1] + 6], [pouchC[0] + 12, pouchC[1] + 14], 6), (u) => 1.6 + 2 * u), { color: '#C4473D', shadow: 1 }); // the release tassel
  }
  return { svg: staffSvg + o, pouch: pouchC, A: { pts: staff ? [[B.hr[0], (B.hr[1] + hand[1]) / 2]] : [cordA[1], cordB[1]], tips: [], grip: hand, hang: [hand] } };
}
function drawRock(P, kind, M, [cx, cy]) {
  if (kind === 'lump') return P.shape(poly([[cx - 11, cy - 3], [cx - 7, cy - 10], [cx + 3, cy - 11], [cx + 11, cy - 5], [cx + 12, cy + 4], [cx + 5, cy + 11], [cx - 6, cy + 10], [cx - 12, cy + 4]]), { color: M.c, shadow: 0, decor: `<path d="M ${f(cx - 7)} ${f(cy - 10)} L ${f(cx - 2)} ${f(cy - 1)} L ${f(cx + 11)} ${f(cy - 5)} M ${f(cx - 2)} ${f(cy - 1)} L ${f(cx - 6)} ${f(cy + 10)}" fill="none" stroke="${shade(M.c, 0.7)}" stroke-width="1.4"/>` });
  if (kind === 'knapped') return P.shape(poly([[cx - 9, cy - 8], [cx + 1, cy - 11], [cx + 9, cy - 6], [cx + 8, cy + 4], [cx + 1, cy + 17], [cx - 7, cy + 6]]), { color: M.c === MATERIALS.stone.c ? MATERIALS.flint.c : M.c, shadow: 0, decor: [[-6, -4, 4, 6], [3, -7, -1, 9], [-5, 4, 3, 12]].map(([a, b, c2, d]) => `<path d="M ${f(cx + a)} ${f(cy + b)} L ${f(cx + c2)} ${f(cy + d)}" stroke="#FFFFFF" stroke-width="1.1" opacity="0.3"/>`).join('') });
  return P.shape(blob([[cx - 11, cy], [cx - 7, cy - 8.5], [cx + 3, cy - 10], [cx + 10.5, cy - 3], [cx + 9, cy + 7], [cx, cy + 10.5], [cx - 8, cy + 8]], 0.95), { color: M.c, shadow: 0, decor: `<ellipse cx="${f(cx - 4)}" cy="${f(cy - 3)}" rx="4" ry="2.6" fill="#FFFFFF" opacity="0.22"/>` });
}
function drawThrown(P, s, F, M, B, held) {
  const g = gi(s), crude = s.grade === 'crude';
  const [hx0, hy0] = held ? B.hr : [151, 143];
  let o = '', A;
  switch (s.family) {
    case 'rock': {
      // crude: a lump with flat broken faces; plain: a smooth river stone that fits the hand; good: a knapped flint, pointed
      const kind = ['lump', 'pebble', 'knapped'][g] || 'pebble';
      const c = [hx0 + 4, hy0 + 22];
      o += drawRock(P, kind, M, c);
      A = { pts: [], tips: [], head: c, grip: [hx0, hy0] };
      break;
    }
    case 'stars': {
      const star = (cx, cy, a, k = 1) => {
        const pts = [], n = [4, 4, 6, 8][g] || 4, R = (g === 3 ? 9.5 : 10.5) * k, ri = (g === 2 ? 3.6 : g === 3 ? 6 : 3.2) * k;
        if (crude) { // two bent nails crossed and bound
          return P.shape(strip([[cx - R, cy - 2], [cx, cy], [cx + R, cy + 2]].map((p) => rot(p, [cx, cy], a)), 1.8) + ' ' + strip([[cx - 2, cy - R], [cx, cy], [cx + 2, cy + R]].map((p) => rot(p, [cx, cy], a)), 1.8), { color: M.c, shadow: 2 }) + P.shape(circ(cx, cy, 3.2), { color: TWINE, shadow: 1 });
        }
        for (let i = 0; i < n * 2; i++) { const t = a * Math.PI / 180 + i * Math.PI / n, rad = i % 2 ? ri : R; pts.push([cx + Math.cos(t) * rad, cy + Math.sin(t) * rad]); }
        if (g === 3) { // the round star: a disc with blades round it, a hole in the middle
          return P.shape(poly(pts), { color: M.c, shadow: 2, decor: `<circle cx="${f(cx)}" cy="${f(cy)}" r="2.6" fill="${INK}" opacity="0.8"/><circle cx="${f(cx - 2)}" cy="${f(cy - 2)}" r="5.5" fill="#FFFFFF" opacity="0.18"/>` });
        }
        return P.shape(poly(pts), { color: M.c, shadow: 2, decor: `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(g === 2 ? 2.4 : 1.8)}" fill="${INK}" opacity="0.75"/>` });
      };
      const at = [[hx0 - 9, hy0 + 17, 10], [hx0 + 9, hy0 + 22, 30], [hx0 + 22, hy0 + 8, 5]];
      for (const [x, y, a] of at.slice().reverse()) o += star(x, y, a);
      A = { pts: [], tips: [], head: [hx0 + 8, hy0 + 18], grip: [hx0, hy0] };
      break;
    }
    case 'bolas': {
      const knot = [hx0 + 2, hy0 + 8], ends = [[hx0 - 14, hy0 + 44], [hx0 + 10, hy0 + 52], [hx0 + 30, hy0 + 38]].slice(0, crude ? 2 : 3);
      const chain = g >= 3;
      for (const e of ends) { const pts = qcurve(knot, lerpP(knot, e, 0.5).map((v, i) => v + (i ? 2 : 0)), e, 9);
        o += chain ? pts.filter((_, i) => i % 2 === 1).map(([x, y]) => P.shape(ell(x, y, 2.6, 3.2), { color: '#8E949E', shadow: 1, catch: false })).join('') : P.shape(strip(pts, g >= 2 ? 1.9 : 1.6), { color: crude ? TWINE : CORD, shadow: 0, side: false, catch: false }); }
      for (const e of ends) {
        if (crude) o += P.shape(blob([[e[0] - 7, e[1] - 3], [e[0] - 2, e[1] - 8], [e[0] + 6, e[1] - 5], [e[0] + 7, e[1] + 3], [e[0] + 1, e[1] + 8], [e[0] - 6, e[1] + 5]], 0.9), { color: RAG, shadow: 0, decor: `<path d="M ${f(e[0] - 6)} ${f(e[1] - 2)} L ${f(e[0] + 5)} ${f(e[1] + 4)}" stroke="${shade(RAG, 0.6)}" stroke-width="1.2"/>` }) + P.shape(circ(e[0], e[1] - 7, 2.4), { color: TWINE, shadow: 1 });
        else if (g === 1) o += P.shape(blob([[e[0] - 7, e[1]], [e[0], e[1] - 7.5], [e[0] + 7, e[1]], [e[0], e[1] + 7.5]], 1.1), { color: LEATHER, shadow: 0, decor: `<path d="M ${f(e[0] - 7)} ${f(e[1])} H ${f(e[0] + 7)}" stroke="${shade(LEATHER, 0.6)}" stroke-width="1.2"/>` });
        else if (g === 2) o += P.shape(circ(e[0], e[1], 7), { color: '#8E949E', shadow: 0, decor: `<circle cx="${f(e[0] - 2.2)}" cy="${f(e[1] - 2.2)}" r="2.2" fill="#FFFFFF" opacity="0.35"/>` });
        else { const pts = []; for (let i = 0; i < 16; i++) { const t = i * Math.PI / 8, rad = i % 2 ? 6.4 : 10; pts.push([e[0] + Math.cos(t) * rad, e[1] + Math.sin(t) * rad]); } o += P.shape(poly(pts), { color: '#8E949E', shadow: 0 }); }
      }
      o += P.shape(circ(knot[0], knot[1], 4.2), { color: chain ? '#8E949E' : TWINE, shadow: 1 });
      A = { pts: [], tips: ends, head: null, grip: knot };
      break;
    }
    case 'boomerang': {
      // the elbow in the fist; one arm back and out, the other forward
      const E = [hx0 + 3, hy0 + 6];
      let arms;
      if (g === 4) arms = [[[E[0] - 4, E[1] - 30]], [[E[0] + 30, E[1] + 2]], [[E[0] + 2, E[1] + 32]], [[E[0] - 28, E[1] + 2]]]; // four arms, a cross
      else if (g === 3) arms = [[[E[0] + 26, E[1] - 18], [E[0] + 33, E[1] - 26]], [[E[0] + 12, E[1] + 26], [E[0] + 10, E[1] + 46], [E[0] + 2, E[1] + 50]]]; // hooked (a 7)
      else arms = [[[E[0] + 16, E[1] - 14], [E[0] + 32, E[1] - 20]], [[E[0] + 14, E[1] + 18], [E[0] + 22, E[1] + 38]]];
      const W = crude ? 4 : g >= 2 ? 6 : 5.2;
      let d = '';
      for (const arm of arms) { const pts = [E, ...arm]; const sp = pts.length === 2 ? [E, lerpP(E, arm[0], 0.5), arm[0]] : qcurve(E, pts[1], pts[2], 9).concat(pts[3] ? [pts[3]] : []);
        const sp2 = crude ? sp.map(([x, y], i) => [x + Math.sin(i * 2.1) * 1.1, y + Math.cos(i * 1.3) * 1.1]) : sp;
        d += ribbon(sp2, (u) => W * (1 - 0.35 * u) * (g === 4 ? 1.1 : 1)) + ' '; }
      let dec = '';
      if (crude || M.bark) dec += [[E[0] + 10, E[1] - 8], [E[0] + 16, E[1] + 24]].map(([x, y]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="2" ry="1.4" fill="${shade(M.c, 0.6)}"/>`).join('');
      if (s.deco.includes('carved') || g === 2) dec += [[E[0] + 18, E[1] - 12], [E[0] + 26, E[1] - 16], [E[0] + 15, E[1] + 22], [E[0] + 19, E[1] + 30]].map(([x, y]) => `<path d="M ${f(x - 2.5)} ${f(y - 2.5)} L ${f(x + 2.5)} ${f(y + 2.5)} M ${f(x + 2.5)} ${f(y - 2.5)} L ${f(x - 2.5)} ${f(y + 2.5)}" stroke="${shade(M.c, 0.5)}" stroke-width="1.3"/>`).join('');
      o += P.shape(d, { color: M.c, shadow: 0, decor: dec });
      if (g >= 4) o += P.shape(circ(E[0] + 1, E[1] + 1, 6), { color: GILT, shadow: 1.5 });
      if (g === 3 || s.deco.includes('gilt')) for (const arm of arms) { const p = arm[arm.length - 1]; o += P.shape(circ(p[0], p[1], 4), { color: s.deco.includes('gilt') ? GILT : '#9AA2AE', shadow: 1.5 }); }
      const tips = arms.map((a2) => a2[a2.length - 1]);
      A = { pts: arms.map((a2) => lerpP(E, a2[0], 0.6)), tips, head: null, grip: E, hang: tips };
      break;
    }
    case 'chakram': {
      const C = [hx0 + 14, hy0 + 30], R = 21, w = g >= 2 ? 5.5 : 4.5;
      let d = circ(C[0], C[1], R + w) + ' ' + `M ${f(C[0] - R + w)} ${f(C[1])} A ${f(R - w)} ${f(R - w)} 0 1 0 ${f(C[0] + R - w)} ${f(C[1])} A ${f(R - w)} ${f(R - w)} 0 1 0 ${f(C[0] - R + w)} ${f(C[1])} Z`;
      if (g >= 2) { const pts = []; const n = 14; for (let i = 0; i < n * 2; i++) { const t = i * Math.PI / n, rad = i % 2 ? R + w : R + w + 5; pts.push([C[0] + Math.cos(t) * rad, C[1] + Math.sin(t) * rad]); }
        d = poly(pts) + ' ' + `M ${f(C[0] - R + w)} ${f(C[1])} A ${f(R - w)} ${f(R - w)} 0 1 0 ${f(C[0] + R - w)} ${f(C[1])} A ${f(R - w)} ${f(R - w)} 0 1 0 ${f(C[0] - R + w)} ${f(C[1])} Z`; }
      o += P.shape(d, { color: M.c, shadow: 0, rule: 'evenodd', decor: `<circle cx="${f(C[0])}" cy="${f(C[1])}" r="${f(R)}" fill="none" stroke="#FFFFFF" stroke-width="1.4" opacity="0.35"/>` });
      if (g >= 3) { o += P.shape(rr(C[0], C[1], 5, (R - w) * 2 + 3, 2) + ' ' + rr(C[0], C[1], (R - w) * 2 + 3, 5, 2), { color: M.c, shadow: 1.5 }); o += P.shape(circ(C[0], C[1], 5), { color: GILT, shadow: 1.5 }); }
      A = { pts: [[C[0] - R, C[1]], [C[0], C[1] + R], [C[0] + R, C[1]]], tips: [[C[0] + R * 0.7, C[1] - R * 0.7], [C[0] - R * 0.7, C[1] + R * 0.7]], head: null, grip: [hx0, hy0], hang: [[C[0], C[1] + R + 4]] };
      break;
    }
  }
  return { svg: o, A };
}
function drawPipe(P, s, M, held) {
  const g = gi(s), crude = s.grade === 'crude', X = 100, y0 = g >= 3 ? 146 : 150, y1 = g >= 3 ? 210 : 206;
  const w = g >= 2 ? 4.2 : 3.6;
  const sp = Array.from({ length: 9 }, (_, i) => [X + (crude ? Math.sin(i * 1.9) * 1.2 : 0), lerp(y0, y1, i / 8)]);
  let dec = '';
  if (M.nodes || crude) for (let y = y0 + 9; y < y1; y += crude ? 11 : 16) dec += `<path d="M ${f(X - w)} ${f(y)} H ${f(X + w)}" stroke="${shade(M.c, 0.65)}" stroke-width="1.8"/>`;
  if (s.deco.includes('carved')) for (let y = y0 + 14; y < y1 - 6; y += 6) dec += `<path d="M ${f(X - w)} ${f(y)} L ${f(X)} ${f(y + 3)} L ${f(X + w)} ${f(y)}" fill="none" stroke="${shade(M.c, 0.55)}" stroke-width="1.1"/>`;
  if (s.condition === 'cracked') dec += `<path d="M ${f(X - 1)} ${f(y0 + 30)} L ${f(X + 1.5)} ${f(y0 + 36)} L ${f(X - 1)} ${f(y0 + 42)}" stroke="${INK}" stroke-width="1.3" fill="none"/>`;
  let o = P.shape(ribbon(sp, (u) => w * (crude ? 1 + 0.15 * Math.sin(u * 20) : 1)), { color: M.c, shadow: 0, decor: dec });
  o += P.shape(circ(X, y1 - 1, w * 0.55), { fill: INK, shadow: 0, side: false, op: 0.85, catch: false }); // the bore at the muzzle
  if (g >= 2) o += P.shape(rr(X, y0 + 4, w * 2 + 4, 8, 3), { color: s.deco.includes('gilt') ? GILT : HORNCAP, shadow: 1.5 }); // a mouthpiece
  if (g >= 3) { o += P.shape(blob([[X - 2.5, y1 - 14], [X, y1 - 19], [X + 2.5, y1 - 14]]), { color: '#9AA2AE', shadow: 1.5 }); for (const y of [y0 + 26, y1 - 24]) o += P.shape(rr(X, y, w * 2 + 3, 4, 1.5), { color: '#9AA2AE', shadow: 1.5 }); }
  if (s.deco.includes('wrap')) for (const y of [y0 + 36, y0 + 44]) o += P.shape(rr(X, y, w * 2 + 3, 5, 2), { color: '#C4473D', shadow: 1.5 });
  return { svg: o, A: { pts: [[X, y0 + 20], [X, y0 + 34], [X, y1 - 14]], tips: [[X, y1]], head: null, grip: [X, y0 + 18], hang: [[X, y0 + 28]] } };
}

// ---------------------------------------------------------------- putting a piece together
// Returns the pieces: armL (drawn in the left arm group), armR, the pivots, defs. held = on a figure (string drawn
// back, fists drawn); otherwise the item alone, laid where it would be held.
export function rangedParts(specIn, folkSpec = {}, { held = true, pre = 'rg' } = {}) {
  const s = normal(specIn), F = FAMILIES[s.family], M = MATERIALS[s.material], B = BUILDS[folkNormal(folkSpec).body] || BUILDS.average;
  const P = new Pen(pre);
  let armL = '', armR = '', A = null, ghost = '';
  const ammo = s.ammo;
  const fx = (A2, base) => (s.school ? FX[s.school](P, A2, base) : '');
  const ammoFx = (head) => (ammo && ammo.school && head ? FX[ammo.school](P, { pts: [], tips: [], head }) : '');
  switch (F.pose) {
    case 'bow': {
      const r = drawBow(P, s, F, M, held);
      const a = ammo && ammo.family === 'arrow' ? ammo : { family: 'arrow', head: 'field' };
      const tipY = Math.min(208, r.grip[1] + 22);
      let arrow = '';
      if (held && s.condition !== 'snapped') arrow = drawArrow(P, a, 100, r.nockY - 2, tipY, { fletch: false });
      if (!held && ammo) arrow = drawArrow(P, a, 100, r.grip[1] - 40, tipY, { fletch: true });
      A = { ...r.A, head: (held || ammo) && s.condition !== 'snapped' ? [100, tipY - 6] : null };
      ghost = r.svg;
      armL = r.svg + decoAt(P, s, r.A, M);
      // the bow fist on the grip, the arrow and the drawing fist on the string
      if (held) armL += fist(P, B, r.grip[0], r.grip[1] - 0.5, 0);
      armR = arrow + ammoFx(arrow ? [100, tipY - 6] : null) + (held ? fist(P, B, 100, r.nockY + 1, 0) : '');
      break;
    }
    case 'xbow1': case 'xbow2': {
      const r = drawXbow(P, s, F, M, held);
      const a = ammo && ammo.family === 'bolt' ? ammo : { family: 'bolt', head: 'quarrel' };
      const bolt = s.condition === 'snapped' ? '' : drawBolt(P, a, F.xb.x, r.nut[1] - 4, F.xb.front + 6, { fletch: true });
      A = { ...r.A, head: s.condition === 'snapped' ? null : [F.xb.x, F.xb.front] };
      ghost = r.svg;
      let hands = '';
      if (held) {
        if (F.pose === 'xbow2') { const dx = F.xb.magazine ? 21 : 13; hands += fist(P, B, F.xb.x - dx, F.xb.butt + 50, 90) + fist(P, B, F.xb.x + dx, F.xb.butt + 50, 90); } // the repeater's fists either side of its box
        else hands += fist(P, B, F.xb.x, F.xb.butt + 4, 0);
      }
      armR = r.svg + bolt + ammoFx(A.head) + decoAt(P, s, r.A, M) + hands;
      break;
    }
    case 'slingshot': {
      const r = drawSlingshot(P, s, M, held);
      const a = ammo && ammo.family === 'shot' ? ammo : { family: 'shot', head: 'pebble' };
      const shot = drawShot(P, a, r.pouch[0], r.pouch[1] + 1, 0.7);
      ghost = r.svg;
      A = { ...r.A, head: [r.pouch[0], r.pouch[1]] };
      armL = r.svg + decoAt(P, s, r.A, M) + (held ? fist(P, B, 100, 180, 0) : '');
      armR = shot.svg + ammoFx(shot.head) + (held ? fist(P, B, 100, r.pouch[1] - 6, 0) : '');
      break;
    }
    case 'sling': case 'staffsling': {
      const r = drawSling(P, s, M, B, held, F.pose === 'staffsling');
      const a = ammo && ammo.family === 'shot' ? ammo : { family: 'shot', head: s.grade === 'fine' ? 'lead' : 'pebble' };
      const shot = drawShot(P, a, r.pouch[0], r.pouch[1], s.grade === 'crude' ? 0.85 : 0.95);
      ghost = r.svg;
      A = { ...r.A, head: r.pouch };
      armR = r.svg + shot.svg + ammoFx(shot.head) + decoAt(P, s, r.A, M) + (held ? fist(P, B, B.hr[0], B.hr[1], B.hr[2]) : '');
      if (F.pose === 'staffsling' && held) armR += fist(P, B, B.hr[0] + 1, B.hr[1] + 22, 0);
      break;
    }
    case 'fist': {
      const r = drawThrown(P, s, F, M, B, held);
      ghost = r.svg; A = r.A;
      const order = s.family === 'chakram' || s.family === 'boomerang' || s.family === 'bolas' || s.family === 'rock';
      armR = order ? r.svg + decoAt(P, s, r.A, M) + (held ? fist(P, B, B.hr[0], B.hr[1], B.hr[2]) : '') : (held ? fist(P, B, B.hr[0], B.hr[1], B.hr[2]) : '') + r.svg + decoAt(P, s, r.A, M);
      break;
    }
    case 'pipe': {
      const r = drawPipe(P, s, M, held);
      ghost = r.svg; A = r.A;
      armR = r.svg + decoAt(P, s, r.A, M) + (held ? fist(P, B, 88, 168, 90) + fist(P, B, 112, 172, 90) : '');
      break;
    }
  }
  const touch = s.school ? fx(A, ghost) : '';
  // the touch rides on the hand that holds the weapon's body
  if (F.pose === 'bow' || F.pose === 'slingshot') armL += touch; else armR += touch;
  const lifted = F.pose === 'bow' || F.pose === 'slingshot'; // both fists move
  // long things that start under the chin (crossbow stocks, the blowpipe) are drawn before the body, as the
  // Crossbowman's crossbow is, so the head covers their back end
  return { s, defs: P.defs.join('\n'), armL, armR, both: lifted || F.pose === 'pipe' || F.pose === 'xbow2', under: F.pose === 'pipe' || F.pose === 'xbow1' || F.pose === 'xbow2' };
}

// the item alone (a hero-box SVG: #sprite holds it, no figure, no fists)
export function rangedSvg(spec, { pre = 'rg' } = {}) {
  const p = rangedParts(spec, {}, { held: false, pre });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- ${describeRanged(p.s)} (round 24, lane a24-ranged; made by js/gear-ranged.js) -->\n<defs>\n${p.defs}\n</defs>\n<g id="sprite">\n<g id="arm-l">${p.armL}</g>\n<g id="arm-r">${p.armR}</g>\n</g>\n</svg>\n`;
}
// the plain person holding it: folkSvg with its two fists swapped for the gear's (the gear draws its own fists)
export function rangedOnFolk(spec, folkSpec = {}, { pre = 'rg' } = {}) {
  const fs = folkNormal(folkSpec), B = BUILDS[fs.body] || BUILDS.average;
  const p = rangedParts(spec, fs, { held: true, pre });
  let svg = folkSvg(fs);
  const T = B.scale ? ` transform="translate(100 104) scale(${B.scale}) translate(-100 -104)"` : '';
  const i = svg.indexOf('<g id="arm-l"'), j = svg.lastIndexOf('</g>\n</svg>');
  // the fist the gear leaves free is the folk's own (kept as it was)
  const folkArms = svg.slice(i, j), restR = folkArms.slice(folkArms.indexOf('<g id="arm-r"')), restL = folkArms.slice(0, folkArms.indexOf('<g id="arm-r"'));
  const L = p.armL ? `<g id="arm-l" data-pivot="${B.pl.join(' ')}"${T}><!-- ${p.s.family}: the hand on the weapon's body -->${p.armL}</g>\n` : p.both ? '' : restL;
  const R = `<g id="arm-r" data-pivot="${B.pr.join(' ')}"${T}><!-- ${p.s.family} -->${p.armR}</g>\n`;
  svg = svg.slice(0, i) + (p.under ? '' : L + R) + svg.slice(j);
  if (p.under) { const b = svg.indexOf('<g id="body"'); svg = svg.slice(0, b) + L + R + svg.slice(b); }
  svg = svg.replace('</defs>', p.defs + '\n</defs>').replace('<!-- FOLK', `<!-- HOLDS ${describeRanged(p.s)} (js/gear-ranged.js). FOLK`);
  return svg;
}
export function describeRanged(s) {
  s = normal(s); const F = FAMILIES[s.family];
  return [GRADE_NAMES[s.grade], F.name.toLowerCase().includes(MATERIALS[s.material].name.toLowerCase()) ? '' : MATERIALS[s.material].name.toLowerCase(), F.name.toLowerCase(), s.condition !== 'sound' ? `(${CONDITIONS[s.condition].toLowerCase()})` : '', s.deco.length ? 'with ' + s.deco.map((d) => DECOS[d].toLowerCase()).join(', ') : '', ].filter(Boolean).join(' ') + (s.school ? `, ${SCHOOLS[s.school].toLowerCase()} touch` : '');
}

// ammunition alone, lying along +y (nock at the top), with its school touch at the head
export function ammoSvg(a, { pre = 'am', flat = false } = {}) {
  const P = new Pen(pre); let o = '', head = null;
  if (a.family === 'arrow') { o = drawArrow(P, a, 100, 54, 176, { fletch: true }); head = [100, 170]; }
  else if (a.family === 'bolt') { o = drawBolt(P, a, 100, 70, 160, { fletch: true }); head = [100, 154]; }
  else { const r = drawShot(P, a, 100, 100, 2.6); o = r.svg; head = r.head; }
  if (a.school && FX[a.school]) o += FX[a.school](P, { pts: [], tips: [], head });
  if (flat) o = `<g transform="rotate(-90 100 100)">${o}</g>`; // lying across, the head to the right
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<defs>\n${P.defs.join('\n')}\n</defs>\n<g id="sprite">\n${o}\n</g>\n</svg>\n`;
}
