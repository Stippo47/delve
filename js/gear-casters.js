// Casting gear (round 24, lane a24-casters; redone in round 25, lane r25-casters). What a caster holds: the designer's own
// base weapon, the "amber wand (simple weak sparks)", and its material levels; wands, rods, sceptres, staffs, orbs, tomes,
// fetishes, censers, holy symbols and flasks. Nothing here is wired into the game (no unit creator yet).
//
// Built in code, never a finished picture: casterSvg(spec) gives the item alone, dressFolk(folkSpec, spec) a plain person
// (js/folk.js) holding it, laid out like a hero's file. A spec is { family, form, material, grade, condition, decor,
// school, hand }, any mix (see normalCaster).
//
// Round 25 (lane r25-casters), the designer on round 24: "go back through everything and do it right". What changed,
// for every form (docs/r25-casters.md has each comment and its answer):
//  - No effects in the sprite. The school touches, the amber wand's sparks, a censer's smoke, the fire bowl's flame and
//    the lantern's candle are animated effects drawn over the sprite by js/fx-touch.js ("Any sparkle like that should be
//    a particle effect ontop of sprite"). The sprite only tells where: fxAnchor(spec, build) gives { line, point, r,
//    idle } in the figure's 220 box. A school still colours the focus (a gem, a book's cover), never more.
//  - No line highlights, no white streaks, no specular dots, except one small soft highlight on glass (the Warlock's orb
//    has one). Metal, wood, bone, stone are matte: the heroes' top-left-lit fill and a darker right side, nothing else.
//  - Pieces that hold a focus are ONE moulded form: a grade's cup, prongs and wings are a single shape drawn over the
//    focus, so the focus sits IN its setting ("the metal arms are all seperate looks bad", "That collar should be over
//    the crystal", the orb "indented a bit like a gibbous"). Things that grow off a shaft (knots, thorns, a twig's shoot,
//    a fork's prongs) are part of the shaft's own shape.
//  - Centred things are centred: a bent shaft comes back to its axis where the head sits ("Off center").
//  - Crystals are one clean faceted form (a flat lit face, a flat shadowed face, like the Frost Mage's gem), never piles
//    of shards.
//  - Held where the heroes hold things: the fist closes on a handle, an edge or a neck, the item runs forward from it,
//    and off-hand things are drawn bigger ("Too small. Many of the held items aren't being held in the right spot").
//  - Fewer, bigger shapes ("Too small. Too much detail").
//
// Drawing follows today's casters (art/heroes/pyromancer.svg, frost, storm, necromancer, warlock, cleric, druid, shaman,
// waterMage, seer, alchemist): the item lies in the fist, a staff's shaft runs back behind the shoulder (a weapon part drawn
// before #body, so only the fist shows over it), the head forward past the fist. The rendering is the heroes' (folk.js's
// port of tools/art-heroart/A2/lib.py): soft top-left-lit fills, a darker right side, a contact shadow cast down onto what
// was drawn before, no outline in the file (js/parts.js adds it).
import { folkSvg, shade, light, normal as normalFolk } from './folk.js';

// ---------------------------------------------------------------- colour and geometry (as folk.js)
const hx = (c) => { c = c.replace('#', ''); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255); };
const to = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0')).join('').toUpperCase();
const mixc = (a, b, t) => { const p = hx(a), q = hx(b); return to(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
const f = (v) => String(Math.round(v * 10) / 10);
const R = Math.PI / 180;
const circ = (cx, cy, r) => `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)} Z`;
const ell = (cx, cy, rx, ry) => `M ${f(cx - rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)} Z`;
const hole = (d) => d.replace(/A ([\d.]+) ([\d.]+) 0 1 1/g, 'A $1 $2 0 1 0'); // the same circle or ellipse, run the other way (a hole)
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
const starPts = (cx, cy, n, r1, r2, a = 0) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r2 : r1, t = (a + i * 180 / n - 90) * R; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
const softStar = (cx, cy, n, r1, r2, a = 0) => blob(starPts(cx, cy, n, r1, r2, a), 0.35); // the points a little rounded
// a leaf or drop with its point towards (dx, dy) (unit), round end radius r at (cx, cy), length len
function drop(cx, cy, r, len, dx = 0, dy = -1) {
  const tip = [cx + dx * len, cy + dy * len], nx = -dy, ny = dx;
  return blob([tip, [cx + nx * r * 0.9 + dx * r * 0.2, cy + ny * r * 0.9 + dy * r * 0.2], [cx + nx * r * 0.7 - dx * r * 0.75, cy + ny * r * 0.7 - dy * r * 0.75], [cx - dx * r, cy - dy * r], [cx - nx * r * 0.7 - dx * r * 0.75, cy - ny * r * 0.7 - dy * r * 0.75], [cx - nx * r * 0.9 + dx * r * 0.2, cy - ny * r * 0.9 + dy * r * 0.2]], 0.9);
}
const paintLine = (pts, col, w, op = 1) => `<path d="M ${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ')}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
const paint = (d, col, op = 1) => `<path d="${d}" fill="${col}" opacity="${op}"/>`;
const INK = '#2B2230';
// a skull seen from above: the crown of the cranium at the back (-y), the brow and eye holes towards the front (+y)
const skullPath = (cx, cy, r) => blob([[cx - r * 0.95, cy - r * 0.2], [cx - r * 0.62, cy - r * 0.92], [cx + r * 0.62, cy - r * 0.92], [cx + r * 0.95, cy - r * 0.2], [cx + r * 0.86, cy + r * 0.55], [cx + r * 0.52, cy + r * 0.92], [cx + r * 0.42, cy + r * 1.3], [cx - r * 0.42, cy + r * 1.3], [cx - r * 0.52, cy + r * 0.92], [cx - r * 0.86, cy + r * 0.55]], 0.85);
const skullFace = (cx, cy, r, eye = '#2E2A2A', op = 1) => paint(ell(cx - r * 0.38, cy + r * 0.58, r * 0.27, r * 0.23), eye, op) + paint(ell(cx + r * 0.38, cy + r * 0.58, r * 0.27, r * 0.23), eye, op) + paint(poly([[cx - r * 0.08, cy + r * 0.95], [cx + r * 0.08, cy + r * 0.95], [cx, cy + r * 1.1]]), eye, op * 0.8);

// ---------------------------------------------------------------- the builder: a small cousin of folk.js's Sprite, drawing in
// the item's own frame (origin = where the fist grips, +y = forward along the item towards its head), inside a group turned to
// where it is held. Layers: 'under' (the item: drawn before the fist, in the weapon part), 'over' (what sits on the hand: an
// orb in the palm, an open book), 'hand' (the fist).
class Kit {
  constructor(prefix, a) { this.p = prefix; this.a = a; this.T = ''; this.defs = []; this.L = { under: [], over: [], hand: [] }; this.layer = 'under'; this.n = 0; this.cache = new Map(); this.shapes = []; }
  to(layer) { this.layer = layer; return this; }
  id(k) { return this.p + k + (++this.n); }
  grad(c, kind) {
    const key = c + kind; if (this.cache.has(key)) return this.cache.get(key);
    const i = this.p + 'g' + (this.cache.size + 1);
    if (kind === 'fill') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.1)}"/><stop offset="1" stop-color="${shade(c, 0.86)}"/></linearGradient>`);
    else if (kind === 'side') { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" x1="0.45" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.38"/></linearGradient>`); }
    else if (kind === 'pole') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${light(c, 1.14)}"/><stop offset="0.55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, 0.76)}"/></linearGradient>`);
    else if (kind === 'glass') this.defs.push(`<radialGradient id="${i}" cx="0.36" cy="0.32" r="0.78"><stop offset="0" stop-color="${mixc(light(c, 1.2), '#FFFFFF', 0.3)}"/><stop offset="0.5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, 0.64, 1.1)}"/></radialGradient>`);
    else if (kind === 'resin') this.defs.push(`<radialGradient id="${i}" cx="0.4" cy="0.36" r="0.75"><stop offset="0" stop-color="${light(c, 1.16)}"/><stop offset="0.55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, 0.66, 1.1)}"/></radialGradient>`);
    this.cache.set(key, i); return i;
  }
  def(s) { this.defs.push(s); }
  raw(s) { this.L[this.layer].push(this.T ? `<g transform="${this.T}">${s}</g>` : s); }
  push(s) { this.L[this.layer].push(s); }
  // o: color | fill; kind (fill | pole | glass | resin); shadow (how far its contact shadow falls on what came before, in
  // screen units); side (the darker right side); decor (painted inside it, flat); mask; catch (later shadows fall on it); rule
  shape(d, o = {}) {
    const { color = null, fill = null, kind = 'fill', shadow = 3, sop = 0.3, side = true, decor = '', mask = null, rule = null, T = this.T } = o;
    const sid = this.id('s'), fr = rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : '', tr = T ? ` transform="${T}"` : '';
    this.defs.push(`<path id="${sid}" d="${d}"${fr}${tr}/>`);
    let s = '';
    if (shadow && this.shapes.length) {
      const cid = this.id('u'), sx = Math.sin(this.a * R) * shadow, sy = Math.cos(this.a * R) * shadow;
      this.defs.push(`<clipPath id="${cid}">${this.shapes.map((x) => `<use href="#${x}"/>`).join('')}</clipPath>`);
      s += `<g clip-path="url(#${cid})"><use href="#${sid}" transform="translate(${f(sx)} ${f(sy)})" fill="${INK}" opacity="${sop}"/></g>`;
    }
    s += `<use href="#${sid}" fill="${fill || `url(#${this.grad(color, kind)})`}"/>`;
    if (decor) { const cid = this.id('c'); this.defs.push(`<clipPath id="${cid}"><use href="#${sid}"/></clipPath>`); s += `<g clip-path="url(#${cid})">${T ? `<g transform="${T}">${decor}</g>` : decor}</g>`; }
    if (side && color && kind !== 'glass' && kind !== 'resin') s += `<use href="#${sid}" fill="url(#${this.grad(color, 'side')})"/>`;
    if (o.catch !== false) this.shapes.push(sid);
    this.push(mask ? `<g mask="url(#${mask})">${s}</g>` : s);
    return sid;
  }
  // a mask that bites a piece (pts) out of whatever is drawn through it
  bite(pts) { const id = this.id('m'); this.defs.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="400" height="400"><rect x="-200" y="-200" width="400" height="400" fill="#FFFFFF"/><path d="${poly(pts)}" fill="#000000"${this.T ? ` transform="${this.T}"` : ''}/></mask>`); return id; }
}

// ---------------------------------------------------------------- what there is to pick from
// Families: how it is held and how long it is (back: behind the fist; front: from the fist to where the head starts; w: shaft
// width; a: the angle it is held at, degrees (the main hand turns its item in towards the body's middle as today's casters
// do, the off hand a little out, as the Shaman and the Witch); hand: r or l by default).
export const FAMILIES = {
  wand: { name: 'Wand', back: 10, front: 40, w: 6, a: 12, hand: 'r', note: 'short, one hand, quick' },
  rod: { name: 'Rod', back: 30, front: 54, w: 7.5, a: 14, hand: 'r', note: 'longer and heavier than a wand, one hand' },
  sceptre: { name: 'Sceptre', back: 14, front: 36, w: 7, a: 14, hand: 'r', note: 'short and ornate, one hand' },
  staff: { name: 'Staff', back: 100, front: 32, w: 9, a: 19, hand: 'r', note: 'long, back past the shoulder, head forward' },
  orb: { name: 'Orb', back: 0, front: 0, w: 0, a: 6, hand: 'r', note: 'a ball sitting in the open hand' },
  tome: { name: 'Tome', back: 0, front: 0, w: 0, a: -4, hand: 'l', note: 'a book held by its top edge in the off hand' },
  fetish: { name: 'Fetish', back: 6, front: 18, w: 5.5, a: -6, hand: 'l', note: 'a small charm on a stick, off hand' },
  censer: { name: 'Censer', back: 0, front: 0, w: 0, a: 8, hand: 'r', note: 'a pot hung on a short chain from the fist' },
  symbol: { name: 'Holy symbol', back: 6, front: 16, w: 6, a: -6, hand: 'l', note: 'held up on a short handle in the off hand' },
  flask: { name: 'Flask', back: 0, front: 0, w: 0, a: -6, hand: 'l', note: 'a glass held by the neck, off hand' },
};
// how much bigger than its drawing an item is drawn in the hand (the heroes' held things are big: the Warlock's orb is 34
// across, the Frost Mage's flake 40)
export const HOLD = { wand: 1.5, rod: 1.3, sceptre: 1.35, staff: 1, orb: 1.25, tome: 1.3, fetish: 1.6, censer: 1.55, symbol: 1.6, flask: 1.4 };
// where along the item the fist closes (its frame's y)
export const GRIP = { wand: 26, rod: 36, sceptre: 20, staff: 12, orb: 0, tome: 0, fetish: 4, censer: 0, symbol: 6, flask: 0 };
// how much bigger the head is drawn than the shaft's own scale
export const HEADSCALE = { wand: 1.1, rod: 1.15, sceptre: 1.12, staff: 1.45, symbol: 1, fetish: 1.1 };
// Material: what the shaft (or the body of the item) is made of. Each kind also changes a shape (a twig bends and has knots,
// bone has knuckles, stone is in blocks, glass is faceted), not only a colour.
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
  silver: { name: 'Silver', c: '#C4CAD4', kind: 'metal' },
  gold: { name: 'Gold', c: '#EBB13C', kind: 'metal' },
  obsidian: { name: 'Obsidian', c: '#433A55', kind: 'glass' },
  crystal: { name: 'Crystal', c: '#BDE6F0', kind: 'glass' },
};
export const MATERIAL_LADDER = ['twig', 'wood', 'bone', 'stone', 'copper', 'iron', 'silver', 'gold', 'crystal'];
// Grade: the make. Each step changes the setting's shape, seen from above, never only a colour.
export const GRADES = [
  { id: 0, name: 'Crude', note: 'bent, the head lashed on with twine, smaller and rough' },
  { id: 1, name: 'Plain', note: 'straight, the head set straight on the end' },
  { id: 2, name: 'Good', note: 'a metal cup the head sits in, a butt cap' },
  { id: 3, name: 'Fine', note: 'the cup grows two prongs that clasp the head, a band on the shaft' },
  { id: 4, name: 'Legendary', note: 'the setting sweeps out in two wings, the head bigger, a pointed butt' },
];
export const CONDITIONS = {
  whole: { name: 'Whole' },
  worn: { name: 'Worn', note: 'nicks in the shaft, a chip off the head, a scrap of wrap come loose' },
  cracked: { name: 'Cracked', note: 'a crack painted across the head, a piece bitten out of it' },
  splintered: { name: 'Splintered', note: 'the back end snapped off short and jagged' },
  mended: { name: 'Mended', note: 'a break bound up with one wide strip of cloth' },
  shattered: { name: 'Shattered', note: 'half the head broken away, a jagged face left' },
};
export const DECORS = {
  wrap: { name: 'Cloth wrap' }, bands: { name: 'Metal bands' }, runes: { name: 'Carved runes' }, studs: { name: 'Gem studs' },
  gilt: { name: 'Gilt paint' }, ribbons: { name: 'Ribbons' }, feathers: { name: 'Feathers' }, beads: { name: 'Bead string' },
  charms: { name: 'Bone charm' }, bells: { name: 'Bells' },
};
// Schools (docs/creator22b.md section 6 and the designer's notes on it). The school is an animated effect over the sprite
// (js/fx-touch.js); on the sprite it only colours the focus (a gem, an orb, a book's cover).
export const SCHOOLS = {
  none: { name: 'None', c: '#F0A33A', group: '' },
  fire: { name: 'Fire', c: '#FF8A2E', group: 'Elemental' },
  frost: { name: 'Frost', c: '#9EDDFA', group: 'Elemental' },
  water: { name: 'Water', c: '#45AEEA', group: 'Elemental' },
  earth: { name: 'Earth', c: '#B08A58', group: 'Elemental' },
  air: { name: 'Air', c: '#CFF3EC', group: 'Elemental' },
  storm: { name: 'Lightning', c: '#FFE155', group: 'Elemental' },
  plant: { name: 'Plants', c: '#7CC456', group: 'Elemental' },
  radiant: { name: 'Radiant', c: '#FFE08A', group: 'Radiant' },
  dark: { name: 'Necromancy', c: '#A8F060', group: 'Dark' },
  alchemy: { name: 'Alchemy', c: '#F27FC8', group: 'Alchemy' },
  hex: { name: 'Hexes', c: '#B472E6', group: 'Hexes' },
  occult: { name: 'Demonic', c: '#E8386E', group: 'Occult' },
  eldritch: { name: 'Eldritch', c: '#52C9AE', group: 'Occult' },
  blood: { name: 'Blood', c: '#D8283A', group: 'Blood' },
  mind: { name: 'Mind', c: '#C8B6FF', group: 'Mind' },
  nature: { name: 'Nature', c: '#8BB84A', group: 'Nature' },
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
  if (s.school !== 'none') bits.push(`of ${SCHOOLS[s.school].name.toLowerCase()}`);
  if (s.decor.length) bits.push('dressed with ' + s.decor.map((d) => DECORS[d].name.toLowerCase()).join(', '));
  return bits.join(' ');
}

// ---------------------------------------------------------------- shared pieces
const GS = [0.86, 0.94, 1, 1.07, 1.16]; // the head's size by grade
const TWINE = '#C2A46A', CLOTH = '#B8483E', LEATHER = '#7A5234';
const sc = (s) => SCHOOLS[s.school];
const isMetal = (s) => MATERIALS[s.material].kind === 'metal';
const metalOf = (s) => (isMetal(s) ? MATERIALS[s.material].c : s.grade >= 4 ? '#EBB13C' : s.grade >= 3 ? '#C4CAD4' : '#B98A40');
const ownMetal = (s, fallback) => (isMetal(s) ? MATERIALS[s.material].c : fallback);
const focusCol = (s, fallback) => (s.school === 'none' ? fallback : sc(s).c);

// how far a shaft bends: a twig is crooked, and less so the better it is made ("doesnt look the best on a warped stick")
function bendOf(s, F) {
  if (F.bend != null) return F.bend * (s.grade >= 3 ? 0.6 : 1);
  if (MATERIALS[s.material].kind === 'twig') return [2.6, 2.0, 1.1, 0.4, 0][s.grade];
  return s.grade === 0 ? 1.3 : 0;
}
// the shaft from y0 (back) to y1 (front), width w (wt at the front). The bend comes back to x = 0 at the front end, where
// the head sits, so the head is always on the shaft's axis.
function shaft(K, s, F, y0, y1, w, wt = w, o = {}) {
  const M = MATERIALS[s.material], kind = M.kind, c = M.c, len = y1 - y0, bend = o.bend != null ? o.bend : bendOf(s, F);
  const N = Math.max(6, Math.round(len / 10));
  const spine = Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return [Math.sin((1 - t) * Math.PI * 1.6) * bend * (len / 60) * Math.min(1, (1 - t) * 3), y0 + len * t]; });
  const wAt = (t) => (w + (wt - w) * t) / 2;
  let d;
  if (kind === 'stone') { // blocks: the shaft in short segments, each a little offset
    const segs = Math.max(2, Math.round(len / 22)), parts = [];
    for (let i = 0; i < segs; i++) { const a = y0 + (len / segs) * i + 0.8, b = y0 + (len / segs) * (i + 1) - 0.8, ww = (w + (wt - w) * ((i + 0.5) / segs)) * (1 + (i % 2) * 0.1); parts.push(blob([[-ww / 2, a + 0.6], [ww / 2, a], [ww / 2 + 0.3, b - 0.5], [-ww / 2 + 0.2, b]], 0.5)); }
    d = parts.join(' ');
  } else if (kind === 'glass') { // one long faceted crystal
    return { sid: crystal(K, 0, y1, w, -(len + w * 0.9), M.c, { shadow: o.shadow != null ? o.shadow : 0 }), spine };
  } else {
    d = ribbon(spine, wAt, 0.9);
    if (kind === 'twig') { // knots and a side shoot grow out of the same stick: one shape
      const at = [0.3, 0.62].map((t) => spine[Math.round(t * N)]);
      d += ' ' + circles(at.map(([x, y], i) => [x + (i ? -1 : 1) * w * 0.3, y, w * 0.42]));
      const [nx, ny] = spine[Math.round(0.45 * N)];
      if (s.grade < 3) d += ' ' + ribbon([[nx, ny + 2], [nx + w * 1.1, ny + 4], [nx + w * 1.9, ny + 9]], (t) => w * 0.34 * (1 - t * 0.55));
    }
    if (kind === 'bone') d += ' ' + circles([[-w * 0.32, y0 + w * 0.25, w * 0.52], [w * 0.32, y0 + w * 0.25, w * 0.52]]);
  }
  const sid = K.shape(d, { color: c, kind: 'pole', shadow: o.shadow != null ? o.shadow : 0 });
  return { sid, spine };
}
// a band round the shaft at y (a metal ring, twine, cloth)
function ring(K, y, w, col, h = 4, o = {}) { return K.shape(rr(0, y, w + 3, h, 1.6), { color: col, kind: 'pole', shadow: 1.5, ...o }); }
function lashing(K, y, w, h = 8) { // twine wound round a joint: a band, two crossing turns painted on it
  K.shape(rr(0, y, w + 3.6, h, 2.2), { color: TWINE, kind: 'pole', shadow: 1.8, decor: [0.32, 0.68].map((t) => paintLine([[-w, y - h / 2 + h * t - 1.6], [w, y - h / 2 + h * t + 1.6]], shade(TWINE, 0.62), 1.3, 0.85)).join('') });
}
// a gem or ball: round, glassy; one small soft highlight (the Warlock's orb has one) unless o.hi === false
function gem(K, cx, cy, r, col, o = {}) {
  const hi = o.hi === false ? '' : paint(ell(cx - r * 0.38, cy - r * 0.42, r * 0.24, r * 0.15), '#FFFFFF', 0.5);
  return K.shape(o.d || circ(cx, cy, r), { color: col, kind: 'glass', shadow: o.shadow != null ? o.shadow : 2.5, mask: o.mask, decor: (o.decor || '') + hi });
}
// a crystal: one clean faceted form, base at y0, its point len along +y (negative len: towards -y), width w; turned o.a.
// Flat facets like the Frost Mage's gem: the left face lit, the right face in shadow, the tip's two faces between.
function crystal(K, cx, y0, w, len, col, o = {}) {
  const sg = Math.sign(len) || 1, L = Math.abs(len), P = (x, y) => (o.a ? rot([cx + x, y0 + sg * y], o.a, [cx, y0]) : [cx + x, y0 + sg * y]);
  const sh = L * (o.shoulder || 0.66), bl = P(-w / 2, 0), br = P(w / 2, 0), rx = -w * 0.06;
  const outline = [bl, br, P(w / 2, sh), P(0, L), P(-w / 2, sh)];
  const lit = poly([P(rx, 0), P(rx, sh), P(-w / 2, sh), bl]), dark = poly([P(rx, 0), P(rx, sh), P(w / 2, sh), br]);
  const tipL = poly([P(-w / 2, sh), P(rx, sh), P(0, L)]), tipR = poly([P(w / 2, sh), P(rx, sh), P(0, L)]);
  const decor = paint(lit, light(col, 1.14), 0.55) + paint(dark, shade(col, 0.8), 0.45) + paint(tipL, light(col, 1.24), 0.6) + paint(tipR, shade(col, 0.9), 0.35);
  return K.shape(poly(outline), { color: col, side: false, shadow: o.shadow != null ? o.shadow : 2, mask: o.mask, decor });
}

// ---------------------------------------------------------------- the setting a grade gives a focus (a gem, an orb, amber, a
// crystal's base) of size r centred at (cx, cy) on the end of a shaft at y (w: the shaft's width there). Drawn AFTER the focus,
// as one shape, so the focus sits in it: the cup's lip bulges into the focus (the orb "indented a bit like a gibbous"), the
// prongs grow out of the cup (one moulded piece, never separate arms), the wings grow out of it too.
function settingPath(s, y, w, cx, cy, r, o = {}) {
  const lipY = cy - r * (o.deep != null ? o.deep : 0.5), lw = r * (o.lip || 0.74), top = Math.min(y - 3, lipY - 4), sw = w / 2 + 1.4;
  // the cup: a short bowl (its sides swell out at once, never a long funnel), its lip curving into the focus
  let d = `M ${f(-sw)} ${f(top)} L ${f(sw)} ${f(top)} C ${f(sw + r * 0.45)} ${f(top + 0.5)} ${f(cx + lw * 1.12)} ${f(lipY - r * 0.3)} ${f(cx + lw)} ${f(lipY)} Q ${f(cx)} ${f(lipY + r * 0.36)} ${f(cx - lw)} ${f(lipY)} C ${f(cx - lw * 1.12)} ${f(lipY - r * 0.3)} ${f(-sw - r * 0.45)} ${f(top + 0.5)} ${f(-sw)} ${f(top)} Z`;
  if (s.grade >= 3) for (const sg of [-1, 1]) { // two prongs clasping the sides, out of the cup (no middle prong: it hid the focus)
    const p = qcurve([cx + sg * lw * 0.92, lipY - 0.5], [cx + sg * r * 1.08, cy - r * 0.02], [cx + sg * r * 0.66, cy + r * (o.reach || 0.5)], 9);
    d += ' ' + ribbon(p, (t) => Math.max(0.8, r * 0.13) * (1 - t * 0.45));
  }
  if (s.grade >= 4) for (const sg of [-1, 1]) { // scrollwork: the cup's sides roll out into two curls (one piece with it)
    const c0 = [cx + sg * (lw + r * 0.12), lipY - r * 0.3];
    d += ' ' + ribbon(Array.from({ length: 10 }, (_, i) => { const t = i / 9, a = (sg > 0 ? 200 : -20) * R + sg * t * 4.2, rad = r * 0.3 * (1 - t * 0.55); return [c0[0] + Math.cos(a) * rad, c0[1] + Math.sin(a) * rad]; }), (t) => Math.max(0.9, r * 0.12) * (1 - t * 0.4));
  }
  return d;
}
function setting(K, s, y, w, cx, cy, r, o = {}) {
  if (s.grade <= 1) return;
  K.shape(settingPath(s, y, w, cx, cy, r, o), { color: o.metal || metalOf(s), shadow: 1.8 });
}
// crude: the head lashed on (twine over the joint); plain: a lip where the shaft swells to take the head
function rough(K, s, y, w) {
  if (s.grade === 0) lashing(K, y - 2, w);
  else if (s.grade === 1) K.shape(rr(0, y - 2.5, w + 2.6, 5, 2), { color: shade(MATERIALS[s.material].c, 0.88), kind: 'pole', shadow: 1.2 });
}
// the butt end behind the hand
function butt(K, s, y, w) {
  if (s.grade < 2 || MATERIALS[s.material].kind === 'glass') return;
  const m = metalOf(s);
  if (s.grade >= 4) K.shape(poly([[-w / 2 - 1.2, y + 6], [w / 2 + 1.2, y + 6], [w / 2 + 0.6, y - 1], [0, y - 7], [-w / 2 - 0.6, y - 1]]), { color: m, shadow: 1.2 });
  else K.shape(rr(0, y + 2, w + 2, 7, 2.4), { color: m, kind: 'pole', shadow: 1.2 });
}
function shaftBands(K, s, ys, w) { if (s.grade >= 3) for (const y of ys) ring(K, y, w, metalOf(s), 3.2); }

// a focus set on a shaft: drawFocus(cx, cy, r, mask) draws it; the grade's setting goes over it
function socketHead(K, X, r, drawFocus, o = {}) {
  const { s, y, w } = X, cy = y + r * (o.sit || 0.85) + 1;
  if (s.grade <= 1) rough(K, s, y, w);
  const wr = headWear(K, s, 0, cy, r);
  drawFocus(0, cy, r, wr.mask);
  headCracks(K, s, 0, cy, r);
  setting(K, s, y, w, 0, cy, r, o);
  return [0, cy, r];
}

// ---------------------------------------------------------------- condition on a head drawn at (cx, cy), size r: the mask to
// draw it through and the marks painted after it (cracks are paint: flat, following the form, no relief)
function headWear(K, s, cx, cy, r) {
  if (s.condition === 'cracked') return { mask: K.bite([[cx + r * 0.3, cy + r * 1.3], [cx + r * 0.75, cy + r * 0.55], [cx + r * 1.05, cy + r * 0.62], [cx + r * 1.4, cy + r * 0.2], [cx + r * 1.4, cy + r * 1.4]]) };
  if (s.condition === 'shattered') return { mask: K.bite([[cx - r * 0.05, cy - r * 1.5], [cx + r * 1.6, cy - r * 1.5], [cx + r * 1.6, cy + r * 1.6], [cx - r * 0.2, cy + r * 1.6], [cx + r * 0.22, cy + r * 0.85], [cx - r * 0.12, cy + r * 0.35], [cx + r * 0.25, cy - r * 0.15], [cx - r * 0.08, cy - r * 0.6]]) };
  if (s.condition === 'worn') return { mask: K.bite([[cx - r * 1.4, cy + r * 0.2], [cx - r * 0.72, cy + r * 0.62], [cx - r * 0.55, cy + r * 1.0], [cx - r * 0.2, cy + r * 1.5], [cx - r * 1.4, cy + r * 1.5]]) };
  return {};
}
function headCracks(K, s, cx, cy, r) {
  if (s.condition === 'cracked') K.raw(paintLine([[cx - r * 0.62, cy - r * 0.5], [cx - r * 0.15, cy - r * 0.08], [cx - r * 0.22, cy + r * 0.3], [cx + r * 0.34, cy + r * 0.62]], '#3A2A30', Math.max(1.3, r * 0.11), 0.65));
  if (s.condition === 'shattered') K.raw(paintLine([[cx - r * 0.35, cy - r * 0.62], [cx - r * 0.12, cy - r * 0.05], [cx - r * 0.4, cy + r * 0.55]], '#3A2A30', Math.max(1.2, r * 0.1), 0.55));
}

// ---------------------------------------------------------------- the forms: one per head shape, by family. Each draws its
// head (and any shaft of its own) in the item's frame; X = { s, fam, y (where the head starts), w (shaft width there), g
// (the head's size from its grade) }; returns [cx, cy, r], the focus (where an effect sits). `idle`: the effect the item
// always has (js/fx-touch.js), whatever its school. `material: false` when the material doesn't apply.
const FORMS = {};
export { FORMS };

// The amber wand, the designer's base weapon: a lump of amber, lumpy and uneven, that has grown over the end of the stick
// (the stick's end shows through it). Crude: smaller and rougher, lashed on with twine; plain: the resin has run down over
// the stick's end; good and up: seated in a metal cup.
function amberHead(K, X) {
  const { s, y, w } = X, r = 11.5 * X.g, col = focusCol(s, '#EC942C'), cy = y + r * 0.82 + 1;
  // the lump: overlapping rounded lobes (one shape), so its outline has real lumps and dips, never a plain ball
  const j = s.grade === 0 ? 1.25 : 1, lobes = [[0, 0, 0.9], [-0.5 * j, 0.3, 0.58], [0.52, 0.22 * j, 0.56], [0.2, -0.42, 0.5], [-0.42, -0.3 * j, 0.48], [0.05, 0.55, 0.42]];
  let d = circles(lobes.map(([dx, dy, k]) => [dx * r, cy + dy * r, k * r]));
  if (s.grade <= 1) d += ' ' + blob([[-w * 0.8, y - 3.5], [w * 0.8, y - 3.5], [w * 1.15, cy - r * 0.62], [-w * 1.15, cy - r * 0.62]], 0.9); // a little resin run down over the stick
  const wr = headWear(K, s, 0, cy, r);
  const inner = paint(ribbon([[0, y - 5], [0.3, cy - r * 0.62], [0.2, cy - r * 0.2]], (t) => w * 0.34 * (1 - t * 0.3)), shade(col, 0.5), 0.3) // the stick's end, seen through
    + paint(blob([[-r * 0.66, cy - r * 0.32], [-r * 0.38, cy - r * 0.66], [-r * 0.02, cy - r * 0.6], [-r * 0.12, cy - r * 0.22], [-r * 0.48, cy - r * 0.08]], 0.9), light(col, 1.18), 0.5) // light through it
    + paint(circ(r * 0.34, cy + r * 0.3, r * 0.09), shade(col, 0.45), 0.55); // a fleck caught in it
  if (s.grade === 0) lashing(K, y - 3, w, 7);
  K.shape(d, { color: col, kind: 'resin', shadow: 2.4, mask: wr.mask, decor: inner });
  if (s.grade === 0) K.shape(ribbon([[-r * 0.92, cy - r * 0.36], [0, cy - r * 0.5], [r * 0.9, cy - r * 0.3]], () => 1.3), { color: TWINE, kind: 'pole', shadow: 1.2 }); // a turn of twine over the lump
  headCracks(K, s, 0, cy, r);
  setting(K, s, y, w, 0, cy, r, { deep: 0.62, reach: 0.5 });
  return [0, cy, r];
}

FORMS.wand = {
  amber: { name: 'Amber wand', material: 'twig', idle: 'sparks', note: "the designer's base weapon: a stick with a lump of amber grown over its end", head: amberHead },
  bone: { name: 'Finger-bone wand', material: 'bone', note: 'a long bone, a knuckle and a hooked claw at the tip', head(K, X) {
    const { s, y, w, g } = X, r = 6 * g, c = MATERIALS[s.material].kind === 'bone' ? MATERIALS[s.material].c : '#E6DCC2';
    const wr = headWear(K, s, 0, y + 8, r);
    const d = circles([[-2.8, y + 2, 3.8], [2.8, y + 2, 3.8]]) + ' ' + ribbon(qcurve([0, y + 3], [1.5, y + 12 * g], [-2.5, y + 19 * g], 9), (t) => 3.6 - t * 3.1);
    K.shape(d, { color: c, shadow: 1.6, mask: wr.mask });
    headCracks(K, s, 0, y + 7, r);
    if (s.grade >= 2) ring(K, y - 2, w, metalOf(s), 3.5);
    return [-1, y + 13 * g, r];
  } },
  thorn: { name: 'Briar wand', material: 'blackthorn', note: 'a thorny briar stem ending in a rosebud', thorny: true, head(K, X) {
    const { s, y, w, g } = X, r = 6 * g, cy = y + r + 1, wr = headWear(K, s, 0, cy, r), bud = focusCol(s, '#C8344A');
    K.shape(blob([[0, cy - r * 1.05], [r * 0.95, cy - r * 0.15], [r * 0.7, cy + r * 0.85], [0, cy + r * 1.2], [-r * 0.7, cy + r * 0.85], [-r * 0.95, cy - r * 0.15]], 0.9), { color: bud, shadow: 2, mask: wr.mask, decor: paint(blob([[-r * 0.55, cy + r * 0.1], [0, cy - r * 0.2], [r * 0.5, cy + r * 0.15], [0, cy + r * 0.75]], 0.9), shade(bud, 0.72), 0.6) });
    K.shape([-1, 1].map((sg) => drop(sg * r * 0.42, cy - r * 0.55, r * 0.4, r * 1.25, sg * 0.75, 0.66)).join(' ') + ' ' + circ(0, cy - r * 0.8, r * 0.5), { color: '#5E9A3A', shadow: 1.4 }); // the sepals cup the bud
    headCracks(K, s, 0, cy, r);
    if (s.grade >= 2) ring(K, y - 4, w, metalOf(s), 3.5);
    return [0, cy, r];
  } },
  star: { name: 'Star wand', material: 'ash', note: 'a slim wand with a five-pointed star on its end', head(K, X) {
    const { s, y, w, g } = X, r = 10 * g, cy = y + r * 0.92, wr = headWear(K, s, 0, cy, r), col = focusCol(s, '#FFCF45');
    if (s.grade <= 1) rough(K, s, y, w);
    const pts = starPts(0, cy, 5, r, r * 0.48, 180);
    K.shape(blob(pts, 0.3), { color: col, shadow: 2.2, mask: wr.mask, side: false, decor: paint(poly([[0, cy], pts[9], pts[0], pts[1], pts[2], pts[3]]), light(col, 1.12), 0.55) + paint(poly([[0, cy], pts[3], pts[4], pts[5], pts[6], pts[7]]), shade(col, 0.82), 0.45) });
    headCracks(K, s, 0, cy, r * 0.7);
    if (s.grade >= 2) K.shape(settingPath({ grade: Math.min(s.grade, 3) }, y, w, 0, cy - r * 0.35, r * 0.45, { reach: 0.3 }), { color: metalOf(s), shadow: 1.6 });
    return [0, cy, r * 0.8];
  } },
  forked: { name: 'Forked wand', material: 'twig', idle: 'sparks', note: 'a Y of twig, a spark held between its prongs', head(K, X) {
    const { s, y, w, g } = X, c = MATERIALS[s.material].c;
    K.shape([-1, 1].map((sg) => ribbon([[0, y - 4], [sg * 4.2, y + 5], [sg * 7.5 * g, y + 15 * g]], (t) => w * 0.48 - t * 1.4)).join(' '), { color: c, kind: 'pole', shadow: 1.2 });
    if (s.grade === 0) lashing(K, y - 3, w, 6); else if (s.grade >= 2) ring(K, y - 3, w, metalOf(s), 4);
    if (s.grade >= 3) K.shape([-1, 1].map((sg) => circ(sg * 7.5 * g, y + 15 * g, 2.2)).join(' '), { color: metalOf(s), shadow: 1.2 });
    return [0, y + 13 * g, 5 * g];
  } },
  coil: { name: 'Coil wand', material: 'copper', note: 'a metal wand wound with wire, a glass bulb on the end', head(K, X) {
    const { s, y, w, g } = X, r = 7 * g;
    K.shape(band(Array.from({ length: 22 }, (_, i) => { const t = i / 21; return [Math.sin(t * Math.PI * 7) * (w * 0.62), y - 28 + t * 26]; }), 0.9), { color: '#E0A060', kind: 'pole', shadow: 1, side: false });
    return socketHead(K, X, r, (cx, cy, rr2, mask) => gem(K, cx, cy, rr2, focusCol(s, '#FFE7A0'), { mask }));
  } },
  // (round 25, lane p25-gear: the crystal shard and the quill had their grips 28 behind the fist (the wand's fist sits at
  // GRIP.wand, 26 along), so the fist closed on the middle of the shard and the feather. Now the bound end and the bare
  // quill lie in the fist, a short butt just behind it, the shard and the vane running forward from it)
  crystal: { name: 'Crystal shard wand', material: 'crystal', mat: false, shaftless: true, from: 26, note: 'one long shard of crystal, its end bound for the grip', head(K, X) {
    const { s, g } = X, col = focusCol(s, '#BDE6F0'), L = 46 * g, y0 = 13;
    const wr = headWear(K, s, 0, y0 + L * 0.62, 5);
    crystal(K, 0, y0, 9, L + 8, col, { mask: wr.mask, shoulder: 0.8, shadow: 0 });
    K.shape(rr(0, 25.5, 12, 22, 3), { color: s.grade >= 2 ? metalOf(s) : LEATHER, kind: 'pole', shadow: 1.4 }); // (the binding: under the fist, a sliver past each side of it)
    headCracks(K, s, 0, y0 + L * 0.62, 4.5);
    return [0, y0 + L * 0.74, 5];
  } },
  quill: { name: 'Quill wand', mat: false, shaftless: true, from: 26, note: 'a great feather, its quill the handle', head(K, X) {
    const { s, g } = X, L = 37 * g, col = s.school === 'none' ? '#F2EEE4' : mixc('#F2EEE4', sc(s).c, 0.3), V = 32; // (the vane starts at V, just past the fist)
    const wr = headWear(K, s, 0, V + L * 0.6, 6);
    // the vane: one soft shape, two notches cut in its edge (no barb lines)
    const vp = (pts) => pts.map(([x, y]) => [x, y + V]);
    const vane = blob(vp([[0, -4], [3.4, 4], [6.4, L * 0.32], [4.4, L * 0.4], [7, L * 0.48], [6.8, L * 0.72], [3.6, L * 0.95], [0.4, L + 2], [-2.8, L * 0.9], [-5.2, L * 0.64], [-3.4, L * 0.57], [-5.4, L * 0.44], [-4.4, L * 0.22], [-1.8, 4]]), 0.9);
    K.shape(vane, { color: col, shadow: 0, mask: wr.mask, decor: paint(blob(vp([[0.6, L * 0.7], [4.6, L * 0.8], [2, L * 0.98], [-2.2, L * 0.86]]), 0.9), s.school === 'none' ? '#3A5A8A' : shade(sc(s).c, 0.8), 0.9) + paintLine(vp([[0.2, 2], [0.2, L * 0.92]]), shade(col, 0.7), 1.4, 0.8) });
    K.shape(ribbon([[0, 12], [0, V + 2]], (t) => 1.8 + t * 0.4), { color: '#E8DCC4', kind: 'pole', shadow: 0.8 }); // the bare quill, in the fist
    if (s.grade >= 2) ring(K, V - 1, 3.6, metalOf(s), 4.5);
    return [0, V + L * 0.66, 7];
  } },
};

FORMS.rod = {
  knob: { name: 'Iron rod', material: 'iron', note: 'a heavy rod ending in a round metal knob', head(K, X) {
    const { s } = X, r = 8.5 * X.g, m = ownMetal(s, '#7E8592');
    return socketHead(K, X, r, (cx, cy, rr2, mask) => K.shape(circ(cx, cy, rr2), { color: m, shadow: 2.5, mask, decor: s.school !== 'none' ? paint(circ(cx, cy + rr2 * 0.05, rr2 * 0.42), sc(s).c) : '' }), { sit: 0.8 });
  } },
  lightning: { name: 'Lightning rod', material: 'iron', idle: 'sparks', note: "the Storm Mage's: a two-pronged fork holding a ball", head(K, X) {
    const { s, y, g } = X, m = ownMetal(s, '#8A93A0'), cy = y + 22 * g, r = 8 * g;
    const wr = headWear(K, s, 0, cy, r);
    gem(K, 0, cy, r, focusCol(s, '#FFE155'), { mask: wr.mask });
    headCracks(K, s, 0, cy, r);
    // the fork: one shape with its collar, the prongs curling round the ball
    let d = rr(0, y - 1, X.w + 4, 6, 2) + ' ' + [-1, 1].map((sg) => ribbon(qcurve([sg * 1.5, y], [sg * 16 * g, y + 14 * g], [sg * 6 * g, cy + r * 0.9], 11), (t) => 3.2 - t * 1.6)).join(' ');
    if (s.grade >= 3) d += ' ' + rr(0, y + 8 * g, 22 * g, 3, 1.4);
    K.shape(d, { color: m, shadow: 1.8 });
    if (s.grade === 0) lashing(K, y - 3, X.w, 6);
    return [0, cy, r];
  } },
  cage: { name: 'Cage rod', material: 'bronze', note: 'a little cage of bars on the end, a stone caught inside', head(K, X) {
    const { s, y, g } = X, r = 9.5 * g, cy = y + r + 2, m = ownMetal(s, '#B98A40');
    const wr = headWear(K, s, 0, cy, r);
    gem(K, 0, cy, r * 0.62, focusCol(s, '#FFD27A'), { mask: wr.mask });
    const n = s.grade >= 3 ? [-1, -0.4, 0.4, 1] : [-1, 0, 1];
    K.shape(rr(0, y + 0.5, X.w + 5, 5, 2) + ' ' + n.map((x) => ribbon(qcurve([x * r * 0.35, y + 2], [x * r * 1.35, cy], [x * r * 0.3, cy + r * 1.02], 10), () => 1.4)).join(' ') + ' ' + circ(0, cy + r * 1.05, 2.8), { color: m, shadow: 1.6, mask: wr.mask });
    headCracks(K, s, 0, cy, r * 0.62);
    if (s.grade === 0) lashing(K, y - 3, X.w, 6);
    return [0, cy, r];
  } },
  cluster: { name: 'Cluster rod', material: 'stone', note: 'three crystals grown out of one root, set in the end', head(K, X) {
    const { s, y, w, g } = X, col = focusCol(s, '#C9A8F0'), r = 9 * g;
    const wr = headWear(K, s, 0, y + 12, r);
    // three crystals out of one root, spread so they don't pile on each other
    crystal(K, 0, y + 1, 6.5 * g, 15 * g, shade(col, 0.95), { a: 30, mask: wr.mask });
    crystal(K, 0, y + 1, 6.5 * g, 15 * g, shade(col, 0.95), { a: -30, mask: wr.mask });
    crystal(K, 0, y, 9 * g, 26 * g, col, { mask: wr.mask });
    headCracks(K, s, 0, y + 12 * g, r * 0.6);
    if (s.grade <= 1) rough(K, s, y + 2, w + 2); else K.shape(settingPath({ grade: Math.min(2, s.grade) }, y, w, 0, y + 4, 6.5, { deep: 0.2 }), { color: metalOf(s), shadow: 1.6 });
    return [0, y + 14 * g, r];
  } },
  serpent: { name: 'Serpent rod', material: 'wood', note: 'a snake winding up the rod, its head reared at the end', head(K, X) {
    const { s, y, w, g } = X, col = s.school === 'none' ? '#6E9A4A' : mixc('#6E9A4A', sc(s).c, 0.45);
    const coil = Array.from({ length: 30 }, (_, i) => { const t = i / 29; return [Math.sin(t * Math.PI * 3.5) * (w * 0.75 + 1), y - 36 + t * 40]; });
    const cy = y + 9 * g, r = 6.5 * g, wr = headWear(K, s, 0, cy, r);
    const head = blob([[-r * 0.75, cy - r * 0.85], [r * 0.75, cy - r * 0.85], [r * 1.0, cy + r * 0.2], [r * 0.5, cy + r * 1.2], [0, cy + r * 1.45], [-r * 0.5, cy + r * 1.2], [-r * 1.0, cy + r * 0.2]], 0.85);
    K.shape(ribbon(coil, (t) => 1.5 + 1.7 * Math.min(1, t * 2)) + ' ' + head, { color: col, shadow: 1.6, mask: wr.mask, decor: paint(ell(-r * 0.45, cy + r * 0.35, r * 0.15, r * 0.2), '#2B2230', 0.85) + paint(ell(r * 0.45, cy + r * 0.35, r * 0.15, r * 0.2), '#2B2230', 0.85) + paint(blob([[-r * 0.4, cy - r * 0.55], [r * 0.4, cy - r * 0.55], [r * 0.25, cy + r * 0.05], [-r * 0.25, cy + r * 0.05]], 0.8), shade(col, 0.78), 0.6) });
    headCracks(K, s, 0, cy, r);
    if (s.grade >= 2) ring(K, y - 40, w, metalOf(s), 4);
    return [0, cy, r];
  } },
};

FORMS.sceptre = {
  orb: { name: 'Orb sceptre', material: 'gold', note: "the Warlock's: a short gold sceptre, a big orb with a slit eye", head(K, X) {
    const { s } = X, r = 12 * X.g;
    return socketHead(K, X, r, (cx, cy, rr2, mask) => gem(K, cx, cy, rr2, focusCol(s, '#E04A9E'), { mask, decor: s.school === 'none' || s.school === 'occult' ? paint(ell(cx + rr2 * 0.04, cy + rr2 * 0.12, rr2 * 0.17, rr2 * 0.52), '#2A1020', 0.85) : '' }), { deep: 0.62, reach: 0.4 });
  } },
  crown: { name: 'Crown sceptre', material: 'gold', note: 'a ring of points like a little crown round a gem', head(K, X) {
    const { s, y, w, g } = X, r = 9 * g, cy = y + r + 2, m = ownMetal(s, '#EBB13C'), n = s.grade >= 3 ? 8 : 6;
    if (s.grade <= 1) rough(K, s, y, w);
    const wr = headWear(K, s, 0, cy, r);
    K.shape(rr(0, y - 1, w + 4, 6, 2) + ' ' + softStar(0, cy, n, r * 1.32, r * 0.86, 0), { color: m, shadow: 2.2, mask: wr.mask });
    gem(K, 0, cy, r * 0.62, focusCol(s, '#3F7FE0'), { mask: wr.mask });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  sun: { name: 'Sun sceptre', material: 'gold', note: 'a sun disc with long rays on a short handle', head(K, X) {
    const { s, y, w, g } = X, r = 9 * g, cy = y + r * 1.55 + 2, m = ownMetal(s, '#EBB13C');
    const wr = headWear(K, s, 0, cy, r);
    const rays = Array.from({ length: 8 }, (_, i) => { const a = (i * 45 + 22.5) * R, L2 = r * (i % 2 ? 1.5 : 1.8); return blob([[Math.cos(a - 0.3) * r * 0.9, cy + Math.sin(a - 0.3) * r * 0.9], [Math.cos(a) * L2, cy + Math.sin(a) * L2], [Math.cos(a + 0.3) * r * 0.9, cy + Math.sin(a + 0.3) * r * 0.9]], 0.4); }).join(' ');
    K.shape(rr(0, y, w + 3, 6, 2) + ' ' + rays + ' ' + circ(0, cy, r), { color: m, shadow: 2, mask: wr.mask, decor: paint(circ(0, cy, r * 0.62), focusCol(s, light(m, 1.18))) });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  flanged: { name: 'Flanged sceptre', material: 'silver', note: 'a mace-like head of upright fins round a gem', head(K, X) {
    const { s, y, w, g } = X, r = 9 * g, cy = y + r + 1, m = ownMetal(s, '#C4CAD4');
    const wr = headWear(K, s, 0, cy, r);
    const fins = [-90, -30, 30, 90, 150, 210].map((a) => { const c0 = Math.cos(a * R), s0 = Math.sin(a * R); return blob([[c0 * r * 0.4 - s0 * 3, cy + s0 * r * 0.4 + c0 * 3], [c0 * r * 1.35 - s0 * 1.8, cy + s0 * r * 1.35 + c0 * 1.8], [c0 * r * 1.35 + s0 * 1.8, cy + s0 * r * 1.35 - c0 * 1.8], [c0 * r * 0.4 + s0 * 3, cy + s0 * r * 0.4 - c0 * 3]], 0.5); }).join(' ');
    K.shape(rr(0, y, w + 3, 6, 2) + ' ' + fins + ' ' + circ(0, cy, r * 0.62), { color: m, shadow: 1.8, mask: wr.mask });
    gem(K, 0, cy, r * 0.44, focusCol(s, '#E84A5A'), { mask: wr.mask, shadow: 1.5 });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  eye: { name: 'Eye sceptre', material: 'obsidian', note: 'a fleshy socket on the end, an open eye in it, feelers round it', head(K, X) {
    const { s, y, w, g } = X, r = 9.5 * g, cy = y + r + 2;
    const wr = headWear(K, s, 0, cy, r);
    const feelers = [-150, -30, 40, 140].map((a) => { const pts = Array.from({ length: 7 }, (_, i) => { const t = i / 6, aa = (a + t * 80) * R; return [Math.cos(a * R) * (r * 0.75 + t * 8) + Math.cos(aa) * t * 2.5, cy + Math.sin(a * R) * (r * 0.75 + t * 8) + Math.sin(aa) * t * 2.5]; }); return ribbon(pts, (t) => 2.6 * (1 - t) + 0.5); }).join(' ');
    K.shape(feelers + ' ' + circ(0, cy, r) + ' ' + rr(0, y, w + 2, 6, 2), { color: '#9A6A88', shadow: 2.2, mask: wr.mask, decor: paint(ell(0, cy, r * 0.74, r * 0.56), '#F2EDD6') + paint(circ(0, cy, r * 0.36), focusCol(s, '#52C9AE')) + paint(ell(0, cy, r * 0.09, r * 0.3), '#140A18') + paint(`M ${f(-r * 0.8)} ${f(cy)} Q 0 ${f(cy - r * 0.95)} ${f(r * 0.8)} ${f(cy)} Q 0 ${f(cy - r * 0.62)} ${f(-r * 0.8)} ${f(cy)} Z`, '#7E5070', 0.9) });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  horned: { name: 'Horned sceptre', material: 'obsidian', note: 'two ridged horns curling up round a gem', head(K, X) {
    const { s, y, w, g } = X, r = 7.5 * g, cy = y + 9 * g;
    const wr = headWear(K, s, 0, cy, r);
    gem(K, 0, cy, r, focusCol(s, '#E8386E'), { mask: wr.mask });
    headCracks(K, s, 0, cy, r);
    const horns = [-1, 1].map((sg) => ribbon(qcurve([sg * 2, y - 2], [sg * 19 * g, y + 9 * g], [sg * 9 * g, y + 27 * g], 12), (t) => 3.8 * (1 - t) + 0.6)).join(' ');
    K.shape(rr(0, y - 1, w + 4, 6, 2) + ' ' + horns, { color: '#E2D4BA', shadow: 1.8, mask: wr.mask });
    return [0, cy, r];
  } },
};

// the shepherd's crook, by grade (the designer: REDO, none of them). Crude: a bent branch, its tip tied back with twine;
// plain: a carved hook; good: a metal ferrule and a capped tip; fine: the hook curls further into a scroll, its outer edge
// sheathed; legendary: the whole curve sheathed, a leaf-shaped crest off it.
function crookHook(K, X) {
  const { s, y, w, g } = X, c = MATERIALS[s.material].c, R2 = 10.5 * g, cy0 = y + 6;
  const n = 16, sweep = s.grade >= 3 ? 290 : 235;
  const hook = [[0, y - 6]].concat(Array.from({ length: n }, (_, i) => { const a = (180 - i * (sweep / (n - 1))) * R, rad = R2 * (1 - (s.grade >= 3 ? i / n * 0.35 : 0)); return [R2 + Math.cos(a) * rad, cy0 + Math.sin(a) * rad * 1.05]; }));
  const last = hook[hook.length - 1];
  const wr = headWear(K, s, R2, cy0, R2);
  let d = ribbon(hook, (t) => w / 2 - t * (s.grade === 0 ? 1.9 : 1.1));
  if (s.grade >= 3) d += ' ' + circ(last[0], last[1], 2.6); // the curl ends in a rolled scroll
  K.shape(d, { color: c, kind: 'pole', shadow: 1.5, mask: wr.mask });
  if (s.grade === 0) {
    K.shape(band([[last[0], last[1]], [R2 * 0.25, cy0 - R2 * 0.2]], 1.1), { color: TWINE, shadow: 1, side: false });
    lashing(K, y - 6, w, 7);
  }
  if (s.grade >= 2) {
    const m = metalOf(s);
    K.shape(rr(0, y - 4, w + 3, 8, 2.4), { color: m, kind: 'pole', shadow: 1.5 });
    if (s.grade === 2) K.shape(circ(last[0], last[1], w / 2 + 1), { color: m, shadow: 1.4 });
    if (s.grade >= 3) {
      const sh = hook.slice(Math.round(hook.length * 0.25), s.grade >= 4 ? hook.length : Math.round(hook.length * 0.62));
      K.shape(ribbon(sh.map(([x, yy]) => { const dx = x - R2, dy = yy - cy0, L = Math.hypot(dx, dy) || 1; return [x + dx / L * w * 0.32, yy + dy / L * w * 0.32]; }), () => w * 0.3), { color: m, kind: 'fill', shadow: 1.4 });
    }
    if (s.grade >= 4) K.shape(drop(R2 * 2 + 2.5, cy0 + 1, 3.6, 10, 0.7, -0.7), { color: m, shadow: 1.4 });
  }
  headCracks(K, s, R2, cy0, R2 * 0.8);
  return [R2, cy0, R2 * 0.9];
}
// staffs: the long shaft is the form's own (a branch bends, a crook hooks, a quarterstaff is capped at both ends)
FORMS.staff = {
  branch: { name: 'Gnarled branch', material: 'wood', bend: 3, note: 'a crooked branch, a knobbly end, a twig with leaves', head(K, X) {
    const { s, y, w, g } = X, c = MATERIALS[s.material].c, r = 7.5 * g, cy = y + r * 0.6;
    const wr = headWear(K, s, 0, cy, r);
    const knob = blob([[-r, cy - r * 0.5], [-r * 0.2, cy - r * 1.05], [r * 0.9, cy - r * 0.7], [r * 1.1, cy + r * 0.3], [r * 0.3, cy + r * 1.1], [-r * 0.5, cy + r * 0.8], [-r * 1.1, cy + r * 0.4]], 0.9);
    const twig = ribbon([[w * 0.3, y - 20], [w * 0.9 + 3, y - 27], [w * 0.9 + 9, y - 30]], (t) => 2.2 - t * 1.1);
    K.shape(knob + ' ' + twig, { color: c, kind: 'pole', shadow: 1.2, mask: wr.mask, decor: paint(ell(r * 0.15, cy + r * 0.1, r * 0.36, r * 0.28), shade(c, 0.66), 0.55) });
    K.shape([[w * 0.9 + 10, y - 31, -0.3], [w * 0.9 + 6, y - 33, -1.5]].map(([x, yy, a]) => drop(x, yy, 3.4, 8, Math.cos(a) * -1, Math.sin(a))).join(' '), { color: '#7CB04A', shadow: 1.2 });
    if (s.grade === 0) lashing(K, y - 8, w, 7); else if (s.grade >= 2) K.shape(settingPath(s, y - 4, w, 0, cy, r, { deep: 0.55 }), { color: metalOf(s), shadow: 1.6 });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  crook: { name: "Shepherd's crook", material: 'wood', note: 'the end curled round into a hook', head: crookHook },
  quarter: { name: 'Quarterstaff', material: 'wood', capped: true, note: 'a plain straight pole, capped at both ends', head(K, X) {
    const { s, y, w } = X, m = s.grade === 0 ? TWINE : s.grade === 1 ? shade(MATERIALS[s.material].c, 0.8) : metalOf(s);
    const wr = headWear(K, s, 0, y + 6, 6);
    K.shape(rr(0, y + 3, w + 2.4, 12, 3) + (s.grade >= 4 ? ' ' + poly([[-w / 2 - 1, y + 8], [w / 2 + 1, y + 8], [0, y + 16]]) : ''), { color: m, kind: 'pole', shadow: 1.5, mask: wr.mask });
    if (s.grade >= 3) for (const yy of [y - 5, y - 10]) ring(K, yy, w, m, 2.6);
    return [0, y + 6, 7];
  } },
  crystal: { name: 'Crystal-topped staff', material: 'wood', note: 'a big pointed crystal set in the end', head(K, X) {
    const { s, y, w, g } = X, col = focusCol(s, '#9ED8F0'), cw2 = 17 * g, len = 36 * g;
    if (s.grade <= 1) rough(K, s, y, w);
    const wr = headWear(K, s, 0, y + len * 0.45, cw2 * 0.7);
    crystal(K, 0, y - 2, cw2, len, col, { mask: wr.mask });
    headCracks(K, s, 0, y + len * 0.45, cw2 * 0.55);
    // the setting goes OVER the crystal's base (the designer: "That collar should be over the crystal")
    if (s.grade >= 2) K.shape(settingPath(s, y, w, 0, y + 7 * g, cw2 * 0.55, { deep: 0.1, reach: 1.1 }), { color: metalOf(s), shadow: 1.8 });
    if (s.grade === 0) lashing(K, y + 2, cw2 * 0.7, 6);
    return [0, y + len * 0.55, cw2 * 0.6];
  } },
  skull: { name: 'Skull-topped staff', material: 'blackthorn', note: 'a skull fixed on the end, seen from above', head(K, X) {
    const { s, y, w, g } = X, r = 11 * g, cy = y + 11 * g;
    const wr = headWear(K, s, 0, cy, r);
    if (s.grade <= 1) rough(K, s, y, w);
    if (s.grade >= 3) K.shape([-1, 1].map((sg) => ribbon(qcurve([sg * r * 0.6, cy - r * 0.35], [sg * r * 1.7, cy - r * 0.2], [sg * r * 1.45, cy - r * 1.2], 9), (t) => 3 * (1 - t) + 0.5)).join(' '), { color: '#E0D4BA', shadow: 1.4 });
    K.shape(skullPath(0, cy, r), { color: '#EDE4CC', shadow: 2.4, mask: wr.mask, decor: skullFace(0, cy, r, s.school === 'none' ? '#2E2A2A' : shade(sc(s).c, 0.45)) });
    headCracks(K, s, 0, cy, r);
    if (s.grade >= 2) K.shape(settingPath({ grade: 2 }, y, w, 0, cy - r * 0.45, r * 0.6, { deep: 0.6 }), { color: metalOf(s), shadow: 1.6 });
    return [0, cy + r * 0.2, r];
  } },
  cage: { name: 'Caged orb staff', material: 'iron', note: 'an orb held in a cage of curved bars', head(K, X) {
    const { s, y, w, g } = X, r = 12 * g, cy = y + r + 2, m = ownMetal(s, metalOf({ ...s, grade: Math.max(2, s.grade) }));
    const wr = headWear(K, s, 0, cy, r);
    gem(K, 0, cy, r * 0.72, focusCol(s, '#7FD0FF'), { mask: wr.mask });
    const bars = s.grade >= 3 ? [-1, -0.45, 0.45, 1] : [-1, 0, 1];
    K.shape(rr(0, y, w + 4, 6, 2) + ' ' + bars.map((x) => ribbon(qcurve([x * r * 0.32, y + 2], [x * r * 1.35, cy], [x * r * 0.28, cy + r * 1.02], 10), () => 1.5)).join(' ') + ' ' + circ(0, cy + r * 1.05, 3), { color: m, shadow: 1.6, mask: wr.mask });
    headCracks(K, s, 0, cy, r * 0.72);
    if (s.grade === 0) lashing(K, y - 3, w, 6);
    return [0, cy, r * 0.8];
  } },
  ringed: { name: 'Ringed monk staff', material: 'bronze', note: 'a looped head with loose rings on it, they jingle', head(K, X) {
    const { s, y, w, g } = X, m = ownMetal(s, '#B98A40'), R2 = 11 * g, cy = y + R2 + 3;
    const loop = Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI * 2; return [Math.sin(a) * R2 * 0.95, cy - Math.cos(a) * R2 * 1.1]; });
    K.shape(band(loop, 2.3) + ' ' + rr(0, y, w + 3, 6, 2) + ' ' + poly([[0, cy + R2 * 1.05], [2.8, cy + R2 * 1.4], [0, cy + R2 * 1.95], [-2.8, cy + R2 * 1.4]]), { color: m, shadow: 1.8 });
    const nr = s.grade >= 3 ? 4 : s.grade >= 1 ? 2 : 1;
    for (const [sx, sy] of [[-1, 0.2], [1, 0.2], [-1, -0.35], [1, -0.35]].slice(0, nr)) { const x = sx * (R2 * 0.95 + 3.6), yy = cy + sy * R2; K.shape(`${circ(x, yy, 4.6)} ${hole(circ(x, yy, 2.4))}`, { color: light(m, 1.04), kind: 'pole', shadow: 1.6, rule: 'evenodd' }); }
    return [0, cy, R2];
  } },
  bowl: { name: 'Fire-bowl staff', material: 'iron', idle: 'blaze', note: "the Pyromancer's: a dark staff with a bowl of coals on the end, always burning", head(K, X) {
    const { s, y, w, g } = X, r = 13 * g, m = MATERIALS[s.material].c;
    const wr = headWear(K, s, 0, y + 7, r);
    K.shape(circ(0, y + r * 0.85, r) + ' ' + rr(0, y - 2, w + 3, 8, 2), { color: m, shadow: 2, mask: wr.mask, decor: paint(circ(0, y + r * 0.85, r * 0.74), shade(m, 0.55)) + paint(circles([[-r * 0.25, y + r * 0.95, r * 0.26], [r * 0.2, y + r * 0.7, r * 0.24], [r * 0.15, y + r * 1.15, r * 0.2]]), '#C8502A', 0.9) });
    if (s.grade >= 3) K.shape([-1, 1].map((sg) => poly([[sg * (r - 1.5), y + r * 0.5], [sg * (r + 4), y + r * 0.2], [sg * (r + 1), y + r * 1.1]])).join(' '), { color: m, shadow: 1.2 });
    headCracks(K, s, 0, y + r * 0.85, r * 0.7);
    return [0, y + r * 0.85, r * 0.8];
  } },
  flake: { name: 'Snowflake staff', material: 'silver', note: "the Frost Mage's: a six-armed flake on the end", head(K, X) {
    const { s, y, w, g } = X, r = 14 * g, cy = y + r, col = focusCol(s, '#CDEFFF');
    const wr = headWear(K, s, 0, cy, r);
    const arms = [rr(0, y, w + 2, 6, 2)];
    for (let i = 0; i < 6; i++) { const a = i * 60 * R, ca = Math.cos(a), sa = Math.sin(a); arms.push(band([[0, cy], [ca * r, cy + sa * r]], 2.8)); for (const sg of [-1, 1]) { const b = a + sg * 0.8, bx = ca * r * 0.58, by = cy + sa * r * 0.58; arms.push(band([[bx, by], [bx + Math.cos(b) * r * 0.34, by + Math.sin(b) * r * 0.34]], 2.1)); } }
    K.shape(arms.join(' ') + ' ' + circ(0, cy, r * 0.26), { color: col, shadow: 2.2, mask: wr.mask });
    headCracks(K, s, 0, cy, r * 0.6);
    return [0, cy, r * 0.8];
  } },
  drift: { name: 'Driftwood staff', material: 'ash', bend: 1.4, note: "the Water Mage's: a crook of driftwood cupping a ball of water", head(K, X) {
    const { s, y, w, g } = X, c = MATERIALS[s.material].c, r = 11 * g, cy = y + 16 * g;
    const wr = headWear(K, s, 2, cy, r);
    gem(K, 2, cy, r, focusCol(s, '#45AEEA'), { mask: wr.mask });
    headCracks(K, s, 2, cy, r);
    K.shape(ribbon([[0, y - 6], [-8 * g, y + 3], [-12 * g, y + 15 * g], [-6 * g, y + 28 * g], [2 * g, y + 30 * g]], (t) => w / 2 - t * 2), { color: shade(c, 0.94), kind: 'pole', shadow: 1.6 });
    if (s.grade === 0) lashing(K, y - 3, w, 6); else if (s.grade >= 2) ring(K, y - 3, w, metalOf(s), 4.5);
    return [2, cy, r];
  } },
  fork: { name: 'Storm fork staff', material: 'iron', idle: 'sparks', note: 'two long prongs with a ball between their tips', head(K, X) {
    const { s, y, w, g } = X, m = ownMetal(s, '#8A93A0'), cy = y + 26 * g, r = 7.5 * g;
    const wr = headWear(K, s, 0, cy, r);
    gem(K, 0, cy, r, focusCol(s, '#FFE155'), { mask: wr.mask });
    let d = rr(0, y, w + 4, 6, 2) + ' ' + [-1, 1].map((sg) => ribbon(qcurve([sg * 1.5, y], [sg * 15 * g, y + 10 * g], [sg * 9 * g, cy + r * 1.1], 11), (t) => 3.3 - t * 1.4)).join(' ');
    if (s.grade >= 3) d += ' ' + rr(0, y + 12 * g, 23 * g, 3, 1.4);
    K.shape(d, { color: m, shadow: 1.8 });
    headCracks(K, s, 0, cy, r);
    if (s.grade === 0) lashing(K, y - 3, w, 6);
    return [0, cy, r];
  } },
  curl: { name: 'Curled staff', material: 'wood', note: "the Druid's: the end curled round in a spiral, a sprig of leaves", head(K, X) {
    const { s, y, w, g } = X, c = MATERIALS[s.material].c;
    const R0 = 13 * g, C = [-R0, y + 4];
    const path = [[0, y - 6]].concat(Array.from({ length: 26 }, (_, i) => { const t = i / 25, th = t * Math.PI * 2.2, rad = R0 * (1 - t * 0.6); return [C[0] + Math.cos(th) * rad, C[1] + Math.sin(th) * rad]; }));
    K.shape(ribbon(path, (t) => w / 2 - t * 2), { color: c, kind: 'pole', shadow: 1.5 });
    const leaf = (x, yy, a) => drop(x, yy, 3.6, 9, Math.cos(a), Math.sin(a));
    K.shape([leaf(2, y + 3, 0.3), leaf(-2, y - 1, 3.5)].concat(s.grade >= 3 ? [leaf(-2 * R0 - 1, y + 5, 3.3)] : []).join(' '), { color: '#7CB04A', shadow: 1.2 });
    if (s.grade === 0) lashing(K, y - 4, w, 6); else if (s.grade >= 2) ring(K, y - 3, w, metalOf(s), 4);
    if (s.grade >= 3) gem(K, C[0], C[1], 4, focusCol(s, '#E8C04A'), { shadow: 1.4 });
    return [C[0], C[1], R0 * 0.85];
  } },
  spine: { name: 'Spine staff', material: 'bone', mat: false, note: "the Necromancer's: stacked vertebrae, a horned skull on the end", shaftKind: 'spine', head(K, X) {
    const { s, y, g } = X, r = 11 * g, cy = y + 11 * g;
    const wr = headWear(K, s, 0, cy, r);
    K.shape([-1, 1].map((sg) => ribbon(qcurve([sg * r * 0.55, cy - r * 0.35], [sg * r * 1.85, cy - r * 0.15], [sg * r * 1.65, cy - r * 1.35], 10), (t) => 3.4 * (1 - t) + 0.5)).join(' '), { color: '#D6C8AA', shadow: 1.4 });
    K.shape(skullPath(0, cy, r), { color: '#F2EAD4', shadow: 2.4, mask: wr.mask, decor: skullFace(0, cy, r, '#2E3A2A') + paint(circ(-r * 0.38, cy + r * 0.6, r * 0.13), focusCol(s, '#A8F060')) + paint(circ(r * 0.38, cy + r * 0.6, r * 0.13), focusCol(s, '#A8F060')) });
    headCracks(K, s, 0, cy, r);
    return [0, cy + r * 0.2, r];
  } },
  cradle: { name: 'Light cradle staff', material: 'silver', note: "the Cleric's: a slim staff, a light orb held in a cupped cradle", head(K, X) {
    const { s, y, w, g } = X, r = 10 * g, cy = y + r + 4, m = s.grade >= 1 ? ownMetal(s, '#EBB13C') : TWINE;
    const wr = headWear(K, s, 0, cy, r);
    gem(K, 0, cy, r, focusCol(s, '#FFEFA0'), { mask: wr.mask });
    headCracks(K, s, 0, cy, r);
    let d = rr(0, y, w + 3, 6, 2) + ' ' + [-1, 1].map((sg) => ribbon(qcurve([sg * 1, y + 1], [sg * r * 1.55, cy - r * 0.35], [sg * r * 0.78, cy + r * 0.8], 11), (t) => 2.4 - t * 0.9)).join(' ');
    if (s.grade >= 3) d += ' ' + poly([[0, cy + r + 1], [3, cy + r + 5], [0, cy + r + 10], [-3, cy + r + 5]]);
    K.shape(d, { color: m, shadow: 1.6 });
    return [0, cy, r];
  } },
  totem: { name: 'Totem staff', material: 'wood', note: 'a carved face with spread painted wings at the end', head(K, X) {
    const { s, y, w, g } = X, c = MATERIALS[s.material].c, paintC = s.school === 'none' ? '#2C9C94' : sc(s).c;
    const wr = headWear(K, s, 0, y + 10, 12);
    if (s.grade >= 1) K.shape([-1, 1].map((sg) => blob([[sg * 4, y + 1], [sg * 24 * g, y - 5 * g], [sg * 25 * g, y + 1 * g], [sg * 18 * g, y + 4], [sg * 20 * g, y + 8], [sg * 6, y + 9]], 0.75)).join(' '), { color: paintC, shadow: 1.8, mask: wr.mask, decor: [-1, 1].map((sg) => paint(blob([[sg * 14 * g, y - 1], [sg * 24 * g, y - 4 * g], [sg * 24 * g, y + 1], [sg * 15 * g, y + 3]], 0.8), shade(paintC, 0.75), 0.7)).join('') });
    K.shape(rr(0, y + 9, w + 9, 22 * g, 4.5), { color: shade(c, 0.95), shadow: 2, mask: wr.mask, decor: paint(rr(-3.4, y + 9, 3.6, 3, 1.2), '#2B2230', 0.75) + paint(rr(3.4, y + 9, 3.6, 3, 1.2), '#2B2230', 0.75) + paint(rr(0, y + 15 * g, 7, 2.2, 1), '#2B2230', 0.65) + paint(rr(0, y + 3, w + 9, 3, 1), '#C4473D', 0.9) + paint(poly([[-2.2, y + 9.5], [2.2, y + 9.5], [0, y + 13]]), '#F4ECDC', 0.9) });
    if (s.grade >= 3) K.shape(poly([[0, y + 20 * g], [4.5, y + 25 * g], [0, y + 31 * g], [-4.5, y + 25 * g]]), { color: paintC, shadow: 1.5 });
    headCracks(K, s, 0, y + 10, 8);
    return [0, y + 12, 12];
  } },
  spirit: { name: 'Feathered spirit stick', material: 'wood', note: "the Shaman's: a stick hung with feathers below a painted band", head(K, X) {
    const { s, y, w, g } = X, tip = s.school === 'none' ? '#C8503A' : sc(s).c;
    const n = s.grade >= 3 ? 5 : s.grade >= 1 ? 3 : 2, fans = [0, -24, 24, -46, 46].slice(0, n);
    for (const a of fans.slice().reverse()) {
      const ca = Math.sin(a * R), sa = Math.cos(a * R), L = (a === 0 ? 22 : 18) * g, x1 = ca * L, y1 = y + sa * L;
      K.shape(blob([[0, y + 1], [ca * 5 - sa * 3.4, y + sa * 5 + ca * 3.4], [x1 - sa * 3.4, y1 + ca * 3.4], [x1 + ca * 3, y1 + sa * 3], [x1 + sa * 3.4, y1 - ca * 3.4], [ca * 5 + sa * 3.4, y + sa * 5 - ca * 3.4]], 0.9), { color: '#F2EADA', shadow: 1.6, decor: paint(blob([[x1 - sa * 3.4 - ca * 5, y1 + ca * 3.4 - sa * 5], [x1 + ca * 3.6, y1 + sa * 3.6], [x1 + sa * 3.4 - ca * 5, y1 - ca * 3.4 - sa * 5]], 0.9), tip) });
    }
    K.shape(rr(0, y - 2, w + 3, 8, 2.4), { color: '#2C9C94', kind: 'pole', shadow: 1.5 });
    return [0, y + 12 * g, 10 * g];
  } },
  antler: { name: 'Antler staff', material: 'wood', note: 'a pair of branching antlers bound on the end', head(K, X) {
    const { s, y, w, g } = X, col = '#E2D2B0';
    const wr = headWear(K, s, 0, y + 14, 16);
    let d = '';
    for (const sg of [-1, 1]) {
      const main = qcurve([sg * 2, y + 1], [sg * 10 * g, y + 12 * g], [sg * 21 * g, y + 29 * g], 10);
      d += ' ' + ribbon(main, (t) => 3.4 - t * 1.6);
      for (const [i, L] of [[4, 10], [7, 8]]) { const [px, py] = main[i]; d += ' ' + ribbon([[px, py], [px + sg * L * 0.15 * g, py + L * 0.5 * g], [px - sg * L * 0.3 * g, py + L * g]], (t) => 2.2 - t * 1.1); }
    }
    K.shape(d, { color: col, kind: 'fill', shadow: 1.8, mask: wr.mask });
    if (s.grade === 0) lashing(K, y - 1, w, 7); else K.shape(rr(0, y - 1, w + 4, 8, 2.4), { color: s.grade >= 2 ? metalOf(s) : LEATHER, kind: 'pole', shadow: 1.5 });
    return [0, y + 14 * g, 12 * g];
  } },
  hourglass: { name: 'Hourglass staff', material: 'bronze', note: 'an hourglass in a frame on the end', head(K, X) {
    const { s, y, w, g } = X, m = ownMetal(s, '#B98A40'), cy = y + 16 * g, sand = focusCol(s, '#E3BD68');
    const wr = headWear(K, s, 0, cy, 10 * g);
    const gl = `M ${f(-8 * g)} ${f(y + 5)} L ${f(8 * g)} ${f(y + 5)} C ${f(8 * g)} ${f(cy - 5)} 1.8 ${f(cy - 2)} 1.8 ${f(cy)} C 1.8 ${f(cy + 2)} ${f(8 * g)} ${f(cy + 5)} ${f(8 * g)} ${f(y + 27 * g)} L ${f(-8 * g)} ${f(y + 27 * g)} C ${f(-8 * g)} ${f(cy + 5)} -1.8 ${f(cy + 2)} -1.8 ${f(cy)} C -1.8 ${f(cy - 2)} ${f(-8 * g)} ${f(cy - 5)} ${f(-8 * g)} ${f(y + 5)} Z`;
    K.shape(gl, { color: '#E4F0F2', kind: 'glass', shadow: 1.5, mask: wr.mask, decor: paint(poly([[-5.5 * g, y + 7], [5.5 * g, y + 7], [0, cy - 1]]), sand) + paint(blob([[-7.5 * g, y + 27 * g], [7.5 * g, y + 27 * g], [3 * g, y + 21 * g], [-3 * g, y + 21 * g]], 0.7), sand) });
    K.shape(rr(0, y + 3, 23 * g, 4.5, 1.8) + ' ' + rr(0, y + 29 * g, 23 * g, 4.5, 1.8) + ' ' + [-1, 1].map((sg) => rr(sg * 10.2 * g, cy, 2.8, 26 * g, 1.2)).join(' ') + ' ' + rr(0, y, w + 3, 6, 2), { color: m, shadow: 1.6 });
    headCracks(K, s, 0, cy, 8 * g);
    return [0, cy, 10 * g];
  } },
  thorns: { name: 'Thorned staff', material: 'blackthorn', note: 'a knot of barbed thorns clutching a red stone', head(K, X) {
    const { s, y, g } = X, r = 8 * g, cy = y + r + 4, c = MATERIALS[s.material].c;
    const thorns = [[-160, 12], [-115, 15], [-65, 15], [-20, 12], [30, 11], [150, 11], [90, 9]].map(([a, L]) => { const ca = Math.cos(a * R), sa = Math.sin(a * R); return ribbon([[ca * r * 0.4, cy + sa * r * 0.4], [ca * (r + L * 0.6 * g) + sa * 2, cy + sa * (r + L * 0.6 * g) - ca * 2], [ca * (r + L * g), cy + sa * (r + L * g)]], (t) => 2.6 * (1 - t) + 0.25); }).join(' ');
    K.shape(thorns, { color: c, kind: 'pole', shadow: 1.5 });
    const wr = headWear(K, s, 0, cy, r);
    gem(K, 0, cy, r, focusCol(s, '#D8283A'), { mask: wr.mask });
    headCracks(K, s, 0, cy, r);
    K.shape([-1, 1].map((sg) => ribbon(qcurve([sg * r * 0.9, cy - r * 0.9], [sg * r * 1.25, cy - r * 0.1], [sg * r * 0.55, cy + r * 0.45], 8), (t) => 2 - t * 1.4)).join(' '), { color: c, kind: 'pole', shadow: 1.4 });
    return [0, cy, r];
  } },
  alembic: { name: 'Alembic staff', material: 'copper', note: 'a glass bulb of brew on the end, a bent spout off it', head(K, X) {
    const { s, y, w, g } = X, r = 11 * g, cy = y + r + 5, m = ownMetal(s, '#CF8148'), col = focusCol(s, '#8FE05A');
    const wr = headWear(K, s, 0, cy, r);
    K.shape(circ(0, cy, r) + ' ' + ribbon([[r * 0.5, cy - r * 0.6], [r * 1.35, cy - r * 0.95], [r * 1.85, cy - r * 0.35]], (t) => 2 - t * 0.5), { color: '#E6F2F2', kind: 'glass', shadow: 2.2, mask: wr.mask, decor: paint(`M ${f(-r)} ${f(cy + r * 0.05)} Q 0 ${f(cy + r * 0.28)} ${f(r)} ${f(cy + r * 0.05)} L ${f(r)} ${f(cy + r)} L ${f(-r)} ${f(cy + r)} Z`, col, 0.92) + paint(ell(-r * 0.4, cy - r * 0.45, r * 0.24, r * 0.15), '#FFFFFF', 0.5) });
    headCracks(K, s, 0, cy, r);
    K.shape(settingPath({ grade: Math.max(2, Math.min(3, s.grade)) }, y, w, 0, cy, r, { deep: 0.62, reach: 0.3 }), { color: m, shadow: 1.6 });
    return [0, cy, r];
  } },
  tentacle: { name: 'Tentacle staff', material: 'obsidian', note: 'the end twists into a curling feeler round an eye', head(K, X) {
    const { s, y, w, g } = X, col = '#7A5A8A', r = 8 * g;
    const R0 = 15 * g, C = [R0, y + 2];
    const sp = Array.from({ length: 22 }, (_, i) => { const t = i / 21, th = Math.PI - t * Math.PI * 2.05, rad = R0 * (1 - t * 0.66); return [C[0] + Math.cos(th) * rad, C[1] + Math.sin(th) * rad]; });
    const path = [[0, y - 6]].concat(sp), ex = C[0], cy = C[1], wr = headWear(K, s, ex, cy, r);
    K.shape(ribbon(path, (t) => w / 2 + 1 - t * 3.6), { color: col, kind: 'pole', shadow: 1.6, decor: path.filter((_, i) => i % 4 === 2).map(([x, yy]) => paint(circ(x + 1.2, yy, 1.4), '#C8A8D2', 0.75)).join('') });
    K.shape(ell(ex, cy, r * 0.82, r * 0.62), { color: '#F2EDD6', shadow: 1.6, side: false, mask: wr.mask, decor: paint(circ(ex, cy, r * 0.38), focusCol(s, '#52C9AE')) + paint(ell(ex, cy, r * 0.09, r * 0.32), '#140A18') });
    headCracks(K, s, ex, cy, r);
    if (s.grade === 0) lashing(K, y - 4, w, 6); else if (s.grade >= 2) ring(K, y - 4, w, metalOf(s), 4);
    return [ex, cy, r];
  } },
};

// held things with no long shaft. Their own frame: origin = the fist.
function orbBody(K, X, kind) {
  const { s, g } = X, r = 13 * g, cx = 0, cy = 13, m = ownMetal(s, '#B98A40');
  K.to('over'); // on the open hand
  const wr = headWear(K, s, cx, cy, r);
  const col = kind === 'smoke' ? (s.school === 'none' ? '#5A4A6A' : shade(sc(s).c, 0.55)) : focusCol(s, '#8ED8F0');
  if (kind === 'claw') K.shape(rr(0, 3, 6, 10, 2), { color: m, kind: 'pole', shadow: 1.2 });
  if (kind === 'ringed') K.shape(`${ell(cx, cy + 1, r * 1.62, r * 0.62)} ${hole(ell(cx, cy + 1, r * 1.32, r * 0.42))}`, { color: m, shadow: 1.6, rule: 'evenodd' });
  gem(K, cx, cy, r, col, { mask: wr.mask, decor: kind === 'smoke' ? paint(blob([[cx - r * 0.7, cy + r * 0.2], [cx - r * 0.2, cy - r * 0.35], [cx + r * 0.3, cy - r * 0.05], [cx + r * 0.65, cy + r * 0.45], [cx + r * 0.1, cy + r * 0.25], [cx - r * 0.3, cy + r * 0.5]], 0.9), '#B8A8C8', 0.45) : '' });
  headCracks(K, s, cx, cy, r);
  if (kind === 'ringed') K.shape(`M ${f(cx - r * 1.62)} ${f(cy + 1)} A ${f(r * 1.62)} ${f(r * 0.62)} 0 0 0 ${f(cx + r * 1.62)} ${f(cy + 1)} L ${f(cx + r * 1.32)} ${f(cy + 1)} A ${f(r * 1.32)} ${f(r * 0.42)} 0 0 1 ${f(cx - r * 1.32)} ${f(cy + 1)} Z`, { color: m, shadow: 1.6 });
  if (kind === 'claw') K.shape([-1, 0, 1].map((sg) => ribbon(qcurve([sg * 2, 6], [cx + sg * r * 1.15, cy - r * 0.3], [cx + sg * r * 0.72, cy + r * (sg ? 0.5 : -0.55)], 9), (t) => 2.5 - t * 1.1)).join(' ') + ' ' + rr(0, 5, 9, 5, 2), { color: m, shadow: 1.6 });
  if (kind === 'caged') K.shape([0, 90].map((a) => `${ell(cx, cy, a ? r * 1.06 : r * 0.34, r * 1.06)} ${hole(ell(cx, cy, a ? r * 1.06 - 2 : r * 0.34 - 2, r * 1.06 - 2))}`).join(' ') + ` ${ell(cx, cy, r * 1.06, r * 0.34)} ${hole(ell(cx, cy, r * 1.06 - 2, r * 0.34 - 2))}`, { color: m, shadow: 1.4, rule: 'evenodd', mask: wr.mask });
  if (kind === 'shards') { // shards grown up round the ball's back like a crown (attached, not floating)
    const sc2 = light(col, 1.04);
    for (const a of [-150, -105, -75, -30]) { const ca = Math.cos(a * R), sa = Math.sin(a * R); crystal(K, cx + ca * r * 0.7, cy + sa * r * 0.7, 6, 11 * g, sc2, { a: a - 90, shadow: 1.6 }); }
  }
  return [cx, cy, r];
}
FORMS.orb = {
  glass: { name: 'Glass orb', mat: false, note: 'a plain glass ball resting in the open hand', head(K, X) { return orbBody(K, X, 'glass'); } },
  claw: { name: 'Orb in a claw', material: 'bronze', note: 'the ball held in a metal claw on a short stem', head(K, X) { return orbBody(K, X, 'claw'); } },
  ringed: { name: 'Ringed orb', material: 'silver', note: 'a ball with a ring round it like a little planet', head(K, X) { return orbBody(K, X, 'ringed'); } },
  caged: { name: 'Caged orb', material: 'iron', note: 'a ball shut in a cage of bands', head(K, X) { return orbBody(K, X, 'caged'); } },
  shards: { name: 'Shard orb', mat: false, note: 'a ball with crystal shards grown up round its back', head(K, X) { return orbBody(K, X, 'shards'); } },
  smoke: { name: 'Smoke orb', mat: false, idle: 'smoke', note: 'a dark ball with smoke curling inside, leaking out', head(K, X) { return orbBody(K, X, 'smoke'); } },
};

// a book from above. The fist holds it by its top edge (thumb over the cover), the book running forward from it.
const COVERS = { none: '#8A3A34', fire: '#A8402A', frost: '#4A6E98', water: '#2E6E8A', earth: '#7A5A3A', air: '#6A9A9A', storm: '#3A4A8A', plant: '#4E7A3A', radiant: '#E8DEC4', dark: '#3A2E40', alchemy: '#7A3A6A', hex: '#5A3A7A', occult: '#5A1A2E', eldritch: '#3A5A58', blood: '#6A1A22', mind: '#5A4A8A', nature: '#5A6A3A' };
function bookmark(K, x, y, col = '#D8A83A', len = 12) { // a flat ribbon out of the page block, a notched end
  K.shape(poly([[x - 1.9, y - 3], [x + 1.9, y - 3], [x + 2.3, y + len], [x, y + len - 2.6], [x - 1.5, y + len]]), { color: col, shadow: 1, side: false });
}
function book(K, X, kind) {
  const { s, g } = X, W = 30 * g, H = 38 * g, cx = 0, cy = H / 2 - 3, cover = kind === 'eyebook' ? '#8A8478' : COVERS[s.school], m = ownMetal(s, metalOf({ ...s, grade: Math.max(2, s.grade) }));
  const page = '#F2EAD6', wr = headWear(K, s, cx, cy, W * 0.5);
  if (kind === 'open') { // open on the palm: two page blocks sloping down to the gutter, the covers' edges round them
    K.to('over');
    const cy2 = cy + 4;
    K.shape(blob([[cx - W * 1.0, cy2 - H / 2 + 1], [cx, cy2 - H / 2 + 3], [cx + W * 1.0, cy2 - H / 2 + 1], [cx + W * 1.03, cy2 + H / 2], [cx, cy2 + H / 2 + 2.5], [cx - W * 1.03, cy2 + H / 2]], 0.3), { color: cover, shadow: 3, mask: wr.mask });
    const pg = (sg) => blob([[cx + sg * 0.6, cy2 - H / 2 + 3], [cx + sg * W * 0.5, cy2 - H / 2 + 0.5], [cx + sg * W * 0.93, cy2 - H / 2 + 2], [cx + sg * W * 0.94, cy2 + H / 2 - 2], [cx + sg * W * 0.5, cy2 + H / 2 - 3.5], [cx + sg * 0.6, cy2 + H / 2 - 1]], 0.35);
    for (const sg of [-1, 1]) K.shape(pg(sg), { color: page, shadow: 1.2, side: sg > 0, mask: wr.mask, decor: Array.from({ length: 4 }, (_, i) => paintLine([[cx + sg * 5, cy2 - H / 2 + 9 + i * 6.5 * g], [cx + sg * (W * 0.78 - (i === 3 ? 9 : 0)), cy2 - H / 2 + 8.5 + i * 6.5 * g]], '#9A8A78', 1.6, 0.5)).join('') + paint(rr(cx + sg * W * 0.06, cy2, W * 0.12, H, 2), '#B8A88E', 0.35) + (s.school !== 'none' && sg < 0 ? paint(softStar(cx - W * 0.48, cy2 + H * 0.2, 6, 5.5, 2.6), sc(s).c, 0.9) : '') });
    if (s.grade >= 2) bookmark(K, cx + 0.4, cy2 + H / 2 - 4, '#C4473D', 11);
    headCracks(K, s, cx, cy2, W * 0.5);
    return [cx, cy2, W * 0.6];
  }
  if (kind === 'scroll') {
    const L = 46 * g;
    K.shape(rr(cx, cy + 4, L * 0.7, 22 * g, 2), { color: page, shadow: 2.5, decor: Array.from({ length: 3 }, (_, i) => paintLine([[cx - L * 0.26, cy - 2 * g + i * 5.5 * g], [cx + L * 0.24, cy - 2 * g + i * 5.5 * g]], '#9A8A78', 1.5, 0.5)).join('') + (s.school !== 'none' ? paint(softStar(cx, cy + 4, 5, 6, 2.8), sc(s).c, 0.85) : '') });
    for (const sg of [-1, 1]) K.shape(rr(cx + sg * L * 0.38, cy + 4, 7.5, 27 * g, 3.6) + (s.grade >= 2 ? ' ' + [-1, 1].map((e) => circ(cx + sg * L * 0.38, cy + 4 + e * 14.5 * g, 3)).join(' ') : ''), { color: light(page, 0.95), kind: 'pole', shadow: 2 });
    if (s.grade >= 3) K.shape(circ(cx, cy + 15 * g, 4.2), { color: '#C4473D', shadow: 1.4 });
    return [cx, cy + 4, 14];
  }
  // a closed book: the page block showing along the open edges, the cover, the spine down the left edge (rounded, two raised
  // bands where the cords run under the leather), a ribbon bookmark out of the front edge
  const th = kind === 'strapped' || kind === 'chained' || kind === 'herbal' ? 4.4 : 3.2;
  if (kind === 'herbal') K.shape([[W * 0.5, -H * 0.15, 0.2], [W * 0.52, H * 0.18, -0.15], [W * 0.18, H * 0.52, 1.4]].map(([x, yy, a]) => drop(cx + x, cy + yy, 4, 10, Math.cos(a), Math.sin(a))).join(' '), { color: '#7CB04A', shadow: 1.4 });
  K.shape(rr(cx + th * 0.5, cy + th * 0.5, W, H, 3), { color: page, shadow: 3, mask: wr.mask, decor: paintLine([[cx + W / 2 + th * 0.5 - 1.6, cy - H / 2 + 4], [cx + W / 2 + th * 0.5 - 1.6, cy + H / 2]], '#BFB298', 1.2, 0.8) });
  if (s.grade >= 1 && kind !== 'chained') bookmark(K, cx + W * 0.22, cy + H / 2 + 1, s.grade >= 3 ? '#E8C04A' : '#C4473D', 10);
  K.shape(rr(cx, cy, W, H, 3), { color: cover, shadow: 1.5, mask: wr.mask, decor: kind === 'eyebook' ? paintLine([[cx - W * 0.3, cy - H * 0.32], [cx - W * 0.12, cy - H * 0.2], [cx - W * 0.16, cy - H * 0.05]], shade(cover, 0.65), 1.4, 0.7) : '' });
  K.shape(rr(cx - W / 2 + 2.4, cy, 6.5, H + 1.6, 3) + ' ' + [-0.22, 0.22].map((t) => rr(cx - W / 2 + 2.4, cy + H * t, 8, 3.4, 1.6)).join(' '), { color: shade(cover, 0.82), kind: 'pole', shadow: 1.2, mask: wr.mask });
  const mx = cx + 2.5, my = cy;
  if (kind === 'eyebook') K.shape(ell(mx, my, 8 * g, 5.4 * g), { color: '#F2EDD6', shadow: 1, side: false, decor: paint(circ(mx, my, 3.4 * g), focusCol(s, '#52C9AE')) + paint(ell(mx, my, 0.9, 3 * g), '#140A18') });
  else if (kind === 'grimoire' || kind === 'chained') K.raw(paint(softStar(mx, my, 5, 8.5 * g, 3.8 * g, 0), kind === 'chained' ? m : focusCol(s, '#E8C04A'), 0.95));
  else K.raw(paint(rr(mx, my - 2, W * 0.46, H * 0.3, 2), s.school === 'none' ? light(cover, 1.28) : sc(s).c, 0.9));
  if (kind === 'grimoire' || kind === 'chained' || s.grade >= 3) K.shape([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => poly([[cx + sx * (W / 2 + 0.6), cy + sy * (H / 2 + 0.6)], [cx + sx * (W / 2 - 8), cy + sy * (H / 2 + 0.6)], [cx + sx * (W / 2 + 0.6), cy + sy * (H / 2 - 8)]])).join(' '), { color: m, shadow: 1.2 });
  if (kind === 'strapped') K.shape(rr(cx + 1, cy + H * 0.2, W + 4, 5.5, 1.6) + ' ' + rr(cx + W / 2 + 0.5, cy + H * 0.2, 6, 8, 1.6), { color: LEATHER, kind: 'fill', shadow: 1.4, decor: paint(rr(cx + W / 2 + 0.5, cy + H * 0.2, 4, 5.5, 1), metalOf({ ...s, grade: Math.max(2, s.grade) })) });
  if (kind === 'grimoire') K.shape(rr(cx + W / 2 + 1.6, cy, 6.5, 10, 2), { color: m, shadow: 1.4, decor: paint(circ(cx + W / 2 + 1.6, cy - 1, 1.3), '#2B2230') });
  if (kind === 'chained') K.shape(Array.from({ length: 4 }, (_, i) => { const x = cx - W / 2 + 4 - i * 0.8, yy = cy - H / 2 + 2 - i * 5.6; return i % 2 ? `${ell(x, yy, 2, 3.8)} ${hole(ell(x, yy, 0.6, 2.2))}` : `${ell(x, yy, 3.4, 2.8)} ${hole(ell(x, yy, 1.8, 1.2))}`; }).join(' '), { color: m, shadow: 1.4, rule: 'evenodd' });
  headCracks(K, s, cx, cy, W * 0.4);
  return [cx, cy, W * 0.55];
}
FORMS.tome = {
  book: { name: 'Plain book', mat: false, note: 'a closed book, a plain cloth cover', head(K, X) { return book(K, X, 'book'); } },
  strapped: { name: 'Strapped tome', mat: false, note: 'a thick tome with a strap and buckle round it', head(K, X) { return book(K, X, 'strapped'); } },
  grimoire: { name: 'Grimoire', material: 'iron', note: 'metal corners, a lock, a sigil on the cover', head(K, X) { return book(K, X, 'grimoire'); } },
  open: { name: 'Open book', mat: false, note: 'held open on the palm, the pages showing', head(K, X) { return book(K, X, 'open'); } },
  chained: { name: 'Chained grimoire', material: 'iron', note: 'a heavy book on a chain', head(K, X) { return book(K, X, 'chained'); } },
  herbal: { name: 'Herbal', mat: false, note: 'a fat book stuffed with pressed leaves', head(K, X) { return book(K, X, 'herbal'); } },
  scroll: { name: 'Scroll', mat: false, note: 'a scroll unrolled between its two rolls', head(K, X) { return book(K, X, 'scroll'); } },
  eyebook: { name: 'Bound eye book', mat: false, note: 'a book in grey hide with an eye set in the cover', head(K, X) { return book(K, X, 'eyebook'); } },
};

FORMS.fetish = {
  bundle: { name: 'Feather bundle', material: 'wood', note: 'feathers and a bone tied to a short stick', head(K, X) {
    const { y, g } = X;
    for (const [a, L, col] of [[-24, 17, '#F2EEE4'], [24, 16, '#F2EEE4'], [0, 21, '#4A4A56']]) { const ca = Math.sin(a * R), sa = Math.cos(a * R), x1 = ca * L * g, y1 = y + sa * L * g; K.shape(blob([[0, y], [x1 * 0.5 - sa * 3.6, (y + y1) / 2 + ca * 3.6], [x1, y1], [x1 * 0.5 + sa * 3.6, (y + y1) / 2 - ca * 3.6]], 0.9), { color: col, shadow: 1.6 }); }
    K.shape(blob([[-3.6, y + 6], [3.6, y + 6], [2.4, y + 10], [3.8, y + 14], [0, y + 13], [-3.8, y + 14], [-2.4, y + 10]], 0.7), { color: '#ECE2C8', shadow: 1.4 });
    lashing(K, y - 1, 5.5, 7);
    return [0, y + 11, 9];
  } },
  doll: { name: 'Hex poppet', mat: false, shaftless: true, note: 'a stitched sackcloth doll, two pins in it', head(K, X) {
    // bigger and plainer (the designer: "Too small. Too much detail"): a round head, a body, four stubby limbs, X eyes
    const { s, g } = X, col = '#C9B28A', cy = 15 * g;
    const body = circ(0, cy + 2 * g, 9 * g) + ' ' + rr(0, cy + 15 * g, 14 * g, 15 * g, 5 * g) + ' ' + [-1, 1].map((sg) => ribbon([[sg * 5 * g, cy + 11 * g], [sg * 12 * g, cy + 14 * g]], () => 3.2 * g)).join(' ') + ' ' + [-1, 1].map((sg) => ribbon([[sg * 3.6 * g, cy + 20 * g], [sg * 5 * g, cy + 27 * g]], () => 3.2 * g)).join(' ');
    const x = (px, py) => paintLine([[px - 2 * g, py - 2 * g], [px + 2 * g, py + 2 * g]], '#3A2A2A', 1.5, 0.9) + paintLine([[px - 2 * g, py + 2 * g], [px + 2 * g, py - 2 * g]], '#3A2A2A', 1.5, 0.9);
    K.shape(body, { color: col, shadow: 2.2, decor: x(-3.4 * g, cy + 3 * g) + x(3.4 * g, cy + 3 * g) + paintLine([[0, cy + 9 * g], [0, cy + 21 * g]], '#7A6248', 1.3, 0.7) + (s.grade >= 2 ? paint(rr(0, cy + 13 * g, 14 * g, 3 * g, 1), s.school === 'none' ? '#5A3A6A' : sc(s).c, 0.9) : '') });
    for (const [px, py, a, c] of [[3 * g, cy + 16 * g, -35, '#C4473D'], [-4 * g, cy - 1 * g, -150, '#3A6AB0']]) { const ex = px + Math.cos(a * R) * 10, ey = py + Math.sin(a * R) * 10; K.shape(band([[px, py], [ex, ey]], 0.8), { color: '#B8BEC8', shadow: 1, side: false }); K.shape(circ(ex, ey, 2.6), { color: c, shadow: 1, side: false }); }
    return [0, cy + 8, 12];
  } },
  rattle: { name: 'Gourd rattle', material: 'wood', note: 'a dried gourd on a handle, painted, seeds inside', head(K, X) {
    const { s, y, g } = X, r = 10 * g, cy = y + r, paintC = s.school === 'none' ? '#C4473D' : sc(s).c;
    const wr = headWear(K, s, 0, cy, r);
    K.shape(ell(0, cy, r * 0.92, r) + ' ' + rr(0, y - 1, 6, 6, 2), { color: '#D8A85A', shadow: 2.2, mask: wr.mask, decor: paint(`M ${f(-r)} ${f(cy - 1.6)} Q 0 ${f(cy + 3)} ${f(r)} ${f(cy - 1.6)} L ${f(r)} ${f(cy + 1.6)} Q 0 ${f(cy + 6.2)} ${f(-r)} ${f(cy + 1.6)} Z`, paintC, 0.9) + paint(poly([[-3.2, cy - r * 0.62], [3.2, cy - r * 0.62], [0, cy - r * 0.15]]), paintC) });
    if (s.grade === 0) lashing(K, y - 2, 5.5, 6); else if (s.grade >= 2) ring(K, y - 2, 5.5, metalOf(s), 3);
    if (s.grade >= 3) K.shape([-1, 1].map((sg) => blob([[sg * r * 0.8, cy + 2], [sg * (r + 8), cy + 6], [sg * (r + 7), cy + 9.5], [sg * r * 0.7, cy + 6]], 0.9)).join(' '), { color: '#F2EEE4', shadow: 1.4 });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  mask: { name: 'Mask on a stick', material: 'wood', note: 'a small carved face held up on a stick', head(K, X) {
    const { s, y, g } = X, r = 11 * g, cy = y + r + 1, c = s.school === 'none' ? '#E2C89A' : mixc('#E2C89A', sc(s).c, 0.4);
    const wr = headWear(K, s, 0, cy, r);
    K.shape(blob([[0, cy - r], [r * 0.8, cy - r * 0.8], [r, cy], [r * 0.7, cy + r * 0.8], [0, cy + r * 1.15], [-r * 0.7, cy + r * 0.8], [-r, cy], [-r * 0.8, cy - r * 0.8]], 0.85), { color: c, shadow: 2.2, mask: wr.mask, decor: paint(ell(-r * 0.38, cy - r * 0.02, r * 0.21, r * 0.14), '#2B2230') + paint(ell(r * 0.38, cy - r * 0.02, r * 0.21, r * 0.14), '#2B2230') + paint(rr(0, cy + r * 0.55, r * 0.5, r * 0.15, 0.6), '#2B2230', 0.8) + paint(poly([[-r * 0.7, cy - r * 0.5], [-r * 0.12, cy - r * 0.36], [-r * 0.12, cy - r * 0.24], [-r * 0.7, cy - r * 0.34]]), '#C4473D', 0.85) + paint(poly([[r * 0.7, cy - r * 0.5], [r * 0.12, cy - r * 0.36], [r * 0.12, cy - r * 0.24], [r * 0.7, cy - r * 0.34]]), '#C4473D', 0.85) });
    if (s.grade >= 2) K.shape([-1, 1].map((sg) => drop(sg * r * 0.78, cy + r * 0.72, 2.2, 7, sg * 0.45, 0.9)).join(' '), { color: s.grade >= 3 ? '#2C9C94' : '#F2EEE4', shadow: 1.3 });
    headCracks(K, s, 0, cy, r);
    return [0, cy, r];
  } },
  idol: { name: 'Little idol', material: 'stone', shaftless: true, note: 'a squat carved figure held in the fist', head(K, X) {
    const { s, g } = X, c = MATERIALS[s.material].c, cy = 14 * g;
    const wr = headWear(K, s, 0, cy, 10);
    K.shape(blob([[0, cy - 13 * g], [7 * g, cy - 10 * g], [9 * g, cy - 2 * g], [10 * g, cy + 8 * g], [6 * g, cy + 13 * g], [-6 * g, cy + 13 * g], [-10 * g, cy + 8 * g], [-9 * g, cy - 2 * g], [-7 * g, cy - 10 * g]], 0.8) + ' ' + [-1, 1].map((sg) => ell(sg * 8.5 * g, cy + 6 * g, 3.2 * g, 4.4 * g)).join(' '), { color: c, shadow: 2.2, mask: wr.mask, decor: paint(circ(-3.2 * g, cy + 3 * g, 1.9 * g), focusCol(s, '#2B2230')) + paint(circ(3.2 * g, cy + 3 * g, 1.9 * g), focusCol(s, '#2B2230')) + paint(rr(0, cy + 8 * g, 5 * g, 1.6 * g, 0.8), shade(c, 0.6), 0.8) });
    headCracks(K, s, 0, cy, 10 * g);
    if (s.grade >= 3) K.shape(rr(0, cy - 10 * g, 11 * g, 3.4, 1.4), { color: metalOf(s), shadow: 1 });
    return [0, cy, 10 * g];
  } },
};

// a censer: a pot hung on a short chain from the fist (the designer: REDO, none of them). The smoke, and the lantern's flame,
// are effects (fx-touch: idle 'smoke' / 'candle'), not painted on.
function chain(K, y0, y1, col) { // chunky links, alternately flat and edge-on
  const n = Math.max(2, Math.round((y1 - y0) / 5.5)), step = (y1 - y0) / n;
  K.shape(Array.from({ length: n }, (_, i) => { const yy = y0 + step * (i + 0.5); return i % 2 ? rr(0, yy, 2.4, step + 2.6, 1.2) : `${ell(0, yy, 3.2, step / 2 + 1.4)} ${hole(ell(0, yy, 1.4, step / 2 - 0.6))}`; }).join(' '), { color: col, shadow: 1.2, rule: 'evenodd' });
}
function censer(K, X, kind) {
  const { s, g } = X, m = ownMetal(s, kind === 'skull' ? '#8A8478' : '#B98A40'), r = 11.5 * g, cy = 19 + r;
  chain(K, 1, cy - r + 1, kind === 'skull' ? '#8A8A92' : shade(m, 0.95));
  const wr = headWear(K, s, 0, cy, r);
  if (kind === 'thurible') { // a round pot, its domed lid pierced (painted holes), a knob on top
    K.shape(circ(0, cy, r), { color: m, shadow: 2.5, mask: wr.mask, decor: paint(circ(0, cy, r * 0.74), shade(m, 0.85), 0.6) + [[-0.4, -0.25], [0.32, -0.38], [0.42, 0.25], [-0.25, 0.42], [0.02, 0.05]].map(([dx, dy]) => paint(circ(r * dx, cy + r * dy, r * 0.1), shade(m, 0.38), 0.85)).join('') });
    K.shape(circ(0, cy - r * 0.92, 3.2) + (s.grade >= 3 ? ' ' + `${circ(0, cy, r + 2.6)} ${hole(circ(0, cy, r + 0.3))}` : ''), { color: light(m, 1.04), shadow: 1.4, rule: s.grade >= 3 ? 'evenodd' : null });
  } else if (kind === 'lantern') { // a square lantern: a frame, dark glass panes (the candle inside is an effect)
    K.shape(rr(0, cy, r * 1.75, r * 1.95, 3.2), { color: m, shadow: 2.5, mask: wr.mask, decor: [-1, 1].map((sx) => [-1, 1].map((sy) => paint(rr(sx * r * 0.38, cy + sy * r * 0.42, r * 0.58, r * 0.66, 1.4), '#7A5A3A', 0.85)).join('')).join('') });
    K.shape(poly([[-r * 0.62, cy - r * 0.97], [r * 0.62, cy - r * 0.97], [0, cy - r * 1.55]]) + (s.grade >= 3 ? ' ' + [-1, 1].map((sg) => poly([[sg * r * 0.88, cy + r * 0.98], [sg * r * 0.5, cy + r * 0.98], [sg * r * 0.7, cy + r * 1.4]])).join(' ') : ''), { color: m, shadow: 1.3 });
  } else { // a skull hung by its crown
    K.shape(skullPath(0, cy - 2, r), { color: '#EDE4CC', shadow: 2.4, mask: wr.mask, decor: skullFace(0, cy - 2, r) });
    if (s.grade >= 2) K.shape(rr(0, cy - r * 0.95, r * 0.9, 4.2, 1.6), { color: metalOf(s), shadow: 1.2 });
  }
  headCracks(K, s, 0, cy, r);
  return kind === 'skull' ? [0, cy + r * 0.45, r] : [0, cy, r];
}
FORMS.censer = {
  thurible: { name: 'Thurible', material: 'bronze', idle: 'smoke', note: 'a round pierced pot on a chain, incense smoke rising', head(K, X) { return censer(K, X, 'thurible'); } },
  lantern: { name: 'Lantern censer', material: 'iron', idle: 'candle', note: 'a square lantern on a chain, a candle burning inside', head(K, X) { return censer(K, X, 'lantern'); } },
  skull: { name: 'Skull censer', material: 'bone', mat: false, idle: 'smoke', note: 'a skull hung on a chain, smoke out of its eyes', head(K, X) { return censer(K, X, 'skull'); } },
};

function symbolHead(K, X, kind) {
  const { s, y, w, g } = X, m = ownMetal(s, '#EBB13C'), r = 11 * g, cy = y + r + 1;
  const wr = headWear(K, s, 0, cy, r), o = { color: m, shadow: 2.3, mask: wr.mask };
  const neck = rr(0, y - 1, w + 3, 6, 2);
  if (s.grade <= 1) rough(K, s, y, w);
  if (kind === 'sun') K.shape(neck + ' ' + blob(starPts(0, cy, 8, r * 1.42, r * 0.9), 0.55), { ...o, decor: paint(circ(0, cy, r * 0.6), light(m, 1.12)) + (s.school !== 'none' ? paint(circ(0, cy, r * 0.3), sc(s).c) : '') });
  if (kind === 'moon') { const d = r * 0.45, rb = r * 0.82, xi = (d * d + r * r - rb * rb) / (2 * d), yi = Math.sqrt(r * r - xi * xi); K.shape(neck + ' ' + `M ${f(xi)} ${f(cy - yi)} A ${f(r)} ${f(r)} 0 1 0 ${f(xi)} ${f(cy + yi)} A ${f(rb)} ${f(rb)} 0 1 1 ${f(xi)} ${f(cy - yi)} Z`, { ...o, decor: paint(circ(-r * 0.62, cy, r * 0.16), focusCol(s, light(m, 1.25))) }); } // a crescent opening to the side
  if (kind === 'star') K.shape(neck + ' ' + softStar(0, cy, 8, r * 1.3, r * 0.55), { ...o, decor: paint(circ(0, cy, r * 0.3), focusCol(s, light(m, 1.2))) });
  if (kind === 'wheel') K.shape(neck + ' ' + `${circ(0, cy, r)} ${hole(circ(0, cy, r * 0.74))} ` + [0, 60, 120].map((a) => band([[Math.cos(a * R) * r * 0.8, cy + Math.sin(a * R) * r * 0.8], [-Math.cos(a * R) * r * 0.8, cy - Math.sin(a * R) * r * 0.8]], 1.5)).join(' ') + ' ' + circ(0, cy, r * 0.28), { ...o, decor: s.school !== 'none' ? paint(circ(0, cy, r * 0.18), sc(s).c) : '' });
  if (kind === 'hand') K.shape(neck + ' ' + blob([[-r * 0.6, cy - r * 0.4], [-r * 0.95, cy + r * 0.3], [-r * 0.7, cy + r * 1.1], [-r * 0.3, cy + r * 1.45], [r * 0.3, cy + r * 1.45], [r * 0.7, cy + r * 1.1], [r * 0.95, cy + r * 0.3], [r * 0.6, cy - r * 0.4], [0, cy - r * 0.7]], 0.7), { ...o, decor: paint(ell(0, cy + r * 0.35, r * 0.42, r * 0.27), '#F2EDD6') + paint(circ(0, cy + r * 0.35, r * 0.17), focusCol(s, '#3F7FE0')) + [-0.38, 0, 0.38].map((x) => paint(rr(r * x, cy + r * 1.1, r * 0.08, r * 0.5, 0.5), shade(m, 0.65), 0.6)).join('') });
  headCracks(K, s, 0, cy, r);
  if (s.grade >= 3) K.shape(settingPath({ grade: 2 }, y, w, 0, cy - r * 0.72, r * 0.35, { deep: 0.3 }), { color: shade(m, 0.92), shadow: 1.4 });
  return [0, kind === 'hand' ? cy + r * 0.35 : cy, r];
}
FORMS.symbol = {
  sun: { name: 'Sun disc', material: 'gold', note: 'a sun disc with rays on a short handle', head(K, X) { return symbolHead(K, X, 'sun'); } },
  moon: { name: 'Crescent', material: 'silver', note: 'a crescent moon held up', head(K, X) { return symbolHead(K, X, 'moon'); } },
  star: { name: 'Star of eight', material: 'gold', note: 'an eight-pointed star', head(K, X) { return symbolHead(K, X, 'star'); } },
  wheel: { name: 'Wheel', material: 'bronze', note: 'a spoked wheel in a ring', head(K, X) { return symbolHead(K, X, 'wheel'); } },
  hand: { name: 'Open hand', material: 'silver', note: 'an open hand with an eye in the palm', head(K, X) { return symbolHead(K, X, 'hand'); } },
};

function flaskBody(K, X, kind) {
  const { s, g } = X, liq = focusCol(s, '#8FE05A'), glass = '#E6F2F2';
  const neck = (y0, y1, w) => K.shape(rr(0, (y0 + y1) / 2, w, y1 - y0, 1.8), { color: glass, kind: 'pole', shadow: 1.2 });
  const cork = (y, w) => K.shape(rr(0, y, w + 1.8, 6.5, 2), { color: '#B08050', kind: 'pole', shadow: 1.2 });
  const liquid = (d, cy, r) => paint(d, liq, 0.92) + paint(ell(-r * 0.4, cy - r * 0.42, r * 0.22, r * 0.13), '#FFFFFF', 0.5);
  let cy, r;
  if (kind === 'vial') {
    cork(-6, 6.5); const L = 36 * g; cy = L * 0.6; r = 6;
    K.shape(rr(0, L / 2, 9, L, 4.5), { color: glass, kind: 'glass', shadow: 2.2, decor: liquid(rr(0, L * 0.68, 9, L * 0.64, 4.5), cy, 6) });
  } else if (kind === 'cone') {
    neck(-6, 9, 7); cork(-7, 7); cy = 20 * g; r = 12 * g;
    K.shape(`M -3.5 5 L 3.5 5 L ${f(r)} ${f(cy + r * 0.55)} Q ${f(r)} ${f(cy + r * 0.82)} ${f(r * 0.7)} ${f(cy + r * 0.82)} L ${f(-r * 0.7)} ${f(cy + r * 0.82)} Q ${f(-r)} ${f(cy + r * 0.82)} ${f(-r)} ${f(cy + r * 0.55)} Z`, { color: glass, kind: 'glass', shadow: 2.4, decor: liquid(`M ${f(-r * 0.62)} ${f(cy)} L ${f(r * 0.62)} ${f(cy)} L ${f(r)} ${f(cy + r)} L ${f(-r)} ${f(cy + r)} Z`, cy, r) });
  } else if (kind === 'bottle') {
    K.shape(rr(0, -1, 9.5, 9, 2.8), { color: '#B08050', kind: 'pole', shadow: 1.2 }); neck(3, 9, 7.5); cy = 18 * g; r = 11 * g;
    K.shape(rr(0, cy, r * 2, r * 1.8, r * 0.55), { color: glass, kind: 'glass', shadow: 2.4, decor: liquid(rr(0, cy + r * 0.25, r * 2, r * 1.3, r * 0.5), cy, r) + paint(rr(0, cy + r * 0.15, r * 1.3, r * 0.7, 1.2), '#F2EAD6') + paint(softStar(0, cy + r * 0.15, 5, r * 0.26, r * 0.12), '#8A3A34') });
  } else if (kind === 'skull') {
    neck(-4, 9, 6.5); cork(-5, 6.5); cy = 20 * g; r = 11 * g;
    K.shape(skullPath(0, cy, r), { color: glass, kind: 'glass', shadow: 2.4, decor: liquid(`M ${f(-r)} ${f(cy)} L ${f(r)} ${f(cy)} L ${f(r)} ${f(cy + r * 1.4)} L ${f(-r)} ${f(cy + r * 1.4)} Z`, cy, r) + skullFace(0, cy, r, '#2E2A2A', 0.7) });
  } else {
    neck(-4, 10, 6.5); cork(-5, 6.5); cy = 19 * g; r = 11.5 * g;
    K.shape(circ(0, cy, r), { color: glass, kind: 'glass', shadow: 2.4, decor: liquid(`M ${f(-r)} ${f(cy - r * 0.1)} Q 0 ${f(cy + r * 0.2)} ${f(r)} ${f(cy - r * 0.1)} L ${f(r)} ${f(cy + r)} L ${f(-r)} ${f(cy + r)} Z`, cy, r) });
  }
  if (s.condition === 'cracked' || s.condition === 'shattered') headCracks(K, { ...s, condition: 'cracked' }, 0, cy, r);
  if (s.grade >= 2) K.shape(ribbon([[-2, 1], [-r * 0.55, 7], [-r * 0.5, 13]], () => 1.1), { color: '#C4473D', shadow: 0.8, side: false });
  if (s.grade >= 3) K.shape(rr(0, 3, 10.5, 3.4, 1.2), { color: metalOf(s), shadow: 1 });
  return [0, cy, r];
}
FORMS.flask = {
  round: { name: 'Round flask', mat: false, note: 'a round-bellied flask held by the neck', head(K, X) { return flaskBody(K, X, 'round'); } },
  vial: { name: 'Long vial', mat: false, note: "the Alchemist's: a long thin glass tube", head(K, X) { return flaskBody(K, X, 'vial'); } },
  cone: { name: 'Cone flask', mat: false, note: 'a flat-bottomed cone flask, wide at the base', head(K, X) { return flaskBody(K, X, 'cone'); } },
  bottle: { name: 'Corked bottle', mat: false, note: 'a squat potion bottle with a big cork and a label', head(K, X) { return flaskBody(K, X, 'bottle'); } },
  skullflask: { name: 'Skull bottle', mat: false, note: 'a bottle blown in the shape of a skull', head(K, X) { return flaskBody(K, X, 'skull'); } },
};

// ---------------------------------------------------------------- decoration (the designer: REDO, none of them). It goes where it
// shows when the item is held: on a staff, its top end (what sticks out past the shoulder); on a wand, rod, sceptre or a
// short handle, the neck between the fist and the head. Big enough to read at game size; hanging things are tied on and
// stream out to the side. Marks (runes, gilt) are paint, flat on the wood.
const SHOWN = (fam, back) => fam === 'staff' ? [-back + 7, -back + 27] : fam === 'wand' ? [33.5, 39] : fam === 'rod' ? [44, 53] : fam === 'sceptre' ? [28.5, 35] : [8, 16];
function decorate(K, s, y0, y1, w, d, fam) {
  const M = metalOf({ ...s, grade: Math.max(2, s.grade) }), [a, b] = SHOWN(fam, -y0), mid = (a + b) / 2, side = w / 2;
  const top = fam === 'staff', ty = top ? a + 2 : b - 1, hd = top ? 1 : -1; // where hanging things are tied, which way they fall
  const tie = (col = TWINE) => ring(K, ty, w, col, 4.4);
  const sch = s.school === 'none' ? null : sc(s).c, wood = MATERIALS[s.material].c;
  switch (d) {
    case 'wrap': { const col = sch ? shade(sch, 0.62) : CLOTH; K.shape(rr(0, mid, w + 3, b - a + 2, 2.2), { color: col, kind: 'pole', shadow: 1.5, decor: [0.2, 0.4, 0.6, 0.8].map((t) => paintLine([[-w, a + (b - a) * t - 1.8], [w, a + (b - a) * t + 1.8]], shade(col, 0.62), 1.4, 0.8)).join('') }); break; }
    case 'bands': for (const y of top ? [a + 2, mid, b - 2] : [a + 1.5, b - 1.5]) ring(K, y, w, M, 4); break;
    case 'runes': K.raw((top ? [a + 3, a + 9, a + 15] : [a + 1.5, mid + 1.5]).map((y, i) => i % 2 ? paintLine([[-side * 0.55, y - 2.2], [side * 0.55, y + 2.2]], shade(wood, 0.45), 1.5, 0.9) + paintLine([[-side * 0.55, y + 2.2], [side * 0.55, y - 2.2]], shade(wood, 0.45), 1.5, 0.9) : paintLine([[-side * 0.6, y - 2.4], [side * 0.5, y], [-side * 0.6, y + 2.4]], shade(wood, 0.45), 1.5, 0.9)).join('')); break;
    case 'studs': K.shape(circles((top ? [a + 3, mid, b - 3] : [a + 2, b - 2]).map((y) => [0, y, w * 0.4 + 0.8])), { color: sch || '#C63B45', kind: 'glass', shadow: 1.2 }); break;
    case 'gilt': K.raw(paint(rr(0, mid, w + 0.6, b - a, 1.6), '#F0C24A', 0.95) + [0.25, 0.5, 0.75].map((t) => paintLine([[-side, a + (b - a) * t + 1.6], [0, a + (b - a) * t - 1.2], [side, a + (b - a) * t + 1.6]], '#B8861E', 1.2, 0.9)).join('')); break;
    case 'ribbons': { // two ribbon tails tied on, streaming out
      for (const [L, col, sg] of [[36, sch || CLOTH, 1], [28, '#EFE6D2', 1.35]]) { const pts = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [side + 1 + sg * t * L * 0.62, ty + hd * t * L * 0.66 + Math.sin(t * 5 + L) * 2.4]; }); K.shape(ribbon(pts, (t) => 3 - t * 0.6), { color: col, shadow: 1.2 }); }
      tie(sch || CLOTH); break;
    }
    case 'feathers': for (const [ang, L, col] of [[24, 20, '#F2EEE4'], [52, 17, '#B98A5A']]) { const x1 = side + Math.cos(ang * R) * L, y1 = ty + hd * Math.sin(ang * R) * L; K.shape(blob([[side, ty], [(side + x1) / 2 - 2, (ty + y1) / 2 - 3.6 * hd], [x1, y1], [(side + x1) / 2 + 2, (ty + y1) / 2 + 3.6 * hd]], 0.9), { color: col, shadow: 1.4, decor: paint(circ(x1 - (x1 - side) * 0.18, y1 - (y1 - ty) * 0.18, 2.6), shade(col, 0.7), 0.7) }); }
      tie(); break;
    case 'beads': { const pts = qcurve([side, ty], [side + 11, ty + hd * 5], [side + 9, ty + hd * 22], 6); K.shape(circles(pts.slice(1).map(([x, y], i) => [x, y, i === pts.length - 2 ? 3.8 : 2.8])), { color: sch || '#3FA7A0', kind: 'glass', shadow: 1.2 }); tie(); break; }
    case 'charms': { const x1 = side + 7, y1 = ty + hd * 13; K.shape(band([[side, ty], [x1, y1]], 0.8), { color: '#5A4A3A', shadow: 0, side: false }); K.shape(blob([[x1 - 3.8, y1], [x1 + 3.8, y1], [x1 + 2.6, y1 + hd * 4.4], [x1 + 4.2, y1 + hd * 8.4], [x1, y1 + hd * 7], [x1 - 4.2, y1 + hd * 8.4], [x1 - 2.6, y1 + hd * 4.4]], 0.7), { color: '#ECE2C8', shadow: 1.3 }); tie(); break; }
    case 'bells': for (const [dx, L] of [[1, 10], [-1, 7]]) { const x = dx * (side + 5), y = ty + hd * L; K.shape(band([[dx * side, ty], [x, y]], 0.8), { color: '#5A4A3A', shadow: 0, side: false }); K.shape(blob([[x - 4, y - hd], [x + 4, y - hd], [x + 4.4, y + hd * 4.6], [x, y + hd * 6.8], [x - 4.4, y + hd * 4.6]], 0.8), { color: '#EBB13C', shadow: 1.3, decor: paint(circ(x, y + hd * 5.4, 1.3), '#7A5A20', 0.8) }); }
      tie(M); break;
    default: break;
  }
}
// condition on the shaft: worn nicks and a loose scrap of wrap, one wide strip of cloth over a break
function shaftWear(K, s, y0, y1, w, fam) {
  const [a, b] = fam === 'staff' ? [y0 + 26, y0 + 36] : SHOWN(fam, -y0); // where it shows when held (a staff: above the shoulder)
  if (s.condition === 'worn') {
    K.raw([0.35, 0.7].map((t, i) => { const y = y0 + (y1 - y0) * t, sg = i % 2 ? 1 : -1; return paint(poly([[sg * w * 0.55, y - 2.6], [sg * w * 0.08, y], [sg * w * 0.55, y + 2.6]]), INK, 0.5); }).join(''));
    K.shape(rr(0, (a + b) / 2, w + 2.4, 5, 1.6) + ' ' + ribbon([[w * 0.5, (a + b) / 2], [w * 0.5 + 5, (a + b) / 2 - 4], [w * 0.5 + 7, (a + b) / 2 - 12]], (t) => 1.9 - t * 0.7), { color: shade(LEATHER, 1.15), kind: 'fill', shadow: 1.2 });
  }
  if (s.condition === 'mended') { // the designer: the round 24 splints and ropes were "Too detailed"; one strip of cloth
    const y = (a + b) / 2;
    K.shape(rr(0, y, w + 4, Math.max(7, b - a), 2.4), { color: '#D8CCB0', kind: 'pole', shadow: 1.4, decor: paintLine([[-w, y - 1.5], [w, y + 1.5]], '#A89878', 1.2, 0.8) });
  }
}

// ---------------------------------------------------------------- one item, drawn into a Kit
function drawItem(K, spec) {
  const s = normalCaster(spec), fam = FAMILIES[s.family], F = FORMS[s.family][s.form];
  const g = GS[s.grade];
  let back = fam.back;
  const front = fam.front;
  if (s.family === 'staff' && s.grade === 0) back *= 0.88;
  if (s.condition === 'splintered' && back > 9) back *= back > 20 ? 0.55 : 0.6;
  const w = fam.w, wt = s.family === 'wand' ? w * 0.74 : w;
  const X = { s, fam, y: front, w: wt, g };
  const hasShaft = fam.w && !F.shaftless;
  const hs = hasShaft ? HEADSCALE[s.family] || 1 : 1, hT = hs !== 1 ? `translate(0 ${f(front)}) scale(${hs}) translate(0 ${f(-front)})` : '';
  let head;
  if (hasShaft) {
    const y0 = -back, y1 = front;
    if (F.shaftKind === 'spine') { // stacked vertebrae (the Necromancer's)
      const n = Math.round((y1 - y0) / 12);
      K.shape(rr(0, (y0 + y1) / 2, 5, y1 - y0, 2.5) + ' ' + Array.from({ length: n }, (_, i) => ell(0, y0 + 6 + i * ((y1 - y0 - 6) / n), 6.8, 4.8)).join(' '), { color: '#E6DCC2', shadow: 0 });
    } else shaft(K, s, F, y0, y1, w, wt);
    if (F.thorny) K.shape([-26, -17, -8].map((yy, i) => { const sg = i % 2 ? -1 : 1; return poly([[sg * wt * 0.3, y1 + yy - 3], [sg * (wt * 0.5 + 5), y1 + yy - 4.5], [sg * wt * 0.3, y1 + yy + 2]]); }).join(' '), { color: MATERIALS[s.material].c, kind: 'fill', shadow: 0 });
    if (s.condition === 'splintered') { // the snapped back end: jagged, paler wood showing
      const yb = -back;
      K.shape(poly([[-w / 2, yb + 4], [-w * 0.3, yb - 3], [-w * 0.05, yb + 1.5], [w * 0.15, yb - 5], [w * 0.35, yb + 0.5], [w / 2, yb + 4], [w / 2, yb + 7], [-w / 2, yb + 7]]), { color: light(MATERIALS[s.material].c, 1.22), shadow: 0 });
    } else butt(K, s, -back, w);
    if (F.capped) { const m = s.grade === 0 ? TWINE : s.grade === 1 ? shade(MATERIALS[s.material].c, 0.8) : metalOf(s); K.shape(rr(0, -back + 4, w + 2.4, 10, 3), { color: m, kind: 'pole', shadow: 1.2 }); }
    shaftBands(K, s, [-back * 0.45], w);
    shaftWear(K, s, -back, front, w, s.family);
    for (const d of s.decor) if (['wrap', 'bands', 'runes', 'studs', 'gilt'].includes(d)) decorate(K, s, -back, front, wt, d, s.family);
    K.T = hT; head = F.head(K, X); K.T = '';
    for (const d of s.decor) if (!['wrap', 'bands', 'runes', 'studs', 'gilt'].includes(d)) decorate(K, s, -back, front, wt, d, s.family);
  } else head = F.head(K, X);
  K.to('under'); K.T = '';
  const H = hasShaft ? [head[0] * hs, front + (head[1] - front) * hs, head[2] * hs] : head.slice();
  return { s, head: H, back: hasShaft ? back : 0, front: hasShaft ? front : 0, shaftless: !hasShaft };
}

// ---------------------------------------------------------------- where an item is held, by body type (js/folk.js bodyOf: the
// fists' centres; scale for the builds drawn smaller). Main hand: the right fist; off hand: the left.
const HANDS = {
  average: { l: [49, 148], r: [151, 143], pl: [46, 108], pr: [154, 108], hand: [24, 21] },
  skinny: { l: [51, 141], r: [149, 137], pl: [48, 104], pr: [152, 104], hand: [20, 18] },
  fat: { l: [26, 148], r: [174, 146], pl: [34, 112], pr: [166, 112], hand: [26, 23] },
  brute: { l: [27, 161], r: [173, 157], pl: [34, 110], pr: [166, 110], hand: [31, 27] },
  feminine: { l: [41, 138], r: [159, 135], pl: [46, 106], pr: [154, 106], hand: [21, 19] },
  old: { l: [58, 140], r: [142, 136], pl: [48, 98], pr: [152, 98], hand: [22, 20], scale: 0.96 },
  young: { l: [56, 144], r: [144, 141], pl: [52, 108], pr: [148, 108], hand: [20, 18], scale: 0.86 },
};
// the hold: the item's frame -> the figure's 220 box
function holdOf(folkSpec, spec) {
  const fs = normalFolk(typeof folkSpec === 'string' ? { body: folkSpec } : folkSpec || {}), s = normalCaster(spec), fam = FAMILIES[s.family], Hd = HANDS[fs.body] || HANDS.average;
  const side = s.hand, [gx, gy] = side === 'r' ? Hd.r : Hd.l, pivot = side === 'r' ? Hd.pr : Hd.pl;
  const a = side === 'r' ? fam.a : -fam.a, k = HOLD[s.family] || 1, gy0 = GRIP[s.family] || 0;
  const map = ([x, y]) => { const c = Math.cos(a * R), sn = Math.sin(a * R), X = x * k, Y = (y - gy0) * k; let p = [gx + X * c - Y * sn, gy + X * sn + Y * c]; if (Hd.scale) p = [100 + (p[0] - 100) * Hd.scale, 104 + (p[1] - 104) * Hd.scale]; return p; };
  return { fs, s, fam, Hd, side, gx, gy, pivot, a, k, gy0, map, scale: k * (Hd.scale || 1) };
}

// The effect anchor (round 25, the convention every gear lane follows; js/fx-touch.js draws on it): in the figure's 220 box,
// `line` is what an effect runs along (here a staff's top third up to its head, a wand from the fist to its tip), `point`
// the focus (a crystal, an orb, the amber), plus r (the focus's size), idle (the effect it always has: the amber wand's
// sparks, a censer's smoke) and school. build: the person (a folk spec or a body name); the plain person if none.
export function fxAnchor(spec, build) {
  const H = holdOf(build, spec), K = new Kit('fa', H.a), it = drawItem(K, spec), F = FORMS[H.s.family][H.s.form];
  const [hx0, hy0, hr] = it.head, lenAll = it.back + it.front;
  const y0 = it.shaftless ? (F.from ?? Math.min(0, hy0 - hr * 2.2)) : Math.max(-it.back, it.front - lenAll / 3); // (p25-gear: F.from, a shaftless wand's line starts at the fist)
  const rd = (p) => p.map((v) => Math.round(v * 10) / 10);
  return { line: [rd(H.map([0, y0])), rd(H.map([hx0, hy0 + hr * 0.6]))], point: rd(H.map([hx0, hy0])), r: Math.round(hr * H.scale * 10) / 10, idle: F.idle || null, school: H.s.school };
}
export const heldAnchor = (folkSpec, spec) => fxAnchor(spec, folkSpec);

// The item alone, as its own 220-box file (no outline: the boards and the game add it), laid at the angle it is held, fitted to
// the box. o.scale: how big (default: fitted). casterSvgFit also gives the scale used (the boards size the outline by it).
export function casterSvgFit(spec, o = {}) {
  const s = normalCaster(spec), fam = FAMILIES[s.family];
  const K = new Kit('cx', fam.a);
  const it = drawItem(K, s), head = it.head;
  const Fm = FORMS[s.family] && FORMS[s.family][s.form], y0 = it.shaftless ? (Fm && Fm.from != null ? Fm.from - 16 : -14) : -it.back - 8, y1 = head[1] + head[2] * 1.6 + 4;
  const len = y1 - y0, sc2 = o.scale || Math.min(2.4, 176 / len), a = fam.a, cy = (y0 + y1) / 2;
  const T = `translate(100 100) rotate(${a}) scale(${f(sc2)}) translate(${f(-head[0] * 0.3)} ${f(-cy)})`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- CASTING GEAR (round 25, lane r25-casters; made by js/gear-casters.js, do not edit by hand): ${describeCaster(s)}. Laid at the angle it is held; no outline in the file. -->\n<defs>\n${K.defs.join('\n')}\n</defs>\n<g id="sprite">\n<g id="item" transform="${T}">\n${K.L.under.join('\n')}\n${K.L.over.join('\n')}\n</g>\n</g>\n</svg>\n`;
  return { svg, scale: sc2, k: HOLD[s.family] || 1 };
}
export const casterSvg = (spec, o = {}) => casterSvgFit(spec, o).svg;

// A plain person (js/folk.js) holding the item: the item in a weapon part (arm-r-weapon / arm-l-weapon, before #body, so the
// shaft runs under the shoulder and only the fist shows over it, as today's casters), the fist redrawn closed on the handle
// in its arm part, and anything that sits on the hand (an orb in the palm, an open book) after the fist in the same part.
export function dressFolk(folkSpec, spec, fig = null) { // (round 25, lane dress25: fig, a figure already wearing other gear, for the Dresser page)
  const H = holdOf(folkSpec, spec), { fs, s, fam, Hd, side, gx, gy, pivot, a, k, gy0 } = H;
  const K = new Kit('cx' + side, a);
  drawItem(K, s);
  K.to('hand');
  const [hw, hh] = Hd.hand, long = fam.w > 0;
  K.shape(rr(0, gy0, (long ? hh : hw) / k, (long ? hw + 1 : hh) / k, 8 / k), { fill: 'url(#gHand)', side: false, shadow: 3 / k });
  const gT = `translate(${f(gx)} ${f(gy)}) rotate(${f(a)})`;
  const BT = Hd.scale ? `translate(100 104) scale(${Hd.scale}) translate(-100 -104)` : '';
  let svg = fig || folkSvg(fs);
  const armId = side === 'r' ? 'arm-r' : 'arm-l';
  const wrap = (inner) => { const t = `${gT}${k !== 1 ? ` scale(${k})` : ''}${gy0 ? ` translate(0 ${-gy0})` : ''}`; return BT ? `<g transform="${BT}"><g transform="${t}">${inner}</g></g>` : `<g transform="${t}">${inner}</g>`; };
  const st = svg.indexOf(`<g id="${armId}"`), nx = svg.indexOf('\n<g id="', st + 1), en = nx >= 0 ? nx : svg.lastIndexOf('\n</g>\n</svg>');
  svg = svg.slice(0, st) + `<g id="${armId}" data-pivot="${f(pivot[0])} ${f(pivot[1])}"><!-- the fist closed on the handle; what sits on the hand -->\n${wrap(K.L.hand.join('\n') + K.L.over.join('\n'))}\n</g>` + svg.slice(en);
  const part = `<g id="${armId}-weapon" data-pivot="${f(pivot[0])} ${f(pivot[1])}"><!-- ${describeCaster(s)} (round 25, lane r25-casters: js/gear-casters.js) -->\n${wrap(K.L.under.join('\n'))}\n</g>\n`;
  svg = svg.replace(/<g id="body"/, part + '<g id="body"');
  svg = svg.replace('<defs>\n', `<defs>\n${K.defs.join('\n')}\n`);
  return svg;
}

// ---------------------------------------------------------------- the pool: every form with its own look
export const POOL = Object.entries(FORMS).flatMap(([family, forms]) => Object.entries(forms).map(([form, F]) => ({ id: `${family}-${form}`, family, form, name: F.name, note: F.note, idle: F.idle || null, spec: normalCaster({ family, form }) })));
