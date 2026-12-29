// Round 27 (lane formula27): the formula every Delve battle video follows, from the designer's own drawing: "this is what
// i want the into to look like for the delve battles. but like much better and animated. then will animate out, will
// cleanly morph into the title bar ui for battle status, they will fight, then at the end will zoom into the final blow
// in slow motion, then back out to everyone remaining (maybe spinning/wiggling like they are celebrating)... for
// nametags, when the camera is zoomed in enough will show a nametag over characters (for now will just show "your name
// here")."                                                                         &intro=duel  (js/video.js)
//   0.00  all white; it falls in to the border between Blue's and Red's halves, breaking up at its edges into long pieces
//   0.42  VS stamps down on it; the fighters (the real ones, alive, drawn by the game) wind up and swing at each other
//   FOLD  the halves, the VS, the names and the fighters fold into the title bar, the border's pieces scattering
//   (the look, all of it: video-look.js, from the board the designer picked)
//   the fight: each half of the bar is that side's health, draining towards the VS
//   the last blow (VIDEO.slow, VIDEO.focus from the film tool's search): the clock eases down, the camera pushes in
//   after it: back out to every winner standing, who hop, spin and wiggle; the winner's half takes the whole bar
// Nothing here uses the sim's dice, and what the drawing changes on a unit is put back before the next step.
import { view, drawActor } from './render.js';
import { DEFS } from './units.js';
import { standing } from './battle.js';
import { drawCrown } from './wincard.js';
import { TAU, INK, C, k01, lerp, outC, inOut, back, rnd, poly, fill, seam, half, burst, border, chip, vs, word, rule, fit, tally, tallyW, sticker, font } from './video-look.js';

export const FOLD = 2.15, FOLD_T = 0.55, DUEL_T = FOLD + 0.42; // (the fight starts just before the bar has settled)
const SLOW_FROM = 50, SLOW_RAMP = 38, SLOW = 0.2;              // sim steps before the blow the slow-down starts, how long it eases, how slow
const HOLD_T = 0.7, BACK_T = 0.55;                              // seconds after the blow still slow, then easing back to full speed
export const PARTY_AT = 1.0;                                    // seconds after the blow the camera leaves it for the winners
export const DUEL_END = 4.4;                                    // the film's length after the blow
const WIPE_T = 0.45;                                            // (a cup) the bar grows over the screen at the very end
const wide = () => !view.rot;

// ---------------------------------------------------------------- the clock
export function duelClock(run, dt, V) {
  const s = run.show;
  if (s.vt < DUEL_T) return 0;
  if (run.phase === 'fight') {
    if (V.slow && s.steps >= V.slow - SLOW_FROM) return dt * lerp(1, SLOW, inOut((s.steps - V.slow + SLOW_FROM) / SLOW_RAMP));
    return dt * V.speed;
  }
  if (s.endVt == null) s.endVt = s.vt;
  return dt * lerp(SLOW, 1, inOut((s.vt - s.endVt - HOLD_T) / BACK_T));
}
export const duelSlow = (run, V) => !!V.slow && run.phase === 'fight' && run.show.steps >= V.slow - SLOW_FROM;
const after = (run) => (run.phase === 'fight' || run.show.endVt == null ? -1 : run.show.vt - run.show.endVt);
export const duelDone = (run) => after(run) >= DUEL_END;

// The camera's shot (video.js framing), or null for its own framing of the fight.
export function duelShot(run, V) {
  const s = run.show, t = after(run), unit = (sd, i) => (i >= 0 && run.sides[sd] && run.sides[sd][i]) || null;
  if (t >= PARTY_AT && run.winner && run.winner !== 'draw') {
    const us = standing(run, run.winner); if (!us.length) return null;
    let x0 = 9e9, x1 = -9e9, y0 = 9e9, y1 = -9e9;
    for (const u of us) { const r = u.vr || u.r; x0 = Math.min(x0, u.x - r); x1 = Math.max(x1, u.x + r); y0 = Math.min(y0, u.y - r); y1 = Math.max(y1, u.y + r); }
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, ex: (x1 - x0) / 2 + 95, ey: (y1 - y0) / 2 + 95, lo: 0.25, hi: 1.55, ease: [0.3, 0.42], lag: 0.12, still: true };
  }
  const b = s.blow || V.focus; if (!b || !(duelSlow(run, V) || t >= 0)) return null;
  const v = unit(b.side, b.v), k = unit(b.side === 'a' ? 'b' : 'a', b.k), at = s.blow || v || b;
  const big = Math.max(v ? v.vr || 0 : 0, k ? k.vr || 0 : 0), pad = Math.max(0, big * 2.4 - 90), hold = Math.min(1, Math.max(0.55, 26 / Math.max(1, big)));
  const vx = at.x, vy = at.y, near = k && Math.hypot(k.x - vx, k.y - vy) < 260; // (a killer across the room: the one struck alone, closer)
  const kx = near ? k.x : vx, ky = near ? k.y : vy;
  return { x: lerp(vx, kx, 0.4), y: lerp(vy, ky, 0.4), ex: Math.abs(vx - kx) * 0.6 + 80 + pad, ey: Math.abs(vy - ky) * 0.6 + 70 + pad, lo: 1.5 * hold, hi: 3.1 * hold, ease: [0.22, 0.38], lag: 0.12, still: true };
}
// The room comes up from a little further off as the halves leave it.
export const duelPunch = (run) => lerp(0.8, 1, outC((run.show.vt - FOLD) / 0.9));

// ---------------------------------------------------------------- between the steps
// Slow motion shows several frames to a step: what moves is drawn part way from the step before to this one.
const LERP = ['x', 'y', 'z', 't', 'hop', 'squish', 'hitT', 'flashT', 'lungeT', 'recoilT', 'bob'];
const lists = (w) => [w.units, w.projectiles, w.particles, w.fx, w.corpses, w.danger, w.telegraphs];
export function duelPreStep(run) {
  const w = run.world, m = new Map();
  for (const L of lists(w)) for (const o of L || []) { const r = {}; for (const k of LERP) if (typeof o[k] === 'number') r[k] = o[k]; r.f = o.facing; r.anim = o.anim; r.at = o.anim && o.anim.t; r.act = o.act; r.actT = o.act && o.act.t; m.set(o, r); }
  run.show.was = m; run.show.wasT = w.time;
}
export function duelPreDraw(run, a) {
  const s = run.show, w = run.world, put = s.put = [];
  const set = (o, k, v) => { put.push([o, k, o[k]]); o[k] = v; };
  if (s.was && a < 1) {
    set(w, 'time', lerp(s.wasT, w.time, a));
    for (const L of lists(w)) for (const o of L || []) {
      const r = s.was.get(o); if (!r) continue;
      if (typeof o.x === 'number' && r.x != null && Math.hypot(o.x - r.x, o.y - r.y) > 60) continue; // (a blink: no sliding between)
      for (const k of LERP) if (r[k] != null && typeof o[k] === 'number' && o[k] !== r[k] && !(k !== 'x' && k !== 'y' && k !== 'z' && k !== 'hop' && k !== 'squish' && k !== 'bob' && k !== 't' && o[k] > r[k])) set(o, k, lerp(r[k], o[k], a));
      if (typeof o.facing === 'number' && r.f != null) { const d = Math.atan2(Math.sin(o.facing - r.f), Math.cos(o.facing - r.f)); set(o, 'facing', r.f + d * a); }
      if (o.anim && o.anim === r.anim && o.anim.t > r.at) set(o.anim, 't', lerp(r.at, o.anim.t, a));
      if (o.act && o.act === r.act && typeof o.act.t === 'number' && typeof r.actT === 'number') set(o.act, 't', lerp(r.actT, o.act.t, a));
    }
  }
  // (slowed down, the white of the killing blow would hang on the body: a tenth of a second of it is enough)
  if (after(run) > 0.1) for (const c of w.corpses) if ((c.age ?? 1) < 0.08) set(c, 'age', 0.08);
  party(run, set);
}
export function duelRestore(run) { const p = run.show.put; if (p) for (let i = p.length - 1; i >= 0; i--) p[i][0][p[i][1]] = p[i][2]; run.show.put = null; }

// The winners: a hop with a full spin, a wiggle, or two quick bounces, each on its own beat and taking turns.
function party(run, set) {
  const t0 = after(run) - PARTY_AT - 0.15; if (t0 < 0 || !run.winner || run.winner === 'draw') return;
  const us = standing(run, run.winner), side = run.sides[run.winner];
  for (const u of us) set(u, 'st', {}); // (no burning or poison on them while they cheer, nor its flames and bubbles)
  set(run.world, 'particles', run.world.particles.filter((p) => !us.some((u) => Math.hypot(p.x - u.x, p.y - u.y) < (u.vr || u.r) * 1.8)));
  for (const u of us) {
    if (u.def.segment || u.def.boss && u.def.draw) continue;
    const i = Math.max(0, side.indexOf(u)), t = t0 - (i * 0.137) % 0.45; if (t < 0) continue;
    const beat = 0.78, n = Math.floor(t / beat), f = (t % beat) / beat, kind = us.length === 1 ? n % 3 : (n + i) % 3, dir = (i + n) % 2 ? -1 : 1;
    const air = (p) => 4 * p * (1 - p), crouch = (p) => (p > 0 && p < 1 ? Math.sin(p * Math.PI) : 0), hop = (h, sq) => { set(u, 'hop', h); if (sq) set(u, 'squish', sq * 0.55); };
    if (kind === 0) { const p = k01((f - 0.12) / 0.66); set(u, 'facing', u.facing + dir * TAU * inOut(p)); hop(24 * air(p), crouch(f / 0.12) || crouch((f - 0.78) / 0.2)); }
    else if (kind === 1) { set(u, 'facing', u.facing + Math.sin(f * TAU * 2) * 0.5 * Math.sin(f * Math.PI)); hop(5 * Math.abs(Math.sin(f * TAU * 2))); }
    else { const p = (f * 2) % 1; hop(15 * air(k01((p - 0.1) / 0.75)), crouch((p - 0.85) / 0.15)); }
  }
}

// ---------------------------------------------------------------- words
const PLURAL = { wolf: 'wolves', thief: 'thieves', witch: 'witches', dwarf: 'dwarves', man: 'men' };
export function sideName(run, sd, H) {
  const team = H.teamName(run, sd); if (team) return { s: team.toUpperCase(), many: /s$/i.test(team) };
  const list = H.kindsOf(run, sd), total = list.reduce((t, q) => t + q.n, 0);
  if (list.length > 1) return { s: list.length === 2 ? list.map((q) => DEFS[q.k].name).join(' & ').toUpperCase() : `TEAM ${DEFS[list[0].k].name}`.toUpperCase(), many: list.length === 2 };
  let n = H.nameOf(list[0]);
  if (total > 1) { const w = n.split(' ').pop(), low = w.toLowerCase(); n = n.slice(0, n.length - w.length) + (PLURAL[low] || (/(s|x|ch|sh)$/.test(low) ? w + 'es' : /[^aeiou]y$/.test(low) ? w.slice(0, -1) + 'ies' : w + 's')); }
  return { s: n.toUpperCase(), many: total > 1 };
}

// ---------------------------------------------------------------- the fighters
// Copies of the real ones, taken as they stand at the start; the game draws them (render.js drawActor).
function cast(run, H) {
  const s = run.show; if (s.cast) return s.cast;
  const out = {};
  for (const sd of ['a', 'b']) {
    const kinds = H.kindsOf(run, sd), total = kinds.reduce((t, q) => t + q.n, 0), want = Math.min(total, 5), list = [];
    for (let r = 0; list.length < want && r < 7; r++) for (const q of kinds) if (r < q.n && list.length < want) list.push(q);
    list.sort((p, q) => (DEFS[q.k].vr || 20) - (DEFS[p.k].vr || 20));
    out[sd] = list.map((q, i) => {
      const u = run.sides[sd].find((x) => x.kind === q.k); if (!u || u.def.draw || u.def.segment) return { k: q.k, u: null, i };
      const c = Object.assign(Object.create(Object.getPrototypeOf(u)), u, { x: 0, y: 0, id: 9000 + i * 7 + (sd === 'b' ? 100 : 0), anim: null, act: null, target: null, spd: 0, st: {}, hop: 0, squish: 0, hitT: 0, flashT: 0, nameTag: null, _pose: null, _lastAnim: null });
      return { k: q.k, u: c, i, vr: u.vr || u.r };
    });
  }
  return (s.cast = out);
}
const PIC_R = 130; // the size their pictures are made at once (screen px); smaller ones are drawn from those
function actor(g, run, A, x, y, r, face, H, dt, px, o) {
  const kick = A.u && A.u.anim, w = A.w || (A.w = Object.create(run.world));
  if (A.u) { A.u.facing = face; if (kick) { A.u.anim.t += dt; if (A.u.anim.t >= A.u.anim.dur) A.u.anim = null; } Object.defineProperty(w, 'time', { value: run.show.vt + A.i * 0.31, configurable: true, writable: true }); w._dt = dt; w.battle = run.world.battle; }
  sticker(g, x, y, r * 6.7, px, (q, S) => {
    q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; const R = r * px;
    if (A.u) drawActor(q, A.u, w, S / 2, S / 2, R / A.vr, PIC_R / A.vr);
    else { const im = H.pic(A.k); if (im) { const a = im.naturalWidth / im.naturalHeight, h = R * 2.5; q.drawImage(im, S / 2 - h * a / 2, S / 2 - h / 2, h * a, h); } }
  }, o);
}
function strike(A, when, t, dt) { if (A.u && t >= when && t - dt < when) A.u.anim = { kind: ['draw', 'cast'].includes(A.u.def.attackAnim) ? A.u.def.attackAnim : A.u.def.role === 'ranged' ? 'draw' : 'swing', t: 0, dur: 0.62, wind: 0.3 }; }

// ---------------------------------------------------------------- the layout
// All in the board's own units: 1280 across held sideways, 720 upright (K screen px to one).
const unitK = (cw) => cw / (wide() ? 1280 : 720);
const BAR = () => (wide() ? { y: 30, h: 84, z: 46 } : { y: 80, h: 78, z: 40 }); // (upright: under the strip a phone app puts its own buttons on, the names on a line of their own)
export const barFoot = (cw) => { const b = BAR(); return (b.y + b.h + (wide() ? 8 : 78)) * unitK(cw); }; // the bar's lower edge, in screen px
const SEAM_BIG = () => (wide() ? Math.atan2(720, 250) : Math.atan2(-190, -720)), SEAM_BAR = Math.atan2(1, 0.34);
// where Red's stand in the opening [x, y, r], the first the biggest; Blue's are the same turned about the middle
const SPOTS = { wide: { 1: [[1068, 262, 130]], 2: [[1000, 356, 100], [1165, 150, 76]], 3: [[1002, 366, 86], [940, 122, 58], [1180, 262, 64]], 4: [[985, 376, 82], [915, 128, 54], [1070, 178, 54], [1195, 330, 58]], 5: [[978, 382, 80], [900, 132, 50], [1050, 120, 50], [1128, 268, 54], [1208, 118, 46]] },
  tall: { 1: [[348, 912, 130]], 2: [[245, 905, 102], [540, 960, 78]], 3: [[232, 920, 94], [548, 838, 58], [560, 1003, 62]], 4: [[218, 925, 86], [440, 850, 52], [608, 850, 52], [545, 1010, 62]], 5: [[205, 930, 82], [420, 842, 48], [590, 842, 48], [440, 1005, 52], [608, 1005, 52]] } };
const TURN = [0.1, 0.3, -0.35, 0.2, -0.15];

// ---------------------------------------------------------------- the whole overlay
export function drawDuel(g, run, cw, ch, H, V) {
  const s = run.show, t = s.vt, dt = Math.min(0.05, Math.max(0, t - (s.duelT ?? 0))); s.duelT = t;
  const C0 = cast(run, H), W = wide(), K = unitK(cw), w = cw / K, h = ch / K, cx = w / 2, R = Math.hypot(w, h), px = K * (view.dpr || 1), B = BAR();
  const f = (t - FOLD) / FOLD_T, te = after(run), k = inOut(f), kLow = inOut(f / 0.86); // (the lower edge leads)
  const HIT = 0.5, hit = t - HIT, thump = hit > 0 ? Math.exp(-hit * 7) : 0, jolt = hit > 0 && hit < 0.6 ? Math.sin(hit * 70) * 13 * Math.exp(-hit * 9) : 0;
  const win = te >= PARTY_AT && run.winner !== 'draw' ? run.winner : null, lose = win === 'a' ? 'b' : 'a', wk = win ? inOut((te - PARTY_AT) / 0.6) : 0, wipe = V.wipe ? inOut((te - (DUEL_END - WIPE_T)) / WIPE_T) : 0;
  g.save(); g.scale(K, K); g.imageSmoothingQuality = 'high'; g.translate(W ? jolt * 0.35 : jolt, W ? jolt : jolt * 0.35);

  // the frame now: the screen, folding into the bar (and, in a cup, the bar opening out to the screen again)
  const sl = B.h * 0.17, x0 = B.h * 0.76, x1 = w - B.h * 0.72, rim = B.h * 0.055, M = 70, big = Math.max(1 - k, wipe), kk = 1 - big, kb = wipe > 0 ? 1 - wipe : kLow;
  const mix = (P, Q, a) => [lerp(P[0], Q[0], a), lerp(P[1], Q[1], a)], bar = (o, l = x0, r = x1) => [[l - sl - o, B.y - o], [r - sl + o * 1.4, B.y - o], [r + sl + o, B.y + B.h + o], [l + sl - o * 1.4, B.y + B.h + o]];
  const scr = [[-M, -M], [w + M, -M], [w + M, h + M], [-M, h + M]], shape = (o) => bar(o).map((p, i) => mix(scr[i], p, i < 2 ? kk : kb)), F = shape(0), top = F[0][1], low = F[2][1];
  const S = seam(cx, (top + low) / 2, lerp(SEAM_BIG(), SEAM_BAR - (W ? 0 : TAU), k));
  if (win) S.cx = lerp(cx, win === 'a' ? x1 + 90 : x0 - 90, wk);
  if (kk > 0) { g.globalAlpha = kk; fill(g, shape(rim).map(([x, y]) => [x + 6, y + 9]), 'rgba(20,8,24,0.45)'); g.globalAlpha = 1; fill(g, shape(rim * kk), '#fff'); }

  // the two halves
  g.save(); poly(g, F); g.clip();
  for (const sd of win ? [lose, win] : ['a', 'b']) {
    if (sd === lose && wk >= 1) continue;
    g.save(); poly(g, half(S, sd)); g.clip();
    if (kk > 0) health(g, run, sd, H, dt, { S, B: { y: top, h: low - top }, cx: S.cx * (win ? 0 : 1) + (win ? cx : 0), x0, x1, sl, up: win === sd ? wk : 0, live: k >= 1 && !(win && sd === lose) });
    if (big > 0) { g.globalAlpha = wipe > 0 ? k01(wipe * 1.6) : 1 - k01((k - 0.25) / 0.6); burst(g, wipe > 0 ? cx : S.cx, S.cy, R * lerp(1, 0.55, k), sd, t + thump * -0.6); g.globalAlpha = 1; }
    g.restore();
  }
  // the border: white all over at the first, falling in to its place; its pieces run out along it, jump at the stamp
  const fall = outC((t - 0.04) / 0.4), core0 = lerp(R * 0.62, W ? 23 : 25, fall) + 9 * thump, core = lerp(core0, B.h * 0.2, k), sc = W ? 1 : 1.08, sv = lerp(sc, 0.48, k), boxes = W ? [[0, 40, 470, 178], [w - 430, h - 165, w, h - 30]] : [];
  const veil = (x, y) => { let a = 1; for (const [l, u, r, d] of boxes) { const q = Math.hypot(Math.max(l - x, 0, x - r), Math.max(u - y, 0, y - d)); a = Math.min(a, q / 60); } return lerp(a, 1, k); };
  if (wk < 1) border(g, S, t, { core: Math.max(0.1, core * (1 - k01(wk * 1.2 - 0.2))), su: lerp(sc, 0.17, k), sv, shadow: 9 * (1 - k), speed: 60, veil,
    grow: (a, r) => outC((t - 0.1 - a * 0.22 - r * 0.12) / 0.3), out: (a, r) => (46 * thump * (0.25 + a) * (0.4 + r)) * (1 - k) + 120 * Math.sin(k * Math.PI) * a * r + 90 * (1 - fall) * r });
  g.restore();

  // what the fold shakes off: loose pieces flying out over the room
  if (f > 0.02 && f < 2.2 && wipe <= 0) { const q = rnd(77); for (let i = 0; i < 38; i++) { const u = (q() - 0.5) * (W ? h : w) * 0.95, sg = i % 2 ? 1 : -1, a = q(), l0 = 34 + q() * 90, d = q() * 0.18, sp = 260 + q() * 520, p = (f - 0.06 - d) * FOLD_T; if (p <= 0) continue; const life = 1 - p / (0.38 + a * 0.3); if (life <= 0) continue;
    const an = SEAM_BIG(), ux = Math.cos(an), uy = Math.sin(an), X = cx + ux * u + uy * sg * sp * p, Y = h / 2 + uy * u * (1 - 0.35 * k) - ux * sg * sp * p + 500 * p * p, sd = sg < 0 ? 'a' : 'b'; if (Y < low + 10) continue;
    const L = l0 * life, th = (6 + a * 8) * (0.4 + 0.6 * life), P = [[-L, -th / 2], [L, -th / 2], [L - th * 1.7, th / 2], [-L - th * 1.7, th / 2]].map(([m, n]) => [X + ux * m - uy * n, Y + uy * m + ux * n]); fill(g, P.map(([m, n]) => [m + 5, n + 7]), 'rgba(20,8,24,0.3)'); fill(g, P, C[sd].tint[Math.floor(a * 3.4)]); } }
  if (wipe >= 0.5) { g.restore(); return; }

  // ---- the fighters, the names
  for (const sd of ['a', 'b']) {
    const out = win && sd !== win ? k01(wk * 1.6) : 0; if (out >= 1) continue;
    const L = C0[sd], n = Math.min(L.length, 5), sg = sd === 'a' ? 1 : -1, nm = sideName(run, sd, H), N = H.labelNums(run, sd), total = N.total;
    const xB = sd === 'a' ? x0 - B.h * 0.02 : x1 + B.h * 0.04, yB = B.y + B.h * 0.5, rB = B.h * (sd === 'a' ? 0.37 : 0.35), spots = SPOTS[W ? 'wide' : 'tall'][n], f0 = (W ? 0.22 : 1.0) + (sd === 'a' ? 0 : Math.PI), fB = sd === 'a' ? 0.35 : Math.PI + 0.3;
    for (let j = 0; j < n; j++) { const i = n > 1 ? n - 1 - j : j, A = L[i], a = i ? 1 - k01((f - 0.15) / 0.5) : 1 - out; if (a <= 0) continue;
      if (t < FOLD - 0.1) { strike(A, 0.52 + (sd === 'a' ? 0 : 0.2) + i * 0.1, t, dt); strike(A, 1.36 + (sd === 'a' ? 0 : 0.18) + i * 0.13, t, dt); }
      const P = sd === 'b' ? spots[i] : [w - spots[i][0], 720 / 1280 * 0 + (W ? 720 : 1280) - spots[i][1], spots[i][2]], dy = h - (W ? 720 : 1280), size = A.vr ? Math.max(0.86, Math.min(1.22, Math.sqrt(A.vr / 23))) : 1;
      const en = back((t - 0.16 - (sd === 'a' ? 0 : 0.06) - i * 0.06) / 0.42, 1.1), lunge = 20 * Math.max(0, Math.sin((t - 0.62 - (sd === 'a' ? 0 : 0.2) - i * 0.1) / 0.84 * TAU)) * k01((t - 0.62) * 4) * (1 - k), bob = Math.sin(t * 5 + i * 1.7 + (sd === 'a' ? 0 : 2));
      const away = (1 - en) * (W ? 560 : 640) * -sg, X0 = P[0] + (W ? away + sg * lunge : sg * lunge * 0.4), Y0 = P[1] + dy / 2 + (W ? -away * -0.25 + sg * lunge * 0.2 : away + sg * lunge) + bob * 2.5;
      let x = lerp(X0, xB, k), y = lerp(Y0, yB, k), r = lerp(P[2] * size * (1 + 0.012 * bob), rB, k) * (i ? lerp(0.55, 1, a) : 1), face = lerp(f0 + TURN[i], fB, k) + Math.sin(t * 3.1 + i * 2) * 0.05;
      if (win === sd) { const q = (te - PARTY_AT) * 1.35; y -= 13 * Math.abs(Math.sin(q * Math.PI)); face += Math.sin(q * TAU) * 0.35; }
      g.save(); if (i) g.globalAlpha = a; actor(g, run, A, x, y, r * (1 - out), face, H, dt, px, { sd, edge: lerp(i ? 6 : 8, 4, k), drop: lerp(i ? 10 : 15, 5, k) }); g.restore(); }

    // the name: from its corner to its place in the bar; the rule under it draws back in; how many, on a gold chip
    const al = sd === 'a' ? 'left' : 'right', e0 = outC((t - (sd === 'a' ? 0.34 : 0.42)) / 0.32), str = total > 1 ? `×${N.up}` : '', z0 = fit(g, nm.s, W ? 98 : 104, W ? (str && sd === 'a' ? 330 : 440) : str ? 470 : 610);
    const X0 = (sd === 'a' ? (W ? 46 : 42) : w - (W ? 50 : 48)) - sg * (1 - e0) * w * 0.55, Y0 = sd === 'a' ? (W ? 122 : 158) : h - (W ? 72 : 108);
    const hs = B.h * 0.4, cW = str ? tallyW(g, str, hs) : 0, room = W ? cx - B.h * 1.05 - (x0 + B.h * 0.96) - (cW ? cW + 26 : 0) : cx - 40 - (cW ? cW + 26 : 0), z1 = fit(g, nm.s, B.z, room), X1 = W ? (sd === 'a' ? x0 + B.h * 0.86 : x1 - B.h * 1.02) : sd === 'a' ? 26 : w - 30, Y1 = W ? B.y + B.h / 2 + z1 * 0.36 : B.y + B.h + 68;
    const gone = win ? k01(wk * 2.5) : 0;
    if (e0 > 0 && gone < 1) {
      const x = lerp(X0, X1, k), y = lerp(Y0, Y1, k), z = lerp(z0, z1, k) * (1 + 0.05 * thump); g.save(); g.globalAlpha = 1 - gone; rule(g, x, y + z * 0.2, z, sd, k > 0 ? 1 - k * 2.2 : (t - 0.6) / 0.6); const m = word(g, nm.s, x, y, z, { al, deep: C[sd].deep });
      if (str) { const q = s.cnt || (s.cnt = {}); if (q[sd] !== N.up) { if (q[sd] != null && t > FOLD) q[sd + 't'] = t; q[sd] = N.up; } const pop = back((t - 0.72) / 0.26, 2.6) * (1 + 0.4 * Math.max(0, 1 - (t - (q[sd + 't'] ?? -9)) / 0.25)), hh = lerp(56, hs, k); if (pop > 0.02) { g.translate(x + sg * (m + lerp(30, 26, k) + tallyW(g, str, hh) / 2), y - z * 0.36); g.scale(pop, pop); tally(g, str, 0, 0, hh, sd); } }
      g.restore();
    }
    if (win === sd) { // PALADIN WINS!
      const p = back((te - PARTY_AT - 0.45) / 0.35, 2.2), msg = `${nm.s} ${nm.many ? 'WIN' : 'WINS'}!`, z = fit(g, msg, 60, w - B.h * (W ? 4 : 3.5)), a = 1 - wipe * 2;
      if (p > 0 && a > 0) { g.save(); g.globalAlpha = a; g.translate(cx, B.y + B.h / 2); g.scale(p, p); word(g, msg, 0, z * 0.36, z, { al: 'center', deep: C[sd].deep }); g.restore(); g.save(); g.globalAlpha = a; drawCrown(g, sd === 'a' ? x1 - B.h * 0.5 : x0 + B.h * 0.5, B.y + B.h / 2 + 4, 27 * p, 1); g.restore(); }
    }
  }

  // VS: the two letters come in from their own sides and clash on the border; then it rides it into the bar
  const st = (t - 0.36) / (HIT - 0.36);
  if (st > 0 && wk < 0.55) {
    const c = k01(st), kick = c < 1 ? lerp(2.7, 1, c * c) : 1 + 0.16 * Math.exp(-hit * 9) * Math.cos(hit * 32), hv = lerp(W ? 172 : 156, B.h * 0.88, k) * kick * (1 - k01(wk / 0.5)), y = lerp(h / 2, B.y + B.h / 2, k);
    if (hit > 0 && hit < 0.45) { const q = hit / 0.45, qq = outC(q), n = 18; for (let i = 0; i < n; i++) { const a = (i + 0.35 * Math.sin(i * 7)) * TAU / n, r0 = lerp(120, 330 + 70 * Math.sin(i * 3.7), qq), l = 95 * (1 - q), b = 15 * (1 - q), ux = Math.cos(a), uy = Math.sin(a), P = [[r0, -b / 2], [r0 + l, -b / 2], [r0 + l + b, b / 2], [r0 + b, b / 2]].map(([m, o]) => [cx + ux * m - uy * o, h / 2 + uy * m + ux * o]); fill(g, P, '#fff'); } }
    if (hv > 1) { g.save(); g.globalAlpha = k01(st * 3); vs(g, cx + 2, y, hv, { part: c < 1 ? 0.9 * (1 - c) * (1 - c) : 0, ink: lerp(0.1, 0.075, k), drop: lerp(0.1, 0.08, k) }); g.restore(); }
  }
  if (hit > -0.02 && hit < 0.1) { g.globalAlpha = 0.55 * (1 - k01(hit / 0.1)); g.fillStyle = '#fff'; g.fillRect(-60, -60, w + 120, h + 120); }
  g.restore();
}
// A half of the bar as that side's health: bright up to what is left, draining towards the VS; what goes breaks off in
// long pieces at its edge, white for a moment, and a few drop out of the bar.
function health(g, run, sd, H, dt, { B, cx, x0, x1, sl, up, live }) {
  const s = run.show, hp = s.hpv || (s.hpv = { a: 1, b: 1 }), v = lerp(H.labelNums(run, sd).st, 1, up); if (v >= hp[sd]) hp[sd] = v; else hp[sd] += (v - hp[sd]) * (1 - Math.exp(-dt / 0.2));
  const k = sd === 'a' ? -1 : 1, outer = sd === 'a' ? x0 - sl : x1 + sl, len = Math.abs(outer - cx), e = cx + k * len * v, y = B.y, h = B.h, q = rnd(sd === 'a' ? 3 : 12), cut = (a, b) => [[a - sl, y], [b - sl, y], [b + sl, y + h], [a + sl, y + h]];
  const far = up > 0 ? cx - k * (len + 120) : cx - k * 40; // (its own side of the seam; the winner's runs right across)
  g.fillStyle = C[sd].deep; g.fillRect(-90, y - 5, 2600, h + 10); fill(g, cut(e, far), C[sd].base);
  g.save(); poly(g, cut(e, far)); g.clip(); g.fillStyle = C[sd].light; g.fillRect(-90, y, 2600, h * 0.36); g.restore();
  const lag = Math.abs(hp[sd] - v) * len; if (lag > 0.5) fill(g, cut(e, e + k * lag), '#FFFFFF');
  if (v < 0.995 && v > 0.004) for (let j = 0, rh = h / 4; j < 4; j++) { let u = 5 + q() * 12 + lag; for (let i = 0; i < 3; i++) { const l = (30 - i * 9) * (0.6 + q() * 0.8) * h / 84, a = e + k * u, b = e + k * (u + l), Y = y + j * rh, s0 = sl * (Y - y) * 2 / h - sl, s1 = s0 + sl / 2; if (q() < 0.95 - i * 0.28) fill(g, [[a + s0, Y + 1.5], [b + s0, Y + 1.5], [b + s1, Y + rh - 1.5], [a + s1, Y + rh - 1.5]], j ? C[sd].base : C[sd].light); u += l + 7 + i * 6; } }
  if (live) { const b = s.bits || (s.bits = []), w0 = s.hpw || (s.hpw = {}), d = (w0[sd] ?? 1) - v; if (d > 0.012) { const n = Math.min(7, 2 + Math.round(d * 40)); for (let i = 0; i < n; i++) { const r = Math.sin(s.vt * 91 + i * 37.7) * 0.5 + 0.5, r2 = Math.sin(s.vt * 53 + i * 17.1) * 0.5 + 0.5; b.push({ sd, x: e + k * r * len * d, y: y + h * (0.55 + 0.4 * r2), vx: k * (40 + 130 * r2), l: 16 + 22 * r, t: s.vt }); } w0[sd] = v; if (b.length > 60) b.splice(0, b.length - 60); } }
}
// (the dropped pieces, over the room, under the bar)
export function duelBits(g, run, cw) {
  const s = run.show, K = unitK(cw), B = BAR(); if (!s.bits) return; g.save(); g.scale(K, K); g.beginPath(); g.rect(0, B.y + B.h, 3000, 3000); g.clip();
  for (const b of s.bits) { const p = s.vt - b.t, a = 1 - p / 0.7; if (p < 0 || a <= 0) continue; const x = b.x + b.vx * p, y = b.y + 60 * p + 420 * p * p; chip(g, x + 4, y + 6, b.l * a, 13 * (0.5 + a / 2), 'rgba(20,8,24,0.3)'); chip(g, x, y, b.l * a, 13 * (0.5 + a / 2), p < 0.08 ? '#fff' : C[b.sd].light); }
  g.restore();
}

// ---------------------------------------------------------------- name tags
// Over every fighter once the camera is close; a commenter's name when the unit has one. They ease in and out, and where
// two would lie over each other the one nearer the middle of the screen keeps its place.
export const TAG_TEXT = 'your name here';
export function duelTags(g, run, cw, ch, H) {
  const s = run.show, dt = Math.min(0.05, Math.max(0, s.vt - (s.tagT ?? s.vt))); s.tagOn = s.vt > DUEL_T && view.zoom > (s.tagOn ? 1.05 : 1.15); const on = s.tagV = k01((s.tagV || 0) + (s.tagOn ? dt : -dt) / 0.18); s.tagT = s.vt;
  const m = view.m, us = run.world.units.filter((u) => !u.dead && !u.hidden && !u.summon && !u.def.segment && !u.def.trap && !(u.partOf && !u.nameTag)), placed = [];
  const T = s.tagA || (s.tagA = new Map()), z = Math.max(12, Math.min(17, 8.5 * view.zoom));
  g.save(); g.font = font(z); g.textAlign = 'center'; g.textBaseline = 'middle';
  const rows = us.map((u) => { const x = m[0] * u.x + m[2] * u.y + m[4], y = m[1] * u.x + m[3] * u.y + m[5], hop = (u.hop || 0) * 0.9 * view.scale, r = (u.vr || u.r) * view.scale, str = u.nameTag || TAG_TEXT, w = g.measureText(str).width + z * 1.3; return { u, x, y: y - hop - r * 1.3 - z * 1.9, sx: x, sy: y, r, w, h: z * 1.75, str, d: Math.hypot(x - cw / 2, y - ch / 2) - ((T.get(u) || 0) > 0.5 ? 60 : 0) }; });
  // another fighter close above: the tag goes under the feet, off that one's face
  const low = s.tagL || (s.tagL = new Map());
  for (const q of rows) { const L = low.get(q.u) || { v: 0, on: false }, m = L.on ? 1.25 : 1; L.on = rows.some((o) => o !== q && o.sy < q.sy - q.r * 0.3 / m && Math.abs(o.sx - q.sx) < (q.w / 2 + o.r * 0.8) * m && Math.abs(o.sy - q.y) < (o.r + q.h / 2) * m); L.v = k01(L.v + (L.on ? dt : -dt) / 0.25); low.set(q.u, L); q.y = lerp(q.y, q.sy + q.r * 1.3 + z * 1.6, inOut(L.v)); q.dn = L.v > 0.5; }
  rows.sort((a, b) => a.d - b.d);
  for (const q of rows) {
    const clear = q.x > -20 && q.x < cw + 20 && q.y - q.h / 2 > barFoot(cw) + 4 && q.y < ch + 10 && !placed.some((p) => Math.abs(p.x - q.x) < (p.w + q.w) / 2 + 3 && Math.abs(p.y - q.y) < (p.h + q.h) / 2 + 2);
    if (clear) placed.push(q);
    const a0 = T.get(q.u) || 0, a = a0 + ((clear ? 1 : 0) - a0) * (1 - Math.exp(-dt / 0.08)); T.set(q.u, a);
    const al = a * on; if (al < 0.02) continue;
    const sd = run.world.battle.side[q.u.trueTeam || q.u.team], x = Math.max(q.w / 2 + 6, Math.min(cw - q.w / 2 - 6, q.x));
    g.globalAlpha = al * (q.u.downed ? 0.5 : 1);
    const c = C[sd] || C.a, box = (e, dx = 0, dy = 0) => [[x - q.w / 2 + 4 - e + dx, q.y - q.h / 2 - e + dy], [x + q.w / 2 + 4 + e + dx, q.y - q.h / 2 - e + dy], [x + q.w / 2 - 4 + e + dx, q.y + q.h / 2 + e + dy], [x - q.w / 2 - 4 - e + dx, q.y + q.h / 2 + e + dy]];
    fill(g, box(1.6, 2, 3), 'rgba(20,8,24,0.45)'); fill(g, box(1.6), '#fff'); const e = q.dn ? -1 : 1; fill(g, [[x - 6, q.y + e * (q.h / 2 + 1)], [x + 6, q.y + e * (q.h / 2 + 1)], [x, q.y + e * (q.h / 2 + 8)]], '#fff');
    fill(g, box(0), c.base); g.fillStyle = '#fff'; g.fillText(q.str, x, q.y + 1);
  }
  g.restore();
}
