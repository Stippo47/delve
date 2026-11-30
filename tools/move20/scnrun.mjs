// Lane move20: a scenario of tools/move20/scn played headless on a few seeds (who won, when), the lane on or off.
//   node tools/move20/scnrun.mjs <id> [--seeds 1-6]   (MOVE20=0 in the environment: off)
globalThis.location = { search: '?x' }; globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const S = await import('../../js/show.js'), U = await import('../../js/util.js'), { freshSave } = await import('../../js/save.js'), fs = await import('node:fs');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const [a, b] = opt('seeds', '1-6').split('-').map(Number);
for (const id of args[0].split(',')) {
  const scn = JSON.parse(fs.readFileSync(new URL('./scn/' + id + '.json', import.meta.url))); const res = [];
  for (let sd = a; sd <= b; sd++) { const r = S.runShow({ ...freshSave(), cheat: true }, scn, sd, U.setSeed); res.push(sd + ':' + (r.winner === 'a' ? 'blue' : 'red') + '@' + r.t + '/hp' + Math.round(100 * r.run.sides.a.reduce((t, u) => t + Math.max(0, u.dead ? 0 : u.hp), 0) / r.run.sides.a.reduce((t, u) => t + u.maxHp, 0)) + '%'); }
  console.log(id, res.join(' '));
}
