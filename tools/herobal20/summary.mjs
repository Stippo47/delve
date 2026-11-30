// Round 20b, lane herobal20: the strength view's data, from a before and an after run.
//   node tools/herobal20/summary.mjs <before> <after>   -> docs/tourney20/data/strength.json (the tourney20 page's
//   "Strength" tab reads it: node tools/tourney20/report.mjs 0.48.0 --compare 0.45.0) and docs/herobal20/strength.md
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT, HEROES } from '../tourney20/lib.mjs';
import { strength } from './strength.mjs';
import { FORMATS, TIERS, GROUPS, SWARMS, TESTS } from './suite.mjs';
const [bL, aL] = process.argv.slice(2);
const load = (l) => JSON.parse(readFileSync(resolve(ROOT, 'docs/herobal20/data', l + '.json'), 'utf8'));
const B = strength(load(bL)), A = strength(load(aL));
const FN = { duel: '1v1', duo: '2v2 with a Paladin', group: 'alone v three-foe groups', swarm: 'alone v swarms', boss: 'alone v bosses', roles: 'role tests' };
const subName = (f, g) => f === 'group' ? GROUPS[g].name.replace(/ \(.*/, '') : f === 'swarm' ? 'a swarm of ' + SWARMS[g].name : f === 'boss' ? 'the ' + g.replace(/([A-Z])/g, ' $1').toLowerCase() : f === 'roles' ? RT[g] || g : g;
const RT = { 'heal-court': 'keeping a Paladin up v the Bone King', 'heal-swarm': 'keeping a Paladin up v a swarm', 'heal-burst': 'keeping a Paladin up v Golems', 'heal-poison': 'keeping a Paladin up v poison', 'tank-alone': 'standing alone v eight skeletons', 'tank-guard': 'guarding an Archer', 'tank-share': 'taking the blows for a party', 'dmg-pack': 'clearing a pack fast', 'dmg-big': 'helping bring down a Golem', 'dmg-pressed': 'rushed by two Jackal Guards', 'skirm-backline': 'reaching the back line', 'skirm-dive': 'surviving a hellhound dive', 'support-lift': 'lifting a party of three', giant: 'beating a Golem alone' };
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))) || 1; };
// best situations: every format and every sub-situation (each group, swarm, boss, role test) at every tier, the hero's
// score against the field's there in standard deviations; the top four (one per kind of situation)
function best(S, h) {
  const z = {}; // situation -> [z at each tier]
  const add = (key, name, v, list) => { if (v == null) return; const L = list.filter((x) => x != null); (z[key] || (z[key] = { name, zs: [] })).zs.push((v - mean(L)) / sd(L)); };
  for (const t of TIERS) {
    const R = S.R[t]; if (!R[h]) continue;
    for (const f of ['duel', 'duo']) add(f, FN[f], R[h][f], Object.values(R).map((r) => r[f]));
    for (const f of ['group', 'swarm', 'boss', 'roles']) if (R[h].by[f]) for (const g of Object.keys(R[h].by[f])) add(f + ':' + g, subName(f, g), R[h].by[f][g], Object.values(R).map((r) => r.by[f] && r.by[f][g]));
  }
  return Object.values(z).map((o) => ({ what: o.name, z: +mean(o.zs).toFixed(1) })).sort((x, y) => y.z - x.z).slice(0, 4);
}
const rows = Object.keys(HEROES).map((h) => ({ k: h, name: HEROES[h].name, role: HEROES[h].role,
  before: TIERS.map((t) => B.R[t][h] ? +B.R[t][h].str.toFixed(1) : null), after: TIERS.map((t) => A.R[t][h] ? +A.R[t][h].str.toFixed(1) : null),
  bAll: +B.all[h].toFixed(1), aAll: +A.all[h].toFixed(1),
  fmt: Object.fromEntries(TIERS.map((t) => [t, Object.fromEntries(FORMATS.map((f) => [f, A.R[t][h] && A.R[t][h][f] != null ? Math.round(A.R[t][h][f]) : null]))])),
  best: best(A, h) }));
const field = (S) => Object.fromEntries(TIERS.map((t) => [t, { mean: +S.field[t].mean.toFixed(1), sd: +S.field[t].sd.toFixed(1), min: +S.field[t].min.toFixed(0), max: +S.field[t].max.toFixed(0), out8: S.field[t].out8 }]));
const formula = 'Strength at a tier = the mean of six format scores (0-100): 1v1 against every other hero; 2v2, each with a Paladin, against every other hero; alone against eight three-foe groups; alone against five swarms; alone against the 12 bosses; and the 14 role tests. 1v1 and 2v2 score the share of fights won (a draw half). Groups, swarms and bosses score (1 + own health left - foes\' health left) / 2 for each line-up (a win 50-100, a loss 0-50, so a format everyone wins or loses still separates heroes), averaged over the line-ups. Role tests score the hero\'s percentile in each test among all 60 heroes, averaged. A hero\'s strength = the mean of its three tiers.';
const S = { before: bL, after: aL, date: new Date().toISOString(), formula, field: { before: field(B), after: field(A) }, rows };
writeFileSync(resolve(ROOT, 'docs/tourney20/data/strength.json'), JSON.stringify(S));
const md = [`# Hero strength: ${bL} -> ${aL}`, '', formula, '', '| Tier | Before: mean, sd, range, outside ±8 | After |', '|---|---|---|',
  ...TIERS.map((t) => { const b = S.field.before[t], a = S.field.after[t]; return `| ${'I'.repeat(t)} | ${b.mean}, ${b.sd}, ${b.min}-${b.max}, ${b.out8} | ${a.mean}, ${a.sd}, ${a.min}-${a.max}, ${a.out8} |`; }), '',
  '| Hero | Role | Before I / II / III (all) | After I / II / III (all) | Best situations (after) |', '|---|---|---|---|---|',
  ...rows.sort((x, y) => y.aAll - x.aAll).map((r) => `| ${r.name} | ${r.role} | ${r.before.map((x) => Math.round(x)).join(' / ')} (${Math.round(r.bAll)}) | ${r.after.map((x) => Math.round(x)).join(' / ')} (${Math.round(r.aAll)}) | ${r.best.map((b) => b.what).join('; ')} |`)];
writeFileSync(resolve(ROOT, 'docs/herobal20/strength.md'), md.join('\n') + '\n');
console.log('-> docs/tourney20/data/strength.json, docs/herobal20/strength.md');
