# Delve: the sound bible

Read this before making or changing any sound. Research behind it: docs/sound21-research.md. Recipes and the full
list: docs/SOUNDS.md. Sources and licences: docs/SOUNDS-CREDITS.md.

## What the game is, for the ear
A chunky cartoon-fantasy autobattler: small, round, readable fighters in a stone dungeon, many on screen at once,
made to be watched as short wordless videos on a phone (often on the phone's own speaker). No dialogue, so the sound
tells the story: who hit, how hard, what died, when it turned.

**The feel: a toy box of real things.** Real wood, real metal, real stone, real flesh thumps and real creature voices,
cut short and hit a little harder than life, the way a cartoon is drawn: bold outline, nothing fussy. Weight and punch
over realism; never gore, never horror.

## Every sound must
- **Be a recording** if it's physical (blows, blades, bones, stone, wood, water, bodies, footsteps, creatures).
  Synthesis only for music beds, stingers, the countdown and small magic sweeteners layered over a recording.
- **Have a transient and a body**: a click or crack at the start, a thump or ring under it. Thin = no body;
  muffled = no transient.
- **Be short**: hits and blows 0.12-0.35 s, swings 0.15-0.3 s, shots 0.15-0.4 s, spells 0.3-1 s; only booms, boss
  moves, big deaths and stingers ring longer than 1 s.
- **Be dry**: no room reverb baked in (the dungeon's room is the same for everything; a baked tail on every hit
  turns 40 fighters into mush).
- **Come in takes**: every sound heard more than a few times a fight has 3-5 different recordings, played
  round-robin (never the same take twice running) with small pitch (±4-8%) and gain (±12%) jitter.
- **Read on a phone speaker**: the character lives in 300 Hz-5 kHz. Bass (under 100 Hz) only on big impacts,
  booms and boss moves, and it's a bonus, not the point. High-pass small sounds at about 120-200 Hz.
- **Say what made it**: a blade sounds like a blade, a club like a club, a rat like a rat, a skeleton like dry bones.
  The material of who was hit sets the hit; the weapon adds its edge.
- **Fall when it ends things, rise when it gives**: hits, hurts and deaths fall in pitch; heals, revives, level-ups
  rise.

## Every sound must not
- Beep, bloop or "pew" (no bare oscillators on physical events).
- Sound like the same sample machine-gunning (one take on repeat).
- Be cute or squeaky-toy unless the thing is (rats squeak; paladins don't).
- Be harsh at 2-5 kHz (clangs and zaps get filtered so a swarm isn't a migraine).
- Hold a long tail on anything common.
- Be louder than the moment: a scratch is never as loud as a kill.

## The mix (loudness by role, each sound normalised before the engine's own levels)
| role | target (peak-normalised level in the engine, about) | notes |
|---|---|---|
| big moments: booms, boss moves, the killing blow, stingers | loudest; small sounds duck to half under them | |
| deaths, crits, heavy blows | just under the big moments | |
| hits, blows, swings, shots | the bed of the fight; capped per second and per group | only ~2 sources need to read clearly at once |
| statuses, heals, spells landing | between hits and deaths | |
| crowd bed (big fights) | under everything, -12 to -18 dB relative | fills in what the caps drop |
| UI | quiet, short, -18 to -24 | |
- The killing blow lands into a gap (the films cut the music), so silence is a tool.
- The 18-voice cap with priority stealing stays; iOS can do about 32.

## Size (it's an offline PWA for an iPhone 11)
Mono, 32 kHz or lower, AAC in .m4a, one file per sound holding its takes. New sound files under about 3 MB in all.

## Decisions log (add one line every time the designer or the lead says something about a sound)
- 2026-11-29 (round 21): "Sound have that ai sound design vibe to it": all synthesized foley replaced by CC0
  recordings; the old sounds stay behind `?sfx=synth` for A/B.
- 2026-11-29 (round 21): "I don't like the music. Atleast the one u showed in the rat vs paladin": Toy Soldiers is
  out of every default; music must be driving and punchy, not cute or twee, not generic stock.
- 2026-11-29 (round 21): rat deaths use real rat recordings, not cartoon squeaks (clean tonal glides read as synthetic); a sound that plays 20+ times a fight (boss strikes) gets no boom.
