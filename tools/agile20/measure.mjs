// Lane agile20 (round 20): how often blows, shots and abilities land, how long fights last, the time to kill for blows
// that land, and who wins, over many seeded battle-mode fights. The same seeds with the lane on and off.
//   node tools/agile20/measure.mjs [--q "?agile=0"] [--n 1] [--json out.json] [--sets duel,pair,foes]
// --n scales every set (1: 160 duels, 160 two-on-twos, 15 x 12 party-against-foes fights).
// What counts:
//   swing   a unit's own plain melee blow (sim.js tryAttack, and a wind-up's blow): landed if it met anyone
//   shot    a unit's own plain shot (sim.js tryAttack): landed if it touched a foe
//   ab      a hero's ability use: landed if it hurt a foe within 4 s (only abilities that hurt someone at least once
//           in these fights, either way: the --json files are compared by tools/agile20/compare.mjs)
//   ttk     from the first blow that landed on a unit to its fall, and the blows that landed on it (dots not counted)
import PATH from 'node:path'; import URL_ from 'node:url'; import FS from 'node:fs';
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const here = PATH.dirname(URL_.fileURLToPath(import.meta.url)), root = PATH.resolve(opt('root', PATH.join(here, '..', '..')));
const imp = (f) => import(URL_.pathToFileURL(PATH.join(root, 'js', f)).href);
globalThis.location = { search: opt('q', '?x') }; globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const B = await imp('battle.js'), { setSeed } = await imp('util.js'), { freshSave } = await imp('save.js'), P = await imp('progress.js');
const { AUDIT, sourceOf, ownerOf } = await imp('stats.js'), { HEROES, HERO_IDS } = await imp('heroes.js');
const { AG } = await imp('agile.js');
if (opt('ag')) { const o = JSON.parse(opt('ag')); for (const k in o) AG[k] = typeof o[k] === 'object' && !Array.isArray(o[k]) ? { ...AG[k], ...o[k] } : o[k]; } // --ag '{"dmgMul":1.3}': try other numbers
const N = +opt('n', 1), DT = 1 / 60, SETS = opt('sets', 'duel,pair,foes').split(',');
const save = freshSave(); save.cheat = true;
const parse = (s) => s.split(',').filter(Boolean).map((x) => { const [kn, rank] = x.split('@'), [k, n] = kn.split('*'); return { k, n: +n || 1, rank: +rank || 0 }; });
const level = (ids, lvl) => { for (const id of ids) { const hv = save.heroes[id]; if (!hv) continue; hv.owned = true; hv.level = lvl; hv.nodes = {}; hv.points = P.START_POINTS + lvl - 1; P.autoSpend(save, id); } };

// ---- the counting
const C = { swing: { hero: [0, 0], foe: [0, 0] }, shot: { hero: [0, 0], foe: [0, 0] }, abAll: {}, dodge: 0, ttk: [], blows: [], fights: [] };
let casts = new Map(), first = new Map(), nBlows = new Map(), dead = new Set();
let CUR = 'duel'; const BS = {}; const bs = () => BS[CUR] || (BS[CUR] = { swing: [0, 0], shot: [0, 0] });
const sideK = (u) => (u && u.def && u.def.team === 'hero' ? 'hero' : 'foe');
AUDIT.on = (ev, w, u, src, amt, o = {}) => {
  if (ev === 'swing') { const c = C.swing[sideK(u)]; c[0]++; if (o.n > 0) c[1]++; bs().swing[0]++; if (o.n > 0) bs().swing[1]++; }
  else if (ev === 'shotEnd') { if (o.plain && src) { const c = C.shot[sideK(src)]; c[0]++; if (o.hit) c[1]++; bs().shot[0]++; if (o.hit) bs().shot[1]++; } }
  else if (ev === 'dodge') C.dodge++;
  else if (ev === 'cast' && u && u.kit) { const k = u.id + ':' + o.ab; const c = { t: w.time, hit: false, ab: o.ab }; casts.set(k, c); const a = C.abAll[o.ab] || (C.abAll[o.ab] = { n: 0, hit: 0, dmg: 0 }); a.n++; }
  else if (ev === 'hurt' && u && amt > 0) {
    const by = src, rootU = by ? ownerOf(by) : null;
    if (rootU && rootU.kit && rootU.team !== u.team) { const s = sourceOf(by, rootU, o); if (s.startsWith('ab:')) { const ab = s.slice(3), c = casts.get(rootU.id + ':' + ab); const a = C.abAll[ab]; if (a) a.dmg += amt; if (c && !c.hit && w.time - c.t < 4) { c.hit = true; if (a) a.hit++; } } }
    if (!o.dot && !u.summon && !u.ballOf && !u.def.rig && u.maxHp >= 20) {
      if (!first.has(u)) first.set(u, w.time); nBlows.set(u, (nBlows.get(u) || 0) + 1);
      if (u.hp <= 0 && !dead.has(u)) { dead.add(u); C.ttk.push(w.time - first.get(u)); C.blows.push(nBlows.get(u)); }
    }
  }
};
function fight(setup, seed) {
  CUR = setup.tag.startsWith('foes') ? 'crowds' : setup.tag;
  setSeed(seed); casts = new Map(); first = new Map(); nBlows = new Map(); dead = new Set();
  const run = B.newBattle(save, setup); globalThis.GAME = { run };
  let t = 0; while (!run.summary && t < 240) { B.updateBattle(run, DT); t += DT; }
  const s = run.summary; C.fights.push({ set: setup.tag, secs: s ? s.time : 240, winner: s ? s.winner : 'none', a: setup.a.map((x) => x.k), b: setup.b.map((x) => x.k) });
}
// ---- the sets
let rs = 12345; const rnd = () => (rs = (rs * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const pickH = (n, not = []) => { const out = []; while (out.length < n) { const k = HERO_IDS[Math.floor(rnd() * HERO_IDS.length)]; if (!out.includes(k) && !not.includes(k)) out.push(k); } return out; };
const ARENAS = ['crypt', 'wildwood', 'sewers', 'warren'];
if (SETS.includes('duel')) for (let i = 0; i < 160 * N; i++) { const [a, b] = pickH(2); level([a, b], 8); fight({ tag: 'duel', arena: ARENAS[i % 4], size: 's', a: [{ k: a, n: 1, rank: 0 }], b: [{ k: b, n: 1, rank: 0 }] }, 500 + i * 17); }
if (SETS.includes('pair')) for (let i = 0; i < 160 * N; i++) { const h = pickH(4); level(h, 12); fight({ tag: 'pair', arena: ARENAS[i % 4], size: i % 2 ? 's' : 'l', a: h.slice(0, 2).map((k) => ({ k, n: 1, rank: 0 })), b: h.slice(2).map((k) => ({ k, n: 1, rank: 0 })) }, 9000 + i * 31); }
const FOES = [
  ['bat*10', 'paladin,archer', 19], ['ghost*5,banshee*2', 'paladin,berserker,cleric', 26], ['wisp*8,wolf*8', 'paladin,archer', 1],
  ['cherub*6,angel*4', 'tower,twinfang,archer,cleric', 17], ['cinderBat*8,imp*8', 'paladin,archer,cleric', 13], ['bee*10,wasp*6', 'tower,twinfang,archer,cleric', 18],
  ['spiritFrost*4,spiritFire*4,spiritPoison*3', 'paladin,berserker,cleric', 10], ['rattler*12,rattlerSpear*5', 'paladin,berserker,cleric,archer', 24],
  ['goblin*10,orc*4,ogre*2', 'paladin,berserker,cleric,archer', 11], ['sandSerpent*3', 'paladin,berserker,twinfang,cleric', 28], ['chainCrawler*3', 'paladin,berserker,twinfang,cleric', 40],
  ['golem*3,gildedGolem', 'tower,twinfang,archer,cleric', 40], ['slime*10,slimeBig*5', 'paladin,archer', 4], ['orc*6,ogre*2,wolfRider*3', 'engineer,beekeeper,quartermaster,shaman', 12],
  ['rattler*10,brute*2', 'mob,cleric,archer', 26],
];
if (SETS.includes('foes')) for (const [foes, party, lvl] of FOES) for (let i = 0; i < 12 * N; i++) { level(party.split(','), lvl); fight({ tag: 'foes:' + foes, arena: B.homeOf(parse(foes)[0].k) || 'crypt', size: i % 2 ? 's' : 'l', a: parse(party), b: parse(foes) }, 7000 + i * 13); }

// ---- the report
const pct = (c) => (c[0] ? (100 * c[1] / c[0]).toFixed(1) + '% of ' + c[0] : '-');
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0), med = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
const bySet = {}; for (const f of C.fights) { const k = f.set.startsWith('foes') ? 'foes' : f.set; (bySet[k] = bySet[k] || []).push(f.secs); }
const role = {}; for (const f of C.fights) if (f.set === 'duel' || f.set === 'pair') for (const [side, ks] of [['a', f.a], ['b', f.b]]) for (const k of ks) { const r = HEROES[k].role, o = role[r] || (role[r] = [0, 0]); o[0]++; if (f.winner === side) o[1]++; }
const hero = {}; for (const f of C.fights) if (f.set === 'duel') for (const [side, ks] of [['a', f.a], ['b', f.b]]) for (const k of ks) { const o = hero[k] || (hero[k] = [0, 0]); o[0]++; if (f.winner === side) o[1]++; }
const foeSets = {}; for (const f of C.fights) if (f.set.startsWith('foes')) { const o = foeSets[f.set] || (foeSets[f.set] = { n: 0, partyWon: 0, secs: 0 }); o.n++; if (f.winner === 'a') o.partyWon++; o.secs += f.secs; }
const abTot = Object.values(C.abAll).filter((a) => a.dmg > 0).reduce((s, a) => [s[0] + a.n, s[1] + a.hit], [0, 0]);
const out = { q: opt('q', ''), bySet: BS, swing: C.swing, shot: C.shot, ab: abTot, abAll: C.abAll, dodges: C.dodge, ttk: { mean: mean(C.ttk), median: med(C.ttk), blows: mean(C.blows), n: C.ttk.length },
  secs: Object.fromEntries(Object.entries(bySet).map(([k, v]) => [k, +mean(v).toFixed(2)])), role, hero, foeSets, timeUps: C.fights.filter((f) => f.winner === 'none' || f.secs >= 239).length };
console.log(`settings ${out.q || '(default)'}`);
console.log(`melee blows landed: heroes ${pct(C.swing.hero)}, foes ${pct(C.swing.foe)}`);
console.log(`shots landed:       heroes ${pct(C.shot.hero)}, foes ${pct(C.shot.foe)}`);
console.log(`by set: ${Object.entries(BS).map(([k, v]) => `${k} melee ${pct(v.swing)}, shots ${pct(v.shot)}`).join('; ')}`);
console.log(`abilities landed:   ${pct(abTot)} (abilities that hurt anyone)   hidden dodges ${C.dodge}`);
console.log(`time to kill (first landed blow to fall): mean ${out.ttk.mean.toFixed(2)} s, median ${out.ttk.median.toFixed(2)} s, ${out.ttk.blows.toFixed(1)} blows, ${out.ttk.n} kills`);
console.log(`fight length: ${Object.entries(out.secs).map(([k, v]) => k + ' ' + v + ' s').join(', ')}   out of time ${out.timeUps}`);
console.log(`win rate by role (duels and pairs): ${Object.entries(role).map(([k, v]) => `${k} ${(100 * v[1] / v[0]).toFixed(0)}%`).join(', ')}`);
console.log(`party won: ${Object.values(foeSets).reduce((s, o) => s + o.partyWon, 0)} of ${Object.values(foeSets).reduce((s, o) => s + o.n, 0)}`);
if (opt('json')) FS.writeFileSync(opt('json'), JSON.stringify(out, null, 1));
