// Round 21 (lane clarity21; the designer: "The rat vs the paladin was too busy. Maybe have hp show by making hurt
// entities turn darker up to 60-70% at 0 hp."). Health shown on the body, and a crowded fight drawn with less clutter.
//
// One switch for all of it: ?hpdark=0 (or localStorage delve.hpdark = '0') puts everything back as it was. With it on,
// each part has its own switch too (?clr_<name>=0 turns that one part off), defaults below:
//   dark    a hurt unit is drawn darker: 0% at full health, DARK_MAX (33%; round 23, it was 65%) at none, on a curve (darkOf). Hue kept (it is mixed towards black,
//           never greyed). Cached: DARK_STEPS steps per sprite or per art part, so a frame draws one picture per unit
//           as before (no filter, no extra pass). ?hpdarkmax=20..95 for testing how dark.
//   bars    with dark on, no health bar over ordinary units. Heroes keep a slim bar where they had one (a battle or a
//           staged fight: a hero's exact health is who is about to fall). ?herobar=0: none on heroes. (round 22, lane
//           fixes22: no bar over a boss either, it darkens like the rest; ?bossbar=1 puts its bar back)
//   rings   in a crowd, the side's ring under each unit of a big side (a swarm) is faint and thin; a small side's ring
//           (a lone hero, a party) stays as it was
//   dust    in a crowd, a swarm's dash dust (the kick, the landing ring, the puffs) is drawn for one dash in three
//   bites   in a crowd, at most two bites or claw rakes at a time on any one unit, each cut short; the rest are not drawn
//   warn    in a crowd, no "!" over a swarm unit winding up, and no danger circle on the floor for a swarm unit's pounce
//   front   in a crowd, a small side (a lone hero, three or fewer) is drawn over the swarm round it, not buried under it
// "A crowd": 16 or more fighters standing. "A swarm": a side with 10 or more standing (never a boss or a hero).
// Nothing here touches the sim or its dice: every cut is in the drawing, so a seed replays the same fight.
import { readFlag, clamp } from './util.js';
import { HEROES } from './heroes.js';
import { DRAW2 } from './fx2.js';
import { MARK_GATE } from './fxkit.js';
import { CLR } from './video-clear.js';

export const CLARITY = readFlag('hpdark', 'delve.hpdark');
const part = (k) => CLARITY && readFlag('clr_' + k, 'delve.clr_' + k);
export const CL = { dark: part('dark'), bars: part('bars'), rings: part('rings'), dust: part('dust'), bites: part('bites'), warn: part('warn'), front: part('front'), herobar: readFlag('herobar', 'delve.herobar'), bossbar: (() => { try { return new URLSearchParams(location.search).get('bossbar') === '1' || localStorage.getItem('delve.bossbar') === '1'; } catch { return false; } })() }; // (round 22, lane fixes22: bossbar)
// (round 23, lane fixes23; the designer: "Reduce low hp darkness by like half for everyone": 0.65 to 0.33)
let max = 0.33; try { const v = +new URLSearchParams(location.search).get('hpdarkmax'); if (v >= 20 && v <= 95) max = v / 100; } catch {}
export const DARK_MAX = max, DARK_STEPS = 10;
const CROWD = 16, SWARM = 10;

// ---------------------------------------------------------------- health as darkness
// How dark a unit is drawn: 0 at full health, DARK_MAX at none, in DARK_STEPS steps (so the darkened pictures cache).
// Not the downed (they lie grey), the dead, a ghost not yet in the room, or a body part with no health of its own.
// (round 23, lane fixes23; the designer: "I want the darkness to follow a gradual decay curve. Barely dims from 100-25% go
// then rapidly dims from 25-0% but as a function.") One smooth curve of health h (0..1), an exponential decay:
//   dark(h) = DARK_MAX * (e^(-h/TAU_H) - e^(-1/TAU_H)) / (1 - e^(-1/TAU_H)),  TAU_H = 0.1
// 0 at full health, 8% of the most at a quarter, 37% at a tenth, the most at none. The steps are steps of darkness (not
// of health), so the steep end gets all of them: the first shows at about 30% health. (It was a straight line, a step
// per 10% lost, to 0.65.) tools/fixes23/curve.mjs plots it.
const TAU_H = 0.1, EDGE = Math.exp(-1 / TAU_H);
export const darkAt = (h) => DARK_MAX * clamp((Math.exp(-clamp(h, 0, 1) / TAU_H) - EDGE) / (1 - EDGE), 0, 1);
// (round 23, lane fixes23; the designer: "Any tint from effects should override damage tint completely.") Not darkened at
// all while a status or a buff tints the body (render.js registers the test: its own washes, fx only).
let fxTinted = null; export const setFxTinted = (f) => { fxTinted = f; };
// (round 23, lane fixes23; the designer: "They should be dark and faded out.") The dead: this dark, and see-through
// (render.js drawCorpse, boss-draw.js deadWash).
export const DEAD_DARK = 0.5, DEAD_ALPHA = 0.42; // (DEAD_ALPHA: render.js DEAD_A, the round 7 faintness of the dead)
export function darkOf(u) {
  if (CLR.L.wash) return 0; // (round 27, lane formula27: the title bar shows health in the videos)
  if (!CL.dark || !u || u.downed || u.dead || !(u.maxHp > 0) || u.def.noBar || (u.linkTo && u.def.segment) || u.exiting) return 0;
  if (fxTinted && curW && fxTinted(u, curW)) return 0; // (round 23, lane fixes23)
  const s = Math.round(darkAt(u.hp / u.maxHp) / DARK_MAX * DARK_STEPS);
  return s <= 0 ? 0 : +(s / DARK_STEPS * DARK_MAX).toFixed(3);
}
export const darkCol = (a) => `rgba(0,0,0,${a})`;
// a colour drawn in code (a rat's tail) taken as dark as its body: '#rrggbb' mixed towards black by a
export function darkHex(hex, a) { if (!a) return hex; const n = parseInt(hex.slice(1), 16), k = 1 - a; return `rgb(${Math.round((n >> 16 & 255) * k)},${Math.round((n >> 8 & 255) * k)},${Math.round((n & 255) * k)})`; }

// ---------------------------------------------------------------- the crowd
let cw = null, ct = -1, crowd = false; const sideN = new Map();
function look(w) {
  if (w === cw && w.time === ct) return;
  cw = w; ct = w.time; sideN.clear(); let n = 0;
  for (const u of w.units) { if (u.dead || u.downed || u.ethereal || u.team === 'neutral' || (u.linkTo && u.def.segment)) continue; n++; sideN.set(u.team, (sideN.get(u.team) || 0) + 1); }
  crowd = n >= CROWD;
}
export function isCrowd(w) { if (!w) return false; look(w); return crowd; }
const isHero = (u) => !!HEROES[u.kind] && !u.summon;
export function isSwarm(u, w) { if (!u || !w || u.def.boss || u.boss || isHero(u)) return false; look(w); return crowd && (sideN.get(u.team) || 0) >= SWARM; }
// a unit of a small side (a lone hero, a party of three or fewer) in a crowd: drawn over the swarm (render.js's order)
export function lifted(u, w) { if (!CL.front || !w) return 0; look(w); return crowd && !u.downed && (sideN.get(u.team) || 0) <= 3 ? 1 : 0; }

// ---------------------------------------------------------------- bars, rings, marks
// false: draw no health bar over this unit (hpstyle.js). Heroes keep a slim one, bosses their own.
export function barShown(u) { if (!CL.bars || !CL.dark) return 'full'; if (u.def.boss || u.boss) return CL.bossbar ? 'full' : false; // (round 22, lane fixes22; the designer: "No health bars on bosses.": a boss darkens like everyone else, no bar over it; ?bossbar=1 puts it back. The dungeon's top bar, its name and health, stays: main.js)
  if (isHero(u) && CL.herobar) return 'slim'; return false; }
// the side ring's [alpha, width] under this unit in a battle (render.js), or null to draw it as ever
export function ringOf(u, w) { return CL.rings && isSwarm(u, w) ? [0.3, 1.6] : null; }
export const hideWarn = (u, w) => CL.warn && isSwarm(u, w);
export const hideZone = (z, w) => CL.warn && z && z.src && z.quiet && isSwarm(z.src, w);
// one dash in three of a swarm's leaves its dust (by where it was, not the sim's dice)
const third = (x, y) => (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 0) % 3 === 0;
export function skipParticle(p, w) {
  if (!CL.dust || !isCrowd(w)) return false;
  if (p._clr == null) p._clr = /^(rgba\(214,204,184|#CDBFA6)/.test(String(p.color)) ? (third(p.x0 ?? p.x, p.y0 ?? p.y) ? 0 : 1) : 0;
  if (p._clr && p.x0 == null) { p.x0 = p.x; p.y0 = p.y; }
  return p._clr === 1;
}
let curW = null, wrapped = false; export function noteWorldForClarity(w) { curW = w; if (!wrapped) { wrapped = true; wrapDash(); if (CLARITY) MARK_GATE.keep = keepMark; } }
// whose dash a look is: its own unit, or the one standing nearest where it was left (decided once, the first time drawn)
function nearest(w, x, y) { let b = null, d = 40; for (const u of w.units) { if (u.dead) continue; const q = Math.hypot(u.x - x, u.y - y); if (q < d) { d = q; b = u; } } return b; }
// a dash look of a swarm in a crowd: drawn for one dash in three (the claws on the one it lands on always)
// (wrapped on the first frame drawn: fx-dash.js fills the table after this file loads, and fxkit.js is mid-load then)
function wrapDash() { if (!CLARITY) return; for (const id of ['dashKick', 'dashLand', 'dashSettle']) {
  const f = DRAW2[id]; if (!f) continue;
  DRAW2[id] = (ctx, fx, w, layer) => {
    if (CL.dust && isCrowd(w)) { if (fx._clr == null) fx._clr = isSwarm(fx.unit || nearest(w, fx.x, fx.y), w) && !third(fx.x, fx.y) ? 1 : 0; if (fx._clr) return; }
    return f(ctx, fx, w, layer);
  };
} }
// at most two bites or rakes alive round any one spot, each cut short (fxkit.js's marks; they are the renderer's own)
const bitAt = (m) => { const R = (m.R || 30) * 0.85; return [m.x + Math.cos(m.a || 0) * R, m.y + Math.sin(m.a || 0) * R]; };
const keepMark = (m, marks) => {
  if (!CL.bites || m.type !== 'slash' || !(m.shape === 'bite' || m.shape === 'claw') || !m.u || !curW || !isSwarm(m.u, curW)) return true;
  const [x, y] = bitAt(m); let n = 0;
  for (const o of marks) if (o.type === 'slash' && (o.shape === 'bite' || o.shape === 'claw') && o.t < o.max) { const [ox, oy] = bitAt(o); if (Math.hypot(ox - x, oy - y) < 45) n++; }
  if (n >= 2) return false;
  m.max *= 0.75; return true;
};
