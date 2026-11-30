// Round 20b, lane herobal20: plays the strength suite (suite.mjs), writes docs/herobal20/data/<label>.json and prints
// the strength table (strength.mjs).
//   node tools/herobal20/run.mjs --label base [--quick] [--tiers 1,2,3] [--only duel,boss] [--jobs 5] [--compare other]
import { Worker } from 'node:worker_threads';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, version } from '../tourney20/lib.mjs';
import { jobs } from './suite.mjs';
const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const quick = args.includes('--quick');
const tiers = opt('tiers') ? opt('tiers').split(',').map(Number) : undefined, only = opt('only') ? opt('only').split(',') : null;
const label = opt('label', version() + (quick ? '-quick' : '')), nJobs = +opt('jobs', 5);
const heroes = opt('heroes') ? opt('heroes').split(',') : undefined;
const J = jobs({ quick, tiers, only, heroes });
const weight = (j) => (j.spec.a.length + j.spec.b.reduce((n, s) => n + (s.n || 1), 0));
J.sort((p, q) => weight(q) - weight(p));
console.error(`${J.length} fights on ${nJobs} threads -> ${label}`);
const OUT = { label, version: version(), date: new Date().toISOString(), quick, fights: {}, casts: {}, problems: [] };
const t0 = Date.now();
await new Promise((done) => {
  let next = 0, busy = 0, got = 0, last = 0; const BATCH = 30;
  const feed = (w) => { if (next >= J.length) { w.terminate(); if (!--busy) done(); return; } const b = J.slice(next, next + BATCH); next += b.length; w.postMessage(b); };
  for (let i = 0; i < nJobs; i++) { const w = new Worker(resolve(here, 'worker.mjs')); busy++;
    w.on('message', (res) => {
      for (const r of res) { if (r.err) { OUT.problems.push(r); continue; }
        (OUT.fights[r.ev] || (OUT.fights[r.ev] = [])).push([r.key, r.s, r.w === 'draw' ? 'd' : r.w, +(r.hA - r.hB).toFixed(3), r.t, r.m]);
        const h = r.key.split('|')[0], C = (OUT.casts[r.ev] || (OUT.casts[r.ev] = {})), x = C[h] || (C[h] = { n: 0 }); x.n++; for (const [k, v] of Object.entries(r.c || {})) x[k] = (x[k] || 0) + v; }
      got += res.length; const now = Date.now(); if (now - last > 30000) { last = now; const el = (now - t0) / 1000; console.error(`  ${got}/${J.length}, ${el.toFixed(0)} s, ~${(el / got * (J.length - got) / 60).toFixed(1)} min left`); } feed(w); });
    w.on('error', (e) => { console.error('worker error', e); OUT.problems.push({ err: String(e) }); });
    feed(w); }
});
console.error(`played in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${OUT.problems.length} problems`);
const dir = resolve(ROOT, 'docs/herobal20/data'); mkdirSync(dir, { recursive: true });
writeFileSync(resolve(dir, label + '.json'), JSON.stringify(OUT));
const { strength, printTable } = await import('./strength.mjs');
const cmp = opt('compare') ? strength(JSON.parse(readFileSync(resolve(dir, opt('compare') + '.json'), 'utf8'))) : null;
printTable(strength(OUT), cmp);
