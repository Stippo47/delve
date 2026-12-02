// Round 24 (lane abil24): the stricter look at every hero ability's Book preview, every tier. The designer: "make the
// dummies actually attack with attacks. Not just omnipotent damage from nowhere. Projectiles are projectiles."
// tools/preview-measure.mjs counts a blow as seen when whoever dealt it is a real fighter. That is not enough: a real
// orc across the yard that "strikes" a friend without a swing, or a shot that lands with nothing flying, still reads as
// damage from nowhere. This checks what the eye would:
//   far      a blow (not a shot, a zone, a status ticking) from a foe too far off to reach with its weapon
//   noSwing  a blow from a foe that wasn't swinging, winding up or acting (no attack seen)
//   noShot   a blow counted as a shot with no shot of its in the air near the one hit, or one that appeared on them
//   rangedMelee  a shooter's or caster's blow that wasn't its shot, a zone or a status
//   setLow   health lost with no blow behind it (set lower by the stage)
//   preSt    the hero or a friend starts with a status put on by no one in view (no foe there that carries it)
//   idle     a foe on the stage two seconds or more that never once attacked (no swing, no shot, no move of its own)
//   never    a loop where the ability never went off; forced: the stage had to cast it
//   offScreen the hero, or something the ability made, outside the yard after it went off
//   noReach  it went off but touched no one (heroes.js words for a self-only move aside)
//   node tools/abil24/check.mjs [--id ninja] [--v] [--loops 2] [--json out.json]
globalThis.location = { search: '?x' };
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const PS = await import('../../js/preview-sim.js');
const M = await import('../preview-measure.mjs');
const { AUDIT, newStats, ownerOf } = await import('../../js/stats.js');
const { HEROES } = await import('../../js/heroes.js');
const { DEFS } = await import('../../js/units.js');
const { setSeed } = await import('../../js/util.js');
const DT = 1 / 30, LOOPS = +opt('loops', 2);
const ZONE = (o) => o.dot || o.zone || o.explosion || o.gas || o.slam || o.guarded || o.hexTurned || o.proc || o.stk || o.burst;
const STATUS_GIVER = (d, k) => !!(d && (d[k] || (k === 'chill' && d.chill) || (k === 'poison' && d.poison) || (k === 'burn' && d.burn)));

export function checkAbility(id, ab, tier, loops = LOOPS) {
  setSeed(11);
  const S = M.steadyStage({ t: 'hero', id, move: ab, tier });
  const W = PS.HERO_W, H = PS.HERO_H;
  const rec = []; let cur = null;
  const newLoop = () => {
    cur = { flags: {}, why: [], cast: null, forced: false, reached: false, foeSeen: new Map(), births: new Map() };
    rec.push(cur);
    // a status the hero or a friend starts with: is there a foe in view whose blows carry it?
    for (const o of S.w.units) if (o.team === S.hero.team && !o.summon) for (const k in o.st) if (o.st[k] > 5) {
      const giver = S.w.units.some((e) => e.team !== o.team && STATUS_GIVER(e.def, k));
      if (!giver) flag('preSt', (o === S.hero ? 'hero' : o.kind) + ' starts ' + k);
    }
  };
  const flag = (k, why) => { cur.flags[k] = (cur.flags[k] || 0) + 1; if (cur.why.length < 6 && !cur.why.includes(k + ': ' + why)) cur.why.push(k + ': ' + why); };
  const keys = new Set(); let pend = [];
  const heroSide = (u) => S.hero && u && u.team === S.hero.team && !u.partOf;
  const recent = (e) => !!(e.anim || e.act || (e.lastAttackT != null && S.w.time - e.lastAttackT < 2) || e.dashT > 0 || e.chargeT > 0 || Math.hypot(e.vx || 0, e.vy || 0) > 200);
  newLoop();
  AUDIT.on = (ev, w, u, src, amt, o = {}) => {
    if (w && w !== S.w) return;
    // what each foe did: a swing, a shot, a move of its own
    if (src && src.team !== S.hero.team && ev === 'dealt') cur.foeSeen.set(src, true);
    if (u && u.team !== S.hero.team && (ev === 'swing' || ev === 'cast' || ev === 'abRun')) cur.foeSeen.set(u, true);
    if (ev === 'abRun' && u === S.hero && o.ab === ab && cur.cast == null) cur.cast = S.t;
    if ((ev === 'hurt' || ev === 'status') && u && u.team !== S.hero.team && ownerOf(src || o.by) === S.hero && cur.cast != null) cur.reached = true;
    if ((ev === 'heal' || ev === 'buff' || ev === 'hook') && cur.cast != null && S.t - cur.cast < 4) cur.reached = true;
    // the hero's side hitting a foe: is there anything to see at the one hit (a shot by it, a mark, a zone, a body)?
    if (ev === 'dealt' && u && u.team !== S.hero.team && src && ownerOf(src) === S.hero && !o.dot && !o.proc && !o.stk) {
      const gap = Math.hypot(src.x - u.x, src.y - u.y) - (src.r || 0) - (u.r || 0);
      if (gap > ((src.def && src.def.range) || 30) + 45 && !(src.act && (src.act.dv || src.act.type === 'dash'))) {
        const near = (x, y, r = 0) => x != null && Math.hypot(x - u.x, y - u.y) < (u.r || 20) + r + 50;
        const seg = (f) => f.x1 != null && f.x2 != null && (() => { const vx = f.x2 - f.x1, vy = f.y2 - f.y1, L = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((u.x - f.x1) * vx + (u.y - f.y1) * vy) / L)); return Math.hypot(f.x1 + vx * t - u.x, f.y1 + vy * t - u.y) < (u.r || 20) + (f.hw || 10) + 40; })();
        const any = [...S.w.fx, ...S.w.hazards, ...S.w.danger, ...S.w.telegraphs, ...S.w.projectiles, ...S.w.particles.slice(-80)].some((f) => near(f.x, f.y, Math.min(f.r || 0, 200)) || seg(f) || (f.unit && near(f.unit.x, f.unit.y)) || (f.to && near(f.to.x, f.to.y)) || (f.t2 && near(f.t2.x, f.t2.y)) || (f.pts && f.pts.some((q) => near(q.x, q.y))))
          || S.w.units.some((v) => v !== u && v.team === S.hero.team && Math.hypot(v.x - u.x, v.y - u.y) < (v.r || 20) + (u.r || 20) + 50);
        if (!any) flag('heroUnseen', src.kind + '->' + u.kind + ' ' + Math.round(gap) + ' off ' + Object.keys(o).filter((x) => o[x] && x !== 'kAngle').slice(0, 5).join('/'));
      }
    }
    if (!['dealt', 'dodge'].includes(ev) || !heroSide(u) || u.summon) return; // (dealt: before the one struck's own hooks run, which can move it: Substitution's log)
    const key = u.id + ':' + (src ? src.id : 'x') + ':' + S.t.toFixed(3); if (keys.has(key)) return; keys.add(key);
    if (!src || src.team === u.team || src === u) return; // physics (measured by preview-measure), its own side, itself
    if (ZONE(o)) return;
    const who = (u === S.hero ? 'hero' : u.kind) + '<-' + src.kind;
    const gap = Math.hypot(src.x - u.x, src.y - u.y) - (src.r || 0) - (u.r || 0);
    if (o.shot) {
      // its shot: in the air beside the one it hit, having come from somewhere
      const ps = S.w.projectiles.filter((p) => p.owner === src || (p.owner && ownerOf(p.owner) === ownerOf(src)));
      const near = ps.filter((p) => Math.hypot(p.x - u.x, p.y - u.y) < (u.r || 20) + (p.r || 6) + 40);
      if (!near.length && gap > 60) flag('noShot', who + ' (' + Math.round(gap) + ' off, nothing flying)');
      else for (const p of near) { const b = cur.births.get(p); if (b && Math.hypot(p.x - b.x, p.y - b.y) < 20 && gap > 80) flag('noShot', who + ' (appeared on it)'); }
      return;
    }
    const d = src.def || {};
    if (src.act && (src.act.dv || src.act.type === 'dash')) return; // a dash or a lunge: the blade travels with it (dashes.js sweeps it there in a frame or two)
    if ((d.role === 'ranged' || d.caster) && gap > 70) { flag('rangedMelee', who + ' ' + Math.round(gap) + ' off'); return; }
    const reach = (d.range || 30) + 45;
    if (gap > reach) flag('far', who + ' ' + Math.round(gap) + ' off (reach ' + (d.range || 30) + ') ' + ev + ' ' + Object.keys(o).filter((x) => o[x]).join('/') + ' t' + S.t.toFixed(2));
    else if (!recent(src)) pend.push([src, who]); // (checked once the step is done: tryAttack swings first and sets the swing's look after)
  };
  let loops0 = S.loops;
  const N = Math.ceil((loops + 0.1) * (S.loop + (S.hold || 0)) / DT) + 400; // (round 24, lead: + the hold)
  const t0s = new Map();
  try {
    for (let i = 0; i < N; i++) {
      if (S.loops !== loops0) {
        // the loop that ended: foes that never attacked
        for (const [e, t0] of t0s) if (!cur.foeSeen.get(e) && (e._gone ?? S.loop) - t0 - (e._cc || 0) >= 2) flag((e._moved || 0) < 50 ? 'stands' : 'walksOnly', e.kind + (e.spec && e.spec.hold ? ' (held)' : '') + (e._cc ? ' (held by the ability ' + e._cc.toFixed(1) + 's)' : '') + ' moved ' + Math.round(e._moved || 0));
        if (cur.cast == null) flag('never', '');
        if (cur.cast != null && !cur.reached) flag('noReach', '');
        if (S.forced && !S.byBrain) cur.forced = true;
        loops0 = S.loops; t0s.clear(); if (rec.length >= loops) break; newLoop();
      }
      if (!S.w.stats) S.w.stats = newStats([S.hero.kind]);
      for (const e of S.w.units) if (e.team !== S.hero.team && !e.summon && !e.partOf && !e.dead && !t0s.has(e)) { t0s.set(e, S.t); e._gone = null; e._la0 = e.lastAttackT; e._moved = 0; e._cc = 0; e._px = e.x; e._py = e.y; }
      const hp0 = new Map(S.w.units.filter((o) => heroSide(o) && !o.summon).map((o) => [o, o.hp])); const hurtSum = new Map(); let abRan = false;
      const prev = AUDIT.on; AUDIT.on = (ev, w, u, src, amt, o) => { if (ev === 'hurt' && u) hurtSum.set(u, (hurtSum.get(u) || 0) + amt); if (ev === 'abRun') abRan = true; prev(ev, w, u, src, amt, o); };
      const L = S.loops; S.step(DT); AUDIT.on = prev;
      if (S.loops !== L) { pend = []; continue; }
      for (const [e, who] of pend) if (!recent(e)) flag('noSwing', who); pend = [];
      if (cur.cast == null && S.castT != null) cur.cast = S.castT;
      for (const p of S.w.projectiles) if (!cur.births.has(p)) cur.births.set(p, { x: p.x - (p.vx || 0) * DT, y: p.y - (p.vy || 0) * DT });
      for (const e of t0s.keys()) { if (e._gone == null && (e.dead || e.downed || !S.w.units.includes(e))) e._gone = S.t; e._moved += Math.hypot(e.x - e._px, e.y - e._py); e._px = e.x; e._py = e.y; if (e.stunT > 0 || e.rootT > 0 || e.sleepT > 0 || e.frozenT > 0 || e.koT > 0 || e.fearT > 0 || e.pinT > 0) e._cc += DT; if (e.lastAttackT !== e._la0 || e.act || (e.anim && /swing|thrust|draw|cast|slam/.test(e.anim.kind || ''))) cur.foeSeen.set(e, true); if (S.w.projectiles.some((p) => p.owner === e)) cur.foeSeen.set(e, true); }
      if (!abRan) for (const [o, h] of hp0) if (S.w.units.includes(o) && !o.downed && o.maxHp && h - o.hp > (hurtSum.get(o) || 0) + o.maxHp * 0.02) flag('setLow', (o === S.hero ? 'hero' : o.kind));
      if (cur.cast != null && S.t - cur.cast < 3) {
        const h = S.hero; if (h.x < -6 || h.y < -6 || h.x > W + 6 || h.y > H + 6) flag('offScreen', 'hero at ' + Math.round(h.x) + ',' + Math.round(h.y));
        for (const f of [...S.w.fx, ...S.w.hazards, ...S.w.projectiles]) if (f.ab === ab && f.x != null && (f.x < -30 || f.y < -30 || f.x > W + 30 || f.y > H + 30) && !f._off) { f._off = 1; flag('offScreen', (f.type || f.kind || 'fx') + ' at ' + Math.round(f.x) + ',' + Math.round(f.y)); }
      }
    }
  } finally { AUDIT.on = null; }
  return rec;
}

if (import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  const t0 = Date.now(), by = {}, rows = [], all = {};
  let n = 0, flagged = 0;
  for (const id of Object.keys(HEROES)) { if (opt('id') && id !== opt('id')) continue; for (const a of HEROES[id].abilities) {
    const k = id + ':' + a.id; let any = false; const per = {};
    for (const tier of [1, 2, 3]) {
      let R; try { R = checkAbility(id, a.id, tier); } catch (e) { R = [{ flags: { threw: 1 }, why: [String(e.stack).split('\n').slice(0, 2).join(' | ')] }]; }
      n++;
      const f = {}; for (const r of R) for (const x in r.flags) f[x] = (f[x] || 0) + r.flags[x];
      if (R.every((r) => r.forced)) f.forced = 1;
      per[tier] = { f, why: [...new Set(R.flatMap((r) => r.why))] };
      for (const x in f) { (by[x] || (by[x] = new Set())).add(k); any = true; }
    }
    // the tiers: tools/preview-measure.mjs's comparison (the same loop at two tiers, or only where things went differs)
    try { const T = [1, 2, 3].map((t) => M.measureAbility(id, a.id, t)); const tr = T.map((x) => x[0].trace), sg = T.map((x) => JSON.stringify(x[0].sig));
      for (const [i, j] of [[0, 1], [1, 2]]) if (tr[i] === tr[j] || sg[i] === sg[j]) { per[j + 1].f.tierSame = 1; per[j + 1].why.push('tierSame: ' + ['I', 'II', 'III'][i] + (tr[i] === tr[j] ? '=' : '~') + ['I', 'II', 'III'][j] + ' (' + a.tiers[j] + ')'); (by.tierSame || (by.tierSame = new Set())).add(k); any = true; } } catch {}
    all[k] = per;
    if (any) { flagged++; rows.push(k.padEnd(30) + [1, 2, 3].map((t) => ['I', 'II', 'III'][t - 1] + ' ' + (Object.keys(per[t].f).join(',') || 'ok')).join('  |  ') + (args.includes('--v') ? '\n      ' + [...new Set([1, 2, 3].flatMap((t) => per[t].why))].slice(0, 6).join('\n      ') : '')); }
  } }
  for (const r of rows) console.log(r);
  console.log(`\n${Object.keys(all).length} abilities, ${n} previews (tiers I-III, ${LOOPS} loops each), ${((Date.now() - t0) / 1000).toFixed(1)}s; abilities flagged: ${flagged}`);
  for (const k of Object.keys(by).sort()) console.log(`  ${k.padEnd(12)} ${by[k].size}`);
  if (opt('json')) (await import('node:fs')).writeFileSync(opt('json'), JSON.stringify(all, null, 1));
}
