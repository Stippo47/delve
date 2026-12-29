// Round 27, the fourth board: "improve". One look, drawn properly: the burst in clean flat tones, the white border solid at
// its heart and dissolving into long parallelograms that take on each side's colour, letters cut for it, the fighters caught
// mid-attack, one hard shadow for everything. Wide, upright, and the title bar of each.
import { shoot } from './poses.js';
const TAU = Math.PI * 2, INK = '#120C24', F = 'italic $px "Franklin Gothic Heavy"', GOLD = '#FFC93C';
const C = { a: { base: '#1267F2', dark: '#0A47C4', light: '#2E93FF', glow: '#8AD0FF', deep: '#071F66', tint: ['#FFFFFF', '#D3EAFF', '#9CD0FF', '#5FB0FF'] },
  b: { base: '#E9152F', dark: '#B80A28', light: '#FF4350', glow: '#FFB3A0', deep: '#560318', tint: ['#FFFFFF', '#FFDDD6', '#FFABA3', '#FF7A78'] } };
const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const poly = (g, P) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
const fill = (g, P, c) => { poly(g, P); g.fillStyle = c; g.fill(); };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// ------------------------------------------------------------ the fighters
const PIC = 270; let A = {};
export function prepare(run) {
  A = {}; const h = run.sides.a[0], b = run.sides.b[0], sw = { kind: 'swing', dur: 0.62, wind: 0.3 };
  A.hero = shoot(run, h, 0.22, sw, 0.27); A.heroUp = shoot(run, h, 1.0, sw, 0.27); A.heroIcon = shoot(run, h, 0.35, null, 0);
  A.g1 = shoot(run, b, Math.PI + 0.3, sw, 0.12); A.g2 = shoot(run, b, Math.PI + 0.55, sw, 0.3); A.g3 = shoot(run, b, Math.PI - 0.2, sw, 0.42); A.gIcon = shoot(run, b, Math.PI + 0.3, null, 0);
  A.u1 = shoot(run, b, Math.PI * 1.5 + 0.1, sw, 0.12); A.u2 = shoot(run, b, Math.PI * 1.5 - 0.1, sw, 0.3); A.u3 = shoot(run, b, Math.PI * 1.5 - 0.75, sw, 0.42);
}
const flat = (k, col) => { const id = k + col; if (A[id]) return A[id]; const s = A[k], [c, g] = cv(s.width, s.height); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return (A[id] = c); };
const sticker = (k, w) => { const id = k + '|' + w; if (A[id]) return A[id]; const f = flat(k, '#fff'), [c, g] = cv(f.width, f.height); for (let i = 0; i < 40; i++) g.drawImage(f, Math.cos(i * TAU / 40) * w, Math.sin(i * TAU / 40) * w); return (A[id] = c); };
// a fighter: hard shadow, white edge, itself; `far` sinks it a little into its side's colour
function fighter(g, k, x, y, r, sd, { edge = 7, drop = 13, far = 0 } = {}) {
  const s = r / PIC, w = A[k].width * s, at = (im, dx = 0, dy = 0) => g.drawImage(im, x - w / 2 + dx, y - w / 2 + dy, w, w), E = Math.round(edge / s);
  const st = sticker(k, E), id = k + '|' + E, sh = flat(id, C[sd].deep);
  g.save(); g.imageSmoothingQuality = 'high'; g.globalAlpha = 0.62; at(sh, drop * 0.75, drop); g.globalAlpha = 1; at(st); at(A[k]); if (far) { g.globalAlpha = far; at(flat(k, C[sd].dark)); } g.restore();
}

// ------------------------------------------------------------ the split
// (dx, dy) runs along it; v is the way across, Red's side positive
const seam = (cx, cy, rx, ry, len) => { const l = Math.hypot(rx, ry); return { cx, cy, dx: rx / l, dy: ry / l, len }; };
const at = (S, u, v) => [S.cx + S.dx * u + S.dy * v, S.cy + S.dy * u - S.dx * v];
const half = (S, sd) => { const v = sd === 'a' ? -4000 : 4000; return [at(S, -4000, 0), at(S, 4000, 0), at(S, 4000, v), at(S, -4000, v)]; };

// One half: a flat ground, broad dark rays between clear ones, a few long bright shards flying outwards over them
function burst(g, S, sd, w, h, seed) {
  const c = C[sd], q = rnd(seed), R = Math.hypot(w, h), base = Math.atan2(S.dy, S.dx) + (sd === 'a' ? 0 : -Math.PI), P = (a, r) => [S.cx + Math.cos(a) * r, S.cy + Math.sin(a) * r];
  g.save(); poly(g, half(S, sd)); g.clip(); g.fillStyle = c.base; g.fillRect(-10, -10, w + 20, h + 20);
  let a = 0.02; while (a < Math.PI) { const ww = 0.075 + q() * 0.085; fill(g, [[S.cx, S.cy], P(base + a, R), P(base + a + ww, R)], c.dark); a += ww + 0.075 + q() * 0.075; }
  // shards: thin at the middle, a snapped, stepped outer end
  const n = 9; for (let i = 0; i < n; i++) { const m = base + (i + 0.3 + q() * 0.4) * Math.PI / n, r0 = R * (0.13 + q() * 0.1), r1 = R * (0.33 + q() * 0.17), t = 0.03 + q() * 0.022; fill(g, [P(m, r0), P(m + t, r1 * 0.86), P(m + t * 0.35, r1 * 0.84), P(m + t * 0.75, r1 * 1.18), P(m - t * 0.35, r1 * 0.95), P(m - t * 0.1, r1 * 0.93), P(m - t, r1 * 0.72)], c.light); }
  const glow = g.createRadialGradient(S.cx, S.cy, 0, S.cx, S.cy, R * 0.34); glow.addColorStop(0, c.glow); glow.addColorStop(0.35, c.glow + '88'); glow.addColorStop(1, c.glow + '00'); g.fillStyle = glow; g.fillRect(0, 0, w, h);
  const vg = g.createRadialGradient(S.cx, S.cy, R * 0.3, S.cx, S.cy, R * 0.62); vg.addColorStop(0, c.deep + '00'); vg.addColorStop(1, c.deep + 'B0'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
  g.restore();
}
// The border. Its heart is one solid piece; along each side of it lanes of long parallelograms, all cut at one angle: the
// first lane fused to the heart, then gaps open, and the pieces get fewer, shorter, thinner and more their side's colour.
function border(g, S, { core = 23, lane = 13, lanes = 8, gap = 6, long = 1, seed = 4, keep = () => true, shadow = 9 } = {}) {
  const q = rnd(seed), out = [], reach = S.len / 2 + 120, para = (u0, u1, v0, v1) => { const sk = (v1 - v0) * 1.7; return [at(S, u0, v0), at(S, u1, v0), at(S, u1 + sk, v1), at(S, u0 + sk, v1)]; };
  for (const sg of [-1, 1]) {
    const sd = sg < 0 ? 'a' : 'b'; let v = core;
    for (let j = 0; j < lanes; j++) {
      const f = j / (lanes - 1 || 1), th = lane * (1 - 0.45 * f), den = 0.72 * Math.pow(1 - f, 0.9) + 0.1; let u = -reach - q() * 200;
      while (u < reach) { const l = (120 + q() * 190) * (1 - 0.55 * f) * long; if (q() < den) { const P = sg < 0 ? para(u, u + l, -v - th, -v + (j ? 0 : 1.5)) : para(u, u + l, v - (j ? 0 : 1.5), v + th); if (keep(P)) out.push([P, C[sd].tint[Math.min(3, Math.floor(f * 4.2 * (0.75 + q() * 0.4)))], sd]); u += l + lane * (1.2 + q() * 2); } else u += l * (0.5 + q() * 0.6); }
      v += th + (j ? gap * (0.9 + f) : gap * 0.9);
    }
  }
  const heart = [at(S, -reach, -core), at(S, reach, -core), at(S, reach, core), at(S, -reach, core)];
  if (shadow) { g.save(); g.globalAlpha = 0.45; for (const [P, , sd] of out) fill(g, P.map(([x, y]) => [x + shadow * 0.75, y + shadow]), C[sd].deep); fill(g, heart.map(([x, y]) => [x + shadow * 0.75, y + shadow]), C.b.deep); g.restore(); }
  for (const [P, col] of out) fill(g, P, col); fill(g, heart, '#fff');
}

// ------------------------------------------------------------ the letters
// VS, cut from straight edges with the border's own slant; the unit is its height
const V = [[0, 0], [0.33, 0], [0.475, 0.6], [0.66, 0], [0.98, 0], [0.62, 1], [0.27, 1]], S_ = [[0.17, 0], [0.86, 0], [0.8, 0.245], [0.36, 0.245], [0.34, 0.385], [0.68, 0.385], [0.8, 0.51], [0.73, 0.86], [0.57, 1], [-0.06, 1], [0, 0.755], [0.42, 0.755], [0.45, 0.615], [0.1, 0.615], [-0.01, 0.5], [0.05, 0.12]];
function vs(g, x, y, h, { drop = 0.1, ink = 0.1 } = {}) {
  const L = [[V.map(([a, b]) => [x + (a - 0.98 - 0.0) * h, y + (b - 0.55) * h]), 'b'], [S_.map(([a, b]) => [x + (a + 0.035) * h, y + (b - 0.45) * h]), 'a']], D = h * drop;
  g.save(); g.lineJoin = 'miter'; g.miterLimit = 3;
  for (const [P] of L) { g.strokeStyle = g.fillStyle = INK; g.lineWidth = h * ink * 2; for (let i = 0; i <= 48; i++) { poly(g, P.map(([a, b]) => [a + D * 0.75 * i / 48, b + D * i / 48])); g.fill(); g.stroke(); } }
  for (const [P, sd] of L) { for (let i = 48; i >= 1; i--) fill(g, P.map(([a, b]) => [a + D * 0.75 * i / 48, b + D * i / 48]), C[sd].light); fill(g, P, '#fff'); }
  g.restore();
}
// A name: heavy italic, a hard drop in the side's deep colour, and under it a rule that breaks up like the border
function name(g, s, x, y, z, sd, { max = 9999, rule = true } = {}) {
  const k = sd === 'a' ? 1 : -1; g.save(); g.font = F.replace('$', z); const m = g.measureText(s).width; if (m > max) { z *= max / m; g.font = F.replace('$', z); } g.textAlign = k > 0 ? 'left' : 'right'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  for (let i = 24; i >= 1; i--) { g.fillStyle = g.strokeStyle = C[sd].deep; g.lineWidth = z * 0.05; const o = z * 0.085 * i / 24; g.strokeText(s, x + o * 0.75, y + o); g.fillText(s, x + o * 0.75, y + o); } g.fillStyle = '#fff'; g.fillText(s, x, y);
  if (rule) { let u = 0; const h = z * 0.13, yy = y + z * 0.2; [1.25, 0.5, 0.24, 0.12].forEach((l, i) => { const a = x + k * u * z, b = x + k * (u + l) * z, sk = -h * 0.5, P = [[a, yy], [b, yy], [b + sk, yy + h], [a + sk, yy + h]]; fill(g, P.map(([p, q]) => [p + z * 0.045, q + z * 0.06]), C[sd].deep); fill(g, P, C[sd].tint[Math.min(3, i)]); u += l + 0.1; }); }
  g.restore(); return Math.min(m, max);
}
function count(g, s, x, y, h) { g.save(); g.font = F.replace('$', h * 0.86); const w = g.measureText(s).width + h * 0.62, sk = h * 0.2, P = [[x + sk, y - h / 2], [x + w + sk, y - h / 2], [x + w - sk, y + h / 2], [x - sk, y + h / 2]]; fill(g, P.map(([a, b]) => [a + h * 0.08, b + h * 0.11]), C.b.deep); fill(g, P, GOLD); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(s, x + w / 2, y + h * 0.04); g.restore(); return w; }

// ------------------------------------------------------------ the opening
function wide(g) {
  const w = 1280, h = 720, S = seam(w / 2, h / 2, 250, h, Math.hypot(250, h)); burst(g, S, 'a', w, h, 12); burst(g, S, 'b', w, h, 31);
  const box = [[0, 40, 470, 178], [850, 555, 1280, 690]], keep = (P) => !box.some(([a, b, c, d]) => [0, 0.25, 0.5, 0.75, 1].some((t) => { const X = P[0][0] + (P[1][0] - P[0][0]) * t, Y = P[0][1] + (P[1][1] - P[0][1]) * t; return X > a && X < c && Y > b && Y < d; }));
  border(g, S, { keep });
  fighter(g, 'g2', 940, 122, 58, 'b', { edge: 6, drop: 10 }); fighter(g, 'g1', 1180, 262, 64, 'b', { edge: 6, drop: 10 }); fighter(g, 'g3', 1002, 366, 86, 'b');
  fighter(g, 'hero', 212, 462, 130, 'a', { edge: 8, drop: 15 }); vs(g, w / 2 + 2, h / 2, 172);
  name(g, 'PALADIN', 46, 122, 98, 'a'); const m = name(g, 'GOBLINS', w - 50, 648, 98, 'b'); count(g, '×3', w - 50 - m - 112, 616, 56);
}
function tall(g) {
  const w = 720, h = 1280, S = seam(w / 2, h / 2, -w, -190, Math.hypot(w, 190)); burst(g, S, 'a', w, h, 12); burst(g, S, 'b', w, h, 31); border(g, S, { core: 25, lane: 14, lanes: 8 });
  fighter(g, 'u2', 548, 838, 58, 'b', { edge: 6, drop: 10 }); fighter(g, 'u1', 560, 1003, 62, 'b', { edge: 6, drop: 10 }); fighter(g, 'u3', 232, 920, 94, 'b', { edge: 7, drop: 13 });
  fighter(g, 'heroUp', 372, 368, 130, 'a', { edge: 8, drop: 15 }); vs(g, w / 2, h / 2, 156);
  name(g, 'PALADIN', 42, 158, 104, 'a'); const m = name(g, 'GOBLINS', w - 48, 1172, 104, 'b'); count(g, '×3', w - 48 - m - 108, 1138, 56);
}
// ------------------------------------------------------------ the title bar: the same split, folded small
function bar(g, w, y, h, { hero = 0.7, gob = 0.45, z = 40 } = {}) {
  const x0 = h * 0.76, x1 = w - h * 0.72, cx = w / 2, sl = h * 0.17, cut = (a, b) => [[a - sl, y], [b - sl, y], [b + sl, y + h], [a + sl, y + h]], f = h * 0.055;
  fill(g, [[x0 - sl - f + 6, y - f + 9], [x1 - sl + f * 1.4 + 6, y - f + 9], [x1 + sl + f + 6, y + h + f + 9], [x0 + sl - f * 1.4 + 6, y + h + f + 9]], 'rgba(20,8,24,0.45)'); fill(g, [[x0 - sl - f, y - f], [x1 - sl + f * 1.4, y - f], [x1 + sl + f, y + h + f], [x0 + sl - f * 1.4, y + h + f]], '#fff');
  g.save(); poly(g, cut(x0, x1)); g.clip();
  for (const [sd, left] of [['a', hero], ['b', gob]]) {
    const k = sd === 'a' ? -1 : 1, len = (x1 - x0) / 2, e = cx + k * len * left, q = rnd(sd === 'a' ? 3 : 12); fill(g, sd === 'a' ? cut(x0 - 30, cx) : cut(cx, x1 + 30), C[sd].deep);
    fill(g, sd === 'a' ? cut(e, cx) : cut(cx, e), C[sd].base); g.save(); poly(g, sd === 'a' ? cut(e, cx) : cut(cx, e)); g.clip(); fill(g, [[0, y], [w, y], [w, y + h * 0.36], [0, y + h * 0.36]], C[sd].light); g.restore();
    // what was lost breaks off in the same long pieces
    const rows = 4, rh = h / rows; for (let j = 0; j < rows; j++) { let u = 5 + q() * 12; for (let i = 0; i < 3; i++) { const l = (30 - i * 9) * (0.6 + q() * 0.8) * h / 84, a = e + k * u, b = e + k * (u + l), Y0 = y + j * rh, s0 = sl * (Y0 - y) * 2 / h - sl, s1 = s0 + 2 * sl / rows; if (q() < 0.95 - i * 0.28) fill(g, [[a + s0, Y0 + 1.5], [b + s0, Y0 + 1.5], [b + s1, Y0 + rh - 1.5], [a + s1, Y0 + rh - 1.5]], j ? C[sd].base : C[sd].light); u += l + 7 + i * 6; } }
  }
  border(g, seam(cx, y + h / 2, sl * 2, h, h), { core: h * 0.2, lane: h * 0.075, lanes: 5, gap: h * 0.045, long: 0.17, shadow: 0, seed: 9 }); g.restore();
  fighter(g, 'heroIcon', x0 - h * 0.02, y + h * 0.5, h * 0.38, 'a', { edge: 4, drop: 5 }); fighter(g, 'gIcon', x1 + h * 0.04, y + h * 0.5, h * 0.34, 'b', { edge: 4, drop: 5 });
  vs(g, cx + 1, y + h / 2, h * 0.88, { ink: 0.075, drop: 0.08 });
  const nx = x0 + h * 0.86, room = cx - h * 1.05 - nx; name(g, 'PALADIN', nx, y + h / 2 + z * 0.36, z, 'a', { rule: false, max: room }); const cw = h * 0.8, m = name(g, 'GOBLINS', x1 - h * 0.92, y + h / 2 + z * 0.36, z, 'b', { rule: false, max: room - cw }); count(g, '×3', x1 - h * 0.92 - m - cw, y + h / 2, h * 0.4);
}
// the fight behind the bar, for judging it in place
function room(g, w, h, L) { g.fillStyle = '#C2A173'; g.fillRect(0, 0, w, h); const q = rnd(9); for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(120,85,50,0.10)'; g.beginPath(); g.ellipse(q() * w, q() * h, 60 + q() * 90, 30 + q() * 40, q() * 3, 0, TAU); g.fill(); } for (const [k, x, y, r] of L) { const s = r / PIC, W = A[k].width * s; g.fillStyle = 'rgba(30,15,10,0.22)'; g.beginPath(); g.arc(x, y + 5, r, 0, TAU); g.fill(); g.drawImage(A[k], x - W / 2, y - W / 2, W, W); } }
const frame = (w, h, k, f) => { const [c, g] = cv(w * k, h * k); g.scale(k, k); g.imageSmoothingQuality = 'high'; g.beginPath(); g.rect(0, 0, w, h); g.clip(); f(g); return c; };
const PAGES = [
  () => frame(1280, 720, 1.5, wide),
  () => frame(1280, 720, 1.5, (g) => { room(g, 1280, 720, [['hero', 500, 400, 52], ['g1', 690, 390, 38], ['g2', 745, 300, 38], ['g3', 720, 490, 38]]); bar(g, 1280, 30, 84, { z: 46 }); }),
  () => frame(720, 1280, 1.5, tall),
  () => frame(720, 1280, 1.5, (g) => { room(g, 720, 1280, [['heroUp', 330, 640, 52], ['u1', 350, 800, 38], ['u2', 455, 770, 38], ['u3', 250, 790, 38]]); bar(g, 720, 80, 78, { z: 34 }); }),
];
const pages = PAGES.length; export { pages as count };
export const sheet = (i) => PAGES[i]();
export function all() { const p = PAGES.map((f) => f()), [c, g] = cv(1758, 1500); g.fillStyle = '#17171C'; g.fillRect(0, 0, 1758, 1500); g.imageSmoothingQuality = 'high'; g.drawImage(p[0], 20, 20, 1290, 726); g.drawImage(p[1], 20, 766, 1290, 726 - 12); g.drawImage(p[2], 1330, 20, 408, 726); g.drawImage(p[3], 1330, 766, 408, 726 - 12); return c; }
