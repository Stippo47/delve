// Round 23 (lane fixes23): how far apart the Paladin and the friend he Guards are in real fights, to pick Guard's reach.
//   node tools/fixes23/guard-reach.mjs [--reach 0]   (with the lane's change, GUARD_REACH applies; this logs each cast)
globalThis.location = { search: '?x' };
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const B = await import('../../js/battle.js');
const { setSeed } = await import('../../js/util.js');
const { freshSave } = await import('../../js/save.js');
const K = await import('../../js/kits.js');
const save = freshSave(); save.cheat = true;
const parse = (s) => s.split(',').filter(Boolean).map((x) => { const [k, n] = x.split('*'); return { k, n: +n || 1, tier: 2 }; });
const casts = [], gaps = [];
const use0 = K.ABILITIES.guard.use;
let cur = null;
K.ABILITIES.guard.use = function (w, u, t, tier) { use0.call(this, w, u, t, tier); const a = u.guardOf; if (a && u.guardOfT === 5) casts.push(Math.hypot(a.x - u.x, a.y - u.y) - u.r - a.r); };
const parties = ['paladin,archer,frost,cleric', 'paladin,pyromancer,storm,cleric', 'paladin,berserker,archer', 'paladin,tower,necromancer,cleric'];
const foes = ['bandit*6,ogre', 'rattler*12', 'skeleton*6,rattlerBow*3', 'goblin*8,goblinBomber*2', 'bandit*4,crossbowman*3'];
for (const p of parties) for (const f of foes) for (let s = 0; s < 4; s++) {
  setSeed(500 + s);
  let run; try { run = B.newBattle(save, { arena: 'crypt', a: parse(p), b: parse(f) }); } catch (e) { continue; }
  let t = 0;
  while (!run.summary && t < 120) { B.updateBattle(run, 1 / 60); t += 1 / 60;
    if (Math.round(t * 60) % 30 === 0) { const w = run.world, pal = w.units.find((u) => u.kind === 'paladin' && !u.dead && !u.downed);
      if (pal) for (const o of w.units) if (o !== pal && o.team === pal.team && !o.dead && !o.downed && !o.summon) gaps.push(Math.hypot(o.x - pal.x, o.y - pal.y) - pal.r - o.r); } }
}
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return Math.round(s[Math.floor(p * (s.length - 1))]); };
console.log(`guard casts ${casts.length}: gap (edge to edge) p25 ${q(casts, .25)} p50 ${q(casts, .5)} p75 ${q(casts, .75)} p90 ${q(casts, .9)} max ${q(casts, 1)}`);
console.log(`paladin to friends, every half second (${gaps.length}): p25 ${q(gaps, .25)} p50 ${q(gaps, .5)} p75 ${q(gaps, .75)} p90 ${q(gaps, .9)}`);
