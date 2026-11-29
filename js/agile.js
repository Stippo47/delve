// Round 20, lane agile20 (docs/agile20.md). The designer: "Maybe balance it more to be a shorter ttk for hits that land
// but maybe make them more agile? I want abilities and attacks to miss."
// Misses come from what happens on screen, not from dice:
//   swing   a plain melee blow has a wind-up (its arm drawn back) and is committed: the swinger hardly turns while it
//           winds, and the blow lands on whoever is in its arc and reach when it comes round. Out in time: a whiff.
//   aim     a plain shot leads its target only sometimes (a shooter's eye); a shot only hits what it touches on the
//           sprite (u.vr), not the wider body used for spacing; homing shots turn less.
//   lobs    a thing lobbed at a foe lands where it was thrown, not on the foe wherever it has got to; a lob that hits one
//           body (a pot, a stone) misses when that body has gone.
//   step    units see what is coming (threat.js threatened: a wind-up in reach, a shot on course, a charge) and
//           sometimes sidestep it: a quick eased step, a beat of footwork. A hidden dodge roll is shown as one.
//   strafe  in a fight a unit waiting on its next blow or shot drifts round its foe, slowly, instead of standing.
//   ttk     what lands, lands harder (dmg), heals a little more (heal), so the time to kill for blows that land is shorter.
// Switches (the URL): ?agile=0 all of it off (the game as 0.45.0); or one part off: ?agileSwing=0, ?agileAim=0,
// ?agileLob=0, ?agileStep=0, ?agileStrafe=0, ?agileDmg=0. Tools change AG's fields directly.
import { clamp, dist, angleTo, wrapAngle, rand, rrange, chance, TAU } from './util.js';
import { threatened } from './threat.js';
import { addDanger, alive, textU } from './sim.js';

const Q = ((typeof location !== 'undefined' && location.search) || '') + (typeof process !== 'undefined' && process.env && process.env.AGILE != null ? '&agile=' + process.env.AGILE : ''); // (AGILE=0 node tools/...: the tools' runs with it off)
const flag = (k) => { const m = Q.match(new RegExp('[?&]' + k + '=([^&]*)')); return m ? m[1] !== '0' && m[1] !== 'off' : true; };
const ON = flag('agile');
export const AG = {
  swing: ON && flag('agileSwing'), aim: ON && flag('agileAim'), lob: ON && flag('agileLob'),
  step: ON && flag('agileStep'), strafe: ON && flag('agileStrafe'), dmg: ON && flag('agileDmg'),
  // ---- the numbers
  wind: [0.16, 0.3], windOf: 0.26,  // a plain swing's wind-up: def.atkCd * windOf, within wind
  quick: 0.7,                        // a skirmisher's wind-up, of that
  windFace: 0.22,                    // how fast a swinger still turns while it winds up (of its own turn)
  reachSlack: 0, arcSlack: 0.05,     // what the blow reaches when it lands: its own reach and arc (it was 6 more and 0.2 rad wider)
  lead: { hero: 0.7, foe: 0.45 },    // the chance a plain shot is led (aimed where its target is going)
  jitter: { hero: 0.035, foe: 0.06 },// how far off a plain shot goes (radians, either way)
  shotBody: 1.0,                     // a shot hits within u.vr * this (+ the shot's own size); it was u.r (the spacing body, 1.1 x 1.3 x vr)
  homeTurn: 0.55,                    // a homing shot turns this much of what it did
  lobLead: 0.5,                      // the chance a lob at a foe is thrown where it is going
  // a sidestep: how likely, how quick, how often
  agility: { skirmish: 0.75, ranged: 0.6, caster: 0.5, support: 0.5, melee: 0.45, tank: 0.3 },
  foeAgility: 0.27, eliteAgility: 0.4,
  giveUp: 0.8, stepT: 0.3, stepPeak: [190, 300], stepOfSpeed: 2.8, react: 0.06, stepCd: [0.6, 1.1], look: 0.1,
  strafe: 0.32,                      // drifting round a foe, of its walk
  // time to kill for blows that land
  dmgMul: 1.6, healMul: 1.3, bossDmgMul: 1.2,
};

// ---------------------------------------------------------------- the swing
const plainKind = (u) => !u.def.boss && !u.def.brain && !u.def.hops && !u.linkTo && !u.def.rig && !u.def.cargo && !u.fixed;
// A plain melee blow's wind-up in seconds (0: it strikes at once, as before).
export function swingWind(u) {
  if (!AG.swing || u.def.windup || !plainKind(u)) return 0;
  const q = u.def.role === 'skirmish' ? AG.quick : 1; // (a skirmisher's jab is quicker)
  return clamp((u.def.atkCd || 1) * AG.windOf * q, AG.wind[0] * q, AG.wind[1] * q);
}

// ---------------------------------------------------------------- the aim of a plain shot
// d: the distance to the target, sp: the shot's speed. Returns the angle.
export function shotAim(u, t, d, sp = 520) {
  if (!AG.aim) { const lead = d / 520; return angleTo(u.x, u.y, t.x + t.vx * lead, t.y + t.vy * lead) + rrange(-0.04, 0.04); }
  const hero = u.def.team === 'hero', lead = chance(hero ? AG.lead.hero : AG.lead.foe) ? d / sp : 0, j = hero ? AG.jitter.hero : AG.jitter.foe;
  return angleTo(u.x, u.y, t.x + t.vx * lead, t.y + t.vy * lead) + rrange(-j, j);
}
// How near a shot's middle has to come to a unit's middle to hit it.
export const shotReach = (u, p) => (AG.aim && !u.def.boss && !(u.def.mass > 6) ? (u.vr || u.r) * AG.shotBody : u.r) + p.r;

// ---------------------------------------------------------------- sidesteps
const agilityOf = (u) => {
  if (u.def.team === 'hero') return AG.agility[u.def.heroRole] ?? AG.agility[u.def.role] ?? 0.45;
  const base = u.elite ? AG.eliteAgility : AG.foeAgility;
  return base * clamp(1.4 - (u.def.mass || 1) * 0.25, 0.3, 1.2) * (u.def.role === 'skirmish' ? 1.4 : u.def.role === 'ranged' ? 1.15 : 1);
};
const canStep = (u) => plainKind(u) && !u.summon && !u.partOf && !(u.def.speed < 20) && !u.carrying && !u.rideOn && !(u.dvHop > 0) && !(u.hop > 2);
// Looked at every AG.look seconds while a unit has nothing else on: a blow or shot coming, a sidestep if it is quick
// enough to see it. Returns true when it set off.
export function sidestep(w, u, dt) {
  const own = u.act && u.act.agile ? u.act : null; // its own blow winding up: it may give that up to get out of the way of one that lands first
  if (!AG.step || (u.act && !own) || u.forcedGoal || !canStep(u)) return false;
  u.stepLook = (u.stepLook ?? rand() * AG.look) - dt; if (u.stepLook > 0) return false; u.stepLook = AG.look;
  if (u.stepCd > w.time) return false;
  // a blow winding up at it: seen almost at once (the wind-up is the tell), and stepped out of while it winds
  let th = null;
  for (const e of w.units) { const a = e.act; if (!a || a.type !== 'windup' || e.target !== u || e.team === u.team || e.dead || a.max - a.t < AG.react || a.t < 0.07) continue;
    if (!th || a.t < th.t) th = { t: a.t, kind: 'melee', x: e.x, y: e.y, src: e, key: a }; }
  if (!th) th = threatened(w, u, 0.42);
  if (!th || th.kind === 'zone' || th.t < 0.08) return false; // (a danger zone is walked out of: sim.js dangerEscape)
  const key = th.key || (th.src ? th.src.id + ':' + th.kind + ':' + Math.round(th.x / 30) : th.kind); // one roll for one blow
  if (u.stepKey === key && u.stepKeyT > w.time) return false;
  u.stepKey = key; u.stepKeyT = w.time + 0.6;
  if (own && !(th.t < own.t - 0.03)) return false;
  if (!chance(agilityOf(u) * (own ? AG.giveUp : 1))) return false;
  if (own) { u.act = null; u.anim = null; }
  let a;
  if (th.kind === 'shot' || th.kind === 'charge') { // across its line, to the side the body already is
    let la = angleTo(th.x, th.y, u.x, u.y);
    if (th.kind === 'shot') { const p = w.projectiles.find((q) => q.x === th.x && q.y === th.y); if (p) la = Math.atan2(p.vy, p.vx); }
    else if (th.src && th.src.act && th.src.act.a != null) la = th.src.act.a;
    const cr = Math.sin(angleTo(th.x, th.y, u.x, u.y) - la);
    a = la + (cr >= 0 ? 1 : -1) * Math.PI / 2;
  } else a = angleTo(th.x, th.y, u.x, u.y) + (u.strafeSign || 1) * 0.9; // out of a swing: back and to one side
  return startStep(w, u, a);
}
// The step itself (also a hidden dodge shown).
export function startStep(w, u, a, k = 1) {
  if ((u.act && !u.act.agile) || !canStep(u)) return false;
  const room = (b) => { let r = 60; for (const q of w.walls) { if (u.x + Math.cos(b) * 50 > q.x - u.r && u.x + Math.cos(b) * 50 < q.x + q.w + u.r && u.y + Math.sin(b) * 50 > q.y - u.r && u.y + Math.sin(b) * 50 < q.y + q.h + u.r) r = 0; }
    const x = u.x + Math.cos(b) * 50, y = u.y + Math.sin(b) * 50; if (x < u.r || y < u.r || x > w.W - u.r || y > w.H - u.r) r = 0; return r; };
  if (!room(a)) { a += Math.PI; if (!room(a)) return false; } // the other way, else nowhere to go
  const peak = clamp(u.def.speed * AG.stepOfSpeed, AG.stepPeak[0], AG.stepPeak[1]) * k;
  u.act = { type: 'step', t: AG.stepT, max: AG.stepT, a, peak, v0x: u.vx, v0y: u.vy };
  u.stepCd = w.time + rrange(AG.stepCd[0], AG.stepCd[1]);
  u.strafeSign = Math.cos(a - (u.facing + Math.PI / 2)) >= 0 ? 1 : -1; // (keeps drifting the way it stepped)
  return true;
}
export function stepTick(w, u, a, dt) {
  a.t -= dt;
  const k = clamp(1 - a.t / a.max, 0, 1), s = a.peak * (k < 0.22 ? Math.sin(k / 0.22 * Math.PI / 2) : Math.pow(1 - (k - 0.22) / 0.78, 1.4)), fade = Math.exp(-k * 9); // a quick push off, eased out
  u.dvx = Math.cos(a.a) * s + a.v0x * fade; u.dvy = Math.sin(a.a) * s + a.v0y * fade;
  u.mvA = a.a; u.spd = Math.hypot(u.dvx, u.dvy);
  if (k > 0.15 && k < 0.6 && rand() < 0.35) w.particles.push({ x: u.x - Math.cos(a.a) * u.vr * 0.6, y: u.y - Math.sin(a.a) * u.vr * 0.6 + u.vr * 0.5, vx: -Math.cos(a.a) * 20, vy: -Math.sin(a.a) * 20, life: 0.3, max: 0.3, size: 4, color: 'rgba(214,204,182,0.55)' });
  if (a.t <= 0) { u.act = null; u.spd = Math.min(u.spd, u.def.speed); }
}
// A hidden dodge roll that came up: seen as a step out of the blow's way (if the unit is free to), and a whiff.
export function dodgeShown(w, u, src, o) {
  const from = src && src.x != null ? angleTo(src.x, src.y, u.x, u.y) : (o && o.kAngle) || 0;
  if (AG.step) startStep(w, u, from + (u.strafeSign || 1) * 1.2, 0.8);
  whiffAt(w, u.x - Math.cos(from) * u.vr * 0.8, u.y - Math.sin(from) * u.vr * 0.8, from);
}

// ---------------------------------------------------------------- misses, seen
// A puff of air where a blow or shot went by.
export function whiffAt(w, x, y, a) {
  for (let i = 0; i < 4; i++) { const b = a + Math.PI / 2 * (i % 2 ? 1 : -1) + rrange(-0.4, 0.4), v = rrange(30, 70);
    w.particles.push({ x, y, vx: Math.cos(b) * v, vy: Math.sin(b) * v, life: 0.32, max: 0.32, size: rrange(3, 5), color: 'rgba(235,240,250,0.7)', drag: 0.85 }); }
}
// A swing that met nobody, with its target near (it was meant for someone): a whiff, and "miss" over the one it missed.
export function swingMissed(w, u, t, textU) {
  if (!t || t.dead) return;
  const d = dist(u.x, u.y, t.x, t.y) - u.r - t.r; if (d > (u.def.range || 20) + 60) return;
  const R = u.r + (u.def.range || 20) * 0.8;
  whiffAt(w, u.x + Math.cos(u.facing) * R, u.y + Math.sin(u.facing) * R, u.facing);
  missWord(w, t, textU);
}
export function missWord(w, t, textU) {
  if (t.missWordT > w.time) return; t.missWordT = w.time + 0.7;
  textU(w, t.x, t.y, t.r, 'miss', '#D8E2EE', 0.75);
}

// ---------------------------------------------------------------- an ability's blow that lands where it was aimed
// A circle shown on the floor at x, y for `delay` seconds (a danger zone: the other side can step out of it), then
// land(x, y, foes in it now, nearest first). Nobody in it: a "miss" over the one it was meant for, if still near.
export function aimedStrike(w, u, x, y, r, delay, land, meant) {
  const team = u.team, by = u;
  const near = meant || w.units.find((o) => o.x === x && o.y === y);
  addDanger(w, { shape: 'circle', x, y, r, t: delay, team, src: u, kind: 'holy', quiet: true, hit: { dmg: 0 }, onFire: (w2) => {
    const hit = w2.units.filter((o) => alive(o) && o.team !== team && !o.ethereal && dist(o.x, o.y, x, y) < r + (o.vr || o.r) * 0.6).sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y));
    land(x, y, hit);
    if (!hit.length && near && alive(near) && dist(near.x, near.y, x, y) < r + 90) missWord(w2, near, textU);
  } });
}

// ---------------------------------------------------------------- strafing
// While it waits on its next blow in reach of its foe: a slow drift round it (a sideways way, gx, gy) or null.
export function strafeIn(w, u, t, tx, ty, gap) {
  if (!AG.strafe || !plainKind(u) || u.summon || u.partOf || u.def.role === 'ranged' && !(u.atkT > 0.25)) return null;
  if (u.def.role !== 'ranged' && !(u.atkT > 0.3)) return null; // its blow is nearly ready: it stands and swings
  const s = Math.sin(w.time * 0.55 + u.id * 1.7) * 0.7 + (u.strafeSign || 1) * 0.3; // a slow, smooth to and fro
  const want = u.def.role === 'ranged' ? 0 : (u.def.range || 20) * 0.45, corr = u.def.role === 'ranged' ? 0 : clamp((gap - want) / 40, -0.6, 0.6);
  return [-ty * s + tx * corr, tx * s + ty * corr, AG.strafe];
}

// ---------------------------------------------------------------- time to kill
const bossy = (s) => !!s && !!(s.def.boss || (s.partOf && s.partOf.def && s.partOf.def.boss) || (s.linkTo && s.linkTo.def && s.linkTo.def.boss));
// (a boss's own blows go up less: its are telegraphed and already stepped out of, and a party's heals are up only 1.3)
export const dmgScale = (o, src) => (AG.dmg ? (bossy(src) ? AG.bossDmgMul : AG.dmgMul) : 1);
export const healScale = () => (AG.dmg ? AG.healMul : 1);
