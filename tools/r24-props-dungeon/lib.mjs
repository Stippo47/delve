// Round 24, lane r24-props-dungeon: the drawing kit for the built dungeon props. Art only.
// Everything is drawn the way today's kept props are (art/props/crate.svg, barrel.svg, brazier.svg, fountain.svg):
// seen from straight above in a 220 box (viewBox -10 -10 220 220, centre 100,100), no outline in the file (the game
// grows the ink round #sprite), fills lit from the top left (gradient 0,0 -> 0.8,1), a darker right/bottom side, sides
// that slope out from the top face, one part's soft shadow on the part under it (#2B2230, down-right), a white sheen
// stroke on the lit edge. No floor shadow in the file: the game lays its own round one (the one shadow rule).
export const INK = '#2B2230';
const f = (n) => (Math.round(n * 10) / 10).toString();

export class Art {
  constructor() { this.defs = []; this.n = 0; this.memo = new Map(); this.out = []; this.light = []; }
  id(p = 'i') { return p + (++this.n); }
  def(key, make) { if (this.memo.has(key)) return this.memo.get(key); const id = this.id('g'); this.defs.push(make(id)); this.memo.set(key, id); return id; }
  // top-left-lit fill
  lin(c0, c1, x1 = 0, y1 = 0, x2 = 0.8, y2 = 1) {
    return `url(#${this.def(`l${c0}${c1}${x1}${y1}${x2}${y2}`, (id) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient>`)})`;
  }
  lin3(c0, c1, c2, mid = 0.5, x1 = 0, y1 = 0, x2 = 0, y2 = 1) {
    return `url(#${this.def(`t${c0}${c1}${c2}${mid}${x1}${y1}${x2}${y2}`, (id) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${c0}"/><stop offset="${mid}" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`)})`;
  }
  rad(c0, c1, cx = 0.38, cy = 0.36, r = 0.75) {
    return `url(#${this.def(`r${c0}${c1}${cx}${cy}${r}`, (id) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></radialGradient>`)})`;
  }
  // a colour fading in to the right (the darker right side the heroes carry)
  side(c, op = 0.4, from = 0.45) {
    return `url(#${this.def(`s${c}${op}${from}`, (id) => `<linearGradient id="${id}" x1="${from}" y1="0" x2="1" y2="0.25"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}" stop-opacity="${op}"/></linearGradient>`)})`;
  }
  glow(c, op = 0.4) {
    return `url(#${this.def(`w${c}${op}`, (id) => `<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`)})`;
  }
  clip(markup) { const id = this.id('c'); this.defs.push(`<clipPath id="${id}">${markup}</clipPath>`); return id; }
  add(...m) { this.out.push(...m.flat(9).filter(Boolean)); return this; }
  // clipped group
  in(shape, ...m) { const id = this.clip(shape); return `<g clip-path="url(#${id})">${m.flat(9).filter(Boolean).join('')}</g>`; }
  svg(comment) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n  <!-- ${comment} -->\n  <defs>\n    ${this.defs.join('\n    ')}\n  </defs>\n` +
      (this.light.length ? `  <g id="light">\n    ${this.light.join('\n    ')}\n  </g>\n` : '') +
      `  <g id="sprite" stroke-linejoin="round">\n    ${this.out.join('\n    ')}\n  </g>\n</svg>\n`;
  }
}

// ---- shapes: each returns a function (attrs) -> markup, so one shape can be filled, shaded, shadowed and clipped
export const attrs = (a) => (typeof a === 'string' ? ` fill="${a}"` : Object.entries(a || {}).map(([k, v]) => (v == null ? '' : ` ${k}="${v}"`)).join(''));
export const path = (d) => (a) => `<path d="${d}"${attrs(a)}/>`;
export const circle = (cx, cy, r) => (a) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}"${attrs(a)}/>`;
export const ellipse = (cx, cy, rx, ry, rot = 0) => (a) => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}"${rot ? ` transform="rotate(${f(rot)} ${f(cx)} ${f(cy)})"` : ''}${attrs(a)}/>`;
export const rect = (x, y, w, h, rx = 0) => (a) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${rx ? ` rx="${f(rx)}"` : ''}${attrs(a)}/>`;
export const poly = (pts) => (a) => `<polygon points="${pts.map((p) => f(p[0]) + ',' + f(p[1])).join(' ')}"${attrs(a)}/>`;
export const g = (a, ...m) => `<g${attrs(a)}>${m.flat(9).filter(Boolean).join('')}</g>`;
export const at = (x, y, rot, ...m) => `<g transform="translate(${f(x)} ${f(y)})${rot ? ` rotate(${f(rot)})` : ''}">${m.flat(9).filter(Boolean).join('')}</g>`;
export const scaleAt = (x, y, s, ...m) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${m.flat(9).filter(Boolean).join('')}</g>`;

// the soft shadow a part throws on what lies under it (clip it to the under part where it must not reach the floor)
export const drop = (shape, dx = 4, dy = 6, op = 0.28) => `<g transform="translate(${f(dx)} ${f(dy)})">${shape({ fill: INK, opacity: op })}</g>`;
// white sheen stroke
export const sheen = (d, w = 4, op = 0.35) => `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
export const line = (d, c, w = 3, op = 0.5, cap = 'round') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${cap}" opacity="${op}"/>`;

// ---- seeded numbers
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

// ---- path builders
// a closed smooth blob through points (quadratics through the mid-points): moulded, no corners
export function smooth(pts) {
  const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let s = m(pts[n - 1], pts[0]), d = `M${f(s[0])} ${f(s[1])}`;
  for (let i = 0; i < n; i++) { const e = m(pts[i], pts[(i + 1) % n]); d += ` Q${f(pts[i][0])} ${f(pts[i][1])} ${f(e[0])} ${f(e[1])}`; }
  return d + ' Z';
}
// a straight-edged closed shape with every corner rounded by r
export function rounded(pts, r = 4) {
  const n = pts.length; let d = '';
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i + n - 1) % n], p = pts[i], p1 = pts[(i + 1) % n];
    const a = Math.hypot(p[0] - p0[0], p[1] - p0[1]), b = Math.hypot(p1[0] - p[0], p1[1] - p[1]), k = Math.min(r, a / 2, b / 2);
    const s = [p[0] + (p0[0] - p[0]) / a * k, p[1] + (p0[1] - p[1]) / a * k], e = [p[0] + (p1[0] - p[0]) / b * k, p[1] + (p1[1] - p[1]) / b * k];
    d += `${i ? ' L' : 'M'}${f(s[0])} ${f(s[1])} Q${f(p[0])} ${f(p[1])} ${f(e[0])} ${f(e[1])}`;
  }
  return d + ' Z';
}
// a rough stone chunk: a jittered ring of n points, corners rounded
export function chunkPts(cx, cy, rx, ry, n, seed, jit = 0.22, rot = 0) {
  const R = rng(seed), pts = [];
  for (let i = 0; i < n; i++) { const a = rot + (i + (R() - 0.5) * 0.5) / n * Math.PI * 2, k = 1 - jit / 2 + R() * jit; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  return pts;
}
export const scalePts = (pts, cx, cy, k, dx = 0, dy = 0) => pts.map((p) => [cx + (p[0] - cx) * k + dx, cy + (p[1] - cy) * k + dy]);
// a scalloped ring (a fluted shaft seen from above): n lobes
export function scallop(cx, cy, r, n, depth = 0.08, rot = 0) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = rot + i / n * Math.PI * 2, a1 = rot + (i + 1) / n * Math.PI * 2, am = (a0 + a1) / 2;
    const p0 = [cx + Math.cos(a0) * r * (1 - depth), cy + Math.sin(a0) * r * (1 - depth)], p1 = [cx + Math.cos(a1) * r * (1 - depth), cy + Math.sin(a1) * r * (1 - depth)];
    const c = [cx + Math.cos(am) * r * (1 + depth * 1.2), cy + Math.sin(am) * r * (1 + depth * 1.2)];
    d += `${i ? '' : `M${f(p0[0])} ${f(p0[1])}`} Q${f(c[0])} ${f(c[1])} ${f(p1[0])} ${f(p1[1])}`;
  }
  return d + ' Z';
}
export const ngon = (cx, cy, r, n, rot = 0) => Array.from({ length: n }, (_, i) => { const a = rot + i / n * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
// a rectangle with its corners cut (the brazier's plinth)
export const chamfer = (x, y, w, h, c) => [[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]];
export const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const inset = (pts, cx, cy, k) => scalePts(pts, cx, cy, k);
export const move = (pts, dx, dy) => pts.map((p) => [p[0] + dx, p[1] + dy]);
export const turn = (pts, cx, cy, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return pts.map((p) => [cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c]); };

// ---- palettes (lifted from the kept props)
export const STONE = { top: ['#DCD3C4', '#A99E90'], side: ['#C2B8A8', '#857A6C'], lo: ['#A69B8C', '#70665A'], dark: '#5E5548', line: '#8C8174', lite: '#EEE7DA', pale: ['#EEE6D7', '#B9AC97'] };
export const WOOD = { top: ['#E2AA6C', '#A86E3C'], mid: ['#C98A50', '#9A6234'], faces: ['#D29A5E', '#B98049', '#7E4F2B', '#6A4122'], dark: '#6E4424', line: '#8E5A30', deep: '#4A2E1A' };
export const DARKWOOD = { top: ['#9A6A44', '#6A4226'], mid: ['#85583A', '#5C3A22'], faces: ['#8E6040', '#7A5034', '#4E3020', '#40261A'], dark: '#40261A', line: '#52321E', deep: '#2E1A10' };
export const IRON = { top: ['#8C8790', '#4A454E'], lo: ['#7A7480', '#3E3944'], dark: '#3A353E', fit: '#5A5458', rivet: '#B8B2B8', lite: '#A9A4AE' };
export const GOLD = { top: ['#FFE38A', '#E0A82A'], band: ['#FAD06A', '#D9952A'], dark: '#A86A16', lite: '#FFF3C4', flat: '#F2C14E' };
export const FIRE = { out: '#FF8A3D', mid: '#FFB347', in: '#FFE08A', coal: ['#5A2A1E', '#6A2E1E', '#4E241A'] };
export const BONE = { top: ['#F2EBDA', '#CFC4AC'], dark: '#9C8F78', line: '#B5A98F' };
export const CLOTH = { red: ['#C8483E', '#8E2A2C'], redDk: '#6E1E22', blue: ['#5B8CDB', '#2E5AA8'], blueDk: '#1F3F7A', violet: ['#B693E8', '#7448A8'], violetDk: '#5E3A86' };

// ---- bigger pieces of the kit
// a slab seen from above whose sides slope out from its top face (the crate's rule): base outline pts, top = the same
// shape shrunk by k and lifted (dx,dy) toward the top left a touch. Faces are shaded by which way they look.
export function slab(A, pts, { k = 0.86, cx = 100, cy = 100, lift = [0, 0], top, faces, rx = 0, topShape = null } = {}) {
  const tp = topShape || move(inset(pts, cx, cy, k), lift[0], lift[1]), n = pts.length, out = [];
  out.push(path(rounded(pts, rx))({ fill: faces[2] }));
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n], ta = tp[i], tb = tp[(i + 1) % n];
    const nx = (b[1] - a[1]), ny = -(b[0] - a[0]), l = Math.hypot(nx, ny) || 1; // outward normal (pts clockwise on screen)
    const lit = (-nx / l) * 0.6 + (-ny / l) * 0.8; // +1 = faces up-left (lit), -1 = faces down-right
    const col = lit > 0.55 ? faces[0] : lit > 0 ? faces[1] : lit > -0.55 ? faces[2] : faces[3];
    out.push(poly([a, b, tb, ta])({ fill: col }));
  }
  const body = A.in(path(rounded(pts, rx))({}), out.slice(1));
  return [out[0], body, path(rounded(tp, Math.max(0, rx * k)))({ fill: A.lin(top[0], top[1]) })];
}
// a round tier: a wider darker ring (the sloping side) under a lighter flat top
export function tier(A, cx, cy, rOut, rTop, { side, top, shade = INK } = {}) {
  return [circle(cx, cy, rOut)({ fill: A.rad(side[0], side[1], 0.34, 0.32, 0.8) }),
    A.in(circle(cx, cy, rOut)({}), circle(cx + rOut * 0.16, cy + rOut * 0.2, rOut)({ fill: 'none', stroke: shade, 'stroke-width': f(rOut * 0.3), opacity: 0.16 })),
    circle(cx, cy, rTop)({ fill: A.lin(top[0], top[1]) })];
}
// a dark hollow with the rim's shadow falling into it from the top left
export function hollow(A, shape, fill, shadowShape, op = 0.35) {
  return [shape({ fill }), A.in(shape({}), shadowShape({ fill: 'none', stroke: INK, 'stroke-width': 14, opacity: op }))];
}
// a flame, base at (x,y), r wide (the kept brazier's)
export const flame = (x, y, r, c) => `<path d="M${f(x)} ${f(y)} m${f(-r)} 0 c0 ${f(-r * 1.4)} ${f(r)} ${f(-r * 2.2)} ${f(r)} ${f(-r * 2.8)} c0 ${f(r * 0.6)} ${f(r)} ${f(r * 1.4)} ${f(r)} ${f(r * 2.8)} a${f(r)} ${f(r)} 0 0 1 ${f(-2 * r)} 0 Z" fill="${c}"/>`;
// a crack: a jagged dark line with a lit lip
export function crack(pts, w = 2.6, op = 0.55, c = '#4E463C') {
  const d = 'M' + pts.map((p) => f(p[0]) + ' ' + f(p[1])).join(' L');
  return `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${w * 0.7}" stroke-linecap="round" opacity="0.25" transform="translate(1.2 1.4)"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
}
export { f };
