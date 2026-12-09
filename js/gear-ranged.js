// Ranged weapons and their ammunition. Round 24 (lane a24-ranged) made the pool; round 25 (lane r25-ranged) redid it
// after the designer's review ("go back through everything and do it right ... Compare to already approved work").
// For the planned unit creator (docs/creator22.md, creator22b.md): a weapon is family + material + grade + condition +
// decoration, and the ammunition (arrow, bolt, stone) is its own item. Nothing in the game uses this yet.
//
// What round 25 changed (docs/r25-ranged.md has every comment and the answer to it):
//   - the ammunition is its own part, `#ammo`, with its OWN outline on the weapon (data-ink="own": js/parts.js inks it
//     over what is under it) that rides with the drawing hand (data-follow="arm-r"). The designer: "arrows/ammo should
//     be seperate/ rendered with own outline on weapon".
//   - arrows are built on the game's own arrow (js/fx.js drawProjectile: a chevron fletch, a slim shaft, a triangle head,
//     in its proportions and colours), drawn bigger; bolts have no tail and are shorter; stones are bigger.
//   - bows start from the Archer's bow curve; every grip, cap, band and finial is laid along the limb it sits on (built
//     from the limb's own spine and tangent), so nothing sits crooked or floats.
//   - crossbows start from the Crossbowman's: the string almost straight just behind the prod, a big bolt on the stock.
//   - throwing stars are the Ninja's star, one in the fist, at his size.
//   - no school touches baked in (no flames, sparkles, drips): fxAnchor(spec, build) says where an animated effect
//     attaches instead (the casters lane draws the effects). No line highlights or shine on matte things.
//
// Seen from above (front = +y, the 220 box centred at 100,100, like every hero). No outline in the file: js/parts.js
// adds it. No DOM.
//
//   rangedSvg(spec)              the item alone, in the place it is held (a hero-box SVG, no figure, no fists)
//   rangedOnFolk(spec, folk)     the plain person (js/folk.js) holding it
//   rangedParts(spec, folk)      { defs, armL, armR, ammo, ... } pieces to drop into another figure
//   ammoSvg(ammo, { flat })      an arrow, bolt or stone alone
//   fxAnchor(spec, build)        { line: [[x0,y0],[x1,y1]], point: [x,y] } where an effect sits on the held weapon
//   spec = { family, grade, material, condition, deco: [..], ammo: { family: 'arrow'|'bolt'|'shot', head, fletch } }
import { shade, light, folkSvg, normal as folkNormal } from './folk.js';

// ---------------------------------------------------------------- small geometry
const f = (v) => String(Math.round(v * 10) / 10);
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
// a closed outline with some corners kept sharp-ish: a polygon with each corner rounded by radius r (so the grown
// outline stays smooth round points; the designer: "Why outline pixelated")
function roundPoly(pts, r = 1.2) {
  pts = cw(pts); const n = pts.length; let d = '';
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, db = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, k = Math.min(r, da / 2.2, db / 2.2);
    const p1 = [p[0] + (a[0] - p[0]) / da * k, p[1] + (a[1] - p[1]) / da * k], p2 = [p[0] + (b[0] - p[0]) / db * k, p[1] + (b[1] - p[1]) / db * k];
    d += (i ? ' L ' : 'M ') + `${f(p1[0])} ${f(p1[1])} Q ${f(p[0])} ${f(p[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
function ribbon(spine, wAt, t = 0.85) { // a strip along a spine, half-width wAt(u), u 0..1 along it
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
const cubic = (p0, p1, p2, p3, n) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), u = 1 - t; return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]); });
const line = (pts) => 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ');
const stroke = (d, col, w, o = {}) => `<path${o.id ? ` id="${o.id}"` : ''} d="${d}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
const rot = (p, c, a) => { const r = a * Math.PI / 180, s = Math.sin(r), k = Math.cos(r), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; };
const frame = (x, y, a = 0) => `translate(${f(x)} ${f(y)}) rotate(${f(a)})`;
const INK = '#2B2230';
// a point and its unit tangent along a polyline at index i
const tangentAt = (pts, i) => { const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
// a run of a spine (indices i0..i1, either order), for bands and caps that lie along it
const run = (pts, i0, i1) => (i0 <= i1 ? pts.slice(i0, i1 + 1) : pts.slice(i1, i0 + 1).reverse());

// ---------------------------------------------------------------- the painter (js/folk.js's Sprite, for pieces)
// Every shape: a top-left-lit fill and a darker right side (the heroes' painting), and a contact shadow that falls only
// on the shapes of this item drawn before it (clipped to them, so it never widens the outline). No highlights.
class Pen {
  constructor(pre = 'rg') { this.pre = pre; this.defs = []; this.cache = new Map(); this.n = 0; this.under = []; }
  id(k = 's') { return `${this.pre}${k}${++this.n}`; }
  grad(c, kind) {
    const key = c + kind; if (this.cache.has(key)) return this.cache.get(key);
    const i = `${this.pre}g${this.cache.size + 1}`;
    if (kind === 'fill') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.1)}"/><stop offset="1" stop-color="${shade(c, 0.86)}"/></linearGradient>`);
    else if (kind === 'side') { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" x1="0.45" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.42"/></linearGradient>`); }
    // across a long thing (a bow's whole span), lit from the left as the Archer's gWood: light, the colour, darker
    else if (kind === 'across') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${light(c, 1.14)}"/><stop offset="0.5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, 0.8)}"/></linearGradient>`);
    this.cache.set(key, i); return i;
  }
  // o: color | fill; across (a span-long gradient); T; shadow (how far down the contact shadow falls, 0 none); side;
  // decor (painted on, clipped inside the shape); catch (later shadows may fall on it)
  shape(d, o = {}) {
    const { color = null, fill = null, T = '', shadow = 3, sop = 0.3, side = true, decor = '', rule = null, op = null, across = false } = o;
    const sid = this.id(), tr = T ? ` transform="${T}"` : '', fr = rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : '', ow = op != null ? ` opacity="${op}"` : '';
    this.defs.push(`<path id="${sid}" d="${d}"${fr}/>`);
    let s = '';
    if (shadow && this.under.length) {
      const cid = this.id('u');
      this.defs.push(`<clipPath id="${cid}">${this.under.map(([id, t]) => `<use href="#${id}"${t ? ` transform="${t}"` : ''}/>`).join('')}</clipPath>`);
      s += `<g clip-path="url(#${cid})"><use href="#${sid}" transform="translate(0 ${shadow}) ${T}" fill="${INK}" opacity="${sop}"/></g>`;
    }
    s += `<use href="#${sid}"${tr} fill="${fill || `url(#${this.grad(color, across ? 'across' : 'fill')})`}"${ow}/>`;
    if (side && color && !across) s += `<use href="#${sid}"${tr} fill="url(#${this.grad(color, 'side')})"${ow}/>`;
    if (decor) { const cid = this.id('c'); this.defs.push(`<clipPath id="${cid}"><use href="#${sid}"${tr}/></clipPath>`); s += `<g clip-path="url(#${cid})">${T ? `<g transform="${T}">${decor}</g>` : decor}</g>`; }
    if (o.catch !== false) this.under.push([sid, T]);
    return s;
  }
  // a new part: shadows from it fall only on what is in it (the ammo, with its own outline, casts none on the weapon)
  fresh() { this.under = []; }
}

// ---------------------------------------------------------------- materials (their own axis, never a grade)
export const MATERIALS = {
  stick: { name: 'Green stick', c: '#8E6B45', bark: true },
  ash: { name: 'Ash', c: '#D2A46C' },
  elm: { name: 'Elm', c: '#B57944' }, // the Archer's own wood
  yew: { name: 'Yew', c: '#C0703F', back: '#E8CFA0' }, // heartwood belly, a pale sapwood back: two tones on the limb
  hickory: { name: 'Hickory', c: '#8A5C38' },
  blackwood: { name: 'Blackwood', c: '#4E4049' },
  bamboo: { name: 'Bamboo', c: '#CDBB6A', nodes: true },
  bone: { name: 'Bone', c: '#E2D8BE' },
  horn: { name: 'Horn', c: '#5E4C44', back: '#C9A877' }, // dark horn belly, a pale sinew back
  bronze: { name: 'Bronze', c: '#C98A45', metal: true },
  iron: { name: 'Iron', c: '#8E949E', metal: true },
  steel: { name: 'Steel', c: '#BCC3CE', metal: true },
  stone: { name: 'Stone', c: '#A39C94' },
  flint: { name: 'Flint', c: '#6F6874' },
  lead: { name: 'Lead', c: '#8A90A0', metal: true },
  clay: { name: 'Clay', c: '#C47B52' },
};
const LEATHER = '#8A552C', RAG = '#C6AD82', TWINE = '#C9B48A', CORD = '#8A6040', HORNCAP = '#EADDBF', GILT = '#E9AE3A', STRING = '#FFF8E8', IRON = '#8E949E';
// the game's arrow (js/fx.js drawProjectile, the default case): its colours
const SHAFT = '#C99A6A', FEATHER = '#F1E8DA', POINT = '#DCE0E6';

export const GRADES = ['crude', 'plain', 'good', 'fine', 'master'];
export const GRADE_NAMES = { crude: 'Crude', plain: 'Plain', good: 'Good', fine: 'Fine', master: 'Masterwork' };
export const CONDITIONS = { sound: 'Sound', cracked: 'Cracked', frayed: 'Frayed string', splinted: 'Splinted', snapped: 'Snapped' };
export const DECOS = { wrap: 'Cloth wraps', carved: 'Carvings', feathers: 'Feathers', beads: 'Beads', gilt: 'Gilt caps', fur: 'Fur grip' };

// ---------------------------------------------------------------- the families
// bow: the half spine from the grip (100, gy) to the left tip (100 - hs, ty) as the Archer's curve (k1: how far the
// grip's flat runs, k2: where the bend sits), thickness wG at the grip, wT at the tips; rec: a forward flick at the tips
// (recurve), ear: a stiff straight ear (horn bow). Every bow's string runs at about y 146, under the chin, so the
// drawing hand sits where the Archer's does whatever the bow.
export const FAMILIES = {
  crudebow: { name: 'Crude bow', kind: 'bow', grades: ['crude'], mat: 'stick', bow: { hs: 64, ty: 146, gy: 186, k1: 0.4, k2: [0.85, 0.66], wG: 8.4, wT: 5.4 } },
  selfbow: { name: 'Self bow', kind: 'bow', grades: ['crude', 'plain', 'good', 'fine', 'master'], mat: 'elm', crudeMat: 'stick', bow: { hs: 68, ty: 144, gy: 188, k1: 0.42, k2: [0.86, 0.7], wG: 9, wT: 5 } },
  shortbow: { name: 'Short bow', kind: 'bow', grades: ['crude', 'plain', 'good', 'fine', 'master'], mat: 'ash', crudeMat: 'stick', bow: { hs: 52, ty: 146, gy: 192, k1: 0.3, k2: [0.98, 0.62], wG: 9.6, wT: 5.4 } },
  longbow: { name: 'Longbow', kind: 'bow', grades: ['plain', 'good', 'fine', 'master'], mat: 'yew', bow: { hs: 90, ty: 142, gy: 184, k1: 0.45, k2: [0.86, 0.72], wG: 8.6, wT: 4.4 } },
  recurve: { name: 'Recurve bow', kind: 'bow', grades: ['plain', 'good', 'fine', 'master'], mat: 'ash', bow: { hs: 62, ty: 140, gy: 188, k1: 0.42, k2: [0.9, 0.62], wG: 9, wT: 4.8, rec: 1 } },
  hornbow: { name: 'Horn bow', kind: 'bow', grades: ['good', 'fine', 'master'], mat: 'horn', bow: { hs: 58, ty: 140, gy: 186, k1: 0.3, k2: [0.92, 0.55], wG: 10, wT: 6, ear: 1 } },
  // crossbows: the stock along the aim (x), its butt and front end, the prod across the front (py, half span hs,
  // thickness pw), the fists on the stock (fy)
  handxbow: { name: 'Hand crossbow', kind: 'xbow', grades: ['plain', 'good', 'fine', 'master'], mat: 'hickory', xb: { x: 150, butt: 142, front: 196, sw: 11, py: 186, hs: 34, pw: 8, one: true } },
  lightxbow: { name: 'Light crossbow', kind: 'xbow', grades: ['crude', 'plain', 'good', 'fine'], mat: 'ash', xb: { x: 114, butt: 106, front: 200, sw: 14, py: 190, hs: 50, pw: 9, fy: 160 } },
  heavyxbow: { name: 'Heavy crossbow', kind: 'xbow', grades: ['plain', 'good', 'fine', 'master'], mat: 'elm', prod: 'steel', xb: { x: 114, butt: 104, front: 202, sw: 18, py: 192, hs: 60, pw: 11, fy: 160 } },
  // slings and stones: the designer's base weapons (the rock and the slingshot) first
  rock: { name: 'Rock', kind: 'rock', grades: ['crude', 'plain', 'good'], mat: 'stone' },
  slingshot: { name: 'Slingshot', kind: 'slingshot', grades: ['crude', 'plain', 'good', 'fine', 'master'], mat: 'ash', crudeMat: 'stick' },
  sling: { name: 'Sling', kind: 'sling', grades: ['crude', 'plain', 'fine'], mat: 'stone' },
  // thrown and blown
  stars: { name: 'Throwing stars', kind: 'stars', grades: ['crude', 'plain', 'good', 'fine'], mat: 'steel' }, // (the Ninja's pale steel)
  bolas: { name: 'Bolas', kind: 'bolas', grades: ['crude', 'plain', 'good', 'fine'], mat: 'stone' },
  boomerang: { name: 'Boomerang', kind: 'boomerang', grades: ['crude', 'plain', 'good', 'fine'], mat: 'ash', crudeMat: 'stick' },
  chakram: { name: 'Chakram', kind: 'chakram', grades: ['plain', 'fine'], mat: 'steel' },
  blowpipe: { name: 'Blowpipe', kind: 'pipe', grades: ['crude', 'plain', 'good', 'fine'], mat: 'bamboo' },
};
// ammunition: its own items. Heads are drawn in the game arrow's frame (js/fx.js: x along it from -22 at the fletch's
// back to 17 at the point, y across), then laid along +y.
export const ARROWS = {
  field: { name: 'Field point', note: 'the game arrow\'s own head' }, crude: { name: 'Flint arrow', note: 'a knapped flint, lashed on' },
  broadhead: { name: 'Broadhead', note: 'a wide flat blade' }, bodkin: { name: 'Bodkin', note: 'a long narrow spike' },
  barbed: { name: 'Barbed', note: 'two barbs hooked back' }, swallow: { name: 'Swallowtail', note: 'a forked head' },
  blunt: { name: 'Bird blunt', note: 'a round wooden knob' }, whistle: { name: 'Whistler', note: 'a bone bulb with holes' },
  pitch: { name: 'Pitch arrow', note: 'a rag wad for a fire effect' },
};
export const FLETCH = { plain: 'Shield cut', long: 'Long flight', barred: 'Barred hawk', round: 'Round cut', crude: 'Torn feather' };
export const BOLTS = {
  quarrel: { name: 'Quarrel', note: 'a square pyramid head' }, broad: { name: 'Broad bolt', note: 'a wide head' },
  barbed: { name: 'Barbed bolt', note: 'barbs back' }, blunt: { name: 'Blunt bolt', note: 'a fat iron knob' },
};
export const SHOT = {
  pebble: { name: 'River pebble' }, flint: { name: 'Flint chip' }, lead: { name: 'Lead bullet' },
  clay: { name: 'Clay ball' }, firepot: { name: 'Fire pot', note: 'a clay pot with a wick, for a fire effect' },
};

export function normal(spec = {}) {
  const s = { family: 'selfbow', condition: 'sound', deco: [], ...spec };
  if (!FAMILIES[s.family]) s.family = 'selfbow';
  const F = FAMILIES[s.family];
  if (!GRADES.includes(s.grade)) s.grade = F.grades.includes('plain') ? 'plain' : F.grades[0];
  if (!MATERIALS[s.material]) s.material = (s.grade === 'crude' && F.crudeMat) || F.mat;
  if (!CONDITIONS[s.condition]) s.condition = 'sound';
  s.deco = (Array.isArray(s.deco) ? s.deco : []).filter((d) => DECOS[d]);
  delete s.school; // (round 25: no baked school touches; fxAnchor says where an effect goes)
  return s;
}
export const rangedKey = (spec) => { const s = normal(spec); return [s.family, s.grade, s.material, s.condition, s.deco.join('+'), s.ammo ? ammoKey(s.ammo) : ''].join('.'); };
export function parseRangedKey(key) { const p = String(key).split('.'); return normal({ family: p[0], grade: p[1], material: p[2], condition: p[3], deco: (p[4] || '').split('+').filter(Boolean), ammo: p[5] ? parseAmmoKey(p[5]) : undefined }); }
const ammoKey = (a) => [a.family, a.head, a.fletch || ''].join('~');
const parseAmmoKey = (k) => { const p = k.split('~'); return { family: p[0], head: p[1], fletch: p[2] || undefined }; };
const gi = (s) => GRADES.indexOf(s.grade);

// ---------------------------------------------------------------- the fist (the folk fist, any build)
// [w, h] per build and where each build's fists sit at rest (js/folk.js bodyOf: hand, hl, hr, pl, pr, scale)
const BUILDS = {
  average: { hand: [24, 21], hl: [49, 148, 6], hr: [151, 143, -6], pl: [46, 108], pr: [154, 108] },
  skinny: { hand: [20, 18], hl: [51, 141, 8], hr: [149, 137, -8], pl: [48, 104], pr: [152, 104] },
  fat: { hand: [26, 23], hl: [26, 148, 14], hr: [174, 146, -14], pl: [34, 112], pr: [166, 112] },
  brute: { hand: [31, 27], hl: [27, 161, 10], hr: [173, 157, -10], pl: [34, 110], pr: [166, 110] },
  feminine: { hand: [21, 19], hl: [41, 138, 14], hr: [159, 135, -14], pl: [46, 106], pr: [154, 106] },
  old: { hand: [22, 20], hl: [58, 140, 16], hr: [142, 136, -16], pl: [48, 98], pr: [152, 98], scale: 0.96 },
  young: { hand: [20, 18], hl: [56, 144, 8], hr: [144, 141, -8], pl: [52, 108], pr: [148, 108], scale: 0.86 },
};
// the fist; side: true when it is turned a quarter (gripping something that runs along the aim)
const fist = (P, B, x, y, a = 0, side = false) => { const [w, h] = B.hand; return P.shape(rr(0, 0, side ? h : w, side ? w : h, 8), { fill: 'url(#gHand)', T: frame(x, y, a), shadow: 3, side: false }); };

// ---------------------------------------------------------------- bows
// the bow's spine, left tip to right tip (N points), and the index of the grip
function bowSpine(F, s) {
  const b = F.bow, crude = s.grade === 'crude', G = [100, b.gy], T = [100 - b.hs, b.ty];
  const half = cubic(G, [100 - b.hs * b.k1, b.gy], [100 - b.hs * b.k2[0], b.ty + (b.gy - b.ty) * b.k2[1]], T, 21);
  if (b.rec || b.ear) { // the tip carries on: a forward flick (recurve) or a stiff straight ear (horn bow)
    const [tx, ty] = tangentAt(half, 20), end = half[20];
    if (b.rec) half.push(...qcurve(end, [end[0] + tx * 10, end[1] + ty * 10], [end[0] + tx * 3 - 12, end[1] + ty * 3 + 15], 7).slice(1)); // curling round toward the front
    else { const e = [end[0] - 12, end[1] + 17]; half.push(...[1, 2, 3, 4].map((k) => lerpP(end, e, k / 4))); }
  }
  let pts = half.slice().reverse().concat(half.slice(1).map(([x, y]) => [200 - x, y]));
  if (crude) pts = pts.map(([x, y], i) => [x + Math.sin(i * 0.9) * 0.9, y + Math.sin(i * 1.7 + 1) * 1.3 + Math.sin(i * 0.37) * 1.4]); // a bent green stick, not a smooth stave
  return { pts, grip: half.length - 1, n: half.length };
}
function drawBow(P, s, F, M, held) {
  const b = F.bow, g = gi(s), { pts, grip: gI, n } = bowSpine(F, s), N = pts.length, crude = s.grade === 'crude';
  const metal = !!M.metal, wGrip = b.wG * (metal ? 0.8 : 1) / 2, wTip = b.wT * (metal ? 0.8 : 1) / 2;
  const tAt = (i) => Math.min(1, Math.abs(i - gI) / (n - 1 - (b.rec ? 6 : b.ear ? 4 : 0))); // 0 at the grip, 1 at the base of a flick or ear
  const wAtI = (i) => { const t = tAt(i); let w = wTip + (wGrip - wTip) * Math.pow(1 - t, 1.3); if (crude) w *= 1 + 0.12 * Math.sin(i * 1.9); if (b.ear && Math.abs(i - gI) > n - 5) w = wTip * 1.15; return w; };
  const wAt = (u) => wAtI(u * (N - 1));
  const tipL = pts[0], tipR = pts[N - 1], gp = pts[gI];
  const snap = s.condition === 'snapped' ? Math.round(gI + (n - 1) * 0.55) : null; // the right limb broken a little past half way
  const limb = snap ? pts.slice(0, snap + 1) : pts;
  let o = '';
  // the string: its ends just in from the tips; straight at rest (the game pulls its middle back with the drawing hand)
  const nockL = pts[2], nockR = pts[N - 3], mid = lerpP(nockL, nockR, 0.5);
  let str = '';
  if (snap) str = stroke(line(qcurve(nockL, [mid[0] - 6, mid[1] + 22], [mid[0] + 22, mid[1] + 30], 9)), STRING, 2.3);
  else if (s.condition === 'frayed') { const a1 = lerpP(nockL, nockR, 0.7), a2 = lerpP(nockL, nockR, 0.76); str = stroke(line([nockL, a1]), STRING, 2.5) + stroke(line([a2, nockR]), STRING, 2.5) + stroke(line([a1, a2]), STRING, 1.1) + stroke(line([a1, [a1[0] + 2, a1[1] + 6]]), STRING, 1.1) + stroke(line([a2, [a2[0] - 1, a2[1] - 6]]), STRING, 1.1); }
  else str = stroke(line([nockL, mid, nockR]), crude ? TWINE : STRING, crude ? 2.8 : 2.5, { id: 'string' });
  o += str;
  // the limb: one moulded strip, lit from the left like the Archer's bow; a two-tone material's pale back painted on
  let decor = '';
  if (M.back) decor += `<path d="${ribbon(limb.map((p, i) => { const [tx, ty] = tangentAt(limb, i); return [p[0] - ty * wAtI(i) * 0.5, p[1] + tx * wAtI(i) * 0.5]; }), (u) => wAt(u * (limb.length - 1) / (N - 1)) * 0.45)}" fill="${M.back}" opacity="0.85"/>`;
  if (M.bark || crude) limb.forEach((p, i) => { if (i % 5 === 2 && Math.abs(i - gI) > 2) { const [tx, ty] = tangentAt(limb, i), o2 = (i % 10 === 2 ? 1 : -1) * wAtI(i) * 0.35; decor += stroke(line([[p[0] - tx * 3.5 - ty * o2, p[1] - ty * 3.5 + tx * o2], [p[0] + tx * 3.5 - ty * o2, p[1] + ty * 3.5 + tx * o2]]), shade(M.c, 0.66), 1.5, { op: 0.7 }); } });
  if (M.nodes) limb.forEach((p, i) => { if (i % 6 === 3 && Math.abs(i - gI) > 3) { const [tx, ty] = tangentAt(limb, i), w = wAtI(i) + 1; decor += stroke(line([[p[0] - ty * w, p[1] + tx * w], [p[0] + ty * w, p[1] - tx * w]]), shade(M.c, 0.68), 1.4); } });
  if (s.deco.includes('carved')) limb.forEach((p, i) => { const t = tAt(i); if (i % 3 === 1 && t > 0.25 && t < 0.8) { const [tx, ty] = tangentAt(limb, i), w = wAtI(i) * 0.55; decor += `<path d="${line([[p[0] - tx * 2 - ty * w, p[1] - ty * 2 + tx * w], [p[0] + tx * 1.5, p[1] + ty * 1.5], [p[0] - tx * 2 + ty * w, p[1] - ty * 2 - tx * w]])}" fill="none" stroke="${shade(M.c, 0.6)}" stroke-width="1.3" stroke-linejoin="round"/>`; } });
  if (s.condition === 'cracked') { // a split painted along the limb, following it
    const i0 = gI - Math.round((n - 1) * 0.62), i1 = gI - Math.round((n - 1) * 0.34), seg = run(pts, i0, i1).map((p, k) => { const [tx, ty] = tangentAt(pts, i0 + k), j = (k % 2 ? 0.25 : -0.15) * wAtI(i0 + k); return [p[0] - ty * j, p[1] + tx * j]; });
    decor += stroke(line(seg), shade(M.c, 0.4), 1.9, { op: 0.95 });
  }
  o += P.shape(ribbon(limb, (u) => wAt(u * (limb.length - 1) / (N - 1)), 0.9), { color: M.c, across: true, shadow: 0, decor });
  if (snap) { // the broken-off end lying under the bow, its splintered ends
    const piece = pts.slice(snap + 2).map(([x, y]) => rot([x, y + 24], [pts[snap][0], pts[snap][1] + 24], 18));
    o += P.shape(ribbon(piece, (u) => wAtI(snap + 2 + u * (piece.length - 1))), { color: M.c, across: true, shadow: 0, catch: false });
    const e = pts[snap], [tx, ty] = tangentAt(pts, snap), w = wAtI(snap);
    o += P.shape(poly([[e[0] - ty * w - tx * 2, e[1] + tx * w - ty * 2], [e[0] + tx * 3 - ty * w * 0.4, e[1] + ty * 3 + tx * w * 0.4], [e[0] + tx * 1, e[1] + ty * 1], [e[0] + tx * 4 + ty * w * 0.5, e[1] + ty * 4 - tx * w * 0.5], [e[0] + ty * w - tx * 2, e[1] - tx * w - ty * 2]]), { color: M.c, shadow: 0 });
  }
  // what lies along the limb: every band is a run of the limb's own spine, a little wider than the limb (so it hugs it)
  const band = (i0, i1, col, extra = 1.4, dec = '') => P.shape(ribbon(run(pts, i0, i1), (u) => wAtI(lerp(i0, i1, u)) + extra, 0.7), { color: col, shadow: 1.5, decor: dec });
  const span = n - 1, at = (t) => Math.round(t * span); // indices from the grip, as a share of the half limb
  const gripLen = at(0.24);
  if (crude) { // twine lashed round each end and the middle
    for (const [i0, i1] of [[0, 3], [N - 4, N - 1]]) { if (snap && i0 > snap) continue; o += band(i0, i1, TWINE, 1.2, wraps(run(pts, i0, i1), TWINE)); }
    o += band(gI - 2, gI + 2, TWINE, 1.2, wraps(run(pts, gI - 2, gI + 2), TWINE));
    for (const [i, sg] of [[gI - at(0.5), 1], [gI + at(0.36), -1]]) { if (snap && i > snap) continue; const p = pts[i], [tx, ty] = tangentAt(pts, i), nrm = [ty * sg, -tx * sg]; // twig stubs growing out of the back of the limb
      const stub = [lerpP(p, [p[0] + nrm[0], p[1] + nrm[1]], 0), [p[0] + nrm[0] * 6 + tx * 3 * sg, p[1] + nrm[1] * 6 + ty * 3 * sg], [p[0] + nrm[0] * 10 + tx * 6 * sg, p[1] + nrm[1] * 10 + ty * 6 * sg]];
      o += P.shape(ribbon(stub, (u) => 2.4 - 0.9 * u), { color: M.c, shadow: 0 }); }
  } else if (g >= 2 || s.deco.includes('fur')) { // good and up: a leather grip wrapped round the stave
    if (s.deco.includes('fur')) o += P.shape(ribbon(run(pts, gI - gripLen - 1, gI + gripLen + 1), (u) => wAtI(gI) + 3.2 + Math.sin(u * 40) * 0.9, 0.9), { color: '#B79A76', shadow: 1.5, decor: furMarks(run(pts, gI - gripLen, gI + gripLen)) });
    else o += band(gI - gripLen, gI + gripLen, s.deco.includes('gilt') ? GILT : LEATHER, 1.4, s.deco.includes('gilt') ? '' : wraps(run(pts, gI - gripLen, gI + gripLen), LEATHER));
  }
  if (s.deco.includes('wrap')) for (const t of [0.42, 0.62]) for (const sg of [-1, 1]) { const i = gI + sg * at(t); if (snap && i > snap) continue; o += band(i - 1, i + 1, '#B9483F', 1.2); }
  if (s.condition === 'splinted') { const i = gI + at(0.5); o += P.shape(ribbon(run(pts, i - 5, i + 5).map((p, k) => { const [tx, ty] = tangentAt(pts, i - 5 + k); return [p[0] + ty * (wAtI(i) + 1.5), p[1] - tx * (wAtI(i) + 1.5)]; }), () => 1.9), { color: '#A8875E', shadow: 1.5 }); for (const k of [-4, 0, 4]) o += band(i + k - 1, i + k, TWINE, 3); }
  // fine: horn caps on both tips (fitted over the tip: a run of the limb's end, a little wider, carried 3 units past it);
  // master: the caps gilt, each ending in a scroll that carries the limb's own line on and curls outward, and gold bands
  // either side of the grip
  const capLen = b.ear ? 2 : Math.max(3, at(0.13)), ends = [[0, 1], [N - 1, -1]].filter(([i]) => !snap || i < snap);
  if (g >= 3 || s.deco.includes('gilt')) for (const [i, sg] of ends) {
    const seg = run(pts, i, i + sg * capLen).reverse(), [tx, ty] = tangentAt(pts, i), end = pts[i];
    seg.push([end[0] - tx * sg * 2.5, end[1] - ty * sg * 2.5]); // carried just past the tip
    o += P.shape(ribbon(seg, (u) => wAtI(i) + 0.9 + 0.5 * (1 - u), 0.8), { color: g >= 4 || s.deco.includes('gilt') ? GILT : HORNCAP, shadow: 1.5 });
    if (g >= 4 && !b.rec && !b.ear) o += P.shape(ribbon(scroll(end, [-tx * sg, -ty * sg], sg), (u) => 2.5 - 1 * u, 0.85), { color: GILT, shadow: 1.5 }); // (a recurve's flick or a horn bow's ear is its own end: no scroll on top)
  }
  if (g >= 4) for (const sg of [-1, 1]) { const i = gI + sg * (gripLen + 2); o += band(i - 1, i + 1, GILT, 1.6); }
  // decorations that hang (feathers, beads): from a cord tied just in from the tip, hanging toward the archer (-y)
  // (round 25: tied on the limb a little in from each tip and trailing forward, away from the body, so they never sit
  // over the shoulders; the designer on round 24's feathers: "Weird placement and rotation")
  o += hangers(P, s, [gI - at(0.7), gI + at(0.7)].filter((i) => !snap || i < snap).map((i) => ({ p: pts[i], down: [0, 1] })));
  const A = { line: [tipL, snap ? pts[snap] : tipR], path: limb, grip: gp };
  return { svg: o, A, chord: snap ? null : mid, grip: gp };
}
// painted wrap lines across a band (they follow the band's own tangent: never stamped straight on)
function wraps(seg, col) { let d = ''; for (let i = 1; i < seg.length - 1; i++) { const [tx, ty] = tangentAt(seg, i), p = seg[i], w = 9; d += line([[p[0] - ty * w - tx * 1.6, p[1] + tx * w - ty * 1.6], [p[0] + ty * w + tx * 1.6, p[1] - tx * w + ty * 1.6]]) + ' '; } return `<path d="${d}" fill="none" stroke="${shade(col, 0.68)}" stroke-width="1.4" opacity="0.75"/>`; }
function furMarks(seg) { let d = ''; seg.forEach((p, i) => { if (i % 2) d += `M ${f(p[0] - 2)} ${f(p[1] - 4)} q 2 3 0 7 `; }); return `<path d="${d}" fill="none" stroke="${shade('#B79A76', 0.62)}" stroke-width="1.3"/>`; }
// a scroll from p, heading d, curling to the outside of the bow (sg: which tip)
function scroll(p, d, sg) {
  const out = [p]; let a = Math.atan2(d[1], d[0]), x = p[0], y = p[1], step = 2.6;
  for (let i = 0; i < 12; i++) { a -= sg * (0.12 + i * 0.05); x += Math.cos(a) * step; y += Math.sin(a) * step; step *= 0.93; out.push([x, y]); }
  return out;
}
// feathers and beads hung off a point on the weapon (a cord, then the things on it). Feathers hang straight down the
// cord, quill up, in the cord's own line (the designer on round 24's: "Weird placement and rotation")
function hangers(P, s, spots) {
  let o = '';
  if (s.deco.includes('feathers')) for (const [k, { p, down }] of spots.slice(0, 2).entries()) {
    const sg = k ? 1 : -1, c1 = [p[0] + sg * 2, p[1] + down[1] * 6], c2 = [p[0] + sg * 3, p[1] + down[1] * 12];
    o += stroke(line([p, c1, c2]), CORD, 1.6);
    for (const [j, col] of [[0, '#B9483F'], [1, '#F1E8DA']]) { const base = [c2[0] + (j ? sg * 3.4 : -sg * 0.6), c2[1] + down[1] * (j ? 1 : 0)], a = (j ? 14 : -6) * sg;
      const pts = [[0, 0], [3.4, 4], [3.6, 12], [0, 18], [-3.6, 12], [-3.4, 4]].map(([x, y]) => rot([base[0] + x, base[1] + y * down[1]], base, a));
      o += P.shape(blob(pts, 0.9), { color: col, shadow: 1.5, catch: false, decor: stroke(line([[0, 1], [0, 16]].map(([x, y]) => rot([base[0] + x, base[1] + y * down[1]], base, a))), shade(col, 0.62), 1.1) }); }
  }
  if (s.deco.includes('beads')) { const { p, down } = spots[0] || {}; if (p) {
    const pts = qcurve(p, [p[0] - 7, p[1] + down[1] * 6], [p[0] - 8, p[1] + down[1] * 18], 5).slice(1);
    o += stroke(line([p].concat(pts)), CORD, 1.4);
    pts.forEach(([x, y], k) => { o += P.shape(circ(x, y, k === 3 ? 4.2 : 3.4), { color: ['#C4473D', '#3FA7A0', '#E9AE3A', '#E9E2D0'][k], shadow: 1.5, catch: false }); });
  } }
  return o;
}

// ---------------------------------------------------------------- crossbows
function drawXbow(P, s, F, M) {
  const x0 = F.xb, g = gi(s), crude = s.grade === 'crude', PM = MATERIALS[s.prodMaterial || F.prod || (crude ? 'stick' : s.material)] || M;
  const X = x0.x, py = x0.py, hs = x0.hs, pw = x0.pw / 2, sw = x0.sw / 2, butt = x0.butt, front = x0.front;
  let o = '';
  // the prod: across the front, its tips swept back (the Crossbowman's)
  const prod = Array.from({ length: 21 }, (_, i) => { const t = -1 + i / 10, a = Math.abs(t); let y = py - 11 * Math.pow(a, 2.2); if (crude) y += 1.2 * Math.sin(7 * t); return [X + hs * t, y]; });
  const tL = prod[0], tR = prod[20];
  const snapped = s.condition === 'snapped';
  // the string: almost straight, just behind the prod (as the Crossbowman's: it dips 4 units at the middle)
  const sL = [tL[0] + 2, tL[1] + 1], sR = [tR[0] - 2, tR[1] + 1], sM = [X, Math.max(sL[1], sR[1]) + 3];
  if (snapped) o += stroke(line(qcurve(sL, [X - hs * 0.4, sL[1] + 14], [X - 6, sL[1] + 22], 7)), STRING, 2.2);
  else if (s.condition === 'frayed') { const a1 = lerpP(sM, sR, 0.45), a2 = lerpP(sM, sR, 0.55); o += stroke(line([sL, sM, a1]), STRING, 2.4) + stroke(line([a2, sR]), STRING, 2.4) + stroke(line([a1, a2]), STRING, 1.1) + stroke(line([a1, [a1[0] + 1, a1[1] - 6]]), STRING, 1.1) + stroke(line([a2, [a2[0] - 2, a2[1] + 6]]), STRING, 1.1); }
  else o += stroke(line([sL, sM, sR]), crude ? TWINE : STRING, 2.4);
  // the stock: one moulded shape along the aim, a little wider at the lock (where the fists hold it), rounded at the butt
  const lock = lerp(butt, front, 0.55);
  const stockPts = x0.one
    ? [[X - sw * 0.9, butt], [X + sw * 0.9, butt], [X + sw, lock], [X + sw * 0.8, front - 2], [X, front + 1], [X - sw * 0.8, front - 2], [X - sw, lock]]
    : [[X - sw * 0.8, butt], [X + sw * 0.8, butt], [X + sw, lock], [X + sw * 0.75, front - 3], [X, front + 1], [X - sw * 0.75, front - 3], [X - sw, lock]];
  let sd = '';
  if (M.bark || crude) for (let y = butt + 10; y < front - 6; y += 15) sd += stroke(`M ${f(X + (y % 2 ? 2 : -2))} ${f(y)} v 6`, shade(M.c, 0.66), 1.5, { op: 0.7 });
  if (M.nodes) for (let y = butt + 8; y < front; y += 16) sd += stroke(`M ${f(X - sw)} ${f(y)} H ${f(X + sw)}`, shade(M.c, 0.7), 1.5);
  if (s.deco.includes('carved')) for (let y = butt + 14; y < front - 10; y += 8) sd += stroke(`M ${f(X - sw + 2)} ${f(y)} L ${f(X)} ${f(y + 3)} L ${f(X + sw - 2)} ${f(y)}`, shade(M.c, 0.6), 1.2);
  if (s.condition === 'cracked') sd += stroke(line([[X + sw * 0.6, lock - 18], [X + 1, lock - 12], [X + 2.5, lock - 6], [X - 1, lock]]), shade(M.c, 0.42), 1.5);
  o += P.shape(blob(stockPts, 0.7), { color: M.c, shadow: 0, decor: sd });
  // the prod over the stock's front
  const prodW = (u) => { const t = Math.abs(u * 2 - 1); return pw * (0.6 + 0.4 * (1 - t * t)) * (crude ? 1 + 0.14 * Math.sin(u * 26) : 1); };
  const prodRun = snapped ? prod.slice(0, 14) : prod;
  const pdec = PM.back ? `<path d="${ribbon(prodRun.map(([x, y]) => [x, y + pw * 0.45]), (u) => prodW(u) * 0.4)}" fill="${PM.back}" opacity="0.85"/>` : '';
  o += P.shape(ribbon(prodRun, (u) => prodW(snapped ? u * 0.65 : u)), { color: PM.c, shadow: 2, decor: pdec });
  if (snapped) { const e = prod[13], w = prodW(0.65); o += P.shape(poly([[e[0] - 1, e[1] - w], [e[0] + 4, e[1] - w * 0.3], [e[0] + 1.5, e[1]], [e[0] + 5, e[1] + w * 0.5], [e[0] - 1, e[1] + w]]), { color: PM.c, shadow: 0 }); }
  // the prod bound to the stock: lashed rope (crude) or an iron bridle, both moulded round the join
  o += P.shape(rr(X, py - 1, sw * 2 + 4, pw * 2 + 4, 2.5), { color: crude ? TWINE : IRON, shadow: 2, decor: crude ? wraps([[X - sw, py - 1], [X, py - 1], [X + sw, py - 1]].map(([x, y]) => [x, y]), TWINE) : '' });
  // fine: caps on the prod tips; master: gilt caps; good: a stirrup in front (to put the foot in when spanning)
  if (g >= 3 || s.deco.includes('gilt')) for (const [k, p] of [[0, tL], [1, tR]]) { if (k && snapped) continue; const seg = k ? prod.slice(17) : prod.slice(0, 4).reverse(); const [tx, ty] = tangentAt(prod, k ? 20 : 0);
    o += P.shape(ribbon(seg.concat([[p[0] + tx * (k ? 2 : -2), p[1] + ty * (k ? 2 : -2)]]), () => prodW(0.05) + 1), { color: g >= 4 || s.deco.includes('gilt') ? GILT : HORNCAP, shadow: 1.5 }); }
  if (g >= 2 && !x0.one) o += P.shape(stirrup(X, front - 5, x0.hs * 0.95, 15, 5.5), { color: g >= 4 ? GILT : IRON, shadow: 2 }); // (round 25, lane p25-gear: 30 wide and 3.5 thick, it hid behind the bolt's head and outline; now a broad D, as wide as half the prod, its sides standing well clear of the bolt)
  if (g >= 4) for (const y of [butt + 24, lock - 10]) o += P.shape(rr(X, y, sw * 2 + 2, 4, 1.5), { color: GILT, shadow: 1.5 });
  if (s.deco.includes('wrap')) for (const k of [0.28, 0.72]) { const i = Math.round(k * 20); if (snapped && i > 13) continue; const p = prod[i]; o += P.shape(rr(p[0], p[1], 7, prodW(k) * 2 + 3, 2), { color: '#B9483F', shadow: 1.5 }); }
  if (s.condition === 'splinted') { const p = prod[6]; o += P.shape(rr(p[0], p[1], 8, prodW(0.3) * 2 + 4, 2), { color: TWINE, shadow: 1.5, decor: wraps([[p[0] - 4, p[1]], [p[0], p[1]], [p[0] + 4, p[1]]], TWINE) }); }
  o += hangers(P, s, [{ p: prod[3], down: [0, 1] }, { p: prod[17], down: [0, 1] }].filter((_, k) => !(k && snapped)));
  const A = { line: [tL, snapped ? prod[13] : tR], path: prodRun, grip: [X, lock] };
  return { svg: o, A, nock: sM, front };
}
// a stirrup: a loop of iron out in front of the stock
const stirrup = (X, front, w, h, t = 3.5) => `M ${f(X - w / 2 - 2)} ${f(front - 6)} C ${f(X - w / 2 - 4)} ${f(front + h * 0.6)} ${f(X - w / 3)} ${f(front + h)} ${f(X)} ${f(front + h)} C ${f(X + w / 3)} ${f(front + h)} ${f(X + w / 2 + 4)} ${f(front + h * 0.6)} ${f(X + w / 2 + 2)} ${f(front - 6)} L ${f(X + w / 2 + 2 - t)} ${f(front - 6)} C ${f(X + w / 2 + 4 - t * 1.2)} ${f(front + h * 0.5)} ${f(X + w / 4)} ${f(front + h - t)} ${f(X)} ${f(front + h - t)} C ${f(X - w / 4)} ${f(front + h - t)} ${f(X - w / 2 - 4 + t * 1.2)} ${f(front + h * 0.5)} ${f(X - w / 2 - 2 + t)} ${f(front - 6)} Z`;

// ---------------------------------------------------------------- ammunition
// The game's arrow (js/fx.js drawProjectile): x along it, -22 (the fletch's back) to 17 (the point), y across; the fletch
// 10 long and 10 wide, the head 8 long and 10 wide, the shaft 3.4 thick. Here the fletch is drawn 1.25 and the head 1.4
// times that against the length, so they read at game size (the designer: "all of these arrows seem small", "Small
// fletch"). Laid along +y: the fletch's back at y0, the point at y1, centred on x.
const ARROW_SVG = 52; // an arrow's length on a figure, fletch to point (SVG units)
const FK = 1.25, HK = 1.4;
const HEADS = { // each head's outline in the game arrow's units, its point at the largest x
  field: [[17, 0], [9, -5], [9, 5]],
  broadhead: [[19, 0], [8.4, -6.2], [10, -2], [10, 2], [8.4, 6.2]],
  bodkin: [[20, 0], [9.5, -2.8], [7, -2.4], [7, 2.4], [9.5, 2.8]],
  barbed: [[18.5, 0], [10.5, -4.2], [7, -7], [8.6, -2.1], [8.6, 2.1], [7, 7], [10.5, 4.2]],
  swallow: [[9, -2], [16, -6], [18.4, -5], [14.4, 0], [18.4, 5], [16, 6], [9, 2]],
  blunt: [[8.6, -2.6], [11.5, -4.4], [15, -4.2], [17, -2.2], [17.4, 0], [17, 2.2], [15, 4.2], [11.5, 4.4], [8.6, 2.6]],
  whistle: [[7.4, -2], [9.6, -4.4], [13, -4.6], [15, -2.6], [18.6, 0], [15, 2.6], [13, 4.6], [9.6, 4.4], [7.4, 2]],
  pitch: [[7, -3.6], [9, -4.8], [13, -4.6], [15, -2.6], [18.6, 0], [15, 2.6], [13, 4.6], [9, 4.8], [7, 3.6]],
  crude: [[8, -3.6], [12, -4.2], [16.5, -1.6], [18, 0], [16.5, 1.8], [12, 4], [8, 3.4], [7, 0]],
};
const FLETCHES = {
  plain: [[-17, 0], [-22, -5], [-12, -2], [-12, 2], [-22, 5]],
  long: [[-17, 0], [-22.4, -4.4], [-8, -1.8], [-8, 1.8], [-22.4, 4.4]],
  barred: [[-17, 0], [-22, -5.2], [-11.5, -2], [-11.5, 2], [-22, 5.2]],
  round: [[-17, 0], [-22, -4.6], [-18, -5.4], [-13.4, -3.6], [-12, 0], [-13.4, 3.6], [-18, 5.4], [-22, 4.6]],
  crude: [[-17, 0], [-21.5, -4.6], [-18.5, -3.4], [-16.5, -4.8], [-12.5, -2], [-12.5, 2], [-16, 4.2], [-18.5, 3.2], [-21.5, 4.8]],
};
export function drawArrow(P, a, x, y0, y1) {
  const head = ARROWS[a.head] ? a.head : 'field', fl = FLETCH[a.fletch] ? a.fletch : head === 'crude' ? 'crude' : 'plain';
  const u = (y1 - y0) / 39, H = HEADS[head], hx = Math.max(...H.map((p) => p[0])), hmin = Math.min(...H.map((p) => p[0]));
  const atF = ([ax, ay]) => [x + ay * u * FK, y0 + (ax + 22) * u * FK];   // the fletch, scaled from its back
  const atH = ([ax, ay]) => [x + ay * u * HK, y1 - (hx - ax) * u * HK];    // the head, scaled from its point
  let o = '';
  const fcol = { plain: FEATHER, long: FEATHER, barred: '#EADBC0', round: '#E9D9B8', crude: '#B9B2A6' }[fl];
  let fdec = '';
  if (fl === 'barred') for (const k of [-20, -17.4, -14.8]) fdec += stroke(line([atF([k, -6]), atF([k + 1.4, 6])]), '#8A6A4E', 1.5 * u * FK);
  const shaftBack = atF([-17, 0]), shaftFront = atH([hmin + 1.5, 0]);
  o += P.shape(roundShaft([shaftBack, shaftFront], 1.7 * u * 1.15), { color: head === 'crude' ? '#9B7250' : SHAFT, shadow: 0, catch: false });
  o += P.shape(roundPoly(FLETCHES[fl].map(atF), 1.7), { color: fcol, shadow: 0, catch: false, decor: fdec });
  let hcol = POINT, hdec = '', hd = head === 'blunt' || head === 'whistle' || head === 'pitch' || head === 'crude' ? blob(H.map(atH), 0.9) : roundPoly(H.map(atH), 1.2);
  if (head === 'crude') { hcol = MATERIALS.flint.c; hdec = stroke(line([atH([10, -3.6]), atH([13, 0]), atH([10, 3.6])]), shade(hcol, 0.72), 1.2 * u); }
  if (head === 'blunt') hcol = '#8A5C38';
  if (head === 'whistle') { hcol = '#E2D8BE'; hdec = `<path d="${circ(...atH([10.6, -2]), 1.05 * u * HK)} ${circ(...atH([10.6, 2]), 1.05 * u * HK)}" fill="${shade(hcol, 0.45)}"/>`; }
  if (head === 'pitch') { hcol = '#8F7A5E'; hdec = stroke(line([atH([8.4, -4.6]), atH([11.4, 4.6])]), shade(hcol, 0.62), 1.1 * u * HK) + stroke(line([atH([11.4, -4.6]), atH([14.2, 4.4])]), shade(hcol, 0.62), 1.1 * u * HK); }
  if (head === 'crude') o += P.shape(roundShaft([atH([hmin - 3, 0]), atH([hmin + 0.6, 0])], 2.6 * u), { color: TWINE, shadow: 0, catch: false }); // the lashing
  o += P.shape(hd, { color: hcol, shadow: 0, catch: false, decor: hdec });
  return { svg: o, point: atH([hx, 0]), head: atH([(hx + hmin) / 2, 0]) };
}
// a capsule from p to q, half-width w (a shaft: round ends, straight sides)
const roundShaft = ([p, q], w) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w;
  return `M ${f(p[0] + nx)} ${f(p[1] + ny)} L ${f(q[0] + nx)} ${f(q[1] + ny)} A ${f(w)} ${f(w)} 0 0 0 ${f(q[0] - nx)} ${f(q[1] - ny)} L ${f(p[0] - nx)} ${f(p[1] - ny)} A ${f(w)} ${f(w)} 0 0 0 ${f(p[0] + nx)} ${f(p[1] + ny)} Z`; };
// a bolt: no fletch (the designer: "Should be Bolts no tail. Slightly shorter"), a stout shaft, a big head
export function drawBolt(P, a, x, y0, y1) {
  const head = BOLTS[a.head] ? a.head : 'quarrel', L = y1 - y0, u = L / 30; // its own frame: 0 at the butt, 30 at the point
  const at = ([ax, ay]) => [x + ay * u, y0 + ax * u], pp = (pts) => pts.map(at);
  let o = '';
  o += P.shape(roundShaft(pp([[0.8, 0], [20, 0]]), 1.9 * u), { color: '#A87648', shadow: 0, catch: false });
  let hd;
  switch (head) {
    case 'broad': hd = roundPoly(pp([[30, 0], [18.5, -8], [20.5, -2.6], [17, -2.6], [17, 2.6], [20.5, 2.6], [18.5, 8]]), 1.3); break;
    case 'barbed': hd = roundPoly(pp([[30, 0], [21.5, -5], [16.5, -7.8], [18.8, -2.6], [16.5, -2.6], [16.5, 2.6], [18.8, 2.6], [16.5, 7.8], [21.5, 5]]), 1.2); break;
    case 'blunt': hd = blob(pp([[16, -3.4], [18.5, -5.8], [26, -5.8], [29, -3.6], [29.6, 0], [29, 3.6], [26, 5.8], [18.5, 5.8], [16, 3.4]]), 0.9); break;
    default: hd = roundPoly(pp([[30, 0], [22, -6.2], [17, -5.4], [17, 5.4], [22, 6.2]]), 1.3);
  }
  o += P.shape(hd, { color: head === 'blunt' ? IRON : POINT, shadow: 0, catch: false });
  return { svg: o, point: at([29, 0]), head: at([24, 0]) };
}
// a stone or shot, r its rough radius
export function drawShot(P, a, cx, cy, r = 9) {
  const kind = SHOT[a.head] ? a.head : 'pebble';
  let o = '';
  if (kind === 'flint') o += P.shape(roundPoly([[cx - r, cy - r * 0.15], [cx - r * 0.35, cy - r * 0.95], [cx + r * 0.85, cy - r * 0.55], [cx + r * 0.75, cy + r * 0.65], [cx - r * 0.45, cy + r * 0.9]], 1.4), { color: MATERIALS.flint.c, shadow: 0, catch: false, decor: stroke(line([[cx - r * 0.35, cy - r * 0.95], [cx + r * 0.05, cy + r * 0.2], [cx + r * 0.75, cy + r * 0.65]]), shade(MATERIALS.flint.c, 0.72), 1.3) });
  else if (kind === 'lead') o += P.shape(blob([[cx, cy - r * 1.25], [cx + r * 0.68, cy - r * 0.55], [cx + r * 0.72, cy + r * 0.45], [cx, cy + r * 1.25], [cx - r * 0.72, cy + r * 0.45], [cx - r * 0.68, cy - r * 0.55]], 0.95), { color: MATERIALS.lead.c, shadow: 0, catch: false }); // the almond-shaped sling bullet
  else if (kind === 'cobble') o += P.shape(blob([[cx - r * 1.15, cy + r * 0.1], [cx - r * 0.6, cy - r * 0.95], [cx + r * 0.6, cy - r * 1.0], [cx + r * 1.15, cy], [cx + r * 0.55, cy + r * 0.95], [cx - r * 0.65, cy + r * 0.9]], 0.95), { color: '#9A938A', shadow: 0, catch: false });
  else if (kind === 'clay') o += P.shape(circ(cx, cy, r * 0.92), { color: MATERIALS.clay.c, shadow: 0, catch: false, decor: `<path d="${ell(cx + r * 0.2, cy + r * 0.15, r * 0.3, r * 0.22)}" fill="${shade(MATERIALS.clay.c, 0.78)}"/>` }); // a thumb's dent
  else if (kind === 'firepot') { o += P.shape(blob([[cx - r, cy], [cx - r * 0.7, cy - r * 0.8], [cx, cy - r * 0.95], [cx + r * 0.7, cy - r * 0.8], [cx + r, cy], [cx + r * 0.7, cy + r * 0.85], [cx, cy + r], [cx - r * 0.7, cy + r * 0.85]], 1), { color: MATERIALS.clay.c, shadow: 0, decor: stroke(`M ${f(cx - r)} ${f(cy + r * 0.1)} Q ${f(cx)} ${f(cy + r * 0.45)} ${f(cx + r)} ${f(cy + r * 0.1)}`, shade(MATERIALS.clay.c, 0.7), 1.4) });
    o += P.shape(rr(cx, cy - r * 0.95, r * 0.8, r * 0.45, 1.5), { color: shade(MATERIALS.clay.c, 0.8), shadow: 1 });
    o += P.shape(ribbon(qcurve([cx, cy - r * 1.1], [cx + r * 0.5, cy - r * 1.6], [cx + r * 0.2, cy - r * 2], 6), () => 1.2), { color: TWINE, shadow: 0 }); }
  else o += P.shape(blob([[cx - r, cy + r * 0.05], [cx - r * 0.6, cy - r * 0.8], [cx + r * 0.3, cy - r * 0.92], [cx + r, cy - r * 0.15], [cx + r * 0.65, cy + r * 0.78], [cx - r * 0.35, cy + r * 0.86]], 0.95), { color: '#A9A197', shadow: 0, catch: false });
  return { svg: o, point: kind === 'firepot' ? [cx + r * 0.2, cy - r * 2] : [cx, cy] };
}
function drawAmmo(P, a, x, y0, y1, r) {
  if (a.family === 'bolt') return drawBolt(P, a, x, y0, y1);
  if (a.family === 'shot') return drawShot(P, a, x, y0, r);
  return drawArrow(P, a, x, y0, y1);
}

// ---------------------------------------------------------------- slings, slingshots, rocks
// the slingshot (round 25, lane p25-gear: redrawn as the Archer holds a bow). Round 25's had the fork tipped forward
// and the bands stretched back to a pouch under the chin, a long thin triangle whose outlines filled in: it read as a
// busy dark wedge at game size. Now the fork's prongs open back toward the body like a bow's limbs, the left fist on
// the handle in front; the band is the bow's string (the renderer's own live string, thin with a thin outline): at
// rest straight across the prong tips under the chin, the right fist pinching its middle with the stone in front of
// it, and pulled back with that fist as it draws.
function drawSlingshot(P, s, M) {
  const g = gi(s), crude = s.grade === 'crude', C = [100, 184], H = [100, 202], spread = g >= 3 ? 36 : 33, back = 26;
  const pL = [C[0] - spread, C[1] - back], pR = [C[0] + spread, C[1] - back];
  const wob = (pts) => (crude ? pts.map(([x, y], i) => [x + Math.sin(i * 2.3) * 0.9, y + Math.cos(i * 1.7) * 0.7]) : pts);
  const armL = wob(qcurve(C, [C[0] - spread * 0.7, C[1] + 2], pL, 8)), armR = wob(qcurve(C, [C[0] + spread * 0.7, C[1] + 2], pR, 8));
  const w = crude ? 4.4 : 4.2;
  let fork = '', dec = '';
  if (M.bark || crude) [...armL.slice(2), ...armR.slice(2)].forEach(([x, y], i) => { if (i % 3 === 1) dec += stroke(`M ${f(x - 1.5)} ${f(y - 1)} l 3 2`, shade(M.c, 0.6), 1.4, { op: 0.8 }); });
  if (s.condition === 'cracked') dec += stroke(line([lerpP(C, pR, 0.25), lerpP(C, pR, 0.45), lerpP(C, pR, 0.62)].map(([x, y], i) => [x + (i % 2 ? 1.2 : -0.6), y])), shade(M.c, 0.42), 1.4);
  const forkD = ribbon(armL.slice().reverse().concat(armR.slice(1)), (u) => w * (0.82 + 0.3 * (1 - Math.abs(u * 2 - 1)))) + ' ' + strip([[C[0], C[1] - 2], lerpP(C, H, 0.5), H], w + 0.8);
  fork += P.shape(forkD, { color: M.c, shadow: 0, decor: dec });
  if (g >= 2) fork += P.shape(ribbon([[H[0], C[1] + 3], [H[0], H[1] - 1]], () => w + 1.6, 0.7), { color: s.deco.includes('gilt') ? GILT : LEATHER, shadow: 1.5, decor: wraps([[H[0], C[1] + 3], [H[0], (C[1] + H[1]) / 2], [H[0], H[1] - 1]], LEATHER) }); // a wrapped handle
  if (g >= 3 || s.deco.includes('gilt')) for (const [arm, p] of [[armL, pL], [armR, pR]]) { const seg = arm.slice(-3); const [tx, ty] = tangentAt(arm, arm.length - 1); seg.push([p[0] + tx * 2.4, p[1] + ty * 2.4]); fork += P.shape(ribbon(seg, () => w * 0.82 + 1.1, 0.8), { color: g >= 4 || s.deco.includes('gilt') ? GILT : HORNCAP, shadow: 1.5 }); }
  if (s.condition === 'splinted') fork += P.shape(rr(lerpP(C, pL, 0.5)[0], lerpP(C, pL, 0.5)[1], 7, 9, 2), { color: TWINE, shadow: 1.5 });
  fork += hangers(P, s, [{ p: pL, down: [0, 1] }, { p: pR, down: [0, 1] }]);
  // the band: the live string from prong tip to prong tip (its middle comes back with the drawing fist)
  const bandCol = crude ? '#9B7250' : g >= 2 ? '#A8553E' : '#C79A5C';
  const tieL = [pL[0] + 0.5, pL[1] + 1], tieR = [pR[0] - 0.5, pR[1] + 1], mid = lerpP(tieL, tieR, 0.5);
  if (s.condition === 'snapped') fork += P.shape(strip(qcurve(tieR, [tieR[0] - 4, tieR[1] + 8], [tieR[0] - 1, tieR[1] + 17], 5), 2), { color: bandCol, shadow: 0, side: false, catch: false });
  else fork += stroke(line([tieL, mid, tieR]), bandCol, s.condition === 'frayed' ? 1.8 : crude ? 3.2 : 3, { id: 'string' });
  const pouch = [mid[0], mid[1] + 5];
  return { fork, pull: '', pouch, A: { line: [pL, pR], path: [pL, C, pR], grip: H } };
}
// the sling: two cords from the right fist down to the pouch with its stone (the Slinger's)
function drawSling(P, s, B, held) {
  const g = gi(s), crude = s.grade === 'crude', hand = held ? [B.hr[0] - 1, B.hr[1] + 3] : [150, 146];
  const pouchC = [hand[0] + 11, hand[1] + 50];
  let o = '';
  const cordA = [[hand[0] - 2, hand[1] + 8], [hand[0] + 4, hand[1] + 26], [pouchC[0] - 9, pouchC[1] - 2]];
  const cordB = [[hand[0] + 2, hand[1] + 8], [hand[0] + 20, hand[1] + 22], [pouchC[0] + 9, pouchC[1] - 2]];
  if (crude) { // a strip of rag, wide in the middle where the stone sits
    o += P.shape(ribbon(qcurve(cordA[0], [hand[0] + 6, hand[1] + 30], [pouchC[0], pouchC[1] + 5], 11), (u) => 1.8 + 6.5 * Math.sin(Math.PI * Math.pow(u, 1.5))), { color: RAG, shadow: 0, decor: stroke(`M ${f(pouchC[0] - 8)} ${f(pouchC[1] - 6)} L ${f(pouchC[0] + 4)} ${f(pouchC[1] + 2)}`, shade(RAG, 0.68), 1.3) });
  } else {
    const cw2 = g >= 3 ? 2.2 : 1.8, cc = CORD;
    for (const c of [cordA, cordB]) { const pts = qcurve(c[0], c[1], c[2], 9); o += P.shape(strip(pts, cw2), { color: cc, shadow: 0, side: false, catch: false, decor: g >= 3 ? pts.slice(1, -1).map(([x, y]) => stroke(`M ${f(x - 1.6)} ${f(y - 1.2)} l 3.2 2.4`, shade(cc, 0.6), 1)).join('') : '' }); }
    if (s.condition === 'frayed') o += stroke(line([cordB[1], [cordB[1][0] + 5, cordB[1][1] - 3]]), cc, 1) + stroke(line([cordB[1], [cordB[1][0] + 4, cordB[1][1] + 4]]), cc, 1);
    const pw = g >= 3 ? 13 : 12, ph = g >= 3 ? 9 : 7.5;
    o += P.shape(g >= 3 ? roundPoly([[pouchC[0] - pw, pouchC[1]], [pouchC[0], pouchC[1] - ph], [pouchC[0] + pw, pouchC[1]], [pouchC[0], pouchC[1] + ph]], 3) : ell(pouchC[0], pouchC[1], pw + 2, ph + 1.5), { color: LEATHER, shadow: 0, decor: g >= 3 ? [-5, 0, 5].map((d) => stroke(`M ${f(pouchC[0] + d - 4)} ${f(pouchC[1] - 5)} L ${f(pouchC[0] + d + 4)} ${f(pouchC[1] + 5)}`, shade(LEATHER, 0.66), 1.2)).join('') : '' });
  }
  return { svg: o, pouch: pouchC, A: { line: [cordA[0], pouchC], path: qcurve(cordB[0], cordB[1], cordB[2], 6), grip: hand } };
}
// a rock in the fist: crude a broken lump, plain a smooth river stone, good a knapped flint point
function drawRock(P, s, c) {
  const g = gi(s), [cx, cy] = c;
  if (g <= 0) return P.shape(roundPoly([[cx - 12, cy - 2], [cx - 7, cy - 11], [cx + 4, cy - 12], [cx + 12, cy - 5], [cx + 12.5, cy + 5], [cx + 5, cy + 12], [cx - 6, cy + 11], [cx - 12.5, cy + 4]], 3), { color: '#9A938A', shadow: 0, catch: false, decor: stroke(line([[cx - 7, cy - 11], [cx - 1, cy - 1], [cx + 12, cy - 5]]), shade('#9A938A', 0.74), 1.4) + stroke(line([[cx - 1, cy - 1], [cx - 4, cy + 11]]), shade('#9A938A', 0.74), 1.4) });
  if (g >= 2) return P.shape(roundPoly([[cx - 9, cy - 7], [cx + 1, cy - 11], [cx + 9, cy - 6], [cx + 8.5, cy + 4], [cx + 1, cy + 17], [cx - 7.5, cy + 6]], 2.2), { color: MATERIALS.flint.c, shadow: 0, catch: false, decor: stroke(line([[cx - 6, cy - 3], [cx + 1, cy + 2], [cx + 6, cy - 2]]), shade(MATERIALS.flint.c, 0.72), 1.3) + stroke(line([[cx + 1, cy + 2], [cx + 1, cy + 13]]), shade(MATERIALS.flint.c, 0.72), 1.3) });
  return P.shape(blob([[cx - 12, cy], [cx - 7.5, cy - 9], [cx + 3, cy - 10.5], [cx + 11.5, cy - 3], [cx + 10, cy + 7.5], [cx, cy + 11], [cx - 9, cy + 8.5]], 0.95), { color: '#A9A197', shadow: 0, catch: false });
}

// ---------------------------------------------------------------- thrown
// the throwing star: the Ninja's (art/heroes/ninja.svg: a four-point star with hollow sides, 40 across, a hole), held
// in front of the right fist the way he holds his; good: six points; fine: a round star of eight blades; crude: two
// bent nails crossed and bound
function drawStar(P, s, M, c, a0 = 0) {
  const g = gi(s), [cx, cy] = c, R = 20;
  if (g <= 0) { const nail = (a) => P.shape(ribbon([[-R + 2, 1.5], [-R * 0.4, 0], [0, 0], [R * 0.45, -0.5], [R - 2, -2]].map(([x, y]) => rot([cx + x, cy + y], c, a)), (u) => 1.9 - 0.5 * u), { color: IRON, shadow: 1.5 });
    return nail(a0 + 35) + nail(a0 - 55) + P.shape(circ(cx, cy, 5), { color: TWINE, shadow: 1.5, decor: wraps([[cx - 4, cy - 4], [cx, cy], [cx + 4, cy + 4]], TWINE) }); }
  // the Ninja's star: each side a hollow curve from a point in toward the hub (sampled, then the points rounded a little)
  const n = g === 1 ? 4 : g === 2 ? 6 : 8, ri = g === 1 ? 7.6 : g === 2 ? 9.6 : 10.5, Ro = g === 3 ? 19 : R, pts = [];
  for (let i = 0; i < n; i++) {
    const t = (a0 - 90) * Math.PI / 180 + i * 2 * Math.PI / n, tn = t + Math.PI / n, t2 = t + 2 * Math.PI / n;
    const T0 = [cx + Math.cos(t) * Ro, cy + Math.sin(t) * Ro], I = [cx + Math.cos(tn) * ri, cy + Math.sin(tn) * ri], T1 = [cx + Math.cos(t2) * Ro, cy + Math.sin(t2) * Ro];
    if (g === 3) { pts.push(T0, [cx + Math.cos(t + 0.12) * (Ro - 3.5), cy + Math.sin(t + 0.12) * (Ro - 3.5)], I); continue; } // the round star: blades with a short back
    // one point bowed in on each side (the hollow sides), so the corners stay few and the points round off cleanly
    pts.push(T0, lerpP(lerpP(T0, I, 0.5), [cx, cy], 0.1), I, lerpP(lerpP(I, T1, 0.5), [cx, cy], 0.1));
  }
  const hole = g === 3 ? 4.6 : 3.6;
  return P.shape(roundPoly(pts, 2.4) + ' ' + circ(cx, cy, hole), { color: M.c, shadow: 2, rule: 'evenodd' });
}
function drawBolas(P, s, c) {
  const g = gi(s), crude = s.grade === 'crude', knot = c, n = crude ? 2 : 3;
  const ends = [[knot[0] - 18, knot[1] + 40], [knot[0] + 6, knot[1] + 50], [knot[0] + 27, knot[1] + 34]].slice(0, n);
  let o = '';
  for (const e of ends) { const pts = qcurve(knot, lerpP(knot, e, 0.5).map((v, i) => v + (i ? 3 : 0)), e, 9);
    o += g >= 3 ? P.shape(strip(pts, 1.8), { color: IRON, shadow: 0, side: false, catch: false, decor: pts.slice(1).map(([x, y]) => `<path d="${circ(x, y, 1.1)}" fill="${shade(IRON, 0.6)}"/>`).join('') })
      : P.shape(strip(pts, 1.7), { color: crude ? TWINE : CORD, shadow: 0, side: false, catch: false }); }
  for (const e of ends) {
    if (crude) o += P.shape(blob([[e[0] - 8, e[1] - 2], [e[0] - 3, e[1] - 8.5], [e[0] + 6, e[1] - 6], [e[0] + 8, e[1] + 3], [e[0] + 1, e[1] + 8.5], [e[0] - 6.5, e[1] + 6]], 0.9), { color: RAG, shadow: 0, decor: stroke(`M ${f(e[0] - 7)} ${f(e[1] - 1)} L ${f(e[0] + 6)} ${f(e[1] + 4)}`, shade(RAG, 0.66), 1.3) });
    else if (g === 1) o += P.shape(circ(e[0], e[1], 8.5), { color: LEATHER, shadow: 0, decor: stroke(`M ${f(e[0] - 8.5)} ${f(e[1])} Q ${f(e[0])} ${f(e[1] + 3)} ${f(e[0] + 8.5)} ${f(e[1])}`, shade(LEATHER, 0.62), 1.3) }); // stitched leather balls
    else if (g === 2) o += P.shape(circ(e[0], e[1], 8), { color: '#7E848E', shadow: 0 }); // iron balls
    else o += P.shape(roundPoly(Array.from({ length: 12 }, (_, i) => { const t = i * Math.PI / 6, r = i % 2 ? 7.4 : 10.4; return [e[0] + Math.cos(t) * r, e[1] + Math.sin(t) * r]; }), 1.4), { color: '#7E848E', shadow: 0 }); // spiked
  }
  o += P.shape(circ(knot[0], knot[1], 4.4), { color: g >= 3 ? IRON : TWINE, shadow: 1 });
  return { svg: o, A: { line: [ends[0], ends[ends.length - 1]], path: ends, grip: knot } };
}
function drawBoomerang(P, s, M, c) {
  const g = gi(s), crude = s.grade === 'crude', E = c;
  const arms = g >= 3 ? [[[E[0] + 24, E[1] - 14], [E[0] + 36, E[1] - 16]], [[E[0] + 10, E[1] + 24], [E[0] + 14, E[1] + 40]]]
    : [[[E[0] + 18, E[1] - 12], [E[0] + 34, E[1] - 16]], [[E[0] + 12, E[1] + 20], [E[0] + 20, E[1] + 38]]];
  const W = crude ? 4.2 : g >= 2 ? 6 : 5.4;
  let d = '';
  for (const arm of arms) { let sp = qcurve(E, arm[0], arm[1], 9); if (crude) sp = sp.map(([x, y], i) => [x + Math.sin(i * 2.1) * 0.9, y + Math.cos(i * 1.3) * 0.9]); d += ribbon(sp, (u) => W * (1 - 0.25 * u)) + ' '; }
  let dec = '';
  if (crude || M.bark) dec += [[E[0] + 12, E[1] - 8], [E[0] + 10, E[1] + 18]].map(([x, y]) => stroke(`M ${f(x - 2)} ${f(y)} l 4 1`, shade(M.c, 0.6), 1.4)).join('');
  if (s.deco.includes('carved') || g >= 2) for (const arm of arms) { const sp = qcurve(E, arm[0], arm[1], 9); sp.slice(3, 8).forEach((p, i) => { if (i % 2 === 0) { const [tx, ty] = tangentAt(sp, 3 + i), w = W * 0.55; dec += stroke(line([[p[0] - ty * w, p[1] + tx * w], [p[0] + ty * w, p[1] - tx * w]]), shade(M.c, 0.6), 1.3); } }); }
  let o = P.shape(d, { color: M.c, shadow: 0, decor: dec });
  if (g >= 3 || s.deco.includes('gilt')) for (const arm of arms) { const sp = qcurve(E, arm[0], arm[1], 9), seg = sp.slice(-3); const [tx, ty] = tangentAt(sp, 8); seg.push([arm[1][0] + tx * 2, arm[1][1] + ty * 2]); o += P.shape(ribbon(seg, () => W * 0.75 + 1.2, 0.8), { color: g >= 4 || s.deco.includes('gilt') ? GILT : HORNCAP, shadow: 1.5 }); }
  return { svg: o, A: { line: [arms[0][1], arms[1][1]], path: [arms[0][1], E, arms[1][1]], grip: E } };
}
function drawChakram(P, s, M, c) {
  const g = gi(s), C = c, R = 19, w = 4.6;
  let d = `${circ(C[0], C[1], R + w)} ${circ(C[0], C[1], R - w)}`;
  let o = P.shape(d, { color: M.c, shadow: 0, rule: 'evenodd' });
  if (g >= 3) { o += P.shape(`${rr(C[0], C[1], 4.4, (R - w) * 2 + 3, 2)} ${rr(C[0], C[1], (R - w) * 2 + 3, 4.4, 2)}`, { color: M.c, shadow: 1.5 }); o += P.shape(circ(C[0], C[1], 4.6), { color: GILT, shadow: 1.5 }); }
  return { svg: o, A: { line: [[C[0] - R, C[1]], [C[0] + R, C[1]]], path: Array.from({ length: 13 }, (_, i) => [C[0] + Math.cos(i * Math.PI / 6) * R, C[1] + Math.sin(i * Math.PI / 6) * R]), grip: c } };
}
function drawPipe(P, s, M) {
  const g = gi(s), crude = s.grade === 'crude', X = 100, y0 = 146, y1 = g >= 3 ? 214 : 208, w = g >= 2 ? 4.2 : 3.8;
  const sp = Array.from({ length: 9 }, (_, i) => [X + (crude ? Math.sin(i * 1.9) * 1 : 0), lerp(y0, y1, i / 8)]);
  let dec = '';
  if (M.nodes || crude) for (let y = y0 + 9; y < y1 - 2; y += crude ? 11 : 15) dec += stroke(`M ${f(X - w)} ${f(y)} H ${f(X + w)}`, shade(M.c, 0.66), 1.6);
  if (s.deco.includes('carved')) for (let y = y0 + 14; y < y1 - 6; y += 6) dec += stroke(`M ${f(X - w)} ${f(y)} L ${f(X)} ${f(y + 3)} L ${f(X + w)} ${f(y)}`, shade(M.c, 0.6), 1.1);
  if (s.condition === 'cracked') dec += stroke(line([[X - 1, y0 + 34], [X + 1.5, y0 + 40], [X - 1, y0 + 46]]), shade(M.c, 0.42), 1.3);
  let o = P.shape(ribbon(sp, (u) => w * (crude ? 1 + 0.12 * Math.sin(u * 20) : 1)), { color: M.c, shadow: 0, decor: dec });
  if (g >= 2) o += P.shape(ribbon([[X, y0 - 1], [X, y0 + 7]], () => w + 1.6, 0.7), { color: s.deco.includes('gilt') ? GILT : HORNCAP, shadow: 1.5 }); // a mouthpiece
  if (g >= 3) for (const y of [y0 + 30, y1 - 4]) o += P.shape(ribbon([[X, y - 2], [X, y + 2]], () => w + 1.2, 0.7), { color: IRON, shadow: 1.5 });
  if (s.deco.includes('wrap')) o += P.shape(ribbon([[X, y0 + 40], [X, y0 + 48]], () => w + 1.2, 0.7), { color: '#B9483F', shadow: 1.5 });
  return { svg: o, A: { line: [[X, y0], [X, y1]], path: sp, grip: [X, y0 + 22], muzzle: [X, y1] } };
}

// ---------------------------------------------------------------- putting a piece together
// The parts: armL (the hand on the weapon's body), armR (the drawing hand, or the whole one-handed weapon), ammo (its own
// outline, riding with armR), where the ammo goes (before armR: under the drawing fist; after: over it), whether the gear
// goes under the body (crossbows, the blowpipe), and the anchor for effects. held: on a figure (fists drawn).
export function rangedParts(specIn, folkSpec = {}, { held = true, pre = 'rg' } = {}) {
  const s = normal(specIn), F = FAMILIES[s.family], M = MATERIALS[s.material], B = BUILDS[folkNormal(folkSpec).body] || BUILDS.average;
  const P = new Pen(pre);
  let armL = '', armR = '', ammo = '', ammoAt = 'before', under = false, both = false, A = null, point = null;
  const am = s.ammo;
  switch (F.kind) {
    case 'bow': {
      const r = drawBow(P, s, F, M, held);
      armL = r.svg; both = true;
      if (held) armL += fist(P, B, r.grip[0], r.grip[1] - 0.5, 0);
      const chordY = r.chord ? r.chord[1] : null;
      // the drawing fist on the string under the chin; the arrow comes out of its front, the fletch first (as it does
      // drawn to the chin), under the fist so the fist covers its nock; over the bow and the bow fist, its own outline
      const fy = (chordY ?? 146) + 4;
      if (chordY != null && (held || am)) { P.fresh(); const a = drawArrow(P, am && am.family === 'arrow' ? am : { family: 'arrow', head: 'field' }, 100, fy + B.hand[1] / 2 + 0.5, fy + B.hand[1] / 2 + 0.5 + ARROW_SVG); ammo = a.svg; point = a.point; ammoAt = 'before'; }
      P.fresh();
      if (held) armR = fist(P, B, 100, fy, 0);
      A = r.A; break;
    }
    case 'xbow': {
      const r = drawXbow(P, s, F, M); const x0 = F.xb;
      armR = r.svg; under = !x0.one; both = !x0.one;
      if (held) {
        if (x0.one) armR = fist(P, B, x0.x, x0.butt + 10, 0) + r.svg; // the hand crossbow drawn over the fist that holds its grip
        else armR += fist(P, B, x0.x - 12, x0.fy, 0, true) + fist(P, B, x0.x + 12, x0.fy, 0, true);
      }
      if (s.condition !== 'snapped') { P.fresh(); const b = drawBolt(P, am && am.family === 'bolt' ? am : { family: 'bolt', head: 'quarrel' }, x0.x, r.nock[1] - 6, r.nock[1] + (x0.one ? 30 : 36)); ammo = b.svg; point = b.point; ammoAt = 'after'; }
      A = r.A; break;
    }
    case 'slingshot': {
      const r = drawSlingshot(P, s, M); both = true;
      armL = r.fork + (held ? fist(P, B, 100, 196, 0) : '');
      P.fresh(); armR = held ? fist(P, B, 100, r.pouch[1] - 16, 0) : ''; // (p25-gear: the right fist pinches the band's middle, as the Archer's holds the string)
      P.fresh(); const st = drawShot(P, am && am.family === 'shot' ? am : { family: 'shot', head: 'pebble' }, r.pouch[0], r.pouch[1], 7.5); ammo = st.svg; point = st.point; ammoAt = 'after';
      A = r.A; break;
    }
    case 'sling': {
      const r = drawSling(P, s, B, held);
      armR = r.svg + (held ? fist(P, B, B.hr[0], B.hr[1], B.hr[2]) : '');
      P.fresh(); const st = drawShot(P, am && am.family === 'shot' ? am : { family: 'shot', head: s.grade === 'fine' ? 'lead' : 'pebble' }, r.pouch[0], r.pouch[1] - 1, 9.5); ammo = st.svg; point = st.point; ammoAt = 'after';
      A = r.A; break;
    }
    case 'rock': { // the rock is thrown: it is the ammo, with its own outline, in the fist
      const c = [B.hr[0] + 3, B.hr[1] + 20];
      armR = held ? fist(P, B, B.hr[0], B.hr[1], B.hr[2]) : '';
      P.fresh(); ammo = drawRock(P, s, c); point = c; ammoAt = 'before';
      A = { line: [[c[0] - 10, c[1]], [c[0] + 10, c[1]]], path: [c], grip: [B.hr[0], B.hr[1]] }; break;
    }
    case 'stars': { // as the Ninja holds his: the star in front of the fist, the fist over its back point
      const c = [B.hr[0] + 1, B.hr[1] + 25];
      armR = drawStar(P, s, M, c, 0) + (held ? fist(P, B, B.hr[0] - 2, B.hr[1] + 4, B.hr[2] - 2) : '');
      point = c; A = { line: [[c[0] - 20, c[1]], [c[0] + 20, c[1]]], path: [c], grip: [B.hr[0], B.hr[1]] }; break;
    }
    case 'bolas': { const r = drawBolas(P, s, [B.hr[0] + 1, B.hr[1] + 9]); armR = r.svg + (held ? fist(P, B, B.hr[0], B.hr[1], B.hr[2]) : ''); A = r.A; point = r.A.path[1] || r.A.path[0]; break; }
    case 'boomerang': { const r = drawBoomerang(P, s, M, [B.hr[0] + 2, B.hr[1] + 6]); armR = r.svg + (held ? fist(P, B, B.hr[0], B.hr[1], B.hr[2]) : ''); A = r.A; point = r.A.path[2]; break; }
    case 'chakram': { const c = [B.hr[0] + 12, B.hr[1] + 28]; const r = drawChakram(P, s, M, c); armR = r.svg + (held ? fist(P, B, B.hr[0], B.hr[1], B.hr[2]) : ''); A = r.A; point = c; break; }
    case 'pipe': { const r = drawPipe(P, s, M); armR = r.svg + (held ? fist(P, B, 89, 168, 0, true) + fist(P, B, 111, 172, 0, true) : ''); under = true; both = true; A = r.A; point = r.A.muzzle; break; }
  }
  return { s, defs: P.defs.join('\n'), armL, armR, ammo, ammoAt, under, both, anchor: { line: A.line, point: point || A.grip, path: A.path } };
}

// where an animated effect sits on the held weapon, in the 220-box figure frame (any build): line runs along the bow's
// limbs (tip to tip) or the crossbow's prod or the weapon's length; point is the nocked arrow's head, the bolt's, the
// stone's, the star's centre, the blowpipe's muzzle. path: points along the weapon, for an effect that runs along it.
// (round 25, lane r25-ranged: for the casters lane's animated effects; nothing is baked into the art)
export function fxAnchor(spec, build = 'average') {
  const B = BUILDS[build] || BUILDS.average, p = rangedParts(spec, { body: BUILDS[build] ? build : 'average' }, { held: true, pre: 'fx' });
  const k = B.scale || 1, T = ([x, y]) => [Math.round((100 + (x - 100) * k) * 10) / 10, Math.round((104 + (y - 104) * k) * 10) / 10];
  return { line: p.anchor.line.map(T), point: T(p.anchor.point), path: (p.anchor.path || []).map(T) };
}

const ammoGroup = (p, pivot, T = '') => p.ammo ? `<g id="ammo" data-ink="own" data-follow="arm-r" data-pivot="${pivot}"${T}><!-- the ammunition: its own outline, riding with the drawing hand -->${p.ammo}</g>\n` : '';
// the item alone (a hero-box SVG: #sprite holds it, no figure, no fists); the bow with its string straight
export function rangedSvg(spec, { pre = 'rg' } = {}) {
  const p = rangedParts(spec, {}, { held: false, pre });
  const L = p.armL ? `<g id="arm-l" data-pivot="46 108">${p.armL}</g>\n` : '', R = p.armR ? `<g id="arm-r" data-pivot="154 108">${p.armR}</g>\n` : '<g id="arm-r" data-pivot="154 108"></g>\n', Am = ammoGroup(p, '154 108');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- ${describeRanged(p.s)} (round 25, lane r25-ranged; made by js/gear-ranged.js) -->\n<defs>\n${p.defs}\n</defs>\n<g id="sprite">\n${L}${p.ammoAt === 'before' ? Am + R : R + Am}</g>\n</svg>\n`;
}
// the plain person holding it: folkSvg with its fists swapped for the gear's (the gear draws its own fists)
export function rangedOnFolk(spec, folkSpec = {}, { pre = 'rg' } = {}) {
  const fs = folkNormal(folkSpec), B = BUILDS[fs.body] || BUILDS.average;
  const p = rangedParts(spec, fs, { held: true, pre });
  let svg = folkSvg(fs);
  const T = B.scale ? ` transform="translate(100 104) scale(${B.scale}) translate(-100 -104)"` : '';
  const i = svg.indexOf('<g id="arm-l"'), j = svg.lastIndexOf('</g>\n</svg>');
  const folkArms = svg.slice(i, j), restL = folkArms.slice(0, folkArms.indexOf('<g id="arm-r"'));
  const L = p.armL ? `<g id="arm-l" data-pivot="${B.pl.join(' ')}"${T}><!-- ${p.s.family}: the hand on the weapon's body -->${p.armL}</g>\n` : p.both ? '' : restL;
  const R = `<g id="arm-r" data-pivot="${B.pr.join(' ')}"${T}><!-- ${p.s.family} -->${p.armR}</g>\n`, Am = ammoGroup(p, B.pr.join(' '), T);
  const gear = L + (p.ammoAt === 'before' ? Am + R : R + Am);
  svg = svg.slice(0, i) + (p.under ? (p.both ? '' : restL) : gear) + svg.slice(j);
  if (p.under) { const b = svg.indexOf('<g id="body"'); svg = svg.slice(0, b) + (p.both ? gear : (L === restL ? '' : L) + (p.ammoAt === 'before' ? Am + R : R + Am)) + svg.slice(b); }
  svg = svg.replace('</defs>', p.defs + '\n</defs>').replace('<!-- FOLK', `<!-- HOLDS ${describeRanged(p.s)} (js/gear-ranged.js). FOLK`);
  return svg;
}
export function describeRanged(s) {
  s = normal(s); const F = FAMILIES[s.family];
  return [GRADE_NAMES[s.grade], F.name.toLowerCase().includes(MATERIALS[s.material].name.toLowerCase()) ? '' : MATERIALS[s.material].name.toLowerCase(), F.name.toLowerCase(), s.condition !== 'sound' ? `(${CONDITIONS[s.condition].toLowerCase()})` : '', s.deco.length ? 'with ' + s.deco.map((d) => DECOS[d].toLowerCase()).join(', ') : ''].filter(Boolean).join(' ');
}

// ammunition alone at the size it is drawn on the weapon, lying along +y (or across, flat: the point to the right)
export function ammoSvg(a, { pre = 'am', flat = false } = {}) {
  const P = new Pen(pre); let r;
  if (a.family === 'bolt') r = drawBolt(P, a, 100, 82, 124);
  else if (a.family === 'shot') r = drawShot(P, a, 100, 100, 9.5);
  else r = drawArrow(P, a, 100, 100 - ARROW_SVG / 2, 100 + ARROW_SVG / 2);
  const o = flat && a.family !== 'shot' ? `<g transform="rotate(-90 100 100)">${r.svg}</g>` : r.svg;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<defs>\n${P.defs.join('\n')}\n</defs>\n<g id="sprite">\n<g id="ammo">${o}</g>\n</g>\n</svg>\n`;
}
