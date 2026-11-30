// Round 20b, lane move20 (docs/move20.md). The designer: "Hero's should be able to retarget and strafe away from large
// parties." Behaviour only: no damage, health or cooldown number is touched here.
//
//   retarget  a hero weighs its target again at every think (sim.js chooseTarget, 2.2 a second) with what the fight
//             looks like now: a foe it can finish, a shooter or caster left on its own, a foe hitting a hurt friend, the
//             foe on itself, a target with a crowd stood in the way. It keeps its target for a while (MV.minOn, by
//             role) and only changes for one clearly better (MV.margin); something much better (MV.urgent) or a
//             target out of its reach breaks the hold at once. Tanks hold longest and look after the others;
//             skirmishers go for the back line; shooters for the nearest danger to themselves or a friend.
//   crowd     when several foes close on a hero it moves so as not to be surrounded (sim.js movement, through the same
//             steering and momentum as every other move, so nothing jumps):
//             - shooters, casters and ranged supports kite: back off and circle along the crowd's edge, on a lane
//               that stays open (walls, corners and other foes count against a lane), shooting as they go (a shot
//               needs only the face to the target, which they keep);
//             - melee heroes and skirmishers take a spot at the edge of the pack next to their target, where the
//               fewest of its friends can reach them, and fight from the flank;
//             - tanks stand: they are the ones the others shelter behind.
// Switches (the URL): ?move20=0 all of it off (the game as 0.49.0); ?move20Target=0 or ?move20Crowd=0 one part off.
// Tools: MOVE20=0 in the environment (MOVE20=0 node tools/balance.mjs ...), or change MV's fields directly.
import { clamp, dist, angleTo, TAU } from './util.js';
import { alive, opponents, goalVec } from './sim.js';

const Q = ((typeof location !== 'undefined' && location.search) || '') + (typeof process !== 'undefined' && process.env && process.env.MOVE20 != null ? '&move20=' + process.env.MOVE20 : '') + (typeof process !== 'undefined' && process.env && process.env.MOVE20Q ? '&' + process.env.MOVE20Q : ''); // (MOVE20Q='move20Crowd=0': one part off in the tools)
const flag = (k) => { const m = Q.match(new RegExp('[?&]' + k + '=([^&]*)')); return m ? m[1] !== '0' && m[1] !== 'off' : true; };
const ON = flag('move20');
export const MV = {
  target: ON && flag('move20Target'), crowd: ON && flag('move20Crowd'),
  // ---- retargeting
  minOn: { tank: 2.2, melee: 1.4, skirmish: 1.0, ranged: 0.9, caster: 0.9, support: 1.1 }, // seconds on a target before a change
  margin: 0.3,     // how much better (on top of the old stickiness) a new pick must score to take over
  urgent: 1.0,     // this much better breaks the hold at once
  kill: { tank: 0.2, melee: 0.5, skirmish: 0.65, ranged: 0.55, caster: 0.45, support: 0.3 },   // a foe two of its blows would finish
  flee: 0.35,      // a hurt foe getting away (shooters and skirmishers)
  exposed: { tank: 0, melee: 0.3, skirmish: 0.8, ranged: 0.3, caster: 0.3, support: 0.15 },  // a foe shooter or caster with nobody round it
  guard: { tank: 0.5, melee: 0.45, skirmish: 0.2, ranged: 0.5, caster: 0.45, support: 0.5 },  // a foe hitting a hurt friend
  onMe: { tank: 0.35, melee: 0.35, skirmish: 0.15, ranged: 0.45, caster: 0.45, support: 0.45 }, // a foe hitting this hero
  near: 0.4,       // shooters: the foe nearest the party
  wall: 0.3,       // melee: each foe stood between it and its target (up to three)
  inPack: 0.07,    // melee: each foe round its target (it would rather take one on the pack's edge)
  // ---- crowds
  look: 0.25,      // how often the crowd round a hero is counted again (seconds)
  enterR: 3, enterRNear: 2, rangedR: 240, rangedNear: 80, // a shooter kites from 3 foes after it within 240 (or 2 within 80)
  enterM: 3,       // a melee hero moves out of the middle with 3 foes able to reach it
  leave: 0.9,      // seconds with the crowd gone before the hero goes back to its usual moves
  ease: 0.35,      // seconds to blend into or out of the crowd move
  kiteSpeed: 0.85, // backing off facing them is slower than running
  edgeSpeed: 0.75,
  lanes: 16, laneT: 0.3, laneKeep: 0.5, // the open lane: re-chosen this often, the current one a little preferred
  // ---- the fight's own foes (dungeon rooms)
  engaged: true,   // with a fight on, a foe that hasn't woken yet is never a pick worth changing for
  unwoken: 0.9,    // what such a foe loses then
  area: { tank: 380, melee: 380, skirmish: 520, ranged: 480, caster: 480, support: 420 }, // the pulls only count for foes this near
};
// tools: MOVE20MV='{"kill":0}' sets MV's fields (a number for a by-role field sets every role)
if (typeof process !== 'undefined' && process.env && process.env.MOVE20MV) { const o = JSON.parse(process.env.MOVE20MV);
  for (const k in o) MV[k] = typeof MV[k] === 'object' && typeof o[k] === 'number' ? Object.fromEntries(Object.keys(MV[k]).map((r) => [r, o[k]])) : o[k]; }

const heroic = (w, u) => (w.battle ? u.def.team === 'hero' : u.team === 'hero');
const roleOf = (u) => u.def.heroRole || (u.def.role === 'ranged' ? 'ranged' : u.def.role === 'skirmish' ? 'skirmish' : 'melee');
const gapOf = (a, b) => dist(a.x, a.y, b.x, b.y) - a.r - b.r;
const shooter = (o) => o.def.role === 'ranged';
const reachOf = (o) => (shooter(o) ? 0 : (o.def.range || 20) + 16);
const onIt = (o, a) => o.target === a && (shooter(o) ? dist(o.x, o.y, a.x, a.y) < (o.def.range || 300) + 30 : gapOf(o, a) <= reachOf(o));
const plain = (u) => !u.summon && !u.partOf && !u.bodies && !u.def.cargo && !u.fixed && !(u.def.speed < 20);
const blowOf = (u) => (u.def.dmg || 8) * (u.dmgMul || 1) * 1.6; // (a rough blow: agile20's 1.6 on a landed blow)

// ---------------------------------------------------------------- retargeting
// Called once per chooseTarget for a hero: what doesn't change from foe to foe.
export function retargetCtx(w, u, opp, mates) {
  if (!MV.target || !heroic(w, u) || u.partOf) return null;
  const role = roleOf(u), hurt = mates.filter((a) => !a.summon && a.hp / a.maxHp < 0.5);
  const engaged = MV.engaged && !w.battle && opp.some((o) => o.aggro); // (a dungeon room with a fight on)
  return { role, hurt, mates, opp, engaged, blow: blowOf(u), ranged: u.def.role === 'ranged', reach: (u.def.range || 20) };
}
// The extra a foe scores for this hero now.
export function retargetBonus(w, u, c, o, d) {
  if (!c || o.def.rig) return 0;
  const R = c.role; let s = 0;
  // the fight that is on: a foe still asleep is not worth leaving the fight for (a hero walked past its target into
  // the next pack and woke it), and the pulls only count for foes near this hero, not across the room
  if (c.engaged && !o.aggro) return -MV.unwoken;
  if (MV.engaged && !w.battle && d > (MV.area[R] || 450)) return 0;
  const gap = d - u.r - o.r;
  // in reach and killable: two of its blows finish it
  const inReach = c.ranged ? d <= c.reach : gap <= c.reach + 70;
  if (inReach && o.hp <= c.blow * 2 && !o.def.boss) s += MV.kill[R] || 0;
  // a hurt foe making off (moving away from the nearest of the party)
  if ((R === 'ranged' || R === 'skirmish' || R === 'caster') && o.hp / o.maxHp < 0.35) {
    const v = Math.hypot(o.vx || 0, o.vy || 0);
    if (v > 20 && ((o.x - u.x) * o.vx + (o.y - u.y) * o.vy) / (v * (d || 1)) > 0.4) s += MV.flee;
  }
  // a shooter or caster on its own (nobody of its side within 110)
  if (shooter(o) && !o.def.boss && o.aggro !== false && d < (R === 'skirmish' ? 520 : 380)) { /* (only one already in the fight and not across the room: a dash at a far one woke the next pack) */ let alone = true; for (const q of c.opp) if (q !== o && dist(q.x, q.y, o.x, o.y) < 110) { alone = false; break; } if (alone) s += MV.exposed[R] || 0; }
  // hitting a hurt friend
  // (a fighter only for one it can get at without leaving its place: a foe shooter on a friend from across the room is
  // the shooters' to answer; going for it walked fighters past their own foe into the next pack)
  const near = c.ranged ? d <= c.reach : gap <= c.reach + 90;
  if (o.target && o.target !== u && near) for (const a of c.hurt) if (o.target === a && onIt(o, a)) { s += (MV.guard[R] || 0) * (1.4 - a.hp / a.maxHp); break; }
  // hitting this hero
  if (o.target === u && onIt(o, u) && near) s += MV.onMe[R] || 0; // (the same: a fighter shot at from afar doesn't run off after the shooter)
  if (c.ranged) {
    // the nearest danger to itself or a friend
    let dm = d; for (const a of c.mates) if (!a.summon) dm = Math.min(dm, dist(a.x, a.y, o.x, o.y));
    s += MV.near * clamp(1 - dm / 300, 0, 1);
  } else {
    // a crowd stood between it and its target, and a target in the middle of a pack
    let wall = 0, pack = 0;
    const L = d || 1, ux = (o.x - u.x) / L, uy = (o.y - u.y) / L;
    for (const q of c.opp) {
      if (q === o) continue;
      if (dist(q.x, q.y, o.x, o.y) < 95) pack++;
      const along = (q.x - u.x) * ux + (q.y - u.y) * uy; if (along < 10 || along > L - o.r * 0.5) continue;
      const off = Math.abs((q.x - u.x) * uy - (q.y - u.y) * ux); if (off < q.r + u.r * 0.7) wall++;
    }
    if (R !== 'tank') s -= Math.min(3, wall) * MV.wall + pack * MV.inPack;
    else s -= Math.min(3, wall) * MV.wall * 0.5;
  }
  return s;
}
// After the scores: hold the target it has unless it has had it long enough and the new pick is clearly better, or the
// new pick is far better, or it can't get at the old one.
export function holdTarget(w, u, c, best, bestS, curS, outOfReach) {
  if (!c) return best;
  const cur = u.target;
  if (cur && best !== cur && curS != null && alive(cur) && !(u.tauntT > 0 && u.tauntBy === best)) {
    const since = w.time - (u.m20Since ?? -99), lead = bestS - curS;
    const urgent = outOfReach || lead > MV.urgent * (c.role === 'tank' ? 1.3 : 1);
    if (!urgent && (since < (MV.minOn[c.role] || 1.2) || lead < MV.margin)) return cur;
  }
  if (best !== cur) u.m20Since = w.time;
  return best;
}

// ---------------------------------------------------------------- crowds
// The foes closing on a hero, counted every MV.look seconds.
function count(w, u, s) {
  if (s.lookT > w.time) return;
  s.lookT = w.time + MV.look;
  let n = 0, nNear = 0, inReach = 0, cx = 0, cy = 0, wsum = 0;
  for (const o of opponents(w, u)) {
    if (o.def.trap || o.def.rig || o.ballOf || (o.def.speed || 0) < 5) continue;
    const g = gapOf(o, u);
    if (!shooter(o) && (g < MV.rangedNear || (o.target === u && g < MV.rangedR))) { n++; /* (closing on it: after it, or already at it) */ const k = 1 - g / MV.rangedR + 0.2; cx += o.x * k; cy += o.y * k; wsum += k; if (g < MV.rangedNear) nNear++; }
    if (!shooter(o) && g <= reachOf(o) + 10) inReach++;
  }
  s.n = n; s.nNear = nNear; s.inReach = inReach;
  if (wsum > 0) { s.cx = cx / wsum; s.cy = cy / wsum; }
}
// Room along a heading: the sim's clearance (walls, rocks, the room's edge), less for a lane that ends in a corner.
function laneRoom(w, u, a, clearance) {
  const dx = Math.cos(a), dy = Math.sin(a), c = clearance(w, u, dx, dy, 220);
  const px = u.x + dx * Math.min(c, 140), py = u.y + dy * Math.min(c, 140);
  const ex = Math.min(px, w.W - px), ey = Math.min(py, w.H - py);
  const corner = ex < 150 && ey < 150 ? (1 - ex / 150) * (1 - ey / 150) : 0;
  // open floor round where the lane goes (the room's edge and walls): a shooter circles the room, not into its sides
  let open = Math.min(ex, ey);
  for (const r of w.walls) { const qx = clamp(px, r.x, r.x + r.w), qy = clamp(py, r.y, r.y + r.h); open = Math.min(open, Math.hypot(px - qx, py - qy)); }
  return c / 220 - corner * 1.6 + clamp(open / 170, 0, 1) * 0.7;
}
// The crowd move for a hero with a target (sim.js movement), or null for its usual one. gx, gy, mult, side: what its
// usual move wanted; the answer is blended in and out over MV.ease so a hero never snaps between the two.
export function crowdMove(w, u, t, gx, gy, mult, side, dt, clearance) {
  if (!MV.crowd || !heroic(w, u) || !plain(u) || !t || u.staleBoost) return null; // (a stand-off gone on too long: everyone presses in, as sim.js kite)
  const R = roleOf(u);
  if (R === 'tank') return null; // tanks stand to shield the others
  const s = u.m20 || (u.m20 = { on: false, k: 0, lastT: -9, lookT: 0, n: 0, nNear: 0, inReach: 0, cx: u.x, cy: u.y, lane: null, laneT: 0, spotA: null, spotT: 0, gx: 0, gy: 0 });
  count(w, u, s);
  const ranged = u.def.role === 'ranged';
  const crowded = ranged ? s.n >= MV.enterR || s.nNear >= MV.enterRNear : s.inReach >= MV.enterM;
  if (crowded) { s.on = true; s.lastT = w.time; } else if (s.on && w.time - s.lastT > MV.leave) s.on = false;
  s.k = clamp(s.k + (s.on ? dt : -dt) / MV.ease, 0, 1);
  if (s.k <= 0) { s.lane = null; s.spotA = null; s.m = null; s.gx = s.gy = 0; s.mode = null; return null; }
  const gl = Math.hypot(gx, gy), ox = gl > 1e-4 ? gx / gl : 0, oy = gl > 1e-4 ? gy / gl : 0, om = gl > 1e-4 ? mult : 0;
  let cx, cy, cm;
  if (ranged) [cx, cy, cm] = kite(w, u, s, clearance);
  else { const r = edge(w, u, t, s); if (r) [cx, cy, cm] = r; else { cx = ox; cy = oy; cm = om; } } // (no better spot, or there: its usual moves)
  // smooth the crowd wish itself a little (a fifth of a second), then blend it with the usual one
  const f = 1 - Math.exp(-dt * 5), cl = Math.hypot(cx, cy);
  s.gx += ((cl > 1e-4 ? cx / cl : 0) - s.gx) * f; s.gy += ((cl > 1e-4 ? cy / cl : 0) - s.gy) * f;
  s.m = s.m == null ? cm : s.m + (cm - s.m) * f;
  s.mode = ranged ? 'kite' : 'edge';
  const k = s.k * s.k * (3 - 2 * s.k);
  return [ox * (1 - k) + s.gx * k, oy * (1 - k) + s.gy * k, om * (1 - k) + s.m * k, k > 0.5 ? 0 : side];
}
// A shooter kiting: each way it could go is scored by the spot a short run along it: how far that spot is from the
// nearest foe (the most), how much open floor is round it (not a wall, not a corner), and a little for heading back
// towards its friends, for keeping its mark in shot and for the way it is already going (so the choice holds). That
// way it backs off from the crowd and, with a wall behind it, slides round the crowd's edge instead of into the wall.
function kite(w, u, s, clearance) {
  let nearG = Infinity; const foes = [];
  for (const o of opponents(w, u)) { if (o.def.trap || o.def.rig || o.ballOf) continue; foes.push(o); if (!shooter(o)) nearG = Math.min(nearG, gapOf(o, u)); }
  if (w.time > s.laneT || s.lane == null) {
    s.laneT = w.time + MV.laneT;
    const t = u.target, run = 130;
    // its friends (the tank counts twice): a way towards them is a way to fall back on
    let fx = 0, fy = 0, fn = 0;
    for (const a of w.units) if (a !== u && a.team === u.team && alive(a) && !a.summon && !a.ethereal && !a.def.rig && !a.def.cargo) { const k = a.def.heroRole === 'tank' ? 2 : 1; fx += a.x * k; fy += a.y * k; fn += k; }
    const toF = fn ? angleTo(u.x, u.y, fx / fn, fy / fn) : null, fd = fn ? dist(u.x, u.y, fx / fn, fy / fn) : 0;
    // foes quicker than it can't be outrun: then falling back on its friends counts for more than open floor
    let sp = 0, sn = 0; for (const o of foes) if (!shooter(o) && dist(o.x, o.y, u.x, u.y) < 300) { sp += o.def.speed || 60; sn++; }
    const quick = sn ? clamp((sp / sn / (u.def.speed || 70) - 0.9) / 0.3, 0, 1) : 0, fw = 0.35 + 0.9 * quick;
    let best = null, bv = -Infinity;
    for (let i = 0; i < MV.lanes; i++) {
      const a = i / MV.lanes * TAU, dx = Math.cos(a), dy = Math.sin(a), c2 = clearance(w, u, dx, dy, run * 2.2), c = Math.min(c2, run);
      // how safe the spot a short run along it is, and the one further on (a lane into a dead end scores low)
      const safeAt = (px, py) => { let sf = Infinity; for (const o of foes) { const k = shooter(o) ? 0.5 : 1; sf = Math.min(sf, (dist(px, py, o.x, o.y) - o.r - u.r) / k); } return sf; };
      const safe = safeAt(u.x + dx * c, u.y + dy * c) * 0.55 + safeAt(u.x + dx * c2, u.y + dy * c2) * 0.45;
      let v = clamp(safe / 220, -0.5, 1) * 2.0 + laneRoom(w, u, a, clearance) * 0.9 + (c2 / (run * 2.2)) * 0.6;
      if (toF != null && fd > 80) v += fw * Math.max(0, Math.cos(a - toF)) * clamp(fd / 250, 0.3, 1);
      if (t && alive(t) && dist(u.x + dx * c, u.y + dy * c, t.x, t.y) > (u.def.range || 200) * 0.95) v -= 0.4; // (its mark out of shot)
      if (s.lane != null) v += MV.laneKeep * Math.cos(a - s.lane);
      if (v > bv) { bv = v; best = a; }
    }
    s.lane = best;
  }
  return [Math.cos(s.lane), Math.sin(s.lane), MV.kiteSpeed * (nearG < 60 ? 1 : 0.9)];
}
// A melee hero at the edge of the pack: the spot round its target that the fewest of the target's friends can reach.
const RING = 12;
function edge(w, u, t, s) {
  const ring = t.r + u.r + Math.min(u.def.range || 20, 30) * 0.5;
  const foes = opponents(w, u).filter((o) => o !== t && !o.def.trap && !o.def.rig && !shooter(o) && dist(o.x, o.y, t.x, t.y) < ring + 160);
  const costAt = (x, y) => { let c = 0; for (const o of foes) { const g = dist(o.x, o.y, x, y) - o.r - u.r; if (g < reachOf(o) + 14) c += 1; else if (g < reachOf(o) + 50) c += 0.35; } return c; };
  if (w.time > s.spotT || s.spotA == null) {
    s.spotT = w.time + 0.4;
    const here = costAt(u.x, u.y), base = angleTo(t.x, t.y, u.x, u.y);
    let best = null, bv = Infinity;
    for (let i = 0; i < RING; i++) {
      const a = base + (i / RING) * TAU, x = t.x + Math.cos(a) * ring, y = t.y + Math.sin(a) * ring;
      if (x < u.r || y < u.r || x > w.W - u.r || y > w.H - u.r) continue;
      if (w.walls.some((r) => x > r.x - u.r && x < r.x + r.w + u.r && y > r.y - u.r && y < r.y + r.h + u.r) || w.pillars.some((p) => dist(x, y, p.x, p.y) < p.r + u.r)) continue;
      let v = costAt(x, y) + dist(u.x, u.y, x, y) / 260; // (a spot far round costs the walk)
      if (s.spotA != null) v -= 0.4 * Math.max(0, Math.cos(a - s.spotA)); // (the spot it is going to, a little preferred)
      if (v < bv) { bv = v; best = a; }
    }
    // only worth the move if it is out of at least one foe's reach there
    s.spotA = best != null && bv < here - 0.9 ? best : (s.spotA != null && bv < here - 0.4 ? s.spotA : null);
  }
  if (s.spotA == null) return null;
  const x = t.x + Math.cos(s.spotA) * ring, y = t.y + Math.sin(s.spotA) * ring, d = dist(u.x, u.y, x, y);
  if (d < 10) return null; // there: its usual moves (it holds and swings, or drifts round)
  const [gx, gy] = goalVec(w, u, x, y);
  return [gx, gy, MV.edgeSpeed * clamp(d / 50, 0.4, 1)];
}
