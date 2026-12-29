// Round 27 (lane formula27): the tournament bracket between the battles of a cup (the designer: "id also like to see a
// tournament bracket screen, after each game will update and move onto next bracket").
//   drawBracket(g, cw, ch, cup, t, H)   cup = { teams: [{ k, name }], wins: [the winner's team index, match by match], first }
// 4 or 8 teams. Upright: half the field above, half below, the final in the middle; wide: left and right. The last
// entry of wins is the battle just fought: its loser goes dark, the winner's line lights and its tile slides on; then
// the next battle's two light up and the screen pushes in on them, and the battle's own opening slams over it.
import { TAU, INK, GOLD, C, k01, lerp, inOut, outC, back, poly, fill, seam, at, half, burst, border, vs, word, fit, sticker } from './video-look.js';
import { DUEL_END } from './video-duel.js';
import { WIN_SPOTS, winStar, winRain, winWords, crownOn } from './video-win.js';
import { DEFS } from './units.js';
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
export const TIMES = { open: { next: 1.15, push: 1.75, end: 2.35 }, mid: { out: 0.45, move: 0.85, next: 1.6, push: 2.15, end: 2.75 }, final: { out: 0.45, move: 0.85, crown: 1.5, end: 5.4 } };
export const bracketTimes = (cup) => (!cup.wins.length ? TIMES.open : nextMatch(cup) ? TIMES.mid : TIMES.final);

// The layout, in the board's own units (1280 x 720, 720 x 1280): each round's tiles as big as the screen holds, [w, h, then
// the middles of its slots in the first half]; the second half is the same turned over. Four fill the corners.
const LAY = {
  w4: [[300, 212, [176, 226], [176, 566]], [250, 194, [480, 396]]], w8: [[196, 132, [112, 158], [112, 306], [112, 454], [112, 602]], [196, 150, [326, 232], [326, 528]], [206, 176, [522, 380]]],
  t4: [[314, 226, [180, 284], [540, 284]], [326, 188, [360, 522]]], t8: [[164, 176, [94, 226], [271, 226], [449, 226], [626, 226]], [262, 172, [184, 424], [536, 424]], [290, 150, [360, 606]]] };
const lay = (cw, ch, n) => LAY[(cw > ch ? 'w' : 't') + n];
function place(cw, ch, n, r, i) { // the middle of slot i of round r (screen px); round L is the champion's
  const L = Math.log2(n), wide = cw > ch, u = cw / (wide ? 1280 : 720), H = ch / u; if (r === L) return [cw / 2, ch / 2];
  const per = n / 2 / 2 ** r, second = i >= per, q = lay(cw, ch, n)[r][2 + (second ? i - per : i)];
  if (wide) return [(second ? 1280 - q[0] : q[0]) * u, (q[1] + (H - 720) / 2) * u];
  return [q[0] * u, (second ? H - q[1] + 62 : q[1]) * u];
}
export function drawBracket(g, cw, ch, cup, t, H) {
  const n = cup.teams.length, { R, slots, L } = field(cup), T = bracketTimes(cup), done = cup.wins.length, now = R[done - 1], nx = nextMatch(cup), nq = R[done], wide = cw > ch;
  const P = (r, i) => place(cw, ch, n, r, i), Z = lay(cw, ch, n), u = cw / (wide ? 1280 : 720), size = (r) => [Z[Math.min(r, L - 1)][0] * u, Z[Math.min(r, L - 1)][1] * u];
  g.save(); g.setTransform(H.dpr, 0, 0, H.dpr, 0, 0); g.globalAlpha = 1;
  // the ground: the opening's two halves, deep and quiet, the thin white border between them
  const S = seam(cw / 2, ch / 2, wide ? Math.atan2(720, 250) : Math.atan2(-190, -720)), D = Math.hypot(cw, ch);
  for (const sd of ['a', 'b']) { g.save(); poly(g, half(S, sd)); g.clip(); burst(g, cw / 2, ch / 2, D, sd, t * 0.5); g.globalAlpha = 0.45; g.fillStyle = C[sd].deep; g.fillRect(0, 0, cw, ch); g.restore(); }
  g.save(); g.globalAlpha = 0.3; border(g, S, t, { core: 5 * u, su: u, sv: u, shadow: 0, speed: 40 }); g.restore();

  // the push in on the next battle
  if (nx && t > T.push) { const p = Math.pow(k01((t - T.push) / (T.end - T.push)), 2.2), A = P(nq.r, nq.i * 2), B = P(nq.r, nq.i * 2 + 1), [W, hh] = size(nq.r), z = lerp(1, Math.min(2.3, cw / (Math.abs(A[0] - B[0]) + W * 1.3), ch / (Math.abs(A[1] - B[1]) + hh * 1.3)), p), x = lerp(cw / 2, (A[0] + B[0]) / 2, Math.min(1, p * 1.5)), y = lerp(ch / 2, (A[1] + B[1]) / 2, Math.min(1, p * 1.5)); g.translate(cw / 2, ch / 2); g.scale(z, z); g.translate(-x, -y); }

  const title = nx ? (nx.last ? 'THE FINAL' : n > 4 && nx.round === 0 ? 'QUARTER-FINALS' : 'SEMI-FINALS') : t < T.crown ? 'THE FINAL' : 'CHAMPION!';
  const tp = !nx && t > T.crown ? back((t - T.crown) / 0.35, 2.4) : done ? 1 : back(t / 0.35), ty = (wide ? 52 : n > 4 ? 72 : 92) * u; const head = () => { if (tp > 0) { g.save(); g.translate(cw / 2, ty); g.scale(tp, tp); const z = fit(g, title, (wide ? 74 : n > 4 ? 76 : 88) * u, cw - 50 * u); word(g, title, 0, z * 0.36, z, { al: 'center' }); g.restore(); } }; if (nx || t < T.crown) head();

  // the lines: from each slot to the one it leads to; a won one is lit
  const path = (r, i) => { const a = P(r, i), b = P(r + 1, i >> 1); return r === L - 1 ? [a, b] : wide ? [a, [b[0], a[1]], b] : [a, [a[0], b[1]], b]; };
  const along = (Q, f) => { let len = 0; const seg = Q.slice(1).map((p, i) => Math.hypot(p[0] - Q[i][0], p[1] - Q[i][1])); for (const s of seg) len += s; let d = len * f; const out = [Q[0]]; for (let i = 0; i < seg.length; i++) { if (d >= seg[i]) { out.push(Q[i + 1]); d -= seg[i]; } else { const q = seg[i] ? d / seg[i] : 0; out.push([lerp(Q[i][0], Q[i + 1][0], q), lerp(Q[i][1], Q[i + 1][1], q)]); break; } } return out; };
  const draw = (Q, w, c) => { g.beginPath(); Q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.lineWidth = w; g.strokeStyle = c; g.lineJoin = g.lineCap = 'round'; g.stroke(); };
  const mv = done ? inOut((t - T.move) / 0.55) : 1, intro = done ? 1 : outC((t - 0.25) / 0.6);
  for (const lit of [0, 1]) for (let r = 0; r < L; r++) for (let i = 0; i < slots[r].length; i++) {
    const m = R.find((q) => q.r === r && q.i === i >> 1), w = cup.wins[m.m], won = w != null && w === slots[r][i];
    if (!lit) { const Q = along(path(r, i), intro); draw(Q, 24 * u, INK); draw(Q, 12 * u, '#8C93C8'); }
    else if (won) { const Q = along(path(r, i), m === now ? mv : 1); draw(Q, 28 * u, INK); draw(Q, 16 * u, GOLD); }
  }
  // the tiles
  const tile = (who, x, y, side, { dim = 0, s = 1, glow = 0, wig = 0, r = 0, rq = r } = {}) => { // (rq: part way between two rounds' sizes)
    const [w0, h0] = size(Math.floor(rq)), [w1, h1] = size(Math.ceil(rq)), W = lerp(w0, w1, rq % 1), hh = lerp(h0, h1, rq % 1);
    g.save(); g.translate(x, y); g.scale(s, s); if (wig) g.rotate(Math.sin(t * 16) * 0.05 * wig);
    const w = W, h = hh, c = C[side], sl = h * 0.075, nh = Math.min(h * 0.24, 50 * u), box = (e, dx = 0, dy = 0) => [[-w / 2 - sl - e + dx, -h / 2 - e + dy], [w / 2 - sl + e * 1.3 + dx, -h / 2 - e + dy], [w / 2 + sl + e + dx, h / 2 + e + dy], [-w / 2 + sl - e * 1.3 + dx, h / 2 + e + dy]], rim = (6 + 7 * glow) * u;
    fill(g, box(rim, 8 * u, 12 * u), 'rgba(10,5,20,0.5)'); fill(g, box(rim), glow > 0.5 && !nx ? GOLD : who == null ? '#8C93C8' : '#fff'); fill(g, box(0), who == null ? '#1B1A3C' : c.base);
    if (who == null) { word(g, '?', 0, h * 0.17, h * 0.46, { al: 'center', col: '#8C93C8' }); g.restore(); return; }
    const T0 = cup.teams[who], im = H.pic(T0.k);
    g.save(); poly(g, box(0)); g.clip(); g.save(); g.globalAlpha = 0.9; burst(g, 0, -nh / 2, w * 0.9, side, t * 0.6); g.restore();
    if (im && im.naturalWidth !== 0) { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, z = (h - nh) * 1.08 / Math.max(iw, ih); sticker(g, 0, -nh / 2, Math.max(iw, ih) * z * 1.14, H.dpr * 1.6, (q, S) => { q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; const m = S / 1.14 / Math.max(iw, ih); q.drawImage(im, S / 2 - iw * m / 2, S / 2 - ih * m / 2, iw * m, ih * m); }, { sd: side, edge: 4.5 * u, drop: 9 * u }); }
    g.fillStyle = c.deep; g.fillRect(-w, h / 2 - nh, w * 2, nh + 2); g.restore();
    const nm = (T0.name || DEFS[T0.k].name).toUpperCase(), z = fit(g, nm, nh * 0.84, w - 24 * u); word(g, nm, sl * 0.8, h / 2 - nh / 2 + z * 0.35, z, { al: 'center', deep: c.deep, rim: 0 });
    if (dim) { g.globalAlpha = 0.7 * dim; fill(g, box(rim + 0.6), '#0C0A1E'); g.globalAlpha = 1; }
    g.restore();
  };
  const sideOf = (r, i) => (i % 2 ? 'b' : 'a');
  const pulse = nx && t > T.next ? 1 : 0, later = [], first8 = n > 4 && nx && nq.r === 0, lift = first8 ? 0.04 : 0.13; // (eight: the first round stands close, so a pair lifts less, and wide its VS goes beside the names)
  for (let r = 0; r < L; r++) for (let i = 0; i < slots[r].length; i++) {
    const m = R.find((q) => q.r === r && q.i === i >> 1), w = cup.wins[m.m], who = slots[r][i], [x, y] = P(r, i), from = r && R.find((q) => q.r === r - 1 && q.i === i);
    let dim = w != null && w !== who ? 1 : 0, s = 1; if (dim && m === now) { const q = k01((t - T.out) / 0.22); dim = q; s = 1 - 0.1 * Math.sin(q * Math.PI); }
    if (w != null && w !== who) s *= lerp(1, 0.92, dim);
    if (!done) s *= Math.max(0, back((t - 0.1 - (r * 0.18 + i * 0.035)) / 0.3)); if (s <= 0) continue; const o = { r };
    if (from && from === now) { tile(null, x, y, 'a', { ...o, s }); continue; } // (its new tenant is on its way)
    if (pulse && m === nq) later.push([who, x, y, sideOf(r, i), { ...o, s: s * (1 + lift * back((t - T.next) / 0.25, 3)), glow: 0.95 * k01((t - T.next) / 0.12) }]);
    else tile(who, x, y, sideOf(r, i), { ...o, dim, s });
  }
  if (now) { // the winner on its way to the next slot
    const Q = along(path(now.r, slots[now.r][now.i * 2] === cup.wins[done - 1] ? now.i * 2 : now.i * 2 + 1), mv), p = Q.at(-1), who = cup.wins[done - 1], sd0 = slots[now.r][now.i * 2] === who ? 'a' : 'b', land = k01((t - T.move - 0.5) / 0.25);
    if (nx) { const o = { s: 1 + 0.16 * Math.sin(mv * Math.PI) + 0.1 * Math.sin(land * Math.PI), rq: now.r + mv }, isNext = pulse && nq.r === now.r + 1 && nq.i === now.i >> 1; if (isNext) { o.glow = 0.95 * k01((t - T.next) / 0.12); o.s *= 1 + lift * back((t - T.next) / 0.25, 3); } later.push([who, p[0], p[1], mv < 0.5 ? sd0 : sideOf(now.r + 1, now.i), o]); }
    else { // the champion: up to the middle, then the whole screen is theirs
      tile(who, p[0], p[1], sd0, { rq: now.r, s: 1 + 0.35 * mv, glow: mv });
      const c = t - T.crown; if (c > 0) champion(g, cw, ch, cup.teams[who], sd0, c, H);
    }
  }
  for (const a of later) tile(...a);
  if (pulse) { const A = P(nq.r, nq.i * 2), B = P(nq.r, nq.i * 2 + 1), q = (t - T.next - 0.12) / 0.16; if (q > 0) { g.save(); g.globalAlpha = k01(q * 2); vs(g, (A[0] + B[0]) / 2 + (first8 && wide ? (A[0] < cw / 2 ? 1 : -1) * 104 * u : 0), (A[1] + B[1]) / 2 - 0, (n > 4 ? (nq.r === L - 1 ? 84 : 60) : wide ? (nq.r ? 104 : 92) : nq.r ? 86 : 104) * u * lerp(2.2, 1, k01(q))); g.restore(); } }
  g.setTransform(H.dpr, 0, 0, H.dpr, 0, 0);
  if (cup.from) { const a = 1 - k01(t / 0.3); if (a > 0) { g.save(); g.globalAlpha = a; burst(g, cw / 2, ch / 2, D, cup.from, t + DUEL_END); g.restore(); } } // out of the winner's colour
  if (nx && t > T.end - WHITE_T) { const q = k01((t - T.end + WHITE_T) / (WHITE_T - 0.02)), p = q * q; border(g, S, t, { core: D * 0.62 * p, su: u, sv: u * (0.4 + q), shadow: 0, speed: 60, grow: () => k01(q * 4) }); }
  g.restore();
}
// The champion's screen: the battle's winner screen, bigger still, in gold.
function champion(g, cw, ch, T0, sd, t, H) {
  const W = cw > ch, K = cw / (W ? 1280 : 720), w = cw / K, h = ch / K, D = Math.hypot(w, h), im = H.pic(T0.k), dy = h - (W ? 720 : 1280), [x, y0, r0] = WIN_SPOTS[W ? 'wide' : 'tall'][1][0], y = y0 + dy / 2, open = outC(t / 0.32), S = seam(w / 2, h / 2, W ? Math.atan2(720, 250) : Math.atan2(-190, -720));
  g.save(); g.setTransform(H.dpr * K, 0, 0, H.dpr * K, 0, 0); const sh = t > 0.55 && t < 1 ? Math.sin(t * 74) * 9 * Math.exp(-(t - 0.55) * 9) : 0; g.translate(0, sh);
  g.save(); poly(g, [at(S, -4000, -D * open), at(S, 4000, -D * open), at(S, 4000, D * open), at(S, -4000, D * open)]); g.clip(); burst(g, x, y, D * 0.8, sd, t * 1.6); winRain(g, w, h, null, t, 74); winStar(g, x, y, r0 * 1.12, t - 0.12, true); g.restore();
  if (open < 1) for (const q of [-1, 1]) fill(g, [at(S, -4000, q * D * open), at(S, 4000, q * D * open), at(S, 4000, q * (D * open - 26)), at(S, -4000, q * (D * open - 26))], '#fff');
  const p = back((t - 0.1) / 0.5, 1.7), beat = 0.9, u = t > 0.9 ? ((t - 0.9) % beat) / beat : 0, n = Math.floor((t - 0.9) / beat), up = 4 * u * (1 - u), r = r0 * 1.12 * p * (1 + 0.05 * up);
  if (im && p > 0.02) { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; g.save(); g.translate(x, y - up * r0 * 0.18); g.rotate(Math.sin(t * 5) * 0.06 + (t > 0.9 && n % 3 === 1 ? TAU * inOut(u) : 0)); sticker(g, 0, 0, r * 3.5, H.dpr * K, (q, S) => { q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; const m = S * 0.86 / Math.max(iw, ih); q.drawImage(im, S / 2 - iw * m / 2, S / 2 - ih * m / 2, iw * m, ih * m); }, { sd, edge: 11, drop: 17 }); g.restore(); }
  crownOn(g, x, y - up * r0 * 0.18 - r * 1.5, r0 * 1.35, t - 0.62);
  winWords(g, w, h, W, sd, t - 0.28, (T0.name || DEFS[T0.k].name).toUpperCase(), 'CHAMPION!'); g.restore();
}
