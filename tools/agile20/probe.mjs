// Lane agile20: one setup, how its blows land and how often its units step (a quick look while tuning).
//   node tools/agile20/probe.mjs --a berserker --b twinfang [--n 10] [--q ?agile=0]
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
globalThis.location = { search: opt('q', '?x') }; globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const B = await import('../../js/battle.js'), { setSeed } = await import('../../js/util.js'), { freshSave } = await import('../../js/save.js'), P = await import('../../js/progress.js'), { AUDIT } = await import('../../js/stats.js');
const save = freshSave(); save.cheat = true;
const parse = (s) => s.split(',').filter(Boolean).map((x) => { const [kn, rank] = x.split('@'), [k, n] = kn.split('*'); return { k, n: +n || 1, rank: +rank || 0 }; });
for (const s of [...parse(opt('a')), ...parse(opt('b'))]) { const hv = save.heroes[s.k]; if (hv) { hv.owned = true; hv.level = 8; hv.nodes = {}; hv.points = P.START_POINTS + 7; P.autoSpend(save, s.k); } }
const c = { swing: 0, swHit: 0, shot: 0, shHit: 0, steps: 0, winds: 0 }; let secs = 0;
AUDIT.on = (ev, w, u, src, amt, o = {}) => { if (ev === 'swing') { c.swing++; if (o.n) c.swHit++; } if (ev === 'shotEnd' && o.plain) { c.shot++; if (o.hit) c.shHit++; } };
for (let i = 0; i < +opt('n', 10); i++) { setSeed(100 + i); const run = B.newBattle(save, { arena: 'crypt', size: 's', a: parse(opt('a')), b: parse(opt('b')) }); globalThis.GAME = { run };
  let t = 0; while (!run.summary && t < 200) { B.updateBattle(run, 1 / 60); t += 1 / 60; for (const u of run.world.units) { if (u.act && u.act.type === 'step' && u.act.t === u.act.max) c.steps++; } } secs += t; }
console.log(c, (secs / +opt('n', 10)).toFixed(1) + ' s');
