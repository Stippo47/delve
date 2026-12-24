// Round 27 (lane formula27): the formula every Delve battle video follows, from the designer's own drawing: "this is what
// i want the into to look like for the delve battles. but like much better and animated. then will animate out, will
// cleanly morph into the title bar ui for battle status, they will fight, then at the end will zoom into the final blow
// in slow motion, then back out to everyone remaining (maybe spinning/wiggling like they are celebrating)... for
// nametags, when the camera is zoomed in enough will show a nametag over characters (for now will just show "your name
// here")."                                                                         &intro=duel  (js/video.js)
//   0.00  a pale slash; Blue's and Red's slanted halves slam in on it, speed lines running along the seam
//   0.42  VS stamps down; the fighters (the real ones, alive, drawn by the game) wind up and swing at each other
//   FOLD  the halves, the VS, the names and the fighters all shrink into the title bar; the room is under them
//   the fight: each half of the bar is that side's health, draining towards the VS
//   the last blow (VIDEO.slow, VIDEO.focus from the film tool's search): the clock eases down, the camera pushes in
//   after it: back out to every winner standing, who hop, spin and wiggle; the winner's half takes the whole bar
// Nothing here uses the sim's dice, and what the drawing changes on a unit is put back before the next step.
import { view, drawActor } from './render.js';
import { DEFS } from './units.js';
import { standing } from './battle.js';
import { drawCrown } from './wincard.js';

const TAU = Math.PI * 2, INK = '#17131F', PALE = '#F8F1E0';
export const FOLD = 2.15, FOLD_T = 0.55, DUEL_T = FOLD + 0.42; // (the fight starts just before the bar has settled)
const SLOW_FROM = 50, SLOW_RAMP = 38, SLOW = 0.2;              // sim steps before the blow the slow-down starts, how long it eases, how slow
const HOLD_T = 0.7, BACK_T = 0.55;                              // seconds after the blow still slow, then easing back to full speed
export const PARTY_AT = 1.0;                                    // seconds after the blow the camera leaves it for the winners
export const DUEL_END = 4.4;                                    // the film's length after the blow
const WIPE_T = 0.45;                                            // (a cup) the bar grows over the screen at the very end
const COL = {
  a: { hi: '#4F8DFF', mid: '#2C62DC', lo: '#1C3F9E', dark: '#101F4C', line: '#8CC4FF' },
  b: { hi: '#F0503F', mid: '#C42A2E', lo: '#86141F', dark: '#420A14', line: '#FF8A76' } };
const BIG = '"Segoe UI Black", "Arial Black", "SF Pro Rounded", system-ui, sans-serif';

const k01 = (v) => Math.max(0, Math.min(1, v)), lerp = (a, b, t) => a + (b - a) * t;
const outC = (t) => 1 - Math.pow(1 - k01(t), 3), inOut = (t) => { t = k01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const back = (t, c = 1.5) => { t = k01(t); return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const mixQ = (A, B, k) => A.map((p, i) => [lerp(p[0], B[i][0], k[i]), lerp(p[1], B[i][1], k[i])]);
const wide = () => !view.rot;
const poly = (g, Q) => { g.beginPath(); Q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };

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
function fit(g, str, size, room) { g.font = `900 ${size}px ${BIG}`; const w = g.measureText(str).width; return w > room ? size * room / w : size; }
// heavy type leaning with the seam: ink round it, a hard drop in the side's dark
function big(g, str, x, y, size, al, fill, drop, lean = 0.12) {
  g.save(); g.translate(x, y); g.transform(1, 0, -lean, 1, 0, 0);
  g.font = `900 ${size}px ${BIG}`; g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = Math.max(2.5, size * 0.2); g.strokeStyle = INK;
  if (size > 24) { g.save(); g.translate(size * 0.05, size * 0.09); g.strokeText(str, 0, 0); g.fillStyle = drop; g.restore(); }
  g.strokeText(str, 0, 0); g.fillStyle = fill; g.fillText(str, 0, 0);
  g.restore();
}
// VS, cut like the designer's: a sharp V and a zigzag S. (x, y) its middle, h its height.
function vs(g, x, y, h, lean = 0, rim = '') { // (rim: a pale edge, for dark ground)
  const V = [[-1.06, -0.5], [-0.58, 0.5], [-0.14, -0.5]], S = [[0.98, -0.47], [0.22, -0.13], [0.86, 0.13], [0.08, 0.5]];
  const line = (P, dx, dy, w, c) => { g.beginPath(); P.forEach(([a, b], i) => (i ? g.lineTo(a * h + dx, b * h + dy) : g.moveTo(a * h + dx, b * h + dy))); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  g.save(); g.translate(x, y); g.transform(1, 0, lean, 1, 0, 0); g.lineJoin = 'miter'; g.miterLimit = 6; g.lineCap = 'butt';
  if (rim) { line(V, 0, 0, h * 0.5, rim); line(S, 0, 0, h * 0.5, rim); }
  const o = h * 0.055;
  line(V, -o, o, h * 0.25, COL.a.mid); line(S, o, o, h * 0.25, COL.b.mid);
  line(V, 0, 0, h * 0.23, INK); line(S, 0, 0, h * 0.23, INK);
  g.restore();
}

// ---------------------------------------------------------------- the fighters
// Copies of the real ones, taken as they stand at the start; the game draws them (render.js drawActor).
function cast(run, H) {
  const s = run.show; if (s.cast) return s.cast;
  const out = {};
  for (const sd of ['a', 'b']) {
    const kinds = H.kindsOf(run, sd), total = kinds.reduce((t, q) => t + q.n, 0), want = Math.min(total, 7), list = [];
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
const BASE_R = 60; // the size their pictures are made at (screen px), once; everything smaller is drawn from those
function actor(g, run, A, x, y, r, face, H, dt) {
  g.save();
  g.fillStyle = 'rgba(10,8,18,0.28)'; g.beginPath(); g.arc(x, y + r * 0.16, r * 1.06, 0, TAU); g.fill();
  if (!A.u) { const im = H.pic(A.k); if (im) { const a = im.naturalWidth / im.naturalHeight, h = r * 2.5; g.drawImage(im, x - h * a / 2, y - h / 2, h * a, h); } g.restore(); return; }
  A.u.facing = face; g.imageSmoothingQuality = 'high';
  if (A.u.anim) { A.u.anim.t += dt; if (A.u.anim.t >= A.u.anim.dur) A.u.anim = null; }
  const w = A.w || (A.w = Object.create(run.world)); Object.defineProperty(w, 'time', { value: run.show.vt + A.i * 0.31, configurable: true, writable: true }); w._dt = dt; w.battle = run.world.battle;
  drawActor(g, A.u, w, x, y, r / A.vr, BASE_R / A.vr);
  g.restore();
}
function strike(A, when, t, dt) { if (A.u && t >= when && t - dt < when) { const d = A.u.def, k = d.attackAnim || (d.role === 'ranged' ? 'draw' : d.role === 'skirmish' ? 'thrust' : 'swing'); A.u.anim = { kind: k, t: 0, dur: k === 'draw' || k === 'cast' ? 0.8 : 0.62, wind: 0.3 }; } }
// where they stand on their half, as shares of its middle area; the first is the biggest
const SPOTS = { 1: [[0, 0]], 2: [[-0.55, -0.2], [0.55, 0.25]], 3: [[-0.72, -0.3], [0.62, -0.42], [0.1, 0.58]], 4: [[-0.75, -0.42], [0.4, -0.5], [-0.35, 0.5], [0.8, 0.42]],
  5: [[0, 0], [-0.95, -0.5], [0.9, -0.55], [-0.85, 0.6], [0.95, 0.55]], 6: [[-0.35, -0.55], [0.6, -0.5], [-1.05, 0.05], [0.12, 0.2], [1.05, 0.2], [-0.5, 0.75]], 7: [[0, 0], [-0.62, -0.68], [0.62, -0.7], [-1.12, 0.05], [1.12, 0], [-0.6, 0.72], [0.62, 0.7]] };

// ---------------------------------------------------------------- the layout
// The two halves and the slash between them, big (from the drawing) and as the title bar. Corners: top left, top right,
// bottom right, bottom left; the same corner of one becomes that corner of the other.
export const BAR_H = 50;
const barY = () => (wide() ? 10 : 34); // (portrait: under the strip a phone app puts its own buttons on)
function barQuads(cw) {
  const y = barY(), B = BAR_H, m = 8, sl = 9, gap = 23, cx = cw / 2;
  return { a: [[m, y], [cx - gap - sl, y], [cx - gap + sl, y + B], [m, y + B]], b: [[cx + gap - sl, y], [cw - m, y], [cw - m, y + B], [cx + gap + sl, y + B]],
    s: [[cx - gap - sl, y], [cx + gap - sl, y], [cx + gap + sl, y + B], [cx - gap + sl, y + B]] };
}
// Big, and on the way to the bar: one frame (the screen, shrinking to the bar) cut by one slanted slash that swings
// round to the bar's own slant, so the halves and the slash fit together at every moment.
const seamDir = (cw, ch) => (wide() ? Math.atan2(ch, 0.23 * cw) : Math.atan2(-0.124 * ch, cw));
const seamHalf = (cw, ch) => (wide() ? 0.092 * cw * Math.sin(seamDir(cw, ch)) : 0.072 * ch * Math.cos(seamDir(cw, ch)));
function cut(P, nx, ny, c) { // the part of P where nx x + ny y <= c
  const out = []; for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length], a = nx * A[0] + ny * A[1] - c, b = nx * B[0] + ny * B[1] - c; if (a <= 0) out.push(A); if ((a < 0 && b > 0) || (a > 0 && b < 0)) { const t = a / (a - b); out.push([lerp(A[0], B[0], t), lerp(A[1], B[1], t)]); } }
  return out;
}
function shapes(cw, ch, k, kLow) {
  const o = 60 * (1 - k), y = barY(), ang1 = Math.atan2(BAR_H, 18) - (wide() ? 0 : Math.PI), an = lerp(seamDir(cw, ch), ang1, k), half = lerp(seamHalf(cw, ch), 23 * Math.abs(Math.sin(ang1)), k);
  const x0 = lerp(0, 8, k) - o, x1 = lerp(cw, cw - 8, k) + o, y0 = lerp(0, y, k) - o, y1 = lerp(ch, y + BAR_H, kLow) + o, R = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const sg = wide() ? 1 : -1, nx = Math.sin(an) * sg, ny = -Math.cos(an) * sg, c = nx * (x0 + x1) / 2 + ny * (y0 + y1) / 2; // (n points from Blue's half to Red's)
  return { a: cut(R, nx, ny, c - half), b: cut(R, -nx, -ny, -c - half), s: cut(cut(R, nx, ny, c + half), -nx, -ny, -c + half) };
}

// The speed lines: along the seam, straddling each half's edge, Blue's running one way and Red's the other.
function lines(g, cw, ch, t, a) {
  if (a <= 0) return;
  const ang = seamDir(cw, ch), L = Math.hypot(cw, ch) * 1.25, half = seamHalf(cw, ch);
  g.save(); g.globalAlpha *= a; g.translate(cw / 2, ch / 2); g.rotate(ang); g.lineCap = 'round';
  for (const [sd, sg, dir] of [['a', wide() ? 1 : -1, 1], ['b', wide() ? -1 : 1, -1]]) for (let i = 0; i < 15; i++) {
    const q = (n) => { const v = Math.sin(i * 91.7 + n * 47.3 + (sd === 'a' ? 0 : 13)) * 43758.5; return v - Math.floor(v); };
    const len = 60 + 130 * q(1), sp = 520 + 620 * q(2), off = half + (q(3) - 0.42) * half * 1.5, x = (((q(4) * L + t * sp) % L) - L / 2) * dir, y = sg * off;
    const w = 2 + 4.5 * q(5), gr = g.createLinearGradient(x - dir * len, 0, x, 0); gr.addColorStop(0, COL[sd].line + '00'); gr.addColorStop(1, off > half ? COL[sd].line : COL[sd].hi);
    g.strokeStyle = gr; g.lineWidth = w; g.beginPath(); g.moveTo(x - dir * len, y); g.lineTo(x, y); g.stroke();
  }
  g.restore();
}
function halfFill(g, sd, Q, cw, ch, t, k) {
  const c = COL[sd], xs = Q.map((p) => p[0]), ys = Q.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const gr = sd === 'a' ? g.createLinearGradient(x0, y0, x1, y1) : g.createLinearGradient(x1, y1, x0, y0);
  gr.addColorStop(0, c.lo); gr.addColorStop(1, c.hi); poly(g, Q); g.fillStyle = gr; g.fill();
  if (k >= 1) return;
  // broad pale bands drifting along it, quiet
  g.save(); poly(g, Q); g.clip(); g.globalAlpha = 0.075 * (1 - k); g.fillStyle = '#FFFFFF'; g.translate(cw / 2, ch / 2); g.rotate(seamDir(cw, ch) + Math.PI / 2);
  const R = Math.hypot(cw, ch), st = 74, sh = (t * 38) % st; for (let x = -R; x < R; x += st) g.fillRect(x + (sd === 'a' ? -sh : sh), -R, st * 0.42, R * 2);
  g.restore();
}

// ---------------------------------------------------------------- the whole overlay
export function drawDuel(g, run, cw, ch, H, V) {
  const s = run.show, t = s.vt, dt = Math.min(0.05, Math.max(0, t - (s.duelT ?? 0))); s.duelT = t;
  const C = cast(run, H), W = wide(), f = (t - FOLD) / FOLD_T, te = after(run);
  const k = inOut(f), kLow = inOut(f / 0.88); // (the lower edge leads)
  const slam = (d) => back((t - d) / 0.3, 0.9), hit = 0.3, jolt = t > hit && t < 1 ? Math.sin((t - hit) * 75) * 7 * Math.exp(-(t - hit) * 10) : 0;
  const win = te >= PARTY_AT && run.winner !== 'draw' ? run.winner : null, wk = win ? inOut((te - PARTY_AT) / 0.6) : 0, wipe = V.wipe ? inOut((te - (DUEL_END - WIPE_T)) / WIPE_T) : 0;
  g.save();
  if (t < FOLD) { g.fillStyle = PALE; g.fillRect(0, 0, cw, ch); }
  g.translate(W ? 0 : jolt * 0.5, W ? jolt * 0.5 : 0);

  // the corners now
  const now = k >= 1 ? barQuads(cw) : shapes(cw, ch, k, kLow);
  if (t < 0.6) for (const sd of ['a', 'b']) { const off = (1 - slam(sd === 'a' ? 0.03 : 0.09)) * (W ? cw * 0.75 : ch * 0.75) * (sd === 'a' ? -1 : 1); now[sd] = now[sd].map(([x, y]) => (W ? [x + off, y] : [x, y + off])); }
  if (win) { // the winner's half runs across the whole bar
    const lose = win === 'a' ? 'b' : 'a', y = barY(), B = BAR_H, m = 8, edge = win === 'a' ? cw - m : m, w0 = now[win], l0 = now[lose];
    const inner = win === 'a' ? [1, 2] : [0, 3], linner = win === 'a' ? [0, 3] : [1, 2];
    now[win] = w0.map((p, i) => (inner.includes(i) ? [lerp(p[0], edge, wk), p[1]] : p)); now[lose] = l0.map((p, i) => (linner.includes(i) ? [lerp(p[0], edge, wk), p[1]] : p));
    if (wipe > 0) now[win] = mixQ([[m, y], [cw - m, y], [cw - m, y + B], [m, y + B]], [[-9, -9], [cw + 9, -9], [cw + 9, ch + 9], [-9, ch + 9]], [wipe, wipe, wipe, wipe]);
  }

  // the slash, its lines, the halves
  if (k > 0) { g.save(); g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 14; g.shadowOffsetY = 4; g.fillStyle = INK; for (const q of ['a', 'b']) { poly(g, now[q]); g.fill(); } g.restore(); }
  if (wk < 1) { poly(g, now.s); g.fillStyle = PALE; g.globalAlpha = 1 - k01((wk - 0.2) * 3); g.fill(); g.globalAlpha = 1; }
  for (const sd of win === 'a' ? ['b', 'a'] : ['a', 'b']) {
    if (win && sd !== win && wk >= 1) continue;
    const Q = now[sd]; halfFill(g, sd, Q, cw, ch, t, k);
    if (k >= 1 && wk < 1) health(g, run, sd, Q, H, dt, win === sd ? wk : 0);
    g.lineJoin = 'miter'; g.lineWidth = lerp(6, 3, k); g.strokeStyle = INK; poly(g, Q); g.stroke();
  }
  const low = lerp(ch, barY() + BAR_H, kLow); // the frame's lower edge: names and fighters ride above it
  lines(g, cw, ch, t, k01((t - 0.12) / 0.15) * (1 - k01(f * 3)));
  if (wipe >= 0.6) { g.restore(); return; }

  // the fighters and the names, each on its own half
  for (const sd of ['a', 'b']) {
    if (win && sd !== win) continue;
    const L = C[sd], n = L.length, sg = sd === 'a' ? 1 : -1, Q = now[sd], nm = sideName(run, sd, H);
    const N = H.labelNums(run, sd), total = N.total, solo = n === 1;
    const mid = W ? [cw * (sd === 'a' ? 0.19 : 0.81), ch * (sd === 'a' ? 0.6 : 0.4)] : [cw * (solo ? (sd === 'a' ? 0.6 : 0.4) : 0.5), ch * (sd === 'a' ? 0.285 : 0.725)];
    const R0 = solo ? (W ? 53 : 57) : n <= 3 ? 39 : n <= 5 ? 31 : 26, spread = W ? [cw * 0.098, ch * 0.18] : [cw * 0.27, ch * 0.095];
    const enter = outC((t - (sd === 'a' ? 0.14 : 0.2)) / 0.4), exit = (1 - enter) * (W ? cw * 0.4 : cw * 0.7) * -sg;
    const f0 = W ? (sd === 'a' ? 0.25 : Math.PI + 0.25) : sd === 'a' ? Math.PI / 2 - 0.35 : Math.PI * 1.5 - 0.35, f1 = sd === 'a' ? 0 : Math.PI;
    const rB = 17, shown = Math.min(n, 3), bx = (i) => (sd === 'a' ? 8 + 24 : cw - 8 - 24) + sg * i * 17, by = barY() + BAR_H / 2 + 1;
    g.save(); poly(g, Q); g.clip();
    for (let i = n - 1; i >= 0; i--) {
      const A = L[i], P = SPOTS[n][i], a = i < shown ? 1 : 1 - k01(f * 2.2); if (a <= 0) continue;
      if (t < FOLD) { strike(A, 0.62 + (sd === 'a' ? 0 : 0.16) + i * 0.07, t, dt); strike(A, 1.42 + (sd === 'a' ? 0 : 0.14) + i * 0.09, t, dt); }
      const size = A.vr ? Math.max(0.86, Math.min(1.45, Math.sqrt(A.vr / 23))) : 1, breathe = 1 + 0.03 * Math.sin(t * 5 + i * 1.7), lunge = 9 * Math.max(0, Math.sin((t - 0.6 - i * 0.05) * 3.9)) * (1 - k);
      let x = lerp(mid[0] + P[0] * spread[0] + exit + (W ? sg * lunge : 0), bx(i), k), y = lerp(mid[1] + P[1] * spread[1] + (W ? 0 : sg * lunge), by, k), face = lerp(f0, f1, k) + Math.sin(t * 3.1 + i * 2) * 0.07;
      let r = lerp(R0 * size * breathe * (solo ? 1 : i ? 0.95 : 1.06), rB, k);
      if (k > 0 && k < 1) y = Math.min(y, lerp(low - r * 1.35, y, k * k));
      if (win) { const q = (te - PARTY_AT) * 1.35 + i * 0.3; y -= 5 * Math.abs(Math.sin(q * Math.PI)); face += Math.sin(q * TAU) * 0.35; }
      g.save(); g.globalAlpha *= a; actor(g, run, A, x, y, r, face, H, dt); g.restore();
    }
    // the name: from its corner of the drawing to its place in the bar
    const al = sd === 'a' ? 'left' : 'right', en = outC((t - (sd === 'a' ? 0.3 : 0.38)) / 0.35), pop = 1 + 0.12 * Math.max(0, 1 - Math.abs(t - 0.72) / 0.1);
    const room0 = W ? cw * 0.255 : cw - 60, cntStr = total > 1 ? `×${N.up}` : '';
    const s0 = fit(g, nm.s, W ? 40 : 46, room0), x0 = sd === 'a' ? (W ? cw * 0.045 : 22) : cw - (W ? cw * 0.045 : 22), y0 = W ? (sd === 'a' ? ch * 0.17 : ch * 0.85) : sd === 'a' ? ch * 0.1 : ch * 0.9;
    const x1 = bx(shown - 1) + sg * 28, room1 = Math.abs((sd === 'a' ? cw / 2 - 23 - 12 : cw / 2 + 23 + 12) - x1), s1 = fit(g, nm.s, 16, room1), y1 = barY() + (cntStr ? 17 : BAR_H / 2 + 1);
    const wa = win ? 1 - k01(wk * 2.5) : 1;
    if (en > 0 && wa > 0) {
      const yN = k > 0 && k < 1 ? Math.min(lerp(y0, y1, k), low - lerp(s0 * 0.75, BAR_H - 17, k)) : lerp(y0, y1, k);
      g.save(); g.globalAlpha *= wa;
      big(g, nm.s, lerp(x0 - sg * (1 - en) * cw * 0.5, x1, k), yN, lerp(s0 * pop, s1, k), al, '#FFFFFF', COL[sd].dark, 0.12);
      if (cntStr) { // how many: beside the fighters, then under the name; it jumps when one falls
        const ck = s.cnt || (s.cnt = {}); if (ck[sd] !== N.up) { if (ck[sd] != null) ck[sd + 't'] = t; ck[sd] = N.up; } const j = 1 + 0.35 * Math.max(0, 1 - (t - (ck[sd + 't'] ?? -9)) / 0.22);
        g.globalAlpha *= Math.abs(2 * k - 1); big(g, cntStr, lerp(x0 - sg * (1 - en) * cw * 0.5, x1, k), lerp(y0 + (sd === 'a' ? 1 : -1) * (s0 * 0.5 + 21), barY() + 36, k), lerp(27, 15, k) * j, al, '#FFD45E', COL[sd].dark, 0.12);
      }
      g.restore();
    }
    g.restore();
    if (win) { // PALADIN WINS!
      const a = k01((wk - 0.9) / 0.1), str = `${nm.s} ${nm.many ? 'WIN' : 'WINS'}!`, z = fit(g, str, 25, cw - 2 * (24 + 17 * shown + 30)), p = 0.6 + 0.4 * back((te - PARTY_AT - 0.42) / 0.35, 2.2), fade = 1 - wipe * 2;
      if (a > 0 && fade > 0) { g.save(); g.globalAlpha = a * fade; g.translate(cw / 2, barY() + BAR_H / 2 + 1); g.scale(p, p); big(g, str, 0, 0, z, 'center', '#FFFFFF', COL[sd].dark, 0.12);
        g.restore(); g.save(); g.globalAlpha = a * fade; drawCrown(g, sd === 'a' ? cw - 34 : 34, barY() + BAR_H / 2 + 3, 13 * p, 1); g.restore(); }
    }
  }

  // VS: stamps down on the slash, then rides it into the middle of the bar
  const st = (t - 0.4) / 0.13;
  if (st > 0 && wk < 0.6) {
    const kick = st < 1 ? lerp(3.4, 1, st * st) : 1 + 0.1 * Math.exp(-(st - 1) * 0.9) * Math.cos((st - 1) * 1.6), h = lerp(W ? 66 : 62, 24, k) * kick * (1 - k01(wk / 0.5)), x = cw / 2, y = lerp(ch / 2, barY() + BAR_H / 2, k);
    if (st > 1 && st < 4.6 && k <= 0) { const q = (st - 1) / 3.6; g.save(); g.globalAlpha = (1 - q) * 0.9; g.strokeStyle = INK; g.lineCap = 'round'; for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + 0.2, r0 = lerp(62, 118, outC(q)), r1 = r0 + 30 * (1 - q); g.lineWidth = 4 * (1 - q) + 0.5; g.beginPath(); g.moveTo(x + Math.cos(a) * r0 * 1.25, y + Math.sin(a) * r0 * 0.8); g.lineTo(x + Math.cos(a) * r1 * 1.25, y + Math.sin(a) * r1 * 0.8); g.stroke(); } g.restore(); }
    if (h > 1) { g.save(); g.globalAlpha = k01(st * 2); vs(g, x, y, h, 0.1); g.restore(); }
  }
  g.restore();
}
// A half of the bar as that side's health: bright up to what is left, draining towards the VS; what was just lost lags, pale.
function health(g, run, sd, Q, H, dt, up = 0) { // (up: the winner's fills again as it takes the bar)
  const s = run.show, h = s.hpv || (s.hpv = { a: 1, b: 1 }), v = lerp(H.labelNums(run, sd).st, 1, up);
  if (v >= h[sd]) h[sd] = v; else h[sd] += (v - h[sd]) * (1 - Math.exp(-dt / 0.28));
  const x0 = sd === 'a' ? Q[3][0] : Q[1][0], x1 = sd === 'a' ? Q[2][0] : Q[0][0], w = x1 - x0, sl = 18; // x0: the outer end, x1: the inner
  const cut = (f0, f1, c) => { if (f1 - f0 < 0.002) return; const a = x1 - w * f1, b = x1 - w * f0; g.fillStyle = c; g.beginPath(); g.moveTo(a - sl / 2, Q[0][1]); g.lineTo(b - sl / 2, Q[0][1]); g.lineTo(b + sl / 2, Q[2][1]); g.lineTo(a + sl / 2, Q[2][1]); g.closePath(); g.fill(); };
  g.save(); poly(g, Q); g.clip();
  cut(v, 1.2, COL[sd].dark); cut(v, h[sd], '#FFE9C9');
  g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(Math.min(x0, x1) - 20, Q[0][1], Math.abs(w) + 40, 9);
  g.restore();
}

// ---------------------------------------------------------------- name tags
// Over every fighter once the camera is close; a commenter's name when the unit has one. They ease in and out, and where
// two would lie over each other the one nearer the middle of the screen keeps its place.
export const TAG_TEXT = 'your name here';
export function duelTags(g, run, cw, ch, H) {
  const s = run.show, on = s.vt > DUEL_T ? k01((view.zoom - 1.07) / 0.13) : 0, dt = Math.min(0.05, Math.max(0, s.vt - (s.tagT ?? s.vt))); s.tagT = s.vt;
  const m = view.m, us = run.world.units.filter((u) => !u.dead && !u.hidden && !u.summon && !u.def.segment && !u.def.trap && !(u.partOf && !u.nameTag)), placed = [];
  const T = s.tagA || (s.tagA = new Map()), z = Math.max(12, Math.min(17, 8.5 * view.zoom));
  g.save(); g.font = `800 ${z}px ${H.GFONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const rows = us.map((u) => { const x = m[0] * u.x + m[2] * u.y + m[4], y = m[1] * u.x + m[3] * u.y + m[5], hop = (u.hop || 0) * 0.9 * view.scale, r = (u.vr || u.r) * view.scale, str = u.nameTag || TAG_TEXT, w = g.measureText(str).width + z * 1.3; return { u, x, y: y - hop - r * 1.3 - z * 1.9, w, h: z * 1.75, str, d: Math.hypot(x - cw / 2, y - ch / 2) - ((T.get(u) || 0) > 0.5 ? 60 : 0) }; });
  rows.sort((a, b) => a.d - b.d);
  for (const q of rows) {
    const clear = q.x > -20 && q.x < cw + 20 && q.y > barY() + BAR_H + 8 && q.y < ch + 10 && !placed.some((p) => Math.abs(p.x - q.x) < (p.w + q.w) / 2 + 3 && Math.abs(p.y - q.y) < (p.h + q.h) / 2 + 2);
    if (clear) placed.push(q);
    const a0 = T.get(q.u) || 0, a = a0 + ((clear ? 1 : 0) - a0) * (1 - Math.exp(-dt / 0.08)); T.set(q.u, a);
    const al = a * on; if (al < 0.02) continue;
    const sd = run.world.battle.side[q.u.trueTeam || q.u.team], x = Math.max(q.w / 2 + 6, Math.min(cw - q.w / 2 - 6, q.x));
    g.globalAlpha = al * (q.u.downed ? 0.5 : 1);
    g.fillStyle = INK; H.rr(g, x - q.w / 2, q.y - q.h / 2, q.w, q.h, q.h / 2); g.fill();
    g.lineWidth = 2; g.strokeStyle = COL[sd] ? COL[sd].hi : '#FFF'; g.stroke();
    g.beginPath(); g.moveTo(x - 5, q.y + q.h / 2); g.lineTo(x + 5, q.y + q.h / 2); g.lineTo(x, q.y + q.h / 2 + 6); g.closePath(); g.fillStyle = COL[sd] ? COL[sd].hi : '#FFF'; g.fill();
    g.fillStyle = '#FFF8EA'; g.fillText(q.str, x, q.y + 1);
  }
  g.restore();
}
export { COL, INK, PALE, big, fit, vs };
