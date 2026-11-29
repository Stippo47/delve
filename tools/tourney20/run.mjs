// Round 20, lane tourney20: the tournaments and role tests, one command, on whatever version of the game is checked out.
//   node tools/tourney20/run.mjs                    everything (about 15 minutes on 6 threads)
//   node tools/tourney20/run.mjs --quick            a third of the seeds (a quick look, wider error bars)
//   [--jobs 6]       worker threads (six lanes share one PC: keep it modest)
//   [--only duel3,heal]  just these events (prefixes work: heal = all four healer tests)
//   [--heroes a,b]   a smaller field (to try the tool)
//   [--label name]   the results' name (default: the game's version from sw.js, e.g. 0.45.0)
//   [--compare name] the report also shows the change from an earlier run's results (docs/tourney20/data/<name>.json)
// Writes docs/tourney20/data/<label>.json (every fight, compact) and then runs report.mjs on it:
// docs/tourney20/results-<label>.md and docs/tourney20/<label>.html (sortable tables).
// Measurement only: nothing in js/ is changed. See lib.mjs for the test dummies (endless foes) and events.mjs for what
// is played.
import { Worker } from 'node:worker_threads';
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cpus } from 'node:os';
import { ROOT, version, fight, seedOf, HERO_IDS } from './lib.mjs';
import { jobs } from './events.mjs';
const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const quick = args.includes('--quick'), only = opt('only') ? opt('only').split(',') : null;
const nJobs = Math.max(1, Math.min(+opt('jobs', 6), cpus().length - 1));
const label = opt('label', version() + (quick ? '-quick' : ''));
const outDir = resolve(ROOT, 'docs/tourney20/data'); mkdirSync(outDir, { recursive: true });
const outFile = resolve(outDir, label + '.json');

const heroList = opt('heroes') ? opt('heroes').split(',') : HERO_IDS; // [--heroes a,b,c] a smaller field (a test of the tool)
const J = jobs({ quick, only, heroes: heroList });
// heavy fights first (more units), so the threads finish together
const weight = (j) => (j.spec.a.length + j.spec.b.reduce((n, s) => n + (s.n || 1), 0)) * (j.spec.endless ? 2 : 1);
J.sort((p, q) => weight(q) - weight(p));
const shown = `docs/tourney20/data/${label}.json`; // (no folder names in the log)
console.error(`${J.length} fights on ${nJobs} threads -> ${shown}`);

const OUT = { label, version: version(), date: new Date().toISOString(), quick, heroes: heroList, fights: {}, work: {}, problems: [] };
// work[ev][kind]: the tested hero's casts per ability, damage and healing by source, summed over its fights
const addTo = (m, src) => { for (const [k, v] of Object.entries(src || {})) m[k] = (m[k] || 0) + v; };
function take(r) {
  if (r.err) { OUT.problems.push(r); return; }
  (OUT.fights[r.ev] || (OUT.fights[r.ev] = [])).push([r.key, r.s, r.w === 'draw' ? 'd' : r.w, +(r.hA - r.hB).toFixed(3), r.t, r.up, r.lead, r.m, r.foesDone || 0]);
  const W = OUT.work[r.ev] || (OUT.work[r.ev] = {});
  for (const h of r.h || []) {
    const x = W[h.k] || (W[h.k] = { n: 0, dmg: 0, taken: 0, heal: 0, casts: {}, src: {}, hsrc: {} });
    x.n++; x.dmg += h.dmg; x.taken += h.taken; x.heal += h.heal; addTo(x.casts, h.casts); addTo(x.src, h.src); addTo(x.hsrc, h.hsrc);
  }
}

const t0 = Date.now();
await new Promise((done) => {
  let next = 0, busy = 0, got = 0, lastSay = 0;
  const BATCH = 40;
  const feed = (w) => { if (next >= J.length) { w.terminate(); busy--; if (!busy) done(); return; } const b = J.slice(next, next + BATCH); next += b.length; w.postMessage(b); };
  for (let i = 0; i < nJobs; i++) {
    const w = new Worker(resolve(here, 'worker.mjs')); busy++;
    w.on('message', (res) => { for (const r of res) take(r); got += res.length; const now = Date.now(); if (now - lastSay > 15000) { lastSay = now; const el = (now - t0) / 1000; console.error(`  ${got}/${J.length} fights, ${el.toFixed(0)} s, about ${(el / got * (J.length - got) / 60).toFixed(1)} min left`); } feed(w); });
    w.on('error', (e) => { console.error('worker error', e); OUT.problems.push({ err: String(e) }); });
    feed(w);
  }
});
console.error(`played in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${OUT.problems.length} problems`);

// ---------------------------------------------------------------- cups: a knockout of the 1v1 round robin's top 16
// Seeded by the round robin (1 v 16, 8 v 9...), each match seven fights (sides alternate), most wins goes through,
// health margin breaks a tie. Played here, in order, so the final's fights are known for filming.
import { rankDuel } from './analyze.mjs';
OUT.cups = {};
for (const t of [1, 2, 3]) {
  const ev = 'duel' + t; if (!OUT.fights[ev]) continue;
  const table = rankDuel(OUT, ev); if (table.length < 16) continue;
  let field = table.slice(0, 16).map((r) => r.k);
  const order = [0, 15, 7, 8, 3, 12, 4, 11, 1, 14, 6, 9, 2, 13, 5, 10]; // 1v16, 8v9, 4v13, 5v12 | 2v15, 7v10, 3v14, 6v11
  field = order.map((i) => field[i]);
  const rounds = [];
  while (field.length > 1) {
    const next = [], matches = [];
    for (let i = 0; i < field.length; i += 2) {
      const x = field[i], y = field[i + 1], games = [];
      let wx = 0, wy = 0, mx = 0;
      for (let s = 0; s < 7; s++) {
        const [p, q] = s % 2 ? [y, x] : [x, y], seed = seedOf('cup', t, x, y, s);
        const r = fight({ a: [{ k: p, n: 1, tier: t }], b: [{ k: q, n: 1, tier: t }], seed });
        const xWon = (r.w === 'a') === (p === x) && r.w !== 'draw', marg = (p === x ? 1 : -1) * (r.hA - r.hB);
        if (r.w !== 'draw') { if (xWon) wx++; else wy++; } mx += marg;
        games.push({ a: p, b: q, seed, w: r.w, t: r.t, hA: r.hA, hB: r.hB, lead: r.lead });
      }
      const win = wx > wy || (wx === wy && mx >= 0) ? x : y;
      matches.push({ x, y, wx, wy, margin: +(mx / 7).toFixed(3), win, games }); next.push(win);
    }
    rounds.push(matches); field = next;
  }
  OUT.cups[ev] = { rounds, champion: field[0] };
  console.error(`cup tier ${t}: ${field[0]} wins (final ${rounds.at(-1)[0].x} v ${rounds.at(-1)[0].y}, ${rounds.at(-1)[0].wx}-${rounds.at(-1)[0].wy})`);
}

writeFileSync(outFile, JSON.stringify(OUT));
console.error(`-> ${shown}`);
const { report } = await import('./report.mjs');
report(label, opt('compare', null));
