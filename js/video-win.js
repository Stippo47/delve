// Round 27 (lane formula27): the winner's moment ("work on... the winner screen": bigger), the end of every battle film
// (video-duel.js) and, in gold, of a cup (video-bracket.js). In the board's own units: 1280 x 720 or 720 x 1280.
import { TAU, INK, GOLD, C, k01, lerp, inOut, outC, back, rnd, fill, font, fit, word } from './video-look.js';
import { drawCrown } from './wincard.js';
const piece = (g, x, y, a, l, h, c) => { const ux = Math.cos(a), uy = Math.sin(a), sk = h * 0.85; fill(g, [[-l / 2, -h / 2], [l / 2, -h / 2], [l / 2 - sk, h / 2], [-l / 2 - sk, h / 2]].map(([m, n]) => [x + ux * m - uy * n, y + uy * m + ux * n]), c); };
// where the winners stand [x, y, r], the first the biggest
export const WIN_SPOTS = { wide: { 1: [[290, 400, 122]], 2: [[230, 440, 98], [420, 262, 72]], 3: [[272, 462, 92], [130, 236, 58], [420, 246, 62]], 4: [[284, 480, 86], [110, 300, 52], [280, 200, 54], [450, 300, 54]], 5: [[290, 490, 82], [96, 370, 48], [180, 196, 48], [380, 196, 48], [474, 370, 48]] },
  tall: { 1: [[360, 510, 150]], 2: [[270, 580, 118], [520, 360, 88]], 3: [[360, 610, 112], [170, 370, 74], [550, 370, 74]], 4: [[360, 640, 104], [130, 470, 64], [360, 330, 66], [590, 470, 64]], 5: [[360, 650, 100], [110, 540, 58], [210, 330, 58], [510, 330, 58], [610, 540, 58]] } };
// The star of long pieces turning behind them.
export function winStar(g, x, y, r, t, gold = false) {
  const p = back(t / 0.45, 1.6); if (p <= 0) return; const L = []; r *= 1.35;
  for (const [n, r0, l, h, sp, c] of [[14, 1.12, 1.5, 0.27, 0.22, gold ? GOLD : '#FFFFFF'], [14, 1.3, 0.8, 0.17, 0.22, gold ? '#FFFFFF' : GOLD]]) for (let i = 0; i < n; i++) { const a = (i + (c === GOLD) * 0.5 + (l < 1) * 0.5) * TAU / n + t * sp, q = 1 + 0.1 * Math.sin(t * 5 + i * 2.4), len = r * l * q * p; L.push([x + Math.cos(a) * (r * r0 * p + len / 2), y + Math.sin(a) * (r * r0 * p + len / 2), a, len, r * h * p, c]); }
  for (const q of L) piece(g, q[0] + 9, q[1] + 12, q[2], q[3], q[4], 'rgba(10,4,30,0.35)'); for (const q of L) piece(g, ...q);
}
// Long pieces coming down behind everything, turning over as they fall.
export function winRain(g, w, h, sd, t, n = 46) {
  if (t <= 0) return; const q = rnd(911), T = sd ? [...C[sd].tint, GOLD, GOLD] : [GOLD, '#FFE7A0', '#FFFFFF', GOLD, C.a.light, C.b.light];
  for (let i = 0; i < n; i++) { const x0 = q() * w, sp = 190 + q() * 260, y0 = -60 - q() * h * 1.1, l = 26 + q() * 34, hh = 9 + q() * 9, a = -0.5 + q(), f = 3 + q() * 4, c = T[Math.floor(q() * T.length)], y = y0 + sp * t; if (y > h + 60 || y < -60) continue; const flat = Math.abs(Math.cos(t * f + i)); piece(g, x0 + Math.sin(t * 2 + i) * 22 + 5, y + 7, a, l, hh * (0.25 + 0.75 * flat), 'rgba(10,4,30,0.3)'); piece(g, x0 + Math.sin(t * 2 + i) * 22, y, a, l, hh * (0.25 + 0.75 * flat), c); }
}
// A word stamped down letter by letter, x its left edge (or its middle, al 'center').
export function stamp(g, s, x, y, z, t, { al = 'left', deep = INK, col = '#fff', gap = 0.06, live = 0 } = {}) {
  g.save(); g.font = font(z); const W = g.measureText(s).width; let u = al === 'center' ? x - W / 2 : x; const at = []; for (let i = 0; i < s.length; i++) at.push(u + g.measureText(s.slice(0, i)).width); g.restore();
  for (let i = 0; i < s.length; i++) { const p = k01((t - i * gap) / 0.17); if (p <= 0 || s[i] === ' ') continue; const e = t - i * gap - 0.17, k = p < 1 ? lerp(2.6, 1, p * p) : 1 + 0.1 * Math.exp(-e * 12) * Math.cos(e * 34), cw = wideOf(g, s[i], z), hop = live && e > 0.5 ? -live * Math.max(0, Math.sin((t * 1.25 - i * 0.09) * TAU)) : 0; g.save(); g.globalAlpha *= Math.min(1, p * 2.5); g.translate(at[i] + cw / 2, y - z * 0.36 + hop); g.scale(k, k); word(g, s[i], 0, z * 0.36, z, { al: 'center', deep, col }); g.restore(); }
  return W;
}
const wideOf = (g, s, z) => { g.save(); g.font = font(z); const w = g.measureText(s).width; g.restore(); return w; };
export const crownOn = (g, x, y, r, t) => { const p = back(t / 0.4, 2.2); if (p <= 0) return; const s = r * 0.5 * p, drop = (1 - outC(t / 0.3)) * -160; g.save(); g.translate(x, y + drop); g.rotate(-0.12 + 0.05 * Math.sin(t * 4)); drawCrown(g, 5, 8, s * 1.02, 0.25); drawCrown(g, 0, 0, s, 1); g.restore(); };
// The two lines: who, and what they did. t: seconds since the screen opened.
export function winWords(g, w, h, W, sd, t, name, what) {
  const deep = C[sd].deep, x = W ? 566 : w / 2, al = W ? 'left' : 'center', room = W ? w - 566 - 56 : w - 80, two = W && name.length > 11 && name.includes(' ') ? name.split(' ') : null;
  const z1 = two ? Math.min(...two.map((s) => fit(g, s, 128, room))) : fit(g, name, W ? 150 : 124, room), z2 = fit(g, what, W ? 210 : 214, room), y1 = W ? (two ? 236 : 326) : h * 0.725, y2 = W ? (two ? 566 : Math.min(526, y1 + z2 * 1.0 + 16)) : y1 + z2 * 0.86 + 12;
  (two || [name]).forEach((s, i) => stamp(g, s, x, y1 + i * z1 * 0.92, z1, t - 0.12 - i * 0.12, { al, deep, gap: 0.03 }));
  stamp(g, what, x - (W ? 8 : 0), y2, z2, t - 0.42, { al, deep, col: GOLD, live: 12 });
}
