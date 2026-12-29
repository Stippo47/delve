// Round 27 (lane formula27): the tournament bracket between the battles of a cup (the designer: "id also like to see a
// tournament bracket screen, after each game will update and move onto next bracket").
//   drawBracket(g, cw, ch, cup, t, H)   cup = { teams: [{ k, name }], wins: [the winner's team index, match by match], first }
// 4 or 8 teams. Upright: half the field above, half below, the final in the middle; wide: left and right. The last
// entry of wins is the battle just fought: its loser goes dark, the winner's line lights and its tile slides on; then
// the next battle's two light up and the screen pushes in on them, and the battle's own opening slams over it.
import { TAU, INK, GOLD, C, k01, lerp, inOut, outC, back, poly, fill, seam, half, burst, border, vs, word, fit } from './video-look.js';
import { DUEL_END } from './video-duel.js';
import { DEFS } from './units.js';
import { drawCrown } from './wincard.js';
const WHITE_T = 0.2; // the white border grows over the screen at the very end: the battle's opening falls out of it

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
  if (wide) { const x = lerp(n > 4 ? 0.09 : 0.122, n > 4 ? 0.375 : 0.33, u) * cw; return [second ? cw - x : x, lerp(ch * 0.17, ch * 0.97, f)]; }
  const y = (n > 4 ? lerp(0.18, 0.435, u) : lerp(0.205, 0.415, u)) * ch; return [lerp(cw * 0.03, cw * 0.97, f), second ? ch * 1.06 - y : y];
}
export function drawBracket(g, cw, ch, cup, t, H) {
  const n = cup.teams.length, { R, slots, L } = field(cup), T = bracketTimes(cup), done = cup.wins.length, now = R[done - 1], nx = nextMatch(cup), nq = R[done], wide = cw > ch;
  const W = wide ? (n > 4 ? 84 : 104) : n > 4 ? 73 : 112, hh = wide ? (n > 4 ? 62 : 84) : n > 4 ? 58 : 92, P = (r, i) => place(cw, ch, n, r, i);
  g.save(); g.setTransform(H.dpr, 0, 0, H.dpr, 0, 0); g.globalAlpha = 1;
  // the ground: the opening's two halves, deep and quiet, the thin white border between them
  const S = seam(cw / 2, ch / 2, wide ? Math.atan2(720, 250) : Math.atan2(-190, -720)), D = Math.hypot(cw, ch), u = cw / (wide ? 1280 : 720);
  for (const sd of ['a', 'b']) { g.save(); poly(g, half(S, sd)); g.clip(); burst(g, cw / 2, ch / 2, D, sd, t * 0.5); g.globalAlpha = 0.62; g.fillStyle = C[sd].deep; g.fillRect(0, 0, cw, ch); g.restore(); }
  g.save(); g.globalAlpha = 0.16; border(g, S, t, { core: 5 * u, su: u, sv: u, shadow: 0, speed: 40 }); g.restore();

  // the push in on the next battle
  if (nx && t > T.push) { const p = Math.pow(k01((t - T.push) / (T.end - T.push)), 2.2), A = P(nq.r, nq.i * 2), B = P(nq.r, nq.i * 2 + 1), z = lerp(1, Math.min(2.3, cw / (Math.abs(A[0] - B[0]) + W * 1.3), ch / (Math.abs(A[1] - B[1]) + hh * 1.3)), p), x = lerp(cw / 2, (A[0] + B[0]) / 2, Math.min(1, p * 1.5)), y = lerp(ch / 2, (A[1] + B[1]) / 2, Math.min(1, p * 1.5)); g.translate(cw / 2, ch / 2); g.scale(z, z); g.translate(-x, -y); }

  const title = nx ? (nx.last ? 'THE FINAL' : n > 4 && nx.round === 0 ? 'QUARTER-FINALS' : 'SEMI-FINALS') : t < T.crown ? 'THE FINAL' : 'CHAMPION!';
  const tp = !nx && t > T.crown ? back((t - T.crown) / 0.35, 2.4) : done ? 1 : back(t / 0.35), ty = wide ? 30 : 58; const head = () => { if (tp > 0) { g.save(); g.translate(cw / 2, ty); g.scale(tp, tp); const z = fit(g, title, wide ? 34 : 42, cw - 50); word(g, title, 0, z * 0.36, z, { al: 'center' }); g.restore(); } }; if (nx || t < T.crown) head();

  // the lines: from each slot to the one it leads to; a won one is lit
  const path = (r, i) => { const a = P(r, i), b = P(r + 1, i >> 1); return wide ? [a, [(a[0] + b[0]) / 2, a[1]], [(a[0] + b[0]) / 2, b[1]], b] : [a, [a[0], (a[1] + b[1]) / 2], [b[0], (a[1] + b[1]) / 2], b]; };
  const along = (Q, f) => { let len = 0; const seg = Q.slice(1).map((p, i) => Math.hypot(p[0] - Q[i][0], p[1] - Q[i][1])); for (const s of seg) len += s; let d = len * f; const out = [Q[0]]; for (let i = 0; i < seg.length; i++) { if (d >= seg[i]) { out.push(Q[i + 1]); d -= seg[i]; } else { const q = seg[i] ? d / seg[i] : 0; out.push([lerp(Q[i][0], Q[i + 1][0], q), lerp(Q[i][1], Q[i + 1][1], q)]); break; } } return out; };
  const draw = (Q, w, c) => { g.beginPath(); Q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.lineWidth = w; g.strokeStyle = c; g.lineJoin = g.lineCap = 'round'; g.stroke(); };
  const mv = done ? inOut((t - T.move) / 0.55) : 1, intro = done ? 1 : outC((t - 0.25) / 0.6);
  for (const lit of [0, 1]) for (let r = 0; r < L; r++) for (let i = 0; i < slots[r].length; i++) {
    const m = R.find((q) => q.r === r && q.i === i >> 1), w = cup.wins[m.m], won = w != null && w === slots[r][i];
    if (!lit) { const Q = along(path(r, i), intro); draw(Q, 9, INK); draw(Q, 4, '#8C93C8'); }
    else if (won) { const Q = along(path(r, i), m === now ? mv : 1); draw(Q, 10, INK); draw(Q, 5, GOLD); }
  }
  // the tiles
  const tile = (who, x, y, side, { dim = 0, s = 1, glow = 0, wig = 0 } = {}) => {
    g.save(); g.translate(x, y); g.scale(s, s); if (wig) g.rotate(Math.sin(t * 16) * 0.05 * wig);
    const w = W, h = hh, c = C[side], sl = h * 0.09, nh = 18, box = (e, dx = 0, dy = 0) => [[-w / 2 - sl - e + dx, -h / 2 - e + dy], [w / 2 - sl + e * 1.3 + dx, -h / 2 - e + dy], [w / 2 + sl + e + dx, h / 2 + e + dy], [-w / 2 + sl - e * 1.3 + dx, h / 2 + e + dy]], rim = 2.6 + 3.4 * glow;
    fill(g, box(rim, 3, 4.5), 'rgba(10,5,20,0.5)'); fill(g, box(rim), glow > 0.5 && !nx ? GOLD : who == null ? '#8C93C8' : '#fff'); fill(g, box(0), who == null ? '#1B1A3C' : c.base);
    if (who == null) { word(g, '?', 0, h * 0.17, h * 0.46, { al: 'center', col: '#8C93C8' }); g.restore(); return; }
    const T0 = cup.teams[who], im = H.pic(T0.k);
    g.save(); poly(g, box(0)); g.clip(); g.save(); g.globalAlpha = 0.9; burst(g, 0, -nh / 2, w * 0.9, side, t * 0.6); g.restore();
    if (im && im.naturalWidth !== 0) { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, z = (h - nh + 12) / Math.max(iw, ih); g.drawImage(im, -iw * z / 2, -nh / 2 - ih * z / 2, iw * z, ih * z); }
    g.fillStyle = c.deep; g.fillRect(-w, h / 2 - nh, w * 2, nh + 2); g.restore();
    const nm = (T0.name || DEFS[T0.k].name).toUpperCase(), z = fit(g, nm, 14.5, w - 12); word(g, nm, sl * 0.8, h / 2 - nh / 2 + z * 0.35, z, { al: 'center', deep: c.deep, rim: 0 });
    if (dim) { g.globalAlpha = 0.7 * dim; fill(g, box(rim + 0.6), '#0C0A1E'); g.globalAlpha = 1; }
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
      if (up > 0) { g.save(); g.globalAlpha = 0.6 * up; g.fillStyle = '#0E0B18'; g.fillRect(0, 0, cw, ch); g.globalAlpha = 0.5 * up; g.translate(p[0], p[1]); g.rotate(t * 0.25); g.fillStyle = GOLD; for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(0, 0); g.lineTo(D, -D * 0.107); g.lineTo(D, D * 0.107); g.fill(); } g.restore(); head(); }
      const s = 1 + (wide ? 0.85 : 1.1) * q, hop = up ? 7 * Math.abs(Math.sin((t - T.crown) * 4.2)) : 0; tile(who, p[0], p[1] - hop, sd0, { s, glow: up, wig: up });
      if (up) drawCrown(g, p[0], p[1] - hop - hh / 2 * s - 20 * q, 30 * q, 1);
    }
  }
  for (const a of later) tile(...a);
  if (pulse) { const A = P(nq.r, nq.i * 2), B = P(nq.r, nq.i * 2 + 1), q = (t - T.next - 0.12) / 0.16, tight = n > 4 && !wide && nq.r === 0; if (q > 0) { g.save(); g.globalAlpha = k01(q * 2); vs(g, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - (tight ? 9 : 0), (tight ? 21 : wide ? 30 : 34) * lerp(2.2, 1, k01(q))); g.restore(); } }
  g.setTransform(H.dpr, 0, 0, H.dpr, 0, 0);
  if (cup.from) { const a = 1 - k01(t / 0.3); if (a > 0) { g.save(); g.globalAlpha = a; burst(g, cw / 2, ch / 2, D, cup.from, t + DUEL_END); g.restore(); } } // out of the winner's colour
  if (nx && t > T.end - WHITE_T) { const q = k01((t - T.end + WHITE_T) / (WHITE_T - 0.02)), p = q * q; border(g, S, t, { core: D * 0.62 * p, su: u, sv: u * (0.4 + q), shadow: 0, speed: 60, grow: () => k01(q * 4) }); }
  g.restore();
}
