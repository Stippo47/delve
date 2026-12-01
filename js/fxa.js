// Round 22 (lane fxa22): the see-through effects study, ?fxa=0.5 (any 0 to 1; off = 1 = nothing changes).
// The designer, on the first study (everything faded): "Effects as in explosions, particle effects from statuses, snow
// trails from the ice spike etc. not everything. Projectiles and slashes should probably stay visible as well as rays and
// lightning. That orange thing was a a fire puddle from fire mage..."
// So only these fade: explosions and bursts, particles (sparks, dust, smoke, what a status gives off), trails, and the
// patches a spell leaves on the floor. The thing itself stays solid: a shot (its trail fades), a slash or swing, a ray, a
// bolt of lightning, units, danger marks, the room's traps, status marks, shields.
//
// How: each group of drawing (the ground effects, the effects in the air, the renderer's own bursts, a unit's status
// looks) runs twice: a first pass draws only the pieces that fade, onto a layer of its own that is then laid down at FXA;
// a second pass draws only the solid pieces, straight on the canvas, over it. The draw code asks fxDraw(fade) per piece.
// With no ?fxa there is one pass (FXP 0), fxDraw is always true, and everything draws exactly as before.
import { FXO, FXUNDER, fxInk, fxInkNow } from './fxo.js'; // (round 23, lane calm23: ?fxo= an effect's outline, ?fxlayer=under)
export const FXA = (() => { try { const v = parseFloat(new URLSearchParams(location.search).get('fxa')); return v >= 0 && v < 1 ? v : 1; } catch { return 1; } })();
export let FXP = 0; // 0: one pass, everything; 1: the fading pieces (onto the layer); 2: the solid pieces
// (round 23, lane calm23: ?fxo= / ?fxlayer=, fxo.js): FXG: the draw code asks per piece (it did only while FXP was set);
// FXU: 0, or the explosions-under-the-fighters passes, 1: only the bursts (before the units), 2: all but the bursts
export const FXG = FXA < 1 || !!FXO || FXUNDER;
export let FXU = 0;
export function setFxU(v) { FXU = v; }
// should a piece draw in this pass? (fade: it is one of the fading kinds; burst: an explosion or burst, for ?fxlayer=under)
export const fxDraw = !FXO && !FXUNDER ? (fade) => FXP === 0 || (FXP === 1) === !!fade
  : (fade, burst) => { if (FXO) fxInk(fade); if (FXU && (FXU === 1) !== !!burst) return false; return FXP === 0 || (FXP === 1) === !!fade; }; // (round 23, lane calm23)
// things that move a mark on (time) happen in the first pass; dropping a finished mark in the last
export const fxFirst = () => FXP !== 2 && FXU !== 2; // (round 23, lane calm23: FXU)
export const fxLast = () => FXP !== 1 && FXU !== 1;

const L = { c: null, g: null };
function layerFor(cv) {
  if (!L.c) L.c = document.createElement('canvas');
  if (L.c.width !== cv.width || L.c.height !== cv.height || !L.g) { L.c.width = cv.width; L.c.height = cv.height; L.g = L.c.getContext('2d'); }
  return L.g;
}
// run fn(ctx) as a fading pass on the layer, laid down at FXA, then as a solid pass on ctx. box (optional): [x, y, r] in
// the world, the only part of the screen the fading pieces can be in (a unit's status looks): the layer is cleared,
// clipped and laid down there only, so a unit costs a small square, not the whole screen.
export function fxSplit(ctx, fn, box) {
  if (FXA === 1) { fn(ctx); return; }
  const cv = ctx.canvas, g = layerFor(cv), m = ctx.getTransform();
  let sx = 0, sy = 0, sw = cv.width, sh = cv.height;
  if (box) { // the box's corners on the screen
    const [x, y, r] = box; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [px, py] of [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]]) { const X = m.a * px + m.c * py + m.e, Y = m.b * px + m.d * py + m.f; x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y); }
    sx = Math.max(0, Math.floor(x0)); sy = Math.max(0, Math.floor(y0)); sw = Math.min(cv.width, Math.ceil(x1)) - sx; sh = Math.min(cv.height, Math.ceil(y1)) - sy;
  }
  FXP = 1;
  if (sw > 0 && sh > 0) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(sx, sy, sw, sh);
    g.save(); if (box) { g.beginPath(); g.rect(sx, sy, sw, sh); g.clip(); }
    g.setTransform(m); g.imageSmoothingEnabled = ctx.imageSmoothingEnabled;
    try { fn(g); } finally { g.restore(); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = FXA; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    ctx.drawImage(L.c, sx, sy, sw, sh, sx, sy, sw, sh); ctx.restore();
  }
  FXP = 2;
  try { fn(ctx); } finally { FXP = 0; }
}

// A shot: its body is solid, its trail fades. In the fading pass the whole shot is drawn through a stand-in whose
// fills and strokes do nothing, except while a trail is being drawn (fxTrail); in the solid pass the trails are skipped.
let trailOn = false;
const MUTE = new Set(['fill', 'stroke', 'fillRect', 'strokeRect', 'drawImage', 'fillText', 'strokeText', 'putImageData']);
const noop = () => {};
let muted = null, mutedOf = null;
export function fxMuted(g) {
  if (mutedOf === g) return muted;
  const bound = new Map();
  mutedOf = g;
  muted = new Proxy(g, {
    get(t, k) { const v = t[k]; if (typeof v !== 'function') return v; if (MUTE.has(k) && !trailOn) return noop; let b = bound.get(k); if (!b) bound.set(k, (b = v.bind(t))); return b; },
    set(t, k, v) { t[k] = v; return true; },
  });
  return muted;
}
// draw a trail (or any fading part of a shot); false in the solid pass, where it is left out
export function fxTrail(fn) {
  if (FXP === 2) return false;
  if (FXO) { const was = fxInkNow(); fxInk(true); try { if (FXP === 0) { fn(); return true; } trailOn = true; try { fn(); } finally { trailOn = false; } return true; } finally { fxInk(was); } } // (round 23, lane calm23: a trail is an effect: its outline)
  if (FXP === 0) { fn(); return true; }
  trailOn = true; try { fn(); } finally { trailOn = false; }
  return true;
}

// ---------------------------------------------------------------- which effects fade (true) and which stay solid
// The sim's effects (w.fx), by type. Anything not named here stays solid.
const SIG_SOLID = new Set(['shieldBash', 'guard', 'barrage', 'warSong']); // the shield rammed, the shield held over a friend, arrows nocked, notes flown to each friend
const STATUS_SOLID = new Set(['heartstring', 'kissBack', 'kissTo']); // a thread, a kiss flying (a shot)
const RING_SOLID = new Set(['cleave', 'reap', 'harvest', 'thunderclap']); // a spinning cut; a ring of lightning
// the abilities' own looks ('k2', by draw name): these fade: bursts, puffs, dust, smoke, sparks, splashes, trails,
// what a status gives off, patches on the floor. The rest (weapons, cuts, rays, marks over heads, shields, objects,
// creatures, traps, aim lines and danger rings) stay solid.
export const K2_FADE = new Set(('horn streak coinPop shadowTrail dark markBurst spray splash crumbs bubble acid rain bargain circle peace ' +
  'greaseFlames honey oilGlow flare lastStand shoveAway whirlBurst dirtOff clodBurst spadeThud spunGo weakOn gust headbutt hayPuff ' +
  'clods burrowTrail erupt tubeSip brewPool elixirSplash monster totemReach totemLand linkBind spiritRise poof potSlam fumes hexPop ' +
  'eyeBurst demonForm demonBlink forcePuff palmPrint flash pollen smoker honeyOn twang crank keenHand smokeBlast groundBlast anchorCrash ' +
  'muzzle smokeDash tipsy stoneCrack wool confetti radiantBurst valhalla overclock snowBurst buildSparks ' +
  'dashRibbon dashSettle dashKick dashPop dashArc dashFurrow dashLand ' + // fx-dash.js: the dashes' ribbon, dust and scuffs (the cuts stay)
  'warCry haste downdraft windSwirl wingBlast clap whirled bearWake hayTrail hayBurst ' + // fx-melee.js
  'antihealOn banditPunch shadowBlink incorpOn passThrough monkPow bloodBurst riteDash ' + // fx-rogue19.js
  'soloShaft soloGlow ' + // fx-solo.js
  'scuffle torchFire scatterBurst rewind clockFlash gale slamPuff updraft windClap nullWave fizzle shackleSnap rockBurst forceBurst tkGlow quake aftCrack rubble ' + // fx3.js
  'bubbleBlow bubblePop domeFall splashUp').split(' ')); // fx-water.js
export function fadeFx(f, layer) {
  switch (f.type) {
    case 'zone': return f.ab !== 'roll'; // a spell's patch on the floor (fire, poison, smoke, frost, holy ground, sanctuary, storm, vines...); not the caltrops
    case 'sig': return !SIG_SOLID.has(f.ab); // the cast's flash, charge-up motes, dust kicked up, the roar's burst
    case 'wave': return true; // a nova or shock rolling out along the floor
    case 'ring': return !RING_SOLID.has(f.ab); // a nova's ring (Inferno, Frost Nova's spikes, Ground Pound's dust)
    case 'pop': case 'aura': case 'hex': return true; // a shot's burst, Radiance's burst, a hex landing
    case 'statusBurst': return !STATUS_SOLID.has(f.kind); // a status's burst (bleed, charm, fear, sleep...)
    case 'cure': return f.t > f.max * 0.3; // the flask flies solid, its splash fades
    case 'k2': return K2_FADE.has(f.draw);
    default: return false; // rift (where a wave comes up), beam (rays, chains, lightning), wall, pillar (a strike of light or lightning), soulOrb, spike
  }
}
// The renderer's own marks (fxkit.js drawMarks): a slash (and a slam's swing) and spikes standing out of the floor stay;
// a shot's burst, a blast, a danger zone's strike, a slam's crater and dust, a quake, Old Bones' burst fade.
export function fadeMark(m, layer) {
  if (m.type === 'slash') return false;
  if (m.type === 'slam') return layer === 'ground';
  if (m.type === 'strike' && m.z && ((m.kind === 'bone' && m.z.shape !== 'cone') || m.kind === 'ice' || (m.kind === 'blade' && m.z.shape === 'ring'))) return false; // spikes (fxkit.js spiky)
  return true;
}
