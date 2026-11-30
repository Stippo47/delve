# Round 21, lane sound21: what the sound-design skills and articles teach

The designer: "Sound have that ai sound design vibe to it (because it is ofc) look online for skills for better sound
design." Every sound in the game up to round 20 was made in code (oscillators and filtered noise). These are the
published Claude sound-design skills and a few game-audio articles, **read, not installed or run**, and what this lane
takes from each.

## The skills

### GhazaGG "game-sfx" (the most useful one)
https://www.skillsdirectory.com/skills/ghazagg-game-sfx, source https://github.com/GhazaGG/Game-Sound-Effect-for-Claude
(`skills/game-sfx/SKILL.md`). Written for an agent that can't listen, which is my situation.
- **Start from a sound bible** (`sfx/SOUND_STYLE.md`): the game's identity, its materials, loudness targets, the sound
  list ranked by how often each plays, and a Decisions log that records every "too shrill" so it isn't repeated.
  Taken: `docs/SOUND_STYLE.md`.
- **Synth or samples**: synth for UI, stingers, retro, cartoon "boing" and magic feedback; **recorded samples for
  anything physical**: footsteps, material impacts, water, cloth, animals. Its own note: all-synth foley "was rejected
  by ear as toy-like". That is the designer's "AI vibe" in other words. Taken: every physical sound becomes a
  recording; synthesis stays only for the music beds, stingers and a few magic sweeteners.
- **Freesound, CC0 only**, previews are fine for game use; prefer single, dry events (no room tail baked in).
  **"Four distinct real hits beat four pitch-shifted copies of one."** Taken: each common sound gets 3-5 different
  recordings, not one recording pitched.
- **Layers**: transient (0-30 ms, high-passed), body (30-200 ms), tail, optional sweetener, each in its own band.
  Shared impact layer + surface texture + a small room binds it into one event.
- **Durations**: UI 15-80 ms, pickups 150-400 ms, impacts 100-300 ms; only explosions, magic and jingles past 0.5 s.
  Taken: hits trimmed to 0.12-0.35 s, so a swarm doesn't smear.
- **Pitch direction**: falling for hits, hurts, deaths; rising for power-ups and heals.
- **Frequency hygiene**: high-pass UI and pickups at 150-300 Hz; keep sub-bass (40-80 Hz) for impacts and explosions.
- **Loudness**: hero impacts and explosions -12 to -14 LUFS, pickups -16, footsteps and loops -18 to -20, UI -20 to
  -24; never over -1 dBTP. Variants of one sound within 1.5 dB of each other.
- **Variation**: round-robin, never the same variant twice in a row, small pitch (± semitones) and gain jitter.
- **Measure what you can't hear**: peak, LUFS, true peak, attack, hit count, crest factor (under 6 dB = flat, over
  20 dB = spiky with no body), spectral centroid, spectrogram images. The user's ears outrank every number.

### davila7 "game-audio" (claude-code-templates; the same text is the sickn33 / vudovn "game-audio")
https://hackernoon.com/skills/davila7-game-audio, file
`cli-tool/components/skills/creative-design/game-development/references/game-audio.md` in davila7/claude-code-templates.
- Layering table: **Attack** (transient) / **Body** (the main character) / **Tail** (decay, room) / **Sweetener**.
- Priority when sounds compete: voice, then the player's sounds, then enemies', then music (duckable), then ambience.
- Mix hierarchy: player SFX -3 to -6 dB, enemy SFX -6 to -9, music -6 to -12, ambience -12 to -18 (relative).
- Ducking: an explosion briefly ducks everything else.
- Anti-patterns: "Play same sound repeatedly" → **3-5 variations per sound**; "Max volume everything"; "Ignore
  silence" (**silence creates contrast**). Mobile budget 10-50 MB, compressed, fewer variants.

### omer-metin "game-audio" (skills-for-antigravity)
https://www.skills.sh/omer-metin/skills-for-antigravity/game-audio, files `skills/game-audio/SKILL.md`,
`references/patterns.md`, `references/sharp_edges.md`.
- Mostly engine plumbing (Unity, FMOD, Wwise). Useful bits: **iOS has about 32 voices**; keep a voice budget,
  **steal the lowest-priority voice** and keep about a quarter of the voices for high-priority sounds; cap each
  category's concurrent sounds. The game already has an 18-voice cap with priority stealing (round 6); it stays.
- Bus tree (master → music / SFX player / SFX enemies / UI / ambience) and ducking by bus. Kept as is.

### curiositech "sound-engineer" (some_claude_skills)
https://www.skills.sh/curiositech/some_claude_skills/sound-engineer, `.claude/skills/sound-engineer/SKILL.md`.
- **UI sounds at -18 to -24 dB, short, high-frequency transients**, never as loud as gameplay. Taken.
- It argues for procedural footsteps over 360 sample files to save memory. For us the opposite holds: a handful of
  very short recordings costs a few kilobytes, and procedural foley is exactly what read as "AI".
- iOS audio session handling (`ambient`, resume after interruptions): the game already does this.

## Articles

- **Violet Recording, "How to design weapon sounds for games"**
  https://violetrecording.com/how-to-design-weapon-sounds/ : four layers (transient/crack, body, mechanical, tail);
  "align them on the same instant so they fuse into one hit"; keep the sub short and tightly enveloped so rapid fire
  doesn't smear; trim tails hard on fast weapons; don't crush every shot to the ceiling. Taken: short tails on
  everything that repeats (hits, swings, arrows); the long tails only on rare big events (boss moves, booms, deaths
  of big things).
- **Splice, weapon sound layering** (https://splice.com/blog/?p=16617, via search summary): a body without a transient
  sounds muffled, a transient without a body sounds thin; small offsets between them change size and punch.
- **Splice, "How to design a dynamic game audio mix"** https://splice.com/blog/?p=14733 : limit voices per mix group;
  **in a fight with three or more enemies, only about two need to be heard clearly; the rest fill the space**;
  the "law of two-and-a-half" (more than two subjects on screen and nobody can tell which sound belongs to whom);
  one-shots are better skipped than queued. Taken: a crowd bed under big fights instead of more individual hits, and
  the small-sound bus keeps ducking under big events.
- **CRIWARE blog on crowds** (https://blog.criware.com/?p=4302, via search summary): crowds built from looping layers
  by density; a cue limit; **pitch jitter around ±50 cents**. Taken: ±5-8% rate jitter (about ±1 semitone at most) on
  hits; less on tonal sounds.
- **gamedev.net thread on variations** (https://gamedev.net/forums/topic/711420-creating-variations-using-existing-commentary/5445917):
  pitch-shifting dulls the top end and makes tonal sounds (sword rings) sound wrong; **three different samples are
  enough in most cases**. Taken: real different takes first, pitch jitter only as a small extra.

## What this means for Delve (the short version)
1. The "AI" feel = synthesized foley (thin, beepy, every hit the same shape). Replace physical sounds with recordings.
2. 3-5 different takes per common sound, round-robin with no repeats, small pitch and gain jitter.
3. Short, dry, punchy: hits under 0.35 s, no room tails on anything that repeats.
4. A crowd bed carries big fights; individual hits are capped and duck under big moments.
5. Loudness by role, measured: big impacts loudest, hits and swings under them, UI quiet.
6. Silence and contrast matter: the killing blow lands into a gap.
7. I can't hear: measure levels, peaks, crest factor and spectrograms, and hand the ears' verdict to the designer.
