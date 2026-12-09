// Round 24 art lane r24-floors: the drawing kit for the room art (floors, walls, what lies beyond the walls).
// PREVIEW ONLY: nothing in the game loads this. tools/r24-floors/places.js holds the places; shoot.mjs the pictures.
// Built the way today's rooms are (js/env.js, Carved): the floor in a pit, every wall a face sloping up from the
// floor to a flat top, lit from the screen's top left, a soft even shadow at the wall's foot, one ink line at the
// foot and one at the top's far edge. Floors keep a narrow value range, big soft shapes, no speckle, no outlines.
import { TAU, OUTLINES, inkFor } from '../../js/util.js';
import { view, OUTLINE } from '../../js/render.js';

// ---------------------------------------------------------------- colour and chance
export const hx = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const shade = (h, k) => toHex(hx(h).map((v) => (k < 0 ? v * (1 + k) : v + (255 - v) * k)));
export const mix = (a, b, t) => { const A = hx(a), B = hx(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
export const rgba = (h, a) => { const c = hx(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
export function mulberry(a) {
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const hash = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
export const mid = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const lerp = (a, b, t) => a + (b - a) * t;
export { TAU };

// The light comes from the screen's top left; portrait turns the room a quarter turn (room +x is screen up).
export const LD = () => (view.rot ? [0.7071, -0.7071] : [-0.7071, -0.7071]);
let LV = null; // inside a wall strip: the light in the strip's own axes
const light = () => LV || LD();
export const lightNow = () => light();
function faceK(nx, ny) { const sx = view.rot ? ny : nx, sy = view.rot ? -nx : ny; return sx * -0.5 + sy * -0.866; }

// ---------------------------------------------------------------- shapes
export function rrect(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
export function poly(g, pts, add) { if (!add) g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); }
export function roundPoly(g, pts, r, add) {
  if (!add) g.beginPath();
  const n = pts.length; g.moveTo(...mid(pts[n - 1], pts[0]));
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const rr = Math.min(r, Math.hypot(p[0] - a[0], p[1] - a[1]) * 0.45, Math.hypot(p[0] - b[0], p[1] - b[1]) * 0.45);
    g.arcTo(p[0], p[1], ...mid(p, b), rr);
  }
  g.closePath();
}
export function smooth(g, pts, add) { // a soft closed curve through the midpoints of pts
  if (!add) g.beginPath();
  const n = pts.length; g.moveTo(...mid(pts[n - 1], pts[0]));
  for (let i = 0; i < n; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], ...mid(pts[i], pts[(i + 1) % n]));
  g.closePath();
}
export function blobPts(cx, cy, rx, ry, rot, rnd, n = 8, wob = 0.22) {
  const c = Math.cos(rot), s = Math.sin(rot), pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i + (rnd() - 0.5) * 0.35) / n * TAU, k = 1 - wob + rnd() * wob * 2, x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
    pts.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return pts;
}
// A tapered stroke as a filled shape: a centre line with a width at each point.
export function taper(g, line, w0, w1, add) {
  if (!add) g.beginPath();
  const L = [], R = [], n = line.length;
  for (let i = 0; i < n; i++) {
    const p = line[i], a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const t = i / (n - 1), wd = (typeof w0 === 'function' ? w0(t) : w0 + (w1 - w0) * t) / 2;
    L.push([p[0] - dy * wd, p[1] + dx * wd]); R.push([p[0] + dy * wd, p[1] - dx * wd]);
  }
  const pts = [...L, ...R.reverse()];
  g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) { const m = mid(pts[i - 1], pts[i]); g.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], m[0], m[1]); }
  g.lineTo(...pts[pts.length - 1]); g.closePath();
}
export function wander(x, y, a, steps, len, turn, rnd) {
  const pts = [[x, y]];
  for (let i = 0; i < steps; i++) { a += (rnd() - 0.5) * turn; x += Math.cos(a) * len; y += Math.sin(a) * len; pts.push([x, y]); }
  return pts;
}
export function bez(p0, p1, p2, p3, t) { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; }

// ---------------------------------------------------------------- shading
// A lit gradient over a box, from the side towards the light to the far side.
export function litFill(g, box, c, k) {
  const [lx, ly] = light(), cx = box[0] + box[2] / 2, cy = box[1] + box[3] / 2, r = Math.max(box[2], box[3]) / 2;
  const gr = g.createLinearGradient(cx + lx * r, cy + ly * r, cx - lx * r, cy - ly * r);
  gr.addColorStop(0, shade(c, k)); gr.addColorStop(1, shade(c, -k)); return gr;
}
// Bevel: path() filled with fill, a light rim towards the light and a dark rim on the far side, d wide. sunk swaps
// the rims (a hollow, a groove). Works on unions of shapes (one path, many sub-paths).
export function bev(g, path, fill, d, hi, lo, sunk) {
  const [lx, ly] = light(); if (sunk) [hi, lo] = [lo, hi];
  g.save(); path(); g.clip();
  g.fillStyle = lo; path(); g.fill();
  g.save(); g.translate(lx * d, ly * d); path(); g.restore(); g.clip();
  g.fillStyle = hi; path(); g.fill();
  g.save(); g.translate(-lx * d, -ly * d); path(); g.restore(); g.clip();
  g.fillStyle = fill; path(); g.fill();
  g.restore();
}
// The usual stone: a lit gradient, rims from its own colour.
export function stone(g, path, box, c, o = {}) {
  bev(g, path, litFill(g, box, c, o.k ?? 0.05), o.d ?? 2.4, o.hi || shade(c, o.hk ?? 0.16), o.lo || shade(c, -(o.lk ?? 0.13)), o.sunk);
}
// A flat piece lying on the floor: a soft shadow on the far side, then the piece.
export function lying(g, path, c, box, o = {}) {
  const [lx, ly] = light(), d = o.sh ?? 2.5;
  g.save(); g.translate(-lx * d, -ly * d); g.fillStyle = o.shadow || 'rgba(30,20,30,0.16)'; path(); g.fill(); g.restore();
  stone(g, path, box, c, o);
}
export function glow(g, x, y, r, col, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0));
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}

// ---------------------------------------------------------------- the room
function edgeQuad(e, a, b) {
  const P = (p, t, s, sg) => [p[0] + e.o[0] * t + sg * e.d[0] * s * t, p[1] + e.o[1] * t + sg * e.d[1] * s * t];
  return [P(e.p0, a, e.s0, -1), P(e.p1, a, e.s1, 1), P(e.p1, b, e.s1, 1), P(e.p0, b, e.s0, -1)];
}
export function roomOf(w, seed) {
  const cells = w.cells && w.cells.length ? w.cells : [{ c: 0, r: 0, x: 0, y: 0, w: w.W, h: w.H }];
  const F = new Set(cells.map((c) => c.c + ',' + c.r)), isF = (c, r) => F.has(c + ',' + r);
  const edges = [];
  for (const k of cells) {
    const sides = [
      [[0, -1], [1, 0], [k.x, k.y], [k.x + k.w, k.y]], [[0, 1], [1, 0], [k.x, k.y + k.h], [k.x + k.w, k.y + k.h]],
      [[-1, 0], [0, 1], [k.x, k.y], [k.x, k.y + k.h]], [[1, 0], [0, 1], [k.x + k.w, k.y], [k.x + k.w, k.y + k.h]],
    ];
    for (const [[oc, or], [dc, dr], p0, p1] of sides) {
      if (isF(k.c + oc, k.r + or)) continue;
      const end = (s) => (!isF(k.c + s * dc, k.r + s * dr) ? 1 : isF(k.c + s * dc + oc, k.r + s * dr + or) ? -1 : 0);
      edges.push({ p0, p1, o: [oc, or], d: [dc, dr], s0: end(-1), s1: end(1), len: Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) });
    }
  }
  const blocks = (w.walls || []).filter((r) => !r.solid && r.temp == null && !r.prop);
  const water = w.water || [];
  const doorsOut = (w.doors && w.doors.length ? w.doors : []).map((d) => d.y), din = w.doorIn ? w.doorIn.y : null;
  const holes = [
    ...(w.pillars || []).map((p) => [p.x, p.y, p.r + 8]),
    ...doorsOut.map((y) => [w.W, y, 64]), ...(din != null ? [[0, din, 64]] : []),
  ];
  const inCell = (x, y, m) => cells.some((k) => x > k.x + m && x < k.x + k.w - m && y > k.y + m && y < k.y + k.h - m);
  const inRect = (x, y, r, m) => x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m;
  const free = (x, y, r = 20) => inCell(x, y, r * 0.6) && !holes.some(([hx2, hy, hr]) => Math.hypot(x - hx2, y - hy) < hr + r)
    && !water.some((c) => inRect(x, y, c, r + 6)) && !blocks.some((b) => inRect(x, y, b, r + 6));
  const rnd = mulberry(seed ^ Math.round(w.W * 7 + w.H * 13) ^ cells.length * 977);
  const outs = doorsOut.length ? doorsOut : [w.H / 2];
  const routes = outs.map((oy) => {
    const a = [-20, din ?? w.H / 2], b = [w.W + 20, oy], j = (rnd() - 0.5) * 0.3 * w.H;
    const c1 = [w.W * 0.35, a[1] + j], c2 = [w.W * 0.65, oy - j * 0.6];
    return (t) => bez(a, c1, c2, b, t);
  });
  // how far (x,y) is from the nearest wall (room edge or free-standing wall)
  const wallDist = (x, y) => {
    let m = 1e9;
    for (const e of edges) {
      const t = Math.max(0, Math.min(e.len, (x - e.p0[0]) * e.d[0] + (y - e.p0[1]) * e.d[1]));
      m = Math.min(m, Math.hypot(x - e.p0[0] - e.d[0] * t, y - e.p0[1] - e.d[1] * t));
    }
    for (const b of blocks) m = Math.min(m, Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h)));
    return m;
  };
  const routeDist = (x, y) => { let m = 1e9; for (const f of routes) for (let t = 0; t <= 1; t += 0.04) { const p = f(t); m = Math.min(m, Math.hypot(p[0] - x, p[1] - y)); } return m; };
  // points on a jittered grid, kept to open floor
  const scatter = (sp, r, keep = 1) => {
    const out = [];
    for (let y = sp / 2; y < w.H; y += sp) for (let x = sp / 2; x < w.W; x += sp) {
      const px = x + (rnd() - 0.5) * sp * 0.8, py = y + (rnd() - 0.5) * sp * 0.8;
      if (rnd() < keep && free(px, py, r)) out.push([px, py]);
    }
    return out;
  };
  // points along the walls' feet, `off` into the floor, about every `sp` (never in a doorway)
  const along = (sp, off = 0, keep = 1) => {
    const out = [];
    for (const e of edges) {
      const n = Math.max(1, Math.round(e.len / sp));
      for (let i = 0; i < n; i++) {
        const u = (i + 0.2 + rnd() * 0.6) / n * e.len, o = typeof off === 'function' ? off() : off;
        const x = e.p0[0] + e.d[0] * u - e.o[0] * o, y = e.p0[1] + e.d[1] * u - e.o[1] * o;
        if (rnd() < keep && !holes.some(([hx2, hy, hr]) => hr === 64 && Math.hypot(x - hx2, y - hy) < 74) && inCell(x, y, -1)) out.push([x, y, e, u]);
      }
    }
    return out;
  };
  return { w, W: w.W, H: w.H, cells, edges, blocks, water, holes, free, rnd, routes, scatter, along, wallDist, routeDist, din, outs: doorsOut, inCell, area: cells.reduce((a, k) => a + k.w * k.h, 0) };
}

// ---------------------------------------------------------------- floor pieces
// Stones in a running bond (bricks, setts, flags of one height): o = { tw, th, gap, cols, grout, r, vary, len: [min steps, max], o: stone opts }
export function bond(g, R, o) {
  g.fillStyle = o.grout; g.fillRect(-60, -60, R.W + 120, R.H + 120);
  const { tw, th, gap } = o;
  for (let j = 0, y = 0; y < R.H; j++, y += th) {
    for (let x = -hash(j, 3.3) * tw, i = 0; x < R.W; i++) {
      const sw = o.len ? tw * (o.len[0] + Math.floor(hash(i + 0.5, j * 1.7) * (o.len[1] - o.len[0] + 1))) : tw;
      const c = shade(o.cols[Math.floor(hash(i * 1.3 + 7, j * 3.1) * o.cols.length)], (hash(i, j + 0.5) - 0.5) * (o.vary ?? 0.06));
      stone(g, () => rrect(g, x + gap / 2, y + gap / 2, sw - gap, th - gap, o.r ?? 6), [x, y, sw, th], c, o.o);
      x += sw;
    }
  }
}
// Rectangles of mixed sizes that fill the room (old flagstones): U the grid step, sizes [[w, h, weight], ...] in steps.
export function packRects(R, U, sizes) {
  const nx = Math.ceil(R.W / U) + 1, ny = Math.ceil(R.H / U) + 1, used = new Uint8Array(nx * ny), out = [];
  const tot = sizes.reduce((a, s) => a + s[2], 0);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (used[j * nx + i]) continue;
    let pick = null;
    for (let tries = 0; tries < 6 && !pick; tries++) {
      let r = R.rnd() * tot, s = sizes[0]; for (const z of sizes) { r -= z[2]; if (r <= 0) { s = z; break; } }
      let ok = i + s[0] <= nx && j + s[1] <= ny;
      for (let b = 0; ok && b < s[1]; b++) for (let a = 0; a < s[0]; a++) if (used[(j + b) * nx + i + a]) { ok = false; break; }
      if (ok) pick = s;
    }
    if (!pick) pick = [1, 1];
    for (let b = 0; b < pick[1]; b++) for (let a = 0; a < pick[0]; a++) used[(j + b) * nx + i + a] = 1;
    out.push([i * U, j * U, pick[0] * U, pick[1] * U]);
  }
  return out;
}
// Irregular plates sharing jittered corners (crazy paving, ice plates, basalt): returns polygons.
export function plates(R, S, J, split = 0.3) {
  const nx = Math.ceil(R.W / S) + 2, ny = Math.ceil(R.H / S) + 2, out = [];
  const P = (i, j) => [i * S + (hash(i * 1.7, j * 2.3) - 0.5) * 2 * J, j * S + (hash(j * 1.9 + 0.5, i * 1.3) - 0.5) * 2 * J];
  for (let j = -1; j < ny; j++) for (let i = -1; i < nx; i++) {
    const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1), hv = hash(i + 0.7, j + 0.3);
    if (hv < split / 2) out.push([a, b, c], [a, c, d]); else if (hv < split) out.push([a, b, d], [b, c, d]); else out.push([a, b, c, d]);
  }
  return out;
}
export function shrink(pts, k) {
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  return pts.map((p) => { const dx = p[0] - cx, dy = p[1] - cy, d = Math.hypot(dx, dy) || 1; return [p[0] - dx / d * k, p[1] - dy / d * k]; });
}
export const boxOf = (pts) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } return [x0, y0, x1 - x0, y1 - y0]; };
// Soft ground: a lit wash and big quiet blotches of the two tints (packed earth, grass, mud, sand).
export function ground(g, R, c0, c1, o = {}) {
  const [lx, ly] = LD(), cx = R.W / 2, cy = R.H / 2, r = Math.max(R.W, R.H) / 2;
  const gr = g.createLinearGradient(cx + lx * r, cy + ly * r, cx - lx * r, cy - ly * r); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
  g.fillStyle = gr; g.fillRect(-60, -60, R.W + 120, R.H + 120);
  const n = R.W * R.H / (o.per ?? 22000), dark = o.dark || rgba(shade(c1, -0.3), 0.1), lite = o.lite || rgba(shade(c0, 0.5), 0.1);
  for (let i = 0; i < n; i++) {
    const x = R.rnd() * R.W, y = R.rnd() * R.H, rx = (o.size ?? 70) * (0.7 + R.rnd() * 0.9);
    g.fillStyle = R.rnd() < 0.5 ? dark : lite; smooth(g, blobPts(x, y, rx, rx * (0.5 + R.rnd() * 0.3), R.rnd() * 3, R.rnd, 8, 0.2)); g.fill();
  }
}
// A soft band of colour hugging the walls (damp, dust, shade, drifted snow), strongest at the wall's foot.
export function edgeFade(g, R, col, a, reach = 60) {
  for (const e of R.edges) {
    const q = edgeQuad(e, 0, -reach), m0 = mid(q[0], q[1]), m1 = mid(q[3], q[2]);
    const gr = g.createLinearGradient(m0[0], m0[1], m1[0], m1[1]); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr; poly(g, q); g.fill();
  }
  // (round 25) round each free-standing wall a soft blurred shade (the old fade bands had hard square ends that showed)
  const m = g.getTransform(), k = Math.hypot(m.a, m.b);
  for (const b of R.blocks) { g.save(); g.shadowColor = rgba(col, Math.min(1, a * 1.5)); g.shadowBlur = reach * k * 0.8; g.fillStyle = col; g.fillRect(b.x, b.y, b.w, b.h); g.restore(); }
}
// Soft patches that gather along the walls and thin out into the room (moss, drifts, leaves, straw).
// fn(x, y, r, t) draws one; t is 0 at the wall and 1 at the reach's end.
export function gather(g, R, sp, reach, fn, keep = 0.8) {
  for (const [x, y, e] of R.along(sp, 0, keep)) {
    const n = 1 + Math.floor(R.rnd() * 3);
    for (let i = 0; i < n; i++) {
      const t = R.rnd() * R.rnd(), o = 6 + t * reach, s = (R.rnd() - 0.5) * sp * 0.8;
      const px = x - e.o[0] * o + e.d[0] * s, py = y - e.o[1] * o + e.d[1] * s;
      if (R.inCell(px, py, 2)) fn(px, py, t, e);
    }
  }
}
// A thin soft crack.
export function crack(g, x, y, a, len, rnd, col, w = 2.2) {
  const pts = wander(x, y, a, 4 + Math.floor(len / 14), 13, 1.1, rnd);
  g.fillStyle = col; taper(g, pts, (t) => w * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.05)) + 0.3, 0); g.fill();
}

// ---------------------------------------------------------------- walls
// A wall look: { D (the face's reach), T (the top's width), base (the face's stone), top, mass (beyond), ink,
//   ao (the foot shadow, 0..1), over (how far its lumps may lean in over the floor), out (and reach past the top),
//   strip(g, S) draws one run in its own axes: u along the wall (0..S.len, the mitres reach past both ends by
//   S.D + S.T), v out from the floor (0 the foot, S.D the lip, S.D + S.T the far edge). S.k is how lit the face is
//   (-1..1), S.rnd a seeded chance, S.e the edge. Free-standing walls use the same strip on each side and
//   blockTop(g, box, S) for their top. mass(g, R, pad) paints what lies beyond the walls. }
function withStrip(g, e, a, b, fn) {
  g.save(); poly(g, edgeQuad(e, a, b)); g.clip();
  g.transform(e.d[0], e.d[1], e.o[0], e.o[1], e.p0[0], e.p0[1]);
  const L = LD(); LV = [L[0] * e.d[0] + L[1] * e.d[1], L[0] * e.o[0] + L[1] * e.o[1]];
  try { fn(); } finally { LV = null; g.restore(); }
}
export function paintWalls(g, R, WL, seed) {
  const ink = inkFor(WL.ink || WL.base), over = WL.over || 0, out = WL.out || 0;
  let n = 0;
  for (const e of R.edges) {
    const S = { R, len: e.len, D: WL.D, T: WL.T, k: faceK(-e.o[0], -e.o[1]), rnd: mulberry(seed + 977 * ++n), e, ink, edge: true, x0: -(WL.D + WL.T + out), x1: e.len + WL.D + WL.T + out };
    withStrip(g, e, -over, WL.D + WL.T + out, () => WL.strip(g, S));
  }
  // free-standing walls (round 25: they mesh with the walls round the room). Each block is a lower wall: its faces reach
  // WL.BD (less than the room's D, as an 80-unit block can't carry the full face and still have a top). A side that
  // touches rock or the room's edge is no face: the block's top runs on through the room's wall band to that wall's
  // top (the tops join, as walls do in a plan), and its side faces turn the corner into the room wall's face with a
  // 45 degree mitre, so the two read as one wall, not a slab laid over another.
  const BD = WL.BD ?? Math.min(WL.D, 30), reachAll = WL.D + WL.T, roots = [];
  for (const r of R.blocks) {
    const w = R.w;
    const solidAt = (x, y) => !R.inCell(x, y, -0.5) || R.blocks.some((o) => o !== r && x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h);
    const probe = (pts) => pts.every(([x, y]) => solidAt(x, y));
    const L5 = (a, b, n = 5) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n);
    const at = {
      t: probe(L5(r.x, r.x + r.w).map((x) => [x, r.y - 2])), b: probe(L5(r.x, r.x + r.w).map((x) => [x, r.y + r.h + 2])),
      l: probe(L5(r.y, r.y + r.h).map((y) => [r.x - 2, y])), rt: probe(L5(r.y, r.y + r.h).map((y) => [r.x + r.w + 2, y])),
    };
    const x0 = r.x - (at.l ? reachAll : 0), y0 = r.y - (at.t ? reachAll : 0), x1 = r.x + r.w + (at.rt ? reachAll : 0), y1 = r.y + r.h + (at.b ? reachAll : 0);
    const D = Math.min(BD, r.w / 2 - 8, r.h / 2 - 8);
    if (at.t || at.b || at.l || at.rt) roots.push([x0, y0, x1 - x0, y1 - y0]);
    // where the block shows: its own footprint, and past each touching side a band as deep as the room's wall whose
    // sides lean in at 45 degrees from the block's corners for its face's reach (the mitres), then run straight on
    const clipPath = () => {
      g.beginPath(); g.rect(r.x, r.y, r.w, r.h);
      const side = (p0, p1, o) => { // p0 -> p1 along the touching side, o its outward normal
        const d = [Math.sign(p1[0] - p0[0]), Math.sign(p1[1] - p0[1])];
        const q = (p, t, s) => [p[0] + o[0] * t + d[0] * s, p[1] + o[1] * t + d[1] * s];
        poly(g, [p0, p1, q(p1, D, -D), q(p1, reachAll + 2, -D), q(p0, reachAll + 2, D), q(p0, D, D)], true);
      };
      if (at.t) side([r.x, r.y], [r.x + r.w, r.y], [0, -1]);
      if (at.b) side([r.x, r.y + r.h], [r.x + r.w, r.y + r.h], [0, 1]);
      if (at.l) side([r.x, r.y], [r.x, r.y + r.h], [-1, 0]);
      if (at.rt) side([r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [1, 0]);
    };
    g.save(); clipPath(); g.clip('nonzero');
    const sides = [];
    if (!at.t) sides.push({ p0: [x0, y0], p1: [x1, y0], o: [0, 1], d: [1, 0], s0: at.l ? 0 : -1, s1: at.rt ? 0 : -1 });
    if (!at.b) sides.push({ p0: [x0, y1], p1: [x1, y1], o: [0, -1], d: [1, 0], s0: at.l ? 0 : -1, s1: at.rt ? 0 : -1 });
    if (!at.l) sides.push({ p0: [x0, y0], p1: [x0, y1], o: [1, 0], d: [0, 1], s0: at.t ? 0 : -1, s1: at.b ? 0 : -1 });
    if (!at.rt) sides.push({ p0: [x1, y0], p1: [x1, y1], o: [-1, 0], d: [0, 1], s0: at.t ? 0 : -1, s1: at.b ? 0 : -1 });
    const ix0 = x0 + (at.l ? 0 : D), iy0 = y0 + (at.t ? 0 : D), ix1 = x1 - (at.rt ? 0 : D), iy1 = y1 - (at.b ? 0 : D);
    // the top first (it reaches under the mitres), then the faces over it
    g.save(); g.beginPath(); g.rect(ix0, iy0, ix1 - ix0, iy1 - iy0); g.clip();
    (WL.blockTop || flatTop)(g, [ix0, iy0, ix1 - ix0, iy1 - iy0], { rnd: mulberry(seed + 977 * ++n), WL, block: r, at });
    g.restore();
    for (const e of sides) {
      e.len = Math.hypot(e.p1[0] - e.p0[0], e.p1[1] - e.p0[1]);
      const S = { R, len: e.len, D, T: 0, k: faceK(-e.o[0], -e.o[1]), rnd: mulberry(seed + 977 * ++n), e, ink, edge: false, block: true, x0: 0, x1: e.len };
      withStrip(g, e, 0, D, () => WL.strip(g, S));
    }
    g.restore();
    // ink along the block's foot only (the floor's edge), never across the room wall it joins
    if (OUTLINES) {
      g.save(); g.strokeStyle = ink; g.lineWidth = OUTLINE * 1.6; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath();
      const segs = [];
      if (!at.t) segs.push([[r.x, r.y], [r.x + r.w, r.y]]);
      if (!at.rt) segs.push([[r.x + r.w, r.y], [r.x + r.w, r.y + r.h]]);
      if (!at.b) segs.push([[r.x + r.w, r.y + r.h], [r.x, r.y + r.h]]);
      if (!at.l) segs.push([[r.x, r.y + r.h], [r.x, r.y]]);
      for (const [a, b] of segs) { g.moveTo(...a); g.lineTo(...b); }
      g.stroke(); g.restore();
    }
  }
  if (!WL.ownInk && OUTLINES) {
    g.save(); g.strokeStyle = ink; g.lineJoin = 'round'; g.lineCap = 'round';
    g.lineWidth = OUTLINE; for (const e of R.edges) { const q = edgeQuad(e, WL.D + WL.T, WL.D + WL.T); g.beginPath(); g.moveTo(...q[0]); g.lineTo(...q[1]); g.stroke(); }
    // the foot line, but not across the root of a block that joins the wall
    g.save(); g.beginPath(); g.rect(-1e4, -1e4, 2e4, 2e4); for (const b of roots) g.rect(...b); g.clip('evenodd');
    g.lineWidth = OUTLINE * 1.6; for (const e of R.edges) { g.beginPath(); g.moveTo(...e.p0); g.lineTo(...e.p1); g.stroke(); }
    g.restore();
    g.restore();
  }
}
function flatTop(g, b, S) {
  const WL = S.WL; g.fillStyle = litFill(g, b, WL.top, 0.07); g.fillRect(...b);
  g.strokeStyle = 'rgba(0,0,0,0.13)'; g.lineWidth = 1.4;
  const long = b[2] > b[3], len = long ? b[2] : b[3], n = Math.max(1, Math.round(len / 44));
  for (let i = 1; i < n; i++) { g.beginPath(); if (long) { const x = b[0] + b[2] * i / n; g.moveTo(x, b[1]); g.lineTo(x, b[1] + b[3]); } else { const y = b[1] + b[3] * i / n; g.moveTo(b[0], y); g.lineTo(b[0] + b[2], y); } g.stroke(); }
}
// The even top-down shadow at the foot of every wall.
export function footShadow(g, R, ao = 0.2, reach = 22, col = '#100A18') {
  edgeFade(g, R, col, ao, reach);
}
// What lies beyond the walls: the dark rock, in big soft lumps (today's).
export function massLumps(g, R, pad, col) {
  const x0 = -pad, y0 = -pad, X = R.W + pad, Y = R.H + pad;
  g.fillStyle = col; g.fillRect(x0, y0, X - x0, Y - y0);
  for (let i = 0, n = (X - x0) * (Y - y0) / 2600; i < n; i++) {
    const x = x0 + hash(i, 1.3) * (X - x0), y = y0 + hash(i, 2.7) * (Y - y0), r = 10 + hash(i, 3.1) * 16;
    g.fillStyle = 'rgba(255,255,255,0.035)'; g.beginPath(); g.ellipse(x - 2, y - 2, r, r * 0.75, hash(i, 4), 0, TAU); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.07)'; g.beginPath(); g.ellipse(x + 3, y + 3, r * 0.8, r * 0.55, hash(i, 5), 0, TAU); g.fill();
  }
}

// ---------------------------------------------------------------- wall strips
// The face's colour for how lit it is, as today's walls: lighter towards the light, darker away.
export const faceCol = (base, k) => (k >= 0 ? shade(base, 0.32 * k) : shade(base, 0.42 * k));
function faceGrad(g, S, base, foot = 0.18) {
  const c = faceCol(base, S.k), gr = g.createLinearGradient(0, 0, 0, S.D);
  gr.addColorStop(0, shade(c, -foot)); gr.addColorStop(1, c); return gr;
}
// Cut stone (today's wall, a notch richer): courses of blocks on the face, cap stones along the top.
// o = { base, top, courses (1|2), bw (block width), cw (cap stone width), joint (alpha), lip (alpha), capR }
export function masonry(o) {
  return (g, S) => {
    const { D, T } = S, bw = o.bw || 46, n = o.courses || 2, ja = o.joint ?? 0.17;
    g.fillStyle = faceGrad(g, S, o.base); g.fillRect(S.x0, 0, S.x1 - S.x0, D);
    g.strokeStyle = `rgba(0,0,0,${ja})`; g.lineWidth = 1.4; g.lineCap = 'round';
    for (let c = 1; c < n; c++) { g.beginPath(); g.moveTo(S.x0, D * c / n); g.lineTo(S.x1, D * c / n); g.stroke(); }
    for (let c = 0; c < n; c++) for (let x = Math.floor(S.x0 / bw) * bw + (c % 2) * bw / 2 + (hash(c, 9) - 0.5) * 6; x < S.x1; x += bw) { g.beginPath(); g.moveTo(x, D * c / n + 1); g.lineTo(x, D * (c + 1) / n - 1); g.stroke(); }
    g.strokeStyle = `rgba(255,255,255,${(o.lip ?? 0.12) + 0.12 * Math.max(0, S.k)})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(S.x0, D); g.lineTo(S.x1, D); g.stroke();
    if (T > 0) capStones(g, S, o);
  };
}
export function capStones(g, S, o) {
  const { D, T } = S, cw = o.cw || 46;
  g.fillStyle = shade(o.top, -0.1); g.fillRect(S.x0, D, S.x1 - S.x0, T);
  for (let x = Math.floor(S.x0 / cw) * cw, i = 0; x < S.x1; x += cw, i++) {
    const c = shade(o.top, (hash(Math.round(x), 3.7 + S.e.p0[0] + S.e.p0[1]) - 0.5) * 0.06);
    stone(g, () => rrect(g, x + 1, D + 0.8, cw - 2, T - 1.6, o.capR ?? 3), [x, D, cw, T], c, { d: 1.6, hk: 0.2, lk: 0.14, k: 0.04 });
  }
}
// Rough rock (caves): boulders along the wall, each one bulging out over the floor's edge, a lumpy top behind.
// o = { base, top, bw: [min, max], facets (true: straight-cut, ice and crystal), lip, snow (a cap colour) }
export function rockwall(o) {
  return (g, S) => {
    const { D, T } = S, rnd = S.rnd, ov = o.over ?? 5, lumps = [];
    for (let x = S.x0 - 20; x < S.x1 + 20;) { const w = (o.bw ? o.bw[0] + rnd() * (o.bw[1] - o.bw[0]) : 44 + rnd() * 40); lumps.push([x, w, rnd(), rnd(), rnd()]); x += w; }
    const footPath = () => { // the foot: one bulge per boulder, cusps between
      g.beginPath(); g.moveTo(S.x0 - 30, D + T + 60);
      g.lineTo(lumps[0][0], 1);
      for (const [x, w, a, b] of lumps) {
        const depth = -ov * (0.35 + a * 0.65);
        if (o.facets) { g.lineTo(x + w * (0.2 + b * 0.2), depth); g.lineTo(x + w * (0.7 + a * 0.15), depth * (0.4 + b * 0.5)); g.lineTo(x + w, 1.5); }
        else g.bezierCurveTo(x + w * 0.1, depth * 1.25, x + w * 0.9, depth * 1.25, x + w, 1.5);
      }
      g.lineTo(S.x1 + 30, D + T + 60); g.closePath();
    };
    if (OUTLINES) { g.save(); g.strokeStyle = S.ink; g.lineWidth = OUTLINE * 3.2; g.lineJoin = 'round'; footPath(); g.stroke(); g.restore(); }
    // the faces: each boulder its own tone, darker at the foot
    g.save(); footPath(); g.clip();
    g.fillStyle = faceGrad(g, S, o.base, 0.22); g.fillRect(S.x0 - 30, -ov * 2, S.x1 - S.x0 + 60, D + ov * 2 + 1);
    for (const [x, w, a, b, c] of lumps) {
      const col = faceCol(shade(o.base, (c - 0.5) * 0.1), S.k);
      const gr = g.createLinearGradient(0, -ov, 0, D); gr.addColorStop(0, shade(col, -0.24)); gr.addColorStop(1, shade(col, 0.02));
      g.fillStyle = gr;
      if (o.facets) { poly(g, [[x + 1, -ov * 2], [x + w - 1, -ov * 2], [x + w - 1 - b * 6, D + 2], [x + 1 + a * 6, D + 2]]); g.fill();
        g.fillStyle = rgba('#FFFFFF', 0.10 + 0.08 * Math.max(0, S.k)); poly(g, [[x + w * 0.2, -ov * 2], [x + w * (0.45 + a * 0.2), -ov * 2], [x + w * (0.3 + b * 0.25), D + 2], [x + w * 0.12, D + 2]]); g.fill(); }
      else { rrect(g, x + 0.8, -ov * 2, w - 1.6, D + ov * 2 + 8, 9); g.fill(); }
    }
    g.restore();
    // the top: a lumpy band behind the faces
    if (T > 0) {
      const topPath = () => { g.beginPath(); g.moveTo(S.x0 - 30, D + T + 80);
        g.lineTo(lumps[0][0], D);
        for (const [x, w, a, b] of lumps) {
          const dip = D - 2 - b * 3;
          if (o.facets) { g.lineTo(x + w * 0.3, dip); g.lineTo(x + w * 0.8, dip + a * 2); g.lineTo(x + w, D + 1); }
          else g.bezierCurveTo(x + w * 0.15, dip - 2, x + w * 0.85, dip - 2, x + w, D + 1);
        }
        g.lineTo(S.x1 + 30, D + T + 80); g.closePath(); };
      g.save(); topPath(); g.clip();
      const tc = o.snow || o.top;
      g.fillStyle = shade(tc, -0.08); g.fillRect(S.x0 - 30, D - 8, S.x1 - S.x0 + 60, T + 100);
      g.fillStyle = tc; g.save(); g.translate(LV[0] * 2.2, LV[1] * 2.2); topPath(); g.fill(); g.restore();
      // the far edge crumbles into the dark beyond
      g.restore();
      g.save();
      const far = () => { g.beginPath(); g.moveTo(S.x0 - 30, D + T + 90); g.lineTo(S.x0 - 30, D + T);
        for (const [x, w, a, b, c] of lumps) { const xx = x + w * 0.5, h = T * (0.75 + c * 0.5); if (o.facets) { g.lineTo(x + w * 0.2, D + h); g.lineTo(x + w * 0.85, D + h - a * 4); } else g.quadraticCurveTo(xx, D + h + 5, x + w, D + T * (0.8 + a * 0.3)); }
        g.lineTo(S.x1 + 30, D + T); g.lineTo(S.x1 + 30, D + T + 90); g.closePath(); };
      g.fillStyle = o.mass; far(); g.fill();
      if (OUTLINES) { g.strokeStyle = S.ink; g.lineWidth = OUTLINE; g.lineJoin = 'round'; far(); g.stroke(); }
      g.restore();
    }
  };
}
// Timber: a palisade of upright logs (their sides on the face, their cut ends in a row along the top).
// o = { base (bark), top (cut wood), lw (log width), point (sharpened: a paler heart) }
export function palisade(o) {
  return (g, S) => {
    const { D, T } = S, lw = o.lw || 20;
    g.fillStyle = shade(o.base, -0.35); g.fillRect(S.x0, 0, S.x1 - S.x0, D + T);
    for (let x = Math.floor(S.x0 / lw) * lw, i = 0; x < S.x1; x += lw, i++) {
      const hv = hash(Math.round(x), 5.1 + S.e.p0[0] * 0.01 + S.e.p0[1] * 0.013), c = faceCol(shade(o.base, (hv - 0.5) * 0.12), S.k);
      // the log's side: round, lit across its width
      const gr = g.createLinearGradient(x, 0, x + lw, 0), lu = LV[0];
      gr.addColorStop(0, shade(c, lu < 0 ? 0.1 : -0.2)); gr.addColorStop(0.5, c); gr.addColorStop(1, shade(c, lu < 0 ? -0.2 : 0.1));
      g.fillStyle = gr; rrect(g, x + 0.7, -3, lw - 1.4, D + 6, 3); g.fill();
      const fg = g.createLinearGradient(0, 0, 0, D); fg.addColorStop(0, 'rgba(0,0,0,0.22)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fg; g.fillRect(x, 0, lw, D);
      if (T > 0) { // its cut end
        const r = Math.min(lw, T) / 2 - 0.6, cx = x + lw / 2, cy = D + T / 2, tc = shade(o.top, (hv - 0.5) * 0.1);
        stone(g, () => { g.beginPath(); g.ellipse(cx, cy, lw / 2 - 0.6, T / 2 - 0.4, 0, 0, TAU); }, [x, D, lw, T], tc, { d: 1.6, hk: 0.2, lk: 0.2, k: 0.05 });
        g.strokeStyle = rgba(shade(tc, -0.4), 0.3); g.lineWidth = 1.1; g.beginPath(); g.ellipse(cx, cy, r * 0.55, r * 0.55 * (T / lw), 0, 0, TAU); g.stroke();
      }
    }
    g.strokeStyle = `rgba(255,255,255,${0.08 + 0.1 * Math.max(0, S.k)})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(S.x0, D); g.lineTo(S.x1, D); g.stroke();
  };
}
// Boards laid along the wall (a ship's side, a plank fence): the face in strakes, a rail along the top.
export function boards(o) {
  return (g, S) => {
    const { D, T } = S, n = o.strakes || 2, bl = o.bl || 120;
    g.fillStyle = faceGrad(g, S, o.base); g.fillRect(S.x0, 0, S.x1 - S.x0, D);
    g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = 1.4;
    for (let c = 1; c < n; c++) { g.beginPath(); g.moveTo(S.x0, D * c / n); g.lineTo(S.x1, D * c / n); g.stroke(); }
    for (let c = 0; c < n; c++) for (let x = Math.floor(S.x0 / bl) * bl + hash(c, 2) * bl; x < S.x1; x += bl) { g.beginPath(); g.moveTo(x, D * c / n + 1); g.lineTo(x, D * (c + 1) / n - 1); g.stroke(); }
    g.strokeStyle = `rgba(255,255,255,${0.1 + 0.12 * Math.max(0, S.k)})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(S.x0, D); g.lineTo(S.x1, D); g.stroke();
    if (T > 0) {
      stone(g, () => { g.beginPath(); g.rect(S.x0 - 5, D + 0.5, S.x1 - S.x0 + 10, T - 1); }, [0, D, 200, T], o.top, { d: 2, hk: 0.2, lk: 0.18, k: 0.03 });
      g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 1.3;
      for (let x = Math.floor(S.x0 / bl) * bl + bl * 0.4; x < S.x1; x += bl) { g.beginPath(); g.moveTo(x, D + 1.5); g.lineTo(x, D + T - 1.5); g.stroke(); }
      if (o.pegs) for (let x = Math.floor(S.x0 / o.pegs) * o.pegs + o.pegs / 2; x < S.x1; x += o.pegs) stone(g, () => { g.beginPath(); g.arc(x, D + T / 2, Math.min(4.5, T * 0.28), 0, TAU); }, [x - 5, D, 10, T], o.peg || shade(o.top, -0.25), { d: 1.2, hk: 0.25, lk: 0.2 });
    }
  };
}

// (round 25) is a point u along strip S within reach of a doorway (wall pieces keep out of the doors' frames)?
export function nearDoor(S, u, reach = 84) {
  if (!S.R || !S.edge) return false;
  const x = S.e.p0[0] + S.e.d[0] * u, y = S.e.p0[1] + S.e.d[1] * u;
  return S.R.holes.some((h) => h[2] === 64 && Math.hypot(x - h[0], y - h[1]) < reach);
}
// (p25-rooms) is a point u along strip S within reach of a free-standing wall that joins it (its mitre covers the face there)?
export function nearBlock(S, u, reach = 40) {
  if (!S.R || !S.edge) return false;
  const x = S.e.p0[0] + S.e.d[0] * u, y = S.e.p0[1] + S.e.d[1] * u;
  return S.R.blocks.some((b) => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h)) < reach);
}
// (round 25) a rock block's top: no cut joints, a few big soft lumps of the wall's rock (caves, banks)
export function rockTop(o) {
  return (g, b, S) => {
    const rnd = S.rnd, c = o.top;
    g.fillStyle = litFill(g, b, shade(c, -0.04), 0.06); g.fillRect(...b);
    const n = Math.max(2, Math.round(b[2] * b[3] / 1500));
    for (let i = 0; i < n; i++) {
      const x = b[0] + (0.1 + rnd() * 0.8) * b[2], y = b[1] + (0.1 + rnd() * 0.8) * b[3], r = 10 + rnd() * 10;
      const pts = blobPts(x, y, r, r * (0.7 + rnd() * 0.2), rnd() * 3, rnd, 8, 0.18), col = shade(c, (rnd() - 0.4) * 0.1);
      bev(g, () => smooth(g, pts), col, 2, shade(col, 0.12), shade(col, -0.16));
    }
    if (o.snow) { g.fillStyle = rgba(o.snow, 0.5); g.fillRect(...b); }
  };
}
