// The Horde (round 20, lane survive20): a survivors mode. The designer, word for word: "Also make a vampire survivors
// like mode. Endless open room, endless waves of many weaker enemies (that gradually scale to stronger ones). The hero
// (or heroes) will pick up gold which will make them upgrade something on their skilltree automatically. Give them slow
// passive healing".
// Still an autobattler: the heroes fight on their own. The ground has no walls and no edge in sight (a world so big
// the party never nears its rim, drawn round the camera each frame: survive-art.js), the horde pours in from just off
// screen, all round, and keeps coming: more of it, then tougher kinds, then elites, then majors, and every few minutes
// a named boss. Each hero starts with nothing bought on its skill web; the gold it walks over is its own, and as soon
// as it has the price the next node is bought for it (a burst and the node's icon over its head). Everyone mends slowly.
// A run is a run-shaped object ({ mode: 'survive', world, phase, t, ... }) so main.js can step and draw it like a run.
// Phases: 'fight', then 'over' (the last hero down; the field plays on a moment before the result).
// Nothing is earned or lost at the camp (like a battle): the best time is kept on the save (save.survive).
import { makeWorld, step, spawn, puff } from './sim.js';
import { DEFS, levelHp } from './units.js';
import { HEROES, HERO_IDS, treeFor } from './heroes.js';
import { initKit, refreshKit } from './kits.js';
import { battleFoe, RANK_MULT, R12_MULT, RANK_COST } from './dungeon.js';
import { floorTheme } from './themes.js';
import { newStats } from './stats.js';
import { rand, rrange, rint, chance, clamp, dist, TAU } from './util.js';
import { drawSurviveGround, drawSurviveOver } from './survive-art.js';

// ---------------------------------------------------------------- the numbers (tools/survive20/sim.mjs tunes them)
export const PARTY_MAX = 4;
const WORLD = 32000;               // the field: so big the party never comes near its rim (the camera shows ~1300 of it; a lone shooter kiting
                                   // the crowd drifts ~3000 a minute, so ~5 minutes of nothing but running away would reach it). sim.js
                                   // builds its path grid over it only when a wall is raised (~20 ms here)
const MID = WORLD / 2;
export const REGEN = 0.006;        // of its health a second, every hero standing (a full mend in under three minutes)
// on the field at once: past it, the horde waits (and its budget keeps). 100 keeps a step near 3 ms on this PC with a
// party of four (tools/survive20/sim.mjs); ?hordecap=N tries another.
export const MAX_FOES = (() => { try { const q = +new URLSearchParams(location.search).get('hordecap'); return q > 0 ? q : 100; } catch { return 100; } })();
const TETHER = 430;                // a hero of a party fights only foes this near the party's middle
const STRAY = 330;                 // and walks back to the others when it is this far from the middle (back to half of it)
const FAR = 1500;                  // a foe this far from the party is a straggler: it is brought round to come in again
const COIN_LIFE = 60;              // seconds a coin lies before it fades
const BANK_MAX = 60;               // budget points the horde can save up while at its cap
// How strong the horde is (the dungeons' strength, dungeon.js RANK_MULT: the Wildwood's first floor is 0.75), by time.
export const strengthAt = (t) => START_MULT + t * 0.006 + Math.pow(t / 300, 2) * 0.3;
// and how hard its blows land, apart from that (a dungeon's weak foes still hit at two thirds: a sea of them would bite
// a hero to bits; here the first rats nip, and the bite grows with the clock)
export const hitAt = (t) => (0.35 + 0.5 * Math.min(1, t / 360) + t / 1500) * HIT_K;
const HIT_K = 0.72; // (0.48.0, agile20: a blow that lands hits 1.6x as hard; the horde's bite set back by about that, less what the misses take off)
const START_MULT = 0.3; // (the rats at the start are about half the Wildwood's: one blow each, a sea to plough through)
// How much comes a second, in prices.js cost points (rats are 1, a bandit 3, a troll 8), for one hero; the party's size
// scales it (PARTY_RATE). A pulse every so often brings a thicker wave.
export const rateAt = (t) => 1.5 + t * 0.009 + Math.pow(t / 300, 2) * 1.1;
const PARTY_RATE = [1, 1.3, 1.6, 1.85];
// a coin is worth more in a party: the crowd is held to MAX_FOES, so four heroes share about the kills one would
// make, and with one purse each would level at a quarter of the pace (they fell no later than a hero alone)
const PARTY_GOLD = [1, 1.6, 2.1, 2.5];
const PULSE = { every: 40, len: 7, mul: 2 };  // every 40 s, 7 s of a wave twice as thick ("waves thickening")
// elites and majors, by time: a chance per foe, rising
export const eliteAt = (t) => clamp((t - 150) / 450, 0, 1) * 0.16;
export const majorAt = (t) => clamp((t - 300) / 600, 0, 1) * 0.07;
// a named boss at BOSS_FIRST seconds and every BOSS_EVERY after (the floors' mini-bosses that need no hall of their own), in this order
export const BOSS_FIRST = 180, BOSS_EVERY = 240;
const BOSSES = ['banditChief', 'alpha', 'graveWarden', 'pitLord', 'heraldLight'];
const BOSS_HP = [0.6, 0.85, 1, 1.15];      // x its health, by party size (a lone hero meets a lighter one)
// What comes, by time (s): each kind joins the mix at its time with its weight; older kinds stay in it, thinning
// (their weight halves every FADE seconds past their time, down to a floor), so the sea of rats never quite dries up.
const FADE = 240, FLOOR_W = 0.2;
const COMING = [
  [0, 'rat', 6, [4, 8]], [0, 'mouse', 3, [4, 7]],
  [25, 'slimeSmall', 2.5, [4, 7]], [70, 'slime', 1.5, [1, 2]], [45, 'bat', 2, [3, 5]], [55, 'scarab', 2.5, [4, 7]], [60, 'bee', 2, [4, 7]],
  [80, 'wolf', 2.5, [2, 4]], [90, 'goblin', 2.5, [2, 4]], [100, 'imp', 2, [2, 4]], [110, 'goblinSpear', 1.5, [2, 3]], [120, 'cherub', 1.5, [2, 3]], [125, 'ratPlague', 2, [3, 5]],
  [140, 'frostWolf', 2, [2, 4]], [150, 'bandit', 2, [1, 3]], [160, 'rattler', 2.5, [2, 3]], [170, 'hellhound', 2, [2, 3]], [180, 'rattlerBow', 1.2, [1, 2]], [190, 'hobgoblin', 2, [1, 2]],
  [200, 'lizardBlade', 1.5, [1, 2]], [210, 'banditDagger', 1.5, [1, 3]], [220, 'ghost', 1.2, [1, 2]], [230, 'cinderBat', 1.5, [2, 3]], [240, 'spiderHunter', 1.2, [1, 2]],
  [260, 'banditAxe', 1.5, [1, 2]], [270, 'rattlerMace', 1.5, [1, 2]], [280, 'direWolf', 1.5, [1, 2]], [290, 'snowman', 1, [1, 1]], [300, 'jackal', 1, [1, 2]],
  [330, 'orc', 1.5, [1, 2]], [350, 'boar', 1.2, [1, 1]], [370, 'lizardman', 1.2, [1, 1]], [390, 'devil', 1.2, [1, 1]], [410, 'mummy', 1, [1, 1]], [430, 'wolfRider', 1, [1, 1]], [450, 'angel', 0.8, [1, 1]],
  [480, 'brute', 1, [1, 1]], [500, 'banditBrute', 1, [1, 1]], [520, 'croc', 0.8, [1, 1]], [540, 'dragonborn', 0.8, [1, 1]], [560, 'automaton', 0.8, [1, 1]],
  [600, 'troll', 0.8, [1, 1]], [630, 'ogre', 0.8, [1, 1]], [660, 'yeti', 0.7, [1, 1]], [690, 'demon', 0.7, [1, 1]], [720, 'golem', 0.6, [1, 1]],
].filter(([, k]) => DEFS[k]);
const costOf = (k) => (DEFS[k] && DEFS[k].cost) || 3;

// ---------------------------------------------------------------- a run
// opts: { party: [heroId...] (1-4), seed? } The heroes come in at level 1 with nothing bought (they grow in the run).
export function surviveRoster(save) {
  const dev = !!save.cheat || !!save.battleDev;
  return HERO_IDS.filter((h) => dev || (save.heroes[h] && save.heroes[h].owned));
}
export function newSurvive(save, opts = {}) {
  const party = (opts.party || []).filter((k) => HEROES[k]).slice(0, PARTY_MAX);
  const w = makeWorld(WORLD, WORLD);
  const T = floorTheme('wildwood', 1);
  w.theme = T; w.mult = strengthAt(0);
  w.cells = [{ c: 0, r: 0, x: 0, y: 0, w: WORLD, h: WORLD }]; w.shape = 'horde'; w.chunks = { nc: 1, nr: 1 };
  w.entry = w.cells[0]; w.exits = [w.cells[0]]; w.doorIn = { x: -9999, y: -9999 }; w.doors = []; w.toVisit = []; w.wp = null; w.decor = [];
  w.looseGap = 120;
  w.stats = newStats(party);
  const run = { mode: 'survive', theme: 'wildwood', floor: 1, depth: 1, party, hired: [], heroes: {}, world: w, phase: 'fight', t: 0, fade: 1,
    coins: 0, gems: 0, save, banner: null, summary: null, kills: 0, gold: 0, bank: 4, nextBoss: BOSS_FIRST, bossN: 0, bosses: [],
    view: { x: 640, y: 320 }, ups: [], spawnT: 0, strayT: 0, log: [] };
  w.survive = run;
  w.drawGround = drawSurviveGround;
  w.drawOver = (ctx, ww, view) => drawSurviveOver(ctx, run, view);
  // the party at the middle of the field, close together
  party.forEach((k, i) => {
    const a = i / Math.max(1, party.length) * TAU + 0.4, d = party.length > 1 ? 46 : 0;
    const u = spawn(w, k, MID + Math.cos(a) * d, MID + Math.sin(a) * d, { level: 1, potions: 0, trinkets: [] });
    u.svBase = { dmgMul: u.dmgMul, maxHp: u.maxHp, armor: u.armor || 0, def: u.def };
    // each hero comes with its first ability (a support with nothing would only stand and be bitten); gold buys the rest
    const first = HEROES[k].abilities[0].id + '1', nodes = webOf(k).some((n) => n.id === first) ? { [first]: 1 } : {};
    initKit(u, k, { nodes: { ...nodes } }, 1);
    const hs = { level: 1, xp: 0, gold: 0, picked: 0, n: 0, nodes, bought: [], lv: 1, points: 0, want: null, unit: u };
    run.heroes[k] = hs;
  });
  // the party keeps together (else four heroes chase the horde four ways, and the camera, at their middle, shows
  // empty grass): a hero takes on only foes near the party's anchor, the nearer the better (sim.js chooseTarget w.pick)
  w.pick = (u, o) => { const c = run.mid; if (!c || run.party.length < 2) return 0; const d = dist(o.x, o.y, c.x, c.y); return d > TETHER ? null : -d / 700; };
  // gold: in a party it goes into one purse that levels whoever is furthest behind (a shooter or a healer at the back
  // picks up little, and would never grow); ?hordegold=own: each hero keeps what it walks over
  w.on.coin = (p, h) => { const k = ownerHero(run, h), v = (p.v || 1) * PARTY_GOLD[run.party.length - 1]; run.gold += v; if (!k) return; run.heroes[k].picked += v; const to = OWN_GOLD ? k : behind(run) || k; run.heroes[to].gold += v; };
  w.on.kill = (u) => { if (u.team === 'enemy' || u.trueTeam === 'enemy') { run.kills++; if (u.svBoss) run.bosses.push({ k: u.kind, t: run.t }); } if (u.def.onDeath) u.def.onDeath(w, u); };
  w.on.heroDown = (u) => { run.log.push({ t: run.t, ev: 'down', k: u.kind }); };
  // the first trickle right away, just off screen
  for (let i = 0; i < 2; i++) sendGroup(run, 'rat', rint(4, 6), 0);
  return run;
}
const OWN_GOLD = (() => { try { return new URLSearchParams(location.search).get('hordegold') === 'own'; } catch { return false; } })();
// The standing hero furthest behind: the lowest level, counting the gold it has toward the next.
function behind(run) {
  let best = null, bs = Infinity;
  for (const k of run.party) { const hs = run.heroes[k], u = hs.unit; if (!u || u.dead || u.downed) continue; const s = hs.lv + hs.gold / priceOf(hs.lv); if (s < bs) { bs = s; best = k; } }
  return best;
}
// The hero whose purse a coin goes into: a pet's or summon's pickup is its owner's.
function ownerHero(run, h) {
  let o = h; for (let i = 0; i < 4 && o && !run.heroes[o.kind]; i++) o = o.summonBy || o.partOf || null;
  return o && run.heroes[o.kind] ? o.kind : null;
}

// ---------------------------------------------------------------- the step
export function updateSurvive(run, dt) {
  const w = run.world;
  run.fade = Math.max(0, run.fade - dt * 2.5);
  if (run.banner && (run.banner.t -= dt) <= 0) run.banner = null;
  if (run.phase !== 'fight') { run.endT = (run.endT || 0) + dt; if (run.endT < 2.2) step(w, dt); else if (!run.summary) summarizeSurvive(run); return; }
  if (w.hitstop > 0) { w.hitstop -= dt; return; }
  run.t += dt;
  step(w, dt);
  const heroes = run.party.map((k) => run.heroes[k].unit).filter((u) => u && !u.dead && !u.downed);
  if (!heroes.length) { run.phase = 'over'; run.endT = 0; return; }
  // the slow mend
  for (const u of heroes) if (u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * REGEN * dt);
  run.mid = anchorOf(heroes);
  // with nothing to fight a hero walks to the room's waypoint (sim.js; in a dungeon, on through the room): here a spot by
  // the anchor, a little toward the field's middle, so a lull draws the party back in, never off toward an edge
  { const a = run.mid, dx = MID - a.x, dy = MID - a.y, l = Math.hypot(dx, dy) || 1, k = Math.min(l, 140) / l; w.wp = { x: a.x + dx * k, y: a.y + dy * k }; }
  together(run, heroes);
  // the camera (render.js w.camAt) on the biggest knot of heroes, not their middle: two heroes cut apart would leave
  // it on empty grass between them
  { let best = null, bn = -1; for (const u of heroes) { let n = 0, x = 0, y = 0; for (const o of heroes) if (dist(u.x, u.y, o.x, o.y) < 420) { n++; x += o.x; y += o.y; } if (n > bn || (n === bn && u === run.mid.u)) { bn = n; best = { x: x / n, y: y / n }; } }
    const c = w.camAt || (w.camAt = { x: best.x, y: best.y }); c.x = best.x; c.y = best.y; }
  horde(run, heroes, dt);
  for (const p of w.pickups) if (p.type === 'coin' && !p.sv) { p.sv = 1; p.life = COIN_LIFE; } // (sim.js gives a coin 25 s; here it lies longer, as a crowd keeps the heroes busy)
  for (const k of run.party) shop(run, k);
  for (const f of run.ups) f.t += dt;
  if (run.ups.length && run.ups[0].t > 2.2) run.ups = run.ups.filter((f) => f.t <= 2.2);
}

// The party's anchor: the sturdiest hero standing (a front-liner before a shooter). The others keep near it, so a
// shooter kiting back from the crowd doesn't drag the whole party across the field (the front-liner holds its ground).
const FRONT = { tank: 0, melee: 1, skirmish: 2 };
function anchorOf(heroes) {
  let best = null, bs = -Infinity;
  for (const u of heroes) { const r = u.def.heroRole || u.def.role, s = -(FRONT[r] ?? 3) * 1000 + u.maxHp; if (s > bs) { bs = s; best = u; } }
  return { x: best.x, y: best.y, u: best };
}
// A hero that strays too far from the others walks back to them (and is let go once it is among them again).
function together(run, heroes) {
  const c = run.mid;
  for (const u of heroes) {
    if (u === c.u) { if (u.forcedGoal && u.forcedGoal.sv) u.forcedGoal = null; continue; }
    const d = dist(u.x, u.y, c.x, c.y), g = u.forcedGoal;
    if (g && g.sv) { if (d < STRAY * 0.5 || heroes.length < 2) u.forcedGoal = null; else { g.x = c.x; g.y = c.y; u.passUntil = run.world.time + 0.05; } } // (it slips through the crowd on its way: the horde's bodies walled a hero off from the rest)
    else if (!g && heroes.length > 1 && d > STRAY) u.forcedGoal = { x: c.x, y: c.y, sv: true };
  }
}
// The party's middle, and how far the screen reaches round it (main.js keeps run.view up to date from the camera).
function middle(heroes) { let x = 0, y = 0; for (const u of heroes) { x += u.x; y += u.y; } return { x: x / heroes.length, y: y / heroes.length }; }
const foeCount = (w) => { let n = 0; for (const u of w.units) if (!u.dead && (u.trueTeam || u.team) === 'enemy') n++; return n; };

// The horde: a budget that fills by the second; groups bought from it as it allows, each from one spot just off screen.
function horde(run, heroes, dt) {
  const w = run.world, t = run.t;
  w.mult = strengthAt(t);
  const pulse = (t % PULSE.every) > PULSE.every - PULSE.len ? PULSE.mul : 1;
  if (pulse > 1 && !run.pulsing) { run.pulsing = true; run.waves = (run.waves || 0) + 1; } else if (pulse === 1) run.pulsing = false;
  run.bank = Math.min(BANK_MAX, run.bank + rateAt(t) * PARTY_RATE[run.party.length - 1] * pulse * dt);
  run.spawnT -= dt;
  const n = foeCount(w);
  if (run.spawnT <= 0 && n < MAX_FOES) {
    run.spawnT = rrange(0.25, 0.6);
    const k = rollKind(t), c = costOf(k);
    if (run.bank >= c) {
      const [p0, p1] = packOf(k);
      const most = Math.max(1, Math.min(rint(p0, p1), Math.floor(run.bank / c), MAX_FOES - n));
      run.bank -= sendGroup(run, k, most, t);
    }
  }
  if (t >= run.nextBoss) { run.nextBoss += BOSS_EVERY; sendBoss(run); }
  // stragglers: anything left far behind comes round again from just off screen (a shooter stuck on a far-off kite too)
  run.strayT -= dt;
  if (run.strayT <= 0) {
    run.strayT = 1;
    const m = middle(heroes);
    for (const u of w.units) {
      if (u.dead || u.team !== 'enemy' || u.svBoss || u.linkTo || u.partOf) continue;
      if (dist(u.x, u.y, m.x, m.y) > FAR) { const p = edgeSpot(run, m, u.r); u.x = p.x; u.y = p.y; u.kx = u.ky = 0; u.path = null; }
    }
  }
}
function rollKind(t) {
  let tot = 0; const list = [];
  for (const [at, k, wt] of COMING) { if (at > t) break; const age = t - at, f = Math.max(FLOOR_W, Math.pow(0.5, Math.max(0, age - 60) / FADE)); list.push([k, wt * f]); tot += wt * f; }
  let r = rand() * tot;
  for (const [k, v] of list) { r -= v; if (r <= 0) return k; }
  return list[list.length - 1][0];
}
const packOf = (k) => { const e = COMING.find((c) => c[1] === k); return (e && e[3]) || [1, 1]; };
// Just off screen, all round: a spot on the ring the screen's corners make round the party's middle, a bit past it.
// Now and then a spot on the party's far side from the field's middle keeps it near the middle (it never sees an edge).
function edgeSpot(run, m, r = 20) {
  const hx = run.view.x + 70 + r, hy = run.view.y + 70 + r;
  let a = rand() * TAU;
  const off = dist(m.x, m.y, MID, MID);
  if (off > 600 && chance(clamp((off - 600) / 1500, 0, 0.85))) a = Math.atan2(m.y - MID, m.x - MID) + rrange(-0.9, 0.9); // (from the far side: a crowd pressing on a party shoves it back toward the middle; from the near side it shoved it away)
  // the point where the ray from the middle leaves the screen's box, pushed out a little
  const cx = Math.cos(a), cy = Math.sin(a), k = Math.min(Math.abs(cx) > 1e-6 ? hx / Math.abs(cx) : 1e9, Math.abs(cy) > 1e-6 ? hy / Math.abs(cy) : 1e9);
  return { x: clamp(m.x + cx * k, 80, WORLD - 80), y: clamp(m.y + cy * k, 80, WORLD - 80), a };
}
// A group of n of a kind from one spot just off screen; each may come up elite or major. Gives what it cost.
function sendGroup(run, k, n, t) {
  const w = run.world, heroes = run.party.map((h) => run.heroes[h].unit).filter((u) => u && !u.dead && !u.downed);
  if (!heroes.length) return 0;
  const m = middle(heroes), p = edgeSpot(run, m, DEFS[k].r), mult = w.mult;
  let spent = 0;
  const e = eliteAt(t), mj = majorAt(t), canRank = !DEFS[k].boss && !DEFS[k].noElite;
  for (let i = 0; i < n; i++) {
    const rank = canRank && chance(mj) ? 2 : canRank && chance(e) ? 1 : 0;
    const a = rand() * TAU, d = Math.sqrt(i) * DEFS[k].r * 1.6;
    // (spread along the edge a little more than into the screen)
    const x = clamp(p.x + Math.cos(a) * d - Math.cos(p.a) * d * 0.5, 40, WORLD - 40), y = clamp(p.y + Math.sin(a) * d - Math.sin(p.a) * d * 0.5, 40, WORLD - 40);
    const u = battleFoe(w, k, x, y, mult, rank);
    u.aggro = true; u.adopt = false; u.carried = null; u.facing = p.a + Math.PI; u.mvA = u.facing; u.dmgMul *= hitAt(t);
    spent += costOf(k) * RANK_COST[rank];
  }
  return spent;
}
function sendBoss(run) {
  const w = run.world, heroes = run.party.map((h) => run.heroes[h].unit).filter((u) => u && !u.dead && !u.downed);
  const k = BOSSES[run.bossN % BOSSES.length]; run.bossN++;
  if (!DEFS[k] || !heroes.length) return;
  const m = middle(heroes), p = edgeSpot(run, m, DEFS[k].r);
  // (a boss isn't priced, prices.js: it keeps the old strength table, at the horde's own step past the Wildwood)
  const u = battleFoe(w, k, p.x, p.y, R12_MULT[0] * strengthAt(run.t) / RANK_MULT[0] * Math.pow(1.12, run.bossN - 1), 0);
  u.maxHp = Math.round(u.maxHp * BOSS_HP[run.party.length - 1]); u.hp = u.maxHp;
  u.dmgMul *= hitAt(run.t); u.aggro = true; u.adopt = false; u.carried = null; u.svBoss = true; u.facing = p.a + Math.PI;
  run.banner = { s: `${DEFS[k].name.replace(/^the /i, 'The ')} comes`, t: 3.2 };
}

// ---------------------------------------------------------------- the skill web, bought as the gold comes in
// Gold works as XP does at camp: each price paid is a level, and each level a skill point, spent at once on the web
// by the camp's own rules (a node linked to what the hero has, its tier before bought, the level it asks for: tier II
// from level 4, III from 9, the outer stats from 6, keystones from 12, masteries from 15). No trinket slot: there are
// no trinkets in the Horde. A point a node can't use yet (a tier III or a keystone takes two) waits for the next level.
const webs = {};
const webOf = (k) => webs[k] || (webs[k] = treeFor(k).filter((n) => n.kind !== 'slot'));
function nextNodes(k, nodes, lv) {
  const has = (id) => (nodes[id] || 0) > 0 || id === 'root';
  return webOf(k).filter((n) => !n.free && (nodes[n.id] || 0) < n.max && (n.level || 0) <= lv && n.links.some(has) && n.needs.every(has));
}
// The pick: a new ability first (all three come early: they're what's fun to watch), then a tier of one it has,
// a keystone, a mastery, the stats; a little luck between near scores so two runs of a hero grow differently.
function scoreNode(n, nodes) {
  const r = (nodes[n.id] || 0);
  const base = n.kind === 'ability' ? 12 : n.kind === 'tier' ? 8 : n.kind === 'keystone' ? 7 : /Mastery$/.test(n.id) ? 6 : 3.2;
  return base - r * 0.6 - Math.hypot(n.x, n.y) * 0.0015 + rand() * 3;
}
export function pickNode(k, nodes, lv = 99) {
  const can = nextNodes(k, nodes, lv); if (!can.length) return null;
  let best = null, bs = -Infinity;
  for (const n of can) { const s = scoreNode(n, nodes); if (s > bs) { bs = s; best = n; } }
  return best;
}
// The gold for the next level, from the level the hero is at.
export const priceOf = (lv) => Math.round(3 + 1.5 * (lv - 1) + 0.08 * (lv - 1) * (lv - 1));
function shop(run, k) {
  const hs = run.heroes[k], u = hs.unit;
  if (!u || u.dead || u.downed) return;
  for (let guard = 0; guard < 3 && hs.gold >= priceOf(hs.lv); guard++) {
    hs.gold -= priceOf(hs.lv); hs.lv++; hs.points++;
    let got = null;
    if (!hs.want) hs.want = pickNode(k, hs.nodes, hs.lv);
    while (hs.want && hs.points >= hs.want.cost) {
      const n = hs.want; hs.points -= n.cost; hs.nodes[n.id] = (hs.nodes[n.id] || 0) + 1; hs.bought.push({ id: n.id, t: run.t, lv: hs.lv }); got = n;
      hs.want = pickNode(k, hs.nodes, hs.lv);
    }
    if (!got) hs.bought.push({ id: 'level', t: run.t, lv: hs.lv });
    hs.n++;
    rebuild(u, k, hs);
    upgraded(run, u, got, hs);
  }
}
// The unit's numbers from scratch for what it owns now, the same way initKit makes them, keeping its cooldowns and
// whatever its abilities keep on its kit. Health goes up by what the node added (a hurt hero stays as hurt).
function rebuild(u, k, hs) {
  const b = u.svBase, lvl = hs.lv;
  const tmp = { def: b.def, dmgMul: b.dmgMul * (1 + 0.11 * (lvl - 1)), maxHp: Math.round(b.maxHp * levelHp(100, lvl) / 100), hp: 1, armor: b.armor, bodies: null };
  initKit(tmp, k, { nodes: { ...hs.nodes } }, lvl);
  const gain = tmp.maxHp - u.maxHp;
  u.maxHp = tmp.maxHp; u.hp = Math.min(u.maxHp, u.hp + Math.max(0, gain));
  u.dmgMul = tmp.dmgMul; u.atkMul = tmp.atkMul; u.moveMul = tmp.moveMul; u.armor = tmp.armor; u.def = tmp.def;
  const kit = u.kit; kit.nodes = tmp.kit.nodes; kit.mods = tmp.kit.mods; kit.statHook = tmp.kit.statHook;
  refreshKit(u, lvl); u.level = lvl; hs.level = lvl;
}
// The moment: a gold burst at the hero and the node's icon rising over its head (survive-art.js draws it from run.ups).
function upgraded(run, u, n, hs) {
  const w = run.world;
  run.ups.push({ u, id: n ? n.id : 'level', node: n, kind: n ? n.kind : 'level', tier: n && n.tier, t: 0, lv: hs.lv });
  const col = !n ? '#FFE14D' : n.kind === 'ability' || n.kind === 'tier' ? '#FFD45A' : n.kind === 'keystone' ? '#FF9CF0' : '#9FE8FF';
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; w.particles.push({ x: u.x, y: u.y, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, life: 0.55, max: 0.55, size: 4.5, color: col }); }
  puff(w, u.x, u.y, '#FFF4C8', 6, 60, 5, 0.4);
}

// ---------------------------------------------------------------- the end
export function giveUp(run) { if (run.phase === 'fight') { run.phase = 'over'; run.endT = 9; run.gaveUp = true; summarizeSurvive(run); } }
export function summarizeSurvive(run) {
  if (run.summary) return run.summary;
  const S = run.world.stats;
  const heroes = run.party.map((k) => { const hs = run.heroes[k], st = (S && S.heroes[k]) || {};
    return { k, bought: hs.bought.slice(), n: hs.n, lv: hs.lv, picked: Math.floor(hs.picked), dmg: Math.round(st.dmg || 0), heal: Math.round(st.heal || 0), kills: st.kills || 0, nodes: { ...hs.nodes } }; });
  run.summary = { survive: true, time: run.t, kills: run.kills, gold: Math.floor(run.gold), ups: heroes.reduce((a, h) => a + h.n, 0), heroes, bosses: run.bosses.slice(), gaveUp: !!run.gaveUp, party: run.party.slice() };
  return run.summary;
}
// The best run on this save, kept (nothing else is): by party size.
export function noteBest(save, sum) {
  const s = save.survive || (save.survive = { best: {} });
  const key = String(sum.party.length), b = s.best[key];
  const better = !b || sum.time > b.time;
  if (better) s.best[key] = { time: Math.round(sum.time), kills: sum.kills, party: sum.party.slice() };
  return better;
}
export const bestOf = (save, n) => (save.survive && save.survive.best && save.survive.best[String(n)]) || null;
