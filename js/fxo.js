// Round 23 (lane calm23): effects drawn quieter, two switches, off by default (nothing here runs, the drawing is unchanged).
// The designer, on the calmer-effects films: "Could also be because a lot of things render over the entities. When an
// entity has an effect it's particles can render over them, but i don't think explosions should" and "It might be how the
// effects are drawn. Having an outline usually signifies a lot of importance. That might be it, along with layering."
//
// ?fxo=none|soft  an effect's outline. Effects are the fading group of js/fxa.js (bursts and blasts, flame licks, novas
//                 and rings, sparks, dust, puffs, what a status gives off, a shot's trail, a spell's patch and its puddle's
//                 edge, cast flashes). none: no outline; soft: a thinner outline (half) in a darker shade of the effect's
//                 own colour (util.js setFxInk). Units, shots, slashes, rays, lightning, walls, danger marks, status marks
//                 and icons keep the ink outline. How: fxa.js fxDraw(fade) is already asked once per piece of drawing,
//                 with "is this an effect"; with ?fxo it also sets that piece's outline (fxInk below) before it draws.
// ?fxlayer=under  explosions and bursts draw UNDER the fighters: after the floor, its patches, the shadows and side rings,
//                 before the units (render.js). A blast, a shot's burst, a danger zone's strike, a nova's ring, a hit
//                 star, a death burst and the particles a burst throws (sparks, a burst's flame licks, its dust). What a
//                 status gives off on a body (its flames, crackle, frost, glints, the few licks rising off a burning body)
//                 stays over that body, and so do shots, trails, slashes, rays, lightning, cast flashes, status bursts.
// Neither touches the sim: only the order and the outline of what is drawn.
import { setFxInk } from './util.js';

const q = (() => { try { return new URLSearchParams(location.search); } catch { return null; } })();
// (round 23 follow-up, 0.66.0) on by default: effects drawn under the fighters. (0.67.0) The designer: "Soft outline on
// all other things like particle effects. Not no outline": effects take the soft outline by default, except the things on
// the floor (staticInk, full outline) and noInk's pieces (none). ?fxo=none, ?fxo=old and ?fxlayer=over to compare.
export const FXO = (() => { const v = q && q.get('fxo'); return v === 'old' ? '' : v === 'none' ? 'none' : 'soft'; })();
export const FXUNDER = !(q && q.get('fxlayer') === 'over');

// an effect's outline while it draws (fade: it is an effect); cheap: two assignments
let inkNow = false;
export function fxInk(fade) {
  const e = !!fade; if (e === inkNow) return; inkNow = e;
  setFxInk(e ? FXO : null);
}
// back to the outline as set (after each group of drawing, render.js)
export function fxInkReset() { if (inkNow) { inkNow = false; setFxInk(null); } }
export const fxInkNow = () => inkNow;

// (round 23 follow-up) The designer, on the outline films: "Ok the burning on the ground can have outline. Stuff that is
// "static". Are an actual "thing"" / "The shock effect shouldn't have an outline like the rest of the effects." / "The
// sprint lines should not have outline, or hit effects (deflect)".
// A spell's patch on the floor (burning ground, poison, frost, holy ground...) is a thing: it keeps the full outline, and so
// does its puddle's edge (puddles.js takes the outline that is set when a patch is queued). The Pyromancer's fire wall is a
// wall: full outline too (it was counted as flames before).
export function staticInk(f) { if (FXO && f.type === 'zone') fxInk(false); }
// Pieces that never take an outline while ?fxo is on, whatever the rest of the effects do: the crackle round a shocked body,
// haste's speed lines, the hit star and the clang on a shield. fn draws with no outline, then the outline goes back.
export function noInk(fn) {
  if (!FXO) return fn();
  const was = inkNow; setFxInk('none');
  try { return fn(); } finally { setFxInk(null); if (was) setFxInk(FXO); }
}

// ---------------------------------------------------------------- what counts as an explosion or a burst (?fxlayer=under)
// The sim's effects (w.fx) in the air layer (fx.js drawAirFx). A spinning cut and the ring of lightning are attacks,
// not bursts: they stay over. A cast flash (sig), a status bursting on a body (statusBurst), a hex's mark, the zones
// that float (snow, storm cloud, Rejuvenate's leaves) stay over.
const RING_OVER = new Set(['cleave', 'reap', 'harvest', 'thunderclap']);
// the abilities' own looks (fx2.js and the rest, by draw name) that are a burst, a blast, a puff or a splash where
// something lands or goes off (a subset of fxa.js K2_FADE; the rest of it is trails, patches and what a body gives off)
const K2_BURST = new Set(('coinPop markBurst spray splash crumbs flare whirlBurst clodBurst spadeThud headbutt hayPuff erupt ' +
  'elixirSplash poof potSlam hexPop eyeBurst forcePuff smokeBlast groundBlast anchorCrash muzzle stoneCrack confetti ' +
  'radiantBurst snowBurst buildSparks dashPop dashLand wingBlast clap hayBurst banditPunch monkPow bloodBurst scatterBurst ' +
  'clockFlash slamPuff windClap nullWave shackleSnap rockBurst forceBurst quake aftCrack rubble bubblePop splashUp').split(' '));
export function burstFx(f) {
  switch (f.type) {
    case 'pop': case 'wave': return true; // a shot's burst; a nova or shock rolling out
    case 'ring': return !RING_OVER.has(f.ab); // Inferno, Frost Nova and its spikes, Ground Pound's dust
    case 'cure': return f.t > f.max * 0.3; // the flask's splash (the flask flies over)
    case 'k2': return K2_BURST.has(f.draw);
    default: return false;
  }
}
// The renderer's own marks (fxkit.js drawMarks, the air layer): a blast, a shot's burst (impact), a danger zone's strike,
// Old Bones' burst go under; a slash and a slam's swing stay over.
export function burstMark(m) { return m.type === 'blast' || m.type === 'impact' || m.type === 'strike' || m.type === 'oldBones'; }
// The sim's particles: thrown out in a batch (more than 3 of a kind born at once: a burst's licks, hit sparks, a blast's
// dust) go under; one to three at a time (the licks rising off a burning body, a mote off a frozen one) and the marks a
// status leaves (a heal's cross, a charm's heart, a drop of blood) stay over. Decided once, the first frame it is drawn.
const KEEP_OVER = new Set(['plus', 'heart', 'drip']);
const fresh = new Map();
export function sortParticles(list) {
  fresh.clear();
  for (const p of list) if (p._fu == null) { const s = p.shape || 'dot'; fresh.set(s, (fresh.get(s) || 0) + 1); }
  for (const p of list) if (p._fu == null) p._fu = !KEEP_OVER.has(p.shape) && fresh.get(p.shape || 'dot') > 3 ? 1 : 0;
}
