// Round 27 (lane formula27): the tournament bracket between the battles of a cup (the designer: "id also like to see a
// tournament bracket screen, after each game will update and move onto next bracket").
//   drawBracket(g, cw, ch, cup, t, H)   cup = { teams: [{ k, name }], wins: [the winner's team index, match by match], first }
// 4 or 8 teams. Upright: half the field above, half below, the final in the middle; wide: left and right. The last
// entry of wins is the battle just fought: its loser goes dark, the winner's line lights and its tile slides on; then
// the next battle's two light up and the screen pushes in on them, and the battle's own opening slams over it.
import { COL, INK, PALE, big, fit, vs } from './video-duel.js';
import { DEFS } from './units.js';
import { drawCrown } from './wincard.js';
const TAU = Math.PI * 2, k01 = (v) => Math.max(0, Math.min(1, v)), lerp = (a, b, t) => a + (b - a) * t;
const inOut = (t) => { t = k01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, outC = (t) => 1 - Math.pow(1 - k01(t), 3);
const back = (t, c = 1.6) => { t = k01(t); return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const GOLD = '#FFC93C';

// Which slots a match is between: match m of round r. Round r's slots are numbered 0.. from the first half to the second.
export function rounds(n) { const out = []; for (let r = 0, c = n / 2, m = 0; c >= 1; r++, c /= 2) for (let i = 0; i < c; i++, m++) out.push({ m, r, i }); return out; }
// who stands in each slot of each round, given the wins so far
function field(cup) {
  const n = cup.teams.length, R = rounds(n), slots = [cup.teams.map((_, i) => i)];
  for (const { m, r, i } of R) { (slots[r + 1] || (slots[r + 1] = []))[i] = cup.wins[m] ?? null; }
  return { R, slots, L: Math.log2(n) };
}
export const nextMatch = (cup) => { const { R, slots } = field(cup), q = R[cup.wins.length]; return q ? { a: slots[q.r][q.i * 2], b: slots[q.r][q.i * 2 + 1], round: q.r, last: q.m === R.length - 1 } : null; };
export const TIMES = { open: { next: 1.15, push: 1.75, end: 2.35 }, mid: { out: 0.45, move: 0.85, next: 1.6, push: 2.15, end: 2.75 }, final: { out: 0.45, move: 0.85, crown: 1.55, end: 4.6 } };
export const bracketTimes = (cup) => (!cup.wins.length ? TIMES.open : nextMatch(cup) ? TIMES.mid : TIMES.final);

function place(cw, ch, n, r, i) { // the middle of slot i of round r; round L is the champion's
  const L = Math.log2(n), wide = cw > ch; if (r === L) return [cw / 2, wide ? ch * 0.57 : ch * 0.53];
  const per = n / 2 / 2 ** r, second = i >= per, j = second ? i - per : i, f = (j + 0.5) / per, u = r / (L - 1 || 1);
  if (wide) { const x = lerp(n > 4 ? 0.085 : 0.105, n > 4 ? 0.375 : 0.33, u) * cw; return [second ? cw - x : x, lerp(ch * 0.17, ch * 0.97, f)]; }
  const y = (n > 4 ? lerp(0.18, 0.435, u) : lerp(0.205, 0.415, u)) * ch; return [lerp(cw * 0.01, cw * 0.99, f), second ? ch * 1.06 - y : y];
}
export function drawBracket(g, cw, ch, cup, t, H) {
  const n = cup.teams.length, { R, slots, L } = field(cup), T = bracketTimes(cup), done = cup.wins.length, now = R[done - 1], nx = nextMatch(cup), nq = R[done], wide = cw > ch;
  const W = wide ? (n > 4 ? 84 : 104) : n > 4 ? 76 : 112, hh = wide ? (n > 4 ? 62 : 84) : n > 4 ? 58 : 92, P = (r, i) => place(cw, ch, n, r, i);
  g.save(); g.setTransform(H.dpr, 0, 0, H.dpr, 0, 0); g.globalAlpha = 1;
  // the ground: dark, a blue half and a red half cut along the opening's own slant
  g.fillStyle = '#171426'; g.fillRect(0, 0, cw, ch);
  const lg = wide ? g.createLinearGradient(0, 0, cw, 0) : g.createLinearGradient(0, 0, 0, ch); lg.addColorStop(0, '#1D3A86'); lg.addColorStop(0.5, '#1B1730'); lg.addColorStop(1, '#7A1A26'); g.fillStyle = lg; g.fillRect(0, 0, cw, ch);
  g.save(); g.globalAlpha = 0.05; g.fillStyle = '#FFF'; g.translate(cw / 2, ch / 2); g.rotate(-0.4); const D = Math.hypot(cw, ch); for (let x = -D; x < D; x += 74) g.fillRect(x + (t * 14) % 74, -D, 30, D * 2); g.restore();

  // the push in on the next battle
  if (nx && t > T.push) { const p = Math.pow(k01((t - T.push) / (T.end - T.push)), 2.2), A = P(nq.r, nq.i * 2), B = P(nq.r, nq.i * 2 + 1), z = lerp(1, Math.min(2.3, cw / (Math.abs(A[0] - B[0]) + W * 1.3), ch / (Math.abs(A[1] - B[1]) + hh * 1.3)), p), x = lerp(cw / 2, (A[0] + B[0]) / 2, Math.min(1, p * 1.5)), y = lerp(ch / 2, (A[1] + B[1]) / 2, Math.min(1, p * 1.5)); g.translate(cw / 2, ch / 2); g.scale(z, z); g.translate(-x, -y); }

  const title = nx ? (nx.last ? 'THE FINAL' : n > 4 && nx.round === 0 ? 'QUARTER-FINALS' : 'SEMI-FINALS') : t < T.crown ? 'THE FINAL' : 'CHAMPION!';
  const tp = !nx && t > T.crown ? back((t - T.crown) / 0.35, 2.4) : done ? 1 : back(t / 0.35), ty = wide ? 30 : 58; if (tp > 0) { g.save(); g.translate(cw / 2, ty); g.scale(tp, tp); big(g, title, 0, 0, fit(g, title, wide ? 28 : 34, cw - 50), 'center', '#FFFFFF', INK, 0.12); g.restore(); }

  // the lines: from each slot to the one it leads to; a won one is lit
  const path = (r, i) => { const a = P(r, i), b = P(r + 1, i >> 1); return wide ? [a, [(a[0] + b[0]) / 2, a[1]], [(a[0] + b[0]) / 2, b[1]], b] : [a, [a[0], (a[1] + b[1]) / 2], [b[0], (a[1] + b[1]) / 2], b]; };
  const along = (Q, f) => { let len = 0; const seg = Q.slice(1).map((p, i) => Math.hypot(p[0] - Q[i][0], p[1] - Q[i][1])); for (const s of seg) len += s; let d = len * f; const out = [Q[0]]; for (let i = 0; i < seg.length; i++) { if (d >= seg[i]) { out.push(Q[i + 1]); d -= seg[i]; } else { const q = seg[i] ? d / seg[i] : 0; out.push([lerp(Q[i][0], Q[i + 1][0], q), lerp(Q[i][1], Q[i + 1][1], q)]); break; } } return out; };
  const draw = (Q, w, c) => { g.beginPath(); Q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.lineWidth = w; g.strokeStyle = c; g.lineJoin = g.lineCap = 'round'; g.stroke(); };
  const mv = done ? inOut((t - T.move) / 0.55) : 1, intro = done ? 1 : outC((t - 0.25) / 0.6);
  for (const lit of [0, 1]) for (let r = 0; r < L; r++) for (let i = 0; i < slots[r].length; i++) {
    const m = R.find((q) => q.r === r && q.i === i >> 1), w = cup.wins[m.m], won = w != null && w === slots[r][i];
    if (!lit) { const Q = along(path(r, i), intro); draw(Q, 9, INK); draw(Q, 4, '#5B5580'); }
    else if (won) { const Q = along(path(r, i), m === now ? mv : 1); draw(Q, 10, INK); draw(Q, 5, GOLD); }
  }
  // the tiles
  const tile = (who, x, y, side, { dim = 0, s = 1, glow = 0, wig = 0 } = {}) => {
    g.save(); g.translate(x, y); g.scale(s, s); if (wig) g.rotate(Math.sin(t * 16) * 0.05 * wig);
    const w = W, h = hh, c = COL[side];
    if (glow) { g.fillStyle = PALE; g.globalAlpha = glow; H.rr(g, -w / 2 - 6, -h / 2 - 6, w + 12, h + 12, 15); g.fill(); g.globalAlpha = 1; }
    const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); if (who == null) { gr.addColorStop(0, '#2B2646'); gr.addColorStop(1, '#211C38'); } else { gr.addColorStop(0, c.hi); gr.addColorStop(1, c.lo); }
    H.rr(g, -w / 2, -h / 2, w, h, 10); g.fillStyle = gr; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
    if (who == null) { big(g, '?', 0, 1, h * 0.42, 'center', '#6A638F', INK, 0); g.restore(); return; }
    const T0 = cup.teams[who], im = H.pic(T0.k), nh = 17;
    g.save(); H.rr(g, -w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 8); g.clip();
    if (im && im.naturalWidth !== 0) { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, z = (h - nh + 12) / Math.max(iw, ih); g.drawImage(im, -iw * z / 2, -nh / 2 - ih * z / 2, iw * z, ih * z); }
    g.fillStyle = INK; g.globalAlpha = 0.86; g.fillRect(-w / 2, h / 2 - nh, w, nh); g.globalAlpha = 1;
    g.restore();
    const nm = (T0.name || DEFS[T0.k].name).toUpperCase(); g.fillStyle = '#FFF'; g.textAlign = 'center'; g.textBaseline = 'middle'; const z = fit(g, nm, 11.5, w - 10); g.font = `900 ${z}px "Segoe UI Black", "Arial Black", sans-serif`; g.fillText(nm, 0, h / 2 - nh / 2);
    if (dim) { H.rr(g, -w / 2, -h / 2, w, h, 10); g.globalAlpha = 0.68 * dim; g.fillStyle = '#120F1E'; g.fill(); g.globalAlpha = 1; }
    g.restore();
  };
  const sideOf = (r, i) => (i % 2 ? 'b' : 'a');
  const pulse = nx && t > T.next ? 1 : 0, later = [];
  for (let r = 0; r < L; r++) for (let i = 0; i < slots[r].length; i++) {
    const m = R.find((q) => q.r === r && q.i === i >> 1), w = cup.wins[m.m], who = slots[r][i], [x, y] = P(r, i), from = r && R.find((q) => q.r === r - 1 && q.i === i);
    let dim = w != null && w !== who ? 1 : 0, s = 1; if (dim && m === now) { const q = k01((t - T.out) / 0.22); dim = q; s = 1 - 0.1 * Math.sin(q * Math.PI); }
    if (w != null && w !== who) s *= lerp(1, 0.92, dim);
    if (!done) s *= Math.max(0, back((t - 0.1 - (r * 0.18 + i * 0.035)) / 0.3)); if (s <= 0) continue;
    if (from && from === now) { tile(null, x, y, 'a', { s }); continue; } // (its new tenant is on its way)
    if (pulse && m === nq) later.push([who, x, y, sideOf(r, i), { s: s * (1 + 0.13 * back((t - T.next) / 0.25, 3)), glow: 0.95 * k01((t - T.next) / 0.12) }]);
    else tile(who, x, y, sideOf(r, i), { dim, s });
  }
  if (now) { // the winner on its way to the next slot
    const Q = along(path(now.r, slots[now.r][now.i * 2] === cup.wins[done - 1] ? now.i * 2 : now.i * 2 + 1), mv), p = Q.at(-1), who = cup.wins[done - 1], sd0 = slots[now.r][now.i * 2] === who ? 'a' : 'b', land = k01((t - T.move - 0.5) / 0.25);
    if (nx) { const o = { s: 1 + 0.16 * Math.sin(mv * Math.PI) + 0.1 * Math.sin(land * Math.PI) }, isNext = pulse && nq.r === now.r + 1 && nq.i === now.i >> 1; if (isNext) { o.glow = 0.95 * k01((t - T.next) / 0.12); o.s *= 1 + 0.13 * back((t - T.next) / 0.25, 3); } later.push([who, p[0], p[1], mv < 0.5 ? sd0 : sideOf(now.r + 1, now.i), o]); }
    else { // the champion
      const q = back((t - T.crown) / 0.4, 2), up = k01((t - T.crown) / 0.2);
      if (up > 0) { g.save(); g.globalAlpha = 0.6 * up; g.fillStyle = '#0E0B18'; g.fillRect(0, wide ? 52 : 84, cw, ch); g.globalAlpha = 0.5 * up; g.translate(p[0], p[1]); g.rotate(t * 0.25); g.fillStyle = GOLD; for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(0, 0); g.lineTo(D * 0.42, -D * 0.045); g.lineTo(D * 0.42, D * 0.045); g.fill(); } g.restore(); }
      const s = 1 + (wide ? 0.85 : 1.1) * q, hop = up ? 7 * Math.abs(Math.sin((t - T.crown) * 4.2)) : 0; tile(who, p[0], p[1] - hop, sd0, { s, glow: up, wig: up });
      if (up) drawCrown(g, p[0], p[1] - hop - hh / 2 * s - 20 * q, 30 * q, 1);
    }
  }
  for (const a of later) tile(...a);
  if (pulse) { const A = P(nq.r, nq.i * 2), B = P(nq.r, nq.i * 2 + 1), q = (t - T.next - 0.12) / 0.16, tight = n > 4 && !wide && nq.r === 0; if (q > 0) { g.save(); g.globalAlpha = k01(q * 2); vs(g, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - (tight ? 9 : 0), (tight ? 21 : wide ? 30 : 34) * lerp(2.2, 1, k01(q)), 0.1, PALE); g.restore(); } }
  if (cup.from) { const a = 1 - k01(t / 0.3); if (a > 0) { g.setTransform(H.dpr, 0, 0, H.dpr, 0, 0); g.globalAlpha = a; g.fillStyle = COL[cup.from].mid; g.fillRect(0, 0, cw, ch); } } // out of the winner's colour
  g.restore();
}
