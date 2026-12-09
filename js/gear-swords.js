// Swords for the unit creator (round 25, lane r25-blades: a redo of round 24's a24-swords). The designer's ask: "A bunch
// of different swords in different materials and qualities. Fire sword. Broken sword. Chipped. More interesting engraved
// swords, and so on. Great sword. Rapier, the list goes on." Round 25's rules (docs/r25-blades.md): built the way the
// approved heroes build their swords, nothing baked in that should move, no line highlights beyond the heroes' own.
//
// How the heroes build a sword (art/heroes/paladin.svg, oldguard.svg, samurai.svg, dame.svg, gladiator.svg, pirate.svg),
// and so how this file does:
//   - the weapon's own frame: the fist at 0,0, the blade forward along +y, the grip and pommel back along -y;
//   - the blade: one shape, a soft light-to-dark fill (lit end at the hilt), its +x half laid over darker (the facet
//     away from the light), a thin pale line down the middle on polished metal only (the Paladin's 2.4 wide at 0.55);
//   - guard and pommel: one shape each, the heroes' soft fill and a darker right side; the guard casts its contact
//     shadow on the blade, the fist its shadow on the guard and blade;
//   - one hand: the arm group drawn before #body (it passes under the shoulder; only the fist shows), the body's
//     shadow laid over the weapon where it comes out (the Paladin's pcWpn); two hands: the Old Guard's, both fists on
//     the grip in front, drawn after #body, no #arm-l, turning about the fists' middle.
// Grip, angle and size come from the hero that holds the same kind (HOLDS below). Paint (engraving, inlay, rust, temper
// line, cracks) is flat and laid on before the dark half, so it darkens with the facet it sits on.
// No effects in the art: a school's effect is the casters lane's animated effect, placed by fxAnchor(spec, build).
//
// Exports: FAMILIES, MATERIALS, GRADES, CONDITIONS, DECOR, ENGRAVINGS, HILTS, GRIPS, GEMS (the pick lists),
//   normalSword(spec), swordKey(spec), describeSword(spec), randomSword(rnd),
//   swordParts(spec, o)            -> { defs, markup, ... } in the weapon frame,
//   swordAloneSvg(spec)            -> the sword alone (a figure-like file, #sprite, for the game renderer),
//   heldSvg(folkSvgText, folk, spec, o) -> the plain person (js/folk.js) holding it,
//   fxAnchor(spec, build, o)       -> { line: [[x0,y0],[x1,y1]], point: [x,y], ... } in the 220-box figure frame.
// The blade engine is shared with js/gear-daggers.js (BLADES).
import { shade, light, dice } from './folk.js';

// ---------------------------------------------------------------- small helpers
const f = (v) => String(Math.round(v * 100) / 100);
const hx = (c) => { c = c.replace('#', ''); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255); };
const to = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a, b, t) => { const p = hx(a), q = hx(b); return to(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
const INK = '#2B2230';
const area = (pts) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a; };
const cw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts); // clockwise on screen (y down), so paths in one d are a union
const poly = (pts) => 'M ' + cw(pts).map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
function blob(ptsIn, t = 1) { // a closed smooth curve through the points (Catmull-Rom), clockwise
  const pts = cw(ptsIn), n = pts.length; let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
const circ = (cx, cy, r) => `M ${f(cx)} ${f(cy - r)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx)} ${f(cy + r)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx)} ${f(cy - r)} Z`;
const circCCW = (cx, cy, r) => `M ${f(cx)} ${f(cy - r)} A ${f(r)} ${f(r)} 0 1 0 ${f(cx)} ${f(cy + r)} A ${f(r)} ${f(r)} 0 1 0 ${f(cx)} ${f(cy - r)} Z`;
const ell = (cx, cy, rx, ry) => `M ${f(cx)} ${f(cy - ry)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx)} ${f(cy + ry)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx)} ${f(cy - ry)} Z`;
function rr(cx, cy, w, h, r) {
  const x = cx - w / 2, y = cy - h / 2; r = Math.min(r, w / 2, h / 2);
  return `M ${f(x + r)} ${f(y)} H ${f(x + w - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)} V ${f(y + h - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)} H ${f(x + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)} V ${f(y + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)} Z`;
}
// a strip along a spine, half-width wAt(u) (u 0..1), its ends rounded; clockwise
function ribbonPts(spine, wAt) {
  const n = spine.length, L = [], R = [];
  spine.forEach(([x, y], i) => {
    const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, n - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = wAt(i / (n - 1)); L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]);
  });
  return L.concat(R.reverse());
}
const ribbon = (spine, wAt, t = 0.9) => blob(ribbonPts(spine, wAt), t);
const qcurve = (p0, p1, p2, n = 11) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]]; });
const lerpKeys = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b] = keys[i]; return t1 === t0 ? b : a + (b - a) * (t - t0) / (t1 - t0); }
  return keys[keys.length - 1][1];
};
const hash = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const line = (pts, col, w, op = 1) => `<path d="M ${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ')}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ''}/>`;
const rot = ([x, y], deg) => { const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [x * c - y * s, x * s + y * c]; };

// ---------------------------------------------------------------- colours (the heroes' own where they have them)
// blade materials: the fill's lit and far ends, the dark half laid over the +x facet and how strong, the pale middle
// line (polished metal only: the Paladin's), and what it does to the shape
export const MATERIALS = {
  steel: { name: 'Steel', top: '#E3E7ED', bot: '#A9B2C0', half: '#6F7A8E', halfOp: 0.5, ridge: '#F4F6FA', ridgeOp: 0.55 },  // the Paladin's blade
  iron: { name: 'Iron', top: '#BCC1C9', bot: '#868D99', half: '#4F5664', halfOp: 0.5 },                                       // matte: no line
  bronze: { name: 'Bronze', top: '#F6CB86', bot: '#C88A44', half: '#8A4F1E', halfOp: 0.45, ridge: '#FFEBC4', ridgeOp: 0.45 },
  silver: { name: 'Silver', top: '#F4F7FB', bot: '#C3CBD7', half: '#8790A2', halfOp: 0.42, ridge: '#FFFFFF', ridgeOp: 0.6 },
  gold: { name: 'Gold', top: '#F9CB5C', bot: '#E09A2E', half: '#A86A16', halfOp: 0.5, ridge: '#FFF0C4', ridgeOp: 0.5 },    // the heroes' gold
  dark: { name: 'Blackened steel', top: '#7D778C', bot: '#4C4759', half: '#221E2C', halfOp: 0.5, ridge: '#B3ADC6', ridgeOp: 0.35 },
  bone: { name: 'Bone', top: '#F1E7CF', bot: '#CDBB95', half: '#8E7855', halfOp: 0.38, rough: 0.5 },                         // matte, the edge a little uneven
  obsidian: { name: 'Obsidian', top: '#5B5072', bot: '#2F2941', half: '#16121E', halfOp: 0.5, knap: true },                  // knapped edges (a shape change)
  crystal: { name: 'Crystal', top: '#D2F4FB', bot: '#82CFE4', half: '#3A93AE', halfOp: 0.45 },                                // one clean form, its facets are the halves
  flint: { name: 'Flint', top: '#E9DFCB', bot: '#B9A886', half: '#7E6C52', halfOp: 0.42, knap: true },
  wood: { name: 'Wood', top: '#CC9A63', bot: '#9C6A3A', half: '#6B4222', halfOp: 0.32, grain: true, round: true },
};
// hilt metals: the heroes' soft fill (light, far) and their side shade
export const HILTS = {
  gold: { name: 'Gold', top: '#F9CB5C', bot: '#E09A2E', side: '#A86A16' },          // every approved sword hero's guard
  brass: { name: 'Brass', top: '#EFC16A', bot: '#C98F35', side: '#8E5E1A' },
  iron: { name: 'Iron', top: '#A9AFB8', bot: '#7A818C', side: '#4A5160' },
  steel: { name: 'Steel', top: '#D6DCE4', bot: '#99A2B0', side: '#5E6878' },
  silver: { name: 'Silver', top: '#EEF1F6', bot: '#B9C1CD', side: '#7C8698' },
  bronze: { name: 'Bronze', top: '#E2A462', bot: '#AE6C34', side: '#6E3C18' },
  black: { name: 'Black iron', top: '#6E6A7A', bot: '#45414F', side: '#1E1B26' },
  wood: { name: 'Wood', top: '#B98450', bot: '#8A5A30', side: '#5A3618' },
  bone: { name: 'Bone', top: '#F1E7CF', bot: '#CDBB95', side: '#8E7855' },
};
export const GRIPS = { leather: '#6E4222', dark: '#5A2E1E', red: '#8A3232', blue: '#33467A', black: '#33303C', rag: '#B9A47C', cord: '#2F3240', wood: '#8A5A30', white: '#E6DECD' };
export const GEMS = { ruby: '#D2423E', sapphire: '#3A6FD8', emerald: '#2EA868', amber: '#F0A23A', amethyst: '#9B5BD6', onyx: '#3A3546' }; // ruby: the Dame's
export const GRADES = { crude: { name: 'Crude', g: 0 }, plain: { name: 'Plain', g: 1 }, fine: { name: 'Fine', g: 2 }, master: { name: 'Masterwork', g: 3 }, legend: { name: 'Legendary', g: 4 } };
export const CONDITIONS = { new: { name: 'New' }, chipped: { name: 'Chipped' }, notched: { name: 'Battle-notched' }, rusted: { name: 'Rusted' }, cracked: { name: 'Cracked' }, broken: { name: 'Broken' }, hilt: { name: 'Hilt only' } };
export const DECOR = { fuller: 'Fuller', engraved: 'Etched', inlay: 'Gold inlay', gem: 'Gem in the guard', wrapped: 'Wrapped grip', hamon: 'Temper line' };
export const ENGRAVINGS = { vine: 'Vine', waves: 'Waves', chevron: 'Chevrons', stars: 'Moon and stars', flames: 'Flames', knot: 'Knotwork', runes: 'Runes' };

// ---------------------------------------------------------------- the paint kit (defs collector)
let KITS = 0;
export class Kit {
  constructor() { this.p = 'b' + (++KITS).toString(36) + '_'; this.defs = []; this.n = 0; this.cache = new Map(); }
  id(k) { return this.p + k + (++this.n); }
  // the heroes' soft fill: lit at the top left, darker to the far end
  fill(top, bot) { const key = 'f' + top + bot; if (!this.cache.has(key)) { const i = this.id('g'); this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient>`); this.cache.set(key, i); } return `url(#${this.cache.get(key)})`; }
  // the heroes' side shade: clear on the left, the dark colour on the right
  side(c, op = 0.5) { const key = 's' + c + op; if (!this.cache.has(key)) { const i = this.id('g'); this.defs.push(`<linearGradient id="${i}" x1="0.45" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}" stop-opacity="${op}"/></linearGradient>`); this.cache.set(key, i); } return `url(#${this.cache.get(key)})`; }
  path(d, rule) { const i = this.id('p'); this.defs.push(`<path id="${i}" d="${d}"${rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : ''}/>`); return i; }
  clip(ids, rule) { const i = this.id('c'); this.defs.push(`<clipPath id="${i}">${ids.map((x) => `<use href="#${x}"${rule ? ` clip-rule="${rule}"` : ''}/>`).join('')}</clipPath>`); return i; }
}
// a part in the heroes' manner: its contact shadow on what is under it (clipped to those), the fill, the side shade,
// then paint clipped inside it
function part(K, d, o) {
  const pid = K.path(d, o.rule);
  let s = '';
  if (o.shadowOn && o.shadowOn.length) s += `<g clip-path="url(#${K.clip(o.shadowOn)})"><use href="#${pid}" transform="translate(${f(o.sx || 0)} ${f(o.sy ?? 3)})" fill="${INK}" opacity="${o.sop || 0.3}"/></g>`;
  s += `<use href="#${pid}" fill="${o.fill}"/>`;
  if (o.side) s += `<use href="#${pid}" fill="${o.side}"/>`;
  if (o.paint) s += `<g clip-path="url(#${K.clip([pid], o.rule)})">${o.paint}</g>`;
  return { id: pid, svg: s };
}

// ---------------------------------------------------------------- the blade
// B: { len, prof: [[t, wl, wr?]...] half-widths (left = -x, right = +x), bend (the point's sideways shift, a curve),
//      hook: [t0, R, phiMax] (a khopesh), wave: [t0, t1, amp, period] (a flamberge), tip: 'point' | 'round' | 'square',
//      b0 (where it leaves the guard), mods: { cut, notches, wobble, knap, saw } }
function spineOf(B) {
  const b0 = B.b0, len = B.len;
  if (B.hook) {
    const [t0, R, phiMax] = B.hook, y1 = len * t0, arc = len - y1;
    return (s) => { if (s <= y1) return [0, b0 + s]; const phi = Math.min(phiMax, (s - y1) / arc * phiMax); return [R - R * Math.cos(phi), b0 + y1 + R * Math.sin(phi)]; };
  }
  const bend = B.bend || 0, wave = B.wave;
  return (s) => {
    const t = s / len; let x = bend * t * t;
    if (wave) { const [a, b, amp, per] = wave; if (t > a && t < b) { const env = Math.min(1, (t - a) / 0.05, (b - t) / 0.08); x += amp * env * Math.sin(2 * Math.PI * (s - a * len) / per); } }
    return [x, b0 + s];
  };
}
export function bladeGeom(B) {
  const len = B.len, sp = spineOf(B), N = Math.max(40, Math.round(len / 1.1)), m = B.mods || {};
  const kl = B.prof.map((k) => [k[0], k[1]]), kr = B.prof.map((k) => [k[0], k.length > 2 ? k[2] : k[1]]);
  const cut = m.cut ?? 1;
  const at = (t) => {
    const s = t * len, p = sp(s), q = sp(Math.min(len, s + 0.6)), r0 = sp(Math.max(0, s - 0.6));
    let tx = q[0] - r0[0], ty = q[1] - r0[1]; const d = Math.hypot(tx, ty) || 1; tx /= d; ty /= d;
    let wl = lerpKeys(kl, t), wr = lerpKeys(kr, t);
    if (B.tip === 'round') { const u0 = 0.86; if (t > u0) { const k = Math.sqrt(Math.max(0, 1 - ((t - u0) / (1 - u0)) ** 2)); wl *= k; wr *= k; } }
    // (a notch takes never more than half the edge's width: a thin blade notched deeper turns to a chain)
    for (const [tn, side, depth, width] of m.notches || []) { const dd = Math.abs(t - tn) * len; if (dd < width / 2) { const k = Math.min(depth, 0.5 * (side < 0 ? wl : wr)) * Math.sqrt(1 - (2 * dd / width) ** 2); if (side < 0) wl -= k; else wr -= k; } }
    if (m.wobble) { wl += m.wobble(t, -1); wr += m.wobble(t, 1); }
    if (m.knap && t < 0.97) { const per = m.knap, u = (s % per) / per, dip = 1.3 * (1 - Math.sin(Math.PI * u)); wl = Math.max(1, wl - dip * Math.min(1, wl / 4)); const u2 = ((s + per / 2) % per) / per; wr = Math.max(1, wr - 1.3 * (1 - Math.sin(Math.PI * u2)) * Math.min(1, wr / 4)); }
    if (m.saw) { const [a, b, per, dep, side] = m.saw; if (t > a && t < b) { const u = (s % per) / per, k = dep * u; if (side > 0) wr += k - dep * 0.5; else wl += k - dep * 0.5; } }
    return { p, tan: [tx, ty], n: [-ty, tx], wl: Math.max(0, wl), wr: Math.max(0, wr), t };
  };
  const L = [], R = [], S = [], ts = [];
  const nMax = Math.round(N * cut);
  for (let i = 0; i <= nMax; i++) { const t = Math.min(cut, i / N), a = at(t); ts.push(t); S.push(a.p); L.push([a.p[0] + a.n[0] * a.wl, a.p[1] + a.n[1] * a.wl]); R.push([a.p[0] - a.n[0] * a.wr, a.p[1] - a.n[1] * a.wr]); }
  // the end: the point (the edges meet), a square end, or a snapped end (a jagged break across, a shape not a line)
  let end = [];
  if (cut < 1) {
    const a = at(cut), jag = m.jag || [0.3, -0.5, 0.45, -0.2], n = jag.length + 1;
    for (let j = n - 1; j >= 1; j--) { const u = -a.wr + (a.wl + a.wr) * j / n; const off = jag[j - 1] * 5; end.push([a.p[0] + a.n[0] * u + a.tan[0] * off, a.p[1] + a.n[1] * u + a.tan[1] * off]); }
    end = end.reverse();
  }
  let outline = L.concat(end.length ? end.slice().reverse() : []).concat(R.slice().reverse());
  // a sharp point is softened to a tiny round (a quadratic through the tip): the game's outline is grown by stamping
  // the shape round a ring, and on a needle point those stamps show as a scalloped tip when drawn large
  if (cut >= 1 && B.tip !== 'square' && B.tip !== 'round') {
    const tip = S[S.length - 1], D = B.tipSoft ?? 3.2, far = (p) => Math.hypot(p[0] - tip[0], p[1] - tip[1]) > D;
    let i = L.length - 1; while (i > 0 && !far(L[i])) i--;
    let j = R.length - 1; while (j > 0 && !far(R[j])) j--;
    const a = L[i], b = R[j], curve = []; for (let k = 1; k < 8; k++) { const u = k / 8; curve.push([(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * tip[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * tip[1] + u * u * b[1]]); }
    outline = L.slice(0, i + 1).concat(curve).concat(R.slice(0, j + 1).reverse());
  }
  // (end points run from the right edge to the left; outline goes down the left edge, so the break is walked left to right)
  const tipPt = cut < 1 ? at(cut).p : S[S.length - 1];
  return { L, R, S, ts, at, outline, tipPt, len, cut, end };
}

// the blade drawn: fill, flat paint (it darkens with the facet), the dark half, the groove, the pale line, cracks
function drawBlade(K, G, mat, opt) {
  const M = MATERIALS[mat];
  let d = poly(G.outline);
  if (opt.hole) d += ' ' + circCCW(opt.hole[0], opt.hole[1], opt.hole[2]);
  const pid = K.path(d, opt.hole ? 'evenodd' : null);
  const half = 'M ' + G.S.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' L ' + (G.end.length ? G.end.slice().reverse() : []).concat(G.R.slice().reverse()).map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
  let paint = (opt.paint || '');
  paint += `<path d="${half}" fill="${M.half}" opacity="${M.halfOp}"/>`;
  paint += opt.over || '';
  if (M.ridge && opt.ridge !== false && G.cut > 0.25) {
    const i0 = Math.round(G.S.length * 0.06), i1 = Math.round(G.S.length * (G.cut < 1 ? 1 : 0.9));
    paint += line(G.S.slice(i0, i1), M.ridge, opt.ridgeW || 2.4, M.ridgeOp);
  }
  paint += opt.top || '';
  const s = `<use href="#${pid}" fill="${K.fill(M.top, M.bot)}"/><g clip-path="url(#${K.clip([pid], opt.hole ? 'evenodd' : null)})">${paint}</g>`;
  return { id: pid, svg: s };
}

// flat paint along the blade: pts given as (u, v) with u 0..1 down the painted stretch, v -1..1 across it
function bladeMap(G, ta, tb, wk = 0.62) {
  return (u, v) => { const t = ta + (tb - ta) * u, a = G.at(t), w = (v < 0 ? a.wl : a.wr) * wk; return [a.p[0] - a.n[0] * v * w, a.p[1] - a.n[1] * v * w]; };
}
// an engraving (etched: a dark tone; inlay: gold), flat shapes in the middle of the blade
function engraving(G, kind, col, op, ta, tb) {
  const P = bladeMap(G, ta, tb, 0.72), out = [], len = G.len * (tb - ta), mid = G.at((ta + tb) / 2), wMid = Math.min(mid.wl, mid.wr);
  const sw = Math.max(2.2, Math.min(3.4, wMid * 0.27)); // the stroke: as bold as the blade allows (it must read)
  const strip = (pts, w = sw) => out.push(`<path d="${blob(ribbonPts(pts, () => w / 2), 0.9)}" fill="${col}" opacity="${op}"/>`);
  const shape = (pts, t = 0.9) => out.push(`<path d="${blob(pts, t)}" fill="${col}" opacity="${op}"/>`);
  const n = (k) => Math.max(2, Math.round(len / k));
  switch (kind) {
    case 'vine': { // a stem winding down the blade, a broad leaf at each turn
      const k = n(22), st = []; for (let i = 0; i <= 48; i++) { const u = i / 48; st.push(P(u, 0.42 * Math.sin(u * Math.PI * k))); }
      strip(st);
      for (let j = 0; j < k; j++) { const u = (j + 0.5) / k, sd = j % 2 ? -1 : 1, du = 0.5 / k; shape([P(u - du * 0.15, 0.4 * sd), P(u + du * 0.35, 1.0 * sd), P(u + du * 0.95, 1.05 * sd), P(u + du * 0.5, 0.55 * sd)], 0.95); }
      break;
    }
    case 'waves': for (const v0 of [-0.45, 0.45]) { const st = []; for (let i = 0; i <= 50; i++) { const u = i / 50; st.push(P(u, v0 + 0.3 * Math.sin(u * Math.PI * 2 * n(26)))); } strip(st); } break;
    case 'knot': for (const ph of [0, Math.PI]) { const st = []; for (let i = 0; i <= 50; i++) { const u = i / 50; st.push(P(u, 0.7 * Math.sin(u * Math.PI * 2 * n(30) + ph))); } strip(st); } break;
    case 'chevron': { const k = n(13); for (let j = 0; j < k; j++) { const u = (j + 0.2) / k, du = 0.5 / k; shape([P(u, -0.95), P(u + du, 0), P(u, 0.95), P(u + du * 0.6, 0.95), P(u + du * 1.6, 0), P(u + du * 0.6, -0.95)], 0.4); } break; }
    case 'stars': { // a crescent moon by the guard, big four-point stars down the blade
      const c = P(0.1, 0), r = Math.max(3.6, wMid * 0.6);
      out.push(`<path d="${circ(c[0], c[1], r)} ${circCCW(c[0] + r * 0.5, c[1] - r * 0.05, r * 0.85)}" fill="${col}" opacity="${op}" fill-rule="evenodd"/>`);
      const k = Math.max(2, n(18)); for (let j = 0; j < k; j++) { const p = P(0.34 + 0.6 * j / Math.max(1, k - 1), j % 2 ? 0.3 : -0.3), s2 = Math.max(3, wMid * 0.5); out.push(`<path d="${poly([[p[0], p[1] - s2], [p[0] + s2 * 0.26, p[1] - s2 * 0.26], [p[0] + s2, p[1]], [p[0] + s2 * 0.26, p[1] + s2 * 0.26], [p[0], p[1] + s2], [p[0] - s2 * 0.26, p[1] + s2 * 0.26], [p[0] - s2, p[1]], [p[0] - s2 * 0.26, p[1] - s2 * 0.26]])}" fill="${col}" opacity="${op}"/>`); }
      break;
    }
    case 'flames': { // three big tongues rising from the guard toward the point (painted, not burning)
      for (const [v0, h, w] of [[-0.6, 0.55, 0.3], [0, 0.95, 0.36], [0.6, 0.68, 0.3]]) shape([P(0, v0 - w), P(h * 0.35, v0 - w * 1.05), P(h * 0.7, v0 - w * 0.35), P(h, v0 + w * 0.5), P(h * 0.72, v0 + w * 0.55), P(h * 0.36, v0 + w * 1.05), P(0, v0 + w)], 0.6);
      break;
    }
    case 'runes': { // a row of angular marks standing across the blade (made-up, not letters)
      const glyphs = [[[[0, -0.7], [0, 0.7]], [[0, -0.15], [0.7, -0.6]], [[0, 0.25], [0.7, -0.2]]], [[[0.35, -0.7], [0.35, 0.7]], [[0.35, 0.05], [0, -0.6]], [[0.35, 0.05], [0.7, -0.6]]],
        [[[0, -0.7], [0, 0.7]], [[0, -0.7], [0.65, -0.3], [0, 0.05], [0.7, 0.7]]], [[[0.35, -0.7], [0.75, 0], [0.35, 0.7], [-0.05, 0], [0.35, -0.7]]], [[[0, 0.7], [0.35, -0.7], [0.7, 0.7]], [[0.12, 0.2], [0.58, 0.2]]]];
      const k = n(14); for (let j = 0; j < k; j++) { const gl = glyphs[(j * 3 + 1) % glyphs.length], u0 = (j + 0.2) / k, du = 0.6 / k; for (const seg of gl) strip(seg.map(([a, v]) => P(u0 + a * du, v)), sw * 0.9); }
      break;
    }
  }
  return out.join('');
}

// ---------------------------------------------------------------- the pick lists: families
// len: blade length; prof: half-width keys; hold: whose grip (HOLDS); hands: 1 or 2; guard: style; span: the guard's
// half-span; grip: [back end, front end] of the grip; gy, b0: the guard's middle and where the blade leaves it (the
// Paladin's 12.5 and 16, the Samurai's 22 and 26); pr: the pommel's size; from: the hero it was lifted from
export const FAMILIES = {
  arming: { name: 'Arming sword', len: 60, prof: [[0, 14.5], [0.68, 13], [1, 0]], hold: 'paladin', hands: 1, guard: 'cross', span: 26, grip: [-30, 10], pr: 7.5, from: 'the Paladin' },
  long: { name: 'Longsword', len: 72, prof: [[0, 11.5], [0.74, 10], [1, 0]], hold: 'paladin', hands: 1, guard: 'cross', span: 25, grip: [-38, 10], pr: 7, from: 'the Paladin\'s, longer and narrower, a hand-and-a-half grip' },
  broad: { name: 'Broadsword', len: 62, prof: [[0, 18.5], [0.74, 17.5], [1, 0]], hold: 'paladin', hands: 1, guard: 'cross', span: 30, grip: [-30, 10], pr: 8, from: 'the Paladin\'s, wider' },
  short: { name: 'Short sword', len: 48, prof: [[0, 8], [0.25, 7.6], [0.7, 9.2], [1, 0]], hold: 'gladiator', hands: 1, guard: 'bar', span: 13, grip: [-14, 9], pr: 6.5, from: 'the Gladiator\'s gladius' },
  leaf: { name: 'Leaf blade', len: 58, prof: [[0, 9], [0.28, 11], [0.52, 14.8], [0.66, 14.4], [0.86, 8.5], [1, 0]], hold: 'dame', hands: 1, guard: 'crescent', span: 26, grip: [-30, 10], pr: 7.5, from: 'the Dame' },
  falchion: { name: 'Falchion', len: 56, prof: [[0, 9, 9], [0.6, 15.5, 9], [0.84, 13, 8], [1, 0, 0]], bend: 2, hold: 'pirate', hands: 1, guard: 'cross', span: 20, grip: [-24, 9], pr: 7, from: 'the Pirate\'s hold' },
  cutlass: { name: 'Cutlass', len: 60, prof: [[0, 9.5], [0.55, 11], [0.82, 9], [1, 0]], bend: 11, hold: 'pirate', hands: 1, guard: 'bow', span: 16, grip: [-24, 9], pr: 0, from: 'the Pirate' },
  sabre: { name: 'Sabre', len: 72, prof: [[0, 6.4, 6.4], [0.6, 7.2, 6.4], [0.84, 7.8, 6], [0.94, 5, 3.2], [1, 0, 0]], bend: 22, bowW: 3.4, // (round 25, lane p25-gear: wider toward the point and a stronger curve, a bolder knuckle bow: the rapier, sabre and katana read apart at game size)
            hold: 'pirate', hands: 1, guard: 'bow', span: 14, grip: [-26, 9], pr: 0, from: 'the Pirate\'s, longer and thinner' },
  scimitar: { name: 'Scimitar', len: 62, prof: [[0, 6.5, 6.5], [0.5, 10.5, 7.5], [0.82, 12.5, 7], [1, 0, 0]], bend: 17, hold: 'pirate', hands: 1, guard: 'cross', down: 6, span: 15, grip: [-24, 9], pr: 6.5 },
  katana: { name: 'Katana', len: 66, prof: [[0, 5.2], [0.9, 4.9], [1, 0, 1.4]], bend: -7, // (p25-gear: a touch broader and more curved than the rapier's needle)
            hold: 'samurai', hands: 1, guard: 'disc', span: 12, grip: [-24, 16], gy: 22, b0: 26, pr: 0, gripStyle: 'cord', hamon: 2, hilt: 'black', gripCol: 'white', from: 'the Samurai' },
  rapier: { name: 'Rapier', len: 86, prof: [[0, 3.9], [0.9, 2.9], [1, 0]], hold: 'paladin', hands: 1, guard: 'swept', span: 23, grip: [-28, 10], pr: 7.5 }, // (p25-gear: a longer, thinner needle under a wider gold cross)
  // (round 25, lane p25-gear: round 24's khopesh was an even-width hook that read as a cane; now a narrow neck opens
  // into a broad sickle crescent, the belly on the outside of the curve, tapering to a sharp point)
  khopesh: { name: 'Khopesh', len: 72, prof: [[0, 4.2, 4.2], [0.2, 4.4, 4.4], [0.3, 8, 4.6], [0.48, 15, 4.8], [0.66, 15.5, 4.4], [0.82, 11, 3.2], [0.93, 5, 1.6], [1, 0, 0]], hook: [0.22, 23, 2.05], tipSoft: 2.2, hold: 'paladin', hands: 1, guard: 'bar', span: 11, grip: [-28, 9], pr: 6.5, material: 'bronze' },
  great: { name: 'Greatsword', len: 66, prof: [[0, 14], [0.66, 13], [1, 0]], hold: 'oldguard', hands: 2, guard: 'cross', span: 33, grip: [-47, 10], pr: 7.5, from: 'the Old Guard' },
  claymore: { name: 'Claymore', len: 70, prof: [[0, 11], [0.78, 9.6], [1, 0]], hold: 'oldguard', hands: 2, guard: 'vee', span: 28, grip: [-47, 10], pr: 7.5 },
  flamberge: { name: 'Flamberge', len: 74, prof: [[0, 6.5], [0.12, 6.5], [0.13, 10.5], [0.84, 9], [1, 0]], wave: [0.14, 0.86, 2.3, 21], lugs: 0.12, hold: 'oldguard', hands: 2, guard: 'cross', span: 32, grip: [-47, 10], pr: 7.5 },
  practice: { name: 'Wooden practice sword', len: 54, prof: [[0, 8], [1, 7.5]], tip: 'round', hold: 'paladin', hands: 1, guard: 'cross', span: 17, grip: [-28, 10], pr: 6.5, material: 'wood', hilt: 'wood', gripCol: 'rag' },
};

// ---------------------------------------------------------------- how the heroes hold them (the average build's place)
// x, y: the weapon frame's origin (the fist) in the 220 box; a: its turn; layer: 'under' (before #body: passes under the
// shoulder) or 'over' (after #body, the Old Guard's); native: the hand the hero holds it in ('l': the Dame, the Pirate);
// held in the other hand it is the exact mirror, shading too (the round 5 rule, the Shade's and Twinfang's arm-r)
export const HOLDS = {
  paladin: { x: 154, y: 142, a: 37, layer: 'under', who: 'Paladin' },
  dame: { x: 50, y: 145, a: -34, layer: 'under', native: 'l', who: 'Dame' },
  gladiator: { x: 152, y: 136, a: 12, layer: 'under', who: 'Gladiator' },
  pirate: { x: 50, y: 142, a: -14, layer: 'under', native: 'l', who: 'Pirate' },
  samurai: { x: 157, y: 124, a: 6, layer: 'under', who: 'Samurai' }, // (10 lower than his: the plain person has no shoulder plates, and the tsuba, where the grades show, must clear the shoulder)
  oldguard: { x: 94, y: 161, a: 50, layer: 'over', two: true, who: 'Old Guard' },
  // daggers (js/gear-daggers.js)
  bandit: { x: 166, y: 134, a: 18, layer: 'under', who: 'Bandit' },
  twinfang: { x: 40, y: 144, a: 2, layer: 'under', native: 'l', who: 'Twinfang' },
  shade: { x: 76, y: 151, a: -34, layer: 'over', native: 'l', who: 'Shade' }, // (drawn after #body on the plain person: its bigger head would hide the fists that show under the Shade's chin)
};
// the plain person's builds (js/folk.js bodyOf): half-width of the shoulders, their middle, the fist's size, the scale
export const BUILDS = {
  average: { hw: 74, cy: 108, hand: [24, 21] }, skinny: { hw: 65, cy: 104, hand: [20, 18] }, fat: { hw: 84, cy: 112, hand: [26, 23], belly: true },
  brute: { hw: 97, cy: 108, hand: [31, 27] }, feminine: { hw: 63, cy: 104, hand: [21, 19] }, old: { hw: 67, cy: 96, hand: [22, 20] }, young: { hw: 62, cy: 108, hand: [20, 18] },
};
const LONG_BEARDS = ['long', 'full', 'forked', 'braided'];
const buildOf = (build) => { const name = typeof build === 'string' ? build : (build && build.body) || 'average'; return { name, ...(BUILDS[name] || BUILDS.average) }; };

// ---------------------------------------------------------------- spec
export const SWORD_BASE = { family: 'arming', grade: 'plain', condition: 'new', decor: [], engrave: 'vine' };
export function normalSword(spec = {}) {
  const s = { ...SWORD_BASE, ...spec };
  if (!FAMILIES[s.family]) s.family = SWORD_BASE.family;
  const F = FAMILIES[s.family];
  if (!GRADES[s.grade]) s.grade = 'plain';
  const g = GRADES[s.grade].g;
  if (!MATERIALS[s.material]) s.material = F.material || (g === 0 ? 'iron' : 'steel');
  if (!CONDITIONS[s.condition]) s.condition = 'new';
  if (!ENGRAVINGS[s.engrave]) s.engrave = 'vine';
  s.decor = (Array.isArray(s.decor) ? s.decor : []).filter((d) => DECOR[d]);
  if (!HILTS[s.hilt]) s.hilt = F.hilt || (s.material === 'bone' ? 'bone' : s.material === 'wood' ? 'wood' : g === 0 ? 'iron' : (s.material === 'dark' || s.material === 'bronze' || s.material === 'gold') ? 'black' : 'gold');
  if (!GRIPS[s.grip]) s.grip = F.gripCol || (g === 0 ? 'rag' : F.gripStyle === 'cord' ? 'cord' : g >= 3 ? 'dark' : 'leather');
  if (!GEMS[s.gem]) s.gem = 'ruby';
  if (s.side !== 'l') s.side = 'r';
  return s;
}
export const swordKey = (spec) => { const s = normalSword(spec); return [s.family, s.material, s.grade, s.condition, s.engrave, s.hilt, s.grip, s.gem, s.side].join('.') + '.' + s.decor.join('+'); };
export const describeSword = (spec) => {
  const s = normalSword(spec), bits = [];
  if (s.condition !== 'new') bits.push(CONDITIONS[s.condition].name.toLowerCase());
  bits.push(GRADES[s.grade].name.toLowerCase());
  if (s.material !== 'steel') bits.push(MATERIALS[s.material].name.toLowerCase());
  bits.push(FAMILIES[s.family].name.toLowerCase());
  let t = bits.join(' ');
  if (s.decor.length) t += ', ' + s.decor.map((d) => d === 'engraved' || d === 'inlay' ? `${DECOR[d].toLowerCase()} (${ENGRAVINGS[s.engrave].toLowerCase()})` : DECOR[d].toLowerCase()).join(', ');
  return t;
};

// ---------------------------------------------------------------- guards (one moulded shape each: pieces that join are one path)
function guardPath(S, F, g, gy, bw) {
  const span = F.span * [0.88, 1, 1.04, 1.1, 1.18][g], st = F.guard;
  const bar = (sp, th, sag = 3.5, ends = 0) => ribbon(qcurve([-sp, gy + ends], [0, gy - sag], [sp, gy + ends]), (u) => th * (0.85 + 0.3 * Math.sin(Math.PI * u)));
  if (g === 0 && st !== 'disc') { // crude: a lumpy bar of iron (lashed on: painted cord)
    const sp = span * 0.92;
    return { d: blob([[-sp, gy - 3.2], [-sp * 0.35, gy - 4.4], [sp * 0.4, gy - 3.8], [sp, gy - 2.8], [sp * 1.03, gy + 3.4], [sp * 0.3, gy + 4.4], [-sp * 0.45, gy + 3.6], [-sp * 1.02, gy + 3]], 0.7), span: sp, lash: true };
  }
  if (st === 'cross' || st === 'bar') {
    const dn = F.down || 0, th = st === 'bar' ? 4 : 4.2;
    if (st === 'bar') { const w = span * 2 * [1, 1, 1.08, 1.16, 1.26][g]; let d = rr(0, gy, w, 7.5, 3); if (g >= 2) d += ' ' + circ(-w / 2, gy, 4.6) + ' ' + circ(w / 2, gy, 4.6); if (g >= 3) d += ' ' + blob([[-6, gy], [6, gy], [0, gy + 11]], 0.7); if (g >= 4) d += ' ' + blob([[-w / 2 - 3, gy - 2], [-w / 2 + 2, gy - 9], [-w / 2 + 7, gy - 2]], 0.8) + ' ' + blob([[w / 2 + 3, gy - 2], [w / 2 - 2, gy - 9], [w / 2 - 7, gy - 2]], 0.8); return { d, span: w / 2 }; }
    if (g === 1) return { d: bar(span, th, 3.5, dn), span };                                                      // the Paladin's bar
    if (g === 2) return { d: bar(span, 3.6, 3.5, dn) + ' ' + circ(-span, gy + dn, 5) + ' ' + circ(span, gy + dn, 5), span };     // ball ends
    if (g === 3) { // quillons that curve toward the blade, a langet down onto it: one form
      // (round 25, lane p25-gear: the quillons curled toward the point and showed as a C under the fist; now they run
      // straight out and flare into broad flat ends, the langet down onto the blade, one form)
      const sp = span * 1.02, half = (sd) => [[sd * 7, gy - 4.2], [sd * sp * 0.55, gy - 2.7], [sd * (sp - 1), gy - 6.2], [sd * (sp + 1.6), gy - 5.6], [sd * (sp + 2), gy + 1 + dn], [sd * (sp + 0.6), gy + 6.4 + dn], [sd * (sp - 2), gy + 6 + dn], [sd * sp * 0.55, gy + 2.9 + dn * 0.5], [sd * 8.5, gy + 4.5]];
      const R = half(1), Lh = half(-1).reverse();
      return { d: blob([...R.slice(0, -1), [9, gy + 5], [0, gy + 15], [-9, gy + 5], ...Lh.slice(1), [0, gy - 4.8]], 0.55), span: sp + 2 };
    }
    // legendary: wings that broaden outward and curl toward the point, a round housing for the gem and a crest down
    // onto the blade, all one moulded piece (the designer: gold pieces are part of the rim, never separate)
    const sp = span, W = [[-sp * 1.06, gy + 9.5], [-sp * 0.86, gy - 2.5], [-sp * 0.45, gy - 5], [-8, gy - 7], [0, gy - 8.6], [8, gy - 7], [sp * 0.45, gy - 5], [sp * 0.86, gy - 2.5], [sp * 1.06, gy + 9.5],
      [sp * 0.74, gy + 5.2], [sp * 0.36, gy + 4.4], [8.5, gy + 6.5], [4, gy + 13], [0, gy + 21], [-4, gy + 13], [-8.5, gy + 6.5], [-sp * 0.36, gy + 4.4], [-sp * 0.74, gy + 5.2]];
    return { d: blob(W, 0.8), span, gem: [0, gy, 4.6] };
  }
  if (st === 'crescent') { // the Dame's guard: a crescent whose horns curve toward the point
    const k = span / 26;
    let d = `M 0 ${f(gy - 5.5)} C ${f(10 * k)} ${f(gy - 5.5)} ${f(21 * k)} ${f(gy - 5)} ${f(26 * k)} ${f(gy + 6.5)} C ${f(20 * k)} ${f(gy + 3)} ${f(10 * k)} ${f(gy + 3.5)} 0 ${f(gy + 4.5)} C ${f(-10 * k)} ${f(gy + 3.5)} ${f(-20 * k)} ${f(gy + 3)} ${f(-26 * k)} ${f(gy + 6.5)} C ${f(-21 * k)} ${f(gy - 5)} ${f(-10 * k)} ${f(gy - 5.5)} 0 ${f(gy - 5.5)} Z`;
    if (g >= 2) d += ' ' + circ(-26 * k, gy + 6.5, 3.6) + ' ' + circ(26 * k, gy + 6.5, 3.6);
    if (g >= 3) d += ' ' + blob([[-7, gy], [7, gy], [0, gy + 13]], 0.7);
    if (g >= 4) d += ' ' + blob([[-9, gy - 3], [-4, gy - 11], [0, gy - 5], [4, gy - 11], [9, gy - 3]], 0.7);
    return { d, span, gem: g >= 1 ? [0, gy, 4.2] : null };
  }
  if (st === 'vee') { // claymore: arms angled toward the blade, ending in four-lobed knots
    const fw = 12, th = g >= 3 ? 4 : 3.5;
    let d = ribbon([[-span, gy + fw], [-span * 0.5, gy + fw * 0.35], [0, gy - 2.5]], (u) => th - 0.5 + u * 0.8) + ' ' + ribbon([[0, gy - 2.5], [span * 0.5, gy + fw * 0.35], [span, gy + fw]], (u) => th + 0.3 - u * 0.8) + ' ' + rr(0, gy, 14, 9, 3.5);
    if (g >= 2) for (const sd of [-1, 1]) { const cx = sd * (span + 1), cy = gy + fw + 2, r = 2.9; d += ' ' + circ(cx - r, cy, r) + ' ' + circ(cx + r, cy, r) + ' ' + circ(cx, cy - r, r) + ' ' + circ(cx, cy + r, r); }
    if (g >= 3) d += ' ' + blob([[-6, gy], [6, gy], [0, gy + 15]], 0.7);
    if (g >= 4) d += ' ' + blob([[-7, gy - 3], [-12, gy - 10], [0, gy - 6], [12, gy - 10], [7, gy - 3]], 0.7);
    return { d, span, gem: g >= 4 ? [0, gy + 1, 3.6] : null };
  }
  if (st === 'disc') { // a tsuba seen from above: a flat oval across the grip (the Samurai's 12 x 5.5)
    const rx = [12, 14, 15, 16, 17.5][g], ry = [5.4, 6.4, 6.7, 7.1, 7.7][g]; // (p25-gear: each step 2 wider, so the dark tsuba shows past the shoulder)
    if (g <= 2) return { d: g === 0 ? rr(0, gy, rx * 2, ry * 1.8, 2) : ell(0, gy, rx, ry), span: rx, band: g >= 1 };
    const p = []; const lobes = g === 3 ? 4 : 8; for (let i = 0; i < 48; i++) { const a = i / 48 * 2 * Math.PI, r = 1 + (g === 3 ? 0.09 : 0.06) * Math.cos(lobes * a); p.push([Math.cos(a) * rx * r, gy + Math.sin(a) * ry * r]); }
    return { d: blob(p, 1), span: rx, band: true };
  }
  if (st === 'swept') { // a rapier from above: thin quillons, rings, a cup; bars that sweep back round the fist are drawn apart (sweep)
    let d = ribbon([[-span, gy + (g >= 2 ? 3 : 0)], [0, gy - 1], [span, gy - (g >= 2 ? 3 : 0)]], () => 3); // (p25-gear: 2.4 to 3, the gold cross reads at game size)
    if (g >= 2) d += ' ' + circ(-span, gy + 3, 3.3) + ' ' + circ(span, gy - 3, 3.3);
    if (g >= 1) d += ' ' + ell(8.5, gy + 5, 7, 6) ;
    if (g >= 2) d += ' ' + ell(-8.5, gy + 5, 7, 6);
    if (g >= 3) d += ' ' + ell(0, gy + 4.5, g >= 4 ? 14 : 12, g >= 4 ? 8 : 7);
    return { d, span, rings: g >= 1 && g < 3 ? [[8.5, gy + 5, 3.8], ...(g >= 2 ? [[-8.5, gy + 5, 3.8]] : [])] : [], gem: g >= 4 ? [0, gy + 4, 3.6] : null };
  }
  if (st === 'bow') { // a bar and a knuckle bow round the outside of the fist (the Pirate's), a shell as the grade rises
    let d = ribbon([[-span * 0.8, gy + 1.5], [0, gy - 1.5], [span, gy]], (u) => 3.2 + u * 0.5);
    if (g >= 2) d += ' ' + circ(-span * 0.8, gy + 1.5, 3.4);
    if (g >= 3) d += ' ' + ell(4, gy + 2.5, g >= 4 ? 14 : 12, g >= 4 ? 9 : 7.5);
    if (g >= 4) d += ' ' + blob([[-6, gy], [6, gy], [0, gy + 12]], 0.7);
    return { d, span, bow: true };
  }
  return { d: bar(span, 4.2), span };
}
// the knuckle bow / swept bars: from the guard round the outside (+x, the knuckles' side) of the fist to the pommel end
function bowPath(F, g, gy, gripEnd) {
  const bars = [];
  const bow = (x0, y0, bulge, x1, w) => ribbon(qcurve([x0, y0], [bulge, (y0 + gripEnd) / 2], [x1, gripEnd + 3]), () => w);
  if (F.guard === 'bow') { bars.push(bow(F.span * 0.92, gy, 19, 5, F.bowW || 2.4)); if (g >= 4) bars.push(bow(F.span * 0.55, gy + 1, 15, 3.5, 2)); }
  if (F.guard === 'swept' && g >= 3) { bars.push(bow(F.span * 0.4, gy, 17, 4, 2.1)); if (g >= 4) bars.push(bow(F.span * 0.8, gy + 2, 22, 5, 2)); }
  return bars.join(' ');
}
function pommelPath(g, y, R) {
  switch (g) {
    case 'cap': return rr(0, y + R * 0.3, R * 1.9, R * 1.2, R * 0.45);                                                           // a flat end cap
    case 'knob': return ell(0, y, R * 1.05, R * 0.9);
    case 0: return blob([[-4.5, y - 3.4], [0.5, y - 5.4], [4.8, y - 2.2], [4.2, y + 3.2], [-0.6, y + 4.3], [-5, y + 2]], 0.9); // a lump
    case 1: return circ(0, y, R);                                                                                               // the Paladin's ball
    case 2: return ell(0, y, R * 1.22, R * 0.72);                                                                                // a disc
    case 3: { const p = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * 2 * Math.PI; p.push([Math.cos(a) * R * 1.1, y + Math.sin(a) * R * 1.1]); } return poly(p); } // faceted
    default: { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * 2 * Math.PI, r = i % 2 ? R * 0.92 : R * 1.32; p.push([Math.cos(a) * r, y + Math.sin(a) * r]); } return blob(p, 0.6); } // a crown
  }
}
const FIST = 'M -4.5 -13.5 L 5.3 -13.5 Q 7.9 -13.5 7.9 -10.5 A 3.52 3.52 0 0 1 7.9 -5.25 A 3.52 3.52 0 0 1 7.9 0 A 3.52 3.52 0 0 1 7.9 5.25 A 3.52 3.52 0 0 1 7.9 10.5 Q 7.9 13.5 5.3 13.5 L -4.5 13.5 Q -10.5 13.5 -10.5 7.5 L -10.5 -7.5 Q -10.5 -13.5 -4.5 -13.5 Z'; // the Paladin's fistR
export const fistPath = (k = 1, dy = 0) => { const P = (x, y) => `${f(x * k)} ${f(y * k + dy)}`, r = f(3.52 * k), A = (x, y) => `A ${r} ${r} 0 0 1 ${P(x, y)}`;
  return `M ${P(-4.5, -13.5)} L ${P(5.3, -13.5)} Q ${P(7.9, -13.5)} ${P(7.9, -10.5)} ${A(7.9, -5.25)} ${A(7.9, 0)} ${A(7.9, 5.25)} ${A(7.9, 10.5)} Q ${P(7.9, 13.5)} ${P(5.3, 13.5)} L ${P(-4.5, 13.5)} Q ${P(-10.5, 13.5)} ${P(-10.5, 7.5)} L ${P(-10.5, -7.5)} Q ${P(-10.5, -13.5)} ${P(-4.5, -13.5)} Z`; };

// ---------------------------------------------------------------- condition and decoration as shape and paint
function bladeSpec(S, F, rnd) {
  const g = GRADES[S.grade].g, M = MATERIALS[S.material];
  const B = { len: F.len * (g === 0 ? 0.94 : g === 4 ? 1.04 : 1), prof: F.prof.map((k) => k.slice()), bend: F.bend, hook: F.hook, wave: F.wave, tip: F.tip, b0: F.b0 ?? 16, mods: {} };
  if (M.round) B.tip = 'round';
  if (g === 3 && !F.wave && F.prof[0][1] > 7) { // masterwork: a narrow ricasso at the blade's base, then the blade proper
    const w0 = B.prof[0][1], wr0 = B.prof[0].length > 2 ? B.prof[0][2] : w0;
    B.prof = [[0, w0 * 0.62, wr0 * 0.62], [0.1, w0 * 0.62, wr0 * 0.62], [0.115, w0, wr0], ...B.prof.slice(1)];
  }
  const m = B.mods;
  if (g === 0 || M.rough) { const ph = Array.from({ length: 6 }, () => rnd() * 6.28), amp = g === 0 ? 1.1 : 0.6; m.wobble = (t, sd) => amp * (Math.sin(t * 9 + ph[sd > 0 ? 0 : 1]) * 0.6 + Math.sin(t * 23 + ph[sd > 0 ? 2 : 3]) * 0.4) * Math.min(1, (1 - t) * 6); }
  if (M.knap) m.knap = 6.5;
  const c = S.condition;
  if (c === 'chipped') m.notches = [[0.38 + rnd() * 0.08, -1, 4.2, 8.5], [0.62 + rnd() * 0.08, 1, 3.6, 7.5], [0.8, -1, 2.6, 6]];
  if (c === 'notched') { m.notches = []; for (let i = 0; i < 7; i++) m.notches.push([0.15 + 0.7 * (i + 0.2 + rnd() * 0.5) / 7, i % 2 ? 1 : -1, 2.6 + rnd() * 1.4, 4 + rnd() * 1.5]); }
  if (c === 'rusted') { m.notches = []; for (let i = 0; i < 5; i++) m.notches.push([0.2 + 0.7 * rnd(), rnd() < 0.5 ? -1 : 1, 1.4 + rnd(), 5 + rnd() * 3]); }
  if (c === 'broken') { m.cut = 0.5 + rnd() * 0.08; m.jag = [0.6, -0.5, 0.9, -0.1]; }
  if (c === 'hilt') { m.cut = 0.09; m.jag = [0.5, -0.4, 0.3]; }
  return B;
}
function bladePaint(K, S, F, G, rnd) {
  const g = GRADES[S.grade].g, M = MATERIALS[S.material], ta = (g === 3 && !F.wave && F.prof[0][1] > 7) ? 0.15 : 0.06, tb = Math.min(G.cut - 0.04, 0.8); // (paint starts past a masterwork's narrow root)
  let paint = '', over = '', top = '';
  const dk = shade(M.bot, 0.55, 1.05);
  // wood grain: two long darker lines (flat, low)
  if (M.grain) for (const v of [-0.45, 0.35]) { const P = bladeMap(G, 0.05, G.cut - 0.06, 0.9), pts = []; for (let i = 0; i <= 20; i++) pts.push(P(i / 20, v + 0.08 * Math.sin(i * 0.9 + v * 9))); paint += line(pts, M.half, 1.4, 0.35); }
  // the temper line (katana): the edge side a paler band with a wavy edge, flat
  if ((S.decor.includes('hamon') || (F.hamon != null && g >= F.hamon)) && G.cut > 0.3) {
    const pts = [], edge = [];
    for (let i = 0; i <= 40; i++) { const t = 0.03 + (G.cut - 0.06) * i / 40, a = G.at(t), w = a.wr * (0.08 + 0.42 * (0.5 + 0.5 * Math.sin(t * G.len / 3.2))); pts.push([a.p[0] - a.n[0] * (a.wr - w), a.p[1] - a.n[1] * (a.wr - w)]); edge.push([a.p[0] - a.n[0] * (a.wr + 2), a.p[1] - a.n[1] * (a.wr + 2)]); } // (along the dark facet's edge, where a pale band shows)
    paint += `<path d="${'M ' + pts.concat(edge.reverse()).map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z'}" fill="#FFFFFF" opacity="0.6"/>`;
  }
  if (tb - ta > 0.15) {
    if (S.decor.includes('engraved')) paint += engraving(G, S.engrave, mix(M.bot, INK, 0.55), 0.55, ta, tb);
    if (S.decor.includes('inlay')) paint += engraving(G, S.engrave, '#EDB43E', 1, ta, tb);
  }
  // rust: eaten in from the edges (a band along each edge, its inner side ragged) and a couple of patches; flat paint,
  // so the dark facet darkens it too. Bronze goes green.
  if (S.condition === 'rusted') {
    const rc = S.material === 'bronze' ? '#4E9A7C' : '#A3603A', ph = rnd() * 6;
    for (const sd of [-1, 1]) {
      const outer = [], inner = [];
      for (let i = 0; i <= 30; i++) { const t = 0.04 + (G.cut - 0.05) * i / 30, a = G.at(t), w = sd < 0 ? a.wl : a.wr, depth = w * (0.22 + 0.2 * Math.max(0, Math.sin(t * 13 + ph + sd * 2)) + 0.1 * Math.sin(t * 31 + ph));
        outer.push([a.p[0] - a.n[0] * sd * (w + 2), a.p[1] - a.n[1] * sd * (w + 2)]); inner.push([a.p[0] - a.n[0] * sd * (w - depth), a.p[1] - a.n[1] * sd * (w - depth)]); }
      paint += `<path d="${'M ' + outer.concat(inner.reverse()).map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z'}" fill="${rc}" opacity="0.62"/>`;
    }
    for (const t of [0.3 + rnd() * 0.1, 0.62 + rnd() * 0.1]) { const a = G.at(Math.min(t, G.cut - 0.1)), r = Math.min(a.wl, a.wr) * 0.4, p = []; for (let j = 0; j < 7; j++) { const an = j / 7 * 2 * Math.PI; p.push([a.p[0] + Math.cos(an) * r * (0.8 + rnd() * 0.4) * 1.3, a.p[1] + Math.sin(an) * r * (0.8 + rnd() * 0.4)]); } paint += `<path d="${blob(p, 0.9)}" fill="${rc}" opacity="0.5"/>`; }
  }
  // the fuller: a groove down the middle (the Old Guard's), every fine-and-up blade wide enough for one
  const minW = Math.min(G.at(0.3).wl, G.at(0.3).wr);
  if ((S.decor.includes('fuller') || g >= 2) && minW >= 6 && G.cut > 0.3 && !M.round && !M.knap && !S.decor.includes('engraved') && !S.decor.includes('inlay') && !F.wave) {
    const fl = [], t1 = Math.min(0.7, G.cut - 0.05); for (let i = 0; i <= 24; i++) fl.push(G.at(0.07 + (t1 - 0.07) * i / 24).p);
    const fw = Math.max(1.8, Math.min(3, minW * 0.2));
    paint += `<path d="${blob(ribbonPts(fl, () => fw), 0.9)}" fill="${mix(M.bot, M.half, 0.45)}" opacity="0.75"/>`;
  }
  // a crack: one dark line in from an edge, kinked where it crosses the ridge (it follows the two facets); no light
  // second line, no offshoots (the designer on the cracked shield)
  if (S.condition === 'cracked' && G.cut > 0.5) {
    const a = G.at(0.5), b = G.at(0.57), c = G.at(0.6);
    const pts = [[a.p[0] + a.n[0] * (a.wl + 1), a.p[1] + a.n[1] * (a.wl + 1)], [a.p[0] + a.n[0] * a.wl * 0.4 + a.tan[0] * 3.5, a.p[1] + a.n[1] * a.wl * 0.4 + a.tan[1] * 3.5], [b.p[0], b.p[1]], [c.p[0] - c.n[0] * c.wr * 0.75, c.p[1] - c.n[1] * c.wr * 0.75]];
    top += line(pts, INK, 2.3, 0.62);
  }
  return { paint, over, top };
}

// ---------------------------------------------------------------- the sword in its own frame
// o.fists: 0, 1 or 2 (two: the back fist 29 behind the front one, the Old Guard's); o.hand: the fist's size [w, h]
export function swordParts(specIn, o = {}) { const S = normalSword(specIn); return weaponParts(S, FAMILIES[S.family], swordKey(S), o); }
// any blade (a sword here, a dagger from js/gear-daggers.js): S a normalised spec, F its family, key for its dice
export function weaponParts(S, F, key, o = {}) {
  const g = GRADES[S.grade].g;
  const rnd = dice(hash(key));
  const K = new Kit();
  const gy = F.gy ?? 12.5;
  const H = HILTS[S.hilt], gripCol = GRIPS[S.grip], gem = GEMS[S.gem];
  const B = bladeSpec(S, F, rnd), G = bladeGeom(B);
  let m = '';
  // 1. the blade, and what is painted on it
  const pp = bladePaint(K, S, F, G, rnd);
  const hole = F.hole && G.cut > F.hole[0] + 0.05 ? (() => { const a = G.at(F.hole[0]); return [a.p[0] + (F.hole[1] || 0), a.p[1], F.hole[2] || 3.2]; })() : null;
  const blade = drawBlade(K, G, S.material, { ...pp, hole });
  m += blade.svg;
  const under = [blade.id];
  // the flamberge's lugs: two little spurs at the blade's base, part of the blade (same fill)
  if (F.lugs && G.cut > F.lugs + 0.02) { const a = G.at(F.lugs), M = MATERIALS[S.material]; const d = blob([[a.p[0] - 6, a.p[1] - 1.5], [a.p[0] - 13.5, a.p[1] - 3], [a.p[0] - 12.5, a.p[1] + 2.2], [a.p[0] - 6, a.p[1] + 3.2]], 0.8) + ' ' + blob([[a.p[0] + 6, a.p[1] - 1.5], [a.p[0] + 13.5, a.p[1] - 3], [a.p[0] + 12.5, a.p[1] + 2.2], [a.p[0] + 6, a.p[1] + 3.2]], 0.8); const P = part(K, d, { fill: K.fill(M.top, M.bot), side: K.side(M.half, M.halfOp), shadowOn: under, sy: 2.5 }); m += P.svg; under.push(P.id); }
  // 2. the grip (and its wrap), the pommel
  const [g0, g1] = F.grip, gw = F.gw || (F.hands === 2 ? 10 : 9);
  let gripPaint = '';
  const wrapped = S.decor.includes('wrapped') || F.gripStyle === 'cord' || F.gripStyle === 'bound' || g === 0;
  if (wrapped) { const cord = F.gripStyle === 'cord' && !S.decor.includes('wrapped'), lum = hx(gripCol).reduce((a, b) => a + b) / 3, wc = cord ? (lum > 0.5 ? '#2F3240' : '#E6DCC6') : g === 0 ? shade(gripCol, 0.62) : light(gripCol, 1.4); for (let y = g0 + 1; y < g1; y += 7) gripPaint += `<path d="M ${f(-gw)} ${f(y)} L ${f(gw)} ${f(y + 5)}" stroke="${wc}" stroke-width="${cord ? 3 : 2.6}" opacity="${cord ? 0.95 : 0.8}"/>`; } // (the Samurai's cord: dark bands over a pale grip)
  const grip = part(K, rr(0, (g0 + g1) / 2, gw, g1 - g0, 3.2), { fill: F.gripStyle === 'cord' ? K.fill(light(gripCol, 1.25), gripCol) : gripCol, paint: gripPaint });
  m += grip.svg;
  let pommelAt = null;
  if (F.pommel === 'ring') { const R = F.pr || 6, py = g0 - R + 1.5; const P = part(K, circ(0, py, R) + ' ' + circCCW(0, py, R * 0.55), { fill: K.fill(H.top, H.bot), side: K.side(H.side, 0.5), rule: 'evenodd' }); m += P.svg; pommelAt = [0, py]; }
  else if (F.pr) { const R = F.pr, py = g0 - (g === 2 ? R * 0.3 : R * 0.25); const P = part(K, pommelPath(F.pommel ?? g, py, R), { fill: K.fill(H.top, H.bot), side: K.side(H.side, 0.5) }); m += P.svg; pommelAt = [0, py]; }
  else if (F.gripStyle === 'cord') { const P = part(K, rr(0, g0 + 1, gw + 1.6, 6, 2.6), { fill: K.fill(H.top, H.bot), side: K.side(H.side, 0.5) }); m += P.svg; } // the katana's end cap
  // 3. the guard: its shadow falls on the blade; then the knuckle bow / swept bars
  const gd = F.guard === 'none' ? null : guardPath(S, F, g, gy, G.at(0).wl);
  let gPaint = '', guard = null;
  if (gd) {
    if (gd.lash) gPaint += `<path d="M -4.5 ${f(gy - 6)} L 4.5 ${f(gy + 6)} M 4.5 ${f(gy - 6)} L -4.5 ${f(gy + 6)}" stroke="${shade(GRIPS.rag, 0.7)}" stroke-width="3" />`;
    if (gd.band) gPaint += `<rect x="-20" y="${f(gy - 1.5)}" width="40" height="2.5" fill="#F2B53A"/>`; // (the Samurai's gold line across his dark tsuba)
    guard = part(K, gd.d, { fill: K.fill(H.top, H.bot), side: K.side(H.side, 0.5), shadowOn: under, sy: F.gsy || 4, paint: gPaint, rule: gd.rings && gd.rings.length ? 'evenodd' : null });
    m += guard.svg;
  }
  // the katana's collar where the blade leaves the tsuba (the Samurai's gold line)
  if (F.gripStyle === 'cord' && G.cut > 0.06) { const P = part(K, rr(0, (F.b0 ?? 16) + 2.5, 10.5, 6, 2), { fill: K.fill('#F9CB5C', '#E09A2E'), side: K.side('#A86A16', 0.5), shadowOn: [blade.id], sy: 2 }); m += P.svg; }
  const bow = bowPath(F, g, gy, g0);
  if (bow) { const P = part(K, bow, { fill: K.fill(H.top, H.bot), side: K.side(H.side, 0.5) }); m += P.svg; }
  // a gem set in the guard (legendary, or the decor): flat, a darker right half, the Dame's small light dot
  let gemAt = null;
  const gp = (gd && gd.gem) || (S.decor.includes('gem') && F.guard !== 'disc' ? [0, gy, 3.8] : null);
  if (gp && (g >= 4 || S.decor.includes('gem'))) { const [x, y, r] = gp; m += `<circle cx="${f(x)}" cy="${f(y + 1.4)}" r="${f(r)}" fill="${INK}" opacity="0.3"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${gem}"/><path d="M ${f(x)} ${f(y - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + r)} Z" fill="${shade(gem, 0.6)}" opacity="0.45"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.3)}" r="${f(r * 0.33)}" fill="${light(gem, 1.6)}" opacity="0.9"/>`; gemAt = [x, y]; }
  // 4. the fist(s): the Paladin's fistR, its shadow on the guard and blade
  const kf = o.hand ? Math.sqrt(o.hand[0] * o.hand[1] / (24 * 21)) : 1;
  const fists = o.fists || 0;
  if (fists >= 2) { const P = part(K, fistPath(kf, -29), { fill: 'url(#gHand)', shadowOn: [grip.id], sy: 3 }); m += P.svg; }
  if (fists >= 1) { const P = part(K, fistPath(kf, 0), { fill: 'url(#gHand)', shadowOn: [guard && guard.id, blade.id, grip.id].filter(Boolean), sy: 3 }); m += P.svg; }
  const sil = [blade.id, guard && guard.id, grip.id].filter(Boolean);
  return { defs: K.defs.join('\n'), markup: m, spec: S, F, G, gy, gemAt, pommelAt, sil, back: g0 - (F.pr || 3) * 1.3, tip: G.tipPt, guardPt: [0, gy] };
}

// ---------------------------------------------------------------- holding it: where the fist goes, and the turn
// The hero's place for the average build, moved with the build's shoulders; the turn grows from the hero's until the
// point stays inside the 220 box (a long blade turns in further, as the long-bladed heroes do).
const BOX = { x0: -6, x1: 206, y1: 207 };
export function holdOf(holdName, build, reachPts, side = 'r', o = {}) {
  const Hd = HOLDS[holdName], b = buildOf(build), nat = Hd.native || 'r', sg = nat === 'l' ? -1 : 1;
  let x = Hd.x + sg * (b.hw - 74) * (Hd.two ? 0.25 : 0.9), y = Hd.y + (b.cy - 108) * (Hd.two ? 0.6 : 1);
  if (Hd.two && b.belly) y += 8;
  let a = Hd.a + sg * (o.turn || 0);
  const fits = (aa) => reachPts.every((p) => { const [rx, ry] = rot(p, aa); const X = x + rx, Y = y + ry; return Y <= BOX.y1 && X >= BOX.x0 && X <= BOX.x1; });
  if (!o.fixed) for (let i = 0; i < 60 && !fits(a); i++) a += sg;
  return { x, y, a, layer: Hd.layer, two: !!Hd.two, hold: holdName, mirror: side !== nat, side };
}
const toFig = (h, p) => { const [rx, ry] = rot(p, h.a); const X = h.x + rx, Y = h.y + ry; return h.mirror ? [200 - X, Y] : [X, Y]; };
// how a folk figure is changed so it holds weapons. arms: [{ side, hold, parts }] (parts from swordParts / daggerParts);
// the arm group goes before #body (passes under the shoulder) or after it (the Old Guard's), a two-hand hold takes both
// hands (no #arm-l). Over the weapon, where it comes out from under them, the shoulders and the head lay their shadow
// (the Paladin's pcWpn).
export function composeHeld(folkSvgText, folk, arms, o = {}) {
  let svg = folkSvgText;
  const beardOver = typeof folk === 'object' && folk && LONG_BEARDS.includes(folk.beard);
  const b = buildOf(folk);
  const grab = (id) => { const m = svg.match(new RegExp(`<g id="${id}"([^>]*)>[\\s\\S]*?\\n</g>\\n`)); return m; };
  const defs = [];
  const shadowClips = [];
  for (const A of arms) {
    const id = A.side === 'l' ? 'arm-l' : 'arm-r', g = grab(id);
    if (!g) throw new Error('folk figure without ' + id);
    const attrs = g[1], tAttr = (attrs.match(/ transform="([^"]*)"/) || [])[1] || '';
    const h = A.hold, P = A.parts;
    let pivot = (attrs.match(/data-pivot="([^"]*)"/) || [])[1];
    if (h.two) { const mid = toFig(h, [0, -14.5]); pivot = `${f(mid[0])} ${f(mid[1])}`; }
    const inner = `<g transform="translate(${f(h.x)} ${f(h.y)}) rotate(${f(h.a)})">\n${P.markup}\n</g>`;
    const wrapped = h.mirror ? `<g transform="matrix(-1 0 0 1 200 0)">${inner}</g>` : inner;
    const over = h.layer === 'over' || (A.side !== 'l' && (beardOver || b.belly) && !o.under);
    const group = `<g id="${id}" data-pivot="${pivot}"${tAttr ? ` transform="${tAttr}"` : ''}><!-- ${A.note || 'held'} -->\n${wrapped}\n</g>\n`;
    svg = svg.replace(g[0], '');
    if (over) { const at = svg.lastIndexOf('</g>\n</svg>'); svg = svg.slice(0, at) + group + svg.slice(at); }
    else svg = svg.replace('<g id="body"', group + '<g id="body"');
    if (h.two) { const gl = grab('arm-l'); if (gl) svg = svg.replace(gl[0], ''); }
    defs.push(P.defs);
    if (!over) { // the weapon's silhouette in the figure's frame, for the body's shadow on it
      const T = (h.mirror ? 'matrix(-1 0 0 1 200 0) ' : '') + `translate(${f(h.x)} ${f(h.y)}) rotate(${f(h.a)})`;
      shadowClips.push(P.sil.map((sid) => `<use href="#${sid}" transform="${T}"/>`).join(''));
    }
  }
  if (shadowClips.length && !o.noBodyShadow) {
    // the shoulders (the first shape the body draws) and the head (the face fill) cast onto the weapon
    const bodyM = svg.match(/<g id="body"[^>]*>\n?([\s\S]*?)\n<\/g>\n/);
    const first = bodyM && bodyM[1].match(/<use href="#(s\d+)"/), head = svg.match(/<use href="#(s\d+)" fill="url\(#gFace\)"/);
    if (first) {
      // (only where the weapon shows: a mask takes out what the shoulders and head cover, or the shadow would show
      // the hidden hilt through them)
      defs.push(`<clipPath id="wpnShadow">${shadowClips.join('')}</clipPath>`);
      defs.push(`<mask id="wpnOut" maskUnits="userSpaceOnUse" x="-40" y="-40" width="280" height="280"><rect x="-40" y="-40" width="280" height="280" fill="#FFFFFF"/><use href="#${first[1]}" fill="#000000"/>${head ? `<use href="#${head[1]}" fill="#000000"/>` : ''}</mask>`);
      const sh = `<g clip-path="url(#wpnShadow)"><g mask="url(#wpnOut)" opacity="0.32"><use href="#${first[1]}" transform="translate(-1 5)" fill="${INK}"/>${head ? `<use href="#${head[1]}" transform="translate(0 5)" fill="${INK}"/>` : ''}</g></g>`;
      // laid on right after the shoulders' own shapes (their fill and side shade), before anything else the body draws
      svg = svg.replace(new RegExp(`(<g id="body"[^>]*>\\n?(?:<g clip-path="url\\(#u\\d+\\)">[^\\n]*?</g>)?<use href="#${first[1]}"[^\\n]*)`), `$1\n${sh}`);
    }
  }
  svg = svg.replace('</defs>', defs.join('\n') + '\n</defs>');
  return svg;
}

// ---------------------------------------------------------------- the plain person holding a sword
export function heldSvg(folkSvgText, folk, swordSpec, o = {}) {
  const S = normalSword(swordSpec), F = FAMILIES[S.family], b = buildOf(folk);
  const probe = swordParts(S, { fists: 0 });
  const h = holdOf(F.hold, folk, [probe.tip, [0, probe.back]], S.side, o);
  const P = swordParts(S, { fists: h.two ? 2 : 1, hand: b.hand });
  const note = h.two ? `a ${F.name.toLowerCase()} in both hands (the Old Guard's hold): drawn after #body, no #arm-l, turning about the fists' middle` : `a ${F.name.toLowerCase()} held as the ${HOLDS[F.hold].who} holds theirs (round 25, lane r25-blades)`;
  return composeHeld(folkSvgText, folk, [{ side: S.side, hold: h, parts: P, note }], o)
    .replace(/<!-- FOLK \(round 19[^>]*-->/, (c) => c + `\n<!-- holding: ${describeSword(S)} (js/gear-swords.js) -->`);
}

// ---------------------------------------------------------------- the anchor for the animated school effects
// In the 220-box figure frame of heldSvg's picture: line = from the guard to the tip along the blade (the fire runs
// along it), point = the gem if the sword has one, else the tip. Also: tip, guard, gem, width (the blade's half-width
// at its base), arm (the arm group it is in: the effect turns with it), pivot (that group's pivot).
export function fxAnchor(spec, build = 'average', o = {}) {
  const S = normalSword(spec), F = FAMILIES[S.family];
  const probe = swordParts(S, { fists: 0 });
  const h = holdOf(F.hold, build, [probe.tip, [0, probe.back]], S.side, o);
  const base = probe.G.at(0).p, tip = probe.tip;
  const line = [toFig(h, base), toFig(h, tip)];
  const gem = probe.gemAt ? toFig(h, probe.gemAt) : null;
  const arm = S.side === 'l' ? 'arm-l' : 'arm-r';
  const pivot = h.two ? toFig(h, [0, -14.5]) : (S.side === 'l' ? [46, 108] : [154, 108]);
  return { line, point: gem || line[1], tip: line[1], guard: toFig(h, probe.guardPt), gem, width: Math.max(probe.G.at(0).wl, probe.G.at(0).wr), arm, pivot, hold: F.hold };
}

// ---------------------------------------------------------------- the sword alone (a file the game renderer reads)
// Lying flat, the point to the right, centred in the 220 box: #sprite > #body, so js/parts.js gives it the game's outline.
export function swordAloneSvg(spec, o = {}) {
  const P = swordParts(spec, { fists: 0 });
  const y0 = P.back, y1 = P.tip[1], mid = (y0 + y1) / 2;
  const T = `translate(${f(100 - (o.dx || 0))} 100) rotate(-90) translate(0 ${f(-mid)})`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- SWORD ALONE (round 25, lane r25-blades; made by js/gear-swords.js): ${describeSword(spec)} -->\n<defs>\n${P.defs}\n</defs>\n<g id="sprite"><g id="body">\n<g transform="${T}">${P.markup}</g>\n</g></g>\n</svg>`;
}

// ---------------------------------------------------------------- a random sword (the caller's dice)
export function randomSword(rnd) {
  const pick = (list) => list[Math.floor(rnd() * list.length) % list.length];
  const weigh = (table) => { let t = 0; for (const k in table) t += table[k]; let r = rnd() * t; for (const k in table) { r -= table[k]; if (r <= 0) return k; } return Object.keys(table)[0]; };
  const s = { family: pick(Object.keys(FAMILIES).filter((k) => k !== 'practice')) };
  s.grade = weigh({ crude: 2, plain: 4, fine: 3, master: 1.5, legend: 0.6 });
  if (!FAMILIES[s.family].material) s.material = weigh({ iron: 3, steel: 5, bronze: 1.2, silver: 0.8, gold: 0.3, bone: 0.5, obsidian: 0.4, crystal: 0.3, dark: 0.8 });
  s.condition = weigh({ new: 8, chipped: 1.5, notched: 1, rusted: 1, cracked: 0.6, broken: 0.5 });
  const d = []; if (rnd() < 0.3) d.push(weigh({ engraved: 3, inlay: 1.5, hamon: s.family === 'katana' ? 4 : 0 }));
  if (rnd() < 0.2) d.push('gem'); if (rnd() < 0.15) d.push('wrapped'); if (rnd() < 0.2) d.push('fuller');
  s.decor = d; s.engrave = pick(Object.keys(ENGRAVINGS));
  return normalSword(s);
}

// the shared engine, for js/gear-daggers.js
export const BLADES = { weaponParts, GRADES, MATERIALS, HILTS, GRIPS, GEMS, CONDITIONS, ENGRAVINGS, HOLDS, f, mix, poly, blob, circ, circCCW, ell, rr, ribbon, ribbonPts, qcurve, lerpKeys, hash, line, rot, Kit, part, bladeGeom, drawBlade, bladeMap, engraving, fistPath, holdOf, composeHeld, toFig, buildOf, INK };
