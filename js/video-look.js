// Round 27 (lane formula27): the battle videos' look, picked by the designer from the fourth board ("Animate it"): the
// bright halves bursting from the middle, the white border that dissolves at its edges into long parallelograms, the cut
// VS, the heavy leaning names, one hard shadow for everything. The opening, the title bar (video-duel.js) and the bracket
// (video-bracket.js) are all drawn from here. Everything takes its time as a number: nothing remembers a frame.
export const TAU = Math.PI * 2, INK = '#120C24', GOLD = '#FFC93C';
export const C = { a: { base: '#1267F2', dark: '#0A47C4', light: '#2E93FF', glow: '#8AD0FF', deep: '#071F66', tint: ['#FFFFFF', '#D3EAFF', '#9CD0FF', '#5FB0FF'] },
  b: { base: '#E9152F', dark: '#B80A28', light: '#FF4350', glow: '#FFB3A0', deep: '#560318', tint: ['#FFFFFF', '#FFDDD6', '#FFABA3', '#FF7A78'] } };
export const FACE = '"Franklin Gothic Heavy", "Arial Black", system-ui, sans-serif', font = (z) => `italic ${z}px ${FACE}`;
export const k01 = (v) => Math.max(0, Math.min(1, v)), lerp = (a, b, t) => a + (b - a) * t;
export const outC = (t) => 1 - Math.pow(1 - k01(t), 3), inOut = (t) => { t = k01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const back = (t, c = 1.5) => { t = k01(t); return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
export const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export const poly = (g, P) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
export const fill = (g, P, c) => { poly(g, P); g.fillStyle = c; g.fill(); };

// The split: (cx, cy) on it, running along `an`; at(S, u, v): u along it, v across it, Red's side positive.
export const seam = (cx, cy, an) => ({ cx, cy, an, dx: Math.cos(an), dy: Math.sin(an) });
export const at = (S, u, v) => [S.cx + S.dx * u + S.dy * v, S.cy + S.dy * u - S.dx * v];
export const half = (S, sd) => { const v = sd === 'a' ? -4000 : 4000; return [at(S, -4000, 0), at(S, 4000, 0), at(S, 4000, v), at(S, -4000, v)]; };

// The burst: a flat ground, broad dark rays turning slowly, bright shards flying outwards over them. (The caller clips.)
const RAYS = {}, SHARDS = {};
export function burst(g, x, y, R, sd, t) {
  const c = C[sd], P = (a, r) => [x + Math.cos(a) * r, y + Math.sin(a) * r], dir = sd === 'a' ? 1 : -1;
  if (!RAYS[sd]) { const q = rnd(sd === 'a' ? 12 : 31), L = RAYS[sd] = []; let a = 0; while (a < TAU - 0.12) { const w = 0.075 + q() * 0.085; L.push([a, w]); a += w + 0.075 + q() * 0.075; } SHARDS[sd] = Array.from({ length: 18 }, (_, i) => [(i + 0.3 + q() * 0.4) * TAU / 18, q(), 0.03 + q() * 0.022, 0.17 + q() * 0.13]); }
  g.fillStyle = c.base; g.fillRect(x - R * 2, y - R * 2, R * 4, R * 4);
  for (const [a0, w] of RAYS[sd]) { const a = a0 + dir * t * 0.07; fill(g, [[x, y], P(a, R * 1.3), P(a + w, R * 1.3)], c.dark); }
  for (const [a0, p0, w, sp] of SHARDS[sd]) { const p = (p0 + t * sp) % 1, m = a0 + dir * t * 0.07, r0 = R * lerp(0.02, 0.62, p), r1 = r0 + R * lerp(0.1, 0.34, p), k = w * Math.min(1, p * 5); fill(g, [P(m, r0), P(m + k, r1 * 0.86), P(m + k * 0.35, r1 * 0.84), P(m + k * 0.75, r1 * 1.18), P(m - k * 0.35, r1 * 0.95), P(m - k * 0.1, r1 * 0.93), P(m - k, r1 * 0.72)], c.light); }
  const e = R * 4, glow = g.createRadialGradient(x, y, 0, x, y, R * 0.34); glow.addColorStop(0, c.glow); glow.addColorStop(0.35, c.glow + '88'); glow.addColorStop(1, c.glow + '00'); g.fillStyle = glow; g.fillRect(x - e / 2, y - e / 2, e, e);
  const vg = g.createRadialGradient(x, y, R * 0.3, x, y, R * 0.62); vg.addColorStop(0, c.deep + '00'); vg.addColorStop(1, c.deep + 'B0'); g.fillStyle = vg; g.fillRect(x - e / 2, y - e / 2, e, e);
}

// The border: one solid heart; on each side of it lanes of long parallelograms all cut at one angle, the first fused to
// the heart, then gaps open and the pieces get fewer, shorter, thinner and more their side's colour. They drift along it
// without end, Blue's one way and Red's the other.
//   core: the heart's half width; su, sv: the pieces' size along and across it; out(f, r): how far a piece is pushed off
//   (f its lane 0..1, r its own luck 0..1); grow(f, r) 0..1: how much of its length there is; veil(x, y) 0..1: how much of it shows
const REACH = 900, LANES = 8, PIECES = [];
for (const sg of [-1, 1]) {
  const q = rnd(sg < 0 ? 4 : 27); let v = 0;
  for (let j = 0; j < LANES; j++) {
    const f = j / (LANES - 1), th = 13 * (1 - 0.45 * f), den = 0.72 * Math.pow(1 - f, 0.9) + 0.1; let u = -REACH;
    while (u < REACH - 60) { const l = Math.min(REACH - u, (120 + q() * 190) * (1 - 0.55 * f)); if (q() < den) { PIECES.push({ sg, sd: sg < 0 ? 'a' : 'b', j, f, u, l, v, th, tint: Math.min(3, Math.floor(f * 4.2 * (0.75 + q() * 0.4))), r: q() }); u += l + 13 * (1.2 + q() * 2); } else u += l * (0.5 + q() * 0.6); }
    v += th + (j ? 6 * (0.9 + f) : 5.4);
  }
}
export function border(g, S, t, { core = 23, su = 1, sv = 1, shadow = 9, speed = 46, out = () => 0, grow = () => 1, veil = null } = {}) {
  const L = [];
  for (const p of PIECES) {
    const gr = grow(p.f, p.r); if (gr <= 0.01) continue;
    const sp = speed * (0.6 + 0.9 * p.f), u0 = ((p.u + p.sg * t * sp + REACH * 9) % (REACH * 2) - REACH) * su, l = p.l * su * gr, v0 = core + p.v * sv + out(p.f, p.r) - (p.j ? 0 : 1.5), v1 = core + (p.v + p.th) * sv + out(p.f, p.r), sk = (v1 - v0) * 1.7 * p.sg;
    const mid = u0 + p.l * su / 2, a = mid - l / 2, b = mid + l / 2, w0 = p.sg * v0, w1 = p.sg * v1, P = [at(S, a, w0), at(S, b, w0), at(S, b + sk, w1), at(S, a + sk, w1)];
    let al = 1; if (veil) for (const f of [0, 0.25, 0.5, 0.75, 1]) al = Math.min(al, veil(lerp(P[0][0], P[1][0], f), lerp(P[0][1], P[1][1], f)));
    if (al > 0.01) L.push([P, p, al]);
  }
  const R = REACH * 2, heart = [at(S, -R, -core), at(S, R, -core), at(S, R, core), at(S, -R, core)], mv = (P) => P.map(([x, y]) => [x + shadow * 0.75, y + shadow]), al0 = g.globalAlpha;
  if (shadow > 0.3) { for (const [P, p, al] of L) { g.globalAlpha = al0 * al * 0.45; fill(g, mv(P), C[p.sd].deep); } g.globalAlpha = al0 * 0.45; if (core > 0) fill(g, mv(heart), C.b.deep); }
  for (const [P, p, al] of L) { g.globalAlpha = al0 * al; fill(g, P, C[p.sd].tint[p.tint]); }
  g.globalAlpha = al0; if (core > 0) fill(g, heart, '#fff');
}
// One loose piece, leaning like the rest: for what breaks off.
export const chip = (g, x, y, l, h, c) => fill(g, [[x - l / 2 - h * 0.17, y - h / 2], [x + l / 2 - h * 0.17, y - h / 2], [x + l / 2 + h * 0.17, y + h / 2], [x - l / 2 + h * 0.17, y + h / 2]], c);

// VS, cut from straight edges with the border's own slant; (x, y) its middle, h a letter's height.
const V = [[0, 0], [0.33, 0], [0.475, 0.6], [0.66, 0], [0.98, 0], [0.62, 1], [0.27, 1]], S_ = [[0.17, 0], [0.86, 0], [0.8, 0.245], [0.36, 0.245], [0.34, 0.385], [0.68, 0.385], [0.8, 0.51], [0.73, 0.86], [0.57, 1], [-0.06, 1], [0, 0.755], [0.42, 0.755], [0.45, 0.615], [0.1, 0.615], [-0.01, 0.5], [0.05, 0.12]];
export function vs(g, x, y, h, { drop = 0.1, ink = 0.1, part = 0 } = {}) { // (part: how far the two letters stand apart)
  const L = [[V.map(([a, b]) => [x + (a - 0.98 - part) * h, y + (b - 0.55) * h]), 'b'], [S_.map(([a, b]) => [x + (a + 0.035 + part) * h, y + (b - 0.45) * h]), 'a']], D = h * drop, n = Math.max(6, Math.round(h / 4)), mv = (P, i) => P.map(([a, b]) => [a + D * 0.75 * i / n, b + D * i / n]);
  g.save(); g.lineJoin = 'miter'; g.miterLimit = 3;
  for (const [P] of L) { g.strokeStyle = g.fillStyle = INK; g.lineWidth = h * ink * 2; for (let i = 0; i <= n; i++) { poly(g, mv(P, i)); g.fill(); g.stroke(); } }
  for (const [P, sd] of L) { for (let i = n; i >= 1; i--) fill(g, mv(P, i), C[sd].light); fill(g, P, '#fff'); }
  g.restore();
}

// Words: heavy, leaning, a hard drop in a deep colour. y is the baseline. Gives back the width.
export function wide(g, s, z) { g.save(); g.font = font(z); const w = g.measureText(s).width; g.restore(); return w; }
export const fit = (g, s, z, max) => { const w = wide(g, s, z); return w > max ? z * max / w : z; };
export function word(g, s, x, y, z, { al = 'left', deep = INK, col = '#fff', rim = 0.05 } = {}) {
  g.save(); g.font = font(z); g.textAlign = al; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = deep; g.lineWidth = z * rim;
  const n = Math.max(4, Math.round(z / 4)); for (let i = n; i >= 0; i--) { const o = z * 0.085 * i / n; g.strokeText(s, x + o * 0.75, y + o); if (i) g.fillText(s, x + o * 0.75, y + o); }
  g.fillStyle = col; g.fillText(s, x, y); const w = g.measureText(s).width; g.restore(); return w;
}
// The rule under a name, breaking up like the border; p 0..1: how much of it has run out.
export function rule(g, x, y, z, sd, p) {
  if (p <= 0) return; const k = sd === 'a' ? 1 : -1, h = z * 0.13; let u = 0;
  [1.25, 0.5, 0.24, 0.12].forEach((l, i) => { const q = outC((p - i * 0.17) / 0.45) * l; if (q > 0.01) { const a = x + k * u * z, b = x + k * (u + q) * z, sk = -h * 0.5, P = [[a, y], [b, y], [b + sk, y + h], [a + sk, y + h]]; fill(g, P.map(([m, n]) => [m + z * 0.045, n + z * 0.06]), C[sd].deep); fill(g, P, C[sd].tint[i]); } u += l + 0.1; });
}
// How many: a gold chip, its middle at (x, y).
export const tallyW = (g, s, h) => wide(g, s, h * 0.86) + h * 0.62;
export function tally(g, s, x, y, h, sd) {
  const w = tallyW(g, s, h), sk = h * 0.2, P = [[x - w / 2 + sk, y - h / 2], [x + w / 2 + sk, y - h / 2], [x + w / 2 - sk, y + h / 2], [x - w / 2 - sk, y + h / 2]];
  fill(g, P.map(([a, b]) => [a + h * 0.08, b + h * 0.11]), C[sd].deep); fill(g, P, GOLD); g.save(); g.font = font(h * 0.86); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(s, x, y + h * 0.04); g.restore();
}

// A picture as a sticker: draw(g, S) paints it on an S by S canvas; it lands with its middle at (x, y), `size` across, a
// white edge round it and its hard shadow. px: canvas pixels to a unit of g.
const T = []; const scratch = (i, S) => { const c = T[i] || (T[i] = document.createElement('canvas')); if (c.width < S) c.width = c.height = S; const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, c.width, c.height); return [c, g]; };
export function sticker(g, x, y, size, px, draw, { edge = 7, drop = 13, sd = 'a' } = {}) {
  const S = Math.max(8, Math.ceil(size * px)), [c0, g0] = scratch(0, S); g0.save(); draw(g0, S); g0.restore();
  const to = (c, dx = 0, dy = 0) => g.drawImage(c, 0, 0, S, S, x - size / 2 + dx, y - size / 2 + dy, size, size), tone = (h, col) => { h.globalCompositeOperation = 'source-in'; h.fillStyle = col; h.fillRect(0, 0, S, S); };
  const [c1, g1] = scratch(1, S), e = edge * px, n = Math.max(12, Math.min(32, Math.round(e * 2.2))); for (let i = 0; i < n; i++) g1.drawImage(c0, 0, 0, S, S, Math.cos(i * TAU / n) * e, Math.sin(i * TAU / n) * e, S, S); tone(g1, '#fff');
  const [c2, g2] = scratch(2, S); g2.drawImage(c1, 0, 0, S, S, 0, 0, S, S); tone(g2, C[sd].deep);
  g.save(); g.imageSmoothingQuality = 'high'; const a = g.globalAlpha; g.globalAlpha = a * 0.62; to(c2, drop * 0.75, drop); g.globalAlpha = a; to(c1); to(c0); g.restore();
}
