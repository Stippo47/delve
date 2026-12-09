// Body gear (round 24, lane a24-body; redone in round 25, lane r25-wear): the body slot of the planned unit creator
// (docs/creator22.md, creator22b.md): robes, a padded coat, leather, mail, plate.
//
// Round 25: the designer stopped reviewing before this pool; the faults they named on the others were all in it
// (texture scribbles for quilting, mail and scales that are noise at game size, cuff bands floating on the fists, line
// highlights on plate). So this is a smaller pool drawn like the approved heroes (docs/r25-wear.md). Seen from above the
// head hides the chest: a garment shows as the shoulders beside the head (the Cleric's puffed robe, the Bulwark's padded
// shoulders, the Paladin's round plates) and the sleeve ends round the fists. So every step changes those: the outline
// of the shoulders (smooth, puffed, scalloped mail), plates on the shoulder tips, a sleeve behind each fist.
//   - matte: one soft top-left-lit fill, a darker right side, contact shadows (the head's, the hair's and the fists'
//     fall on the garment: it takes the old tunic's place and id). Plates shade like the Paladin's, no light strips;
//   - a sleeve end is behind the fist (the hand comes out of it, its shadow on the sleeve), never a band over the hand;
//   - trims are painted along the garment's own edge, part of it.
//
// Spec: { kind, grade, col, col2, metal }: kind a key of KINDS; grade 0.. (each kind names its steps); col / col2 the
// cloth or leather colours (default per kind); metal the plates' (steel, iron, bronze, gold, black).
// wearBody(folkSvgText, spec, body): a js/folk.js figure in the garment (in place of its tunic). dressedSvg(folkSpec,
// spec) = the same from a folk spec. bodyAloneSvg(spec, body): the garment by itself. Nothing here touches folk.js.

import { folkSvg, normal } from './folk.js';
import { shade, light, f, circ, ell, cw, blob, INK, HS, paintPath } from './gear-kit.js';

// ---------------------------------------------------------------- the body under the garment (folk.js's bodyOf, kept in step)
const BODY = {
  average: { band: [100, 108, 74, 32], hw: 74, cy: 108, hand: [24, 21], hl: [49, 148, 6], hr: [151, 143, -6], pl: [46, 108], pr: [154, 108] },
  young: { band: [100, 108, 62, 27], hw: 62, cy: 108, hand: [20, 18], hl: [56, 144, 8], hr: [144, 141, -8], pl: [52, 108], pr: [148, 108] },
  skinny: { pts: [[100, 85], [74, 84], [47, 89], [35, 103], [44, 116], [70, 124], [100, 126]], hw: 65, cy: 104, hand: [20, 18], hl: [51, 141, 8], hr: [149, 137, -8], pl: [48, 104], pr: [152, 104] },
  fat: { pts: [[100, 58], [62, 62], [30, 80], [16, 112], [26, 146], [58, 170], [100, 177]], hw: 84, cy: 112, hand: [26, 23], hl: [26, 148, 14], hr: [174, 146, -14], pl: [34, 112], pr: [166, 112] },
  brute: { pts: [[100, 69], [70, 64], [36, 65], [10, 83], [2, 112], [14, 138], [40, 151], [70, 147], [100, 141]], hw: 97, cy: 108, hand: [31, 27], hl: [27, 161, 10], hr: [173, 157, -10], pl: [34, 110], pr: [166, 110] },
  feminine: { pts: [[100, 80], [74, 80], [48, 88], [37, 104], [41, 120], [56, 134], [77, 148], [100, 145]], hw: 63, cy: 104, hand: [21, 19], hl: [41, 138, 14], hr: [159, 135, -14], pl: [46, 106], pr: [154, 106] },
  old: { pts: [[100, 62], [68, 64], [42, 76], [33, 96], [42, 116], [68, 126], [100, 128]], hw: 67, cy: 96, hand: [22, 20], hl: [58, 140, 16], hr: [142, 136, -16], pl: [48, 98], pr: [152, 98] },
};
// the torso's outline from above as a loop of points (clockwise), grown by g
function catmull(pts, per = 8) { // sample a closed Catmull-Rom curve (as folk.js's blob draws it)
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); }
  }
  return out;
}
const symCW = (half) => { const m = half.slice(1, -1).reverse().map(([x, y]) => [200 - x, y]); return cw(half.concat(m)); };
function torsoLoop(B, g = 0, n = 64) {
  if (B.band) { const [cx, cy, hw, hd] = B.band, out = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); out.push([cx + (hw + g) * Math.sign(c) * Math.pow(Math.abs(c), 0.78), cy + (hd + g) * Math.sign(s) * Math.pow(Math.abs(s), 0.9)]); } return cw(out); }
  const raw = catmull(symCW(B.pts), Math.ceil(n / B.pts.length / 2)), ys = raw.map((p) => p[1]), my = (Math.min(...ys) + Math.max(...ys)) / 2;
  const hd = (Math.max(...ys) - Math.min(...ys)) / 2;
  return cw(raw.map(([x, y]) => [100 + (x - 100) * (B.hw + g) / B.hw, my + (y - my) * (hd + g) / hd]));
}
const loopD = (pts) => blob(pts, 1);
// lobes along a loop's edge: circles every `step` of its length (mail's scallops, a padded coat's puffs)
function edgeLobes(pts, step, r, keep = () => true) {
  const out = []; let carry = 0;
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = carry; while (s < L) { const t = s / L, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; if (keep(x, y)) out.push(circ(x, y, r)); s += step; } carry = s - L; }
  return out.join(' ');
}

// ---------------------------------------------------------------- colours
export const METALS = { steel: '#B4BCC8', iron: '#8A909C', black: '#5C5F6B', bronze: '#C88E4E', gold: '#E8B144', silver: '#D5DAE2' };
const LEATHER = '#B5824F', MAIL = '#9AA1AD';

// ---------------------------------------------------------------- the kinds
// make(s): the layers: shell { grow, col, edge: 'smooth' | 'puff' | 'mail', trim, grooves }, plates { size, lame, rim,
// col, edge }, sleeve { type: 'bell' | 'vambrace', col }
export const KINDS = {
  robe: { name: 'Robe', grades: ['Robe', 'Trimmed robe'], col: '#7188A6', col2: '#E7B53E', make: (s) => ({ shell: { grow: 7, col: s.col, edge: 'puff', puffs: 2, trim: s.grade ? s.col2 : null }, sleeve: { type: 'bell', col: s.col, trim: s.grade ? s.col2 : null } }) },
  padded: { name: 'Padded coat', grades: ['Padded coat'], col: '#C9B48A', make: (s) => ({ shell: { grow: 6, col: s.col, edge: 'puff', puffs: 6, grooves: true } }) },
  leather: { name: 'Leather', grades: ['Leather jerkin', 'Leather armour'], col: LEATHER, make: (s) => ({ shell: { grow: 3, col: s.col, edge: 'smooth', hem: shade(s.col, 0.72) }, plates: s.grade ? { size: 0.8, flat: 0.78, inset: 6, col: shade(s.col, 0.86), rim: shade(s.col, 0.6), metal: false } : null }) },
  mail: { name: 'Mail', grades: ['Mail shirt'], col: MAIL, make: (s) => ({ shell: { grow: 3, col: s.col, edge: 'mail' } }) },
  plate: { name: 'Plate', grades: ['Crude plate', 'Knight plate', 'Fine plate'], col: MAIL, col2: '#E8B144',
    make: (s) => ({ shell: { grow: 3, col: s.col, edge: 'mail' }, plates: { size: [0.72, 1, 1][s.grade], odd: s.grade === 0, lame: s.grade === 2, rim: s.grade === 2 ? s.col2 : null, col: METALS[s.metal] || METALS.steel, metal: true }, sleeve: s.grade ? { type: 'vambrace', col: METALS[s.metal] || METALS.steel } : null }) },
};

// ---------------------------------------------------------------- drawing
function drawShell(H, B, L) {
  const sh = L.shell, base = torsoLoop(B, sh.grow, 96);
  let edge = base; // the garment's outline, one path (so a trim can run along it)
  if (sh.edge === 'puff') { // puffed: the outer shoulders swell in soft lobes (sh.puffs on each side), one outline
    const amp = (sh.puffs > 4 ? 4 : 7) * B.hw / 74;
    edge = base.map(([x, y]) => { const dx = x - 100, dy = y - B.cy, side = Math.abs(dx) / (B.hw + sh.grow); if (side < 0.55) return [x, y];
      const a = Math.atan2(dy, Math.abs(dx)), w = Math.min(1, (side - 0.55) / 0.25), k = amp * w * Math.abs(Math.sin((a + Math.PI / 2) * sh.puffs * 0.98)); const r = Math.hypot(dx, dy); return [x + dx / r * k, y + dy / r * k]; });
  }
  let d = loopD(edge);
  // mail: its hem shows as round teeth at the sleeve ends (the outer shoulders), the rest a plain grey
  if (sh.edge === 'mail') d += ' ' + edgeLobes(torsoLoop(B, sh.grow - 2, 96), 10, 5, (x) => Math.abs(x - 100) > B.hw * 0.62);
  let paint = '';
  if (sh.grooves) for (const k of [0.8, 0.6]) paint += `<path d="${loopD(torsoLoop(B, (sh.grow + B.hw) * k - B.hw, 48))}" fill="none" stroke="${shade(sh.col, 0.6)}" stroke-width="2.6" opacity="0.35"/>`;
  if (sh.hem) paint += `<path d="${loopD(base)}" fill="none" stroke="${sh.hem}" stroke-width="7"/>`;
  if (sh.trim) paint += `<path d="${loopD(edge)}" fill="none" stroke="${sh.trim}" stroke-width="12"/>`;
  H.shape(d, { color: sh.col, shadow: 0, paint, name: 'shell' });
  return d;
}
function drawPlates(H, B, P) { // the Paladin's round plates on the shoulder tips (54 x 60, standing past the tip)
  const k = B.hw / 74, out = [];
  for (const side of [-1, 1]) {
    const sz = P.odd && side > 0 ? P.size * 1.18 : P.size, rx = 27 * sz * k, ry = 30 * sz * k * (P.flat || 1), cx = 100 + side * (B.hw - (10 + (P.inset || 0)) * k), cy = B.cy - 4 * k;
    if (P.lame) H.shape(ell(cx + side * 5 * k, cy + 10 * k, rx * 0.96, ry * 0.9), { color: shade(P.col, 0.92), shadow: 4, on: ['shell'] });
    // the crude set's odd one: a crooked, flatter plate (the plan's knight line: one round, one hammered square)
    const d = P.odd && side > 0 ? blob([[cx - rx * 0.95, cy - ry * 0.75], [cx, cy - ry * 0.95], [cx + rx * 0.9, cy - ry * 0.8], [cx + rx, cy + ry * 0.45], [cx + rx * 0.2, cy + ry * 0.95], [cx - rx * 0.85, cy + ry * 0.8]], 0.8) : ell(cx, cy, rx, ry);
    H.shape(d, { color: P.col, shadow: 5, sop: 0.32, paint: P.rim ? `<path d="${d}" fill="none" stroke="${P.rim}" stroke-width="${f(9 * k)}"/>` : '' });
    out.push(d);
  }
  return out.join(' ');
}
// a sleeve end behind a fist: [cx, cy, a] the fist's frame, [w, h] its size; fistId: its shape (its shadow on the sleeve)
function sleeveShapes(H, B, S, side, fistId) {
  const [w, h] = B.hand, [cx, cy, a] = side < 0 ? B.hl : B.hr, T = `translate(${f(cx)} ${f(cy)}) rotate(${f(a)})`;
  const fistShadow = fistId ? `<use href="#${fistId}" transform="translate(0 3) ${T}" fill="${INK}" opacity="0.3"/>` : '';
  let d;
  let trim = '';
  if (S.type === 'bell') { // a wide sleeve, the hand coming out of its open end; its trim a band round that end
    const W = w * 1.6, y0 = -h * 0.5; d = blob([[-W * 0.32, y0 - 13], [W * 0.32, y0 - 13], [W * 0.5, y0 + 3], [W * 0.46, y0 + 9], [0, y0 + 11], [-W * 0.46, y0 + 9], [-W * 0.5, y0 + 3]], 0.8);
    if (S.trim) trim = `<path d="${blob([[-W * 0.55, y0 - 1], [W * 0.55, y0 - 1], [W * 0.5, y0 + 12], [0, y0 + 14], [-W * 0.5, y0 + 12]], 0.8)}" fill="${S.trim}"/>`; }
  else { const W = w + 7; d = blob([[-W * 0.42, -h * 0.5 - 13], [W * 0.42, -h * 0.5 - 13], [W * 0.5, -h * 0.5 + 6], [0, -h * 0.5 + 8], [-W * 0.5, -h * 0.5 + 6]], 0.6); }
  // the paint is in the sprite's frame (the shape's own clip is transformed with it): the fist's shadow, a trim
  H.shape(d, { color: S.col, T, shadow: 3, on: 'figure', paint: trim, catch: false });
  // the fist's shadow falls on the sleeve: clipped to it, in the sprite's frame
  if (fistShadow) { const c = H.id('c'); H.defs.push(`<clipPath id="${c}"><path d="${d}" transform="${T}"/></clipPath>`); H.raw(`<g clip-path="url(#${c})">${fistShadow}</g>`); }
}

export function normalBody(spec = {}) {
  const K = KINDS[spec.kind] ? spec.kind : 'robe', k = KINDS[K];
  const grade = Math.max(0, Math.min(k.grades.length - 1, Math.round(+(spec.grade ?? (k.grades.length > 1 ? 1 : 0)) || 0)));
  return { kind: K, grade, col: /^#[0-9a-f]{6}$/i.test(spec.col || '') ? spec.col : k.col, col2: /^#[0-9a-f]{6}$/i.test(spec.col2 || '') ? spec.col2 : (k.col2 || '#E7B53E'), metal: METALS[spec.metal] ? spec.metal : 'steel' };
}
export const bodyName = (spec) => { const s = normalBody(spec); return KINDS[s.kind].grades[s.grade]; };
export const bodyKey = (spec) => { const s = normalBody(spec); return [s.kind, s.grade, s.metal, s.col.slice(1), s.col2.slice(1)].join('.'); };
export function parseBodyKey(key) { const [kind, grade, metal, col, col2] = String(key).split('.'); return normalBody({ kind, grade: +grade, metal, col: col && '#' + col, col2: col2 && '#' + col2 }); }

// the garment's pieces for a build: { body (svg), union (its outline, for later shadows), defs, sleeves {l, r} }
export function bodyParts(bodySpec, build = 'average', o = {}) {
  const s = normalBody(bodySpec), L = KINDS[s.kind].make(s), B = BODY[build] || BODY.average;
  const H = new HS('bd', o.under || []);
  const shell = drawShell(H, B, L);
  const plates = L.plates ? drawPlates(H, B, L.plates) : '';
  const body = H.out.over.splice(0).join('\n');
  const sleeves = { l: '', r: '' };
  if (L.sleeve) for (const [side, key] of [[-1, 'l'], [1, 'r']]) { H.under = o.figure || []; sleeveShapes(H, B, L.sleeve, side, (o.fists || {})[key]); sleeves[key] = H.out.over.splice(0).join('\n'); }
  return { s, body, union: [shell, plates].filter(Boolean).join(' '), defs: H.defs.join('\n'), sleeves };
}

export function wearBody(svg, bodySpec = {}, build = 'average') {
  const lines = svg.split('\n');
  const bi = lines.findIndex((l) => l.startsWith('<g id="body"'));
  const tun = lines[bi + 1], m = tun.match(/<use href="#(s\d+)"/);
  const fist = (id) => { const at = lines.findIndex((l) => l.startsWith(`<g id="${id}"`)); return at >= 0 ? ((lines[at + 1] || '').match(/<use href="#(s\d+)" transform/) || [])[1] : null; };
  const g = bodyParts(bodySpec, build, { figure: m ? [m[1]] : [], fists: { l: fist('arm-l'), r: fist('arm-r') } });
  // the tunic's line (on the fat build two more follow: the rope's knot) gives way to the garment
  const drop = build === 'fat' && /clip-path/.test(lines[bi + 2] || '') ? 3 : 1;
  lines.splice(bi + 1, drop, `<!-- BODY (round 25, lane r25-wear; js/gear-body.js): ${bodyName(g.s)} -->\n${g.body}`);
  // sleeves: behind each fist, first in its arm group
  for (const [id, c] of [['arm-l', g.sleeves.l], ['arm-r', g.sleeves.r]]) { if (!c) continue; const ai = lines.findIndex((l) => l.startsWith(`<g id="${id}"`)); lines.splice(ai + 1, 0, c); }
  let out = lines.join('\n');
  // later shadows (the head's, the hair's, the fists') fall on the garment: its outline takes the old tunic's id
  if (m) out = out.replace(new RegExp(`<path id="${m[1]}" d="[^"]*"`), `<path id="${m[1]}" d="${g.union}"`);
  return out.replace('</defs>', g.defs + '\n</defs>');
}
export function dressedSvg(folkSpec = {}, bodySpec = {}) { const fs = normal({ ...folkSpec, jewels: (folkSpec.jewels || []).filter((j) => j !== 'armbands' && j !== 'bangles') }); return wearBody(folkSvg(fs), bodySpec, fs.body); }
export function bodyAloneSvg(bodySpec = {}, build = 'average') {
  const g = bodyParts(bodySpec, build);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- BODY GEAR alone (round 25, lane r25-wear): ${bodyName(g.s)} -->\n<defs>\n${g.defs}\n</defs>\n<g id="sprite">\n<g id="body">\n${g.body}\n</g>\n<g id="arm-l">${g.sleeves.l}</g>\n<g id="arm-r">${g.sleeves.r}</g>\n</g>\n</svg>\n`;
}
export function allBodies() { const out = []; for (const k of Object.keys(KINDS)) for (let g = 0; g < KINDS[k].grades.length; g++) out.push({ kind: k, grade: g }); return out; }
