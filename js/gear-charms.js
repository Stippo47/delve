// Charms and worn trinkets (round 24, lane a24-charms). The designer: "Get agents to make BUNCH OF ASSETS. Trying as
// hard to stay with the stuff we have now." The charm slot of the planned unit creator (docs/creator22.md,
// docs/creator22b.md): amulets, holy symbols, lucky charms, tooth and claw strings, beads, rings and bracelets,
// earrings, things worn at the hip, built from a spec so any mix works.
//
// The base is the plain person's jewellery (js/folk.js: the teal drop pendant, the wooden bead string, the torc, hoops,
// studs, bangles, rings, the nose ring) and the Monk's prayer beads (art/heroes/monk.svg: r 8 beads and an r 11 one
// under the chin, the size that reads at game size). Same rendering as folk.js (the heroes' lib.py): every shape a soft
// top-left-lit fill, a darker right side, a contact shadow cast down onto what is under it; no outline in the file
// (js/parts.js adds it), so a piece reads best where it hangs out past the body's edge, where the outline finds it.
//
// Seen from above the head covers most of the chest, so a charm has five places that show: under the chin (the
// pendant zone), the ears, the nose, the wrists and fingers, and the hip (hung beside the hand, under it). A sixth, the
// strap, lies over the shoulders (a chain of office, a collar, a sash, a bandolier).
//
//   charmSvg(spec)              the piece alone (an icon / the board's large view), as SVG text
//   wearCharms(folkSpec, specs) the plain person (folkSvg) wearing them, laid out like a hero's file
//   charmPieces(folkSvgText, folkSpec, specs) the same, onto any folk SVG text
//   spec = { item, mat, gem, grade, cond, touch, side }  (anything left out: the item's own default)
//     item  : a key of ITEMS              mat  : a key of MATS (what it is made of)
//     gem   : a key of GEMS (each colour has its own cut, so the shape tells it too)
//     grade : 0..4 (crude, plain, fine, ornate, legendary): every step changes the outline seen from above
//     cond  : new | worn | chipped | broken  (shape too: scratches, bites out of the edge, a crack and a missing piece)
//     touch : a key of TOUCHES: a school's effect on it (glow, motes, drips), never a recolour of the piece
//     side  : 'l' | 'r' (ear, wrist, finger and hip pieces: which side; ears and wrists default to both)
//
// Round 25 (lane r25-guard), a redo after the designer's review ("go back through everything and do it right"): pieces
// round the neck hang close under the chin (round 24's were "too far way from head", "cheated up"); chains are a plain
// line of metal, no beads of links ("Should just be a golden line like other necklaces"); no glints on metal, no shine
// on crystal, no grain or pores on small pieces; no baked school touches (an animated effect attaches at charmFxAnchor);
// no red eyes; stacked pieces don't shade each other ("No layered shadow"); ears, honours and the hip redrawn.
import { shade, light, folkSvg, normal as folkNormal } from './folk.js';

// ---------------------------------------------------------------- geometry (as folk.js: closed paths clockwise on
// screen, so several in one path are their union)
const f = (v) => String(Math.round(v * 10) / 10);
const circ = (cx, cy, r) => `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)} Z`;
const ell = (cx, cy, rx, ry) => `M ${f(cx - rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)} Z`;
function rr(cx, cy, w, h, r) {
  const x = cx - w / 2, y = cy - h / 2; r = Math.min(r, w / 2, h / 2);
  return `M ${f(x + r)} ${f(y)} H ${f(x + w - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)} V ${f(y + h - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)} H ${f(x + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)} V ${f(y + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)} Z`;
}
const area = (pts) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a; };
const cw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts); // clockwise on screen (y down)
const poly = (pts) => { pts = cw(pts); return 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z'; };
function blob(pts, t = 1) { // a closed smooth curve through the points, clockwise
  pts = cw(pts); const n = pts.length; let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
const qcurve = (p0, p1, p2, n = 9) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]]; });
function ribbon(spine, wAt) { // a strip along a spine, half-width wAt(t), round ends
  const n = spine.length, L = [], R = [];
  spine.forEach(([x, y], i) => {
    const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, n - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = wAt(i / (n - 1)); L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]);
  });
  return blob(L.concat(R.reverse()), 0.85);
}
const band = (spine, w) => ribbon(spine, () => w);
const ring = (cx, cy, r, w) => circ(cx, cy, r + w / 2) + ' ' + circ(cx, cy, r - w / 2); // use with rule evenodd
const star = (cx, cy, n, ro, ri, a0 = -90) => Array.from({ length: n * 2 }, (_, i) => { const a = (a0 + i * 180 / n) * Math.PI / 180, r = i % 2 ? ri : ro; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const around = (cx, cy, n, r, a0 = -90) => Array.from({ length: n }, (_, i) => { const a = (a0 + i * 360 / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const wobble = (cx, cy, rx, ry, n, amt, seed = 1) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = 1 + amt * Math.sin(seed * 7.3 + i * 2.9) * Math.cos(seed * 3.1 + i * 1.7); return [cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)]; });
const lerp = (a, b, t) => a + (b - a) * t;
const mixc = (a, b, t) => { const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join('').toUpperCase(); };

// ---------------------------------------------------------------- what there is to pick from
const INK = '#2B2230';
// materials: kind decides the finish (metal: glints; wood: grain; bone: pores and knobs; stone/crystal: facets)
export const MATS = {
  wood: { name: 'Wood', c: '#9A6238', kind: 'wood' },
  bone: { name: 'Bone', c: '#E6D9BA', kind: 'bone' },
  clay: { name: 'Clay', c: '#BC6E48', kind: 'stone' },
  leather: { name: 'Leather', c: '#8A5A3A', kind: 'leather' },
  cloth: { name: 'Cloth', c: '#C6AD82', kind: 'leather' },
  bronze: { name: 'Bronze', c: '#C98A45', glint: '#FFE2B0', kind: 'metal' },
  iron: { name: 'Iron', c: '#8F959E', glint: '#EEF2F6', kind: 'metal' },
  silver: { name: 'Silver', c: '#CCD2DB', glint: '#FFFFFF', kind: 'metal' },
  gold: { name: 'Gold', c: '#F2B53A', glint: '#FFF1B8', kind: 'metal' },
  jade: { name: 'Jade', c: '#5FB07A', kind: 'stone' },
  crystal: { name: 'Crystal', c: '#BFE4EE', glint: '#FFFFFF', kind: 'crystal' },
  obsidian: { name: 'Obsidian', c: '#433B4E', glint: '#B9AEDA', kind: 'crystal' },
};
// gems: each colour has its own cut, so a gem is told by its shape as well as its colour
export const GEMS = {
  ruby: { name: 'Ruby', c: '#D2343F', cut: 'round' },
  sapphire: { name: 'Sapphire', c: '#3B67CF', cut: 'oval' },
  emerald: { name: 'Emerald', c: '#26A563', cut: 'step' },
  amethyst: { name: 'Amethyst', c: '#9A55C8', cut: 'point' },
  aqua: { name: 'Aquamarine', c: '#3FA7A0', cut: 'drop' }, // folk.js's pendant stone
  amber: { name: 'Amber', c: '#E8972C', cut: 'cabochon' },
  pearl: { name: 'Pearl', c: '#F1ECE2', cut: 'pearl' },
  jet: { name: 'Jet', c: '#3C3646', cut: 'lozenge' },
};
export const GRADES = ['Crude', 'Plain', 'Fine', 'Ornate', 'Legendary'];
export const CONDS = { new: { name: 'New' }, worn: { name: 'Worn' }, chipped: { name: 'Chipped' }, broken: { name: 'Broken' } };
// school touches (docs/creator22b.md section 6, with the designer's round 23 notes: alchemy, hex): effects on the piece
export const TOUCHES = {
  none: { name: 'None' },
  radiant: { name: 'Radiant', c: '#FFE38A', c2: '#FFFFFF' },
  dark: { name: 'Dark', c: '#7CF29A', c2: '#2E7D4F' },
  occult: { name: 'Occult', c: '#E0407A', c2: '#7A2A8C' },
  spirit: { name: 'Spirit', c: '#6FE3D2', c2: '#E8FFFB' },
  fire: { name: 'Fire', c: '#FF8A3D', c2: '#FFD36B' },
  water: { name: 'Water', c: '#5CB8F0', c2: '#DFF4FF' },
  frost: { name: 'Frost', c: '#CFF2FF', c2: '#FFFFFF' },
  shock: { name: 'Shock', c: '#FFE95C', c2: '#FFFFFF' },
  earth: { name: 'Earth', c: '#A88158', c2: '#D9BE91' },
  air: { name: 'Air', c: '#E6F3F7', c2: '#FFFFFF' },
  illusion: { name: 'Illusion', c: '#D9A8FF', c2: '#FFFFFF' },
  mind: { name: 'Mind', c: '#9FB6FF', c2: '#E9EEFF' },
  alchemy: { name: 'Alchemy', c: '#B6E35A', c2: '#F2FFD0' },
  song: { name: 'Song', c: '#FFC2E0', c2: '#FFFFFF' },
};

// ---------------------------------------------------------------- the body numbers, from folk.js bodyOf (hands:
// [cx, cy, turn] and size; hw/cy: the shoulder band; ears hidden by some hair styles; sc: the whole figure's scale)
const BODY = {
  average: { hw: 74, cy: 108, hand: [24, 21], hl: [49, 148, 6], hr: [151, 143, -6] },
  skinny: { hw: 65, cy: 104, hand: [20, 18], hl: [51, 141, 8], hr: [149, 137, -8] },
  fat: { hw: 84, cy: 112, hand: [26, 23], hl: [26, 148, 14], hr: [174, 146, -14] },
  brute: { hw: 97, cy: 108, hand: [31, 27], hl: [27, 161, 10], hr: [173, 157, -10] },
  feminine: { hw: 63, cy: 104, hand: [21, 19], hl: [41, 138, 14], hr: [159, 135, -14] },
  old: { hw: 67, cy: 96, hand: [22, 20], hl: [58, 140, 16], hr: [142, 136, -16] },
  young: { hw: 62, cy: 108, hand: [20, 18], hl: [56, 144, 8], hr: [144, 141, -8] },
};
const EARS_HIDDEN = ['afro', 'long', 'bob', 'locs'];
const BIG_BEARDS = ['full', 'long', 'braided', 'forked'];

// ---------------------------------------------------------------- the kit: folk.js's Sprite, for pieces that drop into
// a figure (ids carry a prefix so several pieces and the figure never clash). Every shape is placed by the kit's frame
// (place: x, y, a = turn, s = scale, m = mirrored): its shadow still falls straight down the screen.
class Kit {
  constructor(pre, ext = []) { this.pre = pre; this.defs = []; this.out = []; this.n = 0; this.shapes = []; this.ext = ext; this.cache = new Map(); this.P = { x: 0, y: 0, a: 0, s: 1, m: false }; }
  get T() { const P = this.P; return `translate(${f(P.x)} ${f(P.y)})${P.a ? ` rotate(${f(P.a)})` : ''}${P.s !== 1 || P.m ? ` scale(${f(P.m ? -P.s : P.s)} ${f(P.s)})` : ''}`; }
  at(x, y) { const P = this.P, r = P.a * Math.PI / 180, sx = (P.m ? -x : x) * P.s, sy = y * P.s; return [P.x + sx * Math.cos(r) - sy * Math.sin(r), P.y + sx * Math.sin(r) + sy * Math.cos(r)]; }
  grad(c, kind) {
    const key = c + kind; if (this.cache.has(key)) return this.cache.get(key);
    const i = this.pre + 'g' + (this.cache.size + 1);
    if (kind === 'fill') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.1)}"/><stop offset="1" stop-color="${shade(c, 0.86)}"/></linearGradient>`);
    else if (kind === 'metal') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.12)}"/><stop offset="1" stop-color="${shade(c, 0.8)}"/></linearGradient>`); // (round 25: no bright band)
    else if (kind === 'gem') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.18)}"/><stop offset="1" stop-color="${shade(c, 0.8)}"/></linearGradient>`); // (round 25: the soft fill, no hot spot)
    else if (kind === 'side') { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" x1="0.45" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.42"/></linearGradient>`); }
    else if (kind === 'glow') this.defs.push(`<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="0.75"/><stop offset="0.55" stop-color="${c}" stop-opacity="0.32"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);
    this.cache.set(key, i); return i;
  }
  // o: color | fill; kind ('fill' | 'metal' | 'gem'); shadow (how far down; 0 none); rule; decor (drawn inside, in the
  // piece's frame); side (the darker right side); own (false: later shadows don't fall on it); op (opacity)
  shape(d, o = {}) {
    const { color = null, fill = null, kind = 'fill', shadow = 2.5, sop = 0.32, side = true, decor = '', rule = null, op = 1 } = o;
    const T = this.T, sid = this.pre + 's' + (++this.n), fr = rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : '', opa = op < 1 ? ` opacity="${op}"` : '';
    this.defs.push(`<path id="${sid}" d="${d}"${fr}/>`);
    let s = '';
    const under = this.shapes.concat(this.ext);
    if (shadow && under.length) {
      this.defs.push(`<clipPath id="${this.pre}u${this.n}">${under.map(([id, t]) => `<use href="#${id}"${t ? ` transform="${t}"` : ''}/>`).join('')}</clipPath>`);
      s += `<g clip-path="url(#${this.pre}u${this.n})"><use href="#${sid}" transform="translate(0 ${f(shadow)}) ${T}" fill="${INK}" opacity="${f(sop * op)}"/></g>`;
    }
    s += `<use href="#${sid}" transform="${T}" fill="${fill || `url(#${this.grad(color, kind)})`}"${opa}/>`;
    if (side && color) s += `<use href="#${sid}" transform="${T}" fill="url(#${this.grad(color, 'side')})"${opa}/>`;
    if (decor) { this.defs.push(`<clipPath id="${this.pre}c${this.n}"><use href="#${sid}"/></clipPath>`); s += `<g transform="${T}"><g clip-path="url(#${this.pre}c${this.n})"${opa}>${decor}</g></g>`; }
    if (o.own !== false) this.shapes.push([sid, T]);
    this.out.push(s);
    return sid;
  }
  raw(s, framed = true) { this.out.push(framed ? `<g transform="${this.T}">${s}</g>` : s); }
  mark() { return this.out.length; }
  wrap(i0, open, close) { this.out.splice(i0, 0, open); this.out.push(close); }
}

// ---------------------------------------------------------------- painting helpers
const M = (m) => (typeof m === 'string' ? MATS[m] || MATS.gold : m);
const isMetal = (m) => M(m).kind === 'metal';
const glintOf = (m) => M(m).glint || light(M(m).c, 1.4);
// paint a shape in a material: metal gets the sheen and a glint; wood grain; bone pores; crystal facets
function paint(K, d, m, o = {}) {
  m = M(m); const c = o.c || m.c;
  let decor = o.decor || '';
  const bb = o.bb || [0, 0, 10]; // [cx, cy, r] of the shape (in the piece's frame) for the finish marks
  const [x, y, r] = bb;
  if (false) decor += `<ellipse cx="${f(x - r * 0.38)}" cy="${f(y - r * 0.42)}" rx="${f(Math.max(1.3, r * 0.26))}" ry="${f(Math.max(0.9, r * 0.15))}" transform="rotate(-30 ${f(x - r * 0.38)} ${f(y - r * 0.42)})" fill="${glintOf(m)}" opacity="0.85"/>`;
  if (m.kind === 'wood' && o.grain !== false && r >= 9) decor += [-0.35, 0.05, 0.42].map((k, i) => `<path d="M ${f(x - r + i)} ${f(y + k * r)} q ${f(r * 0.7)} ${f(-r * 0.25)} ${f(r * 1.6)} ${f(r * 0.08)}" fill="none" stroke="${shade(c, 0.66)}" stroke-width="${f(Math.max(0.9, r * 0.1))}" stroke-linecap="round" opacity="0.6"/>`).join('');
  if (false) decor += [[-0.3, -0.1], [0.25, 0.3], [0.05, -0.45]].map(([a, b]) => `<circle cx="${f(x + a * r)}" cy="${f(y + b * r)}" r="${f(Math.max(0.7, r * 0.07))}" fill="${shade(c, 0.7)}" opacity="0.6"/>`).join('');
  if (false) decor += `<path d="M ${f(x - r * 0.15)} ${f(y - r)} L ${f(x - r * 0.35)} ${f(y + r)}" stroke="${glintOf(m)}" stroke-width="${f(Math.max(1, r * 0.12))}" opacity="0.7"/><path d="M ${f(x + r * 0.3)} ${f(y - r)} L ${f(x + r * 0.15)} ${f(y + r)}" stroke="${shade(c, 0.7)}" stroke-width="${f(Math.max(0.8, r * 0.1))}" opacity="0.5"/>`;
  if (false) decor += `<ellipse cx="${f(x - r * 0.35)}" cy="${f(y - r * 0.4)}" rx="${f(Math.max(1, r * 0.22))}" ry="${f(Math.max(0.7, r * 0.13))}" fill="${light(c, 1.5)}" opacity="0.6"/>`;
  return K.shape(d, { color: c, kind: m.kind === 'metal' ? 'metal' : 'fill', shadow: o.shadow ?? 2.4, rule: o.rule, decor, side: o.side ?? true, own: o.own, op: o.op });
}
// a gem in its own cut, centred at x, y, size r
export function gemPath(cut, x, y, r) {
  switch (cut) {
    case 'oval': return ell(x, y, r * 0.78, r * 1.05);
    case 'step': return poly([[x - r * 0.75, y - r * 0.62], [x - r * 0.45, y - r * 0.95], [x + r * 0.45, y - r * 0.95], [x + r * 0.75, y - r * 0.62], [x + r * 0.75, y + r * 0.62], [x + r * 0.45, y + r * 0.95], [x - r * 0.45, y + r * 0.95], [x - r * 0.75, y + r * 0.62]]);
    case 'point': return poly([[x, y - r * 1.25], [x + r * 0.6, y - r * 0.75], [x + r * 0.6, y + r * 0.55], [x, y + r * 1.3], [x - r * 0.6, y + r * 0.55], [x - r * 0.6, y - r * 0.75]]);
    case 'drop': return `M ${f(x)} ${f(y - r * 1.25)} C ${f(x + r * 0.45)} ${f(y - r * 0.75)} ${f(x + r * 0.9)} ${f(y - r * 0.2)} ${f(x + r * 0.9)} ${f(y + r * 0.35)} C ${f(x + r * 0.9)} ${f(y + r * 0.85)} ${f(x + r * 0.5)} ${f(y + r * 1.05)} ${f(x)} ${f(y + r * 1.05)} C ${f(x - r * 0.5)} ${f(y + r * 1.05)} ${f(x - r * 0.9)} ${f(y + r * 0.85)} ${f(x - r * 0.9)} ${f(y + r * 0.35)} C ${f(x - r * 0.9)} ${f(y - r * 0.2)} ${f(x - r * 0.45)} ${f(y - r * 0.75)} ${f(x)} ${f(y - r * 1.25)} Z`;
    case 'cabochon': return blob(wobble(x, y, r * 1.0, r * 0.85, 7, 0.12, 2), 1);
    case 'lozenge': return poly([[x, y - r * 1.15], [x + r * 0.8, y], [x, y + r * 1.15], [x - r * 0.8, y]]);
    default: return circ(x, y, r); // round, pearl
  }
}
function gem(K, g, x, y, r, o = {}) {
  g = typeof g === 'string' ? GEMS[g] || GEMS.ruby : g;
  const hl = g.cut === 'pearl' ? `<ellipse cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.35)}" rx="${f(r * 0.42)}" ry="${f(r * 0.3)}" fill="#FFFFFF" opacity="0.9"/>`
    : r >= 4 ? `<ellipse cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.38)}" rx="${f(r * 0.24)}" ry="${f(r * 0.36)}" fill="#FFFFFF" opacity="0.6"/>` : ''; // folk.js's soft spot on its pendant stone, on big stones only
  return K.shape(gemPath(g.cut, x, y, r), { color: g.c, kind: 'gem', shadow: o.shadow ?? 1.8, decor: hl, side: false });
}
// several pieces that touch or overlap (beads on a bracelet) as one: their shadows first, then the pieces, so none of
// them shades its neighbour (round 25: the designer on the bangles, "No layered shadow")
function cluster(K, ds, m, o = {}) {
  K.shape(ds.join(' '), { fill: 'none', side: false, shadow: o.shadow ?? 1.6, sop: 0.32, own: false });
  for (const d of ds) paint(K, d, m, { bb: o.bb || [0, 0, 4], shadow: 0, own: false, grain: false });
}
// a dash of a darker shade (scratches, seams, engraving)
const line = (pts, col, w = 1.4, op = 0.7) => `<path d="M ${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ')}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;

// ---------------------------------------------------------------- the grade ladder for set pieces (pendants, holy
// symbols, eyes...): a frame BEHIND the core, so each step changes the outline: 0 crude (a rough core, twine wrapped
// round it), 1 plain, 2 a rim, 3 a scalloped rim and a drop under it, 4 a rayed star and three drops.
function frameBehind(K, g, m, x, y, r) {
  if (g === 2) paint(K, circ(x, y, r + 3.4), m, { bb: [x, y, r + 3.4] });
  if (g === 3) {
    drop(K, m, x, y + r + 5, 4.2);
    paint(K, circ(x, y, r + 3) + ' ' + around(x, y, 10, r + 3.2).map(([px, py]) => circ(px, py, 3)).join(' '), m, { bb: [x, y, r + 5] });
  }
  if (g >= 4) {
    for (const [dx, dy, s] of [[-r * 0.65, r * 0.9, 3.4], [r * 0.65, r * 0.9, 3.4], [0, r + 7, 4.6]]) drop(K, m, x + dx, y + dy, s);
    paint(K, poly(star(x, y, 8, r + 10, r + 4, -90 + 22.5)), m, { bb: [x, y, r + 8] });
    paint(K, circ(x, y, r + 3.4), m, { bb: [x, y, r + 3.4], shadow: 1.6 });
  }
}
// a hanging drop: a small metal cap and a teardrop
function drop(K, m, x, y, s) { paint(K, gemPath('drop', x, y + s * 0.6, s), m, { bb: [x, y + s * 0.6, s], shadow: 1.6 }); }
// twine wrapped round a crude piece: two bands across it and a knot on top
function twine(K, x, y, r, col = '#B4975F') {
  K.shape(band([[x - r * 1.05, y - r * 0.3], [x + r * 1.05, y + r * 0.1]], 1.6) + ' ' + band([[x - r * 1.0, y + r * 0.25], [x + r * 1.05, y - r * 0.35]], 1.5), { color: col, shadow: 1.3 });
  K.shape(circ(x, y - r * 0.95, 2.6), { color: col, shadow: 1.3 });
}
// a bail: the loop the cord runs through (crude: a knot of the cord itself)
function bail(K, g, m, x, y, cord = TWINE) {
  if (g === 0) K.shape(circ(x, y + 1, 3.2), { color: cord, shadow: 1.5 });
  else paint(K, ell(x, y + 1.5, 3.2, 4.2) + (g >= 3 ? ' ' + circ(x, y - 2.4, 2.6) : ''), m, { bb: [x, y, 4], shadow: 1.5 });
}

// ---------------------------------------------------------------- cords and chains round the neck, by grade. The
// spine is in the figure's frame: from under the hair at one side, round under the chin to (100, low), back up.
const CORD = '#7A5234', TWINE = '#B4975F';
function neckSpine(low, spread = 32, top = 138) { return qcurve([100 - spread, top], [100, 2 * low - top], [100 + spread, top], 25); }
function cord(K, g, m, low, o = {}) {
  const sp = neckSpine(low, o.spread, o.top), whole = o.whole;
  const pts = whole ? qcurve([100 - (o.spread || 32), o.top || 138], [100, (o.top || 138) - 46], [100 + (o.spread || 32), o.top || 138], 21).reverse().slice(1, -1).concat(sp) : sp;
  // the closed loop for the piece shown alone: the back half of the cord over where the neck would be
  if (g <= 1 || !isMetal(m) || o.cordOnly) {
    const col = g === 0 ? TWINE : o.cordCol || CORD, w = g === 0 ? 1.7 : 2.1;
    if (whole) K.shape(band(pts.concat([pts[0]]), w), { color: col, shadow: 1.6 });
    else K.shape(band(sp, w), { color: col, shadow: 1.8 });
    return;
  }
  // a chain: a plain line of metal, heavier with the grade (round 25: no links or spacer beads; the designer on the
  // legendary tooth necklace: "I don't like the small beads. Should just be a golden line like other necklaces")
  const path = whole ? pts.concat([pts[0]]) : sp;
  K.shape(band(path, g === 2 ? 1.9 : g === 3 ? 2.3 : 2.6), { color: M(m).c, kind: 'metal', shadow: 1.6 });
}

// ---------------------------------------------------------------- things strung along the cord (teeth, claws, shells,
// coins, beads): by grade, crude 3 on twine with a knot, plain 5, fine 7 with spacers, ornate 7 and a big centre one in
// a cap, legendary 9 with metal caps and a set centrepiece. piece(K, x, y, angle, big, i) draws one, hanging outward.
function strung(K, o, piece, P = {}) {
  const g = o.grade, low = P.low ?? 157, sp = neckSpine(low, P.spread ?? 33, P.top ?? 136); // (round 25: close under the chin; was 168)
  const counts = P.counts || [3, 5, 7, 7, 9], n = counts[g];
  const span = P.span ?? 0.68, t0 = 0.5 - span / 2;
  const at = (t) => { const i = Math.min(sp.length - 2, Math.floor(t * (sp.length - 1))), u = t * (sp.length - 1) - i; const p = [lerp(sp[i][0], sp[i + 1][0], u), lerp(sp[i][1], sp[i + 1][1], u)], q = sp[i + 1], a = Math.atan2(q[1] - sp[i][1], q[0] - sp[i][0]) * 180 / Math.PI; return [p[0], p[1], a + 90]; };
  // the pieces hang off the cord, so they go under it: draw them first, the cord over their tops
  const ts = Array.from({ length: n }, (_, i) => n === 1 ? 0.5 : t0 + span * i / (n - 1));
  const mid = Math.floor(n / 2), bigC = g >= 3;
  const order = ts.map((t, i) => i).sort((a, b) => Math.abs(b - mid) - Math.abs(a - mid)); // outside in: the middle one on top
  for (const i of order) {
    const [x, y, a] = at(ts[i]);
    K.P = { x, y, a: P.straight ? 0 : (a - 90) * (P.tilt ?? 0.8), s: 1, m: false };
    piece(K, i === mid && bigC, i, g);
    if (g >= 3 && (i === mid || g === 4) && P.caps !== false) paint(K, rr(0, 0.5, i === mid && bigC ? 9 : 7, 4.4, 2), o.mat2 || 'gold', { bb: [0, 0, 4], shadow: 1.2 });
  }
  K.P = { x: 0, y: 0, a: 0, s: 1, m: false };
  cord(K, g >= 2 ? Math.min(g, 2) : g, g >= 2 ? (o.mat2 || 'gold') : 'leather', low, { spread: P.spread ?? 33, top: P.top ?? 136, cordOnly: g < 4, whole: o.whole, cordCol: P.cordCol });
  if (g >= 2 && g < 4 && P.spacers !== false) { // spacer beads between the pieces (none on a legendary string: a plain gold line)
    const bs = ts.slice(0, -1).map((t, i) => at((t + ts[i + 1]) / 2));
    K.P = { x: 0, y: 0, a: 0, s: 1, m: false };
    K.shape(bs.map(([x, y]) => circ(x, y, 2.6)).join(' '), { color: M(o.mat2 || 'gold').c, kind: 'metal', shadow: 1.2 });
  }
  if (g === 0) { const [x, y] = at(t0 - 0.06); K.shape(circ(x, y, 2.8), { color: TWINE, shadow: 1.2 }); }
  if (g === 4 && P.centre !== false) { // the set centrepiece over the big one's cap
    const [x, y] = at(0.5); K.P = { x, y, a: 0, s: 1, m: false };
    paint(K, circ(0, 2, 6.4), o.mat2 || 'gold', { bb: [0, 2, 6.4] }); gem(K, o.gem, 0, 2, 4.2);
    K.P = { x: 0, y: 0, a: 0, s: 1, m: false };
  }
}

// ---------------------------------------------------------------- the items. Each: name, slot, family, defaults (mat,
// gem), fx (where a touch's effect sits, in the piece's frame: [x, y, r]), draw(K, o) in the piece's frame. Neck
// pieces: origin = where it hangs from, under the chin; strung pieces and straps draw in the figure's own frame.
// (round 25, lane p25-gear: the designer on round 24's pieces, "Too small"; round 25's still read as a few pixels at
// game size. A piece hung on its own under the chin is drawn 1.35 times its size, a finger ring 1.6 times)
const NECK_S = 1.35, FINGER_S = 1.6, KNUCKLE_S = 1.2;
const NECK_Y = 148, CORD_LOW = 151; // where a piece hangs from (just under the chin) and how low its cord dips (round 25: was 158)
const P0 = (K) => { K.P = { x: 0, y: 0, a: 0, s: 1, m: false }; };
const ENAMEL = '#3A3245';
const holy = (draw, more = {}) => ({ slot: 'neck', family: 'Holy symbols', mat: 'gold', fx: [0, 15, 16], ...more, draw(K, o) {
  const { grade: g, mat: m } = o, r = 12.5, y = 15;
  // (p25-gear: the frame behind was the symbol's own metal, so from the fine grade up the symbol sank into a disc of
  // the same colour and only "a gold shape" read; now a dark enamel field inside the rim, the symbol bold on it)
  if (g >= 2) { frameBehind(K, g, m, 0, y, r); K.shape(circ(0, y, r + 0.9), { color: ENAMEL, shadow: 0 }); }
  draw(K, o, r, y);
  bail(K, g, m, 0, 0, o.cordCol);
} });
export const ITEMS = {
  // ======== under the chin: pendants
  pendant: { name: 'Pendant', slot: 'neck', family: 'Pendants', mat: 'gold', gem: 'aqua', fx: [0, 15, 14], lift: 'folk.js necklace (teal drop on a brown cord)', draw(K, o) {
    const { grade: g, mat: m } = o, y = 15;
    if (g === 0) { K.shape(blob(wobble(0, y, 10, 11.5, 8, 0.16, 3)), { color: GEMS[o.gem].c, kind: 'gem', shadow: 2.4, decor: `<ellipse cx="-3" cy="${y - 4}" rx="2.6" ry="1.8" fill="#FFF" opacity="0.6"/>` }); twine(K, 0, y, 10); return; }
    frameBehind(K, g, m, 0, y, 11);
    if (g === 1) paint(K, gemPath(GEMS[o.gem].cut, 0, y, 12.5), m, { bb: [0, y, 12] });
    gem(K, o.gem, 0, y, g === 1 ? 9.5 : 10.5);
    bail(K, g, m, 0, 0);
  } },
  medallion: { name: 'Medallion', slot: 'neck', family: 'Pendants', mat: 'bronze', fx: [0, 15, 14], draw(K, o) {
    const { grade: g, mat: m } = o, y = 15, r = 13;
    if (g >= 2) frameBehind(K, g, m, 0, y, r - 1);
    const emb = `<circle cx="0" cy="${y}" r="${r - 3.6}" fill="none" stroke="${shade(M(m).c, 0.62)}" stroke-width="1.6" opacity="0.7"/>` + `<path d="${poly(star(0, y, 5, 5.4, 2.4))}" fill="${shade(M(m).c, 0.72)}" opacity="0.8"/>`;
    paint(K, g === 0 ? blob(wobble(0, y, r, r - 1, 9, 0.08, 5)) : circ(0, y, r), m, { bb: [0, y, r], decor: g === 0 ? `<path d="${circ(0, y, 4)}" fill="${shade(M(m).c, 0.7)}" opacity="0.7"/>` : emb });
    if (g >= 3) gem(K, o.gem || 'ruby', 0, y, 3.8);
    bail(K, g, m, 0, 0);
  } },
  locket: { name: 'Locket', slot: 'neck', family: 'Pendants', mat: 'silver', fx: [0, 16, 14], draw(K, o) {
    const { grade: g, mat: m } = o, y = 16;
    if (g >= 2) frameBehind(K, g, m, 0, y, 11);
    const shapeD = g === 0 ? blob(wobble(0, y, 10, 12.5, 8, 0.06, 4)) : `M 0 ${y - 13} C 9 ${y - 13} 12 ${y - 6} 12 ${y + 1} C 12 ${y + 9} 6 ${y + 14} 0 ${y + 14} C -6 ${y + 14} -12 ${y + 9} -12 ${y + 1} C -12 ${y - 6} -9 ${y - 13} 0 ${y - 13} Z`;
    paint(K, shapeD, m, { bb: [0, y, 12], decor: line([[-12, y + 1], [12, y + 1]], shade(M(m).c, 0.55), 1.4, 0.75) + `<circle cx="13" cy="${y + 1}" r="2" fill="${shade(M(m).c, 0.6)}"/>` });
    paint(K, circ(0, y - 13.5, 3.4), m, { bb: [0, y - 13.5, 3], shadow: 1.4 }); // the hinge knob
    if (g >= 2) gem(K, o.gem || 'ruby', 0, y + 1, g >= 4 ? 5 : 4);
  } },
  shard: { name: 'Crystal shard', slot: 'neck', family: 'Pendants', mat: 'crystal', fx: [0, 16, 16], draw(K, o) {
    const { grade: g, mat: m } = o, cap = g === 0 ? null : 'silver';
    const prism = (x, y, w, l, a = 0) => { const pts = [[0, 0], [w, 4], [w, l * 0.72], [0, l], [-w, l * 0.72], [-w, 4]].map(([px, py]) => { const r = a * Math.PI / 180; return [x + px * Math.cos(r) - py * Math.sin(r), y + px * Math.sin(r) + py * Math.cos(r)]; }); return poly(pts); };
    if (g >= 3) for (const s of [-1, 1]) paint(K, prism(s * 6, 4, 4, g === 4 ? 22 : 17, s * -26), m, { bb: [s * 9, 14, 6] });
    if (g === 4) for (const s of [-1, 1]) paint(K, prism(s * 4, 4, 3.6, 16, s * -52), m, { bb: [s * 14, 12, 5] });
    paint(K, prism(0, 1, 6.5, g >= 2 ? 34 : 30), m, { bb: [0, 16, 7], decor: line([[0, 3], [0, 33]], light(M(m).c, 1.4), 1.6, 0.7) });
    if (g === 0) { K.shape(band([[-7, 6], [7, 9]], 1.6) + ' ' + band([[-7, 10], [7, 7]], 1.5) + ' ' + circ(0, 2, 2.8), { color: TWINE, shadow: 1.2 }); return; }
    paint(K, rr(0, 3.5, 15, 7, 2.6) + (g >= 2 ? ' ' + circ(0, -1, 3.2) : ''), cap, { bb: [0, 3, 6], shadow: 1.6 });
    if (g >= 2) gem(K, o.gem || 'sapphire', 0, 3.5, g >= 4 ? 3.4 : 2.6);
  } },
  vial: { name: 'Vial pendant', slot: 'neck', family: 'Pendants', mat: 'crystal', gem: 'amethyst', fx: [0, 16, 13], draw(K, o) {
    const { grade: g } = o, liq = GEMS[o.gem].c, y = 18;
    const body = g === 0 ? blob(wobble(0, y + 1, 9, 10, 8, 0.07, 6)) : circ(0, y + 1, 10);
    K.shape(body + ' ' + rr(0, y - 10, 7, 9, 2), { color: '#DDEFF3', shadow: 2.2, decor: `<path d="M -10 ${y + 2} Q 0 ${y - 1} 10 ${y + 2} L 10 ${y + 12} L -10 ${y + 12} Z" fill="${liq}" opacity="0.9"/><ellipse cx="-4" cy="${y - 3}" rx="2.6" ry="1.8" fill="#FFF" opacity="0.85"/>` });
    K.shape(rr(0, y - 14, g === 0 ? 7 : 8, 5.5, 2), { color: g === 0 ? '#B08A5C' : M('gold').c, kind: g === 0 ? 'fill' : 'metal', shadow: 1.4 });
    if (g >= 2) paint(K, `M -10 ${y} A 10 10 0 0 0 10 ${y} L 10 ${y + 2.6} A 10 10 0 0 1 -10 ${y + 2.6} Z`, 'gold', { bb: [0, y + 6, 6], glint: false, shadow: 1 });
    if (g >= 3) paint(K, [-1, 1].map((s) => band([[s * 3.5, y - 8], [s * 9.6, y - 1], [s * 9.4, y + 6]], 1.3)).join(' '), 'gold', { glint: false, shadow: 1 });
    if (g >= 4) { drop(K, 'gold', 0, y + 11, 3.6); gem(K, o.gem, 0, y - 17, 3.4); }
  } },
  eye: { name: 'Eldritch eye', slot: 'neck', family: 'Pendants', mat: 'obsidian', gem: 'amber', fx: [0, 15, 16], draw(K, o) {
    const { grade: g, mat: m } = o, y = 15, n = [4, 6, 8, 10, 12][g], L = [5, 6, 7, 8, 10][g];
    // the wavy fringe round the eye: feelers, more and longer with the grade
    const fr = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.3, x0 = Math.cos(a) * 11, y0 = y + Math.sin(a) * 8; fr.push(ribbon(qcurve([x0, y0], [x0 + Math.cos(a + 0.6) * L, y0 + Math.sin(a + 0.6) * L], [x0 + Math.cos(a) * (L + 6), y0 + Math.sin(a) * (L + 4)], 6), (t) => 2.6 * (1 - t) + 0.4)); }
    paint(K, fr.join(' '), m, { bb: [0, y, 14], glint: false });
    paint(K, `M -15 ${y} C -8 ${y - 11} 8 ${y - 11} 15 ${y} C 8 ${y + 11} -8 ${y + 11} -15 ${y} Z`, m, { bb: [0, y, 12] });
    K.shape(`M -11 ${y} C -6 ${y - 7.5} 6 ${y - 7.5} 11 ${y} C 6 ${y + 7.5} -6 ${y + 7.5} -11 ${y} Z`, { color: '#F3E9D2', shadow: 1.2, side: false });
    gem(K, { c: GEMS[o.gem].c, cut: 'round' }, 0, y, 5.6, { shadow: 1 });
    K.shape(ell(0, y, 1.5, 4.6), { fill: INK, shadow: 0, side: false });
    bail(K, Math.max(1, g), m, 0, 0);
  } },
  // ======== holy symbols (Radiant's look: sun discs; and others for other faiths)
  sun: holy((K, o, r, y) => { const { grade: g, mat: m } = o, rays = [6, 8, 12, 16, 16][g];
    if (g === 0) { paint(K, blob(wobble(0, y, r - 1, r - 1.6, 9, 0.1, 6)), m, { bb: [0, y, r], decor: around(0, y, 6, r - 3.6).map(([x, yy]) => line([[x * 0.55, y + (yy - y) * 0.55], [x, yy]], shade(M(m).c, 0.55), 1.6, 0.7)).join('') }); twine(K, 0, y + 1, r - 2); return; }
    paint(K, poly(star(0, y, rays, g >= 2 ? r + 9 : r + 5, r - 2)), m, { bb: [0, y, r] });
    paint(K, circ(0, y, r - 4), m, { bb: [0, y, r - 4], shadow: 1.4 });
    if (g >= 3) gem(K, o.gem || 'amber', 0, y, 4);
  }, { name: 'Sun disc', lift: "the Cleric's gold sun emblem" }),
  wheel: holy((K, o, r, y) => { const { grade: g, mat: m } = o, sp = [4, 6, 8, 8, 8][g];
    const spokes = around(0, y, sp, r - 1.5).map(([x, yy]) => band([[0, y], [x, yy]], 1.6)).join(' ');
    paint(K, ring(0, y, r - 1.2, 3.6), m, { bb: [0, y, r], rule: 'evenodd' });
    paint(K, spokes + ' ' + circ(0, y, 3.6), m, { bb: [0, y, 4], shadow: 1.2 });
    if (g >= 3) paint(K, around(0, y, sp, r + 1.4).map(([x, yy]) => circ(x, yy, 2.6)).join(' '), m, { bb: [0, y, r], shadow: 1.2, glint: false });
  }, { name: 'Star wheel' }),
  crescent: holy((K, o, r, y) => { const { grade: g, mat: m } = o;
    paint(K, `M ${f(-r * 0.2)} ${f(y - r)} A ${f(r)} ${f(r)} 0 1 0 ${f(r * 0.85)} ${f(y + r * 0.55)} A ${f(r * 0.85)} ${f(r * 0.85)} 0 1 1 ${f(-r * 0.2)} ${f(y - r)} Z`, m, { bb: [-3, y, r] });
    if (g >= 2) paint(K, poly(star(r * 0.45, y - r * 0.15, 4, 5.6, 2)), m, { bb: [5, y - 2, 4], shadow: 1.2 });
  }, { name: 'Crescent moon', mat: 'silver' }),
  holystar: holy((K, o, r, y) => { const { grade: g, mat: m } = o;
    paint(K, poly(star(0, y, 6, r + 1.5, r * 0.55)), m, { bb: [0, y, r] });
    if (g >= 1) paint(K, poly(star(0, y, 6, r * 0.55, r * 0.3, 0)), m, { bb: [0, y, 4], shadow: 1 });
    if (g >= 3) gem(K, o.gem || 'sapphire', 0, y, 3.6);
  }, { name: 'Six-point star', mat: 'silver' }),
  hand: holy((K, o, r, y) => { const { grade: g, mat: m } = o; // an open palm: a blessing
    // (p25-gear: 0.8 of round 25's size from the fine grade up, so the dark field shows round it inside the rim)
    const k = g >= 2 ? 0.8 : 1, Y = (v) => y + 1 + (v - y - 1) * k;
    const fingers = [-7.2, -2.4, 2.4, 7.2].map((x, i) => rr(x * k, Y(y - 5 - (i === 1 || i === 2 ? 2 : 0)), 4.4 * k, 13 * k, 2.2 * k)).join(' ');
    paint(K, fingers + ' ' + rr(0, Y(y + 4), 19 * k, 15 * k, 6 * k) + ' ' + band([[-9 * k, Y(y + 4)], [-13.5 * k, Y(y - 3)]], 2.4 * k), m, { bb: [0, y, r], shadow: g >= 2 ? 1.2 : 2.4 });
    if (g >= 2) K.raw(`<circle cx="0" cy="${f(Y(y + 4))}" r="${f(3 * k)}" fill="${shade(M(m).c, 0.62)}" opacity="0.8"/>`);
    if (g >= 3) gem(K, o.gem || 'ruby', 0, Y(y + 4), 3.4 * k);
  }, { name: 'Open hand' }),
  // ======== lucky charms
  rabbitfoot: { name: "Rabbit's foot", slot: 'neck', family: 'Lucky charms', mat: 'silver', fx: [0, 18, 14], hang: 3, draw(K, o) {
    const { grade: g, mat: m } = o, fur = '#E9E2D4';
    // fuzzy outline: a soft lumpy oval, toes at the end
    const pts = wobble(0, 19, 8.5, 13, 16, 0.08, 9).map(([x, y]) => [x, y > 26 ? y + 1.5 * Math.abs(Math.sin(x)) : y]);
    K.shape(blob(pts), { color: fur, shadow: 2.4, decor: [[-3, 30], [1.5, 31.5], [5, 29.5]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.4" fill="${shade(fur, 0.7)}" opacity="0.7"/>`).join('') + line([[-4, 12], [-2, 18]], shade(fur, 0.75), 1.2, 0.6) + line([[3, 14], [4, 20]], shade(fur, 0.75), 1.2, 0.6) });
    if (g === 0) { K.shape(band([[-8.5, 8], [8.5, 8]], 2) + ' ' + circ(0, 3, 3), { color: TWINE, shadow: 1.2 }); return; }
    paint(K, rr(0, 6, 15, g >= 2 ? 9 : 7, 3) + (g >= 2 ? ' ' + circ(0, 0, 3) : ''), m, { bb: [0, 6, 7], shadow: 1.6 });
    if (g >= 3) paint(K, `M -4 1 C -9 -2 -12 2 -12 8 L -7 6 Z M 4 1 C 9 -2 12 2 12 8 L 7 6 Z`, m, { bb: [0, 3, 6], glint: false, shadow: 1.2 });
    if (g >= 4) gem(K, o.gem || 'emerald', 0, 6, 3.6);
  } },
  horseshoe: { name: 'Horseshoe', slot: 'neck', family: 'Lucky charms', mat: 'iron', fx: [0, 15, 15], draw(K, o) {
    const { grade: g, mat: m } = o, y = 16, R = 12.5, w = 6;
    const outer = [], inner = []; for (let i = 0; i <= 14; i++) { const a = (-35 + i * 250 / 14 + 180) * Math.PI / 180; outer.push([Math.cos(a) * R, y - Math.sin(a) * R * 1.05]); inner.push([Math.cos(a) * (R - w), y - Math.sin(a) * (R - w) * 1.05]); }
    // open end up (keeps the luck in): the shoe's ends point up, the round at the bottom
    const pts = outer.map(([x, yy]) => [x, 2 * y - yy]).concat(inner.reverse().map(([x, yy]) => [x, 2 * y - yy]));
    const holes = around(0, y, 7, R - w / 2, 160).filter(([, yy]) => yy > y - 6).map(([x, yy]) => `<circle cx="${f(x)}" cy="${f(yy)}" r="1.1" fill="${shade(M(m).c, 0.45)}"/>`).join('');
    paint(K, blob(pts, 0.4), m, { bb: [0, y, R], decor: g >= 1 ? holes : '' });
    if (g >= 2) paint(K, [-1, 1].map((s) => circ(s * (R - w / 2) * 0.95, y - 6.5, 2.8)).join(' '), m, { bb: [0, y - 6, 3], shadow: 1.2, glint: false });
    if (g >= 3) gem(K, o.gem || 'ruby', 0, y + R - w / 2, 3.4);
    if (g >= 4) paint(K, poly(star(0, y - 2, 4, 6.5, 2.2)), m, { bb: [0, y - 2, 5], shadow: 1.2 });
    K.shape(band([[-(R - w / 2) * 0.95, y - 8], [0, 0], [(R - w / 2) * 0.95, y - 8]], 1.3), { color: g === 0 ? TWINE : CORD, shadow: 1, own: false });
  } },
  clover: { name: 'Four-leaf clover', slot: 'neck', family: 'Lucky charms', mat: 'jade', fx: [0, 15, 14], draw(K, o) {
    const { grade: g, mat: m } = o, y = 15;
    if (g >= 2) frameBehind(K, g, 'gold', 0, y, 11);
    const leaf = (a) => { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), T = (x, yy) => [x * c - yy * s, y + x * s + yy * c]; return blob([T(0, -1), T(-5.5, -6), T(-4, -11), T(0, -9), T(4, -11), T(5.5, -6)], 1); };
    paint(K, [0, 90, 180, 270].map((a) => leaf(a + 45)).join(' ') + ' ' + band([[0, y], [3, y + 8], [2, y + 13]], 1.4), m, { bb: [0, y, 10] });
    if (g >= 3) gem(K, o.gem || 'pearl', 0, y, 3);
    if (g === 0) twine(K, 0, y - 6, 4); else bail(K, g, g >= 2 ? 'gold' : m, 0, 0);
  } },
  dice: { name: 'Lucky dice', slot: 'neck', family: 'Lucky charms', mat: 'bone', fx: [0, 14, 14], draw(K, o) {
    const { grade: g, mat: m } = o;
    const keep = K.P, die = (x, y, a, s, pips) => { const [px, py] = (K.P = keep, K.at(x, y)); K.P = { ...keep, x: px, y: py, a: keep.a + a };
      paint(K, rr(0, 0, s, s, 2.4), m, { bb: [0, 0, s / 2], grain: false, decor: pips.map(([px, py]) => `<circle cx="${f(px * s * 0.28)}" cy="${f(py * s * 0.28)}" r="${f(s * 0.1)}" fill="${isMetal(m) ? shade(M(m).c, 0.45) : '#2B2230'}"/>`).join('') }); };
    const n = g >= 3 ? 3 : 2, s = g >= 2 ? 13 : 12;
    die(-7, 15, -14, s, [[-1, -1], [0, 0], [1, 1]]);
    die(7, 18, 18, s, [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]);
    if (n === 3) die(0, 30, 6, s - 2, [[-1, -1], [1, 1]]);
    K.P = keep;
    if (g === 0) K.shape(circ(0, 4, 3), { color: TWINE, shadow: 1.2 }); else bail(K, g, 'gold', 0, 2);
    if (g >= 4) gem(K, o.gem || 'ruby', 0, 4, 3.2);
  } },
  key: { name: 'Key', slot: 'neck', family: 'Lucky charms', mat: 'iron', fx: [0, 18, 16], hang: 7, draw(K, o) {
    // (round 25, hung lower so its bow shows below the chin; the designer: "Better key hoop"): the bow is one bold round
    // ring with a collar where it meets the shaft, at every grade (round 24's fine key had three small rings)
    const { grade: g, mat: m } = o, R = [6, 6.6, 7, 7.4, 7.8][g], wd = [3.2, 3.6, 3.8, 4, 4.2][g];
    paint(K, g === 0 ? blob(wobble(0, 6, R, R, 9, 0.07, 3)) + ' ' + blob(wobble(0, 6, R - wd, R - wd, 9, 0.07, 3)) : ring(0, 6, R - wd / 2, wd), m, { bb: [0, 6, R], rule: 'evenodd' });
    const top = 6 + R - 1, teeth = g === 0 ? 'M 1 29 H 7 V 33 H 1 Z' : 'M 1 28 H 8 V 31 H 5 V 33 H 8 V 36 H 1 Z';
    paint(K, rr(0, (top + 35) / 2, 4.2, 35 - top, 1.6) + ' ' + teeth + (g >= 1 ? ' ' + rr(0, top + 1.6, 8.6, 3.6, 1.4) : ''), m, { bb: [0, 24, 6] });
    if (g >= 3) gem(K, o.gem || 'sapphire', 0, top + 1.6, g >= 4 ? 2.4 : 2, { shadow: 0.6 });
    if (g >= 4) paint(K, [-1, 1].map((s) => blob([[s * (R - 1), 2], [s * (R + 7), -1], [s * (R + 8), 5], [s * (R + 3), 9]])).join(' '), m, { bb: [0, 4, 10], shadow: 1 });
  } },
  // ======== strung round the neck
  teeth: { name: 'Tooth necklace', slot: 'neck', family: 'Teeth and claws', mat: 'bone', strung: true, fx: [100, 162, 20], draw(K, o) {
    strung(K, o, (K, big, i, g) => { const L = big ? 14 : 10.5, w = big ? 4.6 : 3.6;
      paint(K, `M ${-w} 0 C ${-w} ${L * 0.5} ${-w * 0.4} ${L * 0.85} ${w * 0.3} ${L} C ${w * 0.6} ${L * 0.7} ${w} ${L * 0.4} ${w} 0 Z`, o.mat, { bb: [0, L / 2, w], grain: false }); });
  } },
  shells: { name: 'Shell string', slot: 'neck', family: 'Teeth and claws', mat: 'bone', strung: true, fx: [100, 162, 20], draw(K, o) {
    strung(K, o, (K, big) => { const r = big ? 6.6 : 5;
      paint(K, ell(0, r * 0.9, r * 0.72, r), o.mat, { bb: [0, r, r], grain: false, decor: line([[0, r * 0.3], [0.6, r * 0.9], [0, r * 1.5]], shade(M(o.mat).c, 0.55), 1.6, 0.8) }); });
  } },
  coins: { name: 'Coin string', slot: 'neck', family: 'Teeth and claws', mat: 'gold', strung: true, fx: [100, 162, 20], draw(K, o) {
    // plain coins, fewer and bigger (the designer: "Detail might also be getting too fine")
    strung(K, o, (K, big) => { const r = big ? 7.4 : 6; paint(K, circ(0, r - 1, r), o.mat, { bb: [0, r, r] }); }, { tilt: 0.4, caps: false, mat2: 'gold', counts: [3, 5, 5, 7, 7], spacers: false });
  } },
  beads: { name: 'Bead string', slot: 'neck', family: 'Beads', mat: 'wood', gem: 'ruby', strung: true, fx: [100, 160, 20], lift: 'folk.js bead string (wooden beads, one big one in front)', draw(K, o) {
    const g = o.grade, pts = qcurve([66, 136], [100, 180], [134, 136], [9, 11, 13, 13, 15][g]).slice(1, -1), mid = Math.floor(pts.length / 2);
    const big = pts[mid], rest = pts.filter((_, i) => i !== mid);
    if (o.whole) { const back = qcurve([66, 136], [100, 96], [134, 136], 11).slice(1, -1); paint(K, back.map(([x, y]) => circ(x, y, 4.8)).join(' '), o.mat, { bb: [100, 120, 30], grain: false }); }
    const sizes = (i) => g === 0 ? 4.8 + 1.2 * Math.sin(i * 2.3) : 5.2;
    paint(K, rest.map(([x, y], i) => circ(x, y, sizes(i))).join(' '), o.mat, { bb: [100, 152, 30], grain: false });
    if (g >= 2) K.shape(rest.filter((_, i) => i % 2 === 1).map(([x, y]) => circ(x, y + 0.4, 3.4)).join(' '), { color: M('gold').c, kind: 'metal', shadow: 1.2 });
    if (g >= 1) gem(K, { c: GEMS[o.gem].c, cut: g >= 4 ? GEMS[o.gem].cut : 'round' }, big[0], big[1] + 1, g >= 4 ? 8 : 7.2, { shadow: 2 });
    else paint(K, circ(big[0], big[1] + 1, 7), 'clay', { bb: [big[0], big[1], 7] });
    if (g >= 3) paint(K, ring(big[0], big[1] + 1, g >= 4 ? 9 : 8.2, 2.2), 'gold', { rule: 'evenodd', bb: [big[0], big[1], 9], shadow: 1 });
  } },
  prayer: { name: 'Prayer beads', slot: 'neck', family: 'Beads', mat: 'wood', gem: 'ruby', strung: true, fx: [100, 160, 22], lift: "the Monk's big wooden beads and red bead under the chin", draw(K, o) {
    const g = o.grade, pts = qcurve([62, 138], [100, 178], [138, 138], 9).slice(1, -1), mid = 3;
    if (o.whole) { const back = qcurve([62, 138], [100, 96], [138, 138], 9).slice(1, -1); paint(K, back.map(([x, y]) => circ(x, y, 7)).join(' '), o.mat, { bb: [100, 120, 30], grain: false }); }
    paint(K, pts.filter((_, i) => i !== mid).map(([x, y], i) => circ(x, y, g === 0 ? 6.4 + 1.2 * Math.sin(i * 2.1) : 7.6)).join(' '), o.mat, { bb: [100, 152, 30], grain: false });
    if (g >= 2) K.shape(pts.filter((_, i) => i === 1 || i === 5).map(([x, y]) => circ(x, y, 5.2)).join(' '), { color: M('gold').c, kind: 'metal', shadow: 1.2 });
    const [bx, by] = pts[mid];
    gem(K, { c: g === 0 ? M(o.mat).c : GEMS[o.gem].c, cut: 'round' }, bx, by + 1, g >= 3 ? 11 : 10, { shadow: 2.2 });
    if (g >= 4) paint(K, ring(bx, by + 1, 12.4, 2.4), 'gold', { rule: 'evenodd', bb: [bx, by, 12], shadow: 1 });
  } },
  rosary: { name: 'Rosary', slot: 'neck', family: 'Beads', mat: 'wood', strung: true, fx: [100, 166, 14], draw(K, o) {
    // (round 25 redo, the designer: "Don't like execution"): bigger beads, fewer, and a plain cross under the chin, no tail
    const g = o.grade, pts = qcurve([66, 136], [100, 178], [134, 136], 13).slice(1, -1), mid = Math.floor(pts.length / 2);
    if (o.whole) { const back = qcurve([66, 136], [100, 96], [134, 136], 13).slice(1, -1); paint(K, back.map(([x, y]) => circ(x, y, 3.8)).join(' '), o.mat, { bb: [100, 120, 30], grain: false }); }
    paint(K, pts.filter((_, i) => i !== mid).map(([x, y], i) => circ(x, y, g >= 2 && i % 4 === 1 ? 4.8 : 3.9)).join(' '), o.mat, { bb: [100, 152, 30], grain: false });
    const [bx, by] = pts[mid]; K.P = { x: bx, y: by - 1, a: 0, s: 1, m: false };
    const tok = g >= 2 ? 'gold' : o.mat, k = g >= 3 ? 1.15 : 1;
    paint(K, rr(0, 9 * k, 4.6 * k, 19 * k, 1.4) + ' ' + rr(0, 5.4 * k, 14 * k, 4.6 * k, 1.4), tok, { bb: [0, 9, 8] });
    if (g >= 4) gem(K, o.gem || 'ruby', 0, 5.4 * k, 2.6);
    P0(K);
  } },
  feathers: { name: 'Feather fetish', slot: 'neck', family: 'Spirit charms', mat: 'wood', fx: [0, 18, 18], draw(K, o) {
    const g = o.grade, n = [2, 3, 3, 5, 5][g], cols = ['#E9E2D4', '#8E5C3C', '#E9E2D4', '#6F7F9A', '#E9E2D4'];
    const fe = (a, L, c) => { const r = a * Math.PI / 180, T = (x, y) => [x * Math.cos(r) - y * Math.sin(r), y * Math.cos(r) + x * Math.sin(r)];
      K.shape(blob([T(0, 2), T(4, 8), T(4.2, L * 0.6), T(0, L), T(-4.2, L * 0.6), T(-4, 8)], 0.9), { color: c, shadow: 2, decor: line([T(0, 3), T(0, L - 1)], shade(c, 0.6), 1.2, 0.7) + (g >= 3 ? `<path d="${poly([T(-5, L * 0.72), T(5, L * 0.6), T(5, L * 0.7), T(-5, L * 0.82)])}" fill="${shade(c, 0.5)}" opacity="0.6"/>` : '') }); };
    const angles = n === 2 ? [-16, 16] : n === 3 ? [-24, 0, 24] : [-40, -20, 0, 20, 40];
    angles.forEach((a, i) => fe(a, i === Math.floor(n / 2) ? 30 : 25, cols[i % cols.length]));
    // (round 25, the designer: "Remove top bead ... doesn't cast a shadow on the feathers"): the quills tied with a flat binding
    K.shape(rr(0, 4.5, 9, 5, 2), { color: g >= 3 ? '#C4473D' : g >= 1 ? CORD : TWINE, shadow: 0, side: false, own: false });
  } },
  mask: { name: 'Spirit mask', slot: 'neck', family: 'Spirit charms', mat: 'wood', fx: [0, 16, 15], draw(K, o) {
    const { grade: g, mat: m } = o, y = 17;
    if (g >= 3) for (const s of [-1, 1]) K.shape(blob([[s * 9, y - 6], [s * 22, y - 8], [s * 26, y - 2], [s * 20, y + 2], [s * 10, y]], 0.9), { color: s < 0 ? '#E9E2D4' : '#8E5C3C', shadow: 1.8 });
    const face = g === 0 ? blob(wobble(0, y, 10, 13, 9, 0.07, 8)) : g >= 2 ? `M 0 ${y - 14} C 11 ${y - 14} 13 ${y - 6} 12 ${y + 2} C 11 ${y + 10} 6 ${y + 15} 0 ${y + 16} C -6 ${y + 15} -11 ${y + 10} -12 ${y + 2} C -13 ${y - 6} -11 ${y - 14} 0 ${y - 14} Z` : rr(0, y, 21, 27, 7);
    const eyes = [-1, 1].map((s) => `<path d="${ell(s * 4.6, y - 2, 2.6, g >= 2 ? 3.6 : 2.6)}" fill="${INK}" opacity="0.85"/>`).join('') + `<path d="M -4 ${y + 7} Q 0 ${y + 10} 4 ${y + 7}" stroke="${INK}" stroke-width="1.8" fill="none" opacity="0.8" stroke-linecap="round"/>`;
    paint(K, face, m, { bb: [0, y, 12], decor: eyes + (g >= 2 ? `<path d="M -11 ${y - 7} L 11 ${y - 7}" stroke="#C4473D" stroke-width="2.2" opacity="0.85"/>` : ''), grain: g < 2 });
    if (g >= 4) paint(K, poly(star(0, y - 14, 3, 8, 3, -90)), 'gold', { bb: [0, y - 15, 5], shadow: 1.2 });
    bail(K, g, g >= 2 ? 'bronze' : m, 0, 0, TWINE);
  } },
  skull: { name: 'Skull charm', slot: 'neck', family: 'Dark charms', mat: 'bone', fx: [0, 16, 15], draw(K, o) {
    const { grade: g, mat: m } = o, y = 15;
    if (g >= 3) paint(K, [-1, 1].map((s) => `M ${s * 6} ${y - 8} C ${s * 13} ${y - 12} ${s * 17} ${y - 8} ${s * 17} ${y - 16} C ${s * 12} ${y - 12} ${s * 9} ${y - 14} ${s * 4} ${y - 11} Z`).join(' '), g >= 4 ? 'gold' : 'obsidian', { bb: [0, y - 12, 8], shadow: 1.6 });
    const sk = `M 0 ${y - 12} C 9 ${y - 12} 12 ${y - 6} 12 ${y} C 12 ${y + 4} 9 ${y + 6} 7 ${y + 7} L 7 ${y + 12} C 4 ${y + 14} -4 ${y + 14} -7 ${y + 12} L -7 ${y + 7} C -9 ${y + 6} -12 ${y + 4} -12 ${y} C -12 ${y - 6} -9 ${y - 12} 0 ${y - 12} Z`;
    const holes = [-1, 1].map((s) => `<path d="${ell(s * 4.6, y + 0.5, 3.2, 3.6)}" fill="${INK}" opacity="0.9"/>`).join('') + `<path d="M -1.2 ${y + 6} L 0 ${y + 4} L 1.2 ${y + 6} Z" fill="${INK}" opacity="0.85"/>` + [-3, 0, 3].map((x) => line([[x, y + 9], [x, y + 12.5]], INK, 1, 0.6)).join('');
    paint(K, sk, m, { bb: [0, y, 12], decor: holes, grain: false });
    if (g >= 4) paint(K, poly([[-9, y - 10], [-7, y - 18], [-3.5, y - 13], [0, y - 20], [3.5, y - 13], [7, y - 18], [9, y - 10]]), 'gold', { bb: [0, y - 14, 6], shadow: 1.4 });
    bail(K, g, g >= 2 ? 'iron' : m, 0, 0, TWINE);
  } },
  medal: { name: 'Medal', slot: 'neck', family: 'Honours', mat: 'bronze', fx: [0, 15, 12], draw(K, o) {
    // (round 25 redo): a short ribbon from under the chin to the medal; each grade a new outline
    const { grade: g, mat: m } = o, y = 15, c1 = '#B23A48', c2 = '#F1E6CF';
    K.shape(poly([[-6, -6], [6, -6], [5, y - 6], [-5, y - 6]]), { color: c1, shadow: 1.6, decor: `<rect x="-1.8" y="-6" width="3.6" height="${y}" fill="${c2}"/>` });
    if (g >= 3) paint(K, circ(0, y, 14), m, { bb: [0, y, 14] }); // a plate behind the star
    paint(K, g <= 1 ? circ(0, y, 9.5) : g === 2 ? poly(star(0, y, 5, 12, 6.2)) : poly(star(0, y, 8, 12.5, 8.6, -90 + 22.5)), g >= 3 ? 'gold' : m, { bb: [0, y, 11], shadow: g >= 3 ? 1.2 : 2.4 });
    if (g >= 4) gem(K, o.gem || 'ruby', 0, y, 4.2);
    else if (g >= 3) paint(K, circ(0, y, 4.6), m, { bb: [0, y, 5], shadow: 1 });
  } },
  torc: { name: 'Torc', slot: 'neck', family: 'Honours', mat: 'gold', strung: true, fx: [100, 156, 18], lift: 'folk.js torc (a thick open ring, its knobs meeting in front)', draw(K, o) {
    // (round 25 redo): folk.js's torc, heavier and with bigger knobs by grade; no twist marks
    const { grade: g, mat: m } = o, w = [3.6, 4.2, 4.8, 5.2, 5.6][g], kr = [5, 6.2, 7, 7.6, 8.2][g];
    const sideSpine = (s) => qcurve([100 + s * 36, 132], [100 + s * 30, 156], [100 + s * 10, 158], 10);
    if (o.whole) paint(K, band(qcurve([64, 132], [100, 96], [136, 132], 11), w), m, { bb: [100, 110, 30] });
    for (const s of [-1, 1]) paint(K, band(sideSpine(s), w), m, { bb: [100 + s * 26, 150, 10], c: s > 0 ? shade(M(m).c, 0.9) : null });
    for (const s of [-1, 1]) { paint(K, circ(100 + s * 9.5, 159, kr), m, { bb: [100 + s * 9.5, 159, kr] }); if (g >= 3) gem(K, o.gem || 'ruby', 100 + s * 9.5, 159, kr * (g >= 4 ? 0.66 : 0.5), { shadow: 1 }); }
  } },
  collar: { name: 'Jewelled collar', slot: 'neck', family: 'Honours', mat: 'gold', gem: 'sapphire', strung: true, fx: [100, 156, 24], draw(K, o) {
    // (round 25 redo): a broad collar lying round the neck on the shoulders; the head covers its inside, so it shows as
    // a band round the head's lower half. Grades: a plain band, then a scalloped edge, gems, points, a drop in front.
    const { grade: g, mat: m } = o, cx = 100, cy = 106, R = 55, Ri = 44;
    const edge = Array.from({ length: 144 }, (_, i) => { const a = i / 144 * Math.PI * 2, k = g === 0 ? 0 : g < 3 ? 2 * Math.max(0, Math.cos(a * 16)) : 4.5 * Math.pow(Math.max(0, Math.cos(a * 8)), 3); return [cx + Math.cos(a) * (R + k), cy + Math.sin(a) * (R + k) * 0.96]; });
    paint(K, poly(edge) + ' ' + ell(cx, cy, Ri, Ri * 0.96), m, { rule: 'evenodd', bb: [cx, cy, R] });
    if (g >= 2) Array.from({ length: 5 }, (_, i) => (40 + i * 25) * Math.PI / 180).forEach((a) => gem(K, o.gem, cx + Math.cos(a) * (R + Ri) / 2, cy + Math.sin(a) * (R + Ri) / 2 * 0.96, g >= 4 ? 3.6 : 3, { shadow: 0.8 }));
    if (g >= 4) { drop(K, m, cx, cy + R + 1, 4.4); }
  } },
  office: { name: 'Chain of office', slot: 'strap', family: 'Honours', mat: 'gold', fx: [100, 170, 14], draw(K, o) {
    // (round 25 redo): a heavy chain over both shoulders down to a badge under the chin: square plates on a thick line
    const { grade: g, mat: m } = o, wd = [2.2, 2.6, 2.8, 3, 3.2][g];
    const sp = [...qcurve([36, 96], [56, 156], [100, 160], 12), ...qcurve([100, 160], [144, 156], [164, 96], 12).slice(1)];
    if (o.whole) sp.unshift(...qcurve([164, 96], [100, 54], [36, 96], 13).slice(0, -1));
    paint(K, band(sp, wd), m, { bb: [100, 140, 40] });
    const plates = sp.filter((_, i) => i % 4 === 2 && Math.abs(sp[i][0] - 100) > 14);
    K.shape(plates.map(([x, y]) => rr(x, y, wd * 3.2, wd * 3.2, 1.2)).join(' '), { color: M(m).c, kind: 'metal', shadow: 1.2 });
    if (g >= 3) plates.forEach(([x, y]) => gem(K, o.gem || 'ruby', x, y, wd * 0.9, { shadow: 0.6 }));
    K.P = { x: 100, y: 158, a: 0, s: 1, m: false };
    const badge = g === 0 ? circ(0, 10, 8.5) : g === 1 ? `M -9 2 H 9 V 11 C 9 17 4.5 20 0 22 C -4.5 20 -9 17 -9 11 Z` : g === 2 ? poly(star(0, 11, 8, 12, 8.8, -90 + 22.5)) : poly(star(0, 12, 12, 14.5, 10));
    paint(K, badge, m, { bb: [0, 11, 11] });
    if (g >= 2) gem(K, o.gem || 'ruby', 0, g >= 3 ? 12 : 11, g >= 4 ? 5.4 : 4.2);
    P0(K);
  } },
  // ======== ears (round 25 redo: the piece's frame is the ear lobe, at folk.js's size, hanging down onto the shoulder;
  // nothing reaches the hands, nothing bigger than reads; the designer: "Quality was just not the best for all of them")
  hoops: { name: 'Hoop earrings', slot: 'ear', family: 'Earrings', mat: 'gold', fx: [0, 7, 8], lift: 'folk.js earrings', draw(K, o) {
    const { grade: g, mat: m } = o, R = [5.4, 6.2, 6.6, 7, 7.4][g], w = [2.6, 3, 3.4, 3.6, 3.8][g];
    paint(K, g === 0 ? blob(wobble(0, R - 1, R, R, 9, 0.08, 2)) + ' ' + blob(wobble(0, R - 1, R - w, R - w, 9, 0.08, 2)) : ring(0, R - 1, R - w / 2, w), m, { bb: [0, R, R], rule: 'evenodd' });
    if (g >= 2) gem(K, o.gem || 'ruby', 0, 2 * R - 1.5, g >= 4 ? 3 : 2.4, { shadow: 1 });
    if (g >= 3) paint(K, circ(0, -0.5, 2.4), m, { bb: [0, 0, 2], shadow: 0.8 });
  } },
  studs: { name: 'Ear studs', slot: 'ear', family: 'Earrings', mat: 'gold', fx: [0, 0, 6], lift: 'folk.js studs', draw(K, o) {
    const { grade: g, mat: m } = o;
    if (g >= 3) paint(K, poly(star(0, 0, g >= 4 ? 8 : 6, 6.4, 4)), m, { bb: [0, 0, 6], shadow: 1.2 });
    paint(K, g === 0 ? blob(wobble(0, 0, 3.6, 3.6, 7, 0.12, 4)) : circ(0, 0, 4), m, { bb: [0, 0, 4], shadow: 1.4 });
    if (g >= 2) gem(K, o.gem || 'sapphire', 0, 0, 2.8, { shadow: 0.8 });
  } },
  gemdrops: { name: 'Gem drops', slot: 'ear', family: 'Earrings', mat: 'silver', gem: 'emerald', fx: [0, 9, 8], draw(K, o) {
    const { grade: g, mat: m } = o, y = [7, 8, 8.5, 9, 9.5][g], r = [3.4, 3.8, 4, 4.2, 4.4][g];
    paint(K, band([[0, -1], [0, y - r]], 0.9) + ' ' + circ(0, -1, 2), m, { bb: [0, 2, 2], shadow: 1 });
    if (g >= 2) paint(K, g >= 3 ? poly(star(0, y, 8, r + 2.4, r + 1)) : circ(0, y, r + 1.5), m, { bb: [0, y, r + 2], shadow: 1.4 });
    gem(K, g === 0 ? { c: GEMS[o.gem].c, cut: 'cabochon' } : o.gem, 0, y, r, { shadow: g >= 2 ? 0.8 : 1.4 });
    if (g >= 4) gem(K, o.gem, 0, y + r + 3.4, 2.2, { shadow: 0.8 });
  } },
  featherear: { name: 'Feather earring', slot: 'ear', family: 'Earrings', mat: 'wood', fx: [0, 9, 8], draw(K, o) {
    const g = o.grade, L = [12, 13, 14, 15, 16][g], c = g >= 3 ? '#6F7F9A' : '#E9E2D4';
    K.P = { ...K.P, a: K.P.a + (K.P.m ? -14 : 14) };
    K.shape(blob([[0, 2], [3.2, 6], [3.4, L * 0.62], [0, L], [-3.4, L * 0.62], [-3.2, 6]], 0.9), { color: c, shadow: 1.6, decor: line([[0, 3], [0, L - 1]], shade(c, 0.6), 1.1, 0.7) });
    paint(K, circ(0, 1, g >= 1 ? 2.6 : 2.2), g >= 2 ? 'gold' : o.mat, { bb: [0, 1, 2], shadow: 0, own: false }); // (no shadow on the feather)
  } },
  fangear: { name: 'Fang earring', slot: 'ear', family: 'Earrings', mat: 'bone', fx: [0, 7, 7], draw(K, o) {
    const g = o.grade, L = [9, 10, 11, 12, 13][g], w = 3.4;
    paint(K, `M ${-w} 2 C ${-w} ${L * 0.5} ${-w * 0.3} ${L * 0.85} ${w * 0.6} ${L + 2} C ${w * 0.7} ${L * 0.7} ${w} ${L * 0.4} ${w} 2 Z`, o.mat, { bb: [0, L / 2, w], grain: false });
    if (g >= 2) paint(K, rr(0, 2, 8.4, 3.8, 1.6), g >= 4 ? 'gold' : 'bronze', { bb: [0, 2, 4], shadow: 1 });
    else K.shape(circ(0, 1, 2.2), { color: TWINE, shadow: 1 });
    if (g >= 3) gem(K, o.gem || 'ruby', 0, 2, 1.8, { shadow: 0.6 });
  } },
  plug: { name: 'Ear plug', slot: 'ear', family: 'Earrings', mat: 'wood', fx: [0, 1, 6], draw(K, o) {
    const g = o.grade, R = [4, 4.6, 5, 5.4, 5.8][g], y = 1;
    paint(K, g === 0 ? blob(wobble(0, y, R, R, 7, 0.1, 6)) : circ(0, y, R), o.mat, { bb: [0, y, R], grain: false, shadow: 1.4 });
    if (g >= 1) K.raw(`<circle cx="0" cy="${y}" r="${f(R * 0.48)}" fill="${shade(M(o.mat).c, 0.55)}" opacity="0.85"/>`);
    if (g >= 2) paint(K, ring(0, y, R + 0.4, 1.8), 'gold', { rule: 'evenodd', bb: [0, y, R], shadow: 0.8 });
    if (g >= 3) gem(K, o.gem || 'jet', 0, y, R * 0.46, { shadow: 0.6 });
  } },
  // ======== nose (folk.js's nose ring sits at 100, 142; round 25: the same spot and size, grades add weight and a bead)
  nosering: { name: 'Nose ring', slot: 'nose', family: 'Nose rings', mat: 'gold', fx: [0, 4, 5], lift: 'folk.js nose ring', draw(K, o) {
    const g = o.grade, r = [3, 3.4, 3.6, 3.8, 4][g], w = [2, 2.3, 2.5, 2.7, 2.9][g];
    paint(K, ring(0, r, r, w), o.mat, { rule: 'evenodd', bb: [0, r, r], shadow: 1 });
    if (g >= 3) gem(K, o.gem || 'ruby', 0, 2 * r, g >= 4 ? 2 : 1.7, { shadow: 0.6 });
  } },
  bullring: { name: 'Septum ring', slot: 'nose', family: 'Nose rings', mat: 'iron', fx: [0, 5, 6], draw(K, o) {
    const g = o.grade, R = [4.2, 4.8, 5.2, 5.6, 6][g], br = [1.8, 2, 2.2, 2.4, 2.6][g];
    const arcP = Array.from({ length: 13 }, (_, i) => { const a = (15 + i * 150 / 12) * Math.PI / 180; return [Math.cos(a) * R, 1 + Math.sin(a) * R]; });
    paint(K, band(arcP, 1.2) + ' ' + [arcP[0], arcP[12]].map(([x, y]) => circ(x, y, br)).join(' '), o.mat, { bb: [0, 4, R], shadow: 1 });
    if (g >= 4) gem(K, o.gem || 'ruby', 0, 1 + R, 1.8, { shadow: 0.6 });
  } },
  // ======== wrists (the hand's frame: the wrist's edge at y 0, fingers toward +y). Round 25: on the wrist, not up the
  // hand; pieces that stack are one shape, so one never shades the next ("No layered shadow")
  bangles: { name: 'Bangles', slot: 'wrist', family: 'Bracelets', mat: 'gold', fx: [0, 2, 10], lift: 'folk.js bangles', draw(K, o) {
    const { grade: g, mat: m } = o, w = o.handW, n = [1, 1, 2, 2, 3][g], ys = [2.2, 5.4, 8.6].slice(0, n);
    const d = ys.map((y) => (g === 0 ? blob(wobble(0, y, w / 2 + 1.5, 3, 10, 0.12, 3)) : rr(0, y, w + 2.5, 5, 2.5))).join(' ');
    paint(K, d, m, { bb: [0, 4, w / 2], decor: ys.slice(1).map((y) => `<rect x="-30" y="${f(y - 2.6)}" width="60" height="1.1" fill="${shade(M(m).c, 0.6)}" opacity="0.7"/>`).join('') });
    if (g >= 4) [-1, 0, 1].forEach((k) => gem(K, o.gem || 'ruby', k * w * 0.28, 2.2, 1.9, { shadow: 0.6 }));
  } },
  armcuff: { name: 'Wide cuff', slot: 'wrist', family: 'Bracelets', mat: 'bronze', fx: [0, 2, 10], draw(K, o) {
    // (round 25: at the wrist, its top edge just past the hand's, not up the hand: the designer "Too far up the hands")
    const { grade: g, mat: m } = o, w = o.handW, h = [6, 6.5, 7, 7.5, 8][g], y0 = -2;
    const shapeD = g === 0 ? poly([[-w / 2 - 1.5, y0], [w / 2 + 1.5, y0 - 0.5], [w / 2 + 2, y0 + h], [-w / 2 - 2, y0 + h + 0.5]]) : g >= 3 ? poly([[-w / 2 - 2, y0], [w / 2 + 2, y0], [w / 2 + 3.4, y0 + h / 2], [w / 2 + 2, y0 + h], [-w / 2 - 2, y0 + h], [-w / 2 - 3.4, y0 + h / 2]]) : rr(0, y0 + h / 2, w + 4, h, 2);
    paint(K, shapeD, m, { bb: [0, y0 + h / 2, w / 2] });
    if (g >= 2) gem(K, o.gem || 'sapphire', 0, y0 + h / 2, g >= 4 ? 3 : 2.4, { shadow: 0.6 });
  } },
  beadwrist: { name: 'Bead bracelet', slot: 'wrist', family: 'Bracelets', mat: 'wood', fx: [0, 2, 10], draw(K, o) {
    // (round 25: bigger beads, closer, a little overlap: the designer)
    const g = o.grade, w = o.handW, r = [3.6, 3.8, 4, 4.1, 4.2][g], n = Math.floor((w + 4) / (r * 1.55)) + 1;
    const xs = Array.from({ length: n }, (_, i) => -(w + 4) / 2 + (w + 4) * i / (n - 1)), y = 1.6;
    cluster(K, xs.map((x, i) => circ(x, y, g === 0 ? r + Math.sin(i * 2.4) * 0.5 : r)), o.mat, { shadow: 1.4 });
    if (g >= 2) gem(K, o.gem || 'ruby', 0, y, r + 0.6, { shadow: 0.6 });
  } },
  charmwrist: { name: 'Charm bracelet', slot: 'wrist', family: 'Bracelets', mat: 'silver', fx: [0, 4, 14], draw(K, o) {
    // little charms hanging off the outside of the wrist, past the hand's edge so they show
    const { grade: g, mat: m } = o, w = o.handW, n = [1, 2, 3, 3, 4][g];
    const spots = [[-w / 2 - 4, 6], [w / 2 + 4, 6], [-w / 2 - 5, 12], [w / 2 + 5, 12]].slice(0, n);
    spots.forEach(([x, y], i) => { const d = i === 0 ? circ(x, y, 3.2) : i === 1 ? poly(star(x, y, 5, 4.2, 1.8)) : i === 2 ? `M ${x} ${y - 3} C ${x + 4} ${y - 6} ${x + 5} ${y} ${x} ${y + 3.6} C ${x - 5} ${y} ${x - 4} ${y - 6} ${x} ${y - 3} Z` : rr(x, y, 4.6, 6, 1.4); paint(K, d, m, { bb: [x, y, 3], glint: false, shadow: 1.2 }); });
    paint(K, rr(0, 2.4, w + 4, 3.6, 1.8), m, { bb: [0, 2.4, w / 2], glint: false, shadow: 1.2 });
    if (g >= 4) gem(K, o.gem || 'amethyst', 0, 2.4, 2.6, { shadow: 0.8 });
  } },
  wrap: { name: 'Leather wrap', slot: 'wrist', family: 'Bracelets', mat: 'leather', fx: [0, 4, 12], draw(K, o) {
    const { grade: g, mat: m } = o, w = o.handW, n = [1, 2, 2, 3, 3][g];
    K.shape(ribbon([[w / 2 + 1, 4], [w / 2 + 7, 9], [w / 2 + 9, 16]], (t) => 1.6 - t * 0.5) + ' ' + ribbon([[w / 2 + 1, 4], [w / 2 + 9, 6], [w / 2 + 13, 11]], (t) => 1.6 - t * 0.5), { color: M(m).c, shadow: 1.4 });
    for (let i = 0; i < n; i++) K.shape(band([[-w / 2 - 1.5, 1.4 + i * 3.8], [w / 2 + 1.5, 2.6 + i * 3.8]], 1.9), { color: M(m).c, shadow: 1.4 });
    K.shape(circ(w / 2 + 1, 4, 2.8), { color: shade(M(m).c, 0.9), shadow: 1.2 });
    if (g >= 2) paint(K, rr(0, 3, 6, 5.4, 1.6), 'bronze', { bb: [0, 3, 3], shadow: 1 });
    if (g >= 4) gem(K, o.gem || 'aqua', 0, 3, 2.4, { shadow: 0.8 });
  } },
  spikeband: { name: 'Spiked band', slot: 'wrist', family: 'Bracelets', mat: 'leather', fx: [0, 4, 14], draw(K, o) {
    const g = o.grade, w = o.handW, n = [2, 3, 3, 4, 5][g], L = [4, 5, 6, 7, 8][g];
    const xs = Array.from({ length: n }, (_, i) => -w / 2 + w * (i + 0.5) / n);
    paint(K, [-1, 1].map((s) => poly([[s * (w / 2 + 1), 0], [s * (w / 2 + 1 + L), 3], [s * (w / 2 + 1), 6]])).join(' ') + ' ' + xs.map((x) => circ(x, 3, 1.9)).join(' '), g >= 3 ? 'silver' : 'iron', { bb: [0, 3, w / 2], glint: false, shadow: 1 });
    K.shape(rr(0, 3, w + 3, 6.4, 2), { color: M(o.mat).c, shadow: 1.6, own: true });
    K.shape(xs.map((x) => circ(x, 3, 2)).join(' '), { color: M(g >= 3 ? 'silver' : 'iron').c, kind: 'metal', shadow: 1 });
  } },
  // ======== fingers (the hand's frame, at the knuckles)
  band: { name: 'Plain band', slot: 'finger', family: 'Rings', mat: 'gold', fx: [0, 0, 6], lift: 'folk.js rings', draw(K, o) {
    const g = o.grade; paint(K, rr(0, 0, 7 + g * 0.6, 5 + g * 0.3, 2.2), o.mat, { bb: [0, 0, 3], shadow: 1.2, glint: g > 0 });
  } },
  signet: { name: 'Signet ring', slot: 'finger', family: 'Rings', mat: 'gold', fx: [0, 0, 7], draw(K, o) {
    const g = o.grade, s = [6.4, 7.4, 8, 8.6, 9.2][g];
    paint(K, g >= 3 ? poly([[0, -s / 2 - 1], [s / 2 + 1, 0], [0, s / 2 + 1], [-s / 2 - 1, 0]]) : rr(0, 0, s, s, 1.8), o.mat, { bb: [0, 0, s / 2], decor: `<path d="${poly(star(0, 0, 4, s * 0.32, s * 0.12))}" fill="${shade(M(o.mat).c, 0.55)}" opacity="0.85"/>` });
    if (g >= 4) gem(K, o.gem || 'ruby', 0, 0, 2, { shadow: 0.6 });
  } },
  gemring: { name: 'Gem ring', slot: 'finger', family: 'Rings', mat: 'silver', gem: 'ruby', fx: [0, 1, 8], draw(K, o) {
    const g = o.grade, r = [3.4, 4, 4.6, 5.2, 5.8][g];
    paint(K, rr(0, 0, 7.4, 4.6, 2), o.mat, { bb: [0, 0, 3], glint: false, shadow: 1 });
    if (g >= 3) paint(K, poly(star(0, 1, 6, r + 2.6, r + 0.6)), o.mat, { bb: [0, 1, r], glint: false, shadow: 1 });
    gem(K, g === 0 ? { c: GEMS[o.gem].c, cut: 'cabochon' } : o.gem, 0, 1, r, { shadow: 1.2 });
  } },
  knuckles: { name: 'Knuckle rings', slot: 'finger', family: 'Rings', mat: 'silver', fx: [0, 0, 10], draw(K, o) {
    const g = o.grade, n = [2, 3, 3, 4, 4][g], w = o.handW;
    const xs = Array.from({ length: n }, (_, i) => -w * 0.36 + w * 0.72 * (n === 1 ? 0.5 : i / (n - 1)));
    paint(K, xs.map((x) => rr(x, 0, 5.4, 4.2, 1.6)).join(' '), o.mat, { bb: [0, 0, w / 2], glint: false, shadow: 1.2 });
    if (g >= 2) K.shape(xs.filter((_, i) => i % 2 === (g >= 4 ? i % 2 : 0)).map((x) => circ(x, 0.2, 1.6)).join(' '), { color: GEMS[o.gem || 'ruby'].c, kind: 'gem', shadow: 0.6, side: false });
    if (g >= 3) paint(K, xs.map((x) => poly([[x - 2, 1.4], [x, 5.6], [x + 2, 1.4]])).join(' '), o.mat, { bb: [0, 3, w / 2], glint: false, shadow: 0.8 });
  } },
  clawring: { name: 'Claw ring', slot: 'finger', family: 'Rings', mat: 'silver', fx: [0, 6, 8], draw(K, o) {
    const g = o.grade, L = [8, 10, 11, 13, 14][g];
    paint(K, `M -3 -1 C -3.5 ${L * 0.5} 0 ${L * 0.85} 4 ${L} C 2.6 ${L * 0.6} 3.4 ${L * 0.3} 3 -1 Z`, o.mat, { bb: [0, L / 2, 3], glint: false, shadow: 1.4 });
    paint(K, rr(0, 0, 7.6, 4.8, 2), o.mat, { bb: [0, 0, 3], shadow: 1 });
    if (g >= 3) gem(K, o.gem || 'jet', 0, 0, 2.2, { shadow: 0.6 });
  } },
  // ======== the hip (round 25 redo): hung from the belt at the body's side, under the shoulders and the arm (drawn
  // first in #body), so its top is tucked under the body and the rest shows past the body's edge. The piece's frame:
  // the belt at 0,0, hanging toward +y. Fewer, bigger shapes.
  pouch: { name: 'Coin pouch', slot: 'hip', family: 'Pouches', mat: 'leather', fx: [0, 14, 12], draw(K, o) {
    const { grade: g, mat: m } = o, c = g === 0 ? MATS.cloth.c : M(m).c;
    K.shape(g === 0 ? blob(wobble(0, 15, 11, 10.5, 9, 0.08, 7)) : blob([[0, 5], [9, 7], [12.5, 15], [11, 23], [0, 26], [-11, 23], [-12.5, 15], [-9, 7]], 1), { color: c, shadow: 0 });
    K.shape(rr(0, 4.5, 10, 6, 2.6), { color: shade(c, 0.88), shadow: 1.2 });
    K.shape(band([[-6, 6.6], [6, 6.6]], 1.3), { color: g >= 2 ? M('gold').c : g ? CORD : TWINE, kind: g >= 2 ? 'metal' : 'fill', shadow: 0.8 });
    if (g >= 3) paint(K, circ(0, 16.5, 4.6), 'gold', { bb: [0, 16, 4.6], shadow: 1 });
    if (g >= 4) gem(K, o.gem || 'ruby', 0, 16.5, 3);
  } },
  satchel: { name: 'Belt satchel', slot: 'hip', family: 'Pouches', mat: 'leather', fx: [0, 13, 12], draw(K, o) {
    const { grade: g, mat: m } = o, c = M(m).c, w = [19, 20, 21, 22, 23][g], h = [17, 18, 19, 20, 21][g];
    K.shape(g === 0 ? blob(wobble(0, h / 2 + 3, w / 2, h / 2, 8, 0.06, 2)) : rr(0, h / 2 + 3, w, h, 3.6), { color: c, shadow: 0 });
    K.shape(g >= 3 ? `M ${-w / 2} 3 H ${w / 2} V ${h * 0.5} L 0 ${h * 0.5 + 6} L ${-w / 2} ${h * 0.5} Z` : rr(0, 3 + h * 0.27, w, h * 0.55, 3.6), { color: shade(c, 0.9), shadow: 1.2 });
    if (g >= 2) paint(K, rr(0, g >= 3 ? h * 0.5 + 4 : h * 0.55 + 2, 5.6, 5.6, 1.4), g >= 4 ? 'gold' : 'bronze', { bb: [0, h * 0.5 + 4, 3], shadow: 1 });
    if (g >= 4) gem(K, o.gem || 'emerald', 0, h * 0.5 + 4, 1.8, { shadow: 0.5 });
  } },
  flask: { name: 'Potion flask', slot: 'hip', family: 'Bottles', mat: 'crystal', gem: 'ruby', fx: [0, 15, 12], draw(K, o) {
    const g = o.grade, liq = GEMS[o.gem].c, r = [9, 9.5, 10, 10.5, 11][g], y = 6 + r + 4;
    K.shape((g === 0 ? blob(wobble(0, y, r, r, 9, 0.06, 4)) : circ(0, y, r)) + ' ' + rr(0, y - r - 2, 7, 7, 2.2), { color: '#D6E8EC', shadow: 0, decor: `<path d="M ${-r - 1} ${f(y)} Q 0 ${f(y - 2.4)} ${r + 1} ${f(y)} L ${r + 1} ${f(y + r + 1)} L ${-r - 1} ${f(y + r + 1)} Z" fill="${liq}"/>` });
    K.shape(rr(0, y - r - 5.5, 8, 5, 2), { color: g >= 3 ? M('gold').c : '#B08A5C', kind: g >= 3 ? 'metal' : 'fill', shadow: 1 });
    if (g >= 2) paint(K, band([[-r, y], [r, y]], 1.2), 'bronze', { shadow: 0.8 });
    if (g >= 4) gem(K, o.gem, 0, y - r - 5.5, 2.2, { shadow: 0.5 });
  } },
  hipflask: { name: 'Hip flask', slot: 'hip', family: 'Bottles', mat: 'silver', fx: [0, 14, 11], draw(K, o) {
    const { grade: g, mat: m } = o, w = [15, 16, 17, 17, 18][g], h = [19, 20, 21, 22, 23][g];
    const body = g >= 3 ? `M ${-w / 2} 6 H ${w / 2} C ${w / 2 + 2} ${6 + h * 0.5} ${w / 2} ${6 + h} 0 ${6 + h + 2} C ${-w / 2} ${6 + h} ${-w / 2 - 2} ${6 + h * 0.5} ${-w / 2} 6 Z` : rr(0, 6 + h / 2, w, h, 4.6);
    paint(K, body + ' ' + rr(0, 4, 6.4, 6, 2), m, { bb: [0, 6 + h / 2, w / 2], shadow: 0 });
    paint(K, rr(0, 1.5, 7.6, 4, 1.6), g >= 2 ? 'gold' : m, { bb: [0, 1, 3], shadow: 1 });
    if (g >= 4) gem(K, o.gem || 'sapphire', 0, 6 + h / 2, 3);
  } },
  gourd: { name: 'Gourd', slot: 'hip', family: 'Bottles', mat: 'wood', fx: [0, 16, 12], draw(K, o) {
    const g = o.grade, c = '#C99B4E';
    K.shape(circ(0, 22, [10, 10.5, 11, 11.5, 12][g]) + ' ' + circ(0, 9, [6.2, 6.6, 6.8, 7, 7.2][g]) + ' ' + rr(0, 14, 7.4, 6, 2), { color: c, shadow: 0 });
    K.shape(rr(0, 2.5, 5, 4.6, 1.6), { color: '#8A5A3A', shadow: 1 });
    K.shape(band([[-6.6, 14.5], [6.6, 14.5]], 1.4), { color: g >= 2 ? M('bronze').c : TWINE, kind: g >= 2 ? 'metal' : 'fill', shadow: 0.8 });
    if (g >= 4) gem(K, o.gem || 'aqua', 0, 22, 3);
  } },
  lantern: { name: 'Belt lantern', slot: 'hip', family: 'Lights', mat: 'iron', fx: [0, 15, 11], draw(K, o) {
    const { grade: g, mat: m } = o, w = [12, 13, 13, 14, 15][g], h = [15, 16, 17, 18, 19][g], y = 7;
    K.shape(rr(0, y + h / 2, w - 2, h - 2, 2), { color: '#FFD66B', shadow: 0, side: false });
    const cage = (g >= 3 ? poly([[-w / 2 - 1, y], [0, y - 5], [w / 2 + 1, y]]) : rr(0, y, w + 1, 4, 1.4)) + ' ' + rr(0, y + h, w + 2, 4, 1.4) + ' ' + [-1, 0, 1].map((k) => rr(k * (w / 2 - 0.4), y + h / 2, 2, h, 0.8)).join(' ');
    paint(K, cage, m, { bb: [0, y + h / 2, w / 2], shadow: 1 });
    if (g >= 4) paint(K, circ(0, y - 6, 2.6), 'gold', { shadow: 0.8 });
  } },
  keyring: { name: 'Key ring', slot: 'hip', family: 'Keys', mat: 'iron', fx: [0, 14, 12], draw(K, o) {
    const { grade: g, mat: m } = o, n = [2, 3, 3, 4, 4][g], R = 5.5;
    const angs = Array.from({ length: n }, (_, i) => -36 + 72 * (n === 1 ? 0.5 : i / (n - 1))), keep = K.P;
    angs.forEach((a, i) => { K.P = { ...keep, a: keep.a + a }; const L = 16 + (i % 2) * 3;
      paint(K, rr(0, R + L / 2 + 2, 3.4, L, 1.2) + ' ' + `M 1 ${R + L - 2} H 6 V ${R + L + 1.4} H 1 Z` + ' ' + circ(0, R + 4, 3.4), m, { bb: [0, R + L / 2, 4], shadow: 0 }); });
    K.P = keep;
    paint(K, ring(0, R - 1, R, 2.2), g >= 2 ? 'bronze' : m, { rule: 'evenodd', bb: [0, R, R], shadow: 1 });
    if (g >= 4) gem(K, o.gem || 'ruby', 0, R + 4, 2, { shadow: 0.5 });
  } },
  horn: { name: 'Horn', slot: 'hip', family: 'Lights', mat: 'bone', fx: [0, 14, 12], draw(K, o) {
    const { grade: g, mat: m } = o, sp = qcurve([-8, 4], [13, 8], [4, 26], 12);
    paint(K, ribbon(sp, (t) => 5.6 - 4.2 * t), m, { bb: [2, 14, 8], grain: false, shadow: 0 });
    paint(K, ell(-8, 4, 4.4, 6.2), g >= 2 ? 'bronze' : m, { bb: [-8, 4, 5], shadow: 1, grain: false });
    if (g >= 3) paint(K, circ(sp[11][0], sp[11][1], 2.6), 'gold', { shadow: 0.8 });
    if (g >= 4) gem(K, o.gem || 'ruby', -8, 4, 2.6, { shadow: 0.6 });
  } },
  fetish: { name: 'Fetish bundle', slot: 'hip', family: 'Spirit charms', mat: 'bone', fx: [0, 15, 12], draw(K, o) {
    const { grade: g, mat: m } = o;
    [-14, -4, 6, 16].slice(0, [2, 3, 3, 4, 4][g]).forEach((a, i) => { const r = a * Math.PI / 180, L = 21 + (i % 2) * 4; paint(K, band([[Math.sin(-r) * 2, 4], [Math.sin(-r) * L, 4 + Math.cos(r) * L]], 2) + ' ' + circ(Math.sin(-r) * L, 4 + Math.cos(r) * L, 2.8), m, { bb: [0, 14, 4], grain: false, shadow: 0 }); });
    K.shape(blob([[-3, 6], [-6, 14], [-4, 25], [-1.5, 15]], 0.9), { color: '#E9E2D4', shadow: 0 });
    if (g >= 2) K.shape(blob([[3, 6], [7, 14], [5, 26], [1.5, 15]], 0.9), { color: '#6F7F9A', shadow: 0 });
    K.shape(rr(0, 6, 10, 5.4, 2.2), { color: g >= 3 ? '#C4473D' : TWINE, shadow: 0, side: false });
  } },
  // ======== straps over the shoulders
  bandolier: { name: 'Vial bandolier', slot: 'strap', family: 'Bottles', mat: 'leather', gem: 'emerald', fx: [60, 110, 30], lift: "the Grenadier's bandolier over the left shoulder", draw(K, o) {
    const { grade: g, mat: m } = o, n = [2, 3, 4, 5, 5][g];
    const sp = qcurve([50, 70], [30, 108], [52, 152], 12);
    K.shape(band(sp, 6), { color: M(m).c, shadow: 2.2, decor: g >= 1 ? line(sp.map(([x, y]) => [x + 3.6, y]), shade(M(m).c, 0.6), 1, 0.6) : '' });
    const liqs = ['#D2343F', GEMS[o.gem].c, '#3B67CF', '#E8972C', '#9A55C8'];
    for (let i = 0; i < n; i++) { const p = sp[1 + Math.round(i * 8 / Math.max(1, n - 1) * (n > 1 ? 1 : 0))]; K.P = { x: p[0] - 7, y: p[1], a: -90 + (p[1] - 110) * 0.4, s: 1, m: false };
      K.shape(rr(0, 0, 10, 14, 4.4), { color: liqs[i % liqs.length], kind: 'gem', shadow: 1.6, side: false, decor: '<ellipse cx="-1.4" cy="-1.6" rx="1.4" ry="1" fill="#FFF" opacity="0.85"/>' });
      K.shape(rr(0, -8, 6.4, 5, 1.6), { color: g >= 3 ? M('gold').c : '#B08A5C', kind: g >= 3 ? 'metal' : 'fill', shadow: 1 }); }
    P0(K);
    if (g >= 2) paint(K, rr(sp[11][0], sp[11][1], 9, 7, 1.6), g >= 4 ? 'gold' : 'bronze', { shadow: 1.4 });
  } },
  sash: { name: 'Charm sash', slot: 'strap', family: 'Spirit charms', mat: 'cloth', fx: [158, 146, 18], draw(K, o) {
    // a sash over the left shoulder, under the head, out at the right hip with charms hanging off its end
    const { grade: g } = o, c = '#B23A48';
    K.shape(o.whole ? band([...qcurve([40, 78], [46, 118], [70, 140], 10), ...qcurve([70, 140], [100, 158], [130, 140], 8).slice(1), ...qcurve([130, 140], [156, 140], [160, 152], 8).slice(1)], 5.4)
      : band(qcurve([40, 78], [46, 118], [70, 140], 10), 5.4) + ' ' + band(qcurve([130, 140], [156, 140], [160, 152], 8), 5.4), { color: c, shadow: 2.2 });
    const hang = [[150, 152, 'feather'], [158, 158, 'bell'], [166, 154, 'bead'], [143, 156, 'tooth']].slice(0, [1, 2, 3, 4, 4][g]);
    for (const [x, y, k] of hang) {
      K.P = { x, y, a: 0, s: 1, m: false };
      if (k === 'feather') K.shape(blob([[0, 0], [3.6, 6], [3.8, 15], [0, 21], [-3.8, 15], [-3.6, 6]], 0.9), { color: '#E9E2D4', shadow: 1.6, decor: line([[0, 1], [0, 20]], '#9A8F7C', 1.1) });
      if (k === 'bell') paint(K, 'M 0 0 C 5 0 6 5 6.4 10 L 8 13 L -8 13 L -6.4 10 C -6 5 -5 0 0 0 Z', g >= 4 ? 'gold' : 'bronze', { bb: [0, 7, 6] });
      if (k === 'bead') gem(K, o.gem || 'aqua', 0, 4, 4.4);
      if (k === 'tooth') paint(K, 'M -3 0 C -3 6 -1 10 2 13 C 2.6 9 3 5 3 0 Z', 'bone', { grain: false });
    }
    P0(K);
    K.shape(circ(158, 150, 4.6), { color: shade(c, 0.9), shadow: 1.4 });
    if (g >= 4) paint(K, poly(star(158, 150, 6, 7.4, 3.6)), 'gold', { shadow: 1.2 });
  } },
};

// ---------------------------------------------------------------- touches: a school's effect on the piece (drawn
// over it, never recolouring it): a faint glow behind and its own marks round it
function glowBehind(K, t, x, y, r) { K.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 1.65)}" fill="url(#${K.grad(t.c, 'glow')})"/>`, false); }
function touchMarks(K, key, x, y, r, seed = 1) {
  const t = TOUCHES[key]; if (!t || key === 'none') return '';
  const rnd = (i) => { const v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };
  const pts = (n, R, a0 = -60) => around(x, y, n, R, a0);
  const mote = (px, py, s, c, op = 0.95) => `<circle cx="${f(px)}" cy="${f(py)}" r="${f(s)}" fill="${c}" opacity="${op}"/>`;
  const sparkle = (px, py, s, c) => `<path d="${poly(star(px, py, 4, s, s * 0.32))}" fill="${c}"/>`;
  const flameD = (px, py, s) => `M ${f(px)} ${f(py - s * 1.5)} C ${f(px + s * 0.5)} ${f(py - s * 0.6)} ${f(px + s * 0.9)} ${f(py)} ${f(px)} ${f(py + s * 0.7)} C ${f(px - s * 0.9)} ${f(py)} ${f(px - s * 0.5)} ${f(py - s * 0.6)} ${f(px)} ${f(py - s * 1.5)} Z`;
  const dropD = (px, py, s) => gemPath('drop', px, py, s);
  let s = '';
  switch (key) {
    case 'radiant': s = pts(4, r + 5, -45).map(([px, py], i) => sparkle(px, py, i % 2 ? 4.4 : 3.4, t.c2)).join('') + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r + 3)}" fill="none" stroke="${t.c}" stroke-width="1.6" opacity="0.7"/>`; break;
    case 'dark': s = [[-0.5, 0], [0.55, 0.2], [0.05, -0.15]].map(([k, j], i) => `<path d="${flameD(x + k * r * 1.2, y - r - 2 + j * 8, i === 2 ? 4.4 : 3.4)}" fill="${t.c}" opacity="0.92"/>`).join('') + mote(x + r * 0.9, y + r * 0.4, 1.8, t.c); break;
    case 'occult': s = [[-0.6, 0], [0.6, 0.1]].map(([k, j], i) => `<path d="${flameD(x + k * r, y - r * 0.9 + j * 6, 4)}" fill="${t.c}" opacity="0.9"/><path d="${flameD(x + k * r, y - r * 0.9 + j * 6 + 1.6, 2)}" fill="${t.c2}" opacity="0.85"/>`).join('') + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r + 4)}" fill="none" stroke="${t.c}" stroke-width="1.3" stroke-dasharray="3 3" opacity="0.75"/>`; break;
    case 'spirit': s = [0, 1, 2].map((i) => { const a = (-100 + i * 120) * Math.PI / 180, px = x + Math.cos(a) * (r + 5), py = y + Math.sin(a) * (r + 5); return `<path d="M ${f(px)} ${f(py)} c 3 -3 7 -1 5 3 c -1 2 -4 1 -3 -1" fill="none" stroke="${t.c}" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/>` + mote(px - 2, py + 2, 1.8, t.c2); }).join(''); break;
    case 'fire': s = [[-0.5, -0.9, 3.6], [0.45, -1.05, 4.6], [0.95, -0.2, 2.8]].map(([k, j, z]) => `<path d="${flameD(x + k * r, y + j * r, z)}" fill="${t.c}" opacity="0.95"/><path d="${flameD(x + k * r, y + j * r + z * 0.35, z * 0.5)}" fill="${t.c2}"/>`).join('') + pts(3, r + 7, -150).map(([px, py]) => mote(px, py, 1.5, t.c2)).join(''); break;
    case 'water': s = [[-0.35, 1.25, 2.8], [0.25, 1.65, 3.4], [0.6, 1.15, 2.2]].map(([k, j, z]) => `<path d="${dropD(x + k * r, y + j * r, z)}" fill="${t.c}" opacity="0.95"/><ellipse cx="${f(x + k * r - z * 0.3)}" cy="${f(y + j * r)}" rx="${f(z * 0.3)}" ry="${f(z * 0.22)}" fill="${t.c2}"/>`).join('') + `<path d="M ${f(x - r * 0.8)} ${f(y - r * 0.4)} q ${f(r * 0.3)} -2 ${f(r * 0.6)} 0" stroke="${t.c2}" stroke-width="1.6" fill="none" opacity="0.8"/>`; break;
    case 'frost': s = pts(5, r + 3, -80).map(([px, py], i) => sparkle(px, py, i % 2 ? 3 : 4.2, i % 2 ? t.c : t.c2)).join('') + pts(6, r - 1, -60).map(([px, py]) => `<path d="${poly([[px, py - 2.4], [px + 1.4, py], [px, py + 2.4], [px - 1.4, py]])}" fill="${t.c}" opacity="0.9"/>`).join(''); break;
    case 'shock': s = [[-1, -0.6], [0.9, -0.2], [0.1, 1.1]].map(([k, j]) => { const px = x + k * r, py = y + j * r; return `<path d="M ${f(px - 3)} ${f(py - 5)} L ${f(px + 1)} ${f(py - 1)} L ${f(px - 2)} ${f(py + 1)} L ${f(px + 3)} ${f(py + 6)}" fill="none" stroke="${t.c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`; }).join(''); break;
    case 'earth': s = pts(4, r + 5, -30).map(([px, py], i) => `<path d="${poly(wobble(px, py, 2.4 + (i % 2), 2 + (i % 2), 5, 0.2, i + 2))}" fill="${i % 2 ? t.c : t.c2}"/>`).join(''); break;
    case 'air': s = [0, 1].map((i) => `<path d="M ${f(x - r - 3)} ${f(y - 3 + i * 8)} q ${f(r)} ${f(-6 + i * 2)} ${f(r * 2 + 6)} 0 q 3 3 0 5" fill="none" stroke="${t.c}" stroke-width="2" stroke-linecap="round" opacity="0.9"/>`).join(''); break;
    case 'illusion': s = `<circle cx="${f(x + 4)}" cy="${f(y - 3)}" r="${f(r)}" fill="none" stroke="${t.c}" stroke-width="1.8" opacity="0.8"/><circle cx="${f(x - 4)}" cy="${f(y + 3)}" r="${f(r)}" fill="none" stroke="${t.c2}" stroke-width="1.2" opacity="0.6"/>` + pts(3, r + 6, -20).map(([px, py]) => sparkle(px, py, 3, t.c)).join(''); break;
    case 'mind': s = `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r + 6)}" ry="${f(r * 0.45 + 3)}" fill="none" stroke="${t.c}" stroke-width="1.2" opacity="0.7"/>` + pts(3, 1, -90).map((_, i) => { const a = (i * 120 + 20) * Math.PI / 180; return `<path d="${poly(wobble(x + Math.cos(a) * (r + 6), y + Math.sin(a) * (r * 0.45 + 3), 2.6, 2.2, 5, 0.2, i + 4))}" fill="${i ? t.c : '#7F8796'}"/>`; }).join(''); break;
    case 'alchemy': s = [[-0.6, -1.2, 2.6], [0.2, -1.5, 3.4], [0.75, -1.0, 2]].map(([k, j, z]) => `<circle cx="${f(x + k * r)}" cy="${f(y + j * r)}" r="${f(z)}" fill="none" stroke="${t.c}" stroke-width="1.6" opacity="0.95"/><circle cx="${f(x + k * r - z * 0.35)}" cy="${f(y + j * r - z * 0.35)}" r="${f(z * 0.3)}" fill="${t.c2}"/>`).join(''); break;
    case 'song': s = [[-1.0, -0.8], [0.95, -1.0]].map(([k, j], i) => { const px = x + k * r, py = y + j * r; return `<circle cx="${f(px)}" cy="${f(py + 3)}" r="2.4" fill="${t.c}"/><path d="M ${f(px + 2)} ${f(py + 3)} V ${f(py - 4)} q 3 1 4 4" fill="none" stroke="${t.c}" stroke-width="1.5" stroke-linecap="round"/>`; }).join(''); break;
  }
  return s;
}
// the condition: scratches (worn), bites out of the edge (chipped), a crack and a missing wedge (broken)
function condClip(K, cond, x, y, r, seed = 1) {
  if (cond === 'chipped') {
    const bites = around(x, y, 3, r * 0.98, 20 + seed * 37).filter((_, i) => i !== 1).map(([px, py], i) => circ(px, py, r * (i ? 0.22 : 0.3))).join(' ');
    return `<path d="M -400 -400 H 600 V 600 H -400 Z ${bites}" fill-rule="evenodd" clip-rule="evenodd"/>`;
  }
  if (cond === 'broken') { // a wedge out of the lower right
    const a = 10 * Math.PI / 180, b = 70 * Math.PI / 180, R = r * 2.2;
    return `<path d="M -400 -400 H 600 V 600 H -400 Z M ${f(x + r * 0.15)} ${f(y + r * 0.1)} L ${f(x + Math.cos(a) * R)} ${f(y + Math.sin(a) * R)} L ${f(x + Math.cos(b) * R)} ${f(y + Math.sin(b) * R)} Z" fill-rule="evenodd" clip-rule="evenodd"/>`;
  }
  return '';
}
function condMarks(cond, x, y, r, base = '#2B2230') {
  if (cond === 'worn') return line([[x - r * 0.5, y - r * 0.1], [x - r * 0.1, y + r * 0.35]], base, 1.3, 0.55) + line([[x + r * 0.2, y - r * 0.5], [x + r * 0.5, y - r * 0.2]], base, 1.2, 0.5) + line([[x + r * 0.1, y + r * 0.5], [x + r * 0.45, y + r * 0.55]], base, 1.1, 0.45);
  if (cond === 'broken') return line([[x - r * 0.6, y - r * 0.7], [x - r * 0.2, y - r * 0.2], [x - r * 0.35, y + r * 0.1], [x + r * 0.15, y + r * 0.1]], base, 1.6, 0.8);
  return '';
}

// ---------------------------------------------------------------- the spec
export const SLOTS = { neck: 'Under the chin', strap: 'Over the shoulders', ear: 'Ears', nose: 'Nose', wrist: 'Wrists', finger: 'Fingers', hip: 'At the hip' };
export function normalCharm(spec = {}) {
  const it = ITEMS[spec.item] ? spec.item : 'pendant', I = ITEMS[it];
  const s = { item: it, mat: MATS[spec.mat] ? spec.mat : I.mat || 'gold', gem: GEMS[spec.gem] ? spec.gem : I.gem || 'ruby', grade: Math.max(0, Math.min(4, Math.round(spec.grade ?? 1))), cond: CONDS[spec.cond] ? spec.cond : 'new', touch: TOUCHES[spec.touch] ? spec.touch : 'none' };
  if (spec.side === 'l' || spec.side === 'r') s.side = spec.side;
  return s;
}
export const charmKey = (spec) => { const s = normalCharm(spec); return [s.item, s.mat, s.gem, s.grade, s.cond, s.touch, s.side || ''].join('.'); };
export function parseCharmKey(k) { const [item, mat, gem, grade, cond, touch, side] = String(k).split('.'); return normalCharm({ item, mat, gem, grade: +grade, cond, touch, side: side || undefined }); }
export const describeCharm = (spec) => { const s = normalCharm(spec), I = ITEMS[s.item]; return `${GRADES[s.grade]} ${I.name.toLowerCase()} in ${MATS[s.mat].name.toLowerCase()}${I.gem || s.gem !== 'ruby' ? ' (' + GEMS[s.gem].name.toLowerCase() + ')' : ''}${s.cond !== 'new' ? ', ' + s.cond : ''}${s.touch !== 'none' ? ', ' + TOUCHES[s.touch].name.toLowerCase() + ' touch' : ''}`; };

// draw one piece with the kit, placed by its slot. ctx: { body (BODY row), handW/H, whole (shown alone) }
function drawPiece(K, s, ctx, place, seed) {
  const I = ITEMS[s.item], o = { ...s, whole: ctx.whole, handW: ctx.handW || 24 };
  K.P = place;
  const fx = I.fx || [0, 12, 12], strungFrame = I.strung || I.slot === 'strap';
  const [cx, cy] = strungFrame ? [fx[0], fx[1]] : K.at(fx[0], fx[1]), cr = fx[2] * (strungFrame ? 1 : place.s || 1);
  const i0 = K.mark();
  if (strungFrame) K.P = { x: 0, y: 0, a: 0, s: 1, m: false };
  I.draw(K, o);
  const clip = condClip(K, s.cond, cx, cy, cr * 0.85, seed);
  if (clip) { const id = K.pre + 'cond' + seed; K.defs.push(`<clipPath id="${id}">${clip}</clipPath>`); K.wrap(i0, `<g clip-path="url(#${id})">`, '</g>'); }
  const marks = condMarks(s.cond, cx, cy, cr * 0.7);
  if (marks) K.raw(marks, false);
  // (round 25: a school's touch is not drawn into the piece; the casters lane's animated effect goes at charmFxAnchor)
}

// ---------------------------------------------------------------- the piece alone
export function charmSvg(specIn, o = {}) {
  const s = normalCharm(specIn), I = ITEMS[s.item], K = new Kit(o.pre || 'k');
  const B = BODY.average, [hw, hh] = B.hand;
  const place = I.slot === 'neck' ? { x: 100, y: NECK_Y + (I.hang || 0), a: 0, s: 1, m: false } : I.slot === 'ear' ? { x: 100, y: 84, a: 0, s: 4.2, m: false }
    : I.slot === 'nose' ? { x: 100, y: 84, a: 0, s: 5, m: false } : I.slot === 'wrist' ? { x: 100, y: 96, a: 0, s: 3, m: false }
      : I.slot === 'finger' ? { x: 100, y: 100, a: 0, s: 5, m: false } : I.slot === 'hip' ? { x: 100, y: 60, a: 0, s: 3.2, m: false } : { x: 0, y: 0, a: 0, s: 1, m: false };
  if (I.slot === 'neck' && !I.strung) { // the cord, as a whole loop, behind
    K.P = { x: 0, y: 0, a: 0, s: 1, m: false }; cord(K, s.grade, s.mat, CORD_LOW, { whole: true, gem: s.gem });
  }
  drawPiece(K, s, { whole: true, handW: hw }, place, 1);
  // (round 25) pieces round the neck are drawn at the figure's size, so the view zooms in on them
  const z = aloneZoom(I), body = z === 1 ? K.out.join('\n') : `<g transform="translate(100 100) scale(${z}) translate(-100 -138)">\n${K.out.join('\n')}\n</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- CHARM (round 24, lane a24-charms; redone round 25, lane r25-guard; made by js/gear-charms.js): ${describeCharm(s)} -->\n<defs>\n${K.defs.join('\n')}\n</defs>\n<g id="sprite">\n${body}\n</g>\n</svg>\n`;
}
const aloneZoom = (I) => (I.slot === 'strap' ? 1.35 : I.slot !== 'neck' ? 1 : I.name === 'Jewelled collar' ? 1.15 : I.strung ? 1.7 : 1.9);
// how much bigger the piece is drawn alone than worn (for a board's outline to match the game's)
export const charmAloneScale = (spec) => { const I = ITEMS[normalCharm(spec).item]; return { neck: aloneZoom(I), strap: aloneZoom(I), ear: 4.2, nose: 5, wrist: 3, finger: 5, hip: 3.2 / 1.3 }[I.slot] || 1; };

// ---------------------------------------------------------------- worn: the pieces dropped into a folk figure's text
export function charmPieces(svg, folkSpec, specs) {
  const fs = folkNormal(folkSpec), B = BODY[fs.body] || BODY.average, lines = svg.split('\n');
  const find = (re, from = 0) => { for (let i = from; i < lines.length; i++) if (re.test(lines[i])) return i; return -1; };
  const bodyAt = find(/^<g id="body"/), headAt = find(/url\(#gFace\)|url\(#gBald\)/, bodyAt);
  const idOf = (l) => (l.match(/<use href="#(s\d+)"/) || [])[1];
  const shoulders = idOf(lines[find(/<use href="#s\d+"/, bodyAt + 1)]), head = idOf(lines[headAt]);
  // where things round the neck go: before the hair behind the head, the ears and the head
  const hairG = [...svg.matchAll(/<linearGradient id="(g\d+)" x1="(?:62|96)" y1="(?:34|0)" x2="(?:94|160)"/g)].map((m) => m[1]);
  const earIds = [...svg.matchAll(/<path id="(s\d+)" d="M 4\d(?:\.\d)? 108\.7 A/g)].map((m) => m[1]);
  let neckAt = headAt;
  for (let i = bodyAt + 1; i < headAt; i++) if (hairG.some((g) => lines[i].includes(`url(#${g})`)) || earIds.some((e) => lines[i].includes(`href="#${e}"`))) { neckAt = i; break; }
  const armL = find(/^<g id="arm-l"/), armR = find(/^<g id="arm-r"/);
  const fistT = (at) => { const l = lines[find(/url\(#gHand\)/, at)]; return [idOf(l), (l.match(/transform="([^"]+)"/) || [])[1]]; };
  const ins = { neck: [], face: [], armL: [], armR: [], hip: [] }, defs = [];
  const earsShow = !EARS_HIDDEN.includes(fs.hair);
  let n = 0;
  const sc = fs.body === 'old' ? 0.96 : fs.body === 'young' ? 0.86 : 1;
  for (const raw of specs) {
    const s = normalCharm(raw), I = ITEMS[s.item], pre = `c${++n}_`;
    const make = (ext) => new Kit(pre, ext);
    if (I.slot === 'neck' || I.slot === 'strap') {
      const K = make([[shoulders, '']]);
      if (I.slot === 'neck' && !I.strung) { K.P = { x: 0, y: 0, a: 0, s: 1, m: false }; cord(K, s.grade, s.mat, CORD_LOW, { gem: s.gem }); }
      drawPiece(K, s, {}, { x: 100, y: NECK_Y + (I.hang || 0), a: 0, s: I.slot === 'neck' && !I.strung ? NECK_S : 1, m: false }, n);
      defs.push(...K.defs);
      // a big beard would hide whatever hangs under the chin: the piece goes over the beard instead (the part of it
      // below the chin only), as if tucked in front of it
      if (BIG_BEARDS.includes(fs.beard) && I.slot === 'neck') { defs.push(`<clipPath id="${pre}chin"><rect x="-20" y="150" width="240" height="90"/></clipPath>`); ins.face.push(`<g clip-path="url(#${pre}chin)">`, ...K.out, '</g>'); }
      else ins.neck.push(...K.out);
    } else if (I.slot === 'ear') {
      if (!earsShow) continue;
      const K = make([[head, ''], [shoulders, '']]);
      for (const side of s.side ? [s.side] : ['l', 'r']) { const m = side === 'r'; K.pre = pre + side; drawPiece(K, s, {}, { x: m ? 151.5 : 48.5, y: 114, a: 0, s: 1, m }, n * 2 + (m ? 1 : 0)); }
      defs.push(...K.defs); ins.face.push(...K.out);
    } else if (I.slot === 'nose') {
      const K = make([[head, '']]); drawPiece(K, s, {}, { x: 100, y: 138.8, a: 0, s: 1, m: false }, n);
      defs.push(...K.defs); ins.face.push(...K.out);
    } else if (I.slot === 'wrist' || I.slot === 'finger') {
      const [w, h] = B.hand;
      for (const side of s.side ? [s.side] : I.slot === 'finger' ? ['r'] : ['l', 'r']) {
        const [cx, cy, a] = side === 'l' ? B.hl : B.hr, [fid, ft] = fistT(side === 'l' ? armL : armR), K = make([[fid, ft]]); K.pre = pre + side;
        // the hand's frame: wrist at its top edge; the knuckles at its front edge, the ring on the outer fingers
        const r = a * Math.PI / 180, toW = (x, y) => [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)];
        const [px, py] = I.slot === 'wrist' ? toW(0, -h / 2) : toW((side === 'l' ? -1 : 1) * w * 0.2, h / 2 - 4.6);
        drawPiece(K, s, { handW: w }, { x: px, y: py, a, s: I.slot === 'finger' ? (s.item === 'knuckles' ? KNUCKLE_S : FINGER_S) : 1, m: side === 'r' }, n * 2 + (side === 'r' ? 1 : 0));
        defs.push(...K.defs); (side === 'l' ? ins.armL : ins.armR).push(...K.out);
      }
    } else if (I.slot === 'hip') {
      // (round 25 redo) hung from the belt at the body's side, under the shoulders: drawn first in #body, its top tucked
      // under the shoulder and the rest showing past the body's edge, behind the hand
      const side = s.side || 'l', sx = side === 'l' ? -1 : 1, K = make([]);
      drawPiece(K, s, {}, { x: 100 + sx * (B.hw - 6), y: B.cy + 14, a: -sx * 14, s: 1.3, m: false }, n);
      defs.push(...K.defs); ins.hip.push(...K.out);
    }
  }
  // splice: arm groups first (later lines), then the face pieces before the arm-l group, then the neck pieces
  const closeBefore = (at) => { let i = at - 1; while (i > 0 && lines[i] !== '</g>') i--; return i; };
  const out = lines.slice();
  const put = (at, arr) => { if (arr.length) out.splice(at, 0, ...arr); };
  const armREnd = (() => { let i = armR + 1; while (i < out.length && !/^<\/g>$/.test(out[i]) && !/^<g id=/.test(out[i])) i++; return i; })();
  put(armREnd, ins.armR);
  const armLEnd = (() => { let i = armL + 1; while (i < out.length && !/^<\/g>$/.test(out[i]) && !/^<g id=/.test(out[i])) i++; return i; })();
  put(armLEnd, ins.armL);
  put(closeBefore(armL), ins.face);
  put(neckAt, ins.neck);
  put(bodyAt + 1, ins.hip);
  let t = out.join('\n');
  t = t.replace('\n</defs>', '\n' + defs.join('\n') + '\n</defs>');
  return t.replace('-->', `; worn charms (round 24, lane a24-charms, js/gear-charms.js): ${specs.map((x) => describeCharm(x)).join('; ')} -->`);
}
export const wearCharms = (folkSpec, specs) => charmPieces(folkSvg(folkSpec), folkSpec, specs);
// Where a school's animated effect attaches to a worn charm (round 25, lane r25-guard; the effect itself is the casters
// lane's): { point: [x, y], r } in the 220-box figure frame of wearCharms(folkSpec, [spec]). For pieces worn in pairs
// (ears, wrists) the point is the left one's.
export function charmFxAnchor(spec, folkSpec = {}) {
  const s = normalCharm(spec), I = ITEMS[s.item], fs = folkNormal(folkSpec), B = BODY[fs.body] || BODY.average, fx = I.fx || [0, 12, 12];
  const at = (P, x, y) => { const r = P.a * Math.PI / 180, sx = (P.m ? -x : x) * P.s, sy = y * P.s; return [Math.round((P.x + sx * Math.cos(r) - sy * Math.sin(r)) * 10) / 10, Math.round((P.y + sx * Math.sin(r) + sy * Math.cos(r)) * 10) / 10]; };
  if (I.strung || I.slot === 'strap') return { point: [fx[0], fx[1]], r: fx[2] };
  let P = { x: 100, y: NECK_Y + (I.hang || 0), a: 0, s: I.slot === 'neck' ? NECK_S : 1, m: false };
  if (I.slot === 'ear') P = { x: 48.5, y: 114, a: 0, s: 1, m: false };
  else if (I.slot === 'nose') P = { x: 100, y: 138.8, a: 0, s: 1, m: false };
  else if (I.slot === 'hip') { const sx = (s.side || 'l') === 'l' ? -1 : 1; P = { x: 100 + sx * (B.hw - 6), y: B.cy + 14, a: -sx * 14, s: 1.3, m: false }; }
  else if (I.slot === 'wrist' || I.slot === 'finger') { const [cx, cy, a] = (s.side || 'l') === 'l' || I.slot === 'wrist' ? B.hl : B.hr; return { point: [cx, cy], r: fx[2] }; }
  return { point: at(P, fx[0], fx[1]), r: fx[2] * P.s };
}
// a random charm (rnd: the caller's dice)
export function randomCharm(rnd, o = {}) {
  const keys = Object.keys(ITEMS).filter((k) => !o.slot || ITEMS[k].slot === o.slot), pick = (l) => l[Math.floor(rnd() * l.length) % l.length];
  const item = pick(keys), I = ITEMS[item];
  return normalCharm({ item, mat: rnd() < 0.5 ? I.mat : pick(Object.keys(MATS)), gem: pick(Object.keys(GEMS)), grade: Math.floor(rnd() * 5), cond: rnd() < 0.8 ? 'new' : pick(Object.keys(CONDS)), touch: rnd() < 0.75 ? 'none' : pick(Object.keys(TOUCHES)) });
}
