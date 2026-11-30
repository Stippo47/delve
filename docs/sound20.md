# Round 20, lane sound20: sound for the fights and the films, and open-licence music

The designer, word for word: "U can work on sound and find open source music."

## What was asked, and what was done

**"U can work on sound"**, part 1, the game: a fight sound pass, in `js/audio20.js` (new file, loaded by audio.js; no
sound files, every effect built in code like the rest). Found the gaps by running all 42 staged fights through the
sound watcher in Node (`node tools/sound20/coverage.mjs`) and listing every cue that made no sound. What's new
(docs/SOUNDS.md has the recipes; listening clips in `docs/clips/sound20/fx/`):
- **Blows by weapon**: a short layer over each hit by what struck (the game's own sharp / blunt / magic): a blade's
  slice, a beast's bite, a spark for magic, a club's knock (heavy weapons and blunt blows of 10+). The hit's own
  sound is still by what was struck (flesh, bone, slime, ghost, armour). `fx/blows.m4a`.
- **Shields**: a blow a shield took only part of was a full metal clang every time (berserker-ring had 107 clangs);
  now a wooden thunk with the blow landing softer under it. A full block keeps the clang.
- **Misses**: agile20's "miss" gets a quick falling swish. Also dashes, shadow steps, parries, war cries, digging.
  `fx/moves.m4a`.
- **Shots** that all borrowed the plain throw: guns (crack and pop), crossbow bolts, hex and spirit bolts, javelins and
  bolas; icicles and frost bolts use the frost bolt, sparks the zap. `fx/shots.m4a`.
- **Heals**: a soft twinkle when a heal lands on someone (a jump in health, not a potion); before, only heal zones
  and beams made a sound. `fx/heal.m4a`.
- **Spells by element**: were already there (fire, frost, storm, holy, poison, drain, vines); unchanged.
- **Deaths**: already by kind; unchanged.
- **The troll's boulder**: a stone knock with gravel when it hits a body, a crack and a scatter of gravel when it
  breaks (one sound, not two), a soft whump for a yeti's snowball. It borrowed the explosion before. `fx/boulders.m4a`.
- **Boss moves**: the bosses' own effects (roars, slams, crashes, breaches, inhalations, bursts, breaks, dives, dazes)
  were never watched, so only the tells and strikes made sound. Now: a growling roar, a crash with debris, a breath
  drawn in, and the existing booms and KO for the rest. `fx/boss.m4a`.
- **The crowd of big fights**: one looped voice of murmur, grunts, clinks and scuffles, silent with 8 or fewer
  fighting, full at about 44. `fx/crowd.m4a`; heard under wurm-villagers and rats-paladin.
- **Mix at many-units scale**: small sounds (hits, swings, layers) have their own bus that dips to half for a quarter
  second under every boom, boss move and stinger; new per-group caps (layers 10/s, misses 6/s, heals 5/s); the
  18-voice limit stays. Busiest second over all 42 fights: 47 sounds started (mirror-party), voices never past 18.
- **A fix on the way**: the Bandit Brute sounded like bones (its name matched the crypt Brute's); it's flesh now.
- **iPhone 11**: all new effects are rendered once into small buffers when sound unlocks (as before); per frame only
  a count of who is fighting someone close, 10 times a second.

**"U can work on sound"**, part 2, the films: `tools/show20/film.mjs <id> --seed N --sound [--music <name>]
[--sting <name>]`. The filming page runs the game's own sound engine on an offline audio context, one sound frame per
filmed frame at the clip's time (`tools/sound20/film-audio.js`), so every sound is exactly the fight on screen. Then a
music bed shaped by the film's beats: muffled and low under the title card with a tock on each of 3, 2, 1 and a clash
of blades as the fight starts; full in the fight; muffled with a riser in the slow last second; cut on the killing
blow with a deep impact; a rewind sound; the bed back two semitones higher for the replay (the lift); cut again on the
replayed blow; a victory sting and a sparkle under the crown. Mixed to -14 LUFS (what the platforms play at) into the
mp4. Each clip also gets `<clip>.sound.wav` and `<clip>.sound.json` (every sound with its time, and the beats).
`sh tools/sound20/film-all.sh` re-makes the six.

The six clips with sound (`docs/clips/sound20/`), each "replays exactly" (same seed, same last step as show20's):
| Clip | Length | Music, sting | Beats (seconds in the clip) |
|---|---|---|---|
| berserker-ring.mp4 | 45.7 s | Fighting is not an option; Victory Fanfare | tocks 1.4, 2.1, 2.7; clash 3.4; riser 32.5; last blow 34.5; rewind 35.6; replayed blow 40.5; crown sting 40.9 |
| rats-paladin.mp4 | 32.9 s | Toy Soldiers; Win Fanfare | slow 19.3; blow 21.6; replay 22.7; blow 27.7; rats' bites and squeaks, the crowd under the ring |
| peasant-revolt.mp4 | 44.6 s | Medieval: Battle; Medieval: Victory | slow 31.1; blow 33.4; replay 34.4; blow 39.4 (Red wins) |
| frost-shatter.mp4 | 49.6 s | Determined Pursuit; Victory Fanfare | slow 36.1; blow 38.4; replay 39.5; blow 44.4; frost bolts, freezes, shatters |
| samurai-waves.mp4 | 50.1 s | Battle Theme A; Medieval: Defeat | a horn for each wave; slow 36.6; blow 38.9; replay 40.0; blow 44.9 (he falls) |
| wurm-villagers.mp4 | 59.5 s | Epic Boss Battle; Victory Fanfare | the Wurm's roars, dives and crashes from 4 s on, the crowd of 80; slow 46.0; blow 48.3; replay 49.4; blow 54.3 |

All at -14 LUFS, true peaks -0.9 to -2.0 dBFS. The sound alone for each: `docs/clips/sound20/audio/<id>.m4a` (Riffle
plays films muted). I watched frames at the title card, the last blow, the replay and the crown of berserker-ring and
wurm-villagers (the video is untouched, as show20 made it) and checked each clip's sound by its log, loudness curve and
spectrograms: the tocks, the clash, the riser, the cut and impact, the rewind, the lift and the sting all land on
their beats.

**"find open source music"**: 13 tracks from OpenGameArt, 12 CC0 and 1 CC-BY 4.0, in `music/` as small m4a (9.0 MB in
all). docs/MUSIC.md lists each: title, author, page, licence, the credit line for a description, what it suits.
`music/CREDITS.md` credits them in the repo. 20-second samples in `docs/clips/sound20/music/`.

Optional, done: **Music tracks in fights**, a settings switch, off by default: a fight streams one of the tracks
instead of the made-up fight music (a boss track for bosses); the credits show under the switch.

## Not done, and why
- The music bed doesn't follow the fight's drama beyond the film's fixed beats (card, slow last second, blow, replay,
  crown): no swell when a side is losing. The film tool knows the strength track, so a lift on a lead change could come
  next.
- I can't listen. Every sound and level was checked by measuring (loudness, peaks, spectrograms of each clip) and by
  the logs of what played when, not by ear. The music picks are by each track's own description and tags, and need
  the designer's ears: the deck has a board of 20-second samples to tick.
- `tools/sound-smoke.mjs` (an older tool) fails before its run: it looks for a camp settings button that no longer
  exists. `tools/sound20/live-check.mjs` does the same job and passes (unlock, a run's sounds, the switch, a fight track
  streaming, no page errors).

## Calls I made
- **No Kevin MacLeod / Incompetech**: CC-BY, but its own page says the music is pre-registered in YouTube Content ID.
  The brief said nothing with Content ID claims.
- **Sting**: the crown is the winner's, whichever side, so the default sting is a victory one; the defeat tune is used
  for samurai-waves (the lone hero falls).
- **Music level**: the bed sits about 3 to 5 dB under the fight's sounds (`--musicvol 0.26`).
- **Shield clang**: only a full block (3 damage or less got through) keeps the clang.
- **In-game tracks stream, not cached**: 9 MB isn't worth adding to the offline download for an off-by-default switch.

## Files
New, loaded by the game: `js/audio20.js` (imported by audio.js). `music/*.m4a` are fetched only with the switch on
(not in sw.js; the lead decides). Shared files touched, each line marked `(round 20, lane sound20: ...)`: js/audio.js
(hooks, small-sound bus and ducking, crowd, the switch), js/sfx.js (watch boss effects, heals), js/sim.js (one line:
the hit cue carries the blow), tools/show20/film.mjs (--sound, --music, --sting, --musicvol).

## Checks
`node --check` on every js file: clean. `node tools/preview-check.mjs`: 0 / 0 / 0. `node tools/battles.mjs`: 538
battles, 0 problems, 9 ran out of time. `node tools/sound-cues.mjs`: no sound over its cap.
`node tools/sound20/live-check.mjs`: passes.
