// The drawing kit shared by the gear pools (round 25, lane r25-wear): js/gear-hats.js, js/gear-cloaks.js,
// js/gear-body.js. Small geometry (closed paths clockwise, as js/folk.js) and the shaded-shape builder: the heroes' way
// of drawing (tools/art-heroart/A2/lib.py, as folk.js ports it): one soft top-left-lit fill, a darker right side,
// contact shadows cast down onto what is under. Metal and the Archer-style hood are split light / dark on the centre
// line instead of the side shade (the Warhelm's helm, the Archer's hood). No light strips, no rim highlights, no glints.
// The builder takes an id prefix, so its ids never clash with the figure's (folk.js: s1.., g1..).
import { shade, light } from './folk.js';
export { shade, light };

// ---------------------------------------------------------------- small geometry (as folk.js; closed paths clockwise)
export const f = (v) => String(Math.round(v * 10) / 10);
export const circ = (cx, cy, r) => `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)} Z`;
export const ell = (cx, cy, rx, ry) => `M ${f(cx - rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)} Z`;
export const area = (pts) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a; };
export const cw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts); // clockwise on screen (y down)
export const poly = (pts) => 'M ' + cw(pts).map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
export function blob(pts, t = 1) { // a closed smooth curve through the points (Catmull-Rom as cubic Beziers)
  pts = cw(pts); const n = pts.length; let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
export const mir = (pts, cx = 100) => pts.map(([x, y]) => [2 * cx - x, y]);
export const sym = (half, cx = 100) => { const m = mir(half.slice().reverse(), cx); if (Math.abs(m[0][0] - cx) < 0.01) m.shift(); if (Math.abs(half[0][0] - cx) < 0.01) m.pop(); return half.concat(m); }; // left half, top to bottom -> the whole (a point on the axis once)
export function ribbon(spine, wAt, t = 0.85) { // a strip along a spine, half-width wAt(t)
  const n = spine.length, L = [], R = [];
  spine.forEach(([x, y], i) => {
    const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, n - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = wAt(i / (n - 1)); L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]);
  });
  return blob(L.concat(R.reverse()), t);
}
export const ellPts = (cx, cy, rx, ry, a0 = 0, a1 = 360, n = 24) => Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * i / (n - (a1 - a0 >= 360 ? 0 : 1))) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
export const qcurve = (p0, p1, p2, n = 9) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]]; });

// The Haymaker's frame: a brim is a 2:3 ellipse round (100, 68); what stands on it rises straight up the picture.
export const BY = 68, FL = 0.667;
// a solid of revolution seen from the front-top: every ring of the profile is an ellipse; the union is its outline.
// prof: [[radius, height], ...] bottom to top
export function lathe(prof, o = {}) {
  const { cx = 100, cy = BY, flat = FL, step = 1.2, sx = 1, lean = null } = o, rings = []; // lean(z): how far right a ring sits
  for (let i = 0; i < prof.length - 1; i++) {
    const [r0, z0] = prof[i], [r1, z1] = prof[i + 1], n = Math.max(1, Math.ceil(Math.hypot(r1 - r0, z1 - z0) / step));
    for (let k = 0; k < n; k++) { const t = k / n; rings.push([r0 + (r1 - r0) * t, z0 + (z1 - z0) * t]); }
  }
  rings.push(prof[prof.length - 1]);
  return rings.filter(([r]) => r > 0.4).map(([r, z]) => ell(cx + (lean ? lean(z) : 0), cy - z, r * sx, r * flat)).join(' ');
}

export const INK = '#2B2230';

// ---------------------------------------------------------------- the piece builder (lib.py's Sprite, with its own ids)
export class HS {
  constructor(pre, under = []) { Object.assign(this, { pre, under, defs: [], out: { under: [], over: [] }, L: 'over', shapes: [], n: 0, cache: new Map(), ids: {}, hair: { line: 96, keep: '', up: false } }); }
  id(k) { return `${this.pre}${k}${++this.n}`; }
  grad(c, kind) {
    const key = c + kind; if (this.cache.has(key)) return this.cache.get(key);
    const i = this.id('g');
    if (kind === 'fill') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.1)}"/><stop offset="1" stop-color="${shade(c, 0.86)}"/></linearGradient>`);
    else if (kind === 'side') { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" x1="0.45" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.42"/></linearGradient>`); }
    else if (kind === 'metal') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.08)}"/><stop offset="1" stop-color="${shade(c, 0.82)}"/></linearGradient>`);
    this.cache.set(key, i); return i;
  }
  raw(s) { this.out[this.L].push(s); }
  // paint d, less what the path `hide` covers (a band on a crown, less the crown above it)
  masked(d, hide, col) { const m = this.id('m'); this.defs.push(`<mask id="${m}" maskUnits="userSpaceOnUse" x="-80" y="-80" width="380" height="380"><rect x="-80" y="-80" width="380" height="380" fill="white"/><path d="${hide}" fill="black"/></mask>`); return `<g mask="url(#${m})">${paintPath(d, col)}</g>`; }
  // o: color | fill; shadow (how far the contact shadow falls; 0 none); on (names of shapes it may fall on; default all
  // before it, the figure's too); side (darker right side); split (the right half darker on the centre line: metal and
  // the hood, as the Warhelm's helm and the Archer's hood); paint (drawn clipped inside: a band, a seam); name; T; rule
  shape(d, o = {}) {
    const { color = null, fill = null, T = '', shadow = 4, sop = 0.3, paint = '', on = null, rule = null, name = null, split = false, cut = '' } = o;
    const side = o.side ?? !split, sid = this.id('s'), tr = T ? ` transform="${T}"` : '', fr = rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : '';
    let ca = ''; // cut: a hole through the shape (a hood's face opening), as a clip on its path
    if (cut) { const k = this.id('k'); this.defs.push(`<clipPath id="${k}"><path d="M -80 -80 H 300 V 300 H -80 Z ${cut}" clip-rule="evenodd"/></clipPath>`); ca = ` clip-path="url(#${k})"`; }
    this.defs.push(`<path id="${sid}" d="${d}"${fr}${ca}/>`);
    let s = '';
    const fig = this.under.map((u) => [u, '']), under = on === 'figure' ? fig : on ? on.map((nm) => this.ids[nm]).filter(Boolean) : fig.concat(this.shapes);
    if (shadow && under.length) {
      const u = this.id('u');
      this.defs.push(`<clipPath id="${u}">${under.map(([id, t]) => `<use href="#${id}"${t ? ` transform="${t}"` : ''}/>`).join('')}</clipPath>`);
      s += `<g clip-path="url(#${u})"><use href="#${sid}" transform="translate(0 ${shadow}) ${T}" fill="${INK}" opacity="${sop}"/></g>`;
    }
    s += `<use href="#${sid}"${tr} fill="${fill || `url(#${this.grad(color, split === 'metal' || (split && o.metal) ? 'metal' : 'fill')})`}"/>`;
    if (side && color) s += `<use href="#${sid}"${tr} fill="url(#${this.grad(color, 'side')})"/>`;
    let dec = paint;
    if (split && color) dec = `<rect x="${f(o.splitX ?? 100)}" y="-60" width="300" height="340" fill="${shade(color, 0.5, 1.1)}" opacity="${o.splitOp ?? 0.28}"/>` + dec;
    if (dec) { const c = this.id('c'); this.defs.push(`<clipPath id="${c}"><use href="#${sid}"${tr}/></clipPath>`); s += `<g clip-path="url(#${c})">${T ? `<g transform="${T}">${dec}</g>` : dec}</g>`; }
    if (o.catch !== false) this.shapes.push([sid, T]);
    if (name) this.ids[name] = [sid, T];
    this.raw(s);
    return sid;
  }
}
// a band painted round a form: the part of a ring between two heights, as a fill inside the shape it lies on
export const paintPath = (d, col, op = 1) => `<path d="${d}" fill="${col}" opacity="${op}"/>`;
// a stone in its setting: a diamond split light / dark like the Dame's (no glint)
export const stone = (x, y, r, col) => `<path d="${poly([[x, y - r * 1.25], [x + r, y], [x, y + r * 1.25], [x - r, y]])}" fill="${col}"/><path d="${poly([[x, y - r * 1.25], [x + r, y], [x, y + r * 1.25]])}" fill="${shade(col, 0.6)}" opacity="0.5"/>`;
