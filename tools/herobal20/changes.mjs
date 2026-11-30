// Round 20b, lane herobal20: every hero's change in words, with its reason (its strength before, against the field).
//   node tools/herobal20/changes.mjs <before> <after>  -> docs/herobal20/changes.md
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT, HEROES } from '../tourney20/lib.mjs';
import { POWER } from '../../js/herotune.js';
import { strength } from './strength.mjs';
const [bL, aL] = process.argv.slice(2);
const load = (l) => strength(JSON.parse(readFileSync(resolve(ROOT, 'docs/herobal20/data', l + '.json'), 'utf8')));
const B = load(bL), A = load(aL);
const pc = (x) => `${x >= 1 ? '+' : ''}${Math.round((x - 1) * 100)}%`;
const dev = (S, h) => [1, 2, 3].map((t) => Math.round(S.R[t][h].str - S.field[t].mean));
const sg = (x) => (x >= 0 ? '+' : '') + x;
const healer = (h) => h.abilities.some((ab) => /h/.test(ab.tags || '')) || /heal|mend/i.test(h.abilities.map((a) => a.desc).join(' '));
const rows = ['# Every hero\'s change (round 20b, lane herobal20)', '',
  `Numbers in \`js/herotune.js\` POWER (one line a hero). "Before" and "after": the hero's strength at tiers I / II / III against the field's mean there (points), from the full runs \`${bL}\` and \`${aL}\`. The reason for each change is the "before": a hero above the field is made weaker, one below stronger; one strong at tier III and weak at tier I gets a smaller skill web (and the other way round); one off only at tier II gets slower or quicker tier II cooldowns.`, '',
  '| Hero | Role | Before (I / II / III) | Health, damage' + ' (and healing) | Cooldowns | Skill web adds | Tier step | Tier II cooldowns | After (I / II / III) |', '|---|---|---|---|---|---|---|---|---|'];
for (const id of Object.keys(HEROES).sort((a, b) => B.all[b] - B.all[a])) {
  const h = HEROES[id], P = POWER[id] || { p: 1, c: 1, w: 1 }, t = P.t != null ? P.t : 0.1, k = P.k || 1;
  rows.push(`| ${h.name} | ${h.role} | ${dev(B, id).map(sg).join(' / ')} | ${pc(P.p)}${healer(h) ? ' (heals too)' : ''} | ${P.c === 1 ? '' : pc(P.c)} | ${P.w === 1 ? '' : pc(P.w)} | ${t === 0.1 ? '' : `${Math.round(t * 100)}% a tier (was 10%)`} | ${k === 1 ? '' : pc(k)} | ${dev(A, id).map(sg).join(' / ')} |`);
}
writeFileSync(resolve(ROOT, 'docs/herobal20/changes.md'), rows.join('\n') + '\n');
console.log('-> docs/herobal20/changes.md');
