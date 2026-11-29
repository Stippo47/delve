// Round 20, lane tourney20: one of run.mjs's worker threads. Takes a batch of jobs, plays each, sends back the
// compact result: the fight's outcome, the role test's measure, and the tested heroes' work (casts, damage by source).
import { parentPort } from 'node:worker_threads';
import { fight } from './lib.mjs';
import { TEST } from './events.mjs';

// which units are "the hero being tested": brackets, both sides' first stack; a role test, Blue's stack T.me (0 by default)
function tested(job) {
  const T = TEST[job.ev];
  if (T) return job.key === '_base' ? [] : [['a', T.me || 0]];
  if (job.ev.startsWith('duel') || job.ev === 'duo') return [['a', 0], ['b', 0]];
  return [['a', 0]];
}
parentPort.on('message', (batch) => {
  const out = [];
  for (const job of batch) {
    let r, err = null;
    try { r = fight({ ...job.spec, sources: true }); } catch (e) { err = String(e && e.stack || e).split('\n').slice(0, 3).join(' / ').replace(/\(?file:\/\/\/[^) ]*?\/(js|tools)\//g, '$1/'); } // (no folder names in the results)
    if (err) { out.push({ ev: job.ev, key: job.key, s: job.s, err }); continue; }
    const T = TEST[job.ev];
    let m = null;
    if (T) { try { m = job.key === '_base' ? T.base.measure(r) : T.measure(r); } catch (e) { out.push({ ev: job.ev, key: job.key, s: job.s, err: 'measure: ' + e.message }); continue; } }
    const h = tested(job).map(([s, st]) => { const u = r.u.find((x) => x.s === s && x.st === st); return u && { s, k: u.k, dmg: u.dmg, taken: u.taken, heal: u.heal, down: u.down, casts: u.casts, src: u.src || {}, hsrc: u.hsrc || {} }; }).filter(Boolean);
    const foesDone = T && T.spec.toString().includes('endless') && r.w === 'a' ? 1 : 0; // a never-finished foe finished after all
    out.push({ ev: job.ev, key: job.key, s: job.s, w: r.w, t: r.t, up: r.up, hA: r.hA, hB: r.hB, lead: r.lead, m, h, foesDone });
  }
  parentPort.postMessage(out);
});
