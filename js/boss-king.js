// Round 22 (lane king22): the Bone King, overhauled (docs/king22.md; the round 8 design: docs/BOSS-bone-king.md).
// The designer: "the skeleton boss needs an overhaul overall. It's look, design, how it snaps before it charges, how it
// barely animates and it's lamp doesnt do much. I don't know if I like the spike attacks they do. At least the look. Why
// when they charge they leave a spike trail?"
// The same king, the same room, the same four phases and numbers as js/boss.js's (which stays, behind ?king=old), but:
// - drawn in code as one jointed figure (js/boss-king-fx.js) from a pose this file works out every tick (k.p): he
//   breathes, looks, walks with a stride, and every move is told by his body (sword drawn back, crouch, lantern lifted
//   or swung) as the floor mark fills;
// - he turns into a move at a pace you can see (the old one set his facing at once: "snaps");
// - the lance draws no spikes and the last phase's lance leaves no bone wall (the "spike trail": cut);
// - the Bone Rows are the Grasping Dead: the same rows, skeletal arms clawing up out of the floor (no spikes);
// - the lantern: its light on the floor, the soul moves cast with it (Nova: held high; Ring: swung round), the court
//   called out of it (a soul flies to the grave) and fallen court flying home to it.
import { alive, hurt, puff, sparks, goalVec, steer, drive, addDanger, spawn, kill } from './sim.js';
import { TAU, clamp, dist, angleTo, wrapAngle, angleDiff, rand, rrange, chance } from './util.js';
import { circleRect } from './path.js';
import { bfx, stage, param } from './boss-kit.js';
import { drawKing, drawKingGround, kingPicture } from './boss-king-fx.js';

const turnTo = (u, a, rate, dt) => { u.facing = wrapAngle(u.facing + clamp(wrapAngle(a - u.facing), -rate * dt, rate * dt)); };
const stand = (u, dt) => { u.spd *= Math.exp(-dt * 10); u.dvx = Math.cos(u.mvA) * u.spd; u.dvy = Math.sin(u.mvA) * u.spd; };
const heroes = (w, u) => w.units.filter((o) => o.team !== u.team && alive(o) && !o.ethereal);

// the old King's numbers, kept (js/boss.js KING), less the bone wall
export const KING = {
  cleave: { r: 175, arc: 2.1, tell: 1.0, dmg: 20, rec: 0.9 },
  lance: { len: 480, hw: 36, tell: 1.3, dmg: 27, rec: 1.5, open: 0.35, run: 0.3 },
  rows: { tell: 1.0, step: 50, r: 30, ripple: 0.07, len: 560, dmg: 13, rec: 0.9,
    big: { r: 50, dmg: 18, hold: 0.8, rise: 0.3 } }, // (round 23, lane king23: each row ends in one large hand that grabs and holds)
  nova: { r: 160, tell: 2.0, dmg: 25, rec: 0.8 },
  ring: { r0: 170, r1: 380, tell: 1.7, dmg: 25, rec: 0.8 },
  leap: { r: 125, tell: 1.15, dmg: 18, crouch: 0.25 },
  crown: { r: 200, tell: 0.9, dmg: 12 },
  call: { r: 230, tell: 1.4, dmg: 14, curse: 30 },
};
const PHASE_AT = [1, 0.66, 0.4, 0.16];
const WAKE = 380;
const SLAM = { d: 84, lead: 0.15, fall: 0.13 }; // (round 23, lane king23) the slam: its point's reach in front of him, how long before the first hand it lands, how long the blow takes
const TURN = 4.2; // how fast he turns into a move while the floor mark fills (rad/s; he walks round at 2)
const MOVES = ['cleave', 'twin', 'lance', 'rows', 'nova', 'ring'];
const TEST = param('bossmove');

function brain(w, u, dt) {
  const k = u.k || (u.k = { phase: 0, st: 'asleep', t: 0, T: 1, cd: 1.2, cleaves: 0, last: null, tgtT: 0, addT: 8, ghostT: 6, novaNext: chance(0.5), souls: 2, court: new Set() });
  if (!k.staged) { k.staged = true; stage(w, 'boneKing22', drawKingGround, null); }
  const speed = k.phase >= 4 ? 0.75 : k.phase === 3 ? 0.8 : k.phase === 2 ? 0.92 : 1;
  const recK = k.phase >= 4 ? 0.62 : k.phase === 3 ? 0.7 : 1;
  k.t -= dt; k.cd -= dt; k.el = (k.el || 0) + dt;
  if (k.turnFn) k.turnFn(dt);
  pose(w, u, k, dt);

  if (k.st === 'asleep') {
    stand(u, dt);
    if (u.aggro || heroes(w, u).some((h) => dist(h.x, h.y, u.x, u.y) < WAKE)) {
      u.aggro = true; set(k, 'rise', 1.0);
      w.shake = Math.max(w.shake, 5); puff(w, u.x, u.y, '#CFC6B4', 18, 120, 7, 0.7);
      const n = Math.round(+param('bossphase') || 1); // testing: start just above phase n
      if (n > 1 && n <= 4) { u.hp = u.maxHp * (PHASE_AT[n - 1] + 0.005); k.skipTo = n; }
    }
    return true;
  }
  if (k.st === 'rise') { stand(u, dt); if (k.t <= 0) { set(k, 'idle', 0); k.phase = k.skipTo ? k.skipTo - 1 : 1; k.cd = 0.4; } return true; }

  if (k.phase >= 2) court(w, u, k, dt);
  souls(w, u, k);

  if (k.st === 'tell' || k.st === 'act' || k.st === 'recover' || k.st === 'turn') {
    stand(u, dt);
    if ((k.st === 'tell' || k.st === 'turn') && k.lock != null) turnTo(u, k.lock, TURN, dt);
    if (k.st === 'act' && k.act) k.act(dt);
    if ((k.mv === 'rows' || k.mv === 'lastCourt') && !k.slam && k.el - k.mvAt >= (k.slamAt ?? 9)) slamFx(w, u, k); // (round 23, lane king23)
    if (k.mv === 'rows' && k.rowFx) for (const e of k.rowFx) if (!e.done && k.el - k.mvAt >= e.at) { e.done = true; bfx(w, e.f); }
    if (k.cuts) for (const c of k.cuts) if (!c.done && k.el - k.mvAt >= c.at - CUT.pre) { c.done = true; bfx(w, { type: 'kingCut', x: u.x, y: u.y, a: c.a, arc: c.arc, dir: c.dir, r: KING.cleave.r, len: CUT.len, back: CUT.back, over: CUT.over, max: 0.65 }); } // (round 23, lane king23: the smear of the sweep)
    if (k.t <= 0) {
      if (k.st === 'tell') { set(k, 'act', k.actT || 0.25); }
      else if (k.st === 'act') { set(k, 'recover', (k.rec || 0.6) * recK); k.act = null; if (k.after) { const f = k.after; k.after = null; f(); } }
      else { set(k, 'idle', 0); k.mv = null; k.cd = rrange(0.7, 1.3) * recK; u.shield = null; u.shieldArc = null; k.lock = null; u.invulnT = 0; k.cuts = null; }
    }
    return true;
  }

  const hp = u.hp / u.maxHp;
  if (k.phase === 1 && hp < PHASE_AT[1]) { toCourt(w, u, k); return true; }
  if (k.phase === 2 && hp < PHASE_AT[2]) { toUnbound(w, u, k); return true; }
  if (k.phase === 3 && hp < PHASE_AT[3]) { toLastCourt(w, u, k); return true; }

  if ((k.tgtT -= dt) <= 0 || !u.target || !alive(u.target)) {
    k.tgtT = 1;
    const hs = heroes(w, u);
    if (u.tauntBy && u.tauntT > 0 && alive(u.tauntBy)) u.target = u.tauntBy;
    else { let best = null, bd = Infinity; for (const h of hs) { const d = dist(h.x, h.y, u.x, u.y) - (h === u.target ? 60 : 0); if (d < bd) { bd = d; best = h; } } u.target = best; }
  }
  const t = u.target;
  if (!t) { stand(u, dt); return true; }
  const d = dist(u.x, u.y, t.x, t.y), at = angleTo(u.x, u.y, t.x, t.y);
  turnTo(u, at, 2, dt);

  if (k.cd <= 0 && angleDiff(u.facing, at) < 0.5) {
    const far = heroes(w, u).filter((h) => dist(h.x, h.y, u.x, u.y) > 260);
    const close = d < KING.cleave.r + t.r * 0.5 - 10;
    let pick = null;
    if (TEST && !k.tested && MOVES.includes(TEST)) { pick = TEST; k.tested = true; }
    else if (k.again) { pick = 'lance'; k.again = false; }
    else if (k.phase >= 3 && (k.soulCd ?? 0) <= w.time) pick = k.novaNext ? 'nova' : 'ring';
    else if (k.phase >= 2 && (k.rowsCd ?? 0) <= w.time && chance(0.45)) pick = 'rows';
    else if (close && (k.cleaves < 2 || !far.length)) pick = k.phase >= 3 && chance(0.5) ? 'twin' : 'cleave';
    else if (!close || far.length) pick = 'lance';
    if (pick) {
      let who = far.length && pick === 'lance' && !close ? far[Math.floor(rand() * far.length)] : t;
      if (pick === 'lance' && k.lastLance && heroes(w, u).length > 1) { const o = heroes(w, u).filter((h) => h !== k.lastLance); if (o.length) who = o[Math.floor(rand() * o.length)]; }
      start(w, u, k, pick, speed, who); return true;
    }
  }
  const want = d > KING.cleave.r * 0.7;
  const [gx, gy] = want ? goalVec(w, u, t.x, t.y) : [0, 0];
  const [sx, sy] = steer(w, u, gx, gy);
  drive(u, sx, sy, want ? u.def.speed : 0, dt);
  return true;
}

// a state and how long it lasts (k.T: its whole length, for the pose's progress through it)
function set(k, st, t) { k.st = st; k.t = t; k.T = Math.max(0.001, t); }
function begin(k, mv, tell, rec, lock) { set(k, 'tell', tell); k.mv = mv; k.rec = rec; k.lock = lock; k.actT = 0.25; k.mvAt = k.el; k.slam = null; } // (round 23, lane king23: k.mvAt, the move's start)

function start(w, u, k, what, speed, t) {
  const a = angleTo(u.x, u.y, t.x, t.y);
  k.last = what; k.aim = a;
  if (what === 'cleave') {
    k.cleaves++;
    const c = KING.cleave, ca = wrapAngle(u.facing + clamp(wrapAngle(a - u.facing), -0.4, 0.4)); // the old aim, but he turns to it
    begin(k, 'cleave', c.tell * speed, c.rec, ca); k.aim = ca;
    cleaveZone(w, u, ca, c.arc, c.tell * speed);
    k.cuts = [{ a: ca, arc: c.arc, at: c.tell * speed, dir: 1 }]; // (round 23, lane king23: the sword sweeps exactly this cone, as it strikes)
  } else if (what === 'twin') {
    k.cleaves++;
    const c = KING.cleave, t1 = c.tell * speed * 0.85, gap = 0.55;
    begin(k, 'twin', t1 + gap, c.rec * 1.2, a); k.t1 = t1; k.gap = gap;
    cleaveZone(w, u, a - 0.55, 1.9, t1);
    cleaveZone(w, u, a + 0.55, 1.9, t1 + gap);
    k.cuts = [{ a: a - 0.55, arc: 1.9, at: t1, dir: 1 }, { a: a + 0.55, arc: 1.9, at: t1 + gap, dir: -1 }]; // (round 23, lane king23: forehand, then backhand)
  } else if (what === 'lance') {
    k.cleaves = 0;
    const second = !!k.lastLance; k.lastLance = second ? null : t;
    const L = KING.lance, tell = L.tell * speed;
    const end = lanceEnd(w, u, a, L.len);
    begin(k, 'lance', tell, L.rec, a);
    addDanger(w, { hold: true, shape: 'line', x1: u.x, y1: u.y, x2: end.x, y2: end.y, hw: L.hw, t: tell, team: u.team, src: u, kind: 'bone', quiet: true,
      onFire: (w2, z2) => {
        for (const o of heroes(w2, u)) {
          const side = Math.sign(Math.sin(angleTo(z2.x1, z2.y1, o.x, o.y) - a)) || (chance(0.5) ? 1 : -1);
          if (inLine(z2, o)) hurt(w2, o, L.dmg * u.dmgMul, u, { noDodge: true, knock: 300, kAngle: a + side * 1.25, heavy: true });
        }
      } });
    // the lunge: he drives down the line in a stride (k.act), then rises out of it (round 23, lane king23; the designer:
    // "Don't like the sword stuck mechanic.": no stuck sword, no heaving, no open back)
    k.actT = L.run;
    const sx = u.x, sy = u.y, ex = end.x - Math.cos(a) * u.r * 0.6, ey = end.y - Math.sin(a) * u.r * 0.6;
    let p = 0;
    k.act = (dt) => {
      if (p === 0) { u.facing = wrapAngle(u.facing + clamp(wrapAngle(a - u.facing), -0.25, 0.25)); bfx(w, { type: 'kingLunge', x1: sx, y1: sy, x2: ex, y2: ey, a, hw: L.hw, max: 0.6 }); }
      p = Math.min(1, p + dt / L.run);
      const e = 1 - (1 - p) * (1 - p) * (1 - p);
      u.x = sx + (ex - sx) * e; u.y = sy + (ey - sy) * e; u.vx = u.vy = 0; u.facing = wrapAngle(u.facing + clamp(wrapAngle(a - u.facing), -8 * dt, 8 * dt));
      if (rand() < 0.6) w.particles.push({ x: u.x - Math.cos(a) * u.r * 0.7 + rrange(-14, 14), y: u.y - Math.sin(a) * u.r * 0.7 + rrange(-14, 14), vx: -Math.cos(a) * 40, vy: -Math.sin(a) * 40, life: 0.45, max: 0.45, size: 10, color: 'rgba(196,186,168,0.7)' });
    };
    k.after = () => {
      if (k.phase >= 4 && !second && heroes(w, u).length > 1) { k.again = true; k.rec = 0.55; } else k.lastLance = null;
      // (round 23, lane king23: the stuck sword, its open back and its heaving are gone; he skids to a stop in a scuff of grit)
      const tx = u.x + Math.cos(u.facing) * (u.r * 0.4), ty = u.y + Math.sin(u.facing) * (u.r * 0.4);
      puff(w, tx, ty, '#BDB4A6', 10, 90, 6, 0.5);
    };
  } else if (what === 'rows') {
    // (round 23, lane king23; the designer: "Could slam sword in ground to trigger the hands attack though." and "Should
    // have large hands at the end": he heaves the sword up over his head and slams it point-first into the floor in front
    // of him; cracks of soul light run out from the slam point along each row and the hands come up one after another
    // behind them, each row ending in one large hand that grabs whoever stands there and holds them)
    const R = KING.rows, B = R.big, tell = R.tell * speed;
    k.rowsCd = w.time + rrange(7, 9);
    begin(k, 'rows', tell + 0.45, R.rec, a); k.rowTell = tell; k.slamAt = tell - SLAM.lead; k.rowFx = [];
    const hs = heroes(w, u).sort((p, q) => dist(p.x, p.y, u.x, u.y) - dist(q.x, q.y, u.x, u.y)).slice(0, 3);
    const angs = hs.map((h) => angleTo(u.x, u.y, h.x, h.y));
    while (angs.length < 3) angs.push(a + (angs.length === 1 ? -0.5 : 0.5));
    const sx = u.x + Math.cos(a) * SLAM.d, sy = u.y + Math.sin(a) * SLAM.d; // where the point goes in (he is turned to a by then)
    let row = 0;
    for (const ra of angs) {
      const spots = [];
      for (let dd = u.r + 34; dd < R.len; dd += R.step) {
        const x = u.x + Math.cos(ra) * dd, y = u.y + Math.sin(ra) * dd;
        if (x < 10 || y < 10 || x > w.W - 10 || y > w.H - 10 || w.walls.some((r) => circleRect(x, y, 6, r))) break;
        spots.push({ x, y });
      }
      if (!spots.length) continue;
      // the row: small hands, then one large hand in place of the last two (the last one alone when the row is short)
      const n = spots.length, big = spots[n - 1], small = spots.slice(0, n >= 3 ? n - 2 : n - 1), ri = row;
      small.forEach((sp, i) => addDanger(w, { hold: true, shape: 'circle', x: sp.x, y: sp.y, r: R.r, t: tell + i * R.ripple, team: u.team, src: u, kind: 'bone', quiet: true,
        hit: { dmg: R.dmg * u.dmgMul, knock: 90, kAngle: ra, stagger: 35 },
        onFire: (w2, z) => { bfx(w2, { type: 'kingHand', x: z.x, y: z.y, a: ra, seed: ri * 17 + i, max: 0.75 }); } }));
      const up = tell + (n - 1) * R.ripple, bt = up + B.rise; // it comes up open as the crack reaches it, then closes
      addDanger(w, { hold: true, shape: 'circle', x: big.x, y: big.y, r: B.r, t: bt, team: u.team, src: u, kind: 'bone', quiet: true,
        onFire: (w2, z) => {
          w2.shake = Math.max(w2.shake, 5);
          for (const o of heroes(w2, u)) if (dist(o.x, o.y, z.x, z.y) < z.r + o.r * 0.5 && hurt(w2, o, B.dmg * u.dmgMul, u, { stagger: 50, heavy: true }) > 0) o.rootT = Math.max(o.rootT || 0, B.hold);
        } });
      // (drawn from the brain at their moments, kingFx: a stun holds them with him)
      k.rowFx.push({ at: up - 0.05, f: { type: 'kingBigHand', x: big.x, y: big.y, a: ra, at: 0.05, grab: bt - up + 0.05, hold: B.hold, seed: ri * 31 + 5, max: bt - up + 0.05 + B.hold + 0.6 } });
      // the crack of soul light: from the sword's point to the row's start, then along the row (reaching each spot as its hand comes up)
      k.rowFx.push({ at: k.slamAt, f: { type: 'kingRun', sx, sy, x: u.x, y: u.y, a: ra, d0: u.r + 34, d1: u.r + 34 + (n - 1) * R.step, t1: 0, t2: tell - k.slamAt, step: R.ripple / R.step, max: bt - k.slamAt + B.hold + 0.4 } });
      row++;
    }
  } else if (what === 'nova' || what === 'ring') {
    const N = what === 'nova' ? KING.nova : KING.ring, tell = N.tell;
    k.soulCd = w.time + rrange(6.5, 8); k.novaNext = what !== 'nova';
    begin(k, what, tell, N.rec, a);
    const hit = k.phase >= 4 ? { dmg: N.dmg * u.dmgMul, curse: 40, knock: 210 } : { dmg: N.dmg * u.dmgMul, chill: 45, knock: 210 };
    const fire = (w2, z) => { w2.shake = Math.max(w2.shake, 7); soulBurst(w2, z); };
    if (what === 'nova') addDanger(w, { hold: true, shape: 'circle', x: u.x, y: u.y, r: N.r, t: tell, team: u.team, src: u, kind: 'soul', hit, onFire: fire });
    else addDanger(w, { hold: true, shape: 'ring', x: u.x, y: u.y, r0: N.r0, r1: N.r1, t: tell, team: u.team, src: u, kind: 'soul', hit: { ...hit, knock: 160 }, onFire: fire });
  }
}

function cleaveZone(w, u, a, arc, tell) {
  const c = KING.cleave;
  addDanger(w, { hold: true, shape: 'cone', x: u.x, y: u.y, a, arc, r: c.r, t: tell, team: u.team, src: u, kind: 'bone', quiet: true, // (round 23, lane king23: quiet: the smear is his own, following his sword (kingCut), not the shared crescent)
    hit: { dmg: c.dmg * u.dmgMul, knock: 260, heavy: true },
    onFire: (w2, z) => { w2.shake = Math.max(w2.shake, 5); for (let i = -2; i <= 2; i++) sparks(w2, z.x + Math.cos(z.a + i * 0.35) * z.r * 0.8, z.y + Math.sin(z.a + i * 0.35) * z.r * 0.8, z.a + i * 0.35, 2, '#FFFFFF'); } });
}
function inLine(z, o) {
  const dx = z.x2 - z.x1, dy = z.y2 - z.y1, L2 = dx * dx + dy * dy || 1;
  const k = clamp(((o.x - z.x1) * dx + (o.y - z.y1) * dy) / L2, 0, 1);
  return dist(o.x, o.y, z.x1 + dx * k, z.y1 + dy * k) < z.hw + o.r * 0.5;
}
function lanceEnd(w, u, a, len) {
  let d = u.r;
  for (; d < len; d += 10) {
    const x = u.x + Math.cos(a) * d, y = u.y + Math.sin(a) * d;
    if (x < u.r * 0.6 || y < u.r * 0.6 || x > w.W - u.r * 0.6 || y > w.H - u.r * 0.6) break;
    if (w.pillars.some((p) => dist(x, y, p.x, p.y) < p.r + 22)) break;
    if (w.walls.some((r) => circleRect(x, y, 22, r))) break;
  }
  return { x: u.x + Math.cos(a) * d, y: u.y + Math.sin(a) * d };
}
function soulBurst(w, z) {
  const n = 26;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, r = z.shape === 'ring' ? rrange(z.r0, z.r1) : rrange(z.r * 0.3, z.r);
    w.particles.push({ x: z.x + Math.cos(a) * r, y: z.y + Math.sin(a) * r, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, rise: 50, life: 0.7, max: 0.7, size: 7, color: '#9FE4FF' });
  }
}

// (round 23, lane king23) The sword's point hits the floor: a jolt, grit and a burst of soul light where it went in.
function slamFx(w, u, k) {
  const x = u.x + Math.cos(u.facing) * SLAM.d, y = u.y + Math.sin(u.facing) * SLAM.d;
  k.slam = { x, y, t: w.time };
  w.shake = Math.max(w.shake, 8);
  puff(w, x, y, '#CFC6B4', 6, 120, 5, 0.45);
  bfx(w, { type: 'kingSlam', x, y, a: u.facing, max: 0.7 });
}

// ---- phase turns
function toCourt(w, u, k) {
  k.phase = 2; set(k, 'turn', 2.6); k.mv = 'leap'; u.invulnT = 2.6; k.lock = null;
  const th = w.throne || { x: w.W - 170, y: w.H / 2 };
  const L = KING.leap, sx = u.x, sy = u.y;
  addDanger(w, { hold: true, shape: 'circle', x: th.x, y: th.y, r: L.r, t: L.tell, team: u.team, src: u, kind: 'bone', quiet: true,
    hit: { dmg: L.dmg * u.dmgMul, knock: 300, heavy: true },
    onFire: (w2) => { w2.shake = Math.max(w2.shake, 10); puff(w2, th.x, th.y, '#CFC6B4', 26, 260, 8, 0.7); bfx(w2, { type: 'kingLand', x: th.x, y: th.y, r: L.r, max: 0.8 }); k.raise = w2.time; crackGraves(w2, u, k, 1); } });
  // the leap: a crouch, then up and over in an arc to the throne (k.lift: how high), landing as the circle strikes
  let e = 0;
  k.lock = angleTo(sx, sy, th.x, th.y);
  k.turnFn = (dt) => {
    e += dt; const q = clamp((e - L.crouch) / (L.tell - L.crouch), 0, 1), s = q * q * (3 - 2 * q);
    u.x = sx + (th.x - sx) * s; u.y = sy + (th.y - sy) * s; u.vx = u.vy = 0;
    k.lift = Math.sin(q * Math.PI) * Math.min(120, 40 + dist(sx, sy, th.x, th.y) * 0.25);
    if (q >= 1) { k.lift = 0; k.lock = null; if (e > L.tell + 0.3) { k.lock = angleTo(u.x, u.y, w.W / 2, w.H / 2); k.turnFn = null; } }
  };
}
function toUnbound(w, u, k) {
  k.turnFn = null; k.lift = 0;
  k.phase = 3; set(k, 'turn', 1.6); k.mv = 'unbound'; u.invulnT = 1.6; k.lock = null; k.soulCd = w.time + 2.5;
  const C = KING.crown;
  addDanger(w, { hold: true, shape: 'circle', x: u.x, y: u.y, r: C.r, t: C.tell, team: u.team, src: u, kind: 'soul',
    hit: { dmg: C.dmg * u.dmgMul, knock: 360, chill: 20 },
    onFire: (w2, z) => { w2.shake = Math.max(w2.shake, 9); soulBurst(w2, z); w2.mood = 'unbound'; u.crown = true; k.crownT = w2.time; } });
}
function toLastCourt(w, u, k) {
  k.turnFn = null; k.lift = 0;
  k.phase = 4; set(k, 'turn', 2.4); k.mv = 'lastCourt'; u.invulnT = 2.4; k.lock = null; k.soulCd = w.time + 4; k.addT = 16; k.ghostT = 8;
  k.mvAt = k.el; k.slam = null; k.slamAt = 0.6; // (round 23, lane king23: the same slam as the Grasping Dead's)
  const C = KING.call;
  addDanger(w, { hold: true, shape: 'circle', x: u.x, y: u.y, r: C.r, t: C.tell, team: u.team, src: u, kind: 'soul',
    hit: { dmg: C.dmg * u.dmgMul, knock: 380, curse: C.curse },
    onFire: (w2, z) => { w2.shake = Math.max(w2.shake, 11); soulBurst(w2, z); for (const g of w2.graves || []) g.ghost = chance(0.35); k.raise = w2.time; crackGraves(w2, u, k, 1); } });
}

// Graves: a soul flies out of his lantern to the grave while a circle fills on it; the grave bursts as it lands and n of
// his court climb out (the old timing: the circle fills 0.9 s).
function crackGraves(w, u, k, n, only) {
  const graves = (w.graves || []).filter((g) => !only || g === only);
  k.raise = w.time; // the lantern lifted while the souls fly (target())
  for (const g of graves) {
    const lp = k.lamp || { x: u.x, y: u.y };
    bfx(w, { type: 'kingSoul', x0: lp.x, y0: lp.y, x1: g.x, y1: g.y, max: 0.9, out: true, seed: Math.round(g.x + g.y) });
    k.souls = Math.max(0, (k.souls || 0) - 1);
    addDanger(w, { hold: true, shape: 'circle', x: g.x, y: g.y, r: 62, t: 0.9, team: u.team, src: u, kind: 'bone', quiet: true, hit: { dmg: 10 * u.dmgMul, knock: 220 },
      onFire: (w2) => {
        g.open = true;
        puff(w2, g.x, g.y, '#BDB4A6', 16, 150, 7, 0.6);
        bfx(w2, { type: 'kingGrave', x: g.x, y: g.y, a: g.a, max: 0.9, seed: Math.round(g.x) });
        for (let i = 0; i < n; i++) {
          const kinds = w2.bossAdds || ['rattler'];
          const kind = typeof n === 'number' && g.ghost ? 'ghost' : kinds[Math.floor(rand() * kinds.length)];
          const a = spawn(w2, kind, g.x + rrange(-20, 20), g.y + rrange(-20, 20), { mult: w2.mult }); a.aggro = true; a.court = true; a.courtOf = u;
          a.facing = angleTo(a.x, a.y, w2.W / 2, w2.H / 2);
        }
        g.ghost = false;
      } });
  }
}
function court(w, u, k, dt) {
  const adds = w.units.filter((o) => o.court && alive(o)).length;
  k.addT -= dt;
  if (k.addT <= 0 && adds < 2 && (w.graves || []).length) { k.addT = 14; crackGraves(w, u, k, 2, w.graves[Math.floor(rand() * w.graves.length)]); }
  if (k.phase >= 3) {
    k.ghostT -= dt;
    if (k.ghostT <= 0 && adds < 5 && (w.graves || []).length) { k.ghostT = 10; const g = w.graves[Math.floor(rand() * w.graves.length)]; g.ghost = true; crackGraves(w, u, k, 1, g); }
  }
}
// One of his court has fallen: its soul flies home into the lantern, which burns brighter for each it holds.
function souls(w, u, k) {
  for (const o of w.units) {
    if (!o.court || o.courtOf !== u || k.court.has(o.id)) continue;
    if (alive(o)) continue;
    k.court.add(o.id);
    bfx(w, { type: 'kingSoul', x0: o.x, y0: o.y, u, max: 1.1, seed: o.id * 7 });
    k.souls = Math.min(5, (k.souls || 0) + 1);
  }
}

// When he falls, his court falls with him; he folds into a heap of bones where he stood, the lantern goes out.
function death(w, u) {
  w.mood = null;
  for (const o of w.units) if (o.court && alive(o)) kill(w, o, null);
  // (round 23, lane king23: no burst of chips: his fall is drawn whole, kingFall)
  const k = u.k || {};
  // (round 23, lane king23: a short fall, then faded out like the other bosses; where his sword drops)
  const p = k.p, sw = p ? toRoom(u, p.swx, p.swy, p) : null, sa = p ? p.swA + (p.twist || 0) + u.facing - Math.PI / 2 + (p.yaw || 0) : 0, out = u.facing - Math.PI / 2;
  const sw2 = sw ? { x: sw.x + Math.cos(out) * 16, y: sw.y + Math.sin(out) * 16, a: sa + 0.5 } : null; if (sw2) { sw2.mx = sw2.x + Math.cos(sw2.a) * 40; sw2.my = sw2.y + Math.sin(sw2.a) * 40; }
  bfx(w, { type: 'kingFall', x: u.x, y: u.y, a: u.facing, lamp: k.lamp ? { x: k.lamp.x, y: k.lamp.y } : null, p: p ? { ...p } : null, crown: !!u.crown, sw: sw ? { x: sw.x, y: sw.y, a: sa } : null, sw2, max: 3.0 });
  w.shake = Math.max(w.shake, 12);
}

// ---------------------------------------------------------------- the pose
// Everything the drawing needs, worked out here every tick (no dice: a replay poses him the same). In the art's own
// frame (js/boss-king-fx.js): a 220 box, his middle at (100, 100), facing +y, the sword's side +x, the lantern's -x.
//   sw (x, y): the sword hand; swA: the blade's angle from it; swL: how much of the blade shows from above (1: lying
//   flat, small: pointing down into the floor); swOver: the sword over his body (raised); lh: the lantern hand;
//   up: the lantern raised (0..1); crouch, lean (his chest forward +, back -), twist (the shoulders turned), head
//   (thrown back 0..1, bowed < 0), jaw (0..1), look (the skull turned), glow (the eyes), stride, bob, roll.
const REST = { swx: 176, swy: 130, swA: Math.PI / 2 - 0.12, swL: 1, swOver: 0, lhx: 26, lhy: 128, up: 0, crouch: 0, lean: 0, twist: 0, head: 0, jaw: 0, glow: 0.55, spin: 0, yaw: 0, snap: 0, swUp: 0 }; // (round 23, lane king23: yaw, his whole body turned into a blow; snap: the pose taken at once, a blow too fast to ease into)
const ease = (q) => q * q * (3 - 2 * q), seg = (q, a, b) => clamp((q - a) / (b - a), 0, 1);
function target(w, u, k) {
  const T = base(w, u, k);
  // calling the court out of turn (a grave between moves): the lantern lifted while its soul flies
  const r = k.raise != null && !k.mv ? clamp(1 - (w.time - k.raise) / 1.1, 0, 1) : 0;
  if (r > 0) { const e = Math.sin(r * Math.PI) ** 0.6; T.lhx += (78 - T.lhx) * e; T.lhy += (100 - T.lhy) * e; T.up = Math.max(T.up, 0.7 * e); T.jaw = Math.max(T.jaw, 0.4 * e); T.head = Math.max(T.head, 0.25 * e); }
  return T;
}
function base(w, u, k) {
  const T = { ...REST }, st = k.st, q = clamp(1 - k.t / k.T, 0, 1), el = k.T - k.t, mv = k.mv;
  if (st === 'asleep') { Object.assign(T, { crouch: 1, head: -0.6, glow: 0, swx: 150, swy: 150, swA: Math.PI / 2 + 0.3, lhx: 48, lhy: 140 }); return T; }
  if (st === 'rise') { const r = ease(q); Object.assign(T, { crouch: 1 - r, head: -0.6 * (1 - r) + 0.3 * Math.sin(q * Math.PI), glow: 0.2 + 0.8 * r, jaw: 0.5 * Math.sin(q * Math.PI) }); return T; }
  if (st === 'idle') return T;
  if (mv === 'cleave' || mv === 'twin') return cuts(T, u, k, st, q); // (round 23, lane king23: the sweep follows the cone it strikes)
  if (mv === 'lance') {
    if (st === 'tell') { // turn, crouch, the sword drawn back level at the hip, the lantern swung back; a tremor at the end
      const r = ease(seg(q, 0, 0.6)), sh = q > 0.75 ? Math.sin(k.el * 60) * 1.5 * seg(q, 0.75, 1) : 0;
      Object.assign(T, { swx: 176 + 26 * r, swy: 130 - 64 * r + sh, swA: Math.PI / 2 + 0.36 * r, crouch: 0.9 * r, lean: -12 * r, twist: -0.38 * r, lhx: 26 - 14 * r, lhy: 128 - 70 * r, glow: 0.55 + 0.45 * r, jaw: 0.25 * r });
    } else if (st === 'act') { const r = ease(seg(q, 0, 0.6)); Object.assign(T, { swx: 168 - 14 * r, swy: 60 + 140 * r, swA: Math.PI / 2 - 0.02, crouch: 0.9 - 0.3 * r, lean: -10 + 26 * r, twist: -0.2 + 0.28 * r, lhx: 36, lhy: 66 + 10 * r, glow: 1, jaw: 0.4 }); }
    else { // (round 23, lane king23: no stuck sword) the lunge carried through low, then he rises and brings the sword back up
      const r = 1 - ease(seg(q, 0.25, 0.8)); Object.assign(T, { swx: 168 - 14 * r, swy: 112 + 88 * r, swA: Math.PI / 2 - 0.02 - 0.1 * (1 - r), lean: 16 * r, crouch: 0.6 * r, twist: 0.08 * r, lhx: 36 - 10 * (1 - r), lhy: 76 + 52 * (1 - r), glow: 0.55 + 0.45 * r, jaw: 0.2 * r });
    }
    return T;
  }
  if (mv === 'rows') { // (round 23, lane king23) heaved up over his head in both claws, slammed point-first into the floor
    const tm = k.el - k.mvAt, at = k.slamAt;
    slamPose(T, tm, at - SLAM.fall - 0.62, at - SLAM.fall, at, st === 'recover' ? ease(seg(q, 0.45, 0.95)) : 0);
    return T;
  }
  if (mv === 'nova') { // the lantern lifted high over his head; it blazes as the circle strikes
    const r = st === 'tell' ? ease(seg(q, 0, 0.55)) : st === 'act' ? 1 : 1 - ease(q);
    Object.assign(T, { lhx: 32 + 52 * r, lhy: 112 - 30 * r, up: r, head: 0.55 * r, jaw: (st === 'tell' ? 0.35 + 0.5 * seg(q, 0.7, 1) : 1) * r, glow: 0.55 + 0.45 * r, swx: 172 + 10 * r, swy: 112 + 6 * r, swA: Math.PI / 2 - 0.4 * r, crouch: 0.15 * r });
    return T;
  }
  if (mv === 'ring') { // the lantern swung round him on its chain, faster and wider, then flung out
    const r = st === 'tell' ? ease(seg(q, 0, 0.3)) : st === 'act' ? 1 : 1 - ease(q);
    Object.assign(T, { lhx: 32 + 52 * r, lhy: 112 - 18 * r, spin: r, twist: 0, head: 0.2 * r, jaw: 0.5 * r, glow: 0.55 + 0.45 * r, swx: 176, swy: 120, swA: Math.PI / 2 - 0.5 * r, crouch: 0.3 * r });
    return T;
  }
  if (mv === 'leap') { // crouch, up and over, land; then the lantern lifted to call the court
    const e = el, L = KING.leap, cr = e < L.crouch ? ease(e / L.crouch) : e < L.tell ? 0.2 : e < L.tell + 0.3 ? 1 - ease((e - L.tell) / 0.3) * 0.6 : 0.4 * (1 - ease(seg(e, L.tell + 1.5, 2.6)));
    const raise = ease(seg(e, L.tell + 0.15, L.tell + 0.5)) * (1 - ease(seg(e, 2.2, 2.6)));
    Object.assign(T, { crouch: cr, lean: e < L.tell ? 8 : 0, swx: 176, swy: e < L.tell && e > L.crouch ? 70 : 112, swA: Math.PI / 2 - 0.2, lhx: 32 + 40 * raise, lhy: (e < L.tell && e > L.crouch ? 70 : 112) + 30 * raise, up: 0.75 * raise, head: 0.3 * raise, jaw: 0.6 * raise, glow: 1 });
    return T;
  }
  if (mv === 'unbound') { // head thrown back, jaw wide, arms out
    const r = ease(seg(q, 0, 0.35)) * (1 - ease(seg(q, 0.8, 1)));
    Object.assign(T, { head: r, jaw: r, swx: 172 + 22 * r, swy: 112 - 22 * r, swA: Math.PI / 2 - 1.3 * r, lhx: 32 - 22 * r, lhy: 112 - 22 * r, crouch: 0.2 * r, lean: -8 * r, glow: 1 });
    return T;
  }
  if (mv === 'lastCourt') { // the sword slammed into the floor (as the Grasping Dead's), the lantern held high: every grave at once
    const tm = k.el - k.mvAt, at = k.slamAt, out = ease(seg(q, 0.88, 1)), p = ease(seg(tm, at, at + 0.35)) * (1 - out);
    slamPose(T, tm, at - SLAM.fall - 0.4, at - SLAM.fall, at, out);
    Object.assign(T, { lhx: T.lhx + (78 - T.lhx) * p, lhy: T.lhy + (100 - T.lhy) * p, up: p, head: T.head + (0.6 - T.head) * p, jaw: Math.max(T.jaw, 0.8 * p), glow: 1 });
    return T;
  }
  return T;
}
// (round 23, lane king23; the designer: "The slash area should match the animation.") The cleave and the twin cleave:
// the blade's point sweeps the cone that strikes (its side, its angle, its reach), passing its middle as it strikes. The
// blade's direction in the room is set first; his whole body turns into the blow (yaw), the shoulders turn further
// (twist), and the arm swings out to the side or across his front, held long enough for the point to reach the cone's
// edge. Drawn back past the cone's first edge in the tell; follows through just past its last edge.
const CUT = { pre: 0.07, len: 0.19, back: 0.4, over: 0.1 }; // the sweep starts pre s before the strike and lasts len s
function cuts(T, u, k, st, q) {
  const tm = k.el - k.mvAt, C = k.cuts || [];
  if (!C.length) return T;
  // which cut: the first until its sweep is done, then the next
  let i = 0; while (i < C.length - 1 && tm > C[i].at - CUT.pre + CUT.len) i++;
  const c = C[i], h = c.arc / 2, from = c.a - c.dir * h, to = c.a + c.dir * h;
  const s = (tm - (c.at - CUT.pre)) / CUT.len;
  if (st === 'recover') { const r = 1 - ease(q); swing(T, u, k, to + c.dir * CUT.over, c, r); T.crouch = 0.35 * r; return T; }
  if (s < 0) { // drawn back (the first: wound up through the tell; the next: wound back after the blow before it)
    const r = i === 0 ? ease(seg(tm / c.at, 0, 0.75)) : 1;
    swing(T, u, k, from - c.dir * CUT.back, c, r); T.crouch = 0.35 * r; T.lean = -6 * r; T.glow = 0.55 + 0.45 * r; T.jaw = 0.2 * r;
    return T;
  }
  const e = s >= 1 ? 1 : s * s * (3 - 2 * s), b = from - c.dir * CUT.back * (1 - Math.min(1, s * 3)) + (to + c.dir * CUT.over - from) * e;
  swing(T, u, k, b, c, 1); T.snap = s < 1.15 ? 1 : 0; T.crouch = 0.35; T.lean = 8 * Math.min(1, s); T.glow = 1; T.jaw = 0.35;
  T.cut = { from, to, a: b, s, dir: c.dir }; // for the drawing: the smear behind the point
  return T;
}
// the pose that puts the blade along room angle b with its point at the cone's reach; r: how far into it (0: at rest)
function swing(T, u, k, b, c, r) {
  const x = clamp(wrapAngle(b - c.a) / (c.arc / 2), -1.3, 1.3), al = 0.42 + 0.4 * x; // the arm: out to the side (0) .. across his front
  const rot = wrapAngle(b - u.facing) + Math.PI / 2 - al; // the rest is turned by his body and shoulders
  const bb = 50 * Math.cos(al) - 2 * Math.sin(al), D = bb + Math.sqrt(bb * bb + 84 * 84 - 2504); // the hand at arm's length from the sword shoulder (150, 94)
  const P = { swx: 100 + Math.cos(al) * D, swy: 96 + Math.sin(al) * D, swA: al, yaw: rot * 0.62, twist: rot * 0.38, lhx: 24, lhy: 118 };
  for (const f in P) T[f] = T[f] + (P[f] - T[f]) * r;
}
// The overhead slam: from tA the sword heaved up over his head in both claws (its blade back over his shoulder), from tB
// brought over and down, its point in the floor in front of him at tC; out: pulled free again (0..1).
function slamPose(T, tm, tA, tB, tC, out) {
  const lift = ease(seg(tm, tA, tB)), fall = seg(tm, tB, tC), f2 = fall * fall, in1 = Math.max(lift, fall > 0 ? 1 : 0) * (1 - out);
  // the blade in the up-down plane over his head: th 0.35 (raised high behind him, out past his sword shoulder) .. 1.95
  // (point down in the floor in front of him); swUp: how high the sword is (drawn bigger, nearer the eye)
  const th = 0.35 + (1.95 - 0.35) * f2, back = Math.cos(th) > 0, hx = 150 - 42 * f2, hy = 74 + 96 * f2; // the hand: up by his sword shoulder, then down in front of him
  const P = { swx: hx, swy: hy, swA: back ? -Math.PI / 2 + 0.8 : Math.PI / 2 - 0.06, swL: Math.max(0.2, Math.abs(Math.cos(th))), swOver: 1, swUp: (1 - f2) * lift,
    lhx: 28, lhy: 112 - 10 * lift * (1 - fall), crouch: -0.15 * lift * (1 - fall) + 0.85 * fall, lean: -10 * lift * (1 - fall) + 16 * fall, head: 0.45 * lift * (1 - fall) - 0.25 * fall, jaw: 0.7 * lift * (1 - fall) + 0.3 * fall,
    glow: 0.55 + 0.45 * Math.max(lift, fall), snap: fall > 0 && fall < 1 ? 1 : 0 };
  for (const f in P) { if (f === 'swOver') { T[f] = in1 > 0.2 ? 1 : 0; continue; } T[f] = (T[f] ?? 0) + (P[f] - (T[f] ?? 0)) * in1; }
}

function pose(w, u, k, dt) {
  const T = target(w, u, k), p = k.p || (k.p = { ...T, walk: 0, mov: 0, look: 0, capeX: 0, capeY: 0, capeVX: 0, capeVY: 0, lastF: u.facing, spinA: 0 });
  // how quickly he moves into the pose: snappy in a blow, slower winding up, slow at rest
  const rate = k.st === 'act' ? 26 : k.st === 'tell' || k.st === 'turn' ? 11 : k.st === 'recover' ? 9 : 7, f = 1 - Math.exp(-rate * dt);
  for (const key in T) { if (key === 'swOver' || key === 'cut' || T.snap) p[key] = T[key]; else p[key] += (T[key] - p[key]) * f; }
  if (!T.cut) p.cut = null;
  // the stride: how fast he really goes (his drive or a lunge), the step's phase from the ground covered
  const sp = k.st === 'act' && k.mv === 'lance' ? 400 : Math.hypot(u.vx || 0, u.vy || 0);
  p.mov += (clamp(sp / 48, 0, 1.4) - p.mov) * (1 - Math.exp(-6 * dt));
  p.walk = (p.walk + sp * dt / 30) % TAU;
  // the head: turned to whoever he wants (or where he is about to strike), within reach of his neck
  const tgt = k.st === 'tell' && k.aim != null ? k.aim : u.target && alive(u.target) ? angleTo(u.x, u.y, u.target.x, u.target.y) : u.facing;
  const lk = k.st === 'asleep' ? 0 : clamp(wrapAngle(tgt - u.facing) - 0.7 * ((p.yaw || 0) + (p.twist || 0)), -0.9, 0.9); // (round 23, lane king23: his eyes stay on the target while his body turns into a blow)
  p.look += (lk - p.look) * (1 - Math.exp(-5 * dt));
  // the cape: a spring dragged by his going and his turning (in the art's frame: X across, Y back)
  const turnV = wrapAngle(u.facing + (p.yaw || 0) - p.lastF) / Math.max(dt, 1e-4); p.lastF = u.facing + (p.yaw || 0); // (round 23, lane king23: and his body's turn in a blow)
  const c = Math.cos(u.facing), s = Math.sin(u.facing), vf = (u.vx || 0) * c + (u.vy || 0) * s;
  const tx = clamp(-turnV * 9, -26, 26) + Math.sin(k.el * 1.3) * 2.5, ty = clamp(Math.max(0, k.st === 'act' && k.mv === 'lance' ? 400 : vf) * 0.09, 0, 22) + 6 * p.crouch;
  p.capeVX += ((tx - p.capeX) * 60 - p.capeVX * 9) * dt; p.capeVY += ((ty - p.capeY) * 60 - p.capeVY * 9) * dt;
  p.capeX += p.capeVX * dt; p.capeY += p.capeVY * dt;
  // the lantern, on its chain from the hand: a spring that swings as he goes and turns (in the room's own frame)
  const hw = toRoom(u, p.lhx - 14, p.lhy + 2, p), L = k.lamp || (k.lamp = { x: hw.x, y: hw.y, vx: 0, vy: 0 }); // it hangs a little out from the claw (round 23, lane king23: out to his side, not ahead of it, toward his face)
  if (p.spin > 0.02) { // swung round him: the lantern goes round his hand, faster and wider through the tell
    const qq = k.st === 'tell' ? clamp(1 - k.t / k.T, 0, 1) : 1;
    p.spinA += dt * (4 + 10 * qq * qq) * p.spin; const R = (84 + 26 * qq) * p.spin; // round his middle, wider and faster (round 23, lane king23: always clear of his body and face: from 84 out)
    const ax = u.x + Math.cos(p.spinA) * R, ay = u.y + Math.sin(p.spinA) * R;
    L.vx += ((ax - L.x) * 500 - L.vx * 30) * dt; L.vy += ((ay - L.y) * 500 - L.vy * 30) * dt;
  } else {
    L.vx += ((hw.x - L.x) * 70 - L.vx * 5.5) * dt; L.vy += ((hw.y - L.y) * 70 - L.vy * 5.5) * dt;
  }
  L.x += L.vx * dt; L.y += L.vy * dt;
  const dx = L.x - hw.x, dy = L.y - hw.y, dl = Math.hypot(dx, dy), mx = p.spin > 0.02 ? 120 : 20 + 6 * p.mov;
  if (dl > mx) { L.x = hw.x + dx / dl * mx; L.y = hw.y + dy / dl * mx; }
  k.lampHand = hw;
  // the lantern's light: the souls it holds, eased
  p.souls = (p.souls ?? k.souls) + ((k.souls || 0) - (p.souls ?? 0)) * (1 - Math.exp(-3 * dt));
  p.lift = k.lift || 0;
}
// From the art's frame to the room: his middle, turned by his facing (front +y in the art -> his facing), scaled.
export const ART_S = 0.76;
export function toRoom(u, x, y, p) {
  const tw = p ? p.twist || 0 : 0, cx = 100, cy = 96, ct = Math.cos(tw), st = Math.sin(tw);
  const rx = cx + (x - cx) * ct - (y - cy) * st, ry = cy + (x - cx) * st + (y - cy) * ct; // the shoulders' turn about his chest
  const lx = (rx - 100) * ART_S, ly = (ry - 100) * ART_S + (p ? (p.lean || 0) * ART_S : 0), a = u.facing - Math.PI / 2 + (p ? p.yaw || 0 : 0), c = Math.cos(a), s = Math.sin(a); // (round 23, lane king23: + yaw)
  return { x: u.x + lx * c - ly * s, y: u.y + lx * s + ly * c };
}

export const KING22 = {
  team: 'enemy', name: 'The Bone King', art: 'art/bosses/bone-king.svg', headR: 50, r: 56, vr: 38, turn: 2, accel: 120, face: 2, mass: 6,
  hp: 1000, speed: 48, role: 'melee', range: 30, atkCd: 999, arc: 2, temp: 0.2, commit: 1.4, xp: 160, coins: [60, 80], boss: true,
  res: { poison: 0.3, burn: 0.6, chill: 0.5, curse: 0, radiance: 0.5 }, arena: 'throne',
  noCorpse: true, ownFall: true, // (his heap of bones is his own: boss-king-fx.js kingFall; round 23, lane king23: ownFall, no shared death burst over his fall)
  draw: drawKing, picture: kingPicture, brain, onDeath: death,
};
