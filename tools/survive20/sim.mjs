// Headless Horde runs in Node (round 20, lane survive20): how long a party lasts, what it kills and buys, how big the
// crowd gets and what a step costs.
//   node tools/survive20/sim.mjs [--party paladin] [--n 4] [--max 1500] [--v]   (--party a,b,c,d; --n runs, seeds 1..n)
//   node tools/survive20/sim.mjs --sweep 1    every hero alone (--sweep 4: random parties of 4)
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
globalThis.location = { search: '?x' };
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const S = await import('../../js/survive.js');
const { setSeed } = await import('../../js/util.js');
const { freshSave } = await import('../../js/save.js');
const { HERO_IDS } = await import('../../js/heroes.js');
const save = freshSave(); save.cheat = true;
const DT = 1 / 60, MAX = +opt('max', 1500), v = args.includes('--v');
function one(party, seed) {
  setSeed(seed);
  const run = S.newSurvive(save, { party });
  let drift = 0, dropped = 0, t = 0, ms = 0, steps = 0, peak = 0, slow = 0, err = null, marks = [];
  try {
    while (!run.summary && t < MAX) {
      const a = performance.now(); S.updateSurvive(run, DT); const d = performance.now() - a; ms += d; steps++; if (d > 16) slow++;
      t += DT;
      for (const p of run.world.pickups) if (p.type === 'coin' && !p._seen) { p._seen = 1; dropped++; }
      if (steps % 60 === 0) { const hs = party.map((k) => run.heroes[k].unit); for (const u of hs) drift = Math.max(drift, Math.hypot(u.x - 16000, u.y - 16000)); const n = run.world.units.filter((u) => !u.dead && u.team === 'enemy').length; peak = Math.max(peak, n);
        if (v && steps % 900 === 0) console.log(`  ${Math.round(run.t)}s foes ${n} kills ${run.kills} bank ${run.bank.toFixed(1)} mult ${run.world.mult.toFixed(2)} ups ${party.map((k) => run.heroes[k].n + '/' + run.heroes[k].gold).join(' ')} mid ${run.mid ? Math.round(run.mid.x) + "," + Math.round(run.mid.y) : ""} hp ${party.map((k) => { const u = run.heroes[k].unit; return u.downed ? 'down' : Math.round(u.hp) + '/' + u.maxHp; }).join(' ')} ${(ms / steps).toFixed(2)}ms`); }
    }
  } catch (e) { err = e; }
  const sum = run.summary || S.summarizeSurvive(run);
  return { drift: Math.round(drift), bosses: sum.bosses.map((b) => b.k + "@" + Math.round(b.t)).join(" "), gold: `${run.gold}/${dropped}`, party, seed, time: sum.time, kills: sum.kills, ups: sum.heroes.map((h) => h.n), peak, ms: ms / steps, slow, err };
}
const runs = [];
const sweep = +opt('sweep', 0);
const SET = ['paladin', 'archer', 'cleric', 'pyromancer', 'berserker', 'huntress', 'grandpa', 'warhelm', 'necromancer', 'bard'];
if (args.includes('--set')) { for (const k of SET) for (let s = 1; s <= +opt('n', 1); s++) runs.push(one([k], s)); }
else if (sweep) {
  const n = +opt('n', 1);
  if (sweep === 1) for (const k of HERO_IDS) for (let s = 1; s <= n; s++) runs.push(one([k], s));
  else for (let s = 1; s <= +opt('n', 10); s++) { setSeed(900 + s); const pool = HERO_IDS.slice(); const p = []; while (p.length < sweep) p.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); runs.push(one(p, s)); }
} else {
  const party = opt('party', 'paladin').split(',');
  for (let s = 1; s <= +opt('n', 3); s++) runs.push(one(party, s));
}
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
for (const r of runs) console.log(`${r.party.join(',').padEnd(40)} seed ${r.seed} ${mmss(r.time)} kills ${r.kills} ups ${r.ups.join('/')} gold ${r.gold} peak ${r.peak} bosses [${r.bosses}] drift ${r.drift} step ${r.ms.toFixed(2)}ms slow ${r.slow}${r.err ? ' ERROR ' + (r.err.stack || r.err) : ''}`);
const ts = runs.map((r) => r.time).sort((a, b) => a - b);
console.log(`median ${mmss(ts[Math.floor(ts.length / 2)])}  min ${mmss(ts[0])}  max ${mmss(ts[ts.length - 1])}  errors ${runs.filter((r) => r.err).length}`);
