// Round 22 (lane calm22): a calmer fight, ?calm=1|2|3 (off by default: nothing here runs and the drawing is unchanged).
// The designer, on the see-through study: "It looks busy but the transparency doesn't fix it. Actually looks quite bad at
// low transparency." So: less clutter, not fainter clutter. Only the fading group of js/fxa.js is touched (bursts,
// particles, what a status gives off, trails, after-images); shots, slashes, rays, lightning, walls, units, danger marks and
// icons draw exactly as before. Same colours and shapes, just fewer of them, a little shorter and smaller.
// What makes this fight busy (docs/calm22.md): a burning body's burn bursting ("SCORCH") throws ~24 flame licks and a
// ring of 8 more, every ~0.75 s while it stands in fire; flame licks are 62% of all particles. Then the hit sparks, the
// flame licks on every burning body (drawn ones plus the sim's dribble), the haste after-images and the snow trails.
//   1 lighter  half the bursts' licks and sparks, a burn's lick dribble halved, licks die a little sooner
//   2 calm     a third of the licks, no dribble (the body's own flames show the burn), half the sparks and dust, shorter
//   3 quiet    a fifth of the licks, a third of the sparks and dust, short and a bit smaller; burning shows 2-3 licks;
//              a burn bursting draws no blast ring of its own (its licks, its words and the damage still show)
// Kept full at every level: deaths, danger zones striking, novas and rings (Inferno, Frost Nova), slams and quakes, a
// boss's own looks, big blasts (120 across or more), hit stars, status marks over heads.
// Nothing here touches the sim or its dice: particles are only skipped or drawn shorter, and put back as they were.
import { MARK_GATE } from './fxkit.js';

export const CALM = (() => { try { const v = +new URLSearchParams(location.search).get('calm'); return v >= 1 && v <= 3 ? Math.round(v) : 0; } catch { return 0; } })();
const LV = [null,
  //   den: keep 1 in N per kind of particle (0: none); cut: the last part of a particle's life not drawn (it fades sooner);
  //   sz: drawn size; cap: most particles drawn at once (the oldest dropped first); licks: flame licks on a burning,
  //   glinting or cursed body; pop: a small blast's (a burn bursting, a scorch's splash) [licks, life, size];
  //   fire: a fireball-sized blast's [licks, life, licks of the fireball's own burst under it]; spot: most blasts playing at one spot (a small one past it is left out); ghost: how much of an after-image trail is drawn; streaks: haste lines;
  //   flake: [keep 1 in N snowflakes, their life]
  { den: { burst: 2, drip: 2, spark: 2, dot: 1 }, cut: 0.2, sz: 1, cap: 90, licks: 0.75, pop: [0.6, 0.8, 1], fire: [0.8, 1, 0.67], spot: 2, ghost: 1, streaks: 3, flake: [2, 0.8] },
  { den: { burst: 3, drip: 0, spark: 2, dot: 2 }, cut: 0.35, sz: 0.9, cap: 45, licks: 0.5, pop: [0.4, 0.7, 0.85], fire: [0.6, 0.9, 0.45], spot: 1, ghost: 0.6, streaks: 1, flake: [3, 0.65] },
  { den: { burst: 5, drip: 0, spark: 3, dot: 3 }, cut: 0.5, sz: 0.85, cap: 25, licks: 0.25, pop: [0.3, 0.6, 0.75], fire: [0.5, 0.85, 0.34], spot: 0, ghost: 0.45, streaks: 1, flake: [5, 0.5] },
];
export const CL = LV[CALM];
// a burning / glinting / cursed body's licks: n * CB (1 when off, so the count is exactly as before)
export const CB = CL ? CL.licks : 1;
// how much of an after-image trail is drawn (age 0..1; 1 when off: every copy)
export const GHOST_AGE = CL ? CL.ghost : 1;
// haste's speed lines: the side ones left out
export const hasteLine = (i) => !CL || CL.streaks >= 3 || i === 0;

// ---------------------------------------------------------------- particles
const cnt = { burst: 0, drip: 0, spark: 0, dot: 0 };
let gated = false;
const vis = [];
export const calmStat = { n: 0, area: 0 }; // what was drawn last frame (tools/calm22/count.mjs)
// which kind a particle is, decided once, the first time it is drawn: a flame lick born alone or in twos and threes is a
// burning body's dribble; in a bigger batch, a burst's; sparks; the rest (dust, puffs, motes) are dots
function kindOf(p, flamesNew) {
  if (p.shape === 'flame') return flamesNew <= 3 ? 'drip' : 'burst';
  if (p.shape === 'spark') return 'spark';
  if (p.shape === 'plus' || p.shape === 'heart' || p.shape === 'drip') return null; // a heal's cross, a charm's heart, a drop of blood: marks of what is happening, kept
  return 'dot';
}
// draw the particles (render.js), fewer, shorter and smaller; ok(p): not skipped for another reason; draw(ctx, p)
export function calmParticles(ctx, list, ok, draw) {
  if (!gated) { gated = true; const prev = MARK_GATE.keep; MARK_GATE.keep = (m, marks) => calmMark(m, marks) && (prev ? prev(m, marks) : true); }
  let fresh = 0; for (const p of list) if (p._cz == null && p.shape === 'flame') fresh++;
  vis.length = 0;
  for (const p of list) {
    if (p._cz == null) { const k = kindOf(p, fresh); if (!k) p._cz = 1; else { const d = CL.den[k]; p._cz = d && cnt[k]++ % d === 0 ? 1 : 0; } }
    if (!p._cz || !ok(p) || p.life <= p.max * CL.cut) continue;
    vis.push(p);
  }
  const from = Math.max(0, vis.length - CL.cap); // too many: the oldest go
  calmStat.n = vis.length - from; calmStat.area = 0;
  for (let i = from; i < vis.length; i++) {
    const p = vis[i], life = p.life, size = p.size;
    p.life = (life - p.max * CL.cut) / (1 - CL.cut); p.size = size * CL.sz; // its look runs out by the cut, then put back
    calmStat.area += Math.PI * p.size * p.size;
    try { draw(ctx, p); } finally { p.life = life; p.size = size; }
  }
  vis.length = 0;
}

// ---------------------------------------------------------------- the renderer's blasts (fxkit.js marks)
// a small blast (a burn bursting, its splash: under 120 across) is cut down hard; a fireball-sized one a little; a big
// one (an Inferno, a boss's) is left as it is. m.cn: how many of its licks are drawn (fxkit.js blast).
function calmMark(m, marks) {
  if (m.type === 'impact' && (m.kind === 'fireball' || m.kind === 'fireArrow')) { m.cn = CL.fire[2]; return true; } // a fireball's own burst of licks, under its blast
  if (m.type !== 'blast') return true;
  if (m.r < 62) { // stacking: a small blast where blasts are already playing (a fireball setting off three burns) is left out
    let n = 0; for (const o of marks) if (o.type === 'blast' && Math.abs(o.x - m.x) < 60 && Math.abs(o.y - m.y) < 60) n++;
    if (n >= CL.spot) return false;
    m.cn = CL.pop[0]; m.max *= CL.pop[1]; m.r *= CL.pop[2];
  } else if (m.r < 120) { m.cn = CL.fire[0]; m.max *= CL.fire[1]; }
  return true;
}

// ---------------------------------------------------------------- snowflakes (fx.js flake): false = not made
let fl = 0;
export const calmFlake = () => !CL || fl++ % CL.flake[0] === 0;
export const FLAKE_LIFE = CL ? CL.flake[1] : 1;
