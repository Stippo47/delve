// Polearms and spears (round 24, lane a24-polearms). The designer: "Get agents to make BUNCH OF ASSETS. Trying as hard
// to stay with the stuff we have now. A bunch of different swords in different materials and qualities. Fire sword.
// Broken sword. Chipped. More interesting engraved swords, and so on." This is the polearm pool for the unit creator
// (docs/creator22.md, docs/creator22b.md): every spear, fork, bill, halberd, scythe-blade and lance is written in code
// from a spec, so any mix works, the way js/folk.js writes people.
//
// A spec: { family, grade (0 rough .. 4 master), material, shaft, condition, deco: [..], school, cloth }
//   polearmParts(spec, T)   the weapon's SVG (defs + drawing) in a frame T: shaft along local +y, tip at +y, the
//                            head's base at y = 0, the grip at y = -FAMILIES[f].grip
//   polearmSvg(spec)         the weapon alone, large, laid corner to corner in a 220 box (for boards and pages)
//   heldSvg(folkSpec, spec)  a plain person (js/folk.js) holding it: the right fist and the weapon in #arm-r, drawn
//                            before #body like the Bulwark's and the Harpooner's (weapon behind the shoulder, head
//                            forward past the fist); no outline in the file (js/parts.js adds it)
//
// Lifted from today's heroes: the Bulwark's spear (kite head, the crossbar wings, the fist wrapped round the shaft,
// held low with bare shaft between fist and head), the Harpooner's barbed head and its rope tie, the Huntress's slim
// javelin leaf and thin shaft, the Haymaker's fork (bar and three tines, outer ones curved), the Granny's scythe (long
// sideways crescent, the nibs on the snath), the Valkyrie's spear. The look is the heroes' (tools/art-heroart/A2/lib.py
// as ported in js/folk.js): a soft top-left-lit fill, a darker right side, a contact shadow cast on what is under it,
// and a light streak down the middle of a metal blade.
//
// Rules kept: a grade step changes a shape seen from above (socket -> collar -> langets and butt cap -> a new head
// outline); colour never makes a grade. A school is an effect on the weapon (drips, flames, rime, sparks, sparkles,
// smoke, a vine), never a recolour. Condition and decoration are shapes too (a notch, a bend, a splinter, a pennant).

import { shade, light } from './folk.js';

// ---------------------------------------------------------------- geometry (closed paths all run clockwise on screen,
// so several in one path are their union)
const f = (v) => String(Math.round(v * 10) / 10);
const area = (pts) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a; };
const cw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts);
const poly = (pts) => 'M ' + cw(pts).map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
function blob(ptsIn, t = 1) { // a closed smooth curve through the points
  const pts = cw(ptsIn), n = pts.length; let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
// a shape smooth in some places and sharp in others: pts are [x, y, sharp?]
function mixed(ptsIn) {
  const pts = cw(ptsIn), n = pts.length; let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const k1 = p1[2] ? 0 : 1 / 6, k2 = p2[2] ? 0 : 1 / 6;
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) * k1)} ${f(p1[1] + (p2[1] - p0[1]) * k1)} ${f(p2[0] - (p3[0] - p1[0]) * k2)} ${f(p2[1] - (p3[1] - p1[1]) * k2)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
// a symmetric outline from its right side (base to tip): the right side, then the left back down (the tip once)
const sym = (right) => { const L = right.slice().reverse().map(([x, y, k]) => [-x, y, k]); if (Math.abs(right[right.length - 1][0]) < 0.01) L.shift(); return right.concat(L); };
const circ = (cx, cy, r) => `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)} Z`;
const ell = (cx, cy, rx, ry) => `M ${f(cx - rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)} Z`;
function rr(cx, cy, w, h, r) {
  const x = cx - w / 2, y = cy - h / 2; r = Math.min(r, w / 2, h / 2);
  return `M ${f(x + r)} ${f(y)} H ${f(x + w - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)} V ${f(y + h - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)} H ${f(x + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)} V ${f(y + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)} Z`;
}
const qcurve = (p0, p1, p2, n = 9) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]]; });
function ribbon(spine, wAt, t = 0.85) { // a strip along a spine, half-width wAt(t); clockwise
  const n = spine.length, L = [], R = [];
  spine.forEach(([x, y], i) => {
    const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, n - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = wAt(i / (n - 1)); L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]);
  });
  return blob(L.concat(R.reverse()), t);
}
// a strip with a sharp point at the end (prongs, tines, spikes): a ribbon whose last point is a corner
function prong(spine, w0, w1 = 0.4) {
  const n = spine.length, L = [], R = [];
  spine.forEach(([x, y], i) => {
    const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, n - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const t = i / (n - 1), w = w0 + (w1 - w0) * Math.pow(t, 1.6);
    L.push([x - dy / d * w, y + dx / d * w, i === 0]); R.push([x + dy / d * w, y - dx / d * w, i === 0]);
  });
  const tip = spine[n - 1], pre = spine[n - 2], dx = tip[0] - pre[0], dy = tip[1] - pre[1], d = Math.hypot(dx, dy) || 1;
  L[n - 1] = [tip[0] + dx / d * 2.5, tip[1] + dy / d * 2.5, true]; R.pop();
  return mixed(L.concat(R.reverse()));
}
const rot = (pts, a, cx = 0, cy = 0) => { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return pts.map(([x, y, k]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c, k]); };
const line = (x1, y1, x2, y2, col, w = 1.6, op = 0.8) => `<path d="M ${f(x1)} ${f(y1)} L ${f(x2)} ${f(y2)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}" fill="none"/>`;

// ---------------------------------------------------------------- what there is to pick from
const INK = '#2B2230';
// the head's stuff. look: how it is drawn besides its colour (flint knapped, obsidian glassy, bone ridged)
export const MATERIALS = {
  wood: { name: 'Fire-hardened wood', c: '#B98552', look: 'wood' },
  flint: { name: 'Flint', c: '#968D86', look: 'knapped' },
  bone: { name: 'Bone', c: '#E6DAC0', look: 'bone' },
  bronze: { name: 'Bronze', c: '#CB8C49', look: 'metal' },
  iron: { name: 'Iron', c: '#A3ABB6', look: 'metal' },
  steel: { name: 'Steel', c: '#D5DAE2', look: 'metal' },
  gold: { name: 'Gilded', c: '#EFB640', look: 'metal' },
  obsidian: { name: 'Obsidian', c: '#4E4760', look: 'glass' },
};
export const SHAFTS = {
  ash: { name: 'Ash', c: '#B7804D' }, oak: { name: 'Dark oak', c: '#7D5536' }, birch: { name: 'Birch', c: '#DCCFB2', marks: true },
  bamboo: { name: 'Bamboo', c: '#C9B46C', nodes: true }, black: { name: 'Black lacquer', c: '#3E3746' }, iron: { name: 'Iron', c: '#8E97A4' },
};
export const GRADES = ['Rough', 'Crude', 'Plain', 'Fine', 'Master'];
// a grade step is a shape: what each adds
export const GRADE_SHAPES = ['lashed with cord, no socket, a knobbly stick', 'a thick plain socket, a rough blunt head', 'a clean socket and a collar ring, the true head', 'langets down the shaft, a butt cap, a longer head', 'a new head outline (flukes, curls), a flared collar with a stone, a butt spike'];
export const CONDITIONS = {
  whole: { name: 'Whole' }, chipped: { name: 'Chipped edge' }, bent: { name: 'Bent head' }, cracked: { name: 'Cracked shaft' },
  mended: { name: 'Mended shaft' }, snapped: { name: 'Snapped head' }, broken: { name: 'Broken half-shaft' },
};
export const DECOS = {
  pennant: { name: 'Pennant' }, banner: { name: 'Banner' }, tassel: { name: 'Tassel' }, ribbons: { name: 'Ribbons' }, feathers: { name: 'Feathers' },
  bands: { name: 'Metal bands' }, wrap: { name: 'Leather grip' }, engraved: { name: 'Engraved' }, pierced: { name: 'Pierced' }, charms: { name: 'Charms' },
};
export const SCHOOLS = {
  water: { name: 'Water' }, fire: { name: 'Fire' }, frost: { name: 'Frost' }, storm: { name: 'Storm' }, holy: { name: 'Radiant' },
  shadow: { name: 'Shadow' }, poison: { name: 'Poison' }, nature: { name: 'Nature' },
};
export const CLOTH = { red: '#C4473D', blue: '#4F6FA8', green: '#5E8A4A', gold: '#E2A93B', white: '#E8E2D4', black: '#3E3746', purple: '#7E5A8E' };
const CORD = '#C9B07A', LEATHER = '#7A4E30';
const TRIMS = ['#8F98A5', '#8F98A5', '#9AA3AF', '#C99A4B', '#E9B442']; // the collar/band metal by grade (a colour: never the grade itself)

// ---------------------------------------------------------------- the painter (lib.py's Sprite, for one weapon)
class Painter {
  constructor(pre, T) { this.pre = pre; this.T = T; this.defs = []; this.out = []; this.shapes = []; this.n = 0; this.cache = new Map(); }
  id(k) { return `${this.pre}${k}`; }
  grad(c, kind) {
    const key = c + kind; if (this.cache.has(key)) return this.cache.get(key);
    const i = this.id('g' + (this.cache.size + 1));
    if (kind === 'fill') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.1)}"/><stop offset="1" stop-color="${shade(c, 0.86)}"/></linearGradient>`);
    else if (kind === 'side') { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" x1="0.45" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.42"/></linearGradient>`); }
    else if (kind === 'glass') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light(c, 1.5)}"/><stop offset="0.45" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, 0.6)}"/></linearGradient>`);
    this.cache.set(key, i); return i;
  }
  // o: color | fill; shadow (how far down its contact shadow falls); side; decor (inside the shape); catch; glass
  shape(d, o = {}) {
    const { color = null, fill = null, shadow = 3, sop = 0.3, side = true, decor = '', catch: ct = true, glass = false, op = 1, rule = null } = o;
    const sid = this.id('s' + (++this.n)), T = this.T, fr = rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : '';
    this.defs.push(`<path id="${sid}" d="${d}"${fr}/>`);
    let s = '';
    if (shadow && this.shapes.length) {
      this.defs.push(`<clipPath id="${this.id('u' + this.n)}">${this.shapes.map((id) => `<use href="#${id}" transform="${T}"/>`).join('')}</clipPath>`);
      s += `<g clip-path="url(#${this.id('u' + this.n)})"><use href="#${sid}" transform="translate(0 ${shadow}) ${T}" fill="${INK}" opacity="${sop}"/></g>`;
    }
    const opa = op < 1 ? ` opacity="${op}"` : '';
    s += `<use href="#${sid}" transform="${T}" fill="${fill || `url(#${this.grad(color, glass ? 'glass' : 'fill')})`}"${opa}/>`;
    if (side && color && !glass) s += `<use href="#${sid}" transform="${T}" fill="url(#${this.grad(color, 'side')})"${opa}/>`;
    if (decor) { this.defs.push(`<clipPath id="${this.id('c' + this.n)}"><use href="#${sid}"/></clipPath>`); s += `<g transform="${T}"><g clip-path="url(#${this.id('c' + this.n)})">${decor}</g></g>`; }
    if (ct) this.shapes.push(sid);
    this.out.push(s);
    return sid;
  }
  raw(s) { this.out.push(`<g transform="${this.T}">${s}</g>`); }
  open(attrs) { this.out.push(`<g ${attrs}>`); }
  close() { this.out.push('</g>'); }
}

// ---------------------------------------------------------------- the head painter: what a family's head function gets
// H.g (grade), H.metal(d, o) (the head's material), H.trim(d, o) (collar and band metal), H.wood(d, o), H.cord(d, o),
// H.dark(d, o), H.gem(cx, cy, r), H.lash(y0, y1, w), H.socket(o), H.streak(...) (a metal blade's light streak),
// H.raw(svg). A head returns { len (tip's y), edge: points on the cutting edge, tips: points the effects come from }
function headKit(P, sp, ctx) {
  const M = MATERIALS[sp.material], g = sp.grade, trimC = sp.trim || TRIMS[g];
  const look = M.look;
  const H = { g, P, sp, ctx };
  const facet = (d) => { // knapped flint, glassy obsidian, ridged bone: drawn inside the head
    if (look === 'knapped') return d.map(([x, y, r]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 0.7)}" fill="${shade(M.c, 0.7)}" opacity="0.55"/>`).join('');
    if (look === 'glass') return d.map(([x, y, r]) => `<path d="M ${f(x - r)} ${f(y)} L ${f(x)} ${f(y - r * 1.4)} L ${f(x + r * 0.5)} ${f(y)} Z" fill="#E9E2FF" opacity="0.45"/>`).join('');
    if (look === 'bone') return d.map(([x, y, r]) => line(x - r, y, x + r, y + 1, shade(M.c, 0.72), 1.3, 0.6)).join('');
    return '';
  };
  // the material's own surface marks, placed over the blade's middle
  H.surface = (cx, y0, y1, w) => {
    const pts = []; const n = Math.max(2, Math.round((y1 - y0) / 7));
    for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * (i + 0.5) / n; pts.push([cx + (i % 2 ? w * 0.35 : -w * 0.35), y, Math.max(2, w * 0.5)]); }
    return facet(pts);
  };
  H.metal = (d, o = {}) => P.shape(d, { color: o.color || M.c, shadow: 3, glass: look === 'glass', ...o });
  H.trim = (d, o = {}) => P.shape(d, { color: trimC, shadow: 2, ...o });
  H.wood = (d, o = {}) => P.shape(d, { color: o.color || ctx.shaftC, shadow: 2, ...o });
  H.cord = (d, o = {}) => P.shape(d, { color: CORD, shadow: 2, ...o });
  H.dark = (d, o = {}) => P.shape(d, { color: '#4A4048', shadow: 2, ...o });
  H.leather = (d, o = {}) => P.shape(d, { color: LEATHER, shadow: 2, ...o });
  H.gem = (cx, cy, r, c = '#C63B45') => P.shape(circ(cx, cy, r), { color: c, shadow: 1.5, decor: `<circle cx="${f(cx - r * 0.35)}" cy="${f(cy - r * 0.35)}" r="${f(r * 0.34)}" fill="#FFE1DC" opacity="0.9"/>` });
  H.streak = (pts, w = 2.4) => (look === 'metal' ? `<path d="${ribbon(pts, () => w / 2, 0.6)}" fill="#F7F9FC" opacity="0.62"/>` : '');
  H.look = look; H.matC = M.c;
  // cord wound round the shaft from y0 to y1 (w across), each turn a band with a tick
  H.lash = (y0, y1, w = 10) => {
    const n = Math.max(2, Math.round((y1 - y0) / 3.4)); let d = '';
    for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * (i + 0.5) / n; d += rr(0, y, w, 3.6, 1.8) + ' '; }
    P.shape(d, { color: CORD, shadow: 2, decor: Array.from({ length: n }, (_, i) => { const y = y0 + (y1 - y0) * (i + 0.5) / n; return line(-w / 2 + 2, y + 1, w / 2 - 2, y - 1, shade(CORD, 0.6), 1.1, 0.7); }).join('') });
  };
  // the join of head and shaft for this grade (y = 0 is where the head starts); o.w: socket width
  H.socket = (o = {}) => {
    const w = o.w || 9, top = o.top ?? 2;
    if (g === 0) { H.lash(-12, top + 2, w + 2); return; }
    if (g === 1) { H.metal(rr(0, top - 6, w + 1.5, 15, 3.5), { shadow: 2, decor: `<circle cx="${f(-w / 2 + 2.4)}" cy="${f(top - 8)}" r="1.4" fill="${INK}" opacity="0.5"/>` }); return; }
    if (g >= 3 && o.langets !== false) H.metal(rr(0, -16 - (g - 3) * 5, w - 1.8, 26 + (g - 3) * 10, 2), { shadow: 2, decor: H.streak([[-1.4, -36], [-1.4, -6]], 1) }); // langets: iron strips down the shaft
    H.metal(rr(0, top - 5, w, 13, 3), { shadow: 2 });
    if (g >= 4) { // a flared collar with a stone
      H.trim(poly([[-w / 2 - 1, -12], [w / 2 + 1, -12], [w / 2 + 5, -6], [w / 2 + 1, -2.5], [-w / 2 - 1, -2.5], [-w / 2 - 5, -6]]));
      H.gem(0, -7, 3.2);
    } else H.trim(rr(0, -11, w + 3, 4.6, 2.2));
  };
  return H;
}

// ---------------------------------------------------------------- the families
// name; line: where it sits on the weapon map; grades [min, max] and the one shown as the family's own (base); S: the
// shaft behind the head's base; grip: the fist's distance behind the head's base; r: the shaft's half-width;
// shaft (default shaft wood), head(H) -> { len, edge, tips }
const lerp = (a, b, t) => a + (b - a) * t;
const leafHead = (H, right, o = {}) => { // a symmetric metal head from its right side
  const pts = sym(right), len = right[right.length - 1][1];
  const surf = H.look === 'metal' ? H.streak([[0, (o.s0 ?? 4)], [0, len * 0.82]], o.sw || 2.4) : H.surface(0, 6, len * 0.8, right.reduce((m, p) => Math.max(m, p[0]), 0));
  H.metal(H.look === 'metal' || H.look === 'glass' ? poly(pts) : blob(pts, 0.7), { decor: surf + (o.decor || '') });
  return len;
};
const prongsOf = (list) => list.map(([sp, w]) => prong(sp, w)).join(' ');
export const FAMILIES = {
  // ---------------- from the walking stick
  stick: { name: 'Sharpened stick', line: 'stick', grades: [0, 1], base: 0, S: 120, grip: 30, r: 3.4, wood: true,
    head(H) { // the shaft itself whittled to a point; fire-hardened (grade 1): the point charred black
      const d = mixed([[-3.4, -2], [3.4, -2], [2.6, 10], [0.4, 26, true], [-2.4, 12]]);
      H.wood(d, { shadow: 0, decor: H.g >= 1 ? `<path d="M -4 13 C -1 15 2 12 5 14 L 5 30 L -4 30 Z" fill="#3A2C2A" opacity="0.85"/>` : line(-1, 4, 0.5, 18, shade(H.ctx.shaftC, 0.6), 1.2, 0.7) });
      return { len: 26, edge: [[0, 24]], tips: [[0, 26]] };
    } },
  javelin: { name: 'Javelin', line: 'stick', grades: [0, 4], base: 2, S: 84, grip: 36, r: 2.6,
    head(H) { // the Huntress's slim leaf; master: barbed
      const g = H.g;
      if (g === 0) { const d = mixed([[-2.6, -2], [2.6, -2], [2, 14], [0.3, 28, true], [-1.8, 14]]); H.wood(d, { shadow: 0, decor: `<path d="M -4 16 L 4 15 L 4 30 L -4 30 Z" fill="#3A2C2A" opacity="0.85"/>` }); H.lash(-6, 0, 7); return { len: 28, edge: [[1.5, 16]], tips: [[0, 28]] }; }
      const right = g === 1 ? [[2.6, -1], [5.5, 8], [5, 14], [0, 24]] : g === 4 ? [[2.6, 0], [9, -3, true], [5.5, 6], [7, 16], [0, 36]] : [[2.6, 0], [6.5, 11], [6, 20], [0, 32 + (g - 2) * 3]];
      H.socket({ w: 6.5, top: 0 });
      const len = leafHead(H, right, { sw: 1.8 });
      return { len, edge: [[6, 14], [-6, 14], [3, len - 8]], tips: [[0, len]] };
    } },
  pilum: { name: 'Pilum', line: 'stick', grades: [2, 3], base: 2, S: 84, grip: 34, r: 3,
    head(H) { // a long thin iron shank out of a wooden block, a small pyramid point; fine: a lead weight on the shaft
      H.wood(rr(0, -3, 11, 14, 2.5), { color: shade(H.ctx.shaftC, 0.85) });
      H.metal(rr(0, 20, 3.2, 40, 1.6), { decor: H.streak([[0, 2], [0, 36]], 1) });
      H.metal(poly([[0, 38], [5, 44], [0, 54], [-5, 44]]), { decor: `<path d="M 0 38 L 5 44 L 0 54 Z" fill="${INK}" opacity="0.18"/>` });
      if (H.g >= 3) H.dark(circ(0, -18, 7.5), { color: '#6E6A74', decor: '<circle cx="-2.4" cy="-20.6" r="2.2" fill="#fff" opacity="0.35"/>' });
      return { len: 54, edge: [[3, 46]], tips: [[0, 54]] };
    } },
  // ---------------- the spear line
  spear: { name: 'Spear', line: 'spear', grades: [0, 4], base: 2, S: 120, grip: 22, r: 3,
    head(H) {
      const g = H.g;
      const R = [
        [[2.6, -2], [6.5, 8], [7.5, 15], [5, 24], [0, 34]],                       // rough: a knapped point, lashed
        [[3.6, -1], [9, 12], [0, 36]],                                            // crude: a plain blunt triangle
        [[3.2, 0], [12, 15.6], [0, 37.7]],                                        // plain: the Bulwark's kite
        [[3.4, 0], [11, 9], [12.5, 17], [9, 30], [0, 46]],                        // fine: a longer leaf with a waist
        [[3.4, -1], [16, -9, true], [10.5, 5], [13, 16], [9.5, 31], [0, 50]],     // master: back-swept flukes
      ][g];
      H.socket({ w: 8.6, top: 0 });
      const len = leafHead(H, R);
      const w = R.reduce((m, p) => Math.max(m, p[0]), 0);
      return { len, edge: [[w - 1, len * 0.4], [-(w - 1), len * 0.4], [w * 0.6, len * 0.7]], tips: [[0, len]] };
    } },
  winged: { name: 'Winged spear', line: 'spear', grades: [1, 4], base: 2, S: 120, grip: 22, r: 3,
    head(H) { // the Bulwark's own spear: the kite head over a crossbar of wings
      const g = H.g;
      const wing = g === 1 ? [[-10, 0], [10, 0], [9, 4.5], [-9, 4.5]] : g === 2 ? [[-12, -4.5], [12, -4.5], [10, 0.5], [-10, 0.5]] : g === 3 ? [[-15, -7], [-4, -4], [4, -4], [15, -7], [11, 1], [-11, 1]] : [[-17, -10], [-5, -4], [5, -4], [17, -10], [14, -1], [9, 2], [-9, 2], [-14, -1]];
      H.socket({ w: 8.6, top: 0 });
      H.metal(poly(wing), { shadow: 2 });
      const len = leafHead(H, g >= 3 ? [[3.2, 0], [12.5, 15], [10, 28], [0, 44]] : [[3.2, 0], [12, 15.6], [0, 37.7]]);
      return { len, edge: [[11, 15], [-11, 15]], tips: [[0, len], [-14, -5], [14, -5]] };
    } },
  boar: { name: 'Boar spear', line: 'spear', grades: [1, 3], base: 1, S: 120, grip: 26, r: 3.2,
    head(H) { // a broad leaf and a crossbar to stop the boar running up the shaft: a lashed wooden peg, then iron lugs
      const g = H.g;
      H.socket({ w: 9, top: 0 });
      if (g === 1) { H.wood(rr(0, -8, 36, 5.4, 2.7), { color: shade(H.ctx.shaftC, 0.9) }); H.cord(poly([[-6, -13], [-2, -13], [6, -3], [2, -3]]) + ' ' + poly([[2, -13], [6, -13], [-2, -3], [-6, -3]])); }
      else H.metal(poly(g === 2 ? [[-4, -2], [-14, -9], [-13, -4], [-4, 3], [4, 3], [13, -4], [14, -9], [4, -2]] : [[-4, -2], [-17, -12], [-18, -5], [-4, 4], [4, 4], [18, -5], [17, -12], [4, -2]]), { shadow: 2 });
      const len = leafHead(H, [[3.4, 1], [12.5, 12], [14, 21], [9, 34], [0, 46]]);
      return { len, edge: [[13, 18], [-13, 18]], tips: [[0, len]] };
    } },
  pike: { name: 'Pike', line: 'spear', grades: [1, 4], base: 2, S: 160, grip: 30, r: 2.7,
    head(H) { // a long shaft and a small narrow head; the langets grow with the grade
      const g = H.g;
      if (g >= 2) H.metal(rr(0, -22 - g * 4, 7.6, 40 + g * 8, 2), { decor: H.streak([[-1.5, -50], [-1.5, -4]], 1.2) });
      H.socket({ w: 7.4, top: 0, langets: false });
      const len = leafHead(H, g === 4 ? [[2.8, 0], [7, 8], [3, 14], [5.5, 18], [0, 34]] : [[2.8, 0], [6, 10], [0, 26 + g * 1.5]], { sw: 1.6 });
      return { len, edge: [[5, 9], [-5, 9]], tips: [[0, len]] };
    } },
  partisan: { name: 'Partisan', line: 'spear', grades: [2, 4], base: 2, S: 120, grip: 18, r: 3,
    head(H) { // a broad blade with two lobes at its foot
      const g = H.g;
      H.socket({ w: 9, top: 0 });
      const R = g === 2 ? [[3.4, -1], [11, 0], [20, 6, true], [17, 10.5], [9, 11], [8.5, 21], [0, 46]]
        : g === 3 ? [[3.4, -1], [12, -1], [22, 8, true], [21, 15, true], [15, 10], [9, 12.5], [8.5, 23], [0, 50]]
        : [[3.4, -1], [12, -2], [23, 4, true], [24, 15, true], [17, 10], [10, 12.5], [13, 21, true], [8.5, 25], [0, 53]];
      const len = R[R.length - 1][1];
      H.metal(mixed(sym(R.map(([x, y, s]) => [x, y, s ?? true]))), { decor: H.streak([[0, 6], [0, len * 0.8]]) });
      return { len, edge: [[19, 7], [-19, 7], [7, 30], [-7, 30]], tips: [[0, len], [20, 6], [-20, 6]] };
    } },
  oxtongue: { name: 'Ox-tongue spear', line: 'spear', grades: [2, 3], base: 2, S: 120, grip: 12, r: 3.2,
    head(H) { // a very broad long blade, straight sided
      H.socket({ w: 9.5, top: 0 });
      const len = leafHead(H, H.g >= 3 ? [[3.6, -1], [12, 2], [14.5, 9], [13, 30], [11, 40], [0, 58]] : [[3.6, -1], [11, 3], [13, 9], [11.5, 36], [0, 56]], { sw: 3 });
      return { len, edge: [[13, 20], [-13, 20], [8, 44]], tips: [[0, len]] };
    } },
  ranseur: { name: 'Ranseur', line: 'spear', grades: [2, 3], base: 2, S: 120, grip: 18, r: 3,
    head(H) { // a spike with two side blades reaching forward
      H.socket({ w: 8.6, top: 0 });
      const R = H.g >= 3 ? [[3, -1], [13, -2], [21, 26, true], [16.5, 22], [9, 8], [4.5, 11], [5, 22], [0, 52]] : [[3, -1], [12, -1], [19, 22, true], [15, 20], [9, 7], [4.5, 10], [5, 20], [0, 48]];
      const len = R[R.length - 1][1];
      H.metal(poly(sym(R)), { decor: H.streak([[0, 10], [0, len * 0.85]], 1.8) });
      return { len, edge: [[17, 18], [-17, 18]], tips: [[0, len], [19, 22], [-19, 22]] };
    } },
  corseque: { name: 'Corseque', line: 'spear', grades: [2, 3], base: 2, S: 120, grip: 18, r: 3,
    head(H) { // a blade and two bat wings swept back
      H.socket({ w: 8.6, top: 0 });
      const R = H.g >= 3 ? [[3, -1], [9, 3], [26, -8, true], [21, 2], [24, 4, true], [10, 14], [6.5, 26], [0, 50]] : [[3, -1], [9, 2], [23, -7, true], [18, 6], [8, 13], [6, 24], [0, 48]];
      const len = R[R.length - 1][1];
      H.metal(poly(sym(R)), { decor: H.streak([[0, 6], [0, len * 0.82]]) });
      return { len, edge: [[20, -3], [-20, -3], [6, 30]], tips: [[0, len], [23, -7], [-23, -7]] };
    } },
  lance: { name: 'Lance', line: 'spear', grades: [1, 4], base: 2, S: 70, grip: 30, r: 3.4,
    head(H) { // a shaft that thickens to a vamplate over the hand and tapers to a small point
      const g = H.g, wv = [0, 26, 30, 32, 36][g];
      H.wood(mixed([[-6.5, -4, true], [6.5, -4, true], [2.4, 50], [0, 52], [-2.4, 50]]), { shadow: 0, decor: g >= 3 ? [6, 16, 26, 36, 46].map((y) => `<path d="M -8 ${y} L 8 ${y - 7} L 8 ${y - 3} L -8 ${y + 4} Z" fill="${INK}" opacity="0.16"/>`).join('') : '' });
      if (g === 1) H.metal(poly([[-4, 48], [-1.4, 48], [0, 52], [1.4, 48], [4, 48], [3, 56], [0, 53], [-3, 56]]), { shadow: 2 }); // a tourney crown: blunt points
      else H.metal(poly([[-2.8, 46], [2.8, 46], [0, 60]]), { shadow: 2 });
      H.metal(poly([[-wv / 2, -17], [wv / 2, -17], [8, -3], [-8, -3]]), { decor: `<path d="M ${-wv / 2 + 4} -16 L -2 -4 L 2 -4 Z" fill="#fff" opacity="0.3"/>` }); // the vamplate: a cone over the hand
      if (g === 4) H.trim(rr(0, -17, wv + 4, 4, 2));
      return { len: 60, edge: [[0, 58]], tips: [[0, 60], [wv / 2 - 2, -16], [-wv / 2 + 2, -16]] };
    } },
  // ---------------- forks and tridents
  gig: { name: 'Fishing spear', line: 'fork', grades: [0, 3], base: 1, S: 110, grip: 22, r: 2.8,
    head(H) { // a leister: thin prongs lashed round the shaft, little barbs
      const g = H.g, n = g === 0 ? 2 : g === 3 ? 5 : 3, spread = g === 0 ? 5 : g === 3 ? 13 : 8;
      const ps = [];
      for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : i / (n - 1) * 2 - 1, x0 = t * 2.5, x1 = t * spread; ps.push([[x0, -6], [x0 + (x1 - x0) * 0.6, 14], [x1, 32 - Math.abs(t) * 3]]); }
      const d = ps.map((s) => prong(qcurve(s[0], s[1], s[2], 7), 1.7, 0.6)).join(' ') + ' ' + ps.map((s) => { const [x, y] = s[2], k = x >= 0 ? -1 : 1; return poly([[x + k * 0.8, y - 9], [x + k * 4.5, y - 4], [x + k * 0.5, y - 5]]); }).join(' ');
      if (g === 0) H.wood(d, { shadow: 2 }); else H.metal(d, { shadow: 2, decor: '' });
      if (g >= 2) H.trim(rr(0, 4, spread * 1.3 + 4, 3.2, 1.6));
      H.lash(-14, 1, 8.5);
      return { len: 32, edge: ps.map((s) => s[2]), tips: ps.map((s) => s[2]) };
    } },
  hayfork: { name: 'Hayfork', line: 'fork', grades: [0, 1], base: 0, S: 120, grip: 24, r: 3.2, wood: true,
    head(H) { // a forked branch: two tines out of the shaft (grade 1: three, the third pegged in)
      const sp = [qcurve([-1.5, -4], [-12, 12], [-9, 38], 8), qcurve([1.5, -4], [12, 12], [9, 38], 8)];
      if (H.g >= 1) sp.push(qcurve([0, -4], [0, 16], [0, 40], 8));
      H.wood(sp.map((s) => prong(s, 3, 0.8)).join(' ') + ' ' + rr(0, -4, 7, 10, 3), { shadow: 0, decor: line(-6, 6, -10, 22, shade(H.ctx.shaftC, 0.65), 1.1, 0.6) });
      if (H.g >= 1) H.cord(rr(0, 2, 13, 4, 2) + ' ' + rr(0, 7, 15, 4, 2));
      return { len: 40, edge: [], tips: sp.map((s) => s[s.length - 1]) };
    } },
  pitchfork: { name: 'Pitchfork', line: 'fork', grades: [1, 3], base: 2, S: 120, grip: 22, r: 3.2,
    head(H) { // the Haymaker's fork: a bar and three tines, the outer ones curved; crude has two, fine has four
      const g = H.g, w = g === 1 ? 12 : g === 2 ? 22 : 26;
      H.metal(rr(0, -3, 11, 12, 3), { shadow: 2 });
      const xs = g === 1 ? [-9, 9] : g === 2 ? [-20, 0, 20] : [-24, -8, 8, 24];
      const sp = xs.map((x) => (Math.abs(x) > 12 ? qcurve([x * 0.92, 6], [x * 1.12, 24], [x * 0.82, 42], 8) : qcurve([x, 5], [x * 1.05, 24], [x, 44], 8)));
      H.metal(`M ${f(-w - 3)} 2 C ${f(-w - 3)} -5 ${f(w + 3)} -5 ${f(w + 3)} 2 L ${f(w + 3)} 7 C ${f(w + 3)} 11 ${f(-w - 3)} 11 ${f(-w - 3)} 7 Z ` + sp.map((s) => prong(s, 3.4, 1)).join(' '), { decor: '' });
      return { len: 44, edge: [], tips: sp.map((s) => s[s.length - 1]) };
    } },
  milfork: { name: 'Military fork', line: 'fork', grades: [2, 3], base: 2, S: 120, grip: 16, r: 3,
    head(H) { // two long straight prongs from a socket, a hook on one side
      H.socket({ w: 9, top: 0 });
      const sp = [qcurve([-3.5, 2], [-5.5, 26], [-5.5, 52], 7), qcurve([3.5, 2], [5.5, 26], [5.5, 52], 7)];
      const hook = H.g >= 3 ? prong(qcurve([4, 10], [20, 12], [16, 0], 7), 2.6, 0.8) : prong(qcurve([4, 10], [15, 13], [13, 4], 7), 2.4, 0.8);
      H.metal(sp.map((s) => prong(s, 2.8, 0.8)).join(' ') + ' ' + rr(0, 4, 12, 7, 3) + ' ' + hook, { decor: H.streak([[-5.5, 10], [-5.5, 44]], 1) });
      return { len: 54, edge: [[16, 4]], tips: [[-5.5, 54], [5.5, 54]] };
    } },
  trident: { name: 'Trident', line: 'fork', grades: [0, 4], base: 2, S: 120, grip: 20, r: 3.2,
    head(H) {
      const g = H.g;
      if (g === 0) { // three sharpened sticks bound round the shaft's end
        const sp = [qcurve([-3, -10], [-7, 14], [-9, 36], 7), qcurve([0, -10], [0, 14], [0, 40], 7), qcurve([3, -10], [7, 14], [9, 36], 7)];
        H.wood(sp.map((s) => prong(s, 2.4, 0.6)).join(' '), { shadow: 2, color: light(H.ctx.shaftC, 1.05) });
        H.lash(-10, 4, 12);
        return { len: 40, edge: [], tips: sp.map((s) => s[s.length - 1]) };
      }
      H.socket({ w: 9, top: -2 });
      const out = [0, 0, 2.5, 6, 7][g], bw = [0, 13, 15, 16, 17][g], L = [0, 36, 38, 40, 42][g], C = [0, 38, 42, 46, 52][g];
      const side = (s) => qcurve([s * bw, 3], [s * (bw + out), 20], [s * (bw + out * 0.3), L], 8);
      const sp = [side(-1), qcurve([0, 2], [0, 20], [0, C], 8), side(1)];
      let d = `M ${f(-bw - 3)} 0 C ${f(-bw - 3)} -5 ${f(bw + 3)} -5 ${f(bw + 3)} 0 L ${f(bw + 3)} 5 C ${f(bw + 3)} 9 ${f(-bw - 3)} 9 ${f(-bw - 3)} 5 Z `;
      d += sp.map((s) => prong(s, 2.6, 0.9)).join(' ');
      const barb = (x, y, s, k = 1) => poly([[x + s * 0.6, y - 4 * k], [x + s * 5.5 * k, y - 12 * k], [x + s * 0.6, y - 10 * k]]); // a hook just behind a point, s: the side it stands out on
      if (g >= 2) { const [lx, ly] = sp[0][7], [rx, ry] = sp[2][7]; d += ' ' + barb(lx, ly, 1) + ' ' + barb(rx, ry, -1) + ' ' + barb(0, C, 1) + ' ' + barb(0, C, -1); }
      if (g >= 3) { const [lx, ly] = sp[0][7], [rx, ry] = sp[2][7]; d += ' ' + barb(lx, ly, -1, 0.85) + ' ' + barb(rx, ry, 1, 0.85); }
      H.metal(d, { decor: H.streak([[0, 6], [0, C - 6]], 1.4) });
      if (g >= 4) { // the crown: a curl each side of the bar and a stone
        H.trim([-1, 1].map((s) => ribbon(qcurve([s * 6, 2], [s * 24, -10], [s * 14, -14], 8), (t) => 2.4 - t * 0.9)).join(' '));
      }
      return { len: C, edge: [], tips: sp.map((s) => s[s.length - 1]) };
    } },
  harpoon: { name: 'Harpoon', line: 'fork', grades: [0, 4], base: 2, S: 120, grip: 26, r: 3.2,
    head(H) { // the Harpooner's: a barbed arrowhead on a shank, the line tied on below
      const g = H.g;
      let len;
      if (g === 0) { // bone, barbs on one side
        H.metal(mixed([[-2.6, -2, true], [2.6, -2, true], [3, 10], [8, 6, true], [3.6, 14], [3.6, 20], [8, 17, true], [3, 26], [0, 38, true], [-3, 24]]), { color: MATERIALS.bone.c, decor: '' });
        H.lash(-10, 2, 8.5); len = 38;
      } else {
        const R = g === 1 ? [[4.5, 0], [5, 10], [11, 9, true], [0, 34]]
          : g === 2 ? [[5, 0], [6, 12], [17, 8, true], [0, 40]]
          : g === 3 ? [[5, 0], [6, 10], [15, 5, true], [7, 17], [8, 22], [16, 19, true], [0, 46]]
          : [[4, 0], [4, 18], [7, 26], [19, 16, true], [9, 34], [0, 56]];
        if (g === 4) H.metal(rr(0, 9, 5, 22, 2.5), { shadow: 2, decor: H.streak([[0, 0], [0, 18]], 1) });
        H.metal(poly(sym(R.map(([x, y]) => [x, y]))), { decor: H.streak([[0, (g === 4 ? 22 : 6)], [0, R[R.length - 1][1] - 6]], 1.8) });
        len = R[R.length - 1][1];
        if (g === 4) H.trim(circ(-6, 4, 4.6) + ' ' + circ(-6, 4, 2.2), { rule: 'evenodd', shadow: 1.5 });
      }
      // the rope tied round the shaft (the Harpooner's cream band) and a loose end trailing back
      H.cord(rr(0, -12, 12, 6.5, 2.5));
      H.cord(ribbon(qcurve([5, -12], [16, -26], [8, -44], 9), () => 2));
      return { len, edge: [[10, 8], [-10, 8]], tips: [[0, len]] };
    } },
  boathook: { name: 'Boat hook', line: 'fork', grades: [1, 2], base: 1, S: 120, grip: 24, r: 3.2,
    head(H) { // a spike and a hook curling back
      H.socket({ w: 9, top: 0 });
      H.metal(prong(qcurve([0, 0], [0, 18], [0, 34], 6), 3, 0.7) + ' ' + prong(qcurve([2, 8], [H.g >= 2 ? 22 : 18, 12], [H.g >= 2 ? 14 : 12, -2], 8), 3, 0.8));
      return { len: 34, edge: [[14, 0]], tips: [[0, 34], [13, -2]] };
    } },
  // ---------------- billhook to halberd to axe
  billhook: { name: 'Billhook', line: 'bill', grades: [1, 2], base: 1, S: 70, grip: 14, r: 3.4,
    head(H) { // the hedger's hooked blade on a short staff
      H.socket({ w: 9.5, top: 0 });
      const pts = H.g >= 2 ? [[3.5, -2], [4.5, 22], [2, 34], [-5, 38], [-13, 33], [-8, 30, true], [-11, 22], [-14, 10], [-10, 1], [-3.5, -2]]
        : [[3.5, -2], [4, 20], [1, 30], [-5, 32], [-11, 27], [-7, 26, true], [-10, 18], [-12, 8], [-8, 1], [-3.5, -2]];
      H.metal(mixed(pts.map(([x, y, s]) => [x, y, s])), { decor: H.streak([[0, 4], [-1, 26]], 1.8) });
      return { len: H.g >= 2 ? 38 : 32, edge: [[-13, 10], [-11, 30]], tips: [[-12, 32]] };
    } },
  bill: { name: 'War bill', line: 'bill', grades: [2, 4], base: 2, S: 120, grip: 12, r: 3,
    head(H) { // the billhook grown up: a hook, a top spike, a back spike
      const g = H.g;
      H.socket({ w: 9, top: 0 });
      const blade = mixed([[3.5, -2, true], [4, 30], [2, 38], [-6, 40], [-15, 34, true], [-9, 31, true], [-12, 22], [-14, 10], [-10, 1], [-3.5, -2, true]]);
      const spike = poly([[-2.6, 34], [2.6, 34], [0, g >= 3 ? 62 : 58]]);
      const back = poly(g >= 3 ? [[3, 12], [18, 6], [21, 2, true], [3, 20]] : [[3, 12], [15, 8], [3, 19]]);
      let d = blade + ' ' + spike + ' ' + back;
      if (g >= 4) d += ' ' + prong(qcurve([-6, 6], [-22, 2], [-20, -10], 7), 2.4, 0.7);
      H.metal(d, { decor: H.streak([[-1, 6], [0, 56]], 1.6) });
      return { len: g >= 3 ? 62 : 58, edge: [[-14, 12], [-14, 32]], tips: [[0, 58], [-15, 34], [16, 7]] };
    } },
  guisarme: { name: 'Guisarme', line: 'bill', grades: [2, 3], base: 2, S: 120, grip: 14, r: 3,
    head(H) { // a long curved blade with a thorn hooking back from its spine
      const d = mixed([[3, -2, true], [4, 30], [13, 26, true], [6, 38], [0, 56, true], [-8, 42], [-10, 22], [-8, 4], [-3, -2, true]]);
      H.socket({ w: 9, top: 0 });
      H.metal(d + (H.g >= 3 ? ' ' + poly([[3, 12], [10, 8], [3, 18]]) : ''), { decor: H.streak([[-2, 4], [-1, 44]], 1.8) });
      return { len: 56, edge: [[-10, 20], [-7, 42]], tips: [[0, 56], [13, 26]] };
    } },
  voulge: { name: 'Voulge', line: 'bill', grades: [1, 2], base: 1, S: 120, grip: 14, r: 3.2,
    head(H) { // a cleaver blade tied to the side of the pole at two rings
      H.metal(mixed([[1, -8, true], [1, 44, true], [-2, 56, true], [-14, 42], [-16, 10], [-12, -8, true]]), { decor: H.surface(-7, 0, 40, 8) + H.streak([[-4, 0], [-4, 44]], 1.6) });
      if (H.g <= 1) { H.lash(-6, 0, 10); H.lash(30, 36, 10); } else { H.trim(rr(0, -3, 10, 5, 2)); H.trim(rr(0, 33, 10, 5, 2)); }
      return { len: 56, edge: [[-16, 14], [-14, 40]], tips: [[-2, 56]] };
    } },
  bearded: { name: 'Bearded spear', line: 'halberd', grades: [2, 3], base: 2, S: 120, grip: 20, r: 3,
    head(H) { // halfway from spear to halberd: a spear head with an axe's beard hanging off one side
      H.socket({ w: 8.6, top: 0 });
      H.metal(mixed(H.g >= 3 ? [[-3, -6, true], [-14, -12], [-20, -4, true], [-14, 4], [-3, 10, true]] : [[-3, -6, true], [-12, -10], [-17, -3, true], [-12, 3], [-3, 8, true]]), { shadow: 2, decor: H.surface(-10, -6, 6, 6) });
      const len = leafHead(H, [[3.2, 0], [11, 14], [0, 38]]);
      return { len, edge: [[-18, -3], [10, 14]], tips: [[0, len], [-17, -3]] };
    } },
  halberd: { name: 'Halberd', line: 'halberd', grades: [1, 4], base: 2, S: 120, grip: 14, r: 3,
    head(H) { // a spike on top, an axe blade on one side, a back fluke on the other
      const g = H.g;
      if (g >= 3) H.metal(rr(0, -18, 7.6, 30, 2), { decor: H.streak([[-1.4, -30], [-1.4, -6]], 1) });
      H.socket({ w: 9, top: 0, langets: false });
      const blade = g === 1 ? [[-3, -2, true], [-19, -4, true], [-21, 12], [-18, 24, true], [-3, 20, true]]                         // an early cleaver-like blade
        : g === 2 ? [[-3, 2, true], [-14, 0], [-22, -5, true], [-20, 9], [-22, 23, true], [-13, 19], [-3, 17, true]]                  // the classic: two horns
        : g === 3 ? [[-3, 3, true], [-12, 1], [-24, -9, true], [-19, 9], [-24, 27, true], [-12, 20], [-3, 17, true]]                  // the concave edge
        : [[-3, 3, true], [-11, 0], [-26, -12, true], [-21, 0], [-19, 12], [-23, 25], [-28, 32, true], [-13, 22], [-3, 18, true]];   // a crescent
      const fluke = g === 1 ? [[3, 6, true], [11, 6], [3, 13, true]]
        : g <= 3 ? [[3, 5, true], [13, 3], [19, -2, true], [14, 9], [3, 14, true]]
        : [[3, 5, true], [14, 3], [23, -6, true], [17, 9], [24, 12, true], [3, 15, true]];
      const top = g === 1 ? 40 : g === 2 ? 54 : 58;
      const spike = [[2.6, 14, true], [3.6, 24], [0, top, true], [-3.6, 24], [-2.6, 14, true]];
      const pierce = (g >= 4 || H.sp.deco.includes('pierced')) ? ' ' + circ(-14, 10, 2.6).replace(/A ([\d.]+) ([\d.]+) 0 1 1/g, 'A $1 $2 0 1 0') + ' ' + circ(-17.5, 17, 1.8).replace(/A ([\d.]+) ([\d.]+) 0 1 1/g, 'A $1 $2 0 1 0') : '';
      H.metal(mixed(blade) + pierce + ' ' + mixed(fluke) + ' ' + mixed(spike), { decor: H.streak([[0, 16], [0, top - 6]], 1.6) + H.surface(-13, 2, 16, 6) });
      if (g >= 4) H.gem(0, 8, 3, '#3FA7A0');
      return { len: top, edge: [[-21, 2], [-21, 18], [2, 30]], tips: [[0, top], [-22, -5], [-22, 23], [18, -2]] };
    } },
  poleaxe: { name: 'Poleaxe', line: 'halberd', grades: [3, 4], base: 3, S: 120, grip: 18, r: 3,
    head(H) { // a knight's poleaxe: a short axe blade, a toothed hammer behind it, a top spike, langets; master: a rondel disc
      const g = H.g;
      H.metal(rr(0, -16, 7.6, 30, 2));
      if (g >= 4) H.trim(ell(0, -30, 11, 4));
      H.socket({ w: 9, top: 0, langets: false });
      H.metal(mixed([[-3, 4, true], [-10, 3], [-17, -2, true], [-17, 18, true], [-10, 13], [-3, 12, true]]) + ' ' + rr(0, 8, 9, 13, 2.5), { decor: H.surface(-11, 3, 13, 5) });
      H.metal(mixed([[3, 4, true], [13, 4, true], [15, 2, true], [16, 6, true], [15, 8.5, true], [16, 11, true], [15, 14, true], [13, 12, true], [3, 12, true]]), { shadow: 2 });
      H.metal(poly([[-2.8, 13], [2.8, 13], [0, 44]]), { decor: H.streak([[0, 16], [0, 38]], 1.4) });
      return { len: 44, edge: [[-17, 8]], tips: [[0, 44], [-17, -2], [-17, 18]] };
    } },
  bardiche: { name: 'Bardiche', line: 'halberd', grades: [2, 3], base: 2, S: 120, grip: 30, r: 3.2,
    head(H) { // a long crescent blade fixed low and high on the haft
      const g = H.g;
      const pts = g >= 3 ? [[-2, -24, true], [-10, -16], [-18, 0], [-21, 18], [-18, 34], [-6, 52, true], [-4, 42], [-2, 30, true]]
        : [[-2, -22, true], [-9, -14], [-16, 0], [-19, 16], [-16, 31], [-7, 46, true], [-4, 38], [-2, 28, true]];
      H.metal(mixed(pts), { decor: H.streak([[-8, -8], [-11, 18], [-9, 36]], 1.8) + H.surface(-9, -10, 34, 7) });
      H.trim(rr(0, -18, 9.5, 5, 2)); H.trim(rr(0, 26, 9.5, 5, 2));
      return { len: g >= 3 ? 52 : 46, edge: [[-19, 6], [-18, 28]], tips: [[-6, 50]] };
    } },
  lochaber: { name: 'Lochaber axe', line: 'halberd', grades: [2, 2], base: 2, S: 120, grip: 14, r: 3.2,
    head(H) { // a tall cleaver blade with a hook at its top
      H.metal(mixed([[1.5, -8, true], [1.5, 42, true], [-1, 50, true], [-15, 42], [-17, 10], [-12, -8, true]]) + ' ' + prong(qcurve([0, 44], [8, 52], [12, 44], 6), 2.4, 0.7), { decor: H.streak([[-4, -2], [-5, 40]], 1.6) });
      H.trim(rr(0, -4, 10, 5, 2)); H.trim(rr(0, 32, 10, 5, 2));
      return { len: 50, edge: [[-17, 14], [-15, 38]], tips: [[-1, 50], [12, 44]] };
    } },
  longaxe: { name: 'Long axe', line: 'halberd', grades: [2, 3], base: 2, S: 120, grip: 30, r: 3.2,
    head(H) { // the axe end of the line: a broad bearded axe head on a long haft, no spike
      const g = H.g;
      H.metal(mixed(g >= 3 ? [[-3, 0, true], [-9, 0], [-15, -8], [-25, -16, true], [-29, 2], [-27, 20], [-20, 30, true], [-13, 20], [-8, 12], [-3, 11, true]]
        : [[-3, 0, true], [-9, 0], [-14, -6], [-23, -11, true], [-26, 4], [-24, 18], [-18, 25, true], [-12, 17], [-8, 11], [-3, 10, true]]), { decor: H.streak([[-12, -2], [-21, 4], [-19, 16]], 1.6) + H.surface(-12, 0, 14, 6) });
      H.metal(rr(0, 5, 10, 20, 4), { shadow: 2 });
      return { len: 16, edge: [[-26, 2], [-24, 18]], tips: [[-23, -11], [-18, 25]] };
    } },
  // ---------------- the scythe to the glaive
  scythe: { name: 'Farm scythe', line: 'scythe', grades: [1, 2], base: 2, S: 120, grip: 44, r: 3, nibs: true,
    head(H) { // the Granny's: a long crescent out to the side at the snath's end
      const g = H.g, L = g >= 2 ? 82 : 66;
      H.metal(ribbon(qcurve([2, 4], [-L * 0.5, 26], [-L, -6], 14), (t) => (t < 0.06 ? 5 : 6.5 * (1 - t) + 0.6)), { decor: H.streak(qcurve([-4, 8], [-L * 0.48, 26], [-L * 0.86, 0], 9), 1.6) });
      if (g <= 1) H.lash(-6, 4, 9.5); else H.metal(rr(0, 0, 9, 11, 3));
      return { len: 22, edge: [[-L * 0.4, 25], [-L * 0.75, 16]], tips: [[-L, -6]] };
    } },
  warscythe: { name: 'War scythe', line: 'scythe', grades: [1, 3], base: 1, S: 120, grip: 14, r: 3.1,
    head(H) { // the scythe blade turned to point forward, along the pole
      const g = H.g, L = g >= 3 ? 60 : 56;
      const sp = qcurve([0, 0], [-9, 30], [-3, L], 10);
      H.metal(ribbon(sp, (t) => 6.5 * (1 - t * 0.92)) + ' ' + poly([[-1, L - 6], [-3, L + 2], [-5.5, L - 6]]), { decor: H.streak(qcurve([2, 4], [-5, 30], [-2, L - 8], 7), 1.4) });
      if (g === 1) { H.lash(-8, 2, 10); H.lash(10, 16, 10); } else H.socket({ w: 9, top: -2 });
      if (g >= 3) H.metal(prong(qcurve([2, 14], [12, 16], [12, 6], 6), 2.2, 0.7));
      return { len: L + 2, edge: [[-8, 26], [-7, 44]], tips: [[-3, L + 2]] };
    } },
  fauchard: { name: 'Fauchard', line: 'scythe', grades: [2, 3], base: 2, S: 120, grip: 14, r: 3,
    head(H) { // a sickle's curve on a pole, a thorn on its back
      const sp = qcurve([0, 0], [-20, 30], [2, 56], 12);
      H.socket({ w: 9, top: -2 });
      H.metal(ribbon(sp, (t) => 7 * (1 - t * 0.9) + (t > 0.95 ? -0.4 : 0)) + ' ' + poly([[0, 50], [4, 58], [-1, 56]]) + ' ' + poly([[-3, 24], [8, 22], [-1, 31]]) + (H.g >= 3 ? ' ' + poly([[-5, 38], [4, 42], [-3, 44]]) : ''), { decor: H.streak(qcurve([-4, 6], [-14, 30], [-2, 50], 8), 1.4) });
      return { len: 58, edge: [[-13, 22], [-10, 40]], tips: [[3, 58]] };
    } },
  glaive: { name: 'Glaive', line: 'scythe', grades: [1, 4], base: 2, S: 120, grip: 12, r: 3.1,
    head(H) { // a single-edged blade on a pole, a spur on its back
      const g = H.g;
      if (g >= 3) H.metal(rr(0, -16, 7.6, 26, 2));
      H.socket({ w: 9, top: -1, langets: false });
      const pts = g === 1 ? [[3, -1, true], [3.5, 34], [0, 44, true], [-8, 34], [-9, 16], [-6, 2], [-3, -1, true]]               // a big knife lashed on
        : g === 2 ? [[3, -1, true], [4, 40], [0, 54, true], [-9, 40], [-11, 20], [-8, 4], [-3, -1, true]]
        : g === 3 ? [[3, -1, true], [4.5, 44], [0, 58, true], [-9, 44], [-12, 24], [-9, 5], [-3, -1, true]]
        : [[3, -1, true], [4.5, 44], [1, 60, true], [-8, 50], [-12, 36], [-13, 20], [-9, 5], [-3, -1, true]];
      const spur = g === 1 ? '' : g === 2 ? poly([[3, 20], [9, 16], [3, 26]]) : g === 3 ? poly([[3, 20], [12, 14], [3, 27]]) : prong(qcurve([3, 22], [16, 20], [14, 8], 7), 2.6, 0.7) + ' ' + poly([[3, 32], [8, 30], [3, 37]]);
      H.metal(mixed(pts) + ' ' + spur + (g >= 4 ? ' ' + circ(-4, 28, 2.4).replace(/0 1 1/g, '0 1 0') : ''), { decor: H.streak([[-1, 4], [-2, (g === 1 ? 36 : 48)]], 1.8) });
      if (g === 1) H.lash(-6, 4, 10);
      return { len: pts.reduce((m, p) => Math.max(m, p[1]), 0), edge: [[-11, 20], [-8, 40]], tips: [[0, 54]] };
    } },
  naginata: { name: 'Naginata', line: 'scythe', grades: [2, 4], base: 2, S: 120, grip: 18, r: 3, shaftDefault: 'black',
    head(H) { // a slender curved blade over a round guard
      const g = H.g, L = g >= 3 ? 56 : 52, wb = g >= 3 ? 5.2 : 4.3;
      H.metal(rr(0, -6, 8, 12, 2), { color: H.sp.trim || TRIMS[3] }); // the collar (habaki)
      H.metal(ribbon(qcurve([0, 0], [1, 30], [-10, L], 12), (t) => wb * (1 - t * 0.55)) + ' ' + poly([[-7, L - 6], [-13, L + 3], [-11.5, L - 4]]), { decor: H.streak(qcurve([1.6, 2], [2.4, 28], [-7, L - 6], 7), 1.2) });
      const tw = g >= 4 ? 13 : g >= 3 ? 12 : 10;
      H.dark(ell(0, -1, tw, 3.4) + (g >= 4 ? ' ' + ell(0, -1, tw - 4, 1.6).replace(/0 1 1/g, '0 1 0') : ''), { color: g >= 4 ? (H.sp.trim || TRIMS[4]) : '#4A4048' });
      return { len: L + 3, edge: [[-3, 36], [-8, 48]], tips: [[-13, L + 3]] };
    } },
  guandao: { name: 'Crescent blade', line: 'scythe', grades: [3, 3], base: 3, S: 120, grip: 12, r: 3.2,
    head(H) { // a broad curved blade with a notched back and a curl, a dragon-mouth collar
      H.metal(mixed([[3, 0, true], [5, 16], [11, 20, true], [6, 24], [5, 36], [-2, 58, true], [-13, 46], [-17, 28], [-12, 8], [-4, 0, true]]) + ' ' + prong(qcurve([4, 30], [14, 34], [12, 26], 6), 2.2, 0.8), { decor: H.streak([[-4, 4], [-7, 30], [-3, 48]], 2) });
      H.trim(poly([[-6, -12], [6, -12], [9, -4], [5, 2], [-5, 2], [-9, -4]]), { decor: `<circle cx="-3" cy="-6" r="1.3" fill="${INK}" opacity="0.5"/><circle cx="3" cy="-6" r="1.3" fill="${INK}" opacity="0.5"/>` });
      return { len: 58, edge: [[-16, 26], [-12, 46]], tips: [[-2, 58], [11, 20]] };
    } },
  // ---------------- toward the hammers
  lucerne: { name: 'Lucerne hammer', line: 'hammer', grades: [2, 3], base: 2, S: 120, grip: 16, r: 3,
    head(H) { // a top spike, a three-toothed hammer one side, a curved fluke the other
      H.metal(rr(0, -14, 7.6, 22, 2));
      H.socket({ w: 9, top: 0, langets: false });
      const teeth = mixed([[-3, 4, true], [-13, 4, true], [-17, 3, true], [-14, 6.5, true], [-18, 9, true], [-14, 11.5, true], [-17, 15, true], [-13, 14, true], [-3, 14, true]]);
      const fluke = prong(qcurve([3, 9], [16, 10], [18, -2], 7), 3.2, 0.8);
      H.metal(teeth + ' ' + fluke + ' ' + poly([[-2.8, 13], [2.8, 13], [0, H.g >= 3 ? 50 : 46]]), { decor: H.streak([[0, 16], [0, 40]], 1.4) });
      return { len: H.g >= 3 ? 50 : 46, edge: [], tips: [[0, 46], [18, -2]] };
    } },
};
export const LINES = { stick: 'From the stick', spear: 'The spear line', fork: 'Forks, tridents, harpoons', bill: 'From the billhook', halberd: 'Spear to halberd to axe', scythe: 'From the scythe', hammer: 'Toward the hammers' };
// the weapon map's in-between shapes, in order along each path (the designer: "a spear to halbert to axe makes more sense")
export const MAP_PATHS = {
  'spear-halberd-axe': ['spear', 'bearded', 'halberd', 'bardiche', 'longaxe'],
  'billhook-halberd': ['billhook', 'bill', 'guisarme', 'halberd', 'poleaxe', 'lucerne'],
  'fork-trident-harpoon': ['hayfork', 'pitchfork', 'milfork', 'trident', 'harpoon', 'boathook'],
  'stick-spear-pike': ['stick', 'javelin', 'spear', 'winged', 'pike', 'lance'],
  'spear-broad': ['spear', 'boar', 'partisan', 'oxtongue', 'ranseur', 'corseque'],
  'scythe-glaive': ['scythe', 'warscythe', 'fauchard', 'glaive', 'naginata', 'guandao'],
};

// ---------------------------------------------------------------- a spec, filled in
export function normalSpec(spec = {}) {
  const s = { family: 'spear', condition: 'whole', deco: [], cloth: 'red', ...spec };
  if (!FAMILIES[s.family]) s.family = 'spear';
  const F = FAMILIES[s.family];
  if (s.grade == null) s.grade = F.base;
  s.grade = Math.max(F.grades[0], Math.min(F.grades[1], Math.round(s.grade)));
  if (!MATERIALS[s.material]) s.material = F.wood ? 'wood' : s.grade === 0 ? (s.family === 'harpoon' ? 'bone' : 'flint') : s.grade >= 3 ? 'steel' : 'iron';
  if (!SHAFTS[s.shaft]) s.shaft = F.shaftDefault || (s.grade === 0 ? 'birch' : 'ash');
  if (!CONDITIONS[s.condition]) s.condition = 'whole';
  s.deco = (Array.isArray(s.deco) ? s.deco : []).filter((d) => DECOS[d]);
  if (s.school && !SCHOOLS[s.school]) delete s.school;
  if (!CLOTH[s.cloth]) s.cloth = 'red';
  return s;
}
export const describe = (sp) => { const s = normalSpec(sp), F = FAMILIES[s.family]; return `${GRADES[s.grade]} ${F.name.toLowerCase()} (${MATERIALS[s.material].name.toLowerCase()} head, ${SHAFTS[s.shaft].name.toLowerCase()} shaft)${s.condition !== 'whole' ? ', ' + CONDITIONS[s.condition].name.toLowerCase() : ''}${s.deco.length ? ', ' + s.deco.map((d) => DECOS[d].name.toLowerCase()).join(', ') : ''}${s.school ? ', ' + SCHOOLS[s.school].name.toLowerCase() + ' touch' : ''}`; };
export const polearmKey = (sp) => { const s = normalSpec(sp); return [s.family, s.grade, s.material, s.shaft, s.condition, s.deco.join('+'), s.school || '', s.cloth].join('.'); };

// ---------------------------------------------------------------- the weapon in a frame
// T: the frame (an SVG transform). o.fist: draw the right fist round the grip ({ w, h }, its paint 'url(#gHand)').
// Returns { defs, svg, len, S, grip }.
export function polearmParts(specIn, T = '', o = {}) {
  const sp = normalSpec(specIn), F = FAMILIES[sp.family], g = sp.grade;
  const P = new Painter(o.prefix || 'pw', T || 'translate(0 0)');
  const shaftC = SHAFTS[sp.shaft].c, r = F.r || 3;
  const ctx = { shaftC };
  const cond = sp.condition;
  let S = F.S;
  const broken = cond === 'broken';
  if (broken) S = Math.round(F.grip + 18); // the shaft snapped a little behind the fist
  // ---- the shaft
  const knobbly = g === 0 && !F.wood ? true : F.wood;
  const y0 = -S, y1 = 2;
  let shaftD;
  if (knobbly) {
    const n = 18, sp2 = Array.from({ length: n }, (_, i) => [Math.sin(i * 1.7) * 0.9, y0 + (y1 - y0) * i / (n - 1)]);
    shaftD = ribbon(sp2, (t) => r + 0.55 * Math.sin(t * 31) + (t < 0.04 ? -0.6 : 0), 0.9) + ' ' + prong(qcurve([0, y0 + S * 0.38], [6, y0 + S * 0.38 + 4], [10, y0 + S * 0.38 + 2], 5), 1.8, 1); // a twig stub
  } else if (broken) {
    shaftD = mixed([[-r, y1, true], [-r, y0 + 6, true], [-r + 1.2, y0 - 2, true], [-0.6, y0 + 4, true], [0.8, y0 - 6, true], [r - 0.8, y0 + 3, true], [r, y0 + 8, true], [r, y1, true]]);
  } else if (F.nibs) shaftD = ribbon(qcurve([0, y0], [-6, (y0 + y1) / 2], [0, y1], 12), () => r); // a snath bows a little
  else shaftD = rr(0, (y0 + y1) / 2, r * 2, y1 - y0, r);
  const marks = SHAFTS[sp.shaft].marks ? Array.from({ length: 7 }, (_, i) => `<rect x="${i % 2 ? 0 : -r}" y="${f(y0 + 10 + i * S / 8)}" width="${f(r * 0.9)}" height="1.6" fill="#3E3746" opacity="0.55"/>`).join('') : '';
  const nodes = SHAFTS[sp.shaft].nodes ? Array.from({ length: Math.floor(S / 22) }, (_, i) => `<rect x="${-r}" y="${f(y0 + 12 + i * 22)}" width="${2 * r}" height="1.6" fill="${shade(shaftC, 0.6)}" opacity="0.8"/>`).join('') : '';
  P.shape(shaftD, { color: shaftC, shadow: 0, decor: marks + nodes });
  if (SHAFTS[sp.shaft].nodes) P.shape(Array.from({ length: Math.floor(S / 22) }, (_, i) => rr(0, y0 + 12.8 + i * 22, 2 * r + 1.6, 2.4, 1.2)).join(' '), { color: shaftC, shadow: 1 });
  if (F.nibs) { // the snath's two handles
    for (const [y, x] of [[-F.grip, 1], [-F.grip - 46, -4]]) P.shape(rr(x + 6, y, 14, 4.6, 2.3), { color: shade(shaftC, 0.92), shadow: 2 });
  }
  // ---- the butt
  if (!broken && !knobbly) {
    if (g === 3) P.shape(rr(0, y0 + 3, r * 2 + 2, 8, 3), { color: TRIMS[g], shadow: 1 });
    if (g >= 4) P.shape(poly([[-r - 1, y0 + 6], [r + 1, y0 + 6], [r - 0.5, y0], [0, y0 - 11], [-r + 0.5, y0]]), { color: MATERIALS[sp.material].c, shadow: 1 });
  }
  // ---- condition on the shaft
  const crackY = -F.grip - 26;
  if (cond === 'cracked' || cond === 'mended') {
    P.raw(`<path d="M ${f(-r + 0.6)} ${crackY - 9} L 0.6 ${crackY - 4} L -1 ${crackY} L 1.4 ${crackY + 5} L ${f(r - 0.6)} ${crackY + 9}" fill="none" stroke="#3A2C2A" stroke-width="1.5" stroke-linejoin="round" opacity="0.85"/>`);
    P.shape(poly([[r - 0.5, crackY + 2], [r + 7, crackY + 8], [r - 0.3, crackY + 6]]), { color: shade(shaftC, 1.05), shadow: 1 }); // a splinter standing out
    if (cond === 'mended') { const H0 = headKit(P, { ...sp, grade: 0 }, ctx); H0.lash(crackY - 9, crackY + 9, r * 2 + 4); }
  }
  // ---- decoration on the shaft, behind the head (pennant, banner, ribbons, feathers, charms trail back along it)
  const cloth = CLOTH[sp.cloth], cloth2 = sp.cloth === 'white' ? CLOTH.red : CLOTH.white;
  const has = (d) => sp.deco.includes(d);
  const hang = -12; // just below the socket
  if (has('pennant')) {
    const d = mixed([[r - 0.5, hang + 1, true], [r + 12, hang - 3], [r + 24, hang - 9], [r + 33, hang - 17, true], [r + 20, hang - 17], [r + 9, hang - 20], [r - 0.5, hang - 22, true]]); // a long triangle streaming out and back
    P.shape(d, { color: cloth, shadow: 2, decor: `<path d="M ${r} ${hang - 8} L ${r + 30} ${hang - 15} L ${r + 30} ${hang - 12} L ${r} ${hang - 3} Z" fill="${cloth2}" opacity="0.9"/>` });
  }
  if (has('banner')) {
    P.shape(rr(4, hang - 2, 30, 4, 2), { color: shaftC, shadow: 2 });
    const d = mixed([[r, hang - 2, true], [r + 16, hang - 2, true], [r + 20, hang - 22], [r + 24, hang - 46, true], [r + 14, hang - 36, true], [r + 5, hang - 46, true], [r + 2, hang - 24]]);
    P.shape(d, { color: cloth, shadow: 2, decor: `<circle cx="${r + 11}" cy="${hang - 18}" r="5" fill="${cloth2}" opacity="0.9"/>` });
  }
  if (has('ribbons')) for (const [s, c] of [[1, cloth], [-1, cloth2]]) P.shape(ribbon(qcurve([s * 2, hang], [s * 14, hang - 18], [s * 6, hang - 40], 10).map(([x, y], i) => [x + Math.sin(i * 1.2) * 2.2 * s, y]), () => 2.2), { color: c, shadow: 2 });
  if (has('feathers')) for (const s of [1, -1]) { const sp3 = qcurve([s * 3, hang + 2], [s * 16, hang - 10], [s * 18, hang - 30], 8); P.shape(ribbon(sp3, (t) => 4.6 * Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.1))), { color: s > 0 ? '#E8E2D4' : '#8C6A4A', shadow: 2, decor: line(sp3[0][0], sp3[0][1], sp3[7][0], sp3[7][1], '#5A4A3A', 0.9, 0.7) }); }
  if (has('charms')) {
    P.shape(ribbon(qcurve([-r, hang], [-10, hang - 10], [-8, hang - 22], 7), () => 0.9), { color: LEATHER, shadow: 1.5 });
    P.shape(circ(-7.6, hang - 24, 3.4), { color: '#C4473D', shadow: 1.5 }); P.shape(circ(-10, hang - 13, 2.6), { color: '#3FA7A0', shadow: 1.5 });
    P.shape(mixed([[-11, hang - 28], [-4, hang - 28], [-5.5, hang - 36, true], [-9.5, hang - 36, true]]), { color: '#E6DAC0', shadow: 1.5 });
  }
  if (has('bands')) P.shape([-0.3, -0.5, -0.7].map((k) => rr(0, -F.grip + (S - F.grip) * k, 2 * r + 2.6, 3.6, 1.8)).join(' '), { color: TRIMS[Math.max(3, g)], shadow: 1.5 });
  if (has('wrap')) P.shape(rr(0, -F.grip - 4, 2 * r + 2.4, 34, 2.5), { color: LEATHER, shadow: 1.5, decor: Array.from({ length: 8 }, (_, i) => line(-r - 2, -F.grip - 18 + i * 4.4, r + 2, -F.grip - 21 + i * 4.4, shade(LEATHER, 0.6), 1.1, 0.8)).join('') });
  // ---- the head (bent: turned about its base; snapped: its front cut away on a jagged line)
  const H = headKit(P, sp, ctx);
  const tag = (o.prefix || 'pw');
  if (cond === 'bent') P.out.push(`<g transform="${T} rotate(24 0 2) ${invert(T)}">`);
  let snapClip = null;
  if (cond === 'snapped') { snapClip = `${tag}snap`; P.out.push(`<g clip-path="url(#${snapClip})">`); }
  if (cond === 'chipped') P.out.push(`<g mask="url(#${tag}chip)">`);
  const n0 = P.shapes.length;
  const res = F.head(H);
  const headIds = P.shapes.slice(n0);
  if (cond === 'bent' || cond === 'snapped' || cond === 'chipped') P.out.push('</g>');
  const len = res.len;
  if (snapClip) { const y = Math.max(8, len * 0.45); P.defs.push(`<clipPath id="${snapClip}"><path transform="${T}" d="M -60 -300 L 60 -300 L 60 ${f(y + 3)} L 9 ${f(y)} L 4 ${f(y + 5)} L -1 ${f(y - 1)} L -6 ${f(y + 4)} L -60 ${f(y)} Z"/></clipPath>`); }
  if (cond === 'chipped') {
    const pts = res.edge.length ? res.edge : res.tips;
    const bites = pts.map(([x, y], i) => { const s = x >= 0 ? 1 : -1; return `<path d="M ${f(x + s * 5)} ${f(y - 6)} L ${f(x - s * 3.6)} ${f(y + (i % 2 ? 0.5 : -0.5))} L ${f(x + s * 5)} ${f(y + 5.5)} Z" fill="black"/>`; }).join('');
    const tipBite = res.tips.map(([x, y]) => `<path d="M ${f(x - 6)} ${f(y + 3)} L ${f(x + 1.2)} ${f(y - 5)} L ${f(x + 6)} ${f(y + 3)} Z" fill="black"/>`).slice(0, 1).join('');
    P.defs.push(`<mask id="${tag}chip" maskUnits="userSpaceOnUse" x="-400" y="-400" width="1000" height="1000"><rect x="-400" y="-400" width="1000" height="1000" fill="white"/><g transform="${T}">${bites}${tipBite}</g></mask>`);
  }
  if (has('tassel')) { // horse hair hanging from the socket, a knot of it round the shaft
    const hairs = Array.from({ length: 7 }, (_, i) => { const a = -60 + i * 20; const rad = (a - 90) * Math.PI / 180; return prong([[0, -10], [Math.cos(rad) * 7 + (i - 3) * 1.5, -10 + Math.sin(rad) * 12], [Math.cos(rad) * 12 + (i - 3) * 2.4, -12 + Math.sin(rad) * 22]], 2.4, 0.8); }).join(' ');
    P.shape(hairs, { color: cloth, shadow: 2 }); P.shape(rr(0, -10, 2 * r + 5, 5, 2.5), { color: TRIMS[Math.max(2, g)], shadow: 1.5 });
  }
  if (has('engraved')) { // etched curls on the head (a close-up thing; the pierced holes are the one that reads small)
    // gold let into etched scrolls inside each cutting edge, and a line down the middle
    const curl = ([x, y]) => { const cx = x * 0.55, s = x >= 0 ? 1 : -1; return `<path d="M ${f(cx)} ${f(y - 5)} c ${f(s * 4)} 1 ${f(s * 4)} 6 0 6 c ${f(-s * 3)} 0 ${f(-s * 3)} -4 0 -3.5 M ${f(cx)} ${f(y + 1)} c ${f(-s * 2)} 2 ${f(-s * 1)} 5 ${f(s * 1.5)} 6"/>`; };
    P.defs.push(`<clipPath id="${tag}eng">${headIds.map((id) => `<use href="#${id}" transform="${T || 'translate(0 0)'}"/>`).join('')}</clipPath>`);
    P.out.push(`<g clip-path="url(#${tag}eng)">`);
    P.raw(`<g fill="none" stroke="#E9B442" stroke-width="1.3" stroke-linecap="round" opacity="0.95">${(res.edge.length ? res.edge : res.tips.map(([x, y]) => [x, y - 10])).map(curl).join('')}<path d="M 0 ${f(Math.max(4, len * 0.12))} L 0 ${f(len * 0.55)}"/></g>`);
    P.out.push('</g>');
  }
  // ---- the school's touch: effects on the head, never a recolour
  if (sp.school) P.raw(touch(sp.school, res, len, r, tag, F));
  // ---- the fist round the grip (the Bulwark's: knuckles on the outer side), sized to the figure's own fist
  if (o.fist) P.shape(fistPath(o.fist.w / 24, o.fist.h / 21, -F.grip), { fill: o.fist.paint || 'url(#gHand)', shadow: 3, side: false });
  return { defs: P.defs.join('\n'), svg: P.out.join('\n'), len, S, grip: F.grip, spec: sp };
}
// the Bulwark's fist wrapped round a shaft; k, kh its size against the base fist; dy how far along the shaft
function fistPath(k, kh, dy) {
  const X = (v) => f(v * k), Y = (v) => f(v * kh + dy);
  return `M ${X(-4.5)} ${Y(-13.5)} L ${X(5.3)} ${Y(-13.5)} Q ${X(7.9)} ${Y(-13.5)} ${X(7.9)} ${Y(-10.5)} A 3.5 3.5 0 0 1 ${X(7.9)} ${Y(-5.25)} A 3.5 3.5 0 0 1 ${X(7.9)} ${Y(0)} A 3.5 3.5 0 0 1 ${X(7.9)} ${Y(5.25)} A 3.5 3.5 0 0 1 ${X(7.9)} ${Y(10.5)} Q ${X(7.9)} ${Y(13.5)} ${X(5.3)} ${Y(13.5)} L ${X(-4.5)} ${Y(13.5)} Q ${X(-10.5)} ${Y(13.5)} ${X(-10.5)} ${Y(7.5)} L ${X(-10.5)} ${Y(-7.5)} Q ${X(-10.5)} ${Y(-13.5)} ${X(-4.5)} ${Y(-13.5)} Z`;
}
// the inverse of a frame made of translate / rotate / scale steps (for turning the bent head about its own base)
function invert(T) {
  const ops = [...String(T || '').matchAll(/(translate|rotate|scale)\(([^)]*)\)/g)].map((m) => [m[1], m[2].trim().split(/[ ,]+/).map(Number)]);
  return ops.reverse().map(([op, v]) => (op === 'translate' ? `translate(${-v[0]} ${-(v[1] || 0)})` : op === 'rotate' ? `rotate(${-v[0]})` : `scale(${1 / v[0]})`)).join(' ');
}

// ---------------------------------------------------------------- school touches: shapes on and round the head
function touch(school, res, len, r, tag, F) {
  const tips = res.tips.length ? res.tips : [[0, len]];
  const edge = res.edge.length ? res.edge : tips;
  const drop = (x, y, s = 1, c = '#5FB6E8', hi = '#E8F8FF', a = 0) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${s})"><path d="M 0 -5 C 2.6 -1.4 3.6 1.2 3.6 2.6 C 3.6 4.8 2 6.2 0 6.2 C -2 6.2 -3.6 4.8 -3.6 2.6 C -3.6 1.2 -2.6 -1.4 0 -5 Z" fill="${c}"/><ellipse cx="-1.2" cy="2.2" rx="0.9" ry="1.4" fill="${hi}" opacity="0.9"/></g>`;
  const flame = (x, y, s = 1, a = 180) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${s})"><path d="M 0 -12 C 3 -6 7 -2 6 3 C 5.4 6.6 2.8 8 0 8 C -2.8 8 -5.4 6.6 -6 3 C -6.6 -0.6 -3 -3 -2 -6 C -1 -3 0 -2 1 -2 C 1.6 -5 0.6 -8 0 -12 Z" fill="#FF8A2A"/><path d="M 0 -4 C 2 -0.6 3.4 1.6 3 3.6 C 2.6 5.4 1.4 6 0 6 C -1.4 6 -2.6 5.4 -3 3.6 C -3.2 1.8 -1.4 0 0 -4 Z" fill="#FFD45A"/></g>`;
  const star = (x, y, s = 1, c = '#FFF2B0') => `<path transform="translate(${f(x)} ${f(y)}) scale(${s})" d="M 0 -6 Q 1 -1 6 0 Q 1 1 0 6 Q -1 1 -6 0 Q -1 -1 0 -6 Z" fill="${c}"/>`;
  const shard = (x, y, a, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${s})"><path d="M 0 0 L 2.6 -3 L 1.6 -10 L 0 -13 L -1.6 -10 L -2.6 -3 Z" fill="#C9ECFF"/><path d="M 0 0 L 0 -13 L -1.6 -10 L -2.6 -3 Z" fill="#FFFFFF" opacity="0.75"/></g>`;
  const bolt = (x1, y1, x2, y2, w = 2.2) => { const n = 5, pts = []; for (let i = 0; i <= n; i++) { const t = i / n, jx = (i % 2 ? 1 : -1) * (i > 0 && i < n ? 4 : 0); pts.push([x1 + (x2 - x1) * t + jx * (y2 - y1) / Math.hypot(x2 - x1, y2 - y1 || 1), y1 + (y2 - y1) * t - jx * (x2 - x1) / Math.hypot(x2 - x1 || 1, y2 - y1)]); } const L = pts.map(([x, y]) => [x - w / 2, y]), R = pts.map(([x, y]) => [x + w / 2, y + 0.6]).reverse(); return `<path d="M ${L.concat(R).map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ')} Z" fill="#FFE45C"/>`; };
  const wisp = (x, y, a, s = 1, c = '#4A3560') => `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${s})" d="M 0 0 C 4 -4 10 -4 12 -10 C 13 -14 10 -17 7 -16 C 10 -13 8 -9 4 -8 C -1 -7 -3 -3 0 0 Z" fill="${c}" opacity="0.92"/>`;
  let s = '';
  if (school === 'water') { // drops falling from the points and the edges, a little run of water down the shaft
    tips.forEach(([x, y], i) => { s += drop(x + 1, y - 10 - i % 2 * 3, 0.9); s += drop(x - 4, y - 22, 0.65); });
    edge.slice(0, 3).forEach(([x, y]) => { s += drop(x + (x >= 0 ? 5 : -5), y - 4, 0.75); });
    s += `<path d="M ${f(-r - 1)} -8 C ${f(-r - 3)} -20 ${f(-r + 1)} -28 ${f(-r - 2)} -40 L ${f(-r)} -40 C ${f(-r + 3)} -28 ${f(-r - 1)} -20 ${f(-r + 1)} -8 Z" fill="#5FB6E8" opacity="0.9"/>`;
    s += drop(-r - 1.5, -44, 0.7);
  } else if (school === 'fire') { // flames off the head, licking back the way it moves, and embers
    tips.slice(0, 3).forEach(([x, y]) => { s += flame(x + 2, y - 8, 0.95); });
    edge.slice(0, 3).forEach(([x, y]) => { s += flame(x + (x >= 0 ? 6 : -6), y - 4, 0.75, x >= 0 ? 160 : 200); });
    [[6, -6], [-7, -14], [9, -22]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="1.8" fill="#FFB347"/>`; });
  } else if (school === 'frost') { // ice crystals grown on the edges and points, a few flakes
    tips.slice(0, 3).forEach(([x, y]) => { s += shard(x - 3, y - 6, -30, 0.8) + shard(x + 3, y - 8, 35, 0.7); });
    edge.slice(0, 3).forEach(([x, y]) => { s += shard(x, y, x >= 0 ? 70 : -70, 0.9); });
    s += star(12, len * 0.5, 0.6, '#E6F7FF') + star(-13, len * 0.2, 0.5, '#E6F7FF');
  } else if (school === 'storm') { // sparks jumping between the points and along the head
    if (tips.length >= 2) for (let i = 0; i + 1 < tips.length; i++) s += bolt(tips[i][0], tips[i][1] - 4, tips[i + 1][0], tips[i + 1][1] - 4, 2);
    s += bolt(-10, len * 0.15, 10, len * 0.6, 2.2) + bolt(tips[0][0] + 3, tips[0][1] + 2, tips[0][0] - 8, tips[0][1] + 10, 1.8);
    s += `<circle cx="${f(tips[0][0] + 6)}" cy="${f(tips[0][1] - 4)}" r="2" fill="#FFF7C2"/><circle cx="-12" cy="${f(len * 0.3)}" r="1.6" fill="#FFF7C2"/>`;
  } else if (school === 'holy') { // a ring of light round the socket, sparkles round the point
    s += `<path d="${ell(0, -6, 15, 5.5)} ${ell(0, -6, 12, 3.6).replace(/0 1 1/g, '0 1 0')}" fill="#FFE07A"/>`;
    tips.slice(0, 3).forEach(([x, y]) => { s += star(x + 6, y - 3, 0.9) + star(x - 6, y - 12, 0.6); });
    s += star(10, len * 0.35, 0.55) + star(-11, len * 0.55, 0.5);
  } else if (school === 'shadow') { // dark wisps curling off the head, motes
    edge.concat(tips).slice(0, 4).forEach(([x, y], i) => { s += wisp(x + (x >= 0 ? 2 : -2), y - 2, x >= 0 ? 200 : 160, 0.85 - i * 0.08); });
    [[7, -6], [-6, -16]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="2" fill="#6C4F86"/>`; });
  } else if (school === 'poison') { // green drips from the points, bubbles on the blade
    tips.forEach(([x, y]) => { s += drop(x, y - 9, 1, '#8BD14A', '#E8FFD0') + drop(x - 1, y - 20, 0.6, '#8BD14A', '#E8FFD0'); });
    edge.slice(0, 2).forEach(([x, y]) => { s += `<circle cx="${f(x * 0.6)}" cy="${f(y)}" r="2.6" fill="#A6E05C"/><circle cx="${f(x * 0.6 + 3)}" cy="${f(y + 4)}" r="1.6" fill="#A6E05C"/>`; });
  } else if (school === 'nature') { // a vine wound up the shaft to the head, leaves on it
    const vy0 = -F.grip - 34, vy1 = 4;
    const sp = Array.from({ length: 14 }, (_, i) => { const t = i / 13; return [Math.sin(t * Math.PI * 3) * (r + 1.6), vy0 + (vy1 - vy0) * t]; });
    s += `<path d="${ribbon(sp, () => 1.1)}" fill="#4E7F34"/>`;
    const leaf = (x, y, a, k = 1) => `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${k})" d="M 0 0 C 3 -2 8 -2 11 0 C 8 2 3 2 0 0 Z" fill="#7DB24A"/>`;
    [1, 3, 5, 7, 9, 11].forEach((i, j) => { const [x, y] = sp[i]; s += leaf(x, y, j % 2 ? 200 : -20); });
    s += `<circle cx="${f(sp[13][0] + 4)}" cy="${f(sp[13][1])}" r="3" fill="#F2D86A"/>`;
    tips.slice(0, 2).forEach(([x, y]) => { s += leaf(x, y - 8, -60, 0.8); });
  }
  return s;
}

// ---------------------------------------------------------------- the weapon alone (a 220 box, laid corner to corner)
export function polearmSvg(specIn) {
  const sp = normalSpec(specIn), F = FAMILIES[sp.family];
  const S = sp.condition === 'broken' ? F.grip + 18 : F.S;
  const probe = polearmParts(sp, 'translate(0 0)');
  const L = S + probe.len + 12, mid = (probe.len - S) / 2;
  const k = Math.min(1.25, 268 / L);
  // the middle of the weapon on the box's centre, tip toward the lower left (the light still from the top left)
  const T = `translate(100 100) rotate(45) scale(${f(k)}) translate(0 ${f(-mid)})`;
  const w = polearmParts(sp, T, { prefix: 'pa' });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- POLEARM (round 24, lane a24-polearms; made by js/gear-polearms.js, do not edit by hand): ${describe(sp)}. Laid corner to corner, tip to the lower left; no outline in the file. -->\n<defs>\n${w.defs}\n</defs>\n<g id="sprite">\n${w.svg}\n</g>\n</svg>\n`;
}

// ---------------------------------------------------------------- a plain person holding it
// The folk's right fist is lifted out and drawn round the grip; #arm-r (weapon and fist) goes before #body, as the
// heroes do it (the shaft behind the shoulder, the head out front past the fist).
export function heldSvg(folkSvgText, specIn, o = {}) {
  const sp = normalSpec(specIn), F = FAMILIES[sp.family];
  const src = folkSvgText;
  const a0 = src.indexOf('<g id="arm-r"'), end = src.lastIndexOf('</g>\n</g>\n</svg>');
  if (a0 < 0 || end < 0) throw new Error('heldSvg: no #arm-r in the figure');
  const armR = src.slice(a0, end + 4);
  const piv = /data-pivot="([^"]+)"/.exec(armR)[1], gT = /<g id="arm-r"[^>]*?transform="([^"]+)"/.exec(armR);
  const fm = /<use href="#(s\d+)" transform="translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)" fill="url\(#gHand\)"/.exec(armR);
  const hx = +fm[2], hy = +fm[3];
  const fp = new RegExp(`<path id="${fm[1]}" d="M ([-\\d.]+) ([-\\d.]+) `).exec(src); // the folk fist is rr(0, 0, w, h, 8)
  const w = fp ? 2 * (8 - +fp[1]) : 24, h = fp ? -2 * +fp[2] : 21;
  // the weapon's angle: a little in toward the middle (the round 19 note on the fork: "aimed more forwards and centred")
  const ang = o.angle ?? (F.nibs ? 14 : 9);
  const T = `translate(${f(hx + 12)} ${f(hy - 2)}) rotate(${ang}) translate(0 ${F.grip})`;
  const wp = polearmParts(sp, T, { prefix: 'pw', fist: { w, h } });
  let out = src.slice(0, a0) + src.slice(end + 4);
  out = out.replace('</defs>', wp.defs + '\n</defs>');
  const group = `<g id="arm-r" data-pivot="${piv}"${gT ? ` transform="${gT[1]}"` : ''}><!-- ${describe(sp)}, in the right fist (round 24, lane a24-polearms) -->\n${wp.svg}\n</g>`;
  // before #body (after a #back tail of hair, if there is one)
  out = out.replace('<g id="body"', group + '\n<g id="body"');
  return out.replace(/<!-- FOLK/, `<!-- HELD POLEARM (${describe(sp)}) + FOLK`);
}
