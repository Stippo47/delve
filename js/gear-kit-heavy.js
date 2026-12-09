// The heavy weapons' drawing kit (round 25, lane r25-heavy). Shared by js/gear-axes.js, js/gear-blunt.js and
// js/gear-polearms.js. No DOM: the same code runs in node and in the browser.
//
// Round 24's three generators each drew in their own way and the designer sent the round's art back ("do it right ...
// compare to already approved work"). This kit draws every heavy weapon the one way the approved heroes do:
//   - a weapon is built in its own frame: the fist that holds it at 0,0, the haft along +y, the head out at +y;
//   - every shape is mapped into the figure's frame BEFORE it is painted, so its light is the screen's top left at any
//     angle (a gradient on a rotated <use> turns with the shape: round 24's tilted light);
//   - the paint is js/folk.js's (the heroes'): one soft top-left-lit fill, a darker right side, a contact shadow cast
//     straight down the screen onto what is under it. No rim streaks, no crescents, no dots of shine. Steel blades
//     alone keep the heroes' ground edge (a wide, soft, lighter band along the cutting edge, as on the Werewolf's
//     hatchet and the Tower's mace), and only where the edge is;
//   - marks on a surface (grain, a painted sign, a crack, rust) are flat paint clipped to the shape they are on;
//   - no effect is baked in: a weapon only reports where an effect would attach (fxAnchor in each module);
//   - holds copy the approved heroes (HOLDS): the heroes' wrapped fist (fistR, knuckles outward) round the grip, the
//     weapon and fist in #arm-r drawn before #body so the haft runs under the shoulder, the shoulders' and head's
//     shadow falling on it where it comes out (the body's contact shadow, handed to the arm by js/parts.js).
import { shade, light, folkSvg } from './folk.js';

export const INK = '#2B2230';
export const D2R = Math.PI / 180;
const f = (v) => String(Math.round(v * 100) / 100);
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function rnd(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hx = (c) => { c = c.replace('#', ''); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255); };
const to = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0')).join('').toUpperCase();
export const mix = (a, b, t) => { const p = hx(a), q = hx(b); return to(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
export { shade, light };

// ---------------------------------------------------------------- outlines (closed point lists, clockwise on screen)
// Every outline here is a list of points; paths are written from them only at the end (M L C Z, absolute), so any
// outline can be mapped through a frame point by point.
const area = (pts) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a; };
export const cw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts);
export const mirrorX = (pts) => pts.map(([x, y]) => [-x, y]);
// a left-right symmetric outline from its right half (points from top to bottom, x >= 0)
export const symm = (half) => cw(half.concat(mirrorX(half.slice().reverse())));
export function ring(cx, cy, rx, ry = rx, n = 32, fn = null, a0 = 0) { return Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2, k = fn ? fn(a, i) : 1; return [cx + Math.sin(a) * rx * k, cy - Math.cos(a) * ry * k]; }); }
// a strip along a spine, half-width w(t), round ends
export function tube(spine, w, cap = 1, n = 0) {
  if (n) { const out = []; for (let i = 0; i < n; i++) { const u = i / (n - 1) * (spine.length - 1), k = Math.min(Math.floor(u), spine.length - 2), t = u - k; out.push([lerp(spine[k][0], spine[k + 1][0], t), lerp(spine[k][1], spine[k + 1][1], t)]); } spine = out; }
  const W = typeof w === 'function' ? w : () => w, m = spine.length, L = [], R = [];
  spine.forEach(([x, y], i) => { const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, m - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ww = W(i / (m - 1)); L.push([x - dy / d * ww, y + dx / d * ww]); R.push([x + dy / d * ww, y - dx / d * ww]); });
  const dir = (i, j) => { const dx = spine[j][0] - spine[i][0], dy = spine[j][1] - spine[i][1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
  const e1 = dir(m - 2, m - 1), e0 = dir(1, 0), w1 = W(1), w0 = W(0), endC = [], startC = [];
  // round ends: a half ellipse (cap = how far it reaches, in widths) from the left side over the end to the right side
  const arc = (c, e, w, from) => { const nl = [-e[1], e[0]], out = []; for (const th of [60, 30, 0, -30, -60]) { const t = th * D2R * from; out.push([c[0] + e[0] * Math.cos(t) * w * cap + nl[0] * Math.sin(t) * w, c[1] + e[1] * Math.cos(t) * w * cap + nl[1] * Math.sin(t) * w]); } return out; };
  if (cap) { endC.push(...arc(spine[m - 1], e1, w1, 1)); startC.push(...arc(spine[0], e0, w0, 1)); }
  return cw([...L, ...endC, ...R.reverse(), ...startC]);
}
// a rounded rectangle as points (the corners as quarter rings)
export function rrect(cx, cy, w, h, r = 3, n = 4) {
  r = Math.min(r, w / 2, h / 2); const x0 = cx - w / 2 + r, x1 = cx + w / 2 - r, y0 = cy - h / 2 + r, y1 = cy + h / 2 - r, out = [];
  const arc = (ox, oy, a0) => { for (let i = 0; i <= n; i++) { const a = (a0 + i / n * 90) * D2R; out.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]); } };
  arc(x1, y0, -90); arc(x1, y1, 0); arc(x0, y1, 90); arc(x0, y0, 180);
  return out;
}
// push each point out along the outline's normal by fn(i, n, p) (lumps, knaps, bites)
export function bump(pts, fn) {
  pts = cw(pts); const n = pts.length;
  return pts.map((p, i) => { const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, k = fn(i, n, p); return [p[0] - dy / d * k, p[1] + dx / d * k]; });
}
// resample a closed outline to about one point every `step` units (so bumps and bites land evenly)
export function resample(pts, step = 2) {
  const out = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(d / step)); for (let j = 0; j < k; j++) out.push([lerp(a[0], b[0], j / k), lerp(a[1], b[1], j / k)]); }
  return out;
}
export const bbox = (pts) => pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
export const qcurve = (p0, p1, p2, n = 9) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]]; });

// smooth (Catmull-Rom) or sharp path text from points; corners: a set of indices kept sharp in a smooth outline
export function pathOf(pts, smooth = true, corners = null, t = 1, round = 1.3) {
  // no knife-sharp corners: the game's ink is grown by stamping the picture round a circle, and a hair-thin point
  // grows a saw-toothed outline at large sizes. Every corner is turned into a tight round (two points close by it).
  const r = round, cut = (i) => { const p = pts[i], a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length], da = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, db = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, ka = Math.min(r, da * 0.4), kb = Math.min(r, db * 0.4);
    return [[p[0] + (a[0] - p[0]) / da * ka, p[1] + (a[1] - p[1]) / da * ka], p, [p[0] + (b[0] - p[0]) / db * kb, p[1] + (b[1] - p[1]) / db * kb]]; };
  if (!smooth) { // straight sides, each corner a tight round (a quadratic about the corner itself)
    const cs = pts.map((_, i) => cut(i)); let d = `M ${f(cs[0][0][0])} ${f(cs[0][0][1])}`;
    cs.forEach(([A, P, B], i) => { if (i) d += ` L ${f(A[0])} ${f(A[1])}`; d += ` Q ${f(P[0])} ${f(P[1])} ${f(B[0])} ${f(B[1])}`; });
    return d + ' Z';
  }
  if (corners && corners.size) { const out = []; pts.forEach((p, i) => { if (corners.has(i)) { const [A, , B] = cut(i); out.push(A, B); } else out.push(p); }); pts = out; corners = null; }
  const n = pts.length; if (!n) return '';
  if (!smooth) return 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
  let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    // handles along the neighbours' direction but only a third of this segment long, so a long side beside a short one
    // never overshoots (plain Catmull-Rom throws a spike there, and the grown ink shows it as a hair)
    const seg = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 3, n1 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1]) || 1, n2 = Math.hypot(p3[0] - p1[0], p3[1] - p1[1]) || 1;
    const k1 = seg / n1 * t, k2 = seg / n2 * t;
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) * k1)} ${f(p1[1] + (p2[1] - p0[1]) * k1)} ${f(p2[0] - (p3[0] - p1[0]) * k2)} ${f(p2[1] - (p3[1] - p1[1]) * k2)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}

// ---------------------------------------------------------------- frames: local (u, v) -> figure (x, y)
// { x, y, a (degrees, as SVG rotate), s (scale), m (1, or -1 to mirror the weapon across its haft) }
export const frame = (x, y, a = 0, s = 1, m = 1) => ({ x, y, a, s, m });
export function mapPt(T, [u, v]) { const c = Math.cos(T.a * D2R), s = Math.sin(T.a * D2R), uu = u * T.m; return [T.x + T.s * (uu * c - v * s), T.y + T.s * (uu * s + v * c)]; }
export const mapPts = (T, pts) => pts.map((p) => mapPt(T, p));
export const matrixOf = (T) => { const c = Math.cos(T.a * D2R), s = Math.sin(T.a * D2R); return `matrix(${f(T.s * c * T.m)} ${f(T.s * s * T.m)} ${f(-T.s * s)} ${f(T.s * c)} ${f(T.x)} ${f(T.y)})`; };
export const compose = (A, B) => { const p = mapPt(A, [B.x, B.y]); return { x: p[0], y: p[1], a: A.a + B.a * A.m, s: A.s * B.s, m: A.m * B.m }; }; // B inside A (mirrors only on A)

// ---------------------------------------------------------------- the paint (js/folk.js's Sprite, for weapons)
export class Pen {
  constructor(pre = 'hw') { this.pre = pre; this.defs = []; this.out = []; this.shapes = []; this.n = 0; this.grads = new Map(); this.names = {}; this.anchor = {}; }
  id(k) { return this.pre + k; }
  // box: [x0, y0, x1, y1] in the figure's frame: one paint over several shapes (a mass, as the heroes' hair), so pieces
  // that are one moulded form (a branch and its stubs, a head and its collar) are lit as one
  grad(c, kind, box = null) {
    const key = c + kind + (box ? box.map((v) => Math.round(v)).join(',') : ''); if (this.grads.has(key)) return this.grads.get(key);
    const i = this.id('g' + (this.grads.size + 1));
    const span = (a, b) => box ? `x1="${f(lerp(box[0], box[2], a[0]))}" y1="${f(lerp(box[1], box[3], a[1]))}" x2="${f(lerp(box[0], box[2], b[0]))}" y2="${f(lerp(box[1], box[3], b[1]))}" gradientUnits="userSpaceOnUse"` : `x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"`;
    if (kind === 'fill') this.defs.push(`<linearGradient id="${i}" ${span([0, 0], [0.3, 1])}><stop offset="0" stop-color="${light(c, 1.1)}"/><stop offset="1" stop-color="${shade(c, 0.86)}"/></linearGradient>`);
    // metal: the heroes' steel runs further, light to dark (#D5DBE4 to #8C95A4 on the Warhelm's hammer)
    else if (kind === 'fillw') this.defs.push(`<linearGradient id="${i}" ${span([0, 0], [0.3, 1])}><stop offset="0" stop-color="${light(c, 1.17)}"/><stop offset="1" stop-color="${shade(c, 0.76)}"/></linearGradient>`);
    else { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" ${span([0.45, 0], [1, 0])}><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.42"/></linearGradient>`); }
    this.grads.set(key, i); return i;
  }
  // d: path text in the figure's frame. o: color | fill; shadow (how far down the screen its contact shadow falls; 0
  // none); on (names of shapes the shadow may fall on; default every shape so far); side; decor (svg in the figure's
  // frame, clipped to the shape); catch (later shadows fall on it); name; sop (shadow opacity)
  shape(d, o = {}) {
    const { color = null, fill = null, shadow = 3, sop = 0.3, side = true, decor = '', on = null, name = null, box = null } = o;
    const sid = this.id('s' + (++this.n));
    this.defs.push(`<path id="${sid}" d="${d}"/>`);
    let s = '';
    const under = on ? on.flatMap((k) => this.names[k] || []).map((id) => this.shapes.find((x) => x === id)).filter(Boolean) : this.shapes;
    if (shadow && under.length) {
      this.defs.push(`<clipPath id="${this.id('u' + this.n)}">${under.map((id) => `<use href="#${id}"/>`).join('')}</clipPath>`);
      s += `<g clip-path="url(#${this.id('u' + this.n)})"><use href="#${sid}" transform="translate(0 ${f(shadow)})" fill="${INK}" opacity="${sop}"/></g>`;
    }
    s += `<use href="#${sid}" fill="${fill || `url(#${this.grad(color, o.wide ? 'fillw' : 'fill', box)})`}"/>`;
    if (side !== false && color) s += `<use href="#${sid}" fill="url(#${this.grad(color, 'side', box)})"/>`;
    if (decor) { this.defs.push(`<clipPath id="${this.id('c' + this.n)}"><use href="#${sid}"/></clipPath>`); s += `<g clip-path="url(#${this.id('c' + this.n)})">${decor}</g>`; }
    if (o.catch !== false) this.shapes.push(sid);
    if (name) (this.names[name] = this.names[name] || []).push(sid);
    this.out.push(s);
    return sid;
  }
  raw(s) { this.out.push(s); }
}

// ---------------------------------------------------------------- materials
// One colour each (the middle of its fill; the paint makes the light and dark). kind says how it is worked, which is
// what changes the SHAPE (knapped stone is chipped round its edge and tied on; cast bronze is thick and rounded; wood
// and bone are tied or pegged; forged iron and steel are thin and true), never only the colour.
export const MATS = {
  wood: { name: 'Wood', kind: 'wood', c: '#B58552' },        // pale ash, the Bearskin's club wood
  oak: { name: 'Dark oak', kind: 'wood', c: '#8A5C36' },     // the Werewolf's haft
  green: { name: 'Green wood', kind: 'wood', c: '#9C8A5A' }, // a fresh-cut branch, bark still on
  bone: { name: 'Bone', kind: 'bone', c: '#E4D7B8' },
  stone: { name: 'Stone', kind: 'stone', c: '#A39D92' },
  flint: { name: 'Flint', kind: 'stone', c: '#8C7E70' },
  obsidian: { name: 'Obsidian', kind: 'stone', c: '#4A4256' },
  copper: { name: 'Copper', kind: 'cast', c: '#C77A4C' },
  bronze: { name: 'Bronze', kind: 'cast', c: '#C9934A' },
  iron: { name: 'Iron', kind: 'forged', c: '#8E95A3' },
  steel: { name: 'Steel', kind: 'forged', c: '#B5BCC9' },     // the heroes' steel (#D0D4DC to #99A3B6)
  black: { name: 'Black iron', kind: 'forged', c: '#5E5D6C' },
  silver: { name: 'Silver', kind: 'forged', c: '#CDD1DA' },
  gold: { name: 'Gold', kind: 'cast', c: '#E2AE3E' },
};
export const HAFTS = { wood: '#B58552', oak: '#8A5C36', dark: '#5E3D26', green: '#9C8A5A', bone: '#E4D7B8', black: '#3E3746', iron: '#7E8594' };
export const CORD = '#C6A770', LEATHER = '#6E4429', LEATHER2 = '#8A5A36';
// the ground edge of a steel blade (as the heroes'): a lighter band, soft, along the edge only
export const EDGE = { steel: '#E2E6EC', silver: '#EEF0F4', iron: null, black: null, bronze: null, copper: null, gold: null };

// a material's colour after wear: rust eats in as flat patches; bronze and copper go green; gold dulls
export const RUST = { iron: '#8C5A3C', steel: '#93603E', black: '#6E4632', bronze: '#5E9A80', copper: '#5E9A80', silver: '#5A5868', gold: '#A8873E' };

// ---------------------------------------------------------------- the fist (the heroes' fistR: knuckles on +x)
export const FIST = [[-4.5, -13.5], [5.3, -13.5], [7.9, -10.5], [9.4, -7.9], [7.9, -5.25], [9.4, -2.6], [7.9, 0], [9.4, 2.6], [7.9, 5.25], [9.4, 7.9], [7.9, 10.5], [5.3, 13.5], [-4.5, 13.5], [-9.2, 12.2], [-10.5, 7.5], [-10.5, -7.5], [-9.2, -12.2]];
export const FIST_CORNERS = new Set([0, 1, 2, 4, 6, 8, 10, 11, 12]);
// (the knuckle bumps between the corners; drawn smooth)

// ---------------------------------------------------------------- reading a folk figure
// where the plain person's right fist is, how big, the shoulders' half-width, and the body's scale (old and young builds)
export function figureInfo(svg) {
  const grp = (id) => { const m = svg.match(new RegExp(`<g id="${id}"([^>]*)>`)); return m ? m[1] : null; };
  const attr = (s, a) => { const m = s && s.match(new RegExp(`${a}="([^"]*)"`)); return m ? m[1] : null; };
  const hr = grp('arm-r'), hl = grp('arm-l');
  const pr = (attr(hr, 'data-pivot') || '154 108').split(/\s+/).map(Number), pl = (attr(hl, 'data-pivot') || '46 108').split(/\s+/).map(Number);
  const T = attr(hr, 'transform');
  const at = (id) => { const i = svg.indexOf(`<g id="${id}"`); const s = svg.slice(i, i + 900); const m = s.match(/href="#(\w+)" transform="translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)"/); if (!m) return null; const dm = svg.match(new RegExp(`<path id="${m[1]}" d="M ([-\\d.]+) ([-\\d.]+)`)); const w = dm ? 2 * (8 - +dm[1]) : 24, h = dm ? -2 * +dm[2] : 21; return { x: +m[2], y: +m[3], a: +m[4], w, h }; };
  const fr = at('arm-r') || { x: 151, y: 143, a: -6, w: 24, h: 21 }, fl = at('arm-l') || { x: 49, y: 148, a: 6, w: 24, h: 21 };
  const sc = T ? +((T.match(/scale\(([\d.]+)\)/) || [])[1] || 1) : 1;
  // the shoulders' half-width: the folk builds' (js/folk.js bodyOf), from where the arms turn
  const hw = { 154: 74, 152: 65, 166: 84, 148: 62 }[pr[0]] || Math.max(62, pr[0] - 80);
  const hwB = pr[0] === 166 ? (fr.w > 28 ? 97 : 84) : hw; // brute and fat share a pivot; the brute's fists are bigger
  const cy = pr[1];
  return { pr, pl, T, sc, fr, fl, hw: hwB, cy, k: Math.sqrt(fr.w * fr.h / 504) };
}

// ---------------------------------------------------------------- putting a weapon in a folk figure's hands
// part: { body: [...layers before the fists], fists: [{ T (local frame of the fist on the weapon), k }], over: [...] }
// layers: { pts, smooth, corners, color, shadow, on, decor (svg in the WEAPON's frame), name, catch, side }
export function paintWeapon(pen, layers, W) {
  const boxes = {}; // a mass's box: every layer with the same mass shares one paint
  for (const L of layers) if (L.mass && L.pts) { const b = bbox(mapPts(W, L.pts)), o = boxes[L.mass]; boxes[L.mass] = o ? [Math.min(o[0], b[0]), Math.min(o[1], b[1]), Math.max(o[2], b[2]), Math.max(o[3], b[3])] : b; }
  for (const L of layers) {
    if (L.raw) { pen.raw(`<g transform="${matrixOf(W)}">${L.raw}</g>`); continue; }
    const pts = mapPts(W, L.pts), d = pathOf(pts, L.smooth !== false, L.corners || null, 1, (L.round || 1.3) * W.s);
    const decor = L.decor ? `<g transform="${matrixOf(W)}">${L.decor}</g>` : '';
    pen.shape(d, { color: L.color, fill: L.fill, shadow: L.shadow ?? 3, sop: L.sop, on: L.on, side: L.side, decor, name: L.name, catch: L.catch, box: L.mass ? boxes[L.mass] : null, wide: L.wide });
  }
}
export function paintFist(pen, W, at, k = 1, shadowOn = null) {
  const T = compose(W, at), pts = mapPts({ ...T, s: T.s * k, m: 1 }, FIST); // (the knuckles stay outward when the weapon is mirrored)
  pen.shape(pathOf(pts, true, null), { fill: 'url(#gHand)', shadow: 3, on: shadowOn, side: false, name: 'fist' });
}
// wield: take a folk figure's SVG and put the weapon in it. build(pen, info) paints the weapon (and its fists) into the
// pen and returns { two (both hands on it: the left fist leaves #arm-l), anchor (figure frame) }.
export function wieldInto(fig, build, pre = 'hw') {
  const info = figureInfo(fig), pen = new Pen(pre);
  const r = build(pen, info) || {};
  // drop the bare right fist (and the left, for two hands) and put the weapon arm before #body
  let svg = fig.replace(/<g id="arm-r"[\s\S]*?(?=<g id="|<\/g>\s*<\/svg>)/, '');
  if (r.two) svg = svg.replace(/<g id="arm-l"[\s\S]*?(?=<g id="|<\/g>\s*<\/svg>)/, '');
  const head = `<g id="arm-r" data-pivot="${info.pr[0]} ${info.pr[1]}"${info.T ? ` transform="${info.T}"` : ''}><!-- ${r.note || 'weapon'} -->` + pen.out.join('') + '</g>\n';
  svg = svg.replace('<g id="body"', head + '<g id="body"');
  // the body's contact shadow on the weapon where it comes out from under the shoulders and the chin
  const bi = svg.indexOf('<g id="body"'), bodyGrp = svg.slice(bi, svg.indexOf('</g>', svg.indexOf('</g>', bi) + 1));
  const ids = [...bodyGrp.matchAll(/<use href="#(s\d+)"(?: transform="[^"]*")? fill="url\(#(g\d+|gFace|gBald|gArm)\)"/g)];
  const sh = ids.length ? ids[0][1] : null, hd = (ids.find((m) => m[2] === 'gFace' || m[2] === 'gBald') || [])[1];
  if (pen.shapes.length) {
    const clip = `<clipPath id="${pre}bodyOn">${pen.shapes.map((id) => `<use href="#${id}"/>`).join('')}</clipPath>`;
    const cast = (sh ? `<use href="#${sh}" transform="translate(1 4)" fill="${INK}" opacity="0.3"/>` : '') + (hd ? `<use href="#${hd}" transform="translate(1 5)" fill="${INK}" opacity="0.3"/>` : '');
    pen.defs.push(clip);
    svg = svg.replace(/(<g id="body"[^>]*>)/, `$1<g clip-path="url(#${pre}bodyOn)">${cast}</g>`);
  }
  svg = svg.replace('</defs>', pen.defs.join('\n') + '\n</defs>');
  return svg;
}
// alone: the weapon by itself in a 220 box, at the size it is held, turned to lie corner to corner
export function aloneSvg(build, note = 'weapon') {
  const pen = new Pen('hw');
  build(pen); // (the builder sizes it: aloneFrame)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- ${note} (round 25, lane r25-heavy; no outline in the file: js/parts.js adds it) -->\n<defs>\n${pen.defs.join('\n')}\n</defs>\n<g id="sprite">\n<g id="body">${pen.out.join('')}</g>\n</g>\n</svg>\n`;
}
// the frame that lays a weapon (its points in its own frame) corner to corner in the 220 box, head up and to the left,
// scaled to fill it (an icon: up to twice its held size)
export function aloneFrame(pts, a = 135, fill = 190, mirror = 1) {
  const T0 = frame(0, 0, a, 1, mirror), q = mapPts(T0, pts), b = bbox(q), k = clamp(fill / Math.max(b[2] - b[0], b[3] - b[1]), 0.5, 2);
  const c = [(b[0] + b[2]) / 2 * k, (b[1] + b[3]) / 2 * k];
  return frame(100 - c[0], 100 - c[1], a, k, mirror);
}
// the figure's scale transform (old and young builds) applied to a point
export function figPt(info, p) { return info.sc !== 1 ? [100 + (p[0] - 100) * info.sc, 104 + (p[1] - 104) * info.sc] : p; }

// ---------------------------------------------------------------- holds, from the approved heroes
// one-handed weapons sit in the right fist at the fist's own spot, the haft running back under the shoulder:
//   club   the Bearskin's (fist 152,149, turned 47)       mace  the Tower's (158,144, 42)
//   flail  the Berserker's (159,146, 40)                   axe   the Werewolf's hatchet (152,136, 16)
//   hammer the Warhelm's, into the right hand (164,141, 14: his is in the left at 36,141, -14)
//   pan    the Chef's (150,128, 30)
// polearms: the Bulwark's spear (fist at the shoulder's outer edge, 190,122, turned 4) and the Harpooner's; the
// Haymaker's fork (turned in toward the middle, 18). Two hands: the Granny's scythe (the shaft in from behind the right
// shoulder, both fists at the right side of the body, the head out in front) and the Digger's spade.
export const HOLDS = {
  club: { a: 47, dx: 1, dy: 6 }, mace: { a: 42, dx: 7, dy: 1 }, flail: { a: 40, dx: 8, dy: 3 }, axe: { a: 16, dx: 1, dy: 0 },
  hammer: { a: 14, dx: 13, dy: -2 }, pan: { a: 30, dx: -1, dy: -15 }, stick: { a: 44, dx: 1, dy: 4 },
};
// the fist of a one-hander: the folk fist's spot (heroes' fists are at the same place for the same build: the fist
// at 151,143 on the average build), moved as the hero's is from the average build's
export function oneHand(info, hold) {
  const H = HOLDS[hold] || HOLDS.club, k = info.k;
  const p = figPt(info, [info.fr.x + H.dx * k, info.fr.y + H.dy * k]);
  return frame(p[0], p[1], H.a, info.sc, 1);
}
// a polearm in one hand: the fist at the shoulder's outer edge (the Bulwark's 190,122 on his wide pauldrons; the
// Harpooner's 165,137), the shaft nearly upright, turned a little in toward the middle
export function poleHand(info, a = 6) {
  const x = Math.min(100 + info.hw + 10 * info.k, 194), y = info.cy + 16 * info.k; // (the brute's wide shoulders: kept inside the box)
  const p = figPt(info, [x, y]);
  return frame(p[0], p[1], a, info.sc, 1);
}
// two hands, the Granny's: the shaft in from behind the right shoulder, both fists at the right side, the head in
// front. a: the shaft's turn; the right (rear) fist at the body's edge, the left a hand's length further down it.
export function twoHand(info, a = 30) {
  const x = Math.min(100 + info.hw - 2 * info.k, 180), y = info.cy + 4 * info.k;
  const p = figPt(info, [x, y]);
  return frame(p[0], p[1], a, info.sc, 1);
}

// Keep a held weapon inside the 220 box: first slide it back through the fist (the Bulwark's "held further back on the
// shaft", a few units), then turn it a few degrees more across the body, as little as needed. pts: every point of the
// weapon in its frame. Returns the frame to paint the weapon with; the fists stay where they were (their own v moves).
export function fitInBox(W, pts, o = {}) {
  const lo = -14, hi = 214, slides = o.slides || [0, -3, -6, -9, -12], turns = o.turns || [0, 3, 6, 9, 12, 15, 18];
  let best = null;
  for (const dt of turns) for (const sl of slides) {
    const T = { ...W, a: W.a + dt * (o.turnSign || 1) }, at = mapPt(T, [0, sl]), F = { ...T, x: at[0], y: at[1] };
    let over = 0; for (const p of pts) { const q = mapPt(F, p); over = Math.max(over, lo - q[0], lo - q[1], q[0] - hi, q[1] - hi); }
    const cost = Math.max(0, over) * 100 + Math.abs(dt) * 1 + Math.abs(sl) * 0.7;
    if (!best || cost < best.cost) best = { cost, F, T, sl, over };
    if (over <= 0 && dt === 0 && sl === 0) return { W: F, fistShift: 0 };
  }
  return { W: best.F, fistShift: -best.sl };
}

export const allPts = (layers) => layers.flatMap((l) => l.pts || []);

// ---------------------------------------------------------------- common pieces, in the weapon's frame
// a haft (round wood) from v0 to v1, half-width w, a little taper; returns a layer
export function haftLayer(v0, v1, w, color, o = {}) {
  const sp = [[0, v0], [0, v1]], taper = o.taper || 0;
  const pts = tube(sp, (t) => w * (1 - taper * t), 1, 3);
  return { pts, color, shadow: o.shadow ?? 2, name: 'haft', decor: o.decor || '', on: o.on };
}
// straight wood grain: two or three thin darker lines along the haft (paint, not a highlight)
export function grain(v0, v1, w, color, seed = 1) {
  const R = rnd(seed), c = shade(color, 0.62), lines = [];
  for (let i = 0; i < (w > 5 ? 2 : 1); i++) { const u = (i ? 0.35 : -0.25) * w + (R() - 0.5) * w * 0.2, a = lerp(v0, v1, 0.1 + R() * 0.2), b = lerp(v0, v1, 0.55 + R() * 0.4); lines.push(`<path d="M ${f(u)} ${f(a)} C ${f(u + (R() - 0.5) * 2)} ${f(lerp(a, b, 0.33))} ${f(u + (R() - 0.5) * 2)} ${f(lerp(a, b, 0.66))} ${f(u)} ${f(b)}" fill="none" stroke="${c}" stroke-width="1.3" stroke-linecap="round" opacity="0.38"/>`); }
  return lines.join('');
}
// a band of cord or leather wrapped round the haft at v (n turns), as layers: one shape, its turns painted on it
export function wrapLayer(v, n, w, color, o = {}) {
  const h = n * (o.turn || 3.2), pts = rrect(0, v, w * 2 + 2.4, h, 2.2);
  const lines = []; for (let i = 1; i < n; i++) { const y = v - h / 2 + i * h / n; lines.push(`<path d="M ${f(-w - 2)} ${f(y + 1.2)} L ${f(w + 2)} ${f(y - 1.2)}" stroke="${shade(color, 0.6)}" stroke-width="1.2" opacity="0.6" fill="none"/>`); }
  return { pts, color, shadow: o.shadow ?? 2, decor: lines.join(''), name: o.name || 'wrap', on: o.on };
}
// a spiral leather grip from v0 to v1 (the turns as slanted bands, one shape, painted)
export function gripLayer(v0, v1, w, color = LEATHER) {
  const pts = rrect(0, (v0 + v1) / 2, w * 2 + 1.6, v1 - v0, 2.5), lines = [];
  for (let y = v0 + 3.5; y < v1 - 1; y += 4.2) lines.push(`<path d="M ${f(-w - 1)} ${f(y + 1.6)} L ${f(w + 1)} ${f(y - 1.6)}" stroke="${shade(color, 0.58)}" stroke-width="1.3" opacity="0.7" fill="none"/>`);
  return { pts, color, shadow: 1.5, decor: lines.join(''), name: 'grip' };
}
// flat painted marks clipped to their shape: rust patches, a crack following the form
export function rustDecor(pts, color, seed = 3, amt = 0.5) {
  const R = rnd(seed), [x0, y0, x1, y1] = bbox(pts), out = [];
  const n = Math.round(3 + amt * 3);
  for (let i = 0; i < n; i++) { const cx = lerp(x0, x1, R()), cy = lerp(y0, y1, R()), r = lerp(4, 8, R()) * (0.6 + amt * 0.6);
    out.push(`<path d="${pathOf(ring(cx, cy, r * (0.8 + R() * 0.4), r * (0.7 + R() * 0.4), 9, (a, j) => 0.8 + 0.35 * Math.sin(j * 2.3 + i)))}" fill="${color}" opacity="0.78"/>`); }
  return out.join('');
}
export function crackDecor(path, color = '#2B2230', w = 1.6) {
  return `<path d="M ${path.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>`;
}
// break an outline across: keep the part with v <= c (Sutherland-Hodgman against the line), the new edge along the
// break turned into a few big jags (a snapped piece, not a saw). flip: keep v >= c instead.
export function breakAt(pts, c, seed = 1, amp = 3.2, flip = false) {
  const inside = (p) => flip ? p[1] >= c : p[1] <= c, out = [], n = pts.length, R = rnd(seed);
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n], ia = inside(a), ib = inside(b);
    if (ia) out.push(a);
    if (ia !== ib) { const t = (c - a[1]) / (b[1] - a[1]), x = [lerp(a[0], b[0], t), c]; out.push(x); if (ia) out.push({ cut: true }); }
  }
  // the straight cut between each leaving point and the next entering one becomes jags
  const res = [];
  for (let i = 0; i < out.length; i++) {
    const p = out[i]; if (!p.cut) { res.push(p); continue; }
    const A = out[i - 1], B = out[(i + 1) % out.length]; if (!B || B.cut) continue;
    const k = Math.max(2, Math.round(Math.abs(B[0] - A[0]) / 7));
    for (let j = 1; j < k; j++) res.push([lerp(A[0], B[0], j / k), c + (j % 2 ? -1 : 1) * amp * (0.6 + R() * 0.6) * (flip ? -1 : 1)]);
  }
  return res;
}
// bites out of an outline (chipped): k notches of depth dep near the given points
export function bite(pts, spots, dep = 3, wid = 4) {
  return bump(resample(pts, 1.5), (i, n, p) => { let k = 0; for (const [sx, sy, dd = dep, ww = wid] of spots) { const d = Math.hypot(p[0] - sx, p[1] - sy); if (d < ww) k -= dd * (1 - d / ww) * (1 - d / ww) * 1.8; } return k; });
}
// a soft lighter band hugging part of an outline (steel's ground edge): the band between the outline and itself
// pulled in by w, over the outline's points from i0 to i1
export function edgeBand(pts, i0, i1, w, color) {
  const n = pts.length, seg = []; for (let i = i0; i !== (i1 + 1) % n; i = (i + 1) % n) seg.push(pts[i]);
  const cen = pts.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]);
  const inner = seg.map((p, j) => { const a = seg[Math.max(j - 1, 0)], b = seg[Math.min(j + 1, seg.length - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, t = Math.sin(Math.PI * (j / (seg.length - 1))) ** 0.6; let nx = dy / d, ny = -dx / d; if (nx * (cen[0] - p[0]) + ny * (cen[1] - p[1]) < 0) { nx = -nx; ny = -ny; } return [p[0] + nx * w * t, p[1] + ny * w * t]; });
  const band = seg.concat(inner.reverse());
  return `<path d="${pathOf(band, true)}" fill="${color}" opacity="0.55"/>`;
}

// ---------------------------------------------------------------- spec helpers shared by the three pools
export const GRADES = ['crude', 'plain', 'good', 'fine', 'master'];
export const GRADE_NAMES = { crude: 'Crude', plain: 'Plain', good: 'Good', fine: 'Fine', master: 'Masterwork' };
export const gradeIx = (g) => typeof g === 'number' ? clamp(Math.round(g), 0, 4) : Math.max(0, GRADES.indexOf(g));
export const CONDITIONS = { sound: 'As new', worn: 'Worn', chipped: 'Chipped', cracked: 'Cracked', rusted: 'Rusted', broken: 'Broken' };
export { folkSvg };
