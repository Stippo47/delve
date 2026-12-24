// Round 27: the second design board. The designer, on the first: "6 paper is the best. still none great though. added a
// picture closer to the vibe i want [two saturated halves bursting from the middle, white VS]. i wnat the middle to be a
// fractured white border. (long parallelograms), and the snametags to be placed like how we have them".
// One direction, six ways: how the border breaks, and how much paper or ink is in it. Stills only.
import { put, flat, cutout, text, poly, rnd, rad, grain, floor, cv } from './board.js';
export { prepare } from './board.js';
const W = 1280, H = 720, TAU = Math.PI * 2, F = 'italic 900 $px "Segoe UI Black", "Arial Black", sans-serif';
const PAL = { a: { hi: '#2FA0FF', mid: '#0B66F0', lo: '#0638A8', deep: '#04206B' }, b: { hi: '#FF4B55', mid: '#E8102C', lo: '#A3051F', deep: '#5E0313' } };
const SOFT = { a: { hi: '#6FB4F2', mid: '#3F86DB', lo: '#2A60AE', deep: '#1B3F78' }, b: { hi: '#F58672', mid: '#E2574A', lo: '#B53A35', deep: '#7A2222' } };

const LOOKS = [
  { name: 'Closest to your picture', note: 'glossy burst, white border broken into medium pieces', frac: { lanes: 7, w: 19, len: [110, 330], gap: 26, spread: 0.55 } },
  { name: 'With the paper from 6', note: 'cut-paper burst, soft shadows, sticker edges', paper: 1, frac: { lanes: 6, w: 23, len: [120, 330], gap: 24, spread: 0.55 } },
  { name: 'Big break', note: 'a few large chunks knocked out of line', edge: 1, frac: { lanes: 4, w: 36, len: [190, 420], gap: 30, spread: 0.4 } },
  { name: 'Splinters', note: 'many long thin pieces flying out into both sides', edge: 1, frac: { lanes: 17, w: 11, len: [120, 460], gap: 60, spread: 1 } },
  { name: 'Game outline', note: 'thick dark outlines like the fighters have', ink: 1, frac: { lanes: 5, w: 27, len: [130, 340], gap: 30, spread: 0.5 } },
  { name: 'Leaning the other way', note: 'number 2, tilted like your picture', paper: 1, lean: -1, frac: { lanes: 6, w: 23, len: [120, 330], gap: 24, spread: 0.55 } },
];

const seam = (w, h, run) => { const l = Math.hypot(run, h); return { cx: w / 2, cy: h / 2, dx: run / l, dy: h / l, len: l }; }; // (dx, dy) runs down it
const at = (S, u, v) => [S.cx + S.dx * u + S.dy * v, S.cy + S.dy * u - S.dx * v]; // u along it, v across (Red's way is +)
const half = (S, sd) => { const v = sd === 'a' ? -3000 : 3000; return [at(S, -3000, 0), at(S, 3000, 0), at(S, 3000, v), at(S, -3000, v)]; };

// One half: bright at the middle, long uneven shards thrown out from it, some snapped partway
function burst(g, S, sd, C, L, seed) {
  const c = C[sd], q = rnd(seed), R = Math.hypot(W, H), base = Math.atan2(S.dy, S.dx) + (sd === 'a' ? 0 : -Math.PI);
  g.save(); poly(g, half(S, sd)); g.clip(); g.fillStyle = L.paper ? c.mid : rad(g, S.cx, S.cy, R * 0.62, c.hi, c.mid, c.lo); g.fillRect(-50, -50, W + 100, H + 100);
  const P = (a, r) => [S.cx + Math.cos(a) * r, S.cy + Math.sin(a) * r];
  let a = 0; const wedges = []; while (a < Math.PI) { const w = 0.05 + q() * 0.13; wedges.push([base + a, base + a + w]); a += w + 0.015 + q() * 0.07; }
  wedges.forEach(([a0, a1], i) => {
    const tone = [c.hi, c.lo, c.mid, c.lo, c.hi][i % 5], r0 = 40 + q() * 90, brk = R * (0.2 + q() * 0.22), slip = (q() - 0.5) * 0.07, m = (a0 + a1) / 2;
    g.save(); if (L.paper) { g.shadowColor = 'rgba(10,8,40,0.38)'; g.shadowBlur = 14; g.shadowOffsetY = 4; g.globalAlpha = 1; } else g.globalAlpha = 0.55 + q() * 0.3;
    g.fillStyle = tone; poly(g, i % 3 ? [P(m, r0), P(a0, R), P(a1, R)] : [P(m, r0), P(a0, brk), P(a0 - 0.035 + slip, brk * 0.93), P(a0 - 0.02, R), P(a1 + 0.02, R), P(a1 + slip, brk * 1.12), P(a1 + 0.03, brk * 1.18)]); g.fill();
    if (L.ink) { g.globalAlpha = 0.35; g.lineWidth = 3; g.strokeStyle = c.deep; g.stroke(); } g.restore();
  });
  if (!L.paper) { g.fillStyle = rad(g, S.cx, S.cy, 330, 'rgba(255,255,255,0.42)', 'rgba(255,255,255,0)'); g.fillRect(0, 0, W, H); g.fillStyle = rad(g, S.cx, S.cy, R * 0.6, 'rgba(0,0,0,0)', 'rgba(0,0,0,0)', 'rgba(5,0,30,0.38)'); g.fillRect(0, 0, W, H); }
  g.restore();
}
// The border: long white parallelograms lying along the seam in lanes, each cut on the slant, knocked a little out of
// line; the middle is left open for the VS. k scales it down for the title bar.
function pieces(S, fr, seed, { open = 0, k = 1, reach = S.len / 2 + 80 } = {}) {
  const q = rnd(seed), out = [], n = fr.lanes, w = fr.w * k;
  for (let i = 0; i < n; i++) {
    const c = i - (n - 1) / 2, far = Math.abs(c) / Math.max(1, (n - 1) / 2), v0 = c * (w + 3 * k) * (1 + far * fr.spread * (n > 10 ? 1.1 : 0.35));
    let u = -reach - q() * fr.len[0] * k;
    while (u < reach) {
      const l = (fr.len[0] + q() * (fr.len[1] - fr.len[0])) * k * (1 - far * 0.35), th = w * (0.92 + q() * 0.3) * (1 - far * 0.3), v = v0 + (q() - 0.5) * w * (0.22 + far * 0.4), sk = th * 1.5, keep = q() > far * far * fr.spread * 0.95;
      const mid = u + l / 2, hit = open && Math.abs(v) < open * 1.5 && u < open * 0.72 && u + l > -open * 0.72;
      if (keep && !hit) out.push([at(S, u, v - th / 2), at(S, u + l, v - th / 2), at(S, u + l + sk, v + th / 2), at(S, u + sk, v + th / 2)]);
      else if (keep && mid < 0 && u < -open * 0.72 - 50 * k) out.push([at(S, u, v - th / 2), at(S, -open * 0.72 - sk, v - th / 2), at(S, -open * 0.72, v + th / 2), at(S, u + sk, v + th / 2)]);
      else if (keep && u + l > open * 0.72 + 50 * k && hit) out.push([at(S, open * 0.72, v - th / 2), at(S, u + l, v - th / 2), at(S, u + l + sk, v + th / 2), at(S, open * 0.72 + sk, v + th / 2)]);
      u += l + (0.25 + q() * 0.5 + far * far * 1.4) * fr.gap * k;
    }
  }
  return out;
}
function border(g, P, L, k = 1) {
  g.save(); g.lineJoin = 'miter';
  if (L.ink) for (const p of P) { poly(g, p); g.lineWidth = 16 * k; g.strokeStyle = '#17131F'; g.stroke(); }
  for (const p of P) { g.save(); if (L.paper) { g.shadowColor = 'rgba(10,8,40,0.45)'; g.shadowBlur = 16 * k; g.shadowOffsetY = 5 * k; } poly(g, p); g.fillStyle = L.paper ? '#FFFBF1' : '#FFFFFF'; g.fill(); g.restore(); }
  g.restore();
}
// VS: white, each letter thrown on the other side's colour, as in the picture
function vs(g, x, y, z, C, L) {
  const o = z * 0.055, dx = z * 0.37;
  for (const [s, sd, px] of [['V', 'b', -dx], ['S', 'a', dx * 0.84]]) {
    if (L.ink) text(g, s, x + px, y, z, F, { fill: '#17131F', stroke: '#17131F', w: z * 0.17 });
    g.save(); if (L.paper) { g.shadowColor = 'rgba(10,8,40,0.5)'; g.shadowBlur = z * 0.09; g.shadowOffsetY = z * 0.03; }
    for (let i = 5; i >= 1; i--) text(g, s, x + px + o * i / 5, y + o * i / 5, z, F, { fill: C[sd].mid, stroke: C[sd].mid, w: z * 0.02 }); g.restore();
    text(g, s, x + px, y, z, F, { fill: '#fff' });
  }
}
const name = (g, s, x, y, z, al, L, C) => { const k = al === 'left' ? 1 : -1; g.save(); if (!L.ink) { g.shadowColor = 'rgba(5,0,40,0.45)'; g.shadowBlur = 12; g.shadowOffsetY = 4; } text(g, s, x, y, z, F, { al, ...(L.ink ? { stroke: '#17131F', w: z * 0.2 } : {}) }); g.fillStyle = L.ink ? '#17131F' : '#fff'; const w = z * 1.45, h = z * 0.13; if (L.ink) { g.fillRect(x + (k > 0 ? -5 : -w - 5), y + z * 0.55 - 5, w + 10, h + 10); g.fillStyle = '#fff'; } g.fillRect(x + (k > 0 ? 0 : -w), y + z * 0.55, w, h); g.restore(); };

function big(g, L) {
  const C = L.paper ? SOFT : PAL, S = seam(W, H, 270 * (L.lean || 1)), st = (k, x, y, r) => { g.save(); if (L.paper) { g.shadowColor = 'rgba(10,8,40,0.45)'; g.shadowBlur = 22; g.shadowOffsetY = 9; } else if (!L.ink) { g.save(); g.filter = 'blur(12px)'; put(g, flat(k, 'rgba(5,0,40,0.55)'), x + 8, y + 16, r); g.restore(); } put(g, L.paper || L.edge ? cutout(k, '#FFFDF6', 17) : k, x, y, r); g.restore(); };
  burst(g, S, 'a', C, L, 11); burst(g, S, 'b', C, L, 29);
  border(g, pieces(S, L.frac, 17, { open: 118 }), L);
  const d = L.lean === -1 ? 40 : 0;
  st('heroR', 236 - d * 0.5, 428, 146); st('gobL', 1000 + d, 158 + d * 0.4, 78); st('gobL', 1152, 290, 78); st('gobL', 992 + d, 375, 78);
  vs(g, S.cx, S.cy, 225, C, L);
  name(g, 'PALADIN', 52, 82, 74, 'left', L, C); name(g, 'GOBLINS', W - 52, 612, 74, 'right', L, C);
  if (L.paper) grain(g, 0.035);
}
// The title bar: the same two halves, folded small; what each side has left stays bright, against the broken border
function bar(g, L) {
  const C = L.paper ? SOFT : PAL, y = 24, h = 92, S = seam(W, h, 26 * (L.lean || 1)); S.cy = y + h / 2; const sl = 13 * (L.lean || 1), q = (a, b) => [[a - sl, y], [b - sl, y], [b + sl, y + h], [a + sl, y + h]];
  g.save(); g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 16; g.shadowOffsetY = 5; poly(g, q(22, W - 22)); g.fillStyle = L.ink ? '#17131F' : '#FFFBF1'; g.lineWidth = L.ink ? 14 : 9; g.strokeStyle = g.fillStyle; g.lineJoin = 'miter'; g.fill(); g.stroke(); g.restore();
  g.save(); poly(g, q(22, W - 22)); g.clip();
  for (const [sd, x0, x1, left] of [['a', 0, W / 2, 0.7], ['b', W / 2, W, 0.45]]) {
    const len = W / 2 - 22, e = sd === 'a' ? W / 2 - len * left : W / 2 + len * left; poly(g, q(x0 - 20, x1 + (sd === 'a' ? 0 : 20))); g.fillStyle = C[sd].deep; g.fill();
    g.save(); poly(g, sd === 'a' ? q(e, x1) : q(x0, e)); g.clip(); g.fillStyle = C[sd].mid; g.fillRect(0, y, W, h); const r = rnd(sd === 'a' ? 5 : 8);
    for (let i = 0; i < 16; i++) { const v = r(), t = (i / 16 - 0.5) * 2.4, dir = sd === 'a' ? -1 : 1; g.fillStyle = i % 2 ? C[sd].hi : C[sd].lo; g.globalAlpha = 0.7; poly(g, [[W / 2, S.cy], [W / 2 + dir * 640, S.cy + t * 190], [W / 2 + dir * 640, S.cy + t * 190 + 16 + v * 26]]); g.fill(); } g.restore();
  }
  border(g, pieces(S, { ...L.frac, lanes: Math.min(L.frac.lanes, 8), spread: 0.3, len: [70, 150], gap: 26 }, 23, { k: 0.5, open: 0, reach: 90 }), L, 0.4); g.restore();
  const e = L.paper || L.edge ? (k) => cutout(k, '#FFFDF6', 17) : (k) => k; put(g, e('hero0'), 84, 70, 39); put(g, e('gob0'), W - 84, 70, 36);
  const o = L.ink ? { stroke: '#17131F', w: 10 } : {}; g.save(); g.shadowColor = 'rgba(0,0,20,0.6)'; g.shadowBlur = 7; g.shadowOffsetY = 2; text(g, 'PALADIN', 142, 71, 42, F, { al: 'left', ...o }); text(g, 'GOBLINS ×3', W - 142, 71, 42, F, { al: 'right', ...o }); g.restore();
  text(g, 'VS', W / 2, 70, 66, F, { fill: L.ink ? '#17131F' : C.a.deep, stroke: L.ink ? '#17131F' : C.a.deep, w: 16 }); vs(g, W / 2, 70, 66, C, { });
}
export const count = LOOKS.length;
export function sheet(i) {
  const L = LOOKS[i], top = 84, low = 330, [c, g] = cv(W, top + H + 16 + low); g.fillStyle = '#17171C'; g.fillRect(0, 0, c.width, c.height);
  const T = `${i + 1}  ${L.name}`; text(g, T, 24, 44, 44, '700 $px "Segoe UI"', { al: 'left' }); g.font = '700 44px "Segoe UI"'; const x = 24 + g.measureText(T).width + 26; text(g, L.note, x, 48, 24, '400 $px "Segoe UI"', { al: 'left', fill: '#B9B9C6', max: W - x - 20 });
  g.save(); g.translate(0, top); g.beginPath(); g.rect(0, 0, W, H); g.clip(); big(g, L); g.restore();
  g.save(); g.translate(0, top + H + 16); g.beginPath(); g.rect(0, 0, W, low); g.clip(); floor(g, W, low); for (const [k, X, Y, r] of [['heroR', 560, 240, 50], ['gobL', 700, 205, 36], ['gobL', 745, 275, 36], ['gobL', 815, 215, 36]]) put(g, k, X, Y, r); bar(g, L); g.restore();
  return c;
}
export function all() { const s = 0.5, cw = W * s, chh = (84 + H + 16 + 330) * s, rows = Math.ceil(count / 2), [c, g] = cv(cw * 2 + 60, (chh + 20) * rows + 20); g.fillStyle = '#17171C'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; LOOKS.forEach((_, i) => g.drawImage(sheet(i), 20 + (i % 2) * (cw + 20), 20 + Math.floor(i / 2) * (chh + 20), cw, chh)); return c; }
