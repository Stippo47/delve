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
//   WIN_AT  the bar opens out over the screen again: the winner's screen (video-win.js)
// Nothing here uses the sim's dice, and what the drawing changes on a unit is put back before the next step.
import { view, drawActor } from './render.js';
import { DEFS } from './units.js';
import { standing } from './battle.js';
import { CLR, clrOn, clrOff, noteFalls, apart } from './video-clear.js';
import { WIN_SPOTS, winStar, winRain, winWords, crownOn } from './video-win.js';
import { TAU, INK, C, k01, lerp, outC, inOut, back, rnd, poly, fill, seam, half, burst, border, vs, word, rule, fit, tally, tallyW, sticker, font } from './video-look.js';

export const FOLD = 2.15, FOLD_T = 0.55, DUEL_T = FOLD + 0.42; // (the fight starts just before the bar has settled)
const SLOW_FROM = 50, SLOW_RAMP = 38, SLOW = 0.2;              // sim steps before the blow the slow-down starts, how long it eases, how slow
const HOLD_T = 0.7, BACK_T = 0.55;                              // seconds after the blow still slow, then easing back to full speed
export const PARTY_AT = 1.0;                                    // seconds after the blow the camera leaves it for the winners
export const WIN_AT = 2.75, DUEL_END = 6.1;                      // when the bar opens out into the winner's screen; the film's length after the blow
const WIN_T = 0.5;                                              // how long it takes to open
const wide = () => !view.rot;

// ---------------------------------------------------------------- the clock
export function duelClock(run, dt, V) {
  const s = run.show;
  if (s.vt < DUEL_T) return 0;
  if (run.phase === 'fight') {
    if (V.slow && s.steps >= V.slow - SLOW_FROM) return dt * lerp(1, SLOW, inOut((s.steps - V.slow + SLOW_FROM) / SLOW_RAMP));
    const f = (s.falls || []).at(-1), hold = f && !f.up && !(s.held > f.t - 0.45 && s.held !== f.t) ? s.vt - f.t : 9; // (each death holds the fight a breath: at most two a second)
    if (hold < (f && f.solo ? 0.2 : 0.09)) { s.held = f.t; return dt * 0.12; }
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
  const s = run.show, w = run.world, put = s.put = [], dt = Math.min(0.05, Math.max(0, s.vt - (s.preT ?? s.vt))); s.preT = s.vt;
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
  noteFalls(run); clrOn(run, view.rot); if (CLR.L.apart) apart(run, dt, set);
  // (slowed down, the white of the killing blow would hang on the body: a tenth of a second of it is enough)
  if (after(run) > 0.1) for (const c of w.corpses) if ((c.age ?? 1) < 0.08) set(c, 'age', 0.08);
  party(run, set);
}
export function duelRestore(run) { clrOff(); const p = run.show.put; if (p) for (let i = p.length - 1; i >= 0; i--) p[i][0][p[i][1]] = p[i][2]; run.show.put = null; }

// The winners: a hop with a full spin, a wiggle, or two quick bounces, each on its own beat and taking turns.
function party(run, set) {
  const t0 = after(run) - PARTY_AT - 0.15; if (t0 < 0 || !run.winner || run.winner === 'draw') return;
  const us = standing(run, run.winner), side = run.sides[run.winner];
  for (const u of us) set(u, 'st', {}); // (no burning or poison on them while they cheer, nor its flames and bubbles)
  set(run.world, 'particles', []);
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
      const c = Object.assign(Object.create(Object.getPrototypeOf(u)), u, { x: 0, y: 0, id: 9000 + i * 7 + (sd === 'b' ? 100 : 0), anim: null, act: null, target: null, spd: 0, st: {}, hop: 0, squish: 0, hitT: 0, flashT: 0, nameTag: null, buffs: [], guardBy: null, guardT: 0, vMarkT: 0, _pose: null, _lastAnim: null });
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
// The title bar: a picture tile at each end (tw x th at ty), the health running between them, a plate under it with the name.
// (upright: under the strip a phone app puts its own buttons on)
const BAR = () => (wide() ? { y: 28, h: 50, tx: 22, ty: 20, tw: 118, th: 110, z: 33, ph: 40, vs: 104 } : { y: 88, h: 46, tx: 14, ty: 78, tw: 104, th: 104, z: 34, ph: 38, vs: 74, py: 17 });
export const barFoot = (cw) => { const b = BAR(); return (b.ty + b.th + 10) * unitK(cw); }; // the bar's lower edge, in screen px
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
  const win = te >= PARTY_AT && run.winner !== 'draw' ? run.winner : null, lose = win === 'a' ? 'b' : 'a', wk = win ? inOut((te - PARTY_AT) / 0.6) : 0, tw = win ? te - WIN_AT : -1, open = inOut(tw / WIN_T);
  const slam = tw - 0.62, shook = slam > 0 && slam < 0.5 ? Math.sin(slam * 74) * 9 * Math.exp(-slam * 9) : 0;
  g.save(); g.scale(K, K); g.imageSmoothingQuality = 'high'; g.translate(W ? jolt * 0.35 : jolt, (W ? jolt : jolt * 0.35) + shook);

  // the frame now: the screen, folding into the bar (and at the end the bar opening out to the screen again)
  const sl = B.h * 0.17, x0 = B.tx + B.tw * 0.5, x1 = w - x0, in0 = B.tx + B.tw + 4, in1 = w - in0, rim = 4, M = 70, big = Math.max(1 - k, open), kk = 1 - big, kb = open > 0 ? 1 - open : kLow;
  const mix = (P, Q, a) => [lerp(P[0], Q[0], a), lerp(P[1], Q[1], a)], bar = (o, l = x0, r = x1) => [[l - sl - o, B.y - o], [r - sl + o * 1.4, B.y - o], [r + sl + o, B.y + B.h + o], [l + sl - o * 1.4, B.y + B.h + o]];
  const scr = [[-M, -M], [w + M, -M], [w + M, h + M], [-M, h + M]], shape = (o) => bar(o).map((p, i) => mix(scr[i], p, i < 2 ? kk : kb)), F = shape(0), top = F[0][1], low = F[2][1];
  const S = seam(cx, (top + low) / 2, lerp(SEAM_BIG(), SEAM_BAR - (W ? 0 : TAU), k));
  if (win) S.cx = lerp(cx, win === 'a' ? x1 + 90 : x0 - 90, wk) + (win === 'a' ? 1 : -1) * 2500 * open;
  if (kk > 0) for (const sd of ['a', 'b']) plate(g, run, sd, H, { B, W, w, cx, in0, in1, e: outC((f - 0.75) / 0.45) * (1 - (win ? k01(sd === win ? open * 3 : wk * 2) : 0)), own: f >= 1.02, dt }); // (own: the flying name has landed: until then the plate is empty) (behind the health, in front of the room)
  if (kk > 0) { g.globalAlpha = kk; fill(g, shape(rim).map(([x, y]) => [x + 5, y + 8]), 'rgba(14,6,30,0.5)'); g.globalAlpha = 1; fill(g, shape(rim * kk), '#fff'); }

  // the two halves
  g.save(); poly(g, F); g.clip();
  for (const sd of win ? [lose, win] : ['a', 'b']) {
    if (sd === lose && wk >= 1) continue;
    g.save(); poly(g, half(S, sd)); g.clip();
    if (kk > 0) health(g, run, sd, H, dt, { t, B: { y: top, h: low - top, vs: B.vs }, cx: win ? (win === sd ? cx : S.cx) : S.cx, x0: in0, x1: in1, sl, up: win === sd ? wk : 0 });
    if (big > 0) { g.globalAlpha = open > 0 ? k01(open * 1.6) : 1 - k01((k - 0.25) / 0.6); const bx = open > 0 ? lerp(cx, W ? 290 : cx, open) : S.cx; burst(g, bx, open > 0 && !W ? h * 0.41 : S.cy, R * lerp(1, 0.55, k * (1 - open)), sd, (open > 0 ? tw * 2 : t) + thump * -0.6); g.globalAlpha = 1; }
    g.restore();
  }
  // the border: white all over at the first, falling in to its place; its pieces run out along it, jump at the stamp; in the
  // bar only its heart is left, one clean cut
  const fall = outC((t - 0.04) / 0.4), core0 = lerp(R * 0.62, W ? 23 : 25, fall) + 9 * thump, core = lerp(core0, 5, k), sc = W ? 1 : 1.08, sv = lerp(sc, 0.48, k), boxes = W ? [[0, 40, 470, 178], [w - 430, h - 165, w, h - 30]] : [];
  const veil = (x, y) => { let a = 1; for (const [l, u, r, d] of boxes) { const q = Math.hypot(Math.max(l - x, 0, x - r), Math.max(u - y, 0, y - d)); a = Math.min(a, q / 60); } return lerp(a, 1, k); };
  if (wk < 1) border(g, S, t, { core: Math.max(0.1, core * (1 - k01(wk * 1.2 - 0.2))), su: lerp(sc, 0.17, k), sv, shadow: 9 * (1 - k), speed: 60, veil,
    grow: (a, r) => outC((t - 0.1 - a * 0.22 - r * 0.12) / 0.3) * (1 - k01((k - 0.35) / 0.55)), out: (a, r) => (46 * thump * (0.25 + a) * (0.4 + r)) * (1 - k) + 120 * Math.sin(k * Math.PI) * a * r + 90 * (1 - fall) * r });
  g.restore();

  // the winner's screen, behind the winners
  const spotW = WIN_SPOTS[W ? 'wide' : 'tall'], left = win ? Math.max(1, Math.min(5, C0[win].length, H.labelNums(run, win).up)) : 0, dyW = h - (W ? 720 : 1280);
  if (open > 0) { g.save(); g.globalAlpha = k01(open * 2 - 0.6); winRain(g, w, h, win, tw - 0.35); const c = left === 1 ? spotW[1][0] : W ? [300, 380] : [360, 500]; winStar(g, c[0], c[1] + dyW / 2, left === 1 ? c[2] : W ? 160 : 185, tw - 0.28); g.restore(); }

  // ---- the fighters, the names
  for (const sd of ['a', 'b']) {
    const out = win && sd !== win ? k01(wk * 1.6) : 0; if (out >= 1) continue;
    const L = C0[sd], n = Math.min(L.length, 5), sg = sd === 'a' ? 1 : -1, nm = sideName(run, sd, H), N = H.labelNums(run, sd), total = N.total;
    const xB = sd === 'a' ? B.tx + B.tw / 2 : w - B.tx - B.tw / 2, yB = B.ty + B.th / 2 + 2, rB = B.th * 0.285, spots = SPOTS[W ? 'wide' : 'tall'][n], f0 = (W ? 0.22 : 1.0) + (sd === 'a' ? 0 : Math.PI), fB = sd === 'a' ? 0.5 : Math.PI - 0.5;
    tile(g, run, sd, xB, B.ty + B.th / 2, B.tw, B.th, back((f - 0.45) / 0.5, 1.6) * (1 - out) * (1 - k01(open * 3)), t, N.up === 0);
    for (let j = 0; j < n; j++) { const i = n > 1 ? n - 1 - j : j, A = L[i], mine = win === sd && i < left, a = i ? Math.max(1 - k01((f - 0.15) / 0.5), mine ? k01(open * 2 - 0.5) : 0) : 1 - out; if (a <= 0) continue;
      if (t < FOLD - 0.1) { strike(A, 0.52 + (sd === 'a' ? 0 : 0.2) + i * 0.1, t, dt); strike(A, 1.36 + (sd === 'a' ? 0 : 0.18) + i * 0.13, t, dt); }
      const P = sd === 'b' ? spots[i] : [w - spots[i][0], (W ? 720 : 1280) - spots[i][1], spots[i][2]], dy = h - (W ? 720 : 1280), size = A.vr ? Math.max(0.86, Math.min(1.22, Math.sqrt(A.vr / 23))) : 1;
      const en = back((t - 0.16 - (sd === 'a' ? 0 : 0.06) - i * 0.06) / 0.42, 1.1), lunge = 20 * Math.max(0, Math.sin((t - 0.62 - (sd === 'a' ? 0 : 0.2) - i * 0.1) / 0.84 * TAU)) * k01((t - 0.62) * 4) * (1 - k), bob = Math.sin(t * 5 + i * 1.7 + (sd === 'a' ? 0 : 2));
      const away = (1 - en) * (W ? 560 : 640) * -sg, X0 = P[0] + (W ? away + sg * lunge : sg * lunge * 0.4), Y0 = P[1] + dy / 2 + (W ? -away * -0.25 + sg * lunge * 0.2 : away + sg * lunge) + bob * 2.5;
      let x = lerp(X0, xB, k), y = lerp(Y0, yB, k), r = lerp(P[2] * size * (1 + 0.012 * bob), rB, k) * (i ? lerp(0.55, 1, a) : 1), face = lerp(f0 + TURN[i], fB, k) + Math.sin(t * 3.1 + i * 2) * 0.05, crown = 0;
      if (win === sd) { const q = (te - PARTY_AT) * 1.35; if (open < 1) { y -= 9 * Math.abs(Math.sin(q * Math.PI)) * (1 - open); face += Math.sin(q * TAU) * 0.3 * (1 - open); }
        if (mine && open > 0) { // up out of its tile to its place on the winner's screen, hopping there, a full turn now and then
          const Q = spotW[left][i], z = back((tw - i * 0.05) / 0.62, 1.2), T = Math.max(0, tw - 0.6 - i * 0.13), beat = 0.86, c = Math.floor(T / beat), u = (T % beat) / beat, jump = T > 0 ? 4 * u * (1 - u) : 0, turn = T > 0 && (c + i) % 3 === 1 ? TAU * inOut(u) : 0;
          x = lerp(x, Q[0], z); y = lerp(y, Q[1] + dyW / 2, z) - jump * Q[2] * 0.16; r = lerp(r, Q[2] * Math.sqrt(size), z) * (1 + 0.05 * jump); face = lerp(face, W ? 0.45 : 1.35, k01(z)) + turn + Math.sin(tw * 5 + i) * 0.1; if (!i) crown = tw - 0.95; } }
      g.save(); if (i) g.globalAlpha = a; actor(g, run, A, x, y, r * (1 - out), face, H, dt, px, { sd, edge: lerp(lerp(i ? 6 : 8, 3.5, k), i ? 7 : 10, open), drop: lerp(lerp(i ? 10 : 15, 5, k), 17, open) }); g.restore(); if (crown > 0) crownOn(g, x - r * 0.12, y - r * 1.32, r, crown); }

    if (!W && total > 1 && f > 0.9 && !(win && open > 0)) { const p = back((f - 0.9) / 0.4, 2) * (1 + 0.5 * Math.max(0, 1 - (t - ((s.cnt || {})[sd + 't'] ?? -9)) / 0.28)) * (1 - out); if (p > 0.02) { g.save(); g.translate(xB + sg * B.tw * 0.18, B.ty + B.th - 8); g.scale(p, p); tally(g, `×${N.up}`, 0, 0, 36, sd); g.restore(); } } // (upright: how many are left, on the picture)
    // the name on the opening, its rule, how many; it slides away into its plate as the bar forms
    const al = sd === 'a' ? 'left' : 'right', e0 = outC((t - (sd === 'a' ? 0.34 : 0.42)) / 0.32), str = total > 1 ? `×${N.up}` : '', z0 = fit(g, nm.s, W ? 98 : 104, W ? (str && sd === 'a' ? 330 : 440) : str ? 470 : 610);
    const X0 = (sd === 'a' ? (W ? 46 : 42) : w - (W ? 50 : 48)) - sg * (1 - e0) * w * 0.55, Y0 = sd === 'a' ? (W ? 122 : 158) : h - (W ? 72 : 108), G = plateAt(g, nm, str, { B, W, w, cx, in0, in1 }, sd), kn = inOut(f / 1.02);
    if (e0 > 0 && f < 1.02) {
      const x = lerp(X0, G.x, kn), y = lerp(Y0, G.y, kn), z = lerp(z0, G.z, kn) * (1 + 0.05 * thump); g.save(); rule(g, x, y + z * 0.2, z, sd, k > 0 ? 1 - k * 2.2 : (t - 0.6) / 0.6); const m = word(g, nm.s, x, y, z, { al, deep: C[sd].deep });
      if (str) { const pop = back((t - 0.72) / 0.26, 2.6) * (W ? 1 : 1 - k01((f - 0.55) / 0.3)), hh = lerp(56, G.hs, kn); if (pop > 0.02) { g.translate(x + sg * (m + lerp(30, 20, kn) + tallyW(g, str, hh) / 2), y - z * 0.36); g.scale(pop, pop); tally(g, str, 0, 0, hh, sd); } }
      g.restore();
    }
  }
  if (tw > 0.3) { const nm = sideName(run, win, H); winWords(g, w, h, W, win, tw - 0.42, nm.s, nm.many ? 'WIN!' : 'WINS!'); }

  // VS: the two letters come in from their own sides and clash on the border; then it rides it into the bar
  const st = (t - 0.36) / (HIT - 0.36);
  if (st > 0 && wk < 0.55) {
    const c = k01(st), kick = c < 1 ? lerp(2.7, 1, c * c) : 1 + 0.16 * Math.exp(-hit * 9) * Math.cos(hit * 32), hv = lerp(W ? 172 : 156, B.vs, k) * kick * (1 - k01(wk / 0.5)), y = lerp(h / 2, B.y + B.h / 2 + (W ? 12 : 0), k);
    if (hit > 0 && hit < 0.45) { const q = hit / 0.45, qq = outC(q), n = 18; for (let i = 0; i < n; i++) { const a = (i + 0.35 * Math.sin(i * 7)) * TAU / n, r0 = lerp(120, 330 + 70 * Math.sin(i * 3.7), qq), l = 95 * (1 - q), b = 15 * (1 - q), ux = Math.cos(a), uy = Math.sin(a), P = [[r0, -b / 2], [r0 + l, -b / 2], [r0 + l + b, b / 2], [r0 + b, b / 2]].map(([m, o]) => [cx + ux * m - uy * o, h / 2 + uy * m + ux * o]); fill(g, P, '#fff'); } }
    if (hv > 1) { g.save(); g.globalAlpha = k01(st * 3); vs(g, cx + 2, y, hv, { part: c < 1 ? 0.9 * (1 - c) * (1 - c) : 0, ink: lerp(0.1, 0.085, k), drop: lerp(0.1, 0.08, k) }); g.restore(); }
  }
  if (hit > -0.02 && hit < 0.1) { g.globalAlpha = 0.55 * (1 - k01(hit / 0.1)); g.fillStyle = '#fff'; g.fillRect(-60, -60, w + 120, h + 120); }
  g.restore();
}
// The picture tile at a side's end of the bar: its burst in a white frame.
function tile(g, run, sd, x, y, w, h, p, t, gone) {
  if (p <= 0.02) return; const sk = h * 0.17 / 2, box = (e, dx = 0, dy = 0) => [[-w / 2 - sk - e + dx, -h / 2 - e + dy], [w / 2 - sk + e * 1.2 + dx, -h / 2 - e + dy], [w / 2 + sk + e + dx, h / 2 + e + dy], [-w / 2 + sk - e * 1.2 + dx, h / 2 + e + dy]];
  g.save(); g.translate(x, y); g.scale(p, p); fill(g, box(5, 5, 8), 'rgba(14,6,30,0.5)'); fill(g, box(5), '#fff'); poly(g, box(0)); g.clip(); burst(g, 0, 0, w * 1.15, sd, t); if (gone) { g.globalAlpha = 0.55; g.fillStyle = C[sd].deep; g.fillRect(-w, -h, w * 2, h * 2); } g.restore();
}
// The plate under a side's health: its name, and for a team how many are left, on the gold chip.
function plateAt(g, nm, str, { B, W, w, cx, in0, in1 }, sd) {
  const hs = B.ph * 0.76, c = str && W ? tallyW(g, str, hs) + 20 : 0, room = cx - in0 - (W ? B.vs * 0.95 : 6) - c - 30, z = fit(g, nm.s, B.z, room), len = 22 + c + (W ? 22 : 0), top = B.y + B.h + 6 + (B.py || 0), y = top + B.ph / 2 + z * 0.36;
  return { x: sd === 'a' ? in0 + 16 : in1 - 16, y, z, hs, len, top };
}
function plate(g, run, sd, H, L) {
  if (L.e <= 0) return; const s = run.show, N = H.labelNums(run, sd), nm = sideName(run, sd, H), str = N.total > 1 ? `×${N.up}` : '', G = plateAt(g, nm, str, L, sd), sg = sd === 'a' ? 1 : -1, B = L.B; g.save(); g.font = font(G.z); const tw = g.measureText(nm.s).width; g.restore();
  const len = tw + G.len, x0 = sd === 'a' ? L.in0 - 40 : L.in1 + 40, x1 = sd === 'a' ? L.in0 + 16 + len * L.e : L.in1 - 16 - len * L.e, y0 = L.W ? G.top - 10 : G.top, y1 = G.top + B.ph, sk = (y1 - y0) * 0.17, P = (o, dx = 0, dy = 0) => [[Math.min(x0, x1) - sk - o + dx, y0 + dy], [Math.max(x0, x1) - sk + o + dx, y0 + dy], [Math.max(x0, x1) + sk + o + dx, y1 + o + dy], [Math.min(x0, x1) + sk - o + dx, y1 + o + dy]];
  g.save(); g.globalAlpha = k01(L.e * 3); fill(g, P(0, 5, 8), 'rgba(14,6,30,0.45)'); fill(g, P(0), C[sd].deep); poly(g, P(0)); g.clip();
  if (L.own) word(g, nm.s, G.x, G.y, G.z, { al: sd === 'a' ? 'left' : 'right', deep: INK, rim: 0 }); g.restore();
  if (str && L.own && L.e > 0.6) { const q = s.cnt || (s.cnt = {}); if (q[sd] !== N.up) { if (q[sd] != null) q[sd + 't'] = s.vt; q[sd] = N.up; } const d = s.vt - (q[sd + 't'] ?? -9), pop = 1 + 0.55 * Math.max(0, 1 - d / 0.28); g.save(); g.globalAlpha = k01((L.e - 0.6) * 4); g.translate(G.x + sg * (tw + 20 + tallyW(g, str, G.hs) / 2), G.top - 5 + (B.ph + 10) / 2); if (!L.W) return g.restore(); g.scale(pop, pop); tally(g, str, 0, 0, G.hs, sd); g.restore(); }
}
// A half of the bar as that side's health: bright up to what is left, draining towards the VS over a dark, empty trough;
// (it ends at the VS, never behind it) what a blow took stays white for a moment, then closes up. A team's has a notch for each fighter; nearly gone, it beats.
function health(g, run, sd, H, dt, { t, B, cx, x0, x1, sl, up }) {
  const s = run.show, N = H.labelNums(run, sd), hp = s.hpv || (s.hpv = { a: 1, b: 1 }), v = lerp(N.st, 1, up); if (v >= hp[sd]) hp[sd] = v; else hp[sd] = Math.max(v, hp[sd] + (v - hp[sd]) * (1 - Math.exp(-dt / 0.38)) - dt * 0.03); // (the white follows all the time: held back by every hit, it stood full in a long scrap)
  const k = sd === 'a' ? -1 : 1, outer = sd === 'a' ? x0 : x1, z0 = B.vs * 0.92 * (1 - up), len = Math.abs(outer - cx) - z0, e = cx + k * (z0 + len * v) * (v > 0.001 ? 1 : 0), y = B.y, h = B.h, cut = (a, b, u = 0, d = 1) => [[a - sl + 2 * sl * u, y + h * u], [b - sl + 2 * sl * u, y + h * u], [b - sl + 2 * sl * d, y + h * d], [a - sl + 2 * sl * d, y + h * d]];
  const far = up > 0 ? cx - k * (len + z0 + 160) : cx - k * 40, full = v > 0.995, e1 = full ? e + k * 90 : e, beat = v < 0.3 && v > 0 && !up ? 0.5 + 0.5 * Math.sin(t * 11) : 0;
  g.fillStyle = '#170B2B'; g.fillRect(-90, y - 5, 2600, h + 10); g.globalAlpha = 0.55; g.fillStyle = C[sd].deep; g.fillRect(-90, y - 5, 2600, h + 10); g.globalAlpha = 1; fill(g, cut(-90, 2600, 0, 0.16), 'rgba(0,0,0,0.35)');
  const lag = Math.abs(hp[sd] - v) * len; if (lag > 0.5) fill(g, cut(e, e + k * lag), '#FFFFFF');
  if (v > 0.002) { fill(g, cut(e1, far), C[sd].base); fill(g, cut(e1, far, 0, 0.42), C[sd].light); fill(g, cut(e1, far, 0.84, 1), C[sd].dark); if (beat) { g.globalAlpha = 0.45 * beat; fill(g, cut(e1, far), '#fff'); g.globalAlpha = 1; } if (!full) fill(g, cut(e, e - k * 5), '#fff'); }
  if (N.total > 1 && N.total <= 14 && !up) for (let i = 1; i < N.total; i++) { const x = cx + k * (z0 + len * i / N.total); fill(g, cut(x - 1.6, x + 1.6), 'rgba(16,6,34,0.6)'); }
}

// ---------------------------------------------------------------- name tags
// Over a fighter that has a name of its own (a commenter's) once the camera is close. They ease in and out, and where
// two would lie over each other the one nearer the middle of the screen keeps its place.
export function duelTags(g, run, cw, ch, H) {
  const s = run.show, dt = Math.min(0.05, Math.max(0, s.vt - (s.tagT ?? s.vt))); s.tagOn = s.vt > DUEL_T && view.zoom > (s.tagOn ? 1.05 : 1.15); const on = s.tagV = k01((s.tagV || 0) + (s.tagOn ? dt : -dt) / 0.18); s.tagT = s.vt;
  const m = view.m, us = run.world.units.filter((u) => u.nameTag && !u.dead && !u.downed && !u.hidden && !u.summon && !u.def.segment && !u.def.trap && !(u.partOf && !u.nameTag)), placed = [];
  const T = s.tagA || (s.tagA = new Map()), z = Math.max(12, Math.min(17, 8.5 * view.zoom));
  g.save(); g.font = font(z); g.textAlign = 'center'; g.textBaseline = 'middle';
  const rows = us.map((u) => { const x = m[0] * u.x + m[2] * u.y + m[4], y = m[1] * u.x + m[3] * u.y + m[5], hop = (u.hop || 0) * 0.9 * view.scale, r = (u.vr || u.r) * view.scale, str = u.nameTag, w = g.measureText(str).width + z * 1.3; return { u, x, y: y - hop - r * 1.3 - z * 1.9, sx: x, sy: y, r, w, h: z * 1.75, str, d: Math.hypot(x - cw / 2, y - ch / 2) - ((T.get(u) || 0) > 0.5 ? 60 : 0) }; });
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
