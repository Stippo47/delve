// Round 20 (lane sound20): the fight sound pass. The designer: "U can work on sound and find open source music."
// More effects for js/audio.js, made the same way (WebAudio recipes rendered once into buffers, no sound files), and
// what each new cue sounds like. audio.js merges SOUNDS20 into its own list and asks soundsFor20() first.
//   - blows by what struck: a blade's slice, a beast's bite, a spark of magic, a club's clonk (a short layer over the
//     hit's own sound, which is still by what was struck: flesh, bone, slime, ghost, armour)
//   - misses (agile20's "miss": a near swish), parries, dashes, war cries, blinks
//   - shots that borrowed the plain throw: guns, crossbows, hexes, javelins; icicles and sparks get the frost and zap
//   - heals that land (a health jump on a unit: a soft twinkle), not only heal zones and beams
//   - the troll's boulder: a stone knock on a body, a crack and gravel when it breaks; a yeti's snowball a soft whump
//   - the bosses' own moves (boss-kit.js bfx: roars, crashes, inhalations, bursts): the watcher (sfx.js) cues them now
//   - a crowd: a murmur of scuffles and clinks under a big fight, louder the more are fighting (one looping voice)
//   - for the films only (tools/sound20/film-sound.mjs): the count, the clash at the start, a riser into the killing
//     blow, its impact, the rewind, a crown sparkle
import { T, N, B, clicks, thump, whoosh, brass, mtof, material } from './audio.js';
import { hitType } from './tags.js';
import { hasTag } from './tags.js';

const E = { group: 'edge', prio: 1, pos: 1 };
export const SOUNDS20 = {
  // a layer over a hit, by what struck it
  slash: [0.14, (c, o, t, r) => { N(c, o, t, { f: 3200, f2: 6500, q: 2.2, dur: 0.07, a: 0.004, v: 0.6 }); B(c, o, t + 0.005, { f: 2900 + r() * 900, ratio: 1.41, index: 1.2, dur: 0.1, v: 0.12 }); }, { ...E, lvl: 0.24, cap: 8, vars: 3, pv: 0.08 }],
  bite: [0.16, (c, o, t, r) => { clicks(c, o, t, 6, 0.05, 500, 1900, 0.7, 4, r); N(c, o, t, { ft: 'lowpass', f: 1200, f2: 400, dur: 0.08, v: 0.4 }); }, { ...E, lvl: 0.26, cap: 6, vars: 2, pv: 0.1 }],
  spark: [0.2, (c, o, t, r) => { T(c, o, t, { f: 1700 + r() * 300, f2: 2700, dur: 0.1, v: 0.18 }); T(c, o, t + 0.03, { f: 2600, f2: 3600, dur: 0.08, v: 0.1 }); N(c, o, t, { ft: 'highpass', f: 5000, dur: 0.07, v: 0.25 }); }, { ...E, lvl: 0.2, cap: 6, vars: 2, pv: 0.08 }],
  clonk: [0.2, (c, o, t) => { T(c, o, t, { type: 'triangle', f: 330, f2: 220, dur: 0.07, v: 0.5 }); N(c, o, t, { f: 900, q: 4, dur: 0.04, v: 0.4 }); thump(c, o, t, 150, 70, 0.12, 0.5); }, { ...E, lvl: 0.3, cap: 6, vars: 2, pv: 0.08 }],
  // a blow a shield took part of: a thunk on wood with a little ring (a full block keeps the old clang)
  shield: [0.26, (c, o, t, r) => { T(c, o, t, { type: 'triangle', f: 210 + r() * 40, f2: 140, dur: 0.1, v: 0.6 }); N(c, o, t, { f: 1100, q: 2, dur: 0.06, v: 0.45 }); B(c, o, t + 0.004, { f: 900 + r() * 200, ratio: 2.9, index: 1.6, dur: 0.18, v: 0.1 }); }, { lvl: 0.32, cap: 5, group: 'hit', prio: 1, vars: 3, pv: 0.1, pos: 1 }],
  // misses and footwork
  whiff: [0.2, (c, o, t) => N(c, o, t, { f: 2600, f2: 700, q: 2.4, dur: 0.15, a: 0.03, v: 0.6 }), { lvl: 0.2, cap: 6, group: 'miss', prio: 1, vars: 2, pv: 0.14, pos: 1 }],
  dash: [0.26, (c, o, t) => whoosh(c, o, t, 300, 2200, 0.2, 0.5, 1.1), { lvl: 0.18, cap: 4, group: 'swing', prio: 1, vars: 2, pv: 0.12, pos: 1 }],
  parry: [0.4, (c, o, t, r) => { B(c, o, t, { f: 1800 + r() * 300, ratio: 2.4, index: 2.2, dur: 0.34, v: 0.4 }); N(c, o, t, { ft: 'highpass', f: 4000, dur: 0.03, v: 0.5 }); }, { lvl: 0.36, cap: 3, prio: 2, vars: 2, pos: 1 }],
  blink: [0.32, (c, o, t) => { T(c, o, t, { f: 3000, f2: 1100, dur: 0.16, v: 0.14 }); T(c, o, t + 0.12, { f: 1300, f2: 3200, dur: 0.14, v: 0.1 }); N(c, o, t, { ft: 'highpass', f: 6000, dur: 0.2, a: 0.02, v: 0.15 }); }, { lvl: 0.22, cap: 3, prio: 1, pos: 1 }],
  warcry: [0.9, (c, o, t) => { for (const [f, d] of [[200, -8], [300, 6]]) T(c, o, t, { type: 'sawtooth', f, det: d, dur: 0.55, a: 0.05, v: 0.2, rel: 0.15, lp: 1500, q: 5, steps: [[0.12, f * 1.25], [0.4, f * 1.12]], vib: f * 0.02, vibF: 7 }); thump(c, o, t, 90, 45, 0.4, 0.6); }, { lvl: 0.42, cap: 2, prio: 2, pos: 1 }],
  dirt: [0.45, (c, o, t, r) => { thump(c, o, t, 110, 45, 0.25, 0.7); N(c, o, t, { ft: 'lowpass', f: 600, f2: 200, dur: 0.3, v: 0.6, color: 'brown' }); clicks(c, o, t + 0.03, 5, 0.25, 200, 900, 0.4, 3, r); }, { lvl: 0.4, cap: 3, prio: 1, vars: 2, pos: 1 }],
  // shots that had none of their own
  gun: [0.4, (c, o, t) => { N(c, o, t, { ft: 'highpass', f: 1500, dur: 0.025, v: 1 }); thump(c, o, t, 240, 60, 0.12, 0.8); N(c, o, t + 0.01, { ft: 'lowpass', f: 2200, f2: 300, dur: 0.3, v: 0.5, color: 'pink' }); }, { lvl: 0.42, cap: 4, group: 'shot', prio: 2, vars: 2, pv: 0.06, pos: 1 }],
  xbow: [0.26, (c, o, t) => { N(c, o, t, { f: 2400, q: 3, dur: 0.02, v: 0.6 }); T(c, o, t + 0.01, { type: 'triangle', f: 160, f2: 110, dur: 0.1, v: 0.5 }); whoosh(c, o, t + 0.03, 1400, 3200, 0.12, 0.25); }, { lvl: 0.3, cap: 5, group: 'shot', prio: 1, vars: 2, pv: 0.07, pos: 1 }],
  hex: [0.42, (c, o, t) => { T(c, o, t, { type: 'sawtooth', f: 240, f2: 110, dur: 0.34, a: 0.03, v: 0.2, lp: 900, vib: 30, vibF: 11 }); N(c, o, t, { f: 900, f2: 300, q: 3, dur: 0.32, a: 0.05, v: 0.35 }); }, { lvl: 0.24, cap: 5, group: 'shot', prio: 1, vars: 2, pv: 0.08, pos: 1 }],
  javelin: [0.32, (c, o, t) => { whoosh(c, o, t, 450, 1600, 0.26, 0.6, 1.2); T(c, o, t, { f: 120, f2: 150, dur: 0.22, a: 0.08, v: 0.12 }); }, { lvl: 0.26, cap: 4, group: 'shot', prio: 1, vars: 2, pv: 0.08, pos: 1 }],
  // a heal landing
  mend: [0.55, (c, o, t) => { [1318.5, 1760, 2217.5].forEach((f, i) => T(c, o, t + i * 0.055, { f, dur: 0.3, a: 0.01, v: 0.09 })); T(c, o, t, { type: 'triangle', f: 880, f2: 1320, dur: 0.35, a: 0.04, v: 0.08 }); N(c, o, t, { ft: 'highpass', f: 7000, dur: 0.3, a: 0.05, v: 0.05 }); }, { lvl: 0.2, cap: 4, group: 'heal', prio: 1, vars: 2, pv: 0.06, pos: 1 }],
  // boulders and snowballs
  rock_thud: [0.5, (c, o, t, r) => { thump(c, o, t, 95, 40, 0.32, 0.9); N(c, o, t, { ft: 'lowpass', f: 900, f2: 150, dur: 0.3, v: 0.7, color: 'pink' }); clicks(c, o, t + 0.02, 7, 0.22, 300, 1300, 0.45, 4, r); }, { lvl: 0.55, cap: 4, group: 'boom', prio: 2, vars: 2, pos: 1 }],
  rock_break: [1.0, (c, o, t, r) => {
    N(c, o, t, { ft: 'highpass', f: 1800, dur: 0.035, v: 1 }); T(c, o, t, { type: 'triangle', f: 420, f2: 150, dur: 0.06, v: 0.5 });
    thump(c, o, t, 85, 34, 0.45, 0.9); N(c, o, t + 0.01, { ft: 'lowpass', f: 700, f2: 90, dur: 0.75, v: 0.6, color: 'brown' });
    for (let i = 0; i < 18; i++) { const dt = Math.pow(r(), 1.6) * 0.7, f = 400 + r() * 1900; N(c, o, t + 0.04 + dt, { f, q: 5, dur: 0.025, v: 0.5 * (1 - dt) }); }
  }, { lvl: 0.7, cap: 2, group: 'boom', prio: 2, vars: 2, pos: 1 }],
  snow_thud: [0.4, (c, o, t) => { N(c, o, t, { ft: 'lowpass', f: 700, f2: 150, dur: 0.28, v: 0.8, color: 'pink' }); thump(c, o, t, 130, 60, 0.2, 0.5); N(c, o, t, { ft: 'highpass', f: 4000, dur: 0.12, a: 0.01, v: 0.15 }); }, { lvl: 0.42, cap: 4, group: 'boom', prio: 2, pos: 1 }],
  // the bosses' own moves
  roar: [1.7, (c, o, t) => {
    for (const [f, v, d] of [[88, 0.3, -10], [132, 0.2, 9], [176, 0.1, 4]]) T(c, o, t, { type: 'sawtooth', f, f2: f * 0.72, g: 1.4, det: d, dur: 1.2, a: 0.12, v, rel: 0.3, lp: 1100, lp2: 420, lpg: 1.3, q: 4, vib: f * 0.03, vibF: 9 });
    N(c, o, t, { f: 750, f2: 420, q: 1.4, dur: 1.2, a: 0.15, v: 0.5, rel: 0.25 }); thump(c, o, t, 60, 30, 0.6, 0.5);
  }, { lvl: 0.6, cap: 1, prio: 3, duck: 1, pos: 1 }],
  crash: [1.3, (c, o, t, r) => { thump(c, o, t, 62, 27, 0.8, 1); N(c, o, t, { ft: 'lowpass', f: 1800, f2: 90, dur: 1.1, v: 0.9, color: 'pink' }); clicks(c, o, t + 0.05, 14, 0.8, 300, 2000, 0.5, 4, r); N(c, o, t, { ft: 'highpass', f: 2500, dur: 0.05, v: 0.5 }); }, { lvl: 0.8, cap: 2, group: 'boom', prio: 3, vars: 2, pos: 1 }],
  inhale: [1.0, (c, o, t) => { N(c, o, t, { f: 300, f2: 2600, q: 1.6, dur: 0.95, a: 0.85, v: 0.6, color: 'pink' }); T(c, o, t, { type: 'sawtooth', f: 70, f2: 110, dur: 0.95, a: 0.8, v: 0.08, lp: 400 }); }, { lvl: 0.36, cap: 2, group: 'tell', prio: 2, pos: 1 }],
  // a big fight's crowd, one long voice looped (Engine.crowd)
  crowd: [4.0, (c, o, t, r) => {
    N(c, o, t, { f: 420, q: 0.7, dur: 3.99, a: 0.01, v: 0.18, color: 'pink', rel: 0.005 });
    for (let i = 0; i < 46; i++) { const at = t + 0.1 + r() * 3.6, f = 140 + r() * 220; T(c, o, at, { type: 'sawtooth', f, f2: f * (0.75 + r() * 0.4), dur: 0.07 + r() * 0.12, a: 0.015, v: 0.05 + r() * 0.04, lp: 900, q: 4 }); }  // grunts
    for (let i = 0; i < 26; i++) { const at = t + 0.1 + r() * 3.7; B(c, o, at, { f: 1600 + r() * 2400, ratio: 2.76, index: 2, dur: 0.08 + r() * 0.08, v: 0.04 + r() * 0.04 }); }  // clinks
    for (let i = 0; i < 30; i++) N(c, o, t + 0.1 + r() * 3.7, { f: 600 + r() * 1400, q: 1.2, dur: 0.06 + r() * 0.08, a: 0.02, v: 0.08 });   // scuffles
    for (let i = 0; i < 12; i++) thump(c, o, t + 0.1 + r() * 3.6, 90 + r() * 60, 45, 0.12, 0.12);   // far thuds
  }, { lvl: 0.4, cap: 1, prio: 1, loop: 1 }],
  // the films (tools/sound20): the count, the clash, a riser into the killing blow, its impact, the rewind, the crown
  count: [0.5, (c, o, t) => { B(c, o, t, { f: 1046.5, ratio: 2, index: 1.1, dur: 0.4, v: 0.3 }); thump(c, o, t, 140, 60, 0.25, 0.6); N(c, o, t, { f: 2500, q: 2, dur: 0.02, v: 0.3 }); }, { lvl: 0.4, cap: 3, prio: 3, pv: 0 }],
  go: [1.6, (c, o, t) => { B(c, o, t, { f: 620, ratio: 2.76, index: 5, dur: 1.2, v: 0.35 }); B(c, o, t, { f: 930, ratio: 3.1, index: 4, dur: 0.9, v: 0.25 }); N(c, o, t, { ft: 'highpass', f: 3000, dur: 0.35, v: 0.5 }); thump(c, o, t, 75, 35, 0.6, 0.9); N(c, o, t, { ft: 'highpass', f: 6000, dur: 1.3, a: 0.01, v: 0.1 }); }, { lvl: 0.7, cap: 1, prio: 3, pv: 0 }],
  riser: [2.0, (c, o, t) => { N(c, o, t, { ft: 'highpass', f: 1500, f2: 7000, dur: 1.95, a: 1.9, v: 0.5, rel: 0.04 }); T(c, o, t, { type: 'sawtooth', f: 110, f2: 440, dur: 1.95, a: 1.85, v: 0.12, rel: 0.04, lp: 600, lp2: 3000 }); }, { lvl: 0.4, cap: 1, prio: 3, pv: 0 }],
  impact: [2.4, (c, o, t) => { thump(c, o, t, 58, 24, 1.3, 1); N(c, o, t, { ft: 'lowpass', f: 3500, f2: 70, dur: 1.8, v: 0.9, color: 'pink' }); N(c, o, t, { ft: 'highpass', f: 2500, dur: 0.06, v: 0.8 }); for (const f of [55, 82.4]) brass(c, o, t, f, 0.9, 0.12, 900); }, { lvl: 0.9, cap: 2, prio: 3, pv: 0 }],
  rewind: [0.8, (c, o, t) => { T(c, o, t, { type: 'sawtooth', f: 300, f2: 2600, g: 0.7, dur: 0.72, v: 0.12, lp: 3500, vib: 120, vibF: 31 }); N(c, o, t, { f: 1200, f2: 5000, q: 1.5, dur: 0.72, a: 0.1, v: 0.35 }); }, { lvl: 0.32, cap: 1, prio: 3, pv: 0 }],
  sparkle: [1.4, (c, o, t) => { [84, 88, 91, 96].forEach((m, i) => B(c, o, t + i * 0.07, { f: mtof(m), ratio: 3.5, index: 0.7, dur: 0.9, v: 0.16 })); N(c, o, t + 0.2, { ft: 'highpass', f: 7000, dur: 0.9, a: 0.05, v: 0.12 }); }, { lvl: 0.36, cap: 1, prio: 3, pv: 0 }],
};
export const GROUP_CAP20 = { edge: 10, miss: 6, heal: 5 };

const at = (o) => (o ? (o.u && o.x == null ? { x: o.u.x, y: o.u.y } : { x: o.x ?? o.x1, y: o.y ?? o.y1 }) : {});
const SHOT20 = { icicle: 'bolt_frost', frostbolt: 'bolt_frost', spark: 'zap', zeus: 'zap', spirit: 'hex', hexbolt: 'hex', kiss: 'orb', glimmer: 'orb',
  bullet: 'gun', cbolt: 'xbow', javelin: 'javelin', aresSpear: 'javelin', knife: 'throw', bolas: 'javelin' };
// the k2 effects (fxkit.js) worth a sound of their own; the rest are seen, not heard (a hit's own sound covers dashHit)
const K2 = { dashKick: 'dash', shadowBlink: 'blink', incorpOn: 'blink', rally: 'warcry', warCry: 'warcry', spadeThud: 'dirt', clodBurst: 'dirt',
  mound: 'dirt', erupt: 'dirt', dirtOff: 'dirt', hayBurst: 'whoosh', spearCharge: 'charge', clawSwipe: 'swing', tideBeam: 'splash', waterJet: 'splash' };
// a boss's own move (boss-kit.js bfx), by its name
const BOSS = [[/Roar/, 'roar'], [/Dazed|dizzy/, 'ko'], [/Inhale|Gather|pressure|Crouch/, 'inhale'], [/fireFall/, 'boom_fire'],
  [/Break|Wreck|TailOff/, 'rock_break'], [/Burst|Blast/, 'boom'], [/Slam|Crash|Breach|Fall|Heave|Bounce/, 'crash'], [/Blink/, 'blink'],
  [/Splat|Tear|Drink/, 'death_slime'], [/Shot/, 'javelin'], [/Dive|Skid/, 'dirt'], [/Chunk/, 'rock_thud'], [/Hiss/, 'steam'], [/Vine|Pod/, 'vines'],
  [/Catch|forged/, 'parry']];
let lastBreak = null;   // a boulder breaking shows a burst (fx) and a thud (telegraph) at once: one sound, the break

// What a cue sounds like, for the cues this file knows (null: audio.js's own soundsFor decides).
export function soundsFor20(ev) {
  const { name, a, b } = ev;
  switch (name) {
    case 'hit': { // a shield that took only part of a blow: the blow lands (softer) on a thunk, not a full clang
      const o = ev.c || {}; if (!o.blocked || !a || !(o.amt > 3)) return null;
      const heavy = o.heavy || o.crit || o.amt >= 14;
      return [['shield', { ...at(a), vol: heavy ? 1 : 0.8 }], [`hit_${material(a)}_${heavy ? 'h' : 'l'}`, { ...at(a), vol: 0.5, rate: Math.max(0.75, Math.min(1.25, 30 / (a.r || 30))) }], ...edgeLayer(a, b, { ...o, blocked: false })];
    }
    case 'word': if (a.s === 'miss') return [['whiff', { ...at(a), vol: 0.9 }]]; if (a.s === 'PARRY') return [['parry', at(a)]]; return null;
    case 'shot': { const s = SHOT20[a.kind]; return s ? [[s, { ...at(a), vol: a.team === 'enemy' ? 0.75 : 1, rate: a.team === 'enemy' ? 0.92 : 1 }]] : null; }
    case 'fx': {
      if (a.type === 'pop') return [[a.kind === 'poison' ? 'gas' : 'fire_small', at(a)]];
      if (a.type === 'spike') return [['strike', { ...at(a), vol: 0.7, rate: 1.25 }]];
      if (a.type === 'k2' && a.draw === 'rockBurst') { lastBreak = { x: a.x, y: a.y, n: 2 }; return [['rock_break', { ...at(a), rate: Math.max(0.8, Math.min(1.2, 40 / (a.r || 40))) }]]; }
      if (a.type === 'k2' && K2[a.draw]) return [[K2[a.draw], { ...at(a), vol: a.draw === 'incorpOn' ? 0.5 : 1 }]];
      return null;
    }
    case 'tele':
      if (a.type === 'blast' && a.thud) {
        if (lastBreak && Math.hypot(a.x - lastBreak.x, a.y - lastBreak.y) < 60) { lastBreak = null; return []; }
        return [[/^#E[A-F]F/i.test(a.color || '') ? 'snow_thud' : 'rock_thud', { ...at(a), rate: Math.max(0.8, Math.min(1.2, 34 / (a.r || 34))) }]];
      }
      return null;
    case 'bfx': { const m = BOSS.find(([re]) => re.test(a.type || '')); return m ? [[m[1], { ...at(a), rate: m[1] === 'death_slime' ? 0.7 : 1 }]] : []; }
    case 'healed': return [['mend', { ...at(a), vol: Math.min(1, 0.5 + b / 40) }]];
    case 'count': return [['count', { rate: a === 1 ? 1.5 : 1 }]];
    case 'go': case 'riser': case 'impact': case 'rewind': case 'sparkle': return [[name, {}]];
  }
  return null;
}
// The layer over a hit: by what struck it (a blade, a beast's teeth and claws, magic, a heavy club or hammer).
export function edgeLayer(u, src, o) {
  if (!src || src === u || o.blocked) return [];
  let ty = null; try { ty = hitType(o.o || { shot: o.shot, heavy: o.heavy }, src); } catch (e) { return []; }
  const v = { ...at(u), vol: o.heavy || o.crit ? 0.9 : 0.65 };
  if (ty === 'magic') return [['spark', v]];
  if (ty === 'sharp') return [[hasTag(src, 'beast') && !(src.def && src.def.weapon) ? 'bite' : 'slash', v]];
  if (ty === 'blunt' && (o.heavy || o.amt >= 10 || (src.def && (src.def.weapon === 'heavy' || src.def.weapon === 'spade')))) return [['clonk', v]];
  return [];
}
// How many are in the thick of it (fighting someone within a few steps): the crowd's level follows it.
export function engaged(w) {
  let n = 0;
  for (const u of w.units) { const t = u.target; if (!u.dead && !u.downed && t && !t.dead && Math.abs(t.x - u.x) + Math.abs(t.y - u.y) < (u.r || 20) + (t.r || 20) + 110) n++; }
  return n;
}
// The crowd's buffer made seamless: its last half second faded into its first, so the loop has no seam.
export function seamless(c, b, X = 0.5) {
  const x = b.getChannelData(0), L = x.length, n = Math.floor(X * b.sampleRate), out = c.createBuffer(1, L - n, b.sampleRate), y = out.getChannelData(0);
  for (let i = 0; i < L - n; i++) y[i] = i < n ? x[i] * (i / n) + x[L - n + i] * (1 - i / n) : x[i];
  return out;
}
export const crowdLevel = (n) => Math.max(0, Math.min(1, (n - 8) / 36));

// ---------------------------------------------------------------- music tracks in the game (a setting, off by default)
// With "Music tracks" on, a fight plays one of the open-licence tracks in music/ (docs/MUSIC.md) instead of the made-up
// fight layer; the calm layers and the camp stay as they are. Streamed through an <audio> element (no big decoded
// buffer held on the phone), into the music bus, so the volume slider and the stingers' dips work on it too. The files
// are fetched when first needed (not in the offline cache): offline, a fight just has the made-up music.
export const FIGHT_TRACKS = ['fighting-is-not-an-option', 'the-battlefield', 'tiny-swords-duel', 'battle-theme-a', 'medieval-battle', 'swordfight-iii', 'epic-march']; // (round 21, lane sound21: Toy Soldiers out, the designer didn't like it; three new CC0 tracks)
export const BOSS_TRACKS = ['great-boss', 'epic-boss-battle'];
export class TrackBed {
  constructor(c, out) { this.c = c; this.out = out; this.cur = null; }
  // want: a music/ name or null; when: the context's time
  set(want, when) {
    if ((this.cur && this.cur.name) === (want || undefined) || (!want && !this.cur)) return;
    if (this.cur) { const o = this.cur; o.g.gain.setTargetAtTime(0, when, 0.6); setTimeout(() => { try { o.el.pause(); o.src.disconnect(); } catch (e) { /* gone */ } }, 3000); this.cur = null; }
    if (!want || typeof Audio === 'undefined' || !this.c.createMediaElementSource) return;
    try {
      const el = new Audio(`music/${want}.m4a`); el.loop = true; el.preload = 'auto';
      const src = this.c.createMediaElementSource(el), g = this.c.createGain(); g.gain.value = 0;
      src.connect(g).connect(this.out); g.gain.setTargetAtTime(0.55, when, 0.5);
      el.play().catch(() => {});
      this.cur = { name: want, el, src, g };
    } catch (e) { this.cur = null; }
  }
}
export const trackFor = (place, theme) => place === 'boss' ? BOSS_TRACKS[(theme || '').length % BOSS_TRACKS.length] : FIGHT_TRACKS[[...(theme || 'x')].reduce((a, ch) => a + ch.charCodeAt(0), 0) % FIGHT_TRACKS.length];
