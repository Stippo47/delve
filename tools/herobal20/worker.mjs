// Round 20b, lane herobal20: a worker thread of run.mjs. Plays a batch, sends back the outcome, the role test's
// measure and the tested hero's casts (so an ability that never fires shows).
import { parentPort } from 'node:worker_threads';
import { fight } from '../tourney20/lib.mjs';
import { TEST } from '../tourney20/events.mjs';
parentPort.on('message', (batch) => {
  const out = [];
  for (const job of batch) {
    let r;
    try { r = fight(job.spec); } catch (e) { out.push({ ev: job.ev, key: job.key, s: job.s, err: String(e && e.message || e).slice(0, 200) }); continue; }
    const rt = /^t\d:r:(.*)$/.exec(job.ev), T = rt && TEST[rt[1]];
    let m = null; if (T) { try { m = T.measure(r).score; } catch (e) { m = null; } }
    const me = r.u.find((u) => u.s === 'a' && u.st === (T ? T.me || 0 : 0));
    out.push({ ev: job.ev, key: job.key, s: job.s, w: r.w, hA: r.hA, hB: r.hB, t: r.t, m, c: me ? me.casts : {} });
  }
  parentPort.postMessage(out);
});
