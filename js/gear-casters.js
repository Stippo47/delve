// Casting gear (round 24, lane a24-casters). The designer: "Get agents to make BUNCH OF ASSETS. Trying as hard to stay
// with the stuff we have now." This lane's pool: what a caster holds. The designer's own base weapon, "amber wand (simple
// weak sparks)", and its material levels; wands, rods, sceptres, staffs, orbs, tomes, fetishes, censers, holy symbols and
// flasks. Nothing here is wired into the game (no unit creator yet).
//
// Built in code, never a finished picture: casterSvg(spec) gives the item alone, dressFolk(folkSpec, spec) a plain person
// (js/folk.js) holding it, laid out like a hero's file. A spec is { family, form, material, grade, condition, decor,
// school, hand }, any mix (see normalCaster). What tells items apart, in order (docs/creator22.md, "a grade step changes a
// shape seen from above; colour never counts"): the family's length and how it is held; the form's head shape; the
// grade's mounting (crude: lashed with twine and bent; good: a collar; fine: claws round the focus and a butt cap;
// legendary: flanges and a halo); the condition (cracked, splintered, mended...); decoration that hangs off it; then the
// school, which is an effect on the head (flame licks, frost crust, drips, motes...) and never a bare recolour.
//
// Drawing follows today's casters (art/heroes/pyromancer.svg, frost, storm, necromancer, warlock, cleric, druid, shaman,
// waterMage, seer, alchemist): the item lies in the right fist, the shaft running back behind the shoulder (in a weapon
// part drawn before #body, so only the fist shows over it), the head forward past the fist. The rendering is the heroes'
// (folk.js's port of tools/art-heroart/A2/lib.py): soft top-left-lit fills, a darker right side, a contact shadow cast
// down onto what was drawn before, no outline in the file (js/parts.js adds it).
import { folkSvg, shade, light, normal as normalFolk } from './folk.js';

// ---------------------------------------------------------------- colour and geometry (as folk.js)
const hx = (c) => { c = c.replace('#', ''); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255); };
const to = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0')).join('').toUpperCase();
const mixc = (a, b, t) => { const p = hx(a), q = hx(b); return to(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
const f = (v) => String(Math.round(v * 10) / 10);
const R = Math.PI / 180;
const circ = (cx, cy, r) => `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)} Z`;
const ell = (cx, cy, rx, ry) => `M ${f(cx - rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)} Z`;
function rr(cx, cy, w, h, r) {
  const x = cx - w / 2, y = cy - h / 2; r = Math.min(r, w / 2, h / 2);
  return `M ${f(x + r)} ${f(y)} H ${f(x + w - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)} V ${f(y + h - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)} H ${f(x + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)} V ${f(y + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)} Z`;
}
const area = (pts) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a; };
const cw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts);
const poly = (pts) => 'M ' + cw(pts).map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
function blob(pts, t = 1) { // a closed smooth curve through the points, clockwise
  pts = cw(pts); const n = pts.length; let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
const qcurve = (p0, p1, p2, n = 9) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]]; });
function ribbon(spine, wAt, t = 0.85) { // a strip along a spine, half-width wAt(t); clockwise
  const n = spine.length, L = [], Rr = [];
  spine.forEach(([x, y], i) => {
    const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, n - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = wAt(i / (n - 1)); L.push([x - dy / d * w, y + dx / d * w]); Rr.push([x + dy / d * w, y - dx / d * w]);
  });
  return blob(L.concat(Rr.reverse()), t);
}
const band = (spine, w) => ribbon(spine, () => w);
const circles = (cs) => cs.map(([x, y, r]) => circ(x, y, r)).join(' ');
const rot = ([x, y], a, [cx, cy] = [0, 0]) => { const c = Math.cos(a * R), s = Math.sin(a * R); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
// a star: n points, outer r1, inner r2, turned a degrees (a point at -y when a = 0)
const star = (cx, cy, n, r1, r2, a = 0) => poly(Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r2 : r1, t = (a + i * 180 / n - 90) * R; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; }));
// a drop with its point towards (dx, dy) (unit), round end radius r at (cx, cy), length len
function drop(cx, cy, r, len, dx = 0, dy = -1) {
  const tip = [cx + dx * len, cy + dy * len], nx = -dy, ny = dx;
  return blob([tip, [cx + nx * r * 0.9 + dx * r * 0.2, cy + ny * r * 0.9 + dy * r * 0.2], [cx + nx * r * 0.7 - dx * r * 0.75, cy + ny * r * 0.7 - dy * r * 0.75], [cx - dx * r, cy - dy * r], [cx - nx * r * 0.7 - dx * r * 0.75, cy - ny * r * 0.7 - dy * r * 0.75], [cx - nx * r * 0.9 + dx * r * 0.2, cy - ny * r * 0.9 + dy * r * 0.2]], 0.9);
}
// a flame: a soft body with three licks pointing towards -y, size s, at (cx, cy) = the middle of its round base
const flame = (cx, cy, s, lean = 0) => blob([[0, 0], [-0.62, -0.2], [-0.58, -0.62], [-0.34, -0.9], [-0.28, -0.56], [-0.06, -1.32], [0.12, -0.7], [0.36, -1.02], [0.6, -0.5], [0.6, -0.12]].map(([x, y]) => [cx + (x + lean * -y * 0.3) * s, cy + (y + 0.5) * s]), 0.9);
const stroke = (d, col, w, op = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
const line = (pts) => 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ');
const INK = '#2B2230';

// ---------------------------------------------------------------- the builder: a small cousin of folk.js's Sprite, drawing in
// the item's own frame (origin = where the fist grips, +y = forward along the item towards its head), inside a group turned to
// where it is held. Two layers: 'under' (the item: drawn before the fist, in the weapon part) and 'over' (what sits on the
// hand: an orb in the palm, flames over a censer).
class Kit {
  constructor(prefix, a) { this.p = prefix; this.a = a; this.T = ''; this.defs = []; this.L = { under: [], over: [] }; this.layer = 'under'; this.n = 0; this.cache = new Map(); this.shapes = []; }
  to(layer) { this.layer = layer; return this; }
  id(k) { return this.p + k + (++this.n); }
  grad(c, kind) {
    const key = c + kind; if (this.cache.has(key)) return this.cache.get(key);
    const i = this.p + 'g' + (this.cache.size + 1);
    if (kind === 'fill') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.1)}"/><stop offset="1" stop-color="${shade(c, 0.86)}"/></linearGradient>`);
    else if (kind === 'side') { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" x1="0.45" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.42"/></linearGradient>`); }
    else if (kind === 'pole') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${light(c, 1.16)}"/><stop offset="0.55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, 0.74)}"/></linearGradient>`);
    else if (kind === 'glass') this.defs.push(`<radialGradient id="${i}" cx="0.36" cy="0.32" r="0.78"><stop offset="0" stop-color="${mixc(light(c, 1.25), '#FFFFFF', 0.45)}"/><stop offset="0.45" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, 0.62, 1.1)}"/></radialGradient>`);
    else if (kind === 'glow') this.defs.push(`<radialGradient id="${i}" cx="0.5" cy="0.55" r="0.6"><stop offset="0" stop-color="${mixc(c, '#FFFFFF', 0.75)}"/><stop offset="0.55" stop-color="${light(c, 1.1)}"/><stop offset="1" stop-color="${shade(c, 0.85)}"/></radialGradient>`);
    this.cache.set(key, i); return i;
  }
  def(s) { this.defs.push(s); }
  raw(s) { this.L[this.layer].push(this.T ? `<g transform="${this.T}">${s}</g>` : s); }
  push(s) { this.L[this.layer].push(s); }
  // o: color | fill; kind (fill | pole | glass | glow); shadow (how far down its contact shadow falls on what came before,
  // in screen units); side (the darker right side); decor (drawn inside it); over (a second paint); mask (a mask id);
  // catch (later shadows fall on it); rule
  shape(d, o = {}) {
    const { color = null, fill = null, kind = 'fill', shadow = 3, sop = 0.3, side = true, decor = '', over = null, mask = null, rule = null, T = this.T } = o;
    const sid = this.id('s'), fr = rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : '', tr = T ? ` transform="${T}"` : '';
    this.defs.push(`<path id="${sid}" d="${d}"${fr}${tr}/>`);
    let s = '';
    if (shadow && this.shapes.length) {
      const cid = this.id('u'), sx = Math.sin(this.a * R) * shadow, sy = Math.cos(this.a * R) * shadow;
      this.defs.push(`<clipPath id="${cid}">${this.shapes.map((x) => `<use href="#${x}"/>`).join('')}</clipPath>`);
      s += `<g clip-path="url(#${cid})"><use href="#${sid}" transform="translate(${f(sx)} ${f(sy)})" fill="${INK}" opacity="${sop}"/></g>`;
    }
    s += `<use href="#${sid}" fill="${fill || `url(#${this.grad(color, kind)})`}"/>`;
    if (side && color && kind !== 'glass' && kind !== 'glow') s += `<use href="#${sid}" fill="url(#${this.grad(color, 'side')})"/>`;
    if (over) s += `<use href="#${sid}" fill="${over}"/>`;
    if (decor) { const cid = this.id('c'); this.defs.push(`<clipPath id="${cid}"><use href="#${sid}"/></clipPath>`); s += `<g clip-path="url(#${cid})">${T ? `<g transform="${T}">${decor}</g>` : decor}</g>`; }
    if (o.catch !== false) this.shapes.push(sid);
    this.push(mask ? `<g mask="url(#${mask})">${s}</g>` : s);
    return sid;
  }
  // a mask that bites a wedge (pts) out of whatever is drawn under it
  bite(pts) { const id = this.id('m'); this.defs.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="400" height="400"><rect x="-200" y="-200" width="400" height="400" fill="#FFFFFF"/><path d="${poly(pts)}" fill="#000000"${this.T ? ` transform="${this.T}"` : ''}/></mask>`); return id; }
}

// ---------------------------------------------------------------- what there is to pick from
// Families: how it is held and how long it is (back: behind the fist; front: from the fist to where the head sits; w: shaft
// width; a: the angle it is held at, degrees, as today's casters hold theirs; hand: r or l by default).
export const FAMILIES = {
  wand: { name: 'Wand', back: 10, front: 40, w: 6, a: 10, hand: 'r', note: 'short, one hand, quick' },
  rod: { name: 'Rod', back: 30, front: 52, w: 7.5, a: 14, hand: 'r', note: 'longer and heavier than a wand, one hand' },
  sceptre: { name: 'Sceptre', back: 14, front: 34, w: 7, a: 12, hand: 'r', note: 'short and ornate, one hand' },
  staff: { name: 'Staff', back: 100, front: 12, w: 9, a: 19, hand: 'r', note: 'long, back past the shoulder, head forward' },
  orb: { name: 'Orb', back: 0, front: 0, w: 0, a: 6, hand: 'r', note: 'a ball sitting in the open hand' },
  tome: { name: 'Tome', back: 0, front: 0, w: 0, a: -8, hand: 'l', note: 'a book in the off hand' },
  fetish: { name: 'Fetish', back: 6, front: 16, w: 5, a: -14, hand: 'l', note: 'a small charm on a stick, off hand' },
  censer: { name: 'Censer', back: 0, front: 0, w: 0, a: -6, hand: 'r', note: 'a smoking pot swung on a chain' },
  symbol: { name: 'Holy symbol', back: 6, front: 14, w: 6, a: -10, hand: 'l', note: 'held up in the off hand' },
  flask: { name: 'Flask', back: 0, front: 0, w: 0, a: -12, hand: 'l', note: 'a glass held by the neck, off hand' },
};
// how much bigger than its drawing an item is drawn in the hand (the heroes' held things are big: weapons not too small)
export const HOLD = {wand: 1.5, rod: 1.3, sceptre: 1.4, staff: 1, orb: 1.25, tome: 1.1, fetish: 1.4, censer: 1.2, symbol: 1.35, flask: 1.35};
// where along the item the fist closes (its frame's y): one-hand things are held well up the handle so the head sits just
// past the fist, as the Warlock holds his sceptre and every mage their staff
export const GRIP = { wand: 26, rod: 34, sceptre: 22, staff: 12, orb: 0, tome: 0, fetish: 4, censer: 0, symbol: 12, flask: 0 };
// how much bigger the head is drawn than the shaft's own scale (a staff's head is big, like the heroes')
export const HEADSCALE = { wand: 1.1, rod: 1.2, sceptre: 1.15, staff: 1.6, symbol: 1, fetish: 1.1 };
// Material: what the shaft (or the body of the item) is made of. A ladder like the designer's sword one ("crude wood, wood,
// stone, copper, iron, etc."); each kind also changes a shape (a twig bends and has knots, bone has knuckles, stone is
// blocky, metal has bands, glass is faceted), not only a colour.
export const MATERIALS = {
  twig: { name: 'Twig', c: '#8C6A45', kind: 'twig' },
  wood: { name: 'Wood', c: '#A87444', kind: 'wood' },
  ash: { name: 'Pale ash', c: '#CFAF86', kind: 'wood' },
  blackthorn: { name: 'Blackthorn', c: '#5C4238', kind: 'wood' },
  bone: { name: 'Bone', c: '#E6DCC2', kind: 'bone' },
  stone: { name: 'Stone', c: '#9C978D', kind: 'stone' },
  copper: { name: 'Copper', c: '#CF8148', kind: 'metal' },
  bronze: { name: 'Bronze', c: '#B98A40', kind: 'metal' },
  iron: { name: 'Iron', c: '#7E8592', kind: 'metal' },
  silver: { name: 'Silver', c: '#CCD2DB', kind: 'metal' },
  gold: { name: 'Gold', c: '#F2B53A', kind: 'metal' },
  obsidian: { name: 'Obsidian', c: '#433A55', kind: 'glass' },
  crystal: { name: 'Crystal', c: '#BDE6F0', kind: 'glass' },
};
export const MATERIAL_LADDER = ['twig', 'wood', 'bone', 'stone', 'copper', 'iron', 'silver', 'gold', 'crystal'];
// Grade: the make. Each step changes a shape at the head (and the head's size), never only a colour.
export const GRADES = [
  { id: 0, name: 'Crude', note: 'bent, the head lashed on with twine, smaller' },
  { id: 1, name: 'Plain', note: 'straight, a plain head' },
  { id: 2, name: 'Good', note: 'a collar under the head, a butt cap' },
  { id: 3, name: 'Fine', note: 'claws round the head, bands down the shaft' },
  { id: 4, name: 'Legendary', note: 'flanges spread from the collar, a halo over the head' },
];
export const CONDITIONS = {
  whole: { name: 'Whole' },
  worn: { name: 'Worn', note: 'nicks in the shaft, a frayed wrap hanging loose, a chip off the head' },
  cracked: { name: 'Cracked', note: 'a crack through the head, a piece bitten out of it' },
  splintered: { name: 'Splintered', note: 'snapped short behind the hand, splinters standing off a split' },
  mended: { name: 'Mended', note: 'a break bound up with splints and rope' },
  shattered: { name: 'Shattered', note: 'the head half gone, its shards hanging in the air' },
};
export const DECORS = {
  wrap: { name: 'Grip wrap' }, bands: { name: 'Metal bands' }, runes: { name: 'Carved runes' }, studs: { name: 'Gem studs' },
  ribbons: { name: 'Ribbons' }, feathers: { name: 'Feathers' }, beads: { name: 'Bead string' }, charms: { name: 'Bone charms' },
  bells: { name: 'Bells' }, gilt: { name: 'Gilt scrolls' },
};
// Schools (docs/creator22b.md section 6 and the designer's notes on it: alchemy its own school, plants elemental, hexes
// their own, occult demonic/eldritch, blood, mind; druids nature). Each has a focus colour and an effect with its own
// shapes on the head; the colour alone is never the difference.
export const SCHOOLS = {
  none: { name: 'None', c: '#F0A33A', group: '' },
  fire: { name: 'Fire', c: '#FF8A2E', group: 'Elemental', fx: 'flame licks and embers' },
  frost: { name: 'Frost', c: '#9EDDFA', group: 'Elemental', fx: 'an ice crust and snow motes' },
  water: { name: 'Water', c: '#45AEEA', group: 'Elemental', fx: 'drips and bubbles' },
  earth: { name: 'Earth', c: '#B08A58', group: 'Elemental', fx: 'pebbles circling, a stone crust' },
  air: { name: 'Air', c: '#CFF3EC', group: 'Elemental', fx: 'wind curls and a feather' },
  storm: { name: 'Lightning', c: '#FFE155', group: 'Elemental', fx: 'crackling bolts and sparks' },
  plant: { name: 'Plants', c: '#7CC456', group: 'Elemental', fx: 'a vine with leaves and a bloom' },
  radiant: { name: 'Radiant', c: '#FFE08A', group: 'Radiant', fx: 'a ring of rays and glints' },
  dark: { name: 'Necromancy', c: '#A8F060', group: 'Dark', fx: 'green soul fire and a bone charm' },
  alchemy: { name: 'Alchemy', c: '#F27FC8', group: 'Alchemy', fx: 'bubbling drips and a vial tied on' },
  hex: { name: 'Hexes', c: '#B472E6', group: 'Hexes', fx: 'knotted thread and dangling charms' },
  occult: { name: 'Demonic', c: '#E8386E', group: 'Occult', fx: 'little horns and red-violet flame' },
  eldritch: { name: 'Eldritch', c: '#52C9AE', group: 'Occult', fx: 'feelers curling, an eye' },
  blood: { name: 'Blood', c: '#D8283A', group: 'Blood', fx: 'thorns and red drips' },
  mind: { name: 'Mind', c: '#C8B6FF', group: 'Mind', fx: 'stones and a ring floating round it' },
  nature: { name: 'Nature', c: '#8BB84A', group: 'Nature', fx: 'leaves, moss and a feather' },
};

// ---------------------------------------------------------------- the spec
const BASE_SPEC = { family: 'wand', form: 'amber', material: null, grade: 1, condition: 'whole', decor: [], school: 'none', hand: null };
export function normalCaster(spec = {}) {
  const s = { ...BASE_SPEC, ...spec };
  if (!FAMILIES[s.family]) s.family = 'wand';
  const forms = FORMS[s.family];
  if (!forms[s.form]) s.form = Object.keys(forms)[0];
  const F = forms[s.form];
  if (!MATERIALS[s.material]) s.material = F.material || 'wood';
  s.grade = Math.max(0, Math.min(4, Math.round(+s.grade || 0)));
  if (!CONDITIONS[s.condition]) s.condition = 'whole';
  s.decor = (Array.isArray(s.decor) ? s.decor : []).filter((d) => DECORS[d]);
  if (!SCHOOLS[s.school]) s.school = 'none';
  if (s.hand !== 'r' && s.hand !== 'l') s.hand = F.hand || FAMILIES[s.family].hand;
  return s;
}
const ORDER = ['family', 'form', 'material', 'grade', 'condition', 'school', 'hand'];
export const casterKey = (spec) => { const s = normalCaster(spec); return ORDER.map((k) => s[k]).join('.') + '.' + s.decor.join('+'); };
export function parseCasterKey(key) { const p = String(key).split('.'), s = {}; ORDER.forEach((k, i) => { s[k] = p[i]; }); s.grade = +s.grade; s.decor = (p[ORDER.length] || '').split('+').filter(Boolean); return normalCaster(s); }
export function describeCaster(spec) {
  const s = normalCaster(spec), F = FORMS[s.family][s.form];
  const bits = [GRADES[s.grade].name.toLowerCase(), F.name.toLowerCase()];
  if (F.mat !== false) bits.push(`(${MATERIALS[s.material].name.toLowerCase()})`);
  if (s.condition !== 'whole') bits.unshift(CONDITIONS[s.condition].name.toLowerCase());
  if (s.school !== 'none') bits.push(`with a ${SCHOOLS[s.school].name.toLowerCase()} touch`);
  if (s.decor.length) bits.push('dressed with ' + s.decor.map((d) => DECORS[d].name.toLowerCase()).join(', '));
  return bits.join(' ');
}

// ---------------------------------------------------------------- shared pieces
const GS = [0.84, 0.94, 1, 1.06, 1.14]; // the head's size by grade
const ROPE = '#B4975F', TWINE = '#C2A46A', CLOTH = '#B8483E', LEATHER = '#7A5234';
const sc = (s) => SCHOOLS[s.school];
const metalOf = (s) => (MATERIALS[s.material].kind === 'metal' ? MATERIALS[s.material].c : s.grade >= 4 ? '#F2B53A' : s.grade >= 3 ? '#CCD2DB' : '#B98A40');

// the shaft from y0 (back) to y1 (front), width w (wt at the front end); its look from the material
function shaft(K, s, y0, y1, w, wt = w, o = {}) {
  const M = MATERIALS[s.material], kind = M.kind, c = M.c, len = y1 - y0;
  const bendAmt = o.bend != null ? o.bend : kind === 'twig' ? 2.2 : s.grade === 0 ? 1.6 : 0;
  const N = Math.max(6, Math.round(len / 10));
  const spine = Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return [Math.sin(t * Math.PI * 1.6 + 0.4) * bendAmt * (len / 60), y0 + len * t]; });
  const wAt = (t) => (w + (wt - w) * t) / 2;
  let d, decor = '';
  if (kind === 'stone') { // blocks: the shaft in short segments, each a little offset
    const segs = Math.max(2, Math.round(len / 22)), parts = [];
    for (let i = 0; i < segs; i++) { const a = y0 + (len / segs) * i + 1, b = y0 + (len / segs) * (i + 1) - 1, ww = (w + (wt - w) * ((i + 0.5) / segs)) * (1 + (i % 2) * 0.12); parts.push(poly([[-ww / 2 + 0.6, a], [ww / 2, a + 1], [ww / 2 - 0.4, b], [-ww / 2, b - 0.8]])); }
    d = parts.join(' ');
  } else if (kind === 'glass') { // a long faceted crystal, pointed at both ends
    d = poly([[0, y0 - w * 0.9], [w / 2, y0], [wt / 2, y1], [0, y1 + wt * 0.7], [-wt / 2, y1], [-w / 2, y0]]);
    decor = stroke(line([[-w * 0.12, y0], [-wt * 0.12, y1]]), '#FFFFFF', 1.2, 0.55);
  } else d = ribbon(spine, wAt, 0.9);
  if (kind === 'wood' || kind === 'twig') decor += stroke(line(spine.slice(1, -1).map(([x, y]) => [x - w * 0.12, y])), shade(c, 0.66), 1.1, 0.45);
  if (kind === 'metal') decor += stroke(line([[-w * 0.18, y0 + 2], [-wt * 0.18, y1 - 2]]), light(c, 1.5), 1.2, 0.6);
  const sid = K.shape(d, { color: c, kind: kind === 'glass' ? 'fill' : 'pole', shadow: o.shadow != null ? o.shadow : 0, decor });
  // shape tells: knots on a twig, knuckles on bone
  if (kind === 'twig') {
    const at = [0.3, 0.62].map((t) => spine[Math.round(t * N)]);
    K.shape(circles(at.map(([x, y], i) => [x + (i ? -1 : 1) * w * 0.42, y, w * 0.38])), { color: shade(c, 0.9), kind: 'pole', shadow: 1.2 });
    const [nx, ny] = spine[Math.round(0.45 * N)]; // a little side shoot
    K.shape(ribbon([[nx + w * 0.3, ny], [nx + w * 1.3, ny + 3], [nx + w * 2.0, ny + 8]], (t) => w * 0.28 * (1 - t * 0.6)), { color: c, kind: 'pole', shadow: 1.5 });
  }
  if (kind === 'bone') K.shape(circles([[-w * 0.34, y0 + w * 0.2, w * 0.5], [w * 0.34, y0 + w * 0.2, w * 0.5], [-wt * 0.34, y1 - wt * 0.2, wt * 0.48], [wt * 0.34, y1 - wt * 0.2, wt * 0.48]]), { color: c, shadow: 1.2 });
  return { sid, spine };
}
// a band round the shaft at y (metal ring, twine lashing, a cloth wrap)
function ring(K, y, w, col, h = 4, o = {}) { return K.shape(rr(0, y, w + 3, h, 1.6), { color: col, kind: 'pole', shadow: 1.5, ...o }); }
function lashing(K, y, w, h = 9) { // twine wound round a joint: a short band and the crossing turns
  K.shape(rr(0, y, w + 3.4, h, 2), { color: TWINE, kind: 'pole', shadow: 1.8, decor: [0.2, 0.5, 0.8].map((t) => stroke(line([[-w, y - h / 2 + h * t - 2], [w, y - h / 2 + h * t + 2]]), shade(TWINE, 0.6), 1.2, 0.8)).join('') });
}
function wrapGrip(K, y0, y1, w, col = LEATHER) {
  const turns = Math.round((y1 - y0) / 4.2);
  K.shape(rr(0, (y0 + y1) / 2, w + 2.4, y1 - y0, 2), { color: col, kind: 'pole', shadow: 1.5, decor: Array.from({ length: turns }, (_, i) => stroke(line([[-w, y0 + i * 4.2], [w, y0 + i * 4.2 + 3]]), shade(col, 0.6), 1.1, 0.8)).join('') });
}
// a gem or ball: round, with a glint
function gem(K, cx, cy, r, col, o = {}) {
  const sid = K.shape(o.d || circ(cx, cy, r), { color: col, kind: 'glass', shadow: o.shadow != null ? o.shadow : 2.5, mask: o.mask, decor: (o.decor || '') + `<path d="${ell(cx - r * 0.36, cy - r * 0.4, r * 0.3, r * 0.2)}" fill="#FFFFFF" opacity="0.85" transform="rotate(-30 ${f(cx - r * 0.36)} ${f(cy - r * 0.4)})"/>` });
  return sid;
}
// a pointed crystal along +y (base at y0, point at y0 + len)
function crystalPt(K, cx, y0, w, len, col, o = {}) {
  const pts = [[cx - w / 2, y0], [cx - w / 2, y0 + len * 0.62], [cx, y0 + len], [cx + w / 2, y0 + len * 0.62], [cx + w / 2, y0]].map((p) => (o.a ? rot(p, o.a, [cx, y0]) : p));
  return K.shape(poly(pts), { color: col, shadow: o.shadow != null ? o.shadow : 2.2, mask: o.mask, decor: stroke(line([rot([cx - w * 0.12, y0 + 1], o.a || 0, [cx, y0]), rot([cx - w * 0.06, y0 + len * 0.85], o.a || 0, [cx, y0])]), '#FFFFFF', Math.max(1, w * 0.14), 0.6) });
}

// the mounting a grade gives a head sitting on the end of a shaft at y (w: the shaft's width there; r: the head's size)
function collar(K, s, y, w, r) {
  const m = metalOf(s);
  if (s.grade === 0) { lashing(K, y - 2, w); return; }
  if (s.grade === 1) { ring(K, y - 1, w, shade(MATERIALS[s.material].c, 0.85), 3.5); return; }
  if (s.grade >= 4) { // flanges spread to both sides of the collar, swept back
    for (const sg of [-1, 1]) K.shape(blob([[sg * w * 0.4, y - 2], [sg * (w * 0.5 + r * 0.55), y - r * 0.55], [sg * (w * 0.5 + r * 0.95), y - r * 0.5], [sg * (w * 0.5 + r * 0.7), y + 1], [sg * w * 0.5, y + 2.5]], 0.8), { color: m, shadow: 2 });
  }
  K.shape(blob([[-w / 2 - 2.4, y - 5], [w / 2 + 2.4, y - 5], [w / 2 + 4, y + 2.5], [0, y + 4.5], [-w / 2 - 4, y + 2.5]], 0.7), { color: m, shadow: 2, decor: stroke(line([[-w / 2 - 1, y - 3.5], [-w / 2 - 2.2, y + 1.5]]), light(m, 1.5), 1.1, 0.7) });
}
// claws round a ball (fine and up): three prongs curling round it from the collar, drawn after the ball
function claws(K, s, cx, cy, r, y0) {
  if (s.grade < 3) return;
  const m = metalOf(s);
  for (const sg of [-1, 1]) K.shape(ribbon([[sg * 3, y0], [cx + sg * r * 0.95, cy - r * 0.45], [cx + sg * r * 1.02, cy + r * 0.2], [cx + sg * r * 0.68, cy + r * 0.72]], (t) => 2.2 - t * 0.9), { color: m, kind: 'pole', shadow: 1.6 });
  K.shape(ribbon([[0, y0], [cx - r * 0.05, cy - r * 0.2], [cx, cy + r * 0.25]], (t) => 1.9 - t * 0.8), { color: m, kind: 'pole', shadow: 1.4 });
}
// legendary: a halo arc behind the head and two shards floating by it (drawn before the head)
function halo(K, s, cx, cy, r) {
  if (s.grade < 4) return;
  const m = metalOf(s), R2 = r + 7;
  const arc = qcurve([cx - R2 * 0.95, cy + R2 * 0.32], [cx, cy + R2 * 1.55], [cx + R2 * 0.95, cy + R2 * 0.32], 11);
  K.shape(band(arc, 1.8), { color: m, kind: 'pole', shadow: 0 });
  for (const sg of [-1, 1]) K.shape(poly([[cx + sg * (R2 + 3), cy - 3], [cx + sg * (R2 + 6), cy + 2], [cx + sg * (R2 + 3), cy + 8], [cx + sg * (R2 + 0.5), cy + 2]]), { color: light(sc(s).c === SCHOOLS.none.c ? '#FFE9A8' : sc(s).c, 1.05), shadow: 1.5 });
}
// the butt end behind the hand
function butt(K, s, y, w) {
  if (s.grade < 2 || MATERIALS[s.material].kind === 'glass') return;
  const m = metalOf(s);
  if (s.grade >= 3) K.shape(poly([[-w / 2 - 1.2, y + 5], [w / 2 + 1.2, y + 5], [w / 2 + 0.6, y - 1], [0, y - 5.5], [-w / 2 - 0.6, y - 1]]), { color: m, shadow: 1.2 });
  else K.shape(rr(0, y + 2, w + 2, 6, 2), { color: m, kind: 'pole', shadow: 1.2 });
}
// fine and up: two bands down the shaft
function shaftBands(K, s, ys, w) { if (s.grade >= 3) for (const y of ys) ring(K, y, w, metalOf(s), 3); }

// ---------------------------------------------------------------- the school's touch: an effect round the head at (cx, cy),
// size r. Drawn after the head; motes and drips are solid shapes (the game outlines them), kept few and not too small.
function touch(K, s, cx, cy, r, o = {}) {
  const S = sc(s), c = S.c, k = s.school;
  const at = (a, d) => [cx + Math.cos(a * R) * d, cy + Math.sin(a * R) * d];
  const mote = (x, y, rr2, col = c, sh = 1.2) => K.shape(circ(x, y, rr2), { color: col, shadow: sh, side: false });
  switch (k) {
    case 'fire': { // flames licking off the head (backwards, up the screen) and two embers
      K.shape(flame(cx, cy - r * 0.15, r * 1.25), { color: '#FF7A2A', shadow: 0, decor: `<path d="${flame(cx, cy + r * 0.12, r * 0.72)}" fill="#FFD255"/>` });
      for (const [a, d, q] of [[-150, r * 1.45, 2.6], [-35, r * 1.55, 2.2], [40, r * 1.3, 1.8]]) { const [x, y] = at(a, d); K.shape(drop(x, y, q, q * 2.4, 0, -1), { color: '#FFB238', shadow: 1, side: false }); }
      break;
    }
    case 'frost': { // an ice crust (three shards growing off it) and snow motes
      for (const [a, len, w] of [[-120, r * 0.95, r * 0.42], [-55, r * 0.8, r * 0.36], [150, r * 0.7, r * 0.32]]) { const [x, y] = at(a, r * 0.55); crystalPt(K, x, y, w, len, '#DDF5FF', { a: a - 90, shadow: 1.5 }); }
      for (const [a, d, q] of [[20, r * 1.6, 3.4], [-170, r * 1.7, 2.8], [80, r * 1.75, 2.6]]) { const [x, y] = at(a, d); K.shape(star(x, y, 6, q * 1.25, q * 0.5, 15), { color: '#F4FCFF', shadow: 1, side: false }); }
      break;
    }
    case 'water': { // two drips falling off it, bubbles round it, a wet sheen
      for (const [a, len, q] of [[70, r * 1.2, 2.8], [115, r * 1.55, 3.4]]) { const [x, y] = at(a, len); K.shape(drop(x, y, q, q * 2.2, 0, -1), { color: '#5CC0F2', kind: 'glass', shadow: 1.5 }); }
      for (const [a, d, q] of [[-30, r * 1.35, 2.6], [-150, r * 1.3, 2.2], [-95, r * 1.6, 1.9]]) { const [x, y] = at(a, d); K.shape(circ(x, y, q), { color: '#A8E4FF', kind: 'glass', shadow: 1 }); }
      break;
    }
    case 'earth': { // three pebbles circling and a crust of stone chips on it
      for (const [a, d, q] of [[-40, r * 1.55, 3.6], [-160, r * 1.5, 3.1], [60, r * 1.6, 2.8]]) { const [x, y] = at(a, d); K.shape(poly([[x - q, y - q * 0.4], [x - q * 0.2, y - q], [x + q, y - q * 0.5], [x + q * 0.8, y + q * 0.7], [x - q * 0.5, y + q * 0.9]]), { color: '#A88C66', shadow: 1.6 }); }
      for (const [a, q] of [[-110, 3.2], [170, 2.6], [10, 2.8]]) { const [x, y] = at(a, r * 0.82); K.shape(poly([[x - q, y], [x, y - q * 1.1], [x + q, y - q * 0.2], [x + q * 0.4, y + q]]), { color: '#8C7A60', shadow: 1.2 }); }
      break;
    }
    case 'air': { // two wind curls swept round it and a loose feather
      for (const sg of [-1, 1]) { const pts = Array.from({ length: 10 }, (_, i) => { const t = i / 9, a = (sg < 0 ? 190 : -10) + sg * -1 * t * 150, d = r * (1.35 + t * 0.35); return at(a, d); }); K.shape(ribbon(pts, (t) => 2.1 * Math.sin(Math.PI * Math.min(1, t * 1.2 + 0.05)) + 0.3), { color: '#E4FBF6', shadow: 1, side: false }); }
      { const [x, y] = at(-60, r * 1.9); K.shape(blob([[x, y - 7], [x + 3, y - 2], [x + 2, y + 5], [x, y + 7], [x - 2, y + 4], [x - 2.5, y - 2]], 0.9), { color: '#F2F2EA', shadow: 1.2, decor: stroke(line([[x, y - 7], [x + 0.6, y + 7]]), '#9AA4A8', 1, 0.8) }); }
      break;
    }
    case 'storm': { // bolts crackling off it and a spark or two
      for (const [a, len] of [[-140, r * 1.1], [-30, r * 1.2], [95, r * 0.9]]) { const [x0, y0] = at(a, r * 0.8), [x1, y1] = at(a, r * 0.8 + len), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = -(y1 - y0) / len * 3.2, ny = (x1 - x0) / len * 3.2;
        K.shape(band([[x0, y0], [mx + nx, my + ny], [mx - nx, my - ny], [x1, y1]], 1.5), { color: '#FFEB6A', shadow: 0, side: false }); }
      for (const [a, d, q] of [[-85, r * 1.7, 3.6], [30, r * 1.75, 2.8]]) { const [x, y] = at(a, d); K.shape(star(x, y, 4, q * 1.3, q * 0.4), { color: '#FFF6B0', shadow: 1, side: false }); }
      break;
    }
    case 'plant': { // a vine running down off the head along the shaft, leaves on it and a bloom at the head
      const y0 = o.vineFrom != null ? o.vineFrom : cy - r, len = o.vineLen || 26;
      const vine = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [Math.sin(t * Math.PI * 2.2) * (o.w || 6) * 0.9, y0 - t * len]; });
      K.shape(band(vine, 1.3), { color: '#5E9A3A', kind: 'pole', shadow: 1.2 });
      for (const i of [2, 5, 8]) { const [x, y] = vine[i], sg = x >= 0 ? 1 : -1; K.shape(drop(x + sg * 4.5, y, 3, 6, sg, -0.4), { color: '#7CC456', shadow: 1.2, decor: stroke(line([[x, y], [x + sg * 7, y - 2.5]]), '#4E8A2E', 0.8, 0.7) }); }
      { const [x, y] = at(-45, r * 1.05); K.shape(circles([0, 72, 144, 216, 288].map((a) => [x + Math.cos(a * R) * 3.2, y + Math.sin(a * R) * 3.2, 2.8])), { color: '#F4A6C8', shadow: 1.4, side: false }); K.shape(circ(x, y, 2), { color: '#FFE070', shadow: 0, side: false }); }
      break;
    }
    case 'radiant': { // short rays all round it (a sun ring) and two glints
      const rays = Array.from({ length: 10 }, (_, i) => { const a = i * 36 + 18; return poly([at(a - 7, r * 1.18), at(a, r * 1.58 + (i % 2) * 2.5), at(a + 7, r * 1.18)]); }).join(' ');
      K.shape(rays, { color: '#FFE48A', shadow: 0, side: false });
      for (const [a, d, q] of [[-60, r * 2.0, 3.6], [150, r * 1.95, 2.8]]) { const [x, y] = at(a, d); K.shape(star(x, y, 4, q * 1.4, q * 0.38), { color: '#FFFBE0', shadow: 1, side: false }); }
      break;
    }
    case 'dark': { // green soul fire wisps off it and a bone charm hanging below
      K.shape(flame(cx - r * 0.35, cy - r * 0.7, r * 1.25, -0.3), { color: '#8EE04A', shadow: 0, side: false, decor: `<path d="${flame(cx - r * 0.35, cy - r * 0.45, r * 0.65, -0.3)}" fill="#E4FFB0"/>` });
      K.shape(flame(cx + r * 0.6, cy - r * 0.55, r * 0.95, 0.3), { color: '#8EE04A', shadow: 0, side: false });
      { const [x, y] = at(140, r * 1.25); K.shape(band([[x + 4, y - 7], [x, y]], 0.7), { color: '#4A3A40', shadow: 0, side: false }); K.shape(blob([[x - 3.2, y], [x + 3.2, y], [x + 2.2, y + 3.4], [x + 3.4, y + 6.2], [x, y + 5.4], [x - 3.4, y + 6.2], [x - 2.2, y + 3.4]], 0.7), { color: '#ECE2C8', shadow: 1.2 }); }
      break;
    }
    case 'alchemy': { // bubbling over: drips running off it, bubbles rising and a small vial tied on
      for (const [a, d, q] of [[-120, r * 1.3, 2.4], [-80, r * 1.75, 3.2], [-40, r * 1.4, 2]]) { const [x, y] = at(a, d); K.shape(circ(x, y, q), { color: '#FFB8E4', kind: 'glass', shadow: 1 }); }
      for (const [a, q] of [[60, 2.6], [105, 3.2]]) { const [x, y] = at(a, r * 1.05); K.shape(drop(x, y + 3, q, q * 2.4, 0, -1), { color: c, kind: 'glass', shadow: 1.2 }); }
      { const [x, y] = at(170, r * 1.3); K.shape(rr(x, y - 6, 3.4, 4, 1), { color: '#9A6238', shadow: 1 }); K.shape(blob([[x - 2.2, y - 4], [x + 2.2, y - 4], [x + 3.4, y + 4], [x, y + 6.5], [x - 3.4, y + 4]], 0.8), { color: '#8FE0A0', kind: 'glass', shadow: 1.2 }); }
      break;
    }
    case 'hex': { // a knotted thread wound round it, two charms dangling and a hex mark floating by
      const th = Array.from({ length: 12 }, (_, i) => { const t = i / 11; return [cx + Math.sin(t * Math.PI * 3) * r * 0.95, cy - r * 0.9 + t * r * 1.6]; });
      K.shape(band(th, 0.9), { color: '#5A3A6A', shadow: 1, side: false });
      for (const [sg, len] of [[-1, 8], [1, 6]]) { const x0 = cx + sg * r * 0.8, y0 = cy + r * 0.3, x1 = x0 + sg * 3, y1 = y0 + len; K.shape(band([[x0, y0], [x1, y1]], 0.7), { color: '#5A3A6A', shadow: 0, side: false }); K.shape(star(x1, y1 + 3.4, 3, 4.2, 2.2, sg * 20), { color: '#D7C0E8', shadow: 1.2 }); }
      { const [x, y] = at(-60, r * 1.7); K.shape(poly([[x, y - 4.2], [x + 3.6, y], [x, y + 4.2], [x - 3.6, y]]), { color: c, shadow: 1, side: false }); }
      break;
    }
    case 'occult': { // two little horns curling off it and red-violet flames
      for (const sg of [-1, 1]) K.shape(ribbon(qcurve([cx + sg * r * 0.55, cy - r * 0.55], [cx + sg * r * 1.25, cy - r * 1.1], [cx + sg * r * 0.95, cy - r * 1.75], 8), (t) => 2.8 * (1 - t) + 0.4), { color: '#E8DCC6', kind: 'pole', shadow: 1.4 });
      K.shape(flame(cx, cy - r * 0.35, r * 0.95), { color: '#D8306A', shadow: 0, side: false, decor: `<path d="${flame(cx, cy - r * 0.15, r * 0.5)}" fill="#FF8AB0"/>` });
      break;
    }
    case 'eldritch': { // feelers curling off it and a small eye watching from it
      for (const [a, sg, len] of [[-140, -1, r * 1.7], [-30, 1, r * 1.6], [80, 1, r * 1.3]]) { const [x0, y0] = at(a, r * 0.75); const pts = Array.from({ length: 9 }, (_, i) => { const t = i / 8, aa = (a + sg * t * 110) * R; return [x0 + Math.cos(a * R) * len * t + Math.cos(aa) * 3 * t, y0 + Math.sin(a * R) * len * t + Math.sin(aa) * 3 * t]; }); K.shape(ribbon(pts, (t) => 3.4 * (1 - t) + 0.6), { color: '#6CC8A8', shadow: 1.4 }); }
      { const [x, y] = at(-90, r * 0.15); K.shape(ell(x, y, r * 0.42, r * 0.3), { color: '#F4F0D8', shadow: 1, side: false, decor: `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.2)}" fill="#3A8A6A"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.09)}" fill="#1A1020"/>` }); }
      break;
    }
    case 'blood': { // thorns all round it and red drips falling off
      const th = Array.from({ length: 7 }, (_, i) => { const a = -170 + i * 50; return poly([at(a - 10, r * 0.85), at(a + 5, r * 1.9), at(a + 12, r * 0.85)]); }).join(' ');
      K.shape(th, { color: '#8A3A3E', shadow: 1.4 });
      for (const [a, len, q] of [[75, r * 1.15, 2.6], [110, r * 1.45, 3.2]]) { const [x, y] = at(a, len); K.shape(drop(x, y, q, q * 2.3, 0, -1), { color: '#D8283A', kind: 'glass', shadow: 1.2 }); }
      break;
    }
    case 'mind': { // stones floating round it and a thin ring circling it
      K.shape(band(Array.from({ length: 16 }, (_, i) => { const a = 200 + i * 9.5; return [cx + Math.cos(a * R) * r * 1.75, cy + Math.sin(a * R) * r * 0.8 - r * 0.2]; }), 2.3), { color: '#B9A6F2', shadow: 0, side: false });
      for (const [a, d, q] of [[-150, r * 1.7, 4.6], [-20, r * 1.75, 4.2], [60, r * 1.6, 3.6]]) { const [x, y] = at(a, d); K.shape(poly([[x - q, y], [x - q * 0.3, y - q], [x + q, y - q * 0.4], [x + q * 0.5, y + q * 0.8], [x - q * 0.6, y + q * 0.8]]), { color: '#B0A6C8', shadow: 2.2 }); }
      break;
    }
    case 'nature': { // leaves sprouting off it, a tuft of moss and a feather
      for (const [a, sg] of [[-140, -1], [-40, 1], [-90, 1]]) { const [x, y] = at(a, r * 0.95); K.shape(drop(x, y, 3.6, 8, Math.cos(a * R), Math.sin(a * R)), { color: '#8BC456', shadow: 1.3, decor: stroke(line([[x, y], [x + Math.cos(a * R) * 7, y + Math.sin(a * R) * 7]]), '#4E8A2E', 0.8, 0.7) }); }
      { const [x, y] = at(160, r * 0.85); K.shape(circles([[x, y, 3.4], [x + 3, y + 2, 2.8], [x - 2.4, y + 2.6, 2.6]]), { color: '#6E9A3A', shadow: 1.2 }); }
      { const [x, y] = at(40, r * 1.5); K.shape(blob([[x - 2, y - 6], [x + 2.4, y - 3], [x + 3, y + 3], [x + 0.5, y + 8], [x - 2.4, y + 3]], 0.9), { color: '#B98A5A', shadow: 1.2, decor: `<path d="${rr(x, y + 4, 8, 3, 1)}" fill="#F4ECDC" opacity="0.9"/>` + stroke(line([[x - 1, y - 6], [x + 0.6, y + 8]]), '#5A4030', 0.9, 0.8) }); }
      break;
    }
    default: break;
  }
}
// the amber wand's own sparks (the designer: "simple weak sparks"): two small sparks by the amber, whatever else it has
function sparks(K, cx, cy, r) {
  K.shape(star(cx + r * 1.25, cy - r * 0.7, 4, 3.6, 1.2, 12), { color: '#FFE8A0', shadow: 1, side: false });
  K.shape(star(cx - r * 1.15, cy + r * 0.55, 4, 2.8, 0.9, -8), { color: '#FFF4C8', shadow: 1, side: false });
}

// condition on a head drawn at (cx, cy), size r: the mask to draw it through and the marks to add after it
function headWear(K, s, cx, cy, r) {
  if (s.condition === 'cracked') return { mask: K.bite([[cx + r * 0.25, cy + r * 1.2], [cx + r * 1.3, cy + r * 0.1], [cx + r * 1.3, cy + r * 1.3]]) };
  if (s.condition === 'shattered') return { mask: K.bite([[cx - r * 0.1, cy - r * 1.4], [cx + r * 1.5, cy - r * 1.4], [cx + r * 1.5, cy + r * 1.5], [cx - r * 0.25, cy + r * 1.5], [cx + r * 0.15, cy + r * 0.4], [cx - r * 0.3, cy - r * 0.1]]) };
  if (s.condition === 'worn') return { mask: K.bite([[cx - r * 1.3, cy + r * 0.05], [cx - r * 0.5, cy + r * 0.75], [cx - r * 0.15, cy + r * 1.4], [cx - r * 1.3, cy + r * 1.4]]) };
  return {};
}
function headCracks(K, s, cx, cy, r) {
  if (s.condition === 'cracked') K.raw(stroke(line([[cx - r * 0.65, cy - r * 0.55], [cx - r * 0.1, cy - r * 0.1], [cx - r * 0.25, cy + r * 0.25], [cx + r * 0.3, cy + r * 0.55]]), INK, 1.4, 0.75) + stroke(line([[cx - r * 0.1, cy - r * 0.1], [cx + r * 0.35, cy - r * 0.35]]), INK, 1.1, 0.6));
  if (s.condition === 'shattered') {
    K.raw(stroke(line([[cx - r * 0.3, cy - r * 0.8], [cx - r * 0.05, cy - r * 0.1], [cx - r * 0.35, cy + r * 0.6]]), INK, 1.3, 0.7));
    for (const [dx, dy, q, a] of [[1.35, -0.6, 0.32, 20], [1.6, 0.35, 0.26, -30], [1.1, 1.05, 0.22, 60]]) K.shape(poly([[cx + r * dx, cy + r * dy - r * q], [cx + r * dx + r * q * 0.9, cy + r * dy + r * q * 0.3], [cx + r * dx - r * q * 0.4, cy + r * dy + r * q * 0.8]].map((p) => rot(p, a, [cx + r * dx, cy + r * dy]))), { color: sc(s).c, kind: 'fill', shadow: 2 });
  }
}

// ---------------------------------------------------------------- the forms: one per head shape, by family. Each draws its
// head (and any shaft of its own) in the item's frame; X = { s, fam, y (where the head starts), w (shaft width there), g
// (the head's size from its grade) }. `material: false` when the material doesn't apply. `fx`: where the school touch goes.
const focusCol = (s, fallback) => (s.school === 'none' ? fallback : sc(s).c);
const FORMS = {};
export { FORMS };

// a head that is a focus (gem, crystal, ball) set on the shaft's end, mounted by grade
function socketHead(K, X, r, drawFocus) {
  const { s, y, w } = X, cy = y + r + 2;
  halo(K, s, 0, cy, r);
  collar(K, s, y, w, r);
  if (s.grade >= 2) { // good and up: a metal cup round the back of the focus
    const cup = Array.from({ length: 13 }, (_, i) => { const a = (196 + i * 148 / 12) * R; return [Math.cos(a) * (r + 1.2), cy + Math.sin(a) * (r + 1.2)]; });
    K.shape(band(cup, 2.6), { color: metalOf(s), kind: 'pole', shadow: 1.6 });
  }
  const wr = headWear(K, s, 0, cy, r);
  drawFocus(0, cy, r, wr.mask);
  headCracks(K, s, 0, cy, r);
  claws(K, s, 0, cy, r, y + 1);
  return [0, cy, r];
}

FORMS.wand = {
  amber: { name: 'Amber wand', material: 'twig', note: "the designer's base weapon: a stick with a lump of amber, weak sparks", head(K, X) {
    const { s } = X, r = 9 * X.g, col = focusCol(s, '#F0A33A');
    const h = socketHead(K, X, r, (cx, cy, rr2, mask) => gem(K, cx, cy, rr2, col, { mask, d: s.grade === 0 ? blob([[cx - rr2, cy - rr2 * 0.3], [cx - rr2 * 0.4, cy - rr2 * 1.05], [cx + rr2 * 0.7, cy - rr2 * 0.85], [cx + rr2 * 1.05, cy + rr2 * 0.2], [cx + rr2 * 0.3, cy + rr2 * 1.05], [cx - rr2 * 0.8, cy + rr2 * 0.75]], 0.9) : null, decor: `<circle cx="${f(cx + rr2 * 0.25)}" cy="${f(cy + rr2 * 0.2)}" r="${f(rr2 * 0.22)}" fill="${shade(col, 0.5)}" opacity="0.7"/>` }));
    if (s.school === 'none' && s.condition !== 'shattered') sparks(K, h[0], h[1], h[2]);
    return h;
  } },
  bone: { name: 'Finger-bone wand', material: 'bone', note: 'a long bone with knuckles, a claw at the tip', head(K, X) {
    const { s, y, w } = X, g = X.g, r = 6 * g;
    collar(K, s, y, w, r);
    const wr = headWear(K, s, 0, y + 6, r);
    K.shape(circles([[-2.6, y + 3, 3.6], [2.6, y + 3, 3.6]]), { color: '#E6DCC2', shadow: 1.5, mask: wr.mask });
    K.shape(blob([[-3.4, y + 4], [3.4, y + 4], [3, y + 11], [0.6, y + 17 * g], [-1.6, y + 12]], 0.8), { color: '#F2EAD6', shadow: 1.8, mask: wr.mask });
    headCracks(K, s, 0, y + 7, r);
    return [0, y + 8, r];
  } },
  thorn: { name: 'Briar wand', material: 'blackthorn', note: 'a thorny briar stem ending in a rosebud', head(K, X) {
    const { s, y, w, g } = X, r = 5.4 * g;
    for (const [yy, sg] of [[-26, 1], [-17, -1], [-8, 1], [1, -1]]) K.shape(poly([[sg * w * 0.4, y + yy - 2.5], [sg * (w * 0.5 + 5), y + yy - 3.5], [sg * w * 0.4, y + yy + 2]]), { color: '#4A3430', shadow: 1.2 });
    collar(K, s, y, w, r);
    const cy = y + r + 1, wr = headWear(K, s, 0, cy, r);
    for (const sg of [-1, 1]) K.shape(drop(sg * 3, cy - 1, 2.6, 6, sg * 0.7, -0.7), { color: '#5E9A3A', shadow: 1.2 });
    K.shape(blob([[0, cy - r], [r * 0.9, cy - r * 0.2], [r * 0.7, cy + r * 0.8], [0, cy + r * 1.1], [-r * 0.7, cy + r * 0.8], [-r * 0.9, cy - r * 0.2]], 0.9), { color: focusCol(s, '#C8344A'), shadow: 2, mask: wr.mask, decor: stroke(`M ${f(-r * 0.5)} ${f(cy)} Q 0 ${f(cy + r * 0.8)} ${f(r * 0.5)} ${f(cy)}`, '#6A1020', 1.2, 0.6) });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  star: { name: 'Star wand', material: 'ash', note: 'a slim wand with a five-pointed star on its end', head(K, X) {
    const { s, y, w, g } = X, r = 9 * g;
    collar(K, s, y, w, r);
    const cy = y + r * 0.95, wr = headWear(K, s, 0, cy, r);
    K.shape(star(0, cy, 5, r, r * 0.46, 180), { color: focusCol(s, '#FFD24A'), shadow: 2.2, mask: wr.mask, decor: `<path d="${star(-r * 0.12, cy - r * 0.08, 5, r * 0.45, r * 0.2, 180)}" fill="#FFFFFF" opacity="0.45"/>` });
    headCracks(K, s, 0, cy, r * 0.8);
    return [0, cy, r * 0.8];
  } },
  forked: { name: 'Forked wand', material: 'twig', note: 'a Y of twig, a spark held between its prongs', head(K, X) {
    const { s, y, w, g } = X, r = 5 * g;
    const c = MATERIALS[s.material].c;
    for (const sg of [-1, 1]) K.shape(ribbon([[0, y - 2], [sg * 4, y + 6], [sg * 7.5 * g, y + 15 * g]], (t) => w * 0.45 - t * 1.2), { color: c, kind: 'pole', shadow: 1.5 });
    if (s.grade === 0) lashing(K, y - 2, w, 6); else if (s.grade >= 2) ring(K, y - 2, w, metalOf(s), 3.5);
    const cy = y + 14 * g;
    K.shape(star(0, cy, 4, r * 1.3, r * 0.45), { color: focusCol(s, '#FFE6A0'), shadow: 1.5, side: false });
    return [0, cy, r];
  } },
  coil: { name: 'Coil wand', material: 'copper', note: 'a metal wand wound with wire, a glass bulb on the end', head(K, X) {
    const { s, y, w, g } = X, r = 6.4 * g;
    K.raw(''); // the coil runs down the shaft
    K.shape(band(Array.from({ length: 22 }, (_, i) => { const t = i / 21; return [Math.sin(t * Math.PI * 8) * (w * 0.62), y - 30 + t * 30]; }), 0.85), { color: '#E0A060', shadow: 1, side: false });
    return socketHead(K, X, r, (cx, cy, rr2, mask) => gem(K, cx, cy, rr2, focusCol(s, '#FFE7A0'), { mask, decor: stroke(`M ${f(cx - rr2 * 0.4)} ${f(cy + rr2 * 0.3)} L ${f(cx - rr2 * 0.1)} ${f(cy - rr2 * 0.3)} L ${f(cx + rr2 * 0.15)} ${f(cy + rr2 * 0.25)} L ${f(cx + rr2 * 0.45)} ${f(cy - rr2 * 0.25)}`, '#FFFFFF', 1.1, 0.8) }));
  } },
  crystal: { name: 'Crystal shard wand', material: 'crystal', note: 'one long shard of crystal, bound at the grip', head(K, X) {
    const { s, y, w, g } = X, r = 5 * g;
    const wr = headWear(K, s, 0, y + 6, r);
    crystalPt(K, 0, y - 2, w + 1.6, 18 * g, focusCol(s, '#BDE6F0'), { mask: wr.mask });
    if (s.grade >= 2) ring(K, y - 3, w, metalOf(s), 3);
    headCracks(K, s, 0, y + 6, r);
    return [0, y + 8, r];
  } },
  quill: { name: 'Quill wand', material: 'bone', mat: false, note: 'a great feather, its quill the handle', shaftless: true, head(K, X) {
    const { s, g } = X, L = 46 * g;
    const vane = blob([[0, -8], [3.2, 2], [6, L * 0.4], [6.6, L * 0.7], [3.6, L * 0.95], [0.6, L + 2], [-2.6, L * 0.9], [-5, L * 0.6], [-4.6, L * 0.3], [-1.8, 4]], 0.9);
    const col = s.school === 'none' ? '#F2EEE4' : mixc('#F2EEE4', sc(s).c, 0.35);
    const wr = headWear(K, s, 0, L * 0.6, 6);
    K.shape(vane, { color: col, shadow: 0, mask: wr.mask, decor: Array.from({ length: 9 }, (_, i) => stroke(line([[0.2, 6 + i * L / 10], [(i % 2 ? 5 : -4.4), 10 + i * L / 10]]), shade(col, 0.72), 0.9, 0.6)).join('') + `<path d="${blob([[0, L * 0.72], [3, L * 0.82], [0.4, L * 0.98], [-2.6, L * 0.84]], 0.9)}" fill="${s.school === 'none' ? '#3A5A8A' : sc(s).c}" opacity="0.8"/>` });
    K.shape(band([[0, -12], [0, L * 0.92]], 1.1), { color: '#E8DCC4', kind: 'pole', shadow: 0.8 });
    if (s.grade >= 2) ring(K, -2, 3.4, metalOf(s), 4);
    if (s.grade >= 4) halo(K, s, 0, L * 0.7, 8);
    return [0, L * 0.7, 7];
  } },
};

FORMS.rod = {
  knob: { name: 'Iron rod', material: 'iron', note: 'a heavy rod ending in a round metal knob', head(K, X) {
    const { s } = X, r = 8 * X.g, m = MATERIALS[s.material].kind === 'metal' ? MATERIALS[s.material].c : '#7E8592';
    return socketHead(K, X, r, (cx, cy, rr2, mask) => K.shape(circ(cx, cy, rr2), { color: m, shadow: 2.5, mask, decor: `<path d="${ell(cx - rr2 * 0.35, cy - rr2 * 0.38, rr2 * 0.32, rr2 * 0.2)}" fill="#FFFFFF" opacity="0.6"/>` + (s.school !== 'none' ? `<path d="${circ(cx, cy + rr2 * 0.1, rr2 * 0.42)}" fill="${sc(s).c}"/>` : '') }));
  } },
  lightning: { name: 'Lightning rod', material: 'iron', note: "the Storm Mage's: a two-pronged fork holding a spark ball", head(K, X) {
    const { s, y, g } = X, m = MATERIALS[s.material].kind === 'metal' ? MATERIALS[s.material].c : '#8A93A0';
    collar(K, s, y, X.w, 10);
    for (const sg of [-1, 1]) K.shape(ribbon([[sg * 1.5, y - 2], [sg * 12 * g, y + 12 * g], [sg * 10 * g, y + 30 * g]], (t) => 3.1 - t), { color: m, kind: 'pole', shadow: 1.6 });
    const cy = y + 21 * g, r = 9.5 * g, wr = headWear(K, s, 0, cy, r);
    gem(K, 0, cy, r, focusCol(s, '#FFE155'), { mask: wr.mask, decor: stroke(`M ${f(-r * 0.5)} ${f(cy + r * 0.2)} L ${f(-r * 0.05)} ${f(cy - r * 0.45)} L ${f(r * 0.05)} ${f(cy + r * 0.1)} L ${f(r * 0.5)} ${f(cy - r * 0.3)}`, '#FFFFFF', 1.6, 0.85) });
    headCracks(K, s, 0, cy, r);
    if (s.grade >= 4) halo(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  cage: { name: 'Cage rod', material: 'bronze', note: 'a little cage of bars on the end, a light caught inside', head(K, X) {
    const { s, y, g } = X, r = 9.5 * g, cy = y + r + 2, m = MATERIALS[s.material].kind === 'metal' ? MATERIALS[s.material].c : '#B98A40';
    halo(K, s, 0, cy, r); collar(K, s, y, X.w, r);
    const wr = headWear(K, s, 0, cy, r);
    gem(K, 0, cy, r * 0.62, focusCol(s, '#FFD27A'), { mask: wr.mask });
    for (const x of [-0.92, -0.42, 0.42, 0.92]) K.shape(ribbon(qcurve([x * r * 0.5, cy - r * 1.02], [x * r * 1.25, cy], [x * r * 0.5, cy + r * 1.02], 9), () => 1.3), { color: m, kind: 'pole', shadow: 1.4, mask: wr.mask });
    K.shape(circ(0, cy + r * 1.02, 2.6), { color: m, shadow: 1.4 });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  cluster: { name: 'Cluster rod', material: 'stone', note: 'three crystals growing out of the end together', head(K, X) {
    const { s, y, g } = X, r = 8 * g, col = focusCol(s, '#C9A8F0');
    halo(K, s, 0, y + 12 * g, r); collar(K, s, y, X.w, r);
    const wr = headWear(K, s, 0, y + 10, r);
    crystalPt(K, -5 * g, y, 6.5 * g, 16 * g, col, { a: 22, mask: wr.mask });
    crystalPt(K, 5 * g, y, 6.5 * g, 15 * g, col, { a: -24, mask: wr.mask });
    crystalPt(K, 0, y, 8.5 * g, 24 * g, light(col, 1.06), { mask: wr.mask });
    headCracks(K, s, 0, y + 12 * g, r);
    return [0, y + 12 * g, r];
  } },
  serpent: { name: 'Serpent rod', material: 'wood', note: 'a snake winding up the rod, its head reared at the end', head(K, X) {
    const { s, y, w, g } = X, col = s.school === 'none' ? '#6E9A4A' : mixc('#6E9A4A', sc(s).c, 0.5);
    const coil = Array.from({ length: 30 }, (_, i) => { const t = i / 29; return [Math.sin(t * Math.PI * 4.5) * (w * 0.75 + 1), y - 40 + t * 44]; });
    K.shape(ribbon(coil, (t) => 1.4 + 1.6 * Math.min(1, t * 2)), { color: col, shadow: 1.6, decor: Array.from({ length: 10 }, (_, i) => `<circle cx="${f(coil[i * 3][0])}" cy="${f(coil[i * 3][1])}" r="0.9" fill="${shade(col, 0.6)}" opacity="0.7"/>`).join('') });
    const cy = y + 9 * g, r = 6.2 * g, wr = headWear(K, s, 0, cy, r);
    collar(K, s, y - 2, w, r);
    K.shape(blob([[-r * 0.8, cy - r * 0.9], [r * 0.8, cy - r * 0.9], [r * 0.95, cy + r * 0.2], [r * 0.45, cy + r * 1.2], [0, cy + r * 1.45], [-r * 0.45, cy + r * 1.2], [-r * 0.95, cy + r * 0.2]], 0.85), { color: col, shadow: 2.2, mask: wr.mask, decor: `<circle cx="${f(-r * 0.45)}" cy="${f(cy + r * 0.2)}" r="1.4" fill="#FFE45C"/><circle cx="${f(r * 0.45)}" cy="${f(cy + r * 0.2)}" r="1.4" fill="#FFE45C"/>` });
    K.shape(ribbon([[0, cy + r * 1.35], [0.5, cy + r * 1.35 + 4], [-1.6, cy + r * 1.35 + 6.5]], () => 0.6), { color: '#D8283A', shadow: 0, side: false });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
};

FORMS.sceptre = {
  orb: { name: 'Orb sceptre', material: 'gold', note: "the Warlock's: a short gold sceptre, a big orb on top", head(K, X) {
    const { s } = X, r = 12 * X.g;
    return socketHead(K, X, r, (cx, cy, rr2, mask) => gem(K, cx, cy, rr2, focusCol(s, '#E04A9E'), { mask, decor: s.school === 'none' || s.school === 'occult' ? `<path d="${ell(cx + rr2 * 0.05, cy + rr2 * 0.1, rr2 * 0.17, rr2 * 0.55)}" fill="#2A1020" opacity="0.85"/>` : '' }));
  } },
  crown: { name: 'Crown sceptre', material: 'gold', note: 'a ring of points like a little crown round a gem', head(K, X) {
    const { s, y, w, g } = X, r = 9 * g, cy = y + r + 2, m = MATERIALS[s.material].kind === 'metal' ? MATERIALS[s.material].c : '#F2B53A';
    halo(K, s, 0, cy, r); collar(K, s, y, w, r);
    const wr = headWear(K, s, 0, cy, r);
    const n = s.grade >= 3 ? 8 : 6;
    K.shape(star(0, cy, n, r * 1.25, r * 0.85, 0), { color: m, shadow: 2.2, mask: wr.mask });
    gem(K, 0, cy, r * 0.62, focusCol(s, '#3F7FE0'), { mask: wr.mask });
    for (let i = 0; i < n; i++) { const a = (i * 360 / n - 90) * R; K.shape(circ(Math.cos(a) * r * 1.25, cy + Math.sin(a) * r * 1.25, 1.7), { color: light(m, 1.1), shadow: 1, side: false, mask: wr.mask }); }
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  sun: { name: 'Sun sceptre', material: 'gold', note: 'a sun disc with long rays on a short handle', head(K, X) {
    const { s, y, w, g } = X, r = 9 * g, cy = y + r * 1.5 + 2, m = MATERIALS[s.material].kind === 'metal' ? MATERIALS[s.material].c : '#F2B53A';
    collar(K, s, y, w, r);
    const wr = headWear(K, s, 0, cy, r);
    const rays = Array.from({ length: 12 }, (_, i) => { const a = (i * 30) * R, L2 = r * (i % 2 ? 1.45 : 1.75); return poly([[Math.cos(a - 0.17) * r * 0.9, cy + Math.sin(a - 0.17) * r * 0.9], [Math.cos(a) * L2, cy + Math.sin(a) * L2], [Math.cos(a + 0.17) * r * 0.9, cy + Math.sin(a + 0.17) * r * 0.9]]); }).join(' ');
    K.shape(rays, { color: m, shadow: 2, mask: wr.mask });
    K.shape(circ(0, cy, r), { color: m, shadow: 1.5, mask: wr.mask, decor: `<path d="${circ(0, cy, r * 0.62)}" fill="${focusCol(s, '#FFF0B0')}"/>` });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  flanged: { name: 'Flanged sceptre', material: 'silver', note: 'a mace-like head of upright fins, for show and for knocks', head(K, X) {
    const { s, y, w, g } = X, r = 9 * g, cy = y + r + 1, m = MATERIALS[s.material].kind === 'metal' ? MATERIALS[s.material].c : '#CCD2DB';
    halo(K, s, 0, cy, r); collar(K, s, y, w, r);
    const wr = headWear(K, s, 0, cy, r);
    for (const a of [-90, -30, 30, 90, 150, 210]) { const c0 = Math.cos(a * R), s0 = Math.sin(a * R); K.shape(poly([[c0 * 2 - s0 * 2.2, cy + s0 * 2 + c0 * 2.2], [c0 * r * 1.3 - s0 * 1.6, cy + s0 * r * 1.3 + c0 * 1.6], [c0 * r * 1.3 + s0 * 1.6, cy + s0 * r * 1.3 - c0 * 1.6], [c0 * 2 + s0 * 2.2, cy + s0 * 2 - c0 * 2.2]]), { color: m, shadow: 1.8, mask: wr.mask }); }
    gem(K, 0, cy, r * 0.48, focusCol(s, '#E84A5A'), { mask: wr.mask });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  eye: { name: 'Eye sceptre', material: 'obsidian', note: 'a fleshy socket on the end with an open eye, feelers round it', head(K, X) {
    const { s, y, w, g } = X, r = 9.5 * g, cy = y + r + 2;
    halo(K, s, 0, cy, r); collar(K, s, y, w, r);
    const wr = headWear(K, s, 0, cy, r);
    for (const a of [-150, -30, 40, 140]) { const pts = Array.from({ length: 7 }, (_, i) => { const t = i / 6, aa = (a + t * 70) * R; return [Math.cos(a * R) * (r * 0.8 + t * 9) + Math.cos(aa) * t * 2.5, cy + Math.sin(a * R) * (r * 0.8 + t * 9) + Math.sin(aa) * t * 2.5]; }); K.shape(ribbon(pts, (t) => 2.4 * (1 - t) + 0.4), { color: '#8A5A7A', shadow: 1.2 }); }
    K.shape(circ(0, cy, r), { color: '#9A6A88', shadow: 2.2, mask: wr.mask });
    K.shape(ell(0, cy, r * 0.75, r * 0.55), { color: '#F4F0D8', shadow: 0, side: false, mask: wr.mask, decor: `<circle cx="0" cy="${f(cy)}" r="${f(r * 0.36)}" fill="${focusCol(s, '#52C9AE')}"/><path d="${ell(0, cy, r * 0.09, r * 0.3)}" fill="#140A18"/>` });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  horned: { name: 'Horned sceptre', material: 'obsidian', note: 'two horns curling up round a gem', head(K, X) {
    const { s, y, w, g } = X, r = 7.5 * g, cy = y + 9 * g;
    collar(K, s, y, w, r);
    const wr = headWear(K, s, 0, cy, r);
    for (const sg of [-1, 1]) K.shape(ribbon(qcurve([sg * 3, y + 2], [sg * 18 * g, y + 10 * g], [sg * 10 * g, y + 27 * g], 10), (t) => 3.6 * (1 - t) + 0.6), { color: '#E8DCC6', kind: 'pole', shadow: 1.8, mask: wr.mask, decor: [0.3, 0.5, 0.7].map((t) => { const [px, py] = qcurve([sg * 3, y + 2], [sg * 18 * g, y + 10 * g], [sg * 10 * g, y + 27 * g], 11)[Math.round(t * 10)]; return `<circle cx="${f(px)}" cy="${f(py)}" r="2.6" fill="none" stroke="#A8987E" stroke-width="0.9"/>`; }).join('') });
    gem(K, 0, cy, r, focusCol(s, '#E8386E'), { mask: wr.mask });
    headCracks(K, s, 0, cy, r);
    claws(K, s, 0, cy, r, y + 1);
    return [0, cy, r];
  } },
};

// staffs: the long shaft is the form's own (a branch bends, a crook hooks, a quarterstaff is capped at both ends)
FORMS.staff = {
  branch: { name: 'Gnarled branch', material: 'wood', bend: 3.2, note: 'a crooked branch, a knobbly end, a twig with leaves', head(K, X) {
    const { s, y, w, g } = X, c = MATERIALS[s.material].c;
    K.shape(ribbon([[2, y - 22], [w * 0.9 + 3, y - 30], [w * 0.9 + 9, y - 34]], (t) => 2.2 - t * 1.2), { color: c, kind: 'pole', shadow: 1.4 });
    for (const [x, yy, a] of [[w * 0.9 + 9, y - 35, -0.3], [w * 0.9 + 6, y - 37, -1.4]]) K.shape(drop(x, yy, 3.2, 7.5, Math.cos(a) * -1, Math.sin(a)), { color: '#7CB04A', shadow: 1.2 });
    const r = 7.5 * g, cy = y + r * 0.5;
    halo(K, s, 0, cy, r);
    if (s.grade >= 2) collar(K, s, y - 4, w, r); else if (s.grade === 0) lashing(K, y - 8, w, 7);
    const wr = headWear(K, s, 0, cy, r);
    K.shape(blob([[-r, cy - r * 0.5], [-r * 0.2, cy - r * 1.05], [r * 0.9, cy - r * 0.7], [r * 1.1, cy + r * 0.3], [r * 0.3, cy + r * 1.1], [-r * 0.5, cy + r * 0.8], [-r * 1.1, cy + r * 0.4]], 0.9), { color: shade(c, 0.95), kind: 'pole', shadow: 1.5, mask: wr.mask, decor: `<path d="${ell(r * 0.1, cy + r * 0.1, r * 0.38, r * 0.3)}" fill="${shade(c, 0.6)}" opacity="0.6"/>` });
    headCracks(K, s, 0, cy, r);
    claws(K, s, 0, cy, r, y - 2);
    return [0, cy, r];
  } },
  crook: { name: "Shepherd's crook", material: 'wood', note: 'the end curled round into a hook', head(K, X) {
    const { s, y, w, g } = X, c = MATERIALS[s.material].c, R2 = 11 * g;
    const n = s.condition === 'shattered' ? 8 : 15, cy0 = y + 4;
    const hook = [[0, y - 4]].concat(Array.from({ length: n }, (_, i) => { const a = (180 - i * (250 / 14)) * R; return [R2 + Math.cos(a) * R2, cy0 + Math.sin(a) * R2 * 1.1]; }));
    K.shape(ribbon(hook, (t) => w / 2 - t * 1.4), { color: c, kind: 'pole', shadow: 1.5, decor: stroke(line(hook.map(([x, yy]) => [x - 1.4, yy])), shade(c, 0.66), 1.1, 0.4) });
    if (s.grade === 0) lashing(K, y - 4, w, 7); else if (s.grade >= 2) ring(K, y - 2, w, metalOf(s), 4);
    const last = hook[hook.length - 1];
    if (s.grade >= 3 && s.condition !== 'shattered') K.shape(circ(last[0], last[1], 3.2), { color: metalOf(s), shadow: 1.2 });
    if (s.grade >= 3) { const [bx, by] = hook[Math.round(hook.length * 0.55)]; K.shape(band([[bx, by], [bx + 1, by + 7]], 0.6), { color: '#5A4A3A', shadow: 0, side: false }); K.shape(blob([[bx - 3.2, by + 6], [bx + 3.2, by + 6], [bx + 3.8, by + 12], [bx - 3.8, by + 12]], 0.6), { color: metalOf(s), shadow: 1.4 }); }
    if (s.grade >= 4) halo(K, s, R2, cy0 + R2 * 0.5, R2 * 0.8);
    if (s.condition === 'shattered') for (const [dx, dy] of [[R2 * 2.2, cy0 + R2 * 0.6], [R2 * 2.5, cy0 - R2 * 0.2]]) K.shape(poly([[dx - 3, dy - 1], [dx + 3, dy - 2], [dx + 1, dy + 3]]), { color: c, shadow: 2 });
    return [R2, cy0 + R2 * 0.5, R2 * 0.9];
  } },
  quarter: { name: 'Quarterstaff', material: 'wood', capped: true, note: 'a plain straight pole, metal caps at both ends, a wrapped middle', head(K, X) {
    const { s, y, w } = X, m = s.grade === 0 ? TWINE : metalOf(s);
    const wr = headWear(K, s, 0, y + 6, 6);
    K.shape(rr(0, y + 3, w + 2, 12, 3), { color: m, kind: 'pole', shadow: 1.5, mask: wr.mask });
    if (s.grade >= 2) K.shape(poly([[-w / 2 - 1, y + 9], [w / 2 + 1, y + 9], [0, y + 15]]), { color: m, shadow: 1.2 });
    if (s.grade >= 3) for (const yy of [y - 4, y - 8]) ring(K, yy, w, m, 2.5);
    if (s.grade >= 4) { halo(K, s, 0, y + 8, 7); }
    return [0, y + 6, 7];
  } },
  crystal: { name: 'Crystal-topped staff', material: 'wood', note: 'a big pointed crystal set in the end', head(K, X) {
    const { s, y, w, g } = X, col = focusCol(s, '#9ED8F0'), r = 9 * g;
    halo(K, s, 0, y + 16 * g, r);
    collar(K, s, y, w, r);
    const wr = headWear(K, s, 0, y + 14 * g, r);
    crystalPt(K, 0, y - 1, 14 * g, 40 * g, col, { mask: wr.mask });
    if (s.grade >= 3) for (const sg of [-1, 1]) crystalPt(K, sg * 6 * g, y + 1, 5.5 * g, 14 * g, light(col, 1.05), { a: -sg * 28, mask: wr.mask });
    headCracks(K, s, 0, y + 14 * g, r * 0.8);
    claws(K, s, 0, y + 9 * g, r * 0.7, y + 1);
    return [0, y + 16 * g, r];
  } },
  skull: { name: 'Skull-topped staff', material: 'blackthorn', note: 'a skull fixed on the end, seen from above', head(K, X) {
    const { s, y, w, g } = X, r = 11 * g, cy = y + 13 * g;
    halo(K, s, 0, cy, r);
    collar(K, s, y, w, r);
    const wr = headWear(K, s, 0, cy, r);
    // the skull from above: the crown of the cranium at the back, the brow and eye holes towards the front, the jaw past them
    K.shape(blob([[-r * 0.95, cy - r * 0.2], [-r * 0.6, cy - r * 0.95], [r * 0.6, cy - r * 0.95], [r * 0.95, cy - r * 0.2], [r * 0.85, cy + r * 0.55], [r * 0.5, cy + r * 0.95], [r * 0.45, cy + r * 1.35], [-r * 0.45, cy + r * 1.35], [-r * 0.5, cy + r * 0.95], [-r * 0.85, cy + r * 0.55]], 0.85), { color: '#EDE4CC', shadow: 2.4, mask: wr.mask,
      decor: `<path d="${ell(-r * 0.38, cy + r * 0.62, r * 0.26, r * 0.22)}" fill="#2E2A2A"/><path d="${ell(r * 0.38, cy + r * 0.62, r * 0.26, r * 0.22)}" fill="#2E2A2A"/>` + (s.school === 'none' ? '' : `<circle cx="${f(-r * 0.38)}" cy="${f(cy + r * 0.64)}" r="${f(r * 0.12)}" fill="${sc(s).c}"/><circle cx="${f(r * 0.38)}" cy="${f(cy + r * 0.64)}" r="${f(r * 0.12)}" fill="${sc(s).c}"/>`) + stroke(`M 0 ${f(cy - r * 0.9)} L 0 ${f(cy + r * 0.2)}`, '#B8AC90', 1, 0.6) });
    headCracks(K, s, 0, cy, r);
    if (s.grade >= 3) for (const sg of [-1, 1]) K.shape(ribbon(qcurve([sg * r * 0.7, cy - r * 0.3], [sg * r * 1.6, cy - r * 0.2], [sg * r * 1.35, cy - r * 1.2], 8), (t) => 2.8 * (1 - t) + 0.5), { color: '#E0D4BA', kind: 'pole', shadow: 1.6 });
    return [0, cy, r];
  } },
  cage: { name: 'Caged orb staff', material: 'iron', note: 'an orb held in a cage of curved bars', head(K, X) {
    const { s, y, w, g } = X, r = 12 * g, cy = y + r + 2, m = MATERIALS[s.material].kind === 'metal' ? MATERIALS[s.material].c : metalOf({ ...s, grade: Math.max(2, s.grade) });
    halo(K, s, 0, cy, r); collar(K, s, y, w, r);
    const wr = headWear(K, s, 0, cy, r);
    gem(K, 0, cy, r * 0.72, focusCol(s, '#7FD0FF'), { mask: wr.mask });
    const bars = s.grade >= 3 ? [-0.95, -0.5, 0, 0.5, 0.95] : [-0.9, -0.3, 0.3, 0.9];
    for (const x of bars) K.shape(ribbon(qcurve([x * r * 0.35, cy - r * 1.02], [x * r * 1.35, cy], [x * r * 0.35, cy + r * 1.02], 10), () => 1.4), { color: m, kind: 'pole', shadow: 1.5, mask: wr.mask });
    K.shape(circ(0, cy + r * 1.05, 3), { color: m, shadow: 1.3, mask: wr.mask });
    headCracks(K, s, 0, cy, r * 0.72);
    return [0, cy, r];
  } },
  ringed: { name: 'Ringed monk staff', material: 'bronze', note: 'a looped head with loose rings hanging on it, they jingle', head(K, X) {
    const { s, y, w, g } = X, m = MATERIALS[s.material].kind === 'metal' ? MATERIALS[s.material].c : '#B98A40', R2 = 11 * g, cy = y + R2 + 3;
    halo(K, s, 0, cy, R2);
    collar(K, s, y, w, R2);
    // the loop: a pointed oval of metal, open in the middle
    const loop = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return [Math.sin(a) * R2 * 0.95, cy - Math.cos(a) * R2 * 1.15 + (Math.cos(a) < 0 ? 0 : -Math.pow(Math.cos(a), 6) * 4)]; });
    K.shape(band(loop.concat([loop[0]]), 2.1), { color: m, kind: 'pole', shadow: 1.8 });
    K.shape(poly([[0, cy + R2 * 1.1], [2.6, cy + R2 * 1.4], [0, cy + R2 * 1.9], [-2.6, cy + R2 * 1.4]]), { color: m, shadow: 1.4 });
    const nr = s.grade >= 3 ? 6 : s.grade >= 1 ? 4 : 2;
    const at = [[-1, -0.3], [1, -0.3], [-1, 0.45], [1, 0.45], [-0.85, 0.85], [0.85, 0.85]].slice(0, nr);
    for (const [sx, sy] of at) { const x = sx * R2 * 0.95, yy = cy + sy * R2; K.shape(`${circ(x + sx * 3.4, yy + 2, 4.6)} ${circ(x + sx * 3.4, yy + 2, 2.8).replace(/A ([\d.]+) ([\d.]+) 0 1 1/g, 'A $1 $2 0 1 0')}`, { color: light(m, 1.05), kind: 'pole', shadow: 1.6, rule: 'evenodd' }); }
    return [0, cy, R2];
  } },
  bowl: { name: 'Fire-bowl staff', material: 'iron', note: "the Pyromancer's: a black staff with a bowl on the end", head(K, X) {
    const { s, y, w, g } = X, r = 14 * g, m = MATERIALS[s.material].c;
    collar(K, s, y - 2, w, r);
    const wr = headWear(K, s, 0, y + 7, r);
    K.shape(`M ${f(-r)} ${f(y)} L ${f(r)} ${f(y)} C ${f(r)} ${f(y + r * 0.6)} ${f(r * 0.6)} ${f(y + r)} 0 ${f(y + r)} C ${f(-r * 0.6)} ${f(y + r)} ${f(-r)} ${f(y + r * 0.6)} ${f(-r)} ${f(y)} Z`, { color: m, shadow: 2, mask: wr.mask, decor: stroke(line([[-r + 1, y + 1.5], [r - 1, y + 1.5]]), light(m, 1.6), 1.6, 0.6) });
    if (s.grade >= 3) for (const sg of [-1, 1]) K.shape(poly([[sg * (r - 1), y - 1], [sg * (r + 4), y - 4], [sg * (r + 1), y + 4]]), { color: m, shadow: 1.2 });
    headCracks(K, s, 0, y + 6, r * 0.7);
    if (s.grade >= 4) halo(K, s, 0, y + 6, r);
    return [0, y + 4, r * 0.85];
  } },
  flake: { name: 'Snowflake staff', material: 'silver', note: "the Frost Mage's: a six-armed flake on the end", head(K, X) {
    const { s, y, w, g } = X, r = 15 * g, cy = y + r, col = focusCol(s, '#CDEFFF');
    collar(K, s, y, w, r);
    const wr = headWear(K, s, 0, cy, r);
    const arms = []; for (let i = 0; i < 6; i++) { const a = i * 60 * R, ca = Math.cos(a), sa = Math.sin(a); arms.push(band([[0, cy], [ca * r, cy + sa * r]], 2.6)); for (const sg of [-1, 1]) { const b = a + sg * 0.75, bx = ca * r * 0.58, by = cy + sa * r * 0.58; arms.push(band([[bx, by], [bx + Math.cos(b) * r * 0.36, by + Math.sin(b) * r * 0.36]], 1.9)); } }
    K.shape(arms.join(' '), { color: col, shadow: 2.2, mask: wr.mask });
    K.shape(circ(0, cy, r * 0.22), { color: light(col, 1.08), shadow: 1, side: false, mask: wr.mask });
    headCracks(K, s, 0, cy, r * 0.6);
    if (s.grade >= 4) halo(K, s, 0, cy, r * 0.9);
    return [0, cy, r * 0.8];
  } },
  drift: { name: 'Driftwood staff', material: 'ash', bend: 1.6, note: "the Water Mage's: a crook of driftwood cupping a ball of water", head(K, X) {
    const { s, y, w, g } = X, c = MATERIALS[s.material].c, r = 12 * g;
    K.shape(ribbon([[0, y - 4], [-8 * g, y + 4], [-12 * g, y + 16 * g], [-7 * g, y + 30 * g]], (t) => w / 2 - t * 1.6), { color: shade(c, 0.92), kind: 'pole', shadow: 1.5 });
    if (s.grade >= 2) collar(K, s, y - 2, w, r); else if (s.grade === 0) lashing(K, y - 2, w, 6);
    const cy = y + 16 * g, wr = headWear(K, s, 2, cy, r);
    gem(K, 2, cy, r, focusCol(s, '#45AEEA'), { mask: wr.mask, decor: stroke(`M ${f(2 - r * 0.6)} ${f(cy + r * 0.3)} Q ${f(2 - r * 0.2)} ${f(cy + r * 0.05)} ${f(2 + r * 0.1)} ${f(cy + r * 0.35)} T ${f(2 + r * 0.7)} ${f(cy + r * 0.3)}`, '#E8FBFF', 1.6, 0.7) });
    headCracks(K, s, 2, cy, r);
    claws(K, s, 2, cy, r, y);
    if (s.grade >= 4) halo(K, s, 2, cy, r);
    return [2, cy, r];
  } },
  fork: { name: 'Storm fork staff', material: 'iron', note: 'two long prongs with a spark ball between their tips', head(K, X) {
    const { s, y, w, g } = X, m = MATERIALS[s.material].kind === 'metal' ? MATERIALS[s.material].c : '#8A93A0';
    collar(K, s, y, w, 12);
    for (const sg of [-1, 1]) K.shape(ribbon([[sg * 1.5, y - 2], [sg * 14 * g, y + 10 * g], [sg * 12 * g, y + 34 * g]], (t) => 3.3 - t * 1.2), { color: m, kind: 'pole', shadow: 1.6 });
    const cy = y + 28 * g, r = 8.5 * g, wr = headWear(K, s, 0, cy, r);
    gem(K, 0, cy, r, focusCol(s, '#FFE155'), { mask: wr.mask });
    if (s.grade >= 3) K.shape(band([[-12 * g, y + 16 * g], [12 * g, y + 16 * g]], 1.2), { color: m, kind: 'pole', shadow: 1 });
    headCracks(K, s, 0, cy, r);
    if (s.grade >= 4) halo(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  curl: { name: 'Curled staff', material: 'wood', note: "the Druid's: the end curled round in a spiral, a sprig of leaves", head(K, X) {
    const { s, y, w, g } = X, c = MATERIALS[s.material].c;
    const R0 = 14 * g, C = [-R0, y + 4];
    const path = [[0, y - 4]].concat(Array.from({ length: 26 }, (_, i) => { const t = i / 25, th = t * Math.PI * 2.3, rad = R0 * (1 - t * 0.62); return [C[0] + Math.cos(th) * rad, C[1] + Math.sin(th) * rad]; }));
    K.shape(ribbon(path, (t) => w / 2 - t * 2.2), { color: c, kind: 'pole', shadow: 1.5, decor: stroke(line(path.map(([x, yy]) => [x - 1.2, yy])), shade(c, 0.66), 1, 0.4) });
    if (s.grade === 0) lashing(K, y - 4, w, 6); else if (s.grade >= 2) ring(K, y - 3, w, metalOf(s), 4);
    const leaf = (x, yy, a) => K.shape(drop(x, yy, 3.4, 8, Math.cos(a), Math.sin(a)), { color: '#7CB04A', shadow: 1.2, decor: stroke(line([[x, yy], [x + Math.cos(a) * 7, yy + Math.sin(a) * 7]]), '#4E8A2E', 0.8, 0.7) });
    leaf(2, y + 4, 0.2); leaf(-3, y + 1, 3.6);
    if (s.grade >= 3) { leaf(-2 * R0 - 2, y + 4, 3.4); K.shape(circ(C[0], C[1], 3.6), { color: focusCol(s, '#E8C04A'), kind: 'glass', shadow: 1.4 }); }
    if (s.grade >= 4) halo(K, s, C[0], C[1], R0);
    return [C[0], C[1], R0 * 0.9];
  } },
  spine: { name: 'Spine staff', material: 'bone', mat: false, note: "the Necromancer's: stacked vertebrae, a horned skull on the end", shaftKind: 'spine', head(K, X) {
    const { s, y, g } = X, r = 11 * g, cy = y + 12 * g;
    const wr = headWear(K, s, 0, cy, r);
    for (const sg of [-1, 1]) K.shape(ribbon(qcurve([sg * r * 0.55, cy - r * 0.3], [sg * r * 1.9, cy - r * 0.1], [sg * r * 1.75, cy - r * 1.4], 9), (t) => 3.2 * (1 - t) + 0.5), { color: '#E0D4BA', kind: 'pole', shadow: 1.6 });
    K.shape(blob([[-r * 0.95, cy - r * 0.2], [-r * 0.6, cy - r * 0.95], [r * 0.6, cy - r * 0.95], [r * 0.95, cy - r * 0.2], [r * 0.85, cy + r * 0.55], [r * 0.5, cy + r * 0.95], [r * 0.45, cy + r * 1.35], [-r * 0.45, cy + r * 1.35], [-r * 0.5, cy + r * 0.95], [-r * 0.85, cy + r * 0.55]], 0.85), { color: '#F2EAD4', shadow: 2.4, mask: wr.mask,
      decor: `<path d="${ell(-r * 0.38, cy + r * 0.62, r * 0.26, r * 0.22)}" fill="#2E3A2A"/><path d="${ell(r * 0.38, cy + r * 0.62, r * 0.26, r * 0.22)}" fill="#2E3A2A"/><circle cx="${f(-r * 0.38)}" cy="${f(cy + r * 0.64)}" r="${f(r * 0.13)}" fill="${focusCol(s, '#A8F060')}"/><circle cx="${f(r * 0.38)}" cy="${f(cy + r * 0.64)}" r="${f(r * 0.13)}" fill="${focusCol(s, '#A8F060')}"/>` });
    headCracks(K, s, 0, cy, r);
    if (s.grade >= 4) halo(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  cradle: { name: 'Light cradle staff', material: 'silver', note: "the Cleric's: a slim staff, a light orb in a cupped cradle", head(K, X) {
    const { s, y, w, g } = X, r = 10 * g, cy = y + r + 3, m = s.grade >= 1 ? '#F2B53A' : TWINE;
    halo(K, s, 0, cy, r);
    for (const sg of [-1, 1]) K.shape(ribbon(qcurve([0, y - 1], [sg * r * 1.5, cy - r * 0.2], [sg * r * 0.9, cy + r * 0.95], 10), (t) => 2.4 - t), { color: m, kind: 'pole', shadow: 1.6 });
    collar(K, s, y, w, r);
    const wr = headWear(K, s, 0, cy, r);
    gem(K, 0, cy, r, focusCol(s, '#FFF2B0'), { kind: 'glow', mask: wr.mask });
    headCracks(K, s, 0, cy, r);
    if (s.grade >= 3) K.shape(poly([[0, cy + r + 1], [3, cy + r + 5], [0, cy + r + 10], [-3, cy + r + 5]]), { color: m, shadow: 1.2 });
    return [0, cy, r];
  } },
  totem: { name: 'Totem staff', material: 'wood', note: 'carved faces stacked up the end, wings spread at the top', head(K, X) {
    const { s, y, w, g } = X, c = MATERIALS[s.material].c, paint = s.school === 'none' ? '#2C9C94' : sc(s).c;
    const wr = headWear(K, s, 0, y + 10, 12);
    K.shape(rr(0, y - 8, w + 6, 12, 3), { color: c, shadow: 1.8, decor: `<path d="${rr(-2.6, y - 9, 2.8, 2.4, 1)}" fill="#2B2230" opacity="0.7"/><path d="${rr(2.6, y - 9, 2.8, 2.4, 1)}" fill="#2B2230" opacity="0.7"/><path d="${rr(0, y - 4.2, 6, 1.6, 0.8)}" fill="#2B2230" opacity="0.6"/>` });
    if (s.grade >= 1) for (const sg of [-1, 1]) K.shape(blob([[sg * 3, y + 2], [sg * 26 * g, y - 4 * g], [sg * 25 * g, y + 2 * g], [sg * 18 * g, y + 4], [sg * 20 * g, y + 8], [sg * 6, y + 9]], 0.75), { color: paint, shadow: 1.8, mask: wr.mask, decor: stroke(line([[sg * 8, y + 4], [sg * 22 * g, y - 1]]), shade(paint, 0.6), 1.2, 0.5) });
    K.shape(rr(0, y + 10, w + 8, 16 * g, 4), { color: shade(c, 0.95), shadow: 2, mask: wr.mask, decor: `<path d="${poly([[-3, y + 9], [3, y + 9], [0, y + 14]])}" fill="#F4ECDC"/><path d="${rr(0, y + 4, w + 8, 2.6, 1)}" fill="#C4473D" opacity="0.85"/>` });
    if (s.grade >= 3) K.shape(poly([[0, y + 18 * g], [4, y + 24 * g], [0, y + 30 * g], [-4, y + 24 * g]]), { color: paint, shadow: 1.5 });
    headCracks(K, s, 0, y + 10, 8);
    if (s.grade >= 4) halo(K, s, 0, y + 12, 14);
    return [0, y + 12, 12];
  } },
  spirit: { name: 'Feathered spirit stick', material: 'wood', note: "the Shaman's: a short stick hung with feathers and a painted band", head(K, X) {
    const { s, y, w, g } = X;
    K.shape(rr(0, y - 4, w + 2, 7, 2), { color: '#2C9C94', kind: 'pole', shadow: 1.5 });
    const n = s.grade >= 3 ? 5 : s.grade >= 1 ? 3 : 2;
    const fans = [0, -26, 26, -48, 48].slice(0, n);
    for (const a of fans) { const ca = Math.sin(a * R), sa = Math.cos(a * R), L = (a === 0 ? 22 : 18) * g, x1 = ca * L, y1 = y + sa * L; K.shape(blob([[0, y + 1], [ca * 4 - sa * 3, y + sa * 4 + ca * 3], [x1 - sa * 3.2, y1 + ca * 3.2], [x1 + ca * 3, y1 + sa * 3], [x1 + sa * 3.2, y1 - ca * 3.2], [ca * 4 + sa * 3, y + sa * 4 - ca * 3]], 0.9), { color: '#F4ECDC', shadow: 1.6, decor: `<path d="${blob([[x1 - sa * 3, y1 + ca * 3 - sa * 5], [x1 + ca * 3.4, y1 + sa * 3.4], [x1 + sa * 3, y1 - ca * 3 - sa * 5]], 0.9)}" fill="${s.school === 'none' ? '#C8503A' : sc(s).c}"/>` + stroke(line([[0, y + 1], [x1, y1]]), '#8A7E6A', 0.9, 0.8) }); }
    if (s.grade >= 2) K.shape(circles([[-3.6, y + 3, 2.4], [3.6, y + 3, 2.4]]), { color: '#C4473D', shadow: 1 });
    return [0, y + 12 * g, 10 * g];
  } },
  antler: { name: 'Antler staff', material: 'wood', note: 'a pair of branching antlers on the end, bound on', head(K, X) {
    const { s, y, w, g } = X, col = '#E2D2B0';
    const wr = headWear(K, s, 0, y + 14, 16);
    for (const sg of [-1, 1]) {
      const main = qcurve([sg * 2, y + 1], [sg * 10 * g, y + 12 * g], [sg * 22 * g, y + 30 * g], 9);
      K.shape(ribbon(main, (t) => 3.2 - t * 1.6), { color: col, kind: 'pole', shadow: 1.8, mask: wr.mask });
      for (const [i, L] of [[3, 9], [6, 8]]) { const [px, py] = main[i]; K.shape(ribbon([[px, py], [px + sg * L * 0.2 * g, py + L * 0.5 * g], [px - sg * L * 0.25 * g, py + L * g]], (t) => 2 - t), { color: col, kind: 'pole', shadow: 1.4, mask: wr.mask }); }
    }
    if (s.grade === 0) lashing(K, y - 2, w, 7); else collar(K, s, y, w, 12);
    return [0, y + 14 * g, 12 * g];
  } },
  hourglass: { name: 'Hourglass staff', material: 'bronze', note: 'an hourglass in a frame on the end, sand running', head(K, X) {
    const { s, y, w, g } = X, m = MATERIALS[s.material].kind === 'metal' ? MATERIALS[s.material].c : '#B98A40', r = 10 * g, cy = y + 16 * g;
    halo(K, s, 0, cy, r); collar(K, s, y, w, r);
    const wr = headWear(K, s, 0, cy, r);
    K.shape(rr(0, y + 3, 22 * g, 4, 1.6), { color: m, kind: 'pole', shadow: 1.6 });
    K.shape(rr(0, y + 29 * g, 22 * g, 4, 1.6), { color: m, kind: 'pole', shadow: 1.6 });
    K.shape(`M ${f(-8 * g)} ${f(y + 5)} L ${f(8 * g)} ${f(y + 5)} C ${f(8 * g)} ${f(cy - 5)} ${f(1.6)} ${f(cy - 2)} ${f(1.6)} ${f(cy)} C ${f(1.6)} ${f(cy + 2)} ${f(8 * g)} ${f(cy + 5)} ${f(8 * g)} ${f(y + 27 * g)} L ${f(-8 * g)} ${f(y + 27 * g)} C ${f(-8 * g)} ${f(cy + 5)} -1.6 ${f(cy + 2)} -1.6 ${f(cy)} C -1.6 ${f(cy - 2)} ${f(-8 * g)} ${f(cy - 5)} ${f(-8 * g)} ${f(y + 5)} Z`, { color: '#E4F2F4', kind: 'fill', shadow: 1.5, mask: wr.mask, decor: `<path d="${poly([[-5 * g, y + 6], [5 * g, y + 6], [0, cy - 2]])}" fill="${focusCol(s, '#E8C06A')}"/><path d="${ell(0, y + 25 * g, 6.5 * g, 2.6)}" fill="${focusCol(s, '#E8C06A')}"/><path d="M 0 ${f(cy)} L 0 ${f(y + 24 * g)}" stroke="${focusCol(s, '#E8C06A')}" stroke-width="0.9"/>` });
    for (const sg of [-1, 1]) K.shape(rr(sg * 10 * g, cy, 2.6, 26 * g, 1.2), { color: m, kind: 'pole', shadow: 1.5 });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  thorns: { name: 'Thorned staff', material: 'blackthorn', note: 'a knot of barbed thorns clutching a red stone', head(K, X) {
    const { s, y, w, g } = X, r = 8 * g, cy = y + r + 4, c = MATERIALS[s.material].c;
    halo(K, s, 0, cy, r); collar(K, s, y, w, r);
    for (const [a, L] of [[-160, 12], [-120, 15], [-60, 15], [-20, 12], [30, 11], [150, 11], [90, 9]]) { const ca = Math.cos(a * R), sa = Math.sin(a * R); K.shape(ribbon([[ca * r * 0.4, cy + sa * r * 0.4], [ca * (r + L * 0.6 * g) + sa * 2, cy + sa * (r + L * 0.6 * g) - ca * 2], [ca * (r + L * g), cy + sa * (r + L * g)]], (t) => 2.4 * (1 - t) + 0.2), { color: c, kind: 'pole', shadow: 1.5 }); }
    const wr = headWear(K, s, 0, cy, r);
    gem(K, 0, cy, r, focusCol(s, '#D8283A'), { mask: wr.mask });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  alembic: { name: 'Alembic staff', material: 'copper', note: 'a glass bulb of brew on the end, a bent spout off it', head(K, X) {
    const { s, y, w, g } = X, r = 11 * g, cy = y + r + 4, m = MATERIALS[s.material].kind === 'metal' ? MATERIALS[s.material].c : '#CF8148', col = focusCol(s, '#8FE05A');
    collar(K, s, y, w, r);
    K.shape(ribbon([[r * 0.5, cy - r * 0.5], [r * 1.4, cy - r * 0.9], [r * 1.9, cy - r * 0.3]], () => 1.8), { color: '#E6F4F4', shadow: 1.5 });
    const wr = headWear(K, s, 0, cy, r);
    K.shape(circ(0, cy, r), { color: '#E6F4F4', kind: 'glass', shadow: 2.2, mask: wr.mask, decor: `<path d="M ${f(-r)} ${f(cy + r * 0.05)} Q 0 ${f(cy + r * 0.3)} ${f(r)} ${f(cy + r * 0.05)} L ${f(r)} ${f(cy + r)} L ${f(-r)} ${f(cy + r)} Z" fill="${col}" opacity="0.9"/><circle cx="${f(-r * 0.3)}" cy="${f(cy + r * 0.5)}" r="${f(r * 0.12)}" fill="#FFFFFF" opacity="0.7"/><circle cx="${f(r * 0.25)}" cy="${f(cy + r * 0.35)}" r="${f(r * 0.08)}" fill="#FFFFFF" opacity="0.7"/><path d="${ell(-r * 0.4, cy - r * 0.45, r * 0.3, r * 0.18)}" fill="#FFFFFF" opacity="0.8"/>` });
    if (s.grade >= 3) for (const sg of [-1, 1]) K.shape(ribbon(qcurve([sg * 2, y + 1], [sg * r * 1.2, cy - r * 0.6], [sg * r * 1.0, cy + r * 0.2], 8), () => 1.5), { color: m, kind: 'pole', shadow: 1.4 });
    headCracks(K, s, 0, cy, r);
    if (s.grade >= 4) halo(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  tentacle: { name: 'Tentacle staff', material: 'obsidian', note: 'the end twists into a curling feeler round an eye', head(K, X) {
    const { s, y, w, g } = X, col = '#7A5A8A', r = 8 * g;
    const R0 = 15 * g, C = [R0, y + 2];
    const sp = Array.from({ length: 22 }, (_, i) => { const t = i / 21, th = Math.PI - t * Math.PI * 2.1, rad = R0 * (1 - t * 0.68); return [C[0] + Math.cos(th) * rad, C[1] + Math.sin(th) * rad]; });
    const path = [[0, y - 4]].concat(sp);
    K.shape(ribbon(path, (t) => w / 2 + 1 - t * 3.6), { color: col, kind: 'pole', shadow: 1.6, decor: path.filter((_, i) => i % 3 === 1).map(([x, yy]) => `<circle cx="${f(x + 1.5)}" cy="${f(yy)}" r="1.1" fill="#D8B8E0" opacity="0.8"/>`).join('') });
    collar(K, s, y - 4, w, r);
    const cy = C[1], ex = C[0], wr = headWear(K, s, ex, cy, r);
    K.shape(ell(ex, cy, r * 0.8, r * 0.6), { color: '#F4F0D8', shadow: 1.6, side: false, mask: wr.mask, decor: `<circle cx="${f(ex)}" cy="${f(cy)}" r="${f(r * 0.38)}" fill="${focusCol(s, '#52C9AE')}"/><path d="${ell(ex, cy, r * 0.09, r * 0.32)}" fill="#140A18"/>` });
    headCracks(K, s, ex, cy, r);
    if (s.grade >= 4) halo(K, s, ex, cy, r);
    return [ex, cy, r];
  } },
};

// held things with no long shaft. Their own frame: origin = the fist.
FORMS.orb = {
  glass: { name: 'Glass orb', mat: false, note: 'a plain glass ball resting in the open hand', head(K, X) { return orbBody(K, X, 'glass'); } },
  claw: { name: 'Orb in a claw', material: 'bronze', note: 'the ball held in a metal claw on a short stem', head(K, X) { return orbBody(K, X, 'claw'); } },
  ringed: { name: 'Ringed orb', material: 'silver', note: 'a ball with a ring circling it like a little planet', head(K, X) { return orbBody(K, X, 'ringed'); } },
  caged: { name: 'Caged orb', material: 'iron', note: 'a ball shut in a ring cage', head(K, X) { return orbBody(K, X, 'caged'); } },
  shards: { name: 'Shard orb', mat: false, note: 'a ball with sharp shards floating round it', head(K, X) { return orbBody(K, X, 'shards'); } },
  smoke: { name: 'Smoke orb', mat: false, note: 'a dark ball, smoke curling inside and leaking out of it', head(K, X) { return orbBody(K, X, 'smoke'); } },
};
function orbBody(K, X, kind) {
  const { s, g } = X, r = 13 * g, cx = 0, cy = 12, m = MATERIALS[s.material].kind === 'metal' ? MATERIALS[s.material].c : '#B98A40';
  K.to('over');
  if (kind === 'claw') { K.shape(rr(0, 2, 5, 12, 2), { color: m, kind: 'pole', shadow: 1.2 }); }
  halo(K, s, cx, cy, r);
  const wr = headWear(K, s, cx, cy, r);
  const col = kind === 'smoke' ? (s.school === 'none' ? '#5A4A6A' : shade(sc(s).c, 0.55)) : focusCol(s, '#8ED8F0');
  gem(K, cx, cy, r, col, { mask: wr.mask, decor: kind === 'smoke' ? stroke(`M ${f(cx - r * 0.6)} ${f(cy + r * 0.2)} q ${f(r * 0.3)} ${f(-r * 0.6)} ${f(r * 0.6)} 0 t ${f(r * 0.6)} 0`, '#C8B8D8', 2, 0.6) + stroke(`M ${f(cx - r * 0.4)} ${f(cy + r * 0.55)} q ${f(r * 0.3)} ${f(-r * 0.4)} ${f(r * 0.6)} 0`, '#C8B8D8', 1.6, 0.5) : '' });
  if (kind === 'smoke') for (const [dx, dy, q] of [[-0.6, -1.15, 3.6], [-0.15, -1.45, 4.4], [0.45, -1.3, 3.2]]) K.shape(circ(cx + r * dx, cy + r * dy, q), { color: '#8A7A9A', shadow: 0, side: false });
  if (kind === 'claw') for (const sg of [-1, 0, 1]) K.shape(ribbon(qcurve([sg * 2, 6], [cx + sg * r * 1.1, cy - r * 0.2], [cx + sg * r * 0.7, cy + r * (sg ? 0.55 : 0.2)], 8), (t) => 2.4 - t), { color: m, kind: 'pole', shadow: 1.6 });
  if (kind === 'ringed') { K.shape(band(Array.from({ length: 22 }, (_, i) => { const a = (195 + i * 7.4) * R; return [cx + Math.cos(a) * r * 1.55, cy + Math.sin(a) * r * 0.5 + r * 0.15]; }), 2.2), { color: m, kind: 'fill', shadow: 1.8 }); K.shape(circ(cx + r * 1.45, cy - r * 0.15, 2.6), { color: light(m, 1.05), shadow: 1.5 }); }
  if (kind === 'caged') for (const a of [0, 60, 120]) K.shape(`${ell(cx, cy, Math.max(1.5, r * 1.06 * Math.abs(Math.cos(a * R))), r * 1.06)} ${ell(cx, cy, Math.max(0.2, r * 1.06 * Math.abs(Math.cos(a * R)) - 1.9), r * 1.06 - 1.9).replace(/A ([\d.]+) ([\d.]+) 0 1 1/g, 'A $1 $2 0 1 0')}`, { color: m, kind: 'fill', shadow: 1.4, rule: 'evenodd', mask: wr.mask });
  if (kind === 'shards') for (const [a, d, q, t] of [[-140, 1.45, 4.2, 30], [-40, 1.5, 3.8, -20], [60, 1.45, 3.2, 70], [170, 1.5, 3.4, 10]]) { const x = cx + Math.cos(a * R) * r * d, y2 = cy + Math.sin(a * R) * r * d; K.shape(poly([[0, -q * 1.3], [q * 0.6, 0], [0, q * 1.3], [-q * 0.6, 0]].map(([px, py]) => rot([x + px, y2 + py], t, [x, y2]))), { color: light(col, 1.08), shadow: 2.4 }); }
  headCracks(K, s, cx, cy, r);
  return [cx, cy, r];
}

FORMS.tome = {
  book: { name: 'Plain book', material: 'wood', mat: false, note: 'a closed book, a plain cloth cover', head(K, X) { return book(K, X, 'book'); } },
  strapped: { name: 'Strapped tome', mat: false, note: 'a thick tome with a strap and buckle round it', head(K, X) { return book(K, X, 'strapped'); } },
  grimoire: { name: 'Grimoire', material: 'iron', note: 'metal corners, a lock, a sigil on the cover', head(K, X) { return book(K, X, 'grimoire'); } },
  open: { name: 'Open book', mat: false, note: 'held open, pages showing, one lifting', head(K, X) { return book(K, X, 'open'); } },
  chained: { name: 'Chained grimoire', material: 'iron', note: 'a heavy book chained to the hand', head(K, X) { return book(K, X, 'chained'); } },
  herbal: { name: 'Herbal', mat: false, note: 'a fat book stuffed with pressed leaves and flowers', head(K, X) { return book(K, X, 'herbal'); } },
  scroll: { name: 'Scroll', mat: false, note: 'a long scroll unrolled from one roll to the other', head(K, X) { return book(K, X, 'scroll'); } },
  eyebook: { name: 'Bound eye book', mat: false, note: 'a book in grey hide with an eye set in the cover', head(K, X) { return book(K, X, 'eyebook'); } },
};
const COVERS = { none: '#8A3A34', fire: '#A8402A', frost: '#4A6E98', water: '#2E6E8A', earth: '#7A5A3A', air: '#6A9A9A', storm: '#3A4A8A', plant: '#4E7A3A', radiant: '#E8DEC4', dark: '#3A2E40', alchemy: '#7A3A6A', hex: '#5A3A7A', occult: '#5A1A2E', eldritch: '#3A5A58', blood: '#6A1A22', mind: '#5A4A8A', nature: '#5A6A3A' };
function book(K, X, kind) {
  const { s, g } = X, W = 30 * g, H = 38 * g, cx = 0, cy = H / 2 + 2, cover = kind === 'eyebook' ? '#8A8478' : COVERS[s.school], m = MATERIALS[s.material].kind === 'metal' ? MATERIALS[s.material].c : metalOf({ ...s, grade: Math.max(2, s.grade) });
  const page = '#F2EAD6', wr = headWear(K, s, cx, cy, W * 0.55);
  if (kind === 'open') {
    for (const sg of [-1, 1]) K.shape(blob([[cx, cy - H / 2 + 2], [cx + sg * W * 0.55, cy - H / 2], [cx + sg * W * 1.0, cy - H / 2 + 1], [cx + sg * W * 1.02, cy + H / 2], [cx + sg * W * 0.5, cy + H / 2 - 1], [cx, cy + H / 2 + 1]], 0.4), { color: cover, shadow: 3, mask: wr.mask });
    for (const sg of [-1, 1]) K.shape(blob([[cx + sg * 0.5, cy - H / 2 + 3.5], [cx + sg * W * 0.5, cy - H / 2 + 1.5], [cx + sg * W * 0.92, cy - H / 2 + 3], [cx + sg * W * 0.93, cy + H / 2 - 2], [cx + sg * W * 0.5, cy + H / 2 - 3], [cx + sg * 0.5, cy + H / 2 - 1]], 0.4), { color: page, shadow: 1.2, mask: wr.mask, decor: Array.from({ length: 6 }, (_, i) => stroke(line([[cx + sg * 4, cy - H / 2 + 8 + i * 5 * g], [cx + sg * (W * 0.8 - (i === 5 ? 8 : 0)), cy - H / 2 + 8 + i * 5 * g]]), '#8A7A6A', 1, 0.45)).join('') + (s.school !== 'none' ? `<path d="${star(cx - W * 0.45, cy + H * 0.12, 6, 5, 2.4)}" fill="${sc(s).c}" opacity="0.85"/>` : '') });
    K.shape(blob([[cx + 1, cy - H / 2 + 4], [cx + W * 0.4, cy - H / 2 - 3], [cx + W * 0.75, cy - H / 2 + 2], [cx + W * 0.6, cy + 4], [cx + 2, cy + H / 2 - 4]], 0.6), { color: '#FAF4E4', shadow: 2.2 });
    if (s.grade >= 2) K.shape(band([[cx, cy - H / 2], [cx - 1.6, cy + H / 2 + 6], [cx - 4, cy + H / 2 + 12]], 1.3), { color: '#C4473D', shadow: 1, side: false });
    headCracks(K, s, cx, cy, W * 0.5);
    return [cx, cy, W * 0.6];
  }
  if (kind === 'scroll') {
    const L = 46 * g;
    K.shape(rr(cx, cy + 4, L * 0.7, 22 * g, 2), { color: page, shadow: 2.5, decor: Array.from({ length: 4 }, (_, i) => stroke(line([[cx - L * 0.28, cy - 4 * g + i * 4.4 * g], [cx + L * 0.26, cy - 4 * g + i * 4.4 * g]]), '#8A7A6A', 0.9, 0.45)).join('') + (s.school !== 'none' ? `<path d="${star(cx, cy + 4, 5, 6, 2.6)}" fill="${sc(s).c}" opacity="0.8"/>` : '') });
    for (const sg of [-1, 1]) { K.shape(rr(cx + sg * L * 0.38, cy + 4, 7, 26 * g, 3.4), { color: light(page, 0.96), kind: 'pole', shadow: 2 }); if (s.grade >= 2) for (const e of [-1, 1]) K.shape(circ(cx + sg * L * 0.38, cy + 4 + e * 14 * g, 2.8), { color: s.grade >= 3 ? m : '#7A5234', shadow: 1.2 }); }
    if (s.grade >= 3) K.shape(circ(cx, cy + 14 * g, 4), { color: '#C4473D', shadow: 1.4, decor: `<path d="${star(cx, cy + 14 * g, 5, 2.4, 1)}" fill="#7A1A1A" opacity="0.6"/>` });
    return [cx, cy + 4, 14];
  }
  // a closed book from above: the cover, a page block showing along the open (right and front) edges, the spine on the left
  const th = kind === 'strapped' || kind === 'chained' || kind === 'herbal' ? 4.2 : 2.8;
  K.shape(rr(cx + th * 0.5, cy + th * 0.5, W, H, 3), { color: page, shadow: 3, mask: wr.mask, decor: Array.from({ length: 4 }, (_, i) => stroke(line([[cx + W / 2 - 0.6 + th * 0.5 - i * 0.6, cy - H / 2 + 3], [cx + W / 2 - 0.6 + th * 0.5 - i * 0.6, cy + H / 2]]), '#B8AC90', 0.7, 0.8)).join('') });
  if (kind === 'herbal') for (const [x, yy, a, col] of [[W * 0.52, -H * 0.2, 0.3, '#7CB04A'], [W * 0.55, H * 0.15, -0.2, '#9AC45A'], [-W * 0.1, H * 0.58, 1.6, '#7CB04A'], [W * 0.3, H * 0.56, 1.2, '#F4A6C8']]) K.shape(drop(cx + x, cy + yy, 3.6, 9, Math.cos(a), Math.sin(a)), { color: col, shadow: 1.4 });
  K.shape(rr(cx, cy, W, H, 3), { color: cover, shadow: 1.5, mask: wr.mask, decor: `<path d="${rr(cx - W / 2 + 2.6, cy, 4, H, 1.6)}" fill="${shade(cover, 0.7)}" opacity="0.8"/>` + (kind === 'eyebook' ? stroke(`M ${f(cx - W * 0.3)} ${f(cy - H * 0.3)} l 3 4 l 4 -2 l 2 5 l 5 -3`, shade(cover, 0.6), 1, 0.6) + stroke(`M ${f(cx + W * 0.1)} ${f(cy + H * 0.3)} l 3 -3 l 3 3 l 3 -3`, shade(cover, 0.6), 1, 0.6) : '') });
  // the cover's mark: the school's sign, or a plain panel
  const mx = cx + 2, my = cy;
  if (kind === 'eyebook') K.shape(ell(mx, my, 8 * g, 5.4 * g), { color: '#F4F0D8', shadow: 1, side: false, decor: `<circle cx="${f(mx)}" cy="${f(my)}" r="${f(3.4 * g)}" fill="${focusCol(s, '#52C9AE')}"/><path d="${ell(mx, my, 0.9, 3 * g)}" fill="#140A18"/>` });
  else if (kind === 'grimoire' || kind === 'chained') K.shape(star(mx, my, 5, 8.5 * g, 3.6 * g, 0), { color: kind === 'chained' ? m : focusCol(s, '#E8C04A'), shadow: 1.2 });
  else if (s.school === 'radiant') K.shape(star(mx, my, 8, 8 * g, 4.8 * g), { color: '#F2B53A', shadow: 1.2 });
  else K.shape(rr(mx, my, W * 0.5, H * 0.34, 2), { color: s.school === 'none' ? light(cover, 1.25) : sc(s).c, shadow: 1, side: false });
  if (kind === 'grimoire' || kind === 'chained' || s.grade >= 3) for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.shape(poly([[cx + sx * W / 2, cy + sy * H / 2], [cx + sx * (W / 2 - 8), cy + sy * H / 2], [cx + sx * W / 2, cy + sy * (H / 2 - 8)]]), { color: m, shadow: 1.2 });
  if (kind === 'strapped') { K.shape(rr(cx + W * 0.06, cy + H * 0.18, W + 3, 5, 1.6), { color: LEATHER, kind: 'pole', shadow: 1.4 }); K.shape(rr(cx + W / 2 + 0.5, cy + H * 0.18, 5.6, 7, 1.4), { color: metalOf({ ...s, grade: Math.max(2, s.grade) }), shadow: 1.2 }); }
  if (kind === 'grimoire') K.shape(rr(cx + W / 2 + 1.6, cy, 6, 9, 2), { color: m, shadow: 1.4, decor: `<circle cx="${f(cx + W / 2 + 1.6)}" cy="${f(cy - 1)}" r="1.2" fill="#2B2230"/>` });
  if (kind === 'chained') { const lk = Array.from({ length: 5 }, (_, i) => [cx - W / 2 + 2 - i * 1.5, cy - H / 2 + 6 - i * 5.4, i]); for (const [x, yy, i] of lk) K.shape(`${ell(x, yy, i % 2 ? 1.8 : 3, i % 2 ? 3.4 : 2.6)} ${ell(x, yy, i % 2 ? 0.5 : 1.6, i % 2 ? 2 : 1.2).replace(/A ([\d.]+) ([\d.]+) 0 1 1/g, 'A $1 $2 0 1 0')}`, { color: m, shadow: 1.4, rule: 'evenodd' }); }
  if (s.grade >= 2 && kind !== 'chained') for (const [x, col] of [[W * 0.18, '#C4473D'], [W * 0.32, '#E8C04A']].slice(0, s.grade >= 3 ? 2 : 1)) K.shape(band([[cx + x, cy + H / 2 - 2], [cx + x - 0.5, cy + H / 2 + 7], [cx + x - 2.5, cy + H / 2 + 11]], 1.3), { color: col, shadow: 1, side: false });
  headCracks(K, s, cx, cy, W * 0.4);
  if (s.grade >= 4) halo(K, s, cx, cy, W * 0.62);
  return [cx, cy, W * 0.55];
}

FORMS.fetish = {
  bundle: { name: 'Feather bundle', material: 'wood', note: 'feathers and bones tied to a short stick', head(K, X) {
    const { s, y, g } = X;
    for (const [a, L] of [[-22, 16], [0, 19], [24, 15]]) { const ca = Math.sin(a * R), sa = Math.cos(a * R), x1 = ca * L * g, y1 = y + sa * L * g; K.shape(blob([[0, y], [x1 - sa * 3, y1 + ca * 3 - 4], [x1, y1], [x1 + sa * 3, y1 - ca * 3 - 4]], 0.9), { color: a === 0 ? '#3A3A44' : '#F2EEE4', shadow: 1.6, decor: stroke(line([[0, y], [x1, y1]]), '#8A7E6A', 0.9, 0.8) }); }
    K.shape(blob([[-3.2, y + 6], [3.2, y + 6], [2.2, y + 9.5], [3.4, y + 13], [0, y + 12], [-3.4, y + 13], [-2.2, y + 9.5]], 0.7), { color: '#ECE2C8', shadow: 1.4 });
    lashing(K, y - 1, 5, 6);
    return [0, y + 10, 8];
  } },
  doll: { name: 'Hex poppet', mat: false, shaftless: true, note: 'a little stitched cloth doll stuck with pins', head(K, X) {
    const { s, g } = X, col = '#C8B48A', cy = 14;
    const body = blob([[0, cy - 15 * g], [5 * g, cy - 12 * g], [5.4 * g, cy - 7 * g], [12 * g, cy - 5 * g], [12 * g, cy - 1 * g], [5 * g, cy], [7 * g, cy + 11 * g], [3 * g, cy + 12 * g], [0, cy + 6 * g], [-3 * g, cy + 12 * g], [-7 * g, cy + 11 * g], [-5 * g, cy], [-12 * g, cy - 1 * g], [-12 * g, cy - 5 * g], [-5.4 * g, cy - 7 * g], [-5 * g, cy - 12 * g]], 0.75);
    K.shape(body, { color: col, shadow: 2.2, decor: stroke(`M 0 ${f(cy - 6 * g)} L 0 ${f(cy + 5 * g)}`, '#6A5A40', 0.9, 0.6) + `<path d="M ${f(-3 * g)} ${f(cy - 12 * g)} l 2 2 m 0 -2 l -2 2 M ${f(1 * g)} ${f(cy - 12 * g)} l 2 2 m 0 -2 l -2 2" stroke="#3A2A2A" stroke-width="1" fill="none"/>` });
    for (const [x, yy, a, c] of [[3 * g, cy - 3 * g, -40, '#C4473D'], [-4 * g, cy + 2 * g, 30, '#3A6AB0'], [1 * g, cy - 11 * g, 70, '#E8C04A']]) { K.shape(band([[x, yy], [x + Math.cos(a * R) * 9, yy + Math.sin(a * R) * 9 - 4]], 0.6), { color: '#B8BEC8', shadow: 1, side: false }); K.shape(circ(x + Math.cos(a * R) * 9, yy + Math.sin(a * R) * 9 - 4, 2), { color: c, shadow: 1, side: false }); }
    if (s.grade >= 2) K.shape(band([[-5 * g, cy - 6 * g], [5 * g, cy - 6 * g]], 1.2), { color: '#5A3A6A', shadow: 0.8, side: false });
    return [0, cy - 4, 10];
  } },
  rattle: { name: 'Gourd rattle', material: 'wood', note: 'a dried gourd on a handle, painted, seeds inside', head(K, X) {
    const { s, y, g } = X, r = 10 * g, cy = y + r, paint = s.school === 'none' ? '#C4473D' : sc(s).c;
    if (s.grade === 0) lashing(K, y - 2, 5, 6); else ring(K, y - 1, 5, s.grade >= 2 ? metalOf(s) : '#7A5234', 3);
    const wr = headWear(K, s, 0, cy, r);
    K.shape(ell(0, cy, r * 0.9, r), { color: '#D8A85A', shadow: 2.2, mask: wr.mask, decor: stroke(`M ${f(-r)} ${f(cy)} Q 0 ${f(cy + 4)} ${f(r)} ${f(cy)}`, paint, 2.2, 0.9) + `<path d="${poly([[-3, cy - r * 0.6], [3, cy - r * 0.6], [0, cy - r * 0.15]])}" fill="${paint}"/>` });
    if (s.grade >= 3) for (const sg of [-1, 1]) K.shape(blob([[sg * r * 0.8, cy + 2], [sg * (r + 8), cy + 6], [sg * (r + 7), cy + 9], [sg * r * 0.7, cy + 6]], 0.9), { color: '#F2EEE4', shadow: 1.4 });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  mask: { name: 'Mask on a stick', material: 'wood', note: 'a small carved face held up on a stick', head(K, X) {
    const { s, y, g } = X, r = 11 * g, cy = y + r + 1, c = s.school === 'none' ? '#E2C89A' : mixc('#E2C89A', sc(s).c, 0.4);
    const wr = headWear(K, s, 0, cy, r);
    K.shape(blob([[0, cy - r], [r * 0.8, cy - r * 0.8], [r, cy], [r * 0.7, cy + r * 0.8], [0, cy + r * 1.15], [-r * 0.7, cy + r * 0.8], [-r, cy], [-r * 0.8, cy - r * 0.8]], 0.85), { color: c, shadow: 2.2, mask: wr.mask, decor: `<path d="${ell(-r * 0.38, cy - r * 0.05, r * 0.2, r * 0.13)}" fill="#2B2230"/><path d="${ell(r * 0.38, cy - r * 0.05, r * 0.2, r * 0.13)}" fill="#2B2230"/><path d="${rr(0, cy + r * 0.55, r * 0.5, r * 0.14, 0.5)}" fill="#2B2230" opacity="0.8"/>` + stroke(`M ${f(-r * 0.65)} ${f(cy - r * 0.45)} L ${f(-r * 0.15)} ${f(cy - r * 0.3)} M ${f(r * 0.65)} ${f(cy - r * 0.45)} L ${f(r * 0.15)} ${f(cy - r * 0.3)}`, '#C4473D', 1.8, 0.85) });
    if (s.grade >= 2) for (const sg of [-1, 1]) K.shape(drop(sg * r * 1.05, cy - r * 0.2, 2.8, 9, sg, -0.5), { color: s.grade >= 3 ? '#2C9C94' : '#F2EEE4', shadow: 1.3 });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  idol: { name: 'Little idol', material: 'stone', shaftless: true, note: 'a squat carved figure held in the fist', head(K, X) {
    const { s, g } = X, c = MATERIALS[s.material].c, cy = 14 * g;
    const wr = headWear(K, s, 0, cy, 10);
    K.shape(blob([[0, cy - 13 * g], [7 * g, cy - 10 * g], [9 * g, cy - 2 * g], [10 * g, cy + 8 * g], [6 * g, cy + 13 * g], [-6 * g, cy + 13 * g], [-10 * g, cy + 8 * g], [-9 * g, cy - 2 * g], [-7 * g, cy - 10 * g]], 0.8), { color: c, shadow: 2.2, mask: wr.mask, decor: `<path d="${circ(-3.2 * g, cy + 3 * g, 1.8 * g)}" fill="${focusCol(s, '#2B2230')}"/><path d="${circ(3.2 * g, cy + 3 * g, 1.8 * g)}" fill="${focusCol(s, '#2B2230')}"/>` + stroke(`M ${f(-6 * g)} ${f(cy - 4 * g)} Q 0 ${f(cy - 8 * g)} ${f(6 * g)} ${f(cy - 4 * g)}`, shade(c, 0.6), 1.2, 0.6) });
    for (const sg of [-1, 1]) K.shape(ell(sg * 8.5 * g, cy + 6 * g, 3 * g, 4.2 * g), { color: shade(c, 0.95), shadow: 1.2, mask: wr.mask });
    headCracks(K, s, 0, cy, 10 * g);
    if (s.grade >= 3) K.shape(rr(0, cy - 10 * g, 10 * g, 3, 1.2), { color: metalOf(s), shadow: 1 });
    return [0, cy, 10 * g];
  } },
};

FORMS.censer = {
  thurible: { name: 'Thurible', material: 'bronze', note: 'a round pierced pot swung on a chain, smoke rising', head(K, X) { return censer(K, X, 'thurible'); } },
  lantern: { name: 'Lantern censer', material: 'iron', note: 'a square lantern on a chain, a flame inside', head(K, X) { return censer(K, X, 'lantern'); } },
  skull: { name: 'Skull censer', material: 'bone', note: 'a skull hung on a chain, smoke out of its eyes', head(K, X) { return censer(K, X, 'skull'); } },
};
function censer(K, X, kind) {
  const { s, g } = X, m = MATERIALS[s.material].kind === 'metal' ? MATERIALS[s.material].c : '#8A8478', r = 11 * g, cy = 20 + r;
  const smokeCol = s.school === 'none' ? '#D8D2CC' : s.school === 'dark' ? '#8EBA70' : mixc('#D8D2CC', sc(s).c, 0.45);
  for (let i = 0; i < 3; i++) { const yy = 6 + i * 5.6; K.shape(`${ell(i % 2 ? 0.6 : 0, yy, i % 2 ? 1.8 : 2.8, 3.6)} ${ell(i % 2 ? 0.6 : 0, yy, i % 2 ? 0.4 : 1.3, 2.1).replace(/A ([\d.]+) ([\d.]+) 0 1 1/g, 'A $1 $2 0 1 0')}`, { color: '#9A9AA2', shadow: 1.2, rule: 'evenodd' }); }
  const wr = headWear(K, s, 0, cy, r);
  if (kind === 'thurible') {
    K.shape(circ(0, cy, r), { color: m, shadow: 2.5, mask: wr.mask, decor: [[-0.4, -0.3], [0.3, -0.45], [0.45, 0.25], [-0.25, 0.4], [0.05, 0]].map(([dx, dy]) => `<path d="${star(r * dx, cy + r * dy, 4, 2.2, 0.9)}" fill="${shade(m, 0.4)}" opacity="0.8"/>`).join('') });
    K.shape(circ(0, cy - r * 0.15, r * 0.32), { color: light(m, 1.08), shadow: 1.2 });
    if (s.grade >= 3) K.shape(rr(0, cy, r * 2.3, 3.6, 1.6), { color: light(m, 1.05), shadow: 1.2 });
  } else if (kind === 'lantern') {
    K.shape(rr(0, cy, r * 1.7, r * 1.9, 3), { color: m, shadow: 2.5, mask: wr.mask, decor: `<path d="${rr(0, cy + 1, r * 1.1, r * 1.3, 2)}" fill="#FFD56A"/>` + `<path d="${flame(0, cy + 4, r * 0.8)}" fill="#FF8A2E"/>` + stroke(`M 0 ${f(cy - r * 0.65)} L 0 ${f(cy + r * 0.95)} M ${f(-r * 0.55)} ${f(cy + 1)} L ${f(r * 0.55)} ${f(cy + 1)}`, shade(m, 0.6), 1.6, 0.9) });
    K.shape(poly([[-r * 0.5, cy - r * 0.95], [r * 0.5, cy - r * 0.95], [0, cy - r * 1.5]]), { color: m, shadow: 1.2 });
  } else {
    K.shape(blob([[-r * 0.95, cy - r * 0.2], [-r * 0.6, cy - r * 0.95], [r * 0.6, cy - r * 0.95], [r * 0.95, cy - r * 0.2], [r * 0.85, cy + r * 0.55], [r * 0.5, cy + r * 0.95], [r * 0.45, cy + r * 1.3], [-r * 0.45, cy + r * 1.3], [-r * 0.5, cy + r * 0.95], [-r * 0.85, cy + r * 0.55]], 0.85), { color: '#EDE4CC', shadow: 2.4, mask: wr.mask, decor: `<path d="${ell(-r * 0.38, cy + r * 0.6, r * 0.26, r * 0.22)}" fill="#2E2A2A"/><path d="${ell(r * 0.38, cy + r * 0.6, r * 0.26, r * 0.22)}" fill="#2E2A2A"/>` });
  }
  headCracks(K, s, 0, cy, r);
  // the smoke: soft puffs trailing back from it (incense is the censer's own effect; a school colours and shapes it)
  const puffs = kind === 'skull' ? [[-r * 0.4, cy + r * 1.1, 3.2], [-r * 0.7, cy + r * 1.7, 4.2], [r * 0.4, cy + r * 1.1, 3.2], [r * 0.75, cy + r * 1.7, 4]] : [[r * 0.7, cy - r * 1.1, 4], [r * 1.25, cy - r * 1.6, 5.2], [r * 1.1, cy - r * 2.5, 4.4]];
  K.shape(circles(puffs), { color: smokeCol, shadow: 0, side: false });
  if (s.grade >= 4) halo(K, s, 0, cy, r);
  return [0, cy, r];
}

FORMS.symbol = {
  sun: { name: 'Sun disc', material: 'gold', note: 'a sun disc with rays on a short handle', head(K, X) { return symbolHead(K, X, 'sun'); } },
  moon: { name: 'Crescent', material: 'silver', note: 'a crescent moon held up', head(K, X) { return symbolHead(K, X, 'moon'); } },
  star: { name: 'Star of eight', material: 'gold', note: 'an eight-pointed star', head(K, X) { return symbolHead(K, X, 'star'); } },
  wheel: { name: 'Wheel', material: 'bronze', note: 'a spoked wheel in a ring', head(K, X) { return symbolHead(K, X, 'wheel'); } },
  hand: { name: 'Open hand', material: 'silver', note: 'an open hand with an eye in the palm', head(K, X) { return symbolHead(K, X, 'hand'); } },
};
function symbolHead(K, X, kind) {
  const { s, y, w, g } = X, m = MATERIALS[s.material].kind === 'metal' ? MATERIALS[s.material].c : '#F2B53A', r = 11 * g, cy = y + r + 1;
  halo(K, s, 0, cy, r); collar(K, s, y, w, r);
  const wr = headWear(K, s, 0, cy, r), o = { color: m, shadow: 2.3, mask: wr.mask };
  if (kind === 'sun') { K.shape(star(0, cy, 12, r * 1.3, r * 0.82), o); K.shape(circ(0, cy, r * 0.62), { color: light(m, 1.06), shadow: 1, mask: wr.mask, decor: s.school !== 'none' ? `<path d="${circ(0, cy, r * 0.32)}" fill="${sc(s).c}"/>` : '' }); }
  if (kind === 'moon') K.shape(`M ${f(-r * 1.1)} ${f(cy + r * 0.3)} A ${f(r * 1.1)} ${f(r * 1.1)} 0 0 1 ${f(r * 1.1)} ${f(cy + r * 0.3)} A ${f(r * 1.1)} ${f(r * 0.55)} 0 0 0 ${f(-r * 1.1)} ${f(cy + r * 0.3)} Z`, { ...o, decor: `<circle cx="0" cy="${f(cy - r * 0.45)}" r="${f(r * 0.2)}" fill="${focusCol(s, '#BFE3FF')}"/>` });
  if (kind === 'star') K.shape(star(0, cy, 8, r * 1.25, r * 0.52), { ...o, decor: `<path d="${circ(0, cy, r * 0.28)}" fill="${focusCol(s, light(m, 1.2))}"/>` });
  if (kind === 'wheel') { K.shape(`${circ(0, cy, r)} ${circ(0, cy, r * 0.78).replace(/A ([\d.]+) ([\d.]+) 0 1 1/g, 'A $1 $2 0 1 0')}`, { ...o, rule: 'evenodd' }); K.shape([0, 45, 90, 135].map((a) => band([[Math.cos(a * R) * r * 0.8, cy + Math.sin(a * R) * r * 0.8], [-Math.cos(a * R) * r * 0.8, cy - Math.sin(a * R) * r * 0.8]], 1.3)).join(' '), { color: m, shadow: 1.2, mask: wr.mask }); K.shape(circ(0, cy, r * 0.26), { color: focusCol(s, light(m, 1.1)), shadow: 1 }); }
  if (kind === 'hand') { K.shape(blob([[-r * 0.6, cy + r * 0.2], [-r * 0.85, cy + r * 0.85], [-r * 0.45, cy + r * 1.35], [-r * 0.15, cy + r * 1.5], [r * 0.15, cy + r * 1.5], [r * 0.45, cy + r * 1.35], [r * 0.85, cy + r * 0.85], [r * 0.6, cy + r * 0.2], [r * 0.7, cy - r * 0.5], [r * 0.3, cy - r * 0.9], [-r * 0.3, cy - r * 0.9], [-r * 0.7, cy - r * 0.5]], 0.6), { ...o, decor: `<path d="${ell(0, cy + r * 0.1, r * 0.42, r * 0.26)}" fill="#F4F0E0"/><circle cx="0" cy="${f(cy + r * 0.1)}" r="${f(r * 0.17)}" fill="${focusCol(s, '#3F7FE0')}"/>` + [-0.45, -0.15, 0.15, 0.45].map((x) => stroke(line([[r * x, cy + r * 0.6], [r * x * 1.1, cy + r * 1.4]]), shade(m, 0.65), 1, 0.7)).join('') }); }
  headCracks(K, s, 0, cy, r);
  claws(K, s, 0, cy, r * 0.62, y + 1);
  return [0, cy, r];
}

FORMS.flask = {
  round: { name: 'Round flask', mat: false, note: 'a round-bellied flask held by the neck', head(K, X) { return flaskBody(K, X, 'round'); } },
  vial: { name: 'Long vial', mat: false, note: "the Alchemist's: a long thin glass tube", head(K, X) { return flaskBody(K, X, 'vial'); } },
  cone: { name: 'Cone flask', mat: false, note: 'a flat-bottomed cone flask, wide at the base', head(K, X) { return flaskBody(K, X, 'cone'); } },
  bottle: { name: 'Corked bottle', mat: false, note: 'a squat potion bottle with a big cork and a label', head(K, X) { return flaskBody(K, X, 'bottle'); } },
  skullflask: { name: 'Skull bottle', mat: false, note: 'a bottle blown in the shape of a skull', head(K, X) { return flaskBody(K, X, 'skull'); } },
};
function flaskBody(K, X, kind) {
  const { s, g } = X, liq = focusCol(s, '#8FE05A'), glass = '#E6F4F4';
  const neck = (y0, y1, w) => K.shape(rr(0, (y0 + y1) / 2, w, y1 - y0, 1.6), { color: glass, kind: 'pole', shadow: 1.2 });
  const cork = (y, w) => K.shape(rr(0, y, w + 1.6, 6, 1.8), { color: '#B08050', kind: 'pole', shadow: 1.2 });
  const liquid = (d, cy, r) => `<path d="${d}" fill="${liq}" opacity="0.92"/><circle cx="${f(-r * 0.25)}" cy="${f(cy + r * 0.35)}" r="${f(Math.max(1.2, r * 0.12))}" fill="#FFFFFF" opacity="0.7"/><path d="${ell(-r * 0.4, cy - r * 0.45, r * 0.28, r * 0.15)}" fill="#FFFFFF" opacity="0.85"/>`;
  let cy, r;
  if (kind === 'vial') {
    cork(-6, 6); const L = 34 * g; cy = L * 0.6; r = 6;
    K.shape(rr(0, L / 2, 8.5, L, 4.2), { color: glass, kind: 'glass', shadow: 2.2, decor: liquid(rr(0, L * 0.68, 8.5, L * 0.64, 4.2), cy, 6) });
  } else if (kind === 'cone') {
    neck(-6, 8, 6.5); cork(-7, 6.5); cy = 20 * g; r = 12 * g;
    K.shape(`M -3.2 4 L 3.2 4 L ${f(r)} ${f(cy + r * 0.55)} Q ${f(r)} ${f(cy + r * 0.8)} ${f(r * 0.7)} ${f(cy + r * 0.8)} L ${f(-r * 0.7)} ${f(cy + r * 0.8)} Q ${f(-r)} ${f(cy + r * 0.8)} ${f(-r)} ${f(cy + r * 0.55)} Z`, { color: glass, kind: 'glass', shadow: 2.4, decor: liquid(`M ${f(-r * 0.62)} ${f(cy)} L ${f(r * 0.62)} ${f(cy)} L ${f(r)} ${f(cy + r)} L ${f(-r)} ${f(cy + r)} Z`, cy, r) });
  } else if (kind === 'bottle') {
    K.shape(rr(0, -1, 9, 9, 2.6), { color: '#B08050', kind: 'pole', shadow: 1.2 }); neck(3, 9, 7); cy = 18 * g; r = 11 * g;
    K.shape(rr(0, cy, r * 2, r * 1.8, r * 0.55), { color: glass, kind: 'glass', shadow: 2.4, decor: liquid(rr(0, cy + r * 0.25, r * 2, r * 1.3, r * 0.5), cy, r) + `<path d="${rr(0, cy + r * 0.15, r * 1.3, r * 0.7, 1.2)}" fill="#F2EAD6"/><path d="${star(0, cy + r * 0.15, 5, r * 0.26, r * 0.11)}" fill="#8A3A34"/>` });
  } else if (kind === 'skull') {
    neck(-4, 8, 6); cork(-5, 6); cy = 20 * g; r = 11 * g;
    K.shape(blob([[-r * 0.95, cy - r * 0.2], [-r * 0.6, cy - r * 0.95], [r * 0.6, cy - r * 0.95], [r * 0.95, cy - r * 0.2], [r * 0.85, cy + r * 0.55], [r * 0.5, cy + r * 0.95], [r * 0.45, cy + r * 1.3], [-r * 0.45, cy + r * 1.3], [-r * 0.5, cy + r * 0.95], [-r * 0.85, cy + r * 0.55]], 0.85), { color: glass, kind: 'glass', shadow: 2.4, decor: liquid(`M ${f(-r)} ${f(cy)} L ${f(r)} ${f(cy)} L ${f(r)} ${f(cy + r * 1.4)} L ${f(-r)} ${f(cy + r * 1.4)} Z`, cy, r) + `<path d="${ell(-r * 0.38, cy + r * 0.6, r * 0.26, r * 0.22)}" fill="#2E2A2A" opacity="0.75"/><path d="${ell(r * 0.38, cy + r * 0.6, r * 0.26, r * 0.22)}" fill="#2E2A2A" opacity="0.75"/>` });
  } else {
    neck(-4, 9, 6); cork(-5, 6); cy = 19 * g; r = 11.5 * g;
    K.shape(circ(0, cy, r), { color: glass, kind: 'glass', shadow: 2.4, decor: liquid(`M ${f(-r)} ${f(cy - r * 0.1)} Q 0 ${f(cy + r * 0.2)} ${f(r)} ${f(cy - r * 0.1)} L ${f(r)} ${f(cy + r)} L ${f(-r)} ${f(cy + r)} Z`, cy, r) });
  }
  if (s.condition === 'cracked' || s.condition === 'shattered') { headCracks(K, { ...s, condition: 'cracked' }, 0, cy, r); K.shape(drop(r * 0.7, cy + r * 1.2, 2.6, 6, 0, -1), { color: liq, kind: 'glass', shadow: 1 }); }
  if (s.grade >= 2) K.shape(band([[-r * 0.2, -1], [-r * 0.6, 6], [-r * 0.5, 12]], 1), { color: '#C4473D', shadow: 0.8, side: false });
  if (s.grade >= 3) K.shape(rr(0, 2.5, 10, 3, 1.2), { color: metalOf(s), shadow: 1 });
  if (s.grade >= 4) halo(K, s, 0, cy, r);
  return [0, cy, r];
}

// ---------------------------------------------------------------- decoration on the shaft (y0..y1 = the shaft's span, yh = where
// the head starts, w = shaft width). Hanging things fall off the outer side.
function decorate(K, s, y0, y1, yh, w, d) {
  const M = metalOf({ ...s, grade: Math.max(2, s.grade) });
  const hangY = yh - 6;
  switch (d) {
    case 'wrap': wrapGrip(K, -12, 12, w, s.school === 'none' ? LEATHER : shade(sc(s).c, 0.6)); break;
    case 'bands': for (const t of [0.25, 0.5, 0.75]) ring(K, y0 + (y1 - y0) * t, w, M, 3); break;
    case 'runes': { const n = Math.max(3, Math.round((y1 - y0) / 18)); K.raw(Array.from({ length: n }, (_, i) => { const yy = y0 + 8 + i * ((y1 - y0 - 16) / n); return stroke(`M ${f(-w * 0.2)} ${f(yy)} l ${f(w * 0.35)} 2.4 l ${f(-w * 0.35)} 2.4 m ${f(w * 0.2)} -4.8 l 0 4.8`, s.school === 'none' ? '#6AE0F0' : sc(s).c, 1.1, 0.95); }).join('')); break; }
    case 'studs': for (const t of [0.3, 0.55]) K.shape(circ(0, y0 + (y1 - y0) * t, w * 0.42 + 0.6), { color: s.school === 'none' ? '#C63B45' : sc(s).c, kind: 'glass', shadow: 1 }); break;
    case 'gilt': K.raw(stroke(line(Array.from({ length: 12 }, (_, i) => [Math.sin(i * 1.2) * w * 0.3, yh - 30 + i * 2.6])), '#F2C94A', 1.3, 0.95)); break;
    case 'ribbons': for (const [sg, L, col] of [[1, 30, s.school === 'none' ? '#C4473D' : sc(s).c], [1, 22, '#F2EAD6']]) { const pts = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [w * 0.5 + sg * (2 + t * L * 0.55), hangY - t * L * 0.8 + Math.sin(t * 6 + L) * 2.2]; }); K.shape(ribbon(pts, (t) => 2.2 - t * 0.6), { color: col, shadow: 1.2 }); } ring(K, hangY, w, s.grade === 0 ? TWINE : M, 3); break;
    case 'feathers': for (const [a, L, col] of [[-55, 17, '#F2EEE4'], [-80, 15, '#B98A5A']]) { const x0 = w * 0.5, y0f = hangY, x1 = x0 + Math.cos(a * R) * -L * 0.25 + L * 0.55, y1f = y0f + Math.sin(a * R) * L; K.shape(blob([[x0, y0f], [x1 - 3, (y0f + y1f) / 2], [x1, y1f], [x1 + 3, (y0f + y1f) / 2 + 2]], 0.9), { color: col, shadow: 1.4, decor: stroke(line([[x0, y0f], [x1, y1f]]), shade(col, 0.6), 0.8, 0.8) }); } ring(K, hangY, w, TWINE, 3); break;
    case 'beads': { const pts = qcurve([w * 0.5, hangY], [w * 0.5 + 9, hangY - 6], [w * 0.5 + 6, hangY - 20], 7); K.shape(circles(pts.slice(1).map(([x, y], i) => [x, y, i === pts.length - 2 ? 3.4 : 2.3])), { color: s.school === 'none' ? '#3FA7A0' : sc(s).c, kind: 'glass', shadow: 1.2 }); ring(K, hangY, w, TWINE, 3); break; }
    case 'charms': for (const [dx, L] of [[1, 12], [-1, 9]]) { const x0 = dx * w * 0.5, x1 = x0 + dx * 4; K.shape(band([[x0, hangY], [x1, hangY - L]], 0.6), { color: '#5A4A3A', shadow: 0, side: false }); K.shape(blob([[x1 - 2.6, hangY - L], [x1 + 2.6, hangY - L], [x1 + 1.8, hangY - L - 3.2], [x1 + 2.8, hangY - L - 5.8], [x1, hangY - L - 5], [x1 - 2.8, hangY - L - 5.8], [x1 - 1.8, hangY - L - 3.2]], 0.7), { color: '#ECE2C8', shadow: 1.2 }); } ring(K, hangY, w, TWINE, 3); break;
    case 'bells': for (const [dx, L] of [[1, 9], [-1, 6]]) { const x = dx * (w * 0.5 + 4), y = hangY - L; K.shape(band([[dx * w * 0.5, hangY], [x, y]], 0.6), { color: '#5A4A3A', shadow: 0, side: false }); K.shape(blob([[x - 3.2, y + 1], [x + 3.2, y + 1], [x + 3.6, y - 4], [x, y - 5.6], [x - 3.6, y - 4]], 0.8), { color: '#F2B53A', shadow: 1.3 }); } ring(K, hangY, w, M, 3); break;
    default: break;
  }
}

// condition on the shaft: worn nicks and a frayed strand, a split with splinters, a splint and rope
function shaftWear(K, s, y0, y1, w) {
  if (s.condition === 'worn') {
    K.raw([0.3, 0.55, 0.8].map((t, i) => { const y = y0 + (y1 - y0) * t, sg = i % 2 ? 1 : -1; return `<path d="${poly([[sg * w * 0.55, y - 3], [sg * w * 0.05, y], [sg * w * 0.55, y + 3]])}" fill="${INK}" opacity="0.6"/>`; }).join(''));
    const yw = y1 - 10; // a scrap of old wrap come loose below the head, hanging off
    K.shape(rr(0, yw, w + 2.4, 6, 1.6), { color: shade(LEATHER, 1.15), kind: 'pole', shadow: 1.2 });
    K.shape(ribbon([[w * 0.5, yw], [w * 0.5 + 6, yw - 4], [w * 0.5 + 9, yw - 12], [w * 0.5 + 6, yw - 19]], (t) => 1.8 - t * 0.9), { color: shade(LEATHER, 1.15), shadow: 1.2 });
  }
  if (s.condition === 'splintered') { // a split near the hand, splinters sticking off it
    const y = y0 + 6;
    for (const [sg, a, L] of [[1, -60, 9], [-1, -110, 8], [1, -20, 6]]) K.shape(poly([[sg * w * 0.3, y + 2], [sg * w * 0.3 + Math.cos(a * R) * L, y + Math.sin(a * R) * L], [sg * w * 0.5, y + 4]]), { color: light(MATERIALS[s.material].c, 1.15), shadow: 1.2 });
    K.raw(stroke(line([[0, y + 2], [w * 0.15, y + 14], [-w * 0.1, y + 24]]), INK, 1.3, 0.7));
  }
  if (s.condition === 'mended') { // a break bound with two splints and rope
    const y = (y0 + y1) / 2;
    for (const sg of [-1, 1]) K.shape(rr(sg * (w * 0.5 + 1.2), y, 2.6, 26, 1.2), { color: '#C8A878', kind: 'pole', shadow: 1.2 });
    for (const yy of [y - 8, y + 8]) lashing(K, yy, w + 4, 5);
    K.raw(stroke(line([[-w * 0.4, y - 2], [w * 0.1, y + 1], [w * 0.4, y - 1]]), INK, 1.2, 0.7));
  }
}

// ---------------------------------------------------------------- one item, drawn into a Kit
function drawItem(K, spec) {
  const s = normalCaster(spec), fam = FAMILIES[s.family], F = FORMS[s.family][s.form];
  const g = GS[s.grade];
  let back = fam.back, front = fam.front;
  if (s.family === 'staff' && s.grade === 0) back *= 0.86;
  if (s.condition === 'splintered' && back > 20) back *= 0.55;
  const w = fam.w, wt = s.family === 'wand' ? w * 0.72 : w;
  const X = { s, fam, y: front, w: wt, g };
  const hs = fam.w && !F.shaftless ? HEADSCALE[s.family] || 1 : 1, hT = hs !== 1 ? `translate(0 ${f(front)}) scale(${hs}) translate(0 ${f(-front)})` : '';
  let head;
  if (fam.w && !F.shaftless) {
    const y0 = -back, y1 = front;
    if (F.shaftKind === 'spine') { // stacked vertebrae (the Necromancer's)
      const n = Math.round((y1 - y0) / 13);
      K.shape(rr(0, (y0 + y1) / 2, 5.5, y1 - y0, 2.5), { color: '#6E6252', kind: 'pole', shadow: 0 });
      K.shape(Array.from({ length: n }, (_, i) => ell(0, y0 + 6 + i * ((y1 - y0 - 6) / n), 7, 5)).join(' '), { color: '#E6DCC2', shadow: 1.5 });
    } else shaft(K, s, y0, y1, w, wt, { bend: F.bend });
    if (s.condition === 'splintered' && back > 20) { // the snapped back end: jagged
      const yb = -back, sp = [[-w / 2, yb + 3], [-w * 0.3, yb - 4], [-w * 0.05, yb + 1], [w * 0.15, yb - 6], [w * 0.35, yb], [w / 2, yb + 3], [w / 2, yb + 6], [-w / 2, yb + 6]];
      K.shape(poly(sp), { color: light(MATERIALS[s.material].c, 1.2), shadow: 0 });
    } else butt(K, s, -back, w);
    if (F.capped) { const m = s.grade === 0 ? TWINE : metalOf(s); K.shape(rr(0, -back + 4, w + 2, 10, 3), { color: m, kind: 'pole', shadow: 1.2 }); }
    shaftBands(K, s, [front - 26, -back * 0.5], w);
    shaftWear(K, s, -back, front, w);
    for (const d of s.decor) if (d === 'wrap' || d === 'bands' || d === 'runes' || d === 'studs' || d === 'gilt') decorate(K, s, -back, front, front, wt, d);
    if (s.grade === 0 && !['crook', 'branch', 'drift', 'curl', 'antler', 'spirit', 'quarter'].includes(s.form)) {} // (crude lashing is in the collar)
    K.T = hT; head = F.head(K, X); K.T = '';
    for (const d of s.decor) if (!(d === 'wrap' || d === 'bands' || d === 'runes' || d === 'studs' || d === 'gilt')) decorate(K, s, -back, front, front, wt, d);
  } else head = F.head(K, X);
  K.T = hT;
  // the school's effect on the head (the fire bowl and the light cradle already burn and shine: their touch is the same)
  if (s.school !== 'none') {
    if (K.layer === 'under' && ['orb'].includes(s.family)) K.to('over');
    // the effect is drawn bigger than the head's own scale (TS), so it reads at game size and is never just the head's colour
    const TS = 1.7, [hx0, hy0] = head;
    K.T = (hT ? hT + ' ' : '') + `translate(${f(hx0)} ${f(hy0)}) scale(${TS}) translate(${f(-hx0)} ${f(-hy0)})`;
    touch(K, s, hx0, hy0, head[2] / 1.3, fam.w && !F.shaftless ? { vineFrom: hy0 - (hy0 - front + 4) / TS, vineLen: Math.min(34, back + front - 10) / TS, w: w / TS } : {});
    K.T = hT;
  } else if (s.form === 'bowl') { // the Pyromancer's bowl burns without a school too
    K.shape(flame(head[0], head[1] - 6, head[2] * 1.35), { color: '#FF7A2A', shadow: 0, decor: `<path d="${flame(head[0], head[1] - 2, head[2] * 0.8)}" fill="#FFD255"/>` });
  }
  K.to('under'); K.T = '';
  return { s, head: [head[0] * hs, front + (head[1] - front) * hs, head[2] * hs] };
}

// ---------------------------------------------------------------- where an item is held, by body type (js/folk.js bodyOf: the
// fists' centres; T for the builds drawn smaller). Main hand: the right fist; off hand: the left.
const HANDS = {
  average: { l: [49, 148], r: [151, 143], pl: [46, 108], pr: [154, 108], hand: [24, 21] },
  skinny: { l: [51, 141], r: [149, 137], pl: [48, 104], pr: [152, 104], hand: [20, 18] },
  fat: { l: [26, 148], r: [174, 146], pl: [34, 112], pr: [166, 112], hand: [26, 23] },
  brute: { l: [27, 161], r: [173, 157], pl: [34, 110], pr: [166, 110], hand: [31, 27] },
  feminine: { l: [41, 138], r: [159, 135], pl: [46, 106], pr: [154, 106], hand: [21, 19] },
  old: { l: [58, 140], r: [142, 136], pl: [48, 98], pr: [152, 98], hand: [22, 20], scale: 0.96 },
  young: { l: [56, 144], r: [144, 141], pl: [52, 108], pr: [148, 108], hand: [20, 18], scale: 0.86 },
};

// The item alone, as its own 220-box file (no outline: the boards and the game add it), laid at the angle it is held, fitted to
// the box. o.scale: how big (default: fitted).
export function casterSvg(spec, o = {}) {
  const s = normalCaster(spec), fam = FAMILIES[s.family];
  const K = new Kit('cx', fam.a);
  const { head } = drawItem(K, s);
  // fit: from the back end to past the head
  const y0 = fam.w ? -fam.back * (s.condition === 'splintered' && fam.back > 20 ? 0.55 : 1) - 8 : -12, y1 = head[1] + head[2] * 2.2;
  const len = y1 - y0, sc2 = o.scale || Math.min(2.4, 176 / len), a = fam.a;
  const cy = (y0 + y1) / 2;
  const T = `translate(100 100) rotate(${a}) scale(${f(sc2)}) translate(${f(-head[0] * 0.3)} ${f(-cy)})`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- CASTING GEAR (round 24, lane a24-casters; made by js/gear-casters.js, do not edit by hand): ${describeCaster(s)}. Laid at the angle it is held; no outline in the file. -->\n<defs>\n${K.defs.join('\n')}\n</defs>\n<g id="sprite">\n<g id="item" transform="${T}">\n${K.L.under.join('\n')}\n${K.L.over.join('\n')}\n</g>\n</g>\n</svg>\n`;
}

// A plain person (js/folk.js) holding the item: the item in a weapon part (arm-r-weapon / arm-l-weapon, before #body, so the
// shaft runs under the shoulder and only the fist shows over it, as today's casters), the fist redrawn turned to the handle
// in its arm part, and anything that sits on the hand (an orb in the palm) after the fist in the same arm part.
export function dressFolk(folkSpec, spec, o = {}) {
  const fs = normalFolk(folkSpec), s = normalCaster(spec), fam = FAMILIES[s.family], Hd = HANDS[fs.body] || HANDS.average;
  const side = s.hand, [gx, gy] = side === 'r' ? Hd.r : Hd.l, pivot = side === 'r' ? Hd.pr : Hd.pl;
  const a = side === 'r' ? fam.a : -fam.a;
  const K = new Kit('cx' + side, a);
  drawItem(K, s);
  // the fist, its knuckle row along the handle (a staff or wand), or flat (a book's edge, an orb's cradle)
  K.to('hand');
  K.L.hand = [];
  const [hw, hh] = Hd.hand, long = fam.w > 0;
  const k = HOLD[s.family] || 1; // the item is drawn k times bigger in the hand: the fist is drawn 1/k in the same frame so it keeps its size
  const gy0 = GRIP[s.family] || 0;
  K.shape(rr(0, gy0, (long ? hh : hw) / k, (long ? hw + 1 : hh) / k, 8 / k), { fill: 'url(#gHand)', side: false, shadow: 3 / k });
  const gT = `translate(${f(gx)} ${f(gy)}) rotate(${f(a)})`;
  const BT = Hd.scale ? `translate(100 104) scale(${Hd.scale}) translate(-100 -104)` : '';
  let svg = folkSvg(fs);
  // take the person's own fist on that side out, put the weapon part before #body and the new fist (and what sits on it) in
  const armId = side === 'r' ? 'arm-r' : 'arm-l';
  const wrap = (inner) => { const t = `${gT}${k !== 1 ? ` scale(${k})` : ''}${gy0 ? ` translate(0 ${-gy0})` : ''}`; return BT ? `<g transform="${BT}"><g transform="${t}">${inner}</g></g>` : `<g transform="${t}">${inner}</g>`; };
  const st = svg.indexOf(`<g id="${armId}"`), nx = svg.indexOf('\n<g id="', st + 1), en = nx >= 0 ? nx : svg.lastIndexOf('\n</g>\n</svg>');
  svg = svg.slice(0, st) + `<g id="${armId}" data-pivot="${f(pivot[0])} ${f(pivot[1])}"><!-- the fist turned to the handle; what sits on the hand -->\n${wrap(K.L.hand.join('\n') + K.L.over.join('\n'))}\n</g>` + svg.slice(en);
  const part = `<g id="${armId}-weapon" data-pivot="${f(pivot[0])} ${f(pivot[1])}"><!-- ${describeCaster(s)} (round 24, lane a24-casters: js/gear-casters.js) -->\n${wrap(K.L.under.join('\n'))}\n</g>\n`;
  // the weapon part goes in front of the first part (the hair tail in #back stays behind it)
  svg = svg.replace(/<g id="body"/, part + '<g id="body"');
  svg = svg.replace('<defs>\n', `<defs>\n${K.defs.join('\n')}\n`);
  return svg;
}

// ---------------------------------------------------------------- the pool: every form with its own look, and the axes
export const POOL = Object.entries(FORMS).flatMap(([family, forms]) => Object.entries(forms).map(([form, F]) => ({ id: `${family}-${form}`, family, form, name: F.name, note: F.note, spec: normalCaster({ family, form }) })));
