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
//
// Round 25 (lane r25-guard), a redo after the designer's review of round 24 ("go back through everything and do it
// right"): the shading is the approved bearers' exactly (one hard dark step over the whole right half, rim included;
// no crescent of light inside the rim, no glint on the rim's top left, no dome highlights); every contact shadow stays
// on the shield (no shadow bits past its edge); emblems are flat paint; bolts round a rim are mirrored; the grand
// heater's corner caps are part of its rim; no arrows stuck in; one plain crack; the baked school touches are gone (an
// animated effect attaches at fxAnchor(spec, build), drawn by the casters lane); guards are redrawn and their arm goes
// under the body.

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
let PREC = 10; // (round 25: emblems are built where the field's half-width is 1, so they are written to a thousandth)
const f = (v) => String(Math.round(v * PREC) / PREC);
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
  leather:{ name: 'Leather', c: '#7A4E30', marks: 'leather' },
  bronze: { name: 'Bronze', c: '#C98A3E', marks: 'plain', metal: true },
  copper: { name: 'Copper', c: '#C66F45', marks: 'plain', metal: true },
  iron:   { name: 'Iron', c: '#858E9C', marks: 'plain', metal: true },
  steel:  { name: 'Steel', c: '#C3CAD5', marks: 'plain', metal: true },
  gold:   { name: 'Gold', c: '#F2B53A', marks: 'plain', metal: true },
  bone:   { name: 'Bone', c: '#E8DEC4', marks: 'bone' },
  shell:  { name: 'Turtle shell', c: '#7F8B4A', marks: 'scutes' },
  crystal:{ name: 'Crystal', c: '#9FD8E8', marks: 'facets' },
};
// the rim, boss and studs
export const TRIMS = { none: null, wood: '#8A5A33', leather: '#6E4528', rope: '#B4975F', bronze: '#C98A3E', copper: '#C66F45', iron: '#7D8796', steel: '#C3CAD5', gold: '#F2B53A', bone: '#E8DEC4' };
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
    looks: [{ material: 'wood', decor: ['rawhide', 'boss'], rough: 1.6 }, { material: 'wood', trim: 'iron', paint: true, decor: ['boss'] }, { material: 'wood', trim: 'iron', paint: true, emblem: 'cross', decor: ['boss', 'studs'] }, { material: 'wood', trim: 'steel', paint: true, emblem: 'sun', decor: ['bigboss', 'studs'] }] },
  targe:  { name: 'Targe', group: 'round', size: [62, 62], grades: G4, shape: (w, h) => ellPts(w / 2, h / 2), rim: [0, 3, 3, 3.5], // a Highland targe: dark leather, brass nails in rings, a brass boss
    looks: [{ material: 'leather', decor: ['nailring'], rough: 0.8 }, { material: 'leather', trim: 'leather', decor: ['nailring', 'bigboss'] }, { material: 'leather', trim: 'bronze', decor: ['targe', 'bigboss'] }, { material: 'leather', trim: 'bronze', decor: ['targe', 'bossspike'] }] },
  aspis:  { name: 'Great round', group: 'round', size: [78, 78], grades: ['plain', 'fine', 'grand'], shape: (w, h) => ellPts(w / 2, h / 2), rim: [5, 5.5, 5.5],
    looks: [{ material: 'wood', trim: 'wood', paint: true, decor: ['paintband'] }, { material: 'bronze', trim: 'bronze', paint: true, emblem: 'gyron', decor: ['boss'] }, { material: 'bronze', trim: 'bronze', paint: true, emblem: 'star', decor: ['rimstuds'] }] },
  heater: { name: 'Heater', group: 'pointed', size: [72, 84], grades: G4, shape: heaterPts, rim: [0, 5, 5, 6], at: -0.08,
    looks: [{ material: 'wood', decor: ['bands'], rough: 1.2 }, { material: 'wood', trim: 'iron', paint: true }, { material: 'wood', trim: 'steel', paint: true, emblem: 'chevron', decor: ['rimstuds'] }, { material: 'steel', trim: 'gold', paint: true, emblem: 'crown', decor: ['corners'] }] },
  kite:   { name: 'Kite', group: 'pointed', size: [56, 98], grades: G4, shape: kitePts, rim: [0, 4.5, 4.5, 5], at: 0.36, // (the emblem below the boss, which sits high: round 25)
    looks: [{ material: 'wood', decor: ['bands'], rough: 1.2 }, { material: 'wood', trim: 'iron', paint: true, decor: ['boss'] }, { material: 'wood', trim: 'steel', paint: true, emblem: 'lozenge', decor: ['boss', 'studs'] }, { material: 'steel', trim: 'gold', paint: true, emblem: 'cross', decor: ['studs'] }] },
  tower:  { name: 'Tower shield', group: 'tall', size: [64, 86], grades: G4, shape: (w, h, g) => rectPts(w, h, g ? 8 : 3, g, 'tower'), rim: [0, 4.5, 4.5, 5], curved: true,
    looks: [{ material: 'oak', decor: ['bands'], rough: 1.1 }, { material: 'wood', trim: 'iron', paint: true, decor: ['boss'] }, { material: 'wood', trim: 'steel', paint: true, emblem: 'pale', decor: ['boss', 'rimstuds'] }, { material: 'steel', trim: 'gold', paint: true, emblem: 'tower', decor: ['rimstuds'] }] },
  pavise: { name: 'Pavise', group: 'tall', size: [68, 94], grades: G4, shape: (w, h, g) => rectPts(w, h, 8, g, 'pavise'), rim: [0, 4, 4, 5],
    looks: [{ material: 'wood', decor: ['bands'], rough: 1 }, { material: 'wood', trim: 'wood', paint: true, decor: ['channel'] }, { material: 'wood', trim: 'iron', paint: true, emblem: 'cross', decor: ['channel', 'rimstuds'] }, { material: 'wood', trim: 'steel', paint: true, emblem: 'sun', decor: ['channel', 'rimstuds', 'foot'] }] },
  scutum: { name: 'Legion shield', group: 'tall', size: [60, 90], grades: ['plain', 'fine', 'grand'], shape: (w, h) => rectPts(w, h, 20, 1, 'scutum'), rim: [4, 4, 4.5], curved: true, at: -0.62, // (the wings above the boss)
    looks: [{ material: 'wood', trim: 'leather', paint: true, decor: ['hboss'] }, { material: 'wood', trim: 'bronze', paint: true, emblem: 'wings', decor: ['hboss'] }, { material: 'wood', trim: 'bronze', paint: true, emblem: 'wings', decor: ['hboss', 'rimstuds', 'paintband'] }] },
  oval:   { name: 'Long oval', group: 'tall', size: [52, 90], grades: ['plain', 'fine', 'grand'], shape: (w, h) => ellPts(w / 2, h / 2), rim: [3.5, 4, 4.5],
    looks: [{ material: 'wood', trim: 'leather', paint: true, decor: ['spine'] }, { material: 'wood', trim: 'bronze', paint: true, decor: ['spine', 'longboss', 'paintband'] }, { material: 'wood', trim: 'bronze', paint: true, decor: ['spine', 'longboss', 'paintband', 'rimstuds'] }] },
  pelta:  { name: 'Crescent shield', group: 'light', size: [66, 62], grades: ['plain', 'fine', 'grand'], shape: peltaPts, rim: [3.5, 4, 4.5], at: 0.12,
    looks: [{ material: 'wicker', trim: 'leather' }, { material: 'leather', trim: 'bronze', paint: true, emblem: 'roundel', decor: ['horns'] }, { material: 'bronze', trim: 'gold', paint: true, emblem: 'crescent', decor: ['horns', 'rimstuds'] }] },
  hide:   { name: 'Hide shield', group: 'light', size: [50, 94], grades: ['crude', 'plain', 'fine'], shape: (w, h, g) => (g ? lensPts(w, h) : ellPts(30, 30)), rim: [0, 0, 0],
    looks: [{ material: 'hide', decor: ['frame', 'lacing'], rough: 1.2 }, { material: 'hide', decor: ['stick', 'ladder'] }, { material: 'hide', decor: ['stick', 'ladder2', 'tufts'] }] },
  spiked: { name: 'Spiked shield', group: 'light', size: [62, 62], grades: ['plain', 'fine'], shape: (w, h) => ellPts(w / 2, h / 2), rim: [4, 4.5],
    looks: [{ material: 'oak', trim: 'iron', decor: ['rimspikes', 'boss'] }, { material: 'oak', trim: 'steel', decor: ['rimspikes', 'bossspike', 'studs'] }] },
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
  crescent:() => pathOf(crescentPts(0.66, 0.52, 0.3, 90)), // horns up (heraldry's crescent)
  moon:    () => pathOf(crescentPts(0.66, 0.52, 0.3, 0)),  // on its side, horns toward the shield's right (an increscent)
  star:    () => pathOf(star(0, 0.04, 0.72, 0.3, 5)),
  lozenge: () => pathOf([[0, -0.62], [0.36, 0], [0, 0.62], [-0.36, 0]]),
  skull:   () => 'M -0.42 -0.05 C -0.48 -0.55 -0.2 -0.72 0 -0.72 C 0.2 -0.72 0.48 -0.55 0.42 -0.05 C 0.4 0.14 0.3 0.2 0.26 0.24 L 0.24 0.44 L -0.24 0.44 L -0.26 0.24 C -0.3 0.2 -0.4 0.14 -0.42 -0.05 Z ' + `M -0.08 -0.16 A 0.15 0.15 0 1 0 -0.38 -0.16 A 0.15 0.15 0 1 0 -0.08 -0.16 Z M 0.38 -0.16 A 0.15 0.15 0 1 0 0.08 -0.16 A 0.15 0.15 0 1 0 0.38 -0.16 Z`,
  tree:    () => pathOf(Array.from({ length: 84 }, (_, i) => { const a = i / 84 * Math.PI * 2, r = 0.5 + 0.06 * Math.cos(7 * a); return [Math.cos(a) * r * 1.08, -0.2 + Math.sin(a) * r]; }).reverse()) + ' ' + pathOf([[-0.09, 0.2], [0.09, 0.2], [0.11, 0.52], [0.34, 0.7], [-0.34, 0.7], [-0.11, 0.52]]),
  flame:   () => [[0, -0.78, 0.36, 1.48], [-0.32, -0.34, 0.24, 1.04], [0.32, -0.34, 0.24, 1.04]].map(([x, y, wd, L]) => `M ${f(x)} ${f(y)} C ${f(x + wd * 0.5)} ${f(y + L * 0.3)} ${f(x + wd * 1.3)} ${f(y + L * 0.62)} ${f(x + wd * 0.8)} ${f(y + L * 0.86)} C ${f(x + wd * 0.5)} ${f(y + L)} ${f(x - wd * 0.5)} ${f(y + L)} ${f(x - wd * 0.8)} ${f(y + L * 0.86)} C ${f(x - wd * 1.3)} ${f(y + L * 0.62)} ${f(x - wd * 0.5)} ${f(y + L * 0.3)} ${f(x)} ${f(y)} Z`).join(' '),
  wave:    () => ribbon(Array.from({ length: 17 }, (_, i) => [-1.3 + i * 2.6 / 16, -0.22 + 0.16 * Math.sin(i / 16 * Math.PI * 4)]), () => 0.13) + ' ' + ribbon(Array.from({ length: 17 }, (_, i) => [-1.3 + i * 2.6 / 16, 0.26 + 0.16 * Math.sin(i / 16 * Math.PI * 4)]), () => 0.13),
  eye:     () => 'M -0.7 0 C -0.4 -0.42 0.4 -0.42 0.7 0 C 0.4 0.42 -0.4 0.42 -0.7 0 Z ' + `M 0.2 0 A 0.2 0.2 0 1 0 -0.2 0 A 0.2 0.2 0 1 0 0.2 0 Z`,
  bolt:    () => pathOf([[0.12, -0.78], [-0.36, 0.06], [-0.04, 0.06], [-0.16, 0.78], [0.36, -0.12], [0.04, -0.12], [0.22, -0.78]]),
  tower:   () => pathOf([[-0.42, 0.55], [-0.42, -0.36], [-0.5, -0.36], [-0.5, -0.66], [-0.3, -0.66], [-0.3, -0.5], [-0.1, -0.5], [-0.1, -0.66], [0.1, -0.66], [0.1, -0.5], [0.3, -0.5], [0.3, -0.66], [0.5, -0.66], [0.5, -0.36], [0.42, -0.36], [0.42, 0.55]]) + ` M 0.12 0.55 L 0.12 0.22 A 0.12 0.12 0 0 0 -0.12 0.22 L -0.12 0.55 Z`,
  crown:   () => pathOf([[-0.62, 0.46], [-0.62, 0.14], [-0.72, -0.4], [-0.34, -0.06], [0, -0.56], [0.34, -0.06], [0.72, -0.4], [0.62, 0.14], [0.62, 0.46]]) + ' ' + [[-0.72, -0.44], [0, -0.6], [0.72, -0.44]].map(([x, y]) => circ(x, y, 0.12)).join(' '), // one shape: a band with three points
  gyron:   () => [0, 90, 180, 270].map((a) => pathOf(rot([[0, 0], [3, 0], [3 * Math.cos(Math.PI / 4), 3 * Math.sin(Math.PI / 4)]], a))).join(' '), // eight wedges, every other one painted
  wings:   () => [-1, 1].map((s) => pathOf([[0.08 * s, -0.1], [0.75 * s, -0.55], [0.95 * s, -0.25], [0.8 * s, -0.22], [0.92 * s, 0.02], [0.72 * s, 0.02], [0.8 * s, 0.24], [0.08 * s, 0.12]])).join(' ') + ' ' + rr(0, 0.05, 0.12, 0.9, 0.06),
  flower:  () => circles4(),
  hand:    () => 'M -0.34 0.6 L -0.34 -0.1 L -0.5 -0.32 C -0.56 -0.42 -0.44 -0.5 -0.36 -0.42 L -0.26 -0.3 L -0.26 -0.62 C -0.26 -0.72 -0.12 -0.72 -0.12 -0.62 L -0.12 -0.34 L -0.08 -0.72 C -0.08 -0.82 0.06 -0.82 0.06 -0.72 L 0.06 -0.34 L 0.12 -0.66 C 0.12 -0.76 0.26 -0.76 0.26 -0.66 L 0.24 -0.3 L 0.3 -0.52 C 0.32 -0.62 0.44 -0.6 0.42 -0.5 L 0.34 0 L 0.34 0.6 Z',
  boar:    () => 'M -0.62 0.05 C -0.62 -0.3 -0.3 -0.45 0.1 -0.42 C 0.42 -0.4 0.62 -0.22 0.66 0.02 L 0.78 0.12 L 0.62 0.2 C 0.5 0.32 0.3 0.36 0.1 0.36 L 0.12 0.58 L -0.04 0.58 L -0.08 0.36 L -0.3 0.34 L -0.34 0.58 L -0.5 0.58 L -0.5 0.28 C -0.6 0.22 -0.62 0.14 -0.62 0.05 Z',
};
// a crescent: a disc of radius R with a disc of radius r bitten out, its middle d off toward angle a (degrees, 90 = up)
function crescentPts(R, r, d, a) {
  const u = Math.atan2(-Math.sin(a * Math.PI / 180), Math.cos(a * Math.PI / 180)), c = [Math.cos(u) * d, Math.sin(u) * d];
  const phi = Math.acos((R * R + d * d - r * r) / (2 * R * d)), psi = Math.acos((R * R - d * d - r * r) / (2 * d * r)), n = 48;
  const out = Array.from({ length: n + 1 }, (_, i) => { const t = u + phi + (2 * Math.PI - 2 * phi) * i / n; return [Math.cos(t) * R, Math.sin(t) * R]; });
  const ins = Array.from({ length: n + 1 }, (_, i) => { const t = u + (2 * Math.PI - psi) - (2 * Math.PI - 2 * psi) * i / n; return [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]; });
  return cw([...out, ...ins.slice(1, -1)]);
}
function circles4() { return [[0, -0.36], [0.36, 0], [0, 0.36], [-0.36, 0]].map(([x, y]) => circ(x, y, 0.3)).join(' ') + ' ' + circ(0, 0, 0.26); }
function rectP(cx, cy, w, h) { return [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]]; }
export const EMBLEMS = Object.fromEntries(Object.keys(E).filter((k) => k !== 'flameOld').map((k) => [k, { name: k[0].toUpperCase() + k.slice(1) }]));
const EVENODD = new Set(['skull', 'eye', 'tower', 'quarter']);

export const DECOR = { nailring: 'a ring of brass nails', targe: 'rings and spokes of brass nails', paintband: 'a painted band inside the rim', rawhide: 'a rawhide edge', boss: 'a round boss', bigboss: 'a big boss', spikeboss: 'a boss with a spike forward', bossspike: 'a boss with a long spike', studs: 'studs round the rim', rimstuds: 'big rivets on the rim', studrings: 'rings of brass studs', knotwork: 'tooled knotwork', bands: 'iron bands across', ridge: 'a raised middle ridge', corners: 'metal corner caps', channel: 'a raised channel', foot: 'a spiked foot', hboss: 'a long cross boss', spine: 'a long spine', longboss: 'a long boss', rimbands: 'rim bands', horns: 'horn caps', rimspikes: 'spikes round the rim', blade: 'a forward blade', sideblades: 'side blades', gauntlet: 'a built-in gauntlet', lamp: 'a small lamp', knob: 'a lid knob', crossbar: 'a cross board', nails: 'nails', cleats: 'cleats', zbrace: 'a Z brace', hinges: 'hinges', ring: 'a ring pull', lashing: 'lashing', frame: 'a stick frame', lacing: 'lacing', stick: 'a stick', ladder: 'a laced ladder', ladder2: 'a double ladder', tufts: 'fur tufts' };
export const CONDITIONS = { pristine: 'As new', worn: 'Chipped paint', dented: 'Dented', cracked: 'Cracked', splintered: 'Splintered', patched: 'Patched', broken: 'Half broken' }; // (round 25: no arrows stuck in, the designer: "Should not have in general")
// a school's touch is an animated effect drawn by the casters lane at fxAnchor(spec, build); nothing is baked into the art
export const SCHOOLS = { none: 'None', radiant: 'Holy glow', frost: 'Frost rime', fire: 'Fire scorch', storm: 'Storm sparks', water: 'Water drips', dark: 'Soul fire', occult: 'Demon sigil', spirit: 'Spirit feathers', earth: 'Stone crust' };

// ---------------------------------------------------------------- the drawing builder (lib.py's Sprite, ids prefixed)
// Round 25 (lane r25-guard): every contact shadow is clipped to what lies under it (D.under: the shield's own face), so
// nothing casts a shadow out past the shield's edge (the designer's "small weird bits of shading"); no dome gradients,
// no glints (the approved bosses are plain discs).
class Draw {
  constructor(p) { this.p = p; this.defs = []; this.out = []; this.n = 0; this.cache = new Map(); this.under = null; }
  id(k = 'i') { return `${this.p}${k}${++this.n}`; }
  grad(c, kind) {
    const key = c + kind; if (this.cache.has(key)) return this.cache.get(key);
    const i = this.id('g');
    if (kind === 'fill') this.defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${light(c, 1.1)}"/><stop offset="1" stop-color="${shade(c, 0.86)}"/></linearGradient>`);
    else if (kind === 'side') { const dk = shade(c, 0.45, 1.1); this.defs.push(`<linearGradient id="${i}" x1="0.45" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="1" stop-color="${dk}" stop-opacity="0.42"/></linearGradient>`); }
    this.cache.set(key, i); return i;
  }
  // a shape: soft fill, darker right side, a contact shadow under it (clipped to o.on, default the shield's face), decor
  // clipped inside it; o.clip: the whole shape clipped (a part that lies on the face and must not pass its edge)
  shape(d, o = {}) {
    const { color = null, fill = null, shadow = 0, sop = 0.28, side = true, decor = '', T = '', rule = null, clip = null } = o;
    const on = o.on === undefined ? this.under : o.on;
    const sid = this.id('s'), tr = T ? ` transform="${T}"` : '', fr = rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : '';
    this.defs.push(`<path id="${sid}" d="${d}"${fr}/>`);
    let s = clip ? `<g clip-path="url(#${clip})">` : '';
    if (shadow) { const sh = `<use href="#${sid}" transform="translate(0 ${shadow})${T ? ' ' + T : ''}" fill="${INK}" opacity="${sop}"/>`; s += on ? `<g clip-path="url(#${on})">${sh}</g>` : sh; }
    s += `<use href="#${sid}"${tr} fill="${fill || `url(#${this.grad(color, 'fill')})`}"/>`;
    if (side && color) s += `<use href="#${sid}"${tr} fill="url(#${this.grad(color, 'side')})"/>`;
    if (decor) { const c = this.id('c'); this.defs.push(`<clipPath id="${c}"><use href="#${sid}"${tr}/></clipPath>`); s += `<g clip-path="url(#${c})">${T ? `<g transform="${T}">${decor}</g>` : decor}</g>`; }
    if (clip) s += '</g>';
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

// ---------------------------------------------------------------- symmetric spots round an outline
// n spots down the right half of a closed clockwise outline (from its top middle round to its bottom middle), evenly
// spaced, and their mirror images on the left: bolts round a rim are always symmetric (the designer on the fine kite:
// "Bolts on perimeter should be symmetrical"). ends: also one on the top middle and one on the bottom middle.
function symSpots(pts, n, ends = false) {
  const P = resample(pts, 360);
  let top = 0, bot = 0;
  P.forEach((p, i) => { if (p[1] < 0 && Math.abs(p[0]) < Math.abs(P[top][0]) + (p[1] < P[top][1] ? 0.6 : -0.6)) top = i; if (p[1] > 0 && Math.abs(p[0]) < Math.abs(P[bot][0]) + (p[1] > P[bot][1] ? 0.6 : -0.6)) bot = i; });
  // walk from the top middle (going right: the outline is clockwise on screen) to the bottom middle
  const chain = []; for (let i = top; ; i = (i + 1) % P.length) { chain.push(P[i]); if (i === bot || chain.length > P.length) break; }
  const seg = chain.map((p, i) => (i ? Math.hypot(p[0] - chain[i - 1][0], p[1] - chain[i - 1][1]) : 0)), L = seg.reduce((a, b) => a + b, 0);
  const at = (d) => { let acc = 0; for (let i = 1; i < chain.length; i++) { if (acc + seg[i] >= d) { const t = (d - acc) / seg[i]; return [lerp(chain[i - 1][0], chain[i][0], t), lerp(chain[i - 1][1], chain[i][1], t)]; } acc += seg[i]; } return chain[chain.length - 1]; };
  // with a top spot, the gaps stay even all the way round: n down each side, none on the bottom point
  const right = Array.from({ length: n }, (_, i) => at(ends ? L * (i + 1) / (n + 0.5) : L * (i + 0.5) / n)).map(([x, y]) => [Math.abs(x), y]);
  const out = [...right, ...right.map(([x, y]) => [-x, y])];
  if (ends) out.push([0, chain[0][1]]);
  return out;
}
// the outline pulled in by k along its normals (for measuring the field, and the line rim studs sit on)
const inset = (pts, k, n = 200) => { const P = resample(pts, n), nm = normals(P); return P.map((p, i) => [p[0] - nm[i][0] * k, p[1] - nm[i][1] * k]); };

// ---------------------------------------------------------------- drawing a shield in its own frame
// returns { defs, body, sil (the outline path, for a shadow), size: [w, h], boss: [x, y] (the middle of its face) }
// The look is the approved shield bearers' (art/heroes paladin, bulwark, tower): the shield's body in the rim's metal,
// the field painted flat inside it, then ONE hard dark step over the whole right half (rim, field and painted emblem
// alike), and raised parts (boss, studs, bands) on top, each a soft top-left fill with a darker right side. No line
// highlights, no glints, no crescent of light inside the rim (all three were in round 24 and the designer named them).
export function shieldParts(specIn, prefix = 'sh') {
  const s = normalShield(specIn), F = FAMILIES[s.family];
  if (F.guard) return guardParts(s, prefix);
  const D = new Draw(prefix), g = s.grade, [w, h] = F.size, M = MATERIALS[s.material], mc = M.c;
  const trimC = TRIMS[s.trim] || null;
  let outer = F.shape(w, h, g);
  if (s.rough) outer = wobble(resample(outer, 140), s.rough, s.seed);
  const rimW = trimC ? (F.rim[g] ?? 0) || 4 : 0;
  const inner = rimW ? inset(outer, rimW) : outer;
  const sil = pathOf(outer);
  const [bx0, by0, bx1, by1] = bbox(inner), W = (bx1 - bx0) / 2, H = (by1 - by0) / 2, cy = (by0 + by1) / 2;
  const fieldC = s.paint || (M.metal && trimC ? shade(mc, 0.94) : mc);
  const r = rng(s.seed * 31 + 5);
  const bites = [], after = [];
  D.under = D.clipOf(sil);

  // ---- the painted face: everything flat on the surface, under the one hard step
  let face = `<path d="${sil}" fill="url(#${D.grad(fieldC, 'fill')})"/>`;
  if (!s.paint) face += materialMarks(s, M, fieldC, inner, bbox(outer), r);
  if (s.decor.includes('channel')) { // the pavise's raised channel: a lighter strip down the middle, dark seams at its edges
    const x = W * 0.24; face += `<rect x="${f(-x)}" y="-80" width="${f(2 * x)}" height="160" fill="${light(fieldC, 1.12)}"/>` + [-x, x].map((xx) => `<rect x="${f(xx - 0.7)}" y="-80" width="1.4" height="160" fill="${shade(fieldC, 0.5)}" opacity="0.55"/>`).join('');
  }
  if (s.decor.includes('paintband') && s.paint2) face += stroke(pathOf(inset(outer, rimW + 5.5)), s.paint2, 4);
  face += emblem(s, F, W, H, cy, s.decor.includes('channel') ? W * 0.42 : 0);
  face += surfaceMarks(s, outer, W, H, cy); // dents, a crack, scratches: on the painted surface, under the raised parts
  if (s.paint) face += paintWear(s, mc, inner, r);
  if (rimW) face += `<path d="${sil}" fill="none" stroke="url(#${D.grad(trimC, 'fill')})" stroke-width="${f(rimW * 2)}"/>`;
  if (s.decor.includes('corners') && rimW) face += cornerCaps(outer, w, h, `url(#${D.grad(trimC, 'fill')})`); // part of the rim, one piece with it
  if (s.decor.includes('rawhide')) face += stroke(sil, '#E3CFA4', 7) + stroke(pathOf(inset(outer, 3.6)), shade('#E3CFA4', 0.6), 1.2, 0.5);
  face += `<rect x="0" y="${f(by0 - 30)}" width="${f(W + 40)}" height="${f(2 * H + 60)}" fill="${shade(fieldC, 0.45, 1.1)}" opacity="0.33"/>`;
  D.raw(`<g clip-path="url(#${D.under})">${face}</g>`);

  // ---- what stands on the face: bosses, studs, bands
  const boss = decorate(D, s, F, { outer, inner, W, H, cy, rimW, trimC, mc, w, h, r });
  // ---- condition: marks, and pieces gone (a mask)
  condition(D, s, F, { outer, inner, W, H, cy, mc, bites, after, r });

  let body = D.out.join('\n');
  const res = { defs: '', body, sil, size: [w, h], spec: s, boss, faceLine: [rim(inner, 180, boss), rim(inner, 0, boss)] };
  if (bites.length) {
    const m = D.id('m'), [x0, y0, x1, y1] = bbox(outer);
    D.defs.push(`<mask id="${m}" maskUnits="userSpaceOnUse" x="${f(x0 - 60)}" y="${f(y0 - 60)}" width="${f(x1 - x0 + 120)}" height="${f(y1 - y0 + 120)}"><rect x="${f(x0 - 60)}" y="${f(y0 - 60)}" width="${f(x1 - x0 + 120)}" height="${f(y1 - y0 + 120)}" fill="#fff"/>${bites.map((d) => `<path d="${d}" fill="#000"/>`).join('')}</mask>`);
    res.body = `<g mask="url(#${m})">${body}</g>` + after.join(''); res.mask = m;
  }
  res.defs = D.defs.join('\n');
  return res;
}
// the grand heater's corner caps: triangles of the rim's metal filling the two top corners (drawn into the rim)
function cornerCaps(outer, w, h, fill) {
  return [-1, 1].map((sx) => { const c = rim(outer, sx < 0 ? 212 : 328), [x, y] = c; return `<path d="${pathOf([[x - sx * 2, y - 2], [x - sx * 0.3 * w, y + 0.035 * h], [x - sx * 0.02 * w, y + 0.24 * h]])}" fill="${fill}"/>`; }).join('');
}

// the material's own marks, flat on the face (bb: its box). No light lines (the designer: "I don't know if I like the line
// highlight you've been putting on stuff"); metal is plain, its fill and the hard step are its whole shading.
function materialMarks(s, M, c, pts, bb, r) {
  const [x0, y0, x1, y1] = bb, dk = shade(c, 0.58);
  let o = '';
  if (M.marks === 'planks') { // boards running front to back (or across: s.planks 'h'), dark seams, a little long grain
    const across = s.planks === 'h', n = Math.max(3, Math.round((across ? y1 - y0 : x1 - x0) / 15)), step = (across ? y1 - y0 : x1 - x0) / n;
    for (let i = 1; i < n; i++) {
      const v = (across ? y0 : x0) + i * step + (r() - 0.5) * 2.4;
      o += across ? `<rect x="${f(x0 - 2)}" y="${f(v - 0.9)}" width="${f(x1 - x0 + 4)}" height="1.8" fill="${dk}" opacity="0.75"/>` : `<rect x="${f(v - 0.9)}" y="${f(y0 - 2)}" width="1.8" height="${f(y1 - y0 + 4)}" fill="${dk}" opacity="0.75"/>`;
    }
    for (let i = 0; i < n * 2; i++) { const gx = x0 + step * (i % n + 0.3 + r() * 0.4), gy = y0 + (y1 - y0) * (0.15 + r() * 0.7); o += across ? dash(x0 + (x1 - x0) * r(), y0 + step * (i % n + 0.5), 0, 6 + r() * 8, dk, 1.3, 0.3) : dash(gx, gy, 90, 6 + r() * 9, dk, 1.3, 0.3); }
  } else if (M.marks === 'weave') { // basket weave: rows of short rounded stitches, every other row offset
    const sp = 7;
    for (let y = y0 + 3, row = 0; y < y1; y += 5.5, row++) if (row % 2) for (let x = x0 + sp / 2; x < x1; x += sp) o += `<rect x="${f(x - 2.6)}" y="${f(y - 1.6)}" width="5.2" height="3.2" rx="1.6" fill="${dk}" opacity="0.4"/>`;
  } else if (M.marks === 'hide') { // cowhide: a few big soft patches
    for (let i = 0; i < 4; i++) { const cx = lerp(x0, x1, 0.15 + r() * 0.7), cy = lerp(y0, y1, 0.1 + r() * 0.8), rx = 6 + r() * 8; o += `<path d="${blob(ellPts(rx, rx * (0.8 + r() * 0.5), 9).map(([x, y], k) => [cx + x * (0.75 + 0.5 * ((k * 7 + i) % 3) / 2), cy + y]))}" fill="#6B4A33" opacity="0.88"/>`; }
  } else if (M.marks === 'bone') { // ribs of bone across the face, the gaps between them dark
    const n = 6, step = (y1 - y0) / n;
    for (let i = 1; i < n; i++) { const y = y0 + i * step; o += `<path d="M ${f(x0 - 2)} ${f(y + 2)} Q 0 ${f(y - 6)} ${f(x1 + 2)} ${f(y + 2)}" fill="none" stroke="${shade(c, 0.6)}" stroke-width="2.2" opacity="0.6"/>`; }
  } else if (M.marks === 'scutes') { // a turtle's plates: a row down the middle, four each side
    const cxs = [[0, -0.5], [0, -0.18], [0, 0.14], [0, 0.44], [-0.55, -0.32], [0.55, -0.32], [-0.58, 0.02], [0.58, 0.02], [-0.5, 0.34], [0.5, 0.34]];
    const W2 = (x1 - x0) / 2, H2 = (y1 - y0) / 2;
    for (const [u, v] of cxs) { const pts2 = Array.from({ length: 6 }, (_, k) => { const a = (k * 60 + 30) * Math.PI / 180; return [u * W2 + Math.cos(a) * W2 * 0.27, v * H2 + Math.sin(a) * H2 * 0.18]; }); o += `<path d="${pathOf(pts2)}" fill="${light(c, 1.15)}" opacity="0.5"/><path d="${pathOf(pts2)}" fill="none" stroke="${shade(c, 0.55)}" stroke-width="1.6" opacity="0.6"/>`; }
  } else if (M.marks === 'facets') { // two big flat facets meeting down the middle; no shine
    o += `<path d="${pathOf([[0, y0 - 2], [(x1 - x0) * 0.12, 0], [0, y1 + 2], [x0 - 2, y1 + 2], [x0 - 2, y0 - 2]])}" fill="${light(c, 1.1)}" opacity="0.6"/>`;
  }
  return o;
}
// chipped paint shows the bare material in patches (flat, like paint)
function paintWear(s, mc, pts, r) {
  if (!(s.condition === 'worn' || s.condition === 'broken' || s.condition === 'splintered')) return '';
  const [x0, y0, x1, y1] = bbox(pts); let o = '';
  for (let i = 0; i < 6; i++) { const cx = lerp(x0, x1, 0.1 + r() * 0.8), cy = lerp(y0, y1, 0.1 + r() * 0.8), R = 3 + r() * 5; o += `<path d="${pathOf(Array.from({ length: 7 }, (_, k) => { const a = k / 7 * Math.PI * 2; const rr2 = R * (0.6 + r() * 0.6); return [cx + Math.cos(a) * rr2 * 1.3, cy + Math.sin(a) * rr2]; }))}" fill="${mc}"/>`; }
  return o;
}
// the emblem: paint, flat on the face, no shadow under it (the designer: "the shading makes them seem like they're
// floating/tall extrusions. Less like paint"); the hard step over the right half splits it like the rest of the face
function emblem(s, F, W, H, cy, narrow = 0) {
  if (!s.emblem) return '';
  const full = s.emblem === 'quarter' || s.emblem === 'chief' || s.emblem === 'gyron';
  const k = narrow || Math.min(W, H * 0.9) * (full ? 1 : s.emblem === 'crown' ? 0.72 : 0.95), at = cy + (F.at || 0) * H * 0.6;
  PREC = 1000; const d = E[s.emblem](); PREC = 10; const ev = EVENODD.has(s.emblem) ? ' fill-rule="evenodd"' : '';
  return `<g transform="translate(0 ${f(at)}) scale(${f(k * 100) / 100})"><path d="${d}"${ev} fill="${s.paint2}"/></g>`;
}

// ---------------------------------------------------------------- what stands on the face: bosses, studs, bands
// Every part lying on the face is clipped to it and casts its shadow only on it. Returns the face's middle (the boss).
function decorate(D, s, F, P) {
  const { outer, inner, W, H, cy, rimW, trimC, mc, w, h } = P, has = (k) => s.decor.includes(k);
  const tc = trimC || TRIMS.iron;
  const on = (d, o = {}) => D.shape(d, { shadow: 1.2, sop: 0.25, ...o, clip: D.under });
  const stud = (x, y, rad = 2, c = tc) => on(circ(x, y, rad), { color: c, shadow: 0.9, sop: 0.3 });
  let bossAt = [0, cy];
  if (s.family === 'kite') bossAt = [0, -0.5 * h + w / 2 + 4]; // the bump at the kite's widest, high up (the designer: "Bump could maybe be a bit higher up")
  if (has('bands')) { // two iron straps across, nailed, lying on the face
    for (const t of [-0.42, 0.3]) { const y = cy + t * H, x0 = rim(outer, 180, [0, y])[0], x1 = rim(outer, 0, [0, y])[0];
      on(rr((x0 + x1) / 2, y, x1 - x0 + 2, 6.5, 1.5), { color: TRIMS.iron, decor: [x0 + 5, (x0 + x1) / 2, x1 - 5].map((x) => `<circle cx="${f(x)}" cy="${f(y)}" r="1.4" fill="${shade(TRIMS.iron, 0.55)}"/>`).join('') }); }
  }
  if (has('crossbar')) for (const y of [-14, h * 0.3]) { // the plank shield's two cross boards (the designer: "Brace only on top")
    on(rr(0, y, w, 9, 2), { color: shade(mc, 0.92), shadow: 1.6, decor: materialMarks({ ...s, planks: 'h' }, MATERIALS.wood, shade(mc, 0.92), [], [-w / 2 - 3, y - 4.5, w / 2 + 3, y + 4.5], rng(3 + y)) });
  }
  if (has('nails')) D.raw(`<g clip-path="url(#${D.under})">${[-w / 3, 0, w / 3].flatMap((x) => [-14, h * 0.3].map((y) => `<circle cx="${f(x)}" cy="${f(y)}" r="1.7" fill="#4A505B"/>`)).join('')}</g>`);
  if (has('cleats')) for (const x of [-W * 0.42, W * 0.42]) on(rr(x, 0, 8, h * 0.86, 3), { color: shade(mc, 0.9), shadow: 1.6, decor: `<rect x="${f(x - 1)}" y="-50" width="1.2" height="100" fill="${shade(mc, 0.6)}" opacity="0.5"/>` });
  if (has('zbrace')) { const t = 7, x0 = -w / 2 + 3, x1 = w / 2 - 3; for (const y of [-h * 0.32, h * 0.32]) on(rr(0, y, x1 - x0, t, 1.5), { color: shade(mc, 0.88), shadow: 1.4 }); on(ribbon([[x1 - 4, -h * 0.32], [x0 + 4, h * 0.32]], () => t / 2), { color: shade(mc, 0.88), shadow: 1.4 }); }
  if (has('hinges')) for (const y of [-h * 0.32, h * 0.32]) on(pathOf([[-w / 2, y - 3.4], [w * 0.1, y - 2.4], [w * 0.18, y], [w * 0.1, y + 2.4], [-w / 2, y + 3.4]]), { color: TRIMS.iron, shadow: 0.8, sop: 0.3, decor: [-w * 0.3, -w * 0.05].map((x) => `<circle cx="${f(x)}" cy="${f(y)}" r="1.3" fill="${shade(TRIMS.iron, 0.55)}"/>`).join('') });
  if (has('ring')) { D.raw(`<g clip-path="url(#${D.under})"><circle cx="${f(w * 0.3)}" cy="3" r="5" fill="none" stroke="${INK}" stroke-width="2.6" opacity="0.25"/></g><circle cx="${f(w * 0.3)}" cy="2" r="5" fill="none" stroke="${TRIMS.iron}" stroke-width="2.6"/>`); stud(w * 0.3, -3, 2, TRIMS.iron); }
  if (has('frame')) { D.shape(rr(0, 0, 4.5, h * 0.72, 2), { color: '#8A5A33', shadow: 1.2 }); D.shape(rr(0, -2, 60, 4.5, 2), { color: '#8A5A33', shadow: 1.2 }); }
  if (has('lacing')) D.raw(`<g clip-path="url(#${D.under})">${inset(outer, 3, 16).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="1.6" fill="#5B3B22"/>`).join('')}</g>`);
  if (has('stick')) D.shape(rr(0, 0, 5, h + 16, 2.5), { color: '#8A5A33', shadow: 1.2 });
  if (has('ladder') || has('ladder2')) { const n = 7, two = has('ladder2'), cols = two ? [-9, 9] : [0];
    for (const xc of cols) for (let i = 0; i < n; i++) { const y = -h * 0.36 + i * (h * 0.72) / (n - 1); on(rr(xc, y, two ? 9 : 16, 4.2, 1.5), { color: i % 2 ? '#5B3B22' : '#F4E6C8', shadow: 0.9 }); } }
  if (has('tufts')) for (const y of [-h / 2 - 6, h / 2 + 4]) D.shape(blob([[0, y - 6], [5, y - 2], [4, y + 5], [0, y + 7], [-4, y + 5], [-5, y - 2]]), { color: '#3A2D26', shadow: 1.2 });
  if (has('spine')) { const top = rim(inner, 270)[1], bot = rim(inner, 90)[1]; on(rr(0, (top + bot) / 2, 6, bot - top + 2, 2), { color: tc, shadow: 1.2 }); }
  if (has('ridge')) { const top = rim(inner, 270)[1] - 1, bot = rim(inner, 90)[1] + 1; on(pathOf([[-3.2, top], [3.2, top], [2.2, bot - 6], [0, bot], [-2.2, bot - 6]]), { color: tc, shadow: 1.2 }); }
  if (has('rimbands')) for (const a of [45, 135, 225, 315]) { const p = rim(outer, a), q = rim(inner, a), u = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(...u) || 1, e = [u[0] / L * 3, u[1] / L * 3]; on(ribbon([[p[0] - e[0], p[1] - e[1]], [q[0] + e[0], q[1] + e[1]]], () => 3.4), { color: shade(tc, 0.85) }); }
  if (has('horns')) { const tips = outer.filter((p) => p[1] < -H * 0.25).sort((a, b) => a[1] - b[1]);
    for (const p of [tips.filter((q) => q[0] < 0)[0], tips.filter((q) => q[0] > 0)[0]]) if (p) D.shape(circ(p[0] * 0.92, p[1] + 3, 5.5), { color: tc, shadow: 1.2 }); }
  if (has('rimstuds') || has('studs')) { // bolts round the rim, mirrored (symmetric) and on the rim's middle line
    const big = has('rimstuds'), n = big ? Math.round((F.size[0] + F.size[1]) / 22) + 2 : Math.round((F.size[0] + F.size[1]) / 17);
    symSpots(inset(outer, rimW ? rimW / 2 : 4.5), n, s.family !== 'pelta').forEach(([x, y]) => stud(x, y, big ? 2.4 : 1.8));
  }
  if (has('nailring') || has('targe')) { // the targe: a ring of brass nails inside the edge (and the fine one: rings and spokes of them)
    const R = (k, n) => ellPts(W * k, H * k, n).forEach(([x, y]) => stud(x, y, 1.6, TRIMS.bronze));
    R(0.86, 24); if (has('targe')) { R(0.6, 14); for (let a = 22.5; a < 360; a += 45) stud(Math.cos(a * Math.PI / 180) * W * 0.73, Math.sin(a * Math.PI / 180) * H * 0.73, 2, TRIMS.bronze); }
  }
  if (has('hboss')) { on(rr(0, cy, (W - 0.5) * 2, 8, 3), { color: tc }); on(circ(0, cy, 9.5), { color: tc, shadow: 1.6 }); }
  if (has('longboss')) on(ell(0, cy, 7, 15), { color: tc, shadow: 1.6 });
  if (has('knob')) { // a pot lid's handle: a bar on two feet, one moulded piece (the designer: "Lid handle off")
    on(rr(0, 0, 21, 6, 3) + ' ' + circ(-8, 0, 3.8) + ' ' + circ(8, 0, 3.8), { color: shade(TRIMS.iron, 0.8), shadow: 1.8, sop: 0.3 });
  }
  // the boss: a plain disc in the trim's metal, like the Bulwark's and the Tower's (no dome, no glint, no ring)
  const bossR = has('bigboss') || s.family === 'buckler' || s.family === 'lantern' ? W * 0.42 : W * 0.3;
  const bc = ['bronze', 'copper', 'iron', 'steel', 'gold'].includes(s.trim) ? trimC : s.rough ? '#8A5A33' : s.family === 'scutum' || s.family === 'oval' ? TRIMS.bronze : s.family === 'targe' ? TRIMS.bronze : TRIMS.iron;
  if (has('gauntlet')) D.out.unshift(`<g>${shapeStr(D, rr(0, -H - 6, 22, 18, 6), shade(tc, 0.85))}</g>`);
  if (has('blade') || has('foot') || has('spikeboss') || has('bossspike')) { // a spike or blade forward, over the front edge
    const L = has('blade') ? h * 1.25 : has('foot') ? 12 : has('bossspike') ? H * 1.05 : H * 0.85, bw = has('blade') ? 6.5 : has('foot') ? 9 : 5;
    const y0 = has('foot') ? rim(outer, 90)[1] - 4 : bossAt[1];
    if (has('sideblades')) for (const sx of [-1, 1]) D.shape(pathOf([[sx * W * 0.6, H * 0.1], [sx * (W + 13), H * 0.55], [sx * W * 0.86, H * 0.42], [sx * W * 0.5, H * 0.4]]), { color: TRIMS.steel, shadow: 1.4 });
    D.shape(pathOf([[-bw / 2, y0], [bw / 2, y0], [bw * 0.3, y0 + L * 0.82], [0, y0 + L], [-bw * 0.3, y0 + L * 0.82]]), { color: TRIMS.steel, shadow: 1.6 });
  }
  if (has('boss') || has('bigboss') || has('spikeboss') || has('bossspike') || (has('blade') && !has('boss')) || has('targe') || has('nailring')) {
    on(circ(bossAt[0], bossAt[1], bossR), { color: bc, shadow: 1.6, sop: 0.25 });
    if (has('spikeboss') || has('bossspike')) on(circ(bossAt[0], bossAt[1], bossR * 0.45), { color: shade(bc, 0.92), shadow: 0.8 }); // the spike's root
  }
  if (has('rimspikes')) { // spikes round the rim, pointing out, small ones between the big ones; under the shield
    const n = 8, Q = resample(outer, n * 2 * 10), nm = normals(Q), i0 = D.out.length;
    for (let i = 0; i < n * 2; i++) { const p = Q[i * 10 + 5], d = nm[i * 10 + 5], t = [-d[1], d[0]], big = i % 2 === 0, b = big ? 4.2 : 2.8, L = big ? 11 : 6;
      D.shape(pathOf([[p[0] - t[0] * b - d[0] * 3, p[1] - t[1] * b - d[1] * 3], [p[0] + d[0] * L, p[1] + d[1] * L], [p[0] + t[0] * b - d[0] * 3, p[1] + t[1] * b - d[1] * 3]]), { color: TRIMS.steel, on: null }); }
    D.out.unshift(D.out.splice(i0, D.out.length - i0).join('\n')); // under the shield: only their points show past the rim
  }
  if (has('lamp')) D.shape(rr(-W - 7, -2, 10, 13, 3), { color: '#3A3540', shadow: 1.2, decor: `<rect x="${f(-W - 10)}" y="-6" width="6" height="7" rx="2" fill="#FFD45A"/>` });
  return bossAt;
}
function shapeStr(D, d, c) { const sid = D.id('s'); D.defs.push(`<path id="${sid}" d="${d}"/>`); return `<use href="#${sid}" fill="url(#${D.grad(c, 'fill')})"/><use href="#${sid}" fill="url(#${D.grad(c, 'side')})"/>`; }

// ---------------------------------------------------------------- condition (round 25: no arrows; one plain crack)
function condition(D, s, F, P) {
  const { outer, W, H, cy, mc, bites, after } = P, c = s.condition;
  const wooden = ['planks', 'weave'].includes(MATERIALS[s.material].marks), metal = MATERIALS[s.material].metal;
  const edgeAt = (a) => rim(outer, a), inFace = (x) => D.raw(`<g clip-path="url(#${D.under})">${x}</g>`);
  if (c === 'dented') { // two dents knocked into the rim (the dents in the face are surfaceMarks')
    for (const a of [200, 35]) { const p = edgeAt(a); bites.push(circ(p[0], p[1], 4)); }
  }
  if (c === 'cracked') { // a notch where the crack starts (the crack itself: surfaceMarks)
    const p = edgeAt(232), pts = crackPts(outer, W, H, cy);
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
      if (wooden) for (let i = 0; i < 2; i++) { const q = jag[1 + i * 2], L2 = 6 + i * 3; after.push(`<path d="${pathOf([[q[0] - t[0] * 1.8 - u[0] * 2, q[1] - t[1] * 1.8 - u[1] * 2], [q[0] + u[0] * L2 + t[0] * 1.5, q[1] + u[1] * L2 + t[1] * 1.5], [q[0] + t[0] * 1.8 - u[0] * 2, q[1] + t[1] * 1.8 - u[1] * 2]])}" fill="${light(mc, 1.08)}"/>`); }
    }
    if (c === 'broken') { // the lower right third gone, a jagged break across
      const A = edgeAt(352), B = edgeAt(112), pts = [A];
      for (let i = 1; i < 9; i++) { const t = i / 9; pts.push([lerp(A[0], B[0], t) + (i % 2 ? -1 : 1) * 4.5 - 6 * Math.sin(t * Math.PI), lerp(A[1], B[1], t) + (i % 2 ? 1 : -1) * 3 - 6 * Math.sin(t * Math.PI)]); }
      pts.push(B);
      bites.push(pathOf([...pts, [B[0], B[1] + 80], [A[0] + 80, B[1] + 80], [A[0] + 80, A[1]]]));
      if (wooden) for (const i of [2, 5, 7]) { const q = pts[i], L2 = [0, 0, 8, 0, 0, 5, 0, 7][i]; after.push(`<path d="${pathOf([[q[0] - 2.2, q[1] - 1], [q[0] + L2 * 0.7, q[1] + L2 * 0.75], [q[0] + 1.6, q[1] - 2.2]])}" fill="${light(mc, 1.08)}"/>`); }
    }
  }
  if (c === 'patched') { // a board (or a leather patch) nailed over a hole, at a slant, lying on the face
    const x = -W * 0.3, y = cy + H * 0.42, pc = metal ? '#93603A' : shade(mc, 0.82);
    D.shape(rr(0, 0, W * 0.62, H * 0.42, 2), { color: pc, shadow: 1.4, clip: D.under, T: `translate(${f(x)} ${f(y)}) rotate(-14)`, decor: (metal ? '' : `<rect x="-40" y="-0.8" width="80" height="1.6" fill="${shade(pc, 0.6)}" opacity="0.7"/>`) + [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => `<circle cx="${f(a * (W * 0.31 - 3))}" cy="${f(b * (H * 0.21 - 3))}" r="1.4" fill="#59606C"/>`).join('') });
  }
}
// marks in the surface, drawn into the painted face (so the boss and bands lie over them, and the hard step shades them):
// dents (a soft dark scoop, no light line), one crack in from the rim (the designer: no lighter crack, no offshoot),
// scratches
function crackPts(outer, W, H, cy) { const p = rim(outer, 232), pts = [p]; for (let i = 1; i <= 7; i++) pts.push([lerp(p[0], W * 0.28, i / 7) + (i % 2 ? 3 : -3), lerp(p[1], cy + H * 0.3, i / 7)]); return pts; }
function surfaceMarks(s, outer, W, H, cy) {
  const c = s.condition;
  if (c === 'dented') return [[-0.42, -0.3, 6.5], [0.3, 0.12, 5], [-0.12, 0.5, 4.2]].map(([u, v, R]) => { const x = u * W, y = cy + v * H; return `<path d="M ${f(x - R)} ${f(y)} A ${f(R)} ${f(R)} 0 0 1 ${f(x + R)} ${f(y)} A ${f(R)} ${f(R * 0.7)} 0 0 0 ${f(x - R)} ${f(y)} Z" fill="${INK}" opacity="0.28"/>`; }).join('');
  if (c === 'cracked') return stroke(openPath(crackPts(outer, W, H, cy)), INK, 2.6, 0.75);
  if (c === 'worn') return [[-0.3, -0.2, 28, 22], [0.2, 0.25, -35, 18], [0.35, -0.35, 15, 12]].map(([u, v, a, L]) => dash(u * W, cy + v * H, a, L, INK, 1.3, 0.35)).join('');
  return '';
}

// ---------------------------------------------------------------- hand guards (no shield: the fist is the piece)
// local frame: the fist at 0,0 (24 x 21, as the folk hand), the forearm behind it (-y). Round 25: the guard's arm is
// drawn under the body (the designer: "Arm render below body"), the wraps show the skin between the bands (round 24's
// read as a mummy's hand), no light lines on the gauntlet's plates.
const GUARD_MATS = { linen: '#8A4B32', leather: '#93603A', bronze: '#C98A3E', iron: '#858E9C', steel: '#C3CAD5', gold: '#F2B53A', bone: '#E8DEC4' };
function guardParts(s, prefix) {
  const D = new Draw(prefix), g = s.grade, mc = GUARD_MATS[s.material] || GUARD_MATS.steel, tc = TRIMS[s.trim] || mc;
  const skin = s.skin || '#F0C9A4';
  let sil;
  D.under = null;
  // (round 25, lane p25-gear: the wraps and the bracer read as a different fist: a flat skin fill, 1.15 times the
  // person's own and turned apart from it. Now the fist is the folk fist itself (its gHand shading, its size on each
  // build, its place and turn: placeOf scales these two to the build's hand), and the straps lie on it)
  const FIST = rr(0, 0, 24, 21, 8);
  if (g === 0) { // wraps: a strap over the knuckles, one round the wrist, one crossing the back of the hand; skin between
    D.shape(FIST, { fill: 'url(#gHand)', shadow: 0, side: false });
    D.under = D.clipOf(FIST);
    const band = (d) => D.shape(d, { color: mc, shadow: 1, sop: 0.3, clip: D.under });
    band(pathOf([[-14, 4.5], [14, 4.5], [14, 8.8], [-14, 8.8]]));
    band(pathOf([[-14, -11], [14, -11], [14, -6.6], [-14, -6.6]]));
    band(pathOf([[-7, -7], [-2.8, -7], [7.6, 4.8], [3.4, 4.8]]));
    sil = FIST;
  } else if (g === 1) { // a leather bracer over the forearm (under the body, so mostly its front end shows), a knuckle strap
    const cuff = pathOf([[-12, -4], [12, -4], [14.5, -30], [-14.5, -30]]);
    D.shape(cuff, { color: mc, shadow: 0, decor: [-22, -14].map((y) => stroke(`M -3 ${y - 2.5} L 3 ${y + 2.5} M 3 ${y - 2.5} L -3 ${y + 2.5}`, '#E9D3A8', 1.4, 0.9)).join('') });
    D.under = D.clipOf(cuff); // (the fist's contact shadow falls on the cuff only: it smeared below the fist)
    D.shape(FIST, { fill: 'url(#gHand)', shadow: 3, side: false });
    D.under = D.clipOf(FIST);
    D.shape(pathOf([[-14, 3], [14, 3], [14, 8], [-14, 8]]), { color: mc, shadow: 1, sop: 0.3, clip: D.under });
    sil = rr(0, -6, 28, 38, 8);
  } else { // a plate gauntlet: a flared cuff and a plated fist (the parrying one: a bigger cuff with a catching hook)
    const big = g >= 3, cw2 = big ? 21 : 16, yb = big ? -22 : -19;
    const cuff = `M -11 -6 L 11 -6 L ${cw2} ${yb + 2} Q ${cw2} ${yb - 1} ${cw2 - 3} ${yb - 1} L ${-cw2 + 3} ${yb - 1} Q ${-cw2} ${yb - 1} ${-cw2} ${yb + 2} Z`;
    D.shape(cuff, { color: mc, shadow: 0, decor: `<rect x="-30" y="${yb - 1}" width="60" height="3.2" fill="${tc}"/>` });
    if (big) D.shape(pathOf([[12, -12], [20, -4], [26, 14], [23, 22], [20, 14], [14, 0], [9, -6]]), { color: tc, shadow: 0 });
    D.shape(rr(0, 0, 26, 23, 7), { color: mc, shadow: 3, decor: [-3, 3, 8].map((y) => `<rect x="-14" y="${y}" width="28" height="1.3" fill="${shade(mc, 0.55)}" opacity="0.55"/>`).join('') + `<rect x="-13" y="-11" width="26" height="4" fill="${tc}"/>` });
    if (big) [-7, 0, 7].forEach((x) => D.shape(pathOf([[x - 2.6, 7], [x, 16], [x + 2.6, 7]]), { color: tc, shadow: 0 }));
    sil = big ? rr(0, -4, 46, 40, 10) : rr(0, -6, 34, 32, 8);
  }
  return { defs: D.defs.join('\n'), body: D.out.join('\n'), sil, guard: true, size: FAMILIES.guard.size, spec: s, boss: [0, 0], faceLine: [[-12, 0], [12, 0]] };
}

// ---------------------------------------------------------------- a shield alone (a 220-box SVG, the shield fills it)
const aloneScale = (P) => 168 / Math.max(P.size[0] * (P.spec.decor.includes('blade') ? 1.6 : 1), P.size[1] * (P.spec.decor.includes('blade') ? 1.9 : 1));
export function shieldSvg(specIn, o = {}) {
  const P = shieldParts(specIn, o.prefix || 'sh');
  const sc = o.scale || aloneScale(P);
  const T = `translate(100 ${P.guard ? 110 : 100}) scale(${f(sc * 100) / 100})`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n<!-- SHIELD (round 24, lane a24-shields; redone round 25, lane r25-guard; made by js/gear-shields.js, do not edit by hand): ${shieldName(specIn)}. No outline in the file. Front = +y. -->\n<defs>\n${P.defs}${P.guard ? '\n<radialGradient id="gHand" cx="0.38" cy="0.35" r="0.75"><stop offset="0" stop-color="#F7D6B6"/><stop offset="1" stop-color="#DCA782"/></radialGradient>' : ''}\n</defs>\n<g id="sprite">\n<g id="arm-l" data-pivot="100 60" transform="${T}">\n${P.body}\n</g>\n</g>\n</svg>\n`;
}
// how much bigger the shield is drawn alone than on the figure (for a board's outline to match the game's)
export const shieldAloneScale = (specIn) => aloneScale(shieldParts(specIn, 'x'));

// ---------------------------------------------------------------- on a figure
// where the left fist is on each folk build (js/folk.js bodyOf: hl, and the figure's scale for that build)
const HAND_W = { average: 24, skinny: 20, fat: 26, brute: 31, feminine: 21, old: 22, young: 20 }; // (folk.js bodyOf: hand[0])
const HANDS = { average: [49, 148, 6], skinny: [51, 141, 8], fat: [26, 148, 14], brute: [27, 161, 10], feminine: [41, 138, 14], old: [58, 140, 16], young: [56, 144, 8] };
// the shield's (or guard's) frame on the figure: translate, turn, scale
function placeOf(P, build) {
  const [hx2, hy, ha] = HANDS[build] || HANDS.average, big = build === 'brute' || build === 'fat' ? 1.12 : 1;
  if (P.guard && P.spec.grade <= 1) return { x: hx2, y: hy, a: ha, k: (HAND_W[build] || 24) / 24 }; // (p25-gear: wraps and bracer on the folk fist exactly)
  if (P.guard) return { x: hx2, y: hy, a: ha, k: big * 1.15 * (build === 'brute' ? 1.25 : build === 'fat' ? 1.08 : 1) };
  // (kept inside the 220 box: a long shield on a low hand is lifted till its foot is at 206)
  return { x: hx2 - 2, y: Math.min(hy + 6, 206 - P.size[1] / 2 * big - (P.spec.decor.includes('blade') ? 50 : 0)), a: 0, k: big };
}
const placeT = (p) => `translate(${f(p.x)} ${f(p.y)})${p.a ? ` rotate(${p.a})` : ''} scale(${f(p.k * 100) / 100})`;
const placePt = (p, [x, y]) => { const r = p.a * Math.PI / 180, sx = x * p.k, sy = y * p.k; return [Math.round((p.x + sx * Math.cos(r) - sy * Math.sin(r)) * 10) / 10, Math.round((p.y + sx * Math.sin(r) + sy * Math.cos(r)) * 10) / 10]; };
// put the shield on the left forearm of a figure written like js/folk.js's (parts #body, #arm-l, #arm-r): the shield
// covers the hand; its contact shadow falls on the body. A guard is drawn on the fist, and its arm goes under the body.
export function holdShield(figSvg, specIn, build = 'average', o = {}) {
  const P = shieldParts(specIn, o.prefix || 'sh'), p = placeOf(P, build), T = placeT(p);
  // the shield's shadow on the body: its silhouette shifted down, clipped to the body's shapes
  const bodyStart = figSvg.indexOf('<g id="body"'), armL = figSvg.indexOf('<g id="arm-l"');
  const ids = [...new Set([...figSvg.slice(bodyStart, armL).matchAll(/<use href="#(s\d+)"(?![^>]*transform)/g)].map((m) => m[1]))];
  const clip = `${o.prefix || 'sh'}bodyclip`;
  const defs = P.defs + `\n<clipPath id="${clip}">${ids.map((i) => `<use href="#${i}"/>`).join('')}</clipPath>`;
  const shadow = P.guard ? '' : `<g clip-path="url(#${clip})"><path d="${P.sil}" transform="translate(0 4) ${T}" fill="${INK}" opacity="0.3"${P.mask ? ` mask="url(#${P.mask})"` : ''}/></g>`;
  const piece = `<g transform="${T}"><!-- ${shieldName(specIn)} (gear-shields.js) -->\n${P.body}\n</g>`;
  const armR = figSvg.indexOf('<g id="arm-r"'), close = figSvg.lastIndexOf('</g>', armR);
  let out = figSvg.slice(0, close) + shadow + '\n' + piece + '\n' + figSvg.slice(close);
  if (P.guard) { // the guard's whole arm (the fist and the guard) moves before #body: the forearm runs under the shoulders
    const a0 = out.indexOf('<g id="arm-l"'), a1 = out.lastIndexOf('</g>', out.indexOf('<g id="arm-r"')) + 4, b0 = out.indexOf('<g id="body"');
    if (a0 > b0 && b0 >= 0) out = out.slice(0, b0) + out.slice(a0, a1) + '\n' + out.slice(b0, a0) + out.slice(a1);
  }
  return out.replace('</defs>', defs + '\n</defs>');
}
// Where a school's animated effect attaches (round 25, lane r25-guard; the designer on round 24's baked magic touches:
// REDO, "Any sparkle like that should be a particle effect on top of sprite"; the casters lane draws the effect). In the
// 220-box figure frame of holdShield(folkSvg(...), spec, build): `line` runs across the shield's face through its middle
// (from its left edge to its right edge, inside the rim), `point` is its boss (the middle of the face; a guard's: the
// fist). build: a folk build, or null for shieldSvg's frame (the shield alone).
export function fxAnchor(specIn, build = 'average') {
  const P = shieldParts(specIn, 'fx');
  const p = build === null ? { x: 100, y: P.guard ? 110 : 100, a: 0, k: aloneScale(P) } : placeOf(P, build);
  return { line: P.faceLine.map((q) => placePt(p, q)), point: placePt(p, P.boss) };
}
