// Round 27 (lane formula27): the fight drawn so it can be read, for the videos only (CLR.on, set by video.js for
// &intro=duel; off, nothing here runs and the game draws as before). The designer: "work on general readability. in
// regards in many things overlap, particle effects, attack effects, depth, etc. try to make the art style more coherent."
//   - only a blade's sweep and a shot may cross a body; everything else (bursts, spells, what a status gives off, every
//     particle) lies on the floor under the fighters
//   - the floor is laid back a step, every fighter wears its side's colour round its outline and one hard shadow, down
//     and to the right, as in the opening
//   - a sweep is one thin clean cut in its side's colour; no bars, marks or rings over or round anyone
//   - bodies standing in each other are drawn a little apart (drawing only)
//   - a death: a cut of white, the side's long pieces thrown out over the floor, the body flung up, turning, and down hard
// Nothing here uses the sim's dice or changes it.
import { C, TAU, k01, lerp, outC, rnd, fill } from './video-look.js';
// The designer, of all of that at once: "i dont like the battle readability change". So the fight draws as the game does,
// with only the deaths kept; each part is a switch, off, for stills: &look=edge,white,floor,spot,under,apart,cut,shadow,wash,zone,close
const LOOK = Object.fromEntries((new URLSearchParams(typeof location !== 'undefined' ? location.search : '').get('look') || '').split(',').filter(Boolean).map((k) => [k, true])), NONE = {};
export const lookOf = () => LOOK;
export const CLR = { on: false, L: NONE, side: () => null, falls: [], t: 0, right: [1, 0], down: [0, 1] };
export const clrOn = (run, rot) => { CLR.on = true; CLR.L = LOOK; CLR.side = (u) => run.world.battle.side[u.team] || null; CLR.right = rot ? [0, 1] : [1, 0]; CLR.down = rot ? [-1, 0] : [0, 1]; CLR.falls = run.show.falls || (run.show.falls = []); CLR.t = run.show.vt; };
export const clrOff = () => { CLR.on = false; CLR.L = NONE; };
const EDGE = { a: '#4FA6FF', b: '#FF5560' }, CUT = { a: ['#8FCBFF', '#FFFFFF'], b: ['#FF9D93', '#FFFFFF'] };
export const clrEdge = (u) => { const s = CLR.side(u); return s ? { color: LOOK.white ? '#FFFFFF' : EDGE[s], a: 1, w: LOOK.white ? 1.7 : 1.45 } : null; };
export const clrCut = (u) => CUT[u && CLR.side(u)] || CUT.a;
export const clrFloor = (g, w) => { if (LOOK.spot) return spot(g, w); g.fillStyle = 'rgba(20,13,42,0.4)'; g.fillRect(-400, -400, w.W + 800, w.H + 800); };

// The room dark but for a pool of light round the fight.
function spot(g, w) {
  const P = w.units.filter((u) => !u.dead && !u.downed && !u.hidden); if (!P.length) return; const x = P.reduce((a, u) => a + u.x, 0) / P.length, y = P.reduce((a, u) => a + u.y, 0) / P.length, r = 150 + Math.max(...P.map((u) => Math.hypot(u.x - x, u.y - y)));
  const q = g.createRadialGradient(x, y, r * 0.55, x, y, r * 1.35); q.addColorStop(0, 'rgba(10,6,28,0)'); q.addColorStop(1, 'rgba(10,6,28,0.78)'); g.fillStyle = q; g.fillRect(-900, -900, w.W + 1800, w.H + 1800);
}

// A patch a spell leaves: one flat pool of its colour, its edge long pieces going round.
export function clrZone(g, x, y, r, col, t) {
  g.save(); g.globalAlpha = 0.16; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 0.6; const n = Math.max(8, Math.round(r / 7));
  for (let i = 0; i < n; i++) { const a = i * TAU / n + t * 0.35, w = TAU / n * 0.3, R = r - 1.5; fill(g, [[a - w, R], [a + w, R], [a + w * 0.8, R - 5], [a - w * 1.2, R - 5]].map(([b, q]) => [x + Math.cos(b) * q, y + Math.sin(b) * q]), col); }
  g.restore();
}

// ---------------------------------------------------------------- standing apart
// How far each fighter is drawn from where it is: enough that no body hides more than a sliver of another. Eased, so
// nobody jumps; the bigger of two gives less way.
export function apart(run, dt, set) {
  const us = run.world.units.filter((u) => !u.dead && !u.downed && !u.hidden && !u.def.segment && !u.partOf && !u.linkTo && !u.fixed && !u.def.draw && !(u.hop > 6)), M = run.show.aparts || (run.show.aparts = new Map());
  const P = us.map((u) => { const o = M.get(u) || [0, 0], r = u.vr || u.r; return { u, x: u.x, y: u.y, r, m: r * r }; });
  for (let n = 0; n < 6; n++) for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
    const a = P[i], b = P[j]; let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); const need = (a.r + b.r) * 1.12; if (d >= need) continue;
    if (d < 0.5) { dx = Math.cos(a.u.id * 2.4); dy = Math.sin(a.u.id * 2.4); d = 1; } const q = (need - d) * 0.5 / (a.m + b.m) / d; a.x -= dx * q * b.m; a.y -= dy * q * b.m; b.x += dx * q * a.m; b.y += dy * q * a.m;
  }
  const k = 1 - Math.exp(-dt / 0.11), live = new Set(us);
  for (const p of P) { const o = M.get(p.u) || [0, 0], dx = p.x - p.u.x, dy = p.y - p.u.y, l = Math.hypot(dx, dy), c = l > 26 ? 26 / l : 1; o[0] += (dx * c - o[0]) * k; o[1] += (dy * c - o[1]) * k; M.set(p.u, o); if (Math.abs(o[0]) + Math.abs(o[1]) > 0.05) { set(p.u, 'x', p.u.x + o[0]); set(p.u, 'y', p.u.y + o[1]); } }
  for (const u of M.keys()) if (!live.has(u)) M.delete(u);
}

// ---------------------------------------------------------------- deaths
export const FLY = 0.62; // how long a body is in the air
// Whoever fell since the last frame: { u or c (its corpse), sd, x, y, a: the way it is thrown, r, t }
export function noteFalls(run) {
  const s = run.show, L = s.falls || (s.falls = []), seen = s.fell || (s.fell = new Set()), w = run.world;
  for (const sd of ['a', 'b']) for (const u of run.sides[sd]) {
    if (!u.dead && !u.downed) { if (seen.delete(u)) for (const f of L) if (f.u === u) f.up = true; continue; } // (brought back)
    if (seen.has(u)) continue; seen.add(u);
    const c = u.downed ? null : w.corpses.filter((c) => c.kind === u.kind && !c._fall).sort((p, q) => Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y))[0], v = c || u;
    const f = { u, c, sd, x: u.x, y: u.y, a: Math.hypot(v.kx || 0, v.ky || 0) > 4 ? Math.atan2(v.ky, v.kx) : u.hitA || 0, r: u.vr || u.r, t: s.vt, n: L.length, solo: run.sides[sd].length === 1 || !!u.def.boss, spin: L.length % 2 ? 1 : -1 };
    { const d = f.r * (f.solo ? 1.1 : 1.7), X = u.x + Math.cos(f.a) * d, Y = u.y + Math.sin(f.a) * d, p = f.r * 0.9; f.x1 = Math.max(p, Math.min(w.W - p, X)); f.y1 = Math.max(p, Math.min(w.H - p, Y)); } // (it lands inside the room)
    if (c) c._fall = f; u._fall = f; L.push(f);
  }
  return L;
}
// the body of a fall now: how high (0..1), how far it has gone, how it has turned, how dark it lies
export function fallPose(f) {
  const t = CLR.t - f.t, p = k01(t / FLY), up = 4 * p * (1 - p), b = k01((t - FLY) / 0.2), hop = t > FLY ? 4 * b * (1 - b) * 0.12 : 0;
  return { air: p < 1, h: up + hop, x: lerp(f.x, f.x1, outC(t / (FLY + 0.15))), y: lerp(f.y, f.y1, outC(t / (FLY + 0.15))), turn: f.spin * (f.solo ? 1 : 1.5) * TAU * outC(t / FLY), lit: 1 - k01((t - FLY * 0.75) / 0.2), flash: t < 0.1, t, fade: f.c ? 1 - k01((t - 1.7) / 0.5) : 1 };
}
const bar = (g, x, y, a, l, h, c, sh = 0) => { const ux = Math.cos(a), uy = Math.sin(a), sk = h * 0.85, P = [[-l / 2, -h / 2], [l / 2, -h / 2], [l / 2 - sk, h / 2], [-l / 2 - sk, h / 2]].map(([m, n]) => [x + ux * m - uy * n, y + uy * m + ux * n]); if (sh) fill(g, P.map(([m, n]) => [m + (CLR.right[0] + CLR.down[0]) * sh, n + (CLR.right[1] + CLR.down[1]) * sh]), 'rgba(18,10,34,0.4)'); fill(g, P, c); };
// on the floor, under everyone: the pieces thrown out, then the ground jumping where the body lands
export function fallsUnder(g) {
  for (const f of CLR.falls) { const t = CLR.t - f.t, big = f.solo ? 1.55 : 1; if (t > 1.5 || t < 0) continue; const q = rnd(f.n * 131 + 17), T = C[f.sd].tint;
    const n = f.solo ? 26 : 16; for (let i = 0; i < n; i++) { const a = f.a + (i % 3 ? (q() - 0.5) * 2.2 : (q() - 0.5) * TAU), sp = f.r * (3.4 + q() * 4.4) * big, len = f.r * (0.9 + q() * 1.5) * big, h = f.r * (0.16 + q() * 0.2) * big, life = 0.42 + q() * 0.32, p = t / life; q(); if (p >= 1) continue; const d = f.r * 0.6 + sp * outC(p), e = 1 - p * p; bar(g, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, a, len * e, h * (0.35 + 0.65 * e), i % 4 === 0 ? '#FFFFFF' : i % 4 === 1 ? C[f.sd].light : T[1 + i % 3], 3); }
    const P = fallPose(f), l = (t - FLY) / 0.34; if (l > 0 && l < 1) { const x = P.x, y = P.y, m = 11; for (let i = 0; i < m; i++) { const a = (i + q() * 0.5) * TAU / m, d = f.r * lerp(1, 2.3, outC(l)) * big, L = f.r * 0.62 * (1 - l) * big; bar(g, x + Math.cos(a) * d, y + Math.sin(a) * d, a, L * 1.5, f.r * 0.2 * (1 - l) * big, i % 2 ? '#E9DDC9' : '#FFFFFF'); } } }
}
// over everyone, for a tenth of a second or two: the cut
export function fallsOver(g) {
  for (const f of CLR.falls) { const t = CLR.t - f.t, T = f.solo ? 0.26 : 0.17, big = f.solo ? 1.5 : 1; if (t < 0 || t > T) continue; const p = t / T, a = f.a + (f.n % 2 ? 0.62 : -0.62), L = f.r * 9 * big * (0.45 + 0.55 * outC(p * 2)), h = f.r * 0.62 * big * (1 - p * p), x = f.x + Math.cos(f.a) * f.r * 0.4, y = f.y + Math.sin(f.a) * f.r * 0.4; bar(g, x, y, a, L * 1.04, h * 1.9, C[f.sd].light); bar(g, x, y, a, L, h, '#FFFFFF'); if (f.solo) { bar(g, x, y, a + Math.PI / 2, L * 0.7, h * 1.4, C[f.sd].light); bar(g, x, y, a + Math.PI / 2, L * 0.66, h * 0.7, '#FFFFFF'); } }
}
// how hard the picture shakes now, and how much the clock holds its breath (0..1), for the last fall
export const fallShake = () => { let v = 0; for (const f of CLR.falls) { const t = CLR.t - f.t; if (t >= 0 && t < 0.3) v = Math.max(v, (f.solo ? 10 : 5) * (1 - t / 0.3)); const l = t - FLY; if (l >= 0 && l < 0.2) v = Math.max(v, (f.solo ? 6 : 2.5) * (1 - l / 0.2)); } return v; };
