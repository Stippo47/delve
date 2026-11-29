// Round 20, lane tourney20: one fight in battle mode (js/battle.js), measured. Measurement only: nothing in js/ changes.
// Uses only battle.js (newBattle, updateBattle, callBattle, summarizeBattle), heroes.js and the null-guarded
// stats.js AUDIT hook, so it runs on any version of the game since round 17.
//
// fight(spec) where spec = {
//   a, b: stacks [{ k, n, tier (heroes: 0-3), rank (foes: 0 plain | 1 elite | 2 major) }]   Blue (a), Red (b)
//   seed, arena ('crypt'), size ('l'), scaled (true: a foe is as strong as on its own dungeon's first floor)
//   hpMul: { a, b }   the test's own dummy setting: that side's starting units get x health (a foe that must not die
//                     before the thing being measured happens). Damage, speed and everything else stay the game's.
//   endless: 'b'      the test's dummy setting: that side's starting units get 5x health and are healed back to full
//                     whenever they drop below half, so they are never finished (a survival test). Damage that goes
//                     by a share of health (poison's sickness, bleed) is the same share as in the game. Whatever
//                     they call up mid-fight is not refilled. Effects below half health (executes, fleeing) never happen.
//   cap: seconds      stop here (the side with more health left takes it, as the game's Leave button does)
//   stop: { s, st }   stop when a unit of that side's stack number st first goes down (a survival test needs no more)
//   sources: true     also split each hero's damage and healing by source (weapon, ab:<id>, pet, st:<status>...)
// } -> { w: 'a'|'b'|'draw', t, up (ran out of time or cap), hA, hB, lead (times the health lead changed hands),
//        u: [{ s: side, st: its stack's index in spec[s], k, dmg, taken, heal, healIn, down (first time it went down, or null), stand (seconds standing),
//              dead (when it died for good, or null), casts: { ab: n }, src?, hsrc? }]  (the units each side started with)
globalThis.location = globalThis.location || { search: '?x' };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { readFileSync } from 'node:fs';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
const B = await imp('js/battle.js');
const { setSeed } = await imp('js/util.js');
const { freshSave } = await imp('js/save.js');
const H = await imp('js/heroes.js');
const ST = await imp('js/stats.js');
export const { HEROES, HERO_IDS, ROLE_TUNE } = H;
export const DEFS = (await imp('js/units.js')).DEFS;
export const ABILITIES = (await imp('js/kits.js')).ABILITIES || {};
export const homeOf = B.homeOf;
export function version() { try { return /VERSION = '([^']+)'/.exec(readFileSync(resolve(ROOT, 'sw.js'), 'utf8'))[1]; } catch { return '?'; } }
const DT = 1 / 60;
const SAVE = freshSave(); SAVE.cheat = true;
const ownerOf = ST.ownerOf || ((u) => { let o = u; for (let i = 0; i < 5 && o; i++) { if (o.summonBy) o = o.summonBy; else if (o.ghostOf) o = o.ghostOf; else break; } return o; });
const sideTeam = (u) => u.trueTeam || u.team;

let CUR = null; // the fight being watched
if (ST.AUDIT) ST.AUDIT.on = (ev, w, u, src, amt, o) => {
  const C = CUR; if (!C) return;
  if (ev === 'cast') { const m = u && C.of.get(u); if (m) m.casts[o.ab] = (m.casts[o.ab] || 0) + 1; return; }
  if (ev !== 'hurt' && ev !== 'heal') return;
  const tgt = u && C.of.get(u);
  if (ev === 'hurt') {
    if (src && u && sideTeam(src) === sideTeam(u)) return; // (friendly fire isn't work)
    if (tgt) tgt.taken += amt;
  } else if (tgt) tgt.healIn += amt;
  if (!src) return;
  const root = ownerOf(src), m = root && C.of.get(root); if (!m) return;
  if (ev === 'hurt') m.dmg += amt; else m.heal += amt;
  if (C.sources && ST.sourceOf) { const s = ST.sourceOf(src, root, o || {}), box = ev === 'hurt' ? (m.src || (m.src = {})) : (m.hsrc || (m.hsrc = {})); box[s] = (box[s] || 0) + amt; }
};

const healthOf = (run, side) => { let hp = 0, max = 0; for (const u of run.sides[side]) { max += u.maxHp; if (!u.dead && !u.downed && !(u.def && u.def.trap)) hp += Math.max(0, u.hp); } return max ? hp / max : 0; };

export function fight(spec) {
  setSeed(spec.seed >>> 0);
  if (ST.AUDIT) ST.AUDIT.idFrom = 1;
  const run = B.newBattle(SAVE, { arena: spec.arena || 'crypt', size: spec.size || 'l', scaled: spec.scaled !== false, a: spec.a, b: spec.b });
  const of = new Map(), rows = [];
  for (const s of ['a', 'b']) {
   // which stack each unit came from: the line-up sort is stable, so the first n of a key are its first stack's
   const left = spec[s].map((x) => x.n || 1);
   for (const u of run.sides[s]) {
    let st = spec[s].findIndex((x, i) => left[i] > 0 && B.keyOf(s, { k: x.k, rank: B.canRank(x.k) ? x.rank || 0 : 0, tier: B.isHero(x.k) && x.tier != null ? x.tier : null }) === u.bkey);
    if (st >= 0) left[st]--;
    const m = { s, st, k: u.kind, dmg: 0, taken: 0, heal: 0, healIn: 0, down: null, stand: 0, dead: null, casts: {} };
    of.set(u, m); rows.push([u, m]);
    const mul = (spec.hpMul && spec.hpMul[s]) || (spec.endless === s ? 5 : 0);
    if (mul && mul !== 1) { u.maxHp = Math.round(u.maxHp * mul); u.hp = u.maxHp; }
   }
  }
  CUR = { of, sources: !!spec.sources };
  const cap = Math.min(spec.cap || 240, 240), refill = spec.endless || null;
  let lead = 0, lastLead = 0, nextLook = 1;
  try {
    while (run.phase === 'fight' && run.t < cap) {
      B.updateBattle(run, DT);
      if (refill) for (const u of run.sides[refill]) if (!u.dead && !u.downed && u.hp < u.maxHp * 0.5) u.hp = u.maxHp;
      for (const [u, m] of rows) {
        const up = !u.dead && !u.downed;
        if (up) m.stand += DT; else if (m.down == null) m.down = run.t;
        if (u.dead && m.dead == null) m.dead = run.t;
      }
      if (run.t >= nextLook) { nextLook += 0.5; const d = healthOf(run, 'a') - healthOf(run, 'b'); const L = d > 0.05 ? 1 : d < -0.05 ? -1 : 0; if (L && lastLead && L !== lastLead) lead++; if (L) lastLead = L; }
      if (spec.stop && rows.some(([, m]) => m.s === spec.stop.s && m.st === spec.stop.st && m.down != null)) break;
    }
    if (run.phase === 'fight') B.callBattle(run);
  } finally { CUR = null; }
  const S = run.summary || B.summarizeBattle(run);
  const out = { w: S.winner, t: +run.t.toFixed(2), up: S.timeUp ? 1 : 0, hA: +healthOf(run, 'a').toFixed(3), hB: +healthOf(run, 'b').toFixed(3), lead,
    u: rows.map(([, m]) => { for (const k of ['dmg', 'taken', 'heal', 'healIn', 'stand']) m[k] = Math.round(m[k] * 10) / 10; if (m.src) for (const k in m.src) m.src[k] = Math.round(m.src[k]); if (m.hsrc) for (const k in m.hsrc) m.hsrc[k] = Math.round(m.hsrc[k]); return m; }) };
  return out;
}

// A small stable hash for seeds, so a re-run on another version plays the same draws.
export function seedOf(...parts) { let h = 2166136261; for (const c of parts.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
