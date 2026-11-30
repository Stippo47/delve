# Delve: sound

Round 6 asked for "sound effects and ambient music". Everything is **made in the browser with WebAudio** (oscillators,
filtered noise, FM bells). There are **no sound files**: nothing was downloaded, there is no licence to track, and
the whole of the sound is the code in `js/audio.js` (about 63 KB) and `js/sfx.js` (about 6 KB). It works offline
because it is just two more scripts in `sw.js`.

## How it fits together
- `js/sfx.js`: the cue bus and the run watcher. Pure JS, safe in Node.
  - `cue(name, ...)`: a one-liner where something happens that can't be seen afterwards. There are only a few:
    `sim.js` hurt() (`hit`, with weight, crit, shot and whether a shield or block took it), `sim.js` shatter(),
    `kits.js` kitThink() (`ability`), and `camp.js` (`buy` in popGold(), `deny` in no()).
  - `watchRun(run)`: once a frame it compares the world with the last frame and cues whatever is new: projectiles
    (by kind and, for bolts, by caster), fx (zones, beams, walls, waves, pillars, rings, rifts), telegraphs
    (`blast` is an explosion, `swing` a melee swing, `ring` a slam wind-up), corpses (a death, by kind), danger zones
    (a boss tell when one appears, a strike when it goes off), statuses landing (each one going from nothing to
    something; freeze, KO, slip, rot, root, sleep), heroes going down, being revived, drinking or levelling up, coins,
    keys, gems, chests opening, pedestals, fountains, a door being chosen, waves arriving, the boss waking and each
    phase turn, and the run's phase (room clear, floor clear, won, lost, left).
- `js/audio.js`: the engine.
  - The effects are recipes, rendered once each into a buffer (24 kHz mono) on the first tap, the common ones first;
    that takes about 0.2 s on the PC and holds about 9 MB. Each is normalised to its own level.
  - Playing one is a buffer voice with ±5% pitch and ±12% volume, panned by where it is on screen and quieter off
    screen.
  - Limits: a cap per sound per second, a cap per group (hits, swings, shots, spells, statuses, deaths, booms, boss
    tells), the same sound at most twice in one frame, and 18 voices at most (the least important one is dropped).
    At 2x speed effects play at 80% volume; at 4x at 50%, and only the ones that matter (no hits, swings or coins).
    While recording a clip (`GAME.record`) effects are off.
  - The music bus dips under stingers.
  - Everything goes through a limiter.
- Unlock: the first `pointerdown`/`touchend`/`keydown` creates the AudioContext (iOS only allows it there). The
  context is suspended while the page is hidden. `navigator.audioSession.type = 'ambient'` where iOS has it: the
  phone's silent switch mutes the game, and the player's own music keeps playing.
- Settings: master, effects, music and a mute switch are in the camp's settings sheet (`soundSettingsHtml()`) and
  kept in localStorage `delve-audio` (not in the save). The defaults are 80 / 80 / 50.

## What makes each sound
| sound | made of |
|---|---|
| hits (flesh, bone, slime, ghost, armour; light and heavy) | a pitched thump plus filtered noise. Bone is a scatter of wood-block clicks, slime a resonant low-pass squelch with wobble, ghost an airy band sweep, armour an FM clank (heroes with the tank role). Heavy = a heavy weapon, a crit or 14+ damage. Smaller units sound a little higher. |
| crit | a bright "shing": high sines over a noise flick |
| block / shield | an inharmonic FM clang |
| swings, thrusts, dodges | band-pass noise sweeping up (whooshes) |
| bow | a short creak, then a plucked twang and a flick of air |
| bolts | fire: a noise "fwip" with crackle. Frost: high glassy sines. Storm: a falling zap. Cleric: a soft falling orb tone |
| thrown things | daggers, vials, bones: a quick whoosh. Vials smash (glass) where they land; water splashes |
| bard notes | a plucked note from a pentatonic scale (five variants, so a barrage plays a little tune) |
| fire, frost, storm, holy, heal, poison, drain, vines | fire: a low-pass noise swell with crackles. Frost: a sine chime cluster with hiss. Lightning: a sawtooth jumping in pitch, plus cracks. Thunder (pillars): a crack and a long brown-noise rumble. Holy: a soft A-major sine chord with air. Heal: a rising sine. Poison/gas: low hiss and bubbles. Drain: a wobbling falling tone. Vines: a creaking saw and rustles. Shockwave: a deep thump. |
| explosions | a falling sine thump and a pink-noise blast (a fire one adds crackles) |
| statuses landing | burn: an ignite whoosh. Chill: an icy hiss. Poison: bubbles. Wet: a splash. Shock: a buzz. Stagger: a bonk. Freeze: an ice crackle. KO: a bonk and a dizzy wobble. Slip: a squeak. Rot: a squelch. Root: vines. Sleep: a falling pair of tones. Thaw: steam. Shatter: a burst of glassy tinkles. |
| deaths | bone: a clatter of falling bones. Slime: a splat. Rat: a squeak. Ghost: a falling wail. Lizards: a hiss and a fall. Goblins and orcs: a short grunt and a fall. Trolls: a bigger one. Bosses: a long falling growl and rumble. |
| heroes | down: a fall and two sad notes. Revive: a rising arpeggio. Level up: a bright arpeggio with bells. Potion: three glugs and a chime. |
| loot | coin: the classic two-note ding, rising a semitone with each coin in a row. Chest: a latch, a creak, the lid, then coins. Key, gem, pedestal and fountain: bells and water. |
| the room | a door chosen: a stone grind. Leaving: a soft whoosh. A new room: a door thud. A wave coming: a rumble and cracks as the rifts open, then a low horn when they're up. |
| stingers | room clear: three plucked notes with bells. Floor clear: a short brass fanfare. Won: a longer fanfare and a chord. Lost: four falling notes over a drone. Left: two horn notes. |
| bosses | a tell rises in pitch and ends exactly on the strike (it starts later for long tells). The soul attacks get a darker, choir-like rise. Strike: a heavy thump with crunch. Waking: a low brass swell and drum. A phase turn: a growl, a drum and a cymbal swell. |
| the camp | a soft click on every button, a "ka-ching" on a purchase, a low double buzz when you can't. |

## The music (generative: never the same twice, no loops to tire of)
Each place has a calm layer and a fight layer. The fight layer fades in while any enemy is awake and fades out a few
seconds after the last one. Places cross-fade over about 2.5 s. One shared reverb.
- **Camp** (D major, 64 bpm): a warm triangle pad (I-vi-IV-V), soft lute-like plucked arpeggios, now and then a few
  breathy flute notes, and the campfire (brown-noise rumble and crackles). No fight layer.
- **The Crypt** (A minor, 56 bpm): a slow detuned "choir" pad, a low drone, distant FM bells, a drifting wind.
  Fight: a low string-like sawtooth ostinato and toms.
- **The Sewers** (E dorian, 72 bpm): a low hum, marimba-like plucks and drips through an echo, flowing water.
  Fight: a syncopated bass, shakers and a low drum.
- **The Warren** (G dorian, 90 bpm): a reedy drone on the fifth, wooden knocks, a goblin flute, a plucked bass.
  Fight: frame drums (boom-tak) and a sawtooth bass riff.
- **Boss** (the dungeon's own key, phrygian, 100 bpm): a dark choir, a driving sawtooth ostinato, taiko-like drums
  and brass stabs. The boss's phase raises it: phase 2 adds hats and a second stab, phase 3 opens the filter and
  adds a high line and a snare.
- After a run, the stinger plays over silence, then the camp's music comes back after about 3 s.

## Levels (measured)
Rendered offline with `tools/sound-render.mjs` at the default settings:
- a crypt fight with waves: about -19 LUFS, peaks about -1.3 dBFS;
- the Bone King: about -17 LUFS, peaks -1.6 dBFS;
- music alone: about -22 (camp) to -24 LUFS (dungeons).

The limiter keeps every peak under 0 dBFS. Nothing clips.

## Tools
- `node tools/sound-cues.mjs [--secs 240] [--theme all] [--boss --lvl 6] [--party ...] [--speed 4]`: headless runs in
  Node. It prints which sounds would play, how often, the busiest second and the most voices at once, and fails if any
  sound goes over its cap.
- `node tools/sound-render.mjs out.wav [--camp 10] [--secs 40] [--theme crypt] [--q 'bossroom&lvl=6'] [--music]
  [--board] [--m4a]`: renders the real engine offline in Edge to a WAV and measures it with ffmpeg. `--board` plays
  every effect in a row and lists each one's level. Needs the dev server.
- `node tools/sound-smoke.mjs [--secs 20]`: the real page in Edge. It taps to unlock, waits for the effects to be
  ready, opens the settings sheet, plays a run, and reports what played and any errors.

## Round 20 (lane sound20): the fight sound pass, sound for the films, music by other artists
New effects live in `js/audio20.js` (made the same way: recipes rendered once to buffers). audio.js merges them in and
asks `soundsFor20()` first; the hooks in audio.js, sfx.js and sim.js are marked `(round 20, lane sound20)`.
| sound | made of | when |
|---|---|---|
| slash, bite, spark, clonk | a short layer over a hit by what struck (tags.js hitType): a blade's high slice with a faint ring; a beast's teeth and claws (crunchy clicks); magic (two quick rising blips and a hiss); a club or hammer, or any blunt blow of 10+ (a wood-block knock) | every blow that lands (sim.js now hands the blow to the cue) |
| shield | a wooden thunk with a small ring; the blow's own hit plays softer under it | a shield took part of a blow (a full block, 3 damage or less, keeps the old clang) |
| whiff | a quick falling swish | agile20's "miss" (a swing or shot that went by) |
| dash, blink, parry, warcry, dirt | a rising whoosh; a shimmer; a bright metal ting; a growled two-voice shout over a drum; an earthy thud with grit | dashes, shadow steps, PARRY, rallies and war cries, a spade, clods, mounds |
| gun, xbow, hex, javelin | a crack and pop; a wooden thunk and whoosh; a dark wobbling whirl; a heavy whoosh | bullets, crossbow bolts, spirit and hex bolts, javelins and bolas (icicles and frost bolts now use the frost bolt; sparks the zap) |
| mend | three soft high notes and a rising tone | a heal landing (a unit's health jumping by 6% or 5+ in a frame, not from a potion) |
| rock_thud, rock_break, snow_thud | a stone knock with gravel; a crack, a thump and a scatter of gravel; a soft whump | a troll's boulder hitting a body; breaking; a yeti's snowball (they borrowed the explosion before) |
| roar, crash, inhale | three detuned growling saws through a closing filter; a deep thump with debris; rising breath | a boss's own moves (boss-kit.js bfx, now watched): roars, slams, crashes, breaches; dazed (the KO sound), breaks, bursts, dives |
| crowd | one 4 s seamless loop of murmur, grunts, clinks, scuffles and far thuds | under big fights: silent at 8 or fewer fighting someone close, full at about 44; counted 10 times a second |
| count, go, riser, impact, rewind, sparkle | a tock with a bell; a clash of blades; a rising hiss; a deep boom with low brass; a tape zip; a bell arpeggio | the films only (below) |

The mix: sounds that matter little (prio 1: hits, swings, layers) go through their own bus, which dips to half for a
quarter second under every boom, boss move and stinger. New group caps: edge 10/s, miss 6/s, heal 5/s; the voice
limit stays 18. `node tools/sound20/coverage.mjs [ids]` runs the staged fights in Node and lists every cue that makes no
sound (left now: damage numbers, ability signatures, the dash ribbons and landings) and what played, through the caps.

**Music tracks in fights** (settings, off by default): a fight plays a track from `music/` (docs/MUSIC.md) instead of
the made-up fight layer, streamed through an `<audio>` element into the music bus; the calm layers and the camp are as
before. The files are not in the offline cache: offline, a fight keeps the made-up music.

**Sound for the films**: `node tools/show20/film.mjs <id> --seed N --sound [--music <name>|auto|game|none]
[--sting <name>] [--musicvol 0.26]`. The filming page runs the game's own engine on an OfflineAudioContext, one sound
frame per filmed frame at the clip's own time (tools/sound20/film-audio.js), adds the music bed shaped by the film's
beats (muffled under the title card and its 3-2-1 tocks, a clash as the fight starts, muffled with a riser in the slow
last second, cut with an impact on the killing blow, a rewind, the bed back two semitones up for the replay, cut again,
the victory sting and a sparkle under the crown), writes `<clip>.sound.wav` and `<clip>.sound.json` (every sound and
its time, and the beats) and muxes it at -14 LUFS. `tools/sound20/film-all.sh` re-makes the six show20 clips.

## Round 21 (lane sound21): recorded sounds
The designer: "Sound have that ai sound design vibe to it". Every physical sound is now a CC0 recording (Kenney,
OpenGameArt, Freesound; docs/SOUNDS-CREDITS.md), and the made-up recipes above stay only where nothing recorded is
better (music, stingers, tells, the boss's wake and phase, ghost hits, potions, level-ups, revives, the camp's bells,
windups, pulses and the film's riser and rewind). The rules are in docs/SOUND_STYLE.md; the research in
docs/sound21-research.md.
- **Files**: `sfx/<name>.m4a`, one per sound, mono AAC 32 kHz, every take of the sound one after another with silence
  between; `js/sfx21-list.js` says where each take starts; `js/sfx21-trim.js` levels each one against the old mix.
  88 files, about 1.3 MB in all. They go in the offline cache (tools/build-sw.py globs `sfx/*.m4a`).
- **Loading** (`js/audio21.js`): when sound unlocks, before the made-up ones render; decoded at 32 kHz, each take cut
  out at its onset and normalised to the sound's own `lvl` times its trim (never past 0.7 unless its lvl is higher).
  A sound whose file fails falls back to its recipe. About 2.3 MB of buffers in all (the made-up set held ~9 MB).
- **Variation**: 3-5 takes for every common sound (hits by material, swings, shots, spells, deaths), played
  round-robin (never the same take twice running) with the engine's pitch (±5%) and volume (±12%) jitter on top.
- **The crowd**: an 8 s loop: a far-off crowd's walla, distant fighting (compressed and muffled) and a scatter of
  footsteps on stone, wood and grass, as loud as before by the same count of fighters.
- **Switch**: `?sfx=synth` keeps every sound made-up (the round-20 set), for A/B. `film.mjs --sfx synth` films that way.
- **Rebuild**: `node tools/sound21/build.mjs <downloads folder> [names]` (recipes in that file), then
  `sh tools/sound21/level.sh` (re-levels against the made-up board), `node tools/sound21/credits.mjs <folder>`.
  Looking without ears: `tools/sound21/onsets.mjs` (hits in a recording), `music-stats.mjs` (tempo, busyness),
  `reel.mjs` (the before/after reel).
