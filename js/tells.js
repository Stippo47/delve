// Round 22 (lane tell22): a study of quieter telegraphs. The designer: "I might have you make more subtle telegraph
// areas. Or have the telegraph more in their animation than the area." Four looks, picked with ?tell= (or the
// localStorage key delve.tell); the game keeps the old one until the designer picks:
//   old    as it was: a dashed, marching outline, a coloured fill growing inside it, a flash, the red "!" over a foe
//          winding up a blow
//   soft   quieter floor marks: a thin plain edge, a faint fill that grows as the hit nears with a brighter line at its
//          front, a pale flash; nothing else changed
//   anim   the attacker's body carries the warning: it coils (pulls back and crouches), holds its wind-up pose until the
//          blow really lands (the arm used to swing at a third of the tell and wait), trembles at the last moment, and a
//          red rim and a glint on its weapon build up. Floor marks only where the body can't say it (see `zoneVis`):
//          a boss's moves keep the soft mark; a landing spot (a bomb, a boulder) shows late and faint; a big move round
//          the attacker shows a late faint edge; a small one none. No "!".
//   both   the anim body with the soft marks everywhere
// Drawing only: the sim, its dice and its timing never read anything here (tools/battles.mjs and the film tool's
// "replays exactly" check are the proof).
import { clamp, TAU } from './util.js';

const MODES = ['old', 'soft', 'anim', 'both'];
let mode = 'old';
try { const v = new URLSearchParams(location.search).get('tell'); if (MODES.includes(v)) mode = v; else { const s = localStorage.getItem('delve.tell'); if (MODES.includes(s)) mode = s; } } catch {}
export const TELL = { mode, soft: mode === 'soft' || mode === 'both', anim: mode === 'anim' || mode === 'both', on: mode !== 'old' };

const sm = (k) => k * k * (3 - 2 * k);
const k01 = (v) => clamp(v, 0, 1);
const who = (z) => z.src || z.by || null;
const isBoss = (u) => !!(u && (u.def.boss || u.boss || u.partOf && (u.partOf.def.boss || u.partOf.boss)));
// how big a mark is, as the reach of the move (a line: its length)
function reach(z) {
  if (z.shape === 'line') return Math.hypot(z.x2 - z.x1, z.y2 - z.y1) * 0.3; // (a dash's lane, 150 to 300 long, is small: the body crouched facing it says where it goes; an ogre's or a troll's 420+ charge line is big)
  if (z.shape === 'ring') return 999;
  if (z.shape === 'cone') return z.r * 0.75;
  return z.r || 0;
}
export const BIG = 110; // (the line: a circle of 110 or more round the attacker, a cone of about 150, a line of about 370: an ogre's slam (120, 175) and charge (420), a dragonborn's breath, a troll's charge; a rat's pounce (44), a bandit's cut (91), a dagger's dash (300), a goblin's lunge... no mark)

// How a floor mark shows: null (none) or { a: 0..1 how strong, edgeOnly } at this moment of its tell (k 0..1).
export function zoneVis(z, k) {
  if (!TELL.anim || TELL.soft) return { a: 1 };
  const u = who(z);
  if (!u || isBoss(u) || z.team === 'neutral') return { a: 1 }; // a boss's own moves, the room's traps: the soft mark
  if (!z.src) return { a: sm(k01((k - 0.35) / 0.35)) * 0.85 }; // a landing spot (lobbed, thrown): late, as it falls
  if (reach(z) >= BIG) return { a: sm(k01((k - 0.5) / 0.35)) * 0.7, edgeOnly: true }; // big, round the body: a late faint edge
  return null; // small: the body says it
}

// ---------------------------------------------------------------- the soft floor mark
// col: the zone's colour; path(k): its shape grown to k (scenery.js zonePath). Room units.
const pale = new Map();
function paleOf(hex) { // the colour mixed a third of the way to a warm white: still its hue, less shout
  let c = pale.get(hex); if (c) return c;
  const n = parseInt(hex.slice(1), 16), m = (v, t) => Math.round(v + (t - v) * 0.35);
  c = `rgb(${m(n >> 16 & 255, 255)},${m(n >> 8 & 255, 246)},${m(n & 255, 232)})`; pale.set(hex, c); return c;
}
// The look: the edge a thin plain line in the zone's own colour (2 units, no marching dashes); the whole shape washed
// very faintly; a faint fill growing from the middle to the edge as the hit nears, its front a pale bright line; a pale
// flash when it strikes. (old: a 3-unit dashed edge, a 0.16 wash and a fill up to 0.52 in full colour.)
function soft(ctx, col, k, A, edgeOnly, grow, whole, live) {
  const c = paleOf(col);
  if (!edgeOnly) {
    ctx.globalAlpha = 0.05 * A; ctx.fillStyle = col; whole(); ctx.fill('evenodd');
    ctx.globalAlpha = (live ? 0.06 : 0.06 + 0.14 * k) * A; grow(); ctx.fill('evenodd'); // the fill grows to the edge as the hit nears
    if (k > 0.04 && k < 0.995 && !live) { ctx.globalAlpha = 0.75 * k * A; ctx.strokeStyle = c; ctx.lineWidth = 1.6; grow(); ctx.stroke(); } // its front, closing on the edge
  }
  ctx.globalAlpha = (0.5 + 0.35 * k) * A; ctx.strokeStyle = col; ctx.lineWidth = 2; whole(); ctx.stroke(); // the edge
}
export function drawSoftZone(ctx, z, w, col, path) {
  if (z.t > 0) {
    const k = clamp(z.age / (z.max || 1), 0, 1), v = zoneVis(z, k); if (!v || v.a <= 0.01) return;
    soft(ctx, col, k, v.a, v.edgeOnly, () => path(k), () => path(1), z.soft);
  } else if (!z.cancelled && !z.quiet) {
    const v = zoneVis(z, 1); if (!v || v.edgeOnly) return;
    const f = clamp(1 + z.t / 0.25, 0, 1);
    ctx.globalAlpha = 0.3 * f * v.a; ctx.fillStyle = '#FFF4E0'; path(1); ctx.fill('evenodd');
  }
}
// sim.js's slam ring (w.telegraphs, type 'ring', wind): the same quiet look; in anim, a late faint edge (it is round the body)
export function drawSoftRing(ctx, t) {
  const k = clamp(1 - t.t / t.max, 0, 1), A = TELL.soft ? 1 : sm(k01((k - 0.5) / 0.35)) * 0.7; if (A <= 0.01) return;
  ctx.save();
  soft(ctx, t.color || '#FF6B5A', k, A, !TELL.soft, () => { ctx.beginPath(); ctx.arc(t.x, t.y, Math.max(0.1, t.r * k), 0, TAU); }, () => { ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, TAU); }, false);
  ctx.restore();
}

// ---------------------------------------------------------------- the body's wind-up
// Each frame (render.js drawScene): who is winding up what, and how far along. One entry a unit:
// { k: 0..1, left: seconds to the blow, z: its zone (or null) }. Bosses keep their own designed tells.
const TELLS = new Map();
let at = -1, of = null;
export function noteTells(w) {
  if (!TELL.anim) return;
  if (w === of && w.time === at) return; of = w; at = w.time; TELLS.clear();
  const put = (u, k, left, z) => { if (!u || u.dead || u.downed || isBoss(u)) return; const o = TELLS.get(u); if (!o || left < o.left) TELLS.set(u, { k: k01(k), left, z }); };
  for (const z of w.danger) if (z.t > 0 && z.src && !z.soft && !z.done && z.age < z.max + 0.05) put(z.src, z.age / (z.max || 1), z.t, z);
  for (const u of w.units) {
    const a = u.act; if (!a || u.dead) continue;
    if (a.type === 'windup' || a.type === 'slam' || a.type === 'chargeTell') put(u, 1 - a.t / (a.max || 1), Math.max(0, a.t), null);
    else if (a.dv) { const D = a.dv, ph = D.phs && D.phs[D.i]; if (ph && ph.wind) put(u, D.pt / (ph.dur || 1), Math.max(0, ph.dur - D.pt), null); }
  }
  for (const u of w.units) if (u.aimT > 0 && u.aimMax > 0 && !u.dead) put(u, 1 - u.aimT / u.aimMax, u.aimT, null); // a hero's bow drawn back (kits.js)
}
export const tellOf = (u) => (TELL.anim ? TELLS.get(u) || null : null);

// parts.js poseFor: hold the wound-back pose until the blow lands (seconds from now), or null to play it as before.
// Only a tell begun with this very pose (the elites' cone, line and slam call setAnim with their zone).
export function holdFor(u) {
  const T = tellOf(u); if (!T || !T.z || !u.anim) return null;
  return u.anim.t < 0.08 + (T.z.max || 0) ? T.left : null;
}

// render.js unitFrame: the coil, in the sprite's own frame (forward is +y). Returns [fy, sx, sy, jx, jy] to add.
export function coil(u, w) {
  const T = tellOf(u); if (!T) return null;
  const e = sm(T.k), late = k01((T.k - 0.7) / 0.3), q = Math.floor(w.time * 34);
  const j = late * 1.6, jx = (((q * 7 + u.id * 13) % 11) / 10 - 0.5) * j, jy = (((q * 5 + u.id * 3) % 9) / 8 - 0.5) * j;
  const back = T.z || !(u.act && u.act.type === 'windup') ? 0.24 : 0.1; // (sim.js's own wind-up already leans back 0.3)
  return [-u.vr * back * e, 1 + 0.1 * e, 1 - 0.09 * e, jx, jy];
}
// render.js drawPartsUnit: the rim, a red border round a foe's figure building up through a big move's wind-up
// (round 23, lane fixes23) a small blow: a plain quick swing (no floor mark of its own, under 0.45 s), a bandit's cut, a
// hero's own swing or draw
const small = (u, T) => !T.z && !(u.act && u.act.max >= 0.45);
export function rimOf(u, w) {
  const T = tellOf(u); if (!T || T.k < 0.12 || u.team === 'hero') return null; // (a hero's own swings: the coil and the glint, no red)
  if (small(u, T)) return null; // (a plain quick blow, a bandit's 0.3 s swing: the coil and the glint only; the rim means a big move: a slam, a charge, a breath)
  const e = sm(k01((T.k - 0.12) / 0.88)), p = 0.82 + 0.18 * Math.sin(w.time * (10 + 18 * T.k));
  return { color: '#FF5A40', a: (0.25 + 0.65 * e) * p };
}

// The glint: a four-pointed star on the weapon's point (the arm part's pixel furthest from its shoulder), flaring as
// the blow comes. Drawn in the art's own frame (render.js drawPartsUnit, after the figure).
const tips = new WeakMap();
function tipOf(L) {
  let t = tips.get(L); if (t !== undefined) return t;
  t = null;
  try {
    const c = L.img, g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data, sx = L.w / c.width, sy = L.h / c.height;
    let best = -1;
    for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 160) {
      const px = L.x + x * sx, py = L.y + y * sy, q = (px - L.pivot[0]) ** 2 + (py - L.pivot[1]) ** 2; if (q > best) { best = q; t = [px, py]; }
    }
  } catch { t = null; }
  tips.set(L, t); return t;
}
const place = (L, p, x, y) => { if (!p) return [x, y]; const c = Math.cos(p.r || 0), s = Math.sin(p.r || 0), dx = (x - L.pivot[0]) * (p.sx || 1), dy = y - L.pivot[1]; return [L.pivot[0] + (p.dx || 0) + dx * c - dy * s, L.pivot[1] + (p.dy || 0) + dx * s + dy * c]; };
// (round 23, lane fixes23; the designer on small blows: "Without the glint": a small blow draws back, no glint; the glint
// is for the big moves only, in every look)
export function glint(ctx, u, w, set, pose, artK) {
  const T = tellOf(u); if (!T || T.k < 0.45 || small(u, T)) return;
  const g = sm(k01((T.k - 0.45) / 0.5));
  let pt = null;
  for (const id of ['arm-r', 'arm-l']) { // the arm that has moved furthest back is the one striking
    const L = set.layers.find((l) => l.id === id); if (!L || !pose[id]) continue;
    const tp = tipOf(L); if (!tp) continue; const p = pose[id], m = Math.abs(p.r || 0) * 30 + Math.abs(p.dy || 0);
    if (!pt || m > pt.m) pt = { m, xy: place(L, p, tp[0], tp[1]) };
  }
  const [x, y] = pt ? pt.xy : [100, 100 + 70]; // no arms (a beast): its front, where it bites
  const R = (8 + 9 * g) / artK, rot = w.time * 2.2 + u.id;
  ctx.save(); ctx.translate(x, y);
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.3);
  halo.addColorStop(0, `rgba(255,248,226,${0.75 * g})`); halo.addColorStop(1, 'rgba(255,220,170,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, R * 1.3, 0, TAU); ctx.fill();
  ctx.rotate(rot); ctx.fillStyle = `rgba(255,255,255,${0.95 * g})`; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? R * 0.16 : (i % 4 ? R * 0.6 : R); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
// a figure not drawn from parts (a code-drawn or old sprite foe): the glint at its front
export function glintFront(ctx, u, w) {
  const T = tellOf(u); if (!T || T.k < 0.45 || small(u, T)) return; // (round 23, lane fixes23: none on a small blow)
  const g = sm(k01((T.k - 0.45) / 0.5)), R = 8 + 9 * g, a = u.facing, x = u.x + Math.cos(a) * u.vr * 1.05, y = u.y + Math.sin(a) * u.vr * 1.05;
  ctx.save(); ctx.translate(x, y);
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.3);
  halo.addColorStop(0, `rgba(255,248,226,${0.75 * g})`); halo.addColorStop(1, 'rgba(255,220,170,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, R * 1.3, 0, TAU); ctx.fill();
  ctx.rotate(w.time * 2.2 + u.id); ctx.fillStyle = `rgba(255,255,255,${0.95 * g})`; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const b = i / 8 * TAU, r = i % 2 ? R * 0.16 : (i % 4 ? R * 0.6 : R); ctx.lineTo(Math.cos(b) * r, Math.sin(b) * r); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
