// Round 20, lane solo20: before/after win rates for the heroes with a solo form, from two tools/tourney20 runs.
//   node tools/solo20/compare.mjs <before-label> <after-label> [--md]
// 1v1 at tiers I-III (every hero against every other), alone against three-major groups; a draw counts half.
import { readFileSync } from 'node:fs';
const [A, B] = process.argv.slice(2), md = process.argv.includes('--md');
const load = (l) => JSON.parse(readFileSync(new URL(`../../docs/tourney20/data/${l}.json`, import.meta.url)));
const SOLO_HEROES = ['paladin', 'cleric', 'bard', 'dame', 'griffon', 'bulwark', 'shaman', 'cultist', 'enchantress', 'valkyrie', 'oldguard'];
function rates(d) {
  const out = {};
  for (const [ev, rows] of Object.entries(d.fights)) {
    const R = out[ev] = {};
    for (const [key, , w] of rows) {
      const [x, y] = key.split('|'), add = (h, v) => { const r = R[h] || (R[h] = { n: 0, w: 0 }); r.n++; r.w += v; };
      if (ev.startsWith('duel')) { add(x, w === 'a' ? 1 : w === 'd' ? 0.5 : 0); add(y, w === 'b' ? 1 : w === 'd' ? 0.5 : 0); }
      else add(x, w === 'a' ? 1 : w === 'd' ? 0.5 : 0);
    }
  }
  return out;
}
const secs = (d, ev, h) => { const r = (d.fights[ev] || []).filter(([k]) => k.split('|').includes(h)); return r.length ? r.reduce((s, x) => s + x[4], 0) / r.length : 0; };
const ra = rates(load(A)), rb = rates(load(B)), da = load(A), db = load(B);
const evs = ['duel1', 'duel2', 'duel3', 'group'].filter((e) => ra[e] && rb[e]);
const pc = (r) => (r ? Math.round(r.w / r.n * 100) : NaN);
const casts = (d, ev, h) => { const x = d.work[ev] && d.work[ev][h]; return x ? Object.entries(x.casts).map(([k, v]) => `${k} ${(v / x.n).toFixed(1)}`).join(', ') : ''; };
const head = ['Hero', ...evs.map((e) => (e === 'group' ? 'Alone v groups' : `1v1 ${'I'.repeat(+e.slice(4))}`)), '1v1 III secs'];
const lines = [];
for (const h of SOLO_HEROES) {
  const cells = evs.map((e) => `${pc(ra[e][h])}% -> ${pc(rb[e][h])}%`);
  lines.push([h, ...cells, `${secs(da, 'duel3', h).toFixed(0)} -> ${secs(db, 'duel3', h).toFixed(0)}`]);
}
// how much the rest of the field moved (they lose more to the solo heroes)
const others = Object.keys(ra.duel3 || {}).filter((h) => !SOLO_HEROES.includes(h));
const avgOther = (r, e) => Math.round(others.reduce((s, h) => s + r[e][h].w / r[e][h].n, 0) / others.length * 100);
lines.push(['(the other 49, mean)', ...evs.map((e) => `${avgOther(ra, e)}% -> ${avgOther(rb, e)}%`), '']);
if (md) { console.log('| ' + head.join(' | ') + ' |'); console.log('|' + head.map(() => '---').join('|') + '|'); for (const l of lines) console.log('| ' + l.join(' | ') + ' |'); }
else { console.log(head.join('\t')); for (const l of lines) console.log(l.join('\t')); }
if (!md) { console.log('\ncasts a fight, 1v1 III (after):'); for (const h of SOLO_HEROES) console.log(' ', h.padEnd(12), casts(db, 'duel3', h)); }
