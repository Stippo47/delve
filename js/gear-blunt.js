// Blunt weapons (round 24, lane a24-blunt). The designer: "Get agents to make BUNCH OF ASSETS. Trying as hard to stay
// with the stuff we have now." and, for the base weapons: "stick, wooden club ... with material levels and variations".
//
// A generator, not a pile of pictures: bluntParts(spec) builds one blunt weapon from a spec, in the heroes' style
// (soft lit fills, a darker side away from the top-left light, contact shadows, NO outline: js/parts.js adds the ink),
// in the weapon's own frame: the fist that holds it is at 0,0 and the head points along +y, as every hero weapon is
// drawn (Tower's mace, Bearskin's club, Warhelm's hammer, Berserker's flail). bluntHeld(folkSpec, spec) puts it in the
// hand of a plain person (js/folk.js): one-handers in the right fist, drawn before #body so the haft runs under the
// shoulder and only the fist shows (the round 3 weapon rule); two-handers in both fists in front, like the Old Guard.
// bluntSvg(spec) draws it alone, large. No DOM: the same code writes boards in node (tools/a24-blunt/).
//
// The spec (any mix works; unknown names fall back to the family's own):
//   { family, grade, material, haft, condition, decor: [], touch }
//   family    one of FAMILIES (stick, cudgel, club, spiked, bone, mace, star, flail, hammer, pick, maul, staff,
//             greatclub, pin, pan, tenderizer)
//   grade     0..n-1, the family's ladder; every step is a new shape seen from above, never a colour
//   material  what the head is made of (MATERIALS); on a wooden family (stick, cudgel, club, staff, pin) wood kinds
//             colour the whole piece and the others show as fittings: a metal cap and ferrule, a lashed stone, bone
//   haft      the handle's wood (default dark oak)
//   condition sound | cracked | splintered | dented | bent | chipped
//   decor     any of studs, bands, engraving, wrap, gem
//   touch     none | fire | holy | storm | earth | frost: an effect on the weapon (flames and embers, glow and
//             sparkles, crackling bolts, clinging rock and grit, ice and rime), never a recolour. Drawn in a group
//             with class "fx" so the game can give it the soft effect outline and move it.

// ---------------------------------------------------------------- colour (as js/folk.js)
const hx = (c) => { c = c.replace('#', ''); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255); };
const to = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0')).join('').toUpperCase();
const mixc = (a, b, t) => { const p = hx(a), q = hx(b); return to(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
const INK = '#2B2230';

// ---------------------------------------------------------------- geometry
const f = (v) => String(Math.round(v * 10) / 10);
const D2R = Math.PI / 180;
const circ = (cx, cy, r) => `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)} Z`;
const ell = (cx, cy, rx, ry) => `M ${f(cx - rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)} Z`;
function rr(cx, cy, w, h, r) {
  const x = cx - w / 2, y = cy - h / 2; r = Math.min(r, w / 2, h / 2);
  return `M ${f(x + r)} ${f(y)} H ${f(x + w - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)} V ${f(y + h - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)} H ${f(x + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)} V ${f(y + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)} Z`;
}
const poly = (pts) => 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
function area(pts) { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a; }
const cw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts); // clockwise on screen (y down)
function blob(pts, t = 1) { // a closed smooth curve through the points (Catmull-Rom as cubic Beziers)
  pts = cw(pts); const n = pts.length; let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
const cpoly = (pts) => poly(cw(pts));
const lerp = (a, b, t) => a + (b - a) * t;
const rot = ([x, y], a, [cx, cy] = [0, 0]) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; };
function rnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// a tube along a spine, half-width wAt(t), rounded ends (cap = how far the round end reaches, in widths)
function tubePts(spine, wAt, cap = 0.8, n = 0) {
  if (n) { // resample the spine evenly
    const out = []; for (let i = 0; i < n; i++) { const u = i / (n - 1) * (spine.length - 1), k = Math.min(Math.floor(u), spine.length - 2), t = u - k; out.push([lerp(spine[k][0], spine[k + 1][0], t), lerp(spine[k][1], spine[k + 1][1], t)]); } spine = out;
  }
  const m = spine.length, L = [], R = [];
  spine.forEach(([x, y], i) => {
    const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, m - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = wAt(i / (m - 1), i); L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]);
  });
  const dir = (i, j) => { const dx = spine[j][0] - spine[i][0], dy = spine[j][1] - spine[i][1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
  const e1 = dir(m - 2, m - 1), e0 = dir(1, 0), w1 = wAt(1, m - 1), w0 = wAt(0, 0);
  return [...L, [spine[m - 1][0] + e1[0] * w1 * cap, spine[m - 1][1] + e1[1] * w1 * cap], ...R.reverse(), [spine[0][0] + e0[0] * w0 * cap, spine[0][1] + e0[1] * w0 * cap]];
}
// push each point of a closed outline out along its normal by amp * bump(i)
function bumpy(pts, fn) {
  pts = cw(pts); const n = pts.length;
  return pts.map((p, i) => { const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const k = fn(i, n, p); return [p[0] - dy / d * k, p[1] + dx / d * k]; });
}
const ring = (cx, cy, rx, ry, n = 40, fn = null) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = fn ? fn(a, i) : 1; return [cx + Math.sin(a) * rx * k, cy - Math.cos(a) * ry * k]; });

// smooth lumps on an outline of n points: [[at (0..1 round the outline), height, width (0..1)]]
const lumps = (list) => (i, n) => list.reduce((acc, [c, h, wd]) => { let d = Math.abs(i / n - c); d = Math.min(d, 1 - d); return acc + h * Math.exp(-(d * d) / (2 * wd * wd)); }, 0);
const lumpList = (seed, k, h0, h1, w0 = 0.025, from = 0, to = 1) => { const R = rnd(seed); return Array.from({ length: k }, (_, i) => [lerp(from, to, (i + 0.2 + R() * 0.6) / k), lerp(h0, h1, R()), w0 * (0.8 + R() * 0.5)]); };

// ---------------------------------------------------------------- materials
// c: light, middle, dark (a soft fill across the piece, lit from the top left, as the heroes' weapons). kind sets the
// surface marks: wood grain, bark, stone facets, bone pores, a metal shine.
export const MATERIALS = {
  crude: { name: 'Rough wood', kind: 'bark', c: ['#BBA184', '#8D7258', '#5C4836'] },
  wood: { name: 'Wood', kind: 'wood', c: ['#F0D3A6', '#D6A86E', '#A9773F'] },
  oak: { name: 'Dark oak', kind: 'wood', c: ['#C79464', '#94603A', '#5C3820'] },
  bone: { name: 'Bone', kind: 'bone', c: ['#FBF5E4', '#E2D3AE', '#AE9A72'] },
  stone: { name: 'Stone', kind: 'stone', c: ['#D2CEC5', '#A29D93', '#6C675F'] },
  bronze: { name: 'Bronze', kind: 'metal', c: ['#F6CC94', '#C98246', '#84481F'] },
  iron: { name: 'Iron', kind: 'metal', c: ['#BCC1CA', '#848B9C', '#4E5565'] },
  steel: { name: 'Steel', kind: 'metal', c: ['#F0F3F7', '#BAC2CE', '#7D879A'] },
  black: { name: 'Black iron', kind: 'metal', c: ['#77748A', '#4A4857', '#2C2A35'] },
  gold: { name: 'Gold', kind: 'metal', c: ['#FFEDB0', '#F2B53A', '#B37616'] },
};
const WOODS = new Set(['crude', 'wood', 'oak']);
const isMetal = (m) => MATERIALS[m] && MATERIALS[m].kind === 'metal';
const LEATHER = '#7A4A2A', ROPE = '#B4975F';

// ---------------------------------------------------------------- the weapon builder
// One per drawing: it knows the angle the weapon is drawn at, so the light (top left of the screen) and the contact
// shadows (straight down the screen) fall the right way whatever way the weapon points.
class W {
  constructor(pre, ang) {
    this.p = pre; this.a = ang; const r = ang * D2R, c = Math.cos(r), s = Math.sin(r);
    const l = [-Math.SQRT1_2, -Math.SQRT1_2];
    this.L = [l[0] * c + l[1] * s, -l[0] * s + l[1] * c];      // toward the light, in the weapon's frame
    this.D = [3.4 * s, 3.4 * c];                                 // one screen-down step (shadows), in the weapon's frame
    this.U = [-s, -c];                                           // screen up, in the weapon's frame (embers rise)
    this.defs = []; this.out = []; this.shapes = []; this.sil = []; this.head = []; this.n = 0; this.cache = new Map(); this.T = ''; this.fx = []; this.cuts = []; this.over = [];
  }
  id(k) { return `${this.p}${k}${++this.n}`; }
  // a fill across the piece: light on the side toward the light
  lin(m) {
    const key = 'l' + m; if (this.cache.has(key)) return this.cache.get(key);
    const c = typeof m === 'string' && MATERIALS[m] ? MATERIALS[m].c : m, i = this.id('g');
    const lx = this.L[0] < 0, ly = this.L[1] < 0;
    this.defs.push(`<linearGradient id="${i}" x1="${lx ? 0 : 1}" y1="${ly ? 0 : 0.25}" x2="${lx ? 1 : 0}" y2="${ly ? 0.25 : 0}"><stop offset="0" stop-color="${c[0]}"/><stop offset="0.55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>`);
    this.cache.set(key, i); return i;
  }
  rad(m) { // a dome: the lit spot toward the light
    const key = 'r' + m; if (this.cache.has(key)) return this.cache.get(key);
    const c = MATERIALS[m] ? MATERIALS[m].c : m, i = this.id('g');
    this.defs.push(`<radialGradient id="${i}" cx="${f(0.5 + 0.2 * this.L[0])}" cy="${f(0.5 + 0.2 * this.L[1])}" r="0.75"><stop offset="0" stop-color="${mixc(c[0], '#FFFFFF', 0.25)}"/><stop offset="0.45" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`);
    this.cache.set(key, i); return i;
  }
  // o: m (material, or a [light, mid, dark] list) | fill; dome (round fill); shadow (cast on what came before);
  // decor (drawn clipped inside); head (part of the head: conditions and decorations land on it); T
  shape(d, o = {}) {
    const { m = 'iron', fill = null, dome = false, shadow = true, decor = '', head = false, rule = null, op = 0.3 } = o;
    const T = o.T !== undefined ? o.T : this.T, sid = this.id('s'), tr = T ? ` transform="${T}"` : '';
    this.defs.push(`<path id="${sid}" d="${d}"${rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : ''}/>`);
    let s = '';
    if (shadow && this.shapes.length) {
      const cid = this.id('u');
      this.defs.push(`<clipPath id="${cid}">${this.shapes.map(([id, t]) => `<use href="#${id}"${t ? ` transform="${t}"` : ''}/>`).join('')}</clipPath>`);
      s += `<g clip-path="url(#${cid})"><use href="#${sid}" transform="translate(${f(this.D[0])} ${f(this.D[1])}) ${T}" fill="${INK}" opacity="${op}"/></g>`;
    }
    s += `<use href="#${sid}"${tr} fill="${fill || `url(#${dome ? this.rad(m) : this.lin(m)})`}"/>`;
    if (decor) { const cid = this.id('c'); this.defs.push(`<clipPath id="${cid}"><use href="#${sid}"${tr}/></clipPath>`); s += `<g clip-path="url(#${cid})">${T ? `<g transform="${T}">${decor}</g>` : decor}</g>`; }
    this.shapes.push([sid, T]); this.sil.push([sid, T]); if (head) this.head.push([sid, T]);
    this.out.push(s); return sid;
  }
  raw(s) { this.out.push(this.T ? `<g transform="${this.T}">${s}</g>` : s); }
  // a clip of the head shapes, for things drawn on the head's surface (bands, engraving, cracks)
  onHead(s) {
    if (!this.head.length || !s) return;
    const cid = this.id('h'); this.defs.push(`<clipPath id="${cid}">${this.head.map(([id, t]) => `<use href="#${id}"${t ? ` transform="${t}"` : ''}/>`).join('')}</clipPath>`);
    this.out.push(`<g clip-path="url(#${cid})">${this.T ? `<g transform="${this.T}">${s}</g>` : s}</g>`);
  }
  // a split cone seen from above: the half toward the light pale, the other dark (Berserker's spikes)
  spike(cx, cy, ang, len, base, m = 'iron', o = {}) {
    const a = ang * D2R, dx = Math.sin(a), dy = -Math.cos(a), px = -dy, py = dx; // ang: 0 = -y, 90 = +x
    const tip = [cx + dx * len, cy + dy * len], b1 = [cx + px * base / 2, cy + py * base / 2], b2 = [cx - px * base / 2, cy - py * base / 2], c = MATERIALS[m] ? MATERIALS[m].c : m;
    this.shape(cpoly([b1, tip, b2]), { m, fill: c[1], shadow: o.shadow !== false, head: o.head });
    const lit = px * this.L[0] + py * this.L[1] > 0;
    this.raw(`<path d="${poly([lit ? b1 : b2, tip, [cx, cy]])}" fill="${mixc(c[0], '#FFFFFF', 0.2)}"/><path d="${poly([lit ? b2 : b1, tip, [cx, cy]])}" fill="${c[2]}"/>`);
  }
  stud(cx, cy, r, m = 'iron') { this.shape(circ(cx, cy, r), { m, dome: true, op: 0.35 }); }
  wrap() { // everything in the weapon's frame, the condition's cut out of it
    let body = this.out.join('');
    if (this.cuts.length) {
      const mid = this.id('k');
      this.defs.push(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="-300" y="-300" width="600" height="600"><rect x="-300" y="-300" width="600" height="600" fill="#fff"/>${this.cuts.map(([d, t]) => `<path d="${d}"${t ? ` transform="${t}"` : ''} fill="#000"/>`).join('')}</mask>`);
      body = `<g mask="url(#${mid})">${body}</g>`;
    }
    return body + this.over.join('');
  }
}

// ---------------------------------------------------------------- surface marks, by material kind (clipped decor)
// box: { y0, y1, hw, x (centre x), y (centre y), ax: 'y' along the piece | 'x' across it }
function marks(w, m, b, seed = 1) {
  const M = MATERIALS[m] || MATERIALS.wood, c = M.c, ls = w.L[0] < 0 ? -1 : 1, R = rnd(seed);
  const along = (fn) => (b.ax === 'x' ? fn(true) : fn(false));
  const line = (pts, col, wd, op) => `<path d="M ${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ')}" fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
  const L = (u, v) => (b.ax === 'x' ? [b.x + v, b.y + u] : [b.x + u, v]); // u across, v along
  const v0 = b.ax === 'x' ? b.x - b.hl : b.y0, v1 = b.ax === 'x' ? b.x + b.hl : b.y1, hw = b.hw;
  const pick = (k) => (b.ax === 'x' ? [b.x + k * 0, 0] : 0);
  if (M.kind === 'wood') { // one pale streak on the lit side and a faint darker one (Bearskin's club)
    return [[-0.4, '#FFF3D6', Math.max(1.6, hw * 0.2), 0.5], [0.35, c[2], Math.max(1.1, hw * 0.1), 0.28]].map(([u, col, wd, op], i) => {
      const pts = []; for (let k = 0; k <= 6; k++) { const v = lerp(v0 + 4 + i * 6, v1 - 5 - i * 3, k / 6); pts.push(b.ax === 'x' ? [v, b.y + ls * u * hw + Math.sin(k * 1.3 + i) * hw * 0.06] : [b.x + ls * u * hw + Math.sin(k * 1.3 + i) * hw * 0.06, v]); }
      return line(pts, col, wd, op);
    }).join('');
  }
  if (M.kind === 'bark') {
    let s = ''; for (let k = 0; k < 9; k++) { const u = (R() - 0.5) * 1.5 * hw, v = lerp(v0 + 3, v1 - 3, R()), l = 3 + R() * 4; s += line(b.ax === 'x' ? [[v - l / 2, b.y + u], [v + l / 2, b.y + u + 0.6]] : [[b.x + u, v - l / 2], [b.x + u + 0.6, v + l / 2]], c[2], 1.6, 0.55); }
    return s + line(b.ax === 'x' ? [[v0 + 3, b.y + ls * 0.4 * hw], [v1 - 3, b.y + ls * 0.4 * hw]] : [[b.x + ls * 0.4 * hw, v0 + 3], [b.x + ls * 0.4 * hw, v1 - 3]], '#E8D4B8', 1.6, 0.35);
  }
  if (M.kind === 'stone') {
    let s = ''; for (let k = 0; k < 3; k++) { const v = lerp(v0, v1, 0.25 + k * 0.25) + (R() - 0.5) * 5, u = (R() - 0.5) * hw; s += line(b.ax === 'x' ? [[v - 6, b.y - hw], [v + 2, b.y + u], [v - 3, b.y + hw]] : [[b.x - hw, v - 6], [b.x + u, v + 2], [b.x + hw, v - 3]], c[2], 1.5, 0.4); }
    for (let k = 0; k < 5; k++) { const v = lerp(v0 + 3, v1 - 3, R()), u = (R() - 0.5) * 1.4 * hw, p = b.ax === 'x' ? [v, b.y + u] : [b.x + u, v]; s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(0.9 + R() * 0.8)}" fill="${c[2]}" opacity="0.5"/>`; }
    return s;
  }
  if (M.kind === 'bone') {
    let s = line(b.ax === 'x' ? [[v0 + 4, b.y + ls * 0.4 * hw], [v1 - 4, b.y + ls * 0.4 * hw]] : [[b.x + ls * 0.4 * hw, v0 + 4], [b.x + ls * 0.4 * hw, v1 - 4]], '#FFFFFF', 2, 0.55);
    for (let k = 0; k < 4; k++) { const v = lerp(v0 + 4, v1 - 4, R()), u = (R() - 0.5) * hw, p = b.ax === 'x' ? [v, b.y + u] : [b.x + u, v]; s += `<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="1" ry="1.5" fill="${c[2]}" opacity="0.6"/>`; }
    return s;
  }
  // metal: a long shine on the lit side, a darker line on the far side
  const sh = (u, wd, col, op) => line(b.ax === 'x' ? [[v0 + 3, b.y + ls * u * hw], [v1 - 3, b.y + ls * u * hw]] : [[b.x + ls * u * hw, v0 + 3], [b.x + ls * u * hw, v1 - 3]], col, wd, op);
  return sh(0.42, Math.max(1.6, hw * 0.22), '#FFFFFF', 0.55) + sh(-0.55, Math.max(1.2, hw * 0.14), c[2], 0.35);
}

// ---------------------------------------------------------------- shared pieces
const bendPt = (c) => (p) => (c.bend && p[1] > c.bj ? rot(p, c.bend, [0, c.bj]) : p);
// the haft: a straight wooden rod from y0 to y1 (round ends), wood marks; on a bent weapon it kinks at c.bj
function haft(w, c, y0, y1, r, m = null, o = {}) {
  m = m || c.haft; if (c.held) y0 = Math.max(y0, c.two ? -46 : -21); const sp = []; for (let k = 0; k <= 8; k++) sp.push([0, lerp(y0, y1, k / 8)]);
  const R = rnd(o.seed || 7), jit = o.jit || 0;
  const pts = tubePts(sp.map(bendPt(c)), (t) => r * (o.taper ? lerp(1, o.taper, t) : 1) + (jit ? (R() - 0.5) * jit : 0), o.cap ?? 0.7);
  return w.shape(jit ? blob(pts, 0.9) : blob(pts, 1), { m, decor: marks(w, m, { y0, y1, hw: r, x: 0, ax: 'y' }, 3), shadow: o.shadow !== false });
}
const knob = (w, y, r, m) => { if (!isMetal(m) && !WOODS.has(m)) return null; const lim = w.two ? -46 : -21; if (w.held && y < lim) { y = lim - 1; r *= 0.85; } return w.shape(circ(0, y, r), { m, dome: true }); };
function collar(w, y, hw, h, m) { w.shape(rr(0, y, hw * 2, h, Math.min(3, h / 2)), { m, decor: marks(w, m, { y0: y - h / 2, y1: y + h / 2, hw, x: 0, ax: 'y' }) }); }
function langets(w, y0, y1, r, m) { // the metal strips that run down a war haft from the head
  for (const s of [-1, 1]) w.shape(rr(s * (r - 0.6), (y0 + y1) / 2, 2.6, y1 - y0, 1.3), { m, shadow: false });
  for (let k = 0; k < 2; k++) { const y = lerp(y0, y1, 0.3 + k * 0.4); for (const s of [-1, 1]) w.raw(`<circle cx="${f(s * (r - 0.6))}" cy="${f(y)}" r="1.1" fill="${MATERIALS[m].c[0]}"/>`); }
}
function lash(w, y, hw, n = 3) { // rope wound round a joint
  for (let k = 0; k < n; k++) w.shape(rr(0, y + (k - (n - 1) / 2) * 3.6, hw * 2 + 2, 3.4, 1.7), { m: [mixc(ROPE, '#FFFFFF', 0.3), ROPE, '#7E6438'], shadow: k === 0, op: 0.25 });
}
function chain(w, p0, p1, m = 'iron') { // links from p0 to p1, every other one end-on
  const d = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), n = Math.max(2, Math.round(d / 7)), a = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]) / D2R;
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n, x = lerp(p0[0], p1[0], t), y = lerp(p0[1], p1[1], t);
    const T = `translate(${f(x)} ${f(y)}) rotate(${f(-a)})`;
    w.shape(k % 2 ? rr(0, 0, 3.2, 8.6, 1.6) : rr(0, 0, 6.4, 8.2, 3.2) + ' ' + rr(0, 0, 2, 3.6, 1).replace(/^M/, 'M'), { m, T, rule: k % 2 ? null : 'evenodd', op: 0.28 });
  }
}
const FIST_R = 'M -4.5 -13.5 L 5.3 -13.5 Q 7.9 -13.5 7.9 -10.5 A 3.52 3.52 0 0 1 7.9 -5.25 A 3.52 3.52 0 0 1 7.9 0 A 3.52 3.52 0 0 1 7.9 5.25 A 3.52 3.52 0 0 1 7.9 10.5 Q 7.9 13.5 5.3 13.5 L -4.5 13.5 Q -10.5 13.5 -10.5 7.5 L -10.5 -7.5 Q -10.5 -13.5 -4.5 -13.5 Z'; // the heroes' fist round a grip (Tower, Bearskin)

// a rod with a profile r(t) from y0 to y1, round ends; jit roughens it (crude wood); bends with the weapon
function rodD(c, y0, y1, rf, o = {}) {
  const lim = c.two ? -46 : -21;
  if (c.held && y0 < lim) { const a = y0; y0 = lim; const g = rf; rf = (t) => g(lerp((y0 - a) / (y1 - a), 1, t)); }
  const n = o.n || 14, R = rnd(o.seed || 11), sp = [];
  for (let k = 0; k < n; k++) { const t = k / (n - 1); sp.push([o.curve ? o.curve(t) : 0, lerp(y0, y1, t)]); }
  const js = sp.map(() => (o.jit ? (R() - 0.5) * o.jit : 0));
  let pts = tubePts(sp, (t, i) => Math.max(0.8, rf(t) + js[i]), o.cap ?? 0.8);
  // knots: [y, side (-1 | 1), height]: a smooth swelling on one side, part of the same shape
  if (o.knots) pts = bumpy(pts, (i, m, p) => o.knots.reduce((a, [ky, sd, h]) => a + (Math.sign(p[0] - (o.curve ? o.curve((p[1] - y0) / (y1 - y0)) : 0)) === sd ? h * Math.exp(-((p[1] - ky) ** 2) / 18) : 0), 0));
  pts = pts.map(bendPt(c));
  return o.facet ? cpoly(pts) : blob(pts, 0.95);
}
const stubD = (c, pts, r0, r1, cap = 0.4) => blob(tubePts(pts.map(bendPt(c)), (t) => lerp(r0, r1, t), cap)); // a side shoot or cut stub, joined into the piece

// ---------------------------------------------------------------- the families
// draw(w, c) puts the pieces in the weapon's frame and sets c.box (where the head is: decorations, conditions and
// touches go there). y = 0 is the (front) fist. A family's grades are its ladder; each step must change the shape.
const box = (c, y0, y1, hw, o = {}) => { c.box = { y0, y1, hw, x: 0, y: (y0 + y1) / 2, ax: 'y', hl: hw, ...o }; };
const fit = (c) => (WOODS.has(c.m) ? null : c.m); // a wooden family's fitting material, if any
const wd = (c) => (WOODS.has(c.m) ? c.m : 'wood'); // a wooden family's own wood
function tipFit(w, c, y, r, len = 10) { // the material on a wooden piece: a metal sheath, a lashed stone, bone teeth
  const m = fit(c); if (!m) return;
  const T = c.bend && y > c.bj ? `rotate(${c.bend} 0 ${c.bj})` : '', keep = w.T; w.T = T;
  if (m === 'stone') {
    lash(w, y - len * 0.5, r, 2);
    w.shape(cpoly(ring(0, y + 2, r * 1.55, len * 0.95, 9, (a, i) => [1, 0.84, 1.08, 0.9, 1.02, 0.86, 1.1, 0.92, 0.97][i])), { m, dome: true, head: true, decor: marks(w, m, { y0: y - len, y1: y + len, hw: r * 1.5, x: 0, ax: 'y' }) });
  } else if (m === 'bone') {
    const bc = ['#FFFDF6', '#EFE5CC', '#B9A57E'];
    for (const [k, sd] of [[0.15, 1], [0.45, -1], [0.75, 1], [0.95, -1]]) w.spike(sd * r * 0.85, y - len * 1.6 + k * len * 1.6, sd * 90 + (sd > 0 ? 18 : -18), Math.max(7, r * 0.8), Math.max(4, r * 0.45), bc);
    w.spike(0, y + r * 0.3, 180, Math.max(7, r * 0.7), Math.max(4, r * 0.5), bc);
    lash(w, y - len * 1.9, r * 0.9, 2);
  } else { // a metal sheath over the end of the wood, its rim and three rivets
    const mc = MATERIALS[m].c, y0 = y - len;
    w.onHead(`<rect x="${f(-r - 1)}" y="${f(y0)}" width="${f(2 * r + 2)}" height="${f(len * 3 + 40)}" fill="url(#${w.lin(m)})"/><rect x="${f(-r - 1)}" y="${f(y0)}" width="${f(2 * r + 2)}" height="2" fill="${mc[0]}"/><rect x="${f(-r - 1)}" y="${f(y0 + 2)}" width="${f(2 * r + 2)}" height="2.4" fill="${INK}" opacity="0.25"/><rect x="${f(-r * 0.15 + w.L[0] * r * 0.45)}" y="${f(y0 + 4)}" width="${f(Math.max(1.4, r * 0.25))}" height="${f(len * 3)}" fill="#FFFFFF" opacity="0.45"/>` +
      (r > 5 ? [-0.5, 0, 0.5].map((u) => `<circle cx="${f(u * r)}" cy="${f(y0 + 5.5)}" r="${f(Math.min(2, r * 0.16))}" fill="${mc[0]}"/><circle cx="${f(u * r + 0.5)}" cy="${f(y0 + 6)}" r="${f(Math.min(2, r * 0.16) * 0.55)}" fill="${mc[2]}"/>`).join('') : ''));
  }
  w.T = keep;
}
// a ball head in its material: stone is a chipped knapped lump, bone a knuckle of lobes, the rest round
function ballD(cx, cy, r, m) {
  if (m === 'stone') return cpoly(ring(cx, cy, r * 1.04, r, 10, (a, i) => [1, 0.88, 1.06, 0.9, 1.04, 0.86, 1.08, 0.92, 1.02, 0.9][i]));
  if (m === 'bone') return circ(cx - r * 0.38, cy - r * 0.1, r * 0.72) + ' ' + circ(cx + r * 0.36, cy - r * 0.05, r * 0.7) + ' ' + circ(cx, cy + r * 0.36, r * 0.66);
  return circ(cx, cy, r);
}
// a block head in its material: stone is a rough chipped slab, the rest a rounded block
function blockD(cx, cy, bw, bh, r, m) {
  if (m !== 'stone') return rr(cx, cy, bw, bh, r);
  const x0 = cx - bw / 2, x1 = cx + bw / 2, y0 = cy - bh / 2, y1 = cy + bh / 2;
  return cpoly([[x0 + 3, y0 + 1], [cx - 6, y0 - 1], [cx + 8, y0 + 1.5], [x1 - 2, y0], [x1 + 1, cy - 4], [x1 - 1, y1 - 3], [cx + 7, y1 + 1], [cx - 9, y1 - 1.5], [x0 + 1, y1], [x0 - 1.5, cy + 2], [x0, y0 + 5]]);
}
const metalOr = (c, m) => (isMetal(c.m) ? c.m : m);

export const FAMILIES = {
  // ---- the peasant's stick, the designer's first base weapon
  stick: { name: 'Stick', base: 'wood', wood: true, grades: [
    { name: 'Twig', base: 'crude', note: 'thin, crooked, a side shoot with a leaf', draw(w, c) {
      const curve = (t) => Math.sin(t * 5.2) * 2.2;
      c.bj ??= 40; const b = bendPt(c);
      w.shape(rodD(c, -30, 80, (t) => lerp(3, 2.1, t), { curve, jit: 0.5 }) + ' ' + stubD(c, [[0.5, 44], [8, 54], [14, 60]], 1.8, 1, 0.8) + ' ' + stubD(c, [[-0.5, 20], [-6, 26]], 1.6, 1.1, 0.6), { m: wd(c), decor: marks(w, wd(c), { y0: -30, y1: 80, hw: 3, x: 0, ax: 'y' }), head: true });
      const lp = b([17.5, 64]); w.shape(ell(0, 0, 5.4, 3.2), { m: ['#B9DE7E', '#7FB04E', '#4E7A2E'], T: `translate(${f(lp[0])} ${f(lp[1])}) rotate(-50)` });
      tipFit(w, c, 80, 2.3, 12); box(c, 40, 82, 5);
    } },
    { name: 'Stick', note: 'straight and stripped, two knots and a trimmed stub', draw(w, c) {
      c.bj ??= 42; w.shape(rodD(c, -30, 86, (t) => lerp(3.9, 3.4, t), { jit: 0.4, n: 30, knots: [[38, 1, 2.2], [68, -1, 2]] }) + ' ' + stubD(c, [[1, 55], [9, 51.5]], 2.2, 1.9, 0.5), { m: wd(c), decor: marks(w, wd(c), { y0: -30, y1: 86, hw: 3.8, x: 0, ax: 'y' }), head: true });
      tipFit(w, c, 86, 3.4, 15); box(c, 44, 88, 4);
    } },
    { name: 'Knotted stick', note: 'thicker, lumpy with knots all along', draw(w, c) {
      c.bj ??= 44; const bumps = [0.12, 0.3, 0.47, 0.63, 0.8, 0.95];
      w.shape(rodD(c, -32, 90, (t) => 4.3 + bumps.reduce((s, u) => s + 0.8 * Math.exp(-((t - u) ** 2) / 0.0012), 0), { n: 44, knots: bumps.map((u, i) => [lerp(-32, 90, u), i % 2 ? 1 : -1, 2.4]) }), { m: wd(c), decor: marks(w, wd(c), { y0: -32, y1: 90, hw: 4.5, x: 0, ax: 'y' }, 5), head: true });
      tipFit(w, c, 90, 4.3, 15); box(c, 44, 92, 5.5);
    } },
    { name: 'Knobstick', note: 'a stick ending in a round burl', draw(w, c) {
      c.bj ??= 50; const wm = WOODS.has(c.m) ? c.m : 'wood', k = bendPt(c)([0, 86]);
      w.shape(rodD(c, -30, 80, () => 4, { n: 16 }) + ' ' + blob(bumpy(ring(k[0], k[1], 10.5, 10.5, 36), lumps(lumpList(5, 4, 0.8, 1.8, 0.05)))), { m: wm, head: true, decor: marks(w, wm, { y0: -30, y1: 96, hw: 5, x: 0, ax: 'y' }) + `<circle cx="${f(k[0] + w.L[0] * 4)}" cy="${f(k[1] + w.L[1] * 4)}" r="5" fill="#FFFFFF" opacity="0.22"/>` });
      if (!WOODS.has(c.m)) { w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : ''; w.shape(rr(0, 75, 11, 6, 2.5), { m: c.m }); w.T = ''; }
      box(c, 75, 96, 10.5);
    } },
    { name: 'Shillelagh', note: 'a heavy root knob studded with knots', draw(w, c) {
      c.bj ??= 46; w.shape(rodD(c, -32, 74, (t) => 4.7 + 1.6 * Math.exp(-((t - 0.45) ** 2) / 0.002), { n: 24 }), { m: WOODS.has(c.m) ? c.m : 'oak', decor: marks(w, 'oak', { y0: -32, y1: 74, hw: 4.7, x: 0, ax: 'y' }) });
      const b = bendPt(c), k = b([0, 84]);
      w.shape(blob(bumpy(ring(k[0], k[1], 12.5, 14, 60), lumps(lumpList(17, 7, 2.2, 4.4, 0.035)))), { m: WOODS.has(c.m) ? c.m : 'oak', dome: true, head: true });
      if (!WOODS.has(c.m)) { const r1 = b([0, 70]); w.shape(rr(r1[0], r1[1], 12, 6, 2.5), { m: c.m }); }
      w.onHead([[-5, 78], [5, 86], [-2, 92]].map(([x, y]) => { const p = b([x, y]); return `<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="2.2" ry="1.6" fill="${INK}" opacity="0.35"/>`; }).join(''));
      box(c, 68, 100, 14);
    } },
  ] },

  // ---- the cudgel: short and thick, the stick's heavy cousin
  cudgel: { name: 'Cudgel', base: 'crude', wood: true, grades: [
    { name: 'Log stub', note: 'a short sawn log, flat end', draw(w, c) {
      c.bj ??= 20; w.shape(rodD(c, -24, 56, () => 7.6, { jit: 0.9, cap: 0.25 }), { m: wd(c), decor: marks(w, wd(c), { y0: -24, y1: 56, hw: 7.6, x: 0, ax: 'y' }), head: true });
      const e = bendPt(c)([0, 56]); w.raw(`<path d="M ${f(e[0] - 6)} ${f(e[1] - 0.5)} Q ${f(e[0])} ${f(e[1] + 2.4)} ${f(e[0] + 6)} ${f(e[1] - 0.5)}" fill="none" stroke="${MATERIALS[wd(c)].c[2]}" stroke-width="1.4" opacity="0.6"/>`);
      tipFit(w, c, 56, 7.6, 9); box(c, 22, 58, 7.6);
    } },
    { name: 'Cudgel', note: 'tapers out to a rounded heavy end', draw(w, c) {
      c.bj ??= 22; w.shape(rodD(c, -24, 58, (t) => lerp(4.8, 10, t ** 1.3)), { m: wd(c), decor: marks(w, wd(c), { y0: -24, y1: 60, hw: 9, x: 0, ax: 'y' }), head: true });
      tipFit(w, c, 60, 9.5, 12); box(c, 24, 66, 10);
    } },
    { name: 'Bulb cudgel', note: 'a carved neck ring, the end swells to a bulb', draw(w, c) {
      c.bj ??= 18; w.shape(rodD(c, -24, 62, (t) => (t < 0.45 ? 4.6 : 4.6 + 8.2 * Math.sin(Math.min(1, (t - 0.45) / 0.45) * Math.PI / 2) - (t > 0.9 ? (t - 0.9) * 30 : 0)), { n: 26 }), { m: wd(c), decor: marks(w, wd(c), { y0: -24, y1: 62, hw: 10, x: 0, ax: 'y' }), head: true });
      w.shape(rr(0, 18, 13, 5.5, 2.5), { m: wd(c) });
      tipFit(w, c, 64, 11, 12); box(c, 26, 70, 12.5);
    } },
    { name: 'Leaded cudgel', note: 'a metal cap on the end, riveted', draw(w, c) {
      c.bj ??= 22; const cm = fit(c) || 'iron';
      w.shape(rodD(c, -24, 54, (t) => lerp(4.8, 9.6, t ** 1.2)), { m: WOODS.has(c.m) ? c.m : 'wood', decor: marks(w, 'wood', { y0: -24, y1: 54, hw: 9, x: 0, ax: 'y' }) });
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      w.shape(blob(ring(0, 58, 12.5, 13.5, 24).filter(([, y]) => y >= 48).concat([[-12.5, 46], [12.5, 46]])), { m: cm, head: true, decor: marks(w, cm, { y0: 46, y1: 72, hw: 12.5, x: 0, ax: 'y' }) });
      w.shape(rr(0, 46, 27, 5, 2), { m: cm });
      for (const x of [-7, 0, 7]) w.stud(x, 46, 1.9, cm);
      w.T = ''; box(c, 44, 72, 12.5);
    } },
  ] },

  // ---- the club, the designer's second base weapon (Bearskin's club is grade 2)
  club: { name: 'Club', base: 'wood', wood: true, grades: [
    { name: 'Tree branch', base: 'crude', note: 'rough branch, cut stubs, a forked end', draw(w, c) {
      c.bj ??= 30; const curve = (t) => Math.sin(t * 3.4) * 3;
      w.shape(rodD(c, -28, 86, (t) => lerp(4.6, 8.6, t), { curve, jit: 1.2, n: 18 }) + ' ' + stubD(c, [[3, 50], [13, 46]], 3.8, 3.2, 0.3) + ' ' + stubD(c, [[-3, 70], [-13, 74]], 3.6, 3, 0.3) + ' ' + stubD(c, [[2, 82], [-4, 94], [-6, 100]], 4.6, 3, 0.8) + ' ' + stubD(c, [[3, 82], [9, 93], [11, 98]], 4.2, 2.8, 0.8), { m: wd(c), decor: marks(w, wd(c), { y0: -28, y1: 96, hw: 7, x: 0, ax: 'y' }, 9), head: true });
      tipFit(w, c, 88, 7, 10); box(c, 40, 98, 9);
    } },
    { name: 'Hewn club', note: 'chopped to shape, flat facets, a chopped end', draw(w, c) {
      c.bj ??= 14; const pr = [[0, 4.6], [0.25, 6], [0.5, 9], [0.75, 12], [0.95, 13], [1, 12]];
      const rf = (t) => { for (let i = 1; i < pr.length; i++) if (t <= pr[i][0]) return lerp(pr[i - 1][1], pr[i][1], (t - pr[i - 1][0]) / (pr[i][0] - pr[i - 1][0])); return 12; };
      w.shape(rodD(c, -26, 76, rf, { n: 9, facet: true, jit: 1.6, seed: 4, cap: 0.35 }), { m: wd(c), head: true, decor: marks(w, wd(c), { y0: -26, y1: 76, hw: 11, x: 0, ax: 'y' }) +
        [[28, -1], [48, 1], [64, -1]].map(([y, s]) => { const p = bendPt(c); const q = [p([s * 3, y]), p([s * 13, y + 7]), p([s * 13, y + 14]), p([s * 4, y + 9])]; return `<path d="${poly(q)}" fill="#FFFFFF" opacity="0.16"/>`; }).join('') });
      tipFit(w, c, 76, 12, 12); box(c, 20, 80, 12.5);
    } },
    { name: 'Club', note: "smooth, tapered, round-ended (Bearskin's club)", draw(w, c) {
      c.bj ??= 10; haft(w, c, -26, 14, 5, 'oak');
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      w.shape('M -6 8 C -7.5 22 -12 36 -15.5 50 C -18 62 -13 75 0 75 C 13 75 18 62 15.5 50 C 12 36 7.5 22 6 8 Z', { m: WOODS.has(c.m) ? c.m : 'wood', head: true, decor: marks(w, WOODS.has(c.m) ? c.m : 'wood', { y0: 8, y1: 75, hw: 13, x: 0, ax: 'y' }) });
      w.T = ''; tipFit(w, c, 70, 13.5, 14); box(c, 12, 76, 15.5);
    } },
    { name: 'War club', note: 'big bulb, a carved collar and a knob at the grip', draw(w, c) {
      c.bj ??= 8; const rf = (t) => { const y = lerp(-30, 84, t); return y < 26 ? 5.2 : y < 66 ? 5.2 + 13.8 * Math.sin((y - 26) / 40 * Math.PI / 2) : 19 * Math.cos((y - 66) / 22 * Math.PI / 2 * 0.86); };
      w.shape(rodD(c, -30, 84, rf, { n: 40, cap: 0.3 }), { m: WOODS.has(c.m) ? c.m : 'wood', head: true, decor: marks(w, WOODS.has(c.m) ? c.m : 'wood', { y0: 20, y1: 84, hw: 16, x: 0, ax: 'y' }) });
      const b = bendPt(c), r1 = b([0, 26]); w.shape(rr(0, 0, 15, 6, 2.6), { m: WOODS.has(c.m) ? c.m : 'oak', T: `translate(${f(r1[0])} ${f(r1[1])}) rotate(${f(c.bend && 26 > c.bj ? c.bend : 0)})` });
      knob(w, -31, 6.8, WOODS.has(c.m) ? c.m : 'oak');
      tipFit(w, c, 80, 16, 14); box(c, 26, 86, 19);
    } },
    { name: 'Great knotted club', note: 'a huge head bristling with knurls', draw(w, c) {
      c.bj ??= 8; const rf = (t) => { const y = lerp(-30, 88, t); return y < 22 ? 5.4 : y < 68 ? 5.4 + 15 * Math.sin((y - 22) / 46 * Math.PI / 2) : 20.4 * Math.cos((y - 68) / 22 * Math.PI / 2 * 0.86); };
      const base = tubePts(Array.from({ length: 48 }, (_, k) => [0, lerp(-30, 88, k / 47)]).map(bendPt(c)), (t) => rf(t), 0.3);
      const kn = [[46, 1], [58, -1], [64, 1], [74, -1], [80, 1], [88, 0], [40, -1]], pts = bumpy(base, (i, n, p) => { const q = c.bend ? rot(p, -c.bend, [0, c.bj]) : p; return kn.reduce((a, [ky, sd]) => a + ((sd === 0 ? q[1] > 84 && Math.abs(q[0]) < 8 : Math.sign(q[0]) === sd) ? 5.2 * Math.exp(-((q[1] - ky) ** 2) / 14) : 0), 0); });
      w.shape(blob(pts, 0.85), { m: WOODS.has(c.m) ? c.m : 'wood', head: true, decor: marks(w, WOODS.has(c.m) ? c.m : 'wood', { y0: 20, y1: 88, hw: 17, x: 0, ax: 'y' }) });
      knob(w, -31, 6.8, 'oak');
      tipFit(w, c, 84, 17, 14); box(c, 26, 92, 22);
    } },
  ] },

  // ---- clubs with spikes driven through them
  spiked: { name: 'Spiked club', base: 'wood', wood: true, grades: [
    { name: 'Nail club', note: 'a club with a few bent nails hammered through', draw(w, c) {
      FAMILIES.club.grades[2].draw(w, c); const b = bendPt(c);
      for (const [y, s, a] of [[30, 1, 72], [44, -1, -110], [52, 1, 120], [62, -1, -70], [70, 1, 85], [76, 0, 170]]) { const r = y < 50 ? 8 + (y - 30) * 0.3 : 14.5, p = b([s * r, y]); w.spike(p[0], p[1], a + (c.bend && y > c.bj ? c.bend : 0), 7, 2.4, 'iron'); }
    } },
    { name: 'Spiked club', note: 'rows of iron spikes down both sides and the tip', draw(w, c) {
      FAMILIES.club.grades[2].draw(w, c); const b = bendPt(c), bb = c.bend || 0;
      for (const [y, s] of [[28, 1], [28, -1], [42, 1], [42, -1], [56, 1], [56, -1], [68, 1], [68, -1]]) { const r = y < 50 ? 7.5 + (y - 28) * 0.32 : 14.8, p = b([s * (r - 1), y]); w.spike(p[0], p[1], s * 90 + 180 - s * (y > 60 ? 30 : 0) - 180 + bb, 10, 6, 'iron'); }
      const t = b([0, 74]); w.spike(t[0], t[1], 180 + bb, 10, 7, 'iron');
    } },
    { name: 'War spiked club', note: 'war club with long spikes and an iron band', draw(w, c) {
      FAMILIES.club.grades[3].draw(w, c); const b = bendPt(c), bb = c.bend || 0;
      for (const [y, s, k] of [[40, 1, 0], [40, -1, 0], [54, 1, 0], [54, -1, 0], [68, 1, 8], [68, -1, 8], [78, 1, 34], [78, -1, 34]]) { const r = y < 66 ? 5.2 + 13.8 * Math.sin((y - 26) / 40 * Math.PI / 2) : 17, p = b([s * (r - 1.5), y]); w.spike(p[0], p[1], s * (90 + k) + bb, 13, 7, 'iron'); }
      const t = b([0, 84]); w.spike(t[0], t[1], 180 + bb, 13, 8, 'iron');
      w.onHead(`<rect x="-30" y="34" width="60" height="5" fill="#80879A"/><rect x="-30" y="34" width="60" height="1.8" fill="#D8DDE5"/>`);
    } },
  ] },

  // ---- bone clubs
  bone: { name: 'Bone club', base: 'bone', grades: [
    { name: 'Thighbone', note: 'a big leg bone, knobbed at both ends', draw(w, c) {
      c.bj ??= 30; const b = bendPt(c), m = c.m === 'crude' || c.m === 'wood' || c.m === 'oak' ? 'bone' : c.m;
      const sp = Array.from({ length: 12 }, (_, k) => [Math.sin(k / 11 * Math.PI) * 2.2, lerp(-26, 66, k / 11)]).map(b);
      const e = b([0, 70]), e0 = [0, -28];
      w.shape(blob(tubePts(sp, (t) => 5 - Math.sin(t * Math.PI) * 0.8, 0.4)) + ' ' + circ(...rot([-6.5, 70], c.bend && 70 > c.bj ? c.bend : 0, [0, c.bj]), 8.6) + ' ' + circ(...rot([6.5, 72], c.bend && 70 > c.bj ? c.bend : 0, [0, c.bj]), 8) + ' ' + circ(e0[0] - 2, e0[1], 7.2) + ' ' + circ(e0[0] + 4, e0[1] - 2, 5.6), { m, head: true, decor: marks(w, m, { y0: -30, y1: 78, hw: 6, x: 0, ax: 'y' }) });
      box(c, 50, 80, 14);
    } },
    { name: 'Ogre bone', note: 'a huge bone with fangs lashed on', draw(w, c) {
      c.bj ??= 30; const b = bendPt(c), m = c.m === 'crude' || c.m === 'wood' || c.m === 'oak' ? 'bone' : c.m, bb = c.bend || 0;
      const sp = Array.from({ length: 12 }, (_, k) => [Math.sin(k / 11 * Math.PI) * 2.6, lerp(-26, 68, k / 11)]).map(b);
      w.shape(blob(tubePts(sp, (t) => 6.6 - Math.sin(t * Math.PI) * 1.2, 0.4)) + ' ' + circ(...rot([-8.5, 74], bb, [0, c.bj]), 11.5) + ' ' + circ(...rot([8, 77], bb, [0, c.bj]), 10.5) + ' ' + circ(-2, -28, 8) + ' ' + circ(5, -30, 6), { m, head: true, decor: marks(w, m, { y0: -30, y1: 86, hw: 7, x: 0, ax: 'y' }) });
      for (const [s, y] of [[1, 50], [-1, 54]]) { const p = b([s * 6, y]); w.spike(p[0], p[1], s * 75 + bb, 14, 6.5, ['#FFFDF6', '#EFE5CC', '#B9A57E']); }
      w.T = bb ? `rotate(${bb} 0 ${c.bj})` : ''; lash(w, 52, 7, 2); w.T = '';
      box(c, 46, 88, 19);
    } },
  ] },

  // ---- maces: a knobbed stick grows a metal head (Tower's flanged mace is grade 3)
  mace: { name: 'Mace', base: 'iron', grades: [
    { name: 'Knobkerrie', note: 'a thin stick with a carved ball end, all one piece', draw(w, c) {
      c.bj ??= 40; const m = c.m === 'iron' && !c.mSet ? 'wood' : c.m;
      haft(w, c, -30, 62, 3.6, WOODS.has(m) ? m : 'wood');
      const k = bendPt(c)([0, 70]); w.shape(ballD(k[0], k[1], 11.5, m), { m, dome: true, head: true });
      if (!WOODS.has(m)) lash(w, 57, 3.6, 2);
      box(c, 58, 82, 11.5);
    } },
    { name: 'Ball mace', note: 'a plain round metal head on a collar', draw(w, c) {
      c.bj ??= 34; haft(w, c, -32, 42, 4.5); knob(w, -33, 5.6, c.m);
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      if (!isMetal(c.m)) lash(w, 38, 4.5, 2); else collar(w, 38, 7, 8, c.m);
      w.shape(ballD(0, 56, 14, c.m), { m: c.m, dome: true, head: true, decor: c.m === 'stone' ? marks(w, 'stone', { y0: 42, y1: 70, hw: 14, x: 0, ax: 'y' }) : '' }); w.T = ''; box(c, 42, 70, 14);
    } },
    { name: 'Knobbed mace', note: 'a round head ringed with knobs', draw(w, c) {
      c.bj ??= 34; haft(w, c, -32, 42, 4.5); knob(w, -33, 5.6, c.m);
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      if (!isMetal(c.m)) lash(w, 38, 4.5, 2); else collar(w, 38, 7, 8, c.m);
      w.shape(blob(bumpy(ring(0, 56, 13, 13, 72), lumps(Array.from({ length: 7 }, (_, i) => [i / 7 + 0.07, 5.2, 0.032]))), 0.9), { m: c.m, dome: true, head: true });
      const lc = MATERIALS[c.m].c[0]; w.raw(Array.from({ length: 7 }, (_, i) => { const a = (i / 7 + 0.07) * Math.PI * 2; return `<circle cx="${f(Math.sin(a) * 15 + w.L[0] * 1.6)}" cy="${f(56 - Math.cos(a) * 15 + w.L[1] * 1.6)}" r="2.2" fill="${mixc(lc, '#FFFFFF', 0.45)}" opacity="0.75"/>`; }).join(''));
      w.T = ''; box(c, 40, 74, 18);
    } },
    { name: 'Flanged mace', note: "steel flanges and a crown knob (Tower's mace)", draw(w, c) {
      c.bj ??= 22; haft(w, c, -38, 30, 4.5); knob(w, -38, 6, 'gold');
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      const head = 'M 0 25 C 4.48 25 7.84 26.12 10.64 28.92 L 9.52 32.28 C 15.68 33.96 22.4 38.44 25.76 45.16 C 25.2 54.12 20.16 61.96 15.12 65.32 L 11.2 66.44 C 7.84 70.36 4.48 72.04 0 72.04 C -4.48 72.04 -7.84 70.36 -11.2 66.44 L -15.12 65.32 C -20.16 61.96 -25.2 54.12 -25.76 45.16 C -22.4 38.44 -15.68 33.96 -9.52 32.28 L -10.64 28.92 C -7.84 26.12 -4.48 25 0 25 Z';
      const dk = MATERIALS[c.m].c[2];
      w.shape(head, { m: c.m, head: true, decor: `<path d="M 8.96 28.36 C 14 37.32 15.12 59.72 8.96 68.68 C 10.08 59.72 10.64 37.32 8.96 28.36 Z" fill="${dk}" opacity="0.55"/><path d="M -8.96 28.36 C -14 37.32 -15.12 59.72 -8.96 68.68 C -10.08 59.72 -10.64 37.32 -8.96 28.36 Z" fill="${dk}" opacity="0.55"/><path d="M 0 26.12 C 5.6 37.32 5.6 59.72 0 70.92 C -5.6 59.72 -5.6 37.32 0 26.12 Z" fill="#FFFFFF" opacity="0.55"/>` });
      w.shape(rr(0, 23, 15, 8, 3), { m: 'gold' }); w.shape(circ(0, 73.5, 4.5), { m: c.m, dome: true });
      w.T = ''; box(c, 25, 74, 25.8);
    } },
    { name: 'Winged mace', note: 'six tall swept flanges, a crown knob, long langets', draw(w, c) {
      c.bj ??= 24; haft(w, c, -38, 34, 4.6); knob(w, -39, 6.2, c.m);
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      langets(w, 12, 34, 4.6, c.m);
      const sideHalf = [[0, 27], [8, 28], [17, 31], [26, 38], [27, 44], [14, 47], [26, 53], [27, 59], [14, 62], [24, 68], [22, 75], [10, 80], [0, 82]];
      const pts = []; sideHalf.forEach((p) => pts.push(p)); sideHalf.slice(1, -1).reverse().forEach(([x, y]) => pts.push([-x, y]));
      const dk = MATERIALS[c.m].c[2];
      w.shape(blob(pts, 0.55), { m: c.m, head: true, decor: [[36, 44], [52, 60], [66, 74]].map(([a, z]) => `<path d="M 10 ${a - 3} Q 22 ${a} 25 ${z - 2} Q 16 ${z - 3} 10 ${z} Z M -10 ${a - 3} Q -22 ${a} -25 ${z - 2} Q -16 ${z - 3} -10 ${z} Z" fill="${dk}" opacity="0.4"/>`).join('') + `<path d="M -4 29 Q 0 27 4 29 L 2.5 80 L -2.5 80 Z" fill="#FFFFFF" opacity="0.45"/>` });
      w.shape(circ(0, 86, 6), { m: c.m, dome: true }); w.shape(rr(0, 26, 16, 7, 3), { m: c.m });
      w.T = ''; box(c, 26, 90, 28);
    } },
  ] },

  // ---- morning stars: a spiked ball on a haft
  star: { name: 'Morning star', base: 'iron', grades: [
    { name: 'Spiked bat', note: 'a wooden ball end with nails driven through', draw(w, c) {
      c.bj ??= 36; haft(w, c, -30, 50, 4.2, 'wood'); const m = WOODS.has(c.m) ? c.m : (c.mSet ? c.m : 'wood');
      const k = bendPt(c)([0, 60]); w.shape(circ(k[0], k[1], 12.5), { m, dome: true, head: true });
      for (let i = 0; i < 7; i++) { const a = 70 + i * 36.6, p = [k[0] + Math.sin(a * D2R) * 11.5, k[1] - Math.cos(a * D2R) * 11.5]; w.spike(p[0], p[1], a + (i % 2 ? 12 : -8), 7.5, 2.4, 'iron'); }
      box(c, 46, 74, 13);
    } },
    { name: 'Morning star', note: 'an iron ball with eight cone spikes', draw(w, c) {
      c.bj ??= 32; haft(w, c, -32, 44, 4.5); knob(w, -33, 5.6, c.m);
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : ''; collar(w, 40, 7, 8, c.m);
      w.shape(circ(0, 58, 13.5), { m: c.m, dome: true, head: true });
      for (let i = 0; i < 8; i++) { const a = i * 45 + 22.5; w.spike(Math.sin(a * D2R) * 12, 58 - Math.cos(a * D2R) * 12, a, 11, 7, c.m); }
      w.T = ''; box(c, 44, 72, 14);
    } },
    { name: 'Great morning star', note: 'a bigger ball, ten spikes, a four-sided top spike, langets', draw(w, c) {
      c.bj ??= 30; haft(w, c, -34, 42, 4.8); knob(w, -35, 6, c.m);
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : ''; langets(w, 18, 42, 4.8, c.m); collar(w, 42, 8, 8, c.m);
      w.shape(circ(0, 62, 16.5), { m: c.m, dome: true, head: true });
      for (let i = 0; i < 10; i++) { const a = i * 36 + 18; w.spike(Math.sin(a * D2R) * 14.5, 62 - Math.cos(a * D2R) * 14.5, a, 13, 7.5, c.m); }
      const mc = MATERIALS[c.m].c, q = (x, y) => [x, 62 + y];
      w.raw(`<path d="${poly([q(0, -9), q(9, 0), q(0, 0)])}" fill="${mixc(mc[0], '#FFFFFF', 0.3)}"/><path d="${poly([q(9, 0), q(0, 9), q(0, 0)])}" fill="${mc[1]}"/><path d="${poly([q(0, 9), q(-9, 0), q(0, 0)])}" fill="${mc[2]}"/><path d="${poly([q(-9, 0), q(0, -9), q(0, 0)])}" fill="${mc[0]}"/>`);
      w.T = ''; box(c, 46, 79, 17);
    } },
  ] },

  // ---- flails: the threshing flail becomes the war flail (Berserker's flail is grade 2)
  flail: { name: 'Flail', base: 'iron', grades: [
    { name: 'Grain flail', note: 'a handle and a swinging stick tied with leather', draw(w, c) {
      c.bj ??= 999; haft(w, c, -30, 32, 4, WOODS.has(c.m) ? c.m : 'wood');
      w.shape(blob(tubePts([[-3, 30], [0, 40], [4, 46]], () => 2.6, 0.6)), { m: [mixc(LEATHER, '#FFFFFF', 0.3), LEATHER, '#4A2C18'] });
      w.T = 'rotate(-22 0 38)'; w.shape(rodD(c, 42, 84, () => 6, { cap: 0.6 }), { m: WOODS.has(c.m) ? c.m : 'wood', head: true, decor: marks(w, 'wood', { y0: 42, y1: 88, hw: 5, x: 0, ax: 'y' }) });
      if (!WOODS.has(c.m)) { w.shape(rr(0, 82, 13, 12, 4), { m: c.m }); }
      w.T = ''; box(c, 42, 90, 6, { T: 'rotate(-22 0 38)' });
    } },
    { name: 'Flail', note: 'a chain and a smooth iron ball', draw(w, c) {
      c.bj ??= 999; haft(w, c, -30, 30, 4.5); knob(w, -31, 5.6, c.m); collar(w, 31, 6, 6, c.m);
      chain(w, [0, 34], [-4, 64], metalOr(c, 'iron')); w.shape(ballD(-5, 76, 11.5, c.m), { m: c.m, dome: true, head: true }); box(c, 64, 88, 11.5, { x: -5 });
    } },
    { name: 'Spiked flail', note: "a longer chain, a spiked ball with a top spike (Berserker's)", draw(w, c) {
      c.bj ??= 999; haft(w, c, -30, 30, 4.5); knob(w, -31, 5.6, c.m); collar(w, 31, 6, 6, c.m);
      chain(w, [0, 34], [-5, 68], c.m); const k = [-6, 82];
      w.shape(circ(k[0], k[1], 12.5), { m: c.m, dome: true, head: true });
      for (let i = 0; i < 7; i++) { const a = i * 51.4 + 10; w.spike(k[0] + Math.sin(a * D2R) * 11.5, k[1] - Math.cos(a * D2R) * 11.5, a, 9.5, 7, c.m); }
      const mc = MATERIALS[c.m].c, q = (x, y) => [k[0] + x, k[1] + y];
      w.raw(`<path d="${poly([q(0, -7), q(7, 0), q(0, 0)])}" fill="${mixc(mc[0], '#FFFFFF', 0.3)}"/><path d="${poly([q(7, 0), q(0, 7), q(0, 0)])}" fill="${mc[1]}"/><path d="${poly([q(0, 7), q(-7, 0), q(0, 0)])}" fill="${mc[2]}"/><path d="${poly([q(-7, 0), q(0, -7), q(0, 0)])}" fill="${mc[0]}"/>`);
      box(c, 70, 94, 13, { x: -6 });
    } },
    { name: 'Twin flail', note: 'two chains, two spiked balls', draw(w, c) {
      c.bj ??= 999; haft(w, c, -30, 28, 4.5); knob(w, -31, 5.6, c.m); w.shape(circ(0, 31, 6.5), { m: c.m, dome: true });
      for (const s of [-1, 1]) {
        const e = [s * 15, 62]; chain(w, [s * 2, 34], e, c.m); const k = [s * 19, 72];
        w.shape(circ(k[0], k[1], 9.5), { m: c.m, dome: true, head: true });
        for (let i = 0; i < 6; i++) { const a = i * 60 + 30; w.spike(k[0] + Math.sin(a * D2R) * 8.6, k[1] - Math.cos(a * D2R) * 8.6, a, 7, 5.6, c.m); }
      }
      box(c, 60, 84, 28);
    } },
    { name: 'Triple flail', note: 'a disc and three chains of spiked balls', draw(w, c) {
      c.bj ??= 999; haft(w, c, -30, 26, 4.6); knob(w, -31, 5.8, c.m); w.shape(circ(0, 31, 8), { m: c.m, dome: true });
      for (const s of [-1, 0, 1]) {
        const a0 = s * 30, e = rot([0, 62], -a0, [0, 31]); chain(w, rot([0, 36], -a0, [0, 31]), e, c.m); const k = rot([0, 72], -a0, [0, 31]);
        w.shape(circ(k[0], k[1], 9), { m: c.m, dome: true, head: true });
        for (let i = 0; i < 5; i++) { const a = i * 72 + 36 - a0; w.spike(k[0] + Math.sin(a * D2R) * 8, k[1] - Math.cos(a * D2R) * 8, a, 6.5, 5.4, c.m); }
      }
      box(c, 56, 84, 30);
    } },
  ] },

  // ---- hammers: the head lies across the haft (Warhelm's hammer is grade 3, Griffon's grade 2)
  hammer: { name: 'Hammer', base: 'iron', grades: [
    { name: 'Mallet', note: 'a wooden barrel head', draw(w, c) {
      c.bj ??= 34; const m = c.m === 'iron' && !c.mSet ? 'wood' : c.m; haft(w, c, -28, 44, 4.4, 'wood');
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      w.shape(blockD(0, 52, 46, 22, 9, m), { m, head: true, decor: marks(w, m, { x: 0, y: 52, hl: 23, hw: 11, ax: 'x' }) + `<ellipse cx="22" cy="52" rx="2" ry="8" fill="${MATERIALS[m].c[2]}" opacity="0.45"/><ellipse cx="-22" cy="52" rx="2" ry="8" fill="${MATERIALS[m].c[2]}" opacity="0.3"/>` });
      w.T = ''; box(c, 41, 63, 11, { ax: 'x', hl: 23, y: 52 });
    } },
    { name: "Smith's hammer", note: 'one flat face, one wedge peen', draw(w, c) {
      c.bj ??= 34; haft(w, c, -28, 46, 4.3, 'wood');
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      w.shape(blob([[-30, 50], [-27, 46], [-12, 43], [6, 42], [16, 41.5], [21, 42], [21.5, 52], [21, 62], [16, 62.5], [6, 62], [-12, 59], [-27, 54]], 0.7), { m: c.m, head: true, decor: marks(w, c.m, { x: -2, y: 52, hl: 22, hw: 9, ax: 'x' }) + `<rect x="17" y="40" width="6" height="24" fill="${MATERIALS[c.m].c[2]}" opacity="0.35"/>` });
      w.T = ''; box(c, 42, 63, 10, { ax: 'x', hl: 25, y: 52 });
    } },
    { name: 'War hammer', note: "a long square block with chamfered faces (Griffon's)", draw(w, c) {
      c.bj ??= 36; haft(w, c, -34, 46, 4.6); knob(w, -35, 5.6, c.m);
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      if (!isMetal(c.m)) lash(w, 36, 4.6, 2);
      w.shape(blockD(0, 54, 58, 26, 5, c.m), { m: c.m, head: true, decor: marks(w, c.m, { x: 0, y: 54, hl: 29, hw: 13, ax: 'x' }) + `<rect x="22" y="40" width="8" height="28" fill="#FFFFFF" opacity="0.28"/><rect x="-30" y="40" width="7" height="28" fill="${MATERIALS[c.m].c[2]}" opacity="0.3"/>` });
      w.T = ''; box(c, 41, 67, 13, { ax: 'x', hl: 29, y: 54 });
    } },
    { name: 'Bearded war hammer', note: "a flared striking face and a beak spike (Warhelm's)", draw(w, c) {
      c.bj ??= 30; haft(w, c, -50, 46, 5); knob(w, -51, 6, 'gold');
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      const mc = MATERIALS[c.m].c;
      w.shape('M -9.2 35.35 L 23 31.9 C 27.02 31.9 29.9 34.77 29.9 38.8 L 29.9 57.2 C 29.9 61.23 27.02 64.1 23 64.1 L -9.2 60.65 L -31.05 49.73 L -31.05 46.27 Z', { m: c.m, head: true, decor: `<rect x="15" y="28" width="15" height="42" fill="#FFFFFF" opacity="0.5"/><rect x="-9.2" y="28" width="17.2" height="42" fill="${mc[1]}"/><rect x="-9.2" y="44.5" width="17.2" height="7" fill="#F2B53A"/>` });
      w.T = ''; box(c, 32, 64, 16, { ax: 'x', hl: 30, y: 48 });
    } },
    { name: 'Lucerne hammer', note: 'a three-pronged face, a long beak, a top spike', draw(w, c) {
      c.bj ??= 30; haft(w, c, -50, 44, 5); knob(w, -51, 6, c.m);
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : ''; langets(w, 18, 44, 5, c.m);
      const mc = MATERIALS[c.m].c;
      w.shape(cpoly([[-8, 40], [12, 40], [16, 36], [28, 36], [33, 39], [28, 43], [33, 48], [28, 53], [33, 57], [28, 60], [16, 60], [12, 56], [-8, 56], [-24, 54], [-42, 62], [-30, 49], [-24, 42]]), { m: c.m, head: true, decor: `<path d="M -42 62 L -24 48 L -8 48 L -8 56 L -24 54 Z" fill="${mc[2]}" opacity="0.4"/><rect x="12" y="36" width="20" height="24" fill="#FFFFFF" opacity="0.18"/>` });
      w.spike(0, 58, 180, 26, 10, c.m);
      w.T = ''; box(c, 36, 60, 12, { ax: 'x', hl: 32, y: 48 });
    } },
  ] },

  // ---- picks: the miner's tool becomes the armour-breaker
  pick: { name: 'War pick', base: 'iron', grades: [
    { name: "Miner's pick", note: 'a curved double point', draw(w, c) {
      c.bj ??= 34; haft(w, c, -30, 48, 4.4, 'wood');
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      const top = [[-36, 44], [-20, 47], [0, 46.5], [20, 47], [36, 44]], bot = [[34, 47], [20, 54], [0, 56.5], [-20, 54], [-34, 47]];
      w.shape(blob(top.concat(bot), 0.75), { m: c.m, head: true, decor: marks(w, c.m, { x: 0, y: 50, hl: 32, hw: 5, ax: 'x' }) });
      w.shape(rr(0, 51, 13, 12, 3), { m: c.m });
      w.T = ''; box(c, 44, 57, 6, { ax: 'x', hl: 34, y: 50 });
    } },
    { name: 'War pick', note: 'a straight beak and a small hammer face', draw(w, c) {
      c.bj ??= 34; haft(w, c, -32, 48, 4.5); knob(w, -33, 5.6, c.m);
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      w.shape(cpoly([[-36, 50], [-10, 44], [6, 43], [15, 44], [17, 47], [17, 55], [15, 58], [6, 59], [-10, 58]]), { m: c.m, head: true, decor: `<path d="M -36 50 L -10 51 L -10 58 Z" fill="${MATERIALS[c.m].c[2]}" opacity="0.4"/><rect x="9" y="42" width="8" height="18" fill="#FFFFFF" opacity="0.25"/>` });
      w.T = ''; box(c, 43, 59, 8, { ax: 'x', hl: 26, y: 51 });
    } },
    { name: "Crow's beak", note: 'a long hooked beak, a toothed face, a short top spike', draw(w, c) {
      c.bj ??= 30; haft(w, c, -44, 46, 4.8); knob(w, -45, 6, c.m);
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : ''; langets(w, 20, 46, 4.8, c.m);
      w.shape(blob([[-44, 68], [-38, 56], [-26, 48], [-10, 44], [6, 43], [16, 43], [20, 45], [20, 57], [16, 59], [6, 59], [-10, 57], [-24, 56], [-34, 60]], 0.7), { m: c.m, head: true, decor: `<path d="M -44 68 L -26 52 L -10 52 L -10 57 L -24 56 Z" fill="${MATERIALS[c.m].c[2]}" opacity="0.4"/>` + [[16, 47], [16, 55]].map(([x, y]) => `<path d="M ${x - 3} ${y} L ${x} ${y - 3} L ${x + 3} ${y} L ${x} ${y + 3} Z" fill="#FFFFFF" opacity="0.45"/>`).join('') });
      w.spike(0, 58, 180, 15, 8, c.m);
      w.T = ''; box(c, 43, 66, 9, { ax: 'x', hl: 32, y: 52 });
    } },
  ] },

  // ---- two-handed hammers (origin = the front hand; the other hand 32 behind)
  maul: { name: 'Maul', base: 'iron', two: true, grades: [
    { name: 'Sledgehammer', note: 'a plain heavy block on a long haft', draw(w, c) {
      c.bj ??= 30; haft(w, c, -66, 44, 5, 'wood');
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      if (!isMetal(c.m)) lash(w, 37, 5, 2);
      w.shape(blockD(0, 54, 46, 24, 3.5, c.m), { m: c.m, head: true, decor: marks(w, c.m, { x: 0, y: 54, hl: 23, hw: 12, ax: 'x' }) + `<rect x="18" y="40" width="6" height="28" fill="${MATERIALS[c.m].c[2]}" opacity="0.35"/><rect x="-24" y="40" width="6" height="28" fill="#FFFFFF" opacity="0.25"/>` });
      w.T = ''; box(c, 42, 66, 12, { ax: 'x', hl: 23, y: 54 });
    } },
    { name: 'Maul', note: 'a big barrel head with two bands', draw(w, c) {
      c.bj ??= 30; haft(w, c, -66, 44, 5.2);
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      const mc = MATERIALS[c.m].c;
      w.shape(rr(0, 58, 56, 32, 14), { m: c.m, head: true, decor: marks(w, c.m, { x: 0, y: 58, hl: 28, hw: 16, ax: 'x' }) + [-15, 15].map((x) => `<rect x="${x - 3}" y="40" width="6" height="36" fill="${mc[2]}" opacity="0.5"/><rect x="${x - 3}" y="40" width="2" height="36" fill="#FFFFFF" opacity="0.35"/>`).join('') });
      w.T = ''; box(c, 42, 74, 16, { ax: 'x', hl: 28, y: 58 });
    } },
    { name: 'Great hammer', note: 'flared double faces, a top spike, langets', draw(w, c) {
      c.bj ??= 30; haft(w, c, -66, 42, 5.4); knob(w, -67, 6.4, c.m);
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : ''; langets(w, 16, 42, 5.4, c.m);
      const mc = MATERIALS[c.m].c;
      w.shape(blob([[-34, 40], [-26, 41], [-14, 46], [0, 46], [14, 46], [26, 41], [34, 40], [35, 58], [34, 76], [26, 75], [14, 70], [0, 70], [-14, 70], [-26, 75], [-34, 76], [-35, 58]], 0.55), { m: c.m, head: true, decor: `<rect x="25" y="36" width="12" height="44" fill="#FFFFFF" opacity="0.3"/><rect x="-37" y="36" width="12" height="44" fill="${mc[2]}" opacity="0.3"/><rect x="-6" y="40" width="12" height="40" fill="${mc[2]}" opacity="0.25"/>` });
      w.spike(0, 68, 180, 16, 10, c.m);
      w.T = ''; box(c, 40, 76, 18, { ax: 'x', hl: 35, y: 58 });
    } },
  ] },

  // ---- staves held two-handed (origin = the front hand)
  staff: { name: 'Quarterstaff', base: 'wood', wood: true, two: true, grades: [
    { name: 'Pole', note: 'a long rough pole', draw(w, c) {
      c.bj ??= 20; w.shape(rodD(c, -98, 80, (t) => 4.3 + Math.sin(t * 9) * 0.3, { jit: 0.6, n: 22, curve: (t) => Math.sin(t * Math.PI) * 2.5 }), { m: wd(c), head: true, decor: marks(w, wd(c), { y0: -98, y1: 80, hw: 4.3, x: 0, ax: 'y' }) });
      tipFit(w, c, 80, 4.3, 9); box(c, 30, 82, 5);
    } },
    { name: 'Quarterstaff', note: 'smooth, capped with ferrules at both ends', draw(w, c) {
      c.bj ??= 20; w.shape(rodD(c, -98, 80, () => 4.8, { n: 16 }), { m: WOODS.has(c.m) ? c.m : 'oak', head: true, decor: marks(w, WOODS.has(c.m) ? c.m : 'oak', { y0: -98, y1: 80, hw: 4.8, x: 0, ax: 'y' }) });
      const fm = fit(c) || 'iron', b = bendPt(c);
      for (const [y0, y1] of [[-100, -88], [70, 82]]) w.shape(blob(tubePts([[0, y0], [0, y1]].map(b), () => 6, 0.6)), { m: fm, head: y0 > 0, decor: marks(w, fm, { y0, y1, hw: 6, x: 0, ax: 'y' }) });
      box(c, 30, 84, 6);
    } },
    { name: 'War staff', note: 'iron-shod knobbed ends', draw(w, c) {
      c.bj ??= 20; w.shape(rodD(c, -96, 76, () => 5, { n: 16 }), { m: WOODS.has(c.m) ? c.m : 'oak', head: true, decor: marks(w, 'oak', { y0: -96, y1: 76, hw: 5, x: 0, ax: 'y' }) });
      const fm = fit(c) || 'iron', b = bendPt(c);
      for (const [yc, s] of [[-92, -1], [74, 1]]) {
        const p = b([0, yc]); w.shape(blob(bumpy(ring(p[0], p[1] + s * 4, 8.6, 13, 32), (i) => (i % 8 === 0 ? 2.2 : 0))), { m: fm, head: s > 0 });
        for (const k of [0.25, 0.75]) w.shape(rr(0, yc - s * (14 + k * 0), 12.4, 3.6, 1.6), { m: fm, T: `translate(${f(p[0] - 0)} ${f(p[1] - yc)})` });
      }
      box(c, 30, 90, 9);
    } },
  ] },

  // ---- the great club (two hands): a whole young tree
  greatclub: { name: 'Great club', base: 'crude', wood: true, two: true, grades: [
    { name: 'Tree trunk', note: 'a young trunk, root knobs at the heavy end', draw(w, c) {
      c.bj ??= 14; const rf = (t) => lerp(5.2, 19, Math.pow(t, 1.6));
      const base = tubePts(Array.from({ length: 40 }, (_, k) => [Math.sin(k / 39 * 3) * 3, lerp(-64, 82, k / 39)]).map(bendPt(c)), (t) => rf(t), 0.5);
      w.shape(blob(bumpy(base, lumps([...lumpList(23, 4, 2.5, 4.5, 0.012, 0.03, 0.22), ...lumpList(29, 4, 2.5, 4.5, 0.012, 0.6, 0.97), [0.47, 4, 0.02], [0.52, 3.5, 0.018]])), 0.85), { m: wd(c), head: true, decor: marks(w, wd(c), { y0: -64, y1: 86, hw: 14, x: 0, ax: 'y' }, 13) });
      
      tipFit(w, c, 80, 17, 12); box(c, 30, 92, 20);
    } },
    { name: 'Ogre club', note: 'a trunk club with iron bands and big spikes', draw(w, c) {
      c.bj ??= 14; const rf = (t) => lerp(5.4, 18, Math.pow(t, 1.5)), b = bendPt(c), bb = c.bend || 0;
      w.shape(blob(tubePts(Array.from({ length: 30 }, (_, k) => [0, lerp(-64, 82, k / 29)]).map(b), (t) => rf(t), 0.5)), { m: WOODS.has(c.m) ? c.m : 'oak', head: true, decor: marks(w, 'oak', { y0: -64, y1: 86, hw: 14, x: 0, ax: 'y' }) });
      w.onHead(`<g transform="${bb ? `rotate(${bb} 0 ${c.bj})` : ''}">` + [40, 64].map((y) => `<rect x="-30" y="${y}" width="60" height="6" fill="#6F7787"/><rect x="-30" y="${y}" width="60" height="2" fill="#C9CFD8"/>`).join('') + '</g>');
      for (const [y, s] of [[34, 1], [48, -1], [56, 1], [72, -1], [78, 1]]) { const r = rf((y + 64) / 146), p = b([s * (r - 1), y]); w.spike(p[0], p[1], s * 90 + bb, 13, 8, 'iron'); }
      const t = b([0, 89]); w.spike(t[0], t[1], 180 + bb, 12, 9, 'iron');
      box(c, 30, 92, 20);
    } },
  ] },

  // ---- the kitchen: Chef's pan and its friends
  pin: { name: 'Rolling pin', base: 'wood', wood: true, grades: [
    { name: 'Rolling pin', note: 'a plain thick dowel', draw(w, c) {
      c.bj ??= 24; w.shape(rodD(c, -28, 66, () => 7.4, { cap: 0.45 }), { m: wd(c), head: true, decor: marks(w, wd(c), { y0: -28, y1: 66, hw: 7.4, x: 0, ax: 'y' }) }); box(c, 16, 68, 7.4);
    } },
    { name: 'Handled rolling pin', note: 'a fat barrel with a handle at each end', draw(w, c) {
      c.bj ??= 14; const b = bendPt(c); haft(w, c, -26, 14, 3.8, WOODS.has(c.m) ? c.m : 'wood'); knob(w, -27, 5, WOODS.has(c.m) ? c.m : 'wood');
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      w.shape(rr(0, 41, 22, 46, 6), { m: c.m, head: true, decor: marks(w, c.m, { y0: 18, y1: 64, hw: 11, x: 0, ax: 'y' }) });
      w.shape(rr(0, 72, 7.6, 18, 3.8), { m: WOODS.has(c.m) ? c.m : 'wood' }); w.shape(circ(0, 82, 5), { m: WOODS.has(c.m) ? c.m : 'wood', dome: true });
      w.T = ''; box(c, 18, 64, 11);
    } },
  ] },
  pan: { name: 'Frying pan', base: 'black', grades: [
    { name: 'Skillet', note: 'a small pan on a short handle', draw(w, c) {
      c.bj ??= 16; w.shape(rr(0, -4, 8, 46, 3.6), { m: c.m === 'black' ? 'black' : c.m });
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      pan(w, c, 40, 20); w.T = ''; box(c, 20, 60, 20);
    } },
    { name: 'Frying pan', note: "a big black pan (the Chef's)", draw(w, c) {
      c.bj ??= 18; w.shape(rr(0, -2, 8.6, 50, 4), { m: c.m === 'black' ? 'black' : c.m });
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      pan(w, c, 48, 27); w.T = ''; box(c, 21, 75, 27);
    } },
    { name: 'Cast pan', note: 'pour spouts, a thick rim and a helper loop', draw(w, c) {
      c.bj ??= 18; w.shape(rr(0, -2, 9.6, 50, 4.4), { m: c.m });
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      w.shape(blob(ring(0, 81, 9, 8, 20).filter(([, y]) => y > 76).concat([[-7, 72], [7, 72]])) + ' ', { m: c.m });
      pan(w, c, 48, 27, true); w.T = ''; box(c, 21, 75, 27);
    } },
  ] },
  tenderizer: { name: 'Meat mallet', base: 'steel', grades: [
    { name: 'Meat mallet', note: 'a block head with toothed faces', draw(w, c) {
      c.bj ??= 34; haft(w, c, -28, 44, 4.2, 'wood');
      w.T = c.bend ? `rotate(${c.bend} 0 ${c.bj})` : '';
      const pts = [[-16, 41], [16, 41]];
      for (let k = 0; k <= 6; k++) pts.push([k % 2 ? 23 : 19, 41 + k * 3.4]);
      pts.push([16, 61.4], [-16, 61.4]);
      for (let k = 6; k >= 0; k--) pts.push([k % 2 ? -23 : -19, 41 + k * 3.4]);
      w.shape(cpoly(pts), { m: c.m, head: true, decor: marks(w, c.m, { x: 0, y: 51, hl: 20, hw: 10, ax: 'x' }) });
      w.T = ''; box(c, 41, 62, 10, { ax: 'x', hl: 22, y: 51 });
    } },
  ] },
};
function pan(w, c, cy, r, cast = false) { // a pan from above: rim, a darker cooking floor, a ring of light on the rim
  const mc = MATERIALS[c.m].c;
  if (cast) for (const a of [-62, 62]) { const p = [Math.sin(a * D2R) * r, cy - Math.cos(a * D2R) * r]; w.shape(circ(p[0], p[1], 5.6), { m: c.m, shadow: false }); }
  w.shape(circ(0, cy, r), { m: c.m, dome: true, head: true, decor: `<circle cx="0" cy="${cy}" r="${f(r * (cast ? 0.74 : 0.8))}" fill="${mixc(mc[2], INK, 0.35)}"/><circle cx="0" cy="${cy}" r="${f(r * (cast ? 0.74 : 0.8))}" fill="none" stroke="${INK}" stroke-width="2" opacity="0.4"/><path d="M ${f(-r * 0.62)} ${f(cy - r * 0.42)} A ${f(r * 0.75)} ${f(r * 0.75)} 0 0 1 ${f(r * 0.1)} ${f(cy - r * 0.74)}" fill="none" stroke="#FFFFFF" stroke-width="${f(r * 0.08)}" stroke-linecap="round" opacity="0.35"/>` });
}

// ---------------------------------------------------------------- decorations (on the head the family set in c.box)
export const DECOR = { studs: 'Studs', bands: 'Bands', engraving: 'Engraving', wrap: 'Wrapped grip', gem: 'Set stone' };
function decorate(w, c, list) {
  const b = c.box, hT = b.T || (c.bend && b.y0 >= c.bj - 12 ? `rotate(${c.bend} 0 ${c.bj})` : '');
  const metalHead = isMetal(c.m), dm = metalHead ? (c.m === 'gold' ? 'iron' : 'gold') : 'iron';
  const L = (u, v) => (b.ax === 'x' ? [b.x + v, b.y + u] : [b.x + u, v]);
  for (const d of list) {
    w.T = hT;
    if (d === 'studs') {
      const r = Math.max(2.4, Math.min(4.6, b.hw * 0.27)), pts = [];
      if (b.ax === 'x') { for (const s of [-1, 1]) for (const k of [-0.55, 0.55]) pts.push(L(s * b.hw * 0.42, k * b.hl)); }
      else { const len = b.y1 - b.y0, cols = b.hw > 9 ? [-0.42, 0.42] : [0]; [0.25, 0.48, 0.71].forEach((t, i) => cols.forEach((u) => pts.push([b.x + (cols.length > 1 ? u * b.hw * (i % 2 ? 0.9 : 1.1) : 0), b.y0 + len * t]))); }
      for (const [x, y] of pts) w.stud(x, y, r, dm);
    } else if (d === 'bands') {
      const bm = MATERIALS[dm].c; let s = '';
      if (b.ax === 'x') for (const k of [-0.5, 0.5]) { const x = b.x + k * b.hl; s += `<rect x="${f(x - 2.8)}" y="${f(b.y - 40)}" width="5.6" height="80" fill="${bm[1]}"/><rect x="${f(x - 2.8)}" y="${f(b.y - 40)}" width="1.8" height="80" fill="${bm[0]}"/><rect x="${f(x + 1.4)}" y="${f(b.y - 40)}" width="1.4" height="80" fill="${bm[2]}"/>`; }
      else for (const t of [0.28, 0.66]) { const y = lerp(b.y0, b.y1, t); s += `<rect x="-60" y="${f(y - 2.8)}" width="120" height="5.6" fill="${bm[1]}"/><rect x="-60" y="${f(y - 2.8)}" width="120" height="1.8" fill="${bm[0]}"/><rect x="-60" y="${f(y + 1.4)}" width="120" height="1.4" fill="${bm[2]}"/>`; }
      w.onHead(s);
    } else if (d === 'engraving') {
      const dk = metalHead ? '#3A3242' : '#4A2E1A', lt = '#FFFFFF'; let s = '';
      const zig = []; const n = 7;
      for (let k = 0; k <= n; k++) { const t = 0.14 + k / n * 0.72, u = (k % 2 ? 0.38 : -0.38) * b.hw; zig.push(b.ax === 'x' ? [b.x + lerp(-b.hl, b.hl, t), b.y + u * 0.8] : [b.x + u, lerp(b.y0, b.y1, t)]); }
      const pth = 'M ' + zig.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ');
      s += `<path d="${pth}" fill="none" stroke="${lt}" stroke-width="1.6" opacity="0.5" transform="translate(${f(w.L[0] * 0.8)} ${f(w.L[1] * 0.8)})"/><path d="${pth}" fill="none" stroke="${dk}" stroke-width="1.5" opacity="0.6"/>`;
      for (let k = 0; k < n; k++) { const p = zig[k], q = zig[k + 1], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], o = b.ax === 'x' ? [0, (k % 2 ? -1 : 1) * b.hw * 0.35] : [(k % 2 ? -1 : 1) * b.hw * 0.35, 0]; s += `<circle cx="${f(m[0] + o[0])}" cy="${f(m[1] + o[1])}" r="1.3" fill="${dk}" opacity="0.55"/>`; }
      w.onHead(s);
    } else if (d === 'wrap') {
      w.T = '';
      const r = c.gripR || 4.6, y0 = c.two ? -c.gripBack - 16 : 13, y1 = c.two ? 16 : Math.min(c.box.y0 - 2, 28), sp = [[0, y0], [0, y1]];
      if (y1 > y0 + 3) {
        w.shape(blob(tubePts(sp, () => r + 0.9, 0.3)), { m: [mixc(LEATHER, '#FFFFFF', 0.25), LEATHER, '#4A2C18'], decor: Array.from({ length: Math.floor((y1 - y0) / 4.2) }, (_, k) => `<path d="M ${f(-r - 2)} ${f(y0 + k * 4.2 + 1)} L ${f(r + 2)} ${f(y0 + k * 4.2 + 4.2)}" stroke="#3A2214" stroke-width="1.2" opacity="0.6"/>`).join('') });
      }
      const e = c.two ? [0, -c.gripBack - 18] : [0, y1]; // a loose end of the thong
      w.shape(blob(tubePts([[e[0] + 2, e[1]], [e[0] + 8, e[1] + 3 * (c.two ? -1 : 1)], [e[0] + 11, e[1] + 9 * (c.two ? -1 : 1)]], (t) => lerp(1.8, 1.3, t), 0.6)), { m: [mixc(LEATHER, '#FFFFFF', 0.25), LEATHER, '#4A2C18'] });
    } else if (d === 'gem') {
      const p = b.ax === 'x' ? [b.x, b.y] : [b.x, lerp(b.y0, b.y1, 0.5)];
      w.shape(circ(p[0], p[1], 6), { m: 'gold', dome: true });
      w.shape(`M ${f(p[0])} ${f(p[1] - 4.4)} L ${f(p[0] + 4)} ${f(p[1])} L ${f(p[0])} ${f(p[1] + 4.4)} L ${f(p[0] - 4)} ${f(p[1])} Z`, { m: ['#FF9C9C', '#D23A46', '#7E1626'], shadow: false });
      w.raw(`<path d="M ${f(p[0] - 1.6)} ${f(p[1] - 2.4)} L ${f(p[0])} ${f(p[1] - 3.4)} L ${f(p[0] + 0.6)} ${f(p[1] - 1)} Z" fill="#FFFFFF" opacity="0.8"/>`);
    }
  }
  w.T = '';
}

// ---------------------------------------------------------------- conditions
export const CONDITIONS = { sound: 'Sound', cracked: 'Cracked', splintered: 'Splintered', dented: 'Dented', bent: 'Bent', chipped: 'Chipped' };
function condition(w, c) {
  const b = c.box, R = rnd(c.seed || 3), hT = b.T || (c.bend && b.y0 >= c.bj - 12 ? `rotate(${c.bend} 0 ${c.bj})` : '');
  const at = (u, v) => (b.ax === 'x' ? [b.x + v * b.hl, b.y + u * b.hw] : [b.x + u * b.hw, lerp(b.y0, b.y1, (v + 1) / 2)]); // u -1..1 across, v -1..1 along
  if (c.cond === 'cracked') {
    const p = [at(-0.9, -0.1), at(-0.35, 0.05), at(0.05, -0.15), at(0.35, 0.15), at(0.7, 0.05)], q = [at(0.05, -0.15), at(0.2, -0.45)];
    const d = (pts) => 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ');
    w.T = hT; w.onHead(`<path d="${d(p)}" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.35" transform="translate(${f(w.L[0])} ${f(w.L[1])})"/><path d="${d(p)} ${d(q).replace('M', 'M')}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" opacity="0.75"/>`);
    const e = at(-1.05, -0.1); w.cuts.push([cpoly([[e[0] - 3, e[1] - 4], [e[0] + 4, e[1]], [e[0] - 3, e[1] + 4]]), hT]); w.T = '';
  } else if (c.cond === 'chipped') {
    w.T = hT; for (const [u, v] of [[1.05, 0.4], [-1.05, -0.3], [0.9, -0.7]]) { const e = at(u, v), s = 4 + R() * 2; w.cuts.push([cpoly([[e[0] - s, e[1] - s * 0.6], [e[0] + s * 0.4, e[1] - s], [e[0] + s, e[1] + s * 0.5], [e[0] - s * 0.3, e[1] + s]]), hT]); } w.T = '';
  } else if (c.cond === 'dented') {
    w.T = hT; let s = '';
    for (const [u, v, r] of [[1.12, 0.3, 6.4], [-1.1, -0.4, 5.4], [0.55, 1.06, 4.6]]) { const e = at(u, v); w.cuts.push([circ(e[0], e[1], r), hT]); }
    for (const [u, v, rx] of [[0.42, -0.42, 4.2], [-0.5, 0.62, 2.8]]) { const e = at(u, v); s += `<ellipse cx="${f(e[0])}" cy="${f(e[1])}" rx="${rx}" ry="${f(rx * 0.75)}" fill="${INK}" opacity="0.38"/><ellipse cx="${f(e[0] - w.L[0] * rx * 0.5)}" cy="${f(e[1] - w.L[1] * rx * 0.5)}" rx="${f(rx * 0.55)}" ry="${f(rx * 0.4)}" fill="#FFFFFF" opacity="0.4"/>`; }
    w.onHead(s); w.T = '';
  } else if (c.cond === 'splintered') {
    // a wooden head: the end split open, slivers standing out. A metal head: the haft splits just below it.
    const woodHead = !isMetal(c.m) && c.m !== 'stone';
    w.T = woodHead ? hT : '';
    if (woodHead && b.ax === 'y') {
      const y = b.y1, hw = b.hw * 0.9; w.cuts.push([cpoly([[-hw * 0.7, y + 6], [-hw * 0.35, y - b.hw * 0.7], [0, y - 2], [hw * 0.3, y - b.hw * 0.9], [hw * 0.75, y + 6]]), w.T]);
      const wc = MATERIALS[WOODS.has(c.m) ? c.m : 'wood'].c;
      for (const [x, a, l] of [[-0.45, 200, 12], [0.1, 168, 9], [0.55, 150, 13]]) { const p = [x * hw, y - b.hw * 0.5]; w.raw(`<path d="${poly([[p[0] - 1.6, p[1]], [p[0] + Math.sin(a * D2R) * l, p[1] - Math.cos(a * D2R) * l], [p[0] + 1.6, p[1]]])}" fill="${wc[0]}"/>`); }
      w.onHead(`<path d="M 0 ${f(y - 2)} L ${f(-1)} ${f(y - b.hw * 1.6)} L ${f(1.5)} ${f(y - b.hw * 2.4)}" fill="none" stroke="${INK}" stroke-width="1.8" opacity="0.65"/>`);
    } else {
      const y = (c.box.ax === 'x' ? b.y - b.hw - 4 : b.y0 - 6), r = c.gripR || 4.6;
      for (const [s, a, l] of [[-1, -60, 13], [1, 65, 12], [1, 115, 9], [-1, -120, 8]]) w.raw(`<path d="${poly([[s * r * 0.8, y - 2.6], [s * r * 0.8 + Math.sin(a * D2R) * l, y - Math.cos(a * D2R) * l], [s * r * 0.8, y + 2.6]])}" fill="${MATERIALS.wood.c[0]}"/>`);
      w.out.push(`<path d="M 0 ${f(y - 10)} L -1 ${f(y)} L 1 ${f(y + 6)}" fill="none" stroke="${INK}" stroke-width="1.6" opacity="0.65"/>`);
    }
    w.T = '';
  }
}

// ---------------------------------------------------------------- school touches: effects on the weapon, never a recolour
export const TOUCHES = { none: 'None', fire: 'Fire', holy: 'Holy', storm: 'Lightning', earth: 'Earth', frost: 'Frost' };
function touch(w, c) {
  const b = c.box, R = rnd(41), U = w.U, P = [-U[1], U[0]];
  const T = b.T || (c.bend && b.y0 >= c.bj - 12 ? `rotate(${c.bend} 0 ${c.bj})` : '');
  const cen = b.ax === 'x' ? [b.x, b.y] : [b.x, (b.y0 + b.y1) / 2], ra = b.ax === 'x' ? b.hl : (b.y1 - b.y0) / 2, rb = b.hw;
  // a point on the head's rim in screen direction ang (0 = up the screen)
  const rim = (ang, k = 1) => { const a = ang * D2R, dx = U[0] * Math.cos(a) + P[0] * Math.sin(a), dy = U[1] * Math.cos(a) + P[1] * Math.sin(a); const sx = b.ax === 'x' ? ra : rb, sy = b.ax === 'x' ? rb : ra; const t = 1 / Math.hypot(dx / sx, dy / sy); return [cen[0] + dx * t * k, cen[1] + dy * t * k]; };
  const up = (p, d) => [p[0] + U[0] * d, p[1] + U[1] * d], side = (p, d) => [p[0] + P[0] * d, p[1] + P[1] * d];
  const flame = (p, h, wd, c1, c2) => { // a teardrop flame standing up the screen from p
    const tip = up(side(p, (R() - 0.5) * 3), h), l = side(p, -wd), r = side(p, wd), m1 = up(side(p, -wd * 1.05), h * 0.35), m2 = up(side(p, wd * 1.05), h * 0.35);
    const d = `M ${f(l[0])} ${f(l[1])} C ${f(m1[0])} ${f(m1[1])} ${f(up(side(p, -wd * 0.4), h * 0.7)[0])} ${f(up(side(p, -wd * 0.4), h * 0.7)[1])} ${f(tip[0])} ${f(tip[1])} C ${f(up(side(p, wd * 0.5), h * 0.6)[0])} ${f(up(side(p, wd * 0.5), h * 0.6)[1])} ${f(m2[0])} ${f(m2[1])} ${f(r[0])} ${f(r[1])} Q ${f(up(p, -wd * 0.8)[0])} ${f(up(p, -wd * 0.8)[1])} ${f(l[0])} ${f(l[1])} Z`;
    return `<path d="${d}" fill="${c1}"/>` + (c2 ? (() => { const q = up(p, -1); const s2 = 0.55; const l2 = side(q, -wd * s2), r2 = side(q, wd * s2), t2 = up(q, h * 0.62); return `<path d="M ${f(l2[0])} ${f(l2[1])} Q ${f(up(side(q, -wd * s2), h * 0.4)[0])} ${f(up(side(q, -wd * s2), h * 0.4)[1])} ${f(t2[0])} ${f(t2[1])} Q ${f(up(side(q, wd * s2), h * 0.4)[0])} ${f(up(side(q, wd * s2), h * 0.4)[1])} ${f(r2[0])} ${f(r2[1])} Z" fill="${c2}"/>`; })() : '');
  };
  const star4 = (p, s, col, op = 1) => `<path d="M ${f(p[0])} ${f(p[1] - s)} Q ${f(p[0] + s * 0.18)} ${f(p[1] - s * 0.18)} ${f(p[0] + s)} ${f(p[1])} Q ${f(p[0] + s * 0.18)} ${f(p[1] + s * 0.18)} ${f(p[0])} ${f(p[1] + s)} Q ${f(p[0] - s * 0.18)} ${f(p[1] + s * 0.18)} ${f(p[0] - s)} ${f(p[1])} Q ${f(p[0] - s * 0.18)} ${f(p[1] - s * 0.18)} ${f(p[0])} ${f(p[1] - s)} Z" fill="${col}" opacity="${op}"/>`;
  let s = '', under = '';
  const gid = w.id('fx');
  if (c.touch === 'fire') {
    w.defs.push(`<radialGradient id="${gid}"><stop offset="0" stop-color="#FFB347" stop-opacity="0.55"/><stop offset="1" stop-color="#FF6A1A" stop-opacity="0"/></radialGradient>`);
    under += `<ellipse cx="${f(cen[0])}" cy="${f(cen[1])}" rx="${f((b.ax === 'x' ? ra : rb) + 14)}" ry="${f((b.ax === 'x' ? rb : ra) + 14)}" fill="url(#${gid})"/>`;
    for (const a of [-70, -38, -8, 22, 52, 80]) { const p = rim(a, 0.82); s += flame(p, 12 + R() * 9 - Math.abs(a) * 0.05, 4.2 + R() * 1.4, '#FF7A1F', '#FFD66B'); }
    for (let k = 0; k < 5; k++) { const p = rim(-80 + k * 40 + (R() - 0.5) * 20, 1.3 + R() * 0.35); s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(1.2 + R() * 1.3)}" fill="${k % 2 ? '#FFB13B' : '#FF6A1A'}"/>`; }
  } else if (c.touch === 'holy') {
    w.defs.push(`<radialGradient id="${gid}"><stop offset="0" stop-color="#FFF8D6" stop-opacity="0.6"/><stop offset="0.55" stop-color="#FFE38A" stop-opacity="0.3"/><stop offset="1" stop-color="#FFE38A" stop-opacity="0"/></radialGradient>`);
    under += `<ellipse cx="${f(cen[0])}" cy="${f(cen[1])}" rx="${f(rb * (b.ax === 'x' ? 1 : 1) + 18)}" ry="${f(ra + 18)}" fill="url(#${gid})" ${b.ax === 'x' ? `transform="rotate(90 ${f(cen[0])} ${f(cen[1])})"` : ''}/>`;
    s += w.head.map(([id, t]) => `<use href="#${id}"${t && t !== T ? ` transform="${t}"` : ''} fill="none" stroke="#FFE9A0" stroke-width="3.4" opacity="0.95"/><use href="#${id}"${t && t !== T ? ` transform="${t}"` : ''} fill="none" stroke="#FFFFFF" stroke-width="1.2"/>`).join(''); // a lit rim along the head's own edge
    for (const [a, k, sz] of [[-50, 1.45, 6.5], [35, 1.55, 5], [100, 1.4, 4], [-120, 1.35, 3.6], [170, 1.3, 3]]) s += star4(rim(a, k), sz, '#FFFFFF') + star4(rim(a, k), sz * 0.55, '#FFE38A');
    for (let k = 0; k < 4; k++) { const p = rim(-120 + k * 80 + R() * 30, 1.35 + R() * 0.3); s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(1.2 + R())}" fill="#FFF4C2"/>`; }
  } else if (c.touch === 'storm') {
    w.defs.push(`<radialGradient id="${gid}"><stop offset="0" stop-color="#BDEBFF" stop-opacity="0.45"/><stop offset="1" stop-color="#7CC8FF" stop-opacity="0"/></radialGradient>`);
    under += `<ellipse cx="${f(cen[0])}" cy="${f(cen[1])}" rx="${f((b.ax === 'x' ? ra : rb) + 12)}" ry="${f((b.ax === 'x' ? rb : ra) + 12)}" fill="url(#${gid})"/>`;
    for (const a of [-55, 40, 150]) {
      let p = rim(a, 0.85), pts = [p]; const dir = [(rim(a, 2)[0] - p[0]), (rim(a, 2)[1] - p[1])], dl = Math.hypot(...dir) || 1, nd = [dir[0] / dl, dir[1] / dl], pd = [-nd[1], nd[0]];
      for (let k = 1; k <= 4; k++) { p = [p[0] + nd[0] * 5.5 + pd[0] * (k % 2 ? 4.5 : -4.5), p[1] + nd[1] * 5.5 + pd[1] * (k % 2 ? 4.5 : -4.5)]; pts.push(p); }
      const d = 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ');
      s += `<path d="${d}" fill="none" stroke="#7CD3FF" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>`;
    }
    const arc = [rim(-150, 0.6), rim(-100, 0.2), rim(-40, 0.55), rim(10, 0.1), rim(70, 0.5)];
    s += `<path d="M ${arc.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ')}" fill="none" stroke="#E6F8FF" stroke-width="1.6" stroke-linejoin="round" opacity="0.9"/>`;
    for (let k = 0; k < 5; k++) { const p = rim(R() * 360, 1.25 + R() * 0.4); s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(1 + R() * 1.1)}" fill="#E6F8FF"/>`; }
  } else if (c.touch === 'earth') {
    const rock = (p, sz, a, col) => { const pts = Array.from({ length: 5 }, (_, i) => { const t = (i / 5) * Math.PI * 2 + a, k = 0.7 + R() * 0.5; return [p[0] + Math.cos(t) * sz * k, p[1] + Math.sin(t) * sz * k]; }); const lit = `M ${f(pts[0][0])} ${f(pts[0][1])} L ${f(pts[1][0])} ${f(pts[1][1])} L ${f(p[0])} ${f(p[1])} Z`; return `<path d="${poly(pts)}" fill="${col}"/><path d="${lit}" fill="#FFFFFF" opacity="0.22"/><path d="M ${f(pts[3][0])} ${f(pts[3][1])} L ${f(pts[4][0])} ${f(pts[4][1])} L ${f(p[0])} ${f(p[1])} Z" fill="${INK}" opacity="0.25"/>`; };
    for (const [a, k, sz] of [[-35, 0.92, 7], [40, 0.95, 6], [110, 0.9, 6.5], [175, 0.93, 5.5], [-110, 0.9, 6]]) { const p = rim(a + (R() - 0.5) * 16, k); s += rock(p, sz + R() * 1.5, R() * 6, a > 60 || a < -60 ? '#8E7A62' : '#A8977E'); }
    for (const sd of [-1, 1]) { const p = rim(sd * (50 + R() * 40), 1.45); s += rock(p, 2.2 + R(), R() * 6, '#9C8A70'); }
    for (let k = 0; k < 2; k++) { const p = side(rim(180, 1.15), (k ? 1 : -1) * (6 + R() * 6)); under += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(3.5 + R() * 2)}" fill="#C8B79A" opacity="0.45"/>`; }
  } else if (c.touch === 'frost') {
    for (const a of [-60, -20, 25, 70, 130, -130]) {
      const p = rim(a, 0.85), q = rim(a, 1.5 + R() * 0.25), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, pd = [-dy / l * 3.4, dx / l * 3.4];
      s += `<path d="${poly([[p[0] + pd[0], p[1] + pd[1]], q, [p[0] - pd[0], p[1] - pd[1]]])}" fill="#BFEFFF"/><path d="${poly([[p[0] + pd[0], p[1] + pd[1]], q, p])}" fill="#FFFFFF" opacity="0.8"/>`;
    }
    for (let k = 0; k < 3; k++) { const p = side(up(cen, -(ra * 0.6 + 4)), (k - 1) * rb * 0.7); s += `<path d="M ${f(p[0] - 1.8)} ${f(p[1])} L ${f(up(p, -6 - k * 2)[0])} ${f(up(p, -6 - k * 2)[1])} L ${f(p[0] + 1.8)} ${f(p[1])} Z" fill="#CFF3FF"/>`; }
    for (let k = 0; k < 4; k++) { const p = rim(-100 + k * 70 + R() * 30, 1.4 + R() * 0.3); s += star4(p, 2.4 + R() * 1.4, '#FFFFFF'); }
  }
  function down(p, d) { return [p[0] - U[0] * d, p[1] - U[1] * d]; }
  if (!s && !under) return;
  const g = (x) => (T ? `<g transform="${T}">${x}</g>` : x);
  w.over.push(`<g class="fx" data-fx="${c.touch}">${g((under ? `<g class="glow">${under}</g>` : '') + s)}</g>`); // glows and dust take no outline
}

// ---------------------------------------------------------------- the spec
export const BLUNT_DEFAULT = { family: 'club', grade: 2, material: null, haft: 'oak', condition: 'sound', decor: [], touch: 'none' };
export function bluntNormal(spec = {}) {
  const s = { ...BLUNT_DEFAULT, ...spec };
  if (!FAMILIES[s.family]) s.family = BLUNT_DEFAULT.family;
  const F = FAMILIES[s.family];
  s.grade = Math.max(0, Math.min(F.grades.length - 1, Math.round(+s.grade || 0)));
  s.mSet = !!(spec.material && MATERIALS[spec.material]);
  if (!MATERIALS[s.material]) s.material = F.grades[s.grade].base || F.base;
  if (!MATERIALS[s.haft]) s.haft = 'oak';
  if (!CONDITIONS[s.condition]) s.condition = 'sound';
  if (!TOUCHES[s.touch]) s.touch = 'none';
  s.decor = (Array.isArray(s.decor) ? s.decor : []).filter((d) => DECOR[d]);
  return s;
}
export const bluntKey = (spec) => { const s = bluntNormal(spec); return [s.family, s.grade, s.material, s.haft, s.condition, s.touch].join('.') + '.' + s.decor.join('+'); };
export function bluntName(spec) {
  const s = bluntNormal(spec), F = FAMILIES[s.family], g = F.grades[s.grade];
  const bits = []; if (s.condition !== 'sound') bits.push(CONDITIONS[s.condition].toLowerCase());
  if (s.mSet && s.material !== F.base) bits.push(MATERIALS[s.material].name.toLowerCase());
  let n = (bits.length ? bits.join(' ') + ' ' : '') + g.name.toLowerCase();
  if (s.decor.length) n += ' with ' + s.decor.map((d) => DECOR[d].toLowerCase()).join(' and ');
  if (s.touch !== 'none') n += ', ' + TOUCHES[s.touch].toLowerCase() + ' touch';
  return n.charAt(0).toUpperCase() + n.slice(1);
}
export const bluntCatalogue = () => Object.entries(FAMILIES).flatMap(([family, F]) => F.grades.map((g, grade) => ({ family, grade, name: g.name, note: g.note, two: !!F.two })));

// build the weapon at a screen angle: { defs, body (in the weapon's frame), sil (its shapes, for clips), two, grips, D }
export function bluntParts(spec, ang = 44, pre = 'bw', held = false) {
  const s = bluntNormal(spec), F = FAMILIES[s.family], w = new W(pre, ang);
  w.held = held; w.two = !!F.two;
  const c = { held, m: s.material, mSet: s.mSet, haft: s.haft, cond: s.condition, touch: s.touch, two: !!F.two, gripBack: 32, gripR: 4.6, bj: undefined, bend: 0, seed: s.grade * 7 + 3 };
  if (s.condition === 'bent') c.bend = -20;
  // a first dry run to learn where the family kinks (c.bj), so the bend is drawn from the start
  if (c.bend) { const dry = new W(pre + 'x', ang), dc = { ...c, bend: 0 }; F.grades[s.grade].draw(dry, dc); c.bj = dc.bj > 900 ? dc.bj : Math.min(dc.bj, Math.max(14, dc.box.y0 - 14)); }
  F.grades[s.grade].draw(w, c);
  if (s.decor.length) decorate(w, c, s.decor);
  if (s.condition !== 'sound' && s.condition !== 'bent') condition(w, c);
  if (s.touch !== 'none') touch(w, c);
  return { defs: w.defs, body: w.wrap(), sil: w.sil, two: c.two, grips: c.two ? [0, -c.gripBack] : [0], D: w.D, box: c.box, spec: s };
}

// the fist(s) round the grip, in the weapon's frame, with their shadow on the weapon
function fists(P, pre, hand = 'url(#gHand)') {
  const cid = pre + 'fc';
  let s = `<clipPath id="${cid}">${P.sil.map(([id, t]) => `<use href="#${id}"${t ? ` transform="${t}"` : ''}/>`).join('')}</clipPath>`;
  const defs = [s.replace(/^/, '')]; let out = '';
  P.grips.forEach((y, i) => {
    const T = `translate(0 ${y})${i ? ' scale(-1 1)' : ''}`;
    out += `<g clip-path="url(#${cid})"><path d="${FIST_R}" transform="translate(${f(P.D[0] * 0.9)} ${f(P.D[1] * 0.9)}) ${T}" fill="${INK}" opacity="0.3"/></g><path d="${FIST_R}" transform="${T}" fill="${hand}"/>`;
  });
  return { defs, out };
}

// the weapon alone, large, head up and to the right, on nothing (the board puts a floor under it)
export function bluntSvg(spec, o = {}) {
  const ang = 225, P = bluntParts(spec, ang, 'bs');
  const b = P.box, yb = P.two ? -102 : -56, pad = 14, pts = [[0, yb]];
  if (b.ax === 'x') for (const sx of [-1, 1]) for (const sy of [-1, 1]) pts.push([b.x + sx * (b.hl + pad), b.y + sy * (b.hw + pad)]);
  else for (const sx of [-1, 1]) for (const y of [b.y0, b.y1 + pad]) pts.push([b.x + sx * (b.hw + pad), y]);
  const wp = pts.map((q) => rot(q, ang)), xs = wp.map((q) => q[0]), ys = wp.map((q) => q[1]);
  const W0 = Math.max(...xs) - Math.min(...xs), H0 = Math.max(...ys) - Math.min(...ys), cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  const k = o.scale || Math.min(1.9, 200 / W0, 200 / H0), T = `translate(100 100) scale(${f(k)}) translate(${f(-cx)} ${f(-cy)}) rotate(${ang})`;
  const floor = `<g class="floor" transform="translate(0 7)" opacity="0.22">${P.sil.map(([id, t]) => `<use href="#${id}" transform="${T}${t ? ' ' + t : ''}" fill="${INK}"/>`).join('')}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- BLUNT WEAPON (round 24, lane a24-blunt; made by js/gear-blunt.js): ${bluntName(spec)}. Alone, head up and to the right; no outline in the file. -->\n<defs>\n${P.defs.join('\n')}\n</defs>\n${floor}\n<g id="sprite">\n<g transform="${T}">${P.body}</g>\n</g>\n</svg>\n`;
}

// a plain person (folkSvg output) holding the weapon. One-handers: in the right fist, drawn before #body (the haft
// runs under the shoulder; only the fist and the head show). Two-handers: both fists in front, over the body.
export function bluntHeld(folkSvgText, spec) {
  const svg = folkSvgText, P0 = bluntNormal(spec), two = !!FAMILIES[P0.family].two;
  const iBody = svg.indexOf('<g id="body"'), iL = svg.indexOf('<g id="arm-l"'), iR = svg.indexOf('<g id="arm-r"'), iEnd = svg.lastIndexOf('</g>\n</svg>');
  const armR = svg.slice(iR, iEnd), armL = svg.slice(iL, iR);
  const hand = (grp) => { const m = grp.match(/transform="translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)" fill="url\(#gHand\)"/); return m ? [+m[1], +m[2], +m[3]] : null; };
  const open = (grp) => grp.match(/^<g [^>]*>/)[0].replace(/<!--.*$/, '');
  const gT = (open(armR).match(/ transform="([^"]+)"/) || [])[1] || '';
  const hr = hand(armR) || [151, 143, -6];
  const bodyOpen = svg.slice(iBody).match(/^<g [^>]*>(<!--[^>]*-->)?/)[0];
  const sh = (svg.slice(iBody).match(/<use href="#(s\d+)"/) || [])[1], head = (svg.match(/<use href="#(s\d+)"[^>]*fill="url\(#g(?:Face|Bald)\)"/) || [])[1];
  let place, ang;
  if (two) { ang = 68; place = [92, 156]; } else { // turned further across the body only as far as a long weapon needs to stay in the box
    place = [hr[0] + 1, hr[1] + 1]; const dry = bluntParts(spec, 44, 'bd', true), reach = dry.box.y1 + 6, room = 206 - place[1];
    ang = reach * Math.cos(44 * D2R) > room ? Math.min(60, Math.acos(room / reach) / D2R) : 44; }
  const P = bluntParts(spec, ang, 'bh', true), Tw = `translate(${f(place[0])} ${f(place[1])}) rotate(${ang})`;
  const F = fists(P, 'bh');
  const wpn = `<g transform="${Tw}"><!-- ${bluntName(spec)} -->${P.body}${F.out}</g>`;
  const defs = [...P.defs, ...F.defs];
  let out;
  if (!two) {
    defs.push(`<clipPath id="bhWpn">${P.sil.map(([id, t]) => `<use href="#${id}" transform="${Tw}${t ? ' ' + t : ''}"/>`).join('')}</clipPath>`);
    const shade = `<!-- shadow of the body on the weapon where it comes out from under it --><g clip-path="url(#bhWpn)">${[sh, head].filter(Boolean).map((id) => `<use href="#${id}" transform="translate(0 5)" fill="${INK}" opacity="0.32"/>`).join('')}</g>`;
    const newR = `${open(armR).replace(/data-pivot="[^"]*"/, (m) => m)}<!-- ${bluntName(spec)}, held low: the haft passes under the shoulder and the head comes out past the front of the body; only the fist shows at the body's edge -->${wpn}</g>\n`;
    const body = svg.slice(iBody, iL).replace(bodyOpen, bodyOpen + shade);
    out = svg.slice(0, iBody) + newR + body + armL + '</g>\n</svg>\n';
  } else {
    defs.push(`<clipPath id="bhBody">${[sh, head].filter(Boolean).map((id) => `<use href="#${id}"/>`).join('')}</clipPath>`);
    const cast = `<g clip-path="url(#bhBody)"><g transform="translate(0 5)" opacity="0.3">${P.sil.map(([id, t]) => `<use href="#${id}" transform="${Tw}${t ? ' ' + t : ''}" fill="${INK}"/>`).join('')}</g></g>`;
    const newL = `${open(armL)}<!-- both hands are on the weapon (arm-r) --></g>\n`;
    const newR = `${open(armR)}<!-- ${bluntName(spec)}, two hands: both fists wrap the haft in front; the head comes forward past the chin -->${cast}${wpn}</g>\n`;
    out = svg.slice(0, iL) + newL + newR + '</g>\n</svg>\n';
  }
  void gT;
  return out.replace('<defs>\n', '<defs>\n' + defs.join('\n') + '\n');
}
