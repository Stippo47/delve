// Round 20 (lane show20): staged fights for wordless videos. The designer: "make this an autobattler we can make
// entertaining video of (no dialogue), think up interesting scenarios to watch".
// A scenario is a battle (battle.js) with a few more knobs, written as JSON (scenarios/*.json):
//   { id, arena, size: [W, H] | 's' | 'l' | 'h', obstacles: N, limit: seconds, scaled: true,
//     blue: [{ k, n, rank, tier }], red: [...],                      (Blue starts at the bottom of a phone-shaped frame)
//     form: { blue: 'line' | 'ring' | 'centre' | 'far', red: ... },   (where a side starts; default the battle line-up)
//     waves: [{ side: 'red', k, n, rank, at: seconds } | { side, k, n, when: 'cleared' }],
//     tags: [{ side: 'blue', k: 'paladin', i: 0, name: 'someone' }],  (a name over a unit: a commenter's, later)
//     labels: true, card: true }                                       (video mode: side labels, the title card)
// Everything here is simulation only (no drawing), so tools/show20 can run it in Node and find a seed worth filming;
// js/video.js draws it. A seed replays exactly: the fight takes the same 1/60 s steps whatever films it.
import { newBattle, updateBattle, standing, homeOf, isHero, isBoss, keyOf } from './battle.js';
import { battleFoe, RANK_MULT, R12_MULT, DUNGEON_RANK, freeSpot } from './dungeon.js';
import { spawn } from './sim.js';
import { initKit } from './kits.js';
import { tierBuild } from './heroes.js';
import { DEFS } from './units.js';
import { rrange } from './util.js';

const SIDE = { blue: 'a', red: 'b', a: 'a', b: 'b' };
const SIZE = { s: [960, 480], l: [1280, 960], h: [1760, 1440] };
export const STEP = 1 / 60;
// a hero stack without a tier gets this one (a set build, the same in Node and in the browser, whatever the save holds)
const DEFAULT_TIER = 2;

const stack = (s) => ({ k: s.k, n: s.n || 1, rank: s.rank || 0, tier: isHero(s.k) ? (s.tier ?? DEFAULT_TIER) : null, ...(s.tint != null ? { tint: s.tint } : {}) });

export function scenarioSetup(scn) {
  const [W, H] = Array.isArray(scn.size) ? scn.size : SIZE[scn.size || 'l'];
  // team colours (js/tint.js, lane tint20): the scenario's own "tints", else, when a hero kind fights on both sides
  // (a mirror), Blue's in blue and Red's in red so the sides can be told apart; otherwise everyone as drawn
  const ka = new Set((scn.blue || []).map((s) => s.k)), both = (scn.red || []).some((s) => ka.has(s.k) && isHero(s.k));
  const tints = scn.tints !== undefined ? scn.tints : both ? { a: 'blue', b: 'red' } : null;
  return { arena: scn.arena || 'crypt', scaled: scn.scaled !== false, a: (scn.blue || []).map(stack), b: (scn.red || []).map(stack),
    ...(tints ? { tints } : {}), show: { W, H, obstacles: scn.obstacles ?? 0 } };
}

// One unit for a side mid-fight (a wave), set up as newBattle sets up its own.
function addUnit(run, side, s, x, y) {
  const w = run.world, team = Object.keys(w.battle.side).find((t) => w.battle.side[t] === side);
  let u;
  if (isHero(s.k)) { u = spawn(w, s.k, x, y, { level: 1, potions: 0, trinkets: [], team }); initKit(u, s.k, { nodes: tierBuild(s.k, s.tier ?? DEFAULT_TIER) }, 1); }
  else { const home = homeOf(s.k); u = battleFoe(w, s.k, x, y, run.setup.scaled ? (isBoss(s.k) ? R12_MULT : RANK_MULT)[DUNGEON_RANK[home] || 0] || 1 : RANK_MULT[0], s.rank || 0); }
  u.team = team; u.aggro = true; u.adopt = false;
  u.facing = u.mvA = side === 'a' ? 0 : Math.PI;
  u.bkey = keyOf(side, stack(s)); u.home = { x, y };
  { const t = s.tint != null ? s.tint : run.setup.tints && run.setup.tints[side]; if (t != null) u.tint = t || false; } // (as battle.js does for the first line-up)
  if (!w.stats.rows[u.bkey]) w.stats.rows[u.bkey] = { dmg: 0, taken: 0, blocked: 0, heal: 0, kills: 0, lost: 0 };
  run.sides[side].push(u);
  return u;
}

// Where a side starts, when the scenario says (else battle.js's line-up stands).
function place(run, side, form) {
  const w = run.world, us = run.sides[side], n = us.length, cx = w.W / 2, cy = w.H / 2;
  us.forEach((u, i) => {
    let x = u.x, y = u.y;
    if (form === 'ring') { const a = (i / n) * Math.PI * 2 + rrange(-0.05, 0.05), R = Math.min(w.W, w.H) * 0.42 * rrange(0.85, 1); x = cx + Math.cos(a) * R; y = cy + Math.sin(a) * R; }
    else if (form === 'centre') { const a = (i / Math.max(1, n)) * Math.PI * 2, R = n > 1 ? 40 + 12 * n : 0; x = cx + Math.cos(a) * R; y = cy + Math.sin(a) * R; }
    else if (form === 'far') { x = side === 'a' ? 90 + (i % 3) * 50 : w.W - 90 - (i % 3) * 50; y = cy + (Math.floor(i / 3) - (Math.ceil(n / 3) - 1) / 2) * 70; }
    else return;
    for (let t = 0; t < 12 && !freeSpot(w, x, y, u.r); t++) { x += rrange(-30, 30); y += rrange(-30, 30); }
    u.x = Math.max(u.r + 20, Math.min(w.W - u.r - 20, x)); u.y = Math.max(u.r + 20, Math.min(w.H - u.r - 20, y));
    u.home = { x: u.x, y: u.y };
    u.facing = u.mvA = Math.atan2(cy - u.y, cx - u.x);
  });
}

// A wave comes in from its side's own end of the room, spread across it.
function sendWave(run, wv) {
  const w = run.world, side = SIDE[wv.side], n = wv.n || 1;
  const out = [];
  for (let i = 0; i < n; i++) {
    const x = side === 'a' ? 60 + rrange(0, 60) : w.W - 60 - rrange(0, 60), y = w.H * (0.15 + 0.7 * (n > 1 ? i / (n - 1) : 0.5)) + rrange(-15, 15);
    out.push(addUnit(run, side, wv, x, y));
  }
  run.show.waveN++;
  run.show.waveAt.push(run.t);
  return out;
}

// names: a commenters' names file from the private comment tool (format "delve-names/1": { names: [{ kind, name,
// platform }] }), or just its list. Each row goes over a unit of that kind that has no name yet (Blue's first); rows
// for a kind that comes later in a wave wait for it; rows for a kind that never shows are dropped. Never stored here.
export function newShow(save, scn, names = null) {
  const run = newBattle(save, scenarioSetup(scn));
  run.limit = scn.limit || 120;
  const form = scn.form || {};
  for (const [k, f] of Object.entries(form)) place(run, SIDE[k], f);
  run.show = { scn, waves: (scn.waves || []).map((w) => ({ ...w })), waveN: 0, waveAt: [], track: [], nextT: 0, max: { a: 0, b: 0 } };
  // the strength still to come, so a side's waves count towards its health from the start
  run.show.pendingHp = { a: 0, b: 0 };
  for (const wv of run.show.waves) run.show.pendingHp[SIDE[wv.side]] += hpOf(run, wv) * (wv.n || 1);
  run.show.max.a = run.sides.a.reduce((s, u) => s + u.maxHp, 0) + run.show.pendingHp.a;
  run.show.max.b = run.sides.b.reduce((s, u) => s + u.maxHp, 0) + run.show.pendingHp.b;
  // the fight isn't over while a side that has run out still has a wave to come
  run.hold = (a, b) => run.show.waves.some((wv) => (SIDE[wv.side] === 'a' ? !a && b : !b && a));
  for (const t of scn.tags || []) {
    const us = run.sides[SIDE[t.side]].filter((u) => !t.k || u.kind === t.k);
    const u = us[t.i || 0]; if (u) u.nameTag = String(t.name).slice(0, 24);
  }
  run.show.names = [];
  for (const row of (names && (Array.isArray(names) ? names : names.names)) || []) if (row && row.kind && row.name) run.show.names.push({ kind: String(row.kind), name: String(row.name).slice(0, 24) });
  giveNames(run);
  return run;
}
function giveNames(run) {
  const left = [];
  for (const row of run.show.names) {
    const u = [...run.sides.a, ...run.sides.b].find((x) => x.kind === row.kind && !x.nameTag && !x.dead);
    if (u) u.nameTag = row.name; else left.push(row);
  }
  // a kind still to come in a wave keeps its rows; the rest are dropped
  run.show.names = left.filter((row) => run.show.waves.some((wv) => wv.k === row.kind));
}
const hpCache = {};
function hpOf(run, wv) { // a guess at one of a wave's units' health (put right when it comes)
  const key = wv.k + ':' + (wv.rank || 0) + ':' + run.setup.scaled;
  if (hpCache[key] == null) { const s = stack(wv), home = homeOf(s.k), mult = run.setup.scaled ? RANK_MULT[DUNGEON_RANK[home] || 0] || 1 : RANK_MULT[0]; hpCache[key] = (DEFS[s.k].hp || 50) * (isHero(s.k) ? 1 : mult) * (s.rank === 2 ? 3 : s.rank === 1 ? 1.8 : 1); }
  return hpCache[key];
}

// Each side's strength left, 0..1: the health of its fighters still up, and of the waves still to come.
export function strength(run, side) {
  const up = new Set(standing(run, side));
  let hp = 0; for (const u of run.sides[side]) if (up.has(u)) hp += Math.max(0, u.hp);
  return Math.min(1, (hp + run.show.pendingHp[side]) / Math.max(1, run.show.max[side]));
}

export function updateShow(run, dt) {
  const S = run.show;
  S.steps = (S.steps || 0) + 1;
  if (run.phase === 'fight') {
    for (let i = 0; i < S.waves.length; i++) {
      const wv = S.waves[i], side = SIDE[wv.side];
      const due = wv.at != null ? run.t >= wv.at : wv.when === 'cleared' && standing(run, side).length === 0;
      if (!due) continue;
      S.waves.splice(i--, 1);
      const est = hpOf(run, wv) * (wv.n || 1);
      S.pendingHp[side] = Math.max(0, S.pendingHp[side] - est);
      const got = sendWave(run, wv).reduce((t, u) => t + u.maxHp, 0);
      S.max[side] += got - est; // (the guess made way for the real thing)
      if (S.names.length) giveNames(run);
    }
  }
  const before = run.phase === 'fight' ? [standing(run, 'a'), standing(run, 'b')] : null; // (round 21, lane show21: who was up before this step, for the last blow's victim)
  updateBattle(run, dt);
  if (run.phase !== 'fight' && S.endStep == null) { S.endStep = S.steps; if (before) lastBlow(run, before); } // the step the last blow fell on (video.js slows the second before it)
  if (run.phase === 'fight' && run.t >= S.nextT) { S.nextT += 0.25; S.track.push([+run.t.toFixed(2), strength(run, 'a'), strength(run, 'b'), standing(run, 'a').length, standing(run, 'b').length]); }
}

// Round 21 (lane show21): the last blow's victim (the loser's last one to go down) and the winner nearest it, as their
// places in run.sides (the same in every replay of a seed), and where it fell. video.js frames the blow on them.
function lastBlow(run, before) {
  const win = run.winner; if (!win || win === 'draw') return;
  const lose = win === 'a' ? 'b' : 'a', now = new Set(standing(run, lose));
  const v = before[lose === 'a' ? 0 : 1].find((u) => !now.has(u)) || before[lose === 'a' ? 0 : 1][0]; if (!v) return;
  let k = null, d = 9e9; for (const u of standing(run, win)) { const q = Math.hypot(u.x - v.x, u.y - v.y); if (q < d) { d = q; k = u; } }
  run.show.blow = { side: lose, v: run.sides[lose].indexOf(v), k: k ? run.sides[win].indexOf(k) : -1, x: v.x, y: v.y };
}

// ---------------------------------------------------------------- how dramatic a run was
// From the strength track (each side's share of its health left, every quarter second):
//   late:   how late it was still in doubt: the last moment the two sides were within 0.2 of each other (or the
//           eventual loser was ahead), as a share of the fight
//   close:  how little the winner had left at the end (1 - its strength)
//   leads:  lead changes (the gap crossing 0.1 the other way), up to 3
//   back:   the comeback: how far the eventual winner was behind at its worst
// drama = 0.35 late + 0.3 close + 0.15 leads/3 + 0.2 back (0..1). A time-out counts as half as dramatic.
export function dramaOf(run) {
  const tr = run.show.track, sum = run.summary || {}, win = run.winner;
  if (!tr.length || !win || win === 'draw') return { drama: 0, late: 0, close: 0, leads: 0, back: 0, t: run.t, winner: win || 'draw' };
  const T = tr[tr.length - 1][0] || 1, wi = win === 'a' ? 1 : 2, li = 3 - wi;
  let lastDoubt = 0, leads = 0, lead = 0, back = 0;
  for (const r of tr) {
    const g = r[wi] - r[li];
    if (Math.abs(g) < 0.2 || g < 0) lastDoubt = r[0];
    if (g > 0.1 && lead < 0) leads++; if (g < -0.1 && lead > 0) leads++;
    if (g > 0.1) lead = 1; else if (g < -0.1) lead = -1;
    back = Math.max(back, -g);
  }
  const close = 1 - (strength(run, win) || tr[tr.length - 1][wi]);
  const late = lastDoubt / T;
  let drama = 0.35 * late + 0.3 * close + 0.15 * Math.min(3, leads) / 3 + 0.2 * Math.min(1, back * 2);
  if (sum.timeUp || run.timeUp) drama *= 0.5;
  return { drama: +drama.toFixed(3), late: +late.toFixed(2), close: +close.toFixed(2), leads, back: +back.toFixed(2), t: +run.t.toFixed(1), winner: win, timeUp: !!run.timeUp, waves: run.show.waveN };
}

// A whole fight, stepped to the end (Node, tools/show20): its drama and the step it ended on.
export function runShow(save, scn, seed, setSeed, maxT = 400) {
  setSeed(seed);
  const run = newShow(save, scn);
  let steps = 0;
  while (!run.summary && steps * STEP < maxT) { updateShow(run, STEP); steps++; }
  return { run, steps, endStep: run.show.endStep, ...dramaOf(run) };
}
