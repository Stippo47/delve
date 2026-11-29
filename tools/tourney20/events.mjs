// Round 20, lane tourney20: what is played. Brackets (every hero against every hero, or against fixed foes) and role
// tests (a fixed situation; only the hero being tested changes). Every hero plays every role test, so a hero from
// another role that does the job better shows up; each test's table is read within its role first.
// A stack: { k, n, tier } for heroes, { k, n, rank } for foes (rank 0 plain, 1 elite, 2 major).
import { HERO_IDS, HEROES, seedOf } from './lib.mjs';
const S = (str) => str.split(',').map((x) => { const [k, n, r] = x.split(':'); return { k, n: +n || 1, rank: +r || 0 }; });
const hero = (k, tier = 3) => ({ k, n: 1, tier });

// ---------------------------------------------------------------- brackets
// 1v1 at a tier: every pair, half the seeds with each hero as Blue (sides start at different ends; it can matter).
export const DUEL_TIERS = [1, 2, 3];
// 2v2: each hero with a Paladin (tier III both) against each other hero with a Paladin.
// Groups: the hero alone (tier III) against three majors from one dungeon, at that dungeon's strength (scaled).
export const GROUPS = {
  warren: { name: 'Warren trio (spear goblin, orc, orc shaman)', b: 'goblinSpear:1:2,orc:1:2,orcShaman:1:2' },
  crypt: { name: 'Crypt trio (skeleton, skeleton archer, banshee)', b: 'rattler:1:2,rattlerBow:1:2,banshee:1:2' },
  sewers: { name: 'Sewer trio (lizardman, plague rat, crab)', b: 'lizardman:1:2,ratPlague:1:2,crab:1:2' },
  frost: { name: 'Frost trio (frost wolf, snowman, frost spirit)', b: 'frostWolf:1:2,snowman:1:2,spiritFrost:1:2' },
  ember: { name: 'Ember trio (imp, hellhound, devil)', b: 'imp:1:2,hellhound:1:2,devil:1:2' },
  spire: { name: 'Spire trio (cherub, sun blade, angel)', b: 'cherub:1:2,sunBlade:1:2,angel:1:2' },
  dunes: { name: 'Dunes trio (scarab, cobra, jackal)', b: 'scarab:1:2,cobra:1:2,jackal:1:2' },
  foundry: { name: 'Foundry trio (automaton, gun turret, bomb bot)', b: 'automaton:1:2,turretGun:1:2,bombBot:1:2' },
};
for (const g of Object.values(GROUPS)) g.b = S(g.b);
// Bosses: the hero alone against each dungeon's boss at its own strength (scaled), at tier II (tier III beats nearly all).
export const BOSS_TIERS = [2, 3];
export const BOSSES = ['alpha', 'elderEnt', 'chieftain', 'greatOoze', 'boneKing', 'winterQueen', 'cinder', 'gildedSeraph', 'sandWurm', 'greatEngine', 'ikSpider', 'stiltIdol'];

// ---------------------------------------------------------------- role tests
// score: bigger is better. unit: how the score reads. A test with endless: 'b' makes the foes dummies that can't be finished
// in time (their damage, speed and moves are the game's), so the thing measured always happens.
const firstDown = (r, s, st) => { const m = r.u.find((u) => u.s === s && u.st === st); return m.down != null ? m.down : r.w === 'a' ? 240 : r.t; }; // (foes finished after all: counted as held out; run.mjs counts how often)
const unit = (r, s, st) => r.u.find((u) => u.s === s && u.st === st);
const win = (r) => (r.w === 'a' ? 1 : r.w === 'draw' ? 0.5 : 0);
const PRESSURES = {
  court: { name: 'the Bone King and two major Mace Skeletons', b: 'boneKing,rattlerMace:2:2' },
  swarm: { name: 'a swarm of eight elite skeletons', b: 'rattler:8:1' },
  burst: { name: 'two major Golems (slow, very heavy blows)', b: 'golem:2:2' },
  poison: { name: 'three major Cobras (poison spit)', b: 'cobra:3:2' },
};
export const TESTS = [];
for (const [id, P] of Object.entries(PRESSURES)) TESTS.push({
  id: 'heal-' + id, me: 1, role: 'support', group: 'Healers', unit: 's', seeds: 8,
  q: `Which healer keeps a Paladin alive longest against ${P.name}?`,
  how: `A tier III Paladin and the hero against ${P.name}, the foes given 5x health and healed back to full below half, so they are never finished; seconds until the Paladin first goes down (240 = never). A Paladin alone falls first.`,
  spec: (h, seed) => ({ a: [hero('paladin'), hero(h)], b: S(P.b), seed, endless: 'b', stop: { s: 'a', st: 0 } }),
  measure: (r) => ({ score: firstDown(r, 'a', 0), heal: unit(r, 'a', 1).heal, self: firstDown(r, 'a', 1) }),
  base: { label: 'Paladin alone', spec: (seed) => ({ a: [hero('paladin')], b: S(P.b), seed, endless: 'b', stop: { s: 'a', st: 0 } }), measure: (r) => ({ score: firstDown(r, 'a', 0) }) },
});
TESTS.push(
  { id: 'tank-alone', role: 'tank', group: 'Tanks', unit: 's', seeds: 8,
    q: 'Which tank stands longest alone against eight elite skeletons?',
    how: 'The hero alone (tier III) against eight elite skeletons that are never finished (5x health, healed back to full below half); seconds until it first goes down.',
    spec: (h, seed) => ({ a: [hero(h)], b: S('rattler:8:1'), seed, endless: 'b', stop: { s: 'a', st: 0 } }),
    measure: (r) => ({ score: firstDown(r, 'a', 0) }) },
  { id: 'tank-guard', role: 'tank', group: 'Tanks', unit: 's', seeds: 8,
    q: 'Which tank keeps the Archer behind it untouched longest against four major frost wolves?',
    how: 'The hero and a tier III Archer against four major frost wolves (fast biters) that are never finished (5x health, healed back to full below half); seconds until the Archer first goes down, and the share of the bites the hero took.',
    spec: (h, seed) => ({ a: [hero(h), hero('archer')], b: S('frostWolf:4:2'), seed, endless: 'b', stop: { s: 'a', st: 1 } }),
    measure: (r) => { const me = unit(r, 'a', 0), ar = unit(r, 'a', 1); return { score: firstDown(r, 'a', 1), share: me.taken / Math.max(1, me.taken + ar.taken) }; },
    base: { label: 'Archer alone', spec: (seed) => ({ a: [hero('archer')], b: S('frostWolf:4:2'), seed, endless: 'b', stop: { s: 'a', st: 0 } }), measure: (r) => ({ score: firstDown(r, 'a', 0) }) } },
  { id: 'tank-share', role: 'tank', group: 'Tanks', unit: '%', seeds: 12,
    q: 'Which tank takes the most of the blows for an Archer and a Cleric?',
    how: 'The hero, a tier III Archer and Cleric against the Crypt trio of majors (a real fight); the hero\'s share of all damage the party took (and the party\'s win rate).',
    spec: (h, seed) => ({ a: [hero(h), hero('archer'), hero('cleric')], b: S('rattler:1:2,rattlerBow:1:2,banshee:1:2,brute:1:2'), seed }),
    measure: (r) => { const p = r.u.filter((u) => u.s === 'a'), me = unit(r, 'a', 0), all = p.reduce((s, u) => s + u.taken, 0); return { score: 100 * me.taken / Math.max(1, all), win: win(r) }; } },
  { id: 'dmg-pack', role: 'caster', group: 'Damage', unit: 's', seeds: 8,
    q: 'Who clears a pack of eight skeletons fastest, alone?',
    how: 'The hero alone (tier III) against eight plain Crypt skeletons (a real fight); seconds until all are down (lower is better; 120 = not done or lost).',
    spec: (h, seed) => ({ a: [hero(h)], b: S('rattler:8'), seed, cap: 120 }),
    measure: (r) => { const t = r.w === 'a' ? r.t : 120; return { score: -t, time: t, win: win(r) }; } },
  { id: 'dmg-big', me: 1, role: 'caster', group: 'Damage', unit: 's', seeds: 8,
    q: 'Who helps a Paladin bring down a major Golem fastest?',
    how: 'A tier III Paladin and the hero against one major Golem (a real fight); seconds until it falls (lower is better; 240 = not done or lost). The Paladin alone is the baseline.',
    spec: (h, seed) => ({ a: [hero('paladin'), hero(h)], b: S('golem:1:2'), seed }),
    measure: (r) => { const t = r.w === 'a' ? r.t : 240; return { score: -t, time: t, dmg: unit(r, 'a', 1).dmg }; },
    base: { label: 'Paladin alone', spec: (seed) => ({ a: [hero('paladin')], b: S('golem:1:2'), seed }), measure: (r) => { const t = r.w === 'a' ? r.t : 240; return { score: -t, time: t }; } } },
  { id: 'dmg-pressed', role: 'caster', group: 'Damage', unit: '%', seeds: 10,
    q: 'Who wins alone when two major Jackal Guards rush them?',
    how: 'The hero alone (tier III) against two major Jackal Guards (spear and shield, sidestep and lunge; a real fight); win rate, health margin breaks ties.',
    spec: (h, seed) => ({ a: [hero(h)], b: S('jackal:2:2'), seed }),
    measure: (r) => ({ score: 100 * win(r) + (r.hA - r.hB), margin: r.hA - r.hB }) },
  { id: 'skirm-backline', role: 'skirmish', group: 'Skirmishers', unit: 's', seeds: 10,
    q: 'Who reaches and kills two skeleton archers behind a shield skeleton fastest?',
    how: 'The hero alone against a major spear skeleton in front and two elite skeleton archers behind (a real fight); seconds until both archers are dead (lower is better; 120 = not done).',
    spec: (h, seed) => ({ a: [hero(h)], b: S('rattlerSpear:1:2,rattlerBow:2:1'), seed, cap: 120 }),
    measure: (r) => { const bows = r.u.filter((u) => u.s === 'b' && u.st === 1); const done = bows.every((u) => u.dead != null) ? Math.max(...bows.map((u) => u.dead)) : 120; return { score: -done, time: done, win: win(r) }; } },
  { id: 'skirm-dive', role: 'skirmish', group: 'Skirmishers', unit: 's', seeds: 8,
    q: 'Who survives longest when four major hellhounds dive on them?',
    how: 'The hero alone against four major hellhounds that are never finished (5x health, healed back to full below half); seconds until the hero first goes down.',
    spec: (h, seed) => ({ a: [hero(h)], b: S('hellhound:4:2'), seed, endless: 'b', stop: { s: 'a', st: 0 } }),
    measure: (r) => ({ score: firstDown(r, 'a', 0) }) },
  { id: 'support-lift', me: 3, role: 'support', group: 'Supports', unit: '%', seeds: 16,
    q: 'Which fourth hero raises a Paladin, Archer and Pyromancer\'s win rate the most?',
    how: 'A tier III Paladin, Archer and Pyromancer plus the hero against a Spire group of majors (a real fight); win rate (the three alone are the baseline).',
    spec: (h, seed) => ({ a: [hero('paladin'), hero('archer'), hero('pyromancer'), hero(h)], b: S('cherub:2:2,sunBlade:3:2,angel:2:2,seraph:2:2'), seed }),
    measure: (r) => ({ score: 100 * win(r), margin: r.hA - r.hB }),
    base: { label: 'the three alone', spec: (seed) => ({ a: [hero('paladin'), hero('archer'), hero('pyromancer')], b: S('cherub:2:2,sunBlade:3:2,angel:2:2,seraph:2:2'), seed }), measure: (r) => ({ score: 100 * win(r), margin: r.hA - r.hB }) } },
  { id: 'giant', role: 'melee', group: 'Melee', unit: '%', seeds: 10,
    q: 'Who beats a major Golem alone, and with the most health left?',
    how: 'The hero alone (tier III) against one major Golem (420 base health, throws lumps of itself; a real fight); win rate, health margin breaks ties.',
    spec: (h, seed) => ({ a: [hero(h)], b: S('golem:1:2'), seed }),
    measure: (r) => ({ score: 100 * win(r) + (r.hA - r.hB), margin: r.hA - r.hB }) },
);

// ---------------------------------------------------------------- the job list
// Each job: { ev, key, spec }. --quick cuts the seeds. Seeds come from names, so the same job plays the same draw on
// any version of the game.
export function jobs({ quick = false, only = null, heroes = HERO_IDS } = {}) {
  const J = [], want = (ev) => !only || only.some((o) => ev === o || ev.startsWith(o));
  const q = (n) => (quick ? Math.max(2, Math.ceil(n / 3)) : n);
  for (const t of DUEL_TIERS) if (want('duel' + t)) {
    const n = q(6);
    for (let i = 0; i < heroes.length; i++) for (let j = i + 1; j < heroes.length; j++) for (let s = 0; s < n; s++) {
      const [x, y] = s % 2 ? [heroes[j], heroes[i]] : [heroes[i], heroes[j]];
      J.push({ ev: 'duel' + t, key: `${x}|${y}`, s, spec: { a: [hero(x, t)], b: [hero(y, t)], seed: seedOf('duel', t, heroes[i], heroes[j], s) } });
    }
  }
  if (want('duo')) { const n = q(4);
    for (let i = 0; i < heroes.length; i++) for (let j = i + 1; j < heroes.length; j++) for (let s = 0; s < n; s++) {
      const [x, y] = s % 2 ? [heroes[j], heroes[i]] : [heroes[i], heroes[j]];
      J.push({ ev: 'duo', key: `${x}|${y}`, s, spec: { a: [hero(x), hero('paladin')], b: [hero(y), hero('paladin')], seed: seedOf('duo', heroes[i], heroes[j], s) } });
    } }
  if (want('group')) for (const [g, G] of Object.entries(GROUPS)) for (const h of heroes) for (let s = 0; s < q(6); s++)
    J.push({ ev: 'group', key: `${h}|${g}`, s, spec: { a: [hero(h)], b: G.b, seed: seedOf('group', g, s) } });
  for (const t of BOSS_TIERS) if (want('boss' + t)) for (const k of BOSSES) for (const h of heroes) for (let s = 0; s < q(4); s++)
    J.push({ ev: 'boss' + t, key: `${h}|${k}`, s, spec: { a: [hero(h, t)], b: [{ k, n: 1, rank: 0 }], seed: seedOf('boss', k, s) } });
  for (const T of TESTS) if (want(T.id)) {
    for (const h of heroes) for (let s = 0; s < q(T.seeds); s++) J.push({ ev: T.id, key: h, s, spec: T.spec(h, seedOf(T.id, s)) });
    if (T.base) for (let s = 0; s < q(T.seeds); s++) J.push({ ev: T.id, key: '_base', s, spec: T.base.spec(seedOf(T.id, s)) });
  }
  return J;
}
export const TEST = Object.fromEntries(TESTS.map((t) => [t.id, t]));
export { HEROES };
