// Back-slot gear (round 24, lane a24-cloaks). The designer: "Get agents to make BUNCH OF ASSETS. Trying as hard to stay
// with the stuff we have now." This lane's pool is the back slot of the planned unit creator (docs/creator22.md,
// docs/creator22b.md): capes, cloaks, mantles and shawls, pelts, feathered cloaks, scarves, banners, quivers, back
// scabbards, packs, wings.
//
// Everything is built in code from a spec, never a finished picture: backPieces(spec, fit) draws a piece into up to four
// layers, and dressSvg(folkSpec, backSpec) puts it on a js/folk.js person:
//   back  : behind everything (#back, data-pivot: it lags behind turns like the heroes' capes, js/parts.js pose.back)
//   gear  : behind everything but rigid (#back-gear, no pivot: quivers, packs, scabbards, banners)
//   over  : on the shoulders, under the head (the part of a cloak, mantle, pelt or strap lying ON the body)
//   top   : on the head (a hood up, a pelt's head worn as a hood, a face scarf)
// The look is the heroes' (tools/art-heroart/A2/lib.py, as js/folk.js ports it): soft top-left-lit fills, a darker right
// side, contact shadows cast down onto what is under, no outline in the file (js/parts.js adds it). Top-down, front = +y,
// the 220 box centred at 100,100.
//
// Rules kept: a garment sits on the body and hugs it; the fists pass in front, nothing wraps over them. A grade step
// changes a shape seen from above (length, width, hem, collar, hood, train), colour never counts: c1 / c2 are the
// player's two colours, any piece. A school touch is an effect on the hem (embers, icicles, drips...), never a recolour.
import { shade, light, folkSvg, normal as normalFolk, dice } from './folk.js';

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
const cw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts); // clockwise on screen (y down): positive area
const poly = (pts) => 'M ' + cw(pts).map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
function blob(pts, t = 1) { // a closed smooth curve through the points (Catmull-Rom as cubic Beziers), made clockwise
  pts = cw(pts); const n = pts.length; let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
const mirrorX = (pts, cx = 100) => pts.map(([x, ...r]) => [2 * cx - x, ...r]);
const symm = (half) => half.concat(mirrorX(half.slice().reverse())); // a left half, one end to the other -> the whole
const qcurve = (p0, p1, p2, n = 9) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]]; });
const ccurve = (p0, p1, p2, p3, n = 12) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; });
function ribbon(spine, wAt) { // a strip along a spine, half-width wAt(t), round ends
  const n = spine.length, L = [], R = [];
  spine.forEach(([x, y], i) => {
    const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, n - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = wAt(i / (n - 1)); L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]);
  });
  return blob(L.concat(R.reverse()), 0.85);
}
const band = (spine, w) => ribbon(spine, () => w);
const frame = (x, y, a, s = 1) => `translate(${f(x)} ${f(y)}) rotate(${f(a)})${s !== 1 ? ` scale(${s})` : ''}`;
const line = (pts, col, w, op = 1, cap = 'round') => `<path d="M ${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ')}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="${cap}" stroke-linejoin="round" opacity="${op}"/>`;
const dash = (x, y, a, len, col, w = 2.4, op = 0.7) => { const r = a * Math.PI / 180, dx = Math.cos(r) * len / 2, dy = Math.sin(r) * len / 2; return line([[x - dx, y - dy], [x + dx, y + dy]], col, w, op); };
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------------------------------------------------------------- dense outlines: resample, normals, edge profiles
// An outline is a list of points [x, y, w] (w: how free that stretch of edge is: 0 where it is sewn on or hidden under the
// body, 1 along a hem). Profiles push free edges out (lobes, dags, fur, feathers) and conditions bite into them (fray,
// tears, burns), measured along the edge, so a lobe is the same size on a short cape and a long one.
function resample(pts, step, closed = true) {
  const P = closed ? pts.concat([pts[0]]) : pts, out = [];
  let carry = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const [x0, y0, w0 = 1] = P[i], [x1, y1, w1 = 1] = P[i + 1], L = Math.hypot(x1 - x0, y1 - y0);
    let s = carry;
    while (s < L) { const t = s / L; out.push([lerp(x0, x1, t), lerp(y0, y1, t), lerp(w0, w1, t)]); s += step; }
    carry = s - L;
  }
  if (!closed) out.push(P[P.length - 1]);
  return out;
}
function normals(pts) { // outward normals of a clockwise (screen) loop
  const n = pts.length;
  return pts.map((_, i) => { const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [dy / d, -dx / d]; });
}
const fr = (v) => v - Math.floor(v);
// a hem profile: offset (out from the edge) at arc length s. rnd: steady noise for the uneven ones.
export const HEMS = {
  straight: () => 0,
  scallop: (s, o) => (o.d ?? 6) * Math.pow(Math.abs(Math.sin(Math.PI * s / (o.p ?? 24))), 0.6),
  wave: (s, o) => (o.d ?? 5) * (0.5 + 0.5 * Math.sin(2 * Math.PI * s / (o.p ?? 34))),
  fur: (s, o) => (o.d ?? 3.4) * Math.sqrt(Math.abs(Math.sin(Math.PI * s / (o.p ?? 7.5)))),
  feather: (s, o) => (o.d ?? 8) * Math.pow(Math.sin(Math.PI * fr(s / (o.p ?? 13))), 0.55),
  dag: (s, o) => { const q = fr(s / (o.p ?? 17)) - 0.5, h = 0.36; return Math.abs(q) < h ? (o.d ?? 10) * Math.sqrt(1 - (q / h) * (q / h)) : 0; },
  mail: (s, o) => (o.d ?? 2.6) * Math.sqrt(Math.abs(Math.sin(Math.PI * s / (o.p ?? 6)))),
  fringe: (s, o) => { const q = fr(s / (o.p ?? 4.2)); return q < 0.55 ? (o.d ?? 7) : 0; },  // tassels: thin strands with gaps
  points: (s, o) => (o.d ?? 9) * (1 - Math.abs(2 * fr(s / (o.p ?? 20)) - 1)),          // sharp points (a jester's or a demon's)
  // a hide's edge: tufts of fur of uneven length (the Bearskin's hide), steady per tuft
  tufts: (s, o) => { const p = o.p ?? 11, k = Math.floor(s / p), q = fr(s / p), n = fr(Math.sin(k * 12.9898 + (o.seed || 1) * 78.233) * 43758.5453); return (o.d ?? 8) * (0.45 + 0.75 * n) * Math.pow(1 - Math.abs(2 * q - 1), 1.25); },
  curls: (s, o) => (o.d ?? 4.5) * Math.sqrt(Math.abs(Math.sin(Math.PI * s / (o.p ?? 10)))),   // fleece: round curls
};
// a condition, on top of a profile: noise from the edge's own dice
function condOffset(kind, s, rnd, memo) {
  if (kind === 'frayed') { // fine uneven teeth and the odd loose thread
    const k = Math.floor(s / 3.2), q = fr(s / 3.2); memo.f ??= []; memo.f[k] ??= 1.2 + rnd() * 2.2 + (rnd() < 0.08 ? 4 : 0);
    return -memo.f[k] * Math.abs(2 * q - 1) + memo.f[k] * 0.2;
  }
  if (kind === 'torn') { // tatters: strips of uneven length with deep cuts between
    memo.t ??= []; let a = 0, i = 0;
    while (true) { memo.t[i] ??= { w: 9 + rnd() * 9, d: rnd() * 13, cut: rnd() < 0.35 }; if (a + memo.t[i].w > s) break; a += memo.t[i].w; i++; if (i > 400) break; }
    const st = memo.t[i], q = (s - a) / st.w, edge = Math.pow(Math.abs(2 * q - 1), 5);
    return -st.d - edge * (st.cut ? 14 : 6) + 4;
  }
  if (kind === 'burnt') { // eaten unevenly by fire: ragged bites of mixed size
    const k = Math.floor(s / 6.5), q = fr(s / 6.5); memo.b ??= []; memo.b[k] ??= 2 + rnd() * 5;
    return -memo.b[k] * Math.pow(Math.sin(Math.PI * q), 0.7) - 1.5;
  }
  return 0;
}
// shape an outline: base points [x, y, w] (clockwise or not), profile name + options, condition. Returns the loop of points
// and per point its weight and arc length (for fold lines, trims and touches along the hem).
const FOLD_HEMS = new Set(['scallop', 'wave', 'dag']);
function shapeEdge(base, { hem = 'straight', ho = {}, cond = 'clean', seed = 1, step = 1.3, phase = 0 } = {}) {
  let pts = resample(cw(base.map((p) => [p[0], p[1], p[2] ?? 1])), step);
  const nr = normals(pts), rnd = dice(seed * 7919 + 13), memo = {}, prof = HEMS[hem] || HEMS.straight;
  // cloth folds (scallop, wave) only on the hem proper (w close to 1), not down the sides; ho.n: that many lobes on it
  const pw = (w) => (FOLD_HEMS.has(hem) ? clamp((w - 0.9) / 0.1, 0, 1) : Math.min(1, w * 1.6));
  if (ho.n) { let len = 0; pts.forEach((p, i) => { if (i && p[2] > 0.9 && pts[i - 1][2] > 0.9) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); }); ho = { ...ho, p: len / ho.n }; }
  // arc length counted along free stretches only, so the lobes start where the hem starts
  let s = phase; const out = [];
  pts.forEach((p, i) => {
    const w = p[2], fw = pw(w); if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) * (FOLD_HEMS.has(hem) ? (fw > 0 ? 1 : 0) : (w > 0.02 ? 1 : 0));
    let o = fw > 0 ? prof(s, ho) * fw : 0;
    if (cond !== 'clean' && cond !== 'patched' && w > 0.02) o += condOffset(cond, s, rnd, memo) * Math.min(1, w * 1.4);
    out.push([p[0] + nr[i][0] * o, p[1] + nr[i][1] * o, w, s]);
  });
  return { pts: out, base: pts, nr, d: 'M ' + out.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z' };
}

// ---------------------------------------------------------------- the builder (js/folk.js's Sprite, with its own ids and layers)
const INK = '#2B2230';
const LAYERS = ['back', 'gear', 'over', 'top'];
class Kit {
  constructor(pre = 'k', ext = {}) {
    this.pre = pre; this.defs = []; this.n = 0; this.cache = new Map();
    this.L = {}; this.mine = {}; LAYERS.forEach((l) => { this.L[l] = []; this.mine[l] = []; });
    this.ext = { over: ext.over || [], top: ext.top || [] }; // shapes of the person a layer's shadows may fall on
    this.head = ext.head || null; this.headD = ext.headD || HEAD_ROUND;
  }
  id(k) { return this.pre + k + (++this.n); }
  grad(c, kind) {
    const key = c + kind; if (this.cache.has(key)) return this.cache.get(key);
    const i = this.pre + 'g' + (this.cache.size + 1);
    if (kind === 'fill') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.1)}"/><stop offset="1" stop-color="${shade(c, 0.86)}"/></linearGradient>`);
    else if (kind === 'side') { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" x1="0.45" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.42"/></linearGradient>`); }
    // one paint over the whole figure, so a cloak made of several shapes (drape, shoulders, hood) is one mass of cloth
    else if (kind === 'ufill') this.defs.push(`<linearGradient id="${i}" x1="58" y1="-8" x2="104" y2="168" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${light(c, 1.12)}"/><stop offset="1" stop-color="${shade(c, 0.8)}"/></linearGradient>`);
    else if (kind === 'uside') { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" x1="104" y1="0" x2="196" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.45"/></linearGradient>`); }
    this.cache.set(key, i); return i;
  }
  // o: color (+ its fill and side shade) | fill; u (the figure-wide paint); T; shadow (how far down the contact shadow falls);
  // on (shape ids it falls on; default: what this layer drew before, and the person under it); decor (clipped inside); rule
  shape(layer, d, o = {}) {
    const { color = null, fill = null, u = false, T = '', shadow = 3.5, sop = 0.3, side = true, decor = '', over = null, on = null, rule = null, name = null, op = null } = o;
    const sid = this.id('s'), tr = T ? ` transform="${T}"` : '', frl = rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : '';
    this.defs.push(`<path id="${sid}" d="${d}"${frl}/>`);
    let s = '';
    const under = on || this.ext[layer]?.concat(this.mine[layer].map((x) => x[0])) || this.mine[layer].map((x) => x[0]);
    const tOf = (id) => (this.mine[layer].find((x) => x[0] === id) || [])[1] || '';
    if (shadow && under.length) {
      const cid = this.id('u');
      this.defs.push(`<clipPath id="${cid}">${under.map((id) => `<use href="#${id}"${tOf(id) ? ` transform="${tOf(id)}"` : ''}/>`).join('')}</clipPath>`);
      s += `<g clip-path="url(#${cid})"><use href="#${sid}" transform="translate(0 ${shadow}) ${T}" fill="${INK}" opacity="${sop}"/></g>`;
    }
    const opa = op != null ? ` opacity="${op}"` : '';
    s += `<use href="#${sid}"${tr} fill="${fill || `url(#${this.grad(color, u ? 'ufill' : 'fill')})`}"${opa}/>`;
    if (side && color) s += `<use href="#${sid}"${tr} fill="url(#${this.grad(color, u ? 'uside' : 'side')})"${opa}/>`;
    if (over) s += `<use href="#${sid}"${tr} fill="${over}"/>`;
    if (decor) { const cid = this.id('c'); this.defs.push(`<clipPath id="${cid}"><use href="#${sid}"${tr}/></clipPath>`); s += `<g clip-path="url(#${cid})">${T ? `<g transform="${T}">${decor}</g>` : decor}</g>`; }
    if (o.catch !== false) this.mine[layer].push([sid, T]);
    if (name) this[name] = sid;
    this.L[layer].push(s);
    return sid;
  }
  raw(layer, s) { this.L[layer].push(s); }
  // the head's shadow on what this layer drew (a layer drawn before the head that the head will cover)
  headShadow(layer, k = 5, op = 0.3) {
    if (!this.head || !this.mine[layer].length) return;
    const cid = this.id('h');
    this.defs.push(`<clipPath id="${cid}">${this.mine[layer].map(([id, t]) => `<use href="#${id}"${t ? ` transform="${t}"` : ''}/>`).join('')}</clipPath>`);
    this.L[layer].push(`<g clip-path="url(#${cid})"><use href="#${this.head}" transform="translate(0 ${k})" fill="${INK}" opacity="${op}"/></g>`);
  }
}
const HEAD_ROUND = 'M 100 47.8 C 129.6 47.8 147.8 68.7 147.8 98.3 C 147.8 122.6 136.5 140 120.9 147.8 C 113.9 151.3 107 153.1 100 153.1 C 93 153.1 86.1 151.3 79.1 147.8 C 63.5 140 52.1 122.6 52.1 98.3 C 52.1 68.7 70.4 47.8 100 47.8 Z';

// ---------------------------------------------------------------- fitting to the folk body types (js/folk.js bodyOf)
// hw: half the shoulders' width; top / bot: the shoulders' back and front edge at the middle; cy: where the arms turn.
// sx, sy: how a piece drawn for the average body stretches to this one (sy keeps a cape's hem inside the box).
const FITS = {
  average: { hw: 74, top: 76, bot: 140, cy: 108 },
  skinny: { hw: 65, top: 84, bot: 126, cy: 104 },
  fat: { hw: 84, top: 60, bot: 150, cy: 112 },
  brute: { hw: 98, top: 65, bot: 146, cy: 110 },
  feminine: { hw: 63, top: 80, bot: 146, cy: 104 },
  old: { hw: 67, top: 63, bot: 128, cy: 96 },
  young: { hw: 62, top: 81, bot: 135, cy: 108 },
};
export function fitFor(body = 'average') {
  const b = FITS[body] || FITS.average;
  return { body, ...b, sx: b.hw / 74, sy: (b.top + 20) / 96, X: (x) => 100 + (x - 100) * (b.hw / 74), Y: (y) => y * ((b.top + 20) / 96), // back pieces: hem anchored at y = 0
    OX: (x) => 100 + (x - 100) * (b.hw / 74), OY: (y) => (y <= 108 ? b.cy + (y - 108) * ((b.cy - b.top) / 32) : b.cy + (y - 108) * ((b.bot - b.cy) / 32)) }; // over pieces: the shoulder band mapped
}
// the shoulder band of a body as a loop of points (for anything that covers the shoulders), grown by e
function shoulderLoop(B, e = 0, n = 72) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const x = 100 + (B.hw + e) * Math.sign(c) * Math.pow(Math.abs(c), 0.78);
    const y = B.cy + (s < 0 ? (B.cy - B.top + e) : (B.bot - B.cy + e)) * Math.sign(s) * Math.pow(Math.abs(s), 0.9);
    pts.push([x, y]);
  }
  return pts;
}

// ---------------------------------------------------------------- materials, colours, the things you can pick
// A material is a default colour (the player's colour picker overrides it), a hem the cloth makes by itself, and a
// surface (weave ticks, fur strokes, rings, scales, feathers), drawn inside the shape.
export const MATERIALS = {
  sack: { name: 'Sackcloth', c: '#C6AD82', hem: 'straight', cond: 'frayed', surf: 'weave' },
  wool: { name: 'Wool', c: '#8E6E5A', hem: 'scallop', surf: 'folds' },
  linen: { name: 'Linen', c: '#DCCFAC', hem: 'wave', surf: 'folds' },
  leather: { name: 'Leather', c: '#94613E', hem: 'straight', surf: 'stitch' },
  fur: { name: 'Fur', c: '#8A6448', hem: 'fur', surf: 'fur' },
  silk: { name: 'Silk', c: '#B23A48', hem: 'wave', surf: 'sheen' },
  velvet: { name: 'Velvet', c: '#6E2E5E', hem: 'scallop', surf: 'folds' },
  mail: { name: 'Mail', c: '#A7AFBC', hem: 'mail', surf: 'rings' },
  scale: { name: 'Scale', c: '#4E7F6A', hem: 'feather', ho: { p: 9, d: 4 }, surf: 'scales' },
  feather: { name: 'Feathers', c: '#3F3B4E', hem: 'feather', surf: 'feathers' },
};
export const CONDITIONS = { clean: 'Clean', frayed: 'Frayed', torn: 'Torn', patched: 'Patched', burnt: 'Burnt hem' };
export const TRIMS = { none: 'No trim', band: 'Cloth band', gold: 'Gold edge', fur: 'Fur edge', tassels: 'Tassels', feathers: 'Feather fringe' };
export const PATTERNS = { none: 'Plain', dots: 'Dots', zigzag: 'Zigzag', chevron: 'Chevrons', diamonds: 'Diamonds', crosses: 'Crosses', stars: 'Stars', leaves: 'Leaves' };
export const EMBLEMS = { none: 'None', sun: 'Sun', moon: 'Moon', star: 'Star', cross: 'Cross', skull: 'Skull', tree: 'Tree', eye: 'Eye', crown: 'Crown', shell: 'Shell', wolf: 'Wolf', flame: 'Flame' };
export const CLASPS = { none: 'None', knot: 'Cord knot', toggle: 'Wooden toggle', ring: 'Ring brooch', gem: 'Jewelled brooch', skull: 'Skull clasp', chain: 'Twin brooches' };
export const TOUCHES = { none: 'None', ember: 'Embers', frost: 'Icicles', drip: 'Drips', spark: 'Sparks', leaf: 'Leaves', shadow: 'Shadow wisps', holy: 'Holy light', poison: 'Poison drips' };
export const METALS = { gold: ['#F2B53A', '#FFF1B8'], silver: ['#CCD2DB', '#FFFFFF'], copper: ['#CF8148', '#FFD9B0'], iron: ['#8D939E', '#D9DEE6'], bone: ['#E6DCC2', '#FFFDF2'] };

// ---------------------------------------------------------------- surfaces and decorations (SVG drawn inside a shape)
// the hem's run: the points of a shaped edge whose weight says hem (w > 0.5), in order, with arc length; split into
// separate runs where it breaks
function hemRuns(E, min = 0.5) {
  const runs = []; let cur = null;
  E.pts.forEach((p, i) => { if (p[2] > min) { if (!cur) runs.push(cur = []); cur.push({ x: p[0], y: p[1], bx: E.base[i][0], by: E.base[i][1], nx: E.nr[i][0], ny: E.nr[i][1], s: p[3] }); } else cur = null; });
  // a loop whose hem crosses the starting point: join the last run onto the first
  if (runs.length > 1 && E.pts[0][2] > min && E.pts[E.pts.length - 1][2] > min) { const last = runs.pop(); runs[0] = last.concat(runs[0]); }
  return runs;
}
// points along a run every `gap`, `inset` in from the base edge
function along(run, gap, inset = 0, start = gap / 2) {
  const out = []; if (!run.length) return out;
  const s0 = run[0].s, len = run[run.length - 1].s - s0;
  for (let s = start; s < len; s += gap) {
    const p = run.find((q) => q.s - s0 >= s) || run[run.length - 1];
    out.push({ x: p.bx - p.nx * inset, y: p.by - p.ny * inset, nx: p.nx, ny: p.ny, a: Math.atan2(p.ny, p.nx) * 180 / Math.PI + 90 });
  }
  return out;
}
const runPath = (run, inset, key = 'b') => 'M ' + run.map((p) => `${f((key === 'b' ? p.bx : p.x) - p.nx * inset)} ${f((key === 'b' ? p.by : p.y) - p.ny * inset)}`).join(' L ');
// a band following the shaped hem, `w` wide, inset from the edge (drawn as a stroke of the outline: clipped inside)
const edgeStroke = (E, col, w, op = 1) => `<path d="${E.d}" fill="none" stroke="${col}" stroke-width="${f(w * 2)}" stroke-linejoin="round" opacity="${op}"/>`;

function surface(kind, E, c, box, rnd) {
  const [x0, y0, x1, y1] = box; let s = '';
  if (kind === 'weave') { // sackcloth: short ticks along and across (the folk tunic's)
    for (let y = y0 + 6; y < y1; y += 13) for (let x = x0 + ((y / 13) % 2) * 7; x < x1; x += 15) s += dash(x + rnd() * 4, y + rnd() * 4, rnd() < 0.5 ? 8 : 96, 4.6, shade(c, 0.62), 2.2, 0.55);
  } else if (kind === 'fur') { // short soft strokes in the fur's lie
    for (let y = y0 + 6, r = 0; y < y1; y += 13, r++) for (let x = x0 + (r % 2) * 8; x < x1; x += 16) s += line(qcurve([x, y], [x + 2, y - 3.5], [x + 1, y - 7], 4), shade(c, 0.72), 2, 0.32);
  } else if (kind === 'rings') { // mail: rows of small rings
    for (let y = y0 + 3, r = 0; y < y1; y += 5, r++) for (let x = x0 + (r % 2) * 3; x < x1; x += 6) s += `<circle cx="${f(x)}" cy="${f(y)}" r="2.2" fill="none" stroke="${shade(c, 0.6)}" stroke-width="1.2" opacity="0.7"/>`;
  } else if (kind === 'scales') { // overlapping scales, each a round-bottomed arc
    for (let y = y0, r = 0; y < y1 + 8; y += 7, r++) for (let x = x0 + (r % 2) * 5; x < x1 + 10; x += 10) s += `<path d="M ${f(x - 5)} ${f(y)} Q ${f(x)} ${f(y + 9)} ${f(x + 5)} ${f(y)}" fill="none" stroke="${shade(c, 0.62)}" stroke-width="1.6" opacity="0.75"/>`;
  } else if (kind === 'feathers') { // rows of feathers lying back, each with its quill
    for (let y = y1, r = 0; y > y0 - 10; y -= 12, r++) for (let x = x0 + (r % 2) * 7; x < x1 + 10; x += 14) {
      s += `<path d="M ${f(x - 7)} ${f(y + 4)} Q ${f(x - 7)} ${f(y - 10)} ${f(x)} ${f(y - 15)} Q ${f(x + 7)} ${f(y - 10)} ${f(x + 7)} ${f(y + 4)} Z" fill="${r % 2 ? shade(c, 0.9) : light(c, 1.06)}" stroke="${shade(c, 0.6)}" stroke-width="1.3" stroke-opacity="0.7"/>`;
      s += line([[x, y + 2], [x, y - 11]], light(c, 1.35), 1.2, 0.55);
    }
  }
  return s;
}
// fold lines: from the hem's valleys (or evenly) back toward where the cloth hangs from, darker; a light crest between
function folds(E, c, n, toward, reach = 0.62, wide = 3) {
  const runs = hemRuns(E, 0.8); if (!runs.length) return '';
  const run = runs.reduce((a, b) => (a.length > b.length ? a : b)); let s = '';
  for (let i = 1; i < n; i++) {
    const p = run[Math.floor(run.length * i / n)], q = [lerp(p.bx, toward[0], reach), lerp(p.by, toward[1], reach)];
    s += `<path d="${ribbon(qcurve([p.bx - p.nx * 2, p.by - p.ny * 2], [lerp(p.bx, q[0], 0.5) + (i - n / 2) * 1.5, lerp(p.by, q[1], 0.5)], q, 8), (t) => wide * (1 - t * 0.75))}" fill="${shade(c, 0.66)}" opacity="0.42"/>`;
  }
  return s;
}
// motifs: small marks for embroidery bands and emblems (drawn at the origin, size about 10)
const MOTIF = {
  dots: (col) => `<circle cx="0" cy="0" r="2.4" fill="${col}"/>`,
  zigzag: null, // a line, drawn along the run (see pattern())
  chevron: (col) => `<path d="M -5 2.5 L 0 -2.5 L 5 2.5" fill="none" stroke="${col}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`,
  diamonds: (col) => `<path d="M 0 -4 L 3.4 0 L 0 4 L -3.4 0 Z" fill="${col}"/>`,
  crosses: (col) => `<path d="M -1.3 -4.5 H 1.3 V -1.3 H 4.5 V 1.3 H 1.3 V 4.5 H -1.3 V 1.3 H -4.5 V -1.3 H -1.3 Z" fill="${col}"/>`,
  stars: (col) => `<path d="${starPath(0, 0, 4.6, 2, 5)}" fill="${col}"/>`,
  leaves: (col) => `<path d="M -5 0 Q 0 -4.5 5 0 Q 0 4.5 -5 0 Z" fill="${col}"/>`,
};
function starPath(cx, cy, R, r, n, rot = -90) { const p = []; for (let i = 0; i < n * 2; i++) { const a = (rot + i * 180 / n) * Math.PI / 180, q = i % 2 ? r : R; p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); } return poly(p); }
function pattern(kind, E, col, inset = 9, gap = 11) {
  if (!kind || kind === 'none') return '';
  let s = '';
  for (const run of hemRuns(E, 0.6)) {
    if (run.length < 8) continue;
    if (kind === 'zigzag') { const ps = along(run, 4.2, inset); s += line(ps.map((p, i) => [p.x - p.nx * (i % 2 ? 2.6 : -2.6), p.y - p.ny * (i % 2 ? 2.6 : -2.6)]), col, 2.2, 0.95); continue; }
    for (const p of along(run, gap, inset)) s += `<g transform="${frame(p.x, p.y, p.a)}">${MOTIF[kind](col)}</g>`;
  }
  return s;
}
// emblems: big marks on the back of a cape (size about 30, centred at the origin)
const EMBLEM = {
  sun: (c, k) => `<path d="${starPath(0, 0, 15, 9, 10)}" fill="${c}"/><circle r="7.5" fill="${k}"/><circle r="5.2" fill="${c}"/>`,
  moon: (c) => `<path d="M 4 -13 A 13 13 0 1 0 4 13 A 10 10 0 1 1 4 -13 Z" fill="${c}"/>`,
  star: (c) => `<path d="${starPath(0, 0, 14, 6, 5)}" fill="${c}"/>`,
  cross: (c) => `<path d="M -3.6 -14 H 3.6 V -3.6 H 12 V 3.6 H 3.6 V 15 H -3.6 V 3.6 H -12 V -3.6 H -3.6 Z" fill="${c}"/>`,
  skull: (c, k) => `<path d="M 0 -12 C 9 -12 12 -6 12 -1 C 12 4 9 6 7 7 L 7 11 L -7 11 L -7 7 C -9 6 -12 4 -12 -1 C -12 -6 -9 -12 0 -12 Z" fill="${c}"/><ellipse cx="-4.6" cy="0" rx="3" ry="3.4" fill="${k}"/><ellipse cx="4.6" cy="0" rx="3" ry="3.4" fill="${k}"/><path d="M -1.6 6 L 0 3.6 L 1.6 6 Z" fill="${k}"/>`,
  tree: (c) => `<path d="M -2 14 L -2 2 C -9 4 -14 -1 -12 -6 C -14 -12 -6 -16 0 -13 C 6 -16 14 -12 12 -6 C 14 -1 9 4 2 2 L 2 14 Z" fill="${c}"/>`,
  eye: (c, k) => `<path d="M -14 0 Q 0 -12 14 0 Q 0 12 -14 0 Z" fill="${c}"/><circle r="5" fill="${k}"/>`,
  crown: (c) => `<path d="M -13 8 L -13 -6 L -7 0 L 0 -11 L 7 0 L 13 -6 L 13 8 Z" fill="${c}"/>`,
  shell: (c, k) => `<path d="M 0 12 L -13 -2 C -12 -10 -6 -13 0 -13 C 6 -13 12 -10 13 -2 Z" fill="${c}"/>${[-8, -3.5, 1, 5.5].map((x) => `<path d="M 0 10 L ${x + 1} -11" stroke="${k}" stroke-width="1.6"/>`).join('')}`,
  wolf: (c) => `<path d="M 0 13 L -5 4 L -12 -2 L -11 -14 L -5 -6 L 5 -6 L 11 -14 L 12 -2 L 5 4 Z" fill="${c}"/>`,
  flame: (c) => `<path d="M 0 13 C -10 13 -12 4 -8 -2 C -6 2 -4 2 -4 -2 C -4 -8 0 -12 2 -15 C 2 -8 10 -6 10 3 C 10 9 6 13 0 13 Z" fill="${c}"/>`,
};

// touches: a school's effect on the hem (never a recolour). Drawn outside, along the hem, as shapes that join the silhouette.
function touch(K, layer, E, kind, seed = 3) {
  if (!kind || kind === 'none') return;
  const runs = hemRuns(E, 0.7); if (!runs.length) return;
  const rnd = dice(seed * 31 + 7);
  const run = runs.reduce((a, b) => (a.length > b.length ? a : b));
  const pts = along(run, kind === 'leaf' ? 14 : kind === 'drip' || kind === 'poison' ? 17 : 12, -1);
  const outPath = (fn) => pts.map((p, i) => fn(p, i)).filter(Boolean).join(' ');
  const at = (p, dx, dy) => [p.x + p.nx * dy + -p.ny * dx, p.y + p.ny * dy + p.nx * dx]; // dx along, dy out
  if (kind === 'ember') { // flame licks rising off the hem, two tones
    const lick = (p, k) => { const h = (6 + rnd() * 7) * k, w = 4 * k; return blob([at(p, -w, -1), at(p, -w * 0.7, h * 0.45), at(p, 0.6, h), at(p, w * 0.8, h * 0.4), at(p, w, -1)]); };
    K.shape(layer, outPath((p) => lick(p, 1)), { fill: '#F08A2C', shadow: 0, side: false });
    K.shape(layer, outPath((p) => lick(p, 0.55)), { fill: '#FFD45A', shadow: 0, side: false, catch: false });
  } else if (kind === 'frost') { // icicles hanging off the hem, pale with a bright edge
    K.shape(layer, outPath((p, i) => { const h = 5 + rnd() * 8 + (i % 3 === 0 ? 4 : 0); return poly([at(p, -3.4, -1), at(p, 0, h), at(p, 3.4, -1)]); }), { color: '#BFE6F5', shadow: 2, decor: '' });
  } else if (kind === 'drip' || kind === 'poison') { // drops hanging from the hem, one falling
    const col = kind === 'drip' ? '#5BB6E6' : '#8DC63F';
    K.shape(layer, outPath((p, i) => { const h = 4 + rnd() * 5; return blob([at(p, -3, -1), at(p, -2.6, h * 0.6), at(p, 0, h + 3), at(p, 2.6, h * 0.6), at(p, 3, -1)]) + (i % 2 ? '' : ' ' + circ(...at(p, 0, h + 9), 2.4)); }), { color: col, shadow: 2 });
  } else if (kind === 'spark') { // little bolts jumping off the hem
    K.shape(layer, outPath((p, i) => (i % 2 ? null : poly([at(p, -2, -1), at(p, 3, 6), at(p, -1, 7), at(p, 4, 14), at(p, -3, 6), at(p, 1, 5), at(p, 2, -1)]))), { fill: '#FFE35A', shadow: 0, side: false });
  } else if (kind === 'leaf') { // leaves along a vine on the hem
    K.shape(layer, outPath((p, i) => { const sg = i % 2 ? 1 : -1, a = at(p, 0, 0), b = at(p, sg * 5, 9), m = at(p, sg * 6, 3), n2 = at(p, -sg * 1, 7); return blob([a, m, b, n2], 0.9); }), { color: '#6FA34A', shadow: 2 });
  } else if (kind === 'shadow') { // dark wisps curling off the hem
    K.shape(layer, outPath((p, i) => ribbon(qcurve(at(p, 0, -1), at(p, (i % 2 ? 6 : -6), 7), at(p, (i % 2 ? -2 : 2), 13 + rnd() * 5), 7), (t) => 3.2 * (1 - t * 0.85))), { fill: '#3A2E52', shadow: 0, side: false, op: 0.92 });
  } else if (kind === 'holy') { // small gold rays off the hem
    K.shape(layer, outPath((p, i) => poly([at(p, -2.2, -1), at(p, 0, 7 + (i % 2) * 5), at(p, 2.2, -1)])), { fill: '#FFE08A', shadow: 0, side: false });
  }
}

// ---------------------------------------------------------------- the cape family (lifted from the Paladin's, Dame's, Old Guard's capes)
// A cape hangs from behind the shoulders and fans out back (-y). Paladin: base x 40..160 at y 96, sides out to x 18 at
// y 47, corners (30, 22), four lobes on the hem at y -2..12. Grades: length, width, how many folds, the hem, a collar.
function capeLoop(B, o) {
  const { a0 = 60, y0 = 96, Wc = 70, L = 4, sag = 14, bulge = 12, cut = 'round', side = 'both' } = o;
  const X = B.X, Y = B.Y, Lc = L + sag, pts = [];
  const sideCurve = (sg) => ccurve([100 - sg * a0, y0], [100 - sg * (a0 + (Wc - a0 + bulge) * 0.8), y0 - (y0 - Lc) * 0.27], [100 - sg * (Wc + bulge), y0 - (y0 - Lc) * 0.66], [100 - sg * Wc, Lc], 16);
  const L1 = sideCurve(1); // left side, bottom to the corner
  L1.forEach(([x, y], i) => pts.push([x, y, clamp((i - 3) / 9, 0, 1)]));
  const n = 40;
  for (let i = 1; i < n; i++) { // the hem, left corner to right corner
    const u = -1 + 2 * i / n; let y = L + (Lc - L) * u * u;
    if (cut === 'point') y = L - 14 + (Lc - L + 14) * Math.abs(u);
    if (cut === 'swallow') y = L - 6 + (Lc - L) * u * u - 10 * Math.max(0, 1 - Math.abs(Math.abs(u) - 0.45) / 0.45) + 14 * Math.max(0, 1 - Math.abs(u) / 0.22);
    if (cut === 'square') y = L + 2 * u * u;
    pts.push([100 + u * Wc, y, 1]);
  }
  L1.slice().reverse().forEach(([x, y], i, a) => pts.push([200 - x, y, clamp((a.length - 1 - i - 3) / 9, 0, 1)]));
  return pts.map(([x, y, w]) => [X(x), Y(y), w]);
}
// grades of the cape: [a0, Wc, L, sag, bulge, folds, cut]
const CAPES = {
  'rag-cape': { c1: '#C6AD82', a0: 52, Wc: 62, L: 24, sag: 10, bulge: 6, folds: 2, cut: 'square', mat: 'sack', clasp: 'knot' },
  'short-cape': { c1: '#5E7B4A', a0: 56, Wc: 64, L: 28, sag: 12, bulge: 8, folds: 3, mat: 'wool' },
  'half-cape': { half: true, mat: 'velvet', clasp: 'ring' },
  'cape': { c1: '#B4473E', a0: 60, Wc: 70, L: 4, sag: 14, bulge: 12, folds: 4, mat: 'wool' },
  'pointed-cape': { c1: '#3F6FB0', a0: 58, Wc: 66, L: 6, sag: 18, bulge: 10, folds: 3, cut: 'point', mat: 'wool' },
  'long-cape': { c1: '#2F7F78', a0: 62, Wc: 80, L: -6, sag: 18, bulge: 14, folds: 6, mat: 'wool' },
  'war-cape': { c1: '#3B5D9A', a0: 60, Wc: 74, L: 0, sag: 16, bulge: 12, folds: 5, mat: 'wool', collar: 'flaps', clasp: 'ring' },
  'royal-cape': { a0: 64, Wc: 88, L: -9, sag: 22, bulge: 16, folds: 7, mat: 'velvet', collar: 'ermine', trim: 'gold' },
  // feathered: a cloth cape with a feather fringe, then all feathers, then a raven's with a feather collar
  'feather-trim-cape': { c1: '#2F6E8C', c2: '#E9E1CF', a0: 60, Wc: 70, L: 8, sag: 14, bulge: 10, folds: 4, mat: 'wool', trim: 'feathers' },
  'feather-cloak': { c1: '#7A5A3E', a0: 62, Wc: 76, L: 0, sag: 16, bulge: 12, folds: 0, mat: 'feather' },
  'raven-cloak': { c1: '#4A4560', a0: 64, Wc: 80, L: 6, sag: 16, bulge: 12, folds: 0, mat: 'feather', collar: 'feathers', cut: 'point' },
};
function drawCape(K, sp, B, g) {
  const M = MATERIALS[sp.material], c = sp.c1, c2 = sp.c2;
  if (g.half) return drawHalfCape(K, sp, B, g);
  const base = capeLoop(B, g);
  const hem = sp.hem || M.hem, cond = sp.condition;
  const E = shapeEdge(base, { hem, ho: FOLD_HEMS.has(hem) ? { ...(M.ho || {}), n: g.folds } : (M.ho || {}), cond: cond === 'clean' ? (M.cond || 'clean') : cond, seed: sp.seed });
  // trims that grow the silhouette (fur, tassels) go under the cloth, so the cloth's own edge sits on them
  trimUnder(K, 'back', E, sp, B);
  K.shape('back', E.d, { color: c, u: true, shadow: 0, decor: clothDecor(E, sp, B, [100, B.Y(96)], g.folds) });
  touch(K, 'back', E, sp.touch, sp.seed);
  emblemOn(K, 'back', sp, B, g);
  collar(K, sp, B, g.collar);
  claspOn(K, sp, B, g);
}
// everything drawn inside a piece of cloth: surface, folds, patches, burn, trim band, pattern
function clothDecor(E, sp, B, toward, nFolds = 3, box = null) {
  const M = MATERIALS[sp.material], c = sp.c1, c2 = sp.c2, rnd = dice(sp.seed * 101 + 5);
  const xs = E.pts.map((p) => p[0]), ys = E.pts.map((p) => p[1]);
  const bb = box || [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  let s = '';
  if (M.surf === 'folds' || M.surf === 'sheen' || M.surf === 'stitch') s += folds(E, c, nFolds + (M.surf === 'sheen' ? 1 : 0), toward, M.surf === 'sheen' ? 0.8 : 0.62, M.surf === 'sheen' ? 4.5 : 3);
  if (M.surf === 'sheen') s += folds(E, light(c, 1.5), nFolds, toward, 0.7, 2).replace(/opacity="0.42"/g, 'opacity="0.35"'); // silk: bright crests between the folds
  if (M.surf === 'feathers') { // rows of feathers laid parallel to the hem, each pointing out over the edge, the rows overlapping
    for (let r = 2; r >= 0; r--) for (const run of hemRuns(E, 0.6)) for (const p of along(run, 17, 4 + r * 18, r % 2 ? 8.5 : 17)) {
      const l = [-p.ny, p.nx], a = [p.x - p.nx * 10, p.y - p.ny * 10], t = [p.x + p.nx * 10, p.y + p.ny * 10], col = r % 2 ? shade(c, 0.92) : light(c, 1.04);
      s += `<path d="${blob([[a[0] + l[0] * 7, a[1] + l[1] * 7], [lerp(a[0], t[0], 0.6) + l[0] * 8.5, lerp(a[1], t[1], 0.6) + l[1] * 8.5], t, [lerp(a[0], t[0], 0.6) - l[0] * 8.5, lerp(a[1], t[1], 0.6) - l[1] * 8.5], [a[0] - l[0] * 7, a[1] - l[1] * 7]], 0.85)}" fill="${col}" stroke="${shade(c, 0.62)}" stroke-width="1.2" stroke-opacity="0.4"/>` + line([a, [lerp(a[0], t[0], 0.85), lerp(a[1], t[1], 0.85)]], light(c, 1.35), 1.2, 0.35);
    }
  } else s += surface(M.surf, E, c, bb, rnd);
  if (M.surf === 'stitch') for (const run of hemRuns(E, 0.6)) s += `<path d="${runPath(run, 4.5)}" fill="none" stroke="${light(c, 1.35)}" stroke-width="1.5" stroke-dasharray="3.2 3" opacity="0.55"/>`;
  if (sp.condition === 'patched') { // two patches of other cloth, stitched at the corners
    const pts = E.pts.filter((p) => p[2] > 0.9); const pick = (t) => pts[Math.floor(pts.length * t)] || pts[0];
    for (const [t, w, h, col] of [[0.3, 15, 13, c2], [0.72, 12, 12, shade(c, 0.72)]]) { const p = pick(t); if (!p) continue; const cx = lerp(p[0], toward[0], 0.28), cy = lerp(p[1], toward[1], 0.28), a = (rnd() - 0.5) * 30;
      s += `<g transform="${frame(cx, cy, a)}"><path d="${rr(0, 2, w, h, 3)}" fill="${INK}" opacity="0.25"/><path d="${rr(0, 0, w, h, 3)}" fill="${col}"/>${[[-1, -1, 45], [1, -1, -45], [1, 1, 45], [-1, 1, -45]].map(([sx, sy, ag]) => dash(sx * (w / 2 - 1), sy * (h / 2 - 1), ag, 5, shade(col, 0.5), 2, 0.9)).join('')}</g>`; }
  }
  if (sp.condition === 'burnt') s += edgeStroke(E, '#2E2320', 5, 0.75) + edgeStroke(E, '#5A3A2A', 9, 0.35) + along(hemRuns(E, 0.8)[0] || [], 23, 5).map((p, i) => `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${i % 2 ? 1.6 : 2.1}" fill="#FF9A3C"/>`).join('');
  if (sp.trim === 'band') s += edgeStroke(E, c2, 5.5);
  if (sp.trim === 'gold') { const [m, gl] = METALS[sp.metal] || METALS.gold; s += edgeStroke(E, m, 4.2) + edgeStroke(E, shade(m, 0.7), 1.2, 0.9); s += hemRuns(E, 0.6).map((r) => `<path d="${runPath(r, 2.2, 'x')}" fill="none" stroke="${gl}" stroke-width="1" opacity="0.6"/>`).join(''); }
  s += pattern(sp.pattern, E, sp.trim === 'band' || sp.trim === 'gold' ? (sp.trim === 'gold' ? (METALS[sp.metal] || METALS.gold)[0] : c2) : c2, sp.trim !== 'none' && sp.trim !== 'fur' && sp.trim !== 'tassels' ? 12 : 8);
  return s;
}
// trims that stick out past the cloth: a fur edge, tassels
function trimUnder(K, layer, E, sp) {
  if (sp.trim === 'fur') {
    const cs = []; for (const run of hemRuns(E, 0.6)) for (const p of along(run, 5.2, 0.5)) cs.push(circ(p.x + p.nx * 1.5, p.y + p.ny * 1.5, 4.6));
    K.shape(layer, cs.join(' '), { color: sp.c2 === sp.c1 ? '#EFE9DD' : furOf(sp), shadow: 0, u: false });
  }
  if (sp.trim === 'feathers') { // a fringe of long feathers lying back from the hem, each with its quill
    const fs = [], qs = []; for (const run of hemRuns(E, 0.6)) for (const p of along(run, 8.5, 4)) { const a = [p.x, p.y], t = [p.x + p.nx * 17, p.y + p.ny * 17], l = [-p.ny, p.nx];
      fs.push(blob([[a[0] + l[0] * 4.6, a[1] + l[1] * 4.6], [lerp(a[0], t[0], 0.55) + l[0] * 5.2, lerp(a[1], t[1], 0.55) + l[1] * 5.2], t, [lerp(a[0], t[0], 0.55) - l[0] * 5.2, lerp(a[1], t[1], 0.55) - l[1] * 5.2], [a[0] - l[0] * 4.6, a[1] - l[1] * 4.6]], 0.85)); qs.push([a, t]); }
    K.shape(layer, fs.join(' '), { color: sp.c2, shadow: 0, decor: qs.map(([a, t]) => line([a, [lerp(a[0], t[0], 0.85), lerp(a[1], t[1], 0.85)]], shade(sp.c2, 0.6), 1.3, 0.6)).join('') });
  }
  if (sp.trim === 'tassels') {
    const ts = []; for (const run of hemRuns(E, 0.6)) for (const p of along(run, 6.5, 1)) ts.push(ribbon([[p.x, p.y], [p.x + p.nx * 5, p.y + p.ny * 5], [p.x + p.nx * 10, p.y + p.ny * 10]], (t) => 1.9 - t * 0.5));
    K.shape(layer, ts.join(' '), { color: shade(sp.c1, 0.82), shadow: 0 });
  }
}
const furOf = (sp) => (sp.trim === 'fur' && sp.c2 ? sp.c2 : '#EFE9DD');
function emblemOn(K, layer, sp, B, g) {
  if (!sp.emblem || sp.emblem === 'none' || !EMBLEM[sp.emblem]) return;
  const y = B.Y((g.L ?? 4) + 24), [m] = METALS[sp.metal] || METALS.gold, col = sp.trim === 'gold' ? m : sp.c2;
  K.raw(layer, `<g transform="${frame(100, y, 0, 0.95)}" opacity="0.95">${EMBLEM[sp.emblem](col, sp.c1)}</g>`);
}
// collars over the shoulders (in the `over` layer): pinned flaps, an ermine collar
function collar(K, sp, B, kind) {
  if (!kind) return;
  const [m, gl] = METALS[sp.metal] || METALS.gold;
  if (kind === 'flaps') { // the cape's top corners come forward over the shoulder tops, pinned
    for (const sg of [-1, 1]) {
      const cx = B.OX(100 + sg * 58), cy = B.OY(100);
      K.shape('over', blob([[cx - 13, cy - 22], [cx + 13, cy - 22], [cx + 15, cy - 2], [cx + sg * 4, cy + 14], [cx - 15, cy - 2]]), { color: sp.c1, u: true, shadow: 3.5, decor: line([[cx - sg * 6, cy - 20], [cx + sg * 2, cy + 6]], shade(sp.c1, 0.66), 2.4, 0.45) });
    }
    return;
  }
  if (kind === 'feathers') { // a collar of feathers over the shoulders, rows lying back
    const E = shapeEdge(shoulderLoop(B, 10).map(([x, y]) => [x, y < B.cy ? y - 10 * Math.pow(Math.max(0, (B.cy - y) / (B.cy - B.top)), 2) : y, clamp((B.cy + 26 - y) / 12, 0, 1)]), { hem: 'feather', ho: { p: 12, d: 9 }, seed: sp.seed + 5 });
    K.shape('over', E.d, { color: shade(sp.c1, 0.92), u: true, shadow: 3.5, decor: clothDecor(E, { ...sp, material: 'feather', c1: shade(sp.c1, 0.92), trim: 'none', pattern: 'none', condition: 'clean' }, B, [100, B.cy], 0) });
    K.headShadow('over'); return;
  }
  if (kind === 'ermine') { // a white fur shoulder cape over the cape's top, black tail-tips on it (a king's)
    const E = shapeEdge(shoulderLoop(B, 9).map(([x, y]) => [x, y < B.cy ? y - 8 * Math.pow(Math.max(0, (B.cy - y) / (B.cy - B.top)), 2) : y, 1]), { hem: 'fur', ho: { p: 8.5, d: 3.6 }, seed: sp.seed + 5 });
    const tails = along(hemRuns(E, 0.5)[0] || [], 17, 9).map((p) => `<path d="M 0 -4 C 2.6 -1 2.4 2.6 0 4.6 C -2.4 2.6 -2.6 -1 0 -4 Z" transform="${frame(p.x, p.y, p.a)}" fill="#2B2230"/>`).join('');
    K.shape('over', E.d, { color: '#F3EEE4', shadow: 3.5, decor: tails });
    K.headShadow('over');
  }
}
function claspOn(K, sp, B, g) {
  const kind = sp.clasp && sp.clasp !== 'none' ? sp.clasp : null; if (!kind) return;
  const [m, gl] = METALS[sp.metal] || METALS.gold;
  const spots = kind === 'chain' || g.collar === 'flaps' ? [-1, 1] : [g.half ? -1 : 1];
  for (const sg of spots) {
    const x = B.OX(100 + sg * (g.collar === 'flaps' ? 58 : 60)), y = B.OY(g.collar === 'flaps' ? 98 : 100);
    if (kind === 'knot') { K.shape('over', circ(x, y, 5.5) + ' ' + ribbon([[x, y], [x + sg * 3, y + 8], [x + sg * 1, y + 15]], (t) => 2.3) + ' ' + ribbon([[x, y], [x - sg * 4, y + 7], [x - sg * 5, y + 13]], () => 2.3), { color: '#B4975F', shadow: 2.5 }); continue; }
    if (kind === 'toggle') { K.shape('over', rr(x, y, 15, 5.5, 2.7), { color: '#A0703F', shadow: 2.5, T: `rotate(${sg * 30} ${f(x)} ${f(y)})` }); continue; }
    if (kind === 'ring') { K.shape('over', circ(x, y, 7) + ' ' + circ(x, y, 3.6).replace(/A ([\d.]+) ([\d.]+) 0 1 1/g, 'A $1 $2 0 1 0'), { color: m, shadow: 2.5, rule: 'evenodd' }); K.shape('over', rr(x, y, 2.4, 14, 1.2), { color: shade(m, 0.85), shadow: 1.5, T: `rotate(${sg * 40} ${f(x)} ${f(y)})` }); continue; }
    if (kind === 'gem' || kind === 'chain') { K.shape('over', circ(x, y, 7.4), { color: m, shadow: 2.5 }); K.shape('over', circ(x - 0.6, y - 0.6, 4.2), { color: '#C63B45', shadow: 1, decor: `<circle cx="${f(x - 2)}" cy="${f(y - 2.2)}" r="1.5" fill="#FFE1DC"/>` }); continue; }
    if (kind === 'skull') { K.shape('over', 'M 0 -7 C 5.5 -7 7.4 -3.5 7.4 -0.5 C 7.4 3 5.6 4 4.4 4.6 L 4.4 7 L -4.4 7 L -4.4 4.6 C -5.6 4 -7.4 3 -7.4 -0.5 C -7.4 -3.5 -5.5 -7 0 -7 Z', { color: METALS.bone[0], shadow: 2.5, T: `translate(${f(x)} ${f(y)})`, decor: `<circle cx="-2.8" cy="0" r="1.9" fill="#3A3040"/><circle cx="2.8" cy="0" r="1.9" fill="#3A3040"/>` }); }
  }
}
// the half-cape: from the left shoulder only, draped over it and hanging back on that side (a pelisse)
function drawHalfCape(K, sp, B, g) {
  const M = MATERIALS[sp.material], cond = sp.condition === 'clean' ? (M.cond || 'clean') : sp.condition;
  const base = [[100, 96, 0], [70, 96, 0], ...ccurve([44, 96], [26, 84], [18, 56], [24, 22], 12).map(([x, y], i) => [x, y, clamp((i - 2) / 6, 0, 1)]),
    ...qcurve([24, 22], [62, 2], [106, 12], 14).slice(1, -1).map(([x, y]) => [x, y, 1]), ...qcurve([106, 12], [110, 36], [104, 56], 6).map(([x, y], i) => [x, y, 1 - i / 5])].map(([x, y, w]) => [B.X(x), B.Y(y), w]);
  const E = shapeEdge(base, { hem: sp.hem || M.hem, ho: FOLD_HEMS.has(sp.hem || M.hem) ? { n: 3 } : (M.ho || {}), cond, seed: sp.seed });
  trimUnder(K, 'back', E, sp, B);
  K.shape('back', E.d, { color: sp.c1, u: true, shadow: 0, decor: clothDecor(E, sp, B, [B.X(70), B.Y(96)], 3) });
  touch(K, 'back', E, sp.touch, sp.seed);
  // over the left shoulder: the cape's top lies on it; a cord runs from it across the back of the neck
  const cut = 100 - B.hw * 0.36;
  const ov = shapeEdge(shoulderLoop(B, 6).filter(([x]) => x < cut + 2).map(([x, y]) => [x, y, clamp((cut - 8 - x) / 10, 0, 1)]), { hem: FOLD_HEMS.has(sp.hem || M.hem) ? 'straight' : (sp.hem || M.hem), ho: M.ho || {}, cond, seed: sp.seed + 1 });
  trimUnder(K, 'over', ov, sp, B);
  K.shape('over', ov.d, { color: sp.c1, u: true, shadow: 3.5, decor: clothDecor(ov, { ...sp, pattern: 'none' }, B, [100, B.cy], 2) });
  K.shape('over', band(qcurve([B.OX(40), B.OY(96)], [100, B.OY(66)], [B.OX(160), B.OY(96)], 12), 2.3), { color: sp.c2, shadow: 2 });
  K.headShadow('over');
  claspOn(K, sp, B, g);
}

// ---------------------------------------------------------------- cloaks: cloth over the shoulders too, a hood
const CLOAKS = {
  'poncho': { c1: '#C99D4C', c2: '#7A3B2E', poncho: true, mat: 'wool', hood: null, trim: 'tassels' },
  'travel-cloak': { c1: '#6B7A4E', a0: 66, Wc: 78, L: 6, sag: 18, bulge: 10, folds: 4, mat: 'wool', hood: 'round' },
  'hooded-cloak': { c1: '#7D6A57', a0: 68, Wc: 82, L: 0, sag: 20, bulge: 12, folds: 5, mat: 'wool', hood: 'pointed' },
  'cowl': { c1: '#4A4458', a0: 60, Wc: 66, L: 30, sag: 14, bulge: 6, folds: 3, mat: 'wool', hood: 'deep', defUp: true },
  'ranger-cloak': { c1: '#55703A', c2: '#3E5229', a0: 66, Wc: 78, L: 4, sag: 18, bulge: 10, folds: 4, mat: 'leather', hem: 'dag', hood: 'pointed', mantle: 'dag' },
  'pilgrim-cloak': { c1: '#8C7A5E', c2: '#E8DDC0', a0: 66, Wc: 80, L: 2, sag: 18, bulge: 12, folds: 5, mat: 'wool', hood: 'round', mantle: 'scallop', emblemDef: 'shell' },
  'mage-cloak': { c1: '#33407A', c2: '#E2C779', a0: 66, Wc: 86, L: -8, sag: 22, bulge: 14, folds: 6, mat: 'velvet', hood: null, high: true, patternDef: 'stars' },
};
function drawCloak(K, sp, B, g) {
  const M = MATERIALS[sp.material], c = sp.c1, cond = sp.condition === 'clean' ? (M.cond || 'clean') : sp.condition, hem = sp.hem || g.hem || M.hem;
  const up = sp.hood === 'up' || (sp.hood == null && g.defUp);
  if (g.poncho) return drawPoncho(K, sp, B, g);
  // the drape behind
  const E = shapeEdge(capeLoop(B, g), { hem, ho: hem === 'dag' ? { n: 7, d: 11 } : FOLD_HEMS.has(hem) ? { ...(M.ho || {}), n: g.folds } : hem === 'dag' ? { n: 7, d: 11 } : (M.ho || {}), cond, seed: sp.seed });
  trimUnder(K, 'back', E, sp, B);
  K.shape('back', E.d, { color: c, u: true, shadow: 0, decor: clothDecor(E, sp, B, [100, B.Y(96)], g.folds) });
  touch(K, 'back', E, sp.touch, sp.seed);
  if (g.high) highCollar(K, sp, B);
  emblemOn(K, 'back', { ...sp, emblem: sp.emblem === 'none' && g.emblemDef ? g.emblemDef : sp.emblem }, B, { L: g.L + (g.hood && !up ? 8 : 0) });
  if (g.hood && !up) hoodDown(K, sp, B, g.hood);
  // on the shoulders: the cloak lies over them, a little past their edge
  const sh = shapeEdge(shoulderLoop(B, 4).map(([x, y]) => [x, y, clamp((B.cy + 22 - y) / 12, 0, 1)]), { hem: 'straight', cond, seed: sp.seed + 2 });
  K.shape('over', sh.d, { color: c, u: true, shadow: 3, decor: clothDecor(sh, { ...sp, pattern: 'none', trim: sp.trim === 'fur' ? 'none' : sp.trim }, B, [100, B.cy], 1) });
  if (g.mantle) { // a second, shorter cape over the shoulders (the dagged mantle, the pilgrim's shoulder cape)
    const mE = shapeEdge(shoulderLoop(B, 11).map(([x, y]) => [x, y, clamp((B.cy + 24 - y) / 12, 0, 1)]), { hem: g.mantle, ho: g.mantle === 'dag' ? { p: 24, d: 11 } : { p: 22, d: 5 }, cond, seed: sp.seed + 3 });
    K.shape('over', mE.d, { color: sp.c1 === sp.c2 ? shade(c, 0.9) : (g.mantle === 'dag' ? sp.c2 : shade(c, 0.92)), u: true, shadow: 3.5, decor: clothDecor(mE, { ...sp, trim: sp.trim === 'fur' ? 'none' : sp.trim, pattern: sp.pattern }, B, [100, B.cy], 1) });
  }
  K.headShadow('over');
  claspOn(K, sp, B, { ...g, collar: null });
  if (g.hood && up) hoodUp(K, sp, B, g.hood);
}
function drawPoncho(K, sp, B, g) { // a blanket with a hole for the head: corners out at the sides and a point down the back
  const M = MATERIALS[sp.material], cond = sp.condition === 'clean' ? (M.cond || 'clean') : sp.condition;
  const hw = B.hw + 16, pts = [[100, B.cy + 34, 0], [100 - hw * 0.62, B.cy + 30, 0.5], [100 - hw, B.cy + 6, 1], [100 - hw * 0.82, B.top - 4, 1], [100 - hw * 0.4, B.Y(30), 1], [100, B.Y(18), 1], [100 + hw * 0.4, B.Y(30), 1], [100 + hw * 0.82, B.top - 4, 1], [100 + hw, B.cy + 6, 1], [100 + hw * 0.62, B.cy + 30, 0.5]];
  const smooth = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; for (let t = 0; t < 1; t += 0.1) smooth.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]); }
  const E = shapeEdge(smooth, { hem: sp.hem || (sp.trim === 'tassels' ? 'straight' : 'straight'), cond, seed: sp.seed });
  trimUnder(K, 'over', E, sp, B);
  K.shape('over', E.d, { color: sp.c1, u: true, shadow: 3.5, decor: clothDecor(E, { ...sp, pattern: sp.pattern === 'none' ? 'zigzag' : sp.pattern }, B, [100, B.cy], 3) + `<path d="${ribbon([[100 - hw, B.cy + 6], [100, B.cy - 8], [100 + hw, B.cy + 6]], () => 3)}" fill="${shade(sp.c1, 0.7)}" opacity="0.35"/>` });
  touch(K, 'over', E, sp.touch, sp.seed);
  K.headShadow('over');
}
function highCollar(K, sp, B) { // a stiff standing collar behind the head: a fan rising from the shoulders
  const pts = [[B.OX(46), B.OY(98)], [B.OX(40), B.OY(70)], [B.OX(58), B.OY(36)], [100, B.OY(22)], [B.OX(142), B.OY(36)], [B.OX(160), B.OY(70)], [B.OX(154), B.OY(98)], [100, B.OY(84)]];
  K.shape('over', blob(pts, 0.9), { color: sp.c2, u: false, shadow: 3, decor: `<path d="${blob(pts.map(([x, y]) => [lerp(x, 100, 0.14), lerp(y, B.OY(84), 0.16) + 3]), 0.9)}" fill="${shade(sp.c2, 0.68)}"/>` });
}
// the hood, lying down behind the head: a soft lump of cloth on the upper back, its opening toward the head
function hoodDown(K, sp, B, kind) {
  const cy = B.Y(24), w = 44 * B.sx;
  const pts = kind === 'pointed' ? [[100 - w, cy + 18], [100 - w * 0.95, cy - 6], [100 - w * 0.5, cy - 22], [100, cy - 34], [100 + w * 0.5, cy - 22], [100 + w * 0.95, cy - 6], [100 + w, cy + 18], [100, cy + 26]]
    : [[100 - w, cy + 18], [100 - w * 0.98, cy - 6], [100 - w * 0.55, cy - 22], [100, cy - 26], [100 + w * 0.55, cy - 22], [100 + w * 0.98, cy - 6], [100 + w, cy + 18], [100, cy + 26]];
  K.shape('back', blob(pts, 0.9), { color: sp.c1, u: true, shadow: 4, decor: `<path d="${ell(100, cy + 22, w * 0.74, 13)}" fill="${shade(sp.c1, 0.55)}"/>` + line(kind === 'pointed' ? [[100, cy - 30], [100, cy - 2]] : [[100, cy - 22], [100, cy - 2]], shade(sp.c1, 0.66), 2.4, 0.5) });
}
// the hood up, over the head: a dome a little bigger than the head, open for the face; deep: the face in its shadow
function hoodUp(K, sp, B, kind) {
  const c = sp.c1, sx = kind === 'deep' ? 1.24 : 1.2, sy = kind === 'deep' ? 1.2 : 1.18, T = `translate(100 98) scale(${sx} ${sy}) translate(-100 -98)`;
  const peak = kind === 'pointed' ? ` M 84 50 C 90 36 96 27 100 19 C 104 27 110 36 116 50 Z` : '';
  // the face opening: from the brow down past the chin, the hood's sides along the cheeks (a cowl's is smaller and lower)
  const open = kind === 'deep' ? 'M 100 106 C 121 106 134 117 136 134 C 137 146 136 160 146 178 L 54 178 C 64 160 63 146 64 134 C 66 117 79 106 100 106 Z'
    : 'M 100 95 C 125 95 141 108 143 128 C 144 142 144 160 154 178 L 46 178 C 56 160 56 142 57 128 C 59 108 75 95 100 95 Z';
  const hid = K.id('s'); K.defs.push(`<path id="${hid}" d="${K.headD}${peak}"/>`);
  const oid = K.id('s'); K.defs.push(`<path id="${oid}" d="${open}"/>`);
  const mk = K.id('m'); K.defs.push(`<mask id="${mk}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="240" height="240"><rect x="-20" y="-20" width="240" height="240" fill="#fff"/><use href="#${oid}" fill="#000"/></mask>`);
  const dc = K.id('c'); K.defs.push(`<clipPath id="${dc}"><use href="#${hid}" transform="${T}"/></clipPath>`);
  // the hood's rim casts its shadow down on the face (a cowl: the face deep in shadow)
  if (K.head) { const cid = K.id('c'); K.defs.push(`<clipPath id="${cid}"><use href="#${K.head}"/></clipPath>`);
    K.raw('top', `<g clip-path="url(#${cid})"><g mask="url(#${mk})" transform="translate(0 ${kind === 'deep' ? 13 : 5})"><use href="#${hid}" transform="${T}" fill="${INK}" opacity="${kind === 'deep' ? 0.6 : 0.32}"/></g></g>`);
    if (kind === 'deep') K.raw('top', `<g clip-path="url(#${cid})"><path d="M 40 100 L 160 100 L 160 140 C 132 131 68 131 40 140 Z" fill="${INK}" opacity="0.3"/></g>`); }
  // the hood: the dome less the opening, painted as one cloth with the cloak; a fold of darker cloth inside the rim
  K.raw('top', `<g mask="url(#${mk})"><use href="#${hid}" transform="${T}" fill="url(#${K.grad(c, 'ufill')})"/><use href="#${hid}" transform="${T}" fill="url(#${K.grad(c, 'uside')})"/>` +
    `<g clip-path="url(#${dc})"><use href="#${oid}" fill="none" stroke="${shade(c, 0.62)}" stroke-width="9" opacity="0.6"/><use href="#${oid}" fill="none" stroke="${light(c, 1.2)}" stroke-width="2.6" opacity="0.4" transform="translate(0 -5.5)"/>` +
    (kind === 'pointed' ? line([[100, 22], [100, 64]], shade(c, 0.66), 2.4, 0.45) : '') + `</g></g>`);
}

// ---------------------------------------------------------------- mantles, shawls, collars (on the shoulders)
const MANTLES = {
  'capelet': { c1: '#9B3B4A', e: 12, hem: 'scallop', ho: { p: 22, d: 5 }, mat: 'wool' },
  'dagged-mantle': { c1: '#C0873A', c2: '#6E3B2A', e: 12, hem: 'dag', ho: { p: 24, d: 12 }, mat: 'wool', back: 14 },
  'shawl': { c1: '#B5654A', c2: '#E8D9B0', shawl: true, mat: 'wool', trim: 'tassels' },
  'tippet': { c1: '#D6C6AA', tippet: true, mat: 'fur' },
  'mail-mantle': { e: 10, hem: 'mail', mat: 'mail', back: 22 },
  'scale-mantle': { e: 11, hem: 'feather', ho: { p: 10, d: 5 }, mat: 'scale', back: 18 },
  'stole': { c1: '#F1ECE0', stole: true, mat: 'silk' },
};
function drawMantle(K, sp, B, g) {
  const M = MATERIALS[sp.material], cond = sp.condition === 'clean' ? (M.cond || 'clean') : sp.condition;
  if (g.shawl) return drawShawl(K, sp, B, g);
  if (g.tippet) return drawTippet(K, sp, B);
  if (g.stole) return drawStole(K, sp, B);
  // a short round cape on the shoulders; at the back it hangs a little lower (g.back: how far)
  const loop = shoulderLoop(B, g.e).map(([x, y]) => [x, y < B.cy ? y - (g.back || 10) * Math.pow(Math.max(0, (B.cy - y) / (B.cy - B.top)), 2) : y, clamp((B.cy + 24 - y) / 12, 0, 1)]);
  const E = shapeEdge(loop, { hem: sp.hem || g.hem, ho: g.ho || M.ho || {}, cond, seed: sp.seed });
  trimUnder(K, 'over', E, sp, B);
  K.shape('over', E.d, { color: sp.c1, u: true, shadow: 3.5, decor: clothDecor(E, sp, B, [100, B.cy], 1) + (M.surf === 'rings' || M.surf === 'scales' ? '' : `<path d="${ribbon([[100 - B.hw - 8, B.cy + 4], [100, B.cy - 14], [100 + B.hw + 8, B.cy + 4]], () => 2.6)}" fill="${shade(sp.c1, 0.7)}" opacity="0.3"/>`) });
  touch(K, 'over', E, sp.touch, sp.seed);
  K.headShadow('over');
  claspOn(K, sp, B, {});
}
function drawShawl(K, sp, B) { // a triangle of cloth: over both shoulders, its point down the back, a fringe on the edges
  const M = MATERIALS[sp.material], cond = sp.condition === 'clean' ? (M.cond || 'clean') : sp.condition;
  const hw = B.hw + 8;
  const pts = [[100, B.cy + 26, 0], ...qcurve([100 - hw + 10, B.cy + 26], [100 - hw - 6, B.cy + 10], [100 - hw + 2, B.top + 8], 6).map(([x, y], i) => [x, y, i < 2 ? 0 : 1]), [100 - hw * 0.55, B.Y(44), 1], [100, B.Y(16), 1], [100 + hw * 0.55, B.Y(44), 1], ...qcurve([100 + hw - 2, B.top + 8], [100 + hw + 6, B.cy + 10], [100 + hw - 10, B.cy + 26], 6).map(([x, y], i) => [x, y, i > 3 ? 0 : 1])];
  const E = shapeEdge(pts, { hem: 'straight', cond, seed: sp.seed });
  trimUnder(K, 'over', E, sp, B);
  K.shape('over', E.d, { color: sp.c1, u: true, shadow: 3.5, decor: clothDecor(E, sp, B, [100, B.cy], 2) + (MATERIALS[sp.material].surf === 'folds' ? `<path d="${poly([[100 - hw * 0.4, B.Y(56)], [100, B.Y(30)], [100 + hw * 0.4, B.Y(56)], [100, B.Y(40)]])}" fill="${shade(sp.c1, 0.7)}" opacity="0.3"/>` : '') });
  touch(K, 'over', E, sp.touch, sp.seed);
  K.headShadow('over');
}
function drawTippet(K, sp, B) { // a fur collar: a ring of soft lobes round the back of the neck and over the shoulders
  const pts = []; const n = 15;
  for (let i = 0; i < n; i++) { const a = Math.PI * (0.92 + 1.16 * i / (n - 1)); pts.push([100 + Math.cos(a) * (B.hw - 10), B.cy - 4 + Math.sin(a) * (B.cy - B.top + 2)]); }
  const cs = pts.map(([x, y], i) => circ(x, y, 13 + (i % 2) * 2.5)).join(' ');
  K.shape('over', cs, { color: sp.c1, u: false, shadow: 3.5, decor: surface('fur', { pts: [] }, sp.c1, [B.OX(20), B.top - 20, B.OX(180), B.cy + 30], dice(sp.seed)) });
  K.headShadow('over');
  claspOn(K, sp, B, {});
}
function drawStole(K, sp, B) { // a long band over both shoulders, its ends hanging in front past the chest
  for (const sg of [-1, 1]) {
    const x = 100 + sg * (B.hw - 26), sp1 = [[x + sg * 4, B.top + 2], [x + sg * 1, B.cy], [x - sg * 2, B.bot + 4], [x - sg * 4, B.bot + 24]];
    const id = K.shape('over', band(sp1, 9), { color: sp.c1, shadow: 3.5, decor: pattern('none') + `<path d="${band(sp1.map(([a, b]) => [a, b]), 9)}" fill="none" stroke="${(METALS[sp.metal] || METALS.gold)[0]}" stroke-width="3.2"/>` + (sp.emblem !== 'none' && EMBLEM[sp.emblem] ? `<g transform="${frame(x - sg * 3, B.bot + 14, 0, 0.42)}">${EMBLEM[sp.emblem]((METALS[sp.metal] || METALS.gold)[0], sp.c1)}</g>` : `<g transform="${frame(x - sg * 3, B.bot + 14, 0, 0.42)}">${EMBLEM.cross((METALS[sp.metal] || METALS.gold)[0])}</g>`) });
  }
  K.shape('over', band(qcurve([B.OX(100 - 48), B.top + 4], [100, B.top - 10], [B.OX(100 + 48), B.top + 4], 10), 8), { color: sp.c1, shadow: 3 });
  K.headShadow('over');
}

// ---------------------------------------------------------------- pelts (lifted from the Bearskin: the hide with tufted edges over the
// shoulders, the forepaws hanging at the sides with three claws, the bear's head worn as a helm with its muzzle on the brow)
// species: fur, pale (muzzle, belly), ears, snout [half-width at the back, at the tip, length], extras
const BEASTS = {
  bear: { c1: '#7A5538', c2: '#D6B58A', ears: 'round', snout: [19, 15, 44], nose: true, fangs: true, paws: 'claws' },
  wolf: { c1: '#8A8A92', c2: '#C9C4BC', ears: 'pointed', snout: [15, 8, 50], nose: true, fangs: true, paws: 'claws' },
  lion: { c1: '#C99448', c2: '#EED8A8', ears: 'small', snout: [20, 15, 38], nose: true, fangs: true, paws: 'claws', mane: '#8A4F26' },
  fox: { c1: '#D2753A', c2: '#F4EBDD', ears: 'big', snout: [12, 6, 42], nose: true, paws: 'socks' },
  stag: { c1: '#9A6A44', c2: '#E6D3B4', ears: 'leaf', snout: [13, 9, 52], nose: true, paws: 'hooves', antlers: true },
  boar: { c1: '#5E4636', c2: '#C9A48A', ears: 'flop', snout: [17, 15, 40], disc: true, tusks: true, paws: 'hooves', ridge: true },
  ram: { c1: '#E8E0CF', c2: '#B7A58A', ears: 'flop', snout: [13, 10, 42], nose: true, horns: true, paws: 'hooves', fleece: true },
};
const PELTS = {
  'scrap-pelt': { mat: 'fur', scrap: true, c1: '#B39276', c2: '#8C6C52' },
  'sheepskin': { mat: 'fur', beast: 'ram', head: null, fleece: true },
  'hide': { mat: 'leather', beast: 'bear', head: null, c1: '#A9825C', plain: true },
  'wolf-pelt': { mat: 'fur', beast: 'wolf', head: 'up' },
  'bear-pelt': { mat: 'fur', beast: 'bear', head: 'up', big: true },
  'lion-pelt': { mat: 'fur', beast: 'lion', head: 'up' },
  'stag-pelt': { mat: 'fur', beast: 'stag', head: 'up' },
  'boar-pelt': { mat: 'fur', beast: 'boar', head: 'up' },
  'ram-pelt': { mat: 'fur', beast: 'ram', head: 'up' },
  'dire-pelt': { mat: 'fur', beast: 'wolf', head: 'up', big: true, dire: true, c1: '#4E4C58', c2: '#B9B4C2' },
  'fox-stole': { mat: 'fur', beast: 'fox', stole: true },
};
function drawPelt(K, sp, B, g) {
  const bt = BEASTS[g.beast || 'bear'], c = sp.c1, c2 = sp.c2, seed = sp.seed;
  if (g.stole) return drawFoxStole(K, sp, B, bt);
  const fur = g.fleece || bt.fleece ? 'curls' : 'tufts', ho = fur === 'curls' ? { p: 9, d: 4.6 } : { p: g.big ? 13 : 11, d: g.big ? 10 : 8, seed };
  const cond = sp.condition === 'clean' ? 'clean' : sp.condition;
  // the hide down the back: hind legs out at the back corners, a tail in the middle (none on a scrap or a fleece)
  const L = g.big ? 8 : 18, legs = !g.scrap && !(g.fleece && !g.beast);
  const half = [[46, 96, 0], [34, 86, 0.6], [28, 66, 1], ...(legs ? [[22, 48, 1], [12, 30, 1], [18, 24, 1], [30, 34, 1]] : [[26, 44, 1]]), [40, L + 14, 1], [66, L + 4, 1], [88, L + 2, 1]];
  const tail = legs && !g.plain ? (bt === BEASTS.fox ? [[94, L - 14, 1], [100, L - 30, 1]] : [[95, L - 4, 1], [100, L - 14, 1]]) : [[100, L, 1]];
  const pts = half.concat(tail.slice(0, -1), [tail[tail.length - 1]], mirrorX(tail.slice(0, -1).reverse()), mirrorX(half.slice().reverse())).map(([x, y, w]) => [B.X(x), B.Y(y), w]);
  const sm = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; for (let t = 0; t < 1; t += 0.25) sm.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]); }
  const E = shapeEdge(blobPts(sm), { hem: g.scrap ? 'straight' : fur, ho, cond, seed });
  K.shape('back', E.d, { color: c, u: true, shadow: 0, decor: peltDecor(E, sp, g, bt) });
  if (g.dire) K.shape('back', ridgeSpikes(B, c, 'back'), { color: shade(c, 0.8), shadow: 2 });
  if (bt.ridge && !g.scrap) K.shape('back', band(qcurve([100, B.Y(L + 6)], [101, B.Y(40)], [100, B.Y(80)], 10), 6), { color: shade(c, 0.72), shadow: 2, decor: '' });
  if (sp.touch) touch(K, 'back', E, sp.touch, seed);
  // over the shoulders: the hide with its tufted edge
  const ov = shapeEdge(shoulderLoop(B, g.big ? 11 : 8).map(([x, y]) => [x, y, clamp((B.cy + 30 - y) / 14, 0, 1)]), { hem: g.scrap ? 'straight' : fur, ho, cond, seed: seed + 1 });
  K.shape('over', ov.d, { color: c, u: true, shadow: 3.5, decor: peltDecor(ov, sp, g, bt) });
  // forelegs hanging over the front of the shoulders, outside the fists (the Bearskin's paws)
  if (legs && !g.plain && !g.scrap) forelegs(K, sp, B, bt, g);
  K.headShadow('over');
  if (g.dire) K.shape('over', [-1, 1].map((sg) => { const x = B.OX(100 + sg * 60), y = B.OY(104); return poly([[x - 4, y - 6], [x + sg * 12, y - 2], [x - 4, y + 4]]) + ' ' + circ(x - sg * 2, y - 1, 5); }).join(' '), { color: METALS.bone[0], shadow: 2.5 });
  claspOn(K, sp, B, {});
  // the head: worn as a hood (up), or hanging down the back (down)
  const head = sp.head || g.head;
  if (head && g.beast && !(g.fleece && g.head == null)) beastHead(K, sp, B, bt, g, head);
}
const blobPts = (pts) => pts; // (kept as a hook: hide outlines are dense already)
function peltDecor(E, sp, g, bt) {
  const c = sp.c1, rnd = dice(sp.seed * 17 + 3);
  const xs = E.pts.map((p) => p[0]), ys = E.pts.map((p) => p[1]), bb = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  let s = '';
  if (g.scrap) { // small skins stitched together: patches of two furs, cross-stitches on the seams
    for (let y = bb[1] + 8, r = 0; y < bb[3]; y += 22, r++) for (let x = bb[0] + (r % 2) * 13; x < bb[2]; x += 26) { const col = (Math.floor(x / 26) + r) % 2 ? sp.c2 : c; s += `<path d="${blob([[x - 12, y - 9], [x + 11, y - 11], [x + 13, y + 9], [x - 10, y + 11]].map(([a, b]) => [a + (rnd() - 0.5) * 5, b + (rnd() - 0.5) * 5]), 0.8)}" fill="${col}" opacity="0.9"/>` + [0, 1, 2].map((i) => dash(x - 12 + i * 2, y - 4 + i * 6, 45, 4, light(c, 1.4), 1.4, 0.8)).join(''); }
    return s + surface('fur', E, c, bb, rnd);
  }
  if (g.fleece || bt.fleece) { for (let y = bb[1] + 6, r = 0; y < bb[3]; y += 9, r++) for (let x = bb[0] + (r % 2) * 5; x < bb[2]; x += 10) s += `<path d="M ${f(x - 3.6)} ${f(y + 1)} a 3.8 3.8 0 1 1 ${f(5.6)} ${f(2.4)}" fill="none" stroke="${shade(c, 0.78)}" stroke-width="1.8" opacity="0.6"/>`; return s; }
  if (g.plain) { s += `<path d="${blob([[bb[0] + 26, bb[1] + 22], [bb[2] - 26, bb[1] + 22], [bb[2] - 34, bb[3] - 24], [bb[0] + 34, bb[3] - 24]], 0.8)}" fill="${light(c, 1.12)}" opacity="0.5"/>`; for (const run of hemRuns(E, 0.6)) s += `<path d="${runPath(run, 6)}" fill="none" stroke="${shade(c, 0.6)}" stroke-width="1.5" stroke-dasharray="3 4" opacity="0.6"/>`; return s; }
  return surface('fur', E, c, bb, rnd);
}
function ridgeSpikes(B, c, layer) { // a dire beast's mane: a row of spiky tufts down the back
  const out = []; for (let i = 0; i < 6; i++) { const y = B.Y(70 - i * 11), x = 100, w = 9 - i * 0.6; out.push(poly([[x - w, y + 6], [x, y - 10 - (i % 2) * 3], [x + w, y + 6]])); }
  return out.join(' ');
}
function forelegs(K, sp, B, bt, g) {
  const big = g.big ? 1.12 : 1;
  for (const sg of [-1, 1]) {
    // the Bearskin's paw: 'M30 112 C20 130 24 152 40 156 C56 158 62 144 58 126 Z', fitted and mirrored
    const P = (pts) => pts.map(([x, y]) => [B.OX(sg < 0 ? x : 200 - x), B.OY(y)]);
    const paw = bt.paws === 'hooves' ? P([[34, 110], [26, 128], [30, 146], [40, 152], [50, 146], [54, 128], [48, 112]]) : P([[30, 112], [21, 130], [24, 150], [40, 157], [55, 152], [59, 134], [56, 118]]);
    const ctr = [paw.reduce((a, p) => a + p[0], 0) / paw.length, paw.reduce((a, p) => a + p[1], 0) / paw.length];
    const scaled = paw.map(([x, y]) => [ctr[0] + (x - ctr[0]) * big, ctr[1] + (y - ctr[1]) * big]);
    K.shape('over', blob(scaled, 0.9), { color: sp.c1, u: true, shadow: 3.5, decor: surface('fur', { pts: [] }, sp.c1, [ctr[0] - 25, ctr[1] - 30, ctr[0] + 25, ctr[1] + 30], dice(sp.seed + sg)) });
    const tipY = Math.max(...scaled.map((p) => p[1]));
    if (bt.paws === 'claws') K.shape('over', [[-9, -1], [0, 2], [9, -1]].map(([dx, dy]) => { const x = ctr[0] + dx * big, y = tipY - 4 + dy; return poly([[x - 3.4, y], [x + dx * 0.15, y + 11 * big], [x + 3.4, y]]); }).join(' '), { color: '#EFE6D2', shadow: 2 });
    if (bt.paws === 'hooves') K.shape('over', [-1, 1].map((k) => rr(ctr[0] + k * 4.6, tipY - 2, 8, 9, 3.6)).join(' '), { color: '#4A3A34', shadow: 2 });
    if (bt.paws === 'socks') K.shape('over', ell(ctr[0], tipY - 6, 10 * big, 8), { color: '#3E3036', shadow: 1.5 });
  }
}
// a beast's head. up: worn over the wearer's head, muzzle down the brow (the Bearskin's helm); down: hanging on the back,
// its muzzle pointing away. Drawn in the head's own frame: centre (100, 98), muzzle toward +y.
function beastHead(K, sp, B, bt, g, how) {
  const c = sp.c1, c2 = sp.c2, layer = how === 'up' ? 'top' : 'back';
  const T = how === 'up' ? '' : `translate(100 ${f(B.Y(34))}) rotate(180) scale(0.78) translate(-100 -98)`;
  const sh = (d, o) => K.shape(layer, d, { T, ...o });
  const [sb, st, sl] = bt.snout, big = g.big ? 1.06 : 1;
  // mane first (under everything): a ring of lobes round the cap
  if (bt.mane) sh(circles(Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (0.88 + 1.24 * i / 12); return [100 + Math.cos(a) * 58, 92 + Math.sin(a) * 58, 15 + (i % 2) * 3]; })), { color: bt.mane, shadow: 3, decor: '' });
  if (g.dire) sh(poly([[40, 96], [30, 60], [46, 70], [44, 40], [60, 54], [66, 28], [78, 46], [92, 22], [100, 40], [108, 22], [122, 46], [134, 28], [140, 54], [156, 40], [154, 70], [170, 60], [160, 96]]), { color: shade(c, 0.78), shadow: 3 });
  // antlers and horns behind the ears
  if (bt.antlers) for (const sg of [-1, 1]) { const X = (x) => 100 + sg * x; sh(ribbon([[X(30), 52], [X(50), 34], [X(62), 12], [X(66), -4]], (t) => 4.2 - t * 1.6) + ' ' + ribbon([[X(48), 37], [X(66), 34], [X(80), 26]], (t) => 3.4 - t * 1.4) + ' ' + ribbon([[X(58), 20], [X(46), 6], [X(44), -6]], (t) => 3 - t * 1.2) + ' ' + ribbon([[X(64), 6], [X(80), 2]], (t) => 2.8 - t), { color: '#E6D6B8', shadow: 3 }); }
  if (bt.horns) for (const sg of [-1, 1]) { const X = (x) => 100 + sg * x; sh(ribbon([[X(28), 52], [X(50), 40], [X(66), 52], [X(68), 74], [X(56), 86], [X(46), 76], [X(52), 66]], (t) => 7.5 - t * 4.5), { color: '#CDBB97', shadow: 3, decor: [0.2, 0.35, 0.5, 0.65].map((t) => '').join('') }); }
  // ears
  const ear = { round: (sg) => circ(100 + sg * 36, 44, 12), small: (sg) => circ(100 + sg * 34, 46, 9), pointed: (sg) => poly([[100 + sg * 22, 48], [100 + sg * 40, 20], [100 + sg * 48, 52]]), big: (sg) => poly([[100 + sg * 18, 50], [100 + sg * 40, 12], [100 + sg * 50, 54]]),
    leaf: (sg) => blob([[100 + sg * 30, 46], [100 + sg * 54, 30], [100 + sg * 60, 42], [100 + sg * 44, 54]], 0.9), flop: (sg) => blob([[100 + sg * 34, 44], [100 + sg * 56, 52], [100 + sg * 58, 66], [100 + sg * 44, 60]], 0.9) }[bt.ears];
  if (ear) { sh([-1, 1].map(ear).join(' '), { color: c, shadow: 3 }); if (bt.ears === 'pointed' || bt.ears === 'big') sh([-1, 1].map((sg) => poly([[100 + sg * 28, 46], [100 + sg * 39, 27], [100 + sg * 43, 48]])).join(' '), { color: shade(c2, 0.85), shadow: 0, side: false, catch: false }); }
  // the cap: the beast's skull and brow over the wearer's head, its front edge a row of fur tufts on the forehead
  const capD = `M ${f(100 - 56 * big)} 100 C ${f(100 - 60 * big)} 56 70 33 100 33 C 130 33 ${f(100 + 60 * big)} 56 ${f(100 + 56 * big)} 100 L ${f(100 + 50 * big)} 114 L 140 106 L 130 120 L 118 108 L 100 122 L 82 108 L 70 120 L 60 106 L ${f(100 - 50 * big)} 114 Z`;
  sh(capD, { color: c, shadow: how === 'up' ? 5 : 3, decor: surface('fur', { pts: [] }, c, [44, 30, 156, 120], dice(sp.seed + 9)) + (bt.ridge ? `<path d="${band([[100, 30], [100, 70]], 5)}" fill="${shade(c, 0.7)}"/>` : '') });
  // the muzzle on the brow, pale; the nose at its tip; fangs or tusks either side
  const y0 = 70, y1 = y0 + sl;
  if (!bt.disc) sh(blob([[100 - sb, y0], [100 + sb, y0], [100 + st + 2, y1 - 6], [100 + st, y1], [100 - st, y1], [100 - st - 2, y1 - 6]], 0.85), { color: c2, shadow: 3 });
  else sh(blob([[100 - sb, y0], [100 + sb, y0], [100 + st, y1 - 8], [100 - st, y1 - 8]], 0.85), { color: c, shadow: 3 });
  if (bt.disc) sh(ell(100, y1 - 6, st + 3, 9), { color: '#D59A8A', shadow: 2.5, decor: `<ellipse cx="95" cy="${y1 - 6}" rx="2.2" ry="3.4" fill="#5A3A38"/><ellipse cx="105" cy="${y1 - 6}" rx="2.2" ry="3.4" fill="#5A3A38"/>` });
  if (bt.nose) sh(ell(100, y1 - 5, Math.max(5, st * 0.75), 5), { color: '#3A2C30', shadow: 1.5 });
  if (bt.fangs) sh([-1, 1].map((sg) => poly([[100 + sg * (st + 1), y1 - 6], [100 + sg * (st - 3), y1 + 9], [100 + sg * (st - 6), y1 - 6]])).join(' '), { color: '#F4EEDF', shadow: 2 });
  if (bt.tusks) sh([-1, 1].map((sg) => ribbon([[100 + sg * (st + 2), y1 - 10], [100 + sg * (st + 10), y1 - 2], [100 + sg * (st + 9), y1 - 16]], (t) => 3 - t * 2.2)).join(' '), { color: '#F4EEDF', shadow: 2 });
  // the wearer's face in the beast's shadow (up)
  if (how === 'up' && K.head) { const cid = K.id('c'); K.defs.push(`<clipPath id="${cid}"><use href="#${K.head}"/></clipPath>`); }
}
// a fox stole: the whole fox draped round the shoulders, its head on the left shoulder, its brush on the right
function drawFoxStole(K, sp, B, bt) {
  const c = sp.c1, c2 = sp.c2;
  const spine = qcurve([B.OX(34), B.OY(118)], [100, B.top - 34], [B.OX(164), B.OY(132)], 14);
  K.shape('over', ribbon(spine, (t) => 10 + 3 * Math.sin(Math.PI * t)), { color: c, shadow: 3.5, decor: surface('fur', { pts: [] }, c, [B.OX(20), B.top - 30, B.OX(180), B.bot + 10], dice(sp.seed)) });
  // the brush, hanging forward off the right shoulder, white-tipped
  const tail = [[B.OX(160), B.OY(124)], [B.OX(170), B.OY(140)], [B.OX(166), B.OY(160)], [B.OX(154), B.OY(174)]];
  K.shape('over', ribbon(tail, (t) => 8 + 4 * Math.sin(Math.PI * Math.min(1, t * 1.2)) - t * 4), { color: c, shadow: 3 });
  K.shape('over', ell(tail[3][0] - 1, tail[3][1] + 1, 6.5, 6), { color: c2, shadow: 2 });
  // the head on the left shoulder, nose forward
  const hx = B.OX(32), hy = B.OY(112), T = `translate(${f(hx)} ${f(hy)}) rotate(14) scale(0.5) translate(-100 -96)`;
  K.shape('over', poly([[82, 82], [88, 44], [100, 76]]) + ' ' + poly([[118, 82], [112, 44], [100, 76]]), { color: c, shadow: 3, T });
  K.shape('over', blob([[70, 74], [130, 74], [124, 106], [106, 138], [94, 138], [76, 106]], 0.9), { color: c, shadow: 3, T });
  K.shape('over', blob([[86, 110], [114, 110], [106, 138], [94, 138]], 0.9), { color: c2, shadow: 2, T });
  K.shape('over', ell(100, 136, 6, 5), { color: '#2E2428', shadow: 1, T });
  K.headShadow('over');
}
const circles = (cs) => cs.map(([x, y, r]) => circ(x, y, r)).join(' ');

// ---------------------------------------------------------------- scarves: a wrap round the neck (on the shoulders, beside the head),
// tails trailing back over a shoulder (cloth: they sway)
const SCARVES = {
  'scarf': { c1: '#B8473C', c2: '#E8DCC0', mat: 'wool', tails: [[1, 1]], pattern: 'stripes', ends: 'fringe' },
  'long-scarf': { c1: '#D9B44A', mat: 'silk', tails: [[1, 1.45], [0.6, 1.15]], ends: 'point' },
  'tattered-scarf': { c1: '#6E6A60', mat: 'linen', tails: [[1, 1.15], [-0.4, 0.8]], ends: 'tatter', cond: 'frayed' },
  'face-scarf': { c1: '#3E4656', mat: 'linen', tails: [[1, 0.9], [0.55, 0.75]], ends: 'point', face: true },
};
function drawScarf(K, sp, B, g) {
  const c = sp.c1, c2 = sp.c2, M = MATERIALS[sp.material];
  // the tails: from the back of the neck, out over the right shoulder blade and back, waving
  g.tails.forEach(([side, len], i) => {
    const x0 = 100 + side * 22, sx = side >= 0 ? 1 : -1, L = 62 * len;
    const spine = ccurve([x0, B.Y(74)], [x0 + sx * 26, B.Y(62)], [x0 + sx * 18, B.Y(74 - L * 0.6)], [x0 + sx * 44, B.Y(74 - L)], 16);
    const w = (t) => (g.ends === 'point' ? 10 - t * 3.5 : 10) * (i ? 0.85 : 1) * (1 + 0.12 * Math.sin(t * Math.PI * 3));
    let d = ribbon(spine, w);
    const tip = spine[spine.length - 1], prev = spine[spine.length - 2], ang = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]) * 180 / Math.PI;
    let decor = '';
    if (g.pattern === 'stripes' || sp.pattern !== 'none') decor += [0.35, 0.5, 0.65, 0.8].map((t) => { const p = spine[Math.round(t * (spine.length - 1))]; return `<rect x="-12" y="-2.6" width="24" height="5.2" transform="${frame(p[0], p[1], ang + 90)}" fill="${c2}"/>`; }).join('');
    if (M.surf === 'sheen') decor += `<path d="${ribbon(spine.map(([x, y]) => [x - 2.4, y]), (t) => 1.6)}" fill="${light(c, 1.4)}" opacity="0.45"/>`;
    K.shape('back', d, { color: c, shadow: 3, decor });
    const n = [-Math.sin(ang * Math.PI / 180), Math.cos(ang * Math.PI / 180)], dir = [Math.cos(ang * Math.PI / 180), Math.sin(ang * Math.PI / 180)];
    if (g.ends === 'fringe') K.shape('back', [-6, -3, 0, 3, 6].map((k) => band([[tip[0] + n[0] * k, tip[1] + n[1] * k], [tip[0] + n[0] * k + dir[0] * 9, tip[1] + n[1] * k + dir[1] * 9]], 1.2)).join(' '), { color: c2 === c ? shade(c, 0.8) : c, shadow: 0 });
    if (g.ends === 'tatter') K.shape('back', [-5, 0, 5].map((k, j) => poly([[tip[0] + n[0] * (k - 2.6), tip[1] + n[1] * (k - 2.6)], [tip[0] + n[0] * k + dir[0] * (8 + j * 3), tip[1] + n[1] * k + dir[1] * (8 + j * 3)], [tip[0] + n[0] * (k + 2.6), tip[1] + n[1] * (k + 2.6)]])).join(' '), { color: c, shadow: 0 });
  });
  // the wrap: a thick roll round the neck, seen as two lumps beside the head and a band behind it
  const ring = []; for (let i = 0; i <= 28; i++) { const a = Math.PI * (0.85 + 1.3 * i / 28); ring.push([100 + Math.cos(a) * (B.hw - 24) * 1.0, B.cy + 4 + Math.sin(a) * 44]); }
  const lump = (sg) => blob([[100 + sg * 34, B.cy + 30], [100 + sg * (B.hw - 10), B.cy + 26], [100 + sg * (B.hw - 8), B.cy - 2], [100 + sg * (B.hw - 26), B.cy - 28], [100 + sg * 40, B.cy - 6]].map(([x, y]) => [B.OX(x) * 0 + x, y]), 0.9);
  K.shape('over', ribbon(ring, () => 9) + ' ' + lump(-1) + ' ' + lump(1), { color: c, shadow: 3.5, decor: g.pattern === 'stripes' ? [-1, 1].map((sg) => `<rect x="${f(100 + sg * (B.hw - 22) - 2.5)}" y="${f(B.cy - 20)}" width="5" height="44" fill="${c2}" transform="rotate(${sg * -12} ${f(100 + sg * (B.hw - 22))} ${f(B.cy)})"/>`).join('') : '' });
  K.headShadow('over');
  if (g.face) { // pulled up over the mouth: a band across the lower face, its fold on top
    const cid = K.id('c'); if (K.head) K.defs.push(`<clipPath id="${cid}"><use href="#${K.head}"/></clipPath>`);
    const d = 'M 44 122 C 70 114 130 114 156 122 L 158 170 L 42 170 Z';
    K.raw('top', `<g${K.head ? ` clip-path="url(#${cid})"` : ''}><path d="${d}" transform="translate(0 4)" fill="${INK}" opacity="0.28"/><path d="${d}" fill="url(#${K.grad(c, 'fill')})"/><path d="${d}" fill="url(#${K.grad(c, 'side')})"/>` + line(qcurve([50, 126], [100, 118], [150, 126], 9), light(c, 1.2), 2.4, 0.5) + line(qcurve([62, 140], [100, 134], [138, 140], 9), shade(c, 0.7), 2, 0.4) + `</g>`);
  }
}

// ---------------------------------------------------------------- quivers (lifted from the Archer's: a tube slung across the back,
// top by the right shoulder, fletchings out of its mouth; a strap over the left shoulder). Rigid: #back-gear.
const QUIVERS = {
  'arrow-bundle': { n: 4, tube: null, len: 64 },
  'sack-quiver': { n: 4, tube: 'sack', len: 58, c1: '#C6AD82' },
  'quiver': { n: 3, tube: 'leather', len: 62, c1: '#A0623A', band: true },
  'fine-quiver': { n: 6, tube: 'leather', len: 70, c1: '#6E3B2A', band: true, cap: true, tooled: true, wide: 1.2 },
  'bolt-case': { n: 5, tube: 'box', len: 54, c1: '#7A5A44', bolts: true },
  'javelin-quiver': { n: 3, tube: 'leather', len: 74, c1: '#8C6440', javelins: true },
};
const FLETCH = ['#F2EBDD', '#D9C9A8', '#F2EBDD', '#C9533F', '#F2EBDD', '#D9C9A8'];
function strap(K, B, col, from = [34, 128], to = [150, 76], w = 4.2) { // a strap over the left shoulder, diagonally across the back
  K.shape('over', band(qcurve([B.OX(from[0]), B.OY(from[1])], [B.OX(48), B.OY(84)], [B.OX(to[0]), B.OY(to[1])], 10).slice(0, 6), w), { color: col, shadow: 2.5, decor: '' });
}
function drawQuiver(K, sp, B, g) {
  const c = sp.c1, [m, gl] = METALS[sp.metal] || METALS.gold, wd = g.wide || 1;
  const base = [B.X(116), B.Y(84)], ang = -62, L = g.len; // from the lower middle of the back up past the right shoulder blade
  const T = `translate(${f(base[0])} ${f(base[1])}) rotate(${ang})`;
  // what sticks out of the mouth (drawn first: the tube's mouth covers their ends)
  const shafts = Array.from({ length: g.n }, (_, i) => (i - (g.n - 1) / 2) * (g.javelins ? 8 : 6.4) * wd);
  if (g.javelins) K.shape('gear', shafts.map((dx, i) => band([[L - 4, dx], [L + 26 + (i % 2) * 4, dx * 1.2]], 2.4)).join(' '), { color: '#9C7448', shadow: 2.5, T });
  if (g.javelins) K.shape('gear', shafts.map((dx, i) => { const x = L + 26 + (i % 2) * 4, y = dx * 1.2; return poly([[x - 2, y - 4.4], [x + 13, y], [x - 2, y + 4.4]]); }).join(' '), { color: '#C4CAD4', shadow: 2, T });
  if (!g.javelins) {
    if (!g.tube) K.shape('gear', shafts.map((dx) => band([[-4, dx * 0.7], [L + 4, dx]], 1.8)).join(' '), { color: '#B08452', shadow: 2.5, T });
    // fletchings: a fan of feathers (bolts: short stiff vanes)
    shafts.forEach((dx, i) => {
      const x = L + (g.tube ? 6 : 2), col = g.bolts ? '#5E5A52' : FLETCH[i % FLETCH.length];
      const d = g.bolts ? poly([[x - 2, dx - 3.6], [x + 9, dx - 3], [x + 9, dx + 3], [x - 2, dx + 3.6]]) : blob([[x - 4, dx - 3], [x + 6, dx - 5.2], [x + 16, dx - 3.4], [x + 18, dx], [x + 16, dx + 3.4], [x + 6, dx + 5.2], [x - 4, dx + 3]], 0.9);
      K.shape('gear', d, { color: col, shadow: 2.5, T, decor: g.bolts ? '' : line([[x - 3, dx], [x + 16, dx]], shade(col, 0.6), 1.2, 0.6) });
    });
  }
  if (g.tube) {
    const w = (g.tube === 'box' ? 13 : 11) * wd;
    const body = g.tube === 'sack' ? blob([[-2, -w + 1], [L * 0.5, -w - 2.5], [L - 2, -w + 2], [L + 4, 0], [L - 2, w - 2], [L * 0.5, w + 2.5], [-2, w - 1], [-6, 0]], 0.9) : g.tube === 'box' ? rr(L / 2, 0, L + 4, w * 2, 3.5) : rr(L / 2, 0, L + 6, w * 2, w * 0.9);
    let decor = '';
    if (g.tube === 'sack') decor += line([[L - 9, -w], [L - 9, w]], '#8C7650', 2.6, 0.9) + surface('weave', { pts: [] }, c, [-6, -w, L, w], dice(3));
    if (g.band) decor += `<rect x="${f(L - 12)}" y="${f(-w - 2)}" width="7" height="${f(w * 2 + 4)}" fill="${g.cap ? m : shade(c, 0.66)}"/>`;
    if (g.cap) decor += `<rect x="-6" y="${f(-w - 2)}" width="8" height="${f(w * 2 + 4)}" fill="${m}"/><rect x="${f(L - 12)}" y="${f(-w)}" width="7" height="2" fill="${gl}" opacity="0.7"/>`;
    if (g.tooled) decor += [0.25, 0.42, 0.59].map((t) => `<path d="${starPath(L * t, 0, 5, 2.2, 4, 0)}" fill="${shade(c, 0.7)}"/>`).join('');
    if (g.tube === 'leather') decor += `<path d="M 0 ${f(w - 3)} L ${f(L - 14)} ${f(w - 3)}" stroke="${light(c, 1.35)}" stroke-width="1.3" stroke-dasharray="3 3" opacity="0.6"/>`;
    if (g.tube === 'box') decor += `<rect x="${f(L - 10)}" y="${f(-w)}" width="5" height="${f(w * 2)}" fill="${shade(c, 0.6)}"/>` + [L * 0.3, L * 0.6].map((x) => `<circle cx="${f(x)}" cy="${f(-w + 3.5)}" r="1.8" fill="${m}"/><circle cx="${f(x)}" cy="${f(w - 3.5)}" r="1.8" fill="${m}"/>`).join('');
    K.shape('gear', body, { color: c, shadow: 3, T, decor });
    if (g.tube !== 'sack' && g.tube !== 'box') K.shape('gear', ell(L + 2.6, 0, 3.4, w - 1), { fill: shade(c, 0.45), shadow: 0, side: false, T, catch: false }); // the dark mouth
  } else K.shape('gear', rr(L * 0.45, 0, 7, g.n * 6 + 4, 3), { color: '#B4975F', shadow: 2, T }); // the cord round the bundle
  strap(K, B, g.tube === 'sack' ? '#B4975F' : shade(c, 0.8));
  K.headShadow('over');
}

// ---------------------------------------------------------------- back scabbards: a sheathed blade across the back, its hilt up over
// the right shoulder (the hilt is in `over`: from above it sits on the shoulder)
const SCABBARDS = {
  'short-sword-back': { len: 64, w: 6.5, guard: 12, grip: 11, c1: '#5C3D2C' },
  'longsword-back': { len: 92, w: 7, guard: 18, grip: 15, c1: '#4A3A5A' },
  'greatsword-back': { len: 120, w: 10.5, guard: 30, grip: 24, c1: '#3B3A40', big: true },
  'katana-back': { len: 98, w: 6.2, curve: 10, tsuba: true, grip: 20, c1: '#2E2A34' },
  'twin-swords-back': { len: 74, w: 6, guard: 13, grip: 12, twin: true, c1: '#6A4632' },
  'axe-back': { axe: true, len: 86, c1: '#8A6238' },
  'shield-back': { shield: true, c1: '#A2452F', c2: '#D8C08A' },
};
function sheathed(K, B, sp, g, sg) { // one sword, sheathed: sg = 1 hilt over the right shoulder, -1 the left
  const c = sp.c1, [m, gl] = METALS[sp.metal] || METALS.gold;
  const hx = B.OX(100 + sg * 54), hy = B.OY(92), ang = sg > 0 ? 236 : -56; // pointing back-down across the back
  const T = `translate(${f(hx)} ${f(hy)}) rotate(${f(ang)})`;
  const L = g.len, w = g.w, cv = g.curve || 0;
  const sheath = cv ? ribbon(qcurve([2, 0], [L * 0.5, sg * cv], [L, sg * cv * 0.4], 12), (t) => w - t * 1.2) : `M 2 ${f(-w)} L ${f(L - 6)} ${f(-w + 1)} Q ${f(L + 2)} 0 ${f(L - 6)} ${f(w - 1)} L 2 ${f(w)} Z`;
  K.shape('gear', sheath, { color: c, shadow: 3, T, decor: `<rect x="${f(L - 16)}" y="${f(-w - 2)}" width="9" height="${f(w * 2 + 4)}" fill="${m}"/><rect x="4" y="${f(-w - 2)}" width="7" height="${f(w * 2 + 4)}" fill="${m}"/>` + (g.big ? `<rect x="${f(L * 0.45)}" y="${f(-w - 2)}" width="5" height="${f(w * 2 + 4)}" fill="${shade(c, 0.6)}"/>` : '') });
  // the hilt: guard, grip, pommel (over the shoulder)
  const H = `translate(${f(hx)} ${f(hy)}) rotate(${f(ang + 180)})`;
  if (g.tsuba) K.shape('over', circ(0, 0, 9), { color: '#3E3A36', shadow: 3, T: H, decor: `<circle r="4" fill="${m}"/>` });
  else K.shape('over', rr(0, 0, 6.5, g.guard * 2, 3), { color: m, shadow: 3, T: H, decor: `<rect x="-3" y="${f(-g.guard)}" width="2" height="${f(g.guard * 2)}" fill="${gl}" opacity="0.6"/>` });
  K.shape('over', rr(4 + g.grip / 2, 0, g.grip, g.big ? 8 : 6.6, 3), { color: g.tsuba ? '#3A3440' : '#6E4A30', shadow: 2.5, T: H, decor: g.tsuba ? [0.25, 0.5, 0.75].map((t) => `<path d="M ${f(4 + g.grip * t - 2.4)} 0 L ${f(4 + g.grip * t)} -3 L ${f(4 + g.grip * t + 2.4)} 0 L ${f(4 + g.grip * t)} 3 Z" fill="#E6DCC6"/>`).join('') : [0.3, 0.6].map((t) => `<rect x="${f(4 + g.grip * t)}" y="-4" width="1.6" height="8" fill="${INK}" opacity="0.3"/>`).join('') });
  K.shape('over', g.tsuba ? rr(5 + g.grip, 0, 4, 7, 2) : circ(6 + g.grip, 0, g.big ? 6 : 4.8), { color: m, shadow: 2.5, T: H });
}
function drawScabbard(K, sp, B, g) {
  const c = sp.c1, c2 = sp.c2, [m, gl] = METALS[sp.metal] || METALS.gold;
  if (g.shield) { // a round shield slung on the back: boss, rim, planks; the strap over the left shoulder
    const cx = 100, cy = B.Y(46), r = 50 * B.sx;
    K.shape('gear', circ(cx, cy, r), { color: c, shadow: 3, decor: [-2, -1, 0, 1, 2].map((k) => line([[cx + k * r * 0.38, cy - r], [cx + k * r * 0.38, cy + r]], shade(c, 0.62), 1.8, 0.6)).join('') + `<circle cx="${cx}" cy="${f(cy)}" r="${f(r - 3)}" fill="none" stroke="${METALS.iron[0]}" stroke-width="6"/>` });
    K.shape('gear', circ(cx, cy - 6, 13), { color: METALS.iron[0], shadow: 3, decor: `<circle cx="${cx - 4}" cy="${f(cy - 10)}" r="3.4" fill="#fff" opacity="0.5"/>` });
    strap(K, B, '#6E4A30', [34, 128], [150, 76], 4.6); K.headShadow('over'); return;
  }
  if (g.axe) { // an axe: the haft across the back, the head up behind the right shoulder
    const hx = B.OX(152), hy = B.OY(84), T = `translate(${f(hx)} ${f(hy)}) rotate(236)`;
    K.shape('gear', rr(g.len / 2, 0, g.len, 7, 3.5), { color: '#9C7448', shadow: 3, T, decor: `<rect x="${f(g.len - 14)}" y="-4" width="10" height="8" fill="#6E4A30"/>` });
    K.shape('over', `M -6 -4 L 6 -4 L 9 -22 C 14 -16 18 -2 16 8 C 10 6 4 4 -6 4 Z`, { color: METALS.iron[0], shadow: 3, T: `translate(${f(hx)} ${f(hy)}) rotate(56)`, decor: `<path d="M 9 -20 C 13 -14 16 -2 15 6" fill="none" stroke="#fff" stroke-width="2" opacity="0.5"/>` });
    strap(K, B, '#6E4A30'); K.headShadow('over'); return;
  }
  sheathed(K, B, sp, g, 1);
  if (g.twin) sheathed(K, B, sp, g, -1);
  else strap(K, B, shade(c, 0.85));
  K.headShadow('over');
}

// ---------------------------------------------------------------- packs: what a traveller carries on the back
const PACKS = {
  'bindle': { c1: '#C24A3E', c2: '#F1E6D0' },
  'sack': { c1: '#C6AD82' },
  'satchel': { c1: '#8C5A36' },
  'rucksack': { c1: '#7A6A4C', c2: '#8C5A36' },
  'bedroll-pack': { c1: '#7A6A4C', c2: '#8C5A36', roll: '#6F8A6A' },
  'adventurer-pack': { c1: '#6E5A40', c2: '#8C5A36', roll: '#A0503C', big: true, gear: true },
  'frame-pack': { c1: '#A07A4E', frame: true },
  'basket': { c1: '#C49A5A', basket: true },
};
function drawPack(K, sp, B, g, id) {
  const c = sp.c1, c2 = sp.c2, [m, gl] = METALS[sp.metal] || METALS.gold;
  if (id === 'bindle') { // a stick over the right shoulder, a knotted spotted bundle hanging behind
    const s0 = [B.OX(140), B.OY(122)], s1 = [B.OX(146), B.Y(10)];
    K.shape('gear', blob([[s1[0] - 22, s1[1] + 8], [s1[0] - 14, s1[1] - 12], [s1[0] + 10, s1[1] - 16], [s1[0] + 24, s1[1] + 2], [s1[0] + 14, s1[1] + 22], [s1[0] - 10, s1[1] + 24]], 0.9), { color: c, shadow: 3, decor: [[-10, 0], [4, -8], [10, 10], [-4, 12], [16, -2]].map(([dx, dy]) => `<circle cx="${f(s1[0] + dx)}" cy="${f(s1[1] + dy)}" r="3" fill="${c2}"/>`).join('') });
    K.shape('gear', poly([[s1[0] - 4, s1[1] + 10], [s1[0] - 14, s1[1] + 24], [s1[0] + 2, s1[1] + 18]]) + ' ' + poly([[s1[0] + 4, s1[1] + 12], [s1[0] + 16, s1[1] + 24], [s1[0] + 8, s1[1] + 8]]), { color: c, shadow: 2 });
    K.shape('over', band([s0, [B.OX(150), B.OY(86)], [s1[0], s1[1] + 12]], 3.2), { color: '#9C7448', shadow: 3 });
    K.headShadow('over'); return;
  }
  if (id === 'sack') { // a lumpy sack over the left shoulder, its neck twisted and gripped over the shoulder
    K.shape('gear', blob([[B.X(30), B.Y(80)], [B.X(14), B.Y(48)], [B.X(26), B.Y(14)], [B.X(62), B.Y(4)], [B.X(88), B.Y(22)], [B.X(84), B.Y(58)], [B.X(62), B.Y(84)]], 0.95), { color: c, shadow: 3, decor: surface('weave', { pts: [] }, c, [B.X(10), B.Y(0), B.X(90), B.Y(88)], dice(5)) + `<path d="M ${f(B.X(40))} ${f(B.Y(30))} q 14 8 26 2" fill="none" stroke="${shade(c, 0.62)}" stroke-width="2.6" opacity="0.5"/>` });
    K.shape('over', ribbon([[B.OX(40), B.OY(76)], [B.OX(44), B.OY(96)], [B.OX(40), B.OY(116)]], (t) => 6.5 - t * 1.5), { color: c, shadow: 3 });
    K.shape('over', rr(B.OX(42), B.OY(92), 15, 5, 2.5), { color: '#B4975F', shadow: 2 });
    K.headShadow('over'); return;
  }
  if (id === 'satchel') { // a small bag high on the back-left, flap and buckle, its strap across
    const x = B.X(56), y = B.Y(42);
    K.shape('gear', rr(x, y, 46, 38, 9), { color: c, shadow: 3, decor: `<path d="M ${f(x - 23)} ${f(y - 19)} H ${f(x + 23)} V ${f(y + 2)} Q ${f(x)} ${f(y + 10)} ${f(x - 23)} ${f(y + 2)} Z" fill="${shade(c, 0.82)}"/><rect x="${f(x - 4)}" y="${f(y + 1)}" width="8" height="8" rx="1.5" fill="${m}"/>` + `<path d="M ${f(x - 20)} ${f(y + 15)} H ${f(x + 20)}" stroke="${light(c, 1.3)}" stroke-width="1.3" stroke-dasharray="3 3" opacity="0.6"/>` });
    strap(K, B, shade(c, 0.85), [166, 126], [52, 72], 3.6);
    K.headShadow('over'); return;
  }
  if (g.basket) { // a tall wicker basket, herbs and sticks out of the top, two shoulder straps
    const cx = 100, y0 = B.Y(10), y1 = B.Y(76), w0 = 40 * B.sx, w1 = 30 * B.sx;
    K.shape('gear', [ribbon([[cx - 26, y0 + 6], [cx - 30, y0 - 10]], () => 2.6), ribbon([[cx + 18, y0 + 4], [cx + 30, y0 - 14]], () => 2.4)].join(' ') + ' ' + circles([[cx - 8, y0 - 2, 9], [cx + 6, y0 - 6, 8], [cx + 14, y0 + 3, 7]]), { color: '#6FA34A', shadow: 2.5 });
    K.shape('gear', poly([[cx - w0, y0], [cx + w0, y0], [cx + w1, y1], [cx - w1, y1]]), { color: c, shadow: 3, decor: Array.from({ length: 8 }, (_, i) => line([[cx - w0 - 4, y0 + 4 + i * 9], [cx + w0 + 4, y0 + 4 + i * 9]], shade(c, 0.62), 2, 0.5)).join('') + Array.from({ length: 9 }, (_, i) => line([[cx - w0 + i * w0 / 4, y0], [cx - w1 + i * w1 / 4, y1]], shade(c, 0.7), 1.6, 0.4)).join('') });
    K.shape('gear', rr(cx, y0, w0 * 2 + 6, 7, 3.5), { color: shade(c, 0.85), shadow: 2.5 });
  } else if (g.frame) { // a wooden frame, firewood lashed across it
    const cx = 100;
    K.shape('gear', [-1, 1].map((sg) => band([[cx + sg * 30, B.Y(84)], [cx + sg * 36, B.Y(2)]], 3.2)).join(' '), { color: '#8C6440', shadow: 3 });
    for (let i = 0; i < 5; i++) { const y = B.Y(16 + i * 12), w = 54 - (i % 2) * 6; K.shape('gear', rr(cx + (i % 2 ? 4 : -4), y, w * 2, 10.5, 5.2), { color: i % 2 ? '#A0784C' : '#8E6A42', shadow: 2.5, decor: `<circle cx="${f(cx + (i % 2 ? 4 : -4) + w - 4)}" cy="${f(y)}" r="3.4" fill="#D9B98A"/><circle cx="${f(cx + (i % 2 ? 4 : -4) - w + 4)}" cy="${f(y)}" r="3.4" fill="#D9B98A"/>` }); }
    K.shape('gear', [-1, 1].map((sg) => band([[cx + sg * 20, B.Y(14)], [cx + sg * 20, B.Y(70)]], 2)).join(' '), { color: '#B4975F', shadow: 1.5 });
  } else { // a rucksack: body, flap, buckles; a bedroll across the top; on the big one, a pan and a lantern hanging
    const cx = 100, w = (g.big ? 46 : 38) * B.sx, y0 = B.Y(g.big ? 6 : 16), y1 = B.Y(80);
    if (g.gear) { K.shape('gear', circ(cx + w + 6, B.Y(38), 11) + ' ' + band([[cx + w + 6, B.Y(48)], [cx + w + 4, B.Y(66)]], 2.6), { color: '#4A4A52', shadow: 3, decor: `<circle cx="${f(cx + w + 6)}" cy="${f(B.Y(38))}" r="7" fill="#2E2E34"/>` });
      K.shape('gear', rr(cx - w - 6, B.Y(42), 14, 18, 4), { color: '#C4A050', shadow: 3, decor: `<rect x="${f(cx - w - 10)}" y="${f(B.Y(36))}" width="8" height="10" rx="2" fill="#FFE08A"/>` }); }
    K.shape('gear', rr(cx, (y0 + y1) / 2, w * 2, y1 - y0, 14), { color: c, shadow: 3, decor: `<path d="M ${f(cx - w)} ${f(y0 + 8)} H ${f(cx + w)} V ${f(y0 + 30)} Q ${f(cx)} ${f(y0 + 40)} ${f(cx - w)} ${f(y0 + 30)} Z" fill="${shade(c, 0.84)}"/>` + [-1, 1].map((sg) => `<rect x="${f(cx + sg * w * 0.45 - 3)}" y="${f(y0 + 20)}" width="6" height="20" fill="${c2}"/><rect x="${f(cx + sg * w * 0.45 - 4.5)}" y="${f(y0 + 34)}" width="9" height="6" rx="1.5" fill="${m}"/>`).join('') + (g.big ? `<rect x="${f(cx - w + 6)}" y="${f(y1 - 22)}" width="${f(w * 2 - 12)}" height="14" rx="6" fill="${shade(c, 0.8)}"/>` : '') });
    if (g.roll) K.shape('gear', rr(cx, y0 - 1, w * 2 + 22, 18, 9), { color: g.roll, shadow: 3, decor: [-1, 1].map((sg) => `<rect x="${f(cx + sg * w * 0.6 - 2.5)}" y="${f(y0 - 11)}" width="5" height="20" fill="${c2}"/>`).join('') + [-1, 1].map((sg) => `<path d="${starPath(cx + sg * (w + 7), y0 - 1, 6, 6, 3)}" fill="none"/>` + `<path d="M ${f(cx + sg * (w + 11) - 3)} ${f(y0 - 6)} q ${sg * 5} 5 0 10" fill="none" stroke="${shade(g.roll, 0.6)}" stroke-width="1.6"/>`).join('') });
    if (g.big) K.shape('gear', circ(cx, B.Y(70), 9) + ' ' + circ(cx, B.Y(70), 4.5).replace(/A ([\d.]+) ([\d.]+) 0 1 1/g, 'A $1 $2 0 1 0'), { color: '#B4975F', shadow: 2.5, rule: 'evenodd' });
  }
  // two shoulder straps over the shoulders, from behind to the front of the chest
  for (const sg of [-1, 1]) K.shape('over', band([[B.OX(100 + sg * 40), B.OY(70)], [B.OX(100 + sg * 54), B.OY(96)], [B.OX(100 + sg * 50), B.OY(134)]], 4.4), { color: g.basket || g.frame ? '#8C6440' : (c2 || shade(c, 0.8)), shadow: 2.5 });
  K.headShadow('over');
}

// ---------------------------------------------------------------- back banners: a pole up behind the shoulder, a flag streaming back
const BANNERS = {
  'pennant': { c1: '#C23B3B', flag: 'pennant' },
  'swallowtail': { c1: '#2F6EA8', c2: '#F2D27A', flag: 'swallow' },
  'square-banner': { c1: '#6A3A7A', c2: '#F2D27A', flag: 'square', emblemDef: 'crown' },
  'twin-pennants': { c1: '#E0A02E', c2: '#2B2230', flag: 'pennant', twin: true },
  'standard': { c1: '#2E7A5E', c2: '#F2D27A', flag: 'hanging', emblemDef: 'sun', tall: true },
};
function drawBanner(K, sp, B, g) {
  const c = sp.c1, c2 = sp.c2, [m, gl] = METALS[sp.metal] || METALS.gold;
  const one = (x0, lean, scale = 1) => {
    const foot = [B.OX(x0), B.OY(92)], top = [foot[0] + lean, B.Y(g.tall ? -6 : 4)];
    K.shape('gear', band([foot, top], 2.6), { color: '#8C6440', shadow: 3 });
    K.shape('gear', circ(top[0], top[1], 4.4), { color: m, shadow: 2 });
    const ax = top[0], ay = top[1] + 6, dir = lean >= 0 ? -1 : 1, Wf = 56 * scale, Hf = 26 * scale;
    let d;
    if (g.flag === 'pennant') d = blob([[ax, ay], [ax + dir * Wf * 0.5, ay + 3], [ax + dir * Wf, ay + Hf * 0.45], [ax + dir * Wf * 0.5, ay + Hf * 0.85], [ax, ay + Hf]], 0.6);
    else if (g.flag === 'swallow') d = poly([[ax, ay], [ax + dir * Wf, ay + 2], [ax + dir * Wf * 0.72, ay + Hf * 0.5], [ax + dir * Wf, ay + Hf - 2], [ax, ay + Hf]]);
    else if (g.flag === 'square') d = rr(ax + dir * Wf * 0.42, ay + Hf * 0.62, Wf * 0.84, Hf * 1.24, 3);
    else { // hanging: a crossbar and a banner hanging from it, a pointed foot
      K.shape('gear', band([[ax - 24, ay - 2], [ax + 24, ay - 2]], 2.4), { color: '#8C6440', shadow: 2 });
      d = poly([[ax - 20, ay], [ax + 20, ay], [ax + 20, ay + 40], [ax, ay + 50], [ax - 20, ay + 40]]);
    }
    const em = sp.emblem !== 'none' ? sp.emblem : g.emblemDef;
    const cxF = g.flag === 'hanging' ? ax : ax + dir * Wf * 0.4, cyF = g.flag === 'hanging' ? ay + 22 : ay + Hf * 0.55;
    K.shape('gear', d, { color: c, shadow: 3, decor: (em && EMBLEM[em] ? `<g transform="${frame(cxF, cyF, 0, g.flag === 'hanging' ? 0.85 : 0.55)}">${EMBLEM[em](c2, c)}</g>` : `<path d="${d}" fill="none" stroke="${c2}" stroke-width="7"/>`) + (sp.trim === 'gold' ? `<path d="${d}" fill="none" stroke="${m}" stroke-width="5"/>` : '') });
    if (g.flag === 'hanging') K.shape('gear', [-12, 0, 12].map((dx) => band([[ax + dx, ay + 44 - Math.abs(dx) * 0.4], [ax + dx, ay + 54 - Math.abs(dx) * 0.4]], 1.4)).join(' '), { color: m, shadow: 1 });
  };
  if (g.twin) { one(66, -16, 0.8); one(134, 16, 0.8); } else one(140, 14);
  // the harness: a strap over the left shoulder holding the pole's socket
  strap(K, B, '#6E4A30');
  K.headShadow('over');
}

// ---------------------------------------------------------------- wings worn as gear: from the upper back, spread out to the sides
const WINGS = {
  'small-wings': { kind: 'feather', span: 64, c1: '#F4EFE6', rows: 1, tipY: 44 },
  'feather-wings': { kind: 'feather', span: 88, c1: '#F4EFE6' },
  'great-wings': { kind: 'feather', span: 106, c1: '#EDE4D2', rows: 3 },
  'bat-wings': { kind: 'bat', span: 100, c1: '#5A3E5E' },
  'bone-wings': { kind: 'bone', span: 96, c1: '#E6DCC2' },
  'brass-wings': { kind: 'brass', span: 96, c1: '#D9C29A' },
  'fairy-wings': { kind: 'fairy', span: 64, c1: '#BFE6E0' },
};
function drawWings(K, sp, B, g) {
  const c = sp.c1, [m, gl] = METALS[sp.metal] || METALS.gold, S = g.span;
  for (const sg of [-1, 1]) {
    const X = (x) => 100 + sg * x, root = [X(16), B.Y(70)];
    if (g.kind === 'feather') { // one moulded wing a side, swept back: a smooth leading edge out to the tip, feathers along the trailing edge
      const ty = g.tipY ?? 18;
      const lead = ccurve([X(14), B.Y(80)], [X(S * 0.45), B.Y(76)], [X(S * 0.86), B.Y(56 + (ty - 18) * 0.5)], [X(S), B.Y(ty)], 14).map(([x, y]) => [x, y, 0]);
      const trail = ccurve([X(S), B.Y(ty)], [X(S * 0.8), B.Y(ty - 22)], [X(S * 0.4), B.Y(14 + (ty - 18) * 0.5)], [X(16), B.Y(52)], 18).map(([x, y], i) => [x, y, i < 1 ? 0.3 : 1]);
      const E = shapeEdge(lead.concat(trail.slice(1)), { hem: 'feather', ho: { p: g.span > 70 ? 15 : 12, d: g.span > 70 ? 11 : 8 }, seed: sp.seed });
      // coverts: rows of short feathers parallel to the leading edge, the bones' line darker
      const rows = (g.rows || 2);
      let decor = '';
      for (let r = 0; r < rows; r++) { const k = 0.3 + r * 0.22; const pts = ccurve([X(18), B.Y(lerp(80, 52, k))], [X(S * 0.45), B.Y(lerp(76, 14, k))], [X(S * 0.82), B.Y(lerp(56, -4, k))], [X(S * 0.96), B.Y(lerp(18, 18, k))], 9);
        decor += pts.slice(1, -1).map(([x, y]) => `<path d="M ${f(x - 6)} ${f(y + 3)} Q ${f(x)} ${f(y - 10)} ${f(x + 6)} ${f(y + 3)}" fill="none" stroke="${shade(c, 0.72)}" stroke-width="1.6" opacity="0.55"/>`).join(''); }
      decor += line(ccurve([X(16), B.Y(76)], [X(S * 0.45), B.Y(70)], [X(S * 0.82), B.Y(50)], [X(S * 0.97), B.Y(20)], 12), shade(c, 0.75), 2.2, 0.45);
      K.shape('back', E.d, { color: c, shadow: 3, decor });
    } else if (g.kind === 'bat' || g.kind === 'bone') { // finger bones from the wrist; between them a skin with a scalloped trailing edge (bone: tatters)
      const wrist = [X(S * 0.55), B.Y(36)], tips = [[X(S), B.Y(30)], [X(S * 0.98), B.Y(60)], [X(S * 0.7), B.Y(78)], [X(S * 0.36), B.Y(88)]];
      const edge = [root, wrist, tips[0]]; for (let i = 0; i < tips.length - 1; i++) { const a = tips[i], b = tips[i + 1], mid = [lerp(a[0], b[0], 0.5) - sg * 8, lerp(a[1], b[1], 0.5) - 6]; edge.push(mid, b); } edge.push([X(18), B.Y(84)]);
      const skin = g.kind === 'bat' ? c : '#6E5A6E';
      if (g.kind === 'bat' || sp.condition !== 'clean') K.shape('back', blob(edge, 0.55), { color: skin, shadow: 3, decor: g.kind === 'bone' ? '' : '' , op: g.kind === 'bone' ? 1 : 1 });
      else K.shape('back', blob([root, wrist, tips[0], [X(S * 0.86), B.Y(50)], tips[1], [X(S * 0.62), B.Y(64)], tips[2], [X(S * 0.4), B.Y(72)], tips[3], [X(18), B.Y(84)]], 0.6), { color: '#5E4A60', shadow: 3 });
      const bones = [band([root, [lerp(root[0], wrist[0], 0.5), B.Y(44)], wrist], g.kind === 'bone' ? 4.6 : 3.4)].concat(tips.map((tp) => ribbon([wrist, [lerp(wrist[0], tp[0], 0.5), lerp(wrist[1], tp[1], 0.5) - 3], tp], (t) => (g.kind === 'bone' ? 3.4 : 2.4) - t * 1.2)));
      K.shape('back', bones.join(' ') + ' ' + circ(wrist[0], wrist[1], g.kind === 'bone' ? 6 : 4.6), { color: g.kind === 'bone' ? c : shade(c, 0.75), shadow: 2.5 });
      if (g.kind === 'bat') K.shape('back', poly([[wrist[0] - 3, wrist[1]], [wrist[0] + sg * 2, wrist[1] - 12], [wrist[0] + 3, wrist[1]]]), { color: '#EDE4D0', shadow: 1.5 });
    } else if (g.kind === 'brass') { // a brass arm with canvas slats on ribs
      const pivot = [X(22), B.Y(68)], tipA = [X(S), B.Y(40)];
      const ribs = [0, 1, 2, 3, 4].map((i) => [X(lerp(S * 0.95, S * 0.38, i / 4)), B.Y(lerp(40, 4, Math.sin(i / 4 * Math.PI * 0.6)) + 10)]);
      ribs.forEach((tp, i) => { if (i < 4) K.shape('back', poly([[lerp(pivot[0], tp[0], 0.25), lerp(pivot[1], tp[1], 0.25)], tp, ribs[i + 1], [lerp(pivot[0], ribs[i + 1][0], 0.25), lerp(pivot[1], ribs[i + 1][1], 0.25)]]), { color: i % 2 ? c : light(c, 1.06), shadow: 2 }); });
      K.shape('back', ribs.map((tp) => band([pivot, tp], 1.8)).join(' ') + ' ' + band([pivot, tipA], 3.6), { color: m, shadow: 2.5 });
      K.shape('back', circ(pivot[0], pivot[1], 7.5), { color: m, shadow: 2.5, decor: `<circle cx="${f(pivot[0])}" cy="${f(pivot[1])}" r="3" fill="${shade(m, 0.6)}"/>` + [0, 60, 120, 180, 240, 300].map((a) => `<rect x="-1.6" y="-9.6" width="3.2" height="3.4" fill="${m}" transform="translate(${f(pivot[0])} ${f(pivot[1])}) rotate(${a})"/>`).join('') });
    } else if (g.kind === 'fairy') { // two rounded wings a side, a bright vein in each
      const up = blob([root, [X(S * 0.5), B.Y(14)], [X(S * 0.95), B.Y(6)], [X(S * 0.9), B.Y(36)], [X(S * 0.4), B.Y(56)]], 0.9);
      const lo = blob([[X(18), B.Y(76)], [X(S * 0.6), B.Y(60)], [X(S * 0.78), B.Y(80)], [X(S * 0.4), B.Y(92)]], 0.9);
      K.shape('back', lo, { color: shade(c, 0.94), shadow: 2.5, decor: line([[X(20), B.Y(78)], [X(S * 0.62), B.Y(74)]], light(c, 1.3), 1.6, 0.8) });
      K.shape('back', up, { color: c, shadow: 2.5, decor: line([root, [X(S * 0.55), B.Y(26)], [X(S * 0.86), B.Y(18)]], light(c, 1.3), 1.8, 0.8) + line([[X(S * 0.4), B.Y(40)], [X(S * 0.8), B.Y(36)]], light(c, 1.3), 1.4, 0.7) });
    }
  }
  K.shape('back', rr(100, B.Y(72), 40 * B.sx, 18, 9), { color: g.kind === 'brass' ? m : g.kind === 'bone' ? c : '#6E4A30', shadow: 2 }); // where they join: a harness plate (bone: the spine)
}

// ---------------------------------------------------------------- the catalogue: every item, its family and its defaults
export const ITEMS = {};
const add = (fam, table, extra = {}) => { for (const [id, g] of Object.entries(table)) ITEMS[id] = { family: fam, id, ...extra, ...g }; };
add('cape', CAPES); add('cloak', CLOAKS); add('mantle', MANTLES); add('pelt', PELTS); add('scarf', SCARVES); add('quiver', QUIVERS, { mat: 'leather' }); add('scabbard', SCABBARDS, { mat: 'leather' }); add('pack', PACKS, { mat: 'leather' }); add('banner', BANNERS, { mat: 'linen' }); add('wings', WINGS, { mat: 'feather' });
const NAMES = {
  'rag-cape': 'Rag cape', 'short-cape': 'Short cape', 'half-cape': 'Half-cape', 'cape': 'Cape', 'pointed-cape': 'Pointed cape', 'long-cape': 'Long cape', 'war-cape': 'Pinned war cape', 'royal-cape': 'Royal cape',
  'poncho': 'Poncho', 'travel-cloak': 'Travel cloak', 'hooded-cloak': 'Hooded cloak', 'cowl': 'Deep cowl', 'ranger-cloak': 'Ranger cloak', 'pilgrim-cloak': 'Pilgrim cloak', 'mage-cloak': 'High-collared cloak',
  'scrap-pelt': 'Scrap pelt', 'sheepskin': 'Sheepskin', 'hide': 'Plain hide', 'wolf-pelt': 'Wolf pelt', 'bear-pelt': 'Bear pelt', 'lion-pelt': 'Lion pelt', 'stag-pelt': 'Stag pelt', 'boar-pelt': 'Boar pelt', 'ram-pelt': 'Ram pelt', 'dire-pelt': 'Dire wolf pelt', 'fox-stole': 'Fox stole',
  'feather-trim-cape': 'Feather-fringed cape', 'feather-cloak': 'Feather cloak', 'raven-cloak': 'Raven cloak',
  'scarf': 'Knitted scarf', 'long-scarf': 'Long silk scarf', 'tattered-scarf': 'Tattered scarf', 'face-scarf': 'Face scarf',
  'arrow-bundle': 'Arrow bundle', 'sack-quiver': 'Sack quiver', 'quiver': 'Quiver', 'fine-quiver': 'Fine quiver', 'bolt-case': 'Bolt case', 'javelin-quiver': 'Javelin quiver',
  'short-sword-back': 'Short sword on the back', 'longsword-back': 'Longsword on the back', 'greatsword-back': 'Greatsword on the back', 'katana-back': 'Curved blade on the back', 'twin-swords-back': 'Twin swords on the back', 'axe-back': 'Axe on the back', 'shield-back': 'Round shield on the back',
  'bindle': 'Bindle', 'sack': 'Sack over the shoulder', 'satchel': 'Satchel', 'rucksack': 'Rucksack', 'bedroll-pack': 'Pack with bedroll', 'adventurer-pack': "Adventurer's pack", 'frame-pack': 'Firewood frame', 'basket': 'Back basket',
  'pennant': 'Back pennant', 'swallowtail': 'Swallowtail flag', 'square-banner': 'Square banner', 'twin-pennants': 'Twin pennants', 'standard': 'Standard',
  'small-wings': 'Small wings', 'feather-wings': 'Feathered wings', 'great-wings': 'Great wings', 'bat-wings': 'Bat wings', 'bone-wings': 'Bone wings', 'brass-wings': 'Brass wings', 'fairy-wings': 'Fairy wings',
  'capelet': 'Capelet', 'dagged-mantle': 'Dagged mantle', 'shawl': 'Shawl', 'tippet': 'Fur collar', 'mail-mantle': 'Mail mantle', 'scale-mantle': 'Scale mantle', 'stole': 'Stole',
};
const FAMILY_DRAW = { cape: drawCape, cloak: drawCloak, mantle: drawMantle, pelt: drawPelt, scarf: drawScarf, quiver: drawQuiver, scabbard: drawScabbard, pack: (K, sp, B, g) => drawPack(K, sp, B, g, g.id), banner: drawBanner, wings: drawWings };
export const registerFamily = (fam, fn, table, names) => { FAMILY_DRAW[fam] = fn; add(fam, table); Object.assign(NAMES, names); };
export const itemName = (id) => NAMES[id] || id;

// ---------------------------------------------------------------- the spec
// { item, material, condition, trim, pattern, emblem, clasp, touch, hood ('up'|'down'), head ('up'|'down', pelts),
//   c1, c2 (the player's colours; default: the material's and a second chosen for it), metal, seed }
export const BACK_BASE = { item: 'cape', condition: 'clean', trim: 'none', pattern: 'none', emblem: 'none', clasp: 'none', touch: 'none', metal: 'gold', seed: 1 };
const SECOND = { sack: '#B26A4E', wool: '#D8C9A2', linen: '#7188A6', leather: '#5B3A26', fur: '#EFE9DD', silk: '#F2D27A', velvet: '#E9D8A6', mail: '#8D6A48', scale: '#D9C57A', feather: '#9B8FB8' };
export function normalBack(spec = {}) {
  const s = { ...BACK_BASE, ...spec };
  if (!ITEMS[s.item]) s.item = BACK_BASE.item;
  const g = ITEMS[s.item];
  for (const k of ['trim', 'clasp', 'pattern', 'emblem']) if ((spec[k] == null) && g[k]) s[k] = g[k];
  if (spec.pattern == null && g.patternDef) s.pattern = g.patternDef;
  if (!MATERIALS[s.material]) s.material = g.mat && MATERIALS[g.mat] ? g.mat : 'wool';
  if (spec.condition == null && g.cond) s.condition = g.cond;
  if (!CONDITIONS[s.condition]) s.condition = 'clean';
  if (!TRIMS[s.trim]) s.trim = 'none'; if (!PATTERNS[s.pattern]) s.pattern = 'none'; if (!EMBLEMS[s.emblem]) s.emblem = 'none';
  if (!CLASPS[s.clasp]) s.clasp = 'none'; if (!TOUCHES[s.touch]) s.touch = 'none'; if (!METALS[s.metal]) s.metal = 'gold';
  const bt = g.beast && BEASTS[g.beast];
  s.c1 = /^#[0-9a-f]{6}$/i.test(s.c1 || '') ? s.c1 : (g.c1 || (bt && bt.c1) || MATERIALS[s.material].c);
  s.c2 = /^#[0-9a-f]{6}$/i.test(s.c2 || '') ? s.c2 : (g.c2 || (bt && bt.c2) || SECOND[s.material] || '#D8C9A2');
  if (s.head && !['up', 'down'].includes(s.head)) delete s.head;
  if (s.hood && !['up', 'down'].includes(s.hood)) delete s.hood;
  return s;
}

// the pieces of one back item, for a body (fit) and the person's shape ids (ext: { over: [shoulder ids], top: [head id], head, headD })
export function backPieces(spec, body = 'average', ext = {}) {
  const sp = normalBack(spec), g = ITEMS[sp.item], B = fitFor(body);
  const K = new Kit('k', ext);
  (FAMILY_DRAW[g.family] || drawCape)(K, sp, B, g);
  return { K, sp, B, g };
}

// ---------------------------------------------------------------- putting it on a folk person
// the person's SVG from js/folk.js, with the piece spliced in: defs, a #back (cloth that sways) and a #back-gear (rigid)
// group first, the `over` shapes right after the shoulders, the `top` shapes at the end of the body (over the head).
export function dressSvg(folkSpec = {}, backSpec = {}) {
  const fs = normalFolk(folkSpec); let svg = folkSvg(fs);
  const lines = svg.split('\n');
  const bodyAt = lines.findIndex((l) => l.startsWith('<g id="body"'));
  const shLine = lines[bodyAt + 1] || ''; const sh = (shLine.match(/href="#(s\d+)"/) || [])[1];
  const headLine = lines.find((l) => /fill="url\(#g(Face|Bald)\)"/.test(l)) || ''; const head = (headLine.match(/<use href="#(s\d+)" fill="url\(#g(?:Face|Bald)\)"/) || [])[1];
  const headD = head ? (svg.match(new RegExp(`<path id="${head}" d="([^"]+)"`)) || [])[1] : HEAD_ROUND;
  const { K, sp, g } = backPieces(backSpec, fs.body, { over: sh ? [sh] : [], top: head ? [head] : [], head, headD });
  const T = fs.body === 'old' ? ' transform="translate(100 104) scale(0.96) translate(-100 -104)"' : fs.body === 'young' ? ' transform="translate(100 104) scale(0.86) translate(-100 -104)"' : '';
  const desc = `BACK (round 24, lane a24-cloaks; js/gear-cloaks.js): ${itemName(sp.item)}, ${MATERIALS[sp.material].name.toLowerCase()}, ${CONDITIONS[sp.condition].toLowerCase()}`;
  // body: over after the shoulders (and the tunic's own second piece), top at the end of the body
  let at = bodyAt + 2; if ((lines[at] || '').startsWith('<g clip-path="url(#shClip)">')) at += 3;
  const armAt = lines.findIndex((l) => l.startsWith('<g id="arm-l"'));
  const out = lines.slice(0, at).concat(K.L.over.length ? [`<!-- ${desc}: on the shoulders -->`, ...K.L.over] : [], lines.slice(at, armAt - 1), K.L.top.length ? [`<!-- ${desc}: on the head -->`, ...K.L.top] : [], lines.slice(armAt - 1));
  svg = out.join('\n');
  // back groups: the person's own #back (a tail of hair) keeps hanging over the cloth
  const spriteOpen = '<g id="sprite">\n';
  let backs = '';
  if (K.L.gear.length) backs += `<g id="back-gear"${T}><!-- ${desc}: rigid, behind -->\n${K.L.gear.join('\n')}\n</g>\n`;
  if (K.L.back.length) {
    const pv = `100 ${f(fitFor(fs.body).top + 12)}`;
    if (svg.includes('<g id="back"')) svg = svg.replace(/<g id="back" data-pivot="[^"]*"([^>]*)>/, `<g id="back" data-pivot="${pv}"$1><!-- ${desc} -->\n${K.L.back.join('\n')}\n`);
    else backs += `<g id="back" data-pivot="${pv}"${T}><!-- ${desc}: cloth, lags behind turns -->\n${K.L.back.join('\n')}\n</g>\n`;
  }
  svg = svg.replace(spriteOpen, spriteOpen + backs);
  svg = svg.replace('</defs>', K.defs.join('\n') + '\n</defs>');
  return svg;
}
// the piece alone (no person), in the same 220 box: for close-ups and icons
export function backAloneSvg(backSpec = {}, body = 'average', o = {}) {
  const { K, sp } = backPieces(backSpec, body, {});
  // a faint ghost of where the person stands (outside #sprite: no outline, not part of the piece)
  const B = fitFor(body), ghost = o.ghost === false ? '' : `<g opacity="0.16" fill="#5B4F58"><path d="${blob(shoulderLoop(B, 0), 1)}"/><path d="${HEAD_ROUND}"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- BACK piece alone: ${itemName(sp.item)} -->\n<defs>\n${K.defs.join('\n')}\n</defs>\n${ghost}\n<g id="sprite">\n<g id="back-gear">${K.L.gear.join('\n')}</g>\n<g id="back">${K.L.back.join('\n')}</g>\n<g id="body">${K.L.over.join('\n')}\n${K.L.top.join('\n')}</g>\n</g>\n</svg>\n`;
}
// a back item as a short string and back: item.material.condition.trim.pattern.emblem.clasp.touch.hood.metal.c1.c2
const ORDER = ['item', 'material', 'condition', 'trim', 'pattern', 'emblem', 'clasp', 'touch', 'hood', 'head', 'metal', 'c1', 'c2'];
export const backKey = (spec) => { const s = normalBack(spec); return ORDER.map((k) => String(s[k] ?? '-').replace('#', '')).join('.'); };
export function parseBackKey(key) { const p = String(key).split('.'), s = {}; ORDER.forEach((k, i) => { if (p[i] && p[i] !== '-') s[k] = /^c[12]$/.test(k) ? '#' + p[i] : p[i]; }); return normalBack(s); }
