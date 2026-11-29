// Round 20 (lane show20): run staged fights (js/show.js, scenarios/*.json) headless in Node, many seeds each, and
// rank them by how long the outcome stays in doubt.
//   node tools/show20/scan.mjs [ids...] [--n 24] [--seed0 1000] [--out docs/clips/show20/scan.json] [--v]
//   node tools/show20/scan.mjs rats-paladin --tune red.rat 60,80,100,120   try counts for one stack, pick the fairest
//   node tools/show20/scan.mjs rats-paladin --best 200                     the most dramatic of 200 seeds (to film)
// Per scenario: Blue's wins, the share of runs that are close (drama >= 0.45), the median length, the mean drama, and
// a score = fairness (4 p (1 - p), p Blue's win share) x mean drama: a scenario worth filming has a real chance
// either way AND runs that stay in doubt.
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
globalThis.location = { search: '?x' };
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const flagged = new Set(); for (let i = 0; i < args.length; i++) if (args[i].startsWith('--')) { flagged.add(i); if (!['--v', '--autotune'].includes(args[i])) flagged.add(i + 1); }
const ids = args.filter((a, i) => !flagged.has(i));
const S = await import(url.pathToFileURL(path.join(ROOT, 'js/show.js')));
const { setSeed } = await import(url.pathToFileURL(path.join(ROOT, 'js/util.js')));
const { freshSave } = await import(url.pathToFileURL(path.join(ROOT, 'js/save.js')));
const save = freshSave(); save.cheat = true;

export const loadScn = (id) => JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', id.endsWith('.json') ? id : id + '.json'), 'utf8'));
const all = fs.readdirSync(path.join(ROOT, 'scenarios')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
const list = ids.length ? ids : all;
const n = +opt('n', 24), seed0 = +opt('seed0', 1000);

function scan(scn, n, seed0) {
  const runs = [];
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    let r;
    try { r = S.runShow(save, scn, seed0 + i, setSeed); } catch (e) { console.log('  problem', scn.id, seed0 + i, e.stack.split('\n').slice(0, 3).join(' | ')); continue; }
    runs.push({ seed: seed0 + i, winner: r.winner, t: r.t, drama: r.drama, late: r.late, close: r.close, leads: r.leads, back: r.back, timeUp: r.timeUp, waves: r.waves, endStep: r.endStep });
  }
  const blue = runs.filter((r) => r.winner === 'a').length, p = runs.length ? blue / runs.length : 0;
  const mean = runs.reduce((s, r) => s + r.drama, 0) / Math.max(1, runs.length);
  const ts = runs.map((r) => r.t).sort((a, b) => a - b), med = ts[Math.floor(ts.length / 2)] || 0;
  const close = runs.filter((r) => r.drama >= 0.45).length / Math.max(1, runs.length);
  const timeUps = runs.filter((r) => r.timeUp).length;
  const fair = 4 * p * (1 - p);
  return { id: scn.id, n: runs.length, blueWins: blue, p: +p.toFixed(2), fair: +fair.toFixed(2), drama: +mean.toFixed(3), close: +close.toFixed(2),
    score: +(fair * mean).toFixed(3), median: +med.toFixed(1), min: ts[0], max: ts[ts.length - 1], timeUps, secs: +((Date.now() - t0) / 1000).toFixed(1), runs };
}
const line = (r) => `${r.id.padEnd(22)} blue ${String(r.blueWins).padStart(2)}/${r.n}  fair ${r.fair.toFixed(2)}  drama ${r.drama.toFixed(2)}  close ${Math.round(r.close * 100)}%  score ${r.score.toFixed(3)}  ${r.median}s (${r.min}-${r.max})${r.timeUps ? '  timeups ' + r.timeUps : ''}  [${r.secs}s]`;

// --autotune [ids]: for each scenario with a "tune" side ('red' or 'blue'), every count on that side (its stacks and
// waves) is scaled by one factor, found by halving, until Blue wins about half the time; the factor goes in
// tools/show20/tuned.json, which make-scenarios.mjs applies.
function scaled(scn, m) { const s2 = JSON.parse(JSON.stringify(scn)), sd = scn.tune; for (const st of [...(s2[sd] || []), ...(s2.waves || []).filter((w) => w.side === sd)]) st.n = Math.max(1, Math.round(st.n * m)); return s2; }
if (args.includes('--autotune')) {
  const file = path.join(ROOT, opt('tunefile', 'tools/show20/tuned.json')), tuned = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  for (const id of list) {
    const scn = loadScn(id); if (!scn.tune) continue;
    const more = scn.tune === 'red' ? -1 : 1; // more of red: Blue wins less
    let lo = Math.log(0.1), hi = Math.log(+opt('hi', 30)), best = null;
    for (let it = 0; it < 8; it++) {
      const mid = (lo + hi) / 2, m = Math.exp(mid), r = scan(scaled(scn, m), n, seed0);
      const err = Math.abs(r.p - 0.5);
      if (!best || err < best.err || (err === best.err && r.drama > best.drama)) best = { m, err, p: r.p, drama: r.drama, line: line(r) };
      console.log(`  ${id} x${m.toFixed(2)}: ${line(r)}`);
      if (r.p === 0.5) break;
      if ((r.p > 0.5) === (more < 0)) lo = mid; else hi = mid;
    }
    // counts are whole: the factor that gave the fairest counts
    tuned[id] = +best.m.toFixed(3);
    console.log(`${id}: x${best.m.toFixed(2)} -> ${best.line}`);
    fs.writeFileSync(file, JSON.stringify(tuned, null, 1));
  }
} else if (opt('tune')) {
  // --tune red.rat 60,80,100: the stack of that kind on that side set to each count in turn
  const [sd, k] = opt('tune').split('.'), counts = String(args[args.indexOf('--tune') + 2]).split(',').map(Number);
  const scn = loadScn(list[0]);
  for (const c of counts) {
    const s2 = JSON.parse(JSON.stringify(scn));
    const st = [...(s2[sd] || []), ...(s2.waves || []).filter((w) => w.side === sd)].filter((s) => s.k === k);
    for (const s of st) s.n = c;
    const r = scan(s2, n, seed0); console.log(`${k}*${c}: ` + line(r));
  }
} else if (opt('best')) {
  const scn = loadScn(list[0]), r = scan(scn, +opt('best'), seed0);
  console.log(line(r));
  // the most dramatic runs, a mix of winners: what to film
  const top = r.runs.slice().sort((a, b) => b.drama - a.drama).slice(0, 8);
  for (const x of top) console.log(`  seed ${x.seed}: ${x.winner === 'a' ? 'blue' : 'red'} in ${x.t}s  drama ${x.drama}  late ${x.late} close ${x.close} leads ${x.leads} back ${x.back}${x.waves ? ' waves ' + x.waves : ''} end step ${x.endStep}`);
  if (opt('out')) fs.writeFileSync(opt('out'), JSON.stringify({ id: scn.id, top, all: r.runs }, null, 1));
} else {
  const out = [];
  for (const id of list) { const scn = loadScn(id); scn.id = scn.id || id; const r = scan(scn, n, seed0); out.push(r); console.log(line(r)); }
  out.sort((a, b) => b.score - a.score);
  console.log('\nranked:'); for (const r of out) console.log(line(r));
  const o = opt('out'); if (o) { fs.mkdirSync(path.dirname(o), { recursive: true }); fs.writeFileSync(o, JSON.stringify(out.map((r) => ({ ...r, runs: args.includes('--v') ? r.runs : undefined })), null, 1)); }
}
