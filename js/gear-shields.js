// Shields and off-hand guards (round 24, lane a24-shields). The designer: "Get agents to make BUNCH OF ASSETS. Trying
// as hard to stay with the stuff we have now." This lane's pool: shields and off-hand guards, for the unit creator
// (docs/creator22.md, docs/creator22b.md: the off hand slot; "a grade step changes a shape seen from above; colour never
// counts"; a school touch is an effect on the piece, never a recolour).
//
// Built in code from a spec, so any mix works:
//   { family, grade, material, trim, paint, paint2, emblem, decor: [...], condition, school, seed }
// shieldParts(spec, prefix) -> { defs, body, sil } SVG text for a shield in its own frame (centre 0,0, front = +y,
//   sizes in figure units: a heater is about as big as the Paladin's); drop it into a figure inside a transform.
// shieldSvg(spec) -> a whole 220-box SVG with the shield alone in #sprite (for boards and icons).
// holdShield(figureSvg, spec, body) -> the figure SVG (js/folk.js layout) with the shield on its left forearm, the
//   hand hidden behind it like the Paladin's, Bulwark's and Gladiator's (a guard goes on the hand instead).
//
// The look is lifted from today's shield bearers (art/heroes paladin, dame, bulwark, gladiator, tower, griffon): the
// face of the shield seen flat from above, point forward, on the left arm in front of the body; a metal rim round a
// painted field; the field's right half a hard step darker (the light from the top left catches the left half); a
// soft fill and a darker right side on every shape; a contact shadow cast onto the body; no outline in the file
// (js/parts.js adds it in game). Colours: `paint` and `paint2` are the player's two colours (the field and the
// emblem); material and trim are what the shield is made of.

// ---------------------------------------------------------------- colour (as js/folk.js)
const hx = (c) => { c = c.replace('#', ''); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255); };
const to = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0')).join('').toUpperCase();
function rgb2hls(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, l, 0];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, l, s];
}
function hls2rgb(h, l, s) {
  if (s <= 0) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { t = ((t % 1) + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
}
export const shade = (c, k = 0.8, sat = 1.05) => { const [h, l, s] = rgb2hls(...hx(c)); return to(...hls2rgb(h, l * k, Math.min(1, s * sat))); };
export const light = (c, k = 1.12) => { const [h, l, s] = rgb2hls(...hx(c)); return to(...hls2rgb(h, Math.min(0.97, l * k), s)); };
const mixc = (a, b, t) => { const p = hx(a), q = hx(b); return to(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
const INK = '#2B2230';

// ---------------------------------------------------------------- geometry: shapes as point lists (centre 0,0)
const f = (v) => String(Math.round(v * 10) / 10);
const pathOf = (pts) => 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
const openPath = (pts) => 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ');
const circ = (cx, cy, r) => `M ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)} Z`;
const ell = (cx, cy, rx, ry) => `M ${f(cx - rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)} Z`;
function rr(cx, cy, w, h, r) {
  const x = cx - w / 2, y = cy - h / 2; r = Math.min(r, w / 2, h / 2);
  return `M ${f(x + r)} ${f(y)} H ${f(x + w - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)} V ${f(y + h - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)} H ${f(x + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)} V ${f(y + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)} Z`;
}
const lerp = (a, b, t) => a + (b - a) * t;
const cubic = (p0, p1, p2, p3, n = 16) => Array.from({ length: n }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; });
const line = (a, b, n = 8) => Array.from({ length: n }, (_, i) => [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]);
const arc = (cx, cy, rx, ry, a0, a1, n = 24) => Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const ellPts = (rx, ry, n = 96, cx = 0, cy = 0) => arc(cx, cy, rx, ry, 0, 360, n);
// a closed smooth curve through the points (Catmull-Rom), as js/folk.js
function blob(pts, t = 1) {
  const n = pts.length; let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
function ribbon(spine, wAt) { // a strip along a spine, half-width wAt(t)
  const n = spine.length, L = [], R = [];
  spine.forEach(([x, y], i) => {
    const a = spine[Math.max(i - 1, 0)], b = spine[Math.min(i + 1, n - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = wAt(i / (n - 1)); L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]);
  });
  return blob(L.concat(R.reverse()), 0.85);
}
const area = (pts) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a / 2; };
const cw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts); // clockwise on screen (y down)
// points spaced evenly along a closed outline
function resample(pts, n) {
  const segs = pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
  const L = segs.reduce((a, b) => a + b, 0), out = [];
  let i = 0, acc = 0;
  for (let k = 0; k < n; k++) {
    const d = L * k / n;
    while (acc + segs[i] < d && i < segs.length - 1) { acc += segs[i]; i++; }
    const t = segs[i] ? (d - acc) / segs[i] : 0, p = pts[i], q = pts[(i + 1) % pts.length];
    out.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]);
  }
  return out;
}
// the outward normal at each point of a clockwise outline
const normals = (pts) => pts.map((p, i) => { const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [dy / d, -dx / d]; });
function rng(seed) { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// a rough, hand-cut edge: each point pushed in or out along its normal by a smooth wobble
function wobble(pts, amp, seed) {
  const r = rng(seed), ph = [r() * 6.28, r() * 6.28, r() * 6.28], n = pts.length, nm = normals(pts);
  return pts.map((p, i) => { const t = i / n * Math.PI * 2, k = amp * (0.55 * Math.sin(3 * t + ph[0]) + 0.3 * Math.sin(7 * t + ph[1]) + 0.25 * Math.sin(13 * t + ph[2])); return [p[0] + nm[i][0] * k, p[1] + nm[i][1] * k]; });
}
// a point on the outline at angle a (degrees, 0 = +x, 90 = +y front): the farthest crossing along that ray from the centre
function rim(pts, a, c = [0, 0]) {
  const r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r);
  let best = null, bt = -1;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) return;
    const t = ((p[0] - c[0]) * ey - (p[1] - c[1]) * ex) / den, u = ((p[0] - c[0]) * dy - (p[1] - c[1]) * dx) / den;
    if (t > 0 && u >= 0 && u <= 1 && t > bt) { bt = t; best = [c[0] + dx * t, c[1] + dy * t]; }
  });
  return best || c;
}
const bbox = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const star = (cx, cy, ro, ri, n, a0 = -90) => Array.from({ length: n * 2 }, (_, i) => { const a = (a0 + i * 180 / n) * Math.PI / 180, r = i % 2 ? ri : ro; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const rot = (pts, a, c = [0, 0]) => { const r = a * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r); return pts.map(([x, y]) => [c[0] + (x - c[0]) * cs - (y - c[1]) * sn, c[1] + (x - c[0]) * sn + (y - c[1]) * cs]); };
const mv = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);

// ---------------------------------------------------------------- outlines of the shield families
// Each takes the size (w, h) and the grade, and returns a clockwise point list. The field is the same outline built
// smaller (w - 2k, h - 2k), so a rim is the ring between them.
function heaterPts(w, h, g) {
  const L = [-w / 2, -0.42 * h], R = [w / 2, -0.42 * h], T = [0, 0.5 * h];
  // grand: a cusped top, two shallow scoops meeting in a raised middle point, the corners lifted into points
  const cL = g >= 3 ? [-0.54 * w, -0.52 * h] : L, cR = g >= 3 ? [0.54 * w, -0.52 * h] : R;
  const top = g >= 3 ? [...cubic(cL, [-0.36 * w, -0.38 * h], [-0.12 * w, -0.42 * h], [0, -0.56 * h], 12), ...cubic([0, -0.56 * h], [0.12 * w, -0.42 * h], [0.36 * w, -0.38 * h], cR, 12)]
    : cubic(L, [-0.18 * w, -0.53 * h], [0.18 * w, -0.53 * h], R, 18);
  return cw([...top, ...cubic(cR, [0.526 * w, -0.015 * h], [0.355 * w, 0.294 * h], T, 22), ...cubic(T, [-0.355 * w, 0.294 * h], [-0.526 * w, -0.015 * h], cL, 22)]);
}
function kitePts(w, h, g) { // a round top and a long point
  const yc = -0.5 * h + w / 2, pts = [...arc(0, yc, w / 2, w / 2, 180, 360, 28)];
  pts.push(...cubic([w / 2, yc], [w / 2, yc + 0.22 * h], [0.2 * w, 0.32 * h], [0, 0.5 * h], 22));
  pts.push(...cubic([0, 0.5 * h], [-0.2 * w, 0.32 * h], [-w / 2, yc + 0.22 * h], [-w / 2, yc], 22));
  if (g >= 3) { // grand: the top flattened into a straight brow with two lifted corners
    const top = -0.5 * h + w * 0.16;
    return cw(pts.map(([x, y]) => (y < top ? [x, Math.max(y, top - 0.06 * h * Math.pow(Math.abs(x) / (w / 2), 6) * 1.6)] : [x, y])));
  }
  return cw(pts);
}
function rectPts(w, h, r, g, kind) {
  const x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2;
  let top;
  if (kind === 'tower' && g >= 3) { // grand: a battlement top, three merlons
    const m = w / 5, d = 0.07 * h; top = [[x0, y0], [x0 + m, y0], [x0 + m, y0 + d], [x0 + 2 * m, y0 + d], [x0 + 2 * m, y0], [x0 + 3 * m, y0], [x0 + 3 * m, y0 + d], [x0 + 4 * m, y0 + d], [x0 + 4 * m, y0], [x1, y0]];
    return cw([...top.flatMap((p, i) => (i < top.length - 1 ? line(p, top[i + 1], 3) : [])), ...line([x1, y0], [x1, y1 - r], 10), ...arc(x1 - r, y1 - r, r, r, 0, 90, 8), ...line([x1 - r, y1], [x0 + r, y1], 10), ...arc(x0 + r, y1 - r, r, r, 90, 180, 8), ...line([x0, y1 - r], [x0, y0], 10)]);
  }
  if (kind === 'pavise' && g >= 3) { // grand: a peaked top
    return cw([...line([x0, y0 + 0.08 * h], [0, y0 - 0.04 * h], 8), ...line([0, y0 - 0.04 * h], [x1, y0 + 0.08 * h], 8), ...line([x1, y0 + 0.08 * h], [x1, y1 - r], 10), ...arc(x1 - r, y1 - r, r, r, 0, 90, 8), ...line([x1 - r, y1], [x0 + r, y1], 10), ...arc(x0 + r, y1 - r, r, r, 90, 180, 8), ...line([x0, y1 - r], [x0, y0 + 0.08 * h], 10)]);
  }
  if (kind === 'pavise') { // the top a little narrower than the foot
    const t = 0.06 * w, rt = Math.min(r, 4);
    return cw([...arc(x0 + t + rt, y0 + rt, rt, rt, 180, 270, 6), ...line([x0 + t + rt, y0], [x1 - t - rt, y0], 10), ...arc(x1 - t - rt, y0 + rt, rt, rt, 270, 360, 6), ...line([x1 - t, y0 + rt], [x1, y1 - r], 10), ...arc(x1 - r, y1 - r, r, r, 0, 90, 8), ...line([x1 - r, y1], [x0 + r, y1], 10), ...arc(x0 + r, y1 - r, r, r, 90, 180, 8), ...line([x0, y1 - r], [x0 + t, y0 + rt], 10)]);
  }
  return cw([...arc(x0 + r, y0 + r, r, r, 180, 270, 8), ...line([x0 + r, y0], [x1 - r, y0], 10), ...arc(x1 - r, y0 + r, r, r, 270, 360, 8), ...line([x1, y0 + r], [x1, y1 - r], 12), ...arc(x1 - r, y1 - r, r, r, 0, 90, 8), ...line([x1 - r, y1], [x0 + r, y1], 10), ...arc(x0 + r, y1 - r, r, r, 90, 180, 8), ...line([x0, y1 - r], [x0, y0 + r], 12)]);
}
function scallop(pts, n, d) { // the edge in n soft lobes (a grand round shield's flanged rim)
  const P = resample(pts, n * 12), nm = normals(P);
  return P.map((p, i) => { const k = d * (Math.cos((i / 12) * Math.PI * 2) * 0.5 - 0.5); return [p[0] + nm[i][0] * k, p[1] + nm[i][1] * k]; });
}
function peltaPts(w, h, g) { // a crescent: a round shield with a deep bite out of the back edge (the side toward the bearer)
  const r = w / 2, bc = [0, -r * 1.05], br = r * (g >= 3 ? 0.78 : 0.68);
  const inB = (p) => Math.hypot(p[0] - bc[0], p[1] - bc[1]) < br;
  const outer = ellPts(r, h / 2, 180).filter((p) => !inB(p));
  // order the outer points from one horn round the front to the other horn
  const ang = (p) => ((Math.atan2(p[1], p[0]) * 180 / Math.PI) + 360 + 90) % 360; // 0 at the back (-y), growing clockwise
  outer.sort((a, b) => ang(a) - ang(b));
  const h1 = outer[0], h2 = outer[outer.length - 1];
  const a1 = Math.atan2(h2[1] - bc[1], h2[0] - bc[0]) * 180 / Math.PI, a2 = Math.atan2(h1[1] - bc[1], h1[0] - bc[0]) * 180 / Math.PI;
  const inner = arc(bc[0], bc[1], br, br, a1, a1 - ((a1 - a2 + 360) % 360), 28); // the short way, under the bite's middle
  let pts = [...outer, ...inner];
  if (g >= 3) pts = pts.map(([x, y]) => [x, y]); // (the grand pelta's deeper bite makes sharper horns)
  return cw(pts);
}
function lensPts(w, h) { // a tall pointed oval (a hide war shield)
  return cw([...cubic([0, -h / 2], [0.62 * w, -0.3 * h], [0.62 * w, 0.3 * h], [0, h / 2], 30), ...cubic([0, h / 2], [-0.62 * w, 0.3 * h], [-0.62 * w, -0.3 * h], [0, -h / 2], 30)]);
}

// ---------------------------------------------------------------- materials (what the shield is made of) and trims
// c: the colour; marks: the material's own marks drawn on it (planks, weave, hide, bone plates, scutes, shine)
export const MATERIALS = {
  wood:   { name: 'Wood', c: '#B07A45', marks: 'planks' },
  oak:    { name: 'Dark oak', c: '#7E5634', marks: 'planks' },
  wicker: { name: 'Wicker', c: '#C9A266', marks: 'weave' },
  hide:   { name: 'Hide', c: '#E3CDA6', marks: 'hide' },
  leather:{ name: 'Leather', c: '#93603A', marks: 'leather' },
  bronze: { name: 'Bronze', c: '#C98A3E', marks: 'shine', metal: true },
  copper: { name: 'Copper', c: '#C66F45', marks: 'shine', metal: true },
  iron:   { name: 'Iron', c: '#858E9C', marks: 'hammered', metal: true },
  steel:  { name: 'Steel', c: '#C3CAD5', marks: 'shine', metal: true },
  gold:   { name: 'Gold', c: '#F2B53A', marks: 'shine', metal: true },
  bone:   { name: 'Bone', c: '#E8DEC4', marks: 'bone' },
  shell:  { name: 'Turtle shell', c: '#7F8B4A', marks: 'scutes' },
  crystal:{ name: 'Crystal', c: '#9FD8E8', marks: 'facets' },
};
// the rim, boss and studs
export const TRIMS = { none: null, wood: '#8A5A33', leather: '#6E4528', rope: '#B4975F', bronze: '#C98A3E', copper: '#C66F45', iron: '#7D8796', steel: '#C3CAD5', gold: '#F2B53A', bone: '#E8DEC4' };
const GLINT = { bronze: '#FFE2B0', copper: '#FFD2B5', iron: '#E3E8EF', steel: '#FFFFFF', gold: '#FFF1B8', bone: '#FFFFFF', wood: '#E9C49A', leather: '#D9A77A', rope: '#F1E2BE', crystal: '#FFFFFF' };
// the player's colours, a few to try with
export const PAINTS = { blue: '#3D6CC0', red: '#C64B42', green: '#3F8F4C', teal: '#2E9E95', purple: '#7B53C2', black: '#3A3540', white: '#EDE8DC', yellow: '#E7B53C', orange: '#D9782E' };

// ---------------------------------------------------------------- the families
// size [w, h]; grades: names, crude first; shape(w, h, g); field inset per grade (the rim's width; 0 = no rim);
// at: where the emblem sits (fraction of h); look per grade: default material, trim, paint, decor
const G4 = ['crude', 'plain', 'fine', 'grand'];
export const FAMILIES = {
  potlid: { name: 'Pot lid', group: 'improvised', size: [52, 52], grades: ['found'], shape: (w, h) => ellPts(w / 2, h / 2), rim: [3], looks: [{ material: 'iron', trim: 'iron', decor: ['knob'] }] },
  plank:  { name: 'Plank shield', group: 'improvised', size: [50, 82], grades: ['found'], shape: (w, h) => plankPts(w, h), rim: [0], looks: [{ material: 'wood', decor: ['crossbar', 'nails'], rough: 1.4 }] },
  barrel: { name: 'Barrel lid', group: 'improvised', size: [60, 60], grades: ['found'], shape: (w, h) => ellPts(w / 2, h / 2), rim: [0], looks: [{ material: 'oak', decor: ['cleats'], planks: 'v' }] },
  door:   { name: 'Cellar door', group: 'improvised', size: [58, 84], grades: ['found'], shape: (w, h) => rectPts(w, h, 3, 1, 'tower'), rim: [0], looks: [{ material: 'wood', decor: ['zbrace', 'hinges', 'ring'] }] },
  buckler:{ name: 'Buckler', group: 'round', size: [40, 40], grades: G4, shape: (w, h, g) => (g >= 3 ? scallop(ellPts(w / 2, h / 2, 120), 8, 2.6) : ellPts(w / 2, h / 2)), rim: [0, 3, 3.5, 4],
    looks: [{ material: 'wood', decor: ['boss'], rough: 1 }, { material: 'iron', trim: 'iron', decor: ['boss'] }, { material: 'steel', trim: 'steel', decor: ['bigboss', 'studs'] }, { material: 'steel', trim: 'gold', decor: ['spikeboss', 'studs'] }] },
  round:  { name: 'Round shield', group: 'round', size: [68, 68], grades: G4, shape: (w, h, g) => (g >= 3 ? scallop(ellPts(w / 2, h / 2, 160), 12, 3) : ellPts(w / 2, h / 2)), rim: [0, 4, 4.5, 5],
    looks: [{ material: 'wood', decor: ['lashing'], rough: 1.6 }, { material: 'wood', trim: 'iron', paint: true, decor: ['boss'] }, { material: 'wood', trim: 'iron', paint: true, emblem: 'cross', decor: ['boss', 'studs'] }, { material: 'wood', trim: 'steel', paint: true, emblem: 'sun', decor: ['bigboss', 'studs'] }] },
  targe:  { name: 'Targe', group: 'round', size: [62, 62], grades: G4, shape: (w, h) => ellPts(w / 2, h / 2), rim: [0, 3.5, 3.5, 4],
    looks: [{ material: 'leather', decor: ['boss'], rough: 1.2 }, { material: 'leather', trim: 'leather', decor: ['boss', 'studrings'] }, { material: 'leather', trim: 'bronze', decor: ['boss', 'studrings', 'knotwork'] }, { material: 'leather', trim: 'steel', decor: ['bossspike', 'studrings', 'knotwork'] }] },
  aspis:  { name: 'Great round', group: 'round', size: [78, 78], grades: ['plain', 'fine', 'grand'], shape: (w, h) => ellPts(w / 2, h / 2), rim: [8, 9, 9],
    looks: [{ material: 'wood', trim: 'wood', paint: true }, { material: 'bronze', trim: 'bronze', paint: true, emblem: 'eye' }, { material: 'bronze', trim: 'bronze', paint: true, emblem: 'star', decor: ['rimstuds', 'rimbands'] }] },
  heater: { name: 'Heater', group: 'pointed', size: [72, 84], grades: G4, shape: heaterPts, rim: [0, 5, 5, 6], at: -0.08,
    looks: [{ material: 'wood', decor: ['bands'], rough: 1.2 }, { material: 'wood', trim: 'iron', paint: true }, { material: 'wood', trim: 'steel', paint: true, emblem: 'chevron', decor: ['ridge'] }, { material: 'steel', trim: 'gold', paint: true, emblem: 'crown', decor: ['ridge', 'corners'] }] },
  kite:   { name: 'Kite', group: 'pointed', size: [56, 98], grades: G4, shape: kitePts, rim: [0, 4.5, 4.5, 5], at: -0.18,
    looks: [{ material: 'wood', decor: ['bands'], rough: 1.2 }, { material: 'wood', trim: 'iron', paint: true, decor: ['boss'] }, { material: 'wood', trim: 'steel', paint: true, emblem: 'lozenge', decor: ['boss', 'studs'] }, { material: 'steel', trim: 'gold', paint: true, emblem: 'cross', decor: ['ridge', 'studs'] }] },
  tower:  { name: 'Tower shield', group: 'tall', size: [64, 86], grades: G4, shape: (w, h, g) => rectPts(w, h, g ? 8 : 3, g, 'tower'), rim: [0, 6, 6, 6], curved: true,
    looks: [{ material: 'oak', decor: ['bands'], rough: 1.1 }, { material: 'wood', trim: 'iron', paint: true, decor: ['boss'] }, { material: 'wood', trim: 'steel', paint: true, emblem: 'pale', decor: ['boss', 'rimstuds'] }, { material: 'steel', trim: 'gold', paint: true, emblem: 'tower', decor: ['rimstuds'] }] },
  pavise: { name: 'Pavise', group: 'tall', size: [68, 94], grades: G4, shape: (w, h, g) => rectPts(w, h, 8, g, 'pavise'), rim: [0, 4, 4, 5],
    looks: [{ material: 'wood', decor: ['channel', 'bands'], rough: 1 }, { material: 'wood', trim: 'wood', paint: true, decor: ['channel'] }, { material: 'wood', trim: 'iron', paint: true, emblem: 'cross', decor: ['channel', 'rimstuds'] }, { material: 'wood', trim: 'steel', paint: true, emblem: 'sun', decor: ['channel', 'rimstuds', 'foot'] }] },
  scutum: { name: 'Legion shield', group: 'tall', size: [60, 90], grades: ['plain', 'fine', 'grand'], shape: (w, h) => rectPts(w, h, 20, 1, 'scutum'), rim: [4, 4, 4.5], curved: true,
    looks: [{ material: 'wood', trim: 'leather', paint: true, decor: ['hboss'] }, { material: 'wood', trim: 'bronze', paint: true, emblem: 'bolt', decor: ['hboss', 'spine'] }, { material: 'wood', trim: 'bronze', paint: true, emblem: 'wings', decor: ['hboss', 'spine', 'rimstuds'] }] },
  oval:   { name: 'Long oval', group: 'tall', size: [52, 90], grades: ['plain', 'fine', 'grand'], shape: (w, h) => ellPts(w / 2, h / 2), rim: [3.5, 4, 4.5],
    looks: [{ material: 'wood', trim: 'leather', paint: true, decor: ['spine'] }, { material: 'wood', trim: 'bronze', paint: true, emblem: 'wave', decor: ['spine', 'longboss'] }, { material: 'wood', trim: 'bronze', paint: true, emblem: 'flower', decor: ['spine', 'longboss', 'rimstuds'] }] },
  pelta:  { name: 'Crescent shield', group: 'light', size: [66, 62], grades: ['plain', 'fine', 'grand'], shape: peltaPts, rim: [3.5, 4, 4.5], at: 0.12,
    looks: [{ material: 'wicker', trim: 'leather' }, { material: 'leather', trim: 'bronze', paint: true, emblem: 'roundel', decor: ['horns'] }, { material: 'bronze', trim: 'gold', paint: true, emblem: 'crescent', decor: ['horns', 'rimstuds'] }] },
  hide:   { name: 'Hide shield', group: 'light', size: [50, 94], grades: ['crude', 'plain', 'fine'], shape: (w, h, g) => (g ? lensPts(w, h) : ellPts(30, 30)), rim: [0, 0, 0],
    looks: [{ material: 'hide', decor: ['frame', 'lacing'], rough: 1.2 }, { material: 'hide', decor: ['stick', 'ladder'] }, { material: 'hide', decor: ['stick', 'ladder2', 'tufts'] }] },
  spiked: { name: 'Spiked shield', group: 'light', size: [62, 62], grades: ['plain', 'fine'], shape: (w, h) => ellPts(w / 2, h / 2), rim: [4, 4.5],
    looks: [{ material: 'oak', trim: 'iron', decor: ['rimspikes', 'boss'] }, { material: 'iron', trim: 'steel', decor: ['rimspikes', 'bossspike', 'studs'] }] },
  lantern:{ name: 'Lantern shield', group: 'light', size: [40, 40], grades: ['plain', 'fine'], shape: (w, h) => ellPts(w / 2, h / 2), rim: [3, 3.5],
    looks: [{ material: 'steel', trim: 'steel', decor: ['blade', 'gauntlet'] }, { material: 'steel', trim: 'gold', decor: ['blade', 'sideblades', 'gauntlet', 'lamp'] }] },
  carapace:{ name: 'Shell shield', group: 'light', size: [58, 74], grades: ['found'], shape: (w, h) => carapacePts(w, h), rim: [3.5], looks: [{ material: 'shell', trim: 'none', decor: [] }] },
  guard:  { name: 'Hand guard', group: 'guard', size: [30, 46], grades: ['wraps', 'bracer', 'gauntlet', 'parrying'], guard: true, rim: [0, 0, 0, 0],
    looks: [{ material: 'linen' }, { material: 'leather', trim: 'leather' }, { material: 'steel', trim: 'steel' }, { material: 'steel', trim: 'gold' }] },
};
function plankPts(w, h) { // three boards side by side, their ends cut unevenly
  const pw = w / 3, ends = [[-3, 2], [3, -1], [-1, 4]], pts = [];
  for (let i = 0; i < 3; i++) { const x0 = -w / 2 + i * pw, x1 = x0 + pw; pts.push([x0, -h / 2 + ends[i][0]], [x1, -h / 2 + ends[i][0] + (i === 1 ? -2 : 1.5)]); }
  for (let i = 2; i >= 0; i--) { const x0 = -w / 2 + i * pw, x1 = x0 + pw; pts.push([x1, h / 2 + ends[i][1]], [x0, h / 2 + ends[i][1] - 1.5]); }
  return cw(resample(pts, 90));
}
function carapacePts(w, h) { // a turtle's shell: an oval with a scalloped skirt of small plates
  return cw(scallop(ellPts(w / 2, h / 2, 132), 11, 2.4).map(([x, y]) => [x * (1 - 0.06 * (y / h)), y]));
}
export const GROUPS = { improvised: 'Found and makeshift', round: 'Round shields', pointed: 'Pointed shields', tall: 'Tall shields', light: 'Odd shapes', guard: 'Hand guards' };

// ---------------------------------------------------------------- emblems (the second colour on the field)
// Built in a frame where the field's half-width is 1; bold shapes only, they must read on a 45 px hero.
const E = {
  cross:   () => rr(0, 0, 0.42, 4, 0.02) + ' ' + rr(0, -0.15, 4, 0.42, 0.02),
  saltire: () => pathOf(rot(rectP(0, 0, 0.42, 4), 40)) + ' ' + pathOf(rot(rectP(0, 0, 0.42, 4), -40)),
  chevron: () => pathOf([[-1.2, 0.55], [0, -0.35], [1.2, 0.55], [1.2, 0.98], [0, 0.1], [-1.2, 0.98]]),
  pale:    () => rr(0, 0, 0.62, 4, 0.02),
  fess:    () => rr(0, 0, 4, 0.55, 0.02),
  bend:    () => pathOf(rot(rectP(0, 0, 0.55, 4), -40)),
  quarter: () => rr(-1, -1, 2, 2, 0) + ' ' + rr(1, 1, 2, 2, 0),
  chief:   () => rr(0, -1.75, 4, 2.2, 0),
  roundel: () => circ(0, 0, 0.5),
  sun:     () => pathOf(star(0, 0, 0.78, 0.46, 10)) ,
  crescent:() => `M -0.58 -0.32 A 0.66 0.66 0 1 0 0.58 -0.32 A 0.5 0.5 0 1 1 -0.58 -0.32 Z`,
  star:    () => pathOf(star(0, 0.04, 0.72, 0.3, 5)),
  lozenge: () => pathOf([[0, -0.62], [0.36, 0], [0, 0.62], [-0.36, 0]]),
  skull:   () => 'M -0.42 -0.05 C -0.48 -0.55 -0.2 -0.72 0 -0.72 C 0.2 -0.72 0.48 -0.55 0.42 -0.05 C 0.4 0.14 0.3 0.2 0.26 0.24 L 0.24 0.44 L -0.24 0.44 L -0.26 0.24 C -0.3 0.2 -0.4 0.14 -0.42 -0.05 Z ' + `M -0.08 -0.16 A 0.15 0.15 0 1 0 -0.38 -0.16 A 0.15 0.15 0 1 0 -0.08 -0.16 Z M 0.38 -0.16 A 0.15 0.15 0 1 0 0.08 -0.16 A 0.15 0.15 0 1 0 0.38 -0.16 Z`,
  tree:    () => circ(0, -0.32, 0.36) + ' ' + circ(-0.3, -0.06, 0.3) + ' ' + circ(0.3, -0.06, 0.3) + ' ' + rr(0, 0.34, 0.2, 0.7, 0.04),
  flame:   () => 'M 0 -0.75 C 0.18 -0.42 0.55 -0.2 0.5 0.18 C 0.46 0.5 0.22 0.68 0 0.68 C -0.24 0.68 -0.48 0.5 -0.5 0.2 C -0.52 -0.08 -0.3 -0.22 -0.24 -0.48 C -0.12 -0.32 -0.06 -0.24 -0.02 -0.18 C 0.06 -0.36 0.04 -0.56 0 -0.75 Z',
  wave:    () => ribbon(Array.from({ length: 17 }, (_, i) => [-1.3 + i * 2.6 / 16, -0.22 + 0.16 * Math.sin(i / 16 * Math.PI * 4)]), () => 0.13) + ' ' + ribbon(Array.from({ length: 17 }, (_, i) => [-1.3 + i * 2.6 / 16, 0.26 + 0.16 * Math.sin(i / 16 * Math.PI * 4)]), () => 0.13),
  eye:     () => 'M -0.7 0 C -0.4 -0.42 0.4 -0.42 0.7 0 C 0.4 0.42 -0.4 0.42 -0.7 0 Z ' + `M 0.2 0 A 0.2 0.2 0 1 0 -0.2 0 A 0.2 0.2 0 1 0 0.2 0 Z`,
  bolt:    () => pathOf([[0.12, -0.78], [-0.36, 0.06], [-0.04, 0.06], [-0.16, 0.78], [0.36, -0.12], [0.04, -0.12], [0.22, -0.78]]),
  tower:   () => pathOf([[-0.42, 0.55], [-0.42, -0.36], [-0.5, -0.36], [-0.5, -0.66], [-0.3, -0.66], [-0.3, -0.5], [-0.1, -0.5], [-0.1, -0.66], [0.1, -0.66], [0.1, -0.5], [0.3, -0.5], [0.3, -0.66], [0.5, -0.66], [0.5, -0.36], [0.42, -0.36], [0.42, 0.55]]) + ` M 0.12 0.55 L 0.12 0.22 A 0.12 0.12 0 0 0 -0.12 0.22 L -0.12 0.55 Z`,
  crown:   () => pathOf([[-0.62, 0.38], [-0.7, -0.42], [-0.36, -0.08], [0, -0.6], [0.36, -0.08], [0.7, -0.42], [0.62, 0.38]]) + ' ' + rr(0, 0.5, 1.3, 0.26, 0.05),
  wings:   () => [-1, 1].map((s) => pathOf([[0.08 * s, -0.1], [0.75 * s, -0.55], [0.95 * s, -0.25], [0.8 * s, -0.22], [0.92 * s, 0.02], [0.72 * s, 0.02], [0.8 * s, 0.24], [0.08 * s, 0.12]])).join(' ') + ' ' + rr(0, 0.05, 0.12, 0.9, 0.06),
  flower:  () => circles4(),
  hand:    () => 'M -0.34 0.6 L -0.34 -0.1 L -0.5 -0.32 C -0.56 -0.42 -0.44 -0.5 -0.36 -0.42 L -0.26 -0.3 L -0.26 -0.62 C -0.26 -0.72 -0.12 -0.72 -0.12 -0.62 L -0.12 -0.34 L -0.08 -0.72 C -0.08 -0.82 0.06 -0.82 0.06 -0.72 L 0.06 -0.34 L 0.12 -0.66 C 0.12 -0.76 0.26 -0.76 0.26 -0.66 L 0.24 -0.3 L 0.3 -0.52 C 0.32 -0.62 0.44 -0.6 0.42 -0.5 L 0.34 0 L 0.34 0.6 Z',
  boar:    () => 'M -0.62 0.05 C -0.62 -0.3 -0.3 -0.45 0.1 -0.42 C 0.42 -0.4 0.62 -0.22 0.66 0.02 L 0.78 0.12 L 0.62 0.2 C 0.5 0.32 0.3 0.36 0.1 0.36 L 0.12 0.58 L -0.04 0.58 L -0.08 0.36 L -0.3 0.34 L -0.34 0.58 L -0.5 0.58 L -0.5 0.28 C -0.6 0.22 -0.62 0.14 -0.62 0.05 Z',
};
function circles4() { return [[0, -0.36], [0.36, 0], [0, 0.36], [-0.36, 0]].map(([x, y]) => circ(x, y, 0.3)).join(' ') + ' ' + circ(0, 0, 0.26); }
function rectP(cx, cy, w, h) { return [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]]; }
export const EMBLEMS = Object.fromEntries(Object.keys(E).map((k) => [k, { name: k[0].toUpperCase() + k.slice(1) }]));
const EVENODD = new Set(['skull', 'eye', 'tower', 'quarter']);

export const DECOR = { boss: 'a round boss', bigboss: 'a big boss', spikeboss: 'a boss with a spike forward', bossspike: 'a boss with a long spike', studs: 'studs round the rim', rimstuds: 'big rivets on the rim', studrings: 'rings of brass studs', knotwork: 'tooled knotwork', bands: 'iron bands across', ridge: 'a raised middle ridge', corners: 'metal corner caps', channel: 'a raised channel', foot: 'a spiked foot', hboss: 'a long cross boss', spine: 'a long spine', longboss: 'a long boss', rimbands: 'rim bands', horns: 'horn caps', rimspikes: 'spikes round the rim', blade: 'a forward blade', sideblades: 'side blades', gauntlet: 'a built-in gauntlet', lamp: 'a small lamp', knob: 'a lid knob', crossbar: 'a cross board', nails: 'nails', cleats: 'cleats', zbrace: 'a Z brace', hinges: 'hinges', ring: 'a ring pull', lashing: 'lashing', frame: 'a stick frame', lacing: 'lacing', stick: 'a stick', ladder: 'a laced ladder', ladder2: 'a double ladder', tufts: 'fur tufts' };
export const CONDITIONS = { pristine: 'As new', worn: 'Chipped paint', dented: 'Dented', cracked: 'Cracked', splintered: 'Splintered', arrows: 'Arrows in it', patched: 'Patched', broken: 'Half broken' };
export const SCHOOLS = { none: 'None', radiant: 'Holy glow', frost: 'Frost rime', fire: 'Fire scorch', storm: 'Storm sparks', water: 'Water drips', dark: 'Soul fire', occult: 'Demon sigil', spirit: 'Spirit feathers', earth: 'Stone crust' };

// ---------------------------------------------------------------- the drawing builder (lib.py's Sprite, ids prefixed)
class Draw {
  constructor(p) { this.p = p; this.defs = []; this.out = []; this.n = 0; this.cache = new Map(); }
  id(k = 'i') { return `${this.p}${k}${++this.n}`; }
  grad(c, kind) {
    const key = c + kind; if (this.cache.has(key)) return this.cache.get(key);
    const i = this.id('g');
    if (kind === 'fill') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.1)}"/><stop offset="1" stop-color="${shade(c, 0.86)}"/></linearGradient>`);
    else if (kind === 'side') { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" x1="0.45" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.42"/></linearGradient>`); }
    else if (kind === 'curve') { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}" stop-opacity="0.18"/><stop offset="0.22" stop-color="${dk}" stop-opacity="0"/><stop offset="0.6" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.42"/></linearGradient>`); }
    else if (kind === 'dome') this.defs.push(`<radialGradient id="${i}" cx="0.36" cy="0.32" r="0.8"><stop offset="0" stop-color="${light(c, 1.22)}"/><stop offset="0.55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, 0.62)}"/></radialGradient>`);
    this.cache.set(key, i); return i;
  }
  // a shape: soft fill, darker right side, a contact shadow under it, decor clipped inside it
  shape(d, o = {}) {
    const { color = null, fill = null, shadow = 0, sop = 0.28, side = true, curve = false, decor = '', T = '', rule = null, op = 1 } = o;
    const sid = this.id('s'), tr = T ? ` transform="${T}"` : '', fr = rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : '';
    this.defs.push(`<path id="${sid}" d="${d}"${fr}/>`);
    let s = op < 1 ? `<g opacity="${op}">` : '';
    if (shadow) s += `<use href="#${sid}" transform="translate(0 ${shadow})${T ? ' ' + T : ''}" fill="${INK}" opacity="${sop}"/>`;
    s += `<use href="#${sid}"${tr} fill="${fill || `url(#${this.grad(color, o.dome ? 'dome' : 'fill')})`}"/>`;
    if (side && color && !o.dome) s += `<use href="#${sid}"${tr} fill="url(#${this.grad(color, curve ? 'curve' : 'side')})"/>`;
    if (decor) { const c = this.id('c'); this.defs.push(`<clipPath id="${c}"><use href="#${sid}"${tr}/></clipPath>`); s += `<g clip-path="url(#${c})">${T ? `<g transform="${T}">${decor}</g>` : decor}</g>`; }
    if (op < 1) s += '</g>';
    this.out.push(s);
    return sid;
  }
  clipOf(d, rule) { const c = this.id('c'); this.defs.push(`<clipPath id="${c}"><path d="${d}"${rule ? ` clip-rule="${rule}"` : ''}/></clipPath>`); return c; }
  raw(s) { this.out.push(s); }
}
const dash = (x, y, a, len, col, w = 2.2, op = 0.7) => { const r = a * Math.PI / 180, dx = Math.cos(r) * len / 2, dy = Math.sin(r) * len / 2; return `<path d="M ${f(x - dx)} ${f(y - dy)} L ${f(x + dx)} ${f(y + dy)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`; };
const stroke = (d, col, w, op = 1, extra = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"${extra}/>`;

// ---------------------------------------------------------------- the spec
export const BASE_SPEC = { family: 'heater', grade: 1, condition: 'pristine', school: 'none', paint2: '#F2B53A', seed: 7 };
export function normalShield(specIn = {}) {
  const s = { ...BASE_SPEC, ...specIn };
  if (!FAMILIES[s.family]) s.family = BASE_SPEC.family;
  const F = FAMILIES[s.family];
  s.grade = Math.max(0, Math.min(F.grades.length - 1, s.grade | 0));
  const look = F.looks[s.grade] || {};
  for (const k of ['material', 'trim', 'emblem', 'rough', 'planks']) if (s[k] === undefined && look[k] !== undefined) s[k] = look[k];
  if (s.decor === undefined) s.decor = look.decor || [];
  if (s.extra) s.decor = [...s.decor, ...s.extra];
  if (s.paint === undefined) s.paint = look.paint ? PAINTS.blue : null;
  else if (s.paint === true) s.paint = PAINTS.blue;
  else if (s.paint && PAINTS[s.paint]) s.paint = PAINTS[s.paint];
  if (s.paint2 && PAINTS[s.paint2]) s.paint2 = PAINTS[s.paint2];
  if (!F.guard && !MATERIALS[s.material]) s.material = 'wood';
  if (s.trim === undefined) s.trim = 'none';
  if (!CONDITIONS[s.condition]) s.condition = 'pristine';
  if (!SCHOOLS[s.school]) s.school = 'none';
  if (s.emblem && !E[s.emblem]) s.emblem = null;
  return s;
}
export const shieldName = (specIn) => { const s = normalShield(specIn), F = FAMILIES[s.family]; return `${F.grades.length > 1 ? F.grades[s.grade] + ' ' : ''}${F.name.toLowerCase()}`; };

// ---------------------------------------------------------------- drawing a shield in its own frame
// returns { defs, body, sil (the outline path, for a shadow), size: [w, h] }
export function shieldParts(specIn, prefix = 'sh') {
  const s = normalShield(specIn), F = FAMILIES[s.family];
  if (F.guard) return guardParts(s, prefix);
  const D = new Draw(prefix), g = s.grade, [w, h] = F.size, M = MATERIALS[s.material], mc = M.c;
  const trimC = TRIMS[s.trim] || null, has = (k) => s.decor.includes(k);
  let outer = F.shape(w, h, g);
  if (s.rough) outer = wobble(resample(outer, 140), s.rough, s.seed);
  const rimW = trimC ? (F.rim[g] ?? 0) || 4 : 0;
  // the field: the same outline built smaller (or pulled in along its normals when the edge is rough or lobed)
  let inner;
  if (!rimW) inner = outer;
  else if (s.rough || (g >= 3 && (s.family === 'round' || s.family === 'buckler')) || s.family === 'carapace' || s.family === 'pelta' || s.family === 'potlid') { const P = resample(outer, 160), nm = normals(P); inner = P.map((p, i) => [p[0] - nm[i][0] * rimW, p[1] - nm[i][1] * rimW]); }
  else inner = F.shape(w - 2 * rimW, h - 2 * rimW, g);
  const sil = pathOf(outer), fieldD = pathOf(inner);
  const [bx0, by0, bx1, by1] = bbox(inner), W = (bx1 - bx0) / 2, H = (by1 - by0) / 2, cy = (by0 + by1) / 2;
  const fieldC = s.paint || (M.metal && trimC ? shade(mc, 0.94) : mc);
  const r = rng(s.seed * 31 + 5);
  const bites = [], behind = [], front = [], after = [];

  // ---- the school touch, the part behind the shield
  schoolBack(D, s, outer, behind);
  D.out.push(...behind);

  // ---- the body (the rim's metal when there is a rim, else the material)
  const bodyC = rimW ? trimC : mc;
  D.shape(sil, { color: bodyC, curve: F.curved, decor: rimW ? (['bronze', 'copper', 'iron', 'steel', 'gold'].includes(s.trim) ? metalMarks(bodyC, s.trim, bbox(outer)) : '') : materialMarks(s, M, mc, inner, bbox(outer), r) });
  // ---- the field: paint or the material, its right half a hard step darker (the shield bearers' look)
  if (rimW) {
    const hard = `<rect x="${f(((bx0 + bx1) / 2))}" y="${f(by0 - 20)}" width="${f(W + 30)}" height="${f(2 * H + 40)}" fill="${shade(fieldC, 0.45, 1.1)}" opacity="0.4"/>`;
    const lit = `<path d="${pathOf(mv(inner, 0, 0))}" fill="none" stroke="${light(fieldC, 1.35)}" stroke-width="3" opacity="0.35" transform="translate(1.2 1.6)"/>`;
    D.shape(fieldD, { color: fieldC, side: false, decor: (s.paint ? '' : materialMarks(s, M, fieldC, inner, [bx0, by0, bx1, by1], r)) + (s.paint ? paintWear(s, M, mc, inner, r) : '') + (s.decor.includes('channel') ? '' : emblem(s, F, W, H, cy)) + hard + lit, curve: F.curved });
  } else {
    // no rim: the hard right-half step on the whole face
    const hard = `<rect x="0" y="${f(by0 - 20)}" width="${f(W + 30)}" height="${f(2 * H + 40)}" fill="${shade(mc, 0.45, 1.1)}" opacity="0.22"/>`;
    D.raw(`<g clip-path="url(#${D.clipOf(sil)})">${(s.paint ? `<path d="${sil}" fill="${s.paint}" opacity="0.9"/>` + paintWear(s, M, mc, inner, r) : '') + emblem(s, F, W, H, cy) + hard}</g>`);
  }

  // ---- what is on the face
  decorate(D, s, F, { outer, inner, W, H, cy, rimW, trimC, mc, w, h, r });
  // ---- condition: marks, and pieces gone (a mask)
  condition(D, s, F, { outer, inner, W, H, cy, mc, fieldC, bites, after, r });
  // ---- the school touch, in front
  schoolFront(D, s, F, { outer, inner, W, H, cy, front, r });
  D.out.push(...front);

  let body = D.out.join('\n');
  if (bites.length) {
    const m = D.id('m'), [x0, y0, x1, y1] = bbox(outer);
    D.defs.push(`<mask id="${m}" maskUnits="userSpaceOnUse" x="${f(x0 - 60)}" y="${f(y0 - 60)}" width="${f(x1 - x0 + 120)}" height="${f(y1 - y0 + 120)}"><rect x="${f(x0 - 60)}" y="${f(y0 - 60)}" width="${f(x1 - x0 + 120)}" height="${f(y1 - y0 + 120)}" fill="#fff"/>${bites.map((d) => `<path d="${d}" fill="#000"/>`).join('')}</mask>`);
    body = `<g mask="url(#${m})">${body}</g>` + after.join('');
    // (the silhouette for the shadow loses the bites too)
    return { defs: D.defs.join('\n'), body, sil, mask: m, size: [w, h], spec: s };
  }
  return { defs: D.defs.join('\n'), body, sil, size: [w, h], spec: s };
}

// the material's own marks, inside a shape (bb: its box)
function materialMarks(s, M, c, pts, bb, r) {
  const [x0, y0, x1, y1] = bb, dk = shade(c, 0.58), lt = light(c, 1.25);
  let o = '';
  if (M.marks === 'planks') { // boards running front to back (or across: a barrel lid's), seams dark with a lit edge, a little grain
    const across = s.planks === 'h', n = Math.max(3, Math.round((across ? y1 - y0 : x1 - x0) / 15)), step = (across ? y1 - y0 : x1 - x0) / n;
    for (let i = 1; i < n; i++) {
      const v = (across ? y0 : x0) + i * step + (r() - 0.5) * 2.4;
      o += across ? `<rect x="${f(x0 - 2)}" y="${f(v - 0.9)}" width="${f(x1 - x0 + 4)}" height="1.8" fill="${dk}" opacity="0.75"/>` : `<rect x="${f(v - 0.9)}" y="${f(y0 - 2)}" width="1.8" height="${f(y1 - y0 + 4)}" fill="${dk}" opacity="0.75"/><rect x="${f(v + 0.9)}" y="${f(y0 - 2)}" width="1.1" height="${f(y1 - y0 + 4)}" fill="${lt}" opacity="0.35"/>`;
    }
    for (let i = 0; i < n * 2; i++) { const gx = x0 + step * (i % n + 0.3 + r() * 0.4), gy = y0 + (y1 - y0) * (0.15 + r() * 0.7); o += across ? dash(x0 + (x1 - x0) * r(), y0 + step * (i % n + 0.5), 0, 6 + r() * 8, dk, 1.3, 0.35) : dash(gx, gy, 90, 6 + r() * 9, dk, 1.3, 0.35); }
  } else if (M.marks === 'weave') { // basket weave: rows of short rounded stitches, every other row offset
    const sp = 7;
    for (let y = y0 + 3, row = 0; y < y1; y += 5.5, row++) for (let x = x0 + (row % 2 ? 0 : sp / 2); x < x1; x += sp) o += `<rect x="${f(x - 2.6)}" y="${f(y - 1.6)}" width="5.2" height="3.2" rx="1.6" fill="${row % 2 ? dk : lt}" opacity="${row % 2 ? 0.45 : 0.4}"/>`;
  } else if (M.marks === 'hide') { // cowhide: a few big soft patches, and the hair's grain
    for (let i = 0; i < 4; i++) { const cx = lerp(x0, x1, 0.15 + r() * 0.7), cy = lerp(y0, y1, 0.1 + r() * 0.8), rx = 6 + r() * 8; o += `<path d="${blob(ellPts(rx, rx * (0.8 + r() * 0.5), 9).map(([x, y], k) => [cx + x * (0.75 + 0.5 * ((k * 7 + i) % 3) / 2), cy + y]))}" fill="#6B4A33" opacity="0.88"/>`; }
  } else if (M.marks === 'leather') { // tooled leather: a darker band inside the edge and a few creases
    const P = resample(pts, 90), nm = normals(P);
    o += stroke(pathOf(P.map((p, i) => [p[0] - nm[i][0] * 5, p[1] - nm[i][1] * 5])), dk, 1.6, 0.45, ' stroke-dasharray="3 3"');
    for (let i = 0; i < 4; i++) o += dash(lerp(x0, x1, 0.2 + r() * 0.6), lerp(y0, y1, 0.2 + r() * 0.6), r() * 180, 7, dk, 1.2, 0.3);
  } else if (M.marks === 'shine' || M.marks === 'hammered') o += metalMarks(c, s.material, bb, M.marks === 'hammered' ? r : null);
  else if (M.marks === 'bone') { // ribs of bone across the face, gaps between them dark
    const n = 6, step = (y1 - y0) / n;
    for (let i = 1; i < n; i++) { const y = y0 + i * step; o += `<path d="M ${f(x0 - 2)} ${f(y + 2)} Q 0 ${f(y - 6)} ${f(x1 + 2)} ${f(y + 2)}" fill="none" stroke="${shade(c, 0.5)}" stroke-width="2.4" opacity="0.7"/><path d="M ${f(x0 - 2)} ${f(y + 4)} Q 0 ${f(y - 4)} ${f(x1 + 2)} ${f(y + 4)}" fill="none" stroke="#FFFFFF" stroke-width="1.2" opacity="0.5"/>`; }
  } else if (M.marks === 'scutes') { // a turtle's plates: a row of five down the middle, four each side
    const cxs = [[0, -0.5], [0, -0.18], [0, 0.14], [0, 0.44], [-0.55, -0.32], [0.55, -0.32], [-0.58, 0.02], [0.58, 0.02], [-0.5, 0.34], [0.5, 0.34]];
    const W2 = (x1 - x0) / 2, H2 = (y1 - y0) / 2;
    for (const [u, v] of cxs) { const pts2 = Array.from({ length: 6 }, (_, k) => { const a = (k * 60 + 30) * Math.PI / 180; return [u * W2 + Math.cos(a) * W2 * 0.27, v * H2 + Math.sin(a) * H2 * 0.18]; }); o += `<path d="${pathOf(pts2)}" fill="${light(c, 1.18)}" opacity="0.55"/><path d="${pathOf(pts2)}" fill="none" stroke="${shade(c, 0.5)}" stroke-width="1.6" opacity="0.7"/>`; }
  } else if (M.marks === 'facets') {
    const W2 = (x1 - x0) / 2; o += `<path d="${pathOf([[-W2 * 0.2, y0], [W2 * 0.3, 0], [-W2 * 0.1, y1], [-W2, y1], [-W2, y0]])}" fill="#FFFFFF" opacity="0.28"/><path d="${pathOf([[W2 * 0.3, 0], [W2, y0], [W2, y1], [-W2 * 0.1, y1]])}" fill="${shade(c, 0.6)}" opacity="0.25"/>`;
  }
  return o;
}
function metalMarks(c, mat, bb, r) { // a metal's shine: a soft light patch upper left (hammered iron: little dents too)
  const [x0, y0, x1, y1] = bb, gl = GLINT[mat] || '#FFFFFF';
  let o = `<ellipse cx="${f(lerp(x0, x1, 0.3))}" cy="${f(lerp(y0, y1, 0.24))}" rx="${f((x1 - x0) * 0.2)}" ry="${f((y1 - y0) * 0.12)}" fill="${gl}" opacity="0.42" transform="rotate(-30 ${f(lerp(x0, x1, 0.3))} ${f(lerp(y0, y1, 0.24))})"/>`;
  if (r) for (let i = 0; i < 9; i++) { const x = lerp(x0, x1, 0.15 + r() * 0.7), y = lerp(y0, y1, 0.15 + r() * 0.7); o += `<circle cx="${f(x)}" cy="${f(y)}" r="2.2" fill="${shade(c, 0.7)}" opacity="0.35"/><circle cx="${f(x - 0.6)}" cy="${f(y - 0.6)}" r="1.1" fill="${gl}" opacity="0.35"/>`; }
  return o;
}
// paint on wood shows the boards under it; chipped paint shows the material in patches
function paintWear(s, M, mc, pts, r) {
  let o = '';
  const bb = bbox(pts);
  if (M.marks === 'planks') o += materialMarks(s, M, s.paint, pts, bb, rng(s.seed)).replace(/opacity="0\.75"/g, 'opacity="0.42"');
  if (s.condition === 'worn' || s.condition === 'broken' || s.condition === 'splintered') {
    const [x0, y0, x1, y1] = bb;
    for (let i = 0; i < 6; i++) { const cx = lerp(x0, x1, 0.1 + r() * 0.8), cy = lerp(y0, y1, 0.1 + r() * 0.8), R = 3 + r() * 5; o += `<path d="${pathOf(Array.from({ length: 7 }, (_, k) => { const a = k / 7 * Math.PI * 2; const rr2 = R * (0.6 + r() * 0.6); return [cx + Math.cos(a) * rr2 * 1.3, cy + Math.sin(a) * rr2]; }))}" fill="${mc}"/>`; }
  }
  return o;
}
function emblem(s, F, W, H, cy, split = false) {
  if (!s.emblem) return '';
  const k = Math.min(W, H * 0.9) * (s.emblem === 'quarter' || s.emblem === 'chief' ? 1 : 0.95), at = cy + (F.at || 0) * H * 0.6;
  const d = E[s.emblem](), ev = EVENODD.has(s.emblem) ? ' fill-rule="evenodd"' : '';
  const T = `translate(0 ${f(at)}) scale(${f(k * 100) / 100})`;
  return `<g transform="${T}"><path d="${d}"${ev} fill="${INK}" opacity="0.22" transform="translate(0 ${f(1.6 / k)})"/><path d="${d}"${ev} fill="${s.paint2}"/></g>` + (split ? `<g clip-path="url(#${s._half})"><g transform="${T}"><path d="${d}"${ev} fill="${shade(s.paint2, 0.45, 1.1)}" opacity="0.4"/></g></g>` : '');
}

// ---------------------------------------------------------------- what is on the face: bosses, studs, bands, ridges
function decorate(D, s, F, P) {
  const { outer, inner, W, H, cy, rimW, trimC, mc, w, h } = P, has = (k) => s.decor.includes(k);
  const tc = trimC || TRIMS.iron, gl = GLINT[s.trim] || '#FFFFFF';
  const fc = s.paint || mc;
  const stud = (x, y, rad = 2.2, c = tc) => D.shape(circ(x, y, rad), { color: c, dome: true, shadow: 1.2, sop: 0.35 });
  const P2 = (k, n) => { const Q = resample(outer, n), nm = normals(Q); return Q.map((p, i) => [p[0] - nm[i][0] * k, p[1] - nm[i][1] * k]); };
  if (has('lashing')) { // a crude round: rawhide lashing round the edge
    P2(4.6, 20).forEach(([x, y]) => { const a = Math.atan2(y, x) * 180 / Math.PI + 30; D.raw(dash(x + 0.6, y + 1, a, 5.5, INK, 2.6, 0.25) + dash(x, y, a, 5.5, '#E5D3B0', 2.4, 0.95)); });
  }
  if (has('bands')) { // two iron straps across, nailed
    for (const t of [-0.42, 0.3]) { const y = cy + t * H, x0 = rim(outer, 180, [0, y])[0], x1 = rim(outer, 0, [0, y])[0]; D.shape(rr((x0 + x1) / 2, y, x1 - x0 + 2, 6.5, 1.5), { color: TRIMS.iron, shadow: 1.6, decor: [x0 + 5, (x0 + x1) / 2, x1 - 5].map((x) => `<circle cx="${f(x)}" cy="${f(y)}" r="1.5" fill="${light(TRIMS.iron, 1.4)}"/>`).join('') }); }
  }
  if (has('crossbar')) { const y = 0; D.shape(rr(0, y - 14, w + 6, 9, 2), { color: shade(mc, 0.92), shadow: 2, decor: materialMarks({ ...s, planks: 'h' }, MATERIALS.wood, shade(mc, 0.92), [], [-w / 2 - 3, y - 18.5, w / 2 + 3, y - 9.5], rng(3)) }); }
  if (has('nails')) for (const x of [-w / 3, 0, w / 3]) for (const y of [-14, h * 0.3]) D.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="1.6" fill="#59606C"/><circle cx="${f(x - 0.4)}" cy="${f(y - 0.4)}" r="0.7" fill="#D8DDE5"/>`);
  if (has('cleats')) for (const x of [-W * 0.42, W * 0.42]) D.shape(rr(x, 0, 8, h * 0.86, 3), { color: shade(mc, 0.9), shadow: 2, decor: `<rect x="${f(x - 1)}" y="-50" width="1.2" height="100" fill="${shade(mc, 0.6)}" opacity="0.5"/>` });
  if (has('zbrace')) { const t = 7, x0 = -w / 2 + 3, x1 = w / 2 - 3; for (const y of [-h * 0.32, h * 0.32]) D.shape(rr(0, y, x1 - x0, t, 1.5), { color: shade(mc, 0.88), shadow: 1.8 }); D.shape(ribbon([[x1 - 4, -h * 0.32], [x0 + 4, h * 0.32]], () => t / 2), { color: shade(mc, 0.88), shadow: 1.8 }); }
  if (has('hinges')) for (const y of [-h * 0.32, h * 0.32]) D.shape(pathOf([[-w / 2 - 1, y - 3.4], [w * 0.1, y - 2.4], [w * 0.18, y], [w * 0.1, y + 2.4], [-w / 2 - 1, y + 3.4]]), { color: TRIMS.iron, shadow: 1.6, decor: `<circle cx="${f(-w * 0.3)}" cy="${f(y)}" r="1.3" fill="#D8DDE5"/><circle cx="${f(-w * 0.05)}" cy="${f(y)}" r="1.3" fill="#D8DDE5"/>` });
  if (has('ring')) { D.raw(`<circle cx="${f(w * 0.3)}" cy="2" r="5" fill="none" stroke="${INK}" stroke-width="3" opacity="0.3" transform="translate(0 1.5)"/><circle cx="${f(w * 0.3)}" cy="2" r="5" fill="none" stroke="${TRIMS.iron}" stroke-width="2.6"/>`); stud(w * 0.3, -3, 2, TRIMS.iron); }
  if (has('frame')) { // a crude hide shield: the stick frame shows round the edge and through the middle, lashed
    D.shape(rr(0, 0, 4.5, h * 0.72, 2), { color: '#8A5A33', shadow: 1.5 });
    D.shape(rr(0, -2, 60, 4.5, 2), { color: '#8A5A33', shadow: 1.5 });
  }
  if (has('lacing')) P2(3, 16).forEach(([x, y]) => D.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="1.6" fill="#5B3B22"/>`));
  if (has('stick')) { D.shape(rr(0, 0, 5, h + 16, 2.5), { color: '#8A5A33', shadow: 1.6, decor: `<rect x="-0.6" y="-80" width="1.2" height="160" fill="#E2B88A" opacity="0.5"/>` }); }
  if (has('ladder') || has('ladder2')) { // strips of darker hide laced through two rows of slits down the middle
    const n = 7, cols = has('ladder2') ? [-9, 9] : [-6];
    for (const xc of cols) for (let i = 0; i < n; i++) { const y = -h * 0.36 + i * (h * 0.72) / (n - 1); D.shape(rr(xc + (has('ladder2') ? 0 : 6), y, has('ladder2') ? 9 : 16, 4.2, 1.5), { color: i % 2 ? '#5B3B22' : '#F4E6C8', shadow: 1.2 }); }
  }
  if (has('tufts')) for (const y of [-h / 2 - 6, h / 2 + 4]) D.shape(blob([[0, y - 6], [5, y - 2], [4, y + 5], [0, y + 7], [-4, y + 5], [-5, y - 2]]), { color: '#3A2D26', shadow: 1.5 });
  if (has('channel')) { // the pavise's raised middle: a broad ridge down the length
    const top = rim(outer, 270)[1] + 2, bot = rim(outer, 90)[1] - 2;
    D.shape(rr(0, (top + bot) / 2, W * 0.42, bot - top, 4), { color: fc, curve: true, shadow: 0, decor: `<rect x="0" y="-60" width="40" height="120" fill="${shade(fc, 0.45)}" opacity="0.3"/><rect x="${f(-W * 0.21)}" y="-60" width="2.4" height="120" fill="${light(fc, 1.4)}" opacity="0.5"/>` });
    s._half = D.clipOf("M 0 -200 H 200 V 200 H 0 Z");
    if (s.emblem) D.raw(`<g clip-path="url(#${D.clipOf(pathOf(inner))})">${emblem(s, F, W, H, cy, true)}<rect x="${f(-W * 0.21)}" y="-80" width="2" height="160" fill="#FFFFFF" opacity="0.3"/><rect x="${f(W * 0.19)}" y="-80" width="2" height="160" fill="${INK}" opacity="0.22"/></g>`);
  }
  if (has('spine')) { const top = rim(inner, 270)[1] + 1, bot = rim(inner, 90)[1] - 1; D.shape(rr(0, (top + bot) / 2, 6, bot - top, 3), { color: tc, shadow: 1.6, curve: true }); }
  if (has('ridge')) { // a raised middle ridge from the top to the point
    const top = rim(inner, 270)[1] - 1, bot = rim(inner, 90)[1] + 1;
    D.shape(pathOf([[-3.2, top], [3.2, top], [2.2, bot - 6], [0, bot], [-2.2, bot - 6]]), { color: tc, shadow: 1.5, decor: `<rect x="-3.2" y="${f(top)}" width="2" height="${f(bot - top)}" fill="${gl}" opacity="0.5"/>` });
  }
  if (has('corners')) for (const a of [212, 328]) { const p = rim(outer, a); const sx = p[0] < 0 ? -1 : 1; D.shape(pathOf([[p[0] - sx * 1, p[1] - 1], [p[0] - sx * 15, p[1] + 1], [p[0] - sx * 4, p[1] + 12]]), { color: tc, shadow: 1.5 }); }
  if (has('rimbands')) for (const a of [0, 90, 180, 270]) { const p = rim(outer, a + 45), q = rim(inner, a + 45); D.shape(ribbon([p, q], () => 3.4), { color: shade(tc, 0.85), shadow: 1.2 }); }
  if (has('horns')) { // caps on the crescent's two horns, and a knob in the middle of the bite
    const P = outer, [x0, , x1] = bbox(P); const tips = P.filter((p) => p[1] < -H * 0.25).sort((a, b) => a[1] - b[1]);
    const L = tips.filter((p) => p[0] < 0)[0], R = tips.filter((p) => p[0] > 0)[0];
    for (const p of [L, R]) if (p) D.shape(circ(p[0] * 0.92, p[1] + 3, 5.5), { color: tc, dome: true, shadow: 1.5 });
  }
  if (has('rimstuds') || has('studs')) {
    const big = has('rimstuds'), n = big ? Math.round(F.size[0] * F.size[1] / 360) + 6 : Math.round((F.size[0] + F.size[1]) / 8.5);
    P2(rimW ? rimW / 2 : 4, n).forEach(([x, y]) => stud(x, y, big ? 2.6 : 1.9));
  }
  if (has('studrings')) { // a targe's rings of brass studs, and the plain leather between
    for (const k of [0.82, 0.55]) ellPts(W * k, H * k, Math.round(22 * k)).forEach(([x, y]) => stud(x, y, 1.8, TRIMS.bronze));
  }
  if (has('knotwork')) for (const a of [45, 135, 225, 315]) { const r2 = W * 0.68, x = Math.cos(a * Math.PI / 180) * r2, y = Math.sin(a * Math.PI / 180) * r2; D.raw(`<g transform="translate(${f(x)} ${f(y)})">${stroke(circ(0, 0, 4.2), shade(mc, 0.55), 1.8, 0.7)}${stroke('M -4 -4 L 4 4 M -4 4 L 4 -4', shade(mc, 0.55), 1.6, 0.6)}</g>`); }
  if (has('hboss')) { // the legion shield's boss: a long bar across with a round middle
    D.shape(rr(0, cy, W * 1.3, 9, 4), { color: tc, shadow: 1.8 });
    D.shape(circ(0, cy, 9.5), { color: tc, dome: true, shadow: 2 });
  }
  if (has('longboss')) { D.shape(ell(0, cy, 7, 15), { color: tc, dome: true, shadow: 2 }); }
  if (has('knob')) { // a pot lid's handle: a loop on top (the bearer's hand is under the lid)
    D.shape(circ(0, 0, 7.5), { color: shade(TRIMS.iron, 0.9), dome: true, shadow: 2 });
    D.raw(`<path d="M -8 0 C -8 -9 8 -9 8 0" fill="none" stroke="${INK}" stroke-width="4" opacity="0.3" transform="translate(0 2)"/><path d="M -8 0 C -8 -9 8 -9 8 0" fill="none" stroke="#3A3540" stroke-width="3.4"/><path d="M -7 -1 C -7 -7 0 -8 0 -8" fill="none" stroke="#8A8F99" stroke-width="1.2"/>`);
    D.raw(stroke(pathOf(ellPts(W * 0.72, H * 0.72, 64)), light(mc, 1.3), 1.4, 0.5));
  }
  // bosses
  const bossR = has('bigboss') ? W * 0.42 : s.family === 'buckler' || s.family === 'lantern' ? W * 0.42 : W * 0.3;
  const boss = (c) => { D.shape(circ(0, 0, bossR + 2.5), { color: shade(c, 0.86), shadow: 2.4, sop: 0.32 }); D.shape(circ(0, 0, bossR), { color: c, dome: true, shadow: 0 }); };
  const bc = ['bronze', 'copper', 'iron', 'steel', 'gold'].includes(s.trim) ? trimC : s.rough ? '#8A5A33' : s.family === 'scutum' || s.family === 'oval' ? TRIMS.bronze : TRIMS.iron;
  if (has('gauntlet')) { // the lantern shield's gauntlet: its cuff comes out behind the buckler
    D.out.unshift(`<g>${shapeStr(D, rr(0, -H - 6, 22, 18, 6), shade(tc, 0.85), 2)}</g>`);
  }
  if (has('blade') || has('foot') || has('spikeboss') || has('bossspike')) { // a spike or blade forward, over the front edge
    const L = has('blade') ? h * 1.25 : has('foot') ? 12 : has('bossspike') ? H * 1.05 : H * 0.85, bw = has('blade') ? 6.5 : has('foot') ? 9 : 5;
    const y0 = has('foot') ? rim(outer, 90)[1] - 4 : 0;
    if (has('sideblades')) for (const sx of [-1, 1]) D.shape(pathOf([[sx * W * 0.6, H * 0.1], [sx * (W + 13), H * 0.55], [sx * W * 0.86, H * 0.42], [sx * W * 0.5, H * 0.4]]), { color: TRIMS.steel, shadow: 2, decor: `<rect x="${sx < 0 ? -60 : 0}" y="-60" width="60" height="120" fill="${shade(TRIMS.steel, 0.5)}" opacity="${sx < 0 ? 0 : 0.25}"/>` });
    D.shape(pathOf([[-bw / 2, y0], [bw / 2, y0], [bw * 0.3, y0 + L * 0.82], [0, y0 + L], [-bw * 0.3, y0 + L * 0.82]]), { color: TRIMS.steel, shadow: 2.4, decor: `<rect x="0" y="${f(y0)}" width="10" height="${f(L)}" fill="${shade(TRIMS.steel, 0.5)}" opacity="0.28"/><rect x="${f(-bw / 2 + 0.8)}" y="${f(y0)}" width="1.4" height="${f(L * 0.8)}" fill="#FFFFFF" opacity="0.6"/>` });
  }
  if (has('boss') || has('bigboss') || has('spikeboss') || has('bossspike') || (has('blade') && !has('boss'))) boss(bc);
  if (has('rimspikes')) { // spikes round the rim, pointing out
    const n = 8, Q = resample(outer, 8 * 10), nm = normals(Q);
    for (let i = 0; i < n; i++) { const p = Q[i * 10 + 5], d = nm[i * 10 + 5], t = [-d[1], d[0]]; D.shape(pathOf([[p[0] - t[0] * 4.2 - d[0] * 3, p[1] - t[1] * 4.2 - d[1] * 3], [p[0] + d[0] * 11, p[1] + d[1] * 11], [p[0] + t[0] * 4.2 - d[0] * 3, p[1] + t[1] * 4.2 - d[1] * 3]]), { color: TRIMS.steel, shadow: 1.6 }); }
    D.out.unshift(D.out.splice(D.out.length - n, n).join('\n')); // under the shield: only their points show past the rim
  }
  if (has('lamp')) { // a small lamp hung off the left side of the rim
    D.shape(rr(-W - 7, -2, 10, 13, 3), { color: '#3A3540', shadow: 2, decor: `<rect x="${f(-W - 10)}" y="-6" width="6" height="7" rx="2" fill="#FFD45A"/><rect x="${f(-W - 9.5)}" y="-5.5" width="2" height="3" fill="#FFF8D8"/>` });
  }
}
function shapeStr(D, d, c, sh) { const sid = D.id('s'); D.defs.push(`<path id="${sid}" d="${d}"/>`); return `<use href="#${sid}" transform="translate(0 ${sh})" fill="${INK}" opacity="0.28"/><use href="#${sid}" fill="url(#${D.grad(c, 'fill')})"/><use href="#${sid}" fill="url(#${D.grad(c, 'side')})"/>`; }

// ---------------------------------------------------------------- condition
function condition(D, s, F, P) {
  const { outer, inner, W, H, cy, mc, fieldC, bites, after, r } = P, c = s.condition;
  const wooden = ['planks', 'weave'].includes(MATERIALS[s.material].marks), metal = MATERIALS[s.material].metal;
  const edgeAt = (a) => rim(outer, a);
  if (c === 'dented') { // round dents (a dark scoop, lit on its lower right) and two dents knocked into the rim
    for (const [u, v, R] of [[-0.42, -0.3, 6.5], [0.3, 0.12, 5], [-0.12, 0.5, 4.2]]) {
      const x = u * W, y = cy + v * H;
      D.raw(`<path d="M ${f(x - R)} ${f(y)} A ${f(R)} ${f(R)} 0 0 1 ${f(x + R)} ${f(y)} A ${f(R)} ${f(R * 0.7)} 0 0 0 ${f(x - R)} ${f(y)} Z" fill="${INK}" opacity="0.32"/><path d="M ${f(x - R * 0.8)} ${f(y + R * 0.3)} A ${f(R)} ${f(R * 0.8)} 0 0 0 ${f(x + R * 0.8)} ${f(y + R * 0.3)}" fill="none" stroke="#FFFFFF" stroke-width="1.4" opacity="0.5"/>`);
    }
    for (const a of [200, 35]) { const p = edgeAt(a); bites.push(circ(p[0], p[1], 4)); }
  }
  if (c === 'cracked') { // a crack from the rim to past the middle, forking
    const p = edgeAt(232), pts = [p], n = 7; let [x, y] = p;
    for (let i = 1; i <= n; i++) { x = lerp(p[0], W * 0.28, i / n) + (i % 2 ? 3.4 : -3.4); y = lerp(p[1], cy + H * 0.3, i / n); pts.push([x, y]); }
    const fork = [pts[4], [pts[4][0] + W * 0.38, pts[4][1] - H * 0.12], [pts[4][0] + W * 0.6, pts[4][1] - H * 0.05]];
    D.raw(stroke(openPath(pts), INK, 2.8, 0.8) + stroke(openPath(fork), INK, 2, 0.7) + stroke(openPath(mv(pts, 1.4, 1.2)), '#FFFFFF', 1, 0.35));
    bites.push(pathOf([[p[0] - 5, p[1] - 3], [p[0] + 4, p[1] - 4], [pts[1][0], pts[1][1]]]));
  }
  if (c === 'splintered' || c === 'broken') { // jagged bites out of the edge; on wood, splinters left standing in them
    const set = c === 'broken' ? [] : [[205, 13], [330, 10], [95, 9]];
    for (const [a, R] of set) {
      const p = edgeAt(a), d = Math.hypot(p[0], p[1] - cy) || 1, u = [p[0] / d, (p[1] - cy) / d], t = [-u[1], u[0]];
      const jag = [[p[0] + t[0] * R + u[0] * 4, p[1] + t[1] * R + u[1] * 4]];
      for (let i = 1; i < 6; i++) { const k = R - (2 * R * i) / 6, dep = (i % 2 ? 0.95 : 0.45) * R; jag.push([p[0] + t[0] * k - u[0] * dep, p[1] + t[1] * k - u[1] * dep]); }
      jag.push([p[0] - t[0] * R + u[0] * 4, p[1] - t[1] * R + u[1] * 4]);
      bites.push(pathOf(jag));
      if (wooden) for (let i = 0; i < 2; i++) { const q = jag[1 + i * 2], L2 = 6 + i * 3; after.push(`<path d="${pathOf([[q[0] - t[0] * 1.8 - u[0] * 2, q[1] - t[1] * 1.8 - u[1] * 2], [q[0] + u[0] * L2 + t[0] * 1.5, q[1] + u[1] * L2 + t[1] * 1.5], [q[0] + t[0] * 1.8 - u[0] * 2, q[1] + t[1] * 1.8 - u[1] * 2]])}" fill="${light(mc, 1.12)}"/>`); }
    }
    if (c === 'broken') { // the lower right third gone, a jagged break across
      const A = edgeAt(352), B = edgeAt(112), pts = [A];
      for (let i = 1; i < 9; i++) { const t = i / 9; pts.push([lerp(A[0], B[0], t) + (i % 2 ? -1 : 1) * 4.5 - 6 * Math.sin(t * Math.PI), lerp(A[1], B[1], t) + (i % 2 ? 1 : -1) * 3 - 6 * Math.sin(t * Math.PI)]); }
      pts.push(B);
      const gone = [...pts, [B[0], B[1] + 80], [A[0] + 80, B[1] + 80], [A[0] + 80, A[1]]];
      bites.push(pathOf(gone));
      if (wooden) for (const i of [2, 5, 7]) { const q = pts[i], L2 = [0, 0, 8, 0, 0, 5, 0, 7][i]; after.push(`<path d="${pathOf([[q[0] - 2.2, q[1] - 1], [q[0] + L2 * 0.7, q[1] + L2 * 0.75], [q[0] + 1.6, q[1] - 2.2]])}" fill="${light(mc, 1.12)}"/>`); }
    }
  }
  if (c === 'arrows') { // three arrows stuck in the face, their shafts standing out forward
    for (const [u, v, a] of [[-0.45, -0.25, 12], [0.3, -0.05, -8], [-0.05, 0.42, 4]]) {
      const x = u * W, y = cy + v * H, L = 26, rad = (90 + a) * Math.PI / 180, ex = x + Math.cos(rad) * L, ey = y + Math.sin(rad) * L;
      D.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="2.6" fill="${INK}" opacity="0.45"/>`);
      D.raw(stroke(`M ${f(x + 1)} ${f(y + 2)} L ${f(ex + 1)} ${f(ey + 2)}`, INK, 2.6, 0.25) + stroke(`M ${f(x)} ${f(y)} L ${f(ex)} ${f(ey)}`, '#9A6A3C', 2.4) + stroke(`M ${f(x - 0.5)} ${f(y)} L ${f(ex - 0.5)} ${f(ey)}`, '#D9A877', 0.8, 0.8));
      const fx = Math.cos(rad), fy = Math.sin(rad), tx = -fy, ty = fx;
      for (const sd of [-1, 1]) D.shape(pathOf([[ex - fx * 9, ey - fy * 9], [ex + tx * sd * 4.2 - fx * 2, ey + ty * sd * 4.2 - fy * 2], [ex + tx * sd * 4.2 + fx * 1.5, ey + ty * sd * 4.2 + fy * 1.5], [ex, ey]]), { color: sd < 0 ? '#F2EDE2' : '#C64B42', shadow: 1.2, side: false });
    }
  }
  if (c === 'patched') { // a board (or a leather patch) nailed over a hole, at a slant
    const x = -W * 0.3, y = cy + H * 0.42, pc = metal ? '#93603A' : shade(mc, 0.82);
    D.shape(rr(0, 0, W * 0.62, H * 0.42, 2), { color: pc, shadow: 2.2, T: `translate(${f(x)} ${f(y)}) rotate(-14)`, decor: (metal ? stroke(rr(0, 0, W * 0.62 - 4, H * 0.42 - 4, 2), shade(pc, 0.55), 1.2, 0.7, ' stroke-dasharray="2.5 2.5"') : `<rect x="-40" y="-0.8" width="80" height="1.6" fill="${shade(pc, 0.6)}" opacity="0.7"/>`) + [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => `<circle cx="${f(a * (W * 0.31 - 3))}" cy="${f(b * (H * 0.21 - 3))}" r="1.4" fill="#59606C"/>`).join('') });
  }
  if (c === 'worn') { // scratches across the face (the chipped paint is drawn with the paint)
    for (const [u, v, a, L] of [[-0.3, -0.2, 28, 22], [0.2, 0.25, -35, 18], [0.35, -0.35, 15, 12]]) { const x = u * W, y = cy + v * H; D.raw(dash(x, y, a, L, INK, 1.4, 0.35) + dash(x + 2, y + 2.5, a, L * 0.85, INK, 1.1, 0.3) + dash(x + 0.5, y + 0.8, a, L, '#FFFFFF', 0.8, 0.4)); }
  }
}

// ---------------------------------------------------------------- the school touch: effects on the shield, never a recolour
const FX = { radiant: ['#FFE9A0', '#FFF8DA'], frost: ['#BFE9FF', '#F4FCFF'], fire: ['#FF8A2B', '#FFD45A'], storm: ['#FFE66B', '#FFFDF0'], water: ['#5FB8EA', '#D8F2FF'], dark: ['#2FBF71', '#B6FFC9'], occult: ['#C2306B', '#FF9BD0'], spirit: ['#3FC9B8', '#CFFFF6'], earth: ['#8C8378', '#C9C1B4'] };
function flameD(x, y, a, L, wd) { // a flame tongue standing out from (x, y) toward angle a
  const r = a * Math.PI / 180, ux = Math.cos(r), uy = Math.sin(r), tx = -uy, ty = ux;
  const P = (u, t) => [x + ux * u + tx * t, y + uy * u + ty * t];
  return `M ${P(0, -wd).map(f).join(' ')} C ${P(L * 0.4, -wd * 1.1).map(f).join(' ')} ${P(L * 0.6, -wd * 0.2).map(f).join(' ')} ${P(L, wd * 0.25).map(f).join(' ')} C ${P(L * 0.55, wd * 0.2).map(f).join(' ')} ${P(L * 0.3, wd * 1.1).map(f).join(' ')} ${P(0, wd).map(f).join(' ')} Z`;
}
// the outline starting at its rightmost point level with the middle, so Q[j] sits near angle j * 5 (90 = the front edge)
function fromRight(pts) { let bi = 0, bd = 1e9; pts.forEach((p, i) => { const a = Math.abs(Math.atan2(p[1], p[0])); if (p[0] > 0 && a < bd) { bd = a; bi = i; } }); return pts.slice(bi).concat(pts.slice(0, bi)); }
function schoolBack(D, s, outer, out) {
  const k = s.school; if (k === 'none') return;
  const [c1, c2] = FX[k], Q = resample(fromRight(outer), 72), nm = normals(Q);
  const push = (d, c, op = 1) => out.push(`<path d="${d}" fill="${c}" opacity="${op}"/>`);
  if (k === 'radiant') { // a ring of short rays standing round the shield, behind it
    for (let i = 0; i < 12; i++) { const p = Q[i * 6], n = nm[i * 6], t = [-n[1], n[0]], L = i % 2 ? 9 : 14; push(pathOf([[p[0] - t[0] * 4.5 - n[0] * 4, p[1] - t[1] * 4.5 - n[1] * 4], [p[0] + n[0] * L, p[1] + n[1] * L], [p[0] + t[0] * 4.5 - n[0] * 4, p[1] + t[1] * 4.5 - n[1] * 4]]), i % 2 ? c2 : c1); }
  }
  if (k === 'fire' || k === 'dark' || k === 'occult') { // tongues of flame licking up off the back edge
    const n = k === 'fire' ? 5 : 3, from = k === 'fire' ? 48 : 56;
    for (let i = 0; i < n; i++) { const j = (from + i * (k === 'fire' ? 5 : 8)) % 72, p = Q[j], a = Math.atan2(nm[j][1], nm[j][0]) * 180 / Math.PI - 18, L = 14 + (i % 2 ? 0 : 7); const wd = k === 'fire' ? 5.5 : 7.5, LL = k === 'fire' ? L : L * 0.8; push(flameD(p[0] - nm[j][0] * 4, p[1] - nm[j][1] * 4, a, LL, wd), c1); push(flameD(p[0] - nm[j][0] * 3, p[1] - nm[j][1] * 3, a, LL * 0.62, wd * 0.55), c2); }
  }
}
function schoolFront(D, s, F, P) {
  const k = s.school; if (k === 'none') return;
  const { outer, inner, W, H, cy, front, r } = P, [c1, c2] = FX[k], Q = resample(fromRight(outer), 72), nm = normals(Q);
  const fieldClip = D.clipOf(pathOf(outer));
  const inside = (x) => front.push(`<g clip-path="url(#${fieldClip})">${x}</g>`);
  const solid = (d, c, sh = 1.5) => { const sid = D.id('s'); D.defs.push(`<path id="${sid}" d="${d}"/>`); front.push(`<use href="#${sid}" transform="translate(0 ${sh})" fill="${INK}" opacity="0.25"/><use href="#${sid}" fill="url(#${D.grad(c, 'fill')})"/>`); };
  if (k === 'radiant') { // light along the inside of the rim and a few sparkles on the face
    inside(stroke(pathOf(inner), c2, 5, 0.55) + stroke(pathOf(inner), '#FFFFFF', 1.6, 0.8));
    for (const [u, v, R] of [[-0.5, -0.45, 6], [0.48, 0.3, 4.5], [-0.15, 0.6, 3.5]]) solid(pathOf(star(u * W, cy + v * H, R, R * 0.28, 4, -90)), '#FFF8DA', 0.8);
  }
  if (k === 'frost') { // rime: a white film round the edge inside, and clusters of ice crystals standing out of the rim
    inside(stroke(pathOf(outer), '#F4FCFF', 9, 0.55) + stroke(pathOf(outer), '#FFFFFF', 3, 0.7));
    for (const [j, n] of [[44, 3], [6, 2], [22, 2]]) for (let i = 0; i < n; i++) { const q = (j + i * 2) % 72, p = Q[q], d = rot([nm[q]], (i - 1) * 24)[0], t = [-d[1], d[0]], L = 9 + (i === 1 ? 6 : 0) + r() * 3; solid(pathOf([[p[0] - t[0] * 3.4 - d[0] * 4, p[1] - t[1] * 3.4 - d[1] * 4], [p[0] + d[0] * L * 0.75 - t[0] * 2.2, p[1] + d[1] * L * 0.75 - t[1] * 2.2], [p[0] + d[0] * L, p[1] + d[1] * L], [p[0] + t[0] * 3.4 - d[0] * 4, p[1] + t[1] * 3.4 - d[1] * 4]]), i % 2 ? '#DDF5FF' : '#A9DDF7', 1.2); }
    for (const [u, v] of [[-0.35, 0.05], [0.4, -0.35]]) inside(`<g transform="translate(${f(u * W)} ${f(cy + v * H)})">${stroke('M -5 0 L 5 0 M -2.5 -4.3 L 2.5 4.3 M -2.5 4.3 L 2.5 -4.3', '#FFFFFF', 1.6, 0.85)}</g>`);
  }
  if (k === 'fire') { // scorched: charred edges inside, glowing embers on the face
    inside(stroke(pathOf(outer), '#2B1A14', 12, 0.38) + stroke(pathOf(outer), '#FF8A2B', 2.2, 0.55));
    for (const [u, v, R] of [[-0.3, -0.5, 2.6], [0.45, -0.1, 2], [0.05, 0.45, 2.4], [-0.55, 0.2, 1.8]]) front.push(`<circle cx="${f(u * W)}" cy="${f(cy + v * H)}" r="${R + 1.6}" fill="#FF8A2B" opacity="0.55"/><circle cx="${f(u * W)}" cy="${f(cy + v * H)}" r="${R}" fill="#FFE27A"/>`);
  }
  if (k === 'storm') { // sparks jumping along the rim
    for (const j of [8, 30, 54]) { const pts = []; for (let i = 0; i < 6; i++) { const q = (j + i) % 72; pts.push([Q[q][0] + nm[q][0] * (i % 2 ? 7 : 2), Q[q][1] + nm[q][1] * (i % 2 ? 7 : 2)]); } front.push(stroke(openPath(pts), c1, 3.6, 1) + stroke(openPath(pts), c2, 1.4, 1)); }
    for (const [u, v] of [[0.3, -0.4], [-0.4, 0.4]]) solid(pathOf(star(u * W, cy + v * H, 5, 1.6, 4, -90)), c1, 0.8);
  }
  if (k === 'water') { // wet: a sheen across the face, drops beading at the front edge and one falling
    inside(`<path d="M ${f(-W * 1.2)} ${f(cy - H * 0.1)} C ${f(-W * 0.4)} ${f(cy - H * 0.35)} ${f(W * 0.2)} ${f(cy + H * 0.05)} ${f(W * 1.2)} ${f(cy - H * 0.2)} L ${f(W * 1.2)} ${f(cy - H * 0.05)} C ${f(W * 0.2)} ${f(cy + H * 0.2)} ${f(-W * 0.4)} ${f(cy - H * 0.18)} ${f(-W * 1.2)} ${f(cy + H * 0.05)} Z" fill="#D8F2FF" opacity="0.35"/>`);
    for (const [j, L] of [[14, 9], [18, 13], [24, 8], [33, 10]]) { const p = Q[j]; solid(`M ${f(p[0] - 3.4)} ${f(p[1] - 1)} C ${f(p[0] - 3.4)} ${f(p[1] + 3)} ${f(p[0] - 1)} ${f(p[1] + L - 3)} ${f(p[0])} ${f(p[1] + L)} C ${f(p[0] + 1)} ${f(p[1] + L - 3)} ${f(p[0] + 3.4)} ${f(p[1] + 3)} ${f(p[0] + 3.4)} ${f(p[1] - 1)} Z`, '#5FB8EA', 1); front.push(`<circle cx="${f(p[0] - 1)}" cy="${f(p[1] + L * 0.45)}" r="0.9" fill="#FFFFFF"/>`); }
    const p = Q[19]; solid(`M ${f(p[0] + 2)} ${f(p[1] + 19)} C ${f(p[0] - 1)} ${f(p[1] + 23)} ${f(p[0] - 1)} ${f(p[1] + 27)} ${f(p[0] + 2)} ${f(p[1] + 27)} C ${f(p[0] + 5)} ${f(p[1] + 27)} ${f(p[0] + 5)} ${f(p[1] + 23)} ${f(p[0] + 2)} ${f(p[1] + 19)} Z`, '#5FB8EA', 1);
  }
  if (k === 'dark') { // soul fire: green cracks glowing through the face, and wisps
    const pts = [[-W * 0.5, cy - H * 0.4], [-W * 0.2, cy - H * 0.15], [-W * 0.3, cy + H * 0.1], [W * 0.05, cy + H * 0.35]];
    inside(stroke(openPath(pts), c1, 5, 0.5) + stroke(openPath(pts), c2, 1.8, 1) + stroke(openPath([pts[1], [W * 0.3, cy - H * 0.25], [W * 0.45, cy - H * 0.1]]), c2, 1.5, 0.9));
    for (const [u, v, R] of [[0.4, 0.4, 2.4], [-0.5, 0.3, 1.8]]) front.push(`<circle cx="${f(u * W)}" cy="${f(cy + v * H)}" r="${R + 1.5}" fill="${c1}" opacity="0.6"/><circle cx="${f(u * W)}" cy="${f(cy + v * H)}" r="${R}" fill="${c2}"/>`);
  }
  if (k === 'occult') { // a glowing sigil on the face: a ring and a triangle
    const R = Math.min(W, H) * 0.62, tri = star(0, cy, R * 0.92, R * 0.92, 3, -90).filter((_, i) => i % 2 === 0);
    const sig = circ(0, cy, R) + ' ' + pathOf(tri);
    inside(stroke(sig, c1, 4.6, 0.55) + stroke(sig, c2, 1.6, 1));
  }
  if (k === 'spirit') { // feathers hung on cords from the front edge
    for (const [j, a] of [[15, 8], [21, -6]]) { const p = Q[j], x = p[0], y = p[1]; front.push(stroke(`M ${f(x)} ${f(y - 3)} L ${f(x + a * 0.3)} ${f(y + 6)}`, '#5B3B22', 1.4)); solid(circ(x + a * 0.3, y + 6, 2.2), '#3FC9B8', 1); solid(`M ${f(x + a * 0.3)} ${f(y + 8)} C ${f(x + a * 0.3 + 5)} ${f(y + 12)} ${f(x + a * 0.6 + 4)} ${f(y + 22)} ${f(x + a * 0.8)} ${f(y + 27)} C ${f(x + a * 0.6 - 4)} ${f(y + 22)} ${f(x + a * 0.3 - 5)} ${f(y + 12)} ${f(x + a * 0.3)} ${f(y + 8)} Z`, j === 15 ? '#F2EDE2' : '#6B4A33', 1.2); }
    inside(stroke(pathOf(inner), c1, 3, 0.35));
  }
  if (k === 'earth') { // stone grown over the rim: a few rock plates on the edge, and a crack
    for (const [j, R] of [[46, 8], [52, 6], [4, 7], [28, 6.5]]) { const p = Q[j], n = nm[j]; solid(blob(Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + j; return [p[0] + n[0] * 2 + Math.cos(a) * R * (0.8 + ((i * 5 + j) % 4) * 0.12), p[1] + n[1] * 2 + Math.sin(a) * R * 0.8]; }), 0.6), j % 2 ? '#9C9387' : '#7F776C', 1.8); }
    inside(stroke(openPath([[-W * 0.6, cy - H * 0.55], [-W * 0.4, cy - H * 0.3], [-W * 0.45, cy - H * 0.1]]), '#4A433C', 2, 0.6));
  }
}

// ---------------------------------------------------------------- hand guards (no shield: the fist is the piece)
// local frame: the fist at 0,0 (24 x 21, as the folk hand), the forearm behind it (-y)
const GUARD_MATS = { linen: '#E7DCC6', leather: '#93603A', bronze: '#C98A3E', iron: '#858E9C', steel: '#C3CAD5', gold: '#F2B53A', bone: '#E8DEC4' };
function guardParts(s, prefix) {
  const D = new Draw(prefix), g = s.grade, mc = GUARD_MATS[s.material] || GUARD_MATS.steel, tc = TRIMS[s.trim] || mc, has = (k) => s.decor.includes(k);
  const skin = s.skin || '#F0C9A4';
  const fist = (c, dec = '') => D.shape(rr(0, 0, 24, 21, 8), { color: c, shadow: 3, decor: dec });
  let sil;
  if (g === 0) { // wraps: cloth bound round the fist and the wrist
    fist(mc, [-7, -1.5, 4, 9.5].map((y) => `<rect x="-14" y="${y + 1.6}" width="28" height="1.3" fill="${shade(mc, 0.55)}" opacity="0.75" transform="rotate(-12 0 ${y})"/>`).join('') + `<rect x="-3" y="-12" width="6" height="26" fill="${shade(mc, 0.8)}" transform="rotate(30)"/>`);
    sil = rr(0, -6, 26, 40, 8);
  } else if (g === 1) { // a leather bracer laced over the forearm, a strap over the knuckles
    D.shape(rr(0, -20, 26, 24, 6), { color: mc, shadow: 2, decor: `${[-27, -21, -15].map((y) => stroke(`M -4 ${y - 2} L 4 ${y + 2} M 4 ${y - 2} L -4 ${y + 2}`, '#E9D3A8', 1.3, 0.9)).join('')}<rect x="-13" y="-10" width="26" height="2.5" fill="${shade(mc, 0.6)}" opacity="0.6"/><rect x="-13" y="-31" width="26" height="2.5" fill="${shade(mc, 0.6)}" opacity="0.6"/>` });
    fist(skin, `<rect x="-14" y="1" width="28" height="6" fill="${mc}"/><rect x="-14" y="6" width="28" height="1" fill="${shade(mc, 0.6)}"/>`);
    if (has('spikes') || has('studs')) [-6, 0, 6].forEach((x) => D.shape(circ(x, 4, 1.9), { color: TRIMS.steel, dome: true, shadow: 1 }));
    sil = rr(0, -10, 28, 44, 8);
  } else { // a plate gauntlet: a flared cuff and a plated fist (the parrying one: a bigger cuff with a catching hook forward)
    const big = g >= 3, cw2 = big ? 21 : 16, yb = big ? -22 : -19, cuff = `M -11 -6 L 11 -6 L ${cw2} ${yb + 2} Q ${cw2} ${yb - 1} ${cw2 - 3} ${yb - 1} L ${-cw2 + 3} ${yb - 1} Q ${-cw2} ${yb - 1} ${-cw2} ${yb + 2} Z`;
    D.shape(cuff, { color: mc, shadow: 2.4, decor: `<rect x="-30" y="${yb - 1}" width="60" height="3.2" fill="${tc}"/>` + metalMarks(mc, s.material, [-cw2, yb, cw2, -6]) });
    if (big) D.shape(pathOf([[12, -12], [20, -4], [26, 14], [23, 22], [20, 14], [14, 0], [9, -6]]), { color: tc, shadow: 2 }); // the hook for catching a blade
    D.shape(rr(0, 0, 26, 23, 7), { color: mc, shadow: 3, decor: [-3, 3, 8].map((y) => `<rect x="-14" y="${y}" width="28" height="1.4" fill="${shade(mc, 0.55)}" opacity="0.6"/><rect x="-14" y="${y + 1.4}" width="28" height="0.9" fill="#FFFFFF" opacity="0.45"/>`).join('') + `<rect x="-13" y="-11" width="26" height="4" fill="${tc}"/>` + metalMarks(mc, s.material, [-13, -11, 13, 11]) });
    if (has('spikes') || big) [-7, 0, 7].forEach((x) => D.shape(pathOf([[x - 2.6, 7], [x, 16], [x + 2.6, 7]]), { color: tc, shadow: 1.2 }));
    sil = big ? rr(0, -4, 46, 40, 10) : rr(0, -6, 34, 32, 8);
  }
  return { defs: D.defs.join('\n'), body: D.out.join('\n'), sil, guard: true, size: FAMILIES.guard.size, spec: s };
}

// ---------------------------------------------------------------- a shield alone (a 220-box SVG, the shield fills it)
export function shieldSvg(specIn, o = {}) {
  const P = shieldParts(specIn, o.prefix || 'sh');
  const [w, h] = P.size, sc = o.scale || Math.min(2.2, 150 / Math.max(w, h)) * (P.spec.school !== 'none' || P.spec.condition === 'arrows' ? 0.84 : 1);
  const T = `translate(100 ${P.guard ? 110 : 100}) scale(${f(sc * 100) / 100})`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- SHIELD (round 24, lane a24-shields; made by js/gear-shields.js, do not edit by hand): ${shieldName(specIn)}. No outline in the file. Front = +y. -->\n<defs>\n${P.defs}\n</defs>\n<g id="sprite">\n<g id="arm-l" data-pivot="100 60" transform="${T}">\n${P.body}\n</g>\n</g>\n</svg>\n`;
}

// ---------------------------------------------------------------- on a figure
// where the left fist is on each folk build (js/folk.js bodyOf: hl, and the figure's scale for that build)
const HANDS = { average: [49, 148, 6], skinny: [51, 141, 8], fat: [26, 148, 14], brute: [27, 161, 10], feminine: [41, 138, 14], old: [58, 140, 16], young: [56, 144, 8] };
// put the shield on the left forearm of a figure written like js/folk.js's (parts #body, #arm-l, #arm-r): the shield
// covers the hand; its contact shadow falls on the body. build: the folk build (for where the hand is).
export function holdShield(figSvg, specIn, build = 'average', o = {}) {
  const P = shieldParts(specIn, o.prefix || 'sh'), [hx2, hy, ha] = HANDS[build] || HANDS.average;
  const isG = !!P.guard;
  const big = build === 'brute' || build === 'fat' ? 1.12 : 1;
  // (kept inside the 220 box: a long shield on a low hand is lifted till its foot is at 206)
  const cyS = Math.min(hy + 6, 206 - P.size[1] / 2 * big - (P.spec.decor.includes('blade') ? 50 : 0));
  const T = isG ? `translate(${f(hx2)} ${f(hy)}) rotate(${ha}) scale(${f(big * 1.15 * (build === 'brute' ? 1.25 : build === 'fat' ? 1.08 : 1) * 100) / 100})` : `translate(${f(hx2 - 2)} ${f(cyS)}) scale(${big})`;
  // the shield's shadow on the body: its silhouette shifted down, clipped to the body's shapes
  const bodyStart = figSvg.indexOf('<g id="body"'), armL = figSvg.indexOf('<g id="arm-l"');
  const ids = [...new Set([...figSvg.slice(bodyStart, armL).matchAll(/<use href="#(s\d+)"(?![^>]*transform)/g)].map((m) => m[1]))];
  const clip = `${o.prefix || 'sh'}bodyclip`;
  let defs = P.defs + `\n<clipPath id="${clip}">${ids.map((i) => `<use href="#${i}"/>`).join('')}</clipPath>`;
  const shadow = `<g clip-path="url(#${clip})"><path d="${P.sil}" transform="translate(0 4) ${T}" fill="${INK}" opacity="0.3"${P.mask ? ` mask="url(#${P.mask})"` : ''}/></g>`;
  const piece = `<g transform="${T}"><!-- ${shieldName(specIn)} (round 24, lane a24-shields) -->\n${P.body}\n</g>`;
  // into #arm-l, after the fist: the shield hides the hand (a guard is drawn on the hand)
  const armR = figSvg.indexOf('<g id="arm-r"'), close = figSvg.lastIndexOf('</g>', armR);
  let out = figSvg.slice(0, close) + shadow + '\n' + piece + '\n' + figSvg.slice(close);
  if (isG) out = out.replace(/(<g id="arm-l"[^>]*>)/, '$1'); // (a guard sits over the bare fist, which it covers or wraps)
  return out.replace('</defs>', defs + '\n</defs>');
}
