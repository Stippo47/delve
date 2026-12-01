// Round 21 (lane sound21): build the game's recorded sounds (sfx/<name>.m4a) from CC0 recordings.
// node tools/sound21/build.mjs <source folder> [name ...]
// The source folder holds the downloads as they came (docs/SOUNDS-CREDITS.md lists every file, page and licence):
//   dl/k-impact-sounds/Audio, dl/k-rpg-audio/Audio, dl/k-interface-sounds/Audio (Kenney), dl/o-* (OpenGameArt), fs/<id>.mp3
//   (Freesound previews). Nothing downloaded is ever run; ffmpeg only reads the audio.
// Each sound = several takes (different recordings, sometimes two layered: a transient over a body), each cut to its
// onset, filtered, trimmed short with a fade, levelled so the takes match, then all takes of a sound are written one
// after another with 0.25 s of silence between them into one mono AAC file. js/sfx21-list.js gets where each take starts.
// Recipes follow docs/SOUND_STYLE.md: short, dry, a transient and a body, 3-5 takes for anything common.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SRC = process.argv[2], only = new Set(process.argv.slice(3));
if (!SRC) { console.error('usage: node tools/sound21/build.mjs <source folder> [name ...]'); process.exit(1); }
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '../..');
const SR = 32000, GAP = 0.25;
const P = {
  k: 'dl/k-impact-sounds/Audio/%.ogg', kr: 'dl/k-rpg-audio/Audio/%.ogg', ki: 'dl/k-interface-sounds/Audio/%.ogg',
  f: 'fs/%.mp3', or: 'dl/o-80-CC0-RPG-SFX_0/%.ogg', oc: 'dl/o-80-CC0-creature-SFX_0/%.ogg', o1: 'dl/o-100-CC0-SFX_0/%.ogg',
  o2: 'dl/o-sfx_100_v2/sfx100v2_%.ogg', ob: 'dl/o-25-CC0-bang-sfx/%.ogg', sw: 'dl/o-swishes/swishes/%.wav',
  rp: 'dl/o-rpg_sound_pack/RPG Sound Pack/%.wav',
};
const file = (s) => { const [k, n] = s.split(/:(.*)/); return path.join(SRC, P[k].replace('%', n)); };
const range = (pre, a, b, pad = 3) => Array.from({ length: b - a + 1 }, (_, i) => pre + String(a + i).padStart(pad, '0'));
const K = (n, a = 0, b = 4) => range('k:' + n + '_', a, b);                         // Kenney's numbered takes
const L = (base, ...layers) => ({ ...(typeof base === 'string' ? { s: base } : base), mix: layers });                           // a take with layers

// name: { t (longest take, s), hp, lp (Hz), fade (share of the take faded out), gain (level trim, 1 = the sound's
//         own lvl in js/audio.js), takes: [ 'src' | { s, ss (start, s), t, r (rate: pitch), g, hp, lp, at (layer
//         offset), mix: [layers] } ] }
const R = {
  // hits, by what's being hit (light / heavy)
  hit_flesh_l: { t: 0.2, hp: 110, takes: K('impactPunch_medium') },
  hit_flesh_h: { t: 0.32, hp: 60, takes: K('impactPunch_heavy').map((s, i) => L(s, { s: `k:impactSoft_heavy_00${i}`, g: 0.5, lp: 900 })) },
  hit_bone_l: { t: 0.16, hp: 250, takes: K('impactWood_light').map((s, i) => L(s, { s: 'f:381859', ss: 0.33, t: 0.12, r: 0.9 + i * 0.08, g: 0.45 })) },
  hit_bone_h: { t: 0.32, hp: 120, takes: K('impactWood_heavy').map((s, i) => L(s, { s: 'f:202091', ss: [0.74, 1.77, 0.86, 1.9, 0.8][i], t: 0.25, g: 0.6, hp: 400 })) },
  hit_slime_l: { t: 0.22, hp: 120, takes: ['rp:NPC/slime/slime1', 'rp:NPC/slime/slime3', 'rp:NPC/slime/slime5', 'f:445109', 'rp:NPC/slime/slime7'] },
  hit_slime_h: { t: 0.34, hp: 70, takes: ['f:445117', 'rp:NPC/slime/slime2', 'rp:NPC/slime/slime4', 'rp:NPC/slime/slime6'].map((s, i) => L(s, { s: `k:impactSoft_medium_00${i}`, g: 0.6, lp: 1200 })) },
  hit_armor_l: { t: 0.22, hp: 150, lp: 9000, takes: K('impactPlate_light') },
  hit_armor_h: { t: 0.38, hp: 90, lp: 8000, takes: K('impactPlate_heavy').map((s, i) => L(s, { s: `k:impactPunch_heavy_00${i}`, g: 0.55, lp: 1500 })) },
  crit: { t: 0.34, hp: 700, lp: 11000, takes: [{ s: 'f:334169' }, { s: 'f:275159' }, { s: 'f:326868' }, { s: 'f:334169', r: 1.12 }] },
  block: { t: 0.36, hp: 200, lp: 8000, takes: [...K('impactMetal_heavy', 0, 2), { s: 'f:439538', t: 0.36 }] },
  shatter: { t: 0.6, hp: 300, takes: K('impactGlass_heavy').map((s, i) => L(s, { s: 'f:262635', r: 1 + i * 0.07, g: 0.6 })) },
  // swings and moves
  swing: { t: 0.24, hp: 250, lp: 9000, takes: ['sw:swish-3', 'sw:swish-4', 'sw:swish-5', 'sw:swish-6', 'sw:swish-8', 'f:420668'] },
  swing_big: { t: 0.34, hp: 150, lp: 8000, takes: [{ s: 'f:420670' }, { s: 'sw:swish-9', r: 0.82 }, { s: 'sw:swish-7', r: 0.8 }, { s: 'rp:battle/swing2', t: 0.34 }] },
  thrust: { t: 0.15, hp: 400, takes: ['sw:swish-11', 'sw:swish-12', 'sw:swish-13', 'sw:swish-2'] },
  whoosh: { t: 0.2, hp: 300, takes: ['sw:swish-1', 'sw:swish-10', 'sw:swish-2', 'f:420668'] },
  whiff: { t: 0.2, hp: 400, takes: [{ s: 'sw:swish-1', r: 1.1 }, { s: 'sw:swish-10', r: 1.15 }, { s: 'sw:swish-5', r: 1.12 }] },
  dash: { t: 0.28, hp: 200, takes: [{ s: 'f:268226', t: 0.28 }, { s: 'sw:swish-9', r: 0.9 }, { s: 'sw:swish-7', r: 0.95 }] },
  parry: { t: 0.4, hp: 300, lp: 10000, takes: [{ s: 'f:275159' }, { s: 'f:334169', r: 0.94 }, { s: 'f:326868', r: 1.05 }, { s: 'f:439538', t: 0.4 }] },
  stab: { t: 0.3, hp: 200, takes: ['or:blade_01', 'or:blade_02', 'or:blade_03'] },
  // layers by what struck (js/audio20.js edgeLayer)
  slash: { t: 0.16, hp: 600, takes: [{ s: 'f:420674' }, 'or:blade_01', 'or:blade_02', 'or:blade_03', { s: 'f:323526', t: 0.16 }] },
  bite: { t: 0.18, hp: 300, takes: ['rp:NPC/beetle/bite-small', 'rp:NPC/beetle/bite-small2', 'rp:NPC/beetle/bite-small3', 'oc:eat_01', 'oc:eat_03'] },
  clonk: { t: 0.2, hp: 150, takes: K('impactWood_medium') },
  shield: { t: 0.26, hp: 120, takes: K('impactPlank_medium') },
  // shots
  bow: { t: 0.32, hp: 200, takes: [{ s: 'f:263675' }, { s: 'f:536068' }, { s: 'f:394180' }, { s: 'f:263675', r: 1.08 }] },
  xbow: { t: 0.26, hp: 200, takes: [{ s: 'f:163453' }, { s: 'f:163453', r: 0.9 }, { s: 'f:536068', r: 0.85 }] },
  throw: { t: 0.18, hp: 300, takes: [{ s: 'f:515625', t: 0.18 }, 'sw:swish-3', 'sw:swish-6', 'sw:swish-4'] },
  javelin: { t: 0.32, hp: 200, takes: [{ s: 'f:420670' }, { s: 'sw:swish-9', r: 0.85 }, { s: 'f:268226', t: 0.3, r: 1.1 }] },
  thorn: { t: 0.12, hp: 500, takes: ['sw:swish-12', 'sw:swish-13', 'sw:swish-11'] },
  gun: { t: 0.4, hp: 120, lp: 9000, takes: ['ob:shot_01', 'ob:shot_02', 'ob:shot_03', 'f:163456', { s: 'f:382735', t: 0.4 }] },
  zap: { t: 0.24, hp: 300, lp: 9000, takes: [{ s: 'f:512471' }, { s: 'f:189630' }, { s: 'f:136542', t: 0.24 }, { s: 'f:512471', r: 0.88 }] },
  spark: { t: 0.2, hp: 800, lp: 10000, takes: [{ s: 'f:189630' }, { s: 'f:545238', t: 0.2 }, { s: 'f:189630', r: 1.15 }] },
  bolt_fire: { t: 0.32, hp: 150, takes: ['or:spell_fire_01', 'or:spell_fire_02', 'or:spell_fire_03', 'or:spell_fire_04', { s: 'f:267887', t: 0.32 }] },
  bolt_frost: { t: 0.3, hp: 300, lp: 10000, takes: [{ s: 'f:160420', t: 0.3 }, L({ s: 'f:709888', t: 0.3 }), L({ s: 'f:160420', r: 1.1, t: 0.3 }, { s: 'f:262635', g: 0.4 })] },
  hex: { t: 0.42, hp: 200, takes: [{ s: 'f:249817', ss: 0.4, t: 0.42 }, { s: 'f:249817', ss: 1.1, t: 0.42 }, { s: 'f:406063', t: 0.42, r: 0.9 }] },
  orb: { t: 0.3, hp: 300, takes: [{ s: 'or:spell_01', t: 0.3 }, { s: 'or:spell_02', t: 0.3 }, { s: 'f:264981', t: 0.3 }] },
  glass: { t: 0.42, hp: 300, takes: K('impactGlass_medium') },
  splash: { t: 0.35, hp: 150, takes: ['o1:splash_01', 'o1:splash_02', { s: 'o1:splash_01', r: 1.12 }] },
  // spells landing, by element
  fire_cast: { t: 0.6, hp: 100, takes: ['or:spell_fire_05', 'or:spell_fire_06', 'or:spell_fire_07', { s: 'f:442872', t: 0.6 }] },
  fire_small: { t: 0.35, hp: 200, takes: [{ s: 'or:spell_fire_02', r: 1.1 }, { s: 'or:spell_fire_04', r: 1.12 }, { s: 'f:267887', t: 0.35, r: 1.1 }] },
  frost_cast: { t: 0.5, hp: 250, takes: [L({ s: 'f:160420' }, { s: 'k:impactGlass_light_000', at: 0.03, g: 0.6 }), L({ s: 'f:709888', t: 0.5 }, { s: 'k:impactGlass_light_002', g: 0.5 }), L({ s: 'f:262635' }, { s: 'f:160420', g: 0.6 })] },
  freeze: { t: 0.6, hp: 200, takes: [{ s: 'f:262635' }, L({ s: 'f:262635', r: 0.9 }, { s: 'k:impactGlass_heavy_001', g: 0.5 }), { s: 'k:impactGlass_heavy_003', r: 0.85 }] },
  lightning: { t: 0.38, hp: 200, lp: 9000, takes: [L({ s: 'f:136542', t: 0.38 }, { s: 'f:512471', g: 0.7 }), L({ s: 'f:512471', r: 0.85 }, { s: 'f:189630', at: 0.05, g: 0.7 }), { s: 'f:136542', ss: 0.1, t: 0.38, r: 1.08 }] },
  thunder: { t: 1.3, hp: 40, fade: 0.6, takes: [{ s: 'f:193170', ss: 0.8, t: 1.3 }, L({ s: 'o2:thunder_01', t: 1.3 }, { s: 'ob:cannon_02', g: 0.6 })] },
  gas: { t: 0.7, hp: 100, lp: 6000, takes: [{ s: 'f:202094', ss: 0.62, t: 0.7 }, { s: 'f:202094', ss: 1.15, t: 0.7 }] },
  bubbles: { t: 0.4, hp: 200, takes: ['f:269583', 'f:235264', 'rp:inventory/bubble', 'rp:inventory/bubble2', 'rp:inventory/bubble3'] },
  vines: { t: 0.5, hp: 150, takes: ['kr:creak1', 'kr:creak2', 'kr:creak3'] },
  rot: { t: 0.5, hp: 120, takes: [{ s: 'f:445117' }, { s: 'rp:NPC/slime/slime8' }, { s: 'f:751340' }] },
  boom: { t: 1.0, hp: 35, fade: 0.55, takes: ['ob:cannon_01', 'ob:cannon_03', 'ob:cannon_04', { s: 'f:145788', t: 0.6 }, 'o1:explosion'] },
  boom_fire: { t: 1.1, hp: 35, fade: 0.55, takes: [L('ob:cannon_05', { s: 'or:spell_fire_06', g: 0.7 }), { s: 'f:431174' }, L({ s: 'f:315826' }, { s: 'or:spell_fire_07', g: 0.6 })] },
  ignite: { t: 0.4, hp: 150, takes: [{ s: 'f:267887', t: 0.4, r: 1.15 }, { s: 'or:spell_fire_03', r: 1.2 }, { s: 'or:spell_fire_01', r: 1.18 }] },
  buzz: { t: 0.3, hp: 300, lp: 8000, takes: [{ s: 'f:136542', t: 0.3, r: 1.1 }, { s: 'f:512471', r: 0.8 }] },
  // deaths, by kind
  // (round 23, lane fixes23; the designer: "Death sound/ yell bad.") The people's death (villagers, heroes, bandits...):
  // no yell. The three candidates are built with FX_OUT=<dir> (tools/fixes23/yells.sh); death_flesh is the pick, Fall.
  //   fall   the body dropping: a body fall, the cloth and kit on it settling (no voice)
  //   oof    the same fall under a very short, low breath out (the old grunts cut to their first 0.12 s, pitched down)
  //   poof   cartoon knocked-out: a quick swish down and a soft thump (no voice)
  // (round 21 was a grunt "death pain" yell over a fall: f:416839, f:397276, f:416838.)
  death_flesh: { t: 0.5, hp: 70, lp: 6000, takes: [L({ s: 'f:82027', t: 0.5 }, { s: 'kr:cloth2', at: 0.05, g: 0.5, t: 0.3 }), L({ s: 'f:187136', t: 0.5 }, { s: 'kr:dropLeather', at: 0.04, g: 0.45, t: 0.3 }), L({ s: 'f:447922', t: 0.45 }, { s: 'kr:cloth4', at: 0.06, g: 0.5, t: 0.3 }), L({ s: 'f:82027', t: 0.5, r: 0.88 }, { s: 'kr:cloth1', at: 0.05, g: 0.5, t: 0.3 })] },
  death_flesh_fall: { t: 0.5, hp: 70, lp: 6000, takes: [L({ s: 'f:82027', t: 0.5 }, { s: 'kr:cloth2', at: 0.05, g: 0.5, t: 0.3 }), L({ s: 'f:187136', t: 0.5 }, { s: 'kr:dropLeather', at: 0.04, g: 0.45, t: 0.3 }), L({ s: 'f:447922', t: 0.45 }, { s: 'kr:cloth4', at: 0.06, g: 0.5, t: 0.3 }), L({ s: 'f:82027', t: 0.5, r: 0.88 }, { s: 'kr:cloth1', at: 0.05, g: 0.5, t: 0.3 })] },
  death_flesh_oof: { t: 0.5, hp: 90, lp: 4500, takes: [L({ s: 'f:416839', t: 0.12, r: 0.85, g: 0.55 }, { s: 'f:82027', at: 0.08, g: 0.9 }), L({ s: 'f:397276', t: 0.12, r: 0.85, g: 0.55 }, { s: 'f:187136', at: 0.08, g: 0.9, t: 0.35 }), L({ s: 'f:416838', t: 0.12, r: 0.85, g: 0.55 }, { s: 'f:447922', at: 0.09, g: 0.8 })] },
  death_flesh_poof: { t: 0.45, hp: 90, takes: [L({ s: 'sw:swish-4', t: 0.18, r: 0.8, g: 0.6 }, { s: 'k:impactSoft_heavy_001', at: 0.12, g: 0.9 }), L({ s: 'sw:swish-7', t: 0.18, r: 0.8, g: 0.6 }, { s: 'k:impactSoft_heavy_003', at: 0.12, g: 0.9 }), L({ s: 'sw:swish-10', t: 0.18, r: 0.8, g: 0.6 }, { s: 'k:impactSoft_heavy_000', at: 0.12, g: 0.9 })] },
  death_goblin: { t: 0.5, hp: 150, takes: [{ s: 'f:249813', t: 0.5 }, L({ s: 'oc:hurt_02', t: 0.4 }, { s: 'f:82027', at: 0.2, g: 0.6 }), L({ s: 'oc:hurt_04', t: 0.4 }, { s: 'f:447922', at: 0.2, g: 0.6 }), { s: 'or:creature_hurt_01', t: 0.5, r: 1.15 }] },
  death_big: { t: 0.75, hp: 60, takes: [L('rp:NPC/ogre/ogre1', { s: 'k:impactSoft_heavy_001', at: 0.3, g: 0.8 }), L('rp:NPC/ogre/ogre3', { s: 'k:impactSoft_heavy_003', at: 0.32, g: 0.8 }), L({ s: 'oc:troll_02', t: 0.6 }, { s: 'k:impactSoft_heavy_004', at: 0.34, g: 0.8 })] },
  death_bone: { t: 0.6, hp: 200, takes: [{ s: 'f:202091', ss: 0.74, t: 0.6 }, { s: 'f:202091', ss: 1.77, t: 0.6 }, { s: 'f:188034', t: 0.6 }, L({ s: 'f:381859', ss: 0.33 }, { s: 'k:impactWood_light_002', at: 0.1, g: 0.7 })] },
  death_slime: { t: 0.45, hp: 100, takes: [{ s: 'f:751340' }, L('rp:NPC/slime/slime9', { s: 'f:445117', at: 0.05, g: 0.7 }), L('rp:NPC/slime/slime10', { s: 'f:445109', at: 0.04, g: 0.7 })] },
  death_rat: { t: 0.3, hp: 400, takes: [{ s: 'f:536753', ss: 0.1, t: 0.3 }, { s: 'f:536753', ss: 0.49, t: 0.22 }, { s: 'f:536753', ss: 0.79, t: 0.25 }, { s: 'f:288941', ss: 0.24, t: 0.3 }, { s: 'f:288941', ss: 0.52, t: 0.3 }] }, // real rats (round 21: the cartoon squeaks read as synthetic)
  death_ghost: { t: 1.0, hp: 200, fade: 0.5, takes: [{ s: 'rp:NPC/shade/shade1', t: 1.0 }, { s: 'rp:NPC/shade/shade5', t: 1.0 }, { s: 'rp:NPC/shade/shade9', t: 1.0 }] },
  death_scale: { t: 0.5, hp: 150, takes: [L({ s: 'oc:spit_01' }, { s: 'f:82027', at: 0.18, g: 0.7 }), L({ s: 'oc:spit_02' }, { s: 'f:447922', at: 0.2, g: 0.6 }), L({ s: 'oc:bug_02', t: 0.4 }, { s: 'f:82027', at: 0.2, g: 0.7 })] },
  death_boss: { t: 3.0, hp: 30, fade: 0.5, takes: [L({ s: 'f:442964', t: 3.0 }, { s: 'f:182429', at: 0.6, g: 0.7 })] },
  // the boulder, boss moves, the crowd
  rock_thud: { t: 0.5, hp: 60, takes: [{ s: 'f:385938', t: 0.5 }, { s: 'f:319229', t: 0.5 }, { s: 'f:332058', t: 0.5 }, L('k:impactMining_002', { s: 'k:impactPunch_heavy_001', g: 0.6, lp: 800 })] },
  rock_break: { t: 1.0, hp: 50, fade: 0.5, takes: [L({ s: 'f:522099' }, { s: 'or:stones_01', at: 0.08, g: 0.7 }), L({ s: 'f:522099', r: 0.9 }, { s: 'or:stones_03', at: 0.1, g: 0.7 })] },
  snow_thud: { t: 0.4, hp: 100, takes: [L('k:footstep_snow_000', { s: 'k:impactSoft_heavy_000', g: 0.7 }), L('k:footstep_snow_002', { s: 'k:impactSoft_heavy_002', g: 0.7 }), L('k:footstep_snow_004', { s: 'k:impactSoft_medium_003', g: 0.7 })] },
  dirt: { t: 0.45, hp: 150, takes: ['or:stones_02', 'or:stones_04', 'o2:stones_01'] },
  roar: { t: 1.7, hp: 60, fade: 0.45, takes: [{ s: 'f:85568', t: 1.7 }, { s: 'f:442964', t: 1.7 }, L('or:creature_roar_03', { s: 'rp:NPC/giant/giant2', g: 0.6 })] },
  crash: { t: 1.3, hp: 35, fade: 0.55, takes: [L({ s: 'f:522099' }, { s: 'ob:cannon_02', g: 0.7 }), L({ s: 'f:182429', t: 1.3 }, { s: 'or:stones_02', at: 0.1, g: 0.7 })] },
  inhale: { t: 1.0, hp: 120, fade: 0.3, takes: [{ s: 'oc:breath', r: 0.8, t: 1.0 }] },
  warcry: { t: 0.9, hp: 150, fade: 0.35, takes: [{ s: 'f:521830', t: 0.9 }, { s: 'f:521832', t: 0.9 }, { s: 'f:521831', t: 0.9 }] },
  strike: { t: 0.4, hp: 60, fade: 0.5, takes: [L('k:impactPunch_heavy_002', { s: 'k:impactMining_001', g: 0.7 }), L('k:impactPunch_heavy_004', { s: 'k:impactMining_003', g: 0.7 }), L('k:impactPunch_heavy_000', { s: 'f:385938', g: 0.6, t: 0.35 })] }, // a crunching thump (plays often: no boom)
  // heals and holy light, statuses that are physical
  heal: { t: 0.6, hp: 300, fade: 0.5, takes: [{ s: 'f:562292', t: 0.6 }, { s: 'f:876169', t: 0.6 }] },
  mend: { t: 0.5, hp: 400, fade: 0.5, takes: [{ s: 'f:562292', t: 0.5, r: 1.1 }, { s: 'f:545238', t: 0.5 }, { s: 'f:876169', ss: 0.3, t: 0.5, r: 1.06 }] },
  holy: { t: 0.9, hp: 250, fade: 0.55, takes: [{ s: 'f:876169', t: 0.9 }, L({ s: 'f:264981', t: 0.9 }, { s: 'f:545238', at: 0.05, g: 0.5 })] },
  chill: { t: 0.4, hp: 400, takes: [{ s: 'f:160420', t: 0.4, r: 0.9 }, { s: 'k:impactGlass_light_003', r: 0.8 }] },
  bonk: { t: 0.2, hp: 200, takes: [{ s: 'k:impactWood_light_001', r: 1.25 }, { s: 'k:impactWood_light_003', r: 1.3 }, { s: 'k:impactWood_medium_002', r: 1.3 }] },
  charge: { t: 0.6, hp: 150, fade: 0.4, takes: [L({ s: 'f:521832', t: 0.6 }, { s: 'f:268226', g: 0.6, t: 0.4 })] },
  steam: { t: 0.45, hp: 600, takes: [{ s: 'o2:air_01', t: 0.45 }, { s: 'o2:air_02', t: 0.45 }] },
  chest: { t: 1.4, hp: 150, fade: 0.3, takes: [L('kr:metalLatch', { s: 'kr:creak2', at: 0.12, g: 0.7 }, { s: 'kr:handleCoins', at: 0.55, g: 0.8 })] },
  // loot, the room, the camp
  coin: { t: 0.32, hp: 400, takes: ['or:item_coins_01', 'or:item_coins_02', 'or:item_coins_03', 'or:item_coins_04'] },
  gem: { t: 0.7, hp: 400, takes: ['or:item_gem_01', 'or:item_gem_02', 'or:item_gem_03'] },
  key: { t: 0.5, hp: 300, takes: ['or:lock_01', 'or:lock_02', 'or:lock_03'] },
  door: { t: 1.3, hp: 80, fade: 0.4, takes: ['kr:doorClose_1', 'kr:doorClose_2', 'kr:doorClose_4'] },
  tap: { t: 0.06, hp: 300, fade: 0.5, takes: ['ki:tick_001', 'ki:tick_002', 'ki:select_001'] },
  deny: { t: 0.25, hp: 200, takes: ['ki:error_004', 'ki:error_006'] },
  buy: { t: 0.6, hp: 300, takes: ['kr:handleCoins', 'kr:handleCoins2'] },
  // the films' beats (tools/sound20/film-audio.js): the tock on 3, 2, 1, the clash of blades, the impact on the blow
  count: { t: 0.5, hp: 200, fade: 0.6, takes: [{ s: 'k:impactWood_heavy_002' }] },
  go: { t: 1.6, hp: 150, fade: 0.6, takes: [{ s: 'f:439538', t: 1.6 }] },
  impact: { t: 2.4, hp: 30, fade: 0.6, takes: [L({ s: 'ob:cannon_04', t: 2.4 }, { s: 'k:impactPunch_heavy_000', g: 0.9 })] },
};

// the crowd under big fights: one loop, distant scuffling, shuffling feet, grunts, the odd far-off clash
const CROWD_T = 8;
function crowd(tmp) {
  const parts = [
    ['-ss', '2', '-t', '10', '-i', file('f:653920')],                       // a small crowd's walla, low and muffled
    ['-ss', '0.3', '-t', '10', '-i', file('f:177084')],                     // warriors fighting: far off
  ];
  const steps = []; let t = 0.1, i = 0;
  while (t < CROWD_T - 0.3) { steps.push([`k:footstep_${['concrete', 'wood', 'carpet', 'grass'][i % 4]}_00${(i * 3) % 5}`, t]); t += 0.17 + ((i * 37) % 11) / 40; i++; }
  const args = ['-y', '-v', 'error'];
  for (const p of parts) args.push(...p);
  for (const [s] of steps) args.push('-i', file(s));
  const fc = ['[0:a]aformat=channel_layouts=mono,aresample=32000,highpass=f=150,lowpass=f=1800,volume=0.55[a0]',
    '[1:a]aformat=channel_layouts=mono,aresample=32000,highpass=f=200,lowpass=f=2600,acompressor=threshold=0.1:ratio=6:attack=2:release=80,volume=0.35[a1]'];
  steps.forEach(([, at], j) => fc.push(`[${j + 2}:a]aformat=channel_layouts=mono,aresample=32000,highpass=f=120,lowpass=f=3500,volume=${(0.25 + ((j * 13) % 7) / 30).toFixed(2)},adelay=${Math.round(at * 1000)}[s${j}]`));
  fc.push(`[a0][a1]${steps.map((_, j) => `[s${j}]`).join('')}amix=inputs=${steps.length + 2}:normalize=0:duration=longest,atrim=0:${CROWD_T}[out]`);
  const o = path.join(tmp, 'crowd.f32');
  execFileSync('ffmpeg', [...args, '-filter_complex', fc.join(';'), '-map', '[out]', '-f', 'f32le', '-ac', '1', '-ar', String(SR), o]);
  return readF32(o);
}

function readF32(f) { const b = fs.readFileSync(f); return new Float32Array(b.buffer, b.byteOffset, b.length >> 2).slice(); }
function norm(t) { return typeof t === 'string' ? { s: t } : t; }
// one layer → ffmpeg input args + filter chain
function layerArgs(l, def, idx) {
  const inArgs = [...(l.ss != null ? ['-ss', String(l.ss)] : []), '-i', file(l.s)];
  const r = l.r || 1, T = l.t || def.t;
  const f = ['aformat=channel_layouts=mono', 'aresample=48000'];
  if (l.ss == null) f.push('silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.004');
  if (r !== 1) f.push(`asetrate=${Math.round(48000 * r)}`, 'aresample=48000');
  f.push(`aresample=${SR}`, `atrim=0:${T}`, 'asetpts=N/SR/TB');
  const hp = l.hp || def.hp, lp = l.lp || def.lp;
  if (hp) f.push(`highpass=f=${hp}`); if (lp) f.push(`lowpass=f=${lp}`);
  const fd = T * (def.fade ?? 0.35);
  f.push(`afade=t=in:d=0.002`, `afade=t=out:st=${(T - fd).toFixed(3)}:d=${fd.toFixed(3)}:curve=exp`);
  if (l.g) f.push(`volume=${l.g}`);
  if (l.at) f.push(`adelay=${Math.round(l.at * 1000)}`);
  return { inArgs, chain: `[${idx}:a]${f.join(',')}[l${idx}]` };
}
function take(tk, def, tmp, n) {
  tk = norm(tk);
  const layers = [tk, ...(tk.mix || []).map(norm)], args = ['-y', '-v', 'error'], fc = [];
  layers.forEach((l, i) => { const { inArgs, chain } = layerArgs(l, def, i); args.push(...inArgs); fc.push(chain); });
  fc.push(`${layers.map((_, i) => `[l${i}]`).join('')}amix=inputs=${layers.length}:normalize=0:duration=longest,atrim=0:${def.t}[out]`);
  const o = path.join(tmp, `t${n}.f32`);
  execFileSync('ffmpeg', [...args, '-filter_complex', fc.join(';'), '-map', '[out]', '-f', 'f32le', '-ac', '1', '-ar', String(SR), o]);
  return readF32(o);
}
// level: the loudest 50 ms (what you hear as the punch), so the takes of one sound match
function punch(x) { const W = Math.max(1, Math.min(SR / 20, x.length)); let best = 0; for (let i = 0; i + W <= x.length; i += W / 2) { let s = 0; for (let j = 0; j < W; j++) s += x[i + j] * x[i + j]; best = Math.max(best, s / W); } return Math.sqrt(best); }
const peak = (x) => { let p = 0; for (const v of x) p = Math.max(p, Math.abs(v)); return p; };

const tmp = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'sfx21-'));
const outDir = process.env.FX_OUT ? path.resolve(process.env.FX_OUT) : path.join(ROOT, 'sfx'); fs.mkdirSync(outDir, { recursive: true }); // (round 23, lane fixes23: FX_OUT, candidates built elsewhere, the list left alone)
const listFile = path.join(ROOT, 'js', 'sfx21-list.js');
const LIST = fs.existsSync(listFile) ? JSON.parse((fs.readFileSync(listFile, 'utf8').match(/SFX21 = (\{[\s\S]*?\});/) || [, '{}'])[1]) : {};
const todo = [...Object.keys(R), 'crowd'].filter((n) => !only.size || only.has(n));
let n = 0;
for (const name of todo) {
  let takes;
  if (name === 'crowd') takes = [crowd(tmp)];
  else takes = R[name].takes.map((tk) => take(tk, R[name], tmp, n++));
  // match the takes on their punch, then the loudest peak of the set to 0.9
  const pu = takes.map(punch), ref = Math.min(...pu.filter((v) => v > 0));
  takes = takes.map((x, i) => { const g = pu[i] > 0 ? ref / pu[i] : 0; return x.map((v) => v * g); });
  const pk = Math.max(...takes.map(peak)), G = pk > 0 ? 0.9 / pk : 0;
  const gap = new Float32Array(Math.round(GAP * SR)), parts = [gap], starts = [];
  let pos = gap.length;
  for (const x of takes) {
    let e = x.length; while (e > 1 && Math.abs(x[e - 1]) < 1e-4) e--;   // drop silence at the end
    const y = x.slice(0, e).map((v) => v * G);
    starts.push([+(pos / SR).toFixed(4), +(e / SR).toFixed(4)]); parts.push(y, gap); pos += e + gap.length;
  }
  const all = new Float32Array(pos); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
  const raw = path.join(tmp, name + '.f32'); fs.writeFileSync(raw, Buffer.from(all.buffer));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', raw, '-c:a', 'aac', '-b:a', name === 'crowd' ? '40k' : '56k', path.join(outDir, name + '.m4a')]);
  LIST[name] = starts;
  console.log(`${name}: ${takes.length} takes, ${starts.map((s) => s[1].toFixed(2)).join(' ')} s, ${(fs.statSync(path.join(outDir, name + '.m4a')).size / 1024).toFixed(1)} KB`);
}
if (process.env.FX_OUT) { fs.rmSync(tmp, { recursive: true, force: true }); process.exit(0); } // (round 23, lane fixes23)
const body = Object.keys(LIST).sort().map((k) => `  "${k}": ${JSON.stringify(LIST[k])}`).join(',\n');
fs.writeFileSync(listFile, `// Round 21 (lane sound21): made by tools/sound21/build.mjs. For each recorded sound (sfx/<name>.m4a): where each
// take starts in the file and how long it is, in seconds. js/audio21.js cuts the takes out when it loads them.
export const SFX21 = {\n${body}\n};\n`);
let total = 0; for (const f of fs.readdirSync(outDir)) total += fs.statSync(path.join(outDir, f)).size;
console.log(`sfx/: ${fs.readdirSync(outDir).length} files, ${(total / 1024).toFixed(0)} KB`);
fs.rmSync(tmp, { recursive: true, force: true });
