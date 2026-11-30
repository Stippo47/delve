// Round 20 (lane solo20), the designer: "Many abilities that work only in allies should get a variant where they can
// use solo." Each ability (and trait) below did nothing, or next to nothing, with no friend to use it on: in a 1v1, in a
// solo run, in survivors mode. Each gets a solo form: the same idea turned on the hero itself (or on the foe), weaker
// or different enough that the friend form stays the reason to bring them in a party. The solo form goes only when no
// friend of the hero's (a real one: not a summon, not the wagon) stands within SOLO.reach; with a friend in reach the
// ability is exactly what it was.
//
// Every number a solo form turns is in SOLO, one entry per ability, so balancing (lane herobal20) can tune them here
// without touching the friend forms. Per-tier numbers are [I, II, III]. The words (the Book, the inspect panel) are in
// solo-text.js. The looks that are new (a shaft of light on the hero, Valhalla's own small glow) are fx-solo.js.
//
// applySolo(ABILITIES, TRAITS) is called once by kits.js after the tables are filled: it wraps score() and use() of
// each ability here (and tick() of the two traits); nothing else in the kits changes.
import { dist, angleTo, clamp, TAU } from './util.js';
import { hurt, alive, allies, opponents, hpRatio, puff, addBuff, cleanse, taunt, setAnim, textU, fx } from './sim.js';
import { foesNear, heal, cast, dmgOf, ang, wantedNow, beset } from './kits.js';
import { k2, after, timer, onUnit, haste, ward, shove } from './kits2.js';
import { attackers } from './threat.js';
import { lineClear } from './path.js';
import { dash } from './dashes.js';
import { CUR } from './stats.js';

// ?solo=0 in the address (or SOLO=0 node tools/...) switches every solo form off: the game as it was (before/after films)
const Q = ((typeof location !== 'undefined' && location.search) || '') + (typeof process !== 'undefined' && process.env && process.env.SOLO != null ? '&solo=' + process.env.SOLO : '');
export const SOLO = {
  on: !/[?&]solo=0/.test(Q),
  off: new Set(((/[?&]soloOff=([A-Za-z,]+)/.exec(Q + (typeof process !== 'undefined' && process.env && process.env.SOLO_OFF ? '&soloOff=' + process.env.SOLO_OFF : '')) || [])[1] || '').split(',').filter(Boolean)), // ?soloOff=guard,valhalla: just those forms off (measuring one at a time)
  reach: 520, // a friend nearer than this and the friend form is used (as before); none and the solo form goes
  // Paladin, Guard -> Guard Stance: he sets the shield for himself: takes less from every side (his gold guard border
  // and the shield over his own head); dur per tier (no heal: the friend form's III heal made a 1v1 a stand-off)
  guard: { taken: [0.75, 0.65, 0.65], dur: [3, 3, 4], below: 0.75 },
  // Cleric, Mending Ray -> the ray turned up and back down on herself: a shaft of light that heals her slowly. She can
  // still fight meanwhile (the friend ray holds her). k: a share of the friend ray's heal (12% / 16% over 4 s)
  mend: { k: 0.5, below: 0.75 },
  // Bard, War Song -> sung for himself alone (it fired only with two foes near): him alone, against one foe too
  warSong: { atk: [1.35, 1.4, 1.4], move3: 1.1, dur: 6 },
  // Bard, Encore -> an encore of his own: one of his own waiting abilities (not Encore) comes round. cut: the share
  // of its wait taken off (1 = ready at once); heal2: II heals him (the friend form heals the friend 10%)
  encore: { cut: 1, heal2: 0.05, minWait: 4 },
  // Dame, Challenge -> she shoves her foe clear of her instead of a friend clear of the fight, patches herself up and
  // calls it (III: all near) onto her. heal: a share of the friend heal (10% / 20%)
  challenge: { heal: 0.5, shove: 460, taunt: 3, below: 0.6 },
  // Griffon, Swoop -> he swoops on his own foe (one far off, or the one on him when he is hurt): the gust and the
  // landing whirl as ever. dmg: his swoop's blows are this much as hard
  swoop: { dmg: 0.85, far: 130, reach: 480, below: 0.75 },
  // Bulwark, Shield Wall -> with no one to cover he plants it for himself against one foe too (it waited for two),
  // and for less time
  shieldWall: { dur: [3, 4, 4], below: 0.8 },
  // Shaman, Spirit Link -> a thread to his foe: a share of every blow on him goes down the thread into it
  spiritLink: { share: 0.3, dur: [4, 4, 5], reach: 280 },
  // Cultist, Blood Pact -> a pact with himself: he alone bleeds and is bound, a little less strong
  bloodPact: { dealt: [1.2, 1.3, 1.3], above: 0.5 },
  // Enchantress, Sweetheart -> the kiss blown to herself: a foe that keeps hitting her falls for her (it waited for two
  // foes on her), for less time
  sweetheart: { dur: [4, 6, 6], heal2: 0.1 },
  // Valkyrie, Valkyrie's Call -> her own last stand: once a room, when she would go down with no friend left to call
  // for, she is brought back to her feet in the same burst of light (the call must be ready). III: then flies clear.
  valkyrieCall: { hp: [0.2, 0.3, 0.3], invuln: 1.2 },
  // Valkyrie, Spear of the Sky -> flown through her own foe and on past it, landing steeled herself (a smaller shield,
  // no haste)
  spearThrow: { ward: [16, 16, 26], past: 70, near: 90, far: 360 },
  // Valkyrie, Sky Dive -> dives on her own foe when it keeps off her, near..reach away (it waited for two foes on
  // someone). dmg: the burst's strength; invuln: untouchable while up (the friend form's 0.9 s made a 1v1 a stand-off)
  skyDive: { dmg: 0.85, near: 100, reach: 300, invuln: 0.5 },
  // Valkyrie, Light of Valhalla (trait) -> alone, a smaller glow under her that heals only her, slowly (with a friend
  // near: 0.9% a second each)
  valhalla: { rate: 0.004 },
  // Old Guard, Last Stand (trait) -> alone he is already the last one standing: once a room, when he first drops
  // under `below`, the lighter Last Stand (as a friend's): dur s, hasted, abilities half recharged
  lastStand: { below: 0.4, dur: 6, haste: 1.25, cd: 0.5 },
};

// No real friend of u's within reach: the solo form goes.
const realFriend = (o) => !o.summon && !(o.def && (o.def.cargo || o.def.rig)) && !o.partOf;
export function alone(w, u, reach = SOLO.reach) {
  if (!SOLO.on) return false;
  for (const o of allies(w, u)) if (realFriend(o) && dist(u.x, u.y, o.x, o.y) < reach) return false;
  return true;
}
const tierOf = (u, id) => (u.kit && u.kit.tiers[id]) || 0;
const T3 = (a, tier) => a[Math.max(0, Math.min(2, tier - 1))];
// a solo form's blows this much as hard (a hook on the hero for the ability's length; what the ability makes counts as
// it, stats.js CUR.ab, through fxtag.js)
function scaled(w, u, id, k, dur) { if (k === 1) return; onUnit(w, u, 'soloDmg-' + id, dur, { dealt(w2, u2, t, amt) { return CUR.ab === id ? amt * k : amt; } }); }
// the light that would go to a friend comes down on the hero instead (fx-solo.js 'soloShaft')
const shaft = (w, u, col, max, ab) => k2(w, { draw: 'soloShaft', unit: u, x: u.x, y: u.y, r: u.vr, col, max, ab });
export const SOLO_CASTS = {}, SOLO_LOG = []; // how often each solo form went, and the last few with their time (tools/solo20 reads them)
const counted = (id, w) => { SOLO_CASTS[id] = (SOLO_CASTS[id] || 0) + 1; SOLO_LOG.push({ id, t: w ? w.time : 0 }); if (SOLO_LOG.length > 64) SOLO_LOG.shift(); };

// ---------------------------------------------------------------- the solo forms of the abilities
// score(w, u, t, tier) and use(w, u, t, tier, use0) like a kit's (use0: the friend form's use, for those that reuse it).
// always: when alone, the solo form is used even where the friend form's own score would have gone (it took the hero
// itself as its friend): the alone strength is the solo one.
const FORMS = {
  guard: {
    score: (w, u) => (hpRatio(u) < SOLO.guard.below && beset(w, u) ? 0.6 : 0),
    use(w, u, t, tier) {
      const S = SOLO.guard; cast(u, 'ability', 0.3);
      const d = T3(S.dur, tier); addBuff(u, { id: 'guardStance', dur: d, taken: T3(S.taken, tier), border: '#F2C14E' });
      u.guardOf = u; u.guardOfT = d; // (fxkit.js 'guard' draws the shield over the one guarded: him)
    },
  },
  mend: {
    score: (w, u) => (!(u.regenT > 0) && hpRatio(u) < SOLO.mend.below ? 1.05 - hpRatio(u) : 0),
    use(w, u, t, tier) {
      const pct = (tier >= 2 ? 0.16 : 0.12) * SOLO.mend.k; cast(u, 'cast', 0.4);
      u.regenT = 4; u.regenRate = u.maxHp * pct / 4; u.regenSrc = u; u.regenAb = 'mend';
      shaft(w, u, '#9BE07A', 4, 'mend');
      let p = 0; timer(u, 'soloMend', 4, (dt) => { p -= dt; if (p > 0 || !alive(u)) return; p = 0.25; u.mendGlow = w.time + 0.3; const a = Math.random() * TAU, d = u.vr * (1 + 0.25 * Math.random());
        w.particles.push({ x: u.x + Math.cos(a) * d, y: u.y + Math.sin(a) * d * 0.8, vx: 0, vy: 0, rise: 40, up: 0, life: 0.7, max: 0.7, size: 4.5, color: '#9BE07A', shape: 'plus' }); });
    },
  },
  warSong: {
    always: true,
    score: (w, u) => (foesNear(w, u, u.x, u.y, 320).length >= 1 && !u.buffs.some((b) => b.id === 'warSong') ? 0.55 : 0),
    use(w, u, t, tier) {
      const S = SOLO.warSong; cast(u, 'cast', 0.6);
      addBuff(u, { id: 'warSong', dur: S.dur, atkSpeed: T3(S.atk, tier), move: tier >= 3 ? S.move3 : 1, glow: '#FFD27A' }); puff(w, u.x, u.y, '#FFD27A', 6, 70, 4, 0.5);
    },
  },
  encore: {
    score(w, u) { return encoreSelf(w, u) && foesNear(w, u, u.x, u.y, 320).length ? 0.6 : 0; },
    use(w, u, t, tier) {
      const id = encoreSelf(w, u) || Object.keys(u.kit.cd).filter((k) => k !== 'encore').sort((p, q) => u.kit.cd[q] - u.kit.cd[p])[0]; cast(u, 'cast', 0.5);
      if (id) u.kit.cd[id] = Math.max(0, u.kit.cd[id] * (1 - SOLO.encore.cut));
      if (tier >= 2) heal(w, u, u.maxHp * SOLO.encore.heal2, u);
      shaft(w, u, '#FFE7A0', 0.8, 'encore'); puff(w, u.x, u.y, '#FFD27A', 8, 80, 4, 0.5);
    },
  },
  challenge: {
    score: (w, u, t) => (hpRatio(u) < SOLO.challenge.below && beset(w, u) && foesNear(w, u, u.x, u.y, u.r + 90).length ? 0.75 : 0),
    use(w, u, t, tier) {
      const S = SOLO.challenge, f = foesNear(w, u, u.x, u.y, u.r + 120).sort((p, q) => dist(u.x, u.y, p.x, p.y) - dist(u.x, u.y, q.x, q.y))[0]; if (!f) return;
      const a = ang(u, f), x1 = clamp(u.x + Math.cos(a) * 16, u.r, w.W - u.r), y1 = clamp(u.y + Math.sin(a) * 16, u.r, w.H - u.r);
      u.facing = a; setAnim(u, 'ability', 0.45); if (tier >= 3) haste(w, u, 4, 1.3);
      k2(w, { draw: 'streak', unit: u, x: u.x, y: u.y, a, max: 0.4, col: '#C8453D' });
      u.act = { type: 'leap', t: 0.16, max: 0.16, x0: u.x, y0: u.y, x1, y1, land: () => {
        if (alive(f)) { shove(f, a, S.shove); k2(w, { draw: 'shoveAway', x: f.x, y: f.y, a, max: 0.5, ab: 'challenge' }); }
        heal(w, u, u.maxHp * (tier >= 2 ? 0.2 : 0.1) * S.heal, u); k2(w, { draw: 'rally', unit: u, x: u.x, y: u.y, r: u.vr, max: 0.8 });
        for (const e of tier >= 3 ? foesNear(w, u, u.x, u.y, 200) : alive(f) ? [f] : []) taunt(w, e, u, S.taunt);
        puff(w, u.x, u.y, '#E9DDC2', 8, 90, 5, 0.4);
      } };
    },
  },
  swoop: {
    score(w, u, t) {
      const S = SOLO.swoop; if (!t || !alive(t)) return 0; const d = dist(u.x, u.y, t.x, t.y);
      if (d > S.reach || !lineClear(w, u.x, u.y, t.x, t.y, u.r)) return 0;
      return d > S.far ? 0.65 : hpRatio(u) < S.below && beset(w, u) ? 0.7 : 0;
    },
    use(w, u, t, tier, use0) { scaled(w, u, 'swoop', SOLO.swoop.dmg, 1.4); use0(w, u, t, tier); }, // (with no friend its use goes to the foe: the friend form's own fallback)
  },
  shieldWall: {
    score: (w, u) => (attackers(w, u).filter((e) => e.def.role !== 'ranged' && dist(u.x, u.y, e.x, e.y) < u.r + e.r + 90).length >= 1 && hpRatio(u) < SOLO.shieldWall.below ? 0.6 : 0), // (a fighter on him: planted against a shooter he was only kited)
    use(w, u, t, tier, use0) {
      use0(w, u, t, tier); const d = T3(SOLO.shieldWall.dur, tier);
      const b = u.buffs.find((x) => x.id === 'shieldWall'); if (b) b.t = Math.min(b.t, d);
      const tm = (u.k2 || []).find((x) => x.id === 'shieldWall'); if (tm) tm.t = Math.min(tm.t, d);
      for (const f of w.fx) if (f.draw === 'shieldWall' && f.unit === u && f.max - f.t > d) f.max = f.t + d;
    },
  },
  spiritLink: {
    score: (w, u, t) => (t && alive(t) && !t.fixed && dist(u.x, u.y, t.x, t.y) < SOLO.spiritLink.reach && attackers(w, u).length >= 1 && !hookOn(u, 'soloLink') ? 0.55 : 0),
    use(w, u, t, tier) {
      if (!t) return; const S = SOLO.spiritLink, dur = T3(S.dur, tier), foe = t; cast(u, 'cast', 0.5);
      const f = k2(w, { draw: 'links', group: [u, foe], from: u, x: u.x, y: u.y, max: dur, ab: 'spiritLink', pulses: [] });
      k2(w, { draw: 'linkBind', unit: foe, x: foe.x, y: foe.y, r: foe.vr, from: u, max: 0.6 });
      onUnit(w, u, 'soloLink', dur, { taken(w2, u2, src, amt, o) {
        if (o.dot || o.proc || o.soloLink || amt <= 0 || !alive(foe) || u2.soloLinking) return amt; // (round 20b, lane herobal20: soloLinking: a blow sent back up the thread (another redirect on the foe) no longer goes round for ever)
        const s = amt * S.share; u2.soloLinking = true; try { hurt(w2, foe, s, u2, { noDodge: true, proc: true, soloLink: true, knock: 0, omni: true, ab: 'spiritLink' }); } finally { u2.soloLinking = false; }
        if (!(u2.linkPulseT > w2.time)) { u2.linkPulseT = w2.time + 0.2; f.pulses = [...(f.pulses || []).filter((q) => w2.time - q.t < 0.6), { from: u2, t: w2.time }]; }
        return amt - s;
      } }, () => { f.max = Math.min(f.max, f.t + 0.2); });
    },
  },
  bloodPact: {
    score: (w, u) => (hpRatio(u) > SOLO.bloodPact.above && foesNear(w, u, u.x, u.y, 260).length >= 1 ? 0.6 : 0),
    use(w, u, t, tier, use0) {
      use0(w, u, t, tier); // (alone it binds him only: [u, ...friendsNear] is him)
      const b = u.buffs.find((x) => x.id === 'bloodPact'); if (b) { const k = T3(SOLO.bloodPact.dealt, tier); b.dealt = k; b.atkSpeed = 1 + (k - 1) * 0.8; }
    },
  },
  sweetheart: {
    score: (w, u) => (attackers(w, u).length >= 1 && !u.buffs.some((b) => b.id === 'beloved') ? 0.6 : 0),
    use(w, u, t, tier) {
      const S = SOLO.sweetheart; cast(u, 'cast', 0.45);
      addBuff(u, { id: 'beloved', dur: T3(S.dur, tier), charmBack: 16 }); // (sim.js hurt: a blow on her charms the striker towards her)
      if (tier >= 2) heal(w, u, u.maxHp * S.heal2, u);
      fx(w, { type: 'statusBurst', kind: 'kissTo', from: u, unit: u, x: u.x, y: u.y - u.vr - 30, x2: u.x, y2: u.y, max: 0.5 }); // (fx-status.js: the kiss drops onto her)
    },
  },
  spearThrow: {
    score(w, u, t) {
      const S = SOLO.spearThrow; if (!t || !alive(t) || t.fixed) return 0; const d = dist(u.x, u.y, t.x, t.y);
      if (d < S.near || d > S.far || !lineClear(w, u.x, u.y, t.x, t.y, u.r)) return 0;
      return hpRatio(u) < 0.6 && beset(w, u) ? 0.7 : 0.55;
    },
    use(w, u, t, tier) {
      if (!t) return; const S = SOLO.spearThrow, b = ang(u, t);
      // through the foe and on past it: as far again as its body, and S.past (kept inside the room)
      let L = dist(u.x, u.y, t.x, t.y) + t.r + u.r + S.past;
      const room = (x, y) => x > u.r && y > u.r && x < w.W - u.r && y < w.H - u.r;
      while (L > 40 && !(room(u.x + Math.cos(b) * L, u.y + Math.sin(b) * L) && lineClear(w, u.x, u.y, u.x + Math.cos(b) * L, u.y + Math.sin(b) * L, u.r))) L -= 20;
      u.facing = b;
      dash(w, u, 'drawCut', { a: b, len: L, lance: true, tell: 0.14, burst: clamp(L / 2200, 0.1, 0.2), hold: 0.16, recover: 0.16, ghost: '#E8D49A', col: ['#FFE7A0', '#FFFBEA'], dmg: dmgOf(u, 1.0), hit: { knock: 220, shock: tier >= 2 ? 30 : 0, ab: 'spearThrow' },
        arrive: () => { if (alive(u)) { cleanse(u); ward(w, u, T3(S.ward, tier), 5); k2(w, { draw: 'rally', unit: u, x: u.x, y: u.y, r: u.vr, max: 0.9 }); } } });
      u.invulnT = Math.max(u.invulnT, 0.4);
    },
  },
  skyDive: {
    always: true,
    score: (w, u, t) => { const S = SOLO.skyDive; if (!t || !alive(t) || t.fixed) return 0; const d = dist(u.x, u.y, t.x, t.y) - u.r - t.r; return d > S.near && d < S.reach ? 0.6 : 0; },
    use(w, u, t, tier) {
      if (!t) return; scaled(w, u, 'skyDive', SOLO.skyDive.dmg, 1.4);
      // (the friend form's dive, kits2.js skyDive, onto her own foe: she comes down beside it)
      const b = angleTo(t.x, t.y, u.x, u.y), x1 = clamp(t.x + Math.cos(b) * (t.r + u.r), u.r, w.W - u.r), y1 = clamp(t.y + Math.sin(b) * (t.r + u.r), u.r, w.H - u.r);
      cast(u, 'ability', 0.9); k2(w, { draw: 'wings', unit: u, x: u.x, y: u.y, r: u.r, max: 0.95, flap: true }); u.invulnT = Math.max(u.invulnT, SOLO.skyDive.invuln);
      u.act = { type: 'ride', t: 0.95, max: 0.95 }; u.flyT = 0.85; const x0 = u.x, y0 = u.y, t0 = w.time;
      timer(u, 'skyDive', 0.9, () => { const k = (w.time - t0) / 0.9; u.hop = Math.sin(Math.min(1, k * 1.6) * Math.PI / 2) * 80 * (k < 0.75 ? 1 : (1 - k) / 0.25); const q = clamp((k - 0.3) / 0.7, 0, 1); u.x = x0 + (x1 - x0) * q; u.y = y0 + (y1 - y0) * q; u.vx = u.vy = 0; },
        () => { u.hop = 0; if (u.act && u.act.type === 'ride') u.act = null; w.shake = Math.max(w.shake, 7);
          k2(w, { draw: 'radiantBurst', x: u.x, y: u.y, r: 110, max: 0.6 });
          for (const e of foesNear(w, u, u.x, u.y, 110)) hurt(w, e, dmgOf(u, 1.6), u, { knock: 240, kAngle: ang(u, e), noDodge: true, radiance: 35, stagger: tier >= 2 ? 45 : 0, ab: 'skyDive' });
          if (tier >= 3) heal(w, u, u.maxHp * 0.15, u); });
    },
  },
};
const hookOn = (u, id) => !!(u.h2 && u.h2.some((h) => h.id === id));
// Encore alone: his own ability, not Encore, that he would use now and is waiting more than minWait s (longest first)
function encoreSelf(w, u) {
  let b = null; const k = u.kit; if (!k) return null;
  for (const [id, c] of Object.entries(k.cd)) if (id !== 'encore' && k.tiers[id] && c > SOLO.encore.minWait && (!b || c > k.cd[b]) && wantedNow(w, u, id)) b = id;
  return b;
}

// Valkyrie's Call alone: a hook on her (kits.js refreshKit takes an ability's hook once it is bought). Once a room, the
// call ready, no friend standing or fallen anywhere in the room: she would go down, and instead is brought back up.
const CALL_HOOK = {
  downed(w, u, src) {
    const k = u.kit, tier = tierOf(u, 'valkyrieCall'); if (!SOLO.on || SOLO.off.has('valkyrieCall') || !tier || k.callW === w || (k.cd.valkyrieCall || 0) > 0) return false;
    if (allies(w, u).some(realFriend) || w.units.some((a) => a !== u && a.team === u.team && a.downed && !a.dead && !a.summon)) return false;
    k.callW = w; counted('valkyrieCall', w); const S = SOLO.valkyrieCall;
    CUR.ab = 'valkyrieCall'; // (what follows counts as the call)
    try {
      cleanse(u); u.hp = Math.max(1, u.maxHp * T3(S.hp, tier)); u.invulnT = Math.max(u.invulnT || 0, S.invuln); k.cd.valkyrieCall = 36;
      setAnim(u, 'ability', 0.7); w.shake = Math.max(w.shake, 5);
      fx(w, { type: 'pillar', x: u.x, y: u.y, r: 34, kind: 'holy', max: 0.6, ab: 'valkyrieCall' });
      shaft(w, u, '#FFE7A0', 1.1, 'valkyrieCall');
      k2(w, { draw: 'wings', unit: u, x: u.x, y: u.y, r: u.r, max: 0.7, flap: true });
      k2(w, { draw: 'radiantBurst', x: u.x, y: u.y, r: 140, max: 0.6 });
      k2(w, { draw: 'rally', unit: u, x: u.x, y: u.y, r: u.vr, max: 1, ab: 'valkyrieCall' });
      for (const e of foesNear(w, u, u.x, u.y, 140)) hurt(w, e, dmgOf(u, 0.8), u, { knock: 380, kAngle: ang(u, e), noDodge: true, radiance: 40, ab: 'valkyrieCall' });
      textU(w, u.x, u.y, u.r + 14, 'RISE', '#FFE7A0', 1.1);
    } finally { CUR.ab = null; }
    if (tier >= 3) after(u, 0.3, () => { if (!alive(u)) return; let ax = 0, ay = 0; for (const e of opponents(w, u)) if (dist(e.x, e.y, u.x, u.y) < 320) { ax += u.x - e.x; ay += u.y - e.y; }
      const b = Math.hypot(ax, ay) > 1 ? Math.atan2(ay, ax) : u.facing + Math.PI, sx = clamp(u.x + Math.cos(b) * 190, u.r, w.W - u.r), sy = clamp(u.y + Math.sin(b) * 190, u.r, w.H - u.r);
      k2(w, { draw: 'wings', unit: u, x: u.x, y: u.y, r: u.r, max: 0.6, flap: true }); u.flyT = 0.5; u.act = { type: 'leap', t: 0.5, max: 0.5, x0: u.x, y0: u.y, x1: sx, y1: sy }; });
    return true;
  },
};

// ---------------------------------------------------------------- the traits
function soloValhalla(T) {
  const tick0 = T.tick;
  T.tick = function (w, u, dt) {
    tick0.call(this, w, u, dt);
    const k = u.kit, on = !k.glowOn && !SOLO.off.has('valhalla') && alone(w, u); k.soloGlow = on;
    if (k.soloGlowW !== w) { k.soloGlowW = w; k2(w, { draw: 'soloGlow', unit: u, x: u.x, y: u.y, r: 62, max: 1e9 }); }
    if (on && alive(u) && opponents(w, u).length) heal(w, u, u.maxHp * SOLO.valhalla.rate * dt, u);
  };
}
function soloLastStand(T) {
  const tick0 = T.tick;
  T.tick = function (w, u, dt) {
    tick0.call(this, w, u, dt);
    const k = u.kit, S = SOLO.lastStand;
    if (SOLO.off.has('lastStand') || k.lastW === w || !alive(u) || hpRatio(u) >= S.below || !opponents(w, u).length || !alone(w, u, 1e9)) return;
    if (w.units.some((a) => a !== u && a.team === u.team && a.downed && !a.dead && !a.summon)) return;
    k.lastW = w; counted('lastStand', w);
    addBuff(u, { id: 'unstoppable', dur: S.dur, statusImmune: true, knockImmune: true, glow: '#FFE7A0' });
    haste(w, u, S.dur, S.haste);
    for (const c in k.cd) k.cd[c] *= S.cd;
    cleanse(u); setAnim(u, 'ability', 0.6); w.shake = Math.max(w.shake, 4);
    textU(w, u.x, u.y, u.r + 14, 'LAST STAND', '#FFE7A0', 1.3);
    k2(w, { draw: 'rally', unit: u, x: u.x, y: u.y, r: u.vr, max: 1.2 });
    k2(w, { draw: 'lastStand', unit: u, x: u.x, y: u.y, r: u.vr, max: 1.1, big: false });
  };
}

export function applySolo(ABILITIES, TRAITS) {
  for (const [id, F] of Object.entries(FORMS)) {
    const A = ABILITIES[id]; if (!A || A.solo) continue;
    const s0 = A.score, u0 = A.use;
    const solo = (w, u) => !SOLO.off.has(id) && alone(w, u, F.reach || SOLO.reach);
    A.score = function (w, u, t, tier) {
      if (!solo(w, u)) return s0.call(this, w, u, t, tier);
      if (F.always) return F.score(w, u, t, tier);
      const s = s0.call(this, w, u, t, tier); return s > 0 ? s : F.score(w, u, t, tier);
    };
    A.use = function (w, u, t, tier) {
      if (solo(w, u) && (F.always || !(s0.call(this, w, u, t, tier) > 0))) { counted(id, w); u.kit.soloAt = w.time; return F.use(w, u, t, tier, (...a) => u0.apply(this, a)); }
      return u0.call(this, w, u, t, tier);
    };
    A.solo = F;
  }
  const C = ABILITIES.valkyrieCall;
  if (C && !C.hook) C.hook = CALL_HOOK;
  if (TRAITS.valhalla && !TRAITS.valhalla.solo) { soloValhalla(TRAITS.valhalla); TRAITS.valhalla.solo = true; }
  if (TRAITS.lastStand && !TRAITS.lastStand.solo) { soloLastStand(TRAITS.lastStand); TRAITS.lastStand.solo = true; }
}
