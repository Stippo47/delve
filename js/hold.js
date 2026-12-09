// Round 26, lane hold26: other ways to hold a weapon and to strike with it, all behind switches; the game is unchanged
// unless one is set. The designer, after trying the Dresser: "Oh I don't like how the weapons animate when they attack
// or if I like where the hands are held, play around with that. Aswell as alternative draw rules like hands and weapon
// above body always and with its own outline separately, but maybe held further from body".
//
//   ?hold=a|b|c|d|e   where the hands are and how they are drawn (a: today)
//   ?atk=a|b|c        how a blow moves (a: today)
//   ?out=N            (with hold b..e) how far out the hands are held, SVG units, instead of the style's own
// Read by the game (js/parts.js poseFor and paintRig call in here, and only change anything when a switch is set) and
// by the Dresser (its Hold and Attack pickers call setHold / setAtk).
//
// Coordinates as js/parts.js: SVG units in the sprite's own 220 box, centre 100,100, front = +y. Poses are given in
// arm-r terms (the right hand, its shoulder at about x 154): +dx is out to that side, +dy forward, +r turns a forward
// weapon in across the body. parts.js mirrors them onto the left hand.

const Q = (typeof location !== 'undefined' && location.search) || '';
const arg = (k) => { const m = Q.match(new RegExp('[?&]' + k + '=([a-z0-9.]+)', 'i')); return m ? m[1].toLowerCase() : null; };

// ---------------------------------------------------------------- the styles
// over: the hands (and what they hold) are drawn over the body, each hand part with its own outline (like the round 25
// nocked arrow, data-ink="own"); 'hands': only the hands go over, the weapon is drawn where it is today.
// out: held that far from the body (SVG units; a hero's body is about 50 across the shoulders).
export const HOLDS = {
  a: { name: 'Today', note: 'as the game draws it now' },
  b: { name: 'On top', note: 'hands and weapon over the body, their own outline', over: 'all', out: 0 },
  c: { name: 'On top, out', note: 'on top, held a little out from the body', over: 'all', out: 7 },
  d: { name: 'On top, far', note: 'on top, held well out from the body', over: 'all', out: 14 },
  e: { name: 'Hands on top', note: 'the hands over the body with their own outline, the weapon where it is today', over: 'hands', out: 0 },
};
export const ATKS = {
  a: { name: 'Today', note: 'as the game plays it now' },
  b: { name: 'Weighty', note: 'a slow wind-up held a moment, a fast blow that carries through, then it settles' },
  c: { name: 'Arc', note: 'the weighty timing, and the hand itself travels round the body in an arc' },
};
export const HOLD = { key: 'a' }, ATK = { key: 'a' };
export function setHold(k) { k = HOLDS[k] ? k : 'a'; for (const x of Object.keys(HOLD)) delete HOLD[x]; Object.assign(HOLD, HOLDS[k], { key: k, on: k !== 'a' }); const o = +arg('out'); if (HOLD.on && Number.isFinite(o) && arg('out') != null) HOLD.out = o; }
export function setAtk(k) { k = ATKS[k] ? k : 'a'; for (const x of Object.keys(ATK)) delete ATK[x]; Object.assign(ATK, ATKS[k], { key: k, on: k !== 'a' }); }
setHold(arg('hold') || 'a'); setAtk(arg('atk') || 'a');

// ---------------------------------------------------------------- holding: where the hands are
// Called by poseFor once the arms are posed (before the parts that ride a hand copy its pose). Each armed hand is held
// further out: a one-hander and its shield out to their own sides (and a little forward), a weapon held in both hands
// (a bow and its arrow, a spear, a staff in two fists) straight forward, so the two hands stay on it.
export function holdPose(pose, u, sty, two, hand) {
  if (HOLD.on && u.anim) pose.lead = hand; // (the striking hand is drawn over the other one: holdOrder)
  if (!HOLD.on || !HOLD.out || u.downed) return;
  const o = HOLD.out, side = two || sty.bow ? 0 : 0.75, fwd = two || sty.bow ? 0.9 : 0.6;
  for (const k of ['arm-r', 'arm-l']) {
    const p = pose[k]; if (!p || pose.under === k) continue; // (a free hand stays at the body's side, behind it)
    const dx = (k === 'arm-r' ? 1 : -1) * o * side;
    pose[k] = { ...p, dx: (p.dx || 0) + dx, dy: (p.dy || 0) + o * fwd };
  }
}

// ---------------------------------------------------------------- drawing order: hands over the body
// paintRig's list of parts, reordered: every hand part (arm-r, arm-l and the parts that ride them: arm-r-weapon, a
// nocked arrow, the Falconer's bird...) after the body, each with its own outline. 'hands': the hand alone goes over
// (the arm's ~bare copy, which parts.js already makes for Disarmed) and the weapon (its ~gear copy) stays in the arm's
// old place in the shared outline. Wrappers are made once per part and kept.
const wrapped = new WeakMap();
function wrap(L, key, make) { let m = wrapped.get(L); if (!m) wrapped.set(L, (m = {})); return m[key] || (m[key] = make()); }
const handPart = (L) => /^arm-[lr]/.test(L.id) || (L.follow && /^arm-[lr]/.test(L.follow));
const armOf = (L) => (L.follow && /^arm-[lr]/.test(L.follow) ? L.follow : L.bareOf || L.gearOf || L.id.match(/^arm-[lr]/)[0]);
export function holdOrder(Ls, pose, set) {
  if (!HOLD.on || !HOLD.over) return Ls;
  const b = Ls.findIndex((l) => l.id === 'body'); if (b < 0) return Ls;
  const under = pose && pose.under, before = [], over = [], after = [];
  const str = set && set.string && set.string.layer; // (the bow: its string is drawn just before it, so it keeps the shared outline and is not split)
  Ls.forEach((L, i) => {
    if (L.gearOf && !(HOLD.over === 'hands')) return; // (drawn only while flying: parts.js hides it)
    const arm = handPart(L) || L.gearOf ? armOf(L) : null;
    if (!arm || arm === under) { (i <= b ? before : after).push(L); return; } // (the free hand stays behind the body)
    const disarmed = !!(pose && pose[arm] && pose[arm].bare);
    // ('hands': a weapon in a part of its own that rides the hand, a casting item's arm-r-weapon, Warhelm's hammer, a nocked
    // arrow, stays where it is today, like the weapon in the arm)
    if (HOLD.over === 'hands' && L.id !== arm && !L.bareOf && !L.gearOf) { (i <= b ? before : after).push(L); return; }
    const strung = str && (L.id === str || L.bareOf === str || L.gearOf === str);
    if (strung && L.gearOf) return;
    if (HOLD.over === 'hands' && !disarmed && !strung && (L.hasBare || L.gearOf || L.bareOf)) {
      // the arm itself is not drawn; its weapon alone stays where the arm was, its hand alone goes over the body
      if (L.gearOf) { (i <= b ? before : after).push(wrap(L, 'gear', () => Object.assign(Object.create(L), { gearOf: undefined, follow: arm }))); return; }
      if (L.bareOf) { over.push(wrap(L, 'hand', () => Object.assign(Object.create(L), { bareOf: undefined, follow: arm, own: true }))); return; }
      return;
    }
    over.push(L.own || strung ? L : wrap(L, 'own', () => Object.assign(Object.create(L), { own: true })));
  });
  // the hands go just after the body (before anything drawn over the body that is not a hand)
  if (pose && pose.lead) { const mine = over.filter((L) => armOf(L) === pose.lead); if (mine.length && mine.length < over.length) { over.splice(0, over.length, ...over.filter((L) => armOf(L) !== pose.lead), ...mine); } }
  return before.concat(after.length && after[0].id === 'body' ? [after.shift()] : [], over, after);
}
// (Ls is in file order: `before` holds everything up to and including the body when the body is at b, so `after`
// starts after it; the line above is only for safety if the body ever lands in `after`.)

// ---------------------------------------------------------------- attacking: how a blow moves
const sm = (k) => k * k * (3 - 2 * k);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, k) => a + (b - a) * k;
const mixP = (a, b, k) => ({ r: mix(a.r || 0, b.r || 0, k), dx: mix(a.dx || 0, b.dx || 0, k), dy: mix(a.dy || 0, b.dy || 0, k) });
const scaleP = (p, s) => ({ r: (p.r || 0) * s, dx: (p.dx || 0) * s, dy: (p.dy || 0) * s });
const ZERO = { r: 0, dx: 0, dy: 0 };

// Per kind of blow: how much further the wind-up goes (wind), how far past the struck pose the blow carries (over), and
// for the arc style the hand's path round the body (deg: how far round, back for the wind-up and on for the blow, in
// radians from where it rests; reach: how far out it swings at the middle; wrist: how far the weapon is cocked back at
// the wind-up and turned on at the end, beyond the hand's own turn; push: how far it reaches forward at the end).
const SHAPE = {
  swing: { wind: 1.25, over: 1.4, arc: { back: 0.62, on: 0.8, reach: 8, wristW: -0.42, wristS: 0.02 } },
  slam: { wind: 1.18, over: 1.12, arc: { back: 0.5, on: 0.7, reach: 4, wristW: -0.5, wristS: 0.05, lift: -10 } },
  thrust: { wind: 1.5, over: 1.3, line: true, arc: { lunge: 0.3, far: 1.25 } },
  punch: { wind: 1.3, over: 1.2, line: true, arc: { lunge: 0.5, far: 1.1 } },
  throw: { wind: 1.25, over: 1.35, arc: { back: 0.7, on: 0.95, reach: 10, wristW: -0.5, wristS: 0.25 } },
  cast: { wind: 1.8, over: 1.3, arc: { back: 0.45, on: 0.5, reach: 6, wristW: -0.3, wristS: 0.1 } },
  draw: { wind: 1.25, over: 1.9, draw: true, arc: { elbow: 8 } },
  shoot: { wind: 1, over: 1.4 },
};

// The hand's place on a circle round the body's middle: angle a (0 = straight out to the side, + forward), radius R,
// as a pose of an arm whose pivot is P (arm-r terms); the weapon turns with the hand's angle (and the wrist on top).
function onArc(P, a0, a, R, wrist) {
  const C = [100, 100];
  return { r: a - a0 + wrist, dx: C[0] + Math.cos(a) * R - P[0], dy: C[1] + Math.sin(a) * R - P[1] };
}
// Springs back from `over` to 1 (a weapon carried past its mark, coming back, a little bounce): k 0..1.
const settle = (k) => Math.exp(-5 * k) * Math.cos(k * Math.PI * 1.6);

// The key poses of a blow in some space (a pose itself, or the arc style's place on the circle), with how to mix two
// and how to turn one into a pose: { rest, W (wound back), S (struck), Sx (carried past it), mix, pose, bulge }.
const POSE_SPACE = { mix: mixP, pose: (K) => K };
function keysFor(o, sh) {
  let W = scaleP(o.W, sh.wind), S = o.S, Sx = scaleP(o.S, sh.over);
  if (sh.draw) { // a bow: the string hand comes back slow and far, holds, lets go: it snaps on past the string, then settles
    if (ATK.key === 'c') { W = { ...W, dx: sh.arc.elbow }; Sx = { ...Sx, dx: sh.arc.elbow * 1.3 }; } // (arc: drawn back and out, the elbow high)
    return { ...POSE_SPACE, rest: ZERO, W, S, Sx };
  } else if (sh.line || o.line) { // a thrust: drawn straight back, then driven out along the weapon and drawn back along it
    W = { r: o.straight ? 0 : (o.W.r || 0) * 0.6, dx: 0, dy: (o.W.dy || 0) * sh.wind };
    S = { r: o.straight ? 0 : (o.S.r || 0) * 0.6, dx: 0, dy: (o.S.dy || 0) * 1.1 }; Sx = { ...S, dy: S.dy * sh.over };
  }
  const K = { ...POSE_SPACE, rest: ZERO, W, S, Sx };
  if (ATK.key !== 'c' || !sh.arc || sh.draw) return K;
  const A = sh.arc;
  if (A.lunge || o.line) { // a thrust: a lunge, the hand drawn back and out, then driven far out toward the middle of the front
    const inn = o.sides ? 0.06 : A.lunge || 0.3, far = A.far || 1.2; // (daggers held to the sides never cross: they barely come in)
    return { ...K, W: { ...W, dx: 5 }, S: { ...S, dy: S.dy * far, dx: -S.dy * far * inn }, Sx: { ...Sx, dy: Sx.dy * far, dx: -Sx.dy * far * inn } };
  }
  // swings, slams, throws: the hand on a circle round the body's middle, wound back round behind its shoulder, swept
  // out and round to the front (a backhand the other way); in arc space K = { a (angle), R (radius), w (wrist), y (lift) }
  const P = o.piv || [154, 108], a0 = Math.atan2(P[1] - 100, P[0] - 100), R0 = Math.hypot(P[0] - 100, P[1] - 100);
  const amp = o.amp || 1, dir = o.back ? -1 : 1;
  const arcMix = (a, b, k) => ({ a: mix(a.a, b.a, k), R: mix(a.R, b.R, k), w: mix(a.w, b.w, k), y: mix(a.y, b.y, k) });
  return {
    mix: arcMix,
    pose: (k) => { const p = onArc(P, a0, k.a, k.R, k.w); p.dy += k.y; return p; },
    rest: { a: a0, R: R0, w: 0, y: 0 },
    W: { a: a0 - dir * A.back * amp, R: R0 - 3, w: dir * A.wristW, y: A.lift || 0 },
    S: { a: a0 + dir * A.on * amp, R: R0 + A.reach * 0.5, w: dir * A.wristS, y: 0 },
    Sx: { a: a0 + dir * (A.on * amp + 0.2), R: R0 + A.reach * 0.35, w: dir * (A.wristS + 0.14), y: 0 },
    bulge: A.reach * amp, // (the hand swings out by this at the middle of the blow)
  };
}

// The attacking hand's pose for a blow (in arm-r terms), or null to leave today's. o: { base, slam, t, at (when it
// lands), st (today's strike time), dur, W, S (today's wound-back and struck poses, scaled as today), ready (0..1: how
// far it was readied when the anim began, or now when there is no anim), piv (the hand's pivot, arm-r terms), amp,
// back (a backhand stroke), straight (never turned: daggers, the Bulwark's stab) }.
// Wind-up: further than today and held a moment (anticipation); the blow: quicker than today, carried past its mark
// (follow-through); then it springs back, waits, and goes home before the anim ends.
export function atkPose(o) {
  if (!ATK.on) return null;
  const sh = SHAPE[o.slam ? 'slam' : o.base] || SHAPE.swing, K = keysFor(o, sh);
  if (o.t == null) return K.pose(K.mix(K.rest, K.W, sm(clamp(o.ready || 0, 0, 1)))); // readying, before the anim
  const { t, at, dur } = o;
  const s1 = Math.max(0.035, o.st * 0.7);          // the blow itself: quicker than today's
  const rest = Math.max(0.06, dur - at - s1), s2 = rest * 0.5, s3 = rest - s2; // carried through and settling; then home
  const from = K.mix(K.rest, K.W, o.ready || 0);
  if (t < at) { // wound back: slow in, there most of the way through, then creeping on a little (held tension)
    const k = clamp(t / at, 0, 1), k1 = sm(clamp(k / 0.72, 0, 1)), Wc = K.mix(K.W, K.mix(K.rest, K.W, 1.08), clamp((k - 0.72) / 0.28, 0, 1));
    return K.pose(K.mix(from, Wc, k1));
  }
  const Wf = at > 0 ? K.mix(K.rest, K.W, 1.08) : from;
  if (t < at + s1) { // the blow, past its mark (fast out of the wind-up, slowing into the end), bulging out on an arc
    const k = (t - at) / s1, q = K.mix(Wf, K.Sx, k * (2 - k));
    if (K.bulge) q.R += Math.sin(Math.PI * k) * K.bulge;
    return K.pose(q);
  }
  if (t < at + s1 + s2) { const k = (t - at - s1) / s2; return K.pose(K.mix(K.S, K.Sx, settle(k))); } // carried through, springing back
  const k = clamp((t - at - s1 - s2) / s3, 0, 1); return K.pose(K.mix(K.mix(K.S, K.Sx, settle(1)), K.rest, sm(k))); // home
}
