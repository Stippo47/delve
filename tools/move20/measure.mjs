// Lane move20 (round 20b): how heroes pick targets and keep out of crowds, over many seeded battle-mode fights. Run it
// with the lane on and off (MOVE20=0) on the same seeds.
//   node tools/move20/measure.mjs [--n 1] [--json out.json] [--sets groups,swarms,mixed]
// groups  the 15 party-against-foes sets of tools/agile20/measure.mjs, 6 seeds each
// swarms  a random 3-hero party against many small foes (rats, goblins, bats, bees, wolves, rattlers), 10 each
// mixed   a random 3-hero party against one of the groups' foe sets, 60 fights (for win rates by role)
// What counts, per hero (summons and the Mob's bodies left out):
//   surrounded  seconds with 3 or more foes able to reach it (a foe that isn't a shooter, within its reach + 10)
//   taken       damage that met its health, a minute alive
//   switches    its target changed to another living foe while the old one still stood; useful if it then hurt the
//               new one within 3 s and the switch was not back to the one it left inside 2 s (a flicker)
//   overkill    damage past the last of a foe's health, of all the damage heroes did; wasted shots: plain shots that hit
//               nobody, of all plain shots
import PATH from 'node:path'; import URL_ from 'node:url'; import FS from 'node:fs';
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const here = PATH.dirname(URL_.fileURLToPath(import.meta.url)), root = PATH.resolve(here, '..', '..');
const imp = (f) => import(URL_.pathToFileURL(PATH.join(root, 'js', f)).href);
globalThis.location = { search: '?x' }; globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const B = await imp('battle.js'), { setSeed, dist } = await imp('util.js'), { freshSave } = await imp('save.js'), P = await imp('progress.js');
const { AUDIT, ownerOf } = await imp('stats.js'), { HEROES, HERO_IDS } = await imp('heroes.js');
const { MV } = await imp('move20.js');
if (opt('mv')) Object.assign(MV, JSON.parse(opt('mv'))); // --mv '{"crowd":false}': one part off, or other numbers
const N = +opt('n', 1), DT = 1 / 60, SETS = opt('sets', 'groups,swarms,mixed').split(',');
const save = freshSave(); save.cheat = true;
const parse = (s) => s.split(',').filter(Boolean).map((x) => { const [kn, rank] = x.split('@'), [k, n] = kn.split('*'); return { k, n: +n || 1, rank: +rank || 0 }; });
const level = (ids, lvl) => { for (const id of ids) { const hv = save.heroes[id]; if (!hv) continue; hv.owned = true; hv.level = lvl; hv.nodes = {}; hv.points = P.START_POINTS + lvl - 1; P.autoSpend(save, id); } };

const roleK = (u) => HEROES[u.kind] ? HEROES[u.kind].role : 'other';
const isHero = (u) => u.def.team === 'hero' && !u.summon && !u.partOf && HEROES[u.kind];
const R = {}; // by set kind, then by role: { secs, surr, taken, sw, useful, flick, overkill, dmg, shots, missed, fights, won }
const row = (set, role) => { const a = R[set] || (R[set] = {}); return a[role] || (a[role] = { secs: 0, surr: 0, taken: 0, sw: 0, useful: 0, flick: 0, overkill: 0, dmg: 0, shots: 0, missed: 0, fights: 0, won: 0, crowd: 0 }); };
let CUR = 'groups', hits = new Map(), switches = [];
AUDIT.on = (ev, w, u, src, amt, o = {}) => {
  if (ev === 'hurt' && u && amt > 0) {
    if (isHero(u)) row(CUR, roleK(u)).taken += amt;
    const r = src ? ownerOf(src) : null;
    if (r && isHero(r) && u.team !== r.team) {
      const x = row(CUR, roleK(r)); x.dmg += amt; if (u.hp <= 0) x.overkill += -u.hp;
      let m = hits.get(r); if (!m) hits.set(r, m = new Map()); m.set(u, w.time);
    }
  } else if (ev === 'shotEnd' && o.plain && src && isHero(src)) { const x = row(CUR, roleK(src)); x.shots++; if (!o.hit) x.missed++; }
};
function fight(set, setup, seed) {
  CUR = set; setSeed(seed); hits = new Map(); switches = [];
  const run = B.newBattle(save, setup), w = run.world; globalThis.GAME = { run };
  const prev = new Map(); let t = 0;
  while (!run.summary && t < 240) {
    B.updateBattle(run, DT); t += DT;
    if (run.phase !== 'fight') continue;
    for (const u of w.units) {
      if (!isHero(u) || u.dead || u.downed) continue;
      const x = row(set, roleK(u)); x.secs += DT;
      let n = 0; for (const o of w.units) if (!o.dead && !o.downed && o.team !== u.team && !o.ethereal && o.def.role !== 'ranged' && !o.def.trap && !o.def.rig
        && dist(o.x, o.y, u.x, u.y) - o.r - u.r <= (o.def.range || 20) + 10) n++;
      if (n >= 3) x.surr += DT;
      if (u.m20 && u.m20.k > 0.5) x.crowd += DT;
      const p = prev.get(u), c = u.target;
      if (p && c && p !== c && !p.dead && !p.downed && !c.dead) switches.push({ u, from: p, to: c, t: w.time, role: roleK(u) });
      prev.set(u, c);
    }
  }
  for (let i = 0; i < switches.length; i++) {
    const s = switches[i], x = row(set, s.role); x.sw++;
    const back = switches.some((q, j) => j > i && q.u === s.u && q.to === s.from && q.t - s.t < 2);
    if (back) { x.flick++; continue; }
    // useful: it hurt the new one within 3 s (hits holds the last time only; replay by scanning is costly, so a later hit
    // inside the window counts too: good enough for a count)
    const m = hits.get(s.u), last = m && m.get(s.to);
    if (last != null && last >= s.t && last - s.t < 3.5) x.useful++;
    else if (last != null && last >= s.t) x.useful += 0.5; // (hit it, but later: half)
  }
  const s = run.summary, won = s && s.winner === 'a';
  const roles = new Set(setup.a.map((q) => HEROES[q.k] && HEROES[q.k].role).filter(Boolean));
  for (const r of roles) { const x = row(set, r); x.fights++; if (won) x.won++; }
  return { won, secs: s ? s.time : 240 };
}
let rs = 4242; const rnd = () => (rs = (rs * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const pickH = (n) => { const out = []; while (out.length < n) { const k = HERO_IDS[Math.floor(rnd() * HERO_IDS.length)]; if (!out.includes(k) && k !== 'mob') out.push(k); } return out; };
const FOES = [
  ['bat*10', 'paladin,archer', 19], ['ghost*5,banshee*2', 'paladin,berserker,cleric', 26], ['wisp*8,wolf*8', 'paladin,archer', 1],
  ['cherub*6,angel*4', 'tower,twinfang,archer,cleric', 17], ['cinderBat*8,imp*8', 'paladin,archer,cleric', 13], ['bee*10,wasp*6', 'tower,twinfang,archer,cleric', 18],
  ['spiritFrost*4,spiritFire*4,spiritPoison*3', 'paladin,berserker,cleric', 10], ['rattler*12,rattlerSpear*5', 'paladin,berserker,cleric,archer', 24],
  ['goblin*10,orc*4,ogre*2', 'paladin,berserker,cleric,archer', 11], ['sandSerpent*3', 'paladin,berserker,twinfang,cleric', 28], ['chainCrawler*3', 'paladin,berserker,twinfang,cleric', 40],
  ['golem*3,gildedGolem', 'tower,twinfang,archer,cleric', 40], ['slime*10,slimeBig*5', 'paladin,archer', 4], ['orc*6,ogre*2,wolfRider*3', 'engineer,beekeeper,quartermaster,shaman', 12],
  ['rattler*10,brute*2', 'mob,cleric,archer', 26],
];
const SWARMS = [['rat*18', 6], ['goblin*14', 10], ['bat*14', 14], ['bee*14', 16], ['wolf*10', 10], ['rattler*12', 20]];
const fights = { groups: [0, 0], swarms: [0, 0], mixed: [0, 0] };
const t0 = Date.now();
if (SETS.includes('groups')) for (const [foes, party, lvl] of FOES) for (let i = 0; i < 6 * N; i++) { level(party.split(','), lvl); const r = fight('groups', { tag: 'g', arena: B.homeOf(parse(foes)[0].k) || 'crypt', size: i % 2 ? 's' : 'l', a: parse(party), b: parse(foes) }, 7000 + i * 13); fights.groups[0]++; if (r.won) fights.groups[1]++; }
if (SETS.includes('swarms')) for (const [foes, lvl] of SWARMS) for (let i = 0; i < 10 * N; i++) { const h = pickH(3); level(h, lvl); const r = fight('swarms', { tag: 's', arena: B.homeOf(parse(foes)[0].k) || 'crypt', size: i % 2 ? 's' : 'l', a: h.map((k) => ({ k, n: 1 })), b: parse(foes) }, 3100 + i * 29); fights.swarms[0]++; if (r.won) fights.swarms[1]++; }
if (SETS.includes('mixed')) for (let i = 0; i < 60 * N; i++) { const h = pickH(3), [foes, , lvl] = FOES[i % FOES.length]; level(h, lvl); const r = fight('mixed', { tag: 'm', arena: B.homeOf(parse(foes)[0].k) || 'crypt', size: i % 2 ? 's' : 'l', a: h.map((k) => ({ k, n: 1 })), b: parse(foes) }, 5200 + i * 37); fights.mixed[0]++; if (r.won) fights.mixed[1]++; }

// ---- the report
const ROLES = ['tank', 'melee', 'skirmish', 'ranged', 'caster', 'support'];
const tot = (rows) => rows.reduce((a, x) => { for (const k in x) a[k] = (a[k] || 0) + x[k]; return a; }, {});
const line = (name, x) => { const min = x.secs / 60 || 1; return `${name.padEnd(9)} alive ${(x.secs / 60).toFixed(1).padStart(6)} min  surrounded ${(100 * x.surr / (x.secs || 1)).toFixed(1).padStart(5)}%  taken/min ${(x.taken / min).toFixed(1).padStart(6)}  dealt/min ${(x.dmg / min).toFixed(0).padStart(5)}  switches/min ${(x.sw / min).toFixed(2).padStart(5)} (useful ${x.sw ? (100 * x.useful / x.sw).toFixed(0) : '-'}%, flicker ${x.sw ? (100 * x.flick / x.sw).toFixed(0) : '-'}%)  overkill ${x.dmg ? (100 * x.overkill / (x.dmg + x.overkill)).toFixed(1) : '-'}%  missed shots ${x.shots ? (100 * x.missed / x.shots).toFixed(0) : '-'}%  won ${x.fights ? (100 * x.won / x.fights).toFixed(0) : '-'}% of ${x.fights}  crowd-move ${(100 * x.crowd / (x.secs || 1)).toFixed(0)}%`; };
const out = { move20: MV.target || MV.crowd, fights, R };
console.log(`move20 ${MV.target ? 'retarget on' : 'retarget off'}, ${MV.crowd ? 'crowd on' : 'crowd off'}   (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
for (const set of Object.keys(R)) {
  console.log(`\n== ${set}: party won ${fights[set][1]} of ${fights[set][0]}`);
  for (const r of ROLES) if (R[set][r]) console.log(line(r, R[set][r]));
  console.log(line('all', tot(Object.values(R[set]))));
}
if (opt('json')) FS.writeFileSync(opt('json'), JSON.stringify(out, null, 1));
