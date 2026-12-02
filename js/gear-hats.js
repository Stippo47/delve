// Headwear (round 24, lane a24-hats). The designer: "Get agents to make BUNCH OF ASSETS. Trying as hard to stay with
// the stuff we have now." This lane: everything worn on the head, for the planned unit creator's head slot
// (docs/creator22.md, creator22b.md: "a grade step changes a shape seen from above; colour never counts").
//
// Built in code from a spec, like js/folk.js builds people:
//   { item, mat, grade 0..3, cond, deco: [...], col, col2, trim }
// item: a key of HEADWEAR; mat: a key of MATS (each item lists the ones it takes); grade: 0 crude, 1 plain, 2 fine,
// 3 grand (every step changes the outline seen from above); cond: none | dented | torn | patched | cracked; deco: extra
// pieces (band, feather, plume, gem, studs, horns, wings, flowers); col / col2: the main and second colour of cloth
// pieces; trim: the metal of small fittings (gold, silver, copper, iron).
//
// hatSvg(spec): the piece alone, in a hero-style file (220 box, centre 100,100, front = +y, no outline: js/parts.js adds
// it). wearHat(folkSvgText, spec): the folk figure from js/folk.js with the piece on its head. The piece's shapes go at
// the end of the figure's #body (over the head and hair); a few go under the head (a hood's back, a hat's tails). Hair
// that the piece would press down is cut away where it would stick out above the piece, so what pokes out is what
// should: side locks, braids, a fringe under a brim, a tail at the back. Crowns, circlets, bands and masks leave the hair
// as it is. Nothing here touches folk.js.
//
// Drawn the heroes' way (tools/art-heroart/A2/lib.py, as folk.js ports it): soft top-left-lit fills, a darker right
// side, metal split light/dark on the centre line (the Warhelm's helm), contact shadows cast down onto what is under.
// Brimmed hats use the Haymaker's straw hat frame (brim centre 100,68, a 2:3 ellipse; the designer: "use farmers as
// base"); helms use the Warhelm / Valkyrie / Samurai / Gladiator bowls; the hood is the Archer's.

import { shade, light } from './folk.js';

// ---------------------------------------------------------------- small geometry (as folk.js; closed paths clockwise)
const f = (v) => String(Math.round(v * 10) / 10);
const circ = (cx, cy, r) => `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)} Z`;
const ell = (cx, cy, rx, ry) => `M ${f(cx - rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)} Z`;
function rr(cx, cy, w, h, r) {
  const x = cx - w / 2, y = cy - h / 2; r = Math.min(r, w / 2, h / 2);
  return `M ${f(x + r)} ${f(y)} H ${f(x + w - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)} V ${f(y + h - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)} H ${f(x + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)} V ${f(y + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)} Z`;
}
const area = (pts) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a; };
const cw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts); // clockwise on screen (y down)
const poly = (pts) => 'M ' + cw(pts).map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
function blob(pts, t = 1) {
  pts = cw(pts); const n = pts.length; let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
const mir = (pts, cx = 100) => pts.map(([x, y]) => [2 * cx - x, y]);
const sym = (half, cx = 100) => half.concat(mir(half.slice().reverse(), cx)); // left half top to bottom -> whole
const circles = (cs) => cs.map(([x, y, r]) => circ(x, y, r)).join(' ');
const qcurve = (p0, p1, p2, n = 9) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]]; });
function ribbon(spine, wAt, t = 0.85) { // a strip along a spine, half-width wAt(t)
  const n = spine.length, L = [], R = [];
  spine.forEach(([x, y], i) => {
    const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, n - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = wAt(i / (n - 1)); L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]);
  });
  return blob(L.concat(R.reverse()), t);
}
const band = (spine, w) => ribbon(spine, () => w);
const rot = (pts, cx, cy, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };
const ellPts = (cx, cy, rx, ry, a0 = 0, a1 = 360, n = 24) => Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * i / (n - (a1 - a0 >= 360 ? 0 : 1))) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const frame = (x, y, a, s = 1) => `translate(${f(x)} ${f(y)}) rotate(${f(a)})${s !== 1 ? ` scale(${f(s)})` : ''}`;
// a small steady dice (mulberry32), so a ragged edge is the same every time
function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// The Haymaker's frame: a brim is a 2:3 ellipse round (100,68); what stands on it rises straight up the picture.
const BY = 68, FL = 0.667;
// a solid of revolution seen from the front-top: every ring of the profile is an ellipse, the union of them is its outline
// prof: [[radius, height], ...] bottom to top; o: cy (the ring centre at height 0), flat (ellipse ry/rx), rise (picture
// units per unit of height), sx (stretch across)
function lathe(prof, o = {}) {
  const { cx = 100, cy = BY, flat = FL, rise = 1, step = 1.2, sx = 1 } = o, rings = [];
  for (let i = 0; i < prof.length - 1; i++) {
    const [r0, z0] = prof[i], [r1, z1] = prof[i + 1], n = Math.max(1, Math.ceil(Math.hypot(r1 - r0, z1 - z0) / step));
    for (let k = 0; k < n; k++) { const t = k / n; rings.push([r0 + (r1 - r0) * t, z0 + (z1 - z0) * t]); }
  }
  rings.push(prof[prof.length - 1]);
  return rings.filter(([r]) => r > 0.4).map(([r, z]) => ell(cx, cy - z * rise, r * sx, r * flat)).join(' ');
}
const ring = (r, z, o = {}) => ell(o.cx ?? 100, (o.cy ?? BY) - z * (o.rise ?? 1), r * (o.sx ?? 1), r * (o.flat ?? FL));
// a ragged / torn outline: the guide ellipse with notches
function ragged(cx, cy, rx, ry, n, depth, seed, a0 = 0, a1 = 360) {
  const r = dice(seed), pts = [];
  for (let i = 0; i < n; i++) {
    const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180, a2 = (a0 + (a1 - a0) * (i + 0.5) / n) * Math.PI / 180, k = 1 - depth * (0.6 + 0.8 * r());
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)], [cx + rx * k * Math.cos(a2), cy + ry * k * Math.sin(a2)]);
  }
  return pts;
}
// fur: a lobed edge round a guide ellipse
const furRim = (cx, cy, rx, ry, n, r, a0 = 0, a1 = 360) => circles(ellPts(cx, cy, rx, ry, a0, a1, n).map(([x, y], i) => [x, y, r * (0.86 + 0.28 * ((i * 7) % 5) / 4)]));

// ---------------------------------------------------------------- materials and colours
export const MATS = {
  straw: { name: 'Straw', c: '#ECC56A' }, reed: { name: 'Reed', c: '#C9B27A' }, felt: { name: 'Felt', c: '#7B5B45', dye: true }, cloth: { name: 'Cloth', c: '#C6AD82', dye: true },
  wool: { name: 'Wool', c: '#8E8D93', dye: true }, linen: { name: 'Linen', c: '#DCCFAC', dye: true }, silk: { name: 'Silk', c: '#B8423A', dye: true }, velvet: { name: 'Velvet', c: '#7A2F4A', dye: true },
  leather: { name: 'Leather', c: '#9A6238' }, hide: { name: 'Hide', c: '#B98D5E' }, fur: { name: 'Fur', c: '#8C6B4F', fur: true }, whitefur: { name: 'White fur', c: '#E8E2D6', fur: true },
  iron: { name: 'Iron', c: '#A8AFBB', metal: true }, steel: { name: 'Steel', c: '#CBD2DC', metal: true }, blackiron: { name: 'Black iron', c: '#5D6170', metal: true },
  bronze: { name: 'Bronze', c: '#C98A3E', metal: true }, copper: { name: 'Copper', c: '#CF8148', metal: true }, gold: { name: 'Gold', c: '#F0B43C', metal: true }, silver: { name: 'Silver', c: '#D6DBE3', metal: true },
  bone: { name: 'Bone', c: '#E4D6B2' }, wood: { name: 'Wood', c: '#B57944' }, lacquer: { name: 'Lacquer', c: '#3A3340' }, leaf: { name: 'Leaves', c: '#6FA24E' },
};
export const DYES = { // cloth colours, the heroes' mid tones (the round 20 colour picker can tint any of them)
  oat: '#C6AD82', flax: '#DCCFAC', brown: '#7B5B45', grey: '#8E8D93', black: '#3B3542', white: '#E9E4DA', red: '#B8423A', crimson: '#8E2A33',
  orange: '#D8742F', yellow: '#E7B53E', green: '#4E8A4A', moss: '#7F8E5A', teal: '#2E8C86', blue: '#3F5FA0', woad: '#7188A6', purple: '#6B3F94', plum: '#8C6883', pink: '#D98BA0',
};
export const TRIMS = { gold: ['#F2B53A', '#FFF1B8'], silver: ['#CCD2DB', '#FFFFFF'], copper: ['#CF8148', '#FFD9B0'], iron: ['#9AA1AD', '#E8ECF2'], bronze: ['#C98A3E', '#F6D9A8'] };
const GEMS = { red: '#C63B45', blue: '#3D7BD9', green: '#3FA76A', teal: '#3FA7A0', purple: '#8A4FC9' };
export const GRADES = ['Crude', 'Plain', 'Fine', 'Grand'];
export const CONDS = { none: 'As made', dented: 'Dented', torn: 'Torn', patched: 'Patched', cracked: 'Cracked' };
export const DECOS = { band: 'Band', feather: 'Feather', plume: 'Plume', gem: 'Gem', studs: 'Studs', horns: 'Horns', wings: 'Wings', flowers: 'Flowers' };
const INK = '#2B2230';
const hxl = (c) => { const v = c.replace('#', ''); return (0.3 * parseInt(v.slice(0, 2), 16) + 0.59 * parseInt(v.slice(2, 4), 16) + 0.11 * parseInt(v.slice(4, 6), 16)) / 255; };

// ---------------------------------------------------------------- the piece builder (lib.py's Sprite, with its own ids)
class HS {
  constructor(pre, under = []) { Object.assign(this, { pre, under, defs: [], out: { under: [], over: [] }, L: 'over', shapes: [], n: 0, cache: new Map(), ids: {}, hair: { line: 96, keep: '', up: false } }); }
  id(k) { return `${this.pre}${k}${++this.n}`; }
  grad(c, kind) {
    const key = c + kind; if (this.cache.has(key)) return this.cache.get(key);
    const i = this.id('g');
    if (kind === 'fill') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.1)}"/><stop offset="1" stop-color="${shade(c, 0.86)}"/></linearGradient>`);
    else if (kind === 'side') { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" x1="0.45" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.42"/></linearGradient>`); }
    else if (kind === 'metal') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.08)}"/><stop offset="1" stop-color="${shade(c, 0.84)}"/></linearGradient>`);
    this.cache.set(key, i); return i;
  }
  raw(s) { this.out[this.L].push(s); }
  // o: color | fill; shadow (how far the contact shadow falls; 0 none); on (names of shapes it may fall on; default all
  // before it, the figure's too); side (darker right side); split (metal: the right half darker on the centre line);
  // decor (drawn clipped inside); cut (paths cut out of the shape, for tears, dents, chips); name; T; rule; catch
  shape(d, o = {}) {
    const { color = null, fill = null, T = '', shadow = 4, sop = 0.3, decor = '', on = null, rule = null, name = null, cut = '', split = false } = o;
    const side = o.side ?? !split, sid = this.id('s'), tr = T ? ` transform="${T}"` : '', fr = rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : '';
    let ca = '';
    if (cut) { const k = this.id('k'); this.defs.push(`<clipPath id="${k}"><path d="M -80 -80 H 300 V 300 H -80 Z ${cut}" clip-rule="evenodd"/></clipPath>`); ca = ` clip-path="url(#${k})"`; }
    this.defs.push(`<path id="${sid}" d="${d}"${fr}${ca}/>`);
    let s = '';
    const under = on ? on.map((nm) => (this.ids[nm] ? [this.ids[nm][0], this.ids[nm][1]] : null)).filter(Boolean) : this.under.map((u) => [u, '']).concat(this.shapes);
    if (shadow && under.length) {
      const u = this.id('u');
      this.defs.push(`<clipPath id="${u}">${under.map(([id, t]) => `<use href="#${id}"${t ? ` transform="${t}"` : ''}/>`).join('')}</clipPath>`);
      s += `<g clip-path="url(#${u})"><use href="#${sid}" transform="translate(0 ${shadow}) ${T}" fill="${INK}" opacity="${sop}"/></g>`;
    }
    s += `<use href="#${sid}"${tr} fill="${fill || `url(#${this.grad(color, split ? 'metal' : 'fill')})`}"/>`;
    if (side && color) s += `<use href="#${sid}"${tr} fill="url(#${this.grad(color, 'side')})"/>`;
    let dec = decor;
    if (split && color) dec = `<rect x="${f(o.splitX ?? 100)}" y="-40" width="260" height="300" fill="${shade(color, 0.5, 1.1)}" opacity="0.3"/>` + dec;
    if (dec) { const c = this.id('c'); this.defs.push(`<clipPath id="${c}"><use href="#${sid}"${tr}/></clipPath>`); s += `<g clip-path="url(#${c})">${T ? `<g transform="${T}">${dec}</g>` : dec}</g>`; }
    if (o.catch !== false) this.shapes.push([sid, T]);
    if (name) this.ids[name] = [sid, T];
    this.raw(s);
    return sid;
  }
  mask(d) { const m = this.id('m'); this.defs.push(`<mask id="${m}" maskUnits="userSpaceOnUse" x="-80" y="-80" width="380" height="380"><rect x="-80" y="-80" width="380" height="380" fill="white"/><path d="${d}" fill="black"/></mask>`); return m; }
}
const dash = (x, y, a, len, col, w = 2.4, op = 0.8) => { const r = a * Math.PI / 180, dx = Math.cos(r) * len / 2, dy = Math.sin(r) * len / 2; return `<path d="M ${f(x - dx)} ${f(y - dy)} L ${f(x + dx)} ${f(y + dy)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`; };
const stroke = (d, col, w, op = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
// the metal's light strip just left of the centre line (the Warhelm's)
const midStrip = (y0, y1, w = 7, op = 0.55) => `<rect x="${f(100 - w)}" y="${f(y0)}" width="${f(w)}" height="${f(y1 - y0)}" rx="${f(w / 2)}" fill="#FFFFFF" opacity="${op}"/>`;

// ---------------------------------------------------------------- shared pieces (used by many items)
// the spec's colours: main (m), second (c2), fittings (t, tg)
function paints(s, item) {
  const M = MATS[s.mat];
  const m = M.dye && s.col ? (DYES[s.col] || s.col) : M.c;
  const c2 = s.col2 ? (DYES[s.col2] || s.col2) : (item.col2 || '#B8423A');
  const [t, tg] = TRIMS[s.trim] || TRIMS.gold;
  return { m, c2, t, tg, metal: !!M.metal, fur: !!M.fur, mat: s.mat };
}
// a gem: a soft round stone with a glint (the folk circlet's)
function gem(H, x, y, r, col = GEMS.red, o = {}) { H.shape(circ(x, y, r), { color: col, shadow: 1.6, decor: `<circle cx="${f(x - r * 0.35)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.32)}" fill="#FFFFFF" opacity="0.85"/>`, ...o }); }
function gemSetting(H, P, x, y, r, col) { H.shape(circ(x, y, r + 2.6), { color: P.t, shadow: 1.6 }); gem(H, x, y, r, col); }
// a feather: a long soft vane with its quill, lying from (x,y) toward angle a (degrees, 0 = right), length L
function feather(H, x, y, a, L, col, o = {}) {
  const w = o.w ?? L * 0.17, curl = o.curl ?? 0.12, pts = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([t * L, Math.sin(t * Math.PI) * curl * L * t]); }
  const half = (s) => pts.map(([px, py], i) => { const t = i / 10; return [px, py + s * w * Math.sin(Math.PI * Math.min(1, t * 1.08)) * (t < 0.2 ? t / 0.2 : 1)]; });
  const outline = half(-1).concat(half(1).reverse());
  const T = frame(x, y, a);
  H.shape(blob(outline, 0.9), { color: col, T, shadow: 3, decor: o.notch ? '' : '' , cut: o.ragged ? poly([[L * 0.55, -w * 1.3], [L * 0.62, -w * 0.3], [L * 0.68, -w * 1.3]]) : '' });
  H.raw(`<path d="M 0 0 Q ${f(L * 0.5)} ${f(curl * L * 0.45)} ${f(L * 0.96)} ${f(curl * L * 0.92)}" transform="${T}" fill="none" stroke="${shade(col, 0.62)}" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>`);
}
// a plume: a soft crest of lobes along a spine (the Gladiator's crest, made of tufts)
function plume(H, spine, w, col, o = {}) {
  const pts = spine, cs = pts.map(([x, y], i) => [x, y, w * (o.taper ? 1 - 0.45 * i / (pts.length - 1) : 1) * (0.92 + 0.16 * (i % 2))]);
  H.shape(circles(cs), { color: col, shadow: o.shadow ?? 4, name: o.name });
}
// rivets/studs along points
function studs(H, P, pts, r = 2.6) { H.shape(circles(pts.map(([x, y]) => [x, y, r])), { color: P.t, shadow: 1.5, decor: pts.map(([x, y]) => `<circle cx="${f(x - r * 0.35)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.38)}" fill="${P.tg}" opacity="0.9"/>`).join('') }); }
// horns out from under a helm's sides: grade-free shapes picked by size (s: 0 nubs .. 3 great curled)
function horns(H, P, size = 1, col = '#E4D6B2', at = [58, 70]) {
  const [ax, ay] = at;
  for (const sd of [-1, 1]) {
    let pts;
    if (size === 0) pts = [[ax + 4, ay + 6], [ax - 10, ay - 4], [ax - 12, ay - 16], [ax - 2, ay - 8], [ax + 6, ay - 6]];
    else if (size === 1) pts = [[ax + 2, ay + 14], [ax - 28, ay + 8], [ax - 34, ay - 16], [ax - 16, ay - 50], [ax - 20, ay - 28], [ax - 10, ay - 10], [ax + 4, ay - 8]]; // the Warhelm's, as points
    else if (size === 2) pts = [[ax + 2, ay + 14], [ax - 30, ay + 14], [ax - 46, ay - 8], [ax - 38, ay - 34], [ax - 18, ay - 36], [ax - 12, ay - 24], [ax - 26, ay - 20], [ax - 26, ay - 4], [ax - 12, ay + 0], [ax + 4, ay - 8]]; // a ram's curl
    else pts = [[ax + 2, ay + 14], [ax - 34, ay + 10], [ax - 52, ay - 18], [ax - 50, ay - 52], [ax - 38, ay - 66], [ax - 40, ay - 44], [ax - 32, ay - 22], [ax - 12, ay - 8], [ax + 4, ay - 8]]; // great swept horns
    const p = sd < 0 ? pts : mir(pts);
    H.shape(blob(p, 0.92), { color: col, shadow: 3, decor: size >= 1 ? [0.3, 0.5, 0.7].map((t) => { const q = p[Math.floor(t * (p.length - 1))]; return dash(q[0], q[1], sd * 40, 9, shade(col, 0.7), 2.2, 0.5); }).join('') : '' });
  }
}
// wings at the temples (the Valkyrie's): size 0 tufts .. 3 great
function wings(H, P, size = 1, col = '#F2EADA', y0 = 78) {
  const S = [0.55, 0.85, 1.12, 1.35][size];
  for (const sd of [-1, 1]) {
    const base = [[0, 0], [-10, -6], [-26, -30], [-30, -56], [-20, -50], [-18, -38], [-8, -46], [-4, -30], [6, -36], [4, -12]].map(([x, y]) => [x * S, y * S]);
    const pts = rot(base, 0, 0, -18).map(([x, y]) => [100 + sd * (54 - x), y0 + y]);
    H.shape(blob(sd < 0 ? pts : mir(mir(pts)), 0.8), { color: col, shadow: 3 });
  }
}
// flowers: a few round blooms with a dot in the middle
function flowers(H, P, spots, cols = ['#F2F0EA', '#E7B53E', '#D98BA0', '#7FA3D9']) {
  spots.forEach(([x, y, r], i) => {
    const c = cols[i % cols.length], pet = Array.from({ length: 5 }, (_, k) => { const a = (k * 72 - 90 + i * 17) * Math.PI / 180; return [x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.55]; });
    H.shape(circles(pet), { color: c, shadow: 2 });
    H.shape(circ(x, y, r * 0.36), { color: '#E7A93A', shadow: 1, side: false });
  });
}
// a patch: a raised square of another cloth with stitch ticks at its corners (folk's)
function patchDecor(x, y, w, h, a, c) {
  return `<g transform="${frame(x, y, a)}"><path d="${rr(0, 2, w, h, 3)}" fill="${INK}" opacity="0.25"/><path d="${rr(0, 0, w, h, 3)}" fill="${c}"/>${dash(-w / 2 + 1, -h / 2 + 1, 45, 5, shade(c, 0.5), 2.2, 0.9)}${dash(w / 2 - 1, -h / 2 + 1, -45, 5, shade(c, 0.5), 2.2, 0.9)}${dash(w / 2 - 1, h / 2 - 1, 45, 5, shade(c, 0.5), 2.2, 0.9)}${dash(-w / 2 + 1, h / 2 - 1, -45, 5, shade(c, 0.5), 2.2, 0.9)}</g>`;
}
// a crack: a jagged dark line (a thin shape, not a stroke round anything)
const crackDecor = (x, y, a, L, col) => { const pts = [[0, 0], [L * 0.25, 3], [L * 0.45, -2.5], [L * 0.7, 2.5], [L, -1]]; return `<g transform="${frame(x, y, a)}">${stroke('M ' + pts.map(([px, py]) => `${f(px)} ${f(py)}`).join(' L '), shade(col, 0.35), 2.4, 0.85)}${stroke(`M ${f(L * 0.45)} -2.5 L ${f(L * 0.55)} -9`, shade(col, 0.35), 1.8, 0.8)}</g>`; };
// a dent: a dark hollow with a lit lower lip
const dentDecor = (x, y, r, col) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 0.7)}" fill="${shade(col, 0.45, 1.1)}" opacity="0.45"/><path d="M ${f(x - r * 0.9)} ${f(y + r * 0.2)} Q ${f(x)} ${f(y + r * 0.95)} ${f(x + r * 0.9)} ${f(y + r * 0.2)}" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.45" stroke-linecap="round"/>`;
// the condition on the main shell: c = { at: [x, y] a spot on the shell, edge: [x, y, angle] a point on its outline facing out }
function condOf(s, P, c) {
  const out = { cut: '', decor: '' }, [x, y] = c.at, [ex, ey, ea] = c.edge || [x, y, -90];
  if (s.cond === 'dented') { const a = ea * Math.PI / 180, nx = Math.cos(a), ny = Math.sin(a); out.cut = circ(ex + nx * 5, ey + ny * 5, 12); out.decor = dentDecor(ex - nx * 9, ey - ny * 9, 12, P.m) + dentDecor(x, y, 8, P.m); }
  if (s.cond === 'cracked') { out.decor = crackDecor(x - 12, y - 4, 28, 30, P.m); const a = ea * Math.PI / 180; out.cut = poly([[ex + Math.cos(a) * 6 - Math.sin(a) * 7, ey + Math.sin(a) * 6 + Math.cos(a) * 7], [ex - Math.cos(a) * 7, ey - Math.sin(a) * 7], [ex + Math.cos(a) * 6 + Math.sin(a) * 7, ey + Math.sin(a) * 6 - Math.cos(a) * 7]]); }
  if (s.cond === 'torn') { const a = ea * Math.PI / 180, nx = Math.cos(a), ny = Math.sin(a), tx = -ny, ty = nx; out.cut = poly([[ex + nx * 6 + tx * 9, ey + ny * 6 + ty * 9], [ex - nx * 14 + tx * 2, ey - ny * 14 + ty * 2], [ex - nx * 6 - tx * 3, ey - ny * 6 - ty * 3], [ex - nx * 12 - tx * 9, ey - ny * 12 - ty * 9], [ex + nx * 6 - tx * 12, ey + ny * 6 - ty * 12]]); }
  if (s.cond === 'patched') { const lum = hxl(P.m); out.decor = patchDecor(x, y, 21, 18, -14, P.metal ? light(P.m, 1.1) : lum < 0.42 ? '#C6AD82' : lum > 0.62 ? '#9B7250' : '#7188A6') + (P.metal ? [[-8, -7], [8, -7], [8, 7], [-8, 7]].map(([dx, dy]) => `<circle cx="${f(x + dx)}" cy="${f(y + dy)}" r="1.8" fill="${shade(P.m, 0.5)}"/>`).join('') : ''); }
  return out;
}

// ---------------------------------------------------------------- the items
// Every item: name, group (hat | hood | helm | crown | band | mask), mats (the first is the default), deco (what extras
// it takes), grades (what each step is called), hair (how the hair sits under it), build(H, s, P).
// hair: line = hair (not tails) above this y is pressed under the piece and cut where it sticks out; keep = a region
// where hair still shows (a hood's face opening); up = the hair is left as it is.
const BRIM_HAIR = { line: 84 };
export const HEADWEAR = {};
const def = (key, o) => { HEADWEAR[key] = { key, deco: [], cond: ['none', 'torn', 'patched'], ...o }; };

// --- brimmed hats on the Haymaker's frame ------------------------------------------------------------------------------
// the crown of a brimmed hat: rings from h0 to the top; returns the outline, and the band's outline (rings b0..b1)
function crownOf(r, h0, h, shape = 'round', o = {}) {
  let prof;
  if (shape === 'round') prof = [[r, h0], [r, h0 + 4], [r * 0.9, h0 + (h - h0) * 0.45], [r * 0.68, h - 3], [r * 0.34, h - 0.5], [0, h]];
  else if (shape === 'flat') prof = [[r, h0], [r * 0.98, h - 3], [r * 0.9, h], [0, h]]; // a flat top (pork pie, top hat)
  else if (shape === 'cone') prof = [[r, h0], [r * 0.82, h0 + (h - h0) * 0.25], [r * 0.12, h - 2], [0, h]];
  else if (shape === 'pinch') prof = [[r, h0], [r * 0.96, h0 + (h - h0) * 0.5], [r * 0.78, h - 3], [r * 0.5, h], [0, h - 2]];
  return lathe(prof, o);
}
const crownBand = (r, b0, b1, o = {}) => lathe([[r, b0], [r * 0.985, b1]], o);
// band drawn on a crown: the band's rings, less what the crown above it hides
function drawBand(H, r, b0, b1, ctop, col, o = {}) {
  const above = lathe([[r * 0.985, b1], ...ctop.filter(([, z]) => z > b1)], o);
  const m = H.mask(above);
  H.raw(`<g mask="url(#${m})">`); H.shape(crownBand(r, b0, b1, o), { color: col, shadow: 0, catch: false }); H.raw('</g>');
}

def('strawhat', { name: 'Straw hat', group: 'hat', mats: ['straw', 'reed', 'felt'], deco: ['band', 'feather', 'flowers'], grades: ['Frayed straw', 'Straw hat', 'Wide straw hat', 'Sun hat'], col2: '#C94536', hair: BRIM_HAIR,
  build(H, s, P) { // the Haymaker's, lifted: brim (100,68) 72 x 48, the crown a low dome 44 wide, a red band
    const g = s.grade, R = [64, 72, 78, 88][g], cr = [38, 44, 44, 42][g], h = [27, 30, 33, 30][g];
    const brimPts = g === 0 ? ragged(100, BY, R, R * FL, 13, 0.07, 11).map(([x, y], i) => [x + (i % 4 === 1 ? 3 : 0), y]) : null;
    const C = condOf(s, P, { at: [56, 84], edge: [100 - R * 0.7, BY + R * FL * 0.7, 135] });
    const brim = g === 0 ? blob(brimPts, 0.75) : g === 3 ? blob(ellPts(100, BY + 2, R, R * FL, 0, 360, 16).map(([x, y], i) => [x, y + (i % 2 ? 3 : -1)]), 1) : ell(100, BY, R, R * FL);
    H.shape(brim, { color: P.m, name: 'brim', shadow: 4, cut: C.cut, decor: C.decor });
    const top = [[cr, 12], [cr, 16], [cr * 0.9, 12 + (h - 12) * 0.45], [cr * 0.68, h - 3], [cr * 0.34, h - 0.5], [0, h]];
    const cOut = g === 0 ? blob(ellPts(100, BY - 14, cr, cr * 0.66 + 1, 0, 360, 9).map(([x, y], i) => [x + (i % 3 - 1) * 2, y + (i % 2) * 3]), 1) : lathe(top);
    H.shape(cOut, { color: P.m, on: ['brim'], shadow: 4, cut: s.cond === 'torn' && g ? circ(84, 44, 5) : '' });
    if (g >= 1 || s.deco.includes('band')) drawBand(H, cr, 12, g >= 2 ? 19 : 17, top, g === 0 ? '#B4975F' : P.c2);
    if (g === 2) { const x = 100 + cr * 0.92, y = BY - 14 + 8; H.shape(blob([[x, y], [x + 12, y - 8], [x + 14, y + 4]], 0.9) + ' ' + blob([[x, y + 2], [x + 6, y + 16], [x - 4, y + 14]], 0.9), { color: shade(P.c2, 0.92), shadow: 2 }); H.shape(circ(x, y + 1, 4.5), { color: P.c2, shadow: 1.5 }); }
    if (g === 3 || s.deco.includes('flowers')) flowers(H, P, [[64, 62, 12], [78, 70, 10], [58, 74, 9]]);
    if (s.deco.includes('feather')) feather(H, 128, 58, -40, 46, '#F2EADA');
  } });

def('farmhat', { name: "Farmer's hat", group: 'hat', mats: ['felt', 'leather', 'straw', 'wool'], deco: ['band', 'feather'], grades: ['Floppy felt', "Farmer's hat", 'Pinned brim', 'Plumed brim'], col2: '#5B4636', hair: BRIM_HAIR,
  build(H, s, P) { // a soft felt hat with a creased crown; higher grades pin one side of the brim up against the crown
    const g = s.grade, R = [66, 68, 70, 74][g];
    const brimP = g === 0 ? ellPts(100, BY + 3, R, R * FL, 0, 360, 14).map(([x, y], i) => [x, y + (i % 2 ? 5 : 0)]) : ellPts(100, BY, R, R * FL, 0, 360, 28).map(([x, y]) => (g >= 2 && x < 100 ? [100 - (100 - x) * (0.62 + 0.38 * Math.abs(y - BY) / (R * FL)), y] : [x, y]));
    const pinned = g >= 2, cut = '';
    const C = condOf(s, P, { at: [138, 86], edge: [100 + R * 0.6, BY + R * FL * 0.8, 50] });
    H.shape(blob(brimP, 1), { color: P.m, name: 'brim', cut: [cut, C.cut].join(' '), decor: C.decor });
    const cr = 40, h = 30, top = [[cr, 12], [cr * 0.96, 20], [cr * 0.78, 27], [cr * 0.5, 30], [0, 28]];
    H.shape(lathe(top), { color: P.m, on: ['brim'], name: 'crown', decor: `<path d="M 100 ${f(BY - 44)} C 96 ${f(BY - 34)} 96 ${f(BY - 24)} 100 ${f(BY - 16)} C 104 ${f(BY - 24)} 104 ${f(BY - 34)} 100 ${f(BY - 44)} Z" fill="${shade(P.m, 0.55)}" opacity="0.5"/>` });
    if (g >= 1 || s.deco.includes('band')) drawBand(H, cr, 12, 17, top, P.c2);
    if (pinned) { // the brim's left side turned up and pinned to the crown: a tall strip standing beside it
      const L = [[58, 90], [50, 74], [50, 50], [58, 32], [68, 30], [64, 50], [64, 74], [70, 90]];
      H.shape(blob(L, 0.9), { color: shade(P.m, 0.96), shadow: 3 });
      gemSetting(H, P, 59, 60, 4.4, GEMS.red);
      if (g === 3 || s.deco.includes('feather')) { feather(H, 58, 56, -120, 54, '#F2EADA', { w: 10, curl: -0.18 }); feather(H, 62, 58, -95, 44, P.c2 === '#5B4636' ? '#C94536' : P.c2, { w: 8, curl: 0.15 }); }
    } else if (s.deco.includes('feather')) feather(H, 70, 54, -150, 40, '#F2EADA');
  } });

def('kasa', { name: 'Conical hat', group: 'hat', mats: ['straw', 'reed', 'lacquer', 'iron'], deco: ['band', 'gem'], cond: ['none', 'torn', 'patched', 'dented'], grades: ['Rough cone', 'Conical hat', 'Tiered cone', 'War hat'], col2: '#8E2A33', hair: { line: 90 },
  build(H, s, P) { // a cone with no crown: the whole hat one slope (the rice farmer's); iron is the war hat
    const g = s.grade, R = [62, 70, 72, 78][g], h = [36, 42, 46, 26][g];
    const prof = g === 3 ? [[R, 0], [R * 0.9, 4], [R * 0.4, h - 6], [R * 0.18, h], [0, h]] : [[R, 0], [R * 0.86, 4], [0, h]];
    const C = condOf(s, P, { at: [80, 42], edge: [100 - R * 0.75, BY + R * FL * 0.6, 145] });
    const base = g === 0 ? blob(ragged(100, BY, R, R * FL, 20, 0.08, 3), 0.5) + ' ' + lathe(prof.slice(1)) : lathe(prof);
    H.shape(base, { color: P.m, split: P.metal, name: 'cone', cut: C.cut, decor: C.decor + (g === 2 ? `<path d="${ring(R * 0.62, 14)}" fill="none" stroke="${shade(P.m, 0.6)}" stroke-width="3" opacity="0.6"/>` : '') + (P.metal ? '' : [-40, -20, 0, 20, 40].map((x) => stroke(`M ${f(100 + x * 0.04)} ${f(BY - h + 4)} L ${f(100 + x * 1.5)} ${f(BY + R * FL * 0.9 - Math.abs(x) * 0.5)}`, shade(P.m, 0.68), 1.6, 0.35)).join('')) });
    if (g === 2) H.shape(lathe([[R * 0.5, 18], [R * 0.44, 22], [0, 30]], { cy: BY }), { color: P.m, on: ['cone'], shadow: 3 }); // the tier: a second smaller cone on top
    if (g >= 1 && !P.metal && (g === 1 || s.deco.includes('band'))) { /* the chin cord hangs under; unseen from above */ }
    if (g === 3 || s.deco.includes('gem')) { const y = BY - h + 2; P.metal ? H.shape(ell(100, y + 26, 14, 9), { color: P.t, shadow: 2, decor: `<circle cx="100" cy="${f(y + 26)}" r="4.6" fill="${shade(P.t, 0.6)}"/>` }) : gem(H, 100, y + 2, 5); }
    if (g === 1 || g === 2) H.shape(circ(100, BY - h + 2, 4.2), { color: shade(P.m, 0.85), shadow: 2 }); // the knot at the top
  } });

def('cap', { name: 'Cap', group: 'hat', mats: ['cloth', 'wool', 'felt', 'leather'], deco: ['band', 'feather', 'gem'], grades: ['Cloth cap', 'Peaked cap', 'Panel cap', 'Officer cap'], col: 'woad', col2: '#3B3542', hair: { line: 92 },
  build(H, s, P) { // a soft cap over the top of the head; higher grades a stiff peak over the brow
    const g = s.grade;
    const dome = g === 3 ? blob([[46, 92], [40, 70], [52, 44], [100, 34], [148, 44], [160, 70], [154, 92], [100, 82]], 0.9) : `M 50 98 C 46 70 64 40 100 40 C 136 40 154 70 150 98 C 136 89 118 85 100 85 C 82 85 64 89 50 98 Z`;
    const C = condOf(s, P, { at: [78, 60], edge: [60, 50, -135] });
    H.shape(dome, { color: P.m, name: 'dome', cut: C.cut, decor: C.decor + (g === 2 ? [-1, 1].map((sd) => stroke(`M 100 40 C ${f(100 + sd * 30)} 52 ${f(100 + sd * 34)} 74 ${f(100 + sd * 36)} 92`, shade(P.m, 0.62), 2.2, 0.5)).join('') + stroke('M 100 40 L 100 86', shade(P.m, 0.62), 2.2, 0.5) : '') });
    if (g === 0) { // ties at the sides and a fold at the rim
      H.shape(band([[52, 96], [100, 84], [148, 96]], 4), { color: shade(P.m, 0.88), shadow: 2 });
      for (const sd of [-1, 1]) H.shape(ribbon([[100 + sd * 48, 98], [100 + sd * 50, 112], [100 + sd * 47, 124]], (t) => 2.4 - t), { color: shade(P.m, 0.9), shadow: 2 });
    }
    if (g >= 1) { // the peak: a stiff crescent over the brow
      const w = g === 3 ? 46 : g === 2 ? 44 : 40, d = g === 3 ? 34 : 30;
      H.shape(`M ${100 - w} 90 C ${100 - w + 4} ${90 + d} ${100 + w - 4} ${90 + d} ${100 + w} 90 C ${100 + w * 0.6} 84 ${100 - w * 0.6} 84 ${100 - w} 90 Z`, { color: g === 3 ? P.c2 : shade(P.m, 0.74), shadow: 5, sop: 0.4, split: false });
    }
    if (g >= 2) H.shape(circ(100, 41, 4.4), { color: shade(P.m, 0.85), shadow: 2 });
    if (g === 3 || s.deco.includes('band')) H.shape(`M 46 92 C 70 80 130 80 154 92 L 152 99 C 130 88 70 88 48 99 Z`, { color: P.c2, shadow: 2 });
    if (g === 3 || s.deco.includes('gem')) { H.shape(poly([[100, 70], [109, 79], [100, 88], [91, 79]]), { color: P.t, shadow: 2 }); gem(H, 100, 79, 3.6, GEMS.red); }
    if (s.deco.includes('feather')) feather(H, 138, 82, -70, 40, '#F2EADA');
  } });

def('beret', { name: 'Beret', group: 'hat', mats: ['wool', 'felt', 'velvet', 'cloth'], deco: ['feather', 'gem', 'plume'], grades: ['Floppy cap', 'Beret', 'Pinned beret', 'Plumed beret'], hair: { line: 86 },
  build(H, s, P) { // a flat round of cloth tipped to one side, its rim on the head
    const g = s.grade;
    const disc = g === 0 ? blob([[44, 72], [56, 44], [96, 32], [146, 40], [166, 64], [160, 90], [146, 100], [120, 88], [80, 90], [50, 92]], 1) : blob(rot(ellPts(110, 62, g === 1 ? 54 : 58, 34, 0, 360, 18), 110, 62, -8), 1);
    const C = condOf(s, P, { at: [128, 56], edge: [160, 60, 0] });
    H.shape(`M 52 98 C 60 84 140 84 148 98 L 147 104 C 136 92 64 92 53 104 Z`, { color: shade(P.m, 0.9), shadow: 2, name: 'rim' });
    H.shape(disc, { color: P.m, shadow: 4, cut: C.cut, decor: C.decor });
    if (g >= 1) H.shape(circ(112, 56, 3.4) + ' ' + band([[112, 56], [113, 49]], 1.6), { color: shade(P.m, 0.8), shadow: 1.5 });
    if (g >= 2 || s.deco.includes('gem')) gemSetting(H, P, 70, 74, 5, GEMS.blue);
    if (g === 3 || s.deco.includes('plume')) { feather(H, 72, 72, -160, 64, '#F2EADA', { w: 11, curl: -0.16 }); feather(H, 74, 76, -175, 50, P.m === DYES.red ? '#F2EADA' : '#C94536', { w: 8, curl: 0.12 }); }
    else if (s.deco.includes('feather')) feather(H, 72, 72, -160, 48, '#F2EADA');
  } });

def('cavalier', { name: 'Feathered hat', group: 'hat', mats: ['felt', 'velvet', 'leather'], deco: ['band', 'gem'], grades: ['One feather', 'Plumed hat', 'Two plumes', 'Grand plumes'], col: 'crimson', col2: '#E9E4DA', hair: BRIM_HAIR,
  build(H, s, P) { // a wide hat cocked up at the front left, its plumes sweeping over the brim
    const g = s.grade, R = 76;
    const brim = blob(ellPts(100, BY, R, R * FL, 0, 360, 24).map(([x, y]) => { const k = Math.max(0, Math.cos(Math.atan2(y - BY, x - 100) - 2.3)); return [x - k * 8, y - k * 14]; }), 1);
    const C = condOf(s, P, { at: [130, 82], edge: [100 + R * 0.7, BY + R * FL * 0.7, 45] });
    H.shape(brim, { color: P.m, name: 'brim', cut: C.cut, decor: C.decor });
    const cr = 40, top = [[cr, 12], [cr, 16], [cr * 0.9, 24], [cr * 0.6, 30], [0, 31]];
    H.shape(lathe(top), { color: P.m, on: ['brim'] });
    if (g >= 2 || s.deco.includes('band')) drawBand(H, cr, 12, 18, top, P.t);
    const pc = P.c2, n = [1, 1, 2, 3][g], L = [46, 82, 86, 90][g];
    for (let i = n - 1; i >= 0; i--) feather(H, 74 + i * 8, 76 + i * 3, -150 + i * 22, L - i * 8, i === 1 ? '#C94536' : i === 2 ? '#3F5FA0' : pc, { w: [8, 16, 16, 17][g], curl: -0.2 });
    if (g === 3 || s.deco.includes('gem')) gemSetting(H, P, 76, 76, 5.5, GEMS.red);
  } });

def('tricorn', { name: 'Tricorn', group: 'hat', mats: ['felt', 'leather'], deco: ['feather', 'gem'], cond: ['none', 'torn', 'patched'], grades: ['Battered tricorn', 'Tricorn', 'Braided tricorn', "Captain's tricorn"], col: 'black', hair: { line: 92 },
  build(H, s, P) { // the Pirate's, lifted: three corners, gold edging from the third grade
    const g = s.grade;
    const crisp = 'M 100 112 C 90.6 98 69.3 82 33.9 72 C 17.4 66 10.3 56 17.4 46 C 43.4 52 71.7 40 100 40 C 128.3 40 156.6 52 182.6 46 C 189.7 56 182.6 66 166.1 72 C 130.7 82 109.4 98 100 112 Z';
    const battered = 'M 100 108 C 92 96 72 84 40 76 C 24 70 18 62 24 50 C 48 56 72 46 100 46 C 126 44 150 54 176 50 C 182 60 176 70 160 76 C 130 84 108 96 100 108 Z';
    const big = 'M 100 118 C 90 102 68 86 28 74 C 10 67 4 54 12 42 C 40 49 70 36 100 36 C 130 36 160 49 188 42 C 196 54 190 67 172 74 C 132 86 110 102 100 118 Z';
    const C = condOf(s, P, { at: [130, 60], edge: [40, 62, -150] });
    const d = g === 0 ? battered : g === 3 ? big : crisp;
    H.shape(d, { color: P.m, name: 'brim', cut: C.cut, decor: C.decor });
    if (g >= 2) H.raw(`<path d="${d}" fill="none" stroke="${P.t}" stroke-width="5" stroke-linejoin="round" clip-path="url(#${H.pre}tcC)"/>`), H.defs.push(`<clipPath id="${H.pre}tcC"><path d="${d}"/></clipPath>`);
    H.shape(g === 0 ? ell(98, 64, 32, 25) : ell(100, 63, 34, 26), { color: light(P.m, 1.3), on: ['brim'], shadow: 5, sop: 0.45 });
    if (g === 3 || s.deco.includes('gem')) { H.shape(circles([[100, 98, 8]]), { color: '#E9E4DA', shadow: 2, decor: `<circle cx="100" cy="98" r="4" fill="${P.t}"/>` }); }
    if (g === 3 || s.deco.includes('feather')) feather(H, 124, 52, -20, 56, '#F2EADA', { w: 11, curl: 0.15 });
  } });

def('bicorne', { name: 'Bicorne', group: 'hat', mats: ['felt', 'leather'], deco: ['feather', 'gem', 'plume'], grades: ['Plain bicorne', 'Edged bicorne', 'Cockade bicorne', "Admiral's bicorne"], col: 'black', col2: '#C94536', hair: { line: 90 },
  build(H, s, P) { // worn crosswise: a long half-moon over the head, its two horns past the ears
    const g = s.grade, W = [70, 78, 82, 88][g];
    const d = blob([[100 - W, 74], [100 - W * 0.6, 54], [100, 44], [100 + W * 0.6, 54], [100 + W, 74], [100 + W * 0.6, 84], [100, 96], [100 - W * 0.6, 84]], 0.9);
    const C = condOf(s, P, { at: [126, 62], edge: [100 + W * 0.7, 56, -60] });
    H.shape(d, { color: P.m, name: 'brim', cut: C.cut, decor: C.decor + (g >= 1 ? `<path d="${d}" fill="none" stroke="${P.t}" stroke-width="${g === 3 ? 7 : 4.5}"/>` : '') });
    H.shape(ell(100, 60, 40, 15), { color: light(P.m, 1.3), on: ['brim'], shadow: 4, sop: 0.45 });
    if (g >= 2 || s.deco.includes('gem')) { H.shape(circ(100, 82, 9), { color: P.c2, shadow: 2, decor: `<circle cx="100" cy="82" r="4.5" fill="#F2EADA"/>` }); H.shape(band([[100, 82], [104, 66]], 2.2), { color: P.t, shadow: 1.5 }); }
    if (g === 3 || s.deco.includes('plume')) plume(H, ellPts(100, 66, W * 0.82, 20, 195, 345, 13), 7, '#F2EADA');
    if (g === 3) for (const sd of [-1, 1]) H.shape(ribbon([[100 + sd * W, 74], [100 + sd * (W + 4), 86], [100 + sd * (W + 2), 96]], (t) => 2.4 + t * 3), { color: P.t, shadow: 2 });
    if (s.deco.includes('feather')) feather(H, 108, 74, -60, 40, '#F2EADA');
  } });

def('wizard', { name: 'Wizard hat', group: 'hat', mats: ['cloth', 'felt', 'velvet', 'silk'], deco: ['band', 'gem'], grades: ['Floppy cone', 'Wizard hat', 'Starry hat', 'Archmage hat'], col: 'blue', col2: '#E7B53E', hair: BRIM_HAIR,
  build(H, s, P) { // a tall cone on a wide brim, the tip leaning back (straighter than the witch's)
    const g = s.grade, R = [64, 70, 74, 84][g];
    const C = condOf(s, P, { at: [86, 30], edge: [100 - R * 0.8, BY + R * FL * 0.5, 160] });
    H.shape(ell(100, BY, R, R * FL), { color: P.m, name: 'brim', cut: C.cut });
    const tip = [[118, 10], [108, -8], [108, -8], [110, -9]][g];
    const cone = g === 0 ? blob([[64, 64], [74, 40], [92, 22], [116, 14], [142, 20], [148, 30], [130, 30], [118, 34], [130, 50], [136, 64], [100, 82]], 0.95)
      : blob([[70, 66], [78, 42], [90, 14], [tip[0] - 3, tip[1] + 4], tip, [tip[0] + 5, tip[1] + 5], [108, 16], [120, 42], [130, 66], [100, 80]], 0.95);
    H.shape(cone, { color: P.m, on: ['brim'], name: 'cone', cut: s.cond === 'torn' ? poly([[130, 48], [142, 52], [136, 58]]) : '', decor: C.decor + (g >= 2 ? [[84, 40, 5], [112, 28, 4], [118, 58, 5.5], [94, 62, 3.5], [102, 14, 3.4]].map(([x, y, r]) => `<path d="${starD(x, y, r)}" fill="${P.c2}"/>`).join('') + `<path d="M 76 46 A 7 7 0 1 0 86 34 A 5.5 5.5 0 1 1 76 46 Z" fill="${P.c2}"/>` : '') });
    if (g >= 2 || s.deco.includes('band')) H.shape(`M 66 62 C 72 72 86 77 100 77 C 114 77 128 72 134 62 C 135 67 135 72 134 74 C 128 83 114 87 100 87 C 86 87 72 83 66 74 C 65 72 65 67 66 62 Z`, { color: g === 3 ? P.t : shade(P.c2, 0.85), shadow: 2 });
    if (g === 3 || s.deco.includes('gem')) gemSetting(H, P, 100, 82, 5.5, GEMS.purple);
    if (g === 3) for (const x of [52, 74, 126, 148]) H.shape(circ(x, BY + Math.sqrt(Math.max(0, 1 - ((x - 100) / R) ** 2)) * R * FL - 4, 4.2), { color: P.t, shadow: 2 });
  } });
const starD = (x, y, r) => poly(Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90) * Math.PI / 180, k = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; }));

def('witch', { name: 'Witch hat', group: 'hat', mats: ['felt', 'cloth', 'velvet'], deco: ['band', 'gem', 'flowers'], grades: ['Crumpled hat', 'Witch hat', 'Buckled hat', 'Coven hat'], col: 'purple', col2: '#7CB342', hair: BRIM_HAIR,
  build(H, s, P) { // the Witch's, lifted: the Haymaker brim, a cone whose tip bends back and over
    const g = s.grade, R = [66, 72, 74, 82][g];
    const C = condOf(s, P, { at: [112, 52], edge: [100 - R * 0.8, BY + R * FL * 0.4, 165] });
    const brim = g === 3 ? blob(ellPts(100, BY, R, R * FL, 0, 360, 18).map(([x, y], i) => [x, y + (i % 2 ? 4 : -2)]), 1) : ell(100, BY, R, R * FL);
    H.shape(brim, { color: P.m, name: 'brim', cut: C.cut });
    const lifted = 'M 66 64 C 64 50 74 40 84 32 C 90 26 92 17 95 9 C 98 1 105 -4 113 -4 C 117.5 -4 119 -0.5 116.5 2 C 111 6 107.5 11 108 18 C 108.5 24 111 28 116 32 C 126 40 136 50 134 64 C 134 76 118 83 100 83 C 82 83 66 76 66 64 Z';
    const crumpled = blob([[66, 64], [70, 46], [84, 34], [92, 30], [88, 20], [104, 22], [120, 26], [128, 34], [118, 36], [124, 46], [134, 64], [100, 83]], 0.9);
    const tall = 'M 66 64 C 62 46 74 34 84 24 C 90 16 92 4 96 -2 C 100 -8 110 -9 118 -8 C 124 -7 125 -3 121 -1 C 113 2 108 8 108 16 C 108 24 112 28 118 32 C 128 40 138 50 134 64 C 134 76 118 83 100 83 C 82 83 66 76 66 64 Z';
    H.shape(g === 0 ? crumpled : g === 3 ? tall : lifted, { color: P.m, on: ['brim'], name: 'cone', decor: C.decor });
    if (g >= 1 || s.deco.includes('band')) H.shape('M 66 60 C 72 70 86 75 100 75 C 114 75 128 70 134 60 C 135 65 135 70 134 72 C 128 81 114 85 100 85 C 86 85 72 81 66 72 C 65 70 65 65 66 60 Z', { color: P.c2, shadow: 2 });
    if (g >= 2) H.shape(rr(100, 79, 14, 11, 2.4), { color: P.t, shadow: 2, decor: `<rect x="96" y="76" width="8" height="6" rx="1" fill="${P.c2}"/>` });
    if (g === 3 || s.deco.includes('flowers')) flowers(H, P, [[128, 70, 9], [140, 62, 7]], ['#D98BA0', '#F2F0EA']);
    if (s.deco.includes('gem')) gem(H, 100, 79, 4.5, GEMS.green);
  } });

def('tophat', { name: 'Top hat', group: 'hat', mats: ['felt', 'silk', 'leather'], deco: ['band', 'feather', 'gem', 'flowers'], grades: ['Crushed top hat', 'Top hat', 'Tall top hat', 'Grand top hat'], col: 'black', col2: '#8E2A33', hair: { line: 88 },
  build(H, s, P) { // a tall drum on a narrow brim: from above the round top shows over its side
    const g = s.grade, R = [52, 56, 56, 60][g], r = [30, 32, 30, 32][g], h = [24, 38, 46, 48][g];
    const C = condOf(s, P, { at: [86, 40], edge: [100 - R, BY, 180] });
    H.shape(ell(100, BY + 4, R, R * FL), { color: P.m, name: 'brim', cut: C.cut });
    const side = g === 0 ? blob([[70, 76], [70, 54], [76, 40], [96, 36], [122, 44], [130, 56], [130, 76], [100, 92]], 0.9) : lathe([[r, 2], [r * (g === 3 ? 1.06 : 1), h]], { cy: BY + 4 });
    H.shape(side, { color: P.m, on: ['brim'], name: 'drum', decor: C.decor });
    const topY = BY + 4 - h;
    H.shape(g === 0 ? blob([[72, 52], [92, 38], [120, 44], [126, 54], [100, 62]], 1) : ell(100, topY, r * (g === 3 ? 1.06 : 1), r * (g === 3 ? 1.06 : 1) * FL), { color: light(P.m, 1.12), shadow: 0, on: ['drum'], side: true });
    if (g >= 1 || s.deco.includes('band')) { const m = H.mask(lathe([[r, 13], [r, h]], { cy: BY + 4 })); H.raw(`<g mask="url(#${m})">`); H.shape(lathe([[r * 1.01, 2], [r * 1.01, 12]], { cy: BY + 4 }), { color: P.c2, shadow: 0, catch: false }); H.raw('</g>'); }
    if (g >= 2) H.shape(rr(100 + r * 0.55, BY + 4 + r * FL - 1, 10, 10, 2), { color: P.t, shadow: 1.5, decor: `<rect x="${f(100 + r * 0.55 - 2.5)}" y="${f(BY + 4 + r * FL - 3.5)}" width="5" height="5" fill="${P.c2}"/>` });
    if (g === 3 || s.deco.includes('feather')) feather(H, 80, BY + 4 + r * FL - 4, -120, 52, '#F2EADA', { w: 10 });
    if (s.deco.includes('flowers')) flowers(H, P, [[122, 90, 9]], ['#C94536']);
    if (s.deco.includes('gem')) gem(H, 100, BY + 4 + r * FL - 2, 4.4, GEMS.red);
  } });

// --- cloth on the head ----------------------------------------------------------------------------------------------
def('bandana', { name: 'Bandana', group: 'band', mats: ['cloth', 'silk', 'wool'], deco: ['gem'], grades: ['Rag', 'Bandana', 'Spotted bandana', 'Coin bandana'], col: 'red', col2: '#F2EADA', hair: { line: 98 },
  build(H, s, P) { // a cloth over the top of the head to the brow, tied at the back right, its tails out behind
    const g = s.grade;
    const tails = g === 0 ? [[[148, 56], [160, 44], [168, 40]], [[150, 58], [166, 58], [172, 62]]] : [[[148, 54], [162, 40], [176, 30]], [[150, 58], [168, 60], [182, 66]]];
    H.L = 'under';
    for (const t of tails) H.shape(ribbon(t, (k) => (g === 0 ? 4 : 5) + k * (g === 0 ? 1 : 3)), { color: shade(P.m, 0.9), shadow: 3, cut: g === 0 ? poly([[t[2][0] - 2, t[2][1] - 9], [t[2][0] - 6, t[2][1]], [t[2][0] - 2, t[2][1] + 9], [t[2][0] + 12, t[2][1]]]) : '' });
    H.L = 'over';
    const front = g === 0 ? blob([[50, 104], [46, 76], [62, 46], [100, 38], [140, 46], [154, 76], [152, 100], [132, 92], [116, 98], [100, 90], [82, 98], [66, 92]], 0.9) : 'M 49 104 C 43 72 62 40 100 40 C 138 40 157 72 151 104 C 134 93 116 90 100 90 C 84 90 66 93 49 104 Z';
    const C = condOf(s, P, { at: [80, 62], edge: [56, 60, -150] });
    H.shape(front, { color: P.m, name: 'cloth', cut: C.cut, decor: C.decor + (g === 2 ? [[70, 62], [90, 50], [112, 52], [130, 64], [80, 80], [104, 72], [124, 84], [62, 86], [142, 82], [100, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${P.c2}"/>`).join('') : '') });
    H.shape(circ(150, 56, g === 0 ? 6 : 7.5), { color: shade(P.m, 0.95), shadow: 2 });
    if (g === 3) for (let i = 0; i <= 8; i++) { const t = i / 8, x = 54 + t * 92, y = 102 - Math.sin(t * Math.PI) * 13 + 4; H.shape(circ(x, y, 4.6), { color: P.t, shadow: 2, decor: `<circle cx="${f(x)}" cy="${f(y)}" r="1.6" fill="${shade(P.t, 0.6)}"/>` }); }
    if (s.deco.includes('gem')) gem(H, 100, 92, 5);
  } });

def('headband', { name: 'Headband', group: 'band', mats: ['cloth', 'leather', 'silk', 'hide'], deco: ['feather', 'gem', 'studs', 'horns'], grades: ['Rag strip', 'Headband', 'Studded band', 'Feathered band'], col: 'red', hair: { up: true },
  build(H, s, P) { // round the brow, the hair over it; the knot and its ends at the right
    const g = s.grade, w = [5, 6, 7, 7][g];
    const C = condOf(s, P, { at: [80, 92], edge: [70, 90, -90] });
    if (g === 0) H.shape(ribbon([[64, 92], [58, 104], [54, 118]], (t) => 3 + t) + ' ' + ribbon([[66, 93], [70, 106], [70, 120]], (t) => 3 + t), { color: shade(P.m, 0.9), shadow: 2, cut: poly([[48, 116], [56, 114], [52, 124]]) });
    if (g === 1) H.shape(ribbon([[150, 100], [159, 95], [167, 87]], (t) => 2.4 + 1.8 * t) + ' ' + ribbon([[150, 102], [160, 104], [170, 101]], (t) => 2.4 + 1.8 * t) + ' ' + circ(151.5, 100.5, 5.2), { color: shade(P.m, 0.9), shadow: 2, cut: g === 0 ? poly([[164, 80], [170, 88], [176, 82]]) : '' });
    const d = `M 49.5 ${f(101 - w)} C 66 ${f(89 - w)} 134 ${f(89 - w)} 150.5 ${f(101 - w)} L 151 ${f(101 + w)} C 134 ${f(89 + w)} 66 ${f(89 + w)} 49 ${f(101 + w)} Z`;
    H.shape(d, { color: P.m, shadow: 2, cut: (g === 0 ? poly([[106, 82], [112, 92], [118, 82]]) + ' ' + poly([[128, 102], [134, 92], [140, 104]]) : '') + ' ' + C.cut, decor: C.decor });
    if (g === 0) H.shape(circ(65, 93, 5.4), { color: shade(P.m, 0.95), shadow: 2 });
    if (g >= 2 || s.deco.includes('studs')) studs(H, P, [56, 70, 85, 100, 115, 130, 144].map((x) => [x, 101 - 12 * Math.sin(Math.PI * (x - 49) / 102) + (x === 100 ? 0 : 0)]), 2.8);
    if (g === 2 || s.deco.includes('gem')) gemSetting(H, P, 100, 89, 4.6, GEMS.teal);
    if (g === 3 || s.deco.includes('feather')) { feather(H, 140, 96, -60, 46, '#F2EADA', { w: 8, curl: 0.1 }); feather(H, 146, 98, -35, 40, '#3B3542', { w: 7, curl: 0.1 }); }
    if (s.deco.includes('horns')) horns(H, P, 1, '#E4D6B2', [60, 82]);
  } });

def('turban', { name: 'Turban', group: 'band', mats: ['cloth', 'silk', 'wool'], deco: ['gem', 'plume', 'feather'], grades: ['Head wrap', 'Turban', 'Jewelled turban', 'Grand turban'], col: 'white', col2: '#B8423A', hair: { line: 100 },
  build(H, s, P) { // cloth wound round the head: a dome a little bigger than it, the turns crossing in front
    const g = s.grade, big = [0, 0, 2, 8][g];
    const dome = `M ${46 - big} 104 C ${38 - big} 68 ${58 - big} ${34 - big} 100 ${32 - big} C ${142 + big} ${34 - big} ${162 + big} 68 ${154 + big} 104 C 136 94 118 90 100 90 C 82 90 64 94 ${46 - big} 104 Z`;
    const C = condOf(s, P, { at: [80, 60], edge: [50, 60, -160] });
    H.shape(g === 0 ? 'M 50 102 C 44 74 62 44 100 42 C 138 44 156 74 150 102 C 134 93 116 90 100 90 C 84 90 66 93 50 102 Z' : dome, { color: P.m, name: 'dome', cut: C.cut, decor: C.decor });
    // the turns: soft bands across the dome, each with its own shadow
    const turns = g === 0 ? [[[54, 96], [100, 80], [150, 92]]] : [[[48 - big, 96], [96, 70], [146 + big, 54]], [[56 - big, 70], [104, 52], [140 + big, 40]], [[150 + big, 98], [108, 82], [60 - big, 64]]];
    turns.forEach((sp, i) => H.shape(ribbon(qcurve(sp[0], sp[1], sp[2], 9), (t) => 7.5 + 2 * Math.sin(Math.PI * t)), { color: i % 2 ? shade(P.m, 0.94) : light(P.m, 1.03), shadow: 3, on: ['dome'], catch: false }));
    if (g === 0) H.L = 'under', H.shape(ribbon([[146, 60], [160, 52], [168, 40]], (t) => 5 + 2 * t), { color: shade(P.m, 0.9), shadow: 3 }), H.L = 'over';
    if (g >= 2 || s.deco.includes('gem')) { gemSetting(H, P, 100, 80, g === 3 ? 7 : 5.5, GEMS.red); }
    if (g === 3 || s.deco.includes('plume')) { plume(H, [[100, 72], [99, 62], [100, 52], [103, 43], [107, 36]], 5, '#F2EADA', { taper: true }); for (const x of [-12, 12]) H.shape(circles(qcurve([100 + x * 0.6, 86], [100 + x * 2.4, 98], [100 + x * 3.6, 92], 6).map(([px, py]) => [px, py, 2.6])), { color: '#F4EFE6', shadow: 1.5 }); }
    else if (s.deco.includes('feather')) feather(H, 102, 78, -80, 40, '#F2EADA');
  } });

def('kerchief', { name: 'Kerchief', group: 'hood', mats: ['cloth', 'wool', 'silk', 'linen'], deco: ['flowers', 'gem'], grades: ['Rag scarf', 'Kerchief', 'Bordered kerchief', 'Veil'], col: 'red', col2: '#F2EADA', hair: { line: 104 },
  build(H, s, P) { // a scarf over the hair, tied under the chin (the old woman's); the veil falls down the back
    const g = s.grade;
    if (g === 3) { H.L = 'under'; H.shape(blob([[50, 96], [36, 70], [44, 40], [70, 22], [100, 18], [130, 22], [156, 40], [164, 70], [150, 96]], 0.9), { color: light(P.m, 1.05), shadow: 3 }); H.L = 'over'; }
    const cloth = g === 0 ? blob([[48, 112], [44, 82], [56, 52], [80, 40], [100, 38], [124, 40], [146, 54], [156, 84], [152, 112], [142, 100], [130, 96], [116, 92], [100, 92], [84, 92], [70, 96], [58, 102]], 0.9)
      : 'M 47 118 C 40 84 56 42 100 40 C 144 42 160 84 153 118 C 148 106 140 98 132 96 C 122 93 110 91 100 91 C 90 91 78 93 68 96 C 60 98 52 106 47 118 Z';
    const C = condOf(s, P, { at: [80, 64], edge: [52, 70, -160] });
    H.shape(cloth, { color: P.m, name: 'cloth', cut: C.cut, decor: C.decor + (g === 2 ? `<path d="M 47 118 C 52 106 60 98 68 96 C 78 93 90 91 100 91 C 110 91 122 93 132 96 C 140 98 148 106 153 118" fill="none" stroke="${P.c2}" stroke-width="9"/>` + [64, 82, 100, 118, 136].map((x) => `<circle cx="${x}" cy="${f(96 - 4 * Math.sin(Math.PI * (x - 47) / 106))}" r="2.6" fill="${shade(P.m, 0.6)}"/>`).join('') : '') });
    // the sides down the cheeks to the knot under the chin
    if (g === 0) { H.L = 'under'; H.shape(blob([[86, 50], [100, 18], [114, 50]], 0.8) + ' ' + ribbon([[96, 46], [84, 30], [78, 20]], (t) => 3.6 - t) + ' ' + ribbon([[104, 46], [116, 32], [124, 26]], (t) => 3.6 - t), { color: shade(P.m, 0.9), shadow: 3 }); H.L = 'over'; H.shape(circ(100, 46, 5.4), { color: shade(P.m, 0.92), shadow: 2 }); }
    if (g >= 1) for (const sd of [-1, 1]) H.shape(ribbon([[100 + sd * 50, 108], [100 + sd * 47, 128], [100 + sd * 34, 146], [100 + sd * 12, 154]], (t) => 7 - 2.4 * t), { color: shade(P.m, 0.96), shadow: 3 });
    if (g >= 1) H.shape(circ(100, 155, 6.4) + ' ' + ribbon([[98, 157], [88, 164], [80, 168]], (t) => 3.8 - 1.4 * t) + ' ' + ribbon([[102, 157], [112, 164], [120, 168]], (t) => 3.8 - 1.4 * t), { color: shade(P.m, 0.92), shadow: 2 });
    if (g === 3) gemSetting(H, P, 100, 90, 4.6, GEMS.blue);
    if (s.deco.includes('flowers')) flowers(H, P, [[62, 94, 9], [74, 90, 7]]);
    if (s.deco.includes('gem')) gem(H, 100, 92, 4.4);
  } });

// --- hoods -----------------------------------------------------------------------------------------------------------
// The Archer's hood, lifted (a pointed leaf over the head, the face in its opening), drawn snug: no puff, the point
// lying back. The opening runs past the chin so no sliver of hood closes under it.
const HOOD = 'M100 14 C118 32 150 56 159 92 C166 124 146 153 100 155 C54 153 34 124 41 92 C50 56 82 32 100 14 Z';
const HOOD_OPEN = 'M 60 124 C 60 104 78 95 100 95 C 122 95 140 104 140 124 C 140 146 124 166 100 166 C 76 166 60 146 60 124 Z';
const HOOD_HAIR = (open) => ({ line: 126, keep: open });
function hoodShell(H, s, P, o = {}) {
  const g = s.grade, open = o.open || HOOD_OPEN;
  // the capelet over the shoulders, under the head
  H.L = 'under';
  const capeW = (o.capeW ?? 66) + (g === 2 || o.dag ? 10 : 0), dag = g === 2 || o.dag;
  const cape = dag ? poly([[100 - capeW, 116], ...Array.from({ length: 11 }, (_, i) => { const t = i / 10, x = 100 - capeW + t * capeW * 2; return [x, 136 + 18 * Math.sin(Math.PI * t) + (i % 2 ? 0 : 16)]; }), [100 + capeW, 116], [100 + capeW * 0.7, 88], [100, 80], [100 - capeW * 0.7, 88]])
    : blob([[100 - capeW, 118], [100 - capeW * 0.75, 90], [100, 80], [100 + capeW * 0.75, 90], [100 + capeW, 118], [100 + capeW * 0.7, 140], [100, 150], [100 - capeW * 0.7, 140]], 0.9);
  if (o.cape !== false) H.shape(cape, { color: shade(P.m, 0.94), shadow: 3, split: P.metal });
  if (o.tail) H.shape(ribbon([[100, 26], [112, 12], [130, 4], [150, 8], [162, 20]], (t) => 9 - 6 * t), { color: shade(P.m, 0.92), shadow: 3 });
  H.L = 'over';
  const C = condOf(s, P, { at: [78, 60], edge: [46, 80, -160] });
  const shell = (o.shell || HOOD) + ' ' + open;
  H.shape(shell, { color: P.m, rule: 'evenodd', name: 'hood', split: P.metal, cut: C.cut, decor: C.decor + (o.decor || '') + (o.seam !== false ? `<path d="M100 18 C97 42 97 68 100 94 C101 68 102 42 100 18 Z" fill="${shade(P.m, 0.7)}" opacity="0.55"/>` : '') });
  H.hair = HOOD_HAIR(open);
  return shell;
}
def('hood', { name: 'Hood', group: 'hood', mats: ['cloth', 'wool', 'felt', 'linen'], deco: ['gem', 'feather'], grades: ['Sack hood', 'Hood', 'Dagged hood', 'Long-tailed hood'], col: 'green', col2: '#E7B53E', hair: HOOD_HAIR(HOOD_OPEN),
  build(H, s, P) {
    const g = s.grade;
    if (g === 0) { // a sack pulled over: a rounded top, a frayed hem, a rope round the neck
      hoodShell(H, s, P, { shell: blob([[100, 28], [134, 34], [156, 64], [162, 100], [156, 134], [136, 152], [100, 156], [64, 152], [44, 134], [38, 100], [44, 64], [66, 34]], 1), seam: false, cape: false });
      H.shape(band(qcurve([60, 146], [100, 172], [140, 146], 9), 3.4), { color: '#B4975F', shadow: 2 });
      return;
    }
    hoodShell(H, s, P, { tail: g === 3, capeW: g === 3 ? 70 : 66 });
    if (g === 3) { H.shape(HOOD_OPEN + ' M 54 124 C 54 98 76 89 100 89 C 124 89 146 98 146 124 C 146 150 126 172 100 172 C 74 172 54 150 54 124 Z', { color: P.c2, rule: 'evenodd', shadow: 2, cut: ell(100, 175, 46, 18) }); gemSetting(H, P, 100, 160, 5.5, GEMS.red); }
    if (s.deco.includes('gem') && g !== 3) gemSetting(H, P, 100, 90, 4.4, GEMS.blue);
    if (s.deco.includes('feather')) feather(H, 128, 60, -50, 44, '#F2EADA');
  } });
def('leatherhood', { name: 'Leather hood', group: 'hood', mats: ['leather', 'hide', 'felt'], deco: ['studs', 'gem'], grades: ['Hide hood', 'Leather hood', 'Scalloped hood', "Ranger's hood"], col2: '#3B3542', hair: HOOD_HAIR(HOOD_OPEN),
  build(H, s, P) { // the same hood cut from leather: a raised stitched seam, a scalloped mantle, a cowl at the top grade
    const g = s.grade, stitch = Array.from({ length: 8 }, (_, i) => dash(100 + (i % 2 ? 4 : -4), 26 + i * 9, i % 2 ? -40 : 40, 5, shade(P.m, 0.55), 1.8, 0.8)).join('');
    if (g === 0) { hoodShell(H, s, P, { shell: 'M 100 32 C 134 32 156 58 159 92 C 162 124 146 153 100 155 C 54 153 38 124 41 92 C 44 58 66 32 100 32 Z', cape: false, seam: false, decor: stitch }); H.shape(band(qcurve([62, 148], [100, 170], [138, 148], 9), 2.4), { color: shade(P.m, 0.6), shadow: 2 }); H.shape(blob([[52, 104], [40, 112], [44, 98]], 1) + ' ' + blob([[148, 104], [160, 112], [156, 98]], 1), { color: P.m, shadow: 2 }); return; }
    if (g === 2) { H.L = 'under'; H.shape(circles(ellPts(100, 122, 66, 28, -10, 190, 11).map(([x, y]) => [x, y + 12, 11])), { color: shade(P.m, 0.9), shadow: 3 }); H.L = 'over'; }
    hoodShell(H, s, P, { decor: stitch, cape: g !== 2, capeW: 64 });
    if (g === 3) { H.shape(HOOD_OPEN + ' M 56 122 C 56 98 76 90 100 90 C 124 90 144 98 144 122 C 144 146 126 168 100 168 C 74 168 56 146 56 122 Z', { color: shade(P.m, 0.8), rule: 'evenodd', shadow: 2, cut: ell(100, 172, 44, 16) }); studs(H, P, ellPts(100, 122, 42, 30, 200, 340, 6)); }
    if (s.deco.includes('studs') && g !== 3) studs(H, P, ellPts(100, 120, 44, 32, 200, 340, 6));
    if (s.deco.includes('gem')) gemSetting(H, P, 100, 30, 4.2, GEMS.green);
  } });
def('coif', { name: 'Mail coif', group: 'hood', mats: ['iron', 'steel', 'blackiron', 'cloth'], deco: ['band'], cond: ['none', 'torn', 'patched', 'dented'], grades: ['Padded cap', 'Mail coif', 'Banded coif', 'Coif and cap'], col2: '#9A6238', hair: HOOD_HAIR(HOOD_OPEN),
  build(H, s, P) { // a round hood of rings, close to the head (no point); the padded cap under it is the crude grade
    const g = s.grade;
    const shell = 'M 100 36 C 134 36 156 60 158 96 C 160 128 146 152 120 160 C 112 162 106 162 100 162 C 94 162 88 162 80 160 C 54 152 40 128 42 96 C 44 60 66 36 100 36 Z';
    const ringRows = (col) => Array.from({ length: 10 }, (_, r) => Array.from({ length: 16 }, (_, c) => { const x = 36 + c * 8.4 + (r % 2) * 4.2, y = 40 + r * 9; return `<path d="M ${f(x - 3.6)} ${f(y)} Q ${f(x)} ${f(y + 5)} ${f(x + 3.6)} ${f(y)}" fill="none" stroke="${col}" stroke-width="1.6" opacity="0.45"/>`; }).join('')).join('');
    if (g === 0) { const quilt = [70, 86, 100, 114, 130].map((x) => stroke(`M ${x} 40 C ${f(x + (x - 100) * 0.4)} 80 ${f(x + (x - 100) * 0.5)} 110 ${f(x + (x - 100) * 0.6)} 160`, shade(P.m, 0.62), 2, 0.5)).join('');
      const pm = MATS[s.mat].metal ? '#DCCFAC' : P.m; hoodShell(H, s, { ...P, m: pm, metal: false }, { shell: 'M 100 44 C 132 44 152 66 152 96 C 152 122 140 140 122 146 L 78 146 C 60 140 48 122 48 96 C 48 66 68 44 100 44 Z', cape: false, seam: false, decor: quilt }); return; }
    hoodShell(H, s, P, { shell, seam: false, capeW: 70, decor: ringRows(shade(P.m, 0.42)) });
    if (g >= 2 || s.deco.includes('band')) H.shape(HOOD_OPEN + ' M 54 122 C 54 98 76 89 100 89 C 124 89 146 98 146 122 C 146 148 126 172 100 172 C 74 172 54 148 54 122 Z', { color: P.c2, rule: 'evenodd', shadow: 2, cut: ell(100, 176, 46, 18) });
    if (g === 3) { H.shape('M 50 92 C 44 62 66 38 100 38 C 134 38 156 62 150 92 C 136 84 118 80 100 80 C 82 80 64 84 50 92 Z', { color: MATS.steel.c, split: true, shadow: 4, decor: midStrip(38, 84) }); }
  } });
def('peltHood', { name: 'Pelt hood', group: 'hood', mats: ['fur', 'whitefur', 'hide'], deco: ['horns', 'gem'], grades: ['Pelt', 'Wolf pelt', 'Bear pelt', 'Great beast pelt'], hair: HOOD_HAIR(HOOD_OPEN),
  build(H, s, P) { // a beast's skin worn as a hood: its head on the wearer's, ears up, the muzzle over the brow
    const g = s.grade, big = [0, 0, 6, 10][g];
    H.L = 'under'; H.shape(furRim(100, 118, 64 + big, 26, 13, 11, -15, 195) + ' ' + ell(100, 104, 62 + big, 36), { color: shade(P.m, 0.9), shadow: 3 }); H.L = 'over';
    // the beast's head: a rounded skull, fur edge in front
    const head = `M ${48 - big} 104 C ${40 - big} 66 ${62 - big} ${36 - big} 100 ${34 - big} C ${138 + big} ${36 - big} ${160 + big} 66 ${152 + big} 104 L 140 98 L 130 108 L 116 98 L 100 110 L 84 98 L 70 108 L 60 98 Z`;
    if (g >= 1) for (const sd of [-1, 1]) H.shape(poly(g === 2 ? [[100 + sd * 34, 50], [100 + sd * 46, 30], [100 + sd * 54, 52]].map(([x, y]) => [x, y]) : [[100 + sd * 28, 48], [100 + sd * 46, 18], [100 + sd * 52, 50]]), { color: shade(P.m, 0.92), shadow: 3 });
    const C = condOf(s, P, { at: [78, 60], edge: [50, 70, -160] });
    H.shape(g === 0 ? 'M 48 104 C 40 70 60 42 100 40 C 140 42 160 70 152 104 L 140 96 L 128 106 L 114 96 L 100 106 L 86 96 L 72 106 L 60 96 Z' : head, { color: P.m, name: 'pelt', cut: C.cut, decor: C.decor });
    if (g >= 1) { // the muzzle lying forward over the brow, and two dark eye-holes
      H.shape(blob([[84, 72], [100, 66], [116, 72], [114, 96], [100, 106], [86, 96]], 0.9), { color: light(P.m, 1.06), shadow: 3 });
      H.shape(ell(100, 101, 7, 5), { color: '#3B3542', shadow: 1, side: false });
      H.shape(ell(80, 66, 5, 3.4) + ' ' + ell(120, 66, 5, 3.4), { color: '#3B3542', shadow: 0, side: false });
    }
    if (g === 3) for (const sd of [-1, 1]) H.shape(poly([[100 + sd * 12, 104], [100 + sd * 15, 118], [100 + sd * 18, 104]]), { color: '#F2EADA', shadow: 1.5 });
    if (g === 3 || s.deco.includes('horns')) horns(H, P, g === 3 ? 2 : 1, '#E4D6B2', [62, 64]);
    if (s.deco.includes('gem')) gemSetting(H, P, 100, 50, 4.4, GEMS.red);
    H.hair = { line: 104 };
  } });
def('furhat', { name: 'Fur hat', group: 'hat', mats: ['fur', 'whitefur'], deco: ['gem', 'feather'], grades: ['Coonskin cap', 'Fur cap', 'Ear-flap hat', 'Tall fur hat'], col2: '#8E2A33', hair: { line: 94 },
  build(H, s, P) { // a cloth or fur top in a round of fur
    const g = s.grade, rim = P.m, top = g === 3 ? '#8E2A33' : shade(P.m, 0.85);
    if (g === 0) { H.L = 'under'; const tl = qcurve([136, 56], [162, 40], [172, 12], 7); tl.forEach(([x, y], k) => H.shape(circ(x, y, 12 - k * 0.9), { color: k % 2 ? '#4A3B33' : P.m, shadow: 2 })); H.L = 'over'; }
    if (g === 2) for (const sd of [-1, 1]) H.shape(furRim(100 + sd * 54, 116, 6, 14, 5, 9, 0, 360) + ' ' + ell(100 + sd * 54, 116, 10, 18), { color: rim, shadow: 3 });
    const C = condOf(s, P, { at: [80, 62], edge: [50, 70, -160] });
    const dome = g === 3 ? lathe([[44, 0], [44, 38], [40, 42], [0, 42]], { cy: 92 }) : lathe([[46, 0], [44, 12], [36, 24], [0, 30]], { cy: 92 });
    H.shape(dome, { color: top, name: 'top', cut: C.cut, decor: C.decor + (g === 3 ? `<path d="M 100 ${f(92 - 42 - 26)} V ${f(92 - 42 + 26)} M ${f(100 - 40)} ${f(92 - 42)} H ${f(100 + 40)}" stroke="${P.t}" stroke-width="4" opacity="0.9"/>` : '') });
    H.shape(furRim(100, 92, 50, 18, 18, 9.5, 0, 360) + ' ' + ell(100, 92, 50, 16), { color: rim, shadow: 3, on: null });
    if (s.deco.includes('gem') || g === 3) gemSetting(H, P, 100, 104, 5, GEMS.red);
    if (s.deco.includes('feather')) feather(H, 122, 96, -70, 42, '#F2EADA');
  } });

// --- helms --------------------------------------------------------------------------------------------------------------
// the Warhelm's bowl: (100,36) top, rim at 108, 54 wide each side; w/top/rim/pointed change it
function bowl(w = 54, top = 36, rim = 108, pt = 0, flat = 0) {
  const x0 = 100 - w, x1 = 100 + w;
  if (flat) return `M ${x0} ${rim} C ${x0 - 2} ${f(top + 30)} ${x0} ${f(top + 4)} ${f(x0 + 14)} ${top} L ${f(x1 - 14)} ${top} C ${x1} ${f(top + 4)} ${x1 + 2} ${f(top + 30)} ${x1} ${rim} C ${x1 - 4} ${rim + 4} ${x1 - 14} ${rim + 4} ${x1 - 24} ${rim} L ${x0 + 24} ${rim} C ${x0 + 14} ${rim + 4} ${x0 + 4} ${rim + 4} ${x0} ${rim} Z`;
  return `M ${x0} ${rim} C ${f(x0 - w * 0.11)} ${f(rim - (rim - top) * 0.69 * (1 - pt * 0.3))} ${f(100 - w * 0.63 * (1 - pt))} ${f(top + pt * 6)} 100 ${top} C ${f(100 + w * 0.63 * (1 - pt))} ${f(top + pt * 6)} ${f(x1 + w * 0.11)} ${f(rim - (rim - top) * 0.69 * (1 - pt * 0.3))} ${x1} ${rim} C ${x1 - 4} ${rim + 4} ${x1 - 14} ${rim + 4} ${x1 - 24} ${rim} L ${x0 + 24} ${rim} C ${x0 + 14} ${rim + 4} ${x0 + 4} ${rim + 4} ${x0} ${rim} Z`;
}
const HELM_HAIR = { line: 100 };
const helmMats = ['iron', 'steel', 'bronze', 'blackiron', 'gold', 'copper'];
function shell(H, s, P, d, o = {}) {
  const C = condOf(s, P, { at: o.at || [80, 62], edge: o.edge || [60, 54, -132] });
  return H.shape(d, { color: P.m, split: P.metal, name: o.name || 'shell', cut: C.cut, shadow: o.shadow ?? 5, decor: C.decor + (P.metal && o.strip !== false ? midStrip(o.y0 ?? 40, o.y1 ?? 96) : '') + (o.decor || '') });
}
def('leathercap', { name: 'Leather cap', group: 'helm', mats: ['leather', 'hide', 'felt'], deco: ['studs', 'band'], cond: ['none', 'torn', 'patched', 'cracked'], grades: ['Skull cap', 'Ear-flap cap', 'Banded cap', 'Reinforced cap'], hair: HELM_HAIR,
  build(H, s, P) { // boiled leather sewn in four panels; flaps over the ears; iron bands over it at the top grades
    const g = s.grade, seams = [-1, 1].map((sd) => stroke(`M 100 42 C ${f(100 + sd * 34)} 52 ${f(100 + sd * 44)} 76 ${f(100 + sd * 46)} 100`, shade(P.m, 0.55), 2.2, 0.6)).join('') + stroke('M 100 42 L 100 96', shade(P.m, 0.55), 2.2, 0.6);
    if (g >= 1) for (const sd of [-1, 1]) H.shape(blob([[100 + sd * 44, 92], [100 + sd * 56, 96], [100 + sd * 58, 120], [100 + sd * 50, 130], [100 + sd * 44, 118]], 0.9), { color: shade(P.m, 0.95), shadow: 3 });
    shell(H, s, P, 'M 50 100 C 44 68 64 40 100 40 C 136 40 156 68 150 100 C 136 92 118 89 100 89 C 82 89 64 92 50 100 Z', { decor: seams });
    if (g >= 2) { const iron = MATS.iron.c; H.shape(band([[52, 94], [100, 84], [148, 94]], 4.5), { color: iron, split: true, shadow: 2 }); if (g === 3) H.shape(band([[100, 40], [100, 64], [100, 88]], 5), { color: iron, split: true, shadow: 2 }); }
    if (g === 3 || s.deco.includes('studs')) studs(H, P, [[62, 92], [78, 87], [122, 87], [138, 92], [100, 54], [100, 70]].slice(0, g === 3 ? 6 : 4));
  } });
def('pothelm', { name: 'Pot helm', group: 'helm', mats: ['iron', 'copper', 'bronze', 'blackiron'], deco: ['studs', 'plume', 'horns'], cond: ['none', 'dented', 'cracked', 'patched'], grades: ['Cooking pot', 'Pot helm', 'Rimmed pot', 'Ridged pot'], hair: HELM_HAIR,
  build(H, s, P) { // a round iron bowl; the crude one is a real pot, handles and all
    const g = s.grade;
    if (g === 0) for (const sd of [-1, 1]) H.shape(rr(100 + sd * 58, 92, 14, 8, 4), { color: shade(P.m, 0.8), split: P.metal, shadow: 3 });
    const d = g === 0 ? 'M 48 100 L 48 62 C 48 48 70 40 100 40 C 130 40 152 48 152 62 L 152 100 C 136 94 118 92 100 92 C 82 92 64 94 48 100 Z' : bowl(52, 40, 104);
    shell(H, s, P, d, { y0: 44, y1: 92 });
    if (g === 0) H.shape(ell(100, 48, 50, 9), { color: shade(P.m, 0.7), shadow: 0, on: ['shell'], split: P.metal });
    if (g >= 2) H.shape('M 44 94 C 70 82 130 82 156 94 L 158 104 C 140 112 60 112 42 104 Z', { color: shade(P.m, 0.92), split: P.metal, shadow: 3 });
    if (g === 3) H.shape(ribbon([[100, 36], [100, 60], [100, 86]], (t) => 3 + 2 * Math.sin(Math.PI * t)), { color: light(P.m, 1.04), split: P.metal, shadow: 2, splitX: 100 });
    if (g === 3 || s.deco.includes('studs')) studs(H, P, [56, 72, 88, 112, 128, 144].map((x) => [x, 100 - 10 * Math.sin(Math.PI * (x - 44) / 112)]));
    if (s.deco.includes('plume')) plume(H, [[100, 38], [104, 28], [110, 20], [118, 14]], 7, '#C94536', { taper: true });
    if (s.deco.includes('horns')) horns(H, P, 0, '#E4D6B2', [58, 64]);
  } });
def('kettle', { name: 'Kettle hat', group: 'helm', mats: helmMats, deco: ['studs', 'plume', 'band'], cond: ['none', 'dented', 'cracked'], grades: ['Narrow kettle', 'Kettle hat', 'Ridged kettle', 'Fluted kettle'], hair: BRIM_HAIR,
  build(H, s, P) { // the Crossbowman's, lifted: an iron brim (the Haymaker frame) round a dome with a light ridge
    const g = s.grade, R = [62, 72, 74, 78][g];
    const C = condOf(s, P, { at: [58, 84], edge: [100 - R * 0.7, BY + R * FL * 0.7, 135] });
    const brim = g === 3 ? blob(ellPts(100, BY, R, R * FL, 0, 360, 20).map(([x, y], i) => [x + (i % 2 ? 0 : (x - 100) * 0.04), y + (i % 2 ? 0 : (y - BY) * 0.06)]), 0.9) : ell(100, BY, R, R * FL);
    H.shape(brim, { color: P.m, split: P.metal, name: 'brim', cut: C.cut, decor: C.decor + (g >= 2 ? `<path d="${ell(100, BY, R - 5, (R - 5) * FL)}" fill="none" stroke="${shade(P.m, 0.6)}" stroke-width="2.6" opacity="0.5"/>` : '') });
    const crown = 'M56 60 C54 34 75 24 100 24 C125 24 146 34 144 60 C144 74 125 82 100 82 C75 82 56 74 56 60 Z';
    H.shape(g === 3 ? crown + ' ' + circles([[66, 44, 12], [82, 32, 12], [118, 32, 12], [134, 44, 12]]) : crown, { color: P.m, split: P.metal, on: ['brim'], decor: P.metal ? `<rect x="96" y="20" width="8" height="64" fill="#FFFFFF" opacity="${g >= 2 ? 0.75 : 0.6}"/>` : '' });
    if (g >= 2) H.shape(ribbon([[100, 24], [100, 50], [100, 80]], () => 4.5), { color: light(P.m, 1.06), split: P.metal, shadow: 2 });
    if (s.deco.includes('band')) H.shape('M 56 62 C 66 74 134 74 144 62 L 144 68 C 134 82 66 82 56 68 Z', { color: '#9A6238', shadow: 1.5 });
    if (g === 3 || s.deco.includes('studs')) studs(H, P, ellPts(100, BY, R - 7, (R - 7) * FL, 20, 160, 7));
    if (s.deco.includes('plume')) plume(H, [[118, 36], [126, 28], [134, 22], [142, 18]], 7, '#C94536', { taper: true });
  } });
def('nasal', { name: 'Nasal helm', group: 'helm', mats: helmMats, deco: ['studs', 'plume', 'horns', 'wings'], cond: ['none', 'dented', 'cracked'], grades: ['Iron cone', 'Nasal helm', 'Banded nasal', 'Nasal and mail'], hair: HELM_HAIR,
  build(H, s, P) { // a pointed bowl with a bar down over the nose; ribs and a mail curtain at the top grades
    const g = s.grade;
    if (g === 3) { H.L = 'under'; H.shape('M 40 92 C 34 120 40 146 56 156 L 144 156 C 160 146 166 120 160 92 Z', { color: MATS.iron.c, split: true, shadow: 3, decor: Array.from({ length: 7 }, (_, r) => Array.from({ length: 16 }, (_, c) => { const x = 36 + c * 8.4 + (r % 2) * 4.2, y = 96 + r * 9; return `<path d="M ${f(x - 3.6)} ${f(y)} Q ${f(x)} ${f(y + 5)} ${f(x + 3.6)} ${f(y)}" fill="none" stroke="#4E5468" stroke-width="1.6" opacity="0.5"/>`; }).join('')).join('') }); H.L = 'over'; }
    if (s.deco.includes('horns')) horns(H, P, 1, '#E4D6B2');
    if (s.deco.includes('wings')) wings(H, P, 1);
    shell(H, s, P, bowl(52, 26, 104, 0.7), { y0: 30, y1: 94 });
    if (g >= 1) H.shape('M 46 92 C 70 84 130 84 154 92 L 154 104 C 148 108 140 108 130 104 L 70 104 C 60 108 52 108 46 104 Z', { color: g >= 2 ? P.t : shade(P.m, 0.92), split: true, shadow: 3, on: ['shell'] });
    if (g >= 1) H.shape('M 95 96 L 105 96 L 104 128 C 103 131 97 131 96 128 Z', { color: g >= 2 ? P.t : P.m, split: true, shadow: 3 });
    if (g >= 2) for (const x of [-30, 0, 30]) H.shape(ribbon(qcurve([100 + x * 0.12, 28], [100 + x * 0.8, 50], [100 + x * 1.4, 90], 7), () => 3.2), { color: P.t, split: true, shadow: 2, catch: false });
    if (g === 3) H.shape(circ(100, 26, 5), { color: P.t, shadow: 2 });
    if (s.deco.includes('studs')) studs(H, P, [60, 80, 120, 140].map((x) => [x, 98 - 4 * Math.sin(Math.PI * (x - 46) / 108)]));
    if (s.deco.includes('plume')) plume(H, [[100, 26], [104, 16], [110, 8]], 7, '#C94536', { taper: true });
  } });
def('greathelm', { name: 'Great helm', group: 'helm', mats: helmMats, deco: ['horns', 'wings', 'plume', 'studs'], cond: ['none', 'dented', 'cracked'], grades: ['Bucket helm', 'Great helm', 'Sugarloaf helm', 'Crested helm'], col2: '#C94536', hair: { line: 100 },
  build(H, s, P) { // a drum round the whole head: the flat top shows, the face is a plate with an eye slit
    const g = s.grade, top = g === 2 ? 22 : 40;
    if (s.deco.includes('horns') || g === 3) horns(H, P, g === 3 ? 2 : 1, '#E4D6B2', [56, 62]);
    if (s.deco.includes('wings')) wings(H, P, 2, '#F2EADA', 70);
    const body = g === 2 ? 'M 46 146 L 46 76 C 46 56 70 34 100 22 C 130 34 154 56 154 76 L 154 146 C 140 154 120 156 100 156 C 80 156 60 154 46 146 Z' : `M 46 146 L 46 ${top + 18} C 46 ${top + 4} 70 ${top} 100 ${top} C 130 ${top} 154 ${top + 4} 154 ${top + 18} L 154 146 C 140 154 120 156 100 156 C 80 156 60 154 46 146 Z`;
    shell(H, s, P, body, { y0: top, y1: 156, edge: [48, 120, 180], at: [76, 120] });
    if (g !== 2) H.shape(ell(100, top + 14, 50, 14), { color: light(P.m, 1.06), split: P.metal, shadow: 0, on: ['shell'] });
    // the slit and its breaths; the cross from the plain grade on
    H.raw(`<path d="M 56 108 C 76 104 124 104 144 108 L 144 113 C 124 109 76 109 56 113 Z" fill="${INK}" opacity="0.85"/>`);
    if (g === 0) H.raw([70, 82, 118, 130].map((x) => `<circle cx="${x}" cy="128" r="2" fill="${INK}" opacity="0.8"/>`).join(''));
    if (g >= 1) { H.shape(rr(100, 128, 9, 46, 3) + ' ' + rr(100, 100, 9, 14, 3), { color: P.t, split: true, shadow: 2 }); H.raw([118, 126, 134, 118, 126, 134].map((x, i) => `<circle cx="${x}" cy="${i < 3 ? 124 : 134}" r="1.8" fill="${INK}" opacity="0.8"/>`).join('')); }
    if (g === 3) { H.shape(ell(100, top + 12, 30, 8), { color: P.t, shadow: 2 }); plume(H, [[100, top + 8], [100, top - 4], [102, top - 14], [106, top - 22]], 9, P.c2, { taper: true }); }
    if (s.deco.includes('plume') && g !== 3) plume(H, [[100, top + 8], [100, top - 4], [104, top - 14]], 8, P.c2, { taper: true });
    if (s.deco.includes('studs')) studs(H, P, [[54, 90], [146, 90], [54, 140], [146, 140]]);
    H.hair = { line: 100, face: true };
  } });
def('barbute', { name: 'Barbute', group: 'helm', mats: helmMats, deco: ['plume', 'studs', 'horns'], cond: ['none', 'dented', 'cracked'], grades: ['Open helm', 'Barbute', 'Keeled barbute', 'Crested barbute'], col2: '#C94536', hair: HELM_HAIR,
  build(H, s, P) { // the Gladiator's, lifted: a helm down to the jaw with a T-shaped opening; a keel and crest above
    const g = s.grade;
    if (s.deco.includes('horns')) horns(H, P, 1, '#E4D6B2');
    const T = 'M 91.6 152.4 C 66 150 46 130 46 98 C 46 64 66 40 100 40 C 134 40 154 64 154 98 C 154 130 134 150 108.4 152.4 L 108 128 C 108 122 112 119 118 118 L 128 117 C 134 116.5 136 112 135 108 C 132 103 118 101 100 101 C 82 101 68 103 65 108 C 64 112 66 116.5 72 117 L 82 118 C 88 119 92 122 92 128 Z';
    const open = 'M 70 150 C 56 142 46 124 46 98 C 46 64 66 40 100 40 C 134 40 154 64 154 98 C 154 124 144 142 130 150 L 128 124 C 128 108 116 100 100 100 C 84 100 72 108 72 124 Z';
    shell(H, s, P, g === 0 ? open : T, { y0: 42, y1: 100 });
    if (g >= 2) H.shape(ribbon([[100, 40], [100, 70], [100, 100]], (t) => 3.6 + 1.6 * Math.sin(Math.PI * t)), { color: light(P.m, 1.06), split: true, shadow: 2 });
    if (g === 3 || s.deco.includes('plume')) { H.L = 'over'; H.shape('M 92 94 C 89.3 91.1 88.5 79.2 88 72 C 87.5 64.8 87.5 47.7 88 40 C 88.5 32.3 90.4 18.5 92 14 C 93.6 9.5 97.9 6 100 6 C 102.1 6 106.4 9.5 108 14 C 109.6 18.5 111.5 32.3 112 40 C 112.5 47.7 112.5 64.8 112 72 C 111.5 79.2 110.7 91.1 108 94 C 105.3 96.9 94.7 96.9 92 94 Z', { color: P.c2, shadow: 4, decor: Array.from({ length: 10 }, (_, i) => stroke(`M 90 ${16 + i * 8} L 110 ${20 + i * 8}`, shade(P.c2, 0.6), 2, 0.5)).join('') }); }
    if (s.deco.includes('studs')) studs(H, P, [[60, 120], [140, 120], [58, 96], [142, 96]]);
  } });
def('sallet', { name: 'Sallet', group: 'helm', mats: helmMats, deco: ['plume', 'studs'], cond: ['none', 'dented', 'cracked'], grades: ['Open sallet', 'Visored sallet', 'Long-tailed sallet', 'Sallet and bevor'], col2: '#E9E4DA', hair: HELM_HAIR,
  build(H, s, P) { // a round helm whose tail sweeps out behind (up the picture); a visor over the eyes; a chin guard last
    const g = s.grade, tail = [8, 10, 20, 20][g];
    H.shape(`M 32 ${f(58 - tail * 0.3)} C 40 ${f(30 - tail)} 160 ${f(30 - tail)} 168 ${f(58 - tail * 0.3)} C 150 50 50 50 32 ${f(58 - tail * 0.3)} Z`, { color: shade(P.m, 0.92), split: P.metal, name: 'tail', shadow: 3 });
    const d = bowl(51, 34, 104);
    shell(H, s, P, d, { y0: 36, y1: 96 });
    if (g >= 1) { H.shape('M 50 100 C 64 92 136 92 150 100 L 150 116 C 136 110 64 110 50 116 Z', { color: P.m, split: true, shadow: 4 }); H.raw(`<path d="M 62 104 C 80 100 120 100 138 104 L 138 107.5 C 120 104 80 104 62 107.5 Z" fill="${INK}" opacity="0.85"/>`); }
    if (g === 3) H.shape('M 56 128 C 60 150 80 160 100 160 C 120 160 140 150 144 128 C 132 138 116 142 100 142 C 84 142 68 138 56 128 Z', { color: P.m, split: true, shadow: 3 });
    if (g >= 2 || s.deco.includes('studs')) studs(H, P, [[54, 104], [146, 104]], 3.2);
    if (s.deco.includes('plume')) plume(H, [[100, 30], [94, 20], [86, 12], [76, 8]], 8, P.c2, { taper: true });
  } });
def('horned', { name: 'Horned helm', group: 'helm', mats: helmMats, deco: ['studs', 'gem'], cond: ['none', 'dented', 'cracked'], grades: ['Nub-horned cap', 'Horned helm', "Ram's helm", 'Great-horned helm'], hair: HELM_HAIR,
  build(H, s, P) { // the Warhelm's, lifted: the bowl split light/dark on the centre line, a gold brow band, horns
    const g = s.grade;
    horns(H, P, g, '#E4D6B2');
    shell(H, s, P, bowl(54, 36, 108), { y0: 36, y1: 96 });
    H.shape('M46 95 H154 V108 C148 112 140 112 130 108 L70 108 C60 112 52 112 46 108 Z', { color: g === 0 ? shade(P.m, 0.9) : P.t, split: true, shadow: 3, on: ['shell'] });
    if (g === 3) { for (const x of [-30, 0, 30]) H.shape(poly([[100 + x - 5, 96], [100 + x, 84], [100 + x + 5, 96]]), { color: P.t, split: true, shadow: 2 }); }
    if (s.deco.includes('studs')) studs(H, P, [56, 72, 88, 112, 128, 144].map((x) => [x, 101.5]));
    if (s.deco.includes('gem')) gemSetting(H, P, 100, 101, 4.4);
  } });
def('winged', { name: 'Winged helm', group: 'helm', mats: helmMats, deco: ['studs', 'gem', 'plume'], cond: ['none', 'dented', 'cracked'], grades: ['Feathered cap', 'Winged helm', 'Great-winged helm', 'Crested winged helm'], hair: HELM_HAIR,
  build(H, s, P) { // the Valkyrie's, lifted: a round-topped cap, a wide gold band, white wings at the temples
    const g = s.grade;
    wings(H, P, g);
    shell(H, s, P, 'M 50 102 L 50 72 C 50 50 72 36 100 36 C 128 36 150 50 150 72 L 150 102 C 136 92 118 88 100 88 C 82 88 64 92 50 102 Z', { y0: 36, y1: 88 });
    H.shape('M 50 84 C 70 70 130 70 150 84 L 150 102 C 136 92 118 88 100 88 C 82 88 64 92 50 102 Z', { color: P.t, split: true, shadow: 3, on: ['shell'] });
    if (g >= 2 || s.deco.includes('gem')) gemSetting(H, P, 100, 82, 5, GEMS.blue);
    if (g === 3 || s.deco.includes('plume')) plume(H, [[100, 74], [100, 60], [100, 48], [100, 38], [101, 28]], 6.5, '#F2EADA', { taper: true });
    if (s.deco.includes('studs')) studs(H, P, [62, 80, 120, 138].map((x) => [x, 90 - 6 * Math.sin(Math.PI * (x - 50) / 100)]));
  } });
def('kabuto', { name: 'Kabuto', group: 'helm', mats: ['lacquer', 'iron', 'blackiron', 'gold'], deco: ['gem', 'plume'], cond: ['none', 'dented', 'cracked'], grades: ["Footman's kabuto", 'Kabuto', 'Moon-crest kabuto', "General's kabuto"], col2: '#D8742F', hair: HELM_HAIR,
  build(H, s, P) { // the Samurai's, lifted: a bowl, a wide neck guard flaring at the sides, a crest at the brow
    const g = s.grade, lace = P.c2, wide = [-16, 0, 4, 10][g];
    const guard = `M 100 ${34} C 112 34 ${130.4 + wide * 0.3} 34.4 ${140 + wide * 0.4} 38 C ${149.6 + wide} 41.6 ${159.2 + wide} 50.2 ${164 + wide} 58 C ${168.8 + wide} 65.8 ${172 + wide} 81 ${172 + wide} 90 C ${172 + wide} 99 ${167.9 + wide} 112.9 ${164 + wide} 118 C ${160.1 + wide} 123.1 ${155.6 + wide} 125.2 146 124 C 136.4 122.8 113.8 110 100 110 C 86.2 110 63.6 122.8 54 124 C ${44.4 - wide} 125.2 ${39.9 - wide} 123.1 ${36 - wide} 118 C ${32.1 - wide} 112.9 ${28 - wide} 99 ${28 - wide} 90 C ${28 - wide} 81 ${31.2 - wide} 65.8 ${36 - wide} 58 C ${40.8 - wide} 50.2 ${50.4 - wide} 41.6 ${60 - wide * 0.4} 38 C ${69.6 - wide * 0.3} 34.4 88 34 100 34 Z`;
    H.shape(guard, { color: shade(P.m, 0.9), split: P.metal, name: 'guard', decor: [96, 110, 124].map((y) => `<path d="M 20 ${y} Q 100 ${y - 60} 180 ${y}" fill="none" stroke="${lace}" stroke-width="3" opacity="0.8"/>`).join('') });
    if (g === 3) for (const sd of [-1, 1]) H.shape(blob([[100 + sd * 46, 90], [100 + sd * 60, 84], [100 + sd * 72, 92], [100 + sd * 66, 108], [100 + sd * 52, 106]], 0.9), { color: P.m, split: P.metal, shadow: 3 });
    shell(H, s, P, 'M 52 106 C 46 62 68 40 100 40 C 132 40 154 62 148 106 C 138 98 124 92 100 92 C 76 92 62 98 52 106 Z', { y0: 40, y1: 92, decor: g >= 1 ? [100, 80, 120, 62, 138].map((x) => `<path d="M ${x} 42 L ${f(100 + (x - 100) * 1.15)} 96" stroke="#FFFFFF" stroke-width="2.4" opacity="0.25"/>`).join('') : '' });
    H.shape('M 60 102 C 74 92 126 92 140 102 L 136 108 C 122 100 78 100 64 108 Z', { color: P.t, split: true, shadow: 2 });
    if (g === 1) for (const sd of [-1, 1]) H.shape(sd < 0 ? 'M 94 98 C 82 80 64 50 50 18 C 60 50 76 82 86 100 Z' : 'M 106 98 C 118 80 136 50 150 18 C 140 50 124 82 114 100 Z', { color: P.t, split: true, shadow: 3 });
    if (g >= 2) H.shape('M 100 98 C 84 96 64 82 54 58 C 70 76 86 84 100 84 C 114 84 130 76 146 58 C 136 82 116 96 100 98 Z', { color: P.t, split: true, shadow: 3 });
    if (g === 3) H.shape(circ(100, 60, 9), { color: P.t, shadow: 3, decor: `<circle cx="100" cy="60" r="4" fill="${shade(P.t, 0.6)}"/>` });
    H.shape(circ(100, 96, 5), { color: P.t, shadow: 2 });
    if (s.deco.includes('gem')) gem(H, 100, 96, 3.6, GEMS.red);
    if (s.deco.includes('plume')) plume(H, [[100, 42], [100, 30], [102, 20]], 7, '#3B3542', { taper: true });
  } });
def('gladiator', { name: 'Gladiator helm', group: 'helm', mats: ['bronze', 'iron', 'steel', 'gold'], deco: ['studs', 'gem'], cond: ['none', 'dented', 'cracked'], grades: ['Grille helm', 'Crested helm', 'Finned helm', "Champion's helm"], col2: '#C94536', hair: { line: 100 },
  build(H, s, P) { // a wide-brimmed arena helm: a grille over the whole face, a tall crest from brow to nape
    const g = s.grade, B = [0, 6, 10, 14][g];
    H.shape(`M ${36 - B} 104 C ${30 - B} 80 ${40 - B} 60 56 54 L 144 54 C ${160 + B} 60 ${170 + B} 80 ${164 + B} 104 C ${150 + B} 112 140 110 132 106 L 68 106 C 60 110 ${50 - B} 112 ${36 - B} 104 Z`, { color: shade(P.m, 0.92), split: P.metal, name: 'brim' });
    shell(H, s, P, 'M 54 146 L 52 82 C 52 56 72 40 100 40 C 128 40 148 56 148 82 L 146 146 C 132 154 116 156 100 156 C 84 156 68 154 54 146 Z', { y0: 40, y1: 100, on: ['brim'] });
    H.shape('M 64 100 C 80 96 120 96 136 100 L 134 144 C 122 150 78 150 66 144 Z', { color: shade(P.m, 0.8), split: true, shadow: 3, decor: Array.from({ length: 5 }, (_, r) => Array.from({ length: 7 }, (_, c) => `<circle cx="${70 + c * 10}" cy="${106 + r * 9}" r="2.8" fill="${INK}" opacity="0.8"/>`).join('')).join('') });
    const crest = g === 0 ? null : g === 1 ? [[100, 96], [100, 40], [100, 22], [100, 10]] : [[100, 96], [100, 44], [100, 26], [100, 10], [100, 0]];
    if (crest) H.shape('M 92 94 C 89.3 91.1 88.5 79.2 88 72 C 87.5 64.8 87.5 47.7 88 40 C 88.5 32.3 90.4 18.5 92 14 C 93.6 9.5 97.9 6 100 6 C 102.1 6 106.4 9.5 108 14 C 109.6 18.5 111.5 32.3 112 40 C 112.5 47.7 112.5 64.8 112 72 C 111.5 79.2 110.7 91.1 108 94 C 105.3 96.9 94.7 96.9 92 94 Z', { color: g === 3 ? P.c2 : P.m, split: g !== 3 && P.metal, shadow: 4, decor: g === 3 ? Array.from({ length: 10 }, (_, i) => stroke(`M 90 ${16 + i * 8} L 110 ${20 + i * 8}`, shade(P.c2, 0.6), 2, 0.5)).join('') : '' });
    if (g >= 2) for (const sd of [-1, 1]) H.shape(blob([[100 + sd * 12, 40], [100 + sd * 26, 22], [100 + sd * 22, 44], [100 + sd * 14, 58]], 0.9), { color: P.m, split: P.metal, shadow: 3 });
    if (g === 3 || s.deco.includes('studs')) studs(H, P, [[60, 90], [140, 90], [58, 120], [142, 120]]);
    if (s.deco.includes('gem')) gemSetting(H, P, 100, 98, 4.4);
  } });
def('morion', { name: 'Morion', group: 'helm', mats: helmMats, deco: ['plume', 'studs'], cond: ['none', 'dented', 'cracked'], grades: ['Cabasset', 'Morion', 'High-combed morion', 'Etched morion'], col2: '#E9E4DA', hair: BRIM_HAIR,
  build(H, s, P) { // a brim that sweeps up to points front and back, a comb along the top
    const g = s.grade;
    const brim = g === 0 ? ell(100, 76, 62, 36) : 'M 100 10 C 112 26 132 40 160 50 C 172 56 172 80 160 90 C 140 104 116 106 100 124 C 84 106 60 104 40 90 C 28 80 28 56 40 50 C 68 40 88 26 100 10 Z';
    const C = condOf(s, P, { at: [78, 66], edge: [36, 70, 180] });
    H.shape(brim, { color: P.m, split: P.metal, name: 'brim', cut: C.cut, decor: C.decor });
    const dome = g === 0 ? 'M 62 84 C 58 54 76 36 100 34 C 124 36 142 54 138 84 C 126 92 74 92 62 84 Z' : 'M 60 86 C 56 58 74 42 100 40 C 126 42 144 58 140 86 C 126 96 74 96 60 86 Z';
    H.shape(dome, { color: P.m, split: P.metal, on: ['brim'], decor: midStrip(40, 92, 6, 0.5) + (g === 3 ? [70, 84, 116, 130].map((x) => `<path d="M ${x} 52 C ${x + 6} 64 ${x - 6} 74 ${x} 86" fill="none" stroke="${P.t}" stroke-width="2.4" opacity="0.8"/>`).join('') : '') });
    if (g === 0) H.shape(ribbon([[100, 36], [102, 26], [106, 20]], (t) => 3.6 - t), { color: P.m, split: true, shadow: 2 });
    if (g >= 1) { const hgt = g >= 2 ? 16 : 9; H.shape(`M 100 ${36 - hgt} C 112 ${38 - hgt} 112 60 104 92 L 96 92 C 88 60 88 ${38 - hgt} 100 ${36 - hgt} Z`, { color: light(P.m, 1.04), split: true, shadow: 3 }); }
    if (g >= 2 || s.deco.includes('studs')) studs(H, P, [[62, 86], [76, 92], [124, 92], [138, 86]], 2.8);
    if (s.deco.includes('plume')) feather(H, 128, 82, -40, 44, P.c2);
  } });
def('skullhelm', { name: 'Skull helm', group: 'helm', mats: ['bone', 'blackiron', 'gold'], deco: ['gem', 'studs'], cond: ['none', 'cracked', 'dented'], grades: ['Goat skull', 'Ox skull', 'Beast skull', 'Dragon skull'], hair: HELM_HAIR,
  build(H, s, P) { // a beast's skull worn on the head, its muzzle forward over the brow, horns sweeping back
    const g = s.grade;
    horns(H, P, [0, 1, 2, 3][g], g === 0 ? '#CDBF9A' : '#B8A47A', [60, 66]);
    const skull = g === 3 ? 'M 50 100 C 42 66 62 34 100 32 C 138 34 158 66 150 100 L 138 96 C 132 104 124 108 118 104 L 112 120 L 100 128 L 88 120 L 82 104 C 76 108 68 104 62 96 Z' : 'M 52 98 C 44 66 64 38 100 36 C 136 38 156 66 148 98 L 136 94 C 130 102 124 104 118 100 L 112 114 L 100 120 L 88 114 L 82 100 C 76 104 70 102 64 94 Z';
    shell(H, s, P, skull, { strip: false, decor: `<ellipse cx="78" cy="74" rx="9" ry="7" fill="${INK}" opacity="0.8"/><ellipse cx="122" cy="74" rx="9" ry="7" fill="${INK}" opacity="0.8"/>` + `<path d="M 96 100 L 100 92 L 104 100 Z" fill="${INK}" opacity="0.7"/>` });
    if (g === 3) for (const sd of [-1, 1]) for (const k of [0, 1, 2]) H.shape(poly([[100 + sd * (20 + k * 12), 46 - k * 2], [100 + sd * (24 + k * 12), 30 - k * 4], [100 + sd * (30 + k * 12), 48 - k * 2]]), { color: P.m, shadow: 2 });
    if (g >= 1) for (const sd of [-1, 1]) H.shape(poly([[100 + sd * 8, 116], [100 + sd * 10, 126], [100 + sd * 13, 115]]), { color: light(P.m, 1.05), shadow: 1.5 });
    if (s.deco.includes('gem')) gem(H, 100, 54, 5, GEMS.red);
    if (s.deco.includes('studs')) studs(H, P, [[70, 54], [130, 54], [100, 44]]);
  } });

// --- crowns and bands that leave the hair as it is ---------------------------------------------------------------------
const CROWN_HAIR = { up: true };
// a ring standing on the head: rings from 0 to h round (100, cy) rx r, seen at a 1:2 slant, its inside showing
function crownRing(H, s, P, r, h, cy, o = {}) {
  const fl = o.flat ?? 0.5, rise = o.rise ?? 1;
  const outer = lathe([[r, 0], [r * 1.02, h]], { cy, flat: fl, rise });
  const hole = ell(100, cy - h * rise, r * 0.9, r * 0.9 * fl);
  const C = condOf(s, P, { at: [78, cy], edge: [100 - r, cy - h / 2, 180] });
  H.shape(outer + ' ' + hole, { color: P.m, split: P.metal, rule: 'evenodd', name: 'ring', cut: C.cut, decor: C.decor + (P.metal ? `<rect x="${f(100 - r * 0.75)}" y="${f(cy - h)}" width="7" height="${f(h + r * fl)}" fill="#FFFFFF" opacity="0.4"/>` : '') });
  return { top: cy - h * rise, fl };
}
// points standing up from the ring's top edge, round the ring at angles (front points drawn last)
function crownPoints(H, P, r, topY, fl, kinds) {
  const pts = kinds.map(([a, h, w, kind]) => { const t = a * Math.PI / 180; return { x: 100 + Math.cos(t) * r, y: topY + Math.sin(t) * r * fl, h, w, kind, back: Math.sin(t) < 0 }; });
  for (const p of pts.sort((a, b) => a.y - b.y)) {
    let d;
    if (p.kind === 'spike') d = poly([[p.x - p.w, p.y + 3], [p.x, p.y - p.h], [p.x + p.w, p.y + 3]]);
    else if (p.kind === 'fleur') d = blob([[p.x - p.w, p.y + 3], [p.x - p.w * 1.1, p.y - p.h * 0.5], [p.x - p.w * 0.4, p.y - p.h * 0.45], [p.x, p.y - p.h], [p.x + p.w * 0.4, p.y - p.h * 0.45], [p.x + p.w * 1.1, p.y - p.h * 0.5], [p.x + p.w, p.y + 3]], 0.7);
    else if (p.kind === 'ball') d = poly([[p.x - p.w * 0.5, p.y + 3], [p.x, p.y - p.h * 0.7], [p.x + p.w * 0.5, p.y + 3]]) + ' ' + circ(p.x, p.y - p.h * 0.75, p.w * 0.55);
    else if (p.kind === 'nub') d = rr(p.x, p.y - p.h / 2 + 2, p.w * 1.6, p.h + 4, p.w * 0.6);
    else if (p.kind === 'leaf') d = blob([[p.x, p.y + 3], [p.x - p.w, p.y - p.h * 0.5], [p.x, p.y - p.h], [p.x + p.w, p.y - p.h * 0.5]], 0.9);
    H.shape(d, { color: p.back ? shade(P.m, 0.88) : P.m, split: P.metal, shadow: 2.5 });
  }
}
def('crown', { name: 'Crown', group: 'crown', mats: ['gold', 'silver', 'bronze', 'iron', 'bone', 'wood'], deco: ['gem', 'studs'], cond: ['none', 'dented', 'cracked'], grades: ['Spiked band', 'Crown', 'Fleured crown', 'Arched crown'], col2: '#8E2A33', hair: CROWN_HAIR,
  build(H, s, P) { // a ring standing on the head, points round its top; arches and an orb over a velvet cap at the top grade
    const g = s.grade, r = 44, h = [12, 14, 15, 15][g], cy = 74;
    if (g === 3) H.shape(lathe([[r * 0.9, h], [r * 0.82, h + 10], [r * 0.5, h + 17], [0, h + 19]], { cy, flat: 0.5 }), { color: P.c2, shadow: 3 });
    const { top, fl } = crownRing(H, s, P, r, h, cy);
    const kind = ['spike', 'spike', 'fleur', 'fleur'][g], n = [9, 5, 5, 5][g], ph = [12, 20, 22, 18][g], pw = [4.5, 7, 9, 8.5][g];
    const angs = Array.from({ length: n }, (_, i) => -90 + 180 + (i * 360) / n + (n === 5 ? 0 : 0));
    crownPoints(H, P, r, top, fl, angs.map((a) => [a, ph, pw, kind]));
    if (g === 3) { for (const a of [0, 90]) H.shape(band(qcurve([100 - r * Math.cos(a * Math.PI / 180) * 0.98, top + Math.sin(a * Math.PI / 180) * r * fl * 0.98 - 2], [100, top - 40], [100 + r * Math.cos(a * Math.PI / 180) * 0.98, top - Math.sin(a * Math.PI / 180) * r * fl * 0.98 - 2], 11), 3.4), { color: P.m, split: P.metal, shadow: 2 });
      H.shape(circ(100, top - 26, 7), { color: P.m, split: P.metal, shadow: 3 }); H.shape(rr(100, top - 36, 4, 14, 1.6) + ' ' + rr(100, top - 37, 12, 4, 1.6), { color: P.m, split: P.metal, shadow: 2 }); }
    if (g >= 2 || s.deco.includes('gem')) { gem(H, 100, cy + r * fl - h / 2 + 1, 4.6, GEMS.red); gem(H, 100 - r * 0.72, cy + r * fl * 0.7 - h / 2, 3.4, GEMS.blue, { shadow: 1.2 }); gem(H, 100 + r * 0.72, cy + r * fl * 0.7 - h / 2, 3.4, GEMS.blue, { shadow: 1.2 }); }
    if (s.deco.includes('studs')) studs(H, P, ellPts(100, cy - h / 2, r, r * fl, 20, 160, 6), 2.2);
  } });
def('circlet', { name: 'Circlet', group: 'crown', mats: ['gold', 'silver', 'bronze', 'copper', 'iron'], deco: ['gem', 'wings'], cond: ['none', 'dented'], grades: ['Wire circlet', 'Circlet', 'Peaked circlet', 'Winged circlet'], hair: CROWN_HAIR,
  build(H, s, P) { // folk's circlet, lifted: a band round the brow, a stone in front
    const g = s.grade, w = [2.4, 3.2, 3.6, 3.6][g];
    H.shape(`M 50 ${f(99.75 - w)} C 66 ${f(88.75 - w)} 134 ${f(88.75 - w)} 150 ${f(99.75 - w)} L 150.4 ${f(99.75 + w)} C 134 ${f(88.75 + w)} 66 ${f(88.75 + w)} 49.6 ${f(99.75 + w)} Z`, { color: P.m, split: P.metal, shadow: 2 });
    if (g >= 2) H.shape(poly([[86, 92], [100, 70], [114, 92]]), { color: P.m, split: P.metal, shadow: 2 });
    if (g >= 1 || s.deco.includes('gem')) gem(H, 100, g >= 2 ? 84 : 89.6, g >= 2 ? 5 : 5.4, GEMS.red);
    if (g >= 2) for (const sd of [-1, 1]) gem(H, 100 + sd * 30, 92, 3.2, GEMS.blue, { shadow: 1.2 });
    if (g === 3 || s.deco.includes('wings')) for (const sd of [-1, 1]) { const pts = [[0, 0], [-6, -8], [-6, -20], [2, -10], [4, -22], [10, -8]].map(([x, y]) => [100 + sd * (48 - x), 96 + y]); H.shape(blob(pts, 0.8), { color: P.m, split: P.metal, shadow: 2 }); }
  } });
def('tiara', { name: 'Tiara', group: 'crown', mats: ['gold', 'silver', 'bronze'], deco: ['gem'], cond: ['none', 'dented'], grades: ['Comb', 'Tiara', 'Jewelled tiara', 'Sunburst tiara'], hair: CROWN_HAIR,
  build(H, s, P) { // a half-ring on top of the hair from ear to ear, rising to a peak at the front (the Dame's)
    const g = s.grade, arc = (y0) => qcurve([56, y0 + 26], [100, y0 - 18], [144, y0 + 26], 13);
    H.shape(band(arc(86), [3, 4, 4.5, 4.5][g]), { color: P.m, split: P.metal, shadow: 2 });
    const spike = (x, y, h, w) => poly([[x - w, y + 2], [x, y - h], [x + w, y + 2]]);
    const base = arc(86);
    let d = '';
    if (g === 0) d = base.filter((_, i) => i % 2).map(([x, y]) => rr(x, y - 3, 3, 8, 1.4)).join(' ');
    if (g >= 1) d = spike(100, base[6][1], g >= 2 ? 22 : 16, 8) + ' ' + spike(base[4][0], base[4][1], 9, 5) + ' ' + spike(base[8][0], base[8][1], 9, 5);
    if (g === 3) d += ' ' + [2, 3, 5, 7, 9, 10].map((i) => spike(base[i][0], base[i][1], [0, 0, 8, 12, 0, 15, 0, 15, 0, 12, 8][i], 3.6)).join(' ');
    H.shape(d, { color: P.m, split: P.metal, shadow: 2 });
    if (g >= 2 || s.deco.includes('gem')) gem(H, 100, base[6][1] - 6, 4.6, GEMS.teal);
    if (g === 3) for (const i of [4, 8]) gem(H, base[i][0], base[i][1] - 1, 2.8, GEMS.red, { shadow: 1 });
  } });
def('laurel', { name: 'Wreath', group: 'crown', mats: ['leaf', 'gold', 'silver', 'wood'], deco: ['gem', 'flowers'], cond: ['none', 'torn'], grades: ['Twig wreath', 'Laurel wreath', 'Full laurel', 'Ribboned laurel'], col2: '#C94536', hair: CROWN_HAIR,
  build(H, s, P) { // two branches of leaves round the head, open over the brow, tied at the back
    const g = s.grade, n = [6, 8, 9, 9][g], rows = g >= 2 ? 2 : 1;
    if (g === 3) { H.L = 'under'; for (const sd of [-1, 1]) H.shape(ribbon([[100, 44], [100 + sd * 10, 30], [100 + sd * 18, 14]], (t) => 3 + 2 * t), { color: P.c2, shadow: 3 }); H.L = 'over'; }
    const leaf = (x, y, a, L) => { const pts = rot([[x, y], [x + L * 0.5, y - L * 0.22], [x + L, y], [x + L * 0.5, y + L * 0.22]], x, y, a); return blob(pts, 0.9); };
    for (const sd of [-1, 1]) {
      const spine = Array.from({ length: n + 2 }, (_, i) => { const a = (sd < 0 ? 268 - i * 150 / (n + 1) : 272 + i * 150 / (n + 1)) * Math.PI / 180; return [100 + 54 * Math.cos(a), 76 + 34 * Math.sin(a)]; });
      if (g === 0) H.shape(band(spine, 1.8), { color: '#7A5234', shadow: 2 });
      const ls = [];
      spine.slice(1, -1).forEach(([x, y], i) => { const nx = spine[i + 2][0] - spine[i][0], ny = spine[i + 2][1] - spine[i][1], a = Math.atan2(ny, nx) * 180 / Math.PI; for (let k = 0; k < rows; k++) ls.push(leaf(x, y, a + 180 + (k ? -sd * 40 : sd * 35), [12, 17, 17, 18][g])); });
      H.shape(ls.join(' '), { color: g === 0 ? '#8FA05A' : P.m, split: P.metal, shadow: 2.5, cut: s.cond === 'torn' && sd > 0 ? circ(150, 76, 9) : '' });
    }
    if (s.deco.includes('gem')) gem(H, 100, 52, 4.4);
    if (s.deco.includes('flowers')) flowers(H, P, [[60, 70, 8], [140, 70, 8]]);
  } });
def('flowercrown', { name: 'Flower crown', group: 'crown', mats: ['leaf'], deco: [], cond: ['none', 'torn'], grades: ['Daisy chain', 'Flower crown', 'Blossom crown', 'Trailing crown'], hair: CROWN_HAIR,
  build(H, s, P) { // a ring of flowers on the hair; bigger blooms, then vines trailing down the back
    const g = s.grade, n = [9, 7, 7, 7][g], r = [5.5, 8, 10.5, 10.5][g];
    if (g === 3) { H.L = 'under'; for (const sd of [-1, 1]) H.shape(ribbon([[100 + sd * 30, 52], [100 + sd * 44, 30], [100 + sd * 40, 8]], (t) => 3 - t), { color: '#6FA24E', shadow: 2 }); H.L = 'over'; }
    const pts = ellPts(100, 78, 52, 28, 0, 360, n);
    H.shape(ell(100, 78, 54, 30) + ' ' + ell(100, 78, 50, 26), { color: '#6FA24E', shadow: 2, rule: 'evenodd' });
    const leaves = pts.map(([x, y], i) => blob(rot([[x, y], [x + 8, y - 4], [x + 14, y], [x + 8, y + 4]], x, y, i * 50), 0.9)).join(' ');
    H.shape(leaves, { color: '#6FA24E', shadow: 2 });
    flowers(H, P, pts.sort((a, b) => a[1] - b[1]).map(([x, y]) => [x, y, r]), g === 0 ? ['#F2F0EA'] : ['#F2F0EA', '#E7B53E', '#D98BA0', '#7FA3D9']);
  } });
def('antlers', { name: 'Antler headdress', group: 'crown', mats: ['hide', 'leather', 'fur', 'cloth'], deco: ['gem', 'feather'], cond: ['none', 'torn', 'cracked'], grades: ['Spikes', 'Forked antlers', 'Stag antlers', 'Great antlers'], hair: CROWN_HAIR,
  build(H, s, P) { // antlers on a hide band round the head (the Poacher's: "keep the antlers, I like em")
    const g = s.grade, A = '#D9C9A3';
    for (const sd of [-1, 1]) {
      const X = (x) => 100 + sd * x, beam = g === 0 ? [[46, 86], [50, 66], [54, 52]] : g === 1 ? [[46, 86], [54, 62], [66, 42]] : [[46, 86], [54, 58], [68, 34], [80, 14]];
      let d = ribbon(beam.map(([x, y]) => [X(x), y]), (t) => 4.6 - 2.2 * t);
      const tines = g === 0 ? [] : g === 1 ? [[[52, 66], [40, 48]]] : g === 2 ? [[[52, 66], [36, 50]], [[60, 48], [52, 28]], [[70, 30], [82, 20]]] : [[[52, 66], [32, 52]], [[58, 50], [44, 30]], [[66, 36], [60, 14]], [[74, 24], [92, 14]], [[78, 16], [76, 0]]];
      for (const [[x0, y0], [x1, y1]] of tines) d += ' ' + ribbon(qcurve([X(x0), y0], [X((x0 + x1) / 2 + 2), (y0 + y1) / 2 + 3], [X(x1), y1], 6), (t) => 3.2 - 1.8 * t);
      H.shape(d, { color: A, shadow: 3, cut: s.cond === 'cracked' && sd > 0 ? poly([[X(60), 40], [X(80), 30], [X(76), 16], [X(56), 30]]) : '' });
    }
    const C = condOf(s, P, { at: [80, 94], edge: [70, 90, -90] });
    H.shape('M 48 92 C 66 80 134 80 152 92 L 152 104 C 134 92 66 92 48 104 Z', { color: P.m, shadow: 2, cut: C.cut, decor: C.decor });
    if (g === 3 || s.deco.includes('feather')) for (const sd of [-1, 1]) feather(H, 100 + sd * 50, 100, sd < 0 ? 120 : 60, 30, '#F2EADA', { w: 6 });
    if (s.deco.includes('gem')) gem(H, 100, 92, 4.4, GEMS.teal);
  } });

// --- masks pushed up onto the head ---------------------------------------------------------------------------------------
// worn tipped back on the top of the head (not over the face, which stays the folk's), turned a little to one side
function maskOn(H, s, P, d, decor, o = {}) {
  const T = frame(o.x ?? 104, o.y ?? 62, o.a ?? -12, o.k ?? 1.22);
  H.shape(band([[52, 98], [100, 86], [148, 98]], 2.2), { color: '#3B3542', shadow: 2 });
  const C = condOf(s, P, { at: [-14, -6], edge: [-30, 0, 180] });
  H.shape(d, { color: P.m, T, cut: C.cut, decor: decor + C.decor, shadow: 4 });
  if (s.grade >= 2) for (const sd of [-1, 1]) H.shape(ribbon([[100 + sd * 51, 98], [100 + sd * 55, 106], [100 + sd * 55, 113]], (t) => 2.6 - t) + ' ' + circ(100 + sd * 55, 116, 4.2), { color: P.c2 === '#3B3542' ? '#C94536' : P.c2, shadow: 2 });
}
def('foxmask', { name: 'Fox mask', group: 'mask', mats: ['wood', 'bone', 'lacquer'], deco: ['flowers'], cond: ['none', 'cracked'], grades: ['Carved fox', 'Fox mask', 'Tasselled fox', 'Gilded fox'], col2: '#C94536', hair: CROWN_HAIR,
  build(H, s, P) { // a white fox face tipped back on the head, ears to the back, the muzzle pointing up-front
    const g = s.grade, white = s.mat === 'wood' && g >= 1 ? '#F2EEE6' : P.m;
    const d = blob([[-26, 8], [-30, -10], [-22, -34], [-14, -18], [0, -22], [14, -18], [22, -34], [30, -10], [26, 8], [10, 24], [0, 30], [-10, 24]], 0.9);
    const paint = g === 0 ? '' : `<path d="M -22 -30 L -14 -16 L -20 -12 Z M 22 -30 L 14 -16 L 20 -12 Z" fill="${P.c2}"/><path d="M -16 -2 Q -9 -8 -3 -2 Q -9 0 -16 -2 Z M 16 -2 Q 9 -8 3 -2 Q 9 0 16 -2 Z" fill="${INK}" opacity="0.85"/><path d="M -6 -12 Q 0 -8 6 -12" stroke="${P.c2}" stroke-width="2.4" fill="none"/><circle cx="0" cy="26" r="3.4" fill="${INK}"/>`;
    maskOn(H, s, { ...P, m: white }, d, g === 0 ? `<path d="M -16 -2 Q -9 -8 -3 -2 Q -9 0 -16 -2 Z M 16 -2 Q 9 -8 3 -2 Q 9 0 16 -2 Z" fill="${INK}" opacity="0.85"/>` : paint + (g === 3 ? `<path d="M -26 8 L -30 -10 L -22 -34 L -14 -18" fill="none" stroke="${P.t}" stroke-width="3"/><path d="M 26 8 L 30 -10 L 22 -34 L 14 -18" fill="none" stroke="${P.t}" stroke-width="3"/>` : ''));
    if (s.deco.includes('flowers')) flowers(H, P, [[70, 92, 8]]);
  } });
def('onimask', { name: 'Demon mask', group: 'mask', mats: ['lacquer', 'wood', 'bone'], deco: [], cond: ['none', 'cracked'], grades: ['Carved demon', 'Demon mask', 'Horned demon', 'Gilded demon'], col: 'red', col2: '#3B3542', hair: CROWN_HAIR,
  build(H, s, P) { // a red horned face tipped back on the head, fangs to the front
    const g = s.grade, red = g === 0 ? MATS.wood.c : s.mat === 'lacquer' ? '#B8423A' : P.m;
    const d = blob([[-28, 4], [-30, -16], [-18, -30], [0, -32], [18, -30], [30, -16], [28, 4], [16, 22], [0, 26], [-16, 22]], 0.9);
    if (g >= 2) for (const sd of [-1, 1]) H.shape(poly(rot([[sd * 14, -26], [sd * 24, -50], [sd * 26, -22]], 0, 0, -10).map(([x, y]) => [104 + x, 60 + y])), { color: g === 3 ? P.t : '#E4D6B2', shadow: 3 });
    maskOn(H, s, { ...P, m: red }, d, `<path d="M -20 -6 Q -12 -14 -4 -6 Q -12 -2 -20 -6 Z M 20 -6 Q 12 -14 4 -6 Q 12 -2 20 -6 Z" fill="${g === 3 ? P.t : g === 0 ? INK : '#F2D04A'}"/><path d="M -18 -18 L -4 -12 M 18 -18 L 4 -12" stroke="${INK}" stroke-width="3" opacity="0.8"/><path d="M -12 12 Q 0 18 12 12 L 10 20 Q 0 24 -10 20 Z" fill="${INK}" opacity="0.85"/><path d="M -8 12 L -6 20 L -4 13 Z M 8 12 L 6 20 L 4 13 Z" fill="#F2EEE6"/>`, { y: 60, a: -10 });
    if (g === 3) H.shape(circ(104, 36, 4.5), { color: P.t, shadow: 2, T: '' });
  } });
def('woodmask', { name: 'Tribal mask', group: 'mask', mats: ['wood', 'bone', 'gold'], deco: ['feather'], cond: ['none', 'cracked'], grades: ['Bark mask', 'Carved mask', 'Feathered mask', 'Sun mask'], col2: '#E7B53E', hair: CROWN_HAIR,
  build(H, s, P) { // a long oval face tipped back on the head; feathers, then a ring of rays, round it
    const g = s.grade;
    if (g === 3) { const rays = Array.from({ length: 12 }, (_, i) => { const a = (i * 30) * Math.PI / 180; return poly([[100 + Math.cos(a - 0.12) * 26, 60 + Math.sin(a - 0.12) * 30], [100 + Math.cos(a) * 44, 60 + Math.sin(a) * 46], [100 + Math.cos(a + 0.12) * 26, 60 + Math.sin(a + 0.12) * 30]]); }).join(' '); H.shape(rays, { color: P.c2, shadow: 3 }); }
    if (g === 2 || s.deco.includes('feather')) for (const a of [-150, -120, -90, -60, -30]) feather(H, 100 + Math.cos(a * Math.PI / 180) * 18, 56 + Math.sin(a * Math.PI / 180) * 22, a, 30, a === -90 ? '#C94536' : '#F2EADA', { w: 6, curl: 0 });
    const d = blob([[-20, 0], [-18, -26], [0, -36], [18, -26], [20, 0], [12, 28], [0, 34], [-12, 28]], 0.9);
    maskOn(H, s, P, d, `<path d="M -14 -8 L -4 -8 L -6 -2 L -14 -3 Z M 14 -8 L 4 -8 L 6 -2 L 14 -3 Z" fill="${INK}" opacity="0.85"/>` + (g >= 1 ? `<path d="M -10 -22 H 10 M -12 14 H 12 M -8 20 H 8" stroke="${g === 3 ? P.t : P.c2}" stroke-width="3" opacity="0.85"/><rect x="-3" y="-4" width="6" height="14" rx="2" fill="${shade(P.m, 0.7)}"/>` : `<rect x="-6" y="12" width="12" height="4" rx="2" fill="${INK}" opacity="0.7"/>`), { x: 100, y: 60, a: 0 });
  } });

// --- odds ---------------------------------------------------------------------------------------------------------------
def('jester', { name: "Jester's cap", group: 'hat', mats: ['cloth', 'silk', 'velvet'], deco: ['gem'], grades: ['Sack cap', "Two-horned cap", "Three-horned cap", "Motley cap"], col: 'purple', col2: '#E7B53E', hair: { line: 98 },
  build(H, s, P) { // a cap whose floppy horns hang out over the sides, a bell at each tip (the Jester's)
    const g = s.grade, bells = [];
    const horn = (pts, col) => { H.shape(blob(pts, 0.9), { color: col, shadow: 3 }); };
    if (g === 0) { horn([[60, 70], [80, 40], [110, 30], [138, 28], [152, 40], [138, 48], [124, 58], [128, 74]], P.m); bells.push([150, 44]); }
    if (g >= 1) { // the Jester's two horns
      horn([[100, 38], [76, 46], [50, 46], [32, 48], [16, 58], [10, 76], [20, 84], [34, 80], [46, 90], [56, 104], [76, 96], [100, 98]], P.m);
      horn(mir([[100, 38], [76, 46], [50, 46], [32, 48], [16, 58], [10, 76], [20, 84], [34, 80], [46, 90], [56, 104], [76, 96], [100, 98]]), P.c2);
      bells.push([14, 80], [186, 80]);
    }
    if (g >= 2) { horn([[86, 60], [84, 30], [94, 12], [104, 4], [114, 10], [110, 22], [116, 40], [114, 60]], g === 3 ? P.c2 : shade(P.m, 1.04)); bells.push([108, 6]); }
    H.shape('M 52 104 C 66 88 134 88 148 104 L 146 112 C 130 98 70 98 54 112 Z', { color: g === 3 ? P.t : shade(P.m, 0.82), shadow: 2 });
    if (g === 3) for (const x of [64, 82, 100, 118, 136]) H.shape(poly([[x - 5, 104 - (x === 100 ? 6 : 4)], [x, 92 - (x === 100 ? 6 : 4)], [x + 5, 104 - (x === 100 ? 6 : 4)], [x, 112]]), { color: x % 36 ? P.m : P.c2, shadow: 1.5 });
    for (const [x, y] of bells) H.shape(circ(x, y, 6), { color: P.t, shadow: 2, decor: `<circle cx="${x}" cy="${y + 2.4}" r="1.6" fill="${INK}"/>` });
    if (s.deco.includes('gem')) gem(H, 100, 102, 4.4);
  } });
def('mitre', { name: 'Mitre', group: 'hat', mats: ['cloth', 'silk', 'velvet'], deco: ['gem'], grades: ['Skullcap', 'Low mitre', 'Mitre', 'Jewelled mitre'], col: 'white', col2: '#E7B53E', hair: { line: 96 },
  build(H, s, P) { // a priest's tall cap of two peaked panels, front and back; the skullcap is the crude grade
    const g = s.grade;
    if (g === 0) { H.shape('M 62 74 C 62 54 80 44 100 44 C 120 44 138 54 138 74 C 128 80 72 80 62 74 Z', { color: P.c2 === '#E7B53E' ? '#8E2A33' : P.c2, shadow: 4 }); H.shape(circ(100, 46, 3.4), { color: shade('#8E2A33', 0.9), shadow: 1.5 }); return; }
    const h = [0, 34, 52, 58][g];
    if (g >= 2) { H.L = 'under'; for (const sd of [-1, 1]) H.shape(ribbon([[100 + sd * 12, 40], [100 + sd * 16, 22], [100 + sd * 18, 6]], () => 5), { color: P.c2, shadow: 2 }); H.L = 'over'; }
    const back = poly([[56, 92], [60, 92 - h * 0.6], [100, 92 - h * 1.05], [140, 92 - h * 0.6], [144, 92]]), front = blob([[54, 100], [58, 96 - h * 0.5], [100, 96 - h], [142, 96 - h * 0.5], [146, 100], [100, 108]], 0.6);
    H.shape(back, { color: shade(P.m, 0.88), shadow: 3 });
    H.shape(front, { color: P.m, shadow: 4, decor: g >= 2 ? `<rect x="95" y="${f(96 - h)}" width="10" height="${f(h + 14)}" fill="${P.c2}"/><path d="M 54 ${f(101 - h * 0.2)} Q 100 ${f(92 - h * 0.2)} 146 ${f(101 - h * 0.2)}" stroke="${P.c2}" stroke-width="9" fill="none"/>` : `<path d="M 54 100 Q 100 92 146 100" stroke="${P.c2}" stroke-width="8" fill="none"/>` });
    if (g === 3 || s.deco.includes('gem')) gemSetting(H, P, 100, 96 - h * 0.45, 5, GEMS.red);
  } });

// ---------------------------------------------------------------- specs
export const HAT_KEYS = Object.keys(HEADWEAR);
export function normalHat(spec = {}) {
  const item = HEADWEAR[spec.item] || HEADWEAR.strawhat, s = { item: item.key, grade: 1, cond: 'none', deco: [], ...spec };
  s.item = item.key;
  if (!item.mats.includes(s.mat)) s.mat = item.mats[0];
  s.grade = Math.max(0, Math.min(3, Math.round(+s.grade || 0)));
  if (!CONDS[s.cond]) s.cond = 'none';
  s.deco = (Array.isArray(s.deco) ? s.deco : []).filter((d) => DECOS[d]);
  if (!s.col && item.col) s.col = item.col;
  if (!TRIMS[s.trim]) s.trim = 'gold';
  return s;
}
export const hatName = (spec) => { const s = normalHat(spec), it = HEADWEAR[s.item]; return `${it.grades[s.grade]}${s.mat !== it.mats[0] ? ` (${MATS[s.mat].name.toLowerCase()})` : ''}${s.cond !== 'none' ? ', ' + CONDS[s.cond].toLowerCase() : ''}${s.deco.length ? ', ' + s.deco.map((d) => DECOS[d].toLowerCase()).join(', ') : ''}`; };
// a short key, as folk's: item.mat.grade.cond.deco+deco.col.col2.trim
export const hatKey = (spec) => { const s = normalHat(spec); return [s.item, s.mat, s.grade, s.cond, s.deco.join('+'), s.col || '', s.col2 || '', s.trim].join('.'); };
export function parseHatKey(key) { const [item, mat, grade, cond, deco, col, col2, trim] = String(key).replace(/^hat:/, '').split('.'); return normalHat({ item, mat, grade: +grade, cond, deco: (deco || '').split('+').filter(Boolean), col: col || undefined, col2: col2 || undefined, trim }); }

function build(H, spec) {
  const s = normalHat(spec), item = HEADWEAR[s.item], P = paints(s, item);
  H.hair = { ...item.hair };
  item.build(H, s, P);
  return s;
}

// the piece alone, in a hero-style file
export function hatSvg(spec) {
  const H = new HS('hw'), s = build(H, spec);
  const body = H.out.under.join('\n') + '\n' + H.out.over.join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- HEADWEAR (round 24, lane a24-hats; made by js/gear-hats.js, do not edit by hand): ${hatName(s)} [${hatKey(s)}]. No outline in the file. Facing = DOWN (+y), centre (100,100). -->\n<defs>\n${H.defs.join('\n')}\n</defs>\n<g id="sprite">\n<g id="body">\n${body}\n</g>\n</g>\n</svg>\n`;
}

// the folk figure (js/folk.js folkSvg text) wearing it
export function wearHat(svg, spec) {
  const bi = svg.indexOf('<g id="body"'), ai = svg.indexOf('<g id="arm-l"');
  if (bi < 0 || ai < 0) throw new Error('wearHat: not a folk figure');
  const bodyEnd = svg.lastIndexOf('</g>', ai);
  const bodyTxt = svg.slice(bi, bodyEnd);
  const under = [...new Set([...bodyTxt.matchAll(/<use href="#(s\d+)"[^>]*fill="url\(#/g)].map((m) => m[1]))];
  const H = new HS('hw', under); build(H, spec);
  const hair = H.hair || {};
  // hair pressed under the piece: cut away above its line, outside what it keeps
  let out = svg, extraDefs = '';
  if (!hair.up) {
    const hgs = [...svg.matchAll(/<linearGradient id="(g\d+)" x1="62" y1="34" x2="94" y2="140" gradientUnits="userSpaceOnUse">/g)].map((m) => m[1]);
    const ids = new Set();
    for (const g of hgs) for (const m of bodyTxt.matchAll(new RegExp(`<use href="#(s\\d+)"[^>]*fill="url\\(#${g}\\)"`, 'g'))) ids.add(m[1]);
    if (ids.size) {
      extraDefs += `<clipPath id="hwHairKeep"><path d="M -80 ${f(hair.line ?? 96)} H 300 V 300 H -80 Z"/>${hair.keep ? `<path d="${hair.keep}"/>` : ''}</clipPath>`;
      for (const id of ids) out = out.replace(`<path id="${id}" `, `<path id="${id}" clip-path="url(#hwHairKeep)" `);
    }
  }
  out = out.replace('</defs>', `${extraDefs}\n${H.defs.join('\n')}\n</defs>`);
  // the over pieces at the end of #body, the under pieces just before the head's shadow
  const bi2 = out.indexOf('<g id="body"'), ai2 = out.indexOf('<g id="arm-l"'), be2 = out.lastIndexOf('</g>', ai2);
  out = out.slice(0, be2) + `<!-- headwear: ${hatName(spec)} -->\n` + H.out.over.join('\n') + '\n' + out.slice(be2);
  if (H.out.under.length) {
    const hm = out.slice(bi2).match(/<use href="#(s\d+)" fill="url\(#g(?:Face|Bald)\)"/);
    if (hm) { const hid = hm[1], sh = out.indexOf(`<use href="#${hid}" transform=`, bi2), at = sh >= 0 ? out.lastIndexOf('<g clip-path', sh) : out.indexOf(hm[0], bi2); out = out.slice(0, at) + H.out.under.join('\n') + '\n' + out.slice(at); }
  }
  return out;
}

// every item at every grade (for boards and checks)
export function allHats() { const out = []; for (const k of HAT_KEYS) for (let g = 0; g < 4; g++) out.push({ item: k, grade: g }); return out; }
