// Round 20b, lane herobal20: the strength number. Pure functions over run.mjs's results.
//
//   format score (0..100), per hero, per tier:
//     duel, duo        its share of the fights it played against the field (a draw counts half), both sides counted
//     group, swarm,    its margin score (1 + its health left - the foes' left) / 2 against each foe line-up (a win
//                      is 50-100, a loss 0-50), then the plain mean over the line-ups (each group,
//     boss             swarm or boss weighs the same however many fights it had)
//     roles            for each of the 14 role tests, its mean score turned into its percentile among all heroes
//                      (100 = best of the field, 0 = worst, ties share), then the mean over the tests
//   strength(tier) = mean of the six format scores (each 1/6)
//   strength       = mean of strength(I), strength(II), strength(III)
import { HEROES, HERO_IDS } from '../tourney20/lib.mjs';
import { FORMATS, TIERS } from './suite.mjs';
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
export const MARGIN = process.env.HB_WINONLY ? false : true;
const winOf = (w) => (w === 'a' ? 1 : w === 'd' ? 0.5 : 0);

export function strength(OUT) {
  const R = {}; // R[tier][hero][format]
  for (const t of TIERS) {
    const T = (R[t] = {});
    const row = (h) => T[h] || (T[h] = { by: {} });
    for (const f of ['duel', 'duo']) {
      const acc = {};
      for (const [key, , w] of OUT.fights[`t${t}:${f}`] || []) { const [x, y] = key.split('|'), v = winOf(w);
        (acc[x] || (acc[x] = [])).push(v); (acc[y] || (acc[y] = [])).push(1 - v); }
      for (const [h, a] of Object.entries(acc)) row(h)[f] = 100 * mean(a);
    }
    for (const f of ['group', 'swarm', 'boss']) {
      const acc = {};
      // PvE: the win with the health margin folded in, (1 + mine left - theirs left) / 2: a win scores 0.5-1 (more for
      // more health kept), a loss 0-0.5 (more for more damage done); so a format the whole field wins or loses
      // (bosses at tier I and III) still separates heroes. Plain win rates are kept as wr for the report.
      for (const [key, , w, m] of OUT.fights[`t${t}:${f}`] || []) { const [h, g] = key.split('|'); const A = acc[h] || (acc[h] = {}); (A[g] || (A[g] = [])).push([MARGIN ? (1 + m) / 2 : winOf(w), winOf(w)]); }
      for (const [h, A] of Object.entries(acc)) { const by = Object.fromEntries(Object.entries(A).map(([g, a]) => [g, 100 * mean(a.map((x) => x[0]))])); row(h)[f] = mean(Object.values(by)); row(h).by[f] = by;
        row(h).wr = row(h).wr || {}; row(h).wr[f] = mean(Object.values(A).map((a) => 100 * mean(a.map((x) => x[1])))); }
    }
    const tests = Object.keys(OUT.fights).filter((e) => e.startsWith(`t${t}:r:`));
    const pct = {};
    for (const e of tests) {
      const acc = {};
      for (const [h, , , , , m] of OUT.fights[e]) if (m != null) (acc[h] || (acc[h] = [])).push(m);
      const list = Object.entries(acc).map(([h, a]) => [h, mean(a)]), n = list.length;
      for (const [h, v] of list) { const below = list.filter(([, x]) => x < v).length, same = list.filter(([, x]) => x === v).length - 1;
        (pct[h] || (pct[h] = {}))[e.slice(5)] = n > 1 ? 100 * (below + same / 2) / (n - 1) : 50; }
    }
    for (const [h, P] of Object.entries(pct)) { row(h).roles = mean(Object.values(P)); row(h).by.roles = P; }
    for (const [h, r] of Object.entries(T)) { const have = FORMATS.filter((f) => r[f] != null); r.str = mean(have.map((f) => r[f])); r.n = have.length; }
  }
  const all = {};
  for (const h of HERO_IDS) { const per = TIERS.map((t) => R[t][h] && R[t][h].str).filter((x) => x != null && !isNaN(x)); if (per.length) all[h] = mean(per); }
  const field = {};
  for (const t of TIERS) { const vals = Object.values(R[t]).map((r) => r.str).filter((x) => !isNaN(x)); if (!vals.length) continue;
    const m = mean(vals), sd = Math.sqrt(mean(vals.map((x) => (x - m) ** 2)));
    field[t] = { mean: m, sd, min: Math.min(...vals), max: Math.max(...vals), out8: vals.filter((x) => Math.abs(x - m) > 8).length,
      fmt: Object.fromEntries(FORMATS.map((f) => [f, mean(Object.values(R[t]).map((r) => r[f]).filter((x) => x != null))])) };
  }
  return { R, all, field };
}

const pad = (s, n) => String(s).padEnd(n), num = (x) => (x == null || isNaN(x) ? '  - ' : x.toFixed(0).padStart(4));
export function printTable(S, C = null) {
  const hs = Object.keys(S.all).sort((a, b) => S.all[b] - S.all[a]);
  console.log(`hero                 role      ${TIERS.map((t) => `  T${t}  d  duo grp swm bos rol`).join(' |')}   all`);
  for (const h of hs) {
    const cells = TIERS.map((t) => { const r = S.R[t][h] || {}, dev = r.str - (S.field[t] ? S.field[t].mean : 0);
      const was = C && C.R[t] && C.R[t][h] ? ` (${(r.str - C.R[t][h].str >= 0 ? '+' : '') + (r.str - C.R[t][h].str).toFixed(0)})` : '';
      return `${num(r.str)}${Math.abs(dev) > 8 ? '*' : ' '}${FORMATS.map((f) => num(r[f])).join('')}${was}`; });
    console.log(`${pad((HEROES[h] || {}).name || h, 20)} ${pad((HEROES[h] || {}).role || '', 9)} ${cells.join(' |')}  ${num(S.all[h])}`);
  }
  for (const t of TIERS) { const F = S.field[t]; if (!F) continue;
    console.log(`tier ${t}: mean ${F.mean.toFixed(1)}, sd ${F.sd.toFixed(1)}, range ${F.min.toFixed(0)}-${F.max.toFixed(0)}, outside +-8: ${F.out8}; formats ${FORMATS.map((f) => f + ' ' + (F.fmt[f] || 0).toFixed(0)).join(', ')}`); }
}
