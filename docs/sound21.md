# Round 21, lane sound21: real recorded sounds, a sound bible, new music

## What was asked, and what was done

**"Sound have that ai sound design vibe to it (because it is ofc) look online for skills for better sound design."**
- Read (not installed or run) GhazaGG "game-sfx", davila7 / sickn33 "game-audio", omer-metin "game-audio",
  curiositech "sound-engineer", plus articles on weapon layering, dynamic mixes and crowds. What I took from each, with
  links: `docs/sound21-research.md`. The short version: the "AI" feel is synthesized foley (GhazaGG's own note: all-synth
  foley "was rejected by ear as toy-like"); physical sounds must be recordings, short, dry, a transient plus a body,
  3-5 different takes, round-robin, small jitter.
- The game's sound bible: `docs/SOUND_STYLE.md` (the feel, every sound must / must not, the mix by role, size, a
  decisions log).
- Every physical sound is now a CC0 recording (Kenney, OpenGameArt, Freesound; each source and its page in
  `docs/SOUNDS-CREDITS.md`, licences checked on each page): 88 sounds, hits by material (flesh, bone, slime, armour,
  light and heavy), blade/bite/club layers, crits, blocks, shields, parries, swings, misses, dashes, arrows, crossbows,
  guns, zaps, fire/frost/hex/holy bolts and spells by element, lightning, thunder, gas, vines, booms, deaths by kind
  (flesh, goblin, big, bone, slime, rat, ghost, lizard, boss), boulder thuds and breaks, roars, crashes, war cries,
  the crowd bed of big fights (far-off fighting, walla, shuffling feet), coins, gems, keys, doors, chest, UI clicks, and
  the films' tocks, clash and impact. Cut, layered and levelled with ffmpeg by `tools/sound21/build.mjs`.
- Common sounds have 3-6 takes, played round-robin (never the same take twice running) on top of the engine's ±5% pitch
  and ±12% volume jitter. Each sound's loudness is matched to where the old one sat in the round-20 mix
  (`js/sfx21-trim.js`, from `tools/sound21/level.sh`), so the caps, ducking and priorities still hold.
- **New sound files: 1.33 MB** (88 files in `sfx/`, mono AAC 32 kHz). Decoded they hold about 2.3 MB on the phone
  (the old made-up set held about 9 MB), measured in the live page.
- Kept made-up (no recording is better, or it's musical): stingers, the boss's wake/phase, boss tells (timed to the
  strike), ghost hits, potion, level-up, revive, hero down, bard notes, pulses/shockwaves, the films' riser and rewind.
- **Switch**: `?sfx=synth` plays the old made-up sounds; `tools/show20/film.mjs ... --sfx synth` films with them.

**"I don't like the music. Atleast the one u showed in the rat vs paladin."**
- Toy Soldiers is out: deleted from `music/`, the in-game fight tracks, the settings credits, docs, and the rats-paladin
  film (now "The Battlefield").
- 10 new CC0 candidates for short wordless fight videos (driving, punchy, not cute), each licence checked on its own
  page; 18 s excerpts in `docs/clips/sound21/music-candidates/` (git-ignored, with the sources in `src/`):
  The Battlefield (umplix), Swordfight III (Kistol), Epic March Loop (Eldritch Grim), Cavern and Blade (zesona),
  Fast Fight (Ville Nousiainen), JRPG Epic Rock Battle Theme (hydrogene), QaziJamJam (Emma_MA), Raiders March (bobjt),
  Boss Battle 9 Metal (nene), Cinematic Percussion Loop (Marwan Antonios, looped). Pages: opengameart.org/content/
  the-battlefield, swordfight-iii, epic-march-loop, cavern-and-blade, fast-fight-battle-music,
  jrpg-epic-rock-battle-theme-1, qazijamjam-orchestral-battle-theme, raiders-march, boss-battle-9-metal,
  cinematic-percussion-loop. No Incompetech / Content ID-registered music.
- Kept in `music/` (my picks, all under 1 MB): the-battlefield.m4a (0.98 MB), swordfight-iii.m4a (0.73), epic-march.m4a
  (0.62). Credited in `music/CREDITS.md`, `docs/MUSIC.md` and the settings sheet.

**Films** (`docs/clips/sound21/`, `sh tools/sound21/film-all.sh` re-makes all six; each "replays exactly"):
| clip | what to listen for | old sounds, same fight and music |
|---|---|---|
| rats-paladin.mp4 (27.6 s), The Battlefield | real rat squeaks on each death from 5.6 s, bites, armour hits on the Paladin; slow 14.0, blow 16.3, replay 17.4, blow 22.4 | before/rats-paladin-synth.mp4 |
| berserker-ring.mp4 (39.3 s), Swordfight III | wooden shield thunks, club knocks, flesh hits, goblin deaths; blow 28.1, replay blow 34.1 | before/berserker-ring-synth.mp4 |
| wurm-villagers.mp4 (59.5 s), Epic Boss Battle | blade slashes, crashes and roars from 4 s, the crowd of 80; blow 48.3, replay blow 54.3 | before/wurm-villagers-synth.mp4 |
| sound-reel.mp4 (26.7 s) | blows 0.4, bone/slime/armour 2.1, shields 3.9, swings 5.7, a swarm (round-robin) 7.4, shots 9.2, fire/frost/lightning 11.1, holy/heal/poison 14.0, boom/thunder 16.7, deaths 19.4, boulder/roar 23.3 | before/sound-reel-synth.mp4 |
Sound alone (Riffle plays films muted): `audio/<id>.m4a`, `audio/<id>-synth.m4a`, `sound-reel.m4a`.

## What I could and couldn't check (I can't hear)
- Checked by measurement: every film -14.1 to -14.3 LUFS, true peak -1.6 to -1.9 dBFS (old: -2.0 to -2.2), no clipping;
  per-second loudness has no silent second while the fight runs (the only dips are the cut on the killing blow and
  the clip's end); the sound board of all effects peaks at -0.9 dBFS through the game's limiter; every take of every
  sound looked at as a spectrogram (`docs/clips/sound21/spec/all/`); the before/after spectrograms differ where they
  should (e.g. the rat squeaks).
- Found and fixed that way: two cartoon "squeak" takes for rat deaths were clean tonal glides (synthetic-looking), now
  real rat recordings; the boss-strike sound, which plays up to 28 times in a fight, was a cannon boom (bass mush), now
  a crunching thump.
- Not verifiable by me: whether each recording *sounds* right for its unit, whether the mix balance feels right, and
  the music's quality. The music picks are by each page's description plus tempo / drum-weight numbers
  (`tools/sound21/music-stats.mjs`); my tick (The Battlefield) is a guess for the designer's ears.
- Looks honestly off / open: the wurm film carries a lot of low end (mostly the boss track and 19 crashes); on a phone
  speaker that bass doesn't play, but on headphones it may feel heavy. Ghost hits are still made-up. Content ID can't
  be checked from here; the only sure test is a private upload.

## Calls I made
- Loudness of each recording matched to the old sound's (1 dB under), within -6..+7 dB and never past a 0.7 peak, so
  the round-20 mix holds. Pick: keep; the designer can mark sounds louder/quieter.
- Freesound previews (128 kbps) used instead of originals (needs an account/API key the brief didn't give); fine after
  our 56 kbps re-encode.
- Sonniss not used: its FAQ forbids sharing the files "as sound effects", edited ones included; a public repo would.
- The crowd bed now includes footsteps (the "footsteps of crowds"); there were no per-unit footsteps before and I
  didn't add any (80 units stepping is noise).

## Files
New, loaded by the game: `js/audio21.js`, `js/sfx21-list.js`, `js/sfx21-trim.js`, `sfx/*.m4a` (88 files; I added
`sfx/*.m4a` to tools/build-sw.py's list, not run), `music/the-battlefield.m4a`, `music/swordfight-iii.m4a`,
`music/epic-march.m4a` (streamed only, as before). Removed: `music/toy-soldiers.m4a`. Shared files touched, lines
marked `(round 21, lane sound21: ...)`: js/audio.js (import, load before rendering, round-robin, credits), js/audio20.js
(fight track list), tools/show20/film.mjs (--sfx), tools/sound20/film-all.sh, tools/build-sw.py.
Tools: tools/sound21/ (build, level.sh, trim, credits, fs-search, fs-get, onsets, music-stats, reel, film-all.sh).
Docs: docs/SOUND_STYLE.md, docs/sound21-research.md, docs/SOUNDS-CREDITS.md, docs/SOUNDS.md (round 21 section),
docs/MUSIC.md, music/CREDITS.md. Deck draft: tools/riffle/decks/r21-sound21.json (not sent).

## Checks
`node --check` on every js file: clean. `node tools/preview-check.mjs`: 0 / 0 / 0. `node tools/battles.mjs`: 538
battles, 0 problems, 8 ran out of time. `node tools/sound20/live-check.mjs --port 8991`: unlocks, recorded sounds play
in a run, fight track streams, no page errors. All six films: no page errors.
