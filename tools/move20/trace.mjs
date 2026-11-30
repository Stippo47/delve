// Lane move20: where one hero goes in a tools/move20/scn fight, printed every half second (x, y, the crowd mode, how
// many foes are on it, its target), headless. MOVE20=0: the lane off.
//   node tools/move20/trace.mjs <id> --seed N [--kind archer] [--secs 20]
globalThis.location = { search: '?x' }; globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const S = await import('../../js/show.js'), U = await import('../../js/util.js'), { freshSave } = await import('../../js/save.js'), fs = await import('node:fs');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const scn = JSON.parse(fs.readFileSync(new URL('./scn/' + args[0] + '.json', import.meta.url)));
U.setSeed(+opt('seed', 1)); const run = S.newShow({ ...freshSave(), cheat: true }, scn), w = run.world;
const kind = opt('kind', scn.blue[0].k), secs = +opt('secs', 20);
console.log(`room ${w.W} x ${w.H}`);
for (let i = 0; i < secs * 60 && !run.summary; i++) {
  S.updateShow(run, 1 / 60);
  if (i % 30) continue;
  const u = w.units.find((o) => o.kind === kind && !o.dead); if (!u) { console.log('gone'); break; }
  let n = 0, cx = 0, cy = 0; for (const o of w.units) if (o.team !== u.team && !o.dead) { const d = Math.hypot(o.x - u.x, o.y - u.y) - o.r - u.r; if (d < 40) n++; cx += o.x; cy += o.y; }
  const foes = w.units.filter((o) => o.team !== u.team && !o.dead).length;
  const m = u.m20 || {};
  console.log(`${(i / 60).toFixed(1).padStart(5)} ${u.x.toFixed(0).padStart(5)},${u.y.toFixed(0).padStart(5)} hp ${u.hp.toFixed(0).padStart(4)} mode ${u.mode.padEnd(8)} m20 ${(m.k || 0).toFixed(2)} n${m.n ?? '-'}/${m.nNear ?? '-'} lane ${m.lane != null ? (m.lane * 57.3).toFixed(0) : '-'}  on-it ${n}  foes ${foes} mid ${(cx / foes).toFixed(0)},${(cy / foes).toFixed(0)} tgt ${u.target ? u.target.kind + '#' + u.target.id : '-'}`);
}
