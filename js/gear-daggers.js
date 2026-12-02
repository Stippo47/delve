// Daggers and knives (round 24, lane a24-daggers). The designer: "Get agents to make BUNCH OF ASSETS. Trying as hard to
// stay with the stuff we have now." For the planned unit creator (docs/creator22.md, creator22b.md): a weapon is a
// family, a grade (each grade step a shape change seen from above; colour never counts), a material, a condition, a
// decoration and a school touch (an effect on the blade, never a recolour). Any mix works.
//
// Lifted from today's heroes: the Bandit's knife and the Shade's crossed daggers (a straight ridged blade, the brass
// bar guard, the dark grip), the Twinfang's hooked fangs (the curve and hook, drawn as an exact mirror in the left
// hand), the heroes' steel (light left face, darker right face, a hard ridge down the middle: art/heroes gSteel), and
// the round 4 hand rule (the fist wraps the grip, long along the handle, knuckles on the outer side). Seen from above,
// lying in the fist, front = +y; held behind the shoulder so only the fist shows at the front edge (round 3 rule).
//
// No DOM here (the same code writes the game's pieces and the boards):
//   daggerItem(spec)         -> { svg, under, over, sil } in the item's own frame: the grip at 0,0, the blade along +y
//   daggerAlone(spec)        -> a whole SVG of the item lying on its own (boards)
//   heldFolk(folkSpec, main, off, { fxApart }) -> a folk figure (js/folk.js) holding one dagger, or a pair
//   DAGGER_FAMILIES, MATERIALS, CONDITIONS, DECORS, TOUCHES, GEMS: what there is to pick from
//   normalDagger(spec), daggerName(spec)
// A spec: { family: 'dagger', grade: 2, material: 'steel', condition: 'new', decor: 'none', touch: 'none', gem: 'ruby', wrap: 'red' }
// (any field left out takes the family's default). No outline in the pieces: js/parts.js adds it in game.
import { folkSvg, shade, light } from './folk.js';

// ---------------------------------------------------------------- small geometry (as js/folk.js)
const f = (v) => String(Math.round(v * 100) / 100);
const circ = (cx, cy, r) => `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)} Z`;
const circCCW = (cx, cy, r) => `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 0 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 0 ${f(cx - r)} ${f(cy)} Z`;
const ell = (cx, cy, rx, ry) => `M ${f(cx - rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)} Z`;
function rr(cx, cy, w, h, r) {
  const x = cx - w / 2, y = cy - h / 2; r = Math.min(r, w / 2, h / 2);
  return `M ${f(x + r)} ${f(y)} H ${f(x + w - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)} V ${f(y + h - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)} H ${f(x + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)} V ${f(y + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)} Z`;
}
const line = (pts) => 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ');
const poly = (pts) => line(pts) + ' Z';
function blob(pts, t = 1) { // a closed smooth curve through the points
  const n = pts.length; let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
function ribbon(spine, wAt, t = 0.85) { // a strip along a spine, half-width wAt(t), round-ish ends
  const n = spine.length, L = [], R = [];
  spine.forEach(([x, y], i) => {
    const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, n - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = wAt(i / (n - 1)); L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]);
  });
  return blob(L.concat(R.reverse()), t);
}
const qcurve = (p0, p1, p2, n = 9) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]]; });
const mirrorX = (pts) => pts.map(([x, y]) => [-x, y]);
const symm = (half) => half.concat(mirrorX(half.slice().reverse())); // a right half (top to bottom) -> the whole
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hx = (c) => { c = c.replace('#', ''); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255); };
const mixc = (a, b, t) => { const p = hx(a), q = hx(b); return '#' + p.map((v, i) => Math.round((v + (q[i] - v) * t) * 255).toString(16).padStart(2, '0')).join('').toUpperCase(); };
function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hashStr = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const INK = '#2B2230';

// ---------------------------------------------------------------- what there is to pick from
// Materials: four tones for the blade (light face a->b, dark face c->d: the heroes' gSteel is exactly steel), and how
// the edge is made (metal: smooth; stone and glass: knapped scallops; bone: a little uneven; crystal: facets; wood: grain).
export const MATERIALS = {
  wood: { name: 'Wood', t: ['#E8BD86', '#C99460', '#B07A48', '#8A5A33'], kind: 'wood', guard: 'wood' },
  flint: { name: 'Flint', t: ['#E9DFCB', '#C8B89C', '#A99878', '#85735A'], kind: 'stone', guard: 'none' },
  obsidian: { name: 'Obsidian', t: ['#8C84A2', '#4E4662', '#3A3350', '#211B2E'], kind: 'glass', guard: 'none' },
  bone: { name: 'Bone', t: ['#FFF8E4', '#EEE1C2', '#DCCAA2', '#BBA67E'], kind: 'bone', guard: 'bone' },
  bronze: { name: 'Bronze', t: ['#FAD9A4', '#E0A866', '#C68645', '#9C6230'], kind: 'metal', guard: 'bronze' },
  iron: { name: 'Iron', t: ['#D2D5DA', '#A9AEB6', '#8F959F', '#6C727D'], kind: 'metal', guard: 'iron' },
  steel: { name: 'Steel', t: ['#F4F6F9', '#D3D8E0', '#AEB5C1', '#8E96A4'], kind: 'metal', guard: 'brass' },
  silver: { name: 'Silver', t: ['#FFFFFF', '#E9EEF5', '#C9D1DE', '#A3AEC0'], kind: 'metal', guard: 'silver' },
  gold: { name: 'Gold', t: ['#FFF3BE', '#F6CB5A', '#E2A93A', '#B98020'], kind: 'metal', guard: 'gold' },
  darksteel: { name: 'Dark steel', t: ['#A7AFC0', '#6E7688', '#596073', '#3B4152'], kind: 'metal', guard: 'iron' },
  crystal: { name: 'Crystal', t: ['#F4FEFF', '#BDEBF5', '#93D2E4', '#68AECA'], kind: 'crystal', guard: 'silver' },
};
// guard and pommel metals (two tones: the face and the shaded right half, as the heroes' brass E8A030 / B8731F)
const FITTINGS = {
  brass: ['#E8A030', '#B8731F'], bronze: ['#D8964F', '#A06030'], iron: ['#8F959F', '#5E646E'], silver: ['#DDE3EC', '#9AA4B5'],
  gold: ['#F4C44A', '#C08A22'], wood: ['#B98552', '#80552E'], bone: ['#EADDBE', '#B9A47C'], black: ['#4A4452', '#2E2936'],
};
const HANDLES = { // grip colours
  leather: '#5A3A26', redleather: '#7A3227', wood: '#A8743F', darkwood: '#6E4529', bone: '#E2D3B0', cord: '#3E3A52', hide: '#9B7A55', black: '#3A3442', rag: '#B8A27E',
};
export const WRAPS = { red: '#C8434A', blue: '#4F6FB0', green: '#5C8A4A', violet: '#7A5AA8', white: '#E8E2D4', black: '#3A3442', gold: '#E2B040' };
export const GEMS = { ruby: '#E0394A', sapphire: '#3F7FE0', emerald: '#2FB36A', amethyst: '#A45CE0', topaz: '#F2A93A', pearl: '#F4F0E8' };
export const CONDITIONS = {
  new: { name: 'Sound' }, chipped: { name: 'Chipped' }, rusty: { name: 'Rusty' }, broken: { name: 'Broken tip' }, cracked: { name: 'Cracked' },
};
export const DECORS = {
  none: { name: 'Plain' }, engraved: { name: 'Engraved' }, gemmed: { name: 'Gemmed' }, wrapped: { name: 'Wrapped' }, inlaid: { name: 'Gold inlay' }, serrated: { name: 'Saw back' },
};
export const TOUCHES = { // a school's touch on the weapon: an effect on it, never a recolour
  none: { name: 'None' }, poison: { name: 'Poison', school: 'Alchemy' }, fire: { name: 'Fire', school: 'Elemental' }, frost: { name: 'Frost', school: 'Elemental' },
  storm: { name: 'Storms', school: 'Elemental' }, shadow: { name: 'Shadow', school: 'Illusion' }, blood: { name: 'Blood', school: 'Occult' },
  radiant: { name: 'Light', school: 'Radiant' }, soul: { name: 'Soul fire', school: 'Dark' },
};

// ---------------------------------------------------------------- blade profiles
// A profile, at t from 0 (the guard) to 1 (the tip), gives the two edges as offsets from the centre line (e1 on the
// left, e2 on the right, e1 >= e2) and where the ridge runs between them (the light and the dark face meet there).
// The centre line is straight unless the family bends it (fangs, karambits, sickles).
const pw = (t, p) => Math.pow(clamp(t, 0, 1), p);
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// tip shapes: how the half-width falls to the point over the last part of the blade
const taper = (t, from, p = 1.6) => (t <= from ? 1 : Math.pow(Math.max(0, 1 - pw((t - from) / (1 - from), p)), 0.62));
const PROFILES = {
  // a straight double-edged dagger (the Bandit's and Shade's): parallel-ish, then curved to the point
  straight: (W, o = {}) => (t) => { const w = W / 2 * lerp(1, o.root ?? 0.86, t) * taper(t, o.from ?? 0.5, o.p ?? 1.5); return [w, -w, 0]; },
  // leaf: swells past the guard, then points
  leaf: (W, o = {}) => (t) => { const w = W / 2 * (1 + (o.swell ?? 0.28) * Math.sin(Math.PI * clamp(t / 0.75, 0, 1)) * (t < 0.75 ? 1 : 0)) * taper(t, 0.42, 1.25); return [w, -w, 0]; },
  // a needle: straight taper to a fine point
  needle: (W) => (t) => { const w = W / 2 * Math.pow(1 - t, 0.85); return [w, -w, 0]; },
  // single edged knife: a straight back (left), the edge (right) bellying up to the point at the back
  knife: (W, o = {}) => (t) => { const b = W / 2, belly = o.belly ?? 0.5; const e2 = t < belly ? -b : -b + 2 * b * (1 - Math.sqrt(Math.max(0, 1 - pw((t - belly) / (1 - belly), 2)))); const back = t < (o.drop ?? 0.86) ? b : b - (b * 0.5) * smooth((t - (o.drop ?? 0.86)) / (1 - (o.drop ?? 0.86))); return [back, Math.min(e2, back), Math.min(back, e2 + Math.min(4.2, (back - e2) * 0.3))]; },
  // clip point: the back drops in a concave clip over the last third (the hunting knife)
  clip: (W) => (t) => { const b = W / 2; const e2 = t < 0.55 ? -b : -b + 2 * b * 0.86 * (1 - Math.sqrt(Math.max(0, 1 - pw((t - 0.55) / 0.45, 2.2)))); const back = t < 0.6 ? b : b - 1.86 * b * Math.pow((t - 0.6) / 0.4, 0.75); const e1 = Math.max(back, e2); return [e1, Math.min(e2, e1), Math.min(e1, e2 + Math.min(4.4, (e1 - e2) * 0.3))]; },
  // the seax: a straight edge, the back rising to a break two-thirds along then running straight down to the point
  seax: (W) => (t) => { const b = W / 2; const back = t < 0.66 ? lerp(b * 0.7, b * 1.15, t / 0.66) : lerp(b * 1.15, -b * 0.95, (t - 0.66) / 0.34); const e2 = t < 0.9 ? -b * 0.95 : lerp(-b * 0.95, -b * 0.95, 1); const e1 = Math.max(back, e2); return [e1, e2 + (t > 0.95 ? (t - 0.95) / 0.05 * (e1 - e2) : 0), Math.min(e1, e2 + Math.min(4.4, (e1 - e2) * 0.3))]; },
  // the tanto: straight, the point cut square across at an angle (a chisel point)
  tanto: (W) => (t) => { const b = W / 2; const e1 = t < 0.84 ? b : b - 2 * b * ((t - 0.84) / 0.16) * 0.35; const e2 = t < 0.84 ? -b : lerp(-b, b * 0.3, Math.pow((t - 0.84) / 0.16, 0.9)); const top = Math.max(e1, e2); return [top, Math.min(e2, top), Math.min(top, e2 + (top - e2) * 0.42)]; },
  // a cleaver: a wide slab, square front
  cleaver: (W, o = {}) => (t) => { const b = W / 2; const front = o.front ?? 0.86; let e1 = b, e2 = -b; if (t > front) { const u = (t - front) / (1 - front); e2 = -b + (2 * b) * Math.pow(u, o.round ? 0.5 : 2.4) * (o.round ? 1 : 1); e1 = b - (o.round ? 0 : 2 * b * Math.pow(u, 6) * 0.12); } return [e1, Math.min(e2, e1), Math.min(e1, e2 + 4.4)]; },
  // a kris: a wide asymmetric root, then waves of the whole blade to the point (the centre line waves: see curve)
  kris: (W) => (t) => { const w = W / 2 * (t < 0.12 ? lerp(1.4, 1, t / 0.12) : 1) * taper(t, 0.62, 1.2); return [w + (t < 0.12 ? 2.5 * (1 - t / 0.12) : 0), -w, 0]; },
  // a fang: a curved blade bending in, the edge on the inside of the curve, ending in a hook
  fang: (W) => (t) => { const w = W / 2 * lerp(1, 0.55, t) * taper(t, 0.7, 1.4); return [w * 1.05, -w * 0.95, -w * 0.12]; },
  // a broad triangle (push daggers, katars): wide root, straight sides
  tri: (W, o = {}) => (t) => { const w = W / 2 * Math.pow(1 - t, o.p ?? 0.95) * (1 + (o.waist ?? 0) * Math.sin(Math.PI * t)); return [w, -w, 0]; },
  // a sickle's crescent: narrow, its edge on the inside
  crescent: (W) => (t) => { const w = W / 2 * lerp(1, 0.75, t) * taper(t, 0.78, 1.5); return [w, -w * 0.9, -w * 0.45]; },
  // a thin spike (stilettos) with a square shoulder at the root
  spike: (W) => (t) => { const w = W / 2 * (t < 0.06 ? 1 : lerp(0.82, 0, Math.pow((t - 0.06) / 0.94, 0.9))); return [w, -w, 0]; },
  // the kitchen/chef's knife: a deep blade, straight back, a long belly to the point
  chef: (W) => (t) => { const b = W / 2; const e2 = t < 0.35 ? -b : -b + 2 * b * (1 - Math.sqrt(Math.max(0, 1 - pw((t - 0.35) / 0.65, 1.7)))); const back = t < 0.75 ? b : b - b * 0.35 * smooth((t - 0.75) / 0.25); const e1 = Math.max(back, e2); return [e1, Math.min(e2, e1), Math.min(e1, e2 + Math.min(4.4, (e1 - e2) * 0.28))]; },
  // a bone sliver: thick at the root, tapering unevenly
  sliver: (W) => (t) => { const w = W / 2 * Math.pow(1 - t, 0.8); return [w * (1 + 0.18 * Math.sin(t * 9)), -w * (1 - 0.12 * Math.sin(t * 7 + 1)), w * 0.1]; },
};

// ---------------------------------------------------------------- the families and their grades
// Each grade is a shape: blade (profile, length, width, curve), guard, grip, pommel, and the hold. A grade's `label`
// is its everyday name. `hand` says how the fist holds it ('grip' along the handle, 'cross' across, 'fan' a spread
// of knives, 'wrist' a blade strapped under the fist). `spread`: degrees the blade leans outward when held.
const G = 10; // the guard's centre line, in the item frame (the fist's centre is 0,0; the fist reaches to 13.5)
const D = {
  // a straight dagger; the Bandit's knife and the Shade's daggers are grade 2
  dagger: {
    name: 'Dagger', material: 'steel', handle: 'leather', note: 'The base line: the Bandit\'s and the Shade\'s knife. Each grade adds guard and length.',
    grades: {
      1: { label: 'Crude dagger', blade: { prof: 'straight', len: 40, W: 16, rough: 1, o: { from: 0.35, p: 1.2 } }, guard: { type: 'binding', w: 18 }, grip: { len: 22, w: 11, mat: 'rag' }, pommel: { type: 'none' } },
      2: { label: 'Dagger', blade: { prof: 'straight', len: 48, W: 19 }, guard: { type: 'bar', w: 32 }, grip: { len: 21, w: 12 }, pommel: { type: 'knob', r: 5 } },
      3: { label: 'Fine dagger', blade: { prof: 'straight', len: 52, W: 19, fuller: 0.5 }, guard: { type: 'curl', w: 38 }, grip: { len: 22, w: 12 }, pommel: { type: 'knob', r: 6.2 } },
      4: { label: 'Knight\'s dagger', blade: { prof: 'straight', len: 57, W: 20, fuller: 0.6, o: { root: 0.8, from: 0.55 } }, guard: { type: 'swept', w: 42 }, grip: { len: 22, w: 12 }, pommel: { type: 'ring', r: 7.5 }, spread: 8 },
      5: { label: 'Heirloom dagger', blade: { prof: 'straight', len: 60, W: 21, fuller: 0.62, o: { root: 0.82, from: 0.55 } }, guard: { type: 'royal', w: 46 }, grip: { len: 23, w: 12.5 }, pommel: { type: 'pear', r: 7.5 }, spread: 12 },
    },
  },
  // the Twinfang's hooked fang (grade 3) and its line
  fang: {
    name: 'Fang', material: 'steel', handle: 'redleather', note: 'The Twinfang\'s hooked dagger. The hook deepens with each grade.',
    grades: {
      2: { label: 'Hooked knife', blade: { prof: 'fang', len: 42, W: 15, bend: 0.55 }, guard: { type: 'bolster', w: 17 }, grip: { len: 20, w: 11 }, pommel: { type: 'none' } },
      3: { label: 'Fang', blade: { prof: 'fang', len: 50, W: 18, bend: 1 }, guard: { type: 'bar', w: 32 }, grip: { len: 20, w: 11 }, pommel: { type: 'none' } },
      4: { label: 'Great fang', blade: { prof: 'fang', len: 56, W: 20, bend: 1.35, backTeeth: 3 }, guard: { type: 'curl', w: 38 }, grip: { len: 21, w: 11.5 }, pommel: { type: 'spike', r: 7 }, spread: 4 },
    },
  },
  kitchen: {
    name: 'Kitchen knife', material: 'steel', handle: 'wood', note: 'The peasant\'s first blade (creator plan: kitchen knife at level 1).',
    grades: {
      1: { label: 'Old kitchen knife', blade: { prof: 'knife', len: 36, W: 13, o: { belly: 0.45 }, worn: 1 }, guard: { type: 'none' }, grip: { len: 26, w: 10, mat: 'wood', rivets: 2, flat: 1 }, pommel: { type: 'none' } },
      2: { label: 'Kitchen knife', blade: { prof: 'knife', len: 44, W: 15, o: { belly: 0.5 } }, guard: { type: 'bolster', w: 15 }, grip: { len: 26, w: 11, mat: 'wood', rivets: 3, flat: 1 }, pommel: { type: 'none' } },
      3: { label: 'Chef\'s knife', blade: { prof: 'chef', len: 52, W: 22 }, guard: { type: 'bolster', w: 22 }, grip: { len: 27, w: 12, mat: 'darkwood', rivets: 3, flat: 1 }, pommel: { type: 'cap', r: 6 }, spread: 4 },
    },
  },
  carving: {
    name: 'Carving knife', material: 'steel', handle: 'darkwood', note: 'Long and narrow, the point turned up a little.',
    grades: {
      2: { label: 'Carving knife', blade: { prof: 'knife', len: 56, W: 11, o: { belly: 0.7, drop: 0.92 }, curve: 'upturn' }, guard: { type: 'bolster', w: 13 }, grip: { len: 25, w: 10, rivets: 3, flat: 1 }, pommel: { type: 'none' }, spread: 10 },
      3: { label: 'Carver', blade: { prof: 'knife', len: 62, W: 12, o: { belly: 0.72, drop: 0.92 }, curve: 'upturn' }, guard: { type: 'finger', w: 20 }, grip: { len: 25, w: 10.5, rivets: 3, flat: 1 }, pommel: { type: 'cap', r: 5.5 }, spread: 14 },
    },
  },
  cleaver: {
    name: 'Cleaver', material: 'iron', handle: 'wood', note: 'A slab. The Chef\'s kind of blade, from a hatchet-sized chopper up.',
    grades: {
      1: { label: 'Chopper', blade: { prof: 'cleaver', len: 30, W: 22, o: { front: 0.8, round: 1 }, side: 4 }, guard: { type: 'none' }, grip: { len: 24, w: 10, rivets: 2, flat: 1 }, pommel: { type: 'none' } },
      2: { label: 'Cleaver', blade: { prof: 'cleaver', len: 34, W: 30, o: { front: 0.9 }, side: 7, hole: 1 }, guard: { type: 'none' }, grip: { len: 25, w: 11, rivets: 3, flat: 1 }, pommel: { type: 'none' } },
      3: { label: 'Butcher\'s cleaver', blade: { prof: 'cleaver', len: 40, W: 34, o: { front: 0.86, round: 1 }, side: 9, hole: 1, hump: 1 }, guard: { type: 'bolster', w: 14 }, grip: { len: 25, w: 12, rivets: 3, flat: 1, mat: 'darkwood' }, pommel: { type: 'cap', r: 6 } },
    },
  },
  stiletto: {
    name: 'Stiletto', material: 'steel', handle: 'black', note: 'A needle: long, thin, square-shouldered. Reads as a line.',
    grades: {
      2: { label: 'Stiletto', blade: { prof: 'spike', len: 48, W: 9 }, guard: { type: 'bar', w: 24, thin: 1 }, grip: { len: 22, w: 10 }, pommel: { type: 'knob', r: 5 } },
      3: { label: 'Fine stiletto', blade: { prof: 'spike', len: 56, W: 9.5, fuller: 0.7 }, guard: { type: 'curl', w: 30, thin: 1 }, grip: { len: 22, w: 10 }, pommel: { type: 'knob', r: 6 }, spread: 6 },
      4: { label: 'Duellist\'s stiletto', blade: { prof: 'spike', len: 64, W: 10, fuller: 0.8 }, guard: { type: 'cross4', w: 34 }, grip: { len: 22, w: 10 }, pommel: { type: 'disc', r: 7 }, spread: 12 },
    },
  },
  dirk: {
    name: 'Dirk', material: 'steel', handle: 'darkwood', note: 'A long straight knife with no crossguard; the back turns to a false edge near the point.',
    grades: {
      2: { label: 'Dirk', blade: { prof: 'knife', len: 56, W: 15, o: { belly: 0.8, drop: 0.7 } }, guard: { type: 'bolster', w: 17 }, grip: { len: 23, w: 12, swell: 1 }, pommel: { type: 'cap', r: 7 }, spread: 10 },
      3: { label: 'Long dirk', blade: { prof: 'knife', len: 62, W: 16, o: { belly: 0.82, drop: 0.68 }, fuller: 0.55 }, guard: { type: 'bolster', w: 19 }, grip: { len: 23, w: 12, swell: 1, studs: 1 }, pommel: { type: 'disc', r: 8 }, spread: 13 },
      4: { label: 'Highland dirk', blade: { prof: 'knife', len: 66, W: 17, o: { belly: 0.84, drop: 0.66 }, fuller: 0.6, backTeeth: 4 }, guard: { type: 'bolster', w: 21 }, grip: { len: 23, w: 12.5, swell: 1, studs: 1 }, pommel: { type: 'thistle', r: 8.5 }, spread: 16 },
    },
  },
  kris: {
    name: 'Kris', material: 'steel', handle: 'darkwood', note: 'A wavy blade. The number of waves is the grade.',
    grades: {
      2: { label: 'Kris', blade: { prof: 'kris', len: 50, W: 17, waves: 3 }, guard: { type: 'ganja', w: 26 }, grip: { len: 21, w: 11, bent: 1 }, pommel: { type: 'none' } },
      3: { label: 'Five-wave kris', blade: { prof: 'kris', len: 56, W: 17, waves: 5 }, guard: { type: 'ganja', w: 30 }, grip: { len: 21, w: 11, bent: 1 }, pommel: { type: 'none' }, spread: 6 },
      4: { label: 'Seven-wave kris', blade: { prof: 'kris', len: 62, W: 18, waves: 7 }, guard: { type: 'ganja', w: 34, big: 1 }, grip: { len: 22, w: 11.5, bent: 1 }, pommel: { type: 'cap', r: 6 }, spread: 12 },
    },
  },
  parry: {
    name: 'Parrying dagger', material: 'steel', handle: 'leather', note: 'An off-hand blade for catching swords: big guards.',
    grades: {
      2: { label: 'Long-guard dagger', blade: { prof: 'straight', len: 50, W: 15 }, guard: { type: 'bar', w: 54, thin: 1, knobs: 1 }, grip: { len: 21, w: 11 }, pommel: { type: 'knob', r: 5.5 } },
      3: { label: 'Ringed parrying dagger', blade: { prof: 'straight', len: 54, W: 16 }, guard: { type: 'bar', w: 56, thin: 1, knobs: 1, ring: 1 }, grip: { len: 21, w: 11 }, pommel: { type: 'knob', r: 6 }, spread: 4 },
      4: { label: 'Main-gauche', blade: { prof: 'straight', len: 58, W: 17, fuller: 0.55 }, guard: { type: 'shell', w: 58 }, grip: { len: 21, w: 11 }, pommel: { type: 'knob', r: 6.5 }, bow: 1, spread: 8 },
    },
  },
  breaker: {
    name: 'Swordbreaker', material: 'steel', handle: 'leather', note: 'Teeth along the back to trap a blade.',
    grades: {
      3: { label: 'Swordbreaker', blade: { prof: 'knife', len: 54, W: 22, o: { belly: 0.75, drop: 0.75 }, comb: 4 }, guard: { type: 'bar', w: 40, knobs: 1 }, grip: { len: 21, w: 11.5 }, pommel: { type: 'knob', r: 6 }, spread: 6 },
      4: { label: 'Great swordbreaker', blade: { prof: 'knife', len: 60, W: 25, o: { belly: 0.78, drop: 0.75 }, comb: 6 }, guard: { type: 'curl', w: 46 }, grip: { len: 22, w: 12 }, pommel: { type: 'ring', r: 7.5 }, spread: 10 },
    },
  },
  push: {
    name: 'Push dagger', material: 'steel', handle: 'wood', hand: 'cross', note: 'Held across the fist, the blade out from the knuckles.',
    grades: {
      1: { label: 'Punch knife', blade: { prof: 'tri', len: 28, W: 18 }, guard: { type: 'none' }, grip: { len: 26, w: 9, mat: 'wood' }, pommel: { type: 'none' }, hand: 'cross' },
      2: { label: 'Push dagger', blade: { prof: 'tri', len: 36, W: 22, o: { waist: 0.1 } }, guard: { type: 'plate', w: 26 }, grip: { len: 28, w: 10 }, pommel: { type: 'none' }, hand: 'cross' },
      3: { label: 'Katar', blade: { prof: 'tri', len: 48, W: 22, o: { p: 0.8 }, fuller: 0.6 }, guard: { type: 'katar', w: 30 }, grip: { len: 26, w: 10 }, pommel: { type: 'none' }, hand: 'cross' },
    },
  },
  throwing: {
    name: 'Throwing knives', material: 'steel', handle: 'none', hand: 'fan', note: 'Small balanced knives with no grip, held as a fan. The count is the grade.',
    grades: {
      2: { label: 'Two throwing knives', blade: { prof: 'leaf', len: 28, W: 11, o: { swell: 0.35 } }, n: 2, fanA: 26, tail: 'ring' },
      3: { label: 'Three throwing knives', blade: { prof: 'leaf', len: 32, W: 12, o: { swell: 0.35 } }, n: 3, fanA: 22, tail: 'ring' },
      4: { label: 'Fan of knives', blade: { prof: 'leaf', len: 34, W: 12, o: { swell: 0.35 } }, n: 5, fanA: 17, tail: 'fin' },
    },
  },
  kunai: {
    name: 'Kunai', material: 'darksteel', handle: 'cord', note: 'The ninja\'s tool knife: a leaf blade, a cord-bound grip, a ring.',
    grades: {
      2: { label: 'Kunai', blade: { prof: 'leaf', len: 38, W: 16, o: { swell: 0.3 } }, guard: { type: 'none' }, grip: { len: 22, w: 8, cord: 1 }, pommel: { type: 'ring', r: 7 } },
      3: { label: 'Great kunai', blade: { prof: 'leaf', len: 46, W: 19, o: { swell: 0.34 }, fuller: 0.4 }, guard: { type: 'none' }, grip: { len: 24, w: 8.5, cord: 1 }, pommel: { type: 'ring', r: 8 }, tassel: 1, spread: 4 },
    },
  },
  tanto: {
    name: 'Tanto', material: 'steel', handle: 'cord', note: 'The Samurai\'s short blade: straight, a cut chisel point, a small round guard.',
    grades: {
      2: { label: 'Tanto', blade: { prof: 'tanto', len: 50, W: 14 }, guard: { type: 'tsuba', w: 22 }, grip: { len: 24, w: 11, cord: 1 }, pommel: { type: 'cap', r: 5.5 }, spread: 4 },
      3: { label: 'Fine tanto', blade: { prof: 'tanto', len: 58, W: 15, fuller: 0.45 }, guard: { type: 'tsuba', w: 28, big: 1 }, grip: { len: 25, w: 11.5, cord: 1 }, pommel: { type: 'cap', r: 6 }, tassel: 1, spread: 10 },
    },
  },
  hunting: {
    name: 'Hunting knife', material: 'steel', handle: 'leather', note: 'A clip point; the Huntress\'s and Trapper\'s kind.',
    grades: {
      2: { label: 'Hunting knife', blade: { prof: 'clip', len: 48, W: 18 }, guard: { type: 'bar', w: 24 }, grip: { len: 23, w: 12, stack: 1 }, pommel: { type: 'cap', r: 6 } },
      3: { label: 'Big hunting knife', blade: { prof: 'clip', len: 56, W: 21, backTeeth: 5 }, guard: { type: 'bar', w: 30, knobs: 1 }, grip: { len: 24, w: 12.5, stack: 1 }, pommel: { type: 'cap', r: 7 }, spread: 8 },
    },
  },
  seax: {
    name: 'Seax', material: 'iron', handle: 'wood', note: 'The broken-back knife: the back rises, then breaks straight down to the point.',
    grades: {
      2: { label: 'Seax', blade: { prof: 'seax', len: 54, W: 17 }, guard: { type: 'bolster', w: 15 }, grip: { len: 24, w: 11 }, pommel: { type: 'none' }, spread: 8 },
      3: { label: 'Long seax', blade: { prof: 'seax', len: 64, W: 19, fuller: 0.5 }, guard: { type: 'bolster', w: 17 }, grip: { len: 25, w: 12, studs: 1 }, pommel: { type: 'cap', r: 7 }, spread: 14 },
    },
  },
  sickle: {
    name: 'Sickle', material: 'iron', handle: 'wood', note: 'A crescent on a wooden handle; Grandpa Sickle\'s tool. The kama is its fighting cousin.',
    grades: {
      1: { label: 'Hand sickle', blade: { prof: 'crescent', len: 40, W: 9, bend: 'sickle', r: 22 }, guard: { type: 'ferrule', w: 11 }, grip: { len: 26, w: 10, mat: 'wood' }, pommel: { type: 'none' } },
      2: { label: 'Sickle', blade: { prof: 'crescent', len: 56, W: 11, bend: 'sickle', r: 26, serr: 1 }, guard: { type: 'ferrule', w: 12 }, grip: { len: 27, w: 10.5, mat: 'wood' }, pommel: { type: 'knob', r: 5 } },
      3: { label: 'Kama', blade: { prof: 'knife', len: 40, W: 13, o: { belly: 0.6, drop: 0.85 }, bend: 'kama' }, guard: { type: 'ferrule', w: 13 }, grip: { len: 30, w: 11, cord: 1 }, pommel: { type: 'cap', r: 6 }, kama: 1 },
    },
  },
  karambit: {
    name: 'Karambit', material: 'steel', handle: 'black', note: 'A claw: the blade curls forward and in, a finger ring behind the fist.',
    grades: {
      2: { label: 'Karambit', blade: { prof: 'crescent', len: 36, W: 12, bend: 'claw', r: 18 }, guard: { type: 'bolster', w: 13 }, grip: { len: 20, w: 11 }, pommel: { type: 'ring', r: 7.5 } },
      3: { label: 'Tiger claw', blade: { prof: 'crescent', len: 46, W: 14, bend: 'claw', r: 22, backTeeth: 3 }, guard: { type: 'bolster', w: 15 }, grip: { len: 21, w: 11.5 }, pommel: { type: 'ring', r: 8.5 }, spread: 2 },
    },
  },
  bone: {
    name: 'Bone knife', material: 'bone', handle: 'hide', note: 'Cut from bone: a splinter, a shaped knife, a jaw with its teeth.',
    grades: {
      1: { label: 'Bone splinter', blade: { prof: 'sliver', len: 38, W: 13 }, guard: { type: 'binding', w: 14 }, grip: { len: 22, w: 10, mat: 'hide' }, pommel: { type: 'none' } },
      2: { label: 'Bone knife', blade: { prof: 'leaf', len: 44, W: 15, o: { swell: 0.15 } }, guard: { type: 'binding', w: 16 }, grip: { len: 22, w: 12, mat: 'bone' }, pommel: { type: 'knuckle', r: 8 } },
      3: { label: 'Jawbone knife', blade: { prof: 'knife', len: 48, W: 17, o: { belly: 0.6, drop: 0.85 } }, jaw: 1, guard: { type: 'binding', w: 18 }, grip: { len: 22, w: 12, mat: 'bone' }, pommel: { type: 'knuckle', r: 9 }, spread: 4 },
    },
  },
  flint: {
    name: 'Flint knife', material: 'flint', handle: 'wood', note: 'Knapped stone bound to wood. Obsidian is the same knife in a glassier stone.',
    grades: {
      1: { label: 'Flint flake', blade: { prof: 'leaf', len: 30, W: 16, o: { swell: 0.3 } }, guard: { type: 'binding', w: 16 }, grip: { len: 24, w: 10, mat: 'wood', stick: 1 }, pommel: { type: 'none' } },
      2: { label: 'Flint knife', blade: { prof: 'leaf', len: 44, W: 18, o: { swell: 0.25 } }, guard: { type: 'binding', w: 19 }, grip: { len: 24, w: 11, mat: 'wood' }, pommel: { type: 'knob', r: 5 } },
      3: { label: 'Long flint blade', blade: { prof: 'leaf', len: 56, W: 20, o: { swell: 0.2 } }, guard: { type: 'binding', w: 22 }, grip: { len: 25, w: 12, mat: 'darkwood' }, pommel: { type: 'knob', r: 6 }, tassel: 1, spread: 8 },
    },
  },
  ritual: {
    name: 'Ritual dagger', material: 'steel', handle: 'black', note: 'For the cults: a moon guard, a crescent knife, a serpent blade.',
    grades: {
      3: { label: 'Ritual dagger', blade: { prof: 'straight', len: 50, W: 17, o: { from: 0.35 } }, guard: { type: 'moon', w: 34 }, grip: { len: 22, w: 11 }, pommel: { type: 'disc', r: 7.5 } },
      4: { label: 'Sacrificial knife', blade: { prof: 'tumi', len: 30, W: 42 }, guard: { type: 'ferrule', w: 13 }, grip: { len: 30, w: 11 }, pommel: { type: 'knob', r: 7 }, tumi: 1 },
      5: { label: 'Serpent blade', blade: { prof: 'kris', len: 58, W: 17, waves: 4, snake: 1 }, guard: { type: 'horns', w: 44 }, grip: { len: 22, w: 11 }, pommel: { type: 'eye', r: 8 }, spread: 10 },
    },
  },
  hidden: {
    name: 'Wrist blade', material: 'steel', handle: 'none', hand: 'wrist', note: 'The assassin\'s blade: strapped under the wrist, out past the fist.',
    grades: {
      3: { label: 'Wrist blade', blade: { prof: 'spike', len: 42, W: 9 }, bracer: { len: 26, w: 22, straps: 2 } },
      4: { label: 'Assassin\'s blade', blade: { prof: 'straight', len: 50, W: 11, o: { from: 0.6, p: 1.3 } , fuller: 0.6 }, bracer: { len: 30, w: 24, straps: 3, plate: 1 } },
    },
  },
};
export const DAGGER_FAMILIES = D;
const firstGrade = (fam) => Math.min(...Object.keys(D[fam].grades).map(Number));
export function normalDagger(spec = {}) {
  const family = D[spec.family] ? spec.family : 'dagger', fam = D[family];
  const gs = Object.keys(fam.grades).map(Number);
  const grade = gs.includes(+spec.grade) ? +spec.grade : (gs.includes(2) ? 2 : firstGrade(family));
  return {
    family, grade, material: MATERIALS[spec.material] ? spec.material : fam.material,
    condition: CONDITIONS[spec.condition] ? spec.condition : 'new', decor: DECORS[spec.decor] ? spec.decor : 'none',
    touch: TOUCHES[spec.touch] ? spec.touch : 'none', gem: GEMS[spec.gem] ? spec.gem : 'ruby', wrap: WRAPS[spec.wrap] ? spec.wrap : 'red',
  };
}
export function daggerName(spec) {
  const s = normalDagger(spec), g = D[s.family].grades[s.grade];
  const bits = [];
  if (s.condition !== 'new') bits.push(rustWord(s.material, s.condition).toLowerCase());
  if (s.material !== D[s.family].material) bits.push(MATERIALS[s.material].name.toLowerCase());
  if (s.decor !== 'none') bits.push(DECORS[s.decor].name.toLowerCase());
  let n = (bits.length ? bits.join(' ') + ' ' + g.label.toLowerCase() : g.label);
  if (s.touch !== 'none') n += ' of ' + TOUCHES[s.touch].name.toLowerCase();
  return n.charAt(0).toUpperCase() + n.slice(1);
}
// what "rusty" means on each material (verdigris on bronze, tarnish on silver, grime on gold, weathered stone)
function rustWord(mat, cond) {
  if (cond !== 'rusty') return CONDITIONS[cond].name;
  const k = MATERIALS[mat].kind;
  return mat === 'bronze' ? 'Green with age' : mat === 'silver' ? 'Tarnished' : mat === 'gold' ? 'Grimy' : k === 'metal' ? 'Rusty' : k === 'wood' ? 'Rotten' : 'Weathered';
}

// ---------------------------------------------------------------- the blade
// sample the blade: centre line, edges, ridge. Returns arrays of points (L edge, R edge, M ridge), plus t and normals.
function sampleBlade(b, mods, tEnd = 1) {
  const N = 120, out = { L: [], R: [], M: [], C: [], T: [], NL: [] };
  const prof = PROFILES[b.prof](b.W, b.o || {});
  const y0 = G + 2.5;
  const centre = (t) => {
    const y = y0 + b.len * t;
    if (b.bend === 'sickle') { const r = b.r, a = t * b.len / r; return [-(r - r * Math.cos(a)) * 1.0 + 0, y0 + r * Math.sin(a) * 0.98]; }
    if (b.bend === 'claw') { const r = b.r, a = t * b.len / r * 1.05; return [(r - r * Math.cos(a)), y0 + r * Math.sin(a)]; }
    if (b.bend === 'kama') return [-b.len * t, y0 + 3 + 6 * t * t];
    if (b.curve === 'upturn') return [-3.2 * pw(t, 3), y];
    if (b.prof === 'fang') return [-b.bend * (-2 * t + 22 * pw(t, 2.6)) * (b.len / 50), y]; // bends out then in to the hook (as the Twinfang's)
    return [0, y];
  };
  for (let i = 0; i <= N; i++) {
    const t = i / N * tEnd, c = centre(t), a = centre(Math.max(0, t - 0.004)), z = centre(Math.min(1, t + 0.004));
    let dx = z[0] - a[0], dy = z[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const nl = [-dy, dx]; // the left normal (screen left when the blade points down)
    let [e1, e2, r] = prof(t);
    for (const m of mods) [e1, e2, r] = m(t, e1, e2, r);
    if (e2 > e1) e2 = e1; r = clamp(r, e2, e1);
    const P = (o) => [c[0] + nl[0] * o, c[1] + nl[1] * o];
    out.L.push(P(e1)); out.R.push(P(e2)); out.M.push(P(r)); out.C.push(c); out.T.push(t); out.NL.push(nl); out.E = out.E || []; out.E.push([e1, e2, r]);
  }
  return out;
}
// the modifiers that change the edges: knapped scallops, notches, teeth...
const scallop = (n, amp, side = 0) => (t, e1, e2, r) => { const k = (x, ph) => amp * Math.sin(Math.PI * (((x * n + ph) % 1 + 1) % 1)); const fade = t < 0.04 ? 0 : 1; return [e1 - (side >= 0 ? k(t, 0) * fade : 0), e2 + (side <= 0 ? k(t, 0.5) * fade : 0), r]; };
const notch = (tn, wn, depth, side) => (t, e1, e2, r) => { const u = 1 - Math.abs(t - tn) / wn; if (u <= 0) return [e1, e2, r]; const d = depth * Math.pow(u, 0.8); return side > 0 ? [e1 - d, e2, r] : [e1, e2 + d, r]; };
const wobble = (amp, seed, fq = 1) => { const R = dice(seed), ph = [R() * 6, R() * 6, R() * 6]; return (t, e1, e2, r) => { const k = t > 0.05 ? Math.min(1, (1 - t) * 6) : 0; const w = amp * (Math.sin(t * 23 * fq + ph[0]) * 0.5 + Math.sin(t * 41 * fq + ph[1]) * 0.35 + Math.sin(t * 67 * fq + ph[2]) * 0.25) * k; return [e1 + w, e2 + amp * 0.8 * Math.sin(t * 31 * fq + ph[2]) * k, r]; }; };
const teeth = (n, t0, t1, h, side = 1) => (t, e1, e2, r) => { if (t < t0 || t > t1) return [e1, e2, r]; const u = ((t - t0) / (t1 - t0)) * n, fr = u - Math.floor(u); const k = h * (fr < 0.6 ? fr / 0.6 : (1 - fr) / 0.4); return side > 0 ? [e1 + k, e2, r] : [e1, e2 - k, r]; };
const comb = (n, t0, t1, depth) => (t, e1, e2, r) => { if (t < t0 || t > t1) return [e1, e2, r]; const u = ((t - t0) / (t1 - t0)) * n, fr = u - Math.floor(u); return [fr > 0.2 && fr < 0.62 ? Math.max(r + 2.2, e1 - depth) : e1, e2, r]; };
const jawTeeth = (n, t0, t1, h) => (t, e1, e2, r) => { if (t < t0 || t > t1) return [e1, e2, r]; const u = ((t - t0) / (t1 - t0)) * n, fr = u - Math.floor(u); const k = h * Math.sin(Math.PI * fr) * (fr < 0.85 ? 1 : 0.4); return [e1, e2 - k * 0.2, r]; };

// the item: parts in its own frame. o.uid makes the gradient ids unique per item in one file.
export function daggerItem(specIn, o = {}) {
  const s = normalDagger(specIn), fam = D[s.family], g = fam.grades[s.grade], mat = MATERIALS[s.material];
  const uid = o.uid || ('d' + (hashStr(JSON.stringify(s)) % 100000));
  const R = dice(hashStr(uid + JSON.stringify(s)));
  const defs = [], parts = [], sil = [], under = [], over = [];
  const [ta, tb, tc, td] = mat.t;
  const fit = FITTINGS[s.material === 'steel' ? 'brass' : mat.guard === 'none' ? 'wood' : mat.guard] || FITTINGS.brass;
  // gradients, named so parts.js can tell the weapon from the hand (blade, metal, grip)
  defs.push(`<linearGradient id="${uid}blade1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${ta}"/><stop offset="1" stop-color="${tb}"/></linearGradient>`);
  defs.push(`<linearGradient id="${uid}blade2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc}"/><stop offset="1" stop-color="${td}"/></linearGradient>`);
  defs.push(`<linearGradient id="${uid}metal" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${light(fit[0], 1.08)}"/><stop offset="1" stop-color="${fit[0]}"/></linearGradient>`);
  const handleCol = HANDLES[(g.grip && g.grip.mat) || fam.handle] || HANDLES.leather;
  defs.push(`<linearGradient id="${uid}grip" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${light(handleCol, 1.12)}"/><stop offset="0.55" stop-color="${handleCol}"/><stop offset="1" stop-color="${shade(handleCol, 0.78)}"/></linearGradient>`);
  const shadeRight = (d, op = 0.55) => `<path d="${d}" fill="${fit[1]}" opacity="${op}" clip-path="url(#${uid}rh)"/>`;
  defs.push(`<clipPath id="${uid}rh"><rect x="0" y="-80" width="80" height="200"/></clipPath>`);
  const add = (d, fill, extra = '') => { parts.push(`<path d="${d}" fill="${fill}"${extra}/>`); sil.push(d); };

  // ---- the blade (or blades), its edges changed by the material, the grade's extras and the condition
  const b = { ...g.blade };
  const mods = [];
  if (mat.kind === 'stone' || mat.kind === 'glass') mods.push(scallop(Math.round(b.len / 7.5), mat.kind === 'glass' ? 1.5 : 2.1));
  if (mat.kind === 'bone' || b.rough) mods.push(wobble(b.rough ? 1.3 : 0.55, hashStr(uid), b.rough ? 0.35 : 1));
  if (b.waves) mods.push((t, e1, e2, r) => { const a = (b.snake ? 3.6 : 2.6) * Math.sin(Math.PI * b.waves * clamp((t - 0.12) / 0.78, 0, 1)) * (1 - 0.3 * t) * (1 - smooth((t - 0.72) / 0.22)); return [e1 - a, e2 - a, r - a]; });
  if (b.backTeeth) mods.push(teeth(b.backTeeth, 0.2, 0.62, 3.2, b.prof === 'fang' ? -1 : 1));
  if (s.decor === 'serrated' && !b.backTeeth) mods.push(teeth(5, 0.12, 0.6, 2.8, 1));
  if (b.comb) mods.push(comb(b.comb, 0.1, 0.7, b.W * 0.36));
  if (g.jaw) mods.push(jawTeeth(6, 0.12, 0.8, 4.5));
  if (b.worn) mods.push((t, e1, e2, r) => [e1, e2 + 2.6 * Math.sin(Math.PI * clamp((t - 0.08) / 0.62, 0, 1)), r]);
  if (b.notchRoot) mods.push(notch(0.06, 0.05, 3, 1), notch(0.06, 0.05, 3, -1));
  if (s.condition === 'chipped') { const k = (b.W / 2) * 0.5; mods.push(notch(0.34, 0.06, k, -1), notch(0.6, 0.05, k * 0.85, -1), notch(0.47, 0.06, k * 0.8, 1)); }
  if (s.condition === 'rusty' && mat.kind === 'metal') mods.push(wobble(0.6, hashStr(uid) + 7));
  if (s.condition === 'cracked') mods.push(notch(0.55, 0.09, (b.W / 2) * 0.55, 1));
  const tEnd = s.condition === 'broken' ? 0.56 : 1;

  const blades = [];
  if (g.n) { // a fan of throwing knives
    for (let i = 0; i < g.n; i++) { const a = (i - (g.n - 1) / 2) * g.fanA; blades.push({ T: `rotate(${f(a)} 0 ${G - 40})`, b: { ...b }, off: -12 }); }
  } else blades.push({ T: '', b, off: 0 });
  const bladeFaces = []; let geo = null;
  for (const bl of blades) {
    const sm = g.tumi ? null : sampleBlade(bl.b, mods, tEnd);
    if (sm && bl.off) for (const k of ['L', 'R', 'M', 'C']) sm[k] = sm[k].map(([x, y]) => [x, y + bl.off]);
    if (sm) { geo = geo || sm; bl.sm = sm; }
    const { L, R: Rr, M } = sm || { L: [], R: [], M: [] };
    let jagL = [], jagR = [];
    if (tEnd < 1) { // a snapped end: a zigzag across
      const n = L.length - 1, a = L[n], m = M[n], z = Rr[n], nl = sm.NL[n], fw = [nl[1], -nl[0]];
      const zz = (p, q, k) => [[lerp(p[0], q[0], 0.33) + fw[0] * 3.5 * k, lerp(p[1], q[1], 0.33) + fw[1] * 3.5 * k], [lerp(p[0], q[0], 0.7) - fw[0] * 2.5 * k, lerp(p[1], q[1], 0.7) - fw[1] * 2.5 * k]];
      jagL = zz(a, m, 1); jagR = zz(m, z, -1);
    }
    let outline, f1, f2;
    if (g.tumi) { // the crescent knife: a half moon across the end of the handle
      const W = b.W, top = G + 2, y1 = G + 9, H = b.len * 0.6;
      const half = [[0, top], [3.6, top + 1], [4, y1 - 1], [W * 0.28, y1 + 1.5], [W * 0.46, y1 - 2.5], [W * 0.52, y1 + 3], [W * 0.45, y1 + H * 0.6], [W * 0.25, y1 + H * 0.92], [0, y1 + H]];
      outline = blob(symm(half).slice(0, -1), 0.8);
      f1 = poly([[-W, top - 2], [0, top - 2], [0, y1 + H + 4], [-W, y1 + H + 4]]);
      const arc = half.slice(5).map(([x, y]) => [x, y]);
      geo = { L: mirrorX(arc).reverse().concat(mirrorX(arc).slice(-1)), R: arc.slice().reverse(), M: arc.map(() => [0, y1 + H * 0.5]), C: arc.map((_, i) => [0, lerp(y1, y1 + H, i / (arc.length - 1))]), T: arc.map((_, i) => 0.4 + 0.6 * i / (arc.length - 1)), NL: arc.map(() => [-1, 0]), tumi: true };
      geo.L = mirrorX(arc).slice().reverse().reverse(); geo.R = arc;
      const cy = y1 + H - 27;
      bl.sm = geo;
      defs.push(`<clipPath id="${uid}tm"><path d="${outline}"/></clipPath>`);
      parts.push(`<g transform="${bl.T}"><path d="${outline}" fill="url(#${uid}blade2)"/><path d="${f1}" fill="url(#${uid}blade1)" clip-path="url(#${uid}tm)"/><path d="${ribbon(qcurve([-W * 0.47, cy + 5], [0, cy + 32], [W * 0.47, cy + 5], 11), () => 1.6)}" fill="${ta}" opacity="0.7" clip-path="url(#${uid}tm)"/></g>`);
      sil.push(outline); bladeFaces.push(outline);
      continue;
    }
    outline = line([...L, ...jagL, ...jagR, ...Rr.slice().reverse()]) + ' Z';
    f1 = line([...L, ...jagL, ...M.slice().reverse()]) + ' Z';
    f2 = line([...M, ...jagR, ...Rr.slice().reverse()]) + ' Z';
    bl.outline = outline; bl.f1 = f1; bl.f2 = f2;
    parts.push(`<g transform="${bl.T}"><path d="${f1}" fill="url(#${uid}blade1)"/><path d="${f2}" fill="url(#${uid}blade2)"/>${bladeDetail(uid, s, g, bl, mat, R)}</g>`);
    sil.push(bl.T ? `__T${bl.T}__${outline}` : outline); bladeFaces.push(bl.T ? `__T${bl.T}__${outline}` : outline);
    if (g.n && g.tail) { // the throwing knife's own tail: a ring or a fin, behind the fist
      const ty = G - 24;
      const tail = g.tail === 'ring' ? circ(0, ty, 5.4) + ' ' + circCCW(0, ty, 2.8) : poly([[0, ty - 7], [4.5, ty + 1], [2.6, G - 2], [-2.6, G - 2], [-4.5, ty + 1]]);
      const stem = rr(0, (ty + G + 3) / 2, 5, G + 3 - ty, 2.2);
      parts.push(`<g transform="${bl.T}"><path d="${stem}" fill="url(#${uid}blade2)"/><path d="${tail}" fill="url(#${uid}blade1)" fill-rule="evenodd"/></g>`);
      sil.push(`__T${bl.T}__${stem}`, `__T${bl.T}__${tail}`);
    }
  }
  // ---- guard, grip, pommel (drawn under the blade's root? no: guard over the blade root, grip behind both)
  const gr = g.grip || null, pm = g.pommel || { type: 'none' }, gd = g.guard || { type: 'none' };
  const gp = [];
  const fitAdd = (d, shadeIt = true, extra = '') => { gp.push(`<path d="${d}" fill="url(#${uid}metal)"${extra}/>` + (shadeIt ? shadeRight(d) : '')); sil.push(d); };
  if (gr) {
    const top = -gr.len + (g.hand === 'cross' ? 0 : 0), y1 = G - 1;
    let gripD;
    if (g.hand === 'cross') { gripD = rr(0, -2, gr.len + 4, gr.w + 1, gr.w / 2); // across the fist, a tang out to the blade
      const tang = poly([[-5, 0], [5, 0], [6.5, G + 4], [-6.5, G + 4]]); parts.unshift(`<path d="${tang}" fill="url(#${uid}blade2)"/>`); sil.push(tang); }
    else if (gr.bent) gripD = ribbon(qcurve([0, y1], [0, -gr.len * 0.45], [-7, -gr.len + 1], 9), (t) => gr.w / 2 * (1 + 0.25 * Math.sin(Math.PI * t)));
    else if (gr.swell) gripD = ribbon([[0, y1], [0, (y1 + top) / 2], [0, top]], (t) => gr.w / 2 * (1 + 0.22 * Math.sin(Math.PI * t)));
    else if (gr.stick) gripD = ribbon(qcurve([0, y1], [1.5, (y1 + top) / 2], [-1, top - 6], 7), () => gr.w / 2);
    else gripD = rr(0, (y1 + top) / 2, gr.w, y1 - top, Math.min(5, gr.w / 2));
    let decoG = '';
    if (gr.rivets) for (let i = 0; i < gr.rivets; i++) { const y = lerp(top + 5, y1 - 5, gr.rivets === 1 ? 0.5 : i / (gr.rivets - 1)); decoG += `<circle cx="0" cy="${f(y)}" r="1.9" fill="#E6E9EE"/><circle cx="0.6" cy="${f(y + 0.5)}" r="1.1" fill="#9AA0AA"/>`; }
    if (gr.cord || s.decor === 'wrapped') { const col = s.decor === 'wrapped' ? WRAPS[s.wrap] : HANDLES.cord, n = Math.round((y1 - top) / 5); for (let i = 0; i < n; i++) { const y = top + 2.5 + i * 5; decoG += `<path d="M ${f(-gr.w)} ${f(y - 2)} L ${f(gr.w)} ${f(y + 2)}" stroke="${s.decor === 'wrapped' ? light(col, 1.15) : '#6A6488'}" stroke-width="2.2" opacity="0.9"/>`; } if (s.decor === 'wrapped') decoG = `<rect x="-20" y="${f(top - 2)}" width="40" height="${f(y1 - top + 4)}" fill="${col}"/>` + decoG; }
    if (gr.stack) for (let i = 1; i < 6; i++) { const y = lerp(top, y1, i / 6); decoG += `<rect x="-10" y="${f(y - 0.8)}" width="20" height="1.6" fill="${shade(handleCol, 0.6)}" opacity="0.7"/>`; }
    if (gr.studs) for (const y of [top + 5, (top + y1) / 2, y1 - 5]) decoG += `<circle cx="0" cy="${f(y)}" r="1.8" fill="${fit[0]}"/>`;
    if (gr.flat) decoG += `<rect x="-0.8" y="${f(top + 2)}" width="1.6" height="${f(y1 - top - 4)}" fill="${shade(handleCol, 0.7)}" opacity="0.5"/>`;
    defs.push(`<clipPath id="${uid}gc"><path d="${gripD}"/></clipPath>`);
    parts.unshift(`<path d="${gripD}" fill="url(#${uid}grip)"/>` + (decoG ? `<g clip-path="url(#${uid}gc)">${decoG}</g>` : ''));
    sil.push(gripD);
  }
  // pommel (behind the fist: the part of the hilt that shows past it)
  const pY = gr ? -gr.len - (g.grip.bent ? 0 : 0) : 0, pX = gr && gr.bent ? -7 : 0;
  const pr = pm.r || 6;
  const gemC = GEMS[s.gem];
  const gemAt = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${gemC}"/><path d="M ${f(x - r * 0.55)} ${f(y - r * 0.1)} L ${f(x - r * 0.1)} ${f(y - r * 0.6)} L ${f(x + r * 0.2)} ${f(y - r * 0.25)} Z" fill="#FFFFFF" opacity="0.75"/><circle cx="${f(x + r * 0.25)}" cy="${f(y + r * 0.3)}" r="${f(r * 0.45)}" fill="${shade(gemC, 0.7)}" opacity="0.6"/>`;
  if (gr && g.hand !== 'cross') {
    const y = pY - 1;
    const pt = s.decor === 'gemmed' && ['none', 'cap', 'knob'].includes(pm.type) ? 'knob' : pm.type;
    const r = s.decor === 'gemmed' ? Math.max(pr, 6.5) : pr;
    const gemY = pt === 'pear' ? y - r * 1.1 : y - r * 0.55;
    if (pt === 'knob') { fitAdd(circ(pX, y - r * 0.55, r)); }
    else if (pt === 'cap') fitAdd(rr(pX, y - r * 0.25, gr.w + 3, r * 1.1, r * 0.5));
    else if (pt === 'disc') fitAdd(rr(pX, y - r * 0.4, r * 2.4, r * 1.15, r * 0.55));
    else if (pt === 'ring') { const d = circ(pX, y - r + 1, r) + ' ' + circCCW(pX, y - r + 1, r * 0.52); fitAdd(d, true, ' fill-rule="evenodd"'); }
    else if (pt === 'spike') fitAdd(poly([[pX - 5, y + 2], [pX + 5, y + 2], [pX + 1.5, y - r * 1.6], [pX - 1.5, y - r * 1.6]]));
    else if (pt === 'crescent') fitAdd(blob([[pX - r * 1.5, y - r * 1.1], [pX - r * 0.7, y - r * 0.2], [pX, y + 1], [pX + r * 0.7, y - r * 0.2], [pX + r * 1.5, y - r * 1.1], [pX + r * 0.9, y + 1.8], [pX, y + 3.5], [pX - r * 0.9, y + 1.8]], 0.8));
    else if (pt === 'pear') fitAdd(blob([[pX, y + 2], [pX + r * 0.55, y - r * 0.3], [pX + r * 0.85, y - r * 1.2], [pX, y - r * 2.1], [pX - r * 0.85, y - r * 1.2], [pX - r * 0.55, y - r * 0.3]], 0.9));
    else if (pt === 'thistle') { fitAdd(blob([[pX - r, y - 1], [pX - r * 0.8, y - r * 1.2], [pX - r * 0.3, y - r * 1.7], [pX + r * 0.3, y - r * 1.7], [pX + r * 0.8, y - r * 1.2], [pX + r, y - 1], [pX, y + 1.5]], 0.85)); gp.push(`<circle cx="${f(pX)}" cy="${f(y - r * 0.9)}" r="${f(r * 0.38)}" fill="${shade(fit[0], 0.7)}" opacity="0.6"/>`); }
    else if (pt === 'knuckle') { const d = blob([[pX - r * 0.95, y - r * 0.2], [pX - r * 1.05, y - r * 0.9], [pX - r * 0.4, y - r * 1.35], [pX, y - r * 0.95], [pX + r * 0.4, y - r * 1.35], [pX + r * 1.05, y - r * 0.9], [pX + r * 0.95, y - r * 0.2], [pX, y + 1.5]], 0.9); gp.push(`<path d="${d}" fill="url(#${uid}blade1)"/>`); sil.push(d); }
    else if (pt === 'eye') { const d = ell(pX, y - r * 0.5, r * 1.25, r * 0.95); fitAdd(d); gp.push(`<ellipse cx="${f(pX)}" cy="${f(y - r * 0.5)}" rx="${f(r * 0.75)}" ry="${f(r * 0.5)}" fill="#F2E6C8"/><ellipse cx="${f(pX)}" cy="${f(y - r * 0.5)}" rx="${f(r * 0.22)}" ry="${f(r * 0.48)}" fill="${gemC}"/>`); }
    if (s.decor === 'gemmed' && (pt === 'knob' || pt === 'pear')) gp.push(gemAt(pX, gemY, r * 0.58));
  }
  // the guard (over the blade root; its contact shadow falls on the blade)
  const gw = gd.w || 0, th = gd.thin ? 6.5 : 9.5;
  let guardD = null;
  if (gd.type === 'bar') guardD = rr(0, G, gw, th, th / 2 - 0.3);
  else if (gd.type === 'bolster') guardD = rr(0, G, gw, 8, 3.2);
  else if (gd.type === 'ferrule') guardD = rr(0, G - 1, gw, 9, 2.5);
  else if (gd.type === 'binding') guardD = rr(0, G + 1, gw, 11, 4);
  else if (gd.type === 'finger') guardD = blob([[-gw / 2 + 4, G - 3.5], [gw / 2 - 5, G - 3.5], [gw / 2, G + 1], [gw / 2 - 1, G + 7], [gw / 2 - 5, G + 4], [-gw / 2 + 3, G + 4]], 0.7);
  else if (gd.type === 'curl') { const h = gw / 2; guardD = ribbon([[-h + 1, G + 9], [-h - 1, G + 2], [-h + 6, G - 1.5], [0, G], [h - 6, G - 1.5], [h + 1, G + 2], [h - 1, G + 9]], (t) => (gd.thin ? 2.6 : 3.6) * (1 + 0.45 * Math.pow(Math.abs(t - 0.5) * 2, 6))); }
  else if (gd.type === 'swept') { const h = gw / 2; guardD = ribbon([[-h, G - 9], [-h + 7, G - 1], [0, G + 1.5], [h - 7, G - 1], [h, G - 9]], (t) => 4.4 * (1 - 0.35 * Math.abs(t - 0.5) * 2)) + ' ' + poly([[-5.5, G], [5.5, G], [2, G + 12], [-2, G + 12]]); }
  else if (gd.type === 'winged') { const h = gw / 2; guardD = blob(symm([[0, G - 4.5], [h * 0.42, G - 5], [h * 0.8, G - 11], [h, G - 15], [h * 0.98, G - 7], [h * 0.75, G + 2], [h * 0.4, G + 4.5], [h * 0.14, G + 9], [0, G + 13]]).slice(0, -1), 0.75); }
  else if (gd.type === 'royal') { const h = gw / 2; guardD = ribbon([[-h + 3, G + 8], [-h, G + 3], [-h + 5, G - 1.5], [0, G - 1], [h - 5, G - 1.5], [h, G + 3], [h - 3, G + 8]], (t) => 3.8 * (1 + 0.5 * Math.pow(Math.abs(t - 0.5) * 2, 5))) + ' ' + poly([[-7, G - 1], [7, G - 1], [0, G + 15]]) + ' ' + circ(-h + 3, G + 8, 3.4) + ' ' + circ(h - 3, G + 8, 3.4); }
  else if (gd.type === 'cross4') { const h = gw / 2; guardD = ribbon([[-h, G + 4], [-h * 0.5, G - 1], [0, G], [h * 0.5, G - 1], [h, G + 4]], () => 2.6) + ' ' + circ(0, G, 5.5); }
  else if (gd.type === 'ganja') { const h = gw / 2; guardD = blob([[-h * 0.6, G - 3.5], [h * 0.5, G - 4.5], [h * (gd.big ? 1.12 : 1), G - 1.5], [h * 0.9, G + 4.5], [h * 0.3, G + 5.5], [-h * 0.55, G + 5], [-h * 0.95, G + 2.5], [-h * 0.9, G - 1.5]], 0.85); }
  else if (gd.type === 'plate') guardD = rr(0, G + 0.5, gw, 7, 3);
  else if (gd.type === 'katar') { guardD = rr(0, G + 0.5, gw, 7, 3); for (const sx of [-1, 1]) { const d = rr(sx * (gw / 2 - 3), G - 13, 5.5, 34, 2.7); fitAdd(d); } }
  else if (gd.type === 'tsuba') guardD = ell(0, G, gw / 2, gd.big ? 6.5 : 5.5);
  else if (gd.type === 'shell') { const h = gw / 2; guardD = ribbon([[-h, G - 3], [0, G - 1], [h, G - 3]], () => 2.6) + ' ' + blob(symm([[0, G - 6], [10, G - 6], [17, G - 2], [18, G + 6], [12, G + 12], [5, G + 15], [0, G + 15.5]]).slice(0, -1), 0.8) + ' ' + circ(-h, G - 3, 3.4) + ' ' + circ(h, G - 3, 3.4); }
  else if (gd.type === 'moon') { const h = gw / 2; guardD = blob(symm([[0, G - 3], [h * 0.45, G - 3.5], [h * 0.85, G + 0], [h, G + 9], [h * 0.75, G + 3.5], [h * 0.4, G + 3.5], [0, G + 5]]).slice(0, -1), 0.7); }
  else if (gd.type === 'horns') { const h = gw / 2; guardD = blob(symm([[0, G - 4], [h * 0.35, G - 4], [h * 0.75, G - 9], [h, G - 17], [h * 0.92, G - 6], [h * 0.6, G + 2], [h * 0.28, G + 5], [0, G + 8]]).slice(0, -1), 0.75); }
  if (gd.knobs && guardD) guardD += ' ' + circ(-gw / 2, G, th * 0.55) + ' ' + circ(gw / 2, G, th * 0.55);
  if (gd.ring) { const rd = circ(gw * 0.12, G + 9, 8.5) + ' ' + circCCW(gw * 0.12, G + 9, 5.6); gp.push(`<path d="${rd}" fill="url(#${uid}metal)" fill-rule="evenodd"/>` + shadeRight(rd)); sil.push(rd); }
  if (g.bow) { // a knuckle bow: from the guard round the outside of the fist to the pommel
    const bd = ribbon([[gw / 2 - 6, G - 1], [17, G - 8], [15, -14], [6, -21]], () => 2.4);
    gp.push(`<path d="${bd}" fill="url(#${uid}metal)"/>` + shadeRight(bd)); sil.push(bd);
  }
  if (guardD) {
    const isBind = gd.type === 'binding';
    if (isBind) { // a sinew/hide binding: wraps instead of a metal guard
      const col = s.decor === 'wrapped' ? WRAPS[s.wrap] : mat.kind === 'bone' ? '#8A6A48' : '#A3825A';
      gp.push(`<path d="${guardD}" fill="${col}"/><g clip-path="url(#${uid}bc)">${[-1, 0, 1, 2].map((i) => `<path d="M ${f(-gw)} ${f(G - 6 + i * 3.6)} L ${f(gw)} ${f(G - 2 + i * 3.6)}" stroke="${shade(col, 0.65)}" stroke-width="1.5" opacity="0.8"/>`).join('')}</g>`);
      defs.push(`<clipPath id="${uid}bc"><path d="${guardD}"/></clipPath>`);
      sil.push(guardD);
    } else fitAdd(guardD, true, ' fill-rule="nonzero"');
    // the guard's shadow on the blade
    defs.push(`<clipPath id="${uid}bl">${bladeFaces.map((d) => { const m = d.match(/^__T(.*?)__(.*)$/); return m ? `<path d="${m[2]}" transform="${m[1]}"/>` : `<path d="${d}"/>`; }).join('')}</clipPath>`);
    gp.unshift(`<g clip-path="url(#${uid}bl)"><path d="${guardD}" transform="translate(0 3)" fill="${INK}" opacity="0.28"/></g>`);
    if (s.decor === 'engraved' && !isBind) gp.push(`<g opacity="0.55">${[-1, 1].map((sx) => `<circle cx="${f(sx * gw * 0.28)}" cy="${f(G)}" r="1.3" fill="${shade(fit[0], 0.6)}"/><circle cx="${f(sx * gw * 0.16)}" cy="${f(G)}" r="1.1" fill="${shade(fit[0], 0.6)}"/>`).join('')}</g>`);
    if (s.decor === 'gemmed' && !isBind && !['bolster', 'ferrule', 'plate'].includes(gd.type)) gp.push(gemAt(0, G, 3.6));
    if (s.decor === 'inlaid' && !isBind) gp.push(`<path d="${guardD}" fill="none" stroke="#F6D35C" stroke-width="1.2" opacity="0.9" transform="translate(${0} ${0}) scale(0.86 0.7) translate(0 ${f(G * 0.43)})"/>`);
  }
  // decor: wrapped also hangs two ribbon tails off the pommel (they show behind the fist)
  const tails = [];
  if ((s.decor === 'wrapped' || g.tassel) && gr && g.hand !== 'cross') {
    const col = s.decor === 'wrapped' ? WRAPS[s.wrap] : (g.tassel ? WRAPS.red : WRAPS.red), y = pY - (pm.r || 4) * 1.2;
    const t1 = ribbon([[pX, y + 2], [pX + 3, y - 7], [pX + 9, y - 14], [pX + 12, y - 21]], (t) => 2.6 * (1 - 0.35 * t));
    const t2 = ribbon([[pX, y + 2], [pX - 1, y - 8], [pX + 2, y - 16], [pX + 1, y - 23]], (t) => 2.4 * (1 - 0.35 * t));
    tails.push(`<path d="${t1}" fill="${shade(col, 0.82)}"/><path d="${t2}" fill="${col}"/>`); sil.push(t1, t2);
  }
  // the assassin's bracer: a cuff on the forearm behind the fist, the blade out from under it
  if (g.blade && D[s.family].hand === 'wrist') {
    const br = g.bracer, y0 = -6, cuff = rr(0, y0 - br.len / 2, br.w, br.len, 7);
    defs.push(`<linearGradient id="${uid}bracer" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A6248"/><stop offset="0.6" stop-color="#6A4632"/><stop offset="1" stop-color="#4A3022"/></linearGradient>`);
    defs.push(`<clipPath id="${uid}cc"><path d="${cuff}"/></clipPath>`);
    let deco = '';
    for (let i = 0; i < br.straps; i++) { const y = y0 - br.len + 6 + i * (br.len - 10) / Math.max(1, br.straps - 1); deco += `<rect x="-20" y="${f(y - 2.2)}" width="40" height="4.4" fill="#3E2A22"/><rect x="${f(br.w / 2 - 7)}" y="${f(y - 3)}" width="5" height="6" rx="1.2" fill="${fit[0]}"/>`; }
    if (br.plate) deco += `<path d="${rr(-1, y0 - br.len / 2, br.w * 0.5, br.len - 6, 4)}" fill="url(#${uid}blade2)"/><path d="${rr(-1.6, y0 - br.len / 2, br.w * 0.4, br.len - 9, 3.4)}" fill="url(#${uid}blade1)"/>`;
    // the rail: a steel slot the blade runs in, under the fist
    const rail = rr(0, (y0 + G + 2) / 2, 7, G + 2 - y0 + 4, 2.5);
    parts.unshift(`<path d="${cuff}" fill="url(#${uid}bracer)"/><g clip-path="url(#${uid}cc)">${deco}</g><path d="${rail}" fill="url(#${uid}blade2)"/>`);
    sil.push(cuff, rail);
  }
  // ---- the touch (a school's effect on the weapon): under the blade (halos, crusts) and over it (drips, flames)
  const fx = touchFx(s, geo, blades, uid, R, b);
  return {
    spec: s, name: daggerName(s), uid,
    defs: defs.join(''),
    // tails behind everything, then the grip, blade(s), guard/pommel parts
    body: tails.join('') + parts.join('') + gp.join(''),
    under: fx.under, over: fx.over,
    sil, hand: g.hand || D[s.family].hand || 'grip', spread: g.spread || 0, reach: geo ? Math.max(...geo.C.map((c) => c[1])) : 40,
  };
}

// details drawn on a blade face: fullers, engraving, inlay, material marks (knapping scars, grain, facets), rust
function bladeDetail(uid, s, g, bl, mat, R) {
  const { L, R: Rr, M, C, T } = bl.sm, b = bl.b, [ta, tb, tc, td] = mat.t;
  const id = `${uid}c${Math.round(R() * 1e6)}`;
  let o = `<clipPath id="${id}"><path d="${bl.outline}"/></clipPath>`;
  let inner = '';
  const at = (t) => { const i = Math.round(clamp(t, 0, 1) * (M.length - 1)); return i; };
  const along = (pts, t0, t1) => pts.slice(at(t0), at(t1) + 1);
  // fuller: a groove down the ridge (dark with a light lip on its left)
  const fl = b.fuller || (s.decor === 'engraved' ? 0.45 : 0);
  if (fl && T[T.length - 1] > 0.2) {
    const sp = along(M, 0.03, Math.min(fl, T[T.length - 1] - 0.05));
    if (sp.length > 2) { inner += `<path d="${ribbon(sp, (t) => 1.9 * (1 - 0.5 * t * t))}" fill="${shade(tc, 0.78)}" opacity="0.85"/><path d="${ribbon(sp.map(([x, y]) => [x - 1.6, y]), () => 0.7)}" fill="${ta}" opacity="0.8"/>`; }
  }
  if (s.decor === 'engraved') { // etched marks: a row of small curls along the light face
    const n = 4; for (let i = 0; i < n; i++) { const t = 0.12 + i * 0.12; if (t > T[T.length - 1] - 0.08) break; const j = at(t), p = [lerp(L[j][0], M[j][0], 0.5), lerp(L[j][1], M[j][1], 0.5)]; inner += `<path d="M ${f(p[0] - 1.8)} ${f(p[1] - 2)} q 3.6 1 0.4 3.4 q -2.6 1.6 0.6 3" fill="none" stroke="${shade(tb, 0.62)}" stroke-width="1.1" opacity="0.85"/>`; }
  }
  if (s.decor === 'inlaid') { const sp = along(L.map((p, i) => [lerp(p[0], M[i][0], 0.45), lerp(p[1], M[i][1], 0.45)]), 0.05, Math.min(0.7, T[T.length - 1] - 0.05)); inner += `<path d="${line(sp.map(([x, y], i) => [x + 1.1 * Math.sin(i / 3), y]))}" fill="none" stroke="#F6D35C" stroke-width="1.5" stroke-linecap="round"/>`; }
  if (mat.kind === 'stone' || mat.kind === 'glass') { // knapping scars: shallow arcs from each scallop in toward the ridge
    const n = Math.round(b.len / 7.5);
    for (let i = 1; i < n; i++) { const t = i / n; if (t > T[T.length - 1] - 0.04) break; const j = at(t), q = at(t + 0.5 / n); for (const [E, k] of [[L, 0.55], [Rr, 0.55]]) { const p = E[j], m = M[j], p2 = E[Math.min(q, E.length - 1)]; inner += `<path d="M ${f(p[0])} ${f(p[1])} Q ${f(lerp(p[0], m[0], k))} ${f(lerp(p[1], m[1], k) + 2)} ${f(p2[0])} ${f(p2[1])}" fill="none" stroke="${mat.kind === 'glass' ? ta : shade(tc, 0.8)}" stroke-width="1.1" opacity="${mat.kind === 'glass' ? 0.55 : 0.5}"/>`; } }
    if (mat.kind === 'glass') { const sp = along(L.map((p, i) => [lerp(p[0], M[i][0], 0.55), lerp(p[1], M[i][1], 0.55)]), 0.08, Math.min(0.6, T[T.length - 1] - 0.05)); inner += `<path d="${ribbon(sp, (t) => 1.3 * (1 - t))}" fill="#FFFFFF" opacity="0.55"/>`; }
  }
  if (mat.kind === 'crystal') { // facets: a lighter and a darker plane
    const j1 = at(0.3), j2 = at(0.62);
    inner += `<path d="${poly([L[j1], M[j2], L[j2]])}" fill="#FFFFFF" opacity="0.45"/><path d="${poly([M[j1], Rr[j1], Rr[j2]])}" fill="${td}" opacity="0.35"/><path d="M ${f(M[at(0.08)][0])} ${f(M[at(0.08)][1])} L ${f(L[j1][0])} ${f(L[j1][1])}" stroke="#FFFFFF" stroke-width="0.9" opacity="0.7"/>`;
  }
  if (mat.kind === 'wood') { for (const k of [0.3, 0.7]) { const sp = along(L.map((p, i) => [lerp(p[0], Rr[i][0], k), lerp(p[1], Rr[i][1], k)]), 0.04, Math.min(0.8, T[T.length - 1] - 0.04)); inner += `<path d="${line(sp.map(([x, y], i) => [x + 0.8 * Math.sin(i / 5 + k * 9), y]))}" fill="none" stroke="${td}" stroke-width="0.9" opacity="0.45"/>`; } }
  if (mat.kind === 'bone') { for (let i = 0; i < 6; i++) { const t = 0.12 + R() * 0.6; if (t > T[T.length - 1] - 0.05) continue; const j = at(t), p = [lerp(L[j][0], Rr[j][0], 0.2 + R() * 0.6), lerp(L[j][1], Rr[j][1], 0.5)]; inner += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(0.7 + R() * 0.6)}" fill="${td}" opacity="0.6"/>`; } }
  if (bl.b.jaw !== undefined || g.jaw) { // the jaw's teeth along the edge, as bumps of a whiter bone
    for (let i = 0; i < 6; i++) { const t = 0.12 + (i + 0.5) * (0.68 / 6), j = at(t); if (t > T[T.length - 1] - 0.03) break; const p = Rr[j], m = M[j]; inner += `<path d="${circ(lerp(p[0], m[0], 0.15), lerp(p[1], m[1], 0.15), 2.6)}" fill="#FFFDF4"/><path d="${circ(lerp(p[0], m[0], 0.15) + 0.8, lerp(p[1], m[1], 0.15) + 0.8, 1.4)}" fill="${tc}" opacity="0.6"/>`; }
  }
  if (b.hole) { const j = at(0.78), p = [lerp(L[j][0], Rr[j][0], 0.25), L[j][1]]; inner += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="3.4" fill="${INK}" opacity="0.75"/><circle cx="${f(p[0] + 0.7)}" cy="${f(p[1] + 0.9)}" r="2.6" fill="${td}" opacity="0.6"/>`; }
  if (b.hump) { /* the spine thickens: a darker band along the back */ const sp = along(L.map((p, i) => [lerp(p[0], M[i][0], 0.08), p[1]]), 0.02, 0.85); inner += `<path d="${ribbon(sp, () => 1.6)}" fill="${tc}" opacity="0.7"/>`; }
  if (b.worn) { inner += `<path d="${ribbon(along(Rr.map((p, i) => [lerp(p[0], M[i][0], 0.4), p[1]]), 0.1, 0.7), () => 1)}" fill="${ta}" opacity="0.6"/>`; }
  if (b.serr) { const n = 14; for (let i = 0; i < n; i++) { const t = 0.1 + i * 0.055, j = at(t); if (t > T[T.length - 1] - 0.08) break; const p = Rr[j], m = M[j]; inner += `<path d="M ${f(p[0])} ${f(p[1])} L ${f(lerp(p[0], m[0], 0.6))} ${f(lerp(p[1], m[1], 0.6))}" stroke="${td}" stroke-width="0.8" opacity="0.7"/>`; } }
  // conditions
  if (s.condition === 'rusty') {
    const kind = mat.kind, col = s.material === 'bronze' ? '#5FA58C' : s.material === 'silver' ? '#5E5A50' : s.material === 'gold' ? '#7A6A40' : kind === 'metal' ? '#A8552A' : kind === 'wood' ? '#5A4A3A' : '#6E6656';
    const col2 = s.material === 'bronze' ? '#3E8C72' : kind === 'metal' ? '#7A3A1E' : shade(col, 0.7);
    for (let i = 0; i < 7; i++) { const t = 0.08 + R() * 0.75; if (t > T[T.length - 1] - 0.04) continue; const j = at(t), k = R(), p = [lerp(L[j][0], Rr[j][0], k), lerp(L[j][1], Rr[j][1], k)], r = 2.2 + R() * 3.4; inner += `<path d="${blob([[p[0] - r, p[1]], [p[0] - r * 0.3, p[1] - r * 0.8], [p[0] + r * 0.7, p[1] - r * 0.6], [p[0] + r, p[1] + r * 0.2], [p[0] + r * 0.1, p[1] + r * 0.9], [p[0] - r * 0.7, p[1] + r * 0.6]], 0.9)}" fill="${i % 2 ? col : col2}" opacity="${kind === 'metal' ? 0.75 : 0.5}"/>`; }
    // and along the edges, where it starts
    inner += `<path d="${line(along(Rr, 0.05, Math.min(0.85, T[T.length - 1])))}" fill="none" stroke="${col}" stroke-width="2.6" opacity="0.6"/>`;
  }
  if (s.condition === 'cracked') { const j0 = at(0.55), p = L[j0], m = M[at(0.4)]; inner += `<path d="M ${f(p[0])} ${f(p[1])} L ${f(lerp(p[0], m[0], 0.5) + 1)} ${f(lerp(p[1], m[1], 0.5) - 3)} L ${f(m[0])} ${f(m[1])} L ${f(Rr[at(0.3)][0] + 1.5)} ${f(Rr[at(0.3)][1])}" fill="none" stroke="${INK}" stroke-width="1.2" opacity="0.7" stroke-linejoin="round"/>`; }
  if (s.condition === 'chipped') { /* bright fresh metal in the bites */ }
  return o.replace('</clipPath>', '</clipPath>') + `<g clip-path="url(#${id})">${inner}</g>`;
}

// ---------------------------------------------------------------- school touches: effects on the weapon
// Drawn from the blade's own edges so they follow any shape. under: behind the blade (glows, ice crust); over: on top.
// Each effect has a soft outline baked in (a thin darker shade of its own colour, round 23's soft effect outline).
function touchFx(s, geo, blades, uid, R, b) {
  if (s.touch === 'none' || !geo) return { under: '', over: '' };
  const per = blades.map((bl) => fxOne(s.touch, bl.sm, uid, R, bl.b));
  const wrap = (k) => blades.map((bl, i) => per[i][k] ? (bl.T ? `<g transform="${bl.T}">${per[i][k]}</g>` : per[i][k]) : '').join('');
  return { under: wrap('under'), over: wrap('over') };
}
const soft = (c, w = 1) => ` stroke="${shade(c, 0.62, 1.1)}" stroke-width="${w}" stroke-linejoin="round"`;
function fxOne(kind, sm, uid, R, b) {
  const { L, R: Rr, M, C, NL, T } = sm, n = M.length - 1, tEnd = T[n];
  const at = (t) => Math.round(clamp(t / tEnd, 0, 1) * n);
  const tip = C[n], tipDir = (() => { const a = C[Math.max(0, n - 4)]; const dx = tip[0] - a[0], dy = tip[1] - a[1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; })();
  const out = (j, side) => { const nl = NL[j]; return side > 0 ? nl : [-nl[0], -nl[1]]; };
  const edge = (j, side) => (side > 0 ? L[j] : Rr[j]);
  let under = '', over = '';
  const ts = (a, b2, k) => Array.from({ length: k }, (_, i) => lerp(a, b2, (i + 0.5) / k)).filter((t) => t < tEnd - 0.05);
  const drop = (x, y, r, dx, dy, col, hi) => { // a teardrop pointing along (dx,dy) (its tail toward where it came from)
    const a = Math.atan2(dy, dx) * 180 / Math.PI - 90;
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="M 0 ${f(-r * 2.3)} C ${f(r * 0.5)} ${f(-r * 1.2)} ${f(r)} ${f(-r * 0.6)} ${f(r)} 0 A ${f(r)} ${f(r)} 0 1 1 ${f(-r)} 0 C ${f(-r)} ${f(-r * 0.6)} ${f(-r * 0.5)} ${f(-r * 1.2)} 0 ${f(-r * 2.3)} Z" fill="${col}"${soft(col, 0.9)}/><circle cx="${f(-r * 0.35)}" cy="${f(-r * 0.2)}" r="${f(r * 0.32)}" fill="${hi}" opacity="0.85"/></g>`;
  };
  if (kind === 'poison') {
    const col = '#7CD040', hi = '#E4FFB0';
    for (const [t, side, r] of [[0.32, -1, 2.6], [0.55, 1, 2.3], [0.7, -1, 2.1]]) { if (t > tEnd - 0.06) continue; const j = at(t), e = edge(j, side), o2 = out(j, side); over += drop(e[0] + o2[0] * 3.2, e[1] + o2[1] * 3.2 + 2.5, r, o2[0] * 0.6 + tipDir[0] * 0.4, o2[1] * 0.6 + tipDir[1] * 0.4, col, hi); }
    over += drop(tip[0] + tipDir[0] * 5, tip[1] + tipDir[1] * 5, 2.7, tipDir[0], tipDir[1], col, hi) + drop(tip[0] + tipDir[0] * 12, tip[1] + tipDir[1] * 12, 1.8, tipDir[0], tipDir[1], col, hi);
    // the coat on the edge: a run of green beads along the cutting edge
    for (const t of ts(0.15, 0.8, 7)) { const j = at(t), e = edge(j, -1), m = M[j]; over += `<circle cx="${f(lerp(e[0], m[0], 0.25))}" cy="${f(lerp(e[1], m[1], 0.25))}" r="1.7" fill="${col}" opacity="0.9"/>`; }
    for (const t of [0.25, 0.5]) { if (t > tEnd - 0.08) continue; const j = at(t), p = [lerp(L[j][0], M[j][0], 0.5), L[j][1]]; over += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="1.6" fill="none" stroke="${hi}" stroke-width="0.9" opacity="0.9"/>`; }
  } else if (kind === 'fire' || kind === 'soul') {
    const [c1, c2, c3] = kind === 'fire' ? ['#FF7A2A', '#FFC54A', '#FFF2A8'] : ['#4FC98A', '#9CF0B4', '#E6FFE8'];
    // a flame lick: a curling ribbon from the edge, leaning back along the blade, wide at the root, to a fine tip
    const tongue = (x, y, dx, dy, len, w, col, sway) => {
      const px = -dy, py = dx, P = (k, s2) => [x + dx * len * k + px * s2, y + dy * len * k + py * s2];
      const a = P(0, 0), m = P(0.55, sway * 1.6), z = P(1, sway * 0.4);
      return `<path d="${ribbon(qcurve(a, m, z, 8), (u) => w * Math.pow(1 - u, 0.9) + 0.3, 1)}" fill="${col}"${soft(col, 0.8)}/>`;
    };
    for (const side of [1, -1]) for (const [i, t] of ts(0.1, 0.9, 4).entries()) {
      const j = at(t), e = edge(j, side), o2 = out(j, side), back = [-tipDir[0], -tipDir[1]];
      const dx = o2[0] * 0.7 + back[0] * 0.7, dy = o2[1] * 0.7 + back[1] * 0.7, d = Math.hypot(dx, dy);
      const len = (14 + 4 * ((i + (side > 0 ? 1 : 0)) % 2)) * (1 - 0.25 * t), sway = side * (i % 2 ? 2 : -2);
      under += tongue(e[0] - o2[0] * 3, e[1] - o2[1] * 3, dx / d, dy / d, len, 4.8, c1, sway);
      under += tongue(e[0] + o2[0] * 0.5, e[1] + o2[1] * 0.5, dx / d, dy / d, len * 0.6, 2.3, c2, sway * 0.7);
    }
    // a lick off the point, and a few embers
    under += tongue(tip[0] - tipDir[0] * 4, tip[1] - tipDir[1] * 4, tipDir[0], tipDir[1], 14, 4.4, c1, 2);
    under += tongue(tip[0], tip[1], tipDir[0], tipDir[1], 8, 2.2, c2, 1);
    for (let i = 0; i < 4; i++) { const t = 0.15 + R() * 0.7; if (t > tEnd) continue; const j = at(t), side = i % 2 ? 1 : -1, e = edge(j, side), o2 = out(j, side), dd = 14 + R() * 8; over += `<circle cx="${f(e[0] + o2[0] * dd)}" cy="${f(e[1] + o2[1] * dd - 3)}" r="${f(1 + R() * 0.8)}" fill="${c3}"/>`; }
  } else if (kind === 'frost') {
    const col = '#BDEBFF', c2 = '#E9FAFF';
    // an ice crust round the front of the blade: jagged, behind it, so the blade still shows
    const t0 = Math.min(0.35, tEnd * 0.5), sideL = [], sideR = [];
    for (let j = at(t0); j <= n; j++) { const k = (j % 6 < 3 ? 2.4 : 4.6); sideL.push([L[j][0] + NL[j][0] * k, L[j][1] + NL[j][1] * k]); sideR.push([Rr[j][0] - NL[j][0] * k, Rr[j][1] - NL[j][1] * k]); }
    const tipX = [tip[0] + tipDir[0] * 6, tip[1] + tipDir[1] * 6];
    const crust = poly([...sideL.filter((_, i) => i % 3 === 0), tipX, ...sideR.filter((_, i) => i % 3 === 0).reverse()]);
    under += `<path d="${crust}" fill="${col}" opacity="0.92"${soft(col, 1)}/>`;
    // shards sticking out of the edges
    for (const [t, side, len] of [[0.45, 1, 9], [0.62, -1, 10], [0.78, 1, 7], [0.4, -1, 6]]) { if (t > tEnd - 0.05) continue; const j = at(t), e = edge(j, side), o2 = out(j, side), fw = tipDir; const base1 = [e[0] - fw[0] * 3, e[1] - fw[1] * 3], base2 = [e[0] + fw[0] * 3, e[1] + fw[1] * 3]; const tp = [e[0] + o2[0] * len + fw[0] * 2, e[1] + o2[1] * len + fw[1] * 2]; over += `<path d="${poly([base1, tp, base2])}" fill="${c2}"${soft(col, 0.9)}/><path d="${poly([base1, tp, e])}" fill="#FFFFFF" opacity="0.7"/>`; }
    // frost on the face: a few white flecks
    for (let i = 0; i < 5; i++) { const t = t0 + R() * (tEnd - t0 - 0.05), j = at(t), k = R(), p = [lerp(L[j][0], Rr[j][0], k), lerp(L[j][1], Rr[j][1], k)]; over += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(0.9 + R() * 0.8)}" fill="#FFFFFF" opacity="0.9"/>`; }
  } else if (kind === 'storm') {
    const col = '#9FE6FF';
    for (const [t, side, len] of [[0.3, 1, 13], [0.55, -1, 14], [0.75, 1, 11], [0.45, -1, 9]]) {
      if (t > tEnd - 0.04) continue; const j = at(t), e = edge(j, side), o2 = out(j, side), fw = tipDir;
      const pts = [e]; let p = e; for (let k = 1; k <= 4; k++) { p = [e[0] + o2[0] * len * k / 4 + fw[0] * (k % 2 ? 3.5 : -2.5), e[1] + o2[1] * len * k / 4 + fw[1] * (k % 2 ? 3.5 : -2.5)]; pts.push(p); }
      over += `<path d="${line(pts)}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="${line(pts)}" fill="none" stroke="#FFFFFF" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>`;
    }
    // a crackle running along the ridge
    const sp = M.filter((_, i) => i % 10 === 0 && T[i] > 0.1).map(([x, y], i) => [x + (i % 2 ? 2 : -2), y]);
    if (sp.length > 2) over += `<path d="${line(sp)}" fill="none" stroke="#FFFFFF" stroke-width="1.3" opacity="0.95" stroke-linejoin="round"/>`;
  } else if (kind === 'shadow') {
    const c1 = '#4A3672', c2 = '#8C6CC4';
    // smoke curling off the edges and trailing back: soft tapering wisps that hook over at the end
    const wisp = (x, y, dx, dy, len, w, col, curl, op) => {
      const px = -dy, py = dx, P = (k, s2) => [x + dx * len * k + px * s2, y + dy * len * k + py * s2];
      const sp = qcurve(P(0, 0), P(0.55, curl * 6), P(1, -curl * 1), 8);
      return `<path d="${ribbon(sp, (u) => w * (0.35 + 0.75 * Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.05))) + 0.3, 1)}" fill="${col}" opacity="${op}"${soft(col, 0.8)}/>`;
    };
    for (const [i, [t, side, len, curl]] of [[0.22, 1, 22, 1], [0.45, -1, 24, -1], [0.66, 1, 20, -1], [0.84, -1, 16, 1]].entries()) {
      if (t > tEnd - 0.04) continue; const j = at(t), e = edge(j, side), o2 = out(j, side), bk = [-tipDir[0], -tipDir[1]];
      const dx = o2[0] * 0.9 + bk[0] * 0.45, dy = o2[1] * 0.9 + bk[1] * 0.45, d = Math.hypot(dx, dy);
      under += wisp(e[0] - o2[0] * 2.5, e[1] - o2[1] * 2.5, dx / d, dy / d, len * 0.8, 4, c1, curl, 0.85);
      under += wisp(e[0] + o2[0] * 0.5, e[1] + o2[1] * 0.5, dx / d, dy / d, len * 0.5, 1.7, c2, curl, 0.9);
    }
    for (let i = 0; i < 3; i++) { const t = 0.2 + R() * 0.6, j = at(Math.min(t, tEnd - 0.05)), side = i % 2 ? 1 : -1, e = edge(j, side), o2 = out(j, side), d = 12 + R() * 8; over += `<circle cx="${f(e[0] + o2[0] * d)}" cy="${f(e[1] + o2[1] * d)}" r="${f(1.2 + R() * 0.7)}" fill="${c2}" opacity="0.85"/>`; }
  } else if (kind === 'blood') {
    const col = '#B3202E', hi = '#F27A7A';
    // a run of blood down the front of the blade from the point, and drops off the point and the edge
    const j0 = at(Math.max(0.45, tEnd - 0.45)), sp = M.slice(j0).map(([x, y], i, a) => [lerp(x, Rr[j0 + i][0], 0.35), y]);
    if (sp.length > 3) over += `<path d="${ribbon(sp, (u) => 2.8 * (0.45 + 0.55 * u) * (u > 0.9 ? 0.7 : 1))}" fill="${col}"${soft(col, 0.8)}/><path d="${ribbon(sp.slice(2, -3).map(([x, y]) => [x - 0.8, y]), () => 0.6)}" fill="${hi}" opacity="0.75"/>`;
    over += drop(tip[0] + tipDir[0] * 6, tip[1] + tipDir[1] * 6, 2.5, tipDir[0], tipDir[1], col, hi) + drop(tip[0] + tipDir[0] * 13, tip[1] + tipDir[1] * 13, 1.7, tipDir[0], tipDir[1], col, hi);
    const j = at(Math.min(0.55, tEnd - 0.08)), e = edge(j, -1), o2 = out(j, -1);
    over += drop(e[0] + o2[0] * 3, e[1] + o2[1] * 3 + 2, 2, o2[0] * 0.5 + tipDir[0] * 0.5, o2[1] * 0.5 + tipDir[1] * 0.5, col, hi);
  } else if (kind === 'radiant') {
    const col = '#FFE27A';
    // a glow: a wider copy of the blade's outline behind it, and rays off the point
    const g1 = [], g2 = []; for (let j = 0; j <= n; j += 2) { const k = 5.5 * Math.min(1, T[j] * 6); g1.push([L[j][0] + NL[j][0] * k, L[j][1] + NL[j][1] * k]); g2.push([Rr[j][0] - NL[j][0] * k, Rr[j][1] - NL[j][1] * k]); }
    under += `<path d="${blob([...g1, [tip[0] + tipDir[0] * 7, tip[1] + tipDir[1] * 7], ...g2.reverse()], 0.6)}" fill="${col}" opacity="0.85"${soft(col, 0.8)}/>`;
    const star = (x, y, r) => `<path d="M ${f(x)} ${f(y - r)} Q ${f(x + r * 0.16)} ${f(y - r * 0.16)} ${f(x + r)} ${f(y)} Q ${f(x + r * 0.16)} ${f(y + r * 0.16)} ${f(x)} ${f(y + r)} Q ${f(x - r * 0.16)} ${f(y + r * 0.16)} ${f(x - r)} ${f(y)} Q ${f(x - r * 0.16)} ${f(y - r * 0.16)} ${f(x)} ${f(y - r)} Z" fill="#FFFBE6"${soft(col, 0.8)}/>`;
    over += star(tip[0] + tipDir[0] * 4, tip[1] + tipDir[1] * 4, 8);
    const j = at(Math.min(0.4, tEnd - 0.1)), e = edge(j, 1); over += star(e[0] + NL[j][0] * 4, e[1] + NL[j][1] * 4, 5);
    for (const a of [-50, -25, 25, 50]) { const r = a * Math.PI / 180, dx = tipDir[0] * Math.cos(r) - tipDir[1] * Math.sin(r), dy = tipDir[0] * Math.sin(r) + tipDir[1] * Math.cos(r); over += `<path d="M ${f(tip[0] + dx * 9)} ${f(tip[1] + dy * 9)} L ${f(tip[0] + dx * 15)} ${f(tip[1] + dy * 15)}" stroke="${col}" stroke-width="2" stroke-linecap="round"/>`; }
  }
  return { under, over };
}

// ---------------------------------------------------------------- the gripping fist (the heroes' round 4 hand)
// Long along the handle, four knuckles on the outer side (+x). w across, h along. Centred on 0,0.
function gripFist(w, h) {
  const x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2, r = 6, kn = 4, kr = (h - 6) / kn / 2 + 0.9;
  let d = `M ${f(x0 + r)} ${f(y0)} L ${f(x1 - 2.6)} ${f(y0)} Q ${f(x1)} ${f(y0)} ${f(x1)} ${f(y0 + 3)}`;
  for (let i = 0; i < kn; i++) { const ya = y0 + 3 + (h - 6) * (i + 1) / kn; d += ` A ${f(kr)} ${f(kr)} 0 0 1 ${f(x1)} ${f(ya)}`; }
  d += ` Q ${f(x1)} ${f(y1)} ${f(x1 - 2.6)} ${f(y1)} L ${f(x0 + r)} ${f(y1)} Q ${f(x0)} ${f(y1)} ${f(x0)} ${f(y1 - r)} L ${f(x0)} ${f(y0 + r)} Q ${f(x0)} ${f(y0)} ${f(x0 + r)} ${f(y0)} Z`;
  return d;
}
// the parting lines between the fingers (as the heroes': short dark ticks from the knuckles in)
const fingerLines = (w, h) => Array.from({ length: 3 }, (_, i) => { const y = -h / 2 + 3 + (h - 6) * (i + 1) / 4; return `<path d="M ${f(w / 2 - 0.5)} ${f(y)} L ${f(w / 2 - 5)} ${f(y)}" stroke="#8A4E36" stroke-width="1.1" opacity="0.35" stroke-linecap="round"/>`; }).join('');

// ---------------------------------------------------------------- a dagger held by a folk figure
const HELD_SCALE = 1.18;
const silClip = (sil, k = 1) => sil.map((d) => { const m = d.match(/^__T(.*?)__(.*)$/); return m ? `<path d="${m[2]}" transform="scale(${k}) ${m[1]}"/>` : `<path d="${d}" transform="scale(${k})"/>`; }).join('');
function armWith(item, hand, side, idp) {
  // hand: [cx, cy, a] from the folk file; side 1 = right, -1 = left (mirrored)
  const [cx, cy, a] = hand;
  const lift = 5; // tucked a little under the shoulder (only the fist shows at the front edge)
  const ang = a - side * item.spread;
  const T = `translate(${f(cx)} ${f(cy - lift)}) rotate(${f(ang)})${side < 0 ? ' scale(-1 1)' : ''}`;
  const K = `scale(${HELD_SCALE})`; // the item a little bigger than its own frame (round 3 note: weapons not too small); the fist stays the folk's size
  const fw = 19, fh = 27;
  let fist, fistT = '';
  if (item.hand === 'cross') { fist = gripFist(fw, fh); fistT = 'rotate(-90)'; }
  else if (item.hand === 'wrist') { fist = gripFist(fw + 2, fh - 4); fistT = 'translate(0 -1)'; }
  else if (item.hand === 'fan') { fist = gripFist(fw + 1, fh - 2); fistT = 'translate(0 -4)'; }
  else fist = gripFist(fw, fh);
  const clipId = `${idp}sil`;
  const shadow = `<clipPath id="${clipId}">${silClip(item.sil, HELD_SCALE)}</clipPath>`;
  const fistSvg = `<g transform="${fistT}"><g clip-path="url(#${clipId})"><path d="${fist}" transform="translate(0 3)" fill="${INK}" opacity="0.3"/></g></g><g transform="${fistT}"><path d="${fist}" fill="url(#gHand)"/>${item.hand === 'cross' ? '' : fingerLines(fw, fh)}</g>`;
  return { T, K, defs: item.defs + shadow, under: item.under, body: item.body, over: item.over, fist: fistSvg };
}
// folkSpec: js/folk.js spec; main/off: dagger specs (off: null for a free hand; 'same' for a mirrored pair).
// fxApart: put the touch effects outside #sprite (boards draw them with their own soft outline, not the figure's).
export function heldFolk(folkSpec, main, off = null, o = {}) {
  let svg = folkSvg(folkSpec);
  const hands = {};
  for (const id of ['arm-l', 'arm-r']) {
    const m = svg.match(new RegExp(`<g id="${id}"[^>]*>[\\s\\S]*?\\n</g>`));
    const tr = m && m[0].match(/transform="translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)"/g);
    const last = tr && tr[tr.length - 1].match(/translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)/);
    const open = m && m[0].match(/^<g id="[^"]*"[^>]*>/)[0];
    hands[id] = { block: m[0], open, frame: last ? [+last[1], +last[2], +last[3]] : null };
  }
  const offSpec = off === 'same' ? main : off;
  const jobs = [];
  if (main) jobs.push(['arm-r', main, 1]);
  if (offSpec) jobs.push(['arm-l', offSpec, -1]);
  let fxOut = '', fxUnder = '', moved = '';
  for (const [id, spec, side] of jobs) {
    const H = hands[id]; if (!H.frame) continue;
    const item = daggerItem(spec, { uid: `${id === 'arm-r' ? 'r' : 'l'}${hashStr(JSON.stringify(normalDagger(spec))) % 10000}` });
    const A = armWith(item, H.frame, side, item.uid);
    const tm = H.open.match(/transform="([^"]*)"/), outer = tm ? tm[1] : '';
    const groupOpen = H.open.replace(/<!--.*$/, '').replace(/>$/, '') + `>${`<!-- (round 24, lane a24-daggers) ${item.name} in the fist -->`}`;
    const inner = `<defs>${A.defs}</defs><g transform="${A.T}"><g transform="${A.K}">${o.fxApart ? '' : A.under}${A.body}</g>${A.fist}${o.fxApart ? '' : `<g transform="${A.K}">${A.over}</g>`}</g>`;
    const block = (groupOpen.includes('data-pivot') ? groupOpen : groupOpen) + inner + '\n</g>';
    svg = svg.replace(H.block, '');
    moved += block + '\n';
    if (o.fxApart && A.over) fxOut += `<g transform="${outer}"><g transform="${A.T} ${A.K}">${A.over}</g></g>`;
    if (o.fxApart && A.under) fxUnder += `<g transform="${outer}"><g transform="${A.T} ${A.K}">${A.under}</g></g>`;
  }
  // the armed hands go behind the body (the heroes' round 3 weapon rule): only the fists show at the shoulders' edge
  svg = svg.replace(/<g id="body"/, moved + '<g id="body"');
  if (fxUnder) svg = svg.replace('<g id="sprite">', `<g id="fx-under">${fxUnder}</g>
<g id="sprite">`);
  if (fxOut) svg = svg.replace(/<\/g>\s*<\/svg>\s*$/, `</g>\n<g id="fx">${fxOut}</g>\n</svg>\n`);
  return svg;
}

// ---------------------------------------------------------------- the item on its own (boards)
// angle: degrees it lies at; size: px of the square. The outline is the boards' job (as the figures).
export function daggerAlone(spec, o = {}) {
  const item = daggerItem(spec, { uid: 'a' + (hashStr(JSON.stringify(normalDagger(spec))) % 100000) });
  const ang = o.angle ?? -40;
  // fit the item's own extent into the box
  const top = -40, bot = item.reach + 22, mid = (top + bot) / 2;
  const T = `translate(100 100) rotate(${f(ang)}) translate(0 ${f(-mid)})`;
  return {
    item,
    sprite: `<g transform="${T}">${item.body}</g>`,
    under: `<g transform="${T}">${item.under}</g>`,
    over: `<g transform="${T}">${item.over}</g>`,
    defs: item.defs,
    extent: bot - top,
  };
}
