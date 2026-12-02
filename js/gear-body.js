// Body gear (round 24, lane a24-body). The designer: "Get agents to make BUNCH OF ASSETS. Trying as hard to stay with the
// stuff we have now." This lane's pool is the BODY slot of the planned unit creator (docs/creator22.md, creator22b.md):
// tunics, shirts and vests, aprons, robes, dresses, padded coats, leathers, hides and furs, mail, scale, lamellar,
// brigandine, plate, samurai armour, the gladiator's harness, with pauldrons, collars, cuffs, belts, sashes and pouches
// as parts any of them can take.
//
// How it is built (the folk.js way: layered SVG from code, any mix works, no finished pictures stored):
//   a garment = a SHELL hugging the torso (the body's own shoulder outline grown by `bulk`, its edge cut by `edge`, its
//   surface marked by its material) + optional parts: a HEM (a robe's or gown's skirt showing round the body from
//   above), a COLLAR (round the neck, mostly behind the head), PAULDRONS (on the shoulder tips), STRAPS (sash, baldric,
//   bandolier, apron straps, harness), CUFFS (the sleeve ends at the wrists, on the fists like the Monk's wraps).
//   Seen from above the torso is two shoulder lobes beside the head, so every grade step changes a SILHOUETTE: bulk,
//   edge, a collar, the pauldrons' size, count of lames, spikes, a hem (rule: "a grade step changes a shape seen from
//   above; colour never counts"). Colour is the player's (col, col2, metal), never a grade.
// Ruling kept (Longhearth, and round 19): garments hug the torso and sit on the body; sleeves pass through, nothing
// wraps over the hands. No arms are drawn, just hands; a cuff sits on the back of the fist like the Monk's wraps.
//
// Use:  dressedSvg(folkSpec, bodySpec)  -> a whole figure (folkSvg's figure with the garment in place of its tunic).
//       BODY_ITEMS: the catalogue ({ id: { name, family, spec } }), resolveBody(spec) -> the layer recipe.
// Spec: { kind, grade, cond, deco: [], col, col2, metal, + any layer overridden: shell, hem, collar, pauldrons,
//         straps, cuffs, under } -- see resolveBody and docs/a24-body.md.

import { folkSvg, normal, shade, light, CLOTHS, SKINS } from './folk.js';

// ---------------------------------------------------------------- small geometry (folk.js's, kept local)
const f = (v) => String(Math.round(v * 10) / 10);
const hx = (c) => { c = c.replace('#', ''); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255); };
const to = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a, b, t) => { const p = hx(a), q = hx(b); return to(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
const circ = (cx, cy, r) => `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)} Z`;
const ell = (cx, cy, rx, ry) => `M ${f(cx - rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)} Z`;
function rr(cx, cy, w, h, r) {
  const x = cx - w / 2, y = cy - h / 2; r = Math.min(r, w / 2, h / 2);
  return `M ${f(x + r)} ${f(y)} H ${f(x + w - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)} V ${f(y + h - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)} H ${f(x + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)} V ${f(y + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)} Z`;
}
const area = (pts) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a; };
const cw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts); // clockwise on screen, so shapes in one path union
const poly = (pts) => { pts = cw(pts); return 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z'; };
function blob(pts, t = 1) {
  pts = cw(pts); const n = pts.length; let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
function ribbon(spine, wAt) { // a strip along a spine, half-width wAt(t), round ends
  const n = spine.length, L = [], R = [];
  spine.forEach(([x, y], i) => {
    const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, n - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = wAt(i / (n - 1)); L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]);
  });
  return blob(L.concat(R.reverse()), 0.85);
}
const qcurve = (p0, p1, p2, n = 9) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]]; });
const mirrorX = (pts) => pts.map(([x, y]) => [200 - x, y]);
const symCW = (half) => { const all = half.concat(mirrorX(half.slice().reverse())); return all.reverse(); };
const line = (x1, y1, x2, y2, col, w = 2.4, op = 0.8) => `<path d="M ${f(x1)} ${f(y1)} L ${f(x2)} ${f(y2)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
const dash = (x, y, a, len, col, w = 2.4, op = 0.8) => { const r = a * Math.PI / 180, dx = Math.cos(r) * len / 2, dy = Math.sin(r) * len / 2; return line(x - dx, y - dy, x + dx, y + dy, col, w, op); };
// a steady dice from a seed (mulberry32), so a garment's ragged bits are the same every time
function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// sample a closed Catmull-Rom curve (folk's blob) or the approved base's shoulder band as many points
function sampleBlob(pts, per = 16) {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    for (let k = 0; k < per; k++) out.push(bez(p1, c1, c2, p2, k / per));
  }
  return out;
}
function bez(a, b, c, d, t) { const u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]; }
function sampleBand(cx, cy, hw, hd, per = 40) { // the four curves of folk's shoulderBand
  const segs = [
    [[cx - hw, cy], [cx - hw, cy - hd * 0.8125], [cx - hw * 0.62, cy - hd], [cx, cy - hd]],
    [[cx, cy - hd], [cx + hw * 0.62, cy - hd], [cx + hw, cy - hd * 0.8125], [cx + hw, cy]],
    [[cx + hw, cy], [cx + hw, cy + hd * 0.8125], [cx + hw * 0.62, cy + hd], [cx, cy + hd]],
    [[cx, cy + hd], [cx - hw * 0.62, cy + hd], [cx - hw, cy + hd * 0.8125], [cx - hw, cy]]];
  const out = []; for (const s of segs) for (let k = 0; k < per; k++) out.push(bez(...s, k / per)); return out;
}
// even spacing along a closed polyline
function resample(pts, n) {
  const L = [0]; for (let i = 1; i <= pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i % pts.length][0] - pts[i - 1][0], pts[i % pts.length][1] - pts[i - 1][1]));
  const tot = L[L.length - 1], out = []; let j = 0;
  for (let k = 0; k < n; k++) { const s = tot * k / n; while (L[j + 1] < s) j++; const t = (s - L[j]) / ((L[j + 1] - L[j]) || 1), a = pts[j], b = pts[(j + 1) % pts.length]; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  return out;
}
const normals = (pts) => { const a = area(pts) > 0 ? 1 : -1; return pts.map((p, i) => { const q = pts[(i + 1) % pts.length], o = pts[(i - 1 + pts.length) % pts.length], dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1; return [a * dy / d, -a * dx / d]; }); }; // outward
const offset = (pts, d) => { const N = normals(pts); return pts.map((p, i) => [p[0] + N[i][0] * (typeof d === 'function' ? d(i, p) : d), p[1] + N[i][1] * (typeof d === 'function' ? d(i, p) : d)]); };

// ---------------------------------------------------------------- the body under the garment (folk.js's bodyOf, kept in step)
// out: the torso outline from above; hw: half its width; cy: its middle; hand: fist size; hl/hr: the fists; scale
const BAND = (cx, cy, hw, hd) => ({ band: [cx, cy, hw, hd] });
const BODY = {
  average: { ...BAND(100, 108, 74, 32), hw: 74, cy: 108, hand: [24, 21], hl: [49, 148, 6], hr: [151, 143, -6] },
  young: { ...BAND(100, 108, 62, 27), hw: 62, cy: 108, hand: [20, 18], hl: [56, 144, 8], hr: [144, 141, -8], scale: 0.86 },
  skinny: { pts: [[100, 85], [74, 84], [47, 89], [35, 103], [44, 116], [70, 124], [100, 126]], hw: 65, cy: 104, hand: [20, 18], hl: [51, 141, 8], hr: [149, 137, -8] },
  fat: { pts: [[100, 58], [62, 62], [30, 80], [16, 112], [26, 146], [58, 170], [100, 177]], hw: 84, cy: 112, hand: [26, 23], hl: [26, 148, 14], hr: [174, 146, -14], belly: true },
  brute: { pts: [[100, 69], [70, 64], [36, 65], [10, 83], [2, 112], [14, 138], [40, 151], [70, 147], [100, 141]], hw: 97, cy: 108, hand: [31, 27], hl: [27, 161, 10], hr: [173, 157, -10] },
  feminine: { pts: [[100, 80], [74, 80], [48, 88], [37, 104], [41, 120], [56, 134], [77, 148], [100, 145]], hw: 63, cy: 104, hand: [21, 19], hl: [41, 138, 14], hr: [159, 135, -14] },
  old: { pts: [[100, 62], [68, 64], [42, 76], [33, 96], [42, 116], [68, 126], [100, 128]], hw: 67, cy: 96, hand: [22, 20], hl: [58, 140, 16], hr: [142, 136, -16], scale: 0.96 },
};
function torso(type) {
  const B = BODY[type] || BODY.average;
  const raw = B.band ? sampleBand(...B.band) : sampleBlob(symCW(B.pts));
  const out = cw(resample(raw, 180));
  const ys = out.map((p) => p[1]), top = Math.min(...ys), bot = Math.max(...ys);
  return { ...B, out, top, bot, hd: (bot - top) / 2, my: (top + bot) / 2 };
}

// ---------------------------------------------------------------- materials (the default colour; the player may recolour)
export const METALS = {
  steel: { name: 'Steel', c: '#B4BCC8' }, iron: { name: 'Dark iron', c: '#8A909C' }, black: { name: 'Blackened', c: '#5C5F6B' },
  bronze: { name: 'Bronze', c: '#C88E4E' }, gold: { name: 'Gold', c: '#E8B144' }, silver: { name: 'Silver', c: '#D5DAE2' },
};
const LEATHER = '#8A5A3A', HIDE = '#A8865A', FUR = '#7B5B42', ROPE = '#B4975F', BELT = '#6B4630', INK = '#2B2230';
const cloth = (k, dflt) => (!k ? dflt : k[0] === '#' ? k : (CLOTHS[k] ? CLOTHS[k].c : dflt));
const metalC = (k, dflt = 'steel') => (k && k[0] === '#' ? k : (METALS[k] || METALS[dflt]).c);

// ---------------------------------------------------------------- the painter (folk.js's Sprite, ids of its own: q*)
class Painter {
  constructor() { this.defs = []; this.out = []; this.n = 0; this.cache = new Map(); this.shapes = []; this.ids = {}; this.union = []; }
  grad(c, kind) {
    const key = c + kind; if (this.cache.has(key)) return this.cache.get(key);
    const i = 'qg' + (this.cache.size + 1);
    if (kind === 'fill') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.1)}"/><stop offset="1" stop-color="${shade(c, 0.86)}"/></linearGradient>`);
    else if (kind === 'metal') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${light(c, 1.2)}"/><stop offset="0.55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, 0.78)}"/></linearGradient>`);
    else if (kind === 'side') { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" x1="0.45" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.42"/></linearGradient>`); }
    this.cache.set(key, i); return i;
  }
  // o: color, metal (shinier fill), fill (a paint as given), shadow (contact shadow drop), on (ids it may fall on),
  //    decor (inside, clipped), T, side, catch (later shadows fall on it), union (counts as the torso's silhouette)
  shape(d, o = {}) {
    const { color = null, fill = null, metal = false, T = '', shadow = 3, sop = 0.3, side = true, decor = '', on = null, rule = null, name = null } = o;
    const sid = 'qs' + (++this.n), tr = T ? ` transform="${T}"` : '', fr = rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : '';
    this.defs.push(`<path id="${sid}" d="${d}"${fr}/>`);
    let s = '';
    const under = on ? on.map((id) => this.shapes.find((x) => x[0] === id)).filter(Boolean) : this.shapes;
    if (shadow && under.length) {
      this.defs.push(`<clipPath id="qu${this.n}">${under.map(([id, t]) => `<use href="#${id}"${t ? ` transform="${t}"` : ''}/>`).join('')}</clipPath>`);
      s += `<g clip-path="url(#qu${this.n})"><use href="#${sid}" transform="translate(0 ${shadow}) ${T}" fill="${INK}" opacity="${sop}"/></g>`;
    }
    s += `<use href="#${sid}"${tr} fill="${fill || `url(#${this.grad(color, metal ? 'metal' : 'fill')})`}"/>`;
    if (side && color) s += `<use href="#${sid}"${tr} fill="url(#${this.grad(color, 'side')})"/>`;
    if (decor) { this.defs.push(`<clipPath id="qc${this.n}"><use href="#${sid}"${tr}/></clipPath>`); s += `<g clip-path="url(#qc${this.n})">${T ? `<g transform="${T}">${decor}</g>` : decor}</g>`; }
    if (o.catch !== false) this.shapes.push([sid, T]);
    if (o.union && !T) this.union.push(d);
    if (name) this.ids[name] = sid;
    this.out.push(s);
    return sid;
  }
  raw(s) { this.out.push(s); }
}

// ---------------------------------------------------------------- edges: how a shell's outline is cut
// each takes the dense outline and gives the path. amp: how far it stands out; per: how long one bump is
function edged(pts, edge, seed = 1) {
  const e = typeof edge === 'string' ? { type: edge } : (edge || { type: 'smooth' });
  const P = resample(pts, 240), N = normals(P), n = P.length, rnd = dice(seed);
  const L = P.reduce((s, p, i) => s + Math.hypot(P[(i + 1) % n][0] - p[0], P[(i + 1) % n][1] - p[1]), 0), step = L / n;
  const at = (fn) => P.map((p, i) => [p[0] + N[i][0] * fn(i, i * step), p[1] + N[i][1] * fn(i, i * step)]);
  switch (e.type) {
    case 'scallop': { const per = e.per || 16, amp = e.amp || 3.2; return blob(resample(at((i, s) => amp * (Math.abs(Math.sin(Math.PI * s / per)) - 0.5)), 240), 1); }
    case 'teeth': { const per = e.per || 7, amp = e.amp || 2.2; const out = []; P.forEach((p, i) => { const k = Math.floor(i * step / per * 2) % 2; out.push([p[0] + N[i][0] * (k ? amp : -amp * 0.2), p[1] + N[i][1] * (k ? amp : -amp * 0.2)]); }); return poly(resample(out, 240)); }
    case 'ragged': { // a torn hem: uneven zigzag
      const per = e.per || 11, amp = e.amp || 5, out = []; const m = Math.round(L / per);
      for (let k = 0; k < m; k++) { const i = Math.floor(k * n / m), d = k % 2 ? amp * (0.6 + rnd() * 0.6) : -amp * 0.3 * rnd(); out.push([P[i][0] + N[i][0] * d, P[i][1] + N[i][1] * d]); }
      return poly(out);
    }
    case 'tufts': { // fur: soft points standing out, uneven
      const per = e.per || 14, amp = e.amp || 6, out = []; const m = Math.round(L / per);
      for (let k = 0; k < m; k++) { const i = Math.floor(k * n / m), j = Math.floor((k + 0.5) * n / m) % n, d = amp * (0.7 + rnd() * 0.6), tw = (rnd() - 0.5) * 4;
        out.push([P[i][0] - N[i][0] * 1.5, P[i][1] - N[i][1] * 1.5]); out.push([P[j][0] + N[j][0] * d - N[j][1] * tw, P[j][1] + N[j][1] * d + N[j][0] * tw]); }
      return blob(out, e.soft ?? 0.8);
    }
    case 'lumpy': return blob(resample(at((i, s) => (e.amp || 1.6) * Math.sin(s / 9 + seed) * Math.sin(s / 23)), 120), 1); // sackcloth: never quite even
    default: return blob(resample(P, 120), 1);
  }
}
// bites out of the edge (torn, burnt): positions as fractions round the outline (0 = left tip, going clockwise)
function bitten(pts, bites, depth = 8, wide = 9) {
  const P = resample(pts, 240), N = normals(P), n = P.length;
  return P.map((p, i) => {
    let d = 0;
    for (const b of bites) { const c = Math.round(((b % 1) + 1) % 1 * n), di = Math.min(Math.abs(i - c), n - Math.abs(i - c)) * (wide > 0 ? 1 : 1); const w = wide / 2.2; if (di < w) d = Math.min(d, -depth * (1 - di / w)); }
    return [p[0] + N[i][0] * d, p[1] + N[i][1] * d];
  });
}
// start the outline at its left tip, so a bite at 0 lands on the left shoulder and 0.5 on the right
const fromLeft = (pts) => { let k = 0; pts.forEach((p, i) => { if (p[0] < pts[k][0]) k = i; }); return pts.slice(k).concat(pts.slice(0, k)); };

// ---------------------------------------------------------------- surfaces: marks inside a shell, following the body
// g: { C (centre), out (outline), hw }. A point at k (0 = centre, 1 = the outline) along outline point i.
const ringPt = (g, k, i) => { const o = g.ring[((i % g.ring.length) + g.ring.length) % g.ring.length]; return [g.C[0] + (o[0] - g.C[0]) * k, g.C[1] + (o[1] - g.C[1]) * k]; };
// walk a ring at k, a mark every `gap` units, only where it can be seen (beside the head)
function alongRing(g, k, gap, fn, off = 0) {
  const pts = g.ring.map((_, i) => ringPt(g, k, i)), n = pts.length; let acc = off * gap, out = '';
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]); acc += d;
    if (acc >= gap) { acc -= gap; const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; if (seen(g, a)) out += fn(a[0], a[1], ang, i); } }
  return out;
}
const seen = (g, [x, y]) => Math.hypot((x - 100) / 50, (y - 100) / 55) > 0.82; // outside the head (with a little under its edge)
const TEX = {
  weave(g, c) { // folk's sackcloth: short ticks, some along, some across, and a hem line near each tip
    const dk = shade(c, 0.62); let s = '';
    for (const k of [0.62, 0.8, 0.93]) s += alongRing(g, k, 13, (x, y, a, i) => dash(x, y, a + (i % 2 ? 90 : 0) + (k * 40), 4.6, dk, 2.3, 0.55), k * 3);
    return s;
  },
  linen(g, c) { // smooth: one seam along the top of each shoulder
    const dk = shade(c, 0.7); let s = '';
    for (const sd of [-1, 1]) { const x0 = 100 + sd * g.hw * 0.55, x1 = 100 + sd * g.hw * 0.98; s += `<path d="M ${f(x0)} ${f(g.cy - 4)} Q ${f((x0 + x1) / 2)} ${f(g.cy - 8)} ${f(x1)} ${f(g.cy)}" fill="none" stroke="${dk}" stroke-width="2.2" stroke-dasharray="3.5 3" opacity="0.6"/>`; }
    return s;
  },
  quilt(g, c) { // stitched diamonds over the padding
    const dk = shade(c, 0.6); let s = '';
    for (let x = -100; x < 300; x += 15) { s += `<path d="M ${x} 40 l 140 140" stroke="${dk}" stroke-width="2" fill="none" opacity="0.5" stroke-dasharray="3 2.5"/><path d="M ${x} 180 l 140 -140" stroke="${dk}" stroke-width="2" fill="none" opacity="0.5" stroke-dasharray="3 2.5"/>`; }
    return s;
  },
  leather(g, c) { // stitches round the edge, one seam over the shoulder, a scuff or two
    const dk = shade(c, 0.55), lt = light(c, 1.22); let s = alongRing(g, 0.9, 6.5, (x, y, a) => dash(x, y, a, 3.2, dk, 1.8, 0.7));
    for (const sd of [-1, 1]) s += `<path d="M ${f(100 + sd * g.hw * 0.62)} ${f(g.cy - 10)} Q ${f(100 + sd * g.hw * 0.8)} ${f(g.cy - 3)} ${f(100 + sd * g.hw * 0.95)} ${f(g.cy + 4)}" fill="none" stroke="${lt}" stroke-width="2.4" opacity="0.45"/>`;
    return s;
  },
  hide(g, c) { // pieces of hide sewn together: seams with cross-stitches
    const dk = shade(c, 0.55); let s = '';
    for (const sd of [-1, 1]) {
      const x = 100 + sd * g.hw * 0.78;
      s += `<path d="M ${f(x - sd * 2)} ${f(g.cy - 30)} Q ${f(x + sd * 6)} ${f(g.cy)} ${f(x - sd * 3)} ${f(g.cy + 30)}" fill="none" stroke="${dk}" stroke-width="2.2" opacity="0.6"/>`;
      for (let t = -24; t <= 24; t += 8) s += dash(x + sd * (2 - Math.abs(t) / 10), g.cy + t, 0, 6, dk, 1.8, 0.65);
    }
    return s + TEX.fur(g, light(c, 1.1), 0.3);
  },
  fur(g, c, op = 0.5) { // soft strokes pointing outward
    const dk = shade(c, 0.6), lt = light(c, 1.3); let s = '';
    for (const [k, gap, col] of [[0.7, 13, dk], [0.86, 12, lt]]) s += alongRing(g, k, gap, (x, y, a, i) => dash(x, y, a + 90 + (i % 3 - 1) * 16, 6.5, col, 2.2, op * 0.8), k * 2);
    return s;
  },
  mail(g, c) { // rows of rings, quiet: a fine grey weave, not a speckle
    const dk = shade(c, 0.55); let s = '';
    for (let r = 0; r < 6; r++) { const k = 0.5 + r * 0.095; s += alongRing(g, k, 6.4, (x, y, a) => { const rad = a * Math.PI / 180, ux = Math.cos(rad) * 2.6, uy = Math.sin(rad) * 2.6; return `<path d="M ${f(x - ux)} ${f(y - uy)} Q ${f(x - uy * 1.2)} ${f(y + ux * 1.2)} ${f(x + ux)} ${f(y + uy)}" fill="none" stroke="${dk}" stroke-width="1.5" opacity="0.55"/>`; }, r % 2 ? 0.5 : 0); }
    return s;
  },
  scale(g, c, size = 1) { // overlapping scales, their round ends pointing out from the neck (lifted from the Valkyrie's rows)
    const dk = shade(c, 0.6), lt = light(c, 1.25); let s = ''; const gap = 9 * size;
    for (let r = 0; r < 5; r++) { const k = 0.52 + r * 0.12 * size; if (k > 1.05) break;
      s += alongRing(g, k, gap, (x, y, a) => { const rad = (a + 90) * Math.PI / 180, ox = Math.cos(rad), oy = Math.sin(rad), R = 5 * size;
        return `<path d="M ${f(x - Math.cos(a * Math.PI / 180) * R)} ${f(y - Math.sin(a * Math.PI / 180) * R)} A ${f(R)} ${f(R)} 0 0 ${a > 90 || a < -90 ? 1 : 0} ${f(x + Math.cos(a * Math.PI / 180) * R)} ${f(y + Math.sin(a * Math.PI / 180) * R)}" fill="none" stroke="${dk}" stroke-width="2" opacity="0.75"/><circle cx="${f(x - ox * 1.5)}" cy="${f(y - oy * 1.5)}" r="1.4" fill="${lt}" opacity="0.6"/>`; }, r % 2 ? 0.5 : 0); }
    return s;
  },
  lamellar(g, c, lace = '#E8742E') { // rows of small upright plates, laced across (the Samurai's lacing)
    const dk = shade(c, 0.55); let s = '';
    for (let r = 0; r < 4; r++) { const k = 0.6 + r * 0.13; s += alongRing(g, k, 6, (x, y, a) => dash(x, y, a + 90, 9, dk, 1.6, 0.7), r % 2 ? 0.5 : 0);
      const pts = g.ring.map((_, i) => ringPt(g, k + 0.065, i)).filter((p) => seen(g, p)); }
    for (let r = 0; r < 3; r++) { const k = 0.66 + r * 0.13 + 0.065; s += alongRing(g, k, 3, (x, y, a) => dash(x, y, a, 3.4, lace, 2.2, 0.7)); }
    return s;
  },
  rivets(g, c, metal = '#C9CED8') { // brigandine: cloth over small plates, rivet heads in rows
    let s = ''; for (let r = 0; r < 4; r++) { const k = 0.6 + r * 0.12; s += alongRing(g, k, 9, (x, y) => `<circle cx="${f(x)}" cy="${f(y + 0.8)}" r="2.2" fill="${INK}" opacity="0.3"/><circle cx="${f(x)}" cy="${f(y)}" r="2.1" fill="${metal}"/><circle cx="${f(x - 0.7)}" cy="${f(y - 0.7)}" r="0.8" fill="#FFFFFF" opacity="0.8"/>`, r % 2 ? 0.5 : 0); }
    return s;
  },
  plate(g, c) { // smooth steel: a raised ridge along the shoulder, the far side darker
    const lt = light(c, 1.35), dk = shade(c, 0.7); let s = '';
    for (const sd of [-1, 1]) s += `<path d="M ${f(100 + sd * g.hw * 0.5)} ${f(g.cy - 6)} Q ${f(100 + sd * g.hw * 0.8)} ${f(g.cy - 8)} ${f(100 + sd * g.hw * 0.97)} ${f(g.cy - 1)}" fill="none" stroke="${lt}" stroke-width="3" opacity="0.7"/>` +
      `<path d="M ${f(100 + sd * g.hw * 0.5)} ${f(g.cy + 12)} Q ${f(100 + sd * g.hw * 0.85)} ${f(g.cy + 14)} ${f(100 + sd * g.hw * 1.02)} ${f(g.cy + 6)} L ${f(100 + sd * 120)} 200 L ${f(100 + sd * g.hw * 0.4)} 200 Z" fill="${dk}" opacity="0.28"/>`;
    return s;
  },
  none() { return ''; },
};

// ---------------------------------------------------------------- the catalogue: kinds and their grades
// Each recipe gives layers. Shell: { mat, tex, bulk, edge, col }. Others: see the draw functions below.
const G = (o) => o;
const plateP = (type, o = {}) => ({ type, mat: 'metal', ...o });
export const KINDS = {
  // ----- cloth
  sack: { name: 'Sack tunic', family: 'tunic', grades: ['Sack tunic'], make: (s) => G({ shell: { tex: 'weave', bulk: 0, edge: 'lumpy', col: cloth(s.col, '#C6AD82') } }) },
  linen: { name: 'Linen tunic', family: 'tunic', grades: ['Linen tunic', 'Linen tunic, neat collar'], make: (s) => G({ shell: { tex: 'linen', bulk: 0, col: cloth(s.col, '#DCCFAC') }, collar: s.grade >= 1 ? { type: 'band', col: cloth(s.col2, shade(cloth(s.col, '#DCCFAC'), 0.85)) } : null }) },
  belted: { name: 'Belted tunic', family: 'tunic', grades: ['Belted tunic', 'Belted tunic, pouch'], make: (s) => G({ shell: { tex: 'linen', bulk: 1, col: cloth(s.col, '#9B7250') }, hem: { type: 'skirt', col: cloth(s.col, '#9B7250') }, straps: [{ type: 'belt' }].concat(s.grade >= 1 ? [{ type: 'pouch', side: 1 }] : []) }) },
  shirt: { name: 'Shirt', family: 'shirt', grades: ['Shirt', 'Shirt, rolled sleeves'], make: (s) => G({ shell: { tex: 'linen', bulk: 0, col: cloth(s.col, '#E9E1CC') }, cuffs: { type: s.grade >= 1 ? 'rolled' : 'band', col: cloth(s.col, '#E9E1CC') } }) },
  vest: { name: 'Vest', family: 'shirt', grades: ['Cloth vest', 'Leather vest', 'Fur-lined vest'], make: (s) => G({
    under: { col: cloth(s.col2, '#E9E1CC'), tex: 'linen' },
    shell: { tex: s.grade === 0 ? 'weave' : 'leather', vest: true, bulk: s.grade === 2 ? 2 : 1, col: s.grade === 0 ? cloth(s.col, '#7F8E5A') : cloth(s.col, LEATHER) },
    collar: s.grade === 2 ? { type: 'fur', col: '#E6DCC8', small: true } : null, cuffs: { type: 'band', col: cloth(s.col2, '#E9E1CC') } }) },
  apron: { name: 'Apron', family: 'shirt', grades: ['Work apron', "Smith's leather apron"], make: (s) => G({
    shell: { tex: 'linen', col: cloth(s.col2, s.grade ? '#8E8D93' : '#C99D4C') }, cuffs: { type: 'rolled', col: cloth(s.col2, s.grade ? '#8E8D93' : '#C99D4C') },
    hem: { type: 'bib', col: s.grade ? cloth(s.col, LEATHER) : cloth(s.col, '#E9E1CC'), leather: !!s.grade },
    straps: [{ type: 'apron', col: s.grade ? shade(cloth(s.col, LEATHER), 0.85) : cloth(s.col, '#E9E1CC') }] }) },
  // ----- robes and dresses
  robe: { name: 'Plain robe', family: 'robe', grades: ['Plain robe', 'Robe with a cowl'], make: (s) => G({ shell: { tex: 'weave', bulk: 2, col: cloth(s.col, '#9B7250') }, hem: { type: 'robe', col: cloth(s.col, '#9B7250') }, collar: s.grade >= 1 ? { type: 'cowl', col: cloth(s.col, '#9B7250') } : null, cuffs: { type: 'bell', col: cloth(s.col, '#9B7250') }, straps: [{ type: 'rope' }] }) },
  monk: { name: 'Monk robe', family: 'robe', grades: ['Monk robe', 'Monk robe and sash'], make: (s) => G({ shell: { tex: 'linen', bulk: 1, oneShoulder: -1, col: cloth(s.col, '#E28A2A') }, hem: { type: 'robe', col: cloth(s.col, '#E28A2A') }, straps: s.grade >= 1 ? [{ type: 'sash', col: cloth(s.col2, '#8E2F34') }] : [], cuffs: { type: 'wrap', col: '#F2EEE4' } }) },
  priest: { name: 'Priest robe', family: 'robe', grades: ['Priest robe', 'Priest robe with stole', 'High priest'], make: (s) => G({ shell: { tex: 'linen', bulk: 2, col: cloth(s.col, '#EFE8D6') }, hem: { type: 'robe', col: cloth(s.col, '#EFE8D6') }, collar: { type: 'band', col: s.grade >= 2 ? metalC(s.metal, 'gold') : cloth(s.col2, '#C99D4C'), metal: s.grade >= 2 }, straps: s.grade >= 1 ? [{ type: 'stole', col: cloth(s.col2, '#C63B45'), trim: s.grade >= 2 ? metalC(s.metal, 'gold') : null }] : [], cuffs: { type: 'bell', col: cloth(s.col, '#EFE8D6') }, pauldrons: s.grade >= 2 ? { type: 'mantle', col: cloth(s.col2, '#C63B45'), trim: metalC(s.metal, 'gold') } : null }) },
  wizard: { name: 'Wizard robe', family: 'robe', grades: ['Wizard robe', 'High collar', 'Archmage'], make: (s) => G({ shell: { tex: 'none', bulk: 2, col: cloth(s.col, '#4F5E9E'), stars: true }, hem: { type: 'robe', col: cloth(s.col, '#4F5E9E') }, collar: s.grade >= 1 ? { type: 'wizard', col: cloth(s.col, '#4F5E9E'), tall: s.grade >= 2, lining: cloth(s.col2, '#C63B45') } : { type: 'band', col: cloth(s.col2, '#E8B144') }, cuffs: { type: 'bell', col: cloth(s.col, '#4F5E9E'), big: s.grade >= 2, trim: s.grade >= 2 ? metalC(s.metal, 'gold') : null } }) },
  cultist: { name: 'Cultist robe', family: 'robe', grades: ['Cultist robe', 'Hooded cultist'], make: (s) => G({ shell: { tex: 'weave', bulk: 2, edge: { type: 'ragged', amp: 4 }, col: cloth(s.col, '#3E3148') }, hem: { type: 'robe', ragged: true, col: cloth(s.col, '#3E3148') }, collar: s.grade >= 1 ? { type: 'cowl', col: cloth(s.col, '#3E3148'), lining: cloth(s.col2, '#8E2F34') } : null, cuffs: { type: 'bell', ragged: true, col: cloth(s.col, '#3E3148') }, straps: [{ type: 'rope', col: cloth(s.col2, '#8E2F34') }] }) },
  dress: { name: 'Dress', family: 'dress', grades: ['Plain dress', 'Dress and apron', 'Gown'], make: (s) => G({ shell: { tex: 'linen', bulk: -1, col: cloth(s.col, '#7188A6') }, hem: { type: s.grade >= 2 ? 'gown' : 'skirt', long: true, col: cloth(s.col, '#7188A6') }, pauldrons: { type: 'puff', col: cloth(s.col, '#7188A6'), big: s.grade >= 2 },
    collar: s.grade >= 2 ? { type: 'ruff', col: '#F2EEE4' } : null, straps: s.grade === 1 ? [{ type: 'apron', col: '#F2EEE4' }] : [], cuffs: s.grade >= 2 ? { type: 'lace', col: '#F2EEE4' } : null }) },
  // ----- padded
  padded: { name: 'Padded coat', family: 'padded', grades: ['Quilted vest', 'Padded coat', 'Gambeson'], make: (s) => G({ shell: { tex: 'quilt', bulk: [1, 5, 8][s.grade] ?? 5, edge: s.grade ? { type: 'scallop', per: s.grade === 2 ? 15 : 13, amp: s.grade === 2 ? 4.2 : 3 } : 'smooth', col: cloth(s.col, '#C9B28A') }, collar: s.grade >= 2 ? { type: 'stand', col: cloth(s.col, '#C9B28A'), quilt: true } : null, cuffs: s.grade >= 1 ? { type: 'padded', col: cloth(s.col, '#C9B28A') } : null }) },
  // ----- leather
  leather: { name: 'Leather armour', family: 'leather', grades: ['Leather jerkin', 'Leather armour', 'Boiled leather'], make: (s) => G({ shell: { tex: 'leather', bulk: 2, col: cloth(s.col, LEATHER) }, pauldrons: s.grade >= 1 ? { type: s.grade >= 2 ? 'lames' : 'cap', n: 2, col: shade(cloth(s.col, LEATHER), 0.92), mat: 'leather' } : null, collar: s.grade >= 2 ? { type: 'gorget', col: shade(cloth(s.col, LEATHER), 0.9), mat: 'leather' } : null, straps: s.grade === 0 ? [{ type: 'laces' }] : [], cuffs: s.grade >= 1 ? { type: 'bracer', col: shade(cloth(s.col, LEATHER), 0.85) } : null }) },
  studded: { name: 'Studded leather', family: 'leather', grades: ['Studded jerkin', 'Studded armour'], make: (s) => G({ shell: { tex: 'leather', bulk: 2, col: cloth(s.col, '#6E4A34'), studs: true }, pauldrons: s.grade >= 1 ? { type: 'cap', col: cloth(s.col, '#6E4A34'), mat: 'leather', studs: true, big: true } : null, cuffs: { type: 'bracer', col: shade(cloth(s.col, '#6E4A34'), 0.85), studs: true } }) },
  hide: { name: 'Hide armour', family: 'hide', grades: ['Hide wrap', 'Hide armour', 'Hide and bone'], make: (s) => G({ shell: { tex: 'hide', bulk: 3, edge: { type: 'ragged', amp: 3.5, per: 14 }, col: cloth(s.col, HIDE) }, collar: s.grade >= 1 ? { type: 'fur', col: FUR } : null, pauldrons: s.grade >= 2 ? { type: 'bone', col: '#E8DFC8' } : null, straps: [{ type: 'thong' }] }) },
  fur: { name: 'Fur armour', family: 'hide', grades: ['Fur vest', 'Fur mantle', 'Great pelt'], make: (s) => G({ shell: { tex: 'fur', vest: s.grade === 0, bulk: [3, 7, 10][s.grade] ?? 7, edge: { type: 'tufts', amp: [4, 6, 8][s.grade] ?? 6, per: [14, 16, 18][s.grade] ?? 16, soft: 0.95 }, col: cloth(s.col, FUR) }, under: s.grade === 0 ? { col: '#DCCFAC', tex: 'linen' } : null, pauldrons: s.grade >= 2 ? { type: 'paws', col: shade(cloth(s.col, FUR), 0.9) } : null }) },
  // ----- metal
  mail: { name: 'Mail', family: 'mail', grades: ['Mail shirt', 'Mail with collar', 'Hauberk'], make: (s) => G({ under: { col: '#C9B28A', tex: 'quilt' }, shell: { tex: 'mail', bulk: 2, edge: { type: 'teeth', amp: 2.4 }, col: metalC(s.metal, 'steel'), metal: true, inset: s.grade === 0 }, collar: s.grade >= 1 ? { type: 'mail', col: metalC(s.metal, 'steel') } : null, hem: s.grade >= 2 ? { type: 'hauberk', col: metalC(s.metal, 'steel') } : null, cuffs: s.grade >= 2 ? { type: 'mail', col: metalC(s.metal, 'steel') } : null }) },
  scale: { name: 'Scale', family: 'scale', grades: ['Scale shirt', 'Scale armour', 'Dragon scale'], make: (s) => G({ under: { col: '#6E4A34', tex: 'leather' }, shell: { tex: 'scale', size: s.grade >= 2 ? 1.35 : 1, bulk: 3, edge: { type: 'scallop', per: s.grade >= 2 ? 12 : 9, amp: s.grade >= 2 ? 3.6 : 2.6 }, col: s.grade >= 2 ? cloth(s.col, '#4E8A6A') : metalC(s.metal, 'bronze'), metal: s.grade < 2 }, pauldrons: s.grade >= 1 ? { type: s.grade >= 2 ? 'dragon' : 'scale', col: s.grade >= 2 ? cloth(s.col, '#4E8A6A') : metalC(s.metal, 'bronze'), metal: s.grade < 2, horn: '#E8DFC8' } : null, collar: s.grade >= 2 ? { type: 'gorget', col: metalC(s.metal, 'gold') } : null }) },
  lamellar: { name: 'Lamellar', family: 'lamellar', grades: ['Lamellar vest', 'Lamellar armour'], make: (s) => G({ shell: { tex: 'lamellar', bulk: 3, edge: { type: 'teeth', per: 6, amp: 1.6 }, col: cloth(s.col, '#4F5E86'), lace: cloth(s.col2, '#E8742E') }, pauldrons: s.grade >= 1 ? { type: 'sode', rows: 2, col: cloth(s.col, '#4F5E86'), lace: cloth(s.col2, '#E8742E') } : null }) },
  brigandine: { name: 'Brigandine', family: 'brigandine', grades: ['Brigandine', 'Brigandine and pauldrons'], make: (s) => G({ under: { col: '#C9B28A', tex: 'quilt' }, shell: { tex: 'rivets', bulk: 3, col: cloth(s.col, '#8E3B3A'), rivet: metalC(s.metal, 'bronze'), inset: true }, pauldrons: s.grade >= 1 ? { type: 'round', col: metalC(s.metal, 'iron'), small: true } : null, collar: { type: 'stand', col: cloth(s.col, '#8E3B3A') } }) },
  breastplate: { name: 'Breastplate', family: 'plate', grades: ['Breastplate', 'Breastplate and gorget'], make: (s) => G({ under: { col: '#C9B28A', tex: 'quilt', edge: { type: 'scallop', per: 13, amp: 3 }, bulk: 5 }, shell: { tex: 'plate', bulk: 3, col: metalC(s.metal, 'steel'), metal: true, inset: true }, collar: s.grade >= 1 ? { type: 'gorget', col: metalC(s.metal, 'steel') } : null, straps: [{ type: 'buckles' }] }) },
  // the knight line from the plan: crude (mismatched) -> knight (matched, the Paladin's) -> fine (lames, gorget) -> legendary
  plate: { name: 'Knight armour', family: 'plate', grades: ['Crude knight armour', 'Knight armour', 'Fine plate', 'Legendary plate'], make: (s) => {
    const m = metalC(s.metal, 'steel'), g = s.grade;
    return G({ under: { col: '#C9B28A', tex: 'quilt', edge: { type: 'scallop', per: 13, amp: 3 }, bulk: 5 }, shell: { tex: 'plate', bulk: 3, col: m, metal: true, inset: g === 0 },
      pauldrons: g === 0 ? { type: 'mismatch', col: m } : g === 1 ? { type: 'round', col: m } : g === 2 ? { type: 'lames', n: 3, col: m } : { type: 'flared', n: 3, col: m, trim: metalC('gold') },
      collar: g >= 2 ? { type: 'gorget', col: m, high: g >= 3 } : null, cuffs: g >= 1 ? { type: 'vambrace', col: m, flare: g >= 3 } : null });
  } },
  tabard: { name: 'Tabard', family: 'plate', grades: ['Tabard over mail', 'Tabard over plate'], make: (s) => G({ under: { col: '#C9B28A', tex: 'quilt', bulk: 4 }, shell: { tex: s.grade ? 'plate' : 'mail', bulk: 3, col: metalC(s.metal, 'steel'), metal: true, edge: s.grade ? 'smooth' : { type: 'teeth', amp: 2.4 } },
    tabard: { col: cloth(s.col, '#C63B45'), col2: cloth(s.col2, '#F2D27A') }, pauldrons: s.grade ? { type: 'round', col: metalC(s.metal, 'steel') } : null, collar: null, cuffs: s.grade ? { type: 'vambrace', col: metalC(s.metal, 'steel') } : { type: 'mail', col: metalC(s.metal, 'steel') } }) },
  coat: { name: 'Coat', family: 'shirt', grades: ['Long coat', "Officer's coat"], make: (s) => G({ shell: { tex: 'linen', bulk: 2, col: cloth(s.col, '#8E2F34') }, hem: { type: 'skirt', long: true, col: cloth(s.col, '#8E2F34') }, collar: { type: 'stand', col: cloth(s.col, '#8E2F34') }, cuffs: { type: 'turned', col: cloth(s.col2, '#E8B144') }, pauldrons: s.grade ? { type: 'epaulette', col: metalC(s.metal, 'gold') } : null, trim: s.grade ? (s.metal || 'gold') : null }) },
  samurai: { name: 'Samurai armour', family: 'samurai', grades: ["Foot soldier's", 'Samurai', 'General'], make: (s) => G({ shell: { tex: 'lamellar', bulk: 3, col: cloth(s.col, '#2E3B66'), lace: cloth(s.col2, '#E8742E') }, pauldrons: { type: 'sode', rows: [2, 3, 4][s.grade] ?? 3, col: cloth(s.col, '#2E3B66'), lace: cloth(s.col2, '#E8742E'), flare: s.grade >= 2, trim: s.grade >= 2 ? metalC(s.metal, 'gold') : null }, collar: s.grade >= 1 ? { type: 'samurai', col: cloth(s.col, '#2E3B66'), lace: cloth(s.col2, '#E8742E') } : null }) },
  gladiator: { name: 'Gladiator harness', family: 'gladiator', grades: ['Harness', 'Harness and manica', 'Champion'], make: (s) => G({ shell: { bare: true }, straps: [{ type: 'harness', col: cloth(s.col, '#7A4A2E') }], pauldrons: s.grade >= 1 ? { type: 'manica', side: 1, col: metalC(s.metal, s.grade >= 2 ? 'bronze' : 'steel'), shield: s.grade >= 2 } : null, cuffs: { type: 'bracer', col: cloth(s.col, '#7A4A2E'), one: s.grade >= 1 ? -1 : 0 } }) },
};

// pauldrons, collars, straps and cuffs on their own, to put on any garment
export const PAULDRONS = { paws: 'Bear paws', epaulette: 'Epaulettes', cap: 'Leather caps', round: 'Round plates', lames: 'Layered plates', flared: 'Flared and ridged', spiked: 'Spiked', mismatch: 'Mismatched', sode: 'Sode (plate stacks)', manica: 'One-arm manica', fur: 'Fur bunches', bone: 'Bone and tusk', scale: 'Scaled', dragon: 'Dragon scale', mantle: 'Short mantle', puff: 'Puffed sleeves' };
export const COLLARS = { band: 'Neat collar', stand: 'Standing collar', gorget: 'Gorget', mail: 'Mail collar', fur: 'Fur collar', ruff: 'Ruff', cowl: 'Cowl (hood down)', wizard: 'High wizard collar', samurai: 'Neck guard' };
export const STRAPS = { belt: 'Belt', rope: 'Rope belt', sash: 'Sash', baldric: 'Baldric', bandolier: 'Bandolier', pouch: 'Belt pouch', xstraps: 'Crossed straps', apron: 'Apron straps', stole: 'Stole', harness: 'Harness', laces: 'Laces', thong: 'Hide thongs', buckles: 'Buckled straps' };
export const CUFFS = { turned: 'Turned-back cuffs', band: 'Cuffs', rolled: 'Rolled sleeves', bell: 'Bell sleeves', wrap: 'Wraps', padded: 'Padded cuffs', bracer: 'Bracers', mail: 'Mail cuffs', vambrace: 'Vambraces', lace: 'Lace cuffs' };
export const CONDITIONS = { new: 'New', worn: 'Worn', torn: 'Torn', patched: 'Patched', dented: 'Dented', rusted: 'Rusted', burnt: 'Burnt' };
export const DECOS = { trim: 'Trim', rivets: 'Rivets', studs: 'Studs', emblem: 'Emblem', embroidery: 'Embroidery' };

// a spec -> its layers (a kind's recipe, then any layer the spec names itself)
export function resolveBody(spec = {}) {
  const s = { kind: 'sack', grade: 0, cond: 'new', deco: [], ...spec };
  const K = KINDS[s.kind] || KINDS.sack; s.grade = Math.max(0, Math.min(K.grades.length - 1, s.grade | 0));
  const L = K.make(s);
  for (const k of ['shell', 'under', 'hem', 'collar', 'pauldrons', 'cuffs']) if (k in s) L[k] = s[k] && L[k] && typeof s[k] === 'object' ? { ...L[k], ...s[k] } : s[k];
  if (s.straps) L.straps = (L.straps || []).concat(s.straps);
  if (s.noStraps) L.straps = [];
  L.cond = s.cond; L.deco = s.deco || []; L.col2 = cloth(s.col2, null); L.metal = metalC(s.metal, 'gold'); const tr = s.trim || L.trim; L.trimCol = tr ? (tr[0] === '#' ? tr : metalC(tr)) : null;
  L.name = K.grades[s.grade]; L.kind = s.kind; L.grade = s.grade; L.seed = (s.seed || 7) + s.grade * 13;
  return L;
}

// ---------------------------------------------------------------- drawing the layers
const isMetal = (o) => !!(o && (o.metal || o.mat === 'metal'));
function condMarks(P, L, g, c, metal) { // the condition's marks inside a shell (decor)
  const cond = L.cond; let s = '';
  if (cond === 'worn' || cond === 'patched' || cond === 'torn') {
    // worn: rubbed paler patches at the shoulder tips
    for (const sd of [-1, 1]) s += `<ellipse cx="${f(100 + sd * g.hw * 0.86)}" cy="${f(g.cy - 6)}" rx="9" ry="6" fill="${light(c, 1.25)}" opacity="${metal ? 0.35 : 0.3}"/>`;
  }
  if (cond === 'patched') {
    const patch = (x, y, w, h, a, pc) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="${rr(0, 2, w, h, 3)}" fill="${INK}" opacity="0.25"/><path d="${rr(0, 0, w, h, 3)}" fill="${pc}"/>${[[-1, -1, 45], [1, -1, -45], [1, 1, 45], [-1, 1, -45]].map(([a1, b1, an]) => dash(a1 * (w / 2 - 1), b1 * (h / 2 - 1), an, 5, shade(pc, 0.5), 2.2, 0.9)).join('')}</g>`;
    const pc1 = metal ? shade(c, 0.8) : (L.col2 || mix(c, '#B26A4E', 0.6)), pc2 = metal ? light(c, 1.1) : shade(c, 0.72);
    s += patch(100 - g.hw * 0.83, g.cy + 6, 16, 15, -12, pc1) + patch(100 + g.hw * 0.8, g.cy - 9, 13, 12, 10, pc2);
  }
  if (cond === 'torn') { // a slash with the cloth gaping
    for (const [x, y, a] of [[100 - g.hw * 0.8, g.cy - 6, 62], [100 + g.hw * 0.86, g.cy + 8, -55]]) s += dash(x, y, a, 14, shade(c, 0.35), 4.2, 0.75) + dash(x - 1, y - 1.2, a, 11, shade(c, 0.6), 1.6, 0.6);
  }
  if (cond === 'dented') {
    for (const [x, y, r] of [[100 - g.hw * 0.83, g.cy - 3, 6], [100 + g.hw * 0.75, g.cy + 10, 5], [100 + g.hw * 0.92, g.cy - 12, 4]]) s += `<path d="M ${f(x - r)} ${f(y)} A ${f(r)} ${f(r * 0.8)} 0 0 1 ${f(x + r)} ${f(y)}" fill="none" stroke="${shade(c, 0.5)}" stroke-width="2.4" opacity="0.7"/><path d="M ${f(x - r)} ${f(y + 1.6)} A ${f(r)} ${f(r * 0.8)} 0 0 0 ${f(x + r)} ${f(y + 1.6)}" fill="none" stroke="${light(c, 1.35)}" stroke-width="1.8" opacity="0.7"/>`;
  }
  if (cond === 'rusted') { // rust gathered at the edges and seams, soft-edged (no speckle)
    const id = 'qr' + (++P.n); P.defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="#A3532A" stop-opacity="0.75"/><stop offset="0.6" stop-color="#8E4A26" stop-opacity="0.45"/><stop offset="1" stop-color="#8E4A26" stop-opacity="0"/></radialGradient>`);
    for (const [x, y, r] of [[100 - g.hw * 0.98, g.cy + 6, 14], [100 - g.hw * 0.7, g.cy + 22, 10], [100 + g.hw * 0.95, g.cy - 4, 12], [100 + g.hw * 0.66, g.cy + 20, 9], [100 + g.hw * 0.85, g.cy - 26, 8]]) s += `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="url(#${id})"/>`;
  }
  if (cond === 'burnt') { // a charred edge and a scorch on each shoulder, a few embers
    const id = 'qb' + (++P.n); P.defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="#1E1A1C" stop-opacity="0.85"/><stop offset="0.55" stop-color="#3A2A22" stop-opacity="0.55"/><stop offset="1" stop-color="#3A2A22" stop-opacity="0"/></radialGradient>`);
    for (const [x, y, r] of [[100 - g.hw * 1.0, g.cy + 2, 19], [100 + g.hw * 0.98, g.cy + 12, 16], [100 + g.hw * 0.7, g.cy - 22, 10]]) s += `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="url(#${id})"/>`;
    for (const [x, y] of [[100 - g.hw * 0.86, g.cy + 13], [100 + g.hw * 0.9, g.cy + 1]]) s += `<circle cx="${f(x)}" cy="${f(y)}" r="2" fill="#FF9A3C" opacity="0.9"/>`;
  }
  return s;
}
// the bites a condition takes out of an outline
const condBites = (cond) => (cond === 'torn' ? { b: [0.02, 0.46, 0.55, 0.97], d: 8 } : cond === 'burnt' ? { b: [0.0, 0.05, 0.5, 0.56], d: 6 } : null);

function decoMarks(L, g, c, metal, trimCol) { // decoration inside a shell
  let s = '';
  const d = L.deco;
  if (d.includes('trim') || trimCol) s += `<path d="${g.edgeD}" fill="none" stroke="${trimCol || L.col2 || metalC('gold')}" stroke-width="9" opacity="0.95"/>`;
  if (d.includes('embroidery')) s += alongRing(g, 0.93, 9, (x, y, a) => `<path d="M ${f(x)} ${f(y - 2.6)} L ${f(x + 2.6)} ${f(y)} L ${f(x)} ${f(y + 2.6)} L ${f(x - 2.6)} ${f(y)} Z" fill="${L.metal}" opacity="0.95"/>`);
  if (d.includes('rivets')) s += alongRing(g, 0.86, 8.5, (x, y) => `<circle cx="${f(x)}" cy="${f(y + 0.8)}" r="2.1" fill="${INK}" opacity="0.3"/><circle cx="${f(x)}" cy="${f(y)}" r="2" fill="${metal ? light(c, 1.2) : L.metal}"/>`);
  if (d.includes('studs') || g.studs) for (const k of [0.68, 0.84]) s += alongRing(g, k, 11, (x, y) => `<circle cx="${f(x)}" cy="${f(y + 1)}" r="3.1" fill="${INK}" opacity="0.3"/><circle cx="${f(x)}" cy="${f(y)}" r="3" fill="#C9CED8"/><circle cx="${f(x - 0.9)}" cy="${f(y - 0.9)}" r="1.1" fill="#FFFFFF" opacity="0.85"/>`, k === 0.84 ? 0.5 : 0);
  return s;
}
const emblemAt = (x, y, r, col, mark) => `<circle cx="${f(x)}" cy="${f(y + 1.5)}" r="${r}" fill="${INK}" opacity="0.3"/><circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${col}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r - 1.8)}" fill="none" stroke="${shade(col, 0.6)}" stroke-width="1.4" opacity="0.6"/>` +
  `<path d="M ${f(x)} ${f(y - r * 0.55)} V ${f(y + r * 0.55)} M ${f(x - r * 0.55)} ${f(y)} H ${f(x + r * 0.55)}" stroke="${mark}" stroke-width="${f(r * 0.32)}" stroke-linecap="round"/>`;

// the shell: the garment over the torso. Returns its outline points (for parts placed on it).
function drawShell(P, L, T, sh, kind = 'shell') {
  const bulk = sh.bulk || 0;
  let pts = fromLeft(cw(offset(T.out, bulk)));
  // a vest: the outer bit of each shoulder is left to the shirt under it
  if (sh.vest || sh.inset) { const cut = T.hw * (sh.vest ? 0.8 : 0.88) + bulk; pts = pts.map(([x, y]) => [100 + Math.max(-cut, Math.min(cut, x - 100)), y]); pts = resample(pts, 180); }
  const cb = kind === 'shell' ? condBites(L.cond) : null;
  if (cb) pts = bitten(pts, cb.b, cb.d);
  const edge = sh.edge || 'smooth';
  const d = edged(pts, L.cond === 'burnt' && kind === 'shell' && !sh.metal ? { type: 'ragged', amp: 4, per: 9 } : edge, L.seed);
  const c = sh.col, metal = !!sh.metal;
  const g = { C: [100, T.cy], ring: resample(pts, 120), hw: T.hw + bulk, cy: T.cy, edgeD: d, studs: sh.studs };
  let decor = (TEX[sh.tex] ? (sh.tex === 'lamellar' ? TEX.lamellar(g, c, sh.lace) : sh.tex === 'rivets' ? TEX.rivets(g, c, sh.rivet) : sh.tex === 'scale' ? TEX.scale(g, c, sh.size || 1) : TEX[sh.tex](g, c)) : '');
  if (sh.stars) decor += alongRing(g, 0.78, 15, (x, y, a, i) => star(x, y, i % 2 ? 3 : 4.2, L.col2 || '#F2D27A'));
  if (kind === 'shell') decor += condMarks(P, L, g, c, metal) + decoMarks(L, g, c, metal, L.trimCol);
  else decor += L.cond === 'patched' || L.cond === 'worn' ? '' : '';
  P.shape(d, { color: c, metal, shadow: kind === 'shell' && (sh.vest || sh.inset) ? 3 : 0, decor, union: true, name: kind });
  return { pts, g };
}
const star = (x, y, r, col) => { const p = []; for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, rr2 = i % 2 ? r * 0.42 : r; p.push([x + Math.cos(a) * rr2, y + Math.sin(a) * rr2]); } return `<path d="${poly(p)}" fill="${col}" opacity="0.9"/>`; };

// one shoulder lobe of skin (a sleeveless or one-shouldered garment): the arm's paint, like folk's bare arms
function skinShell(P, T, skin, oneSide = 0) {
  const m = (k) => to(...hx(skin).map((v, i) => v * k[i]));
  P.defs.push(`<linearGradient id="qArm" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="${m([1.02, 1.045, 1.07])}"/><stop offset="0.5" stop-color="${m([0.97, 0.94, 0.92])}"/><stop offset="1" stop-color="${m([0.8, 0.71, 0.67])}"/></linearGradient>`);
  P.shape(blob(resample(T.out, 120)), { fill: 'url(#qArm)', side: false, shadow: 0, union: true, name: 'skin' });
}

// a robe's hem, a gown's skirt, a belted tunic's short skirt, an apron's bib: seen past the shoulders, front and back
function drawHem(P, L, T, h) {
  const c = h.col, B = T;
  let d, decor = '';
  if (h.type === 'robe' || h.type === 'hauberk') { // a long robe: round, out past the chest and behind the back
    const rx = B.hw * 0.86, ry = B.hd + 30, cy = B.cy + 10;
    let pts = Array.from({ length: 120 }, (_, i) => { const a = i / 120 * Math.PI * 2; return [100 + Math.cos(a) * rx, cy + Math.sin(a) * ry * (Math.sin(a) > 0 ? 1 : 0.8)]; });
    d = h.ragged ? edged(pts, { type: 'ragged', amp: 6, per: 12 }, L.seed + 3) : h.type === 'hauberk' ? edged(pts, { type: 'teeth', amp: 2.6 }, 1) : blob(resample(pts, 60));
    if (h.type === 'hauberk') decor = TEX.mail({ C: [100, cy], ring: resample(pts, 120), hw: rx, cy }, c);
    else decor = `<path d="M 100 ${f(cy + ry - 30)} L 100 ${f(cy + ry + 4)}" stroke="${shade(c, 0.6)}" stroke-width="2.6" opacity="0.5"/>` + `<ellipse cx="100" cy="${f(cy + ry)}" rx="${f(rx * 0.9)}" ry="8" fill="${shade(c, 0.6)}" opacity="0.35"/>`;
    if (L.deco.includes('trim')) decor += `<path d="${d}" fill="none" stroke="${L.trimCol || L.col2 || L.metal}" stroke-width="9"/>`;
  } else if (h.type === 'gown') { // a gown: wide, its hem in soft folds
    const rx = B.hw * 1.06, ry = B.hd + 44, cy = B.cy + 16;
    const pts = Array.from({ length: 120 }, (_, i) => { const a = i / 120 * Math.PI * 2; return [100 + Math.cos(a) * rx, cy + Math.sin(a) * ry * (Math.sin(a) > 0 ? 1 : 0.7)]; });
    d = edged(pts, { type: 'scallop', per: 22, amp: 4.5 }, 1);
    for (let i = -4; i <= 4; i++) decor += `<path d="M ${f(100 + i * rx * 0.2)} ${f(cy)} Q ${f(100 + i * rx * 0.26)} ${f(cy + ry * 0.6)} ${f(100 + i * rx * 0.24)} ${f(cy + ry + 6)}" fill="none" stroke="${shade(c, 0.7)}" stroke-width="3" opacity="0.4"/>`;
    decor += `<path d="${d}" fill="none" stroke="${L.col2 || '#F2EEE4'}" stroke-width="8" opacity="0.95"/>`;
  } else if (h.type === 'skirt') { // a tunic or dress below a belt: a shorter flare, front and back
    const rx = B.hw * (h.long ? 0.84 : 0.72), ry = B.hd + (h.long ? 26 : 18), cy = B.cy + 8;
    const pts = Array.from({ length: 120 }, (_, i) => { const a = i / 120 * Math.PI * 2; return [100 + Math.cos(a) * rx, cy + Math.sin(a) * ry * (Math.sin(a) > 0 ? 1 : 0.75)]; });
    d = edged(pts, h.long ? 'smooth' : { type: 'scallop', per: 18, amp: 2.4 }, 1);
    for (let i = -3; i <= 3; i++) decor += `<path d="M ${f(100 + i * rx * 0.22)} ${f(cy + ry - 16)} L ${f(100 + i * rx * 0.25)} ${f(cy + ry + 4)}" stroke="${shade(c, 0.65)}" stroke-width="2.4" opacity="0.45"/>`;
    if (L.deco.includes('trim')) decor += `<path d="${d}" fill="none" stroke="${L.trimCol || L.col2 || L.metal}" stroke-width="8"/>`;
  } else if (h.type === 'bib') { // an apron's bib and skirt hang in front: seen below the chin between the hands
    const w = B.hw * 0.62, y0 = B.cy + B.hd * 0.4, y1 = B.cy + B.hd + 22;
    d = `M ${f(100 - w)} ${f(y0)} L ${f(100 + w)} ${f(y0)} L ${f(100 + w * 1.04)} ${f(y1 - 6)} Q ${f(100 + w)} ${f(y1)} ${f(100 + w - 8)} ${f(y1)} L ${f(100 - w + 8)} ${f(y1)} Q ${f(100 - w)} ${f(y1)} ${f(100 - w * 1.04)} ${f(y1 - 6)} Z`;
    decor = `<path d="${rr(100 + w * 0.45, y1 - 12, 18, 13, 3)}" fill="${shade(c, 0.82)}"/><path d="${rr(100 + w * 0.45, y1 - 12, 18, 13, 3)}" fill="none" stroke="${shade(c, 0.55)}" stroke-width="1.6" stroke-dasharray="3 2.4" opacity="0.8"/>`;
    if (h.leather) decor += `<path d="${d}" fill="none" stroke="${shade(c, 0.5)}" stroke-width="2" stroke-dasharray="3 2.6" opacity="0.6" transform="translate(0 0)"/>`;
    // under the head: the hem is the bit that shows; drawn under the torso so the chin sits over its top
  }
  P.shape(d, { color: c, metal: h.type === 'hauberk', shadow: 0, decor, union: true, name: 'hem' });
}

// a tabard: a cloth over the armour, front and back, its sides open: over the inner shoulders and hanging in front
function drawTabard(P, L, T, tb) {
  const c = tb.col, c2 = tb.col2, w = T.hw * 0.84;
  const pts = fromLeft(cw(offset(T.out, 4))).map(([x, y]) => [100 + Math.max(-w, Math.min(w, x - 100)), y]);
  const y0 = T.cy + T.hd * 0.3, y1 = T.cy + T.hd + 26, fw = T.hw * 0.46;
  const front = `M ${f(100 - fw)} ${f(y0)} L ${f(100 + fw)} ${f(y0)} L ${f(100 + fw)} ${f(y1 - 8)} L 100 ${f(y1)} L ${f(100 - fw)} ${f(y1 - 8)} Z`;
  const d = blob(resample(pts, 120)) + ' ' + front;
  const decor = `<path d="M 100 ${f(y0 - 80)} V ${f(y1 + 4)}" stroke="${c2}" stroke-width="12"/>` + [-1, 1].map((sd) => `<path d="M ${f(100 + sd * (w - 4))} ${f(T.cy - 40)} V ${f(T.cy + 40)}" stroke="${c2}" stroke-width="5" opacity="0.95"/>`).join('') +
    `<path d="${d}" fill="none" stroke="${shade(c, 0.6)}" stroke-width="3" opacity="0.5"/>`;
  P.shape(d, { color: c, shadow: 3, decor, union: true, name: 'tabard' });
}

// the collar: round the neck, drawn before the head (the head sits over it), so its rim shows round the back and sides
function drawCollar(P, L, T, k) {
  const c = k.col, metal = isMetal(k) || k.type === 'gorget' && k.mat !== 'leather' || k.type === 'mail';
  const cy = 106; // the neck is under the middle of the head, whatever the build
  let d, decor = '';
  switch (k.type) {
    case 'band': d = ell(100, cy, 57, 55); decor = `<ellipse cx="100" cy="${f(cy)}" rx="53" ry="51" fill="none" stroke="${shade(c, 0.6)}" stroke-width="1.8" stroke-dasharray="3 2.6" opacity="0.6"/>`; break;
    case 'stand': d = ell(100, cy - 1, 61, 59); decor = k.quilt ? TEX.quilt(null, c) : `<ellipse cx="100" cy="${f(cy - 1)}" rx="57" ry="55" fill="none" stroke="${shade(c, 0.6)}" stroke-width="2" opacity="0.5"/>`; break;
    case 'gorget': { const R = k.high ? 66 : 62; d = ell(100, cy - 1, R, R - 2); for (const dr of [6, 12]) decor += `<ellipse cx="100" cy="${f(cy - 1)}" rx="${R - dr}" ry="${R - 2 - dr}" fill="none" stroke="${shade(c, 0.6)}" stroke-width="2.2" opacity="0.6"/><ellipse cx="100" cy="${f(cy - 2.5)}" rx="${R - dr + 1}" ry="${R - 2 - dr + 1}" fill="none" stroke="${light(c, 1.3)}" stroke-width="1.6" opacity="0.55"/>`; break; }
    case 'mail': { d = edged(Array.from({ length: 120 }, (_, i) => { const a = i / 120 * Math.PI * 2; return [100 + Math.cos(a) * 64, cy + 2 + Math.sin(a) * 62]; }), { type: 'teeth', amp: 2.4 }, 1); decor = TEX.mail({ C: [100, cy + 2], ring: resample(Array.from({ length: 120 }, (_, i) => { const a = i / 120 * Math.PI * 2; return [100 + Math.cos(a) * 64, cy + 2 + Math.sin(a) * 62]; }), 120), hw: 64, cy }, c); break; }
    case 'fur': { const R = k.big ? 70 : k.small ? 58 : 63; const pts = Array.from({ length: 120 }, (_, i) => { const a = i / 120 * Math.PI * 2; return [100 + Math.cos(a) * R, cy + Math.sin(a) * (R - 3)]; }); d = edged(pts, { type: 'tufts', amp: k.big ? 7 : 4.5, per: k.big ? 15 : 13 }, L.seed + 5); decor = TEX.fur({ C: [100, cy], ring: resample(pts, 120), hw: R, cy }, c, 0.55); break; }
    case 'ruff': { const pts = Array.from({ length: 120 }, (_, i) => { const a = i / 120 * Math.PI * 2; return [100 + Math.cos(a) * 66, cy + 4 + Math.sin(a) * 64]; }); d = edged(pts, { type: 'scallop', per: 9, amp: 4 }, 1);
      for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; decor += line(100 + Math.cos(a) * 50, cy + 4 + Math.sin(a) * 48, 100 + Math.cos(a) * 68, cy + 4 + Math.sin(a) * 66, shade(c, 0.7), 1.8, 0.55); } break; }
    case 'cowl': { // a hood worn down: a thick soft fold behind the head and round the neck
      const pts = [[38, 112], [36, 84], [48, 58], [72, 42], [100, 37], [128, 42], [152, 58], [164, 84], [162, 112], [148, 126], [100, 130], [52, 126]];
      d = blob(pts); decor = `<path d="M 50 96 Q 56 60 100 48 Q 144 60 150 96" fill="none" stroke="${shade(c, 0.6)}" stroke-width="3" opacity="0.45"/>` + (k.lining ? `<path d="M 44 104 Q 48 54 100 44 Q 152 54 156 104" fill="none" stroke="${k.lining}" stroke-width="5" opacity="0.9"/>` : ''); break; }
    case 'wizard': { // a stiff fan of a collar standing up behind the head, its edge in shallow points (no horns)
      const R = k.tall ? 70 : 63, n = 7, pts = [];
      for (let i = 0; i <= n * 2; i++) { const a = Math.PI * (1.02 + i / (n * 2) * 0.96), r = i % 2 ? R - 5 : R + 1; pts.push([100 + Math.cos(a) * r, 104 + Math.sin(a) * r * 0.95]); }
      pts.push([156, 118], [100, 122], [44, 118]);
      d = poly(pts);
      const inner = pts.slice(0, n * 2 + 1).map(([x, y]) => [100 + (x - 100) * 0.86, 104 + (y - 104) * 0.86]);
      decor = `<path d="${poly(inner.concat([[150, 118], [50, 118]]))}" fill="${k.lining || shade(c, 0.7)}" opacity="0.95"/>`;
      for (let i = 1; i < n * 2; i += 2) { const a = Math.PI * (1.02 + i / (n * 2) * 0.96); decor += line(100 + Math.cos(a) * (R - 22), 104 + Math.sin(a) * (R - 22), 100 + Math.cos(a) * (R - 6), 104 + Math.sin(a) * (R - 6), shade(c, 0.6), 1.8, 0.5); }
      if (L.deco.includes('embroidery') || k.tall) decor += star(100 + 46, 60, 3.6, '#F2D27A') + star(100 - 46, 60, 3.6, '#F2D27A');
      break; }
    case 'samurai': { // the neck guard (the shikoro's top lame and the collar) as a laced band behind
      d = `M 36 110 C 30 70 58 44 100 44 C 142 44 170 70 164 110 C 156 98 132 84 100 84 C 68 84 44 98 36 110 Z`; decor = [0, 1].map((r) => `<path d="M ${36 + r * 5} ${104 - r * 16} C ${44 + r * 5} ${70 - r * 10} ${70} ${54 - r * 4} 100 ${54 - r * 4} C 130 ${54 - r * 4} ${156 - r * 5} ${70 - r * 10} ${164 - r * 5} ${104 - r * 16}" fill="none" stroke="${k.lace}" stroke-width="3" opacity="0.85"/>`).join(''); break; }
    default: return;
  }
  // a ring, not a disc: the hole is under the head, so worn nothing changes; drawn alone it reads as a collar
  const ring = !['wizard', 'samurai'].includes(k.type);
  P.shape(ring ? d + ' ' + ell(100, cy + 2, 36, 38) : d, { color: c, metal, shadow: 3, decor, union: true, name: 'collar', rule: ring ? 'evenodd' : null });
}

// pauldrons: on the shoulder tips (the Paladin's round plates are the base: 54 x 60 on the 148-wide shoulders)
function drawPauldrons(P, L, T, p) {
  const c = p.col, metal = p.type !== 'cap' && p.type !== 'fur' && p.type !== 'bone' && p.type !== 'mantle' && p.type !== 'puff' && p.type !== 'sode' && p.mat !== 'leather' && p.metal !== false;
  const hw = T.hw, k = Math.min(hw / 74, 1.1), ry0 = Math.max(26, Math.min(34, T.hd * 0.94));
  const sides = p.type === 'manica' ? [p.side || 1] : [-1, 1];
  for (const s of sides) {
    const kind = p.type === 'mismatch' ? (s < 0 ? 'round' : 'square') : p.type;
    const big = p.big ? 1.15 : p.small ? 0.82 : 1;
    let rx = 27 * k * big, ry = 30 * (ry0 / 30) * big;
    if (kind === 'cap') { rx = 19 * k * big; ry = 22 * big; }
    // the Paladin's: the plate stands ~10 past the shoulder tip; never past the picture's edge (x -8 .. 208)
    const reach = { lames: 0.2 + 1.08, flared: 0.2 + 1.08 * 1.12, spiked: 0.2 + 1.08, dragon: 0.2 + 1.08, manica: 0.5 + 0.95 }[kind] || 1;
    let cxo = hw - rx * 0.62; if (cxo + rx * reach > 106) cxo = 106 - rx * reach;
    const cx = 100 + s * cxo, cy = T.cy + 2;
    const trimD = (d) => (p.trim || L.deco.includes('trim')) ? `<path d="${d}" fill="none" stroke="${p.trim || L.trimCol || L.col2 || L.metal}" stroke-width="5"/>` : '';
    const emb = L.deco.includes('emblem') ? emblemAt(cx + s * rx * 0.05, cy - 2, kind === 'cap' ? 6 : 8, L.col2 || '#C63B45', L.metal) : '';
    const rust = (L.cond === 'rusted' && metal) || (L.cond === 'dented' && metal) || L.cond === 'burnt' ? condMarks(P, L, { hw: Math.abs(cx - 100) / 0.9, cy }, c, metal) : '';
    const studs = p.studs || L.deco.includes('rivets') ? Array.from({ length: 5 }, (_, i) => { const a = (-150 + i * 30) * Math.PI / 180 * (s < 0 ? 1 : -1) + (s < 0 ? 0 : Math.PI); const x = cx + Math.cos(a) * rx * 0.72, y = cy + Math.sin(a) * ry * 0.72; return `<circle cx="${f(x)}" cy="${f(y)}" r="2.6" fill="#C9CED8"/><circle cx="${f(x - 0.8)}" cy="${f(y - 0.8)}" r="1" fill="#FFF" opacity="0.85"/>`; }).join('') : '';
    if (kind === 'square') { // a crude plate: a flat squarish piece of darker iron, riveted to a strap, set crooked
      const w = 40 * k, h = 44, x = 100 + s * (hw - w * 0.42), y = T.cy + 1, cc = p.type === 'mismatch' ? shade(c, 0.78) : c, Tq = `translate(${f(x)} ${f(y)}) rotate(${f(s * 9)})`;
      const d = rr(0, 0, w, h, 7);
      const decor = line(-w / 2, 0, w / 2, 0, BELT, 5, 0.95) + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${f(a * (w / 2 - 6))}" cy="${f(b * (h / 2 - 6))}" r="2.4" fill="${light(cc, 1.3)}"/>`).join('') + `<path d="M ${f(-w / 2)} ${f(h * 0.15)} H ${f(w / 2)} V ${f(h / 2)} H ${f(-w / 2)} Z" fill="${shade(cc, 0.6)}" opacity="0.3"/>`;
      P.shape(d, { color: cc, metal: true, T: Tq, shadow: 3, decor: decor + (L.cond === 'rusted' ? '' : ''), union: false });
      continue;
    }
    if (kind === 'round' || kind === 'cap' || kind === 'scale') {
      let d = ell(cx, cy, rx, ry);
      if (L.cond === 'dented' && metal) d = blob(resample(Array.from({ length: 60 }, (_, i) => { const a = i / 60 * Math.PI * 2; const dent = Math.max(0, Math.cos(a - (s < 0 ? 3.4 : -0.3))) ** 6 * 4; return [cx + Math.cos(a) * (rx - dent), cy + Math.sin(a) * (ry - dent)]; }), 60));
      let decor = `<path d="${ell(cx, cy + ry * 0.55, rx, ry * 0.5)}" fill="${shade(c, 0.6)}" opacity="0.35"/>`;
      if (kind === 'scale') decor += TEX.scale({ C: [cx - s * rx, cy], ring: resample(Array.from({ length: 80 }, (_, i) => { const a = i / 80 * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }), 120), hw: rx, cy }, c, 0.9);
      if (kind === 'cap' && p.mat === 'leather') decor += `<path d="${ell(cx, cy, rx - 4, ry - 4)}" fill="none" stroke="${shade(c, 0.55)}" stroke-width="1.8" stroke-dasharray="3 2.6" opacity="0.7"/>`;
      P.shape(d, { color: c, metal: metal || kind === 'round', shadow: 3, decor: decor + studs + rust + trimD(d) + emb, union: true });
    } else if (kind === 'lames' || kind === 'flared' || kind === 'spiked' || kind === 'dragon') {
      // stacked plates down the arm: the lowest (widest, outermost) first, each next one smaller and nearer the neck
      const n = p.n || (kind === 'dragon' ? 3 : 3), flare = kind === 'flared' ? 1.12 : 1;
      for (let i = 0; i < n; i++) {
        const t = i / Math.max(1, n - 1), lrx = rx * flare * (1.08 - t * 0.3), lry = ry * flare * (1.1 - t * 0.28), lx = cx + s * (rx * 0.2 - t * rx * 0.45), ly = cy + 3 - t * 5;
        const d = ell(lx, ly, lrx, lry);
        let decor = `<path d="${ell(lx, ly + lry * 0.6, lrx, lry * 0.45)}" fill="${shade(c, 0.6)}" opacity="0.3"/>`;
        if (kind === 'dragon') decor += TEX.scale({ C: [lx - s * lrx, ly], ring: resample(Array.from({ length: 80 }, (_, j) => { const a = j / 80 * Math.PI * 2; return [lx + Math.cos(a) * lrx, ly + Math.sin(a) * lry]; }), 120), hw: lrx, cy: ly }, c, 1.1);
        if (kind === 'flared' && i === n - 1) decor += `<path d="M ${f(lx - s * lrx * 0.1)} ${f(ly - lry)} Q ${f(lx + s * lrx * 0.25)} ${f(ly)} ${f(lx - s * lrx * 0.1)} ${f(ly + lry)}" stroke="${light(c, 1.35)}" stroke-width="3" fill="none" opacity="0.8"/>`;
        P.shape(d, { color: c, metal: kind !== 'dragon' || p.metal, shadow: 3, decor: decor + (i === n - 1 ? studs + rust + emb : rust) + (i === 0 ? trimD(d) : ''), union: true });
      }
      if (kind === 'flared') { // a raised ridge (haute-piece) standing up at the neck side of the top plate
        const rx2 = rx * 0.5, x = cx - s * rx * 0.3;
        P.shape(`M ${f(x - 3)} ${f(cy - ry * 0.95)} Q ${f(x - s * 10)} ${f(cy)} ${f(x - 3)} ${f(cy + ry * 0.9)} L ${f(x + 3)} ${f(cy + ry * 0.9)} Q ${f(x - s * 4)} ${f(cy)} ${f(x + 3)} ${f(cy - ry * 0.95)} Z`, { color: p.trim || light(c, 1.05), metal: true, shadow: 2, union: true });
      }
      if (kind === 'spiked' || kind === 'dragon') { // spikes (horn for dragon) out from the top plate
        const sc = kind === 'dragon' ? (p.horn || '#E8DFC8') : c, tx = cx + s * rx * 0.2;
        const sp = (kind === 'dragon' ? [[-38, 13], [0, 17], [38, 13]] : [[-40, 17], [0, 22], [40, 17]]).map(([a, len]) => { const ang = (s < 0 ? 180 - a : a), r = ang * Math.PI / 180, nx = Math.cos(r), ny = Math.sin(r), bx = tx + nx * rx * 0.72, by = cy + ny * ry * 0.72;
          return poly([[bx - ny * 5, by + nx * 5], [bx + nx * len, by + ny * len], [bx + ny * 5, by - nx * 5]]); }).join(' ');
        P.shape(sp, { color: sc, metal: kind !== 'dragon', shadow: 3, union: true });
      }
    } else if (kind === 'sode') { // the Samurai's shoulder guards: stacked laced plates, lifted from samurai.svg
      const rows = p.rows || 3, w = 46 * k * (p.flare ? 1.1 : 1), h = 18, x0 = 100 + s * (hw - w * 0.36);
      for (let r = 0; r < rows; r++) {
        const y = T.cy - 25 + r * (54 / Math.max(rows - 1, 2)) * (rows > 3 ? 1.06 : 1), x = x0 + s * r * (p.flare ? 4 : 2.2);
        const d = rr(x, y, w + r * (p.flare ? 4 : 2), h, 7);
        P.shape(d, { color: c, shadow: 3, decor: line(x - w / 2, y, x + w / 2, y, p.lace || '#E8742E', 3, 0.9) + (p.trim ? `<path d="${d}" fill="none" stroke="${p.trim}" stroke-width="5"/>` : '') + (r === rows - 1 ? emb : ''), union: true });
      }
    } else if (kind === 'manica') { // a gladiator's segmented arm guard on one shoulder: curved plates overlapping down the arm
      const n = 4; // like the plate lames, but narrow, curving round the shoulder tip and down the arm
      for (let i = 0; i < n; i++) { const t = i / (n - 1), lrx = rx * (0.95 - t * 0.28), lry = ry * (1.05 - t * 0.3), lx = cx + s * (rx * 0.5 - t * rx * 0.55), ly = cy + 4 - t * 4;
        const d = ell(lx, ly, lrx, lry);
        P.shape(d, { color: c, metal: true, shadow: 3, decor: `<path d="${ell(lx, ly + lry * 0.6, lrx, lry * 0.45)}" fill="${shade(c, 0.6)}" opacity="0.3"/><path d="M ${f(lx + s * lrx * 0.55)} ${f(ly - lry * 0.7)} Q ${f(lx + s * lrx * 0.95)} ${f(ly)} ${f(lx + s * lrx * 0.55)} ${f(ly + lry * 0.7)}" stroke="${light(c, 1.35)}" stroke-width="2.4" fill="none" opacity="0.75"/>`, union: true }); }
      if (p.shield) { // the galerus: a curved plate standing up off the shoulder, like a small wing
        const x = 100 + s * (hw - 4), y = T.cy - 30;
        P.shape(`M ${f(x - s * 22)} ${f(y + 4)} Q ${f(x)} ${f(y - 14)} ${f(x + s * 18)} ${f(y - 8)} Q ${f(x + s * 16)} ${f(y + 6)} ${f(x + s * 6)} ${f(y + 16)} Q ${f(x - s * 8)} ${f(y + 10)} ${f(x - s * 22)} ${f(y + 4)} Z`, { color: c, metal: true, shadow: 3, decor: `<path d="M ${f(x - s * 16)} ${f(y + 2)} Q ${f(x)} ${f(y - 9)} ${f(x + s * 13)} ${f(y - 4)}" stroke="${light(c, 1.35)}" stroke-width="2.6" fill="none" opacity="0.8"/>`, union: true });
      }
    } else if (kind === 'fur') {
      const pts = Array.from({ length: 80 }, (_, i) => { const a = i / 80 * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
      P.shape(edged(pts, { type: 'tufts', amp: 4.5, per: 13, soft: 0.95 }, L.seed + s), { color: c, shadow: 3, decor: TEX.fur({ C: [cx, cy], ring: resample(pts, 120), hw: rx, cy }, c), union: true });
    } else if (kind === 'bone') { // a tusk and a bone plate tied on
      P.shape(ell(cx, cy, rx * 0.8, ry * 0.75), { color: c, shadow: 3, decor: `<path d="M ${f(cx - rx * 0.5)} ${f(cy)} H ${f(cx + rx * 0.5)}" stroke="${shade(c, 0.6)}" stroke-width="2" opacity="0.6"/>` + line(cx - s * 4, cy - ry * 0.7, cx - s * 8, cy + ry * 0.7, '#6B4630', 3.2, 0.9), union: true });
      const tx = cx + s * rx * 0.55; P.shape(ribbon(qcurve([tx, cy - 6], [tx + s * 22, cy - 6], [tx + s * 20, cy - 26], 9), (t) => 4.5 * (1 - t) + 0.6), { color: '#F2EAD6', shadow: 3, union: true });
    } else if (kind === 'mantle') { // a short shoulder cape (a priest's mozzetta): a cloth band over both shoulders
      if (s > 0) continue;
      const pts = fromLeft(cw(offset(T.out, 5)));
      const g = { C: [100, T.cy], ring: resample(pts, 120), hw: T.hw + 5, cy: T.cy };
      const d = blob(resample(pts.map(([x, y]) => [x, Math.min(y, T.cy + T.hd * 0.55)]), 120));
      P.shape(d, { color: c, shadow: 3, decor: (p.trim ? `<path d="${d}" fill="none" stroke="${p.trim}" stroke-width="7"/>` : '') + (L.deco.includes('emblem') ? emblemAt(100 - T.hw * 0.8, T.cy - 4, 7, p.trim || L.metal, '#FFFFFF') : ''), union: true });
    } else if (kind === 'paws') { // a great pelt's forepaws hanging over the shoulders, claws out
      const px = 100 + s * (hw - 4), py = cy + 8, pr = 15 * k;
      const claws = [-30, 0, 30].map((a) => { const r = (s < 0 ? 180 - a : a) * Math.PI / 180, nx = Math.cos(r), ny = Math.sin(r), bx = px + nx * pr * 0.85, by = py + ny * pr * 0.95;
        return poly([[bx - ny * 3.2, by + nx * 3.2], [bx + nx * 9, by + ny * 9], [bx + ny * 3.2, by - nx * 3.2]]); }).join(' ');
      P.shape(claws, { color: '#EDE3CC', shadow: 2, union: true });
      const pts = Array.from({ length: 60 }, (_, i) => { const a = i / 60 * Math.PI * 2; return [px + Math.cos(a) * pr, py + Math.sin(a) * pr * 1.1]; });
      P.shape(edged(pts, { type: 'tufts', amp: 3, per: 9, soft: 0.95 }, L.seed + s), { color: c, shadow: 3, decor: TEX.fur({ C: [px, py], ring: resample(pts, 120), hw: pr, cy: py }, c, 0.5), union: true });
    } else if (kind === 'epaulette') { // a flat oval board on the shoulder, its fringe hanging out over the tip
      const ex = 100 + s * (hw - 12), ew = 15 * k, eh = 22;
      let fr = ''; for (let i = 0; i < 9; i++) { const a = (-48 + i * 12) * Math.PI / 180; fr += ribbon([[ex + s * Math.cos(a) * ew * 0.85, cy + Math.sin(a) * eh * 0.85], [ex + s * Math.cos(a) * (ew + 6), cy + Math.sin(a) * (eh + 3)]], () => 2.1) + ' '; }
      P.shape(fr, { color: shade(c, 0.9), metal: true, shadow: 2, union: true });
      P.shape(ell(ex, cy, ew, eh), { color: c, metal: true, shadow: 3, decor: `<ellipse cx="${f(ex)}" cy="${f(cy)}" rx="${f(ew - 4)}" ry="${f(eh - 4)}" fill="none" stroke="${shade(c, 0.65)}" stroke-width="1.6" opacity="0.7"/>`, union: true });
    } else if (kind === 'puff') { // puffed sleeves: a round gathered puff on each shoulder
      const pr = (p.big ? 22 : 17) * k, px = 100 + s * (hw - pr * 0.5);
      const pts = Array.from({ length: 80 }, (_, i) => { const a = i / 80 * Math.PI * 2; return [px + Math.cos(a) * pr, cy + Math.sin(a) * pr * 1.1]; });
      let decor = ''; for (let i = 0; i < 5; i++) { const a = (-70 + i * 35) * Math.PI / 180; decor += line(px - s * pr * 0.2, cy, px + s * Math.cos(a) * pr, cy + Math.sin(a) * pr, shade(c, 0.65), 2, 0.5); }
      P.shape(edged(pts, { type: 'scallop', per: 10, amp: 2 }, 1), { color: c, shadow: 3, decor, union: true });
    }
  }
}

// straps over the shell: sash, baldric, bandolier, belts, apron straps, stole, harness, laces
function drawStraps(P, L, T, list, skinCol) {
  const hw = T.hw, cy = T.cy;
  const band = (spine, w, col, o = {}) => P.shape(ribbon(spine, () => w), { color: col, shadow: 2.5, union: false, ...o });
  for (const st of list || []) {
    const col = st.col;
    switch (st.type) {
      case 'sash': // over the left shoulder, across the chest (the Monk's)
        band(qcurve([100 - hw * 0.6, cy - 34], [100 - hw * 0.9, cy + 2], [100 - hw * 0.35, cy + 38], 9), 7.5, col || '#8E2F34', { decor: L.deco.includes('embroidery') ? alongRing({ C: [100, cy], ring: [[0, 0]], hw }, 1, 99, () => '') : '' });
        band(qcurve([100 + hw * 0.35, cy - 30], [100 + hw * 0.7, cy - 18], [100 + hw * 0.98, cy - 6], 7), 6, shade(col || '#8E2F34', 0.88));
        break;
      case 'baldric': // a sword belt over the right shoulder, with a buckle
        band(qcurve([100 + hw * 0.55, cy - 34], [100 + hw * 0.92, cy - 2], [100 + hw * 0.5, cy + 36], 9), 5.5, col || BELT);
        P.shape(rr(100 + hw * 0.86, cy + 2, 12, 10, 2.5), { color: L.metal, metal: true, shadow: 2, decor: `<rect x="${f(100 + hw * 0.86 - 3)}" y="${f(cy - 0.5)}" width="6" height="5" fill="${INK}" opacity="0.5"/>` });
        break;
      case 'bandolier': // a strap of pouches over the left shoulder
        { const sp = qcurve([100 - hw * 0.55, cy - 34], [100 - hw * 0.94, cy - 2], [100 - hw * 0.5, cy + 36], 11); band(sp, 5, col || BELT);
          for (const i of [3, 5, 7]) P.shape(rr(sp[i][0], sp[i][1], 11, 9, 2.5), { color: shade(col || BELT, 1.15), shadow: 2.5, decor: `<rect x="${f(sp[i][0] - 5.5)}" y="${f(sp[i][1] - 4.5)}" width="11" height="3.2" fill="${shade(col || BELT, 0.7)}" opacity="0.7"/>` }); }
        break;
      case 'xstraps': for (const s of [-1, 1]) band(qcurve([100 + s * hw * 0.5, cy - 32], [100 + s * hw * 0.85, cy], [100 + s * hw * 0.5, cy + 34], 9), 4.6, col || BELT); break;
      case 'apron': // the apron's neck strap and ties: over each shoulder near the neck
        for (const s of [-1, 1]) band(qcurve([100 + s * 44, cy - 30], [100 + s * 56, cy], [100 + s * 50, cy + 30], 9), 4.4, col || '#E9E1CC');
        break;
      case 'stole': // a priest's stole: a band from behind the neck forward over each shoulder, its ends hanging in front
        for (const s of [-1, 1]) band(qcurve([100 + s * 42, cy - 36], [100 + s * 60, cy - 2], [100 + s * 40, cy + 54], 11), 7, col || '#C63B45', { decor: st.trim ? `<path d="${ribbon(qcurve([100 + s * 42, cy - 36], [100 + s * 60, cy - 2], [100 + s * 40, cy + 54], 11), () => 7)}" fill="none" stroke="${st.trim}" stroke-width="3.5"/>` : '' });
        break;
      case 'harness': // a gladiator's chest strap over one shoulder, a ring where the straps meet, a belt strap at the back
        band(qcurve([100 - hw * 0.55, cy - 34], [100 - hw * 0.9, cy + 2], [100 - hw * 0.45, cy + 36], 9), 5.5, col || '#7A4A2E');
        band(qcurve([100 + hw * 0.5, cy - 32], [100 + hw * 0.62, cy - 18], [100 + hw * 0.78, cy - 4], 7), 4.5, col || '#7A4A2E');
        P.shape(circ(100 - hw * 0.84, cy - 2, 5.5) + ' ' + circ(100 - hw * 0.84, cy - 2, 2.6), { color: L.metal, metal: true, shadow: 2, rule: 'evenodd' });
        break;
      case 'laces': for (const s of [-1, 1]) for (let i = 0; i < 3; i++) P.raw(dash(100 + s * hw * 0.8, cy - 10 + i * 9, s * 20, 9, '#E9DCC0', 2.2, 0.9)); break;
      case 'thong': for (const s of [-1, 1]) band(qcurve([100 + s * hw * 0.6, cy - 30], [100 + s * hw * 0.84, cy], [100 + s * hw * 0.62, cy + 30], 7), 2.6, col || '#5E3E2C'); break;
      case 'buckles': // the straps holding a breastplate on: over each shoulder, a buckle on top
        for (const s of [-1, 1]) { band(qcurve([100 + s * hw * 0.6, cy - 32], [100 + s * hw * 0.82, cy - 2], [100 + s * hw * 0.64, cy + 30], 7), 4, col || BELT); P.shape(rr(100 + s * hw * 0.8, cy - 2, 9, 8, 2), { color: L.metal, metal: true, shadow: 2 }); }
        break;
      case 'belt': case 'rope': { // round the waist: seen on a belly (fat build), or as the knot and its ends at the side
        const rope = st.type === 'rope', c2 = col || (rope ? ROPE : BELT);
        if (T.belly) { const sp = qcurve([100 - hw - 2, cy + 24], [100, cy + 78], [100 + hw + 2, cy + 24], 13); band(sp, rope ? 3.8 : 5, c2); if (!rope) P.shape(rr(sp[6][0], sp[6][1], 12, 11, 2.5), { color: L.metal, metal: true, shadow: 2 }); }
        // the knot or buckle peeking out at the left hip, its ends hanging forward
        const x = 100 - hw * 0.86, y = cy + T.hd * 0.7;
        if (rope) { band([[x + 1, y], [x - 2, y + 7], [x - 4, y + 13]], 2.6, shade(c2, 0.9)); band([[x + 3, y], [x + 6, y + 6], [x + 6, y + 12]], 2.6, shade(c2, 0.9)); P.shape(circ(x + 2, y, 5), { color: c2, shadow: 2 }); }
        else { band([[x, y - 4], [x - 2, y + 8], [x - 1, y + 16]], 3, c2); }
        break;
      }
      case 'pouch': { // a pouch hanging off the belt at the hip, out past the side of the body
        const s = st.side || 1, x = 100 + s * (hw - 2), y = cy + T.hd * 0.55;
        P.shape(`M ${f(x - 9)} ${f(y - 8)} L ${f(x + 9)} ${f(y - 8)} L ${f(x + 10)} ${f(y + 6)} Q ${f(x + 9)} ${f(y + 12)} ${f(x)} ${f(y + 12)} Q ${f(x - 9)} ${f(y + 12)} ${f(x - 10)} ${f(y + 6)} Z`, { color: col || '#9C6A40', shadow: 3, decor: `<path d="M ${f(x - 10)} ${f(y - 8)} L ${f(x + 10)} ${f(y - 8)} L ${f(x + 9)} ${f(y + 1)} Q ${f(x)} ${f(y + 4)} ${f(x - 9)} ${f(y + 1)} Z" fill="${shade(col || '#9C6A40', 0.75)}"/><circle cx="${f(x)}" cy="${f(y + 1.5)}" r="2" fill="${L.metal}"/>`, union: true });
        break;
      }
    }
  }
}

// cuffs: the sleeve ends, on the back of each fist (like the Monk's wraps); a bell sleeve flares out behind the fist
function cuffSvg(P, L, T, cu, side) {
  if (!cu) return { behind: '', over: '' };
  if (cu.one !== undefined && cu.one !== 0 && cu.one !== side) return { behind: '', over: '' };
  const [w, h] = T.hand, [cx, cy, a] = side < 0 ? T.hl : T.hr, Tf = `translate(${f(cx)} ${f(cy)}) rotate(${f(a)})`, c = cu.col || '#E9E1CC';
  const mark = (fn) => { const b = P.out.length; fn(); return P.out.splice(b).join(''); };
  let behind = '', over = '';
  const y0 = -h / 2;
  switch (cu.type) {
    case 'bell': { const W = w * (cu.big ? 2.1 : 1.75), d = cu.ragged ? poly([[-W / 2, y0 - 12], [W / 2, y0 - 12], [W / 2 + 2, y0 + 3], [W * 0.3, y0 + 7], [W * 0.12, y0 + 2], [-W * 0.08, y0 + 8], [-W * 0.3, y0 + 2], [-W / 2 - 2, y0 + 6]]) : `M ${f(-W * 0.36)} ${f(y0 - 14)} L ${f(W * 0.36)} ${f(y0 - 14)} Q ${f(W / 2 + 3)} ${f(y0 + 2)} ${f(W / 2)} ${f(y0 + 7)} Q 0 ${f(y0 + 12)} ${f(-W / 2)} ${f(y0 + 7)} Q ${f(-W / 2 - 3)} ${f(y0 + 2)} ${f(-W * 0.36)} ${f(y0 - 14)} Z`;
      behind = mark(() => P.shape(d, { color: c, T: Tf, shadow: 3, catch: false, decor: `<ellipse cx="0" cy="${f(y0 + 5)}" rx="${f(W * 0.38)}" ry="5" fill="${shade(c, 0.45)}" opacity="0.6"/>` + (cu.trim ? `<path d="${d}" fill="none" stroke="${cu.trim}" stroke-width="5"/>` : '') }));
      break; }
    case 'band': case 'rolled': case 'padded': case 'lace': case 'wrap': case 'bracer': case 'mail': case 'vambrace': case 'turned': {
      const thick = { turned: 10, band: 6, rolled: 8.5, padded: 9, lace: 7, wrap: 9, bracer: 8, mail: 7, vambrace: 9 }[cu.type], W = w + ({ turned: 8, rolled: 4, padded: 6, vambrace: cu.flare ? 9 : 5, lace: 6 }[cu.type] || 3);
      let d = rr(0, y0 + thick / 2 - 1.5, W, thick, Math.min(thick / 2, 3.5));
      if (cu.type === 'lace') d = edged(Array.from({ length: 60 }, (_, i) => { const t = i / 60 * Math.PI * 2; return [Math.cos(t) * W / 2, y0 + 2 + Math.sin(t) * thick / 2]; }), { type: 'scallop', per: 5, amp: 1.6 }, 1);
      if (cu.type === 'vambrace' && cu.flare) d = poly([[-W / 2 + 3, y0 - 5], [W / 2 - 3, y0 - 5], [W / 2 + 3, y0 + thick - 2], [-W / 2 - 3, y0 + thick - 2]]);
      let decor = '';
      if (cu.type === 'turned') decor = [-1, 1].map((i) => `<circle cx="${f(i * W / 4)}" cy="${f(y0 + 3.5)}" r="1.8" fill="${shade(c, 0.6)}"/>`).join('');
      if (cu.type === 'rolled') decor = line(-W / 2, y0 + 3.5, W / 2, y0 + 3.5, shade(c, 0.7), 1.8, 0.6);
      if (cu.type === 'wrap') decor = [0, 1, 2].map((i) => line(-W / 2, y0 + i * 3.2, W / 2, y0 + 2 + i * 3.2, shade(c, 0.75), 1.4, 0.7)).join('');
      if (cu.type === 'padded') decor = [-1, 0, 1].map((i) => line(i * W / 3.2, y0 - 1, i * W / 3.2, y0 + thick - 2, shade(c, 0.6), 1.6, 0.6)).join('');
      if (cu.type === 'mail') decor = TEX.mail({ C: [0, y0 - 20], ring: resample([[-W / 2, y0 + thick], [W / 2, y0 + thick], [W / 2, y0 - 2], [-W / 2, y0 - 2]], 60), hw: W, cy: y0 }, c);
      if (cu.studs) decor += [-1, 0, 1].map((i) => `<circle cx="${f(i * W / 3.4)}" cy="${f(y0 + thick / 2 - 1.5)}" r="1.9" fill="#C9CED8"/>`).join('');
      over = mark(() => P.shape(d, { color: c, metal: cu.type === 'vambrace' || cu.type === 'mail', T: Tf, shadow: 2, catch: false, decor }));
      break; }
  }
  return { behind, over };
}

// ---------------------------------------------------------------- the whole figure
// folkSpec: the person (js/folk.js). bodySpec: the garment. o.alone: the garment by itself, no person (for the boards)
export function bodyParts(folkSpec, bodySpec) {
  const sp = normal(folkSpec), L = resolveBody(bodySpec), T = torso(sp.body), P = new Painter();
  const skinCol = SKINS[sp.skin].c;
  if (L.hem) drawHem(P, L, T, L.hem);
  if (L.shell && L.shell.bare) skinShell(P, T, skinCol);
  else {
    if (L.under || (L.shell && (L.shell.vest || L.shell.inset))) drawShell(P, { ...L, cond: L.cond === 'burnt' ? 'burnt' : 'new', deco: [] }, T, { tex: 'linen', bulk: 0, col: '#DCCFAC', ...(L.under || {}) }, 'under');
    if (L.shell && L.shell.oneShoulder) { // one shoulder bare: the robe over the other, its edge running down across the chest
      skinShell(P, T, skinCol);
      const s = L.shell.oneShoulder; const bulk = L.shell.bulk || 0;
      const pts = fromLeft(cw(offset(T.out, bulk))).map(([x, y]) => (s * (x - 100) < -T.hw * 0.35 - (y - T.cy) * 0.9 ? null : [x, y])).filter(Boolean);
      P.shape(blob(resample(pts, 120)), { color: L.shell.col, shadow: 3, decor: TEX.linen({ C: [100, T.cy], ring: resample(pts, 120), hw: T.hw, cy: T.cy }, L.shell.col) + condMarks(P, L, { hw: T.hw, cy: T.cy }, L.shell.col, false), union: true });
    } else if (L.shell) drawShell(P, L, T, L.shell, 'shell');
  }
  drawStraps(P, L, T, (L.straps || []).filter((s) => s.type !== 'pouch'), skinCol);
  if (L.tabard) drawTabard(P, L, T, L.tabard);
  if (L.collar) drawCollar(P, L, T, L.collar);
  if (L.pauldrons) drawPauldrons(P, L, T, L.pauldrons);
  drawStraps(P, L, T, (L.straps || []).filter((s) => s.type === 'pouch'), skinCol);
  if (L.deco.includes('emblem') && !L.pauldrons) P.raw(emblemAt(100 - T.hw * 0.8, T.cy - 3, 7, L.col2 || '#C63B45', L.metal));
  const bodyOut = P.out.splice(0);
  const cl = cuffSvg(P, L, T, L.cuffs, -1), cr = cuffSvg(P, L, T, L.cuffs, 1);
  return { L, T, defs: P.defs.join('\n'), body: bodyOut.join('\n'), union: P.union.join(' '), cuffs: { l: cl, r: cr } };
}

export function dressedSvg(folkSpec = {}, bodySpec = {}) {
  const fs = { ...folkSpec, tunic: 'sack', jewels: (folkSpec.jewels || []).filter((j) => j !== 'armbands') };
  let svg = folkSvg(fs);
  const g = bodyParts(fs, bodySpec);
  const lines = svg.split('\n');
  const bi = lines.findIndex((l) => l.startsWith('<g id="body"'));
  // the line after #body opens is folk's tunic over the shoulders; on the fat build two more (the rope's knot) follow
  const tun = lines[bi + 1], m = tun.match(/<use href="#(s\d+)"/);
  const drop = normal(fs).body === 'fat' ? 3 : 1;
  lines.splice(bi + 1, drop, g.body);
  svg = lines.join('\n');
  // later shadows (the head's, the hair's, the fists') fall on the garment: its silhouette takes the old tunic's id
  if (m) svg = svg.replace(new RegExp(`<path id="${m[1]}" d="[^"]*"`), `<path id="${m[1]}" d="${g.union}"`);
  svg = svg.replace('</defs>', g.defs + '\n</defs>');
  // the cuffs: a bell sleeve behind the fist, a band over its back edge
  for (const [id, c] of [['arm-l', g.cuffs.l], ['arm-r', g.cuffs.r]]) {
    if (!c.behind && !c.over) continue;
    const ls = svg.split('\n'), ai = ls.findIndex((l) => l.startsWith(`<g id="${id}"`));
    ls.splice(ai + 2, 0, c.over); ls.splice(ai + 1, 0, c.behind);
    svg = ls.join('\n');
  }
  return svg.replace(/<!-- FOLK \(round 19[^>]*-->/, (s) => s.replace('FOLK (round 19, lane bases19; made by js/folk.js, do not edit by hand)', `FOLK in body gear (round 24, lane a24-body; js/gear-body.js): ${g.L.name}${g.L.cond !== 'new' ? ', ' + g.L.cond : ''}${g.L.deco.length ? ', ' + g.L.deco.join(', ') : ''}.`));
}

// the garment alone (no person), for boards: the plain figure's frame with only the gear, on the body type given
export function bodyAloneSvg(bodySpec = {}, bodyType = 'average') {
  const g = bodyParts({ body: bodyType }, bodySpec);
  const c = (x) => (x.behind || '') + (x.over || '');
  // the cuffs need the fist's place: drawn in the same frames, without the fist
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- BODY GEAR alone (round 24, lane a24-body): ${g.L.name} -->\n<defs>\n${g.defs}\n</defs>\n<g id="sprite">\n<g id="body">\n${g.body}\n</g>\n<g id="arm-l">${c(g.cuffs.l)}</g>\n<g id="arm-r">${c(g.cuffs.r)}</g>\n</g>\n</svg>\n`;
}

// ---------------------------------------------------------------- the catalogue of finished items (for boards and a shop)
// every item is just a spec: any of them can be recoloured, worn, torn, trimmed...
const I = (id, name, family, spec) => [id, { name, family, spec }];
export const BODY_ITEMS = Object.fromEntries([
  ...Object.entries(KINDS).flatMap(([k, K]) => K.grades.map((g, i) => I(K.grades.length > 1 ? `${k}-${i}` : k, g, K.family, { kind: k, grade: i }))),
]);
