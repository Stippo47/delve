// Axes (round 24, lane a24-axes). The designer: "Get agents to make BUNCH OF ASSETS. Trying as hard to stay with the
// stuff we have now. A bunch of different swords in different materials and qualities. Fire sword. Broken sword.
// Chipped. More interesting engraved swords, and so on." This lane: the axe pool.
//
// A generator, not finished pictures: axeSvg(spec) draws one axe alone; wieldAxe(figureSvg, spec) puts it in the right
// fist of a figure written like a hero's file (js/folk.js people, or any file with #body / #arm-l / #arm-r). Any mix of
// the spec works: family x grade x material x condition(s) x decoration(s) x school touch.
//
// The look is the heroes' (tools/art-heroart/A2/lib.py, js/folk.js): soft top-left-lit fills, a darker right side, a
// contact shadow cast down onto what was drawn before, no outline in the file (js/parts.js adds it). Lifted from
// today's art: the Werewolf's hatchet (art/heroes/werewolf.svg: head, haft, grip at the fist, turned 16 degrees, blade
// on the inner side), the Axe Bandit's bearded axe (art/enemies/bandit-axe.svg: the long beard horn toward the hand,
// the socket collar, the haft's grain line), the skeleton Brute's battle axe (art/enemies/brute.svg: broad crescent and
// back spike), the Orc's cleaver (art/enemies/orc.svg), the Digger's long-haft hold (art/heroes/digger.svg: a
// two-hander runs under the body from behind a shoulder, blade out in front), and the weapon-as-its-own-part rule of
// the r12 Warhelm and Bearskin (a part named arm-r-axe, drawn before #body so the haft passes under the shoulder).
//
// The weapon's own frame: the grip (the middle of the fist) at 0,0, the haft along +y (the head end), the blade on the
// -x side. A grade step changes a shape seen from above; colour never counts. A school touch is an effect on the head
// (flames, rime, sparks, drips, smoke), never a recolour.
import { shade, light, dice } from './folk.js';

// ---------------------------------------------------------------- colour and geometry helpers (as js/folk.js)
const hx = (c) => { c = c.replace('#', ''); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255); };
const to = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0')).join('').toUpperCase();
const mixc = (a, b, t) => { const p = hx(a), q = hx(b); return to(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
const f = (v) => String(Math.round(v * 10) / 10);
const circ = (cx, cy, r) => `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)} Z`;
const ell = (cx, cy, rx, ry) => `M ${f(cx - rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)} Z`;
function rr(cx, cy, w, h, r) {
  const x = cx - w / 2, y = cy - h / 2; r = Math.min(r, w / 2, h / 2);
  return `M ${f(x + r)} ${f(y)} H ${f(x + w - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)} V ${f(y + h - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)} H ${f(x + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)} V ${f(y + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)} Z`;
}
const area = (pts) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a / 2; };
const cw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts); // one winding for every outline, so subpaths in one path make a union
const poly = (pts) => 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
function blob(pts, t = 1) { // a closed smooth curve through the points
  const n = pts.length; let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const qb = (a, c, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });
const cb = (a, c1, c2, b, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b[0], u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b[1]]; });
function ribbon(spine, wAt) { // a strip along a spine, half-width wAt(t); one winding
  const n = spine.length, L = [], R = [];
  spine.forEach(([x, y], i) => {
    const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, n - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = wAt(i / (n - 1));
    L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]);
  });
  return blob(cw(L.concat(R.reverse())), 0.85);
}
const INK = '#2B2230';

// ---------------------------------------------------------------- the sprite kit (js/folk.js's Sprite, ids prefixed so
// the axe's defs can sit in a figure's file next to the figure's own)
class Kit {
  constructor(pre) { this.pre = pre; this.defs = []; this.out = []; this.shapes = []; this.n = 0; this.cache = new Map(); }
  grad(c, kind) {
    const key = c + kind; if (this.cache.has(key)) return this.cache.get(key);
    const i = `${this.pre}g${this.cache.size + 1}`;
    if (kind === 'fill') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.1)}"/><stop offset="1" stop-color="${shade(c, 0.86)}"/></linearGradient>`);
    else if (kind === 'metal') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.9" y2="0.75"><stop offset="0" stop-color="${light(c, 1.16)}"/><stop offset="0.55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, 0.8)}"/></linearGradient>`);
    else if (kind === 'side') { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" x1="0.45" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.42"/></linearGradient>`); }
    else if (kind === 'glow') this.defs.push(`<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="0.9"/><stop offset="0.5" stop-color="${c}" stop-opacity="0.5"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);
    this.cache.set(key, i); return i;
  }
  // o: color (lit fill + side shade) | fill; metal (the metal fill); T (the weapon's frame); shadow (how far down the
  // contact shadow falls); on (names of shapes it may fall on; default all before); decor (clipped inside, in the frame)
  shape(d, o = {}) {
    const { color = null, fill = null, metal = false, T = '', shadow = 3, sop = 0.3, side = true, decor = '', on = null, rule = null, name = null, opacity = null } = o;
    const sid = `${this.pre}s${++this.n}`, tr = T ? ` transform="${T}"` : '', fr = rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : '';
    this.defs.push(`<path id="${sid}" d="${d}"${fr}/>`);
    let s = '';
    const under = on ? this.shapes.filter((x) => on.includes(x[2])) : this.shapes;
    if (shadow && under.length) {
      this.defs.push(`<clipPath id="${this.pre}u${this.n}">${under.map(([id, t]) => `<use href="#${id}"${t ? ` transform="${t}"` : ''}/>`).join('')}</clipPath>`);
      s += `<g clip-path="url(#${this.pre}u${this.n})"><use href="#${sid}" transform="translate(0 ${f(shadow)}) ${T}" fill="${INK}" opacity="${sop}"/></g>`;
    }
    const op = opacity != null ? ` opacity="${opacity}"` : '';
    s += `<use href="#${sid}"${tr} fill="${fill || `url(#${this.grad(color, metal ? 'metal' : 'fill')})`}"${op}/>`;
    if (side && color) s += `<use href="#${sid}"${tr} fill="url(#${this.grad(color, 'side')})"${op}/>`;
    if (decor) { this.defs.push(`<clipPath id="${this.pre}c${this.n}"><use href="#${sid}"${tr}/></clipPath>`); s += `<g clip-path="url(#${this.pre}c${this.n})">${T ? `<g transform="${T}">${decor}</g>` : decor}</g>`; }
    if (o.catch !== false) this.shapes.push([sid, T, name]);
    this.out.push(s);
    return sid;
  }
  raw(s, T = '') { this.out.push(T ? `<g transform="${T}">${s}</g>` : s); }
}
const stroke = (pts, col, w, op = 1, cap = 'round') => `<path d="M ${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ')}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="${cap}" stroke-linejoin="round" opacity="${op}"/>`;
const dot = (x, y, r, col, op = 1) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${col}" opacity="${op}"/>`;

// ---------------------------------------------------------------- what there is to pick from
// Families: how the axe is shaped and held. hand: 1 or 2. The numbers are the plain grade's, in the weapon's frame.
//   b: haft behind the grip, c: middle of the head along the haft, eye: half-height of the socket, D: how far the
//   edge stands out, up / dn: how far the edge's two horns reach (toward the haft's end / toward the hand), bulge: the
//   edge's bow, neck: half-height of the blade where it leaves the socket, hollow: how deep the beard curve cuts in,
//   back: what is on the other side (poll, spike, blade, pick, hammer, pipe, adze), hw: haft half-width.
export const AXE_FAMILIES = {
  hatchet: { name: 'Hatchet', hand: 1, b: 13, c: 42, eye: 8, nx: 4, neck: 7, D: 30, up: 18, dn: 20, bulge: 6, hollow: 0.2, back: 'poll', poll: 5, hw: 4.5, note: 'the Werewolf\'s hatchet: short haft, small rounded head' },
  woodaxe: { name: 'Wood axe', hand: 1, b: 18, c: 56, eye: 9, nx: 7, neck: 9, D: 29, up: 11, dn: 11, bulge: 4, hollow: 0, back: 'poll', poll: 11, hw: 4.6, note: 'longer haft, a narrow wedge and a heavy square poll' },
  handaxe: { name: 'Hand axe', hand: 1, special: 'hand', mat: 'flint', note: 'no haft: a knapped teardrop of stone held in the fist, point out' },
  stoneaxe: { name: 'Stone axe', hand: 1, special: 'celt', mat: 'stone', b: 12, c: 44, hw: 5.6, note: 'a stone wedge pushed through a club-thick haft and lashed' },
  throwing: { name: 'Throwing axe', hand: 1, b: 10, c: 40, eye: 7, nx: 3, neck: 6, D: 27, up: 24, dn: 3, bulge: 3, hollow: 0.1, tilt: 11, back: 'none', hw: 4, note: 'a francisca: short haft, the head swept up toward the tip, no beard' },
  tomahawk: { name: 'Tomahawk', hand: 1, b: 14, c: 52, eye: 6, nx: 4, neck: 5, D: 22, up: 7, dn: 7, bulge: 3, hollow: 0, back: 'pipe', hw: 3.6, decor: ['feathers'], note: 'a thin haft, a small narrow head and a pipe bowl behind' },
  cleaver: { name: 'Cleaver', hand: 1, special: 'cleaver', b: 10, hw: 4.2, note: 'the Orc\'s cleaver: a broad flat blade on a short handle' },
  bearded: { name: 'Bearded axe', hand: 1, b: 18, c: 44, eye: 12, nx: 6, neck: 8, D: 40, up: 26, dn: 32, bulge: 4, hollow: 0.75, back: 'none', hw: 5, note: 'the Axe Bandit\'s axe: a long beard hooked down toward the hand' },
  battle: { name: 'Battle axe', hand: 1, b: 20, c: 52, eye: 12, nx: 5, neck: 10, D: 38, up: 22, dn: 18, bulge: 9, hollow: 0.35, back: 'spike', spike: 13, hw: 5, note: 'the skeleton Brute\'s axe: a broad crescent and a back spike' },
  double: { name: 'Double axe', hand: 1, b: 18, c: 50, eye: 11, nx: 5, neck: 10, D: 30, up: 13, dn: 13, bulge: 4, hollow: 0.15, back: 'blade', hw: 5, note: 'two matched blades, one each side' },
  hooked: { name: 'Hooked axe', hand: 1, b: 16, c: 48, eye: 10, nx: 5, neck: 8, D: 32, up: 12, dn: 22, bulge: 5, hollow: 0.5, hook: 15, back: 'poll', poll: 6, hw: 4.8, note: 'the beard ends in a hook that curls back: it drags what it bites' },
  crescent: { name: 'Crescent axe', hand: 1, special: 'moon', b: 18, c: 50, eye: 9, D: 36, up: 22, dn: 22, thick: 15, back: 'spike', spike: 9, hw: 4.8, note: 'a half-moon blade held off the haft by two arms, open in the middle' },
  warpick: { name: 'War pick', hand: 1, b: 16, c: 56, eye: 8, D: 34, droop: 9, back: 'hammer', hw: 4.6, pick: true, note: 'a long beak on one side, a small square hammer on the other' },
  iceaxe: { name: 'Ice axe', hand: 1, b: 22, c: 62, eye: 7, D: 30, droop: 10, back: 'adze', hw: 4.2, pick: true, teeth: true, butt: 'spike', note: 'a toothed pick, a flat adze behind and a spike at the foot' },
  pickaxe: { name: 'Pickaxe', hand: 2, b: 26, c: 84, eye: 9, D: 38, droop: 11, back: 'pick', hw: 4.8, pick: true, note: 'the miner\'s tool: two long curved points' },
  dane: { name: 'Dane axe', hand: 2, b: 30, c: 96, eye: 10, nx: 5, neck: 6, D: 40, up: 28, dn: 32, bulge: 11, hollow: 0.85, back: 'none', hw: 4.8, note: 'a two-hander: a very long haft and a thin, wide crescent' },
  great: { name: 'Great axe', hand: 2, b: 30, c: 92, eye: 13, nx: 6, neck: 10, D: 38, up: 26, dn: 26, bulge: 11, hollow: 0.7, back: 'blade', top: 14, hw: 5.4, note: 'a two-hander: two big moon blades and a spike on top' },
  executioner: { name: 'Executioner\'s axe', hand: 2, b: 28, c: 90, eye: 15, nx: 6, neck: 22, D: 42, up: 26, dn: 20, bulge: 2, hollow: 0.05, back: 'poll', poll: 6, hole: true, hw: 5.4, note: 'a two-hander: a heavy square blade, straight edge, a hanging hole' },
};
// Grades: each step adds a shape you can see from above (never only a colour).
export const AXE_GRADES = {
  crude: { name: 'Crude', k: 0.88, sweep: 0, note: 'lumpy head, a bent stick for a haft, tied on with cord' },
  plain: { name: 'Plain', k: 1, sweep: 0.1, note: 'a clean head on a straight haft, a plain socket' },
  good: { name: 'Good', k: 1.07, sweep: 0.3, note: 'horns reach further; iron straps down the haft and a cap on its foot' },
  fine: { name: 'Fine', k: 1.14, sweep: 0.5, note: 'sharper, sweeping horns; a spike on the back or top; a wrapped grip' },
  legendary: { name: 'Legendary', k: 1.2, sweep: 0.75, note: 'long pointed horns, a hole through the blade, a spike on top and at the foot, a set stone' },
};
// Materials: colour plus how the surface is worked (the edge bevel of metal, knapped facets of stone, glassy facets of
// obsidian, pores of bone, grain of wood). Stone, bone and obsidian heads are always tied on, never socketed.
export const AXE_MATERIALS = {
  wood: { name: 'Wood', c: '#C4945C', kind: 'wood', note: 'a practice axe: grain, a rounded edge' },
  stone: { name: 'Stone', c: '#97918A', kind: 'stone', note: 'grey ground stone, smooth, a polished edge' },
  flint: { name: 'Flint', c: '#A08A6C', kind: 'flint', note: 'tan flint, knapped: flake scars along the edge' },
  obsidian: { name: 'Obsidian', c: '#45405A', kind: 'glass', note: 'black volcanic glass, sharp bright facets' },
  bone: { name: 'Bone', c: '#E4D8BA', kind: 'bone', note: 'ivory bone, pores, a darker groove' },
  copper: { name: 'Copper', c: '#CF8148', kind: 'metal' },
  bronze: { name: 'Bronze', c: '#C29A4E', kind: 'metal' },
  iron: { name: 'Iron', c: '#8E939E', kind: 'metal', note: 'dark, dull grey' },
  steel: { name: 'Steel', c: '#B8BFCC', kind: 'metal', note: 'the heroes\' steel (the Werewolf\'s hatchet), a bright edge' },
  blackiron: { name: 'Black iron', c: '#5D5F6C', kind: 'metal' },
  silver: { name: 'Silver', c: '#D7DCE4', kind: 'metal' },
  gold: { name: 'Gold', c: '#E8B43E', kind: 'metal' },
};
export const AXE_CONDITIONS = {
  chipped: { name: 'Chipped', note: 'two or three bites out of the edge' },
  notched: { name: 'Notched', note: 'a row of small nicks all along the edge' },
  rusted: { name: 'Rusted', note: 'rust blotches and a pitted edge (bronze goes green, silver dark, stone grows lichen, bone stains)' },
  cracked: { name: 'Cracked', note: 'a split haft bound with twine (a stone or glass head cracks instead)' },
  broken: { name: 'Broken', note: 'the head snapped: half the blade gone, a jagged break' },
};
export const AXE_DECOR = {
  engraved: { name: 'Engraved', note: 'a border line cut round the cheek and a knot' },
  runed: { name: 'Runed', note: 'three carved runes down the cheek' },
  inlaid: { name: 'Inlaid', note: 'a gold (or silver) wire wave set in the cheek' },
  wrapped: { name: 'Wrapped haft', note: 'leather wound up the haft' },
  studded: { name: 'Studded', note: 'iron studs down the haft and on the cheek' },
  spiked: { name: 'Spiked', note: 'spikes on the back of the head' },
  feathers: { name: 'Feathers', note: 'feathers and a bead hanging under the head' },
};
// School touches: an effect on the head, never a recolour of it.
export const AXE_SCHOOLS = {
  none: { name: 'None' },
  fire: { name: 'Fire', note: 'a hot edge, flames licking off it, embers' },
  frost: { name: 'Frost', note: 'rime on the cheek, ice shards growing off the edge, snow flecks' },
  lightning: { name: 'Lightning', note: 'sparks arcing off the edge' },
  blood: { name: 'Blood', note: 'a bloodied edge, runs down the cheek, drops' },
  shadow: { name: 'Shadow', note: 'dark smoke trailing off the head' },
  poison: { name: 'Poison', note: 'green ooze down the edge, drips and bubbles' },
  holy: { name: 'Holy', note: 'a soft glow and little stars round the head' },
};
const HAFTS = { stick: '#7C5B3C', ash: '#B8885A', oak: '#9A6A40', dark: '#6E4630', ebony: '#4C3A36', bone: '#E0D3B2', iron: '#8E939E' };
const ROPE = '#CDB27E', LEATHER = '#6B4430', GEM = '#D8414E';

export const AXE_BASE = { family: 'hatchet', grade: 'plain', material: 'steel', condition: [], decor: [], school: 'none', haft: 'auto', seed: 1 };
export function normalAxe(spec = {}) {
  const s = { ...AXE_BASE, ...spec };
  if (!AXE_FAMILIES[s.family]) s.family = AXE_BASE.family;
  const F = AXE_FAMILIES[s.family];
  if (spec.material == null && F.mat) s.material = F.mat;   // a family's own usual material (the hand axe is flint)
  if (spec.decor == null && F.decor) s.decor = F.decor;     // and its usual decoration (the tomahawk's feathers)
  if (!AXE_GRADES[s.grade]) s.grade = AXE_BASE.grade;
  if (!AXE_MATERIALS[s.material]) s.material = AXE_BASE.material;
  if (!AXE_SCHOOLS[s.school]) s.school = 'none';
  s.condition = [].concat(s.condition || []).filter((c) => AXE_CONDITIONS[c]);
  s.decor = [].concat(s.decor || []).filter((c) => AXE_DECOR[c]);
  return s;
}
export function axeName(spec) {
  const s = normalAxe(spec), F = AXE_FAMILIES[s.family];
  const mat = s.material === F.mat && s.family === 'stoneaxe' ? '' : AXE_MATERIALS[s.material].name.toLowerCase(), fam = s.family === 'stoneaxe' && s.material !== 'stone' ? 'celt axe' : F.name.toLowerCase();
  const bits = [...s.condition.map((c) => AXE_CONDITIONS[c].name.toLowerCase()), s.grade === 'plain' ? '' : AXE_GRADES[s.grade].name.toLowerCase(), mat, fam].filter(Boolean);
  let n = bits.join(' '); n = n[0].toUpperCase() + n.slice(1);
  if (s.decor.length) n += ', ' + s.decor.map((d) => AXE_DECOR[d].name.toLowerCase()).join(', ');
  if (s.school !== 'none') n += ', ' + AXE_SCHOOLS[s.school].name.toLowerCase() + ' touch';
  return n;
}
const KEYS = ['family', 'grade', 'material', 'school', 'haft'];
export const axeKey = (spec) => { const s = normalAxe(spec); return KEYS.map((k) => s[k]).join('.') + '.' + s.condition.join('+') + '.' + s.decor.join('+') + '.' + s.seed; };

// ---------------------------------------------------------------- the head's outline
// An outline is a list of points [x, y, tag]; tag 'e' marks the cutting edge (conditions and effects work along it).
function hornBlade(F, G, s, jit) {
  // one blade on side s (-1 = the -x side), its back on the haft's other side handled by the caller
  const k = G.k, D = F.D * k, up = F.up * k * (1 + G.sweep * 0.12), dn = F.dn * k * (1 + G.sweep * 0.12), c = F.c, eye = F.eye, nx = F.nx, neck = F.neck * (1 - G.sweep * 0.15), bulge = F.bulge * (G.name === 'Crude' ? 0.6 : 1);
  const tilt = F.tilt || 0, X = (x) => (s < 0 ? x : -x);
  const sw = 0.55 + 0.35 * G.sweep, hol = F.hollow || 0;
  const toe = [X(-D), c + up + tilt], heel = [X(-D + tilt * 0.3), c - dn + tilt * 0.6];
  const pts = [];
  const push = (list, tag) => list.forEach((p, i) => { if (i || !pts.length) pts.push([p[0], p[1], tag]); else pts.push([p[0], p[1], tag]); });
  // socket top, along the top of the blade to the toe
  push([[X(-1), c + eye], [X(-nx), c + neck]], 'n');
  push(qb([X(-nx), c + neck], [X(-nx - (D - nx) * sw), c + neck + (up - neck) * (0.12 - 0.08 * G.sweep) + tilt * 0.5], toe, 8).slice(1), 'n');
  // the toe can curl back (legendary)
  if (G.curl) { const t2 = [toe[0] + X(-3), toe[1] + 5]; pts.push([t2[0], t2[1], 'n']); }
  // the edge
  push(cb(toe, [X(-D - bulge), c + up * 0.45 + tilt * 0.8], [X(-D - bulge), c - dn * 0.45 + tilt * 0.6], heel, 14).slice(1), 'e');
  if (G.curl) { const h2 = [heel[0] + X(-3), heel[1] - 5]; pts.push([h2[0], h2[1], 'n']); }
  // the beard, back to the socket; a hook (hooked axe) turns the heel into a barb that curls back toward the haft
  if (F.hook) { // the beard runs on into a J: round its foot to a barb pointing back up at the head, an open throat behind it
    const hk = F.hook * k;
    push(qb(heel, [X(-D + hk * 0.1), c - dn - hk * 0.45], [X(-D + hk * 0.8), c - dn - hk * 0.2], 5).slice(1), 'n');
    push([[X(-D + hk * 1.2), c - dn + hk * 0.7], [X(-D + hk * 0.78), c - dn + hk * 0.3]], 'h');
    push(qb([X(-D + hk * 0.78), c - dn + hk * 0.3], [X(-D + hk * 0.55), c - neck + 1], [X(-nx), c - neck], 7).slice(1), 'n');
  } else push(qb(heel, [X(-nx - (D - nx) * (sw - hol * 0.45)), c - neck - (dn - neck) * (0.12 + hol * 0.25)], [X(-nx), c - neck], 8).slice(1), 'n');
  push([[X(-1), c - eye]], 'n');
  if (jit) pts.forEach((p, i) => { if (Math.abs(p[0]) > nx + 1) { p[0] += (jit() - 0.5) * 2.6; p[1] += (jit() - 0.5) * 2.6; } });
  return pts;
}
// a back for a single blade: from (0, c - eye) round the +x side to (0, c + eye)
function backOf(F, G, kind) {
  const c = F.c, eye = F.eye, hw = F.hw, k = G.k, pts = [];
  const P = (x, y, t = 'n') => pts.push([x, y, t]);
  if (kind === 'poll') { const p = Math.max(F.poll || 5, hw + 3); P(hw + 1, c - eye); P(p, c - eye * 0.85); P(p + 1, c); P(p, c + eye * 0.85); P(hw + 1, c + eye); }
  else if (kind === 'spike') { const l = (F.spike || 10) * k; P(hw + 1, c - eye); P(hw + 2, c - eye * 0.6); P(hw + 2 + l, c - 1); P(hw + 2 + l, c + 1); P(hw + 2, c + eye * 0.6); P(hw + 1, c + eye); }
  else if (kind === 'hammer') { const w = 11 * k, h = eye * 1.05; P(hw + 1, c - eye); P(hw + 4, c - h * 0.7); P(hw + w, c - h); P(hw + w + 2, c - h + 2); P(hw + w + 2, c + h - 2); P(hw + w, c + h); P(hw + 4, c + h * 0.7); P(hw + 1, c + eye); }
  else if (kind === 'pipe') { const r = 5.2; P(hw + 1, c - eye); P(hw + 3, c - r * 0.55); for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + Math.PI * i / 10; P(hw + 4 + r + Math.cos(a) * r, c + Math.sin(a) * r); } P(hw + 3, c + r * 0.55); P(hw + 1, c + eye); }
  else if (kind === 'adze') { const l = 13 * k, w = 9 * k; P(hw + 1, c - eye); P(hw + l * 0.6, c - eye * 0.7); P(hw + l, c - w); P(hw + l + 2, c - w + 1, 'e'); P(hw + l + 2.5, c, 'e'); P(hw + l + 2, c + w - 1, 'e'); P(hw + l, c + w); P(hw + l * 0.6, c + eye * 0.7); P(hw + 1, c + eye); }
  else { P(hw + 1, c - eye); P(hw + 1.5, c); P(hw + 1, c + eye); }
  return pts;
}
// a pick point (war pick, ice axe, pickaxe) on side s
function pickPoint(F, G, s, jit, len = F.D) {
  const k = G.k, D = len * k, c = F.c, e = F.eye, dr = F.droop * k, X = (x) => (s < 0 ? x : -x), pts = [];
  const tip = [X(-D), c - dr];
  qb([X(-1), c + e], [X(-D * 0.55), c + e * 0.6 - dr * 0.1], tip, 10).forEach((p) => pts.push([p[0], p[1], 'n']));
  pts.push([tip[0], tip[1], 'e']);
  const under = qb(tip, [X(-D * 0.5), c - e * 0.9 - dr * 0.25], [X(-1), c - e], 10).slice(1);
  under.forEach((p, i) => {
    let [x, y] = p;
    if (F.teeth && s < 0 && i > 0 && i < 7 && i % 2 === 0) y -= 2.6; // teeth on the underside of the ice axe's pick
    pts.push([x, y, i < 4 ? 'e' : 'n']);
  });
  if (jit) pts.forEach((p) => { if (Math.abs(p[0]) > 4) { p[0] += (jit() - 0.5) * 2; p[1] += (jit() - 0.5) * 2; } });
  return pts;
}
// the head's outlines (each one winding; a list so a moon blade's arms and a separate piece can be in one path)
function headOf(F, G, sp, jit) {
  const out = [];
  if (F.special === 'hand') {
    // the hand axe: a teardrop of knapped stone, round butt in the fist, point forward; no haft
    const k = G.k, L = 40 * k, W = 13 * k * (G.name === 'Crude' ? 1.18 : 1);
    const half = [[0, -9], [-W * 0.8, -5], [-W, 6], [-W * 0.92, 16], [-W * 0.6, L * 0.72], [-W * 0.22, L * 0.94], [0, L]];
    const pts = half.concat(half.slice(1, -1).reverse().map(([x, y]) => [-x, y])).map(([x, y], i) => [x, y, y > 12 ? 'e' : 'n']);
    if (jit) pts.forEach((p) => { p[0] += (jit() - 0.5) * 3; p[1] += (jit() - 0.5) * 2; });
    out.push(pts); return { outs: out, c: L * 0.45, cheek: [-W * 0.3, L * 0.5], len: L };
  }
  if (F.special === 'cleaver') {
    const k = G.k, y0 = 14, y1 = 14 + 48 * k, W = 25 * k, pts = [];
    const P = (x, y, t = 'n') => pts.push([x, y, t]);
    P(4.5, y0 - 2); P(4.5, y1 - 6); P(2, y1); // the spine runs on from the handle
    qb([2, y1], [-W * 0.4, y1 + 4], [-W, y1 - 4], 6).slice(1).forEach((p) => P(p[0], p[1], 'e'));
    cb([-W, y1 - 4], [-W - 2, y1 - 18], [-W - 1.5, y0 + 14], [-W + 2, y0 + 4], 10).slice(1).forEach((p) => P(p[0], p[1], 'e'));
    qb([-W + 2, y0 + 4], [-W * 0.5, y0 - 1], [-4, y0 - 2], 5).slice(1).forEach((p) => P(p[0], p[1]));
    if (jit) pts.forEach((p) => { if (p[0] < -3) { p[0] += (jit() - 0.5) * 2.6; p[1] += (jit() - 0.5) * 2.6; } });
    out.push(pts); return { outs: out, c: (y0 + y1) / 2, cheek: [-W * 0.45, (y0 + y1) / 2], len: y1 + 2 };
  }
  if (F.special === 'celt') {
    // a stone wedge through the haft: its butt pokes out the far side, the edge flares a little
    const k = G.k, c = F.c, D = 30 * k, pts = [];
    const P = (x, y, t = 'n') => pts.push([x, y, t]);
    P(11, c - 4.5); P(13, c); P(11, c + 4.5); P(4, c + 6.5); P(-D * 0.6, c + 8.5 * k);
    cb([-D * 0.6, c + 8.5 * k], [-D * 0.85, c + 9 * k], [-D - 1, c + 11 * k], [-D, c + 11 * k], 3).slice(1).forEach((p) => P(p[0], p[1], 'n'));
    cb([-D, c + 11 * k], [-D - 4, c + 4], [-D - 4, c - 4], [-D, c - 11 * k], 10).slice(1).forEach((p) => P(p[0], p[1], 'e'));
    cb([-D, c - 11 * k], [-D - 1, c - 11 * k], [-D * 0.85, c - 9 * k], [-D * 0.6, c - 8.5 * k], 3).slice(1).forEach((p) => P(p[0], p[1], 'n'));
    P(4, c - 6.5);
    if (jit) pts.forEach((p) => { p[0] += (jit() - 0.5) * 2.4; p[1] += (jit() - 0.5) * 2.4; });
    out.push(pts); return { outs: out, c, cheek: [-D * 0.5, c], len: c + 9 };
  }
  if (F.special === 'moon') {
    // the crescent: a half moon whose two points come back to the haft, leaving a lens-shaped opening in the middle
    const k = G.k, c = F.c, D = F.D * k, up = F.up * k, dn = F.dn * k, th = F.thick * (1 - G.sweep * 0.2);
    const T = [-3, c + up], B = [-3, c - dn], pts = [];
    pts.push([T[0], T[1], 'n']); pts.push([-9, c + up + 3 + G.sweep * 4, 'n']);
    cb([-9, c + up + 3 + G.sweep * 4], [-D - 8, c + up * 0.7], [-D - 8, c - dn * 0.7], [-9, c - dn - 3 - G.sweep * 4], 18).forEach((p) => pts.push([p[0], p[1], 'e']));
    pts.push([B[0], B[1], 'n']);
    cb(B, [-D + th, c - dn * 0.55], [-D + th, c + up * 0.55], T, 14).slice(1, -1).forEach((p) => pts.push([p[0], p[1], 'n']));
    if (jit) pts.forEach((p) => { if (p[0] < -4) { p[0] += (jit() - 0.5) * 2.4; p[1] += (jit() - 0.5) * 2.4; } });
    out.push(pts);
    // the haft's socket and its back spike (one outline, so the head is one piece with the blade's points)
    out.push([[-4, c - F.eye], ...backOf(F, G, 'spike').map((p) => [p[0], p[1], 'n']), [-4, c + F.eye]].map((p) => [p[0], p[1], 'n']));
    out.push([[-5, c + up - 3], [2, c + up - 3], [2, c + up + 3], [-5, c + up + 3]].map((p) => [p[0], p[1], 'n']));
    out.push([[-5, c - dn - 3], [2, c - dn - 3], [2, c - dn + 3], [-5, c - dn + 3]].map((p) => [p[0], p[1], 'n']));
    return { outs: out, c, cheek: [-D + th * 0.4, c], len: c + up + 3 };
  }
  if (F.pick) {
    const a = pickPoint(F, G, -1, jit);
    let b;
    if (F.back === 'pick') b = pickPoint(F, G, 1, jit).slice().reverse();
    else b = backOf(F, G, F.back).slice();
    out.push(a.concat(F.back === 'pick' ? b : b.reverse().map((p) => p)).filter(Boolean));
    return { outs: out.map(cwT), c: F.c, cheek: [-F.D * 0.4, F.c], len: F.c + F.eye };
  }
  // the horned blades
  const A = hornBlade(F, G, -1, jit);
  let back;
  if (F.back === 'blade') back = hornBlade(F, G, 1, jit).slice().reverse();
  else {
    let kind = F.back;
    if ((G.name === 'Fine' || G.name === 'Legendary') && (kind === 'poll' || kind === 'none')) kind = 'spike'; // a fine axe grows a back spike
    if (sp.decor.includes('spiked') && kind !== 'spike' && kind !== 'pipe') kind = 'spike';
    back = backOf({ ...F, spike: F.spike || 9 }, G, kind).slice().reverse();
  }
  let pts = A.concat(back);
  out.push(pts);
  return { outs: out, c: F.c, cheek: [-(F.nx + (F.D * G.k - F.nx) * 0.62), F.c + ((F.up || 0) - (F.dn || 0)) * 0.15], len: F.c + F.eye };
}
const cwT = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts);
// ---------------------------------------------------------------- conditions on the outline
function edgeRuns(pts) { // the runs of consecutive edge points, as index lists
  const runs = []; let cur = [];
  pts.forEach((p, i) => { if (p[2] === 'e') cur.push(i); else if (cur.length) { runs.push(cur); cur = []; } });
  if (cur.length) runs.push(cur);
  return runs;
}
function centroid(pts) { let x = 0, y = 0; pts.forEach((p) => { x += p[0]; y += p[1]; }); return [x / pts.length, y / pts.length]; }
function normals(pts, idx) { // outward normals at the given indices
  const C = centroid(pts);
  return idx.map((i) => {
    const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)];
    let nx = b[1] - a[1], ny = -(b[0] - a[0]); const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d;
    if (nx * (pts[i][0] - C[0]) + ny * (pts[i][1] - C[1]) < 0) { nx = -nx; ny = -ny; }
    return [nx, ny];
  });
}
function bite(pts, run, centre, width, depth, round) { // push edge points in round a point along the run
  const N = normals(pts, run); let s = 0; const arc = [0];
  for (let j = 1; j < run.length; j++) { const a = pts[run[j - 1]], b = pts[run[j]]; s += Math.hypot(b[0] - a[0], b[1] - a[1]); arc.push(s); }
  const at = centre * s;
  run.forEach((i, j) => { const d = Math.abs(arc[j] - at) / width; if (d < 1) { const w = round ? Math.sqrt(1 - d * d) : 1 - d; pts[i][0] -= N[j][0] * depth * w; pts[i][1] -= N[j][1] * depth * w; } });
}
function densify(pts, step = 2.2) { // more points along the edge, so a bite has something to bite
  const out = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length]; out.push(p);
    if (p[2] === 'e' && q[2] === 'e') { const n = Math.floor(Math.hypot(q[0] - p[0], q[1] - p[1]) / step); for (let j = 1; j < n; j++) out.push([p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n, 'e']); }
  });
  return out;
}
function clipBroken(pts, yCut, rnd) {
  // keep what is toward the hand (y < yCut), on the blade side only (x < 2); the cut is a jagged line
  const keep = (p) => p[1] < yCut || p[0] > 2;
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length], kp = keep(p), kq = keep(q);
    if (kp) out.push(p);
    if (kp !== kq && (p[0] <= 2 || q[0] <= 2)) {
      const t = (yCut - p[1]) / ((q[1] - p[1]) || 1e-6), x = p[0] + (q[0] - p[0]) * Math.max(0, Math.min(1, t));
      out.push([x, yCut, kp ? 'cutA' : 'cutB']);
    } else if (kp !== kq) out.push(kp ? q : p);
  }
  // jag the cut between the two cut points
  const res = [];
  for (let i = 0; i < out.length; i++) {
    res.push(out[i]);
    const p = out[i], q = out[(i + 1) % out.length];
    if (p[2] && p[2].startsWith('cut') && q[2] && q[2].startsWith('cut')) {
      const n = Math.max(3, Math.floor(Math.abs(q[0] - p[0]) / 4.5));
      for (let j = 1; j < n; j++) res.push([p[0] + (q[0] - p[0]) * j / n, yCut + (j % 2 ? -1 : 1) * (2 + rnd() * 3.2), 'k']);
    }
  }
  return res;
}

// ---------------------------------------------------------------- drawing one axe into a kit, in frame T
// returns what the holder needs: the second grip (two-handers), and the bounds in the weapon's frame
function drawAxe(K, sp, T) {
  const F = AXE_FAMILIES[sp.family], G = { ...AXE_GRADES[sp.grade] }, M = AXE_MATERIALS[sp.material];
  // (a curl on the horn tips was tried and read as specks: left out)
  const rnd = dice(1000 + (sp.seed || 1) * 7919 + sp.family.length * 31 + sp.grade.length * 13);
  const crude = sp.grade === 'crude', jit = crude ? dice(77 + (sp.seed || 1)) : null;
  const tied = crude || M.kind !== 'metal' || F.special === 'celt'; // tied on with cord, no socket
  const G2 = ['good', 'fine', 'legendary'].includes(sp.grade), G3 = ['fine', 'legendary'].includes(sp.grade), G4 = sp.grade === 'legendary';
  const has = (d) => sp.decor.includes(d), cond = (c) => sp.condition.includes(c);
  const bounds = [], fxAt = K.out.length; // a glow goes behind the whole axe
  const H = headOf(F, G, sp, jit);
  // the haft
  const hand = F.special === 'hand';
  const hw = F.hw || 4.5, b = (F.b || 0) + (G2 ? 3 : 0), L = H.len;
  let haftCol = sp.haft !== 'auto' && HAFTS[sp.haft] ? HAFTS[sp.haft] : crude ? HAFTS.stick : sp.grade === 'plain' ? HAFTS.ash : sp.grade === 'good' ? HAFTS.oak : sp.grade === 'fine' ? HAFTS.dark : HAFTS.ebony;
  if (sp.material === 'bone' && sp.haft === 'auto' && !crude) haftCol = HAFTS.dark;
  const haftTop = F.special === 'cleaver' ? 16 : F.special === 'celt' ? F.c + 13 : (F.c + (F.eye || 8) + (F.pick ? 2 : 0));
  if (!hand) {
    let d;
    if (crude) { // a bent stick with a knot
      const spine = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [Math.sin(t * 3.1 + 0.6) * 1.6 + (rnd() - 0.5) * 0.6, -b + (haftTop + b) * t]; });
      d = ribbon(spine, (t) => hw * (1.05 + 0.12 * Math.sin(t * 9)) + (Math.abs(t - 0.32) < 0.06 ? 1.6 : 0));
    } else if (F.special === 'celt') { d = ribbon([[0, -b], [0, haftTop * 0.4], [0, haftTop * 0.8], [0, haftTop]], (t) => hw * (0.85 + 0.55 * t * t)); }
    else if (F.special === 'cleaver') d = rr(0, (haftTop - b) / 2, hw * 2.1, haftTop + b, hw);
    else d = rr(0, (haftTop - b) / 2, hw * 2, haftTop + b, hw);
    const grain = crude ? stroke([[1.2, -b + 6], [1.8, haftTop * 0.3], [0.8, haftTop * 0.7]], shade(haftCol, 0.72), 1.4, 0.55) + dot(-1.5, -b + (haftTop + b) * 0.32, 1.6, shade(haftCol, 0.6), 0.7)
      : `<rect x="1" y="${f(-b + 3)}" width="${f(hw * 0.75)}" height="${f(haftTop + b - 6)}" fill="${shade(haftCol, 0.7)}" opacity="0.45"/>`;
    K.shape(d, { color: haftCol, T, shadow: 2.5, decor: grain, name: 'haft' });
    bounds.push([-hw - 2, -b - 2], [hw + 2, haftTop]);
    // a crack through the haft, bound with twine
    if (cond('cracked') && M.kind === 'metal') {
      const y = -b + (haftTop + b) * 0.55;
      K.raw(stroke([[-hw, y - 6], [-1, y - 1], [1.5, y - 4], [hw, y + 3]], shade(haftCol, 0.45), 1.3, 0.85) + stroke([[-1, y - 1], [-2, y + 7]], shade(haftCol, 0.45), 1, 0.7), T);
      K.shape(rr(0, y + 11, hw * 2 + 2.4, 7, 2), { color: ROPE, T, shadow: 1.5, decor: [0, 1, 2].map((i) => stroke([[-hw - 1, y + 8.5 + i * 2.3], [hw + 1, y + 9.6 + i * 2.3]], shade(ROPE, 0.7), 0.9, 0.8)).join('') });
    }
    // grip wrap (fine and up, or wrapped)
    if (G3 || has('wrapped')) {
      const y0 = has('wrapped') ? -b + 2 : -9, y1 = has('wrapped') ? Math.min(haftTop - 14, 30) : 13;
      const bands = []; for (let y = y0; y < y1; y += 4.6) bands.push(stroke([[-hw - 0.6, y], [hw + 0.6, y + 3.2]], shade(LEATHER, 0.7), 1.2, 0.8));
      K.shape(rr(0, (y0 + y1) / 2, hw * 2 + 1.6, y1 - y0, hw), { color: LEATHER, T, shadow: 1.2, decor: bands.join('') });
    }
    // studs down the haft
    if (has('studded')) for (let i = 0; i < 3; i++) { const y = haftTop - 22 - i * 9; K.shape(circ(0, y, 2.2), { color: '#9AA0AA', metal: true, T, shadow: 1.2, decor: dot(-0.7, y - 0.7, 0.8, '#FFFFFF', 0.8) }); }
    // the foot: a cap (good), a spike (legendary, ice axe)
    // (a stone, glass, bone or wood head gets no metal fittings: its foot spike is of its own stuff, cap and bands are cord)
    const metalHead = M.kind === 'metal', fit = metalHead ? { color: M.c, metal: true } : { color: ROPE, decor: '' };
    if ((G4 || F.butt === 'spike') && F.special !== 'cleaver') K.shape(poly([[-hw - 1, -b + 4], [hw + 1, -b + 4], [hw * 0.7, -b - 1], [0, -b - 11], [-hw * 0.7, -b - 1]]), { color: metalHead ? M.c : M.c, metal: true, T, shadow: 1.5 }), bounds.push([0, -b - 12]);
    else if (G2 && !crude) K.shape(rr(0, -b + 2, hw * 2 + 2.6, 6.5, 2.6), { ...fit, T, shadow: 1.5 });
    // legendary: bands up the haft
    if (G4) for (const y of [haftTop * 0.35, haftTop * 0.55]) K.shape(rr(0, y, hw * 2 + 1.8, 3.4, 1.5), { ...fit, T, shadow: 1 });
  }
  // feathers hang under the head, beside the haft (drawn before the head, so the head lies over their quills)
  if (has('feathers') && !hand) {
    const y = H.c - (F.eye || 8) - 2, fcols = ['#E9E2D2', '#B4563E', '#E9E2D2'];
    K.raw(stroke([[hw + 1, y], [hw + 4, y - 7]], '#5B3A26', 1.2, 0.9), T);
    fcols.forEach((col, i) => { const a = 0.35 + i * 0.32, x0 = hw + 4, y0 = y - 7, x1 = x0 + Math.sin(a) * 22, y1 = y0 - Math.cos(a) * 22; K.shape(ribbon(qb([x0, y0], [(x0 + x1) / 2 + 2, (y0 + y1) / 2], [x1, y1], 6), (t) => 0.6 + 3.2 * Math.sin(Math.PI * Math.min(1, t * 1.15))), { color: col, T, shadow: 1.5, decor: stroke([[x0, y0], [x1, y1]], shade(col, 0.6), 0.7, 0.6) + `<path d="M ${f(x1 - 4)} ${f(y1 + 4)} L ${f(x1 + 4)} ${f(y1 + 7)}" stroke="${INK}" stroke-width="5" opacity="0.18"/>` }); bounds.push([x1 + 4, y1 - 4]); });
    K.shape(circ(hw + 4, y - 7, 2.6), { color: '#3F7FA6', T, shadow: 1 });
  }
  // the head
  let outs = H.outs.map((o) => o.slice());
  if (cond('broken') && !hand) { const keep = outs[0]; outs[0] = clipBroken(densify(keep), H.c + (F.special === 'moon' ? -2 : (F.special === 'cleaver' ? 0 : 2)), rnd); if (F.special === 'moon') outs = [outs[0], outs[outs.length - 1]]; }
  else if (cond('chipped') || cond('notched') || cond('rusted')) outs[0] = densify(outs[0]);
  const main = outs[0];
  const runs = edgeRuns(main);
  if (cond('chipped')) for (const run of runs) if (run.length > 6) { const n = run.length > 18 ? 3 : 2; for (let i = 0; i < n; i++) bite(main, run, (i + 0.6 + rnd() * 0.5) / (n + 0.4), 4.2 + rnd() * 1.6, 3.6 + rnd() * 1.4, true); }
  if (cond('notched')) for (const run of runs) if (run.length > 6) { const n = Math.max(4, Math.round(run.length / 4)); for (let i = 0; i < n; i++) bite(main, run, (i + 0.5) / n, 2.2, 2.2, false); }
  if (cond('rusted')) for (const run of runs) run.forEach((i) => { main[i][0] += (rnd() - 0.5) * 1.3; main[i][1] += (rnd() - 0.5) * 1.3; });
  outs.forEach((o) => bounds.push(...o));
  // the head as one path: every subpath one winding (a union); holes the other winding (nonzero cuts them out)
  const ccw = (pts) => cwT(pts).slice().reverse();
  const ring = (cx, cy, rx, ry, n = 16) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * rx, cy + Math.sin(i / n * Math.PI * 2) * ry]);
  const parts = outs.map((o) => poly(cwT(o)));
  // spikes on the back (decoration) and a top spike (great axe; two-sided heads from fine; every legendary)
  if (has('spiked') && !hand && !F.special) { const c = H.c, e = F.eye || 8; for (const sg of [-1, 1]) { const pts = [[hw + 1, c + sg * (e - 3)], [hw + 13, c + sg * (e + 9)], [hw - 4, c + sg * (e + 1)]]; parts.push(poly(cwT(pts))); bounds.push(pts[1]); } }
  const topSpike = !hand && !F.special && (F.top || (G3 && F.back === 'blade') || G4) ? (F.top || 10) * G.k : 0;
  if (topSpike) { const y = haftTop - 3; parts.push(poly(cwT([[-hw - 1, y], [-hw * 0.5, y + topSpike * 0.5], [0, y + topSpike + 6], [hw * 0.5, y + topSpike * 0.5], [hw + 1, y]]))); bounds.push([0, y + topSpike + 6]); }
  // a hole: the executioner's hanging hole, a legendary pierced cheek
  if (F.hole && !cond('broken')) parts.push(poly(ccw(ring(-F.D * 0.7, H.c - F.dn * 0.2, 7.5, 7.5))));
  if (G4 && !F.special && !F.pick && !F.hole && !cond('broken') && F.D >= 28) { const [cx, cy] = H.cheek; parts.push(poly(ccw(ring(cx - 1, cy, 7, 6)))); }
  const d = parts.join(' '), rule = null;
  // the surface: how the material is worked, and decorations cut into it (clipped to the head)
  const col = M.c;
  const edgeIdx = edgeRuns(main), N = edgeIdx.map((run) => normals(main, run));
  const along = (off) => edgeIdx.map((run, r) => run.map((i, j) => [main[i][0] - N[r][j][0] * off, main[i][1] - N[r][j][1] * off]));
  let decor = '';
  const kind = M.kind;
  if (kind === 'metal') {
    // a ground edge bevel; how each metal was made shows on the cheek: cast (copper, bronze) has a raised midrib,
    // black iron the hammer's flats, silver and gold a bright sheen streak; steel and iron stay plain
    const soft = sp.material === 'gold' || sp.material === 'copper' || sp.material === 'bronze';
    along(2.6).forEach((line) => { decor += stroke(line, light(col, 1.32), soft ? 5.5 : 7.5, 0.55); });
    along(soft ? 5 : 6.6).forEach((line) => { decor += stroke(line, shade(col, 0.82), 1.1, 0.55); });
    along(1.1).forEach((line) => { decor += stroke(line, '#FFFFFF', 1.1, sp.material === 'iron' || sp.material === 'blackiron' ? 0.3 : 0.6); });
    const [cx, cy] = H.cheek;
    if (sp.material === 'bronze' || sp.material === 'copper') decor += `<path d="M ${f(cx + 16)} ${f(cy)} L ${f(cx - 8)} ${f(cy)}" stroke="${shade(col, 0.72)}" stroke-width="3.4" stroke-linecap="round" opacity="0.55"/><path d="M ${f(cx + 16)} ${f(cy - 1.2)} L ${f(cx - 8)} ${f(cy - 1.2)}" stroke="${light(col, 1.3)}" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>`;
    if (sp.material === 'blackiron') decor += [[-6, -8], [4, 2], [-4, 10]].map(([dx, dy]) => `<path d="M ${f(cx + dx - 6)} ${f(cy + dy - 4)} L ${f(cx + dx + 5)} ${f(cy + dy - 6)} L ${f(cx + dx + 6)} ${f(cy + dy + 3)} L ${f(cx + dx - 4)} ${f(cy + dy + 5)} Z" fill="${light(col, 1.28)}" opacity="0.28"/>`).join('');
    if (sp.material === 'silver' || sp.material === 'gold') decor += `<path d="M ${f(cx + 14)} ${f(cy - 18)} L ${f(cx + 20)} ${f(cy - 18)} L ${f(cx - 6)} ${f(cy + 20)} L ${f(cx - 12)} ${f(cy + 20)} Z" fill="#FFFFFF" opacity="0.4"/>`;
  } else if (kind === 'flint' || kind === 'glass') {
    // knapped: a scallop of flake scars along the edge (each a shallow arc), and a big facet on the cheek
    const [cx, cy] = H.cheek;
    decor += `<path d="M ${f(cx + 9)} ${f(cy - 16)} L ${f(cx - 3)} ${f(cy - 1)} L ${f(cx + 9)} ${f(cy + 16)} L ${f(cx + 30)} ${f(cy + 16)} L ${f(cx + 30)} ${f(cy - 16)} Z" fill="${shade(col, 0.8)}" opacity="${kind === 'glass' ? 0.5 : 0.35}"/>`;
    edgeIdx.forEach((run, r) => run.forEach((i, j) => { if (j % 3 === 1 && j < run.length - 1) { const [nx, ny] = N[r][j], p = main[i], R = 5.2; const a = [p[0] - ny * R, p[1] + nx * R], b2 = [p[0] + ny * R, p[1] - nx * R], m = [p[0] - nx * R * 1.2, p[1] - ny * R * 1.2]; decor += `<path d="M ${f(a[0])} ${f(a[1])} Q ${f(m[0])} ${f(m[1])} ${f(b2[0])} ${f(b2[1])}" fill="${light(col, 1.18)}" fill-opacity="0.35" stroke="${shade(col, 0.7)}" stroke-width="1" stroke-opacity="0.55"/>`; } }));
    if (kind === 'glass') decor += stroke([[cx - 8, cy + 5], [cx - 1, cy - 7]], '#FFFFFF', 1.4, 0.85) + stroke([[cx + 3, cy + 9], [cx + 6, cy + 4]], '#FFFFFF', 1, 0.6) + `<path d="M ${f(cx - 5)} ${f(cy - 9)} L ${f(cx + 2)} ${f(cy - 3)} L ${f(cx - 8)} ${f(cy + 6)} Z" fill="#B9AEE8" opacity="0.3"/>`;
  } else if (kind === 'stone') {
    // ground stone: smooth, a lighter polished band along the edge, one soft ridge
    along(3).forEach((line) => { decor += stroke(line, light(col, 1.2), 6, 0.5); });
    const [cx, cy] = H.cheek; decor += `<path d="M ${f(cx + 10)} ${f(cy - 9)} Q ${f(cx)} ${f(cy)} ${f(cx + 10)} ${f(cy + 9)}" fill="none" stroke="${shade(col, 0.8)}" stroke-width="1.4" opacity="0.5"/>`;
  } else if (kind === 'bone') {
    const [cx, cy] = H.cheek;
    decor += stroke([[cx + 6, cy - 9], [cx - 1, cy - 1], [cx + 3, cy + 9]], shade(col, 0.78), 2.2, 0.55) + `<ellipse cx="${f(cx - 6)}" cy="${f(cy - 5)}" rx="1.4" ry="1" fill="${shade(col, 0.6)}" opacity="0.7"/><ellipse cx="${f(cx - 3)}" cy="${f(cy + 6)}" rx="1.1" ry="0.8" fill="${shade(col, 0.6)}" opacity="0.6"/>`;
    along(2).forEach((line) => { decor += stroke(line, light(col, 1.12), 4, 0.6); });
  } else if (kind === 'wood') {
    const [cx, cy] = H.cheek;
    for (const o of [-7, -2, 4]) decor += `<path d="M ${f(cx - 16)} ${f(cy + o - 4)} Q ${f(cx)} ${f(cy + o + 3)} ${f(cx + 16)} ${f(cy + o - 2)}" fill="none" stroke="${shade(col, 0.74)}" stroke-width="1.1" opacity="0.6"/>`;
    along(2).forEach((line) => { decor += stroke(line, shade(col, 0.85), 4, 0.5); });
  }
  // condition marks on the surface
  if (cond('rusted')) {
    const rc = kind === 'metal' ? (sp.material === 'bronze' || sp.material === 'copper' ? ['#5FA58F', '#7EC0A6'] : sp.material === 'silver' ? ['#6E6A78', '#8D8896'] : sp.material === 'gold' ? ['#9C7A3A', '#B8964E'] : ['#9A5232', '#C0703C']) : kind === 'bone' ? ['#B08D5A', '#C9A770'] : kind === 'wood' ? ['#5E4A34', '#6F5A40'] : ['#8EA25A', '#A8B86E'];
    // rust eats in from the edge: a broken band along it, and three ragged patches spreading onto the cheek
    along(2.5).forEach((line) => { for (let a = 0; a < line.length - 3; a += 5 + Math.floor(rnd() * 4)) decor += stroke(line.slice(a, a + 3 + Math.floor(rnd() * 4)), rc[0], 5 + rnd() * 3, 0.7); });
    const er = edgeIdx.flat();
    for (let i = 0; i < 3; i++) {
      const j = er[Math.floor((i + 0.3 + rnd() * 0.4) / 3 * er.length)], p = main[j], [cx, cy] = H.cheek, t = 0.55 + rnd() * 0.25, x = cx + (p[0] - cx) * t, y = cy + (p[1] - cy) * t, R = 4 + rnd() * 3.5;
      const ring = Array.from({ length: 8 }, (_, a) => { const an = a / 8 * Math.PI * 2, rr2 = R * (0.65 + rnd() * 0.6); return [x + Math.cos(an) * rr2 * 1.25, y + Math.sin(an) * rr2]; });
      decor += `<path d="${blob(ring, 0.9)}" fill="${rc[1]}" opacity="0.75"/><path d="${blob(ring.map(([a, b2]) => [x + (a - x) * 0.5, y + (b2 - y) * 0.5]), 0.9)}" fill="${rc[0]}" opacity="0.8"/>`;
    }
  }
  if (cond('cracked') && kind !== 'metal') { const [cx, cy] = H.cheek; decor += stroke([[cx - 14, cy - 6], [cx - 6, cy - 2], [cx - 3, cy + 5], [cx + 6, cy + 7]], INK, 1.5, 0.7); }
  // a cut line: dark groove with a lit lower lip (carved, not painted)
  const cut = (pts, w = 1.5) => stroke(pts, shade(col, 0.5), w, 0.85) + stroke(pts.map(([a, b2]) => [a + 0.45, b2 + 0.6]), light(col, 1.3), w * 0.45, 0.7);
  if (has('engraved')) {
    // a border cut inside the outline, and a scroll (two curls back to back) in the middle of the cheek
    const [cx, cy] = H.cheek; const C = centroid(main), sc = 0.7;
    decor += cut(main.map(([x, y]) => [C[0] + (x - C[0]) * sc, C[1] + (y - C[1]) * sc]).concat([[C[0] + (main[0][0] - C[0]) * sc, C[1] + (main[0][1] - C[1]) * sc]]), 1.2);
    const curl = (s1) => Array.from({ length: 12 }, (_, i) => { const a = i / 11 * Math.PI * 1.6, r = 6 - i * 0.4; return [cx + s1 * (3 + Math.cos(a) * r * 0.8), cy + s1 * Math.sin(a) * r]; });
    decor += cut(curl(1), 1.3) + cut(curl(-1), 1.3);
  }
  if (has('runed')) {
    // three big runes down the cheek, each three strokes
    const [cx, cy] = H.cheek, R = [[[[0, -5], [0, 5]], [[0, -5], [4, -1.5]], [[0, -0.5], [4, 3]]], [[[0, -5], [0, 5]], [[-3.5, -2], [3.5, 2]], [[-3.5, 2], [3.5, -2]]], [[[-2, -5], [-2, 5]], [[-2, -5], [3, 0]], [[3, 0], [-2, 5]]]];
    [-10, 0, 10].forEach((dy, i) => R[i].forEach((sg) => { decor += cut(sg.map(([a, b2]) => [cx + 1 + a * 1.15, cy + dy + b2 * 1.1]), 2.4); }));
  }
  if (has('inlaid')) { const [cx, cy] = H.cheek, ic = sp.material === 'gold' ? '#E6E9EE' : '#F2C04A'; decor += `<path d="M ${f(cx + 8)} ${f(cy - 14)} Q ${f(cx - 6)} ${f(cy - 8)} ${f(cx + 2)} ${f(cy)} T ${f(cx - 2)} ${f(cy + 14)}" fill="none" stroke="${ic}" stroke-width="2.2" opacity="0.95"/><path d="M ${f(cx + 12)} ${f(cy - 10)} Q ${f(cx - 2)} ${f(cy - 4)} ${f(cx + 6)} ${f(cy + 4)} T ${f(cx + 2)} ${f(cy + 16)}" fill="none" stroke="${ic}" stroke-width="1.2" opacity="0.8"/>` + dot(cx + 8, cy - 14, 2.2, ic) + dot(cx - 2, cy + 14, 2.2, ic); }
  if (has('studded')) { const [cx, cy] = H.cheek; decor += [[cx + 2, cy - 6], [cx + 2, cy + 6]].map(([x, y]) => dot(x + 0.6, y + 0.8, 2.3, INK, 0.3) + dot(x, y, 2.2, '#A9AEB8') + dot(x - 0.6, y - 0.6, 0.8, '#FFFFFF', 0.9)).join(''); }
  K.shape(d, { color: col, metal: kind === 'metal' || kind === 'glass', T, shadow: 3, decor, rule, name: 'head' });
  // the socket: a collar (metal) or cord (tied); langets (good and up); a set stone (legendary)
  const c = H.c, e = F.eye || 8;
  if (!hand && F.special !== 'cleaver') {
    if (tied) {
      const y0 = c - e - 3, y1 = c + e + (F.special === 'celt' ? -1 : 1), w = hw * 2 + 3;
      const wraps = []; for (let y = y0 + 1.5; y < y1; y += 3) wraps.push(stroke([[-w / 2, y], [w / 2, y + 2]], shade(ROPE, 0.7), 1, 0.75));
      if (F.special === 'celt') { for (const yy of [c - 9, c + 9]) K.shape(rr(0, yy, w + 2, 5.5, 2.2), { color: ROPE, T, shadow: 1.6, decor: stroke([[-w / 2 - 1, yy - 1.5], [w / 2 + 1, yy + 1]], shade(ROPE, 0.7), 1, 0.7) }); }
      else { K.shape(rr(0, (y0 + y1) / 2, w, y1 - y0, 3), { color: ROPE, T, shadow: 1.8, decor: wraps.join('') }); K.shape(poly(cwT([[-w / 2 - 1, y0 + 2], [-w / 2 - 8, y0 - 2], [-w / 2 - 7, y0 + 1.5], [-w / 2, y0 + 5]])), { color: ROPE, T, shadow: 1.2 }); }
    } else {
      const sc = shade(col, 0.9);
      K.shape(rr(0, c, hw * 2 + 4, e * 2 + 3, 3), { color: sc, metal: true, T, shadow: 2, decor: `<rect x="${f(-hw - 2)}" y="${f(c - e - 1.5)}" width="${f(hw + 1)}" height="${f(e * 2 + 3)}" fill="#FFFFFF" opacity="0.12"/>` });
      if (G2) K.shape(rr(0, c - e - 8, hw * 2 + 2.4, 15, 2), { color: sc, metal: true, T, shadow: 1.5, decor: dot(0, c - e - 11, 1.2, shade(sc, 0.6), 0.8) });
      if (G4) K.shape(ell(0, c, 3.4, 4.4), { color: GEM, T, shadow: 1.4, decor: dot(-1.2, c - 1.6, 1.1, '#FFFFFF', 0.85) });
    }
  }
  if (F.special === 'cleaver') { K.shape(rr(0, 14, hw * 2 + 3, 5, 2), { color: shade(col, 0.85), metal: true, T, shadow: 1.5 }); for (const y of [-4, 6]) K.shape(circ(0, y, 1.6), { color: '#C9CED6', metal: true, T, shadow: 0.8 }); }
  // the school's touch: an effect on the head
  const fx = schoolFx(sp.school, main, edgeIdx, N, H, rnd);
  // the effect is its own layer (class "fx"): a soft outline of its own (a darker shade of its own colours, the game's
  // effect outline since 0.67.0), and kept out of the figure's ink (parts.js would need to skip class="fx" when it
  // grows the ink: an open call, the boards draw it that way)
  if (fx.svg || fx.glow) {
    if (!K.softDef) { K.softDef = true; K.defs.push(`<filter id="${K.pre}soft" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceGraphic" operator="dilate" radius="1.1" result="d"/><feComponentTransfer in="d" result="k"><feFuncR type="linear" slope="0.55"/><feFuncG type="linear" slope="0.55"/><feFuncB type="linear" slope="0.55"/></feComponentTransfer><feMerge><feMergeNode in="k"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`); }
    if (fx.glow) K.out.splice(fxAt, 0, `<g class="fx glow" transform="${T}">${fx.glow.replace('url(#__glowShadow)', `url(#${K.grad('#2A1838', 'glow')})`).replace('url(#__glowHoly)', `url(#${K.grad('#FFE9A0', 'glow')})`)}<!--/fx--></g>`);
    if (fx.svg) K.raw(`<g class="fx" filter="url(#${K.pre}soft)" transform="${T}">${fx.svg}<!--/fx--></g>`);
    bounds.push(...fx.pts);
  }
  // where a second hand goes (two-handers): along the haft toward the head
  return { bounds, grip2: F.hand === 2 ? [0, H.c - (F.eye || 8) - 11] : null, len: haftTop, hand: F.hand };
}

// ---------------------------------------------------------------- school touches
function schoolFx(school, main, runs, N, H, rnd) {
  if (school === 'none') return { svg: '', pts: [] };
  const pts = [], E = []; let g = '';
  runs.forEach((run, r) => run.forEach((i, j) => E.push({ p: main[i], n: N[r][j] })));
  if (!E.length) return { svg: '', pts };
  const pick = (t) => E[Math.max(0, Math.min(E.length - 1, Math.round(t * (E.length - 1))))];
  const edgeLine = runs.map((run) => run.map((i) => main[i]));
  let s = '';
  // a band along the edge: out(t) beyond it, inn(t) onto the cheek (t from 0 to 1 along the whole edge)
  const band = (out, inn) => { let o = ''; runs.forEach((run, r) => { const P2 = run.map((i, j) => { const t = j / Math.max(1, run.length - 1), [nx, ny] = N[r][j], p = main[i]; return [[p[0] + nx * out(t), p[1] + ny * out(t)], [p[0] - nx * inn(t), p[1] - ny * inn(t)]]; }); o += blob(cw(P2.map((q) => q[0]).concat(P2.map((q) => q[1]).reverse())), 0.6) + ' '; }); return o; };
  // a tongue rising off the edge at p (normal n, tangent along the edge), height h, half-width w, leaning by lean
  const tongue = (p, n, h, w, lean) => {
    const tg = [-n[1], n[0]], tip = [p[0] + n[0] * h + tg[0] * h * lean, p[1] + n[1] * h + tg[1] * h * lean];
    const b1 = [p[0] - tg[0] * w - n[0] * 1.5, p[1] - tg[1] * w - n[1] * 1.5], b2 = [p[0] + tg[0] * w - n[0] * 1.5, p[1] + tg[1] * w - n[1] * 1.5];
    const c1 = [b1[0] + n[0] * h * 0.5 - tg[0] * w * 0.3, b1[1] + n[1] * h * 0.5 - tg[1] * w * 0.3], c2 = [tip[0] - tg[0] * w * 0.5 - n[0] * h * 0.25, tip[1] - tg[1] * w * 0.5 - n[1] * h * 0.25];
    const c3 = [tip[0] + tg[0] * w * 0.15 - n[0] * h * 0.4, tip[1] + tg[1] * w * 0.15 - n[1] * h * 0.4], c4 = [b2[0] + n[0] * h * 0.35 + tg[0] * w * 0.4, b2[1] + n[1] * h * 0.35 + tg[1] * w * 0.4];
    return { d: `M ${f(b1[0])} ${f(b1[1])} C ${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(tip[0])} ${f(tip[1])} C ${f(c3[0])} ${f(c3[1])} ${f(c4[0])} ${f(c4[1])} ${f(b2[0])} ${f(b2[1])} Z`, tip };
  };
  if (school === 'fire') {
    // a hot edge, then a row of flame tongues of mixed heights all leaning one way (the swing's draught), embers above
    g += `<path d="${band((t) => 3 + 2 * Math.sin(t * 9), () => 3)}" fill="#FF9A2E" opacity="0.5"/>`;
    edgeLine.forEach((l) => { s += stroke(l, '#FFE08A', 2.6, 0.95); });
    const n = 8, lean = 0.35;
    for (let i = 0; i < n; i++) {
      const { p, n: nn } = pick((i + 0.35 + rnd() * 0.3) / n), h = (i % 2 ? 8 : 13) + rnd() * 6, w = 3.6 + rnd() * 1.4, l = lean + (rnd() - 0.5) * 0.25;
      const o = tongue(p, nn, h, w, l), inner = tongue(p, nn, h * 0.55, w * 0.55, l);
      s += `<path d="${o.d}" fill="${i % 2 ? '#F2652A' : '#FF8A2A'}"/><path d="${inner.d}" fill="#FFD866"/>`;
      pts.push(o.tip);
    }
    for (let i = 0; i < 5; i++) { const { p, n: nn } = pick(rnd()), h = 17 + rnd() * 9, x = p[0] + nn[0] * h - nn[1] * h * 0.45, y = p[1] + nn[1] * h + nn[0] * h * 0.45; s += dot(x, y, 1.2 + rnd() * 0.9, i % 2 ? '#FFD36A' : '#FF8A2A'); pts.push([x, y]); }
  } else if (school === 'frost') {
    const [cx, cy] = H.cheek;
    edgeLine.forEach((l) => { s += stroke(l, '#E8F6FF', 5, 0.75); });
    for (let i = 0; i < 7; i++) {
      const { p, n: nn } = pick((i + 0.3 + rnd() * 0.4) / 7), h = 5 + rnd() * 6, w = 2 + rnd() * 1.2, lean = (rnd() - 0.5) * 0.8;
      const tx = p[0] + (nn[0] + lean * nn[1]) * h, ty = p[1] + (nn[1] - lean * nn[0]) * h;
      s += `<path d="M ${f(p[0] - nn[1] * w - nn[0] * 2)} ${f(p[1] + nn[0] * w - nn[1] * 2)} L ${f(tx)} ${f(ty)} L ${f(p[0] + nn[1] * w - nn[0] * 2)} ${f(p[1] - nn[0] * w - nn[1] * 2)} Z" fill="#CFEFFF"/><path d="M ${f(p[0] - nn[0] * 1.5)} ${f(p[1] - nn[1] * 1.5)} L ${f(tx)} ${f(ty)} L ${f(p[0] + nn[1] * w - nn[0] * 2)} ${f(p[1] - nn[0] * w - nn[1] * 2)} Z" fill="#8FC8EA"/>`;
      pts.push([tx, ty]);
    }
    // rime over the cheek near the edge
    E.forEach(({ p, n: nn }, i) => { if (i % 2 === 0) g += dot(p[0] - nn[0] * 5, p[1] - nn[1] * 5, 3.4, '#F4FBFF', 0.45); });
    for (let i = 0; i < 3; i++) { const { p, n: nn } = pick(0.2 + i * 0.3), x = p[0] + nn[0] * 16, y = p[1] + nn[1] * 16; s += [0, 60, 120].map((a) => { const r = a * Math.PI / 180; return stroke([[x - Math.cos(r) * 3, y - Math.sin(r) * 3], [x + Math.cos(r) * 3, y + Math.sin(r) * 3]], '#E8F6FF', 1.2, 0.95); }).join(''); pts.push([x + 3, y + 3]); }
    void cx; void cy;
  } else if (school === 'lightning') {
    edgeLine.forEach((l) => { s += stroke(l, '#BFE3FF', 4, 0.6); });
    for (let i = 0; i < 3; i++) {
      const { p, n: nn } = pick(0.15 + i * 0.35 + rnd() * 0.1), L = 16 + rnd() * 6, seg = 4; const line = [p];
      for (let j = 1; j <= seg; j++) { const t = j / seg, side = (j % 2 ? 1 : -1) * (2.5 + rnd() * 2); line.push([p[0] + nn[0] * L * t + nn[1] * side, p[1] + nn[1] * L * t - nn[0] * side]); }
      s += stroke(line, '#7FC4FF', 4.4, 0.5) + stroke(line, '#FFFBD8', 1.8, 1);
      pts.push(line[line.length - 1]);
    }
    // a small arc across the cheek
    const a = pick(0.3), b2 = pick(0.75), mid = [(a.p[0] + b2.p[0]) / 2 - a.n[0] * 8, (a.p[1] + b2.p[1]) / 2 - a.n[1] * 8];
    s += stroke([a.p, [mid[0] + 2, mid[1] - 2], [mid[0] - 2, mid[1] + 2], b2.p], '#FFFBD8', 1.3, 0.9);
    for (let i = 0; i < 4; i++) { const { p, n: nn } = pick(rnd()), x = p[0] + nn[0] * (8 + rnd() * 8), y = p[1] + nn[1] * (8 + rnd() * 8); s += dot(x, y, 1.1, '#FFFBD8'); pts.push([x, y]); }
  } else if (school === 'blood') {
    // the edge wet with blood: a stain whose inner side is ragged (smeared onto the cheek), a few drops flung off
    const wob = (t) => 1.6 + 2.2 * Math.abs(Math.sin(t * 7.3 + 1)) + 2.6 * Math.max(0, Math.sin(t * 3.1 + 0.4));
    s += `<path d="${band(() => 1, wob)}" fill="#9A2229"/>` + `<path d="${band(() => 0.2, (t) => wob(t) * 0.45)}" fill="#C23A3E"/>`;
    for (let i = 0; i < 3; i++) { const { p, n: nn } = pick(0.2 + i * 0.3), h = 6 + rnd() * 5, x = p[0] + nn[0] * h, y = p[1] + nn[1] * h, r = 1.6 + rnd() * 0.8; s += `<path d="M ${f(x - nn[0] * r * 2.4)} ${f(y - nn[1] * r * 2.4)} L ${f(x - nn[1] * r)} ${f(y + nn[0] * r)} A ${f(r)} ${f(r)} 0 1 0 ${f(x + nn[1] * r)} ${f(y - nn[0] * r)} Z" fill="#A3262C"/>`; pts.push([x + 3, y + 3]); }
  } else if (school === 'shadow') {
    const C = centroid(main);
    g += `<circle cx="${f(C[0])}" cy="${f(C[1])}" r="${f(Math.max(20, H.len * 0.32))}" fill="url(#__glowShadow)"/>`;
    for (let i = 0; i < 5; i++) {
      const { p, n: nn } = pick((i + 0.5) / 5), L = 14 + rnd() * 10, curl = (rnd() - 0.5) * 12, w = 3 + rnd() * 2;
      const q1 = [p[0] + nn[0] * L * 0.5 + nn[1] * curl, p[1] + nn[1] * L * 0.5 - nn[0] * curl], q2 = [p[0] + nn[0] * L - nn[1] * curl * 0.6, p[1] + nn[1] * L + nn[0] * curl * 0.6];
      s += `<path d="M ${f(p[0] - nn[1] * w)} ${f(p[1] + nn[0] * w)} Q ${f(q1[0] - nn[1] * w * 0.6)} ${f(q1[1] + nn[0] * w * 0.6)} ${f(q2[0])} ${f(q2[1])} Q ${f(q1[0] + nn[1] * w * 0.4)} ${f(q1[1] - nn[0] * w * 0.4)} ${f(p[0] + nn[1] * w)} ${f(p[1] - nn[0] * w)} Z" fill="${i % 2 ? '#2E1C40' : '#4A2E66'}" opacity="0.78"/>`;
      pts.push(q2);
    }
    edgeLine.forEach((l) => { s += stroke(l, '#6B4A92', 2.6, 0.7); });
    for (let i = 0; i < 3; i++) { const { p, n: nn } = pick(rnd()); s += dot(p[0] + nn[0] * 9, p[1] + nn[1] * 9, 1.2, '#B79BE0', 0.9); }
  } else if (school === 'poison') {
    // green ooze along the edge, sagging into drops that hang off it, bubbles on the cheek
    s += `<path d="${band((t) => 1.5 + 2 * Math.max(0, Math.sin(t * 11)), () => 3.5)}" fill="#6FAE34"/>`;
    for (let i = 0; i < 4; i++) { const { p, n: nn } = pick(0.12 + i * 0.25), h = 6 + rnd() * 5, q = [p[0] + nn[0] * h, p[1] + nn[1] * h], tg = [-nn[1], nn[0]]; s += `<path d="M ${f(p[0] - tg[0] * 3.2)} ${f(p[1] - tg[1] * 3.2)} C ${f(p[0] - tg[0] * 1.2 + nn[0] * h * 0.5)} ${f(p[1] - tg[1] * 1.2 + nn[1] * h * 0.5)} ${f(q[0] - tg[0] * 3.4)} ${f(q[1] - tg[1] * 3.4)} ${f(q[0] + nn[0] * 2.6)} ${f(q[1] + nn[1] * 2.6)} C ${f(q[0] + tg[0] * 3.4)} ${f(q[1] + tg[1] * 3.4)} ${f(p[0] + tg[0] * 1.2 + nn[0] * h * 0.5)} ${f(p[1] + tg[1] * 1.2 + nn[1] * h * 0.5)} ${f(p[0] + tg[0] * 3.2)} ${f(p[1] + tg[1] * 3.2)} Z" fill="#7DBA3A"/>` + dot(q[0] - tg[0] * 0.8, q[1] - tg[1] * 0.8, 0.9, '#D8F59A'); pts.push([q[0] + nn[0] * 4, q[1] + nn[1] * 4]); }
    edgeLine.forEach((l) => { s += stroke(l, '#B8EC6A', 1.6, 0.9); });
    for (let i = 0; i < 4; i++) { const { p, n: nn } = pick(rnd()), x = p[0] - nn[0] * (6 + rnd() * 6), y = p[1] - nn[1] * (6 + rnd() * 6); s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.5 + rnd() * 1.3)}" fill="#A8E05A" opacity="0.55" stroke="#5C9A2E" stroke-width="0.8"/>`; }
  } else if (school === 'holy') {
    const C = centroid(main), R = Math.max(18, H.len * 0.32);
    g += `<circle cx="${f(C[0])}" cy="${f(C[1])}" r="${f(R + 10)}" fill="url(#__glowHoly)"/>`;
    edgeLine.forEach((l) => { s += stroke(l, '#FFF4C4', 3.6, 0.85); });
    const star = (x, y, r) => `<path d="M ${f(x)} ${f(y - r)} Q ${f(x + r * 0.18)} ${f(y - r * 0.18)} ${f(x + r)} ${f(y)} Q ${f(x + r * 0.18)} ${f(y + r * 0.18)} ${f(x)} ${f(y + r)} Q ${f(x - r * 0.18)} ${f(y + r * 0.18)} ${f(x - r)} ${f(y)} Q ${f(x - r * 0.18)} ${f(y - r * 0.18)} ${f(x)} ${f(y - r)} Z" fill="#FFF1B0"/>`;
    for (let i = 0; i < 4; i++) { const { p, n: nn } = pick(0.1 + i * 0.27), h = 9 + rnd() * 8, x = p[0] + nn[0] * h, y = p[1] + nn[1] * h, r = 3 + rnd() * 2.4; s += star(x, y, r); pts.push([x + r, y + r]); }
  }
  return { svg: s, glow: g, pts };
}

// ---------------------------------------------------------------- the axe alone (for boards and the shop): one
// picture in the heroes' 220 box, laid head up and to the right, as big as the box allows. No outline in the file.
export function axeSvg(spec, o = {}) {
  const sp = normalAxe(spec), F = AXE_FAMILIES[sp.family];
  // a dry run for the bounds, then the real drawing scaled to fit
  const ang = o.angle ?? -135;
  const dry = new Kit('q'); const r0 = drawAxe(dry, sp, '');
  const a = ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
  const rot = r0.bounds.map(([x, y]) => [x * ca - y * sa, x * sa + y * ca]);
  const xs = rot.map((p) => p[0]), ys = rot.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const s = o.scale || Math.min(186 / (x1 - x0), 186 / (y1 - y0), 3.2);
  const tx = 100 - s * (x0 + x1) / 2, ty = 100 - s * (y0 + y1) / 2;
  const T = `translate(${f(tx)} ${f(ty)}) scale(${f(s * 1000) / 1000}) rotate(${f(ang)})`;
  const K = new Kit('a'); drawAxe(K, sp, T);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- AXE (round 24, lane a24-axes; made by js/gear-axes.js, do not edit by hand): ${axeName(sp)}. ${F.note || ''}. No outline in the file. -->\n<defs>\n${K.defs.join('\n')}\n</defs>\n<g id="sprite">\n<g id="arm-r-axe">\n${K.out.join('\n')}\n</g>\n</g>\n</svg>\n`;
}

// ---------------------------------------------------------------- the axe in a figure's hand
// figure: an SVG laid out like a hero's file (folkSvg). The axe goes in as its own part, arm-r-axe (the r12 rule),
// before #body so the haft runs under the shoulder; the right fist is turned to the haft. A two-hander runs from behind
// the right shoulder across the front (the Digger's hold, mirrored), with the left fist moved onto the haft too.
export function wieldAxe(figure, spec) {
  const sp = normalAxe(spec), F = AXE_FAMILIES[sp.family];
  const fr = figure.match(/<g id="arm-r"[\s\S]*?translate\(([\d.\-]+) ([\d.\-]+)\) rotate\(([\d.\-]+)\)/);
  if (!fr) return figure;
  const hx0 = +fr[1], hy0 = +fr[2];
  const pv = (figure.match(/<g id="arm-r" data-pivot="([\d.\-]+) ([\d.\-]+)"/) || [0, 154, 108]).slice(1, 3).map(Number);
  let gx, gy, ang, lfist = null;
  const two = F.hand === 2;
  if (two) { ang = 62; gx = pv[0] + 9; gy = pv[1] + 13; } // the right fist at the shoulder's edge, the haft running down and across the front
  else if (F.special === 'hand') { ang = 14; gx = hx0; gy = hy0 - 4; }
  else { ang = 10; gx = hx0; gy = hy0 - 7; }
  // keep it inside the picture's box: slide the haft back through the fist (the fist stays), and for a two-hander also
  // try steeper or flatter, until the axe fits with its head still clear of the body
  const mx = two ? -1 : 1, dry = new Kit('q'), r0 = drawAxe(dry, sp, ''), hc = AXE_FAMILIES[sp.family].c || 30;
  const place = (A, sl, pts) => { const a = A * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a); return pts.map(([x, y]) => { const X = x * mx, Y = y - sl; return [gx + X * ca - Y * sa, gy + X * sa + Y * ca]; }); };
  const fits = (P) => Math.max(...P.map((p) => p[1])) <= 213 && Math.max(...P.map((p) => p[0])) <= 214 && Math.min(...P.map((p) => p[0])) >= -14 && Math.min(...P.map((p) => p[1])) >= -14;
  // (never so far that the fist ends up at the head: at least 22 of haft stay between them)
  let slide = 0, best = null;
  const maxSl = Math.max(0, hc - (AXE_FAMILIES[sp.family].eye || 8) - 22), gx0 = gx, gy0 = gy;
  for (const lift of two ? [0] : [0, 5, 10, 15]) for (const A of two ? [ang, ang - 6, ang + 6, ang - 12, ang + 12, ang + 18, ang + 24] : [ang, ang - 6, ang + 6, ang - 12]) for (let sl = 0; sl <= maxSl; sl += 2) {
    gx = gx0 + lift * 0.25; gy = gy0 - lift;
    const P = place(A, sl, r0.bounds), [hx, hy] = place(A, sl, [[0, hc]])[0];
    if (!fits(P)) continue;
    // one-handers: the least change; two-handers: the head as far out from the body as it can be (seen, not under the chin)
    const score = two ? -Math.hypot(hx - 100, hy - 100) + sl * 0.3 + Math.abs(A - ang) * 0.3 : sl + Math.abs(A - ang) * 0.6 + lift * 0.7;
    if (!best || score < best.score) best = { A, sl, score, gx, gy };
  }
  if (best) ({ A: ang, sl: slide, gx, gy } = best); else { gx = gx0; gy = gy0; }
  const a = ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
  // a two-hander is turned over so its blade faces out and forward, not back into the body
  const T = `translate(${f(gx)} ${f(gy)}) rotate(${f(ang)})${two ? ' scale(-1 1)' : ''}${slide ? ` translate(0 ${-slide})` : ''}`;
  const K = new Kit('w'); const r = drawAxe(K, sp, T);
  if (r.grip2) {
    // the left fist: on the haft as far back from the head as it can go without sitting on the face (a circle about
    // 54 round the middle of the box), never further back than the plain grip
    const at = (y) => [gx - sa * (y - slide), gy + ca * (y - slide)], y0 = hc - (AXE_FAMILIES[sp.family].eye || 8) - 7;
    let y = y0; for (let t = y0; t >= r.grip2[1]; t -= 1) { const [x1, y1] = at(t); if (Math.hypot(x1 - 100, y1 - 100) < 66) break; y = t; }
    lfist = at(y);
  }
  // the body's shadow falls on the axe where it comes out from under it
  const body = (figure.match(/<g id="body">([\s\S]*?)<\/g>\s*<g id="arm-/) || [])[1] || '';
  const uses = [...body.matchAll(/<use href="#([\w]+)"( transform="[^"]*")? fill="url\(#g\d+\)"\/>/g)].map((m) => `<use href="#${m[1]}"${m[2] || ''}/>`);
  const uniq = [...new Set(uses)];
  let shadow = '';
  if (uniq.length) {
    K.defs.push(`<clipPath id="wAll">${K.shapes.map(([id, t]) => `<use href="#${id}"${t ? ` transform="${t}"` : ''}/>`).join('')}</clipPath>`);
    shadow = `<g clip-path="url(#wAll)"><g transform="translate(0 4)" fill="${INK}" opacity="0.3">${uniq.map((u) => u.replace(/ transform="([^"]*)"/, (m, t) => ` transform="${t}"`)).join('')}</g></g>`;
  }
  let out = figure.replace('</defs>', K.defs.join('\n') + '\n</defs>');
  out = out.replace('<g id="body">', `<g id="arm-r-axe" data-pivot="${pv[0]} ${pv[1]}"><!-- ${axeName(sp)} (js/gear-axes.js) -->\n${K.out.join('\n')}\n${shadow}\n</g>\n<g id="body">`);
  // turn the right fist to the haft (and move it to the grip)
  const fistFrom = `translate(${fr[1]} ${fr[2]}) rotate(${fr[3]})`;
  const iR = out.indexOf('<g id="arm-r" '), jR = groupEnd(out, iR);
  out = out.slice(0, iR) + out.slice(iR, jR).split(fistFrom).join(`translate(${f(gx)} ${f(gy)}) rotate(${f(ang)})`) + out.slice(jR);
  if (lfist) {
    const fl = out.match(/<g id="arm-l"[\s\S]*?translate\(([\d.\-]+) ([\d.\-]+)\) rotate\(([\d.\-]+)\)/);
    if (fl) { const from = `translate(${fl[1]} ${fl[2]}) rotate(${fl[3]})`, iL = out.indexOf('<g id="arm-l" '), jL = groupEnd(out, iL); out = out.slice(0, iL) + out.slice(iL, jL).split(from).join(`translate(${f(lfist[0])} ${f(lfist[1])}) rotate(${f(ang)})`) + out.slice(jL); }
  }
  return out;
}
// where a part's group ends: at the next part, or at the end of #sprite
function groupEnd(text, i) { const n = text.indexOf('<g id="', i + 5), e = text.lastIndexOf('</svg>'); return n > 0 ? n : e; }
