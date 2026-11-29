// Round 20, lane tourney20: turning run.mjs's fights into tables. Pure functions over the results JSON.
import { HEROES, ABILITIES } from './lib.mjs';
import { TESTS, TEST, GROUPS, BOSSES } from './events.mjs';
export const nameOf = (k) => (HEROES[k] ? HEROES[k].name : k);
export const roleOf = (k) => (HEROES[k] ? HEROES[k].role : '?');
// Wilson 95% interval for a win rate (draws count half)
export function wilson(w, n) { if (!n) return [0, 1]; const z = 1.96, p = w / n, d = 1 + z * z / n, c = p + z * z / (2 * n), e = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [(c - e) / d, (c + e) / d]; }
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const se = (a) => { if (a.length < 2) return NaN; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1) / a.length); };

// A head-to-head event (duelN, duo): fights [key "x|y" (x was Blue), s, winner a|b|d, margin hA-hB, t, up, lead]
export function pairs(OUT, ev) {
  const P = {};
  for (const [key, , w, m, t, up, lead] of OUT.fights[ev] || []) {
    const [x, y] = key.split('|'), [p, q] = x < y ? [x, y] : [y, x], flip = x !== p;
    const R = P[p + '|' + q] || (P[p + '|' + q] = { p, q, n: 0, wp: 0, margins: [], t: 0, up: 0, lead: 0 });
    const pWon = w === 'd' ? 0.5 : (w === 'a') !== flip ? 1 : 0;
    R.n++; R.wp += pWon; R.margins.push(flip ? -m : m); R.t += t; R.up += up; R.lead += lead;
  }
  return Object.values(P);
}
export function rankDuel(OUT, ev) {
  const H = {};
  const row = (k) => H[k] || (H[k] = { k, n: 0, w: 0, margins: [], t: 0, up: 0, beat: 0, lost: 0, opp: {} });
  for (const P of pairs(OUT, ev)) {
    const a = row(P.p), b = row(P.q), mp = mean(P.margins);
    a.n += P.n; a.w += P.wp; a.margins.push(...P.margins); a.t += P.t; a.up += P.up; a.opp[P.q] = P.wp / P.n;
    b.n += P.n; b.w += P.n - P.wp; b.margins.push(...P.margins.map((x) => -x)); b.t += P.t; b.up += P.up; b.opp[P.p] = 1 - P.wp / P.n;
    if (P.wp / P.n > 0.5) { a.beat++; b.lost++; } else if (P.wp / P.n < 0.5) { b.beat++; a.lost++; }
    void mp;
  }
  const list = Object.values(H).map((r) => { const [lo, hi] = wilson(r.w, r.n); return { k: r.k, name: nameOf(r.k), role: roleOf(r.k), n: r.n, wr: r.w / r.n, lo, hi, margin: mean(r.margins), t: r.t / r.n, up: r.up / r.n, beat: r.beat, lost: r.lost, opp: r.opp }; });
  list.sort((x, y) => y.wr - x.wr || y.margin - x.margin);
  list.forEach((r, i) => { r.rank = i + 1; });
  // the places it could really be in: every hero whose interval overlaps its own
  for (const r of list) { const near = list.filter((o) => o.hi >= r.lo && o.lo <= r.hi).map((o) => o.rank); r.span = [Math.min(...near), Math.max(...near)]; }
  return list;
}
// against fixed foes (group, bossN): key "hero|foe"
export function rankVs(OUT, ev) {
  const H = {};
  for (const [key, , w, m, t] of OUT.fights[ev] || []) {
    const [h, f] = key.split('|');
    const r = H[h] || (H[h] = { k: h, n: 0, w: 0, margins: [], foeLeft: [], t: 0, by: {} });
    const won = w === 'a' ? 1 : w === 'd' ? 0.5 : 0;
    r.n++; r.w += won; r.margins.push(m); r.t += t;
    const b = r.by[f] || (r.by[f] = { n: 0, w: 0, m: 0 }); b.n++; b.w += won; b.m += m;
  }
  const list = Object.values(H).map((r) => { const [lo, hi] = wilson(r.w, r.n); const by = {}; for (const [f, b] of Object.entries(r.by)) by[f] = { wr: b.w / b.n, m: b.m / b.n }; return { k: r.k, name: nameOf(r.k), role: roleOf(r.k), n: r.n, wr: r.w / r.n, lo, hi, margin: mean(r.margins), t: r.t / r.n, by }; });
  list.sort((x, y) => y.wr - x.wr || y.margin - x.margin);
  list.forEach((r, i) => { r.rank = i + 1; });
  for (const r of list) { const near = list.filter((o) => o.hi >= r.lo && o.lo <= r.hi).map((o) => o.rank); r.span = [Math.min(...near), Math.max(...near)]; }
  return list;
}
// a role test: fights [hero, s, w, margin, t, up, lead, measure, foesDone]
export function testTable(OUT, id) {
  const T = TEST[id], H = {};
  for (const [k, , w, m, t, up, lead, me, fd] of OUT.fights[id] || []) {
    const r = H[k] || (H[k] = { k, scores: [], extra: {}, foesDone: 0 });
    r.scores.push(me.score); r.foesDone += fd || 0;
    for (const [x, v] of Object.entries(me)) if (x !== 'score' && x !== 'self' && v != null) (r.extra[x] || (r.extra[x] = [])).push(v);
  }
  const base = H._base ? { score: mean(H._base.scores), se: se(H._base.scores), extra: Object.fromEntries(Object.entries(H._base.extra).map(([x, v]) => [x, mean(v)])) } : null;
  delete H._base;
  const list = Object.values(H).map((r) => ({ k: r.k, name: nameOf(r.k), role: roleOf(r.k), n: r.scores.length, score: mean(r.scores), se: se(r.scores), foesDone: r.foesDone, extra: Object.fromEntries(Object.entries(r.extra).map(([x, v]) => [x, mean(v)])) }));
  list.sort((x, y) => y.score - x.score);
  list.forEach((r, i) => { r.rank = i + 1; });
  const inRole = list.filter((r) => r.role === T.role); inRole.forEach((r, i) => { r.roleRank = i + 1; });
  return { T, list, base };
}
// Every ability of every hero: how often it went off, and its share of the hero's damage and healing, over the
// brackets and tests listed (the tested hero only; allies are not counted).
export function abilityUse(OUT, evs) {
  const out = [];
  for (const k of OUT.heroes) {
    let n = 0; const casts = {}, src = {}, hsrc = {};
    for (const ev of evs) { const x = OUT.work[ev] && OUT.work[ev][k]; if (!x) continue; n += x.n; for (const [a, v] of Object.entries(x.casts)) casts[a] = (casts[a] || 0) + v; for (const [a, v] of Object.entries(x.src)) src[a] = (src[a] || 0) + v; for (const [a, v] of Object.entries(x.hsrc)) hsrc[a] = (hsrc[a] || 0) + v; }
    const dmg = Object.values(src).reduce((a, b) => a + b, 0), heal = Object.values(hsrc).reduce((a, b) => a + b, 0);
    for (const ab of HEROES[k].abilities) {
      const id = ab.id, d = src['ab:' + id] || 0, h = hsrc['ab:' + id] || 0;
      out.push({ k, hero: nameOf(k), id, name: ab.name, passive: !!(ABILITIES[id] && ABILITIES[id].passiveTier), fights: n, perFight: n ? (casts[id] || 0) / n : 0, dmgShare: dmg ? d / dmg : 0, healShare: heal ? h / heal : 0 });
    }
  }
  return out;
}
// Matchups worth filming, from a head-to-head event: close (even split, small margins), swingy (the health lead changes
// hands most), and upsets (a hero far down the table beating one far up it).
export function videoPicks(OUT, ev, table) {
  const rank = Object.fromEntries(table.map((r) => [r.k, r.rank]));
  const P = pairs(OUT, ev).map((P) => ({ ...P, wr: P.wp / P.n, absM: mean(P.margins.map(Math.abs)), lead: P.lead / P.n, t: P.t / P.n, gap: rank[P.p] - rank[P.q] }));
  const ok = (x) => x.up / x.n < 0.34; // (mostly fights that ran out of time: a stand-off, dull to watch)
  const close = P.filter((x) => ok(x) && x.wr >= 0.34 && x.wr <= 0.66 && x.t > 20).sort((x, y) => x.absM - y.absM).slice(0, 12);
  const swingy = P.filter((x) => ok(x) && x.t > 15).sort((x, y) => y.lead - x.lead || x.absM - y.absM).slice(0, 12);
  const upsets = P.map((x) => { const under = x.gap > 0 ? x.p : x.q, over = under === x.p ? x.q : x.p, uw = under === x.p ? x.wr : 1 - x.wr; return { ...x, under, over, uw, gapAbs: Math.abs(x.gap) }; })
    .filter((x) => x.uw >= 0.66 && x.gapAbs >= 20).sort((x, y) => y.gapAbs * y.uw - x.gapAbs * x.uw).slice(0, 12);
  return { close, swingy, upsets };
}
export { TESTS, GROUPS, BOSSES };
