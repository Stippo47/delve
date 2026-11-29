// Round 20b, lane herobal20: the strength suite. One number per hero per tier: its win rate averaged over six formats,
// each played at tiers I, II and III (the same broad set at every tier):
//   duel   1v1 against every other hero (both at that tier)
//   duo    the hero + a Paladin against every other hero + a Paladin (all four at that tier)
//   group  alone against three-foe groups, one per dungeon (8), the foes' rank set per tier (GROUP_RANK)
//   swarm  alone against swarms of weak foes (5 swarms), the count and rank set per tier (SWARM_N, SWARM_RANK)
//   boss   alone against the 12 bosses at their own strength
//   roles  tools/tourney20's 14 role tests, the tested hero at that tier (partners stay tier III); each test read as
//          a relative score: the hero's percentile among all 60 (0 = last, 100 = first), averaged over the tests
// strength(tier) = (duel + duo + group + swarm + boss + roles) / 6, each format 0..100, every sub-situation in a format
// (each group, swarm, boss, test) weighted the same. Overall = the mean of the three tiers. See strength.mjs.
import { HERO_IDS, seedOf } from '../tourney20/lib.mjs';
import { TESTS, GROUPS, BOSSES } from '../tourney20/events.mjs';
const hero = (k, tier = 3) => ({ k, n: 1, tier });
export const TIERS = [1, 2, 3];
export const FORMATS = ['duel', 'duo', 'group', 'swarm', 'boss', 'roles'];
// set so the field's average sits near the middle at each tier (calibrated on 0.49.0: docs/herobal20.md)
export const GROUP_RANK = { 1: 0, 2: 1, 3: 2 };
export const SWARMS = {
  goblins: { name: 'goblins', k: 'goblin' },
  rats: { name: 'sewer rats', k: 'rat' },
  skeletons: { name: 'skeletons', k: 'rattler' },
  hellhounds: { name: 'hellhounds', k: 'hellhound' },
  scarabs: { name: 'scarabs', k: 'scarab' },
};
export const SWARM_N = { 1: 6, 2: 6, 3: 12 };
export const SWARM_RANK = { 1: 0, 2: 1, 3: 1 };
export { TESTS, GROUPS, BOSSES };

export function jobs({ quick = false, tiers = TIERS, only = null, heroes = HERO_IDS } = {}) {
  const J = [], want = (f) => !only || only.includes(f);
  for (const t of tiers) {
    const P = (f) => `t${t}:${f}`;
    if (want('duel')) { const n = quick ? 2 : 4;
      for (let i = 0; i < heroes.length; i++) for (let j = i + 1; j < heroes.length; j++) for (let s = 0; s < n; s++) {
        const [x, y] = s % 2 ? [heroes[j], heroes[i]] : [heroes[i], heroes[j]];
        J.push({ ev: P('duel'), key: `${x}|${y}`, s, spec: { a: [hero(x, t)], b: [hero(y, t)], seed: seedOf('hb-duel', t, heroes[i], heroes[j], s) } });
      } }
    if (want('duo')) { const n = quick ? 1 : 2;
      for (let i = 0; i < heroes.length; i++) for (let j = i + 1; j < heroes.length; j++) for (let s = 0; s < n; s++) {
        const flip = (seedOf(heroes[i], heroes[j]) + s) % 2; const [x, y] = flip ? [heroes[j], heroes[i]] : [heroes[i], heroes[j]];
        J.push({ ev: P('duo'), key: `${x}|${y}`, s, spec: { a: [hero(x, t), hero('paladin', t)], b: [hero(y, t), hero('paladin', t)], seed: seedOf('hb-duo', t, heroes[i], heroes[j], s) } });
      } }
    if (want('group')) for (const [g, G] of Object.entries(GROUPS)) { const b = G.b.map((x) => ({ ...x, rank: GROUP_RANK[t] }));
      for (const h of heroes) for (let s = 0; s < (quick ? 2 : 4); s++) J.push({ ev: P('group'), key: `${h}|${g}`, s, spec: { a: [hero(h, t)], b, seed: seedOf('hb-group', t, g, s) } }); }
    if (want('swarm')) for (const [g, G] of Object.entries(SWARMS)) { const b = [{ k: G.k, n: SWARM_N[t], rank: SWARM_RANK[t] }];
      for (const h of heroes) for (let s = 0; s < (quick ? 2 : 4); s++) J.push({ ev: P('swarm'), key: `${h}|${g}`, s, spec: { a: [hero(h, t)], b, seed: seedOf('hb-swarm', t, g, s), cap: 180 } }); }
    if (want('boss')) for (const k of BOSSES) for (const h of heroes) for (let s = 0; s < (quick ? 1 : 3); s++)
      J.push({ ev: P('boss'), key: `${h}|${k}`, s, spec: { a: [hero(h, t)], b: [{ k, n: 1, rank: 0 }], seed: seedOf('hb-boss', t, k, s) } });
    if (want('roles')) for (const T of TESTS) { const n = quick ? Math.max(2, Math.ceil(T.seeds / 4)) : Math.max(3, Math.ceil(T.seeds / 2));
      for (const h of heroes) for (let s = 0; s < n; s++) { const spec = T.spec(h, seedOf('hb-' + T.id, t, s)); spec.a = spec.a.map((x, i) => (i === (T.me || 0) ? { ...x, tier: t } : x)); J.push({ ev: P('r:' + T.id), key: h, s, spec }); } }
  }
  return J;
}
