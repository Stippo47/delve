// Round 24 lane r24-floors: the round 19 floor helpers (js/floors19.js lines 1-333), copied so the new places can use
// them. PREVIEW ONLY: nothing in the game loads this.
import { TAU, INK, OUTLINES, inkFor } from '../../js/util.js'; // (round 19, lane looks19: inkFor)
import { view, OUTLINE } from '../../js/render.js';

// ---------------------------------------------------------------- colour, chance, light
const hx = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const shade = (h, k) => toHex(hx(h).map((v) => (k < 0 ? v * (1 + k) : v + (255 - v) * k)));
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
const rgba = (h, a) => { const c = hx(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
function mulberry(a) {
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// The light comes from the screen's top left; portrait turns the room a quarter turn (room +x is screen up).
const LD = () => (view.rot ? [0.7071, -0.7071] : [-0.7071, -0.7071]);
const mid = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------------------------------------------------------------- shapes
function rrect(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
// A closed polygon with its corners rounded.
function roundPoly(g, pts, r, add) {
  if (!add) g.beginPath();
  const n = pts.length; g.moveTo(...mid(pts[n - 1], pts[0]));
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const rr = Math.min(r, Math.hypot(p[0] - a[0], p[1] - a[1]) * 0.45, Math.hypot(p[0] - b[0], p[1] - b[1]) * 0.45);
    g.arcTo(p[0], p[1], ...mid(p, b), rr);
  }
  g.closePath();
}
// A smooth closed curve through the midpoints of pts (a soft lobed blob).
function smooth(g, pts, add) {
  if (!add) g.beginPath();
  const n = pts.length; g.moveTo(...mid(pts[n - 1], pts[0]));
  for (let i = 0; i < n; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], ...mid(pts[i], pts[(i + 1) % n]));
  g.closePath();
}
function blobPts(cx, cy, rx, ry, rot, rnd, n = 8, wob = 0.22) {
  const c = Math.cos(rot), s = Math.sin(rot), pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i + (rnd() - 0.5) * 0.35) / n * TAU, k = 1 - wob + rnd() * wob * 2, x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
    pts.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return pts;
}
// A tapered stroke (root, ripple, crack) as a filled shape: a centre line with a width at each point.
function taper(g, line, w0, w1, add) {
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
function wander(x, y, a, steps, len, turn, rnd) {
  const pts = [[x, y]];
  for (let i = 0; i < steps; i++) { a += (rnd() - 0.5) * turn; x += Math.cos(a) * len; y += Math.sin(a) * len; pts.push([x, y]); }
  return pts;
}
function bez(p0, p1, p2, p3, t) { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; }

// ---------------------------------------------------------------- shading
// A lit gradient over a box, from the side towards the light to the far side.
function litFill(g, box, c, k) {
  const [lx, ly] = LD(), cx = box[0] + box[2] / 2, cy = box[1] + box[3] / 2, r = Math.max(box[2], box[3]) / 2;
  const gr = g.createLinearGradient(cx + lx * r, cy + ly * r, cx - lx * r, cy - ly * r);
  gr.addColorStop(0, shade(c, k)); gr.addColorStop(1, shade(c, -k)); return gr;
}
// Bevel: path() filled with fill, a light rim on the side towards the light and a dark rim on the far side, d wide.
// sunk swaps the rims (a hollow, a groove, a puddle). Works on unions of shapes (one path, many sub-paths).
function bev(g, path, fill, d, hi, lo, sunk) {
  const [lx, ly] = LD(); if (sunk) [hi, lo] = [lo, hi];
  g.save(); path(); g.clip();
  g.fillStyle = lo; path(); g.fill();
  g.save(); g.translate(lx * d, ly * d); path(); g.restore(); g.clip();
  g.fillStyle = hi; path(); g.fill();
  g.save(); g.translate(-lx * d, -ly * d); path(); g.restore(); g.clip();
  g.fillStyle = fill; path(); g.fill();
  g.restore();
}
// The usual stone: a lit gradient, rims from its own colour.
function stone(g, path, box, c, o = {}) {
  bev(g, path, litFill(g, box, c, o.k ?? 0.05), o.d ?? 2.4, o.hi || shade(c, o.hk ?? 0.16), o.lo || shade(c, -(o.lk ?? 0.13)), o.sunk);
}
// A soft drop shadow of a shape on the far side (for flat pieces lying on the floor), then the piece.
function lying(g, path, c, box, o = {}) {
  const [lx, ly] = LD(), d = o.sh ?? 2.5;
  g.save(); g.translate(-lx * d, -ly * d); g.fillStyle = o.shadow || 'rgba(30,20,30,0.16)'; path(); g.fill(); g.restore();
  stone(g, path, box, c, o);
}

// ---------------------------------------------------------------- the room
function roomOf(w, seed) {
  const cells = w.cells && w.cells.length ? w.cells : [{ c: 0, r: 0, x: 0, y: 0, w: w.W, h: w.H }];
  const F = new Set(cells.map((c) => c.c + ',' + c.r)), isF = (c, r) => F.has(c + ',' + r);
  const edges = [];
  for (const k of cells) {
    for (const [[oc, or], p0, p1] of [[[0, -1], [k.x, k.y], [k.x + k.w, k.y]], [[0, 1], [k.x, k.y + k.h], [k.x + k.w, k.y + k.h]],
      [[-1, 0], [k.x, k.y], [k.x, k.y + k.h]], [[1, 0], [k.x + k.w, k.y], [k.x + k.w, k.y + k.h]]]) {
      if (!isF(k.c + oc, k.r + or)) edges.push({ p0, p1, o: [oc, or], len: Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) });
    }
  }
  const blocks = (w.walls || []).filter((r) => !r.solid && r.temp == null && !r.prop);
  const water = w.water || [];
  const holes = [
    ...(w.pillars || []).map((p) => [p.x, p.y, p.r + 8]),
    ...(w.doors || []).map((d) => [w.W, d.y, 64]),
    ...(w.doorIn ? [[0, w.doorIn.y, 64]] : []),
  ];
  const inCell = (x, y, m) => cells.some((k) => x > k.x + m && x < k.x + k.w - m && y > k.y + m && y < k.y + k.h - m);
  const inRect = (x, y, r, m) => x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m;
  // is (x,y) open floor with room for something of radius r?
  const free = (x, y, r = 20) => inCell(x, y, r * 0.6) && !holes.some(([hx2, hy, hr]) => Math.hypot(x - hx2, y - hy) < hr + r)
    && !water.some((c) => inRect(x, y, c, r + 6)) && !blocks.some((b) => inRect(x, y, b, r + 6));
  const rnd = mulberry(seed ^ Math.round(w.W * 7 + w.H * 13) ^ cells.length * 977);
  const din = w.doorIn ? w.doorIn.y : w.H / 2, outs = (w.doors && w.doors.length ? w.doors : [{ y: w.H / 2 }]).map((d) => d.y);
  // the ways through: a gentle curve from the way in to each door
  const routes = outs.map((oy, i) => {
    const a = [-20, din], b = [w.W + 20, oy], j = (rnd() - 0.5) * 0.3 * w.H;
    const c1 = [w.W * 0.35, din + j], c2 = [w.W * 0.65, oy - j * 0.6];
    return (t) => bez(a, c1, c2, b, t);
  });
  // scatter: points on a jittered grid of the given spacing, kept to open floor
  const scatter = (sp, r, keep = 1) => {
    const out = [];
    for (let y = sp / 2; y < w.H; y += sp) for (let x = sp / 2; x < w.W; x += sp) {
      const px = x + (rnd() - 0.5) * sp * 0.8, py = y + (rnd() - 0.5) * sp * 0.8;
      if (rnd() < keep && free(px, py, r)) out.push([px, py]);
    }
    return out;
  };
  return { w, W: w.W, H: w.H, cells, edges, blocks, water, rnd, free, scatter, routes, area: cells.reduce((a, k) => a + k.w * k.h, 0) };
}

// ---------------------------------------------------------------- room-wide helpers
function base(g, R, c0, c1) {
  const [lx, ly] = LD(), cx = R.W / 2, cy = R.H / 2, r = Math.hypot(R.W, R.H) / 2;
  const gr = g.createLinearGradient(cx + lx * r, cy + ly * r, cx - lx * r, cy - ly * r); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
  g.fillStyle = gr; g.fillRect(-60, -60, R.W + 120, R.H + 120);
}
// Big soft patches (one union, so overlaps never darken): count per 100k square units.
function patches(g, R, { per, r0, r1, col, d = 2, hk = 0.08, lk = 0.08, sunk, flat, alpha, stretch = 0.65, lobes = 9, wob = 0.22, rot }) {
  const n = Math.max(1, Math.round(R.area / 100000 * per)), shapes = [];
  for (let i = 0; i < n; i++) {
    const r = r0 + R.rnd() * (r1 - r0);
    shapes.push(blobPts(R.rnd() * R.W, R.rnd() * R.H, r, r * (stretch + R.rnd() * (1 - stretch)), rot ?? R.rnd() * TAU, R.rnd, lobes, wob));
  }
  const path = () => { g.beginPath(); for (const s of shapes) smooth(g, s, true); };
  if (alpha) { g.save(); g.globalAlpha = alpha; }
  if (flat) { g.fillStyle = col; path(); g.fill(); } else bev(g, path, col, d, shade(col, hk), shade(col, -lk), sunk);
  if (alpha) g.restore();
  return shapes;
}
// A band against every wall: lobes centred on the wall line, one union, raised (drifts, moss) or flat (grime).
function edgeBand(g, R, { depth, step = 40, col, d = 2.5, hk = 0.1, lk = 0.1, flat, alpha, sunk, jitter = 0.5 }) {
  const shapes = [];
  for (const e of R.edges) {
    const n = Math.max(2, Math.ceil(e.len / step));
    for (let i = 0; i <= n; i++) {
      const p = mid(e.p0, e.p1, (i + (R.rnd() - 0.5) * jitter) / n), r = depth * (0.6 + R.rnd() * 0.8);
      const off = depth * (R.rnd() * 0.25);
      shapes.push(blobPts(p[0] - e.o[0] * off, p[1] - e.o[1] * off, r * 1.3, r, e.o[0] ? Math.PI / 2 : 0, R.rnd, 8, 0.18));
    }
  }
  const path = () => { g.beginPath(); for (const s of shapes) smooth(g, s, true); };
  if (alpha) { g.save(); g.globalAlpha = alpha; }
  if (flat) { g.fillStyle = col; path(); g.fill(); } else bev(g, path, col, d, shade(col, hk), shade(col, -lk), sunk);
  if (alpha) g.restore();
}
// A soft darkening that fades in from every wall (grime, soot, cold).
function edgeFade(g, R, col, a, reach) {
  for (const e of R.edges) {
    const m = mid(e.p0, e.p1), gr = g.createLinearGradient(m[0], m[1], m[0] - e.o[0] * reach, m[1] - e.o[1] * reach);
    gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr;
    const x0 = Math.min(e.p0[0], e.p1[0]), y0 = Math.min(e.p0[1], e.p1[1]);
    if (e.o[0]) g.fillRect(e.o[0] < 0 ? x0 : x0 - reach, y0, reach, e.len); else g.fillRect(x0, e.o[1] < 0 ? y0 : y0 - reach, e.len, reach);
  }
}
// The top-down shadow at the foot of every wall and round free-standing walls (as env.js's, which this paints over).
function footShadow(g, R) {
  edgeFade(g, R, '#100A18', 0.2, 24);
  for (const b of R.blocks) for (const [x, y, w2, h2, gx0, gy0, gx1, gy1] of [
    [b.x - 16, b.y, 16, b.h, b.x, 0, b.x - 16, 0], [b.x + b.w, b.y, 16, b.h, b.x + b.w, 0, b.x + b.w + 16, 0],
    [b.x, b.y - 16, b.w, 16, 0, b.y, 0, b.y - 16], [b.x, b.y + b.h, b.w, 16, 0, b.y + b.h, 0, b.y + b.h + 16]]) {
    const gr = g.createLinearGradient(gx0 || x, gy0 || y, gx1 || x, gy1 || y);
    gr.addColorStop(0, 'rgba(16,10,24,0.2)'); gr.addColorStop(1, 'rgba(16,10,24,0)'); g.fillStyle = gr; g.fillRect(x, y, w2, h2);
  }
}

// ---------------------------------------------------------------- surfaces
// Flagstones packed on a grid: each stone 1x1..3x2 units, rounded, lit. each(x, y, w, h, c, i) may add to a stone.
function ashlar(g, R, { u, gap, cols, grout, r = 6, sizes = [[1, 1, 3], [2, 1, 3], [1, 2, 3], [2, 2, 2]], vary = 0.06, o = {}, each, skip }) {
  g.fillStyle = grout; g.fillRect(-10, -10, R.W + 20, R.H + 20);
  const C = Math.ceil(R.W / u) + 1, Rw = Math.ceil(R.H / u) + 1, used = new Uint8Array(C * Rw), tot = sizes.reduce((a, s) => a + s[2], 0);
  let i = 0;
  for (let rr2 = 0; rr2 < Rw; rr2++) for (let c = 0; c < C; c++) {
    if (used[rr2 * C + c]) continue;
    let pick = R.rnd() * tot, sz = sizes[0];
    for (const s of sizes) { pick -= s[2]; if (pick <= 0) { sz = s; break; } }
    let [sw, sh] = sz;
    const fits = (a, b) => { for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) if (c + x >= C || rr2 + y >= Rw || used[(rr2 + y) * C + c + x]) return false; return true; };
    while (!fits(sw, sh)) { if (sw >= sh && sw > 1) sw--; else if (sh > 1) sh--; else break; }
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) used[(rr2 + y) * C + c + x] = 1;
    const x = c * u + gap / 2, y = rr2 * u + gap / 2, ww = sw * u - gap, hh = sh * u - gap;
    if (skip && skip(x + ww / 2, y + hh / 2)) continue;
    const col = shade(cols[Math.floor(R.rnd() * cols.length)], (R.rnd() - 0.5) * 2 * vary);
    stone(g, () => rrect(g, x, y, ww, hh, r), [x, y, ww, hh], col, o);
    if (each) each(x, y, ww, hh, col, i++, sw, sh);
  }
}
// Bricks or setts in a running bond.
function bond(g, R, { tw, th, gap, cols, grout, r = 5, vary = 0.07, shift = 0.5, o = {}, each, noGrout }) {
  if (!noGrout) { g.fillStyle = grout; g.fillRect(-10, -10, R.W + 20, R.H + 20); }
  for (let j = 0, y = 0; y < R.H + th; j++, y += th) for (let x = -(j % 2) * tw * shift - tw * R.rnd() * 0.0; x < R.W + tw; x += tw) {
    const col = shade(cols[Math.floor(R.rnd() * cols.length)], (R.rnd() - 0.5) * 2 * vary);
    stone(g, () => rrect(g, x + gap / 2, y + gap / 2, tw - gap, th - gap, r), [x, y, tw, th], col, o);
    if (each) each(x + gap / 2, y + gap / 2, tw - gap, th - gap, col);
  }
}
// Irregular plates on a jittered grid (ice plates, crazy paving, cracked clay).
function plates(g, R, { S, J, gap, cols, grout, r = 8, vary = 0.06, o = {}, split = 0.25, each }) {
  g.fillStyle = grout; g.fillRect(-10, -10, R.W + 20, R.H + 20);
  const nx = Math.ceil(R.W / S) + 2, ny = Math.ceil(R.H / S) + 2, P = [];
  for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) P[(j + 1) * (nx + 2) + i + 1] = [i * S + (R.rnd() - 0.5) * 2 * J, j * S + (R.rnd() - 0.5) * 2 * J];
  const at = (i, j) => P[(j + 1) * (nx + 2) + i + 1];
  const shrink = (pts, k) => { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length; return pts.map((p) => { const dx = p[0] - cx, dy = p[1] - cy, d = Math.hypot(dx, dy) || 1; return [p[0] - dx / d * k, p[1] - dy / d * k]; }); };
  for (let j = -1; j < ny; j++) for (let i = -1; i < nx; i++) {
    const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1), hv = R.rnd();
    const pieces = hv < split / 2 ? [[a, b, c], [a, c, d]] : hv < split ? [[a, b, d], [b, c, d]] : [[a, b, c, d]];
    for (const pts of pieces) {
      const s = shrink(pts, gap / 2), col = shade(cols[Math.floor(R.rnd() * cols.length)], (R.rnd() - 0.5) * 2 * vary);
      const xs = s.map((p) => p[0]), ys = s.map((p) => p[1]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
      stone(g, () => roundPoly(g, s, r), box, col, o);
      if (each) each(s, box, col);
    }
  }
}
function hexes(g, R, { Rr, gap, cols, grout, r = 6, vary = 0.06, o = {}, each }) {
  g.fillStyle = grout; g.fillRect(-10, -10, R.W + 20, R.H + 20);
  const h = Math.sqrt(3) * Rr;
  for (let i = -1; i * 1.5 * Rr < R.W + Rr * 2; i++) for (let j = -1; j * h < R.H + h; j++) {
    const cx = i * 1.5 * Rr + (R.rnd() - 0.5) * 3, cy = j * h + (i % 2 ? h / 2 : 0) + (R.rnd() - 0.5) * 3, rr2 = Rr - gap / 2;
    const pts = []; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + (R.rnd() - 0.5) * 0.08; const q = rr2 * (0.94 + R.rnd() * 0.08); pts.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); }
    const col = shade(cols[Math.floor(R.rnd() * cols.length)], (R.rnd() - 0.5) * 2 * vary);
    stone(g, () => roundPoly(g, pts, r), [cx - rr2, cy - rr2, rr2 * 2, rr2 * 2], col, o);
    if (each) each(cx, cy, pts, col);
  }
}

// ---------------------------------------------------------------- detail pieces (shared)
// A crack: a sunken tapering groove with a branch.
function crack(g, x, y, a, len, rnd, col, wd = 3.2) {
  const n = Math.max(3, Math.round(len / 12)), line = wander(x, y, a, n, len / n, 1.0, rnd);
  const path = () => { g.beginPath(); taper(g, line, (t) => wd * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.08)), 0, true);
    if (n > 4) { const k = Math.floor(n / 2), br = wander(line[k][0], line[k][1], a + (rnd() > 0.5 ? 0.9 : -0.9), 3, len / n * 0.8, 0.8, mulberry(n * 31 + Math.round(x))); taper(g, br, wd * 0.7, 0.3, true); } };
  bev(g, path, shade(col, -0.22), 1.2, shade(col, 0.1), shade(col, -0.35), true);
}
// A bone lying flat (no ink: dressing), chunky, faint.
function bone(g, x, y, a, L, col = '#D9D0BC') {
  const path = () => { g.beginPath(); g.save(); g.translate(x, y); g.rotate(a);
    g.roundRect(-L / 2, -3, L, 6, 3); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { g.moveTo(sx * L / 2 + 4.2, sy * 2.8); g.arc(sx * L / 2, sy * 2.8, 4.2, 0, TAU); } g.restore(); };
  lying(g, path, col, [x - L / 2, y - 6, L, 12], { d: 1.6, k: 0.05 });
}
function skull(g, x, y, a, s, col = '#D9D0BC') {
  const path = () => { g.beginPath(); g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.ellipse(0, 0, 10, 9, 0, 0, TAU); g.roundRect(-6, 5, 12, 8, 3); g.restore(); };
  lying(g, path, col, [x - 10 * s, y - 10 * s, 20 * s, 22 * s], { d: 1.6 });
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.fillStyle = shade(col, -0.45);
  for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 4, 1, 3, 2.6, 0, 0, TAU); g.fill(); }
  g.restore();
}
function leaf(g, x, y, a, L, col) {
  const path = () => { g.beginPath(); g.save(); g.translate(x, y); g.rotate(a); g.moveTo(-L / 2, 0); g.quadraticCurveTo(0, -L * 0.42, L / 2, 0); g.quadraticCurveTo(0, L * 0.42, -L / 2, 0); g.restore(); };
  lying(g, path, col, [x - L / 2, y - L / 2, L, L], { d: 1.2, sh: 1.5, shadow: 'rgba(30,20,30,0.1)' });
  g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = shade(col, -0.16); g.lineWidth = 1.4; g.beginPath(); g.moveTo(-L * 0.4, 0); g.lineTo(L * 0.38, 0); g.stroke(); g.restore();
}
function leaves(g, x, y, R, cols, n = 5) {
  for (let i = 0; i < n; i++) { const a = R.rnd() * TAU, d = R.rnd() * 18; leaf(g, x + Math.cos(a) * d, y + Math.sin(a) * d, R.rnd() * TAU, 15 + R.rnd() * 7, cols[Math.floor(R.rnd() * cols.length)]); }
}
function pebbles(g, x, y, R, col, n = 4, s = 1) {
  for (let i = 0; i < n; i++) {
    const a = R.rnd() * TAU, d = R.rnd() * 16 * s, r = (5 + R.rnd() * 5) * s, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, pts = blobPts(px, py, r, r * 0.8, R.rnd() * TAU, R.rnd, 6, 0.12);
    lying(g, () => smooth(g, pts), shade(col, (R.rnd() - 0.5) * 0.1), [px - r, py - r, r * 2, r * 2], { d: 1.8 });
  }
}
// A puddle: a sunken lobed pool with a pale rim and a sheen.
function puddle(g, x, y, rx, ry, R, water, rim) {
  const a = R.rnd() * TAU, lobes = [blobPts(x, y, rx, ry, a, R.rnd, 10, 0.1)];
  for (let i = 0; i < 2; i++) { const b = R.rnd() * TAU, d = rx * 0.45; lobes.push(blobPts(x + Math.cos(b) * d, y + Math.sin(b) * d * 0.7, rx * 0.6, ry * 0.75, a, R.rnd, 9, 0.1)); }
  const pts = lobes[0], path = () => { g.beginPath(); for (const l of lobes) smooth(g, l, true); };
  g.save(); g.globalAlpha = 0.5; g.fillStyle = rim; g.translate(0, 0); g.beginPath(); for (const l of lobes) smooth(g, l.map(([px, py]) => [x + (px - x) * 1.18, y + (py - y) * 1.22]), true); g.fill(); g.restore();
  bev(g, path, litFill(g, [x - rx, y - ry, rx * 2, ry * 2], water, 0.06), 2.4, shade(water, 0.25), shade(water, -0.25), true);
  const [lx, ly] = LD();
  g.save(); path(); g.clip(); g.fillStyle = 'rgba(255,255,255,0.2)';
  g.beginPath(); g.ellipse(x + lx * rx * 0.35, y + ly * ry * 0.35, rx * 0.35, Math.max(3, ry * 0.14), Math.atan2(ly, lx) + Math.PI / 2, 0, TAU); g.fill(); g.restore();
}
// A drain grate set into the floor.
function grate(g, x, y, s, a, frame, hole) {
  g.save(); g.translate(x, y); g.rotate(a);
  stone(g, () => rrect(g, -22 * s, -22 * s, 44 * s, 44 * s, 7 * s), [-22 * s, -22 * s, 44 * s, 44 * s], frame, { d: 2.4 });
  for (let i = -1; i <= 1; i++) bev(g, () => rrect(g, i * 12 * s - 4 * s, -15 * s, 8 * s, 30 * s, 3.5 * s), hole, 2, shade(hole, 0.2), shade(hole, -0.3), true);
  g.restore();
}
// Frost feathers: a stem with paired fronds, white and faint.
function fern(g, x, y, a, L, rnd, col = '#FFFFFF', alpha = 0.4) {
  g.save(); g.globalAlpha = alpha; g.fillStyle = col;
  const line = wander(x, y, a, 6, L / 6, 0.5, rnd);
  g.beginPath(); taper(g, line, 5, 1, true);
  for (let i = 1; i < line.length - 1; i++) for (const side of [-1, 1]) {
    const p = line[i], dir = Math.atan2(line[i + 1][1] - p[1], line[i + 1][0] - p[0]) + side * 0.8, l = L * 0.3 * (1 - i / line.length);
    taper(g, [p, [p[0] + Math.cos(dir) * l * 0.5, p[1] + Math.sin(dir) * l * 0.5], [p[0] + Math.cos(dir + side * 0.2) * l, p[1] + Math.sin(dir + side * 0.2) * l]], 3.6, 0.8, true);
  }
  g.fill(); g.restore();
}
function glow(g, x, y, r, rgb, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}

// ---------------------------------------------------------------- the options
// Each: { theme, name, blurb, paint(g, R) }. Ids are <theme>-<option>; a, b, c are their order.
export { hx, toHex, shade, mix, rgba, mulberry, LD, mid, rrect, roundPoly, smooth, blobPts, taper, wander, bez, litFill, bev, stone, lying, roomOf, base, patches, edgeBand, edgeFade, footShadow, ashlar, bond, plates, hexes, crack, bone, skull, leaf, leaves, pebbles, puddle, grate, fern, glow };
