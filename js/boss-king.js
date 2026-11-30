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
  rows: { tell: 1.0, step: 50, r: 30, ripple: 0.07, len: 560, dmg: 13, rec: 0.9 },
  nova: { r: 160, tell: 2.0, dmg: 25, rec: 0.8 },
  ring: { r0: 170, r1: 380, tell: 1.7, dmg: 25, rec: 0.8 },
  leap: { r: 125, tell: 1.15, dmg: 18, crouch: 0.25 },
  crown: { r: 200, tell: 0.9, dmg: 12 },
  call: { r: 230, tell: 1.4, dmg: 14, curse: 30 },
};
const PHASE_AT = [1, 0.66, 0.4, 0.16];
const WAKE = 380;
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
    if (k.t <= 0) {
      if (k.st === 'tell') { set(k, 'act', k.actT || 0.25); }
      else if (k.st === 'act') { set(k, 'recover', (k.rec || 0.6) * recK); k.act = null; if (k.after) { const f = k.after; k.after = null; f(); } }
      else { set(k, 'idle', 0); k.mv = null; k.cd = rrange(0.7, 1.3) * recK; u.shield = null; u.shieldArc = null; k.lock = null; u.invulnT = 0; k.stuck = false; }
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
function begin(k, mv, tell, rec, lock) { set(k, 'tell', tell); k.mv = mv; k.rec = rec; k.lock = lock; k.actT = 0.25; }

function start(w, u, k, what, speed, t) {
  const a = angleTo(u.x, u.y, t.x, t.y);
  k.last = what; k.aim = a;
  if (what === 'cleave') {
    k.cleaves++;
    const c = KING.cleave, ca = wrapAngle(u.facing + clamp(wrapAngle(a - u.facing), -0.4, 0.4)); // the old aim, but he turns to it
    begin(k, 'cleave', c.tell * speed, c.rec, ca); k.aim = ca;
    cleaveZone(w, u, ca, c.arc, c.tell * speed);
  } else if (what === 'twin') {
    k.cleaves++;
    const c = KING.cleave, t1 = c.tell * speed * 0.85, gap = 0.55;
    begin(k, 'twin', t1 + gap, c.rec * 1.2, a); k.t1 = t1; k.gap = gap;
    cleaveZone(w, u, a - 0.55, 1.9, t1);
    cleaveZone(w, u, a + 0.55, 1.9, t1 + gap);
  } else if (what === 'lance') {
    k.cleaves = 0;
    const second = !!k.lastLance; k.lastLance = second ? null : t;
    const L = KING.lance, tell = L.tell * speed;
    const end = lanceEnd(w, u, a, L.len);
    begin(k, 'lance', tell, L.rec, a);
    addDanger(w, { shape: 'line', x1: u.x, y1: u.y, x2: end.x, y2: end.y, hw: L.hw, t: tell, team: u.team, src: u, kind: 'bone', quiet: true,
      onFire: (w2, z2) => {
        for (const o of heroes(w2, u)) {
          const side = Math.sign(Math.sin(angleTo(z2.x1, z2.y1, o.x, o.y) - a)) || (chance(0.5) ? 1 : -1);
          if (inLine(z2, o)) hurt(w2, o, L.dmg * u.dmgMul, u, { noDodge: true, knock: 300, kAngle: a + side * 1.25, heavy: true });
        }
      } });
    // the lunge: he drives down the line in a stride (k.act), then the sword sticks in the floor and he heaves at it
    k.actT = L.run;
    const sx = u.x, sy = u.y, ex = end.x - Math.cos(a) * u.r * 0.6, ey = end.y - Math.sin(a) * u.r * 0.6;
    let p = 0;
    k.act = (dt) => {
      if (p === 0) { u.facing = wrapAngle(u.facing + clamp(wrapAngle(a - u.facing), -0.25, 0.25)); bfx(w, { type: 'kingLunge', x1: sx, y1: sy, x2: ex, y2: ey, a, hw: L.hw, max: 0.9 }); }
      p = Math.min(1, p + dt / L.run);
      const e = 1 - (1 - p) * (1 - p) * (1 - p);
      u.x = sx + (ex - sx) * e; u.y = sy + (ey - sy) * e; u.vx = u.vy = 0; u.facing = wrapAngle(u.facing + clamp(wrapAngle(a - u.facing), -8 * dt, 8 * dt));
      if (rand() < 0.6) w.particles.push({ x: u.x - Math.cos(a) * u.r * 0.7 + rrange(-14, 14), y: u.y - Math.sin(a) * u.r * 0.7 + rrange(-14, 14), vx: -Math.cos(a) * 40, vy: -Math.sin(a) * 40, life: 0.45, max: 0.45, size: 10, color: 'rgba(196,186,168,0.7)' });
    };
    k.after = () => {
      if (k.phase >= 4 && !second && heroes(w, u).length > 1) { k.again = true; k.rec = 0.55; } else k.lastLance = null;
      if (k.again) return; // the first of a pair: no stuck sword, he wrenches it straight out for the second
      k.stuck = true;
      u.shield = -L.open; u.shieldArc = Math.PI + 0.1;
      w.shake = Math.max(w.shake, 6);
      const tx = u.x + Math.cos(u.facing) * (u.r + 34), ty = u.y + Math.sin(u.facing) * (u.r + 34);
      sparks(w, tx, ty, a + Math.PI, 8, '#FFE7A0', 1.3);
      puff(w, tx, ty, '#BDB4A6', 12, 110, 6, 0.6);
    };
  } else if (what === 'rows') {
    const R = KING.rows, tell = R.tell * speed;
    k.rowsCd = w.time + rrange(7, 9);
    begin(k, 'rows', tell + 0.4, R.rec, a); k.rowTell = tell;
    const hs = heroes(w, u).sort((p, q) => dist(p.x, p.y, u.x, u.y) - dist(q.x, q.y, u.x, u.y)).slice(0, 3);
    const angs = hs.map((h) => angleTo(u.x, u.y, h.x, h.y));
    while (angs.length < 3) angs.push(a + (angs.length === 1 ? -0.5 : 0.5));
    let row = 0;
    for (const ra of angs) {
      let i = 0, dd = u.r + 34;
      for (; dd < R.len; i++, dd += R.step) {
        const x = u.x + Math.cos(ra) * dd, y = u.y + Math.sin(ra) * dd;
        if (x < 10 || y < 10 || x > w.W - 10 || y > w.H - 10 || w.walls.some((r) => circleRect(x, y, 6, r))) break;
        const ii = i;
        addDanger(w, { shape: 'circle', x, y, r: R.r, t: tell + i * R.ripple, team: u.team, src: u, kind: 'bone', quiet: true,
          hit: { dmg: R.dmg * u.dmgMul, knock: 90, kAngle: ra, stagger: 35 },
          onFire: (w2, z) => { bfx(w2, { type: 'kingHand', x: z.x, y: z.y, a: ra, seed: row * 17 + ii, max: 0.7 }); } });
      }
      // the soul light running under the floor from his sword's point to the row's end, as the arms come up
      bfx(w, { type: 'kingRun', x: u.x, y: u.y, a: ra, d0: u.r + 20, d1: u.r + 34 + (i - 1) * R.step, t1: tell * 0.55, t2: tell, step: R.ripple / R.step, max: tell + i * R.ripple + 0.3 });
      row++;
    }
  } else if (what === 'nova' || what === 'ring') {
    const N = what === 'nova' ? KING.nova : KING.ring, tell = N.tell;
    k.soulCd = w.time + rrange(6.5, 8); k.novaNext = what !== 'nova';
    begin(k, what, tell, N.rec, a);
    const hit = k.phase >= 4 ? { dmg: N.dmg * u.dmgMul, curse: 40, knock: 210 } : { dmg: N.dmg * u.dmgMul, chill: 45, knock: 210 };
    const fire = (w2, z) => { w2.shake = Math.max(w2.shake, 7); soulBurst(w2, z); };
    if (what === 'nova') addDanger(w, { shape: 'circle', x: u.x, y: u.y, r: N.r, t: tell, team: u.team, src: u, kind: 'soul', hit, onFire: fire });
    else addDanger(w, { shape: 'ring', x: u.x, y: u.y, r0: N.r0, r1: N.r1, t: tell, team: u.team, src: u, kind: 'soul', hit: { ...hit, knock: 160 }, onFire: fire });
  }
}

function cleaveZone(w, u, a, arc, tell) {
  const c = KING.cleave;
  addDanger(w, { shape: 'cone', x: u.x, y: u.y, a, arc, r: c.r, t: tell, team: u.team, src: u, kind: 'bone',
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

// ---- phase turns
function toCourt(w, u, k) {
  k.phase = 2; set(k, 'turn', 2.6); k.mv = 'leap'; u.invulnT = 2.6; k.lock = null;
  const th = w.throne || { x: w.W - 170, y: w.H / 2 };
  const L = KING.leap, sx = u.x, sy = u.y;
  addDanger(w, { shape: 'circle', x: th.x, y: th.y, r: L.r, t: L.tell, team: u.team, src: u, kind: 'bone', quiet: true,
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
  addDanger(w, { shape: 'circle', x: u.x, y: u.y, r: C.r, t: C.tell, team: u.team, src: u, kind: 'soul',
    hit: { dmg: C.dmg * u.dmgMul, knock: 360, chill: 20 },
    onFire: (w2, z) => { w2.shake = Math.max(w2.shake, 9); soulBurst(w2, z); w2.mood = 'unbound'; u.crown = true; k.crownT = w2.time; } });
}
function toLastCourt(w, u, k) {
  k.turnFn = null; k.lift = 0;
  k.phase = 4; set(k, 'turn', 2.4); k.mv = 'lastCourt'; u.invulnT = 2.4; k.lock = null; k.soulCd = w.time + 4; k.addT = 16; k.ghostT = 8;
  const C = KING.call;
  addDanger(w, { shape: 'circle', x: u.x, y: u.y, r: C.r, t: C.tell, team: u.team, src: u, kind: 'soul',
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
    addDanger(w, { shape: 'circle', x: g.x, y: g.y, r: 62, t: 0.9, team: u.team, src: u, kind: 'bone', quiet: true, hit: { dmg: 10 * u.dmgMul, knock: 220 },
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
  for (let i = 0; i < 30; i++) { const a = rand() * TAU, v = rrange(60, 220); w.particles.push({ x: u.x, y: u.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.9, max: 0.9, size: rrange(4, 8), color: chance(0.25) ? '#9FE4FF' : '#EDE4CD' }); }
  const k = u.k || {};
  bfx(w, { type: 'kingFall', x: u.x, y: u.y, a: u.facing, lamp: k.lamp ? { x: k.lamp.x, y: k.lamp.y } : null, p: k.p ? { ...k.p } : null, crown: !!u.crown, max: 900 });
  w.shake = Math.max(w.shake, 12);
}

// ---------------------------------------------------------------- the pose
// Everything the drawing needs, worked out here every tick (no dice: a replay poses him the same). In the art's own
// frame (js/boss-king-fx.js): a 220 box, his middle at (100, 100), facing +y, the sword's side +x, the lantern's -x.
//   sw (x, y): the sword hand; swA: the blade's angle from it; swL: how much of the blade shows from above (1: lying
//   flat, small: pointing down into the floor); swOver: the sword over his body (raised); lh: the lantern hand;
//   up: the lantern raised (0..1); crouch, lean (his chest forward +, back -), twist (the shoulders turned), head
//   (thrown back 0..1, bowed < 0), jaw (0..1), look (the skull turned), glow (the eyes), stride, bob, roll.
const REST = { swx: 176, swy: 130, swA: Math.PI / 2 - 0.12, swL: 1, swOver: 0, lhx: 26, lhy: 128, up: 0, crouch: 0, lean: 0, twist: 0, head: 0, jaw: 0, glow: 0.55, spin: 0 };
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
  if (mv === 'cleave') {
    if (st === 'tell') { const r = ease(seg(q, 0, 0.7)); Object.assign(T, { swx: 172 + 14 * r, swy: 112 - 50 * r, swA: Math.PI / 2 - 0.12 - 2.0 * r, twist: -0.42 * r, crouch: 0.35 * r, lean: -5 * r, glow: 0.55 + 0.45 * r, lhx: 32 - 6 * r, lhy: 112 + 10 * r }); }
    else if (st === 'act') sweep(T, ease(q), 1);
    else sweep(T, 1, 1 - ease(q));
    return T;
  }
  if (mv === 'twin') {
    const t1 = k.t1, g = k.gap;
    if (st === 'tell' && el < t1) { const r = ease(clamp(el / (t1 * 0.75), 0, 1)); Object.assign(T, { swx: 172 + 14 * r, swy: 112 - 50 * r, swA: Math.PI / 2 - 0.12 - 2.0 * r, twist: -0.42 * r, crouch: 0.3 * r, glow: 0.55 + 0.45 * r }); }
    else if (st === 'tell' && el < t1 + 0.2) sweep(T, ease((el - t1) / 0.2), 1);
    else if (st === 'tell') backWind(T, ease(clamp((el - t1 - 0.2) / Math.max(0.05, g - 0.2), 0, 1)));
    else if (st === 'act') backSweep(T, ease(q), 1);
    else backSweep(T, 1, 1 - ease(q));
    return T;
  }
  if (mv === 'lance') {
    if (st === 'tell') { // turn, crouch, the sword drawn back level at the hip, the lantern swung back; a tremor at the end
      const r = ease(seg(q, 0, 0.6)), sh = q > 0.75 ? Math.sin(k.el * 60) * 1.5 * seg(q, 0.75, 1) : 0;
      Object.assign(T, { swx: 176 + 26 * r, swy: 130 - 64 * r + sh, swA: Math.PI / 2 + 0.36 * r, crouch: 0.9 * r, lean: -12 * r, twist: -0.38 * r, lhx: 26 - 14 * r, lhy: 128 - 70 * r, glow: 0.55 + 0.45 * r, jaw: 0.25 * r });
    } else if (st === 'act') { const r = ease(seg(q, 0, 0.6)); Object.assign(T, { swx: 168 - 14 * r, swy: 60 + 140 * r, swA: Math.PI / 2 - 0.02, crouch: 0.9 - 0.3 * r, lean: -10 + 26 * r, twist: -0.2 + 0.28 * r, lhx: 36, lhy: 66 + 10 * r, glow: 1, jaw: 0.4 }); }
    else if (k.stuck) { // the sword in the floor: bent over it, heaving; it comes free at the very end
      const free = ease(seg(q, 0.85, 1)), tug = Math.sin(el * 13) * (1 - free);
      Object.assign(T, { swx: 150 + 8 * free, swy: 188 - 6 * tug - 60 * free, swA: Math.PI / 2 - 0.05, swL: 0.42 + 0.58 * free, crouch: 0.7 * (1 - free), lean: (14 - 4 * tug) * (1 - free), twist: 0.08 * tug, lhx: 40, lhy: 100 - 8 * tug, glow: 0.4, jaw: 0.15 + 0.15 * tug });
    } else { const r = 1 - ease(q); Object.assign(T, { swx: 154 + 18 * (1 - r), swy: 112 + 70 * r, lean: 12 * r, crouch: 0.5 * r }); } // the first of a pair: straight out again
    return T;
  }
  if (mv === 'rows') { // the sword lifted point-down in both claws and driven into the floor in front of him
    const lift = ease(seg(el, 0, k.rowTell * 0.4)), plunge = ease(seg(el, k.rowTell * 0.45, k.rowTell * 0.58)), out = st === 'recover' ? ease(seg(q, 0.5, 1)) : 0;
    const p = plunge * (1 - out), l = lift * (1 - plunge) * (1 - out);
    Object.assign(T, { swx: 172 - 52 * l - 44 * p, swy: 112 - 22 * l + 40 * p, swA: Math.PI / 2, swL: 1 - 0.78 * Math.max(l, p), swOver: Math.max(l, p) > 0.2 ? 1 : 0,
      lhx: 32 + 46 * l + 30 * p, lhy: 112 - 22 * l + 28 * p, crouch: 0.85 * p, lean: -6 * l + 14 * p, head: 0.35 * l - 0.15 * p, jaw: 0.6 * l + 0.3 * p, glow: 0.55 + 0.45 * Math.max(l, p) });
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
  if (mv === 'lastCourt') { // the sword driven into the floor, the lantern held high: every grave at once
    const lift = ease(seg(el, 0, 0.45)), p = ease(seg(el, 0.45, 0.6)) * (1 - ease(seg(q, 0.88, 1))), l = lift * (1 - ease(seg(el, 0.45, 0.6)));
    Object.assign(T, { swx: 172 - 52 * l - 44 * p, swy: 112 - 22 * l + 40 * p, swA: Math.PI / 2, swL: 1 - 0.78 * Math.max(l, p), swOver: Math.max(l, p) > 0.2 ? 1 : 0,
      lhx: 32 + 46 * p, lhy: 112 - 10 * p, up: p, crouch: 0.6 * p, head: 0.6 * p, jaw: 0.8 * p, glow: 1 });
    return T;
  }
  return T;
}
// the cleave's sweep, from the sword's side across his front to the lantern's (s: 0..1 through it; r: how far into
// the pose, for easing back out)
function sweep(T, s, r) {
  const phi = -0.75 + 2.6 * s, R = 78; // the hand round a circle about his chest, from out at the side and back, through the front
  const P = { swx: 100 + Math.cos(phi) * R, swy: 96 + Math.sin(phi) * R + 18, swA: phi + 0.25, twist: -0.42 + 0.95 * s, crouch: 0.35, lean: 6 * s, glow: 1, jaw: 0.3 };
  for (const f in P) T[f] = T[f] + (P[f] - T[f]) * r;
}
function backWind(T, r) { // after the forehand, wound up on the lantern's side for the backhand
  sweep(T, 1, 1);
  T.swx += (60 - T.swx) * r * 0.3; T.swy += (60 - T.swy) * r; T.swA += (Math.PI * 1.45 - T.swA) * r; T.twist += (0.55 - T.twist) * r;
}
function backSweep(T, s, r) {
  const phi = Math.PI + 0.75 - 2.6 * s, R = 78;
  const P = { swx: 100 + Math.cos(phi) * R, swy: 96 + Math.sin(phi) * R + 18, swA: phi - 0.25, twist: 0.55 - 0.95 * s, crouch: 0.35, lean: 6 * s, glow: 1, jaw: 0.3 };
  for (const f in P) T[f] = T[f] + (P[f] - T[f]) * r;
}

function pose(w, u, k, dt) {
  const T = target(w, u, k), p = k.p || (k.p = { ...T, walk: 0, mov: 0, look: 0, capeX: 0, capeY: 0, capeVX: 0, capeVY: 0, lastF: u.facing, spinA: 0 });
  // how quickly he moves into the pose: snappy in a blow, slower winding up, slow at rest
  const rate = k.st === 'act' ? 26 : k.st === 'tell' || k.st === 'turn' ? 11 : k.st === 'recover' ? 9 : 7, f = 1 - Math.exp(-rate * dt);
  for (const key in T) { if (key === 'swOver') p[key] = T[key]; else p[key] += (T[key] - p[key]) * f; }
  // the stride: how fast he really goes (his drive or a lunge), the step's phase from the ground covered
  const sp = k.st === 'act' && k.mv === 'lance' ? 400 : Math.hypot(u.vx || 0, u.vy || 0);
  p.mov += (clamp(sp / 48, 0, 1.4) - p.mov) * (1 - Math.exp(-6 * dt));
  p.walk = (p.walk + sp * dt / 30) % TAU;
  // the head: turned to whoever he wants (or where he is about to strike), within reach of his neck
  const tgt = k.st === 'tell' && k.aim != null ? k.aim : u.target && alive(u.target) ? angleTo(u.x, u.y, u.target.x, u.target.y) : u.facing;
  const lk = k.st === 'asleep' ? 0 : clamp(wrapAngle(tgt - u.facing), -0.55, 0.55);
  p.look += (lk - p.look) * (1 - Math.exp(-5 * dt));
  // the cape: a spring dragged by his going and his turning (in the art's frame: X across, Y back)
  const turnV = wrapAngle(u.facing - p.lastF) / Math.max(dt, 1e-4); p.lastF = u.facing;
  const c = Math.cos(u.facing), s = Math.sin(u.facing), vf = (u.vx || 0) * c + (u.vy || 0) * s;
  const tx = clamp(-turnV * 9, -26, 26) + Math.sin(k.el * 1.3) * 2.5, ty = clamp(Math.max(0, k.st === 'act' && k.mv === 'lance' ? 400 : vf) * 0.09, 0, 22) + 6 * p.crouch;
  p.capeVX += ((tx - p.capeX) * 60 - p.capeVX * 9) * dt; p.capeVY += ((ty - p.capeY) * 60 - p.capeVY * 9) * dt;
  p.capeX += p.capeVX * dt; p.capeY += p.capeVY * dt;
  // the lantern, on its chain from the hand: a spring that swings as he goes and turns (in the room's own frame)
  const hw = toRoom(u, p.lhx - 12, p.lhy + 12, p), L = k.lamp || (k.lamp = { x: hw.x, y: hw.y, vx: 0, vy: 0 }); // it hangs a little out and ahead of the claw
  if (p.spin > 0.02) { // swung round him: the lantern goes round his hand, faster and wider through the tell
    const qq = k.st === 'tell' ? clamp(1 - k.t / k.T, 0, 1) : 1;
    p.spinA += dt * (4 + 10 * qq * qq) * p.spin; const R = (40 + 50 * qq) * p.spin; // round his middle, wider and faster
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
  const lx = (rx - 100) * ART_S, ly = (ry - 100) * ART_S + (p ? (p.lean || 0) * ART_S : 0), a = u.facing - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
  return { x: u.x + lx * c - ly * s, y: u.y + lx * s + ly * c };
}

export const KING22 = {
  team: 'enemy', name: 'The Bone King', art: 'art/bosses/bone-king.svg', headR: 50, r: 56, vr: 38, turn: 2, accel: 120, face: 2, mass: 6,
  hp: 1000, speed: 48, role: 'melee', range: 30, atkCd: 999, arc: 2, temp: 0.2, commit: 1.4, xp: 160, coins: [60, 80], boss: true,
  res: { poison: 0.3, burn: 0.6, chill: 0.5, curse: 0, radiance: 0.5 }, arena: 'throne',
  noCorpse: true, // (his heap of bones is his own: boss-king-fx.js kingFall)
  draw: drawKing, picture: kingPicture, brain, onDeath: death,
};
