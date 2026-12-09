// Headwear (round 24, lane a24-hats; redone in round 25, lane r25-wear). The head slot of the planned unit creator
// (docs/creator22.md, creator22b.md: "a grade step changes a shape seen from above; colour never counts").
//
// Round 25: the designer stopped reviewing round 24's art before reaching hats, and the faults they named on the other
// pools were all in these too. So this is a smaller pool, each piece built to the approved heroes' proportions and
// checked through the game's renderer beside them (docs/r25-wear.md):
//   - a helm is as big as the heroes' (the Warhelm's is 108 wide on a 96-wide head, its top 12 above the head), not a
//     cap perched on the hair; horns grow out from under the helm's rim, symmetric;
//   - matte shading only: one soft top-left-lit fill, a darker right side, contact shadows. Metal and the Archer-style
//     hood are split light / dark on the centre line (the Warhelm's helm, the Archer's hood). No light strips, no rim
//     highlights, no glints on gems, no stitch dots, no texture scribbles;
//   - bands, trims and settings are part of the piece (one outline, or painted inside it), never a loose piece on top;
//   - fewer, bigger shapes that read at game size. Conditions and the "extras" (feathers, plumes, studs...) are cut.
//
// Built in code from a spec, like js/folk.js builds people:
//   { item, mat, grade, col, col2, trim }
// item: a key of HEADWEAR; mat: a key of MATS (each item lists the ones it takes, the first is its default); grade:
// 0.. (each item has 1 to 3 steps, named in its `grades`; every step changes the outline); col / col2: the main and
// second colour of cloth pieces (DYES names or #hex); trim: the metal of bands and settings (gold, silver, copper,
// iron, bronze).
//
// hatSvg(spec): the piece alone, in a hero-style file (220 box, centre 100,100, front = +y, no outline: js/parts.js adds
// it). wearHat(folkSvgText, spec): the folk figure from js/folk.js with the piece on its head. The piece's shapes go at
// the end of the figure's #body (over the head and hair); a few go under the head (a bandana's tails). Hair that the
// piece presses down is cut away above the piece's line, so what pokes out is what should: side locks, braids, a fringe
// in a hood's opening, a tail at the back. Nothing here touches folk.js.

import { shade, light } from './folk.js';

// ---------------------------------------------------------------- small geometry (as folk.js; closed paths clockwise)
const f = (v) => String(Math.round(v * 10) / 10);
const circ = (cx, cy, r) => `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)} Z`;
const ell = (cx, cy, rx, ry) => `M ${f(cx - rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)} Z`;
const area = (pts) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a; };
const cw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts); // clockwise on screen (y down)
const poly = (pts) => 'M ' + cw(pts).map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
function blob(pts, t = 1) { // a closed smooth curve through the points (Catmull-Rom as cubic Beziers)
  pts = cw(pts); const n = pts.length; let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
const mir = (pts, cx = 100) => pts.map(([x, y]) => [2 * cx - x, y]);
const sym = (half, cx = 100) => { const m = mir(half.slice().reverse(), cx); if (Math.abs(m[0][0] - cx) < 0.01) m.shift(); if (Math.abs(half[0][0] - cx) < 0.01) m.pop(); return half.concat(m); }; // left half, top to bottom -> the whole (a point on the axis once)
function ribbon(spine, wAt, t = 0.85) { // a strip along a spine, half-width wAt(t)
  const n = spine.length, L = [], R = [];
  spine.forEach(([x, y], i) => {
    const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, n - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = wAt(i / (n - 1)); L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]);
  });
  return blob(L.concat(R.reverse()), t);
}
const ellPts = (cx, cy, rx, ry, a0 = 0, a1 = 360, n = 24) => Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * i / (n - (a1 - a0 >= 360 ? 0 : 1))) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const qcurve = (p0, p1, p2, n = 9) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]]; });

// The Haymaker's frame: a brim is a 2:3 ellipse round (100, 68); what stands on it rises straight up the picture.
const BY = 68, FL = 0.667;
// a solid of revolution seen from the front-top: every ring of the profile is an ellipse; the union is its outline.
// prof: [[radius, height], ...] bottom to top
function lathe(prof, o = {}) {
  const { cx = 100, cy = BY, flat = FL, step = 1.2, sx = 1, lean = null } = o, rings = []; // lean(z): how far right a ring sits
  for (let i = 0; i < prof.length - 1; i++) {
    const [r0, z0] = prof[i], [r1, z1] = prof[i + 1], n = Math.max(1, Math.ceil(Math.hypot(r1 - r0, z1 - z0) / step));
    for (let k = 0; k < n; k++) { const t = k / n; rings.push([r0 + (r1 - r0) * t, z0 + (z1 - z0) * t]); }
  }
  rings.push(prof[prof.length - 1]);
  return rings.filter(([r]) => r > 0.4).map(([r, z]) => ell(cx + (lean ? lean(z) : 0), cy - z, r * sx, r * flat)).join(' ');
}

// ---------------------------------------------------------------- materials and colours
export const MATS = {
  straw: { name: 'Straw', c: '#ECC56A' }, felt: { name: 'Felt', c: '#7B5B45', dye: true }, cloth: { name: 'Cloth', c: '#C6AD82', dye: true },
  wool: { name: 'Wool', c: '#8E8D93', dye: true }, linen: { name: 'Linen', c: '#DCCFAC', dye: true }, leather: { name: 'Leather', c: '#9A6238' },
  fur: { name: 'Fur', c: '#8C6B4F' }, whitefur: { name: 'White fur', c: '#E8E2D6' },
  iron: { name: 'Iron', c: '#A8AFBB', metal: true }, steel: { name: 'Steel', c: '#C4CBD6', metal: true }, blackiron: { name: 'Black iron', c: '#6A6E7C', metal: true },
  bronze: { name: 'Bronze', c: '#C98A3E', metal: true }, gold: { name: 'Gold', c: '#F0B43C', metal: true }, silver: { name: 'Silver', c: '#D6DBE3', metal: true },
};
export const DYES = { // cloth colours, the heroes' mid tones (the round 20 colour picker can tint any of them)
  oat: '#C6AD82', flax: '#DCCFAC', brown: '#7B5B45', grey: '#8E8D93', black: '#3B3542', white: '#E9E4DA', red: '#B8423A', crimson: '#8E2A33',
  orange: '#D8742F', yellow: '#E7B53E', green: '#4E8A4A', moss: '#7F8E5A', teal: '#2E8C86', blue: '#3F5FA0', woad: '#7188A6', purple: '#6B3F94', plum: '#8C6883', pink: '#D98BA0',
};
export const TRIMS = { gold: '#F2B53A', silver: '#CCD2DB', copper: '#CF8148', iron: '#9AA1AD', bronze: '#C98A3E' };
const GEMS = { red: '#C63B45', blue: '#3D7BD9', green: '#3FA76A', teal: '#2FA39A', purple: '#8A4FC9' };
export const GRADES = ['Crude', 'Plain', 'Fine', 'Grand'];
const INK = '#2B2230';

// ---------------------------------------------------------------- the piece builder (lib.py's Sprite, with its own ids)
class HS {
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
const paintPath = (d, col, op = 1) => `<path d="${d}" fill="${col}" opacity="${op}"/>`;
// a stone in its setting: a diamond split light / dark like the Dame's (no glint)
const stone = (x, y, r, col) => `<path d="${poly([[x, y - r * 1.25], [x + r, y], [x, y + r * 1.25], [x - r, y]])}" fill="${col}"/><path d="${poly([[x, y - r * 1.25], [x + r, y], [x, y + r * 1.25]])}" fill="${shade(col, 0.6)}" opacity="0.5"/>`;

// ---------------------------------------------------------------- the items
// Every item: name, group (hat | hood | helm | crown | band), mats (the first is the default), grades (what each step
// is called; 1 to 3 of them), hair (how the hair sits under it), build(H, s, P).
// hair: line = hair (not tails) above this y is pressed under the piece and cut where it sticks out; keep = a region
// where hair still shows (a hood's face opening); up = the hair is left as it is.
export const HEADWEAR = {};
const def = (key, o) => { HEADWEAR[key] = { key, ...o }; };

// --- brimmed hats on the Haymaker's frame: brim (100,68), the crown a low dome --------------------------------------
const domeProf = (r, h) => [[r, 0], [r, 5], [r * 0.93, h * 0.5], [r * 0.72, h - 3], [r * 0.38, h - 0.4], [0, h]];
// a band round the foot of a crown: its rings from z0 to z1, less the crown above z1 (so it wraps round the front)
const bandOn = (H, prof, z0, z1, col, o = {}) => H.masked(lathe([[prof[0][0] * 1.02, z0], [prof[0][0] * 1.01, z1]], o), lathe(prof.filter(([, z]) => z > z1).map(([r, z]) => [r * 0.995, z]).concat(), { ...o }), col);

def('strawhat', { name: 'Straw hat', group: 'hat', mats: ['straw', 'felt'], grades: ['Frayed straw hat', 'Straw hat'], col2: '#C94536', hair: { line: 84 },
  build(H, s, P) { // the Haymaker's: brim 72 x 48, the crown a low dome 44 wide; the plain one has his red band
    const g = s.grade, R = 72, cr = 42, h = 30, cy = BY - 8, prof = domeProf(cr, h);
    let brim = ell(100, BY, R, R * FL);
    if (g === 0) { // frayed: three bites out of the brim's edge (big enough to read at game size), no band
      const pts = ellPts(100, BY, R, R * FL, 0, 360, 40);
      for (const i of [6, 17, 29]) { const [x, y] = pts[i]; pts[i] = [100 + (x - 100) * 0.86, BY + (y - BY) * 0.86]; }
      brim = blob(pts, 1);
    }
    H.shape(brim, { color: P.m, name: 'brim', shadow: 4 });
    H.shape(lathe(prof, { cy }), { color: P.m, on: ['brim'], shadow: 4, paint: g >= 1 ? bandOn(H, prof, 0, 9, P.c2, { cy }) : '' });
  } });

def('felthat', { name: 'Felt hat', group: 'hat', mats: ['felt', 'leather', 'wool'], col: 'grey', grades: ['Floppy hat', 'Felt hat'], col2: '#3B3542', hair: { line: 84 },
  build(H, s, P) { // a soft wide hat, its crown pinched to two lobes on top; the plain one has a dark band
    const g = s.grade, R = 70, cy = BY - 8;
    // the floppy one: the brim droops at the front and sides (a lower, wavier outline)
    const brim = g === 0 ? blob(ellPts(100, BY + 4, R, R * FL, 0, 360, 10).map(([x, y], i) => [x, y + (i % 2 ? 5 : -2)]), 1) : ell(100, BY, R, R * FL);
    H.shape(brim, { color: P.m, name: 'brim' });
    const prof = [[40, 0], [40, 5], [37, 16], [30, 27], [14, 33], [0, 31]];
    const crown = lathe(prof, { cy }) + ' ' + ell(88, cy - 30, 14, 7) + ' ' + ell(112, cy - 30, 14, 7);
    H.shape(crown, { color: P.m, on: ['brim'], paint: g >= 1 ? bandOn(H, prof, 0, 9, P.c2, { cy }) : '' });
  } });

def('wizard', { name: 'Pointed hat', group: 'hat', mats: ['felt', 'cloth', 'wool'], col: 'blue', grades: ['Pointed hat', 'Wizard hat'], col2: '#E7B53E', hair: { line: 84 },
  build(H, s, P) { // a cone on a wide brim; the wizard's is taller, its tip leaning back and to the right, with a band
    const g = s.grade, R = g ? 72 : 66, cy = BY - 4;
    H.shape(ell(100, BY, R, R * FL), { color: P.m, name: 'brim' });
    const prof = g ? [[36, 0], [33, 10], [26, 30], [17, 52], [9, 70], [3, 82], [0.5, 86]] : [[34, 0], [30, 10], [20, 30], [9, 46], [0.5, 54]];
    const lean = g ? (z) => (z > 40 ? (z - 40) * (z - 40) * 0.011 : 0) : null;
    H.shape(lathe(prof, { cy, lean }), { color: P.m, on: ['brim'], paint: g ? bandOn(H, prof, 0, 9, P.c2, { cy, lean }) : '' });
  } });

// --- hoods ---------------------------------------------------------------------------------------------------------
// the Archer's hood: a pointed leaf over the head, split light / dark on the centre line, the face showing through an
// opening that runs out past the chin and the hood's own lower edge (so nothing closes under the chin). Snug, not
// puffy: its sides stay within 8 of the head and come down onto the shoulders.
const HOOD_OPEN = 'M 100 74 C 116 80 134 88 138 108 C 142 128 140 150 134 176 L 66 176 C 60 150 58 128 62 108 C 66 88 84 80 100 74 Z';
const hoodOuter = (pointed) => blob(sym([[100, pointed ? 10 : 24], ...(pointed ? [[84, 24], [64, 44]] : [[78, 28], [58, 44]]), [46, 72], [43, 100], [40, 124], [32, 142], [42, 156], [64, 154], [100, 150]]), 1); // the sides spread onto the shoulders
def('hood', { name: 'Hood', group: 'hood', mats: ['cloth', 'wool', 'linen', 'leather'], col: 'green', grades: ['Sack hood', 'Hood', 'Trimmed hood'], col2: '#E7B53E', hair: { line: 300, keep: HOOD_OPEN },
  build(H, s, P) {
    const g = s.grade;
    H.shape(hoodOuter(g > 0), { color: P.m, cut: HOOD_OPEN, split: true, name: 'hood', shadow: 4,
      // the trim: a band round the opening, painted on the hood's edge (part of it, as the Archer's gold rim)
      paint: g === 2 ? paintPath('M 100 64 C 120 70 144 84 148 108 C 152 130 150 152 144 176 L 56 176 C 50 152 48 130 52 108 C 56 84 80 70 100 64 Z', P.c2) : '' });
  } });

def('bandana', { name: 'Bandana', group: 'band', mats: ['cloth', 'linen', 'wool'], col: 'red', grades: ['Bandana'], hair: { line: 92 },
  build(H, s, P) { // a cloth over the top of the head down to the brow, knotted at the back right, two short tails
    H.L = 'under';
    for (const [sp, w] of [[[[130, 52], [146, 34], [158, 24]], 8.5], [[[132, 54], [154, 48], [170, 52]], 7.5]]) H.shape(ribbon(sp, (t) => w * (1 - 0.3 * t)), { color: shade(P.m, 0.94), shadow: 3 });
    H.L = 'over';
    H.shape('M 47 99 C 41 70 58 38 100 36 C 142 38 159 70 153 99 C 136 88 118 84 100 84 C 82 84 64 88 47 99 Z', { color: P.m, name: 'cap' });
    H.shape(circ(131, 51, 10), { color: shade(P.m, 0.94), on: ['cap'], shadow: 3 }); // the knot
  } });

def('leathercap', { name: 'Leather cap', group: 'helm', mats: ['leather', 'felt', 'wool'], grades: ['Skull cap', 'Ear-flap cap'], col2: '#5B3A26', hair: { line: 92 },
  build(H, s, P) { // a close cap of two panels (lit and shaded on the seam down the middle) with a rolled rim
    const g = s.grade, m = s.mat === 'leather' ? '#B9814E' : P.m;
    const cap = 'M 45 100 C 39 66 60 34 100 32 C 140 34 161 66 155 100 C 138 90 120 86 100 86 C 80 86 62 90 45 100 Z';
    const flap = [[44, 88], [58, 92], [63, 108], [61, 128], [50, 131], [42, 114], [41, 96]];
    const flaps = g ? ' ' + blob(flap, 1) + ' ' + blob(mir(flap), 1) : '';
    const rim = 'M 44 88 C 62 76 138 76 156 88 L 156 101 C 138 89 62 89 44 101 Z';
    H.shape(cap + flaps, { color: m, split: true, splitOp: 0.24, paint: paintPath(rim, shade(m, 0.78)) });
  } });

// --- helms: the Warhelm's frame (46..154 wide, its rim at y 106, the top 12 above the head) ---------------------------
const rimEdge = (y = 106, x0 = 46) => `C ${f(200 - x0 - 4)} ${f(y + 4)} ${f(200 - x0 - 14)} ${f(y + 4)} ${f(200 - x0 - 24)} ${f(y)} L ${f(x0 + 24)} ${f(y)} C ${f(x0 + 14)} ${f(y + 4)} ${f(x0 + 4)} ${f(y + 4)} ${f(x0)} ${f(y)}`;
const helmDome = (top = 36, y = 106, x0 = 46) => `M ${f(x0)} ${f(y)} C ${f(x0 - 6)} ${f(top + 22)} ${f(x0 + 20)} ${f(top)} 100 ${f(top)} C ${f(180 - x0)} ${f(top)} ${f(206 - x0)} ${f(top + 22)} ${f(200 - x0)} ${f(y)} ${rimEdge(y, x0)} Z`;
const browBand = (y = 106, h = 12, x0 = 46) => `M ${f(x0 - 1)} ${f(y - h)} C ${f(x0 + 20)} ${f(y - h - 6)} ${f(180 - x0)} ${f(y - h - 6)} ${f(201 - x0)} ${f(y - h)} L ${f(201 - x0)} ${f(y + 8)} L ${f(x0 - 1)} ${f(y + 8)} Z`;

def('kettle', { name: 'Kettle hat', group: 'helm', mats: ['iron', 'steel', 'bronze', 'blackiron'], grades: ['Kettle hat', 'Wide kettle hat'], hair: { line: 88 },
  build(H, s, P) { // the Crossbowman's: a round bowl on a brim; the second step's brim is wider and turned down
    const g = s.grade, R = g ? 74 : 64;
    H.shape(g ? blob(ellPts(100, 80, R, R * 0.64, 0, 360, 16).map(([x, y]) => [x, y + Math.max(0, (y - 80)) * 0.12]), 1) : ell(100, 79, R, R * 0.64), { color: shade(P.m, 0.93), split: 'metal', name: 'brim' });
    H.shape(lathe([[42, 0], [42, 6], [39, 20], [30, 32], [15, 38], [0, 39]], { cy: 76 }), { color: P.m, split: 'metal', on: ['brim'], shadow: 5, sop: 0.35 });
  } });

def('nasal', { name: 'Nasal helm', group: 'helm', mats: ['iron', 'steel', 'bronze', 'blackiron'], grades: ['Iron cap', 'Nasal helm', 'Banded nasal helm'], hair: { line: 96 },
  build(H, s, P) { // a cone of iron, pointed at the top of the head, its nose guard one piece with the rim
    const g = s.grade;
    const cone = g === 0 ? helmDome(36) : `M 46 106 C 42 78 58 46 100 24 C 142 46 158 78 154 106 ${rimEdge(106)} Z`;
    const nose = g ? ' ' + blob([[92, 102], [93, 124], [100, 131], [107, 124], [108, 102]], 1) : '';
    H.shape(cone + nose, { color: P.m, split: 'metal', paint: g === 2 ? paintPath(browBand(106, 12), P.t) + paintPath(blob([[93, 104], [94, 123], [100, 129], [106, 123], [107, 104]], 1), P.t) : '' });
  } });

def('horned', { name: 'Horned helm', group: 'helm', mats: ['iron', 'steel', 'bronze', 'blackiron'], grades: ['Nub-horned helm', 'Horned helm'], col2: '#E4D6B2', hair: { line: 96 },
  build(H, s, P) { // the Warhelm's: a round helm with a band at the brow; horns grow out from under its sides
    const g = s.grade;
    // a horn: its root buried under the helm's side, sweeping out and up. Drawn first so the helm covers the root.
    const horn = g === 0 ? [[64, 84], [46, 78], [36, 66], [36, 56], [44, 60], [52, 68], [64, 68]] : [[64, 88], [40, 82], [28, 66], [26, 42], [34, 22], [38, 40], [46, 60], [64, 66]];
    H.shape(blob(horn, 0.95) + ' ' + blob(mir(horn), 0.95), { color: P.c2, shadow: 3, name: 'horns' });
    H.shape(helmDome(36), { color: P.m, split: 'metal', paint: paintPath(browBand(106, 12), P.t), name: 'helm' });
  } });

def('greathelm', { name: 'Great helm', group: 'helm', mats: ['iron', 'steel', 'blackiron', 'bronze'], grades: ['Bucket helm', 'Great helm'], hair: { line: 300 },
  build(H, s, P) { // a flat-topped drum over the whole head: the eye slit painted dark; the great helm a cross below it
    const g = s.grade, top = 32, bot = 150;
    const drum = `M 48 ${top + 14} C 50 ${top + 2} 70 ${top - 2} 100 ${top - 2} C 130 ${top - 2} 150 ${top + 2} 152 ${top + 14} L 154 ${bot - 22} C 152 ${bot - 4} 128 ${bot + 2} 100 ${bot + 2} C 72 ${bot + 2} 48 ${bot - 4} 46 ${bot - 22} Z`;
    const slit = 'M 56 103 C 76 99 124 99 144 103 L 144 111 C 124 107 76 107 56 111 Z';
    const cross = blob([[94, 40], [94, 140], [100, 146], [106, 140], [106, 40]], 1) + ' M 52 92 C 76 88 124 88 148 92 L 148 99 C 124 95 76 95 52 99 Z'; // a cross over the face, the slit across it
    H.shape(drum, { color: P.m, split: 'metal', name: 'drum', paint: (g ? paintPath(cross, P.t) : '') + paintPath(slit, INK, 0.78) });
    H.shape(ell(100, top + 12, 50, 14), { color: P.m, split: 'metal', splitOp: 0.2, on: ['drum'], shadow: 2, sop: 0.25 });
  } });

// --- crowns --------------------------------------------------------------------------------------------------------
// a crown is a short ring on top of the head seen from above-front: the band (its front wall and, through the middle,
// the inside of its back wall) with points along its top edge that are one outline with it. The hair shows inside.
const CR = { cx: 100, cy: 77, rx: 42, ry: 21, h: 13 };
function crownBand() { // the band's outline: the top ring's far half, down the sides, the foot ring's near half
  const { cx, cy, rx, ry, h } = CR, pts = ellPts(cx, cy - h, rx, ry, 180, 360, 25).concat(ellPts(cx, cy, rx, ry, 0, 180, 25));
  return 'M ' + cw(pts).map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
}
const CROWN_HOLE = () => ell(CR.cx, CR.cy - CR.h, CR.rx - 5, CR.ry - 3.5); // the hair shows through the middle
function crownPoints(front, tall, n = 7) { // points on the band's top edge, at even angles; front: the ones nearer us
  const { cx, cy, rx, ry, h } = CR, out = [];
  for (let i = 0; i < n; i++) {
    const a = (90 + 360 * i / n) % 360, r = a * Math.PI / 180, isFront = Math.sin(r) > 0.05;
    if (isFront !== front) continue;
    const x = cx + (rx - 2.5) * Math.cos(r), y = cy - h + (ry - 1.5) * Math.sin(r), w = 6 + 4 * Math.abs(Math.sin(r));
    out.push(blob([[x - w, y + 4], [x - w * 0.5, y - tall * 0.5], [x, y - tall], [x + w * 0.5, y - tall * 0.5], [x + w, y + 4], [x, y + 6]], 0.55));
  }
  return out.join(' ');
}
def('crown', { name: 'Crown', group: 'crown', mats: ['gold', 'silver', 'iron', 'bronze'], grades: ['Iron crown', 'Crown', 'Jewelled crown'], hair: { up: true },
  build(H, s, P) {
    const g = s.grade, m = g === 0 && s.mat === 'gold' ? MATS.iron.c : P.m, tall = g === 0 ? 12 : 19;
    H.shape(crownBand() + ' ' + crownPoints(false, tall), { color: m, split: 'metal', shadow: 3, on: 'figure', name: 'band', cut: CROWN_HOLE(),
      paint: g === 2 ? stone(100, CR.cy + CR.ry - 6, 5.5, GEMS.red) + stone(70, CR.cy + CR.ry * 0.7 - 6.5, 4.2, GEMS.blue) + stone(130, CR.cy + CR.ry * 0.7 - 6.5, 4.2, GEMS.blue) : '' });
    H.shape(crownPoints(true, tall), { color: m, split: 'metal', shadow: 3, on: 'figure' });
  } });

// ---------------------------------------------------------------- spec, keys, drawing
export const HAT_KEYS = Object.keys(HEADWEAR);
export function normalHat(spec = {}) {
  const item = HEADWEAR[spec.item] || HEADWEAR.strawhat, s = { item: item.key, grade: item.grades.length > 1 ? 1 : 0, ...spec };
  s.item = item.key;
  if (!item.mats.includes(s.mat)) s.mat = item.mats[0];
  s.grade = Math.max(0, Math.min(item.grades.length - 1, Math.round(+s.grade || 0)));
  if (!s.col && item.col) s.col = item.col;
  if (!TRIMS[s.trim]) s.trim = 'gold';
  return s;
}
const paints = (s, item) => { const M = MATS[s.mat]; return { m: M.dye && s.col ? (DYES[s.col] || s.col) : M.c, c2: s.col2 ? (DYES[s.col2] || s.col2) : (item.col2 || '#B8423A'), t: TRIMS[s.trim], metal: !!M.metal }; };
export const hatName = (spec) => { const s = normalHat(spec), it = HEADWEAR[s.item]; return `${it.grades[s.grade]}${s.mat !== it.mats[0] ? ` (${MATS[s.mat].name.toLowerCase()})` : ''}`; };
// a short key, as folk's: item.mat.grade.col.col2.trim
export const hatKey = (spec) => { const s = normalHat(spec); return [s.item, s.mat, s.grade, s.col || '', s.col2 || '', s.trim].join('.'); };
export function parseHatKey(key) { const [item, mat, grade, col, col2, trim] = String(key).replace(/^hat:/, '').split('.'); return normalHat({ item, mat, grade: +grade, col: col || undefined, col2: col2 || undefined, trim }); }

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
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- HEADWEAR (round 25, lane r25-wear; made by js/gear-hats.js, do not edit by hand): ${hatName(s)} [${hatKey(s)}]. No outline in the file. Facing = DOWN (+y), centre (100,100). -->\n<defs>\n${H.defs.join('\n')}\n</defs>\n<g id="sprite">\n<g id="body">\n${body}\n</g>\n</g>\n</svg>\n`;
}

// the folk figure (js/folk.js folkSvg text, or a figure already wearing other gear) wearing it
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
export function allHats() { const out = []; for (const k of HAT_KEYS) for (let g = 0; g < HEADWEAR[k].grades.length; g++) out.push({ item: k, grade: g }); return out; }
